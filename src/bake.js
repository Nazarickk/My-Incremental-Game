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

export function bakeStatic(roots, scene) {
  const buckets = new Map();
  const taken = [];
  const takenSet = new Set();
  for (const root of roots) {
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
      if (!buckets.has(key)) buckets.set(key, { mat: o.material, geos: [], order: o.renderOrder });
      buckets.get(key).geos.push(g);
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
  for (const { mat, geos, order } of buckets.values()) {
    const merged = mergeGeometries(geos, false);
    if (!merged) continue;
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
}
