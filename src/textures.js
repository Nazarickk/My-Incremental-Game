// Prozedurale Texturen (Canvas), damit Holz, Fliesen, Wände und Packs Details bekommen,
// ohne Bilddateien mitzuliefern. Alles bleibt in einer einzigen HTML-Datei.
import * as THREE from 'three';

// Kleiner deterministischer Zufall, damit die Texturen bei jedem Laden gleich aussehen.
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

export function canvasTex(w, h, draw, { srgb = true, repeat = null } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return { tex: t, canvas: c };
}

function speckle(ctx, w, h, n, rand, alpha = 0.06, dark = true) {
  for (let i = 0; i < n; i++) {
    const v = dark ? 0 : 255;
    ctx.fillStyle = `rgba(${v},${v},${v},${rand() * alpha})`;
    const s = 1 + rand() * 2;
    ctx.fillRect(rand() * w, rand() * h, s, s);
  }
}

const shade = (hex, f) => {
  const c = new THREE.Color(hex);
  c.multiplyScalar(f);
  return '#' + c.getHexString();
};

/** Holzmaserung. Gibt Farb- und Bump-Textur zurück. */
export function wood(base = '#a8724a', seed = 3, repeat = [1, 1]) {
  const draw = (bump) => (ctx, w, h) => {
    const rand = rng(seed);
    ctx.fillStyle = bump ? '#808080' : base;
    ctx.fillRect(0, 0, w, h);
    // Bretter
    const boards = 4;
    for (let b = 0; b < boards; b++) {
      const y0 = (b / boards) * h;
      const tint = 0.88 + rand() * 0.24;
      if (!bump) { ctx.fillStyle = shade(base, tint); ctx.fillRect(0, y0, w, h / boards); }
      // Maserlinien
      for (let i = 0; i < 26; i++) {
        const y = y0 + rand() * (h / boards);
        const amp = 1 + rand() * 4, f = 0.005 + rand() * 0.02, ph = rand() * 10;
        ctx.strokeStyle = bump ? `rgba(40,40,40,${0.15 + rand() * 0.2})` : `rgba(60,30,10,${0.05 + rand() * 0.12})`;
        ctx.lineWidth = 0.6 + rand() * 1.6;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y + Math.sin(x * f + ph) * amp);
        ctx.stroke();
      }
      // Astloch
      if (rand() < 0.5) {
        const x = rand() * w, y = y0 + (0.3 + rand() * 0.4) * (h / boards);
        for (let r = 9; r > 1; r -= 2) {
          ctx.strokeStyle = bump ? 'rgba(30,30,30,0.3)' : 'rgba(70,35,15,0.22)';
          ctx.beginPath(); ctx.ellipse(x, y, r * 2.2, r, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
      // Fuge
      ctx.fillStyle = bump ? '#2a2a2a' : 'rgba(40,20,5,0.45)';
      ctx.fillRect(0, y0, w, 1.5);
    }
  };
  return {
    map: canvasTex(256, 256, draw(false), { repeat }).tex,
    bumpMap: canvasTex(256, 256, draw(true), { srgb: false, repeat }).tex,
  };
}

/** Vinyl-Fliesen mit Fugen und leichter Farbvariation. */
export function floorTiles(repeat) {
  const tiles = 4;
  const draw = (bump) => (ctx, w, h) => {
    const rand = rng(11);
    const s = w / tiles;
    for (let y = 0; y < tiles; y++) for (let x = 0; x < tiles; x++) {
      const checker = (x + y) % 2;
      const l = 74 + rand() * 4 - checker * 8;
      ctx.fillStyle = bump ? '#909090' : `hsl(34, ${34 + rand() * 6}%, ${l}%)`;
      ctx.fillRect(x * s, y * s, s, s);
      if (!bump) {
        // leichte Wolken in der Fliese
        for (let i = 0; i < 6; i++) {
          const g = ctx.createRadialGradient(x * s + rand() * s, y * s + rand() * s, 0, x * s + rand() * s, y * s + rand() * s, s * 0.6);
          g.addColorStop(0, 'rgba(120,80,40,0.05)'); g.addColorStop(1, 'rgba(120,80,40,0)');
          ctx.fillStyle = g; ctx.fillRect(x * s, y * s, s, s);
        }
      }
    }
    if (!bump) speckle(ctx, w, h, 2600, rand, 0.08);
    ctx.strokeStyle = bump ? '#202020' : 'rgba(95,70,45,0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= tiles; i++) {
      ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke();
    }
  };
  return {
    map: canvasTex(512, 512, draw(false), { repeat }).tex,
    bumpMap: canvasTex(512, 512, draw(true), { srgb: false, repeat }).tex,
  };
}

/** Gestrichene Wand mit leichter Rollstruktur. */
export function paint(color, seed = 5, repeat = [4, 1]) {
  const draw = (bump) => (ctx, w, h) => {
    const rand = rng(seed);
    ctx.fillStyle = bump ? '#808080' : color;
    ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, 5000, rand, bump ? 0.35 : 0.05);
    speckle(ctx, w, h, 2500, rand, bump ? 0.3 : 0.04, false);
  };
  return {
    map: canvasTex(256, 256, draw(false), { repeat }).tex,
    bumpMap: canvasTex(256, 256, draw(true), { srgb: false, repeat }).tex,
  };
}

/** Rasterdecke (Akustikplatten). */
export function ceilingTiles(repeat) {
  const draw = (bump) => (ctx, w, h) => {
    const rand = rng(9);
    ctx.fillStyle = bump ? '#909090' : '#f4efe6';
    ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, 3000, rand, bump ? 0.5 : 0.12);
    ctx.fillStyle = bump ? '#303030' : '#d7d0c4';
    ctx.fillRect(0, 0, w, 6); ctx.fillRect(0, 0, 6, h);
  };
  return {
    map: canvasTex(128, 128, draw(false), { repeat }).tex,
    bumpMap: canvasTex(128, 128, draw(true), { srgb: false, repeat }).tex,
  };
}

/** Lochwand (Rückwand der Regale). */
export function pegboard(color = '#e9e2d4') {
  return canvasTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = color; ctx.fillRect(0, 0, w, h);
    const rand = rng(4);
    speckle(ctx, w, h, 800, rand, 0.05);
    ctx.fillStyle = 'rgba(60,45,30,0.55)';
    for (let y = 8; y < h; y += 16) for (let x = 8; x < w; x += 16) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
  }, { repeat: [3, 3] }).tex;
}

/** Preisschiene mit Etiketten für die Regalböden. */
export function priceStrip(accent, seed) {
  return canvasTex(512, 32, (ctx, w, h) => {
    const rand = rng(seed);
    ctx.fillStyle = accent; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, 0, w, 4);
    for (let x = 12; x < w - 60; x += 100 + rand() * 30) {
      ctx.fillStyle = '#fffdf3'; ctx.fillRect(x, 5, 54, h - 10);
      ctx.fillStyle = '#e8343a'; ctx.fillRect(x, 5, 6, h - 10);
      ctx.fillStyle = '#241a30'; ctx.font = '700 15px "Trebuchet MS", sans-serif';
      ctx.fillText(`${(3 + rand() * 2).toFixed(2).replace('.', ',')}`, x + 10, h - 10);
      ctx.fillStyle = '#241a30';
      for (let b = 0; b < 8; b++) ctx.fillRect(x + 40 + (b % 3), 8 + b * 2, 8, 1);
    }
  }).tex;
}

/** Booster-Verpackung: Verlauf, gecrimpte Kanten, Logo und Kreatur-Silhouette. */
export function packArt(hex, i) {
  return canvasTex(128, 200, (ctx, w, h) => {
    const rand = rng(100 + i);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, shade(hex, 1.25)); g.addColorStop(0.55, hex); g.addColorStop(1, shade(hex, 0.6));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // Lichtstrahlen
    ctx.save(); ctx.translate(w / 2, h * 0.48);
    for (let k = 0; k < 14; k++) {
      ctx.rotate((Math.PI * 2) / 14);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-8, -140); ctx.lineTo(8, -140); ctx.fill();
    }
    ctx.restore();
    // Kreatur (Silhouette): Kopf, Körper, Flügel/Hörner je nach Farbe
    ctx.fillStyle = 'rgba(25,15,35,0.55)';
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.56, 26, 34, 0, 0, Math.PI * 2);
    ctx.ellipse(w / 2, h * 0.36, 15, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    if (i % 2 === 0) { // Flügel
      ctx.moveTo(w / 2 - 18, h * 0.5); ctx.quadraticCurveTo(w * 0.05, h * 0.3, w * 0.08, h * 0.62); ctx.closePath();
      ctx.moveTo(w / 2 + 18, h * 0.5); ctx.quadraticCurveTo(w * 0.95, h * 0.3, w * 0.92, h * 0.62); ctx.closePath();
    } else { // Hörner
      ctx.moveTo(w / 2 - 10, h * 0.32); ctx.lineTo(w / 2 - 22, h * 0.22); ctx.lineTo(w / 2 - 4, h * 0.3);
      ctx.moveTo(w / 2 + 10, h * 0.32); ctx.lineTo(w / 2 + 22, h * 0.22); ctx.lineTo(w / 2 + 4, h * 0.3);
    }
    ctx.fill();
    // Augen
    ctx.fillStyle = '#fff6b0';
    ctx.beginPath(); ctx.arc(w / 2 - 5, h * 0.36, 2.4, 0, 7); ctx.arc(w / 2 + 5, h * 0.36, 2.4, 0, 7); ctx.fill();
    // Logo-Banner
    ctx.fillStyle = 'rgba(20,12,30,0.75)';
    ctx.beginPath(); ctx.roundRect(8, 30, w - 16, 30, 6); ctx.fill();
    ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffe08a'; ctx.font = '900 19px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ERWACHEN', w / 2, 52);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 11px "Trebuchet MS", sans-serif';
    ctx.fillText('DRAFT-BOOSTER · 15 KARTEN', w / 2, h - 30);
    // gecrimpte Siegelnähte oben/unten
    for (const y0 of [0, h - 16]) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(0, y0, w, 16);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      for (let x = 0; x < w; x += 4) ctx.fillRect(x, y0 + 2, 2, 12);
    }
    // Folienglanz
    const s = ctx.createLinearGradient(0, 0, w, h * 0.6);
    s.addColorStop(0.35, 'rgba(255,255,255,0)'); s.addColorStop(0.5, 'rgba(255,255,255,0.28)'); s.addColorStop(0.65, 'rgba(255,255,255,0)');
    ctx.fillStyle = s; ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, 200, rand, 0.1, false);
  }).tex;
}

/** Pappkarton mit Klebeband. */
export function cardboard(seed = 2, label = '') {
  return canvasTex(256, 256, (ctx, w, h) => {
    const rand = rng(seed);
    ctx.fillStyle = '#c49a6c'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      ctx.strokeStyle = `rgba(90,60,30,${rand() * 0.08})`; ctx.lineWidth = 1;
      const y = rand() * h; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + (rand() - 0.5) * 6); ctx.stroke();
    }
    speckle(ctx, w, h, 1500, rand, 0.08);
    ctx.fillStyle = 'rgba(215,190,150,0.85)'; ctx.fillRect(w / 2 - 22, 0, 44, h);
    if (label) {
      ctx.fillStyle = 'rgba(40,25,15,0.75)'; ctx.font = '900 30px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(label, w / 2, h * 0.7);
      ctx.font = '700 16px "Trebuchet MS", sans-serif'; ctx.fillText('36 BOOSTER · ZERBRECHLICH', w / 2, h * 0.82);
    }
  }).tex;
}

/** Schneidematte mit Raster für den Öffnungstisch. */
export function cuttingMat() {
  return canvasTex(256, 180, (ctx, w, h) => {
    ctx.fillStyle = '#2f7d5b'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(220,255,235,0.35)'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(220,255,235,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, h - 12); ctx.lineTo(w, h - 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.1, 0); ctx.lineTo(w * 0.9, h); ctx.stroke();
  }).tex;
}

/** Warn-Streifen (gelb/schwarz) für den Schacht. */
export function hazard() {
  return canvasTex(256, 32, (ctx, w, h) => {
    ctx.fillStyle = '#f5c518'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2a2420';
    for (let x = -h; x < w + h; x += 32) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + 16, h); ctx.lineTo(x + 16 + h, 0); ctx.lineTo(x + h, 0); ctx.fill(); }
  }, { repeat: [3, 1] }).tex;
}

/** Fenster-Ausblick: Himmel, Straße, Häuser gegenüber. */
export function streetView() {
  return canvasTex(512, 256, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
    sky.addColorStop(0, '#7fc3f5'); sky.addColorStop(1, '#d8eefc');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const rand = rng(21);
    // Wolken
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 6; i++) { const x = rand() * w, y = 20 + rand() * 50; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + k * 14, y + (k % 2) * 5, 12 + rand() * 8, 0, 7); ctx.fill(); } }
    // Häuser
    let x = 0;
    while (x < w) {
      const bw = 60 + rand() * 70, bh = 80 + rand() * 90;
      ctx.fillStyle = `hsl(${20 + rand() * 30}, ${25 + rand() * 25}%, ${55 + rand() * 20}%)`;
      ctx.fillRect(x, h * 0.75 - bh, bw, bh);
      ctx.fillStyle = 'rgba(60,90,120,0.6)';
      for (let wy = h * 0.75 - bh + 12; wy < h * 0.75 - 22; wy += 26) for (let wx = x + 8; wx < x + bw - 14; wx += 20) ctx.fillRect(wx, wy, 10, 14);
      x += bw + 4;
    }
    // Gehweg und Straße
    ctx.fillStyle = '#b9b3a8'; ctx.fillRect(0, h * 0.75, w, h * 0.08);
    ctx.fillStyle = '#5b5d63'; ctx.fillRect(0, h * 0.83, w, h * 0.17);
    ctx.fillStyle = '#e8e2c8'; for (let sx = 0; sx < w; sx += 50) ctx.fillRect(sx, h * 0.91, 26, 3);
  }).tex;
}
