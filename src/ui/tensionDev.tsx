// Test page for RageMeter and FinalMinute. Pick a case in the address: /tension-dev.html#rage-full
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { GameActions, GameState } from '../types/game';
import { OpenCloseUp } from './closeups';
import { FinalMinute } from './FinalMinute';
import { Hud } from './Hud';
import { titleState } from './mockState';
import '../styles/hud.css';

const base: GameState = {
  ...titleState,
  phase: 'playing',
  timeLeft: 95,
  clock: '11:32 PM',
  work: 68,
  savedWork: 50,
  battery: 62,
  energy: 54,
  openStation: 'desk',
  prompt: { station: 'desk', label: 'Hold E to work, Q to save', progress: 0.68 },
};

const cases: Record<string, GameState> = {
  'rage-low': { ...base, rage: 0.34 },
  'rage-high': { ...base, rage: 0.7 },
  'rage-full': { ...base, rage: 1 },
  'rage-double': {
    ...base,
    rage: 1,
    wifiOn: false,
    disaster: 'wifi_down',
    secondDisaster: 'file_crash',
  },
  minute: { ...base, timeLeft: 55, clock: '11:58 PM' },
  'last-15': { ...base, timeLeft: 14, clock: '11:58 PM' },
  'last-5': { ...base, timeLeft: 5, clock: '11:58 PM' },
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

function TensionDev() {
  const [name, setName] = useState(location.hash.slice(1) || 'rage-low');
  useEffect(() => {
    const onHash = () => setName(location.hash.slice(1));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const state = cases[name] ?? cases['rage-low'];
  return (
    <>
      <OpenCloseUp state={state} actions={actions} />
      <FinalMinute timeLeft={state.timeLeft} playing={state.phase === 'playing'} />
      <Hud state={state} />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<TensionDev />);
