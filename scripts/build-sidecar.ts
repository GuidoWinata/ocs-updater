import { mkdir, cp } from "node:fs/promises";
import { run, root } from "./common";
import pkg from "../package.json";
if (process.platform !== "win32" || process.arch !== "x64") throw new Error("Desktop release currently requires Windows x64");
await mkdir(`${root}/src-tauri/binaries`, { recursive: true });
await cp(`${root}/backend/migrations`, `${root}/src-tauri/resources/migrations`, { recursive: true });
await run([process.execPath, "build", "./src/index.ts", "--compile", `--outfile=${root}/src-tauri/binaries/ocs-backend-x86_64-pc-windows-msvc.exe`, `--define=OCS_BUILD_VERSION=${JSON.stringify(process.env.OCS_BUILD_VERSION ?? pkg.version)}`, "--define=OCS_BUILD_SCHEMA=2", "--define=OCS_BUILD_FAIL_HEALTH=false"], `${root}/backend`);
