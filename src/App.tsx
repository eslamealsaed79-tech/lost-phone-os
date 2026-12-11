import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { BatteryFull, Bluetooth, Calculator, Contact, HelpCircle, Lock, Mic, Moon, Pause, Plane, Play, Search, Sun, Volume2, Wifi, X, Zap } from 'lucide-react';
import type { AppId } from './content';
import { runtimeTransaction, startRuntimeClock, useDevice } from './core/device';
import { deviceCommands } from './core/runtime-commands';
import { deviceEvents } from './core/events';
import { normalizeSearch, searchableNotes } from './core/access';
import { mediaUrl, toggleAudio, useMediaState } from './core/media';
import CallScreen from './shell/CallScreen';
import StorageNotice from './shell/StorageNotice';
import AppIcon from './shell/AppIcon';
import FocusScope from './shell/FocusScope';
import GameMenu from './shell/GameMenu';
import SettingsApp from './shell/SettingsApp';
import SwitcherPreview from './shell/SwitcherPreview';
import { appLabel, relativeTime, tr } from './shell/ui';

const PrimaryApp=lazy(()=>import('./apps/PrimaryApps').then(m=>({default:m.PrimaryApp})));
const SecondaryApp=lazy(()=>import('./apps/SecondaryApps'));
const VoiceApp=lazy(()=>import('./apps/voice/Voice').then(m=>({default:m.VoiceApp})));
type Panel='none'|'control'|'notifications'|'switcher'|'search'|'help';

export default function App(){const sessionId=useDevice(s=>s.sessionId);return <PhoneShell key={sessionId}/>;}
function PhoneShell(){
  const s=useDevice(); const ar=s.settings.language==='ar';
  const[panel,setPanel]=useState<Panel>('none');
  const[notice,setNotice]=useState(()=>{try{return !localStorage.getItem('qamar-intro');}catch{return true;}});
  const[exited,setExited]=useState(()=>s.appState.settings?.experienceExited===true);const[page,setPage]=useState(0);const[folder,setFolder]=useState<string|null>(null);const[pass,setPass]=useState(false);const[pending,setPending]=useState<string|null>(null);
  const screenRef=useRef<HTMLElement>(null);const gesture=useRef<{x:number;y:number;t:number}|null>(null);
  const[panelOpener,setPanelOpener]=useState<HTMLElement|null>(null);
  const time=new Date(s.now).toLocaleTimeString(ar?'ar-EG':'en-GB',{hour:'2-digit',minute:'2-digit',timeZone:s.content.system.timezone});
  const date=new Date(s.now).toLocaleDateString(ar?'ar-EG':'en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:s.content.system.timezone});
  const close=()=>setPanel('none');
  const showPanel=(next:Exclude<Panel,'none'>,opener?:HTMLElement)=>{
    if(panel==='none')setPanelOpener(opener??(document.activeElement instanceof HTMLElement?document.activeElement:null));
    setPanel(next);
  };
  const open=(id:AppId)=>{s.openApp(id);close();setFolder(null);};
  const home=()=>{if(s.locked){setPass(true);return;}s.home();close();setFolder(null);};
  const back=()=>{
    if(panel!=='none'){close();return;}if(folder){setFolder(null);return;}if(s.locked){setPass(false);setPending(null);return;}
    if(!s.current)return;
    // Give the active app's own topmost back action priority over shell navigation.
    const active=screenRef.current?.querySelector<HTMLElement>(`.app-${s.current}`);
    // Explicit app actions describe the topmost route even when a nested app's
    // duplicate header is visually hidden (for example Messages inside Midan).
    const markedBack=[...(active?.querySelectorAll<HTMLButtonElement>('button[data-app-back]:not(:disabled)')??[])].sort((a,b)=>Number(b.dataset.appBack)-Number(a.dataset.appBack))[0];
    const localBack=markedBack??[...(active?.querySelectorAll<HTMLButtonElement>('.inline-back:not(:disabled)')??[])].find(button=>button.getClientRects().length>0);
    if(localBack){localBack.click();return;}
    const state=s.appState[s.current]??{};
    if(state.selected)s.setAppValue(s.current,'selected',null);
    else if(s.current==='settings'&&state.section)s.setAppValue('settings','section','');
    else if(s.current==='social'&&state.dm)s.setAppValue('social','dm',null);
    else s.home();
  };
  useEffect(()=>{if(notice||exited)return;return startRuntimeClock();},[notice,exited]);
  useEffect(()=>{document.documentElement.lang=s.settings.language;document.documentElement.dir=ar?'rtl':'ltr';document.documentElement.dataset.theme=s.settings.theme;},[ar,s.settings.language,s.settings.theme]);
  useEffect(()=>{const update=()=>document.documentElement.style.setProperty('--visual-height',`${window.visualViewport?.height??window.innerHeight}px`);update();window.visualViewport?.addEventListener('resize',update);return()=>window.visualViewport?.removeEventListener('resize',update);},[]);
  useEffect(()=>{if(!s.banner)return;const t=setTimeout(()=>useDevice.setState({banner:null}),5000);return()=>clearTimeout(t);},[s.banner]);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(e.defaultPrevented||e.isComposing)return;
      const editable=(e.target as HTMLElement).closest('input,textarea,select,[contenteditable="true"]');
      if(e.key==='Escape'&&!notice&&!s.call){e.preventDefault();back();return;}
      if(e.altKey&&e.key.toLowerCase()==='h'){e.preventDefault();showPanel('help');return;}
      if(editable||s.locked||s.call||notice)return;
      if(e.key==='Home'){e.preventDefault();home();}
      if(e.altKey&&e.key==='Tab'){e.preventDefault();showPanel('switcher');}
      if(e.altKey&&e.key.toLowerCase()==='c'){e.preventDefault();showPanel('control');}
      if(e.altKey&&e.key.toLowerCase()==='n'){e.preventDefault();showPanel('notifications');}
      if(!s.current&&panel==='none'&&!folder&&['ArrowRight','ArrowLeft'].includes(e.key))setPage(p=>Math.max(0,Math.min(s.content.homeScreen.pages.length-1,p+(e.key==='ArrowRight'?1:-1))));
    };window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
  });
  useEffect(()=>{
    if(!import.meta.env.DEV||new URLSearchParams(location.search).get('dev')!=='1')return;
    Object.assign(window,{__qamar:{commands:deviceCommands,events:deviceEvents,store:useDevice}});
    return()=>{delete(window as unknown as Record<string,unknown>).__qamar;};
  },[]);
  const start=(e:PointerEvent<HTMLElement>)=>{if(e.button!==0||(e.target as HTMLElement).closest('input,textarea,select'))return;(e.target as HTMLElement).closest<HTMLButtonElement>('button')?.focus({preventScroll:true});const r=e.currentTarget.getBoundingClientRect();gesture.current={x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()};};
  const end=(e:PointerEvent<HTMLElement>)=>{
    const g=gesture.current;gesture.current=null;if(!g||notice||s.call)return;
    const r=e.currentTarget.getBoundingClientRect(),dx=e.clientX-r.left-g.x,dy=e.clientY-r.top-g.y;
    if(Math.abs(dx)<35&&Math.abs(dy)<35)return;
    if(s.locked){if(dy<-45)setPass(true);return;}
    if(g.y<44&&dy>50){showPanel(g.x>r.width*.7?'control':'notifications');return;}
    if(g.y>r.height-32){if(Math.abs(dx)>55&&Math.abs(dy)<35){const i=s.recent.indexOf(s.current!);const next=s.recent[(i+(dx<0?1:-1)+s.recent.length)%s.recent.length];if(next)open(next);}else if(dy<-42){if(performance.now()-g.t>420)showPanel('switcher');else home();}return;}
    if(panel!=='none')return;
    if(g.x<12&&dx>65&&Math.abs(dy)<30){back();return;}
    if(!s.current&&!folder){if(Math.abs(dx)>65&&Math.abs(dy)<35)setPage(p=>Math.max(0,Math.min(s.content.homeScreen.pages.length-1,p+(dx<0?1:-1))));else if(dy>85&&g.y>90)showPanel('search');}
  };
  const notifyOpen=(id:string)=>{if(s.locked){setPending(id);setPass(true);close();}else{s.openNotification(id);close();}};
  const enter=()=>{try{localStorage.setItem('qamar-intro','1');}catch{/* optional preference */}s.setAppValue('settings','experienceExited',false);setNotice(false);setExited(false);};
  const unread=s.content.conversations.filter(c=>c.channel!=='midan').reduce((n,c)=>n+(c.unreadCount??0),0);
  const mailUnread=s.content.emails.filter(e=>e.unread&&e.folder==='inbox').length;
  const nextEvent=s.content.calendarEvents.filter(e=>e.status!=='cancelled'&&Date.parse(e.startsAt)>=Date.parse(s.now)).sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt))[0];
  const homeItems=s.content.homeScreen.pages.flatMap(p=>p.items).filter(i=>i.type!=='widget'&&!(i.type==='app'&&i.appId&&s.content.homeScreen.dock.includes(i.appId)));
  const homePages=[homeItems.filter(i=>i.type==='app').slice(0,8),[...homeItems.filter(i=>i.type==='app').slice(8),...homeItems.filter(i=>i.type==='folder')]];
  const pageItems=homePages[page]??[];
  const panelLabel=tr(ar,{control:'Control Center',notifications:'Notifications',switcher:'Open Apps',search:'Search',help:'Help',none:''}[panel],{control:'مركز التحكم',notifications:'الإشعارات',switcher:'التطبيقات المفتوحة',search:'بحث',help:'المساعدة',none:''}[panel]);
  return <div className="stage qamar-shell"><div className="device" data-theme={s.settings.theme} data-interface-orientation={s.appState.settings?.interfaceOrientation==='landscape'?'landscape':'portrait'}><StorageNotice/><div className="device-bezel"><div className="sensor" aria-hidden="true"><span/></div>
    <main ref={screenRef} dir={ar?'rtl':'ltr'} className={`screen ${s.current===null||s.locked?'wallpaper-active':''} ${s.settings.flashlight?'flashlight-on':''}`} style={{filter:`brightness(${s.settings.brightness})`}} onPointerDown={start} onPointerUp={end} onPointerCancel={()=>{gesture.current=null;}}>
      <div className="status-bar" inert={!!s.call||notice||exited||panel!=='none'}><button className="status-time" aria-label={tr(ar,'Notifications','الإشعارات')} onClick={e=>showPanel('notifications',e.currentTarget)}>{time}</button><button className="status-right" aria-label={tr(ar,'Control Center','مركز التحكم')} onClick={e=>showPanel('control',e.currentTarget)}>{s.settings.airplaneMode?<Plane size={15}/>:s.settings.wifi?<Wifi size={16}/>:<span className="signal">▂▄▆</span>}<BatteryFull size={22}/><span>{s.settings.virtualBattery}%</span></button></div>
      <div className="device-workspace" inert={s.locked||notice||exited||panel!=='none'||!!s.call||!!folder} aria-hidden={s.locked||notice||exited||panel!=='none'||!!s.call||!!folder}>
        <section className="home-screen" hidden={s.current!==null} style={{'--wallpaper-home':`url("${mediaUrl(s.settings.wallpaper)}")`} as React.CSSProperties}>
          <button className="calendar-widget" onClick={()=>open('calendar')} aria-label={tr(ar,'Open calendar','فتح التقويم')}><small>{new Date(s.now).toLocaleDateString(ar?'ar-EG':'en-GB',{weekday:'short',month:'short',timeZone:s.content.system.timezone})}</small><strong>{new Date(s.now).toLocaleDateString(ar?'ar-EG':'en-GB',{day:'numeric',timeZone:s.content.system.timezone})}</strong><span dir="auto">{nextEvent?.title??tr(ar,'Nothing planned','مفيش مواعيد')}</span>{nextEvent&&<time>{tr(ar,'Next: ','الموعد الجاي: ')}{new Date(nextEvent.startsAt).toLocaleString(ar?'ar-EG':'en-GB',{weekday:'short',hour:'2-digit',minute:'2-digit',timeZone:s.content.system.timezone})}</time>}</button>
          <div className="app-grid" key={page}>{pageItems.map((item,i)=>item.type==='app'&&item.appId?<button className="app-item" key={item.appId} aria-label={appLabel(item.appId)} onClick={()=>open(item.appId!)}><span className="badge-wrap"><AppIcon id={item.appId}/>{((item.appId==='messages'&&unread>0)||(item.appId==='mail'&&mailUnread>0))&&<b className="app-badge">{item.appId==='messages'?unread:mailUnread}</b>}</span><span className="app-label">{appLabel(item.appId)}</span></button>:item.type==='folder'?<button key={item.folderId??i} className="app-item" aria-label={s.content.homeScreen.folders?.find(f=>f.id===item.folderId)?.title[ar?'ar':'en']??'Utilities'} onClick={()=>setFolder(item.folderId!)}><span className="app-folder">{s.content.homeScreen.folders?.find(f=>f.id===item.folderId)?.appIds.slice(0,9).map(id=><AppIcon key={id} id={id} mini/>)}</span><span className="app-label">{s.content.homeScreen.folders?.find(f=>f.id===item.folderId)?.title[ar?'ar':'en']}</span></button>:null)}</div>
          <button className="home-search" onClick={e=>showPanel('search',e.currentTarget)}><Search size={13}/>{tr(ar,'Search','بحث')}</button><div className="page-dots">{s.content.homeScreen.pages.map((p,i)=><button key={p.id} aria-label={tr(ar,`Home page ${i+1}`,`الصفحة الرئيسية ${i+1}`)} aria-current={page===i?'page':undefined} className={page===i?'active':''} onClick={()=>setPage(i)}/>)}</div>
          <div className="dock">{s.content.homeScreen.dock.map(id=><button key={id} aria-label={appLabel(id)} className="dock-item" onClick={()=>open(id)}><span className="badge-wrap"><AppIcon id={id}/>{id==='messages'&&unread>0&&<b className="app-badge">{unread}</b>}</span></button>)}</div>
        </section>
        {s.recent.map(id=>{const state=s.appState[id]??{};const detail=!!state.selected||((id==='phone'||id==='contacts')&&!!state.contact)||(id==='social'&&!!state.dm)||(id==='settings'&&!!state.section);return <section key={id} hidden={s.current!==id} inert={s.current!==id} aria-hidden={s.current!==id} className={`app-view app-${id} ${detail?'has-detail':''}`} dir={ar?'rtl':'ltr'}><header className="app-header" hidden={detail}><h1>{appLabel(id)}</h1></header><div className="app-content"><Suspense fallback={<p role="status" className="empty-state">{tr(ar,'Opening…','جاري الفتح…')}</p>}>{id==='voice-memos'?<VoiceApp language={s.settings.language}/>:id==='settings'?<SettingsApp/>:['messages','photos','notes','files','calculator'].includes(id)?<PrimaryApp id={id}/>:<SecondaryApp id={id} language={s.settings.language}/>}</Suspense></div></section>;})}
      </div>
      {folder&&<FocusScope className="folder-scrim" label={tr(ar,'App folder','مجلد التطبيقات')} onClose={()=>setFolder(null)}><div className="folder-sheet"><h2>{s.content.homeScreen.folders?.find(f=>f.id===folder)?.title[ar?'ar':'en']}</h2><div className="app-grid">{s.content.homeScreen.folders?.find(f=>f.id===folder)?.appIds.map(id=><button key={id} className="app-item" aria-label={appLabel(id)} onClick={()=>open(id)}><AppIcon id={id}/><span>{appLabel(id)}</span></button>)}</div><button onClick={()=>setFolder(null)}>{tr(ar,'Close folder','إغلاق المجلد')}</button></div></FocusScope>}
      {s.locked&&<section className={`lock-screen ${pass?'keypad-visible':''}`} style={{'--wallpaper-lock':`url("${mediaUrl(s.content.appearance.lockScreenWallpaper??s.settings.wallpaper)}")`} as React.CSSProperties} aria-label={tr(ar,'Locked phone','الهاتف مقفول')}>{!pass?<><div className="lock-head"><Lock size={20}/></div><div className="lock-clock">{time}</div><div className="lock-date">{date}</div><div className="lock-notifications">{s.notifications.slice(0,3).map(n=><button key={n.id} className="lock-notification" onClick={()=>notifyOpen(n.id)}><AppIcon id={n.appId} mini/><span><b>{appLabel(n.appId)}</b><small dir="auto">{s.appState.settings?.notificationPreview==='always'?n.body:tr(ar,'Notification','إشعار جديد')}</small></span></button>)}</div><div className="lock-bottom"><p className="lock-hint">{tr(ar,'Swipe up to unlock','اسحب لفوق لفتح القفل')}</p><button className="unlock-swipe" aria-label={tr(ar,'Show passcode','إظهار لوحة الرمز')} onClick={()=>setPass(true)}><Lock size={18}/></button></div></>:<Passcode onCancel={()=>{setPass(false);setPending(null);}} onSuccess={()=>{setPass(false);if(pending){useDevice.getState().openNotification(pending);setPending(null);}close();}}/>}</section>}
      {panel!=='none'&&<FocusScope className={`overlay ${panel}-overlay`} label={panelLabel} onClose={close} returnFocus={panelOpener}>{panel==='help'?<GameMenu onClose={close} onExit={()=>setExited(true)}/>:<><header className="cc-head"><h2>{panelLabel}</h2><button aria-label={tr(ar,'Close','إغلاق')} onClick={close}><X size={22}/></button></header>{panel==='control'&&<ControlCenter open={open} onLock={()=>{s.lock();close();setPass(false);}}/>}{panel==='notifications'&&<Notifications open={notifyOpen}/>} {panel==='switcher'&&<div className="switcher-cards">{s.recent.map(id=><SwitcherCard key={id} id={id} open={()=>open(id)}/>)}{!s.recent.length&&<p className="empty-state">{tr(ar,'No recent apps','مفيش تطبيقات مفتوحة')}</p>}</div>}{panel==='search'&&<SearchPanel open={open}/>}</>}</FocusScope>}
      {!s.locked&&!notice&&!exited&&!s.call&&panel==='none'&&<div className="home-indicator" role="navigation" aria-label={tr(ar,'Phone navigation','التنقل في الهاتف')}><button aria-label={tr(ar,'Go home','الشاشة الرئيسية')} onClick={home}/><button className="switcher-hit" aria-label={tr(ar,'Open app switcher','التطبيقات المفتوحة')} onClick={e=>showPanel('switcher',e.currentTarget)}/></div>}
      {!notice&&!exited&&!s.call&&panel==='none'&&<div className="shell-edge-controls"><button className="hardware-lock" aria-label={tr(ar,'Lock device','قفل الجهاز')} onClick={()=>{s.lock();setPass(false);}}/><button className="help-handle" aria-label={tr(ar,'Help and game controls','المساعدة والتحكم')} onClick={e=>showPanel('help',e.currentTarget)}><HelpCircle size={15}/></button></div>}
      {s.banner&&!s.locked&&!notice&&!exited&&<button className="notification-banner" role="status" onClick={()=>notifyOpen(s.banner!.id)}><AppIcon id={s.banner.appId} mini/><span><b>{s.banner.title}</b><span dir="auto">{s.banner.body}</span></span></button>}
      {s.call&&<CallScreen/>}
      {(notice||exited)&&<FocusScope className="intro-scrim" label={tr(ar,'Fictional phone notice','تنبيه الهاتف الخيالي')}><div className="intro-card"><div className="intro-mark"><Moon size={28}/></div><span className="eyebrow">QAMAR OS</span><h1>{exited?tr(ar,'Phone closed.','الهاتف اتقفل.'):tr(ar,'A little everyday life.','تفاصيل حياة عادية.')}</h1><p>{tr(ar,'Explore Maya’s fictional phone. Messages, people and places are fictional. Everything stays in this local experience. No real contacts, accounts, microphone or camera are accessed.','استكشف هاتف مايا الخيالي. الرسائل والأشخاص والأماكن كلها من الخيال، وكل حاجة بتفضل جوه التجربة. مش بنستخدم جهات اتصالك أو حساباتك أو الميكروفون أو الكاميرا.')}</p><button className="primary-btn" onClick={enter}>{exited?tr(ar,'Return to phone','الرجوع للهاتف'):tr(ar,'Enter phone','فتح الهاتف')}</button>{!exited&&<><button className="quiet-btn" onClick={()=>s.setSetting('language',ar?'en':'ar')}>{ar?'English':'العربية'}</button><button className="quiet-btn" onClick={()=>{setNotice(false);setExited(true);}}>{tr(ar,'Leave','خروج')}</button></>}</div></FocusScope>}
    </main></div></div>{import.meta.env.DEV&&new URLSearchParams(location.search).get('dev')==='1'&&<DeveloperPanel/>}</div>;
}

function Passcode({onSuccess,onCancel}:{onSuccess:()=>void;onCancel:()=>void}){
  const[digits,setDigits]=useState('');const[error,setError]=useState(false);const s=useDevice();const ar=s.settings.language==='ar';const length=s.settings.fictionalPasscode?.length??4;
  const attempt=()=>{if(useDevice.getState().unlock(digits))onSuccess();else{setError(true);setDigits('');}};
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.isComposing)return;if(/^\d$/.test(e.key)&&digits.length<length){e.preventDefault();setDigits(digits+e.key);}else if(e.key==='Backspace'){e.preventDefault();setDigits(digits.slice(0,-1));}else if(e.key==='Enter'&&(e.target as HTMLElement).tagName!=='BUTTON'){e.preventDefault();attempt();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);});
  return <FocusScope className="passcode" label={tr(ar,'Enter passcode','إدخال رمز القفل')} onClose={onCancel}><Lock/><h2>{tr(ar,'Enter passcode','ادخل رمز القفل')}</h2><div className="pass-dots" role="status" aria-label={tr(ar,`${digits.length} of ${length} digits entered`,`${digits.length} من ${length} أرقام`)}>{Array.from({length},(_,i)=><i key={i} className={digits.length>i?'filled':''}/>)}</div><div className="num-grid" dir="ltr">{['1','2','3','4','5','6','7','8','9','⌫','0','✓'].map(d=><button key={d} aria-label={d==='✓'?tr(ar,'Unlock','فتح القفل'):d==='⌫'?tr(ar,'Delete digit','مسح رقم'):tr(ar,`Digit ${d}`,`رقم ${d}`)} onClick={()=>{if(d==='✓')attempt();else if(d==='⌫')setDigits(digits.slice(0,-1));else if(digits.length<length)setDigits(digits+d);}}>{d}</button>)}</div><p className="pass-error" role="alert">{error?tr(ar,'Incorrect passcode','الرمز مش صحيح'):' '}</p><button className="pass-cancel" onClick={onCancel}>{tr(ar,'Cancel','إلغاء')}</button></FocusScope>;
}
function SearchPanel({open}:{open:(id:AppId)=>void}){
  const[q,setQ]=useState('');const s=useDevice();const ar=s.settings.language==='ar';const query=normalizeSearch(q);
  const apps=s.content.apps.filter(a=>normalizeSearch(`${a.label.en} ${a.label.ar}`).includes(query));
  const notes=q?searchableNotes(s.content,q,{deviceLocked:s.locked,unlockedNoteIds:Array.isArray(s.appState.notes?.unlocked)?s.appState.notes.unlocked as string[]:[]}):[];
  return <><div className="search-head"><label className="search-input"><Search size={19}/><input autoFocus aria-label={tr(ar,'Search phone','بحث في الهاتف')} placeholder={tr(ar,'Apps, contacts, notes','تطبيقات، جهات اتصال، ملاحظات')} value={q} onChange={e=>setQ(e.target.value)}/></label></div><div className="search-results"><h3>{tr(ar,'Apps','التطبيقات')}</h3>{apps.map(a=><button key={a.id} aria-label={appLabel(a.id)} onClick={()=>open(a.id)}><AppIcon id={a.id} mini/><span>{appLabel(a.id)}</span></button>)}{q&&s.content.contacts.filter(c=>normalizeSearch(c.name+c.nameAr+c.phone).includes(query)).map(c=><button key={c.id} onClick={()=>{s.setAppValue('contacts','contact',c.id);open('contacts');}}><Contact size={21}/><span>{ar?c.nameAr:c.name}</span></button>)}{notes.map(n=><button key={n.id} onClick={()=>{s.setAppValue('notes','selected',n.id);open('notes');}}><AppIcon id="notes" mini/><span dir="auto">{n.title}</span></button>)}{q&&!apps.length&&!notes.length&&<p>{tr(ar,'No matching apps or notes.','مفيش تطبيقات أو ملاحظات مطابقة.')}</p>}</div></>;
}
function Notifications({open}:{open:(id:string)=>void}){
  const s=useDevice();const ar=s.settings.language==='ar';const[clear,setClear]=useState(false);
  return <><div className="notif-day"><span>{tr(ar,'Notification history','سجل الإشعارات')}</span><button aria-label={tr(ar,'Clear all','مسح الكل')} onClick={()=>setClear(true)} disabled={!s.notifications.length}>{tr(ar,'Clear all','مسح الكل')}</button></div>{clear&&<div className="notification-clear"><p>{tr(ar,'Clear notification history?','تمسح سجل الإشعارات؟')}</p><button onClick={()=>setClear(false)}>{tr(ar,'Cancel','إلغاء')}</button><button onClick={()=>{runtimeTransaction({kind:'CLEAR_NOTIFICATIONS',update(d){d.notifications=[];}});useDevice.setState({banner:null});setClear(false);}}>{tr(ar,'Clear','مسح')}</button></div>}{s.content.apps.filter(a=>s.notifications.some(n=>n.appId===a.id)).map(app=><section className="notification-group" key={app.id}><h3>{appLabel(app.id)}</h3>{s.notifications.filter(n=>n.appId===app.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(n=><div className="notification-with-dismiss" key={n.id}><button className={`notification-card ${n.read?'read':''}`} onClick={()=>open(n.id)}><AppIcon id={n.appId} mini/><span className="notif-copy"><b>{n.title}<small>{relativeTime(n.createdAt,s.now,ar)}</small></b><span dir="auto">{s.locked&&s.appState.settings?.notificationPreview!=='always'?tr(ar,'Notification','إشعار جديد'):n.body}</span></span>{!n.read&&<i className="unread-dot"/>}</button><button aria-label={tr(ar,`Dismiss ${n.title}`,`مسح ${n.title}`)} onClick={()=>s.dismissNotification(n.id)}><X size={18}/></button></div>)}</section>)}{!s.notifications.length&&<p className="empty-state">{tr(ar,'No notifications','مفيش إشعارات')}</p>}</>;
}
function SwitcherCard({id,open}:{id:AppId;open:()=>void}){const s=useDevice();const ar=s.settings.language==='ar';const start=useRef(0);return <div className="switcher-card" onPointerDown={e=>{start.current=e.clientY;}} onPointerUp={e=>{if(start.current-e.clientY>70)s.dismissApp(id);}}><div className="switcher-app-head"><AppIcon id={id} mini/><b>{appLabel(id)}</b><button aria-label={tr(ar,`Dismiss ${appLabel(id)}`,`إغلاق ${appLabel(id)}`)} onClick={()=>s.dismissApp(id)}><X size={18}/></button></div><button aria-label={tr(ar,`Open ${appLabel(id)}`,`فتح ${appLabel(id)}`)} className="switcher-preview" onClick={open}><SwitcherPreview id={id}/></button></div>;}
function ControlCenter({open,onLock}:{open:(id:AppId)=>void;onLock:()=>void}){
  const s=useDevice();const ar=s.settings.language==='ar';const media=useMediaState();const memo=s.content.voiceMemos.find(m=>m.id===media.sourceId)??s.content.voiceMemos[0];
  const controls=[['wifi','Wi-Fi','واي فاي',Wifi],['bluetooth','Bluetooth','بلوتوث',Bluetooth],['airplaneMode','Airplane mode','وضع الطيران',Plane],['rotationLock','Rotation lock','قفل الاتجاه',Lock]] as const;
  return <div className="control-center"><div className="cc-layout"><div className="cc-connectivity">{controls.map(([key,en,arabic,Icon])=><button key={key} aria-label={tr(ar,en,arabic)} aria-pressed={s.settings[key]} className={s.settings[key]?'on':''} onClick={()=>s.setSetting(key,!s.settings[key])}><Icon/><span>{tr(ar,en,arabic)}</span></button>)}</div><div className="cc-track"><Mic/><strong dir="auto">{media.title??memo?.title??tr(ar,'No media','مفيش ميديا')}</strong><small>{Math.floor(media.currentTime/60)}:{String(Math.floor(media.currentTime%60)).padStart(2,'0')} / {Math.floor((media.duration||memo?.durationSeconds||0)/60)}:{String(Math.round((media.duration||memo?.durationSeconds||0)%60)).padStart(2,'0')}</small>{memo?.src&&<button aria-label={tr(ar,media.status==='playing'?'Pause current media':'Play current media',media.status==='playing'?'إيقاف الميديا':'تشغيل الميديا')} onClick={()=>toggleAudio(media.sourceId??memo.id,memo.src!)}>{media.status==='playing'?<Pause/>:<Play/>}</button>}{media.status==='failed'&&<small role="alert">{tr(ar,'Playback failed. Tap play to retry.','التشغيل فشل. اضغط تشغيل للمحاولة.')}</small>}</div><button className={`cc-focus ${s.settings.doNotDisturb?'on':''}`} aria-label={tr(ar,'Do Not Disturb','عدم الإزعاج')} aria-pressed={s.settings.doNotDisturb} onClick={()=>s.setSetting('doNotDisturb',!s.settings.doNotDisturb)}><Moon/><span>{tr(ar,'Focus','تركيز')}</span><small>{s.settings.doNotDisturb?tr(ar,'On','شغال'):tr(ar,'Off','مقفول')}</small></button><button className={`cc-focus ${s.settings.flashlight?'on':''}`} aria-label={tr(ar,'Flashlight','الكشاف')} aria-pressed={s.settings.flashlight} onClick={()=>s.setSetting('flashlight',!s.settings.flashlight)}><Zap/><span>{tr(ar,'Flashlight','كشاف')}</span><small>{s.settings.flashlight?tr(ar,'On','شغال'):tr(ar,'Off','مقفول')}</small></button></div><div className="cc-sliders"><label><Sun/><input aria-label={tr(ar,'Brightness','الإضاءة')} type="range" min=".25" max="1" step=".01" value={s.settings.brightness} onChange={e=>s.setSetting('brightness',Number(e.target.value))}/><output>{Math.round(s.settings.brightness*100)}%</output></label><label><Volume2/><input aria-label={tr(ar,'Volume','الصوت')} type="range" min="0" max="1" step=".01" value={s.settings.volume} onChange={e=>s.setSetting('volume',Number(e.target.value))}/><output>{Math.round(s.settings.volume*100)}%</output></label></div><div className="cc-shortcuts"><button onClick={()=>s.setSetting('theme',s.settings.theme==='dark'?'light':'dark')}><Moon/>{tr(ar,s.settings.theme==='dark'?'Light mode':'Dark mode',s.settings.theme==='dark'?'المظهر الفاتح':'المظهر الداكن')}</button><button aria-label={tr(ar,'Lock device','قفل الجهاز')} onClick={onLock}><Lock/>{tr(ar,'Lock device','قفل الجهاز')}</button><button onClick={()=>open('calculator')}><Calculator/>{appLabel('calculator')}</button><button onClick={()=>open('voice-memos')}><Mic/>{appLabel('voice-memos')}</button></div></div>;
}
function DeveloperPanel(){return <div className="developer-panel"><b>Developer controls</b><button onClick={()=>{const s=useDevice.getState();const c=s.content.conversations[0];const contact=s.content.contacts.find(p=>c.participantIds.includes(p.id))!;const id=crypto.randomUUID();deviceCommands.deliverMessage({id,conversationId:c.id,senderId:contact.id,text:'أنا وصلت، مستنياكي عند القهوة.',createdAt:s.now,status:'delivered'},{id:'n:'+id,appId:'messages',title:contact.nameAr,body:'أنا وصلت، مستنياكي عند القهوة.',createdAt:s.now,conversationId:c.id});}}>Trigger message</button><button onClick={()=>deviceCommands.initiateIncomingCall(useDevice.getState().content.contacts[0].id)}>Incoming call</button><button onClick={()=>deviceCommands.updateVirtualTime(new Date(Date.parse(useDevice.getState().now)+3600000).toISOString())}>Advance clock</button></div>;}
