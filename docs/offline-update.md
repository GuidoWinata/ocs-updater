# Offline updates

Existing .ocs v1 remains supported by the retained Go updater. Desktop inspection recognizes the container/signature chain but refuses installation of legacy payloads, because they contain Go-era backend/web releases rather than a Tauri NSIS installer. Do not attempt to execute those payloads as desktop installers.

Desktop v2 container: ZIP with `manifest.json`, raw Ed25519 `manifest.sig`, `checksums.json`, and `payload/<installer>.exe`. Signature covers exact manifest bytes; manifest binds checksum inventory; inventory binds file paths, lengths and SHA-256. Manifest includes package ID/type/format, semantic application version, release sequence, minimum app/schema, target schema, OS/architecture, date, notes and payload hash.

Native Browse Update Package copies the file to unique local staging, checks free space, then validates signature, archive inventory/paths/symlinks, file hashes, sizes, version/schema/platform compatibility. A compiled `OCS_OFFLINE_PUBLIC_KEY` is required. Writable node config cannot replace the publisher trust anchor. Unknown signing keys are never trusted from packages. Learning content releases use the separate [Portal synchronization workflow](content-distribution.md). The .ocs inspector rejects content packages. Inspection does not install or execute a payload.

**Not implemented:** user-confirmed installer launch, preserving previous signed installer, durable pre-install journal, consistent pre-install snapshot orchestration, restart verification across installer replacement, application rollback. These are mandatory release blockers. Do not deploy this increment to an existing school node. Corruption/signature/downgrade code paths need full adversarial tests before enabling installation.

PowerShell ZIP packaging cannot promise bit-identical bytes because IDs/dates are generated per release. Rebuilds must receive new identities and must not replace published signed artifacts.
