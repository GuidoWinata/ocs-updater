import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import { createLearningService, learningService as demoService } from "../../services/learning-service";
import { loadInstalledContent } from "../../services/portal-learning-api";
import { mapPortalSnapshot } from "../../services/portal-learning-mapper";
import { CONTENT_CHANGED } from "../../content-updates";

const sourceKey = "ocs.learning.content-source.v1";
type State = {
  service: ReturnType<typeof createLearningService>;
  status: "loading" | "installed" | "error" | "demo";
  message: string;
};
const empty = createLearningService({ source: "portal", grades: [], materials: [], agendas: [] });
const loading: State = { service: empty, status: "loading", message: "" };
type Context = State & { refresh: () => void; useDemo: () => void; usePortal: () => void };
const ContentContext = createContext<Context | null>(null);

export function PortalContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(loading);
  const [mode, setMode] = useState<"portal" | "demo" | null>(null);
  const [revision, setRevision] = useState(0);
  const playing = useLocation().pathname.endsWith("/play");
  useEffect(() => {
    try { setMode(localStorage.getItem(sourceKey) === "demo" ? "demo" : "portal"); }
    catch { setMode("portal"); }
    const changed = () => setRevision(value => value + 1);
    window.addEventListener(CONTENT_CHANGED, changed);
    return () => window.removeEventListener(CONTENT_CHANGED, changed);
  }, []);

  useEffect(() => {
    if (mode === null) return;
    if (mode === "demo") { setState({ service: demoService, status: "demo", message: "" }); return; }
    if (playing && state.status === "installed") return;
    const controller = new AbortController();
    loadInstalledContent(controller.signal).then(result => {
      if (controller.signal.aborted) return;
      if (result.status === "ready") {
        setState({ service: createLearningService({ source: "portal", ...mapPortalSnapshot(result.catalog) }), status: "installed", message: "" });
      } else {
        setState({ service: empty, status: "error", message: result.status === "missing"
          ? "Belum ada konten terpasang. Buka Pembaruan sistem untuk memasangnya."
          : "Konten lokal rusak. Buka Pembaruan sistem untuk memperbaikinya." });
      }
    }).catch(() => {
      if (!controller.signal.aborted) setState({ service: empty, status: "error", message: "Layanan konten lokal tidak tersedia." });
    });
    return () => controller.abort();
  }, [mode, playing, revision]);

  function select(next: "portal" | "demo") {
    try { localStorage.setItem(sourceKey, next); } catch {}
    setState(loading);
    setMode(next);
  }
  return <ContentContext.Provider value={{
    ...state, refresh: () => setRevision(value => value + 1), useDemo: () => select("demo"), usePortal: () => select("portal"),
  }}>{children}</ContentContext.Provider>;
}

export function usePortalContent() {
  const context = useContext(ContentContext);
  if (!context) throw new Error("PortalContentProvider is missing");
  return context;
}
