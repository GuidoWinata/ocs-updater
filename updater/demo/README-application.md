# OCS application update demo

The original `prepare.sh` and `test.sh` remain standalone updater-fixture tests.
This demo instead builds the actual project backend (Elysia + bun:sqlite) and
frontend (React Router + Vite, SPA mode) into signed full release packages.

## Releases

- v1.0.0 / schema 1: classes, students, subjects; three seeded students.
- v1.1.0 / schema 2: adds attendance and learning_progress; dashboard has two new working forms.
- v1.2.0-FAIL: intentional candidate health-check failure; test this from v1.0.0 to prove migration rollback.

Migrations use transactional SQL and SQLite PRAGMA user_version, so there are
exactly three/five user tables without a separate migration table.
Laravel admin is unchanged.

## Build and test on Linux

From the project root:

    cd updater
    bash demo/build-application.sh linux

The script prints a unique absolute build directory. Use that path below:

    RUN="/absolute/path/printed/by/build"
    python3 demo/test-application.py "$RUN"

The test installs v1.0.0, creates a fourth student, rejects a failing candidate,
upgrades to v1.1.0, tests the new APIs, and checks data preservation. If Chrome
or Chromium is available, the test also verifies the rendered React dashboard.

To open the successfully upgraded node:

    "$RUN/node-test/releases/v1.1.0/ocs-api" --serve "$RUN/node-test/data/ocs.sqlite"

Open http://127.0.0.1:8080. Stop the server with Ctrl+C before installing
or recovering any update. The --confirm-stopped flag is only an operator assertion.

## Manual install/update

Use a fresh node root, not the automated test's existing node:

    NODE="$RUN/manual-node"
    U="$RUN/tools/ocs-updater"
    KEY="$RUN/keys/public.key"
    "$U" install --root "$NODE" --package "$RUN/packages/OCS-Initial-v1.0.0.ocs" --public-key "$KEY" --confirm-stopped
    "$NODE/releases/v1.0.0/ocs-api" --serve "$NODE/data/ocs.sqlite"

Open the dashboard, add a student, then stop the application (Ctrl+C).
Inspect and install the next release:

    "$U" inspect --root "$NODE" --package "$RUN/packages/OCS-Update-v1.1.0.ocs" --public-key "$KEY"
    "$U" install --root "$NODE" --package "$RUN/packages/OCS-Update-v1.1.0.ocs" --public-key "$KEY" --confirm-stopped
    "$NODE/releases/v1.1.0/ocs-api" --serve "$NODE/data/ocs.sqlite"

## Windows x64

    bash demo/build-application.sh windows

Copy the generated windows-bundle directory (NOT the keys directory) to a
writable local directory on the Windows PC. Disconnect internet, then run
`Test-Application.ps1` with PowerShell in the bundle directory, subject to
your execution policy. It creates node-test and refuses to overwrite it.
After a successful test:

    .\node-test\releases\v1.1.0\ocs-api.exe --serve "$PWD\node-test\data\ocs.sqlite"

Open http://127.0.0.1:8080. Windows runtime still needs testing.

Each build creates its own development signing key pair by default. To build a
later release for an existing trusted test node, set OCS_SIGNING_KEY_DIR to the
absolute directory containing its original private.key and public.key before
building. Never distribute private keys to nodes.

The artifacts are CLI PoC builds, not a Windows setup installer or web-based
update flow. The engine still requires stopping the application manually.
