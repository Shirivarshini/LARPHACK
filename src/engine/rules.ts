// The game's rules, with no drawing, sound or keyboard code, so they can be tested alone.
import { DISH_IDS, DISHES } from '../dishes';
import type {
  DishId, DisasterId, ExcuseId, GameResult, GameState, IngredientId, Look, RoomId, StationAction, StationId, TaskId, TwistId, VisitorId,
} from '../types/game';
import type { Progress } from '../progress';
import {
  boredLine, chooseDisaster, ignoredLine, openingLine, printedLine, rageLine, slapLine, stillMakesSense, submittedLine, sulkLine, warningLine,
} from './murphy';
import type { Habits, Suggestion } from './murphy';
import { tauntFor } from './taunts';
import type { TauntKind } from './taunts';

export const RUN_SECONDS = 300;
const START_MINUTES = 22 * 60; // 10:00 PM
const NIGHT_MINUTES = 119; // to 11:59 PM

// Work
const WORK_RATE = 0.6; // percent per second, before the focus streak
const STREAK_BONUS = 1; // a full streak works 2x as fast
export const STREAK_SECONDS = 12; // time to build a full streak

// Golden sentence: a letter flashes while writing
const GOLDEN_KEYS = 'GHJKLUIO'; // free for the other hand while one holds E
const GOLDEN_WORK = 3; // percent for a hit
const GOLDEN_SECONDS = 2; // to hit it
const GOLDEN_WAIT = 7; // seconds of writing between two, at least
const GOLDEN_WAIT_EXTRA = 4; // plus up to this much, so it can't be timed
const GOLDEN_GRACE = 1.2; // a mouse player has to let go of Write to click it

const SUBMIT_SECONDS = 4;
const PRINT_SECONDS = 6;

// Battery
const BATTERY_START = 60;
const BATTERY_DRAIN = 0.8; // per second
const CHARGE_RATE = 3; // per second, before drain
const CHARGE_SECONDS = 20;
const REBOOT_BATTERY = 10; // a dead laptop needs this much to turn back on

// Hunger and cooking
const HUNGER_START = 70;
const HUNGER_DRAIN = 0.3; // per second
const HUNGRY_AT = 25; // below this, work goes at half speed
const MEAL = 60;
const SCRUBS = 4; // clicks to clean the dishes

// Chores that change from night to night. Dinner is always on the list.
const EXTRA_CHORES: TaskId[] = ['dishes', 'laundry', 'plant', 'cat', 'trash'];
const EXTRAS_A_NIGHT = 3;
const POURS = 3; // clicks to water the plant

// Energy and sleep
const ENERGY_START = 60;
const ENERGY_DRAIN = 0.2; // per second
const SLEEP_RATE = 9; // per second, so a five second nap is worth 45
const AWAKE_AT = 95; // too rested to sleep
export const TIRED_AT = 25;

// Tired eyes: they close below TIRED_AT, unless you keep blinking
const EYES_CLOSE_SECONDS = 9;
const BLINK = 0.6; // how far the first blink opens them
const BLINK_FADE = 0.8; // each one after that helps less
const DOZE_SECONDS = 5;
const DOZE_ENERGY = 15;

// Coffee
const MAX_CUPS = 3;
const BREW_SECONDS = 4;
const COFFEE_ENERGY = 25;
const BOOST_SECONDS = 20;
const WOBBLE_SECONDS = 15; // after the last cup

// Sprinting
const SPRINT_SPEED = 1.7;
const STAMINA_DRAIN = 22; // per second
const STAMINA_REFILL = 16;
const WINDED_UNTIL = 25; // after running out, wait for this much

// Laundry
const WASH_SECONDS = 20; // long enough to go back and write

// Murphy
const FIRST_STRIKE = 30; // act 1 is calm
const LAST_STRETCH = 215; // act 3 starts here
const STRIKE_GAP = 25;
const LAST_STRETCH_GAP = 18;
const MAX_POWER_CUTS = 2; // a night
const POWER_CUT_GAP = 75; // seconds between two of them
const NOTHING_TO_BREAK_WAIT = 6; // seconds before Murphy looks again
const CALM_SECONDS = 8; // always some peace after a disaster ends
export const WARNING_SECONDS = 3;
const ASK_AI_SECONDS = 7; // longer than the AI's 5.5s limit
const SELF_REPAIR_SECONDS = 20; // power and Wi-Fi come back by themselves
const DODGE_UNSAVED = 2; // this little unsaved work isn't worth crashing
const LINE_SECONDS = 4;
const FIRST_TAUNT = 12;
const TAUNT_GAP = 14; // seconds between jokes about how you live
const ROUTER_RESTART = 2.5; // seconds for the lights to come back
const FIX_AT: Record<DisasterId, StationId> = {
  power_cut: 'breaker',
  wifi_down: 'router',
  file_crash: 'desk',
};

// Rage: dodging makes Murphy angrier, until he breaks two things at once
const RAGE_PER_DODGE = 1 / 2;
const RAGE_POINTS = 200; // double points for getting through it

// One rule a night
const STORM_POWER_CUTS = 4;
const STORM_GAP = 40;
const STORM_HASTE = 0.45; // its power cuts come on top of the other strikes, not instead of them
const PARTY_SLEEP = 0.55; // how well you sleep through it

// Every night survived in a row brings the strikes closer together
const STREAK_HASTE = 0.06;
const MAX_HASTE_NIGHTS = 5;

// The door
const FIRST_KNOCK = 45; // the first one comes in the minute after this
const SECOND_KNOCK = 140;
const KNOCK_SPREAD = 60;
const SECOND_KNOCK_CHANCE = 0.6;
const QUIET_END = 60; // nobody calls in the last minute
const AFTER_KNOCK = 4; // seconds before Murphy may strike again
const KNOCK_SECONDS = 10; // to answer
const DARK_SECONDS = 1.5; // the shape at the door can be slapped this long, before you see who it is
const VISIT_SECONDS = 4; // they say their piece and go
const SNACK = 30;
const CHARGER_AWAY = 25;
const DISTRACTED_SECONDS = 15; // an ignored knock stays in your head

const REACH = 0.9;
export const POWER_BANK = { x: 7.2, y: 5.2, reach: 0.5, battery: 25 };

/** Where to stand to use each object, and which way to face. */
export const STATIONS: { id: StationId; room: RoomId; x: number; y: number; facing: number }[] = [
  { id: 'desk', room: 'bedroom', x: 4.3, y: 1.6, facing: Math.PI },
  { id: 'charger', room: 'bedroom', x: 6, y: 1.2, facing: Math.PI },
  { id: 'breaker', room: 'bedroom', x: 0.75, y: 0.5, facing: Math.PI },
  { id: 'router', room: 'bedroom', x: 7.2, y: 1.4, facing: Math.PI },
  { id: 'printer', room: 'bedroom', x: 1.35, y: 1.9, facing: -Math.PI / 2 },
  { id: 'bed', room: 'bedroom', x: 2.2, y: 3.45, facing: 0 },
  { id: 'plant', room: 'bedroom', x: 6.2, y: 4.75, facing: 0 },
  { id: 'door', room: 'bedroom', x: 0.6, y: 3.25, facing: -Math.PI / 2 },
  { id: 'stove', room: 'kitchen', x: 1.5, y: 2.65, facing: -Math.PI / 2 },
  { id: 'fridge', room: 'kitchen', x: 1.5, y: 0.85, facing: -Math.PI / 2 },
  { id: 'sink', room: 'kitchen', x: 1.5, y: 4.6, facing: -Math.PI / 2 },
  { id: 'coffee', room: 'kitchen', x: 1.5, y: 5.5, facing: -Math.PI / 2 },
  { id: 'bin', room: 'kitchen', x: 7.1, y: 1.25, facing: Math.PI },
  { id: 'cat', room: 'laundry', x: 2.3, y: 4.45, facing: 0 },
  { id: 'chute', room: 'laundry', x: 6.9, y: 0.5, facing: Math.PI },
  { id: 'washer', room: 'laundry', x: 2.15, y: 1.6, facing: Math.PI },
];

/** Where the player is. */
export interface Position {
  room: RoomId;
  x: number;
  y: number;
}

export interface Controls {
  hold: 'write' | 'submit' | null; // what is being held down in the laptop close-up
  actions: StationAction[]; // one-off actions since the last step
}

/** Things that just happened, for sound effects. */
export type GameEvent =
  | 'warning' | 'strike' | 'dodge' | 'fixed'
  | 'open' | 'submit' | 'print' | 'staple' | 'cook' | 'eat' | 'take' | 'meow' | 'scrub' | 'sleep' | 'wake' | 'laundry' | 'wash' | 'save' | 'charge' | 'pickup' | 'dead' | 'win' | 'lose' | 'slam'
  | 'slap' | 'knock' | 'answer' | 'snack' | 'borrowed' | 'ignored' | 'rage' | 'rage_over'
  | 'bonk' | 'startle'
  | 'golden' | 'golden_hit' | 'golden_miss' | 'brew' | 'sip' | 'blink' | 'doze';

/** Everything the rules track. The UI only ever sees the GameState made by toState(). */
export interface Run {
  elapsed: number;
  work: number;
  savedWork: number;
  streak: number; // seconds of unbroken work, up to STREAK_SECONDS
  working: boolean;
  golden: { key: string; left: number } | null; // seconds left
  untilGolden: number; // seconds of writing until the next one
  streakGrace: number; // seconds the streak survives without writing
  battery: number;
  laptopOn: boolean;
  chargeLeft: number; // seconds of charge still to come
  bankTaken: boolean;
  hunger: number;
  dish: DishId;
  cooking: { step: GameState['cooking']['step']; progress: number; turns: number };
  dinnerDone: boolean;
  groceries: GameState['groceries'];
  dishes: GameState['dishes'];
  energy: number;
  sleeping: boolean;
  eyelids: number;
  blinks: number; // since he last felt awake
  dozeLeft: number; // seconds until he wakes up
  coffee: { step: 'empty' | 'brewing' | 'ready'; progress: number; cups: number };
  boostLeft: number; // seconds
  wobbleLeft: number;
  stamina: number;
  winded: boolean; // ran out of stamina and still catching breath
  lastPowerCut: number;
  nextTaunt: number;
  taunts: Set<TauntKind>; // each joke is told once a night
  chores: TaskId[]; // tonight's extras
  plant: GameState['plant'];
  cat: GameState['cat'];
  trash: GameState['trash'];
  washing: GameState['washing'];
  laundryDone: boolean;
  room: RoomId;
  station: StationId | null; // the object within reach
  openStation: StationId | null; // the close-up on screen
  router: GameState['router'];
  routerLeft: number; // seconds until the router is back
  hardCopy: GameState['hardCopy'];
  holdTime: number; // seconds Submit has been held
  warning: { id: DisasterId; second: DisasterId | null; left: number } | null;
  disaster: DisasterId | null;
  disasterAge: number;
  secondDisaster: DisasterId | null; // only in a rage. It moves up to `disaster` once that is fixed
  rage: number; // 0-1
  raging: boolean; // the warning or disaster under way is a rage
  ragePoints: number;
  twist: TwistId | null;
  knock: { by: VisitorId; left: number } | null; // seconds left
  knocks: number[]; // when they come tonight
  visitor: VisitorId | null;
  darkLeft: number; // seconds until you can see who it is
  slapped: boolean;
  slaps: number;
  visitorLeft: number; // seconds until they go
  chargerTaken: number; // seconds
  distracted: number; // seconds
  dozes: number;
  winStreak: number; // nights survived before this one
  look: Look;
  nextStrike: number;
  strikes: Record<DisasterId, number>;
  lastStrike: DisasterId | null;
  dodges: number;
  savedAt: number; // when Q last saved something
  suggestion: Suggestion | null; // the AI's idea for the next strike, if it answered in time
  line: { text: string; left: number; source: 'ai' | 'rules' } | null;
  workLost: number;
  cost: Record<DisasterId | 'dead_battery', number>; // rough seconds lost to each
  events: GameEvent[]; // emptied by the caller
  won: boolean | null; // null while playing
}

const goldenWait = () => GOLDEN_WAIT + Math.random() * GOLDEN_WAIT_EXTRA;

/** Picks tonight's extra chores, never the same set as last night. */
function pickChores(previous: GameResult | null): TaskId[] {
  const before = previous?.tasks.map(({ id }) => id) ?? [];
  for (;;) {
    const left = [...EXTRA_CHORES];
    const picked = Array.from({ length: EXTRAS_A_NIGHT }, () => left.splice(Math.floor(Math.random() * left.length), 1)[0]);
    if (picked.some((id) => !before.includes(id))) return EXTRA_CHORES.filter((id) => picked.includes(id));
  }
}

function pickKnocks(): number[] {
  const at = (from: number) => from + Math.random() * KNOCK_SPREAD;
  return Math.random() < SECOND_KNOCK_CHANCE ? [at(FIRST_KNOCK), at(SECOND_KNOCK)] : [at(FIRST_KNOCK)];
}
const pickDish = (last: DishId | null): DishId => {
  const others = DISH_IDS.filter((id) => id !== last);
  return others[Math.floor(Math.random() * others.length)];
};
const noGroceries = (): GameState['groceries'] => ({
  noodles: false, rice: false, egg: false, veggies: false, bread: false, cheese: false, tomato: false,
});
const pickTwist = (): TwistId => (Math.random() < 0.5 ? 'storm' : 'party');

export const newRun = (
  previous: GameResult | null = null,
  { chores = pickChores(previous), twist = pickTwist(), winStreak = 0, lastDish = null, dish = pickDish(lastDish) }: {
    chores?: TaskId[]; twist?: TwistId | null; winStreak?: number; lastDish?: DishId | null; dish?: DishId;
  } = {},
): Run => ({
  elapsed: 0,
  work: 0,
  savedWork: 0,
  streak: 0,
  working: false,
  golden: null,
  untilGolden: goldenWait(),
  streakGrace: 0,
  battery: BATTERY_START,
  laptopOn: true,
  chargeLeft: 0,
  bankTaken: false,
  hunger: HUNGER_START,
  dish,
  cooking: { step: 'empty', progress: 0, turns: 0 },
  dinnerDone: false,
  groceries: noGroceries(),
  dishes: { step: 'none', progress: 0 },
  energy: ENERGY_START,
  sleeping: false,
  eyelids: 0,
  blinks: 0,
  dozeLeft: 0,
  coffee: { step: 'empty', progress: 0, cups: 0 },
  boostLeft: 0,
  wobbleLeft: 0,
  stamina: 100,
  winded: false,
  lastPowerCut: -Infinity,
  nextTaunt: FIRST_TAUNT,
  taunts: new Set(),
  chores,
  // A chore that isn't on tonight's list starts out done.
  plant: { step: chores.includes('plant') ? 'dry' : 'watered', progress: 0 },
  cat: { step: chores.includes('cat') ? 'hungry' : 'fed' },
  trash: { step: chores.includes('trash') ? 'full' : 'gone' },
  washing: { step: 'empty', progress: 0 },
  laundryDone: !chores.includes('laundry'),
  room: 'bedroom',
  station: null,
  openStation: null,
  router: 'on',
  routerLeft: 0,
  hardCopy: { step: 'locked', progress: 0 },
  holdTime: 0,
  warning: null,
  disaster: null,
  disasterAge: 0,
  secondDisaster: null,
  rage: 0,
  raging: false,
  ragePoints: 0,
  twist,
  knock: null,
  knocks: pickKnocks(),
  visitor: null,
  darkLeft: 0,
  slapped: false,
  slaps: 0,
  visitorLeft: 0,
  chargerTaken: 0,
  distracted: 0,
  dozes: 0,
  winStreak,
  look: { hoodie: null, poster: null, lamp: null },
  nextStrike: FIRST_STRIKE,
  strikes: { power_cut: 0, wifi_down: 0, file_crash: 0 },
  lastStrike: null,
  dodges: 0,
  savedAt: 0,
  suggestion: null,
  line: { text: openingLine(previous), left: LINE_SECONDS + 1, source: 'rules' },
  workLost: 0,
  cost: { power_cut: 0, wifi_down: 0, file_crash: 0, dead_battery: 0 },
  events: [],
  won: null,
});

/** In a rage two things are broken at once. */
export const isBroken = (run: Readonly<Run>, id: DisasterId) => run.disaster === id || run.secondDisaster === id;

const streakSpeed = (run: Run) => 1 + STREAK_BONUS * (run.streak / STREAK_SECONDS);
const isSubmitted = (run: Run) => run.hardCopy.step !== 'locked';
const isHungry = (run: Run) => run.hunger < HUNGRY_AT;
/** Exhausted works at 0.7x, fully rested at 1.3x. */
const energySpeed = (run: Run) => 0.7 + 0.006 * run.energy;
const missing = (run: Run): IngredientId | undefined => DISHES[run.dish].ingredients.find((id) => !run.groceries[id]);
const hasGroceries = (run: Run) => !missing(run);
/** Food stops cooking at each stir or flip until it gets one. */
const turnsAt = (run: Run) => (run.cooking.turns + 1) / (DISHES[run.dish].turns + 1);
const canTurn = (run: Run) =>
  run.cooking.step === 'cooking' && run.cooking.turns < DISHES[run.dish].turns && run.cooking.progress >= turnsAt(run) - 1e-6;

/** Coffee writes 1.5x faster, and the last cup 2x. */
const coffeeSpeed = (run: Run) => (run.boostLeft <= 0 ? 1 : run.coffee.cups === MAX_CUPS ? 2 : 1.5);

/** Spends or refills stamina, and returns how much faster than walking the player may go. */
export function sprint(run: Run, wanted: boolean, moving: boolean, dt: number): number {
  const sprinting = wanted && moving && !run.winded;
  run.stamina = Math.max(0, Math.min(100, run.stamina + (sprinting ? -STAMINA_DRAIN : STAMINA_REFILL) * dt));
  if (run.stamina === 0) run.winded = true;
  else if (run.stamina >= WINDED_UNTIL) run.winded = false;
  return sprinting ? SPRINT_SPEED : 1;
}

function say(run: Run, text: string, seconds = LINE_SECONDS, source: 'ai' | 'rules' = 'rules') {
  run.line = { text, left: seconds, source };
}

export const habitsOf = (run: Run): Habits => ({
  work: run.work,
  savedWork: run.savedWork,
  battery: run.battery,
  laptopOn: run.laptopOn,
  charging: run.chargeLeft > 0,
  strikes: run.strikes,
  last: run.lastStrike,
  secondsLeft: RUN_SECONDS - run.elapsed,
  secondsSinceSave: run.elapsed - run.savedAt,
  dodges: run.dodges,
  submitted: isSubmitted(run),
  canCutPower:
    run.strikes.power_cut < (run.twist === 'storm' ? STORM_POWER_CUTS : MAX_POWER_CUTS) &&
    run.elapsed - run.lastPowerCut >= (run.twist === 'storm' ? STORM_GAP : POWER_CUT_GAP),
});

/** True shortly before a strike, which is when to ask the AI for its idea. */
export const strikeIsNear = (run: Run) =>
  !run.disaster && !run.warning && !isSubmitted(run) && run.nextStrike - run.elapsed <= ASK_AI_SECONDS;

function nearestStation({ room, x, y }: Position): StationId | null {
  let best: StationId | null = null;
  let bestDistance = REACH;
  for (const s of STATIONS) {
    if (s.room !== room) continue;
    const distance = Math.hypot(s.x - x, s.y - y);
    if (distance < bestDistance) {
      best = s.id;
      bestDistance = distance;
    }
  }
  return best;
}

/** Opens the close-up of an object, if the player is standing at it. The bed and the chute work at once instead. */
export function openStation(run: Run, station: StationId) {
  if (run.won !== null || run.station !== station || run.openStation === station) return;
  if (station === 'bed') {
    if (run.sleeping || run.energy >= AWAKE_AT) return;
    run.sleeping = true;
    run.events.push('sleep');
    return;
  }
  if (station === 'chute') {
    if (run.trash.step !== 'carrying') return;
    run.trash = { step: 'gone' };
    run.events.push('fixed');
    return;
  }
  run.openStation = station;
  run.holdTime = 0;
  run.events.push('open');
}

export function closeStation(run: Run) {
  if (run.sleeping) run.events.push('wake');
  run.sleeping = false;
  run.openStation = null;
  if (run.visitor && run.darkLeft > 0) meetVisitor(run); // no dodging them by stepping back
  run.visitor = null; // the door shuts
  run.holdTime = 0;
}

/** What pressing E does inside a close-up, for playing without the mouse. */
export function mainAction(run: Run): StationAction | null {
  switch (run.openStation) {
    case 'desk':
      if (isBroken(run, 'file_crash')) return 'reopen';
      if (run.hardCopy.step === 'ready') return 'print';
      if (run.hardCopy.step === 'carrying') return 'staple';
      return run.hardCopy.step === 'stapled' ? 'file_copy' : null;
    case 'printer':
      return run.hardCopy.step === 'printed' ? 'take_pages' : null;
    case 'door':
      return run.knock ? 'answer_door' : null;
    case 'charger':
      return 'plug_charger';
    case 'breaker':
      return 'flip_breaker';
    case 'router':
      return run.router === 'unplugged' ? 'router_plug' : 'router_unplug';
    case 'stove':
      return cookingAction(run);
    case 'washer':
      return washingAction(run);
    case 'plant':
      return run.plant.step === 'dry' ? 'water_plant' : null;
    case 'cat':
      return run.cat.step === 'hungry' ? 'open_tin' : run.cat.step === 'tin_open' ? 'fill_bowl' : null;
    case 'coffee':
      if (run.coffee.step === 'ready') return 'drink_coffee';
      return run.coffee.step === 'empty' && run.coffee.cups < MAX_CUPS ? 'brew_coffee' : null;
    case 'bin':
      return run.trash.step === 'full' ? 'tie_bag' : run.trash.step === 'tied' ? 'take_bag' : null;
    case 'fridge':
      return hasGroceries(run) ? null : `take_${missing(run)!}`;
    case 'sink':
      return run.dishes.step === 'dirty' ? 'put_in_sink' : run.dishes.step === 'in_sink' ? 'scrub' : null;
    default:
      return null;
  }
}

/** The next cooking step, or null while something is still heating. */
function cookingAction(run: Run): StationAction | null {
  const { cooking } = run;
  switch (cooking.step) {
    case 'empty':
      return 'prep';
    case 'prepped':
      return 'stove_on';
    case 'heating':
      return cooking.progress >= 1 && hasGroceries(run) ? 'add_food' : null;
    case 'cooking':
      return canTurn(run) ? 'turn' : null;
    case 'ready':
      return 'eat';
  }
}

/** The next laundry step, or null while it washes or once there is nothing left to wash. */
function washingAction({ washing, laundryDone }: Run): StationAction | null {
  switch (washing.step) {
    case 'empty':
      return laundryDone ? null : 'load';
    case 'loaded':
      return 'add_soap';
    case 'soaped':
      return 'start_wash';
    case 'running':
      return null;
    case 'done':
      return 'collect';
  }
}

function loseUnsaved(run: Run, cause: 'file_crash' | 'dead_battery') {
  const lost = run.work - run.savedWork;
  run.workLost += lost;
  run.cost[cause] += lost / WORK_RATE;
  run.work = run.savedWork;
}

function endDisaster(run: Run, id: DisasterId) {
  if (run.disaster === id) run.disaster = run.secondDisaster;
  run.secondDisaster = null;
  if (id === 'wifi_down') run.router = 'on';
  run.nextStrike = Math.max(run.nextStrike, run.elapsed + CALM_SECONDS);
  run.events.push('fixed');
  if (!run.disaster) endRage(run);
}

function endRage(run: Run) {
  if (!run.raging) return;
  run.raging = false;
  run.ragePoints += RAGE_POINTS;
  run.events.push('rage_over');
}

/** Being ready when the warning runs out cancels the disaster. */
function dodged(run: Run, id: DisasterId): boolean {
  if (id === 'file_crash') return run.work - run.savedWork < DODGE_UNSAVED;
  return run.station === FIX_AT[id];
}

/** Jokes about hunger, sleep and chores, whenever Murphy isn't busy breaking something. */
function stepTaunts(run: Run) {
  if (run.line || run.warning || run.disaster || run.elapsed < run.nextTaunt) return;
  const taunt = tauntFor(
    {
      hunger: run.hunger,
      energy: run.energy,
      winded: run.winded,
      sleeping: run.sleeping,
      choresDone: tasksOf(run).every(({ id, done }) => done || id === 'submit' || id === 'hardcopy'),
      dishes: run.dishes.step,
      laundry: run.washing.step,
      laundryDone: run.laundryDone,
      work: run.work,
      secondsLeft: RUN_SECONDS - run.elapsed,
    },
    run.taunts,
  );
  if (!taunt) return;
  run.taunts.add(taunt.kind);
  run.nextTaunt = run.elapsed + TAUNT_GAP;
  say(run, taunt.line);
}

function stepMurphy(run: Run, dt: number) {
  if (run.line && (run.line.left -= dt) <= 0) run.line = null;

  if (run.disaster) {
    run.disasterAge += dt;
    for (const id of [run.disaster, run.secondDisaster]) {
      if (!id) continue;
      run.cost[id] += dt;
      if (id === 'file_crash' || run.disasterAge < SELF_REPAIR_SECONDS) continue;
      endDisaster(run, id);
      say(run, boredLine());
    }
  } else if (run.warning) {
    run.warning.left -= dt;
    if (run.warning.left > 0) return;
    const { id, second } = run.warning;
    run.warning = null;
    const hits = [id, second].filter((each) => each !== null && !dodged(run, each)) as DisasterId[];
    if (!hits.length) {
      run.nextStrike = Math.max(run.nextStrike, run.elapsed + CALM_SECONDS);
      run.dodges++;
      run.events.push('dodge');
      say(run, sulkLine());
      if (run.raging) endRage(run);
      else run.rage = Math.min(1, run.rage + RAGE_PER_DODGE);
      return;
    }
    [run.disaster, run.secondDisaster = null] = hits;
    run.disasterAge = 0;
    run.holdTime = 0;
    run.events.push('strike');
    if (isBroken(run, 'power_cut')) run.chargeLeft = 0;
    if (isBroken(run, 'file_crash')) loseUnsaved(run, 'file_crash');
  } else if (run.elapsed >= run.nextStrike && !run.knock && !run.visitor) {
    const habits = habitsOf(run);
    const idea = run.suggestion && stillMakesSense(habits, run.suggestion.id) ? run.suggestion : null;
    const id = idea?.id ?? chooseDisaster(habits);
    run.suggestion = null;
    if (!id) {
      run.nextStrike = run.elapsed + NOTHING_TO_BREAK_WAIT;
      return;
    }
    const others = (Object.keys(FIX_AT) as DisasterId[]).filter((other) => other !== id && stillMakesSense(habits, other));
    const second = run.rage >= 1 && others.length ? others[Math.floor(Math.random() * others.length)] : null;
    for (const each of [id, second]) {
      if (!each) continue;
      run.strikes[each]++;
      if (each === 'power_cut') run.lastPowerCut = run.elapsed;
    }
    run.warning = { id, second, left: WARNING_SECONDS };
    run.lastStrike = id;
    const haste = 1 - STREAK_HASTE * Math.min(MAX_HASTE_NIGHTS, run.winStreak);
    const storm = run.twist === 'storm' && id === 'power_cut' ? STORM_HASTE : 1;
    run.nextStrike = run.elapsed + (run.elapsed < LAST_STRETCH ? STRIKE_GAP : LAST_STRETCH_GAP) * haste * storm;
    run.events.push('warning');
    if (second) {
      run.raging = true;
      run.rage = 0;
      run.events.push('rage');
      say(run, rageLine(), WARNING_SECONDS + 2);
    } else {
      say(run, idea?.line ?? warningLine(id), WARNING_SECONDS + 2, idea ? 'ai' : 'rules');
    }
  }
}

/** The light comes on, and they do what they came for. */
function meetVisitor(run: Run) {
  run.darkLeft = 0;
  if (run.visitor === 'neighbour') {
    run.hunger = Math.min(100, run.hunger + SNACK);
    run.events.push('snack');
  } else {
    run.chargerTaken = CHARGER_AWAY;
    run.chargeLeft = 0;
    run.events.push('borrowed');
  }
}

/** Someone at the door: one of two people, and there is no telling which. */
function stepDoor(run: Run, dt: number) {
  run.chargerTaken = Math.max(0, run.chargerTaken - dt);
  run.distracted = Math.max(0, run.distracted - dt);
  if (run.visitor) {
    if (run.darkLeft > 0) {
      run.darkLeft -= dt;
      if (run.darkLeft <= 0) meetVisitor(run);
      return;
    }
    if ((run.visitorLeft -= dt) <= 0) closeStation(run);
    return;
  }
  if (run.knock) {
    if ((run.knock.left -= dt) > 0) return;
    run.knock = null;
    run.distracted = DISTRACTED_SECONDS;
    run.streak = 0;
    run.nextStrike = Math.max(run.nextStrike, run.elapsed + AFTER_KNOCK);
    run.events.push('ignored');
    say(run, ignoredLine());
    return;
  }
  if (!run.knocks.length || run.elapsed < run.knocks[0] || isSubmitted(run)) return; // no focus left to break
  if (run.elapsed > RUN_SECONDS - QUIET_END - KNOCK_SECONDS) run.knocks = [];
  else if (!run.warning && !run.disaster && !run.golden && run.dozeLeft === 0) {
    run.knocks.shift();
    run.knock = { by: Math.random() < 0.5 ? 'neighbour' : 'flatmate', left: KNOCK_SECONDS };
    run.events.push('knock');
  }
}

function stepBattery(run: Run, dt: number) {
  if (run.chargeLeft > 0) {
    run.battery += CHARGE_RATE * dt;
    run.chargeLeft = Math.max(0, run.chargeLeft - dt);
  }
  if (run.laptopOn) run.battery -= BATTERY_DRAIN * dt;
  else run.cost.dead_battery += dt;
  run.battery = Math.max(0, Math.min(100, run.battery));

  if (run.laptopOn && run.battery === 0) {
    run.laptopOn = false;
    run.events.push('dead');
    loseUnsaved(run, 'dead_battery');
  } else if (!run.laptopOn && run.battery >= REBOOT_BATTERY) {
    run.laptopOn = true;
  }
}

/** Does one action from a close-up. Anything that isn't possible right now is ignored. */
function doAction(run: Run, action: StationAction) {
  const at = run.openStation;
  if (run.dozeLeft > 0) return; // fast asleep
  switch (action) {
    case 'blink':
      if (run.energy >= TIRED_AT || run.sleeping || run.eyelids === 0) return;
      run.eyelids = Math.max(0, run.eyelids - BLINK * BLINK_FADE ** run.blinks);
      run.blinks++;
      run.events.push('blink');
      return;
    case 'brew_coffee':
      if (at !== 'coffee' || mainAction(run) !== action || isBroken(run, 'power_cut')) return;
      run.coffee.step = 'brewing';
      run.coffee.progress = 0;
      run.events.push('brew');
      return;
    case 'drink_coffee':
      if (at !== 'coffee' || run.coffee.step !== 'ready') return;
      run.coffee = { step: 'empty', progress: 0, cups: run.coffee.cups + 1 };
      run.energy = Math.min(100, run.energy + COFFEE_ENERGY);
      run.boostLeft = BOOST_SECONDS;
      run.events.push('sip');
      return;
    case 'save':
      if (at !== 'desk' || !run.laptopOn || isBroken(run, 'file_crash') || run.savedWork >= run.work) return;
      run.savedWork = run.work;
      run.savedAt = run.elapsed;
      run.streak = 0;
      run.events.push('save');
      return;
    case 'reopen':
      if (at === 'desk' && run.laptopOn && isBroken(run, 'file_crash')) endDisaster(run, 'file_crash');
      return;
    case 'golden':
      if (at !== 'desk' || !run.golden) return;
      run.golden = null;
      run.work = Math.min(100, run.work + GOLDEN_WORK);
      run.streak = STREAK_SECONDS;
      run.streakGrace = GOLDEN_GRACE;
      run.events.push('golden_hit');
      return;
    case 'print':
      if (at !== 'desk' || !run.laptopOn || run.hardCopy.step !== 'ready') return;
      run.hardCopy = { step: 'printing', progress: 0 };
      run.events.push('print');
      return;
    case 'take_pages':
      if (at === 'printer' && run.hardCopy.step === 'printed') run.hardCopy.step = 'carrying';
      return;
    case 'staple':
      if (at !== 'desk' || run.hardCopy.step !== 'carrying') return;
      run.hardCopy.step = 'stapled';
      run.events.push('staple');
      return;
    case 'file_copy':
      if (at !== 'desk' || run.hardCopy.step !== 'stapled') return;
      run.hardCopy.step = 'filed';
      run.won = true;
      run.events.push('win');
      return;
    case 'plug_charger':
      if (at !== 'charger' || isBroken(run, 'power_cut') || run.chargeLeft > 0 || run.chargerTaken > 0) return;
      run.chargeLeft = CHARGE_SECONDS;
      run.events.push('charge');
      return;
    case 'answer_door':
      if (at !== 'door' || !run.knock) return;
      run.visitor = run.knock.by;
      run.darkLeft = DARK_SECONDS;
      run.slapped = false;
      run.visitorLeft = VISIT_SECONDS;
      run.knock = null;
      run.nextStrike = Math.max(run.nextStrike, run.elapsed + DARK_SECONDS + VISIT_SECONDS + AFTER_KNOCK);
      run.events.push('answer');
      return;
    case 'slap':
      if (at !== 'door' || !run.visitor || run.darkLeft <= 0) return;
      run.darkLeft = 0;
      run.slapped = true;
      run.slaps++;
      run.events.push('slap');
      say(run, slapLine(run.visitor));
      return;
    case 'flip_breaker':
      if (at === 'breaker' && isBroken(run, 'power_cut')) endDisaster(run, 'power_cut');
      return;
    case 'router_unplug':
      if (at === 'router' && isBroken(run, 'wifi_down') && run.router === 'on') run.router = 'unplugged';
      return;
    case 'router_plug':
      if (at !== 'router' || run.router !== 'unplugged') return;
      run.router = 'restarting';
      run.routerLeft = ROUTER_RESTART;
      return;
    case 'prep':
    case 'stove_on':
    case 'add_food':
    case 'turn':
    case 'eat':
      if (at !== 'stove' || cookingAction(run) !== action) return;
      if (action === 'eat') {
        run.cooking = { step: 'empty', progress: 0, turns: 0 };
        run.hunger = Math.min(100, run.hunger + MEAL);
        run.dinnerDone = true;
        run.groceries = noGroceries();
        if (run.dishes.step === 'none' && run.chores.includes('dishes')) run.dishes = { step: 'dirty', progress: 0 };
        run.events.push('eat');
        return;
      }
      if (action === 'turn') run.cooking.turns++;
      else {
        run.cooking = { step: action === 'prep' ? 'prepped' : action === 'stove_on' ? 'heating' : 'cooking', progress: 0, turns: 0 };
      }
      run.events.push('cook');
      return;
    case 'water_plant': {
      if (at !== 'plant' || run.plant.step !== 'dry') return;
      const progress = run.plant.progress + 1 / POURS;
      run.plant = progress > 0.99 ? { step: 'watered', progress: 1 } : { step: 'dry', progress };
      run.events.push(progress > 0.99 ? 'fixed' : 'cook');
      return;
    }
    case 'open_tin':
    case 'fill_bowl':
      if (at !== 'cat' || mainAction(run) !== action) return;
      run.cat = { step: action === 'open_tin' ? 'tin_open' : 'fed' };
      run.events.push(action === 'open_tin' ? 'take' : 'meow');
      return;
    case 'tie_bag':
    case 'take_bag':
      if (at !== 'bin' || mainAction(run) !== action) return;
      run.trash = { step: action === 'tie_bag' ? 'tied' : 'carrying' };
      run.events.push(action === 'tie_bag' ? 'laundry' : 'take');
      return;
    case 'take_noodles':
    case 'take_rice':
    case 'take_egg':
    case 'take_veggies':
    case 'take_bread':
    case 'take_cheese':
    case 'take_tomato': {
      const item = action.slice('take_'.length) as IngredientId;
      if (at !== 'fridge' || run.groceries[item] || !DISHES[run.dish].ingredients.includes(item)) return;
      run.groceries[item] = true;
      run.events.push('take');
      return;
    }
    case 'put_in_sink':
      if (at !== 'sink' || run.dishes.step !== 'dirty') return;
      run.dishes = { step: 'in_sink', progress: 0 };
      run.events.push('scrub');
      return;
    case 'scrub': {
      if (at !== 'sink' || run.dishes.step !== 'in_sink') return;
      const progress = run.dishes.progress + 1 / SCRUBS;
      run.dishes = progress >= 1 ? { step: 'clean', progress: 1 } : { step: 'in_sink', progress };
      run.events.push(progress >= 1 ? 'fixed' : 'scrub');
      return;
    }
    case 'load':
    case 'add_soap':
    case 'start_wash':
    case 'collect':
      if (at !== 'washer' || washingAction(run) !== action) return;
      if (action === 'collect') {
        run.washing = { step: 'empty', progress: 0 };
        run.laundryDone = true;
        run.events.push('fixed');
        return;
      }
      run.washing = {
        step: action === 'load' ? 'loaded' : action === 'add_soap' ? 'soaped' : 'running',
        progress: 0,
      };
      run.events.push(action === 'start_wash' ? 'wash' : 'laundry');
      return;
  }
}

function stepEnergy(run: Run, dt: number) {
  if (run.sleeping && run.station !== 'bed') closeStation(run);
  run.energy = Math.max(0, Math.min(100, run.energy + (run.sleeping ? SLEEP_RATE * (run.twist === 'party' ? PARTY_SLEEP : 1) : -ENERGY_DRAIN) * dt));
  if (run.sleeping && run.energy === 100) closeStation(run);
}

function stepEyes(run: Run, dt: number) {
  if (run.dozeLeft > 0) {
    run.energy = Math.min(100, run.energy + (DOZE_ENERGY / DOZE_SECONDS) * dt);
    run.dozeLeft = Math.max(0, run.dozeLeft - dt);
    if (run.dozeLeft > 0) return;
    run.eyelids = 0;
    run.blinks = 0;
    run.events.push('wake');
  } else if (run.energy >= TIRED_AT || run.sleeping) {
    run.eyelids = Math.max(0, run.eyelids - dt * 2);
    run.blinks = 0;
  } else {
    run.eyelids = Math.min(1, run.eyelids + dt / EYES_CLOSE_SECONDS);
    if (run.eyelids < 1) return;
    run.dozeLeft = DOZE_SECONDS;
    run.dozes++;
    run.events.push('doze');
  }
}

function stepCoffee(run: Run, dt: number) {
  const { coffee } = run;
  if (coffee.step === 'brewing' && !isBroken(run, 'power_cut')) {
    coffee.progress = Math.min(1, coffee.progress + dt / BREW_SECONDS);
    if (coffee.progress === 1) coffee.step = 'ready';
  }
  run.wobbleLeft = Math.max(0, run.wobbleLeft - dt);
  if (run.boostLeft <= 0) return;
  run.boostLeft = Math.max(0, run.boostLeft - dt);
  if (run.boostLeft === 0 && coffee.cups === MAX_CUPS) run.wobbleLeft = WOBBLE_SECONDS;
}

function stepKitchen(run: Run, dt: number) {
  run.hunger = Math.max(0, run.hunger - HUNGER_DRAIN * dt);
  const { cooking } = run;
  const dish = DISHES[run.dish];
  if (cooking.step === 'heating' && cooking.progress < 1) {
    cooking.progress = Math.min(1, cooking.progress + dt / dish.heatSeconds);
    if (cooking.progress === 1) run.events.push('cook');
  } else if (cooking.step === 'cooking') {
    cooking.progress = Math.min(turnsAt(run), cooking.progress + dt / dish.cookSeconds);
    if (cooking.turns < dish.turns || cooking.progress < 1 - 1e-6) return;
    run.cooking = { step: 'ready', progress: 1, turns: cooking.turns };
    run.events.push('cook');
  }
}

/** A power cut pauses the wash. */
function stepWasher(run: Run, dt: number) {
  if (run.washing.step !== 'running' || isBroken(run, 'power_cut')) return;
  run.washing.progress = Math.min(1, run.washing.progress + dt / WASH_SECONDS);
  if (run.washing.progress < 1) return;
  run.washing.step = 'done';
  run.events.push('wash');
}

/** The work is in, so nothing that threatens it matters any more. */
function submit(run: Run) {
  run.savedWork = run.work;
  run.hardCopy = { step: 'ready', progress: 0 };
  run.suggestion = null;
  // Only the power still matters, for the printer.
  if (run.warning) {
    const power = run.warning.id === 'power_cut' || run.warning.second === 'power_cut';
    run.warning = power ? { ...run.warning, id: 'power_cut', second: null } : null;
    if (!power) run.raging = false;
  }
  run.events.push('submit');
  say(run, submittedLine(), LINE_SECONDS + 1);
}

/** A power cut pauses the printer. The laptop isn't needed once it has started. */
function stepPrinter(run: Run, dt: number) {
  if (run.hardCopy.step !== 'printing' || isBroken(run, 'power_cut')) return;
  run.hardCopy.progress = Math.min(1, run.hardCopy.progress + dt / PRINT_SECONDS);
  if (run.hardCopy.progress < 1) return;
  run.hardCopy.step = 'printed';
  run.warning = null;
  run.raging = false;
  run.nextStrike = Infinity; // nothing Murphy breaks can hurt paper
  run.events.push('fixed');
  say(run, printedLine());
}

/** A letter to hit while writing. Missing it costs the streak. */
function stepGolden(run: Run, canType: boolean, dt: number) {
  if (run.golden) {
    // Leaving the laptop, a crash or a finished page takes it away without a penalty.
    if (!canType || run.work >= 100) run.golden = null;
    else if ((run.golden.left -= dt) <= 0) {
      run.golden = null;
      run.streak = 0;
      run.events.push('golden_miss');
    }
    return;
  }
  // One surprise at a time, and none on the last few words.
  if (!run.working || run.warning || run.disaster || run.knock || run.distracted > 0 || run.work > 100 - GOLDEN_WORK) return;
  run.untilGolden -= dt;
  if (run.untilGolden > 0) return;
  run.golden = { key: GOLDEN_KEYS[Math.floor(Math.random() * GOLDEN_KEYS.length)], left: GOLDEN_SECONDS };
  run.untilGolden = goldenWait();
  run.events.push('golden');
}

/** Moves the run forward by dt seconds, in place. */
export function stepRun(run: Run, player: Position, controls: Controls, dt: number): void {
  if (run.won !== null) return;
  run.elapsed += dt;

  run.room = player.room;
  run.station = nearestStation(player);
  if (run.openStation && run.openStation !== run.station) closeStation(run);

  // Actions come first, so saving at the last moment still beats a crash.
  for (const action of controls.actions) doAction(run, action);
  if (run.won !== null) return;

  const nearBank =
    player.room === 'bedroom' &&
    Math.hypot(POWER_BANK.x - player.x, POWER_BANK.y - player.y) < POWER_BANK.reach;
  if (nearBank && !run.bankTaken) {
    run.bankTaken = true;
    run.battery += POWER_BANK.battery;
    run.events.push('pickup');
  }
  if (run.router === 'restarting' && (run.routerLeft -= dt) <= 0) endDisaster(run, 'wifi_down');
  stepBattery(run, dt);
  stepEnergy(run, dt);
  stepEyes(run, dt);
  stepCoffee(run, dt);
  stepKitchen(run, dt);
  stepDoor(run, dt);
  stepMurphy(run, dt);
  stepTaunts(run);
  stepPrinter(run, dt);
  stepWasher(run, dt);

  const canType = 
    run.openStation === 'desk' && run.laptopOn && !isBroken(run, 'file_crash') && run.dozeLeft === 0;
  run.working = canType && controls.hold === 'write' && run.work < 100;
  if (run.working) {
    run.work = Math.min(100, run.work + WORK_RATE * streakSpeed(run) * energySpeed(run) * coffeeSpeed(run) * (isHungry(run) ? 0.5 : 1) * dt);
    run.streak = run.distracted > 0 ? 0 : Math.min(STREAK_SECONDS, run.streak + dt);
  } else if (run.streakGrace <= 0 && !run.golden) {
    run.streak = 0;
  }
  run.streakGrace = Math.max(0, run.streakGrace - dt);
  stepGolden(run, canType, dt);

  const submitting =
    canType && !isSubmitted(run) && controls.hold === 'submit' && run.work >= 100 && !isBroken(run, 'wifi_down');
  run.holdTime = submitting ? run.holdTime + dt : 0; // letting go starts it again
  if (run.holdTime >= SUBMIT_SECONDS) {
    run.holdTime = 0;
    submit(run);
  }

  if (run.elapsed >= RUN_SECONDS) {
    run.won = false;
    run.events.push('lose');
  }
}

function promptFor(run: Run): GameState['prompt'] {
  const { station, warning } = run;
  if (!station) return null;
  const say = (label: string, progress = 0) => ({ station, label, progress });
  const isOpen = run.openStation === station;

  if (warning && station !== 'desk' && [warning.id, warning.second].some((id) => id && station === FIX_AT[id])) {
    return say(`Stay here to guard the ${station}`, 1 - warning.left / WARNING_SECONDS);
  }
  switch (station) {
    case 'desk': {
      const { step } = run.hardCopy;
      if (step === 'carrying') return say(isOpen ? 'Press E to staple the pages' : 'Press E to use the stapler');
      if (step === 'stapled') return say(isOpen ? 'Press E to put it in the drawer' : 'Press E to open the drawer');
      if (step === 'printing' || step === 'printed') return say('Your pages are at the printer');
      if (!run.laptopOn) return say('Laptop is dead. Charge it');
      if (!isOpen) return say('Press E to use the laptop');
      if (isBroken(run, 'file_crash')) return say('Press E to reopen the file');
      if (step === 'ready') return say('Press E to print it');
      if (run.work >= 100) {
        if (isBroken(run, 'wifi_down')) return say('No Wi-Fi. Fix the router');
        return say('Hold E to submit', run.holdTime / SUBMIT_SECONDS);
      }
      if (isHungry(run)) return say('Hold E to work slowly. You need food', run.work / 100);
      if (run.energy < TIRED_AT) return say('Hold E to work slowly. You need sleep', run.work / 100);
      const speed = streakSpeed(run);
      if (speed < 1.1) return say('Hold E to work, Q to save', run.work / 100);
      return say(`Hold E to keep focus x${speed.toFixed(1)}. Q saves but breaks it`, run.work / 100);
    }
    case 'printer': {
      const { step, progress } = run.hardCopy;
      if (step === 'printing') {
        return isBroken(run, 'power_cut') ? say('No power. Fix the breaker', progress) : say('Printing', progress);
      }
      if (step === 'printed') return say(isOpen ? 'Press E to take the pages' : 'Press E to get your pages');
      if (!isOpen) return say('Press E to look at the printer');
      return say(step === 'ready' ? 'Print from the laptop first' : 'Nothing to print');
    }
    case 'charger':
      if (isBroken(run, 'power_cut')) return say('No power. Fix the breaker');
      if (run.chargerTaken > 0) return say('Your flatmate has the charger', 1 - run.chargerTaken / CHARGER_AWAY);
      if (run.chargeLeft > 0) return say('Charging', 1 - run.chargeLeft / CHARGE_SECONDS);
      return say(isOpen ? 'Press E to plug it in' : 'Press E to use the charger');
    case 'breaker':
      if (!isOpen) return say('Press E to open the breaker');
      return say(isBroken(run, 'power_cut') ? 'Press E to flip the switch' : 'All switches are on');
    case 'router':
      if (!isOpen) return say('Press E to check the router');
      if (run.router === 'unplugged') return say('Press E to plug it back in');
      if (run.router === 'restarting') return say('Restarting', 1 - run.routerLeft / ROUTER_RESTART);
      return say(isBroken(run, 'wifi_down') ? 'Press E to unplug it' : 'The Wi-Fi is fine');
    case 'stove': {
      const { step, progress } = run.cooking;
      const dish = DISHES[run.dish];
      if (step === 'heating' && progress < 1) return say(dish.heating, progress);
      if (step === 'heating' && !hasGroceries(run)) return say('Get the ingredients from the fridge');
      if (step === 'cooking' && !canTurn(run)) return say(dish.cooking, progress);
      if (!isOpen) return say(step === 'ready' ? 'Press E to get your dinner' : 'Press E to cook');
      const next = {
        empty: dish.prompts.prep,
        prepped: 'turn on the stove',
        heating: dish.prompts.add,
        cooking: dish.prompts.turn,
        ready: dish.prompts.eat,
      }[step];
      return say(`Press E to ${next}`, step === 'cooking' ? progress : 0);
    }
    case 'door':
      if (run.visitor && run.darkLeft > 0) return say('Press F to slap, or wait and see', run.darkLeft / DARK_SECONDS);
      if (run.visitor) return say('Someone is here');
      if (run.knock) return say(isOpen ? 'Press E to open the door' : 'Press E to answer the door', run.knock.left / KNOCK_SECONDS);
      return say('The front door. Nobody there');
    case 'bed':
      if (run.sleeping) return say('Press E to wake up', run.energy / 100);
      return say(run.energy >= AWAKE_AT ? 'You are wide awake' : 'Press E to take a nap');
    case 'plant':
      if (run.plant.step === 'watered') return say('The plant looks happy');
      return say(isOpen ? 'Press E to water it' : 'Press E to look at the plant', run.plant.progress);
    case 'cat': {
      const { step } = run.cat;
      if (step === 'fed') return say('The cat is full and ignoring you');
      if (!isOpen) return say('Press E to feed the cat');
      return say(step === 'hungry' ? 'Press E to open the tin' : 'Press E to fill the bowl');
    }
    case 'coffee': {
      const { step, progress, cups } = run.coffee;
      if (isBroken(run, 'power_cut') && step !== 'ready') return say('No power. Fix the breaker');
      if (step === 'brewing') return say('Brewing', progress);
      if (step === 'ready') return say(isOpen ? 'Press E to drink it' : 'Press E to get your coffee');
      if (cups === MAX_CUPS) return say('No more coffee tonight');
      return say(isOpen ? 'Press E to brew a cup' : 'Press E to make coffee');
    }
    case 'bin': {
      const { step } = run.trash;
      if (step === 'gone') return say('The bin is empty');
      if (step === 'carrying') return say('Take the bag to the chute in the laundry room');
      if (!isOpen) return say('Press E to empty the bin');
      return say(step === 'full' ? 'Press E to tie the bag' : 'Press E to lift it out');
    }
    case 'chute':
      return say(run.trash.step === 'carrying' ? 'Press E to drop the rubbish' : 'The rubbish chute');
    case 'fridge':
      if (hasGroceries(run)) return say('You have everything. Go and cook');
      return say(isOpen ? 'Press E to take the ingredients' : 'Press E to open the fridge');
    case 'sink': {
      const { step, progress } = run.dishes;
      if (step === 'none') return say('Nothing to wash yet');
      if (step === 'clean') return say('The dishes are clean');
      if (!isOpen) return say('Press E to wash the dishes');
      return step === 'dirty' ? say('Press E to put them in the sink') : say('Press E to scrub', progress);
    }
    case 'washer': {
      const { step, progress } = run.washing;
      if (step === 'running') {
        return say(isBroken(run, 'power_cut') ? 'No power. The wash is paused' : 'Washing. Come back later', progress);
      }
      if (step === 'empty' && run.laundryDone) return say('Laundry is done');
      if (!isOpen) return say(step === 'done' ? 'Press E to get your clothes' : 'Press E to do the laundry');
      const next = {
        empty: 'Press E to load the clothes',
        loaded: 'Press E to add soap',
        soaped: 'Press E to start the wash',
        done: 'Press E to take the clothes out',
      }[step];
      return say(next);
    }
  }
}

/** The card a lost night is worth: what went wrong last, or worst. */
function excuseFor(run: Run, costliest: GameResult['costliest']): ExcuseId {
  if (isSubmitted(run)) return 'never_filed';
  if (run.work >= 100 && isBroken(run, 'wifi_down')) return 'wifi_gone';
  if (run.work >= 90) return 'almost';
  if (!run.laptopOn) return 'dead_laptop';
  if (run.dozes >= 2) return 'overslept';
  if (run.hunger < 10) return 'starving';
  if (run.work < 25 && run.workLost < 10) return 'barely_started';
  if (costliest === 'dead_battery') return 'dead_laptop';
  if (costliest === 'power_cut') return 'power_company';
  return costliest === 'wifi_down' ? 'wifi_gone' : costliest === 'file_crash' ? 'file_ate_it' : 'barely_started';
}

/** `newExcuse`, `newUnlocks`, `place` and `date` depend on earlier nights, so finishNight() fills them in. */
export function resultFor(run: Run): GameResult | null {
  if (run.won === null) return null;
  const causes = Object.keys(run.cost) as (keyof Run['cost'])[];
  const worst = causes.reduce((a, b) => (run.cost[b] > run.cost[a] ? b : a));
  const costliest = run.cost[worst] > 3 ? worst : null;
  let habit: GameResult['habit'] = 'submit_early';
  if (run.workLost >= 5) habit = 'save_often';
  else if (costliest === 'dead_battery' || costliest === 'power_cut') habit = 'charge_early';
  const tasks = tasksOf(run).map(({ id, label, done }) => ({ id, label, done }));
  return { won: run.won, finalWork: run.work, costliest, workLost: run.workLost, habit, tasks, ragePoints: run.ragePoints, excuse: run.won ? null : excuseFor(run, costliest), newExcuse: false, newUnlocks: [], place: null, date: 0 };
}

function clockText(elapsed: number): string {
  const minutes = START_MINUTES + Math.floor(Math.min(1, elapsed / RUN_SECONDS) * NIGHT_MINUTES);
  return `${Math.floor(minutes / 60) - 12}:${String(minutes % 60).padStart(2, '0')} PM`;
}

const HARD_COPY_HINTS: Record<GameState['hardCopy']['step'], string> = {
  locked: 'After you submit',
  ready: 'Print it from the laptop',
  printing: 'Printing. Wait by the printer',
  printed: 'Collect it from the printer',
  carrying: 'Staple it at the desk',
  stapled: 'Put it in the desk drawer',
  filed: '',
};

function submitHint(run: Run): string {
  if (!run.laptopOn) return 'The laptop is dead. Charge it';
  if (run.work < 100) return `Write it on the laptop (${Math.min(99, Math.round(run.work))}%)`;
  return isBroken(run, 'wifi_down') ? 'Fix the Wi-Fi first' : 'Submit it on the laptop';
}

function dinnerHint(run: Run): string {
  const { step, progress } = run.cooking;
  const { prompts, cooking } = DISHES[run.dish];
  const sentence = (text: string) => text[0].toUpperCase() + text.slice(1);
  if (step === 'ready') return 'Eat it while it is hot';
  if (step === 'cooking') return canTurn(run) ? `${sentence(prompts.turn)} at the stove` : cooking;
  if (!hasGroceries(run)) return 'Take food from the fridge';
  if (step === 'heating') return progress < 1 ? 'The stove is heating up' : sentence(prompts.add);
  return step === 'empty' ? `${sentence(prompts.prep)} at the stove` : 'Turn on the stove';
}

function laundryHint({ washing: { step, progress } }: Run): string {
  if (step === 'running') return `Washing (${Math.floor(progress * 100)}%)`;
  return { empty: 'Load the washing machine', loaded: 'Add soap', soaped: 'Start the wash', done: 'Collect the clean clothes' }[step];
}

/** The to-do list. A hint says what to do next, and is only shown while a task isn't done. */
function tasksOf(run: Run): GameState['tasks'] {
  const { dishes, trash, cat } = run;
  const all: GameState['tasks'] = [
    { id: 'submit', label: 'Submit the assignment', hint: submitHint(run), done: isSubmitted(run) },
    { id: 'hardcopy', label: 'Hand in a hard copy', hint: HARD_COPY_HINTS[run.hardCopy.step], done: run.hardCopy.step === 'filed' },
    { id: 'dinner', label: `Make ${DISHES[run.dish].name}`, hint: dinnerHint(run), done: run.dinnerDone },
    { id: 'dishes', label: 'Wash the dishes', hint: dishes.step === 'none' ? 'After dinner' : 'Scrub them at the sink', done: dishes.step === 'clean' },
    { id: 'laundry', label: 'Do the laundry', hint: laundryHint(run), done: run.laundryDone },
    { id: 'plant', label: 'Water the plant', hint: 'It is in your bedroom', done: run.plant.step === 'watered' },
    { id: 'cat', label: 'Feed the cat', hint: 'In the laundry room', done: cat.step === 'fed' },
    { id: 'trash', label: 'Take out the rubbish', hint: trash.step === 'carrying' ? 'Drop it down the laundry chute' : 'Empty the kitchen bin', done: trash.step === 'gone' },
  ];
  return all.filter(({ id }) => !EXTRA_CHORES.includes(id) || run.chores.includes(id));
}

export function toState(run: Run, phase: GameState['phase'], progress: Progress): GameState {
  const playing = phase === 'playing';
  return {
    phase,
    timeLeft: Math.max(0, RUN_SECONDS - run.elapsed),
    clock: clockText(run.elapsed),
    work: run.work,
    savedWork: run.savedWork,
    battery: run.battery,
    charging: run.chargeLeft > 0,
    powerOn: !isBroken(run, 'power_cut'),
    wifiOn: !isBroken(run, 'wifi_down'),
    disaster: run.disaster,
    secondDisaster: run.secondDisaster,
    rage: run.rage,
    twist: run.twist,
    knock: playing && run.won === null && run.knock ? { left: run.knock.left / KNOCK_SECONDS } : null,
    visitor: run.visitor && run.darkLeft > 0 ? 'someone' : run.visitor,
    slapTime: run.visitor ? run.darkLeft / DARK_SECONDS : 0,
    slapped: !!run.visitor && run.slapped,
    chargerTaken: run.chargerTaken / CHARGER_AWAY,
    distracted: run.distracted / DISTRACTED_SECONDS,
    paused: false, // these two belong to createGame
    muted: false,
    nights: progress.nights,
    totals: progress.totals,
    bestStreak: progress.bestStreak,
    winStreak: progress.winStreak,
    excuses: progress.excuses,
    unlocks: progress.unlocks,
    look: progress.look,
    prompt: playing ? promptFor(run) : null,
    murphy: playing && run.line ? { line: run.line.text, source: run.line.source } : null,
    result: phase === 'ended' ? resultFor(run) : null,

    openStation: playing ? run.openStation : null,
    router: run.router,
    hardCopy: { ...run.hardCopy },

    focus: run.streak / STREAK_SECONDS,
    golden: playing && run.golden ? { key: run.golden.key, left: run.golden.left / GOLDEN_SECONDS } : null,

    room: run.room,
    hunger: run.hunger,
    dish: run.dish,
    cooking: { ...run.cooking, canTurn: canTurn(run) },
    energy: run.energy,
    sleeping: run.sleeping,
    eyelids: run.won === null ? run.eyelids : 0, // never hide the ending
    coffee: { ...run.coffee, boost: run.boostLeft / BOOST_SECONDS, wobbly: run.wobbleLeft > 0 },
    stamina: run.stamina,
    groceries: { ...run.groceries },
    dishes: { ...run.dishes },
    plant: { ...run.plant },
    cat: { ...run.cat },
    trash: { ...run.trash },
    tasks: tasksOf(run),
    washing: { ...run.washing },
  };
}
