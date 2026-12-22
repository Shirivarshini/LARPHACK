// The game's rules, with no drawing, sound or keyboard code, so they can be tested alone.
import type { DisasterId, GameResult, GameState, StationId } from '../types/game';
import { boredLine, chooseDisaster, openingLine, stillMakesSense, sulkLine, warningLine } from './murphy';
import type { Habits, Suggestion } from './murphy';

export const RUN_SECONDS = 150;
const START_MINUTES = 22 * 60; // 10:00 PM
const NIGHT_MINUTES = 119; // to 11:59 PM

// Work
const WORK_RATE = 0.76; // percent per second, before the focus streak
const STREAK_BONUS = 1; // a full streak works 2x as fast
export const STREAK_SECONDS = 12; // time to build a full streak
const SUBMIT_SECONDS = 4;

// Battery
const BATTERY_START = 60;
const BATTERY_DRAIN = 1; // per second
const CHARGE_RATE = 3; // per second, before drain
const CHARGE_SECONDS = 20;
const REBOOT_BATTERY = 10; // a dead laptop needs this much to turn back on

// Murphy
const FIRST_STRIKE = 30; // act 1 is calm
const LAST_STRETCH = 100; // act 3 starts here
const STRIKE_GAP = 25;
const LAST_STRETCH_GAP = 18;
const CALM_SECONDS = 8; // always some peace after a disaster ends
const WARNING_SECONDS = 3;
const ASK_AI_SECONDS = 7; // longer than the AI's 5.5s limit
const SELF_REPAIR_SECONDS = 20; // power and Wi-Fi come back by themselves
const DODGE_UNSAVED = 2; // this little unsaved work isn't worth crashing
const LINE_SECONDS = 4;
const FIX_SECONDS: Record<DisasterId, number> = { power_cut: 3, wifi_down: 3, file_crash: 2 };
const FIX_AT: Record<DisasterId, StationId> = {
  power_cut: 'breaker',
  wifi_down: 'router',
  file_crash: 'desk',
};

const REACH = 0.9;
export const POWER_BANK = { x: 7.2, y: 5.2, reach: 0.5, battery: 25 };

const STATIONS: { id: StationId; x: number; y: number }[] = [
  { id: 'desk', x: 4.3, y: 1.6 },
  { id: 'charger', x: 1.1, y: 4.95 },
  { id: 'breaker', x: 0.5, y: 3.95 },
  { id: 'router', x: 7.1, y: 1.4 },
];

export interface Controls {
  hold: boolean; // E is down
  press: boolean; // E went down this frame
  save: boolean; // Q went down this frame
}

/** Things that just happened, for sound effects. */
export type GameEvent =
  | 'warning' | 'strike' | 'dodge' | 'fixed'
  | 'save' | 'charge' | 'pickup' | 'dead' | 'win' | 'lose';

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
  station: StationId | null;
  holdTime: number; // seconds E has been held on a timed action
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
  station: null,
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
});

/** True shortly before a strike, which is when to ask the AI for its idea. */
export const strikeIsNear = (run: Run) =>
  !run.disaster && !run.warning && run.nextStrike - run.elapsed <= ASK_AI_SECONDS;

function nearestStation(x: number, y: number): StationId | null {
  let best: StationId | null = null;
  let bestDistance = REACH;
  for (const s of STATIONS) {
    const distance = Math.hypot(s.x - x, s.y - y);
    if (distance < bestDistance) {
      best = s.id;
      bestDistance = distance;
    }
  }
  return best;
}

/** Counts up while E is held. Letting go, or walking away, starts it again. */
function holdFor(run: Run, held: boolean, seconds: number, dt: number): boolean {
  run.holdTime = held ? run.holdTime + dt : 0;
  if (run.holdTime < seconds) return false;
  run.holdTime = 0;
  return true;
}

function loseUnsaved(run: Run, cause: 'file_crash' | 'dead_battery') {
  const lost = run.work - run.savedWork;
  run.workLost += lost;
  run.cost[cause] += lost / WORK_RATE;
  run.work = run.savedWork;
}

function endDisaster(run: Run) {
  run.disaster = null;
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

/** Moves the run forward by dt seconds, in place. */
export function stepRun(run: Run, player: { x: number; y: number }, controls: Controls, dt: number): void {
  if (run.won !== null) return;
  run.elapsed += dt;

  const station = nearestStation(player.x, player.y);
  if (station !== run.station) {
    run.station = station;
    run.holdTime = 0;
  }

  // Saving comes first, so pressing Q at the last moment still beats a crash.
  const canType = station === 'desk' && run.laptopOn && run.disaster !== 'file_crash';
  if (canType && controls.save && run.savedWork < run.work) {
    run.savedWork = run.work;
    run.savedAt = run.elapsed;
    run.streak = 0;
    run.events.push('save');
  }

  if (!run.bankTaken && Math.hypot(POWER_BANK.x - player.x, POWER_BANK.y - player.y) < POWER_BANK.reach) {
    run.bankTaken = true;
    run.battery += POWER_BANK.battery;
    run.events.push('pickup');
  }
  stepBattery(run, dt);
  stepMurphy(run, dt);

  run.working = false;
  if (run.disaster && station === FIX_AT[run.disaster] && (run.disaster !== 'file_crash' || run.laptopOn)) {
    if (holdFor(run, controls.hold, FIX_SECONDS[run.disaster], dt)) endDisaster(run);
  } else if (station === 'desk' && run.laptopOn) {
    if (run.work < 100) {
      run.holdTime = 0;
      if (controls.hold) {
        run.working = true;
        run.work = Math.min(100, run.work + WORK_RATE * streakSpeed(run) * dt);
        run.streak = Math.min(STREAK_SECONDS, run.streak + dt);
      }
    } else if (holdFor(run, controls.hold && run.disaster !== 'wifi_down', SUBMIT_SECONDS, dt)) {
      run.won = true;
      run.events.push('win');
      return;
    }
  } else {
    run.holdTime = 0;
    if (station === 'charger' && controls.press && run.disaster !== 'power_cut' && run.chargeLeft === 0) {
      run.chargeLeft = CHARGE_SECONDS;
      run.events.push('charge');
    }
  }
  if (!run.working) run.streak = 0;

  if (run.elapsed >= RUN_SECONDS) {
    run.won = false;
    run.events.push('lose');
  }
}

function promptFor(run: Run): GameState['prompt'] {
  const { station, disaster, warning } = run;
  if (!station) return null;
  if (station === 'desk' && !run.laptopOn) return { station, label: 'Laptop is dead. Charge it', progress: 0 };
  if (disaster && station === FIX_AT[disaster]) {
    const label = {
      power_cut: 'Hold E to restore power',
      wifi_down: 'Hold E to restart the router',
      file_crash: 'Hold E to reopen the file',
    }[disaster];
    return { station, label, progress: run.holdTime / FIX_SECONDS[disaster] };
  }
  if (station === 'desk') {
    if (run.work < 100) {
      const speed = streakSpeed(run);
      const label = speed >= 1.1 ? `Hold E to keep focus x${speed.toFixed(1)}. Q saves but breaks it` : 'Hold E to work, Q to save';
      return { station, label, progress: run.work / 100 };
    }
    if (disaster === 'wifi_down') return { station, label: 'No Wi-Fi. Fix the router', progress: 0 };
    return { station, label: 'Hold E to submit', progress: run.holdTime / SUBMIT_SECONDS };
  }
  if (station === 'charger') {
    if (disaster === 'power_cut') return { station, label: 'No power. Fix the breaker', progress: 0 };
    if (run.chargeLeft > 0) return { station, label: 'Charging', progress: 1 - run.chargeLeft / CHARGE_SECONDS };
    return { station, label: 'Press E to charge', progress: 0 };
  }
  if (warning && station === FIX_AT[warning.id]) {
    const label = station === 'breaker' ? 'Stay here to guard the breaker' : 'Stay here to guard the router';
    return { station, label, progress: 1 - warning.left / WARNING_SECONDS };
  }
  return null;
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

    // Contract v2 stand-ins. Slices 4 to 6 replace these with real values.
    room: 'bedroom',
    openStation: null,
    hunger: 100,
    tasks: [{ id: 'submit', label: 'Submit the assignment', done: run.won === true }],
    cooking: { step: 'empty', progress: 0 },
    washing: { step: 'empty', progress: 0 },
    router: 'on',
  };
}
