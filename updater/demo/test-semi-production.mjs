import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import assert from "node:assert/strict";

const source = resolve(process.argv[2] || "");
assert(existsSync(join(source, "OCS-Launcher")), "Pass the Linux semi-production bundle directory");
assert(!existsSync(join(source, "node")), "Use an uninstalled bundle");
const bundle = mkdtempSync(join(dirname(source), "semi-test-"));
cpSync(source, bundle, { recursive: true });
const db = join(bundle, "node", "data", "ocs.sqlite");
const hashDB = () => createHash("sha256").update(readFileSync(db)).digest("hex");
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, label, timeout=30000) {
 const start = Date.now();
 let error;
 while (Date.now()-start < timeout) {
  try { const v=await fn(); if(v) return v; } catch(e){error=e;}
  await sleep(150);
 }
 throw new Error("Timeout: "+label+" "+(error?.message||""));
}
function startLauncher(){
 const proc=spawn(join(bundle,"OCS-Launcher"),["--port","0","--no-browser"],{cwd:bundle,stdio:["ignore","pipe","pipe"]});
 let log="";
 proc.stdout.on("data",b=>log+=b);proc.stderr.on("data",b=>log+=b);
 const exit=new Promise(r=>proc.once("exit",r));
 return {proc,exit,log:()=>log,base:()=>log.match(/OCS launcher: (http:\/\/127\.0\.0\.1:\d+)/)?.[1]};
}
let launcher=startLauncher();
let chrome, socket, profile;
const requests=new Map();
let seq=0;
async function cdp(method,params={}){
 const id=++seq;
 return new Promise((resolve,reject)=>{
  requests.set(id,{resolve,reject});
  socket.send(JSON.stringify({id,method,params}));
 });
}
async function evaluate(expression){
 const result=await cdp("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true});
 if(result.exceptionDetails)throw Error(result.exceptionDetails.text);
 return result.result.value;
}
async function waitJS(expression,label){return until(()=>evaluate(expression),label);}
async function waitState(base,phase,version){
 return until(async()=>{const r=await fetch(base+"/system/update/status");const s=await r.json();return !s.busy&&s.phase===phase&&(!version||s.installed?.version===version)&&s;},phase,60000);
}
async function upload(path,base){
 const doc=await cdp("DOM.getDocument");
 const {nodeId}=await cdp("DOM.querySelector",{nodeId:doc.root.nodeId,selector:"#file"});
 assert(nodeId,"file input missing");
 await cdp("DOM.setFileInputFiles",{nodeId,files:[path]});
 await waitJS('!document.querySelector("#import").disabled',"enabled import");
 await evaluate('document.querySelector("#import").click()');
 const s=await waitState(base,"verified");
 assert(s.candidate?.eligible);
 console.log("PASS: browser selected and verified",basename(path));
}
async function installFromBrowser(base,phase,version){
 await waitJS('!document.querySelector("#install").disabled && !document.querySelector("#candidate").hidden',"install confirmation available");
 await evaluate('document.querySelector("#install").click()');
 const s=await waitState(base,phase,version);
 assert(s.ready,"backend did not restart");
 console.log("PASS:",phase,version);
}
async function exitLauncher(base){
 await waitJS('!document.querySelector("#exit").disabled',"exit available");
 await evaluate('document.querySelector("#exit").click()');
 await Promise.race([launcher.exit,sleep(15000).then(()=>{throw Error("launcher did not exit")})]);
}
try{
 const base=await until(()=>launcher.base(),"launcher address");
 await waitState(base,"idle","1.0.0");
 assert.equal((await fetch(base+"/system/update/install",{method:"POST"})).status,403);
 assert.equal((await fetch(base+"/system/update/status",{headers:{Origin:"https://example.com"}})).status,403);
 const initial=await (await fetch(base+"/api/dashboard")).json();
 assert.equal(initial.tables.length,3);
 const backendLog=readFileSync(join(bundle,"node","logs","application.log"),"utf8");
 const internal=backendLog.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
 assert(internal); assert.equal((await fetch(internal+"/api/health")).status,403);
 console.log("PASS: initial install, internal API token and loopback protection");
 profile=mkdtempSync(join(tmpdir(),"ocs-browser-"));
 chrome=spawn("google-chrome",["--headless","--disable-gpu","--disable-dev-shm-usage","--no-first-run","--disable-background-networking","--disable-component-update","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 const devtools=await until(()=>{const p=join(profile,"DevToolsActivePort");return existsSync(p)&&readFileSync(p,"utf8").split("\n")[0];},"Chrome DevTools");
 const tabs=await (await fetch("http://127.0.0.1:"+devtools+"/json/list")).json();
 socket=new WebSocket(tabs.find(t=>t.type==="page").webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true})});
 socket.addEventListener("message",event=>{
  const m=JSON.parse(event.data);
  if(m.id){const p=requests.get(m.id);if(!p)return;requests.delete(m.id);if(m.error)p.reject(Error(m.error.message));else p.resolve(m.result)}
  if(m.method==="Page.javascriptDialogOpening")void cdp("Page.handleJavaScriptDialog",{accept:true});
 });
 await cdp("Page.enable");await cdp("Runtime.enable");await cdp("DOM.enable");
 await cdp("Page.navigate",{url:base+"/"});
 await waitJS('document.body.innerText.includes("Dashboard Sekolah") && document.body.innerText.includes("Budi Demo")',"v1 dashboard");
 await evaluate('document.querySelector("input[placeholder]").focus()');
 await cdp("Input.insertText",{text:"Siswa Semi Production"});
 await evaluate('document.querySelector("form button").click()');
 await waitJS('document.body.innerText.includes("Siswa Semi Production")',"student persisted");
 console.log("PASS: React v1 UI and create student");
 const before=hashDB();
 await evaluate('document.querySelector(\'a[href="/system/update"]\').click()');
 await waitJS('document.querySelector("#file") && document.querySelector("#version").innerText==="v1.0.0"',"system update page");
 await upload(join(bundle,"packages","OCS-Update-v1.2.0-FAIL.ocs"),base);
 await installFromBrowser(base,"rolled_back","1.0.0");
 assert.equal(hashDB(),before,"rollback changed SQLite bytes");
 await upload(join(bundle,"packages","OCS-Update-v1.1.0.ocs"),base);
 await installFromBrowser(base,"complete","1.1.0");
 await waitJS('!document.querySelector("#back").hidden',"dashboard link");
 await evaluate('document.querySelector("#back").click()');
 await waitJS('document.body.innerText.includes("Dashboard Pembelajaran") && document.body.innerText.includes("Siswa Semi Production") && document.body.innerText.includes("Simpan absensi") && document.body.innerText.includes("Simpan progress")',"v2 dashboard");
 const after=await (await fetch(base+"/api/dashboard")).json();
 assert.equal(after.tables.length,5);
 assert.equal(after.students.length,4);
 assert(after.students.some(s=>s.name==="Siswa Semi Production"));
 console.log("PASS: React v2 UI, five tables and persisted student");
 await evaluate('document.querySelector(\'a[href="/system/update"]\').click()');
 await waitJS('document.querySelector("#exit") && !document.querySelector("#exit").disabled',"exit link");
 await exitLauncher(base);
 launcher=startLauncher();
 const nextBase=await until(()=>launcher.base(),"restart address");
 await waitState(nextBase,"idle","1.1.0");
 const next=await (await fetch(nextBase+"/api/dashboard")).json();
 assert.equal(next.students.length,4);assert.equal(next.tables.length,5);
 await cdp("Page.navigate",{url:nextBase+"/system/update"});
 await waitJS('document.querySelector("#version")?.innerText==="v1.1.0"',"restart page");
 await exitLauncher(nextBase);
 console.log("PASS: reopening launcher keeps v1.1.0 and data");
 console.log("ALL SEMI-PRODUCTION BROWSER CHECKS PASSED:",bundle);
}catch(error){console.error(error,launcher.log());process.exitCode=1;}
finally{
 socket?.close();chrome?.kill();
 if(launcher.proc.exitCode===null)launcher.proc.kill("SIGTERM");
 if(profile)try{rmSync(profile,{recursive:true,force:true})}catch{}
}
