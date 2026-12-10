import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { deriveWaveform, getMediaState, mediaUrl, playAudio, registerMediaElement, setAudioVolume, setCallSpeaker, setMediaSession, stopAudio, stopMediaForSession, subscribeMediaEvents, toggleAudio } from './media';

const paused = new WeakMap<HTMLMediaElement, boolean>();
const cleanups: (() => void)[] = [];
beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function(this: HTMLMediaElement) {
    const wasPlaying = paused.get(this) === false;
    paused.set(this, true);
    Object.defineProperty(this, 'paused', { configurable: true, get: () => paused.get(this) !== false });
    if (wasPlaying) this.dispatchEvent(new Event('pause'));
  });
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function(this: HTMLMediaElement) {
    paused.set(this, false);
    Object.defineProperty(this, 'paused', { configurable: true, get: () => paused.get(this) !== false });
    this.dispatchEvent(new Event('play'));
    this.dispatchEvent(new Event('playing'));
    return Promise.resolve();
  });
  setMediaSession('test-session');
  stopAudio();
  setAudioVolume(0.8);
});
afterEach(() => {
  stopAudio();
  cleanups.splice(0).forEach(cleanup => cleanup());
  document.body.replaceChildren();
  vi.restoreAllMocks();
});
function element(kind: 'audio' | 'video', id: string, options = {}) {
  const media = document.createElement(kind);
  media.src = `/assets/${id}.${kind === 'audio' ? 'wav' : 'mp4'}`;
  Object.defineProperty(media, 'duration', { configurable: true, value: 12 });
  document.body.append(media);
  cleanups.push(registerMediaElement(media, { id, title: id, sessionId: 'test-session', ...options }));
  return media;
}

describe('local media boundary', () => {
  it.each(['https://remote.example/a.wav', '//remote.example/a.wav', 'data:audio/wav,AAAA', 'blob:abc', 'javascript:alert(1)', '../private.wav', 'assets/%2e%2e/private.wav', 'assets\\private.wav'])('rejects unsafe or remote source %s', src => {
    expect(() => mediaUrl(src)).toThrow();
  });
  it('resolves local assets under the configured base', () => {
    expect(mediaUrl('assets/audio/memo-1.wav')).toMatch(/\/assets\/audio\/memo-1.wav$/);
  });
});

describe('single-source playback and actual events', () => {
  it('emits start only after decoded playing and completion only on actual ended', async () => {
    const events = vi.fn(); cleanups.push(subscribeMediaEvents(events));
    const memo = element('audio', 'sara');
    memo.dispatchEvent(new Event('play'));
    expect(events).not.toHaveBeenCalled();
    memo.dispatchEvent(new Event('playing'));
    memo.dispatchEvent(new Event('playing'));
    expect(events).toHaveBeenCalledTimes(1);
    expect(events).toHaveBeenCalledWith(expect.objectContaining({ type: 'AUDIO_STARTED', sourceId: 'sara', durationSeconds: 12 }));
    memo.dispatchEvent(new Event('ended'));
    memo.dispatchEvent(new Event('ended'));
    expect(events).toHaveBeenCalledTimes(2);
    expect(events.mock.calls[1][0].type).toBe('AUDIO_COMPLETED');
  });

  it('coordinates native audio, video and call playback without parallel sources', async () => {
    const memo = element('audio', 'memo');
    const video = element('video', 'commute');
    await memo.play();
    expect(getMediaState()).toMatchObject({ sourceId: 'memo', status: 'playing' });
    await video.play();
    expect(memo.paused).toBe(true);
    expect(getMediaState()).toMatchObject({ sourceId: 'commute', kind: 'video', status: 'playing' });
    await playAudio('call-sara', 'assets/audio/call-sara.wav', { callId: 'call-1', sessionId: 'test-session' });
    expect(video.paused).toBe(true);
    expect(getMediaState()).toMatchObject({ sourceId: 'call-sara', callId: 'call-1', status: 'playing' });
    stopAudio();
    expect(getMediaState().status).toBe('idle');
  });

  it('reports blocked autoplay once and allows explicit retry', async () => {
    const events = vi.fn(); cleanups.push(subscribeMediaEvents(events));
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new DOMException('Blocked', 'NotAllowedError'));
    expect(await playAudio('sara', 'assets/audio/sara.wav')).toBe(false);
    expect(getMediaState()).toMatchObject({ status: 'failed', sourceId: 'sara' });
    expect(events.mock.calls.map(call => call[0].type)).toEqual(['AUDIO_FAILED']);
    expect(await toggleAudio('sara', 'assets/audio/sara.wav')).toBe(true);
    expect(events.mock.calls.map(call => call[0].type)).toEqual(['AUDIO_FAILED', 'AUDIO_STARTED']);
  });

  it('cancels an unresolved old playback promise without a false start', async () => {
    let resume!: () => void;
    const events = vi.fn(); cleanups.push(subscribeMediaEvents(events));
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementationOnce(() => new Promise<void>(resolve => { resume = resolve; }));
    const playing = playAudio('old-source', 'assets/audio/old.wav', { sessionId: 'test-session' });
    stopAudio();
    resume();
    expect(await playing).toBe(false);
    expect(events).not.toHaveBeenCalled();
    expect(getMediaState().status).toBe('idle');
  });

  it('does not apply call speaker gain to the global volume or another source', async () => {
    const call = element('audio', 'call', { callId: 'call-2' });
    const memo = element('audio', 'memo');
    await call.play();
    expect(call.volume).toBeCloseTo(0.8 * 0.65);
    setCallSpeaker('call-2', true);
    expect(call.volume).toBeCloseTo(0.8);
    setCallSpeaker('another-call', false);
    expect(call.volume).toBeCloseTo(0.8);
    await memo.play();
    expect(memo.volume).toBeCloseTo(0.8);
    setCallSpeaker('call-2', false);
    expect(memo.volume).toBeCloseTo(0.8);
  });

  it('stops scoped session playback and rejects stale native sessions', async () => {
    const media = element('audio', 'memo');
    await media.play();
    stopMediaForSession('different-session');
    expect(media.paused).toBe(false);
    stopMediaForSession('test-session');
    expect(media.paused).toBe(true);
    const events = vi.fn(); cleanups.push(subscribeMediaEvents(events));
    setMediaSession('new-session');
    await media.play();
    expect(media.paused).toBe(true);
    expect(events).not.toHaveBeenCalled();
    expect(getMediaState().status).toBe('idle');
  });
});

describe('real PCM waveforms', () => {
  it('measures source duration/sample count and RMS amplitude instead of drawing decoration', () => {
    expect(deriveWaveform(new Float32Array([0, 0, 1, 1, 0.5, 0.5]), 2, 3))
      .toEqual({ waveform: [0, 1, 0.5], sampleCount: 6, sampleRate: 2, durationSeconds: 3 });
    expect(deriveWaveform(new Float32Array(8), 4, 4).waveform).toEqual([0, 0, 0, 0]);
  });
  it('uses all channels and rejects invalid/nonfinite PCM', () => {
    expect(deriveWaveform([new Float32Array([0, 0]), new Float32Array([1, 1])], 2, 2).waveform).toEqual([1, 1]);
    expect(() => deriveWaveform(new Float32Array([NaN]), 1)).toThrow();
    expect(() => deriveWaveform(new Float32Array([1]), 0)).toThrow();
    expect(() => deriveWaveform([new Float32Array(2), new Float32Array(3)], 1)).toThrow();
  });
});
