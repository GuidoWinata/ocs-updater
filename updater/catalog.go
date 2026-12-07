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
	"os"
	"path/filepath"
)

type releaseMetadata struct {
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
type signedCatalog struct {
	Metadata  string `json:"metadata"`
	Signature string `json:"signature"`
}

// Developer-side operation: publish only the signed catalog and artifact.
func publishCatalog(packagePath, privatePath, publicPath, out, changelog string) error {
	p, e := openPackage(packagePath, publicPath)
	if e != nil {
		return e
	}
	if e = p.verifyPayload(""); e != nil {
		p.Close()
		return e
	}
	m := p.Manifest
	p.Close()
	priv, e := readKey(privatePath, ed25519.PrivateKeySize)
	if e != nil {
		return e
	}
	pub, e := readKey(publicPath, ed25519.PublicKeySize)
	if e != nil {
		return e
	}
	if !ed25519.PublicKey(pub).Equal(ed25519.PrivateKey(priv).Public()) {
		return errors.New("private and public keys differ")
	}
	f, e := os.Open(packagePath)
	if e != nil {
		return e
	}
	defer f.Close()
	h := sha256.New()
	n, e := io.Copy(h, io.LimitReader(f, maxPayload+1))
	if e != nil {
		return e
	}
	if n <= 0 || n > maxPayload {
		return errors.New("package exceeds download limit")
	}
	meta := releaseMetadata{1, "OCS", m.Version, m.Sequence, m.Platform, m.Arch, m.MinSequence, m.MinSchema, m.Schema, n, hex.EncodeToString(h.Sum(nil)), changelog}
	raw, e := json.Marshal(meta)
	if e != nil {
		return e
	}
	if len(raw) > 64*1024 {
		return errors.New("metadata too large")
	}
	envelope := signedCatalog{base64.StdEncoding.EncodeToString(raw), base64.StdEncoding.EncodeToString(ed25519.Sign(ed25519.PrivateKey(priv), raw))}
	data, e := json.MarshalIndent(envelope, "", "  ")
	if e != nil {
		return e
	}
	dir := filepath.Join(out, m.Platform, m.Arch)
	if e = os.MkdirAll(dir, 0755); e != nil {
		return e
	}
	dest := filepath.Join(dir, "v"+m.Version+".ocs")
	if _, e = os.Stat(dest); e == nil {
		existing, err := os.Open(dest)
		if err != nil {
			return err
		}
		h2 := sha256.New()
		n2, err := io.Copy(h2, io.LimitReader(existing, maxPayload+1))
		existing.Close()
		if err != nil {
			return err
		}
		if n2 != n || hex.EncodeToString(h2.Sum(nil)) != meta.SHA256 {
			return fmt.Errorf("release already exists with different content: %s; publish an immutable new version", dest)
		}
	} else if !os.IsNotExist(e) {
		return e
	} else if e = copyAtomic(packagePath, dest); e != nil {
		return e
	}
	// Do not replace a newer signed catalog with an older release.
	catalogPath := filepath.Join(dir, "latest.json")
	if old, err := os.ReadFile(catalogPath); err == nil {
		var previous signedCatalog
		if json.Unmarshal(old, &previous) != nil {
			return errors.New("existing catalog malformed")
		}
		oldRaw, err := base64.StdEncoding.DecodeString(previous.Metadata)
		if err != nil {
			return err
		}
		oldSig, err := base64.StdEncoding.DecodeString(previous.Signature)
		if err != nil || !ed25519.Verify(ed25519.PublicKey(pub), oldRaw, oldSig) {
			return errors.New("existing catalog signature does not match signing key")
		}
		var oldMeta releaseMetadata
		if json.Unmarshal(oldRaw, &oldMeta) != nil || oldMeta.Sequence > meta.Sequence || (oldMeta.Sequence == meta.Sequence && oldMeta.Version != meta.Version) {
			return errors.New("refusing to replace newer or conflicting catalog")
		}
	} else if !os.IsNotExist(err) {
		return err
	}
	return atomicWrite(filepath.Join(dir, "latest.json"), func(w io.Writer) error { _, e := w.Write(append(data, '\n')); return e })
}
