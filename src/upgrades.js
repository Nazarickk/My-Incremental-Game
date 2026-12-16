// Upgrade-System: alle Upgrade-Daten, Kosten, Freischaltungen und die daraus abgeleiteten Spielwerte.
// Die Spiellogik (main.js) liest nur das Ergebnis von derive(); neue Upgrades kommen hierher.
//
// Drei Arten von Upgrades:
//   • Stufen-Upgrades: viele Stufen, Kosten steigen je Stufe um `factor`.
//     Mit `every` verdoppelt sich die Wirkung an jedem Meilenstein (z. B. Stufe 10, 20, 30 …).
//   • Gamechanger (`key: true`): eine Stufe, teuer, ändern den Spielablauf (Staubsauger, Öffner-Arm …).
//   • Freischaltung über `req`: erst sichtbar kaufbar, wenn genug Packs geöffnet oder andere Upgrades gekauft sind.

export const CATEGORIES = [
  { id: 'regal', name: 'Einsammeln', icon: '📦' },
  { id: 'haende', name: 'Hände', icon: '✋' },
  { id: 'oeffnen', name: 'Öffnen', icon: '✂️' },
  { id: 'graden', name: 'Graden', icon: '🔍' },
  { id: 'schacht', name: 'Schacht', icon: '💰' },
  { id: 'glueck', name: 'Glück', icon: '🍀' },
  { id: 'auto', name: 'Helfer', icon: '🤖' },
];

const pct = (v, d = 1) => `${(v * 100).toFixed(d)} %`;
const x = (v, d = 2) => `×${v.toFixed(d)}`;
const n0 = (v) => new Intl.NumberFormat('de-DE').format(Math.round(v));

export const UPGRADES = [
  // ---------- Einsammeln ----------
  { id: 'arme', cat: 'regal', name: 'Lange Arme', base: 4, factor: 1.18, max: 50, every: 10,
    desc: (s) => `${n0(s.grab)} Packs pro Griff`, next: (s, n) => `→ ${n0(n.grab)}` },
  { id: 'korb', cat: 'regal', name: 'Einkaufskorb', base: 25, factor: 1.45, max: 10,
    desc: (s) => `Tragen bis ${n0(s.carry)} Packs`, next: (s, n) => `→ ${n0(n.carry)}` },
  { id: 'sauger', cat: 'regal', key: true, name: 'Booster-Staubsauger', base: 300, req: { opened: 100 },
    desc: () => 'Maustaste am Regal gedrückt halten saugt Packs am laufenden Band ein, auch aus 6 m Entfernung.',
    next: () => '' },
  { id: 'saugkraft', cat: 'regal', name: 'Saugkraft', base: 120, factor: 1.2, max: 40, every: 10, req: { up: ['sauger', 1] },
    desc: (s) => `${n0(s.vacuumRate)} Packs pro Sekunde`, next: (s, n) => `→ ${n0(n.vacuumRate)}` },
  { id: 'saugbeutel', cat: 'regal', name: 'XXL-Saugbeutel', base: 900, factor: 2.4, max: 10, req: { up: ['sauger', 1] },
    desc: (s) => `Tragen ${x(s.bagMult, 0)}`, next: (s, n) => `→ ${x(n.bagMult, 0)}` },
  { id: 'reihenduese', cat: 'regal', key: true, name: 'Reihen-Düse', base: 30000, req: { up: ['saugkraft', 15] },
    desc: () => 'Der Sauger zieht ganze Booster-Reihen auf einmal: Saugkraft und Griff ×10.', next: () => '' },

  // ---------- Hände ----------
  { id: 'beidhaendig', cat: 'haende', key: true, name: 'Beidhändig', base: 80, req: { opened: 40 },
    desc: () => 'Zwei Hände: doppelt so viele Packs pro Griff, doppelt so viele Packs gleichzeitig öffnen, doppelt so viel graden.',
    next: () => '' },
  { id: 'extrahand', cat: 'haende', name: 'Noch eine Hand', base: 3000, factor: 3, max: 6, req: { up: ['beidhaendig', 1] },
    desc: (s) => `${s.hands} Hände (alles in der Hand ${x(s.hands, 0)})`, next: (s, n) => `→ ${n.hands}` },
  { id: 'ausdauer', cat: 'haende', name: 'Klick-Ausdauer', base: 15, factor: 1.3, max: 20,
    desc: (s) => `Gedrückt halten wiederholt alle ${s.holdInterval.toFixed(3)} s`, next: (s, n) => `→ ${n.holdInterval.toFixed(3)} s` },
  { id: 'handschuh', cat: 'haende', key: true, name: 'Autoklick-Handschuh', base: 1500, req: { up: ['ausdauer', 5] },
    desc: () => 'Du musst nicht mehr klicken: Wo du hinschaust, wird automatisch gegriffen, geöffnet und gegradet.',
    next: () => '' },

  // ---------- Öffnen ----------
  { id: 'finger', cat: 'oeffnen', name: 'Flinke Finger', base: 6, factor: 1.16, max: 40, every: 10,
    desc: (s) => `Aufreißen dauert ${s.openTime.toFixed(2)} s`, next: (s, n) => `→ ${n.openTime.toFixed(2)} s` },
  { id: 'messer', cat: 'oeffnen', name: 'Teppichmesser', base: 60, factor: 1.55, max: 12,
    desc: (s) => `${n0(s.parallel)} Pack(s) gleichzeitig in der Hand`, next: (s, n) => `→ ${n0(n.parallel)}` },
  { id: 'arm', cat: 'oeffnen', key: true, name: 'Mechanischer Öffner-Arm', base: 600, req: { opened: 250 },
    desc: () => 'Ein Greifarm an deiner Schulter reißt die Packs in deiner Hand von selbst auf. Du sammelst nur noch ein.',
    next: () => '' },
  { id: 'greifarme', cat: 'oeffnen', name: 'Weitere Greifarme', base: 2500, factor: 2.2, max: 8, req: { up: ['arm', 1] },
    desc: (s) => `+${s.extraArms * 2} Packs gleichzeitig`, next: (s, n) => `→ +${n.extraArms * 2}` },
  { id: 'stapel', cat: 'oeffnen', name: 'Stapelriss', base: 900, factor: 1.9, max: 10, req: { up: ['messer', 4] },
    desc: (s) => `${s.packsPerRip} Packs pro Riss`, next: (s, n) => `→ ${n.packsPerRip}` },
  { id: 'doppelboden', cat: 'oeffnen', name: 'Doppelboden', base: 350, factor: 1.5, max: 10, req: { opened: 400 },
    desc: (s) => `${pct(s.bonusPack, 0)} Chance auf ein Bonus-Pack im Pack`, next: (s, n) => `→ ${pct(n.bonusPack, 0)}` },

  // ---------- Graden ----------
  { id: 'gradingtisch', cat: 'graden', key: true, name: 'Grading-Tisch', base: 200, req: { opened: 60 },
    desc: () => 'Schaltet die Grading-Station frei. Karten bekommen eine Note von 1 bis 10 und damit einen kleinen Wert-Multiplikator.',
    next: () => '' },
  { id: 'lupe', cat: 'graden', name: 'Lupe', base: 5, factor: 1.15, max: 50, every: 10, req: { up: ['gradingtisch', 1] },
    desc: (s) => `${n0(s.gradePerClick)} Karten pro Klick`, next: (s, n) => `→ ${n0(n.gradePerClick)}` },
  { id: 'lichtbox', cat: 'graden', name: 'Lichtbox', base: 40, factor: 1.3, max: 15, req: { up: ['gradingtisch', 1] },
    desc: (s) => `Notenbonus +${s.gradeBonus.toFixed(1)}`, next: (s, n) => `→ +${n.gradeBonus.toFixed(1)}` },
  { id: 'kalibrierung', cat: 'graden', name: 'Kalibrierte Waage', base: 800, factor: 2, max: 5, req: { up: ['lichtbox', 5] },
    desc: (s) => `Mindestnote ${s.minGrade}`, next: (s, n) => `→ ${n.minGrade}` },
  { id: 'gemmint', cat: 'graden', name: 'Gem-Mint-Jäger', base: 500, factor: 1.7, max: 10, req: { up: ['gradingtisch', 1], opened: 500 },
    desc: (s) => `Note 10 ${x(s.tenMult, 2)}`, next: (s, n) => `→ ${x(n.tenMult, 2)}` },
  { id: 'notenskala', cat: 'graden', name: 'Strenge Skala', base: 1200, factor: 1.8, max: 10, req: { up: ['gradingtisch', 1], opened: 800 },
    desc: (s) => `Jede Note über 5 zählt +${pct(s.gradeStep, 0)}`, next: (s, n) => `→ +${pct(n.gradeStep, 0)}` },
  { id: 'rohrpost', cat: 'graden', key: true, name: 'Rohrpost', base: 20000, req: { up: ['gradingtisch', 1], opened: 2500 },
    desc: () => 'Gegradete Karten schießen per Rohr direkt in den Schacht. Kein Laufen mehr zum Schacht.', next: () => '' },

  // ---------- Schacht ----------
  { id: 'schacht', cat: 'schacht', name: 'Breiterer Schacht', base: 20, factor: 1.17, max: 60, every: 10,
    desc: (s) => `Wert ${x(s.valueMult)}`, next: (s, n) => `→ ${x(n.valueMult)}` },
  { id: 'grosseinwurf', cat: 'schacht', name: 'Großeinwurf', base: 150, factor: 1.4, max: 10,
    desc: (s) => `Bonus für viele Karten auf einmal: bis +${pct(s.bulk * Math.log2(1 + 1000 / 15), 0)} bei 1.000 Karten`,
    next: (s, n) => `→ +${pct(n.bulk * Math.log2(1 + 1000 / 15), 0)}` },
  { id: 'sammler', cat: 'schacht', name: 'Sammlerbörse', base: 250, factor: 1.5, max: 15, req: { opened: 300 },
    desc: (s) => `Rares, Mythics und Special Arts ${x(s.rareMult)}`, next: (s, n) => `→ ${x(n.rareMult)}` },
  { id: 'auktion', cat: 'schacht', key: true, name: 'Auktionshaus', base: 12000, req: { up: ['sammler', 5] },
    desc: () => 'Mythics und Special Arts werden versteigert statt verramscht: Wert ×4.', next: () => '' },

  // ---------- Glück ----------
  { id: 'socken', cat: 'glueck', name: 'Glückssocken', base: 40, factor: 1.22, max: 25,
    desc: (s) => `Mythic ${pct(s.mythic)}, Foil ${pct(s.foil)}`, next: (s, n) => `→ ${pct(n.mythic)}, ${pct(n.foil)}` },
  { id: 'sinn', cat: 'glueck', name: 'Sechster Sinn', base: 150, factor: 1.45, max: 15,
    desc: (s) => `Special Art 1 zu ${n0(1 / s.special)}`, next: (s, n) => `→ 1 zu ${n0(1 / n.special)}` },
  { id: 'kleeblatt', cat: 'glueck', name: 'Vierblättriges Kleeblatt', base: 300, factor: 1.55, max: 10, req: { opened: 200 },
    desc: (s) => `${pct(s.extraRare, 0)} Chance auf eine zweite Rare`, next: (s, n) => `→ ${pct(n.extraRare, 0)}` },
  { id: 'goetterpack', cat: 'glueck', name: 'Götterpack', base: 2000, factor: 2, max: 5, req: { opened: 1500 },
    desc: (s) => `${pct(s.godPack, 2)} Chance: alle Karten Rare oder besser`, next: (s, n) => `→ ${pct(n.godPack, 2)}` },
  { id: 'straehne', cat: 'glueck', key: true, name: 'Glückssträhne', base: 6000, req: { up: ['socken', 10] },
    desc: () => 'Nach jedem Mythic oder Special Art haben die nächsten 10 Packs doppeltes Glück.', next: () => '' },

  // ---------- Helfer ----------
  { id: 'roboter', cat: 'auto', name: 'Regal-Roboter', base: 60, factor: 1.8, max: 10,
    desc: (s) => `${s.robots} Roboter bringen Packs zum Öffnungstisch`, next: (s, n) => `→ ${n.robots}` },
  { id: 'oeffner', cat: 'auto', name: 'NPC-Öffner', base: 100, factor: 1.8, max: 10,
    desc: (s) => `${s.openers} Helfer öffnen am Tisch`, next: (s, n) => `→ ${n.openers}` },
  { id: 'grader', cat: 'auto', name: 'NPC-Graderin', base: 150, factor: 1.8, max: 8, req: { up: ['gradingtisch', 1] },
    desc: (s) => `${s.graders} Grader holen und bewerten Karten`, next: (s, n) => `→ ${n.graders}` },
  { id: 'werfer', cat: 'auto', name: 'Schacht-Helfer', base: 220, factor: 1.9, max: 5,
    desc: (s) => `${s.runners} Helfer werfen Karten ein`, next: (s, n) => `→ ${n.runners}` },
  { id: 'kaffee', cat: 'auto', name: 'Kaffeemaschine', base: 300, factor: 1.3, max: 30, every: 10,
    desc: (s) => `Helfer-Tempo ${x(s.npcSpeed)}`, next: (s, n) => `→ ${x(n.npcSpeed)}` },
  { id: 'schulung', cat: 'auto', name: 'Schulung', base: 400, factor: 1.6, max: 12, req: { opened: 500 },
    desc: (s) => `Helfer schaffen ${x(s.npcCap, 1)} pro Arbeitsgang`, next: (s, n) => `→ ${x(n.npcCap, 1)}` },
  { id: 'nachtschicht', cat: 'auto', key: true, name: 'Nachtschicht', base: 3000, req: { up: ['roboter', 2] },
    desc: () => 'Helfer arbeiten weiter, während du weg bist: bis 12 statt 2 Stunden.', next: () => '' },
];

export const byId = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const maxOf = (u) => (u.key ? 1 : u.max);

export function upgradeCost(u, lvl) {
  return Math.ceil(u.base * Math.pow(u.factor || 1, lvl));
}

/** Kosten und Anzahl für bis zu `want` Stufen (Infinity = so viele wie bezahlbar). */
export function bulkCost(u, lvl, money, want) {
  let n = 0, cost = 0;
  const max = maxOf(u);
  while (lvl + n < max && n < want) {
    const c = upgradeCost(u, lvl + n);
    if (want === Infinity && cost + c > money) break;
    cost += c; n++;
  }
  return { n, cost };
}

/** Freigeschaltet? `ctx` = { opened, levels } */
export function isUnlocked(u, ctx) {
  const r = u.req;
  if (!r) return true;
  if (r.opened && ctx.opened < r.opened) return false;
  if (r.up && (ctx.levels[r.up[0]] || 0) < r.up[1]) return false;
  return true;
}

export function reqText(u) {
  const r = u.req || {};
  const parts = [];
  if (r.up) parts.push(`${byId[r.up[0]].name}${maxOf(byId[r.up[0]]) > 1 ? ` Stufe ${r.up[1]}` : ''}`);
  if (r.opened) parts.push(`${n0(r.opened)} Packs geöffnet`);
  return parts.join(' + ');
}

/** Nächster Meilenstein eines Stufen-Upgrades, oder null. */
export function nextMilestone(u, lvl) {
  if (!u.every) return null;
  const m = (Math.floor(lvl / u.every) + 1) * u.every;
  return m <= u.max ? m : null;
}

const ms = (lvl, every) => 2 ** Math.floor(lvl / every);

/** Aus den gekauften Stufen alle Spielwerte berechnen. */
export function derive(levels) {
  const L = (id) => levels[id] || 0;
  const hands = L('beidhaendig') ? 2 + L('extrahand') : 1;
  const row = L('reihenduese') ? 10 : 1;
  const grab = (1 + L('arme')) * ms(L('arme'), 10) * hands * row;
  const vacuum = !!L('sauger');
  const bagMult = 2 ** L('saugbeutel');
  const extraArms = L('greifarme');
  const npcCap = 1 + 0.5 * L('schulung');
  return {
    // Einsammeln
    grab,
    carry: Math.max(grab, (10 + 15 * L('korb') + 2 * L('arme')) * bagMult * hands),
    bagMult,
    vacuum,
    vacuumRate: vacuum ? 4 * (1 + 0.5 * L('saugkraft')) * ms(L('saugkraft'), 10) * hands * row : 0,
    reach: vacuum ? 6 : 3.4,
    // Hände
    hands,
    holdInterval: Math.max(0.02, 0.16 * Math.pow(0.86, L('ausdauer'))),
    autoHold: !!L('handschuh'),
    // Öffnen
    openTime: Math.max(0.02, 1.2 * Math.pow(0.93, L('finger')) / ms(L('finger'), 10)),
    parallel: (1 + L('messer')) * hands + 2 * extraArms,
    extraArms,
    autoOpen: !!L('arm'),
    packsPerRip: 1 + 2 * L('stapel'),
    bonusPack: 0.03 * L('doppelboden'),
    // Graden
    grading: !!L('gradingtisch'),
    gradePerClick: (5 + 5 * L('lupe')) * ms(L('lupe'), 10) * hands,
    gradeBonus: 0.3 * L('lichtbox'),
    minGrade: 1 + L('kalibrierung'),
    tenMult: 1.5 + 0.35 * L('gemmint'),
    gradeStep: 0.05 + 0.03 * L('notenskala'),
    directToChute: !!L('rohrpost'),
    // Schacht
    valueMult: (1 + 0.1 * L('schacht')) * ms(L('schacht'), 10),
    bulk: 0.03 * L('grosseinwurf'),
    rareMult: 1 + 0.2 * L('sammler'),
    chaseMult: L('auktion') ? 4 : 1,
    // Glück
    mythic: Math.min(0.6, 0.125 * (1 + 0.12 * L('socken'))),
    foil: Math.min(0.85, (1 / 6) * (1 + 0.12 * L('socken'))),
    special: (1 / 500) * (1 + 0.35 * L('sinn')),
    extraRare: Math.min(1, 0.1 * L('kleeblatt')),
    godPack: 0.0025 * L('goetterpack'),
    streak: L('straehne') ? 10 : 0,
    // Helfer
    robots: L('roboter'),
    openers: L('oeffner'),
    graders: L('gradingtisch') ? L('grader') : 0,
    runners: L('werfer'),
    npcSpeed: (1 + 0.2 * L('kaffee')) * ms(L('kaffee'), 10),
    npcCap,
    offlineHours: L('nachtschicht') ? 12 : 2,
  };
}

/** Werte während einer Glückssträhne: doppeltes Glück. */
export function luckyStats(s) {
  return {
    ...s,
    mythic: Math.min(0.9, s.mythic * 2),
    foil: Math.min(0.95, s.foil * 2),
    special: s.special * 2,
    extraRare: Math.min(1, s.extraRare * 2),
    godPack: s.godPack * 2,
  };
}

/** Note 1–10 → Wert-Multiplikator. Bewusst klein: Note 5 = ×1, jede Note darüber + gradeStep, 10 = tenMult. */
export function gradeMult(g, s) {
  if (g >= 10) return s.tenMult;
  return Math.max(0.6, 1 + (g - 5) * s.gradeStep);
}

/** Bonus für viele Karten auf einmal im Schacht. */
export function bulkMult(n, s) {
  return 1 + s.bulk * Math.log2(1 + n / 15);
}
