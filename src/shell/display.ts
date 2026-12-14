import { useEffect, useState } from 'react';

const adaptiveQuery = '(max-width: 1024px), (pointer: coarse)';
const standaloneQuery = '(display-mode: standalone), (display-mode: fullscreen)';
export const isStandalone = () => matchMedia(standaloneQuery).matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
export const isAdaptive = () => matchMedia(adaptiveQuery).matches || isStandalone() || !!document.fullscreenElement;

// Call synchronously inside the originating click: awaiting other work loses
// transient activation on some browsers. Failure never blocks entering Qamar.
export async function enterFullscreen(): Promise<'entered' | 'unsupported' | 'declined'> {
  if (document.fullscreenElement) return 'entered';
  if (!document.documentElement.requestFullscreen || document.fullscreenEnabled === false) return 'unsupported';
  try {
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    return 'entered';
  } catch { return 'declined'; }
}

export function useFullscreen() {
  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const update = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);
  return fullscreen;
}

export function useAdaptiveDisplay(theme: 'light' | 'dark') {
  const [realSystemBars, setRealSystemBars] = useState(() => isAdaptive() && !document.fullscreenElement);
  useEffect(() => {
    const root = document.documentElement;
    const adaptive = matchMedia(adaptiveQuery), standalone = matchMedia(standaloneQuery);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const viewport = window.visualViewport;
        // Pinch zoom remains native: do not reflow the UI to the zoomed viewport.
        const unzoomed = !viewport || Math.abs(viewport.scale - 1) < .02;
        root.style.setProperty('--visual-height', `${unzoomed && viewport ? viewport.height : innerHeight}px`);
        root.style.setProperty('--visual-width', `${unzoomed && viewport ? viewport.width : innerWidth}px`);
        root.style.setProperty('--visual-top', `${unzoomed && viewport ? viewport.offsetTop : 0}px`);
        root.style.setProperty('--visual-left', `${unzoomed && viewport ? viewport.offsetLeft : 0}px`);
        root.dataset.displayMode = document.fullscreenElement ? 'fullscreen' : isStandalone() ? 'standalone' : adaptive.matches ? 'adaptive' : 'framed';
        const real = root.dataset.displayMode !== 'framed' && !document.fullscreenElement;
        root.dataset.systemBars = real ? 'real' : 'simulated';
        setRealSystemBars(real);
      });
    };
    update();
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    window.visualViewport?.addEventListener('scroll', update);
    document.addEventListener('fullscreenchange', update);
    adaptive.addEventListener('change', update); standalone.addEventListener('change', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('scroll', update);
      document.removeEventListener('fullscreenchange', update);
      adaptive.removeEventListener('change', update); standalone.removeEventListener('change', update);
    };
  }, []);
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#111317' : '#f8f8fa');
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  return { realSystemBars };
}
