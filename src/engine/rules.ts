// The game's rules, with no drawing, sound or keyboard code, so they can be tested alone.
import type { DisasterId, GameResult, GameState, RoomId, StationAction, StationId } from '../types/game';
import {
  boredLine, chooseDisaster, openingLine, printedLine, stillMakesSense, submittedLine, sulkLine, warningLine,
} from './murphy';
import type { Habits, Suggestion } from './murphy';

export const RUN_SECONDS = 210;
const START_MINUTES = 22 * 60; // 10:00 PM
const NIGHT_MINUTES = 119; // to 11:59 PM

// Work
const WORK_RATE = 0.64; // percent per second, before the focus streak
const STREAK_BONUS = 1; // a full streak works 2x as fast
export const STREAK_SECONDS = 12; // time to build a full streak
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
const HUNGER_DRAIN = 0.4; // per second
const HUNGRY_AT = 25; // below this, work goes at half speed
const MEAL = 60;
const BOIL_SECONDS = 5;
const NOODLE_SECONDS = 5;

// Laundry
const WASH_SECONDS = 20; // long enough to go back and write

// Murphy
const FIRST_STRIKE = 30; // act 1 is calm
const LAST_STRETCH = 150; // act 3 starts here
const STRIKE_GAP = 25;
const LAST_STRETCH_GAP = 18;
const CALM_SECONDS = 8; // always some peace after a disaster ends
const WARNING_SECONDS = 3;
const ASK_AI_SECONDS = 7; // longer than the AI's 5.5s limit
const SELF_REPAIR_SECONDS = 20; // power and Wi-Fi come back by themselves
const DODGE_UNSAVED = 2; // this little unsaved work isn't worth crashing
const LINE_SECONDS = 4;
const ROUTER_RESTART = 2.5; // seconds for the lights to come back
const FIX_AT: Record<DisasterId, StationId> = {
  power_cut: 'breaker',
  wifi_down: 'router',
  file_crash: 'desk',
};

const REACH = 0.9;
export const POWER_BANK = { x: 7.2, y: 5.2, reach: 0.5, battery: 25 };

/** Where to stand to use each object, and which way to face. */
export const STATIONS: { id: StationId; room: RoomId; x: number; y: number; facing: number }[] = [
  { id: 'desk', room: 'bedroom', x: 4.3, y: 1.6, facing: Math.PI },
  { id: 'charger', room: 'bedroom', x: 1.1, y: 4.95, facing: -Math.PI / 2 },
  { id: 'breaker', room: 'bedroom', x: 0.5, y: 3.95, facing: -Math.PI / 2 },
  { id: 'router', room: 'bedroom', x: 7.1, y: 1.4, facing: Math.PI },
  { id: 'printer', room: 'bedroom', x: 2.7, y: 4.4, facing: 0 },
  { id: 'stove', room: 'kitchen', x: 4, y: 1.5, facing: Math.PI },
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
  | 'open' | 'submit' | 'print' | 'staple' | 'cook' | 'eat' | 'laundry' | 'wash' | 'save' | 'charge' | 'pickup' | 'dead' | 'win' | 'lose';

/** Everything the rules track. The UI only ever sees the GameState made by toState(). */
export interface Run {
  elapsed: number;
  work: number;
  savedWork: number;
  streak: number; // seconds of unbroken work, up to STREAK_SECONDS
  working: boolean;
  battery: number;
  laptopOn: boolean;
  chargeLeft: number; // seconds of charge still to come
  bankTaken: boolean;
  hunger: number;
  cooking: GameState['cooking'];
  dinnerDone: boolean;
  washing: GameState['washing'];
  laundryDone: boolean;
  room: RoomId;
  station: StationId | null; // the object within reach
  openStation: StationId | null; // the close-up on screen
  router: GameState['router'];
  routerLeft: number; // seconds until the router is back
  hardCopy: GameState['hardCopy'];
  holdTime: number; // seconds Submit has been held
  warning: { id: DisasterId; left: number } | null;
  disaster: DisasterId | null;
  disasterAge: number;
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

export const newRun = (previous: GameResult | null = null): Run => ({
  elapsed: 0,
  work: 0,
  savedWork: 0,
  streak: 0,
  working: false,
  battery: BATTERY_START,
  laptopOn: true,
  chargeLeft: 0,
  bankTaken: false,
  hunger: HUNGER_START,
  cooking: { step: 'empty', progress: 0 },
  dinnerDone: false,
  washing: { step: 'empty', progress: 0 },
  laundryDone: false,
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

const streakSpeed = (run: Run) => 1 + STREAK_BONUS * (run.streak / STREAK_SECONDS);
const isSubmitted = (run: Run) => run.hardCopy.step !== 'locked';
const isHungry = (run: Run) => run.hunger < HUNGRY_AT;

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

/** Opens the close-up of an object, if the player is standing at it. */
export function openStation(run: Run, station: StationId) {
  if (run.won !== null || run.station !== station || run.openStation === station) return;
  run.openStation = station;
  run.holdTime = 0;
  run.events.push('open');
}

export function closeStation(run: Run) {
  run.openStation = null;
  run.holdTime = 0;
}

/** What pressing E does inside a close-up, for playing without the mouse. */
export function mainAction(run: Run): StationAction | null {
  switch (run.openStation) {
    case 'desk':
      if (run.disaster === 'file_crash') return 'reopen';
      if (run.hardCopy.step === 'ready') return 'print';
      if (run.hardCopy.step === 'carrying') return 'staple';
      return run.hardCopy.step === 'stapled' ? 'file_copy' : null;
    case 'printer':
      return run.hardCopy.step === 'printed' ? 'take_pages' : null;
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
    default:
      return null;
  }
}

/** The next cooking step, or null while something is still heating. */
function cookingAction({ cooking }: Run): StationAction | null {
  switch (cooking.step) {
    case 'empty':
      return 'add_water';
    case 'water':
      return 'stove_on';
    case 'boiling':
      return cooking.progress >= 1 ? 'add_noodles' : null;
    case 'noodles':
      return null;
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

function endDisaster(run: Run) {
  run.disaster = null;
  run.router = 'on';
  run.nextStrike = Math.max(run.nextStrike, run.elapsed + CALM_SECONDS);
  run.events.push('fixed');
}

/** Being ready when the warning runs out cancels the disaster. */
function dodged(run: Run, id: DisasterId): boolean {
  if (id === 'file_crash') return run.work - run.savedWork < DODGE_UNSAVED;
  return run.station === FIX_AT[id];
}

function stepMurphy(run: Run, dt: number) {
  if (run.line && (run.line.left -= dt) <= 0) run.line = null;

  if (run.disaster) {
    run.disasterAge += dt;
    run.cost[run.disaster] += dt;
    if (run.disaster !== 'file_crash' && run.disasterAge >= SELF_REPAIR_SECONDS) {
      endDisaster(run);
      say(run, boredLine());
    }
  } else if (run.warning) {
    run.warning.left -= dt;
    if (run.warning.left > 0) return;
    const { id } = run.warning;
    run.warning = null;
    if (dodged(run, id)) {
      run.nextStrike = Math.max(run.nextStrike, run.elapsed + CALM_SECONDS);
      run.dodges++;
      run.events.push('dodge');
      say(run, sulkLine());
      return;
    }
    run.disaster = id;
    run.disasterAge = 0;
    run.holdTime = 0;
    run.events.push('strike');
    if (id === 'power_cut') run.chargeLeft = 0;
    if (id === 'file_crash') loseUnsaved(run, 'file_crash');
  } else if (run.elapsed >= run.nextStrike) {
    const habits = habitsOf(run);
    const idea = run.suggestion && stillMakesSense(habits, run.suggestion.id) ? run.suggestion : null;
    const id = idea?.id ?? chooseDisaster(habits);
    run.suggestion = null;
    run.warning = { id, left: WARNING_SECONDS };
    run.strikes[id]++;
    run.lastStrike = id;
    run.nextStrike = run.elapsed + (run.elapsed < LAST_STRETCH ? STRIKE_GAP : LAST_STRETCH_GAP);
    run.events.push('warning');
    say(run, idea?.line ?? warningLine(id), WARNING_SECONDS + 2, idea ? 'ai' : 'rules');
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
  const { openStation: at, disaster } = run;
  switch (action) {
    case 'save':
      if (at !== 'desk' || !run.laptopOn || disaster === 'file_crash' || run.savedWork >= run.work) return;
      run.savedWork = run.work;
      run.savedAt = run.elapsed;
      run.streak = 0;
      run.events.push('save');
      return;
    case 'reopen':
      if (at === 'desk' && run.laptopOn && disaster === 'file_crash') endDisaster(run);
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
      if (at !== 'charger' || disaster === 'power_cut' || run.chargeLeft > 0) return;
      run.chargeLeft = CHARGE_SECONDS;
      run.events.push('charge');
      return;
    case 'flip_breaker':
      if (at === 'breaker' && disaster === 'power_cut') endDisaster(run);
      return;
    case 'router_unplug':
      if (at === 'router' && disaster === 'wifi_down' && run.router === 'on') run.router = 'unplugged';
      return;
    case 'router_plug':
      if (at !== 'router' || run.router !== 'unplugged') return;
      run.router = 'restarting';
      run.routerLeft = ROUTER_RESTART;
      return;
    case 'add_water':
    case 'stove_on':
    case 'add_noodles':
    case 'eat':
      if (at !== 'stove' || cookingAction(run) !== action) return;
      if (action === 'eat') {
        run.cooking = { step: 'empty', progress: 0 };
        run.hunger = Math.min(100, run.hunger + MEAL);
        run.dinnerDone = true;
        run.events.push('eat');
        return;
      }
      run.cooking = {
        step: action === 'add_water' ? 'water' : action === 'stove_on' ? 'boiling' : 'noodles',
        progress: 0,
      };
      run.events.push('cook');
      return;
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

function stepKitchen(run: Run, dt: number) {
  run.hunger = Math.max(0, run.hunger - HUNGER_DRAIN * dt);
  const { cooking } = run;
  if (cooking.step === 'boiling' && cooking.progress < 1) {
    cooking.progress = Math.min(1, cooking.progress + dt / BOIL_SECONDS);
    if (cooking.progress === 1) run.events.push('cook');
  } else if (cooking.step === 'noodles') {
    cooking.progress = Math.min(1, cooking.progress + dt / NOODLE_SECONDS);
    if (cooking.progress === 1) {
      run.cooking = { step: 'ready', progress: 1 };
      run.events.push('cook');
    }
  }
}

/** A power cut pauses the wash. */
function stepWasher(run: Run, dt: number) {
  if (run.washing.step !== 'running' || run.disaster === 'power_cut') return;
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
  if (run.warning && run.warning.id !== 'power_cut') run.warning = null;
  run.events.push('submit');
  say(run, submittedLine(), LINE_SECONDS + 1);
}

/** A power cut pauses the printer. The laptop isn't needed once it has started. */
function stepPrinter(run: Run, dt: number) {
  if (run.hardCopy.step !== 'printing' || run.disaster === 'power_cut') return;
  run.hardCopy.progress = Math.min(1, run.hardCopy.progress + dt / PRINT_SECONDS);
  if (run.hardCopy.progress < 1) return;
  run.hardCopy.step = 'printed';
  run.warning = null;
  run.nextStrike = Infinity; // nothing Murphy breaks can hurt paper
  run.events.push('fixed');
  say(run, printedLine());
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
  if (run.router === 'restarting' && (run.routerLeft -= dt) <= 0) endDisaster(run);
  stepBattery(run, dt);
  stepKitchen(run, dt);
  stepMurphy(run, dt);
  stepPrinter(run, dt);
  stepWasher(run, dt);

  const canType = run.openStation === 'desk' && run.laptopOn && run.disaster !== 'file_crash';
  run.working = canType && controls.hold === 'write' && run.work < 100;
  if (run.working) {
    run.work = Math.min(100, run.work + WORK_RATE * streakSpeed(run) * (isHungry(run) ? 0.5 : 1) * dt);
    run.streak = Math.min(STREAK_SECONDS, run.streak + dt);
  } else {
    run.streak = 0;
  }

  const submitting =
    canType && !isSubmitted(run) && controls.hold === 'submit' && run.work >= 100 && run.disaster !== 'wifi_down';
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
  const { station, disaster, warning } = run;
  if (!station) return null;
  const say = (label: string, progress = 0) => ({ station, label, progress });
  const isOpen = run.openStation === station;

  if (warning && warning.id !== 'file_crash' && station === FIX_AT[warning.id]) {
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
      if (disaster === 'file_crash') return say('Press E to reopen the file');
      if (step === 'ready') return say('Press E to print it');
      if (run.work >= 100) {
        if (disaster === 'wifi_down') return say('No Wi-Fi. Fix the router');
        return say('Hold E to submit', run.holdTime / SUBMIT_SECONDS);
      }
      if (isHungry(run)) return say('Hold E to work slowly. You need food', run.work / 100);
      const speed = streakSpeed(run);
      if (speed < 1.1) return say('Hold E to work, Q to save', run.work / 100);
      return say(`Hold E to keep focus x${speed.toFixed(1)}. Q saves but breaks it`, run.work / 100);
    }
    case 'printer': {
      const { step, progress } = run.hardCopy;
      if (step === 'printing') {
        return disaster === 'power_cut' ? say('No power. Fix the breaker', progress) : say('Printing', progress);
      }
      if (step === 'printed') return say(isOpen ? 'Press E to take the pages' : 'Press E to get your pages');
      if (!isOpen) return say('Press E to look at the printer');
      return say(step === 'ready' ? 'Print from the laptop first' : 'Nothing to print');
    }
    case 'charger':
      if (disaster === 'power_cut') return say('No power. Fix the breaker');
      if (run.chargeLeft > 0) return say('Charging', 1 - run.chargeLeft / CHARGE_SECONDS);
      return say(isOpen ? 'Press E to plug it in' : 'Press E to use the charger');
    case 'breaker':
      if (!isOpen) return say('Press E to open the breaker');
      return say(disaster === 'power_cut' ? 'Press E to flip the switch' : 'All switches are on');
    case 'router':
      if (!isOpen) return say('Press E to check the router');
      if (run.router === 'unplugged') return say('Press E to plug it back in');
      if (run.router === 'restarting') return say('Restarting', 1 - run.routerLeft / ROUTER_RESTART);
      return say(disaster === 'wifi_down' ? 'Press E to unplug it' : 'The Wi-Fi is fine');
    case 'stove': {
      const { step, progress } = run.cooking;
      if (step === 'boiling' && progress < 1) return say('Heating the water', progress);
      if (step === 'noodles') return say('Noodles are cooking', progress);
      if (!isOpen) return say(step === 'ready' ? 'Press E to get your dinner' : 'Press E to cook');
      const next = {
        empty: 'Press E to add water',
        water: 'Press E to turn on the stove',
        boiling: 'Press E to add the noodles',
        ready: 'Press E to eat',
      }[step];
      return say(next);
    }
    case 'washer': {
      const { step, progress } = run.washing;
      if (step === 'running') {
        return say(disaster === 'power_cut' ? 'No power. The wash is paused' : 'Washing. Come back later', progress);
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

export function resultFor(run: Run): GameResult | null {
  if (run.won === null) return null;
  const causes = Object.keys(run.cost) as (keyof Run['cost'])[];
  const worst = causes.reduce((a, b) => (run.cost[b] > run.cost[a] ? b : a));
  const costliest = run.cost[worst] > 3 ? worst : null;
  let habit: GameResult['habit'] = 'submit_early';
  if (run.workLost >= 5) habit = 'save_often';
  else if (costliest === 'dead_battery' || costliest === 'power_cut') habit = 'charge_early';
  return { won: run.won, finalWork: run.work, costliest, workLost: run.workLost, habit };
}

function clockText(elapsed: number): string {
  const minutes = START_MINUTES + Math.floor(Math.min(1, elapsed / RUN_SECONDS) * NIGHT_MINUTES);
  return `${Math.floor(minutes / 60) - 12}:${String(minutes % 60).padStart(2, '0')} PM`;
}

const HARD_COPY_LABELS: Record<GameState['hardCopy']['step'], string> = {
  locked: 'Hand in a hard copy',
  ready: 'Print it from the laptop',
  printing: 'Collect it from the printer',
  printed: 'Collect it from the printer',
  carrying: 'Staple it at the desk',
  stapled: 'Put it in the desk drawer',
  filed: 'Hand in a hard copy',
};

function laundryLabel({ washing, laundryDone }: Run): string {
  if (laundryDone) return 'Do the laundry';
  if (washing.step === 'running') return `Laundry is washing (${Math.floor(washing.progress * 100)}%)`;
  return washing.step === 'done' ? 'Collect the laundry' : 'Do the laundry';
}

export function toState(run: Run, phase: GameState['phase']): GameState {
  const playing = phase === 'playing';
  return {
    phase,
    timeLeft: Math.max(0, RUN_SECONDS - run.elapsed),
    clock: clockText(run.elapsed),
    work: run.work,
    savedWork: run.savedWork,
    battery: run.battery,
    charging: run.chargeLeft > 0,
    powerOn: run.disaster !== 'power_cut',
    wifiOn: run.disaster !== 'wifi_down',
    disaster: run.disaster,
    prompt: playing ? promptFor(run) : null,
    murphy: playing && run.line ? { line: run.line.text, source: run.line.source } : null,
    result: phase === 'ended' ? resultFor(run) : null,

    openStation: playing ? run.openStation : null,
    router: run.router,
    hardCopy: { ...run.hardCopy },

    room: run.room,
    hunger: run.hunger,
    cooking: { ...run.cooking },
    tasks: [
      { id: 'submit', label: 'Submit the assignment', done: isSubmitted(run) },
      { id: 'hardcopy', label: HARD_COPY_LABELS[run.hardCopy.step], done: run.hardCopy.step === 'filed' },
      { id: 'dinner', label: 'Eat dinner', done: run.dinnerDone },
      { id: 'laundry', label: laundryLabel(run), done: run.laundryDone },
    ],
    washing: { ...run.washing },
  };
}
