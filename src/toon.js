// Cartoon-Look: Toon-Shading mit 3 Stufen und dunkle Umrisslinien.
import * as THREE from 'three';

const gradient = (() => {
  const data = new Uint8Array([110, 190, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
})();

const matCache = new Map();
export function toon(color, opts = {}) {
  const key = typeof color === 'number' ? color + JSON.stringify(opts) : null;
  if (key && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: gradient, ...opts });
  if (key) matCache.set(key, m);
  return m;
}

export const OUTLINE_COLOR = 0x2b2140;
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
  mesh.add(o);
  return mesh;
}

/** Kurzform: Mesh mit Toon-Material, Position und Umriss. */
export function part(geo, color, pos = [0, 0, 0], thick = 0.02, parent = null) {
  const m = new THREE.Mesh(geo, typeof color === 'object' ? color : toon(color));
  m.position.set(pos[0], pos[1], pos[2]);
  if (thick) outline(m, thick);
  if (parent) parent.add(m);
  return m;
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
    const mat = new THREE.SpriteMaterial({ map: this.tex, transparent: true, depthWrite: false });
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
    const fs = Math.floor((H * this.opts.size) / Math.max(1, rows.length * 0.75));
    ctx.fillStyle = this.opts.fg;
    ctx.font = `800 ${fs}px "Trebuchet MS", "Comic Sans MS", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    rows.forEach((row, i) => {
      const y = H / 2 + (i - (rows.length - 1) / 2) * fs * 1.1;
      ctx.fillText(row, W / 2, y);
    });
    this.tex.needsUpdate = true;
  }
}
