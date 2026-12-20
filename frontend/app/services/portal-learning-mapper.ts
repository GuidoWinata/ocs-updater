import type { AgendaDay, Material, Grade } from "../features/learning-tour/types";
import { contentDays, type Catalog } from "../../../shared/content-release";

export function portalMaterialId(id: number) { return "portal-" + id; }

export function mapPortalSnapshot(catalog: Catalog) {
  const gradeById = new Map([...catalog.materials.grades, ...catalog.schedules.grades].map(grade => [grade.id, grade]));
  const grades = [...gradeById.values()].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  const subjects = new Map(catalog.materials.subjects.map(subject => [subject.id, subject]));
  const materials: Material[] = catalog.materials.materials.map(material => ({
    id: portalMaterialId(material.id), portalId: material.id, contentRelease: catalog.release,
    hasMaterialHtml: true, hasQuizHtml: material.quiz !== null, title: material.title, summary: material.summary,
    subject: subjects.get(material.subject_id)!.name, grade: gradeById.get(material.grade_id)!.name as Grade,
    topic: "", objective: "", practice: "", observation: "", kind: "Materi", chapter: null,
    indicator: "", alsoPAUD: false,
  }));
  const agendas: AgendaDay[] = catalog.schedules.weeks.flatMap(week => {
    const grade = gradeById.get(week.grade_id)!.name as Grade;
    return contentDays.map((dayOfWeek, index) => ({
      grade, week: week.week_number, day: index + 1, kind: "portal", activity: "",
      sessions: week.items.filter(item => item.day_of_week === dayOfWeek)
        .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id).map(item => ({
          id: "portal-schedule-" + item.id, grade, week: week.week_number, day: index + 1,
          slot: String(item.id), sortOrder: item.sort_order, materialId: portalMaterialId(item.material_id),
          kind: "Materi baru" as const, observation: item.notes, fallbackReason: "",
        })),
    }));
  });
  return { grades: grades.map(grade => grade.name as Grade), materials, agendas };
}
