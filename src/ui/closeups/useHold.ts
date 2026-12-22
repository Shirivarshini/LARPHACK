import { useEffect, useMemo, useRef } from 'react';
import type { PointerEvent } from 'react';
import type { GameActions } from '../../types/game';

/**
 * Props for a button that works while it is held down.
 * It lets go when the pointer leaves, the window loses focus, or the button disappears.
 */
export function useHold(actions: GameActions, what: 'write' | 'submit') {
  const holding = useRef(false);

  const { press, release } = useMemo(
    () => ({
      press: () => {
        holding.current = true;
        actions.hold(what);
      },
      release: () => {
        if (!holding.current) return;
        holding.current = false;
        actions.hold(null);
      },
    }),
    [actions, what],
  );

  useEffect(() => {
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('blur', release);
      release();
    };
  }, [release]);

  return {
    onPointerDown: (e: PointerEvent) => e.button === 0 && press(),
    onPointerUp: release,
    onPointerLeave: release,
    onPointerCancel: release,
  };
}
