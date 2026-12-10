import { useEffect, useState } from 'react';
import { FileText, Phone, PhoneOff, RotateCcw, Volume2 } from 'lucide-react';
import { useDevice } from '../core/device';
import { getMediaState, mediaUrl, playAudio, setCallSpeaker, stopAudio, useMediaState } from '../core/media';
import FocusScope from './FocusScope';
import './call.css';

/** The provider owns outcomes and timing. This view only owns contact playback. */
export default function CallScreen() {
  const call = useDevice(state => state.call);
  const content = useDevice(state => state.content);
  const language = useDevice(state => state.settings.language);
  const now = useDevice(state => state.now);
  const sessionId = useDevice(state => state.sessionId);
  const [transcript, setTranscript] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const media = useMediaState();
  const person = content.contacts.find(contact => contact.id === call?.contactId);
  const recording = content.voiceMemos.find(memo => memo.id === call?.audioId);
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  const play = () => {
    const state = useDevice.getState();
    const active = state.call;
    if (!active || active.status !== 'active') return;
    const memo = state.content.voiceMemos.find(item => item.id === active.audioId);
    if (!memo?.src) return;
    void playAudio(memo.id, memo.src, { title: memo.title, sessionId: state.sessionId, callId: active.id }).then(() => {
      if (useDevice.getState().call?.id === active.id) setCallSpeaker(active.id, !!useDevice.getState().call?.speaker);
    });
  };
  useEffect(() => {
    if (call?.status === 'active') play();
    const callId = call?.id;
    return () => { if (getMediaState().callId === callId) stopAudio(); };
    // Capture the call, never a later contact's asynchronous completion.
  }, [call?.id, call?.status, call?.audioId, sessionId]);
  if (!call) return null;
  const seconds = call.startedAt ? Math.max(0, Math.floor((Date.parse(now) - Date.parse(call.startedAt)) / 1000)) : 0;
  const elapsed = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const playbackFailed = media.callId === call.id && media.status === 'failed';
  const playbackActive = media.callId === call.id && media.status === 'playing';
  return <FocusScope className="call-screen qamar-call" label={call.status === 'incoming' ? t('Incoming call', 'مكالمة واردة') : t('Call', 'مكالمة')}>
    <div className="call-heading"><span>{call.direction === 'incoming' ? t('Incoming call', 'مكالمة واردة') : t('Phone call', 'مكالمة هاتفية')}</span><div className="call-avatar" style={{ background: person?.avatarColor }}>{person?.avatar && !portraitFailed ? <img src={mediaUrl(person.avatar)} alt="" onError={() => setPortraitFailed(true)}/> : person?.initials ?? <Phone size={37}/>}</div><h2 dir="auto">{person ? language === 'ar' ? person.nameAr : person.name : call.number}</h2>{person && <bdi dir="ltr">{call.number}</bdi>}<p role="status" aria-live="polite">{call.status === 'incoming' ? t('Ringing…', 'بيرن…') : call.status === 'dialing' ? t('Calling…', 'جاري الاتصال…') : t('Connected', 'متصلة')}</p>{call.status === 'active' && <output aria-label={t('Call duration', 'مدة المكالمة')} dir="ltr">{elapsed}</output>}</div>
    {call.status === 'active' && <div className="call-conversation"><div className="call-secondary-controls"><button aria-pressed={!!call.speaker} onClick={() => { const enabled = !call.speaker; useDevice.getState().updateCall({ speaker: enabled }); setCallSpeaker(call.id, enabled); }}><span><Volume2 size={24}/></span>{t('Speaker', 'مكبر الصوت')}</button>{call.transcript && <button aria-expanded={transcript} onClick={() => setTranscript(!transcript)}><span><FileText size={24}/></span>{t('Transcript', 'نص المكالمة')}</button>}</div>
      {!recording?.src && <p className="call-media-note" role="status">{t('Recording unavailable', 'التسجيل مش متاح')}</p>}
      {recording?.src && playbackFailed && <div className="call-playback-error" role="alert"><p>{t('Audio could not play. Try again.', 'الصوت مشتغلش. جرب تاني.')}</p><button onClick={play}><RotateCcw size={17}/>{t('Retry audio', 'جرب الصوت تاني')}</button></div>}
      {recording?.src && !playbackActive && !playbackFailed && <button className="call-play-recording" onClick={play}>{t('Play recording', 'تشغيل التسجيل')}</button>}
      {transcript && <p className="call-transcript" dir="auto">{call.transcript}</p>}
    </div>}
    <div className="call-primary-controls">{call.status === 'incoming' && <button className="answer-call" onClick={() => useDevice.getState().answerCall()}><span><Phone size={28}/></span>{t('Answer', 'رد')}</button>}<button className="end-call" onClick={() => useDevice.getState().endCall()}><span><PhoneOff size={28}/></span>{call.status === 'incoming' ? t('Decline', 'رفض') : call.status === 'dialing' ? t('Cancel call', 'إلغاء المكالمة') : t('End call', 'إنهاء المكالمة')}</button></div>
  </FocusScope>;
}
