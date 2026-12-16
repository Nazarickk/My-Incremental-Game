// Fasst unbewegliche Meshes (Regalgestelle, Lampen, Umrisse) pro Material zu je einem Mesh zusammen.
// Bei 70 Regalen spart das über 2.000 Draw-Calls. InstancedMeshes und unsichtbare Hitboxen bleiben.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const KEEP_ATTR = ['position', 'normal', 'uv'];

function visibleChain(o) {
  for (let p = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}

export function bakeStatic(roots, scene) {
  const buckets = new Map();
  const taken = [];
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
      const key = o.material.uuid;
      if (!buckets.has(key)) buckets.set(key, { mat: o.material, geos: [], order: o.renderOrder });
      buckets.get(key).geos.push(g);
      taken.push(o);
    });
  }
  // Originale entfernen (Kinder ohne Mesh-Eigenschaft bleiben über ihre Eltern erhalten)
  for (const o of taken) {
    if (o.children.some((c) => !taken.includes(c))) {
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
