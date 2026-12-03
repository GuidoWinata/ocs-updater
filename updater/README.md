# OCS Offline Updater — CLI Proof of Concept

This module intentionally does not change the existing Laravel, Elysia or React Router projects. It validates the update lifecycle using a separate compiled Bun/SQLite fixture. The Go updater has no third-party runtime dependencies.

## Generate packages and test (Linux development machine)

From the repository root:

```bash
cd updater
bash demo/test.sh
bash demo/prepare.sh windows
```

Each preparation creates a new ignored `.demo/linux-*` or `.demo/windows-*` directory. The last line prints its location. The build machine needs Go 1.22+, Bun, and network access on the first Windows cross-build to obtain the Bun target runtime. Installing or updating a prepared node does not require network access, Go, Bun, Node, or PHP. Python 3 is used by the Linux test harness only.

## Windows test

Copy only the prepared Windows demo bundle (updater EXE, public key, packages and Test-OCS.ps1) to a writable folder on a Windows x64 test PC. Do NOT copy the signing private key. Run the test script with PowerShell, subject to the machine's execution policy:

```powershell
.\Test-OCS.ps1
```

The script creates a new `node-test` directory; it refuses to overwrite an existing test node. This is a CLI PoC, not the production setup installer. Do not use it on any production database. Turn off network access on the test PC to prove offline behavior.

## CLI

```text
ocs-updater keygen --private private.key --public public.key
ocs-updater pack --payload <built-release-directory> --out <file.ocs> --private-key <key> --version 1.1.0 --sequence 2 --schema 2 --platform windows --arch amd64 --entrypoint ocs-api.exe
ocs-updater inspect --package <file.ocs> --public-key <trusted-public-key> --root <node>
ocs-updater install --package <file.ocs> --public-key <trusted-public-key> --root <node> --confirm-stopped
ocs-updater status --root <node>
ocs-updater recover --root <node> --confirm-stopped
```

For Windows use `ocs-updater.exe`. The public key must come from a trusted channel independently of the update package. Never send the private key to deployed nodes. Demo keys are generated separately per preparation; they are not production signing keys. The package is ZIP with extension .ocs and includes manifest.json, checksums.json, signature.sig (raw Ed25519 signature), and payload/ (built executable, web assets, migrations, release metadata). The signature binds the raw manifest, which binds the checksum inventory; payload size and hashes are verified before execution.

The payload must implement `--migrate <absolute-database-path>` and `--health-check <absolute-database-path>` (exit 0 on success). The dummy payload uses `bun:sqlite`, transactional SQL migrations and PRAGMA user_version/integrity_check. The existing backend still needs to implement this contract before packaging it. In this PoC, a release's trusted health-check checks its own expected schema; production should additionally verify the reported version and schema against the signed manifest.

## Node layout

```text
node/
  system/installed.json
  system/update.lock
  system/update-state.json   # present only while an update is pending
  releases/v1.0.0/
  releases/v1.1.0/
  data/ocs.sqlite
  backups/backup-*/
```

Initial installation and subsequent upgrades use the same CLI. No polling or network calls are needed. An OS-level lock prevents concurrent updater processes. Old release files are not overwritten. A pending journal allows explicit recovery; on a failed candidate health check the updater restores the pre-update snapshot and removes the failed release. It rejects older/same versions, mismatched platform, invalid signatures, invalid hashes and unsafe archive paths.

## Scope and limitations

- **Stop every application process and database writer before install/recover.** The `--confirm-stopped` flag records an operator assertion; it does not stop services or guarantee exclusivity with other processes. The updater rejects SQLite sidecar files before copying the database. The backup is a closed-database file snapshot, not a live SQLite backup. Never test against an active database.
- Linux tests exercise installation, real SQLite migration, three persistent student rows, downgrade/same-version rejection, changed payload rejection, invalid signing key, failed-candidate rollback, and simulated interrupted-update recovery. The simulated journal does not prove abrupt physical power loss durability.
- No Windows service manager, real installation wizard, React import UI, automatic USB detection, central release API, or online downloader yet. The Windows binaries are cross-built; runtime behavior must be tested on Windows.
- No production ACL provisioning, key rotation, backup encryption/retention, free-space preflight, updater self-update, or automatic startup recovery yet. The local root and trusted public key must be protected from untrusted modification for production.
- This demo uses full releases and a 512 MiB uncompressed payload limit. Do not include real student data, credentials or private keys in packages. Content packages are out of scope.
- `.demo/` is excluded from Git. Do not commit its test keys, databases or executables.

## Actual Elysia + React application PoC

See [demo/README-application.md](demo/README-application.md) for the three-to-five-table application demo. Its packages are separate from the original single-table fixture.
