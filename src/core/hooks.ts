import { useCallback, useRef } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { AppId } from '../content';
import { useDevice } from './device';

const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
function sameShape(value: unknown, sample: unknown): boolean {
  if (sample === null || sample === undefined) return value === sample || typeof value === 'string';
  if (typeof sample === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (typeof sample !== 'object') return typeof value === typeof sample;
  if (Array.isArray(sample)) return Array.isArray(value) && value.every(item => sample.length ? sameShape(item, sample[0]) : typeof item === 'string');
  return record(value) && Object.entries(sample).every(([key, item]) => sameShape(value[key], item));
}

/** Validate local interaction state before consumers use string/array methods.
 * Content is validated separately; saved routes and drafts are untrusted too.
 */
export function sanitizeAppValue<T>(appId: AppId, key: string, value: unknown, fallback: T): T {
  if (value === undefined) return fallback;
  if (['drafts', 'replyDrafts'].includes(key)) {
    if (!record(value) || Object.values(value).some(item => typeof item !== 'string')) return fallback;
  }
  if (key === 'attachmentDrafts') {
    if (!record(value) || Object.values(value).some(items => !Array.isArray(items) || items.some(item => !record(item) || typeof item.id !== 'string' || typeof item.kind !== 'string' || typeof item.name !== 'string'))) return fallback;
  }
  if (fallback === null && (key === 'compose' || key === 'editor')) {
    const required = key === 'compose' ? ['to', 'subject', 'body'] : ['title', 'location', 'startsAt', 'endsAt', 'notes'];
    if (value === null) return fallback;
    if (!record(value) || !required.every(field => typeof value[field] === 'string') || (value.id !== undefined && typeof value.id !== 'string')) return fallback;
    if (key === 'editor' && (!Number.isFinite(Date.parse(String(value.startsAt))) || !Number.isFinite(Date.parse(String(value.endsAt))))) return fallback;
    return value as T;
  }
  if (!sameShape(value, fallback)) return fallback;
  if (appId === 'browser' && key === 'tabs') {
    const tabs = value as { id: string; history: string[]; position: number }[];
    if (!tabs.length || tabs.some(tab => !tab.history.length || !Number.isInteger(tab.position) || tab.position < 0 || tab.position >= tab.history.length)) return fallback;
  }
  if (key === 'month' && (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value))) return fallback;
  if (key === 'day' && (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)))) return fallback;
  return value as T;
}

export function useAppState<T>(appId: AppId, key: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const defaults = useRef(initial);
  const stored = useDevice(s => s.appState[appId]?.[key]);
  const update = useCallback<Dispatch<SetStateAction<T>>>(next => {
    const state = useDevice.getState();
    const previous = sanitizeAppValue(appId, key, state.appState[appId]?.[key], defaults.current);
    state.setAppValue(appId, key, typeof next === 'function' ? (next as (value: T) => T)(previous) : next);
  }, [appId, key]);
  return [sanitizeAppValue(appId, key, stored, initial), update];
}
