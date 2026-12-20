import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useLearning } from "../../features/learning-tour/learning-context";
import type { Grade, Student } from "../../features/learning-tour/types";
import type { StudentDraft } from "../../services/student-service";
import { grades } from "../../mocks/learning-data";

type StudentAction = { kind: "create" } | { kind: "edit" | "delete"; student: Student };
type RowIconName = "plus" | "edit" | "trash" | "check" | "search" | "users" | "close";
function RowIcon({ name }: { name: RowIconName }) {
  const paths: Record<RowIconName, ReactNode> = {
    plus: <path d="M12 5v14M5 12h14"/>,
    edit: <><path d="m14 5 5 5M4 20l4-.8L20 7l-4-4L4.8 15z"/><path d="M12 20h8"/></>,
    trash: <><path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
    users: <><circle cx="9" cy="8" r="3.5"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m4 0v-2a5 5 0 0 0-3-4.58M16 5a3.5 3.5 0 0 1 0 7"/></>,
    close: <path d="m6 6 12 12M6 18 18 6"/>,
  };
  return <svg className="lt-student-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name]}</svg>;
}

function StudentDialog({ title, children, onDismiss }: { title: string; children: ReactNode; onDismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);
  return <dialog ref={ref} className="lt-student-dialog" aria-labelledby="lt-student-dialog-title" onCancel={event => { event.preventDefault(); onDismiss(); }}>
    <div className="lt-dialog-heading"><h2 id="lt-student-dialog-title">{title}</h2><button type="button" className="lt-icon-button" aria-label="Tutup dialog" onClick={onDismiss}><RowIcon name="close"/></button></div>
    {children}
  </dialog>;
}
function StudentForm({ student, onSave, onDismiss, error }: { student?: Student; onSave: (draft: StudentDraft) => boolean; onDismiss: () => void; error: string }) {
  const [name, setName] = useState(student?.name ?? "");
  const [grade, setGrade] = useState<Grade | "">(student?.grade ?? "");
  const [active, setActive] = useState(student?.active ?? true);
  const [validation, setValidation] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !grade) { setValidation("Isi nama dan pilih kelas siswa."); return; }
    setValidation("");
    if (onSave({ name, grade, active })) onDismiss();
  }
  return <StudentDialog title={student ? "Edit siswa" : "Tambah siswa"} onDismiss={onDismiss}>
    <form className="lt-student-form" onSubmit={submit}>
      <label>Nama siswa<input autoFocus required maxLength={120} value={name} onChange={event=>setName(event.target.value)} placeholder="Masukkan nama siswa"/></label>
      <label>Kelas<select required value={grade} onChange={event=>setGrade(event.target.value as Grade | "")}><option value="">Pilih kelas</option>{grades.map(item=><option key={item}>{item}</option>)}</select></label>
      <label>Status<select value={active ? "active" : "inactive"} onChange={event => setActive(event.target.value === "active")}><option value="active">Aktif</option><option value="inactive">Nonaktif</option></select></label>
      {(validation || error) && <p role="alert" className="lt-student-error">{validation || error}</p>}
      <div className="lt-dialog-actions"><button type="button" className="lt-button lt-secondary" onClick={onDismiss}>Batal</button><button className="lt-button" type="submit">{student ? "Simpan perubahan" : "Tambah siswa"}</button></div>
    </form>
  </StudentDialog>;
}
export default function StudentsPage() {
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState("all");
  const [status, setStatus] = useState("all");
  const [action, setAction] = useState<StudentAction | null>(null);
  const [notice, setNotice] = useState("");
  const { students, profile, ready, error, reload, setProfile, createStudent, updateStudent, deleteStudent } = useLearning();
  const activeCount = students.filter(student => student.active).length;
  const results = students.filter(student => student.name.toLocaleLowerCase("id-ID").includes(search.trim().toLocaleLowerCase("id-ID")) &&
    (grade === "all" || student.grade === grade) && (status === "all" || student.active === (status === "active")))
    .sort((a,b) => a.name.localeCompare(b.name, "id"));
  function finish() { setAction(null); }
  function open(next: StudentAction) { setNotice(""); setAction(next); }
  function selectStudent(student: Student) {
    if (setProfile({mode:"individual",studentId:student.id})) setNotice("Profil "+student.name+" dipilih.");
  }
  function saveStudent(draft: StudentDraft) {
    const ok = action?.kind === "edit" ? updateStudent(action.student.id, draft) : createStudent(draft);
    if (ok) setNotice(action?.kind === "edit" ? "Data siswa berhasil diperbarui." : "Siswa berhasil ditambahkan.");
    return ok;
  }
  function removeStudent(student: Student) {
    if (deleteStudent(student.id)) { setNotice("Siswa berhasil dihapus."); finish(); }
  }
  return <div className="lt-students-page">
    <div className="lt-section-heading lt-page-heading"><div><h1>Siswa</h1><p>Kelola profil siswa untuk pembelajaran individu.</p></div><button type="button" disabled={!ready} className="lt-button lt-add-student" onClick={()=>open({kind:"create"})}><RowIcon name="plus"/>Tambah siswa</button></div>
    {ready && <div className="lt-student-stats">
      <div className="lt-student-stat"><span className="lt-stat-icon"><RowIcon name="users"/></span><div><span>Total siswa</span><strong>{students.length}</strong></div></div>
      <div className="lt-student-stat lt-stat-active"><span className="lt-stat-icon"><RowIcon name="check"/></span><div><span>Aktif</span><strong>{activeCount}</strong></div></div>
      <div className="lt-student-stat lt-stat-inactive"><span className="lt-stat-icon"><RowIcon name="users"/></span><div><span>Nonaktif</span><strong>{students.length-activeCount}</strong></div></div>
    </div>}
    {notice && <div role="status" className="lt-student-notice"><RowIcon name="check"/>{notice}<button type="button" className="lt-icon-button" aria-label="Tutup pemberitahuan" onClick={()=>setNotice("")}><RowIcon name="close"/></button></div>}
    {ready ? <section className="lt-student-panel" aria-label="Daftar siswa">
      <div className="lt-student-toolbar">
        <label className="lt-search-field">Cari nama siswa<span><RowIcon name="search"/><input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Cari siswa..."/></span></label>
        <label>Kelas<select value={grade} onChange={event=>setGrade(event.target.value)}><option value="all">Semua kelas</option>{grades.map(item=><option key={item}>{item}</option>)}</select></label>
        <label>Status<select value={status} onChange={event=>setStatus(event.target.value)}><option value="all">Semua status</option><option value="active">Aktif</option><option value="inactive">Nonaktif</option></select></label>
        <button className="lt-filter-reset" type="button" onClick={()=>{setSearch("");setGrade("all");setStatus("all");}}>Reset filter</button>
      </div>
      {results.length ? <div className="lt-student-table-wrap"><table className="lt-student-table">
        <thead><tr><th scope="col">Nama siswa</th><th scope="col">Kelas</th><th scope="col">Status</th><th scope="col">Profil & tindakan</th></tr></thead>
        <tbody>{results.map(student => {
          const selected = profile.mode==="individual" && profile.studentId===student.id;
          return <tr key={student.id} data-student-id={student.id}>
            <td><div className="lt-student-name"><span className={"lt-avatar "+(student.active ? "" : "lt-avatar-inactive")}>{student.name.split(" ").map(word=>word[0]).slice(0,2).join("").toUpperCase()}</span><div><strong>{student.name}</strong>{selected && <small>Profil terpilih</small>}</div></div></td>
            <td>{student.grade}</td><td><span className={"lt-status-tag "+(student.active ? "lt-status-active" : "lt-status-inactive")}>{student.active ? "Aktif" : "Nonaktif"}</span></td>
            <td><div className="lt-row-actions"><button type="button" className="lt-button lt-secondary lt-select-profile" disabled={!student.active} aria-pressed={selected} onClick={()=>selectStudent(student)}>{selected ? <><RowIcon name="check"/>Dipilih</> : "Pilih profil"}</button><button type="button" className="lt-icon-button lt-edit-button" aria-label={"Edit "+student.name} title="Edit siswa" onClick={()=>open({kind:"edit",student})}><RowIcon name="edit"/></button><button type="button" className="lt-icon-button lt-delete-button" aria-label={"Hapus "+student.name} title="Hapus siswa" onClick={()=>open({kind:"delete",student})}><RowIcon name="trash"/></button></div></td>
          </tr>;
        })}</tbody>
      </table></div> : <div className="lt-student-empty"><RowIcon name="users"/><h3>{students.length ? "Siswa tidak ditemukan" : "Belum ada siswa"}</h3><p>{students.length ? "Coba kata kunci atau filter lain." : "Tambahkan profil untuk memulai pembelajaran individu."}</p>{!students.length && <button type="button" className="lt-button" onClick={()=>open({kind:"create"})}>Tambah siswa</button>}</div>}
      <div className="lt-student-panel-footer">Menampilkan {results.length} dari {students.length} siswa</div>
    </section> : <div className="lt-empty">{error ? <button className="lt-button" type="button" onClick={reload}>Coba muat kembali</button> : "Menyiapkan data siswa…"}</div>}
    <p className="lt-student-local-note">Data siswa tersimpan di browser ini, bukan di database OCS. Gunakan data uji dan hindari informasi pribadi yang tidak diperlukan.</p>
    {action?.kind === "create" && <StudentForm key="create" onSave={saveStudent} onDismiss={finish} error={error}/>}
    {action?.kind === "edit" && <StudentForm key={action.student.id} student={action.student} onSave={saveStudent} onDismiss={finish} error={error}/>}
    {action?.kind === "delete" && <StudentDialog title="Hapus siswa?" onDismiss={finish}>
      <div className="lt-delete-dialog-body"><p>Profil <strong>{action.student.name}</strong> ({action.student.grade}) akan dihapus dari penyimpanan lokal. Tindakan ini tidak dapat dibatalkan.</p>{error && <p role="alert" className="lt-student-error">{error}</p>}</div>
      <div className="lt-dialog-actions"><button type="button" className="lt-button lt-secondary" onClick={finish}>Batal</button><button type="button" className="lt-button lt-danger-button" onClick={()=>removeStudent(action.student)}>Hapus siswa</button></div>
    </StudentDialog>}
  </div>;
}
