import type { AppId } from '../content/types';

export type DeviceEvent =
  | { type: 'APP_OPENED'; appId: AppId; at: string }
  | { type: 'APP_CLOSED'; appId: AppId; at: string }
  | { type: 'MESSAGE_READ'; conversationId: string; messageId?: string; at: string }
  | { type: 'MESSAGE_SENT'; conversationId: string; messageId: string; at: string }
  | { type: 'CONVERSATION_OPENED'; conversationId: string; at: string }
  | { type: 'PHOTO_VIEWED'; photoId: string; at: string }
  | { type: 'FILE_OPENED'; fileId: string; at: string }
  | { type: 'FILE_UNLOCKED'; fileId: string; at: string }
  | { type: 'NOTE_OPENED'; noteId: string; at: string }
  | { type: 'NOTIFICATION_OPENED'; notificationId: string; at: string }
  | { type: 'CALL_ANSWERED' | 'CALL_DECLINED'; callId: string; at: string }
  | { type: 'AUDIO_PLAYED'; audioId: string; at: string }
  | { type: 'BROWSER_PAGE_VIEWED'; pageId: string; at: string }
  | { type: 'SETTING_CHANGED'; key: string; value: unknown; at: string }
  | { type: 'DEVICE_UNLOCKED'; at: string };

type Listener = (event: DeviceEvent) => void;

/** Small in-memory event seam. Story logic can subscribe without importing UI. */
export class DeviceEventBus {
  private listeners = new Set<Listener>();

  emit(event: DeviceEvent): void {
    for (const listener of this.listeners) listener(event);
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const deviceEvents = new DeviceEventBus();
