import type { BrowserPage } from '../../content';
import { useDevice } from '../../core/device';
import { browserRoute } from '../browser/model';

export function messageTextParts(text: string, pages: readonly BrowserPage[]): { text: string; pageId?: string }[] {
  return text.split(/(\s+)/).flatMap(token => {
    // Keep every authored character. Only surrounding prose punctuation is
    // separated; unknown URLs and schemes remain ordinary, inert message text.
    const match = /^([([{]*)(.*?)([.,!?;:،؛؟)\]}]*)$/.exec(token);
    if (!match || !match[2]) return [{ text: token }];
    const route = browserRoute(match[2], pages);
    const page = pages.find(item => item.id === route && item.id !== match[2]);
    if (!page) return [{ text: token }];
    return [{ text: match[1] }, { text: match[2], pageId: page.id }, { text: match[3] }].filter(part => part.text);
  });
}

/** Route to a real local browser tab; no network URL or unconsumed pending flag. */
export function openInternalBrowserPage(pageId: string): void {
  const state = useDevice.getState();
  if (!state.content.browserPages.some(page => page.id === pageId) || state.locked) return;
  const id = crypto.randomUUID();
  const previous = Array.isArray(state.appState.browser?.tabs) ? state.appState.browser.tabs : [];
  state.setAppValue('browser', 'tabs', [...previous, { id, history: ['', pageId], position: 1 }].slice(-12));
  state.setAppValue('browser', 'active', id);
  state.setAppValue('browser', 'section', 'page');
  state.openApp('browser');
}
