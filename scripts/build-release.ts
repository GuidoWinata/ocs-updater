import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { run, root } from "./common";
import { assertReleaseAvailable, DEFAULT_RELEASE_ENDPOINT, releaseEndpoint, releaseVersion, stageRelease } from "./release-artifacts";
import pkg from "../package.json";

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === "--help") {
  console.log("Usage: bun run build:release [--version x.y.z]");
  console.log("Builds and verifies dist/releases/<version>/setup.exe and setup.exe.sig for Central upload.");
  console.log("Default updater endpoint: " + DEFAULT_RELEASE_ENDPOINT);
  process.exit(0);
}
if (args.length !== 0 && (args.length !== 2 || args[0] !== "--version")) {
  throw new Error("Usage: bun run build:release [--version x.y.z]");
}
if (process.platform !== "win32" || process.arch !== "x64") {
  throw new Error("The desktop release currently requires native Windows x64.");
}
const version = releaseVersion(args[1] ?? process.env.OCS_BUILD_VERSION ?? pkg.version);
const required = [
  "TAURI_SIGNING_PRIVATE_KEY", "OCS_TAURI_PUBLIC_KEY",
] as const;
if (required.some(name => !process.env[name]?.trim())) {
  throw new Error("Release requires " + required.join(", ") + ". See docs/build-and-release.md.");
}
const endpoint = releaseEndpoint(process.env.OCS_TAURI_ENDPOINT);
console.log("Updater endpoint: " + endpoint);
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
  await writeFile(join(lock, "build.json"), JSON.stringify({ pid: process.pid, version, started_at: new Date().toISOString() }));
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
  // The exact same version is compiled into React, Elysia and the Tauri app.
  await run([process.execPath, "run", "build"]);
  await run([process.execPath, "run", "typecheck"]);
  await run([process.execPath, "run", "test"]);
  await run([process.execPath, "run", "build:desktop", "--config", configPath]);
  const installer = join(root, "src-tauri", "target", "x86_64-pc-windows-msvc",
    "release", "bundle", "nsis", "One Click School_" + version + "_x64-setup.exe");
  await stageRelease({
    installer,
    signature: installer + ".sig",
    publicKey,
    version,
    output,
  });
  console.log("Release ready for upload: " + output);
  console.log("Upload setup.exe and setup.exe.sig in OCS Admin, then publish the release there.");
} finally {
  await rm(lock, { recursive: true, force: true });
}
