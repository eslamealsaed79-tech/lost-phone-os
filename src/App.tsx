import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { ComponentType, PointerEvent } from "react";
import {
  Airplay as Airplane,
  ArrowLeft,
  BatteryFull,
  Bluetooth,
  Calculator,
  CalendarDays,
  ChevronRight,
  Clock3,
  Contact,
  Folder,
  Globe2,
  Image,
  Info,
  Lock,
  Mail,
  MapPin,
  Mic,
  Moon,
  Phone,
  Search,
  Settings,
  Smartphone,
  Sparkles,
  StickyNote,
  Sun,
  Volume2,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import type { AppId } from "./content";
import { useDevice } from "./core/device";
import { useAppState } from "./core/hooks";
import { deviceCommands } from "./core/runtime-commands";
import { deviceEvents } from "./core/events";
import { mediaUrl, playAudio, stopAudio, toggleAudio, usePlayback } from "./core/media";

const PrimaryApp = lazy(() =>
  import("./apps/PrimaryApps").then((m) => ({ default: m.PrimaryApp })),
);
const SecondaryApp = lazy(() => import("./apps/SecondaryApps"));
const icons: Record<AppId, ComponentType<{ size?: number }>> = {
  messages: Mail,
  photos: Image,
  notes: StickyNote,
  files: Folder,
  phone: Phone,
  contacts: Contact,
  mail: Mail,
  browser: Globe2,
  social: Sparkles,
  maps: MapPin,
  "voice-memos": Mic,
  calendar: CalendarDays,
  clock: Clock3,
  calculator: Calculator,
  settings: Settings,
};
const label = (id: AppId) =>
  useDevice.getState().content.apps.find((a) => a.id === id)?.label.en ?? id;
function AppIcon({ id, mini = false }: { id: AppId; mini?: boolean }) {
  const app = useDevice((s) => s.content.apps.find((a) => a.id === id));
  const Icon = icons[id] ?? Smartphone;
  return (
    <span
      className={`app-icon ${mini ? "mini" : ""}`}
      style={{
        background: app?.tint,
        color: ["calendar", "maps", "browser", "photos", "notes"].includes(id)
          ? "#263957"
          : "white",
      }}
    >
      <Icon size={mini ? 18 : 27} />
    </span>
  );
}
type Panel = "none" | "control" | "notifications" | "switcher" | "search";
export default function App() {
  const s = useDevice();
  const [panel, setPanel] = useState<Panel>("none");
  const [notice, setNotice] = useState(() => {
    try {
      return !localStorage.getItem("qamar-intro");
    } catch {
      return true;
    }
  });
  const [page, setPage] = useState(0);
  const [folder, setFolder] = useState<string | null>(null);
  const [context, setContext] = useState<AppId | null>(null);
  const [pass, setPass] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const screenRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ x: number; y: number; t: number } | null>(null);
  const [drag, setDrag] = useState(0);
  const ar = s.settings.language === "ar";
  const virtualTime = new Date(s.now).toLocaleTimeString(
    ar ? "ar-EG" : "en-GB",
    { hour: "2-digit", minute: "2-digit", timeZone: s.content.system.timezone },
  );
  const virtualDate = new Date(s.now).toLocaleDateString(
    ar ? "ar-EG" : "en-GB",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: s.content.system.timezone,
    },
  );
  const open = (id: AppId) => {
    s.openApp(id);
    setPanel("none");
    setFolder(null);
    setContext(null);
  };
  const home = () => {
    if (s.locked) {
      setPass(true);
      return;
    }
    s.home();
    setPanel("none");
    setFolder(null);
  };
  const back = () => {
    if (panel !== "none") {
      setPanel("none");
      return;
    }
    if (folder) {
      setFolder(null);
      return;
    }
    if (s.current) {
      const key = ["messages", "photos", "notes", "files"].includes(s.current)
        ? "selected"
        : null;
      if (key && s.appState[s.current]?.[key])
        s.setAppValue(s.current, key, null);
      else s.home();
    }
  };
  useEffect(() => {
    const timer = setInterval(() => {
      const state = useDevice.getState();
      state.setNow(new Date(Date.parse(state.now) + 1000).toISOString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    document.documentElement.lang = s.settings.language;
    document.documentElement.dataset.theme = s.settings.theme;
    document.documentElement.dir = "ltr";
  }, [s.settings.language, s.settings.theme]);
  useEffect(() => {
    const update = () =>
      document.documentElement.style.setProperty(
        "--visual-height",
        `${window.visualViewport?.height ?? window.innerHeight}px`,
      );
    update();
    window.visualViewport?.addEventListener("resize", update);
    return () => window.visualViewport?.removeEventListener("resize", update);
  }, []);
  useEffect(() => {
    if (!s.banner) return;
    const t = setTimeout(() => useDevice.setState({ banner: null }), 5000);
    return () => clearTimeout(t);
  }, [s.banner]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const editable = (e.target as HTMLElement).matches(
        "input,textarea,select",
      );
      if (e.key === "Escape" && !notice) back();
      if (!editable && !s.locked && !s.call) {
        if (e.key === "Home") {
          e.preventDefault();
          home();
        }
        if (e.altKey && e.key === "Tab") {
          e.preventDefault();
          setPanel("switcher");
        }
        if (e.altKey && e.key === "c") setPanel("control");
        if (e.altKey && e.key === "n") setPanel("notifications");
        if (e.key === "ArrowRight" && !s.current)
          setPage((p) => (p + 1) % s.content.homeScreen.pages.length);
        if (e.key === "ArrowLeft" && !s.current)
          setPage(
            (p) =>
              (p - 1 + s.content.homeScreen.pages.length) %
              s.content.homeScreen.pages.length,
          );
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  useEffect(() => {
    if (panel === "none") return;
    const previous = document.activeElement as HTMLElement | null;
    const root = overlayRef.current;
    const timer = setTimeout(
      () => root?.querySelector<HTMLElement>("input,button")?.focus(),
      30,
    );
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !root) return;
      const els = Array.from(
        root.querySelectorAll<HTMLElement>("button,input,a,select,textarea"),
      );
      if (e.shiftKey && document.activeElement === els[0]) {
        e.preventDefault();
        els.at(-1)?.focus();
      } else if (!e.shiftKey && document.activeElement === els.at(-1)) {
        e.preventDefault();
        els[0]?.focus();
      }
    };
    root?.addEventListener("keydown", trap);
    return () => {
      clearTimeout(timer);
      root?.removeEventListener("keydown", trap);
      previous?.focus();
    };
  }, [panel]);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("dev") !== "1") return;
    Object.assign(window, {
      __qamar: {
        commands: deviceCommands,
        events: deviceEvents,
        store: useDevice,
      },
    });
    return () => {
      delete (window as unknown as Record<string, unknown>).__qamar;
    };
  }, []);
  const start = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    gesture.current = {
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      t: Date.now(),
    };
  };
  const end = (e: PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    gesture.current = null;
    setDrag(0);
    if (!g) return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - r.left - g.x,
      dy = e.clientY - r.top - g.y;
    if ((Math.abs(dx) < 30 && Math.abs(dy) < 30) || notice) return;
    if (s.locked) {
      if (dy < -40) setPass(true);
      return;
    }
    if (g.y < 45 && dy > 42) {
      setPanel(g.x > r.width * 0.7 ? "control" : "notifications");
      return;
    }
    if (g.y > r.height - 38) {
      if (Math.abs(dx) > 45 && Math.abs(dy) < 45) {
        const i = s.recent.indexOf(s.current!);
        const next =
          s.recent[(i + (dx < 0 ? 1 : -1) + s.recent.length) % s.recent.length];
        if (next) open(next);
      } else if (dy < -35) {
        if (Date.now() - g.t > 420) setPanel("switcher");
        else home();
      }
      return;
    }
    if (panel !== "none") return;
    if (g.x < 14 && dx > 55 && Math.abs(dy) < 70) {
      back();
      return;
    }
    if (!s.current && !folder) {
      if (Math.abs(dx) > 55 && Math.abs(dy) < 60)
        setPage((p) =>
          Math.max(
            0,
            Math.min(
              s.content.homeScreen.pages.length - 1,
              p + (dx < 0 ? 1 : -1),
            ),
          ),
        );
      else if (dy > 70 && g.y > 90) setPanel("search");
    }
  };
  const notifyOpen = (id: string) => {
    if (s.locked) {
      setPending(id);
      setPass(true);
      setPanel("none");
    } else {
      s.openNotification(id);
      setPanel("none");
    }
  };
  const unread = s.content.conversations.reduce(
    (n, c) => n + (c.unreadCount ?? 0),
    0,
  );
  return (
    <div className="stage">
      <div className="device" data-theme={s.settings.theme}>
        <div className="device-bezel">
          <div className="sensor" aria-hidden="true">
            <span />
          </div>
          <main
            className={`screen ${s.settings.flashlight ? "flashlight-on" : ""}`}
            ref={screenRef}
            dir="ltr"
            style={{ filter: `brightness(${s.settings.brightness})` }}
            onPointerDown={start}
            onPointerUp={end}
            onPointerCancel={() => {
              gesture.current = null;
              setDrag(0);
            }}
            onPointerMove={(e) => {
              const g = gesture.current;
              if (g && g.y > (screenRef.current?.clientHeight ?? 0) - 38)
                setDrag(
                  Math.min(
                    0,
                    e.clientY -
                      screenRef.current!.getBoundingClientRect().top -
                      g.y,
                  ),
                );
            }}
          >
            <div className="status-bar" inert={!!s.call || notice}>
              <button
                className="status-time"
                aria-label="Notifications"
                onClick={() => setPanel("notifications")}
              >
                {virtualTime}
              </button>
              <div className="status-right">
                <button
                  aria-label="Control Center"
                  onClick={() => setPanel("control")}
                >
                  {s.settings.airplaneMode ? (
                    <Airplane size={14} />
                  ) : s.settings.wifi ? (
                    <Wifi size={15} />
                  ) : (
                    <span className="signal">LTE</span>
                  )}
                  <BatteryFull size={20} />
                  <span>{s.settings.virtualBattery}%</span>
                </button>
              </div>
            </div>
            <div
              className="device-workspace"
              inert={s.locked || notice || panel !== "none" || !!s.call}
              aria-hidden={s.locked || notice || panel !== "none" || !!s.call}
            >
              <section
                className="home-screen"
                hidden={s.current !== null}
                style={
                  {
                    "--wallpaper-home": `url("${mediaUrl(s.settings.wallpaper)}")`,
                  } as React.CSSProperties
                }
              >
                <div className="home-top">
                  <button
                    className="small-pill"
                    aria-label="Search"
                    onClick={() => setPanel("search")}
                  >
                    <Search size={17} />
                  </button>
                  <span className="home-owner">
                    {ar
                      ? s.content.owner.displayNameAr
                      : s.content.owner.displayName}
                  </span>
                  <button
                    className="small-pill"
                    aria-label="Lock device"
                    onClick={() => {
                      s.lock();
                      setPass(false);
                    }}
                  >
                    <Lock size={17} />
                  </button>
                </div>
                <button
                  className="weather-widget"
                  onClick={() => open("calendar")}
                >
                  <CalendarDays size={31} />
                  <div>
                    <strong>
                      {new Date(s.now).toLocaleDateString(
                        ar ? "ar-EG" : "en-GB",
                        { day: "numeric", timeZone: s.content.system.timezone },
                      )}
                    </strong>
                    <span>
                      {s.content.calendarEvents.find((e) => e.startsAt >= s.now)
                        ?.title ?? "Your day, at a glance"}
                    </span>
                  </div>
                  <span className="widget-date">{virtualDate}</span>
                </button>
                <div className="app-grid" key={page}>
                  {s.content.homeScreen.pages[page]?.items
                    .filter((i) => i.type !== "widget")
                    .map((item, i) =>
                      item.type === "app" && item.appId ? (
                        <button
                          className="app-item"
                          key={item.appId}
                          aria-label={label(item.appId)}
                          onClick={() => open(item.appId!)}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setContext(item.appId!);
                          }}
                        >
                          <span className="badge-wrap">
                            <AppIcon id={item.appId} />
                            {item.appId === "messages" && unread > 0 && (
                              <b className="app-badge">{unread}</b>
                            )}
                          </span>
                          <span className="app-label">
                            {s.content.apps.find((a) => a.id === item.appId)
                              ?.label[ar ? "ar" : "en"] ?? label(item.appId)}
                          </span>
                        </button>
                      ) : item.type === "folder" ? (
                        <button
                          key={item.folderId ?? i}
                          className="app-item"
                          aria-label="Utilities"
                          onClick={() => setFolder(item.folderId!)}
                        >
                          <span className="app-folder">
                            {s.content.homeScreen.folders
                              ?.find((f) => f.id === item.folderId)
                              ?.appIds.map((id) => (
                                <AppIcon key={id} id={id} mini />
                              ))}
                          </span>
                          <span className="app-label">
                            {
                              s.content.homeScreen.folders?.find(
                                (f) => f.id === item.folderId,
                              )?.title[ar ? "ar" : "en"]
                            }
                          </span>
                        </button>
                      ) : null,
                    )}
                </div>
                <div className="page-dots">
                  {s.content.homeScreen.pages.map((p, i) => (
                    <button
                      key={p.id}
                      aria-label={`Home page ${i + 1}`}
                      aria-current={page === i}
                      className={page === i ? "active" : ""}
                      onClick={() => setPage(i)}
                    />
                  ))}
                </div>
                <div className="dock">
                  {s.content.homeScreen.dock.map((id) => (
                    <button
                      aria-label={label(id)}
                      key={id}
                      className="dock-item"
                      onClick={() => open(id)}
                    >
                      <AppIcon id={id} />
                    </button>
                  ))}
                </div>
              </section>
              {s.recent.map((id) => (
                <section
                  key={id}
                  hidden={s.current !== id}
                  className={`app-view app-${id}`}
                  dir={ar ? "rtl" : "ltr"}
                >
                  <header className="app-header">
                    <button aria-label="Back" onClick={back}>
                      <ArrowLeft size={21} />
                    </button>
                    <h1>
                      {s.content.apps.find((a) => a.id === id)?.label[
                        ar ? "ar" : "en"
                      ] ?? label(id)}
                    </h1>
                    <button aria-label="Home" onClick={home}>
                      <Smartphone size={19} />
                    </button>
                  </header>
                  <div className="app-content">
                    <Suspense
                      fallback={<p className="empty-state">Opening…</p>}
                    >
                      {id === "settings" ? (
                        <SettingsApp onExit={() => setNotice(true)} />
                      ) : [
                          "messages",
                          "photos",
                          "notes",
                          "files",
                          "calculator",
                        ].includes(id) ? (
                        <PrimaryApp id={id} />
                      ) : (
                        <SecondaryApp id={id} language={s.settings.language} />
                      )}
                    </Suspense>
                  </div>
                </section>
              ))}
              {folder && (
                <div className="folder-scrim" onClick={() => setFolder(null)}>
                  <div
                    className="folder-sheet"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <h2>
                      {
                        s.content.homeScreen.folders?.find(
                          (f) => f.id === folder,
                        )?.title[ar ? "ar" : "en"]
                      }
                    </h2>
                    <div className="app-grid">
                      {s.content.homeScreen.folders
                        ?.find((f) => f.id === folder)
                        ?.appIds.map((id) => (
                          <button
                            key={id}
                            className="app-item"
                            aria-label={label(id)}
                            onClick={() => open(id)}
                          >
                            <AppIcon id={id} />
                            <span>{label(id)}</span>
                          </button>
                        ))}
                    </div>
                    <button onClick={() => setFolder(null)}>
                      Close folder
                    </button>
                  </div>
                </div>
              )}
              {context && (
                <div className="context-menu">
                  <button onClick={() => open(context)}>
                    Open {label(context)}
                  </button>
                  <button
                    onClick={() => {
                      setContext(null);
                      setPanel("switcher");
                    }}
                  >
                    Recent apps
                  </button>
                  <button onClick={() => setContext(null)}>Cancel</button>
                </div>
              )}
            </div>
            {s.locked && (
              <section
                className="lock-screen"
                style={
                  {
                    "--wallpaper-lock": `url("${mediaUrl(s.content.appearance.lockScreenWallpaper ?? s.settings.wallpaper)}")`,
                  } as React.CSSProperties
                }
              >
                <div className="lock-head">
                  <Lock size={17} /> QAMAR
                </div>
                <div className="lock-clock">{virtualTime}</div>
                <div className="lock-date">{virtualDate}</div>
                {!pass &&
                  s.notifications.slice(0, 2).map((n) => (
                    <button
                      key={n.id}
                      className="lock-notification"
                      onClick={() => notifyOpen(n.id)}
                    >
                      <AppIcon id={n.appId} mini />
                      <span>
                        <b>{n.title}</b>
                        <small dir="auto">{n.body}</small>
                      </span>
                    </button>
                  ))}
                <div className="lock-bottom">
                  {pass ? (
                    <Passcode
                      onSuccess={() => {
                        setPass(false);
                        if (pending) {
                          useDevice.getState().openNotification(pending);
                          setPending(null);
                        }
                        setPanel("none");
                      }}
                    />
                  ) : (
                    <>
                      <p className="lock-hint">
                        Swipe up to unlock
                        <br />
                        <small>Simulated passcode: 0426</small>
                      </p>
                      <button
                        className="unlock-swipe"
                        aria-label="Show passcode"
                        onClick={() => setPass(true)}
                      >
                        <Lock size={18} />
                      </button>
                    </>
                  )}
                </div>
              </section>
            )}
            {panel !== "none" && (
              <div
                ref={overlayRef}
                role="dialog"
                aria-modal="true"
                aria-label={panel}
                className={`overlay ${panel === "control" ? "control" : panel === "notifications" ? "notification" : panel === "switcher" ? "switcher" : "search"}-overlay`}
              >
                <div className="overlay-grab" />
                <div className="cc-head">
                  <span>
                    {panel === "control"
                      ? "Control Center"
                      : panel === "notifications"
                        ? "Notifications"
                        : panel === "switcher"
                          ? "Open Apps"
                          : "Search"}
                  </span>
                  <button aria-label="Close" onClick={() => setPanel("none")}>
                    <X size={20} />
                  </button>
                </div>
                {panel === "control" && (
                  <ControlCenter
                    open={open}
                    onLock={() => {
                      s.lock();
                      setPanel("none");
                      setPass(true);
                    }}
                  />
                )}
                {panel === "notifications" && (
                  <>
                    <div className="notif-day">
                      <span>Notification history</span>
                      <button
                        aria-label="Clear all"
                        onClick={() =>
                          useDevice.setState({
                            notifications: [],
                            banner: null,
                          })
                        }
                      >
                        Clear all
                      </button>
                    </div>
                    {s.content.apps
                      .filter((a) =>
                        s.notifications.some((n) => n.appId === a.id),
                      )
                      .map((app) => (
                        <div className="notification-group" key={app.id}>
                          <h3>{app.label.en}</h3>
                          {s.notifications
                            .filter((n) => n.appId === app.id)
                            .map((n) => (
                              <div
                                className="notification-with-dismiss"
                                key={n.id}
                              >
                                <button
                                  className={`notification-card ${n.read ? "read" : ""}`}
                                  onClick={() => notifyOpen(n.id)}
                                >
                                  <AppIcon id={n.appId} mini />
                                  <span className="notif-copy">
                                    <b>
                                      {n.title}
                                      <small>
                                        {relativeTime(n.createdAt, s.now)}
                                      </small>
                                    </b>
                                    <span dir="auto">{n.body}</span>
                                  </span>
                                  {!n.read && <i className="unread-dot" />}
                                </button>
                                <button
                                  aria-label={`Dismiss ${n.title}`}
                                  onClick={() => s.dismissNotification(n.id)}
                                >
                                  <X size={17} />
                                </button>
                              </div>
                            ))}
                        </div>
                      ))}
                    {!s.notifications.length && (
                      <p className="empty-state">No notifications</p>
                    )}
                  </>
                )}
                {panel === "switcher" && (
                  <div className="switcher-cards">
                    {s.recent.map((id) => (
                      <div
                        className="switcher-card"
                        key={id}
                        onTouchStart={(e) =>
                          (e.currentTarget.dataset.start = String(
                            e.touches[0].clientY,
                          ))
                        }
                        onTouchEnd={(e) => {
                          if (
                            Number(e.currentTarget.dataset.start) -
                              e.changedTouches[0].clientY >
                            65
                          )
                            s.dismissApp(id);
                        }}
                      >
                        <div className="switcher-app-head">
                          <AppIcon id={id} mini />
                          <b>{label(id)}</b>
                          <button
                            aria-label={`Dismiss ${label(id)}`}
                            onClick={() => s.dismissApp(id)}
                          >
                            <X size={17} />
                          </button>
                        </div>
                        <button
                          aria-label={`Open ${label(id)}`}
                          className="switcher-preview"
                          onClick={() => open(id)}
                        >
                          <strong>{label(id)}</strong>
                          {id === "photos" ? (
                            <img
                              src={s.content.photos[0] ? mediaUrl(s.content.photos[0].src) : undefined}
                              alt="Fictional photo preview"
                            />
                          ) : id === "messages" ? (
                            <>
                              {s.content.conversations.slice(0, 5).map((c) => (
                                <span className="preview-row" key={c.id}>
                                  {c.titleAr ?? c.title}
                                  <small>
                                    {
                                      s.content.messages
                                        .filter(
                                          (m) => m.conversationId === c.id,
                                        )
                                        .at(-1)?.text
                                    }
                                  </small>
                                </span>
                              ))}
                            </>
                          ) : (
                            <>
                              <span>{s.content.owner.displayName}</span>
                              <span>
                                {id === "notes"
                                  ? s.content.notes[0]?.title
                                  : id === "mail"
                                    ? s.content.emails[0]?.subject
                                    : "Tap to resume"}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                    {!s.recent.length && (
                      <p className="empty-state">No recent apps</p>
                    )}
                  </div>
                )}
                {panel === "search" && <SearchPanel open={open} />}
              </div>
            )}
            {!s.locked && !notice && !s.call && panel === "none" && (
              <div
                className="home-indicator"
                role="navigation"
                style={{ transform: `translateY(${drag * 0.18}px)` }}
              >
                <button aria-label="Go home" onClick={home} />
                <button
                  className="switcher-hit"
                  aria-label="Open app switcher"
                  onClick={() => setPanel("switcher")}
                />
              </div>
            )}
            {s.banner && !s.locked && !notice && (
              <button
                className="notification-banner"
                onClick={() => notifyOpen(s.banner!.id)}
              >
                <AppIcon id={s.banner.appId} mini />
                <span>
                  <b>{s.banner.title}</b>
                  <span dir="auto">{s.banner.body}</span>
                </span>
              </button>
            )}
            {s.call && <CallScreen />}
            {notice && (
              <div
                className="intro-scrim"
                role="dialog"
                aria-label="Fictional phone notice"
                aria-modal="true"
              >
                <div className="intro-card">
                  <div className="intro-mark">
                    <Smartphone size={28} />
                  </div>
                  <span className="eyebrow">QAMAR OS</span>
                  <h1>A little everyday life.</h1>
                  <p>
                    Explore Maya’s fictional phone. Messages, people and places
                    are fictional. This experience does not access your real
                    contacts, files, accounts, microphone or camera.
                  </p>
                  <p lang="ar" dir="rtl">
                    هاتف خيالي، وحياة يومية. كل المحتوى محفوظ داخل التجربة فقط.
                  </p>
                  <button
                    className="primary-btn"
                    onClick={() => {
                      try {
                        localStorage.setItem("qamar-intro", "1");
                      } catch {
                        /* optional */
                      }
                      setNotice(false);
                    }}
                  >
                    Enter phone
                  </button>
                  <button
                    className="quiet-btn"
                    onClick={() => {
                      try {
                        localStorage.setItem("qamar-intro", "1");
                      } catch {
                        /* optional */
                      }
                      setNotice(false);
                    }}
                  >
                    تخطي
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
      {new URLSearchParams(location.search).has("dev") && <DeveloperPanel />}
    </div>
  );
}
function relativeTime(created: string, now: string) {
  const m = Math.max(
    0,
    Math.floor((Date.parse(now) - Date.parse(created)) / 60000),
  );
  return m < 1
    ? "Now"
    : m < 60
      ? `${m}m ago`
      : m < 1440
        ? `${Math.floor(m / 60)}h ago`
        : `${Math.floor(m / 1440)}d ago`;
}
function Passcode({ onSuccess }: { onSuccess: () => void }) {
  const [digits, setDigits] = useState("");
  const [error, setError] = useState(false);
  const length = useDevice(s => s.settings.fictionalPasscode?.length ?? 0);
  const attempt = () => {
    if (useDevice.getState().unlock(digits)) onSuccess();
    else {
      setError(true);
      setDigits("");
    }
  };
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (/^\d$/.test(event.key) && digits.length < length) setDigits(digits + event.key);
      if (event.key === 'Backspace') setDigits(digits.slice(0, -1));
      if (event.key === 'Enter' && (event.target as HTMLElement).tagName !== 'BUTTON') attempt();
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  });
  return (
    <div className="passcode">
      <p>Enter simulated passcode</p>
      <div className="pass-dots">
        {Array.from({length}, (_, i) => i).map((i) => (
          <i key={i} className={digits.length > i ? "filled" : ""} />
        ))}
      </div>
      <div className="num-grid">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"].map(
          (d) => (
            <button
              key={d}
              aria-label={
                d === "✓" ? "Unlock" : d === "⌫" ? "Delete digit" : `Digit ${d}`
              }
              onClick={() => {
                if (d === "✓") attempt();
                else if (d === "⌫") setDigits(digits.slice(0, -1));
                else if (digits.length < length) setDigits(digits + d);
              }}
            >
              {d}
            </button>
          ),
        )}
      </div>
      {error && (
        <p className="pass-error" role="alert">
          Incorrect passcode
        </p>
      )}
    </div>
  );
}
function SearchPanel({ open }: { open: (id: AppId) => void }) {
  const [q, setQ] = useState("");
  const content = useDevice((s) => s.content);
  return (
    <>
      <div className="search-head">
        <div className="search-input">
          <Search size={18} />
          <input
            autoFocus
            aria-label="Search phone"
            placeholder="Search apps, contacts, notes"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>
      <div className="search-results">
        {content.apps
          .filter((a) =>
            (a.label.en + " " + a.label.ar)
              .toLowerCase()
              .includes(q.toLowerCase()),
          )
          .map((a) => (
            <button
              key={a.id}
              aria-label={a.label.en}
              onClick={() => open(a.id)}
            >
              <AppIcon id={a.id} mini />
              <span>{a.label.en}</span>
            </button>
          ))}
        {q &&
          content.contacts
            .filter((c) =>
              (c.name + c.nameAr).toLowerCase().includes(q.toLowerCase()),
            )
            .map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  useDevice.getState().setAppValue("contacts", "contact", c.id);
                  open("contacts");
                }}
              >
                <Contact size={20} />
                {c.nameAr}
              </button>
            ))}
        {q &&
          content.notes
            .filter(
              (n) =>
                !n.locked &&
                (n.title + n.body).toLowerCase().includes(q.toLowerCase()),
            )
            .map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  useDevice.getState().setAppValue("notes", "selected", n.id);
                  open("notes");
                }}
              >
                <StickyNote size={20} />
                {n.title}
              </button>
            ))}
      </div>
    </>
  );
}
function ControlCenter({
  open,
  onLock,
}: {
  open: (id: AppId) => void;
  onLock: () => void;
}) {
  const s = useDevice();
  const playing = usePlayback();
  const controls = [
    ["airplaneMode", "Airplane mode", Airplane],
    ["wifi", "Wi-Fi", Wifi],
    ["bluetooth", "Bluetooth", Bluetooth],
    ["doNotDisturb", "Do Not Disturb", Moon],
    ["flashlight", "Flashlight", Zap],
    ["rotationLock", "Rotation lock", Lock],
  ] as const;
  return (
    <>
      <div className="cc-grid">
        {controls.map(([key, title, Icon]) => (
          <button
            key={key}
            aria-label={title}
            aria-pressed={s.settings[key]}
            className={`cc-tile ${s.settings[key] ? "on" : ""}`}
            onClick={() => s.setSetting(key, !s.settings[key])}
          >
            <Icon />
            <span>{title}</span>
            <small>{s.settings[key] ? "On" : "Off"}</small>
          </button>
        ))}
      </div>
      <label className="cc-slider">
        <Sun size={20} />
        <input
          aria-label="Brightness"
          type="range"
          min=".25"
          max="1"
          step=".01"
          value={s.settings.brightness}
          onChange={(e) => s.setSetting("brightness", Number(e.target.value))}
        />
      </label>
      <label className="cc-slider">
        <Volume2 size={20} />
        <input
          aria-label="Volume"
          type="range"
          min="0"
          max="1"
          step=".01"
          value={s.settings.volume}
          onChange={(e) => s.setSetting("volume", Number(e.target.value))}
        />
      </label>
      <div className="cc-row">
        <button
          onClick={() =>
            s.setSetting(
              "theme",
              s.settings.theme === "dark" ? "light" : "dark",
            )
          }
        >
          <Moon />
          {s.settings.theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
        <button aria-label="Lock device" onClick={onLock}>
          <Lock />
          Lock device
        </button>
        <button onClick={() => open("calculator")}>
          <Calculator />
          Calculator
        </button>
        <button onClick={() => open("voice-memos")}>
          <Mic />
          Voice Memos
        </button>
      </div>
      <div className="cc-media">
        <Mic />
        <span>Personal audio</span>
        <button
          onClick={() => {
            const memo = s.content.voiceMemos[0];
            if (memo?.src) toggleAudio(memo.id, memo.src);
          }}
        >
          {playing ? "Pause" : "Play"}
        </button>
      </div>
      <small className="simulation-caption">
        Controls affect this fictional device only.
      </small>
    </>
  );
}
function SettingsApp({ onExit }: { onExit: () => void }) {
  const s = useDevice();
  const [section, setSection] = useAppState("settings", "section", "");
  const [about, setAbout] = useState(false);
  return (
    <div className="settings-view">
      <div className="profile-card">
        <span className="profile-avatar">{s.content.owner.initials}</span>
        <span>
          <b>{s.content.owner.displayName}</b>
          <small>{s.content.owner.email}</small>
        </span>
      </div>
      <div className="settings-section">
        <button
          onClick={() =>
            s.setSetting(
              "theme",
              s.settings.theme === "dark" ? "light" : "dark",
            )
          }
        >
          <Moon size={20} />
          <span>Appearance</span>
          <small>{s.settings.theme}</small>
        </button>
        <button
          onClick={() => setSection(section === "wallpaper" ? "" : "wallpaper")}
        >
          <Image size={20} />
          <span>Wallpaper</span>
          <ChevronRight size={17} />
        </button>
        {section === "wallpaper" && (
          <div className="wallpaper-options">
            {s.content.photos.slice(0, 6).map((p) => (
              <button
                key={p.id}
                aria-label={`Set wallpaper ${p.id}`}
                onClick={() => s.setSetting("wallpaper", p.src)}
              >
                <img src={mediaUrl(p.src)} alt={p.alt} />
              </button>
            ))}
          </div>
        )}
        <label className="setting-slider">
          Brightness
          <input
            aria-label="Display brightness"
            type="range"
            min=".25"
            max="1"
            step=".01"
            value={s.settings.brightness}
            onChange={(e) => s.setSetting("brightness", Number(e.target.value))}
          />
        </label>
        <label className="setting-slider">
          Sound
          <input
            aria-label="Sound volume"
            type="range"
            min="0"
            max="1"
            step=".01"
            value={s.settings.volume}
            onChange={(e) => s.setSetting("volume", Number(e.target.value))}
          />
        </label>
        <button
          onClick={() =>
            s.setSetting("language", s.settings.language === "en" ? "ar" : "en")
          }
        >
          <Globe2 size={20} />
          <span>Language & Region</span>
          <small>{s.settings.language === "en" ? "English" : "العربية"}</small>
        </button>
      </div>
      <div className="settings-section">
        {(["wifi", "bluetooth", "doNotDisturb", "rotationLock"] as const).map(
          (key) => (
            <button
              key={key}
              onClick={() => s.setSetting(key, !s.settings[key])}
            >
              <Settings size={20} />
              <span>
                {
                  {
                    wifi: "Wi-Fi",
                    bluetooth: "Bluetooth",
                    doNotDisturb: "Do Not Disturb",
                    rotationLock: "Rotation lock",
                  }[key]
                }
              </span>
              <small>{s.settings[key] ? "On" : "Off"}</small>
            </button>
          ),
        )}
        <button onClick={() => setSection(section === "time" ? "" : "time")}>
          <Clock3 size={20} />
          <span>Date & time</span>
          <small>
            {new Date(s.now).toLocaleString("en-GB", {
              timeZone: s.content.system.timezone,
            })}
          </small>
        </button>
        {section === "time" && (
          <label className="setting-slider">
            Virtual date
            <input
              aria-label="Virtual date"
              type="date"
              value={s.now.slice(0, 10)}
              onChange={(e) => {
                if (e.target.value)
                  s.setNow(`${e.target.value}T${s.now.slice(11)}`);
              }}
            />
          </label>
        )}
        <button onClick={() => setAbout(!about)}>
          <Info size={20} />
          <span>About Qamar</span>
          <small>1.0</small>
        </button>
        {about && (
          <div className="about-copy">
            <p>
              Qamar OS is a fictional smartphone simulation. All data stays in
              this browser. No real calls, messages, accounts or hardware
              access.
            </p>
            <p>
              {s.content.name} · {s.content.contacts.length} contacts ·{" "}
              {s.content.photos.length} photographs
            </p>
            <p>Simulated storage: 18.4 GB / 64 GB</p>
            <p>Demo passcode: 0426</p>
          </div>
        )}
      </div>
      <button
        className="reset-btn"
        onClick={() => {
          if (
            window.confirm(
              "Reset the demo phone? All local changes will be removed.",
            )
          )
            s.reset();
        }}
      >
        Reset demo phone
      </button>
      <button
        className="settings-action"
        onClick={() => {
          if (document.fullscreenElement) void document.exitFullscreen();
          else
            void document.documentElement.requestFullscreen?.().catch(() => {});
        }}
      >
        Toggle immersive mode
      </button>
      <button
        className="settings-action"
        onClick={() => {
          stopAudio();
          if (document.fullscreenElement) void document.exitFullscreen();
          onExit();
        }}
      >
        Exit phone
      </button>
    </div>
  );
}
function CallScreen() {
  const s = useDevice();
  const call = s.call!;
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const node = modalRef.current;
    node?.querySelector('button')?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const buttons = Array.from(node?.querySelectorAll('button') ?? []);
      if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons.at(-1)?.focus(); }
      else if (!event.shiftKey && document.activeElement === buttons.at(-1)) { event.preventDefault(); buttons[0]?.focus(); }
    };
    node?.addEventListener('keydown', trap);
    return () => { node?.removeEventListener('keydown', trap); previous?.focus(); };
  }, []);
  useEffect(() => {
    if (call.status === "dialing") {
      const t = setTimeout(() => useDevice.getState().answerCall(), 1300);
      return () => clearTimeout(t);
    }
  }, [call.status]);
  useEffect(() => {
    if (call.status !== "active") return;
    const memo = useDevice.getState().content.voiceMemos[0];
    if (memo?.src) playAudio(memo.id, memo.src);
    const t = setInterval(() => setSeconds((n) => n + 1), 1000);
    return () => {
      clearInterval(t);
      stopAudio();
    };
  }, [call.status]);
  return (
    <div
      className="call-screen"
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label="Simulated call"
    >
      <span>Qamar · fictional call</span>
      <div className="call-avatar">
        <Contact size={40} />
      </div>
      <h2>
        {s.content.contacts.find((c) => c.id === call.contactId)?.nameAr ??
          call.number}
      </h2>
      <p>
        {call.status === "active"
          ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
          : call.status === "incoming"
            ? "Incoming call"
            : "Calling…"}
      </p>
      <div className="call-controls">
        <button aria-pressed={muted} onClick={() => setMuted(!muted)}>
          <Mic />
          {muted ? "Unmute" : "Mute"}
        </button>
        <button
          aria-pressed={speaker}
          onClick={() => {
            setSpeaker(!speaker);
            s.setSetting("volume", speaker ? 0.4 : 1);
          }}
        >
          <Volume2 />
          Speaker
        </button>
      </div>
      <div className="call-controls">
        {call.status === "incoming" && (
          <button className="answer-call" onClick={s.answerCall}>
            Answer
          </button>
        )}
        <button className="end-call" onClick={s.endCall}>
          {call.status === "incoming" ? "Decline" : "End call"}
        </button>
      </div>
    </div>
  );
}
function DeveloperPanel() {
  return (
    <div className="developer-panel">
      <b>Developer controls</b>
      <button
        onClick={() => {
          const s = useDevice.getState();
          const conversation = s.content.conversations[0];
          const contact = s.content.contacts.find((c) =>
            conversation.participantIds.includes(c.id),
          )!;
          const message = {
            id: crypto.randomUUID(),
            conversationId: conversation.id,
            senderId: contact.id,
            text: "أنا وصلت، مستنياكي عند القهوة.",
            createdAt: s.now,
            status: "delivered" as const,
          };
          deviceCommands.deliverMessage(message, {
            id: crypto.randomUUID(),
            appId: "messages",
            title: contact.nameAr,
            body: message.text,
            createdAt: s.now,
            conversationId: conversation.id,
          });
        }}
      >
        Trigger message
      </button>
      <button
        onClick={() =>
          deviceCommands.initiateIncomingCall(
            useDevice.getState().content.contacts[0].id,
          )
        }
      >
        Incoming call
      </button>
      <button
        onClick={() =>
          deviceCommands.updateVirtualTime(
            new Date(
              Date.parse(useDevice.getState().now) + 3600000,
            ).toISOString(),
          )
        }
      >
        Advance clock
      </button>
    </div>
  );
}
