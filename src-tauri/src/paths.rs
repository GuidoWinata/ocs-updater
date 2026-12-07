use std::fs;
use std::path::{Component, Path, PathBuf};
use tauri::{AppHandle, Manager};

#[cfg(test)]
mod tests {
    use super::is_safe_relative_path;
    #[test]
    fn rejects_windows_and_archive_path_ambiguities() {
        for path in [
            "../evil.exe",
            "/absolute",
            "C:/evil",
            "a\\b",
            "a/./b",
            "a//b",
            "a/",
            "CON.txt",
            "aux",
            "a/file.",
            "a/file ",
            "file:stream",
            "a/../b",
        ] {
            assert!(!is_safe_relative_path(path), "accepted {path}");
        }
        assert!(is_safe_relative_path("payload/OCS_1.1.0_x64_setup.exe"));
    }
}

#[derive(Debug, Clone)]
pub struct AppPaths {
    pub data_dir: PathBuf,
    pub database_dir: PathBuf,
    pub database_path: PathBuf,
    pub content_dir: PathBuf,
    pub backups_dir: PathBuf,
    pub updates_dir: PathBuf,
    pub staging_dir: PathBuf,
    pub history_dir: PathBuf,
    pub recovery_dir: PathBuf,
    pub logs_dir: PathBuf,
    pub config_dir: PathBuf,
    pub resource_dir: PathBuf,
    pub migrations_dir: PathBuf,
}

impl AppPaths {
    pub fn resolve(app: &AppHandle) -> Result<Self, String> {
        let data_dir = if let Ok(custom) = std::env::var("OCS_DATA_DIR") {
            let trimmed = custom.trim();
            if !trimmed.is_empty() {
                PathBuf::from(trimmed)
            } else {
                app.path()
                    .app_local_data_dir()
                    .map_err(|e| format!("Gagal menentukan direktori data aplikasi: {e}"))?
            }
        } else {
            app.path()
                .app_local_data_dir()
                .map_err(|e| format!("Gagal menentukan direktori data aplikasi: {e}"))?
        };

        let resource_dir = app
            .path()
            .resource_dir()
            .unwrap_or_else(|_| PathBuf::from("."));

        let migrations_dir = resolve_migrations_dir(&resource_dir);

        let paths = Self {
            database_dir: data_dir.join("database"),
            database_path: data_dir.join("database").join("ocs.sqlite"),
            content_dir: data_dir.join("content"),
            backups_dir: data_dir.join("backups"),
            updates_dir: data_dir.join("updates"),
            staging_dir: data_dir.join("updates").join("staging"),
            history_dir: data_dir.join("updates").join("history"),
            recovery_dir: data_dir.join("recovery"),
            logs_dir: data_dir.join("logs"),
            config_dir: data_dir.join("config"),
            data_dir,
            resource_dir,
            migrations_dir,
        };

        paths.ensure_directories()?;
        Ok(paths)
    }

    pub fn ensure_directories(&self) -> Result<(), String> {
        let dirs = [
            &self.data_dir,
            &self.database_dir,
            &self.content_dir,
            &self.content_dir.join("videos"),
            &self.content_dir.join("images"),
            &self.content_dir.join("audio"),
            &self.content_dir.join("documents"),
            &self.backups_dir,
            &self.updates_dir,
            &self.staging_dir,
            &self.history_dir,
            &self.recovery_dir,
            &self.logs_dir,
            &self.config_dir,
        ];
        for dir in dirs {
            fs::create_dir_all(dir)
                .map_err(|e| format!("Gagal membuat direktori {}: {e}", dir.display()))?;
        }
        Ok(())
    }

    pub fn update_journal_path(&self) -> PathBuf {
        self.recovery_dir.join("update-state.json")
    }

    pub fn lock_file_path(&self) -> PathBuf {
        self.recovery_dir.join("ocs.lock")
    }

    pub fn node_config_path(&self) -> PathBuf {
        self.config_dir.join("node.json")
    }

    pub fn update_history_path(&self) -> PathBuf {
        self.history_dir.join("history.json")
    }
}

fn resolve_migrations_dir(resource_dir: &Path) -> PathBuf {
    let candidates = [
        resource_dir.join("migrations"),
        resource_dir.join("resources").join("migrations"),
        PathBuf::from("src-tauri/resources/migrations"),
        PathBuf::from("backend/migrations"),
        PathBuf::from("../backend/migrations"),
    ];
    for c in candidates {
        if c.is_dir() {
            return c;
        }
    }
    resource_dir.join("migrations")
}

/// Validates that a relative path has no traversal (`..`), prefixes, or Windows reserved names.
pub fn is_safe_relative_path(rel: &str) -> bool {
    if rel.is_empty() || rel.len() > 220 || rel.contains('\0') || rel.contains('\\') {
        return false;
    }
    if rel
        .split('/')
        .any(|segment| segment.is_empty() || segment == "." || segment == "..")
    {
        return false;
    }
    let path = Path::new(rel);
    for comp in path.components() {
        match comp {
            Component::Normal(seg) => {
                let s = match seg.to_str() {
                    Some(v) => v,
                    None => return false,
                };
                if s.is_empty() || s.ends_with('.') || s.ends_with(' ') {
                    return false;
                }
                if !s
                    .chars()
                    .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-' | ' '))
                {
                    return false;
                }
                if s.starts_with('.') {
                    return false;
                }
                let stem = s.split('.').next().unwrap_or("").to_ascii_uppercase();
                if matches!(
                    stem.as_str(),
                    "CON"
                        | "PRN"
                        | "AUX"
                        | "NUL"
                        | "COM1"
                        | "COM2"
                        | "COM3"
                        | "COM4"
                        | "COM5"
                        | "COM6"
                        | "COM7"
                        | "COM8"
                        | "COM9"
                        | "LPT1"
                        | "LPT2"
                        | "LPT3"
                        | "LPT4"
                        | "LPT5"
                        | "LPT6"
                        | "LPT7"
                        | "LPT8"
                        | "LPT9"
                ) {
                    return false;
                }
            }
            _ => return false,
        }
    }
    true
}

/// Safely migrates an existing legacy Go-PoC database from %LOCALAPPDATA%\Programs\OCS-Demo\node\data\ocs.sqlite
/// if the new persistent database does not yet exist. Original data is never removed.
pub fn migrate_legacy_database_if_present(paths: &AppPaths) -> Result<Option<PathBuf>, String> {
    if paths.database_path.exists() {
        return Ok(None);
    }

    let mut legacy_candidates: Vec<PathBuf> = Vec::new();
    if let Ok(local_app_data) = std::env::var("LOCALAPPDATA") {
        legacy_candidates.push(
            PathBuf::from(local_app_data)
                .join("Programs")
                .join("OCS-Demo")
                .join("node")
                .join("data")
                .join("ocs.sqlite"),
        );
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            legacy_candidates.push(dir.join("node").join("data").join("ocs.sqlite"));
        }
    }

    for candidate in legacy_candidates {
        if !candidate.is_file() {
            continue;
        }
        // Check for active SQLite sidecar files before migrating
        for suffix in ["-wal", "-shm", "-journal"] {
            let sidecar = PathBuf::from(format!("{}{}", candidate.display(), suffix));
            if sidecar.exists() {
                return Err(format!(
                    "Database lama ({}) masih memiliki file transaksi aktif ({}). Tutup aplikasi OCS lama terlebih dahulu.",
                    candidate.display(),
                    sidecar.display()
                ));
            }
        }
        // Verify source integrity via read-only SQLite open before copying
        let conn = rusqlite::Connection::open_with_flags(
            &candidate,
            rusqlite::OpenFlags::SQLITE_OPEN_READ_ONLY,
        )
        .map_err(|e| format!("Gagal membuka database lama {}: {e}", candidate.display()))?;
        let integrity: String = conn
            .query_row("PRAGMA integrity_check", [], |row| row.get(0))
            .map_err(|e| format!("Gagal memeriksa integritas database lama: {e}"))?;
        if integrity != "ok" {
            return Err("Database lama gagal pemeriksaan integritas".to_string());
        }
        drop(conn);

        let tmp = paths.database_dir.join(".legacy-migrate.tmp");
        let _ = fs::remove_file(&tmp);
        fs::copy(&candidate, &tmp).map_err(|e| format!("Gagal menyalin database lama: {e}"))?;
        fs::rename(&tmp, &paths.database_path)
            .map_err(|e| format!("Gagal mengaktifkan database hasil migrasi: {e}"))?;
        return Ok(Some(candidate));
    }

    Ok(None)
}
