#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
run="${1:-}"
if [[ -z "$run" ]]; then run="$(bash demo/prepare.sh linux)"; fi
run="$(realpath "$run")"
u="$run/tools/ocs-updater"
pub="$run/keys/public.key"
node="$run/node"
db="$node/data/ocs.sqlite"
[[ ! -e "$node" ]] || { echo "Test node already exists; use a new demo run" >&2; exit 1; }
expect_failure() {
  if "$@"; then echo "Expected rejection, got success" >&2; exit 1; fi
}
install() { "$u" install --root "$node" --public-key "$pub" --package "$1" --confirm-stopped; }
assert_state() {
  local expected="$1" schema="$2"
  python3 - "$node" "$expected" "$schema" <<'PY'
import json, pathlib, sqlite3, sys
root, version, schema = pathlib.Path(sys.argv[1]), sys.argv[2], int(sys.argv[3])
state = json.loads((root/'system/installed.json').read_text())
assert state['version'] == version, state
assert state['schema_version'] == schema, state
assert not (root/'system/update-state.json').exists(), "journal not cleared"
with sqlite3.connect(root/'data/ocs.sqlite') as db:
    assert db.execute("pragma integrity_check").fetchone() == ("ok",)
    assert db.execute("pragma user_version").fetchone() == (schema,)
    assert db.execute("select id,name from students order by id").fetchall() == [(1,"Budi Demo"),(2,"Siti Demo"),(3,"Andi Demo")]
    cols = [row[1] for row in db.execute("pragma table_info(students)")]
    assert ("level" in cols) == (schema >= 2)
    assert ("notes" in cols) == (schema >= 3)
print(f"PASS: v{version}, schema {schema}, 3 original students preserved")
PY
}
echo "=== 1. Initial install ==="
install "$run/packages/OCS-Initial-v1.0.0.ocs"
"$node/releases/v1.0.0/ocs-api" --seed "$db"
assert_state 1.0.0 1
echo "=== 2. Inspect + upgrade ==="
"$u" inspect --root "$node" --package "$run/packages/OCS-Update-v1.1.0.ocs" --public-key "$pub"
install "$run/packages/OCS-Update-v1.1.0.ocs"
assert_state 1.1.0 2
echo "=== 3. Reject same version and downgrade ==="
expect_failure install "$run/packages/OCS-Update-v1.1.0.ocs"
expect_failure install "$run/packages/OCS-Initial-v1.0.0.ocs"
echo "=== 4. Reject tampering ==="
python3 - "$run" <<'PY'
import pathlib,sys,zipfile
p=pathlib.Path(sys.argv[1])/'packages'
with zipfile.ZipFile(p/'OCS-Update-v1.2.0-FAIL.ocs') as src, zipfile.ZipFile(p/'tampered.ocs','w',compression=zipfile.ZIP_DEFLATED,compresslevel=1) as dst:
    for i in src.infolist():
        b=src.read(i)
        if i.filename=='payload/web/index.html': b=bytes([b[0]^1])+b[1:]
        dst.writestr(i,b)
PY
expect_failure install "$run/packages/tampered.ocs"
echo "=== 5. Reject untrusted signing key ==="
"$u" keygen --private "$run/keys/other-private.key" --public "$run/keys/other-public.key"
expect_failure "$u" inspect --package "$run/packages/OCS-Update-v1.1.0.ocs" --public-key "$run/keys/other-public.key"
echo "=== 6. Roll back migration after failed health check ==="
before="$(sha256sum "$db" | cut -d' ' -f1)"
expect_failure install "$run/packages/OCS-Update-v1.2.0-FAIL.ocs"
after="$(sha256sum "$db" | cut -d' ' -f1)"
[[ "$before" == "$after" ]] || { echo "Rollback changed database bytes" >&2; exit 1; }
assert_state 1.1.0 2
[[ ! -d "$node/releases/v1.2.0" ]]
echo "=== 7. Simulate interrupted update journal (not real power loss) ==="
mkdir "$node/backups/backup-simulated"
cp "$db" "$node/backups/backup-simulated/ocs.sqlite"
cp -a "$run/payloads/v1.2.0" "$node/releases/v1.2.0"
"$node/releases/v1.2.0/ocs-api" --migrate "$db"
python3 - "$node" <<'PY'
import pathlib,json,sys
root=pathlib.Path(sys.argv[1])
old=json.loads((root/'system/installed.json').read_text())
new={"version":"1.2.0","release_sequence":3,"schema_version":3,"entrypoint":"ocs-api"}
(root/'system/update-state.json').write_text(json.dumps({"previous":old,"candidate":new,"backup_dir":"backup-simulated","had_database":True}))
PY
expect_failure install "$run/packages/OCS-Update-v1.2.0-FAIL.ocs"
"$u" recover --root "$node" --confirm-stopped
assert_state 1.1.0 2
[[ "$(sha256sum "$db" | cut -d' ' -f1)" == "$before" ]]
echo "=== All Linux PoC checks passed ==="
"$u" status --root "$node"
echo "Run directory: $run"
