import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Folder, Heart, Info, Plus, Search, Share2, Trash2, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { MessageAttachment, PhotoAsset } from '../../content';
import { useDevice } from '../../core/device';
import { deviceEvents } from '../../core/events';
import { useAppState } from '../../core/hooks';
import { mediaUrl, registerMediaElement } from '../../core/media';
import { sendMessage } from '../../core/communications-runtime';
import { ResourceDialog } from '../files/ResourceControls';
import { useVisibleResource } from '../files/useVisibleResource';
import { clipDuration, groupPhotosByDay, photoCollection } from './model';
import './photos.css';

export function Photos() {
  const content = useDevice(state => state.content);
  const ar = useDevice(state => state.settings.language === 'ar');
  const sessionId = useDevice(state => state.sessionId);
  const foreground = useDevice(state => state.current === 'photos' && !state.locked);
  const [selected, setSelected] = useAppState<string | null>('photos', 'selected', null);
  const [collection, setCollection] = useAppState('photos', 'collection', 'library');
  const [query, setQuery] = useAppState('photos', 'query', '');
  const [layout, setLayout] = useAppState('photos', 'galleryLayout', 'grid');
  const byDay = layout === 'day';
  const [selecting, setSelecting] = useState(false);
  const [selectionState, setSelectionState] = useState<{ session: string; ids: string[] }>({ session: sessionId, ids: [] });
  const selection = selectionState.session === sessionId ? selectionState.ids : [];
  const setSelection = (ids: string[]) => setSelectionState({ session: sessionId, ids });
  const [dialog, setDialog] = useState<'album' | 'createAlbum' | 'share' | null>(null);
  const [albumName, setAlbumName] = useState('');
  const [status, setStatus] = useState('');
  const t = (en: string, arabic: string) => ar ? arabic : en;
  const photos = photoCollection(content.photos, collection, query);
  const photo = content.photos.find(item => item.id === selected);
  const mutate = useDevice.getState().mutateContent;
  const choose = (photoId: string) => { setSelected(photoId); setStatus(''); };
  const move = (delta: number) => {
    const sequence = photos.length ? photos : content.photos.filter(item => !item.deleted);
    const index = sequence.findIndex(item => item.id === selected);
    if (sequence.length) choose(sequence[(index + delta + sequence.length) % sequence.length].id);
  };
  const changePhotos = (ids: string[], operation: (photo: PhotoAsset) => void) => mutate(draft => draft.photos.filter(item => ids.includes(item.id)).forEach(operation));
  const moveToAlbum = (albumId: string) => {
    const ids = photo ? [photo.id] : selection;
    mutate(draft => {
      const target = draft.albums.find(item => item.id === albumId);
      if (!target) return;
      draft.photos.filter(item => ids.includes(item.id)).forEach(item => { item.albumIds = [...new Set([...item.albumIds, albumId])]; });
      target.photoIds = [...new Set([...target.photoIds, ...ids])];
    });
    setDialog(null); setSelection([]); setStatus(t('Added to album', 'اتضافت للألبوم'));
  };
  const share = (conversationId: string) => {
    if (!photo || photo.deleted) return;
    const state = useDevice.getState();
    const attachment: MessageAttachment = { id: crypto.randomUUID(), kind: photo.kind === 'video' ? 'video' : 'image', name: photo.caption ?? photo.alt, src: photo.src, photoId: photo.id, durationSeconds: photo.durationSeconds };
    const ok = sendMessage({ id: crypto.randomUUID(), conversationId, senderId: content.owner.id, createdAt: state.now, status: 'queued', attachments: [attachment] });
    if (ok) { setDialog(null); state.setAppValue('messages', 'selected', conversationId); state.openApp('messages'); }
    else setStatus(t('Could not send. Please try again.', 'مقدرتش أبعتها. جرب تاني.'));
  };
  const dialogs = foreground && dialog ? <ResourceDialog title={dialog === 'share' ? t('Send in Messages', 'إرسال في الرسائل') : dialog === 'createAlbum' ? t('New album', 'ألبوم جديد') : t('Add to album', 'إضافة لألبوم')} onClose={() => setDialog(null)}>
    {dialog === 'share' ? <div className="photo-share-list">{content.conversations.filter(item => item.channel !== 'midan').map(item => {
      const person = content.contacts.find(contact => item.participantIds.includes(contact.id));
      return <button key={item.id} onClick={() => share(item.id)}>{ar ? item.titleAr ?? item.title ?? person?.nameAr : item.title ?? person?.name}</button>;
    })}</div> : dialog === 'createAlbum' ? <>
      <label>{t('Album name', 'اسم الألبوم')}<input aria-label={t('Album name', 'اسم الألبوم')} dir="auto" maxLength={100} value={albumName} onChange={event => setAlbumName(event.target.value)} /></label>
      <button disabled={!albumName.trim()} onClick={() => {
        const id = crypto.randomUUID(); mutate(draft => draft.albums.push({ id, title: albumName.trim(), photoIds: [], kind: 'album' }));
        setAlbumName(''); setDialog(null); setCollection(id);
      }}>{t('Create album', 'إنشاء ألبوم')}</button>
    </> : <div className="photo-share-list">{content.albums.filter(item => item.kind === 'album').map(item => <button key={item.id} onClick={() => moveToAlbum(item.id)}>{ar ? item.titleAr ?? item.title : item.title}</button>)}</div>}
    <div className="resource-dialog-actions"><button onClick={() => setDialog(null)}>{t('Cancel', 'إلغاء')}</button></div>
  </ResourceDialog> : null;
  if (selected && !photo) return <div className="photo-missing" role="status"><p>{t('This item is no longer in the library.', 'العنصر ده مبقاش في المكتبة.')}</p><button onClick={() => setSelected(null)}>{t('Back to Photos', 'رجوع للصور')}</button></div>;
  if (photo) return <><PhotoViewer key={`${sessionId}:${photo.id}`} photo={photo} onClose={() => setSelected(null)} onPrevious={() => move(-1)} onNext={() => move(1)}
    onFavorite={() => changePhotos([photo.id], item => { item.favorite = !item.favorite; })}
    onDelete={() => { changePhotos([photo.id], item => { item.deleted = !item.deleted; }); setSelected(null); }}
    onAlbum={() => setDialog('album')} onShare={() => setDialog('share')} />{dialogs}</>;
  const groups = groupPhotosByDay(photos, content.system.timezone);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: content.system.timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(useDevice.getState().now));
  const albums = [
    { id: 'favorites', title: t('Favorites', 'المفضلة'), photos: photoCollection(content.photos, 'favorites') },
    { id: 'videos', title: t('Videos', 'فيديوهات'), photos: photoCollection(content.photos, 'videos') },
    { id: 'screenshots', title: t('Screenshots', 'لقطات الشاشة'), photos: photoCollection(content.photos, 'screenshots') },
    { id: 'deleted', title: t('Recently deleted', 'المحذوفة مؤخرًا'), photos: photoCollection(content.photos, 'deleted') },
    ...content.albums.filter(item => item.kind === 'album').map(item => ({ id: item.id, title: ar ? item.titleAr ?? item.title : item.title, photos: photoCollection(content.photos, item.id) })),
  ];
  return <div className="photos-view qamar-photos">
    <div className="photos-tabs"><button className={collection !== 'albums' ? 'active' : ''} onClick={() => { setCollection('library'); setQuery(''); }}>{t('Library', 'المكتبة')}</button>
      <button className={collection === 'albums' ? 'active' : ''} onClick={() => { setCollection('albums'); setQuery(''); }}>{t('Albums', 'الألبومات')}</button>
      <button onClick={() => { setSelecting(value => !value); setSelection([]); }}>{selecting ? t('Done', 'تم') : t('Select', 'تحديد')}</button>
      {collection === 'albums' && <button aria-label={t('New album', 'ألبوم جديد')} onClick={() => setDialog('createAlbum')}><Plus size={19} /></button>}</div>
    <div className="photos-search"><Search size={18} /><input aria-label={t('Search photos', 'بحث في الصور')} placeholder={t('Search photos and places', 'بحث في الصور والأماكن')} value={query} onChange={event => setQuery(event.target.value)} /></div>
    <p className="photos-status" role="status">{status}</p>
    {collection === 'albums' ? <div className="photo-albums-grid">{albums.map(album => {
      const cover = album.photos[0];
      return <button key={album.id} onClick={() => setCollection(album.id)}>{cover ? <img src={mediaUrl(cover.posterSrc ?? cover.src)} alt="" /> : <span className="empty-album"><Folder /></span>}
        <b>{album.title}</b><span>{album.photos.length}</span></button>;
    })}</div> : <>
      <div className="section-title-row"><b>{collection === 'library' ? t('All photos', 'كل الصور') : albums.find(item => item.id === collection)?.title ?? t('Album', 'ألبوم')}</b><span>{photos.length} {t('items', 'عنصر')}</span></div>
      {photos.length > 0 && <div className="photo-layout-toggle" role="group" aria-label={t('Gallery layout', 'طريقة عرض الصور')}>
        <button aria-pressed={!byDay} onClick={() => setLayout('grid')}>{t('Grid', 'شبكة')}</button>
        <button aria-pressed={byDay} onClick={() => setLayout('day')}>{t('By day', 'حسب اليوم')}</button>
      </div>}
      {byDay ? groups.map(group => <section className="photo-day" key={group.date}><h3>{group.date === today ? t('Today', 'النهارده') : new Date(`${group.date}T12:00:00`).toLocaleDateString(ar ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</h3>
        <div className="photo-grid">{group.photos.map(item => <PhotoTile key={item.id} photo={item} selecting={selecting} selected={selection.includes(item.id)} onOpen={() => selecting ? setSelection(selection.includes(item.id) ? selection.filter(value => value !== item.id) : [...selection, item.id]) : choose(item.id)} />)}</div>
      </section>) : <div className="photo-grid photo-continuous-grid">{photos.map(item => <PhotoTile key={item.id} photo={item} selecting={selecting} selected={selection.includes(item.id)} onOpen={() => selecting ? setSelection(selection.includes(item.id) ? selection.filter(value => value !== item.id) : [...selection, item.id]) : choose(item.id)} />)}</div>}
      {!photos.length && <p className="empty-state">{t('No media in this collection', 'مفيش صور أو فيديوهات هنا')}</p>}
      {collection === 'deleted' && <p className="photo-delete-policy">{t('Items stay recoverable here until you reset the local phone.', 'العناصر بتفضل قابلة للاسترجاع هنا لحد ما تعيد ضبط الموبايل المحلي.')}</p>}
      {selecting && selection.length > 0 && <div className="photo-selection-actions"><span>{selection.length} {t('selected', 'محدد')}</span>
        <button onClick={() => { changePhotos(selection, item => { item.favorite = true; }); setSelection([]); }}>{t('Favorite selected', 'إضافة للمفضلة')}</button>
        <button onClick={() => setDialog('album')}>{t('Add to album', 'إضافة لألبوم')}</button>
        <button onClick={() => { changePhotos(selection, item => { item.deleted = collection !== 'deleted'; }); setSelection([]); }}>{collection === 'deleted' ? t('Restore selected', 'استرجاع المحدد') : t('Delete selected', 'حذف المحدد')}</button></div>}
    </>}{dialogs}
  </div>;
}

function PhotoTile({ photo, selecting, selected, onOpen }: { photo: PhotoAsset; selecting: boolean; selected: boolean; onOpen: () => void }) {
  const [failed, setFailed] = useState(false);
  return <button aria-label={photo.alt} aria-pressed={selecting ? selected : undefined} onClick={onOpen}>
    {failed ? <span className="photo-tile-error">!</span> : <img src={mediaUrl(photo.posterSrc ?? photo.src)} alt={photo.alt} loading="lazy" onError={() => setFailed(true)} />}
    {photo.kind === 'video' && <span className="photo-video-duration">▶ {clipDuration(photo.durationSeconds)}</span>}
    {selecting && <span className="selection-check">{selected ? '✓' : '○'}</span>}
  </button>;
}

function PhotoViewer({ photo, onClose, onPrevious, onNext, onFavorite, onDelete, onAlbum, onShare }: {
  photo: PhotoAsset; onClose: () => void; onPrevious: () => void; onNext: () => void; onFavorite: () => void; onDelete: () => void; onAlbum: () => void; onShare: () => void;
}) {
  const ar = useDevice(state => state.settings.language === 'ar');
  const sessionId = useDevice(state => state.sessionId);
  const foreground = useDevice(state => state.current === 'photos' && !state.locked);
  const timezone = useDevice(state => state.content.system.timezone);
  const [zoom, setZoom] = useState(1);
  const [info, setInfo] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const origin = useRef<{ x: number; distance?: number; zoom: number } | null>(null);
  const t = (en: string, arabic: string) => ar ? arabic : en;
  useVisibleResource('photos', photo.id, loaded && !error && photo.kind !== 'video', () => deviceEvents.emit({ type: 'PHOTO_VIEWED', photoId: photo.id, at: useDevice.getState().now }));
  useEffect(() => {
    if (!video) return;
    return registerMediaElement(video, { id: photo.id, title: photo.caption ?? photo.alt, sessionId, kind: 'video' });
  }, [video, photo.id, photo.caption, photo.alt, sessionId]);
  useEffect(() => { if (!foreground) video?.pause(); }, [foreground, video]);
  return <div className="photo-viewer qamar-photo-viewer" tabIndex={0} onKeyDown={event => {
    if (event.target instanceof HTMLButtonElement || event.target instanceof HTMLVideoElement) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); onPrevious(); }
    if (event.key === 'ArrowRight') { event.preventDefault(); onNext(); }
    if (event.key === '+' || event.key === '=') setZoom(value => Math.min(4, value + .5));
    if (event.key === '-') setZoom(value => Math.max(1, value - .5));
  }}>
    <div className="photo-pan" onDoubleClick={() => { if (photo.kind !== 'video') setZoom(value => value === 1 ? 2 : 1); }}
      onTouchStart={event => { origin.current = { x: event.touches[0].clientX, zoom, distance: event.touches.length === 2 ? Math.hypot(event.touches[0].clientX - event.touches[1].clientX, event.touches[0].clientY - event.touches[1].clientY) : undefined }; }}
      onTouchMove={event => { if (photo.kind !== 'video' && origin.current?.distance && event.touches.length === 2) {
        const distance = Math.hypot(event.touches[0].clientX - event.touches[1].clientX, event.touches[0].clientY - event.touches[1].clientY);
        setZoom(Math.max(1, Math.min(4, origin.current.zoom * distance / origin.current.distance)));
      } }} onTouchEnd={event => { const start = origin.current; origin.current = null; if (!start || start.distance || zoom !== 1 || !event.changedTouches[0]) return;
        const delta = event.changedTouches[0].clientX - start.x; if (Math.abs(delta) > 55) { if (delta < 0) onNext(); else onPrevious(); } }}>
      {error ? <div className="photo-media-error" role="status"><p>{t('This media could not be opened.', 'الملف ده مش بيفتح دلوقتي.')}</p><button onClick={() => { setError(false); setLoaded(false); setRetry(value => value + 1); }}>{t('Retry', 'حاول تاني')}</button><button onClick={onClose}>{t('Back to Photos', 'رجوع للصور')}</button></div>
        : photo.kind === 'video' ? <video key={retry} ref={setVideo} src={mediaUrl(photo.src)} poster={photo.posterSrc ? mediaUrl(photo.posterSrc) : undefined} controls playsInline preload="metadata" aria-label={photo.caption ?? photo.alt} onLoadedMetadata={() => setLoaded(true)} onError={() => setError(true)} />
          : <img key={retry} src={mediaUrl(photo.src)} alt={photo.alt} style={{ transform: `scale(${zoom})` }} onLoad={() => setLoaded(true)} onError={() => setError(true)} />}
      {!loaded && !error && <span className="photo-loading" role="status">{t('Loading…', 'تحميل…')}</span>}
    </div>
    <div className="photo-caption"><b dir="auto">{photo.caption ?? photo.alt}</b><span>{new Date(photo.capturedAt).toLocaleString(ar ? 'ar-EG' : 'en-GB', { timeZone: timezone, dateStyle: 'medium', timeStyle: 'short' })} {photo.location ? `· ${photo.location}` : ''}</span></div>
    {info && <div className="photo-info" role="status"><b dir="auto">{photo.caption ?? photo.alt}</b><p>{photo.width} × {photo.height}{photo.kind === 'video' ? ` · ${clipDuration(photo.durationSeconds)}` : ''}</p><p>{photo.location}</p><p dir="auto">{photo.alt}</p>
      {photo.placeId && <button onClick={() => { const state = useDevice.getState(); state.setAppValue('maps', 'selected', photo.placeId); state.openApp('maps'); }}>{t('View location', 'عرض المكان')}</button>}</div>}
    <div className="photo-actions"><button aria-label={t('Favorite photo', 'إضافة الصورة للمفضلة')} aria-pressed={!!photo.favorite} onClick={onFavorite}><Heart size={20} fill={photo.favorite ? 'currentColor' : 'none'} /></button>
      <button aria-label={t('Photo information', 'معلومات الصورة')} aria-pressed={info} onClick={() => setInfo(value => !value)}><Info size={20} /></button>
      {photo.kind !== 'video' && <button aria-label={t('Zoom photo', 'تكبير الصورة')} onClick={() => setZoom(value => value === 1 ? 2 : 1)}>{zoom === 1 ? <ZoomIn size={20} /> : <ZoomOut size={20} />}</button>}
      <button aria-label={t('Add to album', 'إضافة لألبوم')} onClick={onAlbum}><Folder size={20} /></button>
      {!photo.deleted && <button aria-label={t('Send in Messages', 'إرسال في الرسائل')} onClick={onShare}><Share2 size={20} /></button>}
      <button aria-label={photo.deleted ? t('Restore photo', 'استرجاع الصورة') : t('Delete photo', 'حذف الصورة')} onClick={onDelete}>{photo.deleted ? <Check size={20} /> : <Trash2 size={20} />}</button>
      <button aria-label={t('Close photo', 'قفل الصورة')} onClick={onClose}><X size={20} /></button></div>
    <button aria-label={t('Previous photo', 'الصورة السابقة')} className="photo-next prev" onClick={onPrevious}><ArrowLeft size={20} /></button>
    <button aria-label={t('Next photo', 'الصورة التالية')} className="photo-next next" onClick={onNext}><ChevronRight size={20} /></button>
  </div>;
}
