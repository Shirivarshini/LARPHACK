import type { GameHandle, GameState } from '../types/game';

// Stand-in for the engine's createGame until Gate #1.
const RUN_SECONDS = 150;

export const titleState: GameState = {
  phase: 'title',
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
  hunger: 100,
  tasks: [
    { id: 'submit', label: 'Submit the assignment', done: false },
    { id: 'hardcopy', label: 'Hand in a hard copy', done: false },
    { id: 'dinner', label: 'Eat dinner', done: false },
    { id: 'laundry', label: 'Do the laundry', done: false },
  ],
  cooking: { step: 'empty', progress: 0 },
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
  result: { won: false, finalWork: 64, costliest: 'file_crash', workLost: 23, habit: 'save_often' },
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
    },
    destroy: () => listeners.clear(),
  };
}
