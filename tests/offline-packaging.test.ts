import { test, expect } from "bun:test";
import { createHash, generateKeyPairSync, verify } from "node:crypto";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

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
    const first = Bun.spawn(args, { env, stdout: "pipe", stderr: "pipe" });
    const firstError = await new Response(first.stderr).text();
    expect(await first.exited, firstError).toBe(0);
    const second = Bun.spawn(args, { env, stdout: "pipe", stderr: "pipe" });
    expect(await second.exited).not.toBe(0);
    const extracted = join(directory, "extracted");
    // Expand-Archive requires .zip extension; use an isolated copy.
    const zip = join(directory, "test.zip");
    await writeFile(zip, await readFile(output));
    const unzip = Bun.spawn(["powershell.exe", "-NoProfile", "-Command", "Expand-Archive -LiteralPath $env:OCS_TEST_ZIP -DestinationPath $env:OCS_TEST_OUT -ErrorAction Stop"], { env: { ...process.env, OCS_TEST_ZIP: zip, OCS_TEST_OUT: extracted }, stdout: "pipe", stderr: "pipe" });
    expect(await unzip.exited).toBe(0);
    const manifest = await readFile(join(extracted, "manifest.json"));
    const signature = await readFile(join(extracted, "manifest.sig"));
    const checksums = await readFile(join(extracted, "checksums.json"));
    expect(verify(null, manifest, publicKey, signature)).toBe(true);
    expect(JSON.parse(manifest.toString()).checksums_sha256).toBe(createHash("sha256").update(checksums).digest("hex"));
    expect(await readFile(join(extracted, "payload", "synthetic-setup.exe"))).toEqual(payload);
  } finally {
    if (!resolve(directory).startsWith(resolve(tmpdir()) + "\\")) throw new Error("Unsafe cleanup path");
    await rm(directory, { recursive: true, force: true });
  }
}, 30000);
