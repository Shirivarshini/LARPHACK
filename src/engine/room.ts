import type { RoomId, StationId } from '../types/game';

// Room layouts. In every room x runs along the back wall, y comes toward the camera, z is up. Units are tiles.

export type Rgb = [number, number, number];
export type Glow = 'lamp' | 'laptop' | 'router' | 'charger' | 'flame' | 'printer' | 'washer';
/** [x, y, z, width, depth, height, colour, glow] */
export type Box = [number, number, number, number, number, number, Rgb, Glow?];
/** Floor area the player can't enter: [x, y, width, depth] */
export type Footprint = [number, number, number, number];

export const ROOM_W = 8;
export const ROOM_D = 6;
export const WALL_H = 3;
export const PLAYER_START = { x: 4.3, y: 2 };
export const LAPTOP_POS = { x: 4.3, y: 0.95, z: 1.3 };
export const WINDOW = { x0: 3.1, x1: 5.5, z0: 1.55, z1: 2.75 };

const WOOD: Rgb = [156, 104, 64];
const DARK_WOOD: Rgb = [122, 80, 50];
const METAL: Rgb = [60, 60, 70];
const BLACK: Rgb = [40, 44, 54];
const GREEN: Rgb = [110, 255, 150];
const CREAM: Rgb = [232, 226, 212];

/** Objects with a `station` can be clicked. */
export interface Furniture {
  station?: StationId;
  footprint: Footprint | null;
  boxes: Box[];
}

const BEDROOM: Furniture[] = [
  {
    // Bed
    station: 'bed',
    footprint: [0.2, 0.3, 2, 3],
    boxes: [
      [0.2, 0.3, 0, 2, 3, 0.35, DARK_WOOD],
      [0.28, 0.38, 0.35, 1.84, 2.84, 0.24, [226, 218, 204]],
      [0.55, 0.5, 0.59, 1.3, 0.55, 0.16, [246, 242, 234]],
      [0.24, 1.4, 0.35, 1.92, 1.86, 0.31, [196, 78, 68]],
    ],
  },
  {
    // Desk with laptop, mug and lamp
    station: 'desk',
    footprint: [3.2, 0.2, 2.2, 1],
    boxes: [
      [3.25, 0.25, 0, 0.12, 0.9, 0.82, DARK_WOOD],
      [4.6, 0.25, 0, 0.72, 0.9, 0.82, DARK_WOOD],
      [3.2, 0.2, 0.82, 2.2, 1, 0.09, WOOD],
      [3.9, 0.5, 0.91, 0.8, 0.06, 0.55, [150, 205, 250], 'laptop'],
      [3.9, 0.58, 0.91, 0.8, 0.45, 0.05, [70, 76, 90]],
      [3.5, 0.75, 0.91, 0.14, 0.14, 0.18, [232, 120, 70]],
      [5, 0.42, 0.91, 0.24, 0.24, 0.05, METAL],
      [5.09, 0.51, 0.96, 0.06, 0.06, 0.45, METAL],
      [4.94, 0.36, 1.38, 0.36, 0.36, 0.24, [255, 214, 140], 'lamp'],
    ],
  },
  {
    // Router on a cabinet
    station: 'router',
    footprint: [6.8, 0.2, 1, 0.8],
    boxes: [
      [6.8, 0.2, 0, 1, 0.8, 1.3, [92, 112, 124]],
      [7, 0.4, 1.3, 0.6, 0.4, 0.12, BLACK],
      [7.05, 0.44, 1.42, 0.04, 0.04, 0.36, BLACK],
      [7.5, 0.44, 1.42, 0.04, 0.04, 0.36, BLACK],
      [7.15, 0.8, 1.33, 0.1, 0.02, 0.06, GREEN, 'router'],
    ],
  },
  {
    // Charger
    station: 'charger',
    footprint: [2.4, 0.2, 0.6, 0.5],
    boxes: [
      [2.4, 0.2, 0, 0.6, 0.5, 0.5, [214, 168, 66]],
      [2.63, 0.7, 0.28, 0.14, 0.02, 0.1, GREEN, 'charger'],
    ],
  },
  {
    // Printer on a low cabinet
    station: 'printer',
    footprint: [5.5, 0.2, 1, 0.75],
    boxes: [
      [5.5, 0.2, 0, 1, 0.75, 0.5, [92, 112, 124]],
      [5.57, 0.3, 0.5, 0.86, 0.55, 0.3, CREAM],
      [5.65, 0.25, 0.72, 0.7, 0.12, 0.3, [70, 76, 90]],
      [5.62, 0.81, 0.53, 0.76, 0.12, 0.05, [70, 76, 90]],
      [6.25, 0.84, 0.68, 0.08, 0.02, 0.06, GREEN, 'printer'],
    ],
  },
  {
    // Breaker, mounted on the left wall
    station: 'breaker',
    footprint: null,
    boxes: [[0, 3.7, 1.3, 0.12, 0.5, 0.7, [148, 156, 164]]],
  },
];

const COUNTER: Rgb = [70, 84, 96];
const CABINET: Rgb = [196, 122, 78];
const STEEL: Rgb = [176, 184, 190];

const KITCHEN: Furniture[] = [
  {
    // Counter with a sink, and cabinets above
    footprint: [1.2, 0.2, 4.8, 0.9],
    boxes: [
      [1.2, 0.2, 0, 4.8, 0.86, 0.84, CABINET],
      [1.15, 0.2, 0.84, 4.9, 0.92, 0.08, COUNTER],
      [1.2, 0, 1.95, 1.9, 0.42, 0.75, CABINET],
      [4.9, 0, 1.95, 1.1, 0.42, 0.75, CABINET],
      [5.2, 0.4, 0.92, 0.22, 0.22, 0.3, [224, 150, 90]],
      [5.5, 0.4, 0.92, 0.22, 0.22, 0.22, [84, 140, 126]],
    ],
  },
  {
    // Sink
    station: 'sink',
    footprint: null,
    boxes: [
      [1.7, 0.35, 0.9, 1, 0.55, 0.04, STEEL],
      [2.15, 0.24, 0.92, 0.07, 0.07, 0.36, STEEL],
      [2.15, 0.24, 1.24, 0.07, 0.3, 0.06, STEEL],
      [1.76, 1.03, 0.2, 0.88, 0.04, 0.56, [214, 140, 92]],
    ],
  },
  {
    // Gas stove with a pot
    station: 'stove',
    footprint: null,
    boxes: [
      [3.35, 0.28, 0.92, 1.3, 0.74, 0.12, BLACK],
      [3.5, 1, 0.94, 0.12, 0.04, 0.08, STEEL],
      [4.36, 1, 0.94, 0.12, 0.04, 0.08, STEEL],
      [3.48, 0.44, 1.04, 0.42, 0.42, 0.05, METAL],
      [4.12, 0.44, 1.04, 0.42, 0.42, 0.05, METAL],
      [3.54, 0.5, 1.09, 0.3, 0.3, 0.05, [70, 140, 255], 'flame'],
      [3.46, 0.42, 1.14, 0.46, 0.46, 0.3, STEEL],
      [3.32, 0.6, 1.36, 0.74, 0.08, 0.05, BLACK],
      // Chimney hood
      [3.4, 0, 2.1, 1.2, 0.6, 0.2, STEEL],
      [3.8, 0, 2.3, 0.4, 0.34, 0.7, STEEL],
    ],
  },
  {
    // Fridge
    station: 'fridge',
    footprint: [6.5, 0.2, 1.1, 0.95],
    boxes: [
      [6.5, 0.2, 0, 1.1, 0.9, 1.3, CREAM],
      [6.5, 0.2, 1.33, 1.1, 0.9, 0.75, CREAM],
      [6.62, 1.1, 0.7, 0.06, 0.05, 0.45, METAL],
      [6.62, 1.1, 1.42, 0.06, 0.05, 0.3, METAL],
      [7.05, 1.1, 1.65, 0.22, 0.02, 0.2, [255, 200, 87]],
    ],
  },
  {
    // Table, at the front so the way from door to door stays clear
    footprint: [2.9, 4.5, 1.9, 1.1],
    boxes: [
      [3, 4.6, 0, 0.12, 0.12, 0.78, DARK_WOOD],
      [4.58, 4.6, 0, 0.12, 0.12, 0.78, DARK_WOOD],
      [3, 5.38, 0, 0.12, 0.12, 0.78, DARK_WOOD],
      [4.58, 5.38, 0, 0.12, 0.12, 0.78, DARK_WOOD],
      [2.9, 4.5, 0.78, 1.9, 1.1, 0.09, WOOD],
      [3.6, 4.85, 0.87, 0.36, 0.36, 0.13, [196, 78, 68]],
    ],
  },
  { footprint: [2.2, 4.8, 0.5, 0.5], boxes: [[2.2, 4.8, 0, 0.5, 0.5, 0.48, [84, 140, 126]]] },
  { footprint: [5, 4.8, 0.5, 0.5], boxes: [[5, 4.8, 0, 0.5, 0.5, 0.48, [84, 140, 126]]] },
  {
    // Hanging lamp
    footprint: null,
    boxes: [
      [3.83, 5.02, 2.55, 0.04, 0.04, 0.45, METAL],
      [3.6, 4.8, 2.33, 0.5, 0.5, 0.24, [255, 214, 140], 'lamp'],
    ],
  },
];

const TEAL: Rgb = [84, 140, 126];
const SLATE: Rgb = [92, 112, 124];

const LAUNDRY: Furniture[] = [
  {
    // Washing machine. Its round door is drawn in scene.ts.
    station: 'washer',
    footprint: [2.3, 0.2, 1.4, 1],
    boxes: [
      [2.3, 0.2, 0, 1.4, 0.96, 1.4, CREAM],
      [2.36, 1.14, 1.12, 1.28, 0.03, 0.2, SLATE],
      [2.44, 1.16, 1.16, 0.34, 0.03, 0.12, CREAM],
      [3.38, 1.16, 1.17, 0.14, 0.03, 0.1, GREEN, 'washer'],
    ],
  },
  {
    // Basket. The dirty clothes in it are drawn in scene.ts.
    station: 'washer',
    footprint: [0.95, 0.3, 1.05, 0.95],
    boxes: [[0.95, 0.3, 0, 1.05, 0.95, 0.65, TEAL]],
  },
  {
    // Sink cabinet
    footprint: [4.1, 0.2, 1.7, 0.9],
    boxes: [
      [4.1, 0.2, 0, 1.7, 0.86, 0.9, SLATE],
      [4.05, 0.2, 0.9, 1.8, 0.92, 0.08, CREAM],
      [4.5, 0.36, 0.97, 0.9, 0.56, 0.03, STEEL],
      [4.91, 0.24, 0.98, 0.07, 0.07, 0.4, STEEL],
      [4.91, 0.24, 1.34, 0.07, 0.3, 0.06, STEEL],
    ],
  },
  {
    // Shelf with soap and folded towels
    footprint: null,
    boxes: [
      [2.2, 0, 1.95, 2.6, 0.42, 0.08, WOOD],
      [2.4, 0.08, 2.03, 0.26, 0.22, 0.42, [255, 200, 87]],
      [2.78, 0.08, 2.03, 0.22, 0.2, 0.32, [196, 78, 68]],
      [3.5, 0.05, 2.03, 0.6, 0.32, 0.12, TEAL],
      [3.52, 0.05, 2.15, 0.56, 0.32, 0.12, CREAM],
      [3.54, 0.05, 2.27, 0.52, 0.32, 0.12, [224, 150, 90]],
    ],
  },
  {
    // Drying rack
    footprint: [5.7, 4.6, 2, 0.9],
    boxes: [
      [5.7, 4.6, 0, 0.07, 0.07, 1.15, STEEL],
      [7.63, 4.6, 0, 0.07, 0.07, 1.15, STEEL],
      [5.7, 5.43, 0, 0.07, 0.07, 1.15, STEEL],
      [7.63, 5.43, 0, 0.07, 0.07, 1.15, STEEL],
      [5.7, 4.6, 1.12, 2, 0.06, 0.06, STEEL],
      [5.7, 5.44, 1.12, 2, 0.06, 0.06, STEEL],
      [5.95, 4.58, 0.5, 0.6, 0.1, 0.7, [116, 138, 182]],
      [6.8, 4.58, 0.62, 0.55, 0.1, 0.58, CREAM],
      [6.2, 5.42, 0.55, 0.8, 0.1, 0.65, [196, 78, 68]],
    ],
  },
  {
    // Hanging bulb
    footprint: null,
    boxes: [
      [6.12, 2.42, 2.6, 0.04, 0.04, 0.4, METAL],
      [6, 2.3, 2.36, 0.28, 0.28, 0.24, [255, 226, 170], 'lamp'],
    ],
  },
];

interface Room {
  furniture: Furniture[];
  lamp: { x: number; y: number; z: number; power: number };
}

/** Rooms stand in a row. Each pair shares a wall with a doorway in it. */
export const ROOM_ORDER: RoomId[] = ['bedroom', 'kitchen', 'laundry'];
export const WALL_T = 0.15;
export const ROOM_SPACING = ROOM_W + WALL_T;

export const ROOMS: Record<RoomId, Room> = {
  bedroom: { furniture: BEDROOM, lamp: { x: 5.12, y: 0.95, z: 1.75, power: 24 } },
  kitchen: { furniture: KITCHEN, lamp: { x: 3.85, y: 3.7, z: 2.15, power: 32 } },
  laundry: { furniture: LAUNDRY, lamp: { x: 5.2, y: 2.6, z: 2.1, power: 30 } },
};

/** Each door is on the right edge of one room and the left wall of the next. */
export const DOOR_Y = 2.8;
const DOOR_REACH = 0.6;
const LEFT = { at: 0.3, arrive: 0.6 };
const RIGHT = { at: ROOM_W - 0.3, arrive: ROOM_W - 0.6 };

export interface Door {
  to: RoomId;
  at: { x: number; y: number }; // stepping here goes through
  arrive: { x: number; y: number }; // where you come out in the next room
}

export function doorsOf(room: RoomId): Door[] {
  const i = ROOM_ORDER.indexOf(room);
  const doors: Door[] = [];
  if (i > 0) {
    doors.push({ to: ROOM_ORDER[i - 1], at: { x: LEFT.at, y: DOOR_Y }, arrive: { x: RIGHT.arrive, y: DOOR_Y } });
  }
  if (i < ROOM_ORDER.length - 1) {
    doors.push({ to: ROOM_ORDER[i + 1], at: { x: RIGHT.at, y: DOOR_Y }, arrive: { x: LEFT.arrive, y: DOOR_Y } });
  }
  return doors;
}

/** The door the player is stepping through, if any. */
export const doorAt = (room: RoomId, x: number, y: number): Door | undefined =>
  doorsOf(room).find((d) => Math.abs(d.at.x - x) < 0.2 && Math.abs(d.at.y - y) < DOOR_REACH);

/** The next door on the way from one room to another. */
export function doorToward(from: RoomId, to: RoomId): Door | undefined {
  const step = Math.sign(ROOM_ORDER.indexOf(to) - ROOM_ORDER.indexOf(from));
  const next = ROOM_ORDER[ROOM_ORDER.indexOf(from) + step];
  return doorsOf(from).find((d) => d.to === next);
}
