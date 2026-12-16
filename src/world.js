// Der Laden: Raum, Regale voller Packs, die vier Stationen, Tür zum 1. Stock.
// v2: stilisiert-realistisch (PBR-Materialien, prozedurale Texturen, Schatten, mehr Deko).
import * as THREE from 'three';
import { toon, part, outline, Label, metal, plastic, roundBox } from './toon.js';
import { canvasTex, rng, wood, floorTiles, paint, ceilingTiles, pegboard, priceStrip, packArt, cardboard, cuttingMat, hazard, streetView } from './textures.js';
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

// ---------- Materialien ----------
let M = null;
function materials() {
  const tile = floorTiles([6, 5]);
  const wallBack = paint('#9cc7d9', 5, [6, 1]);
  const wallSide = paint('#f2dcc2', 6, [5, 1]);
  const ceil = ceilingTiles([40, 34]);
  const oak = wood('#b9824f', 3, [1, 1]);
  const darkWood = wood('#6e4a32', 8, [2, 1]);
  return {
    floor: toon(0xffffff, { map: tile.map, bumpMap: tile.bumpMap, bumpScale: 1.2, roughness: 0.42 }),
    wallBack: toon(0xffffff, { map: wallBack.map, bumpMap: wallBack.bumpMap, bumpScale: 0.6, roughness: 0.9 }),
    wallSide: toon(0xffffff, { map: wallSide.map, bumpMap: wallSide.bumpMap, bumpScale: 0.6, roughness: 0.9 }),
    wainscot: toon(0xffffff, { map: darkWood.map, bumpMap: darkWood.bumpMap, bumpScale: 1, roughness: 0.55 }),
    ceiling: toon(0xffffff, { map: ceil.map, bumpMap: ceil.bumpMap, bumpScale: 0.8, roughness: 0.95 }),
    oak: toon(0xffffff, { map: oak.map, bumpMap: oak.bumpMap, bumpScale: 1, roughness: 0.5 }),
    steel: metal(0xb7bdc7, 0.35),
    darkSteel: metal(0x4d5562, 0.45),
    chrome: metal(0xe8ecf2, 0.15),
    gold: metal(0xe2b13c, 0.3),
    rubber: toon(0x2a2a30, { roughness: 0.9 }),
    lightPanel: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6e4, emissiveIntensity: 1.6, roughness: 1 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: 0.05, metalness: 0, transmission: 0, transparent: true, opacity: 0.22, depthWrite: false }),
  };
}

// Booster-Verpackung „Erwachen“ in den fünf Farben (Vorder-/Rückseite mit Motiv, Ränder als Folie).
function packMaterials() {
  return COLORS.map((c, i) => {
    const art = toon(0xffffff, { map: packArt(c.hex, i), roughness: 0.35, metalness: 0.12 });
    const edge = toon(new THREE.Color(c.hex).multiplyScalar(0.85).getHex(), { roughness: 0.35, metalness: 0.2 });
    const crimp = toon(0xdedede, { roughness: 0.3, metalness: 0.7 });
    return [edge, edge, crimp, crimp, art, art];
  });
}

function posterTexture(title, sub, hue) {
  return canvasTex(256, 360, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, `hsl(${hue},70%,62%)`);
    g.addColorStop(1, `hsl(${(hue + 60) % 360},60%,32%)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // Kreatur-Silhouette wie auf den Packs
    ctx.fillStyle = 'rgba(20,10,30,0.45)';
    ctx.beginPath(); ctx.ellipse(w / 2, h * 0.55, 60, 80, 0, 0, 7); ctx.ellipse(w / 2, h * 0.32, 34, 32, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w / 2 - 40, h * 0.48); ctx.quadraticCurveTo(10, h * 0.25, 20, h * 0.7); ctx.closePath();
    ctx.moveTo(w / 2 + 40, h * 0.48); ctx.quadraticCurveTo(w - 10, h * 0.25, w - 20, h * 0.7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6b0'; ctx.beginPath(); ctx.arc(w / 2 - 12, h * 0.32, 5, 0, 7); ctx.arc(w / 2 + 12, h * 0.32, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#241a30'; ctx.lineWidth = 7;
    ctx.font = '900 42px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.strokeText(title, w / 2, 62); ctx.fillText(title, w / 2, 62);
    ctx.font = '800 26px "Trebuchet MS", sans-serif';
    ctx.strokeText(sub, w / 2, h - 34); ctx.fillText(sub, w / 2, h - 34);
    // leichtes Papier-Korn
    const rand = rng(hue);
    for (let i = 0; i < 1500; i++) { ctx.fillStyle = `rgba(255,255,255,${rand() * 0.06})`; ctx.fillRect(rand() * w, rand() * h, 2, 2); }
  }).tex;
}

function headerSign(text, accent) {
  return canvasTex(512, 64, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, accent); g.addColorStop(1, '#' + new THREE.Color(accent).multiplyScalar(0.7).getHexString());
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(0, 0, w, 5);
    ctx.fillStyle = '#fff'; ctx.font = '900 34px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowOffsetY = 2; ctx.shadowBlur = 3;
    ctx.fillText(text, w / 2, h / 2 + 2);
  }).tex;
}

const PACK_W = 0.1, PACK_H = 0.16, PACK_D = 0.035;
const COLS = 20, ROWS = 10, LEVELS = 5;
const LEVEL_H = 0.42;
export const packGeo = new THREE.BoxGeometry(PACK_W, PACK_H, PACK_D);
let PACK_MATS = null;
export function packMaterial(i = 0) { return PACK_MATS[i % PACK_MATS.length]; }

const ACCENTS = ['#e8573f', '#3d8fd6', '#4caf62', '#e6a92a', '#8e5fd6'];
function buildShelf(idx) {
  const g = new THREE.Group();
  const W = 2.55, D = 0.6, H = LEVELS * LEVEL_H + 0.25;
  const accent = ACCENTS[idx % 5];
  // Sockel, Stützen, Lochwand
  part(new THREE.BoxGeometry(W, 0.1, D), M.darkSteel, [0, 0.05, 0], 0.01, g);
  for (const x of [-W / 2, W / 2]) {
    part(new THREE.BoxGeometry(0.05, H + 0.1, 0.05), M.steel, [x, (H + 0.1) / 2, -D / 2 + 0.03], 0.01, g);
    part(new THREE.BoxGeometry(0.04, H, D), M.steel, [x, H / 2, 0], 0.01, g);
  }
  const pegMat = toon(0xffffff, { map: pegboard(), roughness: 0.8 });
  part(new THREE.BoxGeometry(W, H, 0.03), pegMat, [0, H / 2, -D / 2], 0.01, g);
  const stripMat = toon(0xffffff, { map: priceStrip(accent, idx * 7 + 1), roughness: 0.4 });
  for (let l = 0; l <= LEVELS; l++) {
    part(new THREE.BoxGeometry(W - 0.04, 0.025, D - 0.04), M.steel, [0, 0.09 + l * LEVEL_H, 0], 0.008, g);
    if (l < LEVELS) {
      const strip = part(new THREE.BoxGeometry(W - 0.04, 0.045, 0.012), stripMat, [0, 0.075 + l * LEVEL_H, D / 2 - 0.01], 0, g);
      strip.material = [M.steel, M.steel, M.steel, M.steel, stripMat, M.steel];
    }
  }
  // Kopfschild
  const sign = part(new THREE.BoxGeometry(W + 0.06, 0.26, 0.05), M.steel, [0, H + 0.2, -D / 2 + 0.06], 0.012, g);
  const signTex = headerSign(['ERWACHEN · BOOSTER', 'NEUHEITEN', 'DRAFT-PACKS', 'SAMMLER-ECKE', 'BESTSELLER'][idx % 5], accent);
  sign.material = [M.steel, M.steel, M.steel, M.steel, toon(0xffffff, { map: signTex, roughness: 0.45 }), M.steel];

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
    im.castShadow = true; im.receiveShadow = true;
    g.add(im);
    return im;
  });
  const slots = []; // slot k -> [meshIndex, instanceIndex]
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const pos = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  const rand = rng(idx + 50);
  order.forEach(([l, c, r], k) => {
    const mi = (c + l * 3 + idx) % meshes.length;
    const im = meshes[mi];
    // vordere Reihe leicht nach hinten gekippt, wie in einer echten Auslage
    e.set((rand() - 0.5) * 0.05 - (r === 0 ? 0.08 : 0.03), (rand() - 0.5) * 0.08, (rand() - 0.5) * 0.04);
    q.setFromEuler(e);
    pos.set((c - (COLS - 1) / 2) * 0.118 + (rand() - 0.5) * 0.006, 0.105 + l * LEVEL_H + PACK_H / 2, D / 2 - 0.06 - r * 0.048);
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

// ---------- Deko ----------
function cardboardBox(w, h, d, seed, label) {
  const side = toon(0xffffff, { map: cardboard(seed, label), roughness: 0.95 });
  const top = toon(0xffffff, { map: cardboard(seed + 1), roughness: 0.95 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, top, side, side]);
  outline(m, 0.012);
  return m;
}

function plant(scale = 1) {
  const g = new THREE.Group();
  part(new THREE.CylinderGeometry(0.22, 0.17, 0.4, 20), toon(0xc4643f, { roughness: 0.8 }), [0, 0.2, 0], 0.015, g);
  part(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20), toon(0x4a3426, { roughness: 1 }), [0, 0.39, 0], 0, g);
  const leaf = toon(0x3f8f4a, { roughness: 0.55, side: THREE.DoubleSide });
  const leafDark = toon(0x2e6e3a, { roughness: 0.55, side: THREE.DoubleSide });
  const rand = rng(Math.floor(scale * 100));
  for (let i = 0; i < 11; i++) {
    const stem = new THREE.Group();
    stem.position.y = 0.38;
    stem.rotation.set(0.35 + rand() * 0.55, (i / 11) * Math.PI * 2 + rand() * 0.4, 0, 'YXZ');
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6), i % 2 ? leaf : leafDark);
    l.scale.set(0.55, 0.12, 1.6);
    l.position.set(0, 0.32 + rand() * 0.25, 0);
    l.rotation.x = 0.8;
    stem.add(l);
    part(new THREE.CylinderGeometry(0.008, 0.01, 0.45, 5), leafDark, [0, 0.18, 0], 0, stem);
    g.add(stem);
  }
  g.scale.setScalar(scale);
  return g;
}

function ceilingLight() {
  const g = new THREE.Group();
  part(new THREE.BoxGeometry(1.25, 0.06, 0.62), M.steel, [0, 0, 0], 0.01, g);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.02, 0.52), M.lightPanel);
  panel.position.y = -0.035; g.add(panel);
  return g;
}

export function buildWorld(scene) {
  M = materials();
  PACK_MATS = packMaterials();
  const hits = [];
  const colliders = [];

  // ---------- Raum ----------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), M.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), M.ceiling);
  ceil.rotation.x = Math.PI / 2; ceil.position.y = ROOM.h;
  scene.add(ceil);
  const WAIN = 1.05;
  const walls = [
    [24, [0, 0, -10], 0, M.wallBack],
    [24, [0, 0, 10], Math.PI, M.wallBack],
    [20, [-12, 0, 0], Math.PI / 2, M.wallSide],
    [20, [12, 0, 0], -Math.PI / 2, M.wallSide],
  ];
  for (const [w, p, ry, m] of walls) {
    const wall = new THREE.Group();
    wall.position.set(...p); wall.rotation.y = ry; scene.add(wall);
    const upper = new THREE.Mesh(new THREE.PlaneGeometry(w, ROOM.h - WAIN), m);
    upper.position.y = WAIN + (ROOM.h - WAIN) / 2; upper.receiveShadow = true; wall.add(upper);
    // Holzvertäfelung unten, Abschlussleiste, Fußleiste, Deckenleiste
    const wain = new THREE.Mesh(new THREE.BoxGeometry(w, WAIN, 0.04), M.wainscot);
    wain.position.set(0, WAIN / 2, 0.02); wain.receiveShadow = true; wall.add(wain);
    part(new THREE.BoxGeometry(w, 0.06, 0.07), M.oak, [0, WAIN, 0.035], 0, wall);
    part(new THREE.BoxGeometry(w, 0.12, 0.06), toon(0x3b2c24, { roughness: 0.6 }), [0, 0.06, 0.05], 0, wall);
    part(new THREE.BoxGeometry(w, 0.1, 0.08), toon(0xf4efe6, { roughness: 0.8 }), [0, ROOM.h - 0.05, 0.04], 0, wall);
    // Vertäfelungs-Rahmen
    for (let x = -w / 2 + 0.6; x < w / 2 - 0.3; x += 1.2)
      part(new THREE.BoxGeometry(0.03, WAIN - 0.25, 0.015), M.oak, [x, WAIN / 2 + 0.03, 0.05], 0, wall);
    wall.traverse((o) => { o.raycast = () => {}; });
  }
  // Deckenleuchten (Rasterleuchten)
  for (let x = -9; x <= 9; x += 4.5) for (let z = -7.5; z <= 7.5; z += 3.75) {
    const l = ceilingLight(); l.position.set(x, ROOM.h - 0.03, z); scene.add(l);
  }
  // Poster
  const posters = [
    ['ERWACHEN', 'Jetzt neu!', 20, [-11.97, 2.55, 6.6], Math.PI / 2],
    ['SCHATTEN-', 'REICH bald!', 260, [11.97, 2.55, 6.6], -Math.PI / 2],
    ['FOILS!', '1 zu 6', 180, [-4, 2.4, 9.97], Math.PI],
    ['MYTHIC', 'Jagd!', 320, [4, 2.4, 9.97], Math.PI],
  ];
  for (const [t, s, hue, p, ry] of posters) {
    const g = new THREE.Group(); g.position.set(...p); g.rotation.y = ry; scene.add(g);
    part(new THREE.BoxGeometry(1.2, 1.65, 0.03), toon(0x2d2a2e, { roughness: 0.4 }), [0, 0, 0], 0, g);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.55), toon(0xffffff, { map: posterTexture(t, s, hue), roughness: 0.35 }));
    m.position.z = 0.02; g.add(m);
  }
  // Fenster zur Straße (Vorderwand) und Eingangstür
  const street = new THREE.MeshBasicMaterial({ map: streetView() });
  for (const x of [-8.2, 8.2]) {
    const g = new THREE.Group(); g.position.set(x, 2.05, 9.98); g.rotation.y = Math.PI; scene.add(g);
    const view = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.7), street); view.position.z = -0.01; g.add(view);
    part(new THREE.BoxGeometry(3.4, 0.12, 0.14), M.darkSteel, [0, 0.9, 0.05], 0.01, g);
    part(new THREE.BoxGeometry(3.4, 0.16, 0.3), M.darkSteel, [0, -0.9, 0.1], 0.01, g);
    for (const fx of [-1.65, 0, 1.65]) part(new THREE.BoxGeometry(0.1, 1.8, 0.14), M.darkSteel, [fx, 0, 0.05], 0.01, g);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.7), M.glass); pane.position.z = 0.03; g.add(pane);
  }
  {
    const g = new THREE.Group(); g.position.set(0, 0, 9.98); g.rotation.y = Math.PI; scene.add(g);
    const view = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.6), street); view.position.set(0, 1.3, -0.01); g.add(view);
    for (const fx of [-1.05, 0, 1.05]) part(new THREE.BoxGeometry(0.1, 2.7, 0.14), M.darkSteel, [fx, 1.35, 0.05], 0.01, g);
    part(new THREE.BoxGeometry(2.2, 0.12, 0.14), M.darkSteel, [0, 2.66, 0.05], 0.01, g);
    for (const fx of [-0.15, 0.15]) part(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8), M.chrome, [fx, 1.1, 0.16], 0, g);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.6), M.glass); pane.position.set(0, 1.3, 0.03); g.add(pane);
    // Fußmatte
    const mat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.015, 1.2), toon(0x5a4740, { roughness: 1 }));
    mat.position.set(0, 0.008, -0.8); mat.receiveShadow = true; g.add(mat);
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
  part(roundBox(2.5, 0.07, 1.1, 0.025), M.oak, [0, 0.885, 0], 0.02, table);
  part(new THREE.BoxGeometry(2.36, 0.08, 0.96), M.darkSteel, [0, 0.81, 0], 0, table);
  for (const [x, z] of [[-1.15, -0.47], [1.15, -0.47], [-1.15, 0.47], [1.15, 0.47]]) {
    part(new THREE.BoxGeometry(0.05, 0.82, 0.05), M.darkSteel, [x, 0.41, z], 0.01, table);
    part(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 10), M.rubber, [x, 0.01, z], 0, table);
  }
  part(new THREE.BoxGeometry(2.3, 0.03, 0.03), M.darkSteel, [0, 0.15, -0.47], 0, table);
  part(new THREE.BoxGeometry(2.3, 0.03, 0.03), M.darkSteel, [0, 0.15, 0.47], 0, table);
  // Schneidematte unter dem Packstapel
  part(new THREE.BoxGeometry(1.0, 0.006, 0.8), toon(0xffffff, { map: cuttingMat(), roughness: 0.7 }), [-0.75, 0.923, -0.05], 0, table);
  // Teppichmesser
  const cutter = new THREE.Group(); cutter.position.set(-0.05, 0.935, 0.38); cutter.rotation.y = 0.5; table.add(cutter);
  part(roundBox(0.16, 0.025, 0.035, 0.01), plastic(0xf2c230), [0, 0, 0], 0.006, cutter);
  part(new THREE.BoxGeometry(0.04, 0.012, 0.02), M.chrome, [0.1, 0, 0], 0, cutter);
  // Packstapel (links) auf dem Tisch
  const pileMeshes = PACK_MATS.map((m) => { const im = new THREE.InstancedMesh(packGeo, m, 20); im.count = 0; im.castShadow = true; table.add(im); return im; });
  const pileSlots = [];
  {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    for (let k = 0; k < 100; k++) {
      const layer = Math.floor(k / 12), i = k % 12;
      e.set(-Math.PI / 2, 0, (Math.random() - 0.5) * 0.8);
      q.setFromEuler(e);
      p.set(-1.0 + (i % 4) * 0.17 + (Math.random() - 0.5) * 0.04, 0.944 + layer * 0.037, -0.3 + Math.floor(i / 4) * 0.2);
      m4.compose(p, q, one);
      const mi = k % pileMeshes.length;
      const im = pileMeshes[mi];
      const slot = pileSlots.filter((s) => s[0] === mi).length;
      im.setMatrixAt(slot, m4);
      pileSlots.push([mi, slot]);
    }
    pileMeshes.forEach((im) => { im.instanceMatrix.needsUpdate = true; });
  }
  // Ablage (rechts vorne): Kunststoff-Schale mit Rand
  const trayMat = plastic(0x3aa58f, 0.4);
  part(new THREE.BoxGeometry(0.8, 0.02, 0.55), trayMat, [0.75, 0.93, 0.2], 0.01, table);
  for (const [x, z, w, d] of [[0.75, -0.07, 0.8, 0.02], [0.75, 0.47, 0.8, 0.02], [0.36, 0.2, 0.02, 0.55], [1.14, 0.2, 0.02, 0.55]])
    part(new THREE.BoxGeometry(w, 0.05, d), trayMat, [x, 0.955, z], 0, table);
  const trayPile = part(new THREE.BoxGeometry(0.3, 1, 0.42), toon(0xfbf7ee, { roughness: 0.6 }), [0.75, 0.97, 0.2], 0.01, table);
  trayPile.visible = false;
  // Mülleimer für leere Verpackungen
  const bin = new THREE.Group(); bin.position.set(1.55, 0, 0.35); table.add(bin);
  part(new THREE.CylinderGeometry(0.2, 0.16, 0.5, 20, 1, true), toon(0x5d6d7e, { roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide }), [0, 0.25, 0], 0.01, bin);
  part(new THREE.TorusGeometry(0.2, 0.012, 6, 24), M.darkSteel, [0, 0.5, 0], 0, bin).rotation.x = Math.PI / 2;
  {
    const rand = rng(77);
    for (let i = 0; i < 7; i++) {
      const w = new THREE.Mesh(packGeo, packMaterial(i));
      w.scale.set(1, 0.6, 0.4);
      w.position.set((rand() - 0.5) * 0.18, 0.43 + rand() * 0.06, (rand() - 0.5) * 0.18);
      w.rotation.set(rand() * 3, rand() * 3, rand() * 3);
      bin.add(w);
    }
  }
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
  openingPack.castShadow = true;
  openingPack.position.set(-0.2, 1.25, 0.25); openingPack.visible = false; table.add(openingPack);

  // ---------- Grading-Station ----------
  const G = SPOTS.grading;
  const grading = new THREE.Group(); grading.position.copy(G); scene.add(grading);
  const deskBody = plastic(0x41557a, 0.5);
  part(roundBox(1.9, 0.8, 1.0, 0.03), deskBody, [0, 0.42, 0], 0.02, grading);
  part(new THREE.BoxGeometry(1.8, 0.06, 0.9), M.rubber, [0, 0.03, 0], 0, grading);
  // Schubladen
  for (let i = 0; i < 3; i++) {
    part(new THREE.BoxGeometry(0.5, 0.2, 0.02), plastic(0x506894, 0.45), [-0.62, 0.66 - i * 0.23, 0.505], 0.006, grading);
    part(new THREE.BoxGeometry(0.18, 0.025, 0.03), M.chrome, [-0.62, 0.7 - i * 0.23, 0.525], 0, grading);
  }
  part(roundBox(2.0, 0.06, 1.1, 0.02), toon(0xefe9dc, { roughness: 0.35 }), [0, 0.86, 0], 0.015, grading);
  // Gelenk-Lampe mit echtem Licht
  const lampMat = plastic(0xe6a92a, 0.3);
  part(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 20), M.darkSteel, [-0.15, 0.91, -0.4], 0.008, grading);
  const arm1 = part(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8), M.chrome, [-0.15, 1.15, -0.4], 0, grading); arm1.rotation.x = 0.25;
  const arm2 = part(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), M.chrome, [-0.15, 1.42, -0.2], 0, grading); arm2.rotation.x = -1.1;
  const shade = part(new THREE.ConeGeometry(0.16, 0.2, 20, 1, true), toon(0xe6a92a, { roughness: 0.3, side: THREE.DoubleSide }), [-0.15, 1.52, 0.02], 0.01, grading);
  shade.rotation.x = -0.5;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0c8, emissiveIntensity: 3 }));
  bulb.position.set(0, -0.06, 0); shade.add(bulb);
  const lampLight = new THREE.PointLight(0xffe2a8, 2.2, 2.2, 1.6);
  lampLight.position.set(-0.15, 1.38, 0.1); grading.add(lampLight);
  void lampMat;
  // Lupe
  const lens = part(new THREE.TorusGeometry(0.16, 0.022, 10, 32), M.chrome, [-0.05, 1.15, 0.05], 0.008, grading);
  lens.rotation.x = -1.1;
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24), new THREE.MeshPhysicalMaterial({ color: 0xcfefff, roughness: 0.02, transparent: true, opacity: 0.3, clearcoat: 1 }));
  lens.add(glass);
  part(new THREE.CylinderGeometry(0.02, 0.025, 0.16, 8), plastic(0x2b2b33), [0.2, 0, 0], 0, lens).rotation.z = Math.PI / 2;
  // Stempel und Stempelkissen
  const stamp = new THREE.Group(); stamp.position.set(0.35, 0.95, 0.15); grading.add(stamp);
  part(new THREE.SphereGeometry(0.05, 12, 8), toon(0x7a4a2a, { roughness: 0.4 }), [0, 0.32, 0], 0.008, stamp);
  part(new THREE.CylinderGeometry(0.025, 0.035, 0.2, 10), toon(0x7a4a2a, { roughness: 0.4 }), [0, 0.2, 0], 0.008, stamp);
  part(new THREE.BoxGeometry(0.16, 0.05, 0.1), M.darkSteel, [0, 0.07, 0], 0.008, stamp);
  part(new THREE.BoxGeometry(0.15, 0.015, 0.09), toon(0xc0392b, { roughness: 0.9 }), [0, 0.04, 0], 0, stamp);
  part(new THREE.BoxGeometry(0.2, 0.025, 0.14), M.darkSteel, [0.3, 0.9, -0.25], 0.006, grading);
  // Kartenstapel
  const gradeInPile = part(new THREE.BoxGeometry(0.3, 1, 0.42), toon(0xfbf7ee, { roughness: 0.6 }), [-0.55, 0.92, 0.15], 0.01, grading);
  gradeInPile.visible = false;
  part(new THREE.BoxGeometry(0.6, 0.03, 0.55), plastic(0xd9a520, 0.4), [0.65, 0.905, 0.2], 0.01, grading);
  const gradedPile = part(new THREE.BoxGeometry(0.3, 1, 0.42), toon(0xd8f5d0, { roughness: 0.45 }), [0.65, 0.95, 0.2], 0.01, grading);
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
  part(new THREE.CylinderGeometry(0.62, 0.68, 0.08, 32), M.darkSteel, [0, 0.04, 0], 0.015, chute);
  part(new THREE.CylinderGeometry(0.55, 0.6, 0.56, 32), metal(0x7d8796, 0.4), [0, 0.36, 0], 0.02, chute);
  const hz = toon(0xffffff, { map: hazard(), roughness: 0.5, side: THREE.DoubleSide });
  part(new THREE.CylinderGeometry(0.565, 0.59, 0.12, 32, 1, true), hz, [0, 0.22, 0], 0, chute);
  // Nieten
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    part(new THREE.SphereGeometry(0.018, 6, 4), M.chrome, [Math.cos(a) * 0.565, 0.55, Math.sin(a) * 0.565], 0, chute);
  }
  // Trichter mit Streifen, damit man die Drehung sieht
  const stripes = canvasTex(256, 32, (ctx, w, h) => {
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#c9ced6' : '#e3b23c'; ctx.fillRect((i * w) / 8, 0, w / 8, h); }
  }).tex;
  const funnel = part(new THREE.CylinderGeometry(0.85, 0.5, 0.6, 48, 1, true), toon(0xffffff, { map: stripes, metalness: 0.8, roughness: 0.25, side: THREE.DoubleSide }), [0, 0.95, 0], 0.02, chute);
  part(new THREE.TorusGeometry(0.85, 0.045, 12, 48), M.gold, [0, 1.25, 0], 0.01, chute).rotation.x = Math.PI / 2;
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ color: 0x0d0a14 }));
  hole.rotation.x = -Math.PI / 2; hole.position.y = 0.66; chute.add(hole);
  // Glühender Geldschlitz
  const glow = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.015, 6, 40), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x7dffb0, emissiveIntensity: 2 }));
  glow.rotation.x = Math.PI / 2; glow.position.y = 0.67; chute.add(glow);
  const chuteLabel = new Label(1.6, 0.5, { bg: '#fff0b3' }); chuteLabel.sprite.position.set(0, 2.05, 0); chute.add(chuteLabel.sprite);
  chuteLabel.set('SCHACHT  $');
  const chuteHit = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.7, 1.5, 12), new THREE.MeshBasicMaterial());
  chuteHit.visible = false; chuteHit.position.y = 0.75; chuteHit.userData = { kind: 'chute' }; chute.add(chuteHit);
  hits.push(chuteHit);
  colliders.push(boxCollider(C.x, C.z, 0.85, 0.85));
  funnel.userData.spin = true;

  // ---------- Upgrade-Terminal ----------
  const term = new THREE.Group(); term.position.set(-3.2, 0, 6.2); term.rotation.y = 0.6; scene.add(term);
  part(roundBox(0.62, 1.0, 0.45, 0.05), plastic(0x2f6fb0, 0.35), [0, 0.52, 0], 0.02, term);
  part(new THREE.BoxGeometry(0.66, 0.05, 0.5), M.darkSteel, [0, 0.025, 0], 0, term);
  part(new THREE.BoxGeometry(0.3, 0.03, 0.02), M.rubber, [0, 0.7, 0.23], 0, term); // Kartenschlitz
  const screenBox = part(roundBox(0.9, 0.6, 0.1, 0.03), plastic(0x1c1c22, 0.3), [0, 1.35, 0.02], 0.02, term);
  screenBox.rotation.x = -0.25;
  const { tex: scrTex } = canvasTex(256, 160, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1f7a64'); g.addColorStop(1, '#114a3d');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
    ctx.fillStyle = '#b6ffe9'; ctx.font = '900 40px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('UPGRADES', w / 2, 70);
    ctx.font = '700 24px "Trebuchet MS", sans-serif'; ctx.fillText('klicken oder [U]', w / 2, 115);
  });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshStandardMaterial({ map: scrTex, emissive: 0xffffff, emissiveMap: scrTex, emissiveIntensity: 0.9, roughness: 0.15 }));
  scr.position.z = 0.051; screenBox.add(scr);
  const termHit = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 0.8), new THREE.MeshBasicMaterial());
  termHit.visible = false; termHit.position.y = 1; termHit.userData = { kind: 'terminal' }; term.add(termHit);
  hits.push(termHit);
  colliders.push(boxCollider(-3.2, 6.2, 0.5, 0.5));

  // ---------- Kasse, Vitrine, Kartons, Pflanzen ----------
  {
    const k = new THREE.Group(); k.position.set(7.6, 0, 7.6); scene.add(k);
    part(roundBox(3.0, 0.95, 0.8, 0.03), M.oak, [0, 0.475, 0], 0.02, k);
    part(roundBox(3.1, 0.05, 0.9, 0.02), toon(0x2d2a2e, { roughness: 0.25 }), [0, 0.975, 0], 0.012, k);
    // Kasse
    part(roundBox(0.45, 0.14, 0.4, 0.03), plastic(0x2b2b33, 0.4), [-0.7, 1.07, 0], 0.012, k);
    const disp = part(roundBox(0.38, 0.24, 0.04, 0.015), plastic(0x2b2b33, 0.4), [-0.7, 1.3, 0.1], 0.01, k);
    disp.rotation.x = -0.3;
    const dscr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.18), new THREE.MeshStandardMaterial({ color: 0x0a2a1a, emissive: 0x3dffa0, emissiveIntensity: 0.35 }));
    dscr.position.z = -0.021; dscr.rotation.y = Math.PI; disp.add(dscr);
    // Kartenleser, Theken-Aufsteller
    part(roundBox(0.1, 0.16, 0.06, 0.015), plastic(0x3d3d48, 0.4), [-0.2, 1.08, -0.2], 0.008, k);
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Mesh(packGeo, packMaterial(i));
      p.position.set(0.4 + i * 0.13, 1.08, -0.15); p.rotation.x = -0.15; p.castShadow = true; k.add(p);
    }
    colliders.push(boxCollider(7.6, 7.6, 1.6, 0.5));
  }
  {
    // Glas-Vitrine mit besonderen Karten
    const v = new THREE.Group(); v.position.set(-7.8, 0, 7.4); scene.add(v);
    part(roundBox(2.2, 0.75, 0.7, 0.03), M.oak, [0, 0.375, 0], 0.02, v);
    part(new THREE.BoxGeometry(2.1, 0.02, 0.6), toon(0x21152d, { roughness: 0.9 }), [0, 0.76, 0], 0, v);
    const rand = rng(31);
    const foil = (hue) => toon(new THREE.Color().setHSL(hue, 0.7, 0.55).getHex(), { metalness: 0.9, roughness: 0.15 });
    for (let i = 0; i < 9; i++) {
      const c = part(new THREE.BoxGeometry(0.13, 0.004, 0.18), foil(rand()), [-0.9 + i * 0.22, 0.79, (rand() - 0.5) * 0.15], 0.004, v);
      c.rotation.y = (rand() - 0.5) * 0.2; c.rotation.x = -0.2;
    }
    const glassBox = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.7), M.glass);
    glassBox.position.y = 0.98; v.add(glassBox);
    for (const [x, z] of [[-1.1, -0.35], [1.1, -0.35], [-1.1, 0.35], [1.1, 0.35]])
      part(new THREE.BoxGeometry(0.03, 0.45, 0.03), M.chrome, [x, 0.98, z], 0, v);
    part(new THREE.BoxGeometry(2.23, 0.025, 0.73), M.chrome, [0, 1.21, 0], 0, v);
    colliders.push(boxCollider(-7.8, 7.4, 1.2, 0.45));
  }
  const boxes = [
    [-10.9, 8.9, 0, 0.7, 0.5, 0.55, 'ERWACHEN'], [-10.85, 8.9, 0.5, 0.6, 0.45, 0.5, ''], [-10.1, 9.2, 0, 0.6, 0.5, 0.5, 'ERWACHEN'],
    [11.0, -8.7, 0, 0.7, 0.55, 0.6, 'ERWACHEN'], [11.0, -8.7, 0.55, 0.6, 0.4, 0.5, ''], [10.9, -7.85, 0, 0.55, 0.45, 0.5, ''],
    [-11.0, -8.6, 0, 0.6, 0.5, 0.6, 'SCHATTENREICH'],
  ];
  boxes.forEach(([x, z, y, w, h, d, label], i) => {
    const b = cardboardBox(w, h, d, i * 3 + 1, label);
    b.position.set(x, y + h / 2, z); b.rotation.y = (i % 3 - 1) * 0.15; scene.add(b);
  });
  colliders.push(boxCollider(-10.6, 9.0, 0.8, 0.5), boxCollider(11.0, -8.3, 0.45, 0.8), boxCollider(-11.0, -8.6, 0.45, 0.45));
  for (const [x, z, s] of [[-11.3, 6.0, 1.1], [11.3, 5.8, 1.0], [-2.2, -9.35, 0.9], [2.2, -9.35, 0.9]]) {
    const pl = plant(s); pl.position.set(x, 0, z); scene.add(pl);
    colliders.push(boxCollider(x, z, 0.3, 0.3));
  }
  // Wanduhr
  {
    const clock = new THREE.Group(); clock.position.set(11.96, 3.2, -1.3); clock.rotation.y = -Math.PI / 2; scene.add(clock);
    part(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 32), toon(0x2d2a2e, { roughness: 0.3 }), [0, 0, 0.02], 0, clock).rotation.x = Math.PI / 2;
    part(new THREE.CylinderGeometry(0.25, 0.25, 0.01, 32), toon(0xfaf6ee, { roughness: 0.5 }), [0, 0, 0.05], 0, clock).rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      part(new THREE.BoxGeometry(0.015, 0.04, 0.005), toon(0x2d2a2e), [Math.sin(a) * 0.21, Math.cos(a) * 0.21, 0.058], 0, clock).rotation.z = -a;
    }
    part(new THREE.BoxGeometry(0.015, 0.13, 0.005), toon(0x2d2a2e), [0.04, 0.045, 0.062], 0, clock).rotation.z = -0.9;
    part(new THREE.BoxGeometry(0.012, 0.19, 0.005), toon(0xc0392b), [-0.05, -0.07, 0.065], 0, clock).rotation.z = 2.5;
  }

  // ---------- Tür zum 1. Stock + Riesen-Zähler ----------
  const door = new THREE.Group(); door.position.set(0, 0, -9.95); scene.add(door);
  part(new THREE.BoxGeometry(0.25, 2.9, 0.3), M.oak, [-1.25, 1.45, 0], 0.015, door);
  part(new THREE.BoxGeometry(0.25, 2.9, 0.3), M.oak, [1.25, 1.45, 0], 0.015, door);
  part(new THREE.BoxGeometry(2.75, 0.25, 0.3), M.oak, [0, 2.95, 0], 0.015, door);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.85), toon(0x2a2236, { roughness: 1 }));
  dark.position.set(0, 1.42, -0.02); door.add(dark);
  // Treppe dahinter (angedeutet)
  for (let i = 0; i < 6; i++) part(new THREE.BoxGeometry(2.2, 0.2, 0.4), M.oak, [0, 0.1 + i * 0.22, 0.02], 0, door);
  const gate = new THREE.Group(); door.add(gate);
  for (let i = -4; i <= 4; i++) part(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 10), M.steel, [i * 0.25, 1.4, 0.12], 0.008, gate);
  part(new THREE.BoxGeometry(2.3, 0.07, 0.05), M.steel, [0, 2.2, 0.12], 0.008, gate);
  part(new THREE.BoxGeometry(2.3, 0.07, 0.05), M.steel, [0, 0.6, 0.12], 0.008, gate);
  const lock = part(roundBox(0.3, 0.26, 0.1, 0.03), M.gold, [0, 1.35, 0.2], 0.01, gate);
  part(new THREE.TorusGeometry(0.1, 0.03, 10, 20, Math.PI), M.chrome, [0, 0.13, 0], 0.008, lock);
  part(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10), toon(0x1a1a1a), [0, -0.02, 0.05], 0, lock).rotation.x = Math.PI / 2;
  const doorLabel = new Label(1.6, 0.45, { bg: '#ffe0f0' }); doorLabel.sprite.position.set(0, 3.45, 0.3); door.add(doorLabel.sprite);
  const doorHit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.9, 0.6), new THREE.MeshBasicMaterial());
  doorHit.visible = false; doorHit.position.set(0, 1.45, 0.2); doorHit.userData = { kind: 'door' }; door.add(doorHit);
  hits.push(doorHit);

  // LED-Anzeigetafel über der Tür
  const counter = canvasTex(1024, 200, () => {});
  const counterMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.29), new THREE.MeshStandardMaterial({ map: counter.tex, emissive: 0xffffff, emissiveMap: counter.tex, emissiveIntensity: 0.55, roughness: 0.3 }));
  counterMesh.position.set(0, 3.75, -9.86);
  scene.add(counterMesh);
  const frame = part(new THREE.BoxGeometry(6.8, 1.45, 0.1), toon(0x1c1c22, { roughness: 0.4 }), [0, 3.75, -9.93], 0.015, scene);
  frame.raycast = () => {};
  const counterSign = {
    value: null,
    set(n, text) {
      if (n === this.value) return;
      this.value = n;
      const ctx = counter.canvas.getContext('2d');
      const W = 1024, H = 200;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#1a1622'; ctx.fillRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 22, 0, H - 22);
      g.addColorStop(0, '#ffe680'); g.addColorStop(1, '#f2b632');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(18, 18, W - 36, H - 36, 22); ctx.fill();
      ctx.fillStyle = '#241a30'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 92px "Trebuchet MS", sans-serif';
      ctx.fillText(text, W / 2, H / 2 + 4);
      counter.tex.needsUpdate = true;
    },
  };
  doorLabel.sprite.position.y = 3.15 - 0.0;
  colliders.push(boxCollider(0, -9.9, 1.4, 0.3));

  // Schatten: alle festen Objekte werfen und empfangen Schatten, Konturen nicht.
  scene.traverse((o) => {
    if (!o.isMesh || o.isSprite) return;
    if (o.userData.outline || o.material === M.glass || (o.material && o.material.isMeshBasicMaterial)) { o.castShadow = false; return; }
    if (o.parent === scene && (o === floor || o === ceil)) return;
    o.castShadow = true; o.receiveShadow = true;
  });
  ceil.castShadow = false;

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
