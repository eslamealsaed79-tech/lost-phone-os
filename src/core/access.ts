import type { DeviceContentPackage, FileEntry, Note } from '../content';

export type ResourceRef = { kind: 'note' | 'file'; id: string };
export type AccessContext = {
  deviceLocked?: boolean;
  unlockedNoteIds?: readonly string[];
  unlockedFileIds?: readonly string[];
  /** Grants belong to this session. The runtime clears them on lock/reset/import. */
  sessionId?: string;
};
export type AccessReason = 'available' | 'locked' | 'device-locked' | 'missing' | 'invalid-hierarchy';
export type AccessDecision = {
  allowed: boolean;
  reason: AccessReason;
  gate?: ResourceRef;
  /** A locked descendant never exposes even its name through search/recents. */
  metadataVisible: boolean;
};
export type AccessGrant = ResourceRef & { sessionId?: string };
type Content = Pick<DeviceContentPackage, 'notes' | 'files'>;

/** Returns root → resource, or no path for a missing/cyclic/non-folder parent. */
export function fileAccessPath(files: readonly FileEntry[], fileId: string): FileEntry[] | undefined {
  const byId = new Map(files.map(file => [file.id, file]));
  if (byId.size !== files.length) return undefined;
  const path: FileEntry[] = [];
  const seen = new Set<string>();
  let entry = byId.get(fileId);
  if (!entry) return undefined;
  while (entry) {
    if (seen.has(entry.id)) return undefined;
    seen.add(entry.id);
    path.unshift(entry);
    if (!entry.parentId) return path;
    const parent = byId.get(entry.parentId);
    if (!parent || parent.kind !== 'folder') return undefined;
    entry = parent;
  }
  return undefined;
}

/** This is the only access policy for preview, search, restored routes and attachments. */
export function accessDecision(content: Content, resource: ResourceRef, context: AccessContext = {}): AccessDecision {
  const entry = resource.kind === 'note'
    ? content.notes.find(note => note.id === resource.id)
    : content.files.find(file => file.id === resource.id);
  if (!entry) return { allowed: false, reason: 'missing', metadataVisible: false };
  if (context.deviceLocked) return { allowed: false, reason: 'device-locked', metadataVisible: false };
  if (resource.kind === 'note') {
    const locked = entry.locked && !context.unlockedNoteIds?.includes(entry.id);
    return locked
      ? { allowed: false, reason: 'locked', gate: resource, metadataVisible: true }
      : { allowed: true, reason: 'available', metadataVisible: true };
  }
  const path = fileAccessPath(content.files, resource.id);
  if (!path) return { allowed: false, reason: 'invalid-hierarchy', metadataVisible: false };
  const gate = path.find(file => file.locked && !context.unlockedFileIds?.includes(file.id));
  return gate
    ? { allowed: false, reason: 'locked', gate: { kind: 'file', id: gate.id }, metadataVisible: gate.id === resource.id }
    : { allowed: true, reason: 'available', metadataVisible: true };
}

export const canView = (content: Content, resource: ResourceRef, context: AccessContext = {}): boolean =>
  accessDecision(content, resource, context).allowed;

/** Pure verification. The caller commits grant, then emits ACCESS_GRANTED, then renders. */
export function tryUnlock(content: Content, resource: ResourceRef, code: string, context: AccessContext = {}):
  { granted: true; grant: AccessGrant } | { granted: false; reason: AccessReason | 'incorrect-code' | 'unconfigured-lock' } {
  const decision = accessDecision(content, resource, context);
  if (decision.allowed) return { granted: true, grant: { ...resource, sessionId: context.sessionId } };
  if (decision.reason !== 'locked' || !decision.gate) return { granted: false, reason: decision.reason };
  // Unlock exactly the requested gate, never silently unlock an ancestor and child together.
  if (decision.gate.id !== resource.id) return { granted: false, reason: 'locked' };
  const entry = resource.kind === 'note'
    ? content.notes.find(note => note.id === resource.id)
    : content.files.find(file => file.id === resource.id);
  const configured = entry?.lockedPasscode;
  if (typeof configured !== 'string' || configured.length === 0) return { granted: false, reason: 'unconfigured-lock' };
  if (typeof code !== 'string' || code !== configured) return { granted: false, reason: 'incorrect-code' };
  return { granted: true, grant: { ...resource, sessionId: context.sessionId } };
}

export const normalizeSearch = (text: string): string => text.normalize('NFKC')
  .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '')
  .toLocaleLowerCase();

export type NoteMetadata = Pick<Note, 'id' | 'updatedAt' | 'pinned' | 'folderId'> & {
  title: string; preview: string; locked: boolean;
};
export function safeNoteMetadata(content: Content, noteId: string, context: AccessContext = {}): NoteMetadata | undefined {
  const note = content.notes.find(item => item.id === noteId);
  const decision = accessDecision(content, { kind: 'note', id: noteId }, context);
  if (!note || !decision.metadataVisible) return undefined;
  return {
    id: note.id, updatedAt: note.updatedAt, pinned: note.pinned, folderId: note.folderId,
    title: decision.allowed ? note.title : 'Private note',
    preview: decision.allowed ? note.body : '', locked: !decision.allowed,
  };
}
export function searchableNotes(content: Content, query: string, context: AccessContext = {}): NoteMetadata[] {
  const normalized = normalizeSearch(query.trim());
  return content.notes.flatMap(note => {
    const metadata = safeNoteMetadata(content, note.id, context);
    if (!metadata) return [];
    if (!normalized) return [metadata];
    // Generic locked labels are presentation only; they never expose search count clues.
    if (metadata.locked) return [];
    const index = `${note.title} ${note.body} ${note.checklist?.map(item => item.label).join(' ') ?? ''}`;
    return normalizeSearch(index).includes(normalized) ? [metadata] : [];
  });
}

export type FileMetadata = Pick<FileEntry, 'id' | 'kind' | 'modifiedAt' | 'parentId'> & {
  name: string; sizeLabel?: string; locked: boolean;
};
export function safeFileMetadata(content: Content, fileId: string, context: AccessContext = {}): FileMetadata | undefined {
  const file = content.files.find(item => item.id === fileId);
  const decision = accessDecision(content, { kind: 'file', id: fileId }, context);
  if (!file || !decision.metadataVisible) return undefined;
  return {
    id: file.id, kind: file.kind, modifiedAt: file.modifiedAt, parentId: file.parentId,
    name: decision.allowed ? file.name : file.kind === 'folder' ? 'Private folder' : 'Private file',
    sizeLabel: decision.allowed ? file.sizeLabel : undefined, locked: !decision.allowed,
  };
}
export function searchableFiles(content: Content, query: string, context: AccessContext = {}): FileMetadata[] {
  const normalized = normalizeSearch(query.trim());
  return content.files.flatMap(file => {
    const metadata = safeFileMetadata(content, file.id, context);
    if (!metadata || (normalized && metadata.locked)) return [];
    if (!normalized) return [metadata];
    const path = fileAccessPath(content.files, file.id)?.map(item => item.name).join(' / ') ?? '';
    return normalizeSearch(`${file.name} ${path}`).includes(normalized) ? [metadata] : [];
  });
}
