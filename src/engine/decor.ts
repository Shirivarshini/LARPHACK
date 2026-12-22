// Bedroom front door effects, visitors, weather, party lighting, unlockable posters/lamps, and camera creep.
import * as THREE from 'three';
import type { UnlockId } from '../types/game';
import { FRONT_DOOR, WINDOW } from './room';
import type { Rgb } from './room';
import { RUN_SECONDS } from './rules';
import type { Run } from './rules';

const PARTY_COLORS = [
  new THREE.Color('#ff3d9a'),
  new THREE.Color('#ffaa33'),
  new THREE.Color('#2ce6c5'),
];
const PARTY_BPM = 110;
const CREEP_WINDOW = 60;
const CREEP_MIN = 0.86;
const DOOR_OPEN_ANGLE = 1.42;

const LAMP_LOOKS: Partial<Record<UnlockId, { shade: Rgb; light: string }>> = {
  lamp_rose: { shade: [248, 152, 178], light: '#ff9ab8' },
  lamp_mint: { shade: [144, 238, 198], light: '#8ef2c8' },
};
const DEFAULT_LAMP: { shade: Rgb; light: string } = { shade: [255, 214, 140], light: '#ffc070' };

export const lampLook = (id: UnlockId | null): { shade: Rgb; light: string } =>
  (id && LAMP_LOOKS[id]) || DEFAULT_LAMP;

/** Eases view scale from 1 to 0.86 over the final 60 seconds of an active run. */
export function cameraCreep(run: Readonly<Run>, calm: boolean): number {
  if (calm || run.won !== null || run.elapsed <= 0) return 1;
  const left = RUN_SECONDS - run.elapsed;
  if (left >= CREEP_WINDOW) return 1;
  const t = Math.max(0, Math.min(1, (CREEP_WINDOW - left) / CREEP_WINDOW));
  const eased = t * t * (3 - 2 * t);
  return 1 - (1 - CREEP_MIN) * eased;
}

function makeCanvasTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Draws both unlockable bedroom posters onto reusable canvas textures. */
export function createPosterTextures() {
  const cat = makeCanvasTexture(256, 256, (g) => {
    g.fillStyle = '#f4ead5';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#d7e6ee';
    g.fillRect(14, 14, 228, 184);
    g.strokeStyle = '#2a3348';
    g.lineWidth = 4;
    g.strokeRect(14, 14, 228, 184);

    // Branch
    g.fillStyle = '#7e5538';
    g.fillRect(14, 52, 228, 16);
    g.fillStyle = '#5a8f5e';
    g.beginPath();
    g.ellipse(46, 46, 16, 8, -0.35, 0, Math.PI * 2);
    g.ellipse(212, 46, 15, 7, 0.35, 0, Math.PI * 2);
    g.fill();

    // Hanging orange tabby cat
    g.fillStyle = '#d98a3d';
    g.beginPath();
    g.roundRect(96, 82, 64, 72, 22);
    g.fill();
    g.fillStyle = '#f3e2c8';
    g.beginPath();
    g.ellipse(128, 128, 18, 22, 0, 0, Math.PI * 2);
    g.fill();

    // Dangling hind legs and tail
    g.fillStyle = '#d98a3d';
    g.beginPath();
    g.roundRect(102, 146, 18, 34, 8);
    g.roundRect(136, 146, 18, 34, 8);
    g.fill();
    g.strokeStyle = '#a85f22';
    g.lineWidth = 10;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(154, 146);
    g.quadraticCurveTo(188, 156, 178, 180);
    g.stroke();

    // Head and ears
    g.fillStyle = '#d98a3d';
    g.beginPath();
    g.arc(128, 86, 27, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(104, 72);
    g.lineTo(100, 48);
    g.lineTo(120, 64);
    g.moveTo(152, 72);
    g.lineTo(156, 48);
    g.lineTo(136, 64);
    g.fill();

    // Stripes
    g.fillStyle = '#a85f22';
    g.fillRect(119, 61, 5, 11);
    g.fillRect(126, 59, 5, 13);
    g.fillRect(133, 61, 5, 11);

    // Paws clinging to branch
    g.fillStyle = '#f3e2c8';
    g.beginPath();
    g.roundRect(88, 48, 20, 22, 8);
    g.roundRect(148, 48, 20, 22, 8);
    g.fill();
    g.strokeStyle = '#2a3348';
    g.lineWidth = 2.5;
    g.stroke();

    // Eyes and muzzle
    g.fillStyle = '#241c1c';
    g.beginPath();
    g.arc(118, 84, 4.5, 0, Math.PI * 2);
    g.arc(138, 84, 4.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(119.5, 82.5, 1.6, 0, Math.PI * 2);
    g.arc(139.5, 82.5, 1.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f3e2c8';
    g.beginPath();
    g.ellipse(128, 95, 11, 7, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#c86862';
    g.beginPath();
    g.arc(128, 92, 3, 0, Math.PI * 2);
    g.fill();

    // Caption
    g.fillStyle = '#22283a';
    g.font = '800 24px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('HANG IN THERE', 128, 228);
  });

  const space = makeCanvasTexture(256, 256, (g) => {
    g.fillStyle = '#141b36';
    g.fillRect(0, 0, 256, 256);
    const glow = g.createRadialGradient(132, 108, 12, 132, 108, 120);
    glow.addColorStop(0, '#2a3c6e');
    glow.addColorStop(1, '#141b36');
    g.fillStyle = glow;
    g.fillRect(0, 0, 256, 256);

    // Stars
    const stars = [
      [34, 34, 2.5], [88, 26, 2], [180, 32, 3], [220, 74, 2],
      [42, 146, 2.5], [76, 174, 2], [214, 150, 2.5], [164, 184, 2],
      [112, 48, 1.8], [202, 114, 1.8], [30, 96, 1.8], [148, 24, 2],
    ];
    g.fillStyle = '#f6ecd2';
    for (const [x, y, r] of stars) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }

    // Ringed planet
    g.fillStyle = '#e89d4c';
    g.beginPath();
    g.arc(62, 68, 22, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#f7d48b';
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(62, 68, 36, 9, -0.32, 0, Math.PI * 2);
    g.stroke();

    // Small teal planet
    g.fillStyle = '#58c4b8';
    g.beginPath();
    g.arc(204, 56, 14, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#3a8f8c';
    g.beginPath();
    g.arc(209, 53, 4, 0, Math.PI * 2);
    g.fill();

    // Rocket
    g.save();
    g.translate(136, 118);
    g.rotate(0.45);
    // Exhaust flame
    g.fillStyle = '#f07040';
    g.beginPath();
    g.moveTo(-12, 34);
    g.lineTo(0, 68);
    g.lineTo(12, 34);
    g.closePath();
    g.fill();
    g.fillStyle = '#ffd166';
    g.beginPath();
    g.moveTo(-7, 34);
    g.lineTo(0, 54);
    g.lineTo(7, 34);
    g.closePath();
    g.fill();
    // Fins
    g.fillStyle = '#e06444';
    g.beginPath();
    g.moveTo(-18, 14);
    g.lineTo(-34, 38);
    g.lineTo(-14, 34);
    g.moveTo(18, 14);
    g.lineTo(34, 38);
    g.lineTo(14, 34);
    g.fill();
    // Body
    g.fillStyle = '#f3ece0';
    g.beginPath();
    g.ellipse(0, 0, 20, 42, 0, 0, Math.PI * 2);
    g.fill();
    // Nose cone
    g.fillStyle = '#e06444';
    g.beginPath();
    g.moveTo(-15, -24);
    g.quadraticCurveTo(0, -56, 15, -24);
    g.closePath();
    g.fill();
    // Porthole
    g.fillStyle = '#6ed6d0';
    g.strokeStyle = '#25324e';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(0, -4, 9.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();

    // Caption
    g.fillStyle = '#f5ecd8';
    g.font = '800 26px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('MAYBE LATER', 128, 224);
  });

  return {
    cat,
    space,
    dispose() {
      cat.dispose();
      space.dispose();
    },
  };
}

/** Rain streaks outside the bedroom window and soft, infrequent double-flash lightning. */
export function createStorm() {
  const group = new THREE.Group();
  const w = WINDOW.x1 - WINDOW.x0;
  const h = WINDOW.z1 - WINDOW.z0;
  const cx = (WINDOW.x0 + WINDOW.x1) / 2;
  const cy = (WINDOW.z0 + WINDOW.z1) / 2;

  const rainTexture = makeCanvasTexture(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.lineCap = 'round';
    // Deterministic streaks wrapped across all edges so UV scrolling is seamless.
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0x100000000;
    };
    for (let i = 0; i < 72; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const len = 18 + rand() * 24;
      const alpha = 0.25 + rand() * 0.45;
      g.strokeStyle = `rgba(198, 222, 255, ${alpha.toFixed(2)})`;
      g.lineWidth = 1.2 + rand() * 1.1;
      for (const ox of [-256, 0, 256]) {
        for (const oy of [-256, 0, 256]) {
          g.beginPath();
          g.moveTo(x + ox, y + oy);
          g.lineTo(x + ox - len * 0.2, y + oy + len);
          g.stroke();
        }
      }
    }
  });
  rainTexture.wrapS = THREE.RepeatWrapping;
  rainTexture.wrapT = THREE.RepeatWrapping;
  rainTexture.repeat.set(2, 1);

  const rain = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.04, h - 0.04),
    new THREE.MeshBasicMaterial({ map: rainTexture, transparent: true, opacity: 0.72, depthWrite: false, toneMapped: false }),
  );
  rain.position.set(cx, cy, -0.06);

  const flashMat = new THREE.MeshBasicMaterial({
    color: '#d8e8ff',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
  });
  const flashPlane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), flashMat);
  flashPlane.position.set(cx, cy, -0.05);

  group.add(rain, flashPlane);
  group.visible = false;

  const nextDelay = () => 5 + Math.random() * 6;
  let untilFlash = nextDelay();
  let flashAge = -1;

  return {
    group,
    /** Updates rain and returns lightning strength (0 to 1) for brightening the moon light. */
    update(active: boolean, dt: number, calm: boolean): number {
      group.visible = active;
      if (!active) {
        flashAge = -1;
        flashMat.opacity = 0;
        return 0;
      }
      if (!calm) {
        rainTexture.offset.y = (rainTexture.offset.y + dt * 2.4) % 1;
        rainTexture.offset.x = (rainTexture.offset.x + dt * 0.48) % 1;
      }
      if (calm) {
        flashAge = -1;
        flashMat.opacity = 0;
        return 0;
      }
      if (flashAge < 0) {
        untilFlash -= dt;
        if (untilFlash <= 0) {
          flashAge = 0;
          untilFlash = nextDelay();
        }
      }
      let flash = 0;
      if (flashAge >= 0) {
        if (flashAge < 0.11) flash = Math.sin((flashAge / 0.11) * Math.PI) * 0.7;
        else if (flashAge >= 0.21 && flashAge < 0.36) flash = Math.sin(((flashAge - 0.21) / 0.15) * Math.PI);
        flashAge += dt;
        if (flashAge >= 0.36) flashAge = -1;
      }
      flashMat.opacity = flash * 0.52;
      return flash;
    },
    dispose() {
      rainTexture.dispose();
    },
  };
}

/** Soft light fan texture for under-door and party floor spills. */
function createSpillTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d')!;
  g.save();
  g.scale(1.4, 1);
  const grad = g.createRadialGradient(3, 64, 2, 26, 64, 62);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.42)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  g.restore();
  return new THREE.CanvasTexture(canvas);
}

/** Simple box-built visitor figures matching the style and scale of the student. */
function buildVisitors(paint: (rgb: Rgb) => THREE.MeshStandardMaterial) {
  const SKIN: Rgb = [206, 146, 108];
  const DARK: Rgb = [42, 44, 52];

  const part = (
    parent: THREE.Object3D,
    w: number, h: number, d: number,
    rgb: Rgb,
    x: number, y: number, z: number,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paint(rgb));
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // Neighbour: older, cardigan, holding a covered dish
  const neighbour = new THREE.Group();
  const CARDIGAN: Rgb = [126, 86, 118];
  const CARDIGAN_DARK: Rgb = [96, 62, 90];
  const SHIRT: Rgb = [236, 230, 218];
  const SILVER: Rgb = [204, 208, 214];
  const TROUSERS: Rgb = [64, 70, 86];
  // Legs and slippers
  for (const s of [-1, 1]) {
    part(neighbour, 0.13, 0.72, 0.14, TROUSERS, s * 0.085, 0.4, 0);
    part(neighbour, 0.14, 0.08, 0.21, [94, 70, 56], s * 0.085, 0.04, 0.03);
  }
  // Torso, shirt front, cardigan panels
  part(neighbour, 0.34, 0.54, 0.2, CARDIGAN, 0, 1.03, -0.01);
  part(neighbour, 0.12, 0.5, 0.04, SHIRT, 0, 1.04, 0.095);
  part(neighbour, 0.1, 0.52, 0.05, CARDIGAN_DARK, -0.11, 1.02, 0.095);
  part(neighbour, 0.1, 0.52, 0.05, CARDIGAN_DARK, 0.11, 1.02, 0.095);
  // Head, silver hair & bun, glasses
  part(neighbour, 0.09, 0.08, 0.09, SKIN, 0, 1.33, 0);
  part(neighbour, 0.22, 0.24, 0.22, SKIN, 0, 1.48, 0.01);
  part(neighbour, 0.24, 0.1, 0.24, SILVER, 0, 1.59, -0.01);
  part(neighbour, 0.12, 0.11, 0.11, SILVER, 0, 1.56, -0.14);
  for (const s of [-1, 1]) {
    part(neighbour, 0.055, 0.045, 0.02, DARK, s * 0.052, 1.49, 0.12);
    part(neighbour, 0.035, 0.028, 0.024, SHIRT, s * 0.052, 1.49, 0.122);
    // Arms angled forward holding dish
    part(neighbour, 0.1, 0.26, 0.1, CARDIGAN, s * 0.21, 1.13, 0.04).rotation.x = -0.35;
    part(neighbour, 0.09, 0.09, 0.24, CARDIGAN_DARK, s * 0.19, 1.01, 0.17);
    part(neighbour, 0.07, 0.07, 0.08, SKIN, s * 0.17, 1.01, 0.3);
  }
  // Casserole dish
  part(neighbour, 0.32, 0.1, 0.22, [218, 124, 74], 0, 1.03, 0.32);
  part(neighbour, 0.34, 0.035, 0.24, [238, 232, 220], 0, 1.09, 0.32);
  part(neighbour, 0.08, 0.03, 0.05, [180, 96, 54], 0, 1.12, 0.32);

  // Flatmate: hoodie, holding a charger & cable
  const flatmate = new THREE.Group();
  const HOOD: Rgb = [74, 134, 168];
  const HOOD_DARK: Rgb = [54, 102, 132];
  const JEANS: Rgb = [52, 68, 96];
  const HAIR: Rgb = [58, 44, 36];
  for (const s of [-1, 1]) {
    part(flatmate, 0.13, 0.74, 0.14, JEANS, s * 0.085, 0.41, 0);
    part(flatmate, 0.14, 0.08, 0.22, [232, 228, 220], s * 0.085, 0.04, 0.03);
  }
  // Hoodie body, hood collar, front pocket
  part(flatmate, 0.36, 0.56, 0.22, HOOD, 0, 1.05, 0);
  part(flatmate, 0.24, 0.12, 0.14, HOOD_DARK, 0, 1.32, -0.06);
  part(flatmate, 0.22, 0.12, 0.04, HOOD_DARK, 0, 0.92, 0.115);
  // Head & tousled hair
  part(flatmate, 0.09, 0.08, 0.09, SKIN, 0, 1.36, 0);
  part(flatmate, 0.22, 0.24, 0.22, SKIN, 0, 1.51, 0.01);
  part(flatmate, 0.25, 0.11, 0.25, HAIR, 0, 1.62, -0.01);
  part(flatmate, 0.16, 0.06, 0.1, HAIR, 0.03, 1.67, 0.06);
  for (const s of [-1, 1]) part(flatmate, 0.028, 0.028, 0.02, DARK, s * 0.048, 1.52, 0.12);
  // Left arm relaxed, right arm extended holding cable
  part(flatmate, 0.1, 0.42, 0.1, HOOD, -0.23, 1.07, 0);
  part(flatmate, 0.08, 0.09, 0.08, SKIN, -0.23, 0.83, 0);
  part(flatmate, 0.1, 0.24, 0.1, HOOD, 0.23, 1.15, 0.04).rotation.x = -0.45;
  part(flatmate, 0.09, 0.09, 0.24, HOOD_DARK, 0.21, 1.05, 0.18);
  part(flatmate, 0.08, 0.08, 0.08, SKIN, 0.2, 1.05, 0.31);
  // Charger brick and coiled dark cable
  part(flatmate, 0.11, 0.08, 0.09, [214, 168, 66], 0.2, 1.11, 0.33);
  part(flatmate, 0.035, 0.22, 0.035, DARK, 0.2, 0.94, 0.34);
  part(flatmate, 0.12, 0.035, 0.035, DARK, 0.2, 0.84, 0.34);
  part(flatmate, 0.035, 0.14, 0.035, DARK, 0.25, 0.9, 0.34);
  part(flatmate, 0.035, 0.14, 0.035, DARK, 0.15, 0.9, 0.34);

  neighbour.visible = false;
  flatmate.visible = false;
  return { neighbour, flatmate };
}

/** Knock shaking, swinging door, warm hallway & visitors, and party light leaks around the front door. */
export function createFrontDoorEffects(hinge: THREE.Group) {
  const group = new THREE.Group();
  const midY = (FRONT_DOOR.y0 + FRONT_DOOR.y1) / 2;
  const doorW = FRONT_DOOR.y1 - FRONT_DOOR.y0;
  const doorH = FRONT_DOOR.h;
  const hingeBaseX = hinge.position.x;

  const materials = new Map<string, THREE.MeshStandardMaterial>();
  const paint = (rgb: Rgb) => {
    const key = rgb.join();
    if (!materials.has(key)) {
      const color = new THREE.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
      materials.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
    }
    return materials.get(key)!;
  };

  // Warm hallway alcove behind the doorway, only shown while the door opens.
  const hallway = new THREE.Group();
  const hallBackMat = new THREE.MeshStandardMaterial({
    color: '#f4d398',
    emissive: '#f5be6b',
    emissiveIntensity: 0.72,
    roughness: 0.9,
  });
  const hallBack = new THREE.Mesh(new THREE.PlaneGeometry(doorW + 0.06, doorH + 0.04), hallBackMat);
  hallBack.rotation.y = Math.PI / 2;
  hallBack.position.set(-0.82, doorH / 2, midY);
  const hallFloor = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, doorW + 0.06), paint([162, 118, 82]));
  hallFloor.position.set(-0.42, -0.03, midY);
  hallFloor.receiveShadow = true;
  const sideGeo = new THREE.PlaneGeometry(0.7, doorH + 0.04);
  const hallSideMat = paint([214, 182, 142]);
  const sideFar = new THREE.Mesh(sideGeo, hallSideMat);
  sideFar.position.set(-0.48, doorH / 2, FRONT_DOOR.y0 - 0.01);
  const sideNear = new THREE.Mesh(sideGeo, hallSideMat);
  sideNear.rotation.y = Math.PI;
  sideNear.position.set(-0.48, doorH / 2, FRONT_DOOR.y1 + 0.01);
  const hallCeiling = new THREE.Mesh(new THREE.PlaneGeometry(0.7, doorW + 0.06), paint([238, 214, 174]));
  hallCeiling.rotation.x = Math.PI / 2;
  hallCeiling.position.set(-0.48, doorH + 0.01, midY);
  hallway.add(hallBack, hallFloor, sideFar, sideNear, hallCeiling);
  hallway.visible = false;

  const { neighbour, flatmate } = buildVisitors(paint);
  for (const figure of [neighbour, flatmate]) {
    figure.position.set(-0.24, 0, midY);
    figure.rotation.y = Math.PI / 2;
  }

  // Under-door and perimeter glow strips plus soft floor spill planes.
  const spillTexture = createSpillTexture();
  const warmStripMat = new THREE.MeshBasicMaterial({ color: '#ffd282', transparent: true, opacity: 0, toneMapped: false });
  const warmLeakStrip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.026, doorW - 0.02), warmStripMat);
  warmLeakStrip.position.set(0.024, 0.014, midY);
  warmLeakStrip.visible = false;

  const warmSpillMat = new THREE.MeshBasicMaterial({
    map: spillTexture,
    color: '#ffc66d',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const warmSpill = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.8), warmSpillMat);
  warmSpill.rotation.x = -Math.PI / 2;
  warmSpill.position.set(0.79, 0.032, midY);
  warmSpill.visible = false;

  const partyStripMat = new THREE.MeshBasicMaterial({ color: '#ff3d9a', transparent: true, opacity: 0, toneMapped: false });
  const partyFrame = new THREE.Group();
  const bottomCrack = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.026, doorW), partyStripMat);
  bottomCrack.position.set(0.026, 0.014, midY);
  const topCrack = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, doorW), partyStripMat);
  topCrack.position.set(0.026, doorH - 0.008, midY);
  const leftCrack = new THREE.Mesh(new THREE.BoxGeometry(0.032, doorH, 0.02), partyStripMat);
  leftCrack.position.set(0.026, doorH / 2, FRONT_DOOR.y0);
  const rightCrack = new THREE.Mesh(new THREE.BoxGeometry(0.032, doorH, 0.02), partyStripMat);
  rightCrack.position.set(0.026, doorH / 2, FRONT_DOOR.y1);
  partyFrame.add(bottomCrack, topCrack, leftCrack, rightCrack);
  partyFrame.visible = false;

  const partySpillMat = new THREE.MeshBasicMaterial({
    map: spillTexture,
    color: '#ff3d9a',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const partySpill = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 2.1), partySpillMat);
  partySpill.rotation.x = -Math.PI / 2;
  partySpill.position.set(0.94, 0.034, midY);
  partySpill.visible = false;

  // At most 2 extra non-shadow-casting lights for the whole scene.
  const hallLight = new THREE.PointLight('#ffc878', 0, 6.5, 1.7);
  hallLight.position.set(0.28, 0.18, midY);
  const partyLight = new THREE.PointLight('#ff3d9a', 0, 6, 1.7);
  partyLight.position.set(0.45, 0.42, midY);

  group.add(hallway, neighbour, flatmate, warmLeakStrip, warmSpill, partyFrame, partySpill, hallLight, partyLight);

  let doorAngle = 0;
  const partyColor = new THREE.Color();

  return {
    group,
    update(run: Readonly<Run>, bedroomVisible: boolean, time: number, dt: number, calm: boolean) {
      const targetAngle = run.visitor ? DOOR_OPEN_ANGLE : 0;
      doorAngle += (targetAngle - doorAngle) * Math.min(1, dt * 8);
      const openT = Math.min(1, doorAngle / DOOR_OPEN_ANGLE);

      // Bursts of three knocks while run.knock is set and door is closed.
      let knockHit = 0;
      let knockRattle = 0;
      if (run.knock && !run.visitor) {
        const cycle = time % 1.6;
        for (const start of [0, 0.22, 0.44]) {
          if (cycle >= start && cycle < start + 0.14) {
            const u = (cycle - start) / 0.14;
            knockHit = Math.sin(u * Math.PI);
            knockRattle = Math.sin(u * Math.PI * 3) * (1 - u);
          }
        }
      }

      hinge.rotation.y = doorAngle + (calm ? 0 : Math.abs(knockRattle) * 0.055);
      hinge.position.x = hingeBaseX + (calm ? 0 : knockHit * 0.022);

      // Hallway and visitor visibility
      hallway.visible = openT > 0.02;
      neighbour.visible = run.visitor === 'neighbour' && openT > 0.02;
      flatmate.visible = run.visitor === 'flatmate' && openT > 0.02;
      const bob = calm ? 0 : Math.sin(time * 2.2) * 0.015;
      neighbour.position.y = bob;
      flatmate.position.y = bob;

      // Warm knock / open hallway light
      if (openT > 0.04) {
        hallLight.position.set(0.36, 1.35, midY);
        hallLight.intensity = bedroomVisible ? openT * 11 : 0;
        warmSpill.visible = true;
        warmSpillMat.opacity = openT * 0.48;
        warmLeakStrip.visible = false;
      } else if (run.knock) {
        const pulse = calm ? 0.65 : 0.45 + 0.55 * Math.max(knockHit, 0.28 + 0.28 * Math.sin(time * 5));
        hallLight.position.set(0.24, 0.18, midY);
        hallLight.intensity = bedroomVisible ? pulse * 6.5 : 0;
        warmSpill.visible = true;
        warmSpillMat.opacity = pulse * 0.44;
        warmLeakStrip.visible = true;
        warmStripMat.opacity = 0.5 + pulse * 0.5;
      } else {
        hallLight.intensity = 0;
        warmSpill.visible = false;
        warmLeakStrip.visible = false;
      }

      // Party twist: magenta, amber, teal easing in time with a 110 bpm beat
      const party = run.twist === 'party';
      if (party) {
        const beat = time * (calm ? 0.45 : PARTY_BPM / 60);
        const idx = Math.floor(beat) % PARTY_COLORS.length;
        const nextIdx = (idx + 1) % PARTY_COLORS.length;
        const f = beat - Math.floor(beat);
        const ease = f * f * (3 - 2 * f);
        partyColor.lerpColors(PARTY_COLORS[idx], PARTY_COLORS[nextIdx], ease);
        const beatPulse = calm ? 0.85 : 0.72 + 0.28 * (0.5 - 0.5 * Math.cos(beat * Math.PI * 2));
        partyLight.color.copy(partyColor);
        partyLight.intensity = bedroomVisible ? 8.5 * beatPulse : 0;
        partyFrame.visible = openT < 0.25;
        partyStripMat.color.copy(partyColor);
        partyStripMat.opacity = Math.max(0, 1 - openT * 4) * (0.65 + 0.35 * beatPulse);
        partySpill.visible = true;
        partySpillMat.color.copy(partyColor);
        partySpillMat.opacity = 0.44 * beatPulse;
      } else {
        partyLight.intensity = 0;
        partyFrame.visible = false;
        partySpill.visible = false;
      }
    },
    dispose() {
      spillTexture.dispose();
    },
  };
}
