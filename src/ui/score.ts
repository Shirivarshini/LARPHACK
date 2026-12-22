import type { GameResult, TaskId } from '../types/game';

const KEY = 'murphys-deadline:best';

export const CHORE_POINTS: Partial<Record<TaskId, number>> = {
  dinner: 150,
  dishes: 100,
  laundry: 150,
};

const CHORE_IDS: readonly TaskId[] = ['dinner', 'dishes', 'laundry'];

export type Grade = 'S' | 'A' | 'B' | 'C' | 'F';

const WIN_GRADES: readonly Grade[] = ['C', 'B', 'A', 'S'];

export function scoreOf(result: GameResult, timeLeft: number): number {
  const bonus = result.won ? 1000 + Math.round(timeLeft) * 10 : 0;
  const chores = result.tasks.reduce(
    (sum, task) => sum + (task.done ? (CHORE_POINTS[task.id] ?? 0) : 0),
    0,
  );
  return Math.max(0, bonus + chores + Math.round(result.finalWork * 10 - result.workLost * 5));
}

export function gradeOf(result: GameResult, timeLeft: number): Grade {
  if (!result.won) return 'F';
  const allChoresDone = CHORE_IDS.every((id) =>
    result.tasks.some((task) => task.id === id && task.done),
  );
  let steps = 0;
  if (allChoresDone) steps += 1;
  if (timeLeft >= 30) steps += 1;
  if (result.workLost < 5) steps += 1;
  return WIN_GRADES[steps];
}

export function nearMiss(result: GameResult, timeLeft: number, submitted: boolean): string | null {
  if (result.won) {
    if (timeLeft < 12) {
      const seconds = Math.max(0, Math.floor(timeLeft));
      if (seconds === 0) return 'Filed with under a second to spare.';
      if (seconds === 1) return 'Filed with 1 second to spare.';
      return `Filed with ${seconds} seconds to spare.`;
    }
    return null;
  }
  if (submitted) return 'So close. It only had to reach the drawer.';
  if (result.finalWork >= 90) return `${Math.floor(result.finalWork)}% done. The portal did not care.`;
  return null;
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
