import { lazy, Suspense } from 'react';
import type { AppId } from '../content';
import './secondary.css';
const PhoneApp = lazy(() => import('./phone/Phone').then(m => ({ default: m.PhoneApp })));
const MailApp = lazy(() => import('./mail/Mail').then(m => ({ default: m.MailApp })));
const BrowserApp = lazy(() => import('./browser/Browser').then(m => ({ default: m.BrowserApp })));
const SocialApp = lazy(() => import('./social/Social'));
const MapsApp = lazy(() => import('./maps/Maps').then(m => ({ default: m.MapsApp })));
const VoiceApp = lazy(() => import('./voice/Voice').then(m => ({ default: m.VoiceApp })));
const CalendarApp = lazy(() => import('./calendar/Calendar').then(m => ({ default: m.CalendarApp })));
const ClockApp = lazy(() => import('./clock/Clock').then(m => ({ default: m.ClockApp })));
export function SecondaryApp({ id, language }: { id: AppId; language: 'en' | 'ar' }) {
  let view = null;
  if (id === 'phone' || id === 'contacts') view = <PhoneApp language={language} contactsOnly={id === 'contacts'}/>;
  if (id === 'mail') view = <MailApp language={language}/>;
  if (id === 'browser') view = <BrowserApp language={language}/>;
  if (id === 'social') view = <SocialApp language={language}/>;
  if (id === 'maps') view = <MapsApp language={language}/>;
  if (id === 'voice-memos') view = <VoiceApp language={language}/>;
  if (id === 'calendar') view = <CalendarApp language={language}/>;
  if (id === 'clock') view = <ClockApp language={language}/>;
  return <Suspense fallback={<p role="status">{language === 'ar' ? 'جاري الفتح…' : 'Opening…'}</p>}>{view}</Suspense>;
}
export default SecondaryApp;
