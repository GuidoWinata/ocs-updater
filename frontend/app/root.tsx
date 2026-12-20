import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import type { Route } from "./+types/root";
import "./app.css";
import { DesktopGate } from "./desktop-gate";
import { DesktopUpdates } from "./desktop-updates";

export function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><head><meta charSet="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><Meta /><Links /></head><body>{children}<ScrollRestoration /><Scripts /></body></html>;
}
export function meta() { return [{ title: "One Click School" }]; }
export function HydrateFallback() {
  return <main className="shell"><h1>One Click School</h1><p>Memuat dashboard...</p></main>;
}
export default function App() { return <DesktopGate><DesktopUpdates><Outlet /></DesktopUpdates></DesktopGate>; }
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <main className="shell"><h1>One Click School</h1><p>{isRouteErrorResponse(error) ? error.statusText : "Terjadi kesalahan."}</p></main>;
}
