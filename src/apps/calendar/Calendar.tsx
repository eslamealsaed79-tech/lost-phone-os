import { useState } from 'react';
import { ArrowLeft, ChevronRight, MapPin, Plus } from 'lucide-react';
import type { CalendarEvent } from '../../content';
import { useDevice } from '../../core/device';
import { useAppState } from '../../core/hooks';
import { deviceEvents } from '../../core/events';
import { cancelCalendarEvent, deleteCalendarEvent, localDateKey, localDateTime, localDateTimeToISO, saveCalendarEvent } from '../../core/time-services';
import { ResourceDialog } from '../files/ResourceControls';
import { useVisibleResource } from '../files/useVisibleResource';
import './calendar.css';

type Props = { language: 'en' | 'ar' };
type Draft = { id?: string; title: string; location: string; startsAt: string; endsAt: string; notes: string; calendar: CalendarEvent['calendar']; color: string; placeId: string; reminder: string; allDay: boolean; status: 'scheduled' | 'cancelled' };
const colors = { personal: '#367a59', university: '#236db0', work: '#9b6a20' };
export function CalendarApp({ language }: Props) {
  const content = useDevice(state => state.content);
  const now = useDevice(state => state.now);
  const foreground = useDevice(state => state.current === 'calendar' && !state.locked);
  const zone = content.system.timezone;
  const today = localDateKey(now, zone);
  const [month, setMonth] = useAppState('calendar', 'month', today.slice(0, 7));
  const [day, setDay] = useAppState('calendar', 'day', today);
  const [selected, setSelected] = useAppState<string | null>('calendar', 'selected', null);
  const editorValue = useDevice(state => state.appState.calendar?.eventEditor) as Draft | null | undefined;
  const setEditor = (draft: Draft | null) => useDevice.getState().setAppValue('calendar', 'eventEditor', draft);
  // Structured validation keeps malformed imported drafts from breaking controls.
  const editor = editorValue && typeof editorValue.title === 'string' && typeof editorValue.startsAt === 'string' && typeof editorValue.endsAt === 'string' && typeof editorValue.notes === 'string'
    && typeof editorValue.location === 'string' && ['personal', 'university', 'work'].includes(editorValue.calendar) && typeof editorValue.placeId === 'string'
    && typeof editorValue.reminder === 'string' && typeof editorValue.allDay === 'boolean' && typeof editorValue.color === 'string' ? editorValue : null;
  const [view, setView] = useAppState('calendar', 'view', 'month');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  const event = content.calendarEvents.find(item => item.id === selected);
  const reminderAt = event?.reminderMinutes === undefined ? undefined : new Date(Date.parse(event.startsAt) - event.reminderMinutes * 60_000).toISOString();
  useVisibleResource('calendar', selected ?? undefined, !!event && !editor, () => deviceEvents.emit({ type: 'CALENDAR_EVENT_OPENED', resourceId: selected!, at: useDevice.getState().now }));
  const formatDate = (iso: string) => new Date(iso).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-GB', { timeZone: zone, dateStyle: 'full' });
  const formatTime = (iso: string) => new Date(iso).toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const [year, monthNumber] = month.split('-').map(Number);
  const count = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const weekdayOffset = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay(); // Sunday first in both locales.
  const events = content.calendarEvents.filter(item => view === 'list' || localDateKey(item.startsAt, zone) === day).slice().sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const edit = (item?: CalendarEvent) => { setEditor({ id: item?.id, title: item?.title ?? '', location: item?.location ?? '', startsAt: item ? localDateTime(item.startsAt, zone) : `${day}T10:00`, endsAt: item ? localDateTime(item.endsAt, zone) : `${day}T11:00`, notes: item?.notes ?? '', calendar: item?.calendar ?? 'personal', color: item?.color ?? colors.personal, placeId: item?.placeId ?? '', reminder: item?.reminderMinutes === undefined ? '' : String(item.reminderMinutes), allDay: item?.allDay ?? false, status: item?.status ?? 'scheduled' }); setError(''); };
  const moveMonth = (delta: number) => setMonth(new Date(Date.UTC(year, monthNumber - 1 + delta, 1)).toISOString().slice(0, 7));
  if (editor) return <form className="calendar-editor qamar-calendar-editor" onSubmit={formEvent => {
    formEvent.preventDefault();
    const startsAt = localDateTimeToISO(editor.startsAt, zone); const endsAt = localDateTimeToISO(editor.endsAt, zone);
    if (!startsAt || !endsAt) { setError(t('Choose a valid local time. This time may not exist during daylight saving changes.', 'اختار وقت محلي صحيح. الوقت ده ممكن ما يكونش موجود بسبب تغيير التوقيت الصيفي.')); return; }
    if (Date.parse(endsAt) <= Date.parse(startsAt)) { setError(t('End must be after start.', 'وقت النهاية لازم يكون بعد البداية.')); return; }
    const next: CalendarEvent = { id: editor.id ?? crypto.randomUUID(), title: editor.title.trim(), location: editor.location, startsAt, endsAt, notes: editor.notes, calendar: editor.calendar, color: editor.color, placeId: editor.placeId || undefined,
      reminderMinutes: editor.reminder === '' ? undefined : Number(editor.reminder), allDay: editor.allDay, status: editor.status };
    if (!saveCalendarEvent(next)) { setError(t('This event could not be saved. Check the title, dates and reminder.', 'مقدرتش أحفظ الحدث. راجع العنوان والتاريخ والتذكير.')); return; }
    setEditor(null); setSelected(next.id); setDay(localDateKey(startsAt, zone)); setMonth(localDateKey(startsAt, zone).slice(0, 7)); setError('');
  }}>
    <div className="calendar-action-strip"><button type="button" data-app-back="10" onClick={() => { setEditor(null); setError(''); }}>{t('Cancel', 'إلغاء')}</button><button type="submit">{t('Save event', 'حفظ الحدث')}</button></div>
    <label>{t('Title', 'العنوان')}<input aria-label={t('Event title', 'عنوان الحدث')} required maxLength={160} dir="auto" value={editor.title} onChange={change => setEditor({ ...editor, title: change.target.value })} /></label>
    <label>{t('Location', 'المكان')}<input aria-label={t('Event location', 'مكان الحدث')} dir="auto" value={editor.location} onChange={change => setEditor({ ...editor, location: change.target.value })} /></label>
    <label>{t('Saved place', 'مكان محفوظ')}<select aria-label={t('Event saved place', 'مكان الحدث المحفوظ')} value={editor.placeId} onChange={change => { const place = content.mapPlaces.find(item => item.id === change.target.value); setEditor({ ...editor, placeId: change.target.value, location: place?.name ?? editor.location }); }}><option value="">{t('No linked place', 'من غير مكان مرتبط')}</option>{content.mapPlaces.map(place => <option key={place.id} value={place.id}>{place.name}</option>)}</select></label>
    <label>{t('Starts', 'البداية')}<input aria-label={t('Event start', 'بداية الحدث')} type={editor.allDay ? 'date' : 'datetime-local'} required value={editor.allDay ? editor.startsAt.slice(0, 10) : editor.startsAt} onChange={change => setEditor({ ...editor, startsAt: editor.allDay ? `${change.target.value}T00:00` : change.target.value })} /></label>
    <label>{editor.allDay ? t('Ends before', 'بينتهي قبل يوم') : t('Ends', 'النهاية')}<input aria-label={t('Event end', 'نهاية الحدث')} type={editor.allDay ? 'date' : 'datetime-local'} required value={editor.allDay ? editor.endsAt.slice(0, 10) : editor.endsAt} onChange={change => setEditor({ ...editor, endsAt: editor.allDay ? `${change.target.value}T00:00` : change.target.value })} /></label>
    <small>{zone}</small><label className="calendar-checkbox"><input type="checkbox" checked={editor.allDay} onChange={change => {
      const startDay = editor.startsAt.slice(0, 10);
      const nextDay = new Date(Date.parse(`${startDay}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
      setEditor({ ...editor, allDay: change.target.checked, startsAt: change.target.checked ? `${startDay}T00:00` : `${startDay}T10:00`, endsAt: change.target.checked ? `${nextDay}T00:00` : `${startDay}T11:00` });
    }} />{t('All day', 'طول اليوم')}</label>
    <label>{t('Calendar', 'التقويم')}<select aria-label={t('Event category', 'نوع الحدث')} value={editor.calendar} onChange={change => { const calendar = change.target.value as CalendarEvent['calendar']; setEditor({ ...editor, calendar, color: colors[calendar] }); }}>{Object.keys(colors).map(key => <option key={key} value={key}>{key === 'personal' ? t('Personal', 'شخصي') : key === 'university' ? t('University', 'الجامعة') : t('Work', 'الشغل')}</option>)}</select></label>
    <label>{t('Reminder', 'تذكير')}<select aria-label={t('Event reminder', 'تذكير الحدث')} value={editor.reminder} onChange={change => setEditor({ ...editor, reminder: change.target.value })}>
      <option value="">{t('None', 'بدون')}</option>{[0, 5, 15, 30, 60, 1440].map(minutes => <option key={minutes} value={minutes}>{minutes === 0 ? t('At start', 'وقت البداية') : minutes === 1440 ? t('1 day before', 'قبلها بيوم') : `${minutes} ${t('minutes before', 'دقيقة قبلها')}`}</option>)}</select></label>
    <label>{t('Notes', 'ملاحظات')}<textarea aria-label={t('Event notes', 'ملاحظات الحدث')} dir="auto" value={editor.notes} onChange={change => setEditor({ ...editor, notes: change.target.value })} /></label>
    {error && <p role="alert">{error}</p>}
  </form>;
  if (event) return <section className="event-detail qamar-event-detail"><div className="calendar-action-strip"><button onClick={() => setSelected(null)}><ArrowLeft size={18} />{t('Calendar', 'التقويم')}</button><button onClick={() => edit(event)}>{t('Edit event', 'تعديل الحدث')}</button></div>
    <h2 dir="auto">{event.title}</h2><p className="event-category" style={{ borderInlineStartColor: event.color }}>{event.calendar === 'personal' ? t('Personal', 'شخصي') : event.calendar === 'work' ? t('Work', 'الشغل') : t('University', 'الجامعة')}</p>
    {event.status === 'cancelled' && <p className="event-cancelled" role="status">{t('Cancelled', 'ملغي')}</p>}
    <p>{formatDate(event.startsAt)}</p><p>{event.allDay ? t('All day', 'طول اليوم') : `${formatTime(event.startsAt)} – ${formatTime(event.endsAt)}`}</p>
    {event.previousStartsAt && <p className="event-previous">{t('Rescheduled from', 'اتنقل من')} {formatDate(event.previousStartsAt)} · {formatTime(event.previousStartsAt)}</p>}
    <p dir="auto">{event.location}</p>{event.placeId && <button className="calendar-map-link" onClick={() => { const state = useDevice.getState(); state.setAppValue('maps', 'selected', event.placeId); state.openApp('maps'); }}><MapPin size={18} />{t('View location', 'عرض المكان')}</button>}
    <p className="event-notes" dir="auto">{event.notes}</p>{reminderAt && <p className="event-reminder">{event.reminderMinutes} {t('minutes before', 'دقيقة قبلها')} · {formatDate(reminderAt)} · {formatTime(reminderAt)}<br /><small>{zone}</small></p>}
    <div className="calendar-detail-actions"><button onClick={() => cancelCalendarEvent(event.id)}>{event.status === 'cancelled' ? t('Restore event', 'استرجاع الحدث') : t('Cancel event', 'إلغاء الحدث')}</button><button className="destructive-action" onClick={() => setConfirmDelete(event.id)}>{t('Delete event', 'حذف الحدث')}</button></div>
    {foreground && confirmDelete === event.id && <ResourceDialog title={t('Delete event?', 'حذف الحدث؟')} onClose={() => setConfirmDelete(null)}><p>{t('The event and its pending reminder will be removed.', 'الحدث والتذكير بتاعه هيتحذفوا.')}</p><div className="resource-dialog-actions"><button onClick={() => setConfirmDelete(null)}>{t('Keep event', 'الاحتفاظ بالحدث')}</button><button className="destructive" onClick={() => { deleteCalendarEvent(event.id); setConfirmDelete(null); setSelected(null); }}>{t('Delete', 'حذف')}</button></div></ResourceDialog>}
  </section>;
  return <div className="calendar-view qamar-calendar"><nav className="calendar-tabs">{[['month', 'Month', 'الشهر'], ['day', 'Day', 'اليوم'], ['list', 'List', 'القائمة']].map(([id, en, ar]) => <button key={id} className={view === id ? 'active' : ''} onClick={() => setView(id)}>{t(en, ar)}</button>)}<button aria-label={t('Add event', 'إضافة حدث')} onClick={() => edit()}><Plus size={20} /></button></nav>
    {view === 'month' && <><div className="month-head"><button aria-label={t('Previous month', 'الشهر السابق')} onClick={() => moveMonth(-1)}><ArrowLeft size={18} /></button><b>{new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' })}</b><button aria-label={t('Next month', 'الشهر التالي')} onClick={() => moveMonth(1)}><ChevronRight size={18} /></button></div>
      <div className="weekday-row" aria-label={t('Sunday first', 'الأسبوع بيبدأ الأحد')}>{(language === 'ar' ? ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map((name, index) => <span key={index}>{name}</span>)}</div>
      <div className="month-grid">{Array.from({ length: weekdayOffset }, (_, index) => <span key={`blank-${index}`} />)}{Array.from({ length: count }, (_, index) => {
        const key = `${month}-${String(index + 1).padStart(2, '0')}`;
        return <button aria-label={key} aria-current={key === today ? 'date' : undefined} aria-pressed={key === day} className={`${day === key ? 'selected-day' : ''} ${today === key ? 'today' : ''}`} key={key} onClick={() => setDay(key)}>{index + 1}{content.calendarEvents.some(item => item.status !== 'cancelled' && localDateKey(item.startsAt, zone) === key) && <i />}</button>;
      })}</div></>}
    {view === 'day' && <label className="calendar-day-picker">{t('Date', 'التاريخ')}<input aria-label={t('Selected date', 'التاريخ المحدد')} type="date" value={day} onChange={change => { setDay(change.target.value); setMonth(change.target.value.slice(0, 7)); }} /></label>}
    <section className="agenda"><div className="section-title-row"><b>{view === 'list' ? t('All events', 'كل الأحداث') : formatDate(`${day}T12:00:00Z`)}</b><button onClick={() => { setDay(today); setMonth(today.slice(0, 7)); }}>{t('Today', 'النهارده')}</button></div>
      {events.map(item => <button className={`event-row ${item.status === 'cancelled' ? 'cancelled' : ''}`} key={item.id} onClick={() => setSelected(item.id)}><span className="event-color" style={{ background: item.color }} /><span><b dir="auto">{item.title}</b><small>{item.status === 'cancelled' ? `${t('Cancelled', 'ملغي')} · ` : ''}{view === 'list' ? `${formatDate(item.startsAt)} · ` : ''}{item.allDay ? t('All day', 'طول اليوم') : formatTime(item.startsAt)} · {item.location}</small></span></button>)}
      {!events.length && <p className="empty-state">{t('No events on this day', 'مفيش أحداث في اليوم ده')}</p>}
    </section>
  </div>;
}
