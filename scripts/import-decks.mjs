// Liest die Karten aus der Deckbibliothek des Commander Playtesters und schreibt src/decklib.js.
//
//   node scripts/import-decks.mjs <playtester> <forge-editions>
//
// <playtester>      Checkout von mi3kk1/MTG-playtester (Branch Eicler_Multiplayer), wird nur gelesen.
// <forge-editions>  Ordner forge-gui/res/editions aus Card-Forge/forge (Datenquelle des Playtesters),
//                   daraus kommt die Seltenheit. Holen z. B. mit:
//                   git clone --depth 1 --filter=blob:none --sparse https://github.com/Card-Forge/forge
//                   git -C forge sparse-checkout set forge-gui/res/editions
//
// Pro Karte: Name, Scryfall-ID (für den Bild-Link, wie im Playtester), Seltenheit, Farben, Typ.
// Es werden keine Bilder kopiert: das Spiel verlinkt sie nur (cards.scryfall.io).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';

const [pt = '../mtg-playtester', ed = '../forge/forge-gui/res/editions'] = process.argv.slice(2);

// ---------- Kartendaten des Playtesters (src/cards.gz + src/ids.bin) ----------
const lines = gunzipSync(readFileSync(join(pt, 'src/cards.gz'))).toString('utf8').split('\n===\n')[0].split('\n');
const ids = readFileSync(join(pt, 'src/ids.bin'));
const fix = (s) => s.replace(/‚/g, ',').replace(/;/g, ';');
const db = new Map();
let front = 0;
for (const l of lines) {
  if (!l || l[0] === '>') continue;
  const f = l.split('\t');
  const hex = ids.subarray(front * 16, front * 16 + 16).toString('hex');
  front++;
  const sid = /^0+$/.test(hex) ? null : hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.+)$/, '$1-$2-$3-$4-$5');
  db.set(fix(f[0]).toLowerCase(), { name: fix(f[0]), type: f[2], col: f[4] || '', sid });
}

// ---------- Decks ----------
const decks = [];
const cards = new Map(); // Name → { …, decks: Set, commander }
for (const file of readdirSync(join(pt, 'decks')).filter((f) => f.endsWith('.txt')).sort()) {
  const txt = readFileSync(join(pt, 'decks', file), 'utf8');
  const name = (txt.match(/^\/\/ name: (.+)$/m) || [])[1] || file.replace('.txt', '');
  const di = decks.push(name) - 1;
  let section = '';
  for (const raw of txt.split(/\r?\n/)) {
    const l = raw.trim();
    if (!l || l.startsWith('//')) continue;
    const m = l.match(/^(\d+)x?\s+(.+?)\s*$/);
    if (!m) { section = l.toLowerCase(); continue; }
    const full = m[2];
    const face = full.split(' // ')[0];
    const d = db.get(face.toLowerCase()) || db.get(full.toLowerCase());
    if (!d) { console.warn(`Nicht in den Kartendaten: ${full} (${file})`); continue; }
    if (/^Basic\b/.test(d.type) || /^Snow Basic\b/.test(d.type)) continue; // Standardländer nicht in die Booster
    const e = cards.get(full) || { full, ...d, decks: new Set(), commander: false };
    e.decks.add(di);
    if (section.startsWith('commander')) e.commander = true;
    cards.set(full, e);
  }
}

// ---------- Seltenheit aus den Forge-Editionen ----------
// Gezählt werden normale Drucke (Erweiterung, Grundset, Draft, Commander, Starter, Nachdruck), keine Promos.
// Gewählt wird die häufigste Seltenheit; bei Gleichstand die des neuesten Drucks.
const NORMAL = new Set(['Expansion', 'Core', 'Draft', 'Commander', 'Starter', 'Reprint', 'Multiplayer', 'Duel_Deck']);
const prints = new Map(); // Name (klein) → [{ r, date, normal }]
for (const file of readdirSync(ed).filter((f) => f.endsWith('.txt'))) {
  const t = readFileSync(join(ed, file), 'utf8');
  const type = (t.match(/^Type=(.+)$/m) || [])[1] || '';
  const date = (t.match(/^Date=(.+)$/m) || [])[1] || '';
  const body = t.split(/^\[cards\]\s*$/m)[1];
  if (!body) continue;
  for (const l of body.split(/\r?\n/)) {
    if (l.startsWith('[')) break;
    const m = l.match(/^\S+\s+([CURMSL])\s+(.+?)(?:\s+@.*)?$/);
    if (!m) continue;
    const k = m[2].trim().toLowerCase();
    if (!prints.has(k)) prints.set(k, []);
    prints.get(k).push({ r: m[1] === 'S' ? 'R' : m[1] === 'L' ? 'C' : m[1], date, normal: NORMAL.has(type) });
  }
}
function rarityOf(c) {
  let p = prints.get(c.full.toLowerCase()) || prints.get(c.name.toLowerCase());
  if (!p) return null;
  if (p.some((x) => x.normal)) p = p.filter((x) => x.normal);
  const n = {}, last = {};
  for (const x of p) { n[x.r] = (n[x.r] || 0) + 1; if (!last[x.r] || x.date > last[x.r]) last[x.r] = x.date; }
  return Object.keys(n).sort((a, b) => n[b] - n[a] || (last[b] > last[a] ? 1 : -1))[0];
}

const COLS = { W: 'licht', U: 'flut', B: 'schatten', R: 'glut', G: 'hain' };
const out = [];
let guessed = 0;
for (const c of [...cards.values()].sort((a, b) => a.full.localeCompare(b.full))) {
  let r = rarityOf(c);
  if (!r) { // ausgedacht: legendäre Kreaturen Mythic, andere Legenden Rare, Rest Uncommon
    guessed++;
    r = /Legendary.*Creature/.test(c.type) ? 'M' : /Legendary/.test(c.type) ? 'R' : 'U';
  }
  const cols = [...c.col].map((x) => COLS[x]).filter(Boolean).join(',');
  const deckMask = [...c.decks].reduce((a, d) => a | (1 << d), 0);
  out.push([c.full, c.sid || '', r, cols, c.type, deckMask, c.commander ? 1 : 0, r && rarityOf(c) ? 0 : 1]);
}

const count = out.reduce((a, c) => ((a[c[2]] = (a[c[2]] || 0) + 1), a), {});
const js = `// Erzeugt von scripts/import-decks.mjs aus der Deckbibliothek des Commander Playtesters. Nicht von Hand ändern.
// Bilder werden nur verlinkt (Scryfall-ID), nicht kopiert. Seltenheit: Forge-Editionsdaten (häufigste normale Seltenheit).
// [Name, Scryfall-ID, Seltenheit, Farben, Typzeile, Decks (Bitmaske über DECKS), Commander, Seltenheit geschätzt]
export const DECKS = ${JSON.stringify(decks)};
export const DECK_CARDS = [
${out.map((c) => '  ' + JSON.stringify(c)).join(',\n')},
];
`;
writeFileSync('src/decklib.js', js);
console.log(`src/decklib.js: ${out.length} Karten aus ${decks.length} Decks`, count, `${guessed} Seltenheiten geschätzt`,
  `${out.filter((c) => !c[1]).length} ohne Bild-ID`);
