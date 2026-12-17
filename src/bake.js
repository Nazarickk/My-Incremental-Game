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
    root.updateMatrixWorld(true);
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
      const cell = bs.radius > CELL / 2 ? 'all' : Math.floor(_c.x / CELL) + ',' + Math.floor(_c.z / CELL);
      const key = o.material.uuid + '|' + cell;
      if (!buckets.has(key)) buckets.set(key, { mat: o.material, geos: [], tags: [], order: o.renderOrder });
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
  for (const { mat, geos, tags, order } of buckets.values()) {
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
    m.castShadow = !basic && !(mat.emissiveIntensity > 1) && !mat.userData.noShadow;
    m.receiveShadow = !basic;
    if (mat.transparent) m.userData.noAO = true;
    scene.add(m);
  }
  return function setHidden(tag, hidden) {
    for (const r of ranges.get(tag) || []) {
      const a = r.pos.array, i0 = r.start * 3, i1 = (r.start + r.count) * 3;
      if (hidden && !r.backup) {
        r.backup = a.slice(i0, i1);
        for (let i = i0; i < i1; i += 3) { a[i] = r.backup[0]; a[i + 1] = r.backup[1]; a[i + 2] = r.backup[2]; }
      } else if (!hidden && r.backup) { a.set(r.backup, i0); r.backup = null; } else continue;
      r.pos.needsUpdate = true;
    }
  };
}
