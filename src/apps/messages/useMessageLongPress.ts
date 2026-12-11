import { useLayoutEffect, useRef } from 'react';
import type { PointerEvent } from 'react';

/** One pending press, with browser scrolling and capture ownership left intact. */
export function useMessageLongPress(threadId: string | null, foreground: boolean, onOpen: (id: string) => void) {
  const pending = useRef<(() => void) | null>(null);
  const cancel = () => { pending.current?.(); };
  useLayoutEffect(() => {
    return () => pending.current?.();
  }, [threadId, foreground]);

  const start = (event: PointerEvent<HTMLElement>, id: string) => {
    cancel();
    const target = event.target as HTMLElement;
    const node = event.currentTarget;
    if (!foreground || !event.isPrimary || event.button !== 0 || target.closest('button,a,input,textarea,select,audio,video')) return;
    const pointerId = event.pointerId, x = event.clientX, y = event.clientY;
    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', end, true);
      window.removeEventListener('pointercancel', end, true);
      window.removeEventListener('lostpointercapture', end, true);
      window.removeEventListener('pointerdown', anotherPointer, true);
      window.removeEventListener('blur', cleanup);
      document.removeEventListener('visibilitychange', visibility);
      document.removeEventListener('scroll', cleanup, true);
      if (pending.current === cleanup) pending.current = null;
    };
    const move = (next: globalThis.PointerEvent) => {
      if (next.pointerId === pointerId && Math.hypot(next.clientX-x, next.clientY-y) > 12) cleanup();
    };
    const end = (next: globalThis.PointerEvent) => { if (next.pointerId === pointerId) cleanup(); };
    const anotherPointer = (next: globalThis.PointerEvent) => { if (next.pointerId !== pointerId) cleanup(); };
    const visibility = () => { if (document.hidden) cleanup(); };
    const timer = window.setTimeout(() => {
      cleanup();
      // Suspension, calls and shell overlays make the app inert before the timer fires.
      if (node.isConnected && !document.hidden && !node.closest('[inert],[hidden],[aria-hidden="true"]')) onOpen(id);
    }, 600);
    pending.current = cleanup;
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);
    window.addEventListener('lostpointercapture', end, true);
    window.addEventListener('pointerdown', anotherPointer, true);
    window.addEventListener('blur', cleanup);
    document.addEventListener('visibilitychange', visibility);
    document.addEventListener('scroll', cleanup, true);
  };
  return { start, cancel };
}
