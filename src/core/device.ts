import { create } from 'zustand';
import type { StoreApi, UseBoundStore } from 'zustand';
import { demoContent, validateContentPackage } from '../content';
import { enhanceDemoContent } from '../content/phase-1-5-fixture';
import type { AppId, DeviceContentPackage, NotificationRecord } from '../content';
import { deviceEvents } from './events';
import type { DeviceEvent, JournalEntry } from './events';
import { setAudioVolume, setMediaSession, stopAudio } from './media';
import { dueJobs } from './scheduler';
import type { JobInput, ScheduledJob } from './scheduler';
import { readRuntime, saveRuntime, validRuntimeSnapshot, RUNTIME_KEY, WRITER_KEY, QUARANTINE_KEY } from './runtime-persistence';
import type { Call, RuntimeSnapshot, Settings, StorageFeedback } from './runtime-state';
import { canView } from './access';
export { RUNTIME_KEY } from './runtime-persistence';
export type { Call, Settings, RuntimeSnapshot } from './runtime-state';

const copy = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const uid = () => crypto.randomUUID();
function tabIdentity(): string {
  try { const key = RUNTIME_KEY + ':tab'; const value = sessionStorage.getItem(key) ?? uid(); sessionStorage.setItem(key, value); return value; } catch { return uid(); }
}
const writerId = tabIdentity();
const validJson = (v: unknown): boolean => {
  try { const raw = JSON.stringify(v); return raw !== undefined && raw.length < 250_000 && !raw.includes('"__proto__"') && !raw.includes('"constructor"') && !raw.includes('"prototype"'); } catch { return false; }
};
// Enhance only fresh bundled sessions. Restored/imported packages keep player data.
const bundledContent = enhanceDemoContent(demoContent);
function defaults(content = bundledContent): RuntimeSnapshot {
  return {
    version: 2, schemaVersion: 3, packageId: content.id,
    packageVersion: (content as DeviceContentPackage & { packageVersion?: number }).packageVersion ?? 1,
    sessionId: uid(), epoch: 0, revision: 0, sequence: 0, writerId,
    content: copy(content), now: content.system.startedAt,
    settings: { ...content.settings, theme: content.appearance.defaultMode === 'dark' ? 'dark' : 'light', wallpaper: content.appearance.wallpaper },
    current: null, recent: [], locked: false, appState: {}, notifications: copy(content.notifications), call: null,
    journal: [], jobs: [], completedJobKeys: [], committedCommands: [], journalPruned: 0,
  };
}
export type Device = RuntimeSnapshot & StorageFeedback & {
  banner: NotificationRecord | null;
  openApp: (id: AppId) => void; home: () => void; dismissApp: (id: AppId) => void;
  lock: () => void; unlock: (code: string) => boolean;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  setNow: (iso: string) => void;
  mutateContent: (update: (draft: DeviceContentPackage) => void) => boolean;
  setAppValue: (id: AppId, key: string, value: unknown) => void;
  notify: (record: NotificationRecord) => void; dismissNotification: (id: string) => void; openNotification: (id: string) => void;
  startCall: (contactId?: string, number?: string, incoming?: boolean) => void;
  answerCall: () => void; endCall: (outcome?: string) => void; updateCall: (patch: Partial<Pick<Call, 'audioId' | 'transcript' | 'muted' | 'speaker'>>) => void;
  reset: () => void; loadPackage: (content: DeviceContentPackage) => void;
};
export interface RuntimeTransaction {
  commandId?: string; kind: string;
  sessionId?: string; packageId?: string; epoch?: number;
  update?: (draft: RuntimeSnapshot) => boolean | void;
  events?: DeviceEvent[] | ((draft: RuntimeSnapshot) => DeviceEvent[]);
  event?: { type: string; payload?: Record<string, unknown> };
}
function snapshotOf(s: RuntimeSnapshot): RuntimeSnapshot {
  const { version, schemaVersion, packageId, packageVersion, sessionId, epoch, revision, sequence, writerId: owner, content, now, settings, current, recent, locked, appState, notifications, call, journal, jobs, completedJobKeys, committedCommands, journalPruned } = s;
  return { version, schemaVersion, packageId, packageVersion, sessionId, epoch, revision, sequence, writerId: owner, content, now, settings, current, recent, locked, appState, notifications, call, journal, jobs, completedJobKeys, committedCommands, journalPruned };
}
function leaseAvailable(): boolean {
  try {
    const raw = localStorage.getItem(WRITER_KEY);
    if (!raw) return true;
    const lease = JSON.parse(raw) as { writerId: string; until: number };
    return lease.writerId === writerId || !Number.isFinite(lease.until) || lease.until < Date.now();
  } catch { return true; }
}
function safePayload(event: Record<string, unknown>): Record<string, unknown> {
  // Never retain free text or fictional codes in the minimal action journal.
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(event)) {
    if (['type', 'at', 'text', 'body', 'code', 'passcode', 'fictionalPasscode', 'transcript'].includes(key)) continue;
    if (key === 'value' && /passcode/i.test(String(event.key))) continue;
    if (value === null || ['string', 'number', 'boolean'].includes(typeof value)) result[key] = value;
  }
  return result;
}
function authorizedViewEvent(event: DeviceEvent, state: RuntimeSnapshot): boolean {
  const foregroundViews: Partial<Record<DeviceEvent['type'], AppId>> = { BROWSER_PAGE_VIEWED: 'browser', MAIL_OPENED: 'mail', SOCIAL_POST_VIEWED: 'social', STORY_VIEWED: 'social', PLACE_VIEWED: 'maps', ROUTE_VIEWED: 'maps', LOCATION_HISTORY_VIEWED: 'maps', CALENDAR_EVENT_OPENED: 'calendar' };
  const requiredApp = foregroundViews[event.type];
  if (requiredApp && (state.locked || document.visibilityState === 'hidden' || state.current !== requiredApp)) return false;
  if (!['NOTE_OPENED','FILE_OPENED','MESSAGE_READ','MESSAGE_VIEWED','PHOTO_VIEWED'].includes(event.type)) return true;
  if (state.locked || document.visibilityState === 'hidden' || !state.current) return false;
  if (event.type === 'NOTE_OPENED') {
    const grants = state.appState.notes?.unlocked;
    return state.current === 'notes' && state.appState.notes?.selected === event.noteId && canView(state.content, { kind: 'note', id: event.noteId }, { unlockedNoteIds: Array.isArray(grants) ? grants.filter((id): id is string => typeof id === 'string') : [] });
  }
  if (event.type === 'FILE_OPENED') {
    const grants = state.appState.files?.unlocked;
    return canView(state.content, { kind: 'file', id: event.fileId }, { unlockedFileIds: Array.isArray(grants) ? grants.filter((id): id is string => typeof id === 'string') : [] }) && ['files','mail','messages','social','browser'].includes(state.current);
  }
  if (event.type === 'PHOTO_VIEWED') return state.content.photos.some(p => p.id === event.photoId && !p.deleted) && ['photos','messages','social','files'].includes(state.current);
  if (event.type === 'MESSAGE_READ' || event.type === 'MESSAGE_VIEWED') {
    if (!['messages','social'].includes(state.current)) return false;
    const thread = state.content.conversations.find(c => c.id === event.conversationId);
    if (!thread) return false;
    if (event.messageId) return state.content.messages.some(m => m.id === event.messageId && m.conversationId === thread.id && m.senderId !== state.content.owner.id);
  }
  return true;
}
let processing = false;
const commandQueue: (() => void)[] = [];
let lastSeenRevision = 0;

/** All durable mutations use this boundary. Nested requests run after the current
 * commit and all its events. Duplicate IDs return success without another write. */
export function runtimeTransaction(input: RuntimeTransaction): boolean {
  const commandId = input.commandId ?? uid();
  let accepted = true;
  const execute = () => {
    const current = useDevice.getState();
    if (current.committedCommands.includes(commandId)) return;
    if ((input.sessionId && input.sessionId !== current.sessionId) || (input.packageId && input.packageId !== current.packageId) || (input.epoch !== undefined && input.epoch !== current.epoch)) { accepted = false; return; }
    if (current.storageStatus === 'conflict' || current.storageStatus === 'recovery') { accepted = false; return; }
    if (!leaseAvailable()) { useDevice.setState({ storageStatus: 'conflict', storageError: 'Another tab owns this save. Close it and reload here before editing.' }); accepted = false; return; }
    const next = copy(snapshotOf(current));
    try {
      if (input.update?.(next) === false) { accepted = false; return; }
      // Trusted callbacks still cannot commit a malformed tree, sender or URL.
      if (next.content !== current.content && !validateContentPackage(next.content, { runtime: true }).valid) { accepted = false; return; }
    } catch { accepted = false; return; }
    const actions = typeof input.events === 'function' ? input.events(next) : input.events ?? [];
    if (actions.some(e => !e || typeof e.type !== 'string' || !Number.isFinite(Date.parse(e.at)) || !authorizedViewEvent(e, next))) { accepted = false; return; }
    const entries = actions.length ? actions.map(e => ({ type: e.type, at: e.at, payload: safePayload(e as unknown as Record<string, unknown>) })) : [{ type: input.event?.type ?? 'COMMAND_COMMITTED', at: next.now, payload: safePayload(input.event?.payload ?? { kind: input.kind }) }];
    for (const action of entries) {
      next.sequence += 1;
      const entry: JournalEntry = { eventId: uid(), sessionId: next.sessionId, packageId: next.packageId, packageVersion: next.packageVersion, sequence: next.sequence, atVirtual: action.at, type: action.type, payload: action.payload, causeId: commandId };
      next.journal.push(entry);
    }
    const excess = Math.max(0, next.journal.length - 2000);
    if (excess) { next.journal.splice(0, excess); next.journalPruned += excess; }
    next.committedCommands = [...next.committedCommands, commandId].slice(-4000);
    next.revision = current.revision + 1;
    next.writerId = writerId;
    if (!validRuntimeSnapshot(next)) { accepted = false; return; }
    let feedback: StorageFeedback = { storageStatus: 'saved', storageError: '', recoveryRaw: null };
    try {
      const stored = localStorage.getItem(RUNTIME_KEY);
      if (stored) {
        const saved = JSON.parse(stored) as RuntimeSnapshot;
        if (saved.writerId && saved.writerId !== writerId && saved.revision > lastSeenRevision) {
          useDevice.setState({ storageStatus: 'conflict', storageError: 'This save changed in another tab. Export this session, then reload to continue.' }); accepted = false; return;
        }
      }
      localStorage.setItem(WRITER_KEY, JSON.stringify({ writerId, until: Date.now() + 15_000 }));
      saveRuntime(next);
      lastSeenRevision = next.revision;
    } catch (error) { feedback = { storageStatus: 'session-only', storageError: error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Changes are available in this session but could not be saved.', recoveryRaw: null }; }
    useDevice.setState({ ...next, ...feedback });
    for (const event of actions) deviceEvents.publish(event);
  };
  if (processing) { commandQueue.push(execute); return true; }
  processing = true;
  try { execute(); while (commandQueue.length) commandQueue.shift()!(); }
  finally { processing = false; }
  return accepted;
}

const restored = readRuntime(defaults());
lastSeenRevision = restored.revision;
if (!leaseAvailable() && restored.storageStatus === 'saved') { restored.storageStatus = 'conflict'; restored.storageError = 'Another tab owns this save. Close it and reload here before editing.'; }
export const useDevice: UseBoundStore<StoreApi<Device>> = create<Device>(() => ({
  ...restored, banner: null,
  openApp(id) {
    const s = useDevice.getState();
    if (s.locked || s.current === id || !s.content.apps.some(a => a.id === id)) return;
    runtimeTransaction({ kind: 'OPEN_APP', update(d) { d.current = id; d.recent = [id, ...d.recent.filter(a => a !== id)]; }, events: [...(s.current ? [{ type: 'APP_CLOSED' as const, appId: s.current, at: s.now }] : []), { type: 'APP_OPENED', appId: id, at: s.now }] });
  },
  home() {
    const s = useDevice.getState(); if (!s.current || s.locked) return;
    runtimeTransaction({ kind: 'HOME', update(d) { d.current = null; }, events: [{ type: 'APP_CLOSED', appId: s.current, at: s.now }] });
  },
  dismissApp(id) {
    const s = useDevice.getState(); if (!s.recent.includes(id)) return;
    runtimeTransaction({ kind: 'DISMISS_APP', update(d) { d.recent = d.recent.filter(a => a !== id); if (d.current === id) d.current = null; delete d.appState[id]; }, events: s.current === id ? [{ type: 'APP_CLOSED', appId: id, at: s.now }] : [] });
  },
  lock() { runtimeTransaction({ kind: 'LOCK', update(d) { if (d.locked) return false; d.locked = true; if (d.appState.notes) d.appState.notes.unlocked = []; if (d.appState.files) d.appState.files.unlocked = []; } }); stopAudio(); useDevice.setState({ banner: null }); },
  unlock(code) {
    const s = useDevice.getState(); if (!s.locked || !s.settings.fictionalPasscode || code !== s.settings.fictionalPasscode) return false;
    return runtimeTransaction({ kind: 'UNLOCK_DEVICE', update(d) { d.locked = false; }, events: [{ type: 'DEVICE_UNLOCKED', at: s.now }] });
  },
  setSetting(key, value) {
    const s = useDevice.getState(); const previous = s.settings[key];
    if (typeof value !== typeof previous || value === previous || (typeof value === 'number' && (!Number.isFinite(value) || value < (key === 'brightness' ? .25 : 0) || value > (key === 'virtualBattery' ? 100 : 1))) || (key === 'language' && !['en','ar'].includes(String(value))) || (key === 'theme' && !['light','dark'].includes(String(value))) || (key === 'wallpaper' && (typeof value !== 'string' || /^(?:[a-z]+:|\/|\\)/i.test(value) || value.split(/[\\/]/).includes('..')))) return;
    runtimeTransaction({ kind: 'SET_SETTING', update(d) { Object.assign(d.settings, { [key]: value }, key === 'airplaneMode' && value ? { wifi: false, bluetooth: false } : {}); }, events: [{ type: 'SETTING_CHANGED', key, value: /passcode/i.test(key) ? '[redacted]' : value, at: s.now }] });
    if (key === 'volume') setAudioVolume(Number(value));
  },
  setNow(iso) { advanceVirtualTime(iso); resetClockAnchor(); },
  mutateContent(update) { return runtimeTransaction({ kind: 'MODIFY_CONTENT', update(d) { update(d.content); } }); },
  setAppValue(id, key, value) {
    if (!useDevice.getState().content.apps.some(a => a.id === id) || ['__proto__','prototype','constructor'].includes(key) || (value !== undefined && !validJson(value))) return;
    runtimeTransaction({ kind: 'SET_APP_VALUE', update(d) { d.appState[id] = { ...d.appState[id], [key]: value }; if (value === undefined) delete d.appState[id]![key]; } });
  },
  notify(record) {
    const s = useDevice.getState(); if (!validNotification(record, s) || s.committedCommands.includes('notification:' + record.id)) return;
    const success = runtimeTransaction({ commandId: 'notification:' + record.id, kind: 'CREATE_NOTIFICATION', update(d) { d.notifications = [copy(record), ...d.notifications.filter(n => n.id !== record.id)]; } });
    if (success && !s.settings.doNotDisturb && !s.locked) useDevice.setState({ banner: record });
  },
  dismissNotification(id) {
    runtimeTransaction({ kind: 'DISMISS_NOTIFICATION', update(d) { if (!d.notifications.some(n => n.id === id)) return false; d.notifications = d.notifications.filter(n => n.id !== id); } });
    if (useDevice.getState().banner?.id === id) useDevice.setState({ banner: null });
  },
  openNotification(id) {
    const s = useDevice.getState(); const n = s.notifications.find(n => n.id === id); if (!n || s.locked) return;
    runtimeTransaction({ kind: 'OPEN_NOTIFICATION', update(d) {
      if (n.conversationId) {
        const channel = d.content.conversations.find(c => c.id === n.conversationId)?.channel;
        if (channel === 'midan') d.appState.social = { ...d.appState.social, section: 'inbox', dm: n.conversationId };
        else d.appState.messages = { ...d.appState.messages, selected: n.conversationId };
      }
      if (n.resourceId && n.appId === 'calendar' && d.content.calendarEvents.some(e => e.id === n.resourceId)) d.appState.calendar = { ...d.appState.calendar, selected: n.resourceId };
      d.notifications = d.notifications.map(item => item.id === id ? { ...item, read: true } : item); d.current = n.appId; d.recent = [n.appId, ...d.recent.filter(a => a !== n.appId)];
    }, events: [{ type: 'NOTIFICATION_OPENED', notificationId: id, at: s.now }] });
    useDevice.setState({ banner: null });
  },
  startCall(contactId, number, incoming = false) {
    const s = useDevice.getState(); if (s.call) return;
    const contact = s.content.contacts.find(c => c.id === contactId);
    if ((contactId && !contact) || (!contact && (!number || !/^[\d+*# xX-]{3,24}$/.test(number)))) return;
    const call: Call = { id: uid(), contactId, number: number ?? contact!.phone, direction: incoming ? 'incoming' : 'outgoing', status: incoming ? 'incoming' : 'dialing', requestedAt: s.now };
    runtimeTransaction({ kind: 'START_CALL', update(d) { if (d.call) return false; d.call = call; }, events: [{ type: 'CALL_REQUESTED', callId: call.id, at: s.now }, { type: 'CALL_RINGING', callId: call.id, at: s.now }] });
  },
  answerCall() {
    const s = useDevice.getState(); if (!s.call || s.call.status === 'active') return;
    runtimeTransaction({ commandId: 'answer:' + s.call.id, kind: 'ANSWER_CALL', update(d) { if (!d.call || d.call.id !== s.call!.id) return false; d.call = { ...d.call, status: 'active', startedAt: d.now }; }, events: [{ type: 'CALL_ANSWERED', callId: s.call.id, at: s.now }] });
  },
  updateCall(patch) {
    if (!validJson(patch) || !useDevice.getState().call) return;
    runtimeTransaction({ kind: 'UPDATE_CALL', update(d) { if (!d.call) return false; d.call = { ...d.call, ...patch }; } });
  },
  endCall(outcome) {
    const s = useDevice.getState(); const call = s.call; if (!call) return;
    const reason = outcome ?? (call.status === 'incoming' ? 'declined' : call.status === 'dialing' ? 'cancelled' : 'ended');
    const seconds = call.startedAt ? Math.max(0, Math.floor((Date.parse(s.now) - Date.parse(call.startedAt)) / 1000)) : 0;
    runtimeTransaction({ commandId: 'end:' + call.id, kind: 'END_CALL', update(d) {
      if (d.call?.id !== call.id) return false;
      if (call.contactId && !d.content.callHistory.some(c => c.id === call.id)) d.content.callHistory.unshift({ id: call.id, contactId: call.contactId, direction: call.status === 'incoming' ? 'missed' : call.direction, startedAt: call.startedAt ?? call.requestedAt, durationSeconds: seconds, outcome: reason });
      d.jobs = d.jobs.map(j => j.payload.callId === call.id && j.state === 'queued' ? { ...j, state: 'canceled' } : j); d.call = null;
    }, events: [...(['declined', 'cancelled'].includes(reason) ? [{ type: 'CALL_DECLINED' as const, callId: call.id, at: s.now }] : []), { type: 'CALL_ENDED', callId: call.id, outcome: reason, durationSeconds: seconds, at: s.now }] });
    stopAudio();
  },
  reset() { replaceSession(bundledContent); },
  loadPackage(content) { const valid = validateContentPackage(content); if (!valid.valid) throw new Error(valid.errors.join('\n')); replaceSession(content); },
}));

export function validNotification(record: NotificationRecord, s = useDevice.getState()): boolean {
  return !!record && typeof record.id === 'string' && !!record.id && s.content.apps.some(a => a.id === record.appId) && typeof record.title === 'string' && typeof record.body === 'string' && Number.isFinite(Date.parse(record.createdAt)) && (record.conversationId === undefined || s.content.conversations.some(c => c.id === record.conversationId));
}
function replaceSession(content: DeviceContentPackage): void {
  const s = useDevice.getState();
  if (s.storageStatus === 'conflict') return;
  stopAudio();
  if (s.storageStatus === 'recovery') {
    try { localStorage.removeItem(RUNTIME_KEY); } catch { /* session-only replacement remains possible */ }
    useDevice.setState({ storageStatus: 'saved', recoveryRaw: null, storageError: '' });
  }
  runtimeTransaction({ kind: 'REPLACE_SESSION', update(d) { const fresh = defaults(content); Object.assign(d, fresh, { epoch: s.epoch + 1, revision: s.revision, sequence: 0 }); } });
  useDevice.setState({ banner: null });
  try { localStorage.removeItem(QUARANTINE_KEY); } catch { /* recovery export remains available */ }
  resetClockAnchor();
}

deviceEvents.setRecorder(event => { runtimeTransaction({ kind: 'VIEW_ACTION', events: [event] }); return false; });

const jobHandlers = new Map<string, (job: ScheduledJob) => void>();
let runningJobs = false;
export function registerJobHandler(kind: string, handler: (job: ScheduledJob) => void): () => void {
  jobHandlers.set(kind, handler);
  return () => { if (jobHandlers.get(kind) === handler) jobHandlers.delete(kind); };
}
export function scheduleJob(input: JobInput): string | null {
  const s = useDevice.getState();
  if (!input.kind || !Number.isFinite(Date.parse(input.dueVirtualAt)) || !validJson(input.payload ?? {}) || (input.sessionId && input.sessionId !== s.sessionId) || (input.packageId && input.packageId !== s.packageId) || (input.epoch !== undefined && input.epoch !== s.epoch)) return null;
  const jobId = input.jobId ?? uid(); const key = input.idempotencyKey ?? jobId;
  const existing = s.jobs.find(j => j.idempotencyKey === key || j.jobId === jobId);
  if (existing) return existing.jobId;
  if (s.completedJobKeys.includes(key)) return null;
  const ok = runtimeTransaction({ commandId: 'schedule:' + key, kind: 'SCHEDULE_JOB', sessionId: s.sessionId, update(d) {
    if (d.jobs.some(j => j.idempotencyKey === key) || d.completedJobKeys.includes(key)) return false;
    d.jobs = [...d.jobs.filter(j => j.state === 'queued' || j.state === 'running').slice(-1998), { jobId, idempotencyKey: key, kind: input.kind, payload: copy(input.payload ?? {}), dueVirtualAt: new Date(input.dueVirtualAt).toISOString(), sequence: d.sequence + 1, sessionId: d.sessionId, packageId: d.packageId, epoch: d.epoch, state: 'queued' }];
  } });
  return ok ? jobId : null;
}
export function cancelJob(jobId: string): void { runtimeTransaction({ kind: 'CANCEL_JOB', update(d) { const job = d.jobs.find(j => j.jobId === jobId); if (!job || job.state !== 'queued') return false; job.state = 'canceled'; } }); }
export function cancelAllForSession(sessionId: string): void { runtimeTransaction({ kind: 'CANCEL_SESSION_JOBS', update(d) { d.jobs.forEach(j => { if (j.sessionId === sessionId && (j.state === 'queued' || j.state === 'running')) j.state = 'canceled'; }); } }); }
export function runDueJobs(): void {
  if (runningJobs || processing) return;
  runningJobs = true;
  try {
    let count = 0;
    while (count++ < 2000) {
      const s = useDevice.getState();
      const job = dueJobs(s.jobs, s.now, s.sessionId, s.packageId, s.epoch).find(j => jobHandlers.has(j.kind));
      if (!job || s.storageStatus === 'conflict' || s.storageStatus === 'recovery') break;
      const started = runtimeTransaction({ kind: 'RUN_JOB', sessionId: job.sessionId, epoch: job.epoch, update(d) { const live = d.jobs.find(j => j.jobId === job.jobId); if (!live || live.state !== 'queued') return false; live.state = 'running'; } });
      if (!started) break;
      try {
        jobHandlers.get(job.kind)!(copy(job));
        runtimeTransaction({ kind: 'COMPLETE_JOB', sessionId: job.sessionId, epoch: job.epoch, update(d) { const live = d.jobs.find(j => j.jobId === job.jobId); if (!live || live.state !== 'running') return false; live.state = 'completed'; d.completedJobKeys = [...d.completedJobKeys, job.idempotencyKey].slice(-4000); } });
      } catch {
        runtimeTransaction({ kind: 'FAIL_JOB', sessionId: job.sessionId, epoch: job.epoch, update(d) { const live = d.jobs.find(j => j.jobId === job.jobId); if (live) live.state = 'canceled'; } });
        useDevice.setState({ storageError: 'A scheduled action failed safely. Export the session for diagnosis.' });
      }
    }
  } finally { runningJobs = false; }
}
export function advanceVirtualTime(iso: string): void {
  if (!Number.isFinite(Date.parse(iso))) return;
  const normalized = new Date(iso).toISOString();
  if (normalized !== useDevice.getState().now) runtimeTransaction({ kind: 'ADVANCE_CLOCK', update(d) { d.now = normalized; } });
  runDueJobs();
}
let clockTimer: ReturnType<typeof setInterval> | undefined;
let clockAnchor = 0; let virtualAnchor = 0;
function resetClockAnchor(): void { clockAnchor = performance.now(); virtualAnchor = Date.parse(useDevice.getState().now); }
let lastClockCheckpoint = 0;
function reconcileClock(): void {
  if (!clockTimer) return;
  const next = new Date(virtualAnchor + Math.max(0, performance.now() - clockAnchor)).toISOString();
  useDevice.setState({ now: next });
  if (performance.now() - lastClockCheckpoint >= 30_000 || document.visibilityState === 'hidden') { runtimeTransaction({ kind: 'CLOCK_CHECKPOINT' }); lastClockCheckpoint = performance.now(); }
  runDueJobs();
}
function checkpointClock(): void { reconcileClock(); runtimeTransaction({ kind: 'CLOCK_CHECKPOINT' }); }
export function startRuntimeClock(): () => void {
  if (clockTimer) return () => {};
  resetClockAnchor(); clockTimer = setInterval(reconcileClock, 1000);
  document.addEventListener('visibilitychange', checkpointClock); window.addEventListener('pagehide', checkpointClock);
  return stopRuntimeClock;
}
export function stopRuntimeClock(): void { if (clockTimer) { checkpointClock(); clearInterval(clockTimer); clockTimer = undefined; } document.removeEventListener('visibilitychange', checkpointClock); window.removeEventListener('pagehide', checkpointClock); }
export function exportSave(): string { return JSON.stringify({ format: 'qamar-save', schemaVersion: 3, exportedAt: new Date().toISOString(), warning: 'Fictional local save; contains spoilers.', snapshot: snapshotOf(useDevice.getState()) }, null, 2); }
export function importSave(raw: string): boolean {
  if (typeof raw !== 'string' || raw.length > 3_500_000 || /"(?:__proto__|constructor|prototype)"\s*:/.test(raw)) return false;
  try {
    const parsed = JSON.parse(raw) as { snapshot?: unknown }; const snapshot = parsed.snapshot ?? parsed;
    if (!validRuntimeSnapshot(snapshot)) return false;
    const imported = snapshot as RuntimeSnapshot; const fallback = defaults(imported.content);
    const migrated = { ...fallback, ...imported, schemaVersion: 3 as const, writerId, call: null };
    useDevice.setState({ storageStatus: 'saved', recoveryRaw: null, storageError: '' });
    const ok = runtimeTransaction({ kind: 'IMPORT_SAVE', update(d) { const newSession = uid(); const newEpoch = useDevice.getState().epoch + 1; Object.assign(d, copy(migrated), { revision: useDevice.getState().revision, sessionId: newSession, epoch: newEpoch, jobs: migrated.jobs.map(j => ({ ...j, sessionId: newSession, epoch: newEpoch, state: j.state === 'running' ? 'queued' : j.state })) }); } });
    stopAudio(); resetClockAnchor(); return ok;
  } catch { return false; }
}
export function retryPersistence(): boolean {
  const state = useDevice.getState(); if (state.storageStatus === 'recovery' || state.storageStatus === 'conflict') return false;
  return runtimeTransaction({ kind: 'RETRY_SAVE' });
}
export function recoverSave(choice: 'reset' | 'retry'): boolean {
  if (choice === 'reset') { useDevice.getState().reset(); return useDevice.getState().storageStatus !== 'recovery'; }
  return retryPersistence();
}
window.addEventListener('storage', event => {
  if (event.key !== RUNTIME_KEY || !event.newValue) return;
  try { const next = JSON.parse(event.newValue) as RuntimeSnapshot; const s = useDevice.getState(); if (next.writerId !== writerId && (next.revision > lastSeenRevision || next.sessionId !== s.sessionId)) useDevice.setState({ storageStatus: 'conflict', storageError: 'Another tab updated the save. Export this session, close other tabs, and reload.' }); } catch { /* next restore presents recovery */ }
});
setMediaSession(useDevice.getState().sessionId);
useDevice.subscribe((state, previous) => { if (state.sessionId !== previous.sessionId) setMediaSession(state.sessionId); });
