import { Link,useSearchParams } from "react-router";
import { getLesson } from "../../mocks/lesson-player-data";
import { useLearning } from "../../features/learning-tour/learning-context";
import { useProgressOverview } from "../../features/learning-tour/use-lesson-progress";
import { progressKey,statusOf } from "../../services/lesson-progress-service";
import { usePortalContent } from "../../features/learning-tour/portal-content-context";
import { catalogFilters,catalogSearch } from "../../services/learning-service";
import type { CatalogFilters } from "../../services/learning-service";
import { CatalogSubjectIcon,materialTheme } from "../../features/learning-tour/material-artwork";

import { subjectTheme } from "../../features/learning-tour/subject-theme";

const number=new Intl.NumberFormat("id-ID");
const chipOrder=["language","math","science","sport","civic","paud"];

export default function MaterialsPage() {
  const [params,setParams]=useSearchParams();
  const {service:learningService,status}=usePortalContent();
  const grades=learningService.grades();
  const {profile,ready}=useLearning();
  const records=useProgressOverview();
  const filters=catalogFilters(params);
  const result=learningService.catalog(filters);
  const total=learningService.catalog({q:"",grade:"all",subject:"all",kind:"all",page:1}).total;
  const subjects=learningService.subjects();
  const primarySubjects=chipOrder.flatMap(theme=>{
    const candidates=subjects.filter(subject=>subjectTheme(subject)===theme);
    const subject=candidates.find(name=>name==="Bahasa Indonesia")??candidates[0];
    return subject?[subject]:[];
  });
  const chips=primarySubjects.length?primarySubjects:subjects.slice(0,6);
  const visibleChips=filters.subject!=="all"&&!chips.includes(filters.subject)&&subjects.includes(filters.subject)?[...chips,filters.subject]:chips;
  const gradeSummary=grades.length>3?grades[0]+" hingga "+grades[grades.length-1]:grades.join(", ");
  const change=(patch:Partial<CatalogFilters>)=>setParams(catalogSearch({...filters,page:1,...patch}),{replace:true});
  const materialParams="from=catalog&"+catalogSearch({...filters,page:result.page});
  const details=(id:string)=>"/learning/materials/"+encodeURIComponent(id)+"?"+materialParams;
  const play=(id:string)=>"/learning/materials/"+encodeURIComponent(id)+"/play?"+materialParams;
  function page(n:number){change({page:n});window.scrollTo({top:0,behavior:"auto"});}
  if(status==="loading")return <div className="lt-empty">Memuat katalog lokal…</div>;
  if(status==="error")return <div className="lt-empty">Katalog belum dapat dimuat.</div>;
  return <div className="lt-catalog-page">
    <section className="lt-catalog-hero">
      <div className="lt-catalog-hero-copy">
        <h1>Jelajahi <span>dunia baru!</span></h1>
        <p>Temukan {number.format(total)} materi pembelajaran{grades.length>0?" untuk "+gradeSummary:""}.</p>
        <Link className="lt-button lt-catalog-hero-action" to="/system/update"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 7h7l2 2h9v11H3z" strokeLinejoin="round"/></svg>Pembaruan konten</Link>
      </div>
    </section>
    <section className="lt-catalog-filters" aria-label="Filter materi">
      <div className="lt-catalog-filter-row">
        <label className="lt-catalog-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5" strokeLinecap="round"/></svg><input aria-label="Cari materi" type="search" value={filters.q} onChange={event=>change({q:event.target.value})} placeholder="Cari judul, topik, atau kode…"/></label>
        <select aria-label="Kelas" value={filters.grade} onChange={event=>change({grade:event.target.value})}><option value="all">Semua kelas</option>{grades.map(item=><option key={item}>{item}</option>)}</select>
        <select aria-label="Mata pelajaran" value={filters.subject} onChange={event=>change({subject:event.target.value})}><option value="all">Semua mapel</option>{subjects.map(item=><option key={item}>{item}</option>)}</select>
        <button type="button" className="lt-filter-reset" onClick={()=>setParams("",{replace:true})}>Atur ulang</button>
      </div>
      <div className="lt-catalog-chips" aria-label="Kategori mata pelajaran">
        <button type="button" className="lt-catalog-chip" aria-pressed={filters.subject==="all"} onClick={()=>change({subject:"all"})}><span aria-hidden="true">✧</span> Semua</button>
        {visibleChips.map(subject=><button type="button" className="lt-catalog-chip" key={subject} aria-pressed={filters.subject===subject} onClick={()=>change({subject})}><CatalogSubjectIcon subject={subject}/>{subject}</button>)}
        {(learningService.source==="demo"||filters.kind!=="all")&&<select className="lt-kind-filter" aria-label="Jenis materi" value={filters.kind} onChange={event=>change({kind:event.target.value})}><option value="all">Semua jenis</option><option>Materi</option><option>Latihan</option><option>Misi portal</option></select>}
      </div>
    </section>
    <div className="lt-catalog-count" role="status"><h2>{number.format(result.total)} materi</h2><span>Halaman {result.page} dari {result.totalPages}</span></div>
    <div className="lt-catalog-grid">{result.items.map(material=>{
      const playable=!!(material.hasMaterialHtml||getLesson(material.id));
      const progress=records[progressKey(profile,material.id)];
      return <article className={"lt-card lt-catalog-card "+materialTheme(material)} key={material.id}>
        <div className="lt-catalog-card-header">
          <div><div className="lt-catalog-meta">{material.alsoPAUD?"PAUD / ":""}{material.grade} · {material.id}</div><div className="lt-subject">{material.subject}</div></div>
          <CatalogSubjectIcon subject={material.subject} large/>
        </div>
        <div className="lt-catalog-body"><h3>{material.title}</h3><p>{material.summary||material.topic}</p></div>
        <div className="lt-catalog-card-footer"><Link className="lt-catalog-detail" to={details(material.id)}>Detail</Link>{playable&&progress&&<small className="lt-catalog-progress">{statusOf(progress)}</small>}{playable&&ready?<Link className="lt-button" to={play(material.id)}>Buka <span aria-hidden="true">▸</span></Link>:<Link className="lt-button" to={details(material.id)}>Buka <span aria-hidden="true">▸</span></Link>}</div>
      </article>;
    })}</div>
    {!result.total&&<div className="lt-empty">Materi tidak ditemukan. Ubah filter atau cari dengan kode materi.</div>}
    {result.total>0&&<div className="lt-agenda-navigation"><button type="button" className="lt-button lt-secondary" disabled={result.page===1} onClick={()=>page(result.page-1)}>← Sebelumnya</button><span>Halaman {result.page} dari {result.totalPages}</span><button type="button" className="lt-button" disabled={result.page===result.totalPages} onClick={()=>page(result.page+1)}>Berikutnya →</button></div>}
  </div>;
}
