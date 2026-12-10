import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Message } from '../content';
import { demoContent } from '../content';

async function setup() {
  localStorage.clear(); vi.resetModules();
  const runtime = await import('./device'); const communications = await import('./communications-runtime');
  communications.initializeCommunications();
  const initial = Date.parse(runtime.useDevice.getState().now);
  const advance = (elapsed: number) => runtime.advanceVirtualTime(new Date(initial + elapsed).toISOString());
  const outgoing = (id: string, text = 'صباح الخير'): Message => ({ id, text, conversationId: 'conv-sara', senderId: 'maya', status: 'queued', createdAt: runtime.useDevice.getState().now });
  return { ...runtime, ...communications, advance, outgoing };
}
beforeEach(() => { vi.restoreAllMocks(); });
afterEach(() => { vi.restoreAllMocks(); });

describe('committed send and deterministic delivery integration', () => {
  it('commits a Midan DM once with an independent channel event', async () => {
    const r = await setup();
    const thread = r.useDevice.getState().content.conversations.find(c => c.channel === 'midan')!;
    const message = { ...r.outgoing('midan-once', 'Thanks'), conversationId: thread.id };
    expect(r.sendMessage(message)).toBe(true);
    expect(r.sendMessage(message)).toBe(true);
    const state = r.useDevice.getState();
    expect(state.content.messages.filter(m => m.id === message.id)).toHaveLength(1);
    expect(state.journal.filter(e => e.type === 'DM_SENT' && e.payload.resourceId === message.id)).toHaveLength(1);
    expect(state.content.conversations.find(c => c.id === 'conv-sara')!.messageIds).not.toContain(message.id);
  });
  it('progresses queued/sent/delivered/read and delivers Sara in two natural bursts once', async () => {
    const r = await setup(); expect(r.sendMessage(r.outgoing('hello-1'))).toBe(true);
    const status = () => r.useDevice.getState().content.messages.find(m => m.id === 'hello-1')!.status;
    expect(status()).toBe('queued'); r.advance(280); expect(status()).toBe('sent');
    r.advance(1180); expect(status()).toBe('delivered'); r.advance(3000); expect(status()).toBe('read');
    r.advance(4200); expect(r.useDevice.getState().content.messages.filter(m => m.id.startsWith('reply:'))).toHaveLength(1);
    r.advance(9700); expect(r.useDevice.getState().content.messages.filter(m => m.id.startsWith('reply:'))).toHaveLength(2);
    r.sendMessage(r.outgoing('hello-2')); r.advance(30_000);
    expect(r.useDevice.getState().content.messages.filter(m => m.id.startsWith('reply:'))).toHaveLength(2);
    expect(r.useDevice.getState().journal.filter(e => e.type === 'MESSAGE_SENT')).toHaveLength(2);
  });
  it('does not plan a response for altered text passed with an already committed send ID', async () => {
    const r = await setup(); r.sendMessage(r.outgoing('same-id', 'unmatched 891723'));
    const jobs = r.useDevice.getState().jobs.length;
    r.sendMessage(r.outgoing('same-id', 'صباح الخير')); r.advance(20_000);
    expect(r.useDevice.getState().content.messages.filter(m => m.id === 'same-id')).toHaveLength(1);
    expect(r.useDevice.getState().content.messages.find(m => m.id === 'same-id')!.text).toBe('unmatched 891723');
    expect(r.useDevice.getState().jobs.length).toBe(jobs);
    expect(r.useDevice.getState().content.messages.filter(m => m.id.startsWith('reply:'))).toHaveLength(0);
  });
  it('never schedules responses for a rejected reentrant mutation', async () => {
    const r = await setup(); const { deviceEvents } = await import('./events');
    const off = deviceEvents.subscribe(e => {
      if (e.type !== 'MESSAGE_SENT' || e.messageId !== 'outer') return;
      r.sendMessage({ ...r.outgoing('rejected', 'صباح الخير'), attachments: [{ id: 'unsafe', kind: 'image', name: 'remote', src: 'https://example.com/x.jpg' }] });
    });
    r.sendMessage(r.outgoing('outer', 'no match 918273')); off(); r.advance(20_000);
    expect(r.useDevice.getState().content.messages.some(m => m.id === 'rejected')).toBe(false);
    expect(r.useDevice.getState().jobs.some(j => j.payload.messageId === 'rejected')).toBe(false);
    expect(r.useDevice.getState().content.messages.filter(m => m.id.startsWith('reply:'))).toHaveLength(0);
  });
  it('queues while airplane mode is active and dispatches once after reconnection', async () => {
    const r = await setup(); r.useDevice.getState().setSetting('airplaneMode', true);
    r.sendMessage(r.outgoing('offline-send')); r.advance(20_000);
    expect(r.useDevice.getState().content.messages.find(m => m.id === 'offline-send')!.status).toBe('queued');
    r.useDevice.getState().setSetting('airplaneMode', false); r.useDevice.getState().setSetting('wifi', true); r.advance(40_000);
    expect(r.useDevice.getState().content.messages.find(m => m.id === 'offline-send')!.status).toBe('read');
    expect(r.useDevice.getState().content.messages.filter(m => m.id.startsWith('reply:'))).toHaveLength(2);
    expect(r.useDevice.getState().journal.filter(e => e.type === 'MESSAGE_SENT')).toHaveLength(1);
  });
  it('preserves delivery and reply intents through disconnection after dispatch', async () => {
    const r = await setup(); r.sendMessage(r.outgoing('midflight')); r.advance(280);
    r.useDevice.getState().setSetting('wifi', false); r.advance(20_000);
    expect(r.useDevice.getState().content.messages.find(m => m.id === 'midflight')!.status).toBe('sent');
    expect(r.useDevice.getState().content.messages.filter(m => m.id.startsWith('reply:'))).toHaveLength(0);
    r.useDevice.getState().setSetting('wifi', true); r.advance(40_000);
    expect(r.useDevice.getState().content.messages.find(m => m.id === 'midflight')!.status).toBe('read');
    expect(r.useDevice.getState().content.messages.filter(m => m.id.startsWith('reply:'))).toHaveLength(2);
  });
  it('cancels replies on reset and overlapping package IDs, while restoring pending jobs on reload', async () => {
    let r = await setup(); r.sendMessage(r.outgoing('old-send')); r.useDevice.getState().reset(); r.advance(20_000);
    expect(r.useDevice.getState().content.messages.some(m => m.id.startsWith('reply:'))).toBe(false);
    r.sendMessage(r.outgoing('package-send')); const next = structuredClone(demoContent); next.id = 'other-phone';
    r.useDevice.getState().loadPackage(next); r.advance(40_000);
    expect(r.useDevice.getState().content.messages.some(m => m.id.startsWith('reply:'))).toBe(false);
    r.useDevice.getState().reset(); r.sendMessage(r.outgoing('resume-send'));
    vi.resetModules(); const runtime = await import('./device'); const communication = await import('./communications-runtime'); communication.initializeCommunications();
    runtime.advanceVirtualTime(new Date(Date.parse(runtime.useDevice.getState().now) + 20_000).toISOString());
    expect(runtime.useDevice.getState().content.messages.filter(m => m.id.startsWith('reply:'))).toHaveLength(2);
    runtime.runDueJobs(); expect(runtime.useDevice.getState().content.messages.filter(m => m.id.startsWith('reply:'))).toHaveLength(2);
  });
});

describe('call and read-state integration', () => {
  it('uses caller-specific outcomes and protects an existing call', async () => {
    const r = await setup(); r.useDevice.getState().startCall('sara');
    const call = r.useDevice.getState().call!; expect(call.audioId).toBe('call-sara-01');
    r.advance(6299); expect(r.useDevice.getState().call!.status).toBe('dialing'); r.advance(6300); expect(r.useDevice.getState().call!.status).toBe('active');
    r.useDevice.getState().startCall('mama'); expect(r.useDevice.getState().call!.id).toBe(call.id);
    r.useDevice.getState().endCall(); r.useDevice.getState().startCall('mama'); r.advance(25_000);
    expect(r.useDevice.getState().call).toBeNull(); expect(r.useDevice.getState().content.callHistory[0].outcome).toBe('no_answer');
    r.useDevice.getState().startCall('kareem'); r.advance(30_000);
    expect(r.useDevice.getState().content.callHistory[0].outcome).toBe('unavailable');
    r.useDevice.getState().startCall('omar'); r.advance(32_000);
    expect(r.useDevice.getState().content.callHistory[0].outcome).toBe('busy');
    r.useDevice.getState().startCall('omar'); expect(r.useDevice.getState().call!.audioId).toBe('voicemail-omar-01');
    r.advance(45_000); expect(r.useDevice.getState().call!.status).toBe('active');
  });
  it('cancels outgoing or declines incoming without a later answered event', async () => {
    const r = await setup(); r.useDevice.getState().startCall('sara'); const outgoing = r.useDevice.getState().call!.id;
    r.useDevice.getState().endCall(); r.advance(30_000);
    expect(r.useDevice.getState().journal.some(e => e.type === 'CALL_ANSWERED' && e.payload.callId === outgoing)).toBe(false);
    r.useDevice.getState().startCall('mama', undefined, true); const incoming = r.useDevice.getState().call!.id;
    r.useDevice.getState().endCall(); r.advance(60_000);
    expect(r.useDevice.getState().journal.some(e => e.type === 'CALL_ANSWERED' && e.payload.callId === incoming)).toBe(false);
    expect(r.useDevice.getState().content.callHistory.find(c => c.id === incoming)?.direction).toBe('missed');
  });
  it('does not connect calls while virtual connectivity is disabled', async () => {
    const r = await setup(); r.useDevice.getState().setSetting('airplaneMode', true); r.useDevice.getState().startCall('sara'); r.advance(30_000);
    expect(r.useDevice.getState().call).toBeNull(); expect(r.useDevice.getState().content.callHistory[0].outcome).toBe('unavailable');
  });
  it('marks only actual incoming messages in the selected foreground thread, never locked or hidden', async () => {
    const r = await setup(); const incoming = r.useDevice.getState().content.messages.find(m => m.conversationId === 'conv-sara' && m.senderId === 'sara' && m.status !== 'read')!;
    expect(r.markMessageVisible(incoming.id)).toBe(false);
    r.useDevice.getState().openApp('messages'); r.useDevice.getState().setAppValue('messages', 'selected', 'conv-mama'); expect(r.markMessageVisible(incoming.id)).toBe(false);
    r.useDevice.getState().setAppValue('messages', 'selected', 'conv-sara'); r.useDevice.getState().lock(); expect(r.markMessageVisible(incoming.id)).toBe(false);
    r.useDevice.getState().unlock('0426'); const hidden = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden'); expect(r.markMessageVisible(incoming.id)).toBe(false); hidden.mockRestore();
    expect(r.markMessageVisible(incoming.id)).toBe(true); expect(r.markMessageVisible(incoming.id)).toBe(false);
    const outgoing = r.useDevice.getState().content.messages.find(m => m.senderId === 'maya')!; expect(r.markMessageVisible(outgoing.id)).toBe(false);
    expect(r.useDevice.getState().journal.filter(e => e.type === 'MESSAGE_READ' && e.payload.messageId === incoming.id)).toHaveLength(1);
  });
});
