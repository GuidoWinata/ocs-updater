import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {gunzipSync} from "node:zlib";
import {getOriginalLesson} from "../app/mocks/original-lessons";
import {simplifyOriginalGuide} from "../app/features/learning-tour/original-guide";
import {learningService} from "../app/services/learning-service";
test("original four modules match the source manifest and contain embedded audio and images",()=>{
 for(const id of ["BIN-001","NUM-001","NUM-099","PAU-057"]){
  const lesson=getOriginalLesson(id);assert(lesson);assert(learningService.getMaterial(id));
  const raw=gunzipSync(readFileSync(new URL("../public"+lesson.path,import.meta.url)));
  assert.equal(raw.length,lesson.size);
  assert.equal(createHash("sha256").update(raw).digest("hex"),lesson.sha256);
  const html=raw.toString("utf8");
  assert(html.includes("data:audio/"));assert(html.includes("data:image/"));assert(!/@@ocsm\d{5}@@/.test(html));
 }
 assert.equal(getOriginalLesson("KKA-018"),undefined);
});

test("student guides omit the technical reference and production wording without altering the archive",()=>{
 for(const id of ["BIN-001","NUM-001","PAU-057"]){
  const lesson=getOriginalLesson(id)!;
  const html=gunzipSync(readFileSync(new URL("../public"+lesson.path,import.meta.url))).toString("utf8");
  const simplified=simplifyOriginalGuide(html);
  assert.notEqual(simplified,html);
  assert(!simplified.includes("Nomor halaman PDF dihitung sejak sampul"));
  assert(!simplified.includes("Suara Indonesia menggunakan Supertonic 3, profil F1."));
  assert(simplified.includes("data:audio/"));
  assert(simplified.includes("data:image/"));
  if(id!=="NUM-001")assert(simplified.includes("Fokus pengamatan"));
  else assert(simplified.includes("Tidak ada rekaman anak atau pengiriman data."));
 }
 const original=getOriginalLesson("NUM-099")!;
 const html=gunzipSync(readFileSync(new URL("../public"+original.path,import.meta.url))).toString("utf8");
 assert.equal(simplifyOriginalGuide(html),html);
});
