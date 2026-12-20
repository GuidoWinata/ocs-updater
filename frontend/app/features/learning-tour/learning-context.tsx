import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { LearningProfile, Student } from "./types";
import { createStudentService, emptySnapshot, STUDENT_STORAGE_KEY } from "../../services/student-service";
import type { StudentService, StudentDraft, StudentSnapshot } from "../../services/student-service";

type LearningContextValue = {
  students: Student[];
  profile: LearningProfile;
  ready: boolean;
  error: string;
  reload: () => void;
  setProfile: (profile: LearningProfile) => boolean;
  createStudent: (draft: StudentDraft) => boolean;
  updateStudent: (id: string, draft: StudentDraft) => boolean;
  deleteStudent: (id: string) => boolean;
};
const LearningContext = createContext<LearningContextValue | null>(null);
const message = (e: unknown) => e instanceof Error ? e.message : "Terjadi kesalahan pada penyimpanan lokal.";
const repository = () => createStudentService(window.localStorage);

export function LearningProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<StudentSnapshot>(emptySnapshot);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const reload = useCallback(() => {
    try {
      setSnapshot(repository().load());
      setReady(true);
      setError("");
    } catch (e) {
      setReady(false);
      setError(message(e));
    }
  }, []);
  useEffect(() => {
    reload();
    const listener = (event: StorageEvent) => {
      if (event.key === STUDENT_STORAGE_KEY || event.key === null) reload();
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, [reload]);
  function mutate(operation: (service: StudentService) => StudentSnapshot): boolean {
    if (!ready) return false;
    try {
      const next = operation(repository());
      setSnapshot(next);
      setError("");
      return true;
    } catch (e) {
      setError(message(e));
      return false;
    }
  }
  return <LearningContext.Provider value={{
    students: snapshot.students, profile: snapshot.profile, ready, error, reload,
    setProfile: profile => mutate(service => service.select(profile)),
    createStudent: draft => mutate(service => service.create(draft)),
    updateStudent: (id, draft) => mutate(service => service.update(id, draft)),
    deleteStudent: id => mutate(service => service.remove(id)),
  }}>{children}</LearningContext.Provider>;
}
export function useLearning() {
  const context = useContext(LearningContext);
  if (!context) throw new Error("LearningProvider is missing");
  return context;
}
