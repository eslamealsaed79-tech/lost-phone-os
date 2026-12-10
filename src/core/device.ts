import { create } from "zustand";
import { demoContent, validateContentPackage } from "../content";
import type {
  AppId,
  DeviceContentPackage,
  DeviceSettings,
  NotificationRecord,
} from "../content";
import { deviceEvents } from "./events";
import { setAudioVolume, stopAudio } from "./media";

export type Settings = DeviceSettings & {
  theme: "light" | "dark";
  wallpaper: string;
};
export type Call = {
  id: string;
  contactId?: string;
  number: string;
  direction: "incoming" | "outgoing";
  status: "incoming" | "dialing" | "active";
  startedAt?: string;
};
type Snapshot = {
  version: 2;
  packageId: string;
  content: DeviceContentPackage;
  now: string;
  settings: Settings;
  current: AppId | null;
  recent: AppId[];
  locked: boolean;
  appState: Partial<Record<AppId, Record<string, unknown>>>;
  notifications: NotificationRecord[];
};
type Device = Snapshot & {
  banner: NotificationRecord | null;
  call: Call | null;
  openApp: (id: AppId) => void;
  home: () => void;
  dismissApp: (id: AppId) => void;
  lock: () => void;
  unlock: (code: string) => boolean;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  setNow: (iso: string) => void;
  mutateContent: (update: (draft: DeviceContentPackage) => void) => void;
  setAppValue: (id: AppId, key: string, value: unknown) => void;
  notify: (record: NotificationRecord) => void;
  dismissNotification: (id: string) => void;
  openNotification: (id: string) => void;
  startCall: (contactId?: string, number?: string, incoming?: boolean) => void;
  answerCall: () => void;
  endCall: () => void;
  reset: () => void;
  loadPackage: (content: DeviceContentPackage) => void;
};
export const RUNTIME_KEY = "qamar-runtime-v2";
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
function defaults(content = demoContent): Snapshot {
  return {
    version: 2,
    packageId: content.id,
    content: clone(content),
    now: content.system.startedAt,
    settings: {
      ...content.settings,
      theme: content.appearance.defaultMode === "dark" ? "dark" : "light",
      wallpaper: content.appearance.wallpaper,
    },
    current: null,
    recent: [],
    locked: false,
    appState: {},
    notifications: clone(content.notifications),
  };
}
function restore(): Snapshot {
  const fallback = defaults();
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(RUNTIME_KEY) ?? "null",
    );
    if (!parsed || typeof parsed !== "object") return fallback;
    const value = parsed as Snapshot;
    if (
      value.version !== 2 ||
      !validateContentPackage(value.content, { runtime: true }).valid ||
      value.packageId !== value.content.id ||
      !Number.isFinite(Date.parse(value.now))
    )
      return fallback;
    const s = value.settings;
    if (
      !s ||
      !["en", "ar"].includes(s.language) ||
      !["light", "dark"].includes(s.theme) ||
      typeof s.wallpaper !== "string"
    )
      return fallback;
    for (const key of [
      "wifi",
      "bluetooth",
      "airplaneMode",
      "doNotDisturb",
      "rotationLock",
      "flashlight",
    ] as const)
      if (typeof s[key] !== "boolean") return fallback;
    if (
      ![s.volume, s.brightness, s.virtualBattery].every(Number.isFinite) ||
      s.volume < 0 ||
      s.volume > 1 ||
      s.brightness < 0.25 ||
      s.brightness > 1 || s.virtualBattery < 0 || s.virtualBattery > 100
    )
      return fallback;
    const installed = new Set(value.content.apps.map((a) => a.id));
    if (
      !Array.isArray(value.recent) ||
      value.recent.some((id) => !installed.has(id)) ||
      (value.current !== null && !installed.has(value.current)) ||
      (value.current !== null && !value.recent.includes(value.current)) ||
      typeof value.locked !== "boolean" ||
      !value.appState ||
      typeof value.appState !== "object" ||
      Array.isArray(value.appState) ||
      !Array.isArray(value.notifications) ||
      value.notifications.some(
        (n) =>
          !n ||
          !installed.has(n.appId) ||
          typeof n.id !== "string" ||
          typeof n.body !== "string" ||
          typeof n.title !== 'string' ||
          typeof n.createdAt !== 'string' || !Number.isFinite(Date.parse(n.createdAt)) ||
          (n.read !== undefined && typeof n.read !== 'boolean') ||
          (n.conversationId !== undefined && (typeof n.conversationId !== 'string' || !value.content.conversations.some(c => c.id === n.conversationId))),
      )
    )
      return fallback;
    return value;
  } catch {
    return fallback;
  }
}
export const useDevice = create<Device>((set, get) => ({
  ...restore(),
  banner: null,
  call: null,
  openApp(id) {
    const state = get();
    if (!state.content.apps.some((a) => a.id === id)) return;
    if (state.current && state.current !== id)
      deviceEvents.emit({
        type: "APP_CLOSED",
        appId: state.current,
        at: state.now,
      });
    set({ current: id, recent: [id, ...state.recent.filter((a) => a !== id)] });
    deviceEvents.emit({ type: "APP_OPENED", appId: id, at: state.now });
  },
  home() {
    const s = get();
    if (s.current)
      deviceEvents.emit({ type: "APP_CLOSED", appId: s.current, at: s.now });
    set({ current: null });
  },
  dismissApp(id) {
    set((s) => ({
      recent: s.recent.filter((a) => a !== id),
      current: s.current === id ? null : s.current,
      appState: { ...s.appState, [id]: {} },
    }));
  },
  lock() {
    set({ locked: true, banner: null });
  },
  unlock(code) {
    const s = get();
    if (code !== (s.settings.fictionalPasscode ?? "")) return false;
    set({ locked: false });
    deviceEvents.emit({ type: "DEVICE_UNLOCKED", at: s.now });
    return true;
  },
  setSetting(key, value) {
    const previous = get().settings[key];
    if (
      typeof value !== typeof previous ||
      (typeof value === "number" &&
        (!Number.isFinite(value) ||
          value < 0 ||
          value > (key === "virtualBattery" ? 100 : 1)))
    )
      return;
    if (key === "brightness" && Number(value) < 0.25) return;
    if (
      (key === "language" && !["en", "ar"].includes(String(value))) ||
      (key === "theme" && !["light", "dark"].includes(String(value)))
    )
      return;
    set((s) => ({
      settings: {
        ...s.settings,
        [key]: value,
        ...(key === "airplaneMode" && value
          ? { wifi: false, bluetooth: false }
          : {}),
      },
    }));
    deviceEvents.emit({ type: "SETTING_CHANGED", key, value, at: get().now });
    if (key === "volume") setAudioVolume(Number(value));
  },
  setNow(iso) {
    if (Number.isFinite(Date.parse(iso)))
      set({ now: new Date(iso).toISOString() });
  },
  mutateContent(update) {
    const content = clone(get().content);
    update(content);
    set({ content });
  },
  setAppValue(id, key, value) {
    set((s) => ({
      appState: { ...s.appState, [id]: { ...s.appState[id], [key]: value } },
    }));
  },
  notify(record) {
    set((s) => ({
      notifications: [
        record,
        ...s.notifications.filter((n) => n.id !== record.id),
      ],
      banner: s.settings.doNotDisturb || s.locked ? null : record,
    }));
  },
  dismissNotification(id) {
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
      banner: s.banner?.id === id ? null : s.banner,
    }));
  },
  openNotification(id) {
    const s = get();
    const n = s.notifications.find((n) => n.id === id);
    if (!n || s.locked) return;
    if (n.conversationId)
      s.setAppValue("messages", "selected", n.conversationId);
    set({
      notifications: s.notifications.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      ),
      banner: null,
    });
    s.openApp(n.appId);
    deviceEvents.emit({
      type: "NOTIFICATION_OPENED",
      notificationId: id,
      at: s.now,
    });
  },
  startCall(contactId, number, incoming = false) {
    const s = get();
    const contact = s.content.contacts.find((c) => c.id === contactId);
    set({
      call: {
        id: crypto.randomUUID(),
        contactId,
        number: number ?? contact?.phone ?? "Unknown",
        direction: incoming ? "incoming" : "outgoing",
        status: incoming ? "incoming" : "dialing",
      },
    });
  },
  answerCall() {
    const s = get();
    if (!s.call) return;
    set({
      call: {
        ...s.call,
        status: "active",
        startedAt: new Date().toISOString(),
      },
    });
    deviceEvents.emit({ type: "CALL_ANSWERED", callId: s.call.id, at: s.now });
  },
  endCall() {
    const s = get();
    if (!s.call) return;
    const call = s.call;
    if (call.status !== "active")
      deviceEvents.emit({ type: "CALL_DECLINED", callId: call.id, at: s.now });
    if (call.contactId)
      s.mutateContent((c) =>
        c.callHistory.unshift({
          id: call.id,
          contactId: call.contactId!,
          direction: call.status === "incoming" ? "missed" : call.direction,
          startedAt: s.now,
          durationSeconds: call.startedAt
            ? Math.floor((Date.now() - Date.parse(call.startedAt)) / 1000)
            : 0,
        }),
      );
    stopAudio();
    set({ call: null });
  },
  reset() {
    stopAudio();
    set({ ...defaults(), call: null, banner: null });
  },
  loadPackage(content) {
    const result = validateContentPackage(content);
    if (!result.valid) throw new Error(result.errors.join("\n"));
    stopAudio();
    set({ ...defaults(content), call: null, banner: null });
  },
}));
useDevice.subscribe((state, previous) => {
  if (
    state.content === previous.content &&
    state.settings === previous.settings &&
    state.current === previous.current &&
    state.recent === previous.recent &&
    state.locked === previous.locked &&
    state.appState === previous.appState &&
    state.notifications === previous.notifications &&
    Date.parse(state.now) - Date.parse(previous.now) < 30_000 &&
    new Date(state.now).getSeconds() % 30 !== 0
  )
    return;
  const {
    version,
    packageId,
    content,
    now,
    settings,
    current,
    recent,
    locked,
    appState,
    notifications,
  } = state;
  try {
    localStorage.setItem(
      RUNTIME_KEY,
      JSON.stringify({
        version,
        packageId,
        content,
        now,
        settings,
        current,
        recent,
        locked,
        appState,
        notifications,
      }),
    );
  } catch {
    /* Private browsing/quota: session remains usable. */
  }
});
