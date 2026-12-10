import { beforeEach, describe, expect, it, vi } from 'vitest';
import { demoContent } from '../content';
import { useDevice, RUNTIME_KEY } from './device';
import { deviceCommands } from './runtime-commands';
import { deviceEvents } from './events';
import { sanitizeAppValue } from './hooks';
import { calculate } from './calculator';

beforeEach(() => { useDevice.getState().reset(); });

describe('live device runtime', () => {
  it('preserves routes when returning home, switching apps, and locking', () => {
    const runtime = useDevice.getState();
    runtime.openApp('messages'); runtime.setAppValue('messages', 'selected', 'conv-sara');
    runtime.home(); runtime.openApp('notes'); runtime.openApp('messages'); runtime.lock();
    expect(useDevice.getState().locked).toBe(true);
    expect(runtime.unlock('9999')).toBe(false);
    expect(useDevice.getState().locked).toBe(true);
    expect(runtime.unlock(demoContent.settings.fictionalPasscode!)).toBe(true);
    expect(useDevice.getState().current).toBe('messages');
    expect(useDevice.getState().appState.messages?.selected).toBe('conv-sara');
    expect(useDevice.getState().recent.slice(0, 2)).toEqual(['messages', 'notes']);
  });

  it('delivers local messages to UI state, rejects duplicates, and opens notifications at their conversation', () => {
    const state = useDevice.getState();
    const count = state.content.messages.length;
    const notification = { id: 'runtime-notification', appId: 'messages' as const, title: 'Sara', body: 'قهوة؟', createdAt: state.now, conversationId: 'conv-sara' };
    const message = { id: 'runtime-message', conversationId: 'conv-sara', senderId: 'sara', text: 'قهوة؟', createdAt: state.now, status: 'delivered' as const };
    expect(deviceCommands.deliverMessage(message, notification)).toBe(true);
    expect(deviceCommands.deliverMessage(message, notification)).toBe(false);
    expect(useDevice.getState().content.messages.length).toBe(count + 1);
    expect(useDevice.getState().content.conversations.find(item => item.id === 'conv-sara')?.messageIds).toContain(message.id);
    const listener = vi.fn(); const unsubscribe = deviceEvents.subscribe(listener);
    useDevice.getState().openNotification(notification.id);
    expect(useDevice.getState().current).toBe('messages');
    expect(useDevice.getState().appState.messages?.selected).toBe('conv-sara');
    expect(useDevice.getState().notifications.find(item => item.id === notification.id)?.read).toBe(true);
    expect(listener).toHaveBeenCalledWith(expect.objectContaining({ type: 'NOTIFICATION_OPENED', notificationId: notification.id, at: state.now }));
    unsubscribe();
  });

  it('keeps notification history while Focus suppresses banners and locked devices prevent deep links', () => {
    const s = useDevice.getState(); s.setSetting('doNotDisturb', true);
    s.notify({ id: 'focus-test', appId: 'mail', title: 'Mail', body: 'Local test', createdAt: s.now });
    expect(useDevice.getState().banner).toBeNull();
    expect(useDevice.getState().notifications.some(item => item.id === 'focus-test')).toBe(true);
    s.lock(); s.openNotification('focus-test');
    expect(useDevice.getState().current).toBeNull();
    s.unlock(demoContent.settings.fictionalPasscode!); s.openNotification('focus-test');
    expect(useDevice.getState().current).toBe('mail');
    s.dismissNotification('focus-test');
    expect(useDevice.getState().notifications.some(item => item.id === 'focus-test')).toBe(false);
  });

  it('applies simulated connectivity and uses virtual timestamps in setting events', () => {
    const listener = vi.fn(); const unsubscribe = deviceEvents.subscribe(listener);
    deviceCommands.updateVirtualTime('2030-04-20T12:00:00Z');
    useDevice.getState().setSetting('airplaneMode', true);
    expect(useDevice.getState().settings.wifi).toBe(false);
    expect(useDevice.getState().settings.bluetooth).toBe(false);
    expect(listener).toHaveBeenCalledWith({ type: 'SETTING_CHANGED', key: 'airplaneMode', value: true, at: '2030-04-20T12:00:00.000Z' });
    deviceCommands.updateVirtualTime('invalid');
    expect(useDevice.getState().now).toBe('2030-04-20T12:00:00.000Z');
    unsubscribe();
  });

  it('exposes live file/event/availability changes without changing the original package', () => {
    const s = useDevice.getState();
    const original = demoContent.files.find(item => item.id === 'file-locked')!.locked;
    expect(deviceCommands.unlockContent('file-locked')).toBe(true);
    expect(useDevice.getState().content.files.find(item => item.id === 'file-locked')?.locked).toBe(false);
    expect(demoContent.files.find(item => item.id === 'file-locked')?.locked).toBe(original);
    deviceCommands.addFile({ id: 'new-file', name: 'todo.txt', kind: 'text', preview: 'Tea and bread', modifiedAt: s.now });
    deviceCommands.addFile({ id: 'new-file', name: 'duplicate.txt', kind: 'text', modifiedAt: s.now });
    expect(useDevice.getState().content.files.filter(item => item.id === 'new-file')).toHaveLength(1);
    deviceCommands.addCalendarEvent({ id: 'new-event', title: 'Lunch', startsAt: s.now, endsAt: new Date(Date.parse(s.now) + 3_600_000).toISOString(), calendar: 'personal', color: '#397bdf' });
    expect(useDevice.getState().content.calendarEvents.some(item => item.id === 'new-event')).toBe(true);
    deviceCommands.updateContactAvailability('sara', false);
    expect(useDevice.getState().content.contacts.find(item => item.id === 'sara')?.online).toBe(false);
  });

  it('replaces the fictional package and resets local interactions through the public boundary', () => {
    const next = structuredClone(demoContent); next.id = 'another-phone'; next.owner.displayName = 'Amina';
    next.system.startedAt = '2032-01-01T10:30:00Z'; next.settings.fictionalPasscode = '1234';
    useDevice.getState().setAppValue('notes', 'query', 'old phone');
    deviceCommands.loadPackage(next);
    expect(useDevice.getState().content.owner.displayName).toBe('Amina');
    expect(useDevice.getState().now).toBe(next.system.startedAt);
    expect(useDevice.getState().appState).toEqual({});
    useDevice.getState().lock();
    expect(useDevice.getState().unlock('0426')).toBe(false);
    expect(useDevice.getState().unlock('1234')).toBe(true);
    const invalid = structuredClone(next); invalid.messages[0].senderId = 'unknown';
    expect(() => deviceCommands.loadPackage(invalid)).toThrow();
    expect(useDevice.getState().content.owner.displayName).toBe('Amina');
    useDevice.getState().reset();
    const persisted = JSON.parse(localStorage.getItem(RUNTIME_KEY)!);
    expect(persisted.version).toBe(2);
    expect(persisted.content.owner.displayName).toBe(demoContent.owner.displayName);
  });

  it('answers and declines local calls through typed events', () => {
    const listener = vi.fn(); const unsubscribe = deviceEvents.subscribe(listener);
    deviceCommands.initiateIncomingCall('sara');
    const callId = useDevice.getState().call!.id;
    expect(useDevice.getState().call?.status).toBe('incoming');
    useDevice.getState().answerCall();
    expect(useDevice.getState().call?.status).toBe('active');
    expect(listener).toHaveBeenCalledWith(expect.objectContaining({ type: 'CALL_ANSWERED', callId }));
    useDevice.getState().endCall();
    deviceCommands.initiateIncomingCall('mama');
    const declinedId = useDevice.getState().call!.id;
    useDevice.getState().endCall();
    expect(useDevice.getState().call).toBeNull();
    expect(listener).toHaveBeenCalledWith(expect.objectContaining({ type: 'CALL_DECLINED', callId: declinedId }));
    expect(useDevice.getState().content.callHistory.some(item => item.id === declinedId && item.direction === 'missed')).toBe(true);
    unsubscribe();
  });
});

describe('malformed saved app state', () => {
  it('restores meaningful state across module reload and rejects a malformed persisted device', async () => {
    useDevice.getState().openApp('notes');
    useDevice.getState().setSetting('theme', 'dark');
    useDevice.getState().mutateContent(draft => { draft.notes[0].body = 'A local edit that survives reload'; });
    vi.resetModules();
    const reloaded = await import('./device');
    expect(reloaded.useDevice.getState().current).toBe('notes');
    expect(reloaded.useDevice.getState().settings.theme).toBe('dark');
    expect(reloaded.useDevice.getState().content.notes[0].body).toBe('A local edit that survives reload');
    localStorage.setItem(RUNTIME_KEY, JSON.stringify({ version: 2, packageId: demoContent.id, content: null }));
    vi.resetModules();
    const recovered = await import('./device');
    expect(recovered.useDevice.getState().content.id).toBe(demoContent.id);
    expect(recovered.useDevice.getState().current).toBeNull();
    recovered.useDevice.getState().reset();
  });

  it('rejects scalar type confusion, corrupt nested records, and unusable browser history', () => {
    expect(sanitizeAppValue('messages', 'query', { unexpected: true }, '')).toBe('');
    expect(sanitizeAppValue('clock', 'timer', { remaining: '10', total: 10, running: true, complete: false }, { remaining: 60, total: 60, running: false, complete: false }).remaining).toBe(60);
    const tabs = [{ id: 'start', history: [''], position: 0 }];
    expect(sanitizeAppValue('browser', 'tabs', [{ id: 'bad', history: [], position: 3 }], tabs)).toBe(tabs);
    expect(sanitizeAppValue('browser', 'tabs', [], tabs)).toBe(tabs);
    expect(sanitizeAppValue('notes', 'unlocked', [{ private: true }], [])).toEqual([]);
    expect(sanitizeAppValue('calendar', 'month', 'not-a-month', '2025-04')).toBe('2025-04');
  });

  it('preserves nullable routes, valid drafts, nested arrays, and functional state shapes', () => {
    expect(sanitizeAppValue<string | null>('messages', 'selected', 'conv-sara', null)).toBe('conv-sara');
    expect(sanitizeAppValue<string | undefined>('files', 'parent', 'root-docs', undefined)).toBe('root-docs');
    const draft = { to: 'friend@example.com', subject: 'Lunch', body: 'At 2?' };
    expect(sanitizeAppValue('mail', 'compose', draft, null)).toEqual(draft);
    expect(sanitizeAppValue('mail', 'compose', { to: 'friend@example.com' }, null)).toBeNull();
    const tabs = [{ id: 'x', history: ['', 'page-coffee'], position: 1 }];
    expect(sanitizeAppValue('browser', 'tabs', tabs, [{ id: 'start', history: [''], position: 0 }])).toEqual(tabs);
  });
});

describe('calculator user operations', () => {
  it.each([['7−2−1', '4'], ['6÷3×2', '4'], ['0.1+0.2', '0.3'], ['50%×80', '40'], ['(2+3)×4', '20'], ['−5+2', '-3']])('calculates %s with precedence and native symbols', (input, answer) => expect(calculate(input)).toBe(answer));
  it.each(['1÷0', '2..3', '2+*3', 'globalThis', ''])('rejects invalid operation %s', input => expect(calculate(input)).toBe('Error'));
});
