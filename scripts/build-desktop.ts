import { run } from "./common";
await run([process.execPath, "run", "tauri", "build", "--target", "x86_64-pc-windows-msvc", ...process.argv.slice(2)]);
