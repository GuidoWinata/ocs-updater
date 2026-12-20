import { usePortalContent } from "../../features/learning-tour/portal-content-context";
import { getOriginalLesson } from "../../mocks/original-lessons";
import { OriginalPlayer } from "../../features/learning-tour/original-player";
import { useEffect,useRef,useState } from "react";
import { Link,useParams,useSearchParams } from "react-router";
import { getLesson,type Lesson,type LessonStep,type Sound } from "../../mocks/lesson-player-data";
import { readAgenda,agendaSearch,catalogFilters,catalogSearch } from "../../services/learning-service";
import { useLearning } from "../../features/learning-tour/learning-context";
import { MaterialArtwork } from "../../features/learning-tour/material-artwork";
import { canAdvance,canFinish,correct,createProgressService,freshProgress,progressKey,score,type Progress } from "../../services/lesson-progress-service";
import type { Material } from "../../features/learning-tour/types";
import "../../features/learning-tour/player.css";

const img="/learning-assets/images/ocs-";
const soundNames={drum:"Tifa",guitar:"Gitar",bell:"Lonceng"};
function playSound(ctx:AudioContext,sound:Sound,start:number){
 const partials=sound==="drum"?[95,145]:sound==="guitar"?[196,392,587]:[740,1110,1850];
 partials.forEach((frequency,i)=>{
  const oscillator=ctx.createOscillator(),gain=ctx.createGain(),length=sound==="drum"?.19:sound==="guitar"?.48:.65;
  oscillator.type=sound==="drum"?"sine":sound==="guitar"?"triangle":"sine";
  oscillator.frequency.setValueAtTime(frequency,start);
  if(sound==="drum")oscillator.frequency.exponentialRampToValueAtTime(frequency*.55,start+.16);
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.12/(i+1),start+.018);gain.gain.exponentialRampToValueAtTime(.0001,start+length);
  oscillator.connect(gain);gain.connect(ctx.destination);oscillator.start(start);oscillator.stop(start+length);
 });
}
function useAudio(){
 const ref=useRef<AudioContext|null>(null);
 const [audioError,setAudioError]=useState("");
 const [playing,setPlaying]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);void ref.current?.close().catch(()=>{});},[]);
 async function play(sequence:Sound[]){
  if(playing)return;
  try{
   setAudioError("");setPlaying(true);
   const ctx=ref.current??(ref.current=new AudioContext());
   await ctx.resume();sequence.forEach((sound,i)=>playSound(ctx,sound,ctx.currentTime+.04+i*.75));
   timer.current=setTimeout(()=>setPlaying(false),sequence.length*750+80);
  }catch{setPlaying(false);setAudioError("Suara tidak dapat diputar. Periksa dukungan audio perangkat.");}
 }
 return {play,playing,audioError};
}
function NumberPair({pair,assessment=false}:{pair:[number,number];assessment?:boolean}){
 return <div className="ltp-pair">{pair.map(n=><div key={n} className="ltp-number"><strong>{n}</strong>{!assessment&&<><div className="ltp-place-blocks" aria-hidden="true">{Array.from({length:Math.floor(n/10)},(_,i)=><i key={"t"+i}/>)}{Array.from({length:n%10},(_,i)=><b key={"o"+i}/>)}</div><small>{Math.floor(n/10)} puluhan · {n%10} satuan</small></>}</div>)}</div>;
}
function Player({lesson,material,storageKey,profileName,detail,back}:{lesson:Lesson;material:Material;storageKey:string;profileName:string;detail:string;back:string}){
 const [progress,setProgress]=useState<Progress>(freshProgress);
 const [ready,setReady]=useState(false),[error,setError]=useState(""),[feedback,setFeedback]=useState<"correct"|"retry"|null>(null);
 const heading=useRef<HTMLHeadingElement>(null);
 const audio=useAudio();
 function reload(){try{const p=createProgressService(window.localStorage).get(storageKey);setProgress({...p,index:Math.min(p.index,lesson.steps.length),furthest:Math.min(p.furthest,lesson.steps.length)});setReady(true);setError("");}catch(e){setReady(false);setError(String(e instanceof Error?e.message:e));}}
 useEffect(()=>{reload();},[storageKey]);
 function save(next:Progress){
  try{setProgress(createProgressService(window.localStorage).put(storageKey,next));setError("");return true;}
  catch(e){setError(String(e instanceof Error?e.message:e));return false;}
 }
 function go(index:number){if(save({...progress,index,furthest:Math.max(progress.furthest,index)})){setFeedback(null);requestAnimationFrame(()=>heading.current?.focus());}}
 function respond(step:LessonStep,next:string[]){
  if(progress.completed||progress.verified.includes(step.id))return;
  if(save({...progress,responses:{...progress.responses,[step.id]:next}}))setFeedback(null);
 }
 function check(step:LessonStep){
  if(!correct(step,progress.responses[step.id])) {setFeedback("retry");return;}
  if(save({...progress,verified:[...new Set([...progress.verified,step.id])]}))setFeedback("correct");
 }
 function restart(){if(!window.confirm("Mulai dari awal? Progres materi ini akan direset."))return;if(save(freshProgress()))setFeedback(null);}
 const review=progress.index===lesson.steps.length;
 const step=lesson.steps[Math.min(progress.index,lesson.steps.length-1)];
 const response=progress.responses[step.id]??[];
 const verified=progress.verified.includes(step.id);
 const result=score(lesson,progress);
 const answered=(s:LessonStep)=>s.kind==="explain"?progress.furthest>lesson.steps.indexOf(s):canAdvance(s,progress);
 const doneCount=lesson.steps.filter(answered).length;
 const feedbackText=verified?step.feedback:feedback==="retry"?step.hint??"Coba perhatikan sekali lagi.":null;
 if(!ready)return <div className="ltp-shell"><Link className="lt-back" to={detail}>← Detail materi</Link><div className="lt-card ltp-state"><h2>{error?"Progres tidak bisa dimuat":"Memuat pembelajaran…"}</h2>{error&&<><p role="alert">{error}</p><button className="lt-button" onClick={reload}>Coba lagi</button></>}</div></div>;
 return <div className="ltp-shell">
  <div className="ltp-header"><Link className="lt-back" to={detail}>← Detail materi</Link><div className="ltp-profile"><span className="lt-dot"/>{profileName}</div></div>
  <div className="ltp-title"><div><span className="lt-subject">{material.subject} · {material.id}</span><h1>{material.title}</h1></div><span className="lt-pill">{progress.completed?"Selesai":review?"Tinjau jawaban":"Langkah "+(progress.index+1)+" / "+lesson.steps.length}</span></div>
  <div className="ltp-progress" role="progressbar" aria-label="Progres materi" aria-valuemin={0} aria-valuemax={lesson.steps.length} aria-valuenow={progress.completed?lesson.steps.length:doneCount}><div style={{width:(progress.completed?100:doneCount/lesson.steps.length*100)+"%"}}/></div>
  {error&&<p role="alert" className="lt-student-error">{error}</p>}
  {progress.completed?<section className="lt-card ltp-state ltp-success"><div className="ltp-result-icon" aria-hidden="true">✓</div><h2>Hebat, pembelajaran selesai!</h2><p>Progres {profileName} telah disimpan di perangkat ini.</p>{result.total>0&&<div className="ltp-result-score"><strong>{result.correct} / {result.total}</strong><span>Jawaban tes benar</span></div>}{result.total>0&&<details className="ltp-result-details"><summary>Lihat pembahasan tes</summary>{lesson.steps.filter(s=>s.assessment).map(s=><div key={s.id}><strong>{s.title} {s.pair?.join(" / ")}</strong><p>Jawabanmu: {progress.responses[s.id]?.join(", ")} · {correct(s,progress.responses[s.id])?"Tepat":"Belum tepat"}</p><p>{s.feedback}</p></div>)}</details>}<p>Mulai kegiatan tanpa layar: {material.practice}</p><div className="ltp-actions"><button className="lt-button lt-secondary" onClick={restart}>Ulangi materi</button><Link className="lt-button" to={back}>Kembali ke {back.startsWith("/learning?")?"agenda":"katalog"}</Link></div></section>:review?<section className="lt-card ltp-state"><h2 tabIndex={-1} ref={heading}>Periksa sebelum selesai</h2><p>Pastikan semua latihan terjawab. Pilih langkah untuk memeriksa kembali.</p><div className="ltp-review">{lesson.steps.filter(s=>s.kind!=="explain").map(s=><button className="lt-button lt-secondary" key={s.id} onClick={()=>go(lesson.steps.indexOf(s))}><span>{s.title}</span><span>{s.assessment?(progress.responses[s.id]?.join(", ")??"Belum dijawab"):canAdvance(s,progress)?"✓":"Belum"}</span></button>)}</div><div className="ltp-actions"><button className="lt-button lt-secondary" onClick={()=>go(lesson.steps.length-1)}>← Kembali</button><button className="lt-button" disabled={!canFinish(lesson,progress)} onClick={()=>save({...progress,completed:true})}>Selesaikan pembelajaran ✓</button></div></section>:<div className="ltp-layout">
   <section className="lt-card ltp-stage" key={step.id}>
    <div className="ltp-stage-label"><span>{step.assessment?"Tes mandiri":step.kind==="explain"?"Ayo belajar":"Latihan interaktif"}</span></div>
    <h2 tabIndex={-1} ref={heading}>{step.title}</h2><p>{step.text}</p>
    {step.visual&&<div className={"ltp-illustration ltp-"+step.visual}><MaterialArtwork material={material}/></div>}
    {step.pair&&<NumberPair pair={step.pair} assessment={step.assessment}/>}
    {step.kind==="explain"&&step.visual==="sound"&&<div className="ltp-options">{(["drum","guitar","bell"] as Sound[]).map(sound=><button className="ltp-option" key={sound} disabled={audio.playing} onClick={()=>void audio.play([sound])}><img src={img+sound+".webp"} alt=""/><span>♪ {soundNames[sound]}</span></button>)}</div>}
    {(step.sound||step.sequence)&&<button type="button" className="lt-button ltp-listen" disabled={audio.playing} onClick={()=>void audio.play(step.sequence??[step.sound!])}>{audio.playing?"Memutar suara…":step.sequence?"♪ Dengarkan pola":"♪ Dengarkan bunyi"}</button>}
    {audio.audioError&&<p role="alert">{audio.audioError}</p>}
    {step.kind==="count"&&<><div className="ltp-count" aria-label="Mutiara untuk dihitung">{Array.from({length:step.count??0},(_,i)=><button key={i} type="button" className={"ltp-pearl "+(response.includes(String(i))?"chosen":"")} disabled={verified||response.includes(String(i))} aria-label={"Mutiara "+(i+1)+(response.includes(String(i))?", sudah dihitung":"")} onClick={()=>respond(step,[...response,String(i)])}><img src={img+"pearl.webp"} alt=""/>{response.includes(String(i))&&<span>{response.indexOf(String(i))+1}</span>}</button>)}</div><strong className="ltp-counter">{response.length} / {step.count} dihitung</strong></>}
    {step.kind==="rhythm"&&<div className="ltp-pattern" aria-label="Urutan pilihan">{step.answer?.map((_,i)=><div key={i}>{response[i]?<img src={img+response[i]+".webp"} alt={soundNames[response[i] as Sound]}/>:<span>{i+1}</span>}</div>)}</div>}
    {step.options&&<div className="ltp-options">{step.options.map(option=><button type="button" key={option.id} className={"ltp-option "+(step.kind==="choice"&&response.includes(option.id)?"chosen":"")} aria-pressed={step.kind==="choice"?response.includes(option.id):undefined} disabled={verified||(step.kind==="rhythm"&&response.length>=(step.answer?.length??0))} onClick={()=>{if(step.kind==="rhythm"){respond(step,[...response,option.id]);void audio.play([option.id as Sound]);}else respond(step,[option.id]);}}>{option.image&&<img src={img+option.image+".webp"} alt=""/>}<span>{option.label}</span></button>)}</div>}
    {feedbackText&&<div className={"ltp-feedback "+(verified?"good":"retry")} role="status"><strong>{verified?"✓ Tepat!":"Coba lagi"}</strong><p>{feedbackText}</p></div>}
    {step.kind!=="explain"&&!step.assessment&&!verified&&<div className="ltp-check">{(step.kind==="count"||step.kind==="rhythm")&&<button className="lt-button lt-secondary" disabled={!response.length} onClick={()=>respond(step,[])}>Ulangi pilihan</button>}<button className="lt-button" disabled={response.length<(step.answer?.length??1)} onClick={()=>check(step)}>Periksa jawaban</button></div>}
    <div className="ltp-navigation"><button className="lt-button lt-secondary" disabled={progress.index===0} onClick={()=>go(progress.index-1)}>← Sebelumnya</button><button className="lt-button" disabled={!canAdvance(step,progress)} onClick={()=>go(progress.index+1)}>{progress.index===lesson.steps.length-1?"Tinjau jawaban":"Lanjut"} →</button></div>
   </section>
   <aside className="lt-card ltp-steps"><h3>Perjalanan belajar</h3><ol>{lesson.steps.map((s,i)=><li key={s.id}><button type="button" disabled={i>progress.furthest} aria-current={i===progress.index?"step":undefined} onClick={()=>go(i)}><span className="ltp-step-dot">{answered(s)?"✓":i+1}</span><span>{s.title}</span></button></li>)}</ol>{progress.furthest===lesson.steps.length&&<button className="lt-button lt-secondary" onClick={()=>go(lesson.steps.length)}>Tinjau jawaban</button>}<p>Progres disimpan otomatis setelah setiap pilihan dan langkah.</p><button className="lt-button lt-secondary" onClick={restart}>Mulai ulang</button></aside>
  </div>}
 </div>;
}
export default function LessonPlayer(){
 const {id}=useParams();const [params]=useSearchParams();
 const {service:learningService,status}=usePortalContent();const {profile,students,ready}=useLearning();
 const material=id?learningService.getMaterial(id):undefined,lesson=id?getLesson(id):undefined;
 const selection=readAgenda(params,"Kelas 1",learningService.grades(),learningService.maxWeek);
 const session=params.get("from")==="agenda"?learningService.getAgendaDay(selection)?.sessions.find(s=>s.slot===params.get("slot")&&s.materialId===id):undefined;
 const detail="/learning/materials/"+encodeURIComponent(id??"")+(params.size?"?"+params:"");
 const back=session?"/learning?"+agendaSearch(selection):"/learning/materials"+(params.get("from")==="catalog"?"?"+catalogSearch(catalogFilters(params)):"");
 const kind=params.get("content")==="quiz"?"quiz":"material";
 if(status==="loading")return <div className="lt-empty">Memuat materi lokal…</div>;
 if(!material||(!lesson&&!material.hasMaterialHtml)||(kind==="quiz"&&!material.hasQuizHtml))return <div className="lt-empty"><p>Pemutar interaktif belum tersedia untuk materi ini.</p><Link className="lt-button lt-secondary" to={material?detail:"/learning/materials"}>Kembali</Link></div>;
 if(!ready)return <div className="lt-empty">Menyiapkan profil belajar…</div>;
 const profileName=profile.mode==="individual"?students.find(s=>s.id===profile.studentId)?.name??"Siswa":"Mode bersama";
 const key=progressKey(profile,kind==="quiz"?material.id+":quiz":material.id,session?.id);
 if(material.portalId)return <OriginalPlayer key={key} storageKey={key} material={material} kind={kind} profileName={profileName} detail={detail} back={kind==="quiz"?detail:back}/>;
 const original=getOriginalLesson(material.id);
 if(original)return <OriginalPlayer key={key} storageKey={key} material={material} lesson={original} profileName={profileName} detail={detail} back={back}/>;
 if(!lesson)return <div className="lt-empty">Materi tidak tersedia.</div>;
 return <Player key={key} storageKey={key} material={material} lesson={lesson} profileName={profileName} detail={detail} back={back}/>;
}
