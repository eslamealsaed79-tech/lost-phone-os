import { describe, expect, it } from 'vitest';
import type { FileEntry, Note } from '../content';
import { accessDecision, canView, fileAccessPath, normalizeSearch, safeFileMetadata, safeNoteMetadata, searchableFiles, searchableNotes, tryUnlock } from './access';

const date = '2025-04-16T08:42:00Z';
const notes: Note[] = [
  { id: 'public-note', title: 'حاجات البيت', body: 'لَبَن وقهوة', createdAt: date, updatedAt: date },
  { id: 'private-note', title: 'Surprise birthday', body: 'A secret gift for Mum', createdAt: date, updatedAt: date, locked: true, lockedPasscode: '2468' },
  { id: 'unconfigured', title: 'Unavailable', body: 'Must not use device default', createdAt: date, updatedAt: date, locked: true },
];
const files: FileEntry[] = [
  { id: 'private', name: 'Private', kind: 'folder', modifiedAt: date, locked: true, lockedPasscode: '1111' },
  { id: 'inner', parentId: 'private', name: 'Birthday', kind: 'folder', modifiedAt: date, locked: true, lockedPasscode: '2222' },
  { id: 'secret', parentId: 'inner', name: 'gift.txt', kind: 'text', modifiedAt: date, preview: 'protected gift' },
  { id: 'public-file', name: 'groceries.txt', kind: 'text', modifiedAt: date },
];
const content = { notes, files };

describe('central protected-resource policy', () => {
  it('denies missing IDs and invalid hierarchies instead of treating no lock as access', () => {
    expect(accessDecision(content, { kind: 'file', id: 'missing' }).reason).toBe('missing');
    expect(canView(content, { kind: 'note', id: 'missing' })).toBe(false);
    const invalid = { notes, files: [...files, { id: 'orphan', parentId: 'missing', name: 'orphan', kind: 'text' as const, modifiedAt: date }] };
    expect(accessDecision(invalid, { kind: 'file', id: 'orphan' }).reason).toBe('invalid-hierarchy');
  });

  it('denies cycles, duplicate IDs and a non-folder parent safely', () => {
    expect(fileAccessPath([{ ...files[0], parentId: 'inner' }, ...files.slice(1)], 'secret')).toBeUndefined();
    expect(fileAccessPath([...files, files[0]], 'secret')).toBeUndefined();
    expect(fileAccessPath([{ ...files[0], kind: 'text' }, ...files.slice(1)], 'secret')).toBeUndefined();
  });

  it('requires the outer lock before independently checking an inner lock', () => {
    const target = { kind: 'file' as const, id: 'secret' };
    expect(accessDecision(content, target).gate?.id).toBe('private');
    expect(tryUnlock(content, { kind: 'file', id: 'inner' }, '2222')).toEqual({ granted: false, reason: 'locked' });
    expect(tryUnlock(content, { kind: 'file', id: 'private' }, '1111', { sessionId: 'session-one' }))
      .toEqual({ granted: true, grant: { kind: 'file', id: 'private', sessionId: 'session-one' } });
    const parentUnlocked = { unlockedFileIds: ['private'] };
    expect(accessDecision(content, target, parentUnlocked).gate?.id).toBe('inner');
    expect(tryUnlock(content, { kind: 'file', id: 'inner' }, '1111', parentUnlocked).granted).toBe(false);
    expect(canView(content, target, { unlockedFileIds: ['private', 'inner'] })).toBe(true);
    expect(content.files[0].locked).toBe(true); // Verification never mutates authored locks.
  });

  it('uses only the resource configured code and never a device/demo fallback', () => {
    expect(tryUnlock(content, { kind: 'note', id: 'unconfigured' }, '0426')).toEqual({ granted: false, reason: 'unconfigured-lock' });
    expect(tryUnlock(content, { kind: 'note', id: 'private-note' }, '0426')).toEqual({ granted: false, reason: 'incorrect-code' });
    expect(tryUnlock(content, { kind: 'note', id: 'private-note' }, '2468').granted).toBe(true);
  });

  it('denies content and metadata under the device lock even with grants', () => {
    const context = { deviceLocked: true, unlockedNoteIds: ['private-note'], unlockedFileIds: ['private', 'inner'] };
    expect(canView(content, { kind: 'note', id: 'public-note' }, context)).toBe(false);
    expect(safeNoteMetadata(content, 'private-note', context)).toBeUndefined();
    expect(safeFileMetadata(content, 'secret', context)).toBeUndefined();
    expect(searchableNotes(content, '', context)).toEqual([]);
    expect(searchableFiles(content, '', context)).toEqual([]);
  });

  it('does not index locked title/body/checklist or reveal matches through result counts', () => {
    expect(safeNoteMetadata(content, 'private-note')).toMatchObject({ title: 'Private note', preview: '', locked: true });
    for (const query of ['gift', 'secret', 'Surprise', 'birthday']) expect(searchableNotes(content, query)).toEqual([]);
    expect(searchableNotes(content, 'gift', { unlockedNoteIds: ['private-note'] }).map(note => note.id)).toEqual(['private-note']);
    expect(searchableNotes(content, '').length).toBe(3);
  });

  it('hides locked descendants from lists, recents, search and attachment metadata', () => {
    expect(safeFileMetadata(content, 'secret')).toBeUndefined();
    expect(safeFileMetadata(content, 'inner')).toBeUndefined();
    expect(safeFileMetadata(content, 'private')).toMatchObject({ name: 'Private folder', locked: true });
    expect(searchableFiles(content, 'gift')).toEqual([]);
    expect(searchableFiles(content, '').map(file => file.id)).toEqual(['private', 'public-file']);
    expect(searchableFiles(content, 'gift', { unlockedFileIds: ['private', 'inner'] }).map(file => file.id)).toEqual(['secret']);
  });

  it('normalizes optional Arabic diacritics/tatweel and Latin casing without changing display', () => {
    expect(normalizeSearch('لَـبَن')).toBe('لبن');
    expect(searchableNotes(content, 'لبن')[0].title).toBe('حاجات البيت');
    expect(searchableFiles(content, 'GROCERIES')[0].name).toBe('groceries.txt');
    expect(content.notes[0].body).toBe('لَبَن وقهوة');
  });
});
