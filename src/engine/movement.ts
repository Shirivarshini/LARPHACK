import type { RoomId } from '../types/game';
import { ROOM_D, ROOM_W, ROOMS } from './room';

const SPEED = 2.6; // tiles per second
const RADIUS = 0.28;

export interface Player {
  room: RoomId;
  x: number;
  y: number;
  facing: number; // radians
  moving: boolean;
  running?: boolean;
  stagger?: number; // seconds left of holding his head
  startle?: number; // seconds left of the jump the cat gave him
}

export interface MoveInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

export function canStand(room: RoomId, x: number, y: number): boolean {
  if (x < RADIUS || y < RADIUS || x > ROOM_W - RADIUS || y > ROOM_D - RADIUS) return false;
  return !ROOMS[room].furniture.some(({ footprint: f }) => {
    if (!f) return false;
    const dx = x - Math.max(f[0], Math.min(x, f[0] + f[2]));
    const dy = y - Math.max(f[1], Math.min(y, f[1] + f[3]));
    return dx * dx + dy * dy < RADIUS * RADIUS;
  });
}

/** Moves the player in place. Returns true if something stood in the way. Keys follow the screen, so "up" is away from the camera. */
export function movePlayer(p: Player, input: MoveInput, dt: number, speed = 1, sway = 0): boolean {
  const h = Number(input.right) - Number(input.left);
  const v = Number(input.down) - Number(input.up);
  const dx = h + v;
  const dy = v - h;
  const len = Math.hypot(dx, dy);
  p.moving = len > 0;
  if (!p.moving) return false;

  // Sway turns the way he walks, for when he can't go straight.
  const sx = dx * Math.cos(sway) - dy * Math.sin(sway);
  const sy = dx * Math.sin(sway) + dy * Math.cos(sway);
  p.facing = Math.atan2(sx, sy);
  // One axis at a time, so the player slides along furniture instead of sticking.
  const nx = p.x + (sx / len) * SPEED * speed * dt;
  const freeX = canStand(p.room, nx, p.y);
  if (freeX) p.x = nx;
  const ny = p.y + (sy / len) * SPEED * speed * dt;
  const freeY = canStand(p.room, p.x, ny);
  if (freeY) p.y = ny;
  return !freeX || !freeY;
}

/** Walks toward a point in place. Returns true on arrival. */
export function walkToward(p: Player, to: { x: number; y: number }, dt: number, speed = 1): boolean {
  const dx = to.x - p.x;
  const dy = to.y - p.y;
  const distance = Math.hypot(dx, dy);
  const step = SPEED * speed * dt;
  p.moving = true;
  if (distance <= step) {
    p.x = to.x;
    p.y = to.y;
    return true;
  }
  p.facing = Math.atan2(dx, dy);
  p.x += (dx / distance) * step;
  p.y += (dy / distance) * step;
  return false;
}
