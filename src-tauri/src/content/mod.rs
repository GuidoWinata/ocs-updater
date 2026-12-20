mod api;
mod install;
mod manifest;
mod storage;

use crate::{recovery, Desktop};
use api::{Error, Portal, Session};
use serde::{Deserialize, Serialize};
use std::sync::{
    atomic::{AtomicBool, Ordering},
    Mutex,
};
use std::time::Duration;
use storage::{Active, ReleaseRef};
use tauri::{AppHandle, Manager};

#[derive(Clone, Default, Serialize)]
pub struct Progress {
    stage: String,
    downloaded: u64,
    total: u64,
}

#[derive(Default)]
pub struct Content {
    session: Mutex<Option<Session>>,
    checked: Mutex<Option<manifest::Manifest>>,
    progress: Mutex<Progress>,
}

#[derive(Serialize)]
pub struct Status {
    state: &'static str,
    installed: Option<u64>,
    local_damaged: bool,
    target: Option<u64>,
    can_rollback: bool,
    message: String,
}

fn classify_local(root: &std::path::Path) -> (Status, Option<Active>) {
    let pointer = storage::active(root);
    let mut status = Status {
        state: "missing",
        installed: None,
        local_damaged: false,
        target: None,
        can_rollback: false,
        message: String::new(),
    };
    match pointer {
        Ok(Some(active)) => {
            status.installed = Some(active.current.version);
            status.can_rollback = active.previous.is_some();
            status.state = match storage::release(root, &active.current) {
                Ok((dir, manifest)) if storage::healthy(&dir, &manifest.files) => "installed",
                _ => "damaged",
            };
            status.local_damaged = status.state == "damaged";
            (status, Some(active))
        }
        Ok(None) => (status, None),
        Err(message) => {
            status.state = "damaged";
            status.local_damaged = true;
            status.message = message;
            (status, None)
        }
    }
}

fn backend_post<T: serde::de::DeserializeOwned>(
    handle: &AppHandle,
    path: &str,
    body: serde_json::Value,
) -> Result<T, String> {
    let runtime = handle.state::<Desktop>().backend.runtime_info();
    let (Some(base), Some(token)) = (runtime.base_url, runtime.internal_token) else {
        return Err("Layanan lokal belum siap.".into());
    };
    let response = reqwest::blocking::Client::builder()
        .no_proxy()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(30))
        .build()
        .map_err(|_| "Klien konten lokal tidak dapat dibuat.")?
        .post(format!("{base}/_ocs_internal/content/{path}"))
        .header("X-OCS-Internal-Token", token)
        .json(&body)
        .send()
        .map_err(|_| "Layanan konten lokal tidak dapat dijangkau.")?;
    if !response.status().is_success() {
        return Err(
            "Layanan lokal menolak konten. Periksa kompatibilitas rilis dan file yang terpasang."
                .into(),
        );
    }
    response
        .json()
        .map_err(|_| "Respons layanan konten lokal tidak valid.".into())
}

fn validate(handle: &AppHandle, reference: &ReleaseRef, staged: bool) -> Result<(), String> {
    let reply: serde_json::Value = backend_post(
        handle,
        "validate",
        serde_json::json!({
            "release": reference, "staged": staged,
        }),
    )?;
    if reply["ok"].as_bool() == Some(true) {
        Ok(())
    } else {
        Err("Snapshot konten tidak kompatibel.".into())
    }
}

fn portal() -> Result<Portal, String> {
    Portal::new(api::origin()?)
}

#[tauri::command]
pub async fn content_authorize(
    app: AppHandle,
    email: String,
    password: String,
) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<Desktop>();
        let mut slot = state
            .content
            .session
            .try_lock()
            .map_err(|_| "Pembaruan sedang berjalan.")?;
        let portal = portal()?;
        let mut session = portal
            .login(email, password)
            .map_err(|error| error.message())?;
        match portal.manifest(&mut session, "latest") {
            Ok(_) | Err(Error::Missing) => {
                *slot = Some(session);
                Ok(())
            }
            Err(error) => {
                portal.logout(session);
                Err(error.message())
            }
        }
    })
    .await
    .map_err(|_| "Otorisasi konten gagal.")?
}

#[tauri::command]
pub async fn content_sign_out(app: AppHandle) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<Desktop>();
        let session = state
            .content
            .session
            .try_lock()
            .map_err(|_| "Pembaruan sedang berjalan.")?
            .take();
        if let Some(session) = session {
            if let Ok(portal) = portal() {
                portal.logout(session);
            }
        }
        Ok(())
    })
    .await
    .map_err(|_| "Otorisasi konten tidak dapat dihentikan.")?
}

#[tauri::command]
pub async fn check_content_update(app: AppHandle) -> Result<Status, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<Desktop>();
        let (mut status, active) = classify_local(&state.paths.content_dir);
        let portal = match portal() {
            Ok(portal) => portal,
            Err(message) => {
                status.message = message;
                status.state = "unconfigured";
                return Ok(status);
            }
        };
        let mut slot = state
            .content
            .session
            .try_lock()
            .map_err(|_| "Pembaruan sedang berjalan.")?;
        let Some(session) = slot.as_mut() else {
            status.state = "unauthorized";
            return Ok(status);
        };

        match portal.manifest(session, "latest") {
            Ok(remote) => {
                let mut target = None;
                if let Some(active) = active {
                    let local = storage::release(&state.paths.content_dir, &active.current).ok();
                    if remote.version > active.current.version {
                        status.state = "available";
                        target = Some(remote);
                    } else if remote.version == active.current.version {
                        if local
                            .as_ref()
                            .is_some_and(|(_, manifest)| manifest != &remote)
                        {
                            status.state = "failed";
                            status.message =
                                "Manifest Portal berbeda untuk versi konten yang sama.".into();
                        } else {
                            if status.state == "installed" {
                                status.state = "up_to_date";
                            }
                            target = Some(remote);
                        }
                    } else if status.state == "damaged" {
                        status.message =
                            "Pilih rilis kompatibel pada Portal untuk memperbaiki konten lokal."
                                .into();
                    } else {
                        status.state = "up_to_date";
                    }
                } else if status.state == "missing" {
                    status.state = "initial";
                    target = Some(remote);
                }
                status.target = target.as_ref().map(|manifest| manifest.version);
                *state
                    .content
                    .checked
                    .lock()
                    .map_err(|_| "Pemeriksaan konten terkunci.")? = target;
            }
            Err(error) => {
                status.state = match &error {
                    Error::Offline => "offline",
                    Error::Unauthorized | Error::Forbidden => {
                        *slot = None;
                        "unauthorized"
                    }
                    Error::Missing => "no_release",
                    _ => "failed",
                };
                status.message = error.message();
            }
        }
        Ok(status)
    })
    .await
    .map_err(|_| "Pemeriksaan konten gagal.")?
}

struct Busy<'a>(&'a AtomicBool);
impl Drop for Busy<'_> {
    fn drop(&mut self) {
        self.0.store(false, Ordering::Release);
    }
}

fn busy(flag: &AtomicBool) -> Result<Busy<'_>, String> {
    flag.compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
        .map_err(|_| "Operasi pembaruan lain sedang berjalan.")?;
    Ok(Busy(flag))
}

#[cfg(test)]
#[test]
fn content_operation_shares_and_releases_the_update_guard() {
    let flag = AtomicBool::new(false);
    let guard = busy(&flag).unwrap();
    assert!(busy(&flag).is_err());
    drop(guard);
    assert!(busy(&flag).is_ok());
}

fn progress(state: &Desktop, stage: &str, downloaded: u64, total: u64) {
    if let Ok(mut progress) = state.content.progress.lock() {
        *progress = Progress {
            stage: stage.into(),
            downloaded,
            total,
        };
    }
}

#[tauri::command]
pub fn content_update_progress(state: tauri::State<Desktop>) -> Progress {
    state
        .content
        .progress
        .lock()
        .map(|value| value.clone())
        .unwrap_or_default()
}

#[tauri::command]
pub async fn start_content_update(app: AppHandle, version: u64) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<Desktop>();
        let _busy = busy(&state.update_busy)?;
        let _operation = state
            .operation
            .try_lock()
            .map_err(|_| "Operasi desktop lain sedang berjalan.")?;
        if recovery::read_journal(&state.paths)?.is_some() {
            return Err("Selesaikan pemulihan aplikasi dahulu.".into());
        }
        let mut slot = state
            .content
            .session
            .try_lock()
            .map_err(|_| "Pemeriksaan konten sedang berjalan.")?;
        let Some(session) = slot.as_mut() else {
            return Err(Error::Unauthorized.message());
        };
        let target = state
            .content
            .checked
            .lock()
            .map_err(|_| "Pemeriksaan konten terkunci.")?
            .clone()
            .filter(|manifest| manifest.version == version)
            .ok_or("Periksa pembaruan untuk memilih rilis konten.")?;
        let root = &state.paths.content_dir;
        let active = storage::active(root)?;
        if active
            .as_ref()
            .is_some_and(|pointer| pointer.current.version > version)
        {
            return Err("Pembaruan konten tidak boleh menurunkan versi.".into());
        }

        progress(&state, "planning", 0, 0);
        let result = (|| {
            let portal = portal().map_err(Error::Failed)?;
            let pinned = portal.manifest(session, &version.to_string())?;
            if pinned != target {
                return Err(Error::Failed(
                    "Rilis Portal berubah. Periksa kembali.".into(),
                ));
            }
            let current = if let Some(candidate) = storage::completed_candidate(root, &pinned) {
                validate(&app, &candidate, false).map_err(Error::Failed)?;
                if active
                    .as_ref()
                    .is_some_and(|pointer| pointer.current.generation == candidate.generation)
                {
                    return Ok(());
                }
                candidate
            } else {
                let plan = install::Plan::prepare(root, &pinned, active.as_ref())
                    .map_err(Error::Failed)?;
                let tree = plan.stage(&pinned, &portal, session, |stage, bytes, total| {
                    progress(&state, stage, bytes, total)
                })?;
                let staged = ReleaseRef {
                    version,
                    generation: pinned.release_id.clone(),
                };
                validate(&app, &staged, true).map_err(Error::Failed)?;
                let current = ReleaseRef {
                    version,
                    generation: uuid::Uuid::new_v4().to_string(),
                };
                let final_path = root
                    .join("releases")
                    .join(current.directory().map_err(Error::Failed)?);
                storage::promote(&tree, &final_path, &pinned).map_err(Error::Failed)?;
                current
            };
            progress(&state, "installing", 0, 0);
            let previous = active.and_then(|pointer| {
                let mut choices = [Some(pointer.current), pointer.previous];
                if choices[0]
                    .as_ref()
                    .is_some_and(|reference| reference.version == current.version)
                {
                    choices[0] = None;
                }
                choices.into_iter().flatten().find(|reference| {
                    storage::release(root, reference).is_ok_and(|(dir, manifest)| {
                        storage::verify_release(&dir, &manifest).is_ok()
                            && validate(&app, reference, false).is_ok()
                    })
                })
            });
            storage::activate(root, &Active { current, previous }).map_err(Error::Failed)?;
            Ok(())
        })();
        match result {
            Ok(()) => {
                progress(&state, "completed", 0, 0);
                Ok(())
            }
            Err(error) => {
                if matches!(&error, Error::Unauthorized | Error::Forbidden) {
                    *slot = None;
                }
                progress(&state, "failed", 0, 0);
                crate::config::log_event(
                    &state.paths,
                    "WARN",
                    &format!("Content update v{version}: {}", error.message()),
                );
                Err(error.message())
            }
        }
    })
    .await
    .map_err(|_| "Pembaruan konten gagal.")?
}

#[tauri::command]
pub async fn rollback_content_update(app: AppHandle) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<Desktop>();
        let _busy = busy(&state.update_busy)?;
        let _operation = state
            .operation
            .try_lock()
            .map_err(|_| "Operasi desktop lain sedang berjalan.")?;
        if recovery::read_journal(&state.paths)?.is_some() {
            return Err("Selesaikan pemulihan aplikasi dahulu.".into());
        }
        let root = &state.paths.content_dir;
        let active = storage::active(root)?.ok_or("Belum ada rilis konten.")?;
        let previous = active
            .previous
            .ok_or("Rilis konten sebelumnya tidak tersedia.")?;
        let (dir, manifest) = storage::release(root, &previous)?;
        storage::verify_release(&dir, &manifest)?;
        validate(&app, &previous, false)?;
        storage::activate(
            root,
            &Active {
                current: previous,
                previous: None,
            },
        )
    })
    .await
    .map_err(|_| "Pemulihan konten gagal.")?
}

const PLAYER: &str = "content-player";

#[tauri::command]
pub async fn open_content_player(
    app: AppHandle,
    release: ReleaseRef,
    id: u64,
    kind: String,
) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || {
        #[derive(Deserialize)]
        struct Player { url: String, lease: String }
        if !manifest::version(id) || !matches!(kind.as_str(), "lesson" | "quiz") {
            return Err("Materi tidak ditemukan.".into());
        }
        if let Some(window) = app.get_webview_window(PLAYER) {
            let _ = window.set_focus();
            return Ok(());
        }
        let player: Player = backend_post(&app, "player", serde_json::json!({ "release": release, "id": id, "kind": kind }))?;
        let url = url::Url::parse(&player.url).map_err(|_| "Alamat pemutar lokal tidak valid.")?;
        let port = url.port().ok_or("Alamat pemutar lokal tidak valid.")?;
        if url.scheme() != "http" || url.host_str() != Some("127.0.0.1") || !url.username().is_empty()
            || url.password().is_some() || url.query().is_some() || url.fragment().is_some()
            || player.lease.len() != 64 || !player.lease.bytes().all(|b| b.is_ascii_hexdigit())
            || url.path() != format!("/{}/materials/{id}/{kind}.html", player.lease)
        {
            return Err("Alamat pemutar lokal tidak valid.".into());
        }
        let navigation = url.clone();
        let builder = tauri::WebviewWindowBuilder::new(&app, PLAYER, tauri::WebviewUrl::External(url))
            .title(if kind == "quiz" { "Kuis OCS" } else { "Materi OCS" })
            .inner_size(1050.0, 740.0).incognito(true).devtools(false).browser_accelerator_keys(false)
            .on_navigation(move |candidate| {
                let mut candidate = candidate.clone();
                candidate.set_fragment(None);
                candidate == navigation
            })
            .on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)
            .on_download(|_, _| false)
            .on_permission_request(|_, _| tauri::webview::PermissionResponse::Deny);
        #[cfg(windows)]
        let builder = builder
            .data_directory(app.state::<Desktop>().paths.data_dir.join("updates").join("content-webview"))
            .additional_browser_args(&format!(
                "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --disable-background-networking --disable-quic --force-webrtc-ip-handling-policy=disable_non_proxied_udp --proxy-server=http://127.0.0.1:{port} --proxy-bypass-list=<-loopback>;127.0.0.1:{port}"
            ));
        #[cfg(not(windows))]
        let _ = port;
        let window = builder.build().map_err(|_| "Pemutar konten tidak dapat dibuka.")?;
        window.on_window_event(move |event| {
            if matches!(event, tauri::WindowEvent::Destroyed) {
                let (app, lease) = (app.clone(), player.lease.clone());
                tauri::async_runtime::spawn_blocking(move || {
                    let _ = backend_post::<serde_json::Value>(&app, "close", serde_json::json!({ "lease": lease }));
                });
            }
        });
        Ok(())
    }).await.map_err(|_| "Pemutar konten gagal dijalankan.")?
}

#[tauri::command]
pub async fn close_content_player(app: AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window(PLAYER) {
        window
            .close()
            .map_err(|_| "Pemutar konten tidak dapat ditutup.")?;
    }
    Ok(())
}
