import type { StationId } from '../types/game';

// Room layout. x runs along the back wall, y comes toward the camera, z is up. Units are tiles.

export type Rgb = [number, number, number];
export type Glow = 'lamp' | 'laptop' | 'router' | 'charger';
/** [x, y, z, width, depth, height, colour, glow] */
export type Box = [number, number, number, number, number, number, Rgb, Glow?];
/** Floor area the player can't enter: [x, y, width, depth] */
export type Footprint = [number, number, number, number];

export const ROOM_W = 8;
export const ROOM_D = 6;
export const WALL_H = 3;
export const PLAYER_START = { x: 4.3, y: 2 };
export const LAMP_POS = { x: 5.12, y: 0.95, z: 1.75 };
export const LAPTOP_POS = { x: 4.3, y: 0.95, z: 1.3 };
export const WINDOW = { x0: 3.1, x1: 5.5, z0: 1.55, z1: 2.75 };

const WOOD: Rgb = [156, 104, 64];
const DARK_WOOD: Rgb = [122, 80, 50];
const METAL: Rgb = [60, 60, 70];
const BLACK: Rgb = [40, 44, 54];
const GREEN: Rgb = [110, 255, 150];

/** Objects with a `station` can be clicked. */
export const FURNITURE: { station?: StationId; footprint: Footprint | null; boxes: Box[] }[] = [
  {
    // Bed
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
    footprint: [6.6, 0.2, 1, 0.8],
    boxes: [
      [6.6, 0.2, 0, 1, 0.8, 1.3, [92, 112, 124]],
      [6.8, 0.4, 1.3, 0.6, 0.4, 0.12, BLACK],
      [6.85, 0.44, 1.42, 0.04, 0.04, 0.36, BLACK],
      [7.3, 0.44, 1.42, 0.04, 0.04, 0.36, BLACK],
      [6.95, 0.8, 1.33, 0.1, 0.02, 0.06, GREEN, 'router'],
    ],
  },
  {
    // Laundry basket
    footprint: [5, 3.4, 1.1, 1.1],
    boxes: [
      [5, 3.4, 0, 1.1, 1.1, 0.7, [84, 140, 126]],
      [5.1, 3.5, 0.7, 0.45, 0.9, 0.26, [224, 150, 90]],
      [5.55, 3.55, 0.7, 0.45, 0.8, 0.18, [232, 226, 212]],
    ],
  },
  {
    // Charger
    station: 'charger',
    footprint: [0.2, 4.6, 0.5, 0.7],
    boxes: [
      [0.2, 4.6, 0, 0.5, 0.7, 0.5, [214, 168, 66]],
      [0.7, 4.87, 0.28, 0.02, 0.14, 0.1, GREEN, 'charger'],
    ],
  },
  {
    // Breaker, mounted on the left wall
    station: 'breaker',
    footprint: null,
    boxes: [[0, 3.7, 1.3, 0.12, 0.5, 0.7, [148, 156, 164]]],
  },
];
