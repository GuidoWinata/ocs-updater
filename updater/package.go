package main

import (
	"archive/zip"
	"crypto/ed25519"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"runtime"
	"sort"
	"strconv"
	"strings"
)

const maxPayload int64 = 512 * 1024 * 1024
const maxMetadata int64 = 1024 * 1024

type Manifest struct {
	Format        int    `json:"package_format_version"`
	Application   string `json:"application"`
	Type          string `json:"package_type"`
	Version       string `json:"version"`
	Sequence      int    `json:"release_sequence"`
	Platform      string `json:"platform"`
	Arch          string `json:"architecture"`
	MinSequence   int    `json:"minimum_installed_sequence"`
	MinSchema     int    `json:"minimum_schema_version"`
	Schema        int    `json:"target_schema_version"`
	Entrypoint    string `json:"entrypoint"`
	ChecksumsHash string `json:"checksums_sha256"`
}

type FileRecord struct {
	Path   string `json:"path"`
	Size   int64  `json:"size"`
	SHA256 string `json:"sha256"`
}

var segmentPattern = regexp.MustCompile("^[A-Za-z0-9_][A-Za-z0-9._-]*$")
var versionPattern = regexp.MustCompile("^(0|[1-9][0-9]{0,8})\\.(0|[1-9][0-9]{0,8})\\.(0|[1-9][0-9]{0,8})$")

func digest(b []byte) string { h := sha256.Sum256(b); return hex.EncodeToString(h[:]) }
func validHash(s string) bool {
	b, e := hex.DecodeString(s)
	return e == nil && len(b) == sha256.Size && s == strings.ToLower(s)
}
func safePath(p string) bool {
	if len(p) == 0 || len(p) > 220 {
		return false
	}
	for _, s := range strings.Split(p, "/") {
		if !segmentPattern.MatchString(s) || strings.HasSuffix(s, ".") {
			return false
		}
		base := strings.ToUpper(strings.SplitN(s, ".", 2)[0])
		switch base {
		case "CON", "PRN", "AUX", "NUL", "COM1", "COM2", "COM3", "COM4", "COM5", "COM6", "COM7", "COM8", "COM9", "LPT1", "LPT2", "LPT3", "LPT4", "LPT5", "LPT6", "LPT7", "LPT8", "LPT9":
			return false
		}
	}
	return true
}
func versionGreater(a, b string) bool {
	if !versionPattern.MatchString(a) || !versionPattern.MatchString(b) {
		return false
	}
	aa, bb := strings.Split(a, "."), strings.Split(b, ".")
	for i := range aa {
		x, _ := strconv.Atoi(aa[i])
		y, _ := strconv.Atoi(bb[i])
		if x != y {
			return x > y
		}
	}
	return false
}
func validateManifest(m Manifest) error {
	if m.Format != 1 || m.Application != "OCS" || m.Type != "application" {
		return errors.New("unsupported package format")
	}
	if !versionPattern.MatchString(m.Version) || m.Sequence < 1 || m.MinSequence < 0 || m.MinSequence >= m.Sequence || m.MinSchema < 0 || m.Schema < m.MinSchema || m.Schema < 1 {
		return errors.New("invalid version or schema constraints")
	}
	if (m.Platform != "windows" && m.Platform != "linux") || m.Arch != "amd64" {
		return errors.New("unsupported platform or architecture")
	}
	if !safePath(m.Entrypoint) || strings.HasPrefix(m.Entrypoint, "payload/") {
		return errors.New("invalid entrypoint")
	}
	if m.Platform == "windows" && !strings.HasSuffix(strings.ToLower(m.Entrypoint), ".exe") {
		return errors.New("Windows entrypoint must be .exe")
	}
	if !validHash(m.ChecksumsHash) {
		return errors.New("invalid checksums digest")
	}
	return nil
}
func keygen(privatePath, publicPath string) error {
	pub, priv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		return err
	}
	if privatePath == publicPath {
		return errors.New("key paths must differ")
	}
	if err = writeNew(privatePath, []byte(hex.EncodeToString(priv)+"\n"), 0600); err != nil {
		return err
	}
	return writeNew(publicPath, []byte(hex.EncodeToString(pub)+"\n"), 0644)
}
func writeNew(path string, b []byte, mode os.FileMode) error {
	f, err := os.OpenFile(path, os.O_CREATE|os.O_EXCL|os.O_WRONLY, mode)
	if err != nil {
		return err
	}
	_, err = f.Write(b)
	if err == nil {
		err = f.Sync()
	}
	ce := f.Close()
	if err == nil {
		err = ce
	}
	return err
}
func readKey(path string, size int) ([]byte, error) {
	b, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	k, err := hex.DecodeString(strings.TrimSpace(string(b)))
	if err != nil || len(k) != size {
		return nil, errors.New("invalid Ed25519 key")
	}
	return k, nil
}
func zipBytes(w *zip.Writer, name string, b []byte) error {
	h := &zip.FileHeader{Name: name, Method: zip.Deflate}
	h.SetMode(0644)
	dst, err := w.CreateHeader(h)
	if err != nil {
		return err
	}
	_, err = dst.Write(b)
	return err
}
func pack(payload, out, key string, m Manifest) error {
	m.ChecksumsHash = strings.Repeat("0", 64)
	if err := validateManifest(m); err != nil {
		return err
	}
	priv, err := readKey(key, ed25519.PrivateKeySize)
	if err != nil {
		return err
	}
	if _, err = os.Lstat(out); err == nil {
		return errors.New("output already exists")
	} else if !os.IsNotExist(err) {
		return err
	}
	root, err := filepath.Abs(payload)
	if err != nil {
		return err
	}
	outAbs, err := filepath.Abs(out)
	if err != nil {
		return err
	}
	relOut, err := filepath.Rel(root, outAbs)
	if err == nil && relOut != ".." && !strings.HasPrefix(relOut, ".."+string(os.PathSeparator)) {
		return errors.New("output must be outside payload")
	}
	rootInfo, err := os.Lstat(root)
	if err != nil {
		return err
	}
	if !rootInfo.IsDir() || rootInfo.Mode()&os.ModeSymlink != 0 {
		return errors.New("payload must be a real directory")
	}
	var files []string
	seen := map[string]bool{}
	err = filepath.WalkDir(root, func(p string, d os.DirEntry, e error) error {
		if e != nil {
			return e
		}
		if p == root {
			return nil
		}
		rel, e := filepath.Rel(root, p)
		if e != nil {
			return e
		}
		rel = filepath.ToSlash(rel)
		if !safePath(rel) {
			return fmt.Errorf("unsafe payload path: %s", rel)
		}
		lower := strings.ToLower(rel)
		if seen[lower] {
			return fmt.Errorf("case-insensitive collision: %s", rel)
		}
		seen[lower] = true
		if d.IsDir() {
			return nil
		}
		if !d.Type().IsRegular() {
			return fmt.Errorf("non-regular payload entry: %s", rel)
		}
		files = append(files, rel)
		if len(files) > 10000 {
			return errors.New("too many payload files")
		}
		return nil
	})
	if err != nil {
		return err
	}
	sort.Strings(files)
	if !seen[strings.ToLower(m.Entrypoint)] {
		return errors.New("entrypoint missing")
	}
	f, err := os.CreateTemp(filepath.Dir(outAbs), ".ocs-pack-*")
	if err != nil {
		return err
	}
	defer os.Remove(f.Name())
	defer f.Close()
	zw := zip.NewWriter(f)
	var records []FileRecord
	var total int64
	entryFound := false
	for _, rel := range files {
		src, err := os.Open(filepath.Join(root, filepath.FromSlash(rel)))
		if err != nil {
			return err
		}
		name := "payload/" + rel
		h := &zip.FileHeader{Name: name, Method: zip.Deflate}
		h.SetMode(0644)
		dst, err := zw.CreateHeader(h)
		if err != nil {
			src.Close()
			return err
		}
		hash := sha256.New()
		n, err := io.Copy(io.MultiWriter(dst, hash), io.LimitReader(src, maxPayload-total+1))
		src.Close()
		if err != nil {
			return err
		}
		total += n
		if total > maxPayload {
			return errors.New("payload exceeds 512 MiB")
		}
		records = append(records, FileRecord{name, n, hex.EncodeToString(hash.Sum(nil))})
		if rel == m.Entrypoint {
			entryFound = true
		}
	}
	if !entryFound {
		return errors.New("exact entrypoint missing")
	}
	checks, err := json.MarshalIndent(records, "", "  ")
	if err != nil {
		return err
	}
	if int64(len(checks)) > maxMetadata {
		return errors.New("checksums too large")
	}
	m.ChecksumsHash = digest(checks)
	manifest, err := json.MarshalIndent(m, "", "  ")
	if err != nil {
		return err
	}
	sig := ed25519.Sign(ed25519.PrivateKey(priv), manifest)
	for _, x := range []struct {
		n string
		b []byte
	}{{"manifest.json", manifest}, {"checksums.json", checks}, {"signature.sig", sig}} {
		if err = zipBytes(zw, x.n, x.b); err != nil {
			return err
		}
	}
	if err = zw.Close(); err != nil {
		return err
	}
	if err = f.Sync(); err != nil {
		return err
	}
	if err = f.Close(); err != nil {
		return err
	}
	if _, err = os.Lstat(outAbs); err == nil {
		return errors.New("output already exists")
	} else if !os.IsNotExist(err) {
		return err
	}
	return os.Rename(f.Name(), outAbs)
}

type Package struct {
	Reader   *zip.ReadCloser
	Manifest Manifest
	Records  []FileRecord
	Files    map[string]*zip.File
}

func (p *Package) Close() { p.Reader.Close() }
func zipRead(f *zip.File, limit int64) ([]byte, error) {
	if f == nil || f.UncompressedSize64 > uint64(limit) {
		return nil, errors.New("missing or oversized metadata")
	}
	r, e := f.Open()
	if e != nil {
		return nil, e
	}
	defer r.Close()
	b, e := io.ReadAll(io.LimitReader(r, limit+1))
	if e != nil {
		return nil, e
	}
	if int64(len(b)) > limit {
		return nil, errors.New("metadata too large")
	}
	return b, nil
}
func openPackage(path, publicPath string) (*Package, error) {
	pub, err := readKey(publicPath, ed25519.PublicKeySize)
	if err != nil {
		return nil, err
	}
	zr, err := zip.OpenReader(path)
	if err != nil {
		return nil, err
	}
	p := &Package{Reader: zr, Files: map[string]*zip.File{}}
	ok := false
	defer func() {
		if !ok {
			p.Close()
		}
	}()
	seen := map[string]bool{}
	if len(zr.File) > 10003 {
		return nil, errors.New("too many archive entries")
	}
	for _, f := range zr.File {
		if !safePath(f.Name) || !f.Mode().IsRegular() {
			return nil, fmt.Errorf("unsafe archive entry: %s", f.Name)
		}
		lower := strings.ToLower(f.Name)
		if seen[lower] {
			return nil, fmt.Errorf("duplicate archive path: %s", f.Name)
		}
		seen[lower] = true
		p.Files[f.Name] = f
	}
	manifest, e := zipRead(p.Files["manifest.json"], maxMetadata)
	if e != nil {
		return nil, e
	}
	sig, e := zipRead(p.Files["signature.sig"], ed25519.SignatureSize)
	if e != nil {
		return nil, e
	}
	if !ed25519.Verify(ed25519.PublicKey(pub), manifest, sig) {
		return nil, errors.New("invalid package signature")
	}
	if e = json.Unmarshal(manifest, &p.Manifest); e != nil {
		return nil, e
	}
	if e = validateManifest(p.Manifest); e != nil {
		return nil, e
	}
	checks, e := zipRead(p.Files["checksums.json"], maxMetadata)
	if e != nil {
		return nil, e
	}
	if digest(checks) != p.Manifest.ChecksumsHash {
		return nil, errors.New("checksums digest mismatch")
	}
	if e = json.Unmarshal(checks, &p.Records); e != nil {
		return nil, e
	}
	if len(p.Records) < 1 || len(p.Records)+3 != len(p.Files) {
		return nil, errors.New("archive inventory mismatch")
	}
	seen = map[string]bool{}
	var total int64
	for _, rec := range p.Records {
		if !safePath(rec.Path) || !strings.HasPrefix(rec.Path, "payload/") || !validHash(rec.SHA256) || rec.Size < 0 || rec.Size > maxPayload-total {
			return nil, errors.New("invalid payload inventory")
		}
		lower := strings.ToLower(rec.Path)
		if seen[lower] {
			return nil, errors.New("duplicate inventory path")
		}
		seen[lower] = true
		f := p.Files[rec.Path]
		if f == nil || f.UncompressedSize64 != uint64(rec.Size) {
			return nil, fmt.Errorf("size mismatch: %s", rec.Path)
		}
		total += rec.Size
	}
	if p.Files["payload/"+p.Manifest.Entrypoint] == nil {
		return nil, errors.New("entrypoint missing")
	}
	ok = true
	return p, nil
}
func (p *Package) verifyPayload(stage string) error {
	for _, rec := range p.Records {
		src, e := p.Files[rec.Path].Open()
		if e != nil {
			return e
		}
		hash := sha256.New()
		var dst *os.File
		var writer io.Writer = hash
		if stage != "" {
			rel := strings.TrimPrefix(rec.Path, "payload/")
			path := filepath.Join(stage, filepath.FromSlash(rel))
			if e = os.MkdirAll(filepath.Dir(path), 0755); e != nil {
				src.Close()
				return e
			}
			mode := os.FileMode(0644)
			if rel == p.Manifest.Entrypoint {
				mode = 0755
			}
			dst, e = os.OpenFile(path, os.O_CREATE|os.O_EXCL|os.O_WRONLY, mode)
			if e != nil {
				src.Close()
				return e
			}
			writer = io.MultiWriter(hash, dst)
		}
		n, e := io.Copy(writer, io.LimitReader(src, rec.Size+1))
		src.Close()
		if dst != nil {
			if e == nil {
				e = dst.Sync()
			}
			ce := dst.Close()
			if e == nil {
				e = ce
			}
		}
		if e != nil {
			return e
		}
		if n != rec.Size || hex.EncodeToString(hash.Sum(nil)) != rec.SHA256 {
			return fmt.Errorf("payload checksum mismatch: %s", rec.Path)
		}
	}
	return nil
}
func compatible(m Manifest, old *Installed) error {
	if m.Platform != runtime.GOOS || m.Arch != runtime.GOARCH {
		return fmt.Errorf("target %s/%s does not match %s/%s", m.Platform, m.Arch, runtime.GOOS, runtime.GOARCH)
	}
	if old == nil {
		if m.MinSequence > 0 || m.MinSchema > 0 {
			return errors.New("package requires a prior installation")
		}
		return nil
	}
	if m.Sequence <= old.Sequence || !versionGreater(m.Version, old.Version) {
		return errors.New("same version or downgrade rejected")
	}
	if old.Sequence < m.MinSequence || old.Schema < m.MinSchema || old.Schema > m.Schema {
		return errors.New("installed release/schema is incompatible")
	}
	return nil
}
