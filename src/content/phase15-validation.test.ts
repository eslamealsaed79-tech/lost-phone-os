import { describe, expect, it } from 'vitest';
import { demoContent, validateContentPackage } from './index';
import { enhanceDemoContent } from './phase-1-5-fixture';

const fresh = () => enhanceDemoContent(demoContent);
const changed = (mutate: (content: ReturnType<typeof fresh>) => void) => { const content = fresh(); mutate(content); return validateContentPackage(content); };

describe('Phase 1.5 optional schema compatibility', () => {
  it('accepts both original and enhanced packages without mutating them', () => {
    for (const content of [structuredClone(demoContent), fresh()]) {
      const previous = JSON.stringify(content);
      expect(validateContentPackage(content)).toEqual({ valid: true, errors: [] });
      expect(JSON.stringify(content)).toBe(previous);
    }
  });
  it('accepts valid internal attachment targets and optional fields', () => {
    const content = fresh();
    content.messages[0].attachments = [
      { id: 'link', kind: 'link', name: 'Campus', pageId: 'page-university' },
      { id: 'place', kind: 'location', name: 'Cafe', placeId: 'place-1' },
      { id: 'story', kind: 'story', name: 'Laila story', storyId: 'story-laila-1' },
    ];
    content.notes[0].attachments = [{ id: 'note-file', name: 'Room notice', fileId: 'file-seminar-notice' }];
    content.emails[0].attachments = [{ id: 'file:file-seminar-notice', name: 'Notice.pdf', kind: 'pdf', sizeLabel: '' }];
    content.socialProfiles![0].bio = ''; content.socialStories![0].caption = '';
    expect(validateContentPackage(content)).toEqual({ valid: true, errors: [] });
  });
  it('permits runtime-authored dates after the seed while keeping authored seed chronology strict', () => {
    const content = fresh(); content.socialStories![0].createdAt = '2025-04-17T10:00:00+02:00'; content.socialStories![0].expiresAt = '2025-04-18T10:00:00+02:00';
    expect(validateContentPackage(content).errors.join('\n')).toContain('after the initial device clock');
    expect(validateContentPackage(content, { runtime: true }).valid).toBe(true);
  });
});

describe('malformed optional extension data', () => {
  it.each(['socialProfiles', 'socialStories', 'mapRoutes', 'mapVisits', 'pendingAssets'] as const)('rejects non-array and malformed %s without throwing', section => {
    for (const invalid of [null, {}, 'bad', [null], [1], [{}], [{ id: { toString: null } }]]) {
      const input = fresh() as unknown as Record<string, unknown>; input[section] = invalid;
      expect(() => validateContentPackage(input)).not.toThrow(); expect(validateContentPackage(input).valid).toBe(false);
    }
  });
  it('rejects duplicate extension IDs and handles, invalid graph refs and field types', () => {
    const result = changed(content => {
      content.socialProfiles!.push({ ...content.socialProfiles![0], handle: content.socialProfiles![1].handle });
      content.socialProfiles![0].followingIds = ['missing-profile', 'missing-profile'];
      Object.assign(content.socialProfiles![1], { private: 'yes', bio: [] });
    });
    for (const fragment of ['duplicate id', 'duplicate handle', 'missing-profile', 'duplicate reference', 'must be boolean', 'bio must be text']) expect(result.errors.join('\n')).toContain(fragment);
  });
  it('rejects invalid story author, media, duration, expiry and boolean fields', () => {
    const result = changed(content => Object.assign(content.socialStories![0], {
      authorId: 'missing-person', mediaKind: 'iframe', mediaSrc: 'https://example.com/image.jpg', durationSeconds: Infinity,
      createdAt: '2025-04-15T12:00:00+02:00', expiresAt: '2025-04-15T11:59:00+02:00', highlight: 'true', caption: {},
    }));
    for (const fragment of ['missing-person', 'invalid media kind', 'local relative asset path', 'duration must be', 'expires before creation', 'must be boolean', 'caption must be text']) expect(result.errors.join('\n')).toContain(fragment);
  });
  it('bounds optional nested lists and text lengths', () => {
    const result = changed(content => {
      content.socialProfiles![0].bio = 'x'.repeat(10001);
      content.browserPages[0].sections = Array.from({ length: 101 }, () => ({ title: 'Section', body: 'Text' }));
      content.socialStories![0].id = 's'.repeat(257);
    });
    for (const fragment of ['10000 characters', 'at most 100 entries', '256 characters']) expect(result.errors.join('\n')).toContain(fragment);
  });
});

describe('cross-app reference and local URL validation', () => {
  it.each(['https://actual-site.com/page', 'javascript:alert(1)', '//evil.example/page', 'data:text/html,<script>x</script>', 'https://name:secret@dayra.example/campus-route', 'https://dayra.example:8443/campus-route'])('rejects unsafe or non-fictional page URL %s', url => {
    const result = changed(content => { content.browserPages[0].url = url; });
    expect(result.valid).toBe(false); expect(result.errors.join('\n')).toContain('local fictional URL');
  });
  it('rejects mismatched hosts, malformed structured sections/rows and ambiguous or missing link targets', () => {
    const result = changed(content => {
      content.browserPages[0].host = 'wrong.example';
      Object.assign(content.browserPages[0], { sections: [{ title: 'x', body: null, rows: [42] }, null], links: [{ label: 'bad', fileId: 'missing-file', pageId: 'missing-page' }, { label: 42 }] });
    });
    for (const fragment of ['matching host', 'section body must be text', 'row must be text', 'must contain records', 'missing-file', 'exactly one registered target', 'link label must be text']) expect(result.errors.join('\n')).toContain(fragment);
  });
  it('rejects encoded traversal, protocol-relative and malformed local media paths in every optional media surface', () => {
    const result = changed(content => {
      content.socialStories![0].mediaSrc = 'assets/%2e%2e/private.png';
      content.files[0].previewPages = ['//remote.example/image.png'];
      content.owner.avatar = '%zz'; content.contacts[0].avatar = 'assets\\outside.png';
      content.browserPages[0].accent = 'url(https://remote.example/pixel)';
    });
    expect(result.valid).toBe(false); expect(result.errors.filter(error => error.includes('local relative asset path'))).toHaveLength(4);
    expect(result.errors.join('\n')).toContain('accent must be a color');
  });
  it('validates every registered message attachment target and source identity', () => {
    const result = changed(content => {
      content.messages[0].attachments = [
        { id: 'bad-file', kind: 'document', name: 'File', fileId: 'missing-file' },
        { id: 'bad-photo', kind: 'image', name: 'Photo', photoId: 'missing-photo' },
        { id: 'bad-place', kind: 'location', name: 'Place', placeId: 'missing-place' },
        { id: 'bad-page', kind: 'link', name: 'Page', pageId: 'missing-page' },
        { id: 'bad-story', kind: 'story', name: 'Story', storyId: 'missing-story' },
        { id: 'mismatch', kind: 'image', name: 'Photo', photoId: content.photos[0].id, src: 'assets/different.jpg' },
      ];
    });
    for (const fragment of ['missing-file', 'missing-photo', 'missing-place', 'missing-page', 'missing-story', 'source does not match']) expect(result.errors.join('\n')).toContain(fragment);
  });
  it('rejects duplicate attachment IDs, malformed note targets and dangling encoded mail file references', () => {
    const result = changed(content => {
      content.messages[0].attachments = [{ id: 'duplicate', kind: 'audio', name: 'Audio' }, { id: 'duplicate', kind: 'audio', name: 'Audio' }];
      content.notes[0].attachments = [{ id: 'no-target', name: 'Missing target' }];
      content.emails[0].attachments = [{ id: 'file:missing', kind: 'pdf', name: 'Missing', sizeLabel: '1 KB' }];
    });
    for (const fragment of ['duplicate id', 'exactly one target', 'missing resource: missing']) expect(result.errors.join('\n')).toContain(fragment);
  });
});

describe('map and calendar chronology invariants', () => {
  it('rejects routes with invalid endpoints, nonfinite geometry, modes and timing', () => {
    const result = changed(content => {
      content.mapRoutes![0].points[0].x += 3; content.mapRoutes![0].points[1].y = NaN;
      Object.assign(content.mapRoutes![1], { fromPlaceId: 'missing-place', mode: 'gps', durationMinutes: -1, distanceKm: Infinity, points: [] });
    });
    for (const fragment of ['endpoint does not match', 'must be a number', 'missing-place', 'invalid mode', 'duration', 'distance', 'at least two points']) expect(result.errors.join('\n')).toContain(fragment);
  });
  it('rejects visits with invalid places and reversed or future dates', () => {
    const result = changed(content => {
      Object.assign(content.mapVisits![0], { placeId: 'missing-place', arrivedAt: '2025-04-15T18:00:00+02:00', departedAt: '2025-04-15T17:00:00+02:00' });
      content.mapVisits![1].arrivedAt = '2099-01-01T10:00:00Z';
    });
    for (const fragment of ['missing-place', 'departs before arrival', 'after the initial device clock']) expect(result.errors.join('\n')).toContain(fragment);
  });
  it.each(['2025-02-30T10:00:00+02:00', '2025-04-17T10:00:00', '2025-04-17T25:00:00Z', 'not-a-date'])('rejects invalid or host-dependent timestamps %s', at => {
    expect(changed(content => { content.calendarEvents[0].startsAt = at; }).valid).toBe(false);
  });
  it('rejects invalid calendar category/status/place/reminder/reschedule/all-day fields', () => {
    const result = changed(content => Object.assign(content.calendarEvents[0], {
      calendar: 'bank', status: 'pending', placeId: 'missing-place', reminderMinutes: -30.5, previousStartsAt: 'bad', allDay: 'yes',
    }));
    for (const fragment of ['invalid calendar', 'invalid status', 'missing-place', 'reminder must be an integer', 'previous start must be a valid timestamp', 'allDay must be boolean']) expect(result.errors.join('\n')).toContain(fragment);
  });
  it('keeps unavailable asset requests separate from runtime media and validates their contract', () => {
    const content = fresh(); content.pendingAssets = [{ id: 'voice-sara', kind: 'audio', status: 'blocked', expectedFile: 'assets/phase-1-5/sara.wav', reason: 'Awaiting actual Egyptian recording' }];
    expect(validateContentPackage(content).valid).toBe(true);
    Object.assign(content.pendingAssets[0], { src: 'assets/fallback.wav' });
    expect(validateContentPackage(content).errors.join('\n')).toContain('cannot expose a runtime source');
  });
});
