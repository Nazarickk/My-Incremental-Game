// Balance-Simulation für TCG Madness: spielt das Spiel aus Spielersicht durch (Handarbeit, Laufen,
// Rucksack, Helfer, Etagen, Meilensteine, Schichtende, Album/Sets) mit den echten Formeln aus src/.
// Aufruf: node scripts/balance-sim.mjs [roi|cheap] [none|x2] [Stunden] [Qualität 0/1/2/-1] [album|noalbum]
// roi = kauft nach bestem Preis-Leistungs-Verhältnis, cheap = wie Auto-Kauf (immer das Billigste),
// x2 = Schichtende, sobald es mindestens 20 Erfahrung bzw. 60 % der bisherigen bringt (PMIN, PFAC).
const REPO = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const UP = await import(`${REPO}/src/upgrades.js`);
const STATE = await import(`${REPO}/src/state.js`);
const SH = await import(`${REPO}/src/shift.js`);
const { FLOORS } = await import(`${REPO}/src/floors.js`);
const MS = await import(`${REPO}/src/mtgsets.js`);
const { CARDS } = await import(`${REPO}/src/cards.js`);
const INV = await import(`${REPO}/src/inventory.js`);
const BO = await import(`${REPO}/src/boosters.js`);

const STRAT = process.argv[2] || 'roi'; // 'roi' | 'cheap' (Auto-Kauf)
const PRESTIGE = process.argv[3] || 'none'; // 'none' | 'x2' (Schichtende, wenn sich die Erfahrung verdoppelt)
const HOURS = +(process.argv[4] || 40);
const QUALITY = +(process.argv[5] || 0); // Booster-Qualität 0/1/2 (oder -1 = beste $/s)
const ALBUM = process.argv[6] !== 'noalbum';
const VERBOSE = process.env.V === '1';

// ---------- Zufall mit festem Startwert (gemeinsame Zufallszahlen für faire Vergleiche) ----------
const realRandom = Math.random;
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function withSeed(seed, fn) { Math.random = seeded(seed); try { return fn(); } finally { Math.random = realRandom; } }

// ---------- Grundriss: Abstand Schacht → Regale je Etage (wie layout.js) ----------
function shelfDistances(f) {
  const F = FLOORS[f];
  const NC = F.cols, ND = F.doubles;
  const minZ = -50 - (ND - 12) * 4.28;
  const colX = []; for (let i = 0; i < NC; i++) colX.push(-4.45 - (NC - 1 - i) * 2.65);
  const xs = [...colX, ...colX.map((x) => -x)];
  const rows = [minZ + 0.38]; for (let k = 0; k < ND; k++) { const c = minZ + 4.6 + k * 4.28; rows.push(c - 0.32, c + 0.32); }
  const dropZ = 30 - 6.4;
  const d = [];
  for (const z of rows) for (const x of xs) d.push(Math.abs(dropZ - z) + Math.abs(x) + 1);
  return d.sort((a, b) => a - b);
}
const DIST = FLOORS.map((_, f) => shelfDistances(f));
const distAt = (f, q) => DIST[f][Math.min(DIST[f].length - 1, Math.floor(q * DIST[f].length))];

// ---------- Erwartungswert eines Packs je Seltenheit ----------
const evCache = new Map();
function evParts(f, S) {
  const key = [f, S.mythic, S.foil, S.special, S.extraRare, S.bonusHit, S.godPack, S.boosterValue].map((v) => (+v).toFixed(5)).join('|');
  let e = evCache.get(key);
  if (e) return e;
  const sets = MS.setsOfFloor(f);
  const T = { ...S, floorValue: 1, commonMult: 1, uncommonMult: 1, rareOnly: 1, mythicMult: 1, rareMult: 1, chaseMult: 1 };
  const sum = { C: 0, U: 0, R: 0, M: 0, S: 0 };
  const N = 3000;
  withSeed(12345, () => {
    for (let i = 0; i < N; i++) {
      T.boosterSet = sets[i % sets.length];
      for (const c of STATE.openPack(T)) sum[c.r] += c.v;
    }
  });
  for (const k in sum) sum[k] /= N;
  e = sum; evCache.set(key, e);
  return e;
}
function packEV(f, S) {
  const p = evParts(f, S);
  const rare = S.rareMult;
  return FLOORS[f].value * (p.C * S.commonMult + p.U * S.uncommonMult + p.R * S.rareOnly * rare + p.M * S.mythicMult * rare * S.chaseMult + p.S * rare * S.chaseMult);
}
const gradeCache = new Map();
function gradeAvg(S) {
  const key = [S.gradeBonus, S.minGrade, S.tenMult, S.gradeStep].join('|');
  let g = gradeCache.get(key);
  if (g) return g;
  g = withSeed(7, () => { let m = 0; for (let i = 0; i < 20000; i++) m += STATE.gradeCard({ v: 1 }, S).value; return m / 20000; });
  gradeCache.set(key, g);
  return g;
}

// ---------- Album: Wahrscheinlichkeit je Karte pro Pack, daraus Bonus und komplette Sets ----------
const albumP = []; // je Etage: Liste [bonus, p, set, normal]
if (ALBUM) for (let f = 0; f < FLOORS.length; f++) {
  const sets = MS.setsOfFloor(f);
  const S = UP.derive({});
  const cnt = new Map();
  const N = 60000;
  withSeed(99 + f, () => {
    for (let i = 0; i < N; i++) {
      S.boosterSet = sets[i % sets.length];
      for (const c of STATE.openPack(S)) { const k = (c.r === 'S' ? 's' : '') + c.id; cnt.set(k, (cnt.get(k) || 0) + 1); }
    }
  });
  const list = [];
  for (const si of sets) for (const id of MS.MSETS[si].cards) {
    const r = CARDS[id].r;
    list.push([INV.bonusOf(id, r), (cnt.get(String(id)) || 0.3) / N, si, true]);
    if (r === 'R' || r === 'M') list.push([INV.bonusOf(id, 'S'), (cnt.get('s' + id) || 0.3) / N, si, false]);
  }
  albumP.push({ list, sets });
}
function albumState(packsByFloor) {
  let b = 0, sets = 0, distinct = 0;
  if (!ALBUM) return { b, sets, distinct };
  for (let f = 0; f < albumP.length; f++) {
    const N = packsByFloor[f] || 0;
    if (!N) continue;
    const per = new Map();
    for (const [bonus, p, si, normal] of albumP[f].list) {
      const seen = 1 - Math.exp(-N * p);
      b += bonus * seen; distinct += seen;
      if (normal) per.set(si, (per.get(si) ?? 1) * seen);
    }
    for (const v of per.values()) sets += v;
  }
  return { b, sets, distinct };
}

// ---------- Spielstand ----------
const g = {
  t: 0, money: 0, earned: 0, opened: 0, levels: {}, reached: 0,
  left: FLOORS.map((F) => F.packs), packsBy: FLOORS.map(() => 0),
  miles: {}, perm: SH.newPerm(), log: [], buys: [], lastBuy: 0, gaps: [], shifts: [],
  mythics: 0, specials: 0, album: { b: 0, sets: 0, distinct: 0 }, albumAt: -1,
};
const fmt = (v) => (v >= 1e12 ? (v / 1e12).toFixed(2) + ' Bio' : v >= 1e9 ? (v / 1e9).toFixed(2) + ' Mrd' : v >= 1e6 ? (v / 1e6).toFixed(2) + ' Mio' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'k' : v.toFixed(1));
const hms = (s) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const log = (msg) => { g.log.push(`${hms(g.t)}  ${msg}`); if (VERBOSE) console.log(`${hms(g.t)}  ${msg}`); };

const floorDone = (f) => 1 - g.left[f] / FLOORS[f].packs;
const emptyFloors = () => { let n = 0; for (let f = 0; f <= g.reached; f++) if (g.left[f] <= 0) n++; return n; };

function hasAlbum() { return ALBUM && (g.levels.sammelmappe || 0) > 0; }
function updateAlbum() {
  if (!hasAlbum()) return;
  if (g.t - g.albumAt < 30) return;
  g.albumAt = g.t;
  g.album = albumState(g.packsBy);
}
function albumMult(levels) {
  if (!hasAlbum()) return 1;
  return (1 + g.album.b * (1 + (UP.BAG_START ? 0.2 : 0.5) * (levels.sammlerstolz || 0))) * (1 + INV.SET_STEP * Math.floor(g.album.sets + 0.5));
}

let curQ = Math.max(0, QUALITY);
function stats(levels, quality = curQ) {
  const lead = g.reached < 4 && floorDone(g.reached) >= ([1, 0.75, 0.5, 0.25][Math.min(3, levels.lastenaufzug || 0)]) ? g.reached + 1 : g.reached;
  UP.setReached(lead, g.reached);
  UP.setEmptyFloors(emptyFloors());
  if (UP.setFloorProgress) UP.setFloorProgress(floorDone(g.reached));
  UP.setBoost((s) => SH.applyPerks(s, g.perm));
  const S = UP.derive(levels);
  const q = BO.GRADES[quality];
  S.boosterValue = q.value;
  if (q.id) { S.mythic = Math.min(0.6, S.mythic + q.mythic); S.foil = Math.min(0.9, S.foil + q.foil); S.special = Math.min(0.5, S.special * q.special); S.bonusHit *= q.hit; }
  S.openTime *= q.time; if (S.mechTime) S.mechTime *= q.time; S.openerSpeed /= q.time;
  return S;
}

// Eine Runde: am Regal greifen und aufreißen, bis der Rucksack voll ist, dann zum Schacht und verkaufen.
const HUMAN = 0.8; // Menschen halten nicht perfekt gedrückt, zielen, schauen in Menüs
const RUN = 7; // m/s mit Shift
function trip(levels, quality = curQ) {
  const S = stats(levels, quality);
  const f = g.reached;
  const perPack = 15 * (1 + S.bonusPack);
  let P = Math.max(1, Math.floor(S.bagCap / perPack));
  const left = g.left[f];
  P = Math.min(P, Math.max(1, left));
  // Werkzeuge
  const Gh = (S.grab / S.holdInterval) * HUMAN;
  const Oh = ((S.parallel * S.packsPerRip) / S.openTime) * HUMAN;
  let best = P / Math.min(Gh, Oh), how = 'Hand';
  if (levels.arm) {
    const Om = (Math.min(S.mechCap, S.handCap) / S.mechTime + Oh) * HUMAN;
    const tt = P / Math.min(Gh, Om);
    if (tt < best) { best = tt; how = 'Mech-Hand'; }
  }
  if (levels.sauger) {
    const Gv = S.vacuumRate * HUMAN;
    const tt = P / Math.min(Gv, Oh);
    if (tt < best) { best = tt; how = 'Sauger+Hand'; }
    if (levels.arm) {
      const B = Math.min(S.vacuumCap, P);
      const Om = (Math.min(S.mechCap, B) / S.mechTime + Oh) * HUMAN;
      const batches = Math.ceil(P / B);
      const t2 = P / Gv + P / Om + batches * 0.8; // Werkzeug wechseln
      if (t2 < best) { best = t2; how = 'Sauger+Mech'; }
    }
  }
  // Regale wechseln, wenn eins leer ist
  const perShelf = FLOORS[f].packs / DIST[f].length;
  const shelves = P / perShelf;
  const reachBonus = levels.sauger ? 1.25 * (levels.saugrohr || 0) : 0;
  const d = Math.max(4, distAt(f, floorDone(f)) - reachBonus);
  const walk = (2 * d) / (RUN * S.walkMult) + Math.min(shelves, 50) * 1.2 + 3;
  let tTrip = best + walk;
  // Wert
  const ev = packEV(f, S);
  const cards = P * perPack;
  let mult = S.valueMult * albumMult(levels) * UP.bulkMult(cards, S);
  let value = P * (1 + S.bonusPack) * ev * mult;
  let graded = false;
  if (S.grading) {
    const gm = gradeAvg(S);
    const gt = cards / ((S.gradePerClick / S.holdInterval) * HUMAN) + 4;
    if ((value * gm) / (tTrip + gt) > value / tTrip) { value *= gm; tTrip += gt; graded = true; }
  }
  // Helfer: Roboter holen Packs, Öffner reißen am Tisch auf (Karten werden ohne Graden verkauft)
  let helpPacks = 0;
  if (S.robots && S.openers) {
    const dh = distAt(f, floorDone(f)) + 8;
    const robotRate = (8 * S.npcCap) / ((2 * dh) / (2.6 * S.robotSpeed * S.npcSpeed) + 1.0 / S.npcSpeed);
    const openerRate = (S.npcCap * S.npcSpeed * S.openerSpeed) / 5;
    helpPacks = Math.min(S.robots * robotRate, S.openers * openerRate) * tTrip;
    helpPacks = Math.min(helpPacks, Math.max(0, left - P));
  }
  const helpValue = helpPacks * (1 + S.bonusPack) * ev * S.valueMult * albumMult(levels);
  return { S, P, tTrip, value, helpPacks, helpValue, how, graded, ev, mult, d };
}
const rateOf = (levels, quality) => { const r = trip(levels, quality); return (r.value + r.helpValue) / r.tTrip; };

// ---------- Meilensteine ----------
const MILES = [
  ['packs1k', () => g.opened >= 1e3], ['mythic1', () => g.mythics >= 1], ['special1', () => g.specials >= 1],
  ['packs10k', () => g.opened >= 1e4], ['album50', () => hasAlbum() && g.album.distinct >= 50], ['mythic100', () => g.mythics >= 100],
  ['packs100k', () => g.opened >= 1e5], ['earned1m', () => g.earned >= 1e6], ['floor0', () => emptyFloors() >= 1],
  ['packs1m', () => g.opened >= 1e6], ['packs100m', () => g.opened >= 1e8],
];
function checkMiles() { for (const [id, ok] of MILES) if (!g.miles[id] && ok()) { g.miles[id] = g.t; log(`Meilenstein ${id}`); } }

// ---------- Kaufen ----------
const ctx = () => ({ opened: g.opened, levels: g.levels, reached: g.reached, miles: g.miles });
function candidates() {
  stats(g.levels);
  const out = [];
  for (const u of UP.UPGRADES) {
    const lvl = g.levels[u.id] || 0;
    if (lvl >= UP.maxOf(u) || !UP.isUnlocked(u, ctx())) continue;
    out.push({ u, cost: UP.upgradeCost(u, lvl) });
  }
  return out;
}
function doBuy(u, cost) {
  g.money -= cost;
  g.levels[u.id] = (g.levels[u.id] || 0) + 1;
  const gap = g.t - g.lastBuy; g.gaps.push([g.t, gap]); g.lastBuy = g.t;
  g.buys.push([g.t, u.id, g.levels[u.id], cost]);
  if (u.key || ['generalschluessel', 'lastenaufzug', 'taschenlampe', 'trekking', 'bodenlos'].includes(u.id) && g.levels[u.id] === 1) log(`kauft ${u.name} für ${fmt(cost)} $`);
}
// Upgrades, die das Einkommen nicht direkt messbar ändern: kaufen, wenn sie wenig kosten
const SIDE = new Set(['generalschluessel', 'lastenaufzug', 'handschuh', 'sammelmappe', 'saugroboter', 'saugflotte', 'glueckskette', 'streak', 'straehne', 'laufschuhe']);
function buyLoop() {
  for (let guard = 0; guard < 400; guard++) {
    const c = candidates();
    if (!c.length) return;
    if (STRAT === 'cheap') {
      c.sort((a, b) => a.cost - b.cost);
      if (g.money < c[0].cost) return;
      doBuy(c[0].u, c[0].cost); continue;
    }
    // ROI: Amortisationszeit; Nebensachen kaufen, sobald sie unter 25 % des Geldes kosten
    const side = c.find((x) => SIDE.has(x.u.id) && x.cost <= 0.25 * g.money);
    if (side) { doBuy(side.u, side.cost); continue; }
    const base = rateOf(g.levels);
    let best = null, bestScore = Infinity;
    for (const x of c) {
      if (SIDE.has(x.u.id)) continue;
      const lv = { ...g.levels, [x.u.id]: (g.levels[x.u.id] || 0) + 1 };
      const gain = rateOf(lv) - base;
      if (gain <= base * 1e-4) continue;
      const wait = Math.max(0, x.cost - g.money) / Math.max(base, 1e-9);
      const score = x.cost / gain + wait;
      if (score < bestScore) { bestScore = score; best = x; }
    }
    // Upgrades ohne messbaren Nutzen (z. B. Glück ohne Wirkung) trotzdem kaufen, wenn sie sehr billig sind
    if (!best) { c.sort((a, b) => a.cost - b.cost); if (c[0].cost <= 0.05 * g.money) { doBuy(c[0].u, c[0].cost); continue; } return; }
    if (g.money >= best.cost) { doBuy(best.u, best.cost); continue; }
    // billiges Kleinzeug nebenbei
    const cheap = c.filter((x) => x.cost <= 0.02 * g.money).sort((a, b) => a.cost - b.cost)[0];
    if (cheap) { doBuy(cheap.u, cheap.cost); continue; }
    return;
  }
}

// ---------- Schichtende ----------
function xpWorth() { return SH.xpWorth({ stats: { earned: g.earned }, perm: g.perm }); }
function maybePrestige() {
  if (PRESTIGE === 'none') return;
  const gain = xpWorth() - g.perm.got;
  const need = Math.max(+(process.env.PMIN || 20), g.perm.xp * +(process.env.PFAC || 0.6));
  if (gain < need) return;
  g.perm.got += gain; g.perm.xp += gain; g.perm.shifts++;
  // Perks: immer das billigste kaufen
  for (;;) {
    const opts = SH.PERKS.map((p) => ({ p, lvl: g.perm.levels[p.id] || 0 })).filter((o) => o.lvl < o.p.max).map((o) => ({ ...o, c: SH.perkCost(o.p, o.lvl) })).sort((a, b) => a.c - b.c);
    if (!opts.length || SH.xpFree(g.perm) < opts[0].c) break;
    SH.buyPerk(g.perm, opts[0].p.id);
  }
  const capOf = (id, lvl) => Math.min(lvl, UP.maxOf(UP.byId[id]));
  const s = SH.startLevels(g.levels, g.perm, g.reached, capOf);
  g.levels = s.levels; g.money = s.money;
  g.shifts.push([g.t, gain, g.perm.xp]);
  log(`SCHICHTENDE #${g.perm.shifts}: +${gain} XP (gesamt ${g.perm.xp}, Bonus ×${(1 + 0.02 * g.perm.xp).toFixed(1)}), Perks ${JSON.stringify(g.perm.levels)}`);
}

// ---------- Hauptschleife ----------
const checkpoints = [60, 120, 300, 600, 900, 1200, 1800, 2700, 3600, 5400, 7200, 10800, 14400, 21600, 28800, 36000, 43200, 57600, 72000, 86400, 108000, 144000];
let ci = 0;
const floorAt = [0];
const series = [];
let cleanAcc = 0;
while (g.t < HOURS * 3600) {
  let q = QUALITY;
  if (QUALITY < 0) { let br = -1; for (let k = 0; k < 3; k++) { if (!BO.gradeOpen({ reached: g.reached, stats: { opened: g.opened } }, k)) continue; const r = rateOf(g.levels, k); if (r > br) { br = r; q = k; } } curQ = q; }
  const r = trip(g.levels, q);
  const packs = r.P + r.helpPacks;
  g.t += r.tTrip;
  const v = r.value + r.helpValue;
  g.money += v; g.earned += v;
  g.opened += packs; g.left[g.reached] -= packs; g.packsBy[g.reached] += packs;
  g.mythics += packs * r.S.mythic * 0.9; g.specials += packs * r.S.special;
  // Saugroboter: leert untere Etagen
  if (r.S.cleaner) for (let f = 0; f < g.reached; f++) {
    if (g.left[f] <= 0) continue;
    const k = Math.min(g.left[f], r.S.cleanRate * r.tTrip);
    g.left[f] -= k; g.opened += k; g.packsBy[f] += k;
    const cv = k * packEV(f, r.S) * r.S.valueMult; g.money += cv; g.earned += cv;
    break;
  }
  updateAlbum();
  checkMiles();
  // Etagen
  if (g.reached < 4 && floorDone(g.reached) >= r.S.unlockShare) {
    g.reached++; floorAt.push(g.t);
    log(`>>> ${FLOORS[g.reached].name} freigeschaltet (Geld ${fmt(g.money)} $, verdient ${fmt(g.earned)} $)`);
    { const S=r.S; log(`    Schacht×${S.valueMult.toFixed(1)} C×${S.commonMult} U×${S.uncommonMult} R×${S.rareOnly.toFixed(1)} M×${S.mythicMult} Börse×${S.rareMult.toFixed(1)} Album×${albumMult(g.levels).toFixed(1)} Bulk×${UP.bulkMult(r.P*15,S).toFixed(1)} EV ${r.ev.toFixed(0)}$ Rucksack ${fmt(S.bagCap)} Karten, Mech ${fmt(S.mechCap)}/${S.mechTime.toFixed(2)}s, Öffner ${S.openers} Roboter ${S.robots}`); }
  }
  if (g.reached === 4 && g.left.every((x) => x <= 0)) { log('LADEN LEER – Gras anfassen'); break; }
  buyLoop();
  maybePrestige();
  while (ci < checkpoints.length && g.t >= checkpoints[ci]) {
    const rr = trip(g.levels, q);
    series.push({ t: checkpoints[ci], floor: g.reached, done: floorDone(g.reached), money: g.money, earned: g.earned, rate: (rr.value + rr.helpValue) / rr.tTrip, P: rr.P, tTrip: rr.tTrip, how: rr.how, graded: rr.graded, help: rr.helpPacks / rr.tTrip, packRate: (rr.P + rr.helpPacks) / rr.tTrip, buys: g.buys.length, d: rr.d, album: albumMult(g.levels), sets: g.album.sets });
    ci++;
  }
}

// ---------- Bericht ----------
console.log(`\n=== Strategie ${STRAT}, Schichtende ${PRESTIGE}, Qualität ${QUALITY}, Album ${ALBUM} ===`);
for (const s of series) console.log(`${hms(s.t)}  ${FLOORS[s.floor].short} ${(s.done * 100).toFixed(1).padStart(5)}%  Geld ${fmt(s.money).padStart(9)}  verdient ${fmt(s.earned).padStart(9)}  ${fmt(s.rate).padStart(8)} $/s  ${fmt(s.packRate).padStart(7)} Packs/s (Helfer ${fmt(s.help)})  Runde ${s.P} Packs/${s.tTrip.toFixed(1)}s ${s.how}${s.graded ? '+Grading' : ''}  Weg ${s.d.toFixed(0)}m  Käufe ${s.buys}  Album ×${s.album.toFixed(2)} Sets ${s.sets.toFixed(1)}`);
console.log('\nEtagen erreicht:', floorAt.map(hms).join(' | '));
console.log('Ende:', hms(g.t), 'Etage', g.reached, 'Fortschritt', (floorDone(g.reached) * 100).toFixed(1) + '%');
// Pausen zwischen Käufen
const buckets = [[0, 300], [300, 900], [900, 1800], [1800, 3600], [3600, 7200], [7200, 14400], [14400, 1e9]];
for (const [a, b] of buckets) {
  const gs = g.gaps.filter(([t]) => t >= a && t < b).map(([, x]) => x).sort((x, y) => x - y);
  if (!gs.length) continue;
  console.log(`Kaufabstände ${hms(a)}–${b > 1e8 ? 'Ende' : hms(b)}: ${gs.length} Käufe, Median ${gs[gs.length >> 1].toFixed(1)}s, längste ${gs[gs.length - 1].toFixed(0)}s`);
}
console.log('\nEreignisse:'); for (const l of g.log) console.log('  ' + l);
if (process.env.BUYS) for (const b of g.buys) console.log(hms(b[0]), b[1], b[2], fmt(b[3]));
