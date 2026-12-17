// Rechte Hand für die Ich-Perspektive: Handfläche nach oben, Finger locker gekrümmt.
// Leer dreht sie sich um (Handrücken nach oben), siehe hand.userData.setBack.
// Aufgebaut wie eine echte Hand: Mittelhand mit Daumen- und Kleinfingerballen, Fingerknöchel,
// sich verjüngende Fingerglieder mit Gelenken, ein dreigliedriger Daumen, Handgelenk und Ärmel.
// Lokale Achsen: Finger zeigen nach -z, Handfläche nach +y, Daumen liegt rechts (+x).
import * as THREE from 'three';
import { skinRig } from './bake.js';

const skin = new THREE.MeshStandardMaterial({
  color: 0xe2ad8d, roughness: 0.58, metalness: 0,
  emissive: 0x5a2416, emissiveIntensity: 0.12, // leichtes „Durchscheinen“ wie bei echter Haut
});
const palmSkin = new THREE.MeshStandardMaterial({ color: 0xeab89c, roughness: 0.66, emissive: 0x5a2416, emissiveIntensity: 0.14 });
const crease = new THREE.MeshStandardMaterial({ color: 0xd29a7d, roughness: 0.8 });
const nailMat = new THREE.MeshStandardMaterial({ color: 0xf2cdbf, roughness: 0.25 });
const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x2f8a6e, roughness: 0.92 });
const cuffMat = new THREE.MeshStandardMaterial({ color: 0x24705a, roughness: 0.9 });

/** Superellipsoid für die Mittelhand: Kugel, deren Punkte Richtung Quader gezogen werden. */
function palmGeometry(sx, sy, sz) {
  const g = new THREE.SphereGeometry(1, 40, 28);
  const p = g.attributes.position;
  const f = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) {
    const x = f(p.getX(i), 0.6), y = f(p.getY(i), 0.85), z = f(p.getZ(i), 0.6);
    const taper = 1 - 0.14 * Math.max(0, z); // hinten (Handgelenk) schmaler
    p.setXYZ(i, x * sx * taper, y * sy, z * sz);
  }
  g.computeVertexNormals();
  return g;
}

/** Abgeflachte Kugel als weiche Grundform. */
function blob(mat, sx, sy, sz, pos, rot = [0, 0, 0], parent) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), mat);
  m.scale.set(sx, sy, sz); m.position.set(...pos); m.rotation.set(...rot);
  parent.add(m);
  return m;
}

/** Ein Fingerglied ab dem Gelenk nach vorne (-z), sich verjüngend. Gibt das nächste Gelenk zurück. */
function segment(parent, len, r0, r1, bend, flat = 0.84) {
  const joint = new THREE.Group();
  joint.rotation.x = bend;
  parent.add(joint);
  const knuckle = new THREE.Mesh(new THREE.SphereGeometry(r0 * 1.04, 16, 12), skin);
  knuckle.scale.set(1, flat, 1);
  joint.add(knuckle);
  const geo = new THREE.CylinderGeometry(r1, r0, len, 18, 1, true);
  const m = new THREE.Mesh(geo, skin);
  m.rotation.x = -Math.PI / 2; // Zylinder-Achse von y nach -z (oberer, dünnerer Teil vorne)
  m.position.z = -len / 2;
  m.scale.set(1, 1, flat); // nach dem Drehen: z der Geometrie = Welt-y → etwas flacher
  joint.add(m);
  const next = new THREE.Group();
  next.position.z = -len;
  joint.add(next);
  return next;
}

/** Fingerkuppe mit Nagel (Nagel liegt auf der Rückseite, also unten). */
function tip(parent, r) {
  const t = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), skin);
  t.scale.set(1, 0.84, 1.15); t.position.z = -r * 0.25;
  parent.add(t);
  const pad = new THREE.Mesh(new THREE.SphereGeometry(r * 0.82, 12, 10), palmSkin);
  pad.scale.set(0.95, 0.6, 1.2); pad.position.set(0, r * 0.32, r * 0.5);
  parent.add(pad);
  const n = new THREE.Mesh(new THREE.SphereGeometry(r * 0.8, 12, 8), nailMat);
  n.scale.set(0.9, 0.3, 1.1); n.position.set(0, -r * 0.62, -r * 0.05);
  parent.add(n);
}

export function makeHand() {
  const hand = new THREE.Group();
  // Die eigentliche Hand (ohne Unterarm) hängt in einer eigenen Gruppe, damit sie sich um die
  // Unterarmachse drehen kann: Handfläche nach oben (Packs halten) oder Handrücken nach oben (leer).
  const top = new THREE.Group();
  hand.add(top);

  // Mittelhand: Superellipsoid (eckiger als eine Kugel, aber weich), zum Handgelenk hin schmaler
  const palm = new THREE.Mesh(palmGeometry(0.045, 0.0165, 0.052), skin);
  palm.position.set(0, 0, 0.003);
  top.add(palm);
  blob(palmSkin, 0.039, 0.0075, 0.044, [0, 0.0095, 0.0], [0, 0, 0], top); // Handinnenfläche, leicht gewölbt
  // Daumenballen und Kleinfingerballen, flach eingebettet
  blob(palmSkin, 0.022, 0.011, 0.034, [0.024, 0.0075, 0.021], [0, -0.45, 0], top);
  blob(palmSkin, 0.015, 0.009, 0.034, [-0.028, 0.0065, 0.012], [0, 0.12, 0], top);
  // Handlinien (dünne, dunklere Furchen)
  const line = (x, z, len, ry) => {
    const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.0008, len, 4, 6), crease);
    c.rotation.set(Math.PI / 2, 0, ry); c.position.set(x, 0.0168, z);
    top.add(c);
  };
  line(-0.008, -0.018, 0.05, 1.35);
  line(0.004, -0.004, 0.045, 1.15);
  line(0.012, 0.018, 0.035, 0.55);

  // Finger: [x, z, Längen der 3 Glieder, Radius, Spreizung, Krümmung]
  const fingers = [
    [-0.031, -0.04, [0.03, 0.02, 0.016], 0.0084, 0.09, [0.34, 0.5, 0.4]], // kleiner Finger
    [-0.011, -0.046, [0.039, 0.025, 0.019], 0.0094, 0.03, [0.26, 0.44, 0.34]], // Ringfinger
    [0.01, -0.048, [0.042, 0.027, 0.02], 0.0098, -0.01, [0.22, 0.4, 0.3]], // Mittelfinger
    [0.03, -0.045, [0.037, 0.024, 0.018], 0.0094, -0.06, [0.16, 0.34, 0.26]], // Zeigefinger
  ];
  for (const [x, z, L, r, splay, curl] of fingers) {
    const base = new THREE.Group();
    base.position.set(x, 0.002, z);
    base.rotation.y = splay;
    top.add(base);
    blob(palmSkin, r * 1.15, r * 0.55, r * 1.2, [x, 0.0105, z + 0.004], [0, 0, 0], top); // Polster am Fingeransatz
    blob(skin, r * 1.0, r * 0.5, r * 1.0, [x * 0.96, -0.0112, z + 0.008], [0, 0, 0], top); // Fingerknöchel auf dem Handrücken
    // Strecksehne vom Knöchel Richtung Handgelenk, nur angedeutet
    const tendon = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.24, 0.032, 4, 8), skin);
    tendon.rotation.set(Math.PI / 2, 0, 0); tendon.position.set(x * 0.6, -0.0138, z + 0.03);
    tendon.rotation.z = x * 2.2; top.add(tendon);
    let j = segment(base, L[0], r, r * 0.9, curl[0]);
    j = segment(j, L[1], r * 0.9, r * 0.82, curl[1]);
    j = segment(j, L[2], r * 0.82, r * 0.76, curl[2]);
    tip(j, r * 0.78);
  }

  // Daumen: sitzt tiefer an der Handkante, zeigt schräg nach vorne-außen und leicht nach oben
  const tb = new THREE.Group();
  tb.position.set(0.034, 0.004, 0.03);
  tb.rotation.set(0.22, -0.72, -0.5);
  top.add(tb);
  let t = segment(tb, 0.034, 0.0135, 0.012, 0, 0.9);
  t = segment(t, 0.028, 0.0118, 0.0106, 0.2, 0.86);
  t = segment(t, 0.022, 0.0106, 0.0098, 0.28, 0.84);
  tip(t, 0.0104);

  // Handgelenk und Unterarm im Ärmel (nach hinten aus dem Bild)
  const fore = new THREE.Group();
  fore.position.set(0.002, -0.004, 0.05);
  fore.rotation.set(0.5, -0.12, 0);
  hand.add(fore);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.2, 24), skin);
  wrist.rotation.x = Math.PI / 2; wrist.scale.set(1.3, 1, 0.68); wrist.position.z = 0.09;
  fore.add(wrist);
  const ulna = blob(skin, 0.009, 0.007, 0.009, [-0.031, -0.002, 0.012], [0, 0, 0], fore); // Handgelenkknöchel (Elle)
  const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.3, 28), sleeveMat);
  sl.rotation.x = Math.PI / 2; sl.position.z = 0.32;
  fore.add(sl);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.009, 10, 28), cuffMat);
  cuff.position.z = 0.172;
  fore.add(cuff);

  /**
   * 0 = Handfläche nach oben (wie beim Halten von Packs), 1 = Handrücken nach oben (leere Hand).
   * Die Hand dreht sich dabei wie ein echter rechter Unterarm (Daumen geht oben nach innen),
   * der Ärmel bleibt liegen; die leere Hand sinkt locker etwas ab und neigt sich leicht.
   */
  let base, basePos;
  hand.userData.setBack = (v) => {
    if (!base) { base = hand.rotation.clone(); basePos = hand.position.clone(); }
    const e = v * v * (3 - 2 * v); // weich ein- und auslaufen
    top.rotation.set(0, 0, Math.PI * e);
    // Handrücken zur Kamera kippen (sonst sieht man ihn nur von der Kante) und etwas anheben
    tb.rotation.set(0.22 + 0.1 * e, -0.72 + 0.3 * e, -0.5 + 0.15 * e); // Daumen liegt locker näher an der Hand
    hand.rotation.x = base.x + 0.5 * e;
    hand.rotation.y = base.y - 0.2 * e;
    hand.position.y = basePos.y + 0.028 * e;
    hand.position.x = basePos.x - 0.01 * e;
    fore.rotation.z = Math.PI * 0.25 * e; // Unterarm dreht ein Stück mit
    ulna.position.set(-0.031 + 0.06 * e, -0.002 + 0.012 * e, 0.012); // Ellenknöchel liegt dann oben außen
  };

  // Rund 70 Einzelteile zu wenigen Meshes mit Gelenken (Hand, Finger, Daumen, Unterarm) zusammenfassen
  return skinRig(hand, [hand, top, tb, fore], [ulna]);
}
