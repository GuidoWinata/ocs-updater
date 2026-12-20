import { Link,useParams,useSearchParams } from "react-router";
import { readAgenda,agendaSearch,catalogFilters,catalogSearch } from "../../services/learning-service";
import { getOriginalLesson } from "../../mocks/original-lessons";
import { getLesson } from "../../mocks/lesson-player-data";
import { useLearning } from "../../features/learning-tour/learning-context";
import { useProgressOverview } from "../../features/learning-tour/use-lesson-progress";
import { progressKey,statusOf } from "../../services/lesson-progress-service";
import { usePortalContent } from "../../features/learning-tour/portal-content-context";
import { days } from "../../mocks/learning-data";
import { MaterialArtwork,materialTheme } from "../../features/learning-tour/material-artwork";

export default function MaterialDetail() {
  const {id}=useParams();
  const {service:learningService,status}=usePortalContent();
  const {profile,ready}=useLearning();
  const records=useProgressOverview();
  const [params]=useSearchParams();
  const material=id?learningService.getMaterial(id):undefined;
  const selection=readAgenda(params,"Kelas 1",learningService.grades(),learningService.maxWeek);
  const session=params.get("from")==="agenda"?learningService.getAgendaDay(selection)?.sessions.find(item=>item.slot===params.get("slot")&&item.materialId===id):undefined;
  const back=session?"/learning?"+agendaSearch(selection):"/learning/materials"+(params.get("from")==="catalog"?"?"+catalogSearch(catalogFilters(params)):"");
  const lesson=id?getLesson(id):undefined;
  const original=id?getOriginalLesson(id):undefined;
  const progress=id?records[progressKey(profile,id,session?.id)]:undefined;
  const play="/learning/materials/"+encodeURIComponent(id??"")+"/play"+(params.size?"?"+params:"");
  const portal=!!material?.portalId;
  const playable=!!(material?.hasMaterialHtml||lesson);
  const quizParams=new URLSearchParams(params);quizParams.set("content","quiz");
  if(status==="loading")return <div className="lt-empty">Memuat materi lokal…</div>;
  if(status==="error")return <div className="lt-empty">Konten lokal tidak tersedia.</div>;
  return <div className="lt-material-page">
    <Link className="lt-back" to={back}>← Kembali ke {session?"agenda":"katalog"}</Link>
    {material?<><article className={"lt-card lt-material-hero "+materialTheme(material)}>
      <div><div className="lt-detail-tags"><span className="lt-pill">{material.grade}{material.alsoPAUD?" / PAUD":""}</span><span className="lt-pill">{material.kind}</span>{session&&!portal&&<span className="lt-pill">{session.kind}</span>}</div><p className="lt-subject">{material.subject} · {portal?"Rilis "+material.contentRelease?.version:material.id}</p><h1>{material.title}</h1><p>{portal?material.summary:material.topic+(material.chapter!==null?" · Bab "+material.chapter:"")+" · "+(session?.grade==="PAUD"?20:material.duration)+" menit"}</p>{session&&<p className="lt-detail-session">Pekan {session.week} · {days[session.day-1]} · {portal?"Urutan "+session.sortOrder:"Sesi "+session.slot+" · "+session.time+" WIT"}</p>}</div><MaterialArtwork material={material}/>
    </article>
    {session?.fallbackReason&&<div className="lt-agenda-note">{session.fallbackReason}</div>}
    {portal?(session?.observation&&<article className="lt-card"><h2>Catatan jadwal</h2><p>{session.observation}</p></article>):<div className="lt-material-guide"><article className="lt-card"><h2>Tujuan pembelajaran</h2><p>{material.objective}</p></article><article className="lt-card"><h2>Praktik tanpa layar</h2><p>{material.practice}</p></article><article className="lt-card"><h2>Yang perlu diamati</h2><p>{session?.observation||material.observation||"Amati respons anak saat mencoba contoh baru."}</p>{material.indicator&&<span className="lt-pill">{material.indicator}</span>}</article></div>}
    <div className="lt-player-pending"><div><h2>{session?.kind&&session.kind!=="Materi baru"?"Materi acuan":"Learning Player"}</h2><p>{portal?statusOf(progress)+" · Materi HTML dari portal admin.":original?statusOf(progress)+" · Materi asli OCS dengan panduan suara.":lesson?statusOf(progress)+" · "+lesson.steps.length+" langkah pembelajaran interaktif.":"Pemutar interaktif belum tersedia. Panduan materi dapat digunakan untuk kegiatan tanpa layar."}</p></div>{playable&&ready?<Link className="lt-button" to={play}>{progress?.completed?(portal||original?"Buka ulang materi":"Lihat hasil"):progress?.updatedAt?(portal||original?"Buka materi":"Lanjutkan belajar"):"Mulai belajar"} →</Link>:<Link className="lt-button lt-secondary" to={back}>Kembali ke {session?"agenda":"katalog"}</Link> }</div>{portal&&material.hasQuizHtml&&ready&&<div className="lt-player-pending"><div><h2>Kuis / ujian</h2><p>Halaman kuis dari portal admin.</p></div><Link className="lt-button lt-secondary" to={"/learning/materials/"+encodeURIComponent(material.id)+"/play?"+quizParams}>Buka kuis →</Link></div>}</>:<div className="lt-empty">Materi tidak ditemukan.</div>}
  </div>;
}
