use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};

pub const MAX_SAFE_INTEGER: u64 = 9_007_199_254_740_991;
pub const JSON_LIMIT: u64 = 64 * 1024 * 1024;

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
pub struct Entry {
    pub path: String,
    pub object_key: String,
    pub size: u64,
    pub sha256: String,
}

#[derive(Clone, Debug, Deserialize, Serialize, PartialEq, Eq)]
pub struct Manifest {
    pub schema_version: u32,
    pub version: u64,
    pub published_at: String,
    pub release_id: String,
    #[serde(deserialize_with = "Deserialize::deserialize")]
    pub previous_release_id: Option<String>,
    pub files: Vec<Entry>,
}

pub fn uuid(value: &str) -> bool {
    uuid::Uuid::parse_str(value).is_ok_and(|id| {
        id.get_version_num() == 4
            && id.get_variant() == uuid::Variant::RFC4122
            && id.to_string() == value
    })
}

pub fn version(value: u64) -> bool {
    (1..=MAX_SAFE_INTEGER).contains(&value)
}

pub fn portable(path: &str) -> bool {
    path.len() <= 240
        && path.split('/').all(|segment| {
            let alnum = |b: u8| b.is_ascii_alphanumeric() || b == b'_';
            let stem = segment.split('.').next().unwrap_or("").to_ascii_lowercase();
            let reserved = matches!(stem.as_str(), "con" | "prn" | "aux" | "nul")
                || (stem.len() == 4
                    && (stem.starts_with("com") || stem.starts_with("lpt"))
                    && stem.as_bytes()[3].is_ascii_digit());
            segment.len() <= 128
                && segment.bytes().next().is_some_and(alnum)
                && segment
                    .bytes()
                    .all(|b| alnum(b) || matches!(b, b'.' | b'-'))
                && !segment.ends_with('.')
                && !reserved
        })
}

impl Manifest {
    pub fn parse(bytes: &[u8]) -> Result<Self, String> {
        let manifest: Self =
            serde_json::from_slice(bytes).map_err(|_| "Format manifest konten tidak valid.")?;
        manifest.validate()?;
        Ok(manifest)
    }

    fn validate(&self) -> Result<(), String> {
        let date = chrono::DateTime::parse_from_rfc3339(&self.published_at).ok();
        if self.schema_version != 1
            || !version(self.version)
            || !uuid(&self.release_id)
            || match &self.previous_release_id {
                Some(id) => self.version == 1 || !uuid(id),
                None => self.version != 1,
            }
            || !date.is_some_and(|value| {
                value.to_rfc3339_opts(chrono::SecondsFormat::Millis, true) == self.published_at
            })
        {
            return Err("Versi atau format manifest konten tidak kompatibel.".into());
        }

        let mut files = HashSet::new();
        let mut directories = HashMap::new();
        let mut sizes = HashMap::new();
        for entry in &self.files {
            let path = entry.path.to_ascii_lowercase();
            let sha = &entry.sha256;
            if !portable(&entry.path)
                || entry.size > MAX_SAFE_INTEGER
                || sha.len() != 64
                || !sha
                    .bytes()
                    .all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b))
                || entry.object_key != format!("content/objects/sha256/{sha}")
                || path == "manifest.json"
                || directories.contains_key(&path)
                || !files.insert(path)
                || sizes
                    .insert(sha, entry.size)
                    .is_some_and(|size| size != entry.size)
            {
                return Err("Inventaris manifest konten tidak valid.".into());
            }
            let mut remaining = entry.path.as_str();
            while let Some((parent, _)) = remaining.rsplit_once('/') {
                let key = parent.to_ascii_lowercase();
                if key == "manifest.json"
                    || files.contains(&key)
                    || directories
                        .insert(key, parent)
                        .is_some_and(|old| old != parent)
                {
                    return Err("Path pada manifest konten bertabrakan.".into());
                }
                remaining = parent;
            }
        }
        Ok(())
    }
}
