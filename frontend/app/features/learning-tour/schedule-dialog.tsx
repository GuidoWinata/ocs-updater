import { useEffect,useRef } from "react";
import { Link } from "react-router";
import { days } from "../../mocks/learning-data";
import { learningService,sessionHref } from "../../services/learning-service";
import type { AgendaDay } from "./types";
export function ScheduleDialog({agenda,onClose,service=learningService}:{agenda:AgendaDay;onClose:()=>void;service?:typeof learningService}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const dialog=ref.current;const previous=document.activeElement;dialog?.showModal();return()=>{dialog?.close();if(previous instanceof HTMLElement&&previous.isConnected)previous.focus();};},[]);
  return <dialog ref={ref} className="lt-schedule-dialog" aria-labelledby="lt-schedule-title" onCancel={event=>{event.preventDefault();onClose();}}>
    <div className="lt-schedule-head"><div><h2 id="lt-schedule-title">Jadwal lengkap</h2><p>{agenda.grade} · Pekan {agenda.week} · {days[agenda.day-1]}{service.source==="demo"?" · WIT":""}</p></div><button type="button" autoFocus className="lt-button lt-secondary" onClick={onClose}>Tutup</button></div>
    {agenda.activity&&<p className="lt-agenda-note">{agenda.activity}</p>}
    <div className="lt-schedule-list">{service.source==="portal"?agenda.sessions.map(session=><div className="lt-schedule-row" key={session.id}><span>Urutan {session.sortOrder}</span><div><h3>{service.getMaterial(session.materialId)?.title}</h3>{session.observation&&<p>{session.observation}</p>}<Link className="lt-back" to={sessionHref(session)}>Lihat materi →</Link></div></div>):service.schedule().map(slot=>{
      const session=agenda.sessions.find(item=>item.slot===slot.code);
      const material=session&&service.getMaterial(session.materialId);
      return <div className={"lt-schedule-row "+(session?"lt-schedule-session":"")} key={slot.code}>
        <time>{slot.start}–{slot.end}</time><div><h3>{material?material.title:agenda.grade==="PAUD"&&slot.code==="B"?"Main lanjutan":slot.name}</h3><p>{session?session.kind+" · ":""}{agenda.grade==="PAUD"?slot.paud:slot.sd}</p>{session&&<Link className="lt-back" to={sessionHref(session)}>Lihat panduan →</Link>}</div>
      </div>;
    })}</div>
    <p className="lt-schedule-foot">Jadwal merupakan acuan. Sesuaikan kegiatan dan jeda dengan kesiapan anak.</p>
  </dialog>;
}
