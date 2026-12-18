// Echte Magic-Sets seit 2020 (Daten aus src/mtgdata.js, erzeugt von scripts/import-sets.mjs).
// Jedes Set ist ein eigener Booster. Die Sets sind nach Erscheinungsdatum auf die fünf Etagen verteilt:
// das Erdgeschoss hat die ältesten, der Dachboden die neuesten.
import * as DATA from './mtgdata.js';

const { MTG_SETS, MTG_TYPES, MTG_CARDS } = DATA;
import { FLOOR, FLOORS, SLOT } from './floors.js';

const COL = { W: 'licht', U: 'flut', B: 'schatten', R: 'glut', G: 'hain' };
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** Base64url (22 Zeichen) zurück in eine Scryfall-ID mit Strichen. */
function sid(b) {
  if (!b) return '';
  let bits = 0, acc = 0, hex = '';
  for (const ch of b) {
    acc = (acc << 6) | B64.indexOf(ch); bits += 6;
    while (bits >= 8) { bits -= 8; hex += ((acc >> bits) & 255).toString(16).padStart(2, '0'); }
  }
  hex = hex.slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const KIND = { play: 'Play-Booster', draft: 'Draft-Booster', default: 'Booster', set: 'Set-Booster' };

/** Alle Sets: { i, code, name, date, year, vb, paths, pM, art: [{ sid, artist }], cols, kind, floor, cards: [ids] } */
export const MSETS = MTG_SETS.map(([code, name, date, vb, paths, pM, art, cols, kind], i) => ({
  i, code, name, date, year: +date.slice(0, 4), vb, paths, pM,
  art: art.map(([s, artist]) => ({ sid: sid(s), artist })),
  cols: [...cols].map((k) => COL[k]), kind: KIND[kind] || 'Booster',
  floor: Math.min(FLOORS.length - 1, Math.floor((i * FLOORS.length) / MTG_SETS.length)), cards: [],
}));

/** Art eines Sonderdrucks für die Anzeige. */
export const PRINT_KIND = { b: 'Borderless', s: 'Showcase', e: 'Extended Art', f: 'Full Art', x: 'Sonderdruck', a: 'Special Art' };

/**
 * Special Arts einer Karte: sp[0] ist der Haupt-Platz (nur Rare/Mythic, bringt Album-Bonus), sp[1…] sind weitere
 * echte Sonderdrucke (jede Seltenheit, nur zum Sammeln, ohne Bonus). Eintrag: { sid, num, kind }; sid '' = das
 * normale Artwork über die ganze Karte (Karte hat keinen Sonderdruck).
 */
function specialPrints(c) {
  const v = c.variants;
  const rm = c.r === 'R' || c.r === 'M';
  // Haupt-Platz: der bisherige Sonderdruck, wenn er ein echter ist; sonst der erste echte; sonst Vollbild
  let main = null;
  if (rm) {
    main = v.find((x) => x.sid === c.alt) || v[0] || { sid: c.alt, num: '', kind: 'a' };
  }
  return [main, ...v.filter((x) => x !== main)];
}

/** Alle Karten: [{ id, set, no, name, sid, r, cols, type, w, rank, alt, ci, cmd, ban, num, variants, sp }] (id = Index, stabil solange der Import nur Sets anhängt). */
export const MCARDS = [];
MTG_CARDS.forEach((text, si) => {
  if (!text) return;
  let no = 0;
  for (const line of text.split('\n')) {
    const [name, s, r, cols, t, w, rank, alt, ci, fl, num, vars] = line.split('\t');
    const id = MCARDS.length;
    const type = MTG_TYPES[+t] || '';
    MCARDS.push({
      id, set: si, no: ++no, name, sid: sid(s), r, cols: [...cols].map((k) => COL[k]), type, w: +w || 1, rank: +rank || 0, alt: sid(alt),
      // Commander-Deckbau. Ältere Daten ohne diese Felder: Farbidentität = Farben, Commander = legendäre Kreatur
      ci: [...(ci ?? cols)].map((k) => COL[k]),
      cmd: fl != null ? fl.includes('c') : /Legendary/.test(type) && /Creature/.test(type),
      ban: !!(fl && fl.includes('b')),
      // Druck für den Export (Set-Code + Sammlernummer) und echte Sonderdrucke (Borderless, Showcase …); ältere Daten: leer
      num: num || '',
      variants: vars ? vars.split(',').map((v) => { const [vs, vn, kind] = v.split(':'); return { sid: sid(vs), num: vn || '', kind: kind || 'x' }; }) : [],
    });
    const c = MCARDS[id];
    c.sp = specialPrints(c);
    MSETS[si].cards.push(id);
  }
});

// ---------- Standardländer (Marius 18.12.) ----------
// Jedes Set hat seine echten Basic Lands (alle Art-Varianten, auch Snow-Covered). Ein Booster bringt im Land-Platz
// einen davon; gezogene Drucke werden als Design freigeschaltet (st.lands) und lassen sich im Deckbau wählen.
const LAND_TYPE = { Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G', Wastes: 'C' };
/** Alle Standardland-Drucke: [{ i, key, set, name, base, type, snow, sid, num }]; key = „set:nummer“ (stabil). */
export const MLANDS = [];
for (const m of MSETS) m.lands = [];
(DATA.MTG_BASICS || []).forEach((text, si) => {
  if (!text || !MSETS[si]) return;
  for (const line of text.split('\n')) {
    const [name, s, num] = line.split('\t');
    const base = name.replace(/^Snow-Covered /, '');
    const type = LAND_TYPE[base];
    if (!type) continue;
    const i = MLANDS.length;
    MLANDS.push({ i, key: `${MSETS[si].code}:${num}`, set: si, name, base, type, snow: name !== base, sid: sid(s), num: num || '' });
    MSETS[si].lands.push(i);
  }
});
/** Druck zu einem Schlüssel „set:nummer“ (oder undefined). */
const LAND_BY_KEY = new Map(MLANDS.map((l) => [l.key, l]));
export const landByKey = (k) => LAND_BY_KEY.get(k);

/** Sets einer Etage (Indizes in MSETS). */
export const setsOfFloor = (f) => MSETS.filter((s) => s.floor === f).map((s) => s.i);
/** Sets der aktuellen Etage. Deckbau-Spielstand (mode.js): alle Sets, jedes mit eigenen Regalen auf jeder Etage. */
export const FLOOR_SETS = SLOT === 'deck' ? MSETS.map((s) => s.i) : setsOfFloor(FLOOR);

export const MTG_ID = 'mtg-v1'; // Karten-IDs bleiben gleich, solange ein Neu-Import nur neue Sets hinten anhängt
