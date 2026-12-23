// TCG Madness – First-Person-Demo (fünf Etagen, siehe floors.js)
import { TOUCH, CONTROL, stick, initTouch, touchText, controlNote, setControl, noticeTouch } from './touch.js';
import * as THREE from 'three';
import {
  FLOOR_PACKS, COLORS, FURNITURE, cardName, derive, openPack, newStation, load, save, wipe,
  FLOOR, FLOORS, floorLeft, floorDone, storeLeft, freshState, serialize,
  upgradeCost, fmtMoney, fmtInt, stationName, addCards, mergePile, takePile, gradePile, cardPrice,
} from './state.js';
import { chainInfo } from './chain.js';
import { NPC, robotLoad, gradeLoad, batchCycles, bulkCost, bulkMult, luckyStats, UPGRADES, setReached, setEmptyFloors, setFloorProgress, progStep, maxOf, byId, setBoost, setCostMult, isUnlocked, unlockCtx } from './upgrades.js';
import { applyPerks, xpGain, creditShift, pendingGain, startLevels, buyPerk, perkStats, XP_BONUS } from './shift.js';
import * as shiftUi from './shiftui.js';
import { active as activeJokers, applyJokers, COMBOS, combosOf, playBase, openFactor, cashFactor, hasLuck, rollOffer, takeJoker, slotsOf, jokerById } from './jokers.js';
import { MAD, FLOOR_RULES, TUTORIAL, applyMad, applyMotto, mottoById, rollMottos, TURBO_SECS, chargeMad, startMad, extendMad, claimMarks, measure, worth, fillQuests, questEvent, settleQuest, rollQuest, shiftPlay, questText } from './play.js';
import * as playUi from './playui.js';
import { createEvents, BOSS_KINDS } from './events.js';
import { buildWorld, makePackInstances, packMaterialCount, updateStackLod, setShelfCount, setTablePile, setCardPile, createStationMesh, packGeo, packMaterial, shelfPackTiles, refreshPackAtlases } from './world.js';
import { setPackLook, VARIANTS, onPackArt, redrawPacks } from './packs.js';
import { ROOM, STATION_TYPES, PLAYER_START, CHUTE_DROP, BREAK_AREA, ENTRANCE, AUTO_SPOTS, toWorld, stationRect, placementProblem, shelfZoneMask, SHELF_ZONE_FRONT, maskFree, SHELF_PLACES, SHELF_ROWS, DOOR } from './layout.js';
import { NavGrid } from './nav.js';
import { SHADOW_LAYER } from './bake.js';
import { LAST_FLOOR, shelfCap, travelTo, floorLabel, SAVE_KEY, slotHasSave, switchSlot } from './floors.js';
import { makeHand } from './hand.js';
import { makeVacuum, makeMechHand } from './tools.js';
import { createBuildMode } from './build.js';
import { createBelts } from './belts.js';
import { makePerson, makeRobot, animate } from './characters.js';
import { createAmbience } from './ambience.js';
import { toon, part, roundBox } from './toon.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as ui from './ui.js';
import { initUiScale } from './uiscale.js';
import * as hype from './hype.js';
import * as audio from './audio.js';
import * as coll from './collection.js';
import { probeCardImages, onImageMode, SET, CARDS, MSETS } from './cards.js';
import { FLOOR_SETS, setsOfFloor, MLANDS } from './mtgsets.js';
import { isDeckMode, bonusCounts } from './mode.js';
import { GRADES, boosterOf, boosterSets, setHex, gradeOpen, boosterName, applyBooster } from './boosters.js';
import { checkMiles, MILESTONES } from './milestones.js';
import { ACHIEVEMENTS, checkAch, achEvent, achDone, ensureAch } from './achievements.js';
import * as deckUi from './deckui.js';
import { ensureDecks } from './decks.js';
import * as achUi from './achui.js';
import { ensureCollection, albumMult, setProgress, setMult, SET_STEP, setAlbumProgress, addToInventory, releasePocket, releasable, divertForAlbum, albumKey } from './inventory.js';

// ---------- Grundgerüst ----------
const canvas = document.getElementById('game');
// Grafikstufe vor dem Renderer lesen: Kantenglättung lässt sich nur beim Anlegen festlegen.
const GFX_ORDER = ['high', 'mid', 'low', 'min'];
let gfxTier = 'high', gfxAuto = true;
try {
  const v = localStorage.getItem('tcg-gfx'), mode = localStorage.getItem('tcg-gfx-mode');
  if (GFX_ORDER.includes(v)) gfxTier = v;
  // Im Playtester-Fenster (F12) teilt sich das Spiel den Rechner mit dem Playtester: ohne gespeicherte Wahl mit „Mittel“ beginnen
  else if (window.tcgEmbed) gfxTier = 'mid';
  // Handy/Tablet ohne gespeicherte Wahl: mit „Mittel“ beginnen (Akku, Wärme); Auto senkt bei Bedarf weiter
  else if (TOUCH) gfxTier = 'mid';
  // ältere Spielstände kannten nur „high“ (Standard) und „low“ (von Hand gewählt)
  gfxAuto = mode ? mode === 'auto' : v !== 'low';
} catch (e) { /* egal */ }
const renderer = new THREE.WebGLRenderer({ canvas, antialias: gfxTier === 'high' || gfxTier === 'mid', powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
// Filmischer Look: weiche Schatten, Tone-Mapping, Spiegelungen über eine Raum-Umgebung
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfe9f0);
// leichter Dunst, damit die 80 m lange Halle Tiefe bekommt
scene.fog = new THREE.Fog(0xd9dfe3, 32, 88);
const BG_HIGH = scene.background.clone();
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.2;
  pmrem.dispose();
}
const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 95);
scene.add(camera);
// Grundhelligkeit bewusst niedriger als früher: sonst überstrahlt sie alle Schatten
const hemi = new THREE.HemisphereLight(0xfff6e8, 0x6e5a48, 0.24);
scene.add(hemi);
// „Deckenlicht“: kräftige Hauptlichtquelle schräg von vorne oben. Die Neigung ist so gewählt, dass
// Regale, Tische, Helfer und Packs deutlich sichtbare Schatten in die Gänge werfen.
// Der Schattenbereich wandert mit dem Spieler mit.
const sun = new THREE.DirectionalLight(0xfff0d8, 3.0);
const SUN_OFFSET = new THREE.Vector3(5, 12, 10);
sun.castShadow = true;
sun.shadow.camera.layers.enable(SHADOW_LAYER); // Schatten-Stellvertreter (bake.js) sieht nur die Sonne
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.03;
scene.add(sun);
scene.add(sun.target);
// zwei schwache Fülllichter, die mit dem Spieler mitgehen, damit Gesichter und Regale nicht absaufen
const fillA = new THREE.PointLight(0xffe6c4, 3, 12, 1.6); scene.add(fillA);
const fillB = new THREE.PointLight(0xdbeaff, 2.5, 12, 1.6); scene.add(fillB);
// Grafikstufen (Taste G schaltet durch, „Auto“ senkt die Stufe selbst, wenn das Spiel ruckelt):
// „Hoch“ = scharfe, weite Echtzeitschatten + Umgebungsverdeckung (AO),
// „Mittel“ = kleinere Schattenkarte, kein AO, etwas geringere Sichtweite,
// „Schnell“ = keine Echtzeitschatten, einfache Pixeldichte, Sichtweite 46 m (dahinter Dunst),
// „Sparsam“ = wie Schnell, dazu geringere Auflösung, ohne Fülllichter, Sichtweite 32 m.
// Hinter dem Dunst wird nichts gezeichnet (camera.far), dadurch fallen ferne Regalbereiche ganz weg.
// lod = ab dieser Entfernung (m) zeigen Regale eine vereinfachte Pack-Reihe pro Ebene statt einzelner Stapel.
// bump = Relief-Texturen (Fliesenfugen, Holzmaserung). Kosten auf großen Flächen (Boden, Wände, Decke) viel Pixel-Rechenzeit.
// Das gebackene Bodenlicht (Lichtkegel, Kontaktschatten) gibt es in jeder Stufe.
const GFX = {
  high: { name: 'Hoch', desc: 'scharfe Schatten, Umgebungsverdeckung', map: 4096, half: 22, snap: 2, radius: 3, pixel: 2, ao: true, fog: [32, 88], every: 4, fill: true, lod: 16, bump: true },
  mid: { name: 'Mittel', desc: 'weiche Schatten, ohne Umgebungsverdeckung', map: 2048, half: 16, snap: 2, radius: 2, pixel: 1.25, ao: false, fog: [26, 66], every: 10, fill: true, lod: 12, bump: true },
  low: { name: 'Schnell', desc: 'ohne Echtzeitschatten, kürzere Sichtweite', map: 0, half: 13, snap: 3, radius: 1, pixel: 1, ao: false, fog: [18, 46], every: 6, fill: true, lod: 9, bump: false },
  min: { name: 'Sparsam', desc: 'geringere Auflösung, kurze Sichtweite', map: 0, half: 13, snap: 3, radius: 1, pixel: 0.7, ao: false, fog: [12, 32], every: 6, fill: false, lod: 6, bump: false },
};
let gfx = GFX[gfxTier];
let lastSnap = '';
function followLights(p) {
  // in festen Schritten nachziehen, damit die Schatten nicht flimmern
  const sx = Math.round(p.x / gfx.snap) * gfx.snap, sz = Math.round(p.z / gfx.snap) * gfx.snap;
  sun.position.set(sx + SUN_OFFSET.x, SUN_OFFSET.y, sz + SUN_OFFSET.z);
  sun.target.position.set(sx, 0, sz);
  fillA.position.set(p.x - 6, 3.6, p.z + 2);
  fillB.position.set(p.x + 6, 3.6, p.z - 2);
  const key = sx + ',' + sz;
  if (key !== lastSnap) { lastSnap = key; renderer.shadowMap.needsUpdate = true; }
}
let amb = null; // Ambiente (ambience.js), entsteht nach der Welt
function applyGfx() {
  gfx = GFX[gfxTier];
  hiQuality = gfx.ao;
  scene.fog.near = gfx.fog[0]; scene.fog.far = gfx.fog[1];
  camera.far = gfx.fog[1] + 3;
  camera.updateProjectionMatrix();
  // Hinter der Sichtweite sieht man den Hintergrund: in Dunstfarbe, damit kein Rand auffällt
  scene.background = gfxTier === 'high' ? BG_HIGH : scene.fog.color;
  fillA.visible = fillB.visible = gfx.fill;
  const sc = sun.shadow;
  sun.castShadow = gfx.map > 0; // „Schnell“: keine Echtzeitschatten (nur gebackene Boden- und Figurenschatten)
  if (gfx.map && sc.mapSize.x !== gfx.map) { sc.mapSize.set(gfx.map, gfx.map); sc.map?.dispose(); sc.map = null; }
  if (!gfx.map && sc.map) { sc.map.dispose(); sc.map = null; } // Speicher freigeben
  sc.camera.left = -gfx.half; sc.camera.right = gfx.half;
  sc.camera.top = gfx.half; sc.camera.bottom = -gfx.half;
  sc.camera.near = 2; sc.camera.far = 40;
  sc.camera.updateProjectionMatrix();
  sc.radius = gfx.radius;
  lastSnap = '';
  const dpr = window.devicePixelRatio || 1;
  renderer.setPixelRatio(gfx.pixel >= 1 ? Math.min(dpr, gfx.pixel) : Math.min(dpr, 1) * gfx.pixel);
  renderer.shadowMap.needsUpdate = true;
  setBumps(gfx.bump);
  if (amb) amb.setTier(gfxTier);
}
let bumpsOn = true, worldBuilt = false;
/** Relief-Texturen aller Materialien an- oder abschalten (Original merkt sich das Material selbst). */
function setBumps(on) {
  if (on === bumpsOn || !worldBuilt) return;
  bumpsOn = on;
  const done = new Set();
  scene.traverse((o) => {
    if (!o.material) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (done.has(m)) continue;
      done.add(m);
      if (!on && m.bumpMap) { m.userData.bumpMap = m.bumpMap; m.bumpMap = null; m.needsUpdate = true; }
      else if (on && m.userData.bumpMap) { m.bumpMap = m.userData.bumpMap; m.userData.bumpMap = null; m.needsUpdate = true; }
    }
  });
}

// Nachbearbeitung: Umgebungsverdeckung (dunkle Ecken, Kontaktschatten) für einen realistischeren Look.
// Nur in der Stufe „Hoch“. Wird erst angelegt, wenn sie gebraucht wird: Die Render-Ziele (Kantenglättung,
// Normalen, AO) kosten sonst auch in den schnellen Stufen Speicher und Zeit beim Start.
let composer = null;
function ensureComposer() {
  if (composer) return composer;
  composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const gtao = new GTAOPass(scene, camera, 1, 1);
  gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1, scale: 1.2, samples: 12 });
  gtao.blendIntensity = 0.9;
  // Schilder (Sprites) und Glas sollen keine AO-Flecken bekommen: beim Normalen-Rendern ausblenden
  const orig = gtao._overrideVisibility.bind(gtao);
  gtao._overrideVisibility = function () {
    orig();
    this.scene.traverse((o) => {
      if ((o.isSprite || o.userData.noAO) && o.visible) { o.visible = false; this._visibilityCache.push(o); }
    });
  };
  composer.addPass(gtao);
  composer.addPass(new OutputPass());
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(window.innerWidth, window.innerHeight);
  return composer;
}
let hiQuality = gfx.ao;
applyGfx();

let lastSize = '';
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  const key = w + 'x' + h + '@' + renderer.getPixelRatio();
  if (key === lastSize) return; // gleiche Größe: Render-Ziele nicht neu anlegen
  lastSize = key;
  renderer.setSize(w, h, false);
  if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();
initUiScale();

const world = buildWorld(scene);
worldBuilt = true;
setBumps(gfx.bump);

// ---------- Spielzustand ----------
let st = ensureCollection(load() || freshState());
let S;
// Erfahrung und Dauerhafte Upgrades (Schichtende) wirken auf alle Spielwerte, auch in der Menü-Vorschau
// Danach die Regel dieser Etage und die Joker der laufenden Schicht (play.js, jokers.js)
setBoost((s) => {
  playBase(applyPerks(s, st.perm));
  if (FLOOR_RULES[FLOOR]) FLOOR_RULES[FLOOR].apply(s);
  applyMotto(s, st.play);
  return applyJokers(s, st.play.jokers, slotsOf(st.reached, perkStats(st.perm).jokerSlots) + s.slotBonus);
});
applyPackLook(); // Booster-Sorte dieser Etage auf die Packungen
/** Erwarteter Kartenwert eines Packs auf dieser Etage (für den Saugroboter auf den unteren Etagen). */
let packValue = 0;
/** Komplett leere Etagen (für die Taschenlampe). */
const emptyFloors = () => { let n = 0; for (let f = 0; f <= st.reached; f++) if (floorLeft(st, f) === 0) n++; return n; };
/** Lastenaufzug: gelten die Grenzen der nächsten Etage schon? Dann zählt sie für die Obergrenzen als erreicht. */
const capReach = () => (st.reached < LAST_FLOOR && floorDone(st, st.reached) >= S.capLead ? st.reached + 1 : st.reached);
let emptyNow = -1, leadNow = false, progNow = -1, progShown = -1;
const recompute = () => {
  emptyNow = emptyFloors();
  setEmptyFloors(emptyNow);
  S = derive(st.levels);
  setCostMult(S.costMult);
  leadNow = capReach() > st.reached;
  setReached(leadNow ? st.reached + 1 : st.reached, st.reached);
  setFloorProgress(floorDone(st, st.reached)); progNow = progStep();
  S.floorValue = FLOORS[FLOOR].value;
  applyTool();
  applyBooster(S, boosterOf(st, FLOOR)); // gewählte Booster-Sorte dieser Etage: Farbe, Qualität, Öffnungsdauer
  S.valueMult *= albumMult(st); // Album-Bonus wirkt auf den Schacht-Erlös
  applyMad(S, st.play);
  let v = 0;
  for (let i = 0; i < 200; i++) for (const c of openPack(S)) v += c.v;
  packValue = v / 200;
};
// ---------- Werkzeuge (Hotbar, Mausrad / 1-3) ----------
// Staubsauger und mechanische Hand sind Werkzeuge: Sie wirken nur, solange sie ausgewählt sind.
const TOOLS = [
  { id: 'hand', name: 'Hand', icon: '✋', owned: () => true },
  { id: 'sauger', name: 'Staubsauger', icon: '🌀', owned: (d) => d.ownVacuum },
  { id: 'mech', name: 'Mech. Hand', icon: '🦾', owned: (d) => d.ownMech },
];
let knownTools = null; // welche Werkzeuge beim letzten Durchlauf schon da waren (für „Neues Werkzeug“-Hinweis)
let toolSwap = 0; // Wechsel-Animation der Hand
/** Werte aus derive() je nach ausgewähltem Werkzeug setzen. */
function applyTool() {
  if (S.ownVacuum == null) {
    S.ownVacuum = S.vacuum; S.ownMech = S.mech; S.ownAuto = S.autoOpen;
  }
  if (!st.tool || !TOOLS.some((t) => t.id === st.tool && t.owned(S))) st.tool = 'hand';
  S.tool = st.tool;
  S.vacuum = st.tool === 'sauger';
  S.mech = st.tool === 'mech';
  S.autoOpen = S.mech && S.ownAuto;
  S.carry = S.vacuum ? S.vacuumCap : S.handCap;
  S.reach = S.vacuum ? S.vacuumReach : 3.4;
  const owned = TOOLS.filter((t) => t.owned(S)).map((t) => t.id);
  if (knownTools) {
    for (const id of owned) if (!knownTools.includes(id)) {
      const t = TOOLS.find((x) => x.id === id);
      setTimeout(() => ui.toast(`Neues Werkzeug: ${t.icon} ${t.name} – mit dem Mausrad oder Taste ${TOOLS.indexOf(t) + 1} auswählen`, 'good'), 0);
    }
  }
  knownTools = owned;
  renderHotbar();
}
function renderHotbar() {
  const el = document.getElementById('hotbar');
  if (!el) return;
  el.innerHTML = TOOLS.map((t, i) => {
    const own = t.owned(S);
    const cls = ['slot', own ? '' : 'locked', st.tool === t.id ? 'sel' : ''].join(' ');
    return `<div class="${cls}"><b>${i + 1}</b><span class="ico">${own ? t.icon : '🔒'}</span><span class="nm">${own ? t.name : '???'}</span></div>`;
  }).join('');
}
function selectTool(id) {
  const t = TOOLS.find((x) => x.id === id);
  if (!t || !t.owned(S) || st.tool === id) { if (t && !t.owned(S)) ui.sfx.nope(); return; }
  st.tool = id;
  toolSwap = 1;
  vacuumAcc = 0;
  applyTool();
  ui.sfx.grab();
}
function cycleTool(dir) {
  const owned = TOOLS.filter((t) => t.owned(S));
  if (owned.length < 2) return;
  const i = owned.findIndex((t) => t.id === st.tool);
  selectTool(owned[(i + dir + owned.length) % owned.length].id);
}

recompute();
// Fortschritt der aktuellen Etage (Packs übrig), nur bei Bedarf neu gezählt
let leftHere = floorLeft(st, FLOOR);
const neededHere = () => Math.ceil(FLOOR_PACKS * S.unlockShare);
const sharePct = () => `${Math.round(S.unlockShare * 100)} %`;
const nextName = () => floorLabel(Math.min(LAST_FLOOR, st.reached + 1));

// ---------- Stationen (frei platzierbar) ----------
const nav = new NavGrid();
// Leben im Laden (ambience.js): Staub, Sonnenstrahlen, Straße, Banner, Ladenkatze, Verpackungsreste
amb = createAmbience({ scene, world, nav });
amb.setTier(gfxTier);
world.hits.push(amb.catHit);
const views = new Map(); // Stations-ID -> Modell
let belts = null; // Förderbänder (belts.js), wird weiter unten angelegt
let colliders = [];
let hitList = [];

const stationById = (id) => st.stations.find((s) => s.id === id);
const tables = () => st.stations.filter((s) => s.type === 'table');
const gradings = () => st.stations.filter((s) => s.type === 'grading');

function placeView(s) {
  const v = views.get(s.id);
  v.group.position.set(s.x, 0, s.z);
  v.group.rotation.y = (s.rot * Math.PI) / 2;
  v.group.updateMatrixWorld(true);
}

function addView(s) {
  const v = createStationMesh(s.type);
  for (const h of v.hits) h.userData.sid = s.id;
  scene.add(v.group);
  views.set(s.id, v);
  placeView(s);
}

function rebuildViews() {
  for (const v of views.values()) scene.remove(v.group);
  views.clear();
  for (const s of st.stations) addView(s);
  layoutChanged();
}

// ---------- Verschrottete Regale ----------
// Leere Regale kann man im Bau-Modus gegen eine kleine Gebühr verschrotten (Entf / X).
// Ihre Fläche wird frei für Stationen und Förderbänder. Gespeichert je Etage in st.scrapped;
// das Schichtende setzt sie zurück (alle Regale wieder voll).
let scrapSet = new Set();
let shelfMask = shelfZoneMask(scrapSet);
/** feste Hindernisse ohne entfernte Deko und ohne verschrottete Regale */
function staticColliders() {
  const gone = new Set(st.removed || []);
  return world.colliders.filter((c) => !gone.has(c.decor) && !(c.shelf != null && scrapSet.has(c.shelf)));
}
/** Verschrottete Regale aus dem Spielstand übernehmen (Start, neues Spiel, nach dem Verschrotten). */
function syncScrapped() {
  const list = (st.scrapped && st.scrapped[FLOOR]) || [];
  scrapSet = new Set(list.filter((i) => i >= 0 && i < SHELF_PLACES.length));
  shelfMask = shelfZoneMask(scrapSet);
  world.showScrapped(scrapSet);
}
/** Gebühr fürs Verschrotten eines leeren Regals: wenig, wächst mit dem Wert der Etage. */
const scrapCost = () => 250 * FLOORS[FLOOR].value;
const shelfName = (i) => {
  const [x, z] = SHELF_PLACES[i];
  let row = SHELF_ROWS[0];
  for (const r of SHELF_ROWS) if (Math.abs(r.z - z) < Math.abs(row.z - z)) row = r;
  return `Regal ${row.name}${x < 0 ? 'L' : 'R'}`;
};
/** Leere Regale derselben Reihe und Seite, die mit Umschalt mitverschrottet werden (zusammenhängend). */
function scrapGroup(i) {
  const [x0, z0] = SHELF_PLACES[i];
  const same = (k) => SHELF_PLACES[k][1] === z0 && Math.sign(SHELF_PLACES[k][0]) === Math.sign(x0);
  const ok = (k) => same(k) && !scrapSet.has(k) && st.shelves[k] === 0;
  const out = [i];
  for (let k = i - 1; k >= 0 && ok(k); k--) out.push(k);
  for (let k = i + 1; k < SHELF_PLACES.length && ok(k); k++) out.push(k);
  return out;
}
function scrapShelves(i, all) {
  if (scrapSet.has(i)) return;
  if (st.shelves[i] > 0) { ui.toast(`${shelfName(i)} ist noch nicht leer (${fmtInt(st.shelves[i])} Packs) – nur leere Regale lassen sich verschrotten`); ui.sfx.nope(); return; }
  let list = all ? scrapGroup(i) : [i];
  const cost = scrapCost();
  const afford = Math.floor(st.money / cost);
  if (afford < 1) { ui.toast(`Zu wenig Geld: Verschrotten kostet ${fmtMoney(cost)} pro Regal`); ui.sfx.nope(); return; }
  if (list.length > afford) list = list.slice(0, afford);
  st.money -= cost * list.length;
  const arr = (st.scrapped[FLOOR] = st.scrapped[FLOOR] || []);
  for (const k of list) arr.push(k);
  syncScrapped();
  for (const k of list) {
    const f = world.shelves[k].front;
    burst(new THREE.Vector3(f.x, 1, f.z), 10, 0x9aa3ad, 2);
  }
  layoutChanged();
  ui.sfx.drop();
  ui.toast(list.length > 1 ? `${fmtInt(list.length)} leere Regale verschrottet (−${fmtMoney(cost * list.length)}) – Platz frei für Stationen und Bänder` : `${shelfName(i)} verschrottet (−${fmtMoney(cost)}) – Platz frei für Stationen und Bänder`);
  doSave();
}
/** Packs dürfen nie in verschrotteten Regalen landen (z. B. beim Zurücklegen): in andere Regale umräumen. */
function rehomeScrapped() {
  for (const i of scrapSet) {
    let n = st.shelves[i];
    if (!n) continue;
    st.shelves[i] = 0;
    for (let k = st.shelves.length - 1; k >= 0 && n > 0; k--) {
      if (scrapSet.has(k)) continue;
      const room = Math.max(0, shelfCap(FLOOR, k) - st.shelves[k]);
      const m = Math.min(room, n); st.shelves[k] += m; n -= m;
    }
    if (n > 0) { const k = st.shelves.findIndex((_, j) => !scrapSet.has(j)); if (k >= 0) st.shelves[k] += n; }
  }
}
/**
 * Stationen gelten auf allen Etagen. Passt eine hier nicht hin (steht z. B. zwischen Regalen, die auf dieser Etage noch
 * nicht verschrottet sind, oder in einer Wand der kleineren Halle), rückt sie beim Betreten der Etage nach vorne auf einen
 * freien Platz; Förderbänder werden neu verlegt. Ihr alter Platz merkt sie sich (s.home) und kehrt dorthin zurück, sobald er
 * wieder passt. Erst wenn vorne gar nichts mehr frei ist, kommt sie ins Lager. (Marius 19.12.: Automatisierung muss mitkommen.)
 */
function evictFromShelfZone() {
  const removed = st.removed || [];
  const fits = (s, c) => !placementProblem({ ...s, ...c }, st.stations, s.id, removed, shelfMask);
  let back = 0;
  for (const s of st.stations) {
    if (!s.home || !fits(s, s.home)) continue;
    Object.assign(s, s.home); delete s.home; placeView(s); back++;
  }
  const bad = st.stations.filter((s) => placementProblem(s, st.stations, s.id, removed, shelfMask));
  if (!bad.length) { if (back) layoutChanged(); return; }
  const moved = [], stored = [];
  for (const s of bad) {
    const spot = frontSpot(s);
    if (!spot) { stored.push(s); continue; }
    if (!s.home) s.home = { x: s.x, z: s.z, rot: s.rot };
    Object.assign(s, spot); placeView(s); moved.push(s);
  }
  layoutChanged();
  quiet = true;
  for (const s of stored) { delete s.home; removeStation(s); }
  quiet = false;
  const n = (k, one, many) => (k === 1 ? one : `${k} ${many}`);
  if (moved.length) setTimeout(() => ui.toast(`${n(moved.length, '1 Station', 'Stationen')} hatte${moved.length === 1 ? '' : 'n'} hier keinen Platz und ${moved.length === 1 ? 'steht' : 'stehen'} jetzt vorne – Förderbänder sind neu verlegt`, 'good', 5000), 1500);
  if (stored.length) setTimeout(() => ui.toast(`${n(stored.length, '1 Station', 'Stationen')} ${stored.length === 1 ? 'liegt' : 'liegen'} im Lager: vorne ist kein Platz mehr frei (Bau-Modus: 1/2/3)`), 3500);
}
/** Freier Platz vorne in der Halle für eine Station, möglichst nah an der Regalzone über ihrer alten Stelle. */
function frontSpot(s) {
  const removed = st.removed || [];
  const want = { x: Math.max(ROOM.minX + 3, Math.min(ROOM.maxX - 3, s.x)), z: SHELF_ZONE_FRONT + 3 };
  const cands = [];
  for (let z = SHELF_ZONE_FRONT + 1.5; z < ROOM.maxZ - 1; z += 1.5)
    for (let x = ROOM.minX + 2; x < ROOM.maxX - 2; x += 1.5)
      for (const rot of [s.rot, (s.rot + 1) % 4]) cands.push({ x, z, rot, d: Math.abs(x - want.x) + Math.abs(z - want.z) * 1.5 + (rot === s.rot ? 0 : 2) });
  cands.sort((p, q) => p.d - q.d);
  let tries = 0;
  for (const c of cands) {
    const spot = { x: c.x, z: c.z, rot: c.rot };
    const cand = { ...s, ...spot };
    if (placementProblem(cand, st.stations, s.id, removed, shelfMask)) continue;
    if (++tries > 40) break;
    if (!blocksShelves(cand)) return spot;
  }
  return null;
}
/** Blockiert eine Station an dieser Stelle den Weg zu Regalen mit Packs oder zur Treppe? */
function blocksShelves(cand) {
  const targets = [{ x: DOOR.x, z: DOOR.z + 1.2 }];
  world.shelves.forEach((sh, i) => { if (!scrapSet.has(i) && st.shelves[i] > 0) targets.push(sh.front); });
  return !nav.reachable(stationRect(cand, 0.05), PLAYER_START, targets);
}

/** Nach jeder Änderung am Grundriss: Kollision, Wegfindung, Hitboxen und laufende Wege neu. */
function layoutChanged() {
  const rects = st.stations.map((s) => stationRect(s, 0.05));
  const gone = new Set(st.removed || []);
  colliders = [...staticColliders(), ...rects];
  nav.rebuild(colliders);
  hitList = world.hits.filter((h) => !(gone.has('terminal') && h === world.decor.terminal.useHit) && !(h.userData.kind === 'shelf' && scrapSet.has(h.userData.idx)));
  for (const v of views.values()) hitList.push(...v.hits);
  for (const a of agents) {
    hitList.push(a.hit);
    if (a.goalFn) goTo(a, a.goalFn);
  }
  if (belts) belts.rebuild();
}

function stationPoint(s, local, dy = 0) {
  const p = toWorld(s, local[0], local[1]);
  return new THREE.Vector3(p.x, dy, p.z);
}

// ---------- Spieler ----------
const player = { pos: new THREE.Vector3(PLAYER_START.x, 0, PLAYER_START.z), yaw: 0, pitch: -0.08, bob: 0, radius: 0.3,
  vel: new THREE.Vector2(), phase: 0, stepNo: 0, roll: 0, fov: 72, swayX: 0, swayY: 0, lookX: 0, lookY: 0,
  jumpY: 0, jumpV: 0, land: 0 }; // Springen (Leertaste / Tippen ins Leere): Höhe, Steiggeschwindigkeit, Lande-Federn
// Entspanntes Hopsen: ~1 m hoch, etwa 0,7 s in der Luft
const JUMP_V = 5.9, GRAVITY = 17.5;
function jump() {
  if (!started || menuOpen || player.jumpY > 0 || player.jumpV > 0) return false;
  player.jumpV = JUMP_V;
  ui.sfx.step(player.stepNo++, false);
  return true;
}
// Kamera-Wackeln und Zoom-Stoß bei großen Treffern
const shake = { t: 0, dur: 1, amp: 0, punch: 0 };
function kick(amp, dur, punch = 0) {
  if (amp >= shake.amp * (shake.t / shake.dur)) { shake.amp = amp; shake.dur = dur; shake.t = dur; }
  shake.punch = Math.max(shake.punch, punch);
}
const keys = new Set();
let locked = false;
let dragMode = false;
let mouseDown = false;
let menuOpen = false;
let started = false;

// Hand-Ansicht (Viewmodel) an der Kamera
const view = new THREE.Group();
view.position.set(0.26, -0.24, -0.42);
view.scale.setScalar(1.0);
camera.add(view);
// Rechte Hand (Handfläche nach oben), Aufbau in hand.js
const hand = makeHand(); view.add(hand);
hand.rotation.set(0.25, 0.25, 0.08);
hand.position.set(0, -0.02, 0.02);
let ripLift = 0;
let handBack = 1; // 0 = Handfläche oben, 1 = Handrücken oben (leere Hand)
const heldPacks = new THREE.Group(); heldPacks.position.set(0, 0.0, -0.01); heldPacks.rotation.set(0.25, 0.25, 0.08); view.add(heldPacks);
for (let i = 0; i < 8; i++) {
  const p = new THREE.Mesh(packGeo, packMaterial(i));
  p.scale.setScalar(0.9);
  p.rotation.set(-Math.PI / 2, 0, (Math.random() - 0.5) * 0.4);
  p.position.set((Math.random() - 0.5) * 0.015, 0.012 + i * 0.03, -0.01);
  p.visible = false;
  heldPacks.add(p);
}
const heldCards = part(new THREE.BoxGeometry(0.08, 1, 0.11), toon(0xfbf7ee, { roughness: 0.6 }), [0, 0.04, -0.01], 0, view);
heldCards.rotation.set(0.25, 0.25, 0.08);
heldCards.visible = false;
// Werkzeuge (per Mausrad gewählt): Staubsauger in der Hand, mechanische Hand darüber
const vacuumModel = makeVacuum(); vacuumModel.scale.setScalar(0.5); vacuumModel.position.set(-0.02, -0.05, 0.02); vacuumModel.rotation.set(0.1, 0.12, 0.05); view.add(vacuumModel);
const mechModel = makeMechHand(); mechModel.scale.setScalar(0.8); mechModel.position.set(-0.1, 0.0, -0.02); mechModel.rotation.set(0.35, 0.35, 0.1); view.add(mechModel);
vacuumModel.visible = false; mechModel.visible = false;
let sucking = 0; // > 0, solange der Sauger zieht
view.traverse((o) => { o.renderOrder = 10; o.castShadow = false; o.userData.noAO = true; });
// Lichtblitz aus dem Pack in der Hand (Farbe je Treffer-Stufe)
const handLight = new THREE.PointLight(0xffffff, 0, 4, 1.5);
handLight.position.set(0.1, 0.1, -0.25);
camera.add(handLight);
let handLightE = 0;

function updateViewmodel(dt, moving) {
  // Hand schwingt im Schrittrhythmus (Phase aus movePlayer) und atmet leicht im Stand
  player.bob += dt * 2;
  const amt = Math.min(1.3, player.vel.length() / 4.5);
  const idle = Math.sin(player.bob) * 0.004 * (1 - Math.min(1, amt));
  // Hand hängt der Mausbewegung etwas hinterher
  player.swayX += (player.lookX * 0.012 - player.swayX) * Math.min(1, dt * 8);
  player.swayY += (player.lookY * 0.012 - player.swayY) * Math.min(1, dt * 8);
  player.lookX *= Math.max(0, 1 - dt * 14); player.lookY *= Math.max(0, 1 - dt * 14);
  view.position.y = -0.24 - Math.abs(Math.sin(player.phase)) * 0.016 * amt + 0.008 * amt + idle + Math.max(-0.03, Math.min(0.03, player.swayY));
  view.position.x = 0.26 + Math.sin(player.phase) * 0.012 * amt + Math.max(-0.04, Math.min(0.04, player.swayX));
  view.rotation.z = -Math.sin(player.phase) * 0.03 * amt + Math.max(-0.1, Math.min(0.1, player.swayX * 2));
  view.rotation.x = Math.max(-0.08, Math.min(0.08, player.swayY * 2));
  // Werkzeugwechsel: Hand kurz nach unten aus dem Bild und mit dem neuen Werkzeug wieder hoch
  toolSwap = Math.max(0, toolSwap - dt * 4);
  view.position.y -= Math.sin(toolSwap * Math.PI) * 0.12;
  vacuumModel.visible = S.vacuum;
  mechModel.visible = S.mech;
  sucking = Math.max(0, sucking - dt);
  if (S.vacuum) {
    const sv = sucking > 0 ? 1 : 0;
    vacuumModel.position.x = -0.02 + (Math.random() - 0.5) * 0.004 * sv;
    vacuumModel.position.y = -0.05 + (Math.random() - 0.5) * 0.004 * sv;
    const vf = Math.min(1, st.hands.kind === 'packs' ? st.hands.n / Math.max(1, S.carry) : 0);
    vacuumModel.userData.fill.scale.y = Math.max(0.02, vf);
    vacuumModel.userData.fill.visible = vf > 0;
  }
  if (S.mech) {
    const busy = st.inProgress.some((e) => e.mech);
    const close = busy ? 0.6 + Math.sin(performance.now() / 40) * 0.15 : 0;
    for (const c of mechModel.userData.claws) c.rotation.x += (close - c.rotation.x) * Math.min(1, dt * 14);
    mechModel.userData.head.position.y = 0.12 - (busy ? 0.03 : 0);
  }
  handLightE = Math.max(0, handLightE - dt * 2.2);
  handLight.intensity = handLightE * handLightE * 18;
  const h = st.hands;
  const packs = h.kind === 'packs' ? Math.min(8, Math.ceil(h.n / Math.max(1, S.carry / 8))) : 0;
  heldPacks.children.forEach((p, i) => {
    p.visible = i < packs;
    if (p.visible) p.material = heldMaterial(h, i, packs);
  });
  // Leere Hand: Handrücken nach oben drehen (wirkt natürlicher), mit Packs/Karten Handfläche nach oben
  const empty = !h.kind && !st.inProgress.length;
  handBack += ((empty ? 1 : 0) - handBack) * Math.min(1, dt * 9);
  hand.userData.setBack(Math.min(1, Math.max(0, handBack)));
  // Packs wackeln, während sie in der Hand aufgerissen werden
  // Packs werden beim Aufreißen angehoben und zittern immer stärker, je näher das Aufreißen ist
  const rip = st.inProgress.length ? Math.max(0, Math.min(1, 1 - st.inProgress[0].t / Math.max(0.05, S.openTime))) : 0;
  ripLift += ((st.inProgress.length ? 1 : 0) - ripLift) * Math.min(1, dt * 12);
  const now = performance.now();
  const jit = st.inProgress.length ? 0.04 + rip * rip * 0.18 : 0;
  heldPacks.rotation.z = 0.08 + Math.sin(now / 26) * jit;
  heldPacks.rotation.x = 0.25 - ripLift * 0.35 + Math.sin(now / 37) * jit * 0.5;
  heldPacks.position.set(-ripLift * 0.03, ripLift * 0.05, ripLift * 0.04);
  if (st.inProgress.length && S.openTime > 0.25 && Math.random() < dt * (6 + rip * 18)) ui.sfx.crinkle();
  if (h.kind === 'graded') {
    heldCards.visible = true;
    heldCards.material = toon(0xd8f5d0, { roughness: 0.6 });
    heldCards.scale.y = Math.min(0.07, 0.008 + h.n * 0.0004);
    heldCards.position.y = 0.02 + heldCards.scale.y / 2;
  } else heldCards.visible = false;
}

// ---------- Steuerung ----------
// Mauszeiger-Sperre: Der Browser lehnt requestPointerLock() oft kurzzeitig ab, z. B. direkt nach
// dem Schließen eines Menüs per Taste (Esc ist keine „Nutzergeste“) oder ~1 s nachdem die Sperre
// mit Esc verlassen wurde. Früher schaltete schon EINE Ablehnung dauerhaft in den Zieh-Modus
// (linke Maustaste halten zum Umsehen). Jetzt zeigen wir bei einer Ablehnung nur „Klicken zum
// Weiterspielen“; erst wenn die Sperre auch bei mehreren echten Klicks scheitert, ist sie wirklich
// nicht verfügbar und der Zieh-Modus springt ein. Auch im Zieh-Modus wird bei jedem Klick weiter
// versucht, die Sperre zu bekommen.
let lockClickFails = 0;
let lockWantedAt = -1e9;
let lockFail = null; // Rückruf der laufenden Anfrage (für Browser, die nur 'pointerlockerror' melden)
let lockReason = ''; // letzte Begründung des Browsers, wird im Hinweis angezeigt
let lockExitAt = -1e9; // Chrome lehnt ~1 s nach Verlassen der Sperre (Esc) jede neue Anfrage ab
document.addEventListener('pointerlockerror', () => { const f = lockFail; lockFail = null; if (f) f(); });
let lockBlocked = false; // Seite verbietet den Mausfang grundsätzlich (z. B. abgeschottete Vorschau ohne allow-pointer-lock)
function requestLock(fromClick = false, retries = 0) {
  if (TOUCH) return; // Handy: kein Mausfang, Umsehen per Wischen
  if (!canvas.requestPointerLock || lockBlocked) { enableDrag(); return; }
  if (document.pointerLockElement === canvas) return;
  lockWantedAt = performance.now();
  let done = false;
  const fail = (err) => {
    if (done) return;
    done = true; lockFail = null;
    if (err) lockReason = String(err.name && err.message ? err.name + ': ' + err.message : err);
    // Abgeschottete Vorschau (iframe ohne allow-pointer-lock): klappt nie, also gleich freies Umsehen ohne Taste
    if (/sandbox/i.test(lockReason)) { lockBlocked = true; enableDrag(); return; }
    if (locked || menuOpen) return;
    // Abgelehnt, weil die Sperre gerade erst verlassen wurde: kurz warten und selbst nochmal versuchen
    if (performance.now() - lockExitAt < 1300 && retries < 3) {
      setTimeout(() => { if (!locked && !menuOpen && started) requestLock(false, retries + 1); }, 1300 - (performance.now() - lockExitAt));
      if (started) showPause(true);
      return;
    }
    if (fromClick && ++lockClickFails >= 3) { enableDrag(); return; }
    // Kurz nach dem Schließen eines Menüs lehnt der Browser oft ab: noch ein paar Mal nachfassen,
    // solange der Tastendruck/Klick als Nutzergeste gilt, sonst „Klicken zum Weiterspielen“.
    if (!fromClick && retries < 8) { setTimeout(() => { if (!locked && !menuOpen && started) requestLock(false, retries + 1); }, 200); return; }
    if (!dragMode && started) showPause(true);
  };
  lockFail = fail;
  try {
    const r = canvas.requestPointerLock();
    if (r && r.catch) r.catch(fail);
  } catch (e) { fail(e); }
}
// Ersatz ohne Mausfang („freies Umsehen“): Die Maus dreht die Sicht schon beim Bewegen, ohne Taste.
// Der Zeiger ist über dem Spiel ausgeblendet; stößt er an den linken oder rechten Rand, dreht sich die Sicht weiter.
function enableDrag() {
  if (dragMode) return;
  dragMode = true;
  showPause(false);
  if (lockBlocked) ui.toast('Diese Vorschau erlaubt keinen Mausfang. Umsehen: Maus einfach bewegen, am Rand dreht sich die Sicht weiter. Am besten die Datei direkt im Browser öffnen.', '', 8000);
  else ui.toast('Der Browser verweigert den Mausfang' + (lockReason ? ` (${lockReason})` : '') + '. Umsehen: Maus einfach bewegen, am Rand dreht sich die Sicht weiter. Klick ins Bild versucht es erneut.', '', 8000);
  console.warn('TCG Madness: Mauszeiger-Sperre nicht verfügbar', lockReason);
  document.body.classList.add('drag');
}
function disableDrag() {
  if (!dragMode) return;
  dragMode = false;
  document.body.classList.remove('drag');
}
document.addEventListener('pointerlockchange', () => {
  const was = locked;
  locked = document.pointerLockElement === canvas;
  if (was && !locked) lockExitAt = performance.now();
  if (locked) { lockFail = null; lockClickFails = 0; lockWantedAt = -1e9; disableDrag(); showPause(false); mouseDown = false; return; }
  if (!started || menuOpen || dragMode) return;
  // Sperre ging verloren, während wir sie gerade wieder angefordert haben (Menü wurde schnell
  // geschlossen, Freigabe kam erst danach an): erneut anfordern statt Pause zu zeigen.
  if (performance.now() - lockWantedAt < 1500) requestLock();
  else showPause(true);
});

function showPause(on) {
  if (TOUCH) on = false;
  document.getElementById('pause').classList.toggle('show', on);
}

document.getElementById('start-btn').onclick = () => startGame();
// Steuerung (src/touch.js): Automatisch erkennt PC oder Handy/Tablet; drei Knöpfe wählen von Hand, sofort und ohne Neuladen
const ctlBox = document.querySelector('#start .ctl');
function showControl() {
  if (!ctlBox || !ctlBox.isConnected) return;
  for (const b of ctlBox.querySelectorAll('[data-ctl]')) b.classList.toggle('on', b.dataset.ctl === CONTROL);
  const note = ctlBox.querySelector('.ctl-note');
  if (note) note.textContent = controlNote();
}
if (ctlBox) {
  if (window.tcgEmbed) ctlBox.remove();
  else {
    for (const b of ctlBox.querySelectorAll('[data-ctl]')) b.onclick = (e) => { e.stopPropagation(); setControl(b.dataset.ctl); };
    showControl();
  }
}
// Automatisch hat einen PC erkannt, aber der Startbildschirm wird mit Finger oder Stift bedient: das ist ein Tablet.
// Sofort auf Touch umstellen (noch vor dem Klick auf „Schicht beginnen“, pointerdown kommt vor click).
window.addEventListener('pointerdown', (e) => {
  if (!started && CONTROL === 'auto' && !TOUCH && (e.pointerType === 'touch' || e.pointerType === 'pen')) noticeTouch();
}, true);
// Touchscreen-Laptop mit Maus-Steuerung mitten im Spiel: einmal Bescheid geben, dass es auch Touch-Steuerung gibt
window.addEventListener('touchstart', () => {
  if (started && !TOUCH && CONTROL === 'auto') ui.toast('Touchscreen erkannt: Im Startbildschirm (Seite neu laden) kannst du die Steuerung auf Touch umstellen.', '', 6000);
}, { once: true, passive: true });
document.getElementById('pause').onclick = () => { showPause(false); requestLock(true); };
// Zwei Spielstände (normal / Deckbau, mode.js): auf dem Startbildschirm wechseln (nicht im eingebetteten F12-Fenster)
if (window.tcgEmbed) document.getElementById('start-mode').remove();
for (const b of document.querySelectorAll('#start-mode [data-mode]')) {
  b.onclick = (e) => {
    e.stopPropagation();
    if ((b.dataset.mode === 'deck') === isDeckMode()) return;
    saveNow();
    resetting = true;
    switchSlot(b.dataset.mode);
  };
}
/** Startbildschirm: welcher Spielstand läuft, und ob es im anderen schon ein Spiel gibt. */
function showSlots() {
  if (window.tcgEmbed) return;
  for (const x of document.querySelectorAll('#start-mode [data-mode]')) {
    const mine = (x.dataset.mode === 'deck') === isDeckMode();
    x.classList.toggle('on', mine);
    const st2 = x.querySelector('em');
    st2.textContent = mine ? (st.seenIntro ? '▶ läuft gerade' : '▶ neues Spiel') : slotHasSave(x.dataset.mode) ? 'Klick: zu diesem Spielstand' : 'Klick: neues Spiel starten';
  }
}

let everStarted = false;
function startLabel() {
  if (st.seenIntro) document.getElementById('start-btn').textContent = FLOOR === 4 ? 'Weiter auf dem Dachboden' : FLOOR > 0 ? `Weiter im ${FLOORS[FLOOR].name}` : 'Weiter öffnen';
}
/**
 * Zurück zum Hauptmenü (Startbildschirm mit Spielstand-Auswahl Normal/Deckbau): PC Taste H, Handy ☰ → Hauptmenü.
 * Speichert, schließt offene Menüs und gibt die Maus frei; „Weiter …“ setzt das Spiel fort.
 */
function goHome() {
  if (st.shiftPending && !resetting) return; // Schichtende läuft: erst Dauerhafte Upgrades, dann neue Schicht
  if (!started) return;
  started = false; // zuerst, damit beim Schließen der Menüs niemand die Maus wieder einfängt
  mouseDown = false;
  if (albumOpen) toggleAlbum(false);
  if (achOpen) toggleAch(false);
  if (shiftOpen) toggleShift(false);
  if (jokerOpen) toggleJoker(false);
  /*#cheats*/if (cheatOpen) toggleCheat(false);/*#/cheats*/
  if (menuOpen) toggleMenu(false);
  if (build.active) build.exit();
  saveNow();
  if (locked) document.exitPointerLock();
  showPause(false);
  startLabel();
  showSlots();
  showControl();
  document.getElementById('start').classList.add('show');
  document.querySelector('#start .panel').scrollTop = 0;
}
function startGame() {
  const again = started || everStarted;
  started = everStarted = true;
  st.seenIntro = true;
  document.getElementById('start').classList.remove('show');
  requestLock(true);
  if (again) return;
  refundNews();
  if (isDeckMode()) ui.toast('🃏 Deckbau-Spielstand: alle 52 Sets haben auf jeder Etage eigene Regale. Album- und Set-Bonus zählen erst ab der Etage des Sets.', 'good', 6000);
  audio.setFloorMusic(FLOOR);
  audio.setShredderPos(world.chute.mouth);
  audio.startAudio();
  if (TOUCH && touchUi) touchUi.fullscreen();
}

let dragDist = 0;
let holdTimer = 0;
let ripTimer = 0.28;
canvas.addEventListener('mousedown', (e) => {
  if (!started || menuOpen) return;
  if (!locked && !dragMode) { requestLock(true); return; }
  if (dragMode && !lockBlocked) requestLock(true); // Sperre ist evtl. wieder verfügbar
  if (e.button === 2) { if (build.active) build.cancel(); else ripInHand(); return; }
  if (e.button !== 0) return;
  mouseDown = true; dragDist = 0; holdTimer = 0.28;
  use();
});
window.addEventListener('mouseup', (e) => {
  if (e.button !== 0) return;
  mouseDown = false;
});
// Freies Umsehen: wo steht der Zeiger über dem Spiel (für das Weiterdrehen am Rand)
let freeX = -1;
canvas.addEventListener('mouseleave', () => { freeX = -1; });
window.addEventListener('mousemove', (e) => {
  if (!started || menuOpen) return;
  if (dragMode) { const r = canvas.getBoundingClientRect(); freeX = (e.composedPath ? e.composedPath()[0] : e.target) === canvas && r.width ? (e.clientX - r.left) / r.width : -1; }
  if (locked || dragMode) {
    const k = locked ? 0.0022 : 0.004;
    player.yaw -= e.movementX * k;
    player.pitch = Math.max(-1.45, Math.min(1.45, player.pitch - e.movementY * k));
    player.lookX -= Math.max(-60, Math.min(60, e.movementX)) * k * 0.6;
    player.lookY += Math.max(-60, Math.min(60, e.movementY)) * k * 0.6;
    dragDist += Math.abs(e.movementX) + Math.abs(e.movementY);
  }
});
window.addEventListener('keydown', (e) => {
  // Tippen in Eingabefeldern (Deckbau: Suche, Deckname) steuert nicht das Spiel; Esc verlässt nur das Feld
  const tg = e.target;
  if (tg && (tg.tagName === 'INPUT' && !/^(checkbox|radio|button)$/.test(tg.type) || tg.tagName === 'TEXTAREA')) {
    if (e.code === 'Escape') { e.preventDefault(); tg.blur(); }
    return;
  }
  /*#cheats*/
  // Dev-Cheat-Menü: Einfg (Insert) oder S-Abf (PrintScreen, kommt oft nur als keyup an) oder F8
  if (e.code === 'Insert' || e.code === 'F8' || (e.code === 'Escape' && cheatOpen)) {
    e.preventDefault();
    if (started) toggleCheat();
    return;
  }
  /*#/cheats*/
  if (cheatOpen) return;
  // Joker und Aufträge [C]: 1–3 wählt, R würfelt neu
  if (jokerOpen) {
    if (e.code === 'KeyC' || e.code === 'Escape') { e.preventDefault(); toggleJoker(false); }
    else if (/^(Digit|Numpad)[1-4]$/.test(e.code) && !e.repeat) playUi.choose(+e.code.slice(-1) - 1, st.play, jokerSlots());
    else if (e.code === 'KeyR' && !e.repeat) rerollDraft();
    return;
  }
  if (e.code === 'KeyC' && !e.repeat && started && !menuOpen && !build.active) { e.preventDefault(); toggleJoker(true); return; }
  if (e.code === 'KeyV' && !e.repeat && started && !menuOpen) { e.preventDefault(); goMad(); return; }
  // Erfolge [J]
  if (achOpen) {
    if (e.code === 'KeyJ' || e.code === 'Escape') { e.preventDefault(); toggleAch(false); }
    return;
  }
  if (e.code === 'KeyJ' && !e.repeat && started && !albumOpen && !shiftOpen && !build.active) {
    e.preventDefault();
    toggleAch(true);
    return;
  }
  // Schichtende-Menü [P]
  if (shiftOpen) {
    if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); toggleShift(false); }
    else if (e.code === 'KeyU') { e.preventDefault(); toggleShift(false); toggleMenu(true); }
    return;
  }
  // Hauptmenü [H]: zurück zur Spielstand-Auswahl
  if (e.code === 'KeyH' && !e.repeat && started) { e.preventDefault(); goHome(); return; }
  if (e.code === 'KeyP' && !e.repeat && started && !albumOpen && !build.active) {
    e.preventDefault();
    toggleShift(true);
    return;
  }
  if (e.code === 'KeyK' || e.code === 'KeyI' || e.code === 'KeyL' || (e.code === 'Escape' && albumOpen)) {
    if (!started || (menuOpen && !albumOpen) || e.repeat) return;
    e.preventDefault();
    const want = e.code === 'KeyI' ? 'inv' : e.code === 'KeyK' ? 'album' : e.code === 'KeyL' ? 'deck' : null;
    toggleAlbum(want && albumOpen !== want ? want : false);
    return;
  }
  if (albumOpen) return;
  if (e.code === 'Tab') {
    e.preventDefault();
    if (!e.repeat) toggleHelp();
    return;
  }
  if (e.code === 'KeyU' || (e.code === 'Escape' && menuOpen)) {
    e.preventDefault();
    if (!started) return;
    toggleMenu();
    return;
  }
  if (e.code === 'KeyG' && !e.repeat) {
    // Hoch → Mittel → Schnell → Sparsam → Auto (startet bei Hoch) → Hoch …
    if (gfxAuto) { gfxAuto = false; setGfx('high'); }
    else if (gfxTier === 'min') { gfxAuto = true; setGfx('high'); }
    else setGfx(GFX_ORDER[GFX_ORDER.indexOf(gfxTier) + 1]);
    ui.toast(`Grafik: ${gfxAuto ? 'Auto (' + gfx.name + ', senkt bei Ruckeln selbst)' : gfx.name + ' (' + gfx.desc + ')'}`);
  }
  if (e.code === 'KeyM' && !e.repeat) {
    const m = audio.toggleMute();
    ui.toast(m ? '🔇 Ton aus (M)' : '🔊 Ton an (M) · Lautstärke im Upgrade-Menü unter „Ton“');
  }
  if (e.code === 'KeyE' && started && !menuOpen) use();
  if (e.code === 'Space' && started && !menuOpen) { e.preventDefault(); if (!e.repeat) jump(); } // halten = weiterhopsen, siehe movePlayer
  if (started && !menuOpen && !e.repeat) {
    if (e.code === 'KeyB') build.toggle();
    if (e.code === 'KeyF') {
      // F: Förderband von der Station legen, auf die man schaut (startet bei Bedarf den Bau-Modus)
      if (!build.active) {
        const t = look();
        const sid = t && t.sid != null ? t.sid : null;
        if (sid == null) ui.toast('Schau auf einen Öffnungstisch oder eine Grading-Station und drück F, um ein Förderband zu legen');
        else { build.enter(); build.startBelt(sid); }
      } else build.startBelt();
    }
    if (e.code === 'KeyR' && !build.active) ripInHand();
    if (e.code === 'Delete' && !build.active) askReset();
    if (!build.active && /^Digit[1-3]$/.test(e.code)) selectTool(TOOLS[+e.code.slice(5) - 1].id);
    if (build.active) {
      if (e.code === 'KeyR') build.rotate();
      if (e.code === 'KeyQ') build.cancel();
      if (e.code === 'Digit1') build.takeFromStorage('table');
      if (e.code === 'Digit2') build.takeFromStorage('grading');
      if (e.code === 'Digit3') build.takeFromStorage('collector');
      if (e.code === 'Digit4') build.takeFromStorage('merger');
      if (e.code === 'Delete' || e.code === 'KeyX') build.remove(e.shiftKey);
    }
  }
  keys.add(e.code);
});
window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
  /*#cheats*/
  if (e.code === 'PrintScreen' && started) { e.preventDefault(); toggleCheat(); }
  /*#/cheats*/
});

// ---------- Hilfe-Panel (Tab) ----------
let helpOn = false;
try { helpOn = localStorage.getItem('tcg-help') === '1'; } catch (err) { /* egal */ }
function toggleHelp(force) {
  helpOn = force ?? !helpOn;
  document.getElementById('help').classList.toggle('hidden', !helpOn);
  document.getElementById('help-hint').classList.toggle('hidden', helpOn);
  try { localStorage.setItem('tcg-help', helpOn ? '1' : '0'); } catch (err) { /* egal */ }
}
toggleHelp(helpOn);

// ---------- Dev-Cheat-Menü (fehlt in der cheatfreien Fassung: npm run build -- --ohne-cheats) ----------
let cheatOpen = false;
/*#cheats*/
function toggleCheat(force) {
  if (st.shiftPending && !resetting) return; // Schichtende läuft: erst Dauerhafte Upgrades, dann neue Schicht
  if (albumOpen) toggleAlbum(false);
  if (shiftOpen) toggleShift(false);
  if (jokerOpen) toggleJoker(false);
  if (menuOpen && !cheatOpen) toggleMenu(false);
  cheatOpen = force ?? !cheatOpen;
  menuOpen = cheatOpen;
  document.getElementById('cheat').classList.toggle('show', cheatOpen);
  if (cheatOpen) { renderCheat(); if (locked) document.exitPointerLock(); } else if (started) requestLock();
}
function packsFromShelves(n, tiles = null) {
  let left = n;
  for (let i = st.shelves.length - 1; i >= 0 && left > 0; i--) {
    const k = Math.min(left, st.shelves[i]);
    if (tiles && k) tiles.push(...shelfPackTiles(world.shelves[i], st.shelves[i], st.shelves[i] - k, 2));
    st.shelves[i] -= k; left -= k;
  }
  return n - left;
}
function fastForward(seconds) {
  quiet = true;
  for (let t = 0; t < seconds; t += 0.25) simulate(0.25);
  quiet = false;
  for (const a of agents) setCarry(a, a.kind === 'robot' ? 'packs' : 'raw', a.kind === 'grader' ? a.carryCards.n : a.carry);
}
const CHEATS = [
  ['Geld', [
    ['+1.000 $', () => { st.money += 1e3; }],
    ['+1 Mio $', () => { st.money += 1e6; }],
    ['+1 Mrd $', () => { st.money += 1e9; }],
    ['Geld auf 0', () => { st.money = 0; }],
  ]],
  ['Packs', [
    ['Hände voll Packs', () => {
      if (st.hands.kind && st.hands.kind !== 'packs') clearHands();
      const tiles = [];
      const n = packsFromShelves(Math.max(0, S.carry - st.hands.n), tiles);
      if (st.hands.kind !== 'packs') st.hands.look = [];
      st.hands.kind = 'packs'; st.hands.n += n;
      addLook(st.hands, tiles, n);
    }],
    ['1.000 Packs öffnen', () => { quiet = true; finishOpen(null, packsFromShelves(1000)); quiet = false; }],
    ['10.000 Packs öffnen', () => { quiet = true; finishOpen(null, packsFromShelves(10000)); quiet = false; }],
    ['Auf 97 % springen', () => {
      const target = Math.floor(FLOOR_PACKS * 0.97);
      const n = packsFromShelves(Math.max(0, target - (FLOOR_PACKS - floorLeft(st, FLOOR))));
      st.stats.opened += n;
    }],
    ['Etage bis auf 50 Packs leeren', () => {
      const n = packsFromShelves(Math.max(0, floorLeft(st, FLOOR) - 50));
      st.stats.opened += n;
    }],
    ['Vordere 3 Regalreihen leeren (zum Verschrotten)', () => {
      const line = (k) => SHELF_PLACES[k][1];
      const zs = [...new Set(SHELF_PLACES.map((p) => p[1]))].sort((a, b) => b - a).slice(0, 3);
      let want = 0;
      st.shelves.forEach((v, k) => { if (zs.includes(line(k))) want += v; });
      st.stats.opened += packsFromShelves(want);
    }],
  ]],
  ['Werkzeuge', [
    ['Staubsauger + mech. Hand geben', () => { st.levels.sauger = 1; st.levels.arm = 1; recompute(); }],
    ['Automatik-Hand geben', () => { st.levels.arm = 1; st.levels.automatik = 1; recompute(); }],
    ['Handgröße +5 Stufen', () => { st.levels.korb = Math.min(30, (st.levels.korb || 0) + 5); recompute(); }],
    ['Rucksack +5 Stufen', () => { st.levels.rucksack = Math.min(40, (st.levels.rucksack || 0) + 5); recompute(); }],
  ]],
  ['Etagen', [
    ['Nächste Etage freischalten', () => { if (st.reached < LAST_FLOOR) unlockFloor(st.reached + 1); }],
    ['Alle Etagen freischalten', () => { while (st.reached < LAST_FLOOR) unlockFloor(st.reached + 1); }],
    ['Andere Etagen leeren', () => {
      for (let f = 0; f <= st.reached; f++) if (f !== FLOOR) { const arr = st.floorShelves[f]; st.stats.opened += arr.reduce((a, b) => a + b, 0); arr.fill(0); }
    }],
    ['Stockwerke-Menü öffnen', () => { toggleCheat(false); ui.openTab('etagen'); toggleMenu(true); }],
    ['Alle Booster-Sorten freischalten', () => { st.stats.opened = Math.max(st.stats.opened, GRADES[GRADES.length - 1].req); toggleCheat(false); ui.openTab('booster'); toggleMenu(true); }],
  ]],
  ['Teleport (schaltet die Etage frei)', FLOORS.map((fl, f) => [`→ ${fl.name}${f === FLOOR ? ' (hier)' : ''}`, () => {
    if (f === FLOOR) return;
    quiet = true;
    while (st.reached < f) unlockFloor(st.reached + 1);
    quiet = false;
    toggleCheat(false);
    travel(f);
  }])],
  ['Highlights testen (öffnet ein Pack mit dieser Stufe)', [1, 2, 3, 4, 5].map((t) => [hype.TIERS[t].name.replace('!', ''), () => {
    toggleCheat(false);
    setTimeout(() => { forceTier = t; finishOpen(null, 1); forceTier = null; }, 350);
  }]).concat([
    ['Ohne Highlight', () => { toggleCheat(false); setTimeout(() => { forceTier = 0; finishOpen(null, 1); forceTier = null; }, 350); }],
    ['Doppeltreffer', () => { toggleCheat(false); setTimeout(() => { forceTier = 'multi'; finishOpen(null, 1); forceTier = null; }, 350); }],
    ['25 Packs auf einmal', () => { toggleCheat(false); setTimeout(() => finishOpen(null, 25), 350); }],
  ])],
  ['Album (Set-Bonus)', [
    ['Erstes Set der Etage bis auf 1 Karte füllen (letzte liegt im Inventar)', () => {
      const missing = MSETS[FLOOR_SETS[0]].cards.map((id) => CARDS[id]).filter((c) => !st.binder[c.id]);
      if (!missing.length) return;
      const last = missing.pop();
      for (const c of missing) st.binder[c.id] = { foil: false, v: cardPrice(c.id, c.r), t: Date.now() };
      addToInventory(st, [{ id: last.id, r: last.r, foil: false, v: cardPrice(last.id, last.r) }]);
      setsWasDone = setProgress(st).sets; recompute();
    }],
    ['Album leeren', () => { st.binder = {}; setsWasDone = 0; recompute(); }],
  ]],
  ['Joker, MADNESS und Ereignisse', [
    ['MADNESS voll laden', () => { st.play.charge = 1; }],
    ['Joker-Draft', () => { skipTutorial(); st.play.drafts++; }],
    ['Seltener Draft', () => { skipTutorial(); st.play.bossDrafts++; }],
    ['Alle Aufträge erfüllen', () => { for (const q of [...st.play.quests]) { q.have = q.goal; payQuest(q); } }],
    ['Joker wegwerfen', () => { st.play.jokers = []; recompute(); }],
    ['Einführung überspringen', () => skipTutorial()],
    ['Goldenes Regal', () => events.start('gold')],
    ['Kartenregen', () => events.start('rain')],
    ['Glücksstunde', () => events.start('luck')],
    ['Artis Geschenk', () => events.start('gift')],
    ['Glücksrad', () => events.start('wheel')],
    ['Roboter dreht durch', () => events.start('amok')],
    ['Helfer-Turbo', () => startTurbo()],
    ['Motto wählen', () => { st.play.mottoOffer = rollMottos(st.play); }],
    ['Riesen-Booster', () => { st.play.boss++; events.spawnBoss(); }],
  ]],
  ['Upgrades & Zeit', [
    ['Alle Upgrades max', () => {
      for (const u of UPGRADES) st.levels[u.id] = u.max || 1;
      recompute(); ensureStations(); syncAgents();
    }],
    ['Volle Automatisierung aufbauen (alle Stationen + Bänder)', () => fullAutomation()],
    ['Upgrades zurücksetzen', () => { st.levels = {}; recompute(); }],
    ['Alle Meilensteine erreichen', () => { for (const m of MILESTONES) if (!st.miles[m.id]) st.miles[m.id] = Date.now(); ui.refreshMenu(); }],
    ['Meilensteine zurücksetzen', () => { st.miles = {}; ui.refreshMenu(); }],
    ['Alle Erfolge', () => { const g = ensureAch(st).got; for (const a of ACHIEVEMENTS) if (!a.final && !g[a.id]) g[a.id] = Date.now(); achUi.refresh(); }],
    ['Erfolge zurücksetzen', () => { st.ach = { got: {}, c: {} }; achUi.refresh(); }],
    ['+25 Erfahrung', () => { st.perm.xp += 25; recompute(); }],
    ['+1.000 Erfahrung', () => { st.perm.xp += 1000; recompute(); }],
    ['Dauerhafte Upgrades zurücksetzen', () => { st.perm.levels = {}; st.perm.spent = 0; recompute(); }],
    ['Schichtende-Menü öffnen', () => { toggleCheat(false); toggleShift(true); }],
    ['10 Min. vorspulen', () => fastForward(600)],
    ['1 Std. vorspulen', () => fastForward(3600)],
  ]],
];
/** Test: alles maximal ausbauen, alle Stationen aufstellen und mit Bändern verbinden (für Performance-Tests im Endspiel). */
function fullAutomation() {
  for (const u of UPGRADES) st.levels[u.id] = u.max || 1;
  recompute(); ensureStations();
  for (const f of FURNITURE) {
    const want = maxOf(f), lvl = st.levels[f.id] || 0;
    if (want > lvl) { st.levels[f.id] = want; st.storage[f.type] = (st.storage[f.type] || 0) + want - lvl; }
  }
  for (const type of ['collector', 'table', 'grading', 'merger']) {
    while (st.storage[type] > 0) {
      const spot = freeSpot(type);
      if (!spot) break;
      st.storage[type]--;
      const s = newStation(st.nextId++, type, spot.x, spot.z, spot.rot);
      st.stations.push(s); addView(s);
    }
  }
  layoutChanged(); syncAgents(); fillNewStation();
  const free = (b) => !b;
  const tryBelt = (from, to) => { const p = belts.plan(from, to); if (p.problem) return false; belts.build(p); return true; };
  const col = st.stations.filter((s) => s.type === 'collector'), tab = tables(), gr = gradings();
  // Sammelstationen → Tische (jeder Tisch bekommt einen Zulauf)
  for (const t of tab) {
    if (belts.inBelts(t.id).length) continue;
    for (const c of [...col].sort((p, q) => Math.hypot(p.x - t.x, p.z - t.z) - Math.hypot(q.x - t.x, q.z - t.z))) { const outs = belts.freeOuts(c.id); if (outs.some((k) => tryBelt({ kind: 'out', sid: c.id, port: k }, { kind: 'in', sid: t.id, port: 0 }))) break; }
  }
  // Tische → Grading (reihum), Grading → Schacht, übrige Tische → Schacht
  const near = (list, s) => [...list].sort((p, q) => Math.hypot(p.x - s.x, p.z - s.z) - Math.hypot(q.x - s.x, q.z - s.z));
  // erst Tische, die genau hinter dem Seiteneingang einer Grading-Station stehen (gerades Band), dann der Rest
  if (S.grading) for (const t of tab) for (const g of gr) {
    if (!belts.freeOuts(t.id).length || belts.inBelts(g.id).some((b) => b.to.port === 1)) continue;
    const a = belts.endpoint({ kind: 'out', sid: t.id, port: 0 }), e = belts.endpoint({ kind: 'in', sid: g.id, port: 1 });
    if (a && e && Math.abs(a.edge.x - e.edge.x) < 1.5 && e.edge.z > a.edge.z) tryBelt({ kind: 'out', sid: t.id, port: 0 }, { kind: 'in', sid: g.id, port: 1 });
  }
  for (const t of tab) {
    if (!belts.freeOuts(t.id).length || !S.grading) continue;
    // nächste Grading-Station mit freiem Eingang (Seiteneingang zuerst: der liegt beim automatischen Aufstellen direkt vor dem Tisch)
    const done = near(gr, t).sort((p, q) => belts.inBelts(p.id).length - belts.inBelts(q.id).length).some((g) => [1, 0].some((port) => !belts.inBelts(g.id).some((b) => b.to.port === port) && tryBelt({ kind: 'out', sid: t.id, port: 0 }, { kind: 'in', sid: g.id, port })));
    if (done) continue;
  }
  const chuteFor = (sid) => { const s = stationById(sid); for (const p of near(belts.ports.map((q) => ({ ...q, x: q.at.x, z: q.at.z })), s)) if (free(belts.portBelt(p.i)) && tryBelt({ kind: 'out', sid, port: 0 }, { kind: 'chute', port: p.i })) return true; return false; };
  // Merger zuerst ans Fallrohr, dann alles andere an freie Merger-Eingänge oder direkt ans Rohr
  const mg = st.stations.filter((s) => s.type === 'merger');
  for (const m of mg) if (belts.freeOuts(m.id).length) chuteFor(m.id);
  const toMerger = (sid) => { for (const m of near(mg, stationById(sid))) { if (!belts.outBelts(m.id).length) continue; for (let port = 0; port < 3; port++) if (!belts.inBelts(m.id).some((b) => b.to.port === port) && tryBelt({ kind: 'out', sid, port: 0 }, { kind: 'in', sid: m.id, port })) return true; } return false; };
  for (const x of [...gr, ...tab]) if (belts.freeOuts(x.id).length && !toMerger(x.id)) chuteFor(x.id);
  st.money += 1e12;
}
function renderCheat() {
  const box = document.getElementById('cheat-list');
  box.innerHTML = '';
  for (const [title, items] of CHEATS) {
    const h = document.createElement('h3'); h.textContent = title; box.appendChild(h);
    const row = document.createElement('div'); row.className = 'cheat-row';
    for (const [label, fn] of items) {
      const b = document.createElement('button'); b.textContent = label;
      b.onclick = () => { fn(); ui.sfx.buy(); ui.refreshMenu(); doSave(); updateCheatInfo(); ui.toast(`Cheat: ${label}`); };
      row.appendChild(b);
    }
    box.appendChild(row);
  }
  updateCheatInfo();
}
function updateCheatInfo() {
  document.getElementById('cheat-info').textContent =
    `${fmtMoney(st.money)} · ${fmtInt(st.stats.opened)} Packs geöffnet · ${FLOORS[FLOOR].name} ${(floorDone(st, FLOOR) * 100).toFixed(1).replace('.', ',')} %`;
}
document.getElementById('cheat-close').onclick = () => toggleCheat(false);
/*#/cheats*/
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
// Mausrad: Werkzeug wechseln (Hand, Staubsauger, mechanische Hand)
let wheelAt = 0;
window.addEventListener('wheel', (e) => {
  if (!started || menuOpen || albumOpen || cheatOpen || build.active || !e.deltaY) return;
  const now = performance.now();
  if (now - wheelAt < 120) return; // Touchpads feuern viele kleine Ereignisse
  wheelAt = now;
  cycleTool(e.deltaY > 0 ? 1 : -1);
}, { passive: true });

/** Klick / E: im Bau-Modus platzieren, sonst benutzen. */
function use() {
  if (build.active) build.click();
  else interact();
}
window.addEventListener('blur', () => keys.clear());

// Handy/Tablet: Joystick, Wischen zum Umsehen, Knöpfe statt Tasten (src/touch.js)
const touchUi = initTouch({
  player,
  started: () => started,
  active: () => started && !menuOpen,
  building: () => build.active,
  useDown: () => { if (!started || menuOpen) return; mouseDown = true; dragDist = 0; holdTimer = 0.28; use(); },
  useUp: () => { mouseDown = false; },
  // Kurz tippen: benutzen, wenn man auf etwas schaut; sonst hopsen
  tap: () => {
    if (!started || menuOpen) return;
    if (!build.active && !look()) { jump(); return; }
    mouseDown = true; dragDist = 0; holdTimer = 0.28; use(); mouseDown = false;
  },
  key: (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true })),
}, (touch, was) => {
  // Steuerung wurde gewechselt (Startbildschirm oder ☰ → PC-Steuerung), ohne Neuladen
  showControl();
  if (touch === was) return;
  mouseDown = false; keys.clear();
  if (touch) { if (locked) document.exitPointerLock(); showPause(false); }
  else if (started && !menuOpen) showPause(true); // Klick fängt die Maus wieder ein
});

// Sammelalbum [K], Inventar [I] und Commander-Deckbau [L]: albumOpen = 'album' | 'inv' | 'deck' | false
let albumOpen = false;
function toggleAlbum(which = false) {
  if (st.shiftPending && !resetting) return; // Schichtende läuft: erst Dauerhafte Upgrades, dann neue Schicht
  coll.closeAlbum(); coll.closeInv(); deckUi.closeDecks();
  albumOpen = which;
  menuOpen = !!albumOpen; // Steuerung pausiert wie im Upgrade-Menü
  if (albumOpen) {
    if (albumOpen === 'inv') coll.openInv(); else if (albumOpen === 'deck') deckUi.openDecks(); else coll.openAlbum();
    if (locked) document.exitPointerLock();
  } else if (started) requestLock();
}
let setsWasDone = setProgress(st).sets; // Set-Bonus: Meldung nur beim Komplettieren eines Sets
coll.initCollection({
  ctx: () => ({ st, S }),
  restart: () => restartSame(),
  placed: (key) => {
    recompute(); ui.sfx.drop(); doSave();
    const sets = setProgress(st).sets;
    if (sets > setsWasDone) {
      const c = CARDS[parseInt(String(key).replace(/^s/, ''), 10)];
      const name = c ? MSETS[c.set].name : 'Ein Set';
      ui.toast(`🏆 Set komplett! Jede Karte von „${name}“ liegt im Album: Schacht-Erlös +${Math.round(SET_STEP * 100)} % (jetzt ×${String(Math.round(setMult(st) * 10) / 10).replace('.', ',')})`, 'good', 8000);
      ui.banner('🏆 Set komplett!', `${name} · ${sets} von ${MSETS.length} Sets`);
    }
    setsWasDone = sets;
  },
  switchTo: (w) => toggleAlbum(w),
  closeAlbum: () => toggleAlbum(false),
  closeInv: () => toggleAlbum(false),
  sfx: ui.sfx,
});

ensureDecks(st);
deckUi.initDecks({
  getState: () => st,
  change: () => doSave(),
  close: () => toggleAlbum(false),
  toAlbum: () => toggleAlbum('album'),
  sfx: ui.sfx,
});
document.getElementById('album-to-decks').onclick = () => toggleAlbum('deck');

function toggleMenu(force) {
  if (st.shiftPending && !resetting) return; // Schichtende läuft: erst Dauerhafte Upgrades, dann neue Schicht
  if (albumOpen || cheatOpen || shiftOpen || achOpen || jokerOpen) return;
  menuOpen = force ?? !menuOpen;
  document.getElementById('menu').classList.toggle('show', menuOpen);
  if (menuOpen) {
    ui.refreshMenu();
    ui.renderMenu(st);
    if (locked) document.exitPointerLock();
  } else if (started) {
    requestLock();
  }
}
/** Spielstand komplett zurücksetzen (Menü-Knopf oder vorübergehend Entf außerhalb des Bau-Modus). */
function resetGame() {
  wipe();
  if (FLOOR !== 0) { resetting = true; location.reload(); return; } // neuer Spielstand beginnt im Erdgeschoss
  for (const b of [...st.belts]) belts.remove(b.id, false);
  openQueue.length = 0; events.end(false); st = freshState(); build.exit(); vacuumAcc = 0; resetAgents(); recompute(); applyRemoved(); syncScrapped(); rebuildViews();
  leftHere = floorLeft(st, FLOOR);
  ui.refreshMenu(); toggleMenu(false); ui.toast(isDeckMode() ? 'Neuer Deckbau-Spielstand!' : 'Neuer Arbeitstag!');
}
// Entf (außerhalb des Bau-Modus): Sicherheitsabfrage, ein zweites Entf innerhalb von 4 s setzt zurück
let resetArmedUntil = 0;
function askReset() {
  const now = performance.now();
  if (now < resetArmedUntil) { resetArmedUntil = 0; resetGame(); return; }
  resetArmedUntil = now + 4000;
  ui.banner(isDeckMode() ? 'DECKBAU-SPIELSTAND ZURÜCKSETZEN?' : 'SPIELSTAND ZURÜCKSETZEN?', `Alles in diesem Spielstand geht verloren: Geld, Upgrades, Etagen, Album, Decks. Der andere Spielstand bleibt. Zum Bestätigen innerhalb von 4 Sekunden noch einmal Entf drücken.`);
  ui.toast('Entf noch einmal = Spielstand löschen · sonst einfach weiterspielen');
}
// ---------- Erfolge (achievements.js, Menü [J]) ----------
// Keine Spielboni (das machen die Meilensteine), nur Sammelziele. Letzter Erfolg: „Alles erreicht“ (alle anderen).
let achOpen = false;
let achInWin = false; // aus dem Abschluss-Bildschirm geöffnet: beim Schließen dorthin zurück
function toggleAch(force) {
  if (st.shiftPending && !resetting) return; // Schichtende läuft: erst Dauerhafte Upgrades, dann neue Schicht
  if (albumOpen || cheatOpen) return;
  const want = force ?? !achOpen;
  const win = document.getElementById('win');
  if (want && win.classList.contains('show')) { achInWin = true; win.classList.remove('show'); }
  if (want && menuOpen && !achOpen) { // aus dem Upgrade-Menü heraus geöffnet
    if (shiftOpen) toggleShift(false);
    document.getElementById('menu').classList.remove('show');
  }
  achOpen = want;
  menuOpen = want || achInWin;
  document.getElementById('ach').classList.toggle('show', want);
  if (want) { achUi.refresh(); achUi.render(st); if (locked) document.exitPointerLock(); }
  else if (achInWin) { achInWin = false; document.getElementById('win').classList.add('show'); }
  else if (started) requestLock();
}
const achExtra = () => ({ left: st.reached === LAST_FLOOR ? storeLeft(st) : 1 });
let achTimer = 1;
function achTick(dt) {
  achTimer -= dt;
  if (achTimer > 0) return;
  achTimer = 1;
  checkAchNow();
}
/** Erfolge prüfen und neu erreichte melden. Der Meta-Erfolg bekommt eine große Anzeige. */
function checkAchNow() {
  if (S.ownVacuum && S.ownMech) achEvent(st, 'tools', 1, 'max');
  const { fresh, paid } = checkAch(st, achExtra());
  if (!fresh.length) return;
  if (paid > 0 && menuOpen) ui.refreshMenu();
  doSave();
  if (achOpen) achUi.render(st);
  if (quiet) return;
  ui.sfx.unlock();
  const meta = fresh.find((a) => a.final);
  if (meta) ui.banner(`${meta.icon} ${meta.name}!`, `Alle ${ACHIEVEMENTS.length} Erfolge geschafft. Mehr gibt es in diesem Laden nicht zu holen.`);
  const show = fresh.filter((a) => !a.final);
  if (!show.length) return;
  const a = show[show.length - 1];
  ui.toast(`🏅 Erfolg: ${a.icon} ${a.name}${show.length > 1 ? ` (+${show.length - 1} weitere)` : ''}${paid > 0 ? ` · +${fmtMoney(paid)}` : ''} · ${achDone(st)} / ${ACHIEVEMENTS.length} · Erfolge: J`, 'good', 5000);
}
achUi.initAchMenu({ close: () => toggleAch(false), getState: () => st, extra: achExtra });
document.getElementById('menu-ach').onclick = () => toggleAch(true);
document.getElementById('win-ach').onclick = () => toggleAch(true);

// ---------- Schichtende (Prestige, shift.js) ----------
let shiftOpen = false;
function toggleShift(force) {
  if (albumOpen || cheatOpen) return;
  const want = force ?? !shiftOpen;
  if (!want && st.shiftPending && !resetting) return; // erst „Neue Schicht beginnen“
  if (want && menuOpen && !shiftOpen) { menuOpen = false; document.getElementById('menu').classList.remove('show'); }
  shiftOpen = want;
  menuOpen = want; // Steuerung pausiert wie im Upgrade-Menü
  document.getElementById('shift').classList.toggle('show', want);
  if (want) { shiftUi.refresh(); shiftUi.render(st); if (locked) document.exitPointerLock(); } else if (started) requestLock();
}
/** Packs, die noch nicht geöffnet sind, zurück in die Regale der aktuellen Etage (vorderste Regale zuerst). */
function packsToShelves(n) {
  for (let i = st.shelves.length - 1; i >= 0 && n > 0; i--) {
    if (scrapSet.has(i)) continue; // verschrottete Regale bleiben leer
    const k = Math.min(n, Math.max(0, shelfCap(FLOOR, i) - st.shelves[i]));
    st.shelves[i] += k; n -= k;
  }
}
let shiftHinted = false, shiftHintTimer = 3;
/** Einmal pro Schicht Bescheid geben, wenn sich ein Schichtende richtig lohnt. */
function shiftHintTick(dt) {
  shiftHintTimer -= dt;
  if (shiftHintTimer > 0) return;
  shiftHintTimer = 3;
  if (shiftHinted || !started) return;
  if (st.reached >= LAST_FLOOR) return; // auf dem Dachboden lohnt sich Fertigmachen mehr als ein Neuanfang im Erdgeschoss
  const g = xpGain(st);
  if (g >= Math.max(10, st.perm.got || 0)) {
    shiftHinted = true;
    ui.toast(`🌙 Schichtende lohnt sich: +${fmtInt(g)} Erfahrung – P drücken`, 'good', 6000);
  }
}
// ---------- Meilensteine (milestones.js) ----------
// Jede Sekunde prüfen; ein neuer Meilenstein schaltet ein Upgrade im Reiter „Meilensteine“ frei.
let milesTimer = 1;
function milesTick(dt) {
  milesTimer -= dt;
  if (milesTimer > 0) return;
  milesTimer = 1;
  announceMiles(checkMiles(st));
}
function announceMiles(fresh) {
  if (!fresh.length) return;
  ui.refreshMenu();
  doSave();
  if (quiet) return;
  const m = fresh[fresh.length - 1];
  const up = byId[m.up];
  ui.sfx.unlock();
  ui.banner(`🏆 Meilenstein: ${m.name}`, `Neues Upgrade frei: ${up ? up.name : ''}${fresh.length > 1 ? ` (+${fresh.length - 1} weitere)` : ''} · Upgrades [U] → Meilensteine`);
}

/** Upgrades, die zur Automatisierung gehören (bleiben mit „Schichtübergabe“): Helfer, Roboter, Saugroboter, Grading-Tisch, Einrichtung. */
const isAutoUpgrade = (id) => id.startsWith('m_') || ['gradingtisch', 'saugroboter', 'saugflotte'].includes(id) || (byId[id] && byId[id].cat === 'auto');

/**
 * Schicht beenden (halber Werksreset, Marius 19.12.): Geld, Upgrades, Stationen und Helfer weg, Erfahrung dazu.
 * Die Stockwerke werden zurückgesetzt: zurück ins Erdgeschoss, alle Regale wieder voll, verschrottete Regale stehen wieder.
 * Album, Inventar, Statistik, Meilensteine und Erfolge bleiben. Mit „Schichtübergabe“ bleiben Stationen, Bänder und Helfer.
 * Zwei Schritte (Marius 19.12.): endShift() schreibt die Erfahrung gut und öffnet die Dauerhaften Upgrades; erst
 * startShift() („Neue Schicht beginnen“) setzt zurück, damit frisch gekaufte Upgrades schon in der neuen Schicht wirken.
 * Dazwischen steht st.shiftPending im Spielstand (auch nach Neuladen geht es dort weiter).
 */
function endShift() {
  if (resetting || st.shiftPending) { ui.sfx.nope(); return; }
  build.exit();
  checkAchNow(); // eben noch gekaufte Upgrades für die Erfolge merken
  st.shiftPending = { gain: creditShift(st) };
  recompute();
  saveNow();
  ui.sfx.unlock();
  shiftUi.openPage('perks');
  if (!shiftOpen) toggleShift(true); else { shiftUi.refresh(); shiftUi.render(st); }
}
/** Zweiter Schritt: zurücksetzen und im Erdgeschoss neu laden. */
function startShift() {
  if (!st.shiftPending || resetting) return;
  const gain = pendingGain(st);
  const p = st.perm;
  const keepAuto = perkStats(p).handover;
  const levels = startLevels(st.levels, p, isAutoUpgrade);
  // Spielstand wie beim Speichern (Helfer und Bänder haben abgegeben), dann zurücksetzen und im Erdgeschoss neu laden
  const next = snapshot();
  delete next.shiftPending;
  const fresh = freshState();
  const shelves = fullShelvesOf(0);
  Object.assign(next, {
    money: 0, levels, hands: fresh.hands, pocket: fresh.pocket, inProgress: [],
    streak: 0, dry: 0, tool: 'hand',
    floor: 0, reached: 0, floorShelves: { 0: shelves }, shelves, scrapped: {},
    play: shiftPlay(st.play),
    shiftNews: { gain, shifts: p.shifts, xp: p.xp, keepAuto },
  });
  if (keepAuto) {
    // Stationen bleiben stehen (Inhalt leer: die Packs gehörten zu den alten Regalen), Bänder und Helfer auch
    next.stations = next.stations.map((s) => newStation(s.id, s.type, s.x, s.z, s.rot));
  } else {
    Object.assign(next, { stations: [], storage: fresh.storage, crew: fresh.crew, belts: [] });
  }
  const json = serialize(next);
  try { localStorage.setItem(SAVE_KEY, json); } catch (e) { /* egal */ }
  resetting = true;
  delete st.shiftPending;
  toggleShift(false);
  ui.sfx.unlock();
  document.getElementById('travel-text').textContent = `Feierabend! Schicht ${fmtInt(p.shifts + 1)} beginnt im Erdgeschoss …`;
  document.getElementById('travel').classList.add('show');
  setTimeout(() => travelTo(json), 700);
}
/** Dauerhafte Upgrades wurden aufgeräumt (shift.js refundOldPerks): beim Spielstart einmal sagen, wie viel Erfahrung zurückkam. */
function refundNews() {
  const back = st.perm.refund;
  if (!back) return;
  delete st.perm.refund;
  doSave();
  setTimeout(() => ui.toast(`⭐ Dauerhafte Upgrades aufgeräumt: ${fmtInt(back)} Erfahrung zurück, neu verteilen mit P`, 'good', 9000), 1500);
}
/** Nach dem Schichtende (neu geladen im Erdgeschoss): kurz sagen, was passiert ist. */
function shiftNewsBanner() {
  const n = st.shiftNews;
  if (!n) return;
  delete st.shiftNews;
  doSave();
  setTimeout(() => ui.banner(`Schicht ${fmtInt(n.shifts + 1)} beginnt!`,
    `${n.gain > 0 ? `+${fmtInt(n.gain)} Erfahrung` : 'Keine neue Erfahrung'} · alle Karten und dein Tempo jetzt +${fmtInt(n.xp * XP_BONUS * 100)} %. Alle Stockwerke sind wieder voll${n.keepAuto ? ', deine Helfer und Stationen sind mitgekommen' : ''}. Dauerhafte Upgrades: P. Motto und Joker wählen: C`), 900);
}
shiftUi.initShiftMenu({
  endShift,
  startShift,
  close: () => (st.shiftPending ? startShift() : toggleShift(false)),
  getState: () => st,
  buyPerk: (id) => {
    if (!buyPerk(st.perm, id)) { ui.sfx.nope(); return; }
    ui.sfx.buy();
    recompute();
    shiftUi.refresh(); shiftUi.render(st);
    doSave();
  },
});
document.getElementById('menu-shift').onclick = () => toggleShift(true);

ui.initMenu(buy, () => toggleMenu(false), resetGame, () => st, {
  travel: (f) => travel(f),
  touchGrass: () => touchGrass(),
  floorInfo: () => floorInfo(),
  boosterInfo: () => boosterInfo(),
  setBooster: (sel) => setBooster(sel),
  buyFurniture,
  place: (type) => { toggleMenu(false); build.enter(); build.takeFromStorage(type); },
  crew: () => crewInfo(),
  chain: () => chainNow(),
  assign: (kind, slot, sid) => { assign(kind, slot, sid); ui.renderMenu(st); },
  setAutoBuy: (on) => setAutoBuy(on),
  setHype: (on) => setHype(on),
  cheapest: () => cheapestUpgrade(),
});

/**
 * Die erste Sammelstation kommt mit dem ersten Regal-Roboter, der erste Öffnungstisch mit dem ersten NPC-Öffner,
 * die erste Grading-Station mit dem Upgrade „Grading-Tisch“. Sie werden an einen freien Platz gestellt.
 */
function ensureStations() {
  const want = { collector: S.robots > 0, table: S.openers > 0, grading: S.grading };
  const hint = {
    collector: 'Sammelstation aufgestellt – hier laden die Roboter ab. Leg mit [F] Förderbänder zu den Tischen',
    table: 'Öffnungstisch aufgestellt – schau ihn an und leg mit [F] ein Förderband zum Fallrohr',
    grading: 'Grading-Station aufgestellt – leg ein Förderband vom Tisch hierher und von hier zum Fallrohr',
  };
  let added = false;
  for (const type of ['collector', 'table', 'grading']) {
    if (!want[type] || st.stations.some((s) => s.type === type) || st.storage[type]) continue;
    const spot = freeSpot(type);
    if (!spot) { st.storage[type] = (st.storage[type] || 0) + 1; continue; }
    const s = newStation(st.nextId++, type, spot.x, spot.z, spot.rot);
    st.stations.push(s);
    addView(s);
    added = true;
    if (!quiet) {
      ui.toast(hint[type], 'good');
      burst(new THREE.Vector3(s.x, 1.2, s.z), 16, 0xffe066, 2.5);
    }
  }
  if (added) { layoutChanged(); fillNewStation(); }
}
function freeSpot(type) {
  const ok = (c) => !placementProblem({ type, ...c }, st.stations, null, st.removed || []); // automatisch nur vorne, nie zwischen Regale
  for (const c of AUTO_SPOTS[type]) if (ok(c)) return c;
  for (let z = 22; z >= 2; z -= 1) for (let x = 0; x <= 26; x += 1) for (const sx of [-1, 1]) {
    const c = { x: sx * x, z, rot: 0 };
    if (ok(c)) return c;
  }
  return null;
}

function buyFurniture(f) {
  if (f.type !== 'merger' && !st.stations.some((s) => s.type === f.type) && !st.storage[f.type]) {
    ui.toast(f.type === 'table' ? 'Der erste Öffnungstisch kommt mit dem ersten NPC-Öffner'
      : f.type === 'collector' ? 'Die erste Sammelstation kommt mit dem ersten Regal-Roboter' : 'Die erste Grading-Station kommt mit dem Upgrade „Grading-Tisch“');
    ui.sfx.nope();
    return;
  }
  const lvl = st.levels[f.id] || 0;
  const cost = upgradeCost(f, lvl);
  if (lvl >= maxOf(f)) { ui.toast(`${f.name}: mehr gibt es erst auf der nächsten Etage`); ui.sfx.nope(); return; }
  if (st.money < cost) { ui.sfx.nope(); return; }
  st.money -= cost;
  st.levels[f.id] = lvl + 1;
  st.storage[f.type] = (st.storage[f.type] || 0) + 1;
  ui.sfx.buy();
  toggleMenu(false);
  build.enter();
  build.takeFromStorage(f.type);
  ui.toast(`${f.name} gekauft – such dir einen Platz aus!`, 'good');
  doSave();
}

// Auto-Kauf fasst schnelle Käufe in einer Meldung zusammen („Lupe 3 → 12 · Lichtbox → 2“), statt bei jedem Kauf neu zu blinken
let autoLog = [], autoLogAt = -1e9;
function autoToast(u, from, to) {
  const now = performance.now();
  if (now - autoLogAt > 3000) autoLog = [];
  autoLogAt = now;
  let e = autoLog.find((x) => x.id === u.id);
  if (!e) { e = { id: u.id, name: u.name, from }; autoLog.push(e); }
  e.to = to;
  autoLog = autoLog.filter((x) => x === e).concat(autoLog.filter((x) => x !== e)).slice(0, 3); // neuester Kauf vorn
  const txt = autoLog.map((x) => `${x.name} ${x.to - x.from > 1 ? `${x.from + 1} → ${x.to}` : `Stufe ${x.to}`}`).join(' · ');
  ui.toast(`🤖 Auto-Kauf: ${txt}`, 'good');
}
function buy(u, want = 1, auto = false) {
  const lvl = st.levels[u.id] || 0;
  const { n, cost } = bulkCost(u, lvl, st.money, want);
  if (!n || st.money < cost) { if (!auto) ui.sfx.nope(); return false; }
  st.money -= cost;
  st.levels[u.id] = lvl + n;
  recompute();
  ensureStations();
  syncAgents();
  ui.sfx.buy();
  quest('buy', n);
  if (u.key) { ui.sfx.unlock(); ui.banner(u.name, u.desc(S)); }
  else if (auto) autoToast(u, lvl, lvl + n);
  else ui.toast(`${u.name} gekauft (Stufe ${lvl + n})`, 'good');
  ui.renderMenu(st);
  doSave();
  return true;
}

// ---------- Auto-Kauf (Einstellung, kein Upgrade) ----------
// Ist sie an, kauft das Spiel laufend die jeweils günstigste bezahlbare Upgrade-Stufe aus allen Reitern.
// Einrichtung (Tische, Stationen) bleibt außen vor, weil man sie selbst aufstellen muss.
let autoTimer = 0;
/** Günstigstes freigeschaltetes, nicht ausgebautes Upgrade mit seinen Kosten, oder null. */
function cheapestUpgrade() {
  const ctx = unlockCtx(st);
  let best = null, bestCost = Infinity;
  for (const u of UPGRADES) {
    const lvl = st.levels[u.id] || 0;
    if (lvl >= maxOf(u) || !isUnlocked(u, ctx)) continue;
    const c = upgradeCost(u, lvl);
    if (c < bestCost) { best = u; bestCost = c; }
  }
  return best ? { u: best, cost: bestCost } : null;
}
function autoBuyTick(dt) {
  if (!st.autoBuy) return;
  autoTimer -= dt;
  if (autoTimer > 0) return;
  autoTimer = 0.4; // höchstens gut zwei Käufe pro Sekunde, damit man jeden Kauf noch mitbekommt
  const c = cheapestUpgrade();
  if (c && st.money >= c.cost) buy(c.u, 1, true);
}
function setAutoBuy(on) {
  st.autoBuy = on;
  autoTimer = 0;
  ui.toast(on ? '🤖 Auto-Kauf an: das günstigste Upgrade wird automatisch gekauft' : 'Auto-Kauf aus', on ? 'good' : '');
  ui.renderMenu(st);
  doSave();
}
/** Einstellung „Highlights beim Öffnen“ (im Menükopf unter Auto-Kauf). Aus: keine Enthüllung, nur eine kurze Meldung. */
function setHype(on) {
  st.noHype = !on;
  ui.toast(on ? '✨ Highlights beim Öffnen an' : 'Highlights beim Öffnen aus: gute Treffer nur noch als kurze Meldung', on ? 'good' : '');
  ui.renderMenu(st);
  doSave();
}

// ---------- Bewegung mit einfacher Kollision ----------
function collide(p) {
  const r = player.radius;
  p.x = Math.max(ROOM.minX + 0.5, Math.min(ROOM.maxX - 0.5, p.x));
  p.z = Math.max(ROOM.minZ + 0.5, Math.min(ROOM.maxZ - 0.5, p.z));
  for (const c of colliders) {
    const cx = Math.max(c.minX, Math.min(c.maxX, p.x));
    const cz = Math.max(c.minZ, Math.min(c.maxZ, p.z));
    const dx = p.x - cx, dz = p.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2);
        p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r;
      } else {
        // im Inneren: zur nächsten Kante schieben
        const pushes = [[c.minX - r - p.x, 0], [c.maxX + r - p.x, 0], [0, c.minZ - r - p.z], [0, c.maxZ + r - p.z]];
        pushes.sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]));
        p.x += pushes[0][0]; p.z += pushes[0][1];
      }
    }
  }
}

function movePlayer(dt) {
  let f = 0, s = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
  if (keys.has('KeyA')) s -= 1;
  if (keys.has('KeyD')) s += 1;
  if (stick.f || stick.s) { f += stick.f; s += stick.s; } // Touch-Joystick (analog)
  if (keys.has('ArrowLeft')) player.yaw += dt * 2.2;
  if (keys.has('ArrowRight')) player.yaw -= dt * 2.2;
  const wants = (f || s) && !menuOpen;
  const running = wants && (keys.has('ShiftLeft') || keys.has('ShiftRight') || stick.run);
  // Beschleunigen und Abbremsen statt sofortiger Geschwindigkeit: wirkt wie ein Körper mit Gewicht
  let wx = 0, wz = 0;
  if (wants) {
    const len = Math.hypot(f, s);
    const speed = (running ? 7 : 4.5) * (S.walkMult || 1) * Math.min(1, len); // Joystick halb ausgelenkt = langsamer
    const ys = Math.sin(player.yaw), yc = Math.cos(player.yaw);
    wx = ((-ys * f + yc * s) / len) * speed;
    wz = ((-yc * f - ys * s) / len) * speed;
  }
  const acc = Math.min(1, dt * (wants ? 9 : 11));
  player.vel.x += (wx - player.vel.x) * acc;
  player.vel.y += (wz - player.vel.y) * acc;
  const sp = player.vel.length();
  if (sp > 0.02) {
    const ox = player.pos.x, oz = player.pos.z;
    player.pos.x += player.vel.x * dt;
    player.pos.z += player.vel.y * dt;
    collide(player.pos);
    // an Wänden/Regalen nicht weiter „drücken“
    if (dt > 0) { player.vel.x = (player.pos.x - ox) / dt; player.vel.y = (player.pos.z - oz) / dt; }
  } else player.vel.set(0, 0);
  // Schrittzyklus: eine Phase π = ein Schritt (Schrittlänge ~0,75 m gehen, ~1,05 m rennen)
  const stride = running ? 1.05 : 0.75;
  const prev = player.phase;
  player.phase += (sp * dt / stride) * Math.PI;
  if (sp < 0.3) player.phase += ((Math.round(player.phase / Math.PI) * Math.PI) - player.phase) * Math.min(1, dt * 6); // Füße zusammen
  if (Math.floor(player.phase / Math.PI) > Math.floor(prev / Math.PI) && sp > 1) ui.sfx.step(player.stepNo++, sp > 5.5);
  const amt = Math.min(1.3, sp / 4.5);
  const bobY = -Math.abs(Math.sin(player.phase)) * 0.045 * amt + 0.02 * amt;
  const bobX = Math.sin(player.phase) * 0.025 * amt;
  // leichte Neigung beim Seitwärtsgehen
  const side = sp > 0.1 ? (player.vel.x * Math.cos(player.yaw) - player.vel.y * Math.sin(player.yaw)) / 7 : 0;
  player.roll += (-side * 0.035 - player.roll) * Math.min(1, dt * 6);
  // Beim Rennen etwas weiteres Blickfeld
  const wantFov = 72 + (sp > 5.2 ? 6 : 0) + (st.play.mad > 0 ? 9 : 0) - shake.punch * 8;
  player.fov += (wantFov - player.fov) * Math.min(1, dt * 5);
  shake.punch = Math.max(0, shake.punch - dt * 1.6);
  if (Math.abs(camera.fov - player.fov) > 0.01) { camera.fov = player.fov; camera.updateProjectionMatrix(); }
  // Kamerawackeln bei großen Treffern
  let sx = 0, sy = 0, sr = 0;
  if (shake.t > 0) {
    shake.t = Math.max(0, shake.t - dt);
    const a = shake.amp * (shake.t / shake.dur);
    const n = performance.now() / 1000;
    sx = (Math.sin(n * 47) + Math.sin(n * 83)) * 0.5 * a; sy = (Math.sin(n * 59) + Math.sin(n * 71)) * 0.5 * a; sr = Math.sin(n * 39) * a * 0.6;
  }
  // Springen: einfache Wurfparabel, beim Landen federt die Kamera kurz nach
  if (player.jumpV > 0 || player.jumpY > 0) {
    player.jumpV -= GRAVITY * dt;
    player.jumpY += player.jumpV * dt;
    if (player.jumpY <= 0) {
      player.jumpY = 0;
      player.land = Math.min(1, -player.jumpV / JUMP_V);
      player.jumpV = 0;
      ui.sfx.step(player.stepNo++, true);
      if (keys.has('Space') && !menuOpen) jump(); // Leertaste gehalten: weiterhopsen
    }
  }
  player.land = Math.max(0, player.land - dt * 5);
  const air = player.jumpY > 0 ? 0 : 1; // in der Luft kein Kopfwippen
  const cos = Math.cos(player.yaw), sin = Math.sin(player.yaw);
  camera.position.set(player.pos.x + cos * bobX * air, 1.6 + bobY * air + player.jumpY - Math.sin(player.land * Math.PI) * 0.06, player.pos.z - sin * bobX * air);
  camera.rotation.set(player.pitch + sx, player.yaw + sy, player.roll + Math.sin(player.phase) * 0.006 * amt + sr, 'YXZ');
  return sp > 0.3;
}

// ---------- Interaktion ----------
const ray = new THREE.Raycaster();
ray.far = 3.4;
const center = new THREE.Vector2(0, 0);
let target = null, targetPoint = null;

const CAT_NAME = 'Arti';
const camDir = new THREE.Vector3();
function look() {
  ray.setFromCamera(center, camera);
  const hit = ray.intersectObjects(hitList, false)[0];
  target = hit ? hit.object.userData : null;
  targetPoint = hit ? hit.point : null;
  // Arti ist klein und läuft herum: Steht sie nah genug und ungefähr vor dir, zählt sie als Ziel, auch wenn
  // das Fadenkreuz knapp danebenliegt (wichtig am Handy, wo genaues Zielen schwer ist)
  if (amb.cat && (!target || target.kind !== 'cat')) {
    const c = amb.cat.position;
    const dx = c.x - camera.position.x, dz = c.z - camera.position.z;
    const d = Math.hypot(dx, dz);
    if (d < 2.4 && d > 0.15 && (!hit || hit.distance > d + 0.3)) {
      camera.getWorldDirection(camDir);
      const fl = Math.hypot(camDir.x, camDir.z);
      // nur wenn man nicht über sie hinweg nach oben schaut und sie im Blickfeld (±28°) liegt
      if (fl > 0.01 && camDir.y < 0.25 && (dx * camDir.x + dz * camDir.z) / (d * fl) > 0.88) target = amb.catHit.userData;
    }
  }
  return target;
}

function screenOf(obj, dy = 1.3) {
  const v = new THREE.Vector3();
  obj.getWorldPosition(v);
  v.y += dy;
  v.project(camera);
  return [(v.x * 0.5 + 0.5) * window.innerWidth, (-v.y * 0.5 + 0.5) * window.innerHeight];
}

const KIND_NAME = { robot: 'Regal-Roboter', opener: 'Öffner', grader: 'Graderin' };

// ---------- Rucksack (Kartentasche) ----------
// Der Rucksack fasst S.bagCap Karten. Karten, die „Unikate zurückhalten“ fürs Album aufhebt, zählen nicht mit,
// Packs, die gerade aufgerissen werden, schon (ihre Karten sind schon unterwegs in den Rucksack).
const PACK_CARDS = 15; // CARDS_PER_PACK in state.js
const bagUsed = () => releasable(st).n;
function bagFree() {
  const ripping = st.inProgress.reduce((a, e) => a + e.n, 0);
  return Math.max(0, Math.floor(S.bagCap - bagUsed() - ripping * PACK_CARDS * (1 + (S.bonusPack || 0))));
}
/** Wie viele Packs passen noch in den Rucksack (Bonus-Packs eingerechnet)? */
const packsRoom = () => Math.floor(bagFree() / (PACK_CARDS * (1 + (S.bonusPack || 0))));
let bagWarnAt = 0;
function bagFullWarn(gap = 2500) {
  const now = performance.now();
  if (now - bagWarnAt < gap) return;
  bagWarnAt = now;
  ui.sfx.nope();
  ui.toast(`🎒 Rucksack voll (${fmtInt(S.bagCap)} Karten) – Karten am Schacht verkaufen oder Rucksack im Upgrade-Menü (Hände) vergrößern.`);
}

const ripHint = () => (S.vacuum ? 'Zum Aufreißen: Mausrad auf Hand oder mech. Hand' : S.autoOpen ? 'Automatik-Hand reißt auf' : S.mech ? 'R / Rechtsklick: mechanische Hand reißt alle auf' : S.ownMech ? 'Rechtsklick / R: aufreißen (Mausrad: mech. Hand)' : 'Rechtsklick / R: aufreißen');

function promptFor(t) {
  const h = st.hands;
  if (!t) {
    if (h.kind === 'packs') return `${fmtInt(h.n)} Packs in der Hand · ${packsRoom() > 0 ? ripHint() : '🎒 Rucksack voll – erst am Schacht verkaufen'}`;
    return '';
  }
  const s = t.sid != null ? stationById(t.sid) : null;
  switch (t.kind) {
    case 'shelf': {
      const n = st.shelves[t.idx];
      if (!n) return 'Regal leer';
      if (h.kind && h.kind !== 'packs') return 'Hände voll – erst Karten wegbringen';
      if (h.n >= S.carry) return `${S.vacuum ? 'Sauger' : 'Hand'} voll (${fmtInt(S.carry)}) · ${!S.vacuum && S.ownVacuum && S.vacuumCap > h.n ? 'Mausrad: Staubsauger · ' : ''}${ripHint()}`;
      if (events.cur && events.cur.type === 'gold' && events.cur.shelf === t.idx) return `✨ GOLDENES REGAL: noch ${fmtInt(events.cur.n)} goldene Packs (${S.goldMult.toLocaleString('de-DE', { maximumFractionDigits: 1 })}-facher Wert)`;
      if (S.vacuum) return `Gedrückt halten: saugen (${fmtInt(S.vacuumRate)}/s) · ${fmtInt(n)} im Regal`;
      if (S.mech) return `Mechanische Hand nimmt nichts auf · Mausrad: Hand oder Staubsauger${h.n ? ' · ' + ripHint() : ''}`;
      return `Klick: ${fmtInt(Math.min(S.grab, n, S.carry - h.n))} Pack(s) nehmen · ${fmtInt(n)} im Regal${S.ownVacuum ? ' · Mausrad: Staubsauger' : ''}`;
    }
    case 'table':
      if (h.kind === 'packs') return `Klick: ${fmtInt(h.n)} Packs für die NPC-Öffner auf ${stationName(st, s)} legen`;
      if (s.queue > 0 && !h.kind) return S.mech ? `${fmtInt(s.queue)} Packs auf dem Tisch · Mausrad: Hand zum Nehmen` : `Klick: Packs vom Tisch nehmen (${fmtInt(s.queue)})`;
      return S.openers ? `${stationName(st, s)} – hier öffnen deine Helfer` : 'Öffnungstisch für NPC-Öffner (Helfer-Upgrades). Du öffnest Packs in der Hand.';
    case 'collector': {
      const out = belts.outBelts(s.id).length;
      if (h.kind === 'packs') return `Klick: ${fmtInt(h.n)} Packs in die Sammelstation legen`;
      if (s.queue > 0 && !h.kind) return `${S.mech ? 'Mausrad: Hand zum Nehmen' : `Klick: Packs nehmen (${fmtInt(s.queue)})`} · ${out}/3 Bänder · F: Förderband zu einem Tisch`;
      return `${stationName(st, s)} · ${fmtInt(s.queue)} Packs · ${out}/3 Bänder${out < 3 ? ' · F: Förderband zu einem Tisch' : ''}`;
    }
    case 'merger': {
      const ins = belts.inBelts(s.id).length, out = belts.outBelt(s.id);
      return `${stationName(st, s)} · ${ins}/3 Bänder rein · ${out ? 'Band raus läuft' : 'F: Förderband zum Fallrohr oder nächsten Merger'}${s.queue.n ? ` · ${fmtInt(s.queue.n)} Karten` : ''}`;
    }
    case 'tray': {
      const hint = belts.outBelt(s.id) ? 'Förderband läuft' : 'F: Förderband legen';
      if (!s.tray.n) return `Ablage leer · ${hint}`;
      const room = Math.min(s.tray.n, bagFree());
      if (!room) return `🎒 Rucksack voll – erst am Schacht verkaufen · ${fmtInt(s.tray.n)} Karten auf der Ablage · ${hint}`;
      return `Klick: ${fmtInt(room)} Karten in den Rucksack${room < s.tray.n ? ` (${fmtInt(s.tray.n - room)} passen nicht mehr)` : ''} · ${hint}`;
    }
    case 'grading':
      if (!S.grading) return 'Grading-Tisch gesperrt – im Upgrade-Menü (Graden) freischalten';
      if (releasable(st).n) return `Klick: ${fmtInt(releasable(st).n)} Karten aus dem Inventar zum Graden ablegen`;
      if (s.queue.n) return `Klick: ${fmtInt(Math.min(S.gradePerClick, s.queue.n))} Karten graden (${fmtInt(s.queue.n)} warten)`;
      return `${stationName(st, s)} – bring Karten aus deiner Tasche`;
    case 'graded':
      if (!s.graded.n) return `Noch keine fertigen Karten · ${belts.outBelt(s.id) ? 'Förderband läuft' : 'F: Förderband zum Fallrohr legen'}`;
      if (h.kind && h.kind !== 'graded') return 'Hände voll';
      return `Klick: ${fmtInt(s.graded.n)} fertige Karten nehmen → Schacht`;
    case 'chute': {
      const graded = h.kind === 'graded' ? h.value : 0;
      const rel = releasable(st);
      const n = (h.kind === 'graded' ? h.n : 0) + rel.n;
      const keep = rel.held ? ` (${fmtInt(rel.held)} bleiben fürs Album)` : '';
      if (!n) return rel.held ? `Fallrohr-Schacht · ${fmtInt(rel.held)} Karten hältst du fürs Album zurück [I]` : 'Fallrohr-Schacht – hier werden Karten zu Geld';
      const v = (graded + rel.v) * S.valueMult * bulkMult(n, S) * cashFactor(st.play.jokers, cashCtx(n, true));
      return `Klick: ${fmtInt(n)} Karten einwerfen für ${fmtMoney(v)}${hasLuck(st.play.jokers) ? ' (🎲 mal Glück!)' : ''}${keep}`;
    }
    case 'wheel': {
      const ev = events.cur; if (!ev || ev.type !== 'wheel' || ev.spin > 0 || ev.turns >= WHEEL_TURNS) return '';
      return ev.turns ? `Klick: nochmal drehen für ${fmtMoney(wheelCost())}` : 'Klick: Glücksrad drehen (gratis)';
    }
    case 'amok':
      return 'Klick: festhalten!';
    case 'boss':
      if (events.boss && events.boss.armor) return `Panzer: Ring treffen · noch ${events.boss.armor}`;
      return `Halten: aufreißen · Ring = 3-fach · ${Math.ceil((events.boss ? events.boss.share : 0) * 100)} %`;
    case 'terminal':
      return 'Klick: Upgrade-Menü öffnen';
    case 'cat':
      if (events.cur && events.cur.type === 'gift') return `Klick: ${CAT_NAME} streicheln und das Geschenk auspacken 🎁`;
      return amb.catState === 'sleep' ? `${CAT_NAME}, die Ladenkatze (schläft) · Klick: streicheln` : amb.catState === 'pet' ? `${CAT_NAME} schnurrt … · Klick: weiter streicheln` : `${CAT_NAME}, die Ladenkatze · Klick: streicheln`;
    case 'door':
      if (st.reached > FLOOR || FLOOR > 0) return 'Klick: Treppenhaus – Etage wählen';
      return `Treppe zum ${nextName()} – öffnet bei ${sharePct()} (${fmtInt(Math.max(0, leftHere - (FLOOR_PACKS - neededHere())))} Packs fehlen)`;
    case 'agent': {
      const a = t.agent;
      const cur = stationById(st.crew[a.kind][a.slot]);
      return `${KIND_NAME[a.kind]} ${a.slot + 1} · ${cur ? stationName(st, cur) : 'Pause'} · Klick: anders zuweisen`;
    }
    default: return '';
  }
}

/** Aufgerissene Hülle fällt auf den Boden (nur Optik, wird nicht gespeichert). */
function dropWrapper(x, z, h) {
  const look = h && Array.isArray(h.look) && h.look.length ? h.look[h.look.length - 1][0] : Math.floor(Math.random() * 30);
  amb.litter(x + (Math.random() - 0.5) * 0.7, z + (Math.random() - 0.5) * 0.7, Math.floor(look / 3));
}
/** Packs in der Hand aufreißen: so viele, wie Hände/Messer/Greifarme gleichzeitig schaffen. */
function ripInHand(fromHold = false) {
  const h = st.hands;
  if (h.kind !== 'packs' || !h.n) { if (!fromHold) ui.sfx.nope(); return false; }
  // Mit dem Staubsauger wird nur eingesammelt, nicht geöffnet (Marius 2026-12-18)
  if (S.vacuum) { if (!fromHold) { ui.sfx.nope(); ui.toast('Mit dem Staubsauger kannst du nicht aufreißen: Mausrad oder Taste 1/3 für Hand oder mechanische Hand.'); } return false; }
  // Rucksack: nur so viele Packs aufreißen, wie Karten hineinpassen
  let room = packsRoom();
  if (room <= 0) { if (!fromHold) bagFullWarn(); else if (!st.inProgress.length) bagFullWarn(8000); return false; }
  let ripped = false;
  // Mechanische Hand: ein Zug reißt alle (bis mechCap) Packs auf einmal auf
  if (S.mech && !st.inProgress.some((e) => e.mech)) {
    const n = Math.min(S.mechCap, h.n, room);
    room -= n;
    const set = heldSet(h);
    h.n -= n; dropLook(h, n);
    st.inProgress.push({ t: S.mechTime, n, mech: true, set, ...goldOf(h, n) });
    ripped = true;
  }
  let slots = S.parallel - st.inProgress.filter((e) => !e.mech).length;
  while (slots-- > 0 && h.n > 0 && room > 0) {
    const n = Math.min(S.packsPerRip, h.n, room);
    room -= n;
    const set = heldSet(h);
    h.n -= n; dropLook(h, n);
    st.inProgress.push({ t: S.openTime, n, set, ...goldOf(h, n) });
    ripped = true;
  }
  if (!ripped) return false;
  dropWrapper(player.pos.x - Math.sin(player.yaw) * 0.6, player.pos.z - Math.cos(player.yaw) * 0.6, h);
  if (!h.n) clearHands();
  if (!quiet) ui.sfx.rip(comboN);
  return true;
}

/** Goldene Packs (Goldenes Regal) liegen oben auf dem Stapel und werden zuerst aufgerissen. */
function goldOf(h, n) {
  const k = Math.min(n, h.gold || 0);
  if (!k) return null;
  h.gold -= k;
  return { gold: k };
}

// Aussehen der Packs in der Hand: h.look = [[Material-Index, Anzahl], …] in der Reihenfolge, in der sie
// genommen wurden (unten zuerst). Reine Zahlen, damit der Spielstand JSON bleibt.
const LOOK_MAX = 24;
function addLook(h, tiles, n) {
  if (!tiles.length || n <= 0) return;
  if (!Array.isArray(h.look)) h.look = [];
  tiles.forEach((mi, j) => {
    const k = Math.round((n * (j + 1)) / tiles.length) - Math.round((n * j) / tiles.length);
    if (k <= 0) return;
    const last = h.look[h.look.length - 1];
    if (last && last[0] === mi) last[1] += k; else h.look.push([mi, k]);
  });
  // Liste klein halten: die beiden untersten Abschnitte zusammenlegen (der größere bestimmt das Motiv)
  while (h.look.length > LOOK_MAX) {
    const [a, b] = h.look.splice(0, 2);
    h.look.unshift([a[1] >= b[1] ? a[0] : b[0], a[1] + b[1]]);
  }
}
/** Magic-Set des obersten Packs in der Hand (Index in MSETS) oder null, wenn unbekannt. */
function heldSet(h) {
  if (!Array.isArray(h.look) || !h.look.length) return null;
  const si = Math.floor(h.look[h.look.length - 1][0] / VARIANTS) % FLOOR_SETS.length;
  return FLOOR_SETS[si] ?? null;
}
/** n Packs oben vom Stapel in der Hand nehmen (die zuletzt gegriffenen werden zuerst aufgerissen). */
function dropLook(h, n) {
  if (!Array.isArray(h.look)) return;
  while (n > 0 && h.look.length) {
    const last = h.look[h.look.length - 1];
    const k = Math.min(n, last[1]);
    last[1] -= k; n -= k;
    if (!last[1]) h.look.pop();
  }
}
/** Material für sichtbares Pack i von vis in der Hand: passend zu den gegriffenen Packs. */
function heldMaterial(h, i, vis) {
  const look = Array.isArray(h.look) ? h.look : null;
  const total = look ? look.reduce((a, e) => a + e[1], 0) : 0;
  if (!total) return packMaterial(i);
  // Packs ohne bekanntes Aussehen (z. B. vom Tisch zurückgenommen) liegen unten
  const n = Math.max(total, h.n);
  const pos = ((i + 0.5) * n) / vis - (n - total);
  if (pos < 0) return packMaterial(i);
  let acc = 0;
  for (const [mi, k] of look) { acc += k; if (pos < acc) return packMaterial(mi); }
  return packMaterial(look[look.length - 1][0]);
}

/** Mechanische Hand: reißt nur auf, nimmt keine Packs auf (Marius 2026-12-18). */
function mechNoGrab() { ui.sfx.nope(); ui.toast('Die mechanische Hand nimmt keine Packs auf: Mausrad oder Taste 1/2 für Hand oder Staubsauger.'); }

/** Packs vom Regal nehmen (Klick oder Staubsauger). */
function takeFromShelf(idx, want) {
  const h = st.hands;
  const n = st.shelves[idx];
  if (!n || (h.kind && h.kind !== 'packs') || h.n >= S.carry) return 0;
  const take = Math.max(0, Math.min(Math.floor(want), n, S.carry - h.n));
  if (!take) return 0;
  st.shelves[idx] -= take;
  if (h.kind !== 'packs') h.look = [];
  h.kind = 'packs'; h.n += take;
  addLook(h, shelfPackTiles(world.shelves[idx], n, n - take), take);
  const gold = events.takeGold(idx, take);
  if (gold) h.gold = (h.gold || 0) + gold;
  quest('grab', take);
  if (st.shelves[idx] === 0) { quest('shelf', 1); if (S.shelfMad) charge(S.shelfMad); }
  return take;
}

function interact(fromHold = false) {
  const t = look();
  const h = st.hands;
  // Ins Leere klicken reißt nichts mehr auf (Marius): Aufreißen nur mit R oder Rechtsklick
  if (!t) return false;
  const s = t.sid != null ? stationById(t.sid) : null;
  switch (t.kind) {
    case 'wheel':
      if (!fromHold) spinWheel();
      return false;
    case 'amok':
      return events.hitAmok();
    case 'boss':
      return events.hitBoss(targetPoint);
    case 'shelf': {
      if (S.vacuum) return false; // Sauger läuft kontinuierlich, siehe vacuumTick
      if (S.mech) { if (!fromHold) mechNoGrab(); return false; } // mechanische Hand öffnet nur
      const take = takeFromShelf(t.idx, S.grab);
      if (!take) { if (!fromHold) ui.sfx.nope(); return false; }
      ui.sfx.grab();
      ui.floatText(`+${fmtInt(take)} 📦`, window.innerWidth / 2, window.innerHeight / 2 - 40, 'pack');
      return true;
    }
    case 'table':
      if (h.kind === 'packs') {
        s.queue += h.n; clearHands(); ui.sfx.drop();
        return true;
      }
      if (!h.kind && s.queue > 0) {
        if (S.mech) { if (!fromHold) mechNoGrab(); return false; }
        const k = Math.min(s.queue, S.carry);
        s.queue -= k; h.kind = 'packs'; h.n = k; ui.sfx.grab();
        return true;
      }
      return false;
    case 'collector':
      if (h.kind === 'packs') { s.queue += h.n; clearHands(); ui.sfx.drop(); return true; }
      if (!h.kind && s.queue > 0) {
        if (S.mech) { if (!fromHold) mechNoGrab(); return false; }
        const k = Math.min(s.queue, S.carry);
        s.queue -= k; h.kind = 'packs'; h.n = k; ui.sfx.grab();
        return true;
      }
      return false;
    case 'tray': {
      if (!s.tray.n) return false;
      const room = Math.min(s.tray.n, bagFree());
      if (!room) { if (!fromHold) bagFullWarn(); return false; }
      mergePile(st.pocket, takePile(s.tray, room));
      ui.sfx.grab();
      return true;
    }
    case 'grading':
      if (!S.grading) { if (!fromHold) { ui.sfx.nope(); ui.toast('Den Grading-Tisch schaltest du im Upgrade-Menü frei.'); } return false; }
      if (releasable(st).n) {
        mergePile(s.queue, releasePocket(st)); ui.sfx.drop();
        return true;
      }
      if (s.queue.n) {
        const batch = takePile(s.queue, S.gradePerClick);
        const res = gradeBatch(s, batch);
        quest('grade', batch.n);
        ui.sfx.stamp();
        views.get(s.id).stamp.userData.hit = 0.25;
        const [x, y] = screenOf(views.get(s.id).group, 1.5);
        if (res.ten) achEvent(st, 'psa10');
        if (res.ten) ui.floatText(`PSA 10! ${'×' + S.tenMult.toFixed(2).replace('.', ',')}`, x, y - 30, 'big');
        ui.floatText(`Ø Note ${res.avg.toFixed(1)}`, x, y, 'grade');
        return true;
      }
      return false;
    case 'graded':
      if (!s.graded.n || (h.kind && h.kind !== 'graded')) return false;
      h.kind = 'graded'; h.n += s.graded.n; h.value += s.graded.value;
      s.graded = { n: 0, value: 0 };
      ui.sfx.grab();
      return true;
    case 'chute': {
      const rel = releasable(st);
      const n = (h.kind === 'graded' ? h.n : 0) + rel.n;
      if (!n) return false;
      const out = releasePocket(st);
      const v = (h.kind === 'graded' ? h.value : 0) + out.v;
      cashIn(n, v, true);
      if (h.kind === 'graded') clearHands();
      return true;
    }
    case 'terminal':
      if (!fromHold) toggleMenu(true);
      return false;
    case 'cat':
      if (fromHold) return false;
      quest('cat', 1);
      if (activeJokers(st.play.jokers).some((a) => a.j.id === 'katzenfreund')) { if (st.play.petted <= 0) ui.toast('🐈 Arti ist glücklich: 60 Sekunden lang sind Karten mehr wert', 'good'); st.play.petted = 60; }
      events.takeGift();
      // Streicheln: Arti schnurrt (läuft weiter, solange man nachstreichelt) und es steigen nur Herzen auf
      amb.petCat();
      achEvent(st, 'cat');
      ui.sfx.purr();
      for (let i = 0; i < 5; i++) setTimeout(() => ui.floatText(i % 3 === 1 ? '💕' : '❤', window.innerWidth / 2 + (Math.random() - 0.5) * 90, window.innerHeight / 2 - 20 - Math.random() * 30, 'heart'), i * 140);
      return false;
    case 'door':
      if (fromHold) return false;
      if (st.reached > FLOOR || FLOOR > 0) { ui.openTab('etagen'); toggleMenu(true); } else ui.toast(promptFor(t));
      return false;
    case 'agent':
      if (!fromHold) cycleAssign(t.agent);
      return false;
  }
  return false;
}

/** Staubsauger: solange die Maustaste am Regal gedrückt ist, fließen Packs in die Hand. */
let vacuumAcc = 0;
let vacuumFloat = 0;
function vacuumTick(dt, t) {
  if (!S.vacuum || !t || t.kind !== 'shelf') { vacuumAcc = 0; return; }
  sucking = 0.15;
  vacuumAcc += S.vacuumRate * dt;
  if (vacuumAcc < 1) return;
  const take = takeFromShelf(t.idx, vacuumAcc);
  vacuumAcc -= Math.floor(vacuumAcc);
  if (!take) return;
  vacuumFloat += take;
  const p = world.shelves[t.idx].front;
  for (let i = 0; i < Math.min(3, take); i++) {
    particles.spawn(new THREE.Vector3(p.x + (Math.random() - 0.5), 1 + Math.random(), p.z), 0x8a6cff,
      new THREE.Vector3((player.pos.x - p.x) * 1.5, 1, (player.pos.z - p.z) * 1.5), 0.5, 0.7);
  }
}

function clearHands() { st.hands = { kind: null, n: 0, value: 0 }; }

function gradeBatch(station, batch) {
  const g = gradePile(batch, S);
  station.graded.n += batch.n; station.graded.value += g.value;
  return g;
}

// ---------- Spielspaß-Schicht: MADNESS, Joker, Chef-Aufträge, Ereignisse (play.js, jokers.js, events.js, playui.js) ----------
let ripN = 0, ripAt = -1e9; // Risse in Folge (Serientäter, Auftrag „Serie“)
const tally = { earned: 0, packs: 0, helped: 0, t: 0, helperRate: 0 }; // seit der letzten Messung
const jokerSlots = () => slotsOf(st.reached, perkStats(st.perm).jokerSlots) + S.slotBonus;
const cashCtx = (n, byPlayer) => ({ fill: n / Math.max(1, S.bagCap), byPlayer, done: 1 - leftHere / FLOOR_PACKS, petted: st.play.petted > 0 });
/** Vergleichswert der Etage für Belohnungen am Anfang, wenn noch kaum Einnahmen gemessen sind. */
const floorPay = () => FLOORS[FLOOR].value;

/** MADNESS laden; meldet, sobald die Leiste voll ist. */
function charge(v) {
  if (!chargeMad(st.play, v, S.madFill) || quiet) return;
  ui.sfx.madReady();
  ui.toast('⚡ MADNESS ist bereit: V drücken!', 'good', 4000);
}
function goMad() {
  if (!startMad(st.play, S.madLen)) { ui.sfx.nope(); if (!(st.play.mad > 0)) ui.toast(`⚡ MADNESS lädt noch (${Math.floor(st.play.charge * 100)} %): Packs aufreißen und Treffer ziehen lädt sie auf`); return; }
  recompute();
  ui.sfx.madStart();
  playUi.setMad(true);
  audio.setTempo(1.22); audio.excite(1);
  kick(0.02, 0.6, 0.8);
  ui.banner('⚡ MADNESS! ⚡', `Alles ${String(MAD.speed).replace('.', ',')}-mal so schnell, Karten ×${S.madValue.toLocaleString('de-DE', { maximumFractionDigits: 1 })} wert. Reiß auf und wirf ein!`);
  achEvent(st, 'mad');
  quest('madness', 1);
}
function endMad() {
  st.play.mad = 0;
  recompute();
  playUi.setMad(false); audio.setTempo(1);
  ui.sfx.madEnd();
}

// Aufträge
const setOfShelf = (i) => FLOOR_SETS[i % FLOOR_SETS.length];
function questCtx() {
  const mixed = boosterOf(st, FLOOR).set === 'alle';
  const sets = mixed ? [...new Set(st.shelves.map((n, i) => (n > 0 && !scrapSet.has(i) ? setOfShelf(i) : -1)))].filter((x) => x != null && x >= 0) : [];
  return { p: st.play, S, floor: FLOOR, reached: st.reached, sets, setName: (i) => (MSETS[i] ? MSETS[i].name : '?'), money: fmtMoney,
    bagValue: S.bagCap / PACK_CARDS * packValue * S.valueMult / (st.play.mad > 0 ? S.madValue : 1), shelfPacks: shelfCap(FLOOR, 0), openers: S.openers, helperRate: tally.helperRate };
}
const textCtx = { setName: (i) => (MSETS[i] ? MSETS[i].name : '?'), money: fmtMoney };
/** Ereignis an die Aufträge melden; fertige sofort auszahlen. */
function quest(type, n, x) { for (const q of questEvent(st.play, type, n, x)) payQuest(q); }
function payQuest(q) {
  const text = questText(q, textCtx);
  const r = settleQuest(st.play, q, S, floorPay());
  st.money += r.pay;
  fillQuests(questCtx());
  if (!q.tut) { achEvent(st, 'quest'); st.play.charge = Math.min(1, st.play.mad > 0 ? 0 : st.play.charge + 0.08); }
  if (quiet) return;
  ui.sfx.quest();
  playUi.flashQuests();
  ui.toast(`✅ ${q.tut ? '' : 'Auftrag erledigt: '}${text.replace(/ \(.*\)$/, '')} · +${fmtMoney(r.pay)}`, 'good', 3200);
  if (r.draft) setTimeout(() => ui.banner(q.tut ? '🃏 Dein erster Joker!' : '🃏 Joker-Draft!', q.tut ? 'Drück C und wähl 1 aus 3 Karten. Joker ändern die Regeln bis zum Schichtende. Ab jetzt gibt dir der Chef Aufträge, und im Laden passiert ab und zu etwas Besonderes.' : 'Der Chef ist zufrieden. Drück C und wähl 1 aus 3 Jokern.'), 500);
}

/** Selbst geöffnete Packs: Aufträge, MADNESS, goldene Packs. */
function openedByHand(n, packSet, opened, all, scale, gold) {
  tally.packs += n;
  quest('open', n);
  if (packSet != null) quest('set', n, { set: packSet });
  quest('streak', ripN);
  const m = all.reduce((a, c) => a + (c.r === 'M' ? 1 : 0), 0);
  if (m) quest('mythic', Math.round(m * scale));
  if (quiet) return;
  let top = 0;
  for (const cards of opened) top = Math.max(top, hype.tierOf(cards, S));
  if (top >= 2) {
    if (st.play.mad > 0) extendMad(st.play);
    else if (gate('madTier' + top, 4)) charge([0, 0, 0.02, 0.05, 0.12, 0.25][top]);
  }
  if (gold) { ui.floatText(`✨ GOLD ×${S.goldMult.toLocaleString('de-DE', { maximumFractionDigits: 1 })}`, window.innerWidth / 2, window.innerHeight / 2 - 110, 'gold'); achEvent(st, 'gold', gold); }
}
/** Selbst eingeworfen: Aufträge, voller Rucksack lädt MADNESS, Ergebnis von „Alles oder Nichts“ zeigen. */
function thrown(n, v, c) {
  quest('cash', 1);
  quest('haul', v);
  if (st.play.mad > 0) quest('madhaul', 1);
  else if (c.fill >= 0.8) charge(0.06);
  if (quiet || c.roll == null) return;
  const win = c.roll < 0.5;
  setTimeout(() => ui.floatText(win ? '🎲 VOLLTREFFER!' : '🎲 Pech: nur die Hälfte', window.innerWidth / 2, window.innerHeight / 2 - 120, win ? 'gold' : 'grade'), 250);
  if (win) ui.sfx.rare(); else ui.sfx.nope();
}

// Joker-Menü [C]
let jokerOpen = false;
function toggleJoker(force) {
  if (st.shiftPending && !resetting) return;
  const want = force ?? !jokerOpen;
  if (want && (albumOpen || cheatOpen || achOpen || shiftOpen || (menuOpen && !jokerOpen) || build.active)) return;
  if (want) nextOffer();
  jokerOpen = want; menuOpen = want;
  document.getElementById('joker').classList.toggle('show', want);
  if (want) { playUi.refresh(); renderJoker(); if (locked) document.exitPointerLock(); }
  else if (started) requestLock();
}
/** Nächsten offenen Draft auslegen (Boss-Beute zuerst). Sind alle Joker auf höchster Stufe, gibt es Geld statt Karten. */
function nextOffer() {
  const p = st.play;
  while (!p.mottoOffer && !p.offer && (p.drafts > 0 || p.bossDrafts > 0)) {
    const boss = p.bossDrafts > 0;
    if (boss) p.bossDrafts--; else p.drafts--;
    const ids = rollOffer(p.jokers, { boss, slots: jokerSlots(), grading: S.grading, n: S.draftCards });
    if (ids.length) p.offer = { ids, boss }; else { st.money += skipPay(); ui.toast(`Alle Joker sind ausgereizt: stattdessen +${fmtMoney(skipPay())}`, 'good'); }
    p.rerolls = 0;
  }
}
const skipPay = () => worth(st.play, 150, floorPay());
const rerollCost = () => (st.play.rerolls < S.freeRolls ? 0 : worth(st.play, 45, floorPay()) * 2 ** (st.play.rerolls - S.freeRolls));
function rerollDraft() {
  const p = st.play, cost = rerollCost();
  if (!p.offer || p.mottoOffer || st.money < cost) { ui.sfx.nope(); return; }
  st.money -= cost; p.rerolls++;
  p.offer.ids = rollOffer(p.jokers, { boss: p.offer.boss, slots: jokerSlots(), grading: S.grading, n: S.draftCards });
  ui.sfx.card(); playUi.refresh(); renderJoker();
}
function afterDraft() {
  st.play.offer = null;
  nextOffer(); recompute(); ui.refreshMenu(); doSave();
  if (st.play.offer) { playUi.refresh(); renderJoker(); } else toggleJoker(false);
}
/** Neu gefundene Kombos merken und feiern. */
function checkCombos() {
  if (!st.combos || typeof st.combos !== 'object') st.combos = {};
  for (const c of combosOf(st.play.jokers)) {
    if (st.play.shownCombos && st.play.shownCombos.includes(c.id)) continue;
    st.play.shownCombos = [...(st.play.shownCombos || []), c.id];
    const fresh = !st.combos[c.id];
    st.combos[c.id] = 1;
    ui.sfx.rare();
    setTimeout(() => ui.banner(`${c.icon} Kombo: ${c.name}!`, `${c.desc}${fresh ? ` · Kombo ${Object.keys(st.combos).length} von ${COMBOS.length} gefunden` : ''}`), 400);
  }
}
function pickMotto(k) {
  const p = st.play, m = p.mottoOffer && mottoById[p.mottoOffer[k]];
  if (!m) return;
  p.motto = m.id; p.mottoOffer = null;
  if (m.id === 'party') p.drafts++;
  ui.sfx.unlock();
  ui.toast(`${m.icon} Motto: ${m.name} · ${m.plus}`, 'good', 5000);
  nextOffer(); recompute(); ui.refreshMenu(); doSave();
  if (p.offer) { playUi.refresh(); renderJoker(); } else toggleJoker(false);
}
function renderJoker() {
  const cost = rerollCost();
  playUi.renderMenu({ p: st.play, slots: jokerSlots(), ctx: textCtx, reroll: { cost, ok: st.money >= cost }, skip: skipPay(), money: fmtMoney, rule: FLOOR_RULES[FLOOR], combos: st.combos || {} });
}
playUi.initPlayUi({
  motto: (k) => pickMotto(k),
  close: () => toggleJoker(false),
  redraw: () => renderJoker(),
  pick: (k, replace) => {
    const p = st.play, id = p.offer && p.offer.ids[k];
    const how = id && takeJoker(p.jokers, id, jokerSlots(), replace);
    if (!how) { ui.sfx.nope(); return; }
    const j = jokerById[id], own = p.jokers.find((e) => e.id === id);
    ui.sfx.unlock();
    ui.toast(`${j.icon} ${j.name}${how === 'up' ? ` steigt auf Stufe ${own.l}` : ' ist jetzt dein Joker'}`, 'good', 3500);
    if (p.jokers.length >= 5) achEvent(st, 'joker5');
    if (own.l >= 5) achEvent(st, 'jokermax');
    checkCombos();
    afterDraft();
  },
  reroll: rerollDraft,
  skip: () => { st.money += skipPay(); ui.sfx.coin(); afterDraft(); },
  move: (i, dir) => {
    const l = st.play.jokers, k = i + dir;
    if (k < 0 || k >= l.length) return;
    [l[i], l[k]] = [l[k], l[i]];
    ui.sfx.card(); recompute(); renderJoker();
  },
  swap: (id) => {
    const p = st.play, i = p.quests.findIndex((q) => q.id === id);
    if (i < 0 || p.quests[i].tut) return;
    p.quests[i] = rollQuest(questCtx());
    ui.sfx.card(); renderJoker();
  },
  tapDraft: () => { if (started && !menuOpen) toggleJoker(true); },
  tapMad: () => { if (started && !menuOpen) goMad(); },
});
function skipTutorial() { const p = st.play; if (p.tut < TUTORIAL.length) { p.tut = TUTORIAL.length; p.quests = []; fillQuests(questCtx()); } }

// Ereignisse in der Halle
const EVENT_TEXT = {
  gold: ['✨ Goldenes Regal!', 'Irgendwo leuchtet ein Regal. Folge dem Pfeil: goldene Packs sind ein Vielfaches wert!'],
  rain: ['🌧️ Kartenregen!', 'Wertvolle Karten liegen im Gang. Lauf drüber und sammle sie ein, alle zusammen geben einen Bonus!'],
  luck: ['🍀 Glücksstunde!', 'Für kurze Zeit doppeltes Glück bei allem, was du selbst aufreißt.'],
  wheel: ['🎡 Glücksrad!', 'Irgendwo in der Halle steht ein Glücksrad. Die erste Drehung ist gratis!'],
  amok: ['🚨 Roboter dreht durch!', 'Ein Regal-Roboter rast durch die Halle und wirft mit Karten. Renn hinterher und erwisch ihn dreimal!'],
  gift: ['🎁 Arti hat was gefunden!', 'Die Ladenkatze trägt ein Geschenk herum. Finde und streichle sie!'],
};
const eventPay = (secs) => Math.round(worth(st.play, secs, floorPay()) * S.eventPay);
const WHEEL_TURNS = 4;
/** Erste Drehung gratis, danach wird es jedes Mal teurer. */
const wheelCost = () => { const n = events.cur ? events.cur.turns : 0; return n ? worth(st.play, 60, floorPay()) * 2 ** (n - 1) : 0; };
function spinWheel() {
  const ev = events.cur;
  if (!ev || ev.type !== 'wheel' || ev.spin > 0 || ev.turns >= WHEEL_TURNS) return;
  const cost = wheelCost();
  if (st.money < cost) { ui.sfx.nope(); ui.toast(`Noch eine Drehung kostet ${fmtMoney(cost)}`); return; }
  if (events.spinWheel()) { st.money -= cost; ui.sfx.event(); }
}
function startTurbo() { st.play.turbo = TURBO_SECS; recompute(); }
const events = createEvents({
  scene, nav, cat: amb.cat, hits: world.hits, player,
  floor: FLOOR, burst: (pos, n, hex, speed) => burst(pos, n, hex, speed),
  st: () => st, S: () => S, shelfUsable: (i) => !scrapSet.has(i), colliders: () => colliders,
  onStart: (type) => { ui.sfx.event(); ui.banner(...EVENT_TEXT[type]); if (type === 'gold') achEvent(st, 'golds'); },
  onLuck: (secs) => { st.play.luck = secs; },
  onEnd: (type, done) => {
    st.play.nextEvent = 100 + Math.random() * 70;
    if (type === 'gold' && done) ui.toast('✨ Das goldene Regal ist geplündert!', 'good');
  },
  onRainCard: (got, all, pos) => {
    const v = eventPay(4);
    st.money += v; charge(0.02);
    ui.sfx.pick(got);
    ui.floatText(`+${fmtMoney(v)}`, window.innerWidth / 2, window.innerHeight / 2 - 50, 'money');
    burst(pos, 6, 0xffcf40, 2);
  },
  onRainDone: () => {
    const v = eventPay(45);
    st.money += v; charge(0.2); achEvent(st, 'rain');
    ui.sfx.quest();
    ui.toast(`🌧️ Alle Karten eingesammelt! Bonus: +${fmtMoney(v)}`, 'good', 4000);
  },
  onTick: () => { if (gate('wheeltick', 0.05)) ui.sfx.card(); },
  onWheel: (id) => {
    const p = st.play, pay = (secs) => { const v = eventPay(secs); st.money += v; return fmtMoney(v); };
    const again = () => (events.cur && events.cur.turns < WHEEL_TURNS ? ` · Nochmal drehen für ${fmtMoney(wheelCost())}?` : '');
    let head = '', text = '';
    if (id === 'cash') { head = '💵 Kleiner Gewinn'; text = `+${pay(60)}`; }
    else if (id === 'big') { head = '💰 Großer Gewinn!'; text = `+${pay(180)}`; }
    else if (id === 'jackpot') { head = '👑 JACKPOT!!!'; text = `+${pay(600)}`; achEvent(st, 'wheeljack'); ui.sfx.boom(); kick(0.04, 1, 1); for (let i = 0; i < 50; i++) burstCard(new THREE.Vector3(events.cur.x, 1.8, events.cur.z), 0xffd23f); }
    else if (id === 'mad') { if (p.mad > 0) p.mad += 8; else p.charge = 1; head = '⚡ Voll geladen!'; text = p.mad > 0 ? 'MADNESS geht 8 Sekunden länger' : 'MADNESS ist bereit: V drücken!'; }
    else if (id === 'joker') { p.drafts++; head = '🃏 Joker-Draft!'; text = 'Drück C und wähl eine Karte'; }
    else if (id === 'turbo') { startTurbo(); head = '🤖 Helfer-Turbo!'; text = `Alle Helfer ${TURBO_SECS} Sekunden lang doppelt so schnell`; }
    else if (id === 'luck') { p.luck = Math.max(p.luck, 45); head = '🍀 Glücksstunde!'; text = '45 Sekunden doppeltes Glück beim Aufreißen'; }
    else { head = '💩 Niete'; text = 'Das Rad lacht dich aus'; }
    if (id === 'none') ui.sfx.nope(); else ui.sfx.quest();
    ui.banner(head, text + again());
    if (events.cur && events.cur.turns >= WHEEL_TURNS) setTimeout(() => { if (events.cur && events.cur.type === 'wheel') events.end(true); }, 1500);
    else if (events.cur) events.cur.left = Math.max(events.cur.left, 20);
    doSave();
  },
  onAmokHit: (left, pos) => {
    ui.sfx.bossHit(true); kick(0.012, 0.25, 0.3);
    for (let i = 0; i < 14; i++) burstCard(pos, COLORS[i % COLORS.length].hex);
    ui.floatText(left === 1 ? 'Noch einmal!' : `Noch ${left}-mal!`, window.innerWidth / 2, window.innerHeight / 2 - 60, 'crit');
  },
  onAmokDone: (pos) => {
    const v = eventPay(90);
    st.money += v; charge(0.3); achEvent(st, 'amok');
    for (let i = 0; i < 40; i++) burstCard(pos, COLORS[i % COLORS.length].hex);
    burst(pos, 30, 0xffe066, 4, true);
    ui.sfx.quest(); kick(0.03, 0.8, 0.7);
    const helpers = agents.length > 0;
    if (helpers) startTurbo();
    ui.banner('🔧 Eingefangen!', `+${fmtMoney(v)}${helpers ? `, und vor Schreck arbeiten alle Helfer ${TURBO_SECS} Sekunden doppelt so schnell` : ''}`);
  },
  onGift: () => {
    const p = st.play, r = Math.random();
    burst(new THREE.Vector3(amb.cat.position.x, 0.8, amb.cat.position.z), 24, 0xff7ac8, 2.5);
    ui.sfx.quest();
    if (r < 0.12) { p.drafts++; ui.banner('🎁 Ein Joker-Draft!', 'Arti hat Geschmack. Drück C und such dir eine Karte aus.'); }
    else if (r < 0.4 && !(p.mad > 0)) { p.charge = 1; ui.sfx.madReady(); ui.banner('🎁 Katzenminze!', 'MADNESS ist voll geladen. Drück V!'); }
    else { const v = eventPay(100); st.money += v; ui.banner('🎁 Ein Bündel Scheine!', `Woher hat sie das bloß? +${fmtMoney(v)}`); }
  },
  onBossHit: (weak, share, pos, x = {}) => {
    ui.sfx.bossHit(weak);
    if (x.gold && gate('bossgold', 0.13)) { const v = eventPay(weak ? 1.5 : 0.6); st.money += v; ui.floatText(`+${fmtMoney(v)}`, window.innerWidth / 2 + (Math.random() - 0.5) * 160, window.innerHeight / 2 - 60, 'money'); }
    if (x.armor != null) {
      if (weak) { ui.floatText(x.armor ? `🛡️ noch ${x.armor}` : '🛡️ PANZER WEG!', window.innerWidth / 2, window.innerHeight / 2 - 60, 'crit'); burst(pos, 8, 0xc4ccd8, 3); }
      return;
    }
    if (navigator.vibrate && TOUCH) navigator.vibrate(weak ? 25 : 10);
    if (weak) { ui.floatText('×3', window.innerWidth / 2 + (Math.random() - 0.5) * 80, window.innerHeight / 2 - 40, 'crit'); kick(0.008, 0.15, 0.12); }
    burst(pos, weak ? 5 : 2, weak ? 0xff5df0 : 0xfbf7ee, 2.4);
    if (gate('bossRip', 0.5)) dropWrapper(player.pos.x, player.pos.z, null);
  },
  onBossDone: (secs, pos, kind) => {
    achEvent(st, `bossk${kind}`);
    const p = st.play, fast = secs < 16;
    p.boss = Math.max(0, p.boss - 1); p.bossDrafts++;
    if (!(p.mad > 0)) p.charge = 1;
    const v = eventPay(fast ? 240 : 150);
    st.money += v;
    achEvent(st, 'boss'); if (fast) achEvent(st, 'bossfast');
    ui.sfx.boom();
    for (let i = 0; i < 60; i++) burstCard(pos, COLORS[i % COLORS.length].hex);
    burst(pos, 60, 0xffe066, 5, true);
    kick(0.05, 1.2, 1);
    forceTier = Math.random() < 0.15 ? 5 : 4; finishOpen(null, 1); forceTier = null;
    setTimeout(() => ui.banner(fast ? '💥 Blitz-Riss!' : '💥 Riesen-Booster geknackt!', `+${fmtMoney(v)}, MADNESS voll und ein Draft mit selteneren Jokern: C`), 1800);
    doSave();
  },
});

let markTimer = 0;
/** Läuft jedes Bild mit, solange gespielt wird: Zeiten, Messung, Drafts für Etagen-Fortschritt, nächstes Ereignis. */
function playTick(dt) {
  const p = st.play;
  if (!started) return;
  const ripping = st.inProgress.length > 0 || performance.now() - ripAt < 700;
  // Laden: selbst aufreißen füllt die Leiste in gut einer Minute, Helfer tröpfeln
  charge(dt * (ripping ? 0.014 : 0) + (tally.helperRate > 0 ? dt * S.helperMad : 0));
  if (p.mad > 0) { p.mad -= dt; audio.excite(1); if (p.mad <= 0) endMad(); }
  if (p.turbo > 0) { p.turbo = Math.max(0, p.turbo - dt); if (!p.turbo) { recompute(); ui.toast('🤖 Helfer-Turbo vorbei'); } }
  if (p.luck > 0) p.luck = Math.max(0, p.luck - dt);
  if (p.petted > 0) p.petted = Math.max(0, p.petted - dt);
  playUi.setLuck(p.luck > 0);
  tally.t += dt;
  if (tally.t >= 1) {
    measure(p, tally.t, tally.earned, tally.packs);
    tally.helperRate += (tally.helped / tally.t - tally.helperRate) * (1 - Math.exp(-tally.t / 60));
    tally.earned = tally.packs = tally.helped = tally.t = 0;
  }
  if (menuOpen || p.tut < TUTORIAL.length) return;
  markTimer -= dt;
  if (markTimer <= 0) {
    markTimer = 1;
    const m = claimMarks(p, FLOOR, 1 - leftHere / FLOOR_PACKS);
    if (m.drafts) { p.drafts += m.drafts; ui.sfx.card(); ui.toast('🃏 Etagen-Fortschritt: Joker-Draft bereit [C]', 'good', 4000); }
    if (m.bosses) { p.boss += m.bosses; }
    if (p.boss > 0 && !events.boss) { const k = BOSS_KINDS[FLOOR] || BOSS_KINDS[0]; events.spawnBoss(); ui.sfx.event(); ui.banner(`📦 ${k.name}!`, k.text); }
    if (FLOOR > (p.mottoFloor || 0)) { p.mottoFloor = FLOOR; p.mottoOffer = rollMottos(p); ui.sfx.card(); ui.toast('📜 Neue Etage, neues Motto: Drück C und wähl eine Spielregel', 'good', 6000); }
  }
  if (!events.cur) {
    p.nextEvent -= dt * S.eventRate;
    if (p.nextEvent <= 0) { p.nextEvent = 20; events.start(); }
  }
}

/** Was der Wegweiser oben links zeigt: Ereignis, Riesen-Booster, Einführung oder das Regal für einen Set-Auftrag. */
function tracker() {
  const p = st.play, ev = events.cur;
  const to = (x, z) => ({ angle: Math.atan2(x - player.pos.x, -(z - player.pos.z)) + player.yaw, m: Math.round(Math.hypot(x - player.pos.x, z - player.pos.z)) });
  if (ev) {
    const secs = `${Math.ceil(ev.left)} s`, share = ev.left / ev.total;
    if (ev.type === 'gold') { const d = to(ev.x, ev.z); return { icon: '✨', title: 'Goldenes Regal', sub: `${d.m} m · noch ${fmtInt(ev.n)} Packs · ${secs}`, angle: d.angle, share, cls: '#ffd23f' }; }
    if (ev.type === 'gift') { const d = to(amb.cat.position.x, amb.cat.position.z); return { icon: '🎁', title: 'Artis Geschenk', sub: `Streicheln! ${d.m} m · ${secs}`, angle: d.angle, share, cls: '#ffc2e2' }; }
    if (ev.type === 'luck') return { icon: '🍀', title: 'Glücksstunde', sub: `Doppeltes Glück beim Aufreißen · ${secs}`, angle: null, share, cls: '#b8f5bf' };
    if (ev.type === 'wheel') { const d = to(ev.x, ev.z); return { icon: '🎡', title: 'Glücksrad', sub: ev.spin > 0 ? 'Es dreht sich …' : `${ev.turns ? 'Nochmal drehen?' : 'Eine Drehung gratis!'} ${d.m} m · ${secs}`, angle: d.angle, share, cls: '#e8d1ff' }; }
    if (ev.type === 'amok') { const d = to(ev.x, ev.z); return { icon: '🚨', title: 'Roboter dreht durch', sub: `Noch ${ev.hp}-mal erwischen · ${d.m} m · ${secs}`, angle: d.angle, share, cls: '#ffc0b0' }; }
    let best = null;
    for (const c of ev.cards) if (c.on) { const d = to(c.x, c.z); if (!best || d.m < best.m) best = d; }
    return { icon: '🌧️', title: 'Kartenregen', sub: `${ev.got}/${ev.all} eingesammelt · ${secs}`, angle: best && best.angle, share, cls: '#ffe9a3' };
  }
  if (p.turbo > 0 && !events.boss) return { icon: '🤖', title: 'Helfer-Turbo', sub: `Alle Helfer doppelt so schnell · ${Math.ceil(p.turbo)} s`, angle: null, share: p.turbo / TURBO_SECS, cls: '#ffd9a0' };
  if (events.boss) { const b = events.boss, d = to(b.x, b.z); return { icon: '📦', title: b.name, sub: d.m > 5 ? `${d.m} m · reiß ihn auf!` : b.armor ? `${b.tip} (noch ${b.armor})` : b.kind === 2 ? 'Panzer ist ab, draufhalten!' : b.tip, angle: d.angle, share: b.share, cls: '#e2b8ff' }; }
  const nearest = (ok) => {
    let best = -1, bd = 1e9;
    st.shelves.forEach((n, i) => { if (!n || scrapSet.has(i) || !ok(i)) return; const f = world.shelves[i].front, d = Math.hypot(f.x - player.pos.x, f.z - player.pos.z); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  const q = p.quests[0];
  if (q && q.tut) {
    if (q.type === 'grab') { const i = nearest(() => true); if (i < 0) return null; const f = world.shelves[i].front, d = to(f.x, f.z); return { icon: '📦', title: 'Zum Regal', sub: `${d.m} m`, angle: d.angle, share: 0 }; }
    if (q.type === 'cash') { const d = to(CHUTE_DROP.x, CHUTE_DROP.z); return { icon: '💰', title: 'Zum Schacht', sub: `${d.m} m`, angle: d.angle, share: 0 }; }
    return null;
  }
  const sq = p.quests.find((y) => y.type === 'set');
  if (sq && st.hands.kind !== 'graded') {
    const i = nearest((k) => setOfShelf(k) === sq.set);
    if (i >= 0) { const f = world.shelves[i].front, d = to(f.x, f.z); return { icon: '🎯', title: MSETS[sq.set].name, sub: `nächstes Regal: ${d.m} m`, angle: d.angle, share: sq.have / sq.goal, cls: '#d6ecff' }; }
  }
  return null;
}
function playHud() {
  playUi.renderHud({ p: st.play, S, slots: jokerSlots(), ctx: textCtx, tracker: started ? tracker() : null, hide: !started || helpOn });
}

let quiet = false; // während Aufholen keine Effekte
let pipeTimer = 0;
/** Karten fliegen sichtbar in einem Bogen in die Öffnung des Fallrohrs. */
const CARD_COLORS = [0xfbf7ee, 0xfbf7ee, 0xd8f5d0, 0xffd54a, 0xc0c8d8, 0xff9a3c];
function throwCards(from, n) {
  const to = world.chute.mouth;
  const count = Math.min(14, 3 + Math.ceil(Math.sqrt(n)));
  for (let i = 0; i < count; i++) {
    const T = 0.55 + Math.random() * 0.35;
    const tx = to.x + (Math.random() - 0.5) * 1.6, ty = to.y + (Math.random() - 0.5) * 0.5, tz = to.z;
    const s = new THREE.Vector3(from.x + (Math.random() - 0.5) * 0.3, from.y + (Math.random() - 0.5) * 0.2, from.z + (Math.random() - 0.5) * 0.3);
    const v = new THREE.Vector3((tx - s.x) / T, (ty - s.y) / T + 2.5 * T, (tz - s.z) / T);
    setTimeout(() => particles.spawn(s, CARD_COLORS[i % CARD_COLORS.length], v, T, 1.4), i * 35);
  }
}

function cashIn(n, value, byPlayer, viaPipe = false, from = null) {
  const c = cashCtx(n, byPlayer);
  if (byPlayer && !viaPipe && hasLuck(st.play.jokers)) c.roll = Math.random();
  const v = value * S.valueMult * bulkMult(n, S) * cashFactor(st.play.jokers, c);
  st.money += v;
  st.stats.earned += v;
  tally.earned += v;
  if (byPlayer && !viaPipe) thrown(n, v, c);
  if (byPlayer) achEvent(st, 'throw', v, 'max');
  if (quiet) return;
  if (viaPipe) { // Rohrpost: leise, gedrosselt
    if (pipeTimer > 0) return;
    pipeTimer = 0.6;
  }
  // Reißwolf: vom Spieler laut, über Förderbänder leiser (und gedrosselt)
  audio.shred(n, byPlayer ? 1 : 0.55);
  ui.sfx.coin();
  world.chute.open = 1;
  if (amb) amb.tubeCards(n);
  const [x, y] = screenOf(world.chute.group, 3.2);
  ui.floatText(`+${fmtMoney(v)}`, x + (byPlayer ? 0 : (Math.random() - 0.5) * 60), y, 'money');
  if (viaPipe) { burst(world.chute.mouth, 6, 0xffe066, 1.5, true); return; }
  const src = from ? new THREE.Vector3(from.x, 1.3, from.z)
    : camera.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -0.35, 0)).addScaledVector(camera.getWorldDirection(new THREE.Vector3()), 0.5);
  throwCards(src, n);
  setTimeout(() => burst(world.chute.mouth, Math.min(10, 3 + n / 10), 0xffe066, 1.5, true), 700);
}

// Glücksdruck-Grenze: so viele Packs ohne Mythic, dann kommt eine sicher (Erwartung sonst ~8 Packs)
// Grundwert 30, das Meilenstein-Upgrade „Glücksdruck-Ventil“ senkt ihn (S.pity)
const pityAt = () => S.pity || 30;
let comboN = 0, comboAt = 0;
let forceTier = null; // nur Dev-Cheat
const TIER_HEX = [0xffffff, 0xffcf40, 0xff7a1a, 0xc23bff, 0xff5df0, 0xffe066];
/** 3D-Teil eines großen Treffers: Lichtblitz aus der Hand, Kamerastoß, Karten-/Münzfontäne. */
function bigMoment(tier) {
  if (tier < 1) return;
  handLight.color.setHex(TIER_HEX[tier]);
  handLightE = Math.min(1.6, 0.6 + tier * 0.22);
  kick([0, 0.004, 0.012, 0.022, 0.032, 0.045][tier], [0, 0.25, 0.45, 0.8, 1.1, 1.6][tier], [0, 0.15, 0.35, 0.6, 0.85, 1][tier]);
  if (tier >= 2) {
    // Funken-/Kartenfontäne ein Stück vor dem Spieler (nicht direkt vor der Linse)
    const dir = camera.getWorldDirection(new THREE.Vector3()); dir.y = 0; dir.normalize();
    const p = camera.getWorldPosition(new THREE.Vector3()).addScaledVector(dir, 2.2);
    p.y = 0.9;
    burst(p, [0, 0, 10, 22, 36, 60][tier], TIER_HEX[tier], 2.2, true, 0.35);
    if (tier >= 4) setTimeout(() => burst(p, 30, 0xffe066, 3, true, 0.3), 400);
  }
}

/** `n` Packs fertig geöffnet. Spieler-Karten (table = null) gehen in die Kartentasche, NPC-Karten in die Tisch-Ablage. */
/** Standardland aus dem Land-Platz: Design freischalten (st.lands), beim ersten Mal kurz melden. */
let landToastAt = 0;
function gotLand(i, byPlayer) {
  const l = MLANDS[i];
  if (!l) return;
  if (!st.lands || typeof st.lands !== 'object') st.lands = {};
  const fresh = !st.lands[l.key];
  st.lands[l.key] = (st.lands[l.key] || 0) + 1;
  if (fresh && byPlayer && performance.now() > landToastAt) {
    landToastAt = performance.now() + 4000;
    ui.toast(`🏞️ Neues Land-Design: ${l.name} (${MSETS[l.set].code}). Im Deckbau (L) wählbar.`, 'good');
  }
}
function finishOpen(table, n = 1, packSet = null, sample = 120, gold = 0) {
  const byPlayer = !table;
  if (byPlayer) { const now = performance.now(); ripN = now - ripAt < 4000 ? ripN + 1 : 1; ripAt = now; }
  // Joker und goldene Packs machen selbst geöffnete Karten wertvoller
  const factor = byPlayer ? openFactor(st.play.jokers, { rips: ripN }) * ((n - gold + gold * S.goldMult) / n) : 1;
  // Set des Packs: aus der Hand bekannt (Regal, von dem es kam), bei Öffnern am Tisch zufällig eins der Etage
  const withSet = (o) => (packSet != null && FLOOR_SETS.includes(packSet) ? { ...o, packSet } : o);
  let shown = null;
  const all = [];
  let god = false;
  let packs = n;
  if (n > 200) packs += Math.round(n * (S.bonusPack || 0));
  else for (let i = 0; i < n; i++) if (S.bonusPack && Math.random() < S.bonusPack) packs++;
  // Sehr viele Packs auf einmal (mechanische Hand, höhere Etagen): 120 Packs echt öffnen und hochrechnen
  const SAMPLE = sample;
  const scale = packs > SAMPLE ? packs / SAMPLE : 1;
  let pityHit = false;
  // Werte einmal vorbereiten statt je Pack: S hat über 100 Felder, das Kopieren kostete bei voller Automatisierung spürbar Zeit
  const normal = withSet(S);
  let luckyBase = null;
  const opened = [];
  for (let i = 0; i < Math.min(packs, SAMPLE); i++) {
    const lucky = st.streak > 0 || (byPlayer && st.play.luck > 0);
    if (lucky && st.streak > 0) st.streak--;
    // Glücksdruck: nach pityAt() Packs ohne Mythic/Special Art ist die nächste Rare sicher eine Mythic
    const forced = byPlayer && (st.dry || 0) >= pityAt();
    const base = lucky ? (luckyBase || (luckyBase = withSet(luckyStats(S)))) : normal;
    let cards = openPack(forced ? { ...base, mythic: 1 } : base);
    if (forceTier === 'multi' && i === 0) {
      const hits = (c) => c.filter((x) => x.r === 'R' || x.r === 'M' || x.r === 'S').length;
      for (let k = 0; k < 3000 && hits(cards) < 2; k++) cards = openPack(withSet({ ...S, bonusHit: 0.3 }));
    } else if (forceTier != null && i === 0) {
      const boost = [{ foil: 0, special: 0, mythic: 0, extraRare: 0, bonusHit: 0, godPack: 0 }, { foil: 0.5, extraRare: 0.5 }, { mythic: 1 }, { mythic: 1, foil: 0.9 }, { special: 1 }, { godPack: 1, special: 0.2 }][forceTier];
      for (let k = 0; k < 3000 && hype.tierOf(cards, S) !== forceTier; k++) cards = openPack(withSet({ ...S, ...boost }));
    }
    if (byPlayer) {
      if (cards.some((c) => c.r === 'M' || (c.r === 'S' && !c.k))) { if (forced) pityHit = true; st.dry = 0; } else st.dry = (st.dry || 0) + 1;
    }
    if (S.streak && cards.some((c) => c.r === 'M' || (c.r === 'S' && !c.k))) st.streak = S.streak;
    if (cards.god) god = true;
    if (factor !== 1) for (const c of cards) c.v *= factor;
    if (cards.land != null) gotLand(cards.land, byPlayer);
    all.push(...cards);
    if (byPlayer) opened.push(cards);
  }
  // Gezeigt wird ein echtes Pack (das zuletzt geöffnete), nicht das beste von vielen: sonst wäre beim
  // Massen-Öffnen jedes Mal ein Highlight zu sehen. Nur Legendär/Jackpot drängt sich immer nach vorn.
  // Treffer der übrigen Packs fasst eine kurze Meldung zusammen.
  let extraHits = null;
  if (byPlayer) {
    const tiers = opened.map((c) => hype.tierOf(c, S));
    let pick = opened.length - 1;
    tiers.forEach((t, i) => { if (t >= 4 && t > tiers[pick]) pick = i; });
    shown = opened[pick];
    if (opened.length > 1) {
      extraHits = [0, 0, 0, 0, 0, 0];
      tiers.forEach((t, i) => { if (i !== pick) extraHits[t]++; });
    }
  }
  // Spieler-Karten ins Inventar; aus NPC-Packs legen die Helfer fürs Album fehlende Karten beiseite
  let diverted = [];
  if (byPlayer) addToInventory(st, all);
  else { const rest = divertForAlbum(st, all); diverted = rest.diverted || []; addCards(table.tray, rest); }
  // Sehr viele Packs: Rest hochgerechnet als Stapel ohne Einzelnachweis (Bulk)
  if (scale > 1) {
    const into = byPlayer ? st.pocket : table.tray;
    into.n += Math.round(all.length * (scale - 1)); into.v += all.reduce((a, c) => a + c.v, 0) * (scale - 1);
  }
  st.stats.opened += n;
  if (byPlayer) openedByHand(n, packSet, opened, all, scale, gold); else { tally.helped += n; quest('helpers', n); }
  // Erfolge: besondere Momente zählen (nur echt geöffnete Packs, nicht die Hochrechnung)
  if (god) achEvent(st, 'god');
  if (byPlayer) {
    if (pityHit) achEvent(st, 'pity');
    for (const cards of opened) { const t = hype.tierOf(cards, S); if (t >= 3) achEvent(st, `tier${t}`); }
    if (st.money < 1 && all.some((c) => c.r === 'M' || c.r === 'S')) achEvent(st, 'broke');
    const h = new Date().getHours();
    if (h < 4) achEvent(st, 'night');
  }
  // Gesehen-Zähler (st.album): neue Karten merken. Ins Album legst du sie selbst über das Inventar.
  if (!st.album) st.album = {};
  const fresh = new Set();
  for (const c of all) {
    const key = albumKey(c);
    if (!st.album[key]) fresh.add(c);
    st.album[key] = (st.album[key] || 0) + (scale > 1 ? Math.max(1, Math.round(scale)) : 1);
  }
  if (quiet) return;
  if (packs > n && byPlayer) ui.floatText(`+${packs - n} Bonus-Pack!`, window.innerWidth / 2, window.innerHeight / 2 - 80, 'pack');
  // Helfer-Öffnungen: Rückmeldungen gedrosselt, sonst kommen bei voller Automatisierung Dutzende Banner, Töne und Partikel pro Sekunde
  if (god && !byPlayer) { if (gate('godBanner', 20)) { ui.banner('GÖTTERPACK!', 'Jede Karte in diesem Pack ist Rare oder besser.'); ui.sfx.mythic(); } }
  else if (god) ui.toast('GÖTTERPACK! Jede Karte ist Rare oder besser.', 'good');
  if (byPlayer) {
    // Combo: Packs kurz hintereinander
    const now = performance.now();
    comboN = now - comboAt < 2500 ? comboN + n : n;
    comboAt = now;
    achEvent(st, 'combo', comboN, 'max');
    const top = shown.reduce((a, b) => (b.v > a.v ? b : a));
    const record = st.stats.opened > 20 && top.v > (st.stats.bestPull || 0) && (top.r === 'M' || top.r === 'S');
    if (top.v > (st.stats.bestPull || 0)) st.stats.bestPull = top.v;
    const msgs = pityHit ? ['Glücksdruck entladen: Mythic garantiert!'] : [];
    let good = pityHit;
    if (st.noHype) {
      // Highlights aus (Einstellung): kein Karten-Fächer, keine Treffer-Anzeige, keine Serie, keine Kamera-Effekte.
      // Ein guter Treffer (ab Stufe 2) erscheint nur als Zeile in der Meldung.
      const t = hype.tierOf(shown, S);
      if (t >= 2) { msgs.push(`${hype.TIERS[t].name.replace('!', '')}: ${cardName(top)} · ${fmtMoney(top.v * S.valueMult)}${record ? ' · Rekord!' : ''}`); good = true; }
    } else {
      hype.combo(comboN);
      const fast = S.openTime < 0.35 || n > 1 || comboN >= 15;
      hype.reveal(shown, {
        fresh, s: S, fast, record, total: shown.reduce((a, c) => a + c.v, 0) * S.valueMult,
        onBig: (tier) => bigMoment(tier),
      });
    }
    hype.pity(st.dry || 0, pityAt(), st.stats.opened > 3);
    if (extraHits) {
      const parts = [5, 4, 3, 2].filter((t) => extraHits[t]).map((t) => `${extraHits[t]}× ${hype.TIERS[t].name.replace('!', '')}`);
      good = good || parts.length > 0;
      msgs.push(`Andere ${opened.length - 1} Packs${scale > 1 ? ' (Stichprobe)' : ''}: ${parts.length ? parts.join(', ') : 'nichts Besonderes'}`);
    }
    const other = [...fresh].filter((c) => st.noHype || !shown.includes(c));
    if (other.length) msgs.push(`Neue Karte: ${cardName(other.sort((a, b) => b.v - a.v)[0])}${other.length > 1 ? ` (+${other.length - 1})` : ''} · ins Album über Inventar [I]`);
    if (msgs.length) ui.toast(msgs.join(' · '), good ? 'good' : '');
  } else if (diverted.length) { if (gate('diverted', 2)) ui.toast(`Helfer legen neue Karte beiseite: ${cardName(diverted.slice().sort((a, b) => b.v - a.v)[0])}${diverted.length > 1 ? ` (+${diverted.length - 1})` : ''} · Inventar [I]`); }
  else if (gate('fx' + table.id, 0.15)) {
    const p = stationPoint(table, [0.2, 0.2], 1.3);
    for (const c of all.slice(0, 8)) burstCard(p, COLORS[c.c].hex);
    const best = all.reduce((a, b) => (b.v > a.v ? b : a));
    if ((best.r === 'M' || (best.r === 'S' && !best.k)) && gate('rare' + table.id, 0.6)) {
      const [x, y] = screenOf(views.get(table.id).group, 1.5);
      ui.floatText(best.r === 'S' ? 'SPECIAL ART!' : 'Mythic!', x, y, 'big');
      ui.sfx.rare();
    }
  }
}

/** Höchstens einmal pro sec Sekunden (je Schlüssel): für Töne und Effekte, die sehr oft ausgelöst werden können. */
const gateAt = new Map();
function gate(key, sec) {
  const now = performance.now();
  if ((gateAt.get(key) || 0) > now) return false;
  gateAt.set(key, now + sec * 1000);
  return true;
}

// ---------- Partikel ----------
const particles = makeParticleSystem();
function makeParticleSystem() {
  // Alle Partikel (Karten, Münzen) in einem InstancedMesh: ein Draw-Call statt einer pro Partikel
  const MAX = 300;
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.1, 0.14), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), MAX);
  im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
  im.count = 0; im.frustumCulled = false; im.raycast = () => {};
  scene.add(im);
  const pool = [];
  const col = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3();
  return {
    spawn(pos, hex, vel, life = 1, size = 1) {
      if (pool.length >= MAX) return;
      pool.push({ p: pos.clone(), v: vel.clone(), hex, life, age: 0, size, rx: 0, ry: 0 });
    },
    update(dt) {
      let k = 0;
      for (let i = 0; i < pool.length; i++) {
        const p = pool[i];
        p.age += dt;
        if (p.age > p.life) continue;
        p.v.y -= 5 * dt;
        p.p.addScaledVector(p.v, dt);
        p.rx += dt * 6; p.ry += dt * 4;
        q.setFromEuler(e.set(p.rx, p.ry, 0));
        m4.compose(p.p, q, sc.setScalar(p.size * Math.min(1, (1 - p.age / p.life) * 2)));
        im.setMatrixAt(k, m4);
        im.setColorAt(k, col.setHex(p.hex));
        pool[k++] = p;
      }
      pool.length = k;
      if (!k && !im.count) return;
      im.count = k;
      im.instanceMatrix.needsUpdate = true;
      im.instanceColor.needsUpdate = true;
    },
  };
}
function burstCard(pos, hex) {
  particles.spawn(pos, new THREE.Color(hex).getHex(), new THREE.Vector3((Math.random() - 0.5) * 2.5, 2 + Math.random() * 2, (Math.random() - 0.5) * 2.5), 0.9);
}
function burst(pos, n, hex, speed = 2, coin = false, size = coin ? 0.8 : 1) {
  for (let i = 0; i < n; i++) {
    particles.spawn(pos, hex, new THREE.Vector3((Math.random() - 0.5) * speed, 1.5 + Math.random() * speed, (Math.random() - 0.5) * speed), 0.8, size);
  }
}

// ---------- Helfer (NPCs und Roboter) ----------
// Jeder Helfer gehört zu einer Station (st.crew[art][nr] = Stations-ID, null = Pause).
// Öffner und Roboter arbeiten für Tische, Graderinnen und Schacht-Helfer für Grading-Stationen.
const agents = [];
const tmpV = new THREE.Vector3();
const CREW_TYPE = { robot: 'collector', opener: 'table', grader: 'grading' };
const SEATED = { opener: true, grader: true };
const agentHitGeo = new THREE.BoxGeometry(0.8, 1.9, 0.8);
const agentHitMat = new THREE.MeshBasicMaterial();

// Getragene Packs aller Helfer: ein gemeinsames InstancedMesh (siehe updateCarried), getragene Karten: ein Quader je Helfer
const CARRY_MAX = 600;
const carried = makePackInstances(CARRY_MAX);
scene.add(carried);
const cardBlockGeo = new THREE.BoxGeometry(0.12, 1, 0.17);
const cardBlockMat = { raw: toon(0xfffdf5), graded: toon(0xd8ffd0) };
function setCarry(agent, kind, n, look = agent.look) {
  const rig = agent.fig.userData.rig;
  const c = rig.carry;
  while (c.children.length) c.remove(c.children[0]);
  agent.carryTiles = null;
  rig.carrying = false;
  if (!n) return;
  rig.carrying = true;
  if (kind === 'packs') {
    const k = Math.min(6, n);
    agent.carryTiles = [];
    for (let i = 0; i < k; i++) agent.carryTiles.push(look && look.length ? look[i % look.length] : i);
  } else {
    const b = new THREE.Mesh(cardBlockGeo, kind === 'graded' ? cardBlockMat.graded : cardBlockMat.raw);
    b.scale.y = Math.min(0.2, 0.01 + n * 0.002);
    b.castShadow = true;
    c.add(b);
  }
}
const _cm = new THREE.Matrix4(), _cl = new THREE.Matrix4(), _crx = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
/** Getragene Packs an die Hände der Helfer setzen (einmal pro Bild). */
function updateCarried() {
  const tile = carried.geometry.attributes.aTile;
  const nTiles = packMaterialCount();
  let k = 0;
  for (const a of agents) {
    const t = a.carryTiles;
    if (!t || !a.fig.visible) continue;
    const c = a.fig.userData.rig.carry;
    c.updateWorldMatrix(true, false);
    for (let i = 0; i < t.length && k < CARRY_MAX; i++, k++) {
      _cl.makeTranslation(0, i * 0.037, 0).multiply(_crx);
      carried.setMatrixAt(k, _cm.multiplyMatrices(c.matrixWorld, _cl));
      tile.setX(k, t[i] % nTiles);
    }
  }
  if (k === 0 && carried.count === 0) return;
  carried.count = k;
  carried.instanceMatrix.needsUpdate = true;
  tile.needsUpdate = true;
}

const assigned = (kind, sid) => agents.filter((b) => b.kind === kind && st.crew[kind][b.slot] === sid);
function capacity(kind, s) {
  return SEATED[kind] ? STATION_TYPES[s.type].seats.length : Infinity;
}

/** Station mit dem meisten freien Platz für diese Helferart. */
function autoAssign(kind, exclude = null) {
  let best = null, bestFree = 0;
  for (const s of st.stations) {
    if (s.type !== CREW_TYPE[kind]) continue;
    const n = agents.filter((b) => b !== exclude && b.kind === kind && st.crew[kind][b.slot] === s.id).length;
    const cap = capacity(kind, s);
    const free = (cap === Infinity ? 1e6 : cap) - n; // Roboter: gleichmäßig auf die Sammelstationen verteilen
    if (free > bestFree) { bestFree = free; best = s.id; }
  }
  return best;
}

function assign(kind, slot, sid) {
  const a = agents.find((b) => b.kind === kind && b.slot === slot);
  if (!a) return;
  const s = sid != null ? stationById(sid) : null;
  if (s && st.crew[kind][slot] !== sid && assigned(kind, sid).length >= capacity(kind, s)) {
    ui.toast(`${stationName(st, s)} ist voll besetzt`); ui.sfx.nope(); return;
  }
  st.crew[kind][slot] = s ? s.id : null;
  releaseWork(a);
  a.phase = 'idle'; a.wait = 0;
  goTo(a, () => homeOf(a));
  if (!quiet) ui.toast(`${KIND_NAME[kind]} ${slot + 1} → ${s ? stationName(st, s) : 'Pause'}`, 'good');
}

/** Im Laden anklicken: zur nächsten passenden Station mit freiem Platz (danach Pause). */
function cycleAssign(a) {
  const opts = [...st.stations.filter((s) => s.type === CREW_TYPE[a.kind]).map((s) => s.id), null];
  const cur = st.crew[a.kind][a.slot] ?? null;
  let i = opts.indexOf(cur);
  for (let k = 0; k < opts.length; k++) {
    i = (i + 1) % opts.length;
    const sid = opts[i];
    if (sid === null) break;
    const s = stationById(sid);
    if (assigned(a.kind, sid).filter((b) => b !== a).length < capacity(a.kind, s)) break;
  }
  assign(a.kind, a.slot, opts[i]);
  ui.sfx.buy();
}

/** Zahlen der Helfer-Kette fürs Menü (chain.js): was schafft wer, wo klemmt es. */
function chainNow() {
  const of = (t) => st.stations.filter((s) => s.type === t);
  const col = of('collector'), tab = of('table'), gr = of('grading');
  // Weg der Roboter: das nächste volle Regal je Sammelstation, dazu etwas Umweg
  let dist = 0;
  for (const c of col) {
    let d = Infinity;
    world.shelves.forEach((s, i) => { if (st.shelves[i]) d = Math.min(d, Math.abs(s.front.x - c.x) + Math.abs(s.front.z - c.z)); });
    dist += (d === Infinity ? 0 : d) + 3;
  }
  const crew = (kind) => agents.filter((a) => a.kind === kind).length;
  return chainInfo(S, {
    robots: crew('robot'), openers: crew('opener'), graders: crew('grader'),
    tables: tab.length, gradings: gr.length, collectors: col.length, mergers: of('merger').length,
    fedTables: tab.filter((s) => belts.inBelts(s.id).length).length,
    looseTables: tab.filter((s) => !belts.outBelts(s.id).length).length, looseGradings: gr.filter((s) => !belts.outBelts(s.id).length).length,
  }, col.length ? dist / col.length : 20);
}
/** Für den Personal-Tab im Menü. */
function crewInfo() {
  const order = ['robot', 'opener', 'grader'];
  return agents.slice().sort((x, y) => order.indexOf(x.kind) - order.indexOf(y.kind) || x.slot - y.slot).map((a) => ({
    kind: a.kind, slot: a.slot, name: `${KIND_NAME[a.kind]} ${a.slot + 1}`,
    current: st.crew[a.kind][a.slot] ?? null,
    options: [
      ...st.stations.filter((s) => s.type === CREW_TYPE[a.kind]).map((s) => {
        const n = assigned(a.kind, s.id).filter((b) => b !== a).length;
        const cap = capacity(a.kind, s);
        return { id: s.id, label: stationName(st, s), full: n >= cap, info: cap === Infinity ? `${n + (st.crew[a.kind][a.slot] === s.id ? 1 : 0)}` : `${assigned(a.kind, s.id).length}/${cap}` };
      }),
      { id: null, label: 'Pause', full: false, info: '' },
    ],
  }));
}

function makeAgent(kind, slot) {
  const fig = kind === 'robot' ? makeRobot() : makePerson();
  const a = { kind, slot, fig, path: [], goalFn: null, wait: 0, carry: 0, carryCards: { n: 0, v: 0 }, carryValue: 0, work: 0, working: false, phase: 'idle' };
  const hit = new THREE.Mesh(agentHitGeo, agentHitMat);
  hit.visible = false; hit.position.y = 0.95; hit.userData = { kind: 'agent', agent: a };
  fig.add(hit);
  a.hit = hit;
  if (st.crew[kind][slot] === undefined) st.crew[kind][slot] = autoAssign(kind);
  // Neue Helfer kommen durch den Eingang vorne in den Laden
  fig.position.set(ENTRANCE.x + (Math.random() - 0.5) * 1.2, 0, ENTRANCE.z - 1.2);
  scene.add(fig);
  if (!quiet) burst(new THREE.Vector3(fig.position.x, 1.2, fig.position.z), 10, 0xffe066, 2);
  return a;
}

/** Stammplatz: Sitzplatz an der Station, Ablageplatz des Roboters, Pausenecke. */
function homeOf(a) {
  const s = stationById(st.crew[a.kind][a.slot]);
  const brk = () => new THREE.Vector3(BREAK_AREA.x + (a.slot % 4) * 0.8 - 1.2, 0, BREAK_AREA.z - Math.floor(a.slot / 4) * 0.8 - (a.kind === 'robot' ? 1.6 : 0));
  if (!s) return brk();
  const T = STATION_TYPES[s.type];
  if (SEATED[a.kind]) {
    const k = assigned(a.kind, s.id).sort((x, y) => x.slot - y.slot).indexOf(a);
    return k >= 0 && k < T.seats.length ? stationPoint(s, T.seats[k]) : brk();
  }
  const k = assigned(a.kind, s.id).sort((x, y) => x.slot - y.slot).indexOf(a);
  return stationPoint(s, [T.robotDrop[0] - (k % 3) * 0.6, T.robotDrop[1] + Math.floor(k / 3) * 0.6]);
}

function goTo(a, fn) {
  a.goalFn = fn;
  const g = fn();
  const pos = a.fig.position;
  a.path = nav.path(pos.x, pos.z, g.x, g.z).map((p) => new THREE.Vector3(p.x, 0, p.z));
}

function syncAgents() {
  const want = { robot: S.robots, opener: S.openers, grader: S.graders };
  for (const kind of Object.keys(want)) {
    const have = agents.filter((a) => a.kind === kind).length;
    for (let i = have; i < want[kind]; i++) {
      const a = makeAgent(kind, i);
      agents.push(a);
      hitList.push(a.hit);
      goTo(a, () => homeOf(a));
      if (st.crew[kind][i] == null && !quiet) {
        ui.toast(`${KIND_NAME[kind]} ${i + 1} hat keinen Platz – stell eine weitere Station auf [B]`);
      }
    }
  }
}

/** Neu aufgestellte Station: wartende Helfer ohne Platz bekommen sie. */
function fillNewStation() {
  // Ältere Spielstände: mehr Helfer an einer Station als Plätze (seit 2026-12-18 nur noch 2) → Überzählige suchen sich einen neuen Platz
  for (const a of agents) {
    const sid = st.crew[a.kind][a.slot];
    const s = sid != null ? stationById(sid) : null;
    if (s && assigned(a.kind, sid).indexOf(a) >= capacity(a.kind, s)) st.crew[a.kind][a.slot] = null;
  }
  for (const a of agents) {
    if (st.crew[a.kind][a.slot] == null || !stationById(st.crew[a.kind][a.slot])) {
      const sid = autoAssign(a.kind, a);
      if (sid != null) { st.crew[a.kind][a.slot] = sid; goTo(a, () => homeOf(a)); }
    }
  }
}

function resetAgents() {
  for (const a of agents) scene.remove(a.fig);
  agents.length = 0;
}

/** Was ein Helfer gerade hält, geht zurück an eine Station (beim Umsetzen und Speichern). */
function releaseWork(a, into = st) {
  const firstOf = (type) => into.stations.find((s) => s.type === type);
  const own = into.stations.find((s) => s.id === into.crew[a.kind][a.slot]);
  // ohne passende Station: Packs zurück ins Regal, Karten in die Kartentasche des Spielers
  const packsBack = (n) => {
    const t = own && own.type !== 'grading' ? own : firstOf(a.kind === 'robot' ? 'collector' : 'table');
    if (t) t.queue += n;
    else into.shelves[a.shelf ?? 0] += n;
  };
  if (a.kind === 'robot' && a.carry) packsBack(a.carry);
  if (a.kind === 'opener' && a.working) packsBack(a.packs || 1);
  const cardsTo = (type) => (own && own.type === type ? own : firstOf(type));
  if (a.kind === 'grader') {
    const g = cardsTo('grading');
    const q = g ? g.queue : into.pocket;
    q.n += a.carryCards.n; q.v += a.carryCards.v;
    if (a.working) { q.n += a.batch.n; q.v += a.batch.v; }
  }
  if (into !== st) return;
  a.carry = 0; a.carryValue = 0; a.carryCards = { n: 0, v: 0 }; a.batch = { n: 0, v: 0 }; a.working = false; a.raw = false;
  if (!quiet) setCarry(a, 'packs', 0);
}

function faceTowards(fig, x, z) {
  const dx = x - fig.position.x, dz = z - fig.position.z;
  if (dx * dx + dz * dz < 1e-6) return;
  const target = Math.atan2(dx, dz);
  let d = target - fig.rotation.y;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  fig.rotation.y += d * 0.25;
}

/** Einen Weg weitergehen. Rückgabe: Zeit, die nach der Ankunft übrig ist (0 = noch unterwegs). */
function step(a, dt) {
  const speed = (a.kind === 'robot' ? 2.6 * S.robotSpeed : 2.0) * S.npcSpeed;
  if (!a.path.length) return dt;
  // Übrige Strecke läuft am nächsten Wegpunkt weiter (sonst schafft ein schneller Helfer höchstens einen Wegpunkt pro Bild)
  let mv = speed * dt, p = null;
  while (a.path.length && mv > 0) {
    p = a.path[0];
    tmpV.set(p.x - a.fig.position.x, 0, p.z - a.fig.position.z);
    const d = tmpV.length();
    if (d <= mv) { a.fig.position.x = p.x; a.fig.position.z = p.z; a.path.shift(); mv -= d; if (!a.path.length) a.goalFn = null; }
    else { a.fig.position.addScaledVector(tmpV, mv / d); mv = 0; }
  }
  if (!quiet && p) faceTowards(a.fig, p.x, p.z);
  return mv / speed;
}

/** Ist der Helfer an seinem Stammplatz? Sonst hinlaufen. */
function atHome(a) {
  const h = homeOf(a);
  const p = a.fig.position;
  if (Math.hypot(h.x - p.x, h.z - p.z) > 0.15) { goTo(a, () => homeOf(a)); return false; }
  return true;
}

/**
 * Einen Schritt nachdenken und arbeiten. Rückgabe: Zeit, die davon übrig ist. updateAgents() macht damit im selben Bild
 * weiter: Sonst verliert ein schneller Helfer an jedem Übergang (fertig, nächstes Pack, loslaufen) ein ganzes Bild.
 */
function think(a, dt) {
  if (a.wait > 0) {
    const need = a.wait / S.npcSpeed;
    if (dt < need) { a.wait -= dt * S.npcSpeed; return 0; }
    a.wait = 0;
    return dt - need;
  }
  const own = stationById(st.crew[a.kind][a.slot]);
  switch (a.kind) {
    case 'robot': {
      if (a.phase === 'toShelf') {
        const n = st.shelves[a.shelf];
        if (!n) { a.phase = 'idle'; return dt; }
        const take = Math.min(n, robotLoad(S));
        a.look = shelfPackTiles(world.shelves[a.shelf], n, n - take, 6);
        st.shelves[a.shelf] -= take; a.carry = take;
        if (!quiet) setCarry(a, 'packs', take);
        a.wait = 0.6;
        a.phase = 'toTable';
        goTo(a, () => homeOf(a));
        return dt;
      }
      if (a.phase === 'toTable') {
        if (!own) { a.wait = 1; return 0; }
        own.queue += a.carry; a.carry = 0;
        if (!quiet) setCarry(a, 'packs', 0);
        a.wait = 0.4; a.phase = 'idle';
        return dt;
      }
      if (!own) { if (atHome(a)) a.wait = 1; return 0; }
      if (own.queue >= S.npcCap * Math.max(600, 9 * NPC.seats * S.npcSpeed * S.openerSpeed / NPC.openWork)) { if (atHome(a)) a.wait = 1; return 0; }
      // nächstgelegenes Regal mit Packs (verteilt nach Nummer, damit nicht alle zum selben fahren)
      const from = homeOf(a);
      let best = -1, bd = Infinity;
      world.shelves.forEach((s, i) => {
        if (!st.shelves[i]) return;
        const d = Math.hypot(s.front.x - from.x, s.front.z - from.z) + ((i + a.slot * 7) % 5) * 0.8;
        if (d < bd) { bd = d; best = i; }
      });
      if (best < 0) { a.wait = 2; return 0; }
      a.shelf = best;
      const f = world.shelves[best].front;
      goTo(a, () => new THREE.Vector3(f.x, 0, f.z));
      a.phase = 'toShelf';
      return dt;
    }
    case 'opener': {
      if (!own) { if (atHome(a)) a.wait = 1; return 0; }
      const rate = S.npcSpeed * S.openerSpeed;
      if (a.working) {
        const left = dt - a.work / rate;
        a.work -= dt * rate;
        if (a.work <= 0) { a.working = false; queueOpen(own, a.packs); if (!quiet && gate('rip' + own.id, 0.12)) { ui.sfx.ripAt(own); if (gate('wrap' + own.id, 0.6)) dropWrapper(own.x + (Math.random() - 0.5) * 2.4, own.z + (Math.random() - 0.5) * 2.4); } }
        return Math.max(0, left);
      }
      if (!atHome(a)) return dt;
      if (!quiet) faceTowards(a.fig, own.x, own.z);
      if (own.queue > 0) {
        const cap = Math.max(1, Math.floor(S.npcCap));
        a.packs = Math.min(own.queue, cap * batchCycles(NPC.openWork, rate));
        own.queue -= a.packs; a.working = true; a.work = a.workAll = NPC.openWork * Math.max(1, a.packs / cap);
        return dt;
      }
      return 0;
    }
    case 'grader': {
      if (!own) { if (atHome(a)) a.wait = 1; return 0; }
      const rate = S.npcSpeed * S.graderSpeed;
      if (a.working) {
        const left = dt - a.work / rate;
        a.work -= dt * rate;
        if (a.work <= 0) {
          a.working = false;
          gradeBatch(own, a.batch);
          if (!quiet) { views.get(own.id).stamp.userData.hit = 0.2; if (gate('stamp' + own.id, 0.12)) ui.sfx.stampAt(own); }
        }
        return Math.max(0, left);
      }
      if (!atHome(a)) return dt;
      if (!quiet) faceTowards(a.fig, own.x, own.z);
      // Karten kommen nur noch über Förderbänder (oder vom Spieler) an die Station
      if (own.queue.n) {
        const cap = Math.max(1, Math.round(gradeLoad(S)));
        a.batch = takePile(own.queue, cap * batchCycles(NPC.gradeWork, rate));
        a.working = true; a.work = a.workAll = NPC.gradeWork * Math.max(1, a.batch.n / cap);
        return dt;
      }
      a.wait = 0.5;
      return 0;
    }
  }
  return 0;
}

// Helfer-Öffnungen: Ein Öffner reißt im Spätspiel Dutzende Packs auf einmal auf (bis zu 120 echt gezogen, je 16 Karten).
// Wenn mehrere im selben Bild fertig werden, kostete das bis zu 30 ms am Stück. Darum kommen sie in eine Warteschlange,
// die jedes Bild nur ein paar Millisekunden abarbeitet. Bei Rückstand (oder beim Aufholen) wird alles abgearbeitet.
const openQueue = [];
function queueOpen(table, n) {
  if (quiet) { finishOpen(table, n); return; }
  // Große Arbeitsgänge in Häppchen von etwa 20 echt gezogenen Packs teilen (zusammen höchstens 120 wie bisher)
  const parts = Math.max(1, Math.ceil(Math.min(n, 120) / 20));
  const sample = Math.ceil(Math.min(n, 120) / parts);
  for (let i = 0; i < parts; i++) {
    const k = Math.floor(n / parts) + (i < n % parts ? 1 : 0);
    if (k > 0) openQueue.push({ table, n: k, sample });
  }
}
function drainOpens(budgetMs = 3) {
  const t0 = performance.now();
  while (openQueue.length && (budgetMs === Infinity || openQueue.length > 200 || performance.now() - t0 < budgetMs)) {
    const { table, n, sample } = openQueue.shift();
    // Station inzwischen abgebaut: Packs zurück an eine andere Station bzw. ins Regal
    if (!st.stations.includes(table)) { const t = st.stations.find((x) => x.type === 'table'); if (t) t.queue += n; else st.shelves[0] += n; continue; }
    finishOpen(table, n, null, sample);
  }
}

function updateAgents(dt) {
  nav.frameBudget(1); // höchstens ein großes Wegfeld pro Bild neu rechnen
  for (const a of agents) {
    let left = dt, moving = false;
    for (let k = 0; left > 1e-6 && k < 40; k++) {
      if (a.path.length) moving = true;
      left = step(a, left);
      if (left > 1e-6) left = think(a, left);
    }
    if (!quiet) animate(a.fig, dt, moving, a.working || (a.kind === 'robot' && a.wait > 0));
  }
}

/** Beim Speichern: was Helfer in der Hand halten, zurück an die Stationen. */
function snapshot() {
  drainOpens(Infinity);
  // Nur kopieren, was unten verändert wird. Inventar, Album und Statistik (im Spätspiel Hunderte KB) bleiben geteilt:
  // eine tiefe Kopie davon kostete bei jedem Speichern spürbar Zeit.
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const copy = { ...st, stations: clone(st.stations), floorShelves: clone(st.floorShelves), pocket: { ...st.pocket }, hands: { ...st.hands }, inProgress: clone(st.inProgress) };
  copy.shelves = copy.floorShelves[FLOOR];
  for (const a of agents) releaseWork(a, copy);
  belts.releaseInto(copy);
  // Packs, die gerade in der Hand aufgerissen werden, zurück in die Hand
  const ripping = copy.inProgress.reduce((acc, e) => acc + e.n, 0);
  if (ripping) {
    if (!copy.hands.kind || copy.hands.kind === 'packs') { copy.hands.kind = 'packs'; copy.hands.n += ripping; const g = copy.inProgress.reduce((acc, e) => acc + (e.gold || 0), 0); if (g) copy.hands.gold = (copy.hands.gold || 0) + g; }
    else {
      const t = copy.stations.find((s) => s.type === 'table');
      if (t) t.queue += ripping;
      else { const i = copy.shelves.findIndex((x, k) => x < shelfCap(FLOOR, k)); copy.shelves[Math.max(0, i)] += ripping; } // ohne Tisch: zurück ins Regal
    }
  }
  copy.inProgress = [];
  return copy;
}
/** Sofort speichern (Seite wird verlassen, Tab im Hintergrund, Etagenwechsel). */
function saveNow() { saveQueued = false; save(snapshot()); }
// Speichern kostet im Spätspiel einige Millisekunden (Spielstand mit Inventar und Album). Nach Käufen, Erfolgen usw.
// wird darum in der nächsten ruhigen Lücke zwischen zwei Bildern gespeichert, mehrere Anlässe ergeben ein Speichern.
let saveQueued = false;
const whenIdle = window.requestIdleCallback ? (fn) => window.requestIdleCallback(fn, { timeout: 1500 }) : (fn) => setTimeout(fn, 0);
function doSave() {
  if (saveQueued) return;
  saveQueued = true;
  whenIdle(() => { if (saveQueued && !resetting) saveNow(); });
}

// ---------- Entfernen im Bau-Modus ----------
/** Entfernte Deko ausblenden (Kollision und Hitboxen fallen in layoutChanged weg). */
function applyRemoved() {
  const gone = new Set(st.removed || []);
  for (const [id, d] of Object.entries(world.decor)) for (const o of d.objs) o.visible = !gone.has(id);
}
const decorNames = { terminal: 'Upgrade-Terminal', counter: 'Kassentheke', showcase: 'Vitrine', boxesL: 'Kartons', boxesR: 'Kartons' };
const decorName = (id) => decorNames[id] || (id.startsWith('plant') ? 'Pflanze' : 'Deko');

function removeDecor(id) {
  if (!world.decor[id] || (st.removed || []).includes(id)) return;
  (st.removed = st.removed || []).push(id);
  const c = world.decor[id].objs[0].position;
  burst(new THREE.Vector3(c.x, 0.8, c.z), 12, 0xd8c8a8, 2);
  applyRemoved();
  layoutChanged();
  ui.sfx.drop();
  ui.toast(`${decorName(id)} entfernt${id === 'terminal' ? ' – Upgrades weiter mit U' : ''}`);
  doSave();
}

/** Station abbauen: kommt ins Lager, Inhalt geht zurück (Packs ins Regal, Karten in die Kartentasche). */
function removeStation(s) {
  drainOpens(Infinity);
  // Bänder an dieser Station abbauen (Geld zurück)
  for (const b of [...(st.belts || [])]) if (b.from.sid === s.id || b.to.sid === s.id) belts.remove(b.id, true);
  for (const a of agents) if (st.crew[a.kind][a.slot] === s.id) { releaseWork(a); a.phase = 'idle'; a.wait = 0; }
  if (s.type === 'merger') {
    if (s.queue.n) cashIn(s.queue.n, s.queue.v, true, true);
  } else if (s.type === 'table' || s.type === 'collector') {
    packsToShelves(s.queue); // passende Regalgröße je Etage, nie in verschrottete Regale
    if (s.tray) mergePile(st.pocket, s.tray);
  } else {
    mergePile(st.pocket, s.queue);
    if (s.graded.n) cashIn(s.graded.n, s.graded.value, true, true);
  }
  st.stations = st.stations.filter((x) => x !== s);
  st.storage[s.type] = (st.storage[s.type] || 0) + 1;
  const v = views.get(s.id);
  if (v) { scene.remove(v.group); views.delete(s.id); }
  for (const kind of Object.keys(st.crew)) st.crew[kind] = st.crew[kind].map((id) => (id === s.id ? null : id));
  burst(new THREE.Vector3(s.x, 1, s.z), 14, 0xffe066, 2);
  layoutChanged();
  fillNewStation();
  for (const a of agents) if (!a.goalFn) goTo(a, () => homeOf(a));
  ui.sfx.drop();
  ui.toast(`${STATION_TYPES[s.type].name} abgebaut und ins Lager gelegt – mit Taste ${{ table: 1, grading: 2, collector: 3, merger: 4 }[s.type]} im Bau-Modus wieder aufstellen`);
  doSave();
}

// ---------- Förderbänder ----------
belts = createBelts({
  scene,
  getState: () => st,
  stationById,
  quiet: () => quiet,
  toast: ui.toast,
  // feste Hindernisse für Bänder: Regale, Schacht, Wände, nicht entfernte Deko
  staticRects: staticColliders,
  shelfFree: (x, z) => scrapSet.size > 0 && maskFree(shelfMask, x, z, true), // Fläche verschrotteter Regale + Mittelgang
  // Karten fallen am Anschluss ins Rohr
  cashIn: (n, v, b, port) => {
    cashIn(n, v, false, true);
    if (!quiet && pipeTimer > 0.55) burst(port.hatch, 5, 0xffe066, 1.2, true);
  },
});
function removeBelt(id) {
  const b = belts.beltById(id);
  if (!b) return;
  const n = belts.onBelt(id);
  belts.remove(id, true);
  ui.sfx.drop();
  ui.toast(`Förderband abgebaut (+${fmtMoney(b.cost || 0)} zurück)${n ? ` · ${fmtInt(n)} Karten darauf wurden noch abgeliefert` : ''}`);
  doSave();
}

// ---------- Bau-Modus ----------
const build = createBuildMode({
  belts,
  chuteHit: world.hits.find((h) => h.userData.kind === 'chute'),
  money: fmtMoney,
  removeBelt,
  onBeltBuilt(b) {
    ui.sfx.buy();
    const e = belts.endpoint(b.to);
    if (e) burst(e.edge, 14, 0x7ed957, 2);
    const dest = b.to.kind === 'chute' ? null : stationById(b.to.sid);
    ui.toast(b.to.kind === 'chute' ? `Förderband an Fallrohr-Anschluss ${b.to.port + 1} gebaut – ${belts.freePorts()} von 6 noch frei` : `Förderband zu${dest && dest.type === 'table' ? 'm Öffnungstisch' : dest && dest.type === 'merger' ? 'm Merger' : 'r Grading-Station'} gebaut`, 'good');
    doSave();
  },
  decorHits: () => Object.values(world.decor).filter((d) => !(st.removed || []).includes(d.id)).flatMap((d) => d.hits),
  decorName,
  shelfHits: () => world.shelves.filter((sh, i) => !scrapSet.has(i)).map((sh) => sh.hit),
  shelfInfo: (i) => ({ name: shelfName(i), left: st.shelves[i], cost: scrapCost(), group: scrapGroup(i).length }),
  scrapShelves,
  shelfMask: () => shelfMask,
  blocksShelves,
  removeStation: (sid) => { const s = stationById(sid); if (s) removeStation(s); },
  removeDecor,
  scene, camera,
  getState: () => st,
  getPlayer: () => player.pos,
  views, stationById,
  onPlaced(s, isNew) {
    delete s.home; // selbst umgestellt: kein automatisches Zurückrücken mehr
    if (isNew) { addView(s); fillNewStation(); }
    else placeView(s);
    layoutChanged();
    ui.sfx.drop();
    doSave();
  },
  newStation: (type, x, z, rot) => newStation(st.nextId++, type, x, z, rot),
  toast: ui.toast, nope: ui.sfx.nope,
});

// ---------- Spiel-Update ----------
function simulate(dt) {
  if (scrapSet.size) rehomeScrapped();
  // Öffnungen des Spielers (in der Hand)
  for (let i = st.inProgress.length - 1; i >= 0; i--) {
    const e = st.inProgress[i];
    e.t -= dt;
    if (e.t <= 0) { st.inProgress.splice(i, 1); finishOpen(null, e.n, e.set, 120, e.gold || 0); }
  }
  // Automatik-Hand: reißt Packs in der Hand selbst auf
  if (S.autoOpen && st.hands.kind === 'packs' && !st.inProgress.some((e) => e.mech)) ripInHand(true);
  if (pipeTimer > 0) pipeTimer -= dt;
  updateAgents(dt);
  drainOpens(quiet ? Infinity : 3);
  belts.tick(dt, S);
  cleanLowerFloors(dt);
  floorCheck -= dt;
  if (floorCheck <= 0) {
    floorCheck = quiet ? 2 : 0.5; // beim Aufholen seltener prüfen (zählt alle Regale aller Etagen)
    leftHere = floorLeft(st, FLOOR);
    if (st.reached < LAST_FLOOR && floorDone(st, st.reached) >= S.unlockShare) unlockFloor(st.reached + 1);
    stairsCheck();
    if (!st.won && st.reached === LAST_FLOOR && !wonShown && storeLeft(st) === 0) storeEmpty();
  }
}
let floorCheck = 0;

/** Taschenlampe und Lastenaufzug: neu rechnen, sobald eine Etage leer wird oder der Aufzug die nächsten Grenzen bringt. */
function stairsCheck() {
  const lead = capReach() > st.reached;
  const step = progStep(floorDone(st, st.reached));
  // Meldung für neue Stufen getrennt merken: recompute() (z. B. nach jedem Kauf) übernimmt die Stufe sonst schon vorher
  const newStep = step > progShown && progShown >= 0 && !lead;
  if (step !== progShown) progShown = step;
  if (newStep && !quiet) ui.toast(`🔓 ${FLOORS[st.reached].name} zu ${step * 9} % leer: neue Upgrade-Stufen im Menü [U]`, 'good');
  if (emptyFloors() === emptyNow && lead === leadNow && step === progNow) return;
  const newEmpty = emptyFloors() > emptyNow && emptyNow >= 0, newLead = lead && !leadNow;
  recompute();
  ui.refreshMenu();
  if (quiet) return;
  if (newLead) ui.toast(`🛗 Lastenaufzug: Die Grenzen vom ${floorLabel(st.reached + 1)} gelten schon. Mehr Helfer und Einrichtung!`, 'good');
  if (newEmpty && S.torch > 0) ui.toast(`🔦 Etage komplett leer: Kartenwert jetzt ${S.torchMult.toFixed(2).replace('.', ',')}×`, 'good');
}

/** Saugroboter: leert die Reste der unteren Etagen (außer der, auf der man steht). Karten gehen direkt in den Schacht. */
let cleanAcc = 0;
function cleanLowerFloors(dt) {
  if (!S.cleaner) return;
  cleanAcc += S.cleanRate * dt;
  if (cleanAcc < 1) return;
  for (let f = 0; f < st.reached && cleanAcc >= 1; f++) {
    if (f === FLOOR) continue;
    const arr = st.floorShelves[f];
    for (let i = arr.length - 1; i >= 0 && cleanAcc >= 1; i--) {
      if (!arr[i]) continue;
      const k = Math.min(arr[i], Math.floor(cleanAcc));
      arr[i] -= k; cleanAcc -= k;
      st.stats.opened += k;
      const v = k * packValue * (FLOORS[f].value / FLOORS[FLOOR].value) * S.valueMult;
      st.money += v; st.stats.earned += v; tally.earned += v;
    }
  }
  cleanAcc = Math.min(cleanAcc, S.cleanRate); // nichts mehr zu tun: nicht ansparen
}

function unlockFloor(f) {
  if (f === LAST_FLOOR && ensureAch(st).got[`floor${LAST_FLOOR}`]) achEvent(st, 'atticAgain', 1, 'max'); // Erfolg „Wieder ganz oben“
  st.reached = f;
  recompute();
  if (!st.floorShelves[f]) st.floorShelves[f] = fullShelvesOf(f);
  ui.refreshMenu();
  if (quiet) return;
  ui.sfx.unlock();
  ui.banner(`${FLOORS[f].name} freigeschaltet!`, `${fmtInt(FLOORS[f].packs)} Packs aus ${floorSetsLabel(f)} warten. Die Treppe ist hinten im Laden – oder Upgrade-Menü → Stockwerke. Neue Upgrades sind frei!${FLOOR_RULES[f] ? ` ${FLOOR_RULES[f].icon} ${FLOOR_RULES[f].name}: ${FLOOR_RULES[f].desc}.` : ''}${slotsOf(f) > slotsOf(f - 1) ? ' 🃏 +1 Joker-Platz.' : ''}`);
  doSave();
}
const fullShelvesOf = (f) => Array.from({ length: 2 * FLOORS[f].cols * (1 + 2 * FLOORS[f].doubles) }, (_, i) => shelfCap(f, i));

/** Zu einer anderen Etage gehen: Spielstand übergeben und die neue Halle laden. */
let resetting = false;
function travel(f) {
  if (!Number.isInteger(f) || f < 0 || f === FLOOR || f > st.reached) return;
  st.floor = f;
  const json = serialize(snapshot());
  try { localStorage.setItem(SAVE_KEY, json); } catch (e) { /* egal */ }
  resetting = true;
  toggleMenu(false);
  document.getElementById('travel-text').textContent = f > FLOOR ? `Treppe hoch in den ${FLOORS[f].name} …` : `Treppe runter ins ${floorLabel(f)} …`;
  document.getElementById('travel').classList.add('show');
  setTimeout(() => travelTo(json), 350);
}

/** Spiel mit gleichem Spielstand neu starten (z. B. anderes Kartenset). */
function restartSame() {
  if (resetting) return;
  const json = serialize(snapshot());
  try { localStorage.setItem(SAVE_KEY, json); } catch (e) { /* egal */ }
  resetting = true;
  travelTo(json);
}
// Scryfall-Bilder erreichbar? Sonst eigene Motive, bis die Verbindung wieder da ist (ohne Neustart, cards.js)
onImageMode((own) => {
  redrawPacks(); refreshPackAtlases();
  if (!quiet) ui.toast(own ? 'Kartenbilder (Scryfall) gerade nicht erreichbar: eigene Motive, bis die Verbindung wieder steht' : 'Kartenbilder von Scryfall sind wieder da', own ? 'warn' : 'good', 5000);
});
probeCardImages();

// ---------- Booster-Sorten (boosters.js) ----------
/** Übersicht für den Reiter „Booster“: Wahl dieser Etage, Sets und Qualitätsstufen. */
function boosterInfo() {
  const sel = boosterOf(st, FLOOR);
  return {
    floor: FLOORS[FLOOR].name, sel, name: boosterName(FLOOR, sel),
    sets: boosterSets(FLOOR).map((code) => {
      if (code === 'alle') return { id: code, name: 'Gemischt', sub: 'jedes Regal sein Set', hex: '#c9b6ff' };
      const m = MSETS.find((x) => x.code === code);
      const p = setAlbumProgress(st, m.i);
      // Deckbau-Modus: Sets anderer Etagen mit Etage und Hinweis, ab wann ihr Album-Bonus zählt
      const away = m.floor !== FLOOR ? ` · ${FLOORS[m.floor].short}${bonusCounts(st, m.floor) ? '' : ' · 🔒 Bonus erst dort'}` : '';
      return { id: code, name: m.name, sub: `${m.year} · ${p.have}/${p.total} im Album${away}`, hex: setHex(code), done: p.done };
    }),
    grades: GRADES.map((g) => ({ ...g, open: gradeOpen(st, g.id), name: GRADES[g.id].name })),
    opened: st.stats.opened || 0,
    total: MSETS.length, deck: isDeckMode(),
    years: floorSetsLabel(FLOOR).replace(/^\d+ Magic-Sets /, ''),
    later: isDeckMode() ? `Deckbau-Spielstand: Jedes der ${MSETS.length} Sets hat auf jeder Etage eigene Regale mit seinem Booster. Album- und Set-Bonus eines Sets zählen erst, wenn du seine Etage erreicht hast (🔒). Hier wählst du nur die Qualität.`
      : FLOOR < LAST_FLOOR ? `Neuere Sets bis ${MSETS[MSETS.length - 1].year} warten auf den Etagen darüber (${FLOORS.slice(FLOOR + 1).map((fl, k) => `${fl.name}: ${floorSetsLabel(FLOOR + 1 + k).replace(/^\d+ Magic-Sets /, '')}`).join(', ')}).` : 'Hier oben stehen die neuesten Sets.',
  };
}
// Artwork der Packungen kommt nach und nach von Scryfall: gesammelt neu zeichnen und die Regal-Atlanten nachziehen
let artTimer = 0;
onPackArt(() => {
  clearTimeout(artTimer);
  artTimer = setTimeout(() => { redrawPacks(); refreshPackAtlases(); }, 400);
});
/** Gewählte Booster-Sorte der Etage auf alle Packungen drucken (Regale, Hand, Tische, Roboter). */
function applyPackLook() {
  const sel = boosterOf(st, FLOOR);
  const si = sel.set === 'alle' ? null : FLOOR_SETS.findIndex((i) => MSETS[i].code === sel.set);
  // Deckbau-Modus: Set einer anderen Etage
  const mi = sel.set !== 'alle' && si < 0 ? MSETS.findIndex((m) => m.code === sel.set) : -1;
  const changed = setPackLook({ grade: sel.grade, set: si != null && si >= 0 ? si : null, mset: mi >= 0 ? mi : null });
  if (changed) refreshPackAtlases();
}
function setBooster(sel) {
  const cur = boosterOf(st, FLOOR);
  const next = { set: sel.set ?? cur.set, grade: sel.grade ?? cur.grade };
  if (!boosterSets(FLOOR).includes(next.set) || !GRADES[next.grade] || !gradeOpen(st, next.grade)) { ui.sfx.nope(); return; }
  st.booster = { ...(st.booster || {}), [FLOOR]: next };
  recompute();
  applyPackLook();
  ui.sfx.grab();
  ui.toast(`Ab jetzt: ${boosterName(FLOOR, next)}`, 'good');
  doSave();
  ui.renderMenu(st);
}

/** Kurzbeschreibung der Sets einer Etage, z. B. „10 Magic-Sets 2020–2021“. */
function floorSetsLabel(f) {
  const l = setsOfFloor(f).map((i) => MSETS[i]);
  if (!l.length) return FLOORS[f].booster;
  const y0 = l[0].year, y1 = l[l.length - 1].year;
  return `${l.length} Magic-Sets ${y0 === y1 ? y0 : `${y0}–${y1}`}`;
}
/** Übersicht für den Reiter „Stockwerke“. */
function floorInfo() {
  return FLOORS.map((fl, f) => ({
    f, name: fl.name, booster: floorSetsLabel(f) + (FLOOR_RULES[f] ? ` · ${FLOOR_RULES[f].icon} ${FLOOR_RULES[f].name}: ${FLOOR_RULES[f].desc}` : ''), sets: setsOfFloor(f).map((i) => MSETS[i].name.replace(/[<>&"]/g, '')).join(' · '), packs: fl.packs, value: fl.value,
    open: f <= st.reached, here: f === FLOOR,
    left: f <= st.reached ? (f === FLOOR ? leftHere : floorLeft(st, f)) : fl.packs,
  })).concat([{ grass: !st.won && st.reached === LAST_FLOOR && storeLeft(st) === 0, won: st.won, lead: leadNow ? floorLabel(st.reached + 1) : '' }]);
}

let wonShown = false;
function storeEmpty() {
  wonShown = true;
  if (quiet) return;
  ui.sfx.unlock();
  ui.banner('Der Laden ist leer!', 'Jedes Pack auf allen fünf Etagen ist geöffnet. Im Upgrade-Menü (Stockwerke) wartet ein letztes, kostenloses Upgrade …');
}

function touchGrass() {
  if (st.won || storeLeft(st) > 0) return;
  st.won = true;
  doSave();
  ui.sfx.unlock();
  toggleMenu(false);
  menuOpen = true; // Steuerung pausiert, solange der Abschluss-Bildschirm offen ist
  if (locked) document.exitPointerLock();
  ui.showWin({ opened: st.stats.opened, earned: st.stats.earned, ach: achDone(st), achAll: ACHIEVEMENTS.length }, () => { menuOpen = false; if (started) requestLock(true); });
}

// Schilder neu malen kostet (Canvas zeichnen + Textur hochladen). Früher alle zusammen alle 0,4 s: bei voller
// Automatisierung Dutzende Texturen im selben Bild, ein spürbarer Ruckler. Jetzt reihum: jedes Bild ein Teil der Stationen,
// jede Station kommt etwa alle 0,4 s dran.
const LABEL_SLOTS = 24;
let labelPhase = 0;
function updateWorldVisuals(dt) {
  world.shelves.forEach((s, i) => setShelfCount(s, st.shelves[i]));
  belts.update(dt, S);
  const t = performance.now() / 1000;
  labelPhase = (labelPhase + 1) % LABEL_SLOTS;
  let si = 0;
  for (const s of st.stations) {
    const v = views.get(s.id);
    const turn = si++ % LABEL_SLOTS === labelPhase;
    if (!v) continue;
    const labels = turn || v.label.text == null; // neue Station: Schilder sofort beschriften
    if (s.type === 'collector') {
      const f = Math.min(1, s.queue / 600);
      v.fill.visible = s.queue > 0;
      v.fill.scale.y = Math.max(0.05, f);
      if (labels) v.label.set([stationName(st, s), `${fmtInt(s.queue)} Packs`]);
    } else if (s.type === 'merger') {
      if (labels) v.label.set([stationName(st, s), `${belts.inBelts(s.id).length}/3 rein`]);
    } else if (s.type === 'table') {
      setTablePile(v, s.queue);
      setCardPile(v.trayPile, s.tray.n);
      // Pack, das gerade von einem NPC-Öffner aufgerissen wird
      const op = v.openingPack;
      const opener = agents.find((a) => a.kind === 'opener' && a.working && st.crew.opener[a.slot] === s.id);
      op.visible = !!opener;
      if (op.visible) {
        const k = 1 - opener.work / (opener.workAll || NPC.openWork);
        op.rotation.z = Math.sin(t * 30) * 0.15 * k;
        op.scale.set(1 + k * 0.3, 1 - k * 0.2, 1);
      }
      if (labels) {
        v.label.set([stationName(st, s), `${fmtInt(s.queue)} Packs${opener ? ' · öffne…' : ''}`]);
        v.trayLabel.set(`Ablage: ${fmtInt(s.tray.n)}`);
      }
    } else {
      setCardPile(v.inPile, s.queue.n);
      setCardPile(v.outPile, s.graded.n);
      if (v.stamp.userData.hit > 0) { v.stamp.userData.hit -= dt; v.stamp.position.y = 0.95 + Math.max(0, v.stamp.userData.hit) * 0.6; }
      v.lens.rotation.z += dt * 0.5;
      if (labels) {
        v.label.set(S.grading ? [stationName(st, s), `${fmtInt(s.queue.n)} Karten warten`] : ['Grading 🔒', 'Upgrade: Grading-Tisch']);
        v.outLabel.set(`Fertig: ${fmtInt(s.graded.n)}`);
      }
    }
  }
  const ch = world.chute;
  ch.open = Math.max(0, ch.open - dt * 0.8);
  // Leuchten im Rohr pulsiert leicht und strahlt auf, wenn Karten hineinfallen
  const glow = 0.55 + Math.sin(t * 2.2) * 0.12 + ch.open * 1.6;
  ch.glow.emissiveIntensity = glow;
  ch.light.intensity = 3 + ch.open * 10;
  world.door.gate.visible = !(st.reached > FLOOR || FLOOR > 0);
  if (labelPhase === LABEL_SLOTS - 1) {
    ch.label.set(['SCHACHT', `Wert ×${S.valueMult.toFixed(2).replace('.', ',')}`]);
    world.door.label.set(st.reached > FLOOR || FLOOR > 0 ? 'Treppenhaus' : `${nextName()} 🔒 ${sharePct()}`);
    world.counterSign.set(leftHere, `${fmtInt(leftHere)} Packs übrig`);
  }
}

// ---------- Start ----------
applyRemoved();
syncScrapped();
rebuildViews();
evictFromShelfZone();
fillQuests(questCtx());
playUi.setMad(st.play.mad > 0);
quiet = true;
ensureStations();
syncAgents();
quiet = false;
// Helfer stehen nach dem Laden direkt an ihrem Platz
for (const a of agents) { const h = homeOf(a); a.path = []; a.goalFn = null; a.fig.position.set(h.x, 0, h.z); }
world.door.gate.visible = !(st.reached > FLOOR || FLOOR > 0);
delete st.t;
showSlots();
startLabel();

// ---------- Shader vorab übersetzen ----------
// three.js übersetzt den Shader eines Materials erst, wenn es zum ersten Mal sichtbar ist. Unter Windows (ANGLE/Direct3D)
// dauert das pro Shader spürbar lange: Der erste Grading-Tisch, der erste Roboter, der Bau-Modus oder ein ausgeblendetes
// Teil, das plötzlich auftaucht, ließ das Spiel kurz hängen. Darum einmal beim Laden alles übersetzen, auch Unsichtbares,
// und dazu je ein Muster jeder Station und jedes Helfers. Mit compileAsync übersetzt der Grafiktreiber im Hintergrund.
function prewarmShaders() {
  const tmp = new THREE.Group();
  tmp.position.set(player.pos.x, -40, player.pos.z);
  for (const type of ['table', 'collector', 'grading', 'merger']) tmp.add(createStationMesh(type).group);
  tmp.add(makeRobot(), makePerson());
  scene.add(tmp);
  const hidden = [];
  scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } });
  let p = null;
  try { p = renderer.compileAsync ? renderer.compileAsync(scene, camera) : (renderer.compile(scene, camera), null); } catch (e) { /* egal */ }
  for (const o of hidden) o.visible = false;
  scene.remove(tmp);
  if (p && p.catch) p.catch(() => {});
}
prewarmShaders();

// Kein Offline-Ertrag (Marius): im Hintergrund oder geschlossen ruht der Laden
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
window.addEventListener('beforeunload', () => { if (!resetting) saveNow(); });
// Regelmäßig speichern, aber in einer ruhigen Lücke zwischen zwei Bildern (Speichern kostet im Spätspiel einige Millisekunden)
setInterval(() => { if (!resetting) doSave(); }, 8000);
if (FLOOR > 0 || st.reached > 0) ui.toast(`${FLOORS[FLOOR].name}: ${floorSetsLabel(FLOOR)} · ${fmtInt(leftHere)} Packs`, 'good');
if (FLOOR_RULES[FLOOR]) setTimeout(() => ui.toast(`${FLOOR_RULES[FLOOR].icon} ${FLOOR_RULES[FLOOR].name}: ${FLOOR_RULES[FLOOR].desc}`, 'good', 6000), 2600);
shiftNewsBanner();
if (st.shiftPending) setTimeout(() => { shiftUi.openPage('perks'); toggleShift(true); }, 300); // Schichtende war begonnen, aber noch keine neue Schicht

// ---------- Grafik automatisch anpassen ----------
// Im Auto-Modus wird die Bildrate laufend gemessen. Liegt sie mehrere Sekunden unter 45 Bildern pro Sekunde oder ruckelt es,
// geht die Grafik eine Stufe herunter. Die Stufe wird gespeichert, der nächste Start beginnt gleich dort.
function setGfx(tier) {
  gfxTier = tier;
  try { localStorage.setItem('tcg-gfx', tier); localStorage.setItem('tcg-gfx-mode', gfxAuto ? 'auto' : 'manual'); } catch (err) { /* egal */ }
  applyGfx(); resize();
  fpsWin.length = 0; fpsWait = 2;
}
const fpsWin = [];
let fpsLast = 0, fpsWait = 3;
function watchFps(now) {
  const d = (now - fpsLast) / 1000;
  fpsLast = now;
  if (!gfxAuto || gfxTier === 'min' || document.hidden) return;
  if (d <= 0 || d > 0.5) return; // Hänger (Tab gewechselt, Speichern, Fenster verschoben) nicht mitzählen
  if (fpsWait > 0) { fpsWait -= d; return; } // nach Start oder Umschalten erst einschwingen lassen
  fpsWin.push(d);
  let sum = 0;
  for (const x of fpsWin) sum += x;
  if (sum < 4) return;
  const sorted = fpsWin.slice().sort((a, b) => a - b);
  const median = sorted[sorted.length >> 1];
  const p90 = sorted[Math.floor(sorted.length * 0.9)];
  fpsWin.length = 0;
  // zu langsam (unter 45 Bildern pro Sekunde) oder ruckelig (jedes zehnte Bild hängt länger als 1/28 s)
  if (median > 1 / 45 || p90 > 1 / 28) {
    setGfx(GFX_ORDER[GFX_ORDER.indexOf(gfxTier) + 1]);
    ui.toast(`Grafik automatisch auf „${gfx.name}“ gesenkt, damit das Spiel flüssig läuft (G: selbst wählen)`);
  }
}

let last = performance.now();
let menuTimer = 0;
let floatTimer = 0;
let shadowTick = 0;
let hudTimer = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const moving = started ? movePlayer(dt) : (camera.position.set(player.pos.x, 1.6, player.pos.z), camera.rotation.set(player.pitch, player.yaw + Math.sin(now / 4000) * 0.25, 0, 'YXZ'), false);
  simulate(dt);
  playTick(dt);
  events.update(dt, !started || menuOpen);
  if (started && !shiftOpen) autoBuyTick(dt);
  if (started) audio.setListener(player.pos.x, player.pos.z, player.yaw);
  particles.update(dt);
  updateWorldVisuals(dt);
  amb.update(dt, camera.position, player.pos, renderer.getPixelRatio());
  updateCarried();
  updateViewmodel(dt, moving);

  if (started && !menuOpen) {
    if (build.active) {
      ui.setPrompt(build.update());
      document.getElementById('crosshair').classList.toggle('on', build.hasTarget());
    } else {
      const t = look();
      ui.setPrompt(promptFor(t));
      document.getElementById('crosshair').classList.toggle('on', !!t);
      // Gedrückt halten (oder Autoklick-Handschuh): wiederholt greifen, aufreißen, graden
      const holding = (mouseDown && (locked || dragMode || TOUCH)) || S.autoHold;
      const repeatable = !!t && ['shelf', 'grading', 'boss', 'amok'].includes(t.kind);
      if (holding && t && t.kind === 'shelf' && S.vacuum) vacuumTick(dt, t);
      else if (holding && repeatable) {
        holdTimer -= dt;
        if (holdTimer <= 0) { holdTimer = t.kind === 'shelf' ? S.grabInterval : t.kind === 'boss' ? 0.14 : S.holdInterval; interact(true); }
      }
      // R gedrückt halten: wiederholt aufreißen (wie früher gedrückter Klick)
      if (keys.has('KeyR') && st.hands.kind === 'packs') {
        ripTimer -= dt;
        if (ripTimer <= 0) { ripTimer = S.holdInterval; ripInHand(true); }
      } else ripTimer = 0.28;
      if (vacuumFloat) {
        floatTimer -= dt;
        if (floatTimer <= 0) { ui.floatText(`+${fmtInt(vacuumFloat)} 📦`, window.innerWidth / 2, window.innerHeight / 2 - 40, 'pack'); vacuumFloat = 0; floatTimer = 0.35; ui.sfx.grab(); }
      }
    }
  } else ui.setPrompt('');
  ray.far = S.reach;
  // HUD-Texte 10-mal pro Sekunde reichen (Geld ändert sich sonst jedes Bild und zwingt den Browser zum Neusetzen)
  hudTimer -= dt;
  if (hudTimer <= 0) { hudTimer = 0.1; ui.updateHud(st, S, { bag: bagUsed(), left: leftHere, floor: FLOOR, done: 1 - leftHere / FLOOR_PACKS, share: S.unlockShare, next: st.reached > FLOOR || st.reached === LAST_FLOOR ? null : nextName(), build: build.active ? build.hud() : null }); playHud(); }
  if (menuOpen) { menuTimer -= dt; if (menuTimer <= 0) { menuTimer = 0.25; if (achOpen) achUi.render(st); else if (jokerOpen) renderJoker(); else if (shiftOpen) shiftUi.render(st); else ui.renderMenu(st); } }
  shiftHintTick(dt);
  milesTick(dt);
  achTick(dt);

  // Freies Umsehen: Zeiger am linken/rechten Rand dreht die Sicht weiter
  if (dragMode && started && !menuOpen && freeX >= 0) {
    if (freeX < 0.06) player.yaw += dt * 1.6 * (1 - freeX / 0.06);
    else if (freeX > 0.94) player.yaw -= dt * 1.6 * ((freeX - 0.94) / 0.06);
  }
  followLights(player.pos);
  updateStackLod(camera.position, gfx.lod);
  // Schatten neu zeichnen: sofort wenn der Bereich mitwandert, sonst alle paar Bilder (je nach Grafikstufe)
  shadowTick = (shadowTick + 1) % gfx.every;
  if (shadowTick === 0) renderer.shadowMap.needsUpdate = true;
  if (hiQuality) ensureComposer().render(); else renderer.render(scene, camera);
  watchFps(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Für Tests in der Konsole
/*#cheats*/
window.__tcg = { events, goMad, toggleJoker, playTick, playHud, get tracker() { return tracker(); }, byId, fullAutomation, fastForward, amb, audio, setBooster, sfx: ui.sfx, belts, endShift, startShift, toggleShift, get st() { return st; }, travel, unlockFloor, touchGrass, recompute, get packValue() { return packValue; }, get hiQuality() { return hiQuality; }, get gfxTier() { return gfxTier; }, get gfxAuto() { return gfxAuto; }, setGfx, scene, sun, get S() { return S; }, interact, look, player, toggleMenu, toggleCheat, simulate, build, agents, assign, nav, renderer, doSave: saveNow, ripInHand, toggleAlbum, finishOpen, buy, removeStation, removeDecor, scrapShelves, world, get colliders() { return colliders; } };
/*#/cheats*/
