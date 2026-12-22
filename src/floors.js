// Die fünf Etagen des Ladens: Größe, Packzahl, Wert der Packs.
// Jede Etage ist eine eigene, größere Halle. Beim Etagenwechsel wird das Spiel neu geladen,
// damit Grundriss (layout.js), Wegfindung und Welt für die neue Halle frisch aufgebaut werden.
// Die aktuelle Etage steht deshalb schon beim Laden der Module fest (FLOOR).

// Zwei Spielstände nebeneinander (Marius 18.12.): normal und Deckbau (mode.js). Welcher gerade läuft, steht in SLOT_KEY.
export const SLOT_KEY = 'tcgm-madness-slot';
// Eigene Schlüssel für die Fassung mit Jokern und MADNESS: Sie läuft neben dem Hauptspiel, ohne dessen Spielstand anzufassen.
const SAVE_KEYS = { normal: 'tcgm-madness-v1', deck: 'tcgm-madness-v1-deck' };
function readSlot() {
  try { return localStorage.getItem(SLOT_KEY) === 'deck' ? 'deck' : 'normal'; } catch (e) { return 'normal'; }
}
/** Spielstand, der gerade läuft: 'normal' | 'deck' (fest bis zum nächsten Neuladen). */
export const SLOT = readSlot();
export const SAVE_KEY = SAVE_KEYS[SLOT];
/** Gibt es im anderen Spielstand schon ein Spiel? */
export function slotHasSave(slot) {
  try { return !!localStorage.getItem(SAVE_KEYS[slot]); } catch (e) { return false; }
}
/** Zum anderen Spielstand wechseln (der aktuelle muss vorher gespeichert sein) und neu laden. */
export function switchSlot(slot) {
  try { localStorage.setItem(SLOT_KEY, slot === 'deck' ? 'deck' : 'normal'); } catch (e) { return; }
  try { window.name = ''; } catch (e) { /* egal */ }
  location.reload();
}
const HANDOFF = 'tcgm-madness-floor:'; // Spielstand über window.name, falls localStorage fehlt

/**
 * cols = Regalspalten je Block (links und rechts vom Mittelgang), doubles = Doppelreihen.
 * Regale = 2 × cols × (1 + 2 × doubles). Packs werden gleichmäßig auf die Regale verteilt.
 * value = Wert-Faktor der Karten (neuere, teurere Booster-Sorten).
 */
export const FLOORS = [
  { name: 'Erdgeschoss', short: 'EG', packs: 5e5, cols: 10, doubles: 12, value: 1, booster: 'Draft-Booster „Erwachen“', wall: '#9cc7d9' },
  { name: '1. Stock', short: '1. OG', packs: 2e7, cols: 12, doubles: 15, value: 3, booster: 'Set-Booster', wall: '#b9d9a8' },
  { name: '2. Stock', short: '2. OG', packs: 2.5e8, cols: 13, doubles: 18, value: 8, booster: 'Collector-Booster', wall: '#e3c2e8' },
  { name: '3. Stock', short: '3. OG', packs: 1.3e9, cols: 14, doubles: 21, value: 20, booster: 'Vintage-Booster', wall: '#f0d39a' },
  { name: 'Dachboden', short: 'Dach', packs: 1.1e10, cols: 15, doubles: 24, value: 50, booster: 'verstaubte Erstauflagen', wall: '#c9b8a6' },
];
export const LAST_FLOOR = FLOORS.length - 1;
export const UNLOCK_SHARE = 0.98; // nächste Etage ab 98 % geöffnet

export const shelfCount = (f) => 2 * FLOORS[f].cols * (1 + 2 * FLOORS[f].doubles);
/** Packs in Regal i der Etage f (Rest der Division geht an die ersten Regale). */
export function shelfCap(f, i) {
  const n = shelfCount(f);
  const base = Math.floor(FLOORS[f].packs / n);
  return base + (i < FLOORS[f].packs - base * n ? 1 : 0);
}
export const fullShelves = (f) => Array.from({ length: shelfCount(f) }, (_, i) => shelfCap(f, i));

function readFloor() {
  try {
    if (typeof window !== 'undefined' && window.name && window.name.length < 50e6 && window.name.startsWith(HANDOFF)) {
      const d = JSON.parse(window.name.slice(HANDOFF.length));
      return Math.max(0, Math.min(LAST_FLOOR, d.floor | 0));
    }
  } catch (e) { /* egal */ }
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return Math.max(0, Math.min(LAST_FLOOR, JSON.parse(raw).floor | 0));
  } catch (e) { /* egal */ }
  return 0;
}

/** Etage, auf der der Spieler gerade steht (fest bis zum nächsten Neuladen). */
export const FLOOR = Math.max(0, Math.min(LAST_FLOOR, readFloor()));
export const CUR = FLOORS[FLOOR];

/** Spielstand, der beim Etagenwechsel über window.name mitgegeben wurde (einmalig). */
export function takeHandoff() {
  try {
    if (window.name && window.name.length < 50e6 && window.name.startsWith(HANDOFF)) {
      const d = JSON.parse(window.name.slice(HANDOFF.length));
      window.name = '';
      return d;
    }
  } catch (e) { window.name = ''; }
  return null;
}

/** Zur Etage f wechseln: Spielstand übergeben und neu laden. */
export function travelTo(stateJson) {
  try { window.name = HANDOFF + stateJson; } catch (e) { /* egal */ }
  location.reload();
}

export const floorLabel = (f) => (f === 0 ? 'Erdgeschoss' : FLOORS[f].name);
