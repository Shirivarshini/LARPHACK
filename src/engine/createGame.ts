import type { CreateGame, GameResult, GameState, StationAction, StationId } from '../types/game';
import { movePlayer, walkToward } from './movement';
import type { MoveInput, Player } from './movement';
import { PLAYER_START } from './room';
import { askMurphyAi } from './murphyAi';
import { findPath } from './path';
import type { Point } from './path';
import {
  closeStation, habitsOf, mainAction, newRun, openStation, resultFor,
  STATIONS, stepRun, STREAK_SECONDS, strikeIsNear, toState,
} from './rules';
import { createScene } from './scene';
import { createSfx } from './sfx';

const MAX_DT = 0.05; // seconds; a slow frame slows the game instead of skipping ahead
const PUBLISH_EVERY = 0.1; // seconds; the contract allows 10 updates a second

const MOVE_KEYS: Record<string, keyof MoveInput> = {
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
};
const USE_KEY = 'KeyE';
const SAVE_KEY = 'KeyQ';
const MUTE_KEY = 'KeyM';
const CLOSE_KEY = 'Escape';

const newPlayer = (): Player => ({ ...PLAYER_START, facing: Math.PI, moving: false });

export const createGame: CreateGame = (canvas) => {
  const scene = createScene(canvas);
  const sfx = createSfx();
  const listeners = new Set<() => void>();
  const held = new Set<string>(); // physical keys, so W and ArrowUp don't cancel each other
  let pending: StationAction[] = []; // actions since the last frame
  let buttonHeld: 'write' | 'submit' | null = null; // from the UI's close-up
  let walk: { station: StationId; route: Point[] } | null = null;
  let run = newRun();
  let player = newPlayer();
  let state = toState(run, 'title');
  let sincePublish = 0;
  let untilKeyClick = 0;
  let askedAi = false; // once per strike
  let lastNight: GameResult | null = null; // Murphy brings it up next time

  const publish = (phase: GameState['phase']) => {
    sincePublish = 0;
    state = toState(run, phase);
    listeners.forEach((listener) => listener());
  };
  const reset = (phase: GameState['phase']) => {
    held.clear();
    pending = [];
    buttonHeld = null;
    walk = null;
    run = newRun(lastNight);
    askedAi = false;
    player = newPlayer();
    publish(phase);
  };

  const close = () => {
    walk = null;
    buttonHeld = null;
    closeStation(run);
  };
  /** Walks to an object, then opens its close-up. */
  const goTo = (station: StationId) => {
    const target = STATIONS.find((s) => s.id === station);
    if (state.phase !== 'playing' || run.openStation === station || !target) return;
    const route = findPath(player, target);
    if (!route) return;
    close();
    walk = { station, route };
  };
  /** E opens whatever is in reach. Once it is open, E works it. */
  const use = () => {
    const action = mainAction(run);
    if (action) pending.push(action);
    else if (run.station && !run.openStation) {
      walk = null;
      openStation(run, run.station);
    }
  };

  const onClick = (e: MouseEvent) => {
    const station = scene.pick(e.offsetX, e.offsetY);
    if (station) goTo(station);
  };
  const onPointerMove = (e: PointerEvent) => {
    const usable = state.phase === 'playing' && scene.pick(e.offsetX, e.offsetY);
    canvas.style.cursor = usable ? 'pointer' : '';
  };
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('pointermove', onPointerMove);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === MUTE_KEY && !e.repeat) sfx.toggleMute();
    if (state.phase !== 'playing') return;
    if (e.code === CLOSE_KEY) return close();
    if (!MOVE_KEYS[e.code] && e.code !== USE_KEY && e.code !== SAVE_KEY) return;
    if (!e.repeat) {
      if (e.code === SAVE_KEY) pending.push('save');
      if (e.code === USE_KEY) use();
    }
    held.add(e.code);
    e.preventDefault(); // stops arrow keys scrolling the page
  };
  const onKeyUp = (e: KeyboardEvent) => held.delete(e.code);
  const onBlur = () => {
    held.clear();
    buttonHeld = null;
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  const resizer = new ResizeObserver(() => scene.resize(canvas.clientWidth, canvas.clientHeight));
  resizer.observe(canvas);
  scene.resize(canvas.clientWidth, canvas.clientHeight);

  function update(dt: number) {
    const input: MoveInput = { up: false, down: false, left: false, right: false };
    for (const code of held) if (MOVE_KEYS[code]) input[MOVE_KEYS[code]] = true;
    if (input.up || input.down || input.left || input.right) close(); // walking away beats everything
    if (walk) {
      const target = STATIONS.find((s) => s.id === walk?.station)!;
      if (walkToward(player, walk.route[0], dt)) walk.route.shift();
      if (!walk.route.length) {
        walk = null;
        player.moving = false;
        player.facing = target.facing;
        run.station = target.id;
        openStation(run, target.id);
      }
    } else {
      movePlayer(player, input, dt);
    }

    const keyHeld = held.has(USE_KEY) ? (run.work < 100 ? 'write' : 'submit') : null;
    stepRun(run, player, { hold: buttonHeld ?? keyHeld, actions: pending }, dt);
    pending = [];

    if (run.events.includes('warning')) askedAi = false;
    if (!askedAi && strikeIsNear(run)) {
      askedAi = true;
      const asking = run;
      const strike = Object.values(run.strikes).reduce((a, b) => a + b);
      void askMurphyAi(habitsOf(run)).then((idea) => {
        // Ignore an answer that arrives after its strike has begun.
        if (Object.values(asking.strikes).reduce((a, b) => a + b) === strike) asking.suggestion = idea;
      });
    }

    for (const event of run.events) sfx.play(event);
    run.events.length = 0;
    untilKeyClick -= dt;
    if (run.working && untilKeyClick <= 0) {
      const focus = run.streak / STREAK_SECONDS;
      sfx.type(focus);
      untilKeyClick = 0.17 - 0.08 * focus + Math.random() * 0.05;
    }

    sincePublish += dt;
    if (run.won !== null) {
      player.moving = false;
      lastNight = resultFor(run);
      publish('ended');
    } else if (sincePublish >= PUBLISH_EVERY) {
      publish('playing');
    }
  }

  let last = performance.now();
  let frame = requestAnimationFrame(function tick(now) {
    const dt = Math.max(0, Math.min(MAX_DT, (now - last) / 1000));
    last = now;
    if (state.phase === 'playing') update(dt);
    scene.render(player, run, now / 1000, dt);
    frame = requestAnimationFrame(tick);
  });

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    actions: {
      start: () => {
        sfx.unlock();
        reset('playing');
      },
      toTitle: () => reset('title'),
      open: goTo,
      close,
      act: (action) => {
        if (state.phase === 'playing') pending.push(action);
      },
      hold: (action) => {
        buttonHeld = action;
      },
    },
    destroy() {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.style.cursor = '';
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      listeners.clear();
      sfx.destroy();
      scene.destroy();
    },
  };
};
