import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { assertReleaseAvailable, releaseVersion, stageRelease } from "./release-artifacts";

export type ReleaseKind = "full" | "light";
export type ReleaseSelection = ReleaseKind | "both";

export function releaseArgs(
  args: string[],
  options: { defaultVersion?: string; allowCheck?: boolean } = {},
): { version: string; kind: ReleaseSelection; checkOnly: boolean } {
  let version: string | undefined;
  let kind: ReleaseSelection = "both";
  let checkOnly = false;
  const seen = new Set<string>();
  for (let i = 0; i < args.length; i++) {
    const option = args[i];
    if (seen.has(option)) throw new Error("Duplicate option: " + option);
    seen.add(option);
    if (option === "--version") {
      version = releaseVersion(args[++i] ?? "");
    } else if (option === "--kind") {
      const value = args[++i];
      if (value !== "full" && value !== "light" && value !== "both") {
        throw new Error("--kind must be full, light or both.");
      }
      kind = value;
    } else if (option === "--check" && options.allowCheck) {
      checkOnly = true;
    } else {
      throw new Error("Unknown release option: " + option);
    }
  }
  return { version: releaseVersion(version ?? options.defaultVersion ?? ""), kind, checkOnly };
}

export function releaseKinds(selection: ReleaseSelection): ReleaseKind[] {
  // Build the lightweight package first; a full offline bundle may need the
  // official WebView2 installer on the developer machine.
  return selection === "both" ? ["light", "full"] : [selection];
}

export function variantConfig(kind: ReleaseKind) {
  return {
    bundle: {
      windows: {
        webviewInstallMode: kind === "full"
          ? { type: "offlineInstaller", silent: true }
          : { type: "skip", silent: null },
        nsis: { installerHooks: kind === "full" ? "nsis/hooks.nsh" : "nsis/hooks-light.nsh" },
      },
    },
  };
}

type PayloadFile = { path: string; bytes: number; sha256: string };

export function payloadManifestDigest(input: unknown): string {
  if (!Array.isArray(input) || input.length < 3) throw new Error("Incomplete NSIS payload manifest.");
  const files: PayloadFile[] = input.map(item => {
    if (!item || typeof item.path !== "string" ||
        !/^(OCS\.exe|ocs-backend\.exe|migrations\/[A-Za-z0-9_.-]+\.sql)$/.test(item.path) ||
        !Number.isSafeInteger(item.bytes) || item.bytes <= 0 ||
        typeof item.sha256 !== "string" || !/^[a-fA-F0-9]{64}$/.test(item.sha256)) {
      throw new Error("Invalid NSIS payload manifest entry.");
    }
    return { path: item.path, bytes: item.bytes, sha256: item.sha256.toLowerCase() };
  }).sort((a, b) => a.path.localeCompare(b.path, "en"));
  const names = new Set(files.map(file => file.path.toLowerCase()));
  if (names.size !== files.length || !names.has("ocs.exe") || !names.has("ocs-backend.exe")
      || !files.some(file => file.path.startsWith("migrations/"))) {
    throw new Error("Incomplete or duplicate NSIS payload files.");
  }
  return createHash("sha256").update(JSON.stringify(files)).digest("hex");
}

export function assertBundleMode(source: string, kind: ReleaseKind): void {
  const mode = source.match(/^!define INSTALLWEBVIEW2MODE "([^"]*)"$/m)?.[1];
  const runtime = source.match(/^!define WEBVIEW2INSTALLERPATH "([^"]*)"$/m)?.[1];
  const hook = kind === "full" ? "hooks.nsh" : "hooks-light.nsh";
  if (!source.includes("\\" + hook + "\"") && !source.includes("/" + hook + "\"")) {
    throw new Error("Incorrect installer guard for " + kind + " bundle.");
  }
  if (kind === "full" ? mode !== "offlineInstaller" || !runtime : mode !== "" || runtime !== "") {
    throw new Error("Unexpected WebView2 bundling mode for " + kind + " installer.");
  }
}

export async function stageReleaseSet(args: {
  output: string;
  version: string;
  kind: ReleaseSelection;
  publicKey: string;
  bundle: (kind: ReleaseKind) => Promise<{ installer: string; signature: string; payload: unknown }>;
}): Promise<void> {
  releaseVersion(args.version);
  await assertReleaseAvailable(args.output);
  await mkdir(dirname(args.output), { recursive: true });
  const stage = await mkdtemp(join(dirname(args.output), ".release-set-" + args.version + "-"));
  try {
    let digest: string | undefined;
    const artifacts: Partial<Record<ReleaseKind, { size: number; sha256: string; installer: string; signature: string }>> = {};
    for (const kind of releaseKinds(args.kind)) {
      const result = await args.bundle(kind);
      const current = payloadManifestDigest(result.payload);
      if (digest !== undefined && digest !== current) {
        throw new Error("Full and lightweight installers do not contain the same application payload.");
      }
      digest = current;
      const destination = join(stage, kind);
      await stageRelease({
        installer: result.installer, signature: result.signature,
        publicKey: args.publicKey, version: args.version, output: destination, kind,
      });
      const release = JSON.parse(await readFile(join(destination, "release.json"), "utf8"));
      artifacts[kind] = {
        installer: kind + "/setup.exe", signature: kind + "/setup.exe.sig",
        size: release.size, sha256: release.sha256,
      };
    }
    if (artifacts.light && artifacts.full && (artifacts.light.size >= artifacts.full.size
        || artifacts.light.sha256 === artifacts.full.sha256)) {
      throw new Error("Lightweight bundle must be smaller than and distinct from the full bundle.");
    }
    await writeFile(join(stage, "release-set.json"), JSON.stringify({
      version: args.version, payload_sha256: digest,
      central_upload: artifacts.light ? "light" : null,
      artifacts,
    }, null, 2) + "\n");
    await assertReleaseAvailable(args.output);
    await rename(stage, args.output);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}
