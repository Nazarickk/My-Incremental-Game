// Schichtende (Prestige): freiwilliger Neustart mit dauerhafter Belohnung.
//
// Halber Werksreset (Marius 19.12.): Was zurückgesetzt wird: Geld, gekaufte Upgrades und Einrichtung, Stationen,
// Förderbänder, Helfer, Karten in Hand, Tasche und an den Stationen – und die Stockwerke: zurück ins Erdgeschoss,
// alle Regale wieder voll (so lassen sich auch alte Sammlungen noch vervollständigen).
// Was bleibt: Sammelalbum und Inventar, Statistik, Meilensteine, Erfolge – und die Erfahrung.
// Mit „Schichtübergabe“ bleiben zusätzlich Stationen, Förderbänder, Helfer und ihre Upgrades.
//
// Erfahrung (st.perm.xp) richtet sich nach allem, was du je am Schacht verdient hast (je Zehnerpotenz gleich viel),
// abzüglich der Erfahrung, die du schon bekommen hast. Jeder Punkt gibt dauerhaft +2 % Kartenwert und
// Tempo beim Aufreißen (Helfer nur über „Routine“), auch wenn du ihn für Dauerhafte Upgrades ausgibst (st.perm.spent).
import { FLOORS } from './floors.js';

/** Bonus je Erfahrungspunkt auf Kartenwert und Tempo. */
export const XP_BONUS = 0.02;
/** Ab so viel verdientem Geld (Lebenszeit) gibt es Erfahrung … */
export const XP_DIV = 1e5;
/** … und dann so viele Punkte je Zehnerpotenz (1 Mio. $ = 10, 1 Mrd. $ = 40, 1 Bio. $ = 70). */
export const XP_PER_DECADE = 10;
/** Kennerblick und Routine je Stufe (stärker seit 19.12., weil das Schichtende jetzt auch die Stockwerke zurücksetzt). */
const KB = 1.08, RT = 1.10;

const n0 = (v) => new Intl.NumberFormat('de-DE').format(Math.round(v));
const x = (v, d = 2) => `×${v.toFixed(d).replace('.', ',')}`;
const pct = (v) => `${Math.round(v * 100)} %`;

// xp = Erfahrung insgesamt, got = davon aus verdientem Geld, spent = ausgegeben
export const newPerm = () => ({ xp: 0, got: 0, spent: 0, shifts: 0, levels: {} });

export function ensurePerm(st) {
  st.perm = Object.assign(newPerm(), st.perm || {});
  st.perm.levels = st.perm.levels || {};
  return st.perm;
}

/** Startgeld je Stufe „Trinkgeld vom Chef“, passend zur Etage, auf der die Schicht beginnt (seit 19.12. immer das Erdgeschoss). */
const startMoney = (lvl, reached) => (lvl ? 300 * 6 ** (lvl - 1) * FLOORS[Math.min(reached, FLOORS.length - 1)].value : 0);
const TOOL_LIST = ['Staubsauger', 'mechanische Hand', 'Automatik-Hand'];

/**
 * Dauerhafte Upgrades. Kosten in Erfahrung: base × factor^Stufe.
 * desc(p) beschreibt die aktuelle Wirkung, next(p) die nächste Stufe; p = perkStats(...).
 */
export const PERKS = [
  { id: 'kennerblick', name: 'Kennerblick', icon: '👁️', base: 2, factor: 1.6, max: 25,
    desc: (p) => `Alle Karten ${x(p.value)} wert`, next: (p) => `→ ${x(p.value * KB)}` },
  { id: 'routine', name: 'Routine', icon: '⚡', base: 2, factor: 1.6, max: 25,
    desc: (p) => `Aufreißen, Greifen, Graden und Helfer ${x(p.speed)} schneller`, next: (p) => `→ ${x(p.speed * RT)}` },
  { id: 'trinkgeld', name: 'Trinkgeld vom Chef', icon: '💵', base: 3, factor: 2.2, max: 8,
    desc: (p) => (p.money ? `Jede Schicht startet mit ${n0(p.money)} $` : 'Jede Schicht startet mit etwas Geld'),
    next: (p) => `→ ${n0(p.moneyNext)} $` },
  { id: 'werkzeugkiste', name: 'Eigene Werkzeugkiste', icon: '🧰', base: 5, factor: 3, max: 3,
    desc: (p) => (p.tools ? `Du behältst: ${TOOL_LIST.slice(0, p.tools).join(', ')}` : 'Werkzeuge bleiben über das Schichtende erhalten'),
    next: (p) => `→ + ${TOOL_LIST[p.tools] || ''}` },
  { id: 'stammpersonal', name: 'Stammpersonal', icon: '👥', base: 4, factor: 2.5, max: 4,
    desc: (p) => (p.staff ? `Grading-Tisch und je ${p.staff} Regal-Roboter und NPC-Öffner von Anfang an` : 'Helfer sind gleich zu Schichtbeginn da'),
    next: (p) => `→ je ${p.staff + 1}` },
  { id: 'gedaechtnis', name: 'Gutes Gedächtnis', icon: '🧠', base: 10, factor: 3, max: 5,
    desc: (p) => (p.keep ? `${pct(p.keep)} der Upgrade-Stufen bleiben beim Schichtende` : 'Ein Teil der Upgrade-Stufen bleibt beim Schichtende'),
    next: (p) => `→ ${pct(p.keep + 0.1)}` },
  { id: 'glueckspilz', name: 'Glückspilz', icon: '🍀', base: 4, factor: 1.8, max: 10,
    desc: (p) => `Mythic-Chance ${x(p.mythic)}, Special Art ${x(p.special)}`, next: (p) => `→ ${x(p.mythic + 0.05)}, ${x(p.special + 0.1)}` },
  { id: 'uebergabe', name: 'Schichtübergabe', icon: '🤝', base: 25, factor: 1, max: 1,
    desc: (p) => (p.handover ? 'Alle Stationen (Tische, Grading, Sammler), Förderbänder, Helfer, Roboter und Saugroboter samt Upgrades bleiben beim Schichtende' : 'Die Automatisierung (Tische, Grading, Sammler, Förderbänder, Helfer, Roboter, Saugroboter) bleibt beim Schichtende erhalten'),
    next: () => '' },
  { id: 'auffassung', name: 'Schnelle Auffassung', icon: '📈', base: 5, factor: 2, max: 10,
    desc: (p) => `${x(p.xpMult, 1)} Erfahrung beim Schichtende`, next: (p) => `→ ${x(p.xpMult + 0.2, 1)}` },
];
export const perkById = Object.fromEntries(PERKS.map((p) => [p.id, p]));

export const perkCost = (p, lvl) => Math.ceil(p.base * p.factor ** lvl);

/** Wirkung der Dauerhaften Upgrades und der Erfahrung. */
export function perkStats(perm, reached = 0) {
  const L = (id) => (perm && perm.levels[id]) || 0;
  const xp = (perm && perm.xp) || 0;
  return {
    xp,
    xpBoost: 1 + XP_BONUS * xp,
    value: KB ** L('kennerblick'),
    speed: RT ** L('routine'),
    money: startMoney(L('trinkgeld'), reached),
    moneyNext: startMoney(L('trinkgeld') + 1, reached),
    tools: L('werkzeugkiste'),
    staff: L('stammpersonal'),
    keep: 0.1 * L('gedaechtnis'),
    handover: L('uebergabe') > 0,
    mythic: 1 + 0.05 * L('glueckspilz'),
    special: 1 + 0.1 * L('glueckspilz'),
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
  s.mythic = Math.min(0.3, s.mythic * p.mythic);
  s.special *= p.special;
  s.perk = p;
  return s;
}

/** Erfahrung insgesamt, die das bisher verdiente Geld wert ist. */
export const xpWorth = (st) => Math.floor(XP_PER_DECADE * Math.log10(Math.max(1, st.stats.earned / XP_DIV)) * perkStats(st.perm).xpMult);
/** Erfahrung, die ein Schichtende jetzt bringen würde. */
export const xpGain = (st) => Math.max(0, xpWorth(st) - ((st.perm && st.perm.got) || 0));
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
 * Upgrade-Stufen und Startgeld für die neue Schicht.
 * `old` = gekaufte Stufen der alten Schicht. Gutes Gedächtnis behält einen Teil, Werkzeugkiste die Werkzeuge,
 * Stammpersonal die ersten Helfer, Schichtübergabe alle Stufen, für die `isAuto(id)` gilt.
 * `capOf(id, lvl)` begrenzt auf die Etagen-Grenze.
 */
export function startLevels(old, perm, reached, capOf, isAuto = () => false) {
  const p = perkStats(perm, reached);
  const levels = {};
  if (p.handover) for (const [id, lvl] of Object.entries(old)) if (isAuto(id) && lvl > 0) levels[id] = lvl;
  if (p.keep) for (const [id, lvl] of Object.entries(old)) {
    if (id.startsWith('m_')) continue; // Einrichtung: Stationen werden ja abgebaut
    const k = Math.floor(lvl * p.keep);
    if (k > (levels[id] || 0)) levels[id] = k;
  }
  const atLeast = (id, n) => { levels[id] = capOf(id, Math.max(levels[id] || 0, n)); };
  if (p.tools >= 1) atLeast('sauger', 1);
  if (p.tools >= 2) atLeast('arm', 1);
  if (p.tools >= 3) atLeast('automatik', 1);
  if (p.staff) { atLeast('gradingtisch', 1); atLeast('roboter', p.staff); atLeast('oeffner', p.staff); }
  for (const id of Object.keys(levels)) if (!levels[id]) delete levels[id];
  return { levels, money: p.money };
}
