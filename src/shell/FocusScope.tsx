import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
export default function FocusScope({ children, className, label, onClose, returnFocus }: { children: ReactNode; className: string; label: string; onClose?: () => void; returnFocus?: HTMLElement | null }) {
  const ref = useRef<HTMLDivElement>(null);
  // Capture before the modal commit makes its opener inert and WebKit clears activeElement.
  const [previous] = useState(() => returnFocus ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null));
  const closeRef=useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const node = ref.current;
    const controls = () => Array.from(node?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),textarea,select,a[href],[tabindex="0"]') ?? []).filter(e => !e.hidden && e.getClientRects().length > 0);
    controls()[0]?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && closeRef.current) { event.preventDefault(); event.stopPropagation(); closeRef.current(); }
      if (event.key !== 'Tab') return;
      const elements = controls();
      if (event.shiftKey && document.activeElement === elements[0]) { event.preventDefault(); elements.at(-1)?.focus(); }
      else if (!event.shiftKey && document.activeElement === elements.at(-1)) { event.preventDefault(); elements[0]?.focus(); }
    };
    node?.addEventListener('keydown', key);
    return () => {
      node?.removeEventListener('keydown', key);
      const target = previous;
      if (target?.isConnected && !target.closest('[inert],[hidden],[aria-hidden="true"]') && target.getClientRects().length) target.focus({ preventScroll: true });
    };
  }, [previous]);
  return <div ref={ref} role="dialog" aria-modal="true" aria-label={label} className={className}>{children}</div>;
}
