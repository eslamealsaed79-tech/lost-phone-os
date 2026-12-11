import { useDevice } from '../../core/device';
import { messageTextParts, openInternalBrowserPage } from './internal-links';

export function InternalMessageText({ text }: { text: string }) {
  const pages = useDevice(state => state.content.browserPages);
  const ar = useDevice(state => state.settings.language === 'ar');
  return <>{messageTextParts(text, pages).map((part, index) => part.pageId
    ? <button className="message-internal-url" key={index} aria-label={ar ? `افتح في المتصفح المحلي: ${part.text}` : `Open local page ${part.text}`} onClick={() => openInternalBrowserPage(part.pageId!)}><bdi>{part.text}</bdi></button>
    : part.text)}</>;
}
