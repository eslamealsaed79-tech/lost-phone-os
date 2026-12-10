import { useSyncExternalStore } from 'react';

/** Authored runtime media stays in the selected local package, including offline. */
export function mediaUrl(src: string): string {
  if (typeof src !== 'string' || !src.trim()) throw new Error('Media source is unavailable');
  let path: string;
  try { path = decodeURIComponent(src); } catch { throw new Error('Invalid media source'); }
  if (/^[a-z][a-z\d+.-]*:|^\/\/|\\/i.test(path) || [...path].some(character => character.charCodeAt(0) < 32)
    || path.split(/[/?#]/).some(segment => segment === '..' || segment === '.')) {
    throw new Error('Only local package media is supported');
  }
  const base = import.meta.env.BASE_URL;
  return path.startsWith(base) && base !== '/' ? path : `${base}${path.replace(/^\//, '')}`;
}

export type MediaMetadata = {
  id: string;
  title?: string;
  sessionId?: string;
  callId?: string;
  kind?: 'audio' | 'video';
};
export type MediaState = {
  sourceId: string | null;
  title: string | null;
  src: string | null;
  kind: 'audio' | 'video' | null;
  status: 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'failed';
  currentTime: number;
  duration: number;
  error: string | null;
  sessionId: string | null;
  callId: string | null;
};
export type MediaEvent = {
  type: 'AUDIO_STARTED' | 'AUDIO_COMPLETED' | 'AUDIO_FAILED' | 'VIDEO_STARTED' | 'VIDEO_COMPLETED' | 'VIDEO_FAILED';
  sourceId: string;
  sessionId?: string;
  callId?: string;
  durationSeconds?: number;
  error?: string;
};
type Binding = { metadata: MediaMetadata; started: boolean; completed: boolean; failed: boolean; cleanup: () => void };
const idle = (): MediaState => ({ sourceId: null, title: null, src: null, kind: null, status: 'idle', currentTime: 0, duration: 0, error: null, sessionId: null, callId: null });
let snapshot = idle();
let active: HTMLMediaElement | undefined;
let managed: HTMLMediaElement | undefined;
let currentSession: string | undefined;
let generation = 0;
let volume = 0.7;
const speakers = new Map<string, boolean>();
const bindings = new WeakMap<HTMLMediaElement, Binding>();
const stateListeners = new Set<() => void>();
const eventListeners = new Set<(event: MediaEvent) => void>();
const finite = (value: number) => Number.isFinite(value) && value >= 0 ? value : 0;
const isMedia = (value: unknown): value is HTMLMediaElement => typeof HTMLMediaElement !== 'undefined' && value instanceof HTMLMediaElement;
const publish = (next: MediaState) => {
  if (Object.keys(next).every(key => next[key as keyof MediaState] === snapshot[key as keyof MediaState])) return;
  snapshot = next;
  for (const listener of stateListeners) listener();
};
const subscribe = (listener: () => void) => { stateListeners.add(listener); return () => { stateListeners.delete(listener); }; };
export const getMediaState = (): MediaState => snapshot;
export const useMediaState = (): MediaState => useSyncExternalStore(subscribe, getMediaState, getMediaState);
export const usePlayback = (): boolean => useSyncExternalStore(subscribe, () => snapshot.status === 'playing', () => false);
export function subscribeMediaEvents(listener: (event: MediaEvent) => void): () => void {
  eventListeners.add(listener);
  return () => { eventListeners.delete(listener); };
}
function notify(binding: Binding, phase: 'STARTED' | 'COMPLETED' | 'FAILED', element: HTMLMediaElement, error?: string) {
  const { metadata } = binding;
  if (metadata.sessionId && currentSession && metadata.sessionId !== currentSession) return;
  const kind = metadata.kind ?? (element instanceof HTMLVideoElement ? 'video' : 'audio');
  const event: MediaEvent = {
    type: `${kind === 'video' ? 'VIDEO' : 'AUDIO'}_${phase}`,
    sourceId: metadata.id, sessionId: metadata.sessionId, callId: metadata.callId,
    durationSeconds: finite(element.duration), ...(error ? { error } : {}),
  };
  for (const listener of eventListeners) { try { listener(event); } catch { /* isolated observer */ } }
}
function applyVolume(element: HTMLMediaElement) {
  const callId = bindings.get(element)?.metadata.callId;
  element.volume = volume * (callId && !speakers.get(callId) ? 0.65 : 1);
}
function update(element: HTMLMediaElement, status?: MediaState['status'], error: string | null = null) {
  if (active !== element) return;
  const metadata = bindings.get(element)?.metadata;
  if (!metadata) return;
  publish({
    sourceId: metadata.id, title: metadata.title ?? metadata.id, src: element.currentSrc || element.src,
    kind: metadata.kind ?? (element instanceof HTMLVideoElement ? 'video' : 'audio'),
    status: status ?? (snapshot.status === 'failed' ? 'failed' : element.ended ? 'ended' : element.paused ? 'paused' : snapshot.status),
    currentTime: finite(element.currentTime), duration: finite(element.duration),
    error: !status && snapshot.status === 'failed' ? snapshot.error : error,
    sessionId: metadata.sessionId ?? currentSession ?? null, callId: metadata.callId ?? null,
  });
}
function mediaElements(): HTMLMediaElement[] {
  return typeof document === 'undefined' ? [] : [...document.querySelectorAll<HTMLMediaElement>('audio,video')];
}
function claim(element: HTMLMediaElement) {
  const sessionId = bindings.get(element)?.metadata.sessionId;
  if (sessionId && currentSession && sessionId !== currentSession) { element.pause(); return; }
  if (active === element) return;
  const previous = active;
  active = element;
  previous?.pause();
  for (const other of mediaElements()) if (other !== element && !other.paused) other.pause();
  applyVolume(element);
  update(element, element.paused ? 'paused' : 'loading');
}
function fail(element: HTMLMediaElement, message: string) {
  const binding = bindings.get(element);
  if (!binding || binding.failed || active !== element) return;
  binding.failed = true;
  update(element, 'failed', message);
  notify(binding, 'FAILED', element, message);
}

/** Register mounted native controls so calls, attachments, videos and memos share ownership. */
export function registerMediaElement(element: HTMLMediaElement, metadata: MediaMetadata): () => void {
  const existing = bindings.get(element);
  if (existing) { existing.metadata = { ...metadata }; applyVolume(element); return existing.cleanup; }
  const events: [string, EventListener][] = [];
  const listen = (type: string, listener: EventListener) => { element.addEventListener(type, listener); events.push([type, listener]); };
  const binding: Binding = {
    metadata: { ...metadata }, started: false, completed: false, failed: false,
    cleanup: () => {
      for (const [type, listener] of events) element.removeEventListener(type, listener);
      bindings.delete(element);
      if (active === element) { active = undefined; element.pause(); publish(idle()); }
      if (managed === element) managed = undefined;
    },
  };
  bindings.set(element, binding);
  listen('play', () => {
    if (binding.metadata.sessionId && currentSession && binding.metadata.sessionId !== currentSession) { element.pause(); return; }
    if (binding.completed) { binding.started = false; binding.completed = false; }
    binding.failed = false;
    claim(element);
    update(element, 'loading');
  });
  // 'play' is only an attempt. 'playing' establishes actual decoded playback.
  listen('playing', () => {
    if (active !== element || (binding.metadata.sessionId && currentSession && binding.metadata.sessionId !== currentSession)) return;
    update(element, 'playing');
    if (!binding.started) { binding.started = true; notify(binding, 'STARTED', element); }
  });
  listen('pause', () => { if (snapshot.status !== 'failed') update(element, element.ended ? 'ended' : 'paused'); });
  listen('ended', () => {
    update(element, 'ended');
    if (binding.started && !binding.completed) { binding.completed = true; notify(binding, 'COMPLETED', element); }
  });
  listen('error', () => fail(element, 'Media could not be decoded. Retry playback.'));
  for (const type of ['timeupdate', 'durationchange', 'loadedmetadata', 'seeked']) listen(type, () => update(element));
  applyVolume(element);
  return binding.cleanup;
}

/** Invalidate asynchronous play results when the runtime changes session/package. */
export function setMediaSession(sessionId: string): void {
  if (currentSession === sessionId) return;
  stopAudio();
  currentSession = sessionId;
}
export function stopMediaForSession(sessionId: string): void {
  if (snapshot.sessionId === sessionId || currentSession === sessionId) stopAudio();
  for (const element of mediaElements()) if (bindings.get(element)?.metadata.sessionId === sessionId) element.pause();
}
export async function playAudio(id: string, src: string, options: Omit<MediaMetadata, 'id' | 'kind'> = {}): Promise<boolean> {
  stopAudio();
  const attempt = generation;
  let url: string;
  try { url = mediaUrl(src); } catch {
    publish({ ...idle(), sourceId: id, title: options.title ?? id, status: 'failed', error: 'Media source is unavailable.' });
    for (const listener of eventListeners) {
      try { listener({ type: 'AUDIO_FAILED', sourceId: id, sessionId: options.sessionId, callId: options.callId, error: 'Invalid local media source' }); }
      catch { /* isolated observer */ }
    }
    return false;
  }
  const element = new Audio(url);
  managed = element;
  registerMediaElement(element, { ...options, id, kind: 'audio', sessionId: options.sessionId ?? currentSession });
  claim(element);
  update(element, 'loading');
  try {
    await element.play();
    if (generation !== attempt || active !== element) { element.pause(); return false; }
    const binding = bindings.get(element)!;
    update(element, 'playing');
    if (!binding.started) { binding.started = true; notify(binding, 'STARTED', element); }
    return true;
  } catch {
    if (generation === attempt && active === element) fail(element, 'Playback was blocked or unavailable. Tap play to retry.');
    return false;
  }
}

/** Compatibility name; this intentionally stops video as well as audio. */
export function stopAudio(except?: HTMLMediaElement): void {
  generation += 1;
  const previous = active;
  active = except;
  for (const element of new Set([...mediaElements(), previous, managed])) if (element && element !== except) element.pause();
  if (managed && managed !== except) { bindings.get(managed)?.cleanup(); managed = undefined; }
  if (!except) { speakers.clear(); publish(idle()); }
  else { applyVolume(except); update(except); }
}
export const stopMedia = stopAudio;

export async function toggleAudio(id: string, src: string): Promise<boolean> {
  if (!active || (snapshot.sourceId !== id && managed === active)) return playAudio(id, src);
  const element = active;
  if (!element.paused && snapshot.status !== 'failed') { element.pause(); return true; }
  const binding = bindings.get(element);
  if (binding) binding.failed = false;
  try { await element.play(); return active === element; }
  catch { fail(element, 'Playback was blocked or unavailable. Tap play to retry.'); return false; }
}
export function setAudioVolume(value: number): void {
  if (!Number.isFinite(value)) return;
  volume = Math.max(0, Math.min(1, value));
  for (const element of new Set([...mediaElements(), active, managed])) if (element) applyVolume(element);
}
export function setCallSpeaker(callId: string, enabled: boolean): void {
  speakers.set(callId, enabled);
  if (active && bindings.get(active)?.metadata.callId === callId) applyVolume(active);
}
export function seekMedia(seconds: number): void {
  if (active && Number.isFinite(seconds) && Number.isFinite(active.duration)) active.currentTime = Math.max(0, Math.min(active.duration, seconds));
}

if (typeof document !== 'undefined') document.addEventListener('play', event => {
  const element = event.target;
  if (!isMedia(element)) return;
  if (!bindings.has(element)) registerMediaElement(element, {
    id: element.dataset.mediaId || element.getAttribute('src') || 'local-media',
    title: element.dataset.mediaTitle || element.getAttribute('aria-label') || undefined,
    sessionId: element.dataset.sessionId || currentSession,
    callId: element.dataset.callId || undefined,
  });
  const sessionId = bindings.get(element)?.metadata.sessionId;
  if (sessionId && currentSession && sessionId !== currentSession) { element.pause(); return; }
  claim(element);
}, true);

/** RMS windows from real decoded PCM. Silence stays zero; no decorative pseudo-wave. */
export function deriveWaveform(channels: Float32Array | readonly Float32Array[], sampleRate: number, bins = 64):
  { waveform: number[]; sampleCount: number; sampleRate: number; durationSeconds: number } {
  const pcm = channels instanceof Float32Array ? [channels] : channels;
  if (!pcm.length || !Number.isFinite(sampleRate) || sampleRate <= 0 || !Number.isInteger(bins) || bins < 1 || bins > 4096) throw new Error('Invalid PCM waveform input');
  const sampleCount = pcm[0].length;
  if (pcm.some(channel => channel.length !== sampleCount)) throw new Error('PCM channel lengths differ');
  const count = Math.min(bins, sampleCount);
  const levels = Array.from({ length: count }, (_, index) => {
    const start = Math.floor(index * sampleCount / count);
    const end = Math.floor((index + 1) * sampleCount / count);
    let square = 0;
    for (let offset = start; offset < end; offset += 1) {
      for (const channel of pcm) { const sample = channel[offset]; if (!Number.isFinite(sample)) throw new Error('PCM contains nonfinite samples'); square += sample * sample; }
    }
    return Math.sqrt(square / ((end - start) * pcm.length));
  });
  const maximum = Math.max(0, ...levels);
  return { waveform: levels.map(level => maximum ? level / maximum : 0), sampleCount, sampleRate, durationSeconds: sampleCount / sampleRate };
}
