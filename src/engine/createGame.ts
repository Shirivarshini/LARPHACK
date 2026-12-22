import type { CreateGame, GameResult, GameState, RoomId, StationAction, StationId } from '../types/game';
import { walkToward } from './movement';
import type { MoveInput, Player } from './movement';
import { doorAt, doorToward, PLAYER_START } from './room';
import { createImpact, prefersCalm } from './impact';
import { askMurphyAi } from './murphyAi';
import { findPath } from './path';
import type { Point } from './path';
import {
  closeStation, habitsOf, mainAction, newRun, openStation, resultFor,
  RUN_SECONDS, sprint, STATIONS, stepRun, STREAK_SECONDS, strikeIsNear, toState,
} from './rules';
import { finishNight, readProgress, wear, writeProgress } from '../progress';
import { createScene } from './scene';
import { createSfx } from './sfx';
import { newSlapstick, stumble } from './slapstick';

const MAX_DT = 0.05; // seconds; a slow frame slows the game instead of skipping ahead
const PUBLISH_EVERY = 0.1; // seconds; the contract allows 10 updates a second

const FINALE_SECONDS = 2.6; // the dance or the slump, before the end screen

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
const PAUSE_KEY = 'KeyP';
const SLAP_KEY = 'KeyF';
const WOBBLY_SPEED = 0.8; // after too much coffee
const SPRINT_KEYS = ['ShiftLeft', 'ShiftRight'];
const ZOOM_KEYS: Record<string, number> = { Equal: 0.125, NumpadAdd: 0.125, Minus: -0.125, NumpadSubtract: -0.125 };
const ZOOM_PER_PIXEL = 0.00125; // four notches of a mouse wheel from the normal view to either end

/** Somewhere to walk to by clicking. */
type Destination = { station: StationId } | { room: RoomId };

const newPlayer = (): Player => ({ room: 'bedroom', ...PLAYER_START, facing: Math.PI, moving: false });

export const createGame: CreateGame = (canvas) => {
  const progressAtStart = readProgress();
  const scene = createScene(canvas);
  const sfx = createSfx();
  const impact = createImpact(canvas);
  const listeners = new Set<() => void>();
  const held = new Set<string>(); // physical keys, so W and ArrowUp don't cancel each other
  let pending: StationAction[] = []; // actions since the last frame
  let buttonHeld: 'write' | 'submit' | null = null; // from the UI's close-up
  let walk: { to: Destination; route: Point[] } | null = null;
  let run = newRun(null, { lastDish: progressAtStart.lastDish });
  let slapstick = newSlapstick();
  let player = newPlayer();
  let progress = progressAtStart;
  run.look = progress.look;
  let state = toState(run, 'title', progress);
  let zoom = 0.5; // 0 is the whole flat, 1 is only the player's room
  let sincePublish = 0;
  let untilKeyClick = 0;
  let untilBeat = 0; // the pulse of the last minute, or the party through the wall
  let untilThunder = 8;
  let paused = false;
  let clock = 0; // seconds shown so far, which a pause stops
  let finale = 0; // seconds until the end screen
  let askedAi = false; // once per strike
  let lastNight: GameResult | null = null; // Murphy brings it up next time

  const publish = (phase: GameState['phase']) => {
    sincePublish = 0;
    state = { ...toState(run, phase, progress), paused, muted: sfx.isMuted() };
    if (phase === 'ended') state.result = lastNight;
    listeners.forEach((listener) => listener());
  };
  /** Stops everything: the rules, the drawing, the animations and the sound. */
  function setPaused(on: boolean) {
    paused = on;
    held.clear();
    pending = [];
    buttonHeld = null;
    canvas.parentElement!.classList.toggle('game-paused', on);
    impact.freeze(on);
    sfx.freeze(on);
  }
  const pause = (on: boolean) => {
    if (on === paused || (on && (state.phase !== 'playing' || run.won !== null))) return;
    setPaused(on);
    publish(state.phase);
  };
  const toggleMute = () => {
    sfx.toggleMute();
    publish(state.phase);
  };
  const reset = (phase: GameState['phase']) => {
    setPaused(false);
    held.clear();
    pending = [];
    buttonHeld = null;
    walk = null;
    run = newRun(lastNight, { winStreak: progress.winStreak, lastDish: progress.lastDish });
    run.look = progress.look;
    untilBeat = 0;
    askedAi = false;
    finale = 0;
    slapstick = newSlapstick();
    impact.clear();
    player = newPlayer();
    publish(phase);
  };

  const isOver = () => run.won !== null;
  const close = () => {
    walk = null;
    buttonHeld = null;
    closeStation(run);
  };
  /** The way to a destination, or to the next door on the way there. */
  const routeTo = (to: Destination): Point[] | null => {
    const target = 'station' in to ? STATIONS.find((s) => s.id === to.station) : null;
    const room = 'room' in to ? to.room : target?.room;
    if (!room) return null;
    const point = target?.room === player.room ? target : doorToward(player.room, room)?.at;
    return point ? findPath(player.room, player, point) : null;
  };
  const goTo = (to: Destination) => {
    if (state.phase !== 'playing' || paused || isOver() || run.dozeLeft > 0 || ('station' in to && run.openStation === to.station)) return;
    const route = routeTo(to);
    if (!route) return;
    close();
    walk = { to, route };
  };
  /** E opens whatever is in reach. Once it is open, E works it. */
  const use = () => {
    if (run.dozeLeft > 0) return;
    if (run.sleeping) return close();
    const action = mainAction(run);
    if (action) pending.push(action);
    else if (run.station && !run.openStation) {
      walk = null;
      openStation(run, run.station);
    }
  };

  const onClick = (e: MouseEvent) => {
    const to = scene.pick(e.offsetX, e.offsetY, player.room);
    if (to) goTo(to);
  };
  const onPointerMove = (e: PointerEvent) => {
    const usable = state.phase === 'playing' && scene.pick(e.offsetX, e.offsetY, player.room);
    canvas.style.cursor = usable ? 'pointer' : '';
  };
  const zoomBy = (amount: number) => {
    if (state.phase === 'playing' && !paused) zoom = Math.max(0, Math.min(1, zoom + amount));
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault(); // stops the browser zooming or scrolling the page
    const pixels = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaY * 33 : e.deltaY;
    zoomBy(-pixels * ZOOM_PER_PIXEL * (e.ctrlKey ? 5 : 1)); // a trackpad pinch arrives as tiny ctrl+scrolls
  };
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('pointermove', onPointerMove);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === MUTE_KEY && !e.repeat) toggleMute();
    if (state.phase !== 'playing') return;
    if (e.code === PAUSE_KEY && !e.repeat) return pause(!paused);
    if (paused) {
      if (e.code === CLOSE_KEY) pause(false);
      return;
    }
    if (e.code === CLOSE_KEY) return run.openStation || run.sleeping || walk ? close() : pause(true);
    if (ZOOM_KEYS[e.code]) return zoomBy(ZOOM_KEYS[e.code]);
    if (isOver()) return;
    if (e.code === 'Space') {
      e.preventDefault(); // or it would also press whichever button has focus
      if (!e.repeat) pending.push('blink');
      return;
    }
    if (e.code === SLAP_KEY) {
      if (!e.repeat) pending.push('slap');
      return;
    }
    if (run.golden && e.code === `Key${run.golden.key}`) {
      if (!e.repeat) pending.push('golden');
      return;
    }
    if (!MOVE_KEYS[e.code] && e.code !== USE_KEY && e.code !== SAVE_KEY && !SPRINT_KEYS.includes(e.code)) return;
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
    pause(true);
  };
  const onHide = () => document.hidden && pause(true);
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  const resizer = new ResizeObserver(() => scene.resize(canvas.clientWidth, canvas.clientHeight));
  resizer.observe(canvas);
  scene.resize(canvas.clientWidth, canvas.clientHeight);

  function playEffects() {
    for (const event of run.events) {
      if (event === 'rage') impact.rage();
      if (event === 'slap') impact.slap();
      if (event === 'warning' && run.warning && run.openStation) impact.shadow(run.warning.left);
      if (event === 'dodge') impact.dodge();
      if (event !== 'strike') continue;
      if (run.disaster === 'power_cut') impact.powerCut(run.openStation ? null : scene.locate('breaker'));
      if (run.disaster === 'file_crash') {
        const middle = { x: canvas.clientWidth / 2, y: canvas.clientHeight * 0.45 };
        const laptop = run.openStation ? middle : scene.locate('desk');
        if (laptop) impact.fileCrash(laptop);
      }
    }
  }

  /** Back to the room, for a dance or a slump before the end screen. */
  function startFinale() {
    const calm = prefersCalm();
    finale = calm ? 0 : FINALE_SECONDS;
    walk = null;
    player.moving = player.running = false;
    player.stagger = player.startle = 0;
    run.openStation = run.station = null;
    run.sleeping = false;
    run.line = null;
    if (run.won) {
      player.facing = Math.PI / 4; // toward the camera
      sfx.play('slam');
      impact.slam();
    }
    publish('playing');
  }

  function update(dt: number) {
    if (isOver()) {
      finale -= dt;
      if (finale <= 0) {
        impact.clear();
        publish('ended');
      }
      return;
    }
    const input: MoveInput = { up: false, down: false, left: false, right: false };
    const asleep = run.dozeLeft > 0;
    if (asleep) walk = null;
    for (const code of asleep ? [] : held) if (MOVE_KEYS[code]) input[MOVE_KEYS[code]] = true;
    if (input.up || input.down || input.left || input.right) close(); // walking away beats everything
    const wantsSprint = SPRINT_KEYS.some((key) => held.has(key));
    const moving = !!walk || input.up !== input.down || input.left !== input.right;
    const wobbly = run.wobbleLeft > 0;
    const pace = sprint(run, wantsSprint, moving, dt);
    const speed = pace * (wobbly ? WOBBLY_SPEED : 1);
    const sway = wobbly && !prefersCalm() ? Math.sin(run.elapsed * 2.6) * 0.75 : 0;
    impact.wobble(wobbly);
    player.running = pace > 1;
    player.stagger = Math.max(0, (player.stagger ?? 0) - dt);
    player.startle = Math.max(0, (player.startle ?? 0) - dt);
    if (walk) {
      if (walkToward(player, walk.route[0], dt, speed)) walk.route.shift();
      if (!walk.route.length) {
        const { to } = walk;
        const target = 'station' in to ? STATIONS.find((s) => s.id === to.station) : null;
        if (target?.room === player.room) {
          walk = null;
          player.moving = false;
          player.facing = target.facing;
          run.station = target.id;
          openStation(run, target.id);
        }
      }
    } else {
      const oops = stumble(slapstick, player, input, dt, speed, sway, prefersCalm());
      if (oops) run.events.push(oops);
      if (oops === 'bonk') impact.bonk(scene.locate('head')!);
    }

    const door = doorAt(player.room, player.x, player.y);
    if (door) {
      player.room = door.to;
      Object.assign(player, door.arrive);
      if (walk) {
        const arrived = 'room' in walk.to && walk.to.room === player.room;
        const route = arrived ? null : routeTo(walk.to);
        walk = route && { to: walk.to, route };
      }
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

    playEffects();
    for (const event of run.events) sfx.play(event);
    run.events.length = 0;
    untilKeyClick -= dt;
    if (run.working && untilKeyClick <= 0) {
      const focus = run.streak / STREAK_SECONDS;
      sfx.type(focus);
      untilKeyClick = 0.17 - 0.08 * focus + Math.random() * 0.05;
    }

    untilBeat -= dt;
    const left = RUN_SECONDS - run.elapsed;
    if (untilBeat <= 0) {
      if (left <= 60) sfx.beat(1 - left / 60);
      else if (run.twist === 'party') sfx.party();
      untilBeat = left <= 15 ? 0.5 : left <= 60 ? 1 : 60 / 110;
    }
    if (run.twist === 'storm' && (untilThunder -= dt) <= 0) {
      sfx.thunder();
      untilThunder = 12 + Math.random() * 14;
    }

    sincePublish += dt;
    if (run.won !== null) {
      const night = finishNight(progress, resultFor(run)!, RUN_SECONDS - run.elapsed, {
        date: Date.now(), twist: run.twist, dish: run.dish, dodges: run.dodges, slaps: run.slaps, ate: run.dinnerDone,
      });
      progress = night.progress;
      lastNight = night.result;
      writeProgress(progress);
      startFinale();
    } else if (sincePublish >= PUBLISH_EVERY) {
      publish('playing');
    }
  }

  let last = performance.now();
  let frame = requestAnimationFrame(function tick(now) {
    const dt = Math.max(0, Math.min(MAX_DT, (now - last) / 1000)) * impact.speed(performance.now());
    last = now;
    frame = requestAnimationFrame(tick);
    if (paused) return;
    clock += dt;
    if (state.phase === 'playing') update(dt);
    scene.render(player, run, clock, dt, state.phase === 'title' ? 0 : isOver() ? 1 : zoom);
  });

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    actions: {
      pause,
      toggleMute,
      wear: (item) => {
        progress = wear(progress, item);
        writeProgress(progress);
        run.look = progress.look;
        publish(state.phase);
      },
      start: () => {
        sfx.unlock();
        reset('playing');
      },
      toTitle: () => reset('title'),
      open: (station) => goTo({ station }),
      close,
      act: (action) => {
        if (state.phase === 'playing' && !paused) pending.push(action);
      },
      hold: (action) => {
        buttonHeld = paused ? null : action;
      },
    },
    destroy() {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.style.cursor = '';
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onHide);
      listeners.clear();
      sfx.destroy();
      impact.destroy();
      scene.destroy();
    },
  };
};
