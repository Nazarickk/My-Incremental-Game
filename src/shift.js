// Schichtende (Prestige): freiwilliger Neustart mit dauerhafter Belohnung.
//
// Halber Werksreset (Marius 19.12.): Was zurückgesetzt wird: Geld, gekaufte Upgrades und Einrichtung, Stationen,
// Förderbänder, Helfer, Karten in Hand, Tasche und an den Stationen – und die Stockwerke: zurück ins Erdgeschoss,
// alle Regale wieder voll (so lassen sich auch alte Sammlungen noch vervollständigen).
// Was bleibt: Sammelalbum und Inventar, Statistik, Meilensteine, Erfolge – und die Erfahrung.
// Mit „Schichtübergabe“ bleiben zusätzlich Stationen, Förderbänder, Helfer und ihre Upgrades.
//
// Erfahrung (st.perm.xp) richtet sich nach allem, was du je am Schacht verdient hast (je Zehnerpotenz gleich viel),
// abzüglich der Erfahrung, die du schon bekommen hast, plus FLOOR_XP je Etage, die du in dieser Schicht erreicht hast. Jeder Punkt gibt dauerhaft +2 % Kartenwert und
// Tempo beim Aufreißen (Helfer nur über „Routine“), auch wenn du ihn für Dauerhafte Upgrades ausgibst (st.perm.spent).

/** Bonus je Erfahrungspunkt auf Kartenwert und Tempo. */
export const XP_BONUS = 0.02;
/** Ab so viel verdientem Geld (Lebenszeit) gibt es Erfahrung … */
export const XP_DIV = 1e5;
/** … und dann so viele Punkte je Zehnerpotenz (1 Mio. $ = 10, 1 Mrd. $ = 40, 1 Bio. $ = 70). */
export const XP_PER_DECADE = 10;
/** Dazu je Etage über dem Erdgeschoss, die in dieser Schicht erreicht wurde, jedes Mal neu (Marius 23.12.: am Ende
 *  brachte das Geld allein kaum noch Punkte, weil jeder weitere immer mehr verdientes Geld braucht). */
export const FLOOR_XP = 5;
/** Kennerblick und Routine je Stufe (23.12.: kleinere Schritte, dafür viel billiger; die Dauer eines Durchlaufs bleibt so gleich). */
const KB = 1.06, RT = 1.07;

const x = (v, d = 2) => `×${v.toFixed(d).replace('.', ',')}`;
const pct = (v) => `${Math.round(v * 100)} %`;

/** Stand der Liste PERKS: ältere Spielstände werden einmal angepasst (refundOldPerks). */
const PERK_VERSION = 3;
// xp = Erfahrung insgesamt, got = davon aus verdientem Geld, spent = ausgegeben
export const newPerm = () => ({ xp: 0, got: 0, spent: 0, shifts: 0, levels: {}, v: PERK_VERSION });

export function ensurePerm(st) {
  const old = !!st.perm && st.perm.v !== PERK_VERSION;
  st.perm = Object.assign(newPerm(), st.perm || {}, { v: PERK_VERSION });
  st.perm.levels = st.perm.levels || {};
  if (old) refundOldPerks(st.perm);
  return st.perm;
}

/**
 * Abgeschaffte Upgrades (22.12.) und Stufen über dem heutigen Maximum (23.12.) entfernen. Was dafür (und für inzwischen billigere)
 * bezahlt wurde, ist wieder frei; perm.refund = Betrag für die Meldung in main.js.
 */
function refundOldPerks(perm) {
  let worth = 0;
  for (const [id, lvl] of Object.entries(perm.levels)) {
    const p = perkById[id];
    if (!p) { delete perm.levels[id]; continue; }
    perm.levels[id] = Math.min(lvl, p.max);
    for (let l = 0; l < perm.levels[id]; l++) worth += perkCost(p, l);
  }
  const back = Math.max(0, perm.spent - worth);
  perm.spent -= back;
  if (back) perm.refund = back;
}

/** Werkzeuge, die mit „Gutes Gedächtnis“ ab Stufe 1 bleiben. */
const TOOLS = ['sauger', 'arm', 'automatik'];
/** Anteil der Upgrade-Stufen, den „Gutes Gedächtnis“ je Stufe behält. */
const KEEP = 0.15;

/**
 * Dauerhafte Upgrades. Kosten in Erfahrung: base × factor^Stufe.
 * Aufgeräumt am 22.12. (Marius: zu viele unnötige): Trinkgeld, Werkzeugkiste, Stammpersonal und Glückspilz sind weg.
 * In der Balance-Simulation machte keins davon den Durchlauf schneller.
 * Kosten und Höchststufen vom 23.12. (Marius: die meisten kaufte man nie): Alle zusammen kosten etwa so viel Erfahrung,
 * wie ein kompletter Durchlauf mit „Schnelle Auffassung“ bringt. Vorher waren es über 800.000.
 * desc(p) beschreibt die aktuelle Wirkung, next(p) die nächste Stufe; p = perkStats(...).
 */
export const PERKS = [
  { id: 'kennerblick', name: 'Kennerblick', icon: '👁️', base: 2, factor: 1.2, max: 10,
    desc: (p) => `Alle Karten ${x(p.value)} wert`, next: (p) => `→ ${x(p.value * KB)}` },
  { id: 'routine', name: 'Routine', icon: '⚡', base: 2, factor: 1.2, max: 10,
    desc: (p) => `Aufreißen, Greifen, Graden und Helfer ${x(p.speed)} schneller`, next: (p) => `→ ${x(p.speed * RT)}` },
  { id: 'uebergabe', name: 'Schichtübergabe', icon: '🤝', base: 15, factor: 1, max: 1,
    desc: (p) => (p.handover ? 'Alle Stationen (Tische, Grading, Sammler), Förderbänder, Helfer, Roboter und Saugroboter samt Upgrades bleiben beim Schichtende' : 'Die Automatisierung (Tische, Grading, Sammler, Förderbänder, Helfer, Roboter, Saugroboter) bleibt beim Schichtende erhalten'),
    next: () => '' },
  { id: 'gedaechtnis', name: 'Gutes Gedächtnis', icon: '🧠', base: 6, factor: 1.35, max: 5,
    desc: (p) => (p.keep ? `Deine Werkzeuge und ${pct(p.keep)} der übrigen Upgrade-Stufen bleiben beim Schichtende` : 'Staubsauger, mechanische Hand, Automatik-Hand und ein Teil der Upgrade-Stufen bleiben beim Schichtende'),
    next: (p) => `→ ${pct(p.keep + KEEP)}` },
  { id: 'jokerplatz', name: 'Weites Hemd', icon: '🃏', base: 10, factor: 2, max: 2,
    desc: (p) => (p.jokerSlots ? `${p.jokerSlots} ${p.jokerSlots > 1 ? 'Joker-Plätze' : 'Joker-Platz'} mehr in jeder Schicht` : 'In jeder Schicht ein Joker-Platz mehr'), next: (p) => `→ +${p.jokerSlots + 1}` },
  { id: 'auffassung', name: 'Schnelle Auffassung', icon: '📈', base: 4, factor: 1.4, max: 5,
    desc: (p) => `${x(p.xpMult, 1)} Erfahrung beim Schichtende`, next: (p) => `→ ${x(p.xpMult + 0.2, 1)}` },
];
export const perkById = Object.fromEntries(PERKS.map((p) => [p.id, p]));

export const perkCost = (p, lvl) => Math.ceil(p.base * p.factor ** lvl);

/** Wirkung der Dauerhaften Upgrades und der Erfahrung. */
export function perkStats(perm) {
  const L = (id) => (perm && perm.levels[id]) || 0;
  const xp = (perm && perm.xp) || 0;
  return {
    xp,
    xpBoost: 1 + XP_BONUS * xp,
    value: KB ** L('kennerblick'),
    speed: RT ** L('routine'),
    keep: KEEP * L('gedaechtnis'),
    handover: L('uebergabe') > 0,
    jokerSlots: L('jokerplatz'),
    xpMult: 1 + 0.2 * L('auffassung'),
  };
}

/** Spielwerte aus derive() mit Erfahrung und Dauerhaften Upgrades verrechnen. */
export function applyPerks(s, perm) {
  if (!perm) return s;
  const p = perkStats(perm);
  const speed = p.speed * p.xpBoost;
  s.valueMult *= p.value * p.xpBoost;
  s.openTime = Math.max(0.03, s.openTime / speed);
  s.mechTime = Math.max(0.08, s.mechTime / speed);
  const hold = Math.max(0.015, s.holdInterval / p.speed);
  if (s.vacuumRate) s.vacuumRate *= s.holdInterval / hold; // Sauger hängt am Hand-Tempo
  if (s.grabInterval) s.grabInterval *= hold / s.holdInterval;
  s.holdInterval = hold;
  s.gradePerClick *= p.speed;
  s.npcSpeed *= p.speed; // Helfer profitieren nur von „Routine“, nicht von der Erfahrung selbst
  s.perk = p;
  return s;
}

/** Erfahrung insgesamt, die das bisher verdiente Geld wert ist. */
export const xpWorth = (st) => Math.floor(XP_PER_DECADE * Math.log10(Math.max(1, st.stats.earned / XP_DIV)) * perkStats(st.perm).xpMult);
/** Davon noch nicht gutgeschrieben: Erfahrung aus verdientem Geld bei einem Schichtende jetzt. */
export const xpFromMoney = (st) => Math.max(0, xpWorth(st) - ((st.perm && st.perm.got) || 0));
/** Erfahrung für die in dieser Schicht erreichten Etagen. */
export const xpFromFloors = (st) => Math.round(FLOOR_XP * (st.reached || 0) * perkStats(st.perm).xpMult);
/** Erfahrung, die ein Schichtende jetzt bringen würde. */
export const xpGain = (st) => xpFromMoney(st) + xpFromFloors(st);
/** Punkte der gerade beendeten Schicht. st.shiftPending = { gain } (auch 0 möglich), in alten Spielständen nur die Zahl. */
export const pendingGain = (st) => (st.shiftPending && typeof st.shiftPending === 'object' ? st.shiftPending.gain : st.shiftPending) || 0;
/** Erfahrung fürs Schichtende gutschreiben (0 ist erlaubt, damit man nie festsitzt). Rückgabe: Punkte. */
export function creditShift(st) {
  const p = st.perm, money = xpFromMoney(st), gain = money + xpFromFloors(st);
  p.xp += gain;
  p.got = (p.got || 0) + money; // nur der Geld-Anteil wird später abgezogen
  // Schichten mit neuer Erfahrung (Erfolg „Alter Hase“); alte Spielstände: bis dahin gab es keine anderen
  p.xpShifts = (p.xpShifts ?? p.shifts ?? 0) + (gain > 0 ? 1 : 0);
  p.shifts = (p.shifts || 0) + 1;
  return gain;
}
/** Geld (Lebenszeit), ab dem der nächste Erfahrungspunkt kommt. */
export function nextXpAt(st) {
  const want = xpWorth(st) + 1;
  return XP_DIV * 10 ** (want / perkStats(st.perm).xpMult / XP_PER_DECADE);
}
export const xpFree = (perm) => perm.xp - perm.spent;

/** Dauerhaftes Upgrade kaufen. Rückgabe: true bei Erfolg. */
export function buyPerk(perm, id) {
  const p = perkById[id];
  const lvl = perm.levels[id] || 0;
  if (!p || lvl >= p.max) return false;
  const cost = perkCost(p, lvl);
  if (xpFree(perm) < cost) return false;
  perm.spent += cost;
  perm.levels[id] = lvl + 1;
  return true;
}

/**
 * Upgrade-Stufen für die neue Schicht. `old` = gekaufte Stufen der alten Schicht.
 * Gutes Gedächtnis behält die Werkzeuge und einen Teil der Stufen, Schichtübergabe alle Stufen, für die `isAuto(id)` gilt.
 */
export function startLevels(old, perm, isAuto = () => false) {
  const p = perkStats(perm);
  const levels = {};
  if (p.handover) for (const [id, lvl] of Object.entries(old)) if (isAuto(id) && lvl > 0) levels[id] = lvl;
  if (p.keep) for (const [id, lvl] of Object.entries(old)) {
    if (id.startsWith('m_')) continue; // Einrichtung: Stationen werden ja abgebaut
    const k = TOOLS.includes(id) ? lvl : Math.floor(lvl * p.keep);
    if (k > (levels[id] || 0)) levels[id] = k;
  }
  for (const id of Object.keys(levels)) if (!levels[id]) delete levels[id];
  return levels;
}
