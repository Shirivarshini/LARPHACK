// Test page for the end screen. Pick a case in the address: /end-dev.html#win-s
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { GameActions, GameResult, TaskId } from '../types/game';
import { EndScreen } from './EndScreen';
import { titleState } from './mockState';
import '../styles/hud.css';

interface EndCase {
  result: GameResult;
  timeLeft: number;
  submitted: boolean;
}

const makeTasks = (doneIds: readonly TaskId[]): GameResult['tasks'] =>
  titleState.tasks.map(({ id, label }) => ({ id, label, done: doneIds.includes(id) }));

const cases: Record<string, EndCase> = {
  'win-s': {
    result: {
      won: true,
      finalWork: 100,
      costliest: null,
      workLost: 0,
      habit: 'submit_early',
      tasks: makeTasks(['submit', 'hardcopy', 'dinner', 'dishes', 'laundry']),
    },
    timeLeft: 40,
    submitted: true,
  },
  'win-c': {
    result: {
      won: true,
      finalWork: 100,
      costliest: 'file_crash',
      workLost: 20,
      habit: 'save_often',
      tasks: makeTasks(['submit', 'hardcopy']),
    },
    timeLeft: 8,
    submitted: true,
  },
  'lost-close': {
    result: {
      won: false,
      finalWork: 94,
      costliest: 'wifi_down',
      workLost: 16,
      habit: 'submit_early',
      tasks: makeTasks(['dinner']),
    },
    timeLeft: 0,
    submitted: false,
  },
  'lost-unfiled': {
    result: {
      won: false,
      finalWork: 100,
      costliest: 'power_cut',
      workLost: 8,
      habit: 'charge_early',
      tasks: makeTasks(['submit', 'dinner', 'dishes']),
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
    },
    timeLeft: 0,
    submitted: false,
  },
};

Storage.prototype.setItem = () => {}; // made-up scores must not become the real high score

const log: string[] = [];
Object.assign(window, { log });
const record = (name: string) => (value?: unknown) => void log.push(value === undefined ? name : `${name}:${value}`);
const actions: GameActions = {
  start: record('start'),
  toTitle: record('toTitle'),
  open: record('open'),
  close: record('close'),
  act: record('act'),
  hold: record('hold'),
};

function Dev() {
  const [name, setName] = useState(location.hash.slice(1) || 'win-s');
  useEffect(() => {
    const onHash = () => setName(location.hash.slice(1) || 'win-s');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const entry = cases[name] ?? cases['win-s'];
  return (
    <EndScreen
      key={name}
      result={entry.result}
      timeLeft={entry.timeLeft}
      submitted={entry.submitted}
      actions={actions}
    />
  );
}

createRoot(document.getElementById('root')!).render(<Dev />);
