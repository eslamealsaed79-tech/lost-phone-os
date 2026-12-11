import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Play, Pause, Search, RotateCcw, RotateCw } from 'lucide-react';
import { useDevice } from '../../core/device';
import { useAppState } from '../../core/hooks';
import { normalizeSearch } from '../../core/access';
import { mediaUrl, registerMediaElement } from '../../core/media';
import './voice.css';

const duration = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
export function VoiceApp({ language }: { language: 'en' | 'ar' }) {
  const content = useDevice(s => s.content);
  const sessionId = useDevice(s => s.sessionId);
  const foreground = useDevice(s => s.current === 'voice-memos' && !s.locked);
  const [selected, setSelected] = useAppState<string | null>('voice-memos', 'selected', null);
  const [query, setQuery] = useAppState('voice-memos', 'query', '');
  const [positions, setPositions] = useAppState<Record<string, number>>('voice-memos', 'positions', {});
  const [renaming, setRenaming] = useState(false);
  const [title, setTitle] = useState('');
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [mediaDuration, setMediaDuration] = useState(0);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const audio = useRef<HTMLAudioElement>(null);
  const playbackRequest = useRef(0);
  const foregroundRef = useRef(foreground);
  const recovered = useRef<string | null>(null);
  useEffect(() => { foregroundRef.current = foreground; }, [foreground]);
  const memo = content.voiceMemos.find(item => item.id === selected);
  const memoId = memo?.id, memoTitle = memo?.title, memoSrc = memo?.src;
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  const seek = (value: number) => {
    const element = audio.current;
    if (!element || !Number.isFinite(element.duration) || !Number.isFinite(value)) return;
    const target = Math.max(0, Math.min(element.duration, value));
    try { element.currentTime = target; setProgress(target); if (memo) setPositions(p => ({ ...p, [memo.id]: target })); } catch { setError(true); }
  };
  const togglePlayback = () => {
    const element = audio.current;
    if (!element || !foreground || error) return;
    const request = ++playbackRequest.current;
    if (element.paused) void element.play().catch((reason: unknown) => {
      // A superseded play request or a pause while leaving the app is not a decode failure.
      if (request !== playbackRequest.current || audio.current !== element || !foregroundRef.current) return;
      setPlaying(!element.paused);
      if (!(reason instanceof DOMException && reason.name === 'AbortError')) setError(true);
    });
    else element.pause();
  };
  const remember = () => {
    if (memo && audio.current && Number.isFinite(audio.current.currentTime) && positions[memo.id] !== audio.current.currentTime) setPositions(p => ({ ...p, [memo.id]: audio.current!.currentTime }));
  };
  useEffect(() => {
    const element = audio.current;
    if (!memoId || !element) return;
    return registerMediaElement(element, { id: memoId, title: memoTitle, sessionId, kind: 'audio' });
  }, [memoId, memoSrc, memoTitle, sessionId, attempt]);
  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    if (!foreground) { ++playbackRequest.current; element.pause(); return; }
    // Hidden/suspended native media can lose readiness. Reconcile real metadata on return.
    if (Number.isFinite(element.duration) && element.duration > 0) setMediaDuration(element.duration);
    setPlaying(!element.paused);
    // Retry a genuine native error once per selected recording, preserving the saved position.
    // Persistent errors remain visible with the normal manual Retry action.
    if (element.error && memoId && recovered.current !== memoId) {
      recovered.current = memoId;
      setError(false); setMediaDuration(0); setAttempt(n => n + 1);
    }
  }, [foreground, memoId]);
  useEffect(() => {
    const element = audio.current;
    const hide = () => { if (document.visibilityState === 'hidden') element?.pause(); };
    document.addEventListener('visibilitychange', hide);
    return () => { element?.pause(); document.removeEventListener('visibilitychange', hide); };
  }, [selected]);
  return <div className="qamar-voice">
    {memo ? <section className="voice-hero">
      <button className="inline-back" onClick={() => { remember(); setSelected(null); setRenaming(false); setPlaying(false); setMediaDuration(0); }}><ArrowLeft size={18}/>{t('Recordings', 'التسجيلات')}</button>
      <h2 dir="auto">{memo.title}</h2>
      <p className="voice-date">{new Date(memo.createdAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeZone: content.system.timezone })}</p>
      <div className="waveform" aria-hidden="true">{memo.waveform.map((value, index) => <i key={index} className={index / memo.waveform.length < progress / Math.max(1, mediaDuration || memo.durationSeconds) ? 'played' : ''} style={{ height: `${Math.max(2, value * 100)}%` }}/>)}</div>
      <div className="voice-time" dir="ltr">{duration(progress)} / {duration(mediaDuration || memo.durationSeconds)}</div>
      {memo.src && <div className="voice-transport" role="group" aria-label={t('Recording controls', 'التحكم في التسجيل')}>
        <input type="range" dir="ltr" min={0} max={mediaDuration || 1} step={0.1} value={Math.min(progress, mediaDuration || 0)} disabled={!mediaDuration || error} aria-label={t('Seek recording', 'موضع التسجيل')} aria-valuetext={`${duration(progress)} / ${duration(mediaDuration || memo.durationSeconds)}`} onChange={event => seek(Number(event.target.value))}/>
        <div className="voice-transport-actions" dir="ltr">
          <button disabled={!mediaDuration || error} aria-label={t('Back 10 seconds', 'رجوع عشر ثواني')} onClick={() => seek((audio.current?.currentTime ?? 0) - 10)}><RotateCcw size={21}/><small>10</small></button>
          <button className="voice-play-toggle" disabled={!mediaDuration || error} aria-label={playing ? t('Pause recording', 'إيقاف التسجيل مؤقتًا') : t('Play recording', 'تشغيل التسجيل الصوتي')} onClick={togglePlayback}>{playing ? <Pause size={28}/> : <Play size={28}/>}</button>
          <button disabled={!mediaDuration || error} aria-label={t('Forward 10 seconds', 'تقديم عشر ثواني')} onClick={() => seek((audio.current?.currentTime ?? 0) + 10)}><RotateCw size={21}/><small>10</small></button>
        </div>
      </div>}
      {memo.src ? <audio key={`${memo.id}:${attempt}`} ref={audio} className="sample-audio" aria-label={t('Recording playback', 'تشغيل التسجيل')} hidden aria-hidden="true" preload="metadata" src={mediaUrl(memo.src)} onDurationChange={event => { const seconds = event.currentTarget.duration; if (Number.isFinite(seconds) && seconds > 0) setMediaDuration(seconds); }} onTimeUpdate={event => setProgress(event.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => { setPlaying(false); remember(); }} onEnded={() => { setPlaying(false); setPositions(p => ({ ...p, [memo.id]: 0 })); }} onError={() => { setPlaying(false); setError(true); }} onLoadedMetadata={event => {
        setMediaDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0);
        const saved = positions[memo.id];
        if (typeof saved === 'number' && saved >= 0 && saved < event.currentTarget.duration) { event.currentTarget.currentTime = saved; setProgress(saved); }
      }}/> : <p role="status">{t('This recording is unavailable.', 'التسجيل ده مش متاح.')}</p>}
      {error && <div role="alert"><p>{t('Playback is unavailable. Try again.', 'التشغيل مش متاح. جرّب تاني.')}</p><button onClick={() => { setError(false); setPlaying(false); setMediaDuration(0); setAttempt(n => n + 1); }}>{t('Retry', 'إعادة المحاولة')}</button></div>}
      <button onClick={() => { setTitle(memo.title); setRenaming(true); }}>{t('Rename', 'تغيير الاسم')}</button>
      {renaming && <form onSubmit={event => { event.preventDefault(); if (!title.trim()) return; useDevice.getState().mutateContent(draft => { const item = draft.voiceMemos.find(item => item.id === memo.id); if (item) item.title = title.trim(); }); setRenaming(false); }}>
        <label>{t('Recording title', 'اسم التسجيل')}<input maxLength={120} value={title} onChange={event => setTitle(event.target.value)}/></label>
        <button type="button" onClick={() => setRenaming(false)}>{t('Cancel', 'إلغاء')}</button><button type="submit" disabled={!title.trim()}>{t('Save', 'حفظ')}</button>
      </form>}
    </section> : <><label className="search-field"><Search size={18}/><input aria-label={t('Search recordings', 'بحث في التسجيلات')} placeholder={t('Search recordings', 'بحث في التسجيلات')} value={query} onChange={event => setQuery(event.target.value)}/></label>
      <div className="voice-list">{content.voiceMemos.filter(item => normalizeSearch(item.title).includes(normalizeSearch(query))).map(item => <button className="memo-row" key={item.id} onClick={() => { recovered.current = null; ++playbackRequest.current; setSelected(item.id); setProgress(0); setError(false); setPlaying(false); setMediaDuration(0); }}><Play size={19}/><span><b dir="auto">{item.title}</b><small>{new Date(item.createdAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-GB', { timeZone: content.system.timezone })}</small></span><time dir="ltr">{duration(item.durationSeconds)}</time><ChevronRight size={17}/></button>)}</div>
      {!content.voiceMemos.some(item => normalizeSearch(item.title).includes(normalizeSearch(query))) && <p className="empty-state">{t('No recordings found', 'مفيش تسجيلات مطابقة')}</p>}
    </>}
  </div>;
}
