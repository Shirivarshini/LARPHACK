// Things in the flat that change shape: the cat, the plant and the rubbish bag.
import * as THREE from 'three';

function builder(group: THREE.Group) {
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  return (geometry: THREE.BufferGeometry, color: string, x: number, y: number, z: number, parent: THREE.Object3D = group) => {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
    const mesh = new THREE.Mesh(geometry, materials.get(color)!);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
}

const FUR = '#d98a3d';
const STRIPE = '#a85f22';
const CREAM = '#f3e2c8';
const DARK = '#241c1c';

/** Sits up and stares while hungry. Otherwise it sleeps, curled up. */
export function createCat() {
  const group = new THREE.Group();
  const add = builder(group);
  const ball = (r: number) => new THREE.SphereGeometry(r, 18, 14);
  const face = (parent: THREE.Object3D, asleep: boolean) => {
    add(ball(0.12), FUR, 0, 0, 0, parent).scale.set(1.05, 0.92, 0.95);
    add(ball(0.05), CREAM, 0, -0.035, 0.095, parent).scale.set(1.2, 0.75, 0.7);
    add(ball(0.012), DARK, 0, -0.012, 0.13, parent);
    for (const side of [-1, 1]) {
      add(new THREE.ConeGeometry(0.045, 0.09, 4), FUR, side * 0.075, 0.12, -0.01, parent).rotation.z = side * -0.25;
      add(ball(0.022), asleep ? STRIPE : '#e9f0a0', side * 0.048, 0.02, 0.1, parent).scale.set(1, asleep ? 0.2 : 1, 0.5);
      if (!asleep) add(ball(0.012), DARK, side * 0.048, 0.02, 0.112, parent).scale.set(0.7, 1.4, 0.5);
    }
    for (const x of [-0.035, 0, 0.035]) add(new THREE.BoxGeometry(0.012, 0.012, 0.09), STRIPE, x, 0.105, 0.015, parent);
  };

  const sitting = new THREE.Group();
  add(ball(0.16), FUR, 0, 0.15, -0.04, sitting).scale.set(0.95, 1, 1.15);
  add(ball(0.115), FUR, 0, 0.29, 0.03, sitting).scale.set(0.95, 1.25, 0.9);
  add(ball(0.07), CREAM, 0, 0.27, 0.095, sitting).scale.set(0.9, 1.3, 0.6);
  for (const side of [-1, 1]) add(new THREE.CapsuleGeometry(0.032, 0.17, 4, 10), FUR, side * 0.055, 0.12, 0.11, sitting);
  for (const side of [-1, 1]) add(ball(0.04), CREAM, side * 0.055, 0.03, 0.13, sitting).scale.set(1, 0.7, 1.2);
  const head = new THREE.Group();
  head.position.set(0, 0.47, 0.06);
  sitting.add(head);
  face(head, false);
  const tail = new THREE.Group();
  tail.position.set(0.1, 0.05, -0.17);
  sitting.add(tail);
  add(new THREE.TorusGeometry(0.13, 0.028, 8, 18, 2.6), FUR, 0.1, 0.1, 0, tail).rotation.z = -0.5;

  const curled = new THREE.Group();
  const loaf = add(ball(0.2), FUR, 0, 0.12, 0, curled);
  loaf.scale.set(1.25, 0.62, 1);
  for (const x of [-0.1, 0, 0.1]) add(new THREE.TorusGeometry(0.125, 0.012, 6, 16, Math.PI), STRIPE, x, 0.125, 0, curled).rotation.y = Math.PI / 2;
  const sleepyHead = new THREE.Group();
  sleepyHead.position.set(-0.2, 0.13, 0.1);
  sleepyHead.rotation.set(0.35, 0.3, 0.15);
  curled.add(sleepyHead);
  face(sleepyHead, true);
  const wrap = add(new THREE.TorusGeometry(0.2, 0.03, 8, 20, 2.4), FUR, 0.02, 0.05, 0.02, curled);
  wrap.rotation.set(-Math.PI / 2, 0, -1.9);
  group.add(sitting, curled);

  return {
    group,
    /** `fright` runs from 1 to 0 after someone sprints past. */
    update(hungry: boolean, time: number, fright = 0) {
      const air = Math.sin(fright * Math.PI);
      sitting.position.y = curled.position.y = air * 0.7;
      sitting.rotation.y = curled.rotation.y = fright * Math.PI * 2;
      sitting.scale.setScalar(1 + air * 0.18);
      sitting.visible = hungry || fright > 0; // wide awake now
      curled.visible = !sitting.visible;
      loaf.scale.y = 0.62 + Math.sin(time * 1.6) * 0.025;
      head.rotation.set(Math.sin(time * 0.7) * 0.08, Math.sin(time * 0.43) * 0.35, Math.sin(time * 0.9) * 0.1);
      tail.rotation.z = Math.sin(time * 2.6) * 0.3;
    },
  };
}

/** Leaves on a pot. They hang down and turn yellow when dry. */
export function createPlant() {
  const group = new THREE.Group();
  const green = new THREE.Color('#4f9a5b');
  const dry = new THREE.Color('#a8975a');
  const material = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const leaf = new THREE.SphereGeometry(0.5, 12, 8);
  leaf.translate(0, 0.5, 0); // grows from its stem
  const leaves = Array.from({ length: 13 }, (_, i) => {
    const turn = new THREE.Group();
    turn.rotation.y = i * 2.4;
    const tilt = new THREE.Group();
    const mesh = new THREE.Mesh(leaf, material);
    const size = 0.52 - i * 0.012;
    mesh.scale.set(0.15, size, 0.035);
    mesh.castShadow = true;
    tilt.add(mesh);
    turn.add(tilt);
    group.add(turn);
    return { tilt, upright: 0.2 + (i % 4) * 0.22 };
  });
  let health = 1;
  return {
    group,
    update(wanted: number, time: number, dt: number) {
      health += (wanted - health) * Math.min(1, dt * 3);
      material.color.lerpColors(dry, green, health);
      leaves.forEach(({ tilt, upright }, i) => {
        tilt.rotation.x = upright + (1 - health) * 1.15 + Math.sin(time * 0.9 + i) * 0.02;
      });
    },
  };
}

/** A tied rubbish bag. */
export function createBag() {
  const group = new THREE.Group();
  const add = builder(group);
  add(new THREE.SphereGeometry(0.2, 14, 10), '#23262e', 0, 0.18, 0).scale.set(1, 0.95, 0.9);
  add(new THREE.ConeGeometry(0.07, 0.12, 8), '#23262e', 0, 0.4, 0);
  add(new THREE.TorusGeometry(0.04, 0.014, 6, 12), '#c8372b', 0, 0.36, 0).rotation.x = Math.PI / 2;
  return group;
}
