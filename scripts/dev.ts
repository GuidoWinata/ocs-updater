import { run } from "./common";
// Use bundled assets during desktop development too; no mandatory HTTP frontend server.
await run([process.execPath, "run", "build:frontend"]);
await run([process.execPath, "run", "tauri", "dev"]);
