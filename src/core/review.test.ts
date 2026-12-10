import { beforeEach, describe, expect, it, vi } from 'vitest';
import { demoContent } from '../content';
import { enhanceDemoContent } from '../content/phase-1-5-fixture';
import type { AppId, FileEntry } from '../content';
import { lockedFileGate } from './file-access';

const runtimeKey = 'qamar-runtime-v2';
const copy = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

function savedPhone() {
  return {
    version: 2,
    packageId: demoContent.id,
    content: copy(demoContent),
    now: demoContent.system.startedAt,
    settings: { ...demoContent.settings, theme: 'dark', wallpaper: demoContent.appearance.wallpaper },
    current: 'notes' as AppId | null,
    recent: ['notes'] as AppId[],
    locked: false,
    appState: { notes: { selected: demoContent.notes[0].id } },
    notifications: copy(demoContent.notifications),
  };
}

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});

describe('locked file hierarchy', () => {
  const modifiedAt = demoContent.system.startedAt;
  const files: FileEntry[] = [
    { id: 'root', name: 'Private', kind: 'folder', modifiedAt, locked: true },
    { id: 'nested', parentId: 'root', name: 'Diary', kind: 'folder', modifiedAt, locked: true },
    { id: 'page', parentId: 'nested', name: 'April.txt', kind: 'text', modifiedAt, preview: 'An ordinary day.' },
    { id: 'public', name: 'Shopping.txt', kind: 'text', modifiedAt, preview: 'Milk and bread.' },
  ];

  it('gates a search or recent-file target at its outermost locked ancestor', () => {
    expect(lockedFileGate(files, 'page')?.id).toBe('root');
    expect(lockedFileGate(files, 'nested')?.id).toBe('root');
  });

  it('keeps an inner lock effective after the outer folder is unlocked', () => {
    const unlockedRoot = files.map(file => file.id === 'root' ? { ...file, locked: false } : file);
    expect(lockedFileGate(unlockedRoot, 'page')?.id).toBe('nested');
    expect(lockedFileGate(unlockedRoot, 'nested')?.id).toBe('nested');
  });

  it('allows unlocked entries and safely handles a missing entry', () => {
    expect(lockedFileGate(files, 'public')).toBeUndefined();
    expect(lockedFileGate(files, 'missing')).toBeUndefined();
  });
});

describe('runtime persistence regressions', () => {
  it('restores a valid foreground route and edited content', async () => {
    const saved = savedPhone();
    saved.content.notes[0].body = 'A note edited locally.';
    localStorage.setItem(runtimeKey, JSON.stringify(saved));
    const { useDevice } = await import('./device');
    expect(useDevice.getState().current).toBe('notes');
    expect(useDevice.getState().settings.theme).toBe('dark');
    expect(useDevice.getState().content.notes[0].body).toBe('A note edited locally.');
  });

  it.each([
    ['title object', { title: { unexpected: true } }],
    ['invalid timestamp', { createdAt: 'not a timestamp' }],
    ['non-boolean read marker', { read: 'yes' }],
    ['unknown conversation', { conversationId: 'missing-conversation' }],
  ])('rejects a saved notification with %s without exposing a broken phone', async (_name, patch) => {
    const saved = savedPhone();
    Object.assign(saved.notifications[0], patch);
    localStorage.setItem(runtimeKey, JSON.stringify(saved));
    const { useDevice } = await import('./device');
    expect(useDevice.getState().current).toBeNull();
    expect(useDevice.getState().settings.theme).toBe('light');
    expect(useDevice.getState().notifications).toEqual(enhanceDemoContent(demoContent).notifications);
  });

  it('rejects a foreground app absent from recents instead of restoring a blank workspace', async () => {
    const saved = savedPhone();
    saved.recent = [];
    localStorage.setItem(runtimeKey, JSON.stringify(saved));
    const { useDevice } = await import('./device');
    expect(useDevice.getState().current).toBeNull();
    expect(useDevice.getState().recent).toEqual([]);
    expect(useDevice.getState().content.id).toBe(demoContent.id);
  });

  it('restores a locally sent message later than the original package clock', async () => {
    const saved = savedPhone();
    const conversation = saved.content.conversations[0];
    const later = new Date(Date.parse(saved.now) + 3_600_000).toISOString();
    saved.now = later;
    saved.content.messages.push({
      id: 'local-message-after-seed', conversationId: conversation.id,
      senderId: saved.content.owner.id, text: 'قهوة بعد المحاضرة؟', createdAt: later, status: 'read',
    });
    conversation.messageIds.push('local-message-after-seed');
    localStorage.setItem(runtimeKey, JSON.stringify(saved));
    const { useDevice } = await import('./device');
    expect(useDevice.getState().now).toBe(later);
    expect(useDevice.getState().current).toBe('notes');
    expect(useDevice.getState().content.messages.find(message => message.id === 'local-message-after-seed')?.text).toBe('قهوة بعد المحاضرة؟');
  });
});
