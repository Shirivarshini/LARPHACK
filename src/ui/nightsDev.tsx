// Test page for BestNights and PauseMenu. Pick a case in the address: /nights-dev.html#some
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { GameActions, GameState, Night, Totals } from '../types/game';
import { BestNights } from './BestNights';
import { OpenCloseUp } from './closeups';
import { Hud } from './Hud';
import { playingState } from './mockState';
import { PauseMenu } from './PauseMenu';
import '../styles/hud.css';
import '../styles/impact.css';

const d = (day: number, hour: number, min: number) => new Date(2026, 11, day, hour, min).getTime();

const someNights: Night[] = [
  { score: 2410, grade: 'A', date: d(22, 16, 30), twist: 'storm' },
  { score: 2085, grade: 'B', date: d(21, 23, 15), twist: 'party' },
  { score: 1120, grade: 'F', date: d(20, 21, 5), twist: null },
];

const fullNights: Night[] = [
  { score: 2940, grade: 'S', date: d(22, 16, 30), twist: 'storm' },
  { score: 2710, grade: 'S', date: d(21, 23, 55), twist: null },
  { score: 2560, grade: 'A', date: d(20, 22, 40), twist: 'party' },
  { score: 2390, grade: 'A', date: d(19, 23, 10), twist: 'storm' },
  { score: 2215, grade: 'B', date: d(18, 21, 50), twist: null },
  { score: 2050, grade: 'B', date: d(17, 20, 35), twist: 'party' },
  { score: 1890, grade: 'C', date: d(16, 23, 2), twist: null },
  { score: 1640, grade: 'C', date: d(15, 22, 18), twist: 'storm' },
  { score: 1140, grade: 'F', date: d(14, 21, 45), twist: 'party' },
  { score: 890, grade: 'F', date: d(13, 20, 5), twist: null },
];

interface NightsCase {
  kind: 'nights';
  nights: readonly Night[];
  totals: Totals;
  bestStreak: number;
  highlight?: number | null;
  legacyBest: number;
}

interface PauseCase {
  kind: 'pause';
  muted: boolean;
}

type DevCase = NightsCase | PauseCase;

const cases: Record<string, DevCase> = {
  empty: {
    kind: 'nights',
    nights: [],
    totals: { played: 0, survived: 0, dodged: 0, slapped: 0, cooked: 0 },
    bestStreak: 0,
    highlight: null,
    legacyBest: 0,
  },
  some: {
    kind: 'nights',
    nights: someNights,
    totals: { played: 3, survived: 2, dodged: 7, slapped: 2, cooked: 3 },
    bestStreak: 2,
    highlight: someNights[0].date,
    legacyBest: 2850,
  },
  full: {
    kind: 'nights',
    nights: fullNights,
    totals: { played: 14, survived: 9, dodged: 31, slapped: 6, cooked: 11 },
    bestStreak: 5,
    highlight: fullNights[2].date,
    legacyBest: 0,
  },
  pause: {
    kind: 'pause',
    muted: false,
  },
  'pause-muted': {
    kind: 'pause',
    muted: true,
  },
};

let activeLegacyBest = 0;
const originalGetItem = Storage.prototype.getItem;
Storage.prototype.getItem = function (key: string) {
  if (key === 'murphys-deadline:best') {
    return activeLegacyBest > 0 ? String(activeLegacyBest) : null;
  }
  return originalGetItem.call(this, key);
};

const log: string[] = [];
Object.assign(window, { log });
const record = (name: string) => (value?: unknown) => void log.push(value === undefined ? name : `${name}:${value}`);

function Dev() {
  const [name, setName] = useState(location.hash.slice(1) || 'some');
  const entry = cases[name] ?? cases.some;
  const [muted, setMuted] = useState(entry.kind === 'pause' ? entry.muted : false);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const onHash = () => {
      const next = location.hash.slice(1) || 'some';
      const nextEntry = cases[next] ?? cases.some;
      setName(next);
      setMuted(nextEntry.kind === 'pause' ? nextEntry.muted : false);
      setPaused(true);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (entry.kind === 'nights') {
    activeLegacyBest = entry.legacyBest;
    return (
      <BestNights
        key={name}
        nights={entry.nights}
        totals={entry.totals}
        bestStreak={entry.bestStreak}
        highlight={entry.highlight}
        onClose={record('close')}
      />
    );
  }

  const pauseState: GameState = {
    ...playingState,
    openStation: 'desk',
    twist: 'storm',
    paused,
    muted,
  };

  const actions: GameActions = {
    start: record('start'),
    toTitle: record('toTitle'),
    open: record('open'),
    close: record('close'),
    act: record('act'),
    hold: record('hold'),
    wear: record('wear'),
    pause: (on) => {
      record('pause')(on);
      setPaused(on);
    },
    toggleMute: () => {
      record('toggleMute')();
      setMuted((prev) => !prev);
    },
  };

  return (
    <div
      className={paused ? 'game-paused' : undefined}
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: '#10131f',
        isolation: 'isolate',
      }}
    >
      <OpenCloseUp state={pauseState} actions={actions} />
      <Hud state={pauseState} actions={actions} />
      {paused && <PauseMenu state={pauseState} actions={actions} />}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<Dev />);
