// Balance-Simulation für TCG Madness: spielt das Spiel aus Spielersicht durch (Handarbeit, Laufen,
// Rucksack, Helfer, Etagen, Meilensteine, Schichtende, Album/Sets) mit den echten Formeln aus src/.
// Aufruf: node scripts/balance-sim.mjs [roi|cheap|help|helpsave] [none|x2] [Stunden] [Qualität 0/1/2/-1] [album|noalbum]
// roi = kauft nach bestem Preis-Leistungs-Verhältnis, cheap = wie Auto-Kauf (immer das Billigste),
// help = Helfer und Stationen zuerst, sobald bezahlbar, sonst wie Auto-Kauf; helpsave = spart sogar auf den nächsten Helfer.
// AUTO=1: sobald Roboter, Öffner und Graderin laufen (frühestens nach AT Sekunden), arbeitet nur noch die Automatisierung.
// FUN=0: ohne Joker, MADNESS, Aufträge und Ereignisse (zum Vergleich mit dem Hauptspiel).
// x2 = Schichtende, sobald es mindestens 20 Erfahrung bzw. so viel wie die bisherige bringt (PMIN, PFAC), nicht mehr auf dem Dachboden (PSTOP).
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
const JO = await import(`${REPO}/src/jokers.js`);
const PL = await import(`${REPO}/src/play.js`);
const FUN = process.env.FUN !== '0';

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
  const key = [f, S.foilMult || 1, S.mythic, S.foil, S.special, S.extraRare, S.bonusHit, S.godPack, S.boosterValue].map((v) => (+v).toFixed(5)).join('|');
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

// ---------- Joker, MADNESS, Aufträge, Ereignisse (Mittelwerte statt einzelner Momente) ----------
const fun = { p: PL.newPlay(), quests: 0, rnd: seeded(+(process.env.SEED || 5)), got: 0 };
const slots = () => JO.slotsOf(g.reached, SH.perkStats(g.perm).jokerSlots) + (fun.p.motto === 'party' ? 1 : 0);
/** Motto wählen: das mit dem höchsten Einkommen. */
function pickMotto() {
  const ids = PL.rollMottos(fun.p, fun.rnd); let best = ids[0], br = -1;
  for (const id of ids) { fun.p.motto = id; const v = rateOf(g.levels); if (v > br) { br = v; best = id; } }
  fun.p.motto = best; log(`Motto ${best}`); if (best === 'party') draft(false);
}
const EVENT_TIME = 0.12; // Anteil der Zeit für Drafts, Wege zu Ereignissen und Riesen-Booster
const QUEST_EVERY = 100; // ein Auftrag alle … Sekunden
/** Dauerhafter Mittelwert von MADNESS: Laden dauert ~105 s Spielzeit (Aufreißen 1,4 %/s, dazu Treffer und Laufwege). */
function avgMad(S) {
  const share = S.madLen / (S.madLen + 105 / S.madFill), m = (k) => 1 + share * (k - 1);
  S.openTime /= m(PL.MAD.speed); if (S.mechTime) S.mechTime /= m(PL.MAD.speed);
  S.holdInterval /= m(2); S.grabInterval /= m(2); S.vacuumRate *= m(2);
  S.npcSpeed *= m(2); S.beltCap *= m(2); S.walkMult *= m(1.35); S.valueMult *= m(S.madValue);
}
const funCash = (byPlayer) => (FUN ? [0.2, 0.8].reduce((a, roll) => a + JO.cashFactor(fun.p.jokers, { fill: 1, byPlayer, done: floorDone(g.reached), petted: true, roll }), 0) / 2 : 1);
const funOpen = () => (FUN ? JO.openFactor(fun.p.jokers, { rips: 40 }) : 1);
function draft(boss) {
  const ids = JO.rollOffer(fun.p.jokers, { boss, slots: slots(), grading: !!g.levels.gradingtisch, rnd: fun.rnd });
  if (!ids.length) return;
  // nimmt den Joker, der das Einkommen am meisten hebt; volle Reihe: nur Stufen steigern
  let best = null, br = -1;
  for (const id of ids) { const j = fun.p.jokers.map((e) => ({ ...e })); if (!JO.takeJoker(j, id, slots())) continue; const old = fun.p.jokers; fun.p.jokers = j; const v = rateOf(g.levels); fun.p.jokers = old; if (v > br) { br = v; best = j; } }
  if (best) { fun.p.jokers = best; fun.got++; }
}
function funTick(dt, income) {
  if (!FUN) return;
  fun.quests += dt / QUEST_EVERY;
  const S = stats(g.levels);
  while (fun.quests >= 1) { fun.quests--; fun.p.qDone++; g.money += 75 * income * S.questMult; if (fun.p.qDone % PL.QUESTS_PER_DRAFT === 0) draft(false); }
  g.money += income * dt * 0.35 * S.eventPay * Math.min(2, S.eventRate); // Kartenregen, Geschenke, Riesen-Booster (~120 s Einnahmen alle ~6 Minuten)
  const m = PL.claimMarks(fun.p, g.reached, floorDone(g.reached));
  for (let i = 0; i < m.drafts; i++) draft(false);
  for (let i = 0; i < m.bosses; i++) draft(true);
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
  return (1 + g.album.b * (1 + 0.1 * (levels.sammlerstolz || 0))) * (1 + INV.SET_STEP * Math.floor(g.album.sets + 0.5));
}

let curQ = Math.max(0, QUALITY);
function stats(levels, quality = curQ) {
  const lead = g.reached < 4 && floorDone(g.reached) >= ([1, 0.75, 0.5, 0.25][Math.min(3, levels.lastenaufzug || 0)]) ? g.reached + 1 : g.reached;
  UP.setReached(lead, g.reached);
  UP.setEmptyFloors(emptyFloors());
  if (UP.setFloorProgress) UP.setFloorProgress(floorDone(g.reached));
  UP.setBoost((s) => {
    SH.applyPerks(s, g.perm);
    if (!FUN) return s;
    JO.playBase(s);
    if (PL.FLOOR_RULES[g.reached]) PL.FLOOR_RULES[g.reached].apply(s);
    PL.applyMotto(s, fun.p);
    return JO.applyJokers(s, fun.p.jokers, slots());
  });
  const S = UP.derive(levels);
  if (FUN) UP.setCostMult(S.costMult);
  const q = BO.GRADES[quality];
  S.boosterValue = q.value;
  if (q.id) { S.mythic = Math.min(0.6, S.mythic + q.mythic); S.foil = Math.min(0.9, S.foil + q.foil); S.special = Math.min(0.5, S.special * q.special); S.bonusHit *= q.hit; }
  S.openTime *= q.time; if (S.mechTime) S.mechTime *= q.time; S.openerSpeed /= q.time;
  if (FUN) avgMad(S);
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
  const Gh = (S.grab / S.grabInterval) * HUMAN;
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
  let tTrip = (best + walk) * (FUN ? 1 + EVENT_TIME : 1);
  if (g.auto) { // nur Helfer und Bänder, nichts von Hand
    const A = autoRate(S, levels, f), ev = packEV(f, S), dt = 5;
    const hp = Math.min(A.packs * dt, Math.max(0, left));
    const gm = S.grading ? gradeAvg(S) : 1;
    return { S, P: 0, tTrip: dt, value: 0, helpPacks: hp, helpValue: (left > 0 ? A.packs * dt : 0) * (1 + S.bonusPack) * ev * S.valueMult * albumMult(levels) * (1 + A.graded * (gm - 1)) * funCash(false), how: 'Auto', graded: true, ev, mult: 1, d, work: 0, walk: 0, Gh: 0, Oh: 0, Gv: 0, Om: 0 };
  }
  // Wert
  const ev = packEV(f, S);
  const cards = P * perPack;
  let mult = S.valueMult * albumMult(levels) * UP.bulkMult(cards, S);
  let value = P * (1 + S.bonusPack) * ev * mult * funCash(true) * funOpen();
  let graded = false;
  if (S.grading) {
    const gm = gradeAvg(S);
    const gt = cards / ((S.gradePerClick / S.holdInterval) * HUMAN) + 4;
    if ((value * gm) / (tTrip + gt) > value / tTrip) { value *= gm; tTrip += gt; graded = true; }
  }
  // Helfer-Kette: Roboter → Sammelstation → Band → Tisch (2 Öffner) → Band → Grading (2 Graderinnen) → Band/Merger → Schacht
  const A = autoRate(S, levels, f);
  let helpPacks = Math.min(A.packs * tTrip, Math.max(0, left - P));
  const gmA = S.grading ? gradeAvg(S) : 1;
  const helpValue = helpPacks * (1 + S.bonusPack) * ev * S.valueMult * albumMult(levels) * (1 + A.graded * (gmA - 1)) * funCash(false);
  return { S, P, tTrip, value, helpPacks, helpValue, how, graded, ev, mult, d, work: best, walk, Gh, Oh, Gv: levels.sauger ? S.vacuumRate * HUMAN : 0, Om: levels.arm ? (Math.min(S.mechCap, S.handCap) / S.mechTime + Oh) * HUMAN : 0 };
}
function autoRate(S, levels, f) {
  const NPC = UP.NPC;
  const tables = (levels.oeffner ? 1 : 0) + (levels.m_table || 0);
  const gradings = (levels.gradingtisch ? 1 : 0) + (levels.m_grading || 0);
  const collectors = (levels.roboter ? 1 : 0) + (levels.m_collector || 0);
  const mergers = levels.m_merger || 0;
  if (!S.robots || !S.openers || !tables) return { packs: 0, graded: 0, bottleneck: '-' };
  const N = S.npcCap, sp = S.npcSpeed;
  const dh = distAt(f, floorDone(f)) + 8;
  const R = S.robots * UP.robotLoad(S) / ((2 * dh) / (2.6 * S.robotSpeed * sp) + 1.0 / sp);
  const fed = Math.min(tables, 3 * collectors, Math.ceil(S.openers / NPC.seats));
  const O = Math.min(S.openers, NPC.seats * fed) * N * sp * S.openerSpeed / NPC.openWork;
  const cap = S.beltCap / 15; // Packs/s je Band
  const lines = Math.min(fed, 6 + 2 * mergers); // Bänder, die am Schacht ankommen (Merger fassen 3 zu 1 zusammen)
  const B = Math.min(fed * cap, lines * cap, 6 * cap);
  const packs = Math.min(R, O, B);
  const G = Math.min(S.graders, NPC.seats * gradings) * (UP.gradeLoad(S) / (15 * (1 + S.bonusPack))) * sp * S.graderSpeed / NPC.gradeWork; // Packs/s
  const graded = packs > 0 ? Math.min(1, G / packs) : 0;
  const bottleneck = packs === R ? 'Roboter' : packs === O ? 'Öffner' : 'Band';
  return { packs, graded, bottleneck, R, O, B };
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
  for (const u of [...UP.UPGRADES, ...STATE.FURNITURE.filter((x) => x.type !== 'merger' || g.reached >= 1)]) {
    const lvl = g.levels[u.id] || 0;
    if (lvl >= UP.maxOf(u) || !UP.isUnlocked(u, ctx())) continue;
    if (u.type && !UP.isUnlocked({ ...u, req: u.req || {} }, ctx())) continue;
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
function chainBundle(c) {
  const want = ['m_table', 'oeffner', 'oeffner', 'roboter', 'roboter', 'm_grading', 'grader', 'grader', 'm_collector'];
  const lv = { ...g.levels };
  const items = [];
  let cost = 0;
  for (const id of want) {
    const u = UP.byId[id] || STATE.FURNITURE.find((x) => x.id === id);
    const l = lv[id] || 0;
    if (!u || l >= UP.maxOf(u)) continue;
    if (!c.some((x) => x.u.id === id)) continue;
    if (id === 'm_collector' && 3 * ((lv.roboter ? 1 : 0) + l) >= (lv.oeffner ? 1 : 0) + (lv.m_table || 0)) continue;
    const k = UP.upgradeCost(u, l);
    items.push({ u, cost: k }); cost += k; lv[id] = l + 1;
  }
  if (!items.length) return null;
  items.sort((a, b) => a.cost - b.cost);
  return { items, cost };
}
function buyLoop() {
  for (let guard = 0; guard < 400; guard++) {
    const c = candidates();
    if (!c.length) return;
    if (STRAT === 'help' || STRAT === 'helpsave') {
      const isH = (u) => u.type || u.cat === 'auto' || u.id === 'gradingtisch';
      const h = c.filter((x) => isH(x.u)).sort((a, b) => a.cost - b.cost), o = c.filter((x) => !isH(x.u)).sort((a, b) => a.cost - b.cost);
      if (h.length && g.money >= h[0].cost) { doBuy(h[0].u, h[0].cost); continue; }
      if (STRAT === 'helpsave' && h.length && g.auto) return;
      if (!o.length || g.money < o[0].cost) return;
      doBuy(o[0].u, o[0].cost); continue;
    }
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
    // Ketten-Paket: Tisch + 2 Öffner + 2 Roboter + Grading + 2 Graderinnen (einzeln bringt oft nichts)
    const bundle = chainBundle(c);
    if (bundle) {
      const lv = { ...g.levels }; for (const y of bundle.items) lv[y.u.id] = (lv[y.u.id] || 0) + 1;
      const gain = rateOf(lv) - base;
      if (gain > base * 1e-4) {
        const wait = Math.max(0, bundle.cost - g.money) / Math.max(base, 1e-9);
        const score = bundle.cost / gain + wait;
        if (score < bestScore) { bestScore = score; best = bundle; }
      }
    }
    if (best && best.items) {
      if (g.money < best.items[0].cost) return;
      const y = best.items[0]; doBuy(y.u, y.cost); continue;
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
  // Seit die Stockwerke beim Schichtende zurückgesetzt werden: auf dem Dachboden macht man fertig statt neu anzufangen
  if (g.reached >= +(process.env.PSTOP || 4)) return;
  const gain = xpWorth() - g.perm.got;
  const need = Math.max(+(process.env.PMIN || 20), g.perm.xp * +(process.env.PFAC || 1));
  if (gain < need) return;
  g.perm.got += gain; g.perm.xp += gain; g.perm.shifts++;
  // Perks: zuerst das Wunsch-Upgrade (PRIO, z. B. uebergabe), sonst immer das billigste kaufen
  const prio = process.env.PRIO && SH.perkById[process.env.PRIO];
  if (prio && !(g.perm.levels[prio.id] >= prio.max) && SH.xpFree(g.perm) >= SH.perkCost(prio, g.perm.levels[prio.id] || 0)) SH.buyPerk(g.perm, prio.id);
  const ban = (process.env.BAN || '').split(','); // zum Vergleich: ohne diese Dauerhaften Upgrades
  for (;;) {
    const opts = SH.PERKS.filter((p) => !ban.includes(p.id)).map((p) => ({ p, lvl: g.perm.levels[p.id] || 0 })).filter((o) => o.lvl < o.p.max).map((o) => ({ ...o, c: SH.perkCost(o.p, o.lvl) })).sort((a, b) => a.c - b.c);
    if (!opts.length || SH.xpFree(g.perm) < opts[0].c) break;
    SH.buyPerk(g.perm, opts[0].p.id);
  }
  g.levels = SH.startLevels(g.levels, g.perm, (id) => id.startsWith('m_') || ['gradingtisch', 'saugroboter', 'saugflotte'].includes(id) || (UP.byId[id] && UP.byId[id].cat === 'auto'));
  g.money = 0;
  if (FUN) { log(`Joker: ${fun.p.jokers.map((e) => e.id + e.l).join(' ')}`); fun.p = PL.shiftPlay(fun.p); fun.p.tut = 9; fun.p.mottoOffer = null; pickMotto(); draft(false); }
  // Schichtende setzt die Stockwerke zurück (Marius 19.12.): zurück ins EG, alle Regale wieder voll
  g.reached = 0; g.left = FLOORS.map((F) => F.packs); floorAt.length = 0; floorAt.push(g.t);
  g.shifts.push([g.t, gain, g.perm.xp]);
  log(`SCHICHTENDE #${g.perm.shifts}: +${gain} XP (gesamt ${g.perm.xp}, Bonus ×${(1 + SH.XP_BONUS * g.perm.xp).toFixed(1)}), Perks ${JSON.stringify(g.perm.levels)}`);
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
  funTick(r.tTrip, v / r.tTrip);
  checkMiles();
  // Etagen
  if (g.reached < 4 && floorDone(g.reached) >= r.S.unlockShare) {
    g.reached++; floorAt.push(g.t);
    if (FUN) pickMotto();
    log(`>>> ${FLOORS[g.reached].name} freigeschaltet (Geld ${fmt(g.money)} $, verdient ${fmt(g.earned)} $)`);
    { const S=r.S; log(`    Schacht×${S.valueMult.toFixed(1)} C×${S.commonMult} U×${S.uncommonMult} R×${S.rareOnly.toFixed(1)} M×${S.mythicMult} Börse×${S.rareMult.toFixed(1)} Album×${albumMult(g.levels).toFixed(1)} Bulk×${UP.bulkMult(r.P*15,S).toFixed(1)} EV ${r.ev.toFixed(0)}$ Rucksack ${fmt(S.bagCap)} Karten, Mech ${fmt(S.mechCap)}/${S.mechTime.toFixed(2)}s, Öffner ${S.openers} Roboter ${S.robots} Saug ${fmt(S.cleanRate)} L${g.levels.saugflotte||0}`); }
  }
  if (g.reached === 4 && g.left.every((x) => x <= 0)) { log(`Joker: ${fun.p.jokers.map((e) => e.id + e.l).join(' ')} (${fun.got} Drafts)`); log('LADEN LEER – Gras anfassen'); break; }
  buyLoop();
  if (process.env.AUTO === '1' && !g.auto && g.t >= +(process.env.AT || 0) && autoRate(stats(g.levels), g.levels, g.reached).packs > 0 && g.levels.grader) { g.auto = true; log(`>>> ab jetzt nur Automatisierung, ${Math.round(g.opened)} Packs geöffnet, Helfer ${autoRate(stats(g.levels), g.levels, g.reached).packs.toFixed(1)}/s, Etage ${g.reached}`); }
  maybePrestige();
  while (ci < checkpoints.length && g.t >= checkpoints[ci]) {
    const rr = trip(g.levels, q);
    series.push({ t: checkpoints[ci], floor: g.reached, done: floorDone(g.reached), money: g.money, earned: g.earned, rate: (rr.value + rr.helpValue) / rr.tTrip, P: rr.P, tTrip: rr.tTrip, how: rr.how, graded: rr.graded, help: rr.helpPacks / rr.tTrip, bn: autoRate(rr.S, g.levels, g.reached).bottleneck, packRate: (rr.P + rr.helpPacks) / rr.tTrip, buys: g.buys.length, d: rr.d, walk: rr.walk, work: rr.work, Gh: rr.Gh, Oh: rr.Oh, S: rr.S, Gv: rr.Gv, Om: rr.Om, bag: rr.S.bagCap, bagLv: g.levels.rucksack || 0, tk: g.levels.trekking || 0, bl: g.levels.bodenlos || 0, levels: { ...g.levels }, reached: g.reached, prog: floorDone(g.reached), empty: emptyFloors(), perm: JSON.parse(JSON.stringify(g.perm)), album: albumMult(g.levels), sets: g.album.sets });
    ci++;
  }
}

// ---------- Bericht ----------
if (process.env.JSON) {
  console.log(JSON.stringify({ end: g.t, done: g.reached === 4 && g.left.every((x) => x <= 0), floors: floorAt, series: series.map((x) => ({ t: x.t, f: x.floor, walk: x.walk / x.tTrip, Gh: x.Gh, Gv: x.Gv, Oh: x.Oh, Om: x.Om, bag: x.bag / 15, hand: x.S.handCap, sack: x.S.vacuumCap, manual: x.P / x.tTrip, help: x.help, tTrip: x.tTrip, walkS: x.walk, workS: x.work, levels: x.levels, reached: x.reached, prog: x.prog, empty: x.empty, perm: x.perm })) }));
  process.exit(0);
}
console.log(`\n=== Strategie ${STRAT}, Schichtende ${PRESTIGE}, Qualität ${QUALITY}, Album ${ALBUM} ===`);
for (const s of series) console.log(`${hms(s.t)}  ${FLOORS[s.floor].short} ${(s.done * 100).toFixed(1).padStart(5)}%  Geld ${fmt(s.money).padStart(9)}  verdient ${fmt(s.earned).padStart(9)}  ${fmt(s.rate).padStart(8)} $/s  ${fmt(s.packRate).padStart(7)} Packs/s (Helfer ${fmt(s.help)} ${(100 * s.help / s.packRate).toFixed(0)}% ${s.bn})  Runde ${s.P} Packs/${s.tTrip.toFixed(1)}s ${s.how}${s.graded ? '+Grading' : ''}  Weg ${s.d.toFixed(0)}m  Käufe ${s.buys}  Album ×${s.album.toFixed(2)} Sets ${s.sets.toFixed(1)}  Rucksack ${fmt(s.bag)} (L${s.bagLv}/T${s.tk}/B${s.bl}) Laufen ${(100 * s.walk / s.tTrip).toFixed(0)}%  Raten/s Greif ${fmt(s.Gh)} Saug ${fmt(s.Gv)} Öffnen ${fmt(s.Oh)} Mech ${fmt(s.Om)}  [Öff/Greif ${(s.Oh / s.Gh).toFixed(2)} Mech/Greif ${(s.Om / s.Gh).toFixed(2)} Saug/Greif ${(s.Gv / s.Gh).toFixed(1)} Rucksack/Hand ${(s.bag / 15 / s.S.handCap).toFixed(1)} Beutel/Rucksack ${(s.S.vacuumCap / (s.bag / 15)).toFixed(2)}]${process.env.V2 ? `  Hand ${fmt(s.S.handCap)} Saugbeutel ${fmt(s.S.vacuumCap)} RucksackPacks ${fmt(s.bag / 15)} mechCap ${fmt(s.S.mechCap)}/${s.S.mechTime.toFixed(2)}s par ${fmt(s.S.parallel)}×${s.S.packsPerRip}/${s.S.openTime.toFixed(3)}s hold ${s.S.holdInterval.toFixed(3)}` : ''}`);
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
