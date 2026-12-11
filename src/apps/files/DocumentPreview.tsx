import { useEffect, useEffectEvent, useState } from 'react';
import type { AppId } from '../../content';
import { mediaUrl, registerMediaElement } from '../../core/media';
import { useDevice } from '../../core/device';
import './files.css';

const documents: Record<string, { page: string; text: string }> = {
  'cafe-receipt.pdf': {
    page: 'assets/documents/pages/cafe-receipt.png',
    text: 'BEAN & BRICK\nZamalek - Cairo\n14 April 2025, 18:40\nReceipt B204\nFlat white — 75.00 EGP\nIced latte — 85.00 EGP\nService — 25.00 EGP\nTotal — 185.00 EGP\nThank you. See you again soon.\nFictional sample - Qamar OS demo',
  },
  'seminar-notes.pdf': {
    page: 'assets/documents/pages/seminar-notes.png',
    text: 'Cairo Transit\nPresentation notes - 17 April 2025\nSeminar room B204\n1. Everyday routes\nAsk how students choose between metro, bus and a short walk.\n2. A student journey\nFollow one morning trip from home to Cairo University. Compare the time spent waiting with the time spent on the train.\n3. Better connections\nUse simple route signs and explain where an interchange is.\nMaya: introduction and route example.\nOmar: survey results and closing slides.\nFictional sample - Qamar OS demo',
  },
  'maya-cv.pdf': {
    page: 'assets/documents/pages/maya-cv.png',
    text: 'Maya Hassan\nMedia student and junior designer\nCairo | maya.hassan@example.com\nEducation\nCairo University - Media and communication\nStudent projects in visual communication and everyday transport.\nProject experience\nCairo transit: research, slide design and a short presentation.\nCommunity newsletter: page layout and editorial illustrations.\nSkills\nPresentation design, writing, basic photography, Arabic and English.\nInterests\nBooks, coffee, city walks and learning piano.\nFictional sample - Qamar OS demo',
  },
};

export type DocumentPreviewProps = {
  id: string;
  name: string;
  kind: string;
  src?: string;
  text?: string;
  pages?: string[];
  onReady?: (ready: boolean) => void;
  appId?: AppId;
};

/** Local renderer for authored page images and selectable text; never a native iframe. */
export function DocumentPreview({ id, name, kind, src, text, pages, onReady, appId = 'files' }: DocumentPreviewProps) {
  return <PreviewBody key={`${id}:${src ?? ''}`} {...{ id, name, kind, src, text, pages, onReady, appId }} />;
}

function PreviewBody({ id, name, kind, src, text, pages, onReady, appId }: DocumentPreviewProps) {
  const ar = useDevice(state => state.settings.language === 'ar');
  const sessionId = useDevice(state => state.sessionId);
  const mediaForeground = useDevice(state => !state.locked && state.current === appId);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState('');
  const [showText, setShowText] = useState(false);
  const [video, setVideo] = useState<HTMLMediaElement | null>(null);
  const reportReady = useEffectEvent((value: boolean) => onReady?.(value));
  const t = (en: string, arabic: string) => ar ? arabic : en;
  const registered = src ? documents[src.split('/').at(-1) ?? ''] : undefined;
  const pageSources = pages?.length ? pages : registered ? [registered.page] : [];
  const fullText = registered?.text ?? text;
  const media = ['audio', 'video'].includes(kind);
  let url: string | undefined;
  try { if (src) url = mediaUrl(src); } catch { /* Explicit unavailable state below. */ }
  // Firefox can retain a failed image decode even after the server recovers.
  // A user retry needs a new image request; the offline worker resolves its
  // existing canonical path, so a healthy cached image remains available offline.
  const imageSource = (source: string) => {
    const local = mediaUrl(source);
    if (!retry) return local;
    const target = new URL(local, window.location.href);
    target.searchParams.set('qamar-preview-retry', retry);
    return `${target.pathname}${target.search}${target.hash}`;
  };
  useEffect(() => { reportReady(false); }, [id, retry]);
  useEffect(() => {
    if (!media && kind !== 'image' && !!fullText && !pageSources.length) reportReady(true);
  }, [id, kind, media, fullText, pageSources.length]);
  useEffect(() => {
    if (!video) return;
    return registerMediaElement(video, { id, title: name, sessionId, kind: kind === 'video' ? 'video' : 'audio' });
  }, [video, id, name, sessionId, kind]);
  useEffect(() => { if (!mediaForeground) video?.pause(); }, [video, mediaForeground]);
  const unavailable = failed || (!url && !fullText && !pageSources.length);
  if (unavailable) return <div className="document-unavailable" role="status">
    <b>{t('Preview unavailable', 'المعاينة مش متاحة')}</b>
    <p>{t('This local file could not be opened. Try again or return to your files.', 'الملف المحلي ده مش بيفتح دلوقتي. جرب تاني أو ارجع للملفات.')}</p>
    <button onClick={() => { setFailed(false); setRetry(crypto.randomUUID()); }}>{t('Retry', 'حاول تاني')}</button>
    {fullText && <pre dir="auto">{fullText}</pre>}
  </div>;
  return <div className="document-renderer" key={`${id}:${retry}`}>
    {pageSources.length ? <>
      <div className="document-pages">{pageSources.map((page, index) => <img key={page} src={imageSource(page)}
        alt={t(`${name}, page ${index + 1}`, `${name}، صفحة ${index + 1}`)}
        onLoad={() => { if (index === 0) onReady?.(true); }} onError={() => { setFailed(true); onReady?.(false); }} />)}</div>
      {!!fullText && <><button className="document-text-toggle" onClick={() => setShowText(value => !value)} aria-expanded={showText}>{t('Selectable text', 'نص قابل للتحديد')}</button>
        {showText && <pre className="document-text" dir="auto">{fullText}</pre>}</>}
    </> : kind === 'image' && url ? <img className="document-image" src={imageSource(src!)} alt={name} onLoad={() => onReady?.(true)} onError={() => { setFailed(true); onReady?.(false); }} />
      : media && url ? kind === 'video' ? <video ref={setVideo} controls playsInline preload="metadata" aria-label={name} src={url} onLoadedMetadata={() => onReady?.(true)} onError={() => { setFailed(true); onReady?.(false); }} />
        : <audio ref={setVideo} controls preload="metadata" aria-label={name} src={url} onLoadedMetadata={() => onReady?.(true)} onError={() => { setFailed(true); onReady?.(false); }} />
      : fullText ? <pre className="document-text" dir="auto">{fullText}</pre>
        : <div className="document-unavailable"><p>{t('No in-device preview is authored for this file type.', 'نوع الملف ده مالوش معاينة على الموبايل.')}</p></div>}
    {kind === 'document' && <small className="document-format-note">{t('Authored document preview', 'معاينة محتوى المستند')}</small>}
    {url && <a className="document-download" href={url} download={name}>{t('Download original file', 'تنزيل الملف الأصلي')}</a>}
  </div>;
}
