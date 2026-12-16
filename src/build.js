// Bau-Modus [B]: Stationen aufnehmen, verschieben, drehen und neue aus dem Lager aufstellen.
import * as THREE from 'three';
import { STATION_TYPES, placementProblem, stationRect } from './layout.js';
import { createGhost } from './world.js';

const SNAP = 0.5;
const MAX_DIST = 14;

export function createBuildMode(o) {
  const { scene, camera } = o;
  const ray = new THREE.Raycaster();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPoint = new THREE.Vector3();
  const center = new THREE.Vector2(0, 0);
  const ghosts = {};
  for (const [type, t] of Object.entries(STATION_TYPES)) {
    const g = createGhost(t.w, t.d);
    g.visible = false;
    scene.add(g);
    ghosts[type] = g;
  }

  const m = {
    active: false,
    held: null, // { type, sid (null = aus dem Lager), rot }
    cand: null,
    problem: null,
    lookSid: null,
    lookDecor: null,
  };

  function hideGhosts() { for (const g of Object.values(ghosts)) g.visible = false; }

  m.enter = () => { m.active = true; document.body.classList.add('building'); };
  m.exit = () => {
    m.cancel();
    m.active = false;
    document.body.classList.remove('building');
  };
  m.toggle = () => {
    if (m.active) { m.exit(); o.toast('Bau-Modus beendet'); }
    else { m.enter(); o.toast('Bau-Modus: Stationen anklicken zum Versetzen'); }
  };

  m.cancel = () => {
    if (m.held && m.held.sid == null) o.toast('Zurück ins Lager gelegt');
    m.held = null;
    m.cand = null;
    hideGhosts();
  };

  m.rotate = () => { if (m.held) m.held.rot = (m.held.rot + 1) % 4; };

  m.takeFromStorage = (type) => {
    const st = o.getState();
    if (!st.storage[type]) { o.toast(`Kein ${STATION_TYPES[type].name} im Lager – kaufen im Menü unter „Einrichtung“`); o.nope(); return; }
    m.held = { type, sid: null, rot: 0 };
  };

  /** Blickpunkt auf dem Boden (auf Raster gerundet). */
  function floorTarget() {
    ray.setFromCamera(center, camera);
    let p = ray.ray.intersectPlane(floorPlane, hitPoint);
    const cam = camera.getWorldPosition(new THREE.Vector3());
    if (!p || p.distanceTo(cam) > MAX_DIST) {
      const dir = ray.ray.direction.clone(); dir.y = 0; dir.normalize();
      p = cam.clone().addScaledVector(dir, p ? Math.min(MAX_DIST, Math.hypot(p.x - cam.x, p.z - cam.z)) : 5);
    }
    return { x: Math.round(p.x / SNAP) * SNAP, z: Math.round(p.z / SNAP) * SNAP };
  }

  /** Station oder Deko, auf die man schaut (über die Hitboxen der Modelle). */
  function lookTarget() {
    ray.setFromCamera(center, camera);
    ray.far = 8;
    const hits = [...o.decorHits()];
    for (const v of o.views.values()) hits.push(...v.hits);
    const h = ray.intersectObjects(hits, false)[0];
    if (!h) return { sid: null, decor: null };
    const d = h.object.userData;
    return d.kind === 'decor' ? { sid: null, decor: d.id } : { sid: d.sid, decor: null };
  }

  /** Jede Frame: Vorschau bewegen, Text für die Bildschirmmitte zurückgeben. */
  m.update = () => {
    const st = o.getState();
    hideGhosts();
    if (!m.held) {
      const t = lookTarget();
      m.lookSid = t.sid; m.lookDecor = t.decor;
      const s = m.lookSid != null ? o.stationById(m.lookSid) : null;
      if (s) return `Klick: ${STATION_TYPES[s.type].name} versetzen · Entf / X: abbauen (ins Lager)`;
      if (m.lookDecor) return `Entf / X: ${o.decorName(m.lookDecor)} entfernen`;
      return 'Schau auf eine Station zum Versetzen oder auf Deko zum Entfernen';
    }
    const { x, z } = floorTarget();
    const cand = { type: m.held.type, x, z, rot: m.held.rot };
    let problem = placementProblem(cand, st.stations, m.held.sid, st.removed || []);
    const p = o.getPlayer();
    const r = stationRect(cand, 0.35);
    if (!problem && p.x > r.minX && p.x < r.maxX && p.z > r.minZ && p.z < r.maxZ) problem = 'du stehst im Weg';
    m.cand = cand;
    m.problem = problem;
    const g = ghosts[m.held.type];
    g.visible = true;
    g.position.set(x, 0, z);
    g.rotation.y = (m.held.rot * Math.PI) / 2;
    g.setValid(!problem);
    return problem ? `Hier nicht: ${problem}` : 'Klick: hier abstellen · R drehen · Q abbrechen';
  };

  m.hasTarget = () => !!m.held || m.lookSid != null || !!m.lookDecor;

  /** Entf / X: Station abbauen oder Deko entfernen. */
  m.remove = () => {
    if (m.held) return;
    if (m.lookSid != null) { o.removeStation(m.lookSid); m.lookSid = null; }
    else if (m.lookDecor) { o.removeDecor(m.lookDecor); m.lookDecor = null; }
  };

  m.click = () => {
    const st = o.getState();
    if (!m.held) {
      if (m.lookSid == null) return;
      const s = o.stationById(m.lookSid);
      m.held = { type: s.type, sid: s.id, rot: s.rot };
      return;
    }
    if (!m.cand) return;
    if (m.problem) { o.toast(`Hier nicht: ${m.problem}`); o.nope(); return; }
    const c = m.cand;
    if (m.held.sid != null) {
      const s = o.stationById(m.held.sid);
      Object.assign(s, { x: c.x, z: c.z, rot: c.rot });
      o.onPlaced(s, false);
    } else {
      st.storage[c.type]--;
      const s = o.newStation(c.type, c.x, c.z, c.rot);
      st.stations.push(s);
      o.onPlaced(s, true);
    }
    m.held = null;
    m.cand = null;
    hideGhosts();
  };

  /** Hinweis-Text für die HUD-Leiste. */
  m.hud = () => {
    const st = o.getState();
    const parts = ['BAU-MODUS', 'Klick: aufnehmen / abstellen', 'R drehen', 'Entf / X abbauen', 'Q / Rechtsklick abbrechen'];
    if (st.storage.table) parts.push(`1: Tisch aus dem Lager (${st.storage.table})`);
    if (st.storage.grading) parts.push(`2: Grading aus dem Lager (${st.storage.grading})`);
    parts.push('B beenden');
    return parts.join(' · ');
  };

  return m;
}
