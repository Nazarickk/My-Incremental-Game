// Joker-Karten: Spielregeln zum Sammeln, nur für die laufende Schicht.
//
// Bei Etagen-Fortschritt, erledigten Chef-Aufträgen und Riesen-Boostern gibt es einen Joker-Draft: 1 aus 3 Karten wählen.
// Joker liegen in wenigen Plätzen (slotsOf), dieselbe Karte noch einmal gezogen steigt eine Stufe (bis MAX_LEVEL).
// Ein Schichtende räumt sie weg: Jede Schicht bekommt so einen anderen Schwerpunkt.
//
// Ein Joker wirkt auf eine von drei Arten:
//   stat(s, l)   ändert Spielwerte direkt (nach derive() und den Dauerhaften Upgrades, siehe main.js setBoost)
//   open(c, l)   Faktor auf Karten aus selbst geöffneten Packs, c = { rips } (Risse hintereinander)
//   cash(c, l)   Faktor auf einen Einwurf, c = { fill, byPlayer, done, petted }. `luck: true` = mit Zufall, mit c.roll (0..1)

export const MAX_LEVEL = 5;
export const BASE_SLOTS = 3;

const pct = (v) => `${Math.round(v * 100)} %`;
const x = (v) => `×${(Math.round(v * 100) / 100).toLocaleString('de-DE')}`;
/** alles, was man selbst macht */
function manual(s, f) {
  for (const k of ['grab', 'vacuumRate', 'parallel']) s[k] *= f;
  for (const k of ['handCap', 'vacuumCap', 'carry', 'mechCap', 'gradePerClick']) if (s[k]) s[k] = Math.max(1, Math.round(s[k] * f));
}

export const JOKERS = [
  // ---- Common ----
  { id: 'massenware', r: 'C', icon: '📚', name: 'Massenware', val: (l) => 1.6 + 0.6 * l, desc: (v) => `Commons und Uncommons sind ${x(v)} wert`,
    stat: (s, l, v) => { s.commonMult *= v; s.uncommonMult *= v; } },
  { id: 'handarbeiter', r: 'C', icon: '✊', name: 'Handarbeiter', val: (l) => 1.2 + 0.3 * l, desc: (v) => `Alles von Hand ${x(v)}, dafür Helfer 20 % langsamer`,
    stat: (s, l, v) => { manual(s, v); s.npcSpeed *= 0.8; } },
  { id: 'schichtleiter', r: 'C', icon: '📣', name: 'Schichtleiter', val: (l) => 1.1 + 0.15 * l, desc: (v) => `Helfer ${x(v)} so schnell, dafür deine Hände 20 % langsamer`,
    stat: (s, l, v) => { s.npcSpeed *= v; manual(s, 0.8); } },
  { id: 'vollladung', r: 'C', icon: '🎒', name: 'Volle Ladung', val: (l) => 1.1 + 0.2 * l, desc: (v) => `Einwurf mit mindestens 80 % vollem Rucksack: ${x(v)}`,
    cash: (c, l, v) => (c.byPlayer && c.fill >= 0.8 ? v : 1) },
  { id: 'schwerlast', r: 'C', icon: '🏋️', name: 'Schwerlast', val: (l) => 1.2 + 0.4 * l, desc: (v) => `Rucksack fasst ${x(v)}, du läufst 10 % langsamer`,
    stat: (s, l, v) => { s.bagCap = Math.round(s.bagCap * v); s.walkMult *= 0.9; } },
  { id: 'rennschuhe', r: 'C', icon: '👟', name: 'Rennschuhe', val: (l) => 0.15 + 0.1 * l, desc: (v) => `Du läufst ${pct(v)} schneller`,
    stat: (s, l, v) => { s.walkMult *= 1 + v; } },
  { id: 'adrenalin', r: 'C', icon: '💉', name: 'Adrenalin', val: (l) => 0.2 + 0.2 * l, desc: (v) => `MADNESS lädt ${pct(v)} schneller auf`,
    stat: (s, l, v) => { s.madFill *= 1 + v; } },
  { id: 'liebling', r: 'C', icon: '🍎', name: 'Liebling vom Chef', val: (l) => 1.25 + 0.35 * l, desc: (v) => `Chef-Aufträge zahlen ${x(v)}`,
    stat: (s, l, v) => { s.questMult *= v; } },
  // ---- Uncommon ----
  { id: 'serientaeter', r: 'U', icon: '🔥', name: 'Serientäter', val: (l) => 0.2 + 0.2 * l, desc: (v) => `Jeder Riss in Folge macht deine Karten 1 % wertvoller, bis +${pct(v)}`,
    open: (c, l, v) => 1 + Math.min(v, 0.01 * c.rips) },
  { id: 'alles', r: 'U', icon: '🎲', name: 'Alles oder Nichts', val: (l) => 2 + 0.3 * l, desc: (v) => `Jeder eigene Einwurf: halbe-halbe ${x(v)} oder nur ×0,5`, luck: true,
    cash: (c, l, v) => (!c.byPlayer ? 1 : c.roll == null ? 1 : c.roll < 0.5 ? v : 0.5) },
  { id: 'aufraeumer', r: 'U', icon: '🧹', name: 'Aufräumer', val: (l) => 0.3 + 0.25 * l, desc: (v) => `Je leerer die Etage, desto wertvoller die Karten: bis +${pct(v)}`,
    cash: (c, l, v) => 1 + v * c.done },
  { id: 'jagdfieber', r: 'U', icon: '🏹', name: 'Jagdfieber', val: (l) => 1.3 + 0.4 * l, desc: (v) => `Mythics sind ${x(v)} wert und kommen etwas öfter`,
    stat: (s, l, v) => { s.mythicMult *= v; s.mythic = Math.min(0.6, s.mythic + 0.01 * l); } },
  { id: 'folie', r: 'U', icon: '🪩', name: 'Foliensammler', val: (l) => 0.05 + 0.05 * l, desc: (v, l) => `Foil-Chance +${pct(v)}, Foils sind ${x(1.5 + 0.5 * l)} wert`,
    stat: (s, l, v) => { s.foil = Math.min(0.9, s.foil + v); s.foilMult *= 1.5 + 0.5 * l; } },
  { id: 'perfekt', r: 'U', icon: '🔍', name: 'Perfektionist', need: 'grading', val: (l) => 0.4 + 0.3 * l, desc: (v) => `Bessere Noten, und eine glatte 10 zählt zusätzlich +${pct(v)}`,
    stat: (s, l, v) => { s.gradeBonus += 0.3 * l; s.tenMult += v; } },
  { id: 'koffein', r: 'U', icon: '☕', name: 'Koffeinschock', val: (l) => 2 + 2 * l, desc: (v) => `MADNESS dauert ${v} Sekunden länger`,
    stat: (s, l, v) => { s.madLen += v; } },
  { id: 'regalraeumer', r: 'U', icon: '🧺', name: 'Regalräumer', val: (l) => 0.04 + 0.04 * l, desc: (v) => `Nimmst du das letzte Pack aus einem Regal, lädt MADNESS um ${pct(v)}`,
    stat: (s, l, v) => { s.shelfMad += v; } },
  // ---- Rare ----
  { id: 'goldnase', r: 'R', icon: '🥇', name: 'Goldnase', val: (l) => 1.25 + 0.25 * l, desc: (v) => `Goldene Regale kommen ${x(v)} so oft, goldene Packs zählen ${x(v)}`,
    stat: (s, l, v) => { s.goldRate *= v; s.goldMult *= v; } },
  { id: 'katzenfreund', r: 'R', icon: '🐈', name: 'Katzenfreund', val: (l) => 0.2 + 0.15 * l, desc: (v) => `Arti streicheln: 60 s lang +${pct(v)} Kartenwert. Sie bringt öfter Geschenke`,
    stat: (s) => { s.giftRate *= 2; }, cash: (c, l, v) => (c.petted ? 1 + v : 1) },
  { id: 'doppelgaenger', r: 'R', icon: '👯', name: 'Doppelgänger', val: (l) => 0.05 + 0.05 * l, desc: (v) => `+${pct(v)} Chance auf ein Bonus-Pack im Pack`,
    stat: (s, l, v) => { s.bonusPack += v; } },
  { id: 'wahnsinn', r: 'R', icon: '🌀', name: 'Purer Wahnsinn', val: (l) => 1.2 + 0.2 * l, desc: (v) => `Während MADNESS sind Karten noch einmal ${x(v)} wert`,
    stat: (s, l, v) => { s.madValue *= v; } },
  // ---- Mythic ----
  { id: 'goetterfunke', r: 'M', icon: '⚡', name: 'Götterfunke', val: (l) => 0.004 + 0.004 * l, desc: (v, l) => `+${(v * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 })} % Götterpacks, Special Arts ${x(1 + 0.5 * l)} so oft`,
    stat: (s, l, v) => { s.godPack += v; s.special *= 1 + 0.5 * l; } },
  { id: 'blaupause', r: 'M', icon: '📘', name: 'Blaupause', copy: true, val: (l) => l, desc: (v) => `Kopiert den Joker links daneben (höchstens Stufe ${v})` },
];
export const jokerById = Object.fromEntries(JOKERS.map((j) => [j.id, j]));
export const RARITY_LABEL = { C: 'Common', U: 'Uncommon', R: 'Rare', M: 'Mythic' };
export const jokerText = (j, l) => j.desc(j.val(l), l);

/** Wirksame Joker in Reihenfolge: Blaupause wird durch eine Kopie ihres linken Nachbarn ersetzt. */
export function active(jokers) {
  const out = [];
  (jokers || []).forEach((e, i) => {
    const j = jokerById[e.id];
    if (!j) return;
    if (!j.copy) { out.push({ j, l: e.l }); return; }
    const left = jokers[i - 1], lj = left && jokerById[left.id];
    if (lj && !lj.copy) out.push({ j: lj, l: Math.min(e.l, left.l), copy: true });
  });
  return out;
}

/** Grundwerte für alles, was Joker und Etagen-Regeln ändern können. */
export function playBase(s) {
  return Object.assign(s, { madLen: 15, madFill: 1, madValue: 1.5, questMult: 1, goldRate: 1, goldMult: 4, giftRate: 1, eventRate: 1, foilMult: 1, shelfMad: 0 });
}
export function applyJokers(s, jokers) {
  for (const { j, l } of active(jokers)) if (j.stat) j.stat(s, l, j.val(l));
  return s;
}
/** Faktor der Joker auf selbst geöffnete Karten. */
export function openFactor(jokers, c) {
  let m = 1;
  for (const { j, l } of active(jokers)) if (j.open) m *= j.open(c, l, j.val(l));
  return m;
}
/** Faktor der Joker auf einen Einwurf. Ohne `roll` (0..1) bleiben Glücks-Joker außen vor (Vorschau am Schacht). */
export function cashFactor(jokers, c) {
  let m = 1;
  for (const { j, l } of active(jokers)) if (j.cash) m *= j.cash(c, l, j.val(l));
  return m;
}
export const hasLuck = (jokers) => active(jokers).some((a) => a.j.luck);

/** Joker-Plätze: 3, mit dem 1. und dem 3. Stock je einer mehr, dazu das Dauerhafte Upgrade „Weites Hemd“. */
export const slotsOf = (reached, perk = 0) => BASE_SLOTS + (reached >= 1 ? 1 : 0) + (reached >= 3 ? 1 : 0) + perk;

const WEIGHT = { C: 10, U: 6, R: 3, M: 1.2 };
const WEIGHT_BOSS = { C: 3, U: 6, R: 5, M: 3 };
/** Drei verschiedene Joker zur Wahl. Volle Reihe: vorhandene Joker kommen öfter, damit man sie steigern kann. */
export function rollOffer(jokers, { boss = false, slots = 3, grading = false, rnd = Math.random } = {}) {
  const w = boss ? WEIGHT_BOSS : WEIGHT;
  const full = jokers.length >= slots;
  const pool = JOKERS.map((j) => {
    const own = jokers.find((e) => e.id === j.id);
    if ((own && own.l >= MAX_LEVEL) || (j.need === 'grading' && !grading) || (j.copy && !jokers.length)) return null;
    return { id: j.id, w: w[j.r] * (own ? (full ? 3.5 : 1.5) : 1) };
  }).filter(Boolean);
  const out = [];
  while (out.length < 3 && pool.length) {
    let r = rnd() * pool.reduce((a, p) => a + p.w, 0), i = 0;
    while (i < pool.length - 1 && (r -= pool[i].w) > 0) i++;
    out.push(pool.splice(i, 1)[0].id);
  }
  return out;
}
/** Joker nehmen: neu, Stufe +1, oder `replace` (Platz) austauschen. Rückgabe: 'new' | 'up' | 'swap' | null (kein Platz). */
export function takeJoker(jokers, id, slots, replace = -1) {
  const own = jokers.find((e) => e.id === id);
  if (own) { if (own.l >= MAX_LEVEL) return null; own.l++; return 'up'; }
  if (jokers.length < slots) { jokers.push({ id, l: 1 }); return 'new'; }
  if (replace >= 0 && replace < jokers.length) { jokers[replace] = { id, l: 1 }; return 'swap'; }
  return null;
}
