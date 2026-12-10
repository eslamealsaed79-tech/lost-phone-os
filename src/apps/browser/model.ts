import type { BrowserPage } from '../../content';
import { normalizeSearch } from '../../core/access';

export type BrowserTab = { id: string; history: string[]; position: number };
export const startTab = (id = 'tab-first'): BrowserTab => ({ id, history: [''], position: 0 });

/** Resolve only authored local routes. Address-shaped misses never fall through to a fetch. */
export function browserRoute(value: string, pages: readonly BrowserPage[]): string {
  const input = value.trim().slice(0, 2048);
  if (!input) return '';
  const exact = pages.find(page => page.id === input);
  if (exact) return exact.id;
  const normalize = (url: string) => url.replace(/^https?:\/\//i, '').replace(/\/$/, '').toLowerCase();
  const page = pages.find(item => normalize(item.url) === normalize(input));
  if (page) return page.id;
  if (/^[a-z][a-z\d+.-]*:/i.test(input) || /[\s\\<>]/.test(input) && input.includes('://') || /^[\w.-]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(input)) return `error:${input}`;
  return `search:${input}`;
}

export function browserMatches(pages: readonly BrowserPage[], query: string): BrowserPage[] {
  const needle = normalizeSearch(query.trim());
  return pages.filter(page => normalizeSearch([page.title, page.host, page.summary, page.body,
    ...(page.sections ?? []).flatMap(section => [section.title, section.body, ...(section.rows ?? [])])].join(' ')).includes(needle));
}

export function navigateTab(tab: BrowserTab, route: string): BrowserTab {
  if (tab.history[tab.position] === route) return tab;
  const history = [...tab.history.slice(0, tab.position + 1), route].slice(-100);
  return { ...tab, history, position: history.length - 1 };
}
