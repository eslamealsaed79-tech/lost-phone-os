import { useSyncExternalStore } from 'react';

export const mediaUrl = (src: string) =>
  /^(data:|blob:|https?:)/.test(src)
    ? src
    : `${import.meta.env.BASE_URL}${src.replace(/^\//, "")}`;
let audio: HTMLAudioElement | undefined;
let playing = false;
const listeners = new Set<() => void>();
const publish = () => { playing = !!audio && !audio.paused && !audio.ended; listeners.forEach(listener => listener()); };
export const usePlayback = () => useSyncExternalStore(listener => { listeners.add(listener); return () => listeners.delete(listener); }, () => playing);
export function playAudio(_id: string, src: string): void {
  stopAudio();
  audio = new Audio(mediaUrl(src));
  audio.addEventListener('play', publish);
  audio.addEventListener('pause', publish);
  audio.addEventListener('ended', publish);
  try {
    const state = JSON.parse(localStorage.getItem("qamar-runtime-v2") ?? "{}");
    audio.volume = state.settings?.volume ?? 0.7;
  } catch {
    /* optional storage */
  }
  void audio.play().catch(() => {
    /* User can use explicit playback controls if autoplay is blocked. */
  });
}
export function stopAudio(except?: HTMLAudioElement): void {
  document.querySelectorAll('audio').forEach(element => { if (element !== except) element.pause(); });
  audio?.pause();
  audio = undefined;
  publish();
}
export function toggleAudio(id: string, src: string): void {
  if (!audio) { playAudio(id, src); return; }
  if (audio.paused) void audio.play().catch(publish); else audio.pause();
}
// Native memo/attachment controls and Control Center share one active player.
document.addEventListener('play', event => {
  if (!(event.target instanceof HTMLAudioElement)) return;
  const element = event.target;
  if (audio !== element) { stopAudio(element); audio = element; }
  publish();
}, true);
document.addEventListener('pause', publish, true);
document.addEventListener('ended', publish, true);
export function setAudioVolume(volume: number): void {
  if (audio) audio.volume = volume;
  document.querySelectorAll('audio').forEach(element => { element.volume = volume; });
}
