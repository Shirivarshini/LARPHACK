// What survives from one night to the next. Kept only in this browser.
import { DISH_IDS } from './dishes';
import type { DishId, ExcuseId, GameResult, Look, Night, Totals, TwistId, UnlockId } from './types/game';
import { gradeOf, scoreOf } from './ui/score';

const KEY = 'murphys-deadline:progress';

export interface Progress {
  winStreak: number;
  bestStreak: number;
  excuses: ExcuseId[];
  unlocks: UnlockId[];
  look: Look;
  nights: Night[]; // the best ones, best first
  totals: Totals;
  lastDish: DishId | null; // so tomorrow is something else
}

export const LIST_LENGTH = 10;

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
  nights: [], totals: { played: 0, survived: 0, dodged: 0, slapped: 0, cooked: 0 }, lastDish: null,
});

const count = (value: unknown) => (Number.isFinite(value) && (value as number) > 0 ? Math.floor(value as number) : 0);
const isNight = (n: Partial<Night> | null): n is Night =>
  !!n && Number.isFinite(n.score) && Number.isFinite(n.date) && ['S', 'A', 'B', 'C', 'F'].includes(n.grade!) &&
  [null, 'storm', 'party'].includes(n.twist!);
const byScore = (a: Night, b: Night) => b.score - a.score || a.date - b.date;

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
      nights: Array.isArray(saved.nights) ? saved.nights.filter(isNight).sort(byScore).slice(0, LIST_LENGTH) : [],
      totals: {
        played: count(saved.totals?.played),
        survived: count(saved.totals?.survived),
        dodged: count(saved.totals?.dodged),
        slapped: count(saved.totals?.slapped),
        cooked: count(saved.totals?.cooked),
      },
      lastDish: DISH_IDS.find((id) => id === saved.lastDish) ?? null,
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

export interface NightFacts {
  date: number;
  twist: TwistId | null;
  dish: DishId;
  dodges: number;
  slaps: number;
  ate: boolean;
}

/** Adds a finished night to the progress, and returns its result with what was new about it. */
export function finishNight(progress: Progress, result: GameResult, timeLeft: number, facts: NightFacts): { progress: Progress; result: GameResult } {
  const winStreak = result.won ? progress.winStreak + 1 : 0;
  const grade = gradeOf(result, timeLeft);
  const earned = NEW_IN_A_ROW.filter(([nights]) => winStreak >= nights).map(([, id]) => id);
  if (grade === 'S') earned.push('hoodie_gold');
  if (grade === 'S' || grade === 'A') earned.push('hoodie_teal');
  if (result.won && grade !== 'C') earned.push('lamp_rose');
  const newUnlocks = earned.filter((id) => !progress.unlocks.includes(id));
  const night: Night = { score: scoreOf(result, timeLeft), grade, date: facts.date, twist: facts.twist };
  const nights = [...progress.nights, night].sort(byScore).slice(0, LIST_LENGTH);
  const place = nights.indexOf(night) + 1 || null;
  const { totals } = progress;
  const newExcuse = !!result.excuse && !progress.excuses.includes(result.excuse);
  return {
    progress: {
      ...progress,
      winStreak,
      bestStreak: Math.max(progress.bestStreak, winStreak),
      excuses: newExcuse ? [...progress.excuses, result.excuse!] : progress.excuses,
      unlocks: [...progress.unlocks, ...newUnlocks],
      nights,
      totals: {
        played: totals.played + 1,
        survived: totals.survived + Number(result.won),
        dodged: totals.dodged + facts.dodges,
        slapped: totals.slapped + facts.slaps,
        cooked: totals.cooked + Number(facts.ate),
      },
      lastDish: facts.dish,
    },
    result: { ...result, newExcuse, newUnlocks, place, date: facts.date },
  };
}

/** Puts an unlocked thing on show, or takes it away again. */
export function wear(progress: Progress, id: UnlockId): Progress {
  if (!progress.unlocks.includes(id)) return progress;
  const { kind } = UNLOCKS[id];
  return { ...progress, look: { ...progress.look, [kind]: progress.look[kind] === id ? null : id } };
}
