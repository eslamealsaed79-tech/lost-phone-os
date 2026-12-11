import { describe, expect, it } from 'vitest';
import { messageTextParts } from './internal-links';
import type { BrowserPage } from '../../content';

const pages: BrowserPage[] = [{ id: 'page-route', url: 'dayra.example/campus-route', host: 'dayra.example', title: 'Route', summary: '', body: '', accent: '#000000' }];
describe('local message URLs', () => {
  it('preserves mixed prose and punctuation while routing only a registered address', () => {
    const text = 'الطريق هنا (https://dayra.example/campus-route)، تمام؟';
    const parts = messageTextParts(text, pages);
    expect(parts.map(part => part.text).join('')).toBe(text);
    expect(parts.filter(part => part.pageId)).toEqual([{ text: 'https://dayra.example/campus-route', pageId: 'page-route' }]);
  });
  it.each(['https://unknown.example/campus-route', 'javascript:dayra.example/campus-route', 'https://dayra.example/campus-route/other', 'maya@dayra.example/campus-route', 'https://evil.example/dayra.example/campus-route', 'page-route'])('keeps unregistered or unsafe message text inert: %s', text => {
    const parts = messageTextParts(text, pages);
    expect(parts.map(part => part.text).join('')).toBe(text);
    expect(parts.some(part => part.pageId)).toBe(false);
  });
});
