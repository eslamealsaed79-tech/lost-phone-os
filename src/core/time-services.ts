import type { CalendarEvent } from '../content';
import { registerJobHandler, runDueJobs, runtimeTransaction, scheduleJob, useDevice } from './device';
import type { RuntimeSnapshot } from './device';
import type { ScheduledJob } from './scheduler';
import { getMediaState, playAudio, stopAudio } from './media';

export type TimerState = { id: string; totalMs: number; remainingMs: number; deadline: string | null; status: 'idle' | 'running' | 'paused' | 'complete'; generation: number };
export type StopwatchState = { elapsedMs: number; anchor: string | null; running: boolean; laps: number[] };
export type ClockAlarm = { id: string; time: string; label: string; enabled: boolean; repeat: 'daily' | 'once'; nextAt: string | null; revision: number; lastFiredAt?: string };
export type ClockAlert = { id: string; sourceId: string; kind: 'timer' | 'alarm'; title: string; at: string; dismissed: boolean; snoozed: boolean; soundFailed?: boolean; snoozeAt?: string; alarmRevision?: number };
export type ClockState = { schemaVersion: 1; timer: TimerState; stopwatch: StopwatchState; alarms: ClockAlarm[]; alerts: ClockAlert[]; sound: boolean };
type TimeSnapshot = Pick<RuntimeSnapshot, 'now' | 'content' | 'appState'>;
const iso = (value: unknown): value is string => typeof value === 'string' && Number.isFinite(Date.parse(value));
const finite = (value: unknown, max = 31_536_000_000): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= max;
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const alarmTime = (value: unknown): value is string => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const uid = () => crypto.randomUUID();

export function localDateKey(value: string, timezone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));
}
export function localDateTime(value: string, timezone: string): string {
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(value));
  return `${localDateKey(value, timezone)}T${time}`;
}
/** Reject nonexistent DST wall times; choose the earlier instant for repeated times. */
export function localDateTimeToISO(value: string, timezone: string): string | null {
  if (!/^\d{4}-(0[1-9]|1[0-2])-([0-2]\d|3[01])T([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  const wall = Date.parse(`${value}:00Z`);
  if (!Number.isFinite(wall) || new Date(wall).toISOString().slice(0, 16) !== value) return null;
  let target = wall;
  try {
    for (let i = 0; i < 4; i += 1) target += wall - Date.parse(`${localDateTime(new Date(target).toISOString(), timezone)}:00Z`);
    if (localDateTime(new Date(target).toISOString(), timezone) !== value) return null;
    // Most IANA backward offsets differ by <=2h. Prefer the earlier valid instant.
    for (let shift = 120; shift >= 1; shift -= 1) {
      const candidate = target - shift * 60_000;
      if (localDateTime(new Date(candidate).toISOString(), timezone) === value) return new Date(candidate).toISOString();
    }
    return new Date(target).toISOString();
  } catch { return null; }
}
function addDay(day: string, count: number): string { return new Date(Date.parse(`${day}T12:00:00Z`) + count * 86_400_000).toISOString().slice(0, 10); }
export function nextAlarmAt(time: string, now: string, timezone: string): string | null {
  if (!alarmTime(time) || !iso(now)) return null;
  const today = localDateKey(now, timezone);
  for (let offset = 0; offset < 4; offset += 1) {
    const target = localDateTimeToISO(`${addDay(today, offset)}T${time}`, timezone);
    if (target && Date.parse(target) > Date.parse(now)) return target;
  }
  return null;
}
function defaults(state: TimeSnapshot): ClockState {
  return {
    schemaVersion: 1,
    timer: { id: 'countdown', totalMs: 60_000, remainingMs: 60_000, deadline: null, status: 'idle', generation: 0 },
    stopwatch: { elapsedMs: 0, anchor: null, running: false, laps: [] },
    alarms: [{ id: 'wake-up', time: '07:30', label: '', enabled: true, repeat: 'daily', nextAt: nextAlarmAt('07:30', state.now, state.content.system.timezone), revision: 0 }], alerts: [], sound: false,
  };
}
export function validClockState(value: unknown): value is ClockState {
  if (!record(value) || value.schemaVersion !== 1 || typeof value.sound !== 'boolean' || !record(value.timer) || !record(value.stopwatch) || !Array.isArray(value.alarms) || !Array.isArray(value.alerts)) return false;
  const timer = value.timer; const watch = value.stopwatch;
  return typeof timer.id === 'string' && finite(timer.totalMs, 86_400_000) && finite(timer.remainingMs, 86_400_000) && timer.remainingMs <= timer.totalMs
    && ['idle', 'running', 'paused', 'complete'].includes(String(timer.status)) && Number.isInteger(timer.generation) && Number(timer.generation) >= 0
    && (timer.deadline === null || iso(timer.deadline)) && (timer.status !== 'running' || iso(timer.deadline))
    && finite(watch.elapsedMs) && typeof watch.running === 'boolean' && (watch.anchor === null || iso(watch.anchor)) && (!watch.running || iso(watch.anchor))
    && Array.isArray(watch.laps) && watch.laps.length <= 100 && watch.laps.every(lap => finite(lap))
    && value.alarms.length <= 64 && value.alarms.every(alarm => record(alarm) && typeof alarm.id === 'string' && alarmTime(alarm.time) && typeof alarm.label === 'string' && typeof alarm.enabled === 'boolean'
      && ['daily', 'once'].includes(String(alarm.repeat)) && (alarm.nextAt === null || iso(alarm.nextAt)) && Number.isInteger(alarm.revision) && Number(alarm.revision) >= 0 && (alarm.lastFiredAt === undefined || iso(alarm.lastFiredAt)))
    && new Set(value.alarms.map(alarm => alarm.id)).size === value.alarms.length
    && value.alerts.length <= 20 && value.alerts.every(alert => record(alert) && typeof alert.id === 'string' && typeof alert.sourceId === 'string' && ['timer', 'alarm'].includes(String(alert.kind))
      && typeof alert.title === 'string' && iso(alert.at) && typeof alert.dismissed === 'boolean' && typeof alert.snoozed === 'boolean' && (alert.soundFailed === undefined || typeof alert.soundFailed === 'boolean')
      && (alert.snoozeAt === undefined || iso(alert.snoozeAt)) && (alert.alarmRevision === undefined || (Number.isInteger(alert.alarmRevision) && Number(alert.alarmRevision) >= 0)));
}
export function getClockState(state: TimeSnapshot = useDevice.getState()): ClockState {
  const value = state.appState.clock?.runtime;
  if (validClockState(value)) return value;
  const result = defaults(state);
  const legacy = state.appState.clock;
  if (!legacy) return result;
  if (record(legacy.timer) && finite(legacy.timer.total, 86_400) && finite(legacy.timer.remaining, 86_400)) {
    result.timer.totalMs = legacy.timer.total * 1000;
    result.timer.remainingMs = Math.min(legacy.timer.total, legacy.timer.remaining) * 1000;
    result.timer.status = legacy.timer.running === true ? 'running' : legacy.timer.complete === true ? 'complete' : result.timer.remainingMs < result.timer.totalMs ? 'paused' : 'idle';
    if (result.timer.status === 'running') result.timer.deadline = new Date(Date.parse(state.now) + result.timer.remainingMs).toISOString();
  }
  if (record(legacy.stopwatch) && finite(legacy.stopwatch.seconds, 31_536_000)) result.stopwatch = { elapsedMs: legacy.stopwatch.seconds * 1000, running: legacy.stopwatch.running === true, anchor: legacy.stopwatch.running === true ? state.now : null, laps: [] };
  if (Array.isArray(legacy.alarms)) result.alarms = legacy.alarms.filter(item => record(item) && typeof item.id === 'string' && alarmTime(item.time) && typeof item.enabled === 'boolean').slice(0, 64)
    .map(item => ({ id: String(item.id), time: String(item.time), label: '', enabled: item.enabled === true, repeat: 'daily', revision: 0, nextAt: item.enabled === true ? nextAlarmAt(String(item.time), state.now, state.content.system.timezone) : null }));
  return result;
}
export function stopwatchElapsed(watch: StopwatchState, now: string): number { return watch.elapsedMs + (watch.running && watch.anchor ? Math.max(0, Date.parse(now) - Date.parse(watch.anchor)) : 0); }
export function timerRemaining(timer: TimerState, now: string): number { return timer.status === 'running' && timer.deadline ? Math.max(0, Math.min(timer.totalMs, Date.parse(timer.deadline) - Date.parse(now))) : timer.remainingMs; }
function changeClock(kind: string, update: (clock: ClockState, draft: RuntimeSnapshot) => boolean | void): boolean {
  return runtimeTransaction({ kind, update(draft) {
    const clock = structuredClone(getClockState(draft));
    if (update(clock, draft) === false || !validClockState(clock)) return false;
    draft.appState.clock = { ...draft.appState.clock, runtime: clock };
  } });
}
export function startTimer(seconds?: number): boolean {
  if (seconds !== undefined && (!Number.isFinite(seconds) || seconds < 1 || seconds > 86_400)) return false;
  return changeClock('START_TIMER', (clock, draft) => {
    if (clock.timer.status === 'running') return false;
    const amount = seconds !== undefined ? Math.round(seconds * 1000) : clock.timer.status === 'paused' ? clock.timer.remainingMs : clock.timer.totalMs;
    clock.timer = { ...clock.timer, totalMs: seconds !== undefined ? amount : clock.timer.totalMs, remainingMs: amount, deadline: new Date(Date.parse(draft.now) + amount).toISOString(), status: 'running', generation: clock.timer.generation + 1 };
  });
}
export function pauseTimer(): boolean { return changeClock('PAUSE_TIMER', (clock, draft) => { if (clock.timer.status !== 'running') return false; clock.timer.remainingMs = timerRemaining(clock.timer, draft.now); clock.timer.deadline = null; clock.timer.status = 'paused'; clock.timer.generation += 1; }); }
export function resetTimer(): boolean { return changeClock('RESET_TIMER', clock => { clock.timer = { ...clock.timer, deadline: null, remainingMs: clock.timer.totalMs, status: 'idle', generation: clock.timer.generation + 1 }; }); }
export function toggleStopwatch(): boolean { return changeClock('TOGGLE_STOPWATCH', (clock, draft) => { clock.stopwatch = { ...clock.stopwatch, elapsedMs: stopwatchElapsed(clock.stopwatch, draft.now), anchor: clock.stopwatch.running ? null : draft.now, running: !clock.stopwatch.running }; }); }
export function lapStopwatch(): boolean { return changeClock('LAP_STOPWATCH', (clock, draft) => { if (!clock.stopwatch.running || clock.stopwatch.laps.length >= 100) return false; clock.stopwatch.laps.push(stopwatchElapsed(clock.stopwatch, draft.now)); }); }
export function resetStopwatch(): boolean { return changeClock('RESET_STOPWATCH', clock => { clock.stopwatch = { elapsedMs: 0, anchor: null, running: false, laps: [] }; }); }
export function setClockSound(enabled: boolean): boolean { return typeof enabled === 'boolean' && changeClock('CLOCK_SOUND', clock => { clock.sound = enabled; }); }
export function saveAlarm(input: { id?: string; time: string; label?: string; repeat?: 'daily' | 'once'; enabled?: boolean }): string | null {
  if (!alarmTime(input.time) || (input.repeat !== undefined && !['daily', 'once'].includes(input.repeat)) || (input.label !== undefined && (typeof input.label !== 'string' || input.label.length > 100))) return null;
  const id = input.id ?? uid();
  const ok = changeClock('SAVE_ALARM', (clock, draft) => {
    const previous = clock.alarms.find(alarm => alarm.id === id);
    if (!previous && clock.alarms.length >= 64) return false;
    const enabled = input.enabled ?? previous?.enabled ?? true;
    const next: ClockAlarm = { id, time: input.time, label: input.label ?? previous?.label ?? '', enabled, repeat: input.repeat ?? previous?.repeat ?? 'daily', revision: (previous?.revision ?? 0) + 1,
      nextAt: enabled ? nextAlarmAt(input.time, draft.now, draft.content.system.timezone) : null, lastFiredAt: previous?.lastFiredAt };
    clock.alarms = [...clock.alarms.filter(alarm => alarm.id !== id), next];
  });
  return ok ? id : null;
}
export function toggleAlarm(id: string): boolean { const alarm = getClockState().alarms.find(item => item.id === id); return !!alarm && !!saveAlarm({ ...alarm, enabled: !alarm.enabled }); }
export function deleteAlarm(id: string): boolean { return changeClock('DELETE_ALARM', clock => { if (!clock.alarms.some(alarm => alarm.id === id)) return false; clock.alarms = clock.alarms.filter(alarm => alarm.id !== id); clock.alerts = clock.alerts.map(alert => alert.sourceId === id ? { ...alert, dismissed: true } : alert); }); }
export function dismissClockAlert(id: string): boolean {
  const ok = changeClock('DISMISS_CLOCK_ALERT', clock => { const alert = clock.alerts.find(item => item.id === id); if (!alert || alert.dismissed) return false; alert.dismissed = true; });
  if (ok && getMediaState().sourceId === `clock-alert:${id}`) stopAudio();
  return ok;
}
export function snoozeClockAlert(id: string): boolean {
  const state = useDevice.getState(); const alert = getClockState(state).alerts.find(item => item.id === id);
  if (!alert || alert.dismissed || alert.snoozed || alert.kind !== 'alarm') return false;
  const alarm = getClockState(state).alarms.find(item => item.id === alert.sourceId);
  if (!alarm) return false;
  const ok = changeClock('SNOOZE_ALARM', clock => { const current = clock.alerts.find(item => item.id === id); if (!current || current.dismissed || current.snoozed) return false;
    current.dismissed = true; current.snoozed = true; current.snoozeAt = new Date(Date.parse(state.now) + 300_000).toISOString(); current.alarmRevision = alarm.revision;
  });
  // The durable alert carries scheduling intent so interruption before a job write recovers.
  if (ok) reconcileTimeJobs();
  if (ok && getMediaState().sourceId === `clock-alert:${id}`) stopAudio();
  return ok;
}

export function saveCalendarEvent(event: CalendarEvent): boolean {
  if (!event || typeof event.id !== 'string' || !event.title?.trim() || !iso(event.startsAt) || !iso(event.endsAt) || Date.parse(event.endsAt) <= Date.parse(event.startsAt)
    || (event.reminderMinutes !== undefined && (!Number.isInteger(event.reminderMinutes) || event.reminderMinutes < 0 || event.reminderMinutes > 10_080))) return false;
  return runtimeTransaction({ kind: 'SAVE_CALENDAR_EVENT', update(draft) {
    const previous = draft.content.calendarEvents.find(item => item.id === event.id);
    const next = { ...event, title: event.title.trim(), previousStartsAt: previous && previous.startsAt !== event.startsAt ? previous.startsAt : event.previousStartsAt };
    draft.content.calendarEvents = [...draft.content.calendarEvents.filter(item => item.id !== event.id), next];
  } });
}
export function deleteCalendarEvent(id: string): boolean { return runtimeTransaction({ kind: 'DELETE_CALENDAR_EVENT', update(draft) { if (!draft.content.calendarEvents.some(event => event.id === id)) return false; draft.content.calendarEvents = draft.content.calendarEvents.filter(event => event.id !== id); } }); }
export function cancelCalendarEvent(id: string): boolean { const event = useDevice.getState().content.calendarEvents.find(item => item.id === id); return !!event && saveCalendarEvent({ ...event, status: event.status === 'cancelled' ? 'scheduled' : 'cancelled' }); }

let initialized = false;
let reconciling = false;
function reconcileTimeJobs(): void {
  if (!initialized || reconciling) return;
  const state = useDevice.getState();
  if (state.storageStatus === 'conflict' || state.storageStatus === 'recovery') return;
  reconciling = true;
  try {
    if (!validClockState(state.appState.clock?.runtime)) changeClock('MIGRATE_CLOCK', () => {});
    const current = useDevice.getState(); const clock = getClockState(current);
    const desired: { key: string; kind: string; due: string; payload: Record<string, unknown> }[] = [];
    if (clock.timer.status === 'running' && clock.timer.deadline) desired.push({ key: `timer:${clock.timer.id}:${clock.timer.generation}:${clock.timer.deadline}`, kind: 'time:timer', due: clock.timer.deadline, payload: { timerId: clock.timer.id, generation: clock.timer.generation } });
    for (const alarm of clock.alarms) if (alarm.enabled && alarm.nextAt) desired.push({ key: `alarm:${alarm.id}:${alarm.revision}:${alarm.nextAt}`, kind: 'time:alarm', due: alarm.nextAt, payload: { alarmId: alarm.id, revision: alarm.revision } });
    for (const alert of clock.alerts) if (alert.snoozeAt && clock.alarms.some(alarm => alarm.id === alert.sourceId && alarm.revision === alert.alarmRevision)) desired.push({ key: `snooze:${alert.id}`, kind: 'time:snooze', due: alert.snoozeAt, payload: { sourceId: alert.sourceId, title: alert.title, originalAlertId: alert.id, alarmRevision: alert.alarmRevision } });
    for (const event of current.content.calendarEvents) {
      if (event.status === 'cancelled' || event.reminderMinutes === undefined) continue;
      const key = `reminder:${event.id}:${event.startsAt}:${event.reminderMinutes}`;
      if (Date.parse(event.startsAt) <= Date.parse(current.now) && !current.jobs.some(job => job.idempotencyKey === key && ['queued', 'running'].includes(job.state))) continue;
      desired.push({ key, kind: 'time:reminder', due: new Date(Date.parse(event.startsAt) - event.reminderMinutes * 60_000).toISOString(), payload: { eventId: event.id, startsAt: event.startsAt, reminderMinutes: event.reminderMinutes } });
    }
    const validKeys = new Set(desired.map(item => item.key));
    if (current.jobs.some(job => ['time:timer', 'time:alarm', 'time:reminder', 'time:snooze'].includes(job.kind) && job.state === 'queued' && !validKeys.has(job.idempotencyKey))) runtimeTransaction({ kind: 'RECONCILE_TIME_JOBS', update(draft) {
      draft.jobs.forEach(job => { if (['time:timer', 'time:alarm', 'time:reminder', 'time:snooze'].includes(job.kind) && job.state === 'queued' && !validKeys.has(job.idempotencyKey)) job.state = 'canceled'; });
    } });
    for (const item of desired) scheduleJob({ jobId: item.key, kind: item.kind, dueVirtualAt: item.due, payload: item.payload, idempotencyKey: item.key });
  } finally { reconciling = false; }
}
function soundAlert(alertId: string): void {
  const state = useDevice.getState(); const clock = getClockState(state);
  if (!clock.sound) return;
  if (getMediaState().callId) { changeClock('CLOCK_SOUND_UNAVAILABLE', c => { const alert = c.alerts.find(item => item.id === alertId); if (alert) alert.soundFailed = true; }); return; }
  void playAudio(`clock-alert:${alertId}`, 'assets/audio/clock-tone.wav', { title: state.settings.language === 'ar' ? 'منبه' : 'Alarm', sessionId: state.sessionId }).then(played => {
    if (!played && state.sessionId === useDevice.getState().sessionId) changeClock('CLOCK_SOUND_UNAVAILABLE', c => { const alert = c.alerts.find(item => item.id === alertId); if (alert) alert.soundFailed = true; });
  });
}
function dueClock(job: ScheduledJob): void {
  const state = useDevice.getState(); const alertId = `due:${job.idempotencyKey}`;
  const alarm = getClockState(state).alarms.find(item => item.id === job.payload.alarmId);
  const timer = getClockState(state).timer;
  if (job.kind === 'time:timer' && (timer.status !== 'running' || timer.id !== job.payload.timerId || timer.generation !== job.payload.generation)) return;
  if (job.kind === 'time:alarm' && (!alarm?.enabled || alarm.revision !== job.payload.revision || alarm.nextAt !== job.dueVirtualAt)) return;
  if (job.kind === 'time:snooze' && (!getClockState(state).alarms.some(item => item.id === job.payload.sourceId && item.revision === job.payload.alarmRevision))) return;
  const kind = job.kind === 'time:timer' ? 'timer' : 'alarm';
  const title = kind === 'timer' ? 'Timer finished' : alarm?.label || String(job.payload.title || 'Alarm');
  const committed = runtimeTransaction({ commandId: alertId, kind: 'CLOCK_DUE', sessionId: job.sessionId, epoch: job.epoch, update(draft) {
    const clock = structuredClone(getClockState(draft));
    if (clock.alerts.some(alert => alert.id === alertId)) return false;
    if (kind === 'timer') clock.timer = { ...clock.timer, status: 'complete', remainingMs: 0, deadline: null };
    if (alarm) clock.alarms = clock.alarms.map(item => item.id === alarm.id ? { ...item, enabled: item.repeat === 'daily', nextAt: item.repeat === 'daily' ? nextAlarmAt(item.time, draft.now, draft.content.system.timezone) : null, lastFiredAt: draft.now } : item);
    clock.alerts = [...clock.alerts.slice(-19), { id: alertId, sourceId: kind === 'timer' ? timer.id : alarm?.id ?? String(job.payload.sourceId), kind, title, at: draft.now, dismissed: false, snoozed: job.kind === 'time:snooze' }];
    draft.appState.clock = { ...draft.appState.clock, runtime: clock };
    const arabic = draft.settings.language === 'ar';
    draft.notifications = [{ id: alertId, appId: 'clock', title: kind === 'timer' ? arabic ? 'انتهى المؤقت' : 'Timer finished' : arabic ? 'منبه' : 'Alarm', body: kind === 'timer' ? arabic ? 'الوقت خلص.' : 'Your timer is complete.' : alarm?.label || alarm?.time || title, createdAt: draft.now }, ...draft.notifications.filter(item => item.id !== alertId)];
  }, events: [{ type: kind === 'timer' ? 'TIMER_DUE' : 'ALARM_DUE', timerId: kind === 'timer' ? timer.id : alarm?.id ?? String(job.payload.sourceId), at: state.now }] });
  if (committed) soundAlert(alertId);
  reconcileTimeJobs();
}
function dueReminder(job: ScheduledJob): void {
  const state = useDevice.getState(); const event = state.content.calendarEvents.find(item => item.id === job.payload.eventId);
  if (!event || event.status === 'cancelled' || event.startsAt !== job.payload.startsAt || event.reminderMinutes !== job.payload.reminderMinutes) return;
  runtimeTransaction({ commandId: `due:${job.idempotencyKey}`, kind: 'CALENDAR_REMINDER', sessionId: job.sessionId, epoch: job.epoch, update(draft) {
    const id = `due:${job.idempotencyKey}`;
    if (draft.notifications.some(item => item.id === id)) return false;
    draft.notifications = [{ id, appId: 'calendar', title: event.title, body: `${localDateTime(event.startsAt, draft.content.system.timezone).replace('T', ' · ')}${event.location ? ` · ${event.location}` : ''}`, createdAt: draft.now, resourceId: event.id }, ...draft.notifications];
  }, event: { type: 'CALENDAR_REMINDER_DUE', payload: { resourceId: event.id } } });
}
/** Called once by the runtime, not by Clock/Calendar components. No independent interval. */
export function initializeTimeServices(): () => void {
  if (initialized) return () => {};
  initialized = true;
  const cleanups = [registerJobHandler('time:timer', dueClock), registerJobHandler('time:alarm', dueClock), registerJobHandler('time:snooze', dueClock), registerJobHandler('time:reminder', dueReminder)];
  const unsubscribe = useDevice.subscribe((state, previous) => {
    if (state.sessionId !== previous.sessionId || state.content.calendarEvents !== previous.content.calendarEvents || state.appState.clock?.runtime !== previous.appState.clock?.runtime) reconcileTimeJobs();
  });
  reconcileTimeJobs(); runDueJobs();
  return () => { initialized = false; unsubscribe(); cleanups.forEach(cleanup => cleanup()); };
}
