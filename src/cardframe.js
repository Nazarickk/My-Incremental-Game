// Kartenrahmen je Seltenheit (eigenes Design, SVG, Karte 250 × 350).
// Common: Schiefer · Uncommon: gebürstetes Silber · Rare: poliertes Gold mit Rubinen
// Mythic: Obsidian mit glühenden Lavarissen und Flammen-Gold · Special Art: Holo-Prisma.
// Der Rahmenstreifen ist 12 Einheiten breit, innen liegt der farbige Kartenrahmen (Kartenfarbe).
import { INK, rng } from './cardart.js';

const f = (n) => Math.round(n * 10) / 10;
const B = 12; // Rahmenbreite

// ---------- Farbverläufe, Muster und Filter (einmal je Karte) ----------
export function frameDefs() {
  const stops = (arr) => arr.map((c, i) => `<stop offset="${f(i / (arr.length - 1))}" stop-color="${c}"/>`).join('');
  let s = '';
  // gebürstetes Silber
  s += `<linearGradient id="gS" x1="0" y1="0" x2="1" y2="1">${stops(['#ffffff', '#aeb8c3', '#eef2f5', '#7f8b98', '#e3e8ed', '#97a2ae', '#f8fafc', '#b3bcc6'])}</linearGradient>`;
  s += `<linearGradient id="gSv" x1="0" y1="0" x2="0" y2="1">${stops(['#ffffff', '#c3cbd3', '#7f8b98'])}</linearGradient>`;
  // poliertes Gold
  s += `<linearGradient id="gG" x1="0" y1="0" x2="1" y2="1">${stops(['#fff6c8', '#e2a62a', '#fff0a0', '#a8700e', '#ffd75a', '#8a5a10', '#ffe9a0', '#c98b1a'])}</linearGradient>`;
  s += `<linearGradient id="gGv" x1="0" y1="0" x2="0" y2="1">${stops(['#fff6c8', '#ffcf40', '#a8700e'])}</linearGradient>`;
  // Mythic: Flammen-Gold und Obsidian
  s += `<linearGradient id="gM" x1="0" y1="0" x2="1" y2="1">${stops(['#fff1b8', '#ff9a1a', '#ffe08a', '#d4420a', '#ffc24a', '#b8300a', '#ffe9a8'])}</linearGradient>`;
  s += `<linearGradient id="gMv" x1="0" y1="0" x2="0" y2="1">${stops(['#fff1b8', '#ffb347', '#d4420a'])}</linearGradient>`;
  s += `<linearGradient id="gO" x1="0" y1="0" x2="1" y2="1">${stops(['#3a1a1e', '#140a10', '#2c0f0c', '#0c060a', '#3a140c'])}</linearGradient>`;
  // Common: Schiefer
  s += `<linearGradient id="gC" x1="0" y1="0" x2="1" y2="1">${stops(['#4a4258', '#2b2433', '#3d354a', '#231d2b'])}</linearGradient>`;
  // Holo: zwei gekreuzte Regenbögen
  s += `<linearGradient id="gH1" x1="0" y1="0" x2="1" y2="1">${stops(['#ff5d8f', '#ffb347', '#ffe066', '#7dffb0', '#47d4ff', '#9b6bff', '#ff5df0', '#ffb347'])}</linearGradient>`;
  s += `<linearGradient id="gH2" x1="1" y1="0" x2="0" y2="1">${stops(['#ffffff', '#7ef0ff', '#ff9ef0', '#fff6a0', '#ffffff'])}</linearGradient>`;
  // Muster: gebürstet, Schraffur, Holo-Streifen
  s += `<pattern id="pBr" width="6" height="3" patternUnits="userSpaceOnUse"><path d="M0,1H6" stroke="#fff" stroke-width=".6" opacity=".45"/><path d="M0,2.5H4" stroke="#000" stroke-width=".4" opacity=".12"/></pattern>`;
  s += `<pattern id="pHa" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0V5" stroke="#fff" stroke-width="1" opacity=".07"/></pattern>`;
  s += `<pattern id="pHo" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="14" height="5" fill="#fff" opacity=".38"/><rect y="9" width="14" height="1.5" fill="#fff" opacity=".5"/></pattern>`;
  // Leuchten für Lava und Edelsteine
  s += `<filter id="fGl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  s += `<radialGradient id="gGem" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#ff8aa0"/><stop offset=".7" stop-color="#d0103a"/><stop offset="1" stop-color="#6a0420"/></radialGradient>`;
  s += `<radialGradient id="gFire" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fff8d0"/><stop offset=".35" stop-color="#ffcf40"/><stop offset=".8" stop-color="#ff5a12"/><stop offset="1" stop-color="#8a1a06"/></radialGradient>`;
  s += `<radialGradient id="gCry" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#c9f4ff"/><stop offset="1" stop-color="#b48bff"/></radialGradient>`;
  return s;
}

// ---------- kleine Bausteine ----------
const sparkle = (x, y, r, fill = '#fff', op = 1) =>
  `<path d="M${x},${f(y - r)} Q${x},${y} ${f(x + r)},${y} Q${x},${y} ${x},${f(y + r)} Q${x},${y} ${f(x - r)},${y} Q${x},${y} ${x},${f(y - r)}Z" fill="${fill}" opacity="${op}"/>`;
const ring = (inset, stroke, w = 1, op = 1, rx = 16) =>
  `<rect x="${inset}" y="${inset}" width="${250 - inset * 2}" height="${350 - inset * 2}" rx="${Math.max(2, rx - inset)}" fill="none" stroke="${stroke}" stroke-width="${w}" opacity="${op}"/>`;
// Rahmenstreifen als Pfad mit Loch (für Muster nur auf dem Rand)
const BAND = `M16,0 H234 Q250,0 250,16 V334 Q250,350 234,350 H16 Q0,350 0,334 V16 Q0,0 16,0Z M${B + 4},${B} Q${B},${B} ${B},${B + 4} V${350 - B - 4} Q${B},${350 - B} ${B + 4},${350 - B} H${250 - B - 4} Q${250 - B},${350 - B} ${250 - B},${350 - B - 4} V${B + 4} Q${250 - B},${B} ${250 - B - 4},${B}Z`;
const band = (fill, op = 1) => `<path d="${BAND}" fill="${fill}" fill-rule="evenodd" opacity="${op}"/>`;
const CORNERS = [[0, 0, 1, 1], [250, 0, -1, 1], [0, 350, 1, -1], [250, 350, -1, -1]];
// Element an allen vier Ecken gespiegelt zeichnen (Zeichnung für die Ecke oben links)
const corners = (svg) => CORNERS.map(([x, y, sx, sy]) => `<g transform="translate(${x},${y}) scale(${sx},${sy})">${svg}</g>`).join('');
// entlang beider Seiten wiederholen
function sides(step, from, to, draw) {
  let s = '';
  for (let y = from; y <= to; y += step) s += draw(B / 2, y) + draw(250 - B / 2, y);
  return s;
}

// ---------- Rand (unter dem Kartenrahmen) ----------
export function borderBase(r, seed) {
  let s = '';
  const outer = `<rect width="250" height="350" rx="16"`;
  if (r === 'C') {
    s += `${outer} fill="url(#gC)"/>` + band('url(#pHa)');
    s += ring(1, INK, 2) + ring(4, '#6e6484', 0.8, 0.9) + ring(B - 1, '#141018', 1.2, 0.9);
  } else if (r === 'U') {
    s += `${outer} fill="url(#gS)"/>` + band('url(#pBr)');
    s += ring(1, INK, 2) + ring(3, '#ffffff', 1, 0.9) + ring(B - 2, '#5d6874', 1.2) + ring(B - 0.6, '#ffffff', 0.8, 0.7);
    // Nieten
    s += sides(36, 44, 310, (x, y) => `<circle cx="${x}" cy="${y}" r="2.1" fill="url(#gSv)" stroke="#4a5560" stroke-width=".8"/><circle cx="${f(x - 0.6)}" cy="${f(y - 0.7)}" r=".7" fill="#fff"/>`);
  } else if (r === 'R') {
    s += `${outer} fill="url(#gG)"/>` + band('url(#pBr)', 0.6);
    s += ring(1, INK, 2) + ring(3, '#fff6c8', 1) + ring(B - 2, '#7a4a08', 1.2) + ring(B - 0.6, '#fff6c8', 0.8, 0.8);
    // gravierte Rautenkette
    s += sides(14, 34, 318, (x, y) => `<path d="M${x},${y - 4.5} L${x + 3},${y} L${x},${y + 4.5} L${x - 3},${y}Z" fill="#fff0a0" stroke="#8a5a10" stroke-width=".7"/><circle cx="${x}" cy="${y + 7}" r=".9" fill="#8a5a10"/>`);
    for (let x = 40; x <= 210; x += 14) {
      if (x > 95 && x < 155) continue;
      s += `<path d="M${x - 4.5},${B / 2} L${x},${B / 2 - 3} L${x + 4.5},${B / 2} L${x},${B / 2 + 3}Z" fill="#fff0a0" stroke="#8a5a10" stroke-width=".7"/>`;
    }
  } else if (r === 'M') {
    s += `${outer} fill="url(#gO)"/>`;
    // glühende Lavarisse
    const rnd = rng(seed * 3 + 11);
    let cracks = '';
    const crack = (x0, y0, horiz) => {
      let x = x0, y = y0, d = `M${f(x)},${f(y)}`;
      const n = 3 + Math.floor(rnd() * 3);
      for (let i = 0; i < n; i++) {
        if (horiz) { x += 5 + rnd() * 9; y = 2 + rnd() * (B - 4); } else { y += 5 + rnd() * 9; x = (x0 < 125 ? 2 : 250 - B + 2) + rnd() * (B - 4); }
        d += ` L${f(x)},${f(y)}`;
      }
      cracks += `<path d="${d}" fill="none" stroke="#ff5a12" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffe08a" stroke-width=".8" stroke-linecap="round"/>`;
    };
    for (let y = 26; y < 320; y += 22 + rnd() * 16) crack(6, y, false);
    for (let y = 30; y < 320; y += 22 + rnd() * 16) crack(244, y, false);
    for (let x = 26; x < 210; x += 30 + rnd() * 20) { crack(x, 6, true); crack(x + 8, 344, true); }
    s += `<g filter="url(#fGl)">${cracks}</g>`;
    s += ring(1, INK, 2) + ring(2.6, 'url(#gM)', 1.6) + ring(B - 1.4, 'url(#gM)', 2.4) + ring(B - 0.2, '#3a0c04', 0.8);
    // Funken
    for (let i = 0; i < 22; i++) {
      const side = i % 4, t = rnd();
      const x = side === 0 ? 2 + rnd() * 8 : side === 1 ? 240 + rnd() * 8 : 20 + t * 210;
      const y = side < 2 ? 20 + t * 310 : side === 2 ? 2 + rnd() * 8 : 340 + rnd() * 8;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.5 + rnd() * 0.9)}" fill="#ffd27a" opacity="${f(0.5 + rnd() * 0.5)}"/>`;
    }
  } else if (r === 'S') {
    s += `${outer} fill="url(#gH1)"/>` + band('url(#gH2)', 0.45) + band('url(#pHo)');
    s += ring(1, INK, 2) + ring(3, '#ffffff', 1.2, 0.9) + ring(B - 1, '#ffffff', 1.4, 0.95);
    const rnd = rng(seed + 77);
    for (let i = 0; i < 16; i++) {
      const left = i % 2 === 0;
      const x = (left ? 6 : 244) + (rnd() - 0.5) * 4, y = 24 + rnd() * 300;
      s += sparkle(f(x), f(y), f(2 + rnd() * 2.5), '#fff', f(0.7 + rnd() * 0.3));
    }
  }
  return s;
}

// ---------- Ornamente obenauf (Ecken, Funkeln, Krone) ----------
export function borderTop(r) {
  let s = '';
  if (r === 'C') {
    // schlichte Eckwinkel
    s += corners(`<path d="M5,22 V9 Q5,5 9,5 H22" fill="none" stroke="#8d82a6" stroke-width="1.6" stroke-linecap="round"/>`);
  } else if (r === 'U') {
    // Silber-Ranken in den Ecken
    s += corners(`<path d="M3,30 Q3,3 30,3" fill="none" stroke="#fff" stroke-width="1.4" opacity=".9"/><path d="M8,26 Q9,12 16,12 Q22,12 20,17 Q18,20 15,18" fill="none" stroke="#4a5560" stroke-width="1.4" stroke-linecap="round"/><path d="M26,8 Q12,9 12,16" fill="none" stroke="#4a5560" stroke-width="1.4" stroke-linecap="round"/><circle cx="11" cy="11" r="3.4" fill="url(#gSv)" stroke="${INK}" stroke-width="1.2"/><circle cx="10" cy="10" r="1" fill="#fff"/>`);
  } else if (r === 'R') {
    // Goldene Eckbeschläge mit Rubin
    s += corners(`<path d="M0,40 L0,14 Q0,0 14,0 L40,0 L36,5 L18,6 Q8,7 7,16 L6,36Z" fill="url(#gGv)" stroke="#7a4a08" stroke-width="1"/><path d="M4,26 Q4,4 26,4" fill="none" stroke="#fff6c8" stroke-width="1"/><path d="M14,3 L25,14 L14,25 L3,14Z" fill="url(#gG)" stroke="${INK}" stroke-width="1.4"/><circle cx="14" cy="14" r="5" fill="url(#gGem)" stroke="${INK}" stroke-width="1.2"/>${sparkle(12, 12, 2.2, '#fff')}`);
    s += sparkle(125, 6, 4.5, '#fff') + sparkle(110, 5, 2.4, '#fff', 0.85) + sparkle(140, 5, 2.4, '#fff', 0.85);
  } else if (r === 'M') {
    // Flammen-Ecken mit glühendem Feuerstein
    s += corners(`<path d="M0,48 Q6,34 3,20 Q9,26 10,18 Q8,8 20,3 Q18,10 26,10 Q34,6 48,0 L16,0 Q0,0 0,16Z" fill="url(#gMv)" stroke="#7a1a04" stroke-width="1.1" stroke-linejoin="round"/><g filter="url(#fGl)"><circle cx="13" cy="13" r="6" fill="url(#gFire)" stroke="${INK}" stroke-width="1.3"/></g>${sparkle(11, 11, 2.2, '#fff')}`);
    // Flammenzungen oben und unten
    for (const y of [0, 350]) {
      const k = y ? -1 : 1;
      let d = '';
      for (let x = 70; x <= 180; x += 10) d += `M${x - 5},${y} Q${x - 4},${y + k * 7} ${x},${y + k * (x % 20 ? 9 : 11)} Q${x + 1},${y + k * 5} ${x + 5},${y}Z `;
      s += `<path d="${d}" fill="url(#gMv)" stroke="#7a1a04" stroke-width=".8" stroke-linejoin="round" opacity=".95"/>`;
    }
    // Krone oben in der Mitte
    s += `<g transform="translate(125,1)"><path d="M-16,10 L-18,-1 L-9,5 L0,-3 L9,5 L18,-1 L16,10Z" fill="url(#gMv)" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><g filter="url(#fGl)"><circle cx="0" cy="5" r="3" fill="url(#gFire)" stroke="${INK}" stroke-width="1"/></g></g>`;
  } else if (r === 'S') {
    // Kristall-Prismen in den Ecken
    s += corners(`<path d="M14,1 L27,14 L14,27 L1,14Z" fill="url(#gCry)" stroke="${INK}" stroke-width="1.4"/><path d="M14,1 L14,27 M1,14 L27,14" stroke="#fff" stroke-width=".8" opacity=".8"/><path d="M14,1 L27,14 L14,14Z" fill="#fff" opacity=".45"/><path d="M1,14 L14,27 L14,14Z" fill="#9b6bff" opacity=".35"/>`);
    s += sparkle(125, 6, 5, '#fff') + sparkle(108, 5, 2.6, '#fff', 0.9) + sparkle(142, 5, 2.6, '#fff', 0.9) + sparkle(125, 344, 4, '#fff', 0.9);
  }
  return s;
}

// ---------- Bildfenster-Rahmen ----------
export function artFrame(r, x, y, w, h) {
  const rect = (i, stroke, sw, op = 1) => `<rect x="${f(x - i)}" y="${f(y - i)}" width="${f(w + i * 2)}" height="${f(h + i * 2)}" fill="none" stroke="${stroke}" stroke-width="${sw}" opacity="${op}"/>`;
  let s = '';
  if (r === 'C') s += rect(0, INK, 2.5);
  else if (r === 'U') s += rect(1.8, 'url(#gS)', 3.6) + rect(3.6, INK, 1.2) + rect(0, INK, 1.4);
  else if (r === 'R') {
    s += rect(2, 'url(#gG)', 4) + rect(4, INK, 1.3) + rect(0, INK, 1.4) + rect(2, '#fff6c8', 0.6, 0.8);
    for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) s += `<rect x="${cx - 4}" y="${cy - 4}" width="8" height="8" transform="rotate(45 ${cx} ${cy})" fill="url(#gGv)" stroke="${INK}" stroke-width="1.1"/>`;
  } else if (r === 'M') {
    s += `<g filter="url(#fGl)">${rect(0.5, '#ff7a1a', 2, 0.9)}</g>` + rect(2.4, 'url(#gM)', 4.4) + rect(4.6, INK, 1.3) + rect(0, INK, 1.3);
    for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) s += `<g filter="url(#fGl)"><circle cx="${cx}" cy="${cy}" r="4" fill="url(#gFire)" stroke="${INK}" stroke-width="1.1"/></g>`;
  }
  return s;
}

// Zierlinie in Namens- und Typzeile
export const TRIM = { C: null, U: 'url(#gS)', R: 'url(#gG)', M: 'url(#gM)', S: 'url(#gH1)' };

// ---------- Seltenheits-Plakette unten ----------
const LABEL = { C: 'COMMON', U: 'UNCOMMON', R: 'RARE', M: 'MYTHIC', S: 'SPECIAL ART' };
const PLATE = { C: '#3d354a', U: 'url(#gSv)', R: 'url(#gGv)', M: 'url(#gO)', S: 'url(#gH1)' };
export function rarityPlate(r, cx) {
  const t = LABEL[r];
  const w = t.length * 5.6 + 20;
  const y = 337;
  const tc = r === 'C' || r === 'M' ? '#fff' : INK;
  let s = '';
  // Flügel für R/M/S
  if (r === 'R' || r === 'M' || r === 'S') {
    const fill = r === 'R' ? 'url(#gGv)' : r === 'M' ? 'url(#gMv)' : 'url(#gCry)';
    for (const k of [-1, 1]) {
      const x0 = cx + k * (w / 2 - 2);
      s += `<path d="M${x0},${y - 5} L${x0 + k * 10},${y - 8} L${x0 + k * 7},${y} L${x0 + k * 10},${y + 8} L${x0},${y + 5}Z" fill="${fill}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`;
    }
  }
  const plate = `<rect x="${f(cx - w / 2)}" y="${y - 7}" width="${f(w)}" height="14" rx="7" fill="${PLATE[r]}" stroke="${INK}" stroke-width="1.5"/>`;
  s += r === 'M' ? `${plate}<rect x="${f(cx - w / 2 + 1.5)}" y="${y - 5.5}" width="${f(w - 3)}" height="11" rx="5.5" fill="none" stroke="url(#gM)" stroke-width="1.2"/>` : plate;
  if (r === 'S') s += `<rect x="${f(cx - w / 2)}" y="${y - 7}" width="${f(w)}" height="14" rx="7" fill="url(#pHo)"/>`;
  const txt = `<text x="${cx}" y="${y + 3}" font-size="7.8" font-weight="900" text-anchor="middle" fill="${tc}" letter-spacing=".7">${t}</text>`;
  s += r === 'M' ? `<g filter="url(#fGl)">${txt.replace('#fff', '#ffd27a')}</g>` : txt;
  return s;
}
