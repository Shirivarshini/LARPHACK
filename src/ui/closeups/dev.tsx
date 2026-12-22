// Test page for the close-ups. Pick a case in the address: /closeups-dev.html#laptop-crashed
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { GameActions, GameState } from '../../types/game';
import { Hud } from '../Hud';
import { titleState } from '../mockState';
import { OpenCloseUp } from './index';
import '../../styles/hud.css';

const base: GameState = { ...titleState, phase: 'playing', clock: '10:48 PM', work: 46, savedWork: 30, battery: 55 };
const desk: GameState = { ...base, openStation: 'desk', prompt: { station: 'desk', label: 'Hold E to work, Q to save', progress: 0.46 } };
const cases: Record<string, GameState> = {
  laptop: desk,
  'laptop-crashed': { ...desk, disaster: 'file_crash', work: 30, prompt: { station: 'desk', label: 'Press E to reopen the file', progress: 0 } },
  'laptop-ready': { ...desk, work: 100, savedWork: 90, prompt: { station: 'desk', label: 'Hold E to submit', progress: 0.4 } },
  'laptop-offline': { ...desk, work: 100, savedWork: 100, disaster: 'wifi_down', wifiOn: false, prompt: { station: 'desk', label: 'No Wi-Fi. Fix the router', progress: 0 } },
  'laptop-dead': { ...desk, battery: 0, work: 30, prompt: { station: 'desk', label: 'Laptop is dead. Charge it', progress: 0 } },
  breaker: { ...base, openStation: 'breaker' },
  'breaker-tripped': { ...base, openStation: 'breaker', disaster: 'power_cut', powerOn: false },
  charger: { ...base, openStation: 'charger', battery: 18 },
  'charger-charging': { ...base, openStation: 'charger', charging: true },
  'charger-no-power': { ...base, openStation: 'charger', disaster: 'power_cut', powerOn: false },
  router: { ...base, openStation: 'router' },
  'router-down': { ...base, openStation: 'router', disaster: 'wifi_down', wifiOn: false },
  'router-unplugged': { ...base, openStation: 'router', disaster: 'wifi_down', wifiOn: false, router: 'unplugged' },
  'router-restarting': { ...base, openStation: 'router', disaster: 'wifi_down', wifiOn: false, router: 'restarting' },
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
};

function Dev() {
  const [name, setName] = useState(location.hash.slice(1) || 'laptop');
  useEffect(() => {
    const onHash = () => setName(location.hash.slice(1));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const state = cases[name] ?? desk;
  return (
    <>
      <OpenCloseUp state={state} actions={actions} />
      <Hud state={state} />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Dev />);
