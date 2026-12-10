import type { FileEntry } from '../content';
import { fileAccessPath } from './access';

/** The outermost locked ancestor gates every entry path, including search/recents. */
export function lockedFileGate(files: FileEntry[], fileId: string, unlockedFileIds: readonly string[] = []): FileEntry | undefined {
  // Compatibility helper answers which lock to prompt, not whether an ID is valid.
  // New entry points must use accessDecision/canView, which deny missing/corrupt paths.
  return fileAccessPath(files, fileId)?.find(file => file.locked && !unlockedFileIds.includes(file.id));
}
