import type { LearningProfile } from "../features/learning-tour/types";
import type { Lesson, LessonStep } from "../mocks/lesson-player-data";
export const PROGRESS_STORAGE_KEY="ocs.learning.progress.v1";
export type Progress = { index:number; furthest:number; responses:Record<string,string[]>; verified:string[]; completed:boolean; updatedAt:string };
type StoragePort=Pick<Storage,"getItem"|"setItem">;
type Snapshot={version:1; records:Record<string,Progress>};
const isRecord=(v:unknown):v is Record<string,unknown>=>typeof v==="object"&&v!==null&&!Array.isArray(v);
export function progressKey(profile:LearningProfile,materialId:string,sessionId?:string) {
 return JSON.stringify([profile.mode==="group"?"group":"student",profile.mode==="individual"?profile.studentId:"",materialId,sessionId??"catalog"]);
}
export const freshProgress=():Progress=>({index:0,furthest:0,responses:{},verified:[],completed:false,updatedAt:""});
export function correct(step:LessonStep,response:string[]=[]){
 if(!step.answer)return true;
 if(step.kind==="count")return response.length===step.answer.length&&step.answer.every(id=>response.includes(id));
 return response.length===step.answer.length&&step.answer.every((id,i)=>response[i]===id);
}
export function canAdvance(step:LessonStep,p:Progress){
 return step.kind==="explain"|| (step.assessment?(p.responses[step.id]?.length??0)>0:p.verified.includes(step.id)&&correct(step,p.responses[step.id]));
}
export function canFinish(lesson:Lesson,p:Progress){return lesson.steps.every(step=>canAdvance(step,p));}
export function score(lesson:Lesson,p:Progress){
 const steps=lesson.steps.filter(step=>step.assessment);
 return {total:steps.length,correct:steps.filter(step=>correct(step,p.responses[step.id])).length};
}
function validProgress(value:unknown):value is Progress {
 return isRecord(value)&&typeof value.index==="number"&&Number.isInteger(value.index)&&value.index>=0&&typeof value.furthest==="number"&&Number.isInteger(value.furthest)&&value.furthest>=value.index&&
 isRecord(value.responses)&&Object.values(value.responses).every(v=>Array.isArray(v)&&v.every(x=>typeof x==="string"))&&
 Array.isArray(value.verified)&&value.verified.every(x=>typeof x==="string")&&typeof value.completed==="boolean"&&typeof value.updatedAt==="string";
}
export function createProgressService(storage:StoragePort){
 function load():Snapshot{
  const raw=storage.getItem(PROGRESS_STORAGE_KEY);if(raw===null)return {version:1,records:{}};
  let value:unknown;try{value=JSON.parse(raw);}catch{throw new Error("Progres lokal tidak dapat dibaca. Data lama belum diubah.");}
  if(!isRecord(value)||value.version!==1||!isRecord(value.records)||!Object.values(value.records).every(validProgress))throw new Error("Format progres lokal tidak valid. Data lama belum diubah.");
  return value as Snapshot;
 }
 function put(key:string,progress:Progress){
  const snapshot=load();
  const next={...progress,updatedAt:new Date().toISOString()};
  try{storage.setItem(PROGRESS_STORAGE_KEY,JSON.stringify({version:1,records:{...snapshot.records,[key]:next}}));}
  catch{throw new Error("Progres belum tersimpan. Coba lagi atau periksa penyimpanan lokal.");}
  return next;
 }
 return {load,get:(key:string)=>load().records[key]??freshProgress(),put,reset:(key:string)=>put(key,freshProgress())};
}
export function statusOf(p:Progress|undefined){return p?.completed?"Selesai":p?.updatedAt?"Sedang belajar":"Belum mulai";}
