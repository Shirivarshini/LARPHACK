import { useEffect, useRef, useState } from 'react';
import type { GameState } from '../types/game';

export interface Toast {
  id: number;
  text: string;
  tone: 'good' | 'bad';
}

const good = (text: string) => ({ text, tone: 'good' as const });
const bad = (text: string) => ({ text, tone: 'bad' as const });

// The contract has no events, so read them from what changed between two states.
function describe(prev: GameState, next: GameState): Omit<Toast, 'id'> | null {
  if (prev.phase !== 'playing' || next.phase !== 'playing') return null;
  if (prev.hardCopy.step !== next.hardCopy.step) {
    if (next.hardCopy.step === 'ready') return good('Submitted online. Now print it.');
    if (next.hardCopy.step === 'printed') return good('Your pages are ready.');
  }
  if (prev.washing.step !== next.washing.step) {
    if (next.washing.step === 'done') return good('The wash is done. Go and collect it.');
    if (prev.washing.step === 'done') return good('Laundry done. One less thing.');
  }
  if (prev.dishes.step !== next.dishes.step && next.dishes.step === 'clean') return good('Dishes done. Spotless.');
  if (prev.plant.step !== next.plant.step) return good('The plant forgives you.');
  if (prev.cat.step !== next.cat.step && next.cat.step === 'fed') return good('The cat is fed. You may go.');
  if (prev.trash.step !== next.trash.step) {
    if (next.trash.step === 'carrying') return good('Take the bag to the chute in the laundry room.');
    if (next.trash.step === 'gone') return good('Rubbish gone. Smells better already.');
  }
  if (prev.visitor !== next.visitor && next.visitor && next.visitor !== 'someone') {
    if (next.slapped) {
      return next.visitor === 'flatmate' ? good('Charger defended.') : bad('You slapped your dinner.');
    }
    return next.visitor === 'neighbour' ? good('Free food. Not everything goes wrong.') : bad('Your charger just left the building.');
  }
  if (prev.chargerTaken > 0 && next.chargerTaken === 0) return good('Your charger is back.');
  if (prev.distracted === 0 && next.distracted > 0) return bad('You ignored the door. Now you cannot focus.');
  if (next.coffee.cups > prev.coffee.cups) return next.coffee.cups === 3 ? bad('Third cup. Your hands are vibrating.') : good('Coffee. You write 1.5x faster.');
  if (!prev.coffee.wobbly && next.coffee.wobbly) return bad('The coffee has turned on you.');
  if (prev.eyelids < 1 && next.eyelids >= 1) return bad('You nodded off.');
  if (prev.sleeping && !next.sleeping) return good(next.energy >= 70 ? 'Rested. You write faster now.' : 'Awake again.');
  if (prev.energy >= 25 && next.energy < 25) return bad('You are getting sleepy. Take a nap.');
  if (next.hunger - prev.hunger >= 5) return good('Dinner eaten. Much better.');
  if (prev.hunger >= 25 && next.hunger < 25) return bad('You are hungry. Cook something.');
  const lost = Math.round(prev.work - next.work);
  if (lost > 0) return bad(`Unsaved work lost: ${lost}%`);
  if (prev.disaster && !next.disaster) return good('Fixed. Back to work.');
  if (next.savedWork > prev.savedWork) return good(`Saved at ${Math.round(next.savedWork)}%`);
  // Charging climbs gradually; only the power bank jumps.
  const gained = Math.round(next.battery - prev.battery);
  if (gained >= 10) return good(`Power bank: battery +${gained}%`);
  if (prev.battery > 20 && next.battery <= 20) return bad('Battery low. Charge it.');
  return null;
}

export function useToast(state: GameState): Toast | null {
  const previous = useRef(state);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    const news = describe(previous.current, state);
    previous.current = state;
    if (news) setToast((old) => ({ id: (old?.id ?? 0) + 1, ...news }));
    else if (state.phase !== 'playing') setToast(null);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  return toast;
}
