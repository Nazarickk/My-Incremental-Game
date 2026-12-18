// Höchster Durchsatz und Kosten, wenn alles bis zur Grenze der Etage f ausgebaut ist.
// Aufruf: node scripts/balance-caps.mjs
const REPO = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
const UP = await import(`${REPO}/src/upgrades.js`);
const SH = await import(`${REPO}/src/shift.js`);
const { FLOORS } = await import(`${REPO}/src/floors.js`);
const fmt = (v) => (v >= 1e12 ? (v / 1e12).toFixed(2) + 'Bio' : v >= 1e9 ? (v / 1e9).toFixed(2) + 'Mrd' : v >= 1e6 ? (v / 1e6).toFixed(2) + 'Mio' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'k' : v.toFixed(1));
const miles = { packs1k: 1, mythic1: 1, special1: 1, packs10k: 1, album50: 1, mythic100: 1, packs100k: 1, earned1m: 1, floor0: 1, packs1m: 1, packs100m: 1 };
for (let f = 0; f < 5; f++) {
  UP.setReached(f); UP.setEmptyFloors(f);
  const lv = {}; let cost = 0, costFloor = 0;
  for (const u of UP.UPGRADES) {
    if (u.cat === 'meile' && f < 2 && u.id === 'ladenlegende') continue;
    if (u.req && u.req.floor > f) continue;
    const m = UP.maxOf(u);
    lv[u.id] = m;
    for (let l = 0; l < m; l++) { const c = UP.upgradeCost(u, l); cost += c; if (UP.tierOf(u, l) === f - ((u.capFrom)||0) || (!u.caps && f===((u.req&&u.req.floor)||0))) costFloor += c; }
  }
  const S = UP.derive(lv);
  const P = Math.floor(S.bagCap / 15 / (1 + S.bonusPack));
  const Om = S.mechCap / S.mechTime, Oh = S.parallel * S.packsPerRip / S.openTime, Gv = S.vacuumRate, Gh = S.grab / S.grabInterval;
  const open = 0.8 * (Om + Oh), grab = 0.8 * Math.max(Gv, Gh);
  const walk = 2 * 60 / (7 * S.walkMult) + 6;
  const t = P / Math.min(open, grab) + P / open * 0 + walk;
  const robot = S.robots * 8 * S.npcCap / (2 * 60 / (2.6 * S.robotSpeed * S.npcSpeed) + 1 / S.npcSpeed), opener = S.openers * S.npcCap * S.npcSpeed * S.openerSpeed / 5;
  console.log(`${FLOORS[f].short}: Helfer ${fmt(Math.min(robot, opener))}/s (Roboter ${fmt(robot)}, Öffner ${fmt(opener)}), Rucksack ${fmt(P)} Packs, Öffnen ${fmt(open)}/s (Mech ${fmt(S.mechCap)}/${S.mechTime.toFixed(2)}s, Hand ${fmt(Oh)}), Greifen ${fmt(grab)}/s, Runde ${t.toFixed(0)}s → Spieler ${fmt(P / t)}/s, GESAMT ${fmt(P / t + Math.min(robot, opener))}/s; Wert×${S.valueMult.toFixed(1)}; Kosten alles bis Grenze ${fmt(cost)} $`);
}
