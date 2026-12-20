mod backup;
mod content;
mod online;
mod config;
mod ocs_package;
mod paths;
mod recovery;
mod sidecar;

use std::sync::Mutex;
use tauri::Manager;
use tauri_plugin_dialog::DialogExt;

struct Desktop {
    paths: paths::AppPaths,
    backend: sidecar::SidecarManager,
    content: content::Content,
    operation: Mutex<()>,
    update_busy: std::sync::atomic::AtomicBool,
    update_progress: Mutex<online::Progress>,
    _lock: recovery::ProcessLock,
}

#[tauri::command]
async fn inspect_offline_update(
    app: tauri::AppHandle,
) -> Result<Option<ocs_package::OcsInspection>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<Desktop>();
        let _operation = state
            .operation
            .lock()
            .map_err(|_| "Operasi sedang terkunci")?;
        if state.update_busy.load(std::sync::atomic::Ordering::Acquire) { return Err("Pembaruan sedang berjalan.".into()); }
        let key = config::load_trusted_public_key(&state.paths)?;
        let Some(file) = app
            .dialog()
            .file()
            .add_filter("OCS Update", &["ocs"])
            .blocking_pick_file()
        else {
            return Ok(None);
        };
        let source = file
            .into_path()
            .map_err(|_| "Pilih file lokal dari perangkat ini")?;
        if source.extension().and_then(|s| s.to_str()) != Some("ocs") {
            return Err("Pilih paket dengan ekstensi .ocs".into());
        }
        let cfg = config::load_or_init_node_config(
            &state.paths,
            &app.package_info().version.to_string(),
            2,
        )?;
        // Copy to unique local staging before validation; never execute from removable media.
        let staging = state
            .paths
            .staging_dir
            .join(uuid::Uuid::new_v4().to_string());
        std::fs::create_dir(&staging).map_err(|_| "Tidak dapat membuat staging lokal")?;
        let local = staging.join("package.ocs");
        let size = std::fs::metadata(&source)
            .map_err(|_| "Paket tidak dapat dibaca")?
            .len();
        if size > 1024 * 1024 * 1024
            || ocs_package::available_disk_space(&staging)
                < size.saturating_mul(3).saturating_add(150 * 1024 * 1024)
        {
            return Err(
                "Ukuran paket terlalu besar atau ruang penyimpanan tidak mencukupi.".into(),
            );
        }
        std::fs::copy(source, &local).map_err(|_| "Gagal menyalin paket ke penyimpanan lokal")?;
        ocs_package::inspect_ocs_package(&local, &key, &cfg, &staging).map(Some)
    })
    .await
    .map_err(|_| "Pemeriksaan paket gagal. Periksa log aplikasi.".to_string())?
}

#[tauri::command]
fn backend_status(state: tauri::State<Desktop>) -> sidecar::BackendRuntimeInfo {
    state.backend.runtime_info()
}

#[tauri::command]
async fn start_backend(app: tauri::AppHandle) -> Result<sidecar::BackendRuntimeInfo, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<Desktop>();
        let _operation = state.operation.lock().map_err(|_| "Operasi sedang terkunci")?;
        if state.update_busy.load(std::sync::atomic::Ordering::Acquire) { return Err("Pembaruan sedang berjalan.".into()); }
        if state.backend.runtime_info().ready { return Ok(state.backend.runtime_info()); }
        let version = app.package_info().version.to_string();
        if let Some(journal) = recovery::inspect_startup_recovery(&state.paths, &version)? {
            if journal.state != recovery::UpdateState::Migrating {
                return Err("Pembaruan sebelumnya terputus. Periksa backup dan jurnal pemulihan sebelum melanjutkan.".into());
            }
        }
        paths::migrate_legacy_database_if_present(&state.paths)?;
        let mut cfg = config::load_or_init_node_config(&state.paths, &version, 2)?;
        if state.paths.database_path.exists() {
            let schema = backup::verify_sqlite_database(&state.paths.database_path)?;
            if schema < 2 {
                backup::create_consistent_backup(&state.paths, "pre-migration", &cfg.app_version, schema)?;
            }
        }
        let result = state.backend.start(&state.paths, &version)?;
        if result.version.as_deref() != Some(version.as_str()) || result.schema != Some(2) {
            state.backend.stop(&state.paths)?;
            return Err("Versi layanan tidak sesuai dengan aplikasi. Instal ulang paket resmi OCS.".into());
        }
        cfg.app_version = version;
        cfg.schema_version = 2;
        if let Some(journal) = recovery::read_journal(&state.paths)? {
            if journal.target_version != cfg.app_version || journal.target_schema != cfg.schema_version {
                state.backend.stop(&state.paths)?;
                return Err("Versi aplikasi atau schema tidak cocok dengan jurnal pembaruan. Pemulihan diperlukan.".into());
            }
            cfg.release_sequence = journal.target_sequence;
        }
        config::save_node_config(&state.paths, &cfg)?;
        if let Some(mut journal) = recovery::read_journal(&state.paths)? {
            recovery::complete_journal_success(&state.paths, &mut journal)?;
        }
        Ok(result)
    }).await.map_err(|_| "Layanan gagal diinisialisasi. Periksa log aplikasi.".to_string())?
}

#[tauri::command]
async fn create_backup(app: tauri::AppHandle) -> Result<backup::BackupInfo, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<Desktop>();
        let _operation = state
            .operation
            .lock()
            .map_err(|_| "Operasi sedang terkunci")?;
        let cfg = config::load_or_init_node_config(
            &state.paths,
            &app.package_info().version.to_string(),
            2,
        )?;
        backup::create_consistent_backup(
            &state.paths,
            "manual",
            &cfg.app_version,
            cfg.schema_version,
        )
    })
    .await
    .map_err(|_| "Backup gagal. Periksa log aplikasi.".to_string())?
}

#[tauri::command]
fn application_info(app: tauri::AppHandle) -> Result<serde_json::Value, String> {
    let state = app.state::<Desktop>();
    Ok(serde_json::json!({
        "name": "One Click School", "version": app.package_info().version.to_string(),
        "online_updater_enabled": online::enabled(&app),
        "schema": backup::verify_sqlite_database(&state.paths.database_path).ok(),
        "os": std::env::consts::OS, "architecture": std::env::consts::ARCH,
        "backups": backup::list_backups(&state.paths),
        "history": config::load_update_history(&state.paths),
        "recovery": recovery::read_journal(&state.paths)?
    }))
}

fn allowed_update_url(url: &url::Url) -> bool {
    url.scheme() == "https" || (option_env!("OCS_DEMO_UPDATER") == Some("1")
        && url.scheme() == "http" && url.host_str() == Some("127.0.0.1"))
}

fn updater_configured(raw: Option<&serde_json::Value>) -> bool {
    let Some(raw) = raw else { return false };
    let Ok(config) = serde_json::from_value::<tauri_plugin_updater::Config>(raw.clone()) else {
        return false;
    };
    !config.pubkey.trim().is_empty()
        && !config.endpoints.is_empty()
        && !config.dangerous_accept_invalid_certs
        && !config.dangerous_accept_invalid_hostnames
        && !config.allow_downgrades
        && config.require_signed_version
        && config.endpoints.iter().all(allowed_update_url)
        && (!config.dangerous_insecure_transport_protocol
            || (option_env!("OCS_DEMO_UPDATER") == Some("1")
                && config.endpoints.iter().all(|u| u.scheme() == "http" && u.host_str() == Some("127.0.0.1"))))
}

fn startup_log(message: &str) {
    use std::io::Write;
    let root = std::env::var_os("OCS_DATA_DIR")
        .filter(|value| !value.is_empty())
        .map(std::path::PathBuf::from)
        .or_else(|| std::env::var_os("LOCALAPPDATA").map(|p| {
            std::path::PathBuf::from(p).join("school.oneclick.ocs")
        }))
        .unwrap_or_else(|| std::env::temp_dir().join("school.oneclick.ocs"));
    let logs = root.join("logs");
    if std::fs::create_dir_all(&logs).is_ok() {
        if let Ok(mut file) = std::fs::OpenOptions::new().create(true).append(true)
            .open(logs.join("startup.log")) {
            let _ = writeln!(file, "{} {}", chrono::Utc::now().to_rfc3339(), message);
        }
    }
    eprintln!("{message}");
}

#[cfg(test)]
mod startup_tests {
    use super::updater_configured;
    use serde_json::json;

    #[test]
    fn online_updater_requires_explicit_configuration() {
        assert!(!updater_configured(None));
        assert!(!updater_configured(Some(&json!(null))));
        assert!(!updater_configured(Some(&json!({}))));
        assert!(!updater_configured(Some(&json!({"pubkey": "", "endpoints": ["https://example.com/update"]}))));
        assert!(!updater_configured(Some(&json!({"pubkey": "test-key", "endpoints": []}))));
        assert!(!updater_configured(Some(&json!({"pubkey": "test-key", "endpoints": ["http://example.com/update"]}))));
        assert!(!updater_configured(Some(&json!({"pubkey": "test-key", "endpoints": ["https://example.com/update"]}))));
        assert!(updater_configured(Some(&json!({"pubkey": "test-key", "endpoints": ["https://example.com/update"], "requireSignedVersion": true}))));
        assert!(!updater_configured(Some(&json!({"pubkey": "test-key", "endpoints": ["http://example.com/update"], "requireSignedVersion": true, "dangerousInsecureTransportProtocol": true}))));
    }
}

pub fn run() {
    startup_log("Starting OCS desktop");
    if std::env::current_exe().ok().and_then(|exe| exe.parent().map(|dir| dir.join(".ocs-installing"))).is_some_and(|p| p.exists()) {
        startup_log("Installation incomplete: run the official installer again before opening OCS");
        #[cfg(windows)]
        unsafe {
            use windows_sys::Win32::UI::WindowsAndMessaging::{MessageBoxW, MB_ICONERROR, MB_OK};
            let msg: Vec<u16> = "Instalasi OCS belum selesai. Jalankan kembali installer resmi OCS. Data siswa tidak dihapus.".encode_utf16().chain(Some(0)).collect();
            let title: Vec<u16> = "One Click School".encode_utf16().chain(Some(0)).collect();
            MessageBoxW(std::ptr::null_mut(), msg.as_ptr(), title.as_ptr(), MB_OK | MB_ICONERROR);
        }
        return;
    }
    let context = tauri::generate_context!();
    let online_updater_enabled = updater_configured(context.config().plugins.0.get("updater"));
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_dialog::init());
    let builder = if online_updater_enabled {
        startup_log("Online updater configuration present; enabling updater plugin");
        builder.plugin(tauri_plugin_updater::Builder::new().build())
    } else {
        startup_log("Online updater disabled: missing or invalid configuration; offline startup continues");
        builder
    };
    let result = builder.setup(|app| {
            let paths = paths::AppPaths::resolve(app.handle()).map_err(std::io::Error::other)?;
            let lock = recovery::acquire_process_lock(&paths).map_err(std::io::Error::other)?;
            app.manage(Desktop {
                paths,
                backend: sidecar::SidecarManager::new(),
                content: content::Content::default(),
                operation: Mutex::new(()),
                update_busy: std::sync::atomic::AtomicBool::new(false),
                update_progress: Mutex::new(online::Progress::default()),
                _lock: lock,
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            backend_status,
            start_backend,
            create_backup,
            application_info,
            inspect_offline_update,
            online::check_online_update,
            online::install_online_update,
            online::online_update_progress,
            content::content_authorize,
            content::content_sign_out,
            content::check_content_update,
            content::content_update_progress,
            content::start_content_update,
            content::rollback_content_update,
            content::open_content_player,
            content::close_content_player
        ])
        .on_window_event(|window, event| {
            if window.label() != "main" { return; }
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                let Some(state) = window.try_state::<Desktop>() else { return };
                if state.update_busy.load(std::sync::atomic::Ordering::Acquire) {
                    api.prevent_close();
                    return;
                }
                if let Err(error) = state.backend.stop_for_update(&state.paths) {
                    api.prevent_close();
                    config::log_event(&state.paths, "ERROR", &error);
                    #[cfg(windows)]
                    unsafe {
                        use windows_sys::Win32::UI::WindowsAndMessaging::{MessageBoxW, MB_ICONERROR, MB_OK};
                        let msg: Vec<u16> = "Backend belum berhenti secara aman. Coba tutup OCS kembali.".encode_utf16().chain(Some(0)).collect();
                        let title: Vec<u16> = "One Click School".encode_utf16().chain(Some(0)).collect();
                        MessageBoxW(std::ptr::null_mut(), msg.as_ptr(), title.as_ptr(), MB_OK | MB_ICONERROR);
                    }
                } else if let Some(player) = window.app_handle().get_webview_window("content-player") {
                    let _ = player.destroy();
                }
            }
        })
        .build(context);
    let app = match result {
        Ok(app) => app,
        Err(error) => {
            startup_log(&format!("OCS desktop initialization failed: {error}"));
            std::process::exit(1);
        }
    };
    startup_log("Tauri initialization completed");
    app.run(|app, event| {
        if let tauri::RunEvent::Exit = event {
            let state = app.state::<Desktop>();
            let _ = state.backend.stop(&state.paths);
        }
    });
}
