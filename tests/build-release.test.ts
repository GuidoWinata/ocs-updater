import { expect, test } from "bun:test";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DEFAULT_RELEASE_ENDPOINT, releaseEndpoint, releaseVersion, stageRelease, verifyReleaseArtifact } from "../scripts/release-artifacts";
import { demoReleaseArgs, demoReleaseEnvironment } from "../scripts/build-release-demo";
import { assertBundleMode, payloadManifestDigest, releaseArgs, releaseKinds, stageReleaseSet, variantConfig, type ReleaseKind } from "../scripts/release-variants";

function fixture(payload: Buffer, version = "2.0.0", keyPair = generateKeyPairSync("ed25519")) {
  const { privateKey, publicKey } = keyPair;
  const keyId = Buffer.from("0102030405060708", "hex");
  const publicBytes = publicKey.export({ format: "der", type: "spki" }).subarray(-32);
  const publicBlob = Buffer.concat([Buffer.from("Ed"), keyId, publicBytes]);
  const key = Buffer.from("untrusted comment: fixture public key\n" + publicBlob.toString("base64") + "\n").toString("base64");
  const signature = sign(null, createHash("blake2b512").update(payload).digest(), privateKey);
  const signatureBlob = Buffer.concat([Buffer.from("ED"), keyId, signature]);
  const comment = "timestamp:1\tfile:setup.exe\tversion:" + version;
  const global = sign(null, Buffer.concat([signature, Buffer.from(comment)]), privateKey);
  const lines = ["untrusted comment: fixture signature", signatureBlob.toString("base64"),
    "trusted comment: " + comment, global.toString("base64")];
  return { key, signature: Buffer.from(lines.join("\n")).toString("base64"), lines };
}

test("release defaults to the Smartlogy Admin API and permits explicit HTTPS overrides", () => {
  const hosted = "https://ocs-admin-api.smartlogy.fun/api/v1/desktop/windows/x86_64/{{current_version}}";
  expect(DEFAULT_RELEASE_ENDPOINT).toBe(hosted);
  expect(releaseEndpoint()).toBe(hosted);
  expect(releaseEndpoint("   ")).toBe(hosted);
  expect(releaseEndpoint(" " + hosted + " ")).toBe(hosted);
  const staging = "https://staging.example.com/api/v1/desktop/windows/x86_64/{{current_version}}";
  expect(releaseEndpoint(staging)).toBe(staging);
});

test("production release configuration preserves placeholders and rejects unsafe versions/URLs", () => {
  const endpoint = "https://central.example/api/v1/desktop/windows/x86_64/{{current_version}}";
  expect(releaseEndpoint(endpoint)).toBe(endpoint);
  expect(releaseVersion("1.0.3")).toBe("1.0.3");
  for (const version of ["../2.0.0", "01.0.0", "1.0", "1.2.3-beta", "65536.0.0"]) {
    expect(() => releaseVersion(version)).toThrow();
  }
  for (const endpoint of ["http://central.example/update", "https://user:secret@central.example/update", "https://central.example/update?token=secret", "https://central.example/update#secret"]) {
    expect(() => releaseEndpoint(endpoint)).toThrow();
  }
});

test("staging verifies exact installer bytes, signed version and immutable output", async () => {
  const directory = await mkdtemp(join(tmpdir(), "ocs-release-stage-"));
  try {
    const payload = Buffer.from("MZ Synthetic test installer. Do not execute.");
    const data = fixture(payload);
    const installer = join(directory, "input.exe");
    const signature = join(directory, "input.exe.sig");
    await writeFile(installer, payload);
    await writeFile(signature, data.signature);
    const output = join(directory, "releases", "2.0.0");
    const input = { installer, signature, publicKey: data.key, version: "2.0.0", output };
    await stageRelease(input);
    expect(await readFile(join(output, "setup.exe"))).toEqual(payload);
    expect(await readFile(join(output, "setup.exe.sig"), "utf8")).toBe(data.signature);
    const release = JSON.parse(await readFile(join(output, "release.json"), "utf8"));
    expect(release.version).toBe("2.0.0");
    expect(release.size).toBe(payload.length);
    expect(release.sha256).toBe(createHash("sha256").update(payload).digest("hex"));
    await expect(stageRelease(input)).rejects.toThrow("already exists");
    expect(await readFile(join(output, "setup.exe"))).toEqual(payload);
    await expect(verifyReleaseArtifact(installer, data.signature, data.key, "2.0.1"))
      .rejects.toThrow("version does not match");
    await writeFile(installer, Buffer.concat([payload, Buffer.from("tampered")]));
    await expect(verifyReleaseArtifact(installer, data.signature, data.key, "2.0.0"))
      .rejects.toThrow("signature verification failed");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("tampering with trusted comment or using another key cannot validate a release", async () => {
  const directory = await mkdtemp(join(tmpdir(), "ocs-release-signature-"));
  try {
    const payload = Buffer.from("MZ A different synthetic installer.");
    const data = fixture(payload);
    const installer = join(directory, "input.exe");
    await writeFile(installer, payload);
    const tamperedLines = [...data.lines];
    tamperedLines[2] = tamperedLines[2].replace("version:2.0.0", "version:2.0.1");
    const tampered = Buffer.from(tamperedLines.join("\n")).toString("base64");
    await expect(verifyReleaseArtifact(installer, tampered, data.key, "2.0.1"))
      .rejects.toThrow("trusted comment signature");
    const anotherKey = fixture(payload).key;
    await expect(verifyReleaseArtifact(installer, data.signature, anotherKey, "2.0.0"))
      .rejects.toThrow();
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("hosted demo requires an explicit valid release version and supports check-only", () => {
  expect(demoReleaseArgs(["--version", "1.0.4"])).toEqual({ version: "1.0.4", kind: "both", checkOnly: false });
  expect(demoReleaseArgs(["--version", "1.0.4", "--check"])).toEqual({ version: "1.0.4", kind: "both", checkOnly: true });
  for (const args of [[], ["1.0.4"], ["--version", "../1.0.4"], ["--version", "1.0.4", "--unknown"]]) {
    expect(() => demoReleaseArgs(args)).toThrow();
  }
});

test("hosted demo loads the existing key files and pins the HTTPS endpoint without reading the private key", async () => {
  const localAppData = await mkdtemp(join(tmpdir(), "ocs-demo-config-"));
  try {
    const keyDir = join(localAppData, "OCS-Development", "tauri-demo-keys");
    await mkdir(keyDir, { recursive: true });
    const privatePath = join(keyDir, "update.key");
    const publicPath = privatePath + ".pub";
    const data = fixture(Buffer.from("MZ demo configuration fixture"));
    await expect(demoReleaseEnvironment(localAppData)).rejects.toThrow("Restore the existing key pair");
    await writeFile(privatePath, "test placeholder, not a real private key");
    await expect(demoReleaseEnvironment(localAppData)).rejects.toThrow("Restore the existing key pair");
    await writeFile(publicPath, data.key + "\n");
    const env = await demoReleaseEnvironment(localAppData);
    expect(env).toEqual({
      TAURI_SIGNING_PRIVATE_KEY: privatePath,
      TAURI_SIGNING_PRIVATE_KEY_PASSWORD: "",
      OCS_TAURI_PUBLIC_KEY: data.key,
      OCS_TAURI_ENDPOINT: DEFAULT_RELEASE_ENDPOINT,
      OCS_DEMO_UPDATER: "0",
    });
    expect((await demoReleaseEnvironment(localAppData, "fixture-password")).TAURI_SIGNING_PRIVATE_KEY_PASSWORD).toBe("fixture-password");
    expect(await readFile(privatePath, "utf8")).toBe("test placeholder, not a real private key");
    await writeFile(publicPath, "invalid");
    await expect(demoReleaseEnvironment(localAppData)).rejects.toThrow("Demo public key format is invalid");
  } finally {
    await rm(localAppData, { recursive: true, force: true });
  }
});

test("release selections default to both and configure only packaging differences", () => {
  expect(releaseArgs(["--version", "1.0.6"])).toEqual({ version: "1.0.6", kind: "both", checkOnly: false });
  expect(releaseArgs(["--kind", "light", "--version", "1.0.6"])).toEqual({ version: "1.0.6", kind: "light", checkOnly: false });
  expect(demoReleaseArgs(["--kind", "full", "--version", "1.0.6", "--check"])).toEqual({ version: "1.0.6", kind: "full", checkOnly: true });
  expect(releaseKinds("both")).toEqual(["light", "full"]);
  expect(releaseKinds("light")).toEqual(["light"]);
  expect(variantConfig("full").bundle.windows).toEqual({
    webviewInstallMode: { type: "offlineInstaller", silent: true },
    nsis: { installerHooks: "nsis/hooks.nsh" },
  });
  expect(variantConfig("light").bundle.windows).toEqual({
    webviewInstallMode: { type: "skip", silent: null },
    nsis: { installerHooks: "nsis/hooks-light.nsh" },
  });
  for (const args of [
    ["--version", "1.0.6", "--kind", "../full"],
    ["--version", "1.0.6", "--kind", "light", "--kind", "full"],
    ["--version", "1.0.6", "--version", "1.0.7"],
    ["--version", "1.0.6", "--check"],
    ["--kind", "light"],
  ]) {
    expect(() => releaseArgs(args)).toThrow();
  }
});

const payloadFixture = () => [
  { path: "OCS.exe", bytes: 100, sha256: "A".repeat(64) },
  { path: "ocs-backend.exe", bytes: 200, sha256: "B".repeat(64) },
  { path: "migrations/0001.sql", bytes: 10, sha256: "C".repeat(64) },
];

test("packaging checks detect mismatched application payloads and accidental WebView2 inclusion", () => {
  const payload = payloadFixture();
  expect(payloadManifestDigest(payload)).toBe(payloadManifestDigest([...payload].reverse()));
  expect(payloadManifestDigest(payload)).not.toBe(payloadManifestDigest([
    { ...payload[0], bytes: 101 }, ...payload.slice(1),
  ]));
  expect(() => payloadManifestDigest([...payload, payload[0]])).toThrow();
  expect(() => payloadManifestDigest([{ ...payload[0], path: "../OCS.exe" }, ...payload.slice(1)])).toThrow();
  const light = '!include "C:\\repo\\nsis\\hooks-light.nsh"\n!define INSTALLWEBVIEW2MODE ""\n!define WEBVIEW2INSTALLERPATH ""\n';
  const full = '!include "C:\\repo\\nsis\\hooks.nsh"\n!define INSTALLWEBVIEW2MODE "offlineInstaller"\n!define WEBVIEW2INSTALLERPATH "C:\\runtime.exe"\n';
  expect(() => assertBundleMode(light, "light")).not.toThrow();
  expect(() => assertBundleMode(full, "full")).not.toThrow();
  expect(() => assertBundleMode(full, "light")).toThrow();
  expect(() => assertBundleMode(light.replace('INSTALLWEBVIEW2MODE ""', 'INSTALLWEBVIEW2MODE "downloadBootstrapper"'), "light")).toThrow();
});

test("a release set verifies and stages both immutable installers with distinct signatures", async () => {
  const directory = await mkdtemp(join(tmpdir(), "ocs-dual-release-"));
  try {
    const keyPair = generateKeyPairSync("ed25519");
    const artifacts = {
      light: Buffer.from("MZ light test fixture"),
      full: Buffer.from("MZ full test fixture with pretend runtime contents"),
    };
    const version = "2.0.0";
    const publicKey = fixture(artifacts.light, version, keyPair).key;
    const output = join(directory, version);
    const bundle = async (kind: ReleaseKind) => {
      const installer = join(directory, kind + ".exe");
      const signature = installer + ".sig";
      await writeFile(installer, artifacts[kind]);
      await writeFile(signature, fixture(artifacts[kind], version, keyPair).signature);
      return { installer, signature, payload: payloadFixture() };
    };
    await stageReleaseSet({ output, version, kind: "both", publicKey, bundle });
    const set = JSON.parse(await readFile(join(output, "release-set.json"), "utf8"));
    expect(set.central_upload).toBe("light");
    expect(set.artifacts.light.size).toBe(artifacts.light.length);
    expect(set.artifacts.full.size).toBe(artifacts.full.length);
    for (const kind of ["full", "light"] as const) {
      const file = join(output, kind, "setup.exe");
      const signature = await readFile(file + ".sig", "utf8");
      expect(await readFile(file)).toEqual(artifacts[kind]);
      expect((await verifyReleaseArtifact(file, signature, publicKey, version)).bytes).toBe(artifacts[kind].length);
      const metadata = JSON.parse(await readFile(join(output, kind, "release.json"), "utf8"));
      expect(metadata.kind).toBe(kind);
    }
    await expect(verifyReleaseArtifact(join(output, "full", "setup.exe"),
      await readFile(join(output, "light", "setup.exe.sig"), "utf8"), publicKey, version)).rejects.toThrow();
    await expect(stageReleaseSet({ output, version, kind: "both", publicKey, bundle })).rejects.toThrow("already exists");

    const incomplete = join(directory, "incomplete");
    await expect(stageReleaseSet({
      output: incomplete, version, kind: "both", publicKey,
      bundle: async kind => {
        const result = await bundle(kind);
        if (kind === "full") result.payload[0].bytes++;
        return result;
      },
    })).rejects.toThrow("same application payload");
    await expect(readFile(join(incomplete, "release-set.json"))).rejects.toThrow();

    const lightOnly = join(directory, "light-only");
    await stageReleaseSet({ output: lightOnly, version, kind: "light", publicKey, bundle });
    expect(JSON.parse(await readFile(join(lightOnly, "release-set.json"), "utf8")).central_upload).toBe("light");
    await expect(readFile(join(lightOnly, "full", "setup.exe"))).rejects.toThrow();
    const fullOnly = join(directory, "full-only");
    await stageReleaseSet({ output: fullOnly, version, kind: "full", publicKey, bundle });
    expect(JSON.parse(await readFile(join(fullOnly, "release-set.json"), "utf8")).central_upload).toBeNull();
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
