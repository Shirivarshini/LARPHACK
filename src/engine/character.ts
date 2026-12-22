// The student: a jointed body, and how it moves and feels.
import * as THREE from 'three';
import type { UnlockId } from '../types/game';
import type { Player } from './movement';
import { createBag } from './props';
import { STARTLE_SECONDS } from './slapstick';
import type { Rgb } from './room';
import { RUN_SECONDS, TIRED_AT } from './rules';
import type { Run } from './rules';

const SKIN: Rgb = [206, 146, 108];
const HAIR: Rgb = [38, 28, 28];
const HOODIE: Rgb = [226, 120, 58];
const HOODIE_DARK: Rgb = [190, 94, 42];
const HOODIE_LOOKS: Partial<Record<UnlockId, [Rgb, Rgb]>> = {
  hoodie_teal: [[56, 158, 148], [38, 120, 114]],
  hoodie_gold: [[236, 184, 62], [194, 142, 38]],
};
const JEANS: Rgb = [48, 64, 98];
const SHOE: Rgb = [232, 228, 220];
const WHITE: Rgb = [246, 244, 240];

const HIP = 0.8; // height of the hip joint
const THIGH = 0.37;
const ARM = 0.25; // shoulder to elbow

/** Where he lies when asleep, head to the left: his feet, in room coordinates. */
const ASLEEP = { x: 2.55, y: 0.79, z: 4.8 };

/** Joint angles in radians. Negative swings a limb forward. */
const REST = {
  lean: 0, twist: 0, nod: 0, tilt: 0, bob: 0,
  armL: 0, armR: 0, outL: 0.1, outR: 0.1, elbowL: -0.18, elbowR: -0.18,
  legL: 0, legR: 0, kneeL: 0, kneeR: 0,
  lids: 0, brows: 0, // 0 is open and calm, 1 is shut and worried
};
type Pose = typeof REST;

export type Mood = 'fine' | 'hungry' | 'tired' | 'stressed' | 'winded';

export function moodOf(run: Readonly<Run>): Mood {
  if (run.winded) return 'winded';
  const lastMinute = RUN_SECONDS - run.elapsed < 40;
  if (run.disaster || run.warning || run.raging || lastMinute) return 'stressed';
  if (run.energy < TIRED_AT) return 'tired';
  return run.hunger < 25 ? 'hungry' : 'fine';
}

function walkPose(running: boolean, tired: boolean, stride: number): Partial<Pose> {
  const swing = Math.sin(stride);
  const reach = running ? 0.95 : tired ? 0.36 : 0.52;
  const lift = running ? 1.35 : 0.65;
  const elbow = running ? -1.5 : -0.3;
  return {
    lean: running ? 0.24 : tired ? 0.3 : 0.05,
    nod: tired ? 0.4 : running ? -0.12 : 0,
    twist: swing * (running ? 0.16 : 0.07),
    bob: Math.abs(Math.cos(stride)) * (running ? 0.06 : 0.025),
    legL: -swing * reach, legR: swing * reach,
    // The knee folds while its leg swings forward.
    kneeL: 0.08 + Math.max(0, Math.cos(stride)) * lift,
    kneeR: 0.08 + Math.max(0, -Math.cos(stride)) * lift,
    armL: swing * reach * 0.9, armR: -swing * reach * 0.9,
    elbowL: elbow, elbowR: elbow,
    lids: tired ? 0.55 : 0, brows: running ? 0.5 : 0,
  };
}

function standPose(mood: Mood, time: number): Partial<Pose> {
  const breath = Math.sin(time * 1.8);
  switch (mood) {
    case 'winded': {
      const pant = Math.sin(time * 9); // bent over, hands on knees
      return {
        lean: 0.85 + pant * 0.05, nod: -0.25 + pant * 0.05, armL: -0.95, armR: -0.95, elbowL: -0.15, elbowR: -0.15,
        legL: -0.25, legR: -0.25, kneeL: 0.45, kneeR: 0.45, brows: 1,
      };
    }
    case 'stressed': {
      const shake = Math.sin(time * 13) * 0.05; // both hands in his hair
      return {
        lean: 0.12, nod: 0.18 + Math.sin(time * 5) * 0.04, tilt: shake, armL: -2.2, armR: -2.2, outL: -0.3, outR: -0.3,
        elbowL: -2.15, elbowR: -2.15, bob: Math.abs(Math.sin(time * 7)) * 0.012, brows: 1,
      };
    }
    case 'tired': {
      const yawning = time % 6 < 1.8; // a hand to the mouth now and then
      return {
        lean: 0.24 + breath * 0.02, nod: yawning ? -0.3 : 0.45 + Math.sin(time * 0.9) * 0.12, tilt: Math.sin(time * 0.7) * 0.08,
        armR: yawning ? -1.15 : 0.05, outR: yawning ? -0.42 : 0.1, elbowR: yawning ? -2.05 : -0.1, elbowL: -0.1, kneeL: 0.12, kneeR: 0.12,
        lids: yawning ? 1 : 0.6,
      };
    }
    case 'hungry':
      return {
        lean: 0.2 + breath * 0.02, nod: 0.3, armL: -0.45, armR: -0.45, outL: -0.12, outR: -0.12,
        elbowL: -1.55, elbowR: -1.55, brows: 0.7,
      };
    case 'fine':
      return { lean: breath * 0.012, nod: Math.sin(time * 0.6) * 0.05, twist: Math.sin(time * 0.4) * 0.05 };
  }
}

/** Head thrown back, one hand on the bump. */
const BONK_POSE: Partial<Pose> = { lean: -0.32, nod: -0.4, tilt: 0.22, armR: -2.3, outR: -0.25, elbowR: -2.1, armL: 0.5, outL: 0.6, kneeL: 0.25, kneeR: 0.25, lids: 0.9, brows: 1 };
/** Off the ground with everything out. */
const STARTLE_POSE: Partial<Pose> = { lean: -0.1, nod: -0.2, armL: -2.5, armR: -2.5, outL: 0.8, outR: 0.8, legL: -0.5, legR: 0.4, kneeL: 0.9, kneeR: 0.9, brows: 1 };

/** Arms pumping in the air, hips going, knees bouncing. */
function dancePose(time: number): Partial<Pose> {
  const beat = time * 9;
  const swing = Math.sin(beat);
  return {
    lean: -0.05, twist: swing * 0.38, tilt: swing * 0.2, nod: -0.1 + Math.abs(swing) * 0.15, bob: Math.abs(swing) * 0.1,
    armL: -2.7 + swing * 0.35, armR: -2.7 - swing * 0.35, outL: 0.35, outR: 0.35, elbowL: -0.5 + swing * 0.4, elbowR: -0.5 - swing * 0.4,
    legL: -Math.max(0, swing) * 0.6, legR: -Math.max(0, -swing) * 0.6, kneeL: 0.1 + Math.max(0, swing) * 1.1, kneeR: 0.1 + Math.max(0, -swing) * 1.1,
  };
}

/** Face down on the desk if he is at it. Anywhere else he drops to his knees. */
const SLUMP_DESK: Partial<Pose> = { lean: 0.95, nod: 0.45, tilt: 0.3, armL: -1.5, armR: -1.35, outL: 0.25, outR: 0.3, elbowL: -0.4, elbowR: -0.6, lids: 1, brows: 1 };
const SLUMP_FLOOR: Partial<Pose> = { bob: -0.37, kneeL: 1.5, kneeR: 1.5, lean: 0.4, nod: 0.65, armL: -0.15, armR: -0.15, lids: 0.7, brows: 1 };

const SLEEP_POSE: Partial<Pose> = { armL: -0.1, outL: 0.35, elbowL: -0.5, armR: 0, outR: 0.25, legR: 0.03, kneeR: 0.12, lids: 1, tilt: 0.3 };

export function createCharacter() {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ'; // turn first, then lie down
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  const paint = (rgb: Rgb) => {
    const key = rgb.join();
    if (!materials.has(key)) {
      const color = new THREE.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
      materials.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
    }
    return materials.get(key)!;
  };
  const part = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, rgb: Rgb, x: number, y: number, z = 0) => {
    const mesh = new THREE.Mesh(geometry, paint(rgb));
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const joint = (parent: THREE.Object3D, x: number, y: number, z = 0) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    parent.add(pivot);
    return pivot;
  };
  const limb = (radius: number, length: number) => new THREE.CapsuleGeometry(radius, length - radius, 4, 12);

  // Torso, turning at the hips
  const torso = joint(group, 0, HIP);
  part(torso, new THREE.SphereGeometry(0.145, 18, 12), JEANS, 0, -0.01).scale.set(1.05, 0.72, 0.78);
  const outline = [[0.15, 0], [0.165, 0.05], [0.155, 0.16], [0.175, 0.32], [0.18, 0.42], [0.14, 0.5], [0.07, 0.55]];
  part(torso, new THREE.LatheGeometry(outline.map(([r, y]) => new THREE.Vector2(r, y)), 24), HOODIE, 0, 0).scale.z = 0.68;
  part(torso, new THREE.TorusGeometry(0.152, 0.022, 8, 24), HOODIE_DARK, 0, 0.02).scale.set(1.05, 0.72, 1);
  torso.children.at(-1)!.rotation.x = Math.PI / 2;
  part(torso, new THREE.BoxGeometry(0.2, 0.1, 0.03), HOODIE_DARK, 0, 0.14, 0.108); // front pocket
  const hood = part(torso, new THREE.TorusGeometry(0.1, 0.045, 10, 20), HOODIE_DARK, 0, 0.52, -0.035);
  hood.rotation.x = Math.PI / 2 - 0.35;
  for (const x of [-0.03, 0.03]) part(torso, new THREE.CylinderGeometry(0.006, 0.006, 0.13), WHITE, x, 0.41, 0.125);
  part(torso, new THREE.CylinderGeometry(0.05, 0.055, 0.12, 12), SKIN, 0, 0.57);

  // Head
  const head = joint(torso, 0, 0.61, 0.01);
  part(head, new THREE.SphereGeometry(0.125, 24, 18), SKIN, 0, 0.13).scale.set(0.9, 1.12, 0.98);
  part(head, new THREE.SphereGeometry(0.075, 16, 12), SKIN, 0, 0.045, 0.03).scale.set(1.05, 0.7, 1);
  part(head, new THREE.SphereGeometry(0.02, 10, 8), SKIN, 0, 0.115, 0.127).scale.set(0.8, 1.2, 1);
  const crown = part(head, new THREE.SphereGeometry(0.137, 24, 14, 0, Math.PI * 2, 0, 1.55), HAIR, 0, 0.15, -0.014);
  crown.rotation.x = -0.32;
  for (const [x, y, z, size] of [[-0.06, 0.255, 0.075, 0.052], [0.015, 0.27, 0.085, 0.056], [0.075, 0.25, 0.06, 0.048], [0, 0.285, -0.01, 0.06]]) {
    part(head, new THREE.SphereGeometry(size, 10, 8), HAIR, x, y, z).scale.y = 0.6;
  }
  const lids: THREE.Mesh[] = [];
  const brows: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.026, 10, 8), SKIN, side * 0.114, 0.12, -0.005).scale.x = 0.5;
    part(head, new THREE.SphereGeometry(0.021, 12, 10), WHITE, side * 0.045, 0.145, 0.106).scale.z = 0.55;
    part(head, new THREE.SphereGeometry(0.0125, 10, 8), HAIR, side * 0.045, 0.143, 0.116).scale.z = 0.5;
    lids.push(part(head, new THREE.SphereGeometry(0.0235, 12, 10), SKIN, side * 0.045, 0.147, 0.107));
    const brow = part(head, new THREE.BoxGeometry(0.046, 0.011, 0.014), HAIR, side * 0.046, 0.182, 0.113);
    brow.userData.side = side;
    brows.push(brow);
  }
  const mouth = part(head, new THREE.BoxGeometry(0.044, 0.008, 0.01), [120, 62, 52], 0, 0.068, 0.106);

  // Arms and legs
  const arms = [-1, 1].map((side) => {
    const shoulder = joint(torso, side * 0.185, 0.455);
    part(shoulder, new THREE.SphereGeometry(0.068, 14, 10), HOODIE, 0, 0);
    part(shoulder, limb(0.055, ARM), HOODIE, 0, -ARM / 2);
    const elbow = joint(shoulder, 0, -ARM);
    part(elbow, limb(0.047, 0.22), HOODIE, 0, -0.1);
    part(elbow, new THREE.CylinderGeometry(0.044, 0.042, 0.035, 12), HOODIE_DARK, 0, -0.205);
    part(elbow, new THREE.SphereGeometry(0.044, 12, 10), SKIN, 0, -0.25).scale.set(0.8, 1.15, 0.65);
    return { side, shoulder, elbow };
  });
  const legs = [-1, 1].map((side) => {
    const hip = joint(group, side * 0.082, HIP);
    part(hip, limb(0.073, THIGH + 0.03), JEANS, 0, -THIGH / 2);
    const knee = joint(hip, 0, -THIGH);
    part(knee, limb(0.058, 0.36), JEANS, 0, -0.17);
    part(knee, new THREE.CapsuleGeometry(0.052, 0.11, 4, 12), SHOE, 0, -0.375, 0.04).rotation.x = Math.PI / 2;
    part(knee, new THREE.BoxGeometry(0.1, 0.022, 0.22), HAIR, 0, -0.418, 0.04);
    return { hip, knee };
  });

  const pages = part(torso, new THREE.BoxGeometry(0.26, 0.03, 0.34), WHITE, 0, 0.3, 0.33);
  pages.visible = false;
  const hand = joint(arms[1].elbow, 0, -0.27);
  const bag = createBag();
  bag.position.y = -0.42;
  hand.add(bag);

  // Sweat drops when things go wrong, and Zs when asleep
  const sweat = [0, 1, 2].map(() => {
    const drop = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#8fd4ff', transparent: true }),
    );
    drop.scale.y = 1.5;
    head.add(drop);
    return drop;
  });
  const zTexture = letterTexture('Z');
  const zs = new THREE.Group(); // outside the body, so they rise straight up while he lies down
  for (let i = 0; i < 3; i++) zs.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: zTexture, transparent: true })));

  const pose: Pose = { ...REST };
  let stride = 0;
  const hoodieMat = paint(HOODIE);
  const hoodieDarkMat = paint(HOODIE_DARK);
  let shownHoodie: UnlockId | null = null;

  return {
    group,
    zs,
    /** `x` and `y` are where to draw him, which can lag behind the player at a doorway. */
    update(p: Player, run: Readonly<Run>, x: number, y: number, time: number, dt: number) {
      if (run.look.hoodie !== shownHoodie) {
        shownHoodie = run.look.hoodie;
        const [main, dark] = (shownHoodie && HOODIE_LOOKS[shownHoodie]) || [HOODIE, HOODIE_DARK];
        hoodieMat.color.setRGB(main[0] / 255, main[1] / 255, main[2] / 255, THREE.SRGBColorSpace);
        hoodieDarkMat.color.setRGB(dark[0] / 255, dark[1] / 255, dark[2] / 255, THREE.SRGBColorSpace);
      }
      const mood = run.won === null ? moodOf(run) : 'fine';
      const atDesk = p.room === 'bedroom' && Math.hypot(p.x - 4.3, p.y - 1.6) < 0.7;
      const ending = run.won ? dancePose(time) : atDesk ? SLUMP_DESK : SLUMP_FLOOR;
      const carrying = run.hardCopy.step === 'carrying' || run.hardCopy.step === 'stapled';
      stride += dt * (p.running ? 13.5 : mood === 'tired' ? 7 : 9);
      const wanted: Pose = {
        ...REST,
        ...(run.won !== null ? ending : run.dozeLeft > 0 ? (atDesk ? SLUMP_DESK : SLUMP_FLOOR) : run.sleeping ? SLEEP_POSE : p.stagger ? BONK_POSE : p.startle ? STARTLE_POSE : p.moving ? walkPose(!!p.running, mood === 'tired', stride) : standPose(mood, time)),
        ...(carrying && !run.sleeping ? { armL: -0.55, armR: -0.55, outL: 0, outR: 0, elbowL: -1, elbowR: -1 } : {}),
      };
      const ease = Math.min(1, dt * (p.stagger || p.startle ? 30 : p.moving || run.won ? 18 : 9));
      for (const key of Object.keys(pose) as (keyof Pose)[]) pose[key] += (wanted[key] - pose[key]) * ease;

      torso.rotation.set(pose.lean, pose.twist, 0);
      head.rotation.set(pose.nod, 0, pose.tilt);
      for (const { side, shoulder, elbow } of arms) {
        const left = side < 0;
        shoulder.rotation.set(left ? pose.armL : pose.armR, 0, side * (left ? pose.outL : pose.outR));
        elbow.rotation.x = left ? pose.elbowL : pose.elbowR;
      }
      legs.forEach(({ hip, knee }, i) => {
        hip.rotation.x = i ? pose.legR : pose.legL;
        knee.rotation.x = i ? pose.kneeR : pose.kneeL;
      });
      const blink = time % 3.7 < 0.12 ? 1 : pose.lids;
      for (const lid of lids) lid.scale.set(1, Math.max(0.01, blink), 0.6);
      for (const lid of lids) lid.position.y = 0.147 + (1 - blink) * 0.016;
      for (const brow of brows) brow.rotation.z = brow.userData.side * -0.45 * pose.brows;
      mouth.scale.y = mood === 'winded' || (mood === 'tired' && !p.moving && time % 6 < 1.8) ? 3.2 : 1;
      pages.visible = carrying && !run.sleeping;
      hand.visible = run.trash.step === 'carrying';
      hand.rotation.x = -pose.lean - pose.armR - pose.elbowR; // hangs straight down from the hand

      if (run.sleeping) {
        group.position.set(x - p.x + ASLEEP.x, ASLEEP.y, y - p.y + ASLEEP.z);
        group.rotation.set(-Math.PI / 2, Math.PI / 2, 0);
      } else {
        const turn = p.facing - group.rotation.y; // the short way round
        group.rotation.set(0, group.rotation.y + Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 12), 0);
        const hop = p.startle ? Math.sin((p.startle / STARTLE_SECONDS) * Math.PI) * 0.45 : 0;
        group.position.set(x, pose.bob + hop, y);
      }

      const sweating = !run.sleeping && (mood === 'stressed' || mood === 'winded');
      sweat.forEach((drop, i) => {
        const t = (time * 1.1 + i / 3) % 1;
        const angle = i * 2.1 + 0.4;
        drop.visible = sweating;
        drop.position.set(Math.sin(angle) * (0.17 + t * 0.12), 0.2 + 0.12 * t - 0.4 * t * t, Math.cos(angle) * (0.17 + t * 0.12));
        drop.material.opacity = 1 - t;
      });
      zs.visible = run.sleeping || run.dozeLeft > 0;
      zs.children.forEach((z, i) => {
        const t = (time * 0.4 + i / 3) % 1;
        const headX = run.sleeping ? group.position.x - 1.4 : x;
        z.position.set(headX + t * 0.35, (run.sleeping ? 1.1 : 1.35) + t * 0.9, run.sleeping ? ASLEEP.z : y);
        z.scale.setScalar(0.14 + t * 0.2);
        (z as THREE.Sprite).material.opacity = Math.sin(t * Math.PI);
      });
    },
    dispose() {
      zTexture.dispose();
      for (const z of zs.children) (z as THREE.Sprite).material.dispose();
    },
  };
}

function letterTexture(letter: string) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const g = canvas.getContext('2d')!;
  g.font = '700 52px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#ffffff';
  g.fillText(letter, 32, 34);
  return new THREE.CanvasTexture(canvas);
}
