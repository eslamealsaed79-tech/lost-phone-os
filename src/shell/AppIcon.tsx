import type { AppId } from '../content';
import { useDevice } from '../core/device';

/** Original Qamar icon artwork. No platform logos or third party icon glyphs. */
export default function AppIcon({ id, mini = false }: { id: AppId; mini?: boolean }) {
  const now = useDevice(s => id === 'calendar' ? s.now.slice(0, 10) : '');
  const timezone = useDevice(s => s.content.system.timezone);
  const paths: Partial<Record<AppId, React.ReactNode>> = {
    messages: <><path fill="currentColor" stroke="none" d="M6 7h20v15H15l-7 5v-5H6z"/><path d="M11 12h11M11 16h7" stroke="#2573c8" strokeWidth="1.6"/></>,
    phone: <path d="m9 5 5 6-3 4c2 3 4 5 7 6l4-3 5 5c-1 5-6 6-11 3C8 22 4 15 5 9c0-2 2-4 4-4Z" fill="none"/>,
    mail: <><rect x="4" y="7" width="24" height="19" rx="3"/><path d="m5 9 11 10L27 9"/></>,
    notes: <><rect x="6" y="4" width="20" height="25" rx="3" fill="#fffaf0" stroke="none"/><path d="M6 10h20" stroke="#d3a337"/><path d="M10 15h12M10 20h12M10 25h8" stroke="#8c7140" strokeWidth="1.5"/></>,
    files: <><path d="M3 9h10l3 4h13v14H3z" fill="#4281cf" stroke="none"/><path d="M3 10V6h11l3 4" stroke="#8eb7ea" strokeWidth="3"/><path d="M7 18h17" stroke="#bad6fb" strokeWidth="1.5"/></>,
    contacts: <><circle cx="16" cy="11" r="5" fill="currentColor" stroke="none"/><path d="M6 27v-2a10 8 0 0 1 20 0v2" fill="currentColor" stroke="none"/><path d="M28 8v4m0 4v4" stroke="#a69bc5"/></>,
    browser: <><circle cx="16" cy="16" r="12" stroke="#38818c"/><path d="m11 22 3-10 9-3-4 10z" fill="#3b8290" stroke="none"/><path d="m14 12 5 7" stroke="#fff" strokeWidth="1.5"/></>,
    maps: <><path d="M2 8 10 4l12 5 8-5v23l-8 4-12-5-8 4z" fill="#d6e7cf" stroke="none"/><path d="m3 24 9-18 8 22L29 9M3 12l26 8" stroke="#fff" strokeWidth="4"/><path d="M17 12a5 5 0 1 1 10 0c0 4-5 8-5 8s-5-4-5-8" fill="#d65155" stroke="none"/><circle cx="22" cy="12" r="1.5" fill="#fff" stroke="none"/></>,
    social: <><circle cx="16" cy="16" r="8"/><path d="M16 3v5m0 16v5M3 16h5m16 0h5M6 6l4 4m12 12 4 4M6 26l4-4M22 10l4-4"/><circle cx="16" cy="16" r="2" fill="currentColor" stroke="none"/></>,
    'voice-memos': <><path d="M4 13v6m4-11v16m4-19v22m4-14v6m4-11v16m4-19v22m4-14v6" strokeWidth="2.4"/></>,
    clock: <><circle cx="16" cy="16" r="12" fill="#faf9f5" stroke="none"/><path d="M16 6v11l7 3" stroke="#303744"/><path d="M16 16 10 23" stroke="#d46254" strokeWidth="1.5"/><circle cx="16" cy="16" r="1.7" fill="#303744" stroke="none"/></>,
    calculator: <><rect x="5" y="3" width="22" height="27" rx="4" fill="#3d464d" stroke="none"/><rect x="9" y="7" width="14" height="6" rx="1" fill="#d6e0c8" stroke="none"/><path d="M9 18h4m-2-2v4m7-2h5M9 25h4m6 0h4" stroke="#fff" strokeWidth="1.8"/><path d="M19 22h4m-4 5h4" stroke="#e9b25f" strokeWidth="1.5"/></>,
    settings: <><path d="M16 3v4m0 18v4M3 16h4m18 0h4M7 7l3 3m12 12 3 3M7 25l3-3M22 10l3-3" stroke="#697380" strokeWidth="4"/><circle cx="16" cy="16" r="9" stroke="#697380" strokeWidth="4"/><circle cx="16" cy="16" r="4" stroke="#fff" strokeWidth="2"/></>,
  };
  return <span className={`app-icon qamar-icon icon-${id}${mini ? ' mini' : ''}`} aria-hidden="true">
    {id === 'photos' ? <svg viewBox="0 0 32 32">{['#de6e72','#e78c53','#e9bd5e','#7fa56c','#4d9f9a','#6383b9','#8b6ca8','#ba7298'].map((color, i) => <ellipse key={color} cx="16" cy="9" rx="4.2" ry="7.2" fill={color} fillOpacity=".85" transform={`rotate(${i * 45} 16 16)`}/>)}<circle cx="16" cy="16" r="3" fill="#fff"/></svg>
      : id === 'calendar' ? <span className="calendar-icon"><small>QAMAR</small><b>{new Date(now || '2025-04-16').toLocaleDateString('en', { day: 'numeric', timeZone: timezone })}</b></span>
        : <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[id]}</svg>}
  </span>;
}
