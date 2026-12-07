use crate::config::NodeConfig;
use crate::paths::is_safe_relative_path;
use ed25519_dalek::{Signature, VerifyingKey};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::collections::{HashMap, HashSet};
use std::fs::{self, File, OpenOptions};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use zip::ZipArchive;

const MAX_METADATA_BYTES: u64 = 1024 * 1024;
const MAX_PAYLOAD_BYTES: u64 = 1024 * 1024 * 1024; // 1 GiB
const MAX_ARCHIVE_ENTRIES: usize = 20_000;

#[cfg(test)]
mod tests {
    use super::*;
    use ed25519_dalek::{Signer, SigningKey};
    use zip::{write::SimpleFileOptions, ZipWriter};

    #[test]
    fn signed_packages_reject_tampering_downgrades_and_traversal() {
        let dir = std::env::temp_dir().join(format!("ocs-package-test-{}", uuid::Uuid::new_v4()));
        fs::create_dir(&dir).unwrap();
        let key = SigningKey::from_bytes(&[42; 32]); // Synthetic test identity only.
        let cfg = NodeConfig {
            node_id: "test".into(),
            app_version: "1.0.0".into(),
            release_sequence: 1,
            schema_version: 1,
            content_version: "none".into(),
            release_server_url: "".into(),
            allow_insecure_http: false,
            last_backup_at: None,
            last_backup_path: None,
        };
        for variant in [
            "valid",
            "wrong-signature",
            "corrupt",
            "downgrade",
            "traversal",
            "wrong-arch",
            "bad-minimum",
        ] {
            let path = dir.join(format!("{variant}.ocs"));
            let payload = b"synthetic installer fixture; never executed";
            let checksums = serde_json::to_vec(&vec![OcsChecksumRecord {
                path: "payload/setup.exe".into(),
                size: payload.len() as u64,
                sha256: sha256_hex(payload),
            }])
            .unwrap();
            let manifest = serde_json::json!({
                "package_format_version": 2, "package_id": "test-package", "application": "OCS", "package_type": "application",
                "version": if variant == "downgrade" { "0.9.0" } else { "1.1.0" }, "release_sequence": 2,
                "minimum_supported_version": if variant == "bad-minimum" { "invalid" } else { "1.0.0" },
                "minimum_schema_version": 1, "target_schema_version": 2,
                "platform": current_platform(), "architecture": if variant == "wrong-arch" { "arm64" } else { current_arch() },
                "release_date": "2026-12-03T00:00:00Z", "entrypoint": "setup.exe", "checksums_sha256": sha256_hex(&checksums)
            });
            let bytes = serde_json::to_vec(&manifest).unwrap();
            let signer = if variant == "wrong-signature" {
                SigningKey::from_bytes(&[43; 32])
            } else {
                key.clone()
            };
            let signature = signer.sign(&bytes);
            let mut writer = ZipWriter::new(File::create(&path).unwrap());
            for (name, contents) in [
                ("manifest.json", bytes.as_slice()),
                ("manifest.sig", signature.to_bytes().as_slice()),
                ("checksums.json", checksums.as_slice()),
                (
                    "payload/setup.exe",
                    if variant == "corrupt" {
                        b"tampered".as_slice()
                    } else {
                        payload.as_slice()
                    },
                ),
            ] {
                writer
                    .start_file(name, SimpleFileOptions::default())
                    .unwrap();
                writer.write_all(contents).unwrap();
            }
            if variant == "traversal" {
                writer
                    .start_file("../escape.exe", SimpleFileOptions::default())
                    .unwrap();
                writer.write_all(b"unsafe").unwrap();
            }
            writer.finish().unwrap();
            let result = inspect_ocs_package(&path, key.verifying_key().as_bytes(), &cfg, &dir);
            match variant {
                "valid" => assert!(result.unwrap().eligible),
                "downgrade" | "wrong-arch" | "bad-minimum" => assert!(!result.unwrap().eligible),
                _ => assert!(result.is_err(), "accepted {variant}"),
            }
            fs::remove_file(path).unwrap();
        }
        fs::remove_dir(dir).unwrap();
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OcsChecksumRecord {
    pub path: String,
    pub size: u64,
    pub sha256: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OcsManifest {
    pub package_format_version: u32,
    #[serde(default)]
    pub package_id: String,
    pub application: String,
    pub package_type: String,
    pub version: String,
    #[serde(default)]
    pub release_sequence: u32,
    #[serde(default)]
    pub minimum_supported_version: String,
    #[serde(default)]
    pub minimum_installed_sequence: u32,
    #[serde(default)]
    pub minimum_schema_version: u32,
    #[serde(default)]
    pub target_schema_version: u32,
    #[serde(default)]
    pub content_version: Option<String>,
    pub platform: String,
    pub architecture: String,
    #[serde(default)]
    pub release_date: String,
    #[serde(default)]
    pub release_notes: String,
    #[serde(default)]
    pub entrypoint: String,
    #[serde(default)]
    pub payload_sha256: String,
    pub checksums_sha256: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OcsInspection {
    pub file_path: String,
    pub file_name: String,
    pub signature_valid: bool,
    pub checksums_valid: bool,
    pub disk_space_ok: bool,
    pub eligible: bool,
    pub reason: Option<String>,
    pub total_payload_bytes: u64,
    pub manifest: OcsManifest,
}

fn read_zip_bounded(
    archive: &mut ZipArchive<File>,
    name: &str,
    limit: u64,
) -> Result<Vec<u8>, String> {
    let entry = archive
        .by_name(name)
        .map_err(|_| format!("File wajib tidak ditemukan dalam paket: {name}"))?;
    if entry.size() > limit {
        return Err(format!("Metadata {name} melebihi batas ukuran"));
    }
    let mut buf = Vec::with_capacity(entry.size() as usize);
    let n = entry
        .take(limit + 1)
        .read_to_end(&mut buf)
        .map_err(|e| format!("Gagal membaca {name} dari arsip: {e}"))?;
    if (n as u64) > limit {
        return Err(format!("Metadata {name} melebihi batas ukuran"));
    }
    Ok(buf)
}

fn sha256_hex(data: &[u8]) -> String {
    hex::encode(Sha256::digest(data))
}

fn is_valid_sha256_hex(s: &str) -> bool {
    s.len() == 64 && s.bytes().all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f'))
}

fn normalize_arch(arch: &str) -> &str {
    match arch.to_ascii_lowercase().as_str() {
        "amd64" | "x86_64" | "x64" => "x86_64",
        other => {
            let _ = other;
            arch
        }
    }
}

fn current_platform() -> &'static str {
    if cfg!(target_os = "windows") {
        "windows"
    } else if cfg!(target_os = "linux") {
        "linux"
    } else {
        std::env::consts::OS
    }
}

fn current_arch() -> &'static str {
    if cfg!(target_arch = "x86_64") {
        "x86_64"
    } else {
        std::env::consts::ARCH
    }
}

pub fn available_disk_space(path: &Path) -> u64 {
    #[cfg(windows)]
    {
        use std::os::windows::ffi::OsStrExt;
        use windows_sys::Win32::Storage::FileSystem::GetDiskFreeSpaceExW;

        let target = if path.exists() {
            path.to_path_buf()
        } else {
            path.parent().unwrap_or(Path::new(".")).to_path_buf()
        };
        let wide: Vec<u16> = target
            .as_os_str()
            .encode_wide()
            .chain(std::iter::once(0))
            .collect();
        let mut free_bytes: u64 = 0;
        let ok = unsafe {
            GetDiskFreeSpaceExW(
                wide.as_ptr(),
                &mut free_bytes as *mut u64,
                std::ptr::null_mut(),
                std::ptr::null_mut(),
            )
        };
        if ok != 0 {
            return free_bytes;
        }
    }
    0 // Fail closed when free space cannot be established.
}

pub fn inspect_ocs_package(
    package_path: &Path,
    public_key_bytes: &[u8; 32],
    node_cfg: &NodeConfig,
    staging_parent: &Path,
) -> Result<OcsInspection, String> {
    if !package_path.is_file() {
        return Err("File paket .ocs tidak ditemukan.".to_string());
    }
    let file_len = fs::metadata(package_path)
        .map_err(|e| format!("Gagal membaca ukuran file paket: {e}"))?
        .len();
    if file_len == 0 || file_len > MAX_PAYLOAD_BYTES {
        return Err("Ukuran paket .ocs tidak valid atau melebihi batas 1 GiB.".to_string());
    }

    let file =
        File::open(package_path).map_err(|e| format!("Gagal membuka file paket .ocs: {e}"))?;
    let mut archive = ZipArchive::new(file)
        .map_err(|_| "Paket .ocs rusak atau bukan arsip ZIP yang valid.".to_string())?;

    if archive.len() > MAX_ARCHIVE_ENTRIES {
        return Err("Jumlah entri dalam paket melebihi batas aman.".to_string());
    }

    let mut seen_lower = HashSet::new();
    let mut archive_file_names = HashSet::new();
    for i in 0..archive.len() {
        let entry = archive
            .by_index(i)
            .map_err(|e| format!("Entri arsip rusak: {e}"))?;
        let raw_name = entry.name().to_string();
        if entry.is_dir() {
            let trimmed = raw_name.trim_end_matches('/');
            if !trimmed.is_empty() && !is_safe_relative_path(trimmed) {
                return Err(format!("Path direktori tidak aman dalam arsip: {raw_name}"));
            }
            continue;
        }
        if entry.is_symlink() {
            return Err(format!("Symlink tidak diizinkan dalam paket: {raw_name}"));
        }
        if !is_safe_relative_path(&raw_name) {
            return Err(format!("Path file tidak aman dalam arsip: {raw_name}"));
        }
        let lower = raw_name.to_ascii_lowercase();
        if !seen_lower.insert(lower) {
            return Err(format!("Duplikasi path dalam paket: {raw_name}"));
        }
        archive_file_names.insert(raw_name);
    }

    let manifest_bytes = read_zip_bounded(&mut archive, "manifest.json", MAX_METADATA_BYTES)?;
    let sig_name = if archive_file_names.contains("manifest.sig") {
        "manifest.sig"
    } else if archive_file_names.contains("signature.sig") {
        "signature.sig"
    } else {
        return Err("Tanda tangan digital (manifest.sig) tidak ditemukan dalam paket.".to_string());
    };
    let sig_bytes = read_zip_bounded(&mut archive, sig_name, 128)?;
    if sig_bytes.len() != 64 {
        return Err("Panjang tanda tangan Ed25519 tidak valid.".to_string());
    }

    let verifying_key = VerifyingKey::from_bytes(public_key_bytes)
        .map_err(|_| "Kunci publik Ed25519 tidak valid.".to_string())?;
    let sig_arr: [u8; 64] = sig_bytes
        .try_into()
        .map_err(|_| "Gagal membaca tanda tangan.".to_string())?;
    let signature = Signature::from_bytes(&sig_arr);
    verifying_key
        .verify_strict(&manifest_bytes, &signature)
        .map_err(|_| {
            "Paket ditolak: tanda tangan digital tidak valid atau paket telah dimodifikasi."
                .to_string()
        })?;

    let manifest: OcsManifest = serde_json::from_slice(&manifest_bytes)
        .map_err(|e| format!("Format manifest.json tidak valid: {e}"))?;

    if manifest.application != "OCS" {
        return Err("Paket ini bukan paket resmi untuk aplikasi OCS.".to_string());
    }
    if !is_valid_sha256_hex(&manifest.checksums_sha256) {
        return Err("Hash checksums dalam manifest tidak valid.".to_string());
    }

    let checksums_bytes = read_zip_bounded(&mut archive, "checksums.json", MAX_METADATA_BYTES)?;
    if sha256_hex(&checksums_bytes) != manifest.checksums_sha256 {
        return Err("Paket ditolak: checksums.json tidak cocok dengan manifest.".to_string());
    }

    let records: Vec<OcsChecksumRecord> = serde_json::from_slice(&checksums_bytes)
        .map_err(|e| format!("Format checksums.json tidak valid: {e}"))?;
    if records.is_empty() {
        return Err("Paket tidak memiliki payload apa pun.".to_string());
    }

    // Verify exact inventory: manifest + sig + checksums + all records
    if records.len() + 3 != archive_file_names.len() {
        return Err("Inventaris file dalam paket tidak sesuai dengan checksums.json.".to_string());
    }

    let mut total_payload_bytes: u64 = 0;
    let mut record_map: HashMap<String, &OcsChecksumRecord> = HashMap::new();
    for rec in &records {
        if !is_safe_relative_path(&rec.path)
            || !rec.path.starts_with("payload/")
            || !is_valid_sha256_hex(&rec.sha256)
        {
            return Err(format!("Entri checksum tidak valid: {}", rec.path));
        }
        if record_map
            .insert(rec.path.to_ascii_lowercase(), rec)
            .is_some()
        {
            return Err("Duplikasi path pada checksums.json.".to_string());
        }
        total_payload_bytes = total_payload_bytes
            .checked_add(rec.size)
            .ok_or_else(|| "Ukuran payload melampaui batas.".to_string())?;
        if total_payload_bytes > MAX_PAYLOAD_BYTES {
            return Err("Total ukuran payload melampaui batas 1 GiB.".to_string());
        }
    }

    // Verify every payload file's SHA-256 and size
    let mut buf = [0u8; 64 * 1024];
    for rec in &records {
        let mut entry = archive
            .by_name(&rec.path)
            .map_err(|_| format!("Payload hilang dalam arsip: {}", rec.path))?;
        if entry.size() != rec.size {
            return Err(format!("Ukuran payload tidak cocok: {}", rec.path));
        }
        let mut hasher = Sha256::new();
        let mut read_total: u64 = 0;
        loop {
            let n = entry
                .read(&mut buf)
                .map_err(|e| format!("Gagal membaca payload {}: {e}", rec.path))?;
            if n == 0 {
                break;
            }
            read_total = read_total
                .checked_add(n as u64)
                .ok_or_else(|| "Overflow pembacaan payload.".to_string())?;
            if read_total > rec.size {
                return Err(format!(
                    "Payload melebihi ukuran yang dideklarasikan: {}",
                    rec.path
                ));
            }
            hasher.update(&buf[..n]);
        }
        if read_total != rec.size || hex::encode(hasher.finalize()) != rec.sha256 {
            return Err(format!(
                "Checksum payload tidak cocok (file korup): {}",
                rec.path
            ));
        }
    }

    // Check disk space (require 2x payload + 150 MiB buffer)
    let required_bytes = total_payload_bytes
        .saturating_mul(2)
        .saturating_add(150 * 1024 * 1024);
    let free_bytes = available_disk_space(staging_parent);
    let disk_space_ok = free_bytes >= required_bytes;

    // Compatibility evaluation
    let (eligible, reason) =
        evaluate_compatibility(&manifest, node_cfg, disk_space_ok, &archive_file_names);

    Ok(OcsInspection {
        file_path: package_path.display().to_string(),
        file_name: package_path
            .file_name()
            .map(|n| n.to_string_lossy().to_string())
            .unwrap_or_default(),
        signature_valid: true,
        checksums_valid: true,
        disk_space_ok,
        eligible,
        reason,
        total_payload_bytes,
        manifest,
    })
}

fn evaluate_compatibility(
    m: &OcsManifest,
    cfg: &NodeConfig,
    disk_space_ok: bool,
    archive_files: &HashSet<String>,
) -> (bool, Option<String>) {
    if m.minimum_supported_version.is_empty()
        || semver::Version::parse(&m.minimum_supported_version).is_err()
    {
        return (
            false,
            Some("Versi minimum aplikasi tidak valid atau tidak tercatat.".into()),
        );
    }
    if m.package_id.is_empty() || chrono::DateTime::parse_from_rfc3339(&m.release_date).is_err() {
        return (
            false,
            Some("Identitas atau tanggal rilis paket tidak valid.".into()),
        );
    }
    if m.package_type != "application" {
        return (
            false,
            Some("Distribusi konten belum didukung pada fase migrasi ini.".into()),
        );
    }
    if !disk_space_ok {
        return (
            false,
            Some(
                "Ruang penyimpanan tidak mencukupi untuk mengekstrak dan membackup pembaruan."
                    .to_string(),
            ),
        );
    }

    if m.package_format_version == 1 {
        return (
            false,
            Some("Paket format v1 (legacy CLI) tidak kompatibel dengan aplikasi desktop Tauri v2. Gunakan paket .ocs v2.".to_string()),
        );
    }
    if m.package_format_version != 2 {
        return (
            false,
            Some(format!(
                "Versi format paket ({}) tidak didukung.",
                m.package_format_version
            )),
        );
    }

    if m.platform != current_platform() || normalize_arch(&m.architecture) != current_arch() {
        return (
            false,
            Some(format!(
                "Paket ditujukan untuk {}/{}, tidak cocok dengan perangkat ini ({}/{}).",
                m.platform,
                m.architecture,
                current_platform(),
                current_arch()
            )),
        );
    }

    match m.package_type.as_str() {
        "application" => {
            let Ok(target_ver) = semver::Version::parse(&m.version) else {
                return (false, Some("Format versi target tidak valid.".to_string()));
            };
            let Ok(current_ver) = semver::Version::parse(&cfg.app_version) else {
                return (
                    false,
                    Some("Format versi terinstal tidak valid.".to_string()),
                );
            };
            if target_ver <= current_ver || m.release_sequence <= cfg.release_sequence {
                return (
                    false,
                    Some(format!(
                        "Downgrade atau instalasi ulang versi yang sama ditolak (terinstal v{}, paket v{}).",
                        cfg.app_version, m.version
                    )),
                );
            }
            if !m.minimum_supported_version.is_empty() {
                if let Ok(min_ver) = semver::Version::parse(&m.minimum_supported_version) {
                    if current_ver < min_ver {
                        return (
                            false,
                            Some(format!(
                                "Membutuhkan minimal aplikasi versi v{} (saat ini v{}).",
                                min_ver, current_ver
                            )),
                        );
                    }
                }
            }
            if cfg.release_sequence < m.minimum_installed_sequence {
                return (
                    false,
                    Some(
                        "Urutan rilis aplikasi saat ini terlalu lama untuk paket ini.".to_string(),
                    ),
                );
            }
            if cfg.schema_version < m.minimum_schema_version
                || m.target_schema_version < cfg.schema_version
            {
                return (
                    false,
                    Some(format!(
                        "Versi schema database tidak kompatibel (saat ini {}, paket {}..{}).",
                        cfg.schema_version, m.minimum_schema_version, m.target_schema_version
                    )),
                );
            }
            let expected_entry = if m.entrypoint.starts_with("payload/") {
                m.entrypoint.clone()
            } else {
                format!("payload/{}", m.entrypoint)
            };
            if m.entrypoint.is_empty() || !archive_files.contains(&expected_entry) {
                return (
                    false,
                    Some("Installer aplikasi tidak ditemukan di dalam paket.".to_string()),
                );
            }
            (true, None)
        }
        "content" => {
            if m.content_version.as_deref().unwrap_or("").is_empty() {
                return (
                    false,
                    Some("Paket konten tidak menyertakan content_version.".to_string()),
                );
            }
            if !m.minimum_supported_version.is_empty() {
                if let (Ok(min_ver), Ok(cur_ver)) = (
                    semver::Version::parse(&m.minimum_supported_version),
                    semver::Version::parse(&cfg.app_version),
                ) {
                    if cur_ver < min_ver {
                        return (
                            false,
                            Some(format!(
                                "Paket materi membutuhkan aplikasi minimal v{}.",
                                min_ver
                            )),
                        );
                    }
                }
            }
            (true, None)
        }
        other => (false, Some(format!("Tipe paket tidak didukung: {other}"))),
    }
}

/// Re-verifies and extracts `payload/` from an inspected `.ocs` package into a clean staging directory.
pub fn extract_verified_payload(
    package_path: &Path,
    public_key_bytes: &[u8; 32],
    node_cfg: &NodeConfig,
    staging_dir: &Path,
) -> Result<(OcsInspection, PathBuf), String> {
    let inspection = inspect_ocs_package(package_path, public_key_bytes, node_cfg, staging_dir)?;
    if !inspection.eligible {
        return Err(inspection
            .reason
            .unwrap_or_else(|| "Paket tidak memenuhi syarat instalasi.".to_string()));
    }

    if staging_dir.exists() {
        return Err("Direktori ekstraksi harus baru dan belum digunakan.".into());
    }
    fs::create_dir_all(staging_dir).map_err(|e| format!("Gagal membuat direktori staging: {e}"))?;

    let file = File::open(package_path)
        .map_err(|e| format!("Gagal membuka paket untuk ekstraksi: {e}"))?;
    let mut archive =
        ZipArchive::new(file).map_err(|e| format!("Gagal membaca arsip untuk ekstraksi: {e}"))?;

    let checksums_bytes = read_zip_bounded(&mut archive, "checksums.json", MAX_METADATA_BYTES)?;
    let records: Vec<OcsChecksumRecord> = serde_json::from_slice(&checksums_bytes)
        .map_err(|e| format!("Format checksums.json tidak valid: {e}"))?;

    let staging_canon =
        fs::canonicalize(staging_dir).map_err(|e| format!("Gagal resolves staging dir: {e}"))?;
    let mut buf = [0u8; 64 * 1024];

    for rec in &records {
        let rel = rec.path.strip_prefix("payload/").unwrap_or(&rec.path);
        if !is_safe_relative_path(rel) {
            return Err(format!("Path ekstraksi tidak aman: {rel}"));
        }
        let dest_path = staging_canon.join(rel);
        if let Some(parent) = dest_path.parent() {
            fs::create_dir_all(parent).map_err(|e| format!("Gagal membuat folder staging: {e}"))?;
            let parent_canon = fs::canonicalize(parent)
                .map_err(|e| format!("Gagal validasi folder staging: {e}"))?;
            if !parent_canon.starts_with(&staging_canon) {
                return Err("Path traversal terdeteksi saat ekstraksi.".to_string());
            }
        }

        let mut entry = archive
            .by_name(&rec.path)
            .map_err(|_| format!("Entri hilang: {}", rec.path))?;
        let mut out_file = OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&dest_path)
            .map_err(|e| format!("Gagal menulis file staging {}: {e}", dest_path.display()))?;

        let mut hasher = Sha256::new();
        let mut written: u64 = 0;
        loop {
            let n = entry
                .read(&mut buf)
                .map_err(|e| format!("Gagal membaca arsip: {e}"))?;
            if n == 0 {
                break;
            }
            written += n as u64;
            if written > rec.size {
                return Err("Ukuran file melebihi checksum saat ekstraksi.".to_string());
            }
            hasher.update(&buf[..n]);
            out_file
                .write_all(&buf[..n])
                .map_err(|e| format!("Gagal menulis staging: {e}"))?;
        }
        out_file
            .sync_all()
            .map_err(|e| format!("Gagal sinkronisasi file staging: {e}"))?;
        if written != rec.size || hex::encode(hasher.finalize()) != rec.sha256 {
            return Err(format!("Checksum gagal setelah ekstraksi: {}", rec.path));
        }
    }

    let entrypoint_rel = inspection
        .manifest
        .entrypoint
        .strip_prefix("payload/")
        .unwrap_or(&inspection.manifest.entrypoint);
    Ok((inspection.clone(), staging_canon.join(entrypoint_rel)))
}
