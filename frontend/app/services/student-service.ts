import { grades, students as seedStudents } from "../mocks/learning-data";
import type { Grade, LearningProfile, Student } from "../features/learning-tour/types";

export const STUDENT_STORAGE_KEY = "ocs.learning.students.v1";
export type StudentDraft = Omit<Student, "id">;
export type StudentSnapshot = { version: 1; students: Student[]; profile: LearningProfile };
type StoragePort = Pick<Storage, "getItem" | "setItem">;
export const emptySnapshot = (): StudentSnapshot => ({ version: 1, students: [], profile: { mode: "group" } });
function seedSnapshot(): StudentSnapshot {
  return { ...emptySnapshot(), students: seedStudents.map(student => ({ ...student })) };
}
function isGrade(value: unknown): value is Grade {
  return typeof value === "string" && grades.includes(value as Grade);
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function normalizeDraft(draft: StudentDraft): StudentDraft {
  const name = typeof draft.name === "string" ? draft.name.trim().replace(/\s+/g, " ") : "";
  if (!name || name.length > 120) throw new Error("Nama siswa wajib diisi, maksimal 120 karakter.");
  if (!isGrade(draft.grade)) throw new Error("Pilih kelas yang valid.");
  if (typeof draft.active !== "boolean") throw new Error("Status siswa tidak valid.");
  return { name, grade: draft.grade, active: draft.active };
}
function validStudent(value: unknown): value is Student {
  return isRecord(value) && typeof value.id === "string" && value.id.length > 0 &&
    typeof value.name === "string" && value.name.trim().length > 0 && value.name.length <= 120 &&
    isGrade(value.grade) && typeof value.active === "boolean";
}
function validProfile(profile: unknown, students: Student[]): LearningProfile {
  if (isRecord(profile) && profile.mode === "individual" && typeof profile.studentId === "string" &&
      students.some(student => student.active && student.id === profile.studentId)) {
    return { mode: "individual", studentId: profile.studentId };
  }
  return { mode: "group" };
}
function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
}
export interface StudentService {
  load(): StudentSnapshot;
  create(draft: StudentDraft): StudentSnapshot;
  update(id: string, draft: StudentDraft): StudentSnapshot;
  remove(id: string): StudentSnapshot;
  select(profile: LearningProfile): StudentSnapshot;
}
/** Browser-only adapter. All mutations persist one versioned, isolated snapshot. */
export function createStudentService(storage: StoragePort, idFactory = newId): StudentService {
  function load(): StudentSnapshot {
    const raw = storage.getItem(STUDENT_STORAGE_KEY);
    if (raw === null) return seedSnapshot();
    let value: unknown;
    try { value = JSON.parse(raw); } catch { throw new Error("Data siswa lokal tidak dapat dibaca. Data lama belum diubah."); }
    if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.students) || !value.students.every(validStudent) ||
        new Set(value.students.map(student => student.id)).size !== value.students.length) {
      throw new Error("Format data siswa lokal tidak valid. Data lama belum diubah.");
    }
    const students = value.students.map(student => ({ ...student }));
    return { version: 1, students, profile: validProfile(value.profile, students) };
  }
  function save(students: Student[], profile: LearningProfile): StudentSnapshot {
    const next: StudentSnapshot = { version: 1, students, profile: validProfile(profile, students) };
    try { storage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(next)); }
    catch { throw new Error("Penyimpanan lokal tidak tersedia atau penuh. Perubahan belum disimpan."); }
    return next;
  }
  return {
    load,
    create(draft) {
      const data = normalizeDraft(draft);
      const snapshot = load();
      const id = idFactory();
      if (!id || snapshot.students.some(student => student.id === id)) throw new Error("ID siswa bentrok. Coba lagi.");
      return save([...snapshot.students, { id, ...data }], snapshot.profile);
    },
    update(id, draft) {
      const data = normalizeDraft(draft);
      const snapshot = load();
      if (!snapshot.students.some(student => student.id === id)) throw new Error("Siswa tidak ditemukan.");
      return save(snapshot.students.map(student => student.id === id ? { id, ...data } : student), snapshot.profile);
    },
    remove(id) {
      const snapshot = load();
      if (!snapshot.students.some(student => student.id === id)) throw new Error("Siswa tidak ditemukan.");
      return save(snapshot.students.filter(student => student.id !== id), snapshot.profile);
    },
    select(profile) {
      const snapshot = load();
      if (profile.mode === "individual" && !snapshot.students.some(student => student.id === profile.studentId && student.active)) {
        throw new Error("Profil siswa tidak tersedia atau tidak aktif.");
      }
      return save(snapshot.students, profile);
    },
  };
}
