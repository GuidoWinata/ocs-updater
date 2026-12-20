import type { Grade, Student } from "../features/learning-tour/types";
export const grades: Grade[] = ["PAUD","Kelas 1","Kelas 2","Kelas 3","Kelas 4","Kelas 5","Kelas 6"];
export const days = ["Senin","Selasa","Rabu","Kamis","Jumat"];
export const students: Student[] = [
  { id: "demo-1", name: "Budi Demo", grade: "Kelas 1", active: true },
  { id: "demo-2", name: "Siti Demo", grade: "Kelas 1", active: true },
  { id: "demo-3", name: "Andi Demo", grade: "Kelas 2", active: true },
];
export { materials, agendaDays, sampleWeeks, scheduleSlots } from "./learning-curriculum";
