// TCG Madness – First-Person-Demo (Erdgeschoss)
import * as THREE from 'three';
import {
  FLOOR_PACKS, UNLOCK_SHARE, COLORS, derive, openPack, gradeCard, newState, load, save, wipe,
  upgradeCost, fmtMoney, fmtInt,
} from './state.js';
import { buildWorld, setShelfCount, setTablePile, setCardPile, SPOTS, ROOM, packGeo, packMaterial } from './world.js';
import { makePerson, makeRobot, animate } from './characters.js';
import { toon, part, roundBox } from './toon.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as ui from './ui.js';

// ---------- Grundgerüst ----------
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
// Filmischer Look: weiche Schatten, Tone-Mapping, Spiegelungen über eine Raum-Umgebung
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfe9f0);
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  pmrem.dispose();
}
const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 60);
scene.add(camera);
scene.add(new THREE.HemisphereLight(0xfff8ee, 0x8a7560, 0.6));
// „Deckenlicht“: eine weiche Hauptlichtquelle von schräg oben, die Schatten wirft
const sun = new THREE.DirectionalLight(0xfff1dc, 2.0);
sun.position.set(3, 12, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -14; sun.shadow.camera.right = 14;
sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
sun.shadow.camera.near = 2; sun.shadow.camera.far = 30;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.02;
sun.shadow.radius = 4;
scene.add(sun);
// zwei schwache Fülllichter, damit Gesichter und Regale nicht zu dunkel werden
const fillA = new THREE.PointLight(0xffe6c4, 12, 16, 1.6); fillA.position.set(-6, 3.6, 2); scene.add(fillA);
const fillB = new THREE.PointLight(0xdbeaff, 12, 16, 1.6); fillB.position.set(6, 3.6, -2); scene.add(fillB);

// Nachbearbeitung: Umgebungsverdeckung (dunkle Ecken, Kontaktschatten) für einen realistischeren Look.
// Mit [G] umschaltbar, falls der Rechner zu langsam ist.
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1, 1);
gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1, scale: 1.2, samples: 12 });
gtao.blendIntensity = 0.9;
// Schilder (Sprites) und Glas sollen keine AO-Flecken bekommen: beim Normalen-Rendern ausblenden
{
  const orig = gtao._overrideVisibility.bind(gtao);
  gtao._overrideVisibility = function () {
    orig();
    this.scene.traverse((o) => {
      if ((o.isSprite || o.userData.noAO) && o.visible) { o.visible = false; this._visibilityCache.push(o); }
    });
  };
}
composer.addPass(gtao);
composer.addPass(new OutputPass());
let hiQuality = true;
try { hiQuality = localStorage.getItem('tcg-gfx') !== 'low'; } catch (e) { /* egal */ }

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

const world = buildWorld(scene);

// ---------- Spielzustand ----------
let st = load() || newState();
st.inProgress = st.inProgress || []; // laufende Öffnungen des Spielers (Restzeit)
let S = derive(st.levels);
const needed = Math.ceil(FLOOR_PACKS * UNLOCK_SHARE);
const recompute = () => { S = derive(st.levels); };

// ---------- Spieler ----------
const player = { pos: new THREE.Vector3().copy(SPOTS.playerStart), yaw: 0, pitch: -0.08, bob: 0, radius: 0.3 };
const keys = new Set();
let locked = false;
let dragMode = false;
let menuOpen = false;
let started = false;

// Hand-Ansicht (Viewmodel) an der Kamera
const view = new THREE.Group();
view.position.set(0.26, -0.24, -0.42);
view.scale.setScalar(1.0);
camera.add(view);
// Rechte Hand, Handfläche nach oben, Finger leicht gekrümmt. Jedes Glied hängt an seinem Gelenk,
// damit nichts ineinander steckt.
const hand = new THREE.Group(); view.add(hand);
{
  const skin = toon(0xe9b994, { roughness: 0.6 });
  const nail = toon(0xf3d2c2, { roughness: 0.3 });
  const sleeve = toon(0x2f8a6e, { roughness: 0.95 });
  // Glied: vom Gelenk aus nach vorne (-z), gibt das nächste Gelenk zurück
  const seg = (parent, len, r, bend = 0) => {
    const j = new THREE.Group(); j.rotation.x = bend; parent.add(j);
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 6, 12), skin);
    m.rotation.x = -Math.PI / 2; m.position.z = -len / 2; j.add(m);
    const next = new THREE.Group(); next.position.z = -len + r * 0.6; j.add(next);
    return next;
  };
  const palm = new THREE.Mesh(roundBox(0.095, 0.03, 0.1, 0.014, 3), skin);
  hand.add(palm);
  // Fingerballen
  const pad = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), skin);
  pad.scale.set(0.9, 0.45, 1); pad.position.set(0.028, 0.01, 0.025); hand.add(pad);
  const fingers = [[-0.034, 0.038, 0.0105], [-0.011, 0.043, 0.0112], [0.012, 0.041, 0.011], [0.033, 0.033, 0.0095]];
  fingers.forEach(([x, len, r], i) => {
    const base = new THREE.Group(); base.position.set(x, 0.004, -0.046 + Math.abs(i - 1.5) * 0.004); hand.add(base);
    let j = seg(base, len, r, 0.15);
    j = seg(j, len * 0.72, r * 0.94, 0.45);
    j = seg(j, len * 0.55, r * 0.86, 0.35);
    const n = new THREE.Mesh(new THREE.SphereGeometry(r * 0.75, 10, 6), nail);
    n.scale.set(1, 0.35, 1.2); n.position.set(0, -r * 0.55, r * 0.6); j.add(n);
  });
  // Daumen (rechte Hand, Handfläche oben: Daumen außen rechts)
  const tb = new THREE.Group(); tb.position.set(0.046, 0.004, 0.012); tb.rotation.set(0.1, -0.9, 0.35); hand.add(tb);
  let tj = seg(tb, 0.04, 0.0135, 0);
  tj = seg(tj, 0.032, 0.0125, 0.35);
  // Handgelenk und Unterarm mit Ärmel (nach hinten aus dem Bild)
  const fore = new THREE.Group(); fore.position.set(0, -0.004, 0.05); fore.rotation.set(0.55, -0.15, 0); hand.add(fore);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.2, 18), skin);
  wrist.rotation.x = Math.PI / 2; wrist.scale.set(1.25, 1, 0.8); wrist.position.z = 0.1; fore.add(wrist);
  const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.3, 20), sleeve);
  sl.rotation.x = Math.PI / 2; sl.position.z = 0.32; fore.add(sl);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 24), toon(0x267259, { roughness: 0.9 }));
  cuff.position.z = 0.175; fore.add(cuff);
  hand.rotation.set(0.25, 0.25, 0.08);
  hand.position.set(0, -0.02, 0.02);
}
const heldPacks = new THREE.Group(); heldPacks.position.set(0, 0.0, -0.01); heldPacks.rotation.set(0.25, 0.25, 0.08); view.add(heldPacks);
for (let i = 0; i < 8; i++) {
  const p = new THREE.Mesh(packGeo, packMaterial(i));
  p.scale.setScalar(0.9);
  p.rotation.set(-Math.PI / 2, 0, (Math.random() - 0.5) * 0.4);
  p.position.set((Math.random() - 0.5) * 0.015, 0.012 + i * 0.03, -0.01);
  p.visible = false;
  heldPacks.add(p);
}
const heldCards = part(new THREE.BoxGeometry(0.08, 1, 0.11), toon(0xfbf7ee, { roughness: 0.6 }), [0, 0.04, -0.01], 0, view);
heldCards.rotation.set(0.25, 0.25, 0.08);
heldCards.visible = false;
view.traverse((o) => { o.renderOrder = 10; o.castShadow = false; o.userData.noAO = true; });

function updateViewmodel(dt, moving) {
  player.bob += dt * (moving ? 10 : 2);
  view.position.y = -0.24 + Math.sin(player.bob) * (moving ? 0.012 : 0.004);
  view.position.x = 0.26 + Math.cos(player.bob * 0.5) * (moving ? 0.01 : 0.002);
  const h = st.hands;
  const packs = h.kind === 'packs' ? Math.min(8, Math.ceil(h.n / Math.max(1, S.carry / 8))) : 0;
  heldPacks.children.forEach((p, i) => { p.visible = i < packs; });
  if (h.kind === 'raw' || h.kind === 'graded') {
    heldCards.visible = true;
    heldCards.material = toon(h.kind === "graded" ? 0xd8f5d0 : 0xfbf7ee, { roughness: 0.6 });
    heldCards.scale.y = Math.min(0.25, 0.01 + h.n * 0.001);
    heldCards.position.y = 0.02 + heldCards.scale.y / 2;
  } else heldCards.visible = false;
}

// ---------- Steuerung ----------
function requestLock() {
  if (dragMode) return;
  try {
    const r = canvas.requestPointerLock();
    if (r && r.catch) r.catch(() => enableDrag());
  } catch (e) { enableDrag(); }
}
function enableDrag() {
  if (dragMode) return;
  dragMode = true;
  ui.toast('Maus ziehen zum Umsehen (Mauszeiger-Sperre nicht verfügbar)');
  document.body.classList.add('drag');
}
document.addEventListener('pointerlockerror', enableDrag);
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
  if (!locked && started && !menuOpen && !dragMode) showPause(true);
  if (locked) showPause(false);
});

function showPause(on) {
  document.getElementById('pause').classList.toggle('show', on);
}

document.getElementById('start-btn').onclick = () => startGame();
document.getElementById('pause').onclick = () => { showPause(false); requestLock(); };

function startGame() {
  started = true;
  st.seenIntro = true;
  document.getElementById('start').classList.remove('show');
  requestLock();
}

let mouseDown = false;
let dragDist = 0;
let holdTimer = 0;
canvas.addEventListener('mousedown', (e) => {
  if (!started || menuOpen) return;
  if (!locked && !dragMode) { requestLock(); return; }
  if (e.button !== 0) return;
  mouseDown = true; dragDist = 0; holdTimer = 0.28;
  if (locked) interact();
});
window.addEventListener('mouseup', (e) => {
  if (e.button !== 0) return;
  if (dragMode && mouseDown && dragDist < 6 && started && !menuOpen) interact();
  mouseDown = false;
});
window.addEventListener('mousemove', (e) => {
  if (!started || menuOpen) return;
  if (locked || (dragMode && mouseDown)) {
    const k = locked ? 0.0022 : 0.005;
    player.yaw -= e.movementX * k;
    player.pitch = Math.max(-1.45, Math.min(1.45, player.pitch - e.movementY * k));
    dragDist += Math.abs(e.movementX) + Math.abs(e.movementY);
  }
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Tab' || e.code === 'KeyU' || (e.code === 'Escape' && menuOpen)) {
    e.preventDefault();
    if (!started) return;
    toggleMenu();
    return;
  }
  if (e.code === 'KeyG') {
    hiQuality = !hiQuality;
    try { localStorage.setItem('tcg-gfx', hiQuality ? 'high' : 'low'); } catch (err) { /* egal */ }
    ui.toast(hiQuality ? 'Grafik: Hoch (mit Umgebungsverdeckung)' : 'Grafik: Schnell');
  }
  if (e.code === 'KeyE' && started && !menuOpen) interact();
  if (e.code === 'Space' && started && !menuOpen) { e.preventDefault(); interact(); }
  keys.add(e.code);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());

function toggleMenu(force) {
  menuOpen = force ?? !menuOpen;
  document.getElementById('menu').classList.toggle('show', menuOpen);
  if (menuOpen) {
    ui.refreshMenu();
    ui.renderMenu(st);
    if (locked) document.exitPointerLock();
  } else if (started) {
    requestLock();
  }
}
ui.initMenu(buy, () => toggleMenu(false), () => { wipe(); st = newState(); st.inProgress = []; resetAgents(); recompute(); ui.refreshMenu(); toggleMenu(false); ui.toast('Neuer Arbeitstag!'); }, () => st);

function buy(u) {
  const lvl = st.levels[u.id] || 0;
  const cost = upgradeCost(u, lvl);
  if (lvl >= u.max || st.money < cost) { ui.sfx.nope(); return; }
  st.money -= cost;
  st.levels[u.id] = lvl + 1;
  recompute();
  syncAgents();
  ui.sfx.buy();
  ui.toast(`${u.name} gekauft (Stufe ${lvl + 1})`, 'good');
  ui.renderMenu(st);
  doSave();
}

// ---------- Bewegung mit einfacher Kollision ----------
function collide(p) {
  const r = player.radius;
  p.x = Math.max(ROOM.minX + 0.5, Math.min(ROOM.maxX - 0.5, p.x));
  p.z = Math.max(ROOM.minZ + 0.5, Math.min(ROOM.maxZ - 0.5, p.z));
  for (const c of world.colliders) {
    const cx = Math.max(c.minX, Math.min(c.maxX, p.x));
    const cz = Math.max(c.minZ, Math.min(c.maxZ, p.z));
    const dx = p.x - cx, dz = p.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2);
        p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r;
      } else {
        // im Inneren: zur nächsten Kante schieben
        const pushes = [[c.minX - r - p.x, 0], [c.maxX + r - p.x, 0], [0, c.minZ - r - p.z], [0, c.maxZ + r - p.z]];
        pushes.sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]));
        p.x += pushes[0][0]; p.z += pushes[0][1];
      }
    }
  }
}

function movePlayer(dt) {
  let f = 0, s = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
  if (keys.has('KeyA')) s -= 1;
  if (keys.has('KeyD')) s += 1;
  if (keys.has('ArrowLeft')) player.yaw += dt * 2.2;
  if (keys.has('ArrowRight')) player.yaw -= dt * 2.2;
  const moving = (f || s) && !menuOpen;
  if (moving) {
    const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 7 : 4.5;
    const len = Math.hypot(f, s);
    const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
    player.pos.x += ((-sin * f + cos * s) / len) * speed * dt;
    player.pos.z += ((-cos * f - sin * s) / len) * speed * dt;
    collide(player.pos);
  }
  camera.position.set(player.pos.x, 1.6 + (moving ? Math.abs(Math.sin(player.bob)) * 0.04 : 0), player.pos.z);
  camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
  return moving;
}

// ---------- Interaktion ----------
const ray = new THREE.Raycaster();
ray.far = 3.4;
const center = new THREE.Vector2(0, 0);
let target = null;

function look() {
  ray.setFromCamera(center, camera);
  const hit = ray.intersectObjects(world.hits, false)[0];
  target = hit ? hit.object.userData : null;
  return target;
}

function screenOf(obj, dy = 1.3) {
  const v = new THREE.Vector3();
  obj.getWorldPosition(v);
  v.y += dy;
  v.project(camera);
  return [(v.x * 0.5 + 0.5) * window.innerWidth, (-v.y * 0.5 + 0.5) * window.innerHeight];
}

function promptFor(t) {
  if (!t) return '';
  const h = st.hands;
  switch (t.kind) {
    case 'shelf': {
      const n = st.shelves[t.idx];
      if (!n) return 'Regal leer';
      if (h.kind && h.kind !== 'packs') return 'Hände voll – erst Karten wegbringen';
      if (h.n >= S.carry) return 'Mehr kannst du nicht tragen (Einkaufskorb!)';
      return `Klick: ${Math.min(S.grab, n, S.carry - h.n)} Pack(s) nehmen · ${fmtInt(n)} im Regal`;
    }
    case 'table':
      if (h.kind === 'packs') return `Klick: ${fmtInt(h.n)} Packs auf den Tisch legen`;
      if (st.tableQueue > 0) return `Klick: Pack aufreißen (${fmtInt(st.tableQueue)} auf dem Tisch)`;
      return 'Öffnungstisch – bring Packs aus dem Regal';
    case 'tray':
      if (!st.tray.length) return 'Ablage leer';
      if (h.kind && h.kind !== 'raw') return 'Hände voll';
      return `Klick: ${fmtInt(st.tray.length)} Karten aufnehmen → zum Graden`;
    case 'grading':
      if (h.kind === 'raw') return `Klick: ${fmtInt(h.n)} Karten zum Graden ablegen`;
      if (st.gradeQueue.length) return `Klick: ${Math.min(S.gradePerClick, st.gradeQueue.length)} Karten graden (${fmtInt(st.gradeQueue.length)} warten)`;
      return 'Grading-Station – bring Karten aus der Ablage';
    case 'graded':
      if (!st.graded.n) return 'Noch keine fertigen Karten';
      if (h.kind && h.kind !== 'graded') return 'Hände voll';
      return `Klick: ${fmtInt(st.graded.n)} fertige Karten nehmen → Schacht`;
    case 'chute':
      if (h.kind === 'graded') return `Klick: einwerfen für ${fmtMoney(h.value * S.valueMult)}`;
      return 'Schacht – hier werden gegradete Karten zu Geld';
    case 'terminal':
      return 'Klick: Upgrade-Menü öffnen';
    case 'door':
      return st.unlocked ? '1. Stock: kommt in der nächsten Version' : `1. Stock – öffnet bei 98 % (${fmtInt(Math.max(0, needed - st.stats.opened))} Packs fehlen)`;
    default: return '';
  }
}

function interact(fromHold = false) {
  const t = look();
  if (!t) return false;
  const h = st.hands;
  switch (t.kind) {
    case 'shelf': {
      const n = st.shelves[t.idx];
      if (!n || (h.kind && h.kind !== 'packs') || h.n >= S.carry) { if (!fromHold) ui.sfx.nope(); return false; }
      const take = Math.min(S.grab, n, S.carry - h.n);
      st.shelves[t.idx] -= take;
      h.kind = 'packs'; h.n += take;
      ui.sfx.grab();
      ui.floatText(`+${take} 📦`, window.innerWidth / 2, window.innerHeight / 2 - 40, 'pack');
      return true;
    }
    case 'table':
      if (h.kind === 'packs') {
        st.tableQueue += h.n; clearHands(); ui.sfx.drop();
        return true;
      }
      if (st.tableQueue > 0 && st.inProgress.length < S.parallel) {
        const k = Math.min(S.parallel - st.inProgress.length, st.tableQueue);
        for (let i = 0; i < k; i++) { st.tableQueue--; st.inProgress.push(S.openTime); }
        ui.sfx.rip();
        return true;
      }
      return false;
    case 'tray':
      if (!st.tray.length || (h.kind && h.kind !== 'raw')) return false;
      h.kind = 'raw'; h.cards.push(...st.tray); h.n = h.cards.length; st.tray = [];
      ui.sfx.grab();
      return true;
    case 'grading':
      if (h.kind === 'raw') {
        st.gradeQueue.push(...h.cards); clearHands(); ui.sfx.drop();
        return true;
      }
      if (st.gradeQueue.length) {
        const batch = st.gradeQueue.splice(0, S.gradePerClick);
        const res = gradeBatch(batch);
        ui.sfx.stamp();
        world.grading.stamp.userData.hit = 0.25;
        const [x, y] = screenOf(world.grading.group, 1.5);
        if (res.ten) ui.floatText(`Note 10! ×5`, x, y - 30, 'big');
        ui.floatText(`Ø Note ${res.avg.toFixed(1)}`, x, y, 'grade');
        return true;
      }
      return false;
    case 'graded':
      if (!st.graded.n || (h.kind && h.kind !== 'graded')) return false;
      h.kind = 'graded'; h.n += st.graded.n; h.value += st.graded.value;
      st.graded = { n: 0, value: 0 };
      ui.sfx.grab();
      return true;
    case 'chute':
      if (h.kind !== 'graded') return false;
      cashIn(h.n, h.value, true);
      clearHands();
      return true;
    case 'terminal':
      if (!fromHold) toggleMenu(true);
      return false;
    case 'door':
      if (!fromHold) ui.toast(promptFor(t));
      return false;
  }
  return false;
}

function clearHands() { st.hands = { kind: null, n: 0, cards: [], value: 0 }; }

function gradeBatch(batch) {
  let sum = 0, gsum = 0, ten = false;
  for (const c of batch) {
    const g = gradeCard(c, S);
    sum += g.value; gsum += g.grade;
    if (g.grade === 10) ten = true;
  }
  st.graded.n += batch.length;
  st.graded.value += sum;
  return { avg: gsum / Math.max(1, batch.length), ten };
}

let quiet = false; // während Aufholen keine Effekte
function cashIn(n, value, byPlayer) {
  const v = value * S.valueMult;
  st.money += v;
  st.stats.earned += v;
  if (quiet) return;
  ui.sfx.coin();
  const [x, y] = screenOf(world.chute.group, 1.6);
  ui.floatText(`+${fmtMoney(v)}`, x + (byPlayer ? 0 : (Math.random() - 0.5) * 60), y, 'money');
  const p = world.chute.group.position;
  burst(new THREE.Vector3(p.x, 1.5, p.z), Math.min(10, 3 + n / 10), 0xffe066, 1.5, true);
}

function finishOpen(byPlayer) {
  const cards = openPack(S);
  st.tray.push(...cards);
  st.stats.opened++;
  if (quiet) return;
  const tp = SPOTS.table;
  for (const c of cards.slice(0, 8)) burstCard(new THREE.Vector3(tp.x + 0.2, 1.3, tp.z + 0.2), COLORS[c.c].hex);
  if (byPlayer) ui.revealPack(cards);
  else {
    const best = cards.reduce((a, b) => (b.v > a.v ? b : a));
    if (best.r === 'M' || best.r === 'S') {
      const [x, y] = screenOf(world.table.group, 1.5);
      ui.floatText(best.r === 'S' ? 'SPECIAL ART!' : 'Mythic!', x, y, 'big');
      ui.sfx.rare();
    }
  }
}

// ---------- Partikel ----------
const particles = makeParticleSystem();
function makeParticleSystem() {
  const geo = new THREE.PlaneGeometry(0.1, 0.14);
  const pool = [];
  const mats = new Map();
  const mat = (hex) => {
    if (!mats.has(hex)) mats.set(hex, new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide }));
    return mats.get(hex);
  };
  return {
    spawn(pos, hex, vel, life = 1, size = 1) {
      let p = pool.find((q) => !q.alive);
      if (!p) {
        if (pool.length >= 300) return;
        p = { m: new THREE.Mesh(geo, mat(hex)), v: new THREE.Vector3(), alive: false };
        scene.add(p.m); pool.push(p);
      }
      p.m.material = mat(hex);
      p.m.position.copy(pos); p.v.copy(vel);
      p.life = life; p.age = 0; p.size = size; p.alive = true; p.m.visible = true;
    },
    update(dt) {
      for (const p of pool) {
        if (!p.alive) continue;
        p.age += dt;
        if (p.age > p.life) { p.alive = false; p.m.visible = false; continue; }
        p.v.y -= 5 * dt;
        p.m.position.addScaledVector(p.v, dt);
        p.m.rotation.x += dt * 6; p.m.rotation.y += dt * 4;
        p.m.scale.setScalar(p.size * Math.min(1, (1 - p.age / p.life) * 2));
      }
    },
  };
}
function burstCard(pos, hex) {
  particles.spawn(pos, new THREE.Color(hex).getHex(), new THREE.Vector3((Math.random() - 0.5) * 2.5, 2 + Math.random() * 2, (Math.random() - 0.5) * 2.5), 0.9);
}
function burst(pos, n, hex, speed = 2, coin = false) {
  for (let i = 0; i < n; i++) {
    particles.spawn(pos, hex, new THREE.Vector3((Math.random() - 0.5) * speed, 1.5 + Math.random() * speed, (Math.random() - 0.5) * speed), 0.8, coin ? 0.8 : 1);
  }
}

// ---------- Helfer (NPCs und Roboter) ----------
const agents = [];
const tmpV = new THREE.Vector3();

function setCarry(agent, kind, n) {
  const c = agent.fig.userData.rig.carry;
  while (c.children.length) c.remove(c.children[0]);
  if (!n) return;
  if (kind === 'packs') {
    for (let i = 0; i < Math.min(6, n); i++) {
      const p = new THREE.Mesh(packGeo, packMaterial(i));
      p.rotation.x = -Math.PI / 2; p.position.y = i * 0.037; c.add(p);
    }
  } else {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, Math.min(0.2, 0.01 + n * 0.002), 0.17), toon(kind === 'graded' ? 0xd8ffd0 : 0xfffdf5));
    c.add(b);
  }
}

function makeAgent(kind, slot) {
  const fig = kind === 'robot' ? makeRobot() : makePerson();
  const a = { kind, slot, fig, path: [], wait: 0, carry: 0, carryCards: [], carryValue: 0, work: 0, working: false, phase: 'idle' };
  if (kind === 'robot') {
    fig.position.set(SPOTS.robotDrop.x - slot * 0.3, 0, SPOTS.robotDrop.z - 0.5);
  } else {
    // Neue Helfer kommen von vorne in den Laden
    fig.position.set(SPOTS.playerStart.x + (Math.random() - 0.5) * 2, 0, 9);
    a.path = [new THREE.Vector3(fig.position.x, 0, 3.5), homeOf(a)];
  }
  scene.add(fig);
  if (!quiet) burst(new THREE.Vector3(fig.position.x, 1.2, fig.position.z), 10, 0xffe066, 2);
  return a;
}

function homeOf(a) {
  if (a.kind === 'opener') { const [x, z] = SPOTS.openers[a.slot]; return new THREE.Vector3(x, 0, z); }
  if (a.kind === 'grader') { const [x, z] = SPOTS.graders[a.slot]; return new THREE.Vector3(x, 0, z); }
  if (a.kind === 'runner') return new THREE.Vector3(1.9 + a.slot * 0.5, 0, 2.0);
  return SPOTS.robotDrop.clone();
}

function syncAgents() {
  const want = { robot: S.robots, opener: S.openers, grader: S.graders, runner: S.runners };
  for (const kind of Object.keys(want)) {
    const have = agents.filter((a) => a.kind === kind).length;
    for (let i = have; i < want[kind]; i++) agents.push(makeAgent(kind, i));
  }
}

function resetAgents() {
  for (const a of agents) scene.remove(a.fig);
  agents.length = 0;
}

function faceTowards(fig, x, z) {
  const dx = x - fig.position.x, dz = z - fig.position.z;
  if (dx * dx + dz * dz < 1e-6) return;
  const target = Math.atan2(dx, dz);
  let d = target - fig.rotation.y;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  fig.rotation.y += d * 0.25;
}

function step(a, dt) {
  const speed = (a.kind === 'robot' ? 2.6 : 2.0) * S.npcSpeed;
  if (a.path.length) {
    const p = a.path[0];
    tmpV.set(p.x - a.fig.position.x, 0, p.z - a.fig.position.z);
    const d = tmpV.length();
    const mv = speed * dt;
    if (d <= mv) { a.fig.position.x = p.x; a.fig.position.z = p.z; a.path.shift(); }
    else { a.fig.position.addScaledVector(tmpV, mv / d); }
    if (!quiet) faceTowards(a.fig, p.x, p.z);
    return true;
  }
  return false;
}

function robotPathToShelf(from, shelf) {
  const f = shelf.front;
  const cz = SPOTS.corridorZ;
  const fx = Math.max(-10.4, Math.min(10.4, f.x));
  return [new THREE.Vector3(from.x, 0, cz), new THREE.Vector3(fx, 0, cz), new THREE.Vector3(f.x, 0, f.z)];
}

function think(a, dt) {
  const pos = a.fig.position;
  if (a.wait > 0) { a.wait -= dt * S.npcSpeed; return; }
  switch (a.kind) {
    case 'robot': {
      if (a.phase === 'toShelf') {
        const n = st.shelves[a.shelf];
        if (!n) { a.phase = 'idle'; return; }
        const take = Math.min(n, Math.max(4, S.grab * 2));
        st.shelves[a.shelf] -= take; a.carry = take;
        if (!quiet) setCarry(a, 'packs', take);
        a.wait = 0.6;
        const back = robotPathToShelf(SPOTS.robotDrop, world.shelves[a.shelf]).reverse();
        back.shift(); // eigene Position
        a.path = [...back, SPOTS.robotDrop.clone()];
        a.phase = 'toTable';
        return;
      }
      if (a.phase === 'toTable') {
        st.tableQueue += a.carry; a.carry = 0;
        if (!quiet) setCarry(a, 'packs', 0);
        a.wait = 0.4; a.phase = 'idle';
        return;
      }
      if (st.tableQueue >= 200) { a.wait = 1; return; }
      // nächstes Regal mit Packs (verteilt nach Slot)
      let best = -1, bd = Infinity;
      world.shelves.forEach((s, i) => {
        if (!st.shelves[i]) return;
        const d = s.front.distanceTo(pos) + ((i + a.slot * 3) % world.shelves.length) * 0.4;
        if (d < bd) { bd = d; best = i; }
      });
      if (best < 0) { a.wait = 2; return; }
      a.shelf = best;
      a.path = robotPathToShelf(pos, world.shelves[best]);
      a.phase = 'toShelf';
      return;
    }
    case 'opener': {
      if (!quiet) faceTowards(a.fig, SPOTS.table.x, SPOTS.table.z);
      if (a.working) {
        a.work -= dt * S.npcSpeed;
        if (a.work <= 0) { a.working = false; finishOpen(false); if (!quiet) ui.sfx.rip(); }
        return;
      }
      if (st.tableQueue > 0) { st.tableQueue--; a.working = true; a.work = 5; }
      return;
    }
    case 'grader': {
      if (a.phase === 'fetch') {
        const take = st.tray.splice(0, 45);
        a.carryCards = take;
        if (!quiet) setCarry(a, 'raw', take.length);
        a.path = [homeOf(a)];
        a.phase = 'back';
        a.wait = 0.3;
        return;
      }
      if (a.phase === 'back') {
        st.gradeQueue.push(...a.carryCards); a.carryCards = [];
        if (!quiet) setCarry(a, 'raw', 0);
        a.phase = 'idle';
        return;
      }
      if (!quiet) faceTowards(a.fig, SPOTS.grading.x, SPOTS.grading.z);
      if (a.working) {
        a.work -= dt * S.npcSpeed;
        if (a.work <= 0) {
          a.working = false;
          gradeBatch(a.batch);
          if (!quiet) { world.grading.stamp.userData.hit = 0.2; ui.sfx.stamp(); }
        }
        return;
      }
      if (st.gradeQueue.length) { a.batch = st.gradeQueue.splice(0, 15); a.working = true; a.work = 2.5; return; }
      if (st.tray.length) { a.path = [SPOTS.graderPickup.clone()]; a.phase = 'fetch'; return; }
      return;
    }
    case 'runner': {
      if (a.phase === 'fetch') {
        a.carry = st.graded.n; a.carryValue = st.graded.value;
        st.graded = { n: 0, value: 0 };
        if (!a.carry) { a.phase = 'idle'; return; }
        if (!quiet) setCarry(a, 'graded', a.carry);
        a.path = [SPOTS.runnerDrop.clone()];
        a.phase = 'throw';
        a.wait = 0.3;
        return;
      }
      if (a.phase === 'throw') {
        cashIn(a.carry, a.carryValue, false);
        a.carry = 0; a.carryValue = 0;
        if (!quiet) setCarry(a, 'graded', 0);
        a.phase = 'idle'; a.wait = 0.3;
        return;
      }
      if (st.graded.n >= 15) { a.path = [SPOTS.runnerPickup.clone()]; a.phase = 'fetch'; return; }
      if (pos.distanceTo(homeOf(a)) > 0.1) a.path = [homeOf(a)];
      return;
    }
  }
}

function updateAgents(dt) {
  for (const a of agents) {
    const moving = step(a, dt);
    if (!moving) think(a, dt);
    if (!quiet) animate(a.fig, dt, moving, a.working || (a.kind === 'robot' && a.wait > 0));
  }
}

/** Beim Speichern: was Helfer in der Hand halten, zurück an die Stationen. */
function snapshot() {
  const copy = JSON.parse(JSON.stringify(st));
  for (const a of agents) {
    if (a.kind === 'robot' && a.carry) copy.tableQueue += a.carry;
    if (a.kind === 'opener' && a.working) copy.tableQueue += 1;
    if (a.kind === 'grader') { copy.gradeQueue.push(...a.carryCards); if (a.working) copy.gradeQueue.push(...a.batch); }
    if (a.kind === 'runner' && a.carry) { copy.graded.n += a.carry; copy.graded.value += a.carryValue; }
  }
  copy.tableQueue += copy.inProgress.length;
  copy.inProgress = [];
  return copy;
}
function doSave() { save(snapshot()); }

// ---------- Spiel-Update ----------
function simulate(dt) {
  // Öffnungen des Spielers
  for (let i = st.inProgress.length - 1; i >= 0; i--) {
    st.inProgress[i] -= dt;
    if (st.inProgress[i] <= 0) { st.inProgress.splice(i, 1); finishOpen(true); }
  }
  updateAgents(dt);
  if (!st.unlocked && st.stats.opened >= needed) unlockFloor();
}

function unlockFloor() {
  st.unlocked = true;
  world.door.gate.visible = false;
  if (quiet) return;
  ui.sfx.unlock();
  ui.banner('1. Stock freigeschaltet!', 'Du hast 98 % des Erdgeschosses geöffnet. Hier endet die Demo – danke fürs Spielen!');
  doSave();
}

let labelTimer = 0;
function updateWorldVisuals(dt) {
  world.shelves.forEach((s, i) => setShelfCount(s, st.shelves[i]));
  setTablePile(world.table, st.tableQueue);
  setCardPile(world.table.trayPile, st.tray.length);
  setCardPile(world.grading.inPile, st.gradeQueue.length);
  setCardPile(world.grading.outPile, st.graded.n);
  // Pack, das gerade aufgerissen wird
  const op = world.table.openingPack;
  op.visible = st.inProgress.length > 0;
  if (op.visible) {
    const t = performance.now() / 1000;
    const k = 1 - Math.min(...st.inProgress) / S.openTime;
    op.rotation.z = Math.sin(t * 30) * 0.15 * k;
    op.scale.set(1 + k * 0.3, 1 - k * 0.2, 1);
  }
  const stamp = world.grading.stamp;
  if (stamp.userData.hit > 0) { stamp.userData.hit -= dt; stamp.position.y = 0.95 + Math.max(0, stamp.userData.hit) * 0.6; }
  world.chute.funnel.rotation.y += dt * 0.6;
  world.grading.lens.rotation.z += dt * 0.5;
  world.door.gate.visible = !st.unlocked;

  labelTimer -= dt;
  if (labelTimer <= 0) {
    labelTimer = 0.2;
    world.table.label.set(['Öffnungstisch', `${fmtInt(st.tableQueue)} Packs${st.inProgress.length ? ' · öffne…' : ''}`]);
    world.table.trayLabel.set(`Ablage: ${fmtInt(st.tray.length)}`);
    world.grading.label.set(['Grading', `${fmtInt(st.gradeQueue.length)} Karten warten`]);
    world.grading.outLabel.set(`Fertig: ${fmtInt(st.graded.n)}`);
    world.chute.label.set(['SCHACHT', `Wert ×${S.valueMult.toFixed(2).replace('.', ',')}`]);
    world.door.label.set(st.unlocked ? '1. Stock: offen!' : '1. Stock 🔒 98 %');
    world.counterSign.set(FLOOR_PACKS - st.stats.opened, `${fmtInt(FLOOR_PACKS - st.stats.opened)} Packs übrig`);
  }
}

// ---------- Aufholen (Hintergrund / Offline) ----------
function catchUp(seconds) {
  if (seconds < 2) return;
  const capped = Math.min(seconds, 2 * 3600);
  const before = { money: st.money, opened: st.stats.opened };
  quiet = true;
  const stepDt = 0.25;
  for (let t = 0; t < capped; t += stepDt) simulate(stepDt);
  quiet = false;
  for (const a of agents) setCarry(a, a.kind === 'robot' ? 'packs' : a.kind === 'runner' ? 'graded' : 'raw', a.kind === 'grader' ? a.carryCards.length : a.carry);
  const dm = st.money - before.money, dp = st.stats.opened - before.opened;
  if (dm > 0.01 || dp > 0) ui.toast(`Während du weg warst: +${fmtMoney(dm)}, ${fmtInt(dp)} Packs geöffnet`, 'good');
}

// ---------- Start ----------
syncAgents();
// Helfer stehen nach dem Laden direkt an ihrem Platz
for (const a of agents) { a.path = []; const h = homeOf(a); a.fig.position.set(h.x, 0, h.z); }
if (st.unlocked) world.door.gate.visible = false;
if (st.t && agents.length) catchUp((Date.now() - st.t) / 1000);
delete st.t;
if (st.seenIntro) document.getElementById('start-btn').textContent = 'Weiter öffnen';

let hiddenAt = null;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = performance.now(); doSave(); }
  else if (hiddenAt != null) { catchUp((performance.now() - hiddenAt) / 1000); hiddenAt = null; }
});
window.addEventListener('beforeunload', doSave);
setInterval(doSave, 5000);

let last = performance.now();
let shadowTick = 0;
let menuTimer = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const moving = started ? movePlayer(dt) : (camera.position.set(player.pos.x, 1.6, player.pos.z), camera.rotation.set(player.pitch, player.yaw + Math.sin(now / 4000) * 0.25, 0, 'YXZ'), false);
  simulate(dt);
  particles.update(dt);
  updateWorldVisuals(dt);
  updateViewmodel(dt, moving);

  if (started && !menuOpen) {
    const t = look();
    ui.setPrompt(promptFor(t));
    document.getElementById('crosshair').classList.toggle('on', !!t);
    if (mouseDown && (locked || dragMode) && t && ['shelf', 'table', 'grading'].includes(t.kind)) {
      holdTimer -= dt;
      if (holdTimer <= 0) { holdTimer = 0.16; if (locked) interact(true); }
    }
  } else ui.setPrompt('');
  ui.updateHud(st, S, { left: FLOOR_PACKS - st.stats.opened, opened: st.stats.opened, needed });
  if (menuOpen) { menuTimer -= dt; if (menuTimer <= 0) { menuTimer = 0.25; ui.renderMenu(st); } }

  shadowTick = (shadowTick + 1) % 2;
  if (shadowTick === 0) renderer.shadowMap.needsUpdate = true;
  if (hiQuality) composer.render(); else renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Für Tests in der Konsole
window.__tcg = { get st() { return st; }, get S() { return S; }, interact, look, player, toggleMenu, simulate, catchUp };
