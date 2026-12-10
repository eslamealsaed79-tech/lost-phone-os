import type { AppId } from '../content/types';

/** Compatibility actions; durable identity lives in JournalEntry. */
export type DeviceEvent =
  | { type: 'APP_OPENED' | 'APP_CLOSED'; appId: AppId; at: string }
  | { type: 'MESSAGE_READ' | 'MESSAGE_VIEWED'; conversationId: string; messageId?: string; at: string }
  | { type: 'MESSAGE_SENT' | 'MESSAGE_DELIVERED'; conversationId: string; messageId: string; at: string }
  | { type: 'MESSAGE_STATUS_CHANGED'; conversationId: string; messageId: string; status: string; at: string }
  | { type: 'CONVERSATION_OPENED' | 'THREAD_OPENED'; conversationId: string; at: string }
  | { type: 'PHOTO_VIEWED'; photoId: string; at: string }
  | { type: 'FILE_OPENED' | 'FILE_UNLOCKED'; fileId: string; at: string }
  | { type: 'NOTE_OPENED'; noteId: string; at: string }
  | { type: 'NOTIFICATION_OPENED'; notificationId: string; at: string }
  | { type: 'CALL_REQUESTED' | 'CALL_RINGING' | 'CALL_ANSWERED' | 'CALL_DECLINED' | 'CALL_ENDED'; callId: string; at: string; outcome?: string; durationSeconds?: number }
  | { type: 'AUDIO_PLAYED' | 'AUDIO_STARTED' | 'AUDIO_COMPLETED' | 'AUDIO_FAILED'; audioId: string; at: string }
  | { type: 'VIDEO_STARTED' | 'VIDEO_COMPLETED' | 'VIDEO_FAILED'; videoId: string; at: string }
  | { type: 'BROWSER_PAGE_VIEWED'; pageId: string; at: string }
  | { type: 'SETTING_CHANGED'; key: string; value: unknown; at: string }
  | { type: 'DEVICE_UNLOCKED'; at: string }
  | { type: 'ACCESS_GRANTED'; resourceId: string; at: string }
  | { type: 'TIMER_DUE' | 'ALARM_DUE'; timerId: string; at: string }
  | { type: 'SOCIAL_POST_VIEWED' | 'STORY_VIEWED' | 'DM_SENT' | 'MAIL_OPENED' | 'PLACE_VIEWED' | 'ROUTE_VIEWED' | 'LOCATION_HISTORY_VIEWED' | 'CALENDAR_EVENT_OPENED'; resourceId: string; at: string }
  | { type: 'RUNTIME_ACTION'; action: string; at: string; resourceId?: string };

export interface JournalEntry {
  eventId: string;
  sessionId: string;
  packageId: string;
  packageVersion: number;
  sequence: number;
  atVirtual: string;
  type: string;
  payload: Record<string, unknown>;
  causeId: string;
}
type Listener = (event: DeviceEvent) => void;

/** Queued publication prevents nested emissions interleaving subscribers. */
export class DeviceEventBus {
  private listeners = new Set<Listener>();
  private queue: DeviceEvent[] = [];
  private publishing = false;
  private recorder?: (event: DeviceEvent) => boolean;
  setRecorder(recorder: (event: DeviceEvent) => boolean): void { this.recorder = recorder; }
  emit(event: DeviceEvent): void {
    if (this.recorder && !this.recorder(event)) return;
    this.publish(event);
  }
  publish(event: DeviceEvent): void {
    this.queue.push(event);
    if (this.publishing) return;
    this.publishing = true;
    try {
      while (this.queue.length) {
        const next = this.queue.shift()!;
        for (const listener of [...this.listeners]) {
          try { listener(next); } catch (error) { console.error('Qamar subscriber failed', error instanceof Error ? error.message : 'Unknown error'); }
        }
      }
    } finally { this.publishing = false; }
  }
  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
export const deviceEvents = new DeviceEventBus();
