import { useState } from 'react';
import { Archive, ArrowLeft, CornerUpLeft, Forward, Inbox, Mail, Paperclip, Plus, Search, Send, Trash2, X } from 'lucide-react';
import type { EmailAttachment, EmailMessage } from '../../content';
import { canView } from '../../core/access';
import { runtimeTransaction, useDevice } from '../../core/device';
import { useAppState } from '../../core/hooks';
import { DocumentPreview } from '../files/DocumentPreview';
import { useVisibleResource } from '../files/useVisibleResource';
import { mailAttachmentAllowed, mailRows, safeCompose, validFictionalRecipient } from './model';
import type { MailCompose, MailFolder } from './model';
import './mail.css';

type Props = { language?: 'en' | 'ar' };
export function MailApp({ language }: Props) {
  const content = useDevice(state => state.content);
  const locale = useDevice(state => state.settings.language);
  const deviceLocked = useDevice(state => state.locked);
  const grants = useDevice(state => state.appState.files?.unlocked);
  const ar = (language ?? locale) === 'ar';
  const t = (en: string, arabic: string) => ar ? arabic : en;
  const [folder, setFolder] = useAppState<MailFolder>('mail', 'folder', 'inbox');
  const [query, setQuery] = useAppState('mail', 'query', '');
  const [selected, setSelected] = useAppState<string | null>('mail', 'selected', null);
  const [savedCompose, setCompose] = useAppState<MailCompose | null>('mail', 'compose', null);
  const [attachmentId, setAttachmentId] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);
  const [error, setError] = useState('');
  const unlocked = Array.isArray(grants) ? grants.filter((id): id is string => typeof id === 'string') : [];
  const compose = safeCompose(savedCompose);
  const mail = content.emails.find(item => item.id === selected);
  const thread = mail ? content.emails.filter(item => item.threadId === mail.threadId && (mail.folder === 'trash' ? item.folder === 'trash' : item.folder !== 'trash' && item.folder !== 'drafts')).sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt)) : [];
  const attachment = thread.flatMap(item => item.attachments ?? []).find(item => item.id === attachmentId);
  const allowed = attachment ? mailAttachmentAllowed(content, attachment, unlocked, deviceLocked) : false;
  const file = allowed && attachment ? content.files.find(item => item.id === attachment.id.replace(/^file:/, '') || !!attachment.src && item.src === attachment.src) : undefined;
  const rows = mailRows(content.emails, folder, query);
  const date = (at: string, full = false) => new Date(at).toLocaleString(ar ? 'ar-EG' : 'en-GB', full
    ? { dateStyle: 'medium', timeStyle: 'short', timeZone: content.system.timezone }
    : { day: 'numeric', month: 'short', timeZone: content.system.timezone });
  const folders: [MailFolder, string, string][] = [['inbox', 'Inbox', 'الوارد'], ['unread', 'Unread', 'غير المقروء'], ['sent', 'Sent', 'المرسل'], ['drafts', 'Drafts', 'المسودات'], ['archive', 'Archive', 'الأرشيف'], ['trash', 'Trash', 'المحذوفات']];

  useVisibleResource('mail', mail?.id, !!mail && !compose && !attachmentId && mail.folder !== 'drafts', () => {
    const state = useDevice.getState();
    runtimeTransaction({ kind: 'VIEW_MAIL_THREAD', sessionId: state.sessionId, update(draft) {
      draft.content.emails.forEach(item => { if (thread.some(shown => shown.id === item.id) && item.unread) item.unread = false; });
    }, events: [{ type: 'MAIL_OPENED', resourceId: mail!.id, at: state.now }] });
  });
  const begin = (value?: MailCompose) => {
    const id = crypto.randomUUID();
    setCompose(value ?? { to: '', subject: '', body: '', id, threadId: id, attachments: [] });
    setAttachmentId(null); setError(''); setPicker(false);
  };
  const openMail = (item: EmailMessage) => {
    setSelected(item.id); setAttachmentId(null); setError('');
    if (item.folder === 'drafts') begin({ to: item.recipientEmail, subject: item.subject, body: item.body, id: item.id, threadId: item.threadId, attachments: item.attachments ?? [] });
  };
  const save = (send: boolean) => {
    if (!compose) return;
    if (send && (!validFictionalRecipient(compose.to) || !compose.subject.trim() || !compose.body.trim())) {
      setError(t('Use a fictional address ending in .example, .test or example.com, and add a subject and message.', 'استخدم عنوان خيالي بينتهي بـ .example أو .test أو example.com، واكتب عنوان ونص الرسالة.')); return;
    }
    if (compose.attachments?.some(item => !mailAttachmentAllowed(content, item, unlocked, deviceLocked))) {
      setError(t('An attachment is locked or unavailable. Remove it before saving.', 'في مرفق مقفول أو مش متاح. شيله قبل الحفظ.')); return;
    }
    const state = useDevice.getState(); const id = compose.id ?? crypto.randomUUID();
    const next: EmailMessage = { id, threadId: compose.threadId ?? id, senderName: content.owner.displayName, senderEmail: content.owner.email,
      recipientName: content.contacts.find(person => person.email === compose.to.trim())?.name ?? compose.to.trim(), recipientEmail: compose.to.trim(), subject: compose.subject.trim() || t('No subject', 'بدون عنوان'), body: compose.body,
      sentAt: state.now, folder: send ? 'sent' : 'drafts', unread: false, attachments: compose.attachments };
    const accepted = runtimeTransaction({ kind: send ? 'SEND_MAIL' : 'SAVE_MAIL_DRAFT', sessionId: state.sessionId, update(draft) {
      draft.content.emails = [...draft.content.emails.filter(item => item.id !== id), next];
      draft.appState.mail = { ...draft.appState.mail, compose: null, selected: null, folder: next.folder };
    }, event: { type: send ? 'MAIL_SENT' : 'MAIL_DRAFT_SAVED', payload: { resourceId: id, threadId: next.threadId } } });
    if (accepted) { setPicker(false); setError(''); }
  };
  const move = (destination: EmailMessage['folder']) => {
    if (!mail) return;
    const state = useDevice.getState();
    runtimeTransaction({ kind: 'MOVE_MAIL_THREAD', sessionId: state.sessionId, update(draft) {
      const previous = draft.appState.mail?.previousFolders as Record<string, EmailMessage['folder']> | undefined;
      const original = { ...previous };
      draft.content.emails.forEach(item => {
        if (item.threadId !== mail.threadId || item.folder !== mail.folder) return;
        if (destination === 'trash') original[item.id] = item.folder;
        item.folder = destination;
      });
      draft.appState.mail = { ...draft.appState.mail, previousFolders: original, selected: null };
    }, event: { type: 'MAIL_MOVED', payload: { resourceId: mail.threadId, folder: destination } } });
    setAttachmentId(null);
  };
  const restore = () => {
    if (!mail) return;
    const state = useDevice.getState();
    runtimeTransaction({ kind: 'RESTORE_MAIL_THREAD', sessionId: state.sessionId, update(draft) {
      const previous = draft.appState.mail?.previousFolders as Record<string, EmailMessage['folder']> | undefined;
      draft.content.emails.forEach(item => { if (item.threadId === mail.threadId && item.folder === 'trash') item.folder = ['inbox', 'sent', 'drafts', 'archive'].includes(previous?.[item.id] ?? '') ? previous![item.id] : 'inbox'; });
      draft.appState.mail = { ...draft.appState.mail, selected: null };
    }, event: { type: 'MAIL_RESTORED', payload: { resourceId: mail.threadId } } });
  };
  const reply = () => {
    if (!mail) return;
    const received = thread.filter(item => item.senderEmail !== content.owner.email).at(-1) ?? mail;
    begin({ to: received.senderEmail === content.owner.email ? received.recipientEmail : received.senderEmail,
      subject: /^re:/i.test(mail.subject) ? mail.subject : `Re: ${mail.subject}`, body: '', threadId: mail.threadId, id: crypto.randomUUID(), attachments: [] });
  };
  const forward = () => {
    if (!mail) return;
    const id = crypto.randomUUID();
    begin({ to: '', subject: `Fwd: ${mail.subject}`, body: `\n\n${t('Forwarded message', 'رسالة موجهة')}\n${mail.senderName} <${mail.senderEmail}>\n${date(mail.sentAt, true)}\n\n${mail.body}`,
      id, threadId: id, attachments: (mail.attachments ?? []).filter(item => mailAttachmentAllowed(content, item, unlocked, deviceLocked)) });
  };
  const addAttachment = (id: string) => {
    if (!compose || (compose.attachments?.length ?? 0) >= 10) return;
    const picked = content.files.find(item => item.id === id);
    if (!picked || !canView(content, { kind: 'file', id }, { unlockedFileIds: unlocked, deviceLocked })) return;
    const next: EmailAttachment = { id: `file:${id}`, name: picked.name, kind: picked.kind === 'image' ? 'image' : picked.kind === 'pdf' ? 'pdf' : 'document', src: picked.src, sizeLabel: picked.sizeLabel ?? '' };
    if (!compose.attachments?.some(item => item.id === next.id)) setCompose({ ...compose, attachments: [...(compose.attachments ?? []), next] });
    setPicker(false);
  };
  const relatedPages = mail ? content.browserPages.filter(page => page.links?.some(item => mail.attachments?.some(a => content.files.find(f => f.id === item.fileId)?.src === a.src))
    || content.emails.find(item => item.id === mail.id)?.senderEmail.split('@')[1] === page.host) : [];
  const openPage = (pageId: string) => {
    const state = useDevice.getState(); const id = crypto.randomUUID();
    const previous = Array.isArray(state.appState.browser?.tabs) ? state.appState.browser.tabs : [];
    state.setAppValue('browser', 'tabs', [...previous, { id, history: ['', pageId], position: 1 }].slice(-12));
    state.setAppValue('browser', 'active', id); state.setAppValue('browser', 'section', 'page'); state.openApp('browser');
  };

  if (compose) return <div className="q-mail compose-mail"><form noValidate onSubmit={event => { event.preventDefault(); save(true); }}>
    <div className="mail-compose-actions"><button type="button" data-app-back="1" className={picker ? '' : 'inline-back'} onClick={() => save(false)}><ArrowLeft size={18}/>{t('Save draft', 'حفظ مسودة')}</button><button type="submit"><Send size={18}/>{t('Send locally', 'إرسال محلي')}</button></div>
    <label className="mail-field"><span>{t('To', 'إلى')}</span><input dir="ltr" aria-label={t('Recipient', 'المستلم')} autoComplete="off" type="email" value={compose.to} onChange={event => setCompose({ ...compose, to: event.target.value.slice(0, 254) })}/></label>
    <label className="mail-field"><span>{t('Subject', 'العنوان')}</span><input dir="auto" aria-label={t('Subject', 'العنوان')} value={compose.subject} onChange={event => setCompose({ ...compose, subject: event.target.value.slice(0, 300) })}/></label>
    {!!compose.attachments?.length && <div className="mail-compose-attachments">{compose.attachments.map(item => <span key={item.id}><Paperclip size={15}/>{item.name}<button type="button" aria-label={t(`Remove attachment ${item.name}`, `إزالة المرفق ${item.name}`)} onClick={() => setCompose({ ...compose, attachments: compose.attachments?.filter(a => a.id !== item.id) })}><X size={17}/></button></span>)}</div>}
    <textarea dir="auto" aria-label={t('Email body', 'نص الرسالة')} placeholder={t('Write your message', 'اكتب رسالتك')} value={compose.body} onChange={event => setCompose({ ...compose, body: event.target.value.slice(0, 30000) })}/>
    <button type="button" className="mail-attach-toggle" aria-expanded={picker} onClick={() => setPicker(!picker)}><Paperclip size={18}/>{t('Attach file', 'إرفاق ملف')}</button>
    {picker && <section className="mail-file-picker"><b>{t('Choose a file', 'اختار ملف')}</b>{content.files.filter(item => ['pdf', 'image', 'document', 'text'].includes(item.kind) && canView(content, { kind: 'file', id: item.id }, { unlockedFileIds: unlocked, deviceLocked })).map(item => <button type="button" key={item.id} onClick={() => addAttachment(item.id)}><Paperclip size={16}/><span>{item.name}</span><small>{item.sizeLabel}</small></button>)}<button type="button" data-app-back="10" className="inline-back" onClick={() => setPicker(false)}>{t('Cancel', 'إلغاء')}</button></section>}
    {!!error && <p role="alert" className="mail-error">{error}</p>}
  </form></div>;

  if (mail && attachmentId) return <section className="q-mail mail-attachment-view"><button className="inline-back" onClick={() => setAttachmentId(null)}><ArrowLeft size={18}/>{t('Message', 'الرسالة')}</button>
    {attachment && allowed ? <><h2 dir="auto">{attachment.name}</h2><DocumentPreview id={attachment.id} name={attachment.name} kind={attachment.kind} src={attachment.src} pages={file?.previewPages} text={file?.preview} appId="mail"/></>
      : <div className="mail-unavailable" role="status"><b>{t('Attachment unavailable', 'المرفق مش متاح')}</b><p>{t('This attachment is missing or protected. Open protected items in Files.', 'المرفق ناقص أو مقفول. افتح الملفات المحمية من تطبيق الملفات.')}</p></div>}</section>;

  if (mail) return <div className="mail-view q-mail mail-thread-view"><div className="mail-thread-actions">
    <button className="inline-back" onClick={() => { setSelected(null); setAttachmentId(null); }}><ArrowLeft size={18}/>{t('Mailbox', 'صندوق البريد')}</button>
    {mail.folder === 'trash' ? <button onClick={restore}><Inbox size={18}/>{t('Restore', 'استعادة')}</button> : <>
      <button onClick={() => move(mail.folder === 'archive' ? 'inbox' : 'archive')}><Archive size={18}/>{mail.folder === 'archive' ? t('Move to Inbox', 'نقل للوارد') : t('Archive', 'أرشفة')}</button>
      <button aria-label={t('Move to Trash', 'نقل للمحذوفات')} onClick={() => move('trash')}><Trash2 size={19}/></button></>}
  </div><h2 dir="auto">{mail.subject}</h2>
    {thread.map(item => <article className="email-thread" key={item.id}><header className="mail-detail-head"><span className="mail-avatar">{item.senderName[0]}</span><div><b dir="auto">{item.senderName}</b><small><bdi dir="ltr">{item.senderEmail}</bdi></small><small>{t('To', 'إلى')}: <bdi dir="ltr">{item.recipientEmail}</bdi></small></div></header>
      <time dateTime={item.sentAt}>{date(item.sentAt, true)}</time><p className="mail-body" dir="auto">{item.body}</p>
      {item.attachments?.map(a => <button className="attachment-row" key={a.id} onClick={() => setAttachmentId(a.id)}><Paperclip size={20}/><span dir="auto">{mailAttachmentAllowed(content, a, unlocked, deviceLocked) ? a.name : t('Protected attachment', 'مرفق محمي')}</span><small>{mailAttachmentAllowed(content, a, unlocked, deviceLocked) ? a.sizeLabel : ''}</small></button>)}
    </article>)}
    {!!relatedPages.length && <nav className="mail-related" aria-label={t('Related pages', 'صفحات مرتبطة')}>{relatedPages.map(page => <button key={page.id} onClick={() => openPage(page.id)}><span dir="auto">{page.title}</span><bdi dir="ltr">{page.host}</bdi></button>)}</nav>}
    {mail.folder !== 'trash' && <div className="mail-reply-actions"><button onClick={reply}><CornerUpLeft size={19}/>{t('Reply', 'رد')}</button><button onClick={forward}><Forward size={19}/>{t('Forward message', 'توجيه الرسالة')}</button></div>}
  </div>;

  return <div className="mail-view q-mail"><nav className="mail-folders" aria-label={t('Mailboxes', 'صناديق البريد')}>{folders.map(([id, en, arabic]) => <button key={id} className={folder === id ? 'active' : ''} aria-label={t(en, arabic)} aria-pressed={folder === id} onClick={() => { setFolder(id); setSelected(null); }}>{t(en, arabic)}{id === 'inbox' && content.emails.some(item => item.folder === 'inbox' && item.unread) && <span aria-hidden="true">{content.emails.filter(item => item.folder === 'inbox' && item.unread).length}</span>}</button>)}</nav>
    <div className="mail-list-actions"><span>{rows.length} {t('threads', 'محادثة')}</span><button onClick={() => begin()}><Plus size={19}/>{t('Compose', 'إنشاء')}</button></div>
    <label className="mail-search"><Search size={17}/><input aria-label={t('Search mail', 'بحث في البريد')} placeholder={t('Search mail', 'بحث في البريد')} value={query} onChange={event => setQuery(event.target.value)}/>{!!query && <button aria-label={t('Clear search', 'مسح البحث')} onClick={() => setQuery('')}><X size={16}/></button>}</label>
    <div className="mail-list">{rows.map(item => {
      const members = content.emails.filter(email => email.threadId === item.threadId && email.folder === item.folder);
      const unread = members.some(email => email.unread);
      return <button key={item.threadId} className={`mail-row ${unread ? 'unread-mail' : ''}`} onClick={() => openMail(item)}>
        <span className="mail-unread-dot" aria-label={unread ? t('Unread', 'غير مقروء') : undefined}>{unread ? '•' : ''}</span>
        <span className="mail-row-content"><b dir="auto">{item.folder === 'sent' || item.folder === 'drafts' ? `${t('To', 'إلى')}: ${item.recipientName}` : item.senderName}{members.length > 1 && <small> ({members.length})</small>}</b><strong dir="auto">{item.subject}</strong><small dir="auto">{item.body || t('No message text', 'بدون نص')}</small></span>
        <span className="mail-row-meta"><time dateTime={item.sentAt}>{date(item.sentAt)}</time>{members.some(email => email.attachments?.length) && <Paperclip size={15} aria-label={t('Has attachment', 'يحتوي على مرفق')}/>}</span>
      </button>;
    })}</div>{!rows.length && <div className="mail-empty"><Mail size={32}/><p>{query ? t('No matching mail', 'مفيش بريد مطابق') : t('No messages here', 'لا توجد رسائل هنا')}</p></div>}
  </div>;
}

export default MailApp;
