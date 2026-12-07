import { resolve } from "node:path";
import { homedir } from "node:os";
export const root = resolve(import.meta.dir, "..");
export async function run(args: string[], cwd = root, env: Record<string, string> = {}) {
  const childEnv = { ...process.env, ...env };
  const pathKeys = Object.keys(childEnv).filter(k => k.toLowerCase() === "path");
  const inheritedPath = pathKeys.map(k => childEnv[k]).filter(Boolean).join(process.platform === "win32" ? ";" : ":");
  for (const key of pathKeys) delete childEnv[key];
  childEnv.PATH = [resolve(process.env.CARGO_HOME ?? resolve(homedir(), ".cargo"), "bin"), inheritedPath].join(process.platform === "win32" ? ";" : ":");
  const child = Bun.spawn(args, { cwd, env: childEnv, stdout: "inherit", stderr: "inherit" });
  if (await child.exited !== 0) throw new Error(`Command failed: ${args[0]}`);
}
