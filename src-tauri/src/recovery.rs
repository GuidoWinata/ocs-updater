use crate::backup::restore_backup_stopped;
use crate::config::{append_update_history, atomic_write_bytes, log_event, UpdateHistoryEntry};
use crate::paths::AppPaths;
use chrono::Utc;
use fs2::FileExt;
use serde::{Deserialize, Serialize};
use std::fs::{self, File, OpenOptions};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum UpdateState {
    Pending,
    Validating,
    Staged,
    BackingUp,
    ReadyToInstall,
    Installing,
    Migrating,
    Verifying,
    Completed,
    Failed,
    RecoveryRequired,
    RolledBack,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateJournal {
    pub update_id: String,
    pub method: String,
    pub state: UpdateState,
    pub previous_version: String,
    pub previous_sequence: u32,
    pub previous_schema: u32,
    pub target_version: String,
    pub target_sequence: u32,
    pub target_schema: u32,
    pub backup_path: Option<String>,
    pub staging_path: Option<String>,
    pub error_message: Option<String>,
    pub started_at: String,
    pub updated_at: String,
}

pub struct ProcessLock {
    _file: File,
}

pub fn acquire_process_lock(paths: &AppPaths) -> Result<ProcessLock, String> {
    let lock_path = paths.lock_file_path();
    let file = OpenOptions::new()
        .create(true)
        .read(true)
        .write(true)
        .open(&lock_path)
        .map_err(|e| format!("Gagal membuka file kunci aplikasi: {e}"))?;
    file.try_lock_exclusive()
        .map_err(|_| "Aplikasi OCS atau proses pembaruan lain sedang berjalan.".to_string())?;
    Ok(ProcessLock { _file: file })
}

pub fn read_journal(paths: &AppPaths) -> Result<Option<UpdateJournal>, String> {
    let path = paths.update_journal_path();
    if !path.is_file() {
        return Ok(None);
    }
    let raw =
        fs::read_to_string(&path).map_err(|e| format!("Gagal membaca jurnal pembaruan: {e}"))?;
    let journal: UpdateJournal =
        serde_json::from_str(&raw).map_err(|e| format!("Jurnal pembaruan rusak: {e}"))?;
    Ok(Some(journal))
}

pub fn write_journal(paths: &AppPaths, journal: &mut UpdateJournal) -> Result<(), String> {
    journal.updated_at = Utc::now().to_rfc3339();
    let json = serde_json::to_vec_pretty(journal)
        .map_err(|e| format!("Gagal serialisasi jurnal pembaruan: {e}"))?;
    atomic_write_bytes(&paths.update_journal_path(), &json)
}

pub fn clear_journal(paths: &AppPaths) -> Result<(), String> {
    let path = paths.update_journal_path();
    if path.exists() {
        fs::remove_file(&path).map_err(|e| format!("Gagal menghapus jurnal pembaruan: {e}"))?;
    }
    Ok(())
}

/// Checks if an interrupted update exists at startup.
/// Returns `Ok(Some(journal))` when recovery intervention or post-installer verification is required.
pub fn inspect_startup_recovery(
    paths: &AppPaths,
    running_version: &str,
) -> Result<Option<UpdateJournal>, String> {
    let Some(mut journal) = read_journal(paths)? else {
        return Ok(None);
    };

    match journal.state {
        UpdateState::Completed | UpdateState::RolledBack => {
            clear_journal(paths)?;
            Ok(None)
        }
        UpdateState::Installing if running_version == journal.target_version => {
            // New binary has launched after installer finished; proceed to migration & verification.
            journal.state = UpdateState::Migrating;
            write_journal(paths, &mut journal)?;
            Ok(Some(journal))
        }
        UpdateState::Pending
        | UpdateState::Validating
        | UpdateState::Staged
        | UpdateState::BackingUp
        | UpdateState::ReadyToInstall
        | UpdateState::Installing if running_version == journal.previous_version => {
            // The installation marker is checked before startup. If it is absent and the old
            // executable is still running, the installer did not begin replacing its payload.
            // Start_backend still enforces matching sidecar version and database health.
            append_update_history(paths, UpdateHistoryEntry {
                id: journal.update_id.clone(),
                previous_version: journal.previous_version.clone(),
                installed_version: running_version.into(),
                previous_schema: journal.previous_schema,
                target_schema: journal.target_schema,
                update_date: Utc::now().to_rfc3339(),
                update_method: journal.method.clone(),
                status: "failed".into(),
                failure_reason: Some("Pembaruan dibatalkan sebelum versi baru aktif.".into()),
            })?;
            clear_journal(paths)?;
            Ok(None)
        }
        UpdateState::Pending
        | UpdateState::Validating
        | UpdateState::Staged
        | UpdateState::BackingUp
        | UpdateState::ReadyToInstall
        | UpdateState::Installing
        | UpdateState::Migrating
        | UpdateState::Verifying
        | UpdateState::Failed
        | UpdateState::RecoveryRequired => {
            journal.state = UpdateState::RecoveryRequired;
            if journal.error_message.is_none() {
                journal.error_message = Some(
                    "Pembaruan terputus saat proses instalasi atau migrasi database. Gunakan pemulihan backup untuk mengembalikan kondisi aman."
                        .to_string(),
                );
            }
            write_journal(paths, &mut journal)?;
            Ok(Some(journal))
        }
    }
}

pub fn complete_journal_success(
    paths: &AppPaths,
    journal: &mut UpdateJournal,
) -> Result<(), String> {
    append_update_history(
        paths,
        UpdateHistoryEntry {
            id: journal.update_id.clone(),
            previous_version: journal.previous_version.clone(),
            installed_version: journal.target_version.clone(),
            previous_schema: journal.previous_schema,
            target_schema: journal.target_schema,
            update_date: Utc::now().to_rfc3339(),
            update_method: journal.method.clone(),
            status: "completed".to_string(),
            failure_reason: None,
        },
    )?;
    journal.state = UpdateState::Completed;
    write_journal(paths, journal)?;
    clear_journal(paths)?;
    Ok(())
}

pub fn recover_from_journal(paths: &AppPaths) -> Result<String, String> {
    let Some(mut journal) = read_journal(paths)? else {
        return Ok("Tidak ada pembaruan tertunda yang perlu dipulihkan.".to_string());
    };

    if journal.previous_version != env!("CARGO_PKG_VERSION") {
        return Err(
            "Instal kembali versi aplikasi sebelumnya sebelum memulihkan database yang kompatibel."
                .into(),
        );
    }
    let backup_dir = journal
        .backup_path
        .as_ref()
        .ok_or("Backup pra-pembaruan tidak tercatat; pemulihan dihentikan.")?;
    let backup_path =
        std::fs::canonicalize(backup_dir).map_err(|_| "Backup pra-pembaruan tidak ditemukan")?;
    let backups_root = std::fs::canonicalize(&paths.backups_dir)
        .map_err(|_| "Direktori backup tidak ditemukan")?;
    if !backup_path.starts_with(&backups_root) || backup_path == backups_root {
        return Err("Lokasi backup tidak diizinkan.".into());
    }

    if let Some(ref backup_dir) = journal.backup_path {
        let backup_path = std::path::Path::new(backup_dir);
        if backup_path.exists() {
            restore_backup_stopped(
                paths,
                backup_path,
                &journal.previous_version,
                journal.previous_schema,
            )?;
        }
    }

    // Retain staged artifacts for diagnosis; journal paths never authorize deletion.

    journal.state = UpdateState::RolledBack;
    let reason = journal
        .error_message
        .clone()
        .unwrap_or_else(|| "Dipulihkan dari backup pra-pembaruan".to_string());
    let _ = append_update_history(
        paths,
        UpdateHistoryEntry {
            id: Uuid::new_v4().to_string(),
            previous_version: journal.previous_version.clone(),
            installed_version: journal.target_version.clone(),
            previous_schema: journal.previous_schema,
            target_schema: journal.target_schema,
            update_date: Utc::now().to_rfc3339(),
            update_method: journal.method.clone(),
            status: "rolled_back".to_string(),
            failure_reason: Some(reason),
        },
    );
    clear_journal(paths)?;
    log_event(
        paths,
        "INFO",
        "Pemulihan pembaruan berhasil diselesaikan; database dikembalikan ke backup pra-update.",
    );
    Ok("Pemulihan selesai. Database telah dikembalikan ke backup sebelum pembaruan.".to_string())
}
