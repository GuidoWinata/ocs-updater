import { Link, NavLink, Outlet } from "react-router";
import { LearningProvider, useLearning } from "../features/learning-tour/learning-context";
import "../features/learning-tour/learning.css";
import { PortalContentProvider,usePortalContent } from "../features/learning-tour/portal-content-context";

type SidebarIconName = "calendar" | "students" | "catalog" | "update" | "dashboard";
function SidebarIcon({ name }: { name: SidebarIconName }) {
  const paths = {
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5 2 2 4-4"/></>,
    students: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m18 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="10" cy="7" r="4"/></>,
    catalog: <><path d="M12 7v14M3 5h4a5 5 0 0 1 5 3 5 5 0 0 1 5-3h4v14h-4a6 6 0 0 0-5 2 6 6 0 0 0-5-2H3zM6 9h2m-2 4h2m8-4h2m-2 4h2"/></>,
    update: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 7a8 8 0 0 1 13-2L20 8M4 16l1.5 3a8 8 0 0 0 13-2"/></>,
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  };
  return <svg className="lt-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name]}</svg>;
}

function LearningShell() {
  const { profile, setProfile, students: roster, ready, error, reload } = useLearning();
  const content=usePortalContent();
  const students = roster.filter(student => student.active);
  return <div className="ocs-learning">
    <aside className="lt-sidebar">
      <Link to="/learning" className="lt-brand"><span className="lt-mark">O<span>C</span>S</span><span><strong>One Click School</strong><small>PAPUA</small></span></Link>
      <nav aria-label="Navigasi pembelajaran">
        <NavLink to="/learning" end><SidebarIcon name="calendar"/><span>Hari ini</span></NavLink>
        <NavLink to="/learning/students"><SidebarIcon name="students"/><span>Siswa</span></NavLink>
        <NavLink to="/learning/materials"><SidebarIcon name="catalog"/><span>Katalog materi</span></NavLink>
      </nav>
      <div className="lt-sidebar-bottom"><span className="lt-dot" /> {content.status==="installed"?"Konten terpasang":content.status==="demo"?"Mode demo":"Konten belum tersedia"} <Link to="/system/update"><SidebarIcon name="update"/><span>Pembaruan sistem</span></Link><Link to="/"><SidebarIcon name="dashboard"/><span>Dashboard demo</span></Link></div>
    </aside>
    <div className="lt-main">
      <header className="lt-topbar"><span className="lt-workspace">Ruang belajar</span><label className="lt-profile">Profil belajar
        <select disabled={!ready} value={profile.mode === "group" ? "group" : profile.studentId} onChange={event => setProfile(event.target.value === "group" ? { mode: "group" } : { mode: "individual", studentId: event.target.value })}>
          <option value="group">Mode bersama</option>{students.map(student => <option value={student.id} key={student.id}>{student.name}</option>)}
        </select></label></header>
      <main className="lt-content"><div className="lt-content-source"><div><strong>{content.status==="installed"?"Konten terpasang":content.status==="loading"?"Memuat konten lokal…":content.status==="demo"?"Data demo lokal":"Konten belum tersedia"}</strong>{content.message&&<p role="status">{content.message}</p>}</div><div>{content.status==="demo"?<button className="lt-button lt-secondary" onClick={content.usePortal}>Gunakan konten terpasang</button>:<><button className="lt-button lt-secondary" disabled={content.status==="loading"} onClick={content.refresh}>Muat ulang</button>{content.status!=="loading"&&<button className="lt-button lt-secondary" onClick={content.useDemo}>Gunakan data demo</button>}</>}</div></div>{error && <div role="alert" className="lt-student-error lt-storage-alert"><span>{error}</span>{!ready && <button type="button" className="lt-button lt-secondary" onClick={reload}>Coba lagi</button>}</div>}<Outlet /></main>
    </div>
  </div>;
}
export default function LearningLayout() {
  return <LearningProvider><PortalContentProvider><LearningShell /></PortalContentProvider></LearningProvider>;
}
