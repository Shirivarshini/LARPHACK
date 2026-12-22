// Test page for Eyelids and BoostBadge. Pick a case in the address: /eyes-dev.html#half
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { GameActions, GameState } from '../types/game';
import { OpenCloseUp } from './closeups';
import { Eyelids } from './Eyelids';
import { Hud } from './Hud';
import { titleState } from './mockState';
import '../styles/hud.css';

const base: GameState = {
  ...titleState,
  phase: 'playing',
  clock: '10:48 PM',
  work: 46,
  savedWork: 30,
  battery: 55,
  energy: 28,
  openStation: 'desk',
  prompt: { station: 'desk', label: 'Hold E to work, Q to save', progress: 0.46 },
};

const cases: Record<string, GameState> = {
  open: { ...base, eyelids: 0 },
  tired: { ...base, eyelids: 0.3 },
  half: { ...base, eyelids: 0.55 },
  slit: { ...base, eyelids: 0.92 },
  asleep: { ...base, eyelids: 1 },
  boost: { ...base, coffee: { ...base.coffee, cups: 1, boost: 0.7 } },
  'boost-double': { ...base, coffee: { ...base.coffee, cups: 3, boost: 0.7 } },
  wobbly: { ...base, coffee: { ...base.coffee, cups: 3, boost: 0, wobbly: true } },
};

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
  wear: record('wear'),
  pause: record('pause'),
  toggleMute: record('toggleMute'),
};

function EyesDev() {
  const [name, setName] = useState(location.hash.slice(1) || 'open');
  useEffect(() => {
    const onHash = () => setName(location.hash.slice(1));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const state = cases[name] ?? cases.open;
  return (
    <>
      <OpenCloseUp state={state} actions={actions} />
      <Eyelids state={state} actions={actions} />
      <Hud state={state} />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<EyesDev />);
