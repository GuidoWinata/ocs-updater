# Desktop migration audit — 2026-12-03

Audit performed before source changes. The working tree already contained uncommitted Go, Laravel, backend and partial Rust work; these changes are preserved.

| Responsibility | Existing implementation | Initial status |
| --- | --- | --- |
| Business UI | Former demo `frontend/app/routes/home.tsx` (replaced by Learning startup), React Router SPA on Vite, Tailwind, system fonts | Dashboard, students, attendance, progress; API calls relative to Go proxy |
| Backend | `backend/src/index.ts`, Elysia, Bun SQLite | Loopback HTTP, token authentication, migrations and health CLI, content listing/files, graceful shutdown |
| Database | `backend/migrations/0001.sql`, `0002.sql` | Transactional schema 1→2; students/classes/subjects then attendance/progress. No quiz implementation exists |
| Native launcher | `launcher/main.go`, Windows/Linux locks | Child lifecycle, readiness, reverse proxy, browser launch, updater page |
| Online distribution | `launcher/online.go`, `updater/catalog.go`, Laravel `ReleaseController` and `routes/api.php` | Signed proprietary catalog and .ocs download, NOT Tauri updater JSON/signatures |
| Offline updates | `updater/package.go`, `engine.go`, `main.go` | ZIP .ocs v1, raw Ed25519 signature over manifest, manifest hash binds checksums and payload inventory; version/sequence/platform/schema checks; staged releases and journal |
| Go storage/recovery | `node/system/installed.json`, `node/data/ocs.sqlite`, releases, backups | Closed database snapshots; stop writer assertion; explicit rollback. Not a live WAL backup |
| Packaging | `installer/Build-Installer.ps1`, `windows.nsi` | NSIS packages Go launcher/updater and initial .ocs; preserves node data |
| Build orchestration | `updater/demo/*.sh`, `Build-Release.ps1`, `Publish-Release.ps1` | Go compilation plus Bun compiler and frontend build; external development signing identity |
| Test harness | `updater/demo/Test-*.ps1`, shell/Node fixtures | Legacy engine/browser workflows, not desktop acceptance |
| Partial desktop | `src-tauri/src/{sidecar,paths,config,backup,recovery,ocs_package}.rs` | Disconnected modules; no main/lib/config. Root package referenced nonexistent scripts |
| CI | No `.github/workflows` present | No existing workflow to adapt |
| Content | Backend content directory/list/file endpoints | No content distribution system; stable-path extension only |

All Go production responsibilities live in `launcher/` and `updater/`; every legacy demo build and the legacy installer still depends on Go. They must remain until Tauri parity is validated. No Go source is deleted in this migration increment.

Initial Rust findings: non-atomic remove-before-rename metadata writes; recovery deletes paths read from journal without containment checks; recovery reports rollback without a backup or previous executable; invalid minimum semver silently accepted; working-directory executable lookup in release; legacy database path import incomplete; no GUI, commands, build scripts, installer configuration or tests wired up. A module existing is not evidence of a completed requirement.

Acceptance status and limitations are recorded in `desktop-validation.md`. Do not publish or replace the installed legacy application during development validation.
