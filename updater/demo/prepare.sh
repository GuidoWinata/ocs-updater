#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
base="$(pwd)"
platform="${1:-linux}"
case "$platform" in
  linux) exe=ocs-api; updater=ocs-updater; target=bun-linux-x64 ;;
  windows) exe=ocs-api.exe; updater=ocs-updater.exe; target=bun-windows-x64 ;;
  *) echo "Usage: $0 linux|windows" >&2; exit 1 ;;
esac
mkdir -p .demo
run="$(mktemp -d "$base/.demo/$platform-XXXXXX")"
mkdir -p "$run"/{keys,payloads,packages,tools}
go build -o "$run/tools/packager" . >&2
if [[ "$platform" == windows ]]; then
  GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -o "$run/tools/$updater" . >&2
else
  cp "$run/tools/packager" "$run/tools/$updater"
fi
bun build --compile --target="$target" demo/app.ts --outfile "$run/tools/$exe" >&2
packer="$run/tools/packager"
"$packer" keygen --private "$run/keys/private.key" --public "$run/keys/public.key" >&2

make_release() {
  local version="$1" seq="$2" schema="$3" fail="$4" label="$5"
  local dir="$run/payloads/v$version"
  mkdir -p "$dir"/{web,migrations}
  cp "$run/tools/$exe" "$dir/$exe"
  printf '{"version":"%s","schema":%s,"failHealth":%s}\n' "$version" "$schema" "$fail" > "$dir/release.json"
  cat > "$dir/migrations/0001.sql" <<'SQL'
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
SQL
  if (( schema >= 2 )); then
    printf '%s\n' 'ALTER TABLE students ADD COLUMN level TEXT;' > "$dir/migrations/0002.sql"
  fi
  if (( schema >= 3 )); then
    printf '%s\n' 'ALTER TABLE students ADD COLUMN notes TEXT;' > "$dir/migrations/0003.sql"
  fi
  cat > "$dir/web/index.html" <<HTML
<!doctype html><html lang="en"><meta charset="utf-8"><title>OCS updater demo</title>
<style>body{font:16px system-ui;max-width:760px;margin:60px auto;color:#18314b}pre{background:#edf3f7;padding:20px;border-radius:10px}small{color:#526478}</style>
<h1>OCS Demo v$version</h1><p>Database schema $schema | Offline release</p>
<h2>Persistent students</h2><pre id="students">Loading...</pre>
<small>PoC fixture; not the OCS frontend project.</small>
<script>fetch('/api/students').then(r=>r.json()).then(rows=>document.querySelector('#students').textContent=JSON.stringify(rows,null,2))</script></html>
HTML
  "$packer" pack --payload "$dir" --out "$run/packages/$label" --private-key "$run/keys/private.key" \
    --version "$version" --sequence "$seq" --schema "$schema" --platform "$platform" \
    --arch amd64 --entrypoint "$exe" >&2
}
make_release 1.0.0 1 1 false "OCS-Initial-v1.0.0.ocs"
make_release 1.1.0 2 2 false "OCS-Update-v1.1.0.ocs"
make_release 1.2.0 3 3 true "OCS-Update-v1.2.0-FAIL.ocs"
if [[ "$platform" == windows ]]; then
  mkdir -p "$run/windows-bundle/packages"
  cp "$run/tools/$updater" "$run/windows-bundle/"
  cp "$run/keys/public.key" "$run/windows-bundle/"
  cp "$run/packages/"*.ocs "$run/windows-bundle/packages/"
  cp demo/Test-OCS.ps1 "$run/windows-bundle/"
fi
printf '%s\n' "$run"
