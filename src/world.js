// Der Laden: Raum, Regale voller Packs, die vier Stationen, Tür zum 1. Stock.
import * as THREE from 'three';
import { toon, part, outline, Label } from './toon.js';
import { SHELF_COUNT, PACKS_PER_SHELF, COLORS } from './state.js';

export const ROOM = { minX: -12, maxX: 12, minZ: -10, maxZ: 10, h: 4.2 };

// Stationen in einer Reihe, Gang für Roboter bei z = -3.
export const SPOTS = {
  table: new THREE.Vector3(-4, 0, 0.5),
  grading: new THREE.Vector3(0, 0, 0.5),
  chute: new THREE.Vector3(4, 0, 0.5),
  corridorZ: -3,
  robotDrop: new THREE.Vector3(-5.7, 0, -0.55),
  openers: [[-4.9, -0.45], [-4.2, -0.45], [-3.5, -0.45], [-2.8, -0.45], [-5.8, 0.35], [-5.8, 1.0]],
  graders: [[-0.45, -0.45], [0.45, -0.45], [-1.3, 0.0], [1.3, 0.0]],
  graderPickup: new THREE.Vector3(-2.35, 0, 0.75),
  runnerPickup: new THREE.Vector3(1.35, 0, 0.95),
  runnerDrop: new THREE.Vector3(3.0, 0, 0.6),
  playerStart: new THREE.Vector3(0, 0, 7),
};

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return { tex: t, canvas: c };
}

function floorTexture() {
  return canvasTex(256, 256, (ctx, w, h) => {
    const s = w / 2;
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#f3d9a4' : '#e9c98a';
      ctx.fillRect(x * s, y * s, s, s);
    }
    ctx.strokeStyle = 'rgba(80,50,20,0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, w, h);
  }).tex;
}

function posterTexture(title, sub, hue) {
  return canvasTex(256, 360, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, `hsl(${hue},80%,65%)`);
    g.addColorStop(1, `hsl(${(hue + 60) % 360},70%,45%)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(w / 2, h * 0.42, 70, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `hsl(${hue},70%,40%)`;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 22 : 52;
      ctx.lineTo(w / 2 + Math.cos(a) * r, h * 0.42 + Math.sin(a) * r);
    }
    ctx.fill();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2b2140'; ctx.lineWidth = 8;
    ctx.font = '900 44px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.strokeText(title, w / 2, 70); ctx.fillText(title, w / 2, 70);
    ctx.font = '800 26px "Trebuchet MS", sans-serif';
    ctx.strokeText(sub, w / 2, h - 40); ctx.fillText(sub, w / 2, h - 40);
    ctx.strokeStyle = '#2b2140'; ctx.lineWidth = 12; ctx.strokeRect(0, 0, w, h);
  }).tex;
}

// Booster-Verpackung „Erwachen“ in den fünf Farben.
function packMaterials() {
  return COLORS.map((c) => {
    const { tex } = canvasTex(64, 100, (ctx, w, h) => {
      ctx.fillStyle = c.hex; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 0, w, 14); ctx.fillRect(0, h - 14, w, 14);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b2140'; ctx.font = '900 18px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('E', w / 2, h / 2 + 7);
    });
    return toon(0xffffff, { map: tex });
  });
}

const PACK_W = 0.1, PACK_H = 0.16, PACK_D = 0.035;
const COLS = 20, ROWS = 10, LEVELS = 5;
const LEVEL_H = 0.42;
export const packGeo = new THREE.BoxGeometry(PACK_W, PACK_H, PACK_D);
let PACK_MATS = null;
export function packMaterial(i = 0) { return PACK_MATS[i % PACK_MATS.length]; }

function buildShelf(idx) {
  const g = new THREE.Group();
  const W = 2.55, D = 0.6, H = LEVELS * LEVEL_H + 0.25;
  const wood = 0x9c6b4a, trim = [0xff7f50, 0x4fb3ff, 0x7ed957, 0xffc93c, 0xc77dff][idx % 5];
  part(new THREE.BoxGeometry(0.06, H, D), wood, [-W / 2, H / 2, 0], 0.02, g);
  part(new THREE.BoxGeometry(0.06, H, D), wood, [W / 2, H / 2, 0], 0.02, g);
  part(new THREE.BoxGeometry(W, H, 0.04), 0x7a5238, [0, H / 2, -D / 2], 0.02, g);
  for (let l = 0; l <= LEVELS; l++) {
    part(new THREE.BoxGeometry(W, 0.04, D), wood, [0, 0.08 + l * LEVEL_H, 0], 0.015, g);
    if (l < LEVELS) part(new THREE.BoxGeometry(W, 0.05, 0.02), trim, [0, 0.07 + l * LEVEL_H, D / 2 + 0.01], 0, g);
  }
  part(new THREE.BoxGeometry(W + 0.1, 0.25, 0.08), trim, [0, H + 0.1, D / 2 - 0.05], 0.02, g);

  // 1.000 Packs als InstancedMesh pro Farbe (5 × 200)
  const order = [];
  for (let l = LEVELS - 1; l >= 0; l--)
    for (let c = 0; c < COLS; c++)
      for (let r = 0; r < ROWS; r++) order.push([l, c, r]);
  // order = Reihenfolge des Herausnehmens; das zuletzt genommene Pack ist Instanz 0.
  order.reverse();
  const meshes = PACK_MATS.map((m) => {
    const im = new THREE.InstancedMesh(packGeo, m, PACKS_PER_SHELF);
    im.count = 0;
    g.add(im);
    return im;
  });
  const slots = []; // slot k -> [meshIndex, instanceIndex]
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const pos = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  order.forEach(([l, c, r], k) => {
    const mi = (c + l * 3 + idx) % meshes.length;
    const im = meshes[mi];
    e.set((Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.05);
    q.setFromEuler(e);
    pos.set((c - (COLS - 1) / 2) * 0.118, 0.1 + l * LEVEL_H + PACK_H / 2 + 0.005, D / 2 - 0.06 - r * 0.048);
    m4.compose(pos, q, one);
    im.setMatrixAt(im.count, m4);
    slots.push([mi, im.count]);
    im.count++;
  });
  meshes.forEach((im) => { im.instanceMatrix.needsUpdate = true; im.userData.total = im.count; });

  const hit = new THREE.Mesh(new THREE.BoxGeometry(W, H, D + 0.3), new THREE.MeshBasicMaterial());
  hit.visible = false;
  hit.position.set(0, H / 2, 0.15);
  hit.userData = { kind: 'shelf', idx };
  g.add(hit);
  return { group: g, meshes, slots, hit };
}

/** Sichtbare Packs im Regal = verbleibende Packs. */
export function setShelfCount(shelf, remaining) {
  if (shelf.shown === remaining) return;
  shelf.shown = remaining;
  const counts = shelf.meshes.map(() => 0);
  for (let k = 0; k < remaining; k++) counts[shelf.slots[k][0]]++;
  shelf.meshes.forEach((im, i) => { im.count = counts[i]; });
}

function boxCollider(x, z, hw, hd) {
  return { minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd };
}

export function buildWorld(scene) {
  PACK_MATS = packMaterials();
  const hits = [];
  const colliders = [];

  // ---------- Raum ----------
  const ft = floorTexture();
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
  ft.repeat.set(12, 10);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), toon(0xffffff, { map: ft }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), toon(0xfff3e0));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = ROOM.h;
  scene.add(ceil);
  const wallMat = toon(0xbfe3ff);
  const sideMat = toon(0xffd6e7);
  const walls = [
    [24, [0, ROOM.h / 2, -10], 0, wallMat],
    [24, [0, ROOM.h / 2, 10], Math.PI, wallMat],
    [20, [-12, ROOM.h / 2, 0], Math.PI / 2, sideMat],
    [20, [12, ROOM.h / 2, 0], -Math.PI / 2, sideMat],
  ];
  for (const [w, p, ry, m] of walls) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, ROOM.h), m);
    wall.position.set(...p); wall.rotation.y = ry; scene.add(wall);
    const base = part(new THREE.BoxGeometry(w, 0.18, 0.06), 0x6a4c93, [0, -ROOM.h / 2 + 0.09, 0.03], 0, wall);
    base.raycast = () => {};
  }
  // Deckenlampen
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfffbe6 });
  for (let x = -8; x <= 8; x += 8) for (let z = -6; z <= 6; z += 6) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 24), lampMat);
    l.position.set(x, ROOM.h - 0.05, z); outline(l, 0.03); scene.add(l);
  }
  // Poster
  const posters = [
    ['ERWACHEN', 'Jetzt neu!', 20, [-11.95, 2.6, 4.5], Math.PI / 2],
    ['SCHATTEN-', 'REICH bald!', 260, [11.95, 2.6, 4.5], -Math.PI / 2],
    ['FOILS!', '1 zu 6', 180, [-4, 2.4, 9.95], Math.PI],
    ['MYTHIC', 'Jagd!', 320, [4, 2.4, 9.95], Math.PI],
  ];
  for (const [t, s, hue, p, ry] of posters) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.55), toon(0xffffff, { map: posterTexture(t, s, hue) }));
    m.position.set(...p); m.rotation.y = ry; scene.add(m);
  }

  // ---------- Regale ----------
  const shelfPlaces = [
    [-9.3, -9.62, 0], [-6.55, -9.62, 0], [6.55, -9.62, 0], [9.3, -9.62, 0],
    [-11.62, -6.0, Math.PI / 2], [-11.62, -3.2, Math.PI / 2], [-11.62, 3.0, Math.PI / 2],
    [11.62, -6.0, -Math.PI / 2], [11.62, -3.2, -Math.PI / 2], [11.62, 3.0, -Math.PI / 2],
  ];
  const shelves = [];
  for (let i = 0; i < SHELF_COUNT; i++) {
    const [x, z, ry] = shelfPlaces[i];
    const s = buildShelf(i);
    s.group.position.set(x, 0, z);
    s.group.rotation.y = ry;
    scene.add(s.group);
    s.group.updateMatrixWorld(true);
    s.front = new THREE.Vector3(0, 0, 1.05).applyMatrix4(s.group.matrixWorld);
    s.idx = i;
    hits.push(s.hit);
    const across = Math.abs(ry) > 0.1;
    colliders.push(across ? boxCollider(x, z, 0.4, 1.35) : boxCollider(x, z, 1.35, 0.4));
    shelves.push(s);
  }

  // ---------- Öffnungstisch ----------
  const T = SPOTS.table;
  const table = new THREE.Group(); table.position.copy(T); scene.add(table);
  part(new THREE.BoxGeometry(2.5, 0.12, 1.1), 0xd4955c, [0, 0.86, 0], 0.025, table);
  for (const [x, z] of [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]])
    part(new THREE.CylinderGeometry(0.06, 0.05, 0.82, 10), 0x8a5a34, [x, 0.41, z], 0.015, table);
  part(new THREE.BoxGeometry(2.5, 0.08, 0.05), 0xff7f50, [0, 0.82, 0.56], 0, table);
  // Packstapel (links) auf dem Tisch
  const pileMeshes = PACK_MATS.map((m) => { const im = new THREE.InstancedMesh(packGeo, m, 20); im.count = 0; table.add(im); return im; });
  const pileSlots = [];
  {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    for (let k = 0; k < 100; k++) {
      const layer = Math.floor(k / 12), i = k % 12;
      e.set(-Math.PI / 2, 0, (Math.random() - 0.5) * 0.8);
      q.setFromEuler(e);
      p.set(-1.0 + (i % 4) * 0.17 + (Math.random() - 0.5) * 0.04, 0.94 + layer * 0.037, -0.3 + Math.floor(i / 4) * 0.2);
      m4.compose(p, q, one);
      const mi = k % pileMeshes.length;
      const im = pileMeshes[mi];
      const slot = pileSlots.filter((s) => s[0] === mi).length;
      im.setMatrixAt(slot, m4);
      pileSlots.push([mi, slot]);
    }
    pileMeshes.forEach((im) => { im.instanceMatrix.needsUpdate = true; });
  }
  // Ablage (rechts vorne)
  part(new THREE.BoxGeometry(0.8, 0.05, 0.55), 0x7ed6c0, [0.75, 0.945, 0.2], 0.015, table);
  const trayPile = part(new THREE.BoxGeometry(0.3, 1, 0.42), 0xfffdf5, [0.75, 0.97, 0.2], 0.01, table);
  trayPile.visible = false;
  // Hitboxen
  const tableHit = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 1.2), new THREE.MeshBasicMaterial());
  tableHit.visible = false; tableHit.position.set(-0.45, 1.05, 0); tableHit.userData = { kind: 'table' }; table.add(tableHit);
  const trayHit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 1.2), new THREE.MeshBasicMaterial());
  trayHit.visible = false; trayHit.position.set(0.8, 1.05, 0); trayHit.userData = { kind: 'tray' }; table.add(trayHit);
  hits.push(tableHit, trayHit);
  colliders.push(boxCollider(T.x, T.z, 1.3, 0.6));
  const tableLabel = new Label(2.2, 0.5); tableLabel.sprite.position.set(0, 2.15, 0); table.add(tableLabel.sprite);
  const trayLabel = new Label(1.2, 0.35, { bg: '#d9fff4' }); trayLabel.sprite.position.set(0.8, 1.55, 0.3); table.add(trayLabel.sprite);
  // Pack, das gerade geöffnet wird
  const openingPack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.06), packMaterial(0));
  outline(openingPack, 0.012);
  openingPack.position.set(-0.2, 1.25, 0.25); openingPack.visible = false; table.add(openingPack);

  // ---------- Grading-Station ----------
  const G = SPOTS.grading;
  const grading = new THREE.Group(); grading.position.copy(G); scene.add(grading);
  part(new THREE.BoxGeometry(1.9, 0.82, 1.0), 0x6a7fdb, [0, 0.41, 0], 0.025, grading);
  part(new THREE.BoxGeometry(2.0, 0.08, 1.1), 0xf7f1e3, [0, 0.86, 0], 0.02, grading);
  // Lampe
  part(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), 0x2b2140, [-0.15, 1.25, -0.35], 0, grading);
  const shade = part(new THREE.ConeGeometry(0.2, 0.22, 16, 1, true), 0xffc93c, [-0.15, 1.6, -0.25], 0.015, grading);
  shade.rotation.x = -0.6;
  // Lupe
  const lens = part(new THREE.TorusGeometry(0.16, 0.035, 8, 24), 0xff5d8f, [-0.05, 1.15, 0.05], 0.012, grading);
  lens.rotation.x = -1.1;
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), new THREE.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0.45 }));
  lens.add(glass);
  // Stempel
  const stamp = new THREE.Group(); stamp.position.set(0.35, 0.95, 0.15); grading.add(stamp);
  part(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 10), 0x8a5a34, [0, 0.2, 0], 0.012, stamp);
  part(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 14), 0x7ed957, [0, 0.06, 0], 0.012, stamp);
  // Kartenstapel
  const gradeInPile = part(new THREE.BoxGeometry(0.3, 1, 0.42), 0xfffdf5, [-0.55, 0.92, 0.15], 0.01, grading);
  gradeInPile.visible = false;
  part(new THREE.BoxGeometry(0.6, 0.05, 0.55), 0xffe066, [0.65, 0.92, 0.2], 0.015, grading);
  const gradedPile = part(new THREE.BoxGeometry(0.3, 1, 0.42), 0xd8ffd0, [0.65, 0.95, 0.2], 0.01, grading);
  gradedPile.visible = false;
  const gradingHit = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.8, 1.2), new THREE.MeshBasicMaterial());
  gradingHit.visible = false; gradingHit.position.set(-0.35, 1.1, 0); gradingHit.userData = { kind: 'grading' }; grading.add(gradingHit);
  const gradedHit = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.8, 1.2), new THREE.MeshBasicMaterial());
  gradedHit.visible = false; gradedHit.position.set(0.65, 1.1, 0); gradedHit.userData = { kind: 'graded' }; grading.add(gradedHit);
  hits.push(gradingHit, gradedHit);
  colliders.push(boxCollider(G.x, G.z, 1.0, 0.55));
  const gradingLabel = new Label(2.2, 0.5, { bg: '#e3e8ff' }); gradingLabel.sprite.position.set(0, 2.15, 0); grading.add(gradingLabel.sprite);
  const gradedLabel = new Label(1.3, 0.35, { bg: '#eaffe0' }); gradedLabel.sprite.position.set(0.65, 1.55, 0.3); grading.add(gradedLabel.sprite);

  // ---------- Schacht ----------
  const C = SPOTS.chute;
  const chute = new THREE.Group(); chute.position.copy(C); scene.add(chute);
  part(new THREE.CylinderGeometry(0.55, 0.65, 0.6, 24), 0x5b6b8c, [0, 0.3, 0], 0.025, chute);
  const funnel = part(new THREE.CylinderGeometry(0.85, 0.5, 0.6, 28, 1, true), toon(0xffc93c, { side: THREE.DoubleSide }), [0, 0.9, 0], 0.025, chute);
  part(new THREE.TorusGeometry(0.85, 0.06, 10, 32), 0xff5d8f, [0, 1.2, 0], 0.015, chute).rotation.x = Math.PI / 2;
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0x1d1630 }));
  hole.rotation.x = -Math.PI / 2; hole.position.y = 0.62; chute.add(hole);
  for (let i = 0; i < 3; i++) {
    const band = part(new THREE.CylinderGeometry(0.66, 0.66, 0.06, 24, 1, true), 0xffffff, [0, 0.12 + i * 0.18, 0], 0, chute);
    band.material = toon(i % 2 ? 0xff5d8f : 0xffffff, { side: THREE.DoubleSide });
  }
  const chuteLabel = new Label(1.6, 0.5, { bg: '#fff0b3' }); chuteLabel.sprite.position.set(0, 2.05, 0); chute.add(chuteLabel.sprite);
  chuteLabel.set('SCHACHT  $');
  const chuteHit = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.7, 1.5, 12), new THREE.MeshBasicMaterial());
  chuteHit.visible = false; chuteHit.position.y = 0.75; chuteHit.userData = { kind: 'chute' }; chute.add(chuteHit);
  hits.push(chuteHit);
  colliders.push(boxCollider(C.x, C.z, 0.85, 0.85));
  funnel.userData.spin = true;

  // ---------- Upgrade-Terminal ----------
  const term = new THREE.Group(); term.position.set(-3.2, 0, 6.2); term.rotation.y = 0.6; scene.add(term);
  part(new THREE.BoxGeometry(0.7, 1.1, 0.5), 0x4fb3ff, [0, 0.55, 0], 0.025, term);
  const screenBox = part(new THREE.BoxGeometry(0.9, 0.6, 0.12), 0x2b2140, [0, 1.4, 0], 0.025, term);
  screenBox.rotation.x = -0.25;
  const { tex: scrTex } = canvasTex(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#1f6f5c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#b6ffe9'; ctx.font = '900 40px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('UPGRADES', w / 2, 70);
    ctx.font = '700 24px "Trebuchet MS", sans-serif'; ctx.fillText('klicken oder [U]', w / 2, 115);
  });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ map: scrTex }));
  scr.position.z = 0.065; screenBox.add(scr);
  const termHit = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 0.8), new THREE.MeshBasicMaterial());
  termHit.visible = false; termHit.position.y = 1; termHit.userData = { kind: 'terminal' }; term.add(termHit);
  hits.push(termHit);
  colliders.push(boxCollider(-3.2, 6.2, 0.5, 0.5));

  // ---------- Tür zum 1. Stock + Riesen-Zähler ----------
  const door = new THREE.Group(); door.position.set(0, 0, -9.95); scene.add(door);
  part(new THREE.BoxGeometry(0.25, 2.9, 0.3), 0x6a4c93, [-1.25, 1.45, 0], 0.02, door);
  part(new THREE.BoxGeometry(0.25, 2.9, 0.3), 0x6a4c93, [1.25, 1.45, 0], 0.02, door);
  part(new THREE.BoxGeometry(2.75, 0.25, 0.3), 0x6a4c93, [0, 2.95, 0], 0.02, door);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.85), toon(0x3a2f5c));
  dark.position.set(0, 1.42, -0.02); door.add(dark);
  // Treppe dahinter (angedeutet)
  for (let i = 0; i < 6; i++) part(new THREE.BoxGeometry(2.2, 0.2, 0.4), 0xb08968, [0, 0.1 + i * 0.22, 0.1 - i * 0.0], 0, door).position.z = 0.02 + 0;
  const gate = new THREE.Group(); door.add(gate);
  for (let i = -4; i <= 4; i++) part(new THREE.CylinderGeometry(0.035, 0.035, 2.8, 8), 0xc0c6d8, [i * 0.25, 1.4, 0.12], 0.012, gate);
  part(new THREE.BoxGeometry(2.3, 0.08, 0.06), 0xc0c6d8, [0, 2.2, 0.12], 0.012, gate);
  part(new THREE.BoxGeometry(2.3, 0.08, 0.06), 0xc0c6d8, [0, 0.6, 0.12], 0.012, gate);
  const lock = part(new THREE.BoxGeometry(0.35, 0.3, 0.12), 0xffc93c, [0, 1.35, 0.2], 0.015, gate);
  part(new THREE.TorusGeometry(0.11, 0.035, 8, 16, Math.PI), 0xc0c6d8, [0, 0.16, 0], 0.01, lock);
  const doorLabel = new Label(1.6, 0.45, { bg: '#ffe0f0' }); doorLabel.sprite.position.set(0, 3.45, 0.3); door.add(doorLabel.sprite);
  const doorHit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.9, 0.6), new THREE.MeshBasicMaterial());
  doorHit.visible = false; doorHit.position.set(0, 1.45, 0.2); doorHit.userData = { kind: 'door' }; door.add(doorHit);
  hits.push(doorHit);

  const counter = canvasTex(1024, 200, () => {});
  const counterMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.29), new THREE.MeshBasicMaterial({ map: counter.tex, transparent: true }));
  counterMesh.position.set(0, 2.15, -9.9);
  counterMesh.position.y = ROOM.h - 0.25 - 0.65 + 0.3;
  scene.add(counterMesh);
  const counterSign = {
    value: null,
    set(n, text) {
      if (n === this.value) return;
      this.value = n;
      const ctx = counter.canvas.getContext('2d');
      const W = 1024, H = 200;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#2b2140'; ctx.beginPath(); ctx.roundRect(8, 8, W - 16, H - 16, 40); ctx.fill();
      ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.roundRect(22, 22, W - 44, H - 44, 30); ctx.fill();
      ctx.fillStyle = '#2b2140'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 92px "Trebuchet MS", sans-serif';
      ctx.fillText(text, W / 2, H / 2 + 4);
      counter.tex.needsUpdate = true;
    },
  };
  // Tür-Schild unter dem Zähler leicht nach unten verschieben
  doorLabel.sprite.position.y = 3.15 - 0.0;
  counterMesh.position.y = 3.75;
  colliders.push(boxCollider(0, -9.9, 1.4, 0.3));

  return {
    hits, colliders, shelves,
    table: { group: table, pileMeshes, pileSlots, trayPile, label: tableLabel, trayLabel, openingPack, shown: -1 },
    grading: { group: grading, inPile: gradeInPile, outPile: gradedPile, label: gradingLabel, outLabel: gradedLabel, stamp, lens },
    chute: { group: chute, label: chuteLabel, funnel },
    door: { group: door, gate, label: doorLabel },
    counterSign,
  };
}

export function setTablePile(table, n) {
  const shown = Math.min(n, table.pileSlots.length);
  if (shown === table.shown) return;
  table.shown = shown;
  const counts = table.pileMeshes.map(() => 0);
  for (let k = 0; k < shown; k++) counts[table.pileSlots[k][0]]++;
  table.pileMeshes.forEach((im, i) => { im.count = counts[i]; });
}

export function setCardPile(mesh, n) {
  if (n <= 0) { mesh.visible = false; return; }
  mesh.visible = true;
  const h = Math.min(0.5, 0.004 + n * 0.0012);
  mesh.scale.y = h;
  mesh.position.y = 0.92 + h / 2 + 0.03;
}
