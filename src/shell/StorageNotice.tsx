import { recoverSave, retryPersistence, useDevice } from '../core/device';

export function downloadJson(raw: string, filename: string) {
  const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function StorageNotice() {
  const status = useDevice(s => s.storageStatus);
  const error = useDevice(s => s.storageError);
  const raw = useDevice(s => s.recoveryRaw);
  const ar = useDevice(s => s.settings.language === 'ar');
  if (status === 'saved') return null;
  return <aside className="storage-notice" role="alert">
    <strong>{status === 'recovery' ? (ar ? 'الحفظ محتاج مراجعة' : 'Save recovery needed') : status === 'conflict' ? (ar ? 'الحفظ مفتوح في تبويب تاني' : 'Save open in another tab') : (ar ? 'التغييرات محفوظة في الجلسة دي بس' : 'Changes are available in this session only')}</strong>
    <p>{ar ? (status === 'conflict' ? 'اقفل التبويب التاني وحدّث الصفحة عشان تكمل.' : 'تقدر تحتفظ بنسخة قبل ما تبدأ من جديد.') : error}</p>
    {status === 'session-only' && <button onClick={() => retryPersistence()}>{ar ? 'إعادة محاولة الحفظ' : 'Retry saving'}</button>}
    {status === 'recovery' && <>
      {raw && <button onClick={() => downloadJson(raw, 'qamar-recovery.json')}>{ar ? 'تنزيل نسخة الحفظ' : 'Download original save'}</button>}
      <button onClick={() => recoverSave('reset')}>{ar ? 'بدء التجربة مع الاحتفاظ بالنسخة القديمة' : 'Start demo and keep recovery copy'}</button>
    </>}
    {status === 'conflict' && <button onClick={() => location.reload()}>{ar ? 'تحديث الصفحة' : 'Reload saved state'}</button>}
  </aside>;
}
