// Spielzustand, Upgrades, Kartenwerte und Speicherstand.
// Zahlen folgen docs/design.md (Erdgeschoss, Draft-Booster „Erwachen“).

export const SHELF_COUNT = 10;
export const PACKS_PER_SHELF = 1000;
export const FLOOR_PACKS = SHELF_COUNT * PACKS_PER_SHELF; // Erdgeschoss: 10.000
export const UNLOCK_SHARE = 0.98; // nächstes Stockwerk ab 98 % geöffnet
export const CARDS_PER_PACK = 15;

const SAVE_KEY = 'packrush-demo-v1';

// Fünf eigene Farben (keine Magic-Begriffe).
export const COLORS = [
  { id: 'glut', name: 'Glut', hex: '#ff6b4a' },
  { id: 'flut', name: 'Flut', hex: '#47a8ff' },
  { id: 'hain', name: 'Hain', hex: '#4fcf6a' },
  { id: 'licht', name: 'Licht', hex: '#ffd84a' },
  { id: 'schatten', name: 'Schatten', hex: '#9b6bff' },
];

export const RARITY = {
  C: { name: 'Common', base: 0.05 },
  U: { name: 'Uncommon', base: 0.2 },
  R: { name: 'Rare', base: 2 },
  M: { name: 'Mythic', base: 15 },
  S: { name: 'Special Art', base: 250 },
};

const ADJ = ['Glimmender', 'Uralter', 'Wilder', 'Flüsternder', 'Gläserner', 'Rostiger', 'Tanzender', 'Verlorener',
  'Donnernder', 'Schläfriger', 'Funkelnder', 'Kichernder', 'Moosiger', 'Eiserner', 'Nebliger', 'Brüllender'];
const NOUN = ['Moosgolem', 'Funkenwichtel', 'Sturmdrache', 'Kristallhirsch', 'Pilzkönig', 'Wellenreiter', 'Aschephönix',
  'Laternengeist', 'Kartenmagier', 'Sumpfkröte', 'Himmelswal', 'Schattenfuchs', 'Glutkobold', 'Sternenwanderer',
  'Rankenritter', 'Nebelotter'];

export function cardName() {
  return `${ADJ[(Math.random() * ADJ.length) | 0]} ${NOUN[(Math.random() * NOUN.length) | 0]}`;
}

// ---------- Upgrades ----------
// Daten und Formeln liegen in upgrades.js.
export { CATEGORIES, UPGRADES, upgradeCost, derive } from './upgrades.js';
import { gradeMult } from './upgrades.js';

// ---------- Booster öffnen / Graden ----------
const rnd = (a, b) => a + Math.random() * (b - a);

function makeCard(r, s, foil = false) {
  const card = { r, c: (Math.random() * COLORS.length) | 0, foil, v: RARITY[r].base * rnd(0.8, 1.5) };
  if (foil) card.v *= 3;
  if (r === 'R' || r === 'M' || r === 'S') card.v *= s.rareMult || 1;
  if (r === 'M' || r === 'S') card.v *= s.chaseMult || 1;
  if (r === 'R' || r === 'M' || r === 'S') card.name = cardName();
  return card;
}

const rareOrMythic = (s) => (Math.random() < s.mythic ? 'M' : 'R');

/**
 * Ein Draft-Booster „Erwachen“: 10 C, 3 U, 1 R/M, ggf. Foil-Bonus und Special Art.
 * Upgrades: zweite Rare (Kleeblatt), Götterpack (alles Rare+). Rückgabe: Karten-Array, `.god` = Götterpack.
 */
export function openPack(s) {
  const cards = [];
  if (s.godPack && Math.random() < s.godPack) {
    for (let i = 0; i < CARDS_PER_PACK; i++) cards.push(makeCard(Math.random() < s.special * 20 ? 'S' : rareOrMythic(s), s, Math.random() < s.foil));
    cards.god = true;
    return cards;
  }
  for (let i = 0; i < 10; i++) cards.push(makeCard('C', s));
  for (let i = 0; i < 3; i++) cards.push(makeCard('U', s));
  cards.push(makeCard(rareOrMythic(s), s));
  if (Math.random() < s.foil) {
    const roll = Math.random();
    const r = roll < 0.7 ? 'C' : roll < 0.92 ? 'U' : roll < 0.985 ? 'R' : 'M';
    cards.push(makeCard(r, s, true));
  } else {
    cards.push(makeCard('C', s));
  }
  if (s.extraRare && Math.random() < s.extraRare) cards[9] = makeCard(rareOrMythic(s), s);
  if (Math.random() < s.special) cards[(Math.random() * 9) | 0] = makeCard('S', s);
  return cards;
}

/** Note 1–10 (PSA-Stil) mit kleinem Multiplikator, siehe gradeMult in upgrades.js. */
export function gradeCard(card, s) {
  const roll = Math.round(2.5 + Math.random() * 5 + Math.random() * 2.5 + s.gradeBonus);
  const g = Math.max(s.minGrade || 1, Math.min(10, roll));
  return { grade: g, value: card.v * gradeMult(g, s) };
}

// ---------- Kartenstapel ----------
// Ablage, Kartentasche und Grading-Warteschlange speichern nur Anzahl und Gesamtwert ({ n, v }),
// damit auch Millionen Karten flüssig laufen und in den Speicherstand passen.
export const pile = () => ({ n: 0, v: 0 });
export function addCards(p, cards) {
  for (const c of cards) p.v += c.v;
  p.n += cards.length;
}
export function mergePile(into, from) { into.n += from.n; into.v += from.v; from.n = 0; from.v = 0; }
/** Bis zu k Karten (anteiliger Wert) aus einem Stapel nehmen. */
export function takePile(p, k) {
  const n = Math.min(p.n, Math.max(0, Math.floor(k)));
  const v = p.n ? p.v * (n / p.n) : 0;
  p.n -= n; p.v -= v;
  if (p.n <= 0) { p.n = 0; p.v = 0; }
  return { n, v };
}

/** Einen Stapel graden: bis zu 100 Noten würfeln, der Durchschnitt gilt für alle Karten. */
export function gradePile(part, s) {
  const m = Math.min(part.n, 100);
  let mult = 0, gsum = 0, ten = false;
  for (let i = 0; i < m; i++) {
    const g = gradeCard({ v: 1 }, s);
    mult += g.value; gsum += g.grade;
    if (g.grade === 10) ten = true;
  }
  return { value: m ? part.v * (mult / m) : 0, avg: m ? gsum / m : 0, ten };
}

// ---------- Zustand ----------
export function newState() {
  return {
    money: 0,
    shelves: Array(SHELF_COUNT).fill(PACKS_PER_SHELF),
    levels: {},
    hands: { kind: null, n: 0, value: 0 }, // 'packs' oder 'graded'
    pocket: pile(), // Kartentasche: ungegradete Karten aus selbst geöffneten Packs
    inProgress: [], // Packs, die gerade in der Hand aufgerissen werden: { t, n }
    streak: 0, // verbleibende Packs mit doppeltem Glück
    tableQueue: 0, // Packs auf dem Öffnungstisch (für NPC-Öffner)
    tray: pile(), // ungegradete Karten in der Ablage am Tisch
    gradeQueue: pile(), // Karten an der Grading-Station
    graded: { n: 0, value: 0 }, // fertige Karten
    stats: { opened: 0, earned: 0, best: null },
    unlocked: false,
    seenIntro: false,
  };
}

export function packsLeft(st) {
  return st.shelves.reduce((a, b) => a + b, 0);
}

export function packsOpened(st) {
  return st.stats.opened;
}

export function save(st) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...st, t: Date.now() }));
  } catch (e) { /* privater Modus o. ä. */ }
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return migrate(Object.assign(newState(), data));
  } catch (e) {
    return null;
  }
}

/** Alte Speicherstände (Demo v1) an das neue Upgrade-System anpassen. */
function migrate(st) {
  const h = st.hands || {};
  const toPile = (x) => (Array.isArray(x) ? (() => { const p = pile(); addCards(p, x); return p; })() : x || pile());
  st.pocket = toPile(st.pocket);
  st.tray = toPile(st.tray);
  st.gradeQueue = toPile(st.gradeQueue);
  if (h.kind === 'raw') addCards(st.pocket, h.cards || []);
  if (h.kind !== 'packs' && h.kind !== 'graded') st.hands = { kind: null, n: 0, value: 0 };
  delete st.hands.cards;
  st.inProgress = (st.inProgress || []).map((e) => (typeof e === 'number' ? { t: e, n: 1 } : e));
  // Wer in v1 schon gegradet hat, behält den Grading-Tisch
  const L = st.levels;
  if (!L.gradingtisch && (L.lupe || L.lichtbox || L.grader || st.gradeQueue.n || st.graded.n)) L.gradingtisch = 1;
  return st;
}

export function wipe() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* egal */ }
}

const moneyFmt = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const intFmt = new Intl.NumberFormat('de-DE');
export const fmtMoney = (v) => `${moneyFmt.format(v)} $`;
export const fmtInt = (v) => intFmt.format(Math.floor(v));
