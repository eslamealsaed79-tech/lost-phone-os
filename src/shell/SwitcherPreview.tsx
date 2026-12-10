import type { AppId } from '../content';
import { useDevice } from '../core/device';
import { mediaUrl } from '../core/media';
import { canView } from '../core/access';
import { appLabel, tr } from './ui';

/** Read-only route view models. Never mounts app effects, media or duplicate controls. */
export default function SwitcherPreview({ id }: { id: AppId }) {
  const s = useDevice(); const ar = s.settings.language === 'ar'; const state = s.appState[id] ?? {};
  const selected = String(state.selected ?? '');
  const row = (title: string, detail?: string, key = title) => <span className="preview-row" key={key}><b dir="auto">{title}</b>{detail && <small dir="auto">{detail}</small>}</span>;
  if (s.locked) return <span className="preview-redacted">{tr(ar, 'Locked', 'مقفول')}</span>;
  if (id === 'photos') {
    const photo = s.content.photos.find(p => p.id === selected);
    return photo ? <><img className="preview-full-photo" src={mediaUrl(photo.src)} alt=""/><span className="preview-caption" dir="auto">{photo.caption ?? photo.alt}</span></> : <div className="preview-gallery">{s.content.photos.filter(p => !p.deleted).slice(0, 15).map(p => <img key={p.id} src={mediaUrl(p.src)} alt=""/>)}</div>;
  }
  if (id === 'messages' || (id === 'social' && state.dm)) {
    const threadId = id === 'social' ? String(state.dm) : selected;
    const thread = s.content.conversations.find(c => c.id === threadId);
    return thread ? <><strong dir="auto">{ar ? thread.titleAr ?? thread.title : thread.title ?? thread.titleAr}</strong><div className="preview-thread">{s.content.messages.filter(m => m.conversationId === thread.id).slice(-7).map(m => <span className={`preview-bubble ${m.senderId === s.content.owner.id ? 'mine' : ''}`} key={m.id} dir="auto">{m.text || m.attachments?.[0]?.name}</span>)}</div>{state.draft && typeof state.draft === 'string' ? <small>{tr(ar,'Draft: ','مسودة: ')}{state.draft}</small> : null}</> : <>{s.content.conversations.filter(c => c.channel !== 'midan').slice(0, 6).map(c => row((ar ? c.titleAr : c.title) ?? c.id, s.content.messages.filter(m => m.conversationId === c.id).at(-1)?.text, c.id))}</>;
  }
  if (id === 'notes') {
    const note = s.content.notes.find(n => n.id === selected); const grants = Array.isArray(state.unlocked) ? state.unlocked as string[] : [];
    if (note) return canView(s.content, { kind: 'note', id: note.id }, { unlockedNoteIds: grants }) ? <><strong dir="auto">{note.title}</strong><p className="preview-note" dir="auto">{note.body}</p></> : <span className="preview-redacted">{tr(ar,'Private note · Locked','ملاحظة خاصة · مقفولة')}</span>;
    return <>{s.content.notes.slice(0, 6).map(n => row(n.locked ? tr(ar,'Private note','ملاحظة خاصة') : n.title, n.locked ? tr(ar,'Locked','مقفولة') : n.body.split('\n')[0], n.id))}</>;
  }
  if (id === 'files') {
    const file = s.content.files.find(f => f.id === selected); const grants = Array.isArray(state.unlocked) ? state.unlocked as string[] : [];
    if (file) return canView(s.content,{kind:'file',id:file.id},{unlockedFileIds:grants}) ? <><strong>{file.name}</strong><p className="preview-note" dir="auto">{file.preview}</p></> : <span className="preview-redacted">{tr(ar,'Private file · Locked','ملف خاص · مقفول')}</span>;
    return <>{s.content.files.filter(f => f.parentId === state.parent && canView(s.content,{kind:'file',id:f.id},{unlockedFileIds:grants})).slice(0,6).map(f => row(f.name,f.sizeLabel ?? tr(ar,'Folder','مجلد'),f.id))}</>;
  }
  if (id === 'mail') { const mail = s.content.emails.find(e => e.id === selected); return mail ? <><strong>{mail.subject}</strong>{row(mail.senderName, mail.sentAt)}<p dir="auto" className="preview-note">{mail.body}</p></> : <>{s.content.emails.filter(e => e.folder === (state.folder ?? 'inbox')).slice(0,5).map(e => row(e.senderName,e.subject,e.id))}</>; }
  if (id === 'browser') {
    const tabs = state.tabs as { id: string; history: string[]; position: number }[] | undefined;
    const tab = tabs?.find(t => t.id === state.active) ?? tabs?.[0]; const page = s.content.browserPages.find(p => p.id === tab?.history[tab.position]);
    return page ? <><span className="preview-url" dir="ltr">{page.host}</span><h3 style={{color:page.accent}}>{page.title}</h3><p className="preview-note" dir="auto">{page.body}</p></> : <strong>{tr(ar,'Start page','صفحة البداية')}</strong>;
  }
  if (id === 'calendar') return <>{s.content.calendarEvents.slice().sort((a,b)=>a.startsAt.localeCompare(b.startsAt)).slice(0,6).map(e=>row(e.title,new Date(e.startsAt).toLocaleString(ar?'ar-EG':'en-GB',{timeZone:s.content.system.timezone}),e.id))}</>;
  if (id === 'contacts' || id === 'phone') return <>{s.content.contacts.slice(0,6).map(c=>row(ar?c.nameAr:c.name,c.phone,c.id))}</>;
  if (id === 'social') return <>{s.content.socialPosts.slice(0,2).map(p=><span className="preview-post" key={p.id}>{row(p.authorName,p.caption,p.id)}{p.imageSrc&&<img src={mediaUrl(p.imageSrc)} alt=""/>}</span>)}</>;
  if (id === 'voice-memos') return <>{s.content.voiceMemos.slice(0,6).map(m=>row(m.title,`${Math.round(m.durationSeconds)} ${tr(ar,'sec','ث')}`,m.id))}</>;
  if (id === 'calculator') return <><output className="preview-result">{String(state.expression ?? state.display ?? '0')}</output>{row(tr(ar,'History','السجل'),Array.isArray(state.history)?String(state.history.at(-1)??''):undefined)}</>;
  if (id === 'clock') return <><strong>{new Date(s.now).toLocaleTimeString(ar?'ar-EG':'en-GB',{hour:'2-digit',minute:'2-digit',timeZone:s.content.system.timezone})}</strong>{row(tr(ar,'Clock','الساعة'),String(state.tab??''))}</>;
  if (id === 'settings') return <>{row(tr(ar,'Appearance','المظهر'),tr(ar,s.settings.theme==='dark'?'Dark':'Light',s.settings.theme==='dark'?'داكن':'فاتح'))}{row(tr(ar,'Language & Region','اللغة والمنطقة'),s.settings.language==='ar'?'العربية':'English')}{row('Wi-Fi',s.settings.wifi?tr(ar,'On','شغال'):tr(ar,'Off','مقفول'))}</>;
  if (id === 'maps') return <><div className="preview-map">{s.content.mapPlaces.map(p=><span key={p.id} style={{left:`${p.x}%`,top:`${p.y}%`}}>●</span>)}</div>{s.content.mapPlaces.slice(0,2).map(p=>row(p.name,p.category,p.id))}</>;
  return <strong>{appLabel(id)}</strong>;
}
