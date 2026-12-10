import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bookmark, Check, ChevronRight, Heart, Mail, MapPin, MessageCircle, Pause, Phone, Play, Plus, Search, Star, Trash2, X } from 'lucide-react';
import type { AppId, CalendarEvent, Contact, EmailAttachment, EmailMessage } from '../content';
import { useDevice } from '../core/device';
import { useAppState } from '../core/hooks';
import { mediaUrl } from '../core/media';
import { deviceEvents } from '../core/events';
import './secondary.css';

type Language = 'en' | 'ar';
type Props = { language: Language };
const label = (language: Language, en: string, ar: string) => language === 'ar' ? ar : en;
const uid = () => crypto.randomUUID();
const duration = (seconds: number) => `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
function usePhoneContent() { return useDevice(state => state.content); }
function useVirtualDate() { return useDevice(state => state.now); }
function Empty({ children }: { children: React.ReactNode }) { return <p className="app-empty">{children}</p>; }
function SearchField({ value, onChange, name }: { value: string; onChange: (value: string) => void; name: string }) {
  return <label className="search-field"><Search size={17}/><input aria-label={name} placeholder={name} value={value} onChange={event => onChange(event.target.value)}/></label>;
}
function formatTime(iso: string, language: Language, zone = 'Africa/Cairo') {
  return new Date(iso).toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: zone });
}
function formatDate(iso: string, language: Language, zone = 'Africa/Cairo') {
  return new Date(iso).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: zone });
}
function dateKey(iso: string, zone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: zone }).formatToParts(new Date(iso));
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type)?.value).join('-');
}

export function PhoneApp({ language, contactsOnly = false }: Props & { contactsOnly?: boolean }) {
  const content = usePhoneContent();
  const startCall = useDevice(state => state.startCall);
  const volume = useDevice(state => state.settings.volume);
  const mutateContent = useDevice(state => state.mutateContent);
  const [tab, setTab] = useAppState(contactsOnly ? 'contacts' : 'phone', 'tab', contactsOnly ? 'contacts' : 'favorites');
  const [query, setQuery] = useAppState(contactsOnly ? 'contacts' : 'phone', 'query', '');
  const [selected, setSelected] = useAppState<string | null>(contactsOnly ? 'contacts' : 'phone', 'contact', null);
  const [number, setNumber] = useAppState('phone', 'number', '');
  const contact = content.contacts.find(person => person.id === selected);
  const name = (person: Contact) => language === 'ar' ? person.nameAr : person.name;
  const people = content.contacts.filter(person => (tab !== 'favorites' || person.favorite) && `${person.name} ${person.nameAr} ${person.phone}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => name(a).localeCompare(name(b), language));
  const tabs = contactsOnly ? [] : [['favorites', 'Favorites', 'المفضلة'], ['recents', 'Recents', 'الأخيرة'], ['contacts', 'Contacts', 'جهات الاتصال'], ['keypad', 'Keypad', 'لوحة الأرقام'], ['voicemail', 'Voicemail', 'البريد الصوتي']];
  if (contact) return <div className="contact-detail secondary-pad">
    <button className="text-action" onClick={() => setSelected(null)}><ArrowLeft size={17}/>{label(language, 'Contacts', 'جهات الاتصال')}</button>
    <span className="avatar large" style={{ background: contact.avatarColor }}>{contact.initials}</span><h2>{name(contact)}</h2>
    <p><bdi dir="ltr">{contact.phone}</bdi></p>
    <div className="action-strip"><button onClick={() => startCall(contact.id)}><Phone size={19}/>{label(language, 'Call', 'اتصال')}</button><button onClick={() => { const state = useDevice.getState(); const conversation = content.conversations.find(item => item.participantIds.includes(contact.id)); if (conversation) state.setAppValue('messages', 'selected', conversation.id); state.openApp('messages'); }}><MessageCircle size={19}/>{label(language, 'Messages', 'الرسائل')}</button><button aria-pressed={!!contact.favorite} onClick={() => mutateContent(draft => { const person = draft.contacts.find(item => item.id === contact.id); if (person) person.favorite = !person.favorite; })}><Star size={19} fill={contact.favorite ? 'currentColor' : 'none'}/>{label(language, 'Favorite', 'المفضلة')}</button></div>
    <div className="detail-block"><small>{label(language, 'Mobile · fictional number', 'محمول · رقم خيالي')}</small><bdi dir="ltr">{contact.phone}</bdi>{contact.email && <bdi dir="ltr">{contact.email}</bdi>}<p>{contact.note ?? contact.relationship}</p></div>
  </div>;
  return <div className="phone-view secondary-app">
    {!!tabs.length && <nav className="secondary-tabs" aria-label={label(language, 'Phone sections', 'أقسام الهاتف')}>{tabs.map(([id, en, ar]) => <button className={tab === id ? 'active' : ''} key={id} onClick={() => setTab(id)}>{label(language, en, ar)}</button>)}</nav>}
    {tab === 'keypad' ? <><output className="dial-number" aria-label="Dialed number" dir="ltr">{number || '\u00a0'}</output><div className="dial-grid" dir="ltr">{'123456789*0#'.split('').map((digit, index) => <button key={digit} onClick={() => setNumber(value => (value + digit).slice(0, 24))}><b>{digit}</b><small>{['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'][index] ?? ''}</small></button>)}</div><div className="dial-actions"><button className="call-button" aria-label={label(language, 'Call number', 'اتصال بالرقم')} disabled={!number} onClick={() => startCall(undefined, number)}><Phone size={24}/></button><button aria-label={label(language, 'Delete digit', 'حذف رقم')} onClick={() => setNumber(value => value.slice(0, -1))}>⌫</button></div><p className="small-print">{label(language, 'Calls stay inside this fictional phone.', 'المكالمات داخل الهاتف الخيالي فقط.')}</p></> : tab === 'recents' ? <div className="contacts-list">{content.callHistory.slice().sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt)).map(call => { const person = content.contacts.find(item => item.id === call.contactId); return <button className={`contact-row ${call.direction === 'missed' ? 'missed-call' : ''}`} key={call.id} onClick={() => person && setSelected(person.id)}><span className="avatar" style={{ background: person?.avatarColor }}>{person?.initials ?? '?'}</span><span><b>{person ? name(person) : label(language, 'Unknown', 'غير معروف')}</b><small>{label(language, call.direction, call.direction === 'missed' ? 'فائتة' : call.direction === 'incoming' ? 'واردة' : 'صادرة')} · {duration(call.durationSeconds)}</small></span><time>{formatDate(call.startedAt, language, content.system.timezone)}</time></button>; })}{!content.callHistory.length && <Empty>{label(language, 'No recent calls', 'لا مكالمات حديثة')}</Empty>}</div> : tab === 'voicemail' ? <div className="secondary-pad"><h2>{label(language, 'Voicemail', 'البريد الصوتي')}</h2><p>{label(language, 'Saved local sample from Sara', 'نموذج محلي محفوظ من سارة')}</p>{content.voiceMemos[2]?.src ? <audio className="sample-audio" aria-label={label(language, 'Voicemail playback', 'تشغيل البريد الصوتي')} controls preload="none" src={mediaUrl(content.voiceMemos[2].src)} onPlay={event => { event.currentTarget.volume = volume; deviceEvents.emit({ type: "AUDIO_PLAYED", audioId: content.voiceMemos[2].id, at: useDevice.getState().now }); }}/> : <Empty>{label(language, 'No voicemail', 'لا بريد صوتي')}</Empty>}</div> : <><SearchField value={query} onChange={setQuery} name={label(language, 'Search contacts', 'بحث في جهات الاتصال')}/><div className="contacts-list">{people.map((person, index) => <div key={person.id}>{(index === 0 || name(people[index - 1])[0] !== name(person)[0]) && <h3 className="contact-group">{name(person)[0].toLocaleUpperCase()}</h3>}<button className="contact-row" onClick={() => setSelected(person.id)}><span className="avatar" style={{ background: person.avatarColor }}>{person.initials}</span><span><b>{name(person)}</b><small dir="ltr">{person.phone}</small></span><ChevronRight size={17}/></button></div>)}{!people.length && <Empty>{label(language, 'No contacts found', 'لا توجد نتائج')}</Empty>}</div></>}
  </div>;
}

type ComposeState = { to: string; subject: string; body: string; id?: string; threadId?: string };
export function MailApp({ language }: Props) {
  const content = usePhoneContent();
  const now = useVirtualDate();
  const mutateContent = useDevice(state => state.mutateContent);
  const [folder, setFolder] = useAppState<EmailMessage['folder']>('mail', 'folder', 'inbox');
  const [query, setQuery] = useAppState('mail', 'query', '');
  const [selected, setSelected] = useAppState<string | null>('mail', 'selected', null);
  const [compose, setCompose] = useAppState<ComposeState | null>('mail', 'compose', null);
  const [attachment, setAttachment] = useState<EmailAttachment | null>(null);
  const folders: [EmailMessage['folder'], string, string][] = [['inbox', 'Inbox', 'الوارد'], ['sent', 'Sent', 'المرسل'], ['drafts', 'Drafts', 'المسودات'], ['archive', 'Archive', 'الأرشيف'], ['trash', 'Trash', 'المحذوفات']];
  const mail = content.emails.find(item => item.id === selected);
  const filtered = content.emails.filter(item => item.folder === folder && `${item.senderName} ${item.subject} ${item.body}`.toLowerCase().includes(query.toLowerCase()));
  const save = (send: boolean) => {
    if (!compose || (send && (!compose.to.includes('@') || !compose.subject.trim() || !compose.body.trim()))) return;
    const next: EmailMessage = { id: compose.id ?? uid(), threadId: compose.threadId ?? compose.id ?? uid(), senderName: content.owner.displayName, senderEmail: content.owner.email, recipientName: compose.to, recipientEmail: compose.to, subject: compose.subject || label(language, 'No subject', 'بدون عنوان'), body: compose.body, sentAt: now, folder: send ? 'sent' : 'drafts' };
    mutateContent(draft => { draft.emails = [...draft.emails.filter(item => item.id !== next.id), next]; });
    setCompose(null); setFolder(send ? 'sent' : 'drafts'); setSelected(null);
  };
  if (compose) return <form className="compose-mail secondary-pad" onSubmit={event => { event.preventDefault(); save(true); }}><div className="action-strip"><button type="button" onClick={() => save(false)}>{label(language, 'Save draft', 'حفظ مسودة')}</button><button type="submit">{label(language, 'Send locally', 'إرسال محلي')}</button></div><label>{label(language, 'To', 'إلى')}<input aria-label="Recipient" type="email" value={compose.to} onChange={event => setCompose({ ...compose, to: event.target.value })} required/></label><label>{label(language, 'Subject', 'العنوان')}<input aria-label="Subject" value={compose.subject} onChange={event => setCompose({ ...compose, subject: event.target.value })} required/></label><textarea aria-label="Email body" value={compose.body} onChange={event => setCompose({ ...compose, body: event.target.value })} required/><p className="small-print">{label(language, 'Mail is stored on this device only.', 'الرسائل محفوظة على هذا الجهاز فقط.')}</p></form>;
  if (mail) return <div className="mail-view secondary-pad"><div className="action-strip"><button onClick={() => setSelected(null)}><ArrowLeft size={17}/>{label(language, 'Mailbox', 'صندوق البريد')}</button>{mail.folder === 'drafts' ? <button onClick={() => setCompose({ to: mail.recipientEmail, subject: mail.subject, body: mail.body, id: mail.id, threadId: mail.threadId })}>{label(language, 'Edit draft', 'تعديل المسودة')}</button> : <button onClick={() => { mutateContent(draft => { const item = draft.emails.find(item => item.id === mail.id); if (item) item.folder = item.folder === 'archive' ? 'inbox' : 'archive'; }); setSelected(null); }}>{mail.folder === 'archive' ? label(language, 'Move to Inbox', 'نقل للوارد') : label(language, 'Archive', 'أرشفة')}</button>}<button aria-label={label(language, 'Move to Trash', 'نقل للمحذوفات')} onClick={() => { mutateContent(draft => { const item = draft.emails.find(item => item.id === mail.id); if (item) item.folder = item.folder === 'trash' ? 'inbox' : 'trash'; }); setSelected(null); }}><Trash2 size={18}/></button></div><h2 dir="auto">{mail.subject}</h2>{content.emails.filter(item => item.threadId === mail.threadId).map(item => <article className="email-thread" key={item.id}><div className="mail-detail-head"><span className="avatar blue">{item.senderName[0]}</span><div><b>{item.senderName}</b><small><bdi>{item.senderEmail}</bdi></small><small>{label(language, 'To', 'إلى')}: <bdi>{item.recipientEmail}</bdi></small></div></div><time>{formatDate(item.sentAt, language, content.system.timezone)} · {formatTime(item.sentAt, language, content.system.timezone)}</time><p className="mail-body" dir="auto">{item.body}</p>{item.attachments?.map(file => <button className="attachment-row" key={file.id} onClick={() => setAttachment(file)}><Mail size={18}/>{file.name}<small>{file.sizeLabel}</small></button>)}</article>)}{attachment && <div className="inline-preview"><button aria-label="Close attachment" onClick={() => setAttachment(null)}><X size={18}/></button><h3>{attachment.name}</h3><p>{attachment.sizeLabel}</p>{attachment.src ? <>{attachment.kind === 'image' ? <img src={mediaUrl(attachment.src)} alt={attachment.name}/> : attachment.kind === 'pdf' || attachment.src.endsWith('.pdf') ? <iframe title={attachment.name} src={mediaUrl(attachment.src)}/> : null}<a href={mediaUrl(attachment.src)} target="_blank" rel="noreferrer">{label(language, 'Open attachment', 'فتح المرفق')}</a></> : <p>{label(language, 'No local preview is bundled for this attachment.', 'لا توجد معاينة محلية لهذا المرفق.')}</p>}</div>}<button className="text-action" onClick={() => setCompose({ to: mail.senderEmail, subject: `Re: ${mail.subject}`, body: '', threadId: mail.threadId })}>{label(language, 'Reply', 'رد')}</button></div>;
  return <div className="mail-view secondary-app"><nav className="secondary-tabs" aria-label="Mailboxes">{folders.map(([id, en, ar]) => <button className={folder === id ? 'active' : ''} key={id} onClick={() => setFolder(id)}>{label(language, en, ar)}</button>)}</nav><div className="action-strip"><span>{filtered.length} {label(language, 'messages', 'رسالة')}</span><button onClick={() => setCompose({ to: '', subject: '', body: '' })}><Plus size={17}/>{label(language, 'Compose', 'إنشاء')}</button></div><SearchField value={query} onChange={setQuery} name={label(language, 'Search mail', 'بحث في البريد')}/>{filtered.map(item => <button className={`mail-row ${item.unread ? 'unread-mail' : ''}`} key={item.id} onClick={() => { setSelected(item.id); mutateContent(draft => { const email = draft.emails.find(email => email.id === item.id); if (email) email.unread = false; }); }}><span className="avatar blue">{item.senderName[0]}</span><span><b>{item.senderName}</b><strong>{item.subject}</strong><small dir="auto">{item.body}</small></span><time>{formatDate(item.sentAt, language, content.system.timezone)}</time></button>)}{!filtered.length && <Empty>{label(language, 'No messages here', 'لا توجد رسائل هنا')}</Empty>}</div>;
}

type BrowserTab = { id: string; history: string[]; position: number };
export function BrowserApp({ language }: Props) {
  const content = usePhoneContent();
  const now = useVirtualDate();
  const mutateContent = useDevice(state => state.mutateContent);
  const [tabs, setTabs] = useAppState<BrowserTab[]>('browser', 'tabs', [{ id: 'tab-first', history: [''], position: 0 }]);
  const [active, setActive] = useAppState('browser', 'active', 'tab-first');
  const [addressDraft, setAddressDraft] = useState<{ pageId: string; value: string } | null>(null);
  const [section, setSection] = useAppState('browser', 'section', 'page');
  const tab = tabs.find(item => item.id === active) ?? tabs[0];
  const pageId = tab?.history[tab.position] ?? '';
  const page = content.browserPages.find(item => item.id === pageId);
  const address = addressDraft?.pageId === pageId ? addressDraft.value : page?.url ?? (pageId.startsWith('search:') ? pageId.slice(7) : '');
  const navigate = (value: string) => {
    const known = content.browserPages.find(item => item.id === value || item.url.replace(/^https?:\/\//, '') === value.replace(/^https?:\/\//, ''));
    const id = known?.id ?? `search:${value}`;
    setTabs(items => items.map(item => item.id === tab.id ? { ...item, history: [...item.history.slice(0, item.position + 1), id], position: item.position + 1 } : item)); setSection('page');
    if (known) { mutateContent(draft => { draft.browserHistory.push({ id: uid(), pageId: known.id, visitedAt: now }); }); deviceEvents.emit({ type: 'BROWSER_PAGE_VIEWED', pageId: known.id, at: now }); }
  };
  const historyMove = (offset: number) => {
    const position = Math.max(0, Math.min(tab.history.length - 1, tab.position + offset));
    setTabs(items => items.map(item => item.id === tab.id ? { ...item, position } : item));
    const known = content.browserPages.find(item => item.id === tab.history[position]);
    if (known) deviceEvents.emit({ type: 'BROWSER_PAGE_VIEWED', pageId: known.id, at: now });
  };
  const bookmarked = !!page && content.browserBookmarks.some(item => item.pageId === page.id);
  const matches = content.browserPages.filter(item => `${item.title} ${item.summary} ${item.body}`.toLowerCase().includes(pageId.slice(7).toLowerCase()));
  return <div className="browser-view secondary-app"><form className="address-bar" onSubmit={event => { event.preventDefault(); navigate(address.trim()); }}><input dir="ltr" aria-label={label(language, 'Address or fictional search', 'عنوان أو بحث خيالي')} placeholder={label(language, 'Search or enter address', 'بحث أو عنوان')} value={address} onChange={event => setAddressDraft({ pageId, value: event.target.value })}/><button aria-label={label(language, 'Go', 'انتقال')}><ChevronRight size={18}/></button></form><nav className="browser-toolbar"><button disabled={tab.position === 0} aria-label={label(language, 'Back in browser', 'السابق في المتصفح')} onClick={() => historyMove(-1)}><ArrowLeft size={18}/></button><button disabled={tab.position === tab.history.length - 1} aria-label={label(language, 'Forward', 'التالي')} onClick={() => historyMove(1)}><ChevronRight size={18}/></button><button className={section === 'bookmarks' ? 'active' : ''} onClick={() => setSection(section === 'bookmarks' ? 'page' : 'bookmarks')}>{label(language, 'Bookmarks', 'الإشارات')}</button><button onClick={() => setSection(section === 'history' ? 'page' : 'history')}>{label(language, 'History', 'السجل')}</button><button onClick={() => setSection(section === 'tabs' ? 'page' : 'tabs')}>{tabs.length} {label(language, 'Tabs', 'تبويبات')}</button></nav>
    {section === 'tabs' ? <div className="secondary-pad"><button className="text-action" onClick={() => { const id = uid(); setTabs(items => [...items, { id, history: [''], position: 0 }]); setActive(id); setSection('page'); }}><Plus size={18}/>{label(language, 'New tab', 'تبويب جديد')}</button>{tabs.map(item => <div className="browser-tab-row" key={item.id}><button onClick={() => { setActive(item.id); setSection('page'); }}>{content.browserPages.find(page => page.id === item.history[item.position])?.title ?? label(language, 'Start page', 'صفحة البداية')}</button>{tabs.length > 1 && <button aria-label={label(language, 'Close tab', 'إغلاق التبويب')} onClick={() => { const remaining = tabs.filter(other => other.id !== item.id); setTabs(remaining); if (active === item.id) setActive(remaining[0].id); }}><X size={17}/></button>}</div>)}</div> : section === 'history' || section === 'bookmarks' ? <div className="secondary-pad"><h2>{section === 'history' ? label(language, 'History', 'السجل') : label(language, 'Bookmarks', 'الإشارات')}</h2>{(section === 'history' ? content.browserHistory.slice().reverse() : content.browserBookmarks).map(item => { const saved = content.browserPages.find(page => page.id === item.pageId); return saved && <button className="browser-link" key={item.id} onClick={() => navigate(saved.id)}><b>{saved.title}</b><small dir="ltr">{saved.url}</small></button>; })}</div> : page ? <article className="fictional-page" style={{ '--page-accent': page.accent } as React.CSSProperties}><header><span>{page.host}</span><button aria-label={label(language, 'Bookmark page', 'حفظ الصفحة')} aria-pressed={bookmarked} onClick={() => mutateContent(draft => { draft.browserBookmarks = bookmarked ? draft.browserBookmarks.filter(item => item.pageId !== page.id) : [...draft.browserBookmarks, { id: uid(), pageId: page.id, title: page.title }]; })}><Bookmark size={19} fill={bookmarked ? 'currentColor' : 'none'}/></button></header><h2>{page.title}</h2><p className="page-summary">{page.summary}</p><p>{page.body}</p><hr/><small>{label(language, 'Local fictional website', 'موقع خيالي محلي')}</small></article> : pageId.startsWith('search:') ? <div className="secondary-pad"><h2>{label(language, 'Search results', 'نتائج البحث')}</h2>{matches.map(item => <button className="browser-link" key={item.id} onClick={() => navigate(item.id)}><b>{item.title}</b><small>{item.url}</small><span>{item.summary}</span></button>)}{!matches.length && <Empty>{label(language, 'No fictional pages match. Try coffee, transit or university.', 'لا توجد صفحات مطابقة. جرّب coffee أو transit أو university.')}</Empty>}</div> : <div className="secondary-pad"><div className="browser-hero"><h2>{label(language, `Good morning, ${content.owner.displayName.split(' ')[0]}`, `صباح الخير، ${content.owner.displayNameAr.split(' ')[0]}`)}</h2><p>{label(language, 'Your familiar corners of the web.', 'صفحاتك المفضلة من الويب.')}</p></div>{content.browserPages.map(item => <button className="browser-link" key={item.id} onClick={() => navigate(item.id)}><Bookmark size={18}/><b>{item.title}</b><small>{item.host}</small></button>)}</div>}
  </div>;
}

export function SocialApp({ language }: Props) {
  const content = usePhoneContent();
  const mutateContent = useDevice(state => state.mutateContent);
  const [query, setQuery] = useAppState('social', 'query', '');
  const [section, setSection] = useAppState('social', 'section', 'feed');
  const [profile, setProfile] = useAppState<string | null>('social', 'profile', null);
  const [story, setStory] = useState<string | null>(null);
  const [comments, setComments] = useAppState<string | null>('social', 'comments', null);
  const [comment, setComment] = useState('');
  const posts = content.socialPosts.filter(post => (!profile || post.authorId === profile) && (section !== 'saved' || post.saved) && `${post.authorName} ${post.caption} ${post.authorHandle}`.toLowerCase().includes(query.toLowerCase()));
  const authors = content.socialPosts.filter((post, index, items) => items.findIndex(item => item.authorId === post.authorId) === index);
  const profilePost = content.socialPosts.find(post => post.authorId === profile);
  const storyPost = content.socialPosts.find(post => post.id === story);
  return <div className="social-view secondary-app"><nav className="secondary-tabs"><button className={section === 'feed' ? 'active' : ''} onClick={() => { setSection('feed'); setProfile(null); }}>{label(language, 'Feed', 'المنشورات')}</button><button className={section === 'saved' ? 'active' : ''} onClick={() => { setSection('saved'); setProfile(null); }}>{label(language, 'Saved', 'المحفوظات')}</button><button className={section === 'messages' ? 'active' : ''} onClick={() => setSection('messages')}>{label(language, 'Messages', 'الرسائل')}</button></nav><SearchField value={query} onChange={setQuery} name={label(language, 'Search Midan', 'بحث في ميدان')}/>
    {section === 'messages' ? <div className="secondary-pad">{content.conversations.slice(0, 5).map(conversation => <button className="browser-link" key={conversation.id} onClick={() => { const state = useDevice.getState(); state.setAppValue('messages', 'selected', conversation.id); state.openApp('messages'); }}><b>{language === 'ar' ? conversation.titleAr : conversation.title}</b><span dir="auto">{content.messages.find(item => item.id === conversation.messageIds.at(-1))?.text}</span></button>)}</div> : <>{profilePost ? <section className="social-profile secondary-pad"><button className="text-action" onClick={() => setProfile(null)}><ArrowLeft size={17}/>{label(language, 'Feed', 'المنشورات')}</button><span className="avatar large" style={{ background: profilePost.avatarColor }}>{profilePost.authorName[0]}</span><h2>{profilePost.authorName}</h2><p>{profilePost.authorHandle}</p><small>{content.socialPosts.filter(post => post.authorId === profile).length} {label(language, 'posts', 'منشور')}</small></section> : <div className="stories">{authors.map(post => <button className="story" key={post.authorId} onClick={() => setStory(post.id)}><span style={{ background: post.avatarColor, backgroundImage: post.imageSrc ? `url("${mediaUrl(post.imageSrc)}")` : undefined }}>{!post.imageSrc && post.authorName[0]}</span><small>{post.authorName.split(' ')[0]}</small></button>)}</div>}
    {storyPost && <div className="story-view"><button aria-label={label(language, 'Close story', 'إغلاق القصة')} onClick={() => setStory(null)}><X size={20}/></button><b>{storyPost.authorName}</b>{storyPost.imageSrc && <img src={mediaUrl(storyPost.imageSrc)} alt={storyPost.caption}/>}<p dir="auto">{storyPost.caption}</p></div>}
    {posts.map(post => <article className="post" key={post.id}><button className="post-head profile-link" onClick={() => setProfile(post.authorId)}><span className="avatar" style={{ background: post.avatarColor }}>{post.authorName[0]}</span><span><b>{post.authorName}</b><small>{post.authorHandle} · {formatDate(post.createdAt, language, content.system.timezone)}</small></span></button><p dir="auto">{post.caption}</p>{post.imageSrc && <img loading="lazy" src={mediaUrl(post.imageSrc)} alt={post.caption}/>}<div className="post-actions"><button aria-label={label(language, 'Like post', 'إعجاب')} aria-pressed={!!post.liked} className={post.liked ? 'liked' : ''} onClick={() => mutateContent(draft => { const item = draft.socialPosts.find(item => item.id === post.id); if (item) { item.likes += item.liked ? -1 : 1; item.liked = !item.liked; } })}><Heart size={20} fill={post.liked ? 'currentColor' : 'none'}/>{post.likes}</button><button aria-label={label(language, 'Comments', 'التعليقات')} onClick={() => setComments(comments === post.id ? null : post.id)}><MessageCircle size={20}/>{post.comments.length}</button><button aria-label={label(language, 'Save post', 'حفظ المنشور')} aria-pressed={!!post.saved} onClick={() => mutateContent(draft => { const item = draft.socialPosts.find(item => item.id === post.id); if (item) item.saved = !item.saved; })}><Bookmark size={20} fill={post.saved ? 'currentColor' : 'none'}/></button></div>{comments === post.id && <section className="post-comments">{post.comments.map(item => <p key={item.id} dir="auto"><b>{item.authorName}</b> {item.text}</p>)}<form onSubmit={event => { event.preventDefault(); if (!comment.trim()) return; mutateContent(draft => { draft.socialPosts.find(item => item.id === post.id)?.comments.push({ id: uid(), authorName: content.owner.displayName, text: comment.trim() }); }); setComment(''); }}><input aria-label={label(language, 'Write a comment', 'اكتب تعليقاً')} placeholder={label(language, 'Write a comment', 'اكتب تعليقاً')} value={comment} onChange={event => setComment(event.target.value)}/><button aria-label={label(language, 'Post comment', 'نشر التعليق')}><Check size={20}/></button></form></section>}</article>)}{!posts.length && <Empty>{label(language, 'No posts found', 'لا توجد منشورات')}</Empty>}</>}
  </div>;
}

export function MapsApp({ language }: Props) {
  const content = usePhoneContent();
  const mutateContent = useDevice(state => state.mutateContent);
  const [zoom, setZoom] = useAppState('maps', 'zoom', 1);
  const [pan, setPan] = useAppState('maps', 'pan', { x: 0, y: 0 });
  const [query, setQuery] = useAppState('maps', 'query', '');
  const [selected, setSelected] = useAppState<string | null>('maps', 'selected', null);
  const [history, setHistory] = useAppState<string[]>('maps', 'history', []);
  const drag = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const place = content.mapPlaces.find(item => item.id === selected);
  const choose = (id: string) => { setSelected(id); setQuery(''); setHistory(items => [id, ...items.filter(item => item !== id)].slice(0, 8)); };
  const matches = content.mapPlaces.filter(item => `${item.name} ${item.category} ${item.address}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="maps-view secondary-map"><div className="map-pan-zone" onPointerDown={event => { if ((event.target as HTMLElement).closest('button')) return; event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y }; }} onPointerMove={event => { if (drag.current) setPan({ x: Math.max(-240, Math.min(240, drag.current.panX + event.clientX - drag.current.x)), y: Math.max(-240, Math.min(240, drag.current.panY + event.clientY - drag.current.y)) }); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}><div className="map-canvas original-map" style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})` }}><div className="map-water"/><div className="map-road r1"/><div className="map-road r2"/><div className="map-road r3"/><div className="map-label l1">{label(language, 'Zamalek', 'الزمالك')}</div><div className="map-label l2">{label(language, 'Cairo', 'القاهرة')}</div><div className="map-label l3">{label(language, 'Giza', 'الجيزة')}</div>{content.mapPlaces.map(item => <button key={item.id} className="map-place-pin" style={{ left: `${item.x}%`, top: `${item.y}%` }} onClick={() => choose(item.id)} aria-label={item.name}><MapPin size={28} fill={selected === item.id ? '#257be3' : '#e65061'}/><small>{item.name}</small></button>)}</div></div><div className="map-search"><Search size={17}/><input aria-label={label(language, 'Search places', 'بحث عن أماكن')} placeholder={label(language, 'Search places', 'بحث عن أماكن')} value={query} onChange={event => { setQuery(event.target.value); setSelected(null); }}/></div><div className="map-controls"><button aria-label={label(language, 'Zoom in', 'تكبير')} onClick={() => setZoom(value => Math.min(2.2, value + .2))}>+</button><button aria-label={label(language, 'Zoom out', 'تصغير')} onClick={() => setZoom(value => Math.max(.65, value - .2))}>−</button><button aria-label={label(language, 'Reset map', 'إعادة الخريطة')} onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}><MapPin size={17}/></button></div>
    <section className="map-place-sheet">{place ? <><div className="section-title-row"><b>{place.name}</b><button aria-label={label(language, 'Close place', 'إغلاق المكان')} onClick={() => setSelected(null)}><X size={19}/></button></div><span>{place.category}</span><p>{place.address}</p><button className="text-action" aria-pressed={!!place.favorite} onClick={() => mutateContent(draft => { const item = draft.mapPlaces.find(item => item.id === place.id); if (item) item.favorite = !item.favorite; })}><Star size={18} fill={place.favorite ? 'currentColor' : 'none'}/>{place.favorite ? label(language, 'Saved favorite', 'محفوظ بالمفضلة') : label(language, 'Save favorite', 'إضافة للمفضلة')}</button></> : <><h3>{query ? label(language, 'Search results', 'نتائج البحث') : label(language, 'Saved places', 'أماكن محفوظة')}</h3>{(query ? matches : content.mapPlaces.filter(item => item.favorite)).map(item => <button className="map-place-row" key={item.id} onClick={() => choose(item.id)}><MapPin size={17}/><span>{item.name}<small>{item.address}</small></span><ChevronRight size={16}/></button>)}{query && !matches.length && <Empty>{label(language, 'No places found', 'لا توجد أماكن')}</Empty>}{!query && history.length > 0 && <><h3>{label(language, 'Recently viewed', 'أماكن زرتها في الخريطة')}</h3>{history.map(id => { const saved = content.mapPlaces.find(item => item.id === id); return saved && <button className="text-action" key={id} onClick={() => choose(id)}>{saved.name}</button>; })}</>}</>}<small className="map-simulation-note">{label(language, 'Fictional map · drag to browse', 'خريطة خيالية · اسحب للتصفح')}</small></section>
  </div>;
}

export function VoiceApp({ language }: Props) {
  const content = usePhoneContent();
  const now = useVirtualDate();
  const volume = useDevice(state => state.settings.volume);
  const mutateContent = useDevice(state => state.mutateContent);
  const [selected, setSelected] = useAppState<string | null>('voice-memos', 'selected', null);
  const [query, setQuery] = useAppState('voice-memos', 'query', '');
  const [renaming, setRenaming] = useState(false);
  const [title, setTitle] = useState('');
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const memo = content.voiceMemos.find(item => item.id === selected);
  useEffect(() => { if (audio.current) audio.current.volume = volume; }, [volume, selected]);
  return <div className="voice-view secondary-app"><SearchField value={query} onChange={setQuery} name={label(language, 'Search recordings', 'بحث في التسجيلات')}/>{memo && <section className="voice-hero"><div className="section-title-row"><b>{memo.title}</b><button aria-label={label(language, 'Close recording', 'إغلاق التسجيل')} onClick={() => setSelected(null)}><X size={18}/></button></div><div className="waveform" aria-hidden="true">{memo.waveform.map((value, index) => <i className={index / memo.waveform.length <= progress / memo.durationSeconds ? 'played' : ''} key={index} style={{ height: `${value * 100}%` }}/>)}</div><div className="voice-time">{duration(progress)} / {duration(memo.durationSeconds)}</div>{memo.src && <audio ref={audio} className="sample-audio" aria-label={label(language, 'Recording playback', 'تشغيل التسجيل')} controls preload="metadata" src={mediaUrl(memo.src)} onTimeUpdate={event => setProgress(event.currentTarget.currentTime)} onPlay={() => { setPlaying(true); deviceEvents.emit({ type: 'AUDIO_PLAYED', audioId: memo.id, at: now }); }} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}/>}<div className="action-strip"><button onClick={() => { setTitle(memo.title); setRenaming(true); }}>{label(language, 'Rename', 'تغيير الاسم')}</button><span>{playing ? label(language, 'Playing', 'يعمل') : label(language, 'Paused', 'متوقف')}</span></div>{renaming && <form className="rename-recording" onSubmit={event => { event.preventDefault(); if (!title.trim()) return; mutateContent(draft => { const item = draft.voiceMemos.find(item => item.id === memo.id); if (item) item.title = title.trim(); }); setRenaming(false); }}><input aria-label="Recording title" value={title} onChange={event => setTitle(event.target.value)}/><button>{label(language, 'Save', 'حفظ')}</button></form>}</section>}<div className="voice-list">{content.voiceMemos.filter(item => item.title.toLowerCase().includes(query.toLowerCase())).map(item => <button className="memo-row" key={item.id} onClick={() => { setSelected(item.id); setRenaming(false); setProgress(0); setPlaying(false); }}><span className="memo-play">{selected === item.id && playing ? <Pause size={17}/> : <Play size={17}/>}</span><span><b>{item.title}</b><small>{formatDate(item.createdAt, language, content.system.timezone)}</small></span><time>{duration(item.durationSeconds)}</time><ChevronRight size={17}/></button>)}</div></div>;
}

function localInput(iso: string, zone: string) {
  return `${dateKey(iso, zone)}T${new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: zone })}`;
}
function inputISO(value: string, zone: string) {
  const utc = Date.parse(`${value}:00Z`);
  let result = utc;
  for (let attempt = 0; attempt < 3; attempt++) {
    const actual = localInput(new Date(result).toISOString(), zone);
    result += utc - Date.parse(`${actual}:00Z`);
  }
  return new Date(result).toISOString();
}
type EventDraft = { id?: string; title: string; location: string; startsAt: string; endsAt: string; notes: string };
export function CalendarApp({ language }: Props) {
  const content = usePhoneContent();
  const now = useVirtualDate();
  const mutateContent = useDevice(state => state.mutateContent);
  const zone = content.system.timezone;
  const today = dateKey(now, zone);
  const [month, setMonth] = useAppState('calendar', 'month', today.slice(0, 7));
  const [day, setDay] = useAppState('calendar', 'day', today);
  const [selected, setSelected] = useAppState<string | null>('calendar', 'selected', null);
  const [editor, setEditor] = useAppState<EventDraft | null>('calendar', 'editor', null);
  const [view, setView] = useAppState('calendar', 'view', 'month');
  const [error, setError] = useState('');
  const [year, monthNum] = month.split('-').map(Number);
  const count = new Date(Date.UTC(year, monthNum, 0)).getUTCDate();
  const offset = new Date(Date.UTC(year, monthNum - 1, 1)).getUTCDay();
  const event = content.calendarEvents.find(item => item.id === selected);
  const events = content.calendarEvents.filter(item => view === 'list' || dateKey(item.startsAt, zone) === day).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const edit = (item?: CalendarEvent) => setEditor({ id: item?.id, title: item?.title ?? '', location: item?.location ?? '', startsAt: item ? localInput(item.startsAt, zone) : `${day}T10:00`, endsAt: item ? localInput(item.endsAt, zone) : `${day}T11:00`, notes: item?.notes ?? '' });
  const moveMonth = (offset: number) => { const target = new Date(Date.UTC(year, monthNum - 1 + offset, 1)).toISOString().slice(0, 7); setMonth(target); };
  if (editor) return <form className="calendar-editor secondary-pad" onSubmit={formEvent => { formEvent.preventDefault(); const startsAt = inputISO(editor.startsAt, zone); const endsAt = inputISO(editor.endsAt, zone); if (Date.parse(endsAt) <= Date.parse(startsAt)) { setError(label(language, 'End must be after start.', 'النهاية يجب أن تكون بعد البداية.')); return; } const next: CalendarEvent = { id: editor.id ?? uid(), title: editor.title.trim(), location: editor.location, startsAt, endsAt, notes: editor.notes, calendar: 'personal', color: '#297ee8' }; mutateContent(draft => { draft.calendarEvents = [...draft.calendarEvents.filter(item => item.id !== next.id), next]; }); setEditor(null); setSelected(next.id); setError(''); }}><div className="action-strip"><button type="button" onClick={() => { setEditor(null); setError(''); }}>{label(language, 'Cancel', 'إلغاء')}</button><button type="submit">{label(language, 'Save event', 'حفظ الحدث')}</button></div><label>{label(language, 'Title', 'العنوان')}<input aria-label="Event title" required value={editor.title} onChange={event => setEditor({ ...editor, title: event.target.value })}/></label><label>{label(language, 'Location', 'المكان')}<input aria-label="Event location" value={editor.location} onChange={event => setEditor({ ...editor, location: event.target.value })}/></label><label>{label(language, 'Starts · virtual device time', 'البداية · وقت الجهاز الخيالي')}<input aria-label="Event start" type="datetime-local" required value={editor.startsAt} onChange={event => setEditor({ ...editor, startsAt: event.target.value })}/></label><label>{label(language, 'Ends', 'النهاية')}<input aria-label="Event end" type="datetime-local" required value={editor.endsAt} onChange={event => setEditor({ ...editor, endsAt: event.target.value })}/></label><textarea aria-label="Event notes" placeholder={label(language, 'Notes', 'ملاحظات')} value={editor.notes} onChange={event => setEditor({ ...editor, notes: event.target.value })}/>{error && <p role="alert">{error}</p>}</form>;
  if (event) return <section className="event-detail secondary-pad"><div className="action-strip"><button onClick={() => setSelected(null)}><ArrowLeft size={17}/>{label(language, 'Calendar', 'التقويم')}</button><button onClick={() => edit(event)}>{label(language, 'Edit event', 'تعديل الحدث')}</button></div><h2>{event.title}</h2><p>{event.location}</p><p>{formatDate(event.startsAt, language, zone)}</p><p dir="ltr">{formatTime(event.startsAt, language, zone)} – {formatTime(event.endsAt, language, zone)}</p><p className="event-notes" dir="auto">{event.notes}</p><button className="destructive-action" onClick={() => { mutateContent(draft => { draft.calendarEvents = draft.calendarEvents.filter(item => item.id !== event.id); }); setSelected(null); }}>{label(language, 'Delete event', 'حذف الحدث')}</button></section>;
  return <div className="calendar-view secondary-app"><nav className="secondary-tabs">{[['month', 'Month', 'الشهر'], ['day', 'Day', 'اليوم'], ['list', 'List', 'القائمة']].map(([id, en, ar]) => <button key={id} className={view === id ? 'active' : ''} onClick={() => setView(id)}>{label(language, en, ar)}</button>)}<button aria-label={label(language, 'Add event', 'إضافة حدث')} onClick={() => edit()}><Plus size={18}/></button></nav>{view === 'month' && <><div className="month-head"><button aria-label={label(language, 'Previous month', 'الشهر السابق')} onClick={() => moveMonth(-1)}><ArrowLeft size={18}/></button><b>{new Date(Date.UTC(year, monthNum - 1, 1)).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</b><button aria-label={label(language, 'Next month', 'الشهر التالي')} onClick={() => moveMonth(1)}><ChevronRight size={18}/></button></div><div className="weekday-row">{(language === 'ar' ? ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map((name, index) => <span key={index}>{name}</span>)}</div><div className="month-grid">{Array.from({ length: offset }, (_, index) => <span key={`blank-${index}`}/>)}{Array.from({ length: count }, (_, index) => { const key = `${month}-${String(index + 1).padStart(2, '0')}`; return <button aria-label={key} className={`${day === key ? 'selected-day' : ''} ${today === key ? 'today' : ''}`} key={key} onClick={() => setDay(key)}>{index + 1}{content.calendarEvents.some(item => dateKey(item.startsAt, zone) === key) && <i/>}</button>; })}</div></>}{view === 'day' && <label className="day-picker">{label(language, 'Date', 'التاريخ')}<input aria-label="Selected date" type="date" value={day} onChange={event => setDay(event.target.value)}/></label>}<section className="agenda"><div className="section-title-row"><b>{view === 'list' ? label(language, 'All events', 'كل الأحداث') : formatDate(`${day}T12:00:00Z`, language, zone)}</b><button onClick={() => { setDay(today); setMonth(today.slice(0, 7)); }}>{label(language, 'Today', 'اليوم')}</button></div>{events.map(item => <button className="event-row" key={item.id} onClick={() => setSelected(item.id)}><span className="event-color" style={{ background: item.color }}/><span><b>{item.title}</b><small>{view === 'list' ? formatDate(item.startsAt, language, zone) + ' · ' : ''}{formatTime(item.startsAt, language, zone)} · {item.location}</small></span></button>)}{!events.length && <Empty>{label(language, 'No events on this day', 'لا أحداث في هذا اليوم')}</Empty>}</section></div>;
}

type Alarm = { id: string; time: string; enabled: boolean; lastDay?: string };
export function ClockApp({ language }: Props) {
  const content = usePhoneContent();
  const now = useVirtualDate();
  const notify = useDevice(state => state.notify);
  const [tab, setTab] = useAppState('clock', 'tab', 'clock');
  const [alarms, setAlarms] = useAppState<Alarm[]>('clock', 'alarms', [{ id: 'wake-up', time: '07:30', enabled: true }]);
  const [alarmTime, setAlarmTime] = useState('08:00');
  const [stopwatch, setStopwatch] = useAppState('clock', 'stopwatch', { seconds: 0, running: false });
  const [timer, setTimer] = useAppState('clock', 'timer', { remaining: 60, total: 60, running: false, complete: false });
  const [minutes, setMinutes] = useState('1');
  const [ringing, setRinging] = useState<string | null>(null);
  const zone = content.system.timezone;
  useEffect(() => {
    if (!stopwatch.running && !timer.running) return;
    const tick = window.setInterval(() => {
      if (stopwatch.running) setStopwatch(value => ({ ...value, seconds: value.seconds + 1 }));
      if (timer.running) setTimer(value => ({ ...value, remaining: Math.max(0, value.remaining - 1), running: value.remaining > 1, complete: value.remaining <= 1 }));
    }, 1000);
    return () => clearInterval(tick);
  }, [stopwatch.running, timer.running, setStopwatch, setTimer]);
  useEffect(() => {
    if (!timer.complete) return;
    const completion = window.setTimeout(() => {
      setRinging(label(language, 'Timer finished', 'انتهى المؤقت'));
      notify({ id: uid(), appId: 'clock', title: label(language, 'Timer finished', 'انتهى المؤقت'), body: label(language, 'Your timer is complete.', 'انتهى الوقت المحدد.'), createdAt: now });
      setTimer(value => ({ ...value, complete: false }));
    }, 0);
    return () => clearTimeout(completion);
  }, [timer.complete, language, notify, now, setTimer]);
  useEffect(() => {
    const time = formatTime(now, 'en', zone);
    const today = dateKey(now, zone);
    const due = alarms.find(alarm => alarm.enabled && alarm.time === time && alarm.lastDay !== today);
    if (!due) return;
    const completion = window.setTimeout(() => {
      setRinging(label(language, 'Alarm', 'منبه') + ' · ' + due.time);
      setAlarms(items => items.map(alarm => alarm.id === due.id ? { ...alarm, lastDay: today } : alarm));
      notify({ id: uid(), appId: 'clock', title: label(language, 'Alarm', 'منبه'), body: due.time, createdAt: now });
    }, 0);
    return () => clearTimeout(completion);
  }, [alarms, now, zone, language, setAlarms, notify]);
  return <div className="clock-view secondary-app"><nav className="secondary-tabs">{[['clock', 'World Clock', 'الساعة'], ['alarms', 'Alarms', 'المنبهات'], ['stopwatch', 'Stopwatch', 'إيقاف'], ['timer', 'Timer', 'مؤقت']].map(([id, en, ar]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label(language, en, ar)}</button>)}</nav>{ringing && <section role="alert" className="clock-alert"><b>{ringing}</b><button onClick={() => setRinging(null)}>{label(language, 'Dismiss', 'إغلاق')}</button></section>}{tab === 'clock' ? <><div className="world-clock"><div className="world-main"><span>{label(language, 'Cairo', 'القاهرة')}</span><b>{formatTime(now, language, zone)}</b><small>{formatDate(now, language, zone)}</small></div>{[['Europe/London', 'London', 'لندن'], ['Asia/Dubai', 'Dubai', 'دبي'], ['Asia/Tokyo', 'Tokyo', 'طوكيو']].map(([timeZone, en, ar]) => <div className="world-row" key={timeZone}><span>{label(language, en, ar)}</span><b dir="ltr">{formatTime(now, language, timeZone)}</b></div>)}</div></> : tab === 'alarms' ? <div className="secondary-pad">{alarms.map(alarm => <div className="alarm-entry" key={alarm.id}><button className="alarm-row" aria-pressed={alarm.enabled} onClick={() => setAlarms(items => items.map(item => item.id === alarm.id ? { ...item, enabled: !item.enabled } : item))}><span><b dir="ltr">{alarm.time}</b><small>{alarm.enabled ? label(language, 'On · daily', 'يعمل · يومياً') : label(language, 'Off', 'متوقف')}</small></span><i className={`toggle ${alarm.enabled ? 'on' : ''}`}/></button><button aria-label={label(language, 'Delete alarm', 'حذف المنبه')} onClick={() => setAlarms(items => items.filter(item => item.id !== alarm.id))}><Trash2 size={18}/></button></div>)}<form className="alarm-create" onSubmit={event => { event.preventDefault(); setAlarms(items => [...items, { id: uid(), time: alarmTime, enabled: true }]); }}><input aria-label={label(language, 'Alarm time', 'وقت المنبه')} type="time" value={alarmTime} onChange={event => setAlarmTime(event.target.value)} required/><button><Plus size={18}/>{label(language, 'Add alarm', 'إضافة منبه')}</button></form><p className="small-print">{label(language, 'Alarms use the virtual clock while this demo is open.', 'المنبهات تعمل بوقت الهاتف الخيالي أثناء فتح التجربة.')}</p></div> : tab === 'stopwatch' ? <div className="stopwatch"><output aria-label="Stopwatch elapsed" dir="ltr">{duration(stopwatch.seconds)}</output><button onClick={() => setStopwatch(value => ({ ...value, running: !value.running }))}>{stopwatch.running ? label(language, 'Pause', 'إيقاف') : label(language, 'Start', 'بدء')}</button><button onClick={() => setStopwatch({ seconds: 0, running: false })}>{label(language, 'Reset', 'تصفير')}</button></div> : <div className="stopwatch timer-view"><output aria-label="Timer remaining" dir="ltr">{duration(timer.remaining)}</output><label>{label(language, 'Minutes', 'دقائق')}<input aria-label={label(language, 'Timer minutes', 'دقائق المؤقت')} min="0.0167" max="1440" step="any" type="number" value={minutes} onChange={event => setMinutes(event.target.value)} disabled={timer.running}/></label><button onClick={() => { if (timer.running) setTimer(value => ({ ...value, running: false })); else { const total = timer.remaining === timer.total || timer.remaining === 0 ? Math.max(1, Math.min(86400, Math.round((Number(minutes) || 1) * 60))) : timer.remaining; setTimer(value => ({ ...value, remaining: total, total: value.remaining === value.total || value.remaining === 0 ? total : value.total, running: true, complete: false })); } }}>{timer.running ? label(language, 'Pause', 'إيقاف') : label(language, 'Start timer', 'بدء المؤقت')}</button><button onClick={() => setTimer(value => ({ ...value, remaining: value.total, running: false, complete: false }))}>{label(language, 'Reset', 'تصفير')}</button></div>}</div>;
}

export function SecondaryApp({ id, language }: { id: AppId; language: Language }) {
  if (id === 'phone' || id === 'contacts') return <PhoneApp language={language} contactsOnly={id === 'contacts'}/>;
  if (id === 'mail') return <MailApp language={language}/>;
  if (id === 'browser') return <BrowserApp language={language}/>;
  if (id === 'social') return <SocialApp language={language}/>;
  if (id === 'maps') return <MapsApp language={language}/>;
  if (id === 'voice-memos') return <VoiceApp language={language}/>;
  if (id === 'calendar') return <CalendarApp language={language}/>;
  if (id === 'clock') return <ClockApp language={language}/>;
  return null;
}

export default SecondaryApp;
