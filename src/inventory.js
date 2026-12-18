// Inventar (Sammlung in der Kartentasche) und Sammelalbum als eigener Inhalt.
//
// • Inventar: Karten, die du selbst geöffnet hast, nach Karte und Variante gezählt ({ n, v } je Schlüssel).
//   Die Kartentasche st.pocket bleibt der Gesamtstapel; alles, was nicht im Inventar steht,
//   ist „Bulk“ ohne Einzelnachweis (z. B. Karten, die du von einer Tisch-Ablage aufnimmst).
// • Album: Karten landen nicht mehr automatisch darin. Du legst sie einzeln aus dem Inventar ein.
//   Jede eingelegte Karte erhöht dauerhaft den Schacht-Erlös (Album-Bonus); dafür wird sie nicht verkauft.
// • Beim Einwerfen in den Schacht oder Abgeben am Grading-Tisch wird alles verkauft. Mit dem Upgrade
//   „Unikate zurückhalten“ lässt sich einschalten, dass die Tasche je eine Kopie jeder Karte zurückhält, die im Album noch fehlt.
import { CARDS, MSETS } from './cards.js';
import { bonusCounts } from './mode.js';

/** Zurückhalten fürs Album gibt es erst mit dem Upgrade „Unikate zurückhalten“. */
export const hasMappe = (st) => !!(st.levels && st.levels.sammelmappe);

/** Album-Platz einer Karte: Karten-ID, Special Art mit „s“ davor, weitere Sonderdrucke zusätzlich mit „.k“ dahinter. */
export const albumKey = (c) => (c.r === 'S' ? `s${c.id}${c.k ? `.${c.k}` : ''}` : String(c.id));
/** Inventar-Schlüssel: Album-Platz, Foil mit „f“ dahinter. */
export const invKey = (c) => albumKey(c) + (c.foil && c.r !== 'S' ? 'f' : '');

/** Schlüssel zurück in Karte: { id, r, foil, slot, k } (k ≥ 1 = weiterer Sonderdruck ohne Album-Bonus) */
export function parseKey(key) {
  const special = key[0] === 's';
  const foil = key.endsWith('f');
  const id = parseInt(key.slice(special ? 1 : 0), 10);
  const dot = special ? key.indexOf('.') : -1;
  const k = dot > 0 ? parseInt(key.slice(dot + 1), 10) || 0 : 0;
  return { id, r: special ? 'S' : CARDS[id].r, foil, k, slot: special ? `s${id}${k ? `.${k}` : ''}` : String(id) };
}
/** Weiterer Sonderdruck (nur zum Sammeln, kein Bonus)? */
export const isExtraSlot = (slot) => slot[0] === 's' && slot.includes('.');

// Album-Bonus je eingelegter Karte (Anteil am Schacht-Erlös). Foil zählt doppelt.
// Jedes Magic-Set bringt komplett gleich viel, egal wie groß es ist: Der Bonus eines Sets je Seltenheit
// wird auf dessen Karten verteilt (normale Plätze komplett +10 %, alle Special Arts zusammen +3 %).
const SET_TOTAL = { C: 0.01, U: 0.015, R: 0.015, M: 0.01, S: 0.015 };
const COUNT = MSETS.map(() => ({ C: 0, U: 0, R: 0, M: 0, S: 0 }));
for (const c of CARDS) { COUNT[c.set][c.r]++; if (c.r === 'R' || c.r === 'M') COUNT[c.set].S++; }
/** Bonus einer Karte im Album (als Anteil), r = 'S' für die Special Art. */
export function bonusOf(id, r, foil = false) {
  const c = CARDS[id];
  if (!c) return 0;
  const n = COUNT[c.set][r];
  // Sets ohne Mythics o. Ä.: der Anteil dieser Seltenheit geht nicht verloren, er fehlt nur
  return (n ? SET_TOTAL[r] / n : 0) * (foil && r !== 'S' ? 2 : 1);
}

export function ensureCollection(st) {
  if (!st.inv || typeof st.inv !== 'object') st.inv = {};
  if (!st.binder || typeof st.binder !== 'object') st.binder = {};
  if (st.keepNew === undefined) st.keepNew = true;
  return st;
}

// Set-Bonus: Liegt jede Karte eines Magic-Sets im Album (normale Plätze, Foil oder nicht; Special Arts zählen
// nicht dazu), steigt der Schacht-Erlös um SET_STEP (+20 % je komplettem Set, zusammengezählt).
// Dazu kommen Meilensteine und Erfolge für viele verschiedene Karten und komplette Sets.
export const SET_STEP = 0.04;

/** Fortschritt eines Sets im Album: { have, total, done, specials, specialTotal, extras, extraTotal } */
export function setAlbumProgress(st, si) {
  const b = st.binder || {};
  let have = 0, specials = 0, specialTotal = 0, extras = 0, extraTotal = 0;
  const ids = MSETS[si] ? MSETS[si].cards : [];
  for (const id of ids) {
    if (b[id]) have++;
    const sp = CARDS[id].sp;
    if (sp[0]) { specialTotal++; if (b[`s${id}`]) specials++; }
    for (let k = 1; k < sp.length; k++) { extraTotal++; if (b[`s${id}.${k}`]) extras++; }
  }
  return { have, total: ids.length, done: ids.length > 0 && have >= ids.length, specials, specialTotal, extras, extraTotal };
}

/** Wie weit ist das ganze Album? { have (Karten), total, sets (komplette Sets), setTotal, done (alles komplett) } */
export function setProgress(st) {
  const b = st.binder || {};
  const per = MSETS.map(() => 0);
  let have = 0;
  for (const k of Object.keys(b)) {
    if (k[0] === 's') continue;
    const c = CARDS[+k];
    if (c) { have++; per[c.set]++; }
  }
  // Deckbau-Modus: komplette Sets noch nicht erreichter Etagen zählen (noch) nicht
  const sets = MSETS.filter((s) => s.cards.length && per[s.i] >= s.cards.length && bonusCounts(st, s.floor)).length;
  return { have, total: CARDS.length, sets, setTotal: MSETS.length, done: sets === MSETS.length };
}

/** Faktor des Set-Bonus (1 = noch kein Set komplett). */
export const setMult = (st) => 1 + SET_STEP * setProgress(st).sets;
/** Für ältere Anzeigen: Faktor bei allen Sets komplett. */
export const SET_BONUS = 1 + SET_STEP * MSETS.length;

/** Album-Bonus als Faktor (1 = kein Bonus), Set-Bonus eingerechnet. */
export function albumMult(st) {
  let b = 0;
  for (const [slot, e] of Object.entries(st.binder || {})) {
    const special = slot[0] === 's';
    if (special && slot.includes('.')) continue; // weitere Sonderdrucke: nur Sammlung, kein Bonus
    const id = +(special ? slot.slice(1) : slot);
    if (CARDS[id] && bonusCounts(st, MSETS[CARDS[id].set].floor)) b += bonusOf(id, special ? 'S' : CARDS[id].r, e && e.foil);
  }
  // Meilenstein-Upgrade „Sammlerstolz“: +50 % Album-Bonus je Stufe (gleiche Formel wie albumBoost in upgrades.js)
  return (1 + b * (1 + 0.1 * ((st.levels && st.levels.sammlerstolz) || 0))) * setMult(st);
}

/** Geöffnete Karten ins Inventar (und in die Tasche) legen. */
export function addToInventory(st, cards) {
  for (const c of cards) {
    const k = invKey(c);
    let e = st.inv[k];
    const fresh = !e || e.n <= 0;
    if (!e) e = st.inv[k] = { n: 0, v: 0 };
    e.n++; e.v += c.v;
    if (fresh) heldAdd(st, k);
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
  invVer++;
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

/** Hat das Album irgendeine Fassung dieser Karte (normal, Foil, Special Art, Sonderdruck)? */
function hasAnyPrint(st, id) {
  const b = st.binder;
  if (b[id] || b[`s${id}`]) return true;
  const sp = CARDS[id] && CARDS[id].sp;
  if (sp) for (let k = 1; k < sp.length; k++) if (b[`s${id}.${k}`]) return true;
  return false;
}
/**
 * Was „Alle passenden einlegen“ bzw. „Alle Special Arts einlegen“ einlegen würde (Inventar-Schlüssel, Foils zuerst).
 * • onlySpecial: alle Special Arts und Sonderdrucke, die einen freien Platz füllen.
 * • sonst: normale Karten und Foils wie bisher; eine Special Art / ein Sonderdruck nur dann, wenn die Karte noch
 *   in gar keiner Fassung im Album liegt und keine normale Kopie im Inventar ist (Marius 18.12.).
 */
export function placeAllKeys(st, onlySpecial = false) {
  const keys = Object.keys(st.inv).filter((k) => st.inv[k].n > 0).sort((a, b) => (b.endsWith('f') ? 1 : 0) - (a.endsWith('f') ? 1 : 0));
  if (onlySpecial) return keys.filter((k) => k[0] === 's' && albumWants(st, k));
  const out = keys.filter((k) => k[0] !== 's' && albumWants(st, k));
  const covered = new Set(out.map((k) => parseInt(k, 10)));
  for (const k of keys) {
    if (k[0] !== 's') continue;
    const id = parseInt(k.slice(1), 10);
    if (covered.has(id) || hasAnyPrint(st, id)) continue;
    covered.add(id);
    out.push(k);
  }
  return out;
}

/** Alle Inventarkarten einlegen, die placeAllKeys auswählt. Rückgabe: { n: eingelegte Karten, last: Schlüssel der letzten }. */
export function placeAllInAlbum(st, onlySpecial = false) {
  let n = 0, last = null;
  for (const k of placeAllKeys(st, onlySpecial)) if (placeInAlbum(st, k)) { n++; last = k; }
  return { n, last };
}

/** Was in der Tasche zurückgehalten wird: je eine Kopie jeder Karte, die das Album noch braucht.
 *  Zwischengespeichert: Das Inventar hat im Spätspiel Tausende Einträge, und HUD, Hinweise und Helfer fragen
 *  mehrmals pro Sekunde nach. Neu gerechnet wird nur, wenn sich Inventar-Schlüssel oder Album ändern. */
let invVer = 0;
/** Nach Änderungen an st.inv oder st.binder von außen aufrufen (die Funktionen hier tun das selbst). */
export const touchInv = () => { invVer++; };
let heldCache = null;
const slotOf = (k) => (k.endsWith('f') ? k.slice(0, -1) : k);
/** wie albumWants(), nur ohne parseKey (spart bei Tausenden Einträgen ein Objekt je Schlüssel) */
function wants(b, k) {
  const placed = b[slotOf(k)];
  return !placed || (k.endsWith('f') && !placed.foil);
}
const cacheFits = (st) => {
  const c = heldCache;
  return c && c.ver === invVer && c.st === st && c.inv === st.inv && c.binder === st.binder;
};
function heldKeys(st) {
  if (!st.keepNew || !hasMappe(st)) return [];
  const nBinder = Object.keys(st.binder).length; // fängt auch Änderungen von außen (Cheats) ab
  if (cacheFits(st) && heldCache.nBinder === nBinder) {
    if (!heldCache.held) heldCache.held = [...heldCache.map.values()];
    return heldCache.held;
  }
  // Je Album-Platz eine Kopie; eine Foil-Kopie hat Vorrang (sie füllt den Platz besser)
  const map = new Map();
  const b = st.binder;
  for (const k of Object.keys(st.inv)) {
    if (!(st.inv[k].n > 0) || !wants(b, k)) continue;
    const slot = slotOf(k), had = map.get(slot);
    if (!had || (k.endsWith('f') && !had.endsWith('f'))) map.set(slot, k);
  }
  heldCache = { ver: invVer, st, inv: st.inv, binder: st.binder, nBinder, map, held: [...map.values()] };
  return heldCache.held;
}
/** Neuer Inventar-Schlüssel: Zwischenspeicher nachführen statt alles neu zu rechnen. */
function heldAdd(st, k) {
  if (!cacheFits(st)) { invVer++; return; }
  const c = heldCache;
  if (!wants(st.binder, k)) return;
  const slot = slotOf(k), had = c.map.get(slot);
  if (!had || (k.endsWith('f') && !had.endsWith('f'))) { c.map.set(slot, k); c.held = null; }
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
  invVer++;
  return out;
}

/** Karten aus NPC-Packs, die das Album noch braucht und die nicht schon im Inventar liegen,
 *  legen die Helfer für dich beiseite. Rückgabe: Karten, die normal auf die Ablage gehen. */
export function divertForAlbum(st, cards) {
  if (!st.keepNew || !hasMappe(st)) { const all = cards.slice(); all.diverted = []; return all; }
  const rest = [];
  const taken = [];
  const seen = new Set();
  for (const c of cards) {
    const k = invKey(c);
    if (!seen.has(k) && !(st.inv[k] && st.inv[k].n) && albumWants(st, k)) { taken.push(c); seen.add(k); }
    else rest.push(c);
  }
  if (taken.length) addToInventory(st, taken);
  rest.diverted = taken;
  return rest;
}
