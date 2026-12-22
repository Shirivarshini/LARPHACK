import type { GameHandle, GameState } from '../types/game';

// Stand-in for the engine's createGame until Gate #1.
const RUN_SECONDS = 150;

export const titleState: GameState = {
  phase: 'title',
  paused: false,
  muted: false,
  nights: [],
  totals: { played: 0, survived: 0, dodged: 0, slapped: 0, cooked: 0 },
  bestStreak: 0,
  winStreak: 0,
  excuses: [],
  unlocks: [],
  look: { hoodie: null, poster: null, lamp: null },
  secondDisaster: null,
  rage: 0,
  twist: null,
  knock: null,
  visitor: null,
  slapTime: 0,
  slapped: false,
  chargerTaken: 0,
  distracted: 0,
  timeLeft: RUN_SECONDS,
  clock: '10:00 PM',
  work: 0,
  savedWork: 0,
  battery: 100,
  charging: false,
  powerOn: true,
  wifiOn: true,
  disaster: null,
  prompt: null,
  murphy: null,
  result: null,
  room: 'bedroom',
  openStation: null,
  focus: 0,
  golden: null,
  hunger: 100,
  energy: 80,
  sleeping: false,
  eyelids: 0,
  coffee: { step: 'empty', progress: 0, cups: 0, boost: 0, wobbly: false },
  stamina: 100,
  dish: 'noodles',
  groceries: { noodles: false, rice: false, egg: false, veggies: false, bread: false, cheese: false, tomato: false },
  dishes: { step: 'none', progress: 0 },
  plant: { step: 'dry', progress: 0 },
  cat: { step: 'hungry' },
  trash: { step: 'full' },
  tasks: [
    { id: 'submit', label: 'Submit the assignment', hint: 'Write it on the laptop', done: false },
    { id: 'hardcopy', label: 'Hand in a hard copy', hint: 'After you submit', done: false },
    { id: 'dinner', label: 'Eat dinner', hint: 'Take food from the fridge', done: false },
    { id: 'dishes', label: 'Wash the dishes', hint: 'After dinner', done: false },
    { id: 'laundry', label: 'Do the laundry', hint: 'Load the washing machine', done: false },
  ],
  cooking: { step: 'empty', progress: 0, turns: 0, canTurn: false },
  washing: { step: 'empty', progress: 0 },
  router: 'on',
  hardCopy: { step: 'locked', progress: 0 },
};

export const playingState: GameState = {
  ...titleState,
  phase: 'playing',
  timeLeft: 62,
  clock: '11:10 PM',
  work: 64,
  savedWork: 41,
  battery: 18,
  powerOn: false,
  disaster: 'power_cut',
  prompt: { station: 'breaker', label: 'Hold E to restore power', progress: 0.45 },
  murphy: { line: 'You were going to charge it later. It is later.', source: 'rules' },
};

export const endedState: GameState = {
  ...playingState,
  phase: 'ended',
  timeLeft: 0,
  clock: '11:59 PM',
  disaster: null,
  prompt: null,
  result: { won: false, finalWork: 64, costliest: 'file_crash', workLost: 23, habit: 'save_often', tasks: titleState.tasks, ragePoints: 0, excuse: 'almost', newExcuse: true, newUnlocks: [], place: null, date: 0 },
};

export function createMockGame(initial: GameState = titleState): GameHandle {
  let state = initial;
  const listeners = new Set<() => void>();
  const set = (next: GameState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    actions: {
      start: () => set(playingState),
      toTitle: () => set(titleState),
      open: (station) => set({ ...state, openStation: station }),
      close: () => set({ ...state, openStation: null }),
      act: () => {},
      hold: () => {},
      wear: () => {},
      pause: () => {},
      toggleMute: () => {},
    },
    destroy: () => listeners.clear(),
  };
}
