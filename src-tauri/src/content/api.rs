use super::manifest::{Manifest, JSON_LIMIT};
use reqwest::blocking::{Client, Response};
use reqwest::header::{COOKIE, ORIGIN, RETRY_AFTER, SET_COOKIE};
use std::io::Read;
use std::time::{Duration, Instant};
use url::Url;

pub struct Session {
    cookie: String,
    until: Instant,
}

#[derive(Debug)]
pub enum Error {
    Offline,
    Unauthorized,
    Forbidden,
    Missing,
    Retry(Duration),
    Failed(String),
}

impl Error {
    pub fn message(&self) -> String {
        match self {
            Self::Offline => "Portal tidak dapat dijangkau. Konten yang terpasang tetap tersedia.",
            Self::Unauthorized => "Masuk kembali dengan akun administrator Portal.",
            Self::Forbidden => "Akun ini tidak memiliki akses administrator aktif.",
            Self::Missing => "Rilis konten tidak tersedia pada Portal.",
            Self::Retry(_) => "Portal sedang sibuk. Coba lagi nanti.",
            Self::Failed(message) => message,
        }
        .into()
    }
}

const DEFAULT_PORTAL_ORIGIN: &str = "https://ocs-admin-api.smartlogy.fun";

pub fn origin() -> Result<Url, String> {
    let runtime = std::env::var("OCS_CONTENT_PORTAL_ORIGIN").ok();
    resolve_origin(runtime.as_deref(), option_env!("OCS_CONTENT_PORTAL_ORIGIN"))
}

fn resolve_origin(runtime: Option<&str>, compiled: Option<&str>) -> Result<Url, String> {
    let configured = runtime
        .or(compiled)
        .unwrap_or(DEFAULT_PORTAL_ORIGIN);
    let url = Url::parse(configured).map_err(|_| "Alamat Portal konten tidak valid.")?;
    if !https(&url) || url.path() != "/" || url.query().is_some() {
        return Err("Konfigurasi Portal harus berupa origin HTTPS.".into());
    }
    Ok(url)
}

#[cfg(test)]
mod origin_tests {
    use super::*;

    #[test]
    fn content_origin_defaults_to_smartlogy_and_respects_override_precedence() {
        assert_eq!(
            resolve_origin(None, None).unwrap().as_str(),
            "https://ocs-admin-api.smartlogy.fun/"
        );
        let compiled = "https://staging.example.com";
        let runtime = "https://runtime.example.com:8443";
        assert_eq!(
            resolve_origin(None, Some(compiled)).unwrap().as_str(),
            "https://staging.example.com/"
        );
        assert_eq!(
            resolve_origin(Some(runtime), Some(compiled)).unwrap().as_str(),
            "https://runtime.example.com:8443/"
        );
        for invalid in [
            "",
            "http://example.com",
            "https://user:password@example.com",
            "https://example.com/path",
            "https://example.com/?q=1",
            "https://example.com/#fragment",
        ] {
            assert!(resolve_origin(Some(invalid), Some(compiled)).is_err());
        }
    }
}

pub fn https(url: &Url) -> bool {
    url.scheme() == "https"
        && url.has_host()
        && url.username().is_empty()
        && url.password().is_none()
        && url.fragment().is_none()
}

pub fn client(timeout: Duration) -> Result<Client, String> {
    Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .connect_timeout(Duration::from_secs(12))
        .timeout(timeout)
        .build()
        .map_err(|_| "Klien HTTP konten tidak dapat dibuat.".into())
}

fn response(result: reqwest::Result<Response>) -> Result<Response, Error> {
    let value = result.map_err(|_| Error::Offline)?;
    match value.status().as_u16() {
        200..=299 => Ok(value),
        401 => Err(Error::Unauthorized),
        403 => Err(Error::Forbidden),
        404 => Err(Error::Missing),
        429 | 500..=599 => {
            let seconds = value
                .headers()
                .get(RETRY_AFTER)
                .and_then(|header| header.to_str().ok())
                .and_then(|header| header.parse::<u64>().ok())
                .unwrap_or(2);
            Err(Error::Retry(Duration::from_secs(seconds.clamp(1, 30))))
        }
        _ => Err(Error::Failed("Portal menolak permintaan konten.".into())),
    }
}

fn session_cookie(response: &Response) -> Option<String> {
    response
        .headers()
        .get_all(SET_COOKIE)
        .iter()
        .filter_map(|header| {
            let pair = header.to_str().ok()?.split(';').next()?;
            let (name, value) = pair.split_once('=')?;
            (matches!(
                name,
                "__Secure-better-auth.session_token" | "better-auth.session_token"
            ) && !value.is_empty())
            .then(|| pair.to_string())
        })
        .next()
}

pub struct Portal {
    client: Client,
    origin: Url,
}

impl Portal {
    pub fn new(origin: Url) -> Result<Self, String> {
        Ok(Self {
            client: client(Duration::from_secs(30))?,
            origin,
        })
    }

    pub fn login(&self, email: String, password: String) -> Result<Session, Error> {
        let endpoint = self
            .origin
            .join("/api/auth/sign-in/email")
            .expect("constant auth path");
        let value = response(self.client.post(endpoint)
            .json(&serde_json::json!({ "email": email.trim(), "password": password, "rememberMe": false }))
            .send())?;
        let cookie = session_cookie(&value).ok_or(Error::Unauthorized)?;
        Ok(Session {
            cookie,
            until: Instant::now() + Duration::from_secs(3600),
        })
    }

    pub fn logout(&self, session: Session) {
        if let Ok(endpoint) = self.origin.join("/api/auth/sign-out") {
            let _ = self
                .client
                .post(endpoint)
                .header(COOKIE, session.cookie)
                .header(ORIGIN, self.origin.origin().ascii_serialization())
                .json(&serde_json::json!({}))
                .send();
        }
    }

    fn get(&self, session: &mut Session, path: &str) -> Result<Vec<u8>, Error> {
        if Instant::now() >= session.until {
            return Err(Error::Unauthorized);
        }
        let url = self
            .origin
            .join(path)
            .map_err(|_| Error::Failed("Path rilis tidak valid.".into()))?;
        let value = response(self.client.get(url).header(COOKIE, &session.cookie).send())?;
        if let Some(cookie) = session_cookie(&value) {
            session.cookie = cookie;
        }
        let mut bytes = Vec::new();
        value
            .take(JSON_LIMIT + 1)
            .read_to_end(&mut bytes)
            .map_err(|_| Error::Offline)?;
        if bytes.len() as u64 > JSON_LIMIT {
            return Err(Error::Failed("Dokumen rilis terlalu besar.".into()));
        }
        Ok(bytes)
    }

    pub fn manifest(&self, session: &mut Session, selector: &str) -> Result<Manifest, Error> {
        let bytes = self.get(session, &format!("/internal/content-releases/{selector}"))?;
        Manifest::parse(&bytes).map_err(Error::Failed)
    }

    pub fn signed_url(&self, session: &mut Session, version: u64, sha: &str) -> Result<Url, Error> {
        #[derive(serde::Deserialize)]
        struct Data {
            url: String,
            expires_in: u64,
        }
        #[derive(serde::Deserialize)]
        struct Envelope {
            success: bool,
            data: Data,
        }

        let bytes = self.get(
            session,
            &format!("/internal/content-releases/{version}/files/{sha}"),
        )?;
        let body: Envelope = serde_json::from_slice(&bytes)
            .map_err(|_| Error::Failed("Respons unduhan Portal tidak valid.".into()))?;
        let url = Url::parse(&body.data.url)
            .map_err(|_| Error::Failed("Tautan unduhan Portal tidak valid.".into()))?;
        let allowed = https(&url)
            || (cfg!(test)
                && url.scheme() == "http"
                && url.host_str() == Some("127.0.0.1")
                && self.origin.host_str() == url.host_str()
                && self.origin.port() == url.port());
        if !body.success || body.data.expires_in == 0 || !allowed {
            return Err(Error::Failed("Tautan unduhan Portal tidak valid.".into()));
        }
        Ok(url)
    }
}
