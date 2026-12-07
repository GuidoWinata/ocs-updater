package main

import (
	"context"
	"crypto/rand"
	"crypto/subtle"
	_ "embed"
	"encoding/hex"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"sync"
	"syscall"
	"time"
)

//go:embed update.html
var updatePage string

type release struct {
	Sequence   int    `json:"release_sequence"`
	Version    string `json:"version"`
	Schema     int    `json:"schema_version"`
	Entrypoint string `json:"entrypoint"`
}
type inspection struct {
	Eligible  bool   `json:"eligible"`
	Reason    string `json:"reason"`
	Signature bool   `json:"signature_valid"`
	Checksums bool   `json:"checksums_valid"`
	Manifest  struct {
		Sequence int    `json:"release_sequence"`
		Version  string `json:"version"`
		Schema   int    `json:"target_schema_version"`
	} `json:"manifest"`
}
type view struct {
	Latest    *onlineRelease `json:"latest,omitempty"`
	Phase     string         `json:"phase"`
	Message   string         `json:"message"`
	Busy      bool           `json:"busy"`
	Ready     bool           `json:"ready"`
	Installed *release       `json:"installed"`
	Candidate *inspection    `json:"candidate"`
	Filename  string         `json:"filename"`
	Output    string         `json:"output"`
}
type child struct {
	cmd     *exec.Cmd
	stdin   io.WriteCloser
	done    chan struct{}
	err     error
	address string
	token   string
}
type launcher struct {
	onlineBase                              string
	root, bundle, updater, key, token, host string
	mu                                      sync.Mutex
	state                                   view
	pending                                 string
	// Gate holds all proxied requests until the backend has fully drained.
	gate sync.RWMutex
	app  *child
	exit chan struct{}
}

var versionRE = regexp.MustCompile("^[0-9]+\\.[0-9]+\\.[0-9]+$")

func randomToken() string {
	b := make([]byte, 32)
	if _, e := rand.Read(b); e != nil {
		panic(e)
	}
	return hex.EncodeToString(b)
}
func equal(a, b string) bool { return subtle.ConstantTimeCompare([]byte(a), []byte(b)) == 1 }
func (l *launcher) installed() (*release, error) {
	b, e := os.ReadFile(filepath.Join(l.root, "system", "installed.json"))
	if os.IsNotExist(e) {
		return nil, nil
	}
	if e != nil {
		return nil, e
	}
	var s release
	if e = json.Unmarshal(b, &s); e != nil {
		return nil, e
	}
	want := "ocs-api"
	if runtime.GOOS == "windows" {
		want += ".exe"
	}
	if !versionRE.MatchString(s.Version) || s.Schema < 1 || s.Entrypoint != want {
		return nil, errors.New("invalid installed registry")
	}
	return &s, nil
}
func (l *launcher) journalExists() bool {
	_, e := os.Stat(filepath.Join(l.root, "system", "update-state.json"))
	return !os.IsNotExist(e)
}
func (l *launcher) set(phase, message string) {
	l.mu.Lock()
	defer l.mu.Unlock()
	l.state.Phase = phase
	l.state.Message = message
}
func (l *launcher) runUpdater(args ...string) (string, error) {
	// No shell, user-controlled executable, key path, or root.
	cmd := exec.Command(l.updater, args...)
	cmd.Dir = l.bundle
	b, e := cmd.CombinedOutput()
	output := string(b)
	if len(output) > 16384 {
		output = output[len(output)-16384:]
	}
	log.Printf("updater %s: %v\n%s", args[0], e, output)
	return output, e
}
func (l *launcher) install(path string) (string, error) {
	return l.runUpdater("install", "--root", l.root, "--package", path, "--public-key", l.key, "--confirm-stopped")
}
func (l *launcher) recover() error {
	if !l.journalExists() {
		return nil
	}
	_, e := l.runUpdater("recover", "--root", l.root, "--confirm-stopped")
	return e
}
func (l *launcher) startApp() error {
	if l.journalExists() {
		return errors.New("unfinished update; backend must stay stopped")
	}
	s, e := l.installed()
	if e != nil {
		return e
	}
	if s == nil {
		return errors.New("application not installed")
	}
	listen, e := net.Listen("tcp", "127.0.0.1:0")
	if e != nil {
		return e
	}
	addr := listen.Addr().String()
	listen.Close()
	_, port, e := net.SplitHostPort(addr)
	if e != nil {
		return e
	}
	dir := filepath.Join(l.root, "releases", "v"+s.Version)
	c := &child{done: make(chan struct{}), address: "http://" + addr, token: randomToken()}
	c.cmd = exec.Command(filepath.Join(dir, s.Entrypoint), "--serve", filepath.Join(l.root, "data", "ocs.sqlite"))
	c.cmd.Dir = dir
	env := []string{}
	for _, v := range os.Environ() {
		k := strings.ToUpper(strings.SplitN(v, "=", 2)[0])
		if k != "OCS_PORT" && k != "OCS_INTERNAL_TOKEN" {
			env = append(env, v)
		}
	}
	c.cmd.Env = append(env, "OCS_PORT="+port, "OCS_INTERNAL_TOKEN="+c.token)
	c.stdin, e = c.cmd.StdinPipe()
	if e != nil {
		return e
	}
	logfile, e := os.OpenFile(filepath.Join(l.root, "logs", "application.log"), os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0600)
	if e != nil {
		c.stdin.Close()
		return e
	}
	c.cmd.Stdout = logfile
	c.cmd.Stderr = logfile
	if e = c.cmd.Start(); e != nil {
		c.stdin.Close()
		logfile.Close()
		return e
	}
	go func() { c.err = c.cmd.Wait(); c.stdin.Close(); logfile.Close(); close(c.done) }()
	l.app = c
	client := &http.Client{Timeout: time.Second}
	deadline := time.Now().Add(15 * time.Second)
	for time.Now().Before(deadline) {
		select {
		case <-c.done:
			l.app = nil
			return fmt.Errorf("backend exited: %v", c.err)
		default:
		}
		req, _ := http.NewRequest("GET", c.address+"/api/health", nil)
		req.Header.Set("X-OCS-Internal-Token", c.token)
		if resp, e := client.Do(req); e == nil {
			var h struct {
				OK      bool   `json:"ok"`
				Version string `json:"version"`
				Schema  int    `json:"schema"`
			}
			decode := json.NewDecoder(resp.Body).Decode(&h)
			resp.Body.Close()
			if resp.StatusCode == 200 && decode == nil && h.OK && h.Version == s.Version && h.Schema == s.Schema {
				return nil
			}
		}
		time.Sleep(100 * time.Millisecond)
	}
	// A candidate that fails to start must not receive traffic.
	c.stdin.Close()
	select {
	case <-c.done:
		l.app = nil
	case <-time.After(5 * time.Second):
	}
	return errors.New("backend readiness failed; inspect application.log")
}
func (l *launcher) stopApp() error {
	c := l.app
	if c == nil {
		return nil
	}
	select {
	case <-c.done:
		l.app = nil
		return fmt.Errorf("backend had already exited: %v; restart launcher before updating", c.err)
	default:
	}
	req, _ := http.NewRequest("POST", c.address+"/_ocs_internal/shutdown", nil)
	req.Header.Set("X-OCS-Internal-Token", c.token)
	resp, e := (&http.Client{Timeout: 5 * time.Second}).Do(req)
	if e != nil {
		return fmt.Errorf("graceful shutdown request failed: %w", e)
	}
	io.Copy(io.Discard, resp.Body)
	resp.Body.Close()
	if resp.StatusCode != 200 {
		return fmt.Errorf("shutdown refused: %d", resp.StatusCode)
	}
	select {
	case <-c.done:
		l.app = nil
		if c.err != nil {
			return fmt.Errorf("backend shutdown failed: %w", c.err)
		}
		return nil
	case <-time.After(15 * time.Second):
		return errors.New("backend did not stop; update cancelled")
	}
}
func (l *launcher) begin(phase, message string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.state.Busy {
		return false
	}
	l.state.Busy = true
	l.state.Phase = phase
	l.state.Message = message
	return true
}
func (l *launcher) finish(phase, message, output string, ready bool) {
	s, _ := l.installed()
	l.mu.Lock()
	defer l.mu.Unlock()
	l.state.Phase = phase
	l.state.Message = message
	l.state.Output = output
	l.state.Installed = s
	l.state.Ready = ready
	l.state.Busy = false
}
func (l *launcher) clearCandidate() {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.pending != "" {
		os.Remove(l.pending)
	}
	l.pending = ""
	l.state.Candidate = nil
	l.state.Filename = ""
}
func jsonResponse(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(v)
}
func problem(w http.ResponseWriter, code int, msg string) {
	jsonResponse(w, code, map[string]string{"error": msg})
}
func (l *launcher) importPackage(w http.ResponseWriter, r *http.Request) {
	if !l.begin("inspecting", "Memeriksa paket dan tanda tangan digital...") {
		problem(w, 409, "Operasi sedang berjalan")
		return
	}
	l.clearCandidate()
	f, e := os.CreateTemp(filepath.Join(l.root, "packages"), "incoming-*.ocs")
	if e != nil {
		l.finish("error", e.Error(), "", l.backendReady())
		problem(w, 500, e.Error())
		return
	}
	defer f.Close()
	path := f.Name()
	keep := false
	defer func() {
		if !keep {
			os.Remove(path)
		}
	}()
	r.Body = http.MaxBytesReader(w, r.Body, 512*1024*1024)
	n, e := io.Copy(f, r.Body)
	if e == nil {
		e = f.Sync()
	}
	if closeErr := f.Close(); e == nil {
		e = closeErr
	}
	if e != nil || n == 0 {
		l.finish("error", "File kosong atau melebihi batas 512 MiB.", "", l.backendReady())
		problem(w, 400, "File tidak dapat diterima")
		return
	}
	output, e := l.runUpdater("inspect", "--root", l.root, "--package", path, "--public-key", l.key)
	var candidate inspection
	if e != nil || json.Unmarshal([]byte(output), &candidate) != nil || !candidate.Signature || !candidate.Checksums {
		l.finish("error", "Paket ditolak: signature, checksum, atau format tidak valid.", output, l.backendReady())
		problem(w, 400, "Paket tidak valid")
		return
	}
	if !candidate.Eligible {
		l.finish("error", "Paket tidak kompatibel: "+candidate.Reason, output, l.backendReady())
		problem(w, 400, candidate.Reason)
		return
	}
	keep = true
	l.mu.Lock()
	l.pending = path
	l.state.Candidate = &candidate
	l.state.Filename = filepath.Base(r.Header.Get("X-OCS-Filename"))
	l.mu.Unlock()
	l.finish("verified", "Paket resmi terverifikasi. Siap diinstal.", output, l.backendReady())
	jsonResponse(w, 200, candidate)
}
func (l *launcher) backendReady() bool {
	l.gate.RLock()
	defer l.gate.RUnlock()
	if l.app == nil {
		return false
	}
	select {
	case <-l.app.done:
		return false
	default:
		return true
	}
}
func (l *launcher) update() {
	// Disable new proxy requests, drain requests already in flight, and stop the
	// child before passing the updater's explicit stopped assertion.
	l.gate.Lock()
	defer l.gate.Unlock()
	l.mu.Lock()
	path := l.pending
	l.state.Ready = false
	l.mu.Unlock()
	l.set("stopping", "Menghentikan aplikasi dan menutup database...")
	if e := l.stopApp(); e != nil {
		l.finish("error", e.Error(), "", false)
		return
	}
	l.set("installing", "Update Engine memverifikasi, membuat backup, dan menjalankan migration...")
	output, e := l.install(path)
	l.clearCandidate()
	if l.journalExists() {
		l.finish("error", "Recovery diperlukan. Tutup dan buka kembali launcher.", output, false)
		return
	}
	l.set("starting", "Menjalankan aplikasi aktif dan memeriksa versi...")
	if startErr := l.startApp(); startErr != nil {
		l.finish("error", "Aplikasi tidak dapat dimulai: "+startErr.Error(), output, false)
		return
	}
	if e != nil {
		l.finish("rolled_back", "Update ditolak/gagal. Release lama kembali berjalan.", output, true)
		return
	}
	l.finish("complete", "Update berhasil. Buka dashboard versi terbaru.", output, true)
}
func (l *launcher) proxy(w http.ResponseWriter, r *http.Request) {
	if strings.HasPrefix(r.URL.Path, "/_ocs_internal") {
		http.NotFound(w, r)
		return
	}
	l.mu.Lock()
	busy := l.state.Busy && l.state.Phase != "inspecting" && l.state.Phase != "checking" && l.state.Phase != "downloading"
	ready := l.state.Ready
	l.mu.Unlock()
	if busy || !ready {
		if r.Method == "GET" && !strings.HasPrefix(r.URL.Path, "/api/") {
			http.Redirect(w, r, "/system/update", http.StatusSeeOther)
		} else {
			problem(w, 503, "Aplikasi sedang maintenance")
		}
		return
	}
	l.gate.RLock()
	defer l.gate.RUnlock()
	if l.app == nil {
		problem(w, 503, "Aplikasi tidak aktif")
		return
	}
	select {
	case <-l.app.done:
		problem(w, 503, "Aplikasi berhenti. Buka kembali launcher.")
		return
	default:
	}
	target, _ := url.Parse(l.app.address)
	p := httputil.NewSingleHostReverseProxy(target)
	director := p.Director
	p.Director = func(req *http.Request) {
		director(req)
		req.Host = target.Host
		req.Header.Set("X-OCS-Internal-Token", l.app.token)
	}
	p.ServeHTTP(w, r)
}
func (l *launcher) handler(w http.ResponseWriter, r *http.Request) {
	if r.Host != l.host {
		problem(w, 403, "Invalid host")
		return
	}
	if origin := r.Header.Get("Origin"); origin != "" && origin != "http://"+l.host {
		problem(w, 403, "Invalid origin")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("X-Frame-Options", "DENY")
	if r.URL.Path == "/system/update" && r.Method == "GET" {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'")
		io.WriteString(w, strings.ReplaceAll(updatePage, "__OCS_TOKEN__", l.token))
		return
	}
	if r.URL.Path == "/system/update/status" && r.Method == "GET" {
		l.mu.Lock()
		s := l.state
		l.mu.Unlock()
		jsonResponse(w, 200, s)
		return
	}
	if strings.HasPrefix(r.URL.Path, "/system/update/") {
		if r.Method != "POST" || !equal(r.Header.Get("X-OCS-Token"), l.token) {
			problem(w, 403, "Unauthorized request")
			return
		}
		switch r.URL.Path {
		case "/system/update/check":
			l.checkOnline(w, r)
			return
		case "/system/update/online-install":
			l.onlineInstall(w, r)
			return
		case "/system/update/import":
			l.importPackage(w, r)
			return
		case "/system/update/install":
			l.mu.Lock()
			if l.state.Busy || l.pending == "" || l.state.Candidate == nil || !l.state.Candidate.Eligible {
				l.mu.Unlock()
				problem(w, 409, "Tidak ada paket terverifikasi atau operasi masih berjalan")
				return
			}
			l.state.Busy = true
			l.state.Phase = "stopping"
			l.state.Message = "Menyiapkan update..."
			l.mu.Unlock()
			jsonResponse(w, 202, map[string]bool{"accepted": true})
			go l.update()
			return
		case "/system/update/exit":
			if !l.begin("closing", "Menutup OCS...") {
				problem(w, 409, "Operasi sedang berjalan")
				return
			}
			jsonResponse(w, 200, map[string]bool{"ok": true})
			close(l.exit)
			return
		}
		http.NotFound(w, r)
		return
	}
	l.proxy(w, r)
}
func openBrowser(address string) {
	var cmd *exec.Cmd
	if runtime.GOOS == "windows" {
		cmd = exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", address)
	} else {
		cmd = exec.Command("xdg-open", address)
	}
	if e := cmd.Start(); e != nil {
		log.Printf("Open browser manually: %s (%v)", address, e)
		return
	}
	go cmd.Wait()
}
func run() error {
	port := flag.Int("port", 8090, "launcher loopback port")
	noBrowser := flag.Bool("no-browser", false, "do not automatically open browser")
	flag.Parse()
	exe, e := os.Executable()
	if e != nil {
		return e
	}
	exe, e = filepath.EvalSymlinks(exe)
	if e != nil {
		return e
	}
	bundle := filepath.Dir(exe)
	root := filepath.Join(bundle, "node")
	suffix := ""
	if runtime.GOOS == "windows" {
		suffix = ".exe"
	}
	for _, d := range []string{"system", "packages", "logs"} {
		if e = os.MkdirAll(filepath.Join(root, d), 0700); e != nil {
			return e
		}
	}
	unlock, e := acquireLock(filepath.Join(root, "system", "launcher.lock"))
	if e != nil {
		return e
	}
	defer unlock()
	host := fmt.Sprintf("127.0.0.1:%d", *port)
	listener, e := net.Listen("tcp", host)
	if e != nil {
		return fmt.Errorf("port unavailable: %w", e)
	}
	defer listener.Close()
	l := &launcher{root: root, bundle: bundle, updater: filepath.Join(bundle, "ocs-updater"+suffix), key: filepath.Join(bundle, "public.key"), token: randomToken(), host: listener.Addr().String(), exit: make(chan struct{})}
	logFile, e := os.OpenFile(filepath.Join(root, "logs", "launcher.log"), os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0600)
	if e != nil {
		return e
	}
	defer logFile.Close()
	log.SetOutput(io.MultiWriter(os.Stderr, logFile))
	defer log.SetOutput(os.Stderr)
	l.state = view{Phase: "starting", Message: "Menyiapkan OCS...", Busy: true}
	srv := &http.Server{Handler: http.HandlerFunc(l.handler), ReadHeaderTimeout: 10 * time.Second, IdleTimeout: 60 * time.Second}
	go func() {
		if e := srv.Serve(listener); e != nil && e != http.ErrServerClosed {
			log.Print(e)
		}
	}()
	defer srv.Close()
	log.Printf("OCS launcher: http://%s", l.host)
	// Boot/recover before serving the application. A fresh bundle installs only
	// its signed initial package; an existing node is never re-initialized.
	if e = l.recover(); e != nil {
		l.finish("error", "Recovery gagal: "+e.Error(), "", false)
	} else {
		s, err := l.installed()
		if err == nil && s == nil {
			l.set("installing", "Instalasi pertama OCS v1.0.0...")
			var out string
			out, err = l.install(filepath.Join(bundle, "packages", "OCS-Initial-v1.0.0.ocs"))
			if err != nil {
				l.finish("error", "Instalasi pertama gagal", out, false)
			}
		}
		if err == nil {
			err = l.startApp()
			if err == nil {
				l.finish("idle", "OCS siap. Import paket untuk memeriksa update.", "", true)
			} else {
				l.finish("error", err.Error(), "", false)
			}
		} else {
			l.finish("error", err.Error(), "", false)
		}
	}
	if !*noBrowser {
		l.mu.Lock()
		ready := l.state.Ready
		l.mu.Unlock()
		path := "/system/update"
		if ready {
			path = "/"
		}
		openBrowser("http://" + l.host + path)
	}
	signals := make(chan os.Signal, 1)
	signal.Notify(signals, os.Interrupt, syscall.SIGTERM)
	defer signal.Stop(signals)
	for {
		select {
		case <-l.exit:
			goto shutdown
		case <-signals:
			if l.begin("closing", "Menutup OCS...") {
				goto shutdown
			}
			log.Print("Update in progress; exit after completion")
		}
	}
shutdown:
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	srv.Shutdown(ctx)
	l.gate.Lock()
	defer l.gate.Unlock()
	if e = l.stopApp(); e != nil && l.app != nil {
		l.app.stdin.Close()
		select {
		case <-l.app.done:
		case <-time.After(5 * time.Second):
			log.Print("Backend shutdown not confirmed")
		}
	}
	return nil
}
func main() {
	if e := run(); e != nil {
		log.Print(e)
		if runtime.GOOS == "windows" {
			fmt.Println("Press Enter to close.")
			fmt.Scanln()
		}
		os.Exit(1)
	}
}
