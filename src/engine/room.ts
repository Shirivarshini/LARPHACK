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
export const CAT_AT = { x: 2.15, y: 5.3 }; // in the laundry room
export const FRONT_DOOR = { y0: 2.775, y1: 3.725, h: 2.2 };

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
    // Bed, along the front with its head to the left
    station: 'bed',
    footprint: [0.4, 3.8, 3, 2],
    boxes: [
      [0.4, 3.8, 0, 3, 2, 0.35, DARK_WOOD],
      [0.48, 3.88, 0.35, 2.84, 1.84, 0.24, [226, 218, 204]],
      [0.6, 4.15, 0.59, 0.55, 1.3, 0.16, [246, 242, 234]],
      [1.5, 3.84, 0.35, 1.86, 1.92, 0.31, [196, 78, 68]],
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
    footprint: [5.6, 0.2, 0.8, 0.6],
    boxes: [
      [5.6, 0.2, 0, 0.8, 0.6, 0.75, [214, 168, 66]],
      [5.68, 0.79, 0.08, 0.64, 0.03, 0.58, BLACK],
      [5.76, 0.81, 0.56, 0.48, 0.02, 0.07, GREEN, 'charger'],
    ],
  },
  {
    // Printer on a low cabinet
    station: 'printer',
    footprint: [0.15, 1.4, 0.75, 1],
    boxes: [
      [0.15, 1.4, 0, 0.75, 1, 0.5, [92, 112, 124]],
      [0.25, 1.47, 0.5, 0.55, 0.86, 0.3, CREAM],
      [0.2, 1.55, 0.72, 0.12, 0.7, 0.3, [70, 76, 90]],
      [0.76, 1.52, 0.53, 0.14, 0.76, 0.05, [70, 76, 90]],
      [0.79, 2.15, 0.68, 0.02, 0.08, 0.06, GREEN, 'printer'],
    ],
  },
  {
    // Breaker, mounted on the back wall
    station: 'breaker',
    footprint: null,
    boxes: [
      [0.5, 0, 1.3, 0.5, 0.12, 0.7, [148, 156, 164]],
      [0.92, 0.12, 1.55, 0.04, 0.03, 0.2, METAL],
    ],
  },
  {
    // Bookshelf
    footprint: [1.35, 0.1, 1.5, 0.45],
    boxes: [
      [1.35, 0.1, 0, 1.5, 0.42, 0.8, DARK_WOOD],
      [1.32, 0.08, 0.8, 1.56, 0.47, 0.06, WOOD],
      [1.43, 0.5, 0.1, 0.22, 0.06, 0.55, [196, 78, 68]],
      [1.68, 0.5, 0.1, 0.16, 0.06, 0.48, [255, 200, 87]],
      [1.87, 0.5, 0.1, 0.24, 0.06, 0.58, [84, 140, 126]],
      [2.14, 0.5, 0.1, 0.15, 0.06, 0.44, CREAM],
      [2.32, 0.5, 0.1, 0.44, 0.06, 0.3, [116, 138, 182]],
      [1.53, 0.18, 0.86, 0.46, 0.3, 0.07, [116, 138, 182]],
      [1.57, 0.2, 0.93, 0.38, 0.26, 0.06, [224, 150, 90]],
    ],
  },
  {
    // Plant pot. The leaves are drawn in scene.ts.
    station: 'plant',
    footprint: [6, 5.15, 0.45, 0.45],
    boxes: [
      [6, 5.15, 0, 0.45, 0.45, 0.4, [214, 140, 92]],
      [6.04, 5.19, 0.4, 0.37, 0.37, 0.02, DARK_WOOD],
    ],
  },
  {
    // Front door. Swings open and shakes in scene.ts.
    station: 'door',
    footprint: null,
    boxes: [
      [-0.04, 2.72, 0, 0.1, 0.055, 2.25, DARK_WOOD],
      [-0.04, 3.725, 0, 0.1, 0.055, 2.25, DARK_WOOD],
      [-0.04, 2.72, 2.2, 0.1, 1.06, 0.08, DARK_WOOD],
      [0.06, 2.84, 0, 0.46, 0.82, 0.025, [146, 98, 62]],
      [0.11, 2.9, 0.01, 0.36, 0.7, 0.02, [182, 136, 90]],
      [-0.04, 2.775, 0.02, 0.06, 0.95, 2.18, WOOD],
      [0.015, 2.91, 1.2, 0.018, 0.68, 0.8, DARK_WOOD],
      [0.015, 2.91, 0.2, 0.018, 0.68, 0.8, DARK_WOOD],
      [0.018, 3.55, 0.95, 0.015, 0.05, 0.18, [218, 178, 76]],
      [0.03, 3.5, 1.02, 0.06, 0.12, 0.04, [236, 200, 96]],
    ],
  },
];

const COUNTER: Rgb = [70, 84, 96];
const CABINET: Rgb = [196, 122, 78];
const STEEL: Rgb = [176, 184, 190];

const KITCHEN: Furniture[] = [
  // Everything stands along the left wall, which is the only tall one.
  {
    // Counter, and a cabinet above
    footprint: [0.2, 1.5, 0.9, 4.3],
    boxes: [
      [0.2, 1.57, 0, 0.78, 4.16, 0.09, BLACK],
      [0.2, 1.55, 0.09, 0.86, 4.2, 0.75, CABINET],
      [0.2, 1.5, 0.84, 0.92, 4.3, 0.08, COUNTER],
      [1.11, 1.5, 0.895, 0.02, 4.3, 0.025, [118, 134, 146]],
      [1.052, 1.56, 0.635, 0.016, 4.18, 0.02, [54, 40, 36]],
      [1.052, 4.09, 0.1, 0.016, 0.02, 0.73, [54, 40, 36]],
      [1.052, 4.6, 0.1, 0.016, 0.02, 0.54, [54, 40, 36]],
      [1.052, 5.11, 0.1, 0.016, 0.02, 0.73, [54, 40, 36]],
      [1.055, 1.61, 0.16, 0.017, 0.37, 0.42, [214, 140, 92]],
      [1.055, 3.31, 0.16, 0.017, 0.71, 0.42, [214, 140, 92]],
      [1.055, 5.18, 0.16, 0.017, 0.51, 0.42, [214, 140, 92]],
      [1.07, 1.73, 0.73, 0.025, 0.14, 0.025, [218, 178, 86]],
      [1.07, 1.91, 0.45, 0.025, 0.025, 0.12, [218, 178, 86]],
      [1.07, 3.56, 0.73, 0.025, 0.22, 0.025, [218, 178, 86]],
      [1.07, 3.38, 0.45, 0.025, 0.025, 0.12, [218, 178, 86]],
      [1.07, 5.34, 0.73, 0.025, 0.2, 0.025, [218, 178, 86]],
      [1.07, 5.24, 0.45, 0.025, 0.025, 0.12, [218, 178, 86]],
      [0, 4.15, 1.95, 0.42, 1.55, 0.75, CABINET],
      [0.412, 4.915, 1.97, 0.016, 0.02, 0.71, [54, 40, 36]],
      [0.422, 4.82, 2.08, 0.025, 0.025, 0.14, [218, 178, 86]],
      [0.422, 5, 2.08, 0.025, 0.025, 0.14, [218, 178, 86]],
      [0, 3.34, 2.02, 0.3, 0.74, 0.05, WOOD],
    ],
  },
  {
    // Sink
    station: 'sink',
    footprint: null,
    boxes: [
      [0.35, 4.1, 0.9, 0.55, 1, 0.04, STEEL],
      [0.24, 4.55, 0.92, 0.07, 0.07, 0.36, STEEL],
      [0.24, 4.55, 1.24, 0.3, 0.07, 0.06, STEEL],
      [1.055, 4.16, 0.16, 0.017, 0.38, 0.42, [214, 140, 92]],
      [1.055, 4.66, 0.16, 0.017, 0.39, 0.42, [214, 140, 92]],
      [1.07, 4.5, 0.45, 0.025, 0.025, 0.12, [218, 178, 86]],
      [1.07, 4.69, 0.45, 0.025, 0.025, 0.12, [218, 178, 86]],
      [0.54, 3.84, 0.92, 0.24, 0.24, 0.026, CREAM],
      [0.55, 3.85, 0.948, 0.22, 0.22, 0.026, [242, 238, 230]],
      [0.56, 3.86, 0.976, 0.2, 0.2, 0.024, CREAM],
      [1.07, 4.28, 0.73, 0.045, 0.64, 0.025, STEEL],
      [1.1, 4.48, 0.48, 0.04, 0.24, 0.27, [188, 92, 82]],
    ],
  },
  {
    // Coffee machine at the end of the counter
    station: 'coffee',
    footprint: null,
    boxes: [
      [0.3, 5.25, 0.92, 0.5, 0.4, 0.1, BLACK],
      [0.3, 5.25, 1.02, 0.18, 0.4, 0.42, METAL],
      [0.3, 5.25, 1.44, 0.5, 0.4, 0.14, [196, 78, 68]],
      [0.56, 5.37, 1.02, 0.15, 0.16, 0.15, CREAM],
    ],
  },
  {
    // Gas stove with a pot
    station: 'stove',
    footprint: null,
    boxes: [
      [0.28, 2, 0.92, 0.74, 1.3, 0.12, BLACK],
      [1, 2.15, 0.94, 0.04, 0.12, 0.08, STEEL],
      [1, 3.01, 0.94, 0.04, 0.12, 0.08, STEEL],
      [0.44, 2.13, 1.04, 0.42, 0.42, 0.05, METAL],
      [0.44, 2.77, 1.04, 0.42, 0.42, 0.05, METAL],
      [0.5, 2.19, 1.09, 0.3, 0.3, 0.05, [70, 140, 255], 'flame'],
      [0.42, 2.11, 1.14, 0.46, 0.46, 0.3, STEEL],
      [0.6, 1.97, 1.36, 0.08, 0.74, 0.05, BLACK],
      // Oven under the stove
      [1.055, 2.04, 0.67, 0.025, 1.2, 0.15, METAL],
      [1.08, 2.2, 0.72, 0.03, 0.06, 0.06, STEEL],
      [1.08, 2.47, 0.72, 0.03, 0.06, 0.06, STEEL],
      [1.08, 2.74, 0.72, 0.03, 0.06, 0.06, STEEL],
      [1.08, 3.01, 0.72, 0.03, 0.06, 0.06, STEEL],
      [1.055, 2.04, 0.12, 0.03, 1.2, 0.53, BLACK],
      [1.08, 2.2, 0.22, 0.015, 0.88, 0.3, [58, 76, 92]],
      [1.085, 2.22, 0.58, 0.035, 0.84, 0.03, STEEL],
      // Chimney hood
      [0, 2.05, 2.1, 0.6, 1.2, 0.2, STEEL],
      [0, 2.45, 2.3, 0.34, 0.4, 0.7, STEEL],
      [0.58, 2.04, 2.08, 0.05, 1.22, 0.05, METAL],
      [0.625, 2.95, 2.095, 0.02, 0.05, 0.03, CREAM],
      [0.625, 3.06, 2.095, 0.02, 0.05, 0.03, [196, 78, 68]],
    ],
  },
  {
    // Fridge
    station: 'fridge',
    footprint: [0.2, 0.3, 0.95, 1.1],
    boxes: [
      [0.2, 0.3, 0, 0.9, 1.1, 1.3, CREAM],
      [0.2, 0.3, 1.33, 0.9, 1.1, 0.75, CREAM],
      [1.1, 0.42, 0.7, 0.05, 0.06, 0.45, METAL],
      [1.1, 0.42, 1.42, 0.05, 0.06, 0.3, METAL],
      [1.1, 0.85, 1.65, 0.02, 0.22, 0.2, [255, 200, 87]],
    ],
  },
  {
    // Bin. The rubbish in it is drawn in scene.ts.
    station: 'bin',
    footprint: [6.85, 0.25, 0.5, 0.5],
    boxes: [
      [6.85, 0.25, 0, 0.5, 0.5, 0.62, STEEL],
      [6.83, 0.23, 0.6, 0.54, 0.54, 0.05, METAL],
      [7.03, 0.75, 0.03, 0.14, 0.1, 0.04, BLACK],
    ],
  },
  {
    // Table
    footprint: [4.2, 3.4, 1.9, 1.1],
    boxes: [
      [4.3, 3.5, 0, 0.12, 0.12, 0.78, DARK_WOOD],
      [5.88, 3.5, 0, 0.12, 0.12, 0.78, DARK_WOOD],
      [4.3, 4.28, 0, 0.12, 0.12, 0.78, DARK_WOOD],
      [5.88, 4.28, 0, 0.12, 0.12, 0.78, DARK_WOOD],
      [4.2, 3.4, 0.78, 1.9, 1.1, 0.09, WOOD],
      [4.9, 3.75, 0.87, 0.36, 0.36, 0.13, [196, 78, 68]],
    ],
  },
  { footprint: [3.5, 3.7, 0.5, 0.5], boxes: [[3.5, 3.7, 0, 0.5, 0.5, 0.48, [84, 140, 126]]] },
  { footprint: [6.3, 3.7, 0.5, 0.5], boxes: [[6.3, 3.7, 0, 0.5, 0.5, 0.48, [84, 140, 126]]] },
  {
    // Hanging lamp
    footprint: null,
    boxes: [
      [5.13, 3.92, 2.55, 0.04, 0.04, 0.45, METAL],
      [4.9, 3.7, 2.33, 0.5, 0.5, 0.24, [255, 214, 140], 'lamp'],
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
    // Rubbish chute in the wall
    station: 'chute',
    footprint: null,
    boxes: [
      [6.45, 0, 0.75, 0.9, 0.08, 0.85, METAL],
      [6.53, 0.05, 0.83, 0.74, 0.07, 0.69, STEEL],
      [6.75, 0.12, 1.36, 0.3, 0.05, 0.05, BLACK],
    ],
  },
  {
    // Cat's cushion. The cat is drawn in scene.ts.
    station: 'cat',
    footprint: [1.7, 4.95, 0.9, 0.7],
    boxes: [[1.7, 4.95, 0, 0.9, 0.7, 0.12, [196, 78, 68]]],
  },
  {
    // Cat's bowl
    station: 'cat',
    footprint: [2.8, 5.15, 0.3, 0.3],
    boxes: [[2.8, 5.15, 0, 0.3, 0.3, 0.1, [84, 150, 200]]],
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

/**
 * The flat is an L. The bedroom is the corner, the laundry is on its right and the kitchen is in front of it.
 * Rooms that touch share a low wall with a doorway in it.
 */
export const ROOM_ORDER: RoomId[] = ['bedroom', 'laundry', 'kitchen'];
export const WALL_T = 0.15;
/** Where each room's back left corner is, in the whole flat. */
export const ROOM_AT: Record<RoomId, { x: number; y: number }> = {
  bedroom: { x: 0, y: 0 },
  laundry: { x: ROOM_W + WALL_T, y: 0 },
  kitchen: { x: 0, y: ROOM_D + WALL_T },
};

export const ROOMS: Record<RoomId, Room> = {
  bedroom: { furniture: BEDROOM, lamp: { x: 5.12, y: 0.95, z: 1.75, power: 24 } },
  laundry: { furniture: LAUNDRY, lamp: { x: 5.2, y: 2.6, z: 2.1, power: 30 } },
  kitchen: { furniture: KITCHEN, lamp: { x: 3.6, y: 3.4, z: 2.15, power: 32 } },
};

export const DOOR_Y = 2.8; // the doorway in a side wall
export const DOOR_X = 4.6; // the doorway in a front or back wall
const STEP = 0.3; // this close to the wall goes through
const ARRIVE = 0.6;

export interface Door {
  to: RoomId;
  at: { x: number; y: number }; // stepping here goes through
  arrive: { x: number; y: number }; // where you come out in the next room
}

const DOORS: Record<RoomId, Door[]> = {
  bedroom: [
    { to: 'laundry', at: { x: ROOM_W - STEP, y: DOOR_Y }, arrive: { x: ARRIVE, y: DOOR_Y } },
    { to: 'kitchen', at: { x: DOOR_X, y: ROOM_D - STEP }, arrive: { x: DOOR_X, y: ARRIVE } },
  ],
  laundry: [{ to: 'bedroom', at: { x: STEP, y: DOOR_Y }, arrive: { x: ROOM_W - ARRIVE, y: DOOR_Y } }],
  kitchen: [{ to: 'bedroom', at: { x: DOOR_X, y: STEP }, arrive: { x: DOOR_X, y: ROOM_D - ARRIVE } }],
};

export const doorsOf = (room: RoomId): Door[] => DOORS[room];

/** The door the player is stepping through, if any. */
export const doorAt = (room: RoomId, x: number, y: number): Door | undefined =>
  DOORS[room].find(({ at }) => {
    const inSideWall = at.y === DOOR_Y;
    const across = Math.abs(inSideWall ? at.x - x : at.y - y);
    const along = Math.abs(inSideWall ? at.y - y : at.x - x);
    return across < 0.2 && along < 0.6;
  });

/** The next door on the way from one room to another. Every room opens into the bedroom. */
export const doorToward = (from: RoomId, to: RoomId): Door | undefined =>
  DOORS[from].find((d) => d.to === to) ?? DOORS[from].find((d) => d.to === 'bedroom');
