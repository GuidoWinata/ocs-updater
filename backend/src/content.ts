import { randomBytes } from "node:crypto";
import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { join, resolve, toNamespacedPath } from "node:path";
import {
  contentDays, portablePath, type ActiveRelease, type Catalog, type ContentFile,
  type LocalContent, type Manifest, type ReleaseRef,
} from "../../shared/content-release";

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const validUuid = (value: unknown) => typeof value === "string" && value.length === 36 && uuid.test(value);
const invalid = () => new Error("Invalid installed learning content");
const integer = (value: unknown, min = 1) => typeof value === "number" && Number.isSafeInteger(value) && value >= min;
const strings = (...values: unknown[]) => values.every(value => typeof value === "string");
const sameRef = (a: ReleaseRef, b: ReleaseRef) => a.version === b.version && a.generation === b.generation;
const validRef = (ref: ReleaseRef) => integer(ref?.version) && validUuid(ref?.generation);

// Check every managed component, including the release root. realpath also catches
// Windows junctions and other aliases that the runtime resolves transparently.
export function checkedPath(root: string, segments: string[], file: boolean) {
  let path = root;
  const normalize = (value: string) => process.platform === "win32" ? toNamespacedPath(value).toLowerCase() : value;
  for (const [index, segment] of ["", ...segments].entries()) {
    path = join(path, segment);
    const info = lstatSync(path);
    const finalFile = file && index === segments.length;
    if (info.isSymbolicLink() || (finalFile ? !info.isFile() : !info.isDirectory()) ||
        normalize(realpathSync(path)) !== normalize(resolve(path))) throw invalid();
  }
  return path;
}

function json(root: string, segments: string[], expected?: ContentFile) {
  const path = checkedPath(root, segments, true);
  const size = lstatSync(path).size;
  if (size > 64 * 1024 * 1024 || (expected && size !== expected.size)) throw invalid();
  return JSON.parse(readFileSync(path, "utf8")) as unknown;
}

export function parseManifest(value: unknown): Manifest {
  const manifest = value as Manifest;
  if (manifest?.schema_version !== 1 || !integer(manifest.version) ||
      !validUuid(manifest.release_id) ||
      (manifest.version === 1 ? manifest.previous_release_id !== null :
        !validUuid(manifest.previous_release_id)) ||
      typeof manifest.published_at !== "string" ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(manifest.published_at) ||
      !Number.isFinite(Date.parse(manifest.published_at)) || new Date(manifest.published_at).toISOString() !== manifest.published_at ||
      !Array.isArray(manifest.files)) throw invalid();
  const files = new Set<string>();
  const directories = new Map<string, string>();
  const sizes = new Map<string, number>();
  for (const file of manifest.files) {
    if (typeof file?.path !== "string" || !portablePath(file.path) ||
        typeof file.sha256 !== "string" || file.sha256.length !== 64 || !/^[a-f0-9]{64}$/.test(file.sha256) ||
        file.object_key !== "content/objects/sha256/" + file.sha256 || !integer(file.size, 0)) throw invalid();
    const path = file.path.toLowerCase();
    if (path === "manifest.json" || files.has(path) || directories.has(path)) throw invalid();
    const parts = file.path.split("/");
    parts.pop();
    while (parts.length) {
      const dir = parts.join("/");
      const key = dir.toLowerCase();
      if (key === "manifest.json" || files.has(key) || (directories.has(key) && directories.get(key) !== dir)) throw invalid();
      directories.set(key, dir);
      parts.pop();
    }
    if (sizes.has(file.sha256) && sizes.get(file.sha256) !== file.size) throw invalid();
    sizes.set(file.sha256, file.size);
    files.add(path);
  }
  return manifest;
}

function index<T extends { id: number }>(rows: T[], validate: (row: T) => boolean) {
  if (!Array.isArray(rows)) throw invalid();
  const indexed = new Map<number, T>();
  for (const row of rows) {
    if (!integer(row?.id) || indexed.has(row.id) || !validate(row)) throw invalid();
    indexed.set(row.id, row);
  }
  return indexed;
}

export function validateSnapshots(catalog: Catalog, files: Map<string, ContentFile>) {
  const { materials, schedules } = catalog;
  if (materials?.schema_version !== 1 || schedules?.schema_version !== 1) throw invalid();
  const grade = (g: Catalog["materials"]["grades"][number]) => strings(g.name) && integer(g.sort_order, Number.MIN_SAFE_INTEGER);
  const grades = index(materials.grades, grade);
  const scheduleGrades = index(schedules.grades, grade);
  for (const [id, item] of scheduleGrades) {
    const existing = grades.get(id);
    if (existing && (existing.name !== item.name || existing.sort_order !== item.sort_order)) throw invalid();
  }
  const subjects = index(materials.subjects, s => strings(s.name, s.code, s.color));
  const entries = index(materials.materials, m =>
    grades.has(m.grade_id) && subjects.has(m.subject_id) && strings(m.title, m.summary) &&
    m.lesson === `materials/${m.id}/lesson.html` && files.has(m.lesson) &&
    (m.quiz === null || (m.quiz === `materials/${m.id}/quiz.html` && files.has(m.quiz))) &&
    Array.isArray(m.assets) && new Set(m.assets).size === m.assets.length &&
    m.assets.every(path => typeof path === "string" && /^(assets|images|videos|audio|documents)\//.test(path) && files.has(path)));
  const assignmentIds = new Set<number>();
  const gradeWeeks = new Set<string>();
  index(schedules.weeks, week => {
    const key = `${week.grade_id}:${week.week_number}`;
    if (!scheduleGrades.has(week.grade_id) || !integer(week.week_number) || gradeWeeks.has(key)) return false;
    gradeWeeks.add(key);
    index(week.items, item => {
      if (assignmentIds.has(item.id) || !contentDays.includes(item.day_of_week) ||
          !entries.has(item.material_id) || !integer(item.sort_order, Number.MIN_SAFE_INTEGER) || !strings(item.notes)) return false;
      assignmentIds.add(item.id);
      return true;
    });
    return true;
  });
}

type Installed = { catalog: Catalog; files: Map<string, ContentFile>; root: string };
export function loadRelease(content: string, ref: ReleaseRef, staged = false): Installed {
  if (!validRef(ref)) throw invalid();
  const directory = `v${ref.version}-${ref.generation}`;
  const root = checkedPath(content, staged ? ["staging", directory, "tree"] : ["releases", directory], false);
  const manifest = parseManifest(json(root, ["manifest.json"]));
  if (manifest.version !== ref.version) throw invalid();
  const files = new Map(manifest.files.map(file => [file.path, file]));
  function snapshot<T>(path: string): T {
    const entry = files.get(path);
    if (!entry) throw invalid();
    return json(root, path.split("/"), entry) as T;
  }
  const catalog: Catalog = {
    release: ref, materials: snapshot("data/materials.json"), schedules: snapshot("data/schedules.json"),
  };
  validateSnapshots(catalog, files);
  return { root, files, catalog };
}

const expired = (cause: unknown) => (cause as NodeJS.ErrnoException)?.code === "ENOENT";

export function createContentService(content: string) {
  let installed: Installed | undefined;
  const leases = new Map<string, { release: Installed; paths: Set<string>; touched: number }>();
  let port = 0;
  function catalog(): LocalContent {
    try {
      let active: ActiveRelease;
      try { active = json(content, ["active.json"]) as ActiveRelease; }
      catch (error) { if (expired(error)) return { status: "missing" }; throw error; }
      if (!validRef(active?.current)) throw invalid();
      if (!installed || !sameRef(installed.catalog.release, active.current)) {
        installed = loadRelease(content, active.current);
      }
      return { status: "ready", catalog: installed.catalog };
    } catch { return { status: "damaged" }; }
  }

  function player(ref: ReleaseRef, id: number, kind: "lesson" | "quiz") {
    if (!port || !integer(id) || !validRef(ref)) throw invalid();
    const release = installed && sameRef(installed.catalog.release, ref) ? installed : loadRelease(content, ref);
    const material = release.catalog.materials.materials.find(entry => entry.id === id);
    const document = material?.[kind];
    if (!document) throw invalid();
    const entry = release.files.get(document)!;
    if (lstatSync(checkedPath(release.root, document.split("/"), true)).size !== entry.size) throw invalid();
    const now = Date.now();
    for (const [key, lease] of leases) if (now - lease.touched > 12 * 60 * 60 * 1000) leases.delete(key);
    if (leases.size >= 128) throw invalid();
    const key = randomBytes(32).toString("hex");
    leases.set(key, { release, paths: new Set([material.lesson, ...(material.quiz ? [material.quiz] : []), ...material.assets]), touched: now });
    return { url: `http://127.0.0.1:${port}/${key}/${document}`, lease: key };
  }

  function render(request: Request) {
    const url = new URL(request.url);
    const [key, ...parts] = url.pathname.slice(1).split("/");
    const path = parts.join("/");
    const lease = leases.get(key);
    if (!lease || url.host !== `127.0.0.1:${port}` || !lease.paths.has(path) ||
        !["GET", "HEAD"].includes(request.method)) return new Response(null, { status: 404 });
    try {
      const entry = lease.release.files.get(path)!;
      const filename = checkedPath(lease.release.root, parts, true);
      if (lstatSync(filename).size !== entry.size) throw invalid();
      lease.touched = Date.now();
      return mediaResponse(request, Bun.file(filename), entry.size, `${url.origin}/${key}/`);
    } catch { return new Response(null, { status: 404 }); }
  }

  return {
    catalog, player, render,
    setPort: (value: number) => { port = value; },
    close: (key: string) => { leases.delete(key); },
    validate: (ref: ReleaseRef, staged: boolean) => { loadRelease(content, ref, staged); },
  };
}

function mediaResponse(request: Request, file: Bun.BunFile, size: number, source: string) {
  const headers = new Headers({
    "Content-Type": file.type || "application/octet-stream",
    "Content-Security-Policy": `sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline' ${source}; style-src 'unsafe-inline' ${source} data:; img-src ${source} data: blob:; media-src ${source} data: blob:; font-src ${source} data:; connect-src ${source}; object-src 'none'; base-uri 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'none'`,
    "Access-Control-Allow-Origin": "null",
    "X-Content-Type-Options": "nosniff",
    "X-DNS-Prefetch-Control": "off",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), display-capture=()",
    "Cache-Control": "no-store",
    "Accept-Ranges": "bytes",
  });
  const range = request.headers.get("range");
  let start = 0;
  let end = size;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match && (match[1] || match[2])) {
      start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
      end = match[1] && match[2] ? Math.min(size, Number(match[2]) + 1) : size;
    }
    if (!match || (!match[1] && !match[2]) || !Number.isSafeInteger(start) || start >= end) {
      headers.set("Content-Range", `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end - 1}/${size}`);
  }
  headers.set("Content-Length", String(end - start));
  return new Response(request.method === "HEAD" ? null : range ? file.slice(start, end) : file,
    { status: range ? 206 : 200, headers });
}
