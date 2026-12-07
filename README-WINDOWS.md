# OCS Windows development

Tauri migration is in progress. Start with [requirement status](docs/desktop-validation.md), [audit](docs/migration-audit.md), and [desktop build instructions](docs/build-and-release.md). The Go instructions below remain the legacy validated development path until desktop parity is demonstrated.

This demo is built natively on Windows x64. The installed OCS node does not need Go, Bun, Node, PHP or Git.

## Development tools
- Go (tested with 1.25.5)
- Node.js and npm (tested with Node 24.12.0)
- Bun 1.4.4, pinned locally in updater/.demo/tools/bun-1.4.4
- PHP and Composer for the Laravel Central project
- NSIS 3.13, portable in updater/.demo/tools/nsis

If the pinned Bun is missing:
~~~powershell
npm.cmd install --prefix updater/.demo/tools/bun-1.4.4 --no-save --package-lock=false --no-audit --no-fund @oven/bun-windows-x64@1.4.4
~~~
Use NSIS's official compiler or pass -Makensis to installer/Build-Installer.ps1.

## Signing identity
The Windows development key pair is stored outside Git and the installed node:
%LOCALAPPDATA%\OCS-Development\keys

Back up the private key securely. Do not share, commit or copy it to the node or Central. Future releases must reuse this key. This is a new demo identity, incompatible with the prior Linux-generated installer.

## Build initial and update releases (run from repository root)
~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File updater/demo/Build-Release.ps1 -Version 1.0.0 -Sequence 1 -Schema 1
powershell -NoProfile -ExecutionPolicy Bypass -File updater/demo/Build-Release.ps1 -Version 1.1.0 -Sequence 2 -Schema 2 -MinSequence 1 -MinSchema 1 -Publish -Changelog "Attendance dan learning progress"
~~~
These commands require the corresponding version artifacts not to exist. Do not overwrite published packages. For subsequent demo releases, increment Version and Sequence and use the correct schema and migration files. If an interrupted build leaves a staging directory, inspect it before removing it.

Republish an existing signed artifact (same content only):
~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File updater/demo/Publish-Release.ps1 -Version 1.1.0 -Changelog "Attendance dan learning progress"
~~~

## Build installer
~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File installer/Build-Installer.ps1
~~~
Output: updater/.demo/windows-dev/OCS-Setup-v1.0.0-Windows-Dev.exe and .sha256.
Includes only v1.0.0, public key, launcher, updater and server configuration. The update package is served separately.

## Start Central (from admin)
~~~powershell
$env:APP_URL='http://127.0.0.1:8091'
$env:OCS_RELEASE_DIR="$PWD\storage\app\ocs-releases"
php artisan serve --host=127.0.0.1 --port=8091 --no-reload
~~~
Test http://127.0.0.1:8091/api/v1/releases/windows/amd64/latest.
If Central is already running on 8091, do not start a duplicate server.

## Test the new identity
1. Close the old application using Exit OCS.
2. Run the existing Uninstall.exe.
3. Rename the remaining %LOCALAPPDATA%\Programs\OCS-Demo folder to a backup name. It retains the old key and database.
4. Run the new setup and launch OCS. It installs v1.0.0 automatically.
5. Create a test student. Open System Update, Check for Updates, then Update Now.
6. Confirm v1.1.0, SQLite schema 2, and preserved student data.

Validation: native source builds, migration and health checks, signed catalog from Laravel port 8091, installer archive extraction and exact file hash verification, isolated fresh initial installation from extracted installer binaries, unavailable Central fallback, online update with migration, restart, preserved student, up-to-date result. The installer wizard and uninstall have not been run against the existing installation.

Development-only: unsigned Windows installer, localhost HTTP allowed, no physical power-loss tests, no production signing service.
