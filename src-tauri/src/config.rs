use crate::paths::AppPaths;
use chrono::Utc;
use serde::{Deserialize, Serialize};
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::PathBuf;
use uuid::Uuid;

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn replaces_existing_metadata_without_deleting_first() {
        let dir = std::env::temp_dir().join(format!("ocs-atomic-{}", Uuid::new_v4()));
        fs::create_dir(&dir).unwrap();
        let file = dir.join("journal.json");
        atomic_write_bytes(&file, b"old").unwrap();
        atomic_write_bytes(&file, b"new").unwrap();
        assert_eq!(fs::read(&file).unwrap(), b"new");
        fs::remove_file(file).unwrap();
        fs::remove_dir(dir).unwrap();
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NodeConfig {
    pub node_id: String,
    pub app_version: String,
    pub release_sequence: u32,
    pub schema_version: u32,
    pub content_version: String,
    pub release_server_url: String,
    pub allow_insecure_http: bool,
    pub last_backup_at: Option<String>,
    pub last_backup_path: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReleaseServerResource {
    pub release_server_url: String,
    #[serde(default)]
    pub allow_insecure_http: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateHistoryEntry {
    pub id: String,
    pub previous_version: String,
    pub installed_version: String,
    pub previous_schema: u32,
    pub target_schema: u32,
    pub update_date: String,
    pub update_method: String,
    pub status: String,
    pub failure_reason: Option<String>,
}

pub fn atomic_write_bytes(path: &std::path::Path, bytes: &[u8]) -> Result<(), String> {
    let parent = path
        .parent()
        .ok_or_else(|| "Path tidak memiliki direktori induk".to_string())?;
    fs::create_dir_all(parent).map_err(|e| format!("Gagal membuat direktori: {e}"))?;
    let tmp = parent.join(format!(".tmp-{}", Uuid::new_v4()));
    {
        let mut f = OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&tmp)
            .map_err(|e| format!("Gagal membuat file sementara: {e}"))?;
        f.write_all(bytes)
            .map_err(|e| format!("Gagal menulis file: {e}"))?;
        f.sync_all()
            .map_err(|e| format!("Gagal sinkronisasi disk: {e}"))?;
    }
    replace_file(&tmp, path).map_err(|e| {
        let _ = fs::remove_file(&tmp);
        format!("Gagal menyimpan file {}: {e}", path.display())
    })
}

pub(crate) fn replace_file(source: &std::path::Path, target: &std::path::Path) -> std::io::Result<()> {
    #[cfg(windows)]
    {
        use std::os::windows::ffi::OsStrExt;
        use windows_sys::Win32::Storage::FileSystem::{
            MoveFileExW, MOVEFILE_REPLACE_EXISTING, MOVEFILE_WRITE_THROUGH,
        };
        // Canonicalize the parent so Win32 gets an extended-length path without
        // following the final entry being replaced.
        let wide = |path: &std::path::Path| -> std::io::Result<Vec<u16>> {
            let parent = path.parent().ok_or(std::io::ErrorKind::InvalidInput)?;
            let name = path.file_name().ok_or(std::io::ErrorKind::InvalidInput)?;
            Ok(parent.canonicalize()?.join(name).as_os_str().encode_wide().chain(Some(0)).collect())
        };
        let source = wide(source)?;
        let target = wide(target)?;
        if unsafe {
            MoveFileExW(
                source.as_ptr(),
                target.as_ptr(),
                MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH,
            )
        } == 0
        {
            return Err(std::io::Error::last_os_error());
        }
        Ok(())
    }
    #[cfg(not(windows))]
    {
        fs::rename(source, target)
    }
}

pub fn load_or_init_node_config(
    paths: &AppPaths,
    bundled_version: &str,
    default_schema: u32,
) -> Result<NodeConfig, String> {
    let config_path = paths.node_config_path();
    let default_server = load_default_release_server(paths);

    if config_path.is_file() {
        let raw = fs::read_to_string(&config_path)
            .map_err(|e| format!("Gagal membaca konfigurasi node: {e}"))?;
        let mut cfg: NodeConfig =
            serde_json::from_str(&raw).map_err(|e| format!("Konfigurasi node rusak: {e}"))?;
        if cfg.node_id.trim().is_empty() {
            cfg.node_id = Uuid::new_v4().to_string();
        }
        if cfg.release_server_url.trim().is_empty() {
            cfg.release_server_url = default_server.release_server_url;
            cfg.allow_insecure_http = default_server.allow_insecure_http;
        }
        return Ok(cfg);
    }

    let cfg = NodeConfig {
        node_id: Uuid::new_v4().to_string(),
        app_version: bundled_version.to_string(),
        release_sequence: version_to_default_sequence(bundled_version),
        schema_version: default_schema,
        content_version: "2026.12.01".to_string(),
        release_server_url: default_server.release_server_url,
        allow_insecure_http: default_server.allow_insecure_http,
        last_backup_at: None,
        last_backup_path: None,
    };
    save_node_config(paths, &cfg)?;
    Ok(cfg)
}

pub fn save_node_config(paths: &AppPaths, cfg: &NodeConfig) -> Result<(), String> {
    let json = serde_json::to_vec_pretty(cfg)
        .map_err(|e| format!("Gagal serialisasi konfigurasi node: {e}"))?;
    atomic_write_bytes(&paths.node_config_path(), &json)
}

fn version_to_default_sequence(version: &str) -> u32 {
    if let Ok(v) = semver::Version::parse(version) {
        (v.major as u32) * 10000 + (v.minor as u32) * 100 + (v.patch as u32) + 1
    } else {
        1
    }
}

fn load_default_release_server(paths: &AppPaths) -> ReleaseServerResource {
    let candidates = [
        paths.config_dir.join("release-server.json"),
        paths.resource_dir.join("release-server.json"),
        PathBuf::from("src-tauri/resources/release-server.json"),
    ];
    for c in candidates {
        if let Ok(raw) = fs::read_to_string(&c) {
            if let Ok(parsed) = serde_json::from_str::<ReleaseServerResource>(&raw) {
                return parsed;
            }
        }
    }
    ReleaseServerResource {
        release_server_url: "http://127.0.0.1:8091".to_string(),
        allow_insecure_http: true,
    }
}

pub fn load_trusted_public_key(paths: &AppPaths) -> Result<[u8; 32], String> {
    // Trust anchor is compiled into the desktop executable; writable user configuration
    // must never replace the publisher's signing identity.
    let _ = paths;
    if let Some(key) = option_env!("OCS_OFFLINE_PUBLIC_KEY") {
        let decoded = hex::decode(key.trim()).map_err(|_| "Kunci publik build tidak valid")?;
        return decoded
            .try_into()
            .map_err(|_| "Kunci publik build harus 32 byte".to_string());
    }
    Err("Kunci verifikasi pembaruan belum dikonfigurasi pada build ini.".into())
}

pub fn load_update_history(paths: &AppPaths) -> Vec<UpdateHistoryEntry> {
    let path = paths.update_history_path();
    let Ok(raw) = fs::read_to_string(&path) else {
        return Vec::new();
    };
    serde_json::from_str(&raw).unwrap_or_default()
}

pub fn append_update_history(paths: &AppPaths, entry: UpdateHistoryEntry) -> Result<(), String> {
    let mut items = load_update_history(paths);
    items.retain(|item| item.id != entry.id);
    items.insert(0, entry);
    if items.len() > 200 {
        items.truncate(200);
    }
    let json = serde_json::to_vec_pretty(&items)
        .map_err(|e| format!("Gagal serialisasi riwayat update: {e}"))?;
    atomic_write_bytes(&paths.update_history_path(), &json)
}

/// Redacts sensitive tokens/secrets before writing diagnostic logs.
pub fn redact_sensitive(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for token in input.split_whitespace() {
        let lower = token.to_ascii_lowercase();
        if lower.contains("token=") || lower.contains("private") || lower.contains("secret=") {
            out.push_str("[REDACTED]");
        } else if token.len() >= 64 && token.chars().all(|c| c.is_ascii_hexdigit()) {
            out.push_str("[REDACTED_HEX]");
        } else {
            out.push_str(token);
        }
        out.push(' ');
    }
    out.trim_end().to_string()
}

pub fn log_event(paths: &AppPaths, level: &str, message: &str) {
    let sanitized = redact_sensitive(message);
    let line = format!("[{}] [{}] {}\n", Utc::now().to_rfc3339(), level, sanitized);
    let log_path = paths.logs_dir.join("desktop.log");
    if let Ok(mut f) = OpenOptions::new().create(true).append(true).open(log_path) {
        let _ = f.write_all(line.as_bytes());
    }
}
