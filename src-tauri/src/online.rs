use crate::{backup, config, recovery, startup_log, updater_configured, Desktop};
use serde::Serialize;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;
use tauri::Manager;
use tauri_plugin_updater::{Update, UpdaterExt};

#[derive(Serialize)]
pub struct UpdateSummary {
    pub version: String,
    pub notes: String,
}

#[derive(Clone, Serialize, Default)]
pub struct Progress {
    stage: &'static str,
    downloaded: u64,
    total: Option<u64>,
}

struct Busy<'a>(&'a AtomicBool);
impl Drop for Busy<'_> {
    fn drop(&mut self) { self.0.store(false, Ordering::Release); }
}

fn emit(app: &tauri::AppHandle, stage: &'static str, downloaded: u64, total: Option<u64>) {
    let state = app.state::<Desktop>();
    if let Ok(mut progress) = state.update_progress.lock() {
        *progress = Progress { stage, downloaded, total };
    };
}

#[tauri::command]
pub fn online_update_progress(state: tauri::State<Desktop>) -> Progress {
    state.update_progress.lock().map(|p| p.clone()).unwrap_or_default()
}

pub fn enabled(app: &tauri::AppHandle) -> bool {
    updater_configured(app.config().plugins.0.get("updater"))
}

async fn find_update(app: &tauri::AppHandle) -> Result<Option<Update>, String> {
    if !enabled(app) {
        return Err("Server update belum dikonfigurasi pada build ini.".into());
    }
    let mut builder = app.updater_builder()
        .timeout(Duration::from_secs(15))
        .configure_client(|client| client
            .redirect(reqwest_updater::redirect::Policy::none())
            .connect_timeout(Duration::from_secs(15)));
    if option_env!("OCS_DEMO_UPDATER") == Some("1") {
        builder = builder.no_proxy();
    }
    let result = builder.build().map_err(|e| format!("Konfigurasi update tidak valid: {e}"))?
        .check().await.map_err(|e| format!("Tidak dapat memeriksa update: {e}"))?;
    if let Some(ref update) = result {
        if !crate::allowed_update_url(&update.download_url) {
            return Err("Alamat unduhan update tidak diizinkan.".into());
        }
        let current = semver::Version::parse(&update.current_version).map_err(|_| "Versi aplikasi tidak valid")?;
        let target = semver::Version::parse(&update.version).map_err(|_| "Versi update tidak valid")?;
        if target <= current {
            return Err("Downgrade atau versi yang sama tidak diizinkan.".into());
        }
    }
    Ok(result)
}

#[tauri::command]
pub async fn check_online_update(app: tauri::AppHandle) -> Result<Option<UpdateSummary>, String> {
    let state = app.state::<Desktop>();
    if state.update_busy.load(Ordering::Acquire) {
        return Err("Pembaruan sedang berjalan.".into());
    }
    Ok(find_update(&app).await?.map(|u| UpdateSummary {
        version: u.version,
        notes: u.body.unwrap_or_default(),
    }))
}

#[tauri::command]
pub async fn install_online_update(app: tauri::AppHandle, expected_version: String) -> Result<(), String> {
    let state = app.state::<Desktop>();
    state.update_busy.compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
        .map_err(|_| "Pembaruan sedang berjalan.")?;
    let _busy = Busy(&state.update_busy);
    if recovery::read_journal(&state.paths)?.is_some() {
        return Err("Selesaikan pemulihan update sebelumnya terlebih dahulu.".into());
    }
    let mut update = find_update(&app).await?.ok_or("Tidak ada pembaruan tersedia.")?;
    if update.version != expected_version {
        return Err("Versi update berubah. Periksa pembaruan kembali.".into());
    }
    if !state.backend.runtime_info().ready {
        return Err("Layanan lokal belum siap. Buka kembali OCS.".into());
    }
    // Keep the service running until the signed artifact has been downloaded and verified.
    // Large offline installers must remain downloadable on slower connections.
    update.timeout = Some(Duration::from_secs(3600));
    emit(&app, "downloading", 0, None);
    let mut downloaded = 0u64;
    let bytes = update.download(|chunk, total| {
        downloaded = downloaded.saturating_add(chunk as u64);
        emit(&app, "downloading", downloaded, total);
    }, || emit(&app, "verifying", 0, None))
        .await.map_err(|e| format!("Unduhan atau verifikasi tanda tangan gagal: {e}"))?;
    if bytes.len() > 1024 * 1024 * 1024 {
        return Err("Paket update melebihi batas ukuran.".into());
    }
    let handle = app.clone();
    tauri::async_runtime::spawn_blocking(move || {
        let state = handle.state::<Desktop>();
        let _operation = state.operation.lock().map_err(|_| "Operasi sedang terkunci")?;
        if recovery::read_journal(&state.paths)?.is_some() {
            return Err("Jurnal update lain masih tersedia.".into());
        }
        let current_version = handle.package_info().version.to_string();
        let cfg = config::load_or_init_node_config(&state.paths, &current_version, 2)?;
        let current_schema = backup::verify_sqlite_database(&state.paths.database_path)?;
        // This increment only supports a release with the same database schema.
        if current_schema != 2 {
            return Err("Schema database tidak didukung oleh jalur update ini.".into());
        }
        let free = crate::ocs_package::available_disk_space(&state.paths.data_dir);
        let required = (bytes.len() as u64).saturating_mul(4).saturating_add(256 * 1024 * 1024);
        if free < required { return Err("Ruang penyimpanan tidak mencukupi.".into()); }
        let now = chrono::Utc::now().to_rfc3339();
        let mut journal = recovery::UpdateJournal {
            update_id: uuid::Uuid::new_v4().to_string(),
            method: "online".into(),
            state: recovery::UpdateState::BackingUp,
            previous_version: current_version.clone(),
            previous_sequence: cfg.release_sequence,
            previous_schema: current_schema,
            target_version: update.version.clone(),
            target_sequence: cfg.release_sequence.checked_add(1).ok_or("Release sequence overflow")?,
            target_schema: current_schema,
            backup_path: None,
            staging_path: None,
            error_message: None,
            started_at: now.clone(),
            updated_at: now,
        };
        recovery::write_journal(&state.paths, &mut journal)?;
        emit(&handle, "preparing", 0, None);
        // Strict shutdown: an update must not proceed after a forced kill or an uncertain exit.
        let prepare = (|| -> Result<(), String> {
            state.backend.stop_for_update(&state.paths)?;
            let backup = backup::create_consistent_backup(
                &state.paths, "pre-update", &current_version, current_schema)?;
            if !backup.integrity_ok { return Err("Backup database gagal diverifikasi.".into()); }
            journal.backup_path = Some(backup.path);
            journal.state = recovery::UpdateState::ReadyToInstall;
            recovery::write_journal(&state.paths, &mut journal)?;
            // Keep a persistent journal until the new application has successfully started.
            journal.state = recovery::UpdateState::Installing;
            recovery::write_journal(&state.paths, &mut journal)?;
            Ok(())
        })();
        if let Err(e) = prepare {
            return fail_before_install(&state, &mut journal, &current_version, e);
        }
        emit(&handle, "installing", 0, None);
        // Tauri re-verifies the signature, launches NSIS and exits the current process on Windows.
        match update.install(&bytes) {
            Ok(()) => Ok(()),
            Err(e) => fail_before_install(&state, &mut journal, &current_version, format!("Installer tidak dapat dijalankan: {e}")),
        }
    }).await.map_err(|_| "Proses persiapan update gagal.".to_string())?
}

fn fail_before_install(
    state: &Desktop,
    journal: &mut recovery::UpdateJournal,
    current_version: &str,
    error: String,
) -> Result<(), String> {
    startup_log("Update cancelled before installer launch");
    config::log_event(&state.paths, "ERROR", &error);
    config::append_update_history(&state.paths, config::UpdateHistoryEntry {
        id: journal.update_id.clone(),
        previous_version: journal.previous_version.clone(),
        installed_version: current_version.into(),
        previous_schema: journal.previous_schema,
        target_schema: journal.target_schema,
        update_date: chrono::Utc::now().to_rfc3339(),
        update_method: "online".into(),
        status: "failed".into(),
        failure_reason: Some(error.clone()),
    })?;
    recovery::clear_journal(&state.paths)?;
    if !state.backend.runtime_info().ready {
        state.backend.start(&state.paths, current_version)?;
    }
    Err(error)
}
