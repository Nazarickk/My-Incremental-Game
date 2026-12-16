// Spielzustand, Upgrades, Kartenwerte und Speicherstand.
// Zahlen folgen docs/design.md (Erdgeschoss, Draft-Booster „Erwachen“).
import { SHELF_PLACES, DEFAULT_STATIONS, STATION_TYPES } from './layout.js';

export const SHELF_COUNT = SHELF_PLACES.length; // 500 Regale in 25 Reihen
export const PACKS_PER_SHELF = 1000;
export const FLOOR_PACKS = SHELF_COUNT * PACKS_PER_SHELF; // Erdgeschoss: 500.000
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
// Kosten steigen je Stufe um Faktor 1,15 (Automatisierung steiler).
export const CATEGORIES = [
  { id: 'regal', name: 'Regal' },
  { id: 'oeffnen', name: 'Öffnen' },
  { id: 'graden', name: 'Graden' },
  { id: 'schacht', name: 'Schacht' },
  { id: 'glueck', name: 'Glück' },
  { id: 'auto', name: 'Automatisierung' },
];

export const UPGRADES = [
  { id: 'arme', cat: 'regal', name: 'Lange Arme', base: 4, factor: 1.15, max: 30,
    desc: (s) => `Packs pro Griff: ${s.grab}`, next: (s, n) => `→ ${n.grab}` },
  { id: 'korb', cat: 'regal', name: 'Einkaufskorb', base: 25, factor: 1.4, max: 10,
    desc: (s) => `Tragen bis ${s.carry} Packs`, next: (s, n) => `→ ${n.carry}` },
  { id: 'finger', cat: 'oeffnen', name: 'Flinke Finger', base: 6, factor: 1.15, max: 25,
    desc: (s) => `Öffnungszeit ${s.openTime.toFixed(2)} s`, next: (s, n) => `→ ${n.openTime.toFixed(2)} s` },
  { id: 'messer', cat: 'oeffnen', name: 'Teppichmesser', base: 60, factor: 1.6, max: 9,
    desc: (s) => `${s.parallel} Pack(s) gleichzeitig`, next: (s, n) => `→ ${n.parallel}` },
  { id: 'lupe', cat: 'graden', name: 'Lupe', base: 5, factor: 1.15, max: 30,
    desc: (s) => `${s.gradePerClick} Karten pro Klick`, next: (s, n) => `→ ${n.gradePerClick}` },
  { id: 'lichtbox', cat: 'graden', name: 'Lichtbox', base: 30, factor: 1.3, max: 12,
    desc: (s) => `Notenbonus +${s.gradeBonus.toFixed(1)}`, next: (s, n) => `→ +${n.gradeBonus.toFixed(1)}` },
  { id: 'schacht', cat: 'schacht', name: 'Breiterer Schacht', base: 20, factor: 1.2, max: 40,
    desc: (s) => `Wert ×${s.valueMult.toFixed(2)}`, next: (s, n) => `→ ×${n.valueMult.toFixed(2)}` },
  { id: 'socken', cat: 'glueck', name: 'Glückssocken', base: 40, factor: 1.25, max: 20,
    desc: (s) => `Mythic ${(s.mythic * 100).toFixed(1)} %, Foil ${(s.foil * 100).toFixed(1)} %`,
    next: (s, n) => `→ ${(n.mythic * 100).toFixed(1)} %, ${(n.foil * 100).toFixed(1)} %` },
  { id: 'sinn', cat: 'glueck', name: 'Sechster Sinn', base: 150, factor: 1.5, max: 10,
    desc: (s) => `Special Art 1 zu ${Math.round(1 / s.special)}`, next: (s, n) => `→ 1 zu ${Math.round(1 / n.special)}` },
  { id: 'roboter', cat: 'auto', name: 'Regal-Roboter', base: 60, factor: 1.9, max: 6,
    desc: (s) => `${s.robots} Roboter holen Packs aus dem Regal`, next: (s, n) => `→ ${n.robots}` },
  { id: 'oeffner', cat: 'auto', name: 'NPC-Öffner', base: 100, factor: 1.9, max: 6,
    desc: (s) => `${s.openers} Helfer öffnen am Tisch`, next: (s, n) => `→ ${n.openers}` },
  { id: 'grader', cat: 'auto', name: 'NPC-Graderin', base: 150, factor: 1.9, max: 4,
    desc: (s) => `${s.graders} Grader holen und bewerten Karten`, next: (s, n) => `→ ${n.graders}` },
  { id: 'werfer', cat: 'auto', name: 'Schacht-Helfer', base: 220, factor: 1.9, max: 3,
    desc: (s) => `${s.runners} Helfer werfen Karten ein`, next: (s, n) => `→ ${n.runners}` },
  { id: 'kaffee', cat: 'auto', name: 'Kaffeemaschine', base: 300, factor: 1.35, max: 20,
    desc: (s) => `Helfer-Tempo ×${s.npcSpeed.toFixed(2)}`, next: (s, n) => `→ ×${n.npcSpeed.toFixed(2)}` },
];

// ---------- Einrichtung (frei platzierbar) ----------
// Gekaufte Stationen landen im Lager und werden im Bau-Modus [B] aufgestellt.
export const FURNITURE = [
  { id: 'm_table', type: 'table', name: 'Weiterer Öffnungstisch', base: 120, factor: 2.4, max: 5,
    desc: 'Platz für 5 Öffner, eigener Packstapel und eigene Ablage' },
  { id: 'm_grading', type: 'grading', name: 'Weitere Grading-Station', base: 180, factor: 2.4, max: 4,
    desc: 'Platz für 4 Graderinnen, eigener Stapel fertiger Karten' },
];

export function upgradeCost(u, lvl) {
  return Math.ceil(u.base * Math.pow(u.factor, lvl));
}

export function derive(levels) {
  const L = (id) => levels[id] || 0;
  const grab = 1 + 2 * L('arme');
  return {
    grab,
    carry: Math.max(grab, 10 + 10 * L('korb') + 2 * L('arme')),
    openTime: 1.2 * Math.pow(0.9, L('finger')),
    parallel: 1 + L('messer'),
    gradePerClick: 5 + 5 * L('lupe'),
    gradeBonus: 0.4 * L('lichtbox'),
    valueMult: 1 + 0.1 * L('schacht'),
    mythic: Math.min(0.6, 0.125 * (1 + 0.15 * L('socken'))),
    foil: Math.min(0.8, (1 / 6) * (1 + 0.15 * L('socken'))),
    special: (1 / 500) * (1 + 0.4 * L('sinn')),
    robots: L('roboter'),
    openers: L('oeffner'),
    graders: L('grader'),
    runners: L('werfer'),
    npcSpeed: 1 + 0.25 * L('kaffee'),
  };
}

// ---------- Booster öffnen / Graden ----------
const rnd = (a, b) => a + Math.random() * (b - a);

function makeCard(r, s, foil = false) {
  const card = { r, c: (Math.random() * COLORS.length) | 0, foil, v: RARITY[r].base * rnd(0.8, 1.5) };
  if (foil) card.v *= 3;
  if (r === 'R' || r === 'M' || r === 'S') card.name = cardName();
  return card;
}

/** Ein Draft-Booster „Erwachen“: 10 C, 3 U, 1 R/M, ggf. Foil-Bonus und Special Art. */
export function openPack(s) {
  const cards = [];
  for (let i = 0; i < 10; i++) cards.push(makeCard('C', s));
  for (let i = 0; i < 3; i++) cards.push(makeCard('U', s));
  cards.push(makeCard(Math.random() < s.mythic ? 'M' : 'R', s));
  if (Math.random() < s.foil) {
    const roll = Math.random();
    const r = roll < 0.7 ? 'C' : roll < 0.92 ? 'U' : roll < 0.985 ? 'R' : 'M';
    cards.push(makeCard(r, s, true));
  } else {
    cards.push(makeCard('C', s));
  }
  if (Math.random() < s.special) cards[(Math.random() * 10) | 0] = makeCard('S', s);
  return cards;
}

/** Note 1–10; die Note multipliziert den Wert, eine 10 verfünffacht ihn. */
export function gradeCard(card, s) {
  const g = Math.max(1, Math.min(10, Math.round(2.5 + Math.random() * 5 + Math.random() * 2.5 + s.gradeBonus)));
  const mult = g === 10 ? 5 : g / 6;
  return { grade: g, value: card.v * mult };
}

// ---------- Zustand ----------
/** Eine Station mit ihrem Inhalt. Tisch: queue = Packs, tray = Karten, inProgress = laufende Öffnungen des Spielers.
 *  Grading: queue = wartende Karten, graded = fertige Karten. */
export function newStation(id, type, x, z, rot) {
  const s = { id, type, x, z, rot };
  if (type === 'table') Object.assign(s, { queue: 0, tray: [], inProgress: [] });
  else Object.assign(s, { queue: [], graded: { n: 0, value: 0 } });
  return s;
}

export function newState() {
  return {
    v: 3,
    money: 0,
    shelves: Array(SHELF_COUNT).fill(PACKS_PER_SHELF),
    levels: {},
    hands: { kind: null, n: 0, cards: [], value: 0 },
    stations: DEFAULT_STATIONS.map((d, i) => newStation(i + 1, d.type, d.x, d.z, d.rot)),
    nextId: DEFAULT_STATIONS.length + 1,
    storage: { table: 0, grading: 0 }, // gekauft, aber noch nicht aufgestellt
    crew: { robot: [], opener: [], grader: [], runner: [] }, // Stations-ID je Helfer (null = Pause)
    stats: { opened: 0, earned: 0, best: null },
    unlocked: false,
    seenIntro: false,
  };
}

/** Spielstand der ersten Demo (10 Regale, feste Stationen) übernehmen. */
function takeFromShelves(st, gone) {
  for (let i = st.shelves.length - 1; i >= 0 && gone > 0; i--) { // vorderste Reihen zuerst
    const take = Math.min(gone, st.shelves[i]);
    st.shelves[i] -= take; gone -= take;
  }
}

function migrate(data) {
  if (data.v === 3) return Object.assign(newState(), data);
  if (data.v === 2) {
    // Halle mit 70 Regalen: Freifläche lag 10 m weiter hinten, Regale neu befüllen
    const st = Object.assign(newState(), data, { v: 3 });
    for (const s of st.stations) s.z += 10;
    const old = Array.isArray(data.shelves) ? data.shelves : [];
    st.shelves = Array(SHELF_COUNT).fill(PACKS_PER_SHELF);
    takeFromShelves(st, Math.max(0, old.length * PACKS_PER_SHELF - old.reduce((a, b) => a + b, 0)));
    return st;
  }
  const st = newState();
  st.money = data.money || 0;
  st.levels = data.levels || {};
  st.stats = data.stats || st.stats;
  st.seenIntro = !!data.seenIntro;
  st.hands = data.hands || st.hands;
  // geöffnete Packs von den vorderen Regalen abziehen
  const oldShelves = Array.isArray(data.shelves) ? data.shelves : [];
  takeFromShelves(st, Math.max(0, 10000 - oldShelves.reduce((a, b) => a + b, 0))); // aus den alten Regalen genommen
  const table = st.stations.find((s) => s.type === 'table');
  const grading = st.stations.find((s) => s.type === 'grading');
  table.queue = data.tableQueue || 0;
  table.tray = data.tray || [];
  grading.queue = data.gradeQueue || [];
  grading.graded = data.graded || { n: 0, value: 0 };
  return st;
}

export function stationName(st, station) {
  const same = st.stations.filter((s) => s.type === station.type);
  const t = STATION_TYPES[station.type];
  return same.length > 1 ? `${t.short} ${same.indexOf(station) + 1}` : t.short;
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
    return migrate(JSON.parse(raw));
  } catch (e) {
    return null;
  }
}

export function wipe() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* egal */ }
}

const moneyFmt = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const intFmt = new Intl.NumberFormat('de-DE');
export const fmtMoney = (v) => `${moneyFmt.format(v)} $`;
export const fmtInt = (v) => intFmt.format(Math.floor(v));
