import { useState } from 'react';
import { ArrowLeft, ChevronRight, FileText, Folder, Lock, Search } from 'lucide-react';
import { runtimeTransaction, useDevice } from '../../core/device';
import { accessDecision, fileAccessPath, searchableFiles, tryUnlock } from '../../core/access';
import { useAppState } from '../../core/hooks';
import { useVisibleResource } from './useVisibleResource';
import { ResourceUnlock } from './ResourceControls';
import { DocumentPreview } from './DocumentPreview';
import './files.css';

type Pending = { gateId: string; targetId: string };
export function Files() {
  const content = useDevice(state => state.content);
  const ar = useDevice(state => state.settings.language === 'ar');
  const locked = useDevice(state => state.locked);
  const sessionId = useDevice(state => state.sessionId);
  const [parent, setParent] = useAppState<string | undefined>('files', 'parent', undefined);
  const [selected, setSelected] = useAppState<string | null>('files', 'selected', null);
  const [query, setQuery] = useAppState('files', 'query', '');
  const [grid, setGrid] = useAppState('files', 'grid', false);
  const [recent] = useAppState<string[]>('files', 'recent', []);
  const [recents, setRecents] = useAppState('files', 'showRecents', false);
  const [sort, setSort] = useAppState('files', 'sort', 'name');
  const [unlocked] = useAppState<string[]>('files', 'unlocked', []);
  const [pending, setPending] = useState<Pending | null>(null);
  const [readyFile, setReadyFile] = useState<string | null>(null);
  const t = (en: string, arabic: string) => ar ? arabic : en;
  const format = (iso: string) => new Date(iso).toLocaleDateString(ar ? 'ar-EG' : 'en-GB', { timeZone: content.system.timezone, dateStyle: 'medium' });
  const context = { deviceLocked: locked, unlockedFileIds: unlocked, sessionId };
  const file = content.files.find(item => item.id === selected);
  const decision = selected ? accessDecision(content, { kind: 'file', id: selected }, context) : undefined;
  const parentDecision = parent ? accessDecision(content, { kind: 'file', id: parent }, context) : undefined;
  const activeGate = pending ?? (selected && decision?.gate ? { gateId: decision.gate.id, targetId: selected }
    : parent && parentDecision?.gate ? { gateId: parentDecision.gate.id, targetId: parent } : null);
  const readable = !!file && !!decision?.allowed && file.kind !== 'folder';
  useVisibleResource('files', selected ?? undefined, readable && readyFile === selected, () => {
    const state = useDevice.getState();
    runtimeTransaction({ kind: 'VIEW_FILE', sessionId, update(draft) {
      const previous = Array.isArray(draft.appState.files?.recent) ? draft.appState.files.recent as string[] : [];
      const dates = draft.appState.files?.openedAt && typeof draft.appState.files.openedAt === 'object' ? draft.appState.files.openedAt as Record<string, string> : {};
      draft.appState.files = { ...draft.appState.files, recent: [selected!, ...previous.filter(item => item !== selected)].slice(0, 100), openedAt: { ...dates, [selected!]: draft.now } };
    }, events: [{ type: 'FILE_OPENED', fileId: selected!, at: state.now }] });
  });
  const open = (fileId: string) => {
    const state = useDevice.getState();
    const grants = Array.isArray(state.appState.files?.unlocked) ? state.appState.files.unlocked as string[] : [];
    const access = accessDecision(state.content, { kind: 'file', id: fileId }, { deviceLocked: state.locked, unlockedFileIds: grants, sessionId: state.sessionId });
    const target = state.content.files.find(item => item.id === fileId);
    if (access.gate) { setPending({ gateId: access.gate.id, targetId: fileId }); return; }
    if (!access.allowed || !target) { setSelected(fileId); setPending(null); return; }
    setPending(null); setReadyFile(null);
    if (target.kind === 'folder') { setParent(target.id); setSelected(null); setQuery(''); setRecents(false); }
    else setSelected(target.id);
  };
  const unlock = (code: string) => {
    if (!activeGate) return false;
    const result = tryUnlock(content, { kind: 'file', id: activeGate.gateId }, code, context);
    if (!result.granted) return false;
    const accepted = runtimeTransaction({ kind: 'UNLOCK_FILE', sessionId, update(draft) {
      const previous = Array.isArray(draft.appState.files?.unlocked) ? draft.appState.files.unlocked as string[] : [];
      draft.appState.files = { ...draft.appState.files, unlocked: [...new Set([...previous, activeGate.gateId])] };
    }, events: [{ type: 'ACCESS_GRANTED', resourceId: activeGate.gateId, at: useDevice.getState().now }] });
    if (accepted) { setPending(null); open(activeGate.targetId); }
    return accepted;
  };
  const cancelGate = () => {
    setPending(null);
    if (selected && !decision?.allowed) setSelected(null);
    if (parent && !parentDecision?.allowed) setParent(undefined);
  };
  if (activeGate) return <ResourceUnlock key={`${sessionId}:${activeGate.gateId}`} kind="file" onUnlock={unlock} onCancel={cancelGate} />;
  if ((selected && (!file || !decision?.allowed)) || (parent && !parentDecision?.allowed)) return <div className="document-unavailable" role="status">
    <b>{t('This item is unavailable', 'العنصر ده مش متاح')}</b><p>{t('It may have moved, or this path is no longer accessible.', 'ممكن يكون اتنقل، أو المسار ده بقى مش متاح.')}</p>
    <button onClick={() => { setSelected(null); setParent(undefined); }}>{t('Back to files', 'رجوع للملفات')}</button></div>;
  if (readable && file) return <div className="file-preview">
    <button className="inline-back" onClick={() => { setSelected(null); setReadyFile(null); }}><ArrowLeft size={18} />{t('Files', 'الملفات')}</button>
    <h2 dir="auto">{file.name}</h2><p>{file.sizeLabel} · {format(file.modifiedAt)}</p>
    <DocumentPreview key={file.id} id={file.id} name={file.name} kind={file.kind} src={file.src} text={file.preview} pages={file.previewPages}
      onReady={ready => setReadyFile(ready ? file.id : null)} />
  </div>;
  const openedAt = useDevice.getState().appState.files?.openedAt as Record<string, string> | undefined;
  const visible = searchableFiles(content, query, context).filter(metadata => query.trim() ? true : recents ? recent.includes(metadata.id) : metadata.parentId === parent)
    .sort((a, b) => recents ? recent.indexOf(a.id) - recent.indexOf(b.id) : sort === 'date' ? Date.parse(b.modifiedAt) - Date.parse(a.modifiedAt)
      : sort === 'type' ? a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name) : a.name.localeCompare(b.name, ar ? 'ar' : 'en'));
  const breadcrumbs = parent ? fileAccessPath(content.files, parent) ?? [] : [];
  return <div className="files-view">
    <div className="file-search"><Search size={18} /><input aria-label={t('Search files', 'بحث في الملفات')} placeholder={t('Search files', 'بحث في الملفات')} value={query} onChange={event => setQuery(event.target.value)} /></div>
    <div className="file-toolbar"><button aria-pressed={!recents} onClick={() => { setParent(undefined); setRecents(false); setQuery(''); }}>{t('Browse', 'تصفح')}</button>
      <button aria-pressed={recents} onClick={() => { setRecents(value => !value); setQuery(''); }}>{t('Recents', 'الأخيرة')}</button>
      <button onClick={() => setGrid(value => !value)}>{grid ? t('List', 'قائمة') : t('Grid', 'شبكة')}</button>
      <select aria-label={t('Sort files', 'ترتيب الملفات')} value={sort} onChange={event => setSort(event.target.value)}>
        <option value="name">{t('Name', 'الاسم')}</option><option value="date">{t('Date', 'التاريخ')}</option><option value="type">{t('Type', 'النوع')}</option></select></div>
    {!!parent && !query && !recents && <nav className="file-breadcrumbs" aria-label={t('Folder path', 'مسار المجلد')}><button onClick={() => setParent(undefined)}>{t('Files', 'الملفات')}</button>
      {breadcrumbs.map(item => <span key={item.id}><ChevronRight size={12} /><button onClick={() => setParent(item.id)}>{item.name}</button></span>)}</nav>}
    {!!parent && !query && !recents && <button className="inline-back" onClick={() => setParent(content.files.find(item => item.id === parent)?.parentId)}><ArrowLeft size={17} />{t('Back', 'رجوع')}</button>}
    <div className={grid ? 'folder-grid' : 'file-section'}>{visible.map(metadata => <button className="file-row" key={metadata.id} onClick={() => open(metadata.id)}>
      <span className="file-type">{metadata.locked ? <Lock size={22} /> : metadata.kind === 'folder' ? <Folder size={24} /> : <FileText size={22} />}</span>
      <span><b dir="auto">{metadata.locked ? metadata.kind === 'folder' ? t('Private folder', 'مجلد خاص') : t('Private file', 'ملف خاص') : metadata.name}</b>
        <small>{metadata.locked ? `${t('Locked', 'مقفول')} · ` : ''}{metadata.sizeLabel ?? (metadata.kind === 'folder' ? t('Folder', 'مجلد') : metadata.kind.toUpperCase())} · {format(recents && openedAt?.[metadata.id] ? openedAt[metadata.id] : metadata.modifiedAt)}</small></span><ChevronRight size={17} />
    </button>)}</div>
    {!visible.length && <p className="empty-state">{query ? t('No matching files', 'مفيش ملفات مطابقة') : recents ? t('Files you open appear here', 'الملفات اللي بتفتحها هتظهر هنا') : t('This folder is empty', 'المجلد ده فاضي')}</p>}
  </div>;
}
