import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Play, Search } from 'lucide-react';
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
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const audio = useRef<HTMLAudioElement>(null);
  const memo = content.voiceMemos.find(item => item.id === selected);
  const memoId = memo?.id, memoTitle = memo?.title, memoSrc = memo?.src;
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  const remember = () => {
    if (memo && audio.current && Number.isFinite(audio.current.currentTime) && positions[memo.id] !== audio.current.currentTime) setPositions(p => ({ ...p, [memo.id]: audio.current!.currentTime }));
  };
  useEffect(() => {
    const element = audio.current;
    if (!memoId || !element) return;
    return registerMediaElement(element, { id: memoId, title: memoTitle, sessionId, kind: 'audio' });
  }, [memoId, memoSrc, memoTitle, sessionId, attempt]);
  useEffect(() => { if (!foreground) audio.current?.pause(); }, [foreground]);
  useEffect(() => {
    const element = audio.current;
    const hide = () => { if (document.visibilityState === 'hidden') element?.pause(); };
    document.addEventListener('visibilitychange', hide);
    return () => { element?.pause(); document.removeEventListener('visibilitychange', hide); };
  }, [selected]);
  return <div className="qamar-voice">
    {memo ? <section className="voice-hero">
      <button className="inline-back" onClick={() => { remember(); setSelected(null); setRenaming(false); }}><ArrowLeft size={18}/>{t('Recordings', 'التسجيلات')}</button>
      <h2 dir="auto">{memo.title}</h2>
      <p className="voice-date">{new Date(memo.createdAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeZone: content.system.timezone })}</p>
      <div className="waveform" aria-hidden="true">{memo.waveform.map((value, index) => <i key={index} className={index / memo.waveform.length <= progress / memo.durationSeconds ? 'played' : ''} style={{ height: `${Math.max(2, value * 100)}%` }}/>)}</div>
      <div className="voice-time" dir="ltr">{duration(progress)} / {duration(memo.durationSeconds)}</div>
      {memo.src ? <audio key={`${memo.id}:${attempt}`} ref={audio} className="sample-audio" aria-label={t('Recording playback', 'تشغيل التسجيل')} controls preload="metadata" src={mediaUrl(memo.src)} onTimeUpdate={event => setProgress(event.currentTarget.currentTime)} onPause={remember} onEnded={() => setPositions(p => ({ ...p, [memo.id]: 0 }))} onError={() => setError(true)} onLoadedMetadata={event => {
        const saved = positions[memo.id];
        if (typeof saved === 'number' && saved >= 0 && saved < event.currentTarget.duration) { event.currentTarget.currentTime = saved; setProgress(saved); }
      }}/> : <p role="status">{t('This recording is unavailable.', 'التسجيل ده مش متاح.')}</p>}
      {error && <div role="alert"><p>{t('Playback is unavailable. Try again.', 'التشغيل مش متاح. جرّب تاني.')}</p><button onClick={() => { setError(false); setAttempt(n => n + 1); }}>{t('Retry', 'إعادة المحاولة')}</button></div>}
      <button onClick={() => { setTitle(memo.title); setRenaming(true); }}>{t('Rename', 'تغيير الاسم')}</button>
      {renaming && <form onSubmit={event => { event.preventDefault(); if (!title.trim()) return; useDevice.getState().mutateContent(draft => { const item = draft.voiceMemos.find(item => item.id === memo.id); if (item) item.title = title.trim(); }); setRenaming(false); }}>
        <label>{t('Recording title', 'اسم التسجيل')}<input maxLength={120} value={title} onChange={event => setTitle(event.target.value)}/></label>
        <button type="button" onClick={() => setRenaming(false)}>{t('Cancel', 'إلغاء')}</button><button type="submit" disabled={!title.trim()}>{t('Save', 'حفظ')}</button>
      </form>}
    </section> : <><label className="search-field"><Search size={18}/><input aria-label={t('Search recordings', 'بحث في التسجيلات')} placeholder={t('Search recordings', 'بحث في التسجيلات')} value={query} onChange={event => setQuery(event.target.value)}/></label>
      <div className="voice-list">{content.voiceMemos.filter(item => normalizeSearch(item.title).includes(normalizeSearch(query))).map(item => <button className="memo-row" key={item.id} onClick={() => { setSelected(item.id); setProgress(0); setError(false); }}><Play size={19}/><span><b dir="auto">{item.title}</b><small>{new Date(item.createdAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-GB', { timeZone: content.system.timezone })}</small></span><time dir="ltr">{duration(item.durationSeconds)}</time><ChevronRight size={17}/></button>)}</div>
      {!content.voiceMemos.some(item => normalizeSearch(item.title).includes(normalizeSearch(query))) && <p className="empty-state">{t('No recordings found', 'مفيش تسجيلات مطابقة')}</p>}
    </>}
  </div>;
}
