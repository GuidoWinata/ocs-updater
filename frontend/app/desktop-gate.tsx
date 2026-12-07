import { useEffect, useState } from "react";
import { isDesktop, native } from "./desktop";
export function DesktopGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    if (!isDesktop()) { setReady(true); return; }
    setError("");
    native("start_backend").then(() => { if (active) setReady(true); }).catch(() => {
      if (active) setError("Layanan OCS belum dapat dimulai. Data Anda tidak direset. Tutup aplikasi OCS lama jika masih berjalan, lalu coba kembali. Jika tetap gagal, minta administrator memeriksa log dan jurnal pemulihan.");
    });
    return () => { active = false; };
  }, [attempt]);
  if (ready) return children;
  return <main className="shell"><section className="panel"><h1>One Click School</h1>{error ? <><p role="alert">{error}</p><button onClick={() => setAttempt(x => x + 1)}>Coba kembali</button></> : <p role="status">Menyiapkan penyimpanan dan layanan pembelajaran lokal...</p>}</section></main>;
}
