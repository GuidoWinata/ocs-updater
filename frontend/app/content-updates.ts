import { useCallback, useEffect, useRef, useState } from "react";
import { isDesktop, native } from "./desktop";
import { UPDATE_INTERVAL_MS } from "./update-controller";

export const CONTENT_CHANGED = "ocs:content-changed";

type Status = {
  state: "missing" | "installed" | "initial" | "available" | "up_to_date" | "offline" |
    "unauthorized" | "damaged" | "unconfigured" | "no_release" | "failed";
  installed?: number;
  local_damaged?: boolean;
  target?: number;
  can_rollback?: boolean;
  message?: string;
};
type Progress = { stage: string; downloaded: number; total: number };

export function useContentUpdater() {
  const [status, setStatus] = useState<Status>();
  const [progress, setProgress] = useState<Progress>();
  const [busy, setBusy] = useState<"check" | "install" | "auth" | "rollback">();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const pending = useRef(false);

  const run = useCallback(async (action: typeof busy, task: () => Promise<void>) => {
    if (!isDesktop() || pending.current) return;
    pending.current = true;
    setBusy(action);
    setError("");
    if (action !== "check") setNotice("");
    try { await task(); }
    catch (error) { setError(typeof error === "string" ? error : "Permintaan konten gagal. Coba lagi."); }
    finally { pending.current = false; setBusy(undefined); }
  }, []);

  const refresh = useCallback(async () => {
    setStatus(await native<Status>("check_content_update"));
  }, []);
  const check = useCallback(() => run("check", refresh), [run, refresh]);

  useEffect(() => {
    if (!isDesktop()) return;
    const initial = window.setTimeout(() => void check(), 3500);
    const connected = () => { void check(); };
    const periodic = window.setInterval(connected, UPDATE_INTERVAL_MS);
    window.addEventListener("online", connected);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(periodic);
      window.removeEventListener("online", connected);
    };
  }, [check]);

  useEffect(() => {
    if (busy !== "install") return;
    const timer = window.setInterval(() => {
      void native<Progress>("content_update_progress").then(setProgress).catch(() => {});
    }, 400);
    return () => window.clearInterval(timer);
  }, [busy]);

  function install() {
    if (!status?.target) return;
    const version = status.target;
    void run("install", async () => {
      setProgress(undefined);
      try { await native("start_content_update", { version }); }
      catch (error) { await refresh().catch(() => {}); throw error; }
      window.dispatchEvent(new Event(CONTENT_CHANGED));
      await refresh();
      setNotice("Konten siap digunakan.");
    });
  }

  return {
    status, progress, busy, error, notice, check, install,
    authorize: (email: string, password: string) => run("auth", async () => {
      await native("content_authorize", { email, password });
      await refresh();
    }),
    signOut: () => run("auth", async () => { await native("content_sign_out"); await refresh(); }),
    rollback: () => run("rollback", async () => {
      await native("rollback_content_update");
      window.dispatchEvent(new Event(CONTENT_CHANGED));
      await refresh();
      setNotice("Rilis sebelumnya kembali aktif.");
    }),
  };
}
