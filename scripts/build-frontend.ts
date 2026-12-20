import { run, root } from "./common";
import pkg from "../package.json";
await run([process.platform === "win32" ? "npm.cmd" : "npm", "run", "build"], `${root}/frontend`, { VITE_OCS_VERSION: process.env.OCS_BUILD_VERSION ?? pkg.version, VITE_OCS_SCHEMA: "2" });
