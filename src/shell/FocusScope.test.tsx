import { act, StrictMode, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import FocusScope from './FocusScope';
import { useInputModality } from './input-modality';

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.spyOn(HTMLElement.prototype, 'getClientRects').mockImplementation(function (this: HTMLElement) {
    return (this.isConnected && !this.closest('[hidden]') ? [{ width: 10, height: 10 }] : []) as unknown as DOMRectList;
  });
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount()); host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals();
});
function Shell({ empty = false }: { empty?: boolean }) {
  const ref = useRef<HTMLDivElement>(null); useInputModality(ref);
  const [modal, setModal] = useState(false);
  return <div ref={ref} className="screen"><button id="opener" onClick={() => setModal(true)}>Open</button>{modal && <FocusScope className="modal" label="Modal" onClose={() => setModal(false)}>{!empty && <><button id="first">First</button><button hidden>Hidden</button><button disabled tabIndex={0}>Disabled</button><button id="last">Last</button></>}</FocusScope>}</div>;
}
const key = async (target: Element, name: string, shiftKey = false) => act(async () => { target.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, cancelable: true })); });

it('tracks pointer/touch versus keyboard before modal focus without blurring controls', async () => {
  await act(async () => root.render(<StrictMode><Shell/></StrictMode>));
  const screen = host.querySelector<HTMLElement>('.screen')!;
  const opener = host.querySelector<HTMLButtonElement>('#opener')!;
  await key(opener, 'Tab'); expect(screen.dataset.inputModality).toBe('keyboard');
  await act(async () => { opener.dispatchEvent(new Event('pointerdown', { bubbles: true })); opener.focus(); opener.click(); });
  expect(screen.dataset.inputModality).toBe('pointer');
  expect(document.activeElement?.id).toBe('first');
  await key(document.activeElement!, 'Shift'); expect(screen.dataset.inputModality).toBe('pointer');
  await key(document.activeElement!, 'Tab'); expect(screen.dataset.inputModality).toBe('keyboard');
  await key(document.activeElement!, 'Escape'); expect(document.activeElement).toBe(opener);
  expect(screen.dataset.inputModality).toBe('keyboard');
});

it('wraps keyboard focus and rejects programmatic focus escaping the active modal', async () => {
  await act(async () => root.render(<Shell/>));
  const opener = host.querySelector<HTMLButtonElement>('#opener')!;
  await act(async () => { opener.focus(); opener.click(); });
  await key(document.activeElement!, 'Tab', true); expect(document.activeElement?.id).toBe('last');
  await key(document.activeElement!, 'Tab'); expect(document.activeElement?.id).toBe('first');
  await act(async () => opener.focus()); expect(document.activeElement?.id).toBe('first');
  await key(document.activeElement!, 'Escape'); expect(document.activeElement).toBe(opener);
});

it('keeps a modal with no controls focusable and traps Tab on the dialog itself', async () => {
  await act(async () => root.render(<Shell empty/>));
  await act(async () => host.querySelector<HTMLButtonElement>('#opener')!.click());
  const dialog = host.querySelector('[role="dialog"]')!;
  expect(document.activeElement).toBe(dialog);
  await key(dialog, 'Tab'); expect(document.activeElement).toBe(dialog);
});

it('only the nested modal consumes Escape and restores its opener before the outer opener', async () => {
  function Nested() {
    const [outer, setOuter] = useState(false); const [inner, setInner] = useState(false);
    return <><button id="outer-opener" onClick={() => setOuter(true)}>Outer</button>{outer && <FocusScope className="outer" label="Outer" onClose={() => setOuter(false)}><button id="inner-opener" onClick={() => setInner(true)}>Inner</button>{inner && <FocusScope className="inner" label="Inner" onClose={() => setInner(false)}><button id="inner-control">Close</button></FocusScope>}</FocusScope>}</>;
  }
  await act(async () => root.render(<StrictMode><Nested/></StrictMode>));
  await act(async () => { const button = host.querySelector<HTMLButtonElement>('#outer-opener')!; button.focus(); button.click(); });
  await act(async () => host.querySelector<HTMLButtonElement>('#inner-opener')!.click());
  expect(document.activeElement?.id).toBe('inner-control');
  await key(document.activeElement!, 'Escape'); expect(host.querySelector('.outer')).not.toBeNull();
  expect(host.querySelector('.inner')).toBeNull(); expect(document.activeElement?.id).toBe('inner-opener');
  await key(document.activeElement!, 'Escape'); expect(document.activeElement?.id).toBe('outer-opener');
});

it('does not let a closing scope steal focus from its immediate replacement', async () => {
  function Replace() {
    const [modal, setModal] = useState('first');
    return <><button id="background">Background</button><FocusScope key={modal} className="modal" label={modal}><button id={modal} onClick={() => setModal('second')}>Replace</button></FocusScope></>;
  }
  await act(async () => root.render(<StrictMode><Replace/></StrictMode>));
  await act(async () => host.querySelector<HTMLButtonElement>('#first')!.click());
  expect(document.activeElement?.id).toBe('second');
});

it('preserves an explicit search-field autofocus instead of moving to the first close button', async () => {
  await act(async () => root.render(<StrictMode><FocusScope className="modal" label="Search"><button>Close</button><input id="search" autoFocus/></FocusScope></StrictMode>));
  expect(document.activeElement?.id).toBe('search');
});

it('restores the original opener when an entire nested modal tree is dismissed', async () => {
  function Tree() {
    const [outer, setOuter] = useState(false); const [inner, setInner] = useState(false);
    return <><button id="tree-opener" onClick={() => setOuter(true)}>Open</button>{outer && <FocusScope className="outer" label="Outer"><button id="tree-inner" onClick={() => setInner(true)}>Inner</button>{inner && <FocusScope className="inner" label="Inner"><button id="dismiss-tree" onClick={() => setOuter(false)}>Dismiss all</button></FocusScope>}</FocusScope>}</>;
  }
  await act(async () => root.render(<StrictMode><Tree/></StrictMode>));
  await act(async () => { const opener = host.querySelector<HTMLButtonElement>('#tree-opener')!; opener.focus(); opener.click(); });
  await act(async () => host.querySelector<HTMLButtonElement>('#tree-inner')!.click());
  await act(async () => host.querySelector<HTMLButtonElement>('#dismiss-tree')!.click());
  expect(document.activeElement?.id).toBe('tree-opener');
});
