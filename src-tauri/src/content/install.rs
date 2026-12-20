use super::api::{self, Error, Portal, Session};
use super::manifest::{Entry, Manifest};
use super::storage::{self, Active};
use reqwest::blocking::Client;
use reqwest::header::{ACCEPT_ENCODING, CONTENT_ENCODING, CONTENT_RANGE, RANGE};
use std::collections::HashMap;
use std::fs::{self, File, OpenOptions};
use std::io::{Read, Seek, SeekFrom, Write};
use std::path::{Path, PathBuf};
use std::time::Duration;

fn reset(part: &Path) -> Result<(), Error> {
    File::create(part)
        .map(|_| ())
        .map_err(|_| Error::Failed("Staging unduhan tidak dapat direset.".into()))
}

fn io_error() -> Error {
    Error::Failed("Penulisan konten gagal. Periksa penyimpanan.".into())
}

fn resume_matches(value: &str, offset: u64, size: u64) -> bool {
    let Some((bounds, total)) = value.strip_prefix("bytes ").and_then(|r| r.split_once('/')) else {
        return false;
    };
    let Some((first, last)) = bounds.split_once('-') else {
        return false;
    };
    size > offset
        && first.parse::<u64>() == Ok(offset)
        && last.parse::<u64>() == Ok(size - 1)
        && total.parse::<u64>() == Ok(size)
}

fn download(
    portal: &Portal,
    session: &mut Session,
    client: &Client,
    version: u64,
    entry: &Entry,
    part: &Path,
    progress: &mut impl FnMut(u64),
) -> Result<(), Error> {
    if storage::verified(part, entry) {
        progress(entry.size);
        return Ok(());
    }
    for attempt in 0..4 {
        let result = (|| {
            let mut offset = storage::file_size(part)
                .map_err(Error::Failed)?
                .unwrap_or(0);
            if offset > 0 && offset >= entry.size {
                reset(part)?;
                offset = 0;
            }
            let url = portal.signed_url(session, version, &entry.sha256)?;
            let mut request = client.get(url).header(ACCEPT_ENCODING, "identity");
            if offset > 0 {
                request = request.header(RANGE, format!("bytes={offset}-"));
            }
            let mut response = request.send().map_err(|_| Error::Offline)?;
            match response.status().as_u16() {
                200 => {
                    reset(part)?;
                    offset = 0;
                }
                206 if offset > 0
                    && response
                        .headers()
                        .get(CONTENT_RANGE)
                        .and_then(|header| header.to_str().ok())
                        .is_some_and(|value| resume_matches(value, offset, entry.size)) =>
                {
                    ()
                }
                206 | 416 => {
                    reset(part)?;
                    return Err(Error::Retry(Duration::from_secs(1)));
                }
                401 | 403 | 404 | 429 | 500..=599 => {
                    return Err(Error::Retry(Duration::from_secs(2)))
                }
                _ => return Err(Error::Failed("Penyimpanan Portal menolak unduhan.".into())),
            }
            if response
                .headers()
                .get(CONTENT_ENCODING)
                .is_some_and(|value| value != "identity")
            {
                return Err(Error::Failed(
                    "Unduhan menggunakan encoding yang tidak didukung.".into(),
                ));
            }
            let mut file = OpenOptions::new()
                .write(true)
                .open(part)
                .map_err(|_| io_error())?;
            file.seek(SeekFrom::Start(offset)).map_err(|_| io_error())?;
            let mut bytes = offset;
            progress(bytes);
            let mut buffer = [0; 64 * 1024];
            loop {
                let size = response.read(&mut buffer).map_err(|_| Error::Offline)?;
                if size == 0 {
                    break;
                }
                bytes += size as u64;
                if bytes > entry.size {
                    drop(file);
                    reset(part)?;
                    return Err(Error::Retry(Duration::from_secs(1)));
                }
                file.write_all(&buffer[..size]).map_err(|_| io_error())?;
                progress(bytes);
            }
            file.sync_all().map_err(|_| io_error())?;
            drop(file);
            if bytes < entry.size {
                return Err(Error::Offline);
            }
            if !storage::verified(part, entry) {
                reset(part)?;
                return Err(Error::Retry(Duration::from_secs(1)));
            }
            Ok(())
        })();
        match result {
            Err(Error::Offline) if attempt < 3 => {
                std::thread::sleep(Duration::from_secs(1 << attempt))
            }
            Err(Error::Retry(wait)) if attempt < 3 => {
                std::thread::sleep(wait.max(Duration::from_secs(1 << attempt)))
            }
            result => return result,
        }
    }
    unreachable!()
}

pub struct Plan {
    tree: PathBuf,
    staging: PathBuf,
    entries: Vec<(Entry, PathBuf, Option<PathBuf>)>,
    total: u64,
}

impl Plan {
    pub fn prepare(
        root: &Path,
        target: &Manifest,
        active: Option<&Active>,
    ) -> Result<Self, String> {
        storage::directory(root, false)?;
        let staging_parent = root.join("staging");
        storage::directory(&staging_parent, true)?;
        let staging = staging_parent.join(format!("v{}-{}", target.version, target.release_id));
        storage::directory(&staging, true)?;
        let tree = staging.join("tree");
        storage::directory(&tree, true)?;
        let releases = root.join("releases");
        storage::directory(&releases, true)?;

        let mut sources: HashMap<String, Vec<PathBuf>> = HashMap::new();
        if let Some(active) = active {
            for reference in [Some(&active.current), active.previous.as_ref()]
                .into_iter()
                .flatten()
            {
                if let Ok((dir, manifest)) = storage::release(root, reference) {
                    for entry in manifest.files {
                        if let Ok(path) = storage::logical(&dir, &entry.path, false) {
                            sources.entry(entry.sha256).or_default().push(path);
                        }
                    }
                }
            }
        }
        let mut entries = Vec::new();
        let mut planned = HashMap::new();
        let mut needed = 0u64;
        let mut total = 0u64;
        for entry in &target.files {
            let destination = storage::logical(&tree, &entry.path, true)?;
            if storage::verified(&destination, entry) {
                planned.insert(entry.sha256.clone(), destination);
                continue;
            }

            let mut source = planned.get(&entry.sha256).cloned();
            if source.is_none() {
                source = sources.get(&entry.sha256).and_then(|paths| {
                    paths
                        .iter()
                        .find(|path| storage::verified(path, entry))
                        .cloned()
                });
            }
            if source.is_none() {
                let part = staging.join(format!("{}.part", entry.sha256));
                let existing = storage::file_size(&part)?.unwrap_or(0);
                // Count complete bad parts in full because a retry will reset them.
                let saved = if existing < entry.size || storage::verified(&part, entry) {
                    existing
                } else {
                    0
                };
                needed = needed.saturating_add(entry.size - saved);
                total = total.saturating_add(entry.size);
            } else {
                needed = needed.saturating_add(entry.size);
            }
            entries.push((entry.clone(), destination.clone(), source));
            planned.insert(entry.sha256.clone(), destination);
        }
        if fs2::available_space(root).map_err(|_| "Ruang penyimpanan tidak dapat diperiksa.")?
            < needed.saturating_add(64 * 1024 * 1024)
        {
            return Err("Ruang penyimpanan konten tidak mencukupi.".into());
        }
        Ok(Self {
            tree,
            staging,
            entries,
            total,
        })
    }

    pub fn stage(
        self,
        target: &Manifest,
        portal: &Portal,
        session: &mut Session,
        mut progress: impl FnMut(&str, u64, u64),
    ) -> Result<PathBuf, Error> {
        let client = api::client(Duration::from_secs(3600)).map_err(Error::Failed)?;
        let mut downloaded = 0u64;
        progress("downloading", downloaded, self.total);
        for (entry, destination, source) in self.entries {
            if let Some(source) = source {
                fs::copy(source, &destination).map_err(|_| io_error())?;
                OpenOptions::new()
                    .write(true)
                    .open(&destination)
                    .and_then(|file| file.sync_all())
                    .map_err(|_| io_error())?;
            } else {
                let part = self.staging.join(format!("{}.part", entry.sha256));
                download(
                    portal,
                    session,
                    &client,
                    target.version,
                    &entry,
                    &part,
                    &mut |bytes| {
                        progress("downloading", downloaded + bytes, self.total);
                    },
                )?;
                crate::config::replace_file(&part, &destination).map_err(|_| io_error())?;
                downloaded += entry.size;
            }
        }
        progress("verifying", downloaded, self.total);
        storage::verify_release(&self.tree, target).map_err(Error::Failed)?;
        let bytes = serde_json::to_vec(target).map_err(|_| io_error())?;
        storage::file_size(&self.tree.join("manifest.json")).map_err(Error::Failed)?;
        crate::config::atomic_write_bytes(&self.tree.join("manifest.json"), &bytes)
            .map_err(Error::Failed)?;
        Ok(self.tree)
    }
}

#[cfg(test)]
mod tests {
    use super::resume_matches;
    #[test]
    fn resume_requires_exact_range_and_object_length() {
        assert!(resume_matches("bytes 6-9/10", 6, 10));
        for wrong in ["bytes 5-9/10", "bytes 6-8/10", "bytes 6-9/12", "bytes */10"] {
            assert!(!resume_matches(wrong, 6, 10));
        }
    }
}

#[cfg(test)]
mod incremental_tests {
    use super::*;
    use crate::content::storage::ReleaseRef;
    use std::io::{BufRead, BufReader};
    use std::net::{TcpListener, TcpStream};
    use std::sync::{Arc, Mutex};

    struct FixtureRoot(PathBuf);
    impl Drop for FixtureRoot {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    struct Mock {
        base: url::Url,
        hits: Arc<Mutex<Vec<String>>>,
        files: Arc<Mutex<HashMap<String, String>>>,
    }

    fn mock_http(
        mut stream: TcpStream,
        base: &str,
        hits: &Mutex<Vec<String>>,
        files: &Mutex<HashMap<String, String>>,
    ) {
        let mut reader = BufReader::new(&mut stream);
        let mut line = String::new();
        reader.read_line(&mut line).unwrap();
        let path = line.split_whitespace().nth(1).unwrap().to_string();
        let mut range = None;
        let mut cookies = false;
        let mut content_length = 0;
        loop {
            line.clear();
            reader.read_line(&mut line).unwrap();
            let lower = line.to_ascii_lowercase();
            if let Some(value) = lower.strip_prefix("range: bytes=") {
                range = value
                    .trim()
                    .strip_suffix('-')
                    .and_then(|start| start.parse::<usize>().ok());
            }
            if lower.starts_with("cookie:") {
                cookies = true;
            }
            if let Some(size) = lower.strip_prefix("content-length:") {
                content_length = size.trim().parse().unwrap();
            }
            if line == "\r\n" || line.is_empty() {
                break;
            }
        }
        reader.read_exact(&mut vec![0; content_length]).unwrap();
        let (status, headers, data) = if path == "/api/auth/sign-in/email" {
            (
                "200 OK",
                "Set-Cookie: better-auth.session_token=test-token; HttpOnly\r\n".to_string(),
                "{}".to_string(),
            )
        } else if let Some(hash) = path.strip_prefix("/object/") {
            assert!(
                !cookies,
                "Portal cookies must never reach the object endpoint"
            );
            let (hash, _) = hash.split_once('?').unwrap();
            let bytes = files.lock().unwrap()[hash].clone();
            let mut seen = hits.lock().unwrap();
            let first = !seen.iter().any(|hit| hit == hash);
            seen.push(hash.into());
            drop(seen);
            if bytes == "media bytes changed" && first {
                ("403 Forbidden", String::new(), String::new())
            } else if bytes == "lesson stream interrupted" && first {
                write!(
                    stream,
                    "HTTP/1.1 200 OK\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                    bytes.len(),
                    &bytes[..7]
                )
                .unwrap();
                return;
            } else if let Some(start) = range.filter(|_| bytes == "lesson stream interrupted") {
                assert_eq!(start, 7);
                (
                    "206 Partial Content",
                    format!(
                        "Content-Range: bytes {start}-{}/{}\r\n",
                        bytes.len() - 1,
                        bytes.len()
                    ),
                    bytes[start..].to_string(),
                )
            } else if range.is_some() {
                (
                    "206 Partial Content",
                    "Content-Range: bytes 0-1/2\r\n".to_string(),
                    "xx".to_string(),
                )
            } else {
                ("200 OK", String::new(), bytes)
            }
        } else {
            assert!(cookies);
            let hash = path.rsplit('/').next().unwrap();
            let grant = uuid::Uuid::new_v4();
            let data = serde_json::json!({
                "success": true, "data": { "url": format!("{base}object/{hash}?grant={grant}"), "expires_in": 900 },
            });
            ("200 OK", String::new(), data.to_string())
        };
        let _ = write!(
            stream,
            "HTTP/1.1 {status}\r\n{headers}Content-Length: {}\r\nConnection: close\r\n\r\n{data}",
            data.len()
        );
    }

    fn mock() -> Mock {
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let base = url::Url::parse(&format!("http://{}/", listener.local_addr().unwrap())).unwrap();
        let hits = Arc::new(Mutex::new(Vec::new()));
        let files = Arc::new(Mutex::new(HashMap::new()));
        let (thread_base, thread_hits, thread_files) = (base.clone(), hits.clone(), files.clone());
        std::thread::spawn(move || {
            for stream in listener.incoming().map_while(Result::ok) {
                mock_http(stream, thread_base.as_str(), &thread_hits, &thread_files);
            }
        });
        Mock { base, hits, files }
    }

    fn target(
        mock: &Mock,
        previous: &Manifest,
        version: u64,
        contents: &HashMap<String, String>,
    ) -> Manifest {
        let mut manifest = previous.clone();
        if version != previous.version {
            manifest.previous_release_id = Some(previous.release_id.clone());
            manifest.release_id = uuid::Uuid::new_v4().to_string();
            manifest.version = version;
        }
        manifest.files = contents
            .iter()
            .map(|(path, bytes)| {
                let sha256 = hex::encode(sha2::Sha256::digest(bytes.as_bytes()));
                mock.files
                    .lock()
                    .unwrap()
                    .insert(sha256.clone(), bytes.clone());
                Entry {
                    path: path.clone(),
                    object_key: format!("content/objects/sha256/{sha256}"),
                    size: bytes.len() as u64,
                    sha256,
                }
            })
            .collect();
        Manifest::parse(&serde_json::to_vec(&manifest).unwrap()).unwrap()
    }

    use sha2::Digest;

    fn stage(
        root: &Path,
        manifest: &Manifest,
        portal: &Portal,
        session: &mut Session,
        before: Option<&Active>,
    ) -> Active {
        let tree = Plan::prepare(root, manifest, before)
            .unwrap()
            .stage(manifest, portal, session, |_, _, _| {})
            .unwrap();
        let current = ReleaseRef {
            version: manifest.version,
            generation: uuid::Uuid::new_v4().to_string(),
        };
        let final_path = root.join("releases").join(current.directory().unwrap());
        storage::promote(&tree, &final_path, manifest).unwrap();
        let candidate = storage::completed_candidate(root, manifest).unwrap();
        assert_eq!(candidate.generation, current.generation);
        if let Some(old) = before {
            assert_eq!(
                storage::active(root).unwrap().unwrap().current.generation,
                old.current.generation
            );
        } else {
            assert!(storage::active(root).unwrap().is_none());
        }
        let active = Active {
            current,
            previous: before.map(|state| state.current.clone()),
        };
        storage::activate(root, &active).unwrap();
        active
    }

    #[test]
    fn incremental_object_requests_track_file_changes_and_verify_repair() {
        let fixture: serde_json::Value =
            serde_json::from_str(include_str!("../../../tests/fixtures/content-release.json"))
                .unwrap();
        let first = Manifest::parse(&serde_json::to_vec(&fixture["manifest"]).unwrap()).unwrap();
        let mut contents: HashMap<String, String> =
            serde_json::from_value(fixture["contents"].clone()).unwrap();
        let root = FixtureRoot(
            std::env::temp_dir().join(format!("ocs-incremental-{}", uuid::Uuid::new_v4())),
        );
        fs::create_dir(&root.0).unwrap();
        let mock = mock();
        let portal = Portal::new(mock.base.clone()).unwrap();
        let mut session = portal
            .login("mock@example.invalid".into(), "example".into())
            .unwrap();
        let mut manifest = target(&mock, &first, 1, &contents);
        let mut active = stage(&root.0, &manifest, &portal, &mut session, None);
        assert_eq!(mock.hits.lock().unwrap().len(), contents.len());

        for (version, path, replacement) in [
            (10, "data/schedules.json", "schedule bytes changed"),
            (11, "materials/41/lesson.html", "lesson stream interrupted"),
            (12, "materials/41/quiz.html", "quiz bytes changed"),
            (13, "videos/intro.mp4", "media bytes changed"),
        ] {
            mock.hits.lock().unwrap().clear();
            contents.insert(path.into(), replacement.into());
            manifest = target(&mock, &manifest, version, &contents);
            let expected = manifest
                .files
                .iter()
                .find(|entry| entry.path == path)
                .unwrap();
            active = stage(&root.0, &manifest, &portal, &mut session, Some(&active));
            let expected_requests = if matches!(version, 11 | 13) { 2 } else { 1 };
            assert_eq!(
                *mock.hits.lock().unwrap(),
                vec![expected.sha256.clone(); expected_requests]
            );
        }

        mock.hits.lock().unwrap().clear();
        contents.remove("assets/nested.css");
        contents.insert(
            "assets/reused.css".into(),
            contents["assets/lesson.css"].clone(),
        );
        manifest = target(&mock, &manifest, 14, &contents);
        active = stage(&root.0, &manifest, &portal, &mut session, Some(&active));
        assert!(mock.hits.lock().unwrap().is_empty());
        let (current, _) = storage::release(&root.0, &active.current).unwrap();
        assert!(!current.join("assets/nested.css").exists());
        fs::remove_file(current.join("materials/41/lesson.html")).unwrap();
        fs::write(current.join("materials/41/quiz.html"), b"invalid content").unwrap();
        let previous = active.previous.take();
        let plan = Plan::prepare(&root.0, &manifest, Some(&active)).unwrap();
        let entry = manifest
            .files
            .iter()
            .find(|entry| entry.path == "materials/41/quiz.html")
            .unwrap();
        fs::write(plan.staging.join(format!("{}.part", entry.sha256)), b"quiz").unwrap();
        let repaired = plan
            .stage(&manifest, &portal, &mut session, |_, _, _| {})
            .unwrap();
        let hits = mock.hits.lock().unwrap();
        assert_eq!(hits.len(), 4);
        assert_eq!(
            hits.iter()
                .filter(|digest| *digest == &entry.sha256)
                .count(),
            2
        );
        drop(hits);
        storage::verify_release(&repaired, &manifest).unwrap();
        assert!(storage::promote(
            &repaired,
            &root.0.join("missing").join("release"),
            &manifest
        )
        .is_err());
        assert_eq!(
            storage::active(&root.0)
                .unwrap()
                .unwrap()
                .current
                .generation,
            active.current.generation
        );
        assert!(!storage::healthy(&current, &manifest.files));
        let previous = previous.unwrap();
        storage::activate(
            &root.0,
            &Active {
                current: previous.clone(),
                previous: None,
            },
        )
        .unwrap();
        assert_eq!(
            storage::active(&root.0)
                .unwrap()
                .unwrap()
                .current
                .generation,
            previous.generation
        );
    }

    #[test]
    fn preflight_refuses_an_inventory_larger_than_the_disk() {
        let fixture: serde_json::Value =
            serde_json::from_str(include_str!("../../../tests/fixtures/content-release.json"))
                .unwrap();
        let mut manifest =
            Manifest::parse(&serde_json::to_vec(&fixture["manifest"]).unwrap()).unwrap();
        manifest.files[0].size = super::super::manifest::MAX_SAFE_INTEGER;
        let root = FixtureRoot(
            std::env::temp_dir().join(format!("ocs-no-space-{}", uuid::Uuid::new_v4())),
        );
        fs::create_dir(&root.0).unwrap();
        let error = Plan::prepare(&root.0, &manifest, None)
            .err()
            .expect("disk preflight");
        assert!(error.contains("Ruang penyimpanan"));
        assert!(storage::active(&root.0).unwrap().is_none());
    }

    #[test]
    fn shared_manifest_rejects_unsafe_or_colliding_paths() {
        let fixture: serde_json::Value =
            serde_json::from_str(include_str!("../../../tests/fixtures/content-release.json"))
                .unwrap();
        let mut manifest =
            Manifest::parse(&serde_json::to_vec(&fixture["manifest"]).unwrap()).unwrap();
        let first = manifest.files[0].clone();
        for path in [
            "../escape",
            "C:/file",
            "COM0.txt",
            "file.",
            "manifest.json/file",
            "ASSETS/new.css",
            "assets",
        ] {
            manifest.files.push(Entry {
                path: path.into(),
                ..first.clone()
            });
            assert!(
                Manifest::parse(&serde_json::to_vec(&manifest).unwrap()).is_err(),
                "{path}"
            );
            manifest.files.pop();
        }
        manifest.schema_version = 2;
        assert!(Manifest::parse(&serde_json::to_vec(&manifest).unwrap()).is_err());
    }
}
