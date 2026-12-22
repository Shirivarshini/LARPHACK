// World space: x runs down-right on screen, y runs down-left, z is up. Units are floor tiles.

export interface ScreenPoint {
  x: number;
  y: number;
}

/** Half the on-screen width and height of one floor tile, in pixels. */
export const TILE_HALF_W = 32;
export const TILE_HALF_H = 16;
/** On-screen height of one unit of z, in pixels. */
export const TILE_Z = 38;

/** Projects a world position to pixels, relative to where world (0, 0, 0) is drawn. */
export function isoToScreen(x: number, y: number, z = 0): ScreenPoint {
  return {
    x: (x - y) * TILE_HALF_W,
    y: (x + y) * TILE_HALF_H - z * TILE_Z,
  };
}

/**
 * Sort key for drawing back to front: draw lower keys first.
 * Pass the centre of the object's footprint. This is reliable for objects about one
 * tile in size; split long furniture into tile-sized pieces before sorting.
 */
export function depthKey(x: number, y: number): number {
  return x + y;
}
