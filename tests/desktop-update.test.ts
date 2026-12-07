import { expect, test } from "bun:test";
import { RECONNECT_COOLDOWN_MS, REMIND_LATER_MS, UpdateController } from "../frontend/app/update-controller";
import type { NativeInvoke, Release } from "../frontend/app/update-controller";

const release: Release = { version: "1.0.3", notes: "Pembaruan dari Laravel Central." };
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, resolve, reject };
}
function fixture(handler?: (command: string, args?: Record<string, unknown>) => Promise<unknown>) {
  let now = 1_000_000;
  const values = new Map<string, string>();
  const calls: { command: string; args?: Record<string, unknown> }[] = [];
  const invoke: NativeInvoke = async <T>(command: string, args?: Record<string, unknown>) => {
    calls.push({ command, args });
    if (command === "application_info") return { version: "1.0.2", online_updater_enabled: true } as T;
    if (handler) return await handler(command, args) as T;
    return release as T;
  };
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
  const controller = new UpdateController({ invoke, storage, now: () => now });
  return { controller, invoke, storage, calls, advance: (time: number) => { now += time; }, now: () => now };
}

test("manual and automatic checks share one native request; manual request opens a dismissed release", async () => {
  const pending = deferred<Release>();
  let held = false;
  const f = fixture(async () => held ? pending.promise : release);
  await f.controller.check();
  f.controller.remindLater();
  held = true;
  f.advance(RECONNECT_COOLDOWN_MS);
  const background = f.controller.check();
  const manual = f.controller.check(true);
  pending.resolve(release);
  await Promise.all([background, manual]);
  expect(f.calls.filter(call => call.command === "check_online_update")).toHaveLength(2);
  expect(f.controller.getSnapshot().dialogOpen).toBe(true);
  expect(f.controller.getSnapshot().checking).toBe(false);
});

test("reconnect cooldown limits automatic calls while explicit checks remain available", async () => {
  const f = fixture();
  await f.controller.check();
  await f.controller.check();
  await f.controller.check();
  expect(f.calls.filter(call => call.command === "check_online_update")).toHaveLength(1);
  await f.controller.check(true);
  expect(f.calls.filter(call => call.command === "check_online_update")).toHaveLength(2);
  f.advance(RECONNECT_COOLDOWN_MS);
  await f.controller.check();
  expect(f.calls.filter(call => call.command === "check_online_update")).toHaveLength(3);
});

test("remind tomorrow persists per version, expires after 24 hours, and does not hide newer releases", async () => {
  let current = release;
  const f = fixture(async () => current);
  await f.controller.check();
  f.controller.remindLater();
  const restarted = new UpdateController({ invoke: f.invoke, storage: f.storage, now: f.now });
  await restarted.check();
  expect(restarted.getSnapshot().dialogOpen).toBe(false);
  current = { version: "1.0.4", notes: "Versi berikutnya" };
  f.advance(RECONNECT_COOLDOWN_MS);
  await restarted.check();
  expect(restarted.getSnapshot().dialogOpen).toBe(true);
  restarted.remindLater();
  current = release;
  f.advance(RECONNECT_COOLDOWN_MS);
  await restarted.check();
  expect(restarted.getSnapshot().dialogOpen).toBe(false);
  f.advance(REMIND_LATER_MS);
  await restarted.check();
  expect(restarted.getSnapshot().dialogOpen).toBe(true);
});

test("background failure stays silent and manual failure is actionable", async () => {
  const f = fixture(async () => { throw new Error("Server tidak dapat dihubungi."); });
  await f.controller.check();
  expect(f.controller.getSnapshot().error).toBe("");
  expect(f.controller.getSnapshot().dialogOpen).toBe(false);
  await f.controller.check(true);
  expect(f.controller.getSnapshot().error).toBe("Server tidak dapat dihubungi.");
  expect(f.controller.getSnapshot().checking).toBe(false);
});

test("installation is invoked once with expected version and blocks overlapping operations", async () => {
  const installer = deferred<unknown>();
  const f = fixture(async command => command === "install_online_update" ? installer.promise : release);
  await f.controller.check();
  const first = f.controller.install();
  await f.controller.install();
  await f.controller.check(true);
  f.controller.remindLater();
  await expect(f.controller.runMaintenance(async () => "backup")).rejects.toThrow("Tunggu");
  expect(f.controller.getSnapshot().dialogOpen).toBe(true);
  expect(f.controller.getSnapshot().installing).toBe(true);
  expect(f.calls.filter(call => call.command === "install_online_update")).toEqual([
    { command: "install_online_update", args: { expectedVersion: release.version } },
  ]);
  expect(f.calls.filter(call => call.command === "check_online_update")).toHaveLength(1);
  installer.reject(new Error("Berkas aplikasi masih digunakan."));
  await first;
  expect(f.controller.getSnapshot().installing).toBe(false);
  expect(f.controller.getSnapshot().error).toBe("Berkas aplikasi masih digunakan.");
  expect(f.controller.getSnapshot().release?.version).toBe(release.version);
});

test("manual backup blocks installation until it has completed", async () => {
  const backup = deferred<string>();
  const f = fixture();
  await f.controller.check();
  const operation = f.controller.runMaintenance(() => backup.promise);
  await f.controller.install();
  expect(f.calls.some(call => call.command === "install_online_update")).toBe(false);
  expect(f.controller.getSnapshot().maintenance).toBe(true);
  backup.resolve("done");
  await operation;
  expect(f.controller.getSnapshot().maintenance).toBe(false);
});

test("unconfigured and browser builds never invoke the updater", async () => {
  const calls: string[] = [];
  const invoke: NativeInvoke = async <T>(command: string) => {
    calls.push(command);
    return { version: "1.0.2", online_updater_enabled: false } as T;
  };
  const controller = new UpdateController({ invoke });
  await controller.check(true);
  expect(calls).toEqual(["application_info"]);
  expect(controller.getSnapshot().message).toContain("belum dikonfigurasi");
  const browser = new UpdateController({ invoke });
  browser.setBrowserMode();
  await browser.check(true);
  expect(calls).toEqual(["application_info"]);
  expect(browser.getSnapshot().message).toContain("desktop");
});

test("unavailable local storage does not block updates or repeat a dismissed dialog in the same session", async () => {
  const f = fixture();
  const controller = new UpdateController({
    invoke: f.invoke,
    now: f.now,
    storage: { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("denied"); } },
  });
  await controller.check();
  controller.remindLater();
  f.advance(RECONNECT_COOLDOWN_MS);
  await controller.check();
  expect(controller.getSnapshot().dialogOpen).toBe(false);
  await controller.check(true);
  expect(controller.getSnapshot().dialogOpen).toBe(true);
});
