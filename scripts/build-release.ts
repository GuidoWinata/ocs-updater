import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { run, root } from "./common";
import { assertReleaseAvailable, DEFAULT_RELEASE_ENDPOINT, releaseEndpoint } from "./release-artifacts";
import { assertBundleMode, releaseArgs, stageReleaseSet, variantConfig } from "./release-variants";
import pkg from "../package.json";

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === "--help") {
  console.log("Usage: bun run build:release --version x.y.z [--kind full|light|both]");
  console.log("Default: both. Full is for offline first installation; light is for updates.");
  console.log("Artifacts: dist/releases/<version>/{full,light}/setup.exe and setup.exe.sig");
  console.log("Default updater endpoint: " + DEFAULT_RELEASE_ENDPOINT);
  process.exit(0);
}
if (process.platform !== "win32" || process.arch !== "x64") {
  throw new Error("The desktop release currently requires native Windows x64.");
}
const { version, kind } = releaseArgs(args, { defaultVersion: process.env.OCS_BUILD_VERSION ?? pkg.version });
const required = ["TAURI_SIGNING_PRIVATE_KEY", "OCS_TAURI_PUBLIC_KEY"] as const;
if (required.some(name => !process.env[name]?.trim())) {
  throw new Error("Release requires " + required.join(", ") + ". See docs/build-and-release.md.");
}
const endpoint = releaseEndpoint(process.env.OCS_TAURI_ENDPOINT);
console.log("Updater endpoint: " + endpoint);
console.log("Installer selection: " + kind);
const publicKey = process.env.OCS_TAURI_PUBLIC_KEY!.trim();
const releaseRoot = join(root, "dist", "releases");
const output = join(releaseRoot, version);
await assertReleaseAvailable(output);
await mkdir(releaseRoot, { recursive: true });
const lock = join(releaseRoot, ".build-lock");
try {
  await mkdir(lock);
} catch (error) {
  if ((error as NodeJS.ErrnoException).code === "EEXIST") {
    throw new Error("Another release build is running, or a prior build was interrupted. Inspect dist/releases/.build-lock before retrying.");
  }
  throw error;
}
try {
  await assertReleaseAvailable(output);
  await writeFile(join(lock, "build.json"), JSON.stringify({ pid: process.pid, version, kind, started_at: new Date().toISOString() }));
  process.env.OCS_DEMO_UPDATER = "0";
  process.env.OCS_BUILD_VERSION = version;
  const configDir = join(root, "dist", "release-build", version);
  await mkdir(configDir, { recursive: true });
  const configPath = join(configDir, "tauri.release.json");
  await writeFile(configPath, JSON.stringify({
    version,
    bundle: { createUpdaterArtifacts: true, windows: { allowDowngrades: false } },
    plugins: {
      updater: {
        pubkey: publicKey,
        endpoints: [endpoint],
        requireSignedVersion: true,
        allowDowngrades: false,
        windows: { installMode: "passive" },
      },
    },
  }, null, 2) + "\n");

  // Compile native/frontend/sidecar at one version; only the NSIS packaging differs.
  await run([process.execPath, "run", "build"]);
  await run([process.execPath, "run", "typecheck"]);
  await run([process.execPath, "run", "test"]);
  await run(["powershell.exe", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", "tests/windows-installer-guard.ps1"]);
  await run([process.execPath, "run", "build:desktop", "--no-bundle", "--config", configPath]);

  const target = join(root, "src-tauri", "target", "x86_64-pc-windows-msvc", "release");
  const installer = join(target, "bundle", "nsis", "One Click School_" + version + "_x64-setup.exe");
  const manifest = join(root, "src-tauri", "target", "ocs-payload.json");
  const generatedNsis = join(target, "nsis", "x64", "installer.nsi");
  await stageReleaseSet({
    output, version, kind, publicKey,
    bundle: async variant => {
      const overlay = join(configDir, "tauri." + variant + ".json");
      await writeFile(overlay, JSON.stringify(variantConfig(variant), null, 2) + "\n");
      // Tauri reuses the raw filename for both variants. Never stage a stale bundle.
      await rm(installer, { force: true });
      await rm(installer + ".sig", { force: true });
      await rm(manifest, { force: true });
      await rm(generatedNsis, { force: true });
      console.log("Bundling " + variant + " installer...");
      await run([process.execPath, "run", "tauri", "bundle", "--target", "x86_64-pc-windows-msvc",
        "--bundles", "nsis", "--config", configPath, "--config", overlay, "--ci"]);
      assertBundleMode((await readFile(generatedNsis, "utf8")).replace(/\r\n/g, "\n"), variant);
      return { installer, signature: installer + ".sig", payload: JSON.parse(await readFile(manifest, "utf8")) };
    },
  });
  console.log("Release ready: " + output);
  if (kind !== "light") console.log("Full offline installation: " + join(output, "full", "setup.exe"));
  if (kind !== "full") console.log("Upload light/setup.exe, light/setup.exe.sig and release-set.json to OCS Admin Portal.");
} finally {
  await rm(lock, { recursive: true, force: true });
}
