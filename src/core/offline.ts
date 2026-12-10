import { useSyncExternalStore } from 'react';
import { retryPersistence } from './device';
type OfflineStatus = { status: 'not-started' | 'loading' | 'ready' | 'error' | 'unsupported'; completed: number; total: number; updateAvailable: boolean; error?: string };
let snapshot: OfflineStatus = { status: 'not-started', completed: 0, total: 0, updateAvailable: false };
let registration: ServiceWorkerRegistration | undefined;
const listeners = new Set<() => void>();
const publish = (patch: Partial<OfflineStatus>) => { snapshot = { ...snapshot, ...patch }; listeners.forEach(fn => fn()); };
export const useOfflineStatus = () => useSyncExternalStore(fn => { listeners.add(fn); return () => { listeners.delete(fn); }; }, () => snapshot);
async function inspect() {
  if (!registration) return;
  publish({ updateAvailable: !!registration.waiting });
  const worker = registration.active ?? registration.installing ?? registration.waiting;
  if (!worker) return;
  const channel = new MessageChannel();
  const timeout = setTimeout(() => { channel.port1.close(); if (snapshot.status !== 'ready') publish({ status: 'error', error: 'Offline cache could not be verified. Retry after installation finishes.' }); }, 8000);
  channel.port1.onmessage = e => {
    clearTimeout(timeout); channel.port1.close();
    const d = e.data as { ready?: boolean; completed?: number; total?: number; error?: string };
    if (typeof d.completed !== 'number' || typeof d.total !== 'number') return;
    publish({ status: d.ready ? 'ready' : d.error ? 'error' : 'loading', completed: d.completed, total: d.total, error: d.error });
  };
  worker.postMessage({ type: 'QAMAR_CACHE_STATUS' }, [channel.port2]);
}
export async function retryOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) { publish({ status: 'unsupported', error: 'Offline cache is available in the optimized preview over localhost or HTTPS.' }); return; }
  publish({ status: 'loading', error: undefined });
  try {
    registration = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL });
    registration.addEventListener('updatefound', () => {
      const worker = registration?.installing;
      worker?.addEventListener('statechange', () => { if (worker.state === 'installed' || worker.state === 'activated') void inspect(); });
    });
    await registration.update();
    // An unchanged worker does not reinstall after browser eviction. Explicitly
    // refill missing entries before reporting readiness for this build.
    if (registration.active) {
      const channel = new MessageChannel();
      const timeout = setTimeout(() => channel.port1.close(), 8000);
      channel.port1.onmessage = () => { clearTimeout(timeout); channel.port1.close(); void inspect(); };
      registration.active.postMessage({ type: 'QAMAR_REPAIR_CACHE' }, [channel.port2]);
    }
    void inspect();
  } catch (error) { publish({ status: 'error', error: error instanceof Error ? error.message : 'Offline cache unavailable' }); }
}
export async function applyOfflineUpdate() {
  if (!registration?.waiting || !retryPersistence()) return;
  const channel = new MessageChannel();
  channel.port1.onmessage = event => {
    channel.port1.close();
    if (event.data?.clients !== 1) { publish({ error: 'Close other Qamar tabs before updating.' }); return; }
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    registration?.waiting?.postMessage({ type: 'QAMAR_ACTIVATE' });
  };
  registration.waiting.postMessage({ type: 'QAMAR_CLIENT_COUNT' }, [channel.port2]);
}
/** Scope is the deployed application URL. No origin-wide cache deletion. */
export function registerOfflineSupport() {
  if (!('serviceWorker' in navigator)) { publish({ status: 'unsupported' }); return; }
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.data?.type === 'QAMAR_CACHE_PROGRESS') publish({ status: event.data.error ? 'error' : event.data.ready ? 'ready' : 'loading', completed: event.data.completed, total: event.data.total, error: event.data.error });
  });
  const register = () => { void retryOffline(); };
  if (document.readyState === 'complete') register(); else window.addEventListener('load', register, { once: true });
  window.addEventListener('online', () => { void inspect(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void inspect(); });
}
