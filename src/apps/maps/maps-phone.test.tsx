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
import { getMediaState, stopAudio } from '../../core/media';
import { MapsApp } from './Maps';
import { clampPan, clampZoom, pastVisits, routeFor, searchPlaces } from './model';
import { PhoneApp } from '../phone/Phone';
import CallScreen from '../../shell/CallScreen';

let host: HTMLDivElement;
let root: Root;
let events: DeviceEvent[];
let unsubscribe: () => void;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  localStorage.clear(); useDevice.getState().reset(); useDevice.getState().loadPackage(enhanceDemoContent(demoContent));
  useDevice.getState().setSetting('language', 'en');
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function(this: HTMLMediaElement) { this.dispatchEvent(new Event('pause')); });
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  events = []; unsubscribe = deviceEvents.subscribe(event => events.push(event));
});
afterEach(async () => { await act(async () => root.unmount()); stopAudio(); unsubscribe(); host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const mount = async (node: ReactNode) => { await act(async () => root.render(node)); };
const button = (text: string) => [...host.querySelectorAll<HTMLButtonElement>('button')].find(item => item.textContent?.trim() === text)!;
const byLabel = (label: string) => host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
const click = async (element: HTMLElement) => { expect(element).toBeTruthy(); await act(async () => element.click()); };

describe('offline map geography and actual visibility', () => {
  it('adds decorative buildings and greenery without changing the authored map pins or visits', async () => {
    const state = useDevice.getState(); state.openApp('maps');
    const before = JSON.stringify({ places: state.content.mapPlaces, visits: state.content.mapVisits, routes: state.content.mapRoutes });
    await mount(<MapsApp language="en"/>);
    expect(host.querySelectorAll('.district-buildings rect').length).toBeGreaterThan(50);
    expect(host.querySelectorAll('.district-pin')).toHaveLength(state.content.mapPlaces.length);
    expect(JSON.stringify({ places: useDevice.getState().content.mapPlaces, visits: useDevice.getState().content.mapVisits, routes: useDevice.getState().content.mapRoutes })).toBe(before);
    expect(events.filter(event => event.type === 'PLACE_VIEWED')).toHaveLength(0);
  });

  it('separates authored past presence from map viewing and rejects malformed planned routes', () => {
    const content = enhanceDemoContent(demoContent);
    expect(pastVisits(content, content.system.startedAt)).toHaveLength(3);
    content.mapVisits!.push({ id: 'future', placeId: 'place-1', arrivedAt: '2025-04-19T15:30:00+02:00', departedAt: '2025-04-19T17:00:00+02:00' });
    expect(pastVisits(content, content.system.startedAt)).toHaveLength(3);
    expect(routeFor(content, 'route-coffee')?.points.at(-1)).toEqual({ x: 72, y: 62 });
    content.mapRoutes![0].points[0].x = NaN;
    expect(routeFor(content, 'route-coffee')).toBeUndefined();
    expect(clampZoom(10)).toBe(2.2); expect(clampPan({ x: 1000, y: -1000 })).toEqual({ x: 180, y: -180 });
    expect(searchPlaces(content.mapPlaces, 'b204').map(place => place.id)).toEqual(['place-2']);
  });

  it('records selected deep-linked place only in the unlocked foreground, then opens a planned route', async () => {
    useDevice.getState().setAppValue('maps', 'selected', 'place-1');
    await mount(<MapsApp language="en"/>);
    expect(events.filter(event => event.type === 'PLACE_VIEWED')).toHaveLength(0);
    await act(async () => useDevice.getState().openApp('maps'));
    expect(events.filter(event => event.type === 'PLACE_VIEWED')).toHaveLength(1);
    expect(host.textContent).toContain('Past visit');
    await click(button('View routeCampus Station · 25 min'));
    expect(host.textContent).toContain('planned journey');
    expect(events.filter(event => event.type === 'ROUTE_VIEWED')).toHaveLength(1);
    expect(useDevice.getState().content.mapVisits).toHaveLength(3);
    await act(async () => useDevice.getState().lock());
    await act(async () => useDevice.getState().openApp('notes'));
    expect(events.filter(event => event.type === 'ROUTE_VIEWED')).toHaveLength(1);
  });

  it('keeps favorite, map zoom and pan; actual visit timeline emits once after display', async () => {
    useDevice.getState().openApp('maps'); await mount(<MapsApp language="en"/>);
    await click(byLabel('Zoom in'));
    expect(useDevice.getState().appState.maps?.zoom).toBe(1.2);
    await act(async () => host.querySelector('.district-map')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })));
    expect(useDevice.getState().appState.maps?.pan).toEqual({ x: 30, y: 0 });
    await click(byLabel('Bean & Brick'));
    const saved = useDevice.getState().content.mapPlaces.find(place => place.id === 'place-1')!.favorite;
    await click(button('Saved favorite'));
    expect(useDevice.getState().content.mapPlaces.find(place => place.id === 'place-1')!.favorite).toBe(!saved);
    await click(button('Places')); await click(button('Visits'));
    expect(host.textContent).toContain('Past visits');
    expect(events.filter(event => event.type === 'LOCATION_HISTORY_VIEWED')).toHaveLength(1);
    expect(host.querySelectorAll('.district-sheet .district-list-row')).toHaveLength(3);
  });
});

describe('phone contacts, recents and keypad', () => {
  it('favors explicit SMS channel when a contact also has a Midan DM', async () => {
    useDevice.getState().openApp('contacts'); useDevice.getState().setAppValue('contacts', 'contact', 'laila');
    await mount(<PhoneApp language="en" contactsOnly/>);
    await click(button('Messages'));
    const state = useDevice.getState();
    const selected = state.content.conversations.find(thread => thread.id === state.appState.messages?.selected)!;
    expect(selected.channel ?? 'messages').toBe('messages');
    expect(selected.participantIds).toContain('laila');
    expect(state.current).toBe('messages');
  });

  it('toggles favorite and exposes exact chronological call details', async () => {
    useDevice.getState().openApp('phone');
    useDevice.getState().setAppValue('phone', 'contact', 'sara');
    await mount(<PhoneApp language="en"/>);
    const saved = useDevice.getState().content.contacts.find(contact => contact.id === 'sara')!.favorite;
    await click(button('Favorite'));
    expect(useDevice.getState().content.contacts.find(contact => contact.id === 'sara')!.favorite).toBe(!saved);
    expect(host.querySelector('.phone-record small')?.textContent).toMatch(/Apr.*\d\d:\d\d/);
    expect(host.textContent).toContain('0:42');
    await click(button('Contacts')); await click(button('Recents')); await click(button('Missed calls'));
    const missed = useDevice.getState().content.callHistory.filter(call => call.direction === 'missed').length;
    expect(host.querySelectorAll('.phone-recents .phone-contact-row')).toHaveLength(missed);
  });

  it('uses accessible keyboard keypad and rejects too-short numbers without calling a network', async () => {
    useDevice.getState().openApp('phone'); await mount(<PhoneApp language="en"/>);
    await click(button('Keypad'));
    const keypad = host.querySelector('.phone-keypad')!;
    await act(async () => keypad.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true })));
    await click(byLabel('Call number')); expect(useDevice.getState().call).toBeNull();
    expect(host.textContent).toContain('at least three digits');
    for (const key of ['4', '6']) await act(async () => keypad.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })));
    await click(byLabel('Call number')); expect(useDevice.getState().call?.number).toBe('246');
    expect(host.querySelector('a[href^="tel:"]')).toBeNull();
  });
});

describe('call overlay session controls and honest audio state', () => {
  it('declines incoming without a false answered event; answers a new call with shared-clock duration', async () => {
    useDevice.getState().startCall('mama', undefined, true); await mount(<CallScreen/>);
    expect(host.querySelector('[role=dialog]')?.getAttribute('aria-label')).toBe('Incoming call');
    await click(button('Decline')); expect(useDevice.getState().call).toBeNull();
    expect(events.filter(event => event.type === 'CALL_ANSWERED')).toHaveLength(0);
    await act(async () => useDevice.getState().startCall('mama', undefined, true));
    await click(button('Answer'));
    expect(host.textContent).toContain('Connected'); expect(host.textContent).toContain('0:00');
    expect(events.filter(event => event.type === 'CALL_ANSWERED')).toHaveLength(1);
    const volume = useDevice.getState().settings.volume;
    await click(button('Speaker'));
    expect(useDevice.getState().call?.speaker).toBe(true);
    expect(useDevice.getState().settings.volume).toBe(volume);
    await click(button('End call')); expect(useDevice.getState().call).toBeNull();
  });

  it('never substitutes an English memo for an unavailable character recording; transcript appears only after answer', async () => {
    useDevice.getState().startCall('sara'); useDevice.getState().updateCall({ audioId: 'call-sara-01', transcript: 'ألو يا مايا' });
    await mount(<CallScreen/>);
    expect(host.textContent).not.toContain('ألو يا مايا');
    await act(async () => useDevice.getState().answerCall());
    expect(host.textContent).toContain('Recording unavailable');
    expect(getMediaState().status).not.toBe('playing');
    await click(button('Transcript')); expect(host.textContent).toContain('ألو يا مايا');
    expect(events.filter(event => event.type === 'AUDIO_STARTED')).toHaveLength(0);
  });

  it('offers actual audio retry after browser rejection and never mutates global volume', async () => {
    const memo = useDevice.getState().content.voiceMemos.find(item => !!item.src)!;
    const playback = vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValueOnce(new Error('blocked')).mockResolvedValue(undefined);
    useDevice.getState().startCall('sara'); useDevice.getState().updateCall({ audioId: memo.id }); useDevice.getState().answerCall();
    const volume = useDevice.getState().settings.volume;
    await mount(<CallScreen/>);
    expect(host.textContent).toContain('Audio could not play');
    await click(button('Retry audio')); expect(playback).toHaveBeenCalledTimes(2);
    expect(getMediaState()).toMatchObject({ sourceId: memo.id, status: 'playing', callId: useDevice.getState().call!.id });
    await click(button('Speaker')); expect(useDevice.getState().settings.volume).toBe(volume);
  });
});
