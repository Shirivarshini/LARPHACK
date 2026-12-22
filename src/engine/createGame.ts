import type { CreateGame, GameResult, GameState } from '../types/game';
import { movePlayer } from './movement';
import type { MoveInput, Player } from './movement';
import { PLAYER_START } from './room';
import { askMurphyAi } from './murphyAi';
import { habitsOf, newRun, resultFor, stepRun, STREAK_SECONDS, strikeIsNear, toState } from './rules';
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

const newPlayer = (): Player => ({ ...PLAYER_START, facing: Math.PI, moving: false });

export const createGame: CreateGame = (canvas) => {
  const scene = createScene(canvas);
  const sfx = createSfx();
  const listeners = new Set<() => void>();
  const held = new Set<string>(); // physical keys, so W and ArrowUp don't cancel each other
  const pressed = new Set<string>(); // keys that went down since the last frame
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
    pressed.clear();
    run = newRun(lastNight);
    askedAi = false;
    player = newPlayer();
    publish(phase);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === MUTE_KEY && !e.repeat) sfx.toggleMute();
    if (state.phase !== 'playing') return;
    if (!MOVE_KEYS[e.code] && e.code !== USE_KEY && e.code !== SAVE_KEY) return;
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
    e.preventDefault(); // stops arrow keys scrolling the page
  };
  const onKeyUp = (e: KeyboardEvent) => held.delete(e.code);
  const onBlur = () => held.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  const resizer = new ResizeObserver(() => scene.resize(canvas.clientWidth, canvas.clientHeight));
  resizer.observe(canvas);
  scene.resize(canvas.clientWidth, canvas.clientHeight);

  function update(dt: number) {
    const input: MoveInput = { up: false, down: false, left: false, right: false };
    for (const code of held) if (MOVE_KEYS[code]) input[MOVE_KEYS[code]] = true;
    movePlayer(player, input, dt);
    stepRun(
      run,
      player,
      { hold: held.has(USE_KEY), press: pressed.has(USE_KEY), save: pressed.has(SAVE_KEY) },
      dt,
    );
    pressed.clear();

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
      // Contract v2 stand-ins until slice 4.
      open: () => {},
      close: () => {},
      act: () => {},
      hold: () => {},
    },
    destroy() {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      listeners.clear();
      sfx.destroy();
      scene.destroy();
    },
  };
};
