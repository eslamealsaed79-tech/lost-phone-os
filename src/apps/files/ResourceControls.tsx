import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { useDevice } from '../../core/device';

export function ResourceDialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const elements = () => [...(root.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input,textarea,select,a[href]') ?? [])];
    (elements()[0] ?? root.current)?.focus();
    return () => previous?.focus();
  }, []);
  return <div className="resource-dialog-backdrop" onPointerDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="resource-dialog" role="dialog" aria-modal="true" aria-label={title} ref={root} tabIndex={-1}
      onKeyDown={event => {
        if (event.key === 'Escape') { event.stopPropagation(); onClose(); }
        if (event.key !== 'Tab') return;
        const buttons = [...(root.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input,textarea,select,a[href]') ?? [])];
        if (!buttons.length) { event.preventDefault(); return; }
        if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons.at(-1)?.focus(); }
        else if (!event.shiftKey && document.activeElement === buttons.at(-1)) { event.preventDefault(); buttons[0]?.focus(); }
      }}><h3>{title}</h3>{children}</div>
  </div>;
}

export function ResourceUnlock({ kind, onUnlock, onCancel }: { kind: 'note' | 'file'; onUnlock: (code: string) => boolean; onCancel: () => void }) {
  const ar = useDevice(state => state.settings.language === 'ar');
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const t = (en: string, arabic: string) => ar ? arabic : en;
  const submit = () => {
    const success = onUnlock(code);
    setCode('');
    setError(!success);
  };
  return <div className="unlock-form resource-unlock">
    <Lock aria-hidden="true" />
    <h2>{kind === 'note' ? t('Locked note', 'ملاحظة مقفولة') : t('Locked file', 'ملف مقفول')}</h2>
    <p>{t('Enter the code for this item.', 'اكتب رمز القفل الخاص بالعنصر ده.')}</p>
    <input autoFocus aria-label={kind === 'note' ? t('Note passcode', 'رمز قفل الملاحظة') : t('File passcode', 'رمز قفل الملف')}
      autoComplete="off" type="password" inputMode="numeric" value={code} maxLength={32}
      onChange={event => setCode(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) submit(); }} />
    <button disabled={!code} onClick={submit}>{kind === 'note' ? t('Unlock note', 'فتح الملاحظة') : t('Unlock file', 'فتح الملف')}</button>
    <button onClick={onCancel}>{t('Cancel', 'إلغاء')}</button>
    <p role="alert">{error ? t('Incorrect passcode or this item cannot be unlocked.', 'الرمز مش صح أو العنصر ده مش متاح للفتح.') : ''}</p>
  </div>;
}
