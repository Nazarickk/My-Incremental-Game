// Karten in den Boostern. Zwei Kartensets:
// • Deckbibliothek (Normalfall): die Karten aus den Decks der Deckbibliothek des Commander Playtesters (src/decklib.js).
//   Bilder kommen wie im Playtester von Scryfall und werden nur verlinkt (img-src https: in dessen CSP).
// • Erwachen (ohne Internet): unser eigenes Set mit selbst gezeichneten Motiven (src/cards-erw.js), damit es offline Motive gibt.
// Gewählt wird beim Start: ohne Netz (navigator.onLine) das eigene Set, sonst die Deckbibliothek. Lädt danach
// ein Probebild von Scryfall nicht (kein Internet, Seite blockt fremde Bilder), startet das Spiel mit dem eigenen Set neu.
// Im Album lässt sich das umschalten (gespeichert unter CARDSET_KEY). Jedes Set hat sein eigenes Album und Inventar.
import { DECKS, DECK_CARDS } from './decklib.js';
import * as ERW from './cards-erw.js';
import { cardNode } from './cardfx.js';

export { DECKS };
export const CARDSET_KEY = 'tcg-kartenset';
const NO_IMG_KEY = 'tcgm-kartenbilder-fehlen'; // sessionStorage: Bilder der Deckbibliothek laden in diesem Tab nicht
let pref = null;
try { pref = localStorage.getItem(CARDSET_KEY); } catch (e) { /* egal */ }
function pickSet() {
  if (pref === 'eigene' || pref === 'decks') return pref;
  try { if (sessionStorage.getItem(NO_IMG_KEY)) return 'eigene'; } catch (e) { /* egal */ }
  return typeof navigator !== 'undefined' && navigator.onLine === false ? 'eigene' : 'decks';
}
/** 'decks' = Deckbibliothek, 'eigene' = Set „Erwachen“ mit eigenen Motiven. */
export const CARDSET = pickSet();
export const OWN = CARDSET === 'eigene';
/** Kennung der Deckbibliothek (Anzahl + Prüfsumme der Namen): ändert sich mit jedem Neu-Import der Decks. */
export const DECKLIB_ID = `decklib-${DECK_CARDS.length}-${DECK_CARDS.reduce((h, c) => (h * 31 + [...c[0]].reduce((a, ch) => (a * 33 + ch.charCodeAt(0)) | 0, 7)) | 0, 0) >>> 0}`;

/** Deckbibliothek ohne ausdrückliche Wahl: prüfen, ob Scryfall-Bilder laden. Wenn nicht, onFail() (Neustart mit eigenem Set). */
export function probeCardImages(onFail, ms = 8000) {
  if (OWN || pref || typeof Image === 'undefined') return;
  const c = CARDS.find((x) => x.sid);
  if (!c) return;
  const img = new Image();
  let done = false;
  const fail = () => {
    if (done) return; done = true;
    try { sessionStorage.setItem(NO_IMG_KEY, '1'); } catch (e) { /* egal */ }
    onFail();
  };
  const t = setTimeout(fail, ms);
  img.onload = () => { if (!done) { done = true; clearTimeout(t); } };
  img.onerror = () => { clearTimeout(t); fail(); };
  img.referrerPolicy = 'no-referrer';
  img.src = cardUrl(c.id);
}

export const SET = OWN ? ERW.SET : { code: 'CMD', name: 'Deckbibliothek' };
export const COL_NAMES = OWN ? ERW.COL_NAMES : { licht: 'Weiß', flut: 'Blau', schatten: 'Schwarz', glut: 'Rot', hain: 'Grün', neutral: 'Farblos' };
export const COL_INDEX = { glut: 0, flut: 1, hain: 2, licht: 3, schatten: 4, neutral: 5 };
export const RARITY_NAMES = { C: 'Common', U: 'Uncommon', R: 'Rare', M: 'Mythic', S: 'Special Art' };

// ---------- Datenbank ----------
export const CARDS = OWN ? ERW.CARDS : DECK_CARDS.map(([name, sid, r, colStr, type, decks, cmdr, guessed], i) => ({
  id: i, no: i + 1, name, sid, r, type,
  cols: colStr ? colStr.split(',') : [],
  leg: /Legendary/.test(type), decks, cmdr: !!cmdr, guessed: !!guessed,
  // Commander der Decks sind die begehrten Karten: höherer Wert innerhalb ihrer Seltenheit
  vm: cmdr ? 2.5 : /Legendary/.test(type) ? 1.4 : 1,
}));

/** Karten nach Seltenheit, für die Booster-Ziehung. */
export const POOL = { C: [], U: [], R: [], M: [] };
for (const c of CARDS) POOL[c.r].push(c.id);

/** Farb-Index (0–4 wie COLORS in state.js, 5 = farblos) für Partikel und Effekte. */
export function colorIndex(card) {
  return card.cols.length ? COL_INDEX[card.cols[0]] : 5;
}

// ---------- Bilder ----------
const scry = (kind, sid) => `https://cards.scryfall.io/${kind}/front/${sid[0]}/${sid[1]}/${sid}.jpg`;

/** Bild-URL einer Karte. Special Art = Vollbild (nur das Artwork über die ganze Karte). */
export function cardUrl(id, special = false, small = false) {
  if (OWN) return ERW.cardUrl(id, special);
  const c = CARDS[id];
  if (!c || !c.sid) return fallbackUrl(id, special);
  // small = Vorschaubild (146 × 204 px, ~10 KB statt ~80 KB): für Fächer, Album und Inventar. Viel weniger zu laden und zu entpacken.
  return scry(special ? 'art_crop' : small ? 'small' : 'normal', c.sid);
}

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const RCOL = { C: '#2b2140', U: '#b8c4cf', R: '#e6b422', M: '#ff7a1a', S: '#ff5df0' };
const FRAME = { licht: '#f3ecd2', flut: '#5b9dff', schatten: '#5a4f63', glut: '#e8573a', hain: '#3fae5a' };
const urlCache = new Map();
const toUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** Ersatzbild ohne Netz: Rahmen in Kartenfarbe, Name, Typ, Seltenheit. */
export function fallbackUrl(id, special = false) {
  if (OWN) return ERW.cardUrl(id, special);
  const key = `${id}${special ? 's' : ''}`;
  if (urlCache.has(key)) return urlCache.get(key);
  const c = CARDS[id] || { name: '?', type: '', cols: [], r: 'C' };
  const f = c.cols.length > 1 ? '#e2c46a' : c.cols.length ? FRAME[c.cols[0]] : '#b9c2cb';
  const rc = RCOL[special ? 'S' : c.r];
  const words = c.name.split(' ');
  const lines = [''];
  for (const w of words) { if ((lines[lines.length - 1] + ' ' + w).trim().length > 18) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); }
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350" width="250" height="350" font-family="Trebuchet MS, Verdana, sans-serif">`;
  s += `<rect width="250" height="350" rx="14" fill="#16121f"/><rect x="10" y="10" width="230" height="330" rx="9" fill="${f}"/>`;
  s += `<rect x="20" y="52" width="210" height="150" rx="4" fill="#fff" opacity=".35"/>`;
  s += lines.slice(0, 3).map((l, i) => `<text x="125" y="${118 + i * 20 - (lines.length - 1) * 10}" font-size="17" font-weight="800" text-anchor="middle" fill="#16121f">${esc(l)}</text>`).join('');
  s += `<rect x="18" y="210" width="214" height="24" rx="6" fill="#fff8ea"/><text x="26" y="227" font-size="11" font-weight="700" fill="#16121f">${esc(c.type.slice(0, 34))}</text>`;
  s += `<circle cx="125" cy="290" r="18" fill="${rc}" stroke="#16121f" stroke-width="3"/>`;
  s += `<text x="125" y="330" font-size="10" font-weight="700" text-anchor="middle" fill="#16121f">${RARITY_NAMES[special ? 'S' : c.r]} · Bild lädt ohne Netz nicht</text></svg>`;
  const u = toUrl(s);
  urlCache.set(key, u);
  return u;
}

/** Karte als Element (.tcg mit Bild und Effekt-Ebene). Special Art bekommt das Vollbild und ein Namensband. */
export function cardEl(id, r, foil = false, cls = '', small = false) {
  const special = r === 'S';
  if (OWN) { // eigene SVG-Motive, Special Art ist dort schon ein Vollbild-Design
    const el = cardNode(ERW.cardUrl(id, special), r, cls);
    el.querySelector('img').alt = CARDS[id] ? CARDS[id].name : '';
    if (foil) el.classList.add('foil');
    return el;
  }
  const el = cardNode(cardUrl(id, special, small), r, `${special ? 'sa ' : ''}${cls}`);
  const img = el.querySelector('img');
  img.alt = CARDS[id] ? CARDS[id].name : '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.onerror = () => { img.onerror = null; img.src = fallbackUrl(id, special); el.classList.remove('sa'); };
  if (special && CARDS[id]) el.insertAdjacentHTML('beforeend', `<b class="sa-name">${esc(CARDS[id].name)}</b>`);
  if (foil) el.classList.add('foil');
  return el;
}

/** Rückseite einer Karte (eigenes Design, kein fremdes Bild). */
export const cardBackUrl = ERW.cardBackUrl;
