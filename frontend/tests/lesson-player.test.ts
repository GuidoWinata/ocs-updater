import {test} from "node:test";
import assert from "node:assert/strict";
const expect=(value:unknown)=>({toBe:(other:unknown)=>assert.equal(value,other),toEqual:(other:unknown)=>assert.deepEqual(value,other),toHaveLength:(n:number)=>assert.equal((value as {length:number}).length,n),toBeDefined:()=>assert.notEqual(value,undefined),toThrow:()=>assert.throws(value as ()=>unknown)});
import {getLesson,lessons} from "../app/mocks/lesson-player-data";
import {learningService} from "../app/services/learning-service";
import {createProgressService,freshProgress,progressKey,correct,canAdvance,canFinish,score,PROGRESS_STORAGE_KEY,statusOf} from "../app/services/lesson-progress-service";
function memory(){const values=new Map<string,string>();return {getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{values.set(key,value);}}}
test("four pilot lessons belong to curriculum and have valid answers",()=>{
 expect(Object.keys(lessons)).toHaveLength(4);
 for(const lesson of Object.values(lessons)){
  expect(learningService.getMaterial(lesson.id)).toBeDefined();
  expect(new Set(lesson.steps.map(s=>s.id)).size).toBe(lesson.steps.length);
  for(const step of lesson.steps){if(step.answer){expect(correct(step,step.answer)).toBe(true);if(step.options)expect(step.answer.every(a=>step.options!.some(o=>o.id===a))).toBe(true);}}
 }
});
test("counting needs unique items, rhythm needs the correct order",()=>{
 const count=getLesson("NUM-001").steps[1],rhythm=getLesson("PAU-057").steps[1];
 expect(correct(count,["2","0","1"])).toBe(true);expect(correct(count,["0","0","1"])).toBe(false);
 expect(correct(rhythm,["bell","drum"])).toBe(false);expect(correct(rhythm,["drum","bell"])).toBe(true);
});
test("progress persists and is isolated by profile, session, and catalog",()=>{
 const storage=memory(),service=createProgressService(storage);
 const first=progressKey({mode:"individual",studentId:"demo-1"},"NUM-099","a");
 const other=progressKey({mode:"individual",studentId:"demo-2"},"NUM-099","a");
 const catalog=progressKey({mode:"individual",studentId:"demo-1"},"NUM-099");
 const group=progressKey({mode:"group"},"NUM-099","a");
 storage.setItem("unrelated","keep");
 const saved=service.put(first,{...freshProgress(),index:2,furthest:2});
 expect(createProgressService(storage).get(first)).toEqual(saved);
 expect(statusOf(saved)).toBe("Sedang belajar");
 for(const key of [other,catalog,group])expect(service.get(key)).toEqual(freshProgress());
 expect(storage.getItem("unrelated")).toBe("keep");
});
test("practice must be checked correctly, quiz may be wrong, finish requires all answers",()=>{
 const lesson=getLesson("NUM-099"),p=freshProgress();
 expect(canFinish(lesson,p)).toBe(false);
 for(const step of lesson.steps)if(step.answer){p.responses[step.id]=step.answer;if(!step.assessment)p.verified.push(step.id);}
 expect(canFinish(lesson,p)).toBe(true);
 const first=lesson.steps.find(s=>s.assessment)!;p.responses[first.id]=["24"];
 expect(canAdvance(first,p)).toBe(true);expect(score(lesson,p)).toEqual({correct:4,total:5});
 const practice=lesson.steps.find(s=>s.kind==="choice"&&!s.assessment)!;p.responses[practice.id]=["36"];
 expect(canAdvance(practice,p)).toBe(false);
});
test("corrupt store and failed writes cannot report saved progress",()=>{
 const storage=memory();storage.setItem(PROGRESS_STORAGE_KEY,"broken");const service=createProgressService(storage);
 expect(()=>service.put("a",freshProgress())).toThrow();expect(storage.getItem(PROGRESS_STORAGE_KEY)).toBe("broken");
 expect(()=>createProgressService({getItem:()=>null,setItem:()=>{throw Error("full")}}).put("a",freshProgress())).toThrow();
});
