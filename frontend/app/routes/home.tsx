import { useEffect, useState } from "react";
import type { Route } from "./+types/home";

const buildVersion = import.meta.env.VITE_OCS_VERSION ?? "1.1.0";
const buildSchema = Number(import.meta.env.VITE_OCS_SCHEMA ?? "2");
const hasNewFeatures = buildSchema >= 2;
type Item = { id: number; name: string };
type Student = Item & { class_id: number; class_name: string };
type Dashboard = {
  version: string; schema: number; tables: string[];
  classes: Item[]; subjects: Item[]; students: Student[];
  attendance?: { id: number; student_name: string; date: string; status: string }[];
  progress?: { id: number; student_name: string; subject_name: string; progress: number }[];
};

export function meta({}: Route.MetaArgs) { return [{ title: "OCS Demo v" + buildVersion }]; }
async function request<T>(path: string, data?: object): Promise<T> {
  const response = await fetch(path, data ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) } : undefined);
  if (!response.ok) throw new Error("Request gagal (" + response.status + ")");
  return response.json();
}

export default function Home() {
  const [data, setData] = useState<Dashboard>();
  const [name, setName] = useState("");
  const [classId, setClassId] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [studentId, setStudentId] = useState(1);
  const [subjectId, setSubjectId] = useState(1);
  const [progress, setProgress] = useState(50);
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("present");
  const refresh = async () => setData(await request<Dashboard>("/api/dashboard"));
  useEffect(() => {
    refresh().catch(e => setError(e.message));
    const local = new Date();
    const day = new Date(local.getTime() - local.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    setDate(day);
  }, []);
  async function mutate(path: string, payload: object, after?: () => void) {
    setBusy(true); setError("");
    try { await request(path, payload); after?.(); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Gagal menyimpan"); }
    finally { setBusy(false); }
  }
  const metrics = [
    ["Siswa", data?.students.length], ["Kelas", data?.classes.length], ["Mata pelajaran", data?.subjects.length],
    ...(hasNewFeatures ? [["Absensi", data?.attendance?.length], ["Progress belajar", data?.progress?.length]] : []),
  ] as const;
  return <div className={"app " + (hasNewFeatures ? "v2" : "v1")}>
    <header className="topbar"><div className="brand"><span className="logo">OCS</span><div><b>One Click School</b><small>Offline Update PoC</small></div></div><div style={{display:"flex",alignItems:"center",gap:"14px"}}><a href="/system/update" style={{color:"inherit",fontWeight:600,textDecoration:"underline"}}>System Update</a><span className="version">v{buildVersion}</span></div></header>
    <main className="shell">
      <section className="hero"><div><p className="eyebrow">LOCAL NODE · DEMO</p><h1>Dashboard {hasNewFeatures ? "Pembelajaran" : "Sekolah"}</h1><p>Frontend React dan API Elysia dengan database SQLite lokal.</p></div><div className="schema"><small>Schema SQLite</small><strong>{data?.schema ?? "—"}</strong><span>{data?.tables.length ?? "—"} tabel</span></div></section>
      {hasNewFeatures && <div className="notice"><strong>Baru di v1.1.0</strong> · Absensi dan progress belajar tersedia. Data sebelumnya tetap tersimpan.</div>}
      {error && <p role="alert" className="error">{error} <button onClick={() => refresh().then(() => setError("")).catch(e => setError(e.message))}>Coba lagi</button></p>}
      {data && (data.version !== buildVersion || data.schema !== buildSchema) && <p role="alert" className="error">Versi frontend dan backend berbeda. Periksa release yang aktif.</p>}
      <div className="metrics">{metrics.map(([label,value]) => <article className="panel metric" key={label}><small>{label}</small><strong>{value ?? "—"}</strong></article>)}</div>
      <section className="panel"><div className="section-title"><div><h2>Daftar siswa</h2><p>Tambahkan data sebelum update untuk menguji persistensi.</p></div><span className="pill">SQLite</span></div>
        <form className="form" onSubmit={e => {e.preventDefault(); void mutate("/api/students", {name, class_id: classId}, () => setName(""));}}>
          <label>Nama siswa<input required maxLength={120} value={name} onChange={e => setName(e.target.value)} placeholder="Contoh: Rina Demo" /></label>
          <label>Kelas<select value={classId} onChange={e => setClassId(Number(e.target.value))}>{data?.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <button disabled={busy || !data} type="submit">Tambah siswa</button>
        </form>
        <div className="table-wrap"><table><thead><tr><th>ID</th><th>Nama siswa</th><th>Kelas</th></tr></thead><tbody>{data?.students.map(s => <tr key={s.id}><td>{s.id}</td><td>{s.name}</td><td>{s.class_name}</td></tr>)}</tbody></table></div>
        {!data && <p>Memuat data...</p>}
      </section>
      <div className="two-col"><section className="panel"><h2>Kelas</h2>{data?.classes.map(c => <p className="item" key={c.id}>{c.name}</p>)}</section><section className="panel"><h2>Mata pelajaran</h2>{data?.subjects.map(s => <p className="item" key={s.id}>{s.name}</p>)}</section></div>
      {hasNewFeatures && <div className="two-col new-features">
        <section className="panel"><h2>Absensi <span className="pill">NEW</span></h2><form className="stack" onSubmit={e => {e.preventDefault(); void mutate("/api/attendance", {student_id:studentId,date,status});}}>
          <label>Siswa<select value={studentId} onChange={e => setStudentId(Number(e.target.value))}>{data?.students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label>Tanggal<input type="date" required value={date} onChange={e => setDate(e.target.value)} /></label>
          <label>Status<select value={status} onChange={e => setStatus(e.target.value)}><option value="present">Hadir</option><option value="absent">Tidak hadir</option></select></label><button type="submit" disabled={busy || !data}>Simpan absensi</button>
        </form>{data?.attendance?.length ? data.attendance.map(a => <p className="item" key={a.id}>{a.student_name} · {a.date} · {a.status === "present" ? "Hadir" : "Tidak hadir"}</p>) : <p className="muted">Belum ada absensi.</p>}</section>
        <section className="panel"><h2>Progress belajar <span className="pill">NEW</span></h2><form className="stack" onSubmit={e => {e.preventDefault(); void mutate("/api/progress", {student_id:studentId,subject_id:subjectId,progress});}}>
          <label>Siswa<select value={studentId} onChange={e => setStudentId(Number(e.target.value))}>{data?.students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label>Mata pelajaran<select value={subjectId} onChange={e => setSubjectId(Number(e.target.value))}>{data?.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label>Progress (%)<input type="number" min={0} max={100} required value={progress} onChange={e => setProgress(Number(e.target.value))} /></label><button type="submit" disabled={busy || !data}>Simpan progress</button>
        </form>{data?.progress?.length ? data.progress.map(p => <p className="item" key={p.id}>{p.student_name} · {p.subject_name} · {p.progress}%</p>) : <p className="muted">Belum ada progress.</p>}</section>
      </div>}
      <section className="panel"><h2>Database inspector</h2><p>Daftar tabel aktual dari SQLite, bukan data hardcode.</p><div className="chips">{data?.tables.map(t => <code key={t}>{t}</code>)}</div><p className="muted">Application v{data?.version ?? buildVersion} · Schema {data?.schema ?? "—"}</p></section>
      <footer>OCS Demo — data uji, bukan data sekolah produksi.</footer>
    </main>
  </div>;
}
