import type { CalendarEvent, DeviceContentPackage, FileEntry, Message, NotificationRecord } from '../content';
import { runtimeTransaction, useDevice, validNotification } from './device';
import { playAudio } from './media';

export interface CommandContext { commandId?: string; sessionId?: string; packageId?: string; epoch?: number }
/** Compatibility boundary. All adapters now use the same live transaction/journal. */
export const deviceCommands = {
  deliverMessage(message: Message, notification?: NotificationRecord, context: CommandContext = {}): boolean {
    const s = useDevice.getState();
    const thread = s.content.conversations.find(c => c.id === message?.conversationId);
    if (!thread || !message || typeof message.id !== 'string' || !message.id || !thread.participantIds.includes(message.senderId) || s.content.messages.some(m => m.id === message.id) || !Number.isFinite(Date.parse(message.createdAt)) || !['queued', 'sending', 'sent', 'delivered', 'read', 'failed'].includes(message.status) || (notification && !validNotification(notification, s))) return false;
    const incoming = message.senderId !== s.content.owner.id;
    // Receipt never proves visibility. Only the mounted visible-message observer reads it.
    const ok = runtimeTransaction({ ...context, commandId: context.commandId ?? 'deliver:' + message.id, kind: 'DELIVER_MESSAGE', update(d) {
      if (d.content.messages.some(m => m.id === message.id)) return false;
      const conversation = d.content.conversations.find(c => c.id === message.conversationId);
      if (!conversation || !conversation.participantIds.includes(message.senderId)) return false;
      d.content.messages.push({ ...message, status: incoming && message.status === 'read' ? 'delivered' : message.status });
      conversation.messageIds.push(message.id);
      conversation.unreadCount = d.content.messages.filter(m => m.conversationId === conversation.id && m.senderId !== d.content.owner.id && m.status !== 'read').length;
      if (notification && !d.notifications.some(n => n.id === notification.id)) d.notifications.unshift(notification);
    }, events: [{ type: incoming ? 'MESSAGE_DELIVERED' : 'MESSAGE_SENT', conversationId: message.conversationId, messageId: message.id, at: s.now }] });
    if (ok && notification && !s.locked && !s.settings.doNotDisturb && !(s.current === 'messages' && s.appState.messages?.selected === message.conversationId)) useDevice.setState({ banner: notification });
    return ok;
  },
  createNotification(record: NotificationRecord): void { useDevice.getState().notify(record); },
  initiateIncomingCall(contactId: string): void { useDevice.getState().startCall(contactId, undefined, true); },
  unlockContent(id: string, context: CommandContext = {}): boolean {
    const s = useDevice.getState();
    if (!s.content.files.some(f => f.id === id && f.locked)) return false;
    return runtimeTransaction({ ...context, kind: 'UNLOCK_FILE', update(d) { const file = d.content.files.find(f => f.id === id); if (!file || !file.locked) return false; file.locked = false; }, events: [{ type: 'FILE_UNLOCKED', fileId: id, at: s.now }, { type: 'ACCESS_GRANTED', resourceId: id, at: s.now }] });
  },
  addFile(file: FileEntry, context: CommandContext = {}): boolean {
    if (!file || useDevice.getState().content.files.some(f => f.id === file.id)) return false;
    return runtimeTransaction({ ...context, commandId: context.commandId ?? 'file:' + file.id, kind: 'ADD_FILE', update(d) { d.content.files.push(file); } });
  },
  addCalendarEvent(event: CalendarEvent, context: CommandContext = {}): boolean {
    if (!event || useDevice.getState().content.calendarEvents.some(e => e.id === event.id)) return false;
    return runtimeTransaction({ ...context, commandId: context.commandId ?? 'calendar:' + event.id, kind: 'ADD_CALENDAR_EVENT', update(d) { d.content.calendarEvents.push(event); } });
  },
  updateContactAvailability(contactId: string, online: boolean): boolean {
    if (typeof online !== 'boolean') return false;
    return runtimeTransaction({ kind: 'CONTACT_AVAILABILITY', update(d) { const contact = d.content.contacts.find(c => c.id === contactId); if (!contact) return false; contact.online = online; } });
  },
  updateVirtualTime(iso: string): void { useDevice.getState().setNow(iso); },
  modifyContent(update: (content: DeviceContentPackage) => void): boolean { return useDevice.getState().mutateContent(update); },
  loadPackage(content: DeviceContentPackage): void { useDevice.getState().loadPackage(content); },
  async playAudio(id: string): Promise<boolean> {
    const s = useDevice.getState(); const memo = s.content.voiceMemos.find(m => m.id === id);
    if (!memo?.src) return false;
    // The media coordinator reports actual started/completed/failed events.
    return playAudio(id, memo.src, { sessionId: s.sessionId });
  },
};
