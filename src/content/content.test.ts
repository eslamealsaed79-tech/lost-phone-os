import { describe, expect, it } from 'vitest';
import { demoContent, validateContentPackage } from './index';

describe('fictional content package', () => {
  it('validates the demo package before mounting it in the OS', () => {
    expect(validateContentPackage(demoContent)).toEqual({ valid: true, errors: [] });
  });

  it('contains a lived-in amount of linked, fictional content', () => {
    expect(demoContent.contacts).toHaveLength(12);
    expect(demoContent.conversations.length).toBeGreaterThanOrEqual(10);
    expect(demoContent.messages.length).toBeGreaterThanOrEqual(100);
    expect(demoContent.photos.length).toBeGreaterThanOrEqual(24);
    expect(demoContent.notes.length).toBeGreaterThanOrEqual(8);
    expect(demoContent.emails.length).toBeGreaterThanOrEqual(10);
    expect(demoContent.files.length).toBeGreaterThanOrEqual(8);
    expect(demoContent.voiceMemos.length).toBeGreaterThanOrEqual(5);
    expect(demoContent.messages.some((message) => /[\u0600-\u06FF]/u.test(message.text ?? message.textAr ?? ''))).toBe(true);
  });

  it('reports duplicate IDs and broken conversation references', () => {
    const malformed = structuredClone(demoContent);
    malformed.contacts[1]!.id = malformed.contacts[0]!.id;
    malformed.conversations[0]!.messageIds.push('missing-message');
    const result = validateContentPackage(malformed);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(`contacts contains duplicate id: ${malformed.contacts[0]!.id}`);
    expect(result.errors).toContain(`Conversation ${malformed.conversations[0]!.id} references missing message: missing-message`);
  });

  it('rejects messages that point to a missing sender or conversation', () => {
    const malformed = structuredClone(demoContent);
    malformed.messages[0]!.senderId = 'unknown-contact';
    malformed.messages[0]!.conversationId = 'unknown-conversation';
    const result = validateContentPackage(malformed);

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(`Message ${malformed.messages[0]!.id} references missing conversation: unknown-conversation`);
    expect(result.errors).toContain(`Message ${malformed.messages[0]!.id} references missing sender: unknown-contact`);
  });

  it('rejects malformed JSON packages without throwing', () => {
    for (const input of [null, [], {}, { schemaVersion: 99 }, { ...demoContent, messages: [null] }, { ...demoContent, homeScreen: { dock: [], pages: null } }]) {
      expect(() => validateContentPackage(input)).not.toThrow();
      expect(validateContentPackage(input).valid).toBe(false);
    }
  });

  it('contains distinct local media and playable sources, not repeated image placeholders', () => {
    expect(new Set(demoContent.photos.map(photo => photo.src)).size).toBe(24);
    expect(demoContent.photos.every(photo => /^assets\/photos\/photo-\d{2}\.jpg$/.test(photo.src))).toBe(true);
    expect(demoContent.voiceMemos.every(memo => memo.src?.endsWith('.wav') && memo.durationSeconds > 0)).toBe(true);
    expect(demoContent.messages.some(message => message.attachments?.some(attachment => attachment.kind === 'audio' && attachment.src))).toBe(true);
    expect(demoContent.files.some(file => file.kind === 'pdf' && file.src?.endsWith('.pdf'))).toBe(true);
    expect(new Set(demoContent.emails.map(email => email.subject)).size).toBe(10);
  });

  it('validates gallery albums, note folders and home folders', () => {
    const malformed = structuredClone(demoContent);
    malformed.photos[0]!.albumIds.push('missing-album');
    malformed.albums[0]!.photoIds.push('missing-photo');
    malformed.notes[0]!.folderId = 'missing-notes';
    malformed.homeScreen.pages[0]!.items.push({ type: 'folder', folderId: 'missing-home' });
    const errors = validateContentPackage(malformed).errors.join('\n');
    expect(errors).toContain('references missing album: missing-album');
    expect(errors).toContain('references missing photo: missing-photo');
    expect(errors).toContain('references missing folder: missing-notes');
    expect(errors).toContain('Home screen references missing folder: missing-home');
  });

  it('rejects missing file parents and cyclic folders', () => {
    const malformed = structuredClone(demoContent);
    malformed.files[0]!.parentId = malformed.files[0]!.id;
    malformed.files[2]!.parentId = 'missing-parent';
    const errors = validateContentPackage(malformed).errors.join('\n');
    expect(errors).toContain('cyclic folder hierarchy');
    expect(errors).toContain('references missing parent folder: missing-parent');
  });

  it('validates browser, call, notification and social cross-references', () => {
    const malformed = structuredClone(demoContent);
    malformed.browserBookmarks[0]!.pageId = 'missing-page';
    malformed.callHistory[0]!.contactId = 'missing-contact';
    malformed.notifications[0]!.conversationId = 'missing-conversation';
    malformed.socialPosts[0]!.authorId = 'missing-author';
    const errors = validateContentPackage(malformed).errors.join('\n');
    for (const fragment of ['missing page: missing-page', 'missing contact: missing-contact', 'missing conversation: missing-conversation', 'missing author: missing-author']) expect(errors).toContain(fragment);
  });

  it('rejects inconsistent conversation ownership and reply links', () => {
    const malformed = structuredClone(demoContent);
    malformed.conversations[0]!.messageIds.push(malformed.messages[15]!.id);
    malformed.messages[0]!.replyToId = malformed.messages[15]!.id;
    const errors = validateContentPackage(malformed).errors.join('\n');
    expect(errors).toContain('includes a message from another conversation');
    expect(errors).toContain('references a missing or unrelated reply');
  });

  it('rejects invalid settings, timestamps and remote media paths', () => {
    const malformed = structuredClone(demoContent);
    malformed.settings.volume = 2;
    malformed.system.timezone = 'Invalid/Zone';
    malformed.photos[0]!.src = 'https://example.com/photo.jpg';
    malformed.messages[0]!.createdAt = 'not a date';
    malformed.calendarEvents[0]!.endsAt = malformed.calendarEvents[0]!.startsAt;
    const errors = validateContentPackage(malformed).errors.join('\n');
    for (const fragment of ['volume must be between 0 and 1', 'timezone is invalid', 'local relative asset path', 'valid timestamp', 'ends before it starts']) expect(errors).toContain(fragment);
  });

  it('keeps seeded conversation history before the shared starting clock', () => {
    expect(demoContent.messages.every(message => Date.parse(message.createdAt) <= Date.parse(demoContent.system.startedAt))).toBe(true);
    expect(new Intl.DateTimeFormat('en-GB', { timeZone: demoContent.system.timezone, hour: '2-digit', minute: '2-digit' }).format(new Date(demoContent.system.startedAt))).toBe('10:42');
    const malformed = structuredClone(demoContent);
    malformed.messages[0]!.createdAt = '2099-01-01T00:00:00Z';
    expect(validateContentPackage(malformed).errors.join('\n')).toContain('occurs after the initial device clock');
  });
});
