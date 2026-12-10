import type { AppId, DeviceContentPackage, DeviceSettings, NotificationRecord } from '../content';
import type { JournalEntry } from './events';
import type { ScheduledJob } from './scheduler';

export type Settings = DeviceSettings & { theme: 'light' | 'dark'; wallpaper: string };
export type Call = {
  id: string; contactId?: string; number: string; direction: 'incoming' | 'outgoing';
  status: 'incoming' | 'dialing' | 'active'; requestedAt: string; startedAt?: string;
  audioId?: string; transcript?: string; muted?: boolean; speaker?: boolean;
};
export type StorageStatus = 'saved' | 'session-only' | 'recovery' | 'conflict';
export interface RuntimeSnapshot {
  /** v2 field retained for original integration clients; schemaVersion owns migration. */
  version: 2; schemaVersion: 3; packageId: string; packageVersion: number;
  sessionId: string; epoch: number; revision: number; sequence: number; writerId: string;
  content: DeviceContentPackage; now: string; settings: Settings; current: AppId | null;
  recent: AppId[]; locked: boolean; appState: Partial<Record<AppId, Record<string, unknown>>>;
  notifications: NotificationRecord[]; call: Call | null;
  journal: JournalEntry[]; jobs: ScheduledJob[]; completedJobKeys: string[]; committedCommands: string[];
  journalPruned: number;
}
export interface StorageFeedback { storageStatus: StorageStatus; storageError: string; recoveryRaw: string | null }
