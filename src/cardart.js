// Gezeichnete Kartenbilder (SVG) im Cartoon-Look: Hintergründe, Kreaturen, Artefakte, Zauber, Länder.
// Alles eigene Motive. Ein Bild ist 200 × 140 Einheiten groß, Boden bei y ≈ 118.
// Hintergründe reichen von y = -100 bis 170, damit Vollbild-Karten (Special Art) hochkant passen.

export const INK = '#2b2140';
const O = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const O2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- Farben ----------
export const PALETTES = {
  glut: { m: '#ff6b4a', d: '#c23b22', l: '#ffb199', a: '#ffd84a', sky: ['#ffe1a0', '#ff8a4f'], ground: '#7a2e1f' },
  flut: { m: '#47a8ff', d: '#1f5fa8', l: '#bfe4ff', a: '#7ef0ff', sky: ['#e8f8ff', '#7cc8ff'], ground: '#2f86d6' },
  hain: { m: '#4fcf6a', d: '#24874a', l: '#c4f5b4', a: '#ffe066', sky: ['#f2ffdc', '#a8e6a0'], ground: '#4caf50' },
  licht: { m: '#ffd84a', d: '#d19a12', l: '#fff6c8', a: '#ffffff', sky: ['#fffdf0', '#ffe39a'], ground: '#ecd68e' },
  schatten: { m: '#9b6bff', d: '#5a34b0', l: '#d6c4ff', a: '#7dffb0', sky: ['#5a4790', '#1e1638'], ground: '#2a2040' },
  neutral: { m: '#b8c2cc', d: '#6b7785', l: '#eef2f5', a: '#7ed6ff', sky: ['#f6ecda', '#e2d2b8'], ground: '#b07a4a' },
};

function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function mix(a, b, t) {
  const A = hex2rgb(a), B = hex2rgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const dark = (c, t = 0.35) => mix(c, '#1a1028', t);
const light = (c, t = 0.45) => mix(c, '#ffffff', t);

/** Palette aus einer Grundfarbe (für Körperfarben einzelner Kreaturen). */
export function bodyPal(hex, accent) {
  return { m: hex, d: dark(hex), l: light(hex), a: accent || light(hex, 0.7) };
}

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- kleine Bausteine ----------
const f = (n) => Math.round(n * 10) / 10;
function eye(x, y, r = 5, look = 0.8) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${O2}/><circle cx="${f(x + look)}" cy="${f(y + 0.6)}" r="${f(r * 0.52)}" fill="${INK}"/><circle cx="${f(x + look - r * 0.22)}" cy="${f(y - r * 0.2)}" r="${f(r * 0.2)}" fill="#fff"/>`;
}
function glowEye(x, y, r, c) {
  return `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="${c}" opacity=".35"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${c}" ${O2}/>`;
}
function star(cx, cy, r, fill, k = 0.45, n = 5, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 ? r * k : r;
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    pts.push(`${f(cx + Math.cos(a) * rr)},${f(cy + Math.sin(a) * rr)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" ${O2}/>`;
}
function sparkle(cx, cy, r, fill = '#fff') {
  return `<path d="M${cx},${cy - r} Q${cx},${cy} ${cx + r},${cy} Q${cx},${cy} ${cx},${cy + r} Q${cx},${cy} ${cx - r},${cy} Q${cx},${cy} ${cx},${cy - r}Z" fill="${fill}"/>`;
}
export function crown(x, y, s = 1, gem = '#ff5d8f') {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-14,0 L-16,-14 L-8,-7 L0,-18 L8,-7 L16,-14 L14,0Z" fill="#ffd84a" ${O2}/><circle cx="0" cy="-5" r="2.6" fill="${gem}" ${O2}/></g>`;
}
function aura(cx, cy, r, c) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" opacity=".28"/><circle cx="${cx}" cy="${cy}" r="${r * 0.7}" fill="${c}" opacity=".25"/>`;
}
function shadow(cx = 100, w = 44) { return `<ellipse cx="${cx}" cy="119" rx="${w}" ry="5" fill="${INK}" opacity=".22"/>`; }
function flame(x, y, s, c1, c2) {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0 C-12,-4 -10,-20 -2,-30 C-2,-20 6,-20 4,-32 C14,-22 14,-6 0,0Z" fill="${c1}" ${O2}/><path d="M0,-3 C-5,-6 -4,-14 0,-18 C1,-12 5,-12 4,-18 C8,-12 7,-5 0,-3Z" fill="${c2}"/></g>`;
}

// ---------- Hintergründe ----------
function skyRect(id, top, bot) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect x="-60" y="-100" width="320" height="270" fill="url(#${id})"/>`;
}
function cloud(x, y, s, c = '#fff', op = 0.9) {
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="${op}"><path d="M-22,6 Q-26,-6 -12,-6 Q-10,-18 4,-14 Q14,-22 22,-8 Q32,-6 28,6Z" fill="${c}"/></g>`;
}

const BG = {
  glut(R) {
    let s = skyRect('sk', '#ffe1a0', '#ff8a4f');
    s += `<circle cx="${150 + R() * 30}" cy="22" r="16" fill="#fff1b0" opacity=".9"/>`;
    s += `<path d="M-60,118 L10,118 L48,52 L62,46 L74,54 L120,118 L260,118 L260,170 L-60,170Z" fill="#8d3a24"/>`;
    s += `<path d="M48,52 L62,46 L74,54 L68,62 L62,56 L56,64Z" fill="#ffb347"/>`;
    s += `<path d="M120,118 L150,80 L166,76 L180,84 L220,118Z" fill="#a84a2c" opacity=".8"/>`;
    s += `<rect x="-60" y="112" width="320" height="58" fill="#7a2e1f"/><path d="M-60,114 Q20,108 100,114 T260,112 L260,120 L-60,120Z" fill="#5e2216"/>`;
    s += `<path d="M30,140 Q60,126 90,136 T150,132" stroke="#ffb347" stroke-width="3" fill="none" opacity=".8"/>`;
    for (let i = 0; i < 10; i++) s += `<circle cx="${f(R() * 200)}" cy="${f(R() * 110 - 20)}" r="${f(0.8 + R() * 1.6)}" fill="#ffe066" opacity=".85"/>`;
    return s;
  },
  flut(R) {
    let s = skyRect('sk', '#e8f8ff', '#7cc8ff');
    s += cloud(40 + R() * 20, 20, 1.1) + cloud(150, 34 + R() * 10, 0.8) + cloud(90, -40, 1.4);
    s += `<rect x="-60" y="96" width="320" height="80" fill="#2f86d6"/>`;
    s += `<path d="M-60,96 Q-40,88 -20,96 T20,96 T60,96 T100,96 T140,96 T180,96 T220,96 T260,96 L260,104 L-60,104Z" fill="#7ad0ff"/>`;
    s += `<path d="M-60,118 Q-30,110 0,118 T60,118 T120,118 T180,118 T240,118" stroke="#bfe9ff" stroke-width="2.5" fill="none" opacity=".8"/>`;
    s += `<path d="M-60,140 Q-30,132 0,140 T60,140 T120,140 T180,140 T240,140" stroke="#bfe9ff" stroke-width="2.5" fill="none" opacity=".6"/>`;
    return s;
  },
  hain(R) {
    let s = skyRect('sk', '#f2ffdc', '#a8e6a0');
    s += `<circle cx="${30 + R() * 20}" cy="18" r="13" fill="#fffbe0" opacity=".9"/>`;
    for (let i = 0; i < 7; i++) {
      const x = -50 + i * 45 + R() * 18, h = 40 + R() * 30, r = 20 + R() * 10;
      s += `<rect x="${f(x - 3)}" y="${f(118 - h)}" width="6" height="${f(h)}" fill="#5c7a3a" opacity=".6"/><circle cx="${f(x)}" cy="${f(118 - h)}" r="${f(r)}" fill="#6fbf6a" opacity=".55"/>`;
    }
    s += `<rect x="-60" y="112" width="320" height="58" fill="#4caf50"/><path d="M-60,113 Q0,106 60,113 T180,112 T260,113 L260,118 L-60,118Z" fill="#3d8a3a"/>`;
    for (let i = 0; i < 14; i++) { const x = R() * 200; s += `<path d="M${f(x)},${f(130 + R() * 30)} l2,-6 l2,6" stroke="#2e7a32" stroke-width="1.5" fill="none"/>`; }
    for (let i = 0; i < 6; i++) s += `<circle cx="${f(R() * 200)}" cy="${f(124 + R() * 30)}" r="2" fill="${['#fff', '#ffe066', '#ff8fb8'][i % 3]}"/>`;
    return s;
  },
  licht(R) {
    let s = skyRect('sk', '#fffdf0', '#ffe39a');
    const sx = 100 + (R() - 0.5) * 40;
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, b = a + 0.12;
      rays += `M${f(sx)},-10 L${f(sx + Math.cos(a) * 260)},${f(-10 + Math.sin(a) * 260)} L${f(sx + Math.cos(b) * 260)},${f(-10 + Math.sin(b) * 260)}Z `;
    }
    s += `<path d="${rays}" fill="#fff" opacity=".35"/><circle cx="${f(sx)}" cy="-10" r="30" fill="#fff8d0"/><circle cx="${f(sx)}" cy="-10" r="22" fill="#fff"/>`;
    s += cloud(30, 40, 1) + cloud(170, 52, 1.2) + cloud(60, -50, 1.4);
    s += `<rect x="-60" y="110" width="320" height="60" fill="#ecd68e"/><path d="M-60,112 Q40,102 100,110 T260,108 L260,118 L-60,118Z" fill="#f6e6a8"/>`;
    s += `<rect x="20" y="96" width="10" height="16" fill="#fff" ${O2}/><path d="M17,96 L25,86 L33,96Z" fill="#ffd84a" ${O2}/>`;
    s += `<rect x="168" y="92" width="12" height="20" fill="#fff" ${O2}/><path d="M165,92 L174,80 L183,92Z" fill="#ffd84a" ${O2}/>`;
    return s;
  },
  schatten(R) {
    let s = skyRect('sk', '#5a4790', '#1e1638');
    for (let i = 0; i < 22; i++) s += `<circle cx="${f(R() * 220 - 10)}" cy="${f(R() * 160 - 90)}" r="${f(0.5 + R() * 1.2)}" fill="#fff" opacity="${f(0.5 + R() * 0.5)}"/>`;
    const mx = 150 + R() * 25;
    s += `<circle cx="${f(mx)}" cy="20" r="15" fill="#f3ecff"/><circle cx="${f(mx + 7)}" cy="16" r="13" fill="#4c3c80"/>`;
    s += `<path d="M10,118 L14,70 L4,56 M14,78 L26,62 M12,92 L0,84" stroke="#120c22" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M184,118 L180,80 L190,66 M181,92 L170,82" stroke="#120c22" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="-60" y="112" width="320" height="58" fill="#2a2040"/><path d="M-60,113 Q20,106 100,113 T260,112 L260,118 L-60,118Z" fill="#1f1733"/>`;
    s += `<ellipse cx="50" cy="114" rx="60" ry="6" fill="#b9a6ff" opacity=".18"/><ellipse cx="160" cy="120" rx="70" ry="7" fill="#b9a6ff" opacity=".15"/>`;
    return s;
  },
  // Artefakte stehen im Kartenladen: Regale voller Packs
  neutral(R) {
    let s = `<rect x="-60" y="-100" width="320" height="270" fill="#f6ecda"/>`;
    for (let row = 0; row < 6; row++) {
      const y = -70 + row * 30;
      s += `<rect x="-60" y="${y + 22}" width="320" height="5" fill="#a0683e"/>`;
      for (let i = 0; i < 26; i++) {
        const c = ['#ff6b4a', '#47a8ff', '#4fcf6a', '#ffd84a', '#9b6bff'][(i + row * 2 + Math.floor(R() * 2)) % 5];
        s += `<rect x="${-58 + i * 12.4}" y="${y + 6}" width="10" height="16" rx="1.5" fill="${c}" opacity=".55"/>`;
      }
    }
    s += `<rect x="-60" y="108" width="320" height="62" fill="#b07a4a"/><rect x="-60" y="108" width="320" height="6" fill="#8a5a34"/>`;
    for (let i = 0; i < 8; i++) s += `<line x1="${-40 + i * 40}" y1="114" x2="${-60 + i * 40}" y2="170" stroke="#8a5a34" stroke-width="1.5"/>`;
    return s;
  },
  // Special Art: Kosmos mit Regenbogenwirbel
  kosmos(R) {
    let s = `<defs><radialGradient id="ko" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#ff9ad5"/><stop offset=".45" stop-color="#7a5cff"/><stop offset="1" stop-color="#140c30"/></radialGradient></defs><rect x="-60" y="-100" width="320" height="400" fill="url(#ko)"/>`;
    const cols = ['#ff5d8f', '#ffb347', '#ffe066', '#7ed6c0', '#47a8ff', '#9b6bff'];
    for (let i = 0; i < 6; i++) s += `<circle cx="100" cy="70" r="${40 + i * 22}" fill="none" stroke="${cols[i]}" stroke-width="7" opacity=".35" stroke-dasharray="${30 + i * 10} ${18 + i * 6}" transform="rotate(${i * 27} 100 70)"/>`;
    for (let i = 0; i < 30; i++) s += sparkle(f(R() * 240 - 20), f(R() * 260 - 100), f(1.5 + R() * 3), '#fff');
    return s;
  },
};

function splitBg(k1, k2, R) {
  return `<defs><clipPath id="cl"><polygon points="-60,-100 150,-100 50,170 -60,170"/></clipPath><clipPath id="cr"><polygon points="150,-100 260,-100 260,170 50,170"/></clipPath></defs><g clip-path="url(#cl)">${BG[k1](R).replace(/id="sk"/, 'id="sk1"').replace(/url\(#sk\)/, 'url(#sk1)')}</g><g clip-path="url(#cr)">${BG[k2](R).replace(/id="sk"/, 'id="sk2"').replace(/url\(#sk\)/, 'url(#sk2)')}</g><line x1="150" y1="-100" x2="50" y2="170" stroke="#fff" stroke-width="3" opacity=".7"/>`;
}

// ---------- Kreaturen ----------
// p = { m: Hauptfarbe, d: dunkel, l: hell, a: Akzent }
const CREATURES = {
  drache(p) {
    let s = shadow(108, 58);
    s += `<path d="M130,100 C165,112 180,95 186,76 C190,92 178,124 128,114Z" fill="${p.m}" ${O}/>`;
    s += `<path d="M96,66 L40,20 L52,46 L26,44 L48,64 L30,74 L84,84Z" fill="${p.d}" ${O}/>`;
    s += `<path d="M118,64 L172,16 L164,44 L190,40 L170,62 L186,72 L128,84Z" fill="${p.d}" ${O}/>`;
    s += `<path d="M118,64 L172,16 L164,44Z M118,64 L164,44 L170,62Z" fill="${p.l}" opacity=".35"/>`;
    s += `<ellipse cx="86" cy="112" rx="10" ry="8" fill="${p.m}" ${O}/><ellipse cx="128" cy="112" rx="10" ry="8" fill="${p.m}" ${O}/>`;
    s += `<ellipse cx="108" cy="94" rx="38" ry="24" fill="${p.m}" ${O}/>`;
    s += `<ellipse cx="102" cy="100" rx="22" ry="14" fill="${p.l}"/><path d="M84,96 L120,96 M86,103 L118,103" stroke="${p.d}" stroke-width="1.5" opacity=".6"/>`;
    s += `<path d="M90,86 Q78,64 70,48 L90,42 Q96,62 110,78Z" fill="${p.m}" ${O}/>`;
    s += `<path d="M120,72 l6,-8 l3,9 M130,74 l7,-6 l1,9 M140,80 l8,-4 l-1,8" fill="${p.a}" ${O2}/>`;
    s += `<path d="M86,30 L98,12 L94,33Z" fill="${p.a}" ${O2}/><path d="M76,28 L80,10 L72,30Z" fill="${p.a}" ${O2}/>`;
    s += `<ellipse cx="78" cy="40" rx="20" ry="15" fill="${p.m}" ${O}/><ellipse cx="60" cy="47" rx="15" ry="9" fill="${p.m}" ${O}/>`;
    s += `<circle cx="52" cy="44" r="1.6" fill="${INK}"/><path d="M48,52 Q58,56 70,52" stroke="${INK}" stroke-width="2" fill="none"/>`;
    s += eye(80, 37, 5.5, -1);
    s += `<path d="M73,30 L87,32" stroke="${INK}" stroke-width="2.5"/>`;
    return s;
  },
  golem(p) {
    let s = shadow(100, 50);
    s += `<rect x="76" y="98" width="18" height="20" rx="4" fill="${p.d}" ${O}/><rect x="106" y="98" width="18" height="20" rx="4" fill="${p.d}" ${O}/>`;
    s += `<path d="M68,56 L132,56 L138,100 L62,100Z" fill="${p.m}" ${O}/>`;
    s += `<path d="M76,66 L92,74 L84,88 M118,64 L110,80 L124,90" stroke="${p.a}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="42" y="56" width="26" height="48" rx="9" fill="${p.m}" ${O}/><rect x="132" y="56" width="26" height="48" rx="9" fill="${p.m}" ${O}/>`;
    s += `<rect x="40" y="96" width="30" height="18" rx="7" fill="${p.d}" ${O}/><rect x="130" y="96" width="30" height="18" rx="7" fill="${p.d}" ${O}/>`;
    s += `<rect x="84" y="30" width="32" height="28" rx="6" fill="${p.m}" ${O}/>`;
    s += glowEye(93, 43, 3.6, p.a) + glowEye(107, 43, 3.6, p.a);
    s += `<path d="M86,58 Q100,64 114,58" stroke="${p.d}" stroke-width="2" fill="none"/>`;
    s += `<path d="M70,56 Q80,50 92,56 Q98,52 104,56" fill="${p.l}" opacity=".7"/><circle cx="56" cy="62" r="5" fill="${p.l}" opacity=".6"/>`;
    return s;
  },
  fuchs(p) {
    let s = shadow(110, 46);
    s += `<path d="M118,112 C168,118 178,62 150,52 C160,80 140,96 116,96Z" fill="${p.m}" ${O}/><path d="M150,52 C160,62 162,72 160,80 C152,74 150,64 150,52Z" fill="#fff" ${O2}/>`;
    s += `<ellipse cx="100" cy="94" rx="26" ry="24" fill="${p.m}" ${O}/><ellipse cx="98" cy="96" rx="13" ry="17" fill="#fff"/>`;
    s += `<rect x="86" y="104" width="9" height="15" rx="4" fill="${p.d}" ${O2}/><rect x="104" y="104" width="9" height="15" rx="4" fill="${p.d}" ${O2}/>`;
    s += `<path d="M80,50 L76,20 L98,40Z" fill="${p.m}" ${O}/><path d="M120,50 L124,20 L102,40Z" fill="${p.m}" ${O}/>`;
    s += `<path d="M81,44 L79,28 L92,40Z M119,44 L121,28 L108,40Z" fill="${p.d}"/>`;
    s += `<ellipse cx="100" cy="56" rx="25" ry="19" fill="${p.m}" ${O}/>`;
    s += `<path d="M82,60 Q100,86 118,60 Q108,66 100,64 Q92,66 82,60Z" fill="#fff" ${O2}/><circle cx="100" cy="72" r="3" fill="${INK}"/>`;
    s += eye(90, 54, 4.5) + eye(110, 54, 4.5);
    return s;
  },
  wichtel(p) {
    let s = shadow(100, 34);
    s += `<ellipse cx="90" cy="117" rx="9" ry="4" fill="${p.d}" ${O2}/><ellipse cx="110" cy="117" rx="9" ry="4" fill="${p.d}" ${O2}/>`;
    s += `<rect x="86" y="100" width="7" height="16" fill="${p.m}" ${O2}/><rect x="107" y="100" width="7" height="16" fill="${p.m}" ${O2}/>`;
    s += `<path d="M78,104 L84,76 L116,76 L122,104 L110,100 L100,106 L90,100Z" fill="${p.d}" ${O}/>`;
    s += `<path d="M84,80 Q66,86 62,72" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M84,80 Q66,86 62,72" stroke="${p.m}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="58" y="44" width="5" height="30" rx="2" fill="#8a5a3b" ${O2}/>` + flame(60.5, 46, 0.7, '#ff8a3d', '#ffe066');
    s += `<path d="M116,80 Q132,88 136,98" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M116,80 Q132,88 136,98" stroke="${p.m}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M78,56 L44,40 L76,68Z" fill="${p.m}" ${O}/><path d="M122,56 L156,40 L124,68Z" fill="${p.m}" ${O}/>`;
    s += `<ellipse cx="100" cy="58" rx="26" ry="22" fill="${p.m}" ${O}/>`;
    s += `<path d="M84,66 Q100,82 116,66Z" fill="${INK}"/><path d="M89,67 l3,5 l3,-5 M105,67 l3,5 l3,-5" fill="#fff"/>`;
    s += `<ellipse cx="100" cy="60" rx="5" ry="4" fill="${p.d}" ${O2}/>` + eye(90, 50, 5.5, 1) + eye(111, 49, 4.5, -1);
    return s;
  },
  geist(p) {
    let s = aura(100, 66, 52, p.a);
    s += `<path d="M66,112 L66,62 Q66,22 100,22 Q134,22 134,62 L134,112 Q126,100 118,112 Q110,100 100,112 Q90,100 82,112 Q74,100 66,112Z" fill="${p.l}" opacity=".95" ${O}/>`;
    s += `<path d="M68,66 Q48,70 44,56" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M68,66 Q48,70 44,56" stroke="${p.l}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M132,66 Q152,74 158,62" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M132,66 Q152,74 158,62" stroke="${p.l}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="88" cy="54" rx="6" ry="9" fill="${INK}"/><ellipse cx="112" cy="54" rx="6" ry="9" fill="${INK}"/><circle cx="86" cy="50" r="2" fill="#fff"/><circle cx="110" cy="50" r="2" fill="#fff"/>`;
    s += `<ellipse cx="100" cy="74" rx="6" ry="7" fill="${INK}"/><ellipse cx="80" cy="64" rx="5" ry="3" fill="#ff9ab8" opacity=".6"/><ellipse cx="120" cy="64" rx="5" ry="3" fill="#ff9ab8" opacity=".6"/>`;
    return s;
  },
  kroete(p) {
    let s = shadow(100, 52);
    s += `<ellipse cx="64" cy="112" rx="14" ry="7" fill="${p.m}" ${O}/><ellipse cx="136" cy="112" rx="14" ry="7" fill="${p.m}" ${O}/>`;
    s += `<ellipse cx="100" cy="96" rx="44" ry="24" fill="${p.m}" ${O}/><ellipse cx="100" cy="104" rx="28" ry="13" fill="${p.l}"/>`;
    s += `<circle cx="80" cy="72" r="13" fill="${p.m}" ${O}/><circle cx="120" cy="72" r="13" fill="${p.m}" ${O}/>`;
    s += eye(80, 71, 7.5) + eye(120, 71, 7.5, -0.8);
    s += `<path d="M70,92 Q100,104 130,92" stroke="${INK}" stroke-width="2.5" fill="none"/>`;
    s += `<circle cx="70" cy="86" r="4" fill="${p.d}"/><circle cx="132" cy="88" r="3" fill="${p.d}"/><circle cx="120" cy="104" r="3.5" fill="${p.d}"/><circle cx="76" cy="104" r="2.5" fill="${p.d}"/>`;
    s += `<ellipse cx="82" cy="116" rx="10" ry="5" fill="${p.m}" ${O2}/><ellipse cx="118" cy="116" rx="10" ry="5" fill="${p.m}" ${O2}/>`;
    return s;
  },
  wal(p) {
    let s = '';
    s += cloud(40, 110, 1.4, '#fff', 0.85) + cloud(160, 104, 1.2, '#fff', 0.85);
    s += `<path d="M150,64 Q170,60 176,44 L192,34 Q186,54 194,70 L178,66 Q168,78 148,80Z" fill="${p.m}" ${O}/>`;
    s += `<path d="M24,72 Q24,36 80,34 Q140,34 156,66 Q152,96 92,98 Q30,98 24,72Z" fill="${p.m}" ${O}/>`;
    s += `<path d="M28,78 Q40,96 92,98 Q140,96 152,74 Q120,86 80,84 Q44,84 28,78Z" fill="${p.l}" ${O2}/>`;
    s += `<path d="M44,86 L130,86 M50,92 L120,92" stroke="${p.d}" stroke-width="1.5" opacity=".5"/>`;
    s += `<path d="M90,82 Q96,104 112,108 Q108,94 104,82Z" fill="${p.d}" ${O2}/>`;
    s += eye(52, 64, 4.5, -0.6) + `<path d="M28,74 Q40,78 50,76" stroke="${INK}" stroke-width="2" fill="none"/>`;
    s += `<path d="M64,34 Q60,20 66,10 M64,34 Q72,22 80,18" stroke="${p.a}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="66" cy="8" r="3" fill="${p.a}"/><circle cx="82" cy="16" r="2.5" fill="${p.a}"/>`;
    return s;
  },
  hirsch(p) {
    let s = shadow(112, 46);
    s += `<rect x="86" y="82" width="7" height="36" rx="3" fill="${p.d}" ${O2}/><rect x="98" y="84" width="7" height="34" rx="3" fill="${p.m}" ${O2}/>`;
    s += `<rect x="124" y="82" width="7" height="36" rx="3" fill="${p.d}" ${O2}/><rect x="136" y="84" width="7" height="34" rx="3" fill="${p.m}" ${O2}/>`;
    s += `<path d="M146,70 Q156,66 158,74" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="114" cy="78" rx="36" ry="17" fill="${p.m}" ${O}/><ellipse cx="112" cy="84" rx="22" ry="8" fill="${p.l}"/>`;
    s += `<circle cx="126" cy="72" r="2.5" fill="#fff"/><circle cx="136" cy="78" r="2" fill="#fff"/><circle cx="118" cy="70" r="2" fill="#fff"/>`;
    s += `<path d="M84,74 Q76,56 70,44 L86,40 Q90,56 98,70Z" fill="${p.m}" ${O}/>`;
    const ant = 'M76,34 L68,14 L58,8 M68,14 L72,2 M70,20 L56,18 M84,32 L92,12 L104,6 M92,12 L90,0 M90,18 L104,16';
    s += `<path d="${ant}" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${ant}" stroke="${p.a}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="M70,32 L58,26 L66,38Z M90,32 L102,26 L94,38Z" fill="${p.m}" ${O2}/>`;
    s += `<ellipse cx="78" cy="40" rx="13" ry="11" fill="${p.m}" ${O}/><ellipse cx="68" cy="48" rx="9" ry="7" fill="${p.l}" ${O2}/><circle cx="63" cy="47" r="2.5" fill="${INK}"/>`;
    s += eye(80, 37, 4, -0.8);
    return s;
  },
  ritter(p) {
    let s = shadow(100, 40);
    s += `<path d="M80,62 L70,116 L130,116 L120,62Z" fill="${p.d}" ${O}/>`;
    s += `<rect x="86" y="96" width="11" height="22" rx="3" fill="#8b95a1" ${O2}/><rect x="103" y="96" width="11" height="22" rx="3" fill="#8b95a1" ${O2}/>`;
    s += `<path d="M82,62 L118,62 L122,100 L78,100Z" fill="#c9d3dc" ${O}/><path d="M100,64 L100,98" stroke="${p.m}" stroke-width="5"/><path d="M82,80 L118,80" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`;
    s += `<path d="M138,18 L146,12 L144,22 L134,74 L128,72Z" fill="#eef2f5" ${O2}/><rect x="122" y="70" width="20" height="5" rx="2" fill="${p.a}" ${O2} transform="rotate(12 132 72)"/>`;
    s += `<circle cx="130" cy="80" r="6" fill="#c9d3dc" ${O2}/>`;
    s += `<path d="M56,66 L84,66 L84,88 Q84,104 70,110 Q56,104 56,88Z" fill="${p.m}" ${O}/><path d="M70,72 L70,102 M60,84 L80,84" stroke="${p.a}" stroke-width="4"/>`;
    s += `<path d="M84,56 Q84,30 100,30 Q116,30 116,56 L116,64 L84,64Z" fill="#c9d3dc" ${O}/><rect x="88" y="44" width="24" height="5" rx="2" fill="${INK}"/>`;
    s += `<path d="M100,30 Q104,14 120,10 Q112,20 116,30 Q108,24 100,30Z" fill="${p.m}" ${O2}/>`;
    s += `<path d="M90,36 Q96,32 104,34" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`;
    return s;
  },
  pilz(p) {
    let s = shadow(100, 40);
    s += `<path d="M82,72 Q76,116 84,118 L116,118 Q124,116 118,72Z" fill="#f6e8cc" ${O}/>`;
    s += `<path d="M82,90 Q70,96 66,108" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M82,90 Q70,96 66,108" stroke="#f6e8cc" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M118,90 Q130,94 136,84" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M118,90 Q130,94 136,84" stroke="#f6e8cc" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += eye(93, 90, 4.5) + eye(108, 90, 4.5) + `<path d="M95,102 Q101,108 107,102" stroke="${INK}" stroke-width="2.2" fill="none"/>`;
    s += `<ellipse cx="88" cy="99" rx="4" ry="2.5" fill="#ff9ab8" opacity=".7"/><ellipse cx="113" cy="99" rx="4" ry="2.5" fill="#ff9ab8" opacity=".7"/>`;
    s += `<path d="M50,74 Q56,24 100,22 Q144,24 150,74 Q100,86 50,74Z" fill="${p.m}" ${O}/>`;
    s += `<circle cx="78" cy="48" r="7" fill="#fff" ${O2}/><circle cx="106" cy="36" r="6" fill="#fff" ${O2}/><circle cx="126" cy="56" r="7.5" fill="#fff" ${O2}/><circle cx="96" cy="62" r="4.5" fill="#fff" ${O2}/>`;
    s += `<path d="M62,58 Q70,40 86,32" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>`;
    return s;
  },
  vogel(p) {
    let s = shadow(100, 30);
    s += `<path d="M92,96 L80,126 L94,112 L100,130 L106,112 L120,126 L108,96Z" fill="${p.a}" ${O}/>`;
    s += `<path d="M84,74 Q50,70 30,36 Q50,46 56,40 Q62,54 72,50 Q76,62 90,62Z" fill="${p.d}" ${O}/>`;
    s += `<path d="M116,74 Q150,70 170,36 Q150,46 144,40 Q138,54 128,50 Q124,62 110,62Z" fill="${p.d}" ${O}/>`;
    s += `<ellipse cx="100" cy="82" rx="22" ry="22" fill="${p.m}" ${O}/><ellipse cx="100" cy="88" rx="13" ry="14" fill="${p.l}"/>`;
    s += `<path d="M100,36 Q96,20 104,14 Q102,24 108,28 Q110,22 116,22 Q110,32 108,38Z" fill="${p.a}" ${O2}/>`;
    s += `<circle cx="100" cy="50" r="16" fill="${p.m}" ${O}/>`;
    s += `<path d="M96,54 L100,66 L104,54Z" fill="#ffb347" ${O2}/>` + eye(93, 47, 4) + eye(107, 47, 4, -0.6);
    s += `<path d="M90,104 l-4,8 M110,104 l4,8" stroke="${INK}" stroke-width="2.5"/>`;
    return s;
  },
  eule(p) {
    let s = `<rect x="30" y="112" width="140" height="8" rx="4" fill="#8a5a3b" ${O2}/><path d="M150,112 L160,100" stroke="${INK}" stroke-width="4"/>`;
    s += `<path d="M72,60 Q60,90 76,112 L84,84Z" fill="${p.d}" ${O}/><path d="M128,60 Q140,90 124,112 L116,84Z" fill="${p.d}" ${O}/>`;
    s += `<ellipse cx="100" cy="80" rx="30" ry="34" fill="${p.m}" ${O}/><ellipse cx="100" cy="92" rx="18" ry="20" fill="${p.l}"/>`;
    s += `<path d="M90,86 l4,4 l4,-4 M102,86 l4,4 l4,-4 M96,96 l4,4 l4,-4" stroke="${p.d}" stroke-width="1.8" fill="none"/>`;
    s += `<path d="M76,52 L70,30 L88,46Z M124,52 L130,30 L112,46Z" fill="${p.m}" ${O}/>`;
    s += `<circle cx="88" cy="60" r="13" fill="${p.l}" ${O2}/><circle cx="112" cy="60" r="13" fill="${p.l}" ${O2}/>`;
    s += eye(88, 60, 8.5, 0.5) + eye(112, 60, 8.5, -0.5);
    s += `<path d="M96,68 L100,78 L104,68Z" fill="#ffb347" ${O2}/>`;
    s += `<path d="M88,112 l-3,4 M92,112 l0,5 M108,112 l0,5 M112,112 l3,4" stroke="#ffb347" stroke-width="3" stroke-linecap="round"/>`;
    return s;
  },
  schlange(p) {
    const body = 'M36,112 C60,92 92,126 112,104 C130,84 96,72 112,56 C122,46 138,48 142,40';
    let s = shadow(90, 56);
    s += `<path d="${body}" stroke="${INK}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="${body}" stroke="${p.m}" stroke-width="16.5" fill="none" stroke-linecap="round"/>`;
    s += `<path d="${body}" stroke="${p.d}" stroke-width="6" fill="none" stroke-dasharray="3 9" stroke-linecap="round"/>`;
    s += `<path d="M150,38 L166,36 L162,32 M166,36 L162,40" stroke="#ff4a6a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="146" cy="36" rx="16" ry="11" fill="${p.m}" ${O} transform="rotate(-12 146 36)"/>`;
    s += eye(146, 31, 4.5, 1) + `<path d="M140,24 Q146,20 152,22" stroke="${INK}" stroke-width="2" fill="none"/>`;
    s += `<path d="M28,114 L22,120" stroke="${p.m}" stroke-width="5" stroke-linecap="round"/>`;
    return s;
  },
  kaefer(p) {
    let s = shadow(104, 50);
    s += `<path d="M74,104 l-10,14 M94,106 l-4,12 M120,106 l4,12 M140,102 l10,14" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<circle cx="58" cy="90" r="16" fill="${p.d}" ${O}/>`;
    s += `<path d="M48,82 Q36,62 46,46 Q48,62 58,76" fill="${p.a}" ${O2}/>`;
    s += eye(52, 90, 4.5, -1);
    s += `<path d="M64,106 Q62,56 108,52 Q152,54 154,106Z" fill="${p.m}" ${O}/><path d="M108,52 L108,106" stroke="${INK}" stroke-width="2.5"/>`;
    s += `<path d="M78,70 Q88,60 100,58" stroke="#fff" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/>`;
    s += `<circle cx="88" cy="88" r="5" fill="${p.d}"/><circle cx="128" cy="80" r="6" fill="${p.d}"/><circle cx="134" cy="96" r="4" fill="${p.d}"/>`;
    return s;
  },
  katze(p) {
    let s = shadow(104, 44);
    s += `<path d="M120,112 Q156,110 150,80 Q146,66 136,70 Q146,86 130,100" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M120,112 Q156,110 150,80 Q146,66 136,70 Q146,86 130,100" stroke="${p.m}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="100" cy="94" rx="27" ry="25" fill="${p.m}" ${O}/><ellipse cx="100" cy="98" rx="14" ry="16" fill="${p.l}"/>`;
    s += `<path d="M78,86 l8,2 M76,96 l8,0 M122,86 l-8,2 M124,96 l-8,0" stroke="${p.d}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<ellipse cx="90" cy="117" rx="8" ry="5" fill="${p.m}" ${O2}/><ellipse cx="110" cy="117" rx="8" ry="5" fill="${p.m}" ${O2}/>`;
    s += `<path d="M78,50 L80,28 L94,42Z M122,50 L120,28 L106,42Z" fill="${p.m}" ${O}/><path d="M82,44 L83,34 L90,41Z M118,44 L117,34 L110,41Z" fill="#ff9ab8"/>`;
    s += `<ellipse cx="100" cy="56" rx="25" ry="20" fill="${p.m}" ${O}/>`;
    s += `<path d="M96,46 l0,-8 M100,46 l0,-9 M104,46 l0,-8" stroke="${p.d}" stroke-width="2.5" stroke-linecap="round"/>`;
    s += eye(90, 54, 5) + eye(110, 54, 5, -0.5);
    s += `<path d="M97,63 L103,63 L100,66Z" fill="#ff7aa0" ${O2}/><path d="M100,66 Q96,71 92,68 M100,66 Q104,71 108,68" stroke="${INK}" stroke-width="1.8" fill="none"/>`;
    s += `<path d="M74,62 l-12,-2 M74,66 l-12,2 M126,62 l12,-2 M126,66 l12,2" stroke="${INK}" stroke-width="1.3"/>`;
    return s;
  },
  oktopus(p) {
    let s = shadow(100, 56);
    const t = ['M76,72 Q50,90 56,112 Q62,124 48,124', 'M86,78 Q74,104 84,120', 'M100,80 Q100,104 92,124', 'M112,80 Q118,100 112,122', 'M122,76 Q140,98 132,116 Q128,124 140,126', 'M128,70 Q158,80 160,100 Q162,112 172,108'];
    for (const d of t) s += `<path d="${d}" stroke="${INK}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${p.m}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M44,90 Q30,96 34,108" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M44,90 Q30,96 34,108" stroke="${p.m}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="100" cy="52" rx="36" ry="34" fill="${p.m}" ${O}/>`;
    s += `<circle cx="82" cy="34" r="4" fill="${p.l}"/><circle cx="118" cy="30" r="5" fill="${p.l}"/><circle cx="108" cy="22" r="3" fill="${p.l}"/>`;
    s += eye(88, 58, 7) + eye(112, 58, 7, -0.6);
    s += `<path d="M94,72 Q100,77 106,72" stroke="${INK}" stroke-width="2.2" fill="none"/>`;
    return s;
  },
  schildkroete(p) {
    let s = shadow(104, 58);
    s += `<ellipse cx="72" cy="112" rx="11" ry="7" fill="#8fd18a" ${O2}/><ellipse cx="138" cy="112" rx="11" ry="7" fill="#8fd18a" ${O2}/>`;
    s += `<path d="M58,92 Q36,96 34,80 Q34,66 48,66 Q60,68 66,84Z" fill="#8fd18a" ${O}/>` + eye(44, 74, 4, -1) + `<path d="M36,84 Q42,86 46,84" stroke="${INK}" stroke-width="2" fill="none"/>`;
    s += `<path d="M154,96 L166,92 L156,104Z" fill="#8fd18a" ${O2}/>`;
    s += `<path d="M54,104 Q58,46 106,44 Q154,46 158,104Z" fill="${p.m}" ${O}/>`;
    s += `<path d="M90,56 L122,56 L130,76 L114,94 L98,94 L82,76Z" fill="none" stroke="${p.d}" stroke-width="2.5"/><path d="M90,56 L82,50 M122,56 L130,50 M130,76 L150,80 M82,76 L62,80 M98,94 L94,104 M114,94 L118,104" stroke="${p.d}" stroke-width="2.5"/>`;
    s += `<path d="M50,104 L162,104" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M52,104 L160,104" stroke="${p.l}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M106,44 L106,28" stroke="${INK}" stroke-width="3"/><path d="M106,30 Q90,20 86,30 Q96,24 106,30 Q112,16 124,20 Q112,22 106,30" fill="${p.a}" ${O2}/>`;
    return s;
  },
  magier(p) {
    let s = shadow(100, 34);
    s += `<path d="M138,16 L138,118" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M138,18 L138,116" stroke="#8a5a3b" stroke-width="3.5" stroke-linecap="round"/>`;
    s += aura(138, 16, 14, p.a) + `<circle cx="138" cy="16" r="7" fill="${p.a}" ${O2}/>`;
    s += `<path d="M70,118 L82,62 Q100,52 118,62 L130,118Z" fill="${p.m}" ${O}/>`;
    s += `<path d="M72,112 L128,112" stroke="${p.a}" stroke-width="4"/><path d="M100,62 L100,118" stroke="${p.d}" stroke-width="2"/>`;
    s += `<path d="M118,70 Q130,76 134,70" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M118,70 Q130,76 134,70" stroke="${p.m}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="136" cy="70" r="4" fill="#ffd9b8" ${O2}/>`;
    s += `<path d="M82,70 Q70,82 74,90" stroke="${INK}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M82,70 Q70,82 74,90" stroke="${p.m}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="74" cy="92" r="4" fill="#ffd9b8" ${O2}/>`;
    s += sparkle(70, 100, 5, p.a) + sparkle(62, 88, 3, p.a);
    s += `<circle cx="100" cy="52" r="13" fill="#ffd9b8" ${O}/>`;
    s += `<path d="M88,56 Q100,84 112,56 Q100,62 88,56Z" fill="#f2f2f2" ${O2}/>`;
    s += eye(95, 50, 3.4) + eye(105, 50, 3.4);
    s += `<path d="M76,42 Q100,48 124,42 Q120,34 112,34 Q106,8 94,2 Q98,20 88,34 Q80,34 76,42Z" fill="${p.d}" ${O}/>`;
    s += `<path d="M86,36 Q100,40 114,36" stroke="${p.a}" stroke-width="3.5" fill="none"/>` + star(96, 22, 3.5, p.a);
    return s;
  },
  schleim(p) {
    let s = shadow(100, 44);
    s += `<path d="M58,116 Q50,72 100,52 Q150,72 142,116 Q122,122 100,116 Q78,122 58,116Z" fill="${p.m}" opacity=".88" ${O}/>`;
    s += `<circle cx="116" cy="98" r="8" fill="#ffd84a" ${O2} opacity=".8"/><text x="116" y="101.5" font-size="9" font-weight="900" text-anchor="middle" fill="${INK}" opacity=".7">$</text>`;
    s += `<ellipse cx="80" cy="74" rx="8" ry="12" fill="#fff" opacity=".55" transform="rotate(30 80 74)"/><circle cx="72" cy="92" r="3" fill="#fff" opacity=".5"/>`;
    s += eye(90, 82, 6) + eye(110, 82, 6, -0.6) + `<path d="M94,96 Q100,101 106,96" stroke="${INK}" stroke-width="2.2" fill="none"/>`;
    s += `<circle cx="146" cy="108" r="6" fill="${p.m}" opacity=".85" ${O2}/><circle cx="52" cy="112" r="4" fill="${p.m}" opacity=".85" ${O2}/>`;
    return s;
  },
  wolf(p) {
    let s = shadow(110, 52);
    s += `<path d="M144,78 Q170,74 176,56 Q172,82 148,92Z" fill="${p.m}" ${O}/>`;
    s += `<rect x="92" y="84" width="9" height="34" rx="4" fill="${p.d}" ${O2}/><rect x="134" y="84" width="9" height="34" rx="4" fill="${p.d}" ${O2}/>`;
    s += `<ellipse cx="118" cy="80" rx="34" ry="17" fill="${p.m}" ${O}/>`;
    s += `<rect x="104" y="86" width="9" height="32" rx="4" fill="${p.m}" ${O2}/><rect x="146" y="84" width="9" height="34" rx="4" fill="${p.m}" ${O2}/>`;
    s += `<path d="M88,66 Q80,82 92,96 Q100,88 104,72Z" fill="${p.l}" ${O}/>`;
    s += `<path d="M76,44 L74,22 L88,36Z M90,40 L94,20 L102,38Z" fill="${p.m}" ${O}/>`;
    s += `<path d="M70,46 Q86,34 100,46 Q104,62 90,66 L56,66 Q50,64 52,58Z" fill="${p.m}" ${O}/>`;
    s += `<circle cx="53" cy="59" r="3.2" fill="${INK}"/><path d="M58,66 L80,66" stroke="${INK}" stroke-width="2"/><path d="M62,66 l2,4 l2,-4 M70,66 l2,4 l2,-4" fill="#fff" ${O2}/>`;
    s += glowEye(80, 50, 3.4, p.a);
    return s;
  },
  fledermaus(p) {
    let s = '';
    s += `<path d="M92,60 Q60,40 22,52 Q30,62 26,72 Q38,68 44,80 Q54,72 62,84 Q72,74 92,80Z" fill="${p.d}" ${O}/>`;
    s += `<path d="M108,60 Q140,40 178,52 Q170,62 174,72 Q162,68 156,80 Q146,72 138,84 Q128,74 108,80Z" fill="${p.d}" ${O}/>`;
    s += `<path d="M92,62 L40,56 M92,66 L52,74 M108,62 L160,56 M108,66 L148,74" stroke="${p.m}" stroke-width="1.8" opacity=".7"/>`;
    s += `<ellipse cx="100" cy="76" rx="17" ry="21" fill="${p.m}" ${O}/><ellipse cx="100" cy="82" rx="9" ry="11" fill="${p.l}"/>`;
    s += `<path d="M88,52 L82,30 L96,46Z M112,52 L118,30 L104,46Z" fill="${p.m}" ${O}/>`;
    s += `<circle cx="100" cy="56" r="14" fill="${p.m}" ${O}/>` + eye(94, 54, 4.2, 0.6) + eye(106, 54, 4.2, -0.6);
    s += `<path d="M95,63 Q100,66 105,63" stroke="${INK}" stroke-width="1.8" fill="none"/><path d="M96,63 l1.5,4 l1.5,-3.5 M102,63.5 l1.5,3.5 l1.5,-4" fill="#fff" ${O2}/>`;
    s += `<path d="M94,96 l-2,6 M106,96 l2,6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;
    return s;
  },
  baumwesen(p) {
    let s = shadow(100, 52);
    s += `<path d="M78,118 L70,124 M122,118 L132,124 M96,118 L94,126" stroke="#6b4428" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M76,118 L84,58 L116,58 L124,118Z" fill="#8a5a3b" ${O}/><path d="M92,70 L90,110 M108,72 L112,108" stroke="#6b4428" stroke-width="2"/>`;
    s += `<path d="M86,70 Q62,64 48,40 M58,52 L44,54" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M86,70 Q62,64 48,40 M58,52 L44,54" stroke="#8a5a3b" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M114,72 Q140,70 152,50 M142,62 L156,66" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M114,72 Q140,70 152,50 M142,62 L156,66" stroke="#8a5a3b" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="46" cy="38" r="10" fill="${p.m}" ${O2}/><circle cx="154" cy="46" r="10" fill="${p.m}" ${O2}/>`;
    s += `<circle cx="78" cy="40" r="22" fill="${p.d}" ${O}/><circle cx="122" cy="40" r="22" fill="${p.d}" ${O}/><circle cx="100" cy="28" r="26" fill="${p.m}" ${O}/><circle cx="88" cy="50" r="16" fill="${p.m}" ${O}/><circle cx="114" cy="50" r="16" fill="${p.m}" ${O}/>`;
    s += `<circle cx="86" cy="22" r="3" fill="${p.a}"/><circle cx="118" cy="30" r="3" fill="${p.a}"/><circle cx="72" cy="40" r="2.5" fill="${p.a}"/><circle cx="130" cy="46" r="2.5" fill="${p.a}"/>`;
    s += `<ellipse cx="92" cy="78" rx="5" ry="4" fill="${INK}"/><ellipse cx="108" cy="78" rx="5" ry="4" fill="${INK}"/><circle cx="92" cy="78" r="2" fill="${p.a}"/><circle cx="108" cy="78" r="2" fill="${p.a}"/>`;
    s += `<path d="M92,92 Q100,98 108,92" stroke="${INK}" stroke-width="2.5" fill="none"/>`;
    return s;
  },
  engel(p) {
    let s = shadow(100, 36);
    const wing = (sx) => `<path d="M${100 + sx * 8},62 Q${100 + sx * 50},20 ${100 + sx * 84},28 Q${100 + sx * 70},40 ${100 + sx * 80},48 Q${100 + sx * 62},54 ${100 + sx * 72},66 Q${100 + sx * 52},70 ${100 + sx * 58},84 Q${100 + sx * 34},80 ${100 + sx * 12},88Z" fill="#fff" ${O}/>`;
    s += wing(-1) + wing(1);
    s += `<path d="M58,44 Q70,46 80,56 M52,58 Q66,58 78,66 M142,44 Q130,46 120,56 M148,58 Q134,58 122,66" stroke="${p.l}" stroke-width="2" fill="none"/>`;
    s += `<path d="M146,6 L146,118" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M146,8 L146,116" stroke="${p.a}" stroke-width="3" stroke-linecap="round"/><path d="M146,0 L152,14 L146,20 L140,14Z" fill="#eef2f5" ${O2}/>`;
    s += `<path d="M74,118 L84,62 Q100,54 116,62 L126,118Z" fill="${p.l}" ${O}/><path d="M84,62 L116,62 L112,86 L88,86Z" fill="${p.m}" ${O2}/>`;
    s += `<path d="M116,68 Q132,74 142,66" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M116,68 Q132,74 142,66" stroke="${p.l}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M86,40 Q84,64 92,70 L108,70 Q116,64 114,40Z" fill="${p.d}" ${O2}/>`;
    s += `<circle cx="100" cy="46" r="13" fill="#ffd9b8" ${O}/>` + eye(95, 46, 3.2) + eye(105, 46, 3.2);
    s += `<path d="M96,53 Q100,56 104,53" stroke="${INK}" stroke-width="1.6" fill="none"/>`;
    s += `<path d="M87,42 Q90,30 100,31 Q112,30 114,44 Q104,36 87,42Z" fill="${p.d}" ${O2}/>`;
    s += `<ellipse cx="100" cy="24" rx="15" ry="4" fill="none" stroke="${INK}" stroke-width="5"/><ellipse cx="100" cy="24" rx="15" ry="4" fill="none" stroke="${p.a === '#ffffff' ? '#ffd84a' : p.a}" stroke-width="2.6"/>`;
    return s;
  },
  hamster(p) {
    let s = shadow(100, 36);
    s += `<ellipse cx="100" cy="92" rx="31" ry="27" fill="${p.m}" ${O}/><ellipse cx="100" cy="100" rx="19" ry="17" fill="#fff6e8"/>`;
    s += `<circle cx="78" cy="68" r="7" fill="${p.m}" ${O2}/><circle cx="122" cy="68" r="7" fill="${p.m}" ${O2}/><circle cx="78" cy="68" r="3.5" fill="#ff9ab8"/><circle cx="122" cy="68" r="3.5" fill="#ff9ab8"/>`;
    s += `<ellipse cx="80" cy="90" rx="9" ry="7" fill="#ffc2d4" opacity=".75"/><ellipse cx="120" cy="90" rx="9" ry="7" fill="#ffc2d4" opacity=".75"/>`;
    s += eye(89, 80, 5.2) + eye(111, 80, 5.2, -0.6);
    s += `<path d="M97,88 L103,88 L100,91Z" fill="#ff7aa0"/><path d="M100,91 Q95,96 92,92 M100,91 Q105,96 108,92" stroke="${INK}" stroke-width="1.8" fill="none"/><rect x="98" y="93" width="4" height="4" fill="#fff" ${O2}/>`;
    s += `<ellipse cx="90" cy="104" rx="5" ry="4" fill="#ffd9c8" ${O2}/><ellipse cx="110" cy="104" rx="5" ry="4" fill="#ffd9c8" ${O2}/>`;
    s += `<ellipse cx="86" cy="118" rx="8" ry="3.5" fill="#ffd9c8" ${O2}/><ellipse cx="114" cy="118" rx="8" ry="3.5" fill="#ffd9c8" ${O2}/>`;
    return s;
  },
};

// ---------- Artefakte (Gegenstände) ----------
const ITEMS = {
  schwert(p) {
    let s = shadow(100, 40) + aura(100, 60, 40, p.a);
    s += `<g transform="rotate(-35 100 66)"><path d="M94,14 L100,2 L106,14 L106,84 L94,84Z" fill="#eef2f5" ${O}/><path d="M100,8 L100,82" stroke="#b8c2cc" stroke-width="2"/>`;
    s += `<rect x="78" y="84" width="44" height="8" rx="4" fill="${p.a === '#7ed6ff' ? '#c98b3a' : p.a}" ${O}/><rect x="95" y="92" width="10" height="22" rx="3" fill="#8a5a3b" ${O2}/><circle cx="100" cy="118" r="6" fill="#ffd84a" ${O2}/>`;
    s += `<path d="M96,40 l3,8 M102,58 l-2,6" stroke="#c98b3a" stroke-width="2.5" opacity=".7"/></g>`;
    return s;
  },
  krone(p) {
    let s = shadow(100, 44) + aura(100, 70, 46, '#ffe066');
    s += `<rect x="60" y="104" width="80" height="12" rx="3" fill="#c94a6a" ${O}/>`;
    s += `<path d="M62,104 L56,52 L76,74 L88,40 L100,70 L112,40 L124,74 L144,52 L138,104Z" fill="#ffd84a" ${O}/>`;
    s += `<rect x="62" y="88" width="76" height="16" fill="#ffc21a" ${O2}/>`;
    const g = ['#ff6b4a', '#47a8ff', '#4fcf6a', '#fff6c8', '#9b6bff'];
    g.forEach((c, i) => { s += `<circle cx="${70 + i * 15}" cy="96" r="4.5" fill="${c}" ${O2}/>`; });
    s += `<circle cx="56" cy="50" r="4" fill="#fff" ${O2}/><circle cx="88" cy="38" r="4" fill="#fff" ${O2}/><circle cx="112" cy="38" r="4" fill="#fff" ${O2}/><circle cx="144" cy="50" r="4" fill="#fff" ${O2}/>`;
    s += sparkle(130, 30, 7) + sparkle(66, 80, 4);
    return s;
  },
  laterne(p) {
    let s = shadow(100, 30);
    s += `<path d="M86,30 Q100,8 114,30" stroke="${INK}" stroke-width="4" fill="none"/>`;
    s += `<path d="M80,36 L120,36 L114,28 L86,28Z" fill="#3a3550" ${O}/>`;
    s += aura(100, 72, 46, p.a);
    s += `<path d="M82,36 L118,36 L114,106 L86,106Z" fill="${p.a}" opacity=".85" ${O}/>`;
    s += flame(100, 86, 1, '#ffb347', '#fff6c8');
    s += `<path d="M90,36 L90,106 M110,36 L110,106" stroke="#3a3550" stroke-width="3"/>`;
    s += `<rect x="78" y="106" width="44" height="12" rx="3" fill="#3a3550" ${O}/>`;
    return s;
  },
  trank(p) {
    let s = shadow(100, 32);
    s += `<rect x="92" y="22" width="16" height="12" rx="2" fill="#c98b3a" ${O}/>`;
    s += `<path d="M90,34 L110,34 L110,54 Q136,64 134,90 Q132,118 100,118 Q68,118 66,90 Q64,64 90,54Z" fill="#e9f6ff" opacity=".9" ${O}/>`;
    s += `<path d="M68,86 Q100,78 132,86 Q132,116 100,116 Q68,116 68,86Z" fill="#ff5d8f"/>`;
    s += `<circle cx="88" cy="96" r="4" fill="#fff" opacity=".6"/><circle cx="110" cy="102" r="3" fill="#fff" opacity=".6"/><circle cx="102" cy="90" r="2" fill="#fff" opacity=".6"/>`;
    s += `<ellipse cx="80" cy="72" rx="4" ry="9" fill="#fff" opacity=".7"/>`;
    s += `<g transform="rotate(14 136 52)"><rect x="118" y="44" width="36" height="18" rx="3" fill="#ffe066" ${O2}/><text x="136" y="57" font-size="10" font-weight="900" text-anchor="middle" fill="${INK}">-50%</text></g><path d="M112,40 L124,46" stroke="${INK}" stroke-width="1.5"/>`;
    return s;
  },
  kugel(p) {
    let s = shadow(100, 36);
    s += `<path d="M74,118 L82,98 L118,98 L126,118Z" fill="#8a5a3b" ${O}/><path d="M78,96 Q100,104 122,96" stroke="${INK}" stroke-width="2.5" fill="#c98b3a"/>`;
    s += aura(100, 62, 50, p.a);
    s += `<circle cx="100" cy="62" r="36" fill="#cfe9ff" opacity=".9" ${O}/>`;
    s += `<path d="M80,64 Q90,44 106,50 Q120,56 112,70 Q104,80 94,72 Q88,66 96,60" stroke="#9b6bff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="86" cy="44" rx="6" ry="10" fill="#fff" opacity=".75" transform="rotate(30 86 44)"/>` + sparkle(116, 72, 4, '#fff');
    return s;
  },
  kompass(p) {
    let s = shadow(100, 40);
    s += `<circle cx="100" cy="70" r="40" fill="#ffd84a" ${O}/><circle cx="100" cy="70" r="32" fill="#fff8e6" ${O2}/>`;
    s += `<rect x="96" y="22" width="8" height="10" rx="2" fill="#ffd84a" ${O2}/><circle cx="100" cy="20" r="5" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
    s += `<text x="100" y="48" font-size="9" font-weight="900" text-anchor="middle" fill="${INK}">N</text>`;
    s += `<path d="M100,70 L94,74 L118,44Z" fill="#ff5d8f" ${O2}/><path d="M100,70 L106,66 L82,96Z" fill="#b8c2cc" ${O2}/><circle cx="100" cy="70" r="3.5" fill="${INK}"/>`;
    s += `<path d="M62,70 l6,0 M132,70 l6,0 M100,102 l0,6" stroke="${INK}" stroke-width="2"/>`;
    return s;
  },
  buch(p) {
    let s = shadow(100, 52);
    s += `<path d="M48,104 L100,114 L152,104 L152,96 L100,106 L48,96Z" fill="#fff6e8" ${O}/>`;
    s += `<path d="M50,56 L100,66 L150,56 L150,98 L100,108 L50,98Z" fill="#5a34b0" ${O}/>`;
    s += `<path d="M100,66 L100,108" stroke="${INK}" stroke-width="2.5"/>`;
    s += `<path d="M118,76 L134,72 L134,92 L118,96Z" fill="#ffd84a" ${O2}/>`;
    s += aura(78, 80, 18, p.a) + star(78, 81, 9, p.a);
    s += `<path d="M58,58 L58,96 M142,58 L142,96" stroke="#ffd84a" stroke-width="3"/>`;
    s += sparkle(70, 40, 5, p.a) + sparkle(130, 44, 4, p.a);
    return s;
  },
  sanduhr(p) {
    let s = shadow(100, 32) + aura(100, 70, 44, p.a);
    s += `<rect x="70" y="20" width="60" height="10" rx="3" fill="#8a5a3b" ${O}/><rect x="70" y="108" width="60" height="10" rx="3" fill="#8a5a3b" ${O}/>`;
    s += `<path d="M74,30 L74,108 M126,30 L126,108" stroke="${INK}" stroke-width="6"/><path d="M74,30 L74,108 M126,30 L126,108" stroke="#c98b3a" stroke-width="3"/>`;
    s += `<path d="M82,30 L118,30 Q118,56 104,68 Q118,80 118,108 L82,108 Q82,80 96,68 Q82,56 82,30Z" fill="#e9f6ff" opacity=".85" ${O}/>`;
    s += `<path d="M88,44 L112,44 Q110,56 100,64 Q90,56 88,44Z" fill="#ffd84a"/><path d="M100,66 L100,98" stroke="#ffd84a" stroke-width="2"/><path d="M84,106 Q100,88 116,106Z" fill="#ffd84a"/>`;
    s += sparkle(140, 40, 5) + sparkle(60, 92, 4);
    return s;
  },
  schluessel(p) {
    let s = shadow(100, 46) + aura(70, 60, 34, '#ffe066');
    s += `<g transform="rotate(-25 100 70)"><circle cx="66" cy="70" r="20" fill="#ffd84a" ${O}/><circle cx="66" cy="70" r="9" fill="#f6ecda" ${O2}/>`;
    s += `<rect x="84" y="65" width="74" height="10" rx="3" fill="#ffd84a" ${O}/><path d="M138,75 L138,90 L146,90 L146,80 L152,80 L152,92 L158,92 L158,75Z" fill="#ffd84a" ${O2}/>`;
    s += `<circle cx="66" cy="50" r="3" fill="#ff5d8f" ${O2}/><circle cx="46" cy="70" r="3" fill="#47a8ff" ${O2}/><circle cx="66" cy="90" r="3" fill="#4fcf6a" ${O2}/></g>`;
    s += `<g transform="translate(150,26) rotate(12)"><rect x="-12" y="-9" width="24" height="18" rx="2" fill="#fff" ${O2}/><text x="0" y="4" font-size="9" font-weight="900" text-anchor="middle" fill="${INK}">LAGER</text></g>`;
    s += sparkle(120, 40, 6) + sparkle(40, 100, 4);
    return s;
  },
  hammer(p) {
    let s = shadow(100, 44) + aura(100, 46, 46, '#ffe066');
    s += `<g transform="rotate(20 100 70)"><rect x="95" y="44" width="10" height="72" rx="4" fill="#8a5a3b" ${O}/><path d="M95,100 L105,100 M95,108 L105,108" stroke="#5c3a22" stroke-width="2"/>`;
    s += `<rect x="62" y="22" width="76" height="30" rx="6" fill="#ffd84a" ${O}/><rect x="56" y="18" width="10" height="38" rx="3" fill="#ffc21a" ${O2}/><rect x="134" y="18" width="10" height="38" rx="3" fill="#ffc21a" ${O2}/>`;
    s += `<path d="M90,30 L110,30 L104,44 L96,44Z" fill="#ff5d8f" ${O2}/><path d="M70,28 L88,28" stroke="#fff" stroke-width="3" opacity=".7"/></g>`;
    s += sparkle(40, 40, 6) + sparkle(160, 90, 5);
    return s;
  },
  zahnrad(p) {
    let s = shadow(100, 40);
    const gear = (cx, cy, r, n, c) => {
      let d = '';
      for (let i = 0; i < n * 2; i++) {
        const a1 = (i / (n * 2)) * Math.PI * 2, a2 = ((i + 1) / (n * 2)) * Math.PI * 2;
        const rr = i % 2 ? r : r + 7;
        d += `${i ? 'L' : 'M'}${f(cx + Math.cos(a1) * rr)},${f(cy + Math.sin(a1) * rr)} L${f(cx + Math.cos(a2) * rr)},${f(cy + Math.sin(a2) * rr)} `;
      }
      return `<path d="${d}Z" fill="${c}" ${O}/><circle cx="${cx}" cy="${cy}" r="${r * 0.35}" fill="#f6ecda" ${O2}/>`;
    };
    s += gear(80, 72, 26, 9, '#c98b3a') + gear(130, 52, 18, 7, '#b8c2cc') + gear(128, 98, 13, 6, '#ffd84a');
    return s;
  },
};

// ---------- Zauber-Effekte ----------
const EFFECTS = {
  blitz(p) {
    let s = aura(110, 70, 70, p.a);
    s += `<path d="M120,-40 L84,52 L104,52 L76,128 L140,36 L116,36 L140,-40Z" fill="#fff6c8" ${O}/>`;
    s += `<path d="M126,-30 L96,46 L114,46 L94,104" stroke="#fff" stroke-width="4" fill="none" opacity=".9"/>`;
    s += `<path d="M76,128 L50,118 M76,128 L60,140 M76,128 L96,140" stroke="#fff6c8" stroke-width="4" stroke-linecap="round"/>`;
    s += sparkle(56, 60, 8) + sparkle(150, 96, 6) + sparkle(40, 100, 5);
    return s;
  },
  explosion(p) {
    let s = '';
    const burst = (r1, r2, c, n = 12, rot = 0) => {
      let d = '';
      for (let i = 0; i < n * 2; i++) {
        const a = ((i / (n * 2)) * 360 + rot) * (Math.PI / 180), r = i % 2 ? r2 : r1;
        d += `${i ? 'L' : 'M'}${f(100 + Math.cos(a) * r)},${f(72 + Math.sin(a) * r)} `;
      }
      return `<path d="${d}Z" fill="${c}" ${O}/>`;
    };
    s += burst(80, 46, p.d, 12, 8) + burst(60, 34, p.m, 11) + burst(38, 22, p.a, 9, 15) + `<circle cx="100" cy="72" r="14" fill="#fff"/>`;
    s += `<rect x="40" y="30" width="10" height="10" fill="#8a5a3b" ${O2} transform="rotate(30 45 35)"/><rect x="150" y="104" width="12" height="8" fill="#8a5a3b" ${O2} transform="rotate(-20 156 108)"/>`;
    return s;
  },
  welle(p) {
    let s = `<path d="M-20,140 L-20,90 Q20,20 90,26 Q150,32 160,76 Q150,56 128,56 Q104,58 110,82 Q116,100 140,96 Q120,120 80,118 L80,140Z" fill="${p.m}" ${O}/>`;
    s += `<path d="M90,26 Q150,32 160,76 Q150,56 128,56 Q104,58 110,82" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
    s += `<circle cx="160" cy="66" r="5" fill="#fff" ${O2}/><circle cx="170" cy="80" r="3.5" fill="#fff" ${O2}/><circle cx="152" cy="52" r="3" fill="#fff" ${O2}/>`;
    s += `<path d="M0,110 Q20,100 40,108 M10,124 Q30,116 50,122" stroke="${p.l}" stroke-width="3" fill="none"/>`;
    s += `<g transform="rotate(-30 132 108)"><rect x="124" y="98" width="16" height="22" rx="6" fill="#d6f5ff" opacity=".9" ${O2}/><rect x="128" y="92" width="8" height="8" fill="#c98b3a" ${O2}/><rect x="127" y="104" width="10" height="8" fill="#fff6e8"/></g>`;
    return s;
  },
  wirbel(p) {
    let s = '';
    for (let i = 0; i < 5; i++) {
      const r = 14 + i * 13;
      s += `<path d="M${100 + r},70 A${r},${r * 0.8} 0 1 0 ${100 - r * 0.2},${70 - r * 0.8}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" transform="rotate(${i * 50} 100 70)"/>`;
      s += `<path d="M${100 + r},70 A${r},${r * 0.8} 0 1 0 ${100 - r * 0.2},${70 - r * 0.8}" fill="none" stroke="${i % 2 ? p.l : p.m}" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 50} 100 70)"/>`;
    }
    s += `<circle cx="100" cy="70" r="8" fill="${p.a}" ${O2}/>`;
    s += `<g transform="rotate(40 150 40)"><rect x="140" y="30" width="16" height="22" rx="2" fill="#fff6e8" ${O2}/></g><g transform="rotate(-25 56 104)"><rect x="48" y="94" width="16" height="22" rx="2" fill="#fff6e8" ${O2}/></g>`;
    return s;
  },
  ranken(p) {
    let s = '';
    const vines = ['M30,140 Q20,90 60,70 Q90,56 80,30 Q76,14 92,8', 'M170,140 Q186,96 150,78 Q120,64 130,36', 'M100,140 Q96,104 112,88 Q126,74 116,56'];
    for (const d of vines) s += `<path d="${d}" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${p.d}" stroke-width="6.5" fill="none" stroke-linecap="round"/>`;
    const leaf = (x, y, r) => `<path d="M${x},${y} q10,-14 22,-6 q-8,14 -22,6Z" fill="${p.m}" ${O2} transform="rotate(${r} ${x} ${y})"/>`;
    s += leaf(54, 74, -20) + leaf(84, 40, 200) + leaf(150, 80, 160) + leaf(126, 48, -40) + leaf(112, 90, 10) + leaf(32, 110, 200);
    s += `<circle cx="92" cy="8" r="7" fill="${p.a}" ${O2}/><circle cx="130" cy="36" r="6" fill="#ff8fb8" ${O2}/><circle cx="116" cy="56" r="5" fill="${p.a}" ${O2}/>`;
    s += `<path d="M64,64 l-5,-4 M140,72 l4,-5 M104,98 l-5,1" stroke="${INK}" stroke-width="2.5"/>`;
    return s;
  },
  strahl(p) {
    let s = `<path d="M70,-100 L130,-100 L150,120 L50,120Z" fill="#fff" opacity=".55"/><path d="M86,-100 L114,-100 L124,120 L76,120Z" fill="#fff" opacity=".8"/>`;
    s += `<ellipse cx="100" cy="118" rx="56" ry="9" fill="${p.a === '#ffffff' ? '#ffe066' : p.a}" opacity=".8" ${O2}/>`;
    for (let i = 0; i < 7; i++) s += sparkle(60 + i * 13, 20 + ((i * 37) % 80), 3 + (i % 3) * 2, '#fff');
    s += `<path d="M90,118 L90,96 Q90,84 100,84 Q110,84 110,96 L110,118Z" fill="${INK}" opacity=".55"/><circle cx="100" cy="76" r="8" fill="${INK}" opacity=".55"/>`;
    return s;
  },
  haende(p) {
    let s = '';
    const hand = (x, rot, sc) => `<g transform="translate(${x},126) rotate(${rot}) scale(${sc})"><path d="M-10,10 L-12,-40 Q-18,-56 -14,-70 Q-10,-60 -8,-50 L-8,-78 Q-4,-84 0,-78 L0,-52 L2,-82 Q6,-88 10,-80 L8,-50 L14,-72 Q18,-76 20,-68 L14,-36 Q24,-46 28,-40 Q20,-22 12,10Z" fill="#1a1028" ${O}/><path d="M-6,-30 Q2,-26 8,-32" stroke="${p.m}" stroke-width="2" fill="none" opacity=".8"/></g>`;
    s += aura(100, 90, 70, p.m);
    s += hand(60, -18, 0.9) + hand(140, 16, 0.95) + hand(100, 0, 1.1);
    s += `<circle cx="84" cy="44" r="3" fill="${p.a}"/><circle cx="118" cy="40" r="3" fill="${p.a}"/>`;
    return s;
  },
  meteor(p) {
    let s = '';
    const met = (x, y, r) => `<path d="M${x},${y} L${x - r * 5},${y - r * 4}" stroke="#ffe066" stroke-width="${r * 1.2}" stroke-linecap="round" opacity=".7"/><path d="M${x},${y} L${x - r * 3.5},${y - r * 2.8}" stroke="#fff" stroke-width="${r * 0.6}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r}" fill="${p.m}" ${O}/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.3}" fill="${p.d}"/>`;
    s += met(150, 60, 13) + met(90, 30, 8) + met(60, 90, 7) + met(176, 110, 6);
    s += `<path d="M110,124 L120,108 L130,124 L140,112 L148,124" stroke="${p.a}" stroke-width="4" fill="none"/>`;
    return s;
  },
  sterne(p) {
    let s = '';
    const cols = [p.a === '#ffffff' ? '#ffe066' : p.a, '#fff', p.l];
    for (let i = 0; i < 9; i++) {
      const x = 20 + ((i * 47) % 170), y = 10 + ((i * 29) % 90);
      s += `<path d="M${x},${y} L${x - 22},${y - 22}" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>` + star(x, y, 7 + (i % 3) * 3, cols[i % 3]);
    }
    return s;
  },
  tornado(p) {
    let s = '';
    for (let i = 0; i < 7; i++) {
      const y = 10 + i * 15, rx = 56 - i * 7, cx = 100 + Math.sin(i * 0.9) * 8;
      s += `<ellipse cx="${f(cx)}" cy="${y}" rx="${rx}" ry="${8 - i * 0.5}" fill="${i % 2 ? p.m : p.d}" ${O}/>`;
    }
    s += `<path d="M30,30 Q40,20 50,30 M150,40 Q160,30 172,40" stroke="${p.l}" stroke-width="3" fill="none"/>`;
    s += flame(150, 86, 0.8, p.m, '#ffe066') + flame(54, 70, 0.7, p.m, '#ffe066');
    return s;
  },
  schild(p) {
    let s = `<path d="M40,118 Q40,30 100,26 Q160,30 160,118Z" fill="${p.a === '#ffffff' ? '#ffe066' : p.a}" opacity=".3" ${O}/>`;
    s += `<path d="M58,50 Q80,34 100,34" stroke="#fff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>`;
    s += `<path d="M82,72 L118,72 L118,94 Q118,110 100,118 Q82,110 82,94Z" fill="${p.m}" ${O}/><path d="M100,76 L100,112 M86,90 L114,90" stroke="#fff" stroke-width="4"/>`;
    s += sparkle(52, 80, 5) + sparkle(148, 70, 6) + sparkle(130, 40, 4);
    return s;
  },
  auge(p) {
    let s = aura(100, 52, 60, p.m);
    s += `<path d="M30,52 Q100,-6 170,52 Q100,110 30,52Z" fill="#f3ecff" ${O}/>`;
    s += `<circle cx="100" cy="52" r="24" fill="${p.m}" ${O}/><ellipse cx="100" cy="52" rx="7" ry="18" fill="${INK}"/><circle cx="92" cy="44" r="4" fill="#fff"/>`;
    s += `<path d="M44,40 L34,26 M66,24 L60,10 M100,18 L100,4 M134,24 L140,10 M156,40 L166,26" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
    return s;
  },
  portal(p) {
    let s = `<ellipse cx="100" cy="66" rx="50" ry="56" fill="${INK}" ${O}/>`;
    for (let i = 0; i < 5; i++) s += `<ellipse cx="100" cy="66" rx="${46 - i * 9}" ry="${52 - i * 10}" fill="none" stroke="${i % 2 ? p.m : p.a}" stroke-width="3" stroke-dasharray="20 10" transform="rotate(${i * 30} 100 66)"/>`;
    s += `<path d="M50,66 Q30,40 46,20 M150,66 Q170,40 154,20" stroke="${p.d}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    s += `<g transform="rotate(20 100 66)"><rect x="92" y="54" width="16" height="22" rx="2" fill="#fff6e8" ${O2} opacity=".85"/></g>`;
    return s;
  },
};

// ---------- Länder ----------
const LANDMARKS = {
  glut: () => `<path d="M40,118 L84,30 L100,24 L116,30 L160,118Z" fill="#8d3a24" ${O}/><path d="M84,30 L100,24 L116,30 L108,44 L100,36 L92,48Z" fill="#ffb347" ${O2}/><path d="M100,40 Q96,70 104,96 Q98,112 104,118" stroke="#ff8a3d" stroke-width="5" fill="none"/><path d="M94,22 Q86,0 100,-10 Q110,-22 104,-40" stroke="#6b5a5a" stroke-width="12" fill="none" opacity=".5" stroke-linecap="round"/>`,
  flut: () => `<path d="M118,96 L130,40 L152,34 L170,96Z" fill="#c9d3dc" ${O}/><path d="M130,40 L152,34 L148,52 L134,56Z" fill="#fff"/><path d="M20,96 Q50,82 80,96" fill="#f6e6a8" ${O2}/><path d="M40,92 L44,70 M44,70 Q36,64 30,68 M44,70 Q52,62 58,66 M44,70 Q44,60 50,58" stroke="#3d8a3a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  hain: () => `<rect x="94" y="64" width="12" height="54" fill="#8a5a3b" ${O}/><circle cx="100" cy="46" r="30" fill="#4fcf6a" ${O}/><circle cx="80" cy="60" r="18" fill="#24874a" ${O}/><circle cx="122" cy="60" r="18" fill="#24874a" ${O}/><circle cx="92" cy="40" r="3" fill="#ffe066"/><circle cx="112" cy="34" r="3" fill="#ffe066"/>`,
  licht: () => `<path d="M60,118 L60,60 L72,44 L84,60 L84,118Z" fill="#fff" ${O}/><path d="M116,118 L116,60 L128,44 L140,60 L140,118Z" fill="#fff" ${O}/><path d="M84,118 L84,80 Q100,64 116,80 L116,118Z" fill="#fff6c8" ${O}/><path d="M92,118 L92,92 Q100,84 108,92 L108,118Z" fill="#d19a12" ${O2}/><path d="M60,60 L72,44 L84,60Z M116,60 L128,44 L140,60Z" fill="#ffd84a" ${O2}/>`,
  schatten: () => `<path d="M20,118 Q60,108 100,116 T180,114" stroke="#5a7a4a" stroke-width="4" fill="none"/><ellipse cx="100" cy="120" rx="60" ry="8" fill="#3f5a3a" ${O2}/><path d="M70,118 L70,88 M70,92 L62,84 M130,118 L130,80 M130,86 L140,78" stroke="#120c22" stroke-width="4" stroke-linecap="round"/><circle cx="96" cy="100" r="2" fill="#7dffb0"/><circle cx="110" cy="96" r="2" fill="#7dffb0"/><circle cx="84" cy="94" r="1.6" fill="#7dffb0"/>`,
  turm: () => {
    let s = `<path d="M70,118 L76,-60 L124,-60 L130,118Z" fill="#b07a4a" ${O}/>`;
    for (let y = -50; y < 112; y += 14) for (let x = 0; x < 4; x++) s += `<rect x="${79 + x * 11}" y="${y}" width="8" height="11" rx="1" fill="${['#ff6b4a', '#47a8ff', '#4fcf6a', '#ffd84a', '#9b6bff'][(x + y / 14 + 50) % 5 | 0]}" ${O2}/>`;
    s += `<path d="M70,-60 L100,-90 L130,-60Z" fill="#c94a6a" ${O}/>`;
    return s;
  },
  laden: () => {
    let s = `<rect x="40" y="56" width="120" height="62" fill="#e6d2b0" ${O}/><path d="M34,58 L100,24 L166,58Z" fill="#8a5a3b" ${O}/>`;
    s += `<rect x="48" y="66" width="44" height="22" fill="#cfe9ff" ${O2}/><path d="M52,70 L64,84 M70,68 L86,86" stroke="#fff" stroke-width="3" opacity=".8"/><rect x="108" y="74" width="26" height="44" fill="#8a5a3b" ${O2}/>`;
    s += `<rect x="52" y="44" width="96" height="14" rx="3" fill="#ffe066" ${O2}/><text x="100" y="55" font-size="9.5" font-weight="900" text-anchor="middle" fill="${INK}">KARTEN</text>`;
    s += `<path d="M44,100 l40,0" stroke="${INK}" stroke-width="2"/><rect x="50" y="92" width="8" height="8" fill="#ff6b4a" ${O2}/><rect x="62" y="92" width="8" height="8" fill="#47a8ff" ${O2}/>`;
    return s;
  },
};

// ---------- Zusammenbau ----------
/**
 * Zeichnet das Bild einer Karte. card: { col: Farbe(n), art: { kind, k, body, accent, crown, glow, landmark } }
 * Gibt SVG-Inhalt für ein Koordinatensystem 200 × 140 zurück.
 */
export function drawArt(card, special = false) {
  const R = rng(card.seed);
  const art = card.art;
  const cols = card.cols;
  let s = '';
  if (special) s += BG.kosmos(R);
  else if (art.bg) s += BG[art.bg](R);
  else if (cols.length >= 3) s += BG.kosmos(R);
  else if (cols.length === 2) s += splitBg(cols[0], cols[1], R);
  else s += BG[cols[0] || 'neutral'](R);

  const base = PALETTES[cols[0] || 'neutral'];
  let p = art.body ? bodyPal(art.body, art.accent || base.a) : { m: base.m, d: base.d, l: base.l, a: art.accent || base.a };
  if (cols.length === 2 && !art.body) p = { m: PALETTES[cols[0]].m, d: PALETTES[cols[1]].d, l: PALETTES[cols[1]].l, a: PALETTES[cols[1]].a };

  if (art.glow) s += aura(100, 66, 62, art.glow);
  if (art.kind === 'creature') {
    let c = CREATURES[art.k](p);
    if (art.flip) c = `<g transform="translate(200,0) scale(-1,1)">${c}</g>`;
    s += c;
    if (art.crown) s += crown(art.crown[0], art.crown[1], art.crown[2] || 1);
    if (art.fire) s += flame(art.fire[0], art.fire[1], art.fire[2] || 1, '#ff8a3d', '#ffe066');
  } else if (art.kind === 'item') s += ITEMS[art.k](p);
  else if (art.kind === 'spell') s += EFFECTS[art.k](p);
  else if (art.kind === 'land') s += LANDMARKS[art.k]();
  if (art.sparkles || special) for (let i = 0; i < (special ? 8 : 4); i++) s += sparkle(f(R() * 190 + 5), f(R() * 120 - (special ? 30 : 0)), f(2 + R() * 4), '#fff');
  return s;
}

export const ARCHETYPES = Object.keys(CREATURES);
