import { test } from "node:test";
import assert from "node:assert/strict";
import fixture from "../../tests/fixtures/content-release.json";
import { loadInstalledContent } from "../app/services/portal-learning-api";
import { mapPortalSnapshot } from "../app/services/portal-learning-mapper";
import { createLearningService, readAgenda, sessionHref } from "../app/services/learning-service";

const release = { version: 1, generation: fixture.manifest.release_id };
const catalog = {
  release,
  materials: JSON.parse(fixture.contents["data/materials.json"]),
  schedules: JSON.parse(fixture.contents["data/schedules.json"]),
};
test("installed catalog preserves IDs, relationships, weekday ordering, and filters", () => {
  const service = createLearningService({ source: "portal", ...mapPortalSnapshot(catalog) });
  assert.deepEqual(service.grades(), ["Prasekolah", "Kelas 1"]);
  assert.deepEqual(service.availableWeeks("Kelas 1"), [42]);
  assert.deepEqual(service.getMaterial("portal-41")?.contentRelease, release);
  assert.equal(service.getMaterial("portal-41")?.summary, "Ringkasan asli");
  assert.equal(service.getMaterial("portal-41")?.hasQuizHtml, true);
  const selection = readAgenda(new URLSearchParams("grade=Kelas+1&week=42&day=1"), "Kelas 1", service.grades(), service.maxWeek);
  const agenda = service.getAgendaDay(selection)!;
  assert.deepEqual(agenda.sessions.map(s => s.id), ["portal-schedule-1", "portal-schedule-3"]);
  assert.equal(agenda.sessions[1].observation, "Catatan admin");
  assert.equal(agenda.sessions[1].time, undefined);
  assert.equal(service.getMaterial("portal-41")?.duration, undefined);
  assert(sessionHref(agenda.sessions[0]).includes("slot=1"));
  assert.equal(service.catalog({ q: "ringkasan", grade: "Kelas 1", subject: "Matematika", kind: "all", page: 1 }).total, 1);
  assert.equal(service.catalog({ q: "", grade: "Prasekolah", subject: "all", kind: "all", page: 1 }).total, 0);
});

test("learning uses the authenticated loopback catalog and surfaces missing content", async () => {
  const priorFetch = globalThis.fetch;
  const priorWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const fetchMock = async (url: RequestInfo | URL, options?: RequestInit) => {
    assert.equal(String(url), "http://127.0.0.1:8090/api/learning/content");
    assert.equal(options?.method, "GET");
    assert.equal(new Headers(options?.headers).get("X-OCS-Internal-Token"), "test-sidecar-token");
    return Response.json({ status: "missing" });
  };
  globalThis.fetch = fetchMock as typeof fetch;
  Object.defineProperty(globalThis, "window", { configurable: true, value: { __TAURI_INTERNALS__: {
    invoke: async (command: string) => {
      assert.equal(command, "backend_status");
      return { ready: true, base_url: "http://127.0.0.1:8090", internal_token: "test-sidecar-token" };
    },
  } } });
  try {
    assert.deepEqual(await loadInstalledContent(), { status: "missing" });
  } finally {
    globalThis.fetch = priorFetch;
    if (priorWindow) Object.defineProperty(globalThis, "window", priorWindow);
    else Reflect.deleteProperty(globalThis, "window");
  }
});
