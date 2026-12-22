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
const washer: GameState = { ...base, room: 'laundry', openStation: 'washer' };
const kitchen: GameState = { ...base, room: 'kitchen' };
const cases: Record<string, GameState> = {
  laptop: desk,
  'laptop-focus': { ...desk, focus: 1 },
  'laptop-golden': { ...desk, focus: 0.6, golden: { key: 'J', left: 0.6 } },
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
  'stove-empty': { ...base, room: 'kitchen', openStation: 'stove', hunger: 30 },
  'stove-water': { ...base, room: 'kitchen', openStation: 'stove', cooking: { step: 'water', progress: 0 } },
  'stove-heating': { ...base, room: 'kitchen', openStation: 'stove', cooking: { step: 'boiling', progress: 0.4 } },
  'stove-boiled': { ...base, room: 'kitchen', openStation: 'stove', cooking: { step: 'boiling', progress: 1 }, groceries: { noodles: true, egg: true, veggies: true } },
  'stove-noodles': { ...base, room: 'kitchen', openStation: 'stove', cooking: { step: 'noodles', progress: 0.6 } },
  'stove-ready': { ...base, room: 'kitchen', openStation: 'stove', cooking: { step: 'ready', progress: 1 } },
  'laptop-submitted': { ...desk, work: 100, savedWork: 100, hardCopy: { step: 'ready', progress: 0 } },
  'laptop-printing': { ...desk, work: 100, savedWork: 100, hardCopy: { step: 'printing', progress: 0.3 } },
  'desktop-carrying': { ...desk, work: 100, savedWork: 100, hardCopy: { step: 'carrying', progress: 1 } },
  'desktop-stapled': { ...desk, work: 100, savedWork: 100, hardCopy: { step: 'stapled', progress: 1 } },
  'printer-idle': { ...base, openStation: 'printer' },
  'printer-printing': { ...base, openStation: 'printer', hardCopy: { step: 'printing', progress: 0.5 } },
  'printer-no-power': { ...base, openStation: 'printer', disaster: 'power_cut', powerOn: false, hardCopy: { step: 'printing', progress: 0.5 } },
  'printer-printed': { ...base, openStation: 'printer', hardCopy: { step: 'printed', progress: 1 } },
  'stove-no-food': { ...kitchen, openStation: 'stove', cooking: { step: 'boiling', progress: 1 } },
  'fridge-full': { ...kitchen, openStation: 'fridge' },
  'fridge-some': { ...kitchen, openStation: 'fridge', groceries: { noodles: true, egg: false, veggies: false } },
  'fridge-done': { ...kitchen, openStation: 'fridge', groceries: { noodles: true, egg: true, veggies: true } },
  'sink-none': { ...kitchen, openStation: 'sink' },
  'sink-dirty': { ...kitchen, openStation: 'sink', dishes: { step: 'dirty', progress: 0 } },
  'sink-soaking': { ...kitchen, openStation: 'sink', dishes: { step: 'in_sink', progress: 0 } },
  'sink-scrubbing': { ...kitchen, openStation: 'sink', dishes: { step: 'in_sink', progress: 0.5 } },
  'sink-clean': { ...kitchen, openStation: 'sink', dishes: { step: 'clean', progress: 1 } },
  'plant-dry': { ...base, openStation: 'plant' },
  'plant-pouring': { ...base, openStation: 'plant', plant: { step: 'dry', progress: 0.67 } },
  'plant-watered': { ...base, openStation: 'plant', plant: { step: 'watered', progress: 1 } },
  'cat-hungry': { ...washer, openStation: 'cat' },
  'cat-tin': { ...washer, openStation: 'cat', cat: { step: 'tin_open' } },
  'cat-fed': { ...washer, openStation: 'cat', cat: { step: 'fed' } },
  'bin-full': { ...kitchen, openStation: 'bin' },
  'bin-tied': { ...kitchen, openStation: 'bin', trash: { step: 'tied' } },
  'bin-gone': { ...kitchen, openStation: 'bin', trash: { step: 'carrying' } },
  'coffee-empty': { ...kitchen, openStation: 'coffee' },
  'coffee-brewing': { ...kitchen, openStation: 'coffee', coffee: { ...base.coffee, step: 'brewing', progress: 0.5 } },
  'coffee-ready': { ...kitchen, openStation: 'coffee', coffee: { ...base.coffee, step: 'ready', progress: 1 } },
  'coffee-third': { ...kitchen, openStation: 'coffee', coffee: { ...base.coffee, step: 'ready', progress: 1, cups: 2 } },
  'coffee-finished': { ...kitchen, openStation: 'coffee', coffee: { ...base.coffee, cups: 3, boost: 0.8 } },
  'washer-empty': { ...washer, washing: { step: 'empty', progress: 0 } },
  'washer-loaded': { ...washer, washing: { step: 'loaded', progress: 0 } },
  'washer-soaped': { ...washer, washing: { step: 'soaped', progress: 0 } },
  'washer-running': { ...washer, washing: { step: 'running', progress: 0.4 } },
  'washer-no-power': { ...washer, disaster: 'power_cut', powerOn: false, washing: { step: 'running', progress: 0.4 } },
  'washer-done': { ...washer, washing: { step: 'done', progress: 1 } },
  'washer-finished': { ...washer, tasks: washer.tasks.map((t) => (t.id === 'laundry' ? { ...t, done: true } : t)) },
  'door-knock': { ...base, openStation: 'door', knock: { left: 0.65 } },
  'door-neighbour': { ...base, openStation: 'door', visitor: 'neighbour' },
  'door-flatmate': { ...base, openStation: 'door', visitor: 'flatmate', chargerTaken: 0.85 },
  'door-quiet': { ...base, openStation: 'door' },
  'hud-knock': { ...base, openStation: null, knock: { left: 0.65 } },
  'hud-distracted': { ...base, openStation: null, distracted: 0.55 },
  'hud-storm': { ...base, openStation: null, twist: 'storm' },
  'hud-party': { ...base, openStation: null, twist: 'party' },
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
