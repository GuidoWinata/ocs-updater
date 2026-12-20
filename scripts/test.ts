import { run } from "./common";
await run([process.execPath, "test", "./tests", "./frontend/tests"]);
await run(["cargo", "test", "--manifest-path", "src-tauri/Cargo.toml", "--lib"]);
