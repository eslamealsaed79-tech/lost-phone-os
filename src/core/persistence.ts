export const DEVICE_STATE_VERSION = 1;
export const DEVICE_STATE_KEY = 'nileos-device-state';

export interface PersistedDeviceState<T> {
  version: number;
  savedAt: string;
  value: T;
}

/** Malformed or outdated state safely falls back to the supplied defaults. */
export function readDeviceState<T>(
  storage: Pick<Storage, 'getItem'>,
  fallback: T,
  key = DEVICE_STATE_KEY,
): T {
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedDeviceState<T>>;
    if (parsed.version !== DEVICE_STATE_VERSION || !('value' in parsed)) return fallback;
    return parsed.value as T;
  } catch {
    return fallback;
  }
}

export function writeDeviceState<T>(
  storage: Pick<Storage, 'setItem'>,
  value: T,
  key = DEVICE_STATE_KEY,
  now = new Date(),
): void {
  const record: PersistedDeviceState<T> = {
    version: DEVICE_STATE_VERSION,
    savedAt: now.toISOString(),
    value,
  };
  storage.setItem(key, JSON.stringify(record));
}
