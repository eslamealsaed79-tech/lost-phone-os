import { Download } from 'lucide-react';
import { isAppleMobile, requestInstall, useInstallStatus } from './pwa-install';
import { tr } from './ui';
import './pwa-install.css';

export default function PwaInstall({ ar }: { ar: boolean }) {
  const state = useInstallStatus();
  return <section className="pwa-install" aria-label={tr(ar, 'Install Qamar', 'تثبيت قمر')}>
    <h3>{tr(ar, 'Qamar on your Home Screen', 'قمر على شاشتك الرئيسية')}</h3>
    {state.installed ? <p role="status">{tr(ar, 'Qamar is running as an installed app.', 'قمر شغّال كتطبيق مثبّت.')}</p> : <>
      {state.available && <button onClick={() => void requestInstall()}><Download aria-hidden="true"/>{tr(ar, 'Install Qamar', 'تثبيت قمر')}</button>}
      {!state.available && state.outcome !== 'pending' && <p>{isAppleMobile()
        ? tr(ar, 'On iPhone or iPad, open this page in Safari, choose Share, then Add to Home Screen. Turn on Open as Web App if offered, and tap Add.', 'على آيفون أو آيباد، افتح الصفحة دي في سفاري، اختار مشاركة وبعدها إضافة إلى الشاشة الرئيسية. فعّل «فتح كتطبيق ويب» لو ظهر، واضغط إضافة.')
        : tr(ar, 'Use Install app or Add to Home Screen in your browser menu if offered. You can keep playing in this browser too.', 'اختار تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية من قائمة المتصفح لو متاح. تقدر تكمّل اللعب في المتصفح كمان.')}</p>}
      {state.outcome !== 'idle' && <p role="status">{state.outcome === 'pending'
        ? tr(ar, 'Complete the installation prompt in your browser.', 'كمّل طلب التثبيت في المتصفح.')
        : state.outcome === 'accepted'
          ? tr(ar, 'Installation requested. Open Qamar from your Home Screen when it appears.', 'تم طلب التثبيت. افتح قمر من الشاشة الرئيسية لما يظهر.')
          : state.outcome === 'dismissed'
            ? tr(ar, 'Installation dismissed. You can use your browser menu to install later.', 'تم إلغاء التثبيت. تقدر تثبّته بعدين من قائمة المتصفح.')
            : tr(ar, 'The browser could not open installation. Try its Install app or Add to Home Screen menu.', 'المتصفح مقدرش يفتح التثبيت. جرّب تثبيت التطبيق أو إضافة للشاشة الرئيسية من قائمته.')}</p>}
      <p>{tr(ar, 'Export your save before installing. If your device opens a separate save, import the backup from Phone controls & Help.', 'نزّل نسخة من الحفظ قبل التثبيت. لو جهازك فتح حفظ منفصل، استورد النسخة من التحكم والمساعدة.')}</p>
    </>}
    <p>{tr(ar, 'For offline play, keep Qamar open online until Offline & updates reports Ready for offline use.', 'للعب بدون إنترنت، سيب قمر مفتوح وإنت متصل لحد ما الأوفلاين والتحديثات يعرض جاهز للاستخدام بدون إنترنت.')}</p>
  </section>;
}
