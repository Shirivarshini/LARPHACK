// Edit page. The room is one canvas, so a browser's element picker can only select all of it.
// This lays a see-through, named element over every object. Loaded only by edit.html.
import { DOOR_X, DOOR_Y, PLAYER_START, ROOM_AT, ROOM_D, ROOM_ORDER, ROOM_W, ROOMS, WALL_H, WINDOW } from './room';
import type { RoomId } from '../types/game';
import type { Box } from './room';
import roomSource from './room.ts?raw';
import { newRun, POWER_BANK } from './rules';
import { createScene, LOOK_AT, VIEW_H, VIEW_W } from './scene';
import sceneSource from './scene.ts?raw';

interface Part {
  name: string;
  source: string; // file:line
  min: number[]; // x, y, z in world tiles
  max: number[];
}

const parts: Part[] = [];
const roomLines = roomSource.split('\n');
const sceneLines = sceneSource.split('\n');

function add(room: RoomId, name: string, source: string, [x, y, z, w, d, h]: number[] | Box) {
  const x0 = ROOM_AT[room].x + (x as number);
  const y0 = ROOM_AT[room].y + (y as number);
  parts.push({
    name,
    source,
    min: [x0, y0, z as number],
    max: [x0 + (w as number), y0 + (d as number), (z as number) + (h as number)],
  });
}

/** Furniture: names and line numbers come from room.ts itself, so new pieces show up here too. */
ROOM_ORDER.forEach((id) => {
  let line = roomLines.findIndex((l) => l.startsWith(`const ${id.toUpperCase()}: Furniture[]`));
  let stools = 0;
  for (const { boxes } of ROOMS[id].furniture) {
    do line++; while (line < roomLines.length && !roomLines[line].startsWith('  {'));
    const comment = roomLines[line + 1]?.match(/^\s*\/\/ (.+)/)?.[1];
    const name = comment?.split('.')[0] ?? `Stool ${++stools}`;
    let at = line;
    boxes.forEach((box, i) => {
      const start = `[${box.slice(0, 6).join(', ')},`;
      const found = roomLines.findIndex((l, n) => n >= line && l.includes(start));
      if (found >= 0) at = found;
      const label = boxes.length > 1 ? `${name}, part ${i + 1} of ${boxes.length}` : name;
      add(id, `${id}: ${label}`, `src/engine/room.ts:${at + 1}`, box);
    });
  }
});

/** Things built in scene.ts. The text is the code to look for, to find the line. */
function addScene(room: RoomId, name: string, code: string, box: number[]) {
  const line = sceneLines.findIndex((l) => l.includes(code)) + 1;
  add(room, `${room}: ${name}`, `src/engine/scene.ts:${line}`, box);
}
const { x0, x1, z0, z1 } = WINDOW;
const shells: Record<RoomId, string> = {
  bedroom: '// Floor planks and rug',
  kitchen: '// Kitchen shell',
  laundry: '// Laundry shell',
};
for (const id of ROOM_ORDER) addScene(id, 'Floor', shells[id], [0, 0, -0.2, ROOM_W, ROOM_D, 0.2]);
addScene('bedroom', 'Back wall', '// Walls, with a hole', [0, -0.15, 0, ROOM_W, 0.15, WALL_H]);
addScene('bedroom', 'Left wall', '// Walls, with a hole', [-0.15, 0, 0, 0.15, ROOM_D, WALL_H]);
addScene('laundry', 'Back wall', shells.laundry, [0, -0.15, 0, ROOM_W, 0.15, WALL_H]);
addScene('kitchen', 'Left wall', shells.kitchen, [-0.15, 0, 0, 0.15, ROOM_D, WALL_H]);
/** The low walls between rooms, given by where a part is along the wall and across it. */
for (const [id, door, length] of [['laundry', DOOR_Y, ROOM_D], ['kitchen', DOOR_X, ROOM_W]] as const) {
  const put = (name: string, along: number, across: number, z: number, long: number, thick: number, h: number) =>
    addScene(id, name, 'function dividerWithDoor', id === 'laundry' ? [across, along, z, thick, long, h] : [along, across, z, long, thick, h]);
  put('Low wall, first part', 0, -0.15, 0, door - 0.75, 0.15, 0.5);
  put('Low wall, second part', door + 0.75, -0.15, 0, length - door - 0.75, 0.15, 0.5);
  put('Door frame, first post', door - 0.75, -0.18, 0, 0.1, 0.21, 2.2);
  put('Door frame, second post', door + 0.65, -0.18, 0, 0.1, 0.21, 2.2);
  put('Door frame, top', door - 0.75, -0.18, 2.2, 1.5, 0.21, 0.1);
  put('Door mat', door - 0.5, -0.475, 0, 1, 0.8, 0.03);
}
addScene('bedroom', 'Rug', 'addBox(3.9, 2.2, 0', [3.9, 2.2, 0, 2.4, 2.2, 0.04]);
addScene('bedroom', 'Window', 'function createCity', [x0, 0, z0, x1 - x0, 0.08, z1 - z0]);
addScene('bedroom', 'Poster', '// Poster', [1.25, 0, 1.55, 1.1, 0.04, 1.1]);
addScene('bedroom', 'Character', 'const body = createCharacter', [PLAYER_START.x - 0.3, PLAYER_START.y - 0.3, 0.02, 0.6, 0.6, 1.68]);
addScene('bedroom', 'Plant leaves', 'const plant = createPlant', [5.95, 5.1, 0.42, 0.55, 0.55, 0.5]);
addScene('laundry', 'Cat', 'const cat = createCat', [1.85, 5, 0.12, 0.6, 0.6, 0.6]);
addScene('bedroom', 'Power bank', 'function createPowerBank', [POWER_BANK.x - 0.15, POWER_BANK.y - 0.15, 0.2, 0.3, 0.3, 0.45]);
addScene('kitchen', 'Splashback tiles', 'addBox(0, 1.5, 0.92', [0, 1.5, 0.92, 0.02, 4.3, 0.9]);
addScene('laundry', 'Wall tiles', 'addBox(0, 0, 0, ROOM_W, 0.02', [0, 0, 0, ROOM_W, 0.02, 1.5]);
addScene('laundry', 'Washing machine door', 'function createWasherDoor', [2.6, 1.16, 0.25, 0.8, 0.06, 0.8]);
addScene('laundry', 'Dirty clothes', 'const dirtyClothes', [1.03, 0.4, 0.65, 0.88, 0.75, 0.21]);

/** Back to front. One box is in front of another if it lies wholly past it on some axis. */
function drawOrder(all: Part[]): Part[] {
  const isPast = (a: Part, b: Part) => a.min.some((v, axis) => v >= b.max[axis] - 0.001);
  const volume = (p: Part) => p.min.reduce((total, v, axis) => total * (p.max[axis] - v), 1);
  const behind = (a: Part, b: Part) => {
    const past = isPast(b, a);
    const before = isPast(a, b);
    if (past !== before) return past;
    return !past && volume(a) > volume(b); // they overlap, so the small one is set into the big one
  };
  const done = new Set<Part>();
  const visiting = new Set<Part>();
  const visit = (p: Part) => {
    if (done.has(p) || visiting.has(p)) return;
    visiting.add(p);
    for (const other of all) if (other !== p && behind(other, p)) visit(other);
    done.add(p);
  };
  all.forEach(visit);
  return [...done];
}

const canvas = document.querySelector<HTMLCanvasElement>('#room')!;
const stage = document.querySelector<HTMLElement>('#stage')!;
const info = document.querySelector<HTMLElement>('#info')!;
const scene = createScene(canvas);
const run = newRun();
const player = { room: 'bedroom' as const, ...PLAYER_START, facing: Math.PI, moving: false };

const elements = drawOrder(parts).map((part) => {
  const element = document.createElement('div');
  const label = `${part.name} (${part.source})`;
  element.id = part.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  element.className = 'object';
  element.dataset.source = part.source;
  element.setAttribute('aria-label', label);
  element.addEventListener('pointerenter', () => {
    if (!document.querySelector('.selected')) info.textContent = label;
  });
  element.addEventListener('click', () => {
    const wasSelected = element.classList.contains('selected');
    document.querySelector('.selected')?.classList.remove('selected');
    element.classList.toggle('selected', !wasSelected);
    info.textContent = label;
  });
  stage.append(element);
  return { part, element };
});

let laidOut = '';

/** Puts each element over its object, cut to the six-sided outline a box has from this angle. */
function layout() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (laidOut === `${width}x${height}`) return; // resizing blanks the canvas, so only do it when needed
  laidOut = `${width}x${height}`;
  scene.resize(width, height);
  const unit = Math.max(VIEW_W / width, VIEW_H / height);
  const toScreen = (x: number, y: number, z: number) => {
    const right = (x - LOOK_AT.x - (y - LOOK_AT.z)) * Math.SQRT1_2;
    const up = z * Math.cos(Math.PI / 6) - (x - LOOK_AT.x + (y - LOOK_AT.z)) * Math.SQRT1_2 * 0.5;
    return [width / 2 + right / unit, height / 2 - up / unit];
  };
  for (const { part: { min: a, max: b }, element } of elements) {
    const outline = [
      toScreen(a[0], a[1], b[2]), toScreen(b[0], a[1], b[2]), toScreen(b[0], a[1], a[2]),
      toScreen(b[0], b[1], a[2]), toScreen(a[0], b[1], a[2]), toScreen(a[0], b[1], b[2]),
    ];
    const left = Math.min(...outline.map((p) => p[0]));
    const top = Math.min(...outline.map((p) => p[1]));
    element.style.left = `${left}px`;
    element.style.top = `${top}px`;
    element.style.width = `${Math.max(...outline.map((p) => p[0])) - left}px`;
    element.style.height = `${Math.max(...outline.map((p) => p[1])) - top}px`;
    element.style.clipPath = `polygon(${outline.map((p) => `${p[0] - left}px ${p[1] - top}px`).join(', ')})`;
  }
}
new ResizeObserver(layout).observe(stage);
layout();

const view = document.querySelector<HTMLElement>('#view')!;
const reset = document.querySelector<HTMLButtonElement>('#reset')!;
const MAX_ZOOM = 5;
let zoom = 1; // 1 fits the whole flat

/** Zooms while keeping the spot under the pointer where it is. */
function zoomTo(next: number, clientX: number, clientY: number) {
  const before = stage.getBoundingClientRect();
  const across = (clientX - before.left) / before.width;
  const down = (clientY - before.top) / before.height;
  zoom = Math.max(1, Math.min(MAX_ZOOM, next));
  stage.style.width = stage.style.height = `${zoom * 100}%`;
  reset.disabled = zoom === 1;
  layout();
  const after = stage.getBoundingClientRect();
  view.scrollLeft += after.left + across * after.width - clientX;
  view.scrollTop += after.top + down * after.height - clientY;
}
view.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault(); // zoom instead of scrolling the page
    const pixels = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaY * 33 : e.deltaY;
    zoomTo(zoom * Math.exp(-pixels * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY);
  },
  { passive: false },
);
reset.addEventListener('click', () => zoomTo(1, 0, 0));

let last = performance.now();
requestAnimationFrame(function tick(now) {
  scene.render(player, run, 0, Math.min(0.05, (now - last) / 1000));
  last = now;
  requestAnimationFrame(tick);
});
