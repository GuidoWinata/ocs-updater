import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import fixture from "./fixtures/content-release.json";
import { createContentService } from "../backend/src/content";

const chromium = process.env.OCS_TEST_CHROMIUM;
test.skipIf(!chromium)("Chromium plays local HTML, media, nested CSS and quiz with an isolated content origin", async () => {
  const root = await mkdtemp(join(tmpdir(), "ocs-content-chromium-"));
  let externalHits = 0;
  const external = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch() {
    externalHits++;
    return new Response("unexpected request");
  } });
  const service = createContentService(root);
  const renderer = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: service.render });
  service.setPort(renderer.port!);
  try {
    const ref = { version: 1, generation: fixture.manifest.release_id };
    const dir = join(root, "releases", "v1-" + ref.generation);
    const raw: Record<string, string | Buffer> = { ...fixture.contents };
    const mediaFile = join(root, "clip.webm");
    const ffmpeg = Bun.spawn(["ffmpeg", "-loglevel", "error", "-f", "lavfi", "-i", "color=size=16x16:rate=10:duration=0.5",
      "-f", "lavfi", "-i", "sine=frequency=660:sample_rate=48000:duration=0.5",
      "-c:v", "libvpx-vp9", "-c:a", "libopus", "-shortest", mediaFile], { stderr: "pipe" });
    expect(await ffmpeg.exited, await new Response(ffmpeg.stderr).text()).toBe(0);
    raw["videos/clip.webm"] = await readFile(mediaFile);
    const materials = JSON.parse(fixture.contents["data/materials.json"]);
    materials.materials[0].assets.push("videos/clip.webm");
    raw["data/materials.json"] = JSON.stringify(materials);
    raw["materials/41/lesson.html"] = fixture.contents["materials/41/lesson.html"]
      .replace("videos/intro.mp4", "videos/clip.webm")
      .replace("</video>", '</video><audio id="sound" src="../../videos/clip.webm"></audio>');
    raw["assets/lesson.js"] = fixture.contents["assets/lesson.js"] + `
window.addEventListener("load", async () => {
  const image = document.querySelector("#picture");
  const result = document.querySelector("#result");
  const css = getComputedStyle(result);
  const blocked = await fetch("http://127.0.0.1:${external.port}/external-test").then(() => false, () => true);
  let isolated = false;
  try { localStorage.getItem("test"); } catch { isolated = true; }
  const video = document.querySelector("#video");
  const sound = document.querySelector("#sound");
  video.muted = true;
  sound.muted = true;
  await Promise.all([video.play(), sound.play()]);
  document.body.dataset.checked = [css.color, css.fontWeight, image.naturalWidth, blocked, isolated,
    video.videoWidth, sound.duration > 0].join("|");
});
`;
    raw["materials/41/quiz.html"] = fixture.contents["materials/41/quiz.html"] + '<script>document.querySelector("#quiz").click()</script>';
    const files = [];
    for (const [path, body] of Object.entries(raw)) {
      const destination = join(dir, path);
      await mkdir(dirname(destination), { recursive: true });
      await writeFile(destination, body);
      const sha256 = createHash("sha256").update(body).digest("hex");
      files.push({ path, size: Buffer.byteLength(body), sha256, object_key: "content/objects/sha256/" + sha256 });
    }
    await writeFile(join(dir, "manifest.json"), JSON.stringify({ ...fixture.manifest, files }));
    const check = async (kind: "lesson" | "quiz", expected: string) => {
      const { url } = service.player(ref, 41, kind);
      const child = Bun.spawn([chromium!, "--headless=new", "--disable-gpu", "--disable-background-networking", "--autoplay-policy=no-user-gesture-required",
        // Opt in only for isolated CI environments where Chromium's namespace sandbox cannot start.
        ...(process.env.OCS_TEST_CHROMIUM_NO_SANDBOX === "1" ? ["--no-sandbox"] : []),
        "--user-data-dir=" + join(root, "profile-" + kind), "--virtual-time-budget=3500", "--dump-dom", url],
      { stdout: "pipe", stderr: "pipe" });
      const [out, err, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
      expect(code, err.slice(-800)).toBe(0);
      expect(out).toContain(expected);
    };
    await check("lesson", 'data-checked="rgb(24, 42, 12)|700|2|true|true|16|true"');
    await check("quiz", ">quiz answered</button>");
    expect(externalHits).toBe(0);
  } finally {
    renderer.stop(true);
    external.stop(true);
    await rm(root, { recursive: true, force: true });
  }
}, 30000);
