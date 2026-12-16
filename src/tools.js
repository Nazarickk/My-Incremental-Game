// Werkzeug-Modelle für die Ich-Perspektive: Booster-Staubsauger und mechanische Hand.
// Beide hängen am Viewmodel (gleiche Achsen wie hand.js: Finger zeigen nach -z, oben ist +y).
import * as THREE from 'three';

const metal = new THREE.MeshStandardMaterial({ color: 0xb8c0cc, roughness: 0.35, metalness: 0.8 });
const darkMetal = new THREE.MeshStandardMaterial({ color: 0x3c4250, roughness: 0.45, metalness: 0.7 });
const rubber = new THREE.MeshStandardMaterial({ color: 0x24262e, roughness: 0.9 });
const vacBody = new THREE.MeshStandardMaterial({ color: 0x8a5cff, roughness: 0.4, metalness: 0.15 });
const vacAccent = new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: 0.5 });
const bin = new THREE.MeshStandardMaterial({ color: 0xbfe8ff, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.55 });
const warn = new THREE.MeshStandardMaterial({ color: 0xff8a2a, roughness: 0.5, emissive: 0xff5a00, emissiveIntensity: 0.4 });

function mesh(geo, mat, pos, rot = [0, 0, 0], parent) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos); m.rotation.set(...rot);
  parent.add(m);
  return m;
}

/** Handstaubsauger: Griff in der Hand, Motor-Gehäuse mit Behälter, langes Rohr mit breiter Düse nach vorne. */
export function makeVacuum() {
  const g = new THREE.Group();
  // Griff (liegt in der Hand)
  mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.11, 14), rubber, [0, 0.03, 0.0], [0.2, 0, 0], g);
  // Motor-Gehäuse über der Hand
  const body = mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.16, 20), vacBody, [0, 0.1, 0.01], [Math.PI / 2, 0, 0], g);
  mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.02, 20), vacAccent, [0, 0.1, 0.085], [Math.PI / 2, 0, 0], g);
  // durchsichtiger Behälter mit Packs drin
  mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 18), bin, [0, 0.1, -0.1], [Math.PI / 2, 0, 0], g);
  const fill = mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.07, 14), new THREE.MeshStandardMaterial({ color: 0xff6b6b, roughness: 0.6 }), [0, 0.1, -0.1], [Math.PI / 2, 0, 0], g);
  // Rohr nach vorne zur Bildmitte
  const tube = new THREE.Group(); tube.position.set(0, 0.1, -0.14); tube.rotation.set(0.12, 0.32, 0); g.add(tube);
  mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.42, 14), metal, [0, 0, -0.21], [Math.PI / 2, 0, 0], tube);
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.019, 0.004, 8, 18), darkMetal, [0, 0, -0.06 - i * 0.12], [0, 0, 0], tube);
  // breite Düse
  const nozzle = mesh(new THREE.BoxGeometry(0.13, 0.03, 0.06), vacBody, [0, -0.01, -0.44], [0.25, 0, 0], tube);
  mesh(new THREE.BoxGeometry(0.135, 0.012, 0.01), vacAccent, [0, -0.02, -0.475], [0.25, 0, 0], tube);
  g.userData = { body, fill, nozzle, tube };
  return g;
}

/** Mechanische Hand: Schiene am Unterarm, Kolben und ein Greifer mit drei Klauen über der Hand. */
export function makeMechHand() {
  const g = new THREE.Group();
  // Unterarm-Schiene
  mesh(new THREE.BoxGeometry(0.07, 0.03, 0.14), darkMetal, [0, 0.06, 0.12], [0, 0, 0], g);
  mesh(new THREE.BoxGeometry(0.075, 0.008, 0.02), warn, [0, 0.078, 0.07], [0, 0, 0], g);
  // zwei Kolben nach vorne
  for (const x of [-0.025, 0.025]) {
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.12, 10), darkMetal, [x, 0.08, 0.02], [Math.PI / 2 - 0.35, 0, 0], g);
    mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.1, 8), metal, [x, 0.1, -0.06], [Math.PI / 2 - 0.35, 0, 0], g);
  }
  // Greifer-Nabe über der Handfläche
  const head = new THREE.Group(); head.position.set(0, 0.12, -0.1); g.add(head);
  mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.03, 16), metal, [0, 0, 0], [0, 0, 0], head);
  mesh(new THREE.SphereGeometry(0.012, 12, 8), warn, [0, 0.02, 0], [0, 0, 0], head);
  // drei Klauen (Gelenk an der Nabe, kippen beim Zupacken nach innen)
  const claws = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(a) * 0.032, -0.01, Math.sin(a) * 0.032);
    pivot.rotation.y = -a + Math.PI / 2;
    head.add(pivot);
    const tilt = new THREE.Group(); pivot.add(tilt);
    mesh(new THREE.BoxGeometry(0.012, 0.06, 0.014), metal, [0, -0.03, 0.006], [0.25, 0, 0], tilt);
    mesh(new THREE.BoxGeometry(0.01, 0.035, 0.012), darkMetal, [0, -0.07, -0.006], [-0.5, 0, 0], tilt);
    claws.push(tilt);
  }
  g.userData = { head, claws };
  return g;
}
