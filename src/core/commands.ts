import type { CalendarEvent, DeviceContentPackage, FileEntry, Message, NotificationRecord } from '../content/types';
import type { DeviceEventBus } from './events';

/** Non-UI mutation boundary intended for apps and future narrative modules. */
export class DeviceCommands {
  constructor(private content: DeviceContentPackage, private events: DeviceEventBus) {}

  snapshot(): DeviceContentPackage {
    return this.content;
  }

  deliverMessage(message: Message, notification?: NotificationRecord): void {
    this.content.messages.push(message);
    const conversation = this.content.conversations.find((item) => item.id === message.conversationId);
    conversation?.messageIds.push(message.id);
    if (notification) this.createNotification(notification);
  }

  createNotification(notification: NotificationRecord): void {
    this.content.notifications.push(notification);
  }

  addFile(file: FileEntry): void {
    this.content.files.push(file);
  }

  addCalendarEvent(event: CalendarEvent): void {
    this.content.calendarEvents.push(event);
  }

  unlockFile(fileId: string): boolean {
    const file = this.content.files.find((item) => item.id === fileId);
    if (!file || !file.locked) return false;
    file.locked = false;
    this.events.emit({ type: 'FILE_UNLOCKED', fileId, at: new Date().toISOString() });
    return true;
  }

  updateContactAvailability(contactId: string, online: boolean): boolean {
    const contact = this.content.contacts.find((item) => item.id === contactId);
    if (!contact) return false;
    contact.online = online;
    return true;
  }

  updateVirtualTime(isoTime: string): boolean {
    if (!Number.isFinite(Date.parse(isoTime))) return false;
    this.content.system.startedAt = isoTime;
    return true;
  }

  replaceContent(next: DeviceContentPackage): void {
    this.content = next;
  }
}
