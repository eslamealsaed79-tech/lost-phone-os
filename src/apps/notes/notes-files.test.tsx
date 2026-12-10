import { act } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDevice } from '../../core/device';
import { demoContent } from '../../content';
import { deviceEvents } from '../../core/events';
import type { DeviceEvent } from '../../core/events';
import { Notes } from './Notes';
import { Files } from '../files/Files';

let root: Root;
let host: HTMLDivElement;
let actions: DeviceEvent[];
let unsubscribe: () => void;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear();
  useDevice.getState().reset(); useDevice.getState().loadPackage(demoContent);
  useDevice.getState().setSetting('language', 'en');
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  actions = []; unsubscribe = deviceEvents.subscribe(event => actions.push(event));
});
afterEach(async () => {
  await act(async () => root.unmount());
  unsubscribe(); host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals();
});
const mount = async (node: ReactNode) => { await act(async () => root.render(node)); };
const button = (text: string) => [...host.querySelectorAll<HTMLButtonElement>('button')].find(item => item.textContent?.trim() === text)!;
const click = async (target: HTMLElement) => { await act(async () => target.click()); };
async function type(input: HTMLInputElement, value: string) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('authorized note UI', () => {
  it('does not reveal a protected body or emit NOTE_OPENED before a successful code', async () => {
    const state = useDevice.getState(); state.openApp('notes'); state.setAppValue('notes', 'selected', 'note-8');
    await mount(<Notes />);
    expect(host.querySelector('.resource-unlock')).not.toBeNull();
    expect(host.textContent).not.toContain('بكرة أحلى');
    expect(host.textContent).not.toContain('0426');
    expect(actions.filter(event => event.type === 'NOTE_OPENED')).toHaveLength(0);
    await type(host.querySelector('input')!, '9999'); await click(button('Unlock note'));
    expect(host.querySelector('[role=alert]')?.textContent).toContain('Incorrect');
    expect((host.querySelector('input') as HTMLInputElement).value).toBe('');
    expect(actions.filter(event => event.type === 'NOTE_OPENED')).toHaveLength(0);
    await type(host.querySelector('input')!, '0426'); await click(button('Unlock note'));
    expect(host.querySelector('textarea')?.value).toContain('بكرة أحلى');
    const relevant = actions.filter(event => event.type === 'ACCESS_GRANTED' || event.type === 'NOTE_OPENED');
    expect(relevant.map(event => event.type)).toEqual(['ACCESS_GRANTED', 'NOTE_OPENED']);
  });

  it('never emits foreground view events while suspended/locked and rechecks the route on relock', async () => {
    const state = useDevice.getState(); state.openApp('files'); state.setAppValue('notes', 'selected', 'note-8'); state.setAppValue('notes', 'unlocked', ['note-8']);
    await mount(<Notes />);
    expect(actions.filter(event => event.type === 'NOTE_OPENED')).toHaveLength(0);
    await act(async () => useDevice.getState().openApp('notes'));
    expect(actions.filter(event => event.type === 'NOTE_OPENED')).toHaveLength(1);
    await act(async () => useDevice.getState().mutateContent(draft => { draft.notes.find(note => note.id === 'note-8')!.body = 'An edited protected note'; }));
    expect(actions.filter(event => event.type === 'NOTE_OPENED')).toHaveLength(1);
    await act(async () => useDevice.getState().lock());
    expect(host.querySelector('textarea')).toBeNull();
    expect(host.textContent).not.toContain('An edited protected note');
  });

  it('soft-deletes through an accessible confirmation and restores the original note', async () => {
    const state = useDevice.getState(); state.openApp('notes'); state.setAppValue('notes', 'selected', 'note-1');
    await mount(<Notes />);
    await click(button('Delete note'));
    expect(host.querySelector('[role=dialog]')).not.toBeNull();
    await click(button('Delete'));
    expect(useDevice.getState().content.notes.find(note => note.id === 'note-1')?.deletedAt).toBeTruthy();
    await click(button('Recently deleted'));
    await click(host.querySelector('.note-card')!);
    await click(button('Restore note'));
    expect(useDevice.getState().content.notes.find(note => note.id === 'note-1')?.deletedAt).toBeUndefined();
    expect(host.querySelector('textarea')?.value).toContain('لبن');
  });
});

describe('authorized file UI', () => {
  it('checks both ancestor and child locks on a restored deep link with no early recents/event', async () => {
    const state = useDevice.getState(); state.openApp('files'); state.setAppValue('files', 'selected', 'file-journal-page');
    await mount(<Files />);
    expect(host.querySelector('.resource-unlock')).not.toBeNull();
    expect(host.textContent).not.toContain('A slow walk');
    expect(actions.filter(event => event.type === 'FILE_OPENED')).toHaveLength(0);
    await type(host.querySelector('input')!, '0426'); await click(button('Unlock file'));
    expect(host.querySelector('.resource-unlock')).not.toBeNull(); // Child lock remains independently effective.
    expect(actions.filter(event => event.type === 'FILE_OPENED')).toHaveLength(0);
    await type(host.querySelector('input')!, '0426'); await click(button('Unlock file'));
    expect(host.querySelector('.document-text')?.textContent).toContain('A slow walk');
    expect(actions.filter(event => event.type === 'FILE_OPENED')).toHaveLength(1);
    expect(useDevice.getState().appState.files?.recent).toEqual(['file-journal-page']);
  });

  it('uses in-device PDF pages and records a view only after a page loads', async () => {
    const state = useDevice.getState(); state.openApp('files'); state.setAppValue('files', 'selected', 'file-cv');
    await mount(<Files />);
    expect(host.querySelector('iframe')).toBeNull();
    expect(host.querySelector('.document-pages img')?.getAttribute('src')).toContain('pages/maya-cv.png');
    expect(actions.filter(event => event.type === 'FILE_OPENED')).toHaveLength(0);
    await act(async () => host.querySelector('img')!.dispatchEvent(new Event('load')));
    expect(actions.filter(event => event.type === 'FILE_OPENED')).toHaveLength(1);
    await click(button('Selectable text'));
    expect(host.querySelector('.document-text')?.textContent).toContain('Community newsletter');
    expect(host.querySelector('a[download]')?.textContent).toBe('Download original file');
  });

  it('shows a useful error for an unknown restored route without a false successful event', async () => {
    const state = useDevice.getState(); state.openApp('files'); state.setAppValue('files', 'selected', 'missing-file');
    await mount(<Files />);
    expect(host.textContent).toContain('This item is unavailable');
    expect(actions.filter(event => event.type === 'FILE_OPENED')).toHaveLength(0);
    await click(button('Back to files'));
    expect(host.querySelector('.files-view')).not.toBeNull();
  });
});
