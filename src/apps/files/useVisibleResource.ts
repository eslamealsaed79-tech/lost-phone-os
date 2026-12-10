import { useEffect, useRef, useState } from 'react';
import type { AppId } from '../../content';
import { useDevice } from '../../core/device';

/** Effect after a mounted authorized foreground view; never an intent/click event. */
export function useVisibleResource(appId: AppId, resourceId: string | undefined, ready: boolean, onVisible: () => void): void {
  const foreground = useDevice(state => state.current === appId && !state.locked);
  const sessionId = useDevice(state => state.sessionId);
  const [visible, setVisible] = useState(() => document.visibilityState !== 'hidden');
  const callback = useRef(onVisible);
  useEffect(() => { callback.current = onVisible; });
  const occurrence = useRef<string | null>(null);
  useEffect(() => {
    const update = () => setVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  useEffect(() => {
    if (!foreground || !visible || !ready || !resourceId) { occurrence.current = null; return; }
    const key = `${sessionId}:${appId}:${resourceId}`;
    if (occurrence.current === key) return;
    occurrence.current = key;
    callback.current();
  }, [foreground, visible, ready, resourceId, sessionId, appId]);
}
