import type { DeviceContentPackage, MapPlace } from '../../content';
import { normalizeSearch } from '../../core/communications';

export type MapRoute = NonNullable<DeviceContentPackage['mapRoutes']>[number];
export type MapVisit = NonNullable<DeviceContentPackage['mapVisits']>[number];
export const clampZoom = (zoom: number) => Math.max(.85, Math.min(2.2, zoom));
export const clampPan = (pan: { x: number; y: number }) => ({ x: Math.max(-180, Math.min(180, pan.x)), y: Math.max(-180, Math.min(180, pan.y)) });
export const searchPlaces = (places: MapPlace[], query: string) => places.filter(place => normalizeSearch(`${place.name} ${place.category} ${place.address}`).includes(normalizeSearch(query)));
/** Only authored, completed visits belong to history. Viewing a map is not a visit. */
export function pastVisits(content: DeviceContentPackage, now: string): MapVisit[] {
  const instant = Date.parse(now);
  return (content.mapVisits ?? []).filter(visit => content.mapPlaces.some(place => place.id === visit.placeId)
    && Date.parse(visit.arrivedAt) <= Date.parse(visit.departedAt) && Date.parse(visit.departedAt) <= instant)
    .slice().sort((a, b) => Date.parse(b.arrivedAt) - Date.parse(a.arrivedAt));
}
export function routeFor(content: DeviceContentPackage, id: string | null): MapRoute | undefined {
  const route = content.mapRoutes?.find(item => item.id === id);
  if (!route || !content.mapPlaces.some(place => place.id === route.fromPlaceId) || !content.mapPlaces.some(place => place.id === route.toPlaceId)) return;
  if (!(route.durationMinutes > 0 && route.distanceKm > 0) || route.points.length < 2 || route.points.some(point => !Number.isFinite(point.x) || !Number.isFinite(point.y))) return;
  return route;
}
