import { mkdir, cp } from "node:fs/promises";
import { run, root } from "./common";
import pkg from "../package.json";
const target = process.platform === "win32" && process.arch === "x64" ? "x86_64-pc-windows-msvc.exe" :
  process.platform === "linux" && process.arch === "x64" ? "x86_64-unknown-linux-gnu" :
  process.platform === "linux" && process.arch === "arm64" ? "aarch64-unknown-linux-gnu" : undefined;
if (!target) throw new Error("Sidecar build requires Windows x64 or Linux x64/arm64");
await mkdir(`${root}/src-tauri/binaries`, { recursive: true });
await cp(`${root}/backend/migrations`, `${root}/src-tauri/resources/migrations`, { recursive: true });
await run([process.execPath, "build", "./src/index.ts", "--compile", `--outfile=${root}/src-tauri/binaries/ocs-backend-${target}`, `--define=OCS_BUILD_VERSION=${JSON.stringify(process.env.OCS_BUILD_VERSION ?? pkg.version)}`, "--define=OCS_BUILD_SCHEMA=2", "--define=OCS_BUILD_FAIL_HEALTH=false"], `${root}/backend`);
