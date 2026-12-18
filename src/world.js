// Der Laden: Halle, Regalreihen voller Packs, großes Fallrohr als Schacht, Treppenhaus zur nächsten Etage
// und die Modelle der platzierbaren Stationen. Wo etwas steht, regelt layout.js.
// Look: stilisiert-realistisch (PBR-Materialien, prozedurale Texturen, Schatten).
import * as THREE from 'three';
import { toon, part, outline, Label, metal, plastic, roundBox } from './toon.js';
import { SETS, VARIANTS, makePackGeometry, packMaterials as makePackMaterials } from './packs.js';
import { canvasTex, rng, wood, floorTiles, paint, ceilingTiles, pegboard, priceStrip, cardboard, cuttingMat, hazard, streetView } from './textures.js';
import { FLOOR, CUR, shelfCap } from './floors.js';
import { ROOM, SHELF_PLACES, SHELF_ROWS, BLOCK_X, DOOR, CHUTE, TERMINAL, DECOR, ENTRANCE, decorBoxId } from './layout.js';
import { bakeStatic, mergeParts } from './bake.js';

export { ROOM };

const RW = ROOM.maxX - ROOM.minX, RD = ROOM.maxZ - ROOM.minZ;

// ---------- Materialien ----------
let M = null;
function materials() {
  const tile = floorTiles([RW / 2.4, RD / 2.4]);
  const wallBack = paint(CUR.wall, 5, [RW / 4, 1]); // jede Etage hat ihre eigene Wandfarbe
  const wallSide = paint('#f2dcc2', 6, [RD / 4, 1]);
  const ceil = ceilingTiles([RW / 0.6, RD / 0.6]);
  const oak = wood('#b9824f', 3, [1, 1]);
  const wainBack = wood('#6e4a32', 8, [RW / 12, 1]);
  const wainSide = wood('#6e4a32', 9, [RD / 12, 1]);
  return {
    floor: toon(0xffffff, { map: tile.map, bumpMap: tile.bumpMap, bumpScale: 1.2, roughness: 0.42, envMapIntensity: 0.35 }),
    wallBack: toon(0xffffff, { map: wallBack.map, bumpMap: wallBack.bumpMap, bumpScale: 0.6, roughness: 0.9 }),
    wallSide: toon(0xffffff, { map: wallSide.map, bumpMap: wallSide.bumpMap, bumpScale: 0.6, roughness: 0.9 }),
    wainBack: toon(0xffffff, { map: wainBack.map, bumpMap: wainBack.bumpMap, bumpScale: 1, roughness: 0.55 }),
    wainSide: toon(0xffffff, { map: wainSide.map, bumpMap: wainSide.bumpMap, bumpScale: 1, roughness: 0.55 }),
    ceiling: toon(0xffffff, { map: ceil.map, bumpMap: ceil.bumpMap, bumpScale: 0.8, roughness: 0.95 }),
    oak: toon(0xffffff, { map: oak.map, bumpMap: oak.bumpMap, bumpScale: 1, roughness: 0.5 }),
    steel: metal(0xb7bdc7, 0.35),
    darkSteel: metal(0x4d5562, 0.45),
    chrome: metal(0xe8ecf2, 0.15),
    gold: metal(0xe2b13c, 0.3),
    rubber: toon(0x2a2a30, { roughness: 0.9 }),
    trim: toon(0x3b2c24, { roughness: 0.6 }),
    crown: toon(0xf4efe6, { roughness: 0.8 }),
    peg: toon(0xffffff, { map: pegboard(), roughness: 0.8 }),
    // Leuchtengehäuse an der Decke: werfen keine Schatten (sonst dunkle Rechtecke auf dem Boden)
    lampFrame: (() => { const m = metal(0xc9ced6, 0.4); const c = m.clone(); c.userData.noShadow = true; return c; })(),
    lightPanel: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6e4, emissiveIntensity: 1.6, roughness: 1 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: 0.05, metalness: 0, transmission: 0, transparent: true, opacity: 0.22, depthWrite: false }),
  };
}

// Booster-Verpackungen: zehn eigene Sets mit je drei Motiven (siehe packs.js).
function packMaterials() {
  return makePackMaterials().map((p) => p.mats);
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

// Je Set ein Material für Preisschiene und Kopfschild (geteilt von allen Regalen des Sets)
let SET_MATS = null;
// Alle Preisschienen und Kopfschilder liegen in einer gemeinsamen Textur (Atlas): ein Material statt 20,
// das spart in der großen Halle Hunderte Draw-Calls (jedes Material zählt je Hallenbereich extra).
function setMaterials() {
  const PAD = 8, SH = 32, GH = 64;
  const slots = [];
  let y = 0;
  SETS.forEach((set, i) => {
    slots.push({ img: priceStrip(set.c2, i * 7 + 1).image, y: y + PAD / 2, h: SH }); y += SH + PAD;
    slots.push({ img: headerSign(set.name.toUpperCase(), set.c2).image, y: y + PAD / 2, h: GH }); y += GH + PAD;
  });
  const c = document.createElement('canvas');
  c.width = 512; c.height = y;
  const ctx = c.getContext('2d');
  // Ränder doppelt zeichnen, damit beim Verkleinern (Mipmaps) keine Nachbarfarbe hineinblutet
  for (const sl of slots) {
    ctx.drawImage(sl.img, 0, 0, 512, 1, 0, sl.y - PAD / 2, 512, PAD / 2);
    ctx.drawImage(sl.img, 0, sl.h - 1, 512, 1, 0, sl.y + sl.h, 512, PAD / 2);
    ctx.drawImage(sl.img, 0, sl.y);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = toon(0xffffff, { map: tex, roughness: 0.42 });
  const range = (sl) => [1 - (sl.y + sl.h - 0.5) / y, 1 - (sl.y + 0.5) / y];
  return SETS.map((set, i) => ({ mat, strip: range(slots[i * 2]), sign: range(slots[i * 2 + 1]) }));
}
/** Ebene mit Ausschnitt [v0, v1] aus dem Schilder-Atlas. */
function atlasPlane(w, h, [v0, v1]) {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setY(k, v0 + uv.getY(k) * (v1 - v0));
  return g;
}

const PACK_W = 0.1, PACK_H = 0.16, PACK_D = 0.035;
const COLS = 20, ROWS = 10, LEVELS = 5;
const LEVEL_H = 0.42;
export const packGeo = makePackGeometry(PACK_W, PACK_H, PACK_D);
let PACK_MATS = null;
export function packMaterial(i = 0) { return PACK_MATS[i % PACK_MATS.length]; }
export const packMaterialCount = () => PACK_MATS.length;

function buildShelf(idx) {
  const g = new THREE.Group();
  const W = 2.55, D = 0.6, H = LEVELS * LEVEL_H + 0.25;
  const SM = SET_MATS[idx % SETS.length];
  // Sockel, Stützen, Lochwand
  part(new THREE.BoxGeometry(W, 0.1, D), M.darkSteel, [0, 0.05, 0], 0.01, g);
  for (const x of [-W / 2, W / 2]) {
    part(new THREE.BoxGeometry(0.05, H + 0.1, 0.05), M.steel, [x, (H + 0.1) / 2, -D / 2 + 0.03], 0.01, g);
    part(new THREE.BoxGeometry(0.04, H, D), M.steel, [x, H / 2, 0], 0.01, g);
  }
  part(new THREE.BoxGeometry(W, H, 0.03), M.peg, [0, H / 2, -D / 2], 0.01, g);
  for (let l = 0; l <= LEVELS; l++) {
    part(new THREE.BoxGeometry(W - 0.04, 0.025, D - 0.04), M.steel, [0, 0.09 + l * LEVEL_H, 0], 0.008, g);
    if (l < LEVELS) {
      part(new THREE.BoxGeometry(W - 0.04, 0.045, 0.012), M.steel, [0, 0.075 + l * LEVEL_H, D / 2 - 0.016], 0, g);
      const strip = new THREE.Mesh(atlasPlane(W - 0.04, 0.045, SM.strip), SM.mat);
      strip.position.set(0, 0.075 + l * LEVEL_H, D / 2 - 0.009); g.add(strip);
    }
  }
  // Kopfschild mit Set-Namen
  part(new THREE.BoxGeometry(W + 0.06, 0.26, 0.05), M.steel, [0, H + 0.2, -D / 2 + 0.06], 0.012, g);
  const sign = new THREE.Mesh(atlasPlane(W + 0.04, 0.24, SM.sign), SM.mat);
  sign.position.set(0, H + 0.2, -D / 2 + 0.0855); g.add(sign);

  shelfDetails(g, idx, W, D, H);

  const hit = new THREE.Mesh(new THREE.BoxGeometry(W, H, D + 0.3), new THREE.MeshBasicMaterial());
  hit.visible = false;
  hit.position.set(0, H / 2, 0.15);
  hit.userData = { kind: 'shelf', idx };
  g.add(hit);
  return { group: g, hit, stacks: [] };
}

// ---------- Details an den Regalen ----------
// Kartons auf den Regalen (Lagerware) und Werbe-Endkappen an den Reihenenden (Plakat des Sets).
// Die Kartons sind einfarbig und laufen beim Zusammenfassen (bake.js) in die vorhandenen Sammelmaterialien:
// kein zusätzlicher Draw-Call. Die Plakate teilen sich eine Textur (Atlas, ein Material).
const BOX_COLS = [0xc39a6b, 0xb68b5c, 0xd1ad7e, 0xa97f52];
const DETAIL_CELL = 30; // Zierteile in 30-m-Bereichen zusammenfassen (siehe bake.js)
const detMats = new Map();
/** Material für Zierteile: wie toon/metal, aber in groben Bereichen zusammengefasst. */
function deco(m) {
  if (!detMats.has(m)) { const c = m.clone(); c.userData.bakeCell = DETAIL_CELL; detMats.set(m, c); }
  return detMats.get(m);
}
let POSTER = null; // { mat, tex, uv: [[u0,v0,u1,v1] je Set] }
function shelfDetails(g, idx, W, D, H) {
  const rand = rng(idx * 7919 + 13);
  const top = 0.09 + LEVELS * LEVEL_H + 0.0125;
  // 0 bis 3 Kartons obenauf, flach genug, dass sie das Kopfschild nicht verdecken
  const n = rand() < 0.3 ? 0 : rand() < 0.55 ? 1 : rand() < 0.7 ? 2 : 3;
  let x = -W / 2 + 0.15 + rand() * 0.4;
  for (let k = 0; k < n && x < W / 2 - 0.4; k++) {
    const w = 0.3 + rand() * 0.35, h = 0.12 + rand() * 0.11, d = 0.28 + rand() * 0.2;
    const col = BOX_COLS[Math.floor(rand() * BOX_COLS.length)];
    const b = part(new THREE.BoxGeometry(w, h, d), deco(toon(col, { roughness: 0.95 })), [x + w / 2, top + h / 2, 0.02 + rand() * 0.06], 0, g);
    b.rotation.y = (rand() - 0.5) * 0.25;
    // Klebeband über den Deckel
    part(new THREE.BoxGeometry(w + 0.004, 0.004, 0.06), deco(toon(0xe9dcc0, { roughness: 0.5 })), [0, h / 2, 0], 0, b);
    // gelegentlich ein zweiter Karton obendrauf
    if (rand() < 0.25 && h < 0.17) {
      const b2 = part(new THREE.BoxGeometry(w * 0.8, 0.1, d * 0.8), deco(toon(BOX_COLS[(k + 1) % 4], { roughness: 0.95 })), [0, h / 2 + 0.05, 0], 0, b);
      b2.rotation.y = (rand() - 0.5) * 0.4;
    }
    x += w + 0.08 + rand() * 0.5;
  }
  // Endkappe: Regal am Ende einer Reihe (Mittelgang oder Außengang) bekommt eine Seitenwand mit Set-Plakat
  const N = CUR.cols, j = idx % (2 * N);
  const ends = { 0: -1, [N - 1]: 1, [N]: -1, [2 * N - 1]: 1 }; // Richtung zum Gang in Welt-x
  if (!(j in ends)) return;
  const ry = SHELF_PLACES[idx][2];
  const side = ends[j] * (Math.abs(ry) < 0.1 ? 1 : -1); // lokale Seite des Regals, die zum Gang zeigt
  const set = SETS[idx % SETS.length];
  const px = side * (W / 2 + 0.03);
  part(new THREE.BoxGeometry(0.03, H + 0.02, D + 0.02), deco(toon(new THREE.Color(set.c2).getHex(), { roughness: 0.5 })), [px, (H + 0.02) / 2, 0], 0, g);
  part(new THREE.BoxGeometry(0.035, 0.05, D + 0.04), M.chrome, [px, H + 0.03, 0], 0, g);
  part(new THREE.BoxGeometry(0.035, 0.12, D + 0.04), M.darkSteel, [px, 0.06, 0], 0, g);
  const [u0, v0, u1, v1] = POSTER.uv[idx % SETS.length];
  const pg = new THREE.PlaneGeometry(D - 0.06, (D - 0.06) * 1.5);
  const uv = pg.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) * (u1 - u0), v0 + uv.getY(k) * (v1 - v0));
  const poster = new THREE.Mesh(pg, POSTER.detMat);
  poster.position.set(px + side * 0.017, 1.25, 0);
  poster.rotation.y = side * Math.PI / 2;
  g.add(poster);
  // kleines Preisschild-„Angebot“ darunter
  part(new THREE.BoxGeometry(0.01, 0.16, D - 0.14), deco(toon(0xfff3c4, { roughness: 0.6 })), [px + side * 0.02, 0.62, 0], 0, g);
  part(new THREE.BoxGeometry(0.012, 0.05, D - 0.2), deco(toon(0xd8342c, { roughness: 0.6 })), [px + side * 0.026, 0.66, 0], 0, g);
}

/** Plakat-Atlas: je Set ein Werbeplakat mit der Pack-Vorderseite (neu gezeichnet, wenn sich die Booster-Sorte ändert). */
const POSTER_W = 256, POSTER_H = 384, POSTER_COLS = Math.max(5, Math.ceil(Math.sqrt(SETS.length * 1.5)));
function drawPosters(c) {
  const rows = Math.ceil(SETS.length / POSTER_COLS);
  c.width = POSTER_W * POSTER_COLS; c.height = POSTER_H * rows;
  const ctx = c.getContext('2d');
  SETS.forEach((set, i) => {
    const ox = (i % POSTER_COLS) * POSTER_W, oy = Math.floor(i / POSTER_COLS) * POSTER_H, w = POSTER_W, h = POSTER_H;
    ctx.save(); ctx.translate(ox, oy);
    ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, set.c2); g.addColorStop(1, set.c1);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // Strahlenkranz hinter dem Pack
    ctx.save(); ctx.translate(w / 2, h * 0.53);
    for (let k = 0; k < 18; k++) {
      ctx.rotate(Math.PI / 9);
      ctx.fillStyle = k % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.03)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-30, -260); ctx.lineTo(30, -260); ctx.fill();
    }
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 120);
    glow.addColorStop(0, set.c3 + 'aa'); glow.addColorStop(1, set.c3 + '00');
    ctx.fillStyle = glow; ctx.fillRect(-130, -130, 260, 260);
    // Pack (Vorderseite aus den Pack-Materialien), leicht schräg
    const img = PACK_MATS[i * VARIANTS][4].map.image;
    ctx.rotate(-0.12);
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.drawImage(img, -78, -118, 156, 252);
    ctx.restore();
    // Titel und Unterzeile
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    let fs = 40;
    do { ctx.font = `900 ${fs}px "Trebuchet MS", sans-serif`; } while (ctx.measureText(set.name.toUpperCase()).width > w - 24 && --fs > 16);
    ctx.lineWidth = 7; ctx.strokeStyle = '#241a30'; ctx.fillStyle = set.logo || '#fff';
    ctx.strokeText(set.name.toUpperCase(), w / 2, 52); ctx.fillText(set.name.toUpperCase(), w / 2, 52);
    ctx.font = '800 22px "Trebuchet MS", sans-serif'; ctx.lineWidth = 5; ctx.fillStyle = '#fff';
    ctx.strokeText(set.sub, w / 2, h - 26); ctx.fillText(set.sub, w / 2, h - 26);
    // „NEU!“-Stern
    ctx.save(); ctx.translate(w - 46, h - 92); ctx.rotate(0.25);
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#241a30'; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let k = 0; k < 24; k++) { const r = k % 2 ? 26 : 36, a = (k / 24) * Math.PI * 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c0262d'; ctx.font = '900 20px "Trebuchet MS", sans-serif'; ctx.textBaseline = 'middle';
    ctx.fillText('NEU!', 0, 1);
    ctx.restore();
    // Rahmen
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 6; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.restore();
  });
  return rows;
}
function posterAtlas() {
  const c = document.createElement('canvas');
  const rows = drawPosters(c);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = toon(0xffffff, { map: tex, roughness: 0.4 });
  const detMat = mat.clone(); detMat.userData.bakeCell = DETAIL_CELL;
  const uv = SETS.map((_, i) => {
    const cx = i % POSTER_COLS, cy = Math.floor(i / POSTER_COLS);
    return [cx / POSTER_COLS + 0.004, 1 - (cy + 1) / rows + 0.004, (cx + 1) / POSTER_COLS - 0.004, 1 - cy / rows - 0.004];
  });
  return { mat, detMat, tex, uv };
}
/** Plakate (Endkappen, Banner) für Ambiente-Effekte: Material und UV-Bereich je Set. */
export const posters = () => POSTER;

// ---------- Packs in den Regalen ----------
// Jede Reihe hintereinander stehender Packs (10 tief) ist ein Quader, der beim Herausnehmen kürzer wird.
// Jedes Regal führt ein Set (drei Motive gemischt).
// Leistung: Alle 30 Motive liegen in EINER Textur (Atlas), jeder Quader wählt sein Motiv über ein
// Instanz-Attribut. So reicht ein Material und ein Draw-Call pro Hallenbereich (STACK_CELL × STACK_CELL m).
// Die Bereiche sind einzelne InstancedMeshes: three.js zeichnet nur die, die im Blickfeld liegen,
// statt wie früher immer alle 50.000 bis 150.000 Quader der ganzen Etage (auch in die Schattenkarte).
// Detailstufen: Weiter entfernte Bereiche zeigen statt 100 Quadern pro Regal nur einen Quader pro Regalebene,
// dessen Vorderseite eine Reihe Packs zeigt (Textur-Streifen pro Set). Das spart dort 95 % der Dreiecke.
const STACK_STEP = 0.048;
const STACK_L = (ROWS - 1) * STACK_STEP + PACK_D;
const SHELF_D = 0.6;
const STACK_BACK = SHELF_D / 2 - 0.06 - (ROWS - 1) * STACK_STEP - PACK_D / 2;
const STACK_CELL = 6;
const ROW_W = (COLS - 1) * 0.118 + PACK_W; // Breite einer Regalebene voller Packs
// Deckbau-Spielstand: alle 52 Sets auf der Etage, dann mehr Spalten, damit der Atlas nicht zu hoch wird (Grenze 4096 px)
const ATLAS_COLS = Math.max(6, Math.ceil(Math.sqrt(SETS.length * VARIANTS))), ATLAS_TILE = 256;
let STACK_MESHES = null;
let STACK_MATS = null;

/** Nach setPackLook (packs.js): Regal-Atlanten mit den neu bedruckten Vorderseiten neu zeichnen. */
export function refreshPackAtlases() {
  if (POSTER) { drawPosters(POSTER.tex.image); POSTER.tex.needsUpdate = true; }
  if (!STACK_MATS) return;
  const { mat, lMat } = STACK_MATS;
  const old = [mat.map, lMat.map];
  mat.map = stackAtlas().tex;
  lMat.map = lodAtlas();
  old.forEach((t) => t.dispose());
}

// Bereiche in einer Kachel des Atlas (Pixel, Ursprung oben links): Vorderseite, Rückseite, Seitenstreifen, Oberseite
const TILE_PARTS = { front: [4, 4, 120, 196], back: [132, 4, 120, 196], side: [4, 208, 248, 24], top: [4, 238, 248, 14] };

function stackAtlas() {
  const n = PACK_MATS.length;
  const rows = Math.ceil(n / ATLAS_COLS);
  const c = document.createElement('canvas');
  c.width = ATLAS_COLS * ATLAS_TILE; c.height = rows * ATLAS_TILE;
  const ctx = c.getContext('2d');
  // Bild mit 3 px Rand hinter das eigentliche Bild ziehen, damit kleinere Mipmap-Stufen nicht in Nachbarflächen bluten
  const put = (img, [x, y, w, h], ox, oy) => {
    ctx.drawImage(img, ox + x - 3, oy + y - 3, w + 6, h + 6);
    ctx.drawImage(img, ox + x, oy + y, w, h);
  };
  PACK_MATS.forEach((mats, mi) => {
    const ox = (mi % ATLAS_COLS) * ATLAS_TILE, oy = Math.floor(mi / ATLAS_COLS) * ATLAS_TILE;
    const set = SETS[Math.floor(mi / VARIANTS)];
    put(mats[4].map.image, TILE_PARTS.front, ox, oy);
    put(mats[5].map.image, TILE_PARTS.back, ox, oy);
    // Seitenstreifen: Folienverlauf mit Trennlinien zwischen den 10 hintereinander stehenden Packs
    const [sx, sy, sw, sh] = TILE_PARTS.side;
    const g = ctx.createLinearGradient(0, oy + sy, 0, oy + sy + sh);
    g.addColorStop(0, set.c2); g.addColorStop(0.5, set.c3); g.addColorStop(1, set.c2);
    ctx.fillStyle = g; ctx.fillRect(ox + sx - 3, oy + sy - 3, sw + 6, sh + 6);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(ox + sx, oy + sy, sw, 3); ctx.fillRect(ox + sx, oy + sy + sh - 3, sw, 3);
    ctx.fillStyle = 'rgba(20,10,30,0.55)';
    for (let k = 1; k < ROWS; k++) ctx.fillRect(ox + sx + (k / ROWS) * sw - 1, oy + sy, 2, sh);
    const [tx, ty, tw, th] = TILE_PARTS.top;
    ctx.fillStyle = set.c2; ctx.fillRect(ox + tx - 3, oy + ty - 3, tw + 6, th + 6);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, rows };
}

/** Quader-Geometrie, deren UVs pro Seite auf den passenden Bereich einer Atlas-Kachel zeigen (0..1 = eine Kachel). */
function stackGeometry() {
  // BoxGeometry-Gruppen: +x, -x, +y, -y, +z (vorne), -z (hinten)
  return atlasUv(new THREE.BoxGeometry(PACK_W, PACK_H, STACK_L), ['side', 'side', 'top', 'top', 'front', 'back']);
}
/** Ein einzelnes (gewölbtes) Pack mit Atlas-UVs: Seiten wie beim Original mit der Rückseite bedruckt. */
function packAtlasGeometry() {
  return atlasUv(packGeo.clone(), ['back', 'back', 'back', 'back', 'front', 'back']);
}
function atlasUv(geo, parts) {
  const uv = geo.attributes.uv;
  for (const [gi, grp] of geo.groups.entries()) {
    const [x, y, w, h] = TILE_PARTS[parts[gi]];
    const u0 = x / ATLAS_TILE, u1 = (x + w) / ATLAS_TILE, v0 = 1 - (y + h) / ATLAS_TILE, v1 = 1 - y / ATLAS_TILE;
    // Indizes der Gruppe → betroffene Ecken (jede Seite hat eigene Ecken)
    const seen = new Set();
    for (let k = grp.start; k < grp.start + grp.count; k++) {
      const vi = geo.index.getX(k);
      if (seen.has(vi)) continue;
      seen.add(vi);
      uv.setXY(vi, u0 + uv.getX(vi) * (u1 - u0), v0 + uv.getY(vi) * (v1 - v0));
    }
  }
  geo.clearGroups();
  return geo;
}

function stackMaterial(atlas) {
  const m = new THREE.MeshStandardMaterial({ map: atlas.tex, roughness: 0.3, metalness: 0.2 });
  const cols = ATLAS_COLS.toFixed(1), rows = atlas.rows.toFixed(1);
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute float aTile;\n' + sh.vertexShader.replace('#include <uv_vertex>',
      `#include <uv_vertex>\n  vMapUv = (vec2(mod(aTile, ${cols}), ${rows} - 1.0 - floor(aTile / ${cols})) + vMapUv) / vec2(${cols}, ${rows});`);
  };
  m.customProgramCacheKey = () => 'tcg-stack-atlas';
  return m;
}


// ---------- Detailstufe für entfernte Regale ----------
// Ein Streifen pro Set: 20 Pack-Vorderseiten nebeneinander (wie eine volle Regalebene), darunter ein Farbband
// für Oberseite und Seiten. Die Vorderseite einer Ebene zeigt nur den noch gefüllten rechten Teil (aLod.x = Startspalte).
const LOD_W = 512, LOD_H = 64, LOD_FRONT_V = 0.2;
function lodAtlas() {
  const c = document.createElement('canvas');
  c.width = LOD_W; c.height = LOD_H * SETS.length;
  const ctx = c.getContext('2d');
  const slot = LOD_W / COLS, fw = slot * (PACK_W / 0.118);
  const rand = rng(77);
  SETS.forEach((set, si) => {
    const oy = si * LOD_H, fh = LOD_H * (1 - LOD_FRONT_V);
    ctx.fillStyle = '#2b2530'; ctx.fillRect(0, oy, LOD_W, fh); // Lücken zwischen den Packs
    for (let k = 0; k < COLS; k++) {
      const img = PACK_MATS[si * VARIANTS + (Math.floor(rand() * 7) % VARIANTS)][4].map.image;
      ctx.drawImage(img, k * slot + (slot - fw) / 2, oy, fw, fh);
    }
    ctx.fillStyle = set.c2; ctx.fillRect(0, oy + fh, LOD_W, LOD_H - fh);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
function lodGeometry() {
  const geo = new THREE.BoxGeometry(ROW_W, PACK_H, STACK_L);
  const uv = geo.attributes.uv;
  const front = geo.groups[4];
  const isFront = new Set();
  for (let k = front.start; k < front.start + front.count; k++) isFront.add(geo.index.getX(k));
  for (let i = 0; i < uv.count; i++) {
    if (isFront.has(i)) uv.setY(i, LOD_FRONT_V + uv.getY(i) * (1 - LOD_FRONT_V));
    else uv.setXY(i, 0.5, LOD_FRONT_V / 2); // übrige Seiten: Farbband
  }
  geo.clearGroups();
  return geo;
}
function lodMaterial(tex) {
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3, metalness: 0.2 });
  const rows = SETS.length.toFixed(1);
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute vec2 aLod;\n' + sh.vertexShader.replace('#include <uv_vertex>',
      `#include <uv_vertex>\n  vMapUv = vec2(mix(aLod.x, 1.0, vMapUv.x), (${rows} - 1.0 - aLod.y + vMapUv.y) / ${rows});`);
  };
  m.customProgramCacheKey = () => 'tcg-stack-lod';
  return m;
}

/**
 * Einzelne Packs aus dem Regal-Atlas als ein InstancedMesh (z. B. alles, was die Roboter gerade tragen):
 * ein Draw-Call für alle statt 6 Seiten × 6 Packs × Roboter. Kachel je Instanz: geometry.attributes.aTile.
 */
export function makePackInstances(max) {
  const geo = packAtlasGeometry();
  geo.setAttribute('aTile', new THREE.InstancedBufferAttribute(new Float32Array(max), 1));
  const im = new THREE.InstancedMesh(geo, STACK_MATS.mat, max);
  im.count = 0; im.frustumCulled = false; im.castShadow = true; im.raycast = () => {};
  return im;
}

function buildStacks(scene, shelves) {
  const geo = stackGeometry();
  const mat = stackMaterial(stackAtlas());
  const lGeo = lodGeometry();
  const lMat = lodMaterial(lodAtlas());
  STACK_MATS = { mat, lMat };
  const cells = new Map();
  const rand = rng(50);
  for (const sh of shelves) {
    const set = sh.idx % SETS.length;
    const p = sh.group.position;
    const key = Math.floor((p.x - ROOM.minX) / STACK_CELL) + ',' + Math.floor((p.z - ROOM.minZ) / STACK_CELL);
    if (!cells.has(key)) cells.set(key, { n: 0, tiles: [], im: null, nl: 0, lods: [], lod: null, far: false });
    const cell = cells.get(key);
    sh.cell = cell;
    sh.lodBase = cell.nl;
    for (let l = LEVELS - 1; l >= 0; l--) { cell.lods.push(set); cell.nl++; }
    for (let l = LEVELS - 1; l >= 0; l--) for (let c = 0; c < COLS; c++) {
      const mi = set * VARIANTS + (Math.floor(rand() * 7) % VARIANTS);
      cell.tiles.push(mi);
      sh.stacks.push({ cell, mi, i: cell.n++, x: (c - (COLS - 1) / 2) * 0.118, y: 0.1 + l * LEVEL_H + PACK_H / 2 + 0.005, n: -1, yaw: (rand() - 0.5) * 0.08, tilt: -0.03 - rand() * 0.03 });
    }
  }
  STACK_MESHES = [];
  STACK_CELLS = [...cells.values()];
  for (const cell of STACK_CELLS) {
    const g = geo.clone();
    g.setAttribute('aTile', new THREE.InstancedBufferAttribute(new Float32Array(cell.tiles), 1));
    const im = new THREE.InstancedMesh(g, mat, cell.n);
    im.castShadow = true; im.receiveShadow = true;
    im.raycast = () => {};
    cell.im = im; cell.tiles = null;
    scene.add(im);
    STACK_MESHES.push(im);
    const lg = lGeo.clone();
    const a = new Float32Array(cell.nl * 2);
    cell.lods.forEach((set, k) => { a[k * 2 + 1] = set; });
    cell.lodAttr = new THREE.InstancedBufferAttribute(a, 2);
    lg.setAttribute('aLod', cell.lodAttr);
    const lm = new THREE.InstancedMesh(lg, lMat, cell.nl);
    lm.castShadow = true; lm.receiveShadow = true;
    lm.raycast = () => {};
    lm.visible = false;
    cell.lod = lm; cell.lods = null;
    scene.add(lm);
  }
  // Erst alle voll setzen, damit die Hüllkugel jedes Bereichs alle Regalplätze umfasst
  for (const sh of shelves) { sh.shown = -1; for (const s of sh.stacks) stackMatrix(sh, s, ROWS); for (let l = 0; l < LEVELS; l++) lodMatrix(sh, l, 0); }
  for (const cell of STACK_CELLS) {
    cell.im.computeBoundingSphere(); cell.lod.computeBoundingSphere();
    cell.center = cell.im.boundingSphere.center; cell.radius = cell.im.boundingSphere.radius;
  }
  for (const sh of shelves) { sh.cap = shelfCap(FLOOR, sh.idx); setShelfCount(sh, sh.cap); }
}

let STACK_CELLS = [];
/**
 * Detailstufe je Regalbereich wählen: nah = einzelne Pack-Reihen, fern = eine Reihe pro Regalebene.
 * dist = Abstand in Metern (vom Rand des Bereichs), ab dem vereinfacht gezeichnet wird. Pro Bild aufrufen, kostet fast nichts.
 */
export function updateStackLod(pos, dist) {
  for (const cell of STACK_CELLS) {
    const d = Math.hypot(cell.center.x - pos.x, cell.center.z - pos.z) - cell.radius;
    // kleine Schwelle, damit ein Bereich an der Grenze nicht ständig umschaltet
    const far = cell.far ? d > dist - 0.5 : d > dist + 0.5;
    if (far === cell.far) continue;
    cell.far = far;
    cell.im.visible = !far;
    cell.lod.visible = far;
  }
}

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
function stackMatrix(shelf, st, n) {
  st.n = n;
  // leer: auf Größe 0 an derselben Stelle (bleibt innerhalb der Hüllkugel)
  const dn = n === 0 ? STACK_L : (n - 1) * STACK_STEP + PACK_D;
  _p.set(st.x, st.y, STACK_BACK + dn / 2);
  _q.setFromEuler(_e.set(st.tilt, st.yaw, 0));
  if (n === 0) _s.set(0, 0, 0); else _s.set(1, 1, dn / STACK_L);
  _m.compose(_p, _q, _s).premultiply(shelf.group.matrixWorld);
  const im = st.cell.im;
  im.setMatrixAt(st.i, _m);
  im.instanceMatrix.needsUpdate = true;
}
/** Vereinfachte Regalebene l: ein Quader über die noch gefüllten Spalten ab Startspalte c0 (COLS = leer). */
function lodMatrix(shelf, l, c0) {
  const cell = shelf.cell, k = shelf.lodBase + (LEVELS - 1 - l);
  const w = (COLS - c0) / COLS;
  _p.set(((c0 + COLS - 1) / 2 - (COLS - 1) / 2) * 0.118, 0.1 + l * LEVEL_H + PACK_H / 2 + 0.005, STACK_BACK + STACK_L / 2);
  _q.identity();
  _s.set(c0 >= COLS ? 0 : w, c0 >= COLS ? 0 : 1, c0 >= COLS ? 0 : 1);
  _m.compose(_p, _q, _s).premultiply(shelf.group.matrixWorld);
  cell.lod.setMatrixAt(k, _m);
  cell.lod.instanceMatrix.needsUpdate = true;
  cell.lodAttr.setX(k, Math.min(c0, COLS - 1) / COLS);
  cell.lodAttr.needsUpdate = true;
}
/**
 * Welche Packs nimmt man, wenn der Bestand eines Regals von before auf after sinkt?
 * Liefert die Material-Indizes (wie packMaterial) der Stapel, die dabei angefasst werden,
 * in der Reihenfolge, in der sie genommen werden (höchstens max, gleichmäßig ausgewählt).
 * So zeigt die Hand genau die Set-Motive, die vorher im Regal standen.
 */
export function shelfPackTiles(shelf, before, after, max = 8) {
  if (!shelf || !shelf.stacks.length || !(shelf.cap > 0)) return [];
  const slot = (rem) => Math.max(0, Math.min(999, Math.floor((1 - rem / shelf.cap) * 1000)));
  const k0 = Math.floor(slot(before) / ROWS);
  const k1 = Math.max(k0, Math.floor(Math.max(slot(before), slot(after) - 1) / ROWS));
  const last = shelf.stacks.length - 1;
  const span = Math.min(last, k1) - Math.min(last, k0) + 1;
  const n = Math.min(max, span);
  const out = [];
  for (let j = 0; j < n; j++) {
    const s = shelf.stacks[Math.min(last, k0 + Math.floor(((j + 0.5) * span) / n))];
    out.push(s.mi);
  }
  return out;
}
/** Sichtbare Packs im Regal = verbleibende Packs (oben links vorne wird zuerst genommen). */
export function setShelfCount(shelf, remaining) {
  if (shelf.shown === remaining) return;
  shelf.shown = remaining;
  // Ein Regal zeigt 1.000 Pack-Plätze; auf höheren Etagen steht jeder Platz für viele Packs
  const taken = remaining <= 0 ? 1000 : Math.min(999, Math.floor((1 - remaining / shelf.cap) * 1000)); // nicht leer = mind. 1 Pack sichtbar
  let changed = false;
  shelf.stacks.forEach((st, k) => {
    const n = ROWS - Math.max(0, Math.min(ROWS, taken - k * ROWS));
    if (n !== st.n) { stackMatrix(shelf, st, n); changed = true; }
  });
  if (!changed) return;
  // Vereinfachte Ebenen nachziehen: erste noch gefüllte Spalte pro Ebene
  for (let li = 0; li < LEVELS; li++) {
    let c0 = COLS;
    for (let c = 0; c < COLS; c++) if (shelf.stacks[li * COLS + c].n > 0) { c0 = c; break; }
    lodMatrix(shelf, LEVELS - 1 - li, c0);
  }
}


// ---------- Deko ----------
function cardboardBox(w, h, d, seed, label) {
  const side = toon(0xffffff, { map: cardboard(seed, label), roughness: 0.95 });
  const top = toon(0xffffff, { map: cardboard(seed + 1), roughness: 0.95 });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, top, side, side]);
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
  part(new THREE.BoxGeometry(1.25, 0.06, 0.62), M.lampFrame, [0, 0, 0], 0.01, g);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.02, 0.52), M.lightPanel);
  panel.position.y = -0.035; g.add(panel);
  return g;
}

// ---------- Gebackenes Bodenlicht ----------
// Eine Helligkeitskarte für den ganzen Hallenboden (10 cm pro Pixel): helle Lichtkegel unter jeder
// Deckenleuchte, weiche dunkle Kontaktschatten unter Regalen und an den Wänden. Kostet beim Spielen
// nichts (eine Textur-Abfrage pro Pixel) und wirkt in jedem Grafikmodus, auch weit weg vom Spieler.
const SHADE_PX = 10; // Pixel pro Meter
const LAMP_STEP_X = 6, LAMP_STEP_Z = 5;
function floorShadeTexture(lamps, gone = null, into = null) {
  const c = into || document.createElement('canvas');
  c.width = RW * SHADE_PX; c.height = RD * SHADE_PX;
  const ctx = c.getContext('2d');
  const px = (x) => (x - ROOM.minX) * SHADE_PX, pz = (z) => (z - ROOM.minZ) * SHADE_PX;
  // 128 = Helligkeit unverändert (Shader rechnet Wert × 2)
  ctx.fillStyle = 'rgb(92,92,92)'; ctx.fillRect(0, 0, c.width, c.height);
  // Lichtkegel der Deckenleuchten
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, z] of lamps) {
    const r = 3.4 * SHADE_PX;
    const g = ctx.createRadialGradient(px(x), pz(z), 0, px(x), pz(z), r);
    g.addColorStop(0, 'rgba(85,85,85,1)'); g.addColorStop(0.35, 'rgba(45,45,45,1)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = g;
    ctx.fillRect(px(x) - r, pz(z) - r, 2 * r, 2 * r);
  }
  // Kontaktschatten: unter und direkt neben Regalen, an Wänden
  ctx.globalCompositeOperation = 'multiply';
  ctx.filter = `blur(${Math.round(0.35 * SHADE_PX)}px)`;
  ctx.fillStyle = 'rgb(120,120,120)';
  const live = SHELF_PLACES.filter((_, i) => !gone || !gone.has(i)); // verschrottete Regale werfen keinen Schatten
  for (const [x, z] of live) ctx.fillRect(px(x - 1.42), pz(z - 0.42), 2.84 * SHADE_PX, 0.84 * SHADE_PX);
  ctx.filter = `blur(${Math.round(0.12 * SHADE_PX)}px)`;
  ctx.fillStyle = 'rgb(90,90,90)';
  for (const [x, z] of live) ctx.fillRect(px(x - 1.3), pz(z - 0.33), 2.6 * SHADE_PX, 0.66 * SHADE_PX);
  // Gebrauchsspuren: Laufwege im Mittelgang und vorne (Schacht, Eingang, Terminal) leicht abgetreten,
  // dazu verstreute Schlieren und Flecken. Bricht die gleichmäßigen Fliesen auf, kostet nichts.
  const rand = rng(77);
  ctx.filter = `blur(${Math.round(0.6 * SHADE_PX)}px)`;
  const blot = (x, z, rx, rz, v) => { ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.beginPath(); ctx.ellipse(px(x), pz(z), rx * SHADE_PX, rz * SHADE_PX, rand() * 3, 0, 7); ctx.fill(); };
  for (let z = ROOM.minZ + 2; z < ROOM.maxZ - 2; z += 0.9) blot((rand() - 0.5) * 2.2, z, 0.5 + rand() * 0.7, 0.4 + rand() * 0.6, 236 + rand() * 12);
  for (let k = 0; k < 40; k++) { const a = rand() * 6.28, r = rand() * 3.5; blot(CHUTE.x + Math.sin(a) * r, CHUTE.z - 4.5 + Math.cos(a) * r * 0.6, 0.5 + rand(), 0.4 + rand() * 0.6, 232 + rand() * 14); }
  for (let k = 0; k < 30; k++) blot(ENTRANCE.x + (rand() - 0.5) * 3, ENTRANCE.z - 1 - rand() * 4, 0.4 + rand() * 0.6, 0.3 + rand() * 0.5, 234 + rand() * 14);
  ctx.filter = `blur(${Math.round(0.2 * SHADE_PX)}px)`;
  for (let k = 0; k < RW * RD / 14; k++) blot(ROOM.minX + rand() * RW, ROOM.minZ + rand() * RD, 0.1 + rand() * 0.35, 0.05 + rand() * 0.15, 238 + rand() * 14);
  ctx.filter = `blur(${Math.round(0.5 * SHADE_PX)}px)`;
  ctx.lineWidth = 0.9 * SHADE_PX; ctx.strokeStyle = 'rgb(150,150,150)';
  ctx.strokeRect(0, 0, c.width, c.height);
  ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  if (into) return null;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.flipY = false; // Zeile 0 = Hallenrückwand (ROOM.minZ)
  t.anisotropy = 8;
  return t;
}

function applyFloorShade(mat, tex) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.shadeMap = { value: tex };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vShadeUv;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vShadeUv = ((modelMatrix * vec4(transformed, 1.0)).xz - vec2(${ROOM.minX.toFixed(1)}, ${ROOM.minZ.toFixed(1)})) / vec2(${RW.toFixed(1)}, ${RD.toFixed(1)});`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vShadeUv;\nuniform sampler2D shadeMap;')
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb *= texture2D(shadeMap, vShadeUv).r * 2.0;\n#include <tonemapping_fragment>');
  };
  mat.customProgramCacheKey = () => 'floorShade';
}

function boxCollider(x, z, hw, hd) {
  return { minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd };
}

export function buildWorld(scene) {
  M = materials();
  PACK_MATS = packMaterials();
  SET_MATS = setMaterials();
  POSTER = posterAtlas();
  const hits = [];
  const colliders = [];
  const static_ = []; // wird am Ende zu wenigen Meshes zusammengefasst
  const keep = (o) => { scene.add(o); static_.push(o); return o; };

  // ---------- Raum ----------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), M.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set((ROOM.minX + ROOM.maxX) / 2, 0, (ROOM.minZ + ROOM.maxZ) / 2);
  floor.receiveShadow = true;
  scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), M.ceiling);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(floor.position.x, ROOM.h, floor.position.z);
  scene.add(ceil);
  const WAIN = 1.05;
  const cx = (ROOM.minX + ROOM.maxX) / 2, cz = (ROOM.minZ + ROOM.maxZ) / 2;
  const walls = [
    [RW, [cx, 0, ROOM.minZ], 0, M.wallBack, M.wainBack],
    [RW, [cx, 0, ROOM.maxZ], Math.PI, M.wallBack, M.wainBack],
    [RD, [ROOM.minX, 0, cz], Math.PI / 2, M.wallSide, M.wainSide],
    [RD, [ROOM.maxX, 0, cz], -Math.PI / 2, M.wallSide, M.wainSide],
  ];
  for (const [w, p, ry, m, wm] of walls) {
    const wall = new THREE.Group();
    wall.position.set(...p); wall.rotation.y = ry; scene.add(wall);
    const upper = new THREE.Mesh(new THREE.PlaneGeometry(w, ROOM.h - WAIN), m);
    upper.position.y = WAIN + (ROOM.h - WAIN) / 2; upper.receiveShadow = true; wall.add(upper);
    // Holzvertäfelung unten, Abschlussleiste, Fußleiste, Deckenleiste
    const wain = new THREE.Mesh(new THREE.BoxGeometry(w, WAIN, 0.04), wm);
    wain.position.set(0, WAIN / 2, 0.02); wain.receiveShadow = true; wall.add(wain);
    part(new THREE.BoxGeometry(w, 0.06, 0.07), M.oak, [0, WAIN, 0.035], 0, wall);
    part(new THREE.BoxGeometry(w, 0.12, 0.06), M.trim, [0, 0.06, 0.05], 0, wall);
    part(new THREE.BoxGeometry(w, 0.1, 0.08), M.crown, [0, ROOM.h - 0.05, 0.04], 0, wall);
    for (let x = -w / 2 + 0.6; x < w / 2 - 0.3; x += 1.2)
      part(new THREE.BoxGeometry(0.03, WAIN - 0.25, 0.015), M.oak, [x, WAIN / 2 + 0.03, 0.05], 0, wall);
    wall.traverse((o) => { o.raycast = () => {}; });
    static_.push(wall);
  }
  // Deckenleuchten (Rasterleuchten)
  const lamps = [];
  for (let x = ROOM.minX + 3; x < ROOM.maxX; x += LAMP_STEP_X) for (let z = ROOM.minZ + 2.5; z < ROOM.maxZ; z += LAMP_STEP_Z) {
    const l = ceilingLight(); l.position.set(x, ROOM.h - 0.03, z); keep(l);
    lamps.push([x, z]);
  }
  const shadeTex = floorShadeTexture(lamps);
  applyFloorShade(M.floor, shadeTex);
  // Poster
  const posters = [
    ['ERWACHEN', 'Jetzt neu!', 20, [ROOM.minX + 0.03, 2.6, 8], Math.PI / 2],
    ['SCHATTEN-', 'REICH bald!', 260, [ROOM.maxX - 0.03, 2.6, 8], -Math.PI / 2],
    ['GOD PACK', '1 zu 1.000', 40, [ROOM.maxX - 0.03, 2.6, 22], -Math.PI / 2],
    ['FOILS!', '1 zu 6', 180, [-8, 2.5, ROOM.maxZ - 0.03], Math.PI],
    ['MYTHIC', 'Jagd!', 320, [8, 2.5, ROOM.maxZ - 0.03], Math.PI],
  ];
  for (const [t, sub, hue, p, ry] of posters) {
    const g = new THREE.Group(); g.position.set(...p); g.rotation.y = ry; scene.add(g);
    part(new THREE.BoxGeometry(1.2, 1.65, 0.03), toon(0x2d2a2e, { roughness: 0.4 }), [0, 0, 0], 0, g);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.55), toon(0xffffff, { map: posterTexture(t, sub, hue), roughness: 0.35 }));
    m.position.z = 0.02; g.add(m);
  }
  // Fenster zur Straße (Vorderwand) und Eingangstür
  const street = new THREE.MeshBasicMaterial({ map: streetView() });
  for (const x of [-20, -6.5, 6.5, 20]) {
    const g = new THREE.Group(); g.position.set(x, 2.05, ROOM.maxZ - 0.02); g.rotation.y = Math.PI; scene.add(g);
    const view = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.7), street); view.position.z = -0.01; g.add(view);
    part(new THREE.BoxGeometry(3.4, 0.12, 0.14), M.darkSteel, [0, 0.9, 0.05], 0.01, g);
    part(new THREE.BoxGeometry(3.4, 0.16, 0.3), M.darkSteel, [0, -0.9, 0.1], 0.01, g);
    for (const fx of [-1.65, 0, 1.65]) part(new THREE.BoxGeometry(0.1, 1.8, 0.14), M.darkSteel, [fx, 0, 0.05], 0.01, g);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.7), M.glass); pane.position.z = 0.03; g.add(pane);
  }
  {
    const g = new THREE.Group(); g.position.set(ENTRANCE.x, 0, ENTRANCE.z); g.rotation.y = Math.PI; scene.add(g);
    const view = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.6), street); view.position.set(0, 1.3, -0.01); g.add(view);
    for (const fx of [-1.05, 0, 1.05]) part(new THREE.BoxGeometry(0.1, 2.7, 0.14), M.darkSteel, [fx, 1.35, 0.05], 0.01, g);
    part(new THREE.BoxGeometry(2.2, 0.12, 0.14), M.darkSteel, [0, 2.66, 0.05], 0.01, g);
    for (const fx of [-0.15, 0.15]) part(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8), M.chrome, [fx, 1.1, 0.16], 0, g);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.6), M.glass); pane.position.set(0, 1.3, 0.03); g.add(pane);
    const mat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.015, 1.2), toon(0x5a4740, { roughness: 1 }));
    mat.position.set(0, 0.008, -0.8); mat.receiveShadow = true; g.add(mat);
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
    const col = boxCollider(x, z, 1.35, 0.32); col.shelf = i;
    colliders.push(col);
    s.group.userData.bakeTag = 'shelf' + i;
    static_.push(s.group);
    shelves.push(s);
  });
  buildStacks(scene, shelves);
  // Reihenschilder über jeder Regalreihe
  for (const r of SHELF_ROWS) {
    for (const side of [-1, 1]) {
      const sign = new Label(1.4, 0.5, { bg: '#ffe066' });
      sign.set(`Reihe ${r.name}${side < 0 ? 'L' : 'R'}`);
      sign.sprite.position.set(side * BLOCK_X, 3.3, r.faces.length === 1 ? r.z + 0.6 : r.z);
      scene.add(sign.sprite);
    }
  }

  // ---------- Großer Fallrohr-Schacht an der Vorderwand ----------
  // Ein riesiges Stahlrohr vom Boden bis durch die Decke, vorne eine breite Einwurföffnung.
  // Lokal: +z zeigt in den Raum.
  const chute = new THREE.Group();
  chute.position.set(CHUTE.x, 0, CHUTE.z); chute.rotation.y = CHUTE.ry; scene.add(chute);
  const CR = CHUTE.r, MY0 = 0.9, MY1 = 3.0, GAP = 0.95; // Öffnung: Höhe 0,9–3,0 m, ±54° breit
  const pipeMat = metal(0x8a94a3, 0.42);
  pipeMat.side = THREE.DoubleSide;
  const innerMat = new THREE.MeshStandardMaterial({ color: 0x2c3340, roughness: 0.7, metalness: 0.4, emissive: 0x10261c, emissiveIntensity: 1, side: THREE.BackSide });
  const ring = (y0, y1, start = 0, len = Math.PI * 2, mat = pipeMat, r = CR) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, 64, 1, true, start, len), mat);
    m.position.y = (y0 + y1) / 2; chute.add(m); return m;
  };
  ring(0, MY0); ring(MY1, ROOM.h + 0.2);
  ring(MY0, MY1, GAP, Math.PI * 2 - 2 * GAP);
  ring(0, ROOM.h + 0.2, 0, Math.PI * 2, innerMat, CR - 0.06);
  // Flansche mit Nieten
  for (const y of [0.08, MY0 - 0.04, MY1 + 0.04, 4.2, ROOM.h - 0.1]) {
    const f = part(new THREE.TorusGeometry(CR + 0.02, 0.05, 8, 64), M.darkSteel, [0, y, 0], 0, chute); f.rotation.x = Math.PI / 2;
    for (let i = 0; i < 24; i++) {
      const an = (i / 24) * Math.PI * 2;
      if (y > MY0 - 0.1 && y < MY1 + 0.1 && Math.abs(Math.atan2(Math.sin(an), Math.cos(an))) < GAP) continue;
      part(new THREE.SphereGeometry(0.03, 6, 4), M.chrome, [Math.sin(an) * (CR + 0.06), y, Math.cos(an) * (CR + 0.06)], 0, chute);
    }
  }
  // Einwurf-Lippe mit Warnstreifen
  const hz = toon(0xffffff, { map: hazard(), roughness: 0.5, side: THREE.DoubleSide });
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(CR + 0.25, CR + 0.02, 0.14, 48, 1, false, -GAP, 2 * GAP), hz);
  lip.position.y = MY0 - 0.02; chute.add(lip);
  const lipTop = new THREE.Mesh(new THREE.CylinderGeometry(CR + 0.05, CR + 0.05, 0.1, 48, 1, true, -GAP, 2 * GAP), hz);
  lipTop.position.y = MY1 + 0.05; chute.add(lipTop);
  // Glühender Boden tief im Rohr: hier verschwinden die Karten
  const glowMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x7dffb0, emissiveIntensity: 1.2 });
  const glow = new THREE.Mesh(new THREE.CircleGeometry(CR - 0.1, 48), glowMat);
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.15; chute.add(glow);
  // Rutsche im Rohr: von der Einwurfkante schräg nach hinten unten in den leuchtenden Abgrund
  const slideLen = Math.hypot(CR * 1.5, MY0 - 0.2);
  const { tex: slideTex } = canvasTex(64, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0d1f17'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { ctx.fillStyle = 'rgba(125,255,176,.55)'; ctx.fillRect(0, y, w, 6); }
  });
  slideTex.wrapT = THREE.RepeatWrapping; slideTex.repeat.set(1, 3);
  const slideMat = new THREE.MeshStandardMaterial({ color: 0x223028, map: slideTex, emissive: 0xffffff, emissiveMap: slideTex, emissiveIntensity: 0.9, roughness: 0.4, metalness: 0.5 });
  const slide = new THREE.Mesh(new THREE.PlaneGeometry(2 * CR * Math.sin(GAP) + 0.2, slideLen), slideMat);
  slide.position.set(0, (MY0 + 0.2) / 2, CR * 0.1);
  slide.rotation.x = -Math.PI / 2 - Math.atan2(MY0 - 0.2, CR * 1.5);
  chute.add(slide);
  const glowLight = new THREE.PointLight(0x7dffb0, 6, 7, 1.5); glowLight.position.set(0, 1.4, 0.4); chute.add(glowLight);
  // Deckendurchführung: das Rohr geht sichtbar weiter nach oben
  const collar = part(new THREE.CylinderGeometry(CR + 0.3, CR + 0.3, 0.12, 64), M.darkSteel, [0, ROOM.h - 0.06, 0], 0, chute);
  collar.userData.noAO = true;
  // Warnstreifen am Boden vor der Öffnung
  const floorHz = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.8), toon(0xffffff, { map: hazard(), roughness: 0.6 }));
  floorHz.rotation.x = -Math.PI / 2; floorHz.position.set(0, 0.006, CR + 1.1); floorHz.receiveShadow = true; chute.add(floorHz);
  const chuteLabel = new Label(3.0, 0.9, { bg: '#fff0b3' }); chuteLabel.sprite.position.set(0, 3.65, CR + 0.4); chute.add(chuteLabel.sprite);
  chuteLabel.set('SCHACHT  $');
  const chuteHit = new THREE.Mesh(new THREE.BoxGeometry(2 * CR, MY1 - 0.2, 1.4), new THREE.MeshBasicMaterial());
  chuteHit.visible = false; chuteHit.position.set(0, (MY1 + 0.2) / 2, CR + 0.2); chuteHit.userData = { kind: 'chute' }; chute.add(chuteHit);
  hits.push(chuteHit);
  colliders.push(boxCollider(CHUTE.x, CHUTE.z, CR + 0.1, CR + 0.1));
  chute.updateMatrixWorld(true);
  const chuteMouth = new THREE.Vector3(0, 1.6, CR * 0.35).applyMatrix4(chute.matrixWorld);

  // ---------- Upgrade-Terminal ----------
  const decor = {}; // id -> { objs, hit, collider } (im Bau-Modus entfernbar)
  const addDecor = (id, obj, collider, hw = 0.8, hh = 1.2, hd = 0.8) => {
    const d = decor[id] || (decor[id] = { id, objs: [], hits: [], colliders: [] });
    d.objs.push(obj);
    if (collider) { collider.decor = id; colliders.push(collider); d.colliders.push(collider); }
    const h = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, hh * 2, hd * 2), new THREE.MeshBasicMaterial());
    h.visible = false; h.position.y = hh; h.userData = { kind: 'decor', id }; obj.add(h); d.hits.push(h);
  };
  const term = new THREE.Group(); term.position.set(TERMINAL.x, 0, TERMINAL.z); term.rotation.y = TERMINAL.ry; scene.add(term);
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
  addDecor('terminal', term, boxCollider(TERMINAL.x, TERMINAL.z, 0.5, 0.5), 0.5, 1, 0.45);
  decor.terminal.useHit = termHit;

  // ---------- Kasse, Vitrine, Kartons, Pflanzen (vorne beim Eingang) ----------
  {
    const { x, z } = DECOR.counter;
    const k = new THREE.Group(); k.position.set(x, 0, z); scene.add(k);
    part(roundBox(3.0, 0.95, 0.8, 0.03), M.oak, [0, 0.475, 0], 0.02, k);
    part(roundBox(3.1, 0.05, 0.9, 0.02), toon(0x2d2a2e, { roughness: 0.25 }), [0, 0.975, 0], 0.012, k);
    part(roundBox(0.45, 0.14, 0.4, 0.03), plastic(0x2b2b33, 0.4), [-0.7, 1.07, 0], 0.012, k);
    const disp = part(roundBox(0.38, 0.24, 0.04, 0.015), plastic(0x2b2b33, 0.4), [-0.7, 1.3, -0.1], 0.01, k);
    disp.rotation.x = 0.3;
    const dscr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.18), new THREE.MeshStandardMaterial({ color: 0x0a2a1a, emissive: 0x3dffa0, emissiveIntensity: 0.35 }));
    dscr.position.z = -0.021; dscr.rotation.y = Math.PI; disp.add(dscr);
    part(roundBox(0.1, 0.16, 0.06, 0.015), plastic(0x3d3d48, 0.4), [-0.2, 1.08, 0.2], 0.008, k);
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Mesh(packGeo, packMaterial(i * 3));
      p.position.set(0.4 + i * 0.13, 1.08, -0.15); p.rotation.set(0.15, Math.PI, 0); k.add(p);
    }
    addDecor('counter', k, boxCollider(x, z, 1.6, 0.5), 1.55, 0.6, 0.45);
  }
  {
    // Glas-Vitrine mit besonderen Karten
    const { x, z } = DECOR.showcase;
    const v = new THREE.Group(); v.position.set(x, 0, z); v.rotation.y = Math.PI; scene.add(v);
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
    for (const [gx, gz] of [[-1.1, -0.35], [1.1, -0.35], [-1.1, 0.35], [1.1, 0.35]])
      part(new THREE.BoxGeometry(0.03, 0.45, 0.03), M.chrome, [gx, 0.98, gz], 0, v);
    part(new THREE.BoxGeometry(2.23, 0.025, 0.73), M.chrome, [0, 1.21, 0], 0, v);
    addDecor('showcase', v, boxCollider(x, z, 1.2, 0.45), 1.15, 0.65, 0.4);
  }
  DECOR.boxes.forEach(([x, z, y, w, h, d, label], i) => {
    const b = cardboardBox(w, h, d, i * 3 + 1, label);
    b.position.set(x, y + h / 2, z); b.rotation.y = (i % 3 - 1) * 0.15; scene.add(b);
    const id = decorBoxId(x);
    if (y) { decor[id].objs.push(b); return; } // obenauf gestapelter Karton gehört zum Stapel
    const grp = new THREE.Group(); grp.position.set(x, 0, z); scene.add(grp); grp.add(b); b.position.set(0, h / 2, 0);
    addDecor(id, grp, boxCollider(x, z, w / 2 + 0.1, d / 2 + 0.1), w / 2 + 0.05, (h + 0.45) / 2, d / 2 + 0.05);
  });
  DECOR.plants.forEach(([x, z, sc], i) => {
    const pl = plant(sc); pl.position.set(x, 0, z); scene.add(pl);
    addDecor(`plant${i}`, pl, boxCollider(x, z, 0.3, 0.3), 0.35 / sc, 0.6 / sc, 0.35 / sc);
  });
  // Wanduhr (zeigt die echte Uhrzeit, Zeiger bewegen sich)
  const clock = new THREE.Group(); clock.position.set(ROOM.maxX - 0.04, 3.55, 22); clock.rotation.y = -Math.PI / 2; scene.add(clock);
  const clockHands = [];
  {
    const face = new THREE.Group(); clock.add(face);
    part(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 32), toon(0x2d2a2e, { roughness: 0.3 }), [0, 0, 0.02], 0, face).rotation.x = Math.PI / 2;
    part(new THREE.CylinderGeometry(0.25, 0.25, 0.01, 32), toon(0xfaf6ee, { roughness: 0.5 }), [0, 0, 0.05], 0, face).rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) {
      const an = (i / 12) * Math.PI * 2;
      part(new THREE.BoxGeometry(i % 3 ? 0.012 : 0.02, i % 3 ? 0.03 : 0.05, 0.005), toon(0x2d2a2e), [Math.sin(an) * 0.21, Math.cos(an) * 0.21, 0.058], 0, face).rotation.z = -an;
    }
    part(new THREE.CylinderGeometry(0.015, 0.015, 0.02, 12), toon(0xc0392b), [0, 0, 0.07], 0, face).rotation.x = Math.PI / 2;
    static_.push(face);
    for (const [len, wd, col, z] of [[0.12, 0.018, 0x2d2a2e, 0.06], [0.19, 0.012, 0x2d2a2e, 0.064], [0.2, 0.005, 0xc0392b, 0.068]]) {
      const h = new THREE.Group(); h.position.z = z; clock.add(h);
      part(new THREE.BoxGeometry(wd, len, 0.004), toon(col), [0, len / 2 - 0.02, 0], 0, h);
      clockHands.push(h);
    }
  }

  // ---------- Treppenhaus-Tür + LED-Zähler ----------
  const door = new THREE.Group(); door.position.set(DOOR.x, 0, DOOR.z); scene.add(door);
  part(new THREE.BoxGeometry(0.25, 2.9, 0.3), M.oak, [-1.25, 1.45, 0], 0.015, door);
  part(new THREE.BoxGeometry(0.25, 2.9, 0.3), M.oak, [1.25, 1.45, 0], 0.015, door);
  part(new THREE.BoxGeometry(2.75, 0.25, 0.3), M.oak, [0, 2.95, 0], 0.015, door);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.85), toon(0x2a2236, { roughness: 1 }));
  dark.position.set(0, 1.42, -0.02); door.add(dark);
  for (let i = 0; i < 6; i++) part(new THREE.BoxGeometry(2.2, 0.2, 0.4), M.oak, [0, 0.1 + i * 0.22, 0.02], 0, door);
  const gate = new THREE.Group(); door.add(gate);
  for (let i = -4; i <= 4; i++) part(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 10), M.steel, [i * 0.25, 1.4, 0.12], 0.008, gate);
  part(new THREE.BoxGeometry(2.3, 0.07, 0.05), M.steel, [0, 2.2, 0.12], 0.008, gate);
  part(new THREE.BoxGeometry(2.3, 0.07, 0.05), M.steel, [0, 0.6, 0.12], 0.008, gate);
  const lock = part(roundBox(0.3, 0.26, 0.1, 0.03), M.gold, [0, 1.35, 0.2], 0.01, gate);
  part(new THREE.TorusGeometry(0.1, 0.03, 10, 20, Math.PI), M.chrome, [0, 0.13, 0], 0.008, lock);
  const doorLabel = new Label(1.6, 0.45, { bg: '#ffe0f0' }); doorLabel.sprite.position.set(0, 3.2, 0.3); door.add(doorLabel.sprite);
  const doorHit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.9, 0.6), new THREE.MeshBasicMaterial());
  doorHit.visible = false; doorHit.position.set(0, 1.45, 0.2); doorHit.userData = { kind: 'door' }; door.add(doorHit);
  hits.push(doorHit);

  const counter = canvasTex(1024, 200, () => {});
  const counterMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.29), new THREE.MeshStandardMaterial({ map: counter.tex, emissive: 0xffffff, emissiveMap: counter.tex, emissiveIntensity: 0.55, roughness: 0.3 }));
  counterMesh.position.set(DOOR.x, 4.1, DOOR.z + 0.1);
  scene.add(counterMesh);
  part(new THREE.BoxGeometry(6.8, 1.45, 0.1), toon(0x1c1c22, { roughness: 0.4 }), [DOOR.x, 4.1, DOOR.z + 0.03], 0.015, scene).raycast = () => {};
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
      // Schrift schrumpft, bis der Text ins Schild passt (obere Etagen haben Milliarden Packs)
      let fs = 92;
      const maxW = W - 36 - 2 * 40;
      do { ctx.font = `900 ${fs}px "Trebuchet MS", sans-serif`; } while (ctx.measureText(text).width > maxW && --fs > 24);
      ctx.fillText(text, W / 2, H / 2 + 4);
      counter.tex.needsUpdate = true;
    },
  };
  colliders.push(boxCollider(DOOR.x, DOOR.z + 0.05, 1.4, 0.3));

  let ceilDet = null, ducts = null;
  // ---------- Details: Lüftung, Sprinkler, Wandpfeiler, Feuerlöscher, Notausgang, Plakate ----------
  // Alles einfarbig und unbeweglich: läuft beim Zusammenfassen in die vorhandenen Sammelmaterialien (kaum Draw-Calls).
  {
    const det = new THREE.Group(); scene.add(det); static_.push(det);
    // Deckeneinbauten (Lüftung, Sprinkler) als eigene Gruppe: wird am Ende zu wenigen Meshes über die ganze Halle
    // zusammengefasst (nicht je Hallenbereich), das hält die Zahl der Draw-Calls klein.
    ceilDet = new THREE.Group(); scene.add(ceilDet);
    // Deckeneinbauten werfen keinen Schatten (sonst lange dunkle Streifen über den Gängen)
    const noSh = (m) => { const c = m.clone(); c.userData.noShadow = true; return c; };
    const duct = noSh(toon(0xd3d8de, { roughness: 0.5, metalness: 0.3 })), ductDark = noSh(toon(0xa3a9b2, { roughness: 0.5, metalness: 0.3 }));
    // Die Lüftungsrohre sind zugleich die Rohrpost der Firma: Sie laufen von der Rückwand (dort geht es zu den anderen
    // Öffnungsräumen und zur Zentrale) bis in den Schacht. Einige Stücke sind aus Glas, darin fliegen Karten (ambience.js).
    const DY = ROOM.h - 0.5, DR = 0.26;
    const zStart = ROOM.minZ + 0.05;
    const xs = [-1.65, 1.65];
    const glassRuns = [];
    const ring = noSh(M.chrome), neon = noSh(toon(0x0d3b44, { emissive: 0x3fe8ff, emissiveIntensity: 1.4, roughness: 0.4 }));
    for (const dx of xs) {
      // Anschluss an der Schachtwand (das Rohr steckt ein Stück im Schacht)
      const zJoin = CHUTE.z - Math.sqrt(CHUTE.r * CHUTE.r - dx * dx);
      const zEnd = zJoin + 0.15;
      // Rundes Rohr in 6-m-Stücken mit Muffen, Aufhängungen und Auslässen; jedes dritte Stück und das letzte vor dem Schacht aus Glas
      let seg = 0;
      for (let z0 = zStart; z0 < zEnd - 0.01; z0 += 6, seg++) {
        const len = Math.min(6, zEnd - z0);
        const last = z0 + 6 >= zEnd - 0.01;
        const glass = (seg % 3 === 1 || last) && len > 1.5;
        if (glass) {
          const z1 = last ? zJoin - 0.05 : z0 + len;
          glassRuns.push([dx, z0 + 0.04, z1 - 0.04]);
          // Chromringe mit Leuchtstreifen an beiden Enden des Glasstücks
          for (const zz of [z0 + 0.04, z1 - 0.04]) {
            part(new THREE.TorusGeometry(DR + 0.02, 0.035, 6, 18), ring, [dx, DY, zz], 0, ceilDet);
            part(new THREE.TorusGeometry(DR + 0.045, 0.012, 4, 18), neon, [dx, DY, zz + (zz < (z0 + z1) / 2 ? 0.07 : -0.07)], 0, ceilDet);
          }
          if (last) part(new THREE.CylinderGeometry(DR + 0.1, DR + 0.1, 0.12, 18), M.darkSteel, [dx, DY, zJoin - 0.06], 0, ceilDet).rotation.x = Math.PI / 2;
        } else {
          const p = part(new THREE.CylinderGeometry(DR, DR, len, 14, 1, true), duct, [dx, DY, z0 + len / 2], 0, ceilDet);
          p.rotation.x = Math.PI / 2;
          // Auslass nach unten (Gitter)
          if (len > 3) {
            part(new THREE.BoxGeometry(0.34, 0.16, 0.34), duct, [dx, DY - 0.26, z0 + 3], 0, ceilDet);
            for (let k = -1; k <= 1; k++) part(new THREE.BoxGeometry(0.3, 0.015, 0.03), ductDark, [dx, DY - 0.345, z0 + 3 + k * 0.09], 0, ceilDet);
          }
        }
        const m = part(new THREE.CylinderGeometry(DR + 0.02, DR + 0.02, 0.08, 14), ductDark, [dx, DY, z0], 0, ceilDet); m.rotation.x = Math.PI / 2;
        for (const hz of [z0 + 1.5, z0 + 4.5]) if (hz < zEnd - 0.5) {
          part(new THREE.BoxGeometry(0.03, ROOM.h - DY - 0.3, 0.03), ductDark, [dx, (ROOM.h + DY + 0.3) / 2, hz], 0, ceilDet);
          part(new THREE.TorusGeometry(DR + 0.01, 0.015, 4, 16), glass ? ring : ductDark, [dx, DY, hz], 0, ceilDet);
        }
      }
      // Wanddurchführung hinten
      const w = part(new THREE.CylinderGeometry(DR + 0.12, DR + 0.12, 0.1, 18), M.darkSteel, [dx, DY, ROOM.minZ + 0.05], 0, ceilDet); w.rotation.x = Math.PI / 2;
    }
    ducts = { xs, y: DY, r: DR, zBack: ROOM.minZ, zJoin: xs.map((dx) => CHUTE.z - Math.sqrt(CHUTE.r * CHUTE.r - dx * dx)), glass: glassRuns };
    // Sprinklerleitungen quer durch die Halle (rot) mit Sprinklerköpfen
    const red = toon(0xb8322a, { roughness: 0.5 }), brass = noSh(metal(0xd2a54a, 0.35)), pipeRed = noSh(red);
    for (let z = ROOM.minZ + 5; z < ROOM.maxZ - 6; z += 10) {
      const p = part(new THREE.CylinderGeometry(0.035, 0.035, ROOM.maxX - ROOM.minX - 0.4, 6, 1, true), pipeRed, [0, ROOM.h - 0.18, z], 0, ceilDet);
      p.rotation.z = Math.PI / 2;
      for (let x = ROOM.minX + 2; x < ROOM.maxX - 1; x += 3) {
        part(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 5), brass, [x, ROOM.h - 0.26, z], 0, ceilDet);
        part(new THREE.CylinderGeometry(0.035, 0.01, 0.025, 6), brass, [x, ROOM.h - 0.33, z], 0, ceilDet);
      }
    }
    // Wandpfeiler an den Seitenwänden, an einigen ein Feuerlöscher
    const plaster = deco(toon(0xf1e6d6, { roughness: 0.85 })), trim = deco(M.trim), crown = deco(M.crown), dred = deco(red), dsteel = deco(M.darkSteel), rubber = deco(M.rubber), white = deco(toon(0xffffff, { roughness: 0.6 }));
    let fe = 0;
    for (const wx of [ROOM.minX, ROOM.maxX]) {
      const sgn = wx < 0 ? 1 : -1;
      for (let z = ROOM.maxZ - 5; z > ROOM.minZ + 2; z -= 10) {
        if (Math.abs(z - 8) < 1 || Math.abs(z - 22) < 1) continue; // Plakate und Uhr
        part(new THREE.BoxGeometry(0.22, ROOM.h, 0.55), plaster, [wx + sgn * 0.11, ROOM.h / 2, z], 0, det);
        part(new THREE.BoxGeometry(0.26, 0.14, 0.6), trim, [wx + sgn * 0.13, 0.07, z], 0, det);
        part(new THREE.BoxGeometry(0.26, 0.12, 0.62), crown, [wx + sgn * 0.13, ROOM.h - 0.06, z], 0, det);
        if (fe++ % 2 === 0) {
          const fx = wx + sgn * 0.33;
          part(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 12), dred, [fx, 0.62, z], 0, det);
          part(new THREE.SphereGeometry(0.075, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), dred, [fx, 0.83, z], 0, det);
          part(new THREE.BoxGeometry(0.06, 0.05, 0.03), dsteel, [fx, 0.9, z], 0, det);
          part(new THREE.BoxGeometry(0.02, 0.3, 0.02), rubber, [fx + sgn * 0.08, 0.74, z + 0.03], 0, det);
          part(new THREE.BoxGeometry(0.01, 0.2, 0.2), dred, [wx + sgn * 0.225, 1.55, z], 0, det);
          part(new THREE.BoxGeometry(0.012, 0.12, 0.12), white, [wx + sgn * 0.23, 1.55, z], 0, det);
        }
      }
    }
    // Notausgang-Schild über der Eingangstür (leuchtet grün)
    const { tex: exitTex } = canvasTex(256, 96, (ctx, w, h) => {
      ctx.fillStyle = '#12a150'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff'; ctx.font = '900 40px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('AUSGANG', w / 2 + 26, h / 2 + 2);
      // laufendes Männchen + Tür
      ctx.fillRect(14, 18, 34, 60); ctx.fillStyle = '#12a150'; ctx.fillRect(20, 24, 22, 54);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(58, 26, 7, 0, 7); ctx.fill();
      ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(56, 36); ctx.lineTo(50, 58); ctx.lineTo(60, 76); ctx.moveTo(50, 58); ctx.lineTo(40, 74); ctx.moveTo(44, 44); ctx.lineTo(64, 48); ctx.stroke();
    });
    const exitBox = new THREE.Group(); exitBox.position.set(ENTRANCE.x, 3.05, ROOM.maxZ - 0.1); exitBox.rotation.y = Math.PI; scene.add(exitBox);
    part(new THREE.BoxGeometry(0.78, 0.3, 0.08), toon(0xeeeeee, { roughness: 0.6 }), [0, 0, 0], 0, exitBox);
    const exitFace = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.26), new THREE.MeshStandardMaterial({ map: exitTex, emissive: 0xffffff, emissiveMap: exitTex, emissiveIntensity: 1.1, roughness: 0.3 }));
    exitFace.position.z = 0.041; exitBox.add(exitFace);
    static_.push(exitBox);
    // Werbeplakate an den Seitenwänden (Plakat-Atlas, ein Material)
    const [, , , pv] = POSTER.uv[0];
    let pi = 0;
    for (const wx of [ROOM.minX, ROOM.maxX]) {
      const sgn = wx < 0 ? 1 : -1;
      for (let z = ROOM.maxZ - 10; z > ROOM.minZ + 6; z -= 10) {
        if (Math.abs(z - 8) < 2 || Math.abs(z - 22) < 2) continue;
        const g = new THREE.Group(); g.position.set(wx + sgn * 0.03, 2.45, z); g.rotation.y = sgn * Math.PI / 2; det.add(g);
        part(new THREE.BoxGeometry(0.98, 1.42, 0.03), deco(toon(0x2d2a2e, { roughness: 0.6 })), [0, 0, 0], 0, g);
        const [u0, v0, u1, v1] = POSTER.uv[(pi++ * 3 + 1) % SETS.length];
        const pg = new THREE.PlaneGeometry(0.9, 1.34);
        const uv = pg.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) * (u1 - u0), v0 + uv.getY(k) * (v1 - v0));
        const m = new THREE.Mesh(pg, POSTER.detMat); m.position.z = 0.017; g.add(m);
      }
    }
  }
  // Warnleuchten am Schacht: drehen sich, wenn Karten hineinfallen
  const beacons = [];
  {
    const amber = new THREE.MeshStandardMaterial({ color: 0x5a2a00, emissive: 0xff8a1c, emissiveIntensity: 0.25, roughness: 0.3 });
    amber.userData.keepMat = true;
    const dome = new THREE.MeshStandardMaterial({ color: 0xffb347, transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false });
    for (const sgn of [-1, 1]) {
      const an = sgn * 1.12, r = CHUTE.r + 0.12;
      const b = new THREE.Group(); b.position.set(Math.sin(an) * r, 3.22, Math.cos(an) * r); chute.add(b);
      part(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 16), M.darkSteel, [0, 0, 0], 0, b);
      const rotor = new THREE.Group(); rotor.position.y = 0.12; b.add(rotor);
      part(new THREE.BoxGeometry(0.16, 0.1, 0.03), amber, [0, 0, 0], 0, rotor);
      part(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 8), amber, [0, 0, 0], 0, rotor);
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), dome);
      d.position.y = 0.05; d.scale.y = 1.5; d.userData.noAO = true; b.add(d);
      beacons.push(rotor);
    }
    beacons.mat = amber;
  }

  // Schatten: feste Objekte werfen und empfangen Schatten (Glas, Konturen und Leuchtflächen nicht)
  scene.traverse((o) => {
    if (o.material === M.glass || (o.material && o.material.transparent)) o.userData.noAO = true;
    if (!o.isMesh || o.isSprite || o.isInstancedMesh) return;
    if (o.userData.outline || o.material === M.glass || (o.material && o.material.isMeshBasicMaterial)) { o.castShadow = false; return; }
    if (o === floor || o === ceil) return;
    o.castShadow = true; o.receiveShadow = true;
  });

  // Statische Teile (Wände, Regalgestelle, Lampen) zu wenigen Meshes zusammenfassen: spart Draw-Calls
  const setHidden = bakeStatic(static_, scene);
  // Entfernbare Deko, Tür und Schacht bleiben eigene Gruppen (ein-/ausblendbar), ihre Teile werden aber zusammengefasst
  glowMat.userData.keepMat = true;
  for (const d of Object.values(decor)) for (const o of d.objs) mergeParts(o);
  mergeParts(door, new Set([gate])); mergeParts(gate);
  ceilDet.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.userData.noAO = true; } });
  mergeParts(ceilDet);
  mergeParts(chute, new Set(beacons));
  for (const b of beacons) mergeParts(b);
  for (const h of clockHands) mergeParts(h);

  /** Verschrottete Regale ausblenden (oder nach einem Neustart wieder zeigen) und den Bodenschatten neu malen. */
  let shadeGone = new Set();
  function showScrapped(gone) {
    shelves.forEach((sh, i) => {
      const off = gone.has(i);
      if (sh.scrapped === off) return;
      sh.scrapped = off;
      setHidden('shelf' + i, off);
      sh.group.visible = !off;
    });
    const same = gone.size === shadeGone.size && [...gone].every((i) => shadeGone.has(i));
    if (!same) { shadeGone = new Set(gone); floorShadeTexture(lamps, shadeGone, shadeTex.image); shadeTex.needsUpdate = true; }
  }

  return {
    hits, colliders, shelves, showScrapped,
    chute: { group: chute, label: chuteLabel, glow: glowMat, light: glowLight, mouth: chuteMouth, open: 0, beacons },
    clockHands, lamps, ducts,
    decor,
    door: { group: door, gate, label: doorLabel },
    counterSign,
  };
}

// ---------- Platzierbare Stationen ----------

/** Öffnungstisch (lokal: Spieler steht vorne bei +z). */
function buildTable() {
  const table = new THREE.Group();
  part(roundBox(2.5, 0.07, 1.1, 0.025), M.oak, [0, 0.885, 0], 0.02, table);
  part(new THREE.BoxGeometry(2.36, 0.08, 0.96), M.darkSteel, [0, 0.81, 0], 0, table);
  for (const [x, z] of [[-1.15, -0.47], [1.15, -0.47], [-1.15, 0.47], [1.15, 0.47]]) {
    part(new THREE.BoxGeometry(0.05, 0.82, 0.05), M.darkSteel, [x, 0.41, z], 0.01, table);
    part(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 10), M.rubber, [x, 0.01, z], 0, table);
  }
  part(new THREE.BoxGeometry(2.3, 0.03, 0.03), M.darkSteel, [0, 0.15, -0.47], 0, table);
  part(new THREE.BoxGeometry(2.3, 0.03, 0.03), M.darkSteel, [0, 0.15, 0.47], 0, table);
  // Schneidematte unter dem Packstapel, Teppichmesser
  part(new THREE.BoxGeometry(1.0, 0.006, 0.8), toon(0xffffff, { map: cuttingMat(), roughness: 0.7 }), [-0.75, 0.923, -0.05], 0, table);
  const cutter = new THREE.Group(); cutter.position.set(-0.05, 0.935, 0.38); cutter.rotation.y = 0.5; table.add(cutter);
  part(roundBox(0.16, 0.025, 0.035, 0.01), plastic(0xf2c230), [0, 0, 0], 0.006, cutter);
  part(new THREE.BoxGeometry(0.04, 0.012, 0.02), M.chrome, [0.1, 0, 0], 0, cutter);
  // Packstapel (links) auf dem Tisch
  // Alle 100 Plätze in einem InstancedMesh mit Atlas-Textur (früher je Motiv eins mit 6 Materialien: bis zu 180 Draw-Calls je voller Tisch)
  const pile = makePackInstances(100);
  pile.castShadow = true; pile.receiveShadow = true;
  table.add(pile);
  const tiles = pile.geometry.attributes.aTile;
  const pileSlots = [];
  {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    for (let k = 0; k < 100; k++) {
      const layer = Math.floor(k / 12), i = k % 12;
      e.set(-Math.PI / 2, 0, (Math.random() - 0.5) * 0.8);
      q.setFromEuler(e);
      p.set(-1.0 + (i % 4) * 0.17 + (Math.random() - 0.5) * 0.04, 0.944 + layer * 0.037, -0.3 + Math.floor(i / 4) * 0.2);
      m4.compose(p, q, one);
      pile.setMatrixAt(k, m4);
      tiles.setX(k, (k * 7) % PACK_MATS.length);
      pileSlots.push(k);
    }
    pile.instanceMatrix.needsUpdate = true; tiles.needsUpdate = true;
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
      const w = new THREE.Mesh(packGeo, packMaterial(i * 4));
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
  const label = new Label(2.2, 0.5); label.sprite.position.set(0, 2.15, 0); table.add(label.sprite);
  const trayLabel = new Label(1.2, 0.35, { bg: '#d9fff4' }); trayLabel.sprite.position.set(0.8, 1.55, 0.3); table.add(trayLabel.sprite);
  // Pack, das gerade von einem Helfer geöffnet wird
  const openingPack = new THREE.Mesh(makePackGeometry(0.22, 0.34, 0.07), packMaterial(0));
  openingPack.castShadow = true;
  openingPack.position.set(-0.2, 1.25, 0.25); openingPack.visible = false; table.add(openingPack);
  shadowsFor(table);
  return { group: table, hits: [tableHit, trayHit], pile, pileSlots, trayPile, label, trayLabel, openingPack, shown: -1 };
}

// Geteilter Lichtfleck für alle Grading-Lampen (eine Textur, ein Material)
const LAMP_POOL = {
  geo: new THREE.PlaneGeometry(1.25, 1.0),
  m: null,
  mat() {
    if (this.m) return this.m;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,226,168,0.55)'); grad.addColorStop(0.45, 'rgba(255,226,168,0.22)'); grad.addColorStop(1, 'rgba(255,226,168,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    this.m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
    return this.m;
  },
};

/** Grading-Station mit Lampe, Lupe und Stempel. */
function buildGrading() {
  const grading = new THREE.Group();
  const deskBody = plastic(0x41557a, 0.5);
  part(roundBox(1.9, 0.8, 1.0, 0.03), deskBody, [0, 0.42, 0], 0.02, grading);
  part(new THREE.BoxGeometry(1.8, 0.06, 0.9), M.rubber, [0, 0.03, 0], 0, grading);
  for (let i = 0; i < 3; i++) {
    part(new THREE.BoxGeometry(0.5, 0.2, 0.02), plastic(0x506894, 0.45), [-0.62, 0.66 - i * 0.23, 0.505], 0.006, grading);
    part(new THREE.BoxGeometry(0.18, 0.025, 0.03), M.chrome, [-0.62, 0.7 - i * 0.23, 0.525], 0, grading);
  }
  part(roundBox(2.0, 0.06, 1.1, 0.02), toon(0xefe9dc, { roughness: 0.35 }), [0, 0.86, 0], 0.015, grading);
  // Gelenk-Lampe
  part(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 20), M.darkSteel, [-0.15, 0.91, -0.4], 0.008, grading);
  const arm1 = part(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8), M.chrome, [-0.15, 1.15, -0.4], 0, grading); arm1.rotation.x = 0.25;
  const arm2 = part(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), M.chrome, [-0.15, 1.42, -0.2], 0, grading); arm2.rotation.x = -1.1;
  const shade = part(new THREE.ConeGeometry(0.16, 0.2, 20, 1, true), toon(0xe6a92a, { roughness: 0.3, side: THREE.DoubleSide }), [-0.15, 1.52, 0.02], 0.01, grading);
  shade.rotation.x = -0.5;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0c8, emissiveIntensity: 3 }));
  bulb.position.set(0, -0.06, 0); shade.add(bulb);
  // Lichtkegel der Lampe als heller Fleck auf der Tischplatte. Früher ein echtes Punktlicht je Grading-Tisch:
  // Jedes zusätzliche Licht kostet bei jedem Pixel im Laden Rechenzeit, und beim Aufstellen oder Abbauen eines Tisches
  // musste three.js alle Shader neu übersetzen (sekundenlanger Hänger, vor allem unter Windows).
  const pool = new THREE.Mesh(LAMP_POOL.geo, LAMP_POOL.mat());
  pool.rotation.x = -Math.PI / 2; pool.position.set(-0.15, 0.893, 0.12); pool.renderOrder = 2;
  pool.userData.noAO = true; pool.raycast = () => {};
  grading.add(pool);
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
  const inPile = part(new THREE.BoxGeometry(0.3, 1, 0.42), toon(0xfbf7ee, { roughness: 0.6 }), [-0.55, 0.92, 0.15], 0.01, grading);
  inPile.visible = false;
  part(new THREE.BoxGeometry(0.6, 0.03, 0.55), plastic(0xd9a520, 0.4), [0.65, 0.905, 0.2], 0.01, grading);
  const outPile = part(new THREE.BoxGeometry(0.3, 1, 0.42), toon(0xd8f5d0, { roughness: 0.45 }), [0.65, 0.95, 0.2], 0.01, grading);
  outPile.visible = false;
  const gradingHit = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.8, 1.2), new THREE.MeshBasicMaterial());
  gradingHit.visible = false; gradingHit.position.set(-0.35, 1.1, 0); gradingHit.userData = { kind: 'grading' }; grading.add(gradingHit);
  const gradedHit = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.8, 1.2), new THREE.MeshBasicMaterial());
  gradedHit.visible = false; gradedHit.position.set(0.65, 1.1, 0); gradedHit.userData = { kind: 'graded' }; grading.add(gradedHit);
  const label = new Label(2.2, 0.5, { bg: '#e3e8ff' }); label.sprite.position.set(0, 2.15, 0); grading.add(label.sprite);
  const outLabel = new Label(1.3, 0.35, { bg: '#eaffe0' }); outLabel.sprite.position.set(0.65, 1.55, 0.3); grading.add(outLabel.sprite);
  shadowsFor(grading);
  return { group: grading, hits: [gradingHit, gradedHit], inPile, outPile, label, outLabel, stamp, lens };
}

function shadowsFor(root) {
  root.traverse((o) => {
    if (!o.isMesh || o.isSprite) return;
    if (o.material && (o.material.transparent || o.material.isMeshBasicMaterial)) { o.userData.noAO = true; return; }
    o.castShadow = true; o.receiveShadow = true;
  });
}

/** Neues Stationsmodell; Position setzt main.js. */
export function createStationMesh(type) {
  const v = type === 'table' ? buildTable() : type === 'collector' ? buildCollector() : type === 'merger' ? buildMerger() : buildGrading();
  // Feste Teile zusammenfassen; was sich bewegt oder ein-/ausgeblendet wird (Stapel, Stempel, Lupe, Schilder …), bleibt einzeln
  const stop = new Set();
  for (const [k, x] of Object.entries(v)) {
    if (k === 'group') continue;
    for (const o of Array.isArray(x) ? x : [x]) if (o && o.isObject3D) stop.add(o); else if (o && o.sprite) stop.add(o.sprite);
  }
  mergeParts(v.group, stop);
  if (v.fill) mergeParts(v.fill);
  return v;
}

/** Sammelstation: großer Gitterbehälter auf einer Palette, Roboter laden vorne ab, Bänder gehen links/rechts/vorne weg. */
function buildCollector() {
  const g = new THREE.Group();
  // Palette
  part(new THREE.BoxGeometry(2.2, 0.12, 1.6), M.oak, [0, 0.06, 0], 0.01, g);
  // Behälter: Boden, Gitterwände
  const steel = M.darkSteel;
  part(new THREE.BoxGeometry(2.0, 0.05, 1.4), steel, [0, 0.15, 0], 0, g);
  const H = 0.85;
  for (const [x, z, w, d] of [[0, -0.7, 2.0, 0.04], [0, 0.7, 2.0, 0.04], [-1.0, 0, 0.04, 1.4], [1.0, 0, 0.04, 1.4]]) {
    part(new THREE.BoxGeometry(w, 0.05, d), steel, [x, 0.15 + H, z], 0, g);
    const n = Math.round(Math.max(w, d) / 0.2);
    for (let i = 0; i <= n; i++) {
      const t = -0.5 + i / n;
      part(new THREE.BoxGeometry(0.025, H, 0.025), metal(0xc9ced6, 0.35), [x + (w > d ? t * w : 0), 0.15 + H / 2, z + (d > w ? t * d : 0)], 0, g);
    }
  }
  // gelbes Schild + Trichter-Klappen an den Ausgängen
  for (const [x, z, ry] of [[-1.05, 0, Math.PI / 2], [1.05, 0, -Math.PI / 2], [0.6, 0.75, 0]]) {
    const f = part(new THREE.BoxGeometry(0.5, 0.3, 0.05), toon(0xf2c230, { roughness: 0.4 }), [x, 0.6, z], 0.01, g);
    f.rotation.y = ry;
  }
  // Packs im Behälter (Füllhöhe zeigt main.js über scale.y)
  const fill = new THREE.Group(); fill.position.y = 0.18; g.add(fill);
  const rand = rng(31);
  for (let i = 0; i < 70; i++) {
    const p = new THREE.Mesh(packGeo, packMaterial(i));
    p.position.set(-0.85 + rand() * 1.7, rand() * 0.8, -0.55 + rand() * 1.1);
    p.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    p.castShadow = true;
    fill.add(p);
  }
  fill.scale.y = 0.01; fill.visible = false;
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.6), new THREE.MeshBasicMaterial());
  hit.visible = false; hit.position.y = 0.6; hit.userData = { kind: 'collector' }; g.add(hit);
  const label = new Label(2.2, 0.5, { bg: '#ffe9c7' }); label.sprite.position.set(0, 1.9, 0); g.add(label.sprite);
  shadowsFor(g);
  return { group: g, hits: [hit], fill, label };
}

/** Merger: kleiner Stahltrichter auf Stelzen, nimmt links / rechts / hinten je ein Band auf, vorne geht eins weg. */
function buildMerger() {
  const g = new THREE.Group();
  const steel = M.darkSteel;
  part(new THREE.BoxGeometry(1.1, 0.08, 1.1), toon(0x39414d, { roughness: 0.5 }), [0, 0.04, 0], 0.01, g);
  for (const [x, z] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) part(new THREE.BoxGeometry(0.08, 0.5, 0.08), steel, [x, 0.3, z], 0, g);
  // Trichter: vier schräge Wände
  const wall = metal(0xc9ced6, 0.35);
  for (let k = 0; k < 4; k++) {
    const w = part(new THREE.BoxGeometry(1.0, 0.04, 0.45), wall, [0, 0.82, 0], 0, g);
    const a = (k * Math.PI) / 2;
    w.position.set(Math.sin(a) * 0.36, 0.82, Math.cos(a) * 0.36);
    w.rotation.set(0, a, 0); w.rotateX(-0.6);
  }
  part(new THREE.BoxGeometry(0.5, 0.25, 0.5), steel, [0, 0.62, 0], 0, g);
  // gelber Ring + Pfeil nach vorne (Ausgang)
  part(new THREE.BoxGeometry(1.12, 0.06, 0.06), toon(0xf2c230, { roughness: 0.4 }), [0, 1.0, 0.55], 0, g);
  const arrow = part(new THREE.ConeGeometry(0.14, 0.3, 3), toon(0xf2c230, { roughness: 0.4 }), [0, 0.12, 0.42], 0, g);
  arrow.rotation.x = Math.PI / 2;
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), new THREE.MeshBasicMaterial());
  hit.visible = false; hit.position.y = 0.6; hit.userData = { kind: 'merger' }; g.add(hit);
  const label = new Label(1.8, 0.45, { bg: '#d9f0ff' }); label.sprite.position.set(0, 1.6, 0); g.add(label.sprite);
  shadowsFor(g);
  return { group: g, hits: [hit], label };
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
  table.pile.count = shown;
  table.pile.visible = shown > 0;
}

export function setCardPile(mesh, n) {
  if (n <= 0) { mesh.visible = false; return; }
  mesh.visible = true;
  const h = Math.min(0.5, 0.004 + n * 0.0012);
  mesh.scale.y = h;
  mesh.position.y = 0.92 + h / 2 + 0.03;
}
