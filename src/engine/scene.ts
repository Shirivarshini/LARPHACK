import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import laptopScreenUrl from '../assets/laptop-screen.png';
import posterUrl from '../assets/poster.png';
import skylineUrl from '../assets/skyline.png';
import type { RoomId, StationId } from '../types/game';
import type { Player } from './movement';
import {
  DOOR_Y, LAPTOP_POS, ROOM_D, ROOM_ORDER, ROOM_SPACING, ROOM_W, ROOMS, WALL_H, WALL_T, WINDOW,
} from './room';
import type { Glow, Rgb } from './room';
import { POWER_BANK } from './rules';
import type { Run } from './rules';

// The widest view, in world units that must stay visible whatever the canvas shape: the whole flat.
export const VIEW_W = 22.6;
export const VIEW_H = 14.4;
export const LOOK_AT = new THREE.Vector3(10.4, 0, 1.2);
/** What the camera must fit, in world units, and the floor point it looks at. */
interface View { w: number; h: number; x: number; y: number }
const FLAT_VIEW: View = { w: VIEW_W, h: VIEW_H, x: LOOK_AT.x, y: LOOK_AT.z };
const CAMERA_OFFSET = new THREE.Vector3(12, 12 * Math.SQRT2 * Math.tan(Math.PI / 6), 12);
const ALONE_AT = 0.85; // zoomed in past this, the other rooms are hidden
const DIVIDER_H = 0.5; // low, so the walls between rooms don't hide what is behind them
const DOOR_W = 1.3;
const DOOR_H = 2.2;
const GLIDE_SPEED = 3.2; // tiles per second, a little over walking pace

const roomX = (room: RoomId) => ROOM_ORDER.indexOf(room) * ROOM_SPACING;

const mix = (a: View, b: View, t: number): View => ({
  w: a.w + (b.w - a.w) * t,
  h: a.h + (b.h - a.h) * t,
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/** 0 fits the whole flat, 0.5 fits this room and the one beside it, and 1 fits this room alone. */
function viewFor(room: RoomId, zoom: number): View {
  const alone: View = { w: 12.4, h: 9.4, x: roomX(room) + 2.375, y: 1.375 };
  // Leaning toward the middle of the flat brings the next room into view.
  const beside: View = { w: 16, h: 11.4, x: alone.x + (FLAT_VIEW.x - alone.x) * 0.3, y: alone.y };
  return zoom < 0.5 ? mix(FLAT_VIEW, beside, zoom * 2) : mix(beside, alone, zoom * 2 - 1);
}

export interface Scene {
  /** `zoom` runs from 0, the whole flat, to 1, only the player's room. */
  render(player: Player, run: Readonly<Run>, time: number, dt: number, zoom?: number): void;
  resize(width: number, height: number): void;
  /** What a click at this point (in CSS pixels) would walk to, in any room. */
  pick(x: number, y: number, room: RoomId): { station: StationId } | { room: RoomId } | null;
  destroy(): void;
}

const toColor = ([r, g, b]: Rgb) =>
  new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);

export function createScene(canvas: HTMLCanvasElement): Scene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#10131f');

  // 30 degrees above the floor, 45 degrees round: the classic 2:1 isometric angle.
  const camera = new THREE.OrthographicCamera();
  camera.near = 0.1;
  camera.far = 60;
  camera.position.copy(CAMERA_OFFSET);
  camera.lookAt(0, 0, 0);

  const glowing: { mesh: THREE.Mesh; material: THREE.MeshStandardMaterial; glow: Glow }[] = [];
  const groups = new Map<RoomId, THREE.Group>();
  const clickable: { mesh: THREE.Object3D; rooms: RoomId[] }[] = []; // a door mat belongs to two rooms
  const dividers: { group: THREE.Group; rooms: RoomId[] }[] = [];
  for (const id of ROOM_ORDER) {
    const group = new THREE.Group();
    group.position.x = roomX(id);
    scene.add(group);
    groups.set(id, group);
  }
  let into = groups.get('bedroom')!; // the room being built

  /** Adds a box in room coordinates (y toward the camera, z up). */
  function addBox(
    x: number, y: number, z: number,
    w: number, d: number, h: number,
    rgb: Rgb, glow?: Glow, round = 0.04,
  ) {
    const material = new THREE.MeshStandardMaterial({ color: toColor(rgb), roughness: 0.75 });
    const radius = Math.min(round, w / 2.1, d / 2.1, h / 2.1);
    const geometry =
      radius > 0.012
        ? new RoundedBoxGeometry(w, h, d, 3, radius)
        : new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x + w / 2, z + h / 2, y + d / 2);
    if (glow) {
      material.emissive = toColor(rgb);
      glowing.push({ mesh, material, glow });
    }
    // Lights sit next to these two, so their own shadows would black out the desk.
    mesh.castShadow = glow !== 'lamp' && glow !== 'laptop';
    mesh.receiveShadow = true;
    into.add(mesh);
    return mesh;
  }

  // Floor planks and rug
  for (let i = 0; i < ROOM_D * 2; i++) {
    addBox(0, i / 2, -0.2, ROOM_W, 0.49, 0.2, i % 2 ? [186, 140, 96] : [172, 126, 84], undefined, 0);
  }
  addBox(2.7, 2.1, 0, 2.2, 2.4, 0.03, [96, 116, 158], undefined, 0);
  addBox(2.85, 2.25, 0.01, 1.9, 2.1, 0.03, [116, 138, 182], undefined, 0);

  // Walls, with a hole for the window
  const { x0, x1, z0, z1 } = WINDOW;
  const wall: Rgb = [118, 140, 158];
  const frame: Rgb = [236, 228, 210];
  addBox(-0.15, -0.15, -0.2, 0.15, ROOM_D + 0.15, WALL_H + 0.2, wall, undefined, 0);
  addBox(0, -0.15, -0.2, x0, 0.15, WALL_H + 0.2, wall, undefined, 0);
  addBox(x1, -0.15, -0.2, ROOM_W - x1, 0.15, WALL_H + 0.2, wall, undefined, 0);
  addBox(x0, -0.15, -0.2, x1 - x0, 0.15, z0 + 0.2, wall, undefined, 0);
  addBox(x0, -0.15, z1, x1 - x0, 0.15, WALL_H - z1, wall, undefined, 0);
  addBox(x0 - 0.07, -0.04, z0 - 0.08, x1 - x0 + 0.14, 0.12, 0.08, frame);
  addBox(x0 - 0.07, -0.04, z1, x1 - x0 + 0.14, 0.12, 0.08, frame);
  addBox(x0 - 0.07, -0.04, z0, 0.07, 0.12, z1 - z0, frame);
  addBox(x1, -0.04, z0, 0.07, 0.12, z1 - z0, frame);
  addBox((x0 + x1) / 2 - 0.03, -0.04, z0, 0.06, 0.1, z1 - z0, frame);
  // Poster
  addBox(0, 1.5, 1.5, 0.03, 1.1, 1.1, [232, 170, 84], undefined, 0);
  const posterTexture = loadTexture(posterUrl);
  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshStandardMaterial({ map: posterTexture, roughness: 0.9 }),
  );
  poster.position.set(0.035, 2.05, 2.05);
  poster.rotation.y = Math.PI / 2;
  poster.receiveShadow = true;
  into.add(poster);

  const city = createCity(x1 - x0, z1 - z0);
  city.mesh.position.set((x0 + x1) / 2, (z0 + z1) / 2, -0.1);
  into.add(city.mesh);

  const screenTexture = loadTexture(laptopScreenUrl);
  const screen = {
    document: laptopFace(new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false })),
    crash: laptopFace(new THREE.MeshBasicMaterial({ color: '#1f4fd8', toneMapped: false })),
  };
  into.add(screen.document, screen.crash);

  // The page coming out of the printer
  const page = addBox(2.42, 5.3, 0.6, 0.56, 0.4, 0.015, [246, 242, 234], undefined, 0);
  const pageY = page.position.z;

  // Kitchen shell: checked floor, tiled splashback, and a doorway in the left wall
  if (groups.has('kitchen')) {
    into = groups.get('kitchen')!;
    const plaster: Rgb = [150, 162, 150];
    for (let x = 0; x < ROOM_W; x += 2) {
      for (let y = 0; y < ROOM_D; y += 2) {
        addBox(x, y, -0.2, 1.98, 1.98, 0.2, (x + y) % 4 ? [196, 188, 170] : [116, 138, 140], undefined, 0);
      }
    }
    addBox(-0.15, -0.15, -0.2, ROOM_W + 0.15, 0.15, WALL_H + 0.2, plaster, undefined, 0);
    addBox(1.15, 0, 0.92, 4.9, 0.02, 0.9, [92, 140, 142], undefined, 0);
    dividerWithDoor('bedroom', 'kitchen', plaster);
  }

  // Laundry shell: grey floor, white tiles halfway up the wall
  into = groups.get('laundry')!;
  const paint: Rgb = [128, 146, 168];
  for (let x = 0; x < ROOM_W; x++) {
    for (let y = 0; y < ROOM_D; y++) {
      addBox(x, y, -0.2, 0.98, 0.98, 0.2, (x + y) % 2 ? [124, 134, 146] : [140, 150, 160], undefined, 0);
    }
  }
  addBox(-0.15, -0.15, -0.2, ROOM_W + 0.15, 0.15, WALL_H + 0.2, paint, undefined, 0);
  addBox(0, 0, 0, ROOM_W, 0.02, 1.5, [206, 212, 214], undefined, 0);
  dividerWithDoor('kitchen', 'laundry', paint);
  const washer = createWasherDoor();
  into.add(washer.group);
  const dirtyClothes = [
    addBox(1.03, 0.4, 0.58, 0.45, 0.75, 0.28, [224, 150, 90]),
    addBox(1.46, 0.42, 0.58, 0.45, 0.7, 0.2, [232, 226, 212]),
  ];

  // Everything you can click: furniture, and the other rooms' floors
  for (const id of ROOM_ORDER) {
    into = groups.get(id)!;
    for (const { station, boxes } of ROOMS[id].furniture) {
      for (const box of boxes) {
        const mesh = addBox(...box);
        if (station) mesh.userData.to = { station };
        clickable.push({ mesh, rooms: [id] });
      }
    }
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), new THREE.MeshBasicMaterial());
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(ROOM_W / 2, 0, ROOM_D / 2);
    floor.visible = false; // only for clicks, which still find it
    floor.userData.to = { room: id };
    into.add(floor);
    clickable.push({ mesh: floor, rooms: [id] });
  }

  /** The wall two rooms share: low, with a full-height door frame and a mat. */
  function dividerWithDoor(left: RoomId, right: RoomId, rgb: Rgb) {
    const inside = into;
    into = new THREE.Group();
    into.position.x = roomX(right);
    scene.add(into);
    dividers.push({ group: into, rooms: [left, right] });
    const wood: Rgb = [156, 104, 64];
    const y0 = DOOR_Y - DOOR_W / 2;
    const y1 = DOOR_Y + DOOR_W / 2;
    addBox(-WALL_T, 0, -0.2, WALL_T, y0, DIVIDER_H + 0.2, rgb, undefined, 0);
    addBox(-WALL_T, y1, -0.2, WALL_T, ROOM_D - y1, DIVIDER_H + 0.2, rgb, undefined, 0);
    addBox(-WALL_T, y0, -0.2, WALL_T, DOOR_W, 0.2, wood, undefined, 0);
    addBox(-WALL_T - 0.03, y0 - 0.1, 0, WALL_T + 0.06, 0.1, DOOR_H, wood);
    addBox(-WALL_T - 0.03, y1, 0, WALL_T + 0.06, 0.1, DOOR_H, wood);
    addBox(-WALL_T - 0.03, y0 - 0.1, DOOR_H, WALL_T + 0.06, DOOR_W + 0.2, 0.1, wood);
    const mat = addBox(-WALL_T / 2 - 0.4, DOOR_Y - 0.5, 0, 0.8, 1, 0.03, [255, 200, 87], undefined, 0);
    clickable.push({ mesh: mat, rooms: [left, right] });
    into = inside;
  }

  // Lights
  const sky = new THREE.HemisphereLight('#aab4e0', '#6a5040', 1.1);
  const moon = new THREE.DirectionalLight('#8fb0ff', 0.9);
  moon.target.position.set(FLAT_VIEW.x + 1.5, 0, 3);
  moon.position.copy(moon.target.position).add(new THREE.Vector3(11, 18, 5));
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 50 });
  moon.shadow.bias = -0.002;
  moon.shadow.normalBias = 0.06;
  const lamp = pointLight('#ffc070', ROOMS.bedroom.lamp); // moves to whichever room you are in
  const laptop = pointLight('#6fb0ff', LAPTOP_POS);
  scene.add(sky, moon, moon.target, lamp, laptop);
  // Rooms you aren't in get a dimmer lamp without shadows, which is much cheaper to draw.
  const dimLamps = ROOM_ORDER.map((id) => {
    const { x, y, z } = ROOMS[id].lamp;
    const light = new THREE.PointLight('#ffc070', 0, 9, 1.7);
    light.position.set(roomX(id) + x, z, y);
    scene.add(light);
    return { id, light };
  });

  const body = createPlayerModel();
  scene.add(body.group);
  const bank = createPowerBank();
  scene.add(bank.group);
  const shadowTexture = createShadowTexture();
  const playerShadow = contactShadow(shadowTexture, 0.85);
  const bankShadow = contactShadow(shadowTexture, 0.6);
  bankShadow.position.set(POWER_BANK.x, 0.05, POWER_BANK.y);
  scene.add(playerShadow, bankShadow);

  let darkness = 0; // eases between 0 (power on) and 1 (power cut)
  let shownRoom: RoomId = 'bedroom';
  const shown = new THREE.Vector2(); // where the player was drawn last
  const glide = new THREE.Vector2(); // distance still to cover after stepping through a door

  const raycaster = new THREE.Raycaster();
  const size = new THREE.Vector2(1, 1);
  const visible = new Set<RoomId>(ROOM_ORDER);
  let view = FLAT_VIEW; // eases toward the view the player wants

  function applyView() {
    const unit = Math.max(view.w / size.x, view.h / size.y); // world units per pixel
    camera.left = (-size.x * unit) / 2;
    camera.right = -camera.left;
    camera.top = (size.y * unit) / 2;
    camera.bottom = -camera.top;
    camera.position.set(view.x, 0, view.y).add(CAMERA_OFFSET);
    camera.updateProjectionMatrix();
  }

  return {
    render(player, run, time, dt, zoom = 0) {
      const cut = run.disaster === 'power_cut';
      const crashed = run.disaster === 'file_crash';
      const offline = run.disaster === 'wifi_down';
      const target = run.warning?.id; // Murphy's next victim flickers during the warning
      const flicker = Math.sin(time * 37) * Math.sin(time * 23) > 0.1;

      const here = roomX(player.room);
      const wanted = viewFor(player.room, zoom);
      view = mix(view, wanted, Math.min(1, dt * 6));
      applyView();
      const arriving = Math.abs(view.x - wanted.x) > 0.6; // keep the old room in sight while leaving it
      for (const [id, group] of groups) {
        const beside = Math.abs(roomX(id) - here) <= ROOM_SPACING;
        group.visible = id === player.room || zoom < ALONE_AT || (arriving && beside);
        if (group.visible) visible.add(id);
        else visible.delete(id);
      }
      for (const { group, rooms } of dividers) group.visible = rooms.some((id) => visible.has(id));
      const { lamp: lampAt } = ROOMS[player.room];
      lamp.position.set(here + lampAt.x, lampAt.z, lampAt.y);

      // The rules move the player past the doorway in one step. Draw it as a walk.
      const at = new THREE.Vector2(here + player.x, player.y);
      if (player.room !== shownRoom) {
        shownRoom = player.room;
        glide.copy(shown).sub(at);
        if (glide.length() > 2) glide.set(0, 0); // a new game, not a door
      }
      glide.setLength(Math.max(0, glide.length() - dt * GLIDE_SPEED));
      shown.copy(at).add(glide);

      darkness += (Number(cut) - darkness) * Math.min(1, dt * 9);
      sky.intensity = 1.1 - 0.85 * darkness;
      moon.intensity = 0.9 - 0.45 * darkness;
      const lampLevel = (1 - darkness) * (target === 'power_cut' && flicker ? 0.35 : 1);
      lamp.intensity = lampAt.power * lampLevel;
      for (const { id, light } of dimLamps) {
        light.intensity = id === player.room || !visible.has(id) ? 0 : ROOMS[id].lamp.power * 0.55 * lampLevel;
      }
      laptop.intensity = run.laptopOn && visible.has('bedroom') ? 2 + 9 * darkness : 0;
      const { step, progress } = run.hardCopy;
      const printing = step === 'printing' && !cut;
      page.visible = step === 'printing' || step === 'printed';
      page.position.z = pageY - 0.3 * (1 - progress);
      body.pages.visible = step === 'carrying' || step === 'stapled';
      const { step: wash } = run.washing;
      const spinning = wash === 'running' && !cut;
      for (const mesh of dirtyClothes) mesh.visible = wash === 'empty' && !run.laundryDone;
      washer.update(wash !== 'empty', spinning, dt);
      const flameOn = run.cooking.step === 'boiling' || run.cooking.step === 'noodles';
      for (const { mesh, material, glow } of glowing) {
        material.emissiveIntensity = {
          lamp: 2.2 * lampLevel,
          laptop: Number(run.laptopOn),
          router: offline ? 1.2 * Number(Math.sin(time * 10) > 0) : target === 'wifi_down' && flicker ? 0 : 0.8,
          charger: run.chargeLeft > 0 ? 0.6 + 0.6 * Math.sin(time * 6) : 0,
          printer: printing ? 1.2 * Number(Math.sin(time * 9) > 0) : run.hardCopy.step === 'printed' ? 1.2 : 0,
          washer: spinning ? 1.2 * Number(Math.sin(time * 6) > 0) : wash === 'done' && !cut ? 1.2 : 0,
          flame: 1.6 + 0.5 * Math.sin(time * 21),
        }[glow];
        if (glow === 'printer') material.emissive.set(printing ? '#ffc857' : '#6eff96');
        if (glow === 'washer') material.emissive.set(spinning ? '#ffc857' : '#6eff96');
        if (glow === 'flame') mesh.visible = flameOn;
        if (glow === 'router') material.emissive.set(offline ? '#ff3b30' : '#6eff96');
      }
      screen.crash.visible = run.laptopOn && (crashed || (target === 'file_crash' && flicker));
      screen.document.visible = run.laptopOn && !screen.crash.visible;
      city.update(shown.x);
      body.update(player, time, dt);
      body.group.position.x = shown.x;
      body.group.position.z = shown.y;
      playerShadow.position.set(shown.x, 0.05, shown.y);
      bank.group.visible = bankShadow.visible = !run.bankTaken && visible.has('bedroom');
      bank.update(time);
      renderer.render(scene, camera);
    },
    resize(width, height) {
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      size.set(width, height);
      applyView();
    },
    pick(x, y, room) {
      raycaster.setFromCamera(new THREE.Vector2((x / size.x) * 2 - 1, 1 - (y / size.y) * 2), camera);
      // All furniture counts, so you can't click an object through the one in front of it.
      const inSight = clickable.filter(({ rooms }) => rooms.some((id) => visible.has(id)));
      const hit = raycaster.intersectObjects(inSight.map(({ mesh }) => mesh))[0]?.object;
      if (!hit) return null;
      const { rooms } = inSight.find(({ mesh }) => mesh === hit)!;
      if (rooms.length > 1) {
        // A door mat leads to whichever of its rooms you aren't in, or the nearer one.
        if (rooms.includes(room)) return { room: rooms.find((id) => id !== room)! };
        return { room: rooms.reduce((a, b) => (Math.abs(roomX(b) - roomX(room)) < Math.abs(roomX(a) - roomX(room)) ? b : a)) };
      }
      const { to } = hit.userData;
      return !to || to.room === room ? null : to;
    },
    destroy() {
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
        if (o instanceof THREE.Light) o.dispose();
      });
      city.texture.dispose();
      posterTexture.dispose();
      screenTexture.dispose();
      shadowTexture.dispose();
      renderer.dispose();
    },
  };
}

function pointLight(color: string, pos: { x: number; y: number; z: number }) {
  const light = new THREE.PointLight(color, 0, 0, 1.7);
  light.position.set(pos.x, pos.z, pos.y);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.far = 9; // skips whatever is in the other rooms
  light.shadow.bias = -0.006;
  light.shadow.normalBias = 0.06;
  return light;
}

/** The washing machine's round window, with clothes that tumble behind it. */
function createWasherDoor() {
  const group = new THREE.Group();
  group.position.set(3, 0.62, 1.17);
  const clothes = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, rgb: Rgb, x: number, y: number, z: number, parent = group) => {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: toColor(rgb), roughness: 0.5 }));
    mesh.position.set(x, y, z);
    parent.add(mesh);
  };
  add(new THREE.CircleGeometry(0.4, 32), [34, 44, 66], 0, 0, 0);
  add(new THREE.TorusGeometry(0.4, 0.05, 10, 36), [176, 184, 190], 0, 0, 0.02);
  const colours: Rgb[] = [[224, 150, 90], [232, 226, 212], [84, 140, 126]];
  colours.forEach((rgb, i) => {
    const angle = (i * Math.PI * 2) / 3;
    add(new THREE.CircleGeometry(0.17, 12), rgb, Math.cos(angle) * 0.17, Math.sin(angle) * 0.17, 0.01 + i * 0.003, clothes);
  });
  group.add(clothes);
  return {
    group,
    update(full: boolean, spinning: boolean, dt: number) {
      clothes.visible = full;
      if (spinning) clothes.rotation.z -= dt * 5;
    },
  };
}

/** Soft dark blob that anchors small things to the floor. */
function createShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const g = canvas.getContext('2d')!;
  const fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, 'rgba(0,0,0,0.6)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

/** A flat circle on the floor, which the camera angle turns into an ellipse. */
function contactShadow(map: THREE.Texture, size: number) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/** The collectible: a small floating battery that glows, so it shows up in the dark. */
function createPowerBank() {
  const group = new THREE.Group();
  const add = (w: number, h: number, y: number, rgb: Rgb, glow: number) => {
    const material = new THREE.MeshStandardMaterial({ color: toColor(rgb), roughness: 0.5 });
    material.emissive = toColor(rgb);
    material.emissiveIntensity = glow;
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, w * 0.7, 3, 0.03), material);
    mesh.position.y = y;
    mesh.castShadow = true;
    group.add(mesh);
  };
  add(0.26, 0.36, 0, [60, 200, 120], 0.7);
  add(0.27, 0.07, 0.02, [240, 250, 220], 0.9);
  add(0.12, 0.07, 0.21, [220, 225, 230], 0.3);
  return {
    group,
    update(time: number) {
      group.position.set(POWER_BANK.x, 0.42 + Math.sin(time * 2.5) * 0.06, POWER_BANK.y);
      group.rotation.y = time * 1.5;
    },
  };
}

function loadTexture(url: string) {
  const texture = new THREE.TextureLoader().load(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** A panel sitting just in front of the laptop's screen. */
function laptopFace(material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.5), material);
  mesh.position.set(4.3, 1.2, 0.565);
  return mesh;
}

/** Night outside the window. The skyline slides as the player moves, and the moon barely does. */
function createCity(width: number, height: number) {
  const mesh = new THREE.Group();
  const texture = loadTexture(skylineUrl);
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = 0.5; // the picture is twice as wide as the window
  const skyline = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
  );
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(0.09, 24),
    new THREE.MeshBasicMaterial({ color: '#faeec4', toneMapped: false }),
  );
  mesh.add(skyline, moon);
  return {
    mesh,
    texture,
    update(playerX: number) {
      texture.offset.x = 0.1 + playerX * 0.012;
      moon.position.set(0.75 - playerX * 0.008, height / 2 - 0.2, 0.01);
    },
  };
}

function createPlayerModel() {
  const group = new THREE.Group();
  const part = (geometry: THREE.BufferGeometry, rgb: Rgb, x: number, y: number, z = 0) => {
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color: toColor(rgb), roughness: 0.7 }),
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const trousers: Rgb = [43, 56, 86];
  const hoodie: Rgb = [238, 133, 65];
  const sleeve: Rgb = [222, 118, 54];
  const leg = new THREE.CapsuleGeometry(0.075, 0.22, 4, 10);
  const arm = new THREE.CapsuleGeometry(0.055, 0.26, 4, 10);
  const legL = part(leg, trousers, -0.1, 0.18);
  const legR = part(leg, trousers, 0.1, 0.18);
  const armL = part(arm, sleeve, -0.27, 0.62);
  const armR = part(arm, sleeve, 0.27, 0.62);
  part(new THREE.CapsuleGeometry(0.2, 0.24, 6, 16), hoodie, 0, 0.62);
  part(new THREE.SphereGeometry(0.22, 24, 18), [215, 156, 116], 0, 1.12);
  const hair = part(
    new THREE.SphereGeometry(0.235, 24, 14, 0, Math.PI * 2, 0, 1.5),
    [44, 32, 32], 0, 1.15, -0.02,
  );
  hair.rotation.x = -0.3;

  const pages = part(new THREE.BoxGeometry(0.34, 0.04, 0.26), [246, 242, 234], 0, 0.72, 0.32);
  pages.rotation.x = 0.35;

  return {
    group,
    pages,
    update(p: Player, time: number, dt: number) {
      const swing = p.moving ? Math.sin(time * 10) : 0;
      group.position.set(p.x, Math.abs(swing) * 0.05, p.y);
      // Turn the short way round.
      const turn = p.facing - group.rotation.y;
      group.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 12);
      legL.rotation.x = swing * 0.7;
      legR.rotation.x = -swing * 0.7;
      // Both arms reach forward while carrying the pages.
      armL.rotation.x = pages.visible ? -1 : -swing * 0.6;
      armR.rotation.x = pages.visible ? -1 : swing * 0.6;
    },
  };
}
