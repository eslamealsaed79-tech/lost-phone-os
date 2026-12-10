import { validateContentPackage } from '../content';
import type { AppId } from '../content';
import type { RuntimeSnapshot, StorageFeedback } from './runtime-state';
import { validJob } from './scheduler';

export const RUNTIME_KEY = 'qamar-runtime-v2';
export const BACKUP_KEY = RUNTIME_KEY + ':baseline-backup';
export const QUARANTINE_KEY = RUNTIME_KEY + ':quarantine';
export const WRITER_KEY = RUNTIME_KEY + ':writer';
export const SAVE_LIMIT = 3_500_000;
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export function validRuntimeSnapshot(input: unknown): boolean {
  if (!record(input) || input.version !== 2 || !validateContentPackage(input.content, { runtime: true }).valid) return false;
  const v = input as unknown as RuntimeSnapshot;
  if (v.packageId !== v.content.id || !Number.isFinite(Date.parse(v.now)) || !record(v.settings) || !record(v.appState)) return false;
  const s = v.settings;
  if (!['en', 'ar'].includes(s.language) || !['light', 'dark'].includes(s.theme) || typeof s.wallpaper !== 'string' || /^(?:[a-z]+:|\/|\\)/i.test(s.wallpaper) || s.wallpaper.split(/[\\/]/).includes('..')) return false;
  if (s.fictionalPasscode !== undefined && (typeof s.fictionalPasscode !== 'string' || !/^\d{4,8}$/.test(s.fictionalPasscode))) return false;
  if (!['wifi', 'bluetooth', 'airplaneMode', 'doNotDisturb', 'rotationLock', 'flashlight'].every(k => typeof (s as unknown as Record<string, unknown>)[k] === 'boolean')) return false;
  if (![s.volume, s.brightness, s.virtualBattery].every(Number.isFinite) || s.volume < 0 || s.volume > 1 || s.brightness < .25 || s.brightness > 1 || s.virtualBattery < 0 || s.virtualBattery > 100) return false;
  const apps = new Set(v.content.apps.map(a => a.id));
  if (!Array.isArray(v.recent) || new Set(v.recent).size !== v.recent.length || v.recent.some(id => !apps.has(id)) || (v.current !== null && (!apps.has(v.current) || !v.recent.includes(v.current))) || typeof v.locked !== 'boolean') return false;
  if (!Object.entries(v.appState).every(([id, value]) => apps.has(id as AppId) && record(value))) return false;
  if (!Array.isArray(v.notifications) || new Set(v.notifications.map(n => n?.id)).size !== v.notifications.length || v.notifications.some(n => !record(n) || !apps.has(n.appId) || typeof n.id !== 'string' || typeof n.title !== 'string' || typeof n.body !== 'string' || !Number.isFinite(Date.parse(n.createdAt)) || (n.read !== undefined && typeof n.read !== 'boolean') || (n.conversationId !== undefined && !v.content.conversations.some(c => c.id === n.conversationId)))) return false;
  if (input.schemaVersion !== undefined) {
    if (input.schemaVersion !== 3 || ![v.sessionId, v.writerId].every(s => typeof s === 'string' && s.length > 0) || ![v.epoch, v.revision, v.sequence, v.packageVersion, v.journalPruned].every(n => Number.isInteger(n) && n >= 0)) return false;
    if (!Array.isArray(v.jobs) || v.jobs.length > 2000 || v.jobs.some(j => !validJob(j) || j.sessionId !== v.sessionId || j.packageId !== v.packageId || j.epoch !== v.epoch)) return false;
    if (!Array.isArray(v.journal) || v.journal.length > 2000 || v.journal.some((e, i) => !record(e) || typeof e.eventId !== 'string' || typeof e.sessionId !== 'string' || e.packageId !== v.packageId || !Number.isInteger(e.sequence) || e.sequence <= (i ? v.journal[i - 1].sequence : 0) || e.sequence > v.sequence || !Number.isFinite(Date.parse(e.atVirtual)) || typeof e.type !== 'string' || typeof e.causeId !== 'string' || !record(e.payload))) return false;
    if (![v.completedJobKeys, v.committedCommands].every(a => Array.isArray(a) && a.length <= 4000 && a.every(id => typeof id === 'string'))) return false;
    if (v.call !== null && (!record(v.call) || typeof v.call.id !== 'string' || typeof v.call.number !== 'string' || !['incoming','outgoing'].includes(v.call.direction) || !['incoming','dialing','active'].includes(v.call.status) || !Number.isFinite(Date.parse(v.call.requestedAt)) || (v.call.contactId !== undefined && !v.content.contacts.some(c => c.id === v.call!.contactId)))) return false;
  }
  return true;
}
export function readRuntime(fallback: RuntimeSnapshot): RuntimeSnapshot & StorageFeedback {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(RUNTIME_KEY);
    if (!raw) return { ...fallback, storageStatus: 'saved', storageError: '', recoveryRaw: null };
    const input: unknown = JSON.parse(raw);
    if (!validRuntimeSnapshot(input)) throw new Error('This local save is corrupt or uses an unsupported version. Export it or explicitly reset to recover.');
    const old = input as RuntimeSnapshot;
    if (old.schemaVersion !== 3 && !localStorage.getItem(BACKUP_KEY)) localStorage.setItem(BACKUP_KEY, raw);
    const migrated: RuntimeSnapshot = { ...fallback, ...old, schemaVersion: 3, writerId: fallback.writerId };
    // Note grants last for one open session, independently from authored file unlocks.
    if (migrated.appState.notes) migrated.appState.notes.unlocked = [];
    if (migrated.appState.files) migrated.appState.files.unlocked = [];
    const routes: Partial<Record<AppId, string[]>> = { messages: migrated.content.conversations.map(c => c.id), photos: migrated.content.photos.map(p => p.id), notes: migrated.content.notes.map(n => n.id), files: migrated.content.files.map(f => f.id), mail: migrated.content.emails.map(e => e.id) };
    for (const [app, ids] of Object.entries(routes)) {
      const state = migrated.appState[app as AppId];
      if (state?.selected && !ids.includes(String(state.selected))) state.selected = null;
    }
    if (migrated.appState.files?.parent && !migrated.content.files.some(f => f.id === migrated.appState.files!.parent && f.kind === 'folder')) delete migrated.appState.files.parent;
    // No fictional elapsed time accrues while closed. Interrupted calls never resume audio.
    if (migrated.call) {
      const call = migrated.call;
      if (call.contactId && !migrated.content.callHistory.some(c => c.id === call.id)) migrated.content.callHistory.unshift({ id: call.id, contactId: call.contactId, direction: call.status === 'incoming' ? 'missed' : call.direction, startedAt: call.startedAt ?? call.requestedAt, durationSeconds: call.startedAt ? Math.max(0, Math.floor((Date.parse(migrated.now) - Date.parse(call.startedAt)) / 1000)) : 0, outcome: 'interrupted' });
      const causeId = 'interrupt:' + call.id;
      if (!migrated.committedCommands.includes(causeId)) {
        migrated.sequence += 1;
        migrated.journal.push({ eventId: causeId, sessionId: migrated.sessionId, packageId: migrated.packageId, packageVersion: migrated.packageVersion, sequence: migrated.sequence, atVirtual: migrated.now, type: 'CALL_ENDED', payload: { callId: call.id, outcome: 'interrupted' }, causeId });
        if (migrated.journal.length > 2000) { migrated.journal.shift(); migrated.journalPruned += 1; }
        migrated.committedCommands = [...migrated.committedCommands, causeId].slice(-4000);
      }
      migrated.call = null;
      migrated.jobs = migrated.jobs.map(j => /call/i.test(j.kind) ? { ...j, state: 'canceled' } : j);
    }
    migrated.jobs = migrated.jobs.map(j => j.state === 'running' ? { ...j, state: 'queued' } : j);
    return { ...migrated, storageStatus: 'saved', storageError: '', recoveryRaw: null };
  } catch (error) {
    if (raw) { try { localStorage.setItem(QUARANTINE_KEY, raw); } catch { /* preserve in memory for export */ } }
    return { ...fallback, storageStatus: raw ? 'recovery' : 'session-only', storageError: error instanceof Error ? error.message : 'Local storage is unavailable.', recoveryRaw: raw };
  }
}

/** One JSON record is the atomic state+journal commit. No partial journal key. */
export function saveRuntime(snapshot: RuntimeSnapshot): void {
  const raw = JSON.stringify(snapshot);
  if (raw.length > SAVE_LIMIT) throw new Error('The local save exceeds the demo storage budget. Export a backup; this session remains usable.');
  localStorage.setItem(RUNTIME_KEY, raw);
}
