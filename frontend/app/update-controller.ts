export type Release = { version: string; notes: string };
export type UpdateProgress = { stage: string; downloaded: number; total?: number };
export type NativeInvoke = <T>(command: string, args?: Record<string, unknown>) => Promise<T>;
export type UpdateState = {
  desktop: boolean;
  enabled: boolean | null;
  version: string;
  checking: boolean;
  installing: boolean;
  maintenance: boolean;
  release: Release | null;
  progress: UpdateProgress | null;
  dialogOpen: boolean;
  message: string;
  error: string;
  lastChecked: number | null;
};

type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;
type Options = { invoke: NativeInvoke; storage?: Storage; now?: () => number };
export const UPDATE_INTERVAL_MS = 60 * 60 * 1000;
export const RECONNECT_COOLDOWN_MS = 5 * 60 * 1000;
export const REMIND_LATER_MS = 24 * 60 * 60 * 1000;
const DISMISS_KEY = "ocs.update.remind-after.v1";
export const updateErrorText = (error: unknown) => typeof error === "string" ? error : error instanceof Error ? error.message : "Operasi pembaruan gagal.";

/** One coordinator for the global popup and the manual update page. */
export class UpdateController {
  private state: UpdateState = {
    desktop: true, enabled: null, version: "", checking: false, installing: false,
    maintenance: false, release: null, progress: null, dialogOpen: false,
    message: "", error: "", lastChecked: null,
  };
  private listeners = new Set<() => void>();
  private initPromise: Promise<void> | null = null;
  private checkPromise: Promise<void> | null = null;
  private manualRequested = false;
  private lastAttempt = -Infinity;
  private readingProgress = false;
  private sessionReminders: Record<string, number> = {};
  private readonly now: () => number;

  constructor(private readonly options: Options) { this.now = options.now ?? Date.now; }
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private patch(changes: Partial<UpdateState>) {
    this.state = { ...this.state, ...changes };
    this.listeners.forEach(listener => listener());
  }

  setBrowserMode() { this.patch({ desktop: false, enabled: false }); }

  initialize(): Promise<void> {
    if (this.state.enabled !== null) return Promise.resolve();
    if (this.initPromise) return this.initPromise;
    this.initPromise = this.options.invoke<{ version: string; online_updater_enabled: boolean }>("application_info")
      .then(info => { this.patch({ version: info.version, enabled: info.online_updater_enabled }); })
      .finally(() => { this.initPromise = null; });
    return this.initPromise;
  }

  private reminders(): Record<string, number> {
    let saved: Record<string, unknown> = {};
    try {
      const value: unknown = JSON.parse(this.options.storage?.getItem(DISMISS_KEY) ?? "{}");
      if (value && typeof value === "object" && !Array.isArray(value)) saved = value as Record<string, unknown>;
    } catch { /* Keep this session's preference even if local storage is unavailable. */ }
    return Object.fromEntries(Object.entries({ ...saved, ...this.sessionReminders })
      .filter((entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1]) && entry[1] > this.now()).slice(-50));
  }

  remindLater = () => {
    if (this.state.installing) return;
    const release = this.state.release;
    if (release) {
      const reminders = { ...this.reminders(), [release.version]: this.now() + REMIND_LATER_MS };
      this.sessionReminders = reminders;
      try { this.options.storage?.setItem(DISMISS_KEY, JSON.stringify(reminders)); } catch { /* Storage may be unavailable; closing the dialog still works. */ }
    }
    this.patch({ dialogOpen: false, error: "" });
  };

  showRelease = () => {
    if (this.state.release) this.patch({ dialogOpen: true });
    else void this.check(true);
  };

  check(manual = false): Promise<void> {
    if (this.state.installing || this.state.maintenance) return Promise.resolve();
    if (manual) {
      this.manualRequested = true;
      this.patch({ error: "", message: "" });
    }
    if (this.checkPromise) return this.checkPromise;
    if (!manual && this.now() - this.lastAttempt < RECONNECT_COOLDOWN_MS) return Promise.resolve();
    this.lastAttempt = this.now();
    this.patch({ checking: true });
    this.checkPromise = this.performCheck().finally(() => {
      this.checkPromise = null;
      this.manualRequested = false;
      this.patch({ checking: false });
    });
    return this.checkPromise;
  }

  private async performCheck() {
    try {
      await this.initialize();
      if (!this.state.enabled) {
        if (this.manualRequested) this.patch({ message: this.state.desktop
          ? "Server pembaruan belum dikonfigurasi pada build ini."
          : "Pembaruan tersedia melalui aplikasi desktop OCS." });
        return;
      }
      const release = await this.options.invoke<Release | null>("check_online_update");
      const shouldShow = release !== null && (this.manualRequested || !(this.reminders()[release.version] > this.now()));
      this.patch({
        release,
        lastChecked: this.now(),
        dialogOpen: shouldShow || (release !== null && this.state.dialogOpen),
        error: "",
        message: release ? "Pembaruan OCS " + release.version + " tersedia." : "OCS sudah menggunakan versi terbaru.",
      });
    } catch (error) {
      // Automatic checks must never block offline work or show network-error popups.
      if (this.manualRequested) this.patch({ error: updateErrorText(error) });
    }
  }

  async install() {
    const release = this.state.release;
    if (!release || this.state.installing || this.state.checking || this.state.maintenance) return;
    this.patch({ installing: true, dialogOpen: true, message: "", error: "", progress: { stage: "checking", downloaded: 0 } });
    try {
      // Rust re-checks this version, downloads, verifies, stops the sidecar and installs.
      await this.options.invoke("install_online_update", { expectedVersion: release.version });
      this.patch({ release: null, dialogOpen: false, message: "Installer telah dijalankan. Buka kembali OCS jika tidak terbuka otomatis." });
    } catch (error) {
      this.patch({ error: updateErrorText(error) });
    } finally {
      this.patch({ installing: false, progress: null });
    }
  }

  async readProgress() {
    if (!this.state.installing || this.readingProgress) return;
    this.readingProgress = true;
    try {
      const progress = await this.options.invoke<UpdateProgress>("online_update_progress");
      if (this.state.installing) this.patch({ progress });
    } catch { /* Installation may close this process before the last progress response. */ }
    finally { this.readingProgress = false; }
  }

  async runMaintenance<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state.installing || this.state.checking || this.state.maintenance) throw new Error("Tunggu hingga operasi OCS selesai.");
    this.patch({ maintenance: true });
    try { return await operation(); }
    finally { this.patch({ maintenance: false }); }
  }
}
