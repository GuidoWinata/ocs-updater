use crate::config::log_event;
use crate::paths::AppPaths;
use rand::RngCore;
use serde::{Deserialize, Serialize};
use std::fs::OpenOptions;
use std::io::{BufRead, BufReader};
use std::net::TcpListener;
use std::path::PathBuf;
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::Mutex;
use std::time::{Duration, Instant};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BackendRuntimeInfo {
    pub ready: bool,
    pub base_url: Option<String>,
    pub internal_token: Option<String>,
    pub version: Option<String>,
    pub schema: Option<u32>,
    pub error: Option<String>,
}

#[derive(Debug, Deserialize)]
struct HealthResponse {
    ok: bool,
    version: String,
    schema: u32,
}

pub struct SidecarChild {
    child: Child,
    stdin: Option<ChildStdin>,
    pub port: u16,
    pub base_url: String,
    pub token: String,
    pub version: String,
    pub schema: u32,
    #[cfg(windows)]
    _job_handle: Option<WindowsJobObject>,
}

pub struct SidecarManager {
    inner: Mutex<Option<SidecarChild>>,
    last_error: Mutex<Option<String>>,
}

impl SidecarManager {
    pub fn new() -> Self {
        Self {
            inner: Mutex::new(None),
            last_error: Mutex::new(None),
        }
    }

    pub fn runtime_info(&self) -> BackendRuntimeInfo {
        let mut guard = self.inner.lock().unwrap();
        if let Some(ref mut proc_state) = *guard {
            if let Ok(Some(status)) = proc_state.child.try_wait() {
                let msg = format!("Backend berhenti secara tidak terduga (kode: {status}).");
                *guard = None;
                *self.last_error.lock().unwrap() = Some(msg.clone());
                return BackendRuntimeInfo {
                    ready: false,
                    base_url: None,
                    internal_token: None,
                    version: None,
                    schema: None,
                    error: Some(msg),
                };
            }
            return BackendRuntimeInfo {
                ready: true,
                base_url: Some(proc_state.base_url.clone()),
                internal_token: Some(proc_state.token.clone()),
                version: Some(proc_state.version.clone()),
                schema: Some(proc_state.schema),
                error: None,
            };
        }
        let err = self.last_error.lock().unwrap().clone();
        BackendRuntimeInfo {
            ready: false,
            base_url: None,
            internal_token: None,
            version: None,
            schema: None,
            error: err,
        }
    }

    pub fn set_error(&self, err: Option<String>) {
        *self.last_error.lock().unwrap() = err;
    }

    pub fn start(
        &self,
        paths: &AppPaths,
        expected_version: &str,
    ) -> Result<BackendRuntimeInfo, String> {
        self.stop(paths)?;
        *self.last_error.lock().unwrap() = None;

        // Step 1: Run database migrations cleanly before serving
        if let Err(e) = run_backend_cli(paths, "--migrate") {
            let msg = format!("Migrasi database gagal: {e}");
            *self.last_error.lock().unwrap() = Some(msg.clone());
            return Err(msg);
        }

        // Step 2: Run database health check
        if let Err(e) = run_backend_cli(paths, "--health-check") {
            let msg = format!("Pemeriksaan kesehatan database gagal: {e}");
            *self.last_error.lock().unwrap() = Some(msg.clone());
            return Err(msg);
        }

        // Step 3: Allocate loopback port & internal auth token
        let port = find_free_loopback_port()?;
        let token = generate_token();
        let base_url = format!("http://127.0.0.1:{port}");

        let mut cmd = build_backend_command(paths, "--serve")?;
        cmd.env("OCS_PORT", port.to_string())
            .env("OCS_INTERNAL_TOKEN", &token)
            .env("OCS_VERSION", expected_version)
            .env("OCS_DATA_DIR", &paths.data_dir)
            .env("OCS_MIGRATIONS_DIR", &paths.migrations_dir)
            .env("OCS_CONTENT_DIR", &paths.content_dir)
            .env("OCS_DB_PATH", &paths.database_path)
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped());

        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);

        let mut child = cmd.spawn().map_err(|e| {
            let msg = format!("Gagal menjalankan layanan backend OCS: {e}");
            *self.last_error.lock().unwrap() = Some(msg.clone());
            msg
        })?;

        #[cfg(windows)]
        let job_handle = attach_windows_job(&child);

        let stdin = child.stdin.take();
        if let Some(stdout) = child.stdout.take() {
            spawn_log_pipe(paths.clone(), "BACKEND", stdout);
        }
        if let Some(stderr) = child.stderr.take() {
            spawn_log_pipe(paths.clone(), "BACKEND_ERR", stderr);
        }

        // Step 4: Poll /api/health with deadline instead of arbitrary sleep
        let client = reqwest::blocking::Client::builder()
            .timeout(Duration::from_millis(1200))
            .no_proxy()
            .build()
            .map_err(|e| format!("Gagal membuat HTTP client internal: {e}"))?;

        let deadline = Instant::now() + Duration::from_secs(15);
        let health_url = format!("{base_url}/api/health");
        let mut verified: Option<HealthResponse> = None;

        while Instant::now() < deadline {
            if let Ok(Some(exit_status)) = child.try_wait() {
                let msg = format!(
                    "Layanan backend berhenti sebelum siap (status: {exit_status}). Periksa log di {}.",
                    paths.logs_dir.display()
                );
                *self.last_error.lock().unwrap() = Some(msg.clone());
                return Err(msg);
            }

            if let Ok(resp) = client
                .get(&health_url)
                .header("X-OCS-Internal-Token", &token)
                .send()
            {
                if resp.status().is_success() {
                    if let Ok(h) = resp.json::<HealthResponse>() {
                        if h.ok {
                            verified = Some(h);
                            break;
                        }
                    }
                }
            }
            std::thread::sleep(Duration::from_millis(100));
        }

        let Some(health) = verified else {
            drop(stdin);
            let _ = child.kill();
            let _ = child.wait();
            let msg = "Layanan backend melewati batas waktu startup (15 detik).".to_string();
            *self.last_error.lock().unwrap() = Some(msg.clone());
            return Err(msg);
        };

        log_event(
            paths,
            "INFO",
            &format!(
                "Backend sidecar aktif pada {base_url} (versi {}, schema {})",
                health.version, health.schema
            ),
        );

        let info = BackendRuntimeInfo {
            ready: true,
            base_url: Some(base_url.clone()),
            internal_token: Some(token.clone()),
            version: Some(health.version.clone()),
            schema: Some(health.schema),
            error: None,
        };

        *self.inner.lock().unwrap() = Some(SidecarChild {
            child,
            stdin,
            port,
            base_url,
            token,
            version: health.version,
            schema: health.schema,
            #[cfg(windows)]
            _job_handle: job_handle,
        });

        Ok(info)
    }

    pub fn stop(&self, paths: &AppPaths) -> Result<(), String> {
        self.stop_inner(paths, false)
    }

    pub fn stop_for_update(&self, paths: &AppPaths) -> Result<(), String> {
        self.stop_inner(paths, true)
    }

    fn stop_inner(&self, paths: &AppPaths, strict: bool) -> Result<(), String> {
        let maybe_child = self.inner.lock().unwrap().take();
        let Some(mut c) = maybe_child else {
            return Ok(());
        };

        if let Ok(Some(status)) = c.child.try_wait() {
            if strict && !status.success() {
                return Err(format!("Backend telah berhenti dengan kode {status}; update dibatalkan."));
            }
            return Ok(());
        }

        // Request graceful shutdown via authenticated internal endpoint
        if let Ok(client) = reqwest::blocking::Client::builder()
            .timeout(Duration::from_secs(4))
            .no_proxy()
            .build()
        {
            let _ = client
                .post(format!("{}/_ocs_internal/shutdown", c.base_url))
                .header("X-OCS-Internal-Token", &c.token)
                .send();
        }

        // Closing stdin also signals the sidecar to exit cleanly
        drop(c.stdin.take());

        let deadline = Instant::now() + Duration::from_secs(10);
        while Instant::now() < deadline {
            if let Ok(Some(status)) = c.child.try_wait() {
                if strict && !status.success() {
                    return Err(format!("Backend berhenti dengan kode {status}; update dibatalkan."));
                }
                log_event(paths, "INFO", "Backend sidecar berhenti secara graceful.");
                return Ok(());
            }
            std::thread::sleep(Duration::from_millis(100));
        }

        if strict {
            *self.inner.lock().unwrap() = Some(c);
            return Err("Backend belum berhenti secara aman. Update dibatalkan; tutup dan buka kembali OCS.".into());
        }
        log_event(
            paths,
            "WARN",
            "Backend timeout saat shutdown; menghentikan proses.",
        );
        c.child.kill().map_err(|e| format!("Tidak dapat menghentikan backend: {e}"))?;
        c.child.wait().map_err(|e| format!("Tidak dapat menunggu backend berhenti: {e}"))?;
        Ok(())
    }

    pub fn checkpoint_wal(&self) {
        let guard = self.inner.lock().unwrap();
        let Some(ref c) = *guard else {
            return;
        };
        if let Ok(client) = reqwest::blocking::Client::builder()
            .timeout(Duration::from_secs(3))
            .no_proxy()
            .build()
        {
            let _ = client
                .post(format!("{}/_ocs_internal/checkpoint", c.base_url))
                .header("X-OCS-Internal-Token", &c.token)
                .send();
        }
    }
}

pub fn run_backend_cli(paths: &AppPaths, flag: &str) -> Result<(), String> {
    let mut cmd = build_backend_command(paths, flag)?;
    cmd.env("OCS_DATA_DIR", &paths.data_dir)
        .env("OCS_MIGRATIONS_DIR", &paths.migrations_dir)
        .env("OCS_CONTENT_DIR", &paths.content_dir)
        .env("OCS_DB_PATH", &paths.database_path)
        .stdin(Stdio::null());

    #[cfg(windows)]
    cmd.creation_flags(CREATE_NO_WINDOW);

    let output = cmd
        .output()
        .map_err(|e| format!("Gagal menjalankan backend ({flag}): {e}"))?;
    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        let stdout = String::from_utf8_lossy(&output.stdout);
        log_event(
            paths,
            "ERROR",
            &format!(
                "Backend CLI {flag} gagal: {} {}",
                stdout.trim(),
                stderr.trim()
            ),
        );
        return Err(format!("Backend {flag} gagal dijalankan."));
    }
    Ok(())
}

fn find_sidecar_executable() -> Option<PathBuf> {
    let exe = std::env::current_exe().ok()?;
    let dir = exe.parent()?;
    let candidates = [
        dir.join("ocs-backend.exe"),
        dir.join("ocs-backend-x86_64-pc-windows-msvc.exe"),
        dir.join("ocs-backend"),
    ];
    if let Some(path) = candidates.into_iter().find(|p| p.is_file()) {
        return Some(path);
    }
    if cfg!(debug_assertions) {
        let path = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("binaries/ocs-backend-x86_64-pc-windows-msvc.exe");
        if path.is_file() {
            return Some(path);
        }
    }
    None
}

fn build_backend_command(paths: &AppPaths, flag: &str) -> Result<Command, String> {
    if let Some(bin) = find_sidecar_executable() {
        let mut cmd = Command::new(bin);
        cmd.arg(flag)
            .arg("--data-dir")
            .arg(&paths.data_dir)
            .arg("--migrations-dir")
            .arg(&paths.migrations_dir)
            .arg("--content-dir")
            .arg(&paths.content_dir)
            .arg("--db")
            .arg(&paths.database_path);
        return Ok(cmd);
    }

    if !cfg!(debug_assertions) {
        return Err("Binary sidecar resmi tidak ditemukan. Instal ulang OCS.".into());
    }
    // Development fallback: run backend/src/index.ts with Bun
    let dev_entry = [
        PathBuf::from("backend/src/index.ts"),
        PathBuf::from("../backend/src/index.ts"),
    ]
    .into_iter()
    .find(|p| p.is_file());

    if let Some(entry) = dev_entry {
        let bun_exe = [
            PathBuf::from(
                "updater/.demo/tools/bun-1.4.4/node_modules/@oven/bun-windows-x64/bin/bun.exe",
            ),
            PathBuf::from(
                "../updater/.demo/tools/bun-1.4.4/node_modules/@oven/bun-windows-x64/bin/bun.exe",
            ),
        ]
        .into_iter()
        .find(|p| p.is_file())
        .unwrap_or_else(|| PathBuf::from("bun"));

        let mut cmd = Command::new(bun_exe);
        cmd.arg("run")
            .arg(entry)
            .arg(flag)
            .arg("--data-dir")
            .arg(&paths.data_dir)
            .arg("--migrations-dir")
            .arg(&paths.migrations_dir)
            .arg("--content-dir")
            .arg(&paths.content_dir)
            .arg("--db")
            .arg(&paths.database_path);
        return Ok(cmd);
    }

    Err("Binary sidecar backend (ocs-backend) tidak ditemukan.".to_string())
}

fn find_free_loopback_port() -> Result<u16, String> {
    let listener = TcpListener::bind("127.0.0.1:0")
        .map_err(|e| format!("Gagal mengalokasikan port lokal: {e}"))?;
    let port = listener
        .local_addr()
        .map_err(|e| format!("Gagal membaca port lokal: {e}"))?
        .port();
    Ok(port)
}

fn generate_token() -> String {
    let mut bytes = [0u8; 32];
    rand::thread_rng().fill_bytes(&mut bytes);
    hex::encode(bytes)
}

fn spawn_log_pipe<R: std::io::Read + Send + 'static>(
    paths: AppPaths,
    tag: &'static str,
    reader: R,
) {
    std::thread::spawn(move || {
        let log_path = paths.logs_dir.join("backend.log");
        let buf = BufReader::new(reader);
        for line in buf.lines().map_while(Result::ok) {
            let line_clean = crate::config::redact_sensitive(&line);
            if let Ok(mut f) = OpenOptions::new().create(true).append(true).open(&log_path) {
                use std::io::Write;
                let _ = writeln!(f, "[{}] {}", tag, line_clean);
            }
        }
    });
}

#[cfg(windows)]
struct WindowsJobObject(windows_sys::Win32::Foundation::HANDLE);

#[cfg(windows)]
unsafe impl Send for WindowsJobObject {}
#[cfg(windows)]
unsafe impl Sync for WindowsJobObject {}

#[cfg(windows)]
impl Drop for WindowsJobObject {
    fn drop(&mut self) {
        if !self.0.is_null() {
            unsafe {
                windows_sys::Win32::Foundation::CloseHandle(self.0);
            }
        }
    }
}

#[cfg(windows)]
fn attach_windows_job(child: &Child) -> Option<WindowsJobObject> {
    use std::os::windows::io::AsRawHandle;
    use windows_sys::Win32::System::JobObjects::{
        AssignProcessToJobObject, CreateJobObjectW, JobObjectExtendedLimitInformation,
        SetInformationJobObject, JOBOBJECT_EXTENDED_LIMIT_INFORMATION,
        JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE,
    };

    unsafe {
        let job = CreateJobObjectW(std::ptr::null(), std::ptr::null());
        if job.is_null() {
            return None;
        }
        let mut info: JOBOBJECT_EXTENDED_LIMIT_INFORMATION = std::mem::zeroed();
        info.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
        let set_ok = SetInformationJobObject(
            job,
            JobObjectExtendedLimitInformation,
            &info as *const _ as *const _,
            std::mem::size_of::<JOBOBJECT_EXTENDED_LIMIT_INFORMATION>() as u32,
        );
        if set_ok == 0 {
            windows_sys::Win32::Foundation::CloseHandle(job);
            return None;
        }
        let proc_handle = child.as_raw_handle() as windows_sys::Win32::Foundation::HANDLE;
        if AssignProcessToJobObject(job, proc_handle) == 0 {
            windows_sys::Win32::Foundation::CloseHandle(job);
            return None;
        }
        Some(WindowsJobObject(job))
    }
}
