// FROZEN CONTRACT: changes need a yes from both people. See CONTRACT_NOTES.md.

export type GamePhase = 'title' | 'playing' | 'ended';
export type DisasterId = 'power_cut' | 'wifi_down' | 'file_crash';
export type StationId = 'desk' | 'charger' | 'breaker' | 'router';
export type HabitId = 'save_often' | 'charge_early' | 'submit_early';

export interface GameResult {
  won: boolean;
  finalWork: number; // 0-100
  costliest: DisasterId | 'dead_battery' | null;
  workLost: number; // percentage points
  habit: HabitId;
}

export interface GameState {
  phase: GamePhase;
  timeLeft: number; // real seconds
  clock: string; // "11:42 PM"
  work: number; // 0-100
  savedWork: number; // 0-100
  battery: number; // 0-100
  charging: boolean;
  powerOn: boolean;
  wifiOn: boolean;
  disaster: DisasterId | null; // one at a time
  prompt: { station: StationId; label: string; progress: number } | null; // progress 0-1
  murphy: { line: string; source: 'ai' | 'rules' } | null;
  result: GameResult | null; // set only when ended
}

export interface GameActions {
  start(): void; // also "One more night?"
  toTitle(): void;
}

export interface GameHandle {
  getState(): Readonly<GameState>;
  subscribe(listener: () => void): () => void;
  actions: GameActions;
  destroy(): void;
}

export type CreateGame = (canvas: HTMLCanvasElement) => GameHandle;
