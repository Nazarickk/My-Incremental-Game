// Booster-Verpackungen. Jede Etage zeigt ihre echten Magic-Sets (mtgsets.js): Set-Name, Set-Symbol, Booster-Art,
// Farben nach den Hauptfarben des Sets und als Motiv das Artwork einer begehrten Karte des Sets (drei Motive pro Set,
// wie bei echten Boostern; Künstler und Copyright stehen auf der Packung). Lädt das Artwork nicht (offline), malen wir
// ein eigenes Motiv. Fotos der echten Packungen gibt es in keiner Datenbank.
import * as THREE from 'three';
import { canvasTex, rng } from './textures.js';
import { MSETS, FLOOR_SETS } from './mtgsets.js';
import { OWN } from './cards.js';
import { BOOSTER_ART } from './boosterart.js';

// Eigene Gestaltungen (Hintergrund, Kreatur), je Hauptfarbe eines Sets eine
const STYLES = [
  { id: 'asch', name: 'Aschenthron', sub: 'Die Glut erwacht', c1: '#3a0a06', c2: '#d9481c', c3: '#ffb347', logo: '#ffd27a', creature: 'dragon', sky: 'fire', symbol: 'flame' },
  { id: 'velm', name: 'Velmora', sub: 'Gezeiten der Tiefe', c1: '#041a33', c2: '#1663a8', c3: '#5fd0ff', logo: '#c9f1ff', creature: 'kraken', sky: 'sea', symbol: 'wave' },
  { id: 'hain', name: 'Hain der Riesen', sub: 'Wildwuchs', c1: '#0b2412', c2: '#2f7d3a', c3: '#b6e36a', logo: '#e9ffc2', creature: 'stag', sky: 'forest', symbol: 'leaf' },
  { id: 'sonn', name: 'Sonnenwacht', sub: 'Schwur des Lichts', c1: '#4a3a10', c2: '#d8b24a', c3: '#fff5cf', logo: '#fff8e0', creature: 'angel', sky: 'dawn', symbol: 'sun' },
  { id: 'nacht', name: 'Nachtkrone', sub: 'Blutmondzeit', c1: '#12030f', c2: '#5b1035', c3: '#e0457b', logo: '#ffc7d8', creature: 'lich', sky: 'night', symbol: 'moon' },
  { id: 'kris', name: 'Kristallgipfel', sub: 'Ewiges Eis', c1: '#0c2233', c2: '#4b8fb3', c3: '#e3f7ff', logo: '#f2fbff', creature: 'golem', sky: 'ice', symbol: 'crystal' },
  { id: 'sturm', name: 'Sturmfeste', sub: 'Donnerjagd', c1: '#101523', c2: '#3c4f78', c3: '#9fb8ff', logo: '#e2eaff', creature: 'griffin', sky: 'storm', symbol: 'bolt' },
  { id: 'karv', name: 'Ruinen von Karveth', sub: 'Vergessene Reiche', c1: '#2b1a0c', c2: '#a8743a', c3: '#f2d39b', logo: '#fff0cc', creature: 'sphinx', sky: 'desert', symbol: 'eye' },
  { id: 'schat', name: 'Schattenreich', sub: 'Zwischen den Welten', c1: '#0d0818', c2: '#3b2466', c3: '#a77dff', logo: '#e6d9ff', creature: 'wraith', sky: 'void', symbol: 'star' },
  { id: 'erw', name: 'Erwachen', sub: 'Grundset', c1: '#1b1026', c2: '#7a3fa8', c3: '#ffd84a', logo: '#ffe9a8', creature: 'phoenix', sky: 'aurora', symbol: 'gem' },
];
const STYLE_OF = { glut: 'asch', flut: 'velm', hain: 'hain', licht: 'sonn', schatten: 'nacht' };
const byId = (id) => STYLES.find((x) => x.id === id);
/** Gestaltung einer Packung für ein Magic-Set: Farben nach Hauptfarbe(n), Zweitfarbe färbt das Licht. */
function designOf(m) {
  const a = byId(STYLE_OF[m.cols[0]] || 'kris');
  const b = m.cols[1] ? byId(STYLE_OF[m.cols[1]]) : null;
  const ALT = ['schat', 'sturm', 'karv', 'kris', 'erw'];
  const base = m.cols.length ? a : byId(ALT[m.i % ALT.length]);
  return {
    ...base, id: m.code, name: m.name, sub: `${m.kind} · ${m.year}`, msi: m.i,
    c3: b ? b.c3 : base.c3, icon: m.paths.length ? { vb: m.vb.split(/[ ,]+/).map(Number), paths: m.paths } : null,
    art: m.art, kind: m.kind,
  };
}
/** Packungen dieser Etage: ein Eintrag je Magic-Set der Etage (Index = Set-Nummer auf der Etage). */
export const SETS = FLOOR_SETS.length ? FLOOR_SETS.map((i) => designOf(MSETS[i])) : STYLES;
export const VARIANTS = 3; // drei Motive pro Set, wie bei echten Boostern
// Deckbau-Modus: gewähltes Set einer anderen Etage (LOOK.mset = Index in MSETS)
const EXT = new Map();
const extDesign = (i) => { if (!EXT.has(i)) EXT.set(i, designOf(MSETS[i])); return EXT.get(i); };

// ---------- Fotos der echten Packungen (fest eingebaut, src/boosterart.js) ----------
const PHOTO = new Map(); // Set-Code → HTMLImageElement (geladen) | 'wait'
function packPhoto(code) {
  if (!BOOSTER_ART[code] || typeof Image === 'undefined') return null;
  const a = PHOTO.get(code);
  if (a && a !== 'wait') return a;
  if (!a) {
    PHOTO.set(code, 'wait');
    const img = new Image();
    img.onload = () => { PHOTO.set(code, img); if (onArt) onArt(); };
    img.src = BOOSTER_ART[code][0];
  }
  return null;
}

// ---------- Artwork von Scryfall (Kartenausschnitt, nur verlinkt) ----------
// Wird mit crossOrigin geladen, damit es auf die Packungs-Textur darf. Lädt es nicht, bleibt das eigene Motiv.
const ART = new Map(); // Scryfall-ID → HTMLImageElement (geladen) | 'wait' | 'fail'
let onArt = null;
/** Rückruf, wenn ein Artwork fertig geladen ist (Packungen neu zeichnen). */
export function onPackArt(fn) { onArt = fn; }
function artImage(sid) {
  if (!sid || OWN || typeof Image === 'undefined') return null;
  const a = ART.get(sid);
  if (a && a !== 'wait' && a !== 'fail') return a;
  if (!a) {
    ART.set(sid, 'wait');
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => { ART.set(sid, img); if (onArt) onArt(); };
    img.onerror = () => ART.set(sid, 'fail');
    img.src = `https://cards.scryfall.io/art_crop/front/${sid[0]}/${sid[1]}/${sid}.jpg`;
  }
  return null;
}

// ---------- Hintergründe ----------
function sky(ctx, w, h, set, rand, v) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, set.c1); g.addColorStop(0.55, set.c2); g.addColorStop(1, set.c1);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // großes Licht hinter der Kreatur
  const lx = w * (0.35 + v * 0.15), ly = h * 0.42;
  const rg = ctx.createRadialGradient(lx, ly, 4, lx, ly, w * 0.75);
  rg.addColorStop(0, set.c3); rg.addColorStop(0.25, set.c3 + 'aa'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);
  ctx.save();
  if (set.sky === 'fire' || set.sky === 'desert') {
    for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(255,${150 + rand() * 100},80,${rand() * 0.6})`; ctx.beginPath(); ctx.arc(rand() * w, rand() * h, rand() * 2 + 0.5, 0, 7); ctx.fill(); }
  } else if (set.sky === 'night' || set.sky === 'void' || set.sky === 'aurora') {
    for (let i = 0; i < 120; i++) { ctx.fillStyle = `rgba(255,255,255,${rand() * 0.8})`; ctx.fillRect(rand() * w, rand() * h * 0.6, 1.2, 1.2); }
    if (set.sky === 'night') { ctx.fillStyle = '#ffd9e4'; ctx.beginPath(); ctx.arc(w * 0.72, h * 0.25, 26, 0, 7); ctx.fill(); }
    if (set.sky === 'aurora') {
      for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = `hsla(${120 + k * 60},90%,65%,0.25)`; ctx.lineWidth = 18;
        ctx.beginPath(); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h * 0.2 + k * 22 + Math.sin(x * 0.03 + k) * 14); ctx.stroke();
      }
    }
  } else if (set.sky === 'storm') {
    ctx.strokeStyle = 'rgba(220,230,255,0.85)'; ctx.lineWidth = 2.5;
    for (let b = 0; b < 2; b++) { let x = rand() * w, y = 0; ctx.beginPath(); ctx.moveTo(x, y); while (y < h * 0.6) { x += (rand() - 0.5) * 30; y += 15 + rand() * 15; ctx.lineTo(x, y); } ctx.stroke(); }
  }
  // Landschaft / Silhouetten unten
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath(); ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 16) {
    let y = h * 0.78;
    if (set.sky === 'forest') y -= (Math.sin(x * 0.2) > 0 ? 40 + rand() * 30 : 10);
    else if (set.sky === 'ice' || set.sky === 'storm') y -= Math.abs(Math.sin(x * 0.02 + v)) * 70;
    else if (set.sky === 'sea') y = h * 0.82 + Math.sin(x * 0.08 + v) * 6;
    else if (set.sky === 'desert') y -= (x % 96 < 40 ? 50 : 0);
    else y -= rand() * 30;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h); ctx.fill();
  ctx.restore();
}

// ---------- Kreaturen (gemalte Silhouetten mit Randlicht) ----------
function creature(ctx, w, h, set, rand, v) {
  const cx = w * (0.5 + (v - 1) * 0.06), cy = h * 0.5;
  const s = w / 256 * (1 + (v === 2 ? -0.12 : 0));
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(v === 1 ? -s : s, s);
  const body = ctx.createLinearGradient(-80, -100, 80, 100);
  body.addColorStop(0, set.c3); body.addColorStop(0.25, set.c2); body.addColorStop(1, '#000');
  ctx.fillStyle = body;
  ctx.shadowColor = set.c3; ctx.shadowBlur = 18;
  const eyes = (pts) => { ctx.shadowBlur = 10; ctx.fillStyle = '#fff6c0'; pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }); };
  ctx.beginPath();
  switch (set.creature) {
    case 'dragon':
    case 'phoenix':
    case 'griffin': {
      // Flügel
      for (const d of [-1, 1]) {
        ctx.moveTo(d * 20, -20);
        ctx.quadraticCurveTo(d * 90, -120, d * 120, -60);
        for (let k = 0; k < 4; k++) ctx.quadraticCurveTo(d * (100 - k * 22), -40 + k * 8, d * (95 - k * 24), -20 + k * 14);
        ctx.lineTo(d * 20, 10);
      }
      ctx.fill(); ctx.beginPath();
      ctx.ellipse(0, 30, 32, 50, 0, 0, 7); // Körper
      ctx.moveTo(8, -10); ctx.quadraticCurveTo(30, -60, 8, -85); ctx.lineTo(-12, -78); ctx.quadraticCurveTo(-4, -50, -10, -10); // Hals
      ctx.ellipse(0, -88, 18, 13, 0.2, 0, 7); // Kopf
      if (set.creature === 'dragon') { ctx.moveTo(-8, -98); ctx.lineTo(-18, -122); ctx.lineTo(-2, -100); ctx.moveTo(8, -98); ctx.lineTo(16, -124); ctx.lineTo(12, -98); }
      if (set.creature === 'griffin') { ctx.moveTo(14, -88); ctx.lineTo(34, -80); ctx.lineTo(14, -80); }
      ctx.moveTo(20, 70); ctx.quadraticCurveTo(70, 110, 40, 130); ctx.quadraticCurveTo(60, 100, 10, 80); // Schwanz
      ctx.fill();
      if (set.creature === 'phoenix') {
        ctx.fillStyle = 'rgba(255,200,80,0.5)';
        for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse((rand() - 0.5) * 200, -40 + rand() * 60, 6, 20, rand() * 3, 0, 7); ctx.fill(); }
      }
      eyes([[6, -90]]);
      break;
    }
    case 'kraken': {
      ctx.ellipse(0, -50, 50, 62, 0, 0, 7); ctx.fill();
      ctx.lineCap = 'round'; ctx.strokeStyle = body;
      for (let i = 0; i < 8; i++) {
        ctx.lineWidth = 16 - i * 0.8; ctx.beginPath();
        const a = -1.2 + i * 0.34;
        ctx.moveTo(Math.sin(a) * 30, 0);
        ctx.bezierCurveTo(Math.sin(a) * 90, 60, Math.sin(a) * 40 + (rand() - 0.5) * 80, 110, Math.sin(a) * 120, 130 + rand() * 20);
        ctx.stroke();
      }
      eyes([[-18, -40], [18, -40]]);
      break;
    }
    case 'stag': {
      ctx.ellipse(0, 40, 60, 38, 0, 0, 7);
      ctx.rect(-50, 50, 12, 70); ctx.rect(36, 50, 12, 70); ctx.rect(-25, 55, 10, 62); ctx.rect(15, 55, 10, 62);
      ctx.moveTo(30, 20); ctx.quadraticCurveTo(50, -30, 40, -50); ctx.lineTo(20, -50); ctx.lineTo(10, 20);
      ctx.ellipse(32, -62, 16, 22, 0.3, 0, 7);
      ctx.fill();
      ctx.lineCap = 'round'; ctx.strokeStyle = body; ctx.lineWidth = 6;
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(30 + d * 8, -80); ctx.quadraticCurveTo(30 + d * 40, -120, 30 + d * 30, -150); ctx.stroke();
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(30 + d * (14 + k * 8), -95 - k * 16); ctx.lineTo(30 + d * (34 + k * 10), -100 - k * 20); ctx.stroke(); }
      }
      eyes([[38, -66]]);
      break;
    }
    case 'angel': {
      for (const d of [-1, 1]) { ctx.moveTo(d * 12, -40); ctx.bezierCurveTo(d * 120, -140, d * 130, 20, d * 40, 40); }
      ctx.fill(); ctx.beginPath();
      ctx.moveTo(-20, -40); ctx.lineTo(20, -40); ctx.lineTo(50, 130); ctx.lineTo(-50, 130); ctx.closePath(); // Gewand
      ctx.ellipse(0, -62, 16, 19, 0, 0, 7);
      ctx.moveTo(30, -20); ctx.lineTo(70, -130); ctx.lineTo(76, -128); ctx.lineTo(38, -16); // Speer
      ctx.fill();
      ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -88, 20, 6, 0, 0, 7); ctx.stroke();
      break;
    }
    case 'lich':
    case 'wraith': {
      ctx.moveTo(0, -110); ctx.bezierCurveTo(60, -100, 60, -20, 70, 130);
      for (let x = 70; x > -70; x -= 20) ctx.lineTo(x - 10, 110 + (x / 20 % 2 ? 20 : 0));
      ctx.bezierCurveTo(-60, -20, -60, -100, 0, -110);
      ctx.fill();
      ctx.fillStyle = '#000'; ctx.shadowBlur = 0; ctx.beginPath(); ctx.ellipse(0, -70, 22, 26, 0, 0, 7); ctx.fill();
      if (set.creature === 'lich') {
        ctx.strokeStyle = set.c3; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, 120); ctx.lineTo(-50, -60); ctx.stroke();
        ctx.fillStyle = set.c3; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(-50, -66, 8, 0, 7); ctx.fill();
      }
      ctx.shadowColor = set.c3; eyes([[-8, -70], [8, -70]]);
      break;
    }
    case 'golem': {
      ctx.rect(-50, -40, 100, 90); ctx.rect(-28, -82, 56, 42);
      ctx.rect(-86, -34, 30, 80); ctx.rect(56, -34, 30, 80);
      ctx.rect(-44, 50, 34, 70); ctx.rect(10, 50, 34, 70);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.shadowBlur = 0;
      for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo((rand() - 0.5) * 100, (rand() - 0.5) * 160); ctx.lineTo((rand() - 0.5) * 100, (rand() - 0.5) * 160); ctx.stroke(); }
      ctx.shadowColor = set.c3; eyes([[-10, -64], [10, -64]]);
      break;
    }
    case 'sphinx': {
      ctx.ellipse(0, 50, 80, 34, 0, 0, 7);
      ctx.rect(-70, 60, 16, 50); ctx.rect(48, 60, 16, 50);
      ctx.moveTo(-50, 30); ctx.lineTo(-60, -40); ctx.lineTo(-20, -30); ctx.lineTo(-10, 20);
      ctx.ellipse(-48, -58, 20, 24, 0, 0, 7);
      for (const d of [-1, 1]) { ctx.moveTo(0, 30); ctx.quadraticCurveTo(40 + d * 10, -90, 100 + d * 10, -70); ctx.quadraticCurveTo(60, -10, 40, 30); }
      ctx.fill();
      eyes([[-42, -60]]);
      break;
    }
    default: ctx.ellipse(0, 0, 60, 80, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}

// ---------- Set-Symbol ----------
export function drawSymbol(ctx, x, y, r, set, color) {
  if (set.icon && typeof Path2D !== 'undefined') { // echtes Set-Symbol (SVG-Pfade von Scryfall)
    const [vx, vy, vw, vh] = set.icon.vb;
    const k = (2 * r) / Math.max(vw, vh);
    ctx.save(); ctx.translate(x - (vw * k) / 2, y - (vh * k) / 2); ctx.scale(k, k); ctx.translate(-vx, -vy);
    ctx.fillStyle = color;
    for (const d of set.icon.paths) { try { ctx.fill(new Path2D(d)); } catch (e) { /* kaputter Pfad: auslassen */ } }
    ctx.restore();
    return;
  }
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = r * 0.18;
  ctx.beginPath();
  switch (set.symbol) {
    case 'flame': ctx.moveTo(0, -r); ctx.quadraticCurveTo(r, 0, 0, r); ctx.quadraticCurveTo(-r, 0, 0, -r); ctx.fill(); break;
    case 'wave': ctx.arc(0, 0, r * 0.9, Math.PI, 0); ctx.quadraticCurveTo(r * 0.2, r * 0.6, -r * 0.2, 0); ctx.fill(); break;
    case 'leaf': ctx.ellipse(0, 0, r * 0.5, r, 0.5, 0, 7); ctx.fill(); break;
    case 'sun': ctx.arc(0, 0, r * 0.45, 0, 7); ctx.fill(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); } break;
    case 'moon': ctx.arc(0, 0, r, 0.6, Math.PI * 2 - 0.6); ctx.arc(r * 0.45, 0, r * 0.7, Math.PI * 2 - 0.9, 0.9, true); ctx.fill(); break;
    case 'crystal': ctx.moveTo(0, -r); ctx.lineTo(r * 0.6, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.6, 0); ctx.fill(); break;
    case 'bolt': ctx.moveTo(r * 0.2, -r); ctx.lineTo(-r * 0.5, r * 0.1); ctx.lineTo(0, r * 0.1); ctx.lineTo(-r * 0.2, r); ctx.lineTo(r * 0.5, -r * 0.1); ctx.lineTo(0, -r * 0.1); ctx.fill(); break;
    case 'eye': ctx.ellipse(0, 0, r, r * 0.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, 7); ctx.fill(); break;
    case 'star': for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.4 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill(); break;
    default: ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.fill();
  }
  ctx.restore();
}

/** Vorderseite eines Boosters: Motiv, Set-Logo, Untertitel, Symbol, Infozeile. */
function packFront(set, si, v) {
  const t = canvasTex(256, 420, (ctx, w, h) => drawFront(ctx, w, h, set, si, v));
  t.tex.userData.redraw = () => {
    const ctx = t.canvas.getContext('2d');
    ctx.clearRect(0, 0, t.canvas.width, t.canvas.height);
    drawFront(ctx, t.canvas.width, t.canvas.height, set, si, v);
    t.tex.needsUpdate = true;
  };
  return t.tex;
}

/**
 * Gewählte Booster-Sorte der Etage, wie sie auf jeder Packung steht (setPackLook):
 * grade 0/1/2 = Standard/Premium/Sammler, set = Index in SETS, wenn ein bestimmtes Set gewählt ist (alle Packungen zeigen es).
 */
let LOOK = { grade: 0, set: null, mset: null };
const GRADE_LOOK = [
  null,
  { name: 'PREMIUM', a: '#eef4fb', b: '#7d93b0', c: '#ffffff', text: '#1b2a40' },
  { name: 'SAMMLER', a: '#fff1a8', b: '#c58a12', c: '#fffbe0', text: '#3a2200' },
];

function drawFront(ctx, w, h, set0, si0, v) {
  {
    // Bestimmtes Set gewählt: jede Packung zeigt dieses Set
    const si = LOOK.set != null && SETS[LOOK.set] ? LOOK.set : si0;
    const set = LOOK.mset != null && MSETS[LOOK.mset] ? extDesign(LOOK.mset) : SETS[si] || set0;
    // Foto der echten Packung: füllt die ganze Vorderseite, nur die Qualitätsstufe kommt obendrauf
    const photo = packPhoto(set.id);
    if (photo) {
      ctx.fillStyle = '#111'; ctx.fillRect(0, 0, w, h);
      const sc = Math.max(w / photo.width, h / photo.height);
      const dw = photo.width * sc, dh = photo.height * sc;
      ctx.drawImage(photo, (w - dw) / 2, (h - dh) / 2, dw, dh);
      drawLook(ctx, w, h, GRADE_LOOK[LOOK.grade]);
      return;
    }
    const rand = rng(1000 + si * 10 + v);
    sky(ctx, w, h, set, rand, v);
    // Motiv: Artwork einer begehrten Karte des Sets, sonst eine gemalte Kreatur
    const art = set.art && set.art.length ? set.art[v % set.art.length] : null;
    const img = art ? artImage(art.sid) : null;
    if (img) {
      const top = 16, bot = h - 70, ah = bot - top;
      const sc = Math.max(w / img.width, ah / img.height);
      const dw = img.width * sc, dh = img.height * sc;
      ctx.drawImage(img, (w - dw) / 2, top + (ah - dh) * 0.35, dw, dh);
    } else creature(ctx, w, h, set, rand, v);
    // Vignette
    const vg = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.95);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
    // Logo (Set-Name), Größe passt sich an
    const words = set.name.split(' ');
    const lines = set.name.length > 12 && words.length > 1 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : [set.name];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((line, i) => {
      let fs = 44;
      ctx.font = `900 ${fs}px Georgia, "Times New Roman", serif`;
      while (ctx.measureText(line.toUpperCase()).width > w - 30 && fs > 18) { fs -= 2; ctx.font = `900 ${fs}px Georgia, "Times New Roman", serif`; }
      const y = 62 + i * (fs * 0.95) - (lines.length - 1) * 10;
      const lg = ctx.createLinearGradient(0, y - fs / 2, 0, y + fs / 2);
      lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.5, set.logo); lg.addColorStop(1, set.c2);
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(line.toUpperCase(), w / 2, y);
      ctx.fillStyle = lg; ctx.fillText(line.toUpperCase(), w / 2, y);
    });
    ctx.font = 'italic 700 16px Georgia, serif'; ctx.fillStyle = set.logo;
    ctx.shadowColor = '#000'; ctx.shadowBlur = 4;
    ctx.fillText(set.sub, w / 2, lines.length > 1 ? 122 : 96);
    ctx.shadowBlur = 0;
    if (img) { // Künstler und Rechte zum Artwork (Scryfall-Regeln für Kartenausschnitte)
      ctx.font = '600 8px "Trebuchet MS", Arial, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.textAlign = 'left'; ctx.shadowColor = '#000'; ctx.shadowBlur = 3;
      ctx.fillText(`Art: ${art.artist} · © Wizards of the Coast`, 8, h - 78);
      ctx.shadowBlur = 0; ctx.textAlign = 'center';
    }
    // Set-Symbol mit Ring
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.arc(w - 30, h - 92, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = set.logo; ctx.lineWidth = 2; ctx.stroke();
    drawSymbol(ctx, w - 30, h - 92, 10, set, set.logo);
    // Infoleiste unten
    const bar = ctx.createLinearGradient(0, h - 70, 0, h - 26);
    bar.addColorStop(0, 'rgba(0,0,0,0.85)'); bar.addColorStop(1, 'rgba(0,0,0,0.95)');
    ctx.fillStyle = bar; ctx.fillRect(0, h - 70, w, 44);
    ctx.fillStyle = set.logo; ctx.fillRect(0, h - 70, w, 2);
    ctx.fillStyle = '#ffffff';
    // Booster-Sorte der Etage: Name (+ Qualität), Schrift wird kleiner, bis alles passt
    const gl = GRADE_LOOK[LOOK.grade];
    const label = (set.kind || 'Booster').toUpperCase() + (gl ? ` · ${gl.name}` : '');
    let lfs = 15;
    ctx.font = `800 ${lfs}px "Trebuchet MS", Arial, sans-serif`;
    while (ctx.measureText(label).width > w - 16 && lfs > 8) { lfs -= 1; ctx.font = `800 ${lfs}px "Trebuchet MS", Arial, sans-serif`; }
    ctx.fillText(label, w / 2, h - 55);
    ctx.font = '600 11px "Trebuchet MS", Arial, sans-serif'; ctx.fillStyle = '#d8d8d8';
    ctx.fillText('15 SAMMELKARTEN · TCG MADNESS', w / 2, h - 38);
    // gecrimpte Siegelnähte (silberne Folie)
    for (const y0 of [0, h - 16]) {
      const fg = ctx.createLinearGradient(0, y0, 0, y0 + 16);
      fg.addColorStop(0, '#9aa0a8'); fg.addColorStop(0.5, '#f2f4f7'); fg.addColorStop(1, '#8a9098');
      ctx.fillStyle = fg; ctx.fillRect(0, y0, w, 16);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let x = 0; x < w; x += 5) ctx.fillRect(x, y0 + 2, 2, 12);
    }
    // Einriss-Kerbe
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(7, 34); ctx.lineTo(0, 38); ctx.fill();
    drawLook(ctx, w, h, gl);
  }
}

/** Kennzeichen der Booster-Sorte: Metallrahmen und Schärpe für Premium/Sammler. */
function drawLook(ctx, w, h, gl) {
  const top = 16, bot = h - 16;
  if (!gl) return;
  // Metallrahmen zwischen den Siegelnähten
  const fw = LOOK.grade === 2 ? 12 : 9;
  const mg = ctx.createLinearGradient(0, 0, w, h);
  mg.addColorStop(0, gl.a); mg.addColorStop(0.3, gl.b); mg.addColorStop(0.5, gl.c); mg.addColorStop(0.7, gl.b); mg.addColorStop(1, gl.a);
  ctx.fillStyle = mg;
  ctx.fillRect(0, top, fw, bot - top); ctx.fillRect(w - fw, top, fw, bot - top);
  ctx.fillRect(0, top, w, fw); ctx.fillRect(0, bot - fw, w, fw);
  if (LOOK.grade === 2) {
    // Sammler: Regenbogen-Holo-Schimmer auf dem Rahmen
    const hg = ctx.createLinearGradient(0, 0, w, h * 0.6);
    ['#ff5a5a', '#ffd84a', '#5aff8a', '#5ac8ff', '#c45aff', '#ff5a5a'].forEach((c, i) => hg.addColorStop(i / 5, c));
    ctx.globalAlpha = 0.35; ctx.fillStyle = hg;
    ctx.fillRect(0, top, fw, bot - top); ctx.fillRect(w - fw, top, fw, bot - top);
    ctx.fillRect(0, top, w, fw); ctx.fillRect(0, bot - fw, w, fw);
    ctx.globalAlpha = 1;
  }
  // Schärpe quer über die rechte obere Ecke
  ctx.save();
  ctx.translate(w - 26, top + 26);
  ctx.rotate(Math.PI / 4);
  const rg = ctx.createLinearGradient(0, -12, 0, 12);
  rg.addColorStop(0, gl.c); rg.addColorStop(0.5, gl.a); rg.addColorStop(1, gl.b);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-60, -9, 120, 22);
  ctx.fillStyle = rg; ctx.fillRect(-60, -11, 120, 22);
  ctx.fillStyle = gl.text; ctx.font = '900 11px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(gl.name, 0, 1);
  ctx.restore();
}

/**
 * Booster-Sorte auf alle Packungen drucken (Vorderseiten neu zeichnen).
 * Gibt true zurück, wenn sich etwas geändert hat (dann die Regal-Atlanten in world.js nachziehen).
 */
export function setPackLook(look) {
  const next = { ...LOOK, ...look };
  if (JSON.stringify(next) === JSON.stringify(LOOK)) return false;
  LOOK = next;
  redrawPacks();
  return true;
}
/** Alle Packungs-Vorderseiten neu zeichnen (z. B. wenn ein Artwork fertig geladen ist). */
export function redrawPacks() {
  if (cache) for (const p of cache) p.mats[4].map.userData.redraw();
}

/** Rückseite: dunkel mit Set-Farben, Barcode, Hinweise. */
function packBack(set, si) {
  return canvasTex(256, 420, (ctx, w, h) => {
    const rand = rng(2000 + si);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, set.c2); g.addColorStop(1, set.c1);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.12; drawSymbol(ctx, w / 2, h / 2, 90, set, '#fff'); ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.fillStyle = set.logo;
    ctx.font = '900 22px Georgia, serif'; ctx.fillText(set.name.toUpperCase(), w / 2, 70);
    ctx.fillStyle = '#eee'; ctx.font = '600 11px "Trebuchet MS", sans-serif';
    ['Enthält 15 zufällige Karten:', '1 Rare oder Mythic · 3 Uncommons', '10 Commons · 1 Land oder Foil', '', 'Inoffizielles Fanprojekt.', 'Magic: The Gathering © Wizards of the Coast.'].forEach((t, i) => ctx.fillText(t, w / 2, 110 + i * 16));
    ctx.fillStyle = '#fff'; ctx.fillRect(w / 2 - 50, h - 110, 100, 46);
    ctx.fillStyle = '#000';
    for (let x = w / 2 - 44; x < w / 2 + 44; x += 2) if (rand() > 0.45) ctx.fillRect(x, h - 106, 1.5, 32);
    ctx.font = '9px monospace'; ctx.fillText('4 006381 ' + (100000 + si * 1111), w / 2, h - 68);
    for (const y0 of [0, h - 16]) {
      const fg = ctx.createLinearGradient(0, y0, 0, y0 + 16);
      fg.addColorStop(0, '#9aa0a8'); fg.addColorStop(0.5, '#f2f4f7'); fg.addColorStop(1, '#8a9098');
      ctx.fillStyle = fg; ctx.fillRect(0, y0, w, 16);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let x = 0; x < w; x += 5) ctx.fillRect(x, y0 + 2, 2, 12);
    }
  }).tex;
}

/**
 * Echte Folienpackung: vorne/hinten leicht gewölbt, an den Enden flach gepresst (Crimp).
 * Ein einziges Mesh mit zwei Material-Gruppen (Vorder- und Rückseite inkl. halber Kante).
 */
export function makePackGeometry(W = 0.1, H = 0.16, D = 0.035) {
  const g = new THREE.BoxGeometry(W, H, D, 6, 12, 1);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  const crimp = H * 0.045;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ny = Math.abs(v.y) / (H / 2);
    const nx = Math.abs(v.x) / (W / 2);
    const sz = Math.sign(v.z) || 1;
    // Wölbung: Mitte dick, Ränder dünner
    let t = Math.cos(Math.min(1, nx) * Math.PI / 2) ** 0.5 * Math.cos(Math.min(1, ny) * Math.PI / 2) ** 0.35;
    // Crimp-Zone oben/unten fast flach
    if (Math.abs(v.y) > H / 2 - crimp) t = 0.04;
    v.z = sz * (D / 2) * Math.max(0.04, t);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

let cache = null;
/** Materialien pro Set und Motiv: [ [front/back-Material-Array] … ] */
export function packMaterials() {
  if (cache) return cache;
  cache = [];
  SETS.forEach((set, si) => {
    const back = new THREE.MeshStandardMaterial({ map: packBack(set, si), roughness: 0.28, metalness: 0.25 });
    for (let v = 0; v < VARIANTS; v++) {
      const front = new THREE.MeshStandardMaterial({ map: packFront(set, si, v), roughness: 0.26, metalness: 0.22 });
      // BoxGeometry-Gruppen: +x, -x, +y, -y, +z (vorne), -z (hinten)
      cache.push({ set: si, variant: v, mats: [back, back, back, back, front, back] });
    }
  });
  return cache;
}
