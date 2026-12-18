// Bau-Modus [B]: Stationen aufnehmen, verschieben, drehen und neue aus dem Lager aufstellen.
// Dazu Förderbänder [F]: von einer Station zur Grading-Station oder zu einem der 6 Anschlüsse am Fallrohr.
import * as THREE from 'three';
import { STATION_TYPES, SHELF_ZONE_FRONT, placementProblem, stationRect } from './layout.js';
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
    lookBid: null,
    lookShelf: null, // Regal-Nummer (leere Regale lassen sich verschrotten)
    belt: null, // { from: { kind: 'out', sid } } während ein Band gelegt wird
    plan: null,
  };
  const belts = o.belts;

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
    if (m.belt) o.toast('Förderband abgebrochen');
    m.belt = null; m.plan = null;
    belts.ghost.hide();
    m.held = null;
    m.cand = null;
    m.reachKey = '';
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
    ray.far = m.belt ? 16 : 8;
    const hits = [...o.decorHits(), ...belts.hits(), o.chuteHit];
    for (const v of o.views.values()) hits.push(...v.hits);
    if (!m.belt) hits.push(...o.shelfHits());
    const h = ray.intersectObjects(hits, false)[0];
    const none = { sid: null, decor: null, bid: null, port: null, chute: false, shelf: null };
    if (!h) return none;
    const d = h.object.userData;
    if (d.kind === 'shelf') return { ...none, shelf: d.idx };
    if (d.kind === 'decor') return { ...none, decor: d.id };
    if (d.kind === 'belt') return { ...none, bid: d.bid };
    if (d.kind === 'chutePort') return { ...none, port: d.port, chute: true };
    if (d.kind === 'chute') return { ...none, chute: true, point: h.point };
    return { ...none, sid: d.sid };
  }

  /** F: Förderband an der Station starten, auf die man schaut. */
  m.startBelt = (sid) => {
    sid = sid ?? m.lookSid;
    if (sid == null) { o.toast('Schau auf eine Station (Sammelstation, Öffnungstisch, Grading, Merger) und drück F'); o.nope(); return; }
    if (m.held) return;
    const free = belts.freeOuts(sid);
    if (!free.length) {
      o.toast(o.stationById(sid).type === 'collector' ? 'Alle 3 Ausgänge dieser Sammelstation sind belegt' : 'Diese Station hat schon ein Förderband – zum Neu-Legen das Band anschauen und Entf drücken');
      o.nope(); return;
    }
    m.belt = { from: { kind: 'out', sid }, froms: free.map((k) => ({ kind: 'out', sid, port: k })) };
    m.plan = null;
  };

  let planKey = '';
  /** Ziel des Bands aus dem Blick: Grading-Station (Eingang) oder Fallrohr-Anschluss. */
  function beltUpdate() {
    const st = o.getState();
    const src = o.stationById(m.belt.from.sid);
    if (!src) { m.cancel(); return ''; }
    const t = lookTarget();
    let cands = [];
    let problem = null;
    const ROUTES = {
      collector: 'Packs von der Sammelstation gehen zu einem Öffnungstisch',
      table: 'schau auf eine Grading-Station, einen Merger oder das Fallrohr',
      grading: 'schau auf das Fallrohr oder einen Merger',
      merger: 'schau auf das Fallrohr oder einen anderen Merger',
    };
    /** Führt der Weg ab Station sid (über Merger) zurück zu target? Dann gäbe es einen Kreis. */
    const leadsTo = (sid, target, seen = new Set()) => {
      if (sid === target) return true;
      if (seen.has(sid)) return false;
      seen.add(sid);
      return belts.outBelts(sid).some((b) => b.to.kind === 'in' && leadsTo(b.to.sid, target, seen));
    };
    if (src.type === 'collector') {
      const g = t.sid != null ? o.stationById(t.sid) : null;
      if (!g || g.type !== 'table') problem = ROUTES.collector;
      else if (belts.inBelts(g.id).length) problem = 'dieser Tisch bekommt schon Packs über ein Band';
      else cands = [{ kind: 'in', sid: g.id, port: 0 }];
    } else if (t.chute) {
      const free = belts.ports.filter((p) => !belts.portBelt(p.i));
      if (t.port != null) {
        if (belts.portBelt(t.port)) problem = `Anschluss ${t.port + 1} ist schon belegt`;
        else cands = [{ kind: 'chute', port: t.port }];
      } else if (!free.length) problem = 'alle 6 Anschlüsse am Fallrohr sind belegt';
      else cands = free.map((p) => ({ kind: 'chute', port: p.i }));
    } else if (t.sid != null) {
      const g = o.stationById(t.sid);
      if (t.sid === src.id) problem = ROUTES[src.type];
      else if (g.type === 'merger') {
        if (leadsTo(g.id, src.id)) problem = 'das gäbe einen Kreis – der Merger führt schon hierher zurück';
        else {
          cands = STATION_TYPES.merger.ins.map((_, k) => ({ kind: 'in', sid: g.id, port: k })).filter((e) => !belts.inBelts(g.id).some((b) => b.to.port === e.port));
          if (!cands.length) problem = 'alle 3 Eingänge dieses Mergers sind belegt';
        }
      } else if (src.type === 'merger') problem = ROUTES.merger;
      else if (g.type !== 'grading') problem = 'Bänder führen zu einer Grading-Station, einem Merger oder zum Fallrohr';
      else if (src.type === 'grading') problem = 'fertige Karten gehen direkt zum Fallrohr';
      else {
        const T = STATION_TYPES.grading;
        cands = T.ins.map((_, k) => ({ kind: 'in', sid: g.id, port: k })).filter((e) => !belts.inBelts(g.id).some((b) => b.to.port === e.port));
        if (!cands.length) problem = 'beide Eingänge dieser Grading-Station sind belegt';
      }
    } else problem = ROUTES[src.type];
    const key = problem || JSON.stringify(cands) + st.stations.map((s) => `${s.x},${s.z},${s.rot}`).join('|');
    if (key !== planKey) {
      planKey = key;
      m.plan = null;
      if (!problem) {
        let best = null;
        for (const c of cands) for (const f of m.belt.froms) {
          const p = belts.plan(f, c);
          if (!p.problem && (!best || p.len < best.len)) best = p;
          if (!best && p.problem) problem = p.problem;
        }
        if (best) { m.plan = best; problem = null; }
      }
      m.planProblem = problem;
    }
    problem = m.planProblem;
    if (m.plan) {
      const tooPoor = st.money < m.plan.cost;
      belts.ghost.show(m.plan.cells, !tooPoor);
      const where = m.plan.to.kind === 'chute' ? `Fallrohr-Anschluss ${m.plan.to.port + 1}` : ({ table: 'Öffnungstisch', merger: 'Merger' }[o.stationById(m.plan.to.sid).type] || 'Grading-Station');
      const info = `${m.plan.len.toFixed(1).replace('.', ',')} m · ${o.money(m.plan.cost)}`;
      return tooPoor ? `Zu teuer: ${info}` : `Klick: Förderband zu ${where} bauen (${info}) · Q abbrechen`;
    }
    const a = belts.endpoint(m.belt.from);
    const goal = t.sid != null ? o.stationById(t.sid) : t.chute ? (t.port != null ? belts.ports[t.port].at : t.point) : null;
    if (a && goal) belts.ghost.miss(a.edge, new THREE.Vector3(goal.x, 0, goal.z)); else belts.ghost.hide();
    return `Förderband: ${problem} · Q abbrechen`;
  }

  /** Jede Frame: Vorschau bewegen, Text für die Bildschirmmitte zurückgeben. */
  m.update = () => {
    const st = o.getState();
    hideGhosts();
    if (m.belt) return beltUpdate();
    belts.ghost.hide();
    if (!m.held) {
      const t = lookTarget();
      m.lookSid = t.sid; m.lookDecor = t.decor; m.lookBid = t.bid; m.lookShelf = t.shelf;
      const s = m.lookSid != null ? o.stationById(m.lookSid) : null;
      if (s) {
        const free = belts.freeOuts(s.id).length;
        return `Klick: ${STATION_TYPES[s.type].name} versetzen · ${free ? 'F: Förderband legen' : 'alle Ausgänge belegt'} · Entf / X: abbauen (ins Lager)`;
      }
      if (m.lookBid != null) {
        const b = belts.beltById(m.lookBid);
        return `Förderband (${(b.cells.length / 2).toFixed(1).replace('.', ',')} m) · Entf / X: abbauen (+${o.money(b.cost || 0)} zurück)`;
      }
      if (t.port != null) {
        const b = belts.portBelt(t.port);
        return `Fallrohr-Anschluss ${t.port + 1}: ${b ? 'belegt' : 'frei'} · ${belts.freePorts()} von 6 frei`;
      }
      if (m.lookDecor) return `Entf / X: ${o.decorName(m.lookDecor)} entfernen`;
      if (m.lookShelf != null) {
        const i = o.shelfInfo(m.lookShelf);
        if (i.left > 0) return `${i.name}: noch ${i.left.toLocaleString('de-DE')} Packs – nur leere Regale lassen sich verschrotten`;
        const more = i.group > 1 ? ` · Umschalt + Entf: alle ${i.group} leeren Regale dieser Reihe (${o.money(i.cost * i.group)})` : '';
        return `Entf / X: leeres ${i.name} verschrotten (${o.money(i.cost)}) – Platz für Stationen${more}`;
      }
      return 'Schau auf eine Station (versetzen, F: Förderband), auf Deko oder ein leeres Regal zum Entfernen';
    }
    const { x, z } = floorTarget();
    const cand = { type: m.held.type, x, z, rot: m.held.rot };
    let problem = placementProblem(cand, st.stations, m.held.sid, st.removed || [], o.shelfMask());
    // Zwischen den Regalen: Weg zu Regalen mit Packs und zur Treppe muss frei bleiben (nur bei neuer Position prüfen)
    if (!problem && stationRect(cand, 1.0).minZ < SHELF_ZONE_FRONT) {
      const key = `${cand.type},${x},${z},${cand.rot},${m.held.sid}`;
      if (key !== m.reachKey) { m.reachKey = key; m.reachBad = o.blocksShelves(cand); }
      if (m.reachBad) problem = 'versperrt den Weg zu Regalen mit Packs';
    }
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

  m.hasTarget = () => !!m.held || !!m.belt || m.lookSid != null || !!m.lookDecor || m.lookBid != null || m.lookShelf != null;

  /** Entf / X: Station abbauen, Deko entfernen oder leeres Regal verschrotten (Umschalt: ganze leere Reihe). */
  m.remove = (all = false) => {
    if (m.held || m.belt) return;
    if (m.lookShelf != null) { o.scrapShelves(m.lookShelf, all); m.lookShelf = null; m.reachKey = ''; return; }
    if (m.lookBid != null) { o.removeBelt(m.lookBid); m.lookBid = null; }
    else if (m.lookSid != null) { o.removeStation(m.lookSid); m.lookSid = null; }
    else if (m.lookDecor) { o.removeDecor(m.lookDecor); m.lookDecor = null; }
  };

  m.click = () => {
    const st = o.getState();
    if (m.belt) {
      if (!m.plan) { o.toast(`Förderband: ${m.planProblem || 'kein Ziel'}`); o.nope(); return; }
      if (st.money < m.plan.cost) { o.toast(`Zu wenig Geld: Das Band kostet ${o.money(m.plan.cost)}`); o.nope(); return; }
      st.money -= m.plan.cost;
      o.onBeltBuilt(belts.build(m.plan));
      m.belt = null; m.plan = null; planKey = '';
      belts.ghost.hide();
      return;
    }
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
    m.reachKey = '';
    hideGhosts();
  };

  /** Hinweis-Text für die HUD-Leiste. */
  m.hud = () => {
    const st = o.getState();
    if (m.belt) return ['BAU-MODUS · FÖRDERBAND', 'aufs Ziel schauen', 'Klick: bauen', 'Q / Rechtsklick abbrechen', `${belts.freePorts()}/6 Anschlüsse am Rohr frei`].join(' · ');
    const parts = ['BAU-MODUS', 'Klick: aufnehmen / abstellen', 'F Förderband', 'R drehen', 'Entf / X abbauen · leere Regale verschrotten', 'Q / Rechtsklick abbrechen'];
    if (st.storage.table) parts.push(`1: Tisch aus dem Lager (${st.storage.table})`);
    if (st.storage.grading) parts.push(`2: Grading aus dem Lager (${st.storage.grading})`);
    if (st.storage.collector) parts.push(`3: Sammelstation aus dem Lager (${st.storage.collector})`);
    if (st.storage.merger) parts.push(`4: Merger aus dem Lager (${st.storage.merger})`);
    parts.push('B beenden');
    return parts.join(' · ');
  };

  return m;
}
