use crate::config::{atomic_write_bytes, load_or_init_node_config, log_event, save_node_config};
use crate::paths::AppPaths;
use chrono::Utc;
use rusqlite::{backup::Backup, Connection, OpenFlags};
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::time::Duration;

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn online_backup_captures_committed_wal_without_later_writes() {
        let root = std::env::temp_dir().join(format!("ocs-backup-test-{}", uuid::Uuid::new_v4()));
        let paths = AppPaths {
            data_dir: root.clone(), database_dir: root.join("database"), database_path: root.join("database/ocs.sqlite"),
            content_dir: root.join("content"), backups_dir: root.join("backups"), updates_dir: root.join("updates"),
            staging_dir: root.join("updates/staging"), history_dir: root.join("updates/history"),
            recovery_dir: root.join("recovery"), logs_dir: root.join("logs"), config_dir: root.join("config"),
            resource_dir: root.join("resources"), migrations_dir: root.join("migrations"),
        };
        paths.ensure_directories().unwrap();
        let source = Connection::open(&paths.database_path).unwrap();
        source.execute_batch("PRAGMA journal_mode=WAL; PRAGMA user_version=2; CREATE TABLE students(id INTEGER PRIMARY KEY, name TEXT); INSERT INTO students VALUES(1, 'Synthetic student');").unwrap();
        let backup = create_consistent_backup(&paths, "test", "1.0.0", 2).unwrap();
        source.execute("INSERT INTO students VALUES(2, 'Later student')", []).unwrap();
        let snapshot = Connection::open(Path::new(&backup.path).join("ocs.sqlite")).unwrap();
        let count: i64 = snapshot.query_row("SELECT count(*) FROM students", [], |r| r.get(0)).unwrap();
        assert_eq!(count, 1);
        assert!(backup.integrity_ok);
        assert_eq!(backup.schema_version, 2);
        assert_eq!(source.query_row("SELECT count(*) FROM students", [], |r| r.get::<_, i64>(0)).unwrap(), 2);
        drop(snapshot);
        drop(source);
        assert!(root.starts_with(std::env::temp_dir()));
        fs::remove_dir_all(root).unwrap();
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BackupInfo {
    pub id: String,
    pub path: String,
    pub created_at: String,
    pub size_bytes: u64,
    pub app_version: String,
    pub schema_version: u32,
    pub integrity_ok: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct BackupMetadata {
    id: String,
    created_at: String,
    app_version: String,
    schema_version: u32,
}

pub fn verify_sqlite_database(db_path: &Path) -> Result<u32, String> {
    if !db_path.is_file() {
        return Err(format!("Database tidak ditemukan: {}", db_path.display()));
    }
    let conn = Connection::open_with_flags(db_path, OpenFlags::SQLITE_OPEN_READ_ONLY)
        .map_err(|e| format!("Gagal membuka SQLite: {e}"))?;

    let integrity: String = conn
        .query_row("PRAGMA integrity_check", [], |row| row.get(0))
        .map_err(|e| format!("Gagal menjalankan integrity_check: {e}"))?;
    if integrity != "ok" {
        return Err(format!(
            "Database gagal pemeriksaan integritas: {integrity}"
        ));
    }

    let fk_errors: usize = conn
        .prepare("PRAGMA foreign_key_check")
        .and_then(|mut stmt| stmt.query_map([], |_| Ok(())).map(|rows| rows.count()))
        .map_err(|e| format!("Gagal menjalankan foreign_key_check: {e}"))?;
    if fk_errors > 0 {
        return Err("Database gagal pemeriksaan foreign key".to_string());
    }

    let schema: u32 = conn
        .query_row("PRAGMA user_version", [], |row| row.get(0))
        .map_err(|e| format!("Gagal membaca versi schema SQLite: {e}"))?;
    Ok(schema)
}

/// Creates a consistent SQLite backup using SQLite's Online Backup API (safe with WAL/concurrent reads).
pub fn create_consistent_backup(
    paths: &AppPaths,
    label: &str,
    app_version: &str,
    schema_version: u32,
) -> Result<BackupInfo, String> {
    if !paths.database_path.is_file() {
        return Err("Database belum diinisialisasi sehingga belum dapat dibackup.".to_string());
    }

    let timestamp = Utc::now().format("%Y%m%d-%H%M%S").to_string();
    let safe_label: String = label
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_')
        .collect();
    let id = if safe_label.is_empty() {
        format!("backup-{timestamp}")
    } else {
        format!("backup-{safe_label}-{timestamp}")
    };

    let stage_dir = paths.backups_dir.join(format!(".stage-{id}"));
    let final_dir = paths.backups_dir.join(&id);
    fs::create_dir_all(&stage_dir).map_err(|e| format!("Gagal membuat direktori backup: {e}"))?;

    let backup_db = stage_dir.join("ocs.sqlite");
    let res = (|| -> Result<u32, String> {
        let src =
            Connection::open_with_flags(&paths.database_path, OpenFlags::SQLITE_OPEN_READ_ONLY)
                .map_err(|e| format!("Gagal membuka database sumber: {e}"))?;
        let mut dst = Connection::open(&backup_db)
            .map_err(|e| format!("Gagal membuat file backup SQLite: {e}"))?;
        {
            let backup = Backup::new(&src, &mut dst)
                .map_err(|e| format!("Gagal memulai SQLite backup API: {e}"))?;
            backup
                .run_to_completion(64, Duration::from_millis(10), None)
                .map_err(|e| format!("Proses backup SQLite gagal: {e}"))?;
        }
        drop(dst);
        drop(src);

        // Verify backup integrity immediately
        let verified_schema = verify_sqlite_database(&backup_db)?;

        // Also backup node configuration if present
        if paths.node_config_path().is_file() {
            let cfg_bytes = fs::read(paths.node_config_path())
                .map_err(|e| format!("Gagal membaca konfigurasi untuk backup: {e}"))?;
            atomic_write_bytes(&stage_dir.join("node.json"), &cfg_bytes)?;
        }

        let created_at = Utc::now().to_rfc3339();
        let meta = BackupMetadata {
            id: id.clone(),
            created_at,
            app_version: app_version.to_string(),
            schema_version: verified_schema.max(schema_version),
        };
        let meta_json = serde_json::to_vec_pretty(&meta)
            .map_err(|e| format!("Gagal menulis metadata backup: {e}"))?;
        atomic_write_bytes(&stage_dir.join("metadata.json"), &meta_json)?;
        Ok(verified_schema)
    })();

    let verified_schema = match res {
        Ok(s) => s,
        Err(e) => {
            let _ = fs::remove_dir_all(&stage_dir);
            return Err(e);
        }
    };

    fs::rename(&stage_dir, &final_dir).map_err(|e| {
        let _ = fs::remove_dir_all(&stage_dir);
        format!("Gagal menyelesaikan folder backup: {e}")
    })?;

    let size_bytes = fs::metadata(final_dir.join("ocs.sqlite"))
        .map(|m| m.len())
        .unwrap_or(0);
    let created_at = Utc::now().to_rfc3339();

    if let Ok(mut cfg) = load_or_init_node_config(paths, app_version, verified_schema) {
        cfg.last_backup_at = Some(created_at.clone());
        cfg.last_backup_path = Some(final_dir.display().to_string());
        let _ = save_node_config(paths, &cfg);
    }

    log_event(
        paths,
        "INFO",
        &format!("Backup terverifikasi berhasil dibuat: {id} ({size_bytes} bytes)"),
    );

    Ok(BackupInfo {
        id,
        path: final_dir.display().to_string(),
        created_at,
        size_bytes,
        app_version: app_version.to_string(),
        schema_version: verified_schema,
        integrity_ok: true,
    })
}

pub fn list_backups(paths: &AppPaths) -> Vec<BackupInfo> {
    let mut items = Vec::new();
    let Ok(entries) = fs::read_dir(&paths.backups_dir) else {
        return items;
    };
    for entry in entries.flatten() {
        let dir = entry.path();
        if !dir.is_dir() {
            continue;
        }
        let name = entry.file_name().to_string_lossy().to_string();
        if name.starts_with('.') {
            continue;
        }
        let db_file = dir.join("ocs.sqlite");
        if !db_file.is_file() {
            continue;
        }
        let meta: Option<BackupMetadata> = fs::read_to_string(dir.join("metadata.json"))
            .ok()
            .and_then(|s| serde_json::from_str(&s).ok());
        let size_bytes = fs::metadata(&db_file).map(|m| m.len()).unwrap_or(0);
        items.push(BackupInfo {
            id: meta.as_ref().map(|m| m.id.clone()).unwrap_or(name),
            path: dir.display().to_string(),
            created_at: meta
                .as_ref()
                .map(|m| m.created_at.clone())
                .unwrap_or_default(),
            size_bytes,
            app_version: meta
                .as_ref()
                .map(|m| m.app_version.clone())
                .unwrap_or_else(|| "unknown".to_string()),
            schema_version: meta.as_ref().map(|m| m.schema_version).unwrap_or(0),
            integrity_ok: true,
        });
    }
    items.sort_by(|a, b| b.created_at.cmp(&a.created_at));
    items
}

pub fn export_backup_to(
    paths: &AppPaths,
    backup_dir: &Path,
    dest_file: &Path,
) -> Result<(), String> {
    let src_db = if backup_dir.is_dir() {
        backup_dir.join("ocs.sqlite")
    } else {
        backup_dir.to_path_buf()
    };
    verify_sqlite_database(&src_db)?;
    let bytes = fs::read(&src_db).map_err(|e| format!("Gagal membaca file backup: {e}"))?;
    atomic_write_bytes(dest_file, &bytes)?;
    log_event(
        paths,
        "INFO",
        &format!("Backup diekspor ke {}", dest_file.display()),
    );
    Ok(())
}

/// Restores a verified SQLite backup over the active database while backend is stopped.
/// Creates a pre-restore safety snapshot first so no data is lost if restore fails.
pub fn restore_backup_stopped(
    paths: &AppPaths,
    source_path: &Path,
    app_version: &str,
    schema_version: u32,
) -> Result<u32, String> {
    let source_db: PathBuf = if source_path.is_dir() {
        source_path.join("ocs.sqlite")
    } else {
        source_path.to_path_buf()
    };

    let restored_schema = verify_sqlite_database(&source_db)?;

    // Safety snapshot of current database before overwriting
    if paths.database_path.is_file() {
        create_consistent_backup(paths, "pre-restore", app_version, schema_version)?;
    }

    // Ensure no leftover WAL/SHM files exist before replacing
    for suffix in ["-wal", "-shm", "-journal"] {
        let sidecar = PathBuf::from(format!("{}{}", paths.database_path.display(), suffix));
        if sidecar.exists() {
            let _ = fs::remove_file(&sidecar);
        }
    }

    let bytes = fs::read(&source_db).map_err(|e| format!("Gagal membaca file backup: {e}"))?;
    atomic_write_bytes(&paths.database_path, &bytes)?;
    verify_sqlite_database(&paths.database_path)?;

    log_event(
        paths,
        "INFO",
        &format!(
            "Database berhasil dipulihkan dari {} (schema {})",
            source_db.display(),
            restored_schema
        ),
    );
    Ok(restored_schema)
}
