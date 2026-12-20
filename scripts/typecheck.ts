import { run, root } from "./common";
await run([process.platform === "win32" ? "npm.cmd" : "npm", "run", "typecheck"], `${root}/frontend`);
await run(["cargo", "check", "--manifest-path", "src-tauri/Cargo.toml"]);
