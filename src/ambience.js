// Leben im Laden: Dinge, die sich bewegen, ohne dass der Spieler etwas tut.
// Staub im Licht, Sonnenstrahlen durch die Fenster, Verkehr und Passanten draußen, schwingende Werbebanner,
// eine Ladenkatze, Verpackungsreste auf dem Boden, eine flackernde Leuchte, Wanduhr mit echter Uhrzeit und
// Warnleuchten am Schacht.
// Leistung: Jeder Effekt ist EIN Draw-Call (Staub, Strahlen, Verkehr, Banner, Müll) oder eine Figur mit
// wenigen Draw-Calls (Katze). Bewegung läuft im Shader über eine Zeit-Uniform; pro Bild rechnet die CPU
// nur die Katze und ein paar Zahlen. Teure Effekte (Staub) gibt es nur in den Stufen Hoch und Mittel.
import * as THREE from 'three';
import { ROOM, CHUTE, ENTRANCE, SHELF_ZONE_FRONT } from './layout.js';
import { posters } from './world.js';
import { SETS } from './packs.js';
import { canvasTex, rng } from './textures.js';
import { toon, part } from './toon.js';
import { mergeParts, skinRig } from './bake.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const WINDOWS = [-20, -6.5, 6.5, 20];
const WIN_Y0 = 1.2, WIN_Y1 = 2.9; // sichtbare Glasfläche der Straßenfenster
const SUN = new THREE.Vector3(0.28, -0.55, -1); // Lichtrichtung von draußen in den Raum (nicht normiert: z = -1 je Meter)

// ---------- Staub in der Luft ----------
function makeDust() {
  const N = 700;
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3), rnd = new Float32Array(N * 2);
  const r = rng(5);
  for (let i = 0; i < N; i++) { pos[i * 3] = r(); pos[i * 3 + 1] = r(); pos[i * 3 + 2] = r(); rnd[i * 2] = r(); rnd[i * 2 + 1] = 0.5 + r(); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 2));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(22, ROOM.h - 0.4, 22) }, uPx: { value: 1 } },
    vertexShader: `
      uniform float uTime; uniform vec3 uCam; uniform vec3 uBox; uniform float uPx;
      attribute vec2 aRnd; varying float vA;
      void main() {
        float ph = aRnd.x * 6.2831;
        vec3 p = position * uBox;
        p += vec3(sin(uTime * 0.11 + ph * 3.0) * 0.7, uTime * 0.025 * (aRnd.y - 1.0) + sin(uTime * 0.07 + ph) * 0.35, cos(uTime * 0.09 + ph * 2.0) * 0.7);
        vec3 w;
        w.xz = uCam.xz + mod(p.xz - uCam.xz + uBox.xz * 0.5, uBox.xz) - uBox.xz * 0.5;
        w.y = 0.2 + mod(p.y, uBox.y);
        vec4 mv = modelViewMatrix * vec4(w, 1.0);
        float d = -mv.z;
        vA = smoothstep(11.0, 4.0, d) * smoothstep(1.2, 2.5, d) * (0.55 + 0.45 * sin(uTime * 0.8 + ph * 5.0));
        gl_PointSize = aRnd.y * 11.0 * uPx / max(d, 0.5);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.1, d) * vA * 0.28;
        if (a < 0.004) discard;
        gl_FragColor = vec4(1.0, 0.96, 0.86, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false; pts.userData.noAO = true; pts.raycast = () => {};
  pts.renderOrder = 5;
  return pts;
}

// ---------- Sonnenstrahlen durch die Fenster + helle Flecken auf dem Boden ----------
function makeSunbeams() {
  const pos = [], uv = [], kind = [];
  const quad = (a, b, c, d, k) => {
    // a-b an der Wand, d-c am Boden (u quer, v entlang des Strahls)
    for (const [p, u, v] of [[a, 0, 0], [b, 1, 0], [c, 1, 1], [a, 0, 0], [c, 1, 1], [d, 0, 1]]) { pos.push(p.x, p.y, p.z); uv.push(u, v); kind.push(k); }
  };
  const z0 = ROOM.maxZ - 0.06;
  const land = (x, y) => { const t = y / -SUN.y; return new THREE.Vector3(x + SUN.x * t, 0.012, z0 + SUN.z * t); };
  const pane = (x0, x1, y0, y1) => {
    const A = new THREE.Vector3(x0, y0, z0), B = new THREE.Vector3(x1, y0, z0), C = new THREE.Vector3(x1, y1, z0), D = new THREE.Vector3(x0, y1, z0);
    const fA = land(x0, y0), fB = land(x1, y0), fC = land(x1, y1), fD = land(x0, y1);
    if (y0 > 0.05) { fA.y = fB.y = 0.012; }
    quad(D, C, fC, fD, 0); // obere Fläche
    if (y0 > 0.05) quad(A, B, fB, fA, 0); // untere Fläche
    quad(A, D, fD, fA, 0); // Seiten
    quad(B, C, fC, fB, 0);
    // Lichtfleck auf dem Boden (u quer, v von der Wand weg)
    const n0 = y0 > 0.05 ? fA : new THREE.Vector3(x0, 0.012, z0 - 0.02), n1 = y0 > 0.05 ? fB : new THREE.Vector3(x1, 0.012, z0 - 0.02);
    quad(n0, n1, fC, fD, 1);
  };
  for (const x of WINDOWS) { pane(x - 1.55, x - 0.07, WIN_Y0, WIN_Y1); pane(x + 0.07, x + 1.55, WIN_Y0, WIN_Y1); }
  pane(ENTRANCE.x - 0.98, ENTRANCE.x - 0.06, 0, 2.58); pane(ENTRANCE.x + 0.06, ENTRANCE.x + 0.98, 0, 2.58);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1));
  g.computeBoundingSphere();
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uLevel: { value: 1 } },
    vertexShader: `
      attribute float aKind; varying vec2 vUv; varying float vKind; varying vec3 vW;
      void main() { vUv = uv; vKind = aKind; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform float uTime; uniform float uLevel; varying vec2 vUv; varying float vKind; varying vec3 vW;
      void main() {
        float edge = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        float a;
        if (vKind > 0.5) {
          a = 0.16 * edge * smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.8, vUv.y);
        } else {
          float shimmer = 0.75 + 0.25 * sin(uTime * 0.6 + vW.x * 1.7 + vW.y * 2.3) * sin(uTime * 0.37 + vW.z * 1.1);
          a = 0.055 * edge * (1.0 - vUv.y * 0.75) * shimmer;
        }
        a *= uLevel;
        gl_FragColor = vec4(1.0, 0.9, 0.7, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(g, mat);
  m.userData.noAO = true; m.raycast = () => {}; m.renderOrder = 4;
  return m;
}

// ---------- Straße vor den Fenstern: Autos und Passanten ----------
const TRAFFIC_P = 15.36; // Meter pro Texturbreite (4096 px → 64 px = 0,24 m, gleiches Seitenverhältnis wie die Zeile)
function trafficTexture() {
  return canvasTex(4096, 256, (ctx, w) => {
    const r = rng(404);
    const car = (x, y, s, col, dir) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-60, -30, 120, 26, 8); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-34, -30); ctx.lineTo(-22, -50); ctx.lineTo(22, -50); ctx.lineTo(40, -30); ctx.fill();
      ctx.fillStyle = '#b9dcf2'; ctx.beginPath(); ctx.moveTo(-28, -31); ctx.lineTo(-19, -46); ctx.lineTo(-2, -46); ctx.lineTo(-2, -31); ctx.fill();
      ctx.beginPath(); ctx.moveTo(2, -31); ctx.lineTo(2, -46); ctx.lineTo(20, -46); ctx.lineTo(33, -31); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-60, -10, 120, 4);
      ctx.fillStyle = '#ffe9a8'; ctx.fillRect(54, -26, 6, 6);
      ctx.fillStyle = '#d33'; ctx.fillRect(-60, -26, 5, 6);
      for (const wx of [-36, 36]) { ctx.fillStyle = '#1c1c20'; ctx.beginPath(); ctx.arc(wx, -4, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#9aa0a8'; ctx.beginPath(); ctx.arc(wx, -4, 5, 0, 7); ctx.fill(); }
      ctx.restore();
    };
    const person = (x, y, s, shirt, dir) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
      ctx.fillStyle = '#2c2a36'; ctx.fillRect(-6, -22, 5, 22); ctx.fillRect(1, -22, 5, 22);
      ctx.fillStyle = shirt; ctx.beginPath(); ctx.roundRect(-8, -44, 16, 24, 5); ctx.fill();
      ctx.fillStyle = '#e8b796'; ctx.beginPath(); ctx.arc(0, -51, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.arc(0, -54, 7, Math.PI, 0); ctx.fill();
      if (r() < 0.4) { ctx.fillStyle = '#ffd36b'; ctx.fillRect(6, -34, 9, 11); } // Einkaufstüte
      ctx.restore();
    };
    const cols = ['#d6453d', '#2f6db5', '#f2c94c', '#ececec', '#3a3a42', '#3f9a5b', '#ef8a3a', '#7d58b8'];
    for (let x = 80; x < w - 160; x += 500 + r() * 900) car(x, 62, 1, cols[Math.floor(r() * cols.length)], 1); // nahe Spur →
    for (let x = 60; x < w - 120; x += 420 + r() * 800) car(x, 64 + 64, 0.72, cols[Math.floor(r() * cols.length)], -1); // ferne Spur ←
    for (let x = 30; x < w - 40; x += 160 + r() * 500) person(x, 63 + 128, 0.9 + r() * 0.15, cols[Math.floor(r() * cols.length)], 1);
    for (let x = 30; x < w - 40; x += 200 + r() * 520) person(x, 63 + 192, 0.85 + r() * 0.15, cols[Math.floor(r() * cols.length)], -1);
  }).tex;
}
function makeTraffic() {
  const tex = trafficTexture();
  tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;
  const pos = [], uv = [], spd = [];
  // Zeilen: [Textur-Zeile, Unterkante y (Fenster), Abstand vor dem Straßenbild, Geschwindigkeit m/s]
  const rows = [[3, 1.47, 0.001, -0.7], [2, 1.5, 0.002, 0.8], [1, 1.36, 0.003, -3.2], [0, 1.2, 0.004, 4.2]];
  const H = 0.24;
  const strip = (x0, x1, y0, row, dz, speed, yMin, yMax) => {
    const z = ROOM.maxZ - 0.03 - dz;
    let a = y0, b = y0 + H;
    const v0 = 1 - (row + 1) / 4, v1 = 1 - row / 4;
    const va = v0 + ((Math.max(a, yMin) - a) / H) * (v1 - v0), vb = v0 + ((Math.min(b, yMax) - a) / H) * (v1 - v0);
    a = Math.max(a, yMin); b = Math.min(b, yMax);
    if (b <= a) return;
    const u = (x) => -x / TRAFFIC_P;
    for (const [x, y, vv] of [[x0, a, va], [x1, a, va], [x1, b, vb], [x0, a, va], [x1, b, vb], [x0, b, vb]]) { pos.push(x, y, z); uv.push(u(x), vv); spd.push(speed / TRAFFIC_P); }
  };
  for (const x of WINDOWS) for (const [row, y, dz, sp] of rows) strip(x - 1.6, x + 1.6, y, row, dz, sp, WIN_Y0, WIN_Y1);
  // Eingangstür: Straßenbild 2,6 m hoch ab Boden, Straße liegt dort tiefer
  const dy = -1.2 + 0.0;
  for (const [row, y, dz, sp] of rows) strip(ENTRANCE.x - 1.0, ENTRANCE.x + 1.0, (y + dy) * 1.53 - 0.03, row, dz, sp, 0, 2.6);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aSpeed', new THREE.Float32BufferAttribute(spd, 1));
  g.computeBoundingSphere();
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, uTime: { value: 0 } },
    vertexShader: `
      attribute float aSpeed; uniform float uTime; varying vec2 vUv;
      void main() { vUv = vec2(uv.x - fract(uTime * aSpeed * 0.001) * 1000.0, uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D map; varying vec2 vUv;
      void main() { vec4 c = texture2D(map, vUv); if (c.a < 0.5) discard; gl_FragColor = vec4(c.rgb * 0.95, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(g, mat);
  m.raycast = () => {};
  return m;
}

// ---------- Werbebanner über dem Mittelgang (schwingen leicht) ----------
function makeBanners(zs) {
  const P = posters();
  if (!P) return null;
  const pos = [], nor = [], uv = [], sway = [];
  const W = 0.9, H = 1.35, TOP = 4.35;
  zs.forEach((z, i) => {
    const [u0, v0, u1, v1] = P.uv[(i * 3 + 2) % SETS.length];
    const ph = i * 1.7;
    for (const side of [1, -1]) {
      const zz = z + side * 0.004;
      const corners = [[-W / 2, TOP - H, 0], [W / 2, TOP - H, 0], [W / 2, TOP, 1], [-W / 2, TOP - H, 0], [W / 2, TOP, 1], [-W / 2, TOP, 1]];
      for (const [x, y, top] of corners) {
        const xs = side > 0 ? x : -x; // Rückseite gespiegelt (Plakat bleibt lesbar, Dreiecke zeigen nach hinten)
        pos.push(xs, y, zz); nor.push(0, 0, side);
        uv.push(u0 + (x / W + 0.5) * (u1 - u0), v0 + ((y - (TOP - H)) / H) * (v1 - v0));
        sway.push(ph, 1 - (y - (TOP - H)) / H);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aSway', new THREE.Float32BufferAttribute(sway, 2));
  // Banner liegen um x = 0; jedes bekommt seinen z-Versatz über die Position (zusammengeführt in einem Mesh)
  const mat = new THREE.MeshStandardMaterial({ map: P.tex, roughness: 0.55 });
  const time = { value: 0 };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time;
    sh.vertexShader = 'attribute vec2 aSway;\nuniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float sw = aSway.y * aSway.y;
      transformed.z += sin(uTime * 1.1 + aSway.x) * 0.07 * sw;
      transformed.x += sin(uTime * 0.7 + aSway.x * 1.9) * 0.02 * sw;`);
  };
  mat.customProgramCacheKey = () => 'tcg-banner';
  const m = new THREE.Mesh(g, mat);
  m.raycast = () => {};
  m.userData.time = time;
  return m;
}

// ---------- Ladenkatze ----------
function makeCat() {
  const fur = toon(0xe0913f, { roughness: 0.85 }), dark = toon(0xb86a28, { roughness: 0.85 }), white = toon(0xf6efe4, { roughness: 0.85 });
  const pink = toon(0xe58a9a, { roughness: 0.6 }), eye = toon(0x1b1b1b, { roughness: 0.2 }), iris = toon(0x9ccf3a, { roughness: 0.3 });
  const g = new THREE.Group();
  const body = new THREE.Group(); body.position.y = 0.24; g.add(body);
  const torso = part(new THREE.SphereGeometry(0.12, 16, 12), fur, [0, 0, 0], 0, body); torso.scale.set(0.95, 0.85, 1.9);
  const belly = part(new THREE.SphereGeometry(0.1, 12, 8), white, [0, -0.03, 0.1], 0, body); belly.scale.set(0.85, 0.75, 1.0);
  for (const z of [-0.12, -0.04, 0.04, 0.12]) part(new THREE.SphereGeometry(0.06, 10, 6), dark, [0, 0.072 - Math.abs(z) * 0.12, z], 0, body).scale.set(1.75, 0.5, 0.4);
  const head = new THREE.Group(); head.position.set(0, 0.1, 0.22); body.add(head);
  const skull = part(new THREE.SphereGeometry(0.085, 16, 12), fur, [0, 0, 0], 0, head); skull.scale.set(1.1, 0.95, 1);
  part(new THREE.SphereGeometry(0.045, 10, 8), white, [0, -0.03, 0.06], 0, head).scale.set(1.2, 0.8, 0.9);
  part(new THREE.SphereGeometry(0.012, 8, 6), pink, [0, -0.008, 0.088], 0, head);
  for (const sx of [-1, 1]) {
    const ear = part(new THREE.ConeGeometry(0.035, 0.07, 4), fur, [sx * 0.05, 0.08, -0.005], 0, head); ear.rotation.z = -sx * 0.3;
    part(new THREE.ConeGeometry(0.02, 0.045, 4), pink, [sx * 0.05, 0.075, 0.008], 0, head).rotation.z = -sx * 0.3;
    part(new THREE.SphereGeometry(0.018, 8, 6), iris, [sx * 0.035, 0.015, 0.074], 0, head);
    part(new THREE.SphereGeometry(0.009, 6, 4), eye, [sx * 0.036, 0.015, 0.089], 0, head).scale.set(0.6, 1.2, 0.6);
  }
  const legs = [];
  for (const [lx, lz] of [[-0.065, 0.13], [0.065, 0.13], [-0.065, -0.13], [0.065, -0.13]]) {
    const leg = new THREE.Group(); leg.position.set(lx, -0.04, lz); body.add(leg);
    part(new THREE.CylinderGeometry(0.03, 0.026, 0.19, 8), fur, [0, -0.095, 0], 0, leg);
    part(new THREE.SphereGeometry(0.03, 8, 6), white, [0, -0.19, 0.01], 0, leg).scale.set(1, 0.6, 1.3);
    legs.push(leg);
  }
  const tail = [];
  let parent = body, at = [0, 0.04, -0.2];
  for (let k = 0; k < 4; k++) {
    const t = new THREE.Group(); t.position.set(...at); parent.add(t);
    part(new THREE.CylinderGeometry(0.022 - k * 0.002, 0.024 - k * 0.002, 0.11, 8), k === 3 ? dark : fur, [0, 0.055, 0], 0, t);
    tail.push(t); parent = t; at = [0, 0.11, 0];
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  skinRig(g, [g, body, head, ...legs, ...tail]);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.8), new THREE.MeshBasicMaterial());
  hit.visible = false; hit.position.y = 0.25; hit.userData = { kind: 'cat' }; g.add(hit);
  return { g, body, head, legs, tail, hit };
}

// ---------- Verpackungsreste auf dem Boden ----------
function makeLitter() {
  const MAX = 360;
  // zerknüllte Folie: ein leicht geknicktes Viereck
  const geo = new THREE.BufferGeometry();
  const v = [-0.05, 0.004, -0.07, 0.05, 0.012, -0.06, 0.0, 0.02, 0.0, 0.05, 0.012, -0.06, 0.055, 0.004, 0.07, 0.0, 0.02, 0.0, 0.055, 0.004, 0.07, -0.045, 0.01, 0.065, 0.0, 0.02, 0.0, -0.045, 0.01, 0.065, -0.05, 0.004, -0.07, 0.0, 0.02, 0.0];
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.5, side: THREE.DoubleSide });
  const im = new THREE.InstancedMesh(geo, mat, MAX);
  im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
  im.count = 0; im.frustumCulled = false; im.raycast = () => {};
  im.receiveShadow = true;
  let next = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  return {
    mesh: im,
    add(x, z, hex) {
      q.setFromEuler(e.set((Math.random() - 0.5) * 0.3, Math.random() * 6.28, (Math.random() - 0.5) * 0.3));
      m4.compose(p.set(x, 0, z), q, s.setScalar(0.45 + Math.random() * 0.35));
      im.setMatrixAt(next, m4);
      im.setColorAt(next, c.set(hex).multiplyScalar(0.8 + Math.random() * 0.4));
      next = (next + 1) % MAX;
      im.count = Math.max(im.count, next === 0 ? MAX : next);
      im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
    },
  };
}

// ---------- Rohrpost an der Decke: Glasstücke in den Lüftungsrohren, Karten fliegen hindurch ----------
// Eingeworfene Karten werden aus dem Schacht nach hinten zur Zentrale geschossen; ab und zu rauschen Karten aus den
// anderen Öffnungsräumen der Firma in die andere Richtung vorbei und verschwinden im Schacht.
// Leistung: Glas = 1 Draw-Call, alle Karten = 1 Draw-Call (instanziert). Die CPU schreibt nur beim Start einer Karte
// ein paar Zahlen in einen Ringpuffer, die Flugbahn rechnet der Vertex-Shader aus der Zeit.
const TUBE_MAX = 160;
function cardBackTex() {
  // Heller Kartenrücken (weißer Rand, Farbfeld in Graustufen): die Farbe kommt je Karte aus dem Shader
  const { tex } = canvasTex(64, 88, (ctx, w, h) => {
    ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 6, 0, h - 6);
    g.addColorStop(0, '#d8d8d8'); g.addColorStop(1, '#8a8a8a');
    ctx.fillStyle = g; ctx.fillRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(w / 2, h / 2, 17, 25, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#333'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TCG', w / 2, h / 2 + 1);
  });
  return tex;
}
function makeTubes(ducts) {
  if (!ducts || !ducts.glass.length) return null;
  const fog = THREE.UniformsLib.fog;
  const time = { value: 0 };
  // Glas: offene Zylinder, alle in einem Mesh; Kante hell (Fresnel), ein Lichtschimmer wandert Richtung Zentrale
  const geos = ducts.glass.map(([x, z0, z1]) => {
    const g = new THREE.CylinderGeometry(ducts.r, ducts.r, z1 - z0, 18, 1, true);
    g.rotateX(Math.PI / 2); g.translate(x, ducts.y, (z0 + z1) / 2);
    return g;
  });
  const glassGeo = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  const glassMat = new THREE.ShaderMaterial({
    uniforms: { uTime: time, ...THREE.UniformsUtils.clone(fog) },
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying float vZ;
      #include <fog_pars_vertex>
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mvPosition.xyz); vZ = position.z;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float uTime; varying vec3 vN; varying vec3 vV; varying float vZ;
      #include <fog_pars_fragment>
      void main() {
        float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        float glint = smoothstep(0.92, 1.0, sin(vZ * 0.9 + uTime * 6.0));
        float a = 0.06 + 0.5 * f * f + glint * 0.12;
        gl_FragColor = vec4(mix(vec3(0.75, 0.95, 1.0), vec3(1.0), f), a);
        #include <fog_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true,
  });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.raycast = () => {}; glass.userData.noAO = true; glass.renderOrder = 4;

  // Karten: ein Viereck, instanziert; Startzeit und Bahn je Instanz
  const base = new THREE.PlaneGeometry(0.2, 0.28); // etwas größer als echt, damit man sie oben an der Decke erkennt
  const g = new THREE.InstancedBufferGeometry();
  g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
  g.instanceCount = TUBE_MAX;
  const aStart = new Float32Array(TUBE_MAX).fill(-1e6), aInfo = new Float32Array(TUBE_MAX * 4);
  const startAttr = new THREE.InstancedBufferAttribute(aStart, 1), infoAttr = new THREE.InstancedBufferAttribute(aInfo, 4);
  startAttr.setUsage(THREE.DynamicDrawUsage); infoAttr.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aStart', startAttr); g.setAttribute('aInfo', infoAttr);
  const zBack = ducts.zBack;
  const cardMat = new THREE.ShaderMaterial({
    uniforms: { uTime: time, uMap: { value: cardBackTex() }, uBack: { value: zBack }, ...THREE.UniformsUtils.clone(fog) },
    vertexShader: `
      uniform float uTime; uniform float uBack;
      attribute float aStart; attribute vec4 aInfo; // x, Ende am Schacht (z), Richtung (+1 = zur Zentrale), Zufall
      varying vec2 vUv; varying float vShade; varying float vFoil; varying vec3 vTint;
      #include <fog_pars_vertex>
      mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
      mat3 rotZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }
      void main() {
        vUv = uv;
        float age = uTime - aStart;
        float sp = 11.0 + aInfo.w * 6.0;
        float len = aInfo.y - uBack;
        float s = age * sp;
        if (age < 0.0 || s > len) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float z = aInfo.z > 0.0 ? aInfo.y - s : uBack + s;
        float an = s * 0.8 + aInfo.w * 40.0;
        vec3 c = vec3(aInfo.x + cos(an) * 0.05, ${ducts.y.toFixed(3)} + sin(an) * 0.05, z);
        mat3 r = rotZ(uTime * (3.0 + aInfo.w * 4.0) + aInfo.w * 9.0) * rotX(uTime * (5.0 + aInfo.w * 6.0) + aInfo.w * 17.0);
        vec3 n = r * vec3(0.0, 0.0, 1.0);
        vShade = 0.55 + 0.45 * abs(n.y);
        vFoil = step(0.82, fract(aInfo.w * 7.31));
        vTint = 0.6 + 0.4 * cos(6.2831 * (fract(aInfo.w * 13.7) + vec3(0.0, 0.33, 0.67)));
        vec4 mvPosition = viewMatrix * vec4(c + r * position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform sampler2D uMap; varying vec2 vUv; varying float vShade; varying float vFoil; varying vec3 vTint;
      #include <fog_pars_fragment>
      void main() {
        vec2 q = abs(vUv - 0.5) - vec2(0.5 - 0.08, 0.5 - 0.06);
        if (length(max(q, 0.0)) > 0.06) discard;
        vec3 tx = texture2D(uMap, vUv).rgb;
        vec3 col = mix(tx, tx * vTint * 1.25, step(tx.r, 0.9)) * vShade;
        if (vFoil > 0.5) col += 0.35 * (0.5 + 0.5 * cos(6.2831 * (vUv.x + vUv.y + vShade + vec3(0.0, 0.33, 0.67))));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    side: THREE.DoubleSide, fog: true,
  });
  const cards = new THREE.Mesh(g, cardMat);
  cards.frustumCulled = false; cards.raycast = () => {}; cards.userData.noAO = true;

  const t0 = performance.now() / 1000;
  let next = 0, dirty = false, budget = 6, ambientT = 2;
  const spawn = (t, lane, dir) => {
    const i = next; next = (next + 1) % TUBE_MAX;
    aStart[i] = t;
    aInfo[i * 4] = ducts.xs[lane]; aInfo[i * 4 + 1] = ducts.zJoin[lane]; aInfo[i * 4 + 2] = dir; aInfo[i * 4 + 3] = Math.random();
    dirty = true;
  };
  const now = () => performance.now() / 1000 - t0;
  return {
    glass, cards,
    /** n eingeworfene Karten: ein paar davon (gedrosselt) fliegen nach dem Einwurf durch die Rohre zur Zentrale. */
    shoot(n) {
      const k = Math.min(Math.floor(budget), Math.min(8, 1 + Math.round(Math.sqrt(n))));
      if (k <= 0) return;
      budget -= k;
      const t = now() + 0.75;
      for (let j = 0; j < k; j++) spawn(t + j * 0.07 + Math.random() * 0.04, j % 2, 1);
    },
    update(dt) {
      dt = Math.max(0, dt || 0); // das erste Bild kann ein negatives dt liefern (rAF-Zeitstempel vor dem Start)
      const t = now();
      time.value = t;
      budget = Math.min(16, budget + dt * 18); // höchstens ~18 Karten pro Sekunde, damit der Ringpuffer reicht
      // Karten aus den anderen Öffnungsräumen kommen von hinten und fallen in unseren Schacht
      ambientT -= dt;
      if (ambientT <= 0) {
        ambientT = 0.6 + Math.random() * 2.4;
        const lane = Math.random() < 0.5 ? 0 : 1, m = 1 + Math.floor(Math.random() * 3);
        for (let j = 0; j < m; j++) spawn(t + j * 0.12, lane, -1);
      }
      if (dirty) { startAttr.needsUpdate = true; infoAttr.needsUpdate = true; dirty = false; }
    },
  };
}

/**
 * opts: scene, world, nav, sfx ({ meow, purr }), floatText(text), onPet().
 * Rückgabe: update(dt, camPos, tier, playerPos), litter(x, z, setIndex), catHit, petCat(playerPos).
 */
export function createAmbience({ scene, world, nav }) {
  const dust = makeDust(); scene.add(dust);
  const beams = makeSunbeams(); scene.add(beams);
  const traffic = makeTraffic(); scene.add(traffic);
  // Banner: über dem Mittelgang zwischen den Regalreihen und vorne im freien Bereich
  const zs = [];
  for (let z = ROOM.minZ + 9; z < SHELF_ZONE_FRONT - 2; z += 12) zs.push(z);
  for (let z = SHELF_ZONE_FRONT + 4; z < CHUTE.z - CHUTE.r - 3; z += 8) zs.push(z);
  const banners = makeBanners(zs);
  if (banners) {
    scene.add(banners);
    // Aufhängung: Stange und zwei Seile je Banner
    const hang = new THREE.Group(); scene.add(hang);
    const steel = toon(0x9aa1ab, { roughness: 0.4, metalness: 0.6 });
    for (const z of zs) {
      const rod = part(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6), steel, [0, 4.36, z], 0, hang); rod.rotation.z = Math.PI / 2;
      for (const x of [-0.42, 0.42]) part(new THREE.CylinderGeometry(0.004, 0.004, ROOM.h - 4.36, 4), steel, [x, (ROOM.h + 4.36) / 2, z], 0, hang);
    }
    mergeParts(hang);
  }
  const litter = makeLitter(); scene.add(litter.mesh);
  const tubes = makeTubes(world.ducts);
  if (tubes) scene.add(tubes.cards, tubes.glass);

  // Flackernde Leuchte: eine Leuchte weit hinten in der Halle hat einen Wackelkontakt
  const lamps = world.lamps || [];
  let flick = null;
  if (lamps.length) {
    const [fx, fz] = lamps[Math.floor(lamps.length * 0.37)];
    flick = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.022, 0.53), new THREE.MeshStandardMaterial({ color: 0x9a9890, emissive: 0xfff6e4, emissiveIntensity: 1.6, roughness: 1 }));
    flick.position.set(fx, ROOM.h - 0.064, fz); flick.raycast = () => {}; flick.userData.noAO = true;
    scene.add(flick);
  }
  let flickT = 0, flickOn = true;

  // Katze
  const cat = makeCat();
  scene.add(cat.g);
  const start = nav ? nav.center(nav.nearestFree(nav.cellOf(-7, 22))) : { x: -7, z: 22 };
  cat.g.position.set(start.x, 0, start.z);
  const ai = { state: 'sleep', t: 12, path: [], yaw: 0, speed: 0, pose: {}, petT: 0 };
  const pick = (playerPos) => {
    if (!nav) return null;
    let tx, tz;
    const r = Math.random();
    if (r < 0.15 && playerPos) { tx = playerPos.x + (Math.random() - 0.5) * 3; tz = playerPos.z + (Math.random() - 0.5) * 3; }
    else if (r < 0.75) { tx = ROOM.minX + 2 + Math.random() * (ROOM.maxX - ROOM.minX - 4); tz = SHELF_ZONE_FRONT + 1 + Math.random() * (ROOM.maxZ - SHELF_ZONE_FRONT - 3); }
    else { tx = (Math.random() - 0.5) * 3; tz = ROOM.minZ + 4 + Math.random() * (SHELF_ZONE_FRONT - ROOM.minZ - 4); } // Mittelgang
    const c = nav.center(nav.nearestFree(nav.cellOf(tx, tz)));
    const p = cat.g.position;
    if (Math.hypot(c.x - p.x, c.z - p.z) > 40) return null; // nicht quer durch die ganze Halle
    return nav.path(p.x, p.z, c.x, c.z);
  };
  // Zielwinkel der Gelenke je Haltung
  const POSES = {
    walk: { by: 0.24, bx: 0, hx: 0, legF: 0, legB: 0, tail: [-0.9, 0.35, 0.35, 0.3] },
    sit: { by: 0.22, bx: -0.55, hx: 0.5, legF: 0.55, legB: -1.0, tail: [-2.2, -0.6, -0.3, -0.2] },
    sleep: { by: 0.12, bx: 0, hx: 0.45, legF: -1.45, legB: 1.45, tail: [-1.5, -0.2, -0.2, -0.2] },
  };
  const cur = { by: 0.24, bx: 0, hx: 0, legF: 0, legB: 0, tail: [-0.9, 0.35, 0.35, 0.3] };
  let phase = 0;
  function updateCat(dt, t, playerPos) {
    const p = cat.g.position;
    ai.t -= dt;
    if (ai.state === 'walk') {
      const wp = ai.path[0];
      if (!wp) { ai.state = Math.random() < 0.55 ? 'sit' : 'sleep'; ai.t = ai.state === 'sit' ? 4 + Math.random() * 8 : 15 + Math.random() * 30; }
      else {
        const dx = wp.x - p.x, dz = wp.z - p.z, d = Math.hypot(dx, dz);
        const sp = 0.85 * dt;
        if (d <= sp) { p.x = wp.x; p.z = wp.z; ai.path.shift(); }
        else { p.x += (dx / d) * sp; p.z += (dz / d) * sp; }
        const want = Math.atan2(dx, dz);
        let dy = want - ai.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        ai.yaw += dy * Math.min(1, dt * 7);
        phase += dt * 9;
      }
    } else if (ai.state === 'pet') {
      if (playerPos) { const want = Math.atan2(playerPos.x - p.x, playerPos.z - p.z); let dy = want - ai.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); ai.yaw += dy * Math.min(1, dt * 5); }
      if (ai.t <= 0) { ai.state = 'sit'; ai.t = 3 + Math.random() * 4; }
    } else if (ai.t <= 0) {
      const path = pick(playerPos);
      if (path && path.length) { ai.path = path; ai.state = 'walk'; }
      else ai.t = 2;
    }
    // Spieler läuft direkt auf die schlafende Katze zu: sie steht auf und geht weg
    if (ai.state === 'sleep' && playerPos && Math.hypot(playerPos.x - p.x, playerPos.z - p.z) < 0.6) ai.t = 0;
    cat.g.rotation.y = ai.yaw;
    const pose = POSES[ai.state === 'pet' ? 'sit' : ai.state];
    const k = 1 - Math.exp(-dt * 5);
    for (const key of ['by', 'bx', 'hx', 'legF', 'legB']) cur[key] += (pose[key] - cur[key]) * k;
    for (let i = 0; i < 4; i++) cur.tail[i] += (pose.tail[i] - cur.tail[i]) * k;
    const walking = ai.state === 'walk';
    const step = walking ? Math.sin(phase) * 0.5 : 0;
    cat.body.position.y = cur.by + (walking ? Math.abs(Math.sin(phase)) * 0.012 : 0);
    cat.body.rotation.x = cur.bx;
    const breathe = ai.state === 'sleep' ? 1 + Math.sin(t * 2.2) * 0.025 : 1;
    cat.body.scale.set(breathe, breathe, 1);
    cat.head.rotation.x = cur.hx + (walking ? Math.sin(phase * 2) * 0.04 : 0);
    // Kopf schaut sich um (sitzend) oder zum Spieler (beim Streicheln)
    cat.head.rotation.y = ai.state === 'sit' ? Math.sin(t * 0.5) * 0.6 : ai.state === 'pet' ? Math.sin(t * 3) * 0.15 : 0;
    cat.head.rotation.z = ai.state === 'pet' ? 0.25 : 0;
    cat.legs[0].rotation.x = cur.legF + step; cat.legs[3].rotation.x = cur.legB + step;
    cat.legs[1].rotation.x = cur.legF - step; cat.legs[2].rotation.x = cur.legB - step;
    const swish = ai.state === 'sleep' ? 0.05 : ai.state === 'pet' ? 0.5 : 0.3;
    for (let i = 0; i < 4; i++) {
      cat.tail[i].rotation.x = cur.tail[i];
      cat.tail[i].rotation.z = Math.sin(t * (ai.state === 'pet' ? 5 : 2) - i * 0.7) * swish * (i ? 1 : 0.3);
    }
    if (ai.state === 'sleep') cat.tail[0].rotation.y = 1.2; else cat.tail[0].rotation.y *= 1 - k;
  }

  const P = { tier: 'high' };
  let showDust = true;
  return {
    catHit: cat.hit,
    cat: cat.g,
    /** Katze streicheln: setzt sich zum Spieler, Schwanz wedelt. Gibt true zurück, wenn sie gerade wach war. */
    petCat() {
      const wasAsleep = ai.state === 'sleep';
      ai.state = 'pet'; ai.t = 2.6; ai.path = [];
      return !wasAsleep;
    },
    get catState() { return ai.state; },
    /** Karten in den Schacht geworfen: ein paar fliegen durch die Glasrohre an der Decke. */
    tubeCards(n) { if (tubes) tubes.shoot(n); },
    litter(x, z, set = 0) {
      const s = SETS[((set % SETS.length) + SETS.length) % SETS.length];
      litter.add(x, z, s.c2);
    },
    setTier(tier) {
      P.tier = tier;
      showDust = tier === 'high' || tier === 'mid';
      dust.visible = showDust;
      beams.visible = tier !== 'min';
    },
    update(dt, camPos, playerPos, pixelRatio = 1) {
      const t = performance.now() / 1000;
      if (showDust) { dust.material.uniforms.uTime.value = t; dust.material.uniforms.uCam.value.copy(camPos); dust.material.uniforms.uPx.value = pixelRatio * (window.innerHeight / 720); }
      beams.material.uniforms.uTime.value = t;
      traffic.material.uniforms.uTime.value = t;
      if (banners) banners.userData.time.value = t;
      if (tubes) tubes.update(dt);
      // Wackelkontakt: meist an, ab und zu ein paar schnelle Aussetzer
      if (flick) {
        flickT -= dt;
        if (flickT <= 0) {
          if (flickOn && Math.random() < 0.5) { flickOn = false; flickT = 0.04 + Math.random() * 0.12; }
          else { flickOn = true; flickT = Math.random() < 0.3 ? 0.05 + Math.random() * 0.2 : 2 + Math.random() * 7; }
          flick.material.emissiveIntensity = flickOn ? 1.6 : 0.08;
        }
      }
      // Wanduhr: echte Uhrzeit
      const hands = world.clockHands;
      if (hands && hands.length === 3) {
        const d = new Date();
        const sec = d.getSeconds() + d.getMilliseconds() / 1000, min = d.getMinutes() + sec / 60, hr = (d.getHours() % 12) + min / 60;
        hands[0].rotation.z = -(hr / 12) * Math.PI * 2;
        hands[1].rotation.z = -(min / 60) * Math.PI * 2;
        hands[2].rotation.z = -Math.floor(sec) / 60 * Math.PI * 2;
      }
      // Warnleuchten am Schacht: drehen und leuchten, solange Karten fallen
      const ch = world.chute;
      if (ch && ch.beacons) {
        const on = ch.open > 0.02;
        for (const b of ch.beacons) b.rotation.y += dt * (on ? 9 : 0.4);
        ch.beacons.mat.emissiveIntensity = on ? 2.2 + Math.sin(t * 18) * 0.4 : 0.25;
      }
      // Katze nur rechnen, wenn sie in der Nähe ist oder sich bewegt (spart bei großen Etagen nichts Nennenswertes,
      // hält aber die Animation ruhig, wenn sie weit weg schläft)
      const far = playerPos && cat.g.position.distanceTo(playerPos) > 40;
      if (!far || ai.state === 'walk') updateCat(dt, t, playerPos);
    },
  };
}
