import type { CreateGame, GameState } from '../types/game';
import { movePlayer } from './movement';
import type { MoveInput, Player } from './movement';
import { PLAYER_START } from './room';
import { createScene } from './scene';

const RUN_SECONDS = 150;

const KEYS: Record<string, keyof MoveInput> = {
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
};

const newState = (phase: GameState['phase']): GameState => ({
  phase,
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
});

const newPlayer = (): Player => ({ ...PLAYER_START, facing: Math.PI, moving: false });

// So far: room, movement and collision. The clock, work and disasters come next.
export const createGame: CreateGame = (canvas) => {
  const scene = createScene(canvas);
  const listeners = new Set<() => void>();
  const held = new Set<string>(); // physical keys, so W and ArrowUp don't cancel each other
  let state = newState('title');
  let player = newPlayer();

  const publish = (next: GameState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };
  const reset = (phase: GameState['phase']) => {
    held.clear();
    player = newPlayer();
    publish(newState(phase));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (state.phase !== 'playing' || !KEYS[e.code] || e.ctrlKey || e.metaKey || e.altKey) return;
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

  let last = performance.now();
  let frame = requestAnimationFrame(function tick(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    const input: MoveInput = { up: false, down: false, left: false, right: false };
    held.forEach((code) => (input[KEYS[code]] = true));
    movePlayer(player, input, dt);
    scene.render(player, state.powerOn, now / 1000, dt);
    frame = requestAnimationFrame(tick);
  });

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    actions: {
      start: () => reset('playing'),
      toTitle: () => reset('title'),
    },
    destroy() {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      listeners.clear();
      scene.destroy();
    },
  };
};
