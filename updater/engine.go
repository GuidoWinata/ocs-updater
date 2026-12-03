package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"
)

type Installed struct {
	Version    string `json:"version"`
	Sequence   int    `json:"release_sequence"`
	Schema     int    `json:"schema_version"`
	Entrypoint string `json:"entrypoint"`
}
type Journal struct {
	Previous    *Installed `json:"previous"`
	Candidate   Installed  `json:"candidate"`
	BackupDir   string     `json:"backup_dir"`
	HadDatabase bool       `json:"had_database"`
}

func registry(root string) string            { return filepath.Join(root, "system", "installed.json") }
func journalFile(root string) string         { return filepath.Join(root, "system", "update-state.json") }
func dbFile(root string) string              { return filepath.Join(root, "data", "ocs.sqlite") }
func releaseDir(root, version string) string { return filepath.Join(root, "releases", "v"+version) }

func validateInstalled(s *Installed) error {
	if s == nil {
		return nil
	}
	if !versionPattern.MatchString(s.Version) || s.Sequence < 1 || s.Schema < 1 || !safePath(s.Entrypoint) {
		return errors.New("invalid installed registry")
	}
	return nil
}
func readInstalled(root string) (*Installed, error) {
	b, e := os.ReadFile(registry(root))
	if os.IsNotExist(e) {
		return nil, nil
	}
	if e != nil {
		return nil, e
	}
	var s Installed
	if e = json.Unmarshal(b, &s); e != nil {
		return nil, e
	}
	return &s, validateInstalled(&s)
}
func readJournal(root string) (*Journal, error) {
	b, e := os.ReadFile(journalFile(root))
	if os.IsNotExist(e) {
		return nil, nil
	}
	if e != nil {
		return nil, e
	}
	var j Journal
	if e = json.Unmarshal(b, &j); e != nil {
		return nil, e
	}
	if e = validateInstalled(&j.Candidate); e != nil {
		return nil, e
	}
	if e = validateInstalled(j.Previous); e != nil {
		return nil, e
	}
	if !safePath(j.BackupDir) || strings.Contains(j.BackupDir, "/") || !strings.HasPrefix(j.BackupDir, "backup-") {
		return nil, errors.New("invalid journal backup path")
	}
	if j.Previous != nil && (j.Previous.Sequence >= j.Candidate.Sequence || !versionGreater(j.Candidate.Version, j.Previous.Version)) {
		return nil, errors.New("invalid journal version")
	}
	if j.HadDatabase != (j.Previous != nil) {
		return nil, errors.New("invalid backup state")
	}
	return &j, nil
}
func atomicJSON(path string, v any) error {
	b, e := json.MarshalIndent(v, "", "  ")
	if e != nil {
		return e
	}
	return atomicWrite(path, func(w io.Writer) error { _, e := w.Write(append(b, '\n')); return e })
}
func atomicWrite(path string, write func(io.Writer) error) error {
	f, e := os.CreateTemp(filepath.Dir(path), ".ocs-tmp-*")
	if e != nil {
		return e
	}
	defer os.Remove(f.Name())
	defer f.Close()
	if e = write(f); e != nil {
		return e
	}
	if e = f.Sync(); e != nil {
		return e
	}
	if e = f.Close(); e != nil {
		return e
	}
	return os.Rename(f.Name(), path)
}
func copyAtomic(src, dst string) error {
	f, e := os.Open(src)
	if e != nil {
		return e
	}
	defer f.Close()
	return atomicWrite(dst, func(w io.Writer) error { _, e := io.Copy(w, f); return e })
}
func ensureRoot(root string) error {
	for _, d := range []string{"system", "releases", "data", "backups"} {
		if e := os.MkdirAll(filepath.Join(root, d), 0700); e != nil {
			return e
		}
	}
	return nil
}
func fileExists(p string) (bool, error) {
	i, e := os.Lstat(p)
	if os.IsNotExist(e) {
		return false, nil
	}
	if e != nil {
		return false, e
	}
	if !i.Mode().IsRegular() {
		return false, fmt.Errorf("not a regular file: %s", p)
	}
	return true, nil
}
func requireClosedDB(path string) error {
	for _, s := range []string{"-wal", "-shm", "-journal"} {
		if _, e := os.Lstat(path + s); e == nil {
			return fmt.Errorf("SQLite sidecar exists: %s; stop all writers and checkpoint/close database first", path+s)
		} else if !os.IsNotExist(e) {
			return e
		}
	}
	return nil
}
func removeIfExists(p string) error {
	e := os.Remove(p)
	if os.IsNotExist(e) {
		return nil
	}
	return e
}
func sameInstalled(a, b *Installed) bool {
	if a == nil || b == nil {
		return a == nil && b == nil
	}
	return *a == *b
}

// PoC requires every application process and DB writer to be stopped by the caller.
// Production must enforce maintenance mode itself instead of relying on a flag.
func recoverPending(root string) error {
	j, e := readJournal(root)
	if e != nil {
		return e
	}
	if j == nil {
		return nil
	}
	current, e := readInstalled(root)
	if e != nil {
		return e
	}
	if sameInstalled(current, &j.Candidate) {
		// Registry is the commit marker: health checks already passed.
		return removeIfExists(journalFile(root))
	}
	if !sameInstalled(current, j.Previous) {
		return errors.New("registry differs from journal; manual recovery required")
	}
	db := dbFile(root)
	if j.HadDatabase {
		backup := filepath.Join(root, "backups", j.BackupDir, "ocs.sqlite")
		exists, e := fileExists(backup)
		if e != nil {
			return e
		}
		if !exists {
			return errors.New("rollback backup missing")
		}
		if e = copyAtomic(backup, db); e != nil {
			return e
		}
	} else if e = removeIfExists(db); e != nil {
		return e
	}
	for _, s := range []string{"-wal", "-shm", "-journal"} {
		if e = removeIfExists(db + s); e != nil {
			return e
		}
	}
	if e = os.RemoveAll(releaseDir(root, j.Candidate.Version)); e != nil {
		return e
	}
	if e = removeIfExists(journalFile(root)); e != nil {
		return e
	}
	fmt.Println("Rollback complete; previous release and database preserved.")
	return nil
}
func candidateCommand(root string, s Installed, command string) error {
	dir := releaseDir(root, s.Version)
	exe := filepath.Join(dir, filepath.FromSlash(s.Entrypoint))
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, exe, command, dbFile(root))
	cmd.Dir = dir
	// No shell invocation. Entrypoint is part of the signed package.
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if e := cmd.Run(); e != nil {
		return fmt.Errorf("candidate %s: %w", command, e)
	}
	return nil
}
func install(root, packagePath, publicKey string) error {
	root, e := filepath.Abs(root)
	if e != nil {
		return e
	}
	if e = ensureRoot(root); e != nil {
		return e
	}
	unlock, e := acquireLock(filepath.Join(root, "system", "update.lock"))
	if e != nil {
		return e
	}
	defer unlock()
	j, e := readJournal(root)
	if e != nil {
		return e
	}
	if j != nil {
		return errors.New("unfinished update; run recover with application stopped")
	}
	old, e := readInstalled(root)
	if e != nil {
		return e
	}
	p, e := openPackage(packagePath, publicKey)
	if e != nil {
		return e
	}
	defer p.Close()
	m := p.Manifest
	if e = compatible(m, old); e != nil {
		return e
	}
	candidate := Installed{m.Version, m.Sequence, m.Schema, m.Entrypoint}
	final := releaseDir(root, m.Version)
	if _, e = os.Lstat(final); e == nil {
		return errors.New("release directory already exists")
	} else if !os.IsNotExist(e) {
		return e
	}
	stage, e := os.MkdirTemp(filepath.Join(root, "releases"), ".stage-")
	if e != nil {
		return e
	}
	defer os.RemoveAll(stage)
	fmt.Println("Verifying signature and extracting payload...")
	if e = p.verifyPayload(stage); e != nil {
		return e
	}
	db := dbFile(root)
	exists, e := fileExists(db)
	if e != nil {
		return e
	}
	if exists != (old != nil) {
		return errors.New("database/registry mismatch; refusing to initialize or overwrite existing data")
	}
	if old != nil {
		oldExe := filepath.Join(releaseDir(root, old.Version), filepath.FromSlash(old.Entrypoint))
		ok, e := fileExists(oldExe)
		if e != nil {
			return e
		}
		if !ok {
			return errors.New("active release missing")
		}
		if e = candidateCommand(root, *old, "--health-check"); e != nil {
			return fmt.Errorf("current database preflight failed: %w", e)
		}
	}
	if e = requireClosedDB(db); e != nil {
		return e
	}
	backup, e := os.MkdirTemp(filepath.Join(root, "backups"), "backup-")
	if e != nil {
		return e
	}
	if exists {
		fmt.Println("Backing up closed SQLite database...")
		if e = copyAtomic(db, filepath.Join(backup, "ocs.sqlite")); e != nil {
			return e
		}
	}
	j = &Journal{old, candidate, filepath.Base(backup), exists}
	if e = atomicJSON(journalFile(root), j); e != nil {
		return e
	}
	fail := func(cause error) error {
		fmt.Fprintln(os.Stderr, "Update failed; rolling back:", cause)
		if r := recoverPending(root); r != nil {
			return fmt.Errorf("%v; rollback incomplete: %w", cause, r)
		}
		return fmt.Errorf("update rolled back: %w", cause)
	}
	if e = os.Rename(stage, final); e != nil {
		return fail(e)
	}
	fmt.Println("Running database migrations...")
	if e = candidateCommand(root, candidate, "--migrate"); e != nil {
		return fail(e)
	}
	fmt.Println("Running health check...")
	if e = candidateCommand(root, candidate, "--health-check"); e != nil {
		return fail(e)
	}
	if e = requireClosedDB(db); e != nil {
		return fail(e)
	}
	if e = atomicJSON(registry(root), candidate); e != nil {
		return fail(e)
	}
	if e = removeIfExists(journalFile(root)); e != nil {
		return fmt.Errorf("release committed; run recover to clear journal: %w", e)
	}
	fmt.Printf("Installed OCS v%s (schema %d)\n", m.Version, m.Schema)
	return nil
}
func recoverNode(root string) error {
	root, e := filepath.Abs(root)
	if e != nil {
		return e
	}
	if e = ensureRoot(root); e != nil {
		return e
	}
	unlock, e := acquireLock(filepath.Join(root, "system", "update.lock"))
	if e != nil {
		return e
	}
	defer unlock()
	return recoverPending(root)
}
