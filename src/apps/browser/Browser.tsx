import { useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, BookOpen, ChevronRight, FileText, Globe2, MapPin, Plus, Search, TramFront, X } from 'lucide-react';
import type { BrowserPage } from '../../content';
import { runtimeTransaction, useDevice } from '../../core/device';
import { useAppState } from '../../core/hooks';
import { useVisibleResource } from '../files/useVisibleResource';
import { browserMatches, browserRoute, navigateTab, startTab } from './model';
import type { BrowserTab } from './model';
import './browser.css';

type Props = { language?: 'en' | 'ar' };
export function BrowserApp({ language }: Props) {
  const content = useDevice(state => state.content);
  const locale = useDevice(state => state.settings.language);
  const ar = (language ?? locale) === 'ar';
  const t = (en: string, arabic: string) => ar ? arabic : en;
  const [tabs, setTabs] = useAppState<BrowserTab[]>('browser', 'tabs', [startTab()]);
  const [active, setActive] = useAppState('browser', 'active', 'tab-first');
  const [section, setSection] = useAppState('browser', 'section', 'page');
  const [addressDraft, setAddressDraft] = useState<{ tab: string; route: string; value: string } | null>(null);
  const tab = tabs.find(item => item.id === active) ?? tabs[0];
  const route = tab.history[tab.position];
  const page = content.browserPages.find(item => item.id === route);
  const address = addressDraft?.tab === tab.id && addressDraft.route === route ? addressDraft.value
    : page?.url ?? (route.startsWith('search:') ? route.slice(7) : route.startsWith('error:') ? route.slice(6) : '');
  const navigate = (value: string) => {
    const next = browserRoute(value, content.browserPages);
    setTabs(items => items.map(item => item.id === tab.id ? navigateTab(item, next) : item));
    setAddressDraft(null); setSection('page');
  };
  useVisibleResource('browser', page ? `${tab.id}:${tab.position}:${page.id}` : undefined, section === 'page', () => {
    const state = useDevice.getState();
    runtimeTransaction({ kind: 'VIEW_BROWSER_PAGE', sessionId: state.sessionId, update(draft) {
      draft.content.browserHistory.push({ id: crypto.randomUUID(), pageId: page!.id, visitedAt: draft.now });
      draft.content.browserHistory = draft.content.browserHistory.slice(-200);
    }, events: [{ type: 'BROWSER_PAGE_VIEWED', pageId: page!.id, at: state.now }] });
  });
  const historyMove = (offset: number) => {
    setTabs(items => items.map(item => item.id === tab.id ? { ...item, position: Math.max(0, Math.min(item.history.length - 1, item.position + offset)) } : item));
    setAddressDraft(null); setSection('page');
  };
  const bookmark = !!page && content.browserBookmarks.some(item => item.pageId === page.id);
  const link = (item: BrowserPage, suffix?: string) => <button className="browser-link" key={suffix ?? item.id} onClick={() => navigate(item.id)}>
    <b dir="auto">{item.title}</b><small dir="ltr">{item.url}</small><span dir="auto">{item.summary}</span>
  </button>;
  const crossLink = (item: NonNullable<BrowserPage['links']>[number]) => {
    const state = useDevice.getState();
    if (item.pageId && content.browserPages.some(p => p.id === item.pageId)) navigate(item.pageId);
    else if (item.fileId && content.files.some(file => file.id === item.fileId)) { state.setAppValue('files', 'selected', item.fileId); state.openApp('files'); }
    else if (item.placeId && content.mapPlaces.some(place => place.id === item.placeId)) { state.setAppValue('maps', 'selected', item.placeId); state.openApp('maps'); }
  };
  return <div className="browser-view q-browser">
    <form className="address-bar" onSubmit={event => { event.preventDefault(); navigate(address); }}>
      <Globe2 size={17} aria-hidden="true"/><input dir="ltr" aria-label={t('Address or fictional search', 'عنوان أو بحث خيالي')} placeholder={t('Search or enter address', 'بحث أو عنوان')} value={address}
        onChange={event => setAddressDraft({ tab: tab.id, route, value: event.target.value })}/>
      <button aria-label={t('Go', 'انتقال')}><ChevronRight size={20}/></button>
    </form>
    <nav className="browser-toolbar" aria-label={t('Browser controls', 'أدوات المتصفح')}>
      <button className={section === 'page' && tab.position > 0 ? 'inline-back' : ''} disabled={tab.position === 0} aria-label={t('Back in browser', 'السابق في المتصفح')} onClick={() => historyMove(-1)}><ArrowLeft size={19}/></button>
      <button disabled={tab.position === tab.history.length - 1} aria-label={t('Forward', 'التالي')} onClick={() => historyMove(1)}><ArrowRight size={19}/></button>
      {(['bookmarks', 'history', 'tabs'] as const).map(id => <button key={id} className={section === id ? 'active' : ''} aria-pressed={section === id}
        onClick={() => setSection(section === id ? 'page' : id)}>{id === 'bookmarks' ? t('Bookmarks', 'الإشارات') : id === 'history' ? t('History', 'السجل') : `${tabs.length} ${t('Tabs', 'تبويبات')}`}</button>)}
    </nav>
    {section !== 'page' && <button className="inline-back browser-section-back" onClick={() => setSection('page')}><ArrowLeft size={17}/>{t('Page', 'الصفحة')}</button>}
    {section === 'tabs' ? <section className="browser-library">
      <h2>{t('Tabs', 'التبويبات')}</h2><button className="browser-new-tab" disabled={tabs.length >= 12} onClick={() => {
        const id = crypto.randomUUID(); setTabs(items => [...items, startTab(id)]); setActive(id); setSection('page'); setAddressDraft(null);
      }}><Plus size={18}/>{t('New tab', 'تبويب جديد')}</button>
      {tabs.map(item => <div className="browser-tab-row" key={item.id}><button onClick={() => { setActive(item.id); setSection('page'); setAddressDraft(null); }} aria-current={item.id === tab.id ? 'page' : undefined}>
        <Globe2 size={19}/>{content.browserPages.find(p => p.id === item.history[item.position])?.title ?? t('Start page', 'صفحة البداية')}</button>
        <button aria-label={t('Close tab', 'إغلاق التبويب')} onClick={() => { const remaining = tabs.filter(other => other.id !== item.id); if (!remaining.length) remaining.push(startTab(crypto.randomUUID())); setTabs(remaining); if (item.id === tab.id) setActive(remaining[0].id); }}><X size={18}/></button></div>)}
    </section> : section === 'history' || section === 'bookmarks' ? <section className="browser-library">
      <h2>{section === 'history' ? t('History', 'السجل') : t('Bookmarks', 'الإشارات')}</h2>
      {(section === 'history' ? content.browserHistory.slice().reverse() : content.browserBookmarks).map(item => {
        const saved = content.browserPages.find(p => p.id === item.pageId); return saved ? link(saved, item.id) : null;
      })}
      {!(section === 'history' ? content.browserHistory : content.browserBookmarks).length && <p className="browser-empty">{t('Nothing saved here yet.', 'لسه مفيش صفحات هنا.')}</p>}
    </section> : page ? <article className={`fictional-page site-${page.layout ?? 'campus'}`}>
      <header className="site-brand"><span>{page.layout === 'transit' ? <TramFront/> : page.layout === 'forum' ? <BookOpen/> : <Globe2/>}<bdi>{page.host}</bdi></span>
        <button aria-label={t('Bookmark page', 'حفظ الصفحة')} aria-pressed={bookmark} onClick={() => useDevice.getState().mutateContent(draft => {
          draft.browserBookmarks = bookmark ? draft.browserBookmarks.filter(item => item.pageId !== page.id) : [...draft.browserBookmarks, { id: crypto.randomUUID(), pageId: page.id, title: page.title }];
        })}><Bookmark size={20} fill={bookmark ? 'currentColor' : 'none'}/></button></header>
      <div className="site-intro"><span className="site-eyebrow">{page.layout === 'news' ? t('COMMUNITY DESK', 'أخبار الحي') : page.layout === 'cafe' ? 'COFFEE · BAKERY' : page.layout === 'shop' ? t('ORDER RECORD', 'تفاصيل الطلب') : page.layout === 'forum' ? t('STUDENT CORNER', 'ساحة الطلبة') : page.layout === 'transit' ? t('YOUR LOCAL JOURNEY', 'مشوارك في الحي') : t('DEPARTMENT BULLETIN', 'نشرة القسم')}</span>
        <h2 dir="auto">{page.title}</h2><p className="page-summary" dir="auto">{page.summary}</p><p dir="auto">{page.body}</p></div>
      <div className="site-sections">{page.sections?.map((item, index) => <section key={`${item.title}:${index}`}>
        {page.layout === 'forum' && <span className="forum-avatar">{item.title[0]}</span>}<h3 dir="auto">{item.title}</h3><p dir="auto">{item.body}</p>
        {!!item.rows?.length && <ul>{item.rows.map(row => <li key={row} dir="auto">{page.layout === 'transit' && <span className="route-stop"/>}{row}</li>)}</ul>}
      </section>)}</div>
      {!!page.links?.length && <nav className="site-links" aria-label={t('Related pages and places', 'صفحات وأماكن مرتبطة')}>{page.links.filter(item => content.browserPages.some(p => p.id === item.pageId) || content.files.some(f => f.id === item.fileId) || content.mapPlaces.some(p => p.id === item.placeId)).map((item, index) => <button key={index} onClick={() => crossLink(item)}>
        {item.fileId ? <FileText size={18}/> : item.placeId ? <MapPin size={18}/> : <ArrowRight size={18}/>}<span dir="auto">{item.label}</span></button>)}</nav>}
    </article> : route.startsWith('error:') ? <section className="browser-library browser-error" role="status"><Globe2 size={40}/><h2>{t('Page unavailable', 'الصفحة مش متاحة')}</h2>
      <p>{t('There is no saved page at this address.', 'مفيش صفحة محفوظة بالعنوان ده.')}</p><bdi dir="ltr">{route.slice(6)}</bdi><button onClick={() => navigate('')}>{t('Start page', 'صفحة البداية')}</button></section>
      : route.startsWith('search:') ? <section className="browser-library"><h2>{t('Search results', 'نتائج البحث')}</h2><p dir="auto">{route.slice(7)}</p>
        {browserMatches(content.browserPages, route.slice(7)).map(item => link(item))}
        {!browserMatches(content.browserPages, route.slice(7)).length && <p className="browser-empty">{t('No saved pages match this search.', 'مفيش صفحات محفوظة مطابقة للبحث.')}</p>}</section>
        : <section className="browser-library browser-start"><div className="browser-hero"><Search size={28}/><h2>{t('Your familiar corners', 'صفحاتك القريبة')}</h2><p>{t('Places, plans and things to read.', 'أماكن وخطط وحاجات تقراها.')}</p></div>{content.browserPages.map(item => link(item))}</section>}
  </div>;
}

export default BrowserApp;
