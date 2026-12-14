import { useState } from 'react';
import { Download, Expand, HelpCircle, LogOut, RotateCcw, Upload, X } from 'lucide-react';
import { exportSave, importSave, runtimeTransaction, useDevice } from '../core/device';
import { stopAudio } from '../core/media';
import { downloadJson } from './StorageNotice';
import { tr } from './ui';
import { applyOfflineUpdate, retryOffline, useOfflineStatus } from '../core/offline';
import { enterFullscreen, useFullscreen } from './display';
import PwaInstall from './PwaInstall';

export default function GameMenu({ onClose, onExit }: { onClose: () => void; onExit: () => void }) {
  const s = useDevice(); const ar = s.settings.language==='ar';
  const [confirm,setConfirm] = useState<'reset'|'import'|'exit'|null>(null); const [raw,setRaw]=useState(''); const [result,setResult]=useState('');
  const [immersive,setImmersive] = useState('');
  const fullscreen=useFullscreen();
  const confirmAction = () => {
    if (confirm==='reset') { s.reset(); onClose(); }
    if (confirm==='import') { if (importSave(raw)) { setResult(tr(ar,'Save restored.','تمت استعادة الحفظ.')); setConfirm(null); } else setResult(tr(ar,'This save is invalid or incompatible. Your current save was preserved.','الملف مش صالح أو مش متوافق. الحفظ الحالي زي ما هو.')); }
    if (confirm==='exit') {
      if (s.call) s.endCall('interrupted');
      runtimeTransaction({kind:'EXIT_SESSION',update(d){d.jobs=[];d.epoch+=1;d.sessionId=crypto.randomUUID();d.appState.settings={...d.appState.settings,experienceExited:true};if(d.appState.notes)d.appState.notes.unlocked=[];if(d.appState.files)d.appState.files.unlocked=[];}});
      stopAudio(); onClose(); onExit();
    }
  };
  return <div className="game-menu">
    <header><HelpCircle/><h2>{tr(ar,'Phone controls & Help','التحكم والمساعدة')}</h2><button aria-label={tr(ar,'Close','إغلاق')} onClick={onClose}><X/></button></header>
    {confirm ? <section className="game-confirm"><h3>{confirm==='reset'?tr(ar,'Reset this phone?','نبدأ الهاتف من جديد؟'):confirm==='exit'?tr(ar,'Leave the phone?','تخرج من الهاتف؟'):tr(ar,'Restore this save?','تستعيد الحفظ ده؟')}</h3><p>{confirm==='reset'?tr(ar,'This removes your Qamar edits, messages and progress. Export a backup first if you want to keep them. Other browser data stays intact.','ده هيمسح تعديلاتك ورسائلك في قمر. نزّل نسخة الأول لو محتاج تحتفظ بيهم. بيانات المتصفح التانية مش هتتغير.'):confirm==='exit'?tr(ar,'Your local changes stay saved. Active calls and pending demo actions stop.','تعديلاتك المحلية هتفضل محفوظة. المكالمات والإجراءات المنتظرة هتتوقف.'):tr(ar,'This replaces the current phone with a validated local save. Save files may contain spoilers.','ده هيستبدل الهاتف الحالي بنسخة حفظ محلية بعد مراجعتها. ملفات الحفظ ممكن تكشف محتوى التجربة.')}</p><div><button onClick={()=>setConfirm(null)}>{tr(ar,'Cancel','إلغاء')}</button><button className="danger-action" onClick={confirmAction}>{tr(ar,'Confirm','تأكيد')}</button></div></section> : <>
      <p className="game-help">{tr(ar,'Qamar is a fictional phone. People, messages and calls are simulated locally. No real contacts, accounts, microphone, camera or location are accessed. Never enter real passwords.','قمر هاتف خيالي. الأشخاص والرسائل والمكالمات كلها محاكاة محلية. مش بنستخدم جهات اتصالك أو حساباتك أو الميكروفون أو الكاميرا أو موقعك الحقيقي. متدخلش كلمات سر حقيقية.')}</p>
      <div className="game-actions">
        <button onClick={()=>downloadJson(exportSave(),'qamar-save.json')}><Download/>{tr(ar,'Export save (contains spoilers)','تنزيل الحفظ (ممكن يكشف المحتوى)')}</button>
        <label className="game-import"><Upload/>{tr(ar,'Import local save','استيراد حفظ محلي')}<input aria-label={tr(ar,'Import save file','اختيار ملف حفظ')} type="file" accept=".json,application/json" onChange={async e=>{const file=e.target.files?.[0];if(file){if(file.size>3_500_000){setResult(tr(ar,'Save file is too large.','ملف الحفظ كبير جدًا.'));return;}setRaw(await file.text());setConfirm('import');}}}/></label>
        <button aria-pressed={fullscreen} onClick={async()=>{if(document.fullscreenElement){try{await document.exitFullscreen();setImmersive('');}catch{setImmersive(tr(ar,'Use your browser’s fullscreen exit control.','استخدم زر الخروج من ملء الشاشة في المتصفح.'));}return;}const result=await enterFullscreen();setImmersive(result==='entered'?'':result==='unsupported'?tr(ar,'Fullscreen is unavailable here. Add Qamar to your Home Screen for an immersive launch.','ملء الشاشة مش متاح هنا. أضف قمر للشاشة الرئيسية لفتحه كتطبيق.'):tr(ar,'Fullscreen was declined by the browser. Qamar fits the available screen; you can try again.','المتصفح رفض ملء الشاشة. قمر مناسب للمساحة المتاحة وممكن تحاول تاني.'));}}><Expand/>{tr(ar,'Toggle immersive mode','تبديل ملء الشاشة')}</button>
        <button disabled={s.settings.rotationLock} onClick={()=>{if(!s.settings.rotationLock)s.setAppValue('settings','interfaceOrientation',s.appState.settings?.interfaceOrientation==='landscape'?'portrait':'landscape');}}><RotateCcw/>{s.settings.rotationLock?tr(ar,'Rotate interface · unlock rotation first','تدوير الواجهة · افتح قفل الاتجاه الأول'):tr(ar,`Rotate interface · ${s.appState.settings?.interfaceOrientation==='landscape'?'landscape':'portrait'}`,`تدوير الواجهة · ${s.appState.settings?.interfaceOrientation==='landscape'?'أفقي':'رأسي'}`)}</button>
        <button onClick={()=>setConfirm('reset')}><RotateCcw/>{tr(ar,'Reset demo phone','إعادة ضبط الهاتف')}</button>
        <button onClick={()=>setConfirm('exit')}><LogOut/>{tr(ar,'Exit phone','الخروج من الهاتف')}</button>
      </div>
      <PwaInstall ar={ar}/>
      <p className="game-help">{tr(ar,'Your device controls its system bars, keyboard and rotation. In fullscreen, Qamar’s clock, battery and connection indicators describe the fictional phone. Swipe inward above the system gesture area, or use Qamar’s Home and recent-app buttons.','جهازك بيتحكم في أشرطة النظام ولوحة المفاتيح والاتجاه. في ملء الشاشة، ساعة قمر والبطارية والاتصال بيخصوا الهاتف الخيالي. اسحب لجوه من فوق منطقة حركات النظام، أو استخدم زراير الرئيسية والتطبيقات المفتوحة في قمر.')}</p>
      <section className="game-help-details"><h3>{tr(ar,'Gestures & keyboard','الحركات ولوحة المفاتيح')}</h3><p>{tr(ar,'Home: swipe up from the bottom or press Home. Recent apps: swipe up and hold or use the dots beside the home bar. Notifications: top left / Alt+N. Control Center: top right / Alt+C. Help: Alt+H. Escape closes the topmost view.','للرئيسية: اسحب لفوق من آخر الشاشة أو اضغط Home. التطبيقات المفتوحة: اسحب لفوق واستنى أو اضغط النقط جنب الشريط. الإشعارات: فوق شمال أو Alt+N. مركز التحكم: فوق يمين أو Alt+C. المساعدة: Alt+H. Escape يقفل آخر شاشة مفتوحة.')}</p><h3>{tr(ar,'Time & local storage','الوقت والحفظ المحلي')}</h3><p>{tr(ar,'Time advances while this page is open, including background tabs. It pauses after closing. Alarms do not run when the website is closed. Browser storage may be evicted; export important changes.','الوقت بيتحرك طول ما الصفحة مفتوحة، حتى في الخلفية. بيقف بعد إغلاقها. المنبهات مش بتشتغل والموقع مقفول. المتصفح ممكن يمسح التخزين؛ نزّل نسخة من التعديلات المهمة.')}</p><p>{tr(ar,'Save status','حالة الحفظ')}: {s.storageStatus==='saved'?tr(ar,'Saved locally','محفوظ محليًا'):s.storageError}</p>{s.journalPruned>0&&<p>{tr(ar,`The oldest ${s.journalPruned} demo journal actions were pruned; this export contains the latest 2,000.`,`أقدم ${s.journalPruned} إجراء في السجل اتمسحوا؛ النسخة فيها آخر ٢٠٠٠ إجراء.`)}</p>}<OfflineSummary/></section>
    </>}
    {(result||immersive)&&<p role="status">{result||immersive}</p>}
  </div>;
}
function OfflineSummary(){
  const ar=useDevice(s=>s.settings.language==='ar');const state=useOfflineStatus();
  const descriptions={ready:tr(ar,'Ready for offline use','جاهز للاستخدام بدون إنترنت'),loading:tr(ar,'Preparing offline files…','جاري تجهيز الملفات…'),'not-started':tr(ar,'Offline preparation has not started','تجهيز الأوفلاين لسه مابدأش'),unsupported:tr(ar,'Offline installation is unavailable here','النسخة بدون إنترنت مش متاحة هنا'),error:tr(ar,'Offline preparation failed','تجهيز الأوفلاين فشل')};
  return <div className="offline-summary"><h3>{tr(ar,'Offline & updates','الأوفلاين والتحديثات')}</h3><p role="status">{descriptions[state.status]}{state.total>0?` · ${state.completed}/${state.total}`:''}</p>{state.status==='loading'&&state.total>0&&<progress value={state.completed} max={state.total}/>} {state.error&&<p>{state.error}</p>}<button onClick={()=>retryOffline()}>{tr(ar,'Check / retry preparation','فحص / إعادة التجهيز')}</button>{state.updateAvailable&&<button onClick={()=>applyOfflineUpdate()}>{tr(ar,'Save & apply update','حفظ وتطبيق التحديث')}</button>}</div>;
}
