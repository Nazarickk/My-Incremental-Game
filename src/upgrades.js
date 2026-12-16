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

// Ausbaustufen der Förderbänder (Upgrade „Förderband-Ausbau“): jede Stufe ×1,6 Tempo und neuer Look.
export const BELT_TIERS = [
  { name: 'Gummiband', frame: 0x5b6472, edge: '#f2c230' },
  { name: 'Rollenband', frame: 0x3d6fb3, edge: '#9fd3ff' },
  { name: 'Express-Band', frame: 0x2f9a5a, edge: '#7dffb0' },
  { name: 'Turbo-Band', frame: 0xc9861f, edge: '#ffe066' },
  { name: 'Hyper-Band', frame: 0x8a3ad1, edge: '#ff7df0' },
];

export const UPGRADES = [
  // ---------- Einsammeln ----------
  { id: 'arme', cat: 'regal', name: 'Lange Arme', base: 5, factor: 1.38, max: 50, every: 25,
    desc: (s) => `${n0(s.grab)} Packs pro Griff`, next: (s, n) => `→ ${n0(n.grab)}` },
  { id: 'korb', cat: 'regal', name: 'Einkaufskorb', base: 30, factor: 1.8, max: 10,
    desc: (s) => `Tragen bis ${n0(s.carry)} Packs`, next: (s, n) => `→ ${n0(n.carry)}` },
  { id: 'sauger', cat: 'regal', key: true, name: 'Booster-Staubsauger', base: 2500, req: { opened: 1500 },
    desc: () => 'Maustaste am Regal gedrückt halten saugt Packs am laufenden Band ein, auch aus 6 m Entfernung.',
    next: () => '' },
  { id: 'saugkraft', cat: 'regal', name: 'Saugkraft', base: 2000, factor: 1.45, max: 40, every: 20, req: { up: ['sauger', 1] },
    desc: (s) => `${n0(s.vacuumRate)} Packs pro Sekunde`, next: (s, n) => `→ ${n0(n.vacuumRate)}` },
  { id: 'saugbeutel', cat: 'regal', name: 'XXL-Saugbeutel', base: 15000, factor: 3.2, max: 10, req: { up: ['sauger', 1] },
    desc: (s) => `Tragen ${x(s.bagMult, 0)}`, next: (s, n) => `→ ${x(n.bagMult, 0)}` },
  { id: 'reihenduese', cat: 'regal', key: true, name: 'Reihen-Düse', base: 20000000, req: { up: ['saugkraft', 20] },
    desc: () => 'Der Sauger zieht ganze Booster-Reihen auf einmal: Saugkraft und Griff ×5.', next: () => '' },

  // ---------- Hände ----------
  { id: 'beidhaendig', cat: 'haende', key: true, name: 'Beidhändig', base: 150, req: { opened: 100 },
    desc: () => 'Zwei Hände: doppelt so viele Packs pro Griff, doppelt so viele Packs gleichzeitig öffnen, doppelt so viel graden.',
    next: () => '' },
  { id: 'extrahand', cat: 'haende', name: 'Noch eine Hand', base: 60000, factor: 5, max: 6, req: { up: ['beidhaendig', 1] },
    desc: (s) => `${s.hands} Hände (alles in der Hand ${x(s.hands, 0)})`, next: (s, n) => `→ ${n.hands}` },
  { id: 'ausdauer', cat: 'haende', name: 'Klick-Ausdauer', base: 20, factor: 1.55, max: 20,
    desc: (s) => `Gedrückt halten wiederholt alle ${s.holdInterval.toFixed(3)} s`, next: (s, n) => `→ ${n.holdInterval.toFixed(3)} s` },
  { id: 'handschuh', cat: 'haende', key: true, name: 'Autoklick-Handschuh', base: 40000, req: { up: ['ausdauer', 5] },
    desc: () => 'Du musst nicht mehr klicken: Wo du hinschaust, wird automatisch gegriffen, geöffnet und gegradet.',
    next: () => '' },

  // ---------- Öffnen ----------
  { id: 'finger', cat: 'oeffnen', name: 'Flinke Finger', base: 8, factor: 1.38, max: 40, every: 20,
    desc: (s) => `Aufreißen dauert ${s.openTime.toFixed(2)} s`, next: (s, n) => `→ ${n.openTime.toFixed(2)} s` },
  { id: 'messer', cat: 'oeffnen', name: 'Teppichmesser', base: 80, factor: 1.95, max: 10,
    desc: (s) => `${n0(s.parallel)} Pack(s) gleichzeitig in der Hand`, next: (s, n) => `→ ${n0(n.parallel)}` },
  { id: 'arm', cat: 'oeffnen', key: true, name: 'Mechanischer Öffner-Arm', base: 25000, req: { opened: 12000 },
    desc: () => 'Ein Greifarm an deiner Schulter reißt die Packs in deiner Hand von selbst auf. Du sammelst nur noch ein.',
    next: () => '' },
  { id: 'greifarme', cat: 'oeffnen', name: 'Weitere Greifarme', base: 150000, factor: 3, max: 8, req: { up: ['arm', 1] },
    desc: (s) => `+${s.extraArms * 2} Packs gleichzeitig`, next: (s, n) => `→ +${n.extraArms * 2}` },
  { id: 'stapel', cat: 'oeffnen', name: 'Stapelriss', base: 80000, factor: 2.8, max: 10, req: { up: ['messer', 4] },
    desc: (s) => `${s.packsPerRip} Packs pro Riss`, next: (s, n) => `→ ${n.packsPerRip}` },
  { id: 'doppelboden', cat: 'oeffnen', name: 'Doppelboden', base: 20000, factor: 2.1, max: 10, req: { opened: 8000 },
    desc: (s) => `${pct(s.bonusPack, 0)} Chance auf ein Bonus-Pack im Pack`, next: (s, n) => `→ ${pct(n.bonusPack, 0)}` },

  // ---------- Graden ----------
  { id: 'gradingtisch', cat: 'graden', key: true, name: 'Grading-Tisch', base: 300, req: { opened: 300 },
    desc: () => 'Schaltet die Grading-Station frei. Karten bekommen eine Note von 1 bis 10 und damit einen kleinen Wert-Multiplikator.',
    next: () => '' },
  { id: 'lupe', cat: 'graden', name: 'Lupe', base: 10, factor: 1.35, max: 50, every: 25, req: { up: ['gradingtisch', 1] },
    desc: (s) => `${n0(s.gradePerClick)} Karten pro Klick`, next: (s, n) => `→ ${n0(n.gradePerClick)}` },
  { id: 'lichtbox', cat: 'graden', name: 'Lichtbox', base: 80, factor: 1.6, max: 15, req: { up: ['gradingtisch', 1] },
    desc: (s) => `Notenbonus +${s.gradeBonus.toFixed(1)}`, next: (s, n) => `→ +${n.gradeBonus.toFixed(1)}` },
  { id: 'kalibrierung', cat: 'graden', name: 'Kalibrierte Waage', base: 40000, factor: 3, max: 5, req: { up: ['lichtbox', 5] },
    desc: (s) => `Mindestnote ${s.minGrade}`, next: (s, n) => `→ ${n.minGrade}` },
  { id: 'gemmint', cat: 'graden', name: 'Gem-Mint-Jäger', base: 10000, factor: 2.1, max: 10, req: { up: ['gradingtisch', 1], opened: 5000 },
    desc: (s) => `Note 10 ${x(s.tenMult, 2)}`, next: (s, n) => `→ ${x(n.tenMult, 2)}` },
  { id: 'notenskala', cat: 'graden', name: 'Strenge Skala', base: 20000, factor: 2.2, max: 10, req: { up: ['gradingtisch', 1], opened: 10000 },
    desc: (s) => `Jede Note über 5 zählt +${pct(s.gradeStep, 0)}`, next: (s, n) => `→ +${pct(n.gradeStep, 0)}` },


  // ---------- Schacht ----------
  { id: 'schacht', cat: 'schacht', name: 'Breiterer Schacht', base: 20, factor: 1.17, max: 60, every: 10,
    desc: (s) => `Wert ${x(s.valueMult)}`, next: (s, n) => `→ ${x(n.valueMult)}` },
  { id: 'grosseinwurf', cat: 'schacht', name: 'Großeinwurf', base: 2000, factor: 2, max: 10,
    desc: (s) => `Bonus für viele Karten auf einmal: bis +${pct(s.bulk * Math.log2(1 + 1000 / 15), 0)} bei 1.000 Karten`,
    next: (s, n) => `→ +${pct(n.bulk * Math.log2(1 + 1000 / 15), 0)}` },
  { id: 'sammler', cat: 'schacht', name: 'Sammlerbörse', base: 5000, factor: 1.95, max: 15, req: { opened: 3000 },
    desc: (s) => `Rares, Mythics und Special Arts ${x(s.rareMult)}`, next: (s, n) => `→ ${x(n.rareMult)}` },
  { id: 'auktion', cat: 'schacht', key: true, name: 'Auktionshaus', base: 2000000, req: { up: ['sammler', 8] },
    desc: () => 'Mythics und Special Arts werden versteigert statt verramscht: Wert ×2.', next: () => '' },

  // ---------- Glück ----------
  { id: 'socken', cat: 'glueck', name: 'Glückssocken', base: 60, factor: 1.45, max: 25,
    desc: (s) => `Mythic ${pct(s.mythic)}, Foil ${pct(s.foil)}`, next: (s, n) => `→ ${pct(n.mythic)}, ${pct(n.foil)}` },
  { id: 'sinn', cat: 'glueck', name: 'Sechster Sinn', base: 1500, factor: 1.75, max: 15,
    desc: (s) => `Special Art 1 zu ${n0(1 / s.special)}`, next: (s, n) => `→ 1 zu ${n0(1 / n.special)}` },
  { id: 'kleeblatt', cat: 'glueck', name: 'Vierblättriges Kleeblatt', base: 8000, factor: 2, max: 10, req: { opened: 2000 },
    desc: (s) => `${pct(s.extraRare, 0)} Chance auf eine zweite Rare`, next: (s, n) => `→ ${pct(n.extraRare, 0)}` },
  { id: 'goetterpack', cat: 'glueck', name: 'Götterpack', base: 300000, factor: 3, max: 5, req: { opened: 30000 },
    desc: (s) => `${pct(s.godPack, 2)} Chance: alle Karten Rare oder besser`, next: (s, n) => `→ ${pct(n.godPack, 2)}` },
  { id: 'straehne', cat: 'glueck', key: true, name: 'Glückssträhne', base: 800000, req: { up: ['socken', 15] },
    desc: () => 'Nach jedem Mythic oder Special Art haben die nächsten 10 Packs doppeltes Glück.', next: () => '' },

  // ---------- Helfer ----------
  { id: 'roboter', cat: 'auto', name: 'Regal-Roboter', base: 100, factor: 2.4, max: 10,
    desc: (s) => `${s.robots} Roboter bringen Packs zum Öffnungstisch`, next: (s, n) => `→ ${n.robots}` },
  { id: 'oeffner', cat: 'auto', name: 'NPC-Öffner', base: 150, factor: 2.4, max: 10,
    desc: (s) => `${s.openers} Helfer öffnen am Tisch`, next: (s, n) => `→ ${n.openers}` },
  { id: 'grader', cat: 'auto', name: 'NPC-Graderin', base: 250, factor: 2.4, max: 8, req: { up: ['gradingtisch', 1] },
    desc: (s) => `${s.graders} Graderinnen bewerten die Karten ihrer Station`, next: (s, n) => `→ ${n.graders}` },
  { id: 'bandstufe', cat: 'auto', name: 'Förderband-Ausbau', base: 5000, factor: 12, max: 4, req: { opened: 3000 },
    desc: (s) => `${BELT_TIERS[s.beltTier].name}: ${x(s.beltTierMult, 1)} Tempo`, next: (s, n) => `→ ${BELT_TIERS[n.beltTier].name} (${x(n.beltTierMult, 1)})` },
  { id: 'bandmotor', cat: 'auto', name: 'Förderband-Motor', base: 400, factor: 2.2, max: 15,
    desc: (s) => `Förderbänder laufen ${s.beltSpeed.toFixed(1).replace('.', ',')} m/s`, next: (s, n) => `→ ${n.beltSpeed.toFixed(1).replace('.', ',')} m/s` },
  // Tempo je Helferart (zusätzlich zur Kaffeemaschine, die alle schneller macht)
  { id: 'robotempo', cat: 'auto', name: 'Roboter-Turbo', base: 300, factor: 1.7, max: 25, every: 10, req: { up: ['roboter', 1] },
    desc: (s) => `Roboter fahren ${x(s.robotSpeed)}`, next: (s, n) => `→ ${x(n.robotSpeed)}` },
  { id: 'oeffnertempo', cat: 'auto', name: 'Öffner-Training', base: 350, factor: 1.7, max: 25, every: 10, req: { up: ['oeffner', 1] },
    desc: (s) => `Öffner reißen ${x(s.openerSpeed)} schneller auf`, next: (s, n) => `→ ${x(n.openerSpeed)}` },
  { id: 'gradertempo', cat: 'auto', name: 'Grading-Routine', base: 500, factor: 1.7, max: 25, every: 10, req: { up: ['grader', 1] },
    desc: (s) => `Graderinnen arbeiten ${x(s.graderSpeed)} schneller`, next: (s, n) => `→ ${x(n.graderSpeed)}` },
  { id: 'kaffee', cat: 'auto', name: 'Kaffeemaschine', base: 1500, factor: 1.6, max: 30, every: 15,
    desc: (s) => `Helfer-Tempo ${x(s.npcSpeed)}`, next: (s, n) => `→ ${x(n.npcSpeed)}` },
  { id: 'schulung', cat: 'auto', name: 'Schulung', base: 15000, factor: 2.2, max: 12, req: { opened: 5000 },
    desc: (s) => `Helfer schaffen ${x(s.npcCap, 1)} pro Arbeitsgang`, next: (s, n) => `→ ${x(n.npcCap, 1)}` },
  { id: 'nachtschicht', cat: 'auto', key: true, name: 'Nachtschicht', base: 150000, req: { up: ['roboter', 4] },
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
  const row = L('reihenduese') ? 5 : 1;
  const grab = (1 + L('arme')) * ms(L('arme'), 25) * hands * row;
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
    vacuumRate: vacuum ? 5 * (1 + 0.25 * L('saugkraft')) * ms(L('saugkraft'), 20) * hands * row : 0,
    reach: vacuum ? 6 : 3.4,
    // Hände
    hands,
    holdInterval: Math.max(0.02, 0.16 * Math.pow(0.86, L('ausdauer'))),
    autoHold: !!L('handschuh'),
    // Öffnen
    openTime: Math.max(0.05, 1.2 * Math.pow(0.95, L('finger')) / ms(L('finger'), 20)),
    parallel: (1 + L('messer')) * hands + 2 * extraArms,
    extraArms,
    autoOpen: !!L('arm'),
    packsPerRip: 1 + L('stapel'),
    bonusPack: 0.03 * L('doppelboden'),
    // Graden
    grading: !!L('gradingtisch'),
    gradePerClick: (5 + 5 * L('lupe')) * ms(L('lupe'), 25) * hands,
    gradeBonus: 0.3 * L('lichtbox'),
    minGrade: 1 + L('kalibrierung'),
    tenMult: 1.5 + 0.25 * L('gemmint'),
    gradeStep: 0.05 + 0.03 * L('notenskala'),
    // Schacht
    valueMult: 1 + 0.1 * L('schacht'),
    bulk: 0.015 * L('grosseinwurf'),
    rareMult: 1 + 0.1 * L('sammler'),
    chaseMult: L('auktion') ? 2 : 1,
    // Glück
    mythic: Math.min(0.4, 0.125 * (1 + 0.06 * L('socken'))),
    foil: Math.min(0.5, (1 / 6) * (1 + 0.06 * L('socken'))),
    special: (1 / 500) * (1 + 0.2 * L('sinn')),
    extraRare: Math.min(1, 0.05 * L('kleeblatt')),
    godPack: 0.001 * L('goetterpack'),
    streak: L('straehne') ? 10 : 0,
    // Helfer
    robots: L('roboter'),
    openers: L('oeffner'),
    graders: L('gradingtisch') ? L('grader') : 0,
    beltTier: Math.min(BELT_TIERS.length - 1, L('bandstufe')),
    beltTierMult: 1.6 ** L('bandstufe'),
    beltSpeed: 1.2 * (1 + 0.25 * L('bandmotor')) * 1.6 ** L('bandstufe'),
    npcSpeed: (1 + 0.15 * L('kaffee')) * ms(L('kaffee'), 15),
    npcCap,
    robotSpeed: (1 + 0.15 * L('robotempo')) * ms(L('robotempo'), 10),
    openerSpeed: (1 + 0.15 * L('oeffnertempo')) * ms(L('oeffnertempo'), 10),
    graderSpeed: (1 + 0.15 * L('gradertempo')) * ms(L('gradertempo'), 10),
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
