// Förderbänder: Der Spieler verbindet im Bau-Modus die Stationen der NPCs mit Bändern.
//   Sammelstation (Packs der Roboter) → Öffnungstisch (bis zu 3 Bänder je Sammelstation)
//   Öffnungstisch (Ablage) → Grading-Station (Eingang) oder → Fallrohr
//   Grading-Station (fertige Karten) → Fallrohr
// Ohne Band bleiben die Karten an der Station liegen (oder der Spieler holt sie selbst).
// Das Fallrohr hat 6 Anschlüsse, jeder nimmt genau ein Band auf.
//   Merger: fasst bis zu 3 Bänder (Tisch, Grading oder Merger) zu einem zusammen → Fallrohr oder nächster Merger.
// Jede Bandstufe hat eine Kapazität (Karten/s); was darüber liegt, bleibt an der Station liegen.
// Bänder liegen auf einem 0,5-m-Raster, laufen nur gerade und um 90°-Ecken und kreuzen sich nicht.
// Man kann über sie hinweglaufen (sie sind flach), Helfer auch.
import * as THREE from 'three';
import { ROOM, STATION_TYPES, CHUTE, CHUTE_PORTS, SHELF_ZONE_FRONT, toWorld, stationRect } from './layout.js';
import { toon, metal, Label } from './toon.js';
import { BELT_TIERS, NPC } from './upgrades.js';
import { mergeParts } from './bake.js';

export const BELT_COST_PER_M = 2;
const CELL = 0.5;
const W = Math.round((ROOM.maxX - ROOM.minX) / CELL);
const H = Math.round((ROOM.maxZ - ROOM.minZ) / CELL);
const BELT_Y = 0.3; // Oberkante des Bands
const EMIT_EVERY = 0.5; // so oft nimmt ein Band Karten von der Station
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

const cellOf = (x, z) => {
  const i = Math.floor((x - ROOM.minX) / CELL), j = Math.floor((z - ROOM.minZ) / CELL);
  if (i < 0 || j < 0 || i >= W || j >= H) return -1;
  return j * W + i;
};
const centerOf = (c) => new THREE.Vector3(ROOM.minX + ((c % W) + 0.5) * CELL, BELT_Y, ROOM.minZ + (Math.floor(c / W) + 0.5) * CELL);

/** Anschluss einer Station in Weltkoordinaten. */
function stationPort(s, p) {
  const at = toWorld(s, p.at[0], p.at[1]);
  const edge = toWorld(s, p.edge[0], p.edge[1]);
  return { cell: cellOf(at.x, at.z), edge: new THREE.Vector3(edge.x, p.y, edge.z) };
}

export function createBelts(o) {
  const { scene } = o;
  const blocked = new Uint8Array(W * H); // Wände, Regale, Stationen, Deko, Schacht
  const occ = new Int32Array(W * H); // Band-ID, die eine Zelle belegt (0 = frei)
  const portOwner = new Map(); // Zelle eines Anschlusses -> Schlüssel (nur dieser Anschluss darf dort enden/anfangen)
  const meshes = new Map(); // Band-ID -> { group, hits, pts, len }
  const flights = new Map(); // Band-ID -> [{ d, n, v }] Karten unterwegs (nicht gespeichert)
  const emitAcc = new Map();

  // ---------- gemeinsame Materialien ----------
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x5b6472, metalness: 0.85, roughness: 0.45 }); // eigenes Material: Farbe je Ausbaustufe
  frameMat.userData.keepMat = true; // beim Zusammenfassen nicht in Eckpunktfarben umwandeln
  const legMat = metal(0x3b414c, 0.5);
  const beltCanvas = document.createElement('canvas'); beltCanvas.width = 64; beltCanvas.height = 64;
  const beltTex = new THREE.CanvasTexture(beltCanvas);
  beltTex.wrapS = beltTex.wrapT = THREE.RepeatWrapping; beltTex.colorSpace = THREE.SRGBColorSpace;
  let tierShown = -1;
  /** Ausbaustufe: Rahmenfarbe und Randstreifen des Bands. */
  function setTier(t) {
    if (t === tierShown) return;
    tierShown = t;
    const T = BELT_TIERS[t] || BELT_TIERS[0];
    const x = beltCanvas.getContext('2d');
    x.fillStyle = '#2a2d33'; x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#3c4049'; for (let y = 0; y < 64; y += 16) x.fillRect(0, y, 64, 7);
    x.fillStyle = T.edge; x.fillRect(0, 0, 4, 64); x.fillRect(60, 0, 4, 64);
    // ab Stufe 2 Pfeile in Laufrichtung
    if (t >= 2) { x.fillStyle = T.edge; for (let y = 4; y < 64; y += 32) { x.beginPath(); x.moveTo(32, y); x.lineTo(42, y + 10); x.lineTo(22, y + 10); x.fill(); } }
    beltTex.needsUpdate = true;
    frameMat.color.setHex(T.frame);
  }
  const beltMat = new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.8, metalness: 0.1 });
  const rampMat = toon(0x8f99a8, { roughness: 0.35, metalness: 0.5, side: THREE.DoubleSide });
  const hitMat = new THREE.MeshBasicMaterial();

  // Karten auf den Bändern: ein InstancedMesh für alle
  const MAX_ITEMS = 1500;
  const items = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.05, 0.3), toon(0xffffff, { roughness: 0.6 }), MAX_ITEMS);
  items.count = 0; items.frustumCulled = false; items.castShadow = true;
  items.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX_ITEMS * 3), 3);
  scene.add(items);
  const RAW = new THREE.Color(0xfbf7ee), GRADED = new THREE.Color(0xc8f5bc), PACKS = new THREE.Color(0xff8a3d);

  // ---------- Fallrohr-Anschlüsse ----------
  const ports = CHUTE_PORTS.map((p, i) => {
    const g = new THREE.Group();
    scene.add(g);
    const at = new THREE.Vector3(p.at.x, BELT_Y, p.at.z);
    const hatch = new THREE.Vector3(p.hatch.x, 1.15, p.hatch.z);
    // Klappe in der Rohrwand
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.08), toon(0x1b1f26, { roughness: 0.6 }));
    flap.position.copy(hatch); flap.lookAt(CHUTE.x, 1.15, CHUTE.z); g.add(flap);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.62, 0.05), toon(0xf2c230, { roughness: 0.4 }));
    rim.position.copy(hatch); rim.lookAt(CHUTE.x, 1.15, CHUTE.z); rim.translateZ(-0.03); g.add(rim);
    // Bodenplatte mit Nummer
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.62), toon(0x39414d, { roughness: 0.5 }));
    plate.position.set(at.x, 0.02, at.z); g.add(plate);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xff5d5d, emissiveIntensity: 1.5 }));
    lamp.position.set(hatch.x, 1.52, hatch.z); g.add(lamp);
    const label = new Label(0.36, 0.3, { bg: '#fff0b3' });
    label.set(String(i + 1));
    label.sprite.position.set(hatch.x + (at.x - hatch.x) * 0.3, 1.75, hatch.z + (at.z - hatch.z) * 0.3); g.add(label.sprite);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.9), hitMat);
    hit.visible = false; hit.position.set(at.x, 0.6, at.z); hit.userData = { kind: 'chutePort', port: i }; g.add(hit);
    // Rampe (nur sichtbar, wenn ein Band angeschlossen ist)
    const ramp = rampMesh(at, hatch.clone().setY(1.0));
    ramp.visible = false; g.add(ramp);
    lamp.material.userData.keepMat = true; // Farbe wechselt (frei / belegt)
    mergeParts(g, new Set([ramp]));
    return { i, cell: cellOf(p.at.x, p.at.z), at, hatch, lamp, label, hit, ramp, flap };
  });

  /** Schräge Rutsche mit Seitenrand zwischen Band und Station / Rohr. */
  function rampMesh(a, b) {
    const len = a.distanceTo(b);
    const m = new THREE.Group();
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.lookAt(b);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, len), rampMat);
    plate.castShadow = true; m.add(plate);
    for (const sx of [-0.22, 0.22]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, len), legMat);
      rail.position.set(sx, 0.04, 0); m.add(rail);
    }
    return m;
  }

  // ---------- Raster ----------
  function key(end) { return end.kind === 'chute' ? `c${end.port}` : `${end.kind}${end.sid}:${end.port ?? 0}`; }

  /** Anfangs- oder Endpunkt eines Bands: Zelle und Rutschen-Punkt an der Station. */
  function endpoint(end) {
    if (end.kind === 'chute') { const p = ports[end.port]; return { cell: p.cell, edge: p.hatch.clone().setY(1.0) }; }
    const s = o.stationById(end.sid);
    if (!s) return null;
    const T = STATION_TYPES[s.type];
    return stationPort(s, end.kind === 'out' ? T.outs[end.port ?? 0] : T.ins[end.port ?? 0]);
  }

  /** Statische Hindernisse neu (nach jeder Änderung am Grundriss). */
  function rebuildGrid() {
    blocked.fill(0);
    portOwner.clear();
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const z = ROOM.minZ + (j + 0.5) * CELL;
      // Im Regalbereich nur dort, wo verschrottete Regale Platz gemacht haben
      if (i === 0 || j === 0 || i === W - 1 || j === H - 1 || (z < SHELF_ZONE_FRONT && !(o.shelfFree && o.shelfFree(ROOM.minX + (i + 0.5) * CELL, z)))) blocked[j * W + i] = 1;
    }
    const block = (r, m) => {
      const i0 = Math.max(0, Math.floor((r.minX - m - ROOM.minX) / CELL)), i1 = Math.min(W - 1, Math.floor((r.maxX + m - ROOM.minX) / CELL));
      const j0 = Math.max(0, Math.floor((r.minZ - m - ROOM.minZ) / CELL)), j1 = Math.min(H - 1, Math.floor((r.maxZ + m - ROOM.minZ) / CELL));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const c = centerOf(j * W + i);
        if (c.x > r.minX - m && c.x < r.maxX + m && c.z > r.minZ - m && c.z < r.maxZ + m) blocked[j * W + i] = 1;
      }
    };
    for (const r of o.staticRects()) block(r, 0.15);
    // Einwurfplatz vor der Rohröffnung bleibt frei (dort steht der Spieler beim Einwerfen)
    block({ minX: CHUTE.x - 2.9, maxX: CHUTE.x + 2.9, minZ: CHUTE.z - CHUTE.r - 2.6, maxZ: CHUTE.z }, 0);
    for (const s of o.getState().stations) {
      block(stationRect(s, 0), 0.2);
      const T = STATION_TYPES[s.type];
      T.outs.forEach((p, k) => { const e = stationPort(s, p); if (e.cell >= 0) portOwner.set(e.cell, key({ kind: 'out', sid: s.id, port: k })); });
      T.ins.forEach((p, k) => { const e = stationPort(s, p); if (e.cell >= 0) portOwner.set(e.cell, key({ kind: 'in', sid: s.id, port: k })); });
    }
    for (const p of ports) portOwner.set(p.cell, key({ kind: 'chute', port: p.i }));
  }

  const passable = (c, keys) => c >= 0 && !blocked[c] && (!portOwner.has(c) || keys.includes(portOwner.get(c)));

  /** A* über das Raster, nur gerade Schritte, Ecken kosten etwas extra. */
  function route(a, b, keys, ownId = 0) {
    if (a < 0 || b < 0 || !passable(a, keys) || !passable(b, keys)) return null;
    if (occ[a] && occ[a] !== ownId) return null;
    if (occ[b] && occ[b] !== ownId) return null;
    const N = W * H * 4;
    const g = new Float32Array(N).fill(Infinity);
    const from = new Int32Array(N).fill(-1);
    const bx = b % W, bz = (b / W) | 0;
    const h = (c) => Math.abs(c % W - bx) + Math.abs(((c / W) | 0) - bz);
    const open = new MinHeap();
    for (let d = 0; d < 4; d++) { g[a * 4 + d] = 0; open.push(a * 4 + d, h(a)); }
    let end = -1;
    while (open.size) {
      const s = open.pop();
      const c = s >> 2, d = s & 3;
      if (c === b) { end = s; break; }
      const i = c % W, j = (c / W) | 0;
      for (let nd = 0; nd < 4; nd++) {
        if ((nd + 2) % 4 === d) continue;
        const ni = i + DIRS[nd][0], nj = j + DIRS[nd][1];
        if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
        const n = nj * W + ni;
        if (!passable(n, keys) || (occ[n] && occ[n] !== ownId)) continue;
        const ng = g[s] + 1 + (nd !== d ? 0.6 : 0);
        const ns = n * 4 + nd;
        if (ng < g[ns]) { g[ns] = ng; from[ns] = s; open.push(ns, ng + h(n)); }
      }
      if (open.size > 400000) break;
    }
    if (end < 0) return null;
    const cells = [];
    for (let s = end; s !== -1; s = from[s]) cells.push(s >> 2);
    cells.reverse();
    return cells;
  }

  /** Plant ein Band zwischen zwei Enden. Ergebnis: { cells, from, to, len, cost } oder { problem }. */
  function plan(fromEnd, toEnd, ownId = 0) {
    const A = endpoint(fromEnd), B = endpoint(toEnd);
    if (!A || !B) return { problem: 'Station fehlt' };
    const cells = route(A.cell, B.cell, [key(fromEnd), key(toEnd)], ownId);
    if (!cells) return { problem: 'kein freier Weg (Anschluss zugestellt oder Bänder im Weg)' };
    const len = cells.length * CELL;
    return { cells, from: fromEnd, to: toEnd, len, cost: Math.ceil(len * BELT_COST_PER_M) };
  }

  // ---------- Modelle ----------
  function polyline(b) {
    const A = endpoint(b.from), B = endpoint(b.to);
    const pts = [A.edge];
    const cs = b.cells.map(centerOf);
    // nur Eckpunkte behalten
    for (let k = 0; k < cs.length; k++) {
      if (k > 0 && k < cs.length - 1) {
        const p = cs[k - 1], c = cs[k], n = cs[k + 1];
        if ((p.x === c.x && c.x === n.x) || (p.z === c.z && c.z === n.z)) continue;
      }
      pts.push(cs[k]);
    }
    pts.push(B.edge);
    return pts;
  }

  function buildMesh(b) {
    const group = new THREE.Group();
    const hits = [];
    const pts = polyline(b);
    const flat = pts.slice(1, -1);
    // Rutschen an beiden Enden
    group.add(rampMesh(pts[0], pts[1]));
    if (b.to.kind !== 'chute') group.add(rampMesh(pts[pts.length - 2], pts[pts.length - 1]));
    // gerade Stücke
    for (let k = 0; k < flat.length - 1; k++) {
      const a = flat[k], c = flat[k + 1];
      const len = a.distanceTo(c) + CELL;
      const mid = a.clone().add(c).multiplyScalar(0.5);
      const seg = new THREE.Group();
      seg.position.set(mid.x, 0, mid.z);
      seg.rotation.y = Math.atan2(c.x - a.x, c.z - a.z);
      group.add(seg);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, len), frameMat);
      frame.position.y = BELT_Y - 0.06; frame.castShadow = true; frame.receiveShadow = true; seg.add(frame);
      const geo = new THREE.PlaneGeometry(0.4, len);
      const uv = geo.attributes.uv;
      // v wächst in Laufrichtung (die Ebene liegt gekippt: ihr +y zeigt nach hinten), sonst laufen Oberfläche und Pfeile rückwärts
      for (let q = 0; q < uv.count; q++) uv.setY(q, (1 - uv.getY(q)) * len * 2);
      const top = new THREE.Mesh(geo, beltMat);
      top.rotation.x = -Math.PI / 2; top.position.y = BELT_Y - 0.005; top.receiveShadow = true; seg.add(top);
      for (const sx of [-0.24, 0.24]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, len), legMat);
        rail.position.set(sx, BELT_Y + 0.01, 0); seg.add(rail);
      }
      for (let l = -len / 2 + 0.3; l < len / 2; l += 1.0) {
        for (const sx of [-0.2, 0.2]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, BELT_Y - 0.1, 0.04), legMat);
          leg.position.set(sx, (BELT_Y - 0.1) / 2, l); seg.add(leg);
        }
      }
      const hit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, len), hitMat);
      hit.visible = false; hit.position.y = 0.3; hit.userData = { kind: 'belt', bid: b.id }; seg.add(hit);
      hits.push(hit);
    }
    if (flat.length === 1) {
      const hit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), hitMat);
      hit.visible = false; hit.position.set(flat[0].x, 0.3, flat[0].z); hit.userData = { kind: 'belt', bid: b.id }; group.add(hit);
      hits.push(hit);
    }
    // Weglänge für die Karten
    const lens = [0];
    for (let k = 1; k < pts.length; k++) lens.push(lens[k - 1] + pts[k].distanceTo(pts[k - 1]));
    // Ein Band hat schnell 80 Einzelteile (Beine alle 1 m): zu wenigen Meshes zusammenfassen
    mergeParts(group);
    scene.add(group);
    return { group, hits, pts, lens, len: lens[lens.length - 1] };
  }

  function dropMesh(id) {
    const m = meshes.get(id);
    if (!m) return;
    scene.remove(m.group);
    m.group.traverse((x) => { if (x.geometry) x.geometry.dispose(); });
    meshes.delete(id);
  }

  function markCells(b, on) { for (const c of b.cells) occ[c] = on ? b.id : (occ[c] === b.id ? 0 : occ[c]); }

  const sameCells = (b) => {
    const A = endpoint(b.from), B = endpoint(b.to);
    return A && B && A.cell === b.cells[0] && B.cell === b.cells[b.cells.length - 1];
  };
  const stillFree = (b) => b.cells.every((c) => passable(c, [key(b.from), key(b.to)]) && (!occ[c] || occ[c] === b.id));

  // ---------- Karten bewegen ----------
  function deliver(b, n, v) {
    if (!n) return;
    if (b.to.kind === 'chute') { o.cashIn(n, v, b, ports[b.to.port]); return; }
    const g = o.stationById(b.to.sid);
    if (g && g.type === 'table') g.queue += n;
    else if (g) { g.queue.n += n; g.queue.v += v; if (g.type === 'merger' && b.from.kind === 'out') { const src = o.stationById(b.from.sid); g.queue.g = !!(src && (src.type === 'grading' || (src.type === 'merger' && src.queue.g))); } } else returnToSource(b, n, v);
  }
  function returnToSource(b, n, v, into = o.getState()) {
    const s = into.stations.find((x) => x.id === b.from.sid);
    if (s && s.type === 'collector') s.queue += n;
    else if (s && s.type === 'table') { s.tray.n += n; s.tray.v += v; }
    else if (s && s.type === 'merger') { s.queue.n += n; s.queue.v += v; }
    else if (s) { s.graded.n += n; s.graded.value += v; }
    else { into.pocket.n += n; into.pocket.v += v; }
  }

  const sys = {
    BELT_Y,
    ports,
    /** Alle Hitboxen (Bänder + Anschlüsse) für den Bau-Modus. */
    hits: () => [...[...meshes.values()].flatMap((m) => m.hits), ...ports.map((p) => p.hit)],
    beltById: (id) => o.getState().belts.find((b) => b.id === id),
    outBelt: (sid) => o.getState().belts.find((b) => b.from.sid === sid),
    outBelts: (sid) => o.getState().belts.filter((b) => b.from.sid === sid),
    /** Freie Ausgänge einer Station (Index in STATION_TYPES[type].outs). */
    freeOuts(sid) {
      const s = o.stationById(sid);
      if (!s) return [];
      const used = sys.outBelts(sid).map((b) => b.from.port ?? 0);
      return STATION_TYPES[s.type].outs.map((_, k) => k).filter((k) => !used.includes(k));
    },
    inBelts: (sid) => o.getState().belts.filter((b) => b.to.kind === 'in' && b.to.sid === sid),
    portBelt: (i) => o.getState().belts.find((b) => b.to.kind === 'chute' && b.to.port === i),
    freePorts: () => ports.filter((p) => !sys.portBelt(p.i)).length,

    /** Grundriss hat sich geändert: Raster neu, Bänder prüfen, notfalls neu verlegen oder abbauen. */
    rebuild() {
      const st = o.getState();
      st.belts = st.belts || [];
      rebuildGrid();
      occ.fill(0);
      const keep = [], redo = [];
      for (const b of st.belts) {
        const ok = endpoint(b.from) && endpoint(b.to) && b.cells && b.cells.length && sameCells(b) && stillFree(b);
        if (ok) { markCells(b, true); keep.push(b); } else redo.push(b);
      }
      const lost = [];
      for (const b of redo) {
        const p = endpoint(b.from) && endpoint(b.to) ? plan(b.from, b.to, b.id) : { problem: true };
        if (p.problem) { lost.push(b); continue; }
        b.cells = p.cells;
        markCells(b, true);
        keep.push(b);
        dropMesh(b.id);
      }
      for (const b of lost) sys.remove(b.id, true, true);
      st.belts = st.belts.filter((b) => !lost.includes(b));
      for (const id of [...meshes.keys()]) if (!st.belts.some((b) => b.id === id)) dropMesh(id);
      for (const b of st.belts) if (!meshes.has(b.id)) meshes.set(b.id, buildMesh(b));
      for (const p of ports) {
        const on = !!sys.portBelt(p.i);
        p.ramp.visible = on;
        p.lamp.material.emissive.setHex(on ? 0x5dff8a : 0xff5d5d);
      }
      if (lost.length && !o.quiet()) o.toast(`${lost.length} Förderband${lost.length > 1 ? 'bänder' : ''} hatte keinen Weg mehr und wurde abgebaut (Geld zurück)`);
    },

    /** Neues Band planen (für die Vorschau). */
    plan: (fromEnd, toEnd) => plan(fromEnd, toEnd),

    build(p) {
      const st = o.getState();
      const b = { id: st.nextBelt = (st.nextBelt || 0) + 1, from: p.from, to: p.to, cells: p.cells, cost: p.cost };
      st.belts.push(b);
      markCells(b, true);
      meshes.set(b.id, buildMesh(b));
      sys.rebuild();
      return b;
    },

    /** Band abbauen: Geld zurück, Karten darauf gehen ans Ziel (oder zurück zur Quelle). */
    remove(id, refund = true, keepList = false) {
      const st = o.getState();
      const b = st.belts.find((x) => x.id === id);
      if (!b) return;
      for (const it of flights.get(id) || []) {
        if (b.to.kind === 'chute' || o.stationById(b.to.sid)) deliver(b, it.n, it.v);
        else returnToSource(b, it.n, it.v);
      }
      flights.delete(id); emitAcc.delete(id);
      markCells(b, false);
      if (refund) st.money += b.cost || 0;
      if (!keepList) st.belts = st.belts.filter((x) => x !== b);
      dropMesh(id);
      if (!keepList) sys.rebuild();
    },

    /** Simulation: Karten von den Stationen aufs Band, vorwärts, am Ende abliefern. */
    tick(dt, S) {
      const st = o.getState();
      const speed = S.beltSpeed || 1.2;
      // Vorrat am Tisch: mindestens 200 Packs je npcCap, bei schnellen Öffnern so viel, wie sie verbrauchen, bis Nachschub da ist
      const useRate = (S.npcCap || 1) * NPC.seats * (S.npcSpeed || 1) * (S.openerSpeed || 1) / NPC.openWork;
      const tableMax = (len) => Math.max(200 * (S.npcCap || 1), useRate * (len / speed + 2 * EMIT_EVERY + 2 * NPC.minCycle));
      // Bandkapazität: so viele Karten nimmt ein Band je Takt höchstens mit (Rest bleibt an der Station liegen)
      const capCards = Math.max(1, (S.beltCap || Infinity) * EMIT_EVERY);
      const take = (n) => (n <= capCards ? n : Math.floor(capCards));
      for (const b of st.belts) {
        const m = meshes.get(b.id);
        const len = m ? m.len : b.cells.length * CELL + 1;
        let fl = flights.get(b.id);
        if (!fl) { fl = []; flights.set(b.id, fl); }
        let acc = (emitAcc.get(b.id) || 0) + dt;
        if (acc >= EMIT_EVERY) {
          acc = 0;
          const s = o.stationById(b.from.sid);
          if (s && s.type === 'collector' && s.queue > 0) {
            // Packs nur so viele, wie der Tisch gerade braucht (der Rest wartet in der Sammelstation)
            const t = o.stationById(b.to.sid);
            const coming = fl.reduce((a, it) => a + it.n, 0);
            const k = t ? Math.min(s.queue, Math.max(0, Math.ceil(tableMax(len) - t.queue - coming)), Math.max(1, Math.floor(capCards / 15))) : 0;
            if (k > 0) { fl.push({ d: 0, n: k, v: 0, g: 2 }); s.queue -= k; }
          } else if (s && s.type === 'table' && s.tray.n) { const k = take(s.tray.n); const v = s.tray.v * (k / s.tray.n); fl.push({ d: 0, n: k, v, g: 0 }); s.tray.n -= k; s.tray.v -= v; }
          else if (s && s.type === 'grading' && s.graded.n) { const k = take(s.graded.n); const v = s.graded.value * (k / s.graded.n); fl.push({ d: 0, n: k, v, g: 1 }); s.graded.n -= k; s.graded.value -= v; }
          else if (s && s.type === 'merger' && s.queue.n) { const k = take(s.queue.n); const v = s.queue.v * (k / s.queue.n); fl.push({ d: 0, n: k, v, g: s.queue.g ? 1 : 0 }); s.queue.n -= k; s.queue.v -= v; }
        }
        emitAcc.set(b.id, acc);
        for (const it of fl) it.d += speed * dt;
        while (fl.length && fl[0].d >= len) { const it = fl.shift(); deliver(b, it.n, it.v); }
      }
    },

    /** Karten auf den Bändern zeichnen, Band-Oberfläche laufen lassen. */
    update(dt, S) {
      beltTex.offset.y -= (S.beltSpeed || 1.2) * dt * 2;
      setTier(S.beltTier || 0);
      const st = o.getState();
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
      const up = new THREE.Vector3(0, 1, 0);
      let k = 0;
      for (const b of st.belts) {
        const m = meshes.get(b.id);
        const fl = flights.get(b.id);
        if (!m || !fl) continue;
        for (const it of fl) {
          if (k >= MAX_ITEMS) break;
          const d = Math.min(it.d, m.len);
          let s = 1;
          while (s < m.lens.length - 1 && m.lens[s] < d) s++;
          const a = m.pts[s - 1], c = m.pts[s];
          const t = (d - m.lens[s - 1]) / Math.max(1e-6, m.lens[s] - m.lens[s - 1]);
          p.lerpVectors(a, c, Math.min(1, t));
          p.y += 0.035 + Math.min(0.08, it.n * 0.0004);
          q.setFromAxisAngle(up, Math.atan2(c.x - a.x, c.z - a.z));
          const h = 1 + Math.min(2.5, it.n / 40);
          m4.compose(p, q, one.set(1, h, 1));
          items.setMatrixAt(k, m4);
          items.setColorAt(k, it.g === 2 ? PACKS : it.g ? GRADED : RAW);
          k++;
        }
      }
      items.count = k;
      items.instanceMatrix.needsUpdate = true;
      if (items.instanceColor) items.instanceColor.needsUpdate = true;
    },

    /** Karten auf den Bändern beim Speichern zurück an die Quelle (in eine Kopie des Zustands). */
    releaseInto(copy) {
      for (const b of copy.belts || []) for (const it of flights.get(b.id) || []) returnToSource(b, it.n, it.v, copy);
    },

    /** Wie viele Karten gerade auf einem Band liegen. */
    onBelt(id) { return (flights.get(id) || []).reduce((a, it) => a + it.n, 0); },

    /** Vorschau-Zellen als Instanzen (grün / rot). */
    ghost: (() => {
      const MAXG = 600;
      const ok = new THREE.MeshBasicMaterial({ color: 0x7ed957, transparent: true, opacity: 0.55, depthWrite: false });
      const bad = new THREE.MeshBasicMaterial({ color: 0xff5d5d, transparent: true, opacity: 0.55, depthWrite: false });
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.12, 0.46), ok, MAXG);
      im.count = 0; im.frustumCulled = false; im.renderOrder = 5; im.raycast = () => {};
      scene.add(im);
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), bad);
      line.visible = false; line.raycast = () => {}; scene.add(line);
      return {
        show(cells, valid) {
          im.material = valid ? ok : bad;
          const m4 = new THREE.Matrix4();
          im.count = Math.min(MAXG, cells.length);
          for (let i = 0; i < im.count; i++) { const c = centerOf(cells[i]); m4.makeTranslation(c.x, BELT_Y, c.z); im.setMatrixAt(i, m4); }
          im.instanceMatrix.needsUpdate = true;
          line.visible = false;
        },
        /** Rote Linie zum Ziel, wenn kein Weg gefunden wurde. */
        miss(a, b) {
          im.count = 0;
          if (!a || !b) { line.visible = false; return; }
          line.visible = true;
          const A = a.clone().setY(BELT_Y + 0.2), B = b.clone().setY(BELT_Y + 0.2);
          line.position.copy(A).add(B).multiplyScalar(0.5);
          line.scale.set(1, A.distanceTo(B), 1);
          line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
        },
        hide() { im.count = 0; line.visible = false; },
      };
    })(),
    endpoint,
  };
  return sys;
}

class MinHeap {
  constructor() { this.items = []; this.prio = []; }
  get size() { return this.items.length; }
  push(item, p) {
    const it = this.items, pr = this.prio;
    let i = it.length; it.push(item); pr.push(p);
    while (i > 0) {
      const par = (i - 1) >> 1;
      if (pr[par] <= p) break;
      it[i] = it[par]; pr[i] = pr[par]; i = par;
    }
    it[i] = item; pr[i] = p;
  }
  pop() {
    const it = this.items, pr = this.prio;
    const top = it[0];
    const li = it.pop(), lp = pr.pop();
    if (it.length) {
      let i = 0;
      const n = it.length;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && pr[c + 1] < pr[c]) c++;
        if (pr[c] >= lp) break;
        it[i] = it[c]; pr[i] = pr[c]; i = c;
      }
      it[i] = li; pr[i] = lp;
    }
    return top;
  }
}
