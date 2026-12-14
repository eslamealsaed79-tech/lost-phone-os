import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { enterFullscreen, useAdaptiveDisplay, useFullscreen } from './display';

const fullscreenDescriptor = Object.getOwnPropertyDescriptor(document, 'fullscreenElement');
const enabledDescriptor = Object.getOwnPropertyDescriptor(document, 'fullscreenEnabled');
const requestDescriptor = Object.getOwnPropertyDescriptor(document.documentElement, 'requestFullscreen');
function setFullscreen(element: Element | null) {
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: element });
}
function setRequest(request: (() => Promise<void>) | undefined, enabled = true) {
  Object.defineProperty(document.documentElement, 'requestFullscreen', { configurable: true, value: request });
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: enabled });
}
afterEach(() => {
  for (const [target, key, descriptor] of [
    [document, 'fullscreenElement', fullscreenDescriptor],
    [document, 'fullscreenEnabled', enabledDescriptor],
    [document.documentElement, 'requestFullscreen', requestDescriptor],
  ] as const) {
    if (descriptor) Object.defineProperty(target, key, descriptor);
    else Reflect.deleteProperty(target, key);
  }
  document.documentElement.removeAttribute('style');
  delete document.documentElement.dataset.displayMode;
  delete document.documentElement.dataset.systemBars;
  vi.restoreAllMocks(); vi.unstubAllGlobals();
});

it('does not request fullscreen twice or call a missing/disabled browser capability', async () => {
  const request = vi.fn().mockResolvedValue(undefined);
  setRequest(request); setFullscreen(document.documentElement);
  expect(await enterFullscreen()).toBe('entered');
  expect(request).not.toHaveBeenCalled();
  setFullscreen(null); setRequest(undefined);
  expect(await enterFullscreen()).toBe('unsupported');
  setRequest(request, false);
  expect(await enterFullscreen()).toBe('unsupported');
  expect(request).not.toHaveBeenCalled();
});

it('invokes fullscreen synchronously within the originating gesture and contains browser failures', async () => {
  setFullscreen(null);
  const request = vi.fn().mockResolvedValue(undefined);
  setRequest(request);
  const result = enterFullscreen();
  expect(request).toHaveBeenCalledWith({ navigationUI: 'hide' });
  expect(await result).toBe('entered');
  request.mockRejectedValueOnce(new Error('Permission denied'));
  expect(await enterFullscreen()).toBe('declined');
  request.mockImplementationOnce(() => { throw new TypeError('Not allowed'); });
  expect(await enterFullscreen()).toBe('declined');
});

it('tracks keyboard viewport changes, keeps pinch zoom native, updates real bars, and cleans up pending work/listeners', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  setFullscreen(null);
  const adaptive = Object.assign(new EventTarget(), { matches: true });
  const standalone = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal('matchMedia', (query: string) => query.includes('max-width') ? adaptive : standalone);
  const viewport = Object.assign(new EventTarget(), { width: 390, height: 520, scale: 1, offsetTop: 90, offsetLeft: 0 });
  vi.stubGlobal('visualViewport', viewport);
  vi.stubGlobal('innerHeight', 844); vi.stubGlobal('innerWidth', 390);
  let nextFrame = 0;
  const frames = new Map<number, FrameRequestCallback>();
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frames.set(++nextFrame, callback); return nextFrame; });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => { frames.delete(id); });
  const flush = async () => {
    await act(async () => {
      for (const [id, callback] of [...frames]) { frames.delete(id); callback(0); }
    });
  };
  const removeWindow = vi.spyOn(window, 'removeEventListener');
  const removeViewport = vi.spyOn(viewport, 'removeEventListener');
  const removeDocument = vi.spyOn(document, 'removeEventListener');
  const removeAdaptive = vi.spyOn(adaptive, 'removeEventListener');
  const removeStandalone = vi.spyOn(standalone, 'removeEventListener');
  const meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.append(meta);
  const host = document.createElement('div'); document.body.append(host); const root = createRoot(host);
  function Status({ theme }: { theme: 'light' | 'dark' }) {
    const { realSystemBars } = useAdaptiveDisplay(theme);
    const fullscreen = useFullscreen();
    return createElement('output', null, `${realSystemBars}:${fullscreen}`);
  }
  try {
    await act(async () => root.render(createElement(Status, { theme: 'dark' })));
    await flush();
    const html = document.documentElement;
    expect(html.style.getPropertyValue('--visual-height')).toBe('520px');
    expect(html.style.getPropertyValue('--visual-top')).toBe('90px');
    expect(html.dataset.displayMode).toBe('adaptive');
    expect(html.dataset.systemBars).toBe('real');
    expect(host.textContent).toBe('true:false');
    expect(meta.content).toBe('#111317');

    viewport.height = 400; viewport.offsetTop = 120;
    viewport.dispatchEvent(new Event('resize')); viewport.dispatchEvent(new Event('scroll'));
    expect(frames.size).toBe(1);
    await flush();
    expect(html.style.getPropertyValue('--visual-height')).toBe('400px');
    expect(html.style.getPropertyValue('--visual-top')).toBe('120px');

    viewport.scale = 2; viewport.width = 195; viewport.height = 200;
    viewport.dispatchEvent(new Event('resize')); await flush();
    expect(html.style.getPropertyValue('--visual-height')).toBe('844px');
    expect(html.style.getPropertyValue('--visual-width')).toBe('390px');
    expect(html.style.getPropertyValue('--visual-top')).toBe('0px');

    setFullscreen(html);
    await act(async () => document.dispatchEvent(new Event('fullscreenchange')));
    await flush();
    expect(host.textContent).toBe('false:true');
    expect(html.dataset.systemBars).toBe('simulated');
    expect(html.dataset.displayMode).toBe('fullscreen');

    setFullscreen(null); adaptive.matches = false;
    await act(async () => document.dispatchEvent(new Event('fullscreenchange')));
    await flush();
    expect(html.dataset.displayMode).toBe('framed');
    standalone.matches = true; standalone.dispatchEvent(new Event('change')); await flush();
    expect(html.dataset.displayMode).toBe('standalone');
    expect(host.textContent).toBe('true:false');
    await act(async () => root.render(createElement(Status, { theme: 'light' })));
    expect(meta.content).toBe('#f8f8fa');

    viewport.dispatchEvent(new Event('scroll'));
    expect(frames.size).toBe(1);
    await act(async () => root.unmount());
    expect(frames.size).toBe(0);
    expect(removeViewport.mock.calls.map(call => call[0])).toEqual(expect.arrayContaining(['resize', 'scroll']));
    expect(removeWindow.mock.calls.map(call => call[0])).toContain('resize');
    expect(removeDocument.mock.calls.filter(call => call[0] === 'fullscreenchange')).toHaveLength(2);
    expect(removeAdaptive.mock.calls.map(call => call[0])).toContain('change');
    expect(removeStandalone.mock.calls.map(call => call[0])).toContain('change');
    viewport.dispatchEvent(new Event('resize')); window.dispatchEvent(new Event('resize'));
    expect(frames.size).toBe(0);
  } finally { await act(async () => root.unmount()); host.remove(); meta.remove(); }
});
