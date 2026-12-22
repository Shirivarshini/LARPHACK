import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import laptopScreenUrl from '../assets/laptop-screen.png';
import posterUrl from '../assets/poster.png';
import skylineUrl from '../assets/skyline.png';
import type { RoomId, StationId } from '../types/game';
import type { Player } from './movement';
import {
  DOOR_Y, doorsOf, LAPTOP_POS, ROOM_D, ROOM_ORDER, ROOM_SPACING, ROOM_W, ROOMS, WALL_H, WINDOW,
} from './room';
import type { Glow, Rgb } from './room';
import { POWER_BANK } from './rules';
import type { Run } from './rules';

// World units that must stay visible, whatever the canvas shape.
const VIEW_W = 12.4;
const VIEW_H = 9.4;
const LOOK_AT = new THREE.Vector3(2.375, 0, 1.375);
const DOOR_W = 1.3;
const DOOR_H = 2.2;

const roomX = (room: RoomId) => ROOM_ORDER.indexOf(room) * ROOM_SPACING;

export interface Scene {
  render(player: Player, run: Readonly<Run>, time: number, dt: number): void;
  resize(width: number, height: number): void;
  /** What a click at this point (in CSS pixels) would walk to. */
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
  camera.position.set(LOOK_AT.x + 12, 12 * Math.SQRT2 * Math.tan(Math.PI / 6), LOOK_AT.z + 12);
  camera.lookAt(LOOK_AT);

  const glowing: { mesh: THREE.Mesh; material: THREE.MeshStandardMaterial; glow: Glow }[] = [];
  const groups = new Map<RoomId, THREE.Group>();
  const clickable = new Map<RoomId, THREE.Mesh[]>();
  for (const id of ROOM_ORDER) {
    const group = new THREE.Group();
    group.position.x = roomX(id);
    scene.add(group);
    groups.set(id, group);
    clickable.set(id, []);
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
    wallWithDoor(plaster);
  }

  // Everything you can click: furniture and doors
  for (const id of ROOM_ORDER) {
    into = groups.get(id)!;
    const list = clickable.get(id)!;
    for (const { station, boxes } of ROOMS[id].furniture) {
      for (const box of boxes) {
        const mesh = addBox(...box);
        if (station) mesh.userData.to = { station };
        list.push(mesh);
      }
    }
    for (const { to, at } of doorsOf(id)) {
      const onLeft = at.x < ROOM_W / 2;
      const mat = addBox(onLeft ? 0.08 : ROOM_W - 0.88, DOOR_Y - 0.5, 0, 0.8, 1, 0.03, [255, 200, 87], undefined, 0);
      const arrow = doorArrow(onLeft);
      arrow.position.set(onLeft ? 0.48 : ROOM_W - 0.48, 0.04, DOOR_Y);
      into.add(arrow);
      const targets = [mat, arrow];
      if (onLeft) {
        // The dark opening itself
        targets.push(addBox(-0.14, DOOR_Y - DOOR_W / 2, 0, 0.02, DOOR_W, DOOR_H, [16, 20, 32], undefined, 0));
      }
      for (const mesh of targets) mesh.userData.to = { room: to };
      list.push(...targets);
    }
  }

  /** The left wall of a room, with an opening for the door. */
  function wallWithDoor(rgb: Rgb) {
    const y0 = DOOR_Y - DOOR_W / 2;
    const y1 = DOOR_Y + DOOR_W / 2;
    addBox(-0.15, 0, -0.2, 0.15, y0, WALL_H + 0.2, rgb, undefined, 0);
    addBox(-0.15, y1, -0.2, 0.15, ROOM_D - y1, WALL_H + 0.2, rgb, undefined, 0);
    addBox(-0.15, y0, DOOR_H, 0.15, DOOR_W, WALL_H - DOOR_H, rgb, undefined, 0);
    addBox(-0.05, y0 - 0.09, 0, 0.12, 0.09, DOOR_H + 0.09, [156, 104, 64]);
    addBox(-0.05, y1, 0, 0.12, 0.09, DOOR_H + 0.09, [156, 104, 64]);
    addBox(-0.05, y0, DOOR_H, 0.12, DOOR_W, 0.09, [156, 104, 64]);
  }

  // Lights
  const sky = new THREE.HemisphereLight('#aab4e0', '#6a5040', 1.1);
  const moon = new THREE.DirectionalLight('#8fb0ff', 0.9);
  moon.position.set(9, 9, 5);
  moon.target.position.set(3.5, 0, 2.5);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  moon.shadow.bias = -0.002;
  moon.shadow.normalBias = 0.06;
  const lamp = pointLight('#ffc070', ROOMS.bedroom.lamp); // moves to whichever room you are in
  const laptop = pointLight('#6fb0ff', LAPTOP_POS);
  scene.add(sky, moon, moon.target, lamp, laptop);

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
  let viewX = 0; // eases toward the current room
  const cameraX = camera.position.x;

  const raycaster = new THREE.Raycaster();
  const size = new THREE.Vector2(1, 1);

  return {
    render(player, run, time, dt) {
      const cut = run.disaster === 'power_cut';
      const crashed = run.disaster === 'file_crash';
      const offline = run.disaster === 'wifi_down';
      const target = run.warning?.id; // Murphy's next victim flickers during the warning
      const flicker = Math.sin(time * 37) * Math.sin(time * 23) > 0.1;

      // Slide to the player's room, showing the others only while they are passing by.
      const here = roomX(player.room);
      viewX += (here - viewX) * Math.min(1, dt * 7);
      if (Math.abs(here - viewX) < 0.02) viewX = here;
      camera.position.x = cameraX + viewX;
      for (const [id, group] of groups) {
        group.visible = id === player.room || (viewX !== here && Math.abs(roomX(id) - viewX) < ROOM_SPACING);
      }
      const { lamp: lampAt } = ROOMS[player.room];
      lamp.position.set(here + lampAt.x, lampAt.z, lampAt.y);
      moon.position.x = here + 9;
      moon.target.position.x = here + 3.5;

      darkness += (Number(cut) - darkness) * Math.min(1, dt * 9);
      sky.intensity = 1.1 - 0.85 * darkness;
      moon.intensity = 0.9 - 0.45 * darkness;
      const lampLevel = (1 - darkness) * (target === 'power_cut' && flicker ? 0.35 : 1);
      lamp.intensity = lampAt.power * lampLevel;
      laptop.intensity = run.laptopOn && player.room === 'bedroom' ? 2 + 9 * darkness : 0;
      const { step, progress } = run.hardCopy;
      const printing = step === 'printing' && !cut;
      page.visible = step === 'printing' || step === 'printed';
      page.position.z = pageY - 0.3 * (1 - progress);
      body.pages.visible = step === 'carrying' || step === 'stapled';
      const flameOn = run.cooking.step === 'boiling' || run.cooking.step === 'noodles';
      for (const { mesh, material, glow } of glowing) {
        material.emissiveIntensity = {
          lamp: 2.2 * lampLevel,
          laptop: Number(run.laptopOn),
          router: offline ? 1.2 * Number(Math.sin(time * 10) > 0) : target === 'wifi_down' && flicker ? 0 : 0.8,
          charger: run.chargeLeft > 0 ? 0.6 + 0.6 * Math.sin(time * 6) : 0,
          printer: printing ? 1.2 * Number(Math.sin(time * 9) > 0) : run.hardCopy.step === 'printed' ? 1.2 : 0,
          flame: 1.6 + 0.5 * Math.sin(time * 21),
        }[glow];
        if (glow === 'printer') material.emissive.set(printing ? '#ffc857' : '#6eff96');
        if (glow === 'flame') mesh.visible = flameOn;
        if (glow === 'router') material.emissive.set(offline ? '#ff3b30' : '#6eff96');
      }
      screen.crash.visible = run.laptopOn && (crashed || (target === 'file_crash' && flicker));
      screen.document.visible = run.laptopOn && !screen.crash.visible;
      if (player.room === 'bedroom') city.update(player.x);
      body.update(player, time, dt);
      body.group.position.x += here;
      playerShadow.position.set(here + player.x, 0.05, player.y);
      bank.group.visible = bankShadow.visible = !run.bankTaken && groups.get('bedroom')!.visible;
      bank.update(time);
      renderer.render(scene, camera);
    },
    resize(width, height) {
      if (!width || !height) return;
      const unit = Math.max(VIEW_W / width, VIEW_H / height); // world units per pixel
      camera.left = (-width * unit) / 2;
      camera.right = (width * unit) / 2;
      camera.top = (height * unit) / 2;
      camera.bottom = (-height * unit) / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      size.set(width, height);
    },
    pick(x, y, room) {
      raycaster.setFromCamera(new THREE.Vector2((x / size.x) * 2 - 1, 1 - (y / size.y) * 2), camera);
      // All furniture counts, so you can't click an object through the one in front of it.
      return raycaster.intersectObjects(clickable.get(room)!)[0]?.object.userData.to ?? null;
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
  light.shadow.bias = -0.006;
  light.shadow.normalBias = 0.06;
  return light;
}

/** A flat arrow for a door mat, pointing out of the room. */
function doorArrow(pointLeft: boolean) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.22, -0.08);
  for (const [x, y] of [[0.02, -0.08], [0.02, -0.24], [0.26, 0], [0.02, 0.24], [0.02, 0.08], [-0.22, 0.08]]) {
    shape.lineTo(x, y);
  }
  const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshStandardMaterial({ color: '#14161a', roughness: 0.9 }),
  );
  mesh.rotation.set(-Math.PI / 2, 0, pointLeft ? Math.PI : 0);
  return mesh;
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
      texture.offset.x = 0.1 + playerX * 0.03;
      moon.position.set(0.75 - playerX * 0.02, height / 2 - 0.2, 0.01);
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
