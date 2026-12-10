import { describe, expect, it } from 'vitest';
import { demoCommunicationProvider as provider, normalizeSearch } from './communications';

const context = { sessionId: 'session', threadId: 'conv-sara', messageId: 'out-1', contactId: 'sara', text: 'صَبَاح الخير', online: true, usedIntents: [] };
describe('deterministic fictional provider', () => {
  it('produces distinct delivery states before an irregular two-message burst', () => {
    const result = provider.onMessageSent(context);
    expect(result.consumedIntent).toBe('conv-sara:greeting');
    expect(result.intents.map(i => i.delayMs)).toEqual([280, 1180, 3000, 4200, 9700]);
    expect(result.intents.filter(i => i.kind === 'reply').map(i => i.senderId)).toEqual(['sara', 'sara']);
    expect(provider.onMessageSent(context)).toEqual(result);
  });
  it('queues offline, ignores unknown free text and never repeats an intent', () => {
    expect(provider.onMessageSent({ ...context, online: false }).intents).toEqual([]);
    expect(provider.onMessageSent({ ...context, text: 'arbitrary text about weather' }).intents.every(i => i.kind === 'status')).toBe(true);
    expect(provider.onMessageSent({ ...context, usedIntents: ['conv-sara:greeting'] }).intents.filter(i => i.kind === 'reply')).toHaveLength(0);
    expect(provider.onMessageSent({ ...context, contactId: 'omar' }).intents.some(i => i.status === 'read')).toBe(false);
  });
  it('keeps character intents and outcomes independent', () => {
    expect(provider.onMessageSent({ ...context, contactId: 'kareem', text: 'Updated footer sent' }).intents.at(-1)?.text).toMatch(/Thanks/);
    expect(provider.onCallRequested({ contactId: 'sara', incoming: false, attempt: 1 }).ringMs).toBe(6300);
    expect(provider.onCallRequested({ contactId: 'mama', incoming: false, attempt: 1 }).outcome).toBe('no_answer');
    expect(provider.onCallRequested({ contactId: 'omar', incoming: false, attempt: 1 }).outcome).toBe('busy');
    expect(provider.onCallRequested({ contactId: 'omar', incoming: false, attempt: 2 }).outcome).toBe('voicemail');
    expect(provider.onCallRequested({ contactId: 'unknown', incoming: false, attempt: 1 }).audioId).toBeUndefined();
  });
  it('normalizes search without changing display text or matching hi within words', () => {
    expect(normalizeSearch('إِزَّيـك')).toBe('ازيك');
    expect(provider.onMessageSent({ ...context, text: 'this thing' }).consumedIntent).toBeUndefined();
  });
});
