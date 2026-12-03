#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
base="$(pwd)"
project="$(dirname "$base")"
platform="${1:-linux}"
case "$platform" in
  linux) exe=ocs-api; updater=ocs-updater; target=bun-linux-x64 ;;
  windows) exe=ocs-api.exe; updater=ocs-updater.exe; target=bun-windows-x64 ;;
  *) echo "Usage: $0 linux|windows" >&2; exit 1 ;;
esac
mkdir -p .demo
run="$(mktemp -d "$base/.demo/application-$platform-XXXXXX")"
mkdir -p "$run"/{keys,payloads,packages,tools}
go build -o "$run/tools/packager" .
packer="$run/tools/packager"
if [[ "$platform" == windows ]]; then
  GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -o "$run/tools/$updater" .
else
  cp "$packer" "$run/tools/$updater"
fi
# Reuse an explicitly supplied development key pair when making future compatible releases.
if [[ -n "${OCS_SIGNING_KEY_DIR:-}" ]]; then
  cp "$OCS_SIGNING_KEY_DIR/private.key" "$run/keys/private.key"
  chmod 600 "$run/keys/private.key"
  cp "$OCS_SIGNING_KEY_DIR/public.key" "$run/keys/public.key"
else
  "$packer" keygen --private "$run/keys/private.key" --public "$run/keys/public.key" >&2
fi
make_release() {
  local version="$1" seq="$2" schema="$3" fail="$4" label="$5"
  local dir="$run/payloads/v$version"
  mkdir -p "$dir"/{web,migrations}
  (
    cd "$project/backend"
    bun build --compile --target="$target" src/index.ts \
      --define "OCS_BUILD_VERSION=\"$version\"" --define "OCS_BUILD_SCHEMA=$schema" \
      --define "OCS_BUILD_FAIL_HEALTH=$fail" --outfile "$dir/$exe"
  ) >&2
  (
    cd "$project/frontend"
    VITE_OCS_VERSION="$version" VITE_OCS_SCHEMA="$schema" npm run build
  ) >&2
  cp -a "$project/frontend/build/client/." "$dir/web/"
  for ((n=1;n<=schema;n++)); do
    local migration
    migration="$(printf '%04d.sql' "$n")"
    cp "$project/backend/migrations/$migration" "$dir/migrations/$migration"
  done
  printf '{"version":"%s","schema":%s,"failHealth":%s}\n' "$version" "$schema" "$fail" > "$dir/release.json"
  "$packer" pack --payload "$dir" --out "$run/packages/$label" --private-key "$run/keys/private.key" \
    --version "$version" --sequence "$seq" --schema "$schema" --platform "$platform" \
    --arch amd64 --entrypoint "$exe" >&2
}
make_release 1.0.0 1 1 false OCS-Initial-v1.0.0.ocs
# Failure scenario targets schema 2; test it from schema 1 for migration rollback.
make_release 1.2.0 3 2 true OCS-Update-v1.2.0-FAIL.ocs
# Leave the normal latest version in frontend/build/client.
make_release 1.1.0 2 2 false OCS-Update-v1.1.0.ocs
if [[ "$platform" == windows ]]; then
  mkdir -p "$run/windows-bundle/packages"
  cp "$run/tools/$updater" "$run/keys/public.key" "$run/windows-bundle/"
  cp "$run/packages/"*.ocs "$run/windows-bundle/packages/"
  cp demo/Test-Application.ps1 "$run/windows-bundle/"
fi
printf '%s\n' "$run"
