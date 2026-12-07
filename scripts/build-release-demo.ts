import { constants } from "node:fs";
import { access, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { root, run } from "./common";
import { assertReleaseAvailable, DEFAULT_RELEASE_ENDPOINT, releaseEndpoint, releaseVersion } from "./release-artifacts";

const usage = "Usage: bun run build:release:demo --version x.y.z [--check]";

export function demoReleaseArgs(args: string[]): { version: string; checkOnly: boolean } {
  if (args[0] !== "--version" || (args.length !== 2 && !(args.length === 3 && args[2] === "--check"))) {
    throw new Error(usage);
  }
  return { version: releaseVersion(args[1]), checkOnly: args[2] === "--check" };
}

export async function demoReleaseEnvironment(localAppData: string, password = ""): Promise<Record<string, string>> {
  if (!localAppData.trim()) {
    throw new Error("LOCALAPPDATA is not set. Run this command on the Windows developer computer.");
  }
  const keyDir = join(localAppData, "OCS-Development", "tauri-demo-keys");
  const privateKeyPath = join(keyDir, "update.key");
  const publicKeyPath = privateKeyPath + ".pub";

  for (const path of [privateKeyPath, publicKeyPath]) {
    try {
      await access(path, constants.R_OK);
      const info = await stat(path);
      if (!info.isFile() || info.size === 0) throw new Error("Not a non-empty file");
    } catch {
      throw new Error("Demo signing key is missing, empty or unreadable: " + path
        + ". Restore the existing key pair; do not generate a new signing identity.");
    }
  }

  const publicKey = (await readFile(publicKeyPath, "utf8")).trim();
  const decoded = Buffer.from(publicKey, "base64");
  const lines = decoded.toString("utf8").trimEnd().split(/\r?\n/);
  const key = Buffer.from(lines[1] ?? "", "base64");
  if (decoded.toString("base64") !== publicKey || lines.length !== 2
      || !lines[0].startsWith("untrusted comment: ") || key.toString("base64") !== lines[1]
      || key.length !== 42 || !["Ed", "ED"].includes(key.subarray(0, 2).toString("ascii"))) {
    throw new Error("Demo public key format is invalid. Restore the existing update.key.pub.");
  }

  // Pass a file path, never the private key contents, to the release build.
  // Override stale production or localhost settings for this hosted-demo command.
  return {
    TAURI_SIGNING_PRIVATE_KEY: privateKeyPath,
    TAURI_SIGNING_PRIVATE_KEY_PASSWORD: password,
    OCS_TAURI_PUBLIC_KEY: publicKey,
    OCS_TAURI_ENDPOINT: releaseEndpoint(DEFAULT_RELEASE_ENDPOINT),
    OCS_DEMO_UPDATER: "0",
  };
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === "--help") {
    console.log(usage);
    console.log("Reuse the existing local demo signing key and build for the hosted HTTPS Central.");
    console.log("--check validates key files and the release destination without compiling.");
    console.log("Endpoint: " + DEFAULT_RELEASE_ENDPOINT);
  } else {
    if (process.platform !== "win32" || process.arch !== "x64") {
      throw new Error("The hosted desktop demo release requires native Windows x64.");
    }
    const { version, checkOnly } = demoReleaseArgs(args);
    const env = await demoReleaseEnvironment(process.env.LOCALAPPDATA ?? "", process.env.OCS_DEMO_SIGNING_KEY_PASSWORD ?? "");
    const output = join(root, "dist", "releases", version);
    await assertReleaseAvailable(output);
    console.log("Hosted demo release: " + version);
    console.log("Signing key files: present (existing demo identity)");
    console.log("Updater endpoint: " + env.OCS_TAURI_ENDPOINT);
    console.log("Release destination: " + output);
    if (checkOnly) {
      console.log("DEMO_RELEASE_CONFIG_OK (no build, signing, upload or publish performed)");
    } else {
      await run([process.execPath, "run", "build:release", "--version", version], root, env);
    }
  }
}
