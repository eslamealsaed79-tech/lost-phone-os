import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useDevice } from '../../core/device';
import { useAppState } from '../../core/hooks';
import { deleteAlarm, dismissClockAlert, getClockState, lapStopwatch, pauseTimer, resetStopwatch, resetTimer, saveAlarm, setClockSound, snoozeClockAlert, startTimer, stopwatchElapsed, timerRemaining, toggleAlarm, toggleStopwatch } from '../../core/time-services';
import type { ClockAlarm } from '../../core/time-services';
import './clock.css';

type Props = { language: 'en' | 'ar' };
const duration = (ms: number) => { const seconds = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; };
export function ClockApp({ language }: Props) {
  const now = useDevice(state => state.now);
  const state = useDevice(state => state.appState.clock?.runtime);
  const clock = getClockState({ ...useDevice.getState(), appState: { ...useDevice.getState().appState, clock: { ...useDevice.getState().appState.clock, runtime: state } } });
  const zone = useDevice(store => store.content.system.timezone);
  const [tab, setTab] = useAppState('clock', 'tab', 'clock');
  const [minutes, setMinutes] = useState('1');
  const [editing, setEditing] = useState<Partial<ClockAlarm> | null>(null);
  const [error, setError] = useState('');
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  const time = (instant: string, timezone = zone) => new Date(instant).toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-GB', { timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const date = new Date(now).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-GB', { timeZone: zone, dateStyle: 'full' });
  const timer = clock.timer;
  const watch = clock.stopwatch;
  const alerts = clock.alerts.filter(alert => !alert.dismissed);
  const createAlarm = () => { setEditing({ time: '08:00', label: '', repeat: 'daily', enabled: true }); setError(''); };
  return <div className="clock-view qamar-clock">
    <nav className="clock-tabs">{[['clock', 'World Clock', 'الساعة العالمية'], ['alarms', 'Alarms', 'المنبهات'], ['stopwatch', 'Stopwatch', 'ساعة الإيقاف'], ['timer', 'Timer', 'المؤقت']].map(([id, en, ar]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{t(en, ar)}</button>)}</nav>
    {alerts.map(alert => <section key={alert.id} role="alert" className="clock-alert"><b>{alert.kind === 'timer' ? t('Timer finished', 'انتهى المؤقت') : alert.title === 'Alarm' ? t('Alarm', 'منبه') : alert.title}</b>
      <span>{time(alert.at)}</span><div>{alert.kind === 'alarm' && !alert.snoozed && <button onClick={() => snoozeClockAlert(alert.id)}>{t('Snooze 5 min', 'غفوة ٥ دقائق')}</button>}
      <button onClick={() => dismissClockAlert(alert.id)}>{t('Dismiss', 'إغلاق')}</button></div>{alert.soundFailed && <small>{t('Sound was unavailable. The alert remains visible.', 'الصوت مش متاح. التنبيه ظاهر هنا.')}</small>}</section>)}
    {tab === 'clock' ? <div className="world-clock"><div className="world-main"><span>{t('Cairo', 'القاهرة')}</span><b dir="ltr">{time(now)}</b><small>{date}</small></div>
      {[['Europe/London', 'London', 'لندن'], ['Asia/Dubai', 'Dubai', 'دبي'], ['Asia/Tokyo', 'Tokyo', 'طوكيو']].map(([timezone, en, ar]) => <div className="world-row" key={timezone}><span>{t(en, ar)}</span><b dir="ltr">{time(now, timezone)}</b></div>)}</div>
      : tab === 'alarms' ? <div className="alarm-list">{clock.alarms.map(alarm => <div className="alarm-entry" key={alarm.id}>
        <button className="alarm-edit" aria-label={`${t('Edit alarm', 'تعديل المنبه')} ${alarm.time}`} onClick={() => { setEditing(alarm); setError(''); }}><b dir="ltr">{alarm.time}</b><span>{alarm.label || t('Alarm', 'منبه')} · {alarm.repeat === 'daily' ? t('Daily', 'كل يوم') : t('Once', 'مرة واحدة')}</span></button>
        <button className="alarm-toggle" role="switch" aria-checked={alarm.enabled} aria-label={`${t('Enable alarm', 'تشغيل المنبه')} ${alarm.time}`} onClick={() => toggleAlarm(alarm.id)}>{alarm.enabled ? t('On', 'شغال') : t('Off', 'مقفول')}</button>
        <button aria-label={`${t('Delete alarm', 'حذف المنبه')} ${alarm.time}`} onClick={() => deleteAlarm(alarm.id)}><Trash2 size={18} /></button>
      </div>)}<button className="alarm-add" onClick={createAlarm}><Plus size={18} />{t('Add alarm', 'إضافة منبه')}</button>
        {editing && <form className="alarm-editor" onSubmit={event => { event.preventDefault(); const saved = saveAlarm({ id: editing.id, time: editing.time ?? '', label: editing.label, repeat: editing.repeat, enabled: editing.enabled }); if (saved) { setEditing(null); setError(''); } else setError(t('Choose a valid time and label.', 'اختار وقت واسم صحيح.')); }}>
          <h3>{editing.id ? t('Edit alarm', 'تعديل المنبه') : t('New alarm', 'منبه جديد')}</h3><label>{t('Time', 'الوقت')}<input aria-label={t('Alarm time', 'وقت المنبه')} type="time" required value={editing.time ?? ''} onChange={event => setEditing({ ...editing, time: event.target.value })} /></label>
          <label>{t('Label', 'الاسم')}<input aria-label={t('Alarm label', 'اسم المنبه')} maxLength={100} value={editing.label ?? ''} onChange={event => setEditing({ ...editing, label: event.target.value })} /></label>
          <label>{t('Repeat', 'التكرار')}<select value={editing.repeat ?? 'daily'} onChange={event => setEditing({ ...editing, repeat: event.target.value as 'daily' | 'once' })}><option value="daily">{t('Daily', 'كل يوم')}</option><option value="once">{t('Once', 'مرة واحدة')}</option></select></label>
          <div><button type="button" data-app-back="20" onClick={() => setEditing(null)}>{t('Cancel', 'إلغاء')}</button><button type="submit">{t('Save alarm', 'حفظ المنبه')}</button></div><p role="alert">{error}</p></form>}
        <label className="clock-sound"><input type="checkbox" checked={clock.sound} onChange={event => setClockSound(event.target.checked)} />{t('Play alert sound', 'تشغيل صوت التنبيه')}</label>
      </div>
      : tab === 'stopwatch' ? <div className="stopwatch"><output aria-label={t('Stopwatch elapsed', 'الوقت المنقضي')} dir="ltr">{duration(stopwatchElapsed(watch, now))}</output>
        <div className="clock-actions"><button onClick={toggleStopwatch}>{watch.running ? t('Pause', 'إيقاف') : t('Start', 'بدء')}</button><button disabled={!watch.running || watch.laps.length >= 100} onClick={lapStopwatch}>{t('Lap', 'لفة')}</button><button onClick={resetStopwatch}>{t('Reset', 'تصفير')}</button></div>
        <ol className="stopwatch-laps">{watch.laps.map((lap, index) => <li key={index}><span>{t('Lap', 'لفة')} {index + 1}</span><b dir="ltr">{duration(lap)}</b></li>)}</ol></div>
        : <div className="stopwatch timer-view"><output aria-label={t('Timer remaining', 'الوقت المتبقي')} dir="ltr">{duration(timerRemaining(timer, now))}</output>
          <label>{t('Minutes', 'دقائق')}<input aria-label={t('Timer minutes', 'دقائق المؤقت')} min="0.0167" max="1440" step="any" type="number" value={minutes} disabled={timer.status === 'running' || timer.status === 'paused'} onChange={event => setMinutes(event.target.value)} /></label>
          <div className="clock-actions"><button onClick={() => {
            const ok = timer.status === 'running' ? pauseTimer() : startTimer(timer.status === 'paused' ? undefined : Math.round(Number(minutes) * 60));
            setError(ok ? '' : t('Enter between 1 second and 24 hours.', 'اكتب وقت بين ثانية و٢٤ ساعة.'));
          }}>{timer.status === 'running' ? t('Pause', 'إيقاف') : timer.status === 'paused' ? t('Resume timer', 'استكمال المؤقت') : t('Start timer', 'بدء المؤقت')}</button><button onClick={() => { resetTimer(); setError(''); }}>{t('Reset', 'تصفير')}</button></div><p role="alert">{error}</p></div>}
  </div>;
}
