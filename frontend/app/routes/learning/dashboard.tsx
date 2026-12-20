import { useEffect, useRef, useState } from "react";
import { Link,useSearchParams } from "react-router";
import { usePortalContent } from "../../features/learning-tour/portal-content-context";
import { days } from "../../mocks/learning-data";
import type { Grade } from "../../features/learning-tour/types";
import { readAgenda,agendaSearch,sessionHref } from "../../services/learning-service";
import type { AgendaSelection } from "../../services/learning-service";
import { useLearning } from "../../features/learning-tour/learning-context";
import { MaterialArtwork,materialTheme } from "../../features/learning-tour/material-artwork";
import { getOriginalLesson } from "../../mocks/original-lessons";
import { getLesson } from "../../mocks/lesson-player-data";
import { useProgressOverview } from "../../features/learning-tour/use-lesson-progress";
import { progressKey,statusOf } from "../../services/lesson-progress-service";
import { ScheduleDialog } from "../../features/learning-tour/schedule-dialog";

export default function LearningDashboard() {
  const {profile,students,ready}=useLearning();
  const {service:learningService,status}=usePortalContent();
  const grades=learningService.grades(),portal=learningService.source==="portal";
  const records=useProgressOverview();
  const selectedStudent=profile.mode==="individual"?students.find(student=>student.id===profile.studentId):undefined;
  const [params,setParams]=useSearchParams();
  const parsed=readAgenda(params,selectedStudent?.grade??"Kelas 1",grades,learningService.maxWeek);
  const selection=portal&&!params.has("week")?{...parsed,week:learningService.availableWeeks(parsed.grade)[0]??parsed.week}:parsed;
  const {grade,week,day}=selection;
  const lastProfile=useRef<string|undefined>(undefined);
  const [showSchedule,setShowSchedule]=useState(false);
  useEffect(()=>{
    if(!ready)return;
    const current=selectedStudent?.id??"group";
    if(lastProfile.current!==undefined && lastProfile.current!==current && selectedStudent) {
      setParams(agendaSearch({...selection,grade:selectedStudent.grade}),{replace:true});
    }
    lastProfile.current=current;
  },[ready,selectedStudent?.id,selectedStudent?.grade]);
  const setSelection=(patch:Partial<AgendaSelection>)=>{setShowSchedule(false);setParams(agendaSearch({...selection,...patch}),{replace:true});};
  const agenda=learningService.getAgendaDay(selection);
  const sessions=agenda?.sessions??[];
  const weeks=learningService.availableWeeks(grade);
  const playableCount=sessions.filter(session=>learningService.getMaterial(session.materialId)?.hasMaterialHtml||getLesson(session.materialId)).length;
  const completed=sessions.filter(session=>records[progressKey(profile,session.materialId,session.id)]?.completed).length;
  const previous=learningService.adjacentAgenda(selection,-1),next=learningService.adjacentAgenda(selection,1);
  const duration=sessions.reduce((sum,session)=>sum+(grade==="PAUD"?20:30),0);
  if(status==="loading")return <div className="lt-empty">Memuat jadwal lokal…</div>;
  if(status==="error")return <div className="lt-empty">Jadwal belum dapat ditampilkan. Pasang konten melalui Pembaruan sistem atau pilih mode demo.</div>;
  if(!grades.length)return <div className="lt-empty">Belum ada kelas dalam rilis terpasang.</div>;
  return <div className="lt-dashboard">
    <section className="lt-hero"><div className="lt-hero-copy">
      <p className="lt-kicker">OCS PAPUA · {agenda?.kind==="tinjau"?"PEKAN TINJAU":"PEKAN "+week}{!portal?" · SEMESTER "+(week<=18?1:2):""}</p>
      <h1>{grade} · {days[day-1]}</h1><p>{selectedStudent?"Siap belajar, "+selectedStudent.name+"?":"Siap belajar bersama hari ini?"}</p>
      <div className="lt-hero-meta"><span>{sessions.length} sesi belajar</span>{!portal&&<span>{duration} menit sesi inti</span>}{playableCount>0&&<span>{completed}/{playableCount} sesi interaktif selesai</span>}</div>
      <div className="lt-hero-actions">{sessions[0]&&<Link className="lt-button lt-gold" to={sessionHref(sessions[0])}>Lihat sesi pertama <span aria-hidden="true">→</span></Link>}{agenda&&<button className="lt-button lt-hero-secondary" type="button" onClick={()=>setShowSchedule(true)}>Jadwal lengkap</button>}{!agenda&&<Link className="lt-button lt-gold" to="/learning/materials">Katalog materi</Link>}</div>
    </div></section>
    <div className="lt-section-heading"><div><h2>Agenda belajar</h2><p>Pekan {week} · {days[day-1]}{agenda?.kind==="tinjau"?" · Tinjau kemampuan":""}</p></div><span className="lt-pill lt-agenda-count">{sessions.length} sesi</span></div>
    <div className="lt-filters">
      <label>Kelas<select value={grade} onChange={event=>setSelection({grade:event.target.value as Grade,week:learningService.availableWeeks(event.target.value)[0]??1,day:1})}>{grades.map(item=><option key={item}>{item}</option>)}</select></label>
      <label>Pekan<select value={week} onChange={event=>setSelection({week:Number(event.target.value),day:1})}>{Array.from({length:learningService.maxWeek},(_,i)=><option key={i+1} value={i+1} disabled={!weeks.includes(i+1)}>Pekan {i+1}{!weeks.includes(i+1)?" · belum tersedia":""}</option>)}</select></label>
      <div className="lt-days" aria-label="Hari belajar">{days.map((name,index)=><button type="button" key={name} aria-pressed={day===index+1} onClick={()=>setSelection({day:index+1})}>{name}</button>)}</div>
    </div>
    {agenda?.activity&&<div className="lt-agenda-note"><strong>{agenda.kind==="tinjau"?"Panduan tinjau":"Panduan hari ini"}</strong><p>{agenda.activity}</p></div>}
    <div className="lt-grid">{sessions.map(session=>{
      const material=learningService.getMaterial(session.materialId);if(!material)return null;
      const playable=!!(material.hasMaterialHtml||getLesson(material.id)),progress=records[progressKey(profile,material.id,session.id)];
      return <article className={"lt-card lt-lesson-card "+materialTheme(material)} key={session.id}>
        <div className="lt-card-top"><span>{portal?"Urutan "+session.sortOrder:"Sesi "+session.slot+" · "+session.time+" WIT"}</span>{!portal&&<span className={"lt-pill lt-session-"+(session.kind==="Materi baru"?"new":session.kind==="Praktik"?"practice":"review")}>{session.kind}</span>}</div>
        <div className="lt-lesson-body"><div className="lt-lesson-copy"><span className="lt-subject">{material.subject} · {material.id}</span><h3>{material.title}</h3><p>{session.observation||material.summary||(session.kind==="Materi baru"?material.objective:material.practice)}</p>{session.fallbackReason&&<p className="lt-fallback-note">{session.fallbackReason}</p>}</div><MaterialArtwork material={material}/></div>
        <div className="lt-lesson-footer"><span>{playable?statusOf(progress)+" · ":""}{!portal?(grade==="PAUD"?20:30)+" menit":""}</span><Link className="lt-button lt-secondary" to={sessionHref(session)}>{playable&&progress?.completed?((material.portalId||getOriginalLesson(material.id))?"Buka ulang materi":"Lihat hasil"):playable&&progress?.updatedAt?((material.portalId||getOriginalLesson(material.id))?"Buka materi":"Lanjutkan belajar"):session.kind==="Materi baru"?"Detail materi":"Panduan praktik"} <span aria-hidden="true">→</span></Link></div>
      </article>;
    })}</div>
    {!agenda&&<div className="lt-empty">Belum ada jadwal untuk pekan ini. Pilih pekan yang tersedia.</div>}
    <div className="lt-agenda-navigation"><button type="button" className="lt-button lt-secondary" disabled={!previous} onClick={()=>previous&&setSelection(previous)}>← {previous?"Pekan "+previous.week+" · "+days[previous.day-1]:"Hari sebelumnya"}</button><button type="button" className="lt-button lt-secondary" disabled={!next} onClick={()=>next&&setSelection(next)}>{next?"Pekan "+next.week+" · "+days[next.day-1]:"Hari berikutnya"} →</button></div>
    {!portal&&<section className="lt-feature lt-feature-market"><div className="lt-feature-copy"><span className="lt-subject">NUM-099 · Kelas 2</span><h2>Pasar Buah</h2><p>Bandingkan jumlah buah dengan puluhan dan satuan, bersama Noken dan Matoa.</p><Link className="lt-button" to="/learning/materials/NUM-099">Lihat materi <span aria-hidden="true">→</span></Link></div><div className="lt-feature-image"><img src="/learning-assets/images/ocs-market.webp" alt="Ilustrasi aktivitas Pasar Buah OCS"/></div></section>}
    {!portal&&<p className="lt-student-local-note">Jadwal contoh: pekan {weeks.join(", ")}. Materi lainnya belum dimuat.</p>}
    {showSchedule&&agenda&&<ScheduleDialog agenda={agenda} service={learningService} onClose={()=>setShowSchedule(false)}/>}
  </div>;
}
