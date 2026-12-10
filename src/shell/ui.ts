import { useDevice } from '../core/device';
import type { AppId } from '../content';
export const tr = (ar: boolean, en: string, arabic: string) => ar ? arabic : en;
export function appLabel(id: AppId): string {
  const state = useDevice.getState(); const app = state.content.apps.find(a => a.id === id);
  return (state.settings.language === 'ar' ? app?.label.ar : app?.label.en) ?? app?.label.en ?? id;
}
export function relativeTime(created: string, now: string, ar: boolean): string {
  const minutes = Math.max(0, Math.floor((Date.parse(now) - Date.parse(created)) / 60000));
  const formatter = new Intl.RelativeTimeFormat(ar ? 'ar-EG' : 'en-GB', { numeric: 'auto' });
  return minutes < 1 ? tr(ar, 'Now', 'دلوقتي') : minutes < 60 ? formatter.format(-minutes, 'minute') : minutes < 1440 ? formatter.format(-Math.floor(minutes / 60), 'hour') : formatter.format(-Math.floor(minutes / 1440), 'day');
}
