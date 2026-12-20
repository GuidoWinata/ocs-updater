import { test, expect } from "bun:test";
import { createHash, generateKeyPairSync, verify } from "node:crypto";
import { mkdtemp, readFile, readdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, relative, isAbsolute, sep } from "node:path";

async function capture(args: string[], env: Record<string, string | undefined>) {
  const child = Bun.spawn(args, { env, stdout: "pipe", stderr: "pipe" });
  const [exitCode, stdout, stderr] = await Promise.all([
    child.exited, new Response(child.stdout).text(), new Response(child.stderr).text(),
  ]);
  return { exitCode, output: stdout + stderr };
}

test.skipIf(process.platform !== "win32")("offline packaging signs the exact checksum inventory and refuses overwrite", async () => {
  const directory = await mkdtemp(join(tmpdir(), "ocs-pack-test-"));
  try {
    const { privateKey, publicKey } = generateKeyPairSync("ed25519");
    const seed = privateKey.export({ format: "der", type: "pkcs8" }).subarray(-32);
    const pub = publicKey.export({ format: "der", type: "spki" }).subarray(-32);
    const key = join(directory, "fixture-private.key");
    await writeFile(key, Buffer.concat([seed, pub]).toString("hex"));
    const installer = join(directory, "synthetic-setup.exe");
    const payload = Buffer.from("Synthetic test payload. Never execute.");
    await writeFile(installer, payload);
    const output = join(directory, "test.ocs");
    const env = { ...process.env, OCS_SIGNING_PRIVATE_KEY_PATH: key, OCS_OFFLINE_PUBLIC_KEY: pub.toString("hex") };
    const args = [process.execPath, "run", "scripts/package-offline.ts", "--installer", installer, "--out", output, "--sequence", "2", "--minimum", "0.9.0"];
    const first = await capture(args, env);
    expect(first.exitCode, first.output).toBe(0);
    const originalArtifact = await readFile(output);
    const second = await capture(args, env);
    expect(second.exitCode, second.output).not.toBe(0);
    expect(second.output).toContain("published artifacts are immutable");
    expect(await readFile(output)).toEqual(originalArtifact);

    // .ocs is a ZIP archive. Read the actual artifact without copying it or
    // relying on the PowerShell Archive module's extension checks.
    const extracted = join(directory, "extracted");
    const unzip = await capture([
      "powershell.exe", "-NoProfile", "-NonInteractive", "-Command",
      "$ErrorActionPreference = 'Stop'; Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory($env:OCS_TEST_ARCHIVE, $env:OCS_TEST_OUT)",
    ], { ...process.env, OCS_TEST_ARCHIVE: output, OCS_TEST_OUT: extracted });
    expect(unzip.exitCode, unzip.output).toBe(0);
    expect((await readdir(extracted)).sort()).toEqual(["checksums.json", "manifest.json", "manifest.sig", "payload"]);
    expect(await readdir(join(extracted, "payload"))).toEqual(["synthetic-setup.exe"]);
    const manifest = await readFile(join(extracted, "manifest.json"));
    const signature = await readFile(join(extracted, "manifest.sig"));
    const checksums = await readFile(join(extracted, "checksums.json"));
    expect(verify(null, manifest, publicKey, signature)).toBe(true);
    expect(JSON.parse(manifest.toString()).checksums_sha256).toBe(createHash("sha256").update(checksums).digest("hex"));
    const extractedPayload = await readFile(join(extracted, "payload", "synthetic-setup.exe"));
    expect(extractedPayload).toEqual(payload);
    const payloadHash = createHash("sha256").update(extractedPayload).digest("hex");
    expect(JSON.parse(checksums.toString())).toEqual([
      { path: "payload/synthetic-setup.exe", size: payload.length, sha256: payloadHash },
    ]);
    expect(JSON.parse(manifest.toString()).payload_sha256).toBe(payloadHash);
  } finally {
    const cleanupPath = relative(resolve(tmpdir()), resolve(directory));
    if (!cleanupPath.startsWith("ocs-pack-test-") || isAbsolute(cleanupPath) || cleanupPath.includes(sep)) {
      throw new Error("Unsafe cleanup path");
    }
    await rm(directory, { recursive: true, force: true });
  }
}, 30000);
