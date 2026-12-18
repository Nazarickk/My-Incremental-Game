// Commander-Deckbau aus dem Sammelalbum (Marius 18.12.; Idee aus dem Deck-Editor des MTG-Playtesters).
//
// Regeln (Commander / EDH):
// • genau ein Commander: eine Karte, die Commander sein darf (legendäre Kreatur o. Ä., Daten aus MTGJSON)
// • 100 Karten zusammen, Commander mitgezählt
// • jede Karte nur einmal, Standardländer (Plains, Island …) beliebig oft
// • jede Karte in der Farbidentität des Commanders, in Commander gebannte Karten sind nicht erlaubt
// Zur Auswahl stehen nur Karten, die im Album liegen (normaler Platz oder Special Art). Sie bleiben im Album,
// ein Deck ist nur eine Liste. Standardländer kommen in keinem Booster vor und sind deshalb unbegrenzt da.
//
// Spielstand: st.decks = [{ name, cmd: Karten-ID | null, cards: [IDs], basics: { W, U, B, R, G, C } }],
// st.deckSel = Index des offenen Decks. Decks bleiben beim Schichtende (wie das Album).
// d.art = { Karten-ID: Album-Platz } merkt sich das gewählte Design (normal, Foil, Special Art, Sonderdruck).
//
// Export mit Designs (Archidekt / Moxfield): „1x Name (set) 123 *F*“, Commander mit „[Commander]“.
// Der MTG-Playtester entfernt diese Zusätze beim Import, dieselbe Datei funktioniert also auch dort.
import { CARDS, MSETS } from './cards.js';
import { PRINT_KIND, MLANDS, landByKey } from './mtgsets.js';

export const DECK_SIZE = 100;
export const MAX_DECKS = 20;
/** Standardländer: Farbbuchstabe → Name. C = Wastes (farblos, passt zu jedem Commander). */
export const BASICS = [['W', 'Plains'], ['U', 'Island'], ['B', 'Swamp'], ['R', 'Mountain'], ['G', 'Forest'], ['C', 'Wastes']];
const LET = { licht: 'W', flut: 'U', schatten: 'B', glut: 'R', hain: 'G' };
/** Farbidentität einer Karte als Buchstaben-Set (W U B R G). */
export const idOf = (c) => new Set((c.ci || c.cols || []).map((k) => LET[k]).filter(Boolean));

/** Liegt die Karte im Album (normal oder als Special Art)? */
export const inAlbum = (st, id) => !!(st.binder && (st.binder[id] || st.binder[`s${id}`]));

/** Alle Karten-IDs, die im Album liegen (jede einmal). */
export function albumIds(st) {
  const out = new Set();
  for (const k of Object.keys(st.binder || {})) {
    const id = parseInt(k[0] === 's' ? k.slice(1) : k, 10);
    if (CARDS[id]) out.add(id);
  }
  return [...out];
}

export function newDeck(name = 'Neues Deck') {
  return { name, cmd: null, cards: [], basics: { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 }, art: {}, bart: {}, snow: false };
}

// ---------- Standardländer: Designs ----------
// d.bart = { W: „set:nummer“ | '' } gewähltes Design je Landtyp ('' = ohne bestimmten Druck), d.snow = Snow-Covered.
/** Freigeschaltete Land-Designs eines Typs (gezogen im Land-Platz), ohne Snow-Drucke (die regelt der Schalter). */
export const landDesigns = (st, type) => MLANDS.filter((l) => l.type === type && !l.snow && st.lands && st.lands[l.key]);
/** Ein Snow-Druck des Typs für den Export: gleiches Set wie das gewählte Design, sonst irgendeiner. */
export function snowPrint(type, prefer) {
  const all = MLANDS.filter((l) => l.type === type && l.snow);
  return all.find((l) => prefer && l.set === prefer.set) || all[0] || null;
}
/** Name eines Standardlands im Deck („Snow-Covered Forest“ mit Snow-Schalter). */
export const basicName = (d, k, name) => (d.snow ? `Snow-Covered ${name}` : name);
/** Gewählter Druck eines Landtyps im Deck (oder null). */
export const basicDesign = (d, k) => (d.bart && d.bart[k] ? landByKey(d.bart[k]) || null : null);

/**
 * Designs einer Karte, die im Album liegen: [{ slot, label, foil, special, k }].
 * slot: Album-Platz ('123' normal, 's123' Special Art, 's123.2' weiterer Sonderdruck).
 */
export function printOptions(st, id) {
  const b = st.binder || {};
  const c = CARDS[id];
  const out = [];
  if (!c) return out;
  if (b[id]) out.push({ slot: String(id), label: b[id].foil ? 'Foil' : 'Normal', foil: !!b[id].foil, special: false, k: 0 });
  c.sp.forEach((p, k) => {
    const slot = `s${id}${k ? `.${k}` : ''}`;
    if (p && b[slot]) out.push({ slot, label: k ? PRINT_KIND[p.kind] || 'Sonderdruck' : 'Special Art', foil: false, special: true, k });
  });
  return out;
}

/** Gewähltes Design einer Deck-Karte (fällt auf das erste vorhandene zurück, wenn das gewählte nicht mehr im Album liegt). */
export function artOf(st, d, id) {
  const opts = printOptions(st, id);
  const want = d.art && d.art[id];
  return opts.find((o) => o.slot === want) || opts[0] || { slot: String(id), label: 'Normal', foil: false, special: false, k: 0 };
}

/** Druck einer Karte als Archidekt-Zusatz „(set) 123 *F*“. Ohne bekannte Sammlernummer: der normale Druck. */
export function printSuffix(c, o) {
  const set = MSETS[c.set].code.toLowerCase();
  const p = o && o.special ? c.sp[o.k] : null;
  const num = p && p.num ? p.num : c.num;
  if (!num) return ` (${set})`;
  return ` (${set}) ${num}${o && o.foil ? ' *F*' : ''}`;
}

/** st.decks anlegen bzw. alte oder kaputte Einträge reparieren. */
export function ensureDecks(st) {
  if (!Array.isArray(st.decks)) st.decks = [];
  st.decks = st.decks.filter((d) => d && typeof d === 'object').slice(0, MAX_DECKS);
  for (const d of st.decks) {
    d.name = String(d.name || 'Deck').slice(0, 40);
    if (!CARDS[d.cmd]) d.cmd = null;
    d.cards = [...new Set((Array.isArray(d.cards) ? d.cards : []).filter((id) => CARDS[id] && id !== d.cmd))];
    const b = d.basics && typeof d.basics === 'object' ? d.basics : {};
    d.basics = {};
    for (const [k] of BASICS) d.basics[k] = Math.max(0, Math.min(DECK_SIZE, b[k] | 0));
    if (!d.art || typeof d.art !== 'object' || Array.isArray(d.art)) d.art = {};
    const ba = d.bart && typeof d.bart === 'object' && !Array.isArray(d.bart) ? d.bart : {};
    d.bart = {};
    for (const [k] of BASICS) if (typeof ba[k] === 'string' && landByKey(ba[k])) d.bart[k] = ba[k];
    d.snow = !!d.snow;
  }
  if (!st.decks.length) st.decks.push(newDeck('Mein erstes Deck'));
  st.deckSel = Math.max(0, Math.min(st.decks.length - 1, st.deckSel | 0));
  return st.decks;
}

export const basicCount = (d) => Object.values(d.basics).reduce((a, n) => a + n, 0);
/** Karten im Deck, Commander mitgezählt. */
export const deckCount = (d) => (d.cmd != null ? 1 : 0) + d.cards.length + basicCount(d);

/** Darf diese Karte Commander sein? Gibt einen Grund zurück, wenn nicht. */
export function cmdProblem(c) {
  if (!c) return 'Unbekannte Karte';
  if (c.ban) return 'In Commander gebannt';
  if (!c.cmd) return 'Kann kein Commander sein';
  return '';
}

/** Warum passt eine Karte nicht ins Deck (mit diesem Commander)? Leer = passt. */
export function cardProblem(st, d, id) {
  const c = CARDS[id];
  if (!c) return 'Unbekannte Karte';
  if (!inAlbum(st, id)) return 'Nicht im Album';
  if (c.ban) return 'In Commander gebannt';
  if (d.cmd != null && CARDS[d.cmd]) {
    const ci = idOf(CARDS[d.cmd]);
    for (const k of idOf(c)) if (!ci.has(k)) return 'Außerhalb der Farbidentität des Commanders';
  }
  return '';
}

/**
 * Prüft ein Deck. Rückgabe: { ok, count, problems: [Text], bad: Set(IDs mit Problem), badBasics: [Buchstaben] }
 */
export function checkDeck(st, d) {
  const problems = [];
  const bad = new Set();
  const count = deckCount(d);
  if (d.cmd == null) problems.push('Noch kein Commander gewählt.');
  else {
    const p = cmdProblem(CARDS[d.cmd]) || (inAlbum(st, d.cmd) ? '' : 'Nicht im Album');
    if (p) { problems.push(`Commander: ${p}.`); bad.add(d.cmd); }
  }
  const why = {};
  for (const id of d.cards) {
    const p = cardProblem(st, d, id);
    if (p) { bad.add(id); why[p] = (why[p] || 0) + 1; }
  }
  for (const [p, n] of Object.entries(why)) problems.push(`${n === 1 ? '1 Karte' : `${n} Karten`}: ${p}.`);
  const badBasics = [];
  if (d.cmd != null && CARDS[d.cmd]) {
    const ci = idOf(CARDS[d.cmd]);
    for (const [k, name] of BASICS) if (k !== 'C' && d.basics[k] > 0 && !ci.has(k)) { badBasics.push(k); problems.push(`${name}: außerhalb der Farbidentität.`); }
  }
  if (count !== DECK_SIZE) problems.push(count < DECK_SIZE ? `Es fehlen noch ${DECK_SIZE - count} Karten (${count} / ${DECK_SIZE}).` : `${count - DECK_SIZE} Karten zu viel (${count} / ${DECK_SIZE}).`);
  return { ok: !problems.length, count, problems, bad, badBasics };
}

/** Wie viele Karten einer Farbe brauchen Mana? Gewichte für das Auffüllen mit Standardländern. */
function colorWeights(d) {
  const w = { W: 0, U: 0, B: 0, R: 0, G: 0 };
  for (const id of d.cards) for (const k of CARDS[id].cols || []) if (LET[k]) w[LET[k]]++;
  if (d.cmd != null) for (const k of CARDS[d.cmd].cols || []) if (LET[k]) w[LET[k]] += 3;
  return w;
}

/** Füllt das Deck mit Standardländern in den Farben des Commanders auf 100 Karten auf. Rückgabe: wie viele dazukamen. */
export function fillBasics(d) {
  const need = DECK_SIZE - deckCount(d);
  if (need <= 0 || d.cmd == null) return 0;
  const ci = [...idOf(CARDS[d.cmd])];
  if (!ci.length) { d.basics.C += need; return need; }
  const w = colorWeights(d);
  const tot = ci.reduce((a, k) => a + (w[k] || 0), 0);
  // Verteilung nach Farbanteil (ohne Daten gleichmäßig), Reste nach größtem Bruchteil
  const share = ci.map((k) => ({ k, x: need * (tot ? (w[k] || 0) / tot : 1 / ci.length) }));
  let left = need;
  for (const s of share) { s.n = Math.floor(s.x); left -= s.n; }
  share.sort((a, b) => (b.x - b.n) - (a.x - a.n));
  for (let i = 0; left > 0; i = (i + 1) % share.length, left--) share[i].n++;
  for (const s of share) d.basics[s.k] += s.n;
  return need;
}

/** Commander setzen. Die Karte verlässt dabei die 99, der alte Commander wandert in die 99. */
export function setCommander(d, id) {
  if (d.cmd === id) return;
  if (d.cmd != null) d.cards.push(d.cmd);
  d.cards = d.cards.filter((x) => x !== id);
  d.cmd = id;
}

// ---------- Export ----------
/** Kartentypen in Anzeige- und Export-Reihenfolge. */
export const TYPE_GROUPS = [
  ['Creature', 'Kreaturen'], ['Planeswalker', 'Planeswalker'], ['Battle', 'Schlachten'], ['Instant', 'Spontanzauber'],
  ['Sorcery', 'Hexereien'], ['Artifact', 'Artefakte'], ['Enchantment', 'Verzauberungen'], ['Land', 'Länder'],
];
/** Hauptgruppe einer Karte (Land vor Kreatur bei Dryaden o. Ä. nicht nötig: erster Treffer in TYPE_GROUPS). */
export function typeGroup(c) {
  for (const [t] of TYPE_GROUPS) if (new RegExp(`\\b${t}\\b`).test(c.type)) return t;
  return 'Other';
}

/**
 * Deckliste als Text, eine Zeile je Karte: „Anzahl Name“ (z. B. „25 Mountain“, „1 Sol Ring“).
 * withHeaders: Abschnitte „Commander“ und „Deck“, die der MTG-Playtester beim Import erkennt.
 * st (optional): mit Spielstand werden die gewählten Designs mitgeschrieben, im Format von Archidekt/Moxfield
 * („1x Sol Ring (c21) 263 *F*“, Commander zusätzlich mit „[Commander]“).
 */
export function deckText(d, withHeaders = true, st = null) {
  const lines = [];
  const line = (id) => {
    const c = CARDS[id];
    if (!st) return `1 ${c.name}`;
    return `1x ${c.name}${printSuffix(c, artOf(st, d, id))}${id === d.cmd ? ' [Commander]' : ''}`;
  };
  const cmd = d.cmd != null && CARDS[d.cmd] ? line(d.cmd) : null;
  if (withHeaders && cmd) lines.push('Commander', cmd, '', 'Deck');
  else if (cmd) lines.push(cmd);
  for (const [k, name] of BASICS) {
    if (!(d.basics[k] > 0)) continue;
    // Mit Designs: gewählter Druck; mit Snow-Schalter ein Snow-Druck (gibt es nicht in jedem Set)
    let p = st ? basicDesign(d, k) : null;
    if (st && d.snow) p = snowPrint(k, p);
    const suffix = p ? ` (${MSETS[p.set].code.toLowerCase()})${p.num ? ` ${p.num}` : ''}` : '';
    lines.push(`${d.basics[k]}${st ? 'x' : ''} ${basicName(d, k, name)}${suffix}`);
  }
  const ids = d.cards.filter((id) => CARDS[id]).sort((a, b) => CARDS[a].name.localeCompare(CARDS[b].name, 'en'));
  for (const id of ids) lines.push(line(id));
  return lines.join('\n') + '\n';
}

/** Dateiname für den Export. */
export const deckFileName = (d) => `${(d.name || 'deck').replace(/[^\p{L}\p{N} _.-]+/gu, '').trim().replace(/\s+/g, '-') || 'deck'}.txt`;

// ---------- Erfolge ----------
/** Legale Decks (für Erfolge). */
export const legalDecks = (st) => (Array.isArray(st.decks) ? st.decks.filter((d) => d && d.cards && d.basics && checkDeck(st, d).ok) : []);
