import { describe, expect, it, vi } from 'vitest';
import { DeviceCommands } from './commands';
import { DeviceEventBus } from './events';
import { readDeviceState, writeDeviceState } from './persistence';
import { demoContent } from '../content';

describe('device extension seams', () => {
  it('delivers a message and emits typed events independently of UI', () => {
    const bus = new DeviceEventBus();
    const listener = vi.fn();
    bus.subscribe(listener);
    const content = structuredClone(demoContent);
    const commands = new DeviceCommands(content, bus);
    commands.deliverMessage({
      id: 'test-message', conversationId: 'conv-sara', senderId: 'sara',
      text: 'تمام، جاية', createdAt: '2024-05-19T13:00:00.000Z', status: 'delivered',
    });
    expect(content.messages.some((message) => message.id === 'test-message')).toBe(true);
    expect(content.conversations.find((item) => item.id === 'conv-sara')?.messageIds).toContain('test-message');
    bus.emit({ type: 'MESSAGE_READ', conversationId: 'conv-sara', at: '2024-05-19T13:01:00.000Z' });
    expect(listener).toHaveBeenCalledWith(expect.objectContaining({ type: 'MESSAGE_READ' }));
  });

  it('unlocks fictional files and safely rejects unknown IDs', () => {
    const content = structuredClone(demoContent);
    const bus = new DeviceEventBus();
    const listener = vi.fn();
    bus.subscribe(listener);
    const commands = new DeviceCommands(content, bus);
    const locked = content.files.find((file) => file.locked)!;
    expect(commands.unlockFile(locked.id)).toBe(true);
    expect(locked.locked).toBe(false);
    expect(commands.unlockFile('missing')).toBe(false);
    expect(listener).toHaveBeenCalledWith(expect.objectContaining({ type: 'FILE_UNLOCKED', fileId: locked.id }));
  });

  it('persists versioned state and falls back on malformed or outdated data', () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };
    writeDeviceState(storage, { brightness: 0.7 }, 'test-state', new Date('2024-01-01T00:00:00Z'));
    expect(readDeviceState(storage, { brightness: 1 }, 'test-state')).toEqual({ brightness: 0.7 });
    values.set('bad', '{');
    expect(readDeviceState(storage, 'default', 'bad')).toBe('default');
    values.set('old', JSON.stringify({ version: 0, value: 'stale' }));
    expect(readDeviceState(storage, 'default', 'old')).toBe('default');
  });
});
