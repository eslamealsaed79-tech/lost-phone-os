import { useState } from 'react';
import { Copy, History } from 'lucide-react';
import { useDevice } from '../../core/device';
import { useAppState } from '../../core/hooks';
import { calculateBounded, calculatorInput } from './model';
import './calculator.css';

/** Percent is unary division by 100; e.g. 50% × 80 = 40. */
export function Calculator() {
  const ar = useDevice(state => state.settings.language === 'ar');
  const [value, setValue] = useAppState('calculator', 'value', '0');
  const [history, setHistory] = useAppState<string[]>('calculator', 'history', []);
  const [result, setResult] = useAppState<string | null>('calculator', 'lastResult', null);
  const [showHistory, setShowHistory] = useState(false);
  const [status, setStatus] = useState('');
  const t = (en: string, arabic: string) => ar ? arabic : en;
  const press = (key: string) => {
    setStatus('');
    if (key === '=') {
      const answer = calculateBounded(value);
      setHistory([`${value} = ${answer}`, ...history].slice(0, 30));
      setValue(answer);
      setResult(answer === 'Error' ? null : answer);
      if (answer === 'Error') setStatus(t('This expression cannot be calculated.', 'العملية دي مش ممكن تتحسب.'));
      return;
    }
    setValue(calculatorInput(value, key)); setResult(null);
  };
  const copy = async () => {
    if (!result || result !== value || !Number.isFinite(Number(result))) return;
    try { await navigator.clipboard.writeText(result); setStatus(t('Result copied', 'النتيجة اتنسخت')); }
    catch { setStatus(t('Copy is unavailable in this browser.', 'النسخ مش متاح في المتصفح ده.')); }
  };
  return <div className="calculator-view qamar-calculator" dir="ltr" tabIndex={0} aria-label={t('Calculator keypad', 'لوحة الحاسبة')}
    onKeyDown={event => {
      if (event.nativeEvent.isComposing) return;
      if (event.key === 'Tab' || event.key === 'Escape') return;
      if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) return;
      const key = event.key === 'Enter' || event.key === '=' ? '=' : event.key === 'Backspace' ? '⌫' : event.key === 'Delete' ? 'C' : event.key;
      if (/^[\d.+*/%()-]$/.test(key) || ['=', '⌫', 'C'].includes(key)) { event.preventDefault(); press(key); }
    }}>
    <div className="calc-toolbar"><button className="history-toggle" onClick={() => setShowHistory(previous => !previous)} aria-expanded={showHistory}><History size={18} />{showHistory ? t('Keypad', 'لوحة الأرقام') : t('History', 'السجل')}</button>
      <button aria-label={t('Copy result', 'نسخ النتيجة')} disabled={!result || result !== value} onClick={() => void copy()}><Copy size={18} /></button></div>
    {showHistory ? <div className="calc-history"><p>{t('Percent divides the preceding value by 100.', 'علامة النسبة بتقسم القيمة اللي قبلها على ١٠٠.')}</p>
      {!history.length && <p>{t('No calculations yet', 'لسه مفيش عمليات حسابية')}</p>}
      {history.map((line, index) => <button key={`${line}:${index}`} onClick={() => {
        const answer = line.split(' = ').at(-1) ?? '0'; setValue(answer); setResult(answer !== 'Error' && Number.isFinite(Number(answer)) ? answer : null); setShowHistory(false);
      }}>{line}</button>)}
      <button disabled={!history.length} onClick={() => setHistory([])}>{t('Clear history', 'مسح السجل')}</button></div> : <>
      <div className="calc-display"><small>{history[0] ?? ''}</small><b aria-live="polite">{value === 'Error' ? t('Error', 'خطأ') : value}</b></div>
      <div className="calc-keys">{['C', '⌫', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '±', '0', '.', '='].map(key => <button key={key}
        className={`${/[÷×−+=]/.test(key) ? 'operator' : ''} ${['C', '⌫', '%', '±'].includes(key) ? 'utility' : ''}`}
        aria-label={key === '⌫' ? t('Backspace', 'مسح آخر رقم') : key === '±' ? t('Change sign', 'تغيير الإشارة') : key === 'C' ? t('Clear', 'مسح') : key}
        onClick={() => press(key)}>{key}</button>)}</div>
    </>}
    <p className="calc-status" role="status" dir={ar ? 'rtl' : 'ltr'}>{status}</p>
  </div>;
}
