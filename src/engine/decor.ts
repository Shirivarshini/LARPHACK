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

/** Draws the default bedroom poster and both unlockable posters onto reusable canvas textures. */
export function createPosterTextures() {
  const defaultPoster = makeCanvasTexture(1024, 1024, (g) => {
    // Deep retro navy background matching the original poster
    g.fillStyle = '#0d1e33';
    g.fillRect(0, 0, 1024, 1024);

    // Hand-lettered retro display headline: exact spelling "Everything that can work, will work"
    const drawRetroLine = (text: string, y: number, fontSize: number, targetW: number, tilt: number) => {
      g.save();
      g.translate(512, y);
      g.rotate(tilt);
      g.font = `900 ${fontSize}px Impact, "Arial Black", "Trebuchet MS", system-ui, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const measured = g.measureText(text).width;
      const scaleX = measured > 0 ? Math.min(1.12, targetW / measured) : 1;
      g.scale(scaleX, 1);

      // Crisp stepped burnt-orange block shadow
      g.fillStyle = '#de682a';
      for (let step = 12; step >= 3; step -= 3) {
        g.fillText(text, step / scaleX, step);
      }

      // Warm cream lettering
      g.fillStyle = '#fff1d6';
      g.fillText(text, 0, 0);
      g.restore();
    };

    drawRetroLine('EVERYTHING', 142, 144, 885, -0.012);
    drawRetroLine('THAT CAN WORK,', 292, 114, 905, 0.008);
    drawRetroLine('WILL WORK', 456, 168, 895, -0.01);

    // Radiating warm retro burst lines behind the smiling appliances
    const cx = 512;
    const cy = 790;
    const rays: [number, number, number, string][] = [
      [-2.75, 290, 440, '#f6d28b'], [-2.42, 260, 415, '#e06a2b'], [-2.08, 250, 390, '#fff0cc'],
      [-1.75, 235, 360, '#f5b84c'], [-1.39, 235, 360, '#fff0cc'], [-1.06, 250, 390, '#e06a2b'],
      [-0.72, 260, 415, '#f6d28b'], [-0.39, 290, 440, '#fff0cc'], [0.05, 310, 445, '#e06a2b'],
      [3.09, 310, 445, '#f5b84c'],
    ];
    for (const [ang, r0, r1, color] of rays) {
      const spread = 0.022;
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(cx + Math.cos(ang - spread * 0.4) * r0, cy + Math.sin(ang - spread * 0.4) * r0);
      g.lineTo(cx + Math.cos(ang - spread) * r1, cy + Math.sin(ang - spread) * r1);
      g.lineTo(cx + Math.cos(ang + spread) * r1, cy + Math.sin(ang + spread) * r1);
      g.lineTo(cx + Math.cos(ang + spread * 0.4) * r0, cy + Math.sin(ang + spread * 0.4) * r0);
      g.closePath();
      g.fill();
    }

    // Ground glow ribbon beneath the trio
    const baseGlow = g.createRadialGradient(512, 905, 30, 512, 905, 420);
    baseGlow.addColorStop(0, 'rgba(255, 224, 146, 0.95)');
    baseGlow.addColorStop(0.65, 'rgba(245, 190, 92, 0.72)');
    baseGlow.addColorStop(1, 'rgba(245, 190, 92, 0)');
    g.fillStyle = baseGlow;
    g.beginPath();
    g.ellipse(512, 912, 410, 56, 0, 0, Math.PI * 2);
    g.fill();

    const drawSmile = (x: number, y: number, eyeGap: number, scale: number) => {
      g.strokeStyle = '#0d1e33';
      g.fillStyle = '#0d1e33';
      g.lineCap = 'round';
      // Happy arched eyes
      g.lineWidth = 7 * scale;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.arc(x + s * eyeGap, y - 6 * scale, 10 * scale, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
      }
      // Rosy cheeks
      g.fillStyle = '#eb7c4e';
      g.beginPath();
      g.ellipse(x - eyeGap * 1.45, y + 6 * scale, 10 * scale, 6 * scale, 0, 0, Math.PI * 2);
      g.ellipse(x + eyeGap * 1.45, y + 6 * scale, 10 * scale, 6 * scale, 0, 0, Math.PI * 2);
      g.fill();
      // Cheerful grin
      g.strokeStyle = '#0d1e33';
      g.lineWidth = 7 * scale;
      g.beginPath();
      g.arc(x, y + 4 * scale, 16 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();
    };

    const drawSparkle = (x: number, y: number, r: number, color: string) => {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(x, y - r);
      g.quadraticCurveTo(x, y, x + r, y);
      g.quadraticCurveTo(x, y, x, y + r);
      g.quadraticCurveTo(x, y, x - r, y);
      g.quadraticCurveTo(x, y, x, y - r);
      g.closePath();
      g.fill();
    };

    // 1. Smiling working laptop (left)
    g.save();
    g.translate(226, 796);
    g.rotate(-0.04);
    // Screen outer lid
    g.fillStyle = '#f4ead5';
    g.strokeStyle = '#0d1e33';
    g.lineWidth = 10;
    g.beginPath();
    g.roundRect(-118, -112, 236, 158, 18);
    g.fill();
    g.stroke();
    // Glowing teal working screen
    g.fillStyle = '#5fd1c2';
    g.beginPath();
    g.roundRect(-100, -94, 200, 122, 10);
    g.fill();
    // Working progress lines at top of screen
    g.fillStyle = '#fff5dc';
    g.beginPath();
    g.roundRect(-84, -78, 76, 12, 6);
    g.roundRect(4, -78, 48, 12, 6);
    g.fill();
    g.fillStyle = '#ffd166';
    g.beginPath();
    g.arc(74, -72, 10, 0, Math.PI * 2);
    g.fill();
    drawSmile(0, -18, 34, 1.05);
    // Slanted keyboard base
    g.fillStyle = '#e8dec8';
    g.beginPath();
    g.moveTo(-124, 46);
    g.lineTo(124, 46);
    g.lineTo(148, 92);
    g.lineTo(-148, 92);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#24344d';
    g.beginPath();
    g.roundRect(-102, 58, 204, 18, 6);
    g.fill();
    // Green working power LED
    g.fillStyle = '#6eff96';
    g.beginPath();
    g.arc(118, 68, 7, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 2. Smiling working desk lamp (center)
    g.save();
    g.translate(512, 768);
    // Warm working light cone & halo
    const cone = g.createLinearGradient(0, -34, 0, 148);
    cone.addColorStop(0, 'rgba(255, 222, 118, 0.85)');
    cone.addColorStop(1, 'rgba(255, 222, 118, 0)');
    g.fillStyle = cone;
    g.beginPath();
    g.moveTo(-70, -28);
    g.lineTo(70, -28);
    g.lineTo(138, 146);
    g.lineTo(-138, 146);
    g.closePath();
    g.fill();
    // Glowing bulb underneath shade
    g.fillStyle = '#fff5cc';
    g.beginPath();
    g.arc(0, -18, 28, 0, Math.PI * 2);
    g.fill();
    // Lamp neck and base
    g.strokeStyle = '#0d1e33';
    g.lineWidth = 28;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, -18);
    g.lineTo(0, 106);
    g.stroke();
    g.strokeStyle = '#f4ead5';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(0, -18);
    g.lineTo(0, 106);
    g.stroke();
    // Dome base
    g.fillStyle = '#de682a';
    g.strokeStyle = '#0d1e33';
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(-76, 126);
    g.quadraticCurveTo(0, 80, 76, 126);
    g.closePath();
    g.fill();
    g.stroke();
    // Chunky amber lamp shade
    g.fillStyle = '#f5a638';
    g.beginPath();
    g.moveTo(-98, -24);
    g.quadraticCurveTo(-84, -148, 0, -148);
    g.quadraticCurveTo(84, -148, 98, -24);
    g.closePath();
    g.fill();
    g.stroke();
    // Shade highlight
    g.fillStyle = '#ffd46b';
    g.beginPath();
    g.ellipse(-36, -98, 24, 14, -0.5, 0, Math.PI * 2);
    g.fill();
    drawSmile(0, -76, 30, 1.0);
    g.restore();

    // 3. Smiling working toaster with popping toast (right)
    g.save();
    g.translate(796, 804);
    g.rotate(0.04);
    // Golden toast slices popping happily out the top
    for (const ox of [-26, 26]) {
      g.fillStyle = '#d97a2b';
      g.strokeStyle = '#0d1e33';
      g.lineWidth = 9;
      g.beginPath();
      g.roundRect(ox - 54, -138, 108, 92, [28, 28, 8, 8]);
      g.fill();
      g.stroke();
      g.fillStyle = '#f9d584';
      g.beginPath();
      g.roundRect(ox - 42, -124, 84, 68, [20, 20, 6, 6]);
      g.fill();
    }
    // Toaster feet
    g.fillStyle = '#24344d';
    g.beginPath();
    g.roundRect(-84, 70, 34, 22, 8);
    g.roundRect(50, 70, 34, 22, 8);
    g.fill();
    // Side lever
    g.fillStyle = '#de682a';
    g.strokeStyle = '#0d1e33';
    g.lineWidth = 8;
    g.beginPath();
    g.roundRect(96, -12, 34, 22, 10);
    g.fill();
    g.stroke();
    // Rounded retro toaster body
    g.fillStyle = '#f4ead5';
    g.strokeStyle = '#0d1e33';
    g.lineWidth = 10;
    g.beginPath();
    g.roundRect(-106, -68, 212, 146, [44, 44, 22, 22]);
    g.fill();
    g.stroke();
    // Retro orange accent stripe
    g.fillStyle = '#de682a';
    g.fillRect(-100, 42, 200, 16);
    // Glossy highlight
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(-82, -48, 22, 56, 11);
    g.fill();
    drawSmile(0, -6, 32, 1.0);
    g.restore();

    // Cheerful working sparkles around the appliances
    drawSparkle(102, 650, 22, '#fff1d6');
    drawSparkle(370, 636, 18, '#ffd166');
    drawSparkle(656, 636, 18, '#ffd166');
    drawSparkle(918, 654, 22, '#fff1d6');
    drawSparkle(512, 578, 20, '#ffd166');
  });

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
    default: defaultPoster,
    cat,
    space,
    dispose() {
      defaultPoster.dispose();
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

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

interface WedgeSpec {
  lenX: number;
  widthZ: number;
  startHalfW: number;
  endHalfNeg: number;
  endHalfPos: number;
  gapLineBoost: number;
  firstHalfScale: number;
  falloffPower: number;
}

/** Trapezoidal light wedge starting strictly at the doorway/gap width and widening smoothly into the room. */
function createWedgeTexture(spec: WedgeSpec) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext('2d')!;
  const img = g.createImageData(size, size);
  const data = img.data;

  for (let py = 0; py < size; py++) {
    // v = 0 is -Z (hinge side), v = 1 is +Z (latch/bed side), centered at 0.5
    const zOffset = ((py + 0.5) / size - 0.5) * spec.widthZ;
    for (let px = 0; px < size; px++) {
      const u = (px + 0.5) / size; // 0 at door gap, 1 at far tip
      const dist = u * spec.lenX;
      const limitNeg = spec.startHalfW + (spec.endHalfNeg - spec.startHalfW) * u;
      const limitPos = spec.startHalfW + (spec.endHalfPos - spec.startHalfW) * u;
      const limit = zOffset < 0 ? limitNeg : limitPos;
      const edgeSoft = 0.025 + u * 0.22;
      const lateral = 1 - smoothstep(limit - edgeSoft, limit, Math.abs(zOffset));

      // Brightest right at the gap, lowered over the first half tile so the mat never glows as a bright rectangle.
      const gapGlow = spec.gapLineBoost * Math.exp(-dist / 0.045);
      const firstHalfFactor = spec.firstHalfScale + (1 - spec.firstHalfScale) * smoothstep(0.08, 0.58, dist);
      const body = Math.pow(1 - u, spec.falloffPower) * firstHalfFactor;
      const alpha = clamp01((gapGlow + body * 0.62) * lateral);

      const idx = (py * size + px) * 4;
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
      data[idx + 3] = Math.round(alpha * 255);
    }
  }
  g.putImageData(img, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

/** Simple box-built visitor figures matching the style and scale of the student, plus a shared dark silhouette. */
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

  // Single neutral dark silhouette shown for both visitors while darkLeft > 0
  const silhouette = new THREE.Group();
  const SHADOW_MAT = new THREE.MeshStandardMaterial({ color: '#111420', roughness: 1, metalness: 0 });
  const shadowPart = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), SHADOW_MAT);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    silhouette.add(mesh);
    return mesh;
  };
  for (const s of [-1, 1]) {
    shadowPart(0.13, 0.73, 0.14, s * 0.085, 0.405, 0);
    shadowPart(0.14, 0.08, 0.21, s * 0.085, 0.04, 0.03);
    shadowPart(0.1, 0.44, 0.1, s * 0.225, 1.05, 0);
  }
  shadowPart(0.35, 0.55, 0.21, 0, 1.04, 0);
  shadowPart(0.09, 0.08, 0.09, 0, 1.345, 0);
  shadowPart(0.22, 0.24, 0.22, 0, 1.495, 0.005);
  shadowPart(0.24, 0.09, 0.24, 0, 1.605, -0.005);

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
  // Casserole dish (hidden when slapped)
  const neighbourDish = new THREE.Group();
  part(neighbourDish, 0.32, 0.1, 0.22, [218, 124, 74], 0, 1.03, 0.32);
  part(neighbourDish, 0.34, 0.035, 0.24, [238, 232, 220], 0, 1.09, 0.32);
  part(neighbourDish, 0.08, 0.03, 0.05, [180, 96, 54], 0, 1.12, 0.32);
  neighbour.add(neighbourDish);

  // Dropped dish on the floor by the door when the neighbour is slapped
  const droppedDish = new THREE.Group();
  const spilledPot = new THREE.Group();
  part(spilledPot, 0.32, 0.1, 0.22, [218, 124, 74], 0, 0, 0);
  spilledPot.position.set(0.24, 0.08, 0.16);
  spilledPot.rotation.set(0.18, 0.45, 2.55);
  const spilledLid = new THREE.Group();
  part(spilledLid, 0.34, 0.035, 0.24, [238, 232, 220], 0, 0, 0);
  part(spilledLid, 0.08, 0.03, 0.05, [180, 96, 54], 0, 0.03, 0);
  spilledLid.position.set(0.34, 0.05, -0.15);
  spilledLid.rotation.set(0.12, -0.65, 0.16);
  part(droppedDish, 0.28, 0.014, 0.24, [212, 154, 74], 0.2, 0.036, 0.08);
  part(droppedDish, 0.18, 0.014, 0.16, [188, 104, 54], 0.12, 0.037, 0.18);
  droppedDish.add(spilledPot, spilledLid);
  droppedDish.visible = false;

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
  // Charger brick and coiled dark cable (hidden when slapped)
  const flatmateCharger = new THREE.Group();
  part(flatmateCharger, 0.11, 0.08, 0.09, [214, 168, 66], 0.2, 1.11, 0.33);
  part(flatmateCharger, 0.035, 0.22, 0.035, DARK, 0.2, 0.94, 0.34);
  part(flatmateCharger, 0.12, 0.035, 0.035, DARK, 0.2, 0.84, 0.34);
  part(flatmateCharger, 0.035, 0.14, 0.035, DARK, 0.25, 0.9, 0.34);
  part(flatmateCharger, 0.035, 0.14, 0.035, DARK, 0.15, 0.9, 0.34);
  flatmate.add(flatmateCharger);

  silhouette.visible = false;
  neighbour.visible = false;
  flatmate.visible = false;
  return { silhouette, neighbour, neighbourDish, droppedDish, flatmate, flatmateCharger };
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

  // Hallway alcove behind the doorway: dim while darkLeft > 0, bright warm once the light comes on.
  const hallway = new THREE.Group();
  const hallBackMat = new THREE.MeshStandardMaterial({
    color: '#f4d398',
    emissive: '#f5be6b',
    emissiveIntensity: 0.82,
    roughness: 0.9,
  });
  const hallSideMat = new THREE.MeshStandardMaterial({
    color: '#e2be8c',
    emissive: '#f2bc6e',
    emissiveIntensity: 0.24,
    roughness: 0.85,
  });
  const hallCeilingMat = new THREE.MeshStandardMaterial({
    color: '#eed4a8',
    emissive: '#f2bc6e',
    emissiveIntensity: 0.2,
    roughness: 0.85,
  });
  const hallFloorMat = new THREE.MeshStandardMaterial({
    color: '#b4865a',
    roughness: 0.85,
  });
  const hallBack = new THREE.Mesh(new THREE.PlaneGeometry(doorW + 0.06, doorH + 0.04), hallBackMat);
  hallBack.rotation.y = Math.PI / 2;
  hallBack.position.set(-0.82, doorH / 2, midY);
  const hallFloor = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, doorW + 0.06), hallFloorMat);
  hallFloor.position.set(-0.42, -0.03, midY);
  hallFloor.receiveShadow = true;
  const sideGeo = new THREE.PlaneGeometry(0.7, doorH + 0.04);
  const sideFar = new THREE.Mesh(sideGeo, hallSideMat);
  sideFar.position.set(-0.48, doorH / 2, FRONT_DOOR.y0 - 0.01);
  const sideNear = new THREE.Mesh(sideGeo, hallSideMat);
  sideNear.rotation.y = Math.PI;
  sideNear.position.set(-0.48, doorH / 2, FRONT_DOOR.y1 + 0.01);
  const hallCeiling = new THREE.Mesh(new THREE.PlaneGeometry(0.7, doorW + 0.06), hallCeilingMat);
  hallCeiling.rotation.x = Math.PI / 2;
  hallCeiling.position.set(-0.48, doorH + 0.01, midY);
  hallway.add(hallBack, hallFloor, sideFar, sideNear, hallCeiling);
  hallway.visible = false;

  const { silhouette, neighbour, neighbourDish, droppedDish, flatmate, flatmateCharger } = buildVisitors(paint);
  for (const figure of [silhouette, neighbour, flatmate]) {
    figure.position.set(-0.24, 0, midY);
    figure.rotation.order = 'YXZ';
    figure.rotation.y = Math.PI / 2;
  }
  droppedDish.position.set(0, 0, midY);

  // Wedge textures: shut-door gap (~1.3 tiles) and open doorway (~1.85 tiles), never wider than doorW at the door.
  const shutLen = 1.32;
  const shutWidthZ = 1.65;
  const shutWedgeTexture = createWedgeTexture({
    lenX: shutLen,
    widthZ: shutWidthZ,
    startHalfW: doorW / 2,
    endHalfNeg: 0.74,
    endHalfPos: 0.74,
    gapLineBoost: 0.92,
    firstHalfScale: 0.48,
    falloffPower: 1.55,
  });

  const openLen = 1.85;
  const openWidthZ = 1.95;
  const openWedgeTexture = createWedgeTexture({
    lenX: openLen,
    widthZ: openWidthZ,
    startHalfW: doorW / 2,
    endHalfNeg: 0.62,
    endHalfPos: 0.88,
    gapLineBoost: 0.16,
    firstHalfScale: 0.62,
    falloffPower: 1.35,
  });

  // Thin bright line inside the gap under the shut door.
  const warmStripMat = new THREE.MeshBasicMaterial({ color: '#ffe19e', transparent: true, opacity: 0, toneMapped: false });
  const warmLeakStrip = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.02, doorW - 0.01), warmStripMat);
  warmLeakStrip.position.set(0.016, 0.011, midY);
  warmLeakStrip.visible = false;

  const warmShutMat = new THREE.MeshBasicMaterial({
    map: shutWedgeTexture,
    color: '#ffd07d',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
  });
  const warmShutSpill = new THREE.Mesh(new THREE.PlaneGeometry(shutLen, shutWidthZ), warmShutMat);
  warmShutSpill.rotation.x = -Math.PI / 2;
  warmShutSpill.position.set(0.02 + shutLen / 2, 0.0315, midY);
  warmShutSpill.visible = false;

  const warmOpenMat = new THREE.MeshBasicMaterial({
    map: openWedgeTexture,
    color: '#ffd285',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
  });
  const warmOpenSpill = new THREE.Mesh(new THREE.PlaneGeometry(openLen, openWidthZ), warmOpenMat);
  warmOpenSpill.rotation.x = -Math.PI / 2;
  warmOpenSpill.position.set(openLen / 2, 0.0315, midY);
  warmOpenSpill.visible = false;

  const partyStripMat = new THREE.MeshBasicMaterial({ color: '#ff3d9a', transparent: true, opacity: 0, toneMapped: false });
  const partyFrame = new THREE.Group();
  const bottomCrack = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.02, doorW - 0.01), partyStripMat);
  bottomCrack.position.set(0.016, 0.011, midY);
  const topCrack = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, doorW), partyStripMat);
  topCrack.position.set(0.022, doorH - 0.008, midY);
  const leftCrack = new THREE.Mesh(new THREE.BoxGeometry(0.024, doorH, 0.018), partyStripMat);
  leftCrack.position.set(0.022, doorH / 2, FRONT_DOOR.y0);
  const rightCrack = new THREE.Mesh(new THREE.BoxGeometry(0.024, doorH, 0.018), partyStripMat);
  rightCrack.position.set(0.022, doorH / 2, FRONT_DOOR.y1);
  partyFrame.add(bottomCrack, topCrack, leftCrack, rightCrack);
  partyFrame.visible = false;

  const partyShutMat = new THREE.MeshBasicMaterial({
    map: shutWedgeTexture,
    color: '#ff3d9a',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
  });
  const partyShutSpill = new THREE.Mesh(new THREE.PlaneGeometry(shutLen, shutWidthZ), partyShutMat);
  partyShutSpill.rotation.x = -Math.PI / 2;
  partyShutSpill.position.set(0.02 + shutLen / 2, 0.0325, midY);
  partyShutSpill.visible = false;

  const partyOpenMat = new THREE.MeshBasicMaterial({
    map: openWedgeTexture,
    color: '#ff3d9a',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
  });
  const partyOpenSpill = new THREE.Mesh(new THREE.PlaneGeometry(openLen, openWidthZ), partyOpenMat);
  partyOpenSpill.rotation.x = -Math.PI / 2;
  partyOpenSpill.position.set(openLen / 2, 0.0325, midY);
  partyOpenSpill.visible = false;

  // At most 2 extra non-shadow-casting lights for the whole scene, placed outside in the hallway (x < 0).
  const hallLight = new THREE.PointLight('#ffc878', 0, 3.6, 2);
  hallLight.position.set(-0.58, 1.4, midY);
  const partyLight = new THREE.PointLight('#ff3d9a', 0, 2.8, 2);
  partyLight.position.set(-0.62, 0.65, midY);

  group.add(
    hallway, silhouette, neighbour, flatmate, droppedDish,
    warmLeakStrip, warmShutSpill, warmOpenSpill,
    partyFrame, partyShutSpill, partyOpenSpill,
    hallLight, partyLight,
  );

  let doorAngle = 0;
  let hallLit = 1;
  let slapAge = -1;
  const partyColor = new THREE.Color();
  const dimBack = new THREE.Color('#202434');
  const litBack = new THREE.Color('#f6daa2');
  const dimSide = new THREE.Color('#2c3040');
  const litSide = new THREE.Color('#e2be8c');
  const dimCeiling = new THREE.Color('#303444');
  const litCeiling = new THREE.Color('#eed4a8');
  const dimFloor = new THREE.Color('#2c2830');
  const litFloor = new THREE.Color('#b4865a');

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

      // Dark silhouette while visitor is present and darkLeft > 0; real figure once darkLeft reaches 0.
      const isDark = Boolean(run.visitor && run.darkLeft > 0);
      if (run.visitor) {
        const targetLit = isDark ? 0 : 1;
        hallLit = isDark ? 0 : Math.min(1, hallLit + dt * 10);
        if (calm) hallLit = targetLit;
      }

      hallway.visible = openT > 0.02;
      if (hallway.visible) {
        hallBackMat.color.lerpColors(dimBack, litBack, hallLit);
        hallBackMat.emissiveIntensity = 0.04 + hallLit * 0.82;
        hallSideMat.color.lerpColors(dimSide, litSide, hallLit);
        hallSideMat.emissiveIntensity = hallLit * 0.26;
        hallCeilingMat.color.lerpColors(dimCeiling, litCeiling, hallLit);
        hallCeilingMat.emissiveIntensity = hallLit * 0.22;
        hallFloorMat.color.lerpColors(dimFloor, litFloor, hallLit);
      }

      // Slap recoil timer: starts once when slapped, resets when visitor leaves.
      if (run.visitor && run.slapped && !isDark) {
        slapAge = slapAge < 0 ? 0 : slapAge + dt;
      } else {
        slapAge = -1;
      }

      const showVisitor = Boolean(run.visitor) && openT > 0.02;
      silhouette.visible = showVisitor && isDark;
      neighbour.visible = showVisitor && !isDark && run.visitor === 'neighbour';
      flatmate.visible = showVisitor && !isDark && run.visitor === 'flatmate';
      neighbourDish.visible = !run.slapped;
      flatmateCharger.visible = !run.slapped;
      droppedDish.visible = neighbour.visible && run.slapped;

      const bob = calm ? 0 : Math.sin(time * 2.2) * 0.015;
      silhouette.position.set(-0.24, bob, midY);
      silhouette.rotation.set(0, Math.PI / 2, 0);

      for (const figure of [neighbour, flatmate]) {
        if (figure.visible && run.slapped) {
          if (calm) {
            figure.position.set(-0.3, 0, midY);
            figure.rotation.set(-0.22, Math.PI / 2, 0);
          } else {
            const t = Math.max(0, slapAge);
            const recoil = 1 - Math.exp(-t * 16);
            const wobble = t < 0.9 ? Math.sin((t / 0.9) * Math.PI * 2) * Math.exp(-t * 2.6) : 0;
            figure.position.set(-0.24 - 0.08 * recoil, 0, midY);
            figure.rotation.set(-0.18 * recoil - 0.34 * wobble, Math.PI / 2, wobble * 0.14);
          }
        } else {
          figure.position.set(-0.24, bob, midY);
          figure.rotation.set(0, Math.PI / 2, 0);
        }
      }

      if (droppedDish.visible) {
        if (calm || slapAge >= 0.22) {
          droppedDish.position.y = 0;
        } else {
          const dropT = clamp01(slapAge / 0.22);
          droppedDish.position.y = (1 - dropT * dropT) * 0.72;
        }
      }

      // Warm knock / open hallway light (from hallway behind the door)
      if (openT > 0.04) {
        hallLight.position.set(-0.56, 1.42, midY);
        hallLight.distance = 3.5;
        const litBoost = 0.1 + 0.9 * hallLit;
        hallLight.intensity = bedroomVisible ? openT * 4.2 * litBoost : 0;
        warmOpenSpill.visible = true;
        warmOpenMat.opacity = openT * (0.06 + 0.42 * hallLit);
        warmShutSpill.visible = false;
        warmLeakStrip.visible = false;
      } else if (run.knock) {
        const pulse = calm ? 0.72 : 0.5 + 0.5 * Math.max(knockHit, 0.28 + 0.28 * Math.sin(time * 5));
        hallLight.position.set(-0.62, 0.32, midY);
        hallLight.distance = 2.3;
        hallLight.intensity = bedroomVisible ? pulse * 1.5 : 0;
        warmShutSpill.visible = true;
        warmShutMat.opacity = pulse * 0.56;
        warmOpenSpill.visible = false;
        warmLeakStrip.visible = true;
        warmStripMat.opacity = 0.55 + pulse * 0.45;
      } else {
        hallLight.intensity = 0;
        warmShutSpill.visible = false;
        warmOpenSpill.visible = false;
        warmLeakStrip.visible = false;
      }

      // Party twist: magenta, amber, teal from the hallway gap / doorway, never a pool on the mat
      const party = run.twist === 'party';
      if (party) {
        const beat = time * (calm ? 0.45 : PARTY_BPM / 60);
        const idx = Math.floor(beat) % PARTY_COLORS.length;
        const nextIdx = (idx + 1) % PARTY_COLORS.length;
        const f = beat - Math.floor(beat);
        const ease = f * f * (3 - 2 * f);
        partyColor.lerpColors(PARTY_COLORS[idx], PARTY_COLORS[nextIdx], ease);
        const beatPulse = calm ? 0.85 : 0.72 + 0.28 * (0.5 - 0.5 * Math.cos(beat * Math.PI * 2));
        const openParty = openT > 0.04;
        partyLight.position.set(-0.62, openParty ? 1.15 : 0.58, midY);
        partyLight.distance = openParty ? 3.1 : 2.5;
        partyLight.color.copy(partyColor);
        partyLight.intensity = bedroomVisible ? (openParty ? 3.0 : 1.8) * beatPulse : 0;
        partyFrame.visible = openT < 0.25;
        partyStripMat.color.copy(partyColor);
        partyStripMat.opacity = Math.max(0, 1 - openT * 4) * (0.68 + 0.32 * beatPulse);
        partyShutSpill.visible = !openParty;
        partyShutMat.color.copy(partyColor);
        partyShutMat.opacity = 0.48 * beatPulse;
        partyOpenSpill.visible = openParty;
        partyOpenMat.color.copy(partyColor);
        partyOpenMat.opacity = openT * 0.42 * beatPulse;
      } else {
        partyLight.intensity = 0;
        partyFrame.visible = false;
        partyShutSpill.visible = false;
        partyOpenSpill.visible = false;
      }
    },
    dispose() {
      shutWedgeTexture.dispose();
      openWedgeTexture.dispose();
    },
  };
}

/** Enamel sign for the laundry rubbish chute: cream letters on red with border and downward arrow. */
export function createChuteSignTexture() {
  return makeCanvasTexture(512, 148, (g) => {
    g.fillStyle = '#b4322b';
    g.fillRect(0, 0, 512, 148);

    // Cream enamel border
    g.strokeStyle = '#f8eed8';
    g.lineWidth = 7;
    g.beginPath();
    g.roundRect(10, 10, 492, 128, 12);
    g.stroke();

    // Subtle corner rivets
    g.fillStyle = '#f8eed8';
    for (const [rx, ry] of [[24, 24], [488, 24], [24, 124], [488, 124]]) {
      g.beginPath();
      g.arc(rx, ry, 4, 0, Math.PI * 2);
      g.fill();
    }

    // Bold cream CHUTE lettering
    g.save();
    g.translate(212, 77);
    g.font = '900 80px "Arial Black", Impact, "Trebuchet MS", system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const text = 'CHUTE';
    const measured = g.measureText(text).width;
    const scaleX = measured > 0 ? Math.min(1, 320 / measured) : 1;
    g.scale(scaleX, 1);
    g.fillStyle = '#fff5df';
    g.fillText(text, 0, 0);
    g.restore();

    // Small downward arrow on the right
    g.fillStyle = '#fff5df';
    g.beginPath();
    g.moveTo(418, 42);
    g.lineTo(442, 42);
    g.lineTo(442, 76);
    g.lineTo(460, 76);
    g.lineTo(430, 112);
    g.lineTo(400, 76);
    g.lineTo(418, 76);
    g.closePath();
    g.fill();
  });
}
