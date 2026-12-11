import { useLayoutEffect } from 'react';
import type { RefObject } from 'react';

type InputModality = 'pointer' | 'keyboard';

/** Keep focus semantics independent of the browser's programmatic :focus-visible heuristic.
 * This lives on the simulated screen, so it does not change focus styling outside the phone.
 * DOM attributes are updated only when the input source changes, never on animation frames.
 */
export function useInputModality(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const screen = ref.current;
    if (!screen) return;
    const set = (modality: InputModality) => {
      if (screen.dataset.inputModality !== modality) screen.dataset.inputModality = modality;
    };
    set('pointer');
    const pointer = (event: PointerEvent) => {
      if (event.target instanceof Node && screen.contains(event.target)) set('pointer');
    };
    const keyboard = (event: KeyboardEvent) => {
      if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(event.key)) return;
      set('keyboard');
    };
    // Capture precedes modal mounting and native focus, including touch and pen input.
    document.addEventListener('pointerdown', pointer, true);
    document.addEventListener('keydown', keyboard, true);
    return () => {
      document.removeEventListener('pointerdown', pointer, true);
      document.removeEventListener('keydown', keyboard, true);
      delete screen.dataset.inputModality;
    };
  }, [ref]);
}
