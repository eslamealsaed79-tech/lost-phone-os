import type {
  CalendarEvent,
  DeviceContentPackage,
  FileEntry,
  Message,
  NotificationRecord,
} from "../content";
import { useDevice } from "./device";
import { deviceEvents } from "./events";
import { playAudio } from "./media";

/** Live command boundary. No React component is required to invoke these commands. */
export const deviceCommands = {
  deliverMessage(message: Message, notification?: NotificationRecord) {
    const s = useDevice.getState();
    if (
      !s.content.conversations.some((c) => c.id === message.conversationId) ||
      s.content.messages.some((m) => m.id === message.id)
    )
      return false;
    const reading =
      !s.locked &&
      s.current === "messages" &&
      s.appState.messages?.selected === message.conversationId;
    s.mutateContent((c) => {
      c.messages.push(reading ? { ...message, status: "read" } : message);
      const conversation = c.conversations.find(
        (c) => c.id === message.conversationId,
      )!;
      conversation.messageIds.push(message.id);
      conversation.unreadCount = reading
        ? 0
        : (conversation.unreadCount ?? 0) + 1;
    });
    if (notification && !reading) s.notify(notification);
    if (reading)
      deviceEvents.emit({
        type: "MESSAGE_READ",
        conversationId: message.conversationId,
        messageId: message.id,
        at: s.now,
      });
    return true;
  },
  createNotification(record: NotificationRecord) {
    useDevice.getState().notify(record);
  },
  initiateIncomingCall(contactId: string) {
    useDevice.getState().startCall(contactId, undefined, true);
  },
  unlockContent(id: string) {
    const s = useDevice.getState();
    if (!s.content.files.some((f) => f.id === id)) return false;
    s.mutateContent((c) => {
      c.files.find((f) => f.id === id)!.locked = false;
    });
    deviceEvents.emit({ type: "FILE_UNLOCKED", fileId: id, at: s.now });
    return true;
  },
  addFile(file: FileEntry) {
    const s = useDevice.getState();
    if (!s.content.files.some((f) => f.id === file.id))
      s.mutateContent((c) => c.files.push(file));
  },
  addCalendarEvent(event: CalendarEvent) {
    const s = useDevice.getState();
    if (!s.content.calendarEvents.some((e) => e.id === event.id))
      s.mutateContent((c) => c.calendarEvents.push(event));
  },
  updateContactAvailability(contactId: string, online: boolean) {
    useDevice.getState().mutateContent((c) => {
      const contact = c.contacts.find((c) => c.id === contactId);
      if (contact) contact.online = online;
    });
  },
  updateVirtualTime(iso: string) {
    useDevice.getState().setNow(iso);
  },
  modifyContent(update: (content: DeviceContentPackage) => void) {
    useDevice.getState().mutateContent(update);
  },
  loadPackage(content: DeviceContentPackage) {
    useDevice.getState().loadPackage(content);
  },
  playAudio(id: string) {
    const s = useDevice.getState();
    const memo = s.content.voiceMemos.find((m) => m.id === id);
    if (memo?.src) {
      playAudio(id, memo.src);
      deviceEvents.emit({ type: "AUDIO_PLAYED", audioId: id, at: s.now });
    }
  },
};
