// Sprinting into things and past the cat. Only for laughs: it never costs more than a moment.
import type { MoveInput, Player } from './movement';
import { canStand, movePlayer } from './movement';
import { CAT_AT } from './room';

const RUN_UP = 0.35; // seconds of sprinting before a wall can hurt
export const STAGGER_SECONDS = 0.4;
const BONK_AGAIN = 6; // seconds
const RECOIL = 0.5; // tiles per second, backwards
export const STARTLE_SECONDS = 0.55;
const STARTLE_AGAIN = 8;
const CAT_NEAR = 1.3; // tiles

export interface Slapstick {
  runUp: number;
  bonkWait: number;
  catWait: number;
}
export const newSlapstick = (): Slapstick => ({ runUp: 0, bonkWait: 0, catWait: 0 });

/** Moves the player by hand, and says if something silly just happened. */
export function stumble(
  s: Slapstick, p: Player, input: MoveInput, dt: number, speed: number, sway: number, calm: boolean,
): 'bonk' | 'startle' | null {
  s.bonkWait = Math.max(0, s.bonkWait - dt);
  s.catWait = Math.max(0, s.catWait - dt);
  if (p.stagger) {
    p.moving = false;
    const x = p.x - Math.sin(p.facing) * RECOIL * dt;
    const y = p.y - Math.cos(p.facing) * RECOIL * dt;
    if (canStand(p.room, x, y)) Object.assign(p, { x, y });
    return null;
  }
  const hit = movePlayer(p, input, dt, speed, sway);
  if (!p.running) {
    s.runUp = 0;
    return null;
  }
  if (hit) {
    const hard = s.runUp >= RUN_UP && s.bonkWait === 0;
    s.runUp = 0;
    if (!hard) return null;
    s.bonkWait = BONK_AGAIN;
    if (!calm) p.stagger = STAGGER_SECONDS;
    return 'bonk';
  }
  s.runUp += dt;
  if (p.room === 'laundry' && s.catWait === 0 && Math.hypot(p.x - CAT_AT.x, p.y - CAT_AT.y) < CAT_NEAR) {
    s.catWait = STARTLE_AGAIN;
    if (!calm) p.startle = STARTLE_SECONDS;
    return 'startle';
  }
  return null;
}
