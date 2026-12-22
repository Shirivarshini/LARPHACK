import { useEffect, useRef, useState } from 'react';
import type { GameState } from '../types/game';

export interface Toast {
  id: number;
  text: string;
}

// The contract has no events, so read them from what changed between two states.
function describe(prev: GameState, next: GameState): string | null {
  if (prev.phase !== 'playing' || next.phase !== 'playing') return null;
  if (prev.hardCopy.step !== next.hardCopy.step) {
    if (next.hardCopy.step === 'ready') return 'Submitted online. Now print it.';
    if (next.hardCopy.step === 'printed') return 'Your pages are ready.';
  }
  if (prev.washing.step !== next.washing.step) {
    if (next.washing.step === 'done') return 'The wash is done. Go and collect it.';
    if (prev.washing.step === 'done') return 'Laundry done. One less thing.';
  }
  if (prev.dishes.step !== next.dishes.step && next.dishes.step === 'clean') return 'Dishes done. Spotless.';
  if (prev.sleeping && !next.sleeping) return next.energy >= 70 ? 'Rested. You write faster now.' : 'Awake again.';
  if (prev.energy >= 25 && next.energy < 25) return 'You are getting sleepy. Take a nap.';
  if (next.hunger - prev.hunger >= 5) return 'Dinner eaten. Much better.';
  if (prev.hunger >= 25 && next.hunger < 25) return 'You are hungry. Cook something.';
  const lost = Math.round(prev.work - next.work);
  if (lost > 0) return `Unsaved work lost: ${lost}%`;
  if (prev.disaster && !next.disaster) return 'Fixed. Back to work.';
  if (next.savedWork > prev.savedWork) return `Saved at ${Math.round(next.savedWork)}%`;
  // Charging climbs gradually; only the power bank jumps.
  const gained = Math.round(next.battery - prev.battery);
  if (gained >= 10) return `Power bank: battery +${gained}%`;
  if (prev.battery > 20 && next.battery <= 20) return 'Battery low. Charge it.';
  return null;
}

export function useToast(state: GameState): Toast | null {
  const previous = useRef(state);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    const text = describe(previous.current, state);
    previous.current = state;
    if (text) setToast((old) => ({ id: (old?.id ?? 0) + 1, text }));
    else if (state.phase !== 'playing') setToast(null);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  return toast;
}
