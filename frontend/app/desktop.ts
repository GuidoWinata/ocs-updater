type Runtime = { ready: boolean; base_url?: string; internal_token?: string };
type TauriWindow = Window & { __TAURI_INTERNALS__?: { invoke<T>(command: string, args?: Record<string, unknown>): Promise<T> } };
export const isDesktop = () => typeof window !== "undefined" && Boolean((window as TauriWindow).__TAURI_INTERNALS__);
export function native<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  const bridge = (window as TauriWindow).__TAURI_INTERNALS__;
  if (!bridge) return Promise.reject(new Error("Fitur ini tersedia dalam aplikasi desktop OCS."));
  return bridge.invoke<T>(command, args);
}
export async function apiRequest<T>(path: string, data?: object, signal?: AbortSignal): Promise<T> {
  if (!path.startsWith("/api/")) throw new Error("Invalid API path");
  const runtime = isDesktop() ? await native<Runtime>("backend_status") : undefined;
  if (runtime && !runtime.ready) throw new Error("Layanan OCS berhenti. Tutup dan buka kembali aplikasi.");
  const headers: Record<string, string> = {};
  if (runtime?.internal_token) headers["X-OCS-Internal-Token"] = runtime.internal_token;
  if (data) headers["Content-Type"] = "application/json";
  const response = await fetch((runtime?.base_url ?? "") + path, { method: data ? "POST" : "GET", headers, signal, cache: "no-store", body: data ? JSON.stringify(data) : undefined });
  if (!response.ok) throw new Error(`Permintaan gagal (${response.status}). Silakan coba kembali.`);
  return response.json();
}
