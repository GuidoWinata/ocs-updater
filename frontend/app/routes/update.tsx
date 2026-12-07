import { useEffect, useState } from "react";
import { Link } from "react-router";
import { native } from "../desktop";
import { UpdateProgressView, useDesktopUpdates } from "../desktop-updates";
import { updateErrorText } from "../update-controller";

type Info = {
  version: string; schema: number | null; os: string; architecture: string;
  online_updater_enabled: boolean;
  backups: { id: string; created_at: string }[];
  history: { id: string; previous_version: string; installed_version: string; status: string; update_method: string; update_date: string; failure_reason?: string }[];
};
type Inspection = { signature_valid: boolean; eligible: boolean; reason?: string; manifest: { version: string; release_notes: string } };

export default function Update() {
  const { state, controller } = useDesktopUpdates();
  const [info, setInfo] = useState<Info>();
  const [message, setMessage] = useState("");
  const [inspection, setInspection] = useState<Inspection>();
  const refresh = () => native<Info>("application_info").then(setInfo);
  const busy = state.checking || state.installing || state.maintenance;
  useEffect(() => {
    let active = true;
    native<Info>("application_info").then(value => { if (active) setInfo(value); })
      .catch(() => { if (active) setMessage("Buka halaman ini melalui aplikasi desktop OCS."); });
    return () => { active = false; };
  }, []);

  return <div className="app v2"><main className="shell">
    {!state.installing && <Link to="/">Kembali ke dashboard</Link>}
    <section className="panel"><h1>Pembaruan aplikasi</h1>
      <p>One Click School {info?.version} · SQLite {info?.schema ?? "—"} · {info?.os} {info?.architecture}</p>
      <p>OCS tetap dapat digunakan tanpa koneksi internet.</p>
    </section>
    <section className="panel"><h2>Pembaruan online</h2>
      <p>OCS memeriksa pembaruan setelah aplikasi siap, setiap satu jam, dan saat koneksi kembali tersedia. Anda menentukan kapan pembaruan dipasang.</p>
      {info && !info.online_updater_enabled && <p>Server pembaruan belum dikonfigurasi pada build ini.</p>}
      <button disabled={busy || !info || !info.online_updater_enabled} onClick={() => { setMessage(""); void controller.check(true); }}>
        {state.checking ? "Memeriksa pembaruan..." : "Cek pembaruan"}
      </button>
      {state.lastChecked && <p className="update-check-status">Terakhir diperiksa: {new Date(state.lastChecked).toLocaleString("id-ID")}</p>}
      {state.release && <div className="update-release">
        <p><strong>Pembaruan tersedia: {info?.version} → {state.release.version}</strong></p>
        {state.release.notes && <p>{state.release.notes}</p>}
        <button disabled={busy} onClick={controller.showRelease}>Lihat dan pasang pembaruan</button>
      </div>}
      {state.installing && <UpdateProgressView progress={state.progress} />}
      {state.message && <p role="status" aria-live="polite">{state.message}</p>}
      {state.error && <p className="error" role="alert">{state.error}</p>}
    </section>
    <section className="panel"><h2>Pembaruan offline</h2>
      <button disabled={busy || !info} onClick={async () => {
        setInspection(undefined); setMessage("");
        try {
          const result = await controller.runMaintenance(() => native<Inspection | null>("inspect_offline_update"));
          if (result) setInspection(result);
        } catch (error) { setMessage(updateErrorText(error)); }
      }}>Pilih paket pembaruan</button>
      {inspection && <>
        <p>Versi tujuan: {inspection.manifest.version}</p>
        <p>Tanda tangan: {inspection.signature_valid ? "Valid" : "Tidak valid"} · Kompatibilitas: {inspection.eligible ? "Sesuai" : inspection.reason}</p>
        <p>{inspection.manifest.release_notes}</p>
        <p>Instalasi pembaruan offline belum tersedia pada build migrasi ini.</p>
      </>}
    </section>
    <section className="panel"><h2>Backup dan pemulihan</h2>
      <button disabled={busy || !info} onClick={async () => {
        setMessage("");
        try {
          await controller.runMaintenance(async () => {
            await native("create_backup");
            await refresh();
          });
          setMessage("Backup SQLite berhasil dibuat dan diperiksa.");
        } catch (error) { setMessage(updateErrorText(error)); }
      }}>Buat backup</button>
      {info?.backups.map(backup => <p key={backup.id}>{backup.id} · {backup.created_at}</p>)}
    </section>
    <section className="panel"><h2>Riwayat pembaruan</h2>
      {!info?.history.length && <p>Belum ada riwayat pembaruan.</p>}
      {info?.history.map(history => <div key={history.id}>
        <p>{history.previous_version} → {history.installed_version} · {history.status} · {history.update_method} · {history.update_date}</p>
        {history.failure_reason && <p>{history.failure_reason}</p>}
      </div>)}
    </section>
    {message && <p role="status" aria-live="polite">{message}</p>}
  </main></div>;
}
