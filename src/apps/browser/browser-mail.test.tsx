import { act } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoContent } from '../../content';
import { enhanceDemoContent } from '../../content/phase-1-5-fixture';
import { useDevice } from '../../core/device';
import { deviceEvents } from '../../core/events';
import type { DeviceEvent } from '../../core/events';
import { BrowserApp } from './Browser';
import { browserMatches, browserRoute, navigateTab, startTab } from './model';
import { MailApp } from '../mail/Mail';
import { mailAttachmentAllowed, mailRows, validFictionalRecipient } from '../mail/model';

let host: HTMLDivElement;
let root: Root;
let events: DeviceEvent[];
let unsubscribe: () => void;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear(); useDevice.getState().reset();
  useDevice.getState().loadPackage(enhanceDemoContent(demoContent)); useDevice.getState().setSetting('language', 'en');
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  events = []; unsubscribe = deviceEvents.subscribe(event => events.push(event));
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); unsubscribe(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const mount = async (node: ReactNode) => { await act(async () => root.render(node)); };
const click = async (node: HTMLElement) => { expect(node).toBeTruthy(); await act(async () => node.click()); };
const button = (label: string) => [...host.querySelectorAll<HTMLButtonElement>('button')].find(node => node.textContent?.trim() === label || node.getAttribute('aria-label') === label)!;
const byLabel = (label: string) => host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
const fill = async (label: string, value: string) => {
  const input = host.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[aria-label="${label}"]`)!;
  await act(async () => {
    const proto = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
};

describe('local browser route model', () => {
  it('resolves authored URLs, blocks unsafe/unknown addresses and searches section text', () => {
    const pages = useDevice.getState().content.browserPages;
    expect(browserRoute('https://beanandbrick.example/menu/', pages)).toBe('page-coffee');
    expect(browserRoute('javascript:alert(1)', pages)).toBe('error:javascript:alert(1)');
    expect(browserRoute('https://unknown.example/nowhere', pages)).toMatch(/^error:/);
    expect(browserRoute('B204', pages)).toBe('search:B204');
    expect(browserMatches(pages, 'B204').map(page => page.id)).toContain('page-university');
    expect(browserMatches([{ ...pages[0], title: 'قَهْوة', summary: '', body: '', sections: [] }], 'قهوة')).toHaveLength(1);
  });
  it('preserves independent histories, truncates only the forward branch and bounds history', () => {
    const first = navigateTab(navigateTab(startTab(), 'page-coffee'), 'page-university');
    const alternate = navigateTab({ ...first, position: 1 }, 'page-news');
    expect(alternate.history).toEqual(['', 'page-coffee', 'page-news']);
    expect(first.history).toEqual(['', 'page-coffee', 'page-university']);
    let tab = startTab(); for (let index = 0; index < 120; index++) tab = navigateTab(tab, `page-${index}`);
    expect(tab.history).toHaveLength(100); expect(tab.position).toBe(99);
  });
});

describe('browser rendered behavior', () => {
  it('renders distinct linked templates and routes document/place links through their apps', async () => {
    useDevice.getState().openApp('browser'); await mount(<BrowserApp/>);
    await click([...host.querySelectorAll<HTMLButtonElement>('.browser-link')].find(node => node.textContent?.includes('Bean & Brick · menu'))!);
    expect(host.querySelector('.site-cafe')).not.toBeNull(); expect(host.textContent).toContain('Cinnamon pastry');
    await click(button('Getting here'));
    expect(host.querySelector('.site-transit')).not.toBeNull(); expect(host.textContent).toContain('15:12');
    await click(button('Saved route sheet'));
    expect(useDevice.getState().current).toBe('files'); expect(useDevice.getState().appState.files?.selected).toBe('file-dayra-plan');
    await act(async () => useDevice.getState().openApp('browser')); await click(button('Open saved route'));
    expect(useDevice.getState().current).toBe('maps'); expect(useDevice.getState().appState.maps?.selected).toBe('place-1');
  });
  it('records a page only while visible, supports bookmarks and independent tab history', async () => {
    useDevice.getState().openApp('notes');
    useDevice.getState().setAppValue('browser', 'tabs', [{ id: 'tab-first', history: ['', 'page-university'], position: 1 }]);
    await mount(<BrowserApp/>); expect(events.filter(event => event.type === 'BROWSER_PAGE_VIEWED')).toHaveLength(0);
    await act(async () => useDevice.getState().openApp('browser'));
    expect(events.filter(event => event.type === 'BROWSER_PAGE_VIEWED')).toHaveLength(1);
    await click(byLabel('Bookmark page')); expect(useDevice.getState().content.browserBookmarks.some(item => item.pageId === 'page-university')).toBe(true);
    expect(events.filter(event => event.type === 'BROWSER_PAGE_VIEWED')).toHaveLength(1);
    await click(button('1 Tabs')); await click(button('New tab'));
    const tabs = useDevice.getState().appState.browser!.tabs as { history: string[]; position: number }[];
    expect(tabs).toHaveLength(2); expect(tabs[0].history[tabs[0].position]).toBe('page-university'); expect(tabs[1].history).toEqual(['']);
    await click([...host.querySelectorAll<HTMLButtonElement>('.browser-link')][0]); await click(byLabel('Back in browser'));
    expect(host.querySelector('.browser-start')).not.toBeNull(); await click(byLabel('Forward'));
    expect(host.querySelector('.fictional-page')).not.toBeNull();
  });
  it('renders an honest unavailable page for an external address without network or embedded content', async () => {
    useDevice.getState().openApp('browser'); await mount(<BrowserApp/>);
    await fill('Address or fictional search', 'https://unregistered.example/elsewhere'); await click(byLabel('Go'));
    expect(host.textContent).toContain('Page unavailable'); expect(host.querySelector('iframe,a[href],script')).toBeNull();
    expect(events.filter(event => event.type === 'BROWSER_PAGE_VIEWED')).toHaveLength(0);
  });
});

describe('mail model and access', () => {
  it('groups matching threads once, sorts by actual dates and keeps trash out of unread', () => {
    const emails = useDevice.getState().content.emails;
    expect(mailRows(emails, 'inbox', 'seminar')).toHaveLength(1);
    expect(mailRows(emails, 'inbox', '')[0].id).toBe('email-5');
    expect(mailRows(emails, 'unread', '').map(mail => mail.id).sort()).toEqual(['email-1', 'email-5']);
    expect(mailRows(emails, 'trash', 'weekend')).toHaveLength(1);
  });
  it('orders a matching thread by its newest item even when the match is in an older message', () => {
    const original = useDevice.getState().content.emails.find(item => item.id === 'email-1')!;
    const newest = { ...original, id: 'follow-up', subject: 'Follow-up', body: 'See you there', sentAt: '2025-04-16T09:00:00+02:00' };
    expect(mailRows([original, newest], 'inbox', 'B204').map(mail => mail.id)).toEqual(['follow-up']);
  });
  it('accepts reserved fictional recipients and denies actual domains or malformed addresses', () => {
    for (const email of ['sara@example.test', 'loans@library.example', 'maya@example.com']) expect(validFictionalRecipient(email)).toBe(true);
    for (const email of ['sara@gmail.com', 'real@example.com.evil.net', 'a@@qamar.example', 'https://a@b.example', 'just words']) expect(validFictionalRecipient(email)).toBe(false);
  });
  it('checks protected file ancestry even when an attachment references the local source', () => {
    const content = useDevice.getState().content;
    const folder = content.files.find(file => file.kind === 'folder')!;
    folder.locked = true; folder.lockedPasscode = '1122';
    const attachment = { id: 'test-attachment', kind: 'pdf' as const, name: 'Secret', sizeLabel: '2 KB', src: 'assets/test.pdf' };
    content.files.push({ id: 'file-secret', kind: 'pdf', name: 'Secret', parentId: folder.id, src: attachment.src, modifiedAt: content.system.startedAt });
    expect(mailAttachmentAllowed(content, attachment)).toBe(false);
    expect(mailAttachmentAllowed(content, attachment, [folder.id])).toBe(true);
    expect(mailAttachmentAllowed(content, attachment, [folder.id], true)).toBe(false);
  });
});

describe('mail rendered behavior', () => {
  it('does not mark hidden mail read; visible thread opens once and stays localized', async () => {
    useDevice.getState().setAppValue('mail', 'selected', 'email-1'); useDevice.getState().openApp('notes');
    await mount(<MailApp/>);
    expect(useDevice.getState().content.emails.find(item => item.id === 'email-1')?.unread).toBe(true);
    expect(events.filter(event => event.type === 'MAIL_OPENED')).toHaveLength(0);
    await act(async () => useDevice.getState().openApp('mail'));
    expect(useDevice.getState().content.emails.find(item => item.id === 'email-1')?.unread).toBe(false);
    expect(events.filter(event => event.type === 'MAIL_OPENED')).toHaveLength(1);
    expect(host.querySelectorAll('.email-thread')).toHaveLength(2);
    await act(async () => useDevice.getState().setSetting('language', 'ar'));
    expect(host.textContent).toContain('صندوق البريد'); expect(host.textContent).toContain('B204');
    expect(events.filter(event => event.type === 'MAIL_OPENED')).toHaveLength(1);
  });
  it('preserves draft identity through reopen and sends it once into the same thread', async () => {
    useDevice.getState().openApp('mail'); await mount(<MailApp/>); await click(button('Compose'));
    await fill('Recipient', 'sara@example.test'); await fill('Subject', 'Coffee plan'); await fill('Email body', 'تمام — see you there');
    await click(button('Save draft'));
    const draft = useDevice.getState().content.emails.find(item => item.subject === 'Coffee plan')!;
    expect(draft.folder).toBe('drafts');
    await click(host.querySelector('.mail-row')!); await fill('Email body', 'Updated coffee plan'); await click(button('Send locally'));
    const records = useDevice.getState().content.emails.filter(item => item.subject === 'Coffee plan');
    expect(records).toHaveLength(1); expect(records[0]).toMatchObject({ id: draft.id, threadId: draft.threadId, folder: 'sent', body: 'Updated coffee plan' });
    await click(host.querySelector('.mail-row')!); await click(button('Archive'));
    await click(button('Archive')); await click(host.querySelector('.mail-row')!); await click(button('Move to Inbox'));
    await click(button('Inbox')); expect(host.textContent).toContain('Coffee plan');
  });
  it('validates outgoing recipients while preserving the unsent editor and permits trash recovery', async () => {
    useDevice.getState().openApp('mail'); await mount(<MailApp/>); await click(button('Compose'));
    await fill('Recipient', 'someone@gmail.com'); await fill('Subject', 'Not a real mail'); await fill('Email body', 'This remains local.');
    await click(button('Send locally')); expect(host.querySelector('[role=alert]')).not.toBeNull();
    expect(useDevice.getState().content.emails.some(item => item.subject === 'Not a real mail')).toBe(false);
    await click(button('Save draft')); await click(host.querySelector('.mail-row')!); await click(button('Save draft'));
    await click(button('Inbox')); await click([...host.querySelectorAll<HTMLButtonElement>('.mail-row')].find(node => node.textContent?.includes('Your table'))!);
    await click(byLabel('Move to Trash')); await click(button('Trash'));
    await click([...host.querySelectorAll<HTMLButtonElement>('.mail-row')].find(node => node.textContent?.includes('Your table'))!); await click(button('Restore'));
    expect(useDevice.getState().content.emails.find(item => item.id === 'email-5')?.folder).toBe('inbox');
  });
  it('previews actual authored PDF pages in the device and routes related websites locally', async () => {
    useDevice.getState().openApp('mail'); useDevice.getState().setAppValue('mail', 'selected', 'email-1'); await mount(<MailApp/>);
    await click(host.querySelector('.attachment-row')!);
    expect(host.querySelector('.document-pages img')?.getAttribute('src')).toContain('seminar-notice-enhanced-page.png');
    expect(host.querySelector('iframe')).toBeNull();
    await click(button('Message')); const related = host.querySelector<HTMLButtonElement>('.mail-related button')!; await click(related);
    expect(useDevice.getState().current).toBe('browser');
  });
  it('redacts a protected attachment and never renders its preview through Mail', async () => {
    useDevice.getState().mutateContent(draft => { draft.files.find(file => file.id === 'file-seminar-notice')!.parentId = 'file-locked'; });
    useDevice.getState().openApp('mail'); useDevice.getState().setAppValue('mail', 'selected', 'email-1'); await mount(<MailApp/>);
    expect(host.querySelector('.attachment-row')?.textContent).toContain('Protected attachment');
    expect(host.querySelector('.attachment-row')?.textContent).not.toContain('Updated room notice.pdf');
    await click(host.querySelector('.attachment-row')!);
    expect(host.textContent).toContain('Attachment unavailable'); expect(host.querySelector('.document-renderer')).toBeNull();
    expect(events.filter(event => event.type === 'FILE_OPENED')).toHaveLength(0);
  });
  it('replies within the existing thread and forwards into a new compose without sending', async () => {
    useDevice.getState().openApp('mail'); useDevice.getState().setAppValue('mail', 'selected', 'email-1'); await mount(<MailApp/>);
    await click(button('Reply'));
    expect((useDevice.getState().appState.mail!.compose as { threadId: string }).threadId).toBe('thread-seminar');
    await fill('Email body', 'Bringing the slides.'); await click(button('Send locally'));
    const reply = useDevice.getState().content.emails.find(item => item.body === 'Bringing the slides.')!;
    expect(reply.threadId).toBe('thread-seminar'); await click(host.querySelector('.mail-row')!); await click(button('Forward message'));
    const compose = useDevice.getState().appState.mail!.compose as { threadId: string; body: string };
    expect(compose.threadId).not.toBe('thread-seminar'); expect(compose.body).toContain('Bringing the slides.');
    expect(useDevice.getState().content.emails.filter(item => item.body === 'Bringing the slides.')).toHaveLength(1);
  });
});
