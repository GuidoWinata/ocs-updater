import { readFile } from "node:fs/promises";
import { verifyReleaseArtifact } from "./release-artifacts";

const [installer, signature, publicKeyFile, version, extra] = process.argv.slice(2);
if (!installer || !signature || !publicKeyFile || !version || extra) {
  throw new Error("Usage: bun run scripts/verify-release.ts <setup.exe> <setup.exe.sig> <update.key.pub> <x.y.z>");
}
const result = await verifyReleaseArtifact(
  installer,
  await readFile(signature, "utf8"),
  await readFile(publicKeyFile, "utf8"),
  version,
);
console.log(JSON.stringify({ version, verified: true, ...result }, null, 2));
