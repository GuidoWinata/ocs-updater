"""Exercise the actual Elysia + React Router application through the updater."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.request
from contextlib import contextmanager

run = Path(sys.argv[1]).resolve()
node = run / "node-test"
if node.exists():
    raise SystemExit("node-test already exists; use a fresh build directory")
db = node / "data" / "ocs.sqlite"
updater = run / "tools" / "ocs-updater"
key = run / "keys" / "public.key"
packages = run / "packages"
v1 = "OCS-Initial-v1.0.0.ocs"
v2 = "OCS-Update-v1.1.0.ocs"
failure = "OCS-Update-v1.2.0-FAIL.ocs"
expected_v1 = ["classes", "students", "subjects"]
expected_v2 = ["attendance", "classes", "learning_progress", "students", "subjects"]

def cli(*args, expect_failure=False):
    result = subprocess.run([str(updater), *map(str, args)], timeout=90)
    assert (result.returncode != 0) == expect_failure, args

def install(package, expect_failure=False):
    cli("install", "--root", node, "--package", packages/package, "--public-key", key, "--confirm-stopped", expect_failure=expect_failure)

def snapshot():
    with sqlite3.connect(db) as conn:
        tables = [x[0] for x in conn.execute("select name from sqlite_master where type='table' and name not like 'sqlite_%' order by name")]
        students = conn.execute("select id,name,class_id from students order by id").fetchall()
        schema = conn.execute("pragma user_version").fetchone()[0]
        assert conn.execute("pragma integrity_check").fetchone() == ("ok",)
        assert not conn.execute("pragma foreign_key_check").fetchall()
    return tables, students, schema

def api(base, path, payload=None):
    req = urllib.request.Request(base + path, data=json.dumps(payload).encode() if payload is not None else None,
        headers={"Content-Type": "application/json"} if payload is not None else {})
    with urllib.request.urlopen(req, timeout=3) as response:
        return json.load(response)

@contextmanager
def server(version):
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    base = "http://127.0.0.1:" + str(port)
    with (run / ("server-" + version + ".log")).open("w") as log:
        process = subprocess.Popen([str(node/"releases"/("v"+version)/"ocs-api"), "--serve", str(db)], env={**os.environ, "OCS_PORT": str(port)}, stdout=log, stderr=subprocess.STDOUT)
        try:
            for _ in range(100):
                if process.poll() is not None:
                    raise RuntimeError("Server exited; see server log")
                try:
                    health = api(base, "/api/health")
                    assert health["version"] == version
                    break
                except OSError:
                    time.sleep(.1)
            else:
                raise RuntimeError("Server did not become ready")
            yield base
        finally:
            if process.poll() is None:
                process.terminate()
                try: process.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait()

def browser_check(base, version, required, forbidden=()):
    chrome = shutil.which("google-chrome") or shutil.which("chromium")
    if not chrome:
        print("SKIP headless browser (not installed)", flush=True)
        return
    with tempfile.TemporaryDirectory(prefix="ocs-chrome-") as profile:
        result = subprocess.run([chrome, "--headless", "--disable-gpu", "--no-first-run",
            "--no-default-browser-check", "--disable-background-networking", "--disable-component-update",
            "--disable-dev-shm-usage", "--user-data-dir="+profile, "--virtual-time-budget=5000",
            "--dump-dom", base+"/"], capture_output=True, text=True, timeout=30)
    (run/("browser-"+version+".html")).write_text(result.stdout)
    assert result.returncode == 0, result.stderr[-2000:]
    for text in required:
        assert text in result.stdout, ("Browser missing", text, version)
    for text in forbidden:
        assert text not in result.stdout, ("Unexpected browser content", text, version)
    print("PASS: rendered React UI", version, flush=True)

print("=== Initial install, schema 1 ===", flush=True)
install(v1)
assert snapshot()[0] == expected_v1
with server("1.0.0") as base:
    d = api(base, "/api/dashboard")
    assert d["schema"] == 1 and d["tables"] == expected_v1
    assert len(d["students"]) == 3 and "attendance" not in d and "progress" not in d
    row = api(base, "/api/students", {"name":"Rina Persisten","class_id":2})
    assert row["id"] == 4
    browser_check(base, "1.0.0", ["Dashboard Sekolah", "Rina Persisten", "Database inspector"], ["Simpan absensi","Simpan progress"])
before = snapshot()
assert len(before[1]) == 4
original_hash = hashlib.sha256(db.read_bytes()).hexdigest()
print("PASS: three actual tables, four persisted students", flush=True)

print("=== Failed candidate from schema 1: migration rollback ===", flush=True)
install(failure, expect_failure=True)
assert snapshot() == before
assert hashlib.sha256(db.read_bytes()).hexdigest() == original_hash
assert not (node/"releases"/"v1.2.0").exists()
assert json.loads((node/"system"/"installed.json").read_text())["version"] == "1.0.0"
print("PASS: failed migration restored identical SQLite bytes", flush=True)

print("=== Inspect and update from schema 1 to schema 2 ===", flush=True)
cli("inspect", "--root", node, "--package", packages/v2, "--public-key", key)
install(v2)
after = snapshot()
assert after[0] == expected_v2 and after[1] == before[1] and after[2] == 2
with server("1.1.0") as base:
    d = api(base, "/api/dashboard")
    assert d["tables"] == expected_v2 and d["schema"] == 2 and len(d["students"]) == 4
    assert d["attendance"] == [] and d["progress"] == []
    api(base, "/api/attendance", {"student_id":4, "date":"2026-12-03", "status":"present"})
    api(base, "/api/progress", {"student_id":4, "subject_id":1, "progress":75})
    d = api(base, "/api/dashboard")
    assert d["attendance"][0]["student_name"] == "Rina Persisten"
    assert d["progress"][0]["progress"] == 75
    browser_check(base, "1.1.0", ["Dashboard Pembelajaran", "Rina Persisten", "Simpan absensi", "Simpan progress", "learning_progress", "75%"])
with sqlite3.connect(db) as conn:
    assert conn.execute("select student_id,status from attendance").fetchall() == [(4,"present")]
    assert conn.execute("select student_id,progress from learning_progress").fetchall() == [(4,75)]
assert snapshot()[1] == before[1]
cli("status", "--root", node)
print("PASS: 3 -> 5 real tables, 4 original students unchanged, 2 new features persist", flush=True)
print("All application integration checks passed. Node:", node, flush=True)
