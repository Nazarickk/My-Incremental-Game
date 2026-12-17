// Stilisiert-realistischer Look: PBR-Materialien (Licht, Schatten, Spiegelungen)
// mit dünnen, dunklen Konturen, damit es trotzdem nach Cartoon aussieht.
import * as THREE from 'three';

const matCache = new Map();
/**
 * Standard-Material für alles im Laden. Name bleibt „toon“, damit der restliche Code gleich bleibt.
 * opts: alle MeshStandardMaterial-Optionen (roughness, metalness, map, emissive …).
 */
export function toon(color, opts = {}) {
  const key = typeof color === 'number' && !opts.map && !opts.bumpMap ? color + JSON.stringify(opts) : null;
  if (key && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0, ...opts });
  if (key) matCache.set(key, m);
  return m;
}

/** Metall (gebürstet), z. B. Regalstützen, Tischbeine, Schacht. */
export function metal(color = 0xb8bec9, rough = 0.38) {
  return toon(color, { metalness: 0.85, roughness: rough });
}

/** Glänzender Kunststoff. */
export function plastic(color, rough = 0.35) {
  return toon(color, { roughness: rough, metalness: 0 });
}

export const OUTLINE_COLOR = 0x241a30;
// v3: keine schwarzen Konturen mehr, Formen kommen aus Licht, Schatten und Umgebungsverdeckung.
const OUTLINE_SCALE = 0;
const outlineFlat = new THREE.MeshBasicMaterial({ color: OUTLINE_COLOR, side: THREE.BackSide });
const pushCache = new Map();
function outlinePush(thick) {
  if (pushCache.has(thick)) return pushCache.get(thick);
  const m = new THREE.MeshBasicMaterial({ color: OUTLINE_COLOR, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>\n transformed += normalize(normal) * ${thick.toFixed(4)};`,
    );
  };
  m.customProgramCacheKey = () => 'outline' + thick;
  pushCache.set(thick, m);
  return m;
}

/** Hängt eine Umrisslinie (invertierte Hülle) an ein Mesh. */
export function outline(mesh, thick = 0.02) {
  thick *= OUTLINE_SCALE;
  if (thick <= 0) return mesh;
  const g = mesh.geometry;
  let o;
  if (g.type === 'BoxGeometry') {
    const { width, height, depth } = g.parameters;
    o = new THREE.Mesh(g, outlineFlat);
    o.scale.set(1 + (2 * thick) / width, 1 + (2 * thick) / height, 1 + (2 * thick) / depth);
  } else {
    o = new THREE.Mesh(g, outlinePush(thick));
  }
  o.raycast = () => {};
  o.userData.outline = true;
  mesh.add(o);
  return mesh;
}

/** Kurzform: Mesh mit Material, Position und Umriss. */
export function part(geo, color, pos = [0, 0, 0], thick = 0.02, parent = null) {
  const m = new THREE.Mesh(geo, typeof color === 'object' ? color : toon(color));
  m.position.set(pos[0], pos[1], pos[2]);
  if (thick) outline(m, thick);
  if (parent) parent.add(m);
  return m;
}

/** Abgerundete Box (weichere Kanten wirken realistischer als harte Würfel). */
export function roundBox(w, h, d, r = 0.02, seg = 3) {
  const shape = new THREE.Shape();
  const x = -w / 2 + r, y = -h / 2 + r, iw = w - 2 * r, ih = h - 2 * r;
  shape.moveTo(x, y - r);
  shape.lineTo(x + iw, y - r);
  shape.absarc(x + iw, y, r, -Math.PI / 2, 0);
  shape.lineTo(x + iw + r, y + ih);
  shape.absarc(x + iw, y + ih, r, 0, Math.PI / 2);
  shape.lineTo(x, y + ih + r);
  shape.absarc(x, y + ih, r, Math.PI / 2, Math.PI);
  shape.lineTo(x - r, y);
  shape.absarc(x, y, r, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: seg, curveSegments: seg * 2 });
  g.translate(0, 0, -(d - 2 * r) / 2);
  g.computeVertexNormals();
  return g;
}

/** Text-Schild als Sprite (für Stations-Anzeigen). */
export class Label {
  constructor(w = 2, h = 0.5, opts = {}) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = Math.round(512 * (h / w));
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.opts = { bg: '#fff7e6', fg: '#2b2140', size: 0.42, ...opts };
    const mat = new THREE.SpriteMaterial({ map: this.tex, transparent: true, depthWrite: false, toneMapped: false });
    this.sprite = new THREE.Sprite(mat);
    this.sprite.scale.set(w, h, 1);
    this.text = null;
  }
  set(lines) {
    const text = Array.isArray(lines) ? lines.join('\n') : lines;
    if (text === this.text) return;
    this.text = text;
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const r = H * 0.3;
    ctx.fillStyle = this.opts.bg;
    ctx.strokeStyle = '#2b2140';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(6, 6, W - 12, H - 12, r);
    ctx.fill();
    ctx.stroke();
    const rows = text.split('\n');
    let fs = Math.floor((H * this.opts.size) / Math.max(1, rows.length * 0.75));
    const font = (n) => `800 ${n}px "Trebuchet MS", "Comic Sans MS", system-ui, sans-serif`;
    // Schrift verkleinern, bis die längste Zeile ins Schild passt
    const maxW = W - 12 - 2 * r * 0.6;
    ctx.font = font(fs);
    while (fs > 10 && Math.max(...rows.map((row) => ctx.measureText(row).width)) > maxW) ctx.font = font(--fs);
    ctx.fillStyle = this.opts.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    rows.forEach((row, i) => {
      const y = H / 2 + (i - (rows.length - 1) / 2) * fs * 1.1;
      ctx.fillText(row, W / 2, y);
    });
    this.tex.needsUpdate = true;
  }
}
