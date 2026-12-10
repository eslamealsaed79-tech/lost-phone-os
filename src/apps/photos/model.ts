import type { PhotoAsset } from '../../content';
import { normalizeSearch } from '../../core/access';

export function photoCollection(photos: PhotoAsset[], collection: string, query = ''): PhotoAsset[] {
  const normalized = normalizeSearch(query.trim());
  return photos.filter(photo => {
    if (collection === 'deleted' ? !photo.deleted : !!photo.deleted) return false;
    if (collection === 'favorites' && !photo.favorite) return false;
    if (collection === 'videos' && photo.kind !== 'video') return false;
    if (collection === 'screenshots' && photo.category !== 'screenshot') return false;
    if (!['library', 'favorites', 'videos', 'screenshots', 'deleted', 'albums'].includes(collection) && !photo.albumIds.includes(collection)) return false;
    return !normalized || normalizeSearch(`${photo.alt} ${photo.caption ?? ''} ${photo.location ?? ''}`).includes(normalized);
  }).sort((a, b) => Date.parse(b.capturedAt) - Date.parse(a.capturedAt));
}

export function groupPhotosByDay(photos: PhotoAsset[], timezone: string): { date: string; photos: PhotoAsset[] }[] {
  const groups = new Map<string, PhotoAsset[]>();
  for (const photo of photos) {
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(photo.capturedAt));
    const existing = groups.get(day) ?? [];
    groups.set(day, [...existing, photo]);
  }
  return [...groups].map(([date, items]) => ({ date, photos: items }));
}

export const clipDuration = (seconds: number | undefined): string => {
  const total = Math.max(0, Math.floor(seconds ?? 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};
