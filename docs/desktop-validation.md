# Requirement status and acceptance evidence

Status as of 2026-12-03. For the later learning-content integration and current WebView2 acceptance checklist, see [offline learning content distribution](content-distribution.md). **Migration incomplete; Go decommissioning is not authorized by parity evidence.**

| Phase | Status | Evidence / remaining work |
| --- | --- | --- |
| 1 Audit | DONE | `migration-audit.md`; legacy responsibilities and partial work inventoried |
| 2 Desktop foundation | IMPLEMENTED, GUI NOT TESTED | Tauri main/lib/config, bundled React SPA, initialization/recovery screen, single instance, CSP, local icon |
| 3 Sidecar | PARTIAL, integration test PASSED | Standalone compilation, auth/readiness/shutdown tested; native-window lifecycle, forced crash, CPU compatibility and port race untested |
| 4 Installer | GENERATED, installation NOT TESTED | NSIS setup built successfully (328,296,053 bytes), offline WebView2 mode and hooks; clean offline install/upgrade/uninstall pending |
| 5 Offline updater | PARTIAL | Native selection/local copy/inspection implemented; installer install flow not implemented |
| 6 Recovery | PARTIAL | Consistent backup API, startup journal gate, atomic metadata; restore UI/installer rollback/power-loss tests missing |
| 7 Online updater | NOT COMPLETE | Plugin registered; Laravel protocol adaptation and orchestrated UI/install/history pending |
| 8 Pipeline | PARTIAL | Root build/dev/test/release/package scripts, dependency locks, Windows validation workflow; CI execution and end-to-end signed release pending |
| 9 Go decommission | BLOCKED BY PARITY | No Go implementation removed; old release scripts preserved |
| 10 Tests/docs | IN PROGRESS | Frontend production build/typecheck, Rust check, backend integration, Rust unit checks; GUI and target hardware acceptance pending |

Executed successfully:

- Frontend production build and React Router type generation/TypeScript check.
- Compiled Windows x64 backend, without Go.
- Isolated compiled-sidecar integration: SQLite migration repeated without losing test student; token-less API returns 403; authenticated API works; authenticated shutdown exits 0. Seven assertions.
- Synthetic offline packaging integration: generated ephemeral signing key outside repository; ZIP generation and extraction, exact manifest signature/checksum binding and payload verified; duplicate output refused. Six assertions. This does not exercise installing an update.
- Rust `cargo check`; four Rust tests: unsafe Windows/archive paths rejected, repeated atomic metadata replacement succeeds, live WAL backup captures committed data without later writes, synthetic signed packages validate while wrong signature, tampered payload, downgrade, traversal, wrong architecture and invalid minimum version are rejected.
- Production Tauri executable generated successfully without Go (`OCS.exe`, Windows x64); this proves compilation, not GUI/runtime acceptance.
- NSIS bundling completed successfully: `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/One Click School_1.0.0_x64-setup.exe` (313.09 MiB). SHA-256 sidecar generated. Installer has not been executed.

Build environment note: frontend and Bun integration checks ran with installed Bun 1.3.10; the initial standalone compilation was also verified with the repository's Bun 1.4.4. Release jobs should standardize on Bun 1.4.4. First NSIS bundling attempt was blocked by sandbox network restrictions; approved retry downloaded NSIS/WebView2 dependencies and completed.

NOT TESTED: clean Windows offline install; no-WebView2 install; shortcut launch; native window rendering/routing; minimize/maximize/fullscreen; GUI single instance; no console; automatic UI backend startup; media/audio/video playback; offline application business regression; GUI shutdown/orphan processes; USB install; online install; malformed/unsigned/corrupted/archive-bomb packages end to end; downgrade rejection end to end; backup restore; identity/config/content migration; interrupted installer; physical power loss; GitHub Actions.

No real student data or existing installation was modified. No release pushed or published. Current dormant native helpers still produce dead-code warnings; they are unfinished migration work, not validated features.

Physical mini PC checklist (record OS, CPU, RAM, WebView2 version, package SHA-256 and date):

1. Snapshot device and preserve the old node; use synthetic students, attendance and progress.
2. Disconnect network; install on clean Windows without development tools or WebView2. Verify embedded WebView2, shortcuts, native window and no browser/console.
3. Test all forms, deep routes, local Unicode filenames and video/audio seeking; repeat after reboot, offline.
4. Open twice; confirm one instance. Close, crash and end task; inspect backend process cleanup and safe recovery UI.
5. After updater completion in future work: import valid USB package, remove USB after local staging, confirm release/version/backup/install/restart; compare row counts, identity, config and content hashes.
6. Test altered signature/payload/checksums, old version, wrong architecture, invalid minimum version, path traversal, symlinks, disk full, read-only storage and locked files.
7. Inject interruption at each journal state in a disposable environment; preserve diagnostics and prove previous app/database compatibility. Then perform controlled physical power interruption on dedicated test hardware.
8. Test online check/download timeout/offline fallback, signed installer update, history and recovery. Ensure startup never waits for network.
9. Upgrade and uninstall; verify database, backups, content and node identity remain available.
