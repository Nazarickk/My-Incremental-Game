// Der Laden: Raum, Regalreihen voller Packs, Schacht in der Wand, Tür zum 1. Stock
// und die Modelle der platzierbaren Stationen. Wo etwas steht, regelt layout.js.
import * as THREE from 'three';
import { toon, part, outline, Label } from './toon.js';
import { PACKS_PER_SHELF, COLORS } from './state.js';
import { ROOM, SHELF_PLACES, SHELF_ROWS, BLOCK_X, DOOR, CHUTE, TERMINAL } from './layout.js';
import { bakeStatic } from './bake.js';

export { ROOM };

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

  const hit = new THREE.Mesh(new THREE.BoxGeometry(W, H, D + 0.3), new THREE.MeshBasicMaterial());
  hit.visible = false;
  hit.position.set(0, H / 2, 0.15);
  hit.userData = { kind: 'shelf', idx };
  g.add(hit);
  return { group: g, hit, stacks: [] };
}

// ---------- Packs in den Regalen ----------
// Jede Reihe hintereinander stehender Packs (10 tief) ist ein Quader, der beim Herausnehmen kürzer wird.
// Alle Regale teilen sich 5 InstancedMeshes (eins pro Farbe): 500.000 Packs in wenigen Draw-Calls.
const STACK_STEP = 0.048;
const STACK_L = (ROWS - 1) * STACK_STEP + PACK_D;
const SHELF_D = 0.6;
const STACK_BACK = SHELF_D / 2 - 0.06 - (ROWS - 1) * STACK_STEP - PACK_D / 2;
let STACK_MESHES = null;

function stackMaterials(i) {
  const hex = COLORS[i].hex;
  const { tex } = canvasTex(128, 32, (ctx, w, h) => {
    ctx.fillStyle = hex; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 0, w, 5); ctx.fillRect(0, h - 5, w, 5);
    ctx.fillStyle = 'rgba(43,33,64,0.55)';
    for (let k = 1; k < ROWS; k++) ctx.fillRect((k / ROWS) * w - 1, 0, 2, h);
  });
  const side = toon(0xffffff, { map: tex });
  const top = toon(new THREE.Color(hex).offsetHSL(0, 0, 0.08));
  const front = PACK_MATS[i];
  return [side, side, top, top, front, front];
}

function buildStacks(scene, shelves) {
  const geo = new THREE.BoxGeometry(PACK_W, PACK_H, STACK_L);
  const counts = COLORS.map(() => 0);
  for (const sh of shelves) {
    for (let l = LEVELS - 1; l >= 0; l--) for (let c = 0; c < COLS; c++) {
      const mi = (c + l * 3 + sh.idx) % COLORS.length;
      sh.stacks.push({ mi, i: counts[mi]++, x: (c - (COLS - 1) / 2) * 0.118, y: 0.1 + l * LEVEL_H + PACK_H / 2 + 0.005, n: -1, yaw: (Math.random() - 0.5) * 0.08 });
    }
  }
  STACK_MESHES = COLORS.map((_, i) => {
    const im = new THREE.InstancedMesh(geo, stackMaterials(i), counts[i]);
    scene.add(im);
    return im;
  });
  for (const sh of shelves) { sh.shown = -1; setShelfCount(sh, PACKS_PER_SHELF); }
  for (const im of STACK_MESHES) im.computeBoundingSphere();
}

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
/** Sichtbare Packs im Regal = verbleibende Packs (oben links vorne wird zuerst genommen). */
export function setShelfCount(shelf, remaining) {
  if (shelf.shown === remaining) return;
  shelf.shown = remaining;
  const taken = PACKS_PER_SHELF - remaining;
  shelf.stacks.forEach((st, k) => {
    const n = ROWS - Math.max(0, Math.min(ROWS, taken - k * ROWS));
    if (n === st.n) return;
    st.n = n;
    if (n === 0) _m.makeScale(0, 0, 0);
    else {
      const dn = (n - 1) * STACK_STEP + PACK_D;
      _p.set(st.x, st.y, STACK_BACK + dn / 2);
      _q.setFromEuler(_e.set(0, st.yaw, 0));
      _s.set(1, 1, dn / STACK_L);
      _m.compose(_p, _q, _s).premultiply(shelf.group.matrixWorld);
    }
    const im = STACK_MESHES[st.mi];
    im.setMatrixAt(st.i, _m);
    im.instanceMatrix.needsUpdate = true;
  });
}

function boxCollider(x, z, hw, hd) {
  return { minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd };
}

export function buildWorld(scene) {
  PACK_MATS = packMaterials();
  const hits = [];
  const colliders = [];
  const RW = ROOM.maxX - ROOM.minX, RD = ROOM.maxZ - ROOM.minZ;
  const static_ = []; // wird am Ende zu wenigen Meshes zusammengefasst

  // ---------- Raum ----------
  const ft = floorTexture();
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
  ft.repeat.set(RW / 2, RD / 2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), toon(0xffffff, { map: ft }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), toon(0xfff3e0));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = ROOM.h;
  scene.add(ceil);
  const wallMat = toon(0xbfe3ff);
  const sideMat = toon(0xffd6e7);
  const walls = [
    [RW, [0, ROOM.h / 2, ROOM.minZ], 0, wallMat],
    [RW, [0, ROOM.h / 2, ROOM.maxZ], Math.PI, wallMat],
    [RD, [ROOM.minX, ROOM.h / 2, 0], Math.PI / 2, sideMat],
    [RD, [ROOM.maxX, ROOM.h / 2, 0], -Math.PI / 2, sideMat],
  ];
  for (const [w, p, ry, m] of walls) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, ROOM.h), m);
    wall.position.set(...p); wall.rotation.y = ry; scene.add(wall);
    const base = part(new THREE.BoxGeometry(w, 0.18, 0.06), 0x6a4c93, [0, -ROOM.h / 2 + 0.09, 0.03], 0, wall);
    base.raycast = () => {};
  }
  // Deckenlampen
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfffbe6 });
  const lamps = new THREE.Group(); scene.add(lamps); static_.push(lamps);
  for (let x = ROOM.minX + 5; x < ROOM.maxX; x += 8) for (let z = ROOM.minZ + 4; z < ROOM.maxZ; z += 6) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 24), lampMat);
    l.position.set(x, ROOM.h - 0.05, z); outline(l, 0.03); lamps.add(l);
  }
  // Poster
  const posters = [
    ['ERWACHEN', 'Jetzt neu!', 20, [ROOM.minX + 0.05, 2.6, 8], Math.PI / 2],
    ['SCHATTEN-', 'REICH bald!', 260, [ROOM.maxX - 0.05, 2.6, 3], -Math.PI / 2],
    ['FOILS!', '1 zu 6', 180, [-8, 2.4, ROOM.maxZ - 0.05], Math.PI],
    ['MYTHIC', 'Jagd!', 320, [8, 2.4, ROOM.maxZ - 0.05], Math.PI],
  ];
  for (const [t, s, hue, p, ry] of posters) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.55), toon(0xffffff, { map: posterTexture(t, s, hue) }));
    m.position.set(...p); m.rotation.y = ry; scene.add(m);
  }

  // ---------- Regalreihen ----------
  const shelves = [];
  SHELF_PLACES.forEach(([x, z, ry], i) => {
    const s = buildShelf(i);
    s.group.position.set(x, 0, z);
    s.group.rotation.y = ry;
    scene.add(s.group);
    s.group.updateMatrixWorld(true);
    s.front = new THREE.Vector3(0, 0, 0.95).applyMatrix4(s.group.matrixWorld);
    s.idx = i;
    hits.push(s.hit);
    colliders.push(boxCollider(x, z, 1.35, 0.32));
    static_.push(s.group);
    shelves.push(s);
  });
  buildStacks(scene, shelves);
  // Reihenschilder über jeder Regalreihe
  for (const r of SHELF_ROWS) {
    for (const side of [-1, 1]) {
      const sign = new Label(1.4, 0.5, { bg: '#ffe066' });
      sign.set(`Reihe ${r.name}${side < 0 ? 'L' : 'R'}`);
      sign.sprite.position.set(side * BLOCK_X, 3.0, r.faces.length === 1 ? r.z + 0.6 : r.z);
      scene.add(sign.sprite);
    }
  }

  // ---------- Schacht in der rechten Wand ----------
  const chute = new THREE.Group();
  chute.position.set(CHUTE.x, 0, CHUTE.z); chute.rotation.y = CHUTE.ry; scene.add(chute);
  // Mauerkasten mit Einwurf-Öffnung (lokal: +z zeigt in den Raum)
  part(new THREE.BoxGeometry(2.4, 2.6, 0.35), 0x5b6b8c, [0, 1.3, 0.05], 0.025, chute);
  part(new THREE.BoxGeometry(2.0, 0.12, 0.5), 0xffc93c, [0, 0.82, 0.2], 0.02, chute); // Ablagekante
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.75), new THREE.MeshBasicMaterial({ color: 0x1d1630 }));
  mouth.position.set(0, 1.3, 0.231); chute.add(mouth);
  part(new THREE.BoxGeometry(1.8, 0.1, 0.12), 0xff5d8f, [0, 1.72, 0.24], 0.015, chute);
  part(new THREE.BoxGeometry(1.8, 0.1, 0.12), 0xff5d8f, [0, 0.88, 0.24], 0.015, chute);
  part(new THREE.BoxGeometry(0.1, 0.9, 0.12), 0xff5d8f, [-0.85, 1.3, 0.24], 0.015, chute);
  part(new THREE.BoxGeometry(0.1, 0.9, 0.12), 0xff5d8f, [0.85, 1.3, 0.24], 0.015, chute);
  // Klappe, die beim Einwerfen aufschwingt
  const flapPivot = new THREE.Group(); flapPivot.position.set(0, 1.67, 0.25); chute.add(flapPivot);
  part(new THREE.BoxGeometry(1.58, 0.72, 0.04), 0xc0c6d8, [0, -0.36, 0], 0.012, flapPivot);
  // Warnstreifen am Boden
  for (let i = 0; i < 5; i++) {
    part(new THREE.BoxGeometry(0.35, 0.02, 1.2), i % 2 ? 0x2b2140 : 0xffc93c, [-0.8 + i * 0.4, 0.01, 1.0], 0, chute);
  }
  const chuteLabel = new Label(1.8, 0.55, { bg: '#fff0b3' }); chuteLabel.sprite.position.set(0, 3.05, 0.4); chute.add(chuteLabel.sprite);
  chuteLabel.set('SCHACHT  $');
  const chuteHit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 1.2), new THREE.MeshBasicMaterial());
  chuteHit.visible = false; chuteHit.position.set(0, 1.1, 0.5); chuteHit.userData = { kind: 'chute' }; chute.add(chuteHit);
  hits.push(chuteHit);
  colliders.push(boxCollider(CHUTE.x, CHUTE.z, 0.35, 1.25));

  // ---------- Upgrade-Terminal ----------
  const term = new THREE.Group(); term.position.set(TERMINAL.x, 0, TERMINAL.z); term.rotation.y = TERMINAL.ry; scene.add(term);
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
  colliders.push(boxCollider(TERMINAL.x, TERMINAL.z, 0.5, 0.5));

  // ---------- Tür zum 1. Stock + Riesen-Zähler ----------
  const door = new THREE.Group(); door.position.set(DOOR.x, 0, DOOR.z); scene.add(door);
  part(new THREE.BoxGeometry(0.25, 2.9, 0.3), 0x6a4c93, [-1.25, 1.45, 0], 0.02, door);
  part(new THREE.BoxGeometry(0.25, 2.9, 0.3), 0x6a4c93, [1.25, 1.45, 0], 0.02, door);
  part(new THREE.BoxGeometry(2.75, 0.25, 0.3), 0x6a4c93, [0, 2.95, 0], 0.02, door);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.85), toon(0x3a2f5c));
  dark.position.set(0, 1.42, -0.02); door.add(dark);
  for (let i = 0; i < 6; i++) part(new THREE.BoxGeometry(2.2, 0.2, 0.4), 0xb08968, [0, 0.1 + i * 0.22, 0.02], 0, door);
  const gate = new THREE.Group(); door.add(gate);
  for (let i = -4; i <= 4; i++) part(new THREE.CylinderGeometry(0.035, 0.035, 2.8, 8), 0xc0c6d8, [i * 0.25, 1.4, 0.12], 0.012, gate);
  part(new THREE.BoxGeometry(2.3, 0.08, 0.06), 0xc0c6d8, [0, 2.2, 0.12], 0.012, gate);
  part(new THREE.BoxGeometry(2.3, 0.08, 0.06), 0xc0c6d8, [0, 0.6, 0.12], 0.012, gate);
  const lock = part(new THREE.BoxGeometry(0.35, 0.3, 0.12), 0xffc93c, [0, 1.35, 0.2], 0.015, gate);
  part(new THREE.TorusGeometry(0.11, 0.035, 8, 16, Math.PI), 0xc0c6d8, [0, 0.16, 0], 0.01, lock);
  const doorLabel = new Label(1.6, 0.45, { bg: '#ffe0f0' }); doorLabel.sprite.position.set(0, 3.15, 0.3); door.add(doorLabel.sprite);
  const doorHit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.9, 0.6), new THREE.MeshBasicMaterial());
  doorHit.visible = false; doorHit.position.set(0, 1.45, 0.2); doorHit.userData = { kind: 'door' }; door.add(doorHit);
  hits.push(doorHit);

  const counter = canvasTex(1024, 200, () => {});
  const counterMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.29), new THREE.MeshBasicMaterial({ map: counter.tex, transparent: true }));
  counterMesh.position.set(DOOR.x, 4.1, DOOR.z + 0.1);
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
  colliders.push(boxCollider(DOOR.x, DOOR.z + 0.05, 1.4, 0.3));

  // Statische Teile (Regalgestelle, Lampen) zu wenigen Meshes zusammenfassen: spart Draw-Calls
  bakeStatic(static_, scene);

  return {
    hits, colliders, shelves,
    chute: { group: chute, label: chuteLabel, flap: flapPivot, open: 0 },
    door: { group: door, gate, label: doorLabel },
    counterSign,
  };
}

// ---------- Platzierbare Stationen ----------

/** Öffnungstisch (lokal: Spieler steht vorne bei +z). */
function buildTable() {
  const table = new THREE.Group();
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
    pileMeshes.forEach((im) => { im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; });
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
  const label = new Label(2.2, 0.5); label.sprite.position.set(0, 2.15, 0); table.add(label.sprite);
  const trayLabel = new Label(1.2, 0.35, { bg: '#d9fff4' }); trayLabel.sprite.position.set(0.8, 1.55, 0.3); table.add(trayLabel.sprite);
  // Pack, das gerade geöffnet wird
  const openingPack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.06), packMaterial(0));
  outline(openingPack, 0.012);
  openingPack.position.set(-0.2, 1.25, 0.25); openingPack.visible = false; table.add(openingPack);
  return { group: table, hits: [tableHit, trayHit], pileMeshes, pileSlots, trayPile, label, trayLabel, openingPack, shown: -1, burstAt: [0.2, 1.3, 0.2] };
}

/** Grading-Station mit Lampe, Lupe und Stempel. */
function buildGrading() {
  const grading = new THREE.Group();
  part(new THREE.BoxGeometry(1.9, 0.82, 1.0), 0x6a7fdb, [0, 0.41, 0], 0.025, grading);
  part(new THREE.BoxGeometry(2.0, 0.08, 1.1), 0xf7f1e3, [0, 0.86, 0], 0.02, grading);
  part(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), 0x2b2140, [-0.15, 1.25, -0.35], 0, grading);
  const shade = part(new THREE.ConeGeometry(0.2, 0.22, 16, 1, true), 0xffc93c, [-0.15, 1.6, -0.25], 0.015, grading);
  shade.rotation.x = -0.6;
  const lens = part(new THREE.TorusGeometry(0.16, 0.035, 8, 24), 0xff5d8f, [-0.05, 1.15, 0.05], 0.012, grading);
  lens.rotation.x = -1.1;
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), new THREE.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0.45 }));
  lens.add(glass);
  const stamp = new THREE.Group(); stamp.position.set(0.35, 0.95, 0.15); grading.add(stamp);
  part(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 10), 0x8a5a34, [0, 0.2, 0], 0.012, stamp);
  part(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 14), 0x7ed957, [0, 0.06, 0], 0.012, stamp);
  const inPile = part(new THREE.BoxGeometry(0.3, 1, 0.42), 0xfffdf5, [-0.55, 0.92, 0.15], 0.01, grading);
  inPile.visible = false;
  part(new THREE.BoxGeometry(0.6, 0.05, 0.55), 0xffe066, [0.65, 0.92, 0.2], 0.015, grading);
  const outPile = part(new THREE.BoxGeometry(0.3, 1, 0.42), 0xd8ffd0, [0.65, 0.95, 0.2], 0.01, grading);
  outPile.visible = false;
  const gradingHit = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.8, 1.2), new THREE.MeshBasicMaterial());
  gradingHit.visible = false; gradingHit.position.set(-0.35, 1.1, 0); gradingHit.userData = { kind: 'grading' }; grading.add(gradingHit);
  const gradedHit = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.8, 1.2), new THREE.MeshBasicMaterial());
  gradedHit.visible = false; gradedHit.position.set(0.65, 1.1, 0); gradedHit.userData = { kind: 'graded' }; grading.add(gradedHit);
  const label = new Label(2.2, 0.5, { bg: '#e3e8ff' }); label.sprite.position.set(0, 2.15, 0); grading.add(label.sprite);
  const outLabel = new Label(1.3, 0.35, { bg: '#eaffe0' }); outLabel.sprite.position.set(0.65, 1.55, 0.3); grading.add(outLabel.sprite);
  return { group: grading, hits: [gradingHit, gradedHit], inPile, outPile, label, outLabel, stamp, lens };
}

/** Neues Stationsmodell; Position setzt main.js. */
export function createStationMesh(type) {
  return type === 'table' ? buildTable() : buildGrading();
}

/** Halbdurchsichtige Vorschau für den Bau-Modus (Grundfläche + Pfeil zur Vorderseite). */
export function createGhost(w, d) {
  const g = new THREE.Group();
  const ok = new THREE.MeshBasicMaterial({ color: 0x7ed957, transparent: true, opacity: 0.4, depthWrite: false });
  const bad = new THREE.MeshBasicMaterial({ color: 0xff5d5d, transparent: true, opacity: 0.4, depthWrite: false });
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, d), ok);
  box.position.y = 0.45; g.add(box);
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(w + 2, d + 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; g.add(ring);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 3), ok);
  arrow.rotation.x = Math.PI / 2; arrow.position.set(0, 0.05, d / 2 + 0.55); g.add(arrow);
  g.traverse((o) => { o.raycast = () => {}; o.renderOrder = 5; });
  g.setValid = (v) => { box.material = v ? ok : bad; arrow.material = box.material; };
  return g;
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
