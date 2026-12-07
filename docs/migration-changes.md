# Migration change inventory

Pre-existing uncommitted user work was retained. In particular, `backend/src/index.ts`, `admin/*`, `launcher/*`, `updater/*`, `installer/*`, root package.json and partial `src-tauri` modules already existed at audit time. File presence alone is not evidence that this turn introduced it.

Added desktop files:

- `src-tauri/src/main.rs`, `lib.rs`, `tauri.conf.json`, `icons/ocs.svg`, `icons/icon.ico`, `Cargo.lock`.
- `frontend/app/desktop.ts`, `desktop-gate.tsx`, `routes/update.tsx`.
- `scripts/common.ts`, `dev.ts`, `build-frontend.ts`, `build-sidecar.ts`, `build-desktop.ts`, `build-release.ts`, `package-offline.ts`, `typecheck.ts`, `test.ts`.
- `tests/backend.test.ts`, `tests/offline-packaging.test.ts`, `.github/workflows/desktop-windows.yml`, root `.gitignore`, `bun.lock`.
- `docs/migration-audit.md`, `desktop-architecture.md`, `build-and-release.md`, `offline-update.md`, `backup-and-recovery.md`, `installation-guide.md`, `desktop-validation.md`, this inventory.

Updated frontend root, route registration and home API client; existing business forms retained. Updated root package scripts, desktop Cargo features/dependencies/capabilities, config atomic writes/trust anchor, package validation/extraction guards, path validation, sidecar binary resolution, backup safety/tests and recovery guards. Added migration links to `README-WINDOWS.md`.

Go implementations removed: **none**. Legacy launcher, updater, installer and publishing scripts remain for existing nodes. Production desktop build path itself uses Bun, Rust and Tauri; complete decommissioning still requires installer/update/recovery parity.
