// Test page for the end screen. Pick a case in the address: /end-dev.html#win-s
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { UNLOCKS } from '../progress';
import type { GameActions, GameResult, Look, Night, TaskId, Totals, UnlockId } from '../types/game';
import { EndScreen } from './EndScreen';
import { titleState } from './mockState';
import '../styles/hud.css';

interface EndCase {
  result: GameResult;
  timeLeft: number;
  submitted: boolean;
  winStreak?: number;
  look?: Look;
  nights?: readonly Night[];
  totals?: Totals;
  bestStreak?: number;
}

const makeTasks = (doneIds: readonly TaskId[]): GameResult['tasks'] =>
  titleState.tasks.map(({ id, label }) => ({ id, label, done: doneIds.includes(id) }));

const extras = { ragePoints: 0, excuse: null, newExcuse: false, newUnlocks: [], place: null, date: 0 } satisfies Partial<GameResult>;
const emptyLook: Look = { hoodie: null, poster: null, lamp: null };
const sampleDate1 = new Date(2026, 11, 22, 16, 30).getTime();
const sampleDate2 = new Date(2026, 11, 21, 23, 45).getTime();
const sampleDate3 = new Date(2026, 11, 20, 22, 15).getTime();
const sampleDate4 = new Date(2026, 11, 19, 21, 50).getTime();

const sampleNights: Night[] = [
  { score: 2800, grade: 'S', date: sampleDate1, twist: 'storm' },
  { score: 2420, grade: 'A', date: sampleDate2, twist: 'party' },
  { score: 1980, grade: 'C', date: sampleDate3, twist: null },
  { score: 1010, grade: 'F', date: sampleDate4, twist: 'storm' },
];
const sampleTotals: Totals = { played: 9, survived: 5, dodged: 18, slapped: 4, cooked: 7 };

const cases: Record<string, EndCase> = {
  'win-s': {
    result: {
      won: true,
      finalWork: 100,
      costliest: null,
      workLost: 0,
      habit: 'submit_early',
      tasks: makeTasks(['submit', 'hardcopy', 'dinner', 'dishes', 'laundry']),
      ...extras,
      place: 1,
      date: sampleDate1,
    },
    timeLeft: 40,
    submitted: true,
    winStreak: 1,
    nights: sampleNights,
    totals: sampleTotals,
    bestStreak: 3,
  },
  'win-c': {
    result: {
      won: true,
      finalWork: 100,
      costliest: 'file_crash',
      workLost: 20,
      habit: 'save_often',
      tasks: makeTasks(['submit', 'hardcopy']),
      ...extras,
      place: 3,
      date: sampleDate3,
    },
    timeLeft: 8,
    submitted: true,
    winStreak: 1,
    nights: sampleNights,
    totals: sampleTotals,
    bestStreak: 3,
  },
  'win-unlock': {
    result: {
      won: true,
      finalWork: 100,
      costliest: 'wifi_down',
      workLost: 4,
      habit: 'submit_early',
      tasks: makeTasks(['submit', 'hardcopy', 'dinner', 'dishes']),
      ...extras,
      newUnlocks: ['poster_cat', 'lamp_rose', 'hoodie_teal', 'hoodie_gold'],
    },
    timeLeft: 28,
    submitted: true,
    winStreak: 1,
  },
  'win-streak': {
    result: {
      won: true,
      finalWork: 100,
      costliest: null,
      workLost: 0,
      habit: 'submit_early',
      tasks: makeTasks(['submit', 'hardcopy', 'dinner', 'dishes', 'laundry']),
      ...extras,
      newUnlocks: ['lamp_mint'],
      place: 1,
      date: sampleDate1,
    },
    timeLeft: 48,
    submitted: true,
    winStreak: 5,
    look: { hoodie: 'hoodie_teal', poster: 'poster_space', lamp: null },
    nights: sampleNights,
    totals: sampleTotals,
    bestStreak: 5,
  },
  'win-rage': {
    result: {
      won: true,
      finalWork: 100,
      costliest: 'power_cut',
      workLost: 12,
      habit: 'save_often',
      tasks: makeTasks(['submit', 'hardcopy', 'dinner']),
      ...extras,
      ragePoints: 300,
    },
    timeLeft: 22,
    submitted: true,
    winStreak: 2,
  },
  'lost-close': {
    result: {
      won: false,
      finalWork: 94,
      costliest: 'wifi_down',
      workLost: 16,
      habit: 'submit_early',
      tasks: makeTasks(['dinner']),
      ...extras,
      excuse: 'almost',
      newExcuse: true,
      place: 4,
      date: sampleDate4,
    },
    timeLeft: 0,
    submitted: false,
    nights: sampleNights,
    totals: sampleTotals,
    bestStreak: 3,
  },
  'lost-unfiled': {
    result: {
      won: false,
      finalWork: 100,
      costliest: 'power_cut',
      workLost: 8,
      habit: 'charge_early',
      tasks: makeTasks(['submit', 'dinner', 'dishes']),
      ...extras,
      excuse: 'never_filed',
      newExcuse: false,
    },
    timeLeft: 0,
    submitted: true,
  },
  'lost-bad': {
    result: {
      won: false,
      finalWork: 31,
      costliest: 'dead_battery',
      workLost: 34,
      habit: 'charge_early',
      tasks: makeTasks([]),
      ...extras,
      excuse: 'barely_started',
      newExcuse: false,
    },
    timeLeft: 0,
    submitted: false,
  },
  'lost-new-excuse': {
    result: {
      won: false,
      finalWork: 52,
      costliest: 'dead_battery',
      workLost: 24,
      habit: 'charge_early',
      tasks: makeTasks(['dinner']),
      ...extras,
      excuse: 'dead_laptop',
      newExcuse: true,
    },
    timeLeft: 0,
    submitted: false,
  },
  'lost-old-excuse': {
    result: {
      won: false,
      finalWork: 68,
      costliest: 'file_crash',
      workLost: 32,
      habit: 'save_often',
      tasks: makeTasks(['dinner', 'dishes']),
      ...extras,
      excuse: 'file_ate_it',
      newExcuse: false,
    },
    timeLeft: 0,
    submitted: false,
  },
};

Storage.prototype.setItem = () => {}; // made-up scores must not become the real high score

const log: string[] = [];
Object.assign(window, { log });
const record = (name: string) => (value?: unknown) => void log.push(value === undefined ? name : `${name}:${value}`);

function Dev() {
  const [name, setName] = useState(location.hash.slice(1) || 'win-s');
  const entry = cases[name] ?? cases['win-s'];
  const [look, setLook] = useState<Look>(entry.look ?? emptyLook);

  useEffect(() => {
    const onHash = () => {
      const next = location.hash.slice(1) || 'win-s';
      setName(next);
      setLook((cases[next] ?? cases['win-s']).look ?? emptyLook);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const actions: GameActions = {
    start: record('start'),
    toTitle: record('toTitle'),
    open: record('open'),
    close: record('close'),
    act: record('act'),
    hold: record('hold'),
    pause: record('pause'),
    toggleMute: record('toggleMute'),
    wear: (id: UnlockId) => {
      record('wear')(id);
      const kind = UNLOCKS[id].kind;
      setLook((prev) => ({ ...prev, [kind]: prev[kind] === id ? null : id }));
    },
  };

  return (
    <EndScreen
      key={name}
      result={entry.result}
      timeLeft={entry.timeLeft}
      submitted={entry.submitted}
      winStreak={entry.winStreak ?? 0}
      look={look}
      nights={entry.nights ?? sampleNights}
      totals={entry.totals ?? sampleTotals}
      bestStreak={entry.bestStreak ?? 3}
      actions={actions}
    />
  );
}

createRoot(document.getElementById('root')!).render(<Dev />);
