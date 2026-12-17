// Lädt Fotos der echten Booster-Packungen aus dem MTG-Fandom-Wiki (Kategorie „Magic booster images“)
// und schreibt sie klein als data-URLs nach src/boosterart.js (fest eingebaut, kein Nachladen im Spiel).
//
//   node scripts/import-boosters.mjs [cache-ordner]
//
// Läuft in der GitHub Action „Magic-Sets importieren“ nach scripts/import-sets.mjs (braucht src/mtgdata.js).
// Zuordnung: Dateiname enthält den Set-Namen (oder den Set-Code als eigenes Wort). Bevorzugt wird die
// Booster-Art des Sets (Play/Draft), Collector-, Japan-, Jumpstart- und Display-Bilder werden gemieden.
// Sets ohne passendes Bild behalten im Spiel ihr selbst gebautes Design.
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MTG_SETS } from '../src/mtgdata.js';

const CACHE = process.argv[2] || '.cache/mtg';
const API = 'https://mtg.fandom.com/api.php';
const HEADERS = { 'User-Agent': 'TCGMadnessImporter/1.0 (fan project)' };
const WIDTH = 160; // Pixel-Breite der eingebauten Bilder (Packungs-Textur ist 256 breit)
mkdirSync(CACHE, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(params) {
  const url = `${API}?${new URLSearchParams({ format: 'json', ...params })}`;
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, { headers: HEADERS });
    if (res.ok) return res.json();
    console.warn(`${url}: HTTP ${res.status}`);
    await sleep(1500 * (i + 1));
  }
  throw new Error(`API nicht erreichbar: ${url}`);
}

// ---------- Alle Dateien der Kategorie (mit Unterkategorien) ----------
const files = new Map(); // Titel → { thumb, w, h }
async function walk(cat, depth = 0) {
  let cont = {};
  do {
    const r = await api({ action: 'query', generator: 'categorymembers', gcmtitle: cat, gcmlimit: '500', gcmtype: 'file|subcat', prop: 'imageinfo', iiprop: 'url|size', iiurlwidth: String(WIDTH), ...cont });
    for (const p of Object.values((r.query && r.query.pages) || {})) {
      if (p.ns === 14 && depth < 2) await walk(p.title, depth + 1);
      else if (p.ns === 6 && p.imageinfo && p.imageinfo[0]) {
        const ii = p.imageinfo[0];
        files.set(p.title.replace(/^File:/, ''), { thumb: ii.thumburl || ii.url, w: ii.thumbwidth || ii.width, h: ii.thumbheight || ii.height });
      }
    }
    cont = r.continue || null;
    if (cont) delete cont.continue;
    await sleep(300);
  } while (cont && Object.keys(cont).length);
}
await walk('Category:Magic booster images');
console.log(`${files.size} Dateien in der Kategorie`);

// Weitere Bilder außerhalb der Kategorie: Dateien, die mit dem Set-Code beginnen und „booster“ oder „pack“ heißen
for (const [code] of MTG_SETS) {
  const r = await api({ action: 'query', list: 'allimages', aiprefix: `${code} `, ailimit: '100', aiprop: 'url|size', aiurlwidth: String(WIDTH) }).catch(() => null);
  for (const im of ((r && r.query && r.query.allimages) || [])) {
    if (!/booster|[ _]packs?\b/i.test(im.name) || files.has(im.name.replace(/_/g, ' '))) continue;
    // Vorschaubild in passender Breite über imageinfo holen (allimages liefert nur das Original)
    const ii = await api({ action: 'query', titles: `File:${im.name}`, prop: 'imageinfo', iiprop: 'url|size', iiurlwidth: String(WIDTH) }).catch(() => null);
    const pg = ii && ii.query && Object.values(ii.query.pages || {})[0];
    const inf = pg && pg.imageinfo && pg.imageinfo[0];
    if (inf && inf.thumburl) files.set(im.name.replace(/_/g, ' '), { thumb: inf.thumburl, w: inf.thumbwidth, h: inf.thumbheight });
    await sleep(200);
  }
  await sleep(250);
}
console.log(`${files.size} Dateien mit Zusatzsuche`);

// ---------- Zuordnung ----------
const norm = (t) => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const names = [...files.keys()];
const AVOID = /japan|jp\b|jumpstart|display|box|bundle|prerelease|gift|chinese|korean|russian|german|french|italian|spanish|portuguese|sleeve|starter|arena|omega|beginner|topper|case|card\b|cards\b|tin\b|tins\b|packaging|deck|advertisement|summary|showcase|poster|art\b/;
const WEAK = /collector|theme|sample|promo/; // echte Packungen des Sets, aber nur, wenn es nichts Besseres gibt
const out = [];
const report = [];
for (const [code, name, , , , , , , kind] of MTG_SETS) {
  const n = norm(name);
  const short = norm(name.replace(/^.*?:\s*/, '')); // „Kamigawa: Neon Dynasty“ → auch „neon dynasty“
  const cand = names.filter((f) => {
    const g = ` ${norm(f.replace(/\.[a-z]+$/i, ''))} `;
    return g.includes(` ${n} `) || (short.length > 6 && g.includes(` ${short} `)) || g.includes(` ${code.toLowerCase()} `);
  });
  const score = (f) => {
    const g = norm(f);
    let s = 0;
    if (AVOID.test(g)) s -= 10;
    if (WEAK.test(g)) s -= 3;
    if (!/booster|\bpacks?\b/.test(g)) s -= 4;
    if (kind === 'play' && /play/.test(g)) s += 5;
    if (kind === 'draft' && /draft/.test(g)) s += 5;
    if (/\bset booster/.test(g) && kind !== 'set') s -= 3;
    if (/booster/.test(g)) s += 1;
    if (/\bpacks?\b/.test(g)) s += 1;
    if (/\b(1|a|v1)\b/.test(g)) s += 0.5; // erste Variante
    const fi = files.get(f);
    if (fi && fi.h > fi.w * 1.2) s += 2; // hochkant wie eine Packung
    return s;
  };
  cand.sort((a, b) => score(b) - score(a) || a.localeCompare(b));
  const pick = cand.find((f) => score(f) > -5);
  report.push(`- ${code} ${name}: ${pick ? `**${pick}**` : 'kein Bild'}${cand.length ? ` (Kandidaten: ${cand.slice(0, 6).join(' | ')})` : ''}`);
  if (!pick) continue;
  const fi = files.get(pick);
  const file = join(CACHE, `booster-${code}`);
  if (!existsSync(file)) {
    // Fandom liefert Vorschaubilder als WebP, wenn man darum bittet: viel kleiner als PNG
    const res = await fetch(fi.thumb, { headers: { ...HEADERS, Accept: 'image/webp,image/*;q=0.8' } });
    if (!res.ok) { report.push(`  - Laden fehlgeschlagen: HTTP ${res.status}`); continue; }
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    writeFileSync(`${file}.type`, res.headers.get('content-type') || 'image/png');
    await sleep(200);
  }
  const type = (readFileSync(`${file}.type`, 'utf8').split(';')[0] || 'image/png').trim();
  if (!/^image\/(png|jpeg|webp|gif)$/.test(type)) { report.push(`  - kein Bild (${type})`); continue; }
  if (readFileSync(file).length > 80 * 1024) { report.push('  - zu groß, ausgelassen'); continue; }
  out.push([code, `data:${type};base64,${readFileSync(file).toString('base64')}`, pick]);
}

let js = '// Erzeugt von scripts/import-boosters.mjs aus dem MTG-Fandom-Wiki (Kategorie „Magic booster images“). Nicht von Hand ändern.\n';
js += '// Fotos der echten Booster-Packungen, © Wizards of the Coast. Inoffizielles Fanprojekt, fest eingebaut (kein Nachladen).\n';
js += '// BOOSTER_ART: Set-Code → [data-URL, Dateiname im Wiki]\n';
js += 'export const BOOSTER_ART = {\n' + out.map(([c, d, f]) => `  ${JSON.stringify(c)}: [${JSON.stringify(d)}, ${JSON.stringify(f)}]`).join(',\n') + '\n};\n';
writeFileSync('src/boosterart.js', js);
const md = `# Booster-Bilder\n\nErzeugt von \`scripts/import-boosters.mjs\`. ${out.length} von ${MTG_SETS.length} Sets mit Bild, src/boosterart.js ${(js.length / 1024).toFixed(0)} KB, ${files.size} Dateien in der Wiki-Kategorie.\n\n${report.join('\n')}\n\n## Alle Dateien\n\n${names.sort().map((f) => `- ${f}`).join('\n')}\n`;
writeFileSync('docs/booster-bilder.md', md);
console.log(md.slice(0, 4000));
