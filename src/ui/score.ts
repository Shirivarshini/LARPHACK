import type { GameResult } from '../types/game';

const KEY = 'murphys-deadline:best';

export function scoreOf(result: GameResult, timeLeft: number): number {
  const bonus = result.won ? 1000 + Math.round(timeLeft) * 10 : 0;
  return Math.max(0, bonus + Math.round(result.finalWork * 10 - result.workLost * 5));
}

// Storage can be blocked; the game still works, it just forgets the best score.
export function readBest(): number {
  try {
    return Number(localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

export function writeBest(score: number): void {
  try {
    localStorage.setItem(KEY, String(score));
  } catch {
    // Nothing to do: see above.
  }
}
