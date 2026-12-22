import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Player } from './movement';
import { FURNITURE, LAMP_POS, LAPTOP_POS, ROOM_D, ROOM_W, WALL_H, WINDOW } from './room';
import type { Glow, Rgb } from './room';
import { POWER_BANK } from './rules';
import type { Run } from './rules';

// World units that must stay visible, whatever the canvas shape.
const VIEW_W = 12.4;
const VIEW_H = 9.4;
const LOOK_AT = new THREE.Vector3(2.375, 0, 1.375);
const LAMP_POWER = 24;

export interface Scene {
  render(player: Player, run: Readonly<Run>, time: number, dt: number): void;
  resize(width: number, height: number): void;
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

  const glowing: { material: THREE.MeshStandardMaterial; glow: Glow }[] = [];

  /** Adds a box in room coordinates (y toward the camera, z up). */
  function addBox(
    x: number, y: number, z: number,
    w: number, d: number, h: number,
    rgb: Rgb, glow?: Glow, round = 0.04,
  ) {
    const material = new THREE.MeshStandardMaterial({ color: toColor(rgb), roughness: 0.75 });
    if (glow) {
      material.emissive = toColor(rgb);
      glowing.push({ material, glow });
    }
    const radius = Math.min(round, w / 2.1, d / 2.1, h / 2.1);
    const geometry =
      radius > 0.012
        ? new RoundedBoxGeometry(w, h, d, 3, radius)
        : new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x + w / 2, z + h / 2, y + d / 2);
    // Lights sit next to these two, so their own shadows would black out the desk.
    mesh.castShadow = glow !== 'lamp' && glow !== 'laptop';
    mesh.receiveShadow = true;
    scene.add(mesh);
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
  addBox(0.01, 1.7, 1.75, 0.03, 0.7, 0.6, [70, 92, 130], undefined, 0);

  for (const { boxes } of FURNITURE) for (const box of boxes) addBox(...box);

  const city = createCity(x1 - x0, z1 - z0);
  city.mesh.position.set((x0 + x1) / 2, (z0 + z1) / 2, -0.1);
  scene.add(city.mesh);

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
  const lamp = pointLight('#ffc070', LAMP_POS);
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

  return {
    render(player, run, time, dt) {
      darkness += (Number(!run.powerOn) - darkness) * Math.min(1, dt * 9);
      sky.intensity = 1.1 - 0.85 * darkness;
      moon.intensity = 0.9 - 0.45 * darkness;
      lamp.intensity = LAMP_POWER * (1 - darkness);
      laptop.intensity = run.laptopOn ? 2 + 9 * darkness : 0;
      for (const { material, glow } of glowing) {
        material.emissiveIntensity = {
          lamp: 2.2 * (1 - darkness),
          laptop: Number(run.laptopOn),
          router: 0.8 * Number(run.wifiOn),
          charger: run.chargeLeft > 0 ? 0.6 + 0.6 * Math.sin(time * 6) : 0,
        }[glow];
      }
      city.draw(player.x);
      body.update(player, time, dt);
      playerShadow.position.set(player.x, 0.05, player.y);
      bank.group.visible = bankShadow.visible = !run.bankTaken;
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

/** Night skyline behind the window. Layers slide at different speeds as the player moves. */
function createCity(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 240;
  const g = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
  );
  let drawnAt = NaN;

  function draw(playerX: number) {
    if (playerX === drawnAt) return;
    drawnAt = playerX;
    g.fillStyle = '#22305c';
    g.fillRect(0, 0, 480, 240);
    g.fillStyle = '#faeec4';
    g.beginPath();
    g.arc(355 - playerX * 6, 55, 22, 0, Math.PI * 2);
    g.fill();
    for (const layer of [
      { shift: 20, color: '#344470', base: 100, lit: false },
      { shift: 48, color: '#141c36', base: 60, lit: true },
    ]) {
      for (let i = -1; i < 13; i++) {
        const x = i * 72 - playerX * layer.shift;
        const top = 240 - layer.base - ((i * 7 + 60) % 5) * 14;
        g.fillStyle = layer.color;
        g.fillRect(x, top, 68, 240 - top);
        if (layer.lit && i % 2) {
          g.fillStyle = '#f5c460';
          g.fillRect(x + 20, top + 16, 16, 16);
        }
      }
    }
    texture.needsUpdate = true;
  }

  return { mesh, texture, draw };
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

  return {
    group,
    update(p: Player, time: number, dt: number) {
      const swing = p.moving ? Math.sin(time * 10) : 0;
      group.position.set(p.x, Math.abs(swing) * 0.05, p.y);
      // Turn the short way round.
      const turn = p.facing - group.rotation.y;
      group.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 12);
      legL.rotation.x = swing * 0.7;
      legR.rotation.x = -swing * 0.7;
      armL.rotation.x = -swing * 0.6;
      armR.rotation.x = swing * 0.6;
    },
  };
}
