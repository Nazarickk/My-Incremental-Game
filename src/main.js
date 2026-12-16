// TCG Madness – First-Person-Demo (Erdgeschoss)
import * as THREE from 'three';
import {
  FLOOR_PACKS, UNLOCK_SHARE, COLORS, derive, openPack, newState, load, save, wipe,
  fmtMoney, fmtInt, addCards, mergePile, takePile, gradePile,
} from './state.js';
import { bulkCost, bulkMult, luckyStats } from './upgrades.js';
import { buildWorld, setShelfCount, setTablePile, setCardPile, SPOTS, ROOM, packGeo, packMaterial } from './world.js';
import { makePerson, makeRobot, animate } from './characters.js';
import { toon, part } from './toon.js';
import * as ui from './ui.js';

// ---------- Grundgerüst ----------
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe3ff);
scene.fog = new THREE.Fog(0xe8f4ff, 18, 34);
const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 60);
scene.add(camera);
scene.add(new THREE.HemisphereLight(0xffffff, 0xffe2c4, 1.7));
const sun = new THREE.DirectionalLight(0xffffff, 1.8);
sun.position.set(4, 10, 6);
scene.add(sun);

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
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
view.position.set(0.32, -0.3, -0.55);
view.scale.setScalar(0.7);
camera.add(view);
const hand = new THREE.Group(); view.add(hand);
part(new THREE.SphereGeometry(0.075, 16, 12), 0xffd7b5, [0, 0, 0], 0.008, hand).scale.set(1.1, 0.8, 1.3);
part(new THREE.CapsuleGeometry(0.022, 0.05, 4, 8), 0xffd7b5, [-0.07, 0.03, -0.02], 0.006, hand).rotation.z = 0.9;
part(new THREE.CapsuleGeometry(0.06, 0.12, 4, 10), 0x2f9e7a, [0.02, -0.05, 0.12], 0.008, hand).rotation.x = 1.2;
const heldPacks = new THREE.Group(); heldPacks.position.set(0, 0.07, -0.02); view.add(heldPacks);
for (let i = 0; i < 8; i++) {
  const p = new THREE.Mesh(packGeo, packMaterial(i));
  p.scale.setScalar(0.9);
  p.rotation.set(-Math.PI / 2 + 0.2, 0, (Math.random() - 0.5) * 0.4);
  p.position.set((Math.random() - 0.5) * 0.02, i * 0.034, 0);
  p.visible = false;
  heldPacks.add(p);
}
const heldCards = part(new THREE.BoxGeometry(0.1, 1, 0.14), 0xfffdf5, [0, 0.06, -0.02], 0.004, view);
heldCards.visible = false;
view.traverse((o) => { o.renderOrder = 10; });

function updateViewmodel(dt, moving) {
  player.bob += dt * (moving ? 10 : 2);
  view.position.y = -0.27 + Math.sin(player.bob) * (moving ? 0.012 : 0.004);
  view.position.x = 0.3 + Math.cos(player.bob * 0.5) * (moving ? 0.01 : 0.002);
  const h = st.hands;
  const packs = h.kind === 'packs' ? Math.min(8, Math.ceil(h.n / Math.max(1, S.carry / 8))) : 0;
  heldPacks.children.forEach((p, i) => { p.visible = i < packs; });
  // Packs wackeln, während sie in der Hand aufgerissen werden
  heldPacks.rotation.z = st.inProgress.length ? Math.sin(performance.now() / 30) * 0.12 : 0;
  if (h.kind === 'graded') {
    heldCards.visible = true;
    heldCards.material = toon(0xd8ffd0);
    heldCards.scale.y = Math.min(0.25, 0.01 + h.n * 0.001);
    heldCards.position.y = 0.04 + heldCards.scale.y / 2;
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
  if (e.button === 2) { if (locked) ripInHand(); return; }
  if (e.button !== 0) return;
  mouseDown = true; dragDist = 0; holdTimer = 0.28;
  if (locked) interact();
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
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
  if (e.code === 'KeyE' && started && !menuOpen) interact();
  if (e.code === 'Space' && started && !menuOpen) { e.preventDefault(); interact(); }
  if (e.code === 'KeyR' && started && !menuOpen) ripInHand();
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

function buy(u, want = 1) {
  const lvl = st.levels[u.id] || 0;
  const { n, cost } = bulkCost(u, lvl, st.money, want);
  if (!n || st.money < cost) { ui.sfx.nope(); return; }
  st.money -= cost;
  st.levels[u.id] = lvl + n;
  recompute();
  syncAgents();
  ui.sfx.buy();
  if (u.key) { ui.sfx.unlock(); ui.banner(u.name, u.desc(S)); }
  else ui.toast(`${u.name} gekauft (Stufe ${lvl + n})`, 'good');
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

const ripHint = () => (S.autoOpen ? 'Öffner-Arm reißt auf' : 'Rechtsklick / R: aufreißen');

function promptFor(t) {
  const h = st.hands;
  if (!t) {
    if (h.kind === 'packs') return `${fmtInt(h.n)} Packs in der Hand · ${ripHint()}`;
    return '';
  }
  switch (t.kind) {
    case 'shelf': {
      const n = st.shelves[t.idx];
      if (!n) return 'Regal leer';
      if (h.kind && h.kind !== 'packs') return 'Hände voll – erst Karten wegbringen';
      if (h.n >= S.carry) return `Hände voll (${fmtInt(S.carry)}) · ${ripHint()}`;
      if (S.vacuum) return `Gedrückt halten: saugen (${fmtInt(S.vacuumRate)}/s) · ${fmtInt(n)} im Regal`;
      return `Klick: ${fmtInt(Math.min(S.grab, n, S.carry - h.n))} Pack(s) nehmen · ${fmtInt(n)} im Regal`;
    }
    case 'table':
      if (h.kind === 'packs') return `Klick: ${fmtInt(h.n)} Packs für die NPC-Öffner ablegen`;
      if (st.tableQueue > 0 && !h.kind) return `Klick: Packs vom Tisch nehmen (${fmtInt(st.tableQueue)})`;
      return S.openers ? 'Öffnungstisch – hier öffnen deine Helfer' : 'Öffnungstisch für NPC-Öffner (Helfer-Upgrades). Du öffnest Packs in der Hand.';
    case 'tray':
      if (!st.tray.n) return 'Ablage leer';
      return `Klick: ${fmtInt(st.tray.n)} Karten in die Kartentasche`;
    case 'grading':
      if (!S.grading) return 'Grading-Tisch gesperrt – im Upgrade-Menü (Graden) freischalten';
      if (st.pocket.n) return `Klick: ${fmtInt(st.pocket.n)} Karten aus der Tasche zum Graden ablegen`;
      if (st.gradeQueue.n) return `Klick: ${fmtInt(Math.min(S.gradePerClick, st.gradeQueue.n))} Karten graden (${fmtInt(st.gradeQueue.n)} warten)`;
      return 'Grading-Station – bring Karten aus deiner Tasche';
    case 'graded':
      if (!st.graded.n) return 'Noch keine fertigen Karten';
      if (h.kind && h.kind !== 'graded') return 'Hände voll';
      return `Klick: ${fmtInt(st.graded.n)} fertige Karten nehmen → Schacht`;
    case 'chute': {
      const graded = h.kind === 'graded' ? h.value : 0;
      const n = (h.kind === 'graded' ? h.n : 0) + st.pocket.n;
      if (!n) return 'Schacht – hier werden Karten zu Geld';
      const v = (graded + st.pocket.v) * S.valueMult * bulkMult(n, S);
      return `Klick: ${fmtInt(n)} Karten einwerfen für ${fmtMoney(v)}`;
    }
    case 'terminal':
      return 'Klick: Upgrade-Menü öffnen';
    case 'door':
      return st.unlocked ? '1. Stock: kommt in der nächsten Version' : `1. Stock – öffnet bei 98 % (${fmtInt(Math.max(0, needed - st.stats.opened))} Packs fehlen)`;
    default: return '';
  }
}

/** Packs in der Hand aufreißen: so viele, wie Hände/Messer/Greifarme gleichzeitig schaffen. */
function ripInHand(fromHold = false) {
  const h = st.hands;
  if (h.kind !== 'packs' || !h.n) { if (!fromHold) ui.sfx.nope(); return false; }
  let slots = S.parallel - st.inProgress.length;
  if (slots <= 0) return false;
  while (slots-- > 0 && h.n > 0) {
    const n = Math.min(S.packsPerRip, h.n);
    h.n -= n;
    st.inProgress.push({ t: S.openTime, n });
  }
  if (!h.n) clearHands();
  if (!quiet) ui.sfx.rip();
  return true;
}

/** Packs vom Regal nehmen (Klick oder Staubsauger). */
function takeFromShelf(idx, want) {
  const h = st.hands;
  const n = st.shelves[idx];
  if (!n || (h.kind && h.kind !== 'packs') || h.n >= S.carry) return 0;
  const take = Math.max(0, Math.min(Math.floor(want), n, S.carry - h.n));
  if (!take) return 0;
  st.shelves[idx] -= take;
  h.kind = 'packs'; h.n += take;
  return take;
}

function interact(fromHold = false) {
  const t = look();
  const h = st.hands;
  if (!t) return ripInHand(fromHold);
  switch (t.kind) {
    case 'shelf': {
      if (S.vacuum) return false; // Sauger läuft kontinuierlich, siehe vacuumTick
      const take = takeFromShelf(t.idx, S.grab);
      if (!take) { if (!fromHold) ui.sfx.nope(); return false; }
      ui.sfx.grab();
      ui.floatText(`+${fmtInt(take)} 📦`, window.innerWidth / 2, window.innerHeight / 2 - 40, 'pack');
      return true;
    }
    case 'table':
      if (h.kind === 'packs') {
        st.tableQueue += h.n; clearHands(); ui.sfx.drop();
        return true;
      }
      if (!h.kind && st.tableQueue > 0) {
        const k = Math.min(st.tableQueue, S.carry);
        st.tableQueue -= k; h.kind = 'packs'; h.n = k; ui.sfx.grab();
        return true;
      }
      return false;
    case 'tray':
      if (!st.tray.n) return false;
      mergePile(st.pocket, st.tray);
      ui.sfx.grab();
      return true;
    case 'grading':
      if (!S.grading) { if (!fromHold) { ui.sfx.nope(); ui.toast('Den Grading-Tisch schaltest du im Upgrade-Menü frei.'); } return false; }
      if (st.pocket.n) {
        mergePile(st.gradeQueue, st.pocket); ui.sfx.drop();
        return true;
      }
      if (st.gradeQueue.n) {
        const batch = takePile(st.gradeQueue, S.gradePerClick);
        const res = gradeBatch(batch);
        ui.sfx.stamp();
        world.grading.stamp.userData.hit = 0.25;
        const [x, y] = screenOf(world.grading.group, 1.5);
        if (res.ten) ui.floatText(`PSA 10! ${'×' + S.tenMult.toFixed(2).replace('.', ',')}`, x, y - 30, 'big');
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
    case 'chute': {
      const n = (h.kind === 'graded' ? h.n : 0) + st.pocket.n;
      if (!n) return false;
      const v = (h.kind === 'graded' ? h.value : 0) + st.pocket.v;
      cashIn(n, v, true);
      st.pocket = { n: 0, v: 0 };
      if (h.kind === 'graded') clearHands();
      return true;
    }
    case 'terminal':
      if (!fromHold) toggleMenu(true);
      return false;
    case 'door':
      if (!fromHold) ui.toast(promptFor(t));
      return false;
  }
  return false;
}

/** Staubsauger: solange die Maustaste am Regal gedrückt ist, fließen Packs in die Hand. */
let vacuumAcc = 0;
let vacuumFloat = 0;
function vacuumTick(dt, t) {
  if (!S.vacuum || !t || t.kind !== 'shelf') { vacuumAcc = 0; return; }
  vacuumAcc += S.vacuumRate * dt;
  if (vacuumAcc < 1) return;
  const take = takeFromShelf(t.idx, vacuumAcc);
  vacuumAcc -= Math.floor(vacuumAcc);
  if (!take) return;
  vacuumFloat += take;
  const shelf = world.shelves[t.idx];
  const p = shelf.front;
  for (let i = 0; i < Math.min(3, take); i++) {
    particles.spawn(new THREE.Vector3(p.x + (Math.random() - 0.5), 1 + Math.random(), p.z), 0x8a6cff,
      new THREE.Vector3((player.pos.x - p.x) * 1.5, 1, (player.pos.z - p.z) * 1.5), 0.5, 0.7);
  }
}

function clearHands() { st.hands = { kind: null, n: 0, value: 0 }; }

function gradeBatch(batch) {
  const g = gradePile(batch, S);
  if (S.directToChute) cashIn(batch.n, g.value, false, true);
  else { st.graded.n += batch.n; st.graded.value += g.value; }
  return g;
}

let quiet = false; // während Aufholen keine Effekte
let pipeTimer = 0;
function cashIn(n, value, byPlayer, viaPipe = false) {
  const v = value * S.valueMult * bulkMult(n, S);
  st.money += v;
  st.stats.earned += v;
  if (quiet) return;
  if (viaPipe) { // Rohrpost: leise, gedrosselt
    if (pipeTimer > 0) return;
    pipeTimer = 0.6;
  }
  ui.sfx.coin();
  const [x, y] = screenOf(world.chute.group, 1.6);
  ui.floatText(`+${fmtMoney(v)}`, x + (byPlayer ? 0 : (Math.random() - 0.5) * 60), y, 'money');
  const p = world.chute.group.position;
  burst(new THREE.Vector3(p.x, 1.5, p.z), Math.min(10, 3 + n / 10), 0xffe066, 1.5, true);
}

/** `n` Packs fertig geöffnet. Spieler-Karten gehen in die Kartentasche, NPC-Karten in die Ablage. */
function finishOpen(byPlayer, n = 1) {
  let shown = null;
  const all = [];
  let god = false;
  let packs = n;
  for (let i = 0; i < n; i++) if (S.bonusPack && Math.random() < S.bonusPack) packs++;
  for (let i = 0; i < packs; i++) {
    const lucky = st.streak > 0;
    if (lucky) st.streak--;
    const cards = openPack(lucky ? luckyStats(S) : S);
    if (S.streak && cards.some((c) => c.r === 'M' || c.r === 'S')) st.streak = S.streak;
    if (cards.god) god = true;
    all.push(...cards);
    if (!shown || cards.god || Math.max(...cards.map((c) => c.v)) > Math.max(...shown.map((c) => c.v))) shown = cards;
  }
  addCards(byPlayer ? st.pocket : st.tray, all);
  st.stats.opened += n;
  if (quiet) return;
  if (packs > n && byPlayer) ui.floatText(`+${packs - n} Bonus-Pack!`, window.innerWidth / 2, window.innerHeight / 2 - 80, 'pack');
  if (god) { ui.banner('GÖTTERPACK!', 'Jede Karte in diesem Pack ist Rare oder besser.'); ui.sfx.mythic(); }
  if (byPlayer) ui.revealPack(shown);
  else {
    const tp = SPOTS.table;
    for (const c of all.slice(0, 8)) burstCard(new THREE.Vector3(tp.x + 0.2, 1.3, tp.z + 0.2), COLORS[c.c].hex);
    const best = all.reduce((a, b) => (b.v > a.v ? b : a));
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
  const a = { kind, slot, fig, path: [], wait: 0, carry: 0, carryCards: { n: 0, v: 0 }, carryValue: 0, work: 0, working: false, phase: 'idle' };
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
  // Mehr Helfer als Plätze: zusätzliche stellen sich leicht versetzt daneben
  const spot = (list) => {
    const [x, z] = list[a.slot % list.length];
    const extra = Math.floor(a.slot / list.length);
    return new THREE.Vector3(x + extra * 0.35, 0, z + extra * 0.2);
  };
  if (a.kind === 'opener') return spot(SPOTS.openers);
  if (a.kind === 'grader') return spot(SPOTS.graders);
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
        const take = Math.min(n, Math.round(8 * S.npcCap));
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
      if (st.tableQueue >= 200 * S.npcCap) { a.wait = 1; return; }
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
        if (a.work <= 0) { a.working = false; finishOpen(false, a.packs); if (!quiet) ui.sfx.rip(); }
        return;
      }
      if (st.tableQueue > 0) {
        a.packs = Math.min(st.tableQueue, Math.floor(S.npcCap));
        st.tableQueue -= a.packs; a.working = true; a.work = 5;
      }
      return;
    }
    case 'grader': {
      if (a.phase === 'fetch') {
        const take = takePile(st.tray, Math.round(45 * S.npcCap));
        a.carryCards = take;
        if (!quiet) setCarry(a, 'raw', take.n);
        a.path = [homeOf(a)];
        a.phase = 'back';
        a.wait = 0.3;
        return;
      }
      if (a.phase === 'back') {
        mergePile(st.gradeQueue, a.carryCards);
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
      if (st.gradeQueue.n) { a.batch = takePile(st.gradeQueue, Math.round(15 * S.npcCap)); a.working = true; a.work = 2.5; return; }
      if (st.tray.n) { a.path = [SPOTS.graderPickup.clone()]; a.phase = 'fetch'; return; }
      return;
    }
    case 'runner': {
      if (a.phase === 'fetch') {
        if (st.graded.n) {
          a.carry = st.graded.n; a.carryValue = st.graded.value;
          st.graded = { n: 0, value: 0 };
        } else if (!S.graders && st.tray.n) {
          // ohne Graderinnen werfen die Helfer die Karten ungegradet ein
          const t = takePile(st.tray, st.tray.n);
          a.carry = t.n; a.carryValue = t.v;
        }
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
      if (!S.graders && st.tray.n >= 15) { a.path = [SPOTS.graderPickup.clone()]; a.phase = 'fetch'; return; }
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
    if (a.kind === 'opener' && a.working) copy.tableQueue += a.packs || 1;
    if (a.kind === 'grader') {
      copy.gradeQueue.n += a.carryCards.n; copy.gradeQueue.v += a.carryCards.v;
      if (a.working) { copy.gradeQueue.n += a.batch.n; copy.gradeQueue.v += a.batch.v; }
    }
    if (a.kind === 'runner' && a.carry) { copy.graded.n += a.carry; copy.graded.value += a.carryValue; }
  }
  // Packs, die gerade in der Hand aufgerissen werden, zurück in die Hand
  const ripping = copy.inProgress.reduce((acc, e) => acc + e.n, 0);
  if (ripping) {
    if (!copy.hands.kind || copy.hands.kind === 'packs') { copy.hands.kind = 'packs'; copy.hands.n += ripping; }
    else copy.tableQueue += ripping;
  }
  copy.inProgress = [];
  return copy;
}
function doSave() { save(snapshot()); }

// ---------- Spiel-Update ----------
function simulate(dt) {
  // Öffnungen des Spielers
  for (let i = st.inProgress.length - 1; i >= 0; i--) {
    const e = st.inProgress[i];
    e.t -= dt;
    if (e.t <= 0) { st.inProgress.splice(i, 1); finishOpen(true, e.n); }
  }
  // Mechanischer Öffner-Arm: reißt Packs in der Hand selbst auf
  if (S.autoOpen && st.hands.kind === 'packs' && st.inProgress.length < S.parallel) ripInHand(true);
  if (pipeTimer > 0) pipeTimer -= dt;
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
  setCardPile(world.table.trayPile, st.tray.n);
  setCardPile(world.grading.inPile, st.gradeQueue.n);
  setCardPile(world.grading.outPile, st.graded.n);
  // Pack, das gerade von einem NPC-Öffner aufgerissen wird
  const op = world.table.openingPack;
  const opener = agents.find((a) => a.kind === 'opener' && a.working);
  op.visible = !!opener;
  if (op.visible) {
    const t = performance.now() / 1000;
    const k = 1 - opener.work / 5;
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
    world.table.label.set(['Öffnungstisch', `${fmtInt(st.tableQueue)} Packs${opener ? ' · öffne…' : ''}`]);
    world.table.trayLabel.set(`Ablage: ${fmtInt(st.tray.n)}`);
    world.grading.label.set(S.grading ? ['Grading', `${fmtInt(st.gradeQueue.n)} Karten warten`] : ['Grading 🔒', 'Upgrade: Grading-Tisch']);
    world.grading.outLabel.set(`Fertig: ${fmtInt(st.graded.n)}`);
    world.chute.label.set(['SCHACHT', `Wert ×${S.valueMult.toFixed(2).replace('.', ',')}`]);
    world.door.label.set(st.unlocked ? '1. Stock: offen!' : '1. Stock 🔒 98 %');
    world.counterSign.set(FLOOR_PACKS - st.stats.opened, `${fmtInt(FLOOR_PACKS - st.stats.opened)} Packs übrig`);
  }
}

// ---------- Aufholen (Hintergrund / Offline) ----------
function catchUp(seconds) {
  if (seconds < 2) return;
  const capped = Math.min(seconds, S.offlineHours * 3600);
  const before = { money: st.money, opened: st.stats.opened };
  quiet = true;
  const stepDt = 0.25;
  for (let t = 0; t < capped; t += stepDt) simulate(stepDt);
  quiet = false;
  for (const a of agents) setCarry(a, a.kind === 'robot' ? 'packs' : a.kind === 'runner' ? 'graded' : 'raw', a.kind === 'grader' ? a.carryCards.n : a.carry);
  vacuumAcc = 0;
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
let menuTimer = 0;
let floatTimer = 0;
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
    // Gedrückt halten (oder Autoklick-Handschuh): wiederholt greifen, aufreißen, graden
    const holding = (mouseDown && (locked || dragMode)) || S.autoHold;
    const repeatable = t ? ['shelf', 'grading'].includes(t.kind) : st.hands.kind === 'packs';
    if (holding && t && t.kind === 'shelf' && S.vacuum) vacuumTick(dt, t);
    else if (holding && repeatable) {
      holdTimer -= dt;
      if (holdTimer <= 0) { holdTimer = S.holdInterval; interact(true); }
    }
    if (vacuumFloat) {
      floatTimer -= dt;
      if (floatTimer <= 0) { ui.floatText(`+${fmtInt(vacuumFloat)} 📦`, window.innerWidth / 2, window.innerHeight / 2 - 40, 'pack'); vacuumFloat = 0; floatTimer = 0.35; ui.sfx.grab(); }
    }
  } else ui.setPrompt('');
  ray.far = S.reach;
  ui.updateHud(st, S, { left: FLOOR_PACKS - st.stats.opened, opened: st.stats.opened, needed });
  if (menuOpen) { menuTimer -= dt; if (menuTimer <= 0) { menuTimer = 0.25; ui.renderMenu(st); } }

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Für Tests in der Konsole
window.__tcg = { get st() { return st; }, get S() { return S; }, interact, look, player, toggleMenu, simulate, catchUp, ripInHand, buy, doSave };
