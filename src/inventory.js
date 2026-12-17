// Inventar (Sammlung in der Kartentasche) und Sammelalbum als eigener Inhalt.
//
// • Inventar: Karten, die du selbst geöffnet hast, nach Karte und Variante gezählt ({ n, v } je Schlüssel).
//   Die Kartentasche st.pocket bleibt der Gesamtstapel; alles, was nicht im Inventar steht,
//   ist „Bulk“ ohne Einzelnachweis (z. B. Karten, die du von einer Tisch-Ablage aufnimmst).
// • Album: Karten landen nicht mehr automatisch darin. Du legst sie einzeln aus dem Inventar ein.
//   Jede eingelegte Karte erhöht dauerhaft den Schacht-Erlös (Album-Bonus); dafür wird sie nicht verkauft.
// • Beim Einwerfen in den Schacht oder Abgeben am Grading-Tisch wird alles verkauft. Mit dem Upgrade
//   „Unikate zurückhalten“ lässt sich einschalten, dass die Tasche je eine Kopie jeder Karte zurückhält, die im Album noch fehlt.
import { CARDS } from './cards.js';

/** Zurückhalten fürs Album gibt es erst mit dem Upgrade „Unikate zurückhalten“. */
export const hasMappe = (st) => !!(st.levels && st.levels.sammelmappe);

/** Album-Platz einer Karte: Karten-ID, Special Art mit „s“ davor. */
export const albumKey = (c) => (c.r === 'S' ? `s${c.id}` : String(c.id));
/** Inventar-Schlüssel: Album-Platz, Foil mit „f“ dahinter. */
export const invKey = (c) => albumKey(c) + (c.foil && c.r !== 'S' ? 'f' : '');

/** Schlüssel zurück in Karte: { id, r, foil, slot } */
export function parseKey(key) {
  const special = key[0] === 's';
  const foil = key.endsWith('f');
  const id = parseInt(key.slice(special ? 1 : 0), 10);
  return { id, r: special ? 'S' : CARDS[id].r, foil, slot: special ? `s${id}` : String(id) };
}

// Album-Bonus je eingelegter Karte (Anteil am Schacht-Erlös). Foil zählt doppelt.
// Gesamtbonus je Seltenheit wie beim alten 110-Karten-Set (komplett ≈ +135 %), verteilt auf die vielen Deck-Karten.
const OLD_TOTAL = { C: 0.002 * 43, U: 0.005 * 36, R: 0.01 * 23, M: 0.03 * 8, S: 0.02 * 31 };
const COUNT = { C: 0, U: 0, R: 0, M: 0, S: 0 };
for (const c of CARDS) { COUNT[c.r]++; if (c.r === 'R' || c.r === 'M') COUNT.S++; }
export const ALBUM_BONUS = {};
for (const r of Object.keys(OLD_TOTAL)) ALBUM_BONUS[r] = OLD_TOTAL[r] / Math.max(1, COUNT[r]);

export function ensureCollection(st) {
  if (!st.inv || typeof st.inv !== 'object') st.inv = {};
  if (!st.binder || typeof st.binder !== 'object') st.binder = {};
  if (st.keepNew === undefined) st.keepNew = true;
  return st;
}

// Set-Bonus („Dieses Set ×3“ aus docs/design.md): Liegt jede Karte des aktiven Sets im Album
// (normale Plätze, Foil oder nicht; Special Arts zählen nicht dazu), verdreifacht sich der Schacht-Erlös.
// Nur das aktive Set zählt, denn nur seine Karten kommen aus den Packs. Ein komplettes Album bleibt beim Set
// gespeichert (st.sets) und wirkt wieder, sobald man zu diesem Set zurückwechselt.
export const SET_BONUS = 3;

/** Wie weit ist das aktive Set? { have, total, done } */
export function setProgress(st) {
  const b = st.binder || {};
  let have = 0;
  for (const c of CARDS) if (b[c.id]) have++;
  return { have, total: CARDS.length, done: CARDS.length > 0 && have >= CARDS.length };
}

/** Faktor des Set-Bonus (1 = Set noch nicht komplett). */
export const setMult = (st) => (setProgress(st).done ? SET_BONUS : 1);

/** Album-Bonus als Faktor (1 = kein Bonus), Set-Bonus eingerechnet. */
export function albumMult(st) {
  let b = 0;
  for (const [slot, e] of Object.entries(st.binder || {})) {
    const r = slot[0] === 's' ? 'S' : CARDS[+slot] && CARDS[+slot].r;
    if (r) b += ALBUM_BONUS[r] * (e.foil ? 2 : 1);
  }
  // Meilenstein-Upgrade „Sammlerstolz“: +50 % Album-Bonus je Stufe (gleiche Formel wie albumBoost in upgrades.js)
  return (1 + b * (1 + 0.5 * ((st.levels && st.levels.sammlerstolz) || 0))) * setMult(st);
}

/** Bonus, den eine Karte im Album bringen würde (als Anteil). */
export const bonusOf = (r, foil) => ALBUM_BONUS[r] * (foil && r !== 'S' ? 2 : 1);

/** Geöffnete Karten ins Inventar (und in die Tasche) legen. */
export function addToInventory(st, cards) {
  for (const c of cards) {
    const k = invKey(c);
    const e = st.inv[k] || (st.inv[k] = { n: 0, v: 0 });
    e.n++; e.v += c.v;
    st.pocket.n++; st.pocket.v += c.v;
  }
}

/** Braucht das Album diese Karte noch? (leerer Platz, oder Foil statt normaler Karte) */
export function albumWants(st, key) {
  const p = parseKey(key);
  const placed = st.binder[p.slot];
  return !placed || (p.foil && !placed.foil);
}

/** Inventar-Einträge, nach Stückpreis absteigend sortiert. */
export function inventoryList(st) {
  return Object.entries(st.inv)
    .filter(([, e]) => e.n > 0)
    .map(([key, e]) => ({ key, ...parseKey(key), n: e.n, v: e.v, price: e.v / e.n }))
    .sort((a, b) => b.price - a.price || a.id - b.id);
}

/** Karten ohne Einzelnachweis in der Tasche. */
export function bulkOf(st) {
  let n = 0, v = 0;
  for (const e of Object.values(st.inv)) { n += e.n; v += e.v; }
  return { n: Math.max(0, st.pocket.n - n), v: Math.max(0, st.pocket.v - v) };
}

/** Eine Karte aus dem Inventar ins Album legen. Liegt dort eine normale Karte und du legst die Foil ein,
 *  wandert die normale zurück ins Inventar. Rückgabe: true bei Erfolg. */
export function placeInAlbum(st, key) {
  const e = st.inv[key];
  if (!e || e.n <= 0 || !albumWants(st, key)) return false;
  const p = parseKey(key);
  const price = e.v / e.n;
  e.n--; e.v -= price;
  if (e.n <= 0) delete st.inv[key];
  st.pocket.n = Math.max(0, st.pocket.n - 1);
  st.pocket.v = Math.max(0, st.pocket.v - price);
  const old = st.binder[p.slot];
  if (old) { // normale Karte gegen Foil getauscht: zurück ins Inventar
    const back = st.inv[p.slot] || (st.inv[p.slot] = { n: 0, v: 0 });
    back.n++; back.v += old.v;
    st.pocket.n++; st.pocket.v += old.v;
  }
  st.binder[p.slot] = { foil: p.foil, v: price, t: Date.now() };
  return true;
}

/** Was in der Tasche zurückgehalten wird: je eine Kopie jeder Karte, die das Album noch braucht. */
function heldKeys(st) {
  if (!st.keepNew || !hasMappe(st)) return [];
  const held = [];
  const slots = new Set();
  // Foils zuerst, damit eine Foil-Kopie den Platz belegt
  const keys = Object.keys(st.inv).filter((k) => st.inv[k].n > 0).sort((a, b) => (b.endsWith('f') ? 1 : 0) - (a.endsWith('f') ? 1 : 0));
  for (const k of keys) {
    if (!albumWants(st, k)) continue;
    const p = parseKey(k);
    if (slots.has(p.slot)) continue;
    slots.add(p.slot);
    held.push(k);
  }
  return held;
}

/** Wie viele Karten würden beim Einwerfen/Abgeben gehen? */
export function releasable(st) {
  const held = heldKeys(st);
  let n = 0, v = 0;
  for (const k of held) { const e = st.inv[k]; n++; v += e.v / e.n; }
  return { n: Math.max(0, st.pocket.n - n), v: Math.max(0, st.pocket.v - v), held: held.length };
}

/** Tasche leeren (Schacht oder Grading-Tisch). Zurückgehaltene Karten bleiben im Inventar.
 *  Rückgabe: abgegebener Stapel { n, v }. */
export function releasePocket(st) {
  const held = heldKeys(st);
  const inv = {};
  let n = 0, v = 0;
  for (const k of held) { const e = st.inv[k]; const price = e.v / e.n; inv[k] = { n: 1, v: price }; n++; v += price; }
  const out = { n: Math.max(0, st.pocket.n - n), v: Math.max(0, st.pocket.v - v) };
  st.inv = inv;
  st.pocket = { n, v };
  return out;
}

/** Karten aus NPC-Packs, die das Album noch braucht und die nicht schon im Inventar liegen,
 *  legen die Helfer für dich beiseite. Rückgabe: Karten, die normal auf die Ablage gehen. */
export function divertForAlbum(st, cards) {
  if (!st.keepNew || !hasMappe(st)) { const all = cards.slice(); all.diverted = []; return all; }
  const rest = [];
  const taken = [];
  for (const c of cards) {
    const k = invKey(c);
    if (albumWants(st, k) && !(st.inv[k] && st.inv[k].n) && !taken.some((t) => invKey(t) === k)) taken.push(c);
    else rest.push(c);
  }
  if (taken.length) addToInventory(st, taken);
  rest.diverted = taken;
  return rest;
}
