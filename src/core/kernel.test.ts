import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoContent } from '../content';
import type { RuntimeSnapshot } from './runtime-state';

const key = 'qamar-runtime-v2';
async function fresh(raw?: string) {
  localStorage.clear();
  if (raw !== undefined) localStorage.setItem(key, raw);
  vi.resetModules();
  return import('./device');
}
beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe('transaction journal and command compatibility (AC-004..014)', () => {
  it('commits duplicate command IDs once and persists before notifying subscribers', async () => {
    const { useDevice, runtimeTransaction } = await fresh();
    const seen: number[] = [];
    const unsubscribe = useDevice.subscribe(s => {
      seen.push(JSON.parse(localStorage.getItem(key)!).revision);
      expect(JSON.parse(localStorage.getItem(key)!).revision).toBe(s.revision);
    });
    const action = { commandId: 'same-command', kind: 'TEST', update(d: RuntimeSnapshot) { d.settings.volume = .2; } };
    expect(runtimeTransaction(action)).toBe(true);
    expect(runtimeTransaction(action)).toBe(true);
    expect(useDevice.getState().settings.volume).toBe(.2);
    expect(useDevice.getState().journal.filter(e => e.causeId === action.commandId)).toHaveLength(1);
    expect(seen).toHaveLength(1);
    unsubscribe();
  });
  it('queues reentrant subscriber commands after the full first commit', async () => {
    const { useDevice, runtimeTransaction } = await fresh();
    const { deviceEvents } = await import('./events');
    const order: string[] = [];
    const offStore = useDevice.subscribe(s => {
      if (s.journal.at(-1)?.causeId !== 'outer') return;
      order.push('subscriber');
      runtimeTransaction({ commandId: 'inner', kind: 'INNER', update(d) { d.settings.volume = .4; }, events: [{ type: 'RUNTIME_ACTION', action: 'inner', at: s.now }] });
      expect(useDevice.getState().settings.volume).toBe(.3);
    });
    const offEvent = deviceEvents.subscribe(e => { if (e.type === 'RUNTIME_ACTION') order.push(e.action); });
    runtimeTransaction({ commandId: 'outer', kind: 'OUTER', update(d) { d.settings.volume = .3; }, events: [{ type: 'RUNTIME_ACTION', action: 'outer', at: useDevice.getState().now }] });
    expect(order).toEqual(['subscriber', 'outer', 'inner']);
    expect(useDevice.getState().settings.volume).toBe(.4);
    expect(useDevice.getState().journal.map(e => e.causeId)).toEqual(['outer', 'inner']);
    offStore(); offEvent();
  });
  it('rejects malformed senders, invalid file trees and unsafe asset mutation atomically', async () => {
    const { useDevice } = await fresh();
    const { deviceCommands } = await import('./runtime-commands');
    const s = useDevice.getState();
    expect(deviceCommands.deliverMessage({ id: 'bad', conversationId: 'conv-sara', senderId: 'omar', text: 'not a member', createdAt: s.now, status: 'delivered' })).toBe(false);
    expect(deviceCommands.addFile({ id: 'bad-parent', parentId: 'absent', name: 'x', kind: 'text', modifiedAt: s.now })).toBe(false);
    expect(s.mutateContent(d => { d.files[0].parentId = d.files[0].id; })).toBe(false);
    expect(s.mutateContent(d => { d.photos[0].src = 'https://example.com/private.jpg'; })).toBe(false);
    expect(useDevice.getState().revision).toBe(0);
    expect(useDevice.getState().content).toEqual(s.content);
  });
  it('receipt never marks unseen messages read and repeated app opening emits once', async () => {
    const { useDevice } = await fresh();
    const { deviceCommands } = await import('./runtime-commands');
    useDevice.getState().openApp('messages');
    useDevice.getState().setAppValue('messages', 'selected', 'conv-sara');
    useDevice.getState().openApp('messages');
    const s = useDevice.getState();
    expect(deviceCommands.deliverMessage({ id: 'unseen', conversationId: 'conv-sara', senderId: 'sara', text: 'below the viewport', createdAt: s.now, status: 'read' })).toBe(true);
    expect(useDevice.getState().content.messages.find(m => m.id === 'unseen')?.status).toBe('delivered');
    expect(useDevice.getState().journal.filter(e => e.type === 'APP_OPENED')).toHaveLength(1);
    expect(useDevice.getState().journal.some(e => e.type === 'MESSAGE_READ')).toBe(false);
  });
  it('retains stable event identities through reload and strips secret/free text payloads', async () => {
    let runtime = await fresh();
    runtime.runtimeTransaction({ commandId: 'journal-event', kind: 'EVENT', event: { type: 'CUSTOM', payload: { resourceId: 'note-8', text: 'secret text', code: '0426', body: 'hidden' } } });
    const entry = runtime.useDevice.getState().journal[0];
    expect(entry.payload).toEqual({ resourceId: 'note-8' });
    vi.resetModules(); runtime = await import('./device');
    expect(runtime.useDevice.getState().journal[0]).toEqual(entry);
    expect(runtime.useDevice.getState().sequence).toBe(entry.sequence);
  });
  it('rejects protected or background view events even if an old click handler emits them', async () => {
    const r = await fresh(); const { deviceEvents } = await import('./events');
    const observed = vi.fn(); const off = deviceEvents.subscribe(observed);
    r.useDevice.getState().openApp('notes'); r.useDevice.getState().setAppValue('notes', 'selected', 'note-8');
    deviceEvents.emit({ type: 'NOTE_OPENED', noteId: 'note-8', at: r.useDevice.getState().now });
    expect(observed).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'NOTE_OPENED' }));
    r.useDevice.getState().openApp('files');
    deviceEvents.emit({ type: 'FILE_OPENED', fileId: 'file-journal-page', at: r.useDevice.getState().now });
    expect(observed).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'FILE_OPENED' }));
    r.useDevice.getState().lock();
    deviceEvents.emit({ type: 'PHOTO_VIEWED', photoId: demoContent.photos[0].id, at: r.useDevice.getState().now });
    expect(observed).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'PHOTO_VIEWED' })); off();
  });
});

describe('deterministic lifecycle-safe jobs (AC-008..012)', () => {
  it('orders same-time jobs, cancels correctly and never repeats on backwards time', async () => {
    const r = await fresh(); const seen: number[] = [];
    r.registerJobHandler('TEST', job => { seen.push(Number(job.payload.n)); });
    const due = new Date(Date.parse(r.useDevice.getState().now) + 1000).toISOString();
    const first = r.scheduleJob({ kind: 'TEST', dueVirtualAt: due, payload: { n: 1 }, idempotencyKey: 'first' });
    expect(r.scheduleJob({ kind: 'TEST', dueVirtualAt: due, payload: { n: 99 }, idempotencyKey: 'first' })).toBe(first);
    r.scheduleJob({ kind: 'TEST', dueVirtualAt: due, payload: { n: 2 } });
    const third = r.scheduleJob({ kind: 'TEST', dueVirtualAt: due, payload: { n: 3 } })!; r.cancelJob(third);
    r.advanceVirtualTime(due);
    expect(seen).toEqual([1, 2]);
    r.advanceVirtualTime(demoContent.system.startedAt); r.advanceVirtualTime(due);
    expect(seen).toEqual([1, 2]);
    expect(r.useDevice.getState().completedJobKeys).toContain('first');
  });
  it('invalidates prior jobs and stale producers on reset and overlapping package IDs', async () => {
    const r = await fresh(); const seen = vi.fn(); r.registerJobHandler('TEST', seen);
    const old = r.useDevice.getState(); const due = new Date(Date.parse(old.now) + 1000).toISOString();
    r.scheduleJob({ kind: 'TEST', dueVirtualAt: due }); old.reset(); r.advanceVirtualTime(due);
    expect(seen).not.toHaveBeenCalled();
    expect(r.scheduleJob({ kind: 'TEST', dueVirtualAt: due, sessionId: old.sessionId, epoch: old.epoch })).toBeNull();
    r.scheduleJob({ kind: 'TEST', dueVirtualAt: due });
    const next = structuredClone(demoContent); next.id = 'other-package'; r.useDevice.getState().loadPackage(next); r.advanceVirtualTime(due);
    expect(seen).not.toHaveBeenCalled();
    expect(r.useDevice.getState().sessionId).not.toBe(old.sessionId);
  });
  it('restores pending and interrupted running jobs once under the saved clock', async () => {
    let r = await fresh(); const due = new Date(Date.parse(r.useDevice.getState().now) + 1000).toISOString();
    r.scheduleJob({ kind: 'RESTORE', dueVirtualAt: due, payload: { n: 1 }, idempotencyKey: 'restored' });
    vi.resetModules(); r = await import('./device'); const seen = vi.fn(); r.registerJobHandler('RESTORE', seen);
    expect(r.useDevice.getState().now).toBe(demoContent.system.startedAt);
    r.advanceVirtualTime(due); r.runDueJobs(); expect(seen).toHaveBeenCalledTimes(1);
    vi.resetModules(); r = await import('./device'); r.registerJobHandler('RESTORE', seen); r.runDueJobs();
    expect(seen).toHaveBeenCalledTimes(1);
  });
  it('reconciles elapsed monotonic time after throttling and checkpoints pagehide', async () => {
    const r = await fresh(); let monotonic = 100;
    vi.spyOn(performance, 'now').mockImplementation(() => monotonic);
    const initial = Date.parse(r.useDevice.getState().now); const seen = vi.fn(); r.registerJobHandler('BACKGROUND', seen);
    r.scheduleJob({ kind: 'BACKGROUND', dueVirtualAt: new Date(initial + 60_000).toISOString() });
    const stop = r.startRuntimeClock(); monotonic += 65_000;
    // No interval callbacks occurred while the browser was throttled.
    window.dispatchEvent(new Event('pagehide'));
    expect(Date.parse(r.useDevice.getState().now)).toBe(initial + 65_000);
    expect(seen).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem(key)!).now).toBe(r.useDevice.getState().now);
    stop();
  });
});

describe('migration, recovery, quota and concurrent tabs (AC-015..021)', () => {
  it('migrates a valid baseline v2 save without losing settings, routes or edits', async () => {
    const saved = { version: 2, packageId: demoContent.id, content: structuredClone(demoContent), now: demoContent.system.startedAt, settings: { ...demoContent.settings, theme: 'dark', wallpaper: demoContent.appearance.wallpaper }, current: 'notes', recent: ['notes'], locked: false, appState: { notes: { selected: 'note-1', query: 'memo' } }, notifications: structuredClone(demoContent.notifications) };
    saved.content.notes[0].body = 'My local edit'; const raw = JSON.stringify(saved);
    const r = await fresh(raw); const s = r.useDevice.getState();
    expect(s.schemaVersion).toBe(3); expect(s.version).toBe(2); expect(s.settings.theme).toBe('dark');
    expect(s.content.notes[0].body).toBe('My local edit'); expect(s.appState.notes?.query).toBe('memo');
    expect(localStorage.getItem(key + ':baseline-backup')).toBe(raw);
  });
  it.each(['{corrupt', JSON.stringify({ version: 99 })])('quarantines invalid snapshots without overwriting %s', async raw => {
    const r = await fresh(raw); expect(r.useDevice.getState().storageStatus).toBe('recovery');
    expect(r.useDevice.getState().recoveryRaw).toBe(raw); expect(localStorage.getItem(key + ':quarantine')).toBe(raw);
    r.useDevice.getState().openApp('notes'); expect(localStorage.getItem(key)).toBe(raw);
    localStorage.setItem('unrelated-origin-data', 'keep'); r.recoverSave('reset');
    expect(r.useDevice.getState().storageStatus).toBe('saved'); expect(localStorage.getItem('unrelated-origin-data')).toBe('keep');
  });
  it('keeps a session usable and reports quota failure truthfully', async () => {
    const r = await fresh(); const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('Quota denied', 'QuotaExceededError'); });
    r.useDevice.getState().setSetting('volume', .1);
    expect(r.useDevice.getState().settings.volume).toBe(.1); expect(r.useDevice.getState().storageStatus).toBe('session-only');
    expect(r.useDevice.getState().storageError).toContain('Quota');
    spy.mockRestore(); expect(r.retryPersistence()).toBe(true); expect(r.useDevice.getState().storageStatus).toBe('saved');
  });
  it('preserves the last atomic state+journal record on a failed write', async () => {
    const r = await fresh(); r.useDevice.getState().setSetting('volume', .3); const saved = localStorage.getItem(key);
    const original = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, storageKey: string, value: string) {
      if (storageKey === key) throw new DOMException('Write denied', 'QuotaExceededError');
      return original.call(this, storageKey, value);
    });
    r.useDevice.getState().setSetting('volume', .8);
    expect(localStorage.getItem(key)).toBe(saved);
    expect(r.useDevice.getState().settings.volume).toBe(.8);
    expect(r.useDevice.getState().storageStatus).toBe('session-only');
    expect(r.useDevice.getState().journal.length).toBe(JSON.parse(saved!).journal.length + 1);
  });
  it('detects a second writer and refuses to overwrite it', async () => {
    const r = await fresh(); r.useDevice.getState().setSetting('volume', .2);
    const foreign = { ...JSON.parse(localStorage.getItem(key)!), writerId: 'other-tab', revision: 8 };
    localStorage.setItem(key, JSON.stringify(foreign));
    window.dispatchEvent(new StorageEvent('storage', { key, newValue: JSON.stringify(foreign) }));
    r.useDevice.getState().setSetting('volume', .9);
    expect(r.useDevice.getState().storageStatus).toBe('conflict'); expect(r.useDevice.getState().settings.volume).toBe(.2);
    expect(JSON.parse(localStorage.getItem(key)!).writerId).toBe('other-tab');
  });
  it('round-trips validated exports and rejects malformed or executable content', async () => {
    const r = await fresh(); r.useDevice.getState().setSetting('theme', 'dark');
    r.useDevice.getState().mutateContent(d => { d.notes[0].body = 'Saved revision'; });
    const exported = r.exportSave(); r.useDevice.getState().reset(); expect(r.importSave(exported)).toBe(true);
    expect(r.useDevice.getState().settings.theme).toBe('dark'); expect(r.useDevice.getState().content.notes[0].body).toBe('Saved revision');
    const bad = JSON.parse(exported); bad.snapshot.content.photos[0].src = 'javascript:alert(1)';
    expect(r.importSave(JSON.stringify(bad))).toBe(false); expect(r.importSave('{')).toBe(false);
    expect(r.importSave('{"__proto__":{"x":true}}')).toBe(false);
  });
  it('ends calls on reload once and measures duration from virtual call start', async () => {
    let r = await fresh(); r.useDevice.getState().startCall('sara'); const callId = r.useDevice.getState().call!.id;
    r.useDevice.getState().answerCall(); r.advanceVirtualTime(new Date(Date.parse(r.useDevice.getState().now) + 4500).toISOString());
    r.useDevice.getState().startCall('mama'); expect(r.useDevice.getState().call!.id).toBe(callId);
    vi.resetModules(); r = await import('./device');
    expect(r.useDevice.getState().call).toBeNull();
    const history = r.useDevice.getState().content.callHistory.filter(c => c.id === callId);
    expect(history).toHaveLength(1); expect(history[0].outcome).toBe('interrupted'); expect(history[0].durationSeconds).toBe(4);
  });
});
