import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

const scopes: HTMLDivElement[] = [];
// React mounts children's layout effects before their parent's. A nested scope
// therefore takes priority by DOM ancestry, not just registration order.
const topScope = () => scopes.reduce<HTMLDivElement | undefined>((top, node) => !top || !node.contains(top) ? node : top, undefined);
const available = (element: HTMLElement) => !element.closest('[inert],[hidden],[aria-hidden="true"]') && element.getClientRects().length > 0;

export default function FocusScope({ children, className, label, onClose, returnFocus }: { children: ReactNode; className: string; label: string; onClose?: () => void; returnFocus?: HTMLElement | null }) {
  const ref = useRef<HTMLDivElement>(null);
  // Capture before the modal commit makes its opener inert and WebKit clears activeElement.
  const [previous] = useState(() => returnFocus ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null));
  const closeRef=useRef(onClose);
  useLayoutEffect(() => { closeRef.current = onClose; }, [onClose]);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    scopes.push(node);
    const controls = () => Array.from(node.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled):not([type="hidden"]),textarea:not(:disabled),select:not(:disabled),a[href],[contenteditable="true"],[tabindex]')).filter(e => !e.matches(':disabled') && (e.tabIndex >= 0 || e.matches('[contenteditable="true"]:not([tabindex="-1"])')) && available(e));
    const focusFirst = () => (controls()[0] ?? node).focus({ preventScroll: true });
    if (topScope() === node && !node.contains(document.activeElement)) focusFirst();
    const key = (event: KeyboardEvent) => {
      if (topScope() !== node || event.defaultPrevented || event.isComposing) return;
      if (event.key === 'Escape' && closeRef.current) { event.preventDefault(); event.stopPropagation(); closeRef.current(); }
      if (event.key !== 'Tab') return;
      const elements = controls();
      if (!elements.length) { event.preventDefault(); node.focus({ preventScroll: true }); return; }
      const active = document.activeElement;
      if (!elements.includes(active as HTMLElement)) { event.preventDefault(); (event.shiftKey ? elements.at(-1) : elements[0])?.focus({ preventScroll: true }); }
      else if (event.shiftKey && active === elements[0]) { event.preventDefault(); elements.at(-1)?.focus({ preventScroll: true }); }
      else if (!event.shiftKey && active === elements.at(-1)) { event.preventDefault(); elements[0]?.focus({ preventScroll: true }); }
    };
    const contain = (event: FocusEvent) => {
      if (topScope() === node && event.target instanceof Node && !node.contains(event.target)) focusFirst();
    };
    node.addEventListener('keydown', key);
    document.addEventListener('focusin', contain);
    return () => {
      node.removeEventListener('keydown', key);
      document.removeEventListener('focusin', contain);
      const topBeforeRemoval = topScope();
      const wasTop = topBeforeRemoval === node || !!topBeforeRemoval && node.contains(topBeforeRemoval);
      scopes.splice(scopes.indexOf(node), 1);
      const target = previous;
      // Wait for React to remove inert/hidden from the opener. The active-scope
      // guard also prevents an old closing modal stealing focus from its replacement.
      if (wasTop) queueMicrotask(() => {
        if (scopes.includes(node) || !target?.isConnected || !available(target)) return;
        const top = topScope();
        if (!top || top.contains(target)) target.focus({ preventScroll: true });
      });
    };
  }, [previous]);
  return <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={className}>{children}</div>;
}
