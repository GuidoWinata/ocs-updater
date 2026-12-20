// Wire fields follow the Admin Portal content release publisher.
export type ContentFile = { path: string; object_key: string; size: number; sha256: string };
export type Manifest = {
  schema_version: 1; version: number; published_at: string; release_id: string;
  previous_release_id: string | null; files: ContentFile[];
};
export type ReleaseRef = { version: number; generation: string };
export type ActiveRelease = { current: ReleaseRef; previous: ReleaseRef | null };
export const contentDays = ["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT"] as const;
export type ContentDay = typeof contentDays[number];
export type GradeSnapshot = { id: number; name: string; sort_order: number };
export type SubjectSnapshot = { id: number; name: string; code: string; color: string };
export type MaterialSnapshot = {
  id: number; grade_id: number; subject_id: number; title: string; summary: string;
  lesson: string; quiz: string | null; assets: string[];
};
export type WeekSnapshot = {
  id: number; grade_id: number; week_number: number;
  items: { id: number; day_of_week: ContentDay; material_id: number; sort_order: number; notes: string }[];
};
export type Catalog = {
  release: ReleaseRef;
  materials: { schema_version: 1; grades: GradeSnapshot[]; subjects: SubjectSnapshot[]; materials: MaterialSnapshot[] };
  schedules: { schema_version: 1; grades: GradeSnapshot[]; weeks: WeekSnapshot[] };
};
export type LocalContent = { status: "ready"; catalog: Catalog } | { status: "missing" | "damaged" };

export const portablePath = (path: string) => path.length <= 240 && path.split("/").every(segment =>
  segment.length <= 128 && /^[A-Za-z0-9_]/.test(segment) && !/[^A-Za-z0-9_.-]/.test(segment) && !segment.endsWith(".") &&
  !/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|$)/i.test(segment));
