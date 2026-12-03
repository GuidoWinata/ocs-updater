# OCS semi-production launcher (portable PoC)

The launcher is independent of the application and update engine. It starts
the active Elysia release, serves the stable loopback URL on 127.0.0.1:8090,
proxies dashboard requests, and hosts an embedded System Update page that
remains available while Elysia is stopped.

## Build (developer machine)

From the repository root:

    cd updater
    bash demo/build-semi-production.sh linux
    bash demo/build-semi-production.sh windows

The script prints the absolute path to a fresh semi-production bundle.
Do not mix packages from unrelated builds: each build uses its own demo
signing keys unless OCS_SIGNING_KEY_DIR is set. Only the public key is copied
to the bundle. Keep the private key on the developer machine.

For the actual browser integration test (Linux, Node 24 and Chrome):

    node demo/test-semi-production.mjs /absolute/path/to/linux/semi-production

The test creates its own copy of the bundle and node, installs v1.0.0,
uses the browser to add a student, import the intentional failing release,
confirm rollback, import v1.1.0, and verify automatic restart, five real
tables and persisted data. It then closes and reopens the launcher.

## Run on Windows (no terminal)

Extract or copy the complete Windows semi-production bundle to a writable
local folder. Double-click OCS-Launcher.exe. On first launch it installs
the signed initial package automatically. Existing nodes retain their
active version and SQLite database. The browser opens automatically;
if necessary, open http://127.0.0.1:8090 manually.

Click System Update, choose a .ocs file, Check package, then Install Update.
The launcher prevents new proxied requests, waits for existing ones,
requests authenticated graceful Elysia shutdown, waits for the child process
to exit, runs the independent updater, and starts the active release again.
Click Open Dashboard after completion. Use Exit OCS to close the launcher.
Keep its console window open while using the application.

## Limitations

- Portable per-user demo only, not a final Setup.exe or Windows Service.
- No LAN exposure: only loopback, single local operator, not production
  role-based authentication. The public key and node root rely on local
  file permissions; Windows ACL provisioning is not yet implemented.
- App process and updater are separate. The backend requires a generated
  internal token when started by the launcher; shutdown is authenticated.
- The updater's precommit candidate health check and the launcher's
  postcommit HTTP readiness check are distinct. A postcommit startup
  failure is shown as an error; automatic rollback is only for precommit
  engine failures. No guarantee of recovery from physical power loss
  or abrupt Windows process termination.
- Linux browser flow has been tested. Windows cross-builds and package
  integrity are verified, but real Windows execution remains untested.
- Executables are not Authenticode-signed. ZIP packages have Ed25519
  signatures, which do not replace OS-level code signing.
- No Laravel release server, internet downloader or automatic USB detection.
  Import offline files using the picker; copy phone files to local disk first.
- No Node.js, Bun, Go, PHP, or development tools are required on the
  target PC for this portable test (Windows runtime validation pending).
