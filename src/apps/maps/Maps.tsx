import { useRef, useState } from 'react';
import { ArrowLeft, Bus, ChevronRight, Clock3, Footprints, History, MapPin, Minus, Navigation, Plus, Search, Star, X } from 'lucide-react';
import { useDevice } from '../../core/device';
import { useAppState } from '../../core/hooks';
import { deviceEvents } from '../../core/events';
import { useVisibleResource } from '../files/useVisibleResource';
import { clampPan, clampZoom, pastVisits, routeFor, searchPlaces } from './model';
import './maps.css';

export function MapsApp({ language }: { language: 'en' | 'ar' }) {
  const content = useDevice(state => state.content);
  const now = useDevice(state => state.now);
  const mutate = useDevice(state => state.mutateContent);
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  const locale = language === 'ar' ? 'ar-EG' : 'en-GB';
  const [storedZoom, setZoom] = useAppState('maps', 'zoom', 1);
  const [storedPan, setPan] = useAppState('maps', 'pan', { x: 0, y: 0 });
  const [query, setQuery] = useAppState('maps', 'query', '');
  const [selected, setSelected] = useAppState<string | null>('maps', 'selected', null);
  const [routeId, setRoute] = useAppState<string | null>('maps', 'route', null);
  const [tab, setTab] = useAppState('maps', 'tab', 'saved');
  const [history, setHistory] = useAppState<string[]>('maps', 'history', []);
  const [dragPan, setDragPan] = useState<{ x: number; y: number } | null>(null);
  const drag = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const zoom = clampZoom(storedZoom);
  const pan = dragPan ?? clampPan(storedPan);
  const place = content.mapPlaces.find(item => item.id === selected);
  const route = routeFor(content, routeId);
  const visits = pastVisits(content, now);
  const matches = searchPlaces(content.mapPlaces, query);
  const from = content.mapPlaces.find(item => item.id === route?.fromPlaceId);
  const to = content.mapPlaces.find(item => item.id === route?.toPlaceId);
  const choose = (id: string) => { setRoute(null); setSelected(id); setQuery(''); };
  const category = (name: string) => ({ Cafe: t('Cafe', 'كافيه'), University: t('University', 'جامعة'), Bakery: t('Bakery', 'مخبز'), Transit: t('Transit', 'مواصلات'), Library: t('Library', 'مكتبة'), Park: t('Park', 'حديقة'), Shop: t('Shop', 'متجر') }[name] ?? name);
  const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', timeZone: content.system.timezone });
  const time = (iso: string) => new Date(iso).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', timeZone: content.system.timezone });
  useVisibleResource('maps', place?.id, !!place && !route, () => {
    setHistory(items => [place!.id, ...items.filter(id => id !== place!.id)].slice(0, 8));
    deviceEvents.emit({ type: 'PLACE_VIEWED', resourceId: place!.id, at: useDevice.getState().now });
  });
  useVisibleResource('maps', route?.id, !!route, () => deviceEvents.emit({ type: 'ROUTE_VIEWED', resourceId: route!.id, at: useDevice.getState().now }));
  useVisibleResource('maps', 'visit-timeline', tab === 'timeline' && !place && !route && !query, () => deviceEvents.emit({ type: 'LOCATION_HISTORY_VIEWED', resourceId: 'visit-timeline', at: useDevice.getState().now }));
  const finishDrag = () => { if (drag.current && dragPan) setPan(dragPan); drag.current = null; setDragPan(null); };
  const listed = query ? matches : tab === 'all' ? content.mapPlaces : content.mapPlaces.filter(item => item.favorite);
  return <div className="qamar-maps">
    <div className="district-map" role="region" aria-label={t('Campus district map. Drag or use arrow keys to pan.', 'خريطة حي الجامعة. اسحب أو استخدم الأسهم للتحريك.')} tabIndex={0}
      onKeyDown={event => {
        if (event.target !== event.currentTarget || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault(); setPan(clampPan({ x: pan.x + (event.key === 'ArrowLeft' ? 30 : event.key === 'ArrowRight' ? -30 : 0), y: pan.y + (event.key === 'ArrowUp' ? 30 : event.key === 'ArrowDown' ? -30 : 0) }));
      }}
      onPointerDown={event => { if ((event.target as Element).closest('button') || event.button !== 0) return; event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y }; }}
      onPointerMove={event => { if (drag.current) setDragPan(clampPan({ x: drag.current.panX + event.clientX - drag.current.x, y: drag.current.panY + event.clientY - drag.current.y })); }}
      onPointerUp={finishDrag} onPointerCancel={() => { drag.current = null; setDragPan(null); }}>
      <div className="district-map-art" style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})` }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <rect width="100" height="100" className="map-ground"/>
          <path d="M90-4C85 15 89 25 87 40S79 64 83 79s4 18 1 25" className="district-canal"/>
          <path d="M82-4C77 19 81 29 79 40s-7 22-6 34" className="canal-bank"/>
          <g className="district-blocks">{[[6,9,11,15],[24,10,13,12],[41,10,18,12],[63,12,14,12],[5,28,12,12],[25,27,12,13],[41,27,19,12],[5,49,10,13],[26,50,11,11],[41,50,17,10],[69,51,10,8],[5,69,12,15],[22,68,9,17],[39,68,18,12],[62,69,13,17],[22,89,17,8],[43,86,14,10]].map(([x,y,w,h], index) => <g key={index}>
            <rect x={x} y={y} width={w} height={h} rx=".7"/>
            <g className="district-buildings">
              <rect x={x+.8} y={y+.8} width={w*.43-.8} height={h*.48-.8} rx=".35"/>
              <rect x={x+w*.55} y={y+.8} width={w*.45-.8} height={h*.48-.8} rx=".35"/>
              <rect x={x+.8} y={y+h*.57} width={w*.43-.8} height={h*.43-.8} rx=".35"/>
              <rect x={x+w*.55} y={y+h*.57} width={w*.45-.8} height={h*.43-.8} rx=".35"/>
            </g>
          </g>)}</g>
          <path d="M43 34h16v9H43z M59 46h13v14H59z M43 70h13v8H43z" className="district-park"/>
          <g className="district-park-paths"><path d="M45 35.5H57V41H45Z M61 48H70V58H61Z M45 71.5H54V76.5H45Z"/></g>
          <g className="district-trees">{[[44.5,36],[44.5,40],[56,36],[56,40],[62,49],[69,49],[62,57],[69,57],[46,73],[53,75]].map(([x,y],index)=><circle key={index} cx={x} cy={y} r=".65"/>)}</g>
          <g className="district-streets"><path d="M0 45H100 M20 0V100 M65 0V100 M0 64H84 M0 25H85 M0 87H85 M39 0V100 M0 6H90"/></g>
          <g className="district-lanes"><path d="M0 45H100 M20 0V100 M65 0V100 M0 64H84 M0 25H85 M0 87H85 M39 0V100 M0 6H90"/></g>
          <path d="M0 54H25L39 45H90" className="district-transit"/>
          {route && <><polyline points={route.points.map(point => `${point.x},${point.y}`).join(' ')} className="district-route-under"/><polyline points={route.points.map(point => `${point.x},${point.y}`).join(' ')} className={`district-route ${route.mode}`}/></>}
          <text x="46" y="18" className="district-label">{t('North court', 'الساحة الشمالية')}</text><text x="49" y="83" className="district-label">{t('Market lane', 'شارع السوق')}</text><text x="68" y="36" className="district-label">{t('Canal Walk', 'ممشى القناة')}</text>
        </svg>
        {content.mapPlaces.map(item => <button className={`district-pin ${item.id === selected || item.id === route?.toPlaceId ? 'selected' : ''}`} key={item.id} style={{ left: `${item.x}%`, top: `${item.y}%` }} aria-label={item.name} aria-pressed={item.id === selected} onClick={() => choose(item.id)}><MapPin size={25} fill="currentColor"/><span dir="auto">{item.name}</span></button>)}
      </div>
      <div className="map-scale" aria-hidden="true"><span/>{new Intl.NumberFormat(locale).format(Math.round(500 / zoom))} {t('m', 'م')}</div>
    </div>
    <label className="district-search"><Search size={19}/><input aria-label={t('Search places', 'بحث عن أماكن')} placeholder={t('Search places', 'بحث عن أماكن')} value={query} onChange={event => { setQuery(event.target.value); setSelected(null); setRoute(null); }}/>{query && <button aria-label={t('Clear search', 'مسح البحث')} onClick={() => setQuery('')}><X size={18}/></button>}</label>
    <div className="district-controls"><button aria-label={t('Zoom in', 'تكبير')} disabled={zoom >= 2.2} onClick={() => setZoom(clampZoom(zoom + .2))}><Plus size={20}/></button><button aria-label={t('Zoom out', 'تصغير')} disabled={zoom <= .85} onClick={() => setZoom(clampZoom(zoom - .2))}><Minus size={20}/></button><button aria-label={t('Reset map', 'إعادة الخريطة')} onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}><Navigation size={19}/></button></div>
    <section className="district-sheet" aria-label={t('Place details', 'تفاصيل المكان')}>
      {route ? <><button className="inline-back" onClick={() => setRoute(null)}><ArrowLeft size={18}/>{t('Place', 'المكان')}</button><p className="map-eyebrow">{t('Route preview · planned journey', 'معاينة الطريق · رحلة مخططة')}</p><h2 dir="auto">{to?.name}</h2><p dir="auto">{t('From', 'من')} {from?.name}</p><div className="district-route-summary">{route.mode === 'walk' ? <Footprints/> : <Bus/>}<strong>{route.durationMinutes} {t('min', 'دقيقة')}</strong><span>{route.distanceKm} {t('km', 'كم')} · {route.mode === 'walk' ? t('Walk', 'مشي') : t('Walk + shuttle', 'مشي + حافلة')}</span></div><ol className="district-steps"><li dir="auto">{from?.name}</li><li>{route.mode === 'walk' ? t('Follow North Court lane', 'اتبع شارع الساحة الشمالية') : t('Campus shuttle along Library Lane', 'حافلة الجامعة عبر شارع المكتبة')}</li><li dir="auto">{to?.name}</li></ol></> : place ? <>
        <div className="district-sheet-heading"><button className="inline-back" onClick={() => setSelected(null)}><ArrowLeft size={18}/>{t('Places', 'الأماكن')}</button><button aria-label={t('Close place', 'إغلاق المكان')} onClick={() => setSelected(null)}><X size={19}/></button></div><h2 dir="auto">{place.name}</h2><p className="map-eyebrow">{category(place.category)}</p><p dir="auto">{place.address}</p><button className="district-save" aria-pressed={!!place.favorite} onClick={() => mutate(draft => { const target = draft.mapPlaces.find(item => item.id === place.id); if (target) target.favorite = !target.favorite; })}><Star size={18} fill={place.favorite ? 'currentColor' : 'none'}/>{place.favorite ? t('Saved favorite', 'محفوظ بالمفضلة') : t('Save favorite', 'إضافة للمفضلة')}</button>
        {(content.mapRoutes ?? []).filter(item => item.toPlaceId === place.id || item.fromPlaceId === place.id).map(item => <button className="district-list-row route-choice" key={item.id} onClick={() => setRoute(item.id)}><Navigation size={18}/><span>{t('View route', 'عرض الطريق')}<small dir="auto">{content.mapPlaces.find(p => p.id === item.fromPlaceId)?.name} · {item.durationMinutes} {t('min', 'دقيقة')}</small></span><ChevronRight size={18}/></button>)}
        {visits.filter(visit => visit.placeId === place.id).map(visit => <p className="district-last-visit" key={visit.id}><Clock3 size={16}/><span>{t('Past visit', 'زيارة سابقة')} · {date(visit.arrivedAt)}<small>{time(visit.arrivedAt)}–{time(visit.departedAt)}</small></span></p>)}
      </> : <>
        {!query && <nav className="district-tabs" aria-label={t('Map lists', 'قوائم الخريطة')}>{[['saved','Saved','المحفوظة'],['all','Explore','استكشاف'],['timeline','Visits','الزيارات']].map(([id,en,ar]) => <button aria-pressed={tab === id} key={id} onClick={() => setTab(id)}>{id === 'timeline' && <History size={16}/>} {t(en, ar)}</button>)}</nav>}
        {query ? <h2>{t('Search results', 'نتائج البحث')}</h2> : tab === 'timeline' ? <><p className="map-eyebrow">{t('Past visits', 'الزيارات السابقة')}</p>{visits.map(visit => <button className="district-list-row" key={visit.id} onClick={() => choose(visit.placeId)}><Clock3 size={18}/><span dir="auto">{content.mapPlaces.find(item => item.id === visit.placeId)?.name}<small>{date(visit.arrivedAt)} · {time(visit.arrivedAt)}–{time(visit.departedAt)}</small></span><ChevronRight size={17}/></button>)}{!visits.length && <p className="district-empty">{t('No recorded visits', 'لا توجد زيارات مسجلة')}</p>}</> : null}
        {(query || tab !== 'timeline') && <>{listed.map(item => <button className="district-list-row map-place-row" key={item.id} onClick={() => choose(item.id)}><MapPin size={18}/><span dir="auto">{item.name}<small>{category(item.category)} · {item.address}</small></span><ChevronRight size={17}/></button>)}{!listed.length && <p className="district-empty">{query ? t('No places found', 'لا توجد أماكن مطابقة') : t('Save a place to find it here', 'احفظ مكان عشان تلاقيه هنا')}</p>}
          {!query && history.length > 0 && <><h3>{t('Recently viewed', 'شوفتها مؤخرًا')}</h3>{history.filter(id => content.mapPlaces.some(item => item.id === id)).map(id => <button className="district-recent" key={id} onClick={() => choose(id)}>{content.mapPlaces.find(item => item.id === id)?.name}</button>)}</>}
        </>}
      </>}
    </section>
  </div>;
}
