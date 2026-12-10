import { Bluetooth, ChevronRight, Clock3, Globe2, Image, Info, Lock, Moon, Plane, Sun, Volume2, Wifi } from 'lucide-react';
import { useDevice } from '../core/device';
import { useAppState } from '../core/hooks';
import { mediaUrl } from '../core/media';
import { tr } from './ui';

export default function SettingsApp() {
  const s = useDevice(); const ar = s.settings.language === 'ar';
  const [section, setSection] = useAppState('settings','section','');
  const switches = [['wifi','Wi-Fi','واي فاي',Wifi],['bluetooth','Bluetooth','بلوتوث',Bluetooth],['airplaneMode','Airplane mode','وضع الطيران',Plane],['doNotDisturb','Do Not Disturb','عدم الإزعاج',Moon],['rotationLock','Rotation lock','قفل الاتجاه',Lock]] as const;
  const bytes = new Blob([JSON.stringify(s.content), JSON.stringify(s.appState)]).size;
  return <div className="settings-view qamar-settings">
    {section && <button className="inline-back" onClick={()=>setSection('')}>‹ {tr(ar,'Settings','الإعدادات')}</button>}
    {!section ? <>
      <div className="profile-card"><span className="profile-avatar">{s.content.owner.avatar?<img src={mediaUrl(s.content.owner.avatar)} alt=""/>:s.content.owner.initials}</span><span><b>{ar?s.content.owner.displayNameAr:s.content.owner.displayName}</b><small dir="ltr">{s.content.owner.email}</small></span></div>
      <p className="settings-label">{tr(ar,'DISPLAY & SOUND','الشاشة والصوت')}</p>
      <div className="settings-section">
        <button onClick={()=>setSection('appearance')}><Moon/><span>{tr(ar,'Appearance','المظهر')}</span><small>{tr(ar,s.settings.theme==='dark'?'Dark':'Light',s.settings.theme==='dark'?'داكن':'فاتح')}</small><ChevronRight/></button>
        <button onClick={()=>setSection('wallpaper')}><Image/><span>{tr(ar,'Wallpaper','خلفية الشاشة')}</span><ChevronRight/></button>
        <label className="setting-slider"><Sun/>{tr(ar,'Brightness','الإضاءة')}<input aria-label={tr(ar,'Display brightness','إضاءة الشاشة')} type="range" min=".25" max="1" step=".01" value={s.settings.brightness} onChange={e=>s.setSetting('brightness',Number(e.target.value))}/></label>
        <label className="setting-slider"><Volume2/>{tr(ar,'Sound','الصوت')}<input aria-label={tr(ar,'Sound volume','مستوى الصوت')} type="range" min="0" max="1" step=".01" value={s.settings.volume} onChange={e=>s.setSetting('volume',Number(e.target.value))}/></label>
      </div>
      <p className="settings-label">{tr(ar,'CONNECTIONS & FOCUS','الاتصالات والتركيز')}</p>
      <div className="settings-section">{switches.map(([key,en,arabic,Icon])=><button key={key} role="switch" aria-checked={s.settings[key]} onClick={()=>s.setSetting(key,!s.settings[key])}><Icon/><span>{tr(ar,en,arabic)}</span><i className={`toggle ${s.settings[key]?'on':''}`}/></button>)}</div>
      <p className="settings-label">{tr(ar,'GENERAL','عام')}</p>
      <div className="settings-section">
        <button onClick={()=>setSection('language')}><Globe2/><span>{tr(ar,'Language & Region','اللغة والمنطقة')}</span><small>{ar?'العربية':'English'}</small><ChevronRight/></button>
        <button onClick={()=>setSection('notifications')}><Lock/><span>{tr(ar,'Notification previews','معاينة الإشعارات')}</span><ChevronRight/></button>
        <button onClick={()=>setSection('time')}><Clock3/><span>{tr(ar,'Date & time','التاريخ والوقت')}</span><ChevronRight/></button>
        <button onClick={()=>setSection('about')}><Info/><span>{tr(ar,'About Qamar','عن قمر')}</span><small>1.5</small><ChevronRight/></button>
      </div>
    </> : section==='appearance' ? <><h2>{tr(ar,'Appearance','المظهر')}</h2><div className="appearance-options">{(['light','dark'] as const).map(mode=><button key={mode} aria-pressed={s.settings.theme===mode} onClick={()=>s.setSetting('theme',mode)}><span className={`theme-swatch ${mode}`}><i/><i/><i/></span>{tr(ar,mode==='dark'?'Dark':'Light',mode==='dark'?'داكن':'فاتح')}</button>)}</div></>
      : section==='wallpaper' ? <><h2>{tr(ar,'Choose wallpaper','اختيار خلفية')}</h2><div className="wallpaper-options">{s.content.photos.filter(p=>!p.deleted).slice(0,12).map(p=><button key={p.id} aria-label={tr(ar,`Set wallpaper ${p.id}`,`اختيار الخلفية ${p.id}`)} aria-pressed={s.settings.wallpaper===p.src} onClick={()=>s.setSetting('wallpaper',p.src)}><img src={mediaUrl(p.src)} alt={p.alt}/></button>)}</div></>
        : section==='language' ? <><h2>{tr(ar,'Language & Region','اللغة والمنطقة')}</h2><div className="settings-section">{(['en','ar'] as const).map(language=><button key={language} aria-pressed={s.settings.language===language} onClick={()=>s.setSetting('language',language)}><span>{language==='ar'?'العربية':'English'}</span><b>{language===s.settings.language?'✓':''}</b></button>)}</div><p>{tr(ar,'Region: Egypt · Calendar: Gregorian','المنطقة: مصر · التقويم: ميلادي')}</p></>
          : section==='notifications' ? <><h2>{tr(ar,'Notification previews','معاينة الإشعارات')}</h2><div className="settings-section">{[['always','Always','دايمًا'],['unlocked','When unlocked','بعد فتح القفل'],['never','Never','بدون معاينة']].map(([value,en,arabic])=><button key={value} aria-pressed={(s.appState.settings?.notificationPreview??'unlocked')===value} onClick={()=>s.setAppValue('settings','notificationPreview',value)}><span>{tr(ar,en,arabic)}</span><b>{(s.appState.settings?.notificationPreview??'unlocked')===value?'✓':''}</b></button>)}</div></>
            : section==='time' ? <><h2>{tr(ar,'Date & time','التاريخ والوقت')}</h2><div className="settings-section"><p>{new Date(s.now).toLocaleString(ar?'ar-EG':'en-GB',{dateStyle:'full',timeStyle:'short',timeZone:s.content.system.timezone})}</p><p dir="ltr">{s.content.system.timezone}</p><p>{tr(ar,'Set automatically by the device.','الوقت بيتحدد تلقائيًا من الجهاز.')}</p></div></>
              : <><h2>{tr(ar,'About Qamar','عن قمر')}</h2><div className="settings-section"><p>Qamar OS 1.5</p><p>{ar?s.content.owner.displayNameAr:s.content.owner.displayName}</p><p>{s.content.contacts.length} {tr(ar,'contacts','جهة اتصال')} · {s.content.photos.length} {tr(ar,'media items','صورة وفيديو')}</p><p>{tr(ar,'Local save size','حجم الحفظ المحلي')}: {(bytes/1024).toFixed(1)} KB</p></div></>}
  </div>;
}
