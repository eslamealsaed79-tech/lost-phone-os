import { act } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDevice } from '../../core/device';
import type { PhotoAsset } from '../../content';
import { deviceEvents } from '../../core/events';
import type { DeviceEvent } from '../../core/events';
import { Photos } from './Photos';
import { groupPhotosByDay, photoCollection } from './model';
import { Calculator } from '../calculator/Calculator';
import { calculateBounded, calculatorInput, MAX_EXPRESSION_LENGTH } from '../calculator/model';
import { getMediaState } from '../../core/media';

let root: Root;
let host: HTMLDivElement;
let actions: DeviceEvent[];
let unsubscribe: () => void;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear(); useDevice.getState().reset(); useDevice.getState().setSetting('language', 'en');
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function(this: HTMLMediaElement) { this.dispatchEvent(new Event('pause')); });
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  actions = []; unsubscribe = deviceEvents.subscribe(event => actions.push(event));
});
afterEach(async () => { await act(async () => root.unmount()); unsubscribe(); host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const mount = async (node: ReactNode) => { await act(async () => root.render(node)); };
const button = (text: string) => [...host.querySelectorAll<HTMLButtonElement>('button')].find(item => item.textContent?.trim() === text)!;
const byLabel = (label: string) => host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
const click = async (target: HTMLElement) => { await act(async () => target.click()); };

describe('gallery collection model', () => {
  const sample: PhotoAsset[] = [
    { id: 'one', src: 'assets/one.jpg', alt: 'قَهْوة في البيت', capturedAt: '2025-04-15T23:15:00Z', width: 800, height: 600, albumIds: ['home'], favorite: true },
    { id: 'two', src: 'assets/two.mp4', alt: 'Saved road', capturedAt: '2025-04-15T21:20:00Z', width: 640, height: 360, albumIds: [], kind: 'video' },
    { id: 'three', src: 'assets/three.jpg', alt: 'Calendar', capturedAt: '2025-04-14T12:00:00Z', width: 600, height: 800, albumIds: [], deleted: true, category: 'screenshot' },
  ];
  it('sorts actual dates, filters logical collections, normalizes search and isolates deleted media', () => {
    expect(photoCollection(sample, 'library').map(photo => photo.id)).toEqual(['one', 'two']);
    expect(photoCollection(sample, 'favorites').map(photo => photo.id)).toEqual(['one']);
    expect(photoCollection(sample, 'videos').map(photo => photo.id)).toEqual(['two']);
    expect(photoCollection(sample, 'library', 'قهوة').map(photo => photo.id)).toEqual(['one']);
    expect(photoCollection(sample, 'screenshots')).toEqual([]);
    expect(photoCollection(sample, 'deleted').map(photo => photo.id)).toEqual(['three']);
  });
  it('groups dates in the package timezone rather than execution host timezone', () => {
    const grouped = groupPhotosByDay(sample, 'Africa/Cairo');
    expect(grouped[0].date).toBe('2025-04-16');
    expect(grouped[0].photos[0].id).toBe('one');
    expect(grouped[1].date).toBe('2025-04-15');
  });
});

describe('gallery authorized media UI', () => {
  it('offers a continuous chronological grid and a persisted grouped layout without changing the media', async () => {
    const state = useDevice.getState(); state.openApp('photos');
    await mount(<Photos />);
    const count = photoCollection(useDevice.getState().content.photos, 'library').length;
    expect(host.querySelectorAll('.photo-continuous-grid button')).toHaveLength(count);
    expect(button('Grid').getAttribute('aria-pressed')).toBe('true');
    await click(button('By day'));
    expect(host.querySelectorAll('.photo-day .photo-grid button')).toHaveLength(count);
    expect(useDevice.getState().appState.photos?.galleryLayout).toBe('day');
    expect(button('By day').getAttribute('aria-pressed')).toBe('true');
    expect(actions.filter(event => event.type === 'PHOTO_VIEWED')).toHaveLength(0);
    await click(button('Grid'));
    expect(host.querySelectorAll('.photo-continuous-grid button')).toHaveLength(count);
    await act(async () => useDevice.getState().setSetting('language', 'ar'));
    expect(button('حسب اليوم')).toBeTruthy();
  });

  it('records a photo view only after actual image load in the foreground', async () => {
    const state = useDevice.getState(); state.openApp('photos'); state.setAppValue('photos', 'selected', 'photo-1');
    await mount(<Photos />);
    expect(actions.filter(event => event.type === 'PHOTO_VIEWED')).toHaveLength(0);
    await act(async () => host.querySelector('.photo-pan img')!.dispatchEvent(new Event('load')));
    expect(actions.filter(event => event.type === 'PHOTO_VIEWED')).toHaveLength(1);
    await click(byLabel('Zoom photo'));
    expect(host.querySelector('.photo-pan img')?.getAttribute('style')).toContain('scale(2)');
    await click(byLabel('Favorite photo'));
    expect(actions.filter(event => event.type === 'PHOTO_VIEWED')).toHaveLength(1);
    await act(async () => useDevice.getState().openApp('notes'));
    await act(async () => useDevice.getState().openApp('photos'));
    expect(actions.filter(event => event.type === 'PHOTO_VIEWED')).toHaveLength(2);
  });

  it('does not report a broken image as viewed and exposes a working retry', async () => {
    const state = useDevice.getState(); state.openApp('photos'); state.setAppValue('photos', 'selected', 'photo-1');
    await mount(<Photos />);
    await act(async () => host.querySelector('.photo-pan img')!.dispatchEvent(new Event('error')));
    expect(host.textContent).toContain('This media could not be opened');
    expect(actions.filter(event => event.type === 'PHOTO_VIEWED')).toHaveLength(0);
    await click(button('Retry'));
    expect(host.querySelector('.photo-pan img')).not.toBeNull();
    await act(async () => host.querySelector('.photo-pan img')!.dispatchEvent(new Event('load')));
    expect(actions.filter(event => event.type === 'PHOTO_VIEWED')).toHaveLength(1);
  });

  it('soft-deletes then restores a media item without permanent loss', async () => {
    const state = useDevice.getState(); state.openApp('photos'); state.setAppValue('photos', 'selected', 'photo-1');
    await mount(<Photos />);
    await click(byLabel('Delete photo'));
    expect(useDevice.getState().content.photos.find(photo => photo.id === 'photo-1')?.deleted).toBe(true);
    await click(button('Albums'));
    const deletedAlbum = [...host.querySelectorAll<HTMLButtonElement>('.photo-albums-grid button')].find(item => item.textContent?.includes('Recently deleted'))!;
    await click(deletedAlbum); await click(host.querySelector('.photo-grid button')!); await click(byLabel('Restore photo'));
    expect(useDevice.getState().content.photos.find(photo => photo.id === 'photo-1')?.deleted).toBe(false);
  });

  it('shares only the selected real media through an explicit fictional thread choice', async () => {
    const state = useDevice.getState(); state.openApp('photos'); state.setAppValue('photos', 'selected', 'photo-1');
    const original = state.content.messages.length;
    await mount(<Photos />); await click(byLabel('Send in Messages'));
    expect(host.querySelector('[role=dialog]')).not.toBeNull();
    expect(useDevice.getState().content.messages.length).toBe(original);
    await click(host.querySelector('.photo-share-list button')!);
    const outgoing = useDevice.getState().content.messages.at(-1)!;
    expect(outgoing.senderId).toBe(state.content.owner.id);
    expect(outgoing.attachments?.[0].photoId).toBe('photo-1');
    expect(outgoing.attachments?.[0].src).toBe(state.content.photos[0].src);
    expect(useDevice.getState().current).toBe('messages');
  });

  it('owns actual video playback and stops it when Photos is suspended', async () => {
    const state = useDevice.getState(); state.mutateContent(draft => draft.photos.push({
      id: 'test-video', kind: 'video', src: 'assets/phase-1-5/desert-road-reference.mp4', posterSrc: 'assets/phase-1-5/desert-road-reference-poster.jpg', durationSeconds: 8.015,
      alt: 'Saved desert road reference', capturedAt: state.now, width: 640, height: 360, albumIds: [],
    })); state.openApp('photos'); state.setAppValue('photos', 'selected', 'test-video');
    await mount(<Photos />);
    const video = host.querySelector('video')!;
    await act(async () => video.dispatchEvent(new Event('loadedmetadata')));
    expect(getMediaState().status).not.toBe('playing');
    expect(actions.filter(event => event.type === 'PHOTO_VIEWED')).toHaveLength(0);
    await act(async () => { video.dispatchEvent(new Event('play', { bubbles: true })); video.dispatchEvent(new Event('playing')); });
    expect(getMediaState()).toMatchObject({ status: 'playing', sourceId: 'test-video', kind: 'video' });
    await act(async () => useDevice.getState().openApp('notes'));
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  });
});

describe('bounded calculator UI', () => {
  it('retains parser semantics while bounding input and rejecting malformed operations', () => {
    expect(calculateBounded('50%×80')).toBe('40');
    expect(calculateBounded('6÷3×2')).toBe('4');
    expect(calculateBounded('1÷0')).toBe('Error');
    expect(calculateBounded('1'.repeat(MAX_EXPRESSION_LENGTH + 1))).toBe('Error');
    expect(calculatorInput('1'.repeat(MAX_EXPRESSION_LENGTH), '2')).toHaveLength(MAX_EXPRESSION_LENGTH);
    expect(calculateBounded(calculatorInput('5+2', '±'))).toBe('-7');
  });

  it('supports keyboard arithmetic, result-only copy, history and translated errors', async () => {
    useDevice.getState().openApp('calculator');
    const copy = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: copy } });
    await mount(<Calculator />);
    expect(byLabel('Copy result').disabled).toBe(true);
    for (const key of ['7', '−', '2', '−', '1', '=']) await click(button(key));
    expect(host.querySelector('.calc-display b')?.textContent).toBe('4');
    await click(byLabel('Copy result')); expect(copy).toHaveBeenCalledWith('4');
    await click(button('History')); expect(host.textContent).toContain('7−2−1 = 4');
    await click(button('Keypad')); await click(button('C'));
    await act(async () => host.querySelector('.calculator-view')!.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })));
    await click(button('÷')); await click(button('0')); await click(button('='));
    expect(host.querySelector('.calc-display b')?.textContent).toBe('Error');
    await act(async () => useDevice.getState().setSetting('language', 'ar'));
    expect(host.querySelector('.calc-display b')?.textContent).toBe('خطأ');
  });
});
