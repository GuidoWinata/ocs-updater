import { run, root } from "./common";
await run(["npm.cmd", "run", "typecheck"], `${root}/frontend`);
await run(["cargo", "check", "--manifest-path", "src-tauri/Cargo.toml"]);
