import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  FileText,
  Plus,
  Search,
  Send,
  X,
  Phone,
} from "lucide-react";
import type { Conversation, Message, MessageAttachment } from "../../content";
import { useDevice } from "../../core/device";
import { useAppState } from "../../core/hooks";
import { deviceEvents } from "../../core/events";
import { mediaUrl } from "../../core/media";
import { markMessageVisible, sendMessage } from '../../core/communications-runtime';
import { normalizeSearch } from '../../core/communications';
import { canView } from '../../core/access';
import { DocumentPreview } from '../files/DocumentPreview';
import { InternalMessageText } from './InternalMessageText';
import { openInternalBrowserPage } from './internal-links';
import './messages.css';

const id = () => crypto.randomUUID();
const date = (iso: string) =>
  new Date(iso).toLocaleDateString(useDevice.getState().settings.language === 'ar' ? 'ar-EG' : 'en-GB', {
    timeZone: useDevice.getState().content.system.timezone,
  });
const time = (iso: string) =>
  new Date(iso).toLocaleTimeString(useDevice.getState().settings.language === 'ar' ? 'ar-EG' : 'en-GB', {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: useDevice.getState().content.system.timezone,
  });
function SearchBox({
  value,
  onChange,
  placeholder = "بحث",
}: {
  value: string;
  onChange: (s: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="search-field">
      <Search size={17} />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
export default function Messages({ channel = 'messages' }: { channel?: 'messages' | 'midan' }) {
  const appId = channel === 'midan' ? 'social' : 'messages';
  const foreground = useDevice(s => s.current === appId && !s.locked);
  const ar = useDevice(s => s.settings.language === 'ar');
  const t = (en: string, arabic: string) => ar ? arabic : en;
  const content = useDevice((s) => s.content);
  const now = useDevice((s) => s.now);
  const mutate = useDevice((s) => s.mutateContent);
  const [selected, setSelected] = useAppState<string | null>(
    appId,
    channel === 'midan' ? 'dm' : 'selected',
    null,
  );
  const [drafts, setDrafts] = useAppState<Record<string, string>>(appId, "drafts", {});
  const draft = typeof drafts[selected ?? ''] === 'string' ? drafts[selected ?? ''] : '';
  const setDraft = (value: string) => setDrafts(values => ({ ...values, [selected ?? '']: value }));
  const [q, setQ] = useAppState(appId, "query", "");
  const [replies, setReplies] = useAppState<Record<string, string>>(appId, 'replyDrafts', {});
  const reply = content.messages.find(m => m.id === replies[selected ?? '']);
  const setReply = (m: Message | null) => setReplies(values => ({ ...values, [selected ?? '']: m?.id ?? '' }));
  const [context, setContext] = useState<string | null>(null);
  const [details, setDetails] = useState(false);
  const typing = useDevice(s => s.jobs.some(j => j.kind === 'communication:reply' && j.state === 'queued' && j.payload.conversationId === selected));
  const [attach, setAttach] = useState(false);
  const [compose, setCompose] = useState(false);
  const [forward, setForward] = useState<Message | null>(null);
  const [preview, setPreview] = useState<MessageAttachment | null>(null);
  const [threadQuery, setThreadQuery] = useState('');
  const [searchIndex, setSearchIndex] = useState(0);
  const [newMessages, setNewMessages] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [attachmentDrafts, setAttachmentDrafts] = useAppState<Record<string, MessageAttachment[]>>(appId, 'attachmentDrafts', {});
  const attachmentDraft = attachmentDrafts[selected ?? ''] ?? [];
  const nearBottom = useRef(true);
  const loadedThread = useRef<string | null>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const conversation = content.conversations.find((c) => c.id === selected);
  const messages = content.messages.filter(
    (m) => m.conversationId === selected,
  ).sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  const name = (c: Conversation) => (ar ? c.titleAr : c.title) ?? content.contacts.filter(p => c.participantIds.includes(p.id)).map(p => ar ? p.nameAr : p.name).join(', ');
  const threads = content.conversations.filter(c => (c.channel ?? 'messages') === channel);
  const lastMessage = (c: Conversation) => content.messages.filter(m => m.conversationId === c.id).sort((a,b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
  const matches = messages.filter(m => !m.deletedAt && normalizeSearch(m.textAr ?? m.text ?? '').includes(normalizeSearch(threadQuery)));
  const openThread = (threadId: string, messageId?: string) => {
    setSelected(threadId); setDetails(false); setThreadQuery(''); setFeedback('');
    if (messageId) requestAnimationFrame(() => requestAnimationFrame(() => threadRef.current?.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(messageId)}"]`)?.scrollIntoView({ block: 'center' })));
  };
  const contact = content.contacts.find((c) =>
    conversation?.participantIds.includes(c.id),
  );
  useEffect(() => {
    if (!selected || !foreground) return;
    const s = useDevice.getState();
    deviceEvents.emit({
      type: "CONVERSATION_OPENED",
      conversationId: selected,
      at: s.now,
    });
  }, [selected, foreground]);
  useEffect(() => {
    if (!foreground || !threadRef.current) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio >= .5) markMessageVisible((entry.target as HTMLElement).dataset.messageId!);
    }), { root: threadRef.current, threshold: .5 });
    threadRef.current.querySelectorAll('[data-message-id]').forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [foreground, selected, messages.length]);
  useEffect(() => {
    if (!selected || !threadRef.current) return;
    if (loadedThread.current !== selected || nearBottom.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
      loadedThread.current = selected;
    } else queueMicrotask(() => setNewMessages(true));
  }, [selected, messages.length]);
  const send = (attachment?: Message["attachments"]) => {
    const attachments = attachment ?? attachmentDraft;
    if (!conversation || (!draft.trim() && !attachments.length)) return;
    const message: Message = {
      id: id(),
      conversationId: conversation.id,
      senderId: content.owner.id,
      text: draft.trim(),
      createdAt: now,
      status: "queued",
      replyToId: reply?.id,
      attachments,
    };
    if (!sendMessage(message)) return;
    setDraft("");
    setReply(null);
    setAttach(false);
    setAttachmentDrafts(values => ({ ...values, [selected!]: [] }));
    nearBottom.current = true;
  };
  const chooseAttachment = (a: MessageAttachment) => { setAttachmentDrafts(values => ({ ...values, [selected!]: [...attachmentDraft, a] })); setAttach(false); };
  const showAttachment = (a: MessageAttachment) => {
    const s = useDevice.getState();
    if (a.fileId) { s.setAppValue('files', 'selected', a.fileId); s.openApp('files'); }
    else if (a.pageId) { openInternalBrowserPage(a.pageId); }
    else if (a.placeId) { s.setAppValue('maps', 'selected', a.placeId); s.openApp('maps'); }
    else if (a.storyId) { s.setAppValue('social', 'story', a.storyId); s.setAppValue('social', 'section', 'feed'); s.openApp('social'); }
    else setPreview(a);
  };
  if (!conversation)
    return (
      <div className="list-view">
        <div className="message-list-actions"><SearchBox value={q} onChange={setQ} placeholder={t('Search messages', 'بحث في الرسائل')} /><button aria-label={t('New conversation', 'محادثة جديدة')} onClick={() => setCompose(!compose)}><Plus /></button></div>
        {compose && <section className="contact-picker"><b>{t('New conversation', 'محادثة جديدة')}</b>{content.contacts.map(person => <button key={person.id} onClick={() => {
          const existing = threads.find(c => c.participantIds.length === 2 && c.participantIds.includes(person.id));
          const threadId = existing?.id ?? `local-${channel}-${person.id}`;
          if (!existing) mutate(c => c.conversations.push({ id: threadId, participantIds: [c.owner.id, person.id], messageIds: [], channel, unreadCount: 0 }));
          openThread(threadId); setCompose(false);
        }}>{ar ? person.nameAr : person.name}</button>)}<button data-app-back="10" onClick={() => setCompose(false)}>{t('Cancel', 'إلغاء')}</button></section>}
        <div className="list-section">
          <span className="section-title">{t('Messages', 'الرسائل')}</span>
          {threads
            .filter((c) =>
              normalizeSearch(`${c.titleAr} ${c.title} ${content.contacts
                .filter((p) => c.participantIds.includes(p.id))
                .map((p) => p.nameAr + " " + p.name)
                .join(" ")} ${content.messages
                .filter((m) => m.conversationId === c.id)
                .map((m) => m.textAr ?? m.text)
                .join(" ")}`)
                .includes(normalizeSearch(q)),
            )
            .sort((a,b) => Number(!!b.pinned) - Number(!!a.pinned) || Date.parse(lastMessage(b)?.createdAt ?? content.system.startedAt) - Date.parse(lastMessage(a)?.createdAt ?? content.system.startedAt))
            .map((c) => {
              const person = content.contacts.find((p) =>
                c.participantIds.includes(p.id),
              );
              const match = q ? content.messages.find(m => m.conversationId === c.id && !m.deletedAt && normalizeSearch(m.textAr ?? m.text ?? '').includes(normalizeSearch(q))) : undefined;
              const last = match ?? lastMessage(c);
              return (
                <button
                  className="conversation-row"
                  key={c.id}
                  onClick={() => openThread(c.id, match?.id)}
                >
                  <span
                    className="avatar"
                    style={{ background: person?.avatarColor }}
                  >
                    {person?.avatar ? <img src={mediaUrl(person.avatar)} alt="" /> : c.participantIds.length > 2 ? '◎' : person?.initials}
                  </span>
                  <span className="row-main">
                    <b>{c.pinned && '⌖ '}{name(c)}</b>
                    <span dir="auto">
                      {drafts[c.id] ? `${t('Draft', 'مسودة')}: ${drafts[c.id]}` : last?.deletedAt ? t('Message deleted', 'الرسالة اتحذفت') : last?.textAr ?? last?.text ?? t('Attachment', 'مرفق')}
                    </span>
                  </span>
                  <span className="row-meta">
                    <time>{last && (date(last.createdAt) === date(now) ? time(last.createdAt) : new Date(last.createdAt).toLocaleDateString(ar ? 'ar-EG' : 'en-GB', { day:'numeric',month:'short',timeZone:content.system.timezone }))}</time>
                    {!!c.unreadCount && <i>{c.unreadCount}</i>}
                  </span>
                  <ChevronRight size={16} />
                </button>
              );
            })}
        </div>
      </div>
    );
  return (
    <div className="thread">
      <button
        className="inline-back"
        data-app-back="10"
        onClick={() => {
          if (preview) { setPreview(null); return; }
          if (forward) { setForward(null); return; }
          if (attach) { setAttach(false); return; }
          if (context) { setContext(null); return; }
          if (details) { setDetails(false); return; }
          setSelected(null);
        }}
      >
        <ArrowLeft size={17} /> {details ? t('Conversation', 'المحادثة') : t('Messages', 'الرسائل')}
      </button>
      <button className="thread-profile" onClick={() => setDetails(!details)}>
        <span className="avatar large">{contact?.initials}</span>
        <b>{name(conversation)}</b>
        <small>{t('Contact information', 'معلومات الاتصال')}</small>
      </button>
      {details ? (
        <div className="detail-sheet">
          <b>{name(conversation)}</b>
          {content.contacts.filter(c => conversation.participantIds.includes(c.id)).map(c => <div key={c.id}><b>{ar ? c.nameAr : c.name}</b><p dir="ltr">{c.phone}</p><p>{c.email}</p><button onClick={() => useDevice.getState().startCall(c.id)}><Phone size={18}/>{t('Call', 'اتصال')}</button></div>)}
          <button onClick={() => mutate(c => { const target = c.conversations.find(c => c.id === conversation.id)!; target.pinned = !target.pinned; })}>{conversation.pinned ? t('Unpin', 'إلغاء التثبيت') : t('Pin conversation', 'تثبيت المحادثة')}</button>
          <button onClick={() => mutate(c => { const target = c.conversations.find(c => c.id === conversation.id)!; target.muted = !target.muted; })}>{conversation.muted ? t('Unmute', 'تشغيل الإشعارات') : t('Mute', 'كتم الإشعارات')}</button>
        </div>
      ) : (
        <>
          <div className="thread-search"><SearchBox value={threadQuery} onChange={value => { setThreadQuery(value); setSearchIndex(0); }} placeholder={t('Search this conversation', 'بحث في المحادثة')} />{threadQuery && <><span>{matches.length ? `${searchIndex % matches.length + 1}/${matches.length}` : '0'}</span><button aria-label={t('Next match', 'النتيجة التالية')} disabled={!matches.length} onClick={() => { const next = (searchIndex + 1) % matches.length; setSearchIndex(next); threadRef.current?.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(matches[next].id)}"]`)?.scrollIntoView({block:'center'}); }}>↓</button></>}</div>
          <div className="message-list" ref={threadRef} onScroll={() => { const el = threadRef.current!; nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 90; if (nearBottom.current) setNewMessages(false); }}>
            {messages.map((m, i) => (
              <div key={m.id}>
                {(i === 0 ||
                  date(m.createdAt) !== date(messages[i - 1].createdAt)) && (
                  <div className="date-separator">{date(m.createdAt)}</div>
                )}
                <div
                  className={`message-row ${m.senderId === content.owner.id ? "mine" : ""}`}
                >
                  <div
                    className="bubble"
                    data-message-id={m.id}
                    dir="auto"
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setContext(m.id);
                    }}
                    onPointerDown={(e) => {
                      const timer = window.setTimeout(
                        () => setContext(m.id),
                        600,
                      );
                      const clear = () => clearTimeout(timer);
                      e.currentTarget.addEventListener("pointerup", clear, {
                        once: true,
                      });
                      e.currentTarget.addEventListener("pointermove", clear, {
                        once: true,
                      });
                    }}
                  >
                    {conversation.participantIds.length > 2 && m.senderId !== content.owner.id && <b className="group-author">{ar ? content.contacts.find(c => c.id === m.senderId)?.nameAr : content.contacts.find(c => c.id === m.senderId)?.name}</b>}
                    {m.forwardedFromId && <small>{t('Forwarded', 'معاد توجيهها')}</small>}
                    {m.replyToId && (
                      <blockquote>
                        {content.messages.find((r) => r.id === m.replyToId)
                          ?.textAr ??
                          content.messages.find((r) => r.id === m.replyToId)
                            ?.text}
                      </blockquote>
                    )}
                    <span className={threadQuery && normalizeSearch(m.textAr ?? m.text ?? '').includes(normalizeSearch(threadQuery)) ? 'matched-message' : ''}>{m.deletedAt ? t('Message deleted', 'الرسالة اتحذفت') : <InternalMessageText text={m.textAr ?? m.text ?? ''}/>}</span>
                    {!m.deletedAt && m.attachments?.map((a) => (
                      <div key={a.id} className="attachment">
                        {a.kind === "image" && a.src ? (
                          <button className="attachment-photo" onClick={() => showAttachment(a)}><img src={mediaUrl(a.src)} alt={a.name} /></button>
                        ) : a.kind === "audio" && a.src ? (
                          <audio
                            controls
                            preload="none"
                            src={mediaUrl(a.src)}
                            data-media-id={a.id}
                            data-media-title={a.name}
                          />
                        ) : (
                          <button
                            onClick={() => showAttachment(a)}
                          >
                            <FileText size={18} />
                            {a.name}
                          </button>
                        )}
                      </div>
                    ))}
                    <time>
                      {time(m.createdAt)}
                      {m.senderId === content.owner.id && (
                        <span className="read">
                          <span aria-label={t(m.status, ({queued:'في الانتظار',sending:'جاري الإرسال',sent:'اتبعتت',delivered:'وصلت',read:'اتقرت',failed:'فشل الإرسال'})[m.status])}>{m.status === 'queued' || m.status === 'sending' ? '◷' : m.status === 'read' ? '✓✓' : m.status === 'failed' ? '!' : '✓'}</span>
                        </span>
                      )}
                    </time>
                    {m.editedAt && <small>{t('Edited', 'معدلة')}</small>}
                    {m.reactions?.length ? (
                      <span>{m.reactions.join(" ")}</span>
                    ) : null}
                  </div>
                  <button
                    className="message-menu"
                    aria-label={t('Message actions', 'خيارات الرسالة')}
                    onClick={() => setContext(context === m.id ? null : m.id)}
                  >
                    ···
                  </button>
                </div>
                {context === m.id && (
                  <div className="context-actions">
                    <button
                      onClick={() => {
                        setReply(m);
                        setContext(null);
                      }}
                    >
                      {t('Reply', 'رد')}
                    </button>
                    <button
                      onClick={() => {
                        mutate((c) => {
                          c.messages.find((x) => x.id === m.id)!.reactions = [
                            "♥",
                          ];
                        });
                        setContext(null);
                      }}
                    >
                      {t('React ♥', 'تفاعل ♥')}
                    </button>
                    <button disabled={!!m.deletedAt} onClick={() => { void navigator.clipboard?.writeText(m.textAr ?? m.text ?? '').then(() => setFeedback(t('Copied', 'اتنسخت'))).catch(() => setFeedback(t('Copy unavailable', 'النسخ مش متاح'))); setContext(null); }}>{t('Copy', 'نسخ')}</button>
                    <button disabled={!!m.deletedAt} onClick={() => { setForward(m); setContext(null); }}>{t('Forward', 'توجيه')}</button>
                    <button onClick={() => { mutate(c => { const item = c.messages.find(item => item.id === m.id)!; item.deletedAt = now; }); setContext(null); }}>{t('Delete locally', 'حذف من الجهاز')}</button>
                    <button onClick={() => setContext(null)}>{t('Close', 'إغلاق')}</button>
                  </div>
                )}
              </div>
            ))}
            {typing && <p className="typing-indicator">{t('Typing…', 'بيكتب دلوقتي…')}</p>}
          </div>
          {newMessages && <button className="new-messages" onClick={() => { threadRef.current?.scrollTo({top:threadRef.current.scrollHeight}); setNewMessages(false); }}>{t('New messages ↓', 'رسائل جديدة ↓')}</button>}
          {feedback && <p className="message-feedback" role="status">{feedback}</p>}
          {reply && (
            <div className="reply-preview">
              {reply.textAr ?? reply.text}
              <button aria-label={t('Cancel reply', 'إلغاء الرد')} onClick={() => setReply(null)}>
                <X size={16} />
              </button>
            </div>
          )}
          {attach && <section className="attachment-picker" aria-label={t('Choose attachment', 'اختيار مرفق')}>
            <b>{t('Photos and videos', 'صور وفيديوهات')}</b><div className="picker-media">{content.photos.filter(p => !p.deleted).map(p => <button key={p.id} onClick={() => chooseAttachment({ id:id(), kind:p.kind === 'video' ? 'video' : 'image', name:p.caption ?? p.alt, src:p.src, photoId:p.id })}><img src={mediaUrl(p.posterSrc ?? p.src)} alt={p.caption ?? p.alt}/>{p.kind === 'video' && '▶'}</button>)}</div>
            <b>{t('Files', 'ملفات')}</b>{content.files.filter(f => f.kind !== 'folder' && canView(content, {kind:'file',id:f.id}, {unlockedFileIds: useDevice.getState().appState.files?.unlocked as string[] ?? []})).map(f => <button key={f.id} onClick={() => chooseAttachment({id:id(),kind:'document',name:f.name,src:f.src,fileId:f.id})}>{f.name}</button>)}
            <b>{t('Voice notes', 'ملاحظات صوتية')}</b>{content.voiceMemos.filter(m => m.src).map(m => <button key={m.id} onClick={() => chooseAttachment({id:id(),kind:'audio',name:m.title,src:m.src,durationSeconds:m.durationSeconds})}>{m.title}</button>)}
            <b>{t('Places', 'أماكن')}</b>{content.mapPlaces.map(p => <button key={p.id} onClick={() => chooseAttachment({id:id(),kind:'location',name:p.name,placeId:p.id})}>{p.name}</button>)}
            <button onClick={() => setAttach(false)}>{t('Cancel', 'إلغاء')}</button>
          </section>}
          {!!attachmentDraft.length && <div className="attachment-drafts">{attachmentDraft.map(a => <span key={a.id}>{a.name}<button aria-label={t('Remove attachment','إزالة المرفق')} onClick={() => setAttachmentDrafts(values => ({...values,[selected!]:attachmentDraft.filter(x => x.id !== a.id)}))}>×</button></span>)}</div>}
          {forward && <section className="forward-picker" role="dialog" aria-label={t('Forward message','توجيه الرسالة')}><b>{t('Choose conversation','اختار المحادثة')}</b>{threads.map(c => <button key={c.id} onClick={() => { if(sendMessage({id:id(),conversationId:c.id,senderId:content.owner.id,text:forward.textAr ?? forward.text,attachments:forward.attachments,forwardedFromId:forward.id,createdAt:now,status:'queued'})) { setForward(null); setFeedback(t('Forwarded','اتوجهت')); } }}>{name(c)}</button>)}<button onClick={() => setForward(null)}>{t('Cancel','إلغاء')}</button></section>}
          {preview && <section className="attachment-preview" role="dialog" aria-label={preview.name}><button aria-label={t('Close attachment','إغلاق المرفق')} onClick={() => setPreview(null)}><X/></button><DocumentPreview id={preview.id} name={preview.name} kind={preview.kind === 'document' ? preview.src?.endsWith('.pdf') ? 'pdf' : 'text' : preview.kind} src={preview.src} appId={appId}/></section>}
          <div className="compose">
            <button aria-label={t('Attach', 'إرفاق')} onClick={() => setAttach(!attach)}>
              <Plus size={19} />
            </button>
            <textarea
              rows={1}
              aria-label={t('Message text', 'نص الرسالة')}
              dir="auto"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t('Message', 'رسالة')}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
              }}
            />
            <button
              aria-label={t('Send message', 'إرسال الرسالة')}
              className="send"
              disabled={!draft.trim() && !attachmentDraft.length}
              onClick={() => send()}
            >
              <Send size={17} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
