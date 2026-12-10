import type { FileEntry } from '../content';

/** The outermost locked ancestor gates every entry path, including search/recents. */
export function lockedFileGate(files: FileEntry[], fileId: string): FileEntry | undefined {
  const path: FileEntry[] = [];
  const seen = new Set<string>();
  let entry = files.find(file => file.id === fileId);
  while (entry && !seen.has(entry.id)) {
    seen.add(entry.id);
    path.unshift(entry);
    entry = files.find(file => file.id === entry?.parentId);
  }
  return path.find(file => file.locked);
}
