import { test } from "node:test";
import assert from "node:assert/strict";
import { createStudentService, STUDENT_STORAGE_KEY } from "../app/services/student-service";
import type { StudentDraft } from "../app/services/student-service";

function fixture() {
  const data = new Map<string,string>();
  const storage = { getItem: (key:string)=>data.get(key)??null, setItem: (key:string,value:string)=>{data.set(key,value);} };
  let id = 0;
  const service = createStudentService(storage,()=> "test-"+ ++id);
  return {data,storage,service};
}
const draft: StudentDraft = { name:"  Rina   Uji ", grade:"Kelas 3", active:true };
test("seed, create, normalize, read and update survive a new service", () => {
  const {service,storage} = fixture();
  assert.equal(service.load().students.length,3);
  const created = service.create(draft).students.at(-1)!;
  assert.equal(created.name,"Rina Uji");
  assert.equal(createStudentService(storage).load().students.at(-1)?.id,created.id);
  const updated = service.update(created.id,{name:"Rina Uji Baru",grade:"Kelas 4",active:true});
  assert.equal(updated.students.at(-1)?.grade,"Kelas 4");
  assert.equal(createStudentService(storage).load().students.at(-1)?.name,"Rina Uji Baru");
});
test("select persists, deactivating or deleting current student returns to group", () => {
  const {service,storage} = fixture();
  const id = service.create(draft).students.at(-1)!.id;
  service.select({mode:"individual",studentId:id});
  assert.deepEqual(createStudentService(storage).load().profile,{mode:"individual",studentId:id});
  assert.equal(service.update(id,{...draft,active:false}).profile.mode,"group");
  assert.throws(()=>service.select({mode:"individual",studentId:id}));
  service.update(id,draft);
  service.select({mode:"individual",studentId:id});
  const result=service.remove(id);
  assert.equal(result.profile.mode,"group");
  assert.equal(result.students.some(s=>s.id===id),false);
});
test("empty roster does not reseed on reload",()=>{
  const {service,storage}=fixture();
  for(const item of service.load().students) service.remove(item.id);
  assert.equal(createStudentService(storage).load().students.length,0);
});
test("validation, invalid record and missing id never overwrite local data",()=>{
  const {service,data}=fixture();
  service.create(draft);
  const before=data.get(STUDENT_STORAGE_KEY);
  assert.throws(()=>service.create({...draft,name:"   "}));
  assert.throws(()=>service.update("missing",draft));
  assert.throws(()=>service.remove("missing"));
  assert.equal(data.get(STUDENT_STORAGE_KEY),before);
  data.set(STUDENT_STORAGE_KEY,"broken-json");
  assert.throws(()=>service.load());
  assert.throws(()=>service.create(draft));
  assert.equal(data.get(STUDENT_STORAGE_KEY),"broken-json");
});
test("storage failure does not report success or persist an update",()=>{
  const {service,storage,data}=fixture();
  service.create(draft);
  const before=data.get(STUDENT_STORAGE_KEY);
  const broken=createStudentService({...storage,setItem(){throw Error("quota");}},()=> "new");
  assert.throws(()=>broken.create(draft),/belum disimpan/);
  assert.equal(data.get(STUDENT_STORAGE_KEY),before);
});
test("never touches an unrelated storage key",()=>{
  const {service,data}=fixture();
  data.set("ocs.updater.test","untouched");
  service.create(draft); service.remove("test-1");
  assert.equal(data.get("ocs.updater.test"),"untouched");
});
