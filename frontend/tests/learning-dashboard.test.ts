import { test } from "node:test";
import assert from "node:assert/strict";
import { learningService,readAgenda,agendaSearch,catalogFilters,catalogSearch,sessionHref } from "../app/services/learning-service";
import { grades, sampleWeeks } from "../app/mocks/learning-data";
test("sample covers all grades and weekdays in the six representative weeks",()=>{
 let sessions=0;
 for(const grade of grades)for(const week of sampleWeeks)for(let day=1;day<=5;day++){
   const item=learningService.getAgendaDay({grade,week,day});assert(item);
   assert.equal(item.sessions.length,grade==="PAUD"?1:2);
   for(const session of item.sessions){assert(learningService.getMaterial(session.materialId)); sessions++;}
 }
 assert.equal(sessions,390);assert.equal(learningService.listMaterials().length,240);
});
test("contains the original pilot in session B and schedule times match source",()=>{
 const item=learningService.getAgendaDay({grade:"Kelas 2",week:30,day:1})!;
 const pilot=item.sessions.find(s=>s.slot==="B")!;
 assert.equal(pilot.materialId,"NUM-099");assert.equal(pilot.time,"09.45–10.15");
 assert.equal(learningService.schedule().length,11);assert(sessionHref(pilot).includes("slot=B"));
});
test("missing week and adjacent navigation remain explicit",()=>{
 assert.equal(learningService.getAgendaDay({grade:"Kelas 1",week:2,day:1}),undefined);
 assert.deepEqual(learningService.adjacentAgenda({grade:"Kelas 1",week:1,day:5},1),{grade:"Kelas 1",week:9,day:1});
 assert.equal(learningService.adjacentAgenda({grade:"PAUD",week:1,day:1},-1),undefined);
 assert.equal(learningService.adjacentAgenda({grade:"PAUD",week:36,day:5},1),undefined);
});
test("catalog searches code and words, filters and paginates",()=>{
 const f=catalogFilters(new URLSearchParams("q=NUM-099"));
 assert.equal(learningService.catalog(f).items[0].title,"Pasar Buah");
 const filtered=learningService.catalog({...f,q:"",grade:"Kelas 2",subject:"Matematika",kind:"all",page:1});
 assert(filtered.total>0);assert(filtered.items.every(m=>m.grade==="Kelas 2"&&m.subject==="Matematika"));
 assert.equal(learningService.catalog({...f,q:"",kind:"Misi portal"}).total,1);
 const full=learningService.catalog(catalogFilters(new URLSearchParams()));
 assert.equal(full.items.length,12);assert.equal(full.total,240);assert.equal(full.totalPages,20);
 assert.equal(learningService.catalog({...f,q:"not-existent"}).total,0);
});
test("invalid agenda values and filter URL round-trip",()=>{
 assert.deepEqual(readAgenda(new URLSearchParams("grade=bad&week=99&day=0")),{grade:"Kelas 1",week:1,day:1});
 const selection={grade:"Kelas 3" as const,week:9,day:2};
 assert.deepEqual(readAgenda(new URLSearchParams(agendaSearch(selection))),selection);
 const filters={q:"bunyi",grade:"Kelas 1",subject:"Bahasa Indonesia",kind:"Materi",page:2};
 assert.deepEqual(catalogFilters(new URLSearchParams(catalogSearch(filters))),filters);
});
test("unfiltered catalog mixes subjects without duplicates across pages",()=>{
 const filter=catalogFilters(new URLSearchParams());
 const first=learningService.catalog(filter);
 assert(new Set(first.items.slice(0,6).map(item=>item.subject)).size>=5);
 const ids=Array.from({length:first.totalPages},(_,i)=>learningService.catalog({...filter,page:i+1}).items.map(item=>item.id)).flat();
 assert.equal(ids.length,first.total);
 assert.equal(new Set(ids).size,first.total);
 assert.deepEqual(new Set(ids),new Set(learningService.listMaterials().map(item=>item.id)));
});
