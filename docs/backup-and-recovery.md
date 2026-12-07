# Backup, migration and recovery

Create Backup in the desktop update screen uses SQLite Online Backup API, including WAL-visible committed data, then checks integrity and foreign keys. It stores database, node configuration and metadata in a staging backup folder before finalizing. Content media is separate and is **not** included in these database backups. Keep an independent copy of content when servicing a device.

Schema migrations reuse `backend/migrations/0001.sql` and `0002.sql` in a SQLite transaction and preserve existing rows. Rust snapshots an existing older schema before invoking migration. Health checks verify schema/tables, integrity and foreign keys. A newer database schema is rejected rather than reset.

Automatic legacy import currently discovers the original `%LOCALAPPDATA%/Programs/OCS-Demo/node/data/ocs.sqlite` and refuses source databases with WAL/SHM/journal files. It copies into the new data root and leaves the source intact. Legacy identity/config/content import is incomplete and must be finished before deploying upgrades. Do not validate using a production database.

Journal inspection blocks startup on incomplete installation/recovery states. A journal is only completed after backend migration, HTTP readiness, app version and schema verification. Metadata writes use Windows replace-with-write-through, without a delete-before-rename gap. This is not evidence of physical power-loss durability.

Restore/export UI and previous application installer recovery are not connected. No automatic database rollback is performed. Before any manual recovery, stop all OCS processes, preserve the entire current data directory and all WAL files, preserve journal/logs, and copy the backup elsewhere. Use a compatible previous signed application installer, then recover a verified database only after explicit operator confirmation. Newer student work must be preserved separately; do not restore an old snapshot blindly. A database restore alone is not a full application rollback.

Remaining blockers: checksummed backup inventory/config restore, bounded backup/migration operations, tested WAL-safe replacement, previous-version installer availability, configuration and identity migration, journal transition fault injection and actual interrupted-installation recovery. The dormant restore helper is not a supported recovery workflow.
