// What survives from one night to the next. Kept only in this browser.
import type { ExcuseId, GameResult, Look, UnlockId } from './types/game';
import { gradeOf } from './ui/score';

const KEY = 'murphys-deadline:progress';

export interface Progress {
  winStreak: number;
  bestStreak: number;
  excuses: ExcuseId[];
  unlocks: UnlockId[];
  look: Look;
}

export const UNLOCKS: Record<UnlockId, { kind: keyof Look; name: string; how: string }> = {
  poster_cat: { kind: 'poster', name: 'Cat poster', how: 'Survive a night' },
  lamp_rose: { kind: 'lamp', name: 'Rose lamp', how: 'Earn a B' },
  hoodie_teal: { kind: 'hoodie', name: 'Teal hoodie', how: 'Earn an A' },
  hoodie_gold: { kind: 'hoodie', name: 'Gold hoodie', how: 'Earn an S' },
  poster_space: { kind: 'poster', name: 'Space poster', how: 'Survive 3 nights in a row' },
  lamp_mint: { kind: 'lamp', name: 'Mint lamp', how: 'Survive 5 nights in a row' },
};
export const UNLOCK_IDS = Object.keys(UNLOCKS) as UnlockId[];

export const EXCUSES: Record<ExcuseId, { title: string; line: string }> = {
  never_filed: { title: 'It is in the drawer. Probably.', line: 'You submitted it, then forgot that paper exists.' },
  dead_laptop: { title: 'My laptop died doing what it loved', line: 'It loved being at 3%.' },
  file_ate_it: { title: 'The file ate itself', line: 'You were going to save. You were just about to.' },
  power_company: { title: 'Blame the electricity', line: 'The lights went out, and so did your grade.' },
  wifi_gone: { title: 'The Wi-Fi was thinking', line: 'It is still thinking.' },
  overslept: { title: 'I rested my eyes', line: 'For most of the evening.' },
  starving: { title: 'Too hungry to conclude', line: 'Your final paragraph was the word noodles.' },
  almost: { title: 'So close it hurts', line: 'The portal closed on your fingers.' },
  barely_started: { title: 'I had a plan', line: 'The plan was to start at nine.' },
};
export const EXCUSE_IDS = Object.keys(EXCUSES) as ExcuseId[];

const empty = (): Progress => ({
  winStreak: 0, bestStreak: 0, excuses: [], unlocks: [], look: { hoodie: null, poster: null, lamp: null },
});

// Storage can be blocked or hold something old. The game still works, it just forgets.
export function readProgress(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Progress> | null;
    if (!saved) return empty();
    const unlocks = UNLOCK_IDS.filter((id) => saved.unlocks?.includes(id));
    const worn = (kind: keyof Look) => {
      const id = saved.look?.[kind];
      return id && unlocks.includes(id) && UNLOCKS[id].kind === kind ? id : null;
    };
    return {
      winStreak: Number(saved.winStreak) || 0,
      bestStreak: Number(saved.bestStreak) || 0,
      excuses: EXCUSE_IDS.filter((id) => saved.excuses?.includes(id)),
      unlocks,
      look: { hoodie: worn('hoodie'), poster: worn('poster'), lamp: worn('lamp') },
    };
  } catch {
    return empty();
  }
}

export function writeProgress(progress: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Nothing to do: see above.
  }
}

const NEW_IN_A_ROW: [number, UnlockId][] = [[1, 'poster_cat'], [3, 'poster_space'], [5, 'lamp_mint']];

/** Adds a finished night to the progress, and returns its result with what was new about it. */
export function finishNight(progress: Progress, result: GameResult, timeLeft: number): { progress: Progress; result: GameResult } {
  const winStreak = result.won ? progress.winStreak + 1 : 0;
  const grade = gradeOf(result, timeLeft);
  const earned = NEW_IN_A_ROW.filter(([nights]) => winStreak >= nights).map(([, id]) => id);
  if (grade === 'S') earned.push('hoodie_gold');
  if (grade === 'S' || grade === 'A') earned.push('hoodie_teal');
  if (result.won && grade !== 'C') earned.push('lamp_rose');
  const newUnlocks = earned.filter((id) => !progress.unlocks.includes(id));
  const newExcuse = !!result.excuse && !progress.excuses.includes(result.excuse);
  return {
    progress: {
      ...progress,
      winStreak,
      bestStreak: Math.max(progress.bestStreak, winStreak),
      excuses: newExcuse ? [...progress.excuses, result.excuse!] : progress.excuses,
      unlocks: [...progress.unlocks, ...newUnlocks],
    },
    result: { ...result, newExcuse, newUnlocks },
  };
}

/** Puts an unlocked thing on show, or takes it away again. */
export function wear(progress: Progress, id: UnlockId): Progress {
  if (!progress.unlocks.includes(id)) return progress;
  const { kind } = UNLOCKS[id];
  return { ...progress, look: { ...progress.look, [kind]: progress.look[kind] === id ? null : id } };
}
