// Figuren: NPC-Helfer und Regal-Roboter.
// v2: realistischere Proportionen (Kopf ca. 1/5 der Größe), Gelenke, Hände, Kleidung mit Details,
// trotzdem freundlicher Cartoon-Stil.
import * as THREE from 'three';
import { toon, part, metal, plastic, roundBox } from './toon.js';
import { skinRig } from './bake.js';

const SKINS = [0xf6d1b5, 0xe8b48f, 0xc48a62, 0x8d5a3b, 0xf9dcc6, 0x6b4229];
const HAIR = [0x3b2a20, 0xc9a04a, 0x9c3f27, 0x1f1b1a, 0x6c4a8f, 0x5b4636, 0xd9d4cc];
const SHIRTS = [0xe8573f, 0x3d8fd6, 0x4caf62, 0xe6a92a, 0x8e5fd6, 0xe0607e, 0xf2efe8];
const PANTS = [0x2f3d5c, 0x3b3b42, 0x5a4a3a, 0x2c4a3e];

const pick = (a) => a[(Math.random() * a.length) | 0];
const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false });
const shadowGeo = new THREE.CircleGeometry(0.34, 24);

// Figuren werfen echte Schatten (Grafik „Hoch“ und „Schnell“), der weiche Fleck darunter bleibt als Kontaktschatten
function castShadows(g) {
  g.traverse((o) => { if (o.isMesh && o.material !== shadowMat && !o.material.transparent) o.castShadow = true; });
  return g;
}

function blobShadow(parent) {
  const s = new THREE.Mesh(shadowGeo, shadowMat);
  s.rotation.x = -Math.PI / 2;
  s.position.y = 0.012;
  parent.add(s);
}

function eye(parent, x, y, z, r = 0.027) {
  const white = part(new THREE.SphereGeometry(r, 16, 12), toon(0xfbfbf8, { roughness: 0.2 }), [x, y, z], 0.006, parent);
  white.scale.set(1, 0.9, 0.7);
  const iris = part(new THREE.SphereGeometry(r * 0.62, 14, 10), toon(pick([0x4a7bb5, 0x5a3a22, 0x3f7a4a, 0x2b2b2b]), { roughness: 0.15 }), [0, 0, r * 0.55], 0, white);
  const pupil = part(new THREE.SphereGeometry(r * 0.32, 10, 8), toon(0x0d0a12, { roughness: 0.1 }), [0, 0, r * 0.32], 0, iris);
  const shine = new THREE.Mesh(new THREE.SphereGeometry(r * 0.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  shine.position.set(r * 0.14, r * 0.16, r * 0.2); pupil.add(shine);
  // Augenlid oben (gibt dem Blick Ausdruck)
  const lid = part(new THREE.SphereGeometry(r * 1.06, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), toon(parent.userData.skin), [0, 0.002, 0], 0, white);
  lid.rotation.x = -0.25;
  return white;
}

function limb(parent, len, r0, r1, mat, thick = 0.012) {
  // sich verjüngendes Glied, das vom Gelenk aus nach unten zeigt
  const m = part(new THREE.CylinderGeometry(r0, r1, len, 14), mat, [0, -len / 2, 0], thick, parent);
  part(new THREE.SphereGeometry(r0, 12, 10), mat, [0, 0, 0], 0, parent);
  return m;
}

function handMesh(parent, skin) {
  const h = new THREE.Group(); parent.add(h);
  const palm = part(roundBox(0.075, 0.09, 0.035, 0.015, 2), skin, [0, -0.045, 0], 0.006, h);
  for (let i = 0; i < 4; i++) {
    const f = part(new THREE.CapsuleGeometry(0.011, 0.035, 4, 6), skin, [-0.026 + i * 0.017, -0.105 + Math.abs(i - 1.5) * 0.004, 0.004], 0, h);
    f.rotation.x = 0.25;
  }
  const thumb = part(new THREE.CapsuleGeometry(0.012, 0.03, 4, 6), skin, [0.045, -0.05, 0.012], 0, h);
  thumb.rotation.z = -0.6;
  void palm;
  return h;
}

function hairStyle(head, hair, style) {
  const mat = toon(hair, { roughness: 0.6 });
  // Haaransatz vorne hoch (über den Augenbrauen), hinten tief
  const cap = part(new THREE.SphereGeometry(0.2, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), mat, [0, 0.02, -0.02], 0.01, head);
  cap.scale.set(1.05, 1.08, 1.08);
  cap.rotation.x = -0.5;
  if (style === 0) { // kurz mit Strähnen
    for (let i = 0; i < 6; i++) {
      const t = part(new THREE.ConeGeometry(0.045, 0.12, 8), mat, [-0.12 + i * 0.048, 0.17, 0.11], 0, head);
      t.rotation.set(1.2, 0, (i - 2.5) * 0.15);
    }
  } else if (style === 1) { // Dutt
    part(new THREE.SphereGeometry(0.085, 16, 12), mat, [0, 0.16, -0.17], 0.008, head);
  } else if (style === 2) { // Pferdeschwanz
    const tail = part(new THREE.CapsuleGeometry(0.05, 0.22, 6, 10), mat, [0, -0.02, -0.22], 0.008, head);
    tail.rotation.x = 0.35;
  } else if (style === 3) { // Cap mit Ladenlogo
    const capMat = plastic(0x2f8a6e, 0.5);
    const c = part(new THREE.SphereGeometry(0.212, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), capMat, [0, 0.06, -0.01], 0.01, head);
    c.scale.set(1.04, 1, 1.08);
    c.rotation.x = -0.15;
    const brim = part(new THREE.CylinderGeometry(0.13, 0.13, 0.014, 24, 1, false, -Math.PI / 2, Math.PI), capMat, [0, 0.105, 0.14], 0.006, head);
    brim.scale.set(1, 1, 0.75);
    brim.rotation.x = 0.12;
  }
  // Koteletten / Seiten
  for (const x of [-1, 1]) part(new THREE.SphereGeometry(0.06, 10, 8), mat, [x * 0.175, -0.02, -0.03], 0, head).scale.set(0.5, 1.2, 1.2);
}

/** Mitarbeiter:in mit Schürze, Namensschild, Gelenken und Händen. */
export function makePerson(opts = {}) {
  const skinHex = opts.skin ?? pick(SKINS);
  const skin = toon(skinHex, { roughness: 0.55 });
  const hair = opts.hair ?? pick(HAIR);
  const shirtMat = toon(opts.shirt ?? pick(SHIRTS), { roughness: 0.85 });
  const pantsMat = toon(pick(PANTS), { roughness: 0.9 });
  const shoeMat = toon(pick([0x2a2422, 0xf2f2f2, 0x6b3b22]), { roughness: 0.5 });
  const scale = 0.94 + Math.random() * 0.12;
  const g = new THREE.Group();
  blobShadow(g);
  const root = new THREE.Group(); root.scale.setScalar(scale); g.add(root);

  // Beine (Hüfte → Knie-Glied → Schuh)
  const legL = new THREE.Group(); legL.position.set(-0.1, 0.86, 0); root.add(legL);
  const legR = new THREE.Group(); legR.position.set(0.1, 0.86, 0); root.add(legR);
  for (const leg of [legL, legR]) {
    limb(leg, 0.8, 0.085, 0.06, pantsMat, 0.014);
    const shoe = part(roundBox(0.11, 0.08, 0.24, 0.035, 2), shoeMat, [0, -0.81, 0.04], 0.01, leg);
    part(new THREE.BoxGeometry(0.112, 0.02, 0.242), toon(0xeeeeee, { roughness: 0.8 }), [0, -0.03, 0], 0, shoe);
  }

  // Rumpf: Becken, Oberkörper, Gürtel
  const body = new THREE.Group(); body.position.set(0, 0.92, 0); root.add(body);
  part(new THREE.CylinderGeometry(0.17, 0.16, 0.16, 18), pantsMat, [0, 0, 0], 0.012, body).scale.z = 0.75;
  part(new THREE.CylinderGeometry(0.168, 0.168, 0.04, 18), toon(0x3a2a20, { roughness: 0.4 }), [0, 0.08, 0], 0, body).scale.z = 0.76;
  part(new THREE.BoxGeometry(0.05, 0.035, 0.02), metal(0xd8b24a, 0.3), [0, 0.08, 0.13], 0, body);
  const torso = part(new THREE.CapsuleGeometry(0.17, 0.28, 8, 18), shirtMat, [0, 0.3, 0], 0.014, body);
  torso.scale.set(1.08, 1, 0.72);
  // Kragen und Hals
  part(new THREE.TorusGeometry(0.07, 0.022, 8, 18), shirtMat, [0, 0.57, 0], 0, body).rotation.x = Math.PI / 2;
  part(new THREE.CylinderGeometry(0.055, 0.06, 0.1, 12), skin, [0, 0.6, 0], 0, body);
  // Schürze mit Laden-Logo, Tasche und Namensschild
  const apronMat = toon(0x2f8a6e, { roughness: 0.9 });
  const apron = part(roundBox(0.27, 0.5, 0.012, 0.005, 2), apronMat, [0, 0.1, 0.122], 0.006, body);
  part(new THREE.CircleGeometry(0.035, 20), toon(0xf2c230, { roughness: 0.4 }), [0, 0.14, 0.008], 0, apron);
  part(new THREE.BoxGeometry(0.15, 0.07, 0.006), toon(0x267259, { roughness: 0.9 }), [0, -0.1, 0.008], 0, apron);
  part(new THREE.BoxGeometry(0.008, 0.2, 0.004), apronMat, [-0.09, 0.36, 0.125], 0, body).rotation.z = 0.25;
  part(new THREE.BoxGeometry(0.008, 0.2, 0.004), apronMat, [0.09, 0.36, 0.125], 0, body).rotation.z = -0.25;
  part(roundBox(0.07, 0.03, 0.006, 0.004, 1), toon(0xffffff, { roughness: 0.3 }), [0.09, 0.42, 0.115], 0, body);

  // Arme: Schulter → Oberarm (Ärmel) → Unterarm → Hand
  const mkArm = (side) => {
    const arm = new THREE.Group(); arm.position.set(side * 0.215, 1.47, 0); root.add(arm);
    limb(arm, 0.3, 0.058, 0.05, shirtMat, 0.012);
    const fore = new THREE.Group(); fore.position.y = -0.3; fore.rotation.x = -0.15; arm.add(fore);
    limb(fore, 0.25, 0.045, 0.036, skin, 0.01);
    const hand = new THREE.Group(); hand.position.y = -0.25; fore.add(hand);
    handMesh(hand, skin).rotation.y = side * -0.3;
    arm.userData.fore = fore;
    return arm;
  };
  const armL = mkArm(-1), armR = mkArm(1);

  // Kopf
  const head = new THREE.Group(); head.position.set(0, 1.71, 0); head.scale.setScalar(0.84); root.add(head);
  head.userData.skin = skinHex;
  const skull = part(new THREE.SphereGeometry(0.19, 32, 24), skin, [0, 0, 0], 0.014, head);
  skull.scale.set(0.95, 1.08, 1);
  // Kinn/Kiefer
  part(new THREE.SphereGeometry(0.12, 20, 14), skin, [0, -0.085, 0.045], 0, head).scale.set(1.05, 0.8, 0.9);
  // Ohren
  for (const x of [-1, 1]) part(new THREE.SphereGeometry(0.04, 12, 10), skin, [x * 0.18, -0.01, 0], 0.006, head).scale.set(0.5, 1, 0.8);
  hairStyle(head, hair, (Math.random() * 4) | 0);
  eye(head, -0.065, 0.015, 0.16);
  eye(head, 0.065, 0.015, 0.16);
  // Augenbrauen
  const browMat = toon(hair === 0xd9d4cc ? 0x8a8580 : hair, { roughness: 0.7 });
  for (const x of [-1, 1]) {
    const b = part(new THREE.CapsuleGeometry(0.009, 0.05, 4, 6), browMat, [x * 0.066, 0.065, 0.172], 0, head);
    b.rotation.z = Math.PI / 2 + x * 0.12;
  }
  // Nase
  const nose = part(new THREE.ConeGeometry(0.03, 0.075, 12), skin, [0, -0.025, 0.19], 0.005, head);
  nose.rotation.x = -1.35;
  part(new THREE.SphereGeometry(0.024, 10, 8), skin, [0, -0.05, 0.195], 0, head);
  // Mund (Lächeln) mit Lippen
  const mouth = part(new THREE.TorusGeometry(0.038, 0.009, 8, 16, Math.PI), toon(0x9a4a4a, { roughness: 0.5 }), [0, -0.1, 0.165], 0, head);
  mouth.rotation.z = Math.PI;
  // leichte Wangenröte
  for (const x of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), toon(0xff8a8a, { transparent: true, opacity: 0.1, roughness: 0.6 }));
    c.position.set(x * 0.11, -0.05, 0.135); c.scale.set(1, 0.6, 0.4); head.add(c);
  }
  if (Math.random() < 0.3) { // Brille
    const fr = metal(0x2b2b30, 0.3);
    for (const x of [-1, 1]) part(new THREE.TorusGeometry(0.038, 0.006, 6, 20), fr, [x * 0.066, 0.015, 0.2], 0, head);
    part(new THREE.CylinderGeometry(0.005, 0.005, 0.05, 6), fr, [0, 0.02, 0.2], 0, head).rotation.z = Math.PI / 2;
  }

  // was die Figur gerade trägt
  const carry = new THREE.Group(); carry.position.set(0, 1.02, 0.36); root.add(carry);

  g.userData.rig = { legL, legR, armL, armR, head, body, carry, bodyY: 0.92, headY: 1.71 };
  g.userData.t = Math.random() * 10;
  castShadows(g);
  return skinRig(g, [g, legL, legR, body, armL, armL.userData.fore, armR, armR.userData.fore, head], [carry]);
}

/** Regal-Roboter: Lager-Roboter mit Rädern, Greifarmen und Display-Gesicht. */
export function makeRobot() {
  const g = new THREE.Group();
  blobShadow(g);
  const paint = plastic(0xf0a030, 0.4);
  const dark = metal(0x3d4450, 0.45);
  const steel = metal(0xb7bdc7, 0.3);
  const base = part(roundBox(0.6, 0.16, 0.5, 0.05), dark, [0, 0.16, 0], 0.012, g);
  void base;
  for (const x of [-0.31, 0.31]) for (const z of [-0.16, 0.16]) {
    const w = part(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 20), toon(0x1e1e22, { roughness: 0.85 }), [x, 0.09, z], 0.008, g);
    w.rotation.z = Math.PI / 2;
    part(new THREE.CylinderGeometry(0.045, 0.045, 0.065, 12), steel, [0, 0, 0], 0, w);
  }
  const body = new THREE.Group(); body.position.set(0, 0.55, 0); g.add(body);
  part(roundBox(0.52, 0.48, 0.42, 0.06), paint, [0, 0, 0], 0.014, body);
  // Warnstreifen und Lüftungsschlitze
  for (let i = 0; i < 4; i++) part(new THREE.BoxGeometry(0.02, 0.1, 0.005), dark, [-0.12 + i * 0.08, -0.16, -0.212], 0, body);
  part(new THREE.BoxGeometry(0.53, 0.04, 0.43), dark, [0, -0.2, 0], 0, body);
  const screen = part(roundBox(0.38, 0.24, 0.03, 0.02), toon(0x101820, { roughness: 0.15 }), [0, 0.06, 0.205], 0.006, body);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x5ff3ff, emissiveIntensity: 2.2 });
  for (const x of [-0.08, 0.08]) {
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), eyeMat);
    e.scale.y = 1.3; e.position.set(x, 0.02, 0.017); screen.add(e);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 6, 12, Math.PI), eyeMat);
  smile.position.set(0, -0.045, 0.017); smile.rotation.z = Math.PI; screen.add(smile);
  // Antenne mit Leuchte
  part(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), steel, [0.15, 0.33, -0.08], 0, body);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff4060, emissiveIntensity: 2 }));
  bulb.position.set(0.15, 0.44, -0.08); body.add(bulb);
  // Arme mit Greifern
  const mkArm = (side) => {
    const arm = new THREE.Group(); arm.position.set(side * 0.29, 0.1, 0.05); g.add(arm);
    arm.position.y = 0.65;
    part(new THREE.SphereGeometry(0.05, 12, 10), dark, [0, 0, 0], 0.008, arm);
    const a = part(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 10), steel, [0, -0.1, 0.07], 0.008, arm);
    a.rotation.x = -0.8;
    for (const s of [-1, 1]) part(new THREE.BoxGeometry(0.015, 0.07, 0.03), dark, [s * 0.025, -0.15, 0], 0, a);
    return arm;
  };
  const armL = mkArm(-1), armR = mkArm(1);
  const carry = new THREE.Group(); carry.position.set(0, 0.82, 0.05); g.add(carry);
  g.userData.rig = { body, bulb, armL, armR, carry, robot: true };
  g.userData.t = Math.random() * 10;
  castShadows(g);
  return skinRig(g, [g, body, armL, armR], [carry, bulb]);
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
    rig.armL.rotation.x = -0.75 + Math.sin(t) * 0.35;
    rig.armR.rotation.x = -0.75 - Math.sin(t) * 0.35;
    rig.armL.userData.fore.rotation.x = -0.7 + Math.sin(t * 1.3) * 0.25;
    rig.armR.userData.fore.rotation.x = -0.7 - Math.sin(t * 1.3) * 0.25;
  } else if (rig.carrying || rig.carry.children.length) {
    rig.armL.rotation.x = -1.1;
    rig.armR.rotation.x = -1.1;
    rig.armL.userData.fore.rotation.x = rig.armR.userData.fore.rotation.x = -0.35;
  } else {
    rig.armL.rotation.x = -swing * 0.8;
    rig.armR.rotation.x = swing * 0.8;
    rig.armL.userData.fore.rotation.x = rig.armR.userData.fore.rotation.x = -0.15 - Math.abs(swing) * 0.3;
  }
  rig.body.position.y = rig.bodyY + (moving ? Math.abs(Math.sin(t)) * 0.04 : Math.sin(t * 0.5) * 0.01);
  rig.head.position.y = rig.headY + (moving ? Math.abs(Math.sin(t)) * 0.05 : Math.sin(t * 0.5) * 0.015);
  rig.head.rotation.z = working ? Math.sin(t * 0.5) * 0.08 : 0;
  // Wartende Helfer schauen sich um (jeder in seinem eigenen Takt), beim Arbeiten blicken sie auf den Tisch
  const seed = fig.userData.seed ?? (fig.userData.seed = Math.random() * 100);
  const lookY = !moving && !working ? Math.sin(t * 0.37 + seed) * 0.55 * Math.max(0, Math.sin(t * 0.11 + seed * 2)) : 0;
  rig.head.rotation.y += (lookY - rig.head.rotation.y) * Math.min(1, dt * 4);
}
