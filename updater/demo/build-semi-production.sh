#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
project="$(dirname "$PWD")"
platform="${1:-linux}"
case "$platform" in
  linux) suffix="";;
  windows) suffix=".exe";;
  *) echo "Usage: $0 linux|windows" >&2; exit 1;;
esac
run="$(bash demo/build-application.sh "$platform")"
bundle="$run/semi-production"
mkdir -p "$bundle/packages"
cp "$run/tools/ocs-updater$suffix" "$run/keys/public.key" "$bundle/"
cp "$run/packages/"*.ocs "$bundle/packages/"
(
  cd "$project/launcher"
  GOOS="$platform" GOARCH=amd64 CGO_ENABLED=0 go build -o "$bundle/OCS-Launcher$suffix" .
)
cat > "$bundle/START-HERE.txt" <<'TXT'
OCS semi-production test
------------------------
1. Copy/extract the entire folder to a writable local folder on the PC.
   Do NOT run from the USB drive, Downloads ZIP preview or Program Files.
2. Double-click OCS-Launcher.exe on Windows.
   Linux: launch the OCS-Launcher binary in this folder.
   Wait for the browser to open http://127.0.0.1:8090.
   First run installs v1.0.0 automatically. Keep its console window open.
3. Add a dummy student in the dashboard.
4. Click System Update, then choose OCS-Update-v1.1.0.ocs from packages/.
   Click Check package and Install Update, confirm, and wait until complete.
5. Click Open Dashboard. Five tables and the new features should appear.
   Your student should remain in SQLite.
6. To close, use System Update > Exit OCS.
   Reopen the launcher to start the installed release automatically.
Optional rollback test: before the successful v1.1.0 update, import
OCS-Update-v1.2.0-FAIL.ocs. It intentionally fails after migration and
should restore v1.0.0. Then install the normal update.
Disconnect internet before the first launch if testing offline.
The portable node/ directory holds all persistent data and logs.
The bundle contains only a demo public key, never the private key.
Do not use this demo against a production database.
This is not a Windows Service or a final Setup.exe installer.
TXT
printf '%s\n' "$bundle"
