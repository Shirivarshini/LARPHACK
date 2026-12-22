import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import laptopScreenUrl from '../assets/laptop-screen.png';
import skylineUrl from '../assets/skyline.png';
import type { DisasterId, RoomId, StationId, UnlockId } from '../types/game';
import { createCharacter } from './character';
import { cameraCreep, createChuteSignTexture, createFrontDoorEffects, createPosterTextures, createStorm, lampLook } from './decor';
import { prefersCalm } from './impact';
import type { Player } from './movement';
import { murphyShape } from './murphyShape';
import { createBag, createCat, createKitchenDetails, createPlant } from './props';
import {
  CAT_AT, DOOR_X, DOOR_Y, doorsOf, FRONT_DOOR, LAPTOP_POS, ROOM_AT, ROOM_D, ROOM_ORDER, ROOM_W, ROOMS, WALL_H, WALL_T, WINDOW,
} from './room';
import type { Glow, Rgb } from './room';
import { STARTLE_SECONDS } from './slapstick';
import { isBroken, POWER_BANK, WARNING_SECONDS } from './rules';
import type { Run } from './rules';

// The widest view, in world units that must stay visible whatever the canvas shape: the whole flat.
export const VIEW_W = 21.4;
export const VIEW_H = 12.4;
export const LOOK_AT = new THREE.Vector3(4.7, 0, 2.8);
/** What the camera must fit, in world units, and the floor point it looks at. */
interface View { w: number; h: number; x: number; y: number }
const FLAT_VIEW: View = { w: VIEW_W, h: VIEW_H, x: LOOK_AT.x, y: LOOK_AT.z };
const CAMERA_OFFSET = new THREE.Vector3(12, 12 * Math.SQRT2 * Math.tan(Math.PI / 6), 12);
const ALONE_AT = 0.85; // zoomed in past this, the other rooms are hidden
const DIVIDER_H = 0.5; // low, so the walls between rooms don't hide what is behind them
const DOOR_W = 1.3;
const DOOR_H = 2.2;
const GLIDE_SPEED = 3.2; // tiles per second, a little over walking pace

const mix = (a: View, b: View, t: number): View => ({
  w: a.w + (b.w - a.w) * t,
  h: a.h + (b.h - a.h) * t,
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/** 0 fits the whole flat, 0.5 fits this room and the one beside it, and 1 fits this room alone. */
function viewFor(room: RoomId, zoom: number): View {
  const alone: View = { w: 12.4, h: 9.4, x: ROOM_AT[room].x + 2.375, y: ROOM_AT[room].y + 1.375 };
  // Leaning toward the middle of the flat brings the next room into view.
  const beside: View = {
    w: 16,
    h: 11.4,
    x: alone.x + (FLAT_VIEW.x - alone.x) * 0.4,
    y: alone.y + (FLAT_VIEW.y - alone.y) * 0.4,
  };
  return zoom < 0.5 ? mix(FLAT_VIEW, beside, zoom * 2) : mix(beside, alone, zoom * 2 - 1);
}

export interface Scene {
  /** `zoom` runs from 0, the whole flat, to 1, only the player's room. */
  render(player: Player, run: Readonly<Run>, time: number, dt: number, zoom?: number): void;
  resize(width: number, height: number): void;
  /** Where the breaker or the laptop is on screen, in CSS pixels, or null if its room is hidden. */
  locate(what: 'breaker' | 'desk' | 'head'): { x: number; y: number } | null;
  /** What a click at this point (in CSS pixels) would walk to, in any room. */
  pick(x: number, y: number, room: RoomId): { station: StationId } | { room: RoomId } | null;
  destroy(): void;
}

const toColor = ([r, g, b]: Rgb) =>
  new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);

export function createScene(canvas: HTMLCanvasElement): Scene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();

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
    group.position.set(ROOM_AT[id].x, 0, ROOM_AT[id].y);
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
  addBox(3.9, 2.2, 0, 2.4, 2.2, 0.03, [96, 116, 158], undefined, 0);
  addBox(4.05, 2.35, 0.01, 2.1, 1.9, 0.03, [116, 138, 182], undefined, 0);

  // Walls, with a hole for the window and the front door
  const { x0, x1, z0, z1 } = WINDOW;
  const wall: Rgb = [118, 140, 158];
  const frame: Rgb = [236, 228, 210];
  addBox(-0.15, -0.15, -0.2, 0.15, FRONT_DOOR.y0 + 0.15, WALL_H + 0.2, wall, undefined, 0);
  addBox(-0.15, FRONT_DOOR.y1, -0.2, 0.15, ROOM_D - FRONT_DOOR.y1, WALL_H + 0.2, wall, undefined, 0);
  addBox(-0.15, FRONT_DOOR.y0, FRONT_DOOR.h, 0.15, FRONT_DOOR.y1 - FRONT_DOOR.y0, WALL_H - FRONT_DOOR.h, wall, undefined, 0);
  addBox(-0.15, FRONT_DOOR.y0, -0.2, 0.15, FRONT_DOOR.y1 - FRONT_DOOR.y0, 0.2, wall, undefined, 0);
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
  addBox(1.25, 0, 1.55, 1.1, 0.03, 1.1, [232, 170, 84], undefined, 0);
  const posterTextures = createPosterTextures();
  const posterMaterial = new THREE.MeshStandardMaterial({ map: posterTextures.default, roughness: 0.9 });
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), posterMaterial);
  poster.position.set(1.8, 2.1, 0.035);
  poster.receiveShadow = true;
  into.add(poster);

  const city = createCity(x1 - x0, z1 - z0);
  city.mesh.position.set((x0 + x1) / 2, (z0 + z1) / 2, -0.1);
  into.add(city.mesh);
  const storm = createStorm();
  into.add(storm.group);

  const drawer = addBox(4.66, 0.86, 0.52, 0.6, 0.34, 0.2, [150, 100, 62]);
  const drawerShut = drawer.position.z;
  const murphy = createMurphyShadow();
  into.add(murphy.mesh);

  const screenTexture = loadTexture(laptopScreenUrl);
  const screen = {
    document: laptopFace(new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false })),
    crash: laptopFace(new THREE.MeshBasicMaterial({ color: '#1f4fd8', toneMapped: false })),
  };
  into.add(screen.document, screen.crash);

  // The page coming out of the printer
  const page = addBox(0.7, 1.62, 0.6, 0.4, 0.56, 0.015, [246, 242, 234], undefined, 0);
  const pageX = page.position.x;

  // Kitchen shell: checked floor, and a tiled splashback on the outside wall
  {
    into = groups.get('kitchen')!;
    const plaster: Rgb = [150, 162, 150];
    for (let x = 0; x < ROOM_W; x += 2) {
      for (let y = 0; y < ROOM_D; y += 2) {
        addBox(x, y, -0.2, 1.98, 1.98, 0.2, (x + y) % 4 ? [196, 188, 170] : [116, 138, 140], undefined, 0);
      }
    }
    addBox(-0.15, -0.15, -0.2, 0.15, ROOM_D + 0.15, WALL_H + 0.2, plaster, undefined, 0);
    addBox(0, 1.5, 0.92, 0.02, 4.3, 0.9, [92, 140, 142], undefined, 0);
    dividerWithDoor('bedroom', 'kitchen', 'back', wall);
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
  dividerWithDoor('bedroom', 'laundry', 'left', paint);
  const washer = createWasherDoor();
  into.add(washer.group);
  const dirtyClothes = [
    addBox(1.03, 0.4, 0.58, 0.45, 0.75, 0.28, [224, 150, 90]),
    addBox(1.46, 0.42, 0.58, 0.45, 0.7, 0.2, [232, 226, 212]),
  ];
  const chuteSignTexture = createChuteSignTexture();
  const chuteSignBack = addBox(6.45, 0, 1.7, 0.9, 0.025, 0.26, [180, 50, 43], undefined, 0);
  chuteSignBack.userData.to = { station: 'chute' };
  const chuteSign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.26),
    new THREE.MeshStandardMaterial({ map: chuteSignTexture, roughness: 0.45 }),
  );
  chuteSign.position.set(6.9, 1.83, 0.028);
  chuteSign.receiveShadow = true;
  chuteSign.userData.to = { station: 'chute' };
  into.add(chuteSign);
  clickable.push({ mesh: chuteSignBack, rooms: ['laundry'] }, { mesh: chuteSign, rooms: ['laundry'] });

  const cat = createCat();
  cat.group.position.set(CAT_AT.x, 0.12, CAT_AT.y);
  cat.group.rotation.y = 0.5;
  cat.group.traverse((o) => (o.userData.to = { station: 'cat' }));
  groups.get('laundry')!.add(cat.group);
  const catFood = addBox(2.85, 5.2, 0.08, 0.2, 0.2, 0.05, [150, 92, 60]);
  const plant = createPlant();
  plant.group.position.set(6.225, 0.4, 5.375);
  groups.get('bedroom')!.add(plant.group);
  const binBag = createBag();
  binBag.position.set(7.1, 0.5, 0.5);
  groups.get('kitchen')!.add(binBag, createKitchenDetails());

  // Everything you can click: furniture, and the other rooms' floors
  const chargerMeshes: THREE.Mesh[] = [];
  let deskLampMaterial: THREE.MeshStandardMaterial | null = null;
  const doorHinge = new THREE.Group();
  doorHinge.position.set(0.02, 0, FRONT_DOOR.y0);
  groups.get('bedroom')!.add(doorHinge);

  for (const id of ROOM_ORDER) {
    into = groups.get(id)!;
    for (const { station, boxes } of ROOMS[id].furniture) {
      for (const box of boxes) {
        const mesh = addBox(...box);
        if (station) mesh.userData.to = { station };
        if (id === 'bedroom' && station === 'charger') chargerMeshes.push(mesh);
        if (id === 'bedroom' && station === 'desk' && box[7] === 'lamp') {
          deskLampMaterial = mesh.material as THREE.MeshStandardMaterial;
        }
        if (
          id === 'bedroom' &&
          station === 'door' &&
          box[1] >= FRONT_DOOR.y0 &&
          box[1] < FRONT_DOOR.y1 &&
          box[2] >= 0.02 &&
          box[2] < FRONT_DOOR.h
        ) {
          mesh.position.sub(doorHinge.position);
          doorHinge.add(mesh);
        }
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
  const frontDoor = createFrontDoorEffects(doorHinge);
  groups.get('bedroom')!.add(frontDoor.group);
  const chargerDetails = createChargerDetails();
  groups.get('bedroom')!.add(chargerDetails.group);
  chargerDetails.group.traverse((mesh) => {
    if (mesh instanceof THREE.Mesh) {
      mesh.userData.to = { station: 'charger' };
      chargerMeshes.push(mesh);
      clickable.push({ mesh, rooms: ['bedroom'] });
    }
  });
  cat.group.traverse((mesh) => {
    if (mesh instanceof THREE.Mesh) clickable.push({ mesh, rooms: ['laundry'] });
  });

  /** The wall two rooms share: low, with a full-height door frame and a mat. `near` is the room on its right or in front. */
  function dividerWithDoor(far: RoomId, near: RoomId, side: 'left' | 'back', rgb: Rgb) {
    const inside = into;
    into = new THREE.Group();
    into.position.set(ROOM_AT[near].x, 0, ROOM_AT[near].y);
    scene.add(into);
    dividers.push({ group: into, rooms: [far, near] });
    const wood: Rgb = [156, 104, 64];
    const length = side === 'left' ? ROOM_D : ROOM_W;
    const door = side === 'left' ? DOOR_Y : DOOR_X;
    const d0 = door - DOOR_W / 2;
    const d1 = door + DOOR_W / 2;
    /** A box given by where it is along the wall and across it. */
    const put = (along: number, across: number, z: number, long: number, thick: number, h: number, color: Rgb, round?: number) =>
      side === 'left'
        ? addBox(across, along, z, thick, long, h, color, undefined, round)
        : addBox(along, across, z, long, thick, h, color, undefined, round);
    put(0, -WALL_T, -0.2, d0, WALL_T, DIVIDER_H + 0.2, rgb, 0);
    put(d1, -WALL_T, -0.2, length - d1, WALL_T, DIVIDER_H + 0.2, rgb, 0);
    put(d0, -WALL_T, -0.2, DOOR_W, WALL_T, 0.2, wood, 0);
    put(d0 - 0.1, -WALL_T - 0.03, 0, 0.1, WALL_T + 0.06, DOOR_H, wood);
    put(d1, -WALL_T - 0.03, 0, 0.1, WALL_T + 0.06, DOOR_H, wood);
    put(d0 - 0.1, -WALL_T - 0.03, DOOR_H, DOOR_W + 0.2, WALL_T + 0.06, 0.1, wood);
    const mat = put(door - 0.5, -WALL_T / 2 - 0.4, 0, 1, 0.8, 0.03, [255, 200, 87], 0);
    clickable.push({ mesh: mat, rooms: [far, near] });
    into = inside;
  }

  // Lights
  const sky = new THREE.HemisphereLight('#aab4e0', '#6a5040', 1.1);
  const moon = new THREE.DirectionalLight('#8fb0ff', 0.9);
  moon.target.position.set(8, 0, 5);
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
    light.position.set(ROOM_AT[id].x + x, z, ROOM_AT[id].y + y);
    scene.add(light);
    return { id, light };
  });
  const bedroomDimLamp = dimLamps.find(({ id }) => id === 'bedroom')!.light;

  const body = createCharacter();
  scene.add(body.group, body.zs);
  const bank = createPowerBank();
  const shadowTexture = createShadowTexture();
  const playerShadow = contactShadow(shadowTexture, 0.85);
  const bankShadow = contactShadow(shadowTexture, 0.6);
  bankShadow.position.set(POWER_BANK.x, 0.05, POWER_BANK.y);
  scene.add(playerShadow);
  groups.get('bedroom')!.add(bank.group, bankShadow);

  let darkness = 0; // eases between 0 (power on) and 1 (power cut)
  let shownRoom: RoomId = 'bedroom';
  const shown = new THREE.Vector2(); // where the player was drawn last
  const glide = new THREE.Vector2(); // distance still to cover after stepping through a door

  const raycaster = new THREE.Raycaster();
  const size = new THREE.Vector2(1, 1);
  const visible = new Set<RoomId>(ROOM_ORDER);
  let view = FLAT_VIEW; // eases toward the view the player wants
  let creep = 1;
  let shownPoster: UnlockId | null = null;
  let shownLamp: UnlockId | null = null;

  function applyView() {
    const unit = Math.max((view.w * creep) / size.x, (view.h * creep) / size.y); // world units per pixel
    camera.left = (-size.x * unit) / 2;
    camera.right = -camera.left;
    camera.top = (size.y * unit) / 2;
    camera.bottom = -camera.top;
    camera.position.set(view.x, 0, view.y).add(CAMERA_OFFSET);
    camera.updateProjectionMatrix();
  }

  return {
    render(player, run, time, dt, zoom = 0) {
      const calm = prefersCalm();
      const cut = isBroken(run, 'power_cut');
      const crashed = isBroken(run, 'file_crash');
      const offline = isBroken(run, 'wifi_down');
      const target = run.warning?.id; // Murphy's next victim flickers during the warning
      const flicker = Math.sin(time * 37) * Math.sin(time * 23) > 0.1;

      if (run.look.poster !== shownPoster) {
        shownPoster = run.look.poster;
        posterMaterial.map =
          shownPoster === 'poster_cat' ? posterTextures.cat :
          shownPoster === 'poster_space' ? posterTextures.space :
          posterTextures.default;
        posterMaterial.needsUpdate = true;
      }
      if (run.look.lamp !== shownLamp) {
        shownLamp = run.look.lamp;
        const { shade, light } = lampLook(shownLamp);
        if (deskLampMaterial) {
          deskLampMaterial.color.copy(toColor(shade));
          deskLampMaterial.emissive.copy(toColor(shade));
        }
        lamp.color.set(light);
        bedroomDimLamp.color.set(light);
      }

      const here = ROOM_AT[player.room];
      const wanted = viewFor(player.room, zoom);
      view = mix(view, wanted, Math.min(1, dt * 6));
      creep = cameraCreep(run, calm);
      applyView();
      const arriving = Math.hypot(view.x - wanted.x, view.y - wanted.y) > 0.6; // keep the old room in sight while leaving it
      for (const [id, group] of groups) {
        const beside = doorsOf(player.room).some(({ to }) => to === id);
        group.visible = id === player.room || zoom < ALONE_AT || (arriving && beside);
        if (group.visible) visible.add(id);
        else visible.delete(id);
      }
      for (const { group, rooms } of dividers) group.visible = rooms.some((id) => visible.has(id));
      const { lamp: lampAt } = ROOMS[player.room];
      lamp.position.set(here.x + lampAt.x, lampAt.z, here.y + lampAt.y);

      // The rules move the player past the doorway in one step. Draw it as a walk.
      const at = new THREE.Vector2(here.x + player.x, here.y + player.y);
      if (player.room !== shownRoom) {
        shownRoom = player.room;
        glide.copy(shown).sub(at);
        if (glide.length() > 2) glide.set(0, 0); // a new game, not a door
      }
      glide.setLength(Math.max(0, glide.length() - dt * GLIDE_SPEED * (player.running ? 1.7 : 1)));
      shown.copy(at).add(glide);

      // Open while there are pages to put in it, then slammed shut.
      const drawerOut = run.hardCopy.step === 'stapled' ? 0.3 : 0;
      drawer.position.z += (drawerShut + drawerOut - drawer.position.z) * Math.min(1, dt * (drawerOut ? 8 : 30));
      murphy.update(run.warning, dt);

      darkness += (Number(cut) - darkness) * Math.min(1, dt * 9);
      const flash = storm.update(run.twist === 'storm', dt, calm);
      sky.intensity = 1.1 - 0.85 * darkness;
      moon.intensity = 0.9 - 0.45 * darkness + flash * 1.4;
      const lampLevel = (1 - darkness) * (target === 'power_cut' && flicker ? 0.35 : 1);
      lamp.intensity = lampAt.power * lampLevel;
      for (const { id, light } of dimLamps) {
        light.intensity = id === player.room || !visible.has(id) ? 0 : ROOMS[id].lamp.power * 0.55 * lampLevel;
      }
      laptop.intensity = run.laptopOn && visible.has('bedroom') ? 2 + 9 * darkness : 0;
      const chargerHere = run.chargerTaken <= 0;
      for (const mesh of chargerMeshes) mesh.visible = chargerHere;
      chargerDetails.boltMaterial.emissiveIntensity = 1.1 * (1 - darkness);
      frontDoor.update(run, visible.has('bedroom'), time, dt, calm);
      const { step, progress } = run.hardCopy;
      const printing = step === 'printing' && !cut;
      page.visible = step === 'printing' || step === 'printed';
      page.position.x = pageX - 0.3 * (1 - progress);
      const { step: wash } = run.washing;
      const spinning = wash === 'running' && !cut;
      for (const mesh of dirtyClothes) mesh.visible = wash === 'empty' && !run.laundryDone;
      washer.update(wash !== 'empty', spinning, dt);
      cat.update(run.cat.step !== 'fed', time, (player.startle ?? 0) / STARTLE_SECONDS);
      catFood.visible = run.cat.step === 'fed' && run.chores.includes('cat');
      plant.update(run.plant.step === 'watered' ? 1 : run.plant.progress, time, dt);
      binBag.visible = run.trash.step === 'full' || run.trash.step === 'tied';
      const flameOn = run.cooking.step === 'heating' || run.cooking.step === 'cooking';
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
      body.update(player, run, shown.x, shown.y, time, dt);
      playerShadow.visible = !run.sleeping;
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
    locate(what) {
      if (what !== 'head' && !visible.has('bedroom')) return null;
      const at = what === 'head' ? new THREE.Vector3(shown.x, 1.75, shown.y) : what === 'breaker' ? new THREE.Vector3(0.75, 1.65, 0.15) : new THREE.Vector3(LAPTOP_POS.x, 1.2, 0.6);
      at.project(camera);
      return { x: ((at.x + 1) / 2) * size.x, y: ((1 - at.y) / 2) * size.y };
    },
    pick(x, y, room) {
      raycaster.setFromCamera(new THREE.Vector2((x / size.x) * 2 - 1, 1 - (y / size.y) * 2), camera);
      // All furniture counts, so you can't click an object through the one in front of it.
      const inSight = clickable.filter(({ rooms }) => rooms.some((id) => visible.has(id)));
      const hit = raycaster.intersectObjects(inSight.map(({ mesh }) => mesh))[0]?.object;
      if (!hit) return null;
      const { rooms } = inSight.find(({ mesh }) => mesh === hit)!;
      if (rooms.length > 1) {
        // A door mat leads to whichever of its rooms you aren't in. From further away, that is the bedroom.
        return { room: rooms.includes(room) ? rooms.find((id) => id !== room)! : 'bedroom' };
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
      murphy.dispose();
      body.dispose();
      posterTextures.dispose();
      chuteSignTexture.dispose();
      storm.dispose();
      frontDoor.dispose();
      city.texture.dispose();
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

/** Murphy's shadow, sliding along the bedroom wall to whatever he is about to break. */
function createMurphyShadow() {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 280;
  const g = canvas.getContext('2d')!;
  g.scale(2, 2);
  g.filter = 'blur(2px)';
  g.fill(new Path2D(murphyShape));
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.45), material);
  mesh.position.set(0, 1.35, 0.1);
  const targets: Record<DisasterId, number> = { power_cut: 1.7, file_crash: 5.2, wifi_down: 6.9 };
  return {
    mesh,
    update(warning: Run['warning'], dt: number) {
      if (warning) {
        const to = targets[warning.id];
        const from = to < 4 ? 6.9 : 1.2; // the long way across the wall
        const t = 1 - warning.left / WARNING_SECONDS;
        mesh.position.x = from + (to - from) * t * t * (3 - 2 * t);
        mesh.position.y = 1.35 + Math.abs(Math.sin(t * 16)) * 0.05; // creeping
        mesh.scale.x = to < from ? 1 : -1; // his hand reaches the way he is going
      }
      material.opacity += ((warning ? 0.62 : 0) - material.opacity) * Math.min(1, dt * 7);
      mesh.visible = material.opacity > 0.01;
    },
    dispose: () => texture.dispose(),
  };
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

/** Glowing amber lightning bolt on the front, plus coiled cable and plug on top of the charger. */
function createChargerDetails() {
  const group = new THREE.Group();
  const boltShape = new THREE.Shape();
  boltShape.moveTo(0.04, 0.2);
  boltShape.lineTo(-0.14, -0.02);
  boltShape.lineTo(-0.02, -0.02);
  boltShape.lineTo(-0.07, -0.2);
  boltShape.lineTo(0.14, 0.03);
  boltShape.lineTo(0.01, 0.03);
  boltShape.closePath();

  const boltMaterial = new THREE.MeshStandardMaterial({
    color: '#ffc64a',
    emissive: '#ffaa22',
    emissiveIntensity: 1.1,
    roughness: 0.4,
  });
  const bolt = new THREE.Mesh(
    new THREE.ExtrudeGeometry(boltShape, { depth: 0.025, bevelEnabled: false }),
    boltMaterial,
  );
  bolt.position.set(6, 0.32, 0.815);
  bolt.castShadow = true;
  bolt.receiveShadow = true;
  group.add(bolt);

  const cableMat = new THREE.MeshStandardMaterial({ color: '#282c36', roughness: 0.7 });
  const prongMat = new THREE.MeshStandardMaterial({ color: '#b0b8be', roughness: 0.4, metalness: 0.5 });

  const coils: [number, number, number, number, number][] = [
    [0.15, 0.022, 5.88, 0.77, 0.5],
    [0.11, 0.022, 5.89, 0.79, 0.51],
    [0.14, 0.02, 5.87, 0.81, 0.49],
  ];
  for (const [radius, tube, x, y, z] of coils) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 24), cableMat);
    loop.rotation.x = Math.PI / 2;
    loop.position.set(x, y, z);
    loop.castShadow = true;
    loop.receiveShadow = true;
    group.add(loop);
  }

  const plug = new THREE.Group();
  plug.position.set(6.22, 0.785, 0.52);
  plug.rotation.y = 0.35;
  const addPlugPart = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    plug.add(mesh);
  };
  addPlugPart(0.11, 0.07, 0.13, 0, 0, 0, cableMat);
  addPlugPart(0.04, 0.04, 0.06, 0, 0, -0.08, cableMat);
  addPlugPart(0.016, 0.016, 0.06, -0.025, 0, 0.09, prongMat);
  addPlugPart(0.016, 0.016, 0.06, 0.025, 0, 0.09, prongMat);
  group.add(plug);

  return { group, boltMaterial };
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
