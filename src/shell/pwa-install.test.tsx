import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { isAppleMobile, requestInstall, useInstallStatus } from './pwa-install';

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it('captures the install event before Help opens, prompts only from the action, and handles decline, rejection and installation', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div'); document.body.append(host);
  const root = createRoot(host);
  function Status() {
    const state = useInstallStatus();
    return <><output>{JSON.stringify(state)}</output><button onClick={() => void requestInstall()}>Install</button></>;
  }
  const offer = (prompt: () => Promise<void>, outcome: 'accepted' | 'dismissed') => {
    const event = new Event('beforeinstallprompt', { cancelable: true });
    Object.assign(event, { prompt, userChoice: Promise.resolve({ outcome }) });
    window.dispatchEvent(event);
    return event;
  };
  try {
    const declined = vi.fn().mockResolvedValue(undefined);
    const beforeMenu = offer(declined, 'dismissed');
    expect(beforeMenu.defaultPrevented).toBe(true);
    expect(declined).not.toHaveBeenCalled();
    await act(async () => root.render(<Status/>));
    expect(host.textContent).toContain('"available":true');
    await act(async () => { host.querySelector('button')!.click(); host.querySelector('button')!.click(); });
    expect(declined).toHaveBeenCalledTimes(1);
    expect(host.textContent).toContain('"outcome":"dismissed"');

    const rejected = vi.fn().mockRejectedValue(new Error('Browser declined'));
    await act(async () => { offer(rejected, 'dismissed'); });
    await act(async () => host.querySelector('button')!.click());
    expect(host.textContent).toContain('"outcome":"error"');

    const accepted = vi.fn().mockResolvedValue(undefined);
    await act(async () => { offer(accepted, 'accepted'); });
    await act(async () => host.querySelector('button')!.click());
    expect(host.textContent).toContain('"outcome":"accepted"');
    expect(host.textContent).toContain('"installed":false');
    await act(async () => { window.dispatchEvent(new Event('appinstalled')); });
    expect(host.textContent).toContain('"installed":true');
    expect(host.textContent).toContain('"available":false');
    await act(async () => requestInstall());
    expect(accepted).toHaveBeenCalledTimes(1);
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it('offers Apple instructions for both iPhone and iPad desktop user agents', () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)');
  expect(isAppleMobile()).toBe(true);
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)');
  Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, get: () => 5 });
  expect(isAppleMobile()).toBe(true);
  Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, get: () => 0 });
  expect(isAppleMobile()).toBe(false);
});
