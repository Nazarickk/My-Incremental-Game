// Ereignisse in der Halle: Goldenes Regal, Kartenregen, Glücksstunde, Artis Geschenk und der Riesen-Booster.
// Hier liegen nur Ablauf und 3D-Teile; was es dafür gibt, entscheidet main.js über die Rückrufe in `g`.
//
// Leistung: Alle Teile entstehen einmal beim Laden und werden nur ein- und ausgeblendet (Shader sind dann schon übersetzt,
// siehe prewarmShaders). Kein echtes Licht: Leuchten = additive Flächen. Der Kartenregen ist ein InstancedMesh.
import * as THREE from 'three';
import { SHELF_PLACES, SHELF_ZONE_FRONT, ROOM, CHUTE_DROP } from './layout.js';
import { packGeo, packMaterial, packMaterialCount } from './world.js';

export const GOLD_SECS = 75, RAIN_SECS = 40, LUCK_SECS = 45, GIFT_SECS = 60;
export const BOSS_HP = 200;
const RAIN_N = 14;
const BOSS_SCALE = 15; // Packung 0,1 × 0,16 m → 1,5 × 2,4 m

/** Weicher Verlauf als Textur (Leuchtsäule: unten hell, oben weg · Lichtfleck: Mitte hell). */
function glowTexture(kind) {
  const c = document.createElement('canvas');
  c.width = kind === 'beam' ? 4 : 64; c.height = 64;
  const x = c.getContext('2d');
  const g = kind === 'beam' ? x.createLinearGradient(0, 64, 0, 0) : x.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, c.width, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function emojiTexture(e) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.font = '96px system-ui, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(e, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function cardTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 90;
  const x = c.getContext('2d');
  x.fillStyle = '#2b2140'; x.fillRect(0, 0, 64, 90);
  const g = x.createLinearGradient(0, 0, 64, 90); g.addColorStop(0, '#ffe066'); g.addColorStop(0.5, '#fff7d0'); g.addColorStop(1, '#ff9a3c');
  x.fillStyle = g; x.fillRect(4, 4, 56, 82);
  x.fillStyle = '#2b2140'; x.font = '900 46px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 32, 47);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * g: { scene, nav, cat, hits, player, st(), S(), shelfUsable(i), colliders(), started(), burst(pos, n, hex, speed, coin, size),
 *      onStart(type), onRainCard(left), onRainDone(), onGift(), onBossHit(weak, share), onBossDone(secs), onLuck(secs), onEnd(type, done) }
 */
export function createEvents(g) {
  const root = new THREE.Group(); g.scene.add(root);
  const glow = (color, tex, opts = {}) => new THREE.MeshBasicMaterial({ color, map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, ...opts });
  const beamTex = glowTexture('beam'), spotTex = glowTexture('spot');
  const quiet = (m) => { m.userData.noAO = true; m.raycast = () => {}; m.castShadow = false; m.frustumCulled = false; return m; };

  // ---------- Leuchtsäule: zeigt durch Regale hindurch, wo etwas los ist ----------
  const beamGeo = new THREE.CylinderGeometry(0.35, 0.6, 4.8, 18, 1, true); beamGeo.translate(0, 2.4, 0);
  const beam = quiet(new THREE.Mesh(beamGeo, glow(0xffc933, beamTex, { depthTest: false, opacity: 0.5 })));
  beam.visible = false; beam.renderOrder = 5; root.add(beam);

  // ---------- Goldenes Regal ----------
  const frame = quiet(new THREE.Mesh(new THREE.BoxGeometry(2.75, 2.6, 0.8), glow(0xffb400, null, { opacity: 0.32, side: THREE.FrontSide })));
  frame.visible = false; root.add(frame);

  // ---------- Kartenregen ----------
  const rain = quiet(new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.87), new THREE.MeshBasicMaterial({ map: cardTexture(), side: THREE.DoubleSide }), RAIN_N));
  const spots = quiet(new THREE.InstancedMesh(new THREE.PlaneGeometry(2.2, 2.2).rotateX(-Math.PI / 2), glow(0xffc933, spotTex, { opacity: 0.85 }), RAIN_N));
  rain.visible = spots.visible = false; root.add(rain, spots);

  // ---------- Geschenk über Arti ----------
  const gift = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTexture('🎁'), transparent: true, depthWrite: false }));
  gift.scale.setScalar(0.42); gift.visible = false; gift.userData.noAO = true; gift.raycast = () => {}; root.add(gift);

  // ---------- Riesen-Booster ----------
  const boss = new THREE.Group(); boss.visible = false; root.add(boss);
  const pack = quiet(new THREE.Mesh(packGeo, packMaterial(0))); pack.scale.setScalar(BOSS_SCALE); boss.add(pack);
  const halo = quiet(new THREE.Mesh(new THREE.PlaneGeometry(4.6, 5.4), glow(0xc77dff, spotTex, { opacity: 0.5 }))); halo.position.z = -0.35; boss.add(halo);
  const weak = quiet(new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), glow(0xff3df0, spotTex, { opacity: 1 }))); weak.position.z = 0.36; weak.renderOrder = 6; boss.add(weak);
  const ring = quiet(new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 28), glow(0xffffff, null, { opacity: 0.95 }))); ring.position.z = 0.37; ring.renderOrder = 7; boss.add(ring);
  const bossHit = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.5, 0.6), new THREE.MeshBasicMaterial());
  bossHit.visible = false; bossHit.userData = { kind: 'boss' }; bossHit.position.y = -100; g.scene.add(bossHit);
  g.hits.push(bossHit);

  // ---------- Ablauf ----------
  let ev = null; // laufendes Ereignis { type, left, total, … }
  let bs = null; // laufender Riesen-Booster { hp, t, fight, idle, x, z, wx, wy, tx, ty, wt, shake }
  let lastType = '';
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), zero = new THREE.Vector3(0, 0, 0);
  const free = (x, z) => { const c = g.nav.nearestFree(g.nav.cellOf(x, z)); return c == null || c < 0 ? null : g.nav.center(c); };

  function pickShelf() {
    const st = g.st(), p = g.player.pos, near = [], any = [];
    st.shelves.forEach((n, i) => {
      if (!n || !g.shelfUsable(i)) return;
      const d = Math.hypot(SHELF_PLACES[i][0] - p.x, SHELF_PLACES[i][1] - p.z);
      any.push(i); if (d > 6 && d < 38) near.push(i);
    });
    const l = near.length ? near : any;
    return l.length ? l[Math.floor(Math.random() * l.length)] : -1;
  }
  const starters = {
    gold() {
      const i = pickShelf(); if (i < 0) return false;
      const st = g.st(), S = g.S();
      const n = Math.min(st.shelves[i], Math.ceil(Math.max(12, S.carry * 1.5, (S.bagCap / 15) * 0.6)));
      const [x, z, ry] = SHELF_PLACES[i];
      ev = { type: 'gold', left: GOLD_SECS, total: GOLD_SECS, shelf: i, n, all: n, x, z };
      frame.position.set(x, 1.3, z); frame.rotation.y = ry; frame.visible = true;
      beam.position.set(x, 0, z); beam.visible = true;
      return true;
    },
    rain() {
      const p = g.player.pos, cards = [];
      for (let t = 0; t < 120 && cards.length < RAIN_N; t++) {
        const a = Math.random() * Math.PI * 2, r = 2.5 + Math.random() * 11;
        const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
        if (x < ROOM.minX + 1 || x > ROOM.maxX - 1 || z < ROOM.minZ + 1 || z > ROOM.maxZ - 1) continue;
        const c = free(x, z); if (!c || cards.some((k) => Math.hypot(k.x - c.x, k.z - c.z) < 1.4)) continue;
        cards.push({ x: c.x, z: c.z, y: 5 + Math.random() * 3, on: true });
      }
      if (cards.length < 5) return false;
      ev = { type: 'rain', left: RAIN_SECS, total: RAIN_SECS, cards, got: 0, all: cards.length };
      rain.count = spots.count = cards.length; rain.visible = spots.visible = true;
      return true;
    },
    luck() { ev = { type: 'luck', left: LUCK_SECS, total: LUCK_SECS }; g.onLuck(LUCK_SECS); return true; },
    gift() { ev = { type: 'gift', left: GIFT_SECS, total: GIFT_SECS }; gift.visible = true; return true; },
  };
  function end(done) {
    if (!ev) return;
    const t = ev.type; ev = null;
    frame.visible = beam.visible = rain.visible = spots.visible = gift.visible = false;
    g.onEnd(t, done);
  }
  /** Ereignis starten (ohne Angabe: zufällig, nicht dasselbe wie zuletzt). */
  function start(type) {
    if (ev) end(false);
    const S = g.S();
    const pool = { gold: 4 * S.goldRate, rain: 3, luck: 2, gift: 2 * S.giftRate };
    if (!type) {
      delete pool[lastType];
      let r = Math.random() * Object.values(pool).reduce((a, b) => a + b, 0);
      for (const k of Object.keys(pool)) { type = k; if ((r -= pool[k]) <= 0) break; }
    }
    if (!starters[type]()) return false;
    lastType = type;
    g.onStart(type);
    return true;
  }

  /** Freier Platz vorne in der Halle für den Riesen-Booster, möglichst mit viel Luft drumherum. */
  function bossSpot() {
    const rects = g.colliders();
    let best = null, bestV = -1e9;
    for (let z = SHELF_ZONE_FRONT + 2.5; z < CHUTE_DROP.z - 1; z += 0.8) for (let x = -10; x <= 10; x += 0.8) {
      let clear = 3;
      for (const c of rects) clear = Math.min(clear, Math.hypot(x - Math.max(c.minX, Math.min(c.maxX, x)), z - Math.max(c.minZ, Math.min(c.maxZ, z))));
      const v = clear * 3 - Math.abs(x) * 0.25 - Math.abs(z - (SHELF_ZONE_FRONT + 5)) * 0.2;
      if (v > bestV) { bestV = v; best = { x, z }; }
    }
    return best || { x: 0, z: SHELF_ZONE_FRONT + 4 };
  }
  function spawnBoss() {
    if (bs) return;
    const s = bossSpot();
    bs = { hp: BOSS_HP, t: 0, fight: 0, idle: 9, x: s.x, z: s.z, wx: 0, wy: 0.4, tx: 0, ty: 0.4, wt: 0, shake: 0 };
    pack.material = packMaterial(Math.floor(Math.random() * packMaterialCount()));
    boss.visible = true;
  }
  /** Treffer auf den Riesen-Booster. point = Trefferpunkt (Welt) oder null (R / knapp daneben gezielt). */
  function hitBoss(point) {
    if (!bs) return false;
    let w = false;
    if (point) { v3.copy(point); boss.worldToLocal(v3); w = Math.hypot(v3.x - bs.wx, v3.y - bs.wy) < 0.36; }
    bs.hp -= w ? 3 : 1; bs.idle = 0; bs.shake = Math.min(1, bs.shake + (w ? 0.35 : 0.15));
    const pos = point ? point.clone() : new THREE.Vector3(bs.x, 1.5, bs.z);
    if (bs.hp <= 0) {
      const secs = bs.fight;
      bs = null; boss.visible = false; bossHit.position.y = -100; bossHit.updateMatrixWorld(true);
      g.onBossDone(secs, new THREE.Vector3(boss.position.x, 1.5, boss.position.z));
      return true;
    }
    g.onBossHit(w, 1 - bs.hp / BOSS_HP, pos);
    return true;
  }

  function update(dt, paused) {
    const t = performance.now() / 1000, p = g.player.pos;
    if (ev && !paused) {
      ev.left -= dt;
      if (ev.type === 'rain') {
        let left = 0;
        ev.cards.forEach((c, i) => {
          if (c.on) {
            c.y = Math.max(0.95, c.y - dt * 6);
            const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz);
            if (d < 2.4 && c.y < 1.5) { c.x += (dx / d) * dt * 5; c.z += (dz / d) * dt * 5; } // die letzten Schritte kommt die Karte entgegen
            if (d < 0.9 && c.y < 1.6) { c.on = false; ev.got++; g.onRainCard(ev.got, ev.all, new THREE.Vector3(c.x, 1, c.z)); } else left++;
          }
          e3.set(0, t * 2.6 + i, 0);
          rain.setMatrixAt(i, m4.compose(v3.set(c.x, c.y + Math.sin(t * 3 + i) * 0.08, c.z), q.setFromEuler(e3), c.on ? one : zero));
          spots.setMatrixAt(i, m4.compose(v3.set(c.x, 0.03, c.z), q.identity(), c.on ? one : zero));
        });
        rain.instanceMatrix.needsUpdate = spots.instanceMatrix.needsUpdate = true;
        if (!left) { g.onRainDone(); end(true); }
      } else if (ev.type === 'gold') {
        frame.material.opacity = 0.26 + Math.sin(t * 5) * 0.1;
        // aus der Nähe reicht der goldene Schein, die Säule würde nur blenden
        beam.material.opacity = (0.5 + Math.sin(t * 3) * 0.12) * Math.max(0, Math.min(1, (Math.hypot(ev.x - p.x, ev.z - p.z) - 3) / 6));
        if (ev.n <= 0 || !g.st().shelves[ev.shelf]) end(ev.n <= 0);
      } else if (ev.type === 'gift') {
        const c = g.cat.position;
        gift.position.set(c.x, 0.85 + Math.sin(t * 3) * 0.07, c.z);
      }
      if (ev && ev.left <= 0) end(false);
    }
    if (bs) {
      bs.t += dt; bs.idle += dt; bs.wt -= dt;
      if (bs.idle < 1.5) bs.fight += dt;
      else if (bs.hp < BOSS_HP && !paused) bs.hp = Math.min(BOSS_HP, bs.hp + dt * 5); // Pause: die Folie schließt sich langsam wieder
      if (bs.wt <= 0) { bs.wt = 1.7; bs.tx = (Math.random() - 0.5) * 0.95; bs.ty = (Math.random() - 0.5) * 1.7; }
      const k = Math.min(1, dt * 4); bs.wx += (bs.tx - bs.wx) * k; bs.wy += (bs.ty - bs.wy) * k;
      bs.shake = Math.max(0, bs.shake - dt * 3);
      const hurt = 1 - bs.hp / BOSS_HP, j = bs.shake * 0.05;
      const grow = Math.min(1, bs.t * 2);
      boss.position.set(bs.x + (Math.random() - 0.5) * j, 1.55 + Math.sin(t * 1.6) * 0.07, bs.z + (Math.random() - 0.5) * j);
      boss.rotation.set(0, Math.atan2(p.x - bs.x, p.z - bs.z), Math.sin(t * 22) * 0.03 * bs.shake + Math.sin(t) * 0.02);
      boss.scale.setScalar(Math.max(0.01, grow) * (1 + bs.shake * 0.04 + hurt * 0.12));
      pack.scale.z = BOSS_SCALE * (1 + hurt * 0.9 + Math.sin(t * (4 + hurt * 16)) * 0.05 * (1 + hurt)); // bläht sich auf, kurz bevor er platzt
      halo.material.opacity = 0.35 + hurt * 0.55;
      weak.position.x = ring.position.x = bs.wx; weak.position.y = ring.position.y = bs.wy;
      weak.position.z = ring.position.z = 0.32 + hurt * 0.26;
      ring.scale.setScalar(1 + Math.sin(t * 9) * 0.14);
      bossHit.position.copy(boss.position); bossHit.rotation.y = boss.rotation.y; bossHit.updateMatrixWorld(true);
      boss.updateMatrixWorld(true);
    }
  }

  return {
    start, end, update, spawnBoss, hitBoss,
    get cur() { return ev; },
    get boss() { return bs && { share: Math.max(0, bs.hp / BOSS_HP), x: bs.x, z: bs.z }; },
    /** Packs aus dem goldenen Regal genommen. Rückgabe: wie viele davon golden sind. */
    takeGold(shelf, n) {
      if (!ev || ev.type !== 'gold' || ev.shelf !== shelf) return 0;
      const k = Math.min(n, ev.n); ev.n -= k;
      return k;
    },
    /** Arti wurde gestreichelt: Geschenk abholen. */
    takeGift() { if (!ev || ev.type !== 'gift') return false; g.onGift(); end(true); return true; },
  };
}
