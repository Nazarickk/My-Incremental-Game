// Karten in den Boostern: echte Magic-Sets seit 2020 (src/mtgsets.js, Daten aus MTGJSON).
// Jede Karte gehört genau einem Set (ihrem ersten Druck seit 2020). Bilder kommen von Scryfall und werden
// nur verlinkt (img-src cards.scryfall.io in der CSP). Laden die Bilder nicht (kein Internet, Seite blockt
// fremde Bilder) oder wählt man es im Album, zeigt jede Karte stattdessen eines unserer eigenen Motive
// (Set „Erwachen“, passend nach Farbe und Seltenheit, mit dem Namen der echten Karte).
import * as ERW from './cards-erw.js';
import { cardNode } from './cardfx.js';
import { MSETS, MCARDS, MTG_ID } from './mtgsets.js';

export { MSETS };
/** Gespeicherte Wahl der Kartenbilder: 'scryfall' oder 'eigene'. */
export const CARDSET_KEY = 'tcg-kartenset';
let pref = null;
try { pref = localStorage.getItem(CARDSET_KEY); } catch (e) { /* egal */ }
// Alte Fassungen merkten sich einen fehlgeschlagenen Test im Tab (sessionStorage) und blieben dann bei den
// eigenen Motiven hängen. Das Merkzeichen wird nicht mehr benutzt und hier aufgeräumt.
try { sessionStorage.removeItem('tcgm-kartenbilder-fehlen'); } catch (e) { /* egal */ }
/** Bilder im Album fest gewählt (eigene Motive oder Scryfall)? Dann schaltet nichts automatisch um. */
const FIXED = pref === 'eigene' || pref === 'scryfall' || pref === 'decks';
/**
 * true = eigene Motive statt Scryfall-Bilder. Ohne feste Wahl nur, solange der Browser offline ist oder der
 * Bildtest eindeutig scheitert; sobald Scryfall wieder antwortet, wird es wieder false (ohne Neustart).
 * Live-Bindung: andere Module sehen immer den aktuellen Wert.
 */
export let OWN = pref === 'eigene' || (!FIXED && typeof navigator !== 'undefined' && navigator.onLine === false);
/** Kennung der Karten-IDs im Spielstand. */
export const CARDSET_ID = MTG_ID;

const listeners = [];
/** Rückruf, wenn zwischen Scryfall-Bildern und eigenen Motiven umgeschaltet wird. */
export function onImageMode(fn) { listeners.push(fn); }
function setOwn(v) {
  if (FIXED || OWN === v) return;
  OWN = v;
  for (const fn of listeners) { try { fn(v); } catch (e) { /* egal */ } }
}

/** Ein Bild laden; Ergebnis 'ok', 'error' oder 'timeout'. */
function tryImage(url, ms) {
  return new Promise((res) => {
    const img = new Image();
    let done = false;
    const end = (r) => { if (!done) { done = true; clearTimeout(t); img.onload = img.onerror = null; res(r); } };
    const t = setTimeout(() => end('timeout'), ms);
    img.onload = () => end('ok');
    img.onerror = () => end('error');
    img.referrerPolicy = 'no-referrer';
    img.src = url;
  });
}
/**
 * Prüft (ohne feste Wahl im Album), ob Scryfall-Bilder laden. Früher reichte ein einziges Bild, das nicht
 * binnen 8 s fertig war (z. B. weil die Seite beim Start beschäftigt war), damit das Spiel neu startete und
 * im ganzen Tab nur noch eigene Motive zeigte. Jetzt: bis zu drei verschiedene Karten mit großzügiger
 * Wartezeit; nur ein eindeutiger Ladefehler (oder offline) schaltet um, ohne Neustart. Danach wird jede
 * Minute erneut geprüft und zurückgeschaltet, sobald Scryfall wieder antwortet.
 */
export function probeCardImages() {
  if (FIXED || typeof Image === 'undefined') return;
  const withSid = CARDS.filter((c) => c.sid);
  if (!withSid.length) return;
  let busy = false;
  const check = async () => {
    if (busy) return;
    busy = true;
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) { setOwn(true); return; }
      let errors = 0;
      for (let i = 0; i < 3; i++) {
        const c = withSid[(Math.random() * withSid.length) | 0];
        const r = await tryImage(scry('small', c.sid), 20000);
        if (r === 'ok') { setOwn(false); return; }
        if (r === 'error') errors++;
      }
      // Nur Zeitüberschreitungen = langsames Netz: nicht umschalten, einzelne Bilder fallen selbst zurück
      if (errors) setOwn(true);
    } finally { busy = false; }
  };
  check();
  setInterval(() => { if (OWN) check(); }, 60000);
  if (typeof window !== 'undefined') {
    window.addEventListener('online', check);
    window.addEventListener('offline', () => setOwn(true));
  }
}

export const SET = { code: 'MTG', name: 'Magic-Sets seit 2020' };
export const COL_NAMES = { licht: 'Weiß', flut: 'Blau', schatten: 'Schwarz', glut: 'Rot', hain: 'Grün', neutral: 'Farblos' };
export const COL_INDEX = { glut: 0, flut: 1, hain: 2, licht: 3, schatten: 4, neutral: 5 };
export const RARITY_NAMES = { C: 'Common', U: 'Uncommon', R: 'Rare', M: 'Mythic', S: 'Special Art' };

// ---------- Datenbank ----------
// vm = Begehrtheit (aus dem EDHREC-Rang: je beliebter in Commander-Decks, desto wertvoller), je Seltenheit normiert in state.js
const vmOf = (rank) => (rank ? 0.6 + 2.6 * Math.exp(-rank / 3500) : 0.6);
export const CARDS = MCARDS.map((c) => ({
  ...c, leg: /Legendary/.test(c.type), vm: vmOf(c.rank),
}));

/** Karten nach Seltenheit (alle Sets). */
export const POOL = { C: [], U: [], R: [], M: [] };
for (const c of CARDS) POOL[c.r].push(c.id);

/** Gewichtete Pools je Set und Seltenheit: SET_POOLS[set][r] = { ids, cum, total }. Gewicht = echte Häufigkeit im Booster. */
export const SET_POOLS = MSETS.map(() => ({}));
for (const s of MSETS) {
  for (const r of ['C', 'U', 'R', 'M']) {
    const ids = s.cards.filter((id) => CARDS[id].r === r);
    const cum = [];
    let t = 0;
    for (const id of ids) { t += CARDS[id].w; cum.push(t); }
    SET_POOLS[s.i][r] = { ids, cum, total: t };
  }
  // Special Arts: jeder Haupt-Platz (Rare/Mythic, auch ohne echten Sonderdruck als Vollbild) und jeder weitere
  // echte Sonderdruck (Borderless, Showcase …, jede Seltenheit). Jeder Druck gleich wahrscheinlich, Mythics halb so oft.
  const ids = [], ks = [], cum = [];
  let t = 0;
  for (const id of s.cards) {
    const c = CARDS[id];
    c.sp.forEach((p, k) => {
      if (!p) return;
      t += c.r === 'M' ? 0.5 : 1;
      ids.push(id); ks.push(k); cum.push(t);
    });
  }
  SET_POOLS[s.i].S = { ids, ks, cum, total: t };
}
/** Zufälliger Eintrag (Index) aus einem gewichteten Pool. */
export function drawIndex(pool, rnd = Math.random()) {
  const x = rnd * pool.total;
  let lo = 0, hi = pool.cum.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (pool.cum[m] > x) hi = m; else lo = m + 1; }
  return lo;
}
/** Zufällige Karte aus einem gewichteten Pool. */
export const drawFrom = (pool, rnd = Math.random()) => pool.ids[drawIndex(pool, rnd)];

/** Farb-Index (0–4 wie COLORS in state.js, 5 = farblos) für Partikel und Effekte. */
export function colorIndex(card) {
  return card.cols.length ? COL_INDEX[card.cols[0]] : 5;
}

// ---------- Bilder ----------
const scry = (kind, sid) => `https://cards.scryfall.io/${kind}/front/${sid[0]}/${sid[1]}/${sid}.jpg`;

/** Scryfall-ID des Drucks: normal, Special Art (k = 0) oder weiterer Sonderdruck (k ≥ 1). '' = keiner. */
export function printSid(c, special = false, k = 0) {
  if (!special) return c.sid;
  const p = c.sp && c.sp[k];
  return p ? p.sid : '';
}
/** Bild-URL einer Karte. Special Art = die echte Alternativ-Version (Borderless, Showcase …), falls es eine gibt;
 *  k ≥ 1 = weiterer Sonderdruck derselben Karte. */
export function cardUrl(id, special = false, small = false, k = 0) {
  if (OWN) return ownUrl(id, special);
  const c = CARDS[id];
  if (!c || !c.sid) return ownUrl(id, special);
  // small = Vorschaubild (146 × 204 px, ~10 KB statt ~80 KB): für Fächer, Album und Inventar
  return scry(small ? 'small' : 'normal', printSid(c, special, k) || c.sid);
}
/** Kleines Artwork-Bild (für Packungen); der Künstler wird dort mit angezeigt. */
export const artCropUrl = (sid) => scry('art_crop', sid);

// Eigene Motive: jede echte Karte bekommt fest ein Motiv aus „Erwachen“ mit gleicher Farbe und Seltenheit
const ERW_BY = {};
for (const e of ERW.CARDS) {
  const k = `${e.r}|${e.cols.length === 1 ? e.cols[0] : e.cols.length ? 'multi' : 'none'}`;
  (ERW_BY[k] = ERW_BY[k] || []).push(e);
}
const hashOf = (t) => [...t].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 17);
// Typ der echten Karte als Typ-Kürzel der eigenen Motive (für die Typzeile)
function typeCode(t) {
  if (/Creature/.test(t)) return /Artifact/.test(t) ? 'AK' : 'K';
  if (/Planeswalker/.test(t)) return 'P';
  if (/Battle/.test(t)) return 'B';
  if (/Instant/.test(t)) return 'S';
  if (/Sorcery/.test(t)) return 'H';
  if (/Land/.test(t)) return 'L';
  if (/Artifact/.test(t)) return 'A';
  return 'V';
}
const ownCache = new Map();
function ownUrl(id, special = false) {
  const key = `${id}${special ? 's' : ''}`;
  if (ownCache.has(key)) return ownCache.get(key);
  const c = CARDS[id];
  if (!c) return ERW.cardUrl(0, special);
  const col = c.cols.length === 1 ? c.cols[0] : c.cols.length ? 'multi' : 'none';
  const list = ERW_BY[`${c.r}|${col}`] || ERW_BY[`${c.r}|none`] || ERW.CARDS.filter((e) => e.r === c.r);
  const h = hashOf(c.name);
  const t = list[h % list.length];
  const set = MSETS[c.set];
  const card = {
    ...t, name: c.name, no: c.no, setCode: set.code, sub: '', cost: '', pt: '', type: typeCode(c.type), leg: c.leg, basic: false, seed: 1000 + (h % 100000),
    text: `Aus „${set.name}“ (${set.year}).`, flavor: 'Eigenes Motiv, solange das Kartenbild nicht lädt.',
  };
  const u = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ERW.cardSvg(card, special))}`;
  ownCache.set(key, u);
  return u;
}
/** Ersatzbild, wenn ein einzelnes Scryfall-Bild nicht lädt. */
export const fallbackUrl = ownUrl;

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Karte als Element (.tcg mit Bild und Effekt-Ebene). */
export function cardEl(id, r, foil = false, cls = '', small = false, k = 0) {
  const special = r === 'S';
  if (OWN) {
    const el = cardNode(ownUrl(id, special), r, cls);
    el.querySelector('img').alt = CARDS[id] ? CARDS[id].name : '';
    if (foil) el.classList.add('foil');
    return el;
  }
  const el = cardNode('', r, cls);
  const img = el.querySelector('img');
  img.alt = CARDS[id] ? CARDS[id].name : '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  // Einzelnes Bild lädt nicht: nach kurzer Pause zweimal neu versuchen (Netz-Schluckauf, viele Bilder auf
  // einmal im Album), erst dann das eigene Motiv – und das nur für diese eine Karte.
  const url = cardUrl(id, special, small, k);
  let tries = 0;
  img.onerror = () => {
    if (tries < 2 && !OWN) { tries++; setTimeout(() => { img.src = `${url}?r=${tries}`; }, 1500 * tries); return; }
    img.onerror = null; img.src = ownUrl(id, special);
  };
  img.src = url;
  if (foil) el.classList.add('foil');
  return el;
}
export { esc as escHtml };

/** Rückseite einer Karte (eigenes Design, kein fremdes Bild). */
export const cardBackUrl = ERW.cardBackUrl;
