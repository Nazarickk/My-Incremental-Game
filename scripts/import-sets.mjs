// Liest echte Magic-Sets (seit 2020) aus MTGJSON und Scryfall und schreibt src/mtgdata.js.
//
//   node scripts/import-sets.mjs [cache-ordner]
//
// Läuft in der GitHub Action „Magic-Sets importieren“ (.github/workflows/import-sets.yml), weil die
// Datenquellen aus der Entwicklungsumgebung nicht erreichbar sind. Heruntergeladene Dateien landen im
// Cache-Ordner (Standard: .cache/mtg, nicht im Repo), danach wird nur noch aus dem Cache gelesen.
//
// Quellen:
// • MTGJSON (MIT-Lizenz): Set-Liste, Karten je Set, Seltenheit, Booster-Aufbau mit Gewichten je Karte.
// • Scryfall: Set-Symbole (SVG-Pfade). Kartenbilder werden nur über die Scryfall-ID verlinkt, nie kopiert.
//
// Regeln:
// • Sets: Erweiterungen, Grundsets, Masters- und Draft-Innovation-Sets ab 2020-01-01 mit Booster-Daten,
//   ohne reine Online-Sets. Reihenfolge nach Erscheinungsdatum.
// • Jede Karte (Name) gehört genau einem Set: ihrem ersten Druck unter den gewählten Sets. Spätere Nachdrucke
//   fallen aus den Boostern der späteren Sets heraus.
// • Pro Karte zählt der Grunddruck (normaler Rahmen). Weitere Drucke derselben Karte im selben Set
//   (Borderless, Showcase, Extended Art …) werden bei Rare/Mythic zur „Special Art“-Variante.
// • Gewicht = erwartete Anzahl je Booster (aus Play-, Draft-, Default- oder Set-Booster, in dieser Reihenfolge).
// • Standardländer und Karten, die in keinem Booster vorkommen, fehlen.
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const CACHE = process.argv[2] || '.cache/mtg';
const SINCE = '2020-01-01';
const TODAY = new Date().toISOString().slice(0, 10);
const TYPES = new Set(['expansion', 'core', 'masters', 'draft_innovation']);
const BOOSTER_PREF = ['play', 'draft', 'default', 'set'];
const HEADERS = { 'User-Agent': 'TCGMadnessImporter/1.0', Accept: 'application/json;q=0.9,*/*;q=0.8' };
mkdirSync(CACHE, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function cached(name, url, json = true) {
  const file = join(CACHE, name);
  if (!existsSync(file)) {
    let res;
    for (let i = 0; i < 4; i++) {
      res = await fetch(url, { headers: HEADERS });
      if (res.ok) break;
      console.warn(`${url}: HTTP ${res.status}, neuer Versuch`);
      await sleep(1500 * (i + 1));
    }
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    if (url.includes('scryfall')) await sleep(120); // Scryfall bittet um höchstens ~10 Anfragen pro Sekunde
  }
  const txt = readFileSync(file, 'utf8');
  return json ? JSON.parse(txt) : txt;
}

// ---------- Sets wählen ----------
const setList = (await cached('SetList.json', 'https://mtgjson.com/api/v5/SetList.json')).data;
const candidates = setList
  .filter((s) => TYPES.has(s.type) && s.releaseDate >= SINCE && s.releaseDate <= TODAY && !s.isOnlineOnly && !s.isPartialPreview)
  .sort((a, b) => (a.releaseDate < b.releaseDate ? -1 : a.releaseDate > b.releaseDate ? 1 : a.code < b.code ? -1 : 1));

const scrySets = new Map((await cached('scryfall-sets.json', 'https://api.scryfall.com/sets')).data.map((s) => [s.code.toUpperCase(), s]));

const COL = { W: 'licht', U: 'flut', B: 'schatten', R: 'glut', G: 'hain' };
const RAR = { common: 'C', uncommon: 'U', rare: 'R', mythic: 'M', special: 'R', bonus: 'M' };
const hex = (id) => id.replace(/-/g, '');

/** Erwartete Anzahl je Booster für jede Karte (uuid) und Foil-Anteil. */
function expected(booster) {
  const out = new Map();
  const tot = booster.boostersTotalWeight || booster.boosters.reduce((a, b) => a + b.weight, 0);
  for (const b of booster.boosters) {
    const pb = b.weight / tot;
    for (const [sheetName, count] of Object.entries(b.contents)) {
      const sh = booster.sheets[sheetName];
      if (!sh) continue;
      const st = sh.totalWeight || Object.values(sh.cards).reduce((a, w) => a + w, 0);
      for (const [uuid, w] of Object.entries(sh.cards)) {
        const e = out.get(uuid) || { n: 0, foil: 0 };
        const x = pb * count * (w / st);
        e.n += x;
        if (sh.foil) e.foil += x;
        out.set(uuid, e);
      }
    }
  }
  return out;
}

/** Normaler Druck? (kein Borderless/Showcase/Extended Art/Promo) */
const plain = (c) => !c.isAlternative && c.borderColor !== 'borderless' && !(c.frameEffects || []).some((f) => /showcase|extendedart|inverted|etched/.test(f)) && !c.isPromo && !c.isFullArt;
/** Art eines Sonderdrucks (für Anzeige und Export): b = Borderless, s = Showcase, e = Extended Art, f = Full Art, x = sonstiger */
const kindOf = (c) => (c.borderColor === 'borderless' ? 'b' : (c.frameEffects || []).includes('showcase') ? 's' : (c.frameEffects || []).includes('extendedart') ? 'e' : c.isFullArt ? 'f' : 'x');
const typeLine = (c) => [...(c.supertypes || []), ...(c.types || [])].join(' ');

const seen = new Set(); // Kartennamen, die schon einem früheren Set gehören
const sets = [];
const basics = []; // je Set: Standardländer-Drucke [Name, Scryfall-ID, Sammlernummer] (Land-Platz im Booster, Designs im Deckbau)
const cards = [];
const report = [];
for (const s of candidates) {
  let data;
  try { data = (await cached(`${s.code}.json`, `https://mtgjson.com/api/v5/${s.code}.json`)).data; } catch (e) { console.warn(`${s.code}: ${e.message}`); continue; }
  const bname = BOOSTER_PREF.find((b) => data.booster && data.booster[b]);
  if (!bname) { report.push(`- ${s.code} ${s.name}: kein passender Booster, übersprungen`); continue; }
  const exp = expected(data.booster[bname]);
  // Karten nach Name gruppieren (Doppelseitige: nur Vorderseite / erste Hälfte)
  const groups = new Map();
  for (const c of data.cards) {
    if (c.side && c.side !== 'a') continue;
    if ((c.supertypes || []).includes('Basic')) continue;
    if (c.isFunny || c.isRebalanced || c.isOnlineOnly) continue;
    if (!c.identifiers || !c.identifiers.scryfallId) continue;
    const name = c.faceName && c.layout !== 'split' && c.layout !== 'aftermath' ? (c.name.split(' // ')[0]) : c.name;
    const g = groups.get(name) || [];
    g.push(c);
    groups.set(name, g);
  }
  const si = sets.length;
  const mine = [];
  let eR = 0, eM = 0;
  for (const [name, g] of groups) {
    const w = g.reduce((a, c) => a + ((exp.get(c.uuid) || {}).n || 0), 0);
    if (w <= 0) continue; // kommt in keinem Booster vor
    if (seen.has(name)) continue; // Nachdruck: gehört einem früheren Set
    g.sort((a, b) => (plain(b) - plain(a)) || (parseInt(a.number, 10) || 1e9) - (parseInt(b.number, 10) || 1e9));
    const base = g[0];
    const r = RAR[base.rarity] || 'C';
    // Special-Art-Variante: ein anderer Druck derselben Karte (Borderless, Showcase …), am liebsten einer, der im Booster vorkommt
    const alts = g.slice(1).filter((c) => c.identifiers.scryfallId !== base.identifiers.scryfallId);
    alts.sort((a, b) => ((exp.get(b.uuid) || {}).n || 0) - ((exp.get(a.uuid) || {}).n || 0));
    const alt = (r === 'R' || r === 'M') && alts.length ? hex(alts[0].identifiers.scryfallId) : '';
    // Alle Sonderdrucke ohne Obergrenze (jede Seltenheit, je Scryfall-ID einmal, ohne Promos), für Special Drops und den Export mit Druck
    const vseen = new Set([base.identifiers.scryfallId]);
    const variants = [];
    for (const c of alts) {
      if (c.isPromo || plain(c) || vseen.has(c.identifiers.scryfallId)) continue;
      vseen.add(c.identifiers.scryfallId);
      variants.push({ sid: hex(c.identifiers.scryfallId), num: c.number || '', kind: kindOf(c) });
    }
    seen.add(name);
    if (r === 'R') eR += w; else if (r === 'M') eM += w;
    mine.push({
      si, name, sid: hex(base.identifiers.scryfallId), r,
      cols: (base.colors || []).map((x) => COL[x]).filter(Boolean),
      type: typeLine(base), w, rank: base.edhrecRank || 0, alt, artist: base.artist || '',
      num: base.number || '', variants,
      // Commander-Deckbau: Farbidentität, darf Commander sein, in Commander gebannt
      ci: (base.colorIdentity || []).filter((x) => COL[x]).join(''),
      cmd: !!(base.leadershipSkills && base.leadershipSkills.commander),
      ban: !!(base.legalities && base.legalities.commander === 'Banned'),
    });
  }
  if (mine.length < 20) { report.push(`- ${s.code} ${s.name}: nur ${mine.length} eigene Karten, übersprungen`); for (const c of mine) seen.delete(c.name); continue; }
  // Set-Symbol (SVG-Pfade) von Scryfall
  let icon = { vb: '0 0 32 32', d: [] };
  const sc = scrySets.get(s.code) || scrySets.get(s.keyruneCode);
  if (sc && sc.icon_svg_uri) {
    try {
      const svg = await cached(`${s.code}.svg`, sc.icon_svg_uri, false);
      const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1];
      const d = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1].replace(/\s+/g, ' ').replace(/[^0-9MmLlHhVvCcSsQqTtAaZz .,eE+-]/g, ''));
      if (vb && d.length) icon = { vb, d };
    } catch (e) { console.warn(`${s.code} Symbol: ${e.message}`); }
  }
  // Motive für die Packungen: drei begehrte Rare/Mythic-Karten (EDHREC-Rang), Künstler wird mit angezeigt
  const art = mine.filter((c) => c.r === 'M' || c.r === 'R').sort((a, b) => (a.r === b.r ? 0 : a.r === 'M' ? -1 : 1) || (a.rank || 1e9) - (b.rank || 1e9)).slice(0, 3).map((c) => [c.sid, c.artist]);
  // Farbverteilung: Packungsfarben richten sich nach den häufigsten Farben im Set
  const colCount = {};
  for (const c of mine) for (const k of c.cols) colCount[k] = (colCount[k] || 0) + 1;
  const topCols = Object.entries(colCount).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const pM = eR + eM > 0 ? eM / (eR + eM) : 0;
  // Standardländer des Sets mit allen Art-Varianten (auch Snow-Covered, Full Art), ohne Promos und Online-Drucke
  const lands = [];
  const lseen = new Set();
  for (const c of data.cards) {
    if (!(c.supertypes || []).includes('Basic') || (c.side && c.side !== 'a') || c.isOnlineOnly || c.isPromo || c.isFunny) continue;
    if (!c.identifiers || !c.identifiers.scryfallId || lseen.has(c.identifiers.scryfallId)) continue;
    lseen.add(c.identifiers.scryfallId);
    lands.push([c.name, hex(c.identifiers.scryfallId), c.number || '']);
  }
  lands.sort((a, b) => a[0].localeCompare(b[0]) || (parseInt(a[2], 10) || 0) - (parseInt(b[2], 10) || 0));
  basics.push(lands);
  sets.push([s.code, data.name, s.releaseDate, icon.vb, icon.d, Math.round(pM * 1000) / 1000, art, topCols.slice(0, 2), bname]);
  cards.push(...mine);
  const cnt = { C: 0, U: 0, R: 0, M: 0 };
  for (const c of mine) cnt[c.r]++;
  report.push(`- ${s.code} ${data.name} (${s.releaseDate}, ${bname}-Booster): ${mine.length} Karten (C ${cnt.C}, U ${cnt.U}, R ${cnt.R}, M ${cnt.M}), Mythic-Anteil ${(pM * 100).toFixed(1)} %, Special Arts ${mine.filter((c) => c.alt).length}, Standardländer ${lands.length}, Sonderdrucke ${mine.reduce((a, c) => a + c.variants.length, 0)}, Symbol ${icon.d.length ? 'ja' : 'nein'}`);
}

// ---------- Ausgabe ----------
// Kompakt, damit die Spieldatei klein bleibt: Scryfall-IDs als Base64 (22 statt 36 Zeichen), Typen als Nummer,
// Farben als Buchstaben (W U B R G), Karten je Set als eine Textzeile pro Karte (Felder mit Tab getrennt).
const q = (t) => JSON.stringify(t);
const b64 = (h) => (h ? Buffer.from(h, 'hex').toString('base64url') : '');
const LET = { licht: 'W', flut: 'U', schatten: 'B', glut: 'R', hain: 'G' };
const types = [...new Set(cards.map((c) => c.type))].sort();
const tIdx = new Map(types.map((t, i) => [t, i]));
const bySet = sets.map(() => []);
for (const c of cards) bySet[c.si].push([c.name, b64(c.sid), c.r, c.cols.map((k) => LET[k]).join(''), tIdx.get(c.type), Math.max(1, Math.round(c.w * 1000)), c.rank || '', b64(c.alt), c.ci, (c.cmd ? 'c' : '') + (c.ban ? 'b' : ''), c.num, c.variants.map((v) => `${b64(v.sid)}:${v.num}:${v.kind}`).join(',')].join('\t'));
const setsOut = sets.map((s) => [s[0], s[1], s[2], s[3], s[4], s[5], s[6].map(([sid, artist]) => [b64(sid), artist]), s[7].map((k) => LET[k]).join(''), s[8]]);
let out = '// Erzeugt von scripts/import-sets.mjs aus MTGJSON (MIT) und Scryfall (Set-Symbole). Nicht von Hand ändern.\n';
out += '// Magic: The Gathering ist eine Marke von Wizards of the Coast. Inoffizielles Fanprojekt, Bilder werden nur verlinkt.\n';
out += `// Stand: ${TODAY}\n`;
out += '// MTG_SETS: [Code, Name, Erscheinungsdatum, Symbol-viewBox, Symbol-Pfade, Mythic-Anteil im Rare-Platz, Packungsmotive [[Scryfall-ID, Künstler]], Hauptfarben, Booster-Art]\n';
out += 'export const MTG_SETS = [\n' + setsOut.map((s) => '  ' + q(s)).join(',\n') + '\n];\n';
out += 'export const MTG_TYPES = ' + q(types) + ';\n';
out += '// MTG_CARDS: je Set ein Text, eine Zeile pro Karte: Name, Scryfall-ID (Base64), Seltenheit, Farben, Typ-Nummer, Gewicht (je 1000 Booster), EDHREC-Rang, Special-Art-ID, Farbidentität (W U B R G), Commander-Flags (c = darf Commander sein, b = in Commander gebannt), Sammlernummer, Sonderdrucke (Scryfall-ID:Sammlernummer:Art, mit Komma getrennt; Art b/s/e/f/x)\n';
out += 'export const MTG_CARDS = [\n' + bySet.map((rows) => '  ' + q(rows.join('\n'))).join(',\n') + '\n];\n';
out += '// MTG_BASICS: je Set die Standardländer-Drucke, eine Zeile pro Druck: Name, Scryfall-ID (Base64), Sammlernummer\n';
out += 'export const MTG_BASICS = [\n' + basics.map((l) => '  ' + q(l.map(([n, sid, num]) => [n, b64(sid), num].join('\t')).join('\n'))).join(',\n') + '\n];\n';
writeFileSync('src/mtgdata.js', out);

const md = `# Importierte Magic-Sets\n\nErzeugt von \`scripts/import-sets.mjs\` am ${TODAY}. ${sets.length} Sets, ${cards.length} Karten, src/mtgdata.js ${(out.length / 1024).toFixed(0)} KB.\n\n${report.join('\n')}\n`;
writeFileSync('docs/mtg-sets.md', md);
console.log(md);
