import { useSyncExternalStore } from 'react';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
type InstallState = { available: boolean; installed: boolean; outcome: 'idle' | 'pending' | 'accepted' | 'dismissed' | 'error' };
// Browser fullscreen alone does not mean the site was installed.
const displayModes = ['standalone', 'minimal-ui'].map(mode => window.matchMedia?.(`(display-mode: ${mode})`));
const isInstalled = () => displayModes.some(mode => mode?.matches) || (navigator as Navigator & { standalone?: boolean }).standalone === true;
let promptEvent: InstallPromptEvent | undefined;
let snapshot: InstallState = { available: false, installed: isInstalled(), outcome: 'idle' };
const listeners = new Set<() => void>();
const publish = (patch: Partial<InstallState>) => { snapshot = { ...snapshot, ...patch }; listeners.forEach(listener => listener()); };

// Capture the browser's one-shot event before the player opens Help. The actual
// prompt is invoked synchronously by the install button's user gesture.
window.addEventListener('beforeinstallprompt', event => {
  if (isInstalled()) return;
  event.preventDefault();
  promptEvent = event as InstallPromptEvent;
  publish({ available: true, outcome: 'idle' });
});
window.addEventListener('appinstalled', () => {
  promptEvent = undefined;
  publish({ available: false, installed: true, outcome: 'idle' });
});
for (const media of displayModes) {
  const update = () => publish({ installed: snapshot.installed || isInstalled() });
  if (media?.addEventListener) media.addEventListener('change', update);
  else media?.addListener(update);
}

export const useInstallStatus = () => useSyncExternalStore(listener => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => snapshot);
export function isAppleMobile() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}
export async function requestInstall() {
  const event = promptEvent;
  if (!event || snapshot.installed) return;
  promptEvent = undefined;
  publish({ available: false, outcome: 'pending' });
  try {
    await event.prompt();
    const choice = await event.userChoice;
    if (!snapshot.installed) publish({ outcome: choice.outcome });
  } catch { publish({ outcome: 'error' }); }
}
