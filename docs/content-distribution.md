# Offline learning content distribution

OCS uses three independent versions. Tauri and the compiled sidecar have an application version. SQLite has a schema version. The Admin Portal assigns an integer version to the complete published learning inventory, including schedules, lessons, quizzes, and media. A content update changes no binary, installer, application configuration, or SQLite row. Full and Lightweight installers run the same synchronization code and continue to use their existing WebView2 packaging and application update rules.

## Portal configuration and authorization

The default content origin is `https://ocs-admin-api.smartlogy.fun`. To target another environment, set `OCS_CONTENT_PORTAL_ORIGIN` to its trusted Admin Portal **API** HTTPS origin (scheme, host, and optional port). A managed build can set the same variable before the native build to supply the default. The runtime setting takes precedence. The native integration rejects HTTP, credentials, paths, queries, and fragments in this setting. The application-update catalogue retains its separate endpoint and signing configuration.

On **Pembaruan sistem**, sign in with an active Admin or Super Admin account. Rust uses the Portal web client's Better Auth email/password endpoint, `POST /api/auth/sign-in/email`, with `rememberMe: false`. The password is used for that request. The session token stays in native process memory and is usable for up to an hour against the configured Portal. The operator can sign out using Better Auth. An expired or rejected session requires sign-in again. Each desktop launch starts without a Portal session. The learning client uses the locally installed release with no Portal session.

| Portal route | Response |
| --- | --- |
| `GET /internal/content-releases/latest` | Raw manifest. 404 means no published release is available. |
| `GET /internal/content-releases/{version}` | Raw immutable manifest for the selected release. |
| `GET /internal/content-releases/{version}/files/{sha256}` | Envelope with `data.url` and `data.expires_in` in seconds. |

Rust uses authenticated HTTPS for the Portal. It uses a separate HTTP client with no Portal cookie for the opaque HTTPS download URLs. Both clients reject redirects. Login failures, expired authorization, no release, rate limits and network failures are surfaced without logging URLs, cookies or passwords. A failed object request obtains a fresh signed URL on bounded retry. A Portal 401 or 403 during synchronization returns the operator to sign-in. This integration assumes the Portal API's existing Better Auth defaults and direct object-storage URLs. Test both against the staging Portal used by the school.

## Manifest, storage, and activation

The Portal's `docs/content-releases.md` and publisher are authoritative. The desktop reads schema 1, the complete inventory, positive safe-integer versions, the publisher's UUIDs and millisecond UTC timestamp, safe-integer byte lengths, lowercase SHA-256, and the publisher's SHA-addressed object keys. Paths use portable relative ASCII segments. Both readers reject Windows reserved names, duplicate case-insensitive paths, conflicting directory spellings, and file/directory collisions. `manifest.json` is reserved in the installed release root. Rust rejects links and Windows reparse points in managed paths. The sidecar checks path components and real paths before opening files. The local data directory must be under the school operator's control.

```text
<OCS_DATA_DIR>/
  database/ocs.sqlite
  content/
    active.json                           # current and previous {version, generation}
    releases/
      v12-<local-generation>/
        manifest.json
        data/materials.json
        data/schedules.json
        materials/<id>/lesson.html
        materials/<id>/quiz.html
        assets/…
    staging/
      v13-<portal-release-id>/
        <sha256>.part
        tree/                              # candidate inventory
    videos/ images/ audio/ documents/      # unmanaged legacy collections
```

The data directory comes from Tauri's `school.oneclick.ocs` application data path or the existing `OCS_DATA_DIR` override. Generations distinguish immutable physical folders, including repairs of the same published version. They serve as local references and never advance the Portal version.

Rust pins the version-specific manifest and compares it with the last authenticated check. It verifies candidate reuse by length and SHA-256. Existing verified bytes can supply any target path with the same digest. A single reader streams each changed object to staging. An interrupted transfer keeps its partial file and permits Range resume after checking the full Content-Range against the manifest. An invalid range response or full response restarts that file safely. Unchanged content is copied into the candidate. Target inventory determines deletions, so removed files disappear from the newly active catalog while retained releases still have them. A direct jump from version 1 to version 10 follows the same process.

The updater checks free space for the target copies and outstanding downloads, verifies every staged file, then asks the authenticated sidecar to validate both snapshots and their relationships. It promotes the directory and atomically replaces `active.json` using the same platform replacement primitive as desktop recovery. The pointer is the commit record. While downloading, readers continue to use the previous pointer. If the process exits before the pointer switches, retry reuses verified staged files or a verified promoted candidate. A matching installed release can be checked and repaired even when a same-length corruption escaped the inexpensive status check. Rollback verifies the previous release and switches the pointer without a database operation. The process lock and operation lock exclude concurrent content updates and serialize them with application installation and recovery.

Rust and the backend require the aggregate `data/materials.json` and `data/schedules.json` snapshots to activate a release. The earlier `catalog.json` and per-record export require a new compatible Portal release. Existing root media and its optional legacy `manifest.json` stay available through the existing authenticated legacy API. Old browser caches are ignored. Demo content remains available as an explicit learning mode. Historical generation folders and abandoned staging are retained in this implementation. Each release can occupy a full copy on disk. Keep space for an additional complete release and reserve free space for SQLite. Use a local NTFS volume on Windows. Physical power-loss durability and filesystems with weaker rename semantics require platform testing.

## Local API and player

The authenticated loopback `GET /api/learning/content` returns a missing, damaged, or ready catalog status. A ready response includes the current release reference and both validated aggregate snapshots. The sidecar verifies that scheduled materials, lesson and optional quiz documents, and asset paths belong to the candidate inventory. It changes its cached catalog when the pointer changes. React refreshes at a route boundary and keeps a playing session pinned. Grade, subject, material, week, and assignment IDs come from the snapshots. Existing `portal-{id}` and quiz progress keys retain their semantics. Quiz completion is manual and records no academic score.

Rust uses the authenticated sidecar control routes to validate candidates, open a player lease, and revoke that lease. The renderer uses another IPv4 loopback listener of the **same** sidecar process. That listener serves only files allowed by a random short-lived material lease for one release generation. It handles Range requests and has no learner, update, or general filesystem endpoints. Relative references resolve against the original release path, including paths such as `../../videos/intro.mp4`. CSS imports, local JavaScript, images, SVG, data URLs, and ranged audio/video stay within the renderer policy. Frames, workers, external subresources, forms, permission prompts, new windows, and downloads are blocked by the content response policy and native player controls. Top-level navigation is limited to the initial document. Authored HTML also receives neither the API token nor an IPC command capability. The primary application CSP remains in force. On Windows the player uses a separate incognito WebView2 profile and browser proxy settings that direct other network traffic to the local content listener, which does not proxy requests.

## Verification

Build and test from the repository root:

```sh
bun run build
bun run typecheck
bun run test
bun test ./frontend/tests
cargo test --manifest-path src-tauri/Cargo.toml --lib
```

The shared Portal-shaped fixture lives under `tests/fixtures/content-release.json`. The compiled-sidecar tests use an isolated SQLite database and verify requests against the actual loopback listeners. Rust tests use loopback mocks for the Portal and object responses. Production requires HTTPS. To run the optional Chromium renderer regression, install `ffmpeg`, set `OCS_TEST_CHROMIUM` to the Chromium executable, and run `bun test ./tests/content-renderer.test.ts`. This check does not replace the WebView2 tests below.

On a Windows x64 test machine, build both installer variants and use a disposable `OCS_DATA_DIR`. Start a staging Portal with an HTTPS API and private staging bucket. Publish a lesson and quiz with local script, nested CSS, an image, audio and a seekable video. Verify the initial download in the updater, disconnect internet, restart OCS, and open the schedule, lesson, and quiz. Record a student and mark a lesson and quiz complete. Check that the displayed completion does not imply a score.

Publish these releases separately and compare object requests in the staging Portal logs:

| Change | Expected downloaded content |
| --- | --- |
| Move an assignment from Monday to Tuesday | `data/schedules.json` only, if no other snapshot changed |
| Edit lesson HTML with the same dependency paths | The changed lesson document only |
| Replace bytes at an existing media path | That media object only |
| Add a video and reference it in the lesson | New video, changed lesson, and changed material snapshot |

Kill the test app during a large transfer, restart offline, and confirm the previous release and student are still available. Reconnect, authorize again, and retry. Check the previous release remains usable in an already-open player during activation and verify a new player uses the current release. Test repair by modifying a copied test file while OCS is closed, then use **Periksa dan perbaiki**. Test rollback, including preservation of the student and both progress records. Verify invalid authorization, expired download links, disk exhaustion, DNS failures, and a second update attempt. In WebView2 confirm that relative assets and seeking work, while external requests, native IPC, unrelated local APIs, external navigation, and downloads are denied. Finally install a signed application update using the Lightweight installer and confirm it opens the same content and database. Repeat first-run and offline startup with the Full installer.
