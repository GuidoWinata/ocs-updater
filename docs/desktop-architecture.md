# OCS desktop architecture

This migration is **in progress**, not release ready. See [audit](migration-audit.md) and [acceptance evidence](desktop-validation.md).

```text
OCS.exe (Tauri v2 / Rust)
  ├─ bundled React Router SPA / Vite client → native WebView2
  ├─ Rust commands → storage, backup, package inspection
  └─ bundled ocs-backend.exe → Elysia / Bun compiled executable → SQLite
```

`frontend/build/client` is embedded in the desktop executable. Production does not start Vite, an external browser, PHP, Node or Bun. React Router remains in SPA mode; business forms remain unchanged. Initialization is a React loading screen followed by authenticated readiness; a failure renders retry/recovery guidance.

Tauri Path API selects `app_local_data_dir()` for identifier `school.oneclick.ocs`; databases, content, backups, updates, logs and config are separate from installed binaries. `OCS_DATA_DIR` allows isolated development/testing; it must be an administrator-controlled environment value. Do not point development builds at production data.

Rust owns backend lifecycle. The backend binary is an external Tauri bundle resource with the Windows target-triple suffix at build time. Rust launches the fixed installed binary using `std::process::Command` to preserve stdin lifetime, process handle and Windows Job Object handling. No shell permissions are granted to the frontend. This reuses the existing Rust manager rather than creating a second manager through the shell plugin.

Rust runs transactional migrations and SQLite integrity checks, allocates loopback port, generates a per-run token, then polls authenticated health with a 15-second deadline. The frontend obtains connection credentials through native IPC; every API request includes the token. CORS is additional protection. Closing the application requests shutdown, closes stdin, waits, and kills only the owned process on timeout. Windows job attachment is currently best effort and needs abrupt-termination testing. Port selection has a bind race; a conflict produces startup failure and explicit retry, not unbounded retries.

Application, DB schema and content versions are separate. Existing SQL schema versions remain 1 and 2. No quiz data model exists in this repository. Content delivery currently uses stable relative paths and a content manifest extension; content installation is not implemented. Media playback under token authentication still needs integration (HTML media elements do not attach custom API headers automatically).

Current security boundaries: local bundled pages, CSP blocking remote frames/scripts, no JS shell/filesystem permissions, fixed backend executable lookup in release builds, native file dialog for .ocs inspection, compiled offline public trust anchor. Remaining work includes command-specific ACL, directory ACL provisioning, content symlink checks, comprehensive token/error redaction and bounding migration subprocess runtime.

Official references: [Tauri sidecars](https://v2.tauri.app/develop/sidecar/), [Windows installer/WebView2](https://v2.tauri.app/distribute/windows-installer/), [Tauri updater](https://v2.tauri.app/plugin/updater/), [Bun compiler](https://bun.sh/docs/bundler/executables).
