import { Database } from "bun:sqlite";
import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";

type Release = { version: string; schema: number; failHealth: boolean };
const releaseDir = dirname(process.execPath);
const release: Release = JSON.parse(readFileSync(join(releaseDir, "release.json"), "utf8"));
const [command, dbPath] = process.argv.slice(2);

if (!dbPath) {
  console.error("Usage: ocs-api --migrate|--health-check|--seed|--students|--serve DATABASE_PATH");
  process.exit(1);
}

function schemaVersion(db: Database): number {
  return (db.query("PRAGMA user_version").get() as { user_version: number }).user_version;
}

try {
  if (command === "--migrate") {
    const db = new Database(dbPath, { create: true });
    try {
      db.exec("PRAGMA journal_mode=DELETE");
      db.transaction(() => {
        const current = schemaVersion(db);
        if (current > release.schema) throw new Error("Database schema is newer than candidate");
        for (let next = current + 1; next <= release.schema; next++) {
          const sql = readFileSync(join(releaseDir, "migrations", String(next).padStart(4, "0") + ".sql"), "utf8");
          db.exec(sql);
          db.exec("PRAGMA user_version=" + next);
        }
      })();
      console.log("Database migrated to schema", schemaVersion(db));
    } finally { db.close(); }
  } else if (command === "--health-check") {
    const db = new Database(dbPath, { readonly: true });
    try {
      const result = db.query("PRAGMA integrity_check").get() as { integrity_check: string };
      if (result.integrity_check !== "ok") throw new Error("SQLite integrity check failed");
      if (schemaVersion(db) !== release.schema) throw new Error("Schema version mismatch");
      db.query("SELECT id, name FROM students LIMIT 1").all();
      readFileSync(join(releaseDir, "web", "index.html"));
      if (release.failHealth) throw new Error("Intentional PoC health-check failure");
      console.log("Health check passed:", release.version);
    } finally { db.close(); }
  } else if (command === "--seed") {
    const db = new Database(dbPath);
    try {
      db.transaction(() => {
        for (const [id, name] of [[1, "Budi Demo"], [2, "Siti Demo"], [3, "Andi Demo"]] as const) {
          db.query("INSERT INTO students (id, name) VALUES (?, ?) ON CONFLICT(id) DO NOTHING").run(id, name);
        }
      })();
    } finally { db.close(); }
  } else if (command === "--students") {
    const db = new Database(dbPath, { readonly: true });
    try { console.log(JSON.stringify(db.query("SELECT * FROM students ORDER BY id").all())); }
    finally { db.close(); }
  } else if (command === "--serve") {
    const server = Bun.serve({
      hostname: "127.0.0.1",
      port: 8080,
      fetch(request) {
        const url = new URL(request.url);
        if (url.pathname === "/api/health") return Response.json({ ok: true, ...release });
        if (url.pathname === "/api/students") {
          const db = new Database(dbPath, { readonly: true });
          try { return Response.json(db.query("SELECT * FROM students ORDER BY id").all()); }
          finally { db.close(); }
        }
        return new Response(Bun.file(join(releaseDir, "web", "index.html")), { headers: { "Content-Type": "text/html; charset=utf-8" } });
      },
    });
    console.log("OCS Demo listening at", server.url.href, "- stop before installing an update");
  } else {
    throw new Error("Unknown command: " + command);
  }
} catch (error) {
  console.error(error);
  process.exit(1);
}
