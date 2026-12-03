import { Elysia, t } from "elysia";
import { Database } from "bun:sqlite";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

declare const OCS_BUILD_VERSION: string;
declare const OCS_BUILD_SCHEMA: number;
declare const OCS_BUILD_FAIL_HEALTH: boolean;
const isPackaged = typeof OCS_BUILD_VERSION !== "undefined";
const release = {
  version: isPackaged ? OCS_BUILD_VERSION : "1.1.0",
  schema: isPackaged ? OCS_BUILD_SCHEMA : 2,
  failHealth: isPackaged ? OCS_BUILD_FAIL_HEALTH : false,
};
const releaseDir = isPackaged ? dirname(process.execPath) : resolve(import.meta.dir, "..");
const webDir = isPackaged ? join(releaseDir, "web") : resolve(releaseDir, "../frontend/build/client");
const [command = "--dev", databaseArg] = process.argv.slice(2);
const dbPath = resolve(databaseArg ?? process.env.OCS_DB_PATH ?? join(releaseDir, ".local", "ocs.sqlite"));
const tables = release.schema === 1
  ? ["classes", "students", "subjects"]
  : ["classes", "students", "subjects", "attendance", "learning_progress"];

function openDB(readonly = false) {
  const db = new Database(dbPath, readonly ? { readonly: true } : { create: true });
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;");
  return db;
}
function currentSchema(db: Database) {
  return (db.query("PRAGMA user_version").get() as { user_version: number }).user_version;
}
function migrate() {
  mkdirSync(dirname(dbPath), { recursive: true });
  const db = openDB();
  try {
    db.exec("PRAGMA journal_mode=DELETE");
    db.transaction(() => {
      const current = currentSchema(db);
      if (current > release.schema) throw new Error("Database schema is newer than this application");
      for (let n = current + 1; n <= release.schema; n++) {
        db.exec(readFileSync(join(releaseDir, "migrations", String(n).padStart(4, "0") + ".sql"), "utf8"));
        db.exec("PRAGMA user_version=" + n);
      }
    })();
    console.log("Database schema:", currentSchema(db));
  } finally { db.close(); }
}
function actualTables(db: Database): string[] {
  return (db.query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all() as { name: string }[]).map(row => row.name);
}
function verifyDB(db: Database) {
  if (currentSchema(db) !== release.schema) throw new Error("Database schema mismatch");
  if (JSON.stringify(actualTables(db)) !== JSON.stringify([...tables].sort())) throw new Error("Database table inventory mismatch");
  if ((db.query("PRAGMA integrity_check").get() as { integrity_check: string }).integrity_check !== "ok") throw new Error("SQLite integrity check failed");
  if (db.query("PRAGMA foreign_key_check").all().length) throw new Error("SQLite foreign key check failed");
}
function healthCheck() {
  const db = openDB(true);
  try {
    verifyDB(db);
    if (isPackaged) {
      const html = readFileSync(join(webDir, "index.html"), "utf8");
      if (!html.includes("OCS Demo")) throw new Error("Frontend build invalid");
      const metadata = JSON.parse(readFileSync(join(releaseDir, "release.json"), "utf8"));
      if (metadata.version !== release.version || metadata.schema !== release.schema) throw new Error("Build metadata mismatch");
    }
    if (release.failHealth) throw new Error("Intentional PoC health check failure");
    console.log("Health check passed:", release.version);
  } finally { db.close(); }
}
function serve() {
  if (!existsSync(dbPath)) throw new Error("Database not installed; run --migrate first");
  const db = openDB();
  verifyDB(db);
  const internalToken = process.env.OCS_INTERNAL_TOKEN;
  let stopping = false;
  const app = new Elysia()
    .onRequest(({ request }) => {
      if (internalToken && request.headers.get("x-ocs-internal-token") !== internalToken)
        return new Response("Forbidden", { status: 403 });
    })
    .post("/_ocs_internal/shutdown", ({ set }) => {
      if (!internalToken) { set.status = 404; return { error: "Not found" }; }
      setTimeout(() => { void shutdown(); }, 50);
      return { ok: true };
    })
    .get("/api/health", () => ({ ok: true, version: release.version, schema: currentSchema(db) }))
    .get("/api/dashboard", () => ({
      version: release.version,
      schema: currentSchema(db),
      tables: actualTables(db),
      classes: db.query("SELECT * FROM classes ORDER BY id").all(),
      subjects: db.query("SELECT * FROM subjects ORDER BY id").all(),
      students: db.query("SELECT s.id, s.name, s.class_id, c.name AS class_name FROM students s JOIN classes c ON c.id=s.class_id ORDER BY s.id").all(),
      ...(release.schema >= 2 ? {
        attendance: db.query("SELECT a.id,s.name AS student_name,a.date,a.status FROM attendance a JOIN students s ON s.id=a.student_id ORDER BY a.id DESC").all(),
        progress: db.query("SELECT p.id,s.name AS student_name,u.name AS subject_name,p.progress FROM learning_progress p JOIN students s ON s.id=p.student_id JOIN subjects u ON u.id=p.subject_id ORDER BY p.id DESC").all(),
      } : {}),
    }))
    .get("/api/students", () => db.query("SELECT * FROM students ORDER BY id").all())
    .post("/api/students", ({ body, set }) => {
      const name = body.name.trim();
      if (!name || !db.query("SELECT id FROM classes WHERE id=?").get(body.class_id)) {
        set.status = 400;
        return { error: "Name and valid class are required" };
      }
      const result = db.query("INSERT INTO students(name,class_id) VALUES (?,?)").run(name, body.class_id);
      set.status = 201;
      return { id: Number(result.lastInsertRowid), name, class_id: body.class_id };
    }, { body: t.Object({ name: t.String({ minLength: 1, maxLength: 120 }), class_id: t.Integer({ minimum: 1 }) }) });
  if (release.schema >= 2) {
    app.post("/api/attendance", ({ body, set }) => {
      if (!db.query("SELECT id FROM students WHERE id=?").get(body.student_id) || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
        set.status = 400; return { error: "Invalid student or date" };
      }
      db.query("INSERT INTO attendance(student_id,date,status) VALUES (?,?,?) ON CONFLICT(student_id,date) DO UPDATE SET status=excluded.status").run(body.student_id, body.date, body.status);
      return { ok: true };
    }, { body: t.Object({ student_id: t.Integer(), date: t.String(), status: t.Union([t.Literal("present"), t.Literal("absent")]) }) });
    app.post("/api/progress", ({ body, set }) => {
      if (!db.query("SELECT id FROM students WHERE id=?").get(body.student_id) || !db.query("SELECT id FROM subjects WHERE id=?").get(body.subject_id)) {
        set.status = 400; return { error: "Invalid student or subject" };
      }
      db.query("INSERT INTO learning_progress(student_id,subject_id,progress) VALUES (?,?,?) ON CONFLICT(student_id,subject_id) DO UPDATE SET progress=excluded.progress").run(body.student_id, body.subject_id, body.progress);
      return { ok: true };
    }, { body: t.Object({ student_id: t.Integer(), subject_id: t.Integer(), progress: t.Integer({ minimum: 0, maximum: 100 }) }) });
  }
  app.get("/", ({ set }) => {
    const f = Bun.file(join(webDir, "index.html"));
    if (!existsSync(f.name!)) { set.status = 503; return "Frontend not built. Run frontend dev server or build."; }
    return f;
  }).get("/*", async ({ request, set }) => {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) { set.status = 404; return { error: "Not found" }; }
    let relative: string;
    try { relative = decodeURIComponent(url.pathname).slice(1); }
    catch { set.status = 400; return "Invalid path"; }
    if (!relative.split("/").every(s => /^[A-Za-z0-9_][A-Za-z0-9._-]*$/.test(s))) {
      set.status = 404; return "Not found";
    }
    const file = Bun.file(join(webDir, relative));
    if (await file.exists()) return file;
    set.status = 404; return "Not found";
  });
  const port = Number(process.env.OCS_PORT ?? 8080);
  app.listen({ hostname: "127.0.0.1", port });
  console.log("OCS v" + release.version + " on http://127.0.0.1:" + port);
  const shutdown = async () => {
    if (stopping) return;
    stopping = true;
    try {
      await app.stop();
      db.close();
      process.exit(0);
    } catch (error) {
      console.error("Shutdown failed", error);
      process.exit(1);
    }
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  // The launcher owns this child process and keeps its stdin pipe open.
  // An unexpected parent exit closes the pipe and requests shutdown.
  if (internalToken) {
    process.stdin.on("end", shutdown);
    process.stdin.resume();
  }
}
try {
  if (isPackaged && !databaseArg) throw new Error("Provide an absolute database path");
  if (command === "--migrate") migrate();
  else if (command === "--health-check") healthCheck();
  else if (command === "--serve") serve();
  else if (command === "--dev" && !isPackaged) { migrate(); serve(); }
  else throw new Error("Unsupported command: " + command);
} catch (error) {
  console.error(error);
  process.exit(1);
}
