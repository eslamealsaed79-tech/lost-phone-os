import type { Message } from '../content';
import { demoCommunicationProvider } from './communications';
import { advanceVirtualTime, registerJobHandler, runtimeTransaction, scheduleJob, useDevice } from './device';
import { deviceEvents } from './events';
import { setMediaSession, subscribeMediaEvents } from './media';
import { canView } from './access';

const connected = () => { const s = useDevice.getState(); return s.settings.wifi && !s.settings.airplaneMode; };
function planMessage(message: Message) {
  const s = useDevice.getState();
  const thread = s.content.conversations.find(c => c.id === message.conversationId);
  if (!thread || !connected()) return;
  const contactId = thread.participantIds.find(id => id !== s.content.owner.id) ?? '';
  const used = s.appState.messages?.providerUsed;
  const plan = demoCommunicationProvider.onMessageSent({ sessionId: s.sessionId, threadId: thread.id, messageId: message.id, contactId, text: message.text ?? '', online: true, usedIntents: Array.isArray(used) ? used.filter((v): v is string => typeof v === 'string') : [] });
  if (plan.consumedIntent) s.setAppValue('messages', 'providerUsed', [...(Array.isArray(used) ? used : []), plan.consumedIntent]);
  plan.intents.forEach((intent, i) => {
    const jobId = intent.kind === 'reply' ? `${s.sessionId}:${plan.consumedIntent}:${i}` : intent.id;
    scheduleJob({ jobId, kind: `communication:${intent.kind}`, dueVirtualAt: new Date(Date.parse(s.now) + intent.delayMs).toISOString(), idempotencyKey: jobId, payload: { ...intent, conversationId: thread.id, messageId: message.id } });
  });
}

export function sendMessage(message: Message): boolean {
  const s = useDevice.getState();
  const thread = s.content.conversations.find(c => c.id === message.conversationId);
  if (!thread || message.senderId !== s.content.owner.id || (!message.text?.trim() && !message.attachments?.length)) return false;
  if (message.attachments?.some(a => {
    const fileId = a.fileId ?? s.content.files.find(f => f.src && f.src === a.src)?.id;
    if (fileId && !canView(s.content, { kind: 'file', id: fileId }, { deviceLocked: s.locked, unlockedFileIds: Array.isArray(s.appState.files?.unlocked) ? s.appState.files.unlocked as string[] : [] })) return true;
    if (a.photoId && !s.content.photos.some(p => p.id === a.photoId && !p.deleted)) return true;
    if (a.pageId && !s.content.browserPages.some(p => p.id === a.pageId)) return true;
    if (a.placeId && !s.content.mapPlaces.some(p => p.id === a.placeId)) return true;
    return false;
  })) return false;
  const committed = runtimeTransaction({ commandId: `send:${message.id}`, kind: 'SEND_MESSAGE', events: [{ type: 'MESSAGE_SENT', conversationId: message.conversationId, messageId: message.id, at: s.now }, ...(thread.channel === 'midan' ? [{ type: 'DM_SENT' as const, resourceId: message.id, at: s.now }] : [])], update(draft) {
    if (draft.content.messages.some(m => m.id === message.id)) return false;
    draft.content.messages.push({ ...message, status: 'queued' });
    draft.content.conversations.find(c => c.id === message.conversationId)!.messageIds.push(message.id);
  } });
  return committed;
}

/** Only call after IntersectionObserver proves foreground, unlocked visibility. */
export function markMessageVisible(messageId: string) {
  const s = useDevice.getState();
  const m = s.content.messages.find(m => m.id === messageId);
  if (!m || m.senderId === s.content.owner.id || s.locked || (s.current !== 'messages' && s.current !== 'social') || (s.current === 'messages' && s.appState.messages?.selected !== m.conversationId) || (s.current === 'social' && s.appState.social?.dm !== m.conversationId) || (typeof document !== 'undefined' && document.visibilityState === 'hidden')) return false;
  if (m.status === 'read') return false;
  return runtimeTransaction({ kind: 'VIEW_MESSAGE', events: [{ type: 'MESSAGE_READ', conversationId: m.conversationId, messageId, at: s.now }, { type: 'MESSAGE_VIEWED', conversationId: m.conversationId, messageId, at: s.now }], update(draft) {
    draft.content.messages.find(item => item.id === messageId)!.status = 'read';
    const c = draft.content.conversations.find(c => c.id === m.conversationId)!;
    c.unreadCount = draft.content.messages.filter(item => item.conversationId === c.id && item.senderId !== draft.content.owner.id && item.status !== 'read').length;
  } });
}

let initialized = false;
export function initializeCommunications() {
  if (initialized) return;
  initialized = true;
  const deferOffline = (jobId: string) => runtimeTransaction({ kind: 'WAIT_FOR_CONNECTION', update(d) {
    const live = d.jobs.find(j => j.jobId === jobId);
    if (!live || live.state !== 'running') return false;
    live.state = 'queued'; live.dueVirtualAt = new Date(Date.parse(d.now) + 1000).toISOString();
  } });
  registerJobHandler('communication:status', job => {
    const s = useDevice.getState();
    if (!connected()) { deferOffline(job.jobId); return; }
    const order = ['queued', 'sending', 'sent', 'delivered', 'read'];
    runtimeTransaction({ commandId: `job:${job.jobId}`, kind: 'MESSAGE_STATUS', update(d) {
      const m = d.content.messages.find(m => m.id === job.payload.messageId);
      const status = job.payload.status;
      if (!m || typeof status !== 'string' || !['sent', 'delivered', 'read'].includes(status) || order.indexOf(status) <= order.indexOf(m.status)) return false;
      m.status = status as Message['status'];
    }, events: [{ type: 'MESSAGE_STATUS_CHANGED', conversationId: String(job.payload.conversationId), messageId: String(job.payload.messageId), status: String(job.payload.status), at: s.now }, ...(job.payload.status === 'delivered' ? [{ type: 'MESSAGE_DELIVERED' as const, conversationId: String(job.payload.conversationId), messageId: String(job.payload.messageId), at: s.now }] : [])] });
  });
  registerJobHandler('communication:reply', job => {
    const s = useDevice.getState();
    if (!connected()) { deferOffline(job.jobId); return; }
    const thread = s.content.conversations.find(c => c.id === job.payload.conversationId);
    const sender = s.content.contacts.find(c => c.id === job.payload.senderId);
    if (!thread || !sender || typeof job.payload.text !== 'string') return;
    const incomingId = `reply:${job.jobId}`;
    runtimeTransaction({ commandId: `job:${job.jobId}`, kind: 'DELIVER_REPLY', update(d) {
      if (d.content.messages.some(m => m.id === incomingId)) return false;
      d.content.messages.push({ id: incomingId, conversationId: thread.id, senderId: sender.id, text: String(job.payload.text), createdAt: d.now, status: 'delivered' });
      const c = d.content.conversations.find(c => c.id === thread.id)!;
      c.messageIds.push(incomingId); c.unreadCount = (c.unreadCount ?? 0) + 1;
      const n = { id: `notification:${incomingId}`, appId: thread.channel === 'midan' ? 'social' as const : 'messages' as const, title: sender.nameAr, body: String(job.payload.text), createdAt: d.now, conversationId: thread.id };
      d.notifications.unshift(n);
    } });
    // Banner is ephemeral; history was committed atomically with the reply.
    const n = useDevice.getState().notifications.find(n => n.id === `notification:${incomingId}`);
    const viewing = thread.channel === 'midan' ? s.current === 'social' && s.appState.social?.dm === thread.id : s.current === 'messages' && s.appState.messages?.selected === thread.id;
    if (n && !s.settings.doNotDisturb && !s.locked && !viewing) useDevice.setState({ banner: n });
  });
  registerJobHandler('communication:call', job => {
    const s = useDevice.getState();
    if (!s.call || s.call.id !== job.payload.callId || s.call.status === 'active') return;
    if (job.payload.outcome === 'answered' || job.payload.outcome === 'voicemail') s.answerCall();
    else s.endCall(String(job.payload.outcome));
  });
  deviceEvents.subscribe(event => {
    if (event.type === 'MESSAGE_SENT') {
      const s = useDevice.getState();
      const message = s.content.messages.find(m => m.id === event.messageId && m.senderId === s.content.owner.id);
      if (message) planMessage(message);
      return;
    }
    if (event.type !== 'CALL_REQUESTED') return;
    const s = useDevice.getState(); const call = s.call;
    if (!call || call.id !== event.callId) return;
    const attempt = s.content.callHistory.filter(c => c.contactId === call.contactId && c.direction === 'outgoing').length + 1;
    const plan = connected() ? demoCommunicationProvider.onCallRequested({ contactId: call.contactId, incoming: call.direction === 'incoming', attempt }) : { outcome: 'unavailable', ringMs: 1800, audioId: undefined, transcript: undefined };
    s.updateCall({ audioId: plan.audioId, transcript: plan.transcript });
    scheduleJob({ jobId: `call:${call.id}`, kind: 'communication:call', dueVirtualAt: new Date(Date.parse(s.now) + plan.ringMs).toISOString(), payload: { callId: call.id, outcome: plan.outcome }, idempotencyKey: `call:${call.id}` });
  });
  setMediaSession(useDevice.getState().sessionId);
  useDevice.subscribe((s, previous) => {
    if (s.sessionId !== previous.sessionId) setMediaSession(s.sessionId);
    if ((!previous.settings.wifi || previous.settings.airplaneMode) && connected()) {
      s.content.messages.filter(m => m.senderId === s.content.owner.id && m.status === 'queued').forEach(planMessage);
    }
  });
  subscribeMediaEvents(event => {
    const s = useDevice.getState();
    if (event.sessionId && event.sessionId !== s.sessionId) return;
    // Actual media success/failure, never a click or attempted autoplay.
    if (event.type === 'AUDIO_STARTED' || event.type === 'AUDIO_COMPLETED' || event.type === 'AUDIO_FAILED') deviceEvents.emit({ type: event.type, audioId: event.sourceId, at: s.now });
    if (event.type === 'VIDEO_STARTED' || event.type === 'VIDEO_COMPLETED' || event.type === 'VIDEO_FAILED') deviceEvents.emit({ type: event.type, videoId: event.sourceId, at: s.now });
  });
  advanceVirtualTime(useDevice.getState().now);
}
