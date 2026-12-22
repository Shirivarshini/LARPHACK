// Murphy's own brain, used whenever the AI is missing or slow: picks the disaster that hurts most, and what to say about it.
import type { DisasterId, GameResult, VisitorId } from '../types/game';

/** What Murphy can see. The AI is given the same facts. */
export interface Habits {
  work: number;
  savedWork: number;
  battery: number;
  laptopOn: boolean;
  charging: boolean;
  strikes: Record<DisasterId, number>; // how often each has been used tonight
  last: DisasterId | null;
  secondsLeft: number;
  secondsSinceSave: number;
  dodges: number;
  submitted: boolean;
  canCutPower: boolean; // power cuts are limited, because fixing one takes a long walk
}

/** What the AI wants to do next. */
export interface Suggestion {
  id: DisasterId;
  line: string;
}

const MIN_UNSAVED = 3; // less than this isn't worth a crash
const WIFI_MATTERS_AT = 60; // Wi-Fi is only needed to submit, so an early cut does nothing

/** Things change while the AI thinks, so check that its pick still does something. */
export function stillMakesSense(h: Habits, id: DisasterId): boolean {
  if (id === 'power_cut') return h.canCutPower;
  if (h.submitted) return false; // only the printer can still be stopped
  if (id === 'file_crash') return h.laptopOn && h.work - h.savedWork >= MIN_UNSAVED;
  return h.work >= WIFI_MATTERS_AT;
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** The strike that hurts most, or null when nothing would hurt right now. */
export function chooseDisaster(h: Habits): DisasterId | null {
  const unsaved = h.work - h.savedWork;
  const scores: Record<DisasterId, number> = {
    file_crash: clamp(unsaved / 25),
    power_cut: clamp((65 - h.battery) / 50) + (h.charging ? 0.2 : 0),
    wifi_down: h.work >= 80 ? 0.9 : 0,
  };
  if (h.last) scores[h.last] -= 0.35; // repeating himself is only worth it for a glaring weakness

  const options = (Object.keys(scores) as DisasterId[]).filter((id) => stillMakesSense(h, id));
  if (!options.length) return null;
  const worst = options.reduce((a, b) => (scores[b] > scores[a] ? b : a));
  if (scores[worst] >= 0.3) return worst;
  return options.reduce((a, b) => (h.strikes[b] < h.strikes[a] ? b : a));
}

const pick = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)];

const WARNINGS: Record<DisasterId, string[]> = {
  file_crash: [
    'All that unsaved work. It would be a shame if the file crashed.',
    'You have not pressed Q in a while. I noticed.',
    'That document looks unstable. Trust me.',
  ],
  power_cut: [
    'Hear that? The breaker is making a funny noise.',
    'Your battery and the breaker have something in common. Me.',
    'Lights out soon. Hope you charged.',
  ],
  wifi_down: [
    'So close to submitting. How is the router feeling?',
    'The router light is blinking. That is never good.',
    'You will need Wi-Fi for that. Interesting.',
  ],
};

const SULKS = ['Fine. You saw that coming.', 'Ugh. Prepared people are no fun.', 'You were not supposed to be ready.'];

export const warningLine = (id: DisasterId) => pick(WARNINGS[id]);
export const sulkLine = () => pick(SULKS);
export const submittedLine = () => 'Submitted? How sweet. They want a hard copy too.';
export const printedLine = () => "It's just paper now. Paper gets lost.";
const RAGES = ['Enough dodging. Have two.', 'You think this is a game? Fine. Double.', 'I was being polite before.'];
export const rageLine = () => pick(RAGES);
export const ignoredLine = () => 'Rude. Now you will wonder who it was.';
export const slapLine = (who: VisitorId) =>
  who === 'neighbour' ? 'You slapped the nice one. I could not have planned it better.' : 'Ha! He had that coming.';
export const boredLine = () => 'You just let it happen? Fine, have it back.';

/** The first line of the night. Murphy remembers how the last one went. */
export function openingLine(previous: GameResult | null): string {
  if (!previous) return 'Two hours left? Plenty of time. What could go wrong?';
  if (previous.won) return 'You got away with it last night. I have been taking notes.';
  if (previous.finalWork >= 100) return 'Last night you finished it and never handed it in. Magnificent.';
  switch (previous.habit) {
    case 'save_often':
      return `Last night you lost ${Math.round(previous.workLost)}% because you did not save. Again?`;
    case 'charge_early':
      return 'Last night the battery beat you. It still remembers.';
    case 'submit_early':
      return 'Last night you ran out of time. I have all night.';
  }
}
