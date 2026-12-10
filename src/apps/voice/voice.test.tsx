import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { VoiceApp } from './Voice';
import { useDevice } from '../../core/device';
import { getMediaState, stopAudio } from '../../core/media';

afterEach(() => { stopAudio(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
it('registers the selected actual recording, stops on suspension and keeps resume position', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function(this: HTMLMediaElement) { this.dispatchEvent(new Event('pause')); });
  localStorage.clear(); useDevice.getState().reset(); useDevice.getState().openApp('voice-memos');
  useDevice.getState().setAppValue('voice-memos', 'selected', 'memo-1');
  const host = document.createElement('div'); document.body.append(host); const root = createRoot(host);
  try {
    await act(async () => root.render(<VoiceApp language="en"/>));
    const audio = host.querySelector('audio')!;
    expect(getMediaState().status).not.toBe('playing');
    await act(async () => { audio.dispatchEvent(new Event('play', { bubbles: true })); audio.dispatchEvent(new Event('playing')); });
    expect(getMediaState()).toMatchObject({ sourceId: 'memo-1', status: 'playing' });
    audio.currentTime = 2.5;
    await act(async () => useDevice.getState().openApp('notes'));
    expect(getMediaState().status).not.toBe('playing');
    expect(useDevice.getState().appState['voice-memos']?.positions).toMatchObject({ 'memo-1': 2.5 });
    expect(host.textContent).toContain('English');
  } finally { await act(async () => root.unmount()); host.remove(); }
});
