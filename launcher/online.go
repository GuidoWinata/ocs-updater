package main

import (
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"time"
)

const downloadLimit int64 = 512 * 1024 * 1024

type onlineRelease struct {
	Format      int    `json:"format"`
	Application string `json:"application"`
	Version     string `json:"version"`
	Sequence    int    `json:"release_sequence"`
	Platform    string `json:"platform"`
	Arch        string `json:"architecture"`
	MinSequence int    `json:"minimum_installed_sequence"`
	MinSchema   int    `json:"minimum_schema_version"`
	Schema      int    `json:"target_schema_version"`
	Size        int64  `json:"size"`
	SHA256      string `json:"sha256"`
	Changelog   string `json:"changelog"`
}

func (l *launcher) releaseURL() (string, error) {
	var c struct {
		URL       string `json:"release_server_url"`
		AllowHTTP bool   `json:"allow_insecure_http"`
	}
	b, e := os.ReadFile(filepath.Join(l.bundle, "release-server.json"))
	if e != nil {
		return "", e
	}
	if e = json.Unmarshal(b, &c); e != nil {
		return "", e
	}
	u, e := url.Parse(c.URL)
	if e != nil || u.Hostname() == "" || u.User != nil || u.RawQuery != "" || u.Fragment != "" || (u.Scheme != "https" && !(u.Scheme == "http" && c.AllowHTTP)) {
		return "", errors.New("invalid Central URL; use HTTPS except for local demo")
	}
	return strings.TrimRight(u.String(), "/") + "/api/v1/releases/" + runtime.GOOS + "/" + runtime.GOARCH, nil
}

func onlineHTTP(timeout time.Duration) *http.Client {
	return &http.Client{Timeout: timeout, CheckRedirect: func(*http.Request, []*http.Request) error { return errors.New("redirects are not permitted") }}
}
func readCatalog(data []byte, keyPath string) (*onlineRelease, error) {
	var envelope struct {
		Metadata  string `json:"metadata"`
		Signature string `json:"signature"`
	}
	if e := json.Unmarshal(data, &envelope); e != nil {
		return nil, e
	}
	raw, e := base64.StdEncoding.DecodeString(envelope.Metadata)
	if e != nil {
		return nil, e
	}
	sig, e := base64.StdEncoding.DecodeString(envelope.Signature)
	if e != nil {
		return nil, e
	}
	b, e := os.ReadFile(keyPath)
	if e != nil {
		return nil, e
	}
	pub, e := hex.DecodeString(strings.TrimSpace(string(b)))
	if e != nil || len(pub) != ed25519.PublicKeySize || !ed25519.Verify(ed25519.PublicKey(pub), raw, sig) {
		return nil, errors.New("catalog signature invalid")
	}
	var m onlineRelease
	if e = json.Unmarshal(raw, &m); e != nil {
		return nil, e
	}
	hash, e := hex.DecodeString(m.SHA256)
	if e != nil || len(hash) != sha256.Size || m.Format != 1 || m.Application != "OCS" || !versionRE.MatchString(m.Version) || m.Platform != runtime.GOOS || m.Arch != runtime.GOARCH || m.Sequence < 1 || m.Schema < 1 || m.MinSequence < 0 || m.MinSchema < 0 || m.Size <= 0 || m.Size > downloadLimit {
		return nil, errors.New("catalog metadata invalid")
	}
	return &m, nil
}
func newerVersion(a, b string) bool {
	aa, bb := strings.Split(a, "."), strings.Split(b, ".")
	if len(aa) != 3 || len(bb) != 3 {
		return false
	}
	for i := 0; i < 3; i++ {
		x, e := strconv.ParseUint(aa[i], 10, 32)
		y, f := strconv.ParseUint(bb[i], 10, 32)
		if e != nil || f != nil {
			return false
		}
		if x != y {
			return x > y
		}
	}
	return false
}
func eligibleOnline(m *onlineRelease, s *release) bool {
	return m != nil && s != nil && m.Sequence > s.Sequence && newerVersion(m.Version, s.Version) && s.Sequence >= m.MinSequence && s.Schema >= m.MinSchema && m.Schema >= s.Schema
}

func (l *launcher) checkOnline(w http.ResponseWriter, r *http.Request) {
	if !l.begin("checking", "Memeriksa OCS Central...") {
		problem(w, 409, "Operasi sedang berjalan")
		return
	}
	l.clearCandidate()
	l.mu.Lock()
	l.state.Latest = nil
	l.onlineBase = ""
	l.mu.Unlock()
	fail := func(msg string) { l.finish("error", msg, "", l.backendReady()); problem(w, 502, msg) }
	base, e := l.releaseURL()
	if e != nil {
		fail("Konfigurasi OCS Central tidak valid.")
		return
	}
	res, e := onlineHTTP(10 * time.Second).Get(base + "/latest")
	if e != nil {
		fail("OCS Central tidak dapat dihubungi. Aplikasi tetap dapat digunakan.")
		return
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		fail(fmt.Sprintf("Katalog OCS Central tidak tersedia (HTTP %d).", res.StatusCode))
		return
	}
	b, e := io.ReadAll(io.LimitReader(res.Body, 128*1024+1))
	if e != nil || len(b) > 128*1024 {
		fail("Katalog tidak valid.")
		return
	}
	m, e := readCatalog(b, l.key)
	if e != nil {
		fail("Katalog ditolak: " + e.Error())
		return
	}
	s, e := l.installed()
	if e != nil || s == nil {
		fail("Versi lokal tidak tersedia.")
		return
	}
	if m.Sequence <= s.Sequence {
		l.finish("up_to_date", "OCS sudah menggunakan versi terbaru.", "", l.backendReady())
		jsonResponse(w, 200, map[string]any{"available": false})
		return
	}
	if !eligibleOnline(m, s) {
		fail("Release tidak kompatibel dengan versi lokal.")
		return
	}
	l.mu.Lock()
	l.state.Latest = m
	l.onlineBase = base
	l.mu.Unlock()
	l.finish("available", "Pembaruan tersedia. Pilih Update Now untuk memasang.", "", l.backendReady())
	jsonResponse(w, 200, map[string]any{"available": true, "release": m})
}
func (l *launcher) onlineInstall(w http.ResponseWriter, r *http.Request) {
	l.mu.Lock()
	m, base := l.state.Latest, l.onlineBase
	if l.state.Busy || m == nil || !eligibleOnline(m, l.state.Installed) || base == "" {
		l.mu.Unlock()
		problem(w, 409, "Periksa update terlebih dahulu")
		return
	}
	l.state.Busy = true
	l.state.Phase = "downloading"
	l.state.Message = "Mengunduh paket resmi..."
	l.mu.Unlock()
	jsonResponse(w, 202, map[string]bool{"accepted": true})
	go l.downloadAndInstall(m, base)
}
func (l *launcher) downloadAndInstall(m *onlineRelease, base string) {
	fail := func(msg, out string) { l.finish("error", msg, out, l.backendReady()) }
	l.clearCandidate()
	res, e := onlineHTTP(10 * time.Minute).Get(base + "/" + m.Version + "/download")
	if e != nil {
		fail("Download gagal. Aplikasi tetap dapat digunakan.", e.Error())
		return
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		fail(fmt.Sprintf("Download gagal (HTTP %d).", res.StatusCode), "")
		return
	}
	if res.ContentLength >= 0 && res.ContentLength != m.Size {
		fail("Ukuran paket tidak cocok.", "")
		return
	}
	f, e := os.CreateTemp(filepath.Join(l.root, "packages"), "online-*.part")
	if e != nil {
		fail("Tidak dapat menyimpan paket.", e.Error())
		return
	}
	path := f.Name()
	defer os.Remove(path)
	defer f.Close()
	h := sha256.New()
	n, e := io.Copy(io.MultiWriter(f, h), io.LimitReader(res.Body, m.Size+1))
	if e == nil {
		e = f.Sync()
	}
	if ce := f.Close(); e == nil {
		e = ce
	}
	if e != nil || n != m.Size || hex.EncodeToString(h.Sum(nil)) != strings.ToLower(m.SHA256) {
		fail("Download ditolak: ukuran atau checksum berbeda.", "")
		return
	}
	final := strings.TrimSuffix(path, ".part") + ".ocs"
	if e = os.Rename(path, final); e != nil {
		fail("Tidak dapat menyelesaikan download.", e.Error())
		return
	}
	defer os.Remove(final)
	l.set("inspecting", "Memverifikasi paket...")
	out, e := l.runUpdater("inspect", "--root", l.root, "--package", final, "--public-key", l.key)
	var c inspection
	if e != nil || json.Unmarshal([]byte(out), &c) != nil || !c.Signature || !c.Checksums || !c.Eligible || c.Manifest.Version != m.Version || c.Manifest.Schema != m.Schema || c.Manifest.Sequence != m.Sequence {
		fail("Paket ditolak: verifikasi atau kompatibilitas gagal.", out)
		return
	}
	l.mu.Lock()
	l.pending = final
	l.state.Candidate = &c
	l.state.Filename = "v" + m.Version + ".ocs"
	l.state.Latest = nil
	l.onlineBase = ""
	l.mu.Unlock()
	l.update()
}
