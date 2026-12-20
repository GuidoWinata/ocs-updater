import { apiRequest } from "../desktop";
import type { LocalContent } from "../../../shared/content-release";

export function loadInstalledContent(signal?: AbortSignal) {
  return apiRequest<LocalContent>("/api/learning/content", undefined, signal);
}
