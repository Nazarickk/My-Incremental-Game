// Fasst unbewegliche Meshes (Regalgestelle, Lampen, Umrisse) pro Material zu je einem Mesh zusammen.
// Bei 70 Regalen spart das über 2.000 Draw-Calls. InstancedMeshes und unsichtbare Hitboxen bleiben.
// Kleine Teile werden zusätzlich nach Hallenbereichen (CELL × CELL m) getrennt zusammengefasst:
// Dann zeichnet three.js nur die Bereiche im Blickfeld (und im Schattenbereich) statt immer die ganze Halle.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const KEEP_ATTR = ['position', 'normal', 'uv'];
const CELL = 10;
const _c = new THREE.Vector3();

function visibleChain(o) {
  for (let p = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}

/**
 * roots mit userData.bakeTag merken sich, wo ihre Dreiecke im zusammengefassten Mesh liegen.
 * Rückgabe: setHidden(tag, hidden) blendet diese Dreiecke aus (alle Ecken auf einen Punkt) oder wieder ein.
 * So verschwindet z. B. ein verschrottetes Regal, ohne dass die Halle neu zusammengefasst werden muss.
 */
export function bakeStatic(roots, scene) {
  const buckets = new Map();
  const ranges = new Map(); // tag -> [{ pos, start, count, backup }]
  const taken = [];
  const takenSet = new Set();
  for (const root of roots) {
    const tag = root.userData.bakeTag;
    root.updateWorldMatrix(true, true); // auch Eltern (z. B. Uhr-Gruppe), sonst landet ein verschachteltes Teil am Ursprung
    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material)) return;
      if (!visibleChain(o)) return;
      const src = o.geometry;
      if (!KEEP_ATTR.every((a) => src.attributes[a])) return;
      const g = src.index ? src.toNonIndexed() : src.clone();
      for (const name of Object.keys(g.attributes)) if (!KEEP_ATTR.includes(name)) g.deleteAttribute(name);
      g.morphAttributes = {};
      g.clearGroups();
      g.applyMatrix4(o.matrixWorld);
      if (o.matrixWorld.determinant() < 0) return;
      // Große Teile (Wände, Böden) bleiben in einem Stück, kleine kommen in ihren Hallenbereich
      g.computeBoundingSphere();
      const bs = g.boundingSphere;
      _c.copy(bs.center);
      // userData.bakeCell: gröbere Bereiche für kleine Zierteile (wenige Dreiecke, aber ein eigenes Sammelmaterial):
      // spart viele Draw-Calls, das Wegschneiden außerhalb des Blickfelds wird dafür etwas gröber
      const cs = o.material.userData.bakeCell || CELL;
      const cell = bs.radius > cs / 2 ? 'all' : (cs !== CELL ? cs + ':' : '') + Math.floor(_c.x / cs) + ',' + Math.floor(_c.z / cs);
      // Einfarbige Materialien gleicher Art teilen sich ein Material mit Eckpunktfarben (siehe mergeParts)
      const ck = classKey(o.material);
      if (ck) paint(g, o.material.color);
      const key = (ck ? ck + '|' + (o.material.userData.noShadow ? 'n' : '') : o.material.uuid) + '|' + o.renderOrder + '|' + cell;
      if (!buckets.has(key)) buckets.set(key, { mat: ck ? classMat(o.material, ck) : o.material, geos: [], tags: [], order: o.renderOrder, noSh: !!o.material.userData.noShadow });
      buckets.get(key).geos.push(g);
      buckets.get(key).tags.push(tag);
      taken.push(o); takenSet.add(o);
    });
  }
  // Originale entfernen (Kinder ohne Mesh-Eigenschaft bleiben über ihre Eltern erhalten)
  for (const o of taken) {
    if (o.children.some((c) => !takenSet.has(c))) {
      // Mesh mit anderen Kindern (z. B. InstancedMesh): nur unsichtbar machen
      o.material = o.material.clone(); o.material.visible = false; o.raycast = () => {};
      continue;
    }
    o.parent?.remove(o);
  }
  const castByCell = new Map();
  for (const [key, { mat, geos, tags, order, noSh }] of buckets) {
    const counts = geos.map((g) => g.attributes.position.count);
    const merged = mergeGeometries(geos, false);
    if (!merged) continue;
    let at = 0;
    tags.forEach((tag, k) => {
      if (tag != null) {
        if (!ranges.has(tag)) ranges.set(tag, []);
        ranges.get(tag).push({ pos: merged.attributes.position, start: at, count: counts[k], backup: null });
      }
      at += counts[k];
    });
    merged.computeBoundingSphere();
    const m = new THREE.Mesh(merged, mat);
    m.renderOrder = order;
    m.matrixAutoUpdate = false;
    m.raycast = () => {};
    // Schatten wie bei den Originalen (Leuchtflächen und einfache Materialien werfen keine)
    const basic = mat.isMeshBasicMaterial || mat.transparent;
    // noShadow gilt je Sammel-Eimer (das geteilte Sammelmaterial gehört auch Teilen, die Schatten werfen)
    m.castShadow = !basic && !(mat.emissiveIntensity > 1) && !noSh;
    m.receiveShadow = !basic;
    if (mat.transparent) m.userData.noAO = true;
    scene.add(m);
    if (m.castShadow) {
      const cell = key.slice(key.lastIndexOf('|') + 1);
      if (!castByCell.has(cell)) castByCell.set(cell, []);
      castByCell.get(cell).push(m);
    }
  }
  // Schatten je Hallenbereich aus einem Stück (verschrottete Regale: deren Eckpunkte liegen im selben Puffer, verschwinden also mit)
  const links = new Map();
  for (const list of castByCell.values()) if (list.length > 1) shadowProxies(list, scene, links);
  return function setHidden(tag, hidden) {
    for (const r of ranges.get(tag) || []) {
      const a = r.pos.array, i0 = r.start * 3, i1 = (r.start + r.count) * 3;
      if (hidden && !r.backup) {
        r.backup = a.slice(i0, i1);
        for (let i = i0; i < i1; i += 3) { a[i] = r.backup[0]; a[i + 1] = r.backup[1]; a[i + 2] = r.backup[2]; }
      } else if (!hidden && r.backup) { a.set(r.backup, i0); r.backup = null; } else continue;
      r.pos.needsUpdate = true;
      const l = links.get(r.pos);
      if (l) { l.dst.array.set(a.subarray(i0, i1), (l.at + r.start) * 3); l.dst.needsUpdate = true; }
    }
  };
}

// ---------- Schatten-Stellvertreter ----------
// Im Schattenbild zählt nur die Form, nicht das Material. Darum bekommt jede Gruppe von Schattenwerfern ein einziges
// Mesh nur aus Eckpunkten, das ausschließlich die Sonne sieht (Ebene SHADOW_LAYER); die sichtbaren Meshes werfen
// dann selbst keinen Schatten mehr. Spart im Schattenbild einen großen Teil der Draw-Calls.
export const SHADOW_LAYER = 1;
const proxyMats = new Map();
function proxyMat(side) {
  if (!proxyMats.has(side)) proxyMats.set(side, new THREE.MeshBasicMaterial({ side, colorWrite: false }));
  return proxyMats.get(side);
}
/** meshes: Schattenwerfer im selben Koordinatensystem (Kinder von parent oder Weltkoordinaten). */
function shadowProxies(meshes, parent, links = null) {
  const bySide = new Map();
  for (const m of meshes) {
    const side = m.material.side;
    if (!bySide.has(side)) bySide.set(side, []);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', m.geometry.attributes.position);
    bySide.get(side).push(g);
  }
  for (const [side, geos] of bySide) {
    const merged = mergeGeometries(geos, false);
    if (!merged) continue;
    // links: Quell-Eckpunkte → Stelle im Stellvertreter (damit ausgeblendete Teile auch keinen Schatten mehr werfen)
    if (links) { let at = 0; for (const g of geos) { links.set(g.attributes.position, { dst: merged.attributes.position, at }); at += g.attributes.position.count; } }
    merged.computeBoundingSphere();
    const p = new THREE.Mesh(merged, proxyMat(side));
    p.layers.set(SHADOW_LAYER);
    p.castShadow = true; p.receiveShadow = false;
    p.matrixAutoUpdate = parent.isScene ? false : true;
    p.raycast = () => {};
    p.userData.noAO = true;
    parent.add(p);
  }
  for (const m of meshes) m.castShadow = false;
}

// ---------- Bewegliche Modelle (Helfer, Stationen, Förderbänder) ----------
// Ein Modell besteht oft aus 30 bis 80 kleinen Teilen, jedes ein eigener Draw-Call (plus einer im Schattenbild).
// mergeParts fasst alle Teile, die starr an einem Knoten hängen, zu wenigen Meshes zusammen: einfarbige Materialien
// gleicher Art (Rauheit, Metall, Leuchten) teilen sich ein Material mit Eckpunktfarben, Teile mit Textur bleiben
// je Material getrennt. Der Knoten selbst kann sich danach weiter bewegen und drehen.
const HIDE = new THREE.MeshBasicMaterial({ visible: false });
const classMats = new Map();
const _inv = new THREE.Matrix4(), _rel = new THREE.Matrix4();

function paint(g, col) {
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
}
function classKey(m) {
  if (!m || Array.isArray(m) || !m.isMeshStandardMaterial && !m.isMeshBasicMaterial) return null;
  if (m.map || m.bumpMap || m.normalMap || m.emissiveMap || m.alphaMap || m.envMap || m.vertexColors) return null;
  if (m.userData.keepMat || m.transparent || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return null;
  return [m.type, m.side, m.flatShading ? 1 : 0, m.toneMapped ? 1 : 0, m.isMeshStandardMaterial ? [m.roughness < 0.45 ? 'g' : 'm', m.metalness > 0.5 ? 'M' : 'p', m.emissive.getHex(), m.emissiveIntensity].join(',') : ''].join('|');
}
function classMat(m, key) {
  let c = classMats.get(key);
  if (!c) {
    c = m.clone();
    c.color.set(0xffffff);
    if (c.isMeshStandardMaterial) c.emissive.copy(m.emissive);
    c.vertexColors = true;
    // eine Rauheit je Gruppe (glänzend / matt), damit eine Figur mit wenigen Materialien auskommt
    if (c.isMeshStandardMaterial) { c.roughness = m.roughness < 0.45 ? 0.3 : 0.72; c.metalness = m.metalness > 0.5 ? 0.85 : 0; }
    c.userData.noShadow = false; // Schattenwurf regelt der Sammel-Eimer, nicht das geteilte Material
    classMats.set(key, c);
  }
  return c;
}

/**
 * Fasst die Meshes unter node zusammen, die nicht in einem Knoten aus stop liegen (der bewegt sich eigenständig).
 * Unsichtbare Meshes (Hitboxen), Sprites, InstancedMeshes und durchsichtige Teile bleiben, wie sie sind.
 */
export function mergeParts(node, stop = new Set()) {
  node.updateMatrixWorld(true);
  _inv.copy(node.matrixWorld).invert();
  const buckets = new Map();
  const taken = [];
  const add = (c, g, mat) => {
    const ck = classKey(mat);
    const key = (ck ?? 'm' + mat.uuid) + (c.castShadow ? 'S' : '') + (c.receiveShadow ? 'R' : '') + '|' + c.renderOrder;
    if (!buckets.has(key)) buckets.set(key, { mat: ck ? classMat(mat, ck) : mat, colored: !!ck, cast: c.castShadow, recv: c.receiveShadow, order: c.renderOrder, ao: !!c.userData.noAO, geos: [], meshes: [] });
    if (ck) paint(g, mat.color);
    const b = buckets.get(key);
    b.geos.push(g);
    if (!b.meshes.includes(c)) b.meshes.push(c);
    return b;
  };
  const walk = (o) => {
    for (const c of o.children) {
      if (stop.has(c) || !c.visible) continue;
      const mats = c.isMesh ? (Array.isArray(c.material) ? c.material : [c.material]) : [];
      if (c.isMesh && !c.isInstancedMesh && !c.isSkinnedMesh && mats.every((m) => m && !m.transparent && m.visible) && c.geometry.attributes.position && c.geometry.attributes.normal) {
        _rel.multiplyMatrices(_inv, c.matrixWorld);
        if (_rel.determinant() > 0) {
          const src = c.geometry;
          const g = src.index ? src.toNonIndexed() : src.clone();
          for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
          if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
          g.morphAttributes = {};
          g.applyMatrix4(_rel);
          if (!Array.isArray(c.material)) { g.clearGroups(); add(c, g, c.material); }
          else {
            // mehrere Materialien (z. B. Pack-Quader): jede Gruppe als eigenes Stück
            const all = g.groups.length ? g.groups : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }];
            const shared = []; // ein Mesh mit mehreren Materialien wird nur entfernt, wenn alle Gruppen gemerged wurden
            for (const grp of all) {
              const m = c.material[grp.materialIndex];
              if (!m) continue;
              const piece = new THREE.BufferGeometry();
              for (const name of ['position', 'normal', 'uv']) {
                const a = g.attributes[name];
                piece.setAttribute(name, new THREE.BufferAttribute(a.array.slice(grp.start * a.itemSize, (grp.start + grp.count) * a.itemSize), a.itemSize));
              }
              shared.push(add(c, piece, m));
            }
            g.dispose();
            c.userData.multi = shared;
          }
        }
      }
      walk(c);
    }
  };
  walk(node);
  const out = [];
  for (const b of buckets.values()) {
    // ein einzelnes Teil mit eigenem Material: bleibt, wie es ist
    const merged = b.geos.length < 2 && !b.colored && !b.meshes.some((m) => m.userData.multi) ? null : mergeGeometries(b.geos, false);
    for (const g of b.geos) g.dispose();
    if (!merged) continue;
    taken.push(...b.meshes);
    merged.computeBoundingSphere();
    const m = new THREE.Mesh(merged, b.mat);
    m.castShadow = b.cast; m.receiveShadow = b.recv; m.renderOrder = b.order;
    if (b.ao) m.userData.noAO = true;
    m.raycast = () => {};
    m.userData.merged = true;
    node.add(m);
    out.push(m);
  }
  const casters = out.filter((m) => m.castShadow);
  if (casters.length > 1) shadowProxies(casters, node);
  // Originale entfernen; Teile mit eigenen Kindern, die bleiben (Hitbox, Schild …), nur unsichtbar machen
  const takenSet = new Set(taken);
  for (const o of taken) {
    if (o.children.some((c) => !takenSet.has(c))) { o.material = HIDE; o.castShadow = false; o.raycast = () => {}; }
    else o.parent?.remove(o);
  }
  return out;
}

// ---------- Figuren als ein Mesh mit Gelenken ----------
// Helfer bestehen aus Gelenken (Beine, Arme, Kopf …), die sich gegeneinander bewegen. skinRig baut daraus pro
// Materialart ein SkinnedMesh: Jedes Teil hängt zu 100 % an seinem Gelenk, die Gelenk-Gruppen selbst dienen als
// Knochen. Die Animation bleibt unverändert (sie dreht weiter die Gruppen), gezeichnet wird eine Figur aber mit
// 2 bis 4 Draw-Calls statt mit 60.
const _gInv = new THREE.Matrix4();
export function skinRig(g, joints, keep = []) {
  g.updateMatrixWorld(true);
  _gInv.copy(g.matrixWorld).invert();
  const stop = new Set([...joints, ...keep]);
  const buckets = new Map();
  const taken = [];
  joints.forEach((j, bi) => {
    const walk = (o) => {
      for (const c of o.children) {
        if (stop.has(c) || !c.visible) continue;
        if (c.isMesh && !c.isInstancedMesh && !Array.isArray(c.material) && !c.material.transparent && c.geometry.attributes.normal) {
          const ck = classKey(c.material);
          const key = (ck ?? 'm' + c.material.uuid) + (c.castShadow ? 'S' : '');
          if (!buckets.has(key)) buckets.set(key, { mat: ck ? classMat(c.material, ck) : c.material, colored: !!ck, cast: c.castShadow, geos: [] });
          const src = c.geometry;
          const geo = src.index ? src.toNonIndexed() : src.clone();
          for (const name of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(name)) geo.deleteAttribute(name);
          if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
          geo.morphAttributes = {};
          geo.clearGroups();
          geo.applyMatrix4(_rel.multiplyMatrices(_gInv, c.matrixWorld));
          if (ck) paint(geo, c.material.color);
          const n = geo.attributes.position.count;
          const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
          for (let i = 0; i < n; i++) { si[i * 4] = bi; sw[i * 4] = 1; }
          geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
          geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
          buckets.get(key).geos.push(geo);
          taken.push(c);
        }
        walk(c);
      }
    };
    walk(j);
  });
  const skeleton = new THREE.Skeleton(joints);
  for (const b of buckets.values()) {
    const merged = mergeGeometries(b.geos, false);
    for (const x of b.geos) x.dispose();
    if (!merged) continue;
    merged.computeBoundingSphere();
    const m = new THREE.SkinnedMesh(merged, b.mat);
    g.add(m);
    m.bind(skeleton, m.matrixWorld.copy(g.matrixWorld));
    // Hüllkugel etwas größer (Arme und Beine schwingen), einmal fest statt jedes Mal neu
    m.boundingSphere = merged.boundingSphere.clone();
    m.boundingSphere.radius *= 1.3;
    m.castShadow = b.cast;
    m.raycast = () => {};
    m.userData.merged = true;
  }
  const takenSet = new Set(taken);
  for (const o of taken) {
    if (o.children.some((c) => !takenSet.has(c))) { o.material = HIDE; o.castShadow = false; o.raycast = () => {}; }
    else o.parent?.remove(o);
  }
  return g;
}
