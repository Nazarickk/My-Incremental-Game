// Spielspaß-Schicht über der Grundschleife: MADNESS-Leiste, Chef-Aufträge, Joker-Drafts, Riesen-Booster und die Regeln
// der Etagen. Nur Zahlen und Regeln (läuft auch in Node, siehe scripts/balance-sim.mjs), Anzeige in playui.js,
// 3D und Ereignisse im Laden in events.js. Alles liegt in st.play und beginnt mit jeder Schicht neu.
import { MAX_LEVEL, jokerById } from './jokers.js';

export const DRAFT_AT = [0.15, 0.5, 0.85]; // Joker-Draft bei diesem Anteil jeder Etage …
export const BOSS_AT = [0.3, 0.7]; // … und ein Riesen-Booster bei diesem
export const QUESTS_PER_DRAFT = 8;
export const MAD = { speed: 2.5, hands: 2, npc: 2, walk: 1.35, extend: 0.5, extendMax: 8 };

/** Regel je Etage (Erdgeschoss: keine, dort lernt man das Spiel kennen). */
export const FLOOR_RULES = [
  null,
  { icon: '🪩', name: 'Foil-Fieber', desc: 'Foils kommen hier doppelt so oft und zählen doppelt', apply: (s) => { s.foil = Math.min(0.9, s.foil * 2); s.foilMult *= 2; } },
  { icon: '⚡', name: 'Hochspannung', desc: 'MADNESS lädt hier 60 % schneller auf und dauert 3 Sekunden länger', apply: (s) => { s.madFill *= 1.6; s.madLen += 3; } },
  { icon: '🥇', name: 'Goldrausch', desc: 'Hier ist ständig was los: Ereignisse kommen fast doppelt so oft', apply: (s) => { s.eventRate *= 1.8; } },
  { icon: '👻', name: 'Geisterstunde', desc: 'Zwischen den verstaubten Kisten spukt es: Special Arts doppelt so oft', apply: (s) => { s.special = Math.min(0.5, s.special * 2); } },
];

// ---------- Mottos ----------
/** Zu Beginn jeder Schicht (ab der zweiten) und beim ersten Betreten jeder neuen Etage: 1 aus 3, gilt bis zum nächsten Motto. */
export const MOTTOS = [
  { id: 'hand', icon: '✊', name: 'Handmade', plus: 'Alles von Hand ×1,8', minus: 'Helfer nur halb so schnell', apply: (s) => { for (const k of ['grab', 'vacuumRate', 'parallel', 'handCap', 'vacuumCap', 'carry', 'mechCap', 'gradePerClick']) if (s[k]) s[k] = Math.max(1, Math.round(s[k] * 1.8)); s.npcSpeed *= 0.5; } },
  { id: 'robo', icon: '🤖', name: 'Roboter-Revolution', plus: 'Helfer ×1,7 so schnell', minus: 'Deine Hände 40 % langsamer', apply: (s) => { for (const k of ['grab', 'vacuumRate', 'parallel', 'mechCap', 'gradePerClick']) if (s[k]) s[k] = Math.max(1, Math.round(s[k] * 0.6)); s.npcSpeed *= 1.7; } },
  { id: 'foil', icon: '🪩', name: 'Foil-Festival', plus: 'Foils ×2 so oft und ×2 wert', minus: 'Alle Karten 15 % weniger wert', apply: (s) => { s.foil = Math.min(0.9, s.foil * 2); s.foilMult *= 2; s.valueMult *= 0.85; } },
  { id: 'chaos', icon: '🎪', name: 'Chaos-Tag', plus: 'Ereignisse doppelt so oft und ×1,5 bezahlt', minus: 'Aufträge zahlen nur die Hälfte', apply: (s) => { s.eventRate *= 2; s.eventPay *= 1.5; s.questMult *= 0.5; } },
  { id: 'spar', icon: '🏷️', name: 'Räumungsverkauf', plus: 'Upgrades und Einrichtung 30 % billiger', minus: 'Alle Karten 10 % weniger wert', apply: (s) => { s.costMult *= 0.7; s.valueMult *= 0.9; } },
  { id: 'rausch', icon: '⚡', name: 'Vollgas-Schicht', plus: 'MADNESS lädt ×1,7 so schnell und macht Karten noch wertvoller', minus: 'Außerhalb von MADNESS Karten 15 % weniger wert', apply: (s) => { s.madFill *= 1.7; s.valueMult *= 0.85; s.madValue *= 1.45; } },
  { id: 'party', icon: '🃏', name: 'Joker-Party', plus: 'Ein Joker-Platz mehr und sofort ein Draft', minus: 'Ereignisse nur halb so oft', apply: (s) => { s.slotBonus += 1; s.eventRate *= 0.5; } },
  { id: 'chef', icon: '👔', name: 'Chef im Haus', plus: 'Aufträge zahlen ×2,5', minus: 'MADNESS lädt 30 % langsamer', apply: (s) => { s.questMult *= 2.5; s.madFill *= 0.7; } },
];
export const mottoById = Object.fromEntries(MOTTOS.map((m) => [m.id, m]));
export function applyMotto(s, p) { const m = mottoById[p.motto]; if (m) m.apply(s); return s; }
/** Drei Mottos zur Wahl, das laufende ist nicht dabei. */
export function rollMottos(p, rnd = Math.random) {
  const pool = MOTTOS.map((m) => m.id).filter((id) => id !== p.motto), out = [];
  while (out.length < 3) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return out;
}

export const newPlay = () => ({
  motto: null, mottoOffer: null, mottoFloor: 0, turbo: 0,
  jokers: [], drafts: 0, bossDrafts: 0, offer: null, rerolls: 0,
  quests: [], qDone: 0, qId: 0, tut: 0,
  charge: 0, mad: 0, madExt: 0, luck: 0, petted: 0,
  claimed: {}, boss: 0, income: 0, rate: 0, nextEvent: 45,
});
export function ensurePlay(st) {
  st.play = Object.assign(newPlay(), st.play && typeof st.play === 'object' ? st.play : {});
  const p = st.play;
  if (!Array.isArray(p.jokers)) p.jokers = [];
  if (!Array.isArray(p.quests)) p.quests = [];
  p.jokers = p.jokers.filter((e) => e && jokerById[e.id]).map((e) => ({ id: e.id, l: Math.max(1, Math.min(MAX_LEVEL, e.l | 0)) }));
  if (p.offer && !(Array.isArray(p.offer.ids) && p.offer.ids.length && p.offer.ids.every((id) => jokerById[id]))) p.offer = null;
  p.quests = p.quests.filter((q) => q && q.goal > 0 && (q.tut ? TUTORIAL[q.step] : QUESTS[q.type]));
  if (p.motto && !mottoById[p.motto]) p.motto = null;
  if (p.mottoOffer && !(Array.isArray(p.mottoOffer) && p.mottoOffer.length && p.mottoOffer.every((id) => mottoById[id]))) p.mottoOffer = null;
  if (!p.claimed || typeof p.claimed !== 'object') p.claimed = {};
  return p;
}
/** Neue Schicht: alles auf Anfang, die Einführung kommt nicht noch einmal. Dafür liegt schon ein Joker-Draft bereit. */
export const shiftPlay = (old) => ({ ...newPlay(), tut: (old && old.tut) || 0, drafts: 1, mottoOffer: rollMottos({}) });

// ---------- Fortschritt einer Etage: Drafts und Riesen-Booster ----------
/** Neu erreichte Marken der Etage f. Rückgabe: { drafts, bosses }, schon Abgeholtes zählt nicht noch einmal. */
export function claimMarks(p, f, done) {
  const n = DRAFT_AT.filter((v) => done >= v).length, b = BOSS_AT.filter((v) => done >= v).length;
  const had = p.claimed[f] || [0, 0];
  const out = { drafts: Math.max(0, n - had[0]), bosses: Math.max(0, b - had[1]) };
  if (out.drafts || out.bosses) p.claimed[f] = [Math.max(n, had[0]), Math.max(b, had[1])];
  return out;
}

// ---------- MADNESS ----------
/** Laden (Anteil 0..1). Während MADNESS läuft, lädt nichts. Rückgabe: true, wenn die Leiste gerade voll wurde. */
export function chargeMad(p, v, fill = 1) {
  if (p.mad > 0 || p.charge >= 1) return false;
  p.charge = Math.min(1, p.charge + v * fill);
  return p.charge >= 1;
}
export function startMad(p, len) {
  if (p.mad > 0 || p.charge < 1) return false;
  p.mad = len; p.madExt = 0; p.charge = 0;
  return true;
}
/** Treffer ab Mythic verlängern eine laufende MADNESS ein bisschen. */
export function extendMad(p) {
  if (p.mad <= 0 || p.madExt >= MAD.extendMax) return false;
  p.mad += MAD.extend; p.madExt += MAD.extend;
  return true;
}
export const TURBO_SECS = 60;
export function applyMad(s, p) {
  if (p.turbo > 0) { s.npcSpeed *= 2; s.beltCap *= 2; s.beltSpeed *= 1.5; } // Helfer-Turbo (Glücksrad, eingefangener Roboter)
  if (!(p.mad > 0)) return s;
  s.openTime = Math.max(0.02, s.openTime / MAD.speed);
  if (s.mechTime) s.mechTime = Math.max(0.05, s.mechTime / MAD.speed);
  s.holdInterval = Math.max(0.012, s.holdInterval / MAD.hands);
  s.grabInterval /= MAD.hands;
  s.vacuumRate *= MAD.hands;
  s.npcSpeed *= MAD.npc;
  s.beltCap *= MAD.npc; s.beltSpeed *= MAD.npc;
  s.walkMult *= MAD.walk;
  s.valueMult *= s.madValue;
  return s;
}

// ---------- Tempo messen (für Aufträge und Belohnungen, die mitwachsen) ----------
/** Gleitende Mittel: Einnahmen je Sekunde und selbst geöffnete Packs je Sekunde. */
export function measure(p, dt, earned, packs) {
  const mix = (old, v, tau) => old + (v / dt - old) * (1 - Math.exp(-dt / tau));
  p.income = mix(p.income, earned, 150);
  p.rate = mix(p.rate, packs, 90);
}
/** Geld im Gegenwert von `secs` Sekunden Einnahmen, mit Untergrenze für den Anfang. */
export const worth = (p, secs, floorValue = 1) => Math.round(Math.max(secs * 0.6 * floorValue, secs * p.income));

/** Schöne runde Zahl in der Nähe von v. */
export function nice(v) {
  if (v < 10) return Math.max(1, Math.round(v));
  const e = 10 ** Math.floor(Math.log10(v)), m = v / e;
  return Math.round(([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a))) * e);
}

// ---------- Chef-Aufträge ----------
const n0 = (v) => Math.round(v).toLocaleString('de-DE');
/** Einführung: die ersten Aufträge in fester Reihenfolge. `pay` in $. Danach gibt es den ersten Joker-Draft. */
export const TUTORIAL = [
  { type: 'grab', goal: 5, pay: 5, text: () => 'Nimm 5 Packs aus einem Regal (Klick)' },
  { type: 'open', goal: 5, pay: 20, text: () => 'Reiß 5 Packs auf (R / Rechtsklick)' },
  { type: 'cash', goal: 1, pay: 40, text: () => 'Wirf deine Karten in den Schacht (das große Fallrohr)' },
  { type: 'buy', goal: 2, pay: 60, text: () => 'Kauf 2 Upgrades [U]' },
];
/**
 * Auftragsarten. goal(c) = Ziel oder 0 (gerade nicht sinnvoll), secs = Belohnung in Sekunden Einnahmen.
 * c = { p, S, floor, reached, sets, setName(i), bagValue, shelfPacks, openers, quests }
 */
export const QUESTS = {
  open: { icon: '📦', secs: 60, goal: (c) => nice(Math.max(15, c.p.rate * 80)), text: (q) => `Reiß ${n0(q.goal)} Packs selbst auf` },
  set: { icon: '🎯', secs: 100, goal: (c) => (c.sets.length > 1 ? nice(Math.max(8, c.p.rate * 25)) : 0), pick: (c, rnd) => c.sets[Math.floor(rnd() * c.sets.length)],
    text: (q, c) => `Öffne ${n0(q.goal)} Packs aus „${c.setName(q.set)}“ (Regale beachten)` },
  streak: { icon: '🔥', secs: 60, max: true, goal: (c) => (c.p.rate > 0.3 ? Math.min(60, 20 + 10 * c.reached) : 0), text: (q) => `Reiß ${q.goal}-mal hintereinander auf, ohne Pause` },
  haul: { icon: '🎒', secs: 80, goal: (c) => (c.bagValue > 0 ? nice(c.bagValue * 0.9) : 0), max: true, text: (q, c) => `Wirf auf einmal Karten für ${c.money(q.goal)} ein` },
  mythic: { icon: '💎', secs: 70, goal: (c) => (c.p.rate > 0.1 && c.p.rate < 40 ? nice(Math.max(2, c.p.rate * c.S.mythic * 70)) : 0), text: (q) => `Zieh ${n0(q.goal)} Mythics selbst` },
  shelf: { icon: '🧺', secs: 90, goal: (c) => (c.shelfPacks < c.p.rate * 90 ? Math.max(1, Math.min(8, Math.round((c.p.rate * 90) / c.shelfPacks))) : 0),
    text: (q) => (q.goal > 1 ? `Nimm das letzte Pack aus ${q.goal} Regalen` : 'Räum ein Regal bis aufs letzte Pack leer') },
  grade: { icon: '🔍', secs: 60, goal: (c) => (c.S.grading ? nice(Math.max(60, c.p.rate * 15 * 60)) : 0), text: (q) => `Grade ${n0(q.goal)} Karten von Hand` },
  madness: { icon: '⚡', secs: 90, goal: () => 1, text: () => 'Löse MADNESS aus' },
  madhaul: { icon: '🌀', secs: 110, goal: (c) => (c.reached >= 1 || c.p.qDone >= 6 ? 1 : 0), text: () => 'Wirf Karten ein, während MADNESS läuft' },
  helpers: { icon: '🤖', secs: 60, goal: (c) => (c.openers > 0 && c.helperRate > 0.2 ? nice(c.helperRate * 90) : 0), text: (q) => `Lass deine Öffner ${n0(q.goal)} Packs öffnen` },
  buy: { icon: '🛒', secs: 45, goal: (c) => (c.reached < 3 ? 4 : 0), text: (q) => `Kauf ${q.goal} Upgrade-Stufen` },
  cat: { icon: '🐈', secs: 40, goal: () => 1, text: () => 'Streichle Arti, die Ladenkatze' },
};
export const ACTIVE_QUESTS = 3;
let lastTypes = [];
/** Einen neuen Auftrag würfeln (nicht die Art eines laufenden oder der letzten drei). */
export function rollQuest(c, rnd = Math.random) {
  const p = c.p;
  const used = new Set([...p.quests.map((q) => q.type), ...lastTypes]);
  let types = Object.keys(QUESTS).filter((t) => !used.has(t) && QUESTS[t].goal(c) > 0);
  if (!types.length) types = ['open'];
  const type = types[Math.floor(rnd() * types.length)], Q = QUESTS[type];
  lastTypes = [...lastTypes, type].slice(-3);
  const q = { id: ++p.qId, type, goal: Q.goal(c), have: 0, secs: Q.secs };
  if (Q.pick) q.set = Q.pick(c, rnd);
  return q;
}
/** Laufende Aufträge auffüllen. In der Einführung gibt es immer nur einen. */
export function fillQuests(c, rnd) {
  const p = c.p;
  if (p.tut < TUTORIAL.length) {
    const t = TUTORIAL[p.tut];
    if (!p.quests.some((q) => q.tut)) p.quests = [{ id: ++p.qId, type: t.type, goal: t.goal, have: 0, tut: 1, step: p.tut }];
    return;
  }
  while (p.quests.length < ACTIVE_QUESTS) p.quests.push(rollQuest(c, rnd));
}
export const questText = (q, c) => (q.tut ? TUTORIAL[q.step] || TUTORIAL[0] : QUESTS[q.type] || QUESTS.open).text(q, c);
export const questIcon = (q) => (q.tut ? '🎓' : (QUESTS[q.type] || QUESTS.open).icon);
/** Ereignis an die Aufträge melden. `x.set` = Magic-Set. Rückgabe: gerade fertig gewordene Aufträge. */
export function questEvent(p, type, n = 1, x = {}) {
  const done = [];
  for (const q of p.quests) {
    if (q.done || q.type !== type) continue;
    if (type === 'set' && q.set !== x.set) continue;
    q.have = !q.tut && QUESTS[type] && QUESTS[type].max ? Math.max(q.have, n) : q.have + n;
    if (q.have >= q.goal) { q.have = q.goal; q.done = 1; done.push(q); }
  }
  return done;
}
/** Fertigen Auftrag abrechnen. Rückgabe: { pay, draft } (draft: ein Joker-Draft wurde fällig). */
export function settleQuest(p, q, S, floorValue) {
  p.quests = p.quests.filter((y) => y !== q);
  if (q.tut) {
    p.tut = q.step + 1;
    const last = p.tut >= TUTORIAL.length;
    if (last) p.drafts++;
    return { pay: TUTORIAL[q.step].pay, draft: last };
  }
  p.qDone++;
  const draft = p.qDone % QUESTS_PER_DRAFT === 0;
  if (draft) p.drafts++;
  return { pay: Math.round(worth(p, q.secs, floorValue) * S.questMult), draft };
}
