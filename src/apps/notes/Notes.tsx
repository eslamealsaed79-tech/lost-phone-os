import { useState } from 'react';
import { ArrowLeft, Lock, Plus, Search, Trash2, Undo2 } from 'lucide-react';
import type { Note } from '../../content';
import { runtimeTransaction, useDevice } from '../../core/device';
import { accessDecision, searchableNotes, tryUnlock } from '../../core/access';
import { useAppState } from '../../core/hooks';
import { deviceEvents } from '../../core/events';
import { useVisibleResource } from '../files/useVisibleResource';
import { ResourceDialog, ResourceUnlock } from '../files/ResourceControls';
import '../files/files.css';
import './notes.css';

export function Notes() {
  const content = useDevice(state => state.content);
  const ar = useDevice(state => state.settings.language === 'ar');
  const locked = useDevice(state => state.locked);
  const sessionId = useDevice(state => state.sessionId);
  const [selected, setSelected] = useAppState<string | null>('notes', 'selected', null);
  const [query, setQuery] = useAppState('notes', 'query', '');
  const [folder, setFolder] = useAppState('notes', 'folder', 'all');
  const [unlocked] = useAppState<string[]>('notes', 'unlocked', []);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [undoState, setUndoState] = useState<{ route: string; notes: Note[] }>({ route: '', notes: [] });
  const t = (en: string, arabic: string) => ar ? arabic : en;
  const context = { deviceLocked: locked, unlockedNoteIds: unlocked, sessionId };
  const note = content.notes.find(item => item.id === selected);
  const route = `${sessionId}:${selected ?? ''}`;
  const undo = undoState.route === route ? undoState.notes : [];
  const setUndo = (next: Note[] | ((previous: Note[]) => Note[])) => setUndoState(previous => ({ route, notes: typeof next === 'function' ? next(previous.route === route ? previous.notes : []) : next }));
  const decision = selected ? accessDecision(content, { kind: 'note', id: selected }, context) : undefined;
  const readable = !!note && !!decision?.allowed;
  const format = (iso: string) => new Date(iso).toLocaleString(ar ? 'ar-EG' : 'en-GB', { timeZone: content.system.timezone, dateStyle: 'medium', timeStyle: 'short' });
  useVisibleResource('notes', selected ?? undefined, readable && !note?.deletedAt, () => {
    deviceEvents.emit({ type: 'NOTE_OPENED', noteId: selected!, at: useDevice.getState().now });
  });
  const update = (patch: Partial<Note>, recordUndo = true) => {
    if (!readable || !note) return;
    if (recordUndo) setUndo(previous => [...previous.slice(-19), structuredClone(note)]);
    useDevice.getState().mutateContent(draft => {
      const target = draft.notes.find(item => item.id === note.id);
      if (target) Object.assign(target, patch, { updatedAt: useDevice.getState().now });
    });
  };
  const unlock = (code: string) => {
    if (!note) return false;
    const result = tryUnlock(content, { kind: 'note', id: note.id }, code, context);
    if (!result.granted) return false;
    return runtimeTransaction({ kind: 'UNLOCK_NOTE', sessionId, update(draft) {
      const ids = Array.isArray(draft.appState.notes?.unlocked) ? draft.appState.notes.unlocked as string[] : [];
      draft.appState.notes = { ...draft.appState.notes, unlocked: [...new Set([...ids, note.id])] };
    }, events: [{ type: 'ACCESS_GRANTED', resourceId: note.id, at: useDevice.getState().now }] });
  };
  if (note && !readable) return <ResourceUnlock key={note.id} kind="note" onUnlock={unlock} onCancel={() => setSelected(null)} />;
  if (note && readable) return <div className="note-editor">
    <div className="note-editor-top"><button className="inline-back" onClick={() => { setSelected(null); setUndo([]); }}><ArrowLeft size={18} />{t('Notes', 'الملاحظات')}</button>
      <button disabled={!undo.length} aria-label={t('Undo edit', 'تراجع عن التعديل')} onClick={() => {
        const previous = undo.at(-1); if (!previous) return; update(previous, false); setUndo(items => items.slice(0, -1));
      }}><Undo2 size={20} /></button></div>
    {note.deletedAt ? <div className="note-deleted" role="status"><p>{t('This note is in Recently deleted.', 'الملاحظة دي في المحذوفة مؤخرًا.')}</p>
      <button onClick={() => update({ deletedAt: undefined })}>{t('Restore note', 'استرجاع الملاحظة')}</button></div> : null}
    <input aria-label={t('Note title', 'عنوان الملاحظة')} dir="auto" value={note.title} readOnly={!!note.deletedAt} onChange={event => update({ title: event.target.value })} />
    <textarea aria-label={t('Note body', 'نص الملاحظة')} dir="auto" value={note.body} readOnly={!!note.deletedAt} onChange={event => update({ body: event.target.value })} />
    {note.checklist?.map(item => <label key={item.id} className={`checklist-row ${item.complete ? 'complete' : ''}`}>
      <input type="checkbox" aria-label={t(`Complete ${item.label}`, `إنهاء ${item.label}`)} disabled={!!note.deletedAt} checked={item.complete}
        onChange={() => update({ checklist: note.checklist!.map(row => row.id === item.id ? { ...row, complete: !row.complete } : row) })} />
      <input aria-label={t('Checklist item', 'عنصر في القائمة')} dir="auto" disabled={!!note.deletedAt} value={item.label}
        onChange={event => update({ checklist: note.checklist!.map(row => row.id === item.id ? { ...row, label: event.target.value } : row) })} />
    </label>)}
    {note.attachments?.length ? <div className="note-attachments">{note.attachments.map(attachment => <button key={attachment.id} onClick={() => {
      const state = useDevice.getState();
      if (attachment.fileId) { state.setAppValue('files', 'selected', attachment.fileId); state.openApp('files'); }
      if (attachment.photoId) { state.setAppValue('photos', 'selected', attachment.photoId); state.openApp('photos'); }
    }}>{attachment.name}</button>)}</div> : null}
    {!note.deletedAt && <>
      <label className="note-folder-choice">{t('Folder', 'المجلد')}<select aria-label={t('Move note to folder', 'نقل الملاحظة لمجلد')} value={note.folderId ?? ''}
        onChange={event => update({ folderId: event.target.value || undefined })}><option value="">{t('All notes', 'كل الملاحظات')}</option>
        {content.noteFolders.map(item => <option key={item.id} value={item.id}>{ar ? item.nameAr ?? item.name : item.name}</option>)}</select></label>
      <div className="context-actions"><button onClick={() => update({ pinned: !note.pinned })}>{note.pinned ? t('Unpin', 'إلغاء التثبيت') : t('Pin', 'تثبيت')}</button>
        <button onClick={() => update({ checklist: [...(note.checklist ?? []), { id: crypto.randomUUID(), label: t('New item', 'عنصر جديد'), complete: false }] })}>{t('Add checklist item', 'إضافة عنصر للقائمة')}</button>
        <button onClick={() => setConfirmDelete(route)}><Trash2 size={16} />{t('Delete note', 'حذف الملاحظة')}</button></div>
    </>}
    <span className="note-updated">{t('Last edited', 'آخر تعديل')} {format(note.updatedAt)}</span>
    {confirmDelete === route && <ResourceDialog title={t('Delete this note?', 'تحذف الملاحظة دي؟')} onClose={() => setConfirmDelete(null)}>
      <p>{t('You can restore it from Recently deleted.', 'تقدر ترجعها من المحذوفة مؤخرًا.')}</p><div className="resource-dialog-actions">
        <button onClick={() => setConfirmDelete(null)}>{t('Cancel', 'إلغاء')}</button><button className="destructive" onClick={() => {
          update({ deletedAt: useDevice.getState().now }); setConfirmDelete(null); setSelected(null);
        }}>{t('Delete', 'حذف')}</button></div></ResourceDialog>}
  </div>;
  const visible = searchableNotes(content, query, context).filter(metadata => {
    const original = content.notes.find(item => item.id === metadata.id)!;
    return folder === 'deleted' ? !!original.deletedAt : !original.deletedAt && (folder === 'all' || metadata.folderId === folder);
  }).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  return <div className="notes-view">
    <div className="file-search"><Search size={18} /><input aria-label={t('Search notes', 'بحث في الملاحظات')} placeholder={t('Search notes', 'بحث في الملاحظات')} value={query} onChange={event => setQuery(event.target.value)} /></div>
    <div className="notes-folders"><button aria-pressed={folder === 'all'} onClick={() => setFolder('all')}>{t('All notes', 'كل الملاحظات')}</button>
      {content.noteFolders.map(item => <button key={item.id} aria-pressed={folder === item.id} onClick={() => setFolder(item.id)}>{ar ? item.nameAr ?? item.name : item.name}</button>)}
      <button aria-pressed={folder === 'deleted'} onClick={() => setFolder('deleted')}>{t('Recently deleted', 'المحذوفة مؤخرًا')}</button></div>
    <div className="note-cards">{visible.map(metadata => <button key={metadata.id} className="note-card" onClick={() => { setSelected(metadata.id); setUndo([]); }}>
      <span className="pin-row">{metadata.pinned && <span>{t('Pinned', 'مثبتة')}</span>}<time>{format(metadata.updatedAt)}</time></span>
      <b dir="auto">{metadata.locked && <Lock size={15} />} {metadata.locked ? t('Private note', 'ملاحظة خاصة') : metadata.title || t('Untitled', 'بدون عنوان')}</b>
      <span dir="auto">{metadata.locked ? t('Locked note', 'ملاحظة مقفولة') : metadata.preview.split('\n')[0] || t('No additional text', 'مفيش نص إضافي')}</span>
    </button>)}</div>
    {!visible.length && <p className="empty-state">{t('No notes found', 'مفيش ملاحظات هنا')}</p>}
    <button aria-label={t('New note', 'ملاحظة جديدة')} className="floating-add" onClick={() => {
      const state = useDevice.getState(); const noteId = crypto.randomUUID();
      const created = state.mutateContent(draft => draft.notes.unshift({ id: noteId, title: t('New note', 'ملاحظة جديدة'), body: '', createdAt: state.now, updatedAt: state.now, folderId: content.noteFolders.some(item => item.id === folder) ? folder : undefined }));
      if (created) setSelected(noteId);
    }}><Plus size={22} /></button>
  </div>;
}
