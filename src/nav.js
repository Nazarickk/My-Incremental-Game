// Wegfindung für Helfer: Raster (0,5 m) über die Etage, A* mit Wegglättung.
// Wird neu aufgebaut, sobald Stationen verschoben oder dazugestellt werden.
import { ROOM } from './layout.js';

const CELL = 0.5;
const W = Math.round((ROOM.maxX - ROOM.minX) / CELL);
const H = Math.round((ROOM.maxZ - ROOM.minZ) / CELL);
const INFLATE = 0.3; // Radius der Helfer

export class NavGrid {
  constructor() {
    this.blocked = new Uint8Array(W * H);
    this.cache = new Map();
    this.fields = new Map();
    this.uses = new Map();
    this.fieldsLeft = Infinity;
  }

  /** Wie viele große Wegfelder im laufenden Bild noch neu gerechnet werden dürfen (der Rest nimmt A*). */
  frameBudget(n) { this.fieldsLeft = n; }

  /** rects: [{minX,maxX,minZ,maxZ}] */
  rebuild(rects) {
    this.blocked.fill(0);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      if (i === 0 || j === 0 || i === W - 1 || j === H - 1) this.blocked[j * W + i] = 1;
    }
    for (const r of rects) {
      const i0 = Math.max(0, Math.floor((r.minX - INFLATE - ROOM.minX) / CELL));
      const i1 = Math.min(W - 1, Math.floor((r.maxX + INFLATE - ROOM.minX) / CELL));
      const j0 = Math.max(0, Math.floor((r.minZ - INFLATE - ROOM.minZ) / CELL));
      const j1 = Math.min(H - 1, Math.floor((r.maxZ + INFLATE - ROOM.minZ) / CELL));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) this.blocked[j * W + i] = 1;
    }
    this.cache.clear();
    this.fields = new Map();
    this.uses = new Map();
  }

  /**
   * Wegfeld zu einer oft benutzten Zelle (z. B. Ablageplatz der Roboter): einmal Dijkstra über die ganze Etage,
   * danach ist jeder Weg dorthin (oder von dort weg) nur noch ein Nachlaufen der Vorgänger. Roboter fahren bei
   * jeder Tour zu einem anderen Regal, darum hilft der Wege-Cache dort kaum.
   */
  field(hub) {
    let f = this.fields.get(hub);
    if (f) return f;
    const next = new Int32Array(W * H).fill(-1);
    const dist = new Float32Array(W * H).fill(Infinity);
    const heap = new Heap();
    dist[hub] = 0; next[hub] = hub; heap.push(hub, 0);
    while (heap.size) {
      const cur = heap.pop();
      const i = cur % W, j = (cur / W) | 0, dc = dist[cur];
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
        const n = nj * W + ni;
        if (this.blocked[n]) continue;
        if (di && dj && (this.blocked[j * W + ni] || this.blocked[nj * W + i])) continue;
        const nd = dc + (di && dj ? 1.414 : 1);
        if (nd < dist[n]) { dist[n] = nd; next[n] = cur; heap.push(n, nd); }
      }
    }
    if (this.fields.size >= 48) this.fields.delete(this.fields.keys().next().value);
    f = next;
    this.fields.set(hub, f);
    return f;
  }

  /** Zellen von a nach b über ein Wegfeld (null, wenn es für keine der beiden Zellen eins gibt). */
  fieldCells(a, b) {
    const use = (c) => { const n = (this.uses.get(c) || 0) + 1; this.uses.set(c, n); return n; };
    if (this.uses.size > 20000) this.uses.clear();
    // Ein Wegfeld (Dijkstra über die ganze Etage) kostet einige Millisekunden: höchstens frameBudget() pro Bild
    const build = (c) => (use(c) >= 3 && this.fieldsLeft > 0 ? (this.fieldsLeft--, this.field(c)) : null);
    // Vorhandene Felder zuerst (z. B. das der Roboter-Ablage), sonst würde jedes oft besuchte Regal ein eigenes bekommen
    // und die Felder verdrängten sich ständig gegenseitig
    const fb = this.fields.get(b) || (this.fields.has(a) ? null : build(b));
    if (fb) return this.follow(fb, a, b);
    const fa = this.fields.get(a) || build(a);
    if (fa) { const r = this.follow(fa, b, a); return r && r.reverse(); }
    return undefined;
  }
  follow(next, from, hub) {
    if (next[from] === -1) return null; // nicht erreichbar
    const cells = [from];
    for (let c = from; c !== hub; ) { c = next[c]; cells.push(c); }
    return cells;
  }

  /** Ecken auslassen, solange die Sichtlinie frei ist. */
  smooth(cells) {
    const out = [cells[0]];
    let k = 0;
    while (k < cells.length - 1) {
      let far = k + 1;
      for (let m = cells.length - 1; m > k + 1; m--) if (this.lineFree(cells[k], cells[m])) { far = m; break; }
      out.push(cells[far]);
      k = far;
    }
    return out;
  }

  cellOf(x, z) {
    const i = Math.max(0, Math.min(W - 1, Math.floor((x - ROOM.minX) / CELL)));
    const j = Math.max(0, Math.min(H - 1, Math.floor((z - ROOM.minZ) / CELL)));
    return j * W + i;
  }

  center(c) {
    return { x: ROOM.minX + ((c % W) + 0.5) * CELL, z: ROOM.minZ + (Math.floor(c / W) + 0.5) * CELL };
  }

  /** nächste freie Zelle (Breitensuche). */
  nearestFree(c) {
    if (!this.blocked[c]) return c;
    const seen = new Uint8Array(W * H);
    const q = [c]; seen[c] = 1;
    for (let h = 0; h < q.length; h++) {
      const cur = q[h];
      if (!this.blocked[cur]) return cur;
      const i = cur % W, j = (cur / W) | 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
        const n = nj * W + ni;
        if (!seen[n]) { seen[n] = 1; q.push(n); }
      }
    }
    return c;
  }

  lineFree(a, b) {
    const ax = a % W, az = (a / W) | 0, bx = b % W, bz = (b / W) | 0;
    const steps = Math.max(Math.abs(bx - ax), Math.abs(bz - az)) * 2;
    for (let s = 0; s <= steps; s++) {
      const t = steps ? s / steps : 0;
      const i = Math.round(ax + (bx - ax) * t), j = Math.round(az + (bz - az) * t);
      if (this.blocked[j * W + i]) return false;
    }
    return true;
  }

  /**
   * Sind alle Ziele von `from` aus erreichbar, wenn zusätzlich das Rechteck `extra` blockiert ist?
   * (Prüfung vor dem Aufstellen einer Station zwischen den Regalen: kein Regal mit Packs darf abgeschnitten werden.)
   */
  reachable(extra, from, targets) {
    const blocked = this.blocked.slice();
    const i0 = Math.max(0, Math.floor((extra.minX - INFLATE - ROOM.minX) / CELL)), i1 = Math.min(W - 1, Math.floor((extra.maxX + INFLATE - ROOM.minX) / CELL));
    const j0 = Math.max(0, Math.floor((extra.minZ - INFLATE - ROOM.minZ) / CELL)), j1 = Math.min(H - 1, Math.floor((extra.maxZ + INFLATE - ROOM.minZ) / CELL));
    for (let j = j0; j <= j1; j++) blocked.fill(1, j * W + i0, j * W + i1 + 1);
    const seen = new Uint8Array(W * H);
    const start = this.cellOf(from.x, from.z);
    const q = new Int32Array(W * H);
    let n = 0;
    if (!blocked[start]) { q[n++] = start; seen[start] = 1; }
    for (let h = 0; h < n; h++) {
      const c = q[h], i = c % W, j = (c / W) | 0;
      if (i > 0 && !seen[c - 1] && !blocked[c - 1]) { seen[c - 1] = 1; q[n++] = c - 1; }
      if (i < W - 1 && !seen[c + 1] && !blocked[c + 1]) { seen[c + 1] = 1; q[n++] = c + 1; }
      if (j > 0 && !seen[c - W] && !blocked[c - W]) { seen[c - W] = 1; q[n++] = c - W; }
      if (j < H - 1 && !seen[c + W] && !blocked[c + W]) { seen[c + W] = 1; q[n++] = c + W; }
    }
    // Ziel gilt als erreichbar, wenn eine Zelle im Umkreis von 1 m erreicht wird (Ziele liegen oft an Hindernissen)
    return targets.every((t) => {
      const ti = Math.floor((t.x - ROOM.minX) / CELL), tj = Math.floor((t.z - ROOM.minZ) / CELL);
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
        const a = ti + di, b = tj + dj;
        if (a >= 0 && b >= 0 && a < W && b < H && seen[b * W + a]) return true;
      }
      return false;
    });
  }

  /** Zellen-Pfad von a nach b (A*, 8 Richtungen). */
  search(a, b) {
    const key = a * 100000 + b;
    if (this.cache.has(key)) return this.cache.get(key);
    const viaField = this.fieldCells(a, b);
    if (viaField !== undefined) {
      const cells = viaField && this.smooth(viaField);
      this.cache.set(key, cells);
      return cells;
    }
    // Arbeitsspeicher wird wiederverwendet: Zellen gelten nur als besucht, wenn ihr Stempel zur aktuellen Suche passt
    // (spart je Suche drei neue Felder mit 19.200 Einträgen; bei vielen Robotern lief das sonst jedes Bild).
    const S = scratch();
    const stamp = ++S.run;
    const { g, from, seen, closed } = S;
    const heap = S.heap;
    heap.clear();
    const gOf = (c) => (seen[c] === stamp ? g[c] : Infinity);
    const bx = b % W, bz = (b / W) | 0;
    const hfn = (c) => { const dx = Math.abs(c % W - bx), dz = Math.abs(((c / W) | 0) - bz); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    g[a] = 0; from[a] = -1; seen[a] = stamp; heap.push(a, hfn(a));
    let found = false;
    while (heap.size) {
      const cur = heap.pop();
      if (cur === b) { found = true; break; }
      if (closed[cur] === stamp) continue;
      closed[cur] = stamp;
      const i = cur % W, j = (cur / W) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
        const n = nj * W + ni;
        if (this.blocked[n] || closed[n] === stamp) continue;
        if (di && dj && (this.blocked[j * W + ni] || this.blocked[nj * W + i])) continue;
        const ng = g[cur] + (di && dj ? 1.414 : 1);
        if (ng < gOf(n)) { g[n] = ng; from[n] = cur; seen[n] = stamp; heap.push(n, ng + hfn(n)); }
      }
    }
    let cells = null;
    if (found) {
      cells = [];
      for (let c = b; c !== -1; c = from[c]) cells.push(c);
      cells.reverse();
      cells = this.smooth(cells);
    }
    if (this.cache.size > 30000) this.cache.clear(); // 10 Roboter × 500 Regale × hin und zurück passen hinein
    this.cache.set(key, cells);
    return cells;
  }

  /** Wegpunkte (Weltkoordinaten) von (x,z) zu (tx,tz). Endet genau am Ziel. */
  path(x, z, tx, tz) {
    const a0 = this.cellOf(x, z);
    const a = this.nearestFree(a0);
    const b = this.nearestFree(this.cellOf(tx, tz));
    const cells = a === b ? [a] : this.search(a, b);
    const out = [];
    if (a !== a0) out.push(this.center(a));
    if (cells) for (let k = 1; k < cells.length - 1; k++) out.push(this.center(cells[k]));
    out.push({ x: tx, z: tz });
    return out;
  }
}

let SCRATCH = null;
function scratch() {
  if (!SCRATCH) SCRATCH = { run: 0, g: new Float32Array(W * H), from: new Int32Array(W * H), seen: new Uint32Array(W * H), closed: new Uint32Array(W * H), heap: new Heap() };
  return SCRATCH;
}

/** Binärer Heap auf festen Typed Arrays (wächst bei Bedarf). */
class Heap {
  constructor(cap = 4096) { this.items = new Int32Array(cap); this.prio = new Float32Array(cap); this.size = 0; }
  clear() { this.size = 0; }
  push(item, p) {
    if (this.size === this.items.length) {
      const it = new Int32Array(this.size * 2); it.set(this.items); this.items = it;
      const pr = new Float32Array(this.size * 2); pr.set(this.prio); this.prio = pr;
    }
    const it = this.items, pr = this.prio;
    let i = this.size++;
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
    const n = --this.size;
    const li = it[n], lp = pr[n];
    if (n) {
      let i = 0;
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
