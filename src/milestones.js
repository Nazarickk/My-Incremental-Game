// Meilensteine: große Ziele im Spiel (geöffnete Packs, erste Mythic, leere Etage …).
// Ein Meilenstein gibt keinen Bonus direkt, sondern schaltet ein neues Upgrade frei (Reiter „Meilensteine“).
// Die Upgrades selbst stehen in upgrades.js mit `req: { mile: '<id>' }` und kosten ganz normal Geld.
//
// Erreichte Meilensteine merkt sich st.miles (ID → Zeitpunkt). Sie bleiben für immer, auch beim Schichtende.
import { CARDS } from './cards.js';
import { FLOORS } from './floors.js';
import { floorLeft } from './state.js';

/** Wie oft schon eine Mythic bzw. Special Art gezogen wurde (aus dem Gesehen-Zähler st.album, auch für alte Spielstände). */
function pulls(st) {
  let mythic = 0, special = 0;
  for (const [key, n] of Object.entries(st.album || {})) {
    if (key[0] === 's') special += n;
    else if (CARDS[+key] && CARDS[+key].r === 'M') mythic += n;
  }
  return { mythic, special };
}

const emptied = (st) => FLOORS.reduce((a, _, f) => a + (f <= (st.reached || 0) && floorLeft(st, f) === 0 ? 1 : 0), 0);

/**
 * Meilensteine in Reihenfolge der Anzeige. `of(st, c)` = aktueller Stand, `goal` = Ziel, `up` = freigeschaltetes Upgrade.
 * `c` ist ein Zwischenspeicher, damit teure Zählungen nur einmal pro Prüfung laufen.
 */
export const MILESTONES = [
  { id: 'packs1k', icon: '📦', name: '1.000 Packs geöffnet', goal: 1e3, of: (st) => st.stats.opened, up: 'commonkenner' },
  { id: 'mythic1', icon: '🔥', name: 'Erste Mythic gezogen', goal: 1, of: (st, c) => c.pulls.mythic, up: 'mythicjaeger' },
  { id: 'special1', icon: '🌈', name: 'Erste Special Art gezogen', goal: 1, of: (st, c) => c.pulls.special, up: 'holosammler' },
  { id: 'packs10k', icon: '📦', name: '10.000 Packs geöffnet', goal: 1e4, of: (st) => st.stats.opened, up: 'uncommonkenner' },
  { id: 'album50', icon: '📖', name: '50 Karten im Album', goal: 50, of: (st) => Object.keys(st.binder || {}).length, up: 'sammlerstolz' },
  { id: 'mythic100', icon: '🔥', name: '100 Mythics gezogen', goal: 100, of: (st, c) => c.pulls.mythic, up: 'glueckskette' },
  { id: 'packs100k', icon: '📦', name: '100.000 Packs geöffnet', goal: 1e5, of: (st) => st.stats.opened, up: 'rarekenner' },
  { id: 'earned1m', icon: '💰', name: '1 Million $ am Schacht verdient', goal: 1e6, of: (st) => st.stats.earned, up: 'goldschacht' },
  { id: 'floor0', icon: '🏁', name: 'Eine Etage komplett leer', goal: 1, of: (st, c) => c.emptied, up: 'ausverkauft' },
  { id: 'packs1m', icon: '📦', name: '1 Million Packs geöffnet', goal: 1e6, of: (st) => st.stats.opened, up: 'fliessband' },
  { id: 'packs100m', icon: '👑', name: '100 Millionen Packs geöffnet', goal: 1e8, of: (st) => st.stats.opened, up: 'ladenlegende' },
];
export const mileById = Object.fromEntries(MILESTONES.map((m) => [m.id, m]));
/** Meilenstein, der ein Upgrade freischaltet (oder undefined). */
export const mileOfUpgrade = (upId) => MILESTONES.find((m) => m.up === upId);

function cache(st) {
  let p = null, e = null;
  return {
    get pulls() { return p || (p = pulls(st)); },
    get emptied() { return e ?? (e = emptied(st)); },
  };
}

/** Stand eines Meilensteins: { have, goal, done, share (0..1) }. */
export function mileProgress(st, m, c = cache(st)) {
  const done = !!(st.miles && st.miles[m.id]);
  const have = Math.max(0, m.of(st, c) || 0);
  return { have, goal: m.goal, done, share: done ? 1 : Math.min(1, have / m.goal) };
}

/** Neu erreichte Meilensteine eintragen. Rückgabe: Liste der neu erreichten (leer, wenn keiner). */
export function checkMiles(st) {
  if (!st.miles || typeof st.miles !== 'object') st.miles = {};
  const c = cache(st);
  const fresh = [];
  for (const m of MILESTONES) {
    if (st.miles[m.id]) continue;
    if ((m.of(st, c) || 0) >= m.goal) { st.miles[m.id] = Date.now(); fresh.push(m); }
  }
  return fresh;
}

/** Wie viele Meilensteine erreicht sind. */
export const milesDone = (st) => MILESTONES.filter((m) => st.miles && st.miles[m.id]).length;
