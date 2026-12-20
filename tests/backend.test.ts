import { test, expect } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join, sep } from "node:path";
import { Database } from "bun:sqlite";

test("compiled sidecar preserves WAL data, authenticates API and exits gracefully", async () => {
  const directory = await mkdtemp(join(tmpdir(), "ocs-desktop-test-"));
  const target = process.platform === "win32" ? "x86_64-pc-windows-msvc.exe" :
    process.arch === "arm64" ? "aarch64-unknown-linux-gnu" : "x86_64-unknown-linux-gnu";
  const exe = resolve("src-tauri/binaries/ocs-backend-" + target);
  const env = { ...process.env, OCS_DATA_DIR: directory, OCS_MIGRATIONS_DIR: resolve("backend/migrations"), OCS_INTERNAL_TOKEN: "isolated-test-token", OCS_PORT: "0" };
  let child: ReturnType<typeof Bun.spawn> | undefined;
  try {
    const migrate = Bun.spawn([exe, "--migrate"], { env, stdout: "pipe", stderr: "pipe" });
    expect(await migrate.exited).toBe(0);
    const db = new Database(join(directory, "database/ocs.sqlite"));
    db.exec("PRAGMA journal_mode=WAL");
    db.run("INSERT INTO students(name,class_id) VALUES (?,1)", ["Preserved Test Student"]);
    db.close();
    const migrateAgain = Bun.spawn([exe, "--migrate"], { env, stdout: "pipe", stderr: "pipe" });
    expect(await migrateAgain.exited).toBe(0);
    // Reserve a dynamic port; server bind handles conflicts as startup failure.
    const probe = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response() });
    const port = probe.port!;
    probe.stop(true);
    child = Bun.spawn([exe, "--serve"], { env: { ...env, OCS_PORT: String(port) }, stdin: "pipe", stdout: "pipe", stderr: "pipe" });
    const base = `http://127.0.0.1:${port}`;
    const headers = { "X-OCS-Internal-Token": env.OCS_INTERNAL_TOKEN };
    let ready = false;
    const deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
      try { ready = (await fetch(base + "/api/health", { headers })).ok; } catch {}
      if (ready) break;
      await Bun.sleep(50);
    }
    expect(ready).toBe(true);
    expect((await fetch(base + "/api/students")).status).toBe(403);
    const students = await (await fetch(base + "/api/students", { headers })).json();
    expect(students.some((s: { name: string }) => s.name === "Preserved Test Student")).toBe(true);
    expect((await fetch(base + "/_ocs_internal/shutdown", { method: "POST", headers })).ok).toBe(true);
    expect(await Promise.race([child.exited, Bun.sleep(10000).then(() => -1)])).toBe(0);
  } finally {
    child?.kill();
    if (child) await child.exited;
    // Only remove the unique test directory created above, inside the OS temp directory.
    if (!resolve(directory).startsWith(resolve(tmpdir()) + sep)) throw new Error("Unsafe test cleanup path");
    await rm(directory, { recursive: true, force: true });
  }
}, 30000);
