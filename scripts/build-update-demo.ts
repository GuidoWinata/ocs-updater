import { mkdir, copyFile, readFile, writeFile, access, rename } from "node:fs/promises";
import { join, resolve } from "node:path";
import { run, root } from "./common";
import { homedir } from "node:os";

if (process.platform !== "win32" || process.arch !== "x64") throw new Error("Windows x64 required");
const base = process.argv[2] ?? "1.0.0";
const target = process.argv[3] ?? "1.0.1";
const validVersion = (s: string) => /^\d+\.\d+\.\d+$/.test(s);
const compare = (a: string,b: string) => { const x=a.split(".").map(Number), y=b.split(".").map(Number); for(let i=0;i<3;i++) if(x[i]!==y[i]) return x[i]-y[i]; return 0; };
if (!validVersion(base) || !validVersion(target) || compare(target,base)<=0) throw new Error("Choose increasing x.y.z versions");
const origin = "http://127.0.0.1:8091";
const demoRoot = resolve(root,"dist","tauri-demo");
const releases = join(demoRoot,"releases");
const baseline = join(demoRoot,"baseline",base);
const destination = join(releases,target);
const keys = join(process.env.LOCALAPPDATA ?? homedir(),"OCS-Development","tauri-demo-keys");
const key = join(keys,"update.key");
const exists = async (p: string) => access(p).then(()=>true,()=>false);
await mkdir(keys,{recursive:true});
if (!(await exists(key))) {
  const child=Bun.spawn([process.execPath,"run","tauri","signer","generate","--ci","--write-keys",key],{cwd:root,stdout:"ignore",stderr:"ignore"});
  if(await child.exited!==0) throw new Error("Unable to create demo signing key. Check local CLI and key path.");
}
const publicKey = (await readFile(key+".pub","utf8")).trim();
const privateKey = (await readFile(key,"utf8")).trim();
if (!publicKey || !privateKey) throw new Error("Demo signing key pair is incomplete");
await mkdir(demoRoot,{recursive:true});
if(await exists(baseline) || await exists(destination)) throw new Error("Demo versions already exist; do not overwrite release artifacts.");
const bundleDir = join(root,"src-tauri","target","x86_64-pc-windows-msvc","release","bundle","nsis");
const old = join(bundleDir,"One Click School_1.0.0_x64-setup.exe");
if(await exists(old)) {
  const backup=join(demoRoot,"previous-"+Date.now());
  await mkdir(backup);
  await copyFile(old,join(backup,"setup.exe"));
  if(await exists(old+".sha256")) await copyFile(old+".sha256",join(backup,"setup.exe.sha256"));
}
async function build(version: string, output: string) {
  const config = {
    version,
    bundle:{createUpdaterArtifacts:true,windows:{allowDowngrades:false,nsis:{compression:"none"}}},
    plugins:{updater:{pubkey:publicKey,endpoints:[origin+"/api/v1/desktop/windows/x86_64/{{current_version}}"],
      dangerousInsecureTransportProtocol:true,requireSignedVersion:true,windows:{installMode:"passive"}}}
  };
  const configPath = join(demoRoot,"build-"+version+".json");
  await writeFile(configPath,JSON.stringify(config));
  console.log("Building signed demo "+version);
  await run([process.execPath,"run","build:desktop","--config",configPath],root,{
    OCS_DEMO_UPDATER:"1", OCS_BUILD_VERSION:version,
    TAURI_SIGNING_PRIVATE_KEY:privateKey, TAURI_SIGNING_PRIVATE_KEY_PASSWORD:""
  });
  const installer=join(bundleDir,"One Click School_"+version+"_x64-setup.exe");
  const signature=installer+".sig";
  if(!(await exists(installer)) || !(await exists(signature))) throw new Error("Expected signed NSIS artifact missing for "+version);
  const stage=output+".stage-"+Date.now();
  await mkdir(stage,{recursive:true});
  await copyFile(installer,join(stage,"setup.exe"));
  await copyFile(signature,join(stage,"setup.exe.sig"));
  await rename(stage,output);
  console.log("Signed installer staged: "+output);
}
await build(base,baseline);
await build(target,destination);
const manifest=join(releases,"latest.json");
const temporary=manifest+".tmp-"+Date.now();
await writeFile(temporary,JSON.stringify({version:target,notes:"OCS desktop updater simulation: process checks, verified installer and safe shutdown.",pub_date:new Date().toISOString()}));
await rename(temporary,manifest);
console.log("DEMO_ARTIFACTS_READY");
console.log("Baseline installer: "+join(baseline,"setup.exe"));
console.log("Target release: "+join(destination,"setup.exe"));
console.log("Release root: "+releases);
