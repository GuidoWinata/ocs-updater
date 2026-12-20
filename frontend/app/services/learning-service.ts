import { agendaDays, materials, sampleWeeks, scheduleSlots, grades } from "../mocks/learning-data";
import { subjectRank,subjectTheme } from "../features/learning-tour/subject-theme";
import type { AgendaDay, AgendaSession, Grade, Material, ScheduleSlot } from "../features/learning-tour/types";

export type AgendaSelection = { grade: Grade; week: number; day: number };
export type CatalogFilters = { q: string; grade: string; subject: string; kind: string; page: number };
const PAGE_SIZE = 12;

function key(value: AgendaSelection) { return [value.grade,value.week,value.day].join("/"); }
function cloneAgenda(item: AgendaDay): AgendaDay { return {...item,sessions:item.sessions.map(session=>({...session}))}; }
function normalize(value:string) { return value.toLocaleLowerCase("id-ID").replace(/-/g," ").trim(); }
export function readAgenda(params: URLSearchParams, fallbackGrade: Grade = "Kelas 1", availableGrades: Grade[] = grades, maxWeek=36): AgendaSelection {
  const grade = params.get("grade") as Grade, week = Number(params.get("week")), day = Number(params.get("day"));
  return { grade: availableGrades.includes(grade) ? grade : availableGrades.includes(fallbackGrade) ? fallbackGrade : availableGrades[0]??fallbackGrade, week: Number.isInteger(week) && week>=1 && week<=maxWeek ? week : 1, day: Number.isInteger(day) && day>=1 && day<=5 ? day : 1 };
}
export function agendaSearch(selection: AgendaSelection): string {
  return new URLSearchParams({grade:selection.grade,week:String(selection.week),day:String(selection.day)}).toString();
}
export function sessionHref(session: AgendaSession): string {
  return "/learning/materials/"+encodeURIComponent(session.materialId)+"?"+agendaSearch(session)+"&from=agenda&slot="+encodeURIComponent(session.slot);
}
export function catalogFilters(params: URLSearchParams): CatalogFilters {
  const page = Number(params.get("page"));
  return {q:params.get("q")??"",grade:params.get("grade")??"all",subject:params.get("subject")??"all",kind:params.get("kind")??"all",page:Number.isInteger(page)&&page>=1?page:1};
}
export function catalogSearch(filters: CatalogFilters): string {
  const params = new URLSearchParams();
  if(filters.q.trim()) params.set("q",filters.q);
  if(filters.grade!=="all") params.set("grade",filters.grade);
  if(filters.subject!=="all") params.set("subject",filters.subject);
  if(filters.kind!=="all") params.set("kind",filters.kind);
  if(filters.page>1) params.set("page",String(filters.page));
  return params.toString();
}
export function createLearningService(input:{materials:Material[];agendas:AgendaDay[];grades:Grade[];source:"demo"|"portal"}) {
 const {materials,agendas:agendaDays,grades,source}=input;
 const materialIndex=new Map(materials.map(item=>[item.id,item]));
 const agendaIndex=new Map(agendaDays.map(item=>[key(item),item]));
 return {
  source,grades:()=>[...grades],maxWeek:source==="portal"?agendaDays.reduce((max, day)=>Math.max(max,day.week),1):36,
  listMaterials(): Material[] { return materials.map(item=>({...item})); },
  getMaterial(id:string): Material|undefined { const material=materialIndex.get(id); return material?{...material}:undefined; },
  getAgendaDay(selection: AgendaSelection): AgendaDay|undefined { const day=agendaIndex.get(key(selection)); return day?cloneAgenda(day):undefined; },
  getAgenda(grade:Grade,week:number,day:number): AgendaSession[] { return this.getAgendaDay({grade,week,day})?.sessions??[]; },
  availableWeeks(grade?:Grade): number[] { return source==="demo"?[...sampleWeeks]:[...new Set(agendaDays.filter(item=>!grade||item.grade===grade).map(item=>item.week))].sort((a,b)=>a-b); },
  adjacentAgenda(selection: AgendaSelection, direction: -1 | 1): AgendaSelection | undefined {
    const available=agendaDays.filter(day=>day.grade===selection.grade);
    const ordinal=(selection.week-1)*5+selection.day;
    const candidates=available.filter(day=>direction===1?(day.week-1)*5+day.day>ordinal:(day.week-1)*5+day.day<ordinal)
      .sort((a,b)=>direction*((a.week-1)*5+a.day-((b.week-1)*5+b.day)));
    const next=candidates[0]; return next?{grade:next.grade,week:next.week,day:next.day}:undefined;
  },
  schedule(): ScheduleSlot[] { return source==="demo"?scheduleSlots.map(item=>({...item})):[]; },
  subjects(): string[] { return [...new Set(materials.map(item=>item.subject))].sort((a,b)=>a.localeCompare(b,"id")); },
  catalog(filters: CatalogFilters) {
    const words=normalize(filters.q).split(/\s+/).filter(Boolean);
    const matches=materials.filter(item=>(filters.grade==="all"||item.grade===filters.grade||(filters.grade==="PAUD"&&item.alsoPAUD)) &&
      (filters.subject==="all"||item.subject===filters.subject) && (filters.kind==="all"||item.kind===filters.kind) &&
      words.every(word=>normalize([item.title,item.id,item.topic,item.subject,item.indicator,item.summary??""].join(" ")).includes(word)));
    // Explore a variety of subjects on the unfiltered catalog without dropping or duplicating any material.
    // Keep source order within each subject; search and explicit subject filters retain their original ordering.
    let ordered=matches;
    if(!words.length&&filters.subject==="all"){
      const groups=new Map<string,Material[]>();
      for(const material of matches){
        const theme=subjectTheme(material.subject);
        const items=groups.get(theme);
        if(items)items.push(material);else groups.set(theme,[material]);
      }
      const queues=[...groups.values()].sort((a,b)=>subjectRank(a[0].subject)-subjectRank(b[0].subject));
      ordered=[];
      const max=Math.max(0,...queues.map(items=>items.length));
      for(let i=0;i<max;i++)for(const queue of queues)if(queue[i])ordered.push(queue[i]);
    }
    const totalPages=Math.max(1,Math.ceil(matches.length/PAGE_SIZE)), page=Math.min(Math.max(1,filters.page),totalPages);
    return {items:ordered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(item=>({...item})),total:matches.length,page,totalPages,pageSize:PAGE_SIZE};
  },
};
}
export const learningService=createLearningService({materials,agendas:agendaDays,grades,source:"demo"});
