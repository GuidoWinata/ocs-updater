import { useEffect,useRef,useState } from "react";
import { Link,useNavigate } from "react-router";
import type { OriginalLesson } from "../../mocks/original-lessons";
import type { Material } from "./types";
import { createProgressService } from "../../services/lesson-progress-service";
import "./original-player.css";
import { native } from "../../desktop";
import { simplifyOriginalGuide } from "./original-guide";

// The original module contains all media as data URLs. Preserve its contents;
// disallow network requests and isolate the original script from app storage.
export async function loadOriginalLesson(lesson:OriginalLesson,signal:AbortSignal){
  const response=await fetch(lesson.path,{signal});
  if(!response.ok)throw new Error("Materi asli tidak dapat dimuat.");
  const encoded=await response.arrayBuffer();
  const header=new Uint8Array(encoded,0,Math.min(2,encoded.byteLength));
  let bytes=encoded;
  if(header[0]===31&&header[1]===139){
    if(typeof DecompressionStream==="undefined")throw new Error("Perangkat belum mendukung arsip materi OCS.");
    bytes=await new Response(new Blob([encoded]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }
  if(bytes.byteLength!==lesson.size)throw new Error("Berkas materi tidak utuh.");
  if(globalThis.crypto?.subtle){
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
    if(hash!==lesson.sha256)throw new Error("Berkas materi tidak cocok dengan sumber OCS.");
  }
  return prepareLearningHtml(new TextDecoder().decode(bytes));
}
export function prepareLearningHtml(source:string){
  const html=simplifyOriginalGuide(source);
  const policy='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\' data:; img-src data: blob:; media-src data: blob:; font-src data:; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">';
  if(/<head(?:\s[^>]*)?>/i.test(html))return html.replace(/<head(?:\s[^>]*)?>/i,head=>head+policy);
  // Some original modules omit the optional HTML head tag. Insert policy before their metadata.
  if(/<html(?:\s[^>]*)?>/i.test(html))return html.replace(/<html(?:\s[^>]*)?>/i,root=>root+policy);
  throw new Error("Struktur materi tidak valid.");
}
export function OriginalPlayer({lesson,material,storageKey,profileName,detail,back,kind="material"}:{lesson?:OriginalLesson;kind?:"material"|"quiz";material:Material;storageKey:string;profileName:string;detail:string;back:string}){
  const [document,setDocument]=useState<string|null>(null);
  const [loadingError,setLoadingError]=useState("");
  const [saveError,setSaveError]=useState("");
  const [retry,setRetry]=useState(0);
  const [opening,setOpening]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [completed,setCompleted]=useState(false);
  const [fullscreen,setFullscreen]=useState(false);
  const [fullscreenError,setFullscreenError]=useState("");
  const shell=useRef<HTMLElement>(null),dialog=useRef<HTMLDialogElement>(null);
  const playerActive = useRef(false);
  const navigate=useNavigate();
  useEffect(()=>{
    const controller=new AbortController();
    setDocument(null);setLoaded(false);setLoadingError("");setSaveError("");
    if (!lesson) return;
    const promise=loadOriginalLesson(lesson,controller.signal);
    promise.then(html=>{if(!controller.signal.aborted)setDocument(html);}).catch((error:unknown)=>{if(!controller.signal.aborted)setLoadingError(error instanceof Error?error.message:"Materi tidak dapat dimuat.");});
    return()=>controller.abort();
  },[lesson,retry]);
  useEffect(()=>{
    const body=window.document.body,previous=body.style.overflow;
    body.style.overflow="hidden";
    const elements=Array.from(window.document.querySelectorAll<HTMLElement>(".lt-sidebar,.lt-topbar"));
    const old=elements.map(el=>el.inert);elements.forEach(el=>el.inert=true);
    const listener=()=>setFullscreen(window.document.fullscreenElement===shell.current);
    window.document.addEventListener("fullscreenchange",listener);
    return()=>{body.style.overflow=previous;elements.forEach((el,i)=>el.inert=old[i]);window.document.removeEventListener("fullscreenchange",listener);};
  },[]);
  useEffect(() => {
    if (!material.contentRelease) return;
    playerActive.current = true;
    return () => {
      playerActive.current = false;
      void native("close_content_player").catch(() => {});
    };
  }, [material.contentRelease]);
  async function openInstalled() {
    setOpening(true);
    setLoadingError("");
    try {
      await native("open_content_player", { release: material.contentRelease, id: material.portalId, kind: kind === "quiz" ? "quiz" : "lesson" });
      if (playerActive.current) recordStarted();
      else await native("close_content_player");
    } catch (error) {
      if (playerActive.current) setLoadingError(typeof error === "string" ? error : "Pemutar lokal tidak dapat dibuka.");
    } finally {
      if (playerActive.current) setOpening(false);
    }
  }
  function recordStarted(){
    setLoaded(true);
    try{
      const service=createProgressService(window.localStorage),p=service.get(storageKey);
      // Do not destroy earlier assessment records or a finished session.
      if(!p.updatedAt)service.put(storageKey,p);
      setCompleted(p.completed);setSaveError("");
    }catch(e){setSaveError(e instanceof Error?e.message:"Progres tidak dapat disimpan.");}
  }
  function finish(){
    try{
      const service=createProgressService(window.localStorage),p=service.get(storageKey);
      service.put(storageKey,{...p,completed:true});setCompleted(true);setSaveError("");dialog.current?.close();
      navigate(back);
    }catch(e){setSaveError(e instanceof Error?e.message:"Progres tidak dapat disimpan.");dialog.current?.close();}
  }
  async function toggleFullscreen(){
    try{
      setFullscreenError("");
      if(window.document.fullscreenElement)await window.document.exitFullscreen();
      else if(shell.current?.requestFullscreen)await shell.current.requestFullscreen();
      else throw new Error("Perangkat tidak mendukung layar penuh.");
    }catch{setFullscreenError("Layar penuh tidak tersedia pada perangkat ini.");}
  }
  return <section ref={shell} className="lt-original-player" role="region" aria-label="Pemutar materi OCS">
    <header className="lt-original-toolbar">
      <Link className="lt-original-back" to={detail}>← &nbsp; Kembali</Link>
      <strong className="lt-original-title">{material.portalId?"":material.id+" · "}{material.title}{kind==="quiz"?" · Kuis":""}</strong>
      <span className="lt-original-profile">{profileName}</span>
      <button className="lt-original-done" type="button" disabled={!loaded} onClick={()=>dialog.current?.showModal()}>{completed?"Sudah selesai ✓":"Selesai ✓"}</button>
      {lesson&&<button className="lt-original-full" type="button" aria-label={fullscreen?"Keluar layar penuh":"Layar penuh"} title={fullscreen?"Keluar layar penuh":"Layar penuh"} onClick={()=>void toggleFullscreen()}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d={fullscreen?"M9 3v6H3m12-6v6h6m-18 6h6v6m12-6h-6v6":"M3 9V3h6m6 0h6v6M3 15v6h6m12-6v6h-6"}/></svg></button>}
    </header>
    {(saveError||fullscreenError)&&<div className="lt-original-error" role="alert">{saveError||fullscreenError}</div>}
    {material.contentRelease?<div className="lt-original-loading">
      <button type="button" className="lt-button" disabled={opening} onClick={() => void openInstalled()}>{opening?"Membuka…":kind==="quiz"?"Buka kuis":"Buka materi"}</button>
      {loadingError&&<p role="alert">{loadingError}</p>}
    </div>:loadingError?<div className="lt-original-loading"><h2>Materi belum bisa dibuka</h2><p>{loadingError}</p><button type="button" onClick={()=>setRetry(n=>n+1)}>Coba lagi</button></div>:document?<iframe title={material.title} srcDoc={document} sandbox="allow-scripts allow-modals" allow="autoplay; fullscreen" onLoad={recordStarted}/>:<div className="lt-original-loading" role="status">Menyiapkan materi dan suara asli…</div>}
    <dialog ref={dialog} className="lt-original-confirm"><h2>{kind==="quiz"?"Tandai kuis selesai?":"Tandai sesi selesai?"}</h2><p>Pastikan kegiatan sudah dijalankan. Status selesai bukan penilaian kemampuan siswa.</p><div><button type="button" onClick={()=>dialog.current?.close()}>Lanjutkan belajar</button><button className="lt-original-done" type="button" onClick={finish}>Selesai dan kembali</button></div></dialog>
  </section>;
}
