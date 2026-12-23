// Spielzustand, Upgrades, Kartenwerte und Speicherstand.
import { CARDS, POOL, SET_POOLS, MSETS, drawFrom, drawIndex, colorIndex, CARDSET_ID } from './cards.js';
import { newPlay, ensurePlay } from './play.js';
import { FLOOR_SETS } from './mtgsets.js';

/** Kartenset der Karten-IDs im Spielstand (echte Magic-Sets). */
export const CARD_SET = CARDSET_ID;

/**
 * Karten-IDs bedeuten je Kartenset etwas anderes. Ältere Spielstände nutzten das eigene Set „Erwachen“ ('erw')
 * oder die Deckbibliothek ('decklib-…'). Diese Sets gibt es nicht mehr: Ihre Album-Karten werden als Bulk
 * (mit ihrem Wert) in die Kartentasche gelegt, Inventar-Karten liegen ohnehin schon in der Tasche.
 */
function switchCardSet(st) {
  const cur = st.cardSet || 'erw';
  st.sets = st.sets || {};
  if (cur !== CARD_SET) {
    st.sets[cur] = { binder: st.binder, album: st.album || {} };
    st.inv = {}; st.binder = {}; st.album = {};
    st.cardSet = CARD_SET;
  }
  for (const k of Object.keys(st.sets)) {
    if (k === CARD_SET) continue;
    const old = st.sets[k] || {};
    for (const e of Object.values(old.binder || {})) { st.pocket.n++; st.pocket.v += (e && e.v) || 0; }
    delete st.sets[k];
  }
}
// Zahlen folgen docs/design.md. Etagen, Packzahlen und Wert-Faktoren stehen in floors.js.
import { ensureCollection } from './inventory.js';
import { newPerm, ensurePerm } from './shift.js';
import { DEFAULT_STATIONS, STATION_TYPES } from './layout.js';
import { FLOOR, FLOORS, SAVE_KEY, UNLOCK_SHARE, fullShelves, shelfCount, takeHandoff } from './floors.js';

export { FLOOR, FLOORS, UNLOCK_SHARE };
export const SHELF_COUNT = shelfCount(FLOOR); // Erdgeschoss: 500 Regale in 25 Reihen
export const FLOOR_PACKS = FLOORS[FLOOR].packs; // Erdgeschoss: 500.000
export const CARDS_PER_PACK = 15;

// Fünf eigene Farben (keine Magic-Begriffe).
export const COLORS = [
  { id: 'glut', name: 'Glut', hex: '#ff6b4a' },
  { id: 'flut', name: 'Flut', hex: '#47a8ff' },
  { id: 'hain', name: 'Hain', hex: '#4fcf6a' },
  { id: 'licht', name: 'Licht', hex: '#ffd84a' },
  { id: 'schatten', name: 'Schatten', hex: '#9b6bff' },
];

// Listenpreise je Seltenheit (Durchschnitt). Jede Karte hat einen festen Preis um diesen Wert,
// Mythics je nach Begehrtheit (vm in cards.js). Foil ×3, Upgrades (Sammlerbörse, Auktionshaus) obendrauf.
export const RARITY = {
  C: { name: 'Common', base: 0.1 },
  U: { name: 'Uncommon', base: 0.5 },
  R: { name: 'Rare', base: 5 },
  M: { name: 'Mythic', base: 20 },
  S: { name: 'Special Art', base: 50 },
};

/** Name einer gezogenen Karte (auch für alte Speicherstände ohne Karten-ID). */
export function cardName(card) {
  return card && card.id != null && CARDS[card.id] ? CARDS[card.id].name : card && card.name;
}

// ---------- Upgrades ----------
// Daten und Formeln liegen in upgrades.js.
export { CATEGORIES, UPGRADES, upgradeCost, derive } from './upgrades.js';
import { gradeMult, COST_SCALE, collectorsFor, mergersFor, setFurniture } from './upgrades.js';

// ---------- Einrichtung (frei platzierbar) ----------
// Gekaufte Stationen landen im Lager und werden im Bau-Modus [B] aufgestellt.
export const FURNITURE = [
  { id: 'm_table', type: 'table', name: 'Weiterer Öffnungstisch', base: 120, factor: 1.8, max: 11, caps: [5, 7, 9, 11, 11],
    desc: 'Platz für 2 Öffner, eigener Packstapel und eigene Ablage. Je 3 Tische brauchst du 1 Sammelstation, je Tisch 1 Grading-Station.' },
  { id: 'm_collector', type: 'collector', name: 'Weitere Sammelstation', base: 200, factor: 2.2, max: 3, caps: [1, 2, 3, 3, 3], link: (n) => collectorsFor(1 + n('m_table')) - 1,
    desc: 'Weiterer Abladeplatz für Regal-Roboter, bis zu 3 Förderbänder zu den Tischen' },
  { id: 'm_grading', type: 'grading', name: 'Weitere Grading-Station', base: 180, factor: 1.8, max: 11, caps: [5, 7, 9, 11, 11],
    desc: 'Platz für 2 Graderinnen, eigener Stapel fertiger Karten' },
  { id: 'm_merger', type: 'merger', name: 'Merger', base: 400, factor: 2, max: 4, caps: [2, 3, 4, 4, 4], link: (n) => mergersFor(1 + n('m_grading')),
    desc: 'Je 3 Grading-Stationen brauchst du einen. Führt bis zu 3 Förderbänder zu einem zusammen (z. B. vor dem Fallrohr). Ein Band trägt nur so viel, wie sein Band-Typ schafft.' },
];
setFurniture(FURNITURE);

// ---------- Booster öffnen / Graden ----------

// Wertfaktor einzelner Karten (Begehrtheit aus dem EDHREC-Rang) so normiert, dass der Schnitt je Seltenheit gleich bleibt
const VM_NORM = {};
for (const r of Object.keys(POOL)) VM_NORM[r] = POOL[r].reduce((a, id) => a + CARDS[id].vm, 0) / Math.max(1, POOL[r].length);

// Feste Streuung je Karte (0,85 bis 1,15), damit gleich begehrte Karten nicht exakt gleich viel kosten
const spread = (id) => 0.85 + ((id * 37 + 11) % 31) / 100;
const cents = (v) => Math.max(0.01, Math.round(v * 100) / 100);

/** Listenpreis einer Karte ohne Upgrades. Special Art einer Mythic-Karte kostet doppelt. */
export function cardPrice(id, r, k = 0) {
  // Preise ändern sich nie: einmal rechnen, dann nachschlagen (bei voller Automatisierung tausende Karten pro Sekunde)
  const memo = PRICES[r === 'S' ? (k ? 2 : 1) : 0];
  if (memo && memo[id] && (r === 'S' || CARDS[id].r === r)) return memo[id];
  const v = listPrice(id, r, k);
  if (memo && (r === 'S' || CARDS[id].r === r)) memo[id] = v;
  return v;
}
const PRICES = [[], [], []]; // normale Fassung, Special Art, weiterer Sonderdruck
function listPrice(id, r, k) {
  const def = CARDS[id];
  // Weiterer Sonderdruck: Preis der normalen Karte ×2 (häufiger als die Special Art, darum günstig)
  if (r === 'S' && k) return cents(2 * RARITY[def.r].base * spread(id) * def.vm / VM_NORM[def.r]);
  if (r === 'S') return cents(RARITY.S.base * spread(id) * (def.r === 'M' ? 2 : 1) * Math.sqrt(def.vm / VM_NORM[def.r]));
  return cents(RARITY[r].base * spread(id) * def.vm / VM_NORM[r]);
}

// Echte Booster: Jedes Set ist ein eigener Booster, jede Karte gehört genau einem Set.
// Welche Karte in einem Platz landet, richtet sich nach ihrer echten Häufigkeit im Booster (Gewicht aus MTGJSON).
// Fehlt einem Set eine Seltenheit (z. B. Sets ohne Commons), springt der Platz zur nächsten vorhandenen.
const ORDER = ['C', 'U', 'R', 'M'];
function poolFor(r, set) {
  const p = SET_POOLS[set];
  if (r === 'S') return p.S.ids.length ? p.S : null;
  if (r === 'X') return p.X.ids.length ? p.X : null;
  if (p[r].ids.length) return p[r];
  const i = ORDER.indexOf(r);
  for (let d = 1; d < 4; d++) for (const j of [i + d, i - d]) if (ORDER[j] && p[ORDER[j]].ids.length) return p[ORDER[j]];
  return null;
}
/** Set des nächsten Packs: gewählter Booster, sonst das Set des Regals (s.packSet), sonst zufällig eins der Etage. */
export function packSetOf(s) {
  if (s.boosterSet != null) return s.boosterSet;
  if (s.packSet != null) return s.packSet;
  return FLOOR_SETS[(Math.random() * FLOOR_SETS.length) | 0];
}

function makeCard(r, s, foil = false, set = packSetOf(s)) {
  const pool = poolFor(r, set);
  // Special Art: der Pool enthält jeden Sonderdruck einzeln (k = 0 Haupt-Platz, k ≥ 1 weitere Sonderdrucke)
  let id, k = 0;
  if (pool && (r === 'S' || r === 'X')) { const i = drawIndex(pool); id = pool.ids[i]; k = pool.ks[i]; r = 'S'; } else id = pool ? drawFrom(pool) : POOL.C[0];
  let def = CARDS[id];
  if (r !== 'S') {
    r = def.r; // Platz ist zur nächsten vorhandenen Seltenheit gesprungen
    // Normale Zufallschance je Karte: statt der normalen Fassung ein Sonderdruck derselben Karte
    if (def.sp.length > 1 && Math.random() < variantChance(s)) {
      r = 'S'; k = 1 + ((Math.random() * (def.sp.length - 1)) | 0);
    }
  }
  const ci = colorIndex(def);
  const card = { id, r, c: ci < COLORS.length ? ci : (Math.random() * COLORS.length) | 0, foil, v: cardPrice(id, r, k) };
  if (k) card.k = k;
  if (foil) card.v *= 3 * (s.foilMult || 1);
  card.v *= s.floorValue || 1; // teurere Booster auf höheren Etagen
  card.v *= s.boosterValue || 1; // Premium / Sammler-Edition (boosters.js)
  // Meilenstein-Upgrades je Seltenheit (Common-, Uncommon-, Rare-Kenner, Mythic-Jäger)
  card.v *= (r === 'C' ? s.commonMult : r === 'U' ? s.uncommonMult : r === 'R' ? s.rareOnly : r === 'M' ? s.mythicMult : 1) || 1;
  if (r === 'R' || r === 'M' || (r === 'S' && !k)) card.v *= s.rareMult || 1;
  if (r === 'M' || (r === 'S' && !k)) card.v *= s.chaseMult || 1;
  return card;
}

/** Chance je Karte, dass statt der normalen Fassung ein Sonderdruck derselben Karte kommt (Borderless, Showcase …),
 *  sofern es einen gibt. Glücks-Upgrades für Special Arts heben sie etwas an. */
export const VARIANT_CHANCE = 1 / 10;
const BASE_SPECIAL = 1 / 500;
/** Höchstens doppelte Grundchance (1 zu 5), auch wenn alle Glücks-Boni zusammenkommen. */
const VARIANT_MAX = 2;
/** Sonderdruck-Chance je Karte: Glücks-Upgrades heben sie nur leicht an (vierte Wurzel ihres Faktors, gedeckelt). */
export function variantChance(s) {
  const sp = s.special || BASE_SPECIAL;
  if (sp !== lastSpecial) { lastSpecial = sp; lastVariant = VARIANT_CHANCE * Math.min(VARIANT_MAX, (sp / BASE_SPECIAL) ** 0.25); }
  return lastVariant;
}
let lastSpecial = 0, lastVariant = 0;
/** Grundchance je Uncommon-Platz auf einen zusätzlichen Treffer (Rare oder Mythic). */
export const BONUS_HIT = 0.02;

// Mythic-Chance im Rare-Platz: unser Grundwert 1/8 (plus Upgrades) wird mit dem echten Mythic-Anteil des Sets skaliert.
// Sets ohne Mythics (z. B. reine Rare-Sets) bekommen Rares, die Mythic-Upgrades wirken dort nicht.
const mythicOf = (s, set) => {
  const pM = (MSETS[set] && MSETS[set].pM) || 0;
  return s.mythic >= 1 ? (pM > 0 ? 1 : 0) : Math.min(0.95, (s.mythic * pM) / 0.125);
};
const rareOrMythic = (s, set) => (Math.random() < mythicOf(s, set) ? 'M' : 'R');

/**
 * Ein Booster eines echten Sets (s.boosterSet / s.packSet): 10 C, 3 U, 1 R/M, ggf. Foil-Bonus und Special Art.
 * Meist ist die Rare der einzige Treffer (kein Highlight). Selten werden Uncommons zu Bonus-Treffern.
 * Upgrades: zweite Rare (Kleeblatt), Götterpack (alles Rare+). Rückgabe: Karten-Array, `.god` = Götterpack.
 */
export function openPack(s) {
  const set = packSetOf(s);
  const mk = (r, foil = false) => makeCard(r, s, foil, set);
  const rm = () => rareOrMythic(s, set);
  const cards = [];
  cards.set = set;
  if (s.godPack && Math.random() < s.godPack) {
    for (let i = 0; i < CARDS_PER_PACK; i++) cards.push(mk(Math.random() < s.special * 5 ? 'S' : rm(), Math.random() < s.foil));
    cards.god = true;
    return cards;
  }
  for (let i = 0; i < 10; i++) cards.push(mk('C'));
  for (let i = 0; i < 3; i++) cards.push(mk('U'));
  cards.push(mk(rm()));
  if (Math.random() < s.foil) {
    const roll = Math.random();
    const r = roll < 0.7 ? 'C' : roll < 0.92 ? 'U' : roll < 0.985 ? 'R' : 'M';
    cards.push(mk(r, true));
  } else {
    cards.push(mk('C'));
  }
  if (s.extraRare && Math.random() < s.extraRare) cards[9] = mk(rm());
  // Bonus-Treffer: jeder Uncommon-Platz kann selten zur Rare/Mythic werden, so gibt es auch mal Packs mit mehreren Treffern
  for (let i = 10; i < 13; i++) if (Math.random() < (s.bonusHit ?? BONUS_HIT)) cards[i] = mk(rm());
  if (Math.random() < s.special && SET_POOLS[set].S.ids.length) cards[(Math.random() * 9) | 0] = mk('S');
  // Land-Platz: ein echtes Standardland des Sets (schaltet sein Design für den Deckbau frei, kein Geldwert)
  const ls = MSETS[set] && MSETS[set].lands;
  if (ls && ls.length) cards.land = ls[(Math.random() * ls.length) | 0];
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
/** Eine Station mit ihrem Inhalt. Tisch: queue = Packs für NPC-Öffner, tray = ungegradete Karten.
 *  Grading: queue = wartende Karten, graded = fertige Karten. Kartenstapel sind { n, v }. */
export function newStation(id, type, x, z, rot) {
  const s = { id, type, x, z, rot };
  if (type === 'table') Object.assign(s, { queue: 0, tray: pile() });
  else if (type === 'collector') Object.assign(s, { queue: 0 });
  else if (type === 'merger') Object.assign(s, { queue: pile() });
  else Object.assign(s, { queue: pile(), graded: { n: 0, value: 0 } });
  return s;
}

export function newState() {
  return {
    v: 4,
    money: 0,
    floor: 0, // Etage, auf der man steht (siehe floors.js)
    econ2: 1, econ3: 1, reached: 0, // höchste freigeschaltete Etage
    shelves: fullShelves(0), // Regale der aktuellen Etage (dasselbe Array wie floorShelves[floor])
    floorShelves: {}, // Etage -> Regale (nur besuchte/freigeschaltete Etagen)
    won: false, // „Gras anfassen“ gekauft
    levels: {},
    hands: { kind: null, n: 0, value: 0 }, // 'packs' oder 'graded'
    pocket: pile(), // Kartentasche: ungegradete Karten aus selbst geöffneten Packs
    inProgress: [], // Packs, die gerade in der Hand aufgerissen werden: { t, n }
    streak: 0, // verbleibende Packs mit doppeltem Glück
    dry: 0, // Packs seit der letzten Mythic/Special Art (Glücksdruck)
    stations: DEFAULT_STATIONS.map((d, i) => newStation(i + 1, d.type, d.x, d.z, d.rot)),
    nextId: DEFAULT_STATIONS.length + 1,
    storage: { table: 0, grading: 0, collector: 0, merger: 0 }, // gekauft, aber noch nicht aufgestellt
    crew: { robot: [], opener: [], grader: [] }, // Stations-ID je Helfer (null = Pause)
    stats: { opened: 0, earned: 0, best: null },
    unlocked: false,
    seenIntro: false,
    album: {}, // Karten-ID (Special Art: "s" + ID) → Anzahl gezogen (gesehen)
    inv: {}, // Inventar: Inventar-Schlüssel → { n, v }, siehe inventory.js
    binder: {}, // Sammelalbum: Album-Platz → { foil, v } (selbst eingelegt)
    keepNew: true, // fürs Album fehlende Karten beim Einwerfen zurückhalten
    autoBuy: false, // Einstellung „Auto-Kauf“: günstigstes Upgrade automatisch kaufen (main.js)
    noHype: false, // Einstellung „Highlights beim Öffnen“ aus: keine Enthüllungs-Animation, nur kurze Meldung (main.js)
    removed: [], // im Bau-Modus entfernte Deko (IDs aus layout.js)
    scrapped: {}, // Etage -> Nummern verschrotteter (leerer) Regale; bleibt auch beim Schichtende
    belts: [], // Förderbänder { id, from, to, cells, cost } (belts.js)
    nextBelt: 0,
    cardSet: CARD_SET, // welches Kartenset die Karten-IDs meinen
    booster: {}, // Etage -> gewählte Booster-Sorte { col, grade } (boosters.js)
    perm: newPerm(), // Erfahrung und Dauerhafte Upgrades (shift.js), bleiben beim Schichtende
    play: newPlay(), // MADNESS, Joker, Chef-Aufträge (play.js), beginnt mit jeder Schicht neu
    combos: {}, // gefundene Joker-Kombos (jokers.js COMBOS), bleiben für immer
    miles: {}, // erreichte Meilensteine (milestones.js): ID → Zeitpunkt, bleiben für immer
  };
}

/** Spielstand der ersten Demo (10 Regale, feste Stationen) übernehmen. */
function takeFromShelves(st, gone) {
  for (let i = st.shelves.length - 1; i >= 0 && gone > 0; i--) { // vorderste Reihen zuerst
    const take = Math.min(gone, st.shelves[i]);
    st.shelves[i] -= take; gone -= take;
  }
}

const toPile = (x) => (Array.isArray(x) ? (() => { const p = pile(); addCards(p, x); return p; })() : x || pile());

/** Alte Speicherstände anpassen: v1 (10 Regale), v2/v3 (große Halle, Karten als Listen), v4 (Kartenstapel). */
function migrate(data) {
  const fromSet = data.cardSet || 'erw'; // Stände ohne Angabe stammen aus dem eigenen Set
  let st;
  if (data.v === 4) st = Object.assign(newState(), data);
  else if (data.v === 3 || data.v === 2) {
    st = Object.assign(newState(), data, { v: 4 });
    if (data.v === 2) {
      // Halle mit 70 Regalen: Freifläche lag 10 m weiter hinten, Regale neu befüllen
      for (const s of st.stations) s.z += 10;
      const old = Array.isArray(data.shelves) ? data.shelves : [];
      st.shelves = fullShelves(0);
      takeFromShelves(st, Math.max(0, old.length * 1000 - old.reduce((a, b) => a + b, 0)));
    }
  } else {
    st = newState();
    st.money = data.money || 0;
    st.levels = data.levels || {};
    st.stats = data.stats || st.stats;
    st.seenIntro = !!data.seenIntro;
    st.hands = data.hands || st.hands;
    const oldShelves = Array.isArray(data.shelves) ? data.shelves : [];
    takeFromShelves(st, Math.max(0, 10000 - oldShelves.reduce((a, b) => a + b, 0)));
    // Die erste Demo hatte feste Stationen: an den alten Plätzen aufstellen (leere fallen unten wieder weg)
    const table = newStation(1, 'table', -12, 10, 0);
    const grading = newStation(2, 'grading', 6, 16, 0);
    st.stations = [table, grading];
    st.nextId = 3;
    table.queue = data.tableQueue || 0;
    table.tray = data.tray || [];
    grading.queue = data.gradeQueue || [];
    grading.graded = data.graded || { n: 0, value: 0 };
  }
  // Karten als Stapel { n, v }; Packs, die am Tisch aufgerissen wurden, zurück auf den Tisch
  const h = st.hands || {};
  st.pocket = toPile(st.pocket);
  if (h.kind === 'raw') addCards(st.pocket, h.cards || []);
  if (h.kind !== 'packs' && h.kind !== 'graded') st.hands = { kind: null, n: 0, value: 0 };
  delete st.hands.cards;
  // Aussehen der gegriffenen Packs (main.js addLook): nur gültige [Material, Anzahl]-Paare behalten
  if (st.hands.look && !(Array.isArray(st.hands.look) && st.hands.look.every((e) => Array.isArray(e) && e.length === 2 && e[0] >= 0 && e[1] > 0))) delete st.hands.look;
  st.inProgress = (st.inProgress || []).map((e) => (typeof e === 'number' ? { t: e, n: 1 } : e));
  for (const s of st.stations) {
    if (s.type === 'table') {
      s.tray = toPile(s.tray);
      s.queue += (s.inProgress || []).length;
      delete s.inProgress;
    } else if (s.type === 'grading') s.queue = toPile(s.queue);
  }
  // Wer schon gegradet hat, behält den Grading-Tisch
  const L = st.levels;
  if (!L.gradingtisch && (L.lupe || L.lichtbox || L.grader || st.stations.some((s) => s.type === 'grading' && (s.queue.n || s.graded.n)))) L.gradingtisch = 1;
  // Stationen gibt es nicht mehr von Anfang an: leere Start-Stationen ohne Helfer/Upgrade wieder weg
  st.stations = st.stations.filter((s) => (s.type === 'collector' || s.type === 'merger' ? true : s.type === 'table'
    ? L.oeffner || L.roboter || L.m_table || s.queue || s.tray.n
    : L.gradingtisch || L.m_grading || s.queue.n || s.graded.n));
  st.removed = st.removed || [];
  st.scrapped = st.scrapped && typeof st.scrapped === 'object' ? st.scrapped : {};
  st.belts = st.belts || [];
  st.nextBelt = st.nextBelt || 0;
  // Schacht-Helfer gibt es nicht mehr (Karten laufen jetzt über Förderbänder): Geld für das Upgrade zurück
  if (L.werfer) {
    for (let i = 0; i < L.werfer; i++) st.money += Math.ceil(400 * Math.pow(2.5, i));
    delete L.werfer;
  }
  // Rohrpost wurde zu den Band-Ausbaustufen umgebaut: Geld zurück
  if (L.rohrpost) { st.money += 3000000; delete L.rohrpost; }
  // Offline-Ertrag gibt es nicht mehr (Marius): Stempeluhr, Nachtschicht und Doppelschicht voll erstatten
  for (const [id, base, factor] of [['stempeluhr', 2e5, 2.5], ['nachtschicht', 1e8, 1], ['doppelschicht', 1e10, 3]]) {
    for (let i = 0; i < (L[id] || 0); i++) st.money += Math.ceil(base * COST_SCALE * Math.pow(factor, i));
    delete L[id];
  }
  if (st.crew) delete st.crew.runner;
  // Regal-Roboter liefern jetzt an eine Sammelstation statt an Tische: Zuweisung neu
  st.storage.collector = st.storage.collector || 0;
  st.storage.merger = st.storage.merger || 0;
  if (st.crew && st.crew.robot && st.crew.robot.some((id) => st.stations.some((s) => s.id === id && s.type !== 'collector'))) st.crew.robot = [];
  // Etagen (ab Version mit fünf Etagen): alte Stände kennen nur das Erdgeschoss
  if (st.reached == null) st.reached = st.unlocked ? 1 : 0;
  delete st.unlocked;
  st.floor = st.floor | 0;
  st.floorShelves = st.floorShelves || {};
  if (!st.floorShelves[0] && (st.floor === 0 || !data.floorShelves)) st.floorShelves[0] = st.shelves;
  for (let f = 0; f <= st.reached; f++) {
    const want = shelfCount(f);
    const arr = st.floorShelves[f];
    if (!Array.isArray(arr) || arr.length !== want) st.floorShelves[f] = fullShelves(f);
  }
  // Wirtschaft 2 (2026-12-18): 1. und 2. Stock haben mehr Packs; der Fortschritt in Prozent bleibt gleich
  if (!st.econ2) {
    const old = { 1: 5e6, 2: 5e7 };
    for (const f of [1, 2]) {
      const arr = st.floorShelves[f];
      if (Array.isArray(arr) && FLOORS[f].packs !== old[f]) st.floorShelves[f] = arr.map((n) => Math.round((n * FLOORS[f].packs) / old[f]));
    }
    st.econ2 = 1;
  }
  // Spielerlebnis 2 (2026-12-22): obere Etagen haben mehr Packs; der Fortschritt in Prozent bleibt gleich
  if (!data.econ3) {
    const old = { 1: 2e7, 2: 2.5e8, 3: 1.3e9, 4: 1.1e10 };
    for (const f of [1, 2, 3, 4]) if (Array.isArray(st.floorShelves[f])) st.floorShelves[f] = st.floorShelves[f].map((n) => Math.round((n * FLOORS[f].packs) / old[f]));
    st.econ3 = 1;
  }
  ensureCollection(st);
  ensurePerm(st);
  ensurePlay(st);
  st.cardSet = fromSet;
  switchCardSet(st);
  return st;
}

/** Spielstand auf die Etage einstellen, deren Halle gerade geladen ist. */
function onFloor(st) {
  if (st.floor !== FLOOR) st.floor = FLOOR;
  if (FLOOR > st.reached) st.reached = FLOOR;
  if (!st.floorShelves[FLOOR] || st.floorShelves[FLOOR].length !== SHELF_COUNT) st.floorShelves[FLOOR] = fullShelves(FLOOR);
  st.shelves = st.floorShelves[FLOOR];
  return st;
}

/** Packs, die auf Etage f noch in den Regalen stehen. */
export function floorLeft(st, f) {
  const arr = st.floorShelves[f];
  return arr ? arr.reduce((a, b) => a + b, 0) : FLOORS[f].packs;
}
/** Anteil geöffnet (bzw. aus den Regalen genommen) auf Etage f, 0..1. */
export const floorDone = (st, f) => 1 - floorLeft(st, f) / FLOORS[f].packs;
/** Packs auf allen Etagen zusammen. */
export const storeLeft = (st) => FLOORS.reduce((a, _, f) => a + floorLeft(st, f), 0);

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

export const serialize = (st) => JSON.stringify({ ...st, shelves: undefined, t: Date.now() });

export function save(st) {
  try {
    localStorage.setItem(SAVE_KEY, serialize(st));
  } catch (e) { /* privater Modus o. ä. */ }
}

/**
 * Sicherheit: Ein Spielstand ist fremde Eingabe. Der Etagenwechsel-Spielstand kommt über window.name, das jede
 * vorher besuchte Webseite setzen kann. Hier wird alles entfernt, was kein reines JSON-Datum ist: Schlüssel wie
 * __proto__ und constructor, Zeichen, mit denen sich HTML einschleusen ließe (< > " ' ` &), viel zu lange Texte
 * und zu tiefe Verschachtelung. Echte Spielstände enthalten nur Zahlen, Wahrheitswerte und kurze IDs.
 */
const BAD_KEY = new Set(['__proto__', 'constructor', 'prototype']);
function clean(v, depth = 0) {
  if (v == null || typeof v === 'boolean') return v;
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v === 'string') return v.length > 200 ? v.slice(0, 200).replace(/[<>"'`&]/g, '') : v.replace(/[<>"'`&]/g, '');
  if (typeof v !== 'object' || depth > 12) return null;
  if (Array.isArray(v)) return v.map((x) => clean(x, depth + 1));
  const out = {};
  for (const k of Object.keys(v)) {
    if (BAD_KEY.has(k) || /[<>"'`&]/.test(k)) continue;
    out[k] = clean(v[k], depth + 1);
  }
  return out;
}

export function load() {
  try {
    const hand = takeHandoff(); // Etagenwechsel ohne localStorage
    const raw = hand ? null : localStorage.getItem(SAVE_KEY);
    const data = clean(hand || (raw && JSON.parse(raw)));
    if (!data) return null;
    if (!data.shelves) data.shelves = (data.floorShelves || {})[data.floor | 0] || fullShelves(0);
    return onFloor(migrate(data));
  } catch (e) {
    return null;
  }
}

/** Neuer Spielstand, passend zur geladenen Halle. */
export const freshState = () => onFloor(newState());

export function wipe() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* egal */ }
}

const moneyFmt = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const intFmt = new Intl.NumberFormat('de-DE');
const BIG = [[1e21, 'Trd.'], [1e18, 'Trio.'], [1e15, 'Brd.'], [1e12, 'Bio.'], [1e9, 'Mrd.']];
const bigFmt = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Geld: bis unter 1 Mrd. ganz ausgeschrieben, darüber kurz (12,34 Mrd. $ … Trd.), ab 1.000 Trd. in Zehnerpotenzen. */
export const fmtMoney = (v) => {
  const a = Math.abs(v);
  if (a >= 1e24) return `${v.toExponential(2).replace('.', ',').replace('e+', ' · 10^')} $`;
  for (const [n, u] of BIG) if (a >= n) return `${bigFmt.format(v / n)} ${u} $`;
  return `${moneyFmt.format(v)} $`;
};
export const fmtInt = (v) => intFmt.format(Math.floor(v));
