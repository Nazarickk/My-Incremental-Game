// Erfolge (Achievements): Sammelziele zum Abhaken, mit einer kleinen Geldbelohnung (Marius 17.12.).
// Abgrenzung zu den Meilensteinen (eigener Reiter im Upgrade-Menü): Meilensteine sind große Mengenziele
// und schalten Upgrades frei. Erfolge sind besondere Momente und Kunststücke und bringen eine kleine Geldbelohnung
// (Stufe t 1–3, siehe REWARD), die mit dem bisher Verdienten mitwächst.
// Der letzte Erfolg ist der Meta-Erfolg „Alles erreicht“: alle anderen Erfolge geschafft (Marius 23.12., vorher „Gras anfassen“;
// das kostenlose Abschluss-Upgrade „Gras anfassen“ selbst gibt es weiter, es beendet das Spiel).
//
// Spielstand: st.ach = { got: { ID → Zeitpunkt }, c: { Zähler für Ereignisse }, up: { je gekauftes Upgrade → 1 }, r: { ID → ausgezahlte Belohnung } }.
// Erfolge bleiben beim Schichtende; nur „Spielstand zurücksetzen“ löscht sie.
import { CARDS, MSETS } from './cards.js';
import { setProgress, setAlbumProgress } from './inventory.js';
import { FLOORS } from './floors.js';
import { PERKS } from './shift.js';
import { UPGRADES } from './upgrades.js';
import { FURNITURE } from './state.js';
import { legalDecks, idOf } from './decks.js';

const crewSize = (st) => Object.values(st.crew || {}).reduce((a, l) => a + (Array.isArray(l) ? l.length : 0), 0);
const binderSize = (st) => Object.keys(st.binder || {}).length;
/** Album-Plätze: jede Karte einmal, Rares und Mythics zusätzlich als Special Art. */
const albumCards = (st) => Object.keys(st.binder || {}).filter((k) => k[0] !== 's').length;
// Album-Auswertung nur neu rechnen, wenn eine Karte dazugekommen ist (die Prüfung läuft jede Sekunde)
const albumMemo = { binder: null, n: -1, reached: -1, sets: 0, floor: false };
function albumStats(st) {
  const n = binderSize(st), m = albumMemo;
  if (m.binder !== st.binder || m.n !== n || m.reached !== st.reached) Object.assign(m, { binder: st.binder, n, reached: st.reached, sets: setProgress(st).sets, floor: floorSetsDone(st) });
  return m;
}
// Eine Etage gilt als gesammelt, wenn jedes ihrer Sets komplett im Album liegt
function floorSetsDone(st) {
  const done = new Set(MSETS.filter((s) => setAlbumProgress(st, s.i).done).map((s) => s.i));
  for (let f = 0; f <= 4; f++) { const l = MSETS.filter((s) => s.floor === f); if (l.length && l.every((s) => done.has(s.i))) return true; }
  return false;
}
const albumSlots = () => CARDS.reduce((a, c) => a + (c.r === 'R' || c.r === 'M' ? 2 : 1), 0);
const levelOf = (st, id) => (st.levels && st.levels[id]) || 0;
/** Alles, was man im Upgrade-Menü kaufen kann. „Gekauft“ heißt mindestens eine Stufe: alle Stufen zusammen kosten rund
 *  10^27 $, ein ganzer Durchlauf bringt etwa 10^17 $. */
const BUYABLE = [...UPGRADES, ...FURNITURE];
const KEYS = UPGRADES.filter((u) => u.key);
/** Gezählt über alle Schichten (Marius 23.12.): st.ach.up merkt sich jedes je gekaufte Upgrade, auch nach dem Schichtende. */
const everBought = (list) => (st) => list.filter((u) => levelOf(st, u.id) > 0 || (st.ach && st.ach.up && st.ach.up[u.id])).length;
const perkMaxed = (st, p) => ((st.perm && st.perm.levels[p.id]) || 0) >= p.max;
const cnt = (k) => (st) => (st.ach && st.ach.c[k]) || 0;

/**
 * Alle Erfolge in Anzeige-Reihenfolge. `of(st, x)` = aktueller Stand (x: { left } = ungeöffnete Packs im Laden),
 * `goal` = Ziel. `secret`: Name und Ziel bleiben verborgen, bis er erreicht ist. `final`: der Abschluss.
 */
export const GROUPS = [
  { id: 'open', name: 'Öffnen' },
  { id: 'mad', name: 'MADNESS und Joker' },
  { id: 'money', name: 'Geld' },
  { id: 'grade', name: 'Graden' },
  { id: 'shop', name: 'Laden und Helfer' },
  { id: 'floor', name: 'Etagen' },
  { id: 'album', name: 'Sammeln' },
  { id: 'deck', name: 'Commander-Decks' },
  { id: 'shift', name: 'Schichtende' },
  { id: 'secret', name: 'Geheim' },
  { id: 'end', name: 'Abschluss' },
];

export const ACHIEVEMENTS = [
  // Öffnen
  { id: 'first', g: 'open', icon: '📦', name: 'Frischling', desc: 'Dein erstes Pack aufgerissen', goal: 1, of: (st) => st.stats.opened },
  { id: 'combo15', g: 'open', icon: '🔥', name: 'Im Rausch', desc: 'Eine Serie von 15 Packs kurz hintereinander', goal: 15, of: cnt('combo') },
  { id: 'combo100', g: 'open', t: 2, icon: '🌪️', name: 'Nicht mehr aufzuhalten', desc: 'Eine Serie von 100 Packs', goal: 100, of: cnt('combo') },
  { id: 'epic', g: 'open', icon: '💜', name: 'Episch!', desc: 'Ein Highlight der Stufe „Episch“ selbst gezogen', goal: 1, of: cnt('tier3') },
  { id: 'legend', g: 'open', t: 2, icon: '💖', name: 'Legendär!', desc: 'Ein Highlight der Stufe „Legendär“ selbst gezogen', goal: 1, of: cnt('tier4') },
  { id: 'jackpot', g: 'open', t: 2, icon: '🎰', name: 'JACKPOT', desc: 'Den Jackpot selbst gezogen', goal: 1, of: cnt('tier5') },
  { id: 'jackpot10', g: 'open', t: 3, icon: '💰', name: 'Spielbank gesprengt', desc: '10 Jackpots selbst gezogen', goal: 10, of: cnt('tier5') },
  { id: 'pity', g: 'open', icon: '⏳', name: 'Endlich!', desc: 'Den Glücksdruck entladen: nach langer Durststrecke die garantierte Mythic', goal: 1, of: cnt('pity') },
  { id: 'god', g: 'open', icon: '✨', name: 'Götterpack', desc: 'Ein Pack, in dem jede Karte Rare oder besser ist', goal: 1, of: cnt('god') },
  { id: 'fish', g: 'open', icon: '🐟', name: 'Dicker Fisch', desc: 'Eine einzelne Karte im Wert von 100 $ gezogen', goal: 100, of: (st) => st.stats.bestPull || 0, money: true },
  { id: 'whale', g: 'open', t: 2, icon: '🐋', name: 'Wal gesichtet', desc: 'Eine einzelne Karte im Wert von 10.000 $ gezogen', goal: 1e4, of: (st) => st.stats.bestPull || 0, money: true },
  // MADNESS, Joker, Aufträge und Ereignisse
  { id: 'mad1', g: 'mad', icon: '⚡', name: 'Völlig verrückt', desc: 'MADNESS ausgelöst', goal: 1, of: cnt('mad') },
  { id: 'mad50', g: 'mad', t: 2, icon: '🌀', name: 'Dauerzustand', desc: '50-mal MADNESS ausgelöst', goal: 50, of: cnt('mad') },
  { id: 'quest10', g: 'mad', icon: '📋', name: 'Musterschüler', desc: '10 Chef-Aufträge erledigt', goal: 10, of: cnt('quest') },
  { id: 'quest100', g: 'mad', t: 3, icon: '👔', name: 'Mitarbeiter des Monats', desc: '100 Chef-Aufträge erledigt', goal: 100, of: cnt('quest') },
  { id: 'joker5', g: 'mad', t: 2, icon: '🃏', name: 'Volles Haus', desc: 'Fünf Joker gleichzeitig', goal: 1, of: cnt('joker5') },
  { id: 'jokermax', g: 'mad', t: 2, icon: '🌟', name: 'Fünf Sterne', desc: 'Einen Joker auf Stufe 5 gebracht', goal: 1, of: cnt('jokermax') },
  { id: 'boss1', g: 'mad', icon: '💥', name: 'Riesenappetit', desc: 'Einen Riesen-Booster aufgerissen', goal: 1, of: cnt('boss') },
  { id: 'bossfast', g: 'mad', t: 2, icon: '⏱️', name: 'Blitz-Riss', desc: 'Einen Riesen-Booster in unter 16 Sekunden aufgerissen', goal: 1, of: cnt('bossfast') },
  { id: 'bosskinds', g: 'mad', t: 3, icon: '🎁', name: 'Boosterjäger', desc: 'Alle fünf Arten von Riesen-Boostern aufgerissen', goal: 5, of: (st) => [0, 1, 2, 3, 4].filter((k) => cnt(`bossk${k}`)(st) > 0).length },
  { id: 'combo1', g: 'mad', icon: '🔗', name: 'Passt zusammen', desc: 'Eine Joker-Kombo gefunden', goal: 1, of: (st) => Object.keys(st.combos || {}).length },
  { id: 'combo8', g: 'mad', t: 3, icon: '🧪', name: 'Kombo-Forscher', desc: '8 verschiedene Joker-Kombos gefunden', goal: 8, of: (st) => Object.keys(st.combos || {}).length },
  { id: 'jackwheel', g: 'mad', t: 2, icon: '🎡', name: 'Hauptgewinn', desc: 'Den Jackpot am Glücksrad gedreht', goal: 1, of: cnt('wheeljack') },
  { id: 'robo3', g: 'mad', icon: '🚨', name: 'Roboterflüsterer', desc: '3 durchgeknallte Roboter eingefangen', goal: 3, of: cnt('amok') },
  { id: 'gold250', g: 'mad', icon: '✨', name: 'Goldgräber', desc: '250 goldene Packs geöffnet', goal: 250, of: cnt('gold') },
  { id: 'rain5', g: 'mad', t: 2, icon: '🌧️', name: 'Nichts liegen lassen', desc: '5-mal jede Karte eines Kartenregens eingesammelt', goal: 5, of: cnt('rain') },
  // Geld
  { id: 'cash1k', g: 'money', icon: '💵', name: 'Taschengeld', desc: '1.000 $ auf einmal auf dem Konto', goal: 1e3, of: (st) => st.money, money: true },
  { id: 'cash1m', g: 'money', t: 2, icon: '💎', name: 'Millionär', desc: '1 Million $ auf einmal auf dem Konto', goal: 1e6, of: (st) => st.money, money: true },
  { id: 'cash1b', g: 'money', t: 3, icon: '🏦', name: 'Milliardär', desc: '1 Milliarde $ auf einmal auf dem Konto', goal: 1e9, of: (st) => st.money, money: true },
  { id: 'cash1t', g: 'money', t: 3, icon: '🛸', name: 'Billionär', desc: '1 Billion $ auf einmal auf dem Konto', goal: 1e12, of: (st) => st.money, money: true },
  { id: 'throw', g: 'money', icon: '🗑️', name: 'Volle Ladung', desc: 'Mit einem einzigen Wurf 10.000 $ in den Schacht geworfen', goal: 1e4, of: cnt('throw'), money: true },
  { id: 'throw1b', g: 'money', t: 2, icon: '🌠', name: 'Goldregen', desc: 'Mit einem einzigen Wurf 1 Milliarde $ in den Schacht geworfen', goal: 1e9, of: cnt('throw'), money: true },
  // Graden
  { id: 'psa10', g: 'grade', icon: '🔟', name: 'Makellos', desc: 'Selbst eine PSA 10 gegradet', goal: 1, of: cnt('psa10') },
  { id: 'psa100', g: 'grade', t: 2, icon: '🏅', name: 'Perfektionist', desc: '100-mal selbst eine PSA 10 gegradet', goal: 100, of: cnt('psa10') },
  // Laden und Helfer
  { id: 'crew1', g: 'shop', icon: '🤝', name: 'Erste Hilfe', desc: 'Den ersten Helfer eingestellt', goal: 1, of: crewSize },
  { id: 'crew25', g: 'shop', t: 2, icon: '👥', name: 'Kleiner Betrieb', desc: '25 Helfer gleichzeitig', goal: 25, of: crewSize },
  { id: 'crew50', g: 'shop', t: 3, icon: '🏟️', name: 'Volle Belegschaft', desc: '50 Helfer gleichzeitig', goal: 50, of: crewSize },
  { id: 'belt1', g: 'shop', icon: '➡️', name: 'Am laufenden Band', desc: 'Das erste Förderband gelegt', goal: 1, of: (st) => (st.belts || []).length },
  { id: 'belt20', g: 'shop', t: 2, icon: '🏭', name: 'Logistik-Genie', desc: '20 Förderbänder gleichzeitig', goal: 20, of: (st) => (st.belts || []).length },
  { id: 'hyper', g: 'shop', t: 3, icon: '🚄', name: 'Lichtgeschwindigkeit', desc: 'Förderbänder bis zum Hyper-Band ausgebaut', goal: 4, of: (st) => levelOf(st, 'bandstufe') },
  { id: 'tools', g: 'shop', icon: '🧰', name: 'Werkzeugkasten', desc: 'Staubsauger und mechanische Hand gleichzeitig besessen', goal: 1, of: cnt('tools') },
  { id: 'scrap', g: 'shop', icon: '🔧', name: 'Platz da!', desc: 'Ein leeres Regal verschrottet', goal: 1, of: (st) => Object.values(st.scrapped || {}).reduce((a, l) => a + (l ? l.length : 0), 0) },
  { id: 'keys', g: 'shop', t: 2, icon: '🗝️', name: 'Alle Gamechanger', desc: 'Jeden Gamechanger mindestens einmal gekauft, egal in welcher Schicht', goal: KEYS.length, of: everBought(KEYS) },
  { id: 'allup', g: 'shop', t: 3, icon: '🛒', name: 'Einmal alles, bitte', desc: 'Alle Upgrades gekauft: jedes aus dem Upgrade-Menü samt Einrichtung mindestens einmal, egal in welcher Schicht', goal: BUYABLE.length, of: everBought(BUYABLE) },
  // Etagen (je eine pro neuer Etage)
  ...FLOORS.slice(1).map((fl, i) => ({
    id: `floor${i + 1}`, g: 'floor', icon: ['🪜', '🛗', '🏙️', '🕸️'][i] || '🏢', name: ['Treppe rauf', 'Höher hinaus', 'Fast ganz oben', 'Unterm Dach'][i] || fl.name,
    desc: `${fl.name} freigeschaltet`, goal: i + 1, t: i >= 2 ? 2 : 1, of: (st) => st.reached || 0, raw: true,
  })),
  { id: 'empty', g: 'floor', t: 3, icon: '🧹', name: 'Ausverkauft', desc: 'Jedes Pack auf allen fünf Etagen geöffnet', goal: 1, of: (st, x) => (x.left === 0 ? 1 : 0) },
  // Sammeln
  { id: 'album1', g: 'album', icon: '📖', name: 'Erste Seite', desc: 'Die erste Karte ins Sammelalbum gelegt', goal: 1, of: binderSize },
  { id: 'foil', g: 'album', icon: '🌟', name: 'Glanzstück', desc: 'Eine Foil-Karte ins Album gelegt', goal: 1, of: (st) => (Object.values(st.binder || {}).some((e) => e && e.foil) ? 1 : 0) },
  { id: 'cards500', g: 'album', icon: '🗂️', name: 'Sammlung wächst', desc: '500 verschiedene Karten im Album', goal: 500, of: albumCards },
  { id: 'cards2500', g: 'album', t: 2, icon: '🗃️', name: 'Archivar', desc: '2.500 verschiedene Karten im Album', goal: 2500, of: albumCards },
  { id: 'set1', g: 'album', t: 2, icon: '🏅', name: 'Erstes komplettes Set', desc: 'Jede Karte eines Magic-Sets im Album', goal: 1, of: (st) => albumStats(st).sets },
  { id: 'setfloor', g: 'album', t: 2, icon: '🏢', name: 'Etage gesammelt', desc: 'Alle Sets einer Etage komplett im Album', goal: 1, of: (st) => (albumStats(st).floor ? 1 : 0) },
  { id: 'set10', g: 'album', t: 3, icon: '🏆', name: 'Zehn Sets', desc: '10 Magic-Sets komplett im Album', goal: 10, of: (st) => albumStats(st).sets },
  { id: 'albumfull', g: 'album', t: 3, icon: '📚', name: 'Komplettes Album', desc: 'Jeden Album-Platz gefüllt, auch alle Special Arts', goal: albumSlots(), of: binderSize },
  // Commander-Decks (Deckbau [L]): ohne Geldbelohnung, damit die Balance unberührt bleibt (Marius 18.12.)
  { id: 'deck1', g: 'deck', noReward: true, icon: '🃏', name: 'Erstes Commander-Deck', desc: 'Ein legales Commander-Deck aus Album-Karten gebaut', goal: 1, of: (st) => legalDecks(st).length },
  { id: 'deck3', g: 'deck', noReward: true, icon: '🗄️', name: 'Deckbauer', desc: 'Drei legale Commander-Decks gleichzeitig', goal: 3, of: (st) => legalDecks(st).length },
  { id: 'deck5c', g: 'deck', noReward: true, icon: '🌈', name: 'Alle fünf Farben', desc: 'Ein legales Deck mit einem fünffarbigen Commander', goal: 1, of: (st) => (legalDecks(st).some((d) => idOf(CARDS[d.cmd]).size === 5) ? 1 : 0) },
  { id: 'deck99', g: 'deck', noReward: true, secret: true, icon: '🏔️', name: 'Ohne Standardländer', desc: 'Ein legales Deck ganz ohne Standardländer: 99 Karten aus dem Album', goal: 1, of: (st) => (legalDecks(st).some((d) => Object.values(d.basics).every((n) => !n)) ? 1 : 0) },
  // Schichtende
  { id: 'shift1', g: 'shift', icon: '🌙', name: 'Feierabend', desc: 'Die erste Schicht beendet', goal: 1, of: (st) => (st.perm && st.perm.shifts) || 0 },
  { id: 'shift10', g: 'shift', t: 2, icon: '🦉', name: 'Alter Hase', desc: '10 Schichten mit neuer Erfahrung beendet', goal: 10, of: (st) => (st.perm && (st.perm.xpShifts ?? st.perm.shifts)) || 0 },
  { id: 'perkmax', g: 'shift', t: 2, icon: '⭐', name: 'Meister seines Fachs', desc: 'Ein Dauerhaftes Upgrade mit mehreren Stufen auf die höchste Stufe gebracht', goal: 1, of: (st) => (PERKS.some((p) => p.max > 1 && perkMaxed(st, p)) ? 1 : 0) },
  { id: 'xp100', g: 'shift', t: 2, icon: '🎓', name: 'Berufserfahrung', desc: '100 Erfahrung gesammelt', goal: 100, of: (st) => (st.perm && st.perm.xp) || 0 },
  { id: 'comeback', g: 'shift', t: 2, icon: '🔁', name: 'Wieder ganz oben', desc: 'Nach einem Schichtende erneut bis zum Dachboden gekommen', goal: 1, of: cnt('atticAgain') },
  { id: 'perksall', g: 'shift', t: 3, icon: '🌟', name: 'Ausgelernt', desc: 'Alle Dauerhaften Upgrades auf der höchsten Stufe', goal: PERKS.length, of: (st) => PERKS.filter((p) => perkMaxed(st, p)).length },
  // Geheim
  { id: 'night', g: 'secret', t: 2, secret: true, icon: '🌃', name: 'Nachtschicht', desc: 'Zwischen Mitternacht und 4 Uhr Packs geöffnet', goal: 1, of: cnt('night') },
  { id: 'broke', g: 'secret', t: 2, secret: true, icon: '🪙', name: 'Pleite, aber glücklich', desc: 'Mit weniger als 1 $ auf dem Konto eine Mythic oder Special Art gezogen', goal: 1, of: cnt('broke') },
  { id: 'cat', g: 'secret', secret: true, icon: '🐈', name: 'Katzenfreund', desc: 'Arti 25-mal gestreichelt', goal: 25, of: cnt('cat') },
  // Abschluss
  // wird als Letzter geprüft; einmal erreicht bleibt er, auch wenn später neue Erfolge dazukommen
  { id: 'meta', g: 'end', final: true, icon: '👑', name: 'Alles erreicht', desc: 'Alle anderen Erfolge geschafft', get goal() { return OTHERS.length; }, of: (st) => OTHERS.filter((a) => st.ach && st.ach.got[a.id]).length },
];
const OTHERS = ACHIEVEMENTS.filter((a) => !a.final);
/** Belohnung je Stufe: mindestens min $, sonst dieser Anteil vom bisher am Schacht Verdienten (st.stats.earned). */
export const REWARD = { 1: { min: 100, share: 0.02 }, 2: { min: 1000, share: 0.05 }, 3: { min: 10000, share: 0.1 } };
/** Geldbelohnung für einen Erfolg, jetzt. Der Meta-Erfolg bringt kein Geld. */
export function achReward(st, a) {
  if (a.final || a.noReward) return 0;
  const r = REWARD[a.t || 1];
  return Math.round(Math.max(r.min, r.share * Math.max(0, (st.stats && st.stats.earned) || 0)));
}

export const achById = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

/** st.ach anlegen bzw. alte Spielstände ergänzen. */
export function ensureAch(st) {
  if (!st.ach || typeof st.ach !== 'object') st.ach = {};
  if (!st.ach.got || typeof st.ach.got !== 'object') st.ach.got = {};
  delete st.ach.got.grass; // bis 22.12. der letzte Erfolg, ersetzt durch „Alles erreicht“
  if (!st.ach.c || typeof st.ach.c !== 'object') st.ach.c = {};
  if (!st.ach.up || typeof st.ach.up !== 'object') st.ach.up = {};
  if (!st.ach.r || typeof st.ach.r !== 'object') st.ach.r = {};
  return st.ach;
}

/** Ereignis zählen: mode 'add' (dazuzählen) oder 'max' (Bestwert merken). */
export function achEvent(st, key, v = 1, mode = 'add') {
  const c = ensureAch(st).c;
  c[key] = mode === 'max' ? Math.max(c[key] || 0, v) : (c[key] || 0) + v;
}

/** Stand eines Erfolgs: { have, goal, done, share }. */
export function achProgress(st, a, x = { left: 1 }) {
  const done = !!ensureAch(st).got[a.id];
  const have = Math.max(0, Number(a.of(st, x)) || 0);
  return { have, goal: a.goal, done, share: done ? 1 : Math.min(1, have / a.goal) };
}

/**
 * Neu erreichte Erfolge eintragen und ihre Belohnung aufs Konto buchen (zählt nicht als „verdient“,
 * also nicht für Erfahrung oder Meilensteine). Rückgabe: { fresh: Liste der neuen, paid: Summe in $ }.
 */
export function checkAch(st, x = { left: 1 }) {
  const ach = ensureAch(st);
  for (const u of BUYABLE) if (levelOf(st, u.id) > 0) ach.up[u.id] = 1;
  const fresh = [];
  let paid = 0;
  for (const a of ACHIEVEMENTS) {
    if (ach.got[a.id]) continue;
    if ((Number(a.of(st, x)) || 0) >= a.goal) {
      ach.got[a.id] = Date.now();
      const r = achReward(st, a);
      if (r > 0) { ach.r[a.id] = r; st.money += r; paid += r; }
      fresh.push(a);
    }
  }
  return { fresh, paid };
}

export const achDone = (st) => ACHIEVEMENTS.filter((a) => ensureAch(st).got[a.id]).length;
