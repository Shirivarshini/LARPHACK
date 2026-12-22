// Finds a walkable route around the furniture, for click-to-walk.
import type { RoomId } from '../types/game';
import { canStand } from './movement';
import { ROOM_D, ROOM_W } from './room';

export interface Point {
  x: number;
  y: number;
}

const STEP = 0.2; // grid spacing in tiles
const COLS = Math.round(ROOM_W / STEP) + 1;
const ROWS = Math.round(ROOM_D / STEP) + 1;

/** True if the player can walk straight from a to b. */
function clearLine(room: RoomId, a: Point, b: Point): boolean {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.02);
  for (let i = 1; i <= steps; i++) {
    if (!canStand(room, a.x + ((b.x - a.x) * i) / steps, a.y + ((b.y - a.y) * i) / steps)) return false;
  }
  return true;
}

/** Points to walk through, ending at `to`. Null if there is no way there. */
export function findPath(room: RoomId, from: Point, to: Point): Point[] | null {
  if (clearLine(room, from, to)) return [to];

  const at = (i: number): Point => ({ x: (i % COLS) * STEP, y: Math.floor(i / COLS) * STEP });
  // Breadth-first search, starting from every grid point the player can step straight onto.
  const cameFrom = new Map<number, number>();
  const queue: number[] = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const p = at(i);
    if (Math.hypot(p.x - from.x, p.y - from.y) <= STEP * 1.5 && canStand(room, p.x, p.y) && clearLine(room, from, p)) {
      cameFrom.set(i, -1);
      queue.push(i);
    }
  }
  let end = -1;
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q];
    const p = at(i);
    if (Math.hypot(p.x - to.x, p.y - to.y) <= STEP * 1.5 && clearLine(room, p, to)) {
      end = i;
      break;
    }
    const col = i % COLS;
    for (const next of [i - COLS, i + COLS, col > 0 ? i - 1 : -1, col < COLS - 1 ? i + 1 : -1]) {
      if (next < 0 || next >= COLS * ROWS || cameFrom.has(next)) continue;
      const n = at(next);
      if (!canStand(room, n.x, n.y)) continue;
      cameFrom.set(next, i);
      queue.push(next);
    }
  }
  if (end < 0) return null;

  const grid: Point[] = [to];
  for (let i = end; i >= 0; i = cameFrom.get(i)!) grid.unshift(at(i));

  // Skip points that aren't needed, so the walk looks natural instead of following the grid.
  const route: Point[] = [];
  let here = from;
  let next = 0;
  while (next < grid.length) {
    let far = next;
    for (let i = grid.length - 1; i > next; i--) {
      if (clearLine(room, here, grid[i])) {
        far = i;
        break;
      }
    }
    route.push(grid[far]);
    here = grid[far];
    next = far + 1;
  }
  return route;
}
