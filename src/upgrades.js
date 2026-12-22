// Upgrade-System: alle Upgrade-Daten, Kosten, Freischaltungen und die daraus abgeleiteten Spielwerte.
// Die Spiellogik (main.js) liest nur das Ergebnis von derive(); neue Upgrades kommen hierher.
//
// Drei Arten von Upgrades:
//   • Stufen-Upgrades: viele Stufen, Kosten steigen je Stufe um `factor`.
//     Mit `every` verdoppelt sich die Wirkung an jedem Meilenstein (z. B. Stufe 10, 20, 30 …).
//   • Gamechanger (`key: true`): eine Stufe, teuer, ändern den Spielablauf (Staubsauger, Öffner-Arm …).
//   • Freischaltung über `req`: erst sichtbar kaufbar, wenn genug Packs geöffnet, andere Upgrades gekauft
//     oder eine Etage erreicht ist (`floor`: 1 = 1. Stock … 4 = Dachboden).
//
// Etagen-Fortschritt: Im Erdgeschoss liegt der Fokus auf Handarbeit (Hände, Staubsauger, mechanische Hand).
// Helfer, Tempo-Upgrades und Einrichtung gibt es schon dort, aber mit niedrigen Obergrenzen (`caps`):
// caps[f] = höchste Stufe, solange Etage f die höchste erreichte ist. Stufen über der EG-Grenze kosten
// je Etage ×FLOOR_PRICE mehr (die Karten sind dort ja auch mehr wert). Jede Etage bringt außerdem neue
// Handarbeit-Upgrades. Gekaufte Upgrades bleiben beim Etagenwechsel erhalten.
// Gekaufte Upgrades bleiben beim Etagenwechsel erhalten.

export const CATEGORIES = [
  { id: 'regal', name: 'Einsammeln', icon: '📦' },
  { id: 'haende', name: 'Hände', icon: '✋' },
  { id: 'oeffnen', name: 'Öffnen', icon: '✂️' },
  { id: 'graden', name: 'Graden', icon: '🔍' },
  { id: 'schacht', name: 'Schacht', icon: '💰' },
  { id: 'glueck', name: 'Glück', icon: '🍀' },
  { id: 'auto', name: 'Helfer', icon: '🤖' },
  { id: 'meile', name: 'Meilensteine', icon: '🏆' },
  // Reiter „Stockwerke“: Etagen-Upgrades oben, darunter die Übersicht aller Etagen (ui.js renderFloors)
  { id: 'etagen', name: 'Stockwerke', icon: '🏢' },
];

const pct = (v, d = 1) => `${(v * 100).toFixed(d)} %`;
const x = (v, d = 2) => `×${v.toFixed(d)}`;
const fmtX = (v) => (v < 10 ? v.toFixed(2).replace('.', ',') : n0(v));
const n0 = (v) => new Intl.NumberFormat('de-DE').format(Math.round(v));

// Ausbaustufen der Förderbänder (Upgrade „Förderband-Ausbau“): jede Stufe ×1,6 Tempo und neuer Look.
// Band-Typen: cap = so viele Karten pro Sekunde trägt ein Band höchstens (Marius 2026-12-18: Bänder haben eine Kapazität,
// mehr Stationen zum Schacht über Merger und bessere Band-Typen)
export const BELT_TIERS = [
  { name: 'Gummiband', frame: 0x5b6472, edge: '#f2c230', cap: 2300 },
  { name: 'Rollenband', frame: 0x3d6fb3, edge: '#9fd3ff', cap: 30000 },
  { name: 'Express-Band', frame: 0x2f9a5a, edge: '#7dffb0', cap: 800000 },
  { name: 'Turbo-Band', frame: 0xc9861f, edge: '#ffe066', cap: 10000000 },
  { name: 'Hyper-Band', frame: 0x8a3ad1, edge: '#ff7df0', cap: 150000000 },
];

export const UPGRADES = [
  // ---------- Einsammeln ----------
  { id: 'arme', cat: 'regal', name: 'Lange Arme', base: 5, factor: 1.38, max: 50, every: 30,
    desc: (s) => `${n0(s.grab)} Packs pro Griff`, next: (s, n) => `→ ${n0(n.grab)}` },
  { id: 'sauger', cat: 'regal', key: true, name: 'Booster-Staubsauger', base: 1000, req: { opened: 1500 },
    desc: () => 'Neues Werkzeug (Mausrad oder Taste 2): Maustaste am Regal gedrückt halten saugt Packs ein, 1,5-mal so schnell wie deine Hände und aus 6 m Entfernung. Aufreißen kann der Sauger nicht.',
    next: () => '' },
  { id: 'saugkraft', cat: 'regal', name: 'Saugkraft', base: 300, factor: 1.45, max: 40, req: { up: ['sauger', 1] },
    desc: (s) => `${n0(s.vacuumRate)} Packs pro Sekunde (Hände ${x(s.vacuumFactor, 1)})`, next: (s, n) => `→ ${n0(n.vacuumRate)}` },
  { id: 'saugbeutel', cat: 'regal', name: 'XXL-Saugbeutel', base: 4000, factor: 2.5, max: 10, req: { up: ['sauger', 1] },
    desc: (s) => `Saugbeutel fasst ${n0(s.vacuumCap)} Packs (Hand ×${fmtX(s.bagMult)})`, next: (s, n) => `→ ${n0(n.vacuumCap)}` },
  { id: 'laufschuhe', cat: 'regal', name: 'Laufschuhe', base: 100000, factor: 1.8, max: 10, req: { floor: 1 },
    desc: (s) => `Lauftempo ${x(s.walkMult, 1)}`, next: (s, n) => `→ ${x(n.walkMult, 1)}` },
  { id: 'saugrohr', cat: 'regal', name: 'Verlängertes Saugrohr', base: 2000, factor: 1.6, max: 8, req: { up: ['sauger', 1] },
    desc: (s) => `Saugt aus ${s.vacuumReach.toFixed(1).replace('.', ',')} m Entfernung`, next: (s, n) => `→ ${n.vacuumReach.toFixed(1).replace('.', ',')} m` },
  { id: 'industriesauger', cat: 'regal', name: 'Industriesauger', base: 400000, factor: 2.6, max: 10, req: { up: ['sauger', 1], floor: 1 },
    desc: (s) => `Saugkraft ×${fmtX(s.vacuumBoost)} (Etage 1. Stock)`, next: (s, n) => `→ ×${fmtX(n.vacuumBoost)}` },
  { id: 'reihenduese', cat: 'regal', key: true, name: 'Reihen-Düse', base: 20000000, req: { up: ['saugkraft', 20], floor: 2 },
    desc: () => 'Der Sauger zieht ganze Booster-Reihen auf einmal: Saugkraft und Griff ×2.', next: () => '' },
  { id: 'turbine', cat: 'regal', name: 'Turbinen-Sauger', base: 5e9, factor: 3, max: 10, req: { up: ['sauger', 1], floor: 3 },
    desc: (s) => `Saugkraft und Saugbeutel ×${fmtX(s.turbine)}`, next: (s, n) => `→ ×${fmtX(n.turbine)}` },
  { id: 'schwarzesloch', cat: 'regal', name: 'Schwarzes-Loch-Sauger', base: 2e12, factor: 3.5, max: 10, req: { up: ['turbine', 5], floor: 4 },
    desc: (s) => `Saugkraft und Saugbeutel ×${fmtX(s.blackHole)}`, next: (s, n) => `→ ×${fmtX(n.blackHole)}` },

  // ---------- Hände ----------
  // Handgröße (früher „Einkaufskorb“, gleiche ID für alte Spielstände): wie viele Packs du in der Hand halten kannst
  { id: 'korb', cat: 'haende', name: 'Handgröße', base: 30, factor: 1.8, max: 30, every: 10,
    desc: (s) => `Bis zu ${n0(s.handCap)} Packs in der Hand`, next: (s, n) => `→ ${n0(n.handCap)}` },
  // Rucksack: so viele Karten trägst du, bevor du am Schacht (oder Grading-Tisch) verkaufen musst
  { id: 'rucksack', cat: 'haende', name: 'Rucksack', base: 15, factor: 2, max: 40,
    desc: (s) => `Rucksack fasst ${n0(s.bagCap)} Karten`, next: (s, n) => `→ ${n0(n.bagCap)}` },
  { id: 'trekking', cat: 'haende', name: 'Trekkingrucksack', base: 3e5, factor: 3, max: 10, req: { up: ['rucksack', 10], floor: 1 },
    desc: (s) => `Rucksack ×${fmtX(s.trekking)} (${n0(s.bagCap)} Karten)`, next: (s, n) => `→ ×${fmtX(n.trekking)}` },
  { id: 'bodenlos', cat: 'haende', name: 'Bodenloser Rucksack', base: 5e9, factor: 3.5, max: 10, req: { up: ['trekking', 5], floor: 3 },
    desc: (s) => `Rucksack ×${fmtX(s.bottomless)} (${n0(s.bagCap)} Karten)`, next: (s, n) => `→ ×${fmtX(n.bottomless)}` },
  { id: 'beidhaendig', cat: 'haende', key: true, name: 'Beidhändig', base: 150, req: { opened: 100 },
    desc: () => 'Zwei Hände: doppelt so viele Packs pro Griff, doppelt so viele Packs gleichzeitig öffnen, doppelt so viel graden.',
    next: () => '' },
  { id: 'extrahand', cat: 'haende', name: 'Noch eine Hand', base: 60000, factor: 5, max: 6, req: { up: ['beidhaendig', 1] },
    desc: (s) => `${s.hands} Hände (alles in der Hand ${x(s.hands, 0)})`, next: (s, n) => `→ ${n.hands}` },
  { id: 'ausdauer', cat: 'haende', name: 'Klick-Ausdauer', base: 20, factor: 1.55, max: 20,
    desc: (s) => `Gedrückt halten wiederholt alle ${s.holdInterval.toFixed(3)} s, Aufreißen von Hand ×${fmtX(s.holdBoost)}`, next: (s, n) => `→ ${n.holdInterval.toFixed(3)} s` },
  { id: 'schnellgriff', cat: 'haende', name: 'Schnellgriff', base: 5e6, factor: 2, max: 10, req: { up: ['beidhaendig', 1], floor: 2 },
    desc: (s) => `Greifen und Tragen ×${fmtX(s.quickGrab)}`, next: (s, n) => `→ ×${fmtX(n.quickGrab)}` },
  { id: 'meisterhaende', cat: 'haende', name: 'Meisterhände', base: 2e8, factor: 2.2, max: 10, req: { up: ['schnellgriff', 3], floor: 3 },
    desc: (s) => `Alles von Hand ×${fmtX(s.master)}: Greifen, Saugen, Öffnen, Graden`, next: (s, n) => `→ ×${fmtX(n.master)}` },
  { id: 'goetterhaende', cat: 'haende', name: 'Götterhände', base: 1e10, factor: 2.4, max: 10, req: { up: ['meisterhaende', 3], floor: 4 },
    desc: (s) => `Alles von Hand noch einmal ×${fmtX(s.divine)}`, next: (s, n) => `→ ×${fmtX(n.divine)}` },
  { id: 'handschuh', cat: 'haende', key: true, name: 'Autoklick-Handschuh', base: 40000, req: { up: ['ausdauer', 5], floor: 1 },
    desc: () => 'Du musst nicht mehr klicken: Wo du hinschaust, wird automatisch gegriffen, geöffnet und gegradet.',
    next: () => '' },

  // ---------- Öffnen ----------
  { id: 'finger', cat: 'oeffnen', name: 'Flinke Finger', base: 8, factor: 1.5, max: 40, every: 20,
    desc: (s) => `Aufreißen dauert ${s.openTime.toFixed(2)} s`, next: (s, n) => `→ ${n.openTime.toFixed(2)} s` },
  { id: 'messer', cat: 'oeffnen', name: 'Teppichmesser', base: 80, factor: 2.4, max: 10,
    desc: (s) => `${n0(s.parallel)} Pack(s) gleichzeitig in der Hand`, next: (s, n) => `→ ${n0(n.parallel)}` },
  // Mechanische Hand: reißt mit einem Druck auf R / Rechtsklick ALLE Packs in der Hand auf einmal auf
  { id: 'arm', cat: 'oeffnen', key: true, name: 'Mechanische Hand', base: 8000, req: { opened: 4000 },
    desc: () => 'Neues Werkzeug (Mausrad oder Taste 3): Mit der mechanischen Hand reißt R oder Rechtsklick alle Packs auf einmal auf, die du gerade hältst. Aufnehmen kann sie nichts.',
    next: () => '' },
  { id: 'greifarme', cat: 'oeffnen', name: 'Greifkraft', base: 15000, factor: 2.8, max: 15, req: { up: ['arm', 1] },
    desc: (s) => `Mechanische Hand fasst ${n0(s.mechCap)} Packs pro Zug`, next: (s, n) => `→ ${n0(n.mechCap)}` },
  { id: 'hydraulik', cat: 'oeffnen', name: 'Hydraulik', base: 12000, factor: 2.1, max: 20, req: { up: ['arm', 1] },
    desc: (s) => `Ein Zug dauert ${s.mechTime.toFixed(2).replace('.', ',')} s`, next: (s, n) => `→ ${n.mechTime.toFixed(2).replace('.', ',')} s` },
  { id: 'automatik', cat: 'oeffnen', key: true, name: 'Automatik-Hand', base: 1500000, req: { up: ['arm', 1], floor: 1 },
    desc: () => 'Die mechanische Hand arbeitet von selbst: Solange du sie ausgewählt hast und Packs hältst, reißt sie sie auf.',
    next: () => '' },
  { id: 'presse', cat: 'oeffnen', name: 'Hydraulikpresse', base: 2e8, factor: 3, max: 10, req: { up: ['arm', 1], floor: 2 },
    desc: (s) => `Mechanische Hand fasst ×${fmtX(s.press)}`, next: (s, n) => `→ ×${fmtX(n.press)}` },
  { id: 'titanhand', cat: 'oeffnen', name: 'Titan-Hand', base: 1e10, factor: 3.2, max: 10, req: { up: ['presse', 3], floor: 3 },
    desc: (s) => `Mechanische Hand fasst ×${fmtX(s.titan)} und ist ab Stufe 5 je Stufe 25 % schneller`, next: (s, n) => `→ ×${fmtX(n.titan)}` },
  { id: 'stapel', cat: 'oeffnen', name: 'Stapelriss', base: 80000, factor: 2.8, max: 10, req: { up: ['messer', 4], floor: 1 },
    desc: (s) => `${s.packsPerRip} Packs pro Riss`, next: (s, n) => `→ ${n.packsPerRip}` },
  { id: 'fingerspitzen', cat: 'oeffnen', name: 'Fingerspitzengefühl', base: 5e6, factor: 2, max: 10, req: { up: ['arm', 1], floor: 2 },
    desc: (s) => `Packs gleichzeitig ×${fmtX(s.fingertip)}, mechanische Hand ×${fmtX(s.fingertipMech)}`, next: (s, n) => `→ ×${fmtX(n.fingertip)} / ×${fmtX(n.fingertipMech)}` },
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
  { id: 'kartenfaecher', cat: 'graden', name: 'Kartenfächer', base: 200000, factor: 1.9, max: 10, req: { up: ['gradingtisch', 1], floor: 1 },
    desc: (s) => `Graden pro Klick ${x(s.fan, 0)}`, next: (s, n) => `→ ${x(n.fan, 0)}` },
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
  { id: 'sammelmappe', cat: 'schacht', key: true, name: 'Unikate zurückhalten', base: 3000, req: { opened: 500 },
    desc: () => 'Beim Einwerfen und Graden bleibt je 1 Stück jeder Karte zurück, die im Album noch fehlt, statt alles zu verkaufen. Nach dem Kauf im Inventar [I] an- und ausschaltbar.', next: () => '' },
  { id: 'auktion', cat: 'schacht', key: true, name: 'Auktionshaus', base: 2000000, req: { up: ['sammler', 8], floor: 1 },
    desc: () => 'Mythics und Special Arts werden versteigert statt verramscht: Wert ×2.', next: () => '' },
  { id: 'saugroboter', cat: 'schacht', key: true, name: 'Saugroboter', base: 5000000, req: { floor: 1 },
    desc: () => 'Ein Saugroboter räumt die Reste der unteren Etagen leer, während du oben weitermachst. Ihre Karten gehen direkt in den Schacht.',
    next: () => '' },
  { id: 'saugflotte', cat: 'schacht', name: 'Saugroboter-Flotte', base: 2e7, factor: 2.4, max: 30, every: 10, req: { up: ['saugroboter', 1] },
    desc: (s) => `${n0(s.cleanRate)} Packs/s auf unteren Etagen`, next: (s, n) => `→ ${n0(n.cleanRate)}/s` },
  { id: 'boerse', cat: 'schacht', name: 'Online-Börse', base: 5e8, factor: 2.5, max: 20, req: { floor: 2 },
    desc: (s) => `Alle Karten ${x(s.exchange)}`, next: (s, n) => `→ ${x(n.exchange)}` },

  // ---------- Glück ----------
  { id: 'socken', cat: 'glueck', name: 'Glückssocken', base: 60, factor: 1.45, max: 25,
    desc: (s) => `Mythic ${pct(s.mythic)}, Foil ${pct(s.foil)}`, next: (s, n) => `→ ${pct(n.mythic)}, ${pct(n.foil)}` },
  { id: 'sinn', cat: 'glueck', name: 'Sechster Sinn', base: 1500, factor: 1.75, max: 15,
    desc: (s) => `Special Art 1 zu ${n0(1 / s.special)}`, next: (s, n) => `→ 1 zu ${n0(1 / n.special)}` },
  { id: 'kleeblatt', cat: 'glueck', name: 'Vierblättriges Kleeblatt', base: 8000, factor: 2, max: 10, req: { opened: 2000 },
    desc: (s) => `${pct(s.extraRare, 0)} Chance auf eine zweite Rare, Bonus-Treffer ${pct(s.bonusHit, 1)} je Uncommon`, next: (s, n) => `→ ${pct(n.extraRare, 0)}, ${pct(n.bonusHit, 1)}` },
  { id: 'goetterpack', cat: 'glueck', name: 'Götterpack', base: 300000, factor: 3, max: 5, req: { opened: 30000, floor: 1 },
    desc: (s) => `${pct(s.godPack, 2)} Chance: alle Karten Rare oder besser`, next: (s, n) => `→ ${pct(n.godPack, 2)}` },
  { id: 'straehne', cat: 'glueck', key: true, name: 'Glückssträhne', base: 800000, req: { up: ['socken', 15], floor: 1 },
    desc: () => 'Nach jedem Mythic oder Special Art haben die nächsten 10 Packs doppeltes Glück.', next: () => '' },

  // ---------- Helfer ----------
  // Schon im Erdgeschoss, aber gedeckelt (caps je Etage). Ab dem 1. Stock wächst die Grenze.
  { id: 'roboter', cat: 'auto', name: 'Regal-Roboter', base: 100, factor: 1.9, max: 8, caps: [4, 6, 8, 8, 8], link: (n) => 2 * collectorsFor(1 + n('m_table')), req: { opened: 1500 },
    desc: (s) => `${s.robots} Roboter bringen Packs zur Sammelstation`, next: (s, n) => `→ ${n.robots}` },
  { id: 'oeffner', cat: 'auto', name: 'NPC-Öffner', base: 150, factor: 1.7, max: 24, caps: [12, 16, 20, 24, 24], link: (n) => 2 * (1 + n('m_table')), req: { opened: 1500 },
    desc: (s) => `${s.openers} Helfer öffnen am Tisch`, next: (s, n) => `→ ${n.openers}` },
  { id: 'grader', cat: 'auto', name: 'NPC-Graderin', base: 250, factor: 1.7, max: 24, caps: [12, 16, 20, 24, 24], link: (n) => 2 * (1 + n('m_grading')), req: { up: ['gradingtisch', 1], opened: 1500 },
    desc: (s) => `${s.graders} Graderinnen bewerten die Karten ihrer Station`, next: (s, n) => `→ ${n.graders}` },
  { id: 'bandmotor', cat: 'auto', name: 'Förderband-Motor', base: 400, factor: 2.2, max: 15, caps: [3, 6, 9, 12, 15], req: { opened: 2000 },
    desc: (s) => `Förderbänder laufen ${s.beltSpeed.toFixed(1).replace('.', ',')} m/s`, next: (s, n) => `→ ${n.beltSpeed.toFixed(1).replace('.', ',')} m/s` },
  { id: 'bandstufe', cat: 'auto', name: 'Förderband-Ausbau', base: 3000, factor: 8, max: 4, caps: [0, 1, 2, 3, 4], req: { up: ['oeffner', 1] },
    desc: (s) => `${BELT_TIERS[s.beltTier].name}: ${n0(s.beltCap)} Karten/s je Band, ${x(s.beltTierMult, 1)} Tempo`,
    next: (s, n) => `→ ${BELT_TIERS[n.beltTier].name}: ${n0(n.beltCap)} Karten/s` },
  // Helfer-Kisten: Helfer tragen und öffnen mehrere Packs auf einmal (ersetzt den festen ×16-Sprung ab dem 1. Stock)
  { id: 'kisten', cat: 'auto', name: 'Helfer-Kisten', base: 1500, factor: 4, max: 10, caps: [3, 5, 7, 9, 10], req: { up: ['oeffner', 1] },
    desc: (s) => `Helfer tragen und öffnen ${n0(s.npcCap)} Packs auf einmal`, next: (s, n) => `→ ${n0(n.npcCap)}` },
  // Tempo je Helferart (zusätzlich zur Kaffeemaschine, die alle schneller macht)
  { id: 'robotempo', cat: 'auto', name: 'Roboter-Turbo', base: 300, factor: 1.7, max: 25, every: 10, caps: [5, 10, 15, 20, 25], req: { up: ['roboter', 1] },
    desc: (s) => `Roboter fahren ${x(s.robotSpeed)}`, next: (s, n) => `→ ${x(n.robotSpeed)}` },
  { id: 'oeffnertempo', cat: 'auto', name: 'Öffner-Training', base: 350, factor: 1.7, max: 25, every: 10, caps: [5, 10, 15, 20, 25], req: { up: ['oeffner', 1] },
    desc: (s) => `Öffner reißen ${x(s.openerSpeed)} schneller auf`, next: (s, n) => `→ ${x(n.openerSpeed)}` },
  { id: 'gradertempo', cat: 'auto', name: 'Grading-Routine', base: 500, factor: 1.7, max: 25, every: 10, caps: [5, 10, 15, 20, 25], req: { up: ['grader', 1] },
    desc: (s) => `Graderinnen arbeiten ${x(s.graderSpeed)} schneller`, next: (s, n) => `→ ${x(n.graderSpeed)}` },
  { id: 'kaffee', cat: 'auto', name: 'Kaffeemaschine', base: 1500, factor: 1.6, max: 30, every: 15, caps: [5, 10, 15, 22, 30], req: { opened: 5000 },
    desc: (s) => `Helfer-Tempo ${x(s.npcSpeed)}`, next: (s, n) => `→ ${x(n.npcSpeed)}` },
  { id: 'schulung', cat: 'auto', name: 'Schulung', base: 5e7, factor: 2.2, max: 12, req: { floor: 2 },
    desc: (s) => `Helfer schaffen ${x(s.npcCap, 1)} pro Arbeitsgang`, next: (s, n) => `→ ${x(n.npcCap, 1)}` },
  { id: 'roboflotte', cat: 'auto', name: 'Roboter Mk II', base: 2e10, factor: 3, max: 10, req: { up: ['roboter', 1], floor: 3 },
    desc: (s) => `Helfer schaffen ${x(s.fleet, 1)} pro Arbeitsgang`, next: (s, n) => `→ ${x(n.fleet, 1)}` },
  { id: 'helferki', cat: 'auto', name: 'Helfer-KI', base: 5e12, factor: 3.5, max: 10, req: { up: ['roboflotte', 3], floor: 4 },
    desc: (s) => `Helfer schaffen ${x(s.ai, 1)} pro Arbeitsgang`, next: (s, n) => `→ ${x(n.ai, 1)}` },

  // ---------- Stockwerke ----------
  // Generalschlüssel: die Treppe zur nächsten Etage öffnet früher (98 % → bis 90 %).
  { id: 'generalschluessel', cat: 'etagen', name: 'Generalschlüssel', base: 3000, factor: 3.5, max: 8, req: { opened: 1000 },
    desc: (s) => `Treppe zur nächsten Etage öffnet bei ${pct(s.unlockShare, 0)}`, next: (s, n) => `→ ${pct(n.unlockShare, 0)}` },
  // Lastenaufzug: Helfer und Einrichtung kommen früher nach oben, die Obergrenzen der nächsten Etage gelten schon vorher.
  { id: 'lastenaufzug', cat: 'etagen', name: 'Lastenaufzug', base: 20000, factor: 12, max: 3, req: { opened: 20000 },
    desc: (s) => (s.capLead < 1 ? `Grenzen der nächsten Etage gelten schon ab ${pct(s.capLead, 0)} dieser Etage` : 'Bringt Helfer und Einrichtung früher nach oben: die Grenzen der nächsten Etage gelten schon vor der Treppe'),
    next: (s, n) => `→ ab ${pct(n.capLead, 0)}` },
  // Taschenlampe: in komplett leeren Etagen findet man vergessene Kartenkisten: Wert-Bonus je leerer Etage.
  { id: 'taschenlampe', cat: 'etagen', name: 'Taschenlampe', base: 2e6, factor: 3, max: 10, req: { floor: 1 },
    desc: (s) => `+${pct(s.torch, 0)} Kartenwert je komplett leerer Etage (${s.emptyFloors} leer: ${x(s.torchMult)})`,
    next: (s, n) => `→ +${pct(n.torch, 0)} je Etage` },
];

// ---------- Meilenstein-Upgrades ----------
// Werden erst durch einen Meilenstein freigeschaltet (milestones.js, req.mile) und dann ganz normal gekauft.
const MILE_UPGRADES = [
  { id: 'commonkenner', cat: 'meile', name: 'Common-Kenner', base: 2000, factor: 2, max: 10, req: { mile: 'packs1k' },
    desc: (s) => `Commons ${x(s.commonMult, 1)} wert`, next: (s, n) => `→ ${x(n.commonMult, 1)}` },
  { id: 'mythicjaeger', cat: 'meile', name: 'Mythic-Jäger', base: 600, factor: 2.1, max: 10, req: { mile: 'mythic1' },
    desc: (s) => `Mythics ${x(s.mythicMult, 2)} wert`, next: (s, n) => `→ ${x(n.mythicMult, 2)}` },
  { id: 'holosammler', cat: 'meile', name: 'Holo-Sammler', base: 3000, factor: 2.2, max: 10, req: { mile: 'special1' },
    desc: (s) => `Special Art ${x(s.holo, 1)} so oft`, next: (s, n) => `→ ${x(n.holo, 1)}` },
  { id: 'uncommonkenner', cat: 'meile', name: 'Uncommon-Kenner', base: 20000, factor: 2, max: 10, req: { mile: 'packs10k' },
    desc: (s) => `Uncommons ${x(s.uncommonMult, 1)} wert`, next: (s, n) => `→ ${x(n.uncommonMult, 1)}` },
  { id: 'sammlerstolz', cat: 'meile', name: 'Sammlerstolz', base: 15000, factor: 2.4, max: 6, req: { mile: 'album50' },
    desc: (s) => `Album-Bonus ${x(s.albumBoost, 1)}`, next: (s, n) => `→ ${x(n.albumBoost, 1)}` },
  { id: 'glueckskette', cat: 'meile', name: 'Glücksdruck-Ventil', base: 30000, factor: 2.2, max: 10, req: { mile: 'mythic100' },
    desc: (s) => `Mythic sicher nach spätestens ${s.pity} Packs ohne`, next: (s, n) => `→ ${n.pity} Packs` },
  { id: 'rarekenner', cat: 'meile', name: 'Rare-Kenner', base: 250000, factor: 2.1, max: 10, req: { mile: 'packs100k' },
    desc: (s) => `Rares ${x(s.rareOnly, 1)} wert`, next: (s, n) => `→ ${x(n.rareOnly, 1)}` },
  { id: 'goldschacht', cat: 'meile', name: 'Goldener Schacht', base: 100000, factor: 1.9, max: 15, req: { mile: 'earned1m' },
    desc: (s) => `Schacht-Erlös ${x(s.goldChute, 1)}`, next: (s, n) => `→ ${x(n.goldChute, 1)}` },
  { id: 'ausverkauft', cat: 'meile', name: 'Ausverkauft-Schild', base: 2e6, factor: 2.3, max: 10, req: { mile: 'floor0' },
    desc: (s) => `Alle Karten ${x(s.soldOut, 1)} wert`, next: (s, n) => `→ ${x(n.soldOut, 1)}` },
  { id: 'fliessband', cat: 'meile', name: 'Fließbandgriff', base: 5e6, factor: 2, max: 15, req: { mile: 'packs1m' },
    desc: (s) => `Aufreißen und mechanische Hand ${x(s.flow, 2)} schneller`, next: (s, n) => `→ ${x(n.flow, 2)}` },
  { id: 'ladenlegende', cat: 'meile', name: 'Ladenlegende', base: 5e9, factor: 2.6, max: 10, req: { mile: 'packs100m' },
    desc: (s) => `Alles ${x(s.legend, 1)}: Kartenwert, Greifen, Öffnen, Helfer`, next: (s, n) => `→ ${x(n.legend, 1)}` },
];
UPGRADES.push(...MILE_UPGRADES);

// ---------- Etagen-Grenzen für alle Stufen-Upgrades ----------
// Damit nicht schon im Erdgeschoss alles ausgebaut ist (der Laden wäre sonst in einer halben Stunde leer),
// gelten für jedes Stufen-Upgrade ohne eigene `caps` Obergrenzen je Etage: ein Anteil der Höchststufe,
// verteilt über die Etagen ab der, auf der es freigeschaltet wird. Stufen über der Grenze der ersten
// Etage kosten wie bei den Helfern ×FLOOR_PRICE je Etage mehr. Etagen-Upgrades (Reiter Stockwerke) sind ausgenommen.
export const FLOOR_SHARE = [0.55, 0.66, 0.77, 0.88, 1];
for (const u of UPGRADES) {
  if (u.caps || u.key || !(u.max > 1) || u.cat === 'etagen') continue;
  const k = (u.req && u.req.floor) || 0;
  const n = FLOOR_SHARE.length - k; // Etagen, auf denen es das Upgrade gibt
  u.capFrom = k;
  u.caps = FLOOR_SHARE.map((_, f) => {
    const i = Math.max(0, f - k); // 0 = Etage, auf der es freigeschaltet wird
    const share = k === 0 ? FLOOR_SHARE[f] : n <= 1 ? 1 : FLOOR_SHARE[0] + ((1 - FLOOR_SHARE[0]) * i) / (n - 1);
    return Math.max(1, Math.min(u.max, Math.round(u.max * share)));
  });
}

const FLOOR_NAMES = ['Erdgeschoss', '1. Stock', '2. Stock', '3. Stock', 'Dachboden'];

export const byId = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));

// ---------- Obergrenzen je Etage ----------
/** Stufen über der Erdgeschoss-Grenze kosten je Etage so viel mehr. */
export const FLOOR_PRICE = 150;
let reachedNow = 0;
/** Höchste erreichte Etage setzen (main.js, nach jedem Freischalten). Bestimmt die aktuellen Obergrenzen. */
let gearFloor = 0;
/** `real` = wirklich erreichte Etage (ohne Vorgriff des Lastenaufzugs), bestimmt die Helfer-Ausrüstung. */
export function setReached(r, real = r) { reachedNow = Math.max(0, r | 0); gearFloor = Math.max(0, real | 0); }
let emptyNow = 0;
/** Anzahl komplett leerer Etagen setzen (main.js). Bestimmt den Bonus der Taschenlampe. */
export function setEmptyFloors(n) { emptyNow = Math.max(0, n | 0); }
/** Endgültiges Maximum (alle Etagen offen). */
export const fullMax = (u) => (u.key ? 1 : u.max);
/** Maximum, wenn Etage r die höchste erreichte ist. */
export const capAt = (u, r) => (u.caps ? Math.min(fullMax(u), u.caps[Math.min(r, u.caps.length - 1)]) : fullMax(u));

// ---------- Stufen wachsen mit dem Etagen-Fortschritt ----------
// Damit es auf einer Etage keine langen Strecken ohne Kauf gibt (Balance-Test 2026-12-18: bis 48 Min. auf dem
// Dachboden), gibt jede volle 10 % der höchsten Etage einen Teil der Stufen frei, die sonst erst die nächste Etage bringt:
// PROG_SHARE davon bis 90 %; auf dem Dachboden wachsen die Grenzen bis zur Höchststufe. Mit Lastenaufzug-Vorgriff
// gelten schon die Grenzen der nächsten Etage, dann kommt nichts dazu.
export const PROG_SHARE = 0.5;
export const PROG_END = 0.9;
let progNow = 0;
/** Anteil geöffnet auf der höchsten erreichten Etage (main.js). */
export function setFloorProgress(p) { progNow = Math.max(0, Math.min(1, +p || 0)); }
/** Fortschritts-Stufe 0…10 (je 10 % bis PROG_END), ändert sich selten: main.js rechnet dann neu. */
export const progStep = (p = progNow) => Math.floor(Math.min(1, p / PROG_END) * 10 + 1e-9);
function capWith(u, step) {
  if (u.link) return Math.min(fullMax(u), u.link((id) => capWith(linkable(id), step)));
  const c = capAt(u, reachedNow);
  if (!u.caps || reachedNow > gearFloor || (u.capFrom || 0) > reachedNow) return c;
  const last = reachedNow >= u.caps.length - 1;
  const nxt = last ? fullMax(u) : capAt(u, reachedNow + 1);
  return Math.min(fullMax(u), c + Math.round((nxt - c) * (last ? 1 : PROG_SHARE) * step / 10));
}
// ---------- Die Helfer-Kette passt zusammen ----------
// Man kann nie mehr kaufen, als die Kette braucht (Marius 2026-12-22: vorher gab es oben 12 Roboter, 5 Sammelstationen und
// 8 Merger, nötig waren 8, 4 und 4). Maß ist die Zahl der Öffnungstische, alles andere richtet sich mit `link` danach:
//   1 Sammelstation je 3 Tische (sie hat 3 Ausgänge) · 2 Roboter je Sammelstation · 2 Öffner je Tisch
//   1 Grading-Station je Tisch mit 2 Graderinnen · 1 Merger je 3 Grading-Stationen (3 Bänder rein, 1 zum Fallrohr)
export const CHUTE_LINES = 6;
export const collectorsFor = (tables) => Math.ceil(tables / 3);
/** Jede Dreiergruppe Grading-Stationen bekommt ihren Merger, so wie jede Dreiergruppe Tische ihre Sammelstation (Marius 2026-12-22). */
export const mergersFor = (gradings) => Math.ceil(gradings / 3);
let furniture = {};
/** Einrichtung (state.js) bekannt machen, damit sich Grenzen auf sie beziehen können. */
export function setFurniture(list) { furniture = Object.fromEntries(list.map((f) => [f.id, f])); }
const linkable = (id) => furniture[id] || byId[id] || { max: 0 };
/** Aktuelles Maximum (gilt für Upgrades und Einrichtung). */
export const maxOf = (u) => capWith(u, progStep());
/** Zu welcher Etage gehört Stufe lvl (0 = Erdgeschoss-Stufe)? */
export function tierOf(u, lvl) {
  if (!u.caps) return 0;
  const k = u.capFrom || 0; // automatische Grenzen zählen ab der Etage, auf der das Upgrade freigeschaltet wird
  for (let f = k; f < u.caps.length; f++) if (lvl < u.caps[f]) return f - k;
  return u.caps.length - 1 - k;
}
/** Hinweis auf die nächste höhere Grenze, z. B. „1. Stock: bis 4“, oder '' wenn keine mehr kommt. */
export function nextCapText(u) {
  const now = maxOf(u);
  // nächste Freigabe auf dieser Etage
  for (let k = progStep() + 1; k <= 10; k++) {
    const c = capWith(u, k);
    if (c > now) return `${FLOOR_NAMES[reachedNow]} bei ${Math.round((k / 10) * PROG_END * 100)} %: bis ${c}`;
  }
  for (let f = reachedNow + 1; f < FLOOR_NAMES.length; f++) if (capAt(u, f) > now) return `${FLOOR_NAMES[f]}: bis ${capAt(u, f)}`;
  return '';
}

// Kartenpreise (state.js RARITY) bringen im Schnitt ~10,40 $ pro Pack statt früher ~6,30 $.
// Damit das Tempo gleich bleibt, sind alle Kosten (Upgrades und Einrichtung) um diesen Faktor teurer.
export const COST_SCALE = 5;

// Tempo beim Aufnehmen per Hand im Verhältnis zum übrigen Gedrückthalten (Graden, Aufreißen).
export const GRAB_PACE = 0.85;

// Rucksack: Grundgröße in Karten und Faktor je Stufe. Großeinwurf zählt höchstens BULK_MAX Karten.
export const BAG_START = 1000;
export const BAG_STEP = 1.345;
// Rucksack, Aufnehmen und Öffnen sind aufeinander abgestimmt (Marius 2026-12-18, Balance-Simulation):
// der Rucksack fasst etwa 10-30 Handvoll, der Saugbeutel etwa ein Viertel bis einen Rucksack, und ein voller Rucksack
// braucht mit den besten Werkzeugen etwa 10-20 s Arbeit. Die Upgrades der oberen Etagen wachsen deshalb in kleinen
// Schritten (früher ×1,7 je Stufe: Werkzeuge waren dort tausendfach schneller, als der Rucksack fassen konnte).
export const TREK_STEP = 1.15, BOTTOM_STEP = 1.12;
// Klick-Ausdauer wirkt auch aufs Aufreißen von Hand (höchstens ×RIP_HOLD_MAX mehr Packs pro Riss).
export const RIP_HOLD_MAX = 6;
export const BULK_MAX = 1500;
// Helfer-Ausrüstung je höchster Etage (EG, 1. Stock … Dachboden): ab dem 1. Stock schaffen alle Helfer mehr pro Arbeitsgang
// (Marius 2026-12-22: Automatisierung fällt nach oben stärker ins Gewicht, Dachboden nur mit Helfern etwa 2 h). Dafür wachsen Mk II und Helfer-KI flacher (×1,05 je Stufe), sonst wäre der Durchlauf zu kurz.
export const HELPER_GEAR = [1, 1.4, 1.6, 1.8, 2];
/** Takt der Helfer (Marius 2026-12-18: aufeinander abgestimmt, 2 Helfer je Station). Sekunden je Arbeitsgang,
 *  Roboter-Ladung in Packs je npcCap und höchster Etage: Die Hallen werden länger. So, dass alle Roboter bis zu den hintersten
 *  Regalen gebraucht werden und dabei knapp mithalten. 2 Öffner = 1 Tisch = 2 Graderinnen.
 *  gradeReserve: Bei gleicher Ausbaustufe schaffen die Graderinnen so viel mehr, als die Öffner liefern (Marius 2026-12-22).
 *  minCycle: schnellere Arbeitsgänge werden zu einem von dieser Dauer (Sekunden) zusammengefasst. */
export const NPC = { openWork: 4, gradeWork: 4, robotLoad: [50, 60, 60, 85, 95], seats: 2, gradeReserve: 1.15, minCycle: 0.25 };
/** Karten, die eine Graderin pro Arbeitsgang bewertet: alles, was ein Öffner im selben Takt aufreißt (samt Bonus-Packs), plus Reserve. */
export const gradeLoad = (s) => 15 * (1 + (s.bonusPack || 0)) * NPC.gradeReserve * s.npcCap;
/** Wie viele Arbeitsgänge ein Helfer zusammenfasst, wenn einer nur `work / rate` Sekunden dauert. */
export const batchCycles = (work, rate) => Math.max(1, Math.ceil((NPC.minCycle * rate) / work));

/** Packs, die ein Roboter pro Fahrt bringt. */
export const robotLoad = (s) => Math.max(1, Math.round(NPC.robotLoad[Math.min(gearFloor, NPC.robotLoad.length - 1)] * s.npcCap));

let costMult = 1;
/** Motto „Räumungsverkauf“: alles billiger. */
export function setCostMult(m) { costMult = m > 0 ? m : 1; }
export function upgradeCost(u, lvl) {
  return Math.ceil(u.base * COST_SCALE * costMult * Math.pow(u.factor || 1, lvl) * FLOOR_PRICE ** tierOf(u, lvl));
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

/** Freigeschaltet? `ctx` = { opened, levels, reached, miles } */
export function isUnlocked(u, ctx) {
  const r = u.req;
  if (!r) return true;
  if (r.mile && !(ctx.miles && ctx.miles[r.mile])) return false;
  if (r.floor && (ctx.reached || 0) < r.floor) return false;
  if (r.opened && ctx.opened < r.opened) return false;
  if (r.up && (ctx.levels[r.up[0]] || 0) < r.up[1]) return false;
  return true;
}

export function reqText(u) {
  const r = u.req || {};
  const parts = [];
  if (r.up) parts.push(`${byId[r.up[0]].name}${maxOf(byId[r.up[0]]) > 1 ? ` Stufe ${r.up[1]}` : ''}`);
  if (r.opened) parts.push(`${n0(r.opened)} Packs geöffnet`);
  if (r.floor) parts.push(`${FLOOR_NAMES[r.floor]} erreicht`);
  if (r.mile) parts.push('Meilenstein');
  return parts.join(' + ');
}

/** Nächster Meilenstein eines Stufen-Upgrades, oder null. */
export function nextMilestone(u, lvl) {
  if (!u.every) return null;
  const m = (Math.floor(lvl / u.every) + 1) * u.every;
  return m <= u.max ? m : null;
}

const ms = (lvl, every) => 2 ** Math.floor(lvl / every);

// Dauerhafte Boni (Erfahrung und Dauerhafte Upgrades aus shift.js), von main.js gesetzt
let boost = null;
export function setBoost(fn) { boost = fn; }

/** Aus den gekauften Stufen alle Spielwerte berechnen (inklusive dauerhafter Boni). */
export function derive(levels) {
  const s = baseDerive(levels);
  return boost ? boost(s) : s;
}

function baseDerive(levels) {
  const L = (id) => levels[id] || 0;
  const hands = L('beidhaendig') ? 2 + L('extrahand') : 1;
  // Handarbeit-Upgrades der oberen Etagen
  const quickGrab = 1 + 0.15 * L('schnellgriff'), master = 1.1 ** L('meisterhaende'), divine = 1.1 ** L('goetterhaende');
  const manual = master * divine; // wirkt auf alles, was du selbst machst
  const fingertip = 1 + 0.25 * L('fingerspitzen'), fingertipMech = 1 + 0.05 * L('fingerspitzen');
  const fan = 1 + L('kartenfaecher');
  const row = L('reihenduese') ? 2 : 1;
  const holdInterval = Math.max(0.02, 0.16 * Math.pow(0.86, L('ausdauer')));
  const grab = (1 + 0.5 * L('arme')) * ms(L('arme'), 30) * hands * row * quickGrab * manual;
  const vacuum = !!L('sauger');
  const turbine = 1.08 ** L('turbine'), blackHole = 1.08 ** L('schwarzesloch');
  const bagMult = 1.25 ** L('saugbeutel') * turbine * blackHole;
  const vacuumBoost = 1.05 ** L('industriesauger');
  const vacuumFactor = 1.5 * (1 + 0.03 * L('saugkraft'));
  const fleet = 1.05 ** L('roboflotte'), ai = 1.05 ** L('helferki');
  // Packs pro Arbeitsgang: Kisten, Schulung, Mk II, KI und die Ausrüstung der höchsten Etage
  const npcCap = 1.75 ** L('kisten') * (1 + 0.1 * L('schulung')) * fleet * ai * HELPER_GEAR[Math.min(gearFloor, HELPER_GEAR.length - 1)];
  const handCap = Math.max(grab, (10 + 15 * L('korb') + 2 * L('arme')) * ms(L('korb'), 10) * hands * quickGrab * manual);
  // Rucksack (Kartentasche): Grundwert BAG_START Karten, je Stufe ×BAG_STEP, Trekking- und Bodenloser Rucksack obendrauf
  const trekking = TREK_STEP ** L('trekking'), bottomless = BOTTOM_STEP ** L('bodenlos');
  const holdBoost = Math.min(RIP_HOLD_MAX, 0.16 / holdInterval);
  const bagCap = Math.round(BAG_START * BAG_STEP ** L('rucksack') * trekking * bottomless);
  const mech = !!L('arm');
  const press = 1.08 ** L('presse'), titan = 1.08 ** L('titanhand');
  const torch = 0.05 * L('taschenlampe'), torchMult = 1 + torch * emptyNow;
  return mileDerive(L, {
    // Einsammeln
    grab,
    // Handgröße: so viele Packs passen in die Hand; der Sauger hat einen eigenen, größeren Beutel
    handCap: handCap,
    vacuumCap: vacuum ? Math.max(handCap, handCap * bagMult) : handCap,
    carry: handCap, // wird in main.js je nach Werkzeug gesetzt
    bagMult,
    vacuum,
    // Saugtempo hängt am Hand-Tempo (Marius 2026-12-18: Sauger war 20-30× langsamer als Gedrückthalten): Hände × Saugfaktor
    vacuumFactor,
    vacuumRate: vacuum ? (grab / holdInterval) * GRAB_PACE * vacuumFactor * vacuumBoost * turbine * blackHole : 0,
    vacuumBoost, turbine, blackHole,
    vacuumReach: vacuum ? 6 + 1.25 * L('saugrohr') : 3.4,
    reach: 3.4, // wird in main.js je nach Werkzeug gesetzt
    walkMult: 1 + 0.1 * L('laufschuhe'),
    bagCap, trekking, bottomless, holdBoost,
    quickGrab, master, divine, fingertip, fingertipMech, fan,
    // Hände
    hands,
    holdInterval,
    // Aufnehmen per Hand (Regal gedrückt halten) läuft mit 85 % des Klick-Tempos (Marius 2026-12-18)
    grabInterval: holdInterval / GRAB_PACE,
    autoHold: !!L('handschuh'),
    // Öffnen
    openTime: Math.max(0.05, 1.2 * Math.pow(0.95, L('finger')) / ms(L('finger'), 20)),
    parallel: (1 + L('messer')) * hands * fingertip * manual,
    // Mechanische Hand: ein Zug reißt bis zu mechCap Packs auf einmal auf
    mech,
    mechCap: mech ? Math.round(25 * 1.5 ** L('greifarme')) * hands * press * titan * fingertipMech * manual : 0,
    mechTime: Math.max(0.15, 1.0 * Math.pow(0.96, L('hydraulik')) / (L('titanhand') >= 5 ? 1.25 ** (L('titanhand') - 4) : 1)),
    press, titan,
    autoOpen: mech && !!L('automatik'),
    // Stapelriss: +¼ Pack je Stufe; Klick-Ausdauer vervielfacht die Packs pro Riss
    packsPerRip: Math.max(1, Math.round((1 + 0.25 * L('stapel')) * holdBoost)),
    bonusPack: 0.03 * L('doppelboden'),
    // Graden
    grading: !!L('gradingtisch'),
    gradePerClick: (5 + 5 * L('lupe')) * ms(L('lupe'), 25) * hands * fan * manual,
    gradeBonus: 0.3 * L('lichtbox'),
    minGrade: 1 + L('kalibrierung'),
    tenMult: 1.5 + 0.25 * L('gemmint'),
    gradeStep: 0.05 + 0.03 * L('notenskala'),
    // Schacht
    valueMult: (1 + 0.05 * L('schacht')) * (1 + 0.1 * L('boerse')) * torchMult,
    exchange: 1 + 0.1 * L('boerse'),
    bulk: 0.015 * L('grosseinwurf'),
    rareMult: 1 + 0.05 * L('sammler'),
    chaseMult: L('auktion') ? 1.5 : 1,
    // Glück
    mythic: Math.min(0.25, 0.125 * (1 + 0.03 * L('socken'))),
    foil: Math.min(0.3, (1 / 6) * (1 + 0.03 * L('socken'))),
    special: (1 / 500) * (1 + 0.1 * L('sinn')),
    extraRare: Math.min(1, 0.03 * L('kleeblatt')),
    bonusHit: 0.02 * (1 + 0.1 * L('kleeblatt')),
    godPack: 0.001 * L('goetterpack'),
    streak: L('straehne') ? 10 : 0,
    // Helfer
    robots: L('roboter'),
    openers: L('oeffner'),
    graders: L('gradingtisch') ? L('grader') : 0,
    beltTier: Math.min(BELT_TIERS.length - 1, L('bandstufe')),
    beltTierMult: 1.6 ** L('bandstufe'),
    beltCap: BELT_TIERS[Math.min(BELT_TIERS.length - 1, L('bandstufe'))].cap * (1 + 0.1 * L('bandmotor')),
    beltSpeed: 1.2 * (1 + 0.25 * L('bandmotor')) * 1.6 ** L('bandstufe'),
    npcSpeed: (1 + 0.15 * L('kaffee')) * ms(L('kaffee'), 15),
    npcCap, fleet, ai,
    robotSpeed: (1 + 0.15 * L('robotempo')) * ms(L('robotempo'), 10),
    openerSpeed: (1 + 0.15 * L('oeffnertempo')) * ms(L('oeffnertempo'), 10),
    graderSpeed: (1 + 0.15 * L('gradertempo')) * ms(L('gradertempo'), 10),
    // Saugroboter für die unteren Etagen
    cleaner: !!L('saugroboter'),
    cleanRate: L('saugroboter') ? 200 * 1.6 ** L('saugflotte') : 0,
    // Stockwerke
    unlockShare: 0.98 - 0.01 * L('generalschluessel'),
    capLead: [1, 0.75, 0.5, 0.25][Math.min(3, L('lastenaufzug'))], // ab diesem Anteil gelten die Grenzen der nächsten Etage
    torch, torchMult, emptyFloors: emptyNow,
  });
}

/** Wirkung der Meilenstein-Upgrades auf die Spielwerte. Kartenwerte je Seltenheit rechnet state.js makeCard. */
function mileDerive(L, s) {
  s.commonMult = 1 + 0.1 * L('commonkenner');
  s.uncommonMult = 1 + 0.1 * L('uncommonkenner');
  s.rareOnly = 1 + 0.1 * L('rarekenner');
  s.mythicMult = 1 + 0.1 * L('mythicjaeger');
  s.holo = 1 + 0.2 * L('holosammler');
  s.special *= s.holo;
  s.albumBoost = 1 + 0.1 * L('sammlerstolz');
  s.pity = 30 - 2 * L('glueckskette');
  s.goldChute = 1 + 0.05 * L('goldschacht');
  s.soldOut = 1 + 0.1 * L('ausverkauft');
  s.flow = 1 / 0.95 ** L('fliessband');
  s.legend = 1.1 ** L('ladenlegende');
  s.valueMult *= s.goldChute * s.soldOut * s.legend;
  if (s.flow > 1) {
    s.openTime = Math.max(0.03, s.openTime / s.flow);
    s.mechTime = Math.max(0.08, s.mechTime / s.flow);
  }
  if (s.legend > 1) {
    for (const k of ['grab', 'handCap', 'vacuumCap', 'carry', 'vacuumRate', 'parallel', 'mechCap', 'gradePerClick']) s[k] *= s.legend;
  }
  return s;
}

/** Freischalt-Kontext für isUnlocked aus dem Spielstand. */
export const unlockCtx = (st) => ({ opened: st.stats.opened, levels: st.levels, reached: st.reached || 0, miles: st.miles || {} });

/** Werte während einer Glückssträhne: doppeltes Glück. */
export function luckyStats(s) {
  return {
    ...s,
    mythic: Math.min(0.5, s.mythic * 2),
    foil: Math.min(0.6, s.foil * 2),
    special: s.special * 2,
    extraRare: Math.min(1, s.extraRare * 2),
    bonusHit: s.bonusHit * 2,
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
  return 1 + s.bulk * Math.log2(1 + Math.min(n, BULK_MAX) / 15);
}
