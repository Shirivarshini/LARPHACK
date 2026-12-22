// The game's rules, with no drawing or keyboard code, so they can be tested alone.
import type { GameResult, GameState, StationId } from '../types/game';

export const RUN_SECONDS = 150;
const START_MINUTES = 22 * 60; // 10:00 PM
const NIGHT_MINUTES = 119; // to 11:59 PM

const WORK_RATE = 1.25; // percent per second
const SUBMIT_SECONDS = 4;
const BATTERY_START = 60;
const BATTERY_DRAIN = 1; // per second
const CHARGE_RATE = 3; // per second, before drain
const CHARGE_SECONDS = 20;
const REBOOT_BATTERY = 10; // a dead laptop needs this much to turn back on
const BREAKER_SECONDS = 3;
const POWER_CUTS_AT = [35, 90]; // seconds into the run; Murphy will choose these later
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

/** Everything the rules track. The UI only ever sees the GameState made by toState(). */
export interface Run {
  elapsed: number;
  work: number;
  savedWork: number;
  battery: number;
  laptopOn: boolean;
  chargeLeft: number; // seconds of charge still to come
  powerOn: boolean;
  wifiOn: boolean;
  cutsDone: number;
  bankTaken: boolean;
  station: StationId | null;
  holdTime: number; // seconds E has been held on a timed action
  working: boolean;
  workLost: number;
  batteryDeaths: number;
  darkSeconds: number;
  won: boolean | null; // null while playing
}

export const newRun = (): Run => ({
  elapsed: 0,
  work: 0,
  savedWork: 0,
  battery: BATTERY_START,
  laptopOn: true,
  chargeLeft: 0,
  powerOn: true,
  wifiOn: true,
  cutsDone: 0,
  bankTaken: false,
  station: null,
  holdTime: 0,
  working: false,
  workLost: 0,
  batteryDeaths: 0,
  darkSeconds: 0,
  won: null,
});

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

/** Moves the run forward by dt seconds, in place. */
export function stepRun(run: Run, player: { x: number; y: number }, controls: Controls, dt: number): void {
  if (run.won !== null) return;
  run.elapsed += dt;

  // Hazard: the power cut
  if (run.cutsDone < POWER_CUTS_AT.length && run.elapsed >= POWER_CUTS_AT[run.cutsDone]) {
    run.cutsDone++;
    run.powerOn = false;
    run.chargeLeft = 0;
  }
  if (!run.powerOn) run.darkSeconds += dt;

  // Collectible: the power bank
  if (!run.bankTaken && Math.hypot(POWER_BANK.x - player.x, POWER_BANK.y - player.y) < POWER_BANK.reach) {
    run.bankTaken = true;
    run.battery += POWER_BANK.battery;
  }

  // Battery
  if (run.chargeLeft > 0) {
    run.battery += CHARGE_RATE * dt;
    run.chargeLeft = Math.max(0, run.chargeLeft - dt);
  }
  if (run.laptopOn) run.battery -= BATTERY_DRAIN * dt;
  run.battery = Math.max(0, Math.min(100, run.battery));
  if (run.laptopOn && run.battery === 0) {
    run.laptopOn = false;
    run.batteryDeaths++;
    run.workLost += run.work - run.savedWork;
    run.work = run.savedWork;
  } else if (!run.laptopOn && run.battery >= REBOOT_BATTERY) {
    run.laptopOn = true;
  }

  // Whatever the player is standing at
  const station = nearestStation(player.x, player.y);
  if (station !== run.station) {
    run.station = station;
    run.holdTime = 0;
  }
  run.working = false;
  if (station === 'desk' && run.laptopOn) {
    if (run.work < 100) {
      run.holdTime = 0;
      if (controls.hold) {
        run.working = true;
        run.work = Math.min(100, run.work + WORK_RATE * dt);
      }
    } else if (holdFor(run, controls.hold && run.wifiOn, SUBMIT_SECONDS, dt)) {
      run.won = true;
      return;
    }
    if (controls.save) run.savedWork = run.work;
  } else if (station === 'breaker' && !run.powerOn) {
    if (holdFor(run, controls.hold, BREAKER_SECONDS, dt)) run.powerOn = true;
  } else {
    run.holdTime = 0;
    if (station === 'charger' && run.powerOn && controls.press) run.chargeLeft = CHARGE_SECONDS;
  }

  if (run.elapsed >= RUN_SECONDS) run.won = false;
}

function promptFor(run: Run): GameState['prompt'] {
  const { station } = run;
  if (station === 'desk') {
    if (!run.laptopOn) return { station, label: 'Laptop is dead. Charge it', progress: 0 };
    if (run.work < 100) return { station, label: 'Hold E to work, Q to save', progress: run.work / 100 };
    if (!run.wifiOn) return { station, label: 'No Wi-Fi. Fix the router', progress: 0 };
    return { station, label: 'Hold E to submit', progress: run.holdTime / SUBMIT_SECONDS };
  }
  if (station === 'charger') {
    if (!run.powerOn) return { station, label: 'No power. Fix the breaker', progress: 0 };
    if (run.chargeLeft > 0) return { station, label: 'Charging', progress: 1 - run.chargeLeft / CHARGE_SECONDS };
    return { station, label: 'Press E to charge', progress: 0 };
  }
  if (station === 'breaker' && !run.powerOn) {
    return { station, label: 'Hold E to restore power', progress: run.holdTime / BREAKER_SECONDS };
  }
  return null;
}

function resultFor(run: Run): GameResult | null {
  if (run.won === null) return null;
  return {
    won: run.won,
    finalWork: run.work,
    costliest: run.batteryDeaths > 0 ? 'dead_battery' : run.darkSeconds > 5 ? 'power_cut' : null,
    workLost: run.workLost,
    habit: run.workLost > 0 ? 'save_often' : run.batteryDeaths > 0 ? 'charge_early' : 'submit_early',
  };
}

function clockText(elapsed: number): string {
  const minutes = START_MINUTES + Math.floor(Math.min(1, elapsed / RUN_SECONDS) * NIGHT_MINUTES);
  return `${Math.floor(minutes / 60) - 12}:${String(minutes % 60).padStart(2, '0')} PM`;
}

export function toState(run: Run, phase: GameState['phase']): GameState {
  return {
    phase,
    timeLeft: Math.max(0, RUN_SECONDS - run.elapsed),
    clock: clockText(run.elapsed),
    work: run.work,
    savedWork: run.savedWork,
    battery: run.battery,
    charging: run.chargeLeft > 0,
    powerOn: run.powerOn,
    wifiOn: run.wifiOn,
    disaster: run.powerOn ? null : 'power_cut',
    prompt: phase === 'playing' ? promptFor(run) : null,
    murphy: null,
    result: phase === 'ended' ? resultFor(run) : null,
  };
}
