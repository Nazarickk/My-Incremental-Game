// Cartoon-Figuren: NPC-Helfer und Regal-Roboter.
import * as THREE from 'three';
import { toon, part } from './toon.js';

const SKINS = [0xffd7b5, 0xf1b98c, 0xc98b5e, 0x8d5a3b, 0xffe2c8];
const HAIR = [0x3b2a20, 0xe8c15a, 0xb5482f, 0x222222, 0x7a4cc2, 0x2f8f83];
const SHIRTS = [0xff7f50, 0x4fb3ff, 0x7ed957, 0xffc93c, 0xc77dff, 0xff5d8f];

const pick = (a) => a[(Math.random() * a.length) | 0];
const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false });
const shadowGeo = new THREE.CircleGeometry(0.38, 20);

function blobShadow(parent) {
  const s = new THREE.Mesh(shadowGeo, shadowMat);
  s.rotation.x = -Math.PI / 2;
  s.position.y = 0.01;
  parent.add(s);
}

function eye(parent, x, y, z, r = 0.07) {
  const white = part(new THREE.SphereGeometry(r, 16, 12), 0xffffff, [x, y, z], 0.012, parent);
  const pupil = part(new THREE.SphereGeometry(r * 0.55, 12, 10), 0x1d1630, [0, 0, r * 0.6], 0, white);
  const shine = part(new THREE.SphereGeometry(r * 0.18, 8, 6), 0xffffff, [r * 0.18, r * 0.2, r * 0.45], 0, pupil);
  shine.material = new THREE.MeshBasicMaterial({ color: 0xffffff });
  return white;
}

/** Kugelige Cartoon-Person mit großem Kopf, Schürze und Namensschild. */
export function makePerson(opts = {}) {
  const skin = opts.skin ?? pick(SKINS);
  const hair = opts.hair ?? pick(HAIR);
  const shirt = opts.shirt ?? pick(SHIRTS);
  const g = new THREE.Group();
  blobShadow(g);

  const legGeo = new THREE.CapsuleGeometry(0.09, 0.32, 4, 10);
  const legL = new THREE.Group(); legL.position.set(-0.13, 0.55, 0); g.add(legL);
  const legR = new THREE.Group(); legR.position.set(0.13, 0.55, 0); g.add(legR);
  part(legGeo, 0x3d4a7a, [0, -0.28, 0], 0.02, legL);
  part(legGeo, 0x3d4a7a, [0, -0.28, 0], 0.02, legR);
  part(new THREE.SphereGeometry(0.12, 12, 8), 0x2b2140, [0, -0.5, 0.05], 0.015, legL).scale.set(1, 0.6, 1.4);
  part(new THREE.SphereGeometry(0.12, 12, 8), 0x2b2140, [0, -0.5, 0.05], 0.015, legR).scale.set(1, 0.6, 1.4);

  const body = part(new THREE.CapsuleGeometry(0.3, 0.35, 6, 16), shirt, [0, 0.92, 0], 0.025, g);
  body.scale.set(1, 1, 0.85);
  // Schürze mit Laden-Logo
  const apron = part(new THREE.BoxGeometry(0.42, 0.5, 0.05), 0x2f9e7a, [0, -0.05, 0.26], 0.015, body);
  part(new THREE.CircleGeometry(0.08, 16), 0xffe066, [0, 0.08, 0.03], 0, apron);

  const armGeo = new THREE.CapsuleGeometry(0.075, 0.34, 4, 10);
  const armL = new THREE.Group(); armL.position.set(-0.36, 1.18, 0); g.add(armL);
  const armR = new THREE.Group(); armR.position.set(0.36, 1.18, 0); g.add(armR);
  part(armGeo, shirt, [0, -0.22, 0], 0.02, armL);
  part(armGeo, shirt, [0, -0.22, 0], 0.02, armR);
  part(new THREE.SphereGeometry(0.09, 12, 10), skin, [0, -0.46, 0], 0.015, armL);
  part(new THREE.SphereGeometry(0.09, 12, 10), skin, [0, -0.46, 0], 0.015, armR);

  const head = new THREE.Group(); head.position.set(0, 1.62, 0); g.add(head);
  part(new THREE.SphereGeometry(0.34, 24, 18), skin, [0, 0, 0], 0.025, head);
  const hairCap = part(new THREE.SphereGeometry(0.36, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, [0, 0.04, -0.02], 0.02, head);
  hairCap.rotation.x = -0.35;
  eye(head, -0.12, 0.04, 0.28);
  eye(head, 0.12, 0.04, 0.28);
  part(new THREE.SphereGeometry(0.05, 10, 8), 0xff9a8a, [0, -0.06, 0.33], 0.01, head); // Nase
  const mouth = part(new THREE.TorusGeometry(0.07, 0.018, 6, 16, Math.PI), 0x6b2c3a, [0, -0.15, 0.3], 0, head);
  mouth.rotation.z = Math.PI;
  part(new THREE.SphereGeometry(0.05, 10, 8), 0xff8fa3, [-0.21, -0.08, 0.25], 0, head).material = toon(0xff9fb0, { transparent: true, opacity: 0.7 });
  part(new THREE.SphereGeometry(0.05, 10, 8), 0xff8fa3, [0.21, -0.08, 0.25], 0, head).material = toon(0xff9fb0, { transparent: true, opacity: 0.7 });

  // was die Figur gerade trägt
  const carry = new THREE.Group(); carry.position.set(0, 1.0, 0.42); g.add(carry);

  g.userData.rig = { legL, legR, armL, armR, head, body, carry };
  g.userData.t = Math.random() * 10;
  return g;
}

/** Kleiner Regal-Roboter auf Rädern mit Antenne und Bildschirm-Gesicht. */
export function makeRobot() {
  const g = new THREE.Group();
  blobShadow(g);
  const base = part(new THREE.CylinderGeometry(0.32, 0.36, 0.2, 20), 0x5b6b8c, [0, 0.16, 0], 0.02, g);
  for (const x of [-0.3, 0.3]) {
    const w = part(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 16), 0x2b2140, [x, 0.12, 0], 0.012, g);
    w.rotation.z = Math.PI / 2;
  }
  const body = part(new THREE.BoxGeometry(0.55, 0.5, 0.45), 0xffb347, [0, 0.55, 0], 0.025, g);
  const screen = part(new THREE.BoxGeometry(0.42, 0.26, 0.04), 0x24304a, [0, 0.07, 0.235], 0.012, body);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x7df9ff });
  for (const x of [-0.09, 0.09]) {
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.045, 14), eyeMat);
    e.position.set(x, 0.02, 0.025);
    screen.add(e);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI), eyeMat);
  smile.position.set(0, -0.05, 0.025); smile.rotation.z = Math.PI; screen.add(smile);
  part(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 6), 0x2b2140, [0, 0.37, 0], 0, body);
  const bulb = part(new THREE.SphereGeometry(0.06, 12, 10), 0xff5d8f, [0, 0.52, 0], 0.012, body);
  const armL = new THREE.Group(); armL.position.set(-0.32, 0.65, 0.05); g.add(armL);
  const armR = new THREE.Group(); armR.position.set(0.32, 0.65, 0.05); g.add(armR);
  part(new THREE.CapsuleGeometry(0.05, 0.25, 4, 8), 0x9aa8c7, [0, -0.15, 0.08], 0.015, armL).rotation.x = -0.8;
  part(new THREE.CapsuleGeometry(0.05, 0.25, 4, 8), 0x9aa8c7, [0, -0.15, 0.08], 0.015, armR).rotation.x = -0.8;
  const carry = new THREE.Group(); carry.position.set(0, 0.88, 0.05); g.add(carry);
  g.userData.rig = { body, bulb, armL, armR, carry, robot: true };
  g.userData.t = Math.random() * 10;
  return g;
}

/** Animation: Laufen (moving) oder Arbeiten (working). */
export function animate(fig, dt, moving, working) {
  const rig = fig.userData.rig;
  fig.userData.t += dt * (moving ? 9 : working ? 12 : 2);
  const t = fig.userData.t;
  if (rig.robot) {
    rig.body.position.y = 0.55 + (moving ? Math.abs(Math.sin(t)) * 0.05 : Math.sin(t) * 0.01);
    rig.bulb.scale.setScalar(working ? 1 + 0.3 * Math.abs(Math.sin(t * 2)) : 1);
    rig.armL.rotation.x = working ? Math.sin(t) * 0.6 : 0;
    rig.armR.rotation.x = working ? -Math.sin(t) * 0.6 : 0;
    return;
  }
  const swing = moving ? Math.sin(t) * 0.6 : 0;
  rig.legL.rotation.x = swing;
  rig.legR.rotation.x = -swing;
  if (working) {
    rig.armL.rotation.x = -1.2 + Math.sin(t) * 0.5;
    rig.armR.rotation.x = -1.2 - Math.sin(t) * 0.5;
  } else if (rig.carry.children.length) {
    rig.armL.rotation.x = -1.1;
    rig.armR.rotation.x = -1.1;
  } else {
    rig.armL.rotation.x = -swing * 0.8;
    rig.armR.rotation.x = swing * 0.8;
  }
  rig.body.position.y = 0.92 + (moving ? Math.abs(Math.sin(t)) * 0.04 : Math.sin(t * 0.5) * 0.01);
  rig.head.position.y = 1.62 + (moving ? Math.abs(Math.sin(t)) * 0.05 : Math.sin(t * 0.5) * 0.015);
  rig.head.rotation.z = working ? Math.sin(t * 0.5) * 0.08 : 0;
}
