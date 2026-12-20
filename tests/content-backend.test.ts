import { test, expect } from "bun:test";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, rename, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { Database } from "bun:sqlite";
import fixture from "./fixtures/content-release.json";
import { createContentService, parseManifest } from "../backend/src/content";
import type { ReleaseRef } from "../shared/content-release";

const first = { version: 1, generation: fixture.manifest.release_id };
const second = { version: 10, generation: "00000000-0000-4000-8000-000000000010" };
const pathFor = (root: string, release: ReleaseRef) => join(root, "releases", `v${release.version}-${release.generation}`);
async function writeRelease(root: string, release: ReleaseRef, change?: (files: Record<string, string>) => void) {
  const contents: Record<string, string> = { ...fixture.contents };
  const manifest = { ...fixture.manifest, version: release.version, release_id: release.generation,
    previous_release_id: release.version === 1 ? null : first.generation };
  const dir = pathFor(root, release);
  change?.(contents);
  manifest.files = Object.entries(contents).map(([path, bytes]) => {
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    return { path, size: Buffer.byteLength(bytes), sha256, object_key: "content/objects/sha256/" + sha256 };
  });
  for (const [path, bytes] of Object.entries(contents)) {
    const destination = join(dir, path);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, bytes);
  }
  await writeFile(join(dir, "manifest.json"), JSON.stringify(manifest));
}
async function activate(root: string, current: ReleaseRef) {
  const tmp = join(root, "active.new");
  await writeFile(tmp, JSON.stringify({ current, previous: null }));
  await rename(tmp, join(root, "active.json"));
}

test("shared manifest rejects incompatible and unsafe inventory", () => {
  expect(parseManifest(fixture.manifest).version).toBe(1);
  const entry = fixture.manifest.files[0];
  for (const path of ["../escape", "C:/escape", "assets/NUL.jpg", "assets/file.", "MANIFEST.JSON/x", "ASSETS/new.css", "assets", entry.path.toUpperCase()]) {
    expect(() => parseManifest({ ...fixture.manifest, files: [...fixture.manifest.files, { ...entry, path }] })).toThrow();
  }
  expect(() => parseManifest({ ...fixture.manifest, schema_version: 2 })).toThrow();
  expect(() => parseManifest({ ...fixture.manifest, files: [{ ...entry, sha256: "wrong" }] })).toThrow();
});

test("invalid schedule references and symlinks fail closed", async () => {
  const root = await mkdtemp(join(tmpdir(), "ocs-content-invalid-"));
  try {
    await writeRelease(root, first, files => {
      const snapshot = JSON.parse(files["data/schedules.json"]);
      snapshot.weeks[0].items[0].material_id = 999;
      files["data/schedules.json"] = JSON.stringify(snapshot);
    });
    await activate(root, first);
    expect(createContentService(root).catalog()).toEqual({ status: "damaged" });
    if (process.platform !== "win32") {
      await writeRelease(root, first);
      const video = join(pathFor(root, first), "videos/intro.mp4");
      await rename(video, join(root, "outside.mp4"));
      await symlink(join(root, "outside.mp4"), video);
      const service = createContentService(root);
      service.setPort(8090);
      const { url } = service.player(first, 41, "lesson");
      const media = new URL("../../videos/intro.mp4", url);
      expect(service.render(new Request(media)).status).toBe(404);
    }
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("compiled sidecar serves pinned offline snapshots and ranged media while preserving students", async () => {
  const dir = await mkdtemp(join(tmpdir(), "ocs-content-sidecar-"));
  const root = join(dir, "content");
  const token = "test-content-sidecar-token";
  const headers = { "X-OCS-Internal-Token": token, "Content-Type": "application/json" };
  const platform = process.platform === "win32" ? "x86_64-pc-windows-msvc.exe" :
    process.arch === "arm64" ? "aarch64-unknown-linux-gnu" : "x86_64-unknown-linux-gnu";
  const executable = resolve("src-tauri/binaries/ocs-backend-" + platform);
  const probe = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response(null) });
  const port = probe.port;
  probe.stop(true);
  const base = `http://127.0.0.1:${port}`;
  const env = { ...process.env, OCS_DATA_DIR: dir, OCS_MIGRATIONS_DIR: resolve("backend/migrations"),
    OCS_INTERNAL_TOKEN: token, OCS_PORT: String(port) };
  const post = (path: string, body: unknown) => fetch(base + "/_ocs_internal/content/" + path,
    { method: "POST", headers, body: JSON.stringify(body) });
  let child: ReturnType<typeof Bun.spawn> | undefined;
  try {
    const migrate = Bun.spawn([executable, "--migrate"], { env, stderr: "pipe" });
    expect(await migrate.exited, await new Response(migrate.stderr).text()).toBe(0);
    const db = new Database(join(dir, "database", "ocs.sqlite"));
    db.run("INSERT INTO students(name,class_id) VALUES (?,1)", ["Content Test Student"]);
    db.close();
    child = Bun.spawn([executable, "--serve"], { env, stdin: "pipe", stdout: "ignore", stderr: "pipe" });
    const local = () => fetch(base + "/api/learning/content", { headers }).then(response => response.json());
    let ready = false;
    for (let i = 0; i < 100 && !ready; i++) {
      try { ready = (await fetch(base + "/api/health", { headers })).ok; } catch {}
      if (!ready) await Bun.sleep(25);
    }
    expect(ready).toBe(true);
    expect(await local()).toEqual({ status: "missing" });
    await writeRelease(root, first);
    await activate(root, first);
    expect((await local()).catalog.release).toEqual(first);
    const lesson = await post("player", { release: first, id: 41, kind: "lesson" }).then(r => r.json());
    const quiz = await post("player", { release: first, id: 41, kind: "quiz" }).then(r => r.json());
    const html = await fetch(lesson.url);
    expect(await html.text()).toContain("intro.mp4");
    expect(html.headers.get("content-security-policy")).toContain("sandbox allow-scripts");
    expect(await fetch(quiz.url).then(r => r.text())).toContain("quiz question");
    const asset = (path: string) => new URL("../../" + path, lesson.url);
    for (const path of ["assets/lesson.css", "assets/nested.css", "assets/lesson.js", "images/picture.svg"]) {
      expect((await fetch(asset(path))).status).toBe(200);
    }
    const video = await fetch(asset("videos/intro.mp4"), { headers: { Range: "bytes=2-7" } });
    expect(video.status).toBe(206);
    expect(video.headers.get("content-range")).toBe("bytes 2-7/21");
    expect(await video.text()).toBe("ntheti");
    expect((await fetch(asset("data/materials.json"))).status).toBe(404);
    expect((await fetch(asset("../../../api/students"))).status).toBe(404);
    expect((await fetch(base + "/api/students")).status).toBe(403);
    expect((await fetch(base + "/_ocs_internal/content/player", { method: "POST" })).status).toBe(403);
    await writeRelease(root, second, files => {
      files["materials/41/lesson.html"] = files["materials/41/lesson.html"].replace(">lesson<", ">new lesson<");
    });
    expect((await post("validate", { release: second, staged: false })).status).toBe(200);
    await activate(root, second);
    expect((await local()).catalog.release).toEqual(second);
    expect(await fetch(lesson.url).then(r => r.text())).toContain(">lesson<");
    const students = await fetch(base + "/api/students", { headers }).then(r => r.json());
    expect(students.some((student: { name: string }) => student.name === "Content Test Student")).toBe(true);
    expect((await post("close", { lease: lesson.lease })).ok).toBe(true);
    expect((await fetch(lesson.url)).status).toBe(404);
    expect((await fetch(base + "/_ocs_internal/shutdown", { method: "POST", headers })).ok).toBe(true);
    expect(await child.exited).toBe(0);
  } finally {
    child?.kill();
    if (child) await child.exited;
    await rm(dir, { recursive: true, force: true });
  }
}, 30000);
