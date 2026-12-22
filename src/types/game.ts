// FROZEN CONTRACT: changes need a yes from both people. See CONTRACT_NOTES.md.

export type GamePhase = 'title' | 'playing' | 'ended';
export type DisasterId = 'power_cut' | 'wifi_down' | 'file_crash';
export type StationId = 'desk' | 'charger' | 'breaker' | 'router' | 'printer' | 'bed' | 'plant' | 'stove' | 'fridge' | 'sink' | 'bin' | 'coffee' | 'door'
  | 'washer' | 'cat' | 'chute';
export type RoomId = 'bedroom' | 'kitchen' | 'laundry';
export type TaskId = 'submit' | 'hardcopy' | 'dinner' | 'dishes' | 'laundry' | 'plant' | 'cat' | 'trash';
export type TwistId = 'storm' | 'party';
export type VisitorId = 'neighbour' | 'flatmate';
export type DishId = 'noodles' | 'rice' | 'toastie';
export type IngredientId = 'noodles' | 'rice' | 'egg' | 'veggies' | 'bread' | 'cheese' | 'tomato';
/** One finished night on the list of best nights. */
export interface Night {
  score: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'F';
  date: number; // milliseconds, also tells nights apart
  twist: TwistId | null;
}
/** Counted over every night ever played. */
export interface Totals {
  played: number;
  survived: number;
  dodged: number;
  slapped: number;
  cooked: number;
}
export type ExcuseId =
  | 'never_filed' | 'dead_laptop' | 'file_ate_it' | 'power_company' | 'wifi_gone' | 'overslept' | 'starving'
  | 'almost' | 'barely_started';
export type UnlockId = 'poster_cat' | 'poster_space' | 'hoodie_teal' | 'hoodie_gold' | 'lamp_rose' | 'lamp_mint';
/** What is on show in the flat. null is the ordinary one. */
export interface Look {
  hoodie: UnlockId | null;
  poster: UnlockId | null;
  lamp: UnlockId | null;
}
export type HabitId = 'save_often' | 'charge_early' | 'submit_early';

export type StationAction =
  | 'save' | 'reopen' | 'print' | 'staple' | 'file_copy' | 'golden' // desk
  | 'take_pages' // printer
  | 'plug_charger' // charger
  | 'flip_breaker' // breaker
  | 'router_unplug' | 'router_plug' // router
  | `take_${IngredientId}` // fridge. Only tonight's ingredients can be taken
  | 'prep' | 'stove_on' | 'add_food' | 'turn' | 'eat' // stove. prep is water, oil or butter, turn is a stir or a flip
  | 'put_in_sink' | 'scrub' // sink
  | 'water_plant' // plant
  | 'brew_coffee' | 'drink_coffee' // coffee
  | 'answer_door' | 'slap' // door
  | 'blink' // anywhere, to keep tired eyes open
  | 'open_tin' | 'fill_bowl' // cat
  | 'tie_bag' | 'take_bag' // bin
  | 'load' | 'add_soap' | 'start_wash' | 'collect'; // washer

export interface GameResult {
  won: boolean;
  finalWork: number; // 0-100
  costliest: DisasterId | 'dead_battery' | null;
  workLost: number; // percentage points
  habit: HabitId;
  tasks: { id: TaskId; label: string; done: boolean }[]; // how the to-do list ended
  ragePoints: number; // earned by getting through Murphy's rages
  excuse: ExcuseId | null; // the card this loss is worth. null after a win
  newExcuse: boolean; // the first time this card was earned
  newUnlocks: UnlockId[]; // earned tonight
  place: number | null; // on the list of best nights, 1 to 10
  date: number; // finds tonight on that list
}

export interface GameState {
  phase: GamePhase;
  paused: boolean;
  muted: boolean;
  nights: Night[]; // the ten best, best first
  totals: Totals;
  bestStreak: number;
  winStreak: number; // nights survived in a row before this one
  excuses: ExcuseId[]; // cards collected so far
  unlocks: UnlockId[];
  look: Look;
  timeLeft: number; // real seconds
  clock: string; // "11:42 PM"
  work: number; // 0-100
  savedWork: number; // 0-100
  battery: number; // 0-100
  charging: boolean;
  powerOn: boolean;
  wifiOn: boolean;
  disaster: DisasterId | null;
  secondDisaster: DisasterId | null; // only while Murphy rages, on top of `disaster`
  rage: number; // 0-1, filled by dodges. At 1 the next strike is two disasters
  twist: TwistId | null; // tonight's rule: a storm cuts power more often, a party makes sleep slower
  knock: { left: number } | null; // someone is at the door. left runs 1 to 0
  visitor: VisitorId | 'someone' | null; // while the door is open. 'someone' is a dark shape: slap now or find out
  slapTime: number; // 1 to 0, how long the dark shape can still be slapped
  slapped: boolean; // the visitor on screen got slapped
  chargerTaken: number; // 1 to 0, how long until the flatmate brings it back
  distracted: number; // 1 to 0. An ignored knock stops the writing streak from building
  prompt: { station: StationId; label: string; progress: number } | null; // progress 0-1
  murphy: { line: string; source: 'ai' | 'rules' } | null;
  result: GameResult | null; // set only when ended

  room: RoomId;
  openStation: StationId | null; // which 2D close-up to show
  focus: number; // 0-1, how full the writing streak is
  golden: { key: string; left: number } | null; // hit this letter for a burst of work; left runs 1 to 0
  hunger: number; // 0-100, 100 is full
  energy: number; // 0-100, refilled by sleeping. More energy means faster work
  sleeping: boolean;
  eyelids: number; // 0 is wide open. At 1 he has nodded off where he stands
  coffee: {
    step: 'empty' | 'brewing' | 'ready';
    progress: number; // 0-1, while brewing
    cups: number; // drunk tonight, 3 at most
    boost: number; // 1 to 0, how much of the last cup's kick is left
    wobbly: boolean; // the third cup has worn off badly
  };
  stamina: number; // 0-100, spent by sprinting
  tasks: { id: TaskId; label: string; hint: string; done: boolean }[]; // hint is the next step
  dish: DishId; // tonight's dinner. Its steps are in src/dishes.ts
  groceries: Record<IngredientId, boolean>; // taken from the fridge
  /** progress 0-1. heating at 1 waits for the food. In cooking it stops at each stir or flip until `turn`. */
  cooking: { step: 'empty' | 'prepped' | 'heating' | 'cooking' | 'ready'; progress: number; turns: number; canTurn: boolean };
  washing: { step: 'empty' | 'loaded' | 'soaped' | 'running' | 'done'; progress: number }; // progress 0-1
  dishes: { step: 'none' | 'dirty' | 'in_sink' | 'clean'; progress: number }; // progress 0-1, while scrubbing
  plant: { step: 'dry' | 'watered'; progress: number }; // progress 0-1, while pouring
  cat: { step: 'hungry' | 'tin_open' | 'fed' };
  trash: { step: 'full' | 'tied' | 'carrying' | 'gone' };
  router: 'on' | 'unplugged' | 'restarting';
  hardCopy: {
    step: 'locked' | 'ready' | 'printing' | 'printed' | 'carrying' | 'stapled' | 'filed';
    progress: number; // 0-1, while printing
  };
}

export interface GameActions {
  pause(on: boolean): void; // ignored unless a night is being played
  toggleMute(): void;
  wear(item: UnlockId): void; // puts an unlocked thing on show, or takes it away again
  start(): void; // also "One more night?"
  toTitle(): void;

  open(station: StationId): void; // the character walks there first
  close(): void;
  act(action: StationAction): void; // ignored if it isn't possible right now
  hold(action: 'write' | 'submit' | null): void; // null when the button is released
}

export interface GameHandle {
  getState(): Readonly<GameState>;
  subscribe(listener: () => void): () => void;
  actions: GameActions;
  destroy(): void;
}

export type CreateGame = (canvas: HTMLCanvasElement) => GameHandle;
