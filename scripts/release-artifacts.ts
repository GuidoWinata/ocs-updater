import { createHash, createPublicKey, verify } from "node:crypto";
import { createReadStream } from "node:fs";
import { copyFile, lstat, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

export function releaseVersion(value: string): string {
  if (!/^(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})$/.test(value)
      || value.split(".").some(part => Number(part) > 65535)) {
    throw new Error("Use a stable x.y.z version with components from 0 to 65535.");
  }
  return value;
}

export const DEFAULT_RELEASE_ENDPOINT = "https://ocs-admin-api.smartlogy.fun/api/v1/desktop/windows/x86_64/{{current_version}}";

export function releaseEndpoint(value?: string): string {
  const resolved = value?.trim() || DEFAULT_RELEASE_ENDPOINT;
  const endpoint = new URL(resolved);
  if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) {
    throw new Error("Production update endpoint must use HTTPS without credentials, query parameters or a fragment.");
  }
  // Validate with URL, but retain literal Tauri placeholders in the config file.
  return resolved;
}

export async function assertReleaseAvailable(output: string): Promise<void> {
  try {
    await lstat(output);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
  throw new Error("Release already exists; do not overwrite published artifacts: " + output);
}

function decodeBase64(value: string, name: string): Buffer {
  const encoded = value.trim();
  const decoded = Buffer.from(encoded, "base64");
  if (!encoded || decoded.toString("base64") !== encoded) {
    throw new Error("Invalid base64 in " + name + ".");
  }
  return decoded;
}

function decodeLines(encoded: string, name: string): string[] {
  const raw = decodeBase64(encoded, name).toString("utf8");
  return raw.replace(/\r?\n$/, "").split(/\r?\n/);
}

export async function verifyReleaseArtifact(
  installer: string,
  signatureText: string,
  publicKeyText: string,
  version: string,
): Promise<{ sha256: string; bytes: number }> {
  releaseVersion(version);
  const keyLines = decodeLines(publicKeyText, "Tauri public key");
  if (keyLines.length !== 2 || !keyLines[0].startsWith("untrusted comment: ")) {
    throw new Error("Invalid Tauri public key format.");
  }
  const key = decodeBase64(keyLines[1], "Minisign public key");
  if (key.length !== 42 || !["Ed", "ED"].includes(key.subarray(0, 2).toString("ascii"))) {
    throw new Error("Unsupported Minisign public key.");
  }
  const lines = decodeLines(signatureText, "Tauri signature");
  if (lines.length !== 4 || !lines[0].startsWith("untrusted comment: ")
      || !lines[2].startsWith("trusted comment: ")) {
    throw new Error("Invalid Tauri signature format.");
  }
  const signature = decodeBase64(lines[1], "Minisign signature");
  const globalSignature = decodeBase64(lines[3], "Minisign global signature");
  // Current Tauri uses prehashed Minisign. Legacy Ed signatures cannot be streamed.
  if (signature.length !== 74 || signature.subarray(0, 2).toString("ascii") !== "ED"
      || globalSignature.length !== 64) {
    throw new Error("A current, prehashed Tauri signature is required.");
  }
  if (!key.subarray(2, 10).equals(signature.subarray(2, 10))) {
    throw new Error("Installer was signed with a different updater key.");
  }
  const trustedComment = lines[2].slice("trusted comment: ".length);
  const publicKey = createPublicKey({
    key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), key.subarray(10)]),
    format: "der",
    type: "spki",
  });
  // Verify the trusted comment before using its version.
  if (!verify(null, Buffer.concat([signature.subarray(10), Buffer.from(trustedComment)]),
      publicKey, globalSignature)) {
    throw new Error("Minisign trusted comment signature is invalid.");
  }
  const signedVersions = trustedComment.split("\t").filter(field => field.startsWith("version:"));
  if (signedVersions.length !== 1 || signedVersions[0].slice("version:".length) !== version) {
    throw new Error("Signature version does not match release version " + version + ".");
  }

  const prehash = createHash("blake2b512");
  const checksum = createHash("sha256");
  let bytes = 0;
  let magic = Buffer.alloc(0);
  for await (const chunk of createReadStream(installer)) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    if (bytes === 0) magic = buffer.subarray(0, 2);
    bytes += buffer.length;
    if (bytes > 1024 * 1024 * 1024) throw new Error("Installer exceeds the 1 GiB limit.");
    prehash.update(buffer);
    checksum.update(buffer);
  }
  if (bytes < 2 || magic.toString("ascii") !== "MZ") {
    throw new Error("Expected a Windows executable installer.");
  }
  if (!verify(null, prehash.digest(), publicKey, signature.subarray(10))) {
    throw new Error("Installer signature verification failed.");
  }
  return { sha256: checksum.digest("hex"), bytes };
}

export async function stageRelease(args: {
  installer: string;
  signature: string;
  publicKey: string;
  version: string;
  output: string;
  kind?: "full" | "light";
}): Promise<void> {
  releaseVersion(args.version);
  await assertReleaseAvailable(args.output);
  await mkdir(dirname(args.output), { recursive: true });
  const stage = await mkdtemp(join(dirname(args.output), ".stage-" + args.version + "-"));
  try {
    await copyFile(args.installer, join(stage, "setup.exe"));
    await copyFile(args.signature, join(stage, "setup.exe.sig"));
    // Verify the staged bytes, so the checksum and signature describe what is uploaded.
    const result = await verifyReleaseArtifact(
      join(stage, "setup.exe"),
      await readFile(join(stage, "setup.exe.sig"), "utf8"),
      args.publicKey,
      args.version,
    );
    await writeFile(join(stage, "setup.exe.sha256"), result.sha256 + "  setup.exe\n");
    await writeFile(join(stage, "release.json"), JSON.stringify({
      version: args.version,
      ...(args.kind ? { kind: args.kind, webview2: args.kind === "full" ? "offlineInstaller" : "skip" } : {}),
      platform: "windows",
      architecture: "x86_64",
      installer: "setup.exe",
      signature: "setup.exe.sig",
      sha256: result.sha256,
      size: result.bytes,
      built_at: new Date().toISOString(),
    }, null, 2) + "\n");
    await assertReleaseAvailable(args.output);
    await rename(stage, args.output);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}
