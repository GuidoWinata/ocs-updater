import { Elysia, t } from "elysia";
import { Database } from "bun:sqlite";
import { timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { checkedPath, createContentService } from "./content";

declare const OCS_BUILD_VERSION: string;
declare const OCS_BUILD_SCHEMA: number;
declare const OCS_BUILD_FAIL_HEALTH: boolean;

const isPackaged = typeof OCS_BUILD_VERSION !== "undefined";
const release = {
  version: isPackaged ? OCS_BUILD_VERSION : (process.env.OCS_VERSION ?? "1.0.0"),
  schema: isPackaged ? OCS_BUILD_SCHEMA : Number(process.env.OCS_SCHEMA ?? "2"),
  failHealth: isPackaged ? OCS_BUILD_FAIL_HEALTH : false,
};

interface CliOptions {
  command: string;
  dbPath?: string;
  dataDir?: string;
  migrationsDir?: string;
  contentDir?: string;
}

function parseArgs(argv: string[]): CliOptions {
  const opts: CliOptions = { command: "--dev" };
  let commandSet = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--data-dir" && i + 1 < argv.length) {
      opts.dataDir = argv[++i];
    } else if (arg === "--migrations-dir" && i + 1 < argv.length) {
      opts.migrationsDir = argv[++i];
    } else if (arg === "--content-dir" && i + 1 < argv.length) {
      opts.contentDir = argv[++i];
    } else if (arg === "--db" && i + 1 < argv.length) {
      opts.dbPath = argv[++i];
    } else if (arg.startsWith("--")) {
      if (!commandSet) {
        opts.command = arg;
        commandSet = true;
      } else {
        throw new Error("Unexpected flag: " + arg);
      }
    } else if (!opts.dbPath) {
      opts.dbPath = arg;
    } else {
      throw new Error("Unexpected argument: " + arg);
    }
  }
  return opts;
}

const cli = parseArgs(process.argv.slice(2));
const execBaseDir = isPackaged ? dirname(process.execPath) : resolve(import.meta.dir, "..");

function resolveMigrationsDir(): string {
  const explicit = cli.migrationsDir ?? process.env.OCS_MIGRATIONS_DIR;
  if (explicit) return resolve(explicit);
  const candidates = [
    join(execBaseDir, "migrations"),
    join(execBaseDir, "resources", "migrations"),
    resolve(execBaseDir, "..", "migrations"),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  return join(execBaseDir, "migrations");
}

const dataDir = cli.dataDir ?? process.env.OCS_DATA_DIR
  ? resolve((cli.dataDir ?? process.env.OCS_DATA_DIR)!)
  : join(execBaseDir, ".local");
const migrationsDir = resolveMigrationsDir();
const contentDir = resolve(cli.contentDir ?? process.env.OCS_CONTENT_DIR ?? join(dataDir, "content"));
const dbPath = resolve(cli.dbPath ?? process.env.OCS_DB_PATH ?? join(dataDir, "database", "ocs.sqlite"));
const webDir = isPackaged ? join(execBaseDir, "web") : resolve(execBaseDir, "../frontend/build/client");
const isSidecarMode = Boolean(process.env.OCS_INTERNAL_TOKEN || process.env.OCS_DATA_DIR || cli.dataDir);

const tables = release.schema === 1
  ? ["classes", "students", "subjects"]
  : ["classes", "students", "subjects", "attendance", "learning_progress"];

function openDB(readonly = false): Database {
  const db = new Database(dbPath, readonly ? { readonly: true } : { create: true });
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;");
  return db;
}

function currentSchema(db: Database): number {
  return (db.query("PRAGMA user_version").get() as { user_version: number }).user_version;
}

export function migrate(): number {
  mkdirSync(dirname(dbPath), { recursive: true });
  const db = openDB();
  try {
    db.exec("PRAGMA journal_mode=WAL");
    db.transaction(() => {
      const current = currentSchema(db);
      if (current > release.schema) {
        throw new Error("Database schema is newer than this application");
      }
      for (let n = current + 1; n <= release.schema; n++) {
        const sqlPath = join(migrationsDir, String(n).padStart(4, "0") + ".sql");
        if (!existsSync(sqlPath)) {
          throw new Error(`Missing migration file: ${sqlPath}`);
        }
        db.exec(readFileSync(sqlPath, "utf8"));
        db.exec("PRAGMA user_version=" + n);
      }
    })();
    db.exec("PRAGMA wal_checkpoint(TRUNCATE)");
    const finalSchema = currentSchema(db);
    console.log("Database schema:", finalSchema);
    return finalSchema;
  } finally {
    db.close();
  }
}

function actualTables(db: Database): string[] {
  return (
    db.query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all() as {
      name: string;
    }[]
  ).map((row) => row.name);
}

function verifyDB(db: Database) {
  if (currentSchema(db) !== release.schema) {
    throw new Error(`Database schema mismatch: expected ${release.schema}, found ${currentSchema(db)}`);
  }
  if (JSON.stringify(actualTables(db)) !== JSON.stringify([...tables].sort())) {
    throw new Error("Database table inventory mismatch");
  }
  const integrity = db.query("PRAGMA integrity_check").get() as { integrity_check: string };
  if (integrity.integrity_check !== "ok") {
    throw new Error("SQLite integrity check failed");
  }
  if (db.query("PRAGMA foreign_key_check").all().length) {
    throw new Error("SQLite foreign key check failed");
  }
}

function healthCheck() {
  if (!existsSync(dbPath)) {
    throw new Error("Database not found for health check: " + dbPath);
  }
  const db = openDB(true);
  try {
    verifyDB(db);
    if (isPackaged && !isSidecarMode && existsSync(join(webDir, "index.html"))) {
      const html = readFileSync(join(webDir, "index.html"), "utf8");
      if (!html.includes("OCS")) throw new Error("Frontend build invalid");
    }
    if (release.failHealth) {
      throw new Error("Intentional PoC health check failure");
    }
    console.log("Health check passed:", release.version);
  } finally {
    db.close();
  }
}

function constantTimeTokenEquals(a: string | null, b: string): boolean {
  if (!a) return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  return (
    origin === "tauri://localhost" ||
    origin === "http://tauri.localhost" ||
    origin === "https://tauri.localhost" ||
    /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
  );
}

function corsHeaders(origin: string | null): Record<string, string> {
  if (!isAllowedOrigin(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin!,
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-OCS-Internal-Token",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin",
  };
}

interface ContentItem {
  category: string;
  name: string;
  relativePath: string;
  size: number;
}

function listContentItems(): { contentVersion: string; items: ContentItem[] } {
  let contentVersion = "2026.12.01";
  try {
    const manifestFile = checkedPath(contentDir, ["manifest.json"], true);
    const parsed = JSON.parse(readFileSync(manifestFile, "utf8")) as { content_version?: string };
    if (parsed.content_version) contentVersion = parsed.content_version;
  } catch {
    // Ignore malformed optional content manifest.
  }
  const categories = ["videos", "images", "audio", "documents"];
  const items: ContentItem[] = [];
  for (const category of categories) {
    const stack: string[] = [];
    try { stack.push(checkedPath(contentDir, [category], false)); }
    catch { continue; }
    while (stack.length > 0) {
      const current = stack.pop()!;
      for (const entry of readdirSync(current, { withFileTypes: true })) {
        const full = join(current, entry.name);
        if (entry.isDirectory()) {
          stack.push(full);
        } else if (entry.isFile()) {
          const st = statSync(full);
          const rel = relative(contentDir, full).split(sep).join("/");
          items.push({ category, name: entry.name, relativePath: rel, size: st.size });
        }
      }
    }
  }
  items.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  return { contentVersion, items };
}

function safeResolveContentFile(relPath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(relPath).replace(/^\/+/, "");
  } catch {
    return null;
  }
  if (!decoded || decoded.includes("\0")) return null;
  const segments = decoded.split("/");
  if (segments.length < 2 || !["videos", "images", "audio", "documents"].includes(segments[0])) return null;
  if (!segments.every((s) => /^[A-Za-z0-9_][A-Za-z0-9 ._-]*$/.test(s) && !s.endsWith("."))) {
    return null;
  }
  try { return checkedPath(contentDir, segments, true); }
  catch { return null; }
}

export function serve() {
  if (!existsSync(dbPath)) {
    throw new Error("Database not installed; run --migrate first");
  }
  mkdirSync(contentDir, { recursive: true });
  const db = openDB();
  db.exec("PRAGMA journal_mode=WAL");
  verifyDB(db);

  const internalToken = process.env.OCS_INTERNAL_TOKEN;
  const content = createContentService(contentDir);
  const renderer = internalToken ? Bun.serve({
    hostname: "127.0.0.1", port: 0, fetch: content.render,
  }) : undefined;
  if (renderer) content.setPort(renderer.port!);
  const releaseRef = t.Object({ version: t.Integer({ minimum: 1 }), generation: t.String() });
  let stopping = false;

  const app = new Elysia()
    .onRequest(({ request, set }) => {
      const origin = request.headers.get("origin");
      const cors = corsHeaders(origin);
      for (const [k, v] of Object.entries(cors)) {
        set.headers[k] = v;
      }
      if (request.method === "OPTIONS") {
        if (!isAllowedOrigin(origin)) {
          return new Response("Forbidden", { status: 403 });
        }
        return new Response(null, { status: 204, headers: cors });
      }
      if (internalToken && !constantTimeTokenEquals(request.headers.get("x-ocs-internal-token"), internalToken)) {
        return new Response("Forbidden", { status: 403, headers: cors });
      }
    })
    .post("/_ocs_internal/shutdown", ({ set }) => {
      if (!internalToken) {
        set.status = 404;
        return { error: "Not found" };
      }
      setTimeout(() => {
        void shutdown();
      }, 50);
      return { ok: true };
    })
    .post("/_ocs_internal/checkpoint", ({ set }) => {
      if (!internalToken) {
        set.status = 404;
        return { error: "Not found" };
      }
      db.exec("PRAGMA wal_checkpoint(TRUNCATE)");
      return { ok: true };
    })
    .get("/api/health", () => ({
      ok: true,
      version: release.version,
      schema: currentSchema(db),
      dbPath,
    }))
    .get("/api/dashboard", () => ({
      version: release.version,
      schema: currentSchema(db),
      tables: actualTables(db),
      classes: db.query("SELECT * FROM classes ORDER BY id").all(),
      subjects: db.query("SELECT * FROM subjects ORDER BY id").all(),
      students: db
        .query(
          "SELECT s.id, s.name, s.class_id, c.name AS class_name FROM students s JOIN classes c ON c.id=s.class_id ORDER BY s.id",
        )
        .all(),
      ...(release.schema >= 2
        ? {
            attendance: db
              .query(
                "SELECT a.id,s.name AS student_name,a.date,a.status FROM attendance a JOIN students s ON s.id=a.student_id ORDER BY a.id DESC",
              )
              .all(),
            progress: db
              .query(
                "SELECT p.id,s.name AS student_name,u.name AS subject_name,p.progress FROM learning_progress p JOIN students s ON s.id=p.student_id JOIN subjects u ON u.id=p.subject_id ORDER BY p.id DESC",
              )
              .all(),
          }
        : {}),
    }))
    .get("/api/students", () => db.query("SELECT * FROM students ORDER BY id").all())
    .post(
      "/api/students",
      ({ body, set }) => {
        const name = body.name.trim();
        if (!name || !db.query("SELECT id FROM classes WHERE id=?").get(body.class_id)) {
          set.status = 400;
          return { error: "Name and valid class are required" };
        }
        const result = db.query("INSERT INTO students(name,class_id) VALUES (?,?)").run(name, body.class_id);
        set.status = 201;
        return { id: Number(result.lastInsertRowid), name, class_id: body.class_id };
      },
      { body: t.Object({ name: t.String({ minLength: 1, maxLength: 120 }), class_id: t.Integer({ minimum: 1 }) }) },
    )
    .get("/api/learning/content", ({ set }) => {
      set.headers["Cache-Control"] = "no-store";
      return content.catalog();
    })
    .post("/_ocs_internal/content/validate", ({ body, set }) => {
      if (!internalToken) { set.status = 404; return; }
      try { content.validate(body.release, body.staged); return { ok: true }; }
      catch { set.status = 422; return { ok: false }; }
    }, { body: t.Object({ release: releaseRef, staged: t.Boolean() }) })
    .post("/_ocs_internal/content/player", ({ body, set }) => {
      if (!internalToken) { set.status = 404; return; }
      try { return content.player(body.release, body.id, body.kind); }
      catch { set.status = 404; return; }
    }, { body: t.Object({ release: releaseRef, id: t.Integer(), kind: t.Union([t.Literal("lesson"), t.Literal("quiz")]) }) })
    .post("/_ocs_internal/content/close", ({ body, set }) => {
      if (!internalToken) { set.status = 404; return; }
      content.close(body.lease);
      return { ok: true };
    }, { body: t.Object({ lease: t.String() }) })
    .get("/api/content", () => listContentItems())
    .get("/api/content/file/*", async ({ params, set }) => {
      const wildcard = (params as Record<string, string>)["*"] ?? "";
      const filePath = safeResolveContentFile(wildcard);
      if (!filePath) {
        set.status = 400;
        return { error: "Invalid content path" };
      }
      const file = Bun.file(filePath);
      if (!(await file.exists())) {
        set.status = 404;
        return { error: "Content file not found" };
      }
      return file;
    });

  if (release.schema >= 2) {
    app.post(
      "/api/attendance",
      ({ body, set }) => {
        if (!db.query("SELECT id FROM students WHERE id=?").get(body.student_id) || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
          set.status = 400;
          return { error: "Invalid student or date" };
        }
        db.query(
          "INSERT INTO attendance(student_id,date,status) VALUES (?,?,?) ON CONFLICT(student_id,date) DO UPDATE SET status=excluded.status",
        ).run(body.student_id, body.date, body.status);
        return { ok: true };
      },
      {
        body: t.Object({
          student_id: t.Integer(),
          date: t.String(),
          status: t.Union([t.Literal("present"), t.Literal("absent")]),
        }),
      },
    );

    app.post(
      "/api/progress",
      ({ body, set }) => {
        if (
          !db.query("SELECT id FROM students WHERE id=?").get(body.student_id) ||
          !db.query("SELECT id FROM subjects WHERE id=?").get(body.subject_id)
        ) {
          set.status = 400;
          return { error: "Invalid student or subject" };
        }
        db.query(
          "INSERT INTO learning_progress(student_id,subject_id,progress) VALUES (?,?,?) ON CONFLICT(student_id,subject_id) DO UPDATE SET progress=excluded.progress",
        ).run(body.student_id, body.subject_id, body.progress);
        return { ok: true };
      },
      {
        body: t.Object({
          student_id: t.Integer(),
          subject_id: t.Integer(),
          progress: t.Integer({ minimum: 0, maximum: 100 }),
        }),
      },
    );
  }

  app
    .get("/", ({ set }) => {
      const f = Bun.file(join(webDir, "index.html"));
      if (!existsSync(f.name!)) {
        set.status = 503;
        return "Frontend not built. Use Tauri desktop or build frontend.";
      }
      return f;
    })
    .get("/*", async ({ request, set }) => {
      const url = new URL(request.url);
      if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_ocs_internal/")) {
        set.status = 404;
        return { error: "Not found" };
      }
      let relativePath: string;
      try {
        relativePath = decodeURIComponent(url.pathname).slice(1);
      } catch {
        set.status = 400;
        return "Invalid path";
      }
      if (!relativePath.split("/").every((s) => /^[A-Za-z0-9_][A-Za-z0-9._-]*$/.test(s))) {
        set.status = 404;
        return "Not found";
      }
      const file = Bun.file(join(webDir, relativePath));
      if (await file.exists()) return file;
      set.status = 404;
      return "Not found";
    });

  const port = Number(process.env.OCS_PORT ?? 8080);
  app.listen({ hostname: "127.0.0.1", port });
  console.log("OCS v" + release.version + " on http://127.0.0.1:" + port);

  const shutdown = async () => {
    if (stopping) return;
    stopping = true;
    try {
      await app.stop();
      renderer?.stop(true);
      try {
        db.exec("PRAGMA wal_checkpoint(TRUNCATE)");
      } catch {
        // Ignore checkpoint error during shutdown
      }
      db.close();
      process.exit(0);
    } catch (error) {
      console.error("Shutdown failed", error);
      process.exit(1);
    }
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  if (internalToken) {
    process.stdin.on("end", shutdown);
    process.stdin.resume();
  }
  return app;
}

if (import.meta.main) {
  try {
    if (isPackaged && !dbPath) throw new Error("Provide a valid database path");
    if (cli.command === "--migrate") {
      migrate();
    } else if (cli.command === "--health-check") {
      healthCheck();
    } else if (cli.command === "--serve") {
      serve();
    } else if (cli.command === "--students") {
      const db = openDB(true);
      try {
        console.log(JSON.stringify(db.query("SELECT id, name, class_id FROM students ORDER BY id").all()));
      } finally {
        db.close();
      }
    } else if (cli.command === "--dev" && !isPackaged) {
      migrate();
      serve();
    } else {
      throw new Error("Unsupported command: " + cli.command);
    }
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}
