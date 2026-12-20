import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, useBlocker } from "react-router";
import { isDesktop, native } from "./desktop";
import { UPDATE_INTERVAL_MS, UpdateController } from "./update-controller";
import { useContentUpdater } from "./content-updates";
import type { UpdateProgress, UpdateState } from "./update-controller";

const UpdateContext = createContext<{ state: UpdateState; controller: UpdateController; content: ReturnType<typeof useContentUpdater> } | null>(null);

export function DesktopUpdates({ children }: { children: React.ReactNode }) {
  const [controller] = useState(() => new UpdateController({
    invoke: native,
    storage: {
      getItem: key => window.localStorage.getItem(key),
      setItem: (key, value) => window.localStorage.setItem(key, value),
    },
  }));
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
  const content = useContentUpdater();
  const blocker = useBlocker(state.installing);
  useEffect(() => {
    if (blocker.state === "blocked") blocker.reset();
  }, [blocker]);

  useEffect(() => {
    if (!isDesktop()) { controller.setBrowserMode(); return; }
    // Mounted inside DesktopGate: local services are ready before any network check.
    void controller.initialize().catch(() => {});
    const check = () => { void controller.check(); };
    const initial = window.setTimeout(check, 3000);
    const periodic = window.setInterval(check, UPDATE_INTERVAL_MS);
    window.addEventListener("online", check);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(periodic);
      window.removeEventListener("online", check);
    };
  }, [controller]);

  useEffect(() => {
    if (!state.installing) return;
    void controller.readProgress();
    const timer = window.setInterval(() => { void controller.readProgress(); }, 500);
    return () => { window.clearInterval(timer); };
  }, [controller, state.installing]);

  return <UpdateContext.Provider value={{ state, controller, content }}>
    {children}
    {(content.status?.state === "available" || content.status?.state === "initial") &&
      <aside className="update-release content-update-notice" aria-live="polite"><Link to="/system/update">Update Available</Link></aside>}
    <UpdateDialog state={state} controller={controller} />
  </UpdateContext.Provider>;
}

export function useDesktopUpdates() {
  const value = useContext(UpdateContext);
  if (!value) throw new Error("DesktopUpdates provider is missing.");
  return value;
}

export function UpdateProgressView({ progress }: { progress: UpdateProgress | null }) {
  const percent = progress?.total ? Math.min(100, Math.floor(progress.downloaded * 100 / progress.total)) : undefined;
  const labels: Record<string, string> = {
    downloading: "Mengunduh pembaruan...",
    verifying: "Memverifikasi tanda tangan paket...",
    preparing: "Menyiapkan backup dan menghentikan layanan lokal...",
    installing: "Menjalankan installer...",
    checking: "Memeriksa versi pembaruan...",
  };
  return <div className="update-progress" role="status" aria-live="polite">
    <p>{labels[progress?.stage ?? "checking"] ?? "Memproses pembaruan..."}</p>
    {progress?.stage === "downloading" && <>
      <progress max={100} value={percent} aria-label="Progres unduhan pembaruan" />
      <p>{percent === undefined ? (progress.downloaded / 1048576).toFixed(1) + " MiB" : percent + "%"}</p>
    </>}
    <p>Jangan tutup OCS atau matikan perangkat selama pembaruan.</p>
  </div>;
}

function UpdateDialog({ state, controller }: { state: UpdateState; controller: UpdateController }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (state.dialogOpen && state.installing) title.current?.focus();
  }, [state.dialogOpen, state.installing]);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (state.dialogOpen && !element.open) element.showModal();
    if (!state.dialogOpen && element.open) element.close();
  }, [state.dialogOpen]);

  return <dialog ref={dialog} className="update-dialog" aria-labelledby="ocs-update-title" aria-describedby="ocs-update-description"
    onCancel={event => { event.preventDefault(); if (!state.installing) controller.remindLater(); }}>
    <div className="update-dialog-heading">
      <span className="update-badge">Pembaruan OCS</span>
      <h2 id="ocs-update-title" ref={title} tabIndex={-1}>{state.installing ? "Memasang pembaruan" : "Versi baru tersedia"}</h2>
      <p id="ocs-update-description">One Click School {state.version} → {state.release?.version}</p>
    </div>
    {state.release?.notes && <section className="update-notes" aria-label="Catatan rilis"><p>{state.release.notes}</p></section>}
    {!state.installing && <p className="update-explanation">Simpan pekerjaan Anda sebelum melanjutkan. OCS akan mengunduh dan memverifikasi paket, mencadangkan data, lalu menjalankan installer. Aplikasi akan ditutup selama pemasangan.</p>}
    {state.installing && <UpdateProgressView progress={state.progress} />}
    {state.error && <p className="error" role="alert">{state.error}</p>}
    {state.maintenance && <p role="status">Tunggu hingga operasi backup atau pemeriksaan paket selesai.</p>}
    <div className="update-actions">
      <button type="button" className="update-secondary" disabled={state.installing} onClick={controller.remindLater}>Ingatkan besok</button>
      <button type="button" disabled={state.installing || state.checking || state.maintenance || !state.release} onClick={() => { void controller.install(); }}>
        {state.installing ? "Pembaruan berlangsung..." : "Unduh dan pasang"}
      </button>
    </div>
  </dialog>;
}
