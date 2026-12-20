use super::manifest::{self, Entry, Manifest, JSON_LIMIT};
use crate::config::{atomic_write_bytes, replace_file};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::fs::{self, File, Metadata};
use std::io::{self, Read};
use std::path::{Path, PathBuf};

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ReleaseRef {
    pub version: u64,
    pub generation: String,
}

impl ReleaseRef {
    pub fn directory(&self) -> Result<String, String> {
        if !manifest::version(self.version) || !manifest::uuid(&self.generation) {
            return Err("Identitas rilis lokal tidak valid.".into());
        }
        Ok(format!("v{}-{}", self.version, self.generation))
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Active {
    pub current: ReleaseRef,
    pub previous: Option<ReleaseRef>,
}

fn regular(info: &Metadata) -> bool {
    if info.file_type().is_symlink() {
        return false;
    }
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        if info.file_attributes() & 0x400 != 0 {
            return false;
        }
    }
    true
}

pub fn directory(path: &Path, create: bool) -> Result<(), String> {
    if create && !path.exists() {
        match fs::create_dir(path) {
            Ok(()) => (),
            Err(error) if error.kind() == io::ErrorKind::AlreadyExists => (),
            Err(_) => return Err("Folder konten tidak dapat dibuat.".into()),
        }
    }
    match fs::symlink_metadata(path) {
        Ok(info) if regular(&info) && info.is_dir() => Ok(()),
        _ => Err("Folder konten tidak aman atau tidak tersedia.".into()),
    }
}

pub fn file_size(path: &Path) -> Result<Option<u64>, String> {
    match fs::symlink_metadata(path) {
        Ok(info) if regular(&info) && info.is_file() => Ok(Some(info.len())),
        Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(None),
        _ => Err("File konten lokal tidak aman atau tidak dapat dibaca.".into()),
    }
}

pub fn logical(root: &Path, relative: &str, create: bool) -> Result<PathBuf, String> {
    if !manifest::portable(relative) {
        return Err("Path konten tidak valid.".into());
    }
    directory(root, false)?;
    let mut path = root.to_path_buf();
    let mut segments = relative.split('/').peekable();
    while let Some(segment) = segments.next() {
        path.push(segment);
        if segments.peek().is_some() {
            directory(&path, create)?;
        }
    }
    file_size(&path)?;
    Ok(path)
}

fn read(path: &Path) -> Result<Vec<u8>, String> {
    let Some(size) = file_size(path)? else {
        return Err("Metadata konten hilang.".into());
    };
    if size > JSON_LIMIT {
        return Err("Metadata konten terlalu besar.".into());
    }
    let mut bytes = Vec::new();
    File::open(path)
        .and_then(|file| file.take(JSON_LIMIT + 1).read_to_end(&mut bytes))
        .map_err(|_| "Metadata konten tidak dapat dibaca.")?;
    if bytes.len() as u64 > JSON_LIMIT {
        return Err("Metadata konten terlalu besar.".into());
    }
    Ok(bytes)
}

pub fn active(root: &Path) -> Result<Option<Active>, String> {
    directory(root, false)?;
    let file = root.join("active.json");
    if file_size(&file)?.is_none() {
        return Ok(None);
    }
    let pointer: Active =
        serde_json::from_slice(&read(&file)?).map_err(|_| "Penunjuk rilis lokal rusak.")?;
    pointer.current.directory()?;
    if let Some(previous) = &pointer.previous {
        previous.directory()?;
    }
    Ok(Some(pointer))
}

pub fn release(root: &Path, reference: &ReleaseRef) -> Result<(PathBuf, Manifest), String> {
    directory(root, false)?;
    let releases = root.join("releases");
    directory(&releases, false)?;
    let candidate = releases.join(reference.directory()?);
    directory(&candidate, false)?;
    let manifest = Manifest::parse(&read(&candidate.join("manifest.json"))?)?;
    if manifest.version != reference.version {
        return Err("Versi konten lokal tidak sesuai.".into());
    }
    Ok((candidate, manifest))
}

pub fn verified(path: &Path, entry: &Entry) -> bool {
    if file_size(path).ok().flatten() != Some(entry.size) {
        return false;
    }
    let mut digest = Sha256::new();
    File::open(path)
        .and_then(|file| io::copy(&mut file.take(entry.size.saturating_add(1)), &mut digest))
        .is_ok_and(|size| size == entry.size && hex::encode(digest.finalize()) == entry.sha256)
}

pub fn healthy(root: &Path, files: &[Entry]) -> bool {
    files.iter().all(|entry| {
        logical(root, &entry.path, false)
            .ok()
            .and_then(|path| file_size(&path).ok().flatten())
            == Some(entry.size)
    })
}

pub fn verify_release(root: &Path, manifest: &Manifest) -> Result<(), String> {
    for entry in &manifest.files {
        let path = logical(root, &entry.path, false)?;
        if !verified(&path, entry) {
            return Err("Verifikasi berkas rilis gagal.".into());
        }
    }
    Ok(())
}

pub fn sync_dir(path: &Path) -> Result<(), String> {
    #[cfg(unix)]
    File::open(path)
        .and_then(|file| file.sync_all())
        .map_err(|_| "Folder konten gagal disinkronkan.")?;
    #[cfg(not(unix))]
    let _ = path;
    Ok(())
}

pub fn promote(tree: &Path, final_path: &Path, manifest: &Manifest) -> Result<(), String> {
    let mut directories = std::collections::HashSet::new();
    for entry in &manifest.files {
        let path = Path::new(&entry.path);
        for parent in path
            .ancestors()
            .skip(1)
            .filter(|parent| !parent.as_os_str().is_empty())
        {
            directories.insert(parent);
        }
    }
    for dir in directories {
        sync_dir(&tree.join(dir))?;
    }
    sync_dir(tree)?;
    replace_file(tree, final_path).map_err(|_| "Rilis konten gagal disiapkan.")?;
    sync_dir(final_path.parent().ok_or("Folder rilis tidak valid.")?)?;
    sync_dir(tree.parent().ok_or("Folder staging tidak valid.")?)
}

pub fn activate(root: &Path, pointer: &Active) -> Result<(), String> {
    let bytes = serde_json::to_vec(pointer).map_err(|_| "Penunjuk rilis tidak dapat disimpan.")?;
    directory(root, false)?;
    file_size(&root.join("active.json"))?;
    atomic_write_bytes(&root.join("active.json"), &bytes)?;
    sync_dir(root)
}

pub fn completed_candidate(root: &Path, manifest: &Manifest) -> Option<ReleaseRef> {
    directory(&root.join("releases"), false).ok()?;
    let prefix = format!("v{}-", manifest.version);
    for entry in fs::read_dir(root.join("releases")).ok()?.flatten() {
        let name = entry.file_name();
        let Some(generation) = name.to_str().and_then(|name| name.strip_prefix(&prefix)) else {
            continue;
        };
        let reference = ReleaseRef {
            version: manifest.version,
            generation: generation.into(),
        };
        if let Ok((dir, local)) = release(root, &reference) {
            if local == *manifest && verify_release(&dir, &local).is_ok() {
                return Some(reference);
            }
        }
    }
    None
}
