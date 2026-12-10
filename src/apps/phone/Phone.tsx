import { useEffect, useRef, useState } from 'react';
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, ChevronRight, Clock3, Delete, Grid3X3, MessageCircle, Phone, PhoneMissed, Search, Star, Users, Voicemail } from 'lucide-react';
import type { Contact } from '../../content';
import { useDevice } from '../../core/device';
import { useAppState } from '../../core/hooks';
import { getMediaState, mediaUrl, registerMediaElement, stopAudio } from '../../core/media';
import { normalizeSearch } from '../../core/communications';
import './phone.css';

const duration = (seconds: number) => `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
function Avatar({ person }: { person?: Contact }) {
  const [failed, setFailed] = useState(false);
  return <span className="phone-avatar avatar" style={{ background: person?.avatarColor }}>{person?.avatar && !failed ? <img src={mediaUrl(person.avatar)} alt="" onError={() => setFailed(true)}/> : person?.initials ?? '?'}</span>;
}
function VoiceRecording({ id, src, title, language }: { id: string; src?: string; title: string; language: 'en' | 'ar' }) {
  const ref = useRef<HTMLAudioElement>(null);
  const sessionId = useDevice(state => state.sessionId);
  const foreground = useDevice(state => state.current === 'phone' && !state.locked);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { if (!ref.current) return; return registerMediaElement(ref.current, { id, title, sessionId }); }, [id, title, sessionId, attempt]);
  useEffect(() => { if (!foreground && getMediaState().sourceId === id) stopAudio(); return () => { if (getMediaState().sourceId === id) stopAudio(); }; }, [foreground, id]);
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  return <section className="phone-voicemail"><Voicemail size={22}/><strong dir="auto">{title}</strong>{src && !error ? <audio key={attempt} ref={ref} aria-label={title} controls preload="none" src={mediaUrl(src)} onError={() => setError(true)}/> : <p role="status">{t('Recording unavailable', 'التسجيل مش متاح')}</p>}{src && error && <button onClick={() => { setError(false); setAttempt(value => value + 1); }}>{t('Retry recording', 'إعادة محاولة التسجيل')}</button>}</section>;
}

export function PhoneApp({ language, contactsOnly = false }: { language: 'en' | 'ar'; contactsOnly?: boolean }) {
  const content = useDevice(state => state.content);
  const startCall = useDevice(state => state.startCall);
  const mutate = useDevice(state => state.mutateContent);
  const app = contactsOnly ? 'contacts' : 'phone';
  const [tab, setTab] = useAppState(app, 'tab', contactsOnly ? 'contacts' : 'favorites');
  const [query, setQuery] = useAppState(app, 'query', '');
  // Preserve the prepared contact route key for existing saves.
  const [selected, setSelected] = useAppState<string | null>(app, 'contact', null);
  const [number, setNumber] = useAppState('phone', 'number', '');
  const [missedOnly, setMissedOnly] = useAppState('phone', 'missedOnly', false);
  const [feedback, setFeedback] = useState('');
  const contact = content.contacts.find(person => person.id === selected);
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  const name = (person: Contact) => language === 'ar' ? person.nameAr : person.name;
  const locale = language === 'ar' ? 'ar-EG' : 'en-GB';
  const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', timeZone: content.system.timezone });
  const time = (iso: string) => new Date(iso).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', timeZone: content.system.timezone });
  const relationship = (person: Contact) => ({ family: t('Family', 'العيلة'), friend: t('Friend', 'صديقة'), university: t('University', 'الجامعة'), work: t('Work', 'الشغل'), service: t('Service', 'خدمة') }[person.relationship]);
  const outcome = (value?: string) => ({ answered: t('Answered', 'تم الرد'), ended: t('Completed', 'انتهت'), busy: t('Busy', 'مشغول'), no_answer: t('No answer', 'بدون رد'), noAnswer: t('No answer', 'بدون رد'), unavailable: t('Unavailable', 'غير متاح'), declined: t('Declined', 'مرفوضة'), cancelled: t('Cancelled', 'اتلغت'), interrupted: t('Interrupted', 'انقطعت'), voicemail: t('Voicemail', 'البريد الصوتي') } as Record<string, string>)[value ?? ''] ?? '';
  const callDirection = (direction: string) => direction === 'missed' ? t('Missed', 'فائتة') : direction === 'incoming' ? t('Incoming', 'واردة') : t('Outgoing', 'صادرة');
  const people = content.contacts.filter(person => (contactsOnly || tab !== 'favorites' || person.favorite) && normalizeSearch(`${person.name} ${person.nameAr} ${person.nickname ?? ''} ${person.phone}`).includes(normalizeSearch(query))).sort((a, b) => name(a).localeCompare(name(b), language));
  const calls = content.callHistory.filter(call => !missedOnly || call.direction === 'missed').slice().sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
  const messages = (person: Contact) => {
    const state = useDevice.getState();
    const existing = state.content.conversations.find(item => (item.channel ?? 'messages') === 'messages' && item.participantIds.length === 2 && item.participantIds.includes(person.id));
    const threadId = existing?.id ?? `local-messages-${person.id}`;
    if (!existing) state.mutateContent(draft => draft.conversations.push({ id: threadId, participantIds: [draft.owner.id, person.id], messageIds: [], channel: 'messages' }));
    state.setAppValue('messages', 'selected', threadId); state.openApp('messages');
  };
  const dial = () => {
    if (!/^[\d+*# xX-]{3,24}$/.test(number)) { setFeedback(t('Enter at least three digits', 'اكتب تلات أرقام على الأقل')); return; }
    const digits = number.replace(/[^\d]/g, '');
    const person = content.contacts.find(item => item.phone === number || (/^[+\d -]+$/.test(item.phone) && item.phone.replace(/[^\d]/g, '') === digits));
    setFeedback(''); startCall(person?.id, number);
  };
  const tabs = [
    { id: 'favorites', en: 'Favorites', ar: 'المفضلة', Icon: Star }, { id: 'recents', en: 'Recents', ar: 'الأخيرة', Icon: Clock3 },
    { id: 'contacts', en: 'Contacts', ar: 'الأسماء', Icon: Users }, { id: 'keypad', en: 'Keypad', ar: 'الأرقام', Icon: Grid3X3 }, { id: 'voicemail', en: 'Voicemail', ar: 'البريد الصوتي', Icon: Voicemail },
  ];
  if (contact) return <section className="qamar-phone phone-detail contact-detail">
    <div className="phone-detail-head"><button className="inline-back" onClick={() => setSelected(null)}><ArrowLeft size={18}/>{t('Contacts', 'جهات الاتصال')}</button></div>
    <Avatar person={contact}/><h2 dir="auto">{name(contact)}</h2>{contact.nickname && <p dir="auto">{contact.nickname}</p>}<p className="phone-secondary">{relationship(contact)}</p>
    <div className="phone-actions"><button onClick={() => startCall(contact.id)}><Phone size={21}/>{t('Call', 'اتصال')}</button><button onClick={() => messages(contact)}><MessageCircle size={21}/>{t('Messages', 'الرسائل')}</button><button aria-pressed={!!contact.favorite} onClick={() => mutate(draft => { const person = draft.contacts.find(item => item.id === contact.id); if (person) person.favorite = !person.favorite; })}><Star size={21} fill={contact.favorite ? 'currentColor' : 'none'}/>{t('Favorite', 'المفضلة')}</button></div>
    <dl className="phone-details"><dt>{t('Mobile', 'محمول')}</dt><dd><bdi dir="ltr">{contact.phone}</bdi></dd>{contact.email && <><dt>{t('Email', 'البريد الإلكتروني')}</dt><dd><bdi dir="ltr">{contact.email}</bdi></dd></>}{contact.note && <><dt>{t('Notes', 'ملاحظات')}</dt><dd dir="auto">{contact.note}</dd></>}</dl>
    <h3>{t('Call history', 'سجل المكالمات')}</h3>{content.callHistory.filter(call => call.contactId === contact.id).slice().sort((a,b) => Date.parse(b.startedAt) - Date.parse(a.startedAt)).map(call => <div className="phone-record" key={call.id}><span>{callDirection(call.direction)}{outcome(call.outcome) ? ` · ${outcome(call.outcome)}` : ''}<small>{date(call.startedAt)} · {time(call.startedAt)}</small></span><bdi dir="ltr">{duration(call.durationSeconds)}</bdi></div>)}
  </section>;
  return <div className="qamar-phone phone-view">
    <div className="phone-scroll">
      {tab === 'keypad' && !contactsOnly ? <section className="phone-keypad" onKeyDown={event => { if (event.nativeEvent.isComposing) return; if (/^[\d*#]$/.test(event.key)) { event.preventDefault(); setNumber(value => (value + event.key).slice(0, 24)); } else if (event.key === 'Backspace') { event.preventDefault(); setNumber(value => value.slice(0,-1)); } else if (event.key === 'Enter' && event.target === event.currentTarget) { event.preventDefault(); dial(); } }} tabIndex={0} aria-label={t('Dial keypad', 'لوحة الاتصال')}>
        <output className="dial-number" aria-label={t('Dialed number', 'الرقم المكتوب')} dir="ltr">{number || '\u00a0'}</output><div className="dial-grid" dir="ltr">{'123456789*0#'.split('').map((digit, index) => <button key={digit} onClick={() => setNumber(value => (value + digit).slice(0,24))}><b>{digit}</b><small>{['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'][index] ?? ''}</small></button>)}</div><div className="dial-actions"><button aria-label={t('Clear number', 'مسح الرقم')} disabled={!number} onClick={() => setNumber('')}>{t('Clear', 'مسح')}</button><button className="call-button" aria-label={t('Call number', 'اتصال بالرقم')} disabled={!number} onClick={dial}><Phone size={26}/></button><button aria-label={t('Delete digit', 'حذف رقم')} disabled={!number} onClick={() => setNumber(value => value.slice(0,-1))}><Delete size={22}/></button></div>{feedback && <p role="status" className="phone-feedback">{feedback}</p>}
      </section> : tab === 'recents' && !contactsOnly ? <section className="phone-recents"><div className="phone-filter"><button aria-pressed={!missedOnly} onClick={() => setMissedOnly(false)}>{t('All calls', 'كل المكالمات')}</button><button aria-pressed={missedOnly} onClick={() => setMissedOnly(true)}>{t('Missed calls', 'المكالمات الفائتة')}</button></div>{calls.map(call => { const person = content.contacts.find(item => item.id === call.contactId); return <button className={`contact-row phone-contact-row ${call.direction === 'missed' ? 'missed-call' : ''}`} key={call.id} onClick={() => person && setSelected(person.id)}><span className="phone-call-icon">{call.direction === 'missed' ? <PhoneMissed size={18}/> : call.direction === 'incoming' ? <ArrowDownLeft size={18}/> : <ArrowUpRight size={18}/>}</span><span><b dir="auto">{person ? name(person) : t('Unknown', 'غير معروف')}</b><small>{callDirection(call.direction)} · {duration(call.durationSeconds)} {outcome(call.outcome) && ` · ${outcome(call.outcome)}`}</small></span><time dateTime={call.startedAt}>{date(call.startedAt)}<small>{time(call.startedAt)}</small></time></button>; })}{!calls.length && <p className="phone-empty">{missedOnly ? t('No missed calls', 'مفيش مكالمات فائتة') : t('No recent calls', 'مفيش مكالمات حديثة')}</p>}</section> : tab === 'voicemail' && !contactsOnly ? <section className="phone-voicemails">{content.voiceMemos.filter(memo => memo.id.startsWith('voicemail-')).map(memo => <VoiceRecording key={memo.id} id={memo.id} title={memo.title} src={memo.src} language={language}/>)}{!content.voiceMemos.some(memo => memo.id.startsWith('voicemail-')) && <div className="phone-empty"><Voicemail size={38}/><p>{t('No voicemail', 'مفيش بريد صوتي')}</p></div>}</section> : <>
        <label className="phone-search search-field"><Search size={18}/><input aria-label={t('Search contacts', 'بحث في جهات الاتصال')} placeholder={t('Search contacts', 'بحث في جهات الاتصال')} value={query} onChange={event => setQuery(event.target.value)}/></label>
        <div className="phone-contacts contacts-list">{people.map((person,index) => <div key={person.id}>{(index === 0 || name(people[index - 1])[0] !== name(person)[0]) && <h3 className="phone-letter">{name(person)[0].toLocaleUpperCase()}</h3>}<button className="phone-contact-row contact-row" onClick={() => setSelected(person.id)}><Avatar person={person}/><span><b dir="auto">{name(person)}</b><small><bdi dir="ltr">{person.phone}</bdi></small></span><ChevronRight size={18}/></button></div>)}{!people.length && <p className="phone-empty">{t('No contacts found', 'مفيش أسماء مطابقة')}</p>}</div>
      </>}
    </div>
    {!contactsOnly && <nav className="phone-tabs" aria-label={t('Phone sections', 'أقسام الهاتف')}>{tabs.map(({ id, en, ar, Icon }) => <button key={id} aria-pressed={tab === id} onClick={() => { setTab(id); setFeedback(''); }}><Icon size={20}/><span>{t(en, ar)}</span></button>)}</nav>}
  </div>;
}
