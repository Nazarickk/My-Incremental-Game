// Grundriss der Etage: Raumgröße, Regalreihen, feste Punkte (Tür, Schacht, Terminal),
// Stationstypen mit Sitzplätzen und Platzierungsregeln. Keine Grafik hier.
// Jede Etage ist größer (floors.js): mehr Regalspalten nach außen, mehr Doppelreihen nach hinten.
// Der vordere Bereich (freie Fläche, Schacht, Eingang) ist auf jeder Etage gleich.
import { CUR } from './floors.js';

const NCOLS = CUR.cols, NDOUBLES = CUR.doubles;
const HALF_W = 4.45 + (NCOLS - 1) * 2.65 + 1.7; // Erdgeschoss: 30 m
export const ROOM = { minX: -HALF_W, maxX: HALF_W, minZ: -50 - (NDOUBLES - 12) * 4.28, maxZ: 30, h: 5 };
const WX = HALF_W - 30; // so weit stehen die Seitenwände weiter außen als im Erdgeschoss
const wx = (x) => x + Math.sign(x) * WX;

export const SHELF_W = 2.55;
export const SHELF_D = 0.6;

// Regalreihen im hinteren Teil der Halle, links und rechts vom Mittelgang zur Tür.
// Erdgeschoss: je Block 10 Spalten; Reihen: Wandreihe + 12 Doppelreihen (Rücken an Rücken) = 25 Regalreihen × 20 = 500 Regale.
const COL_X = [];
for (let i = 0; i < NCOLS; i++) COL_X.push(-4.45 - (NCOLS - 1 - i) * 2.65);
const ROW_PITCH = 4.28; // Doppelreihe + Gang
const FIRST_DOUBLE = ROOM.minZ + 4.6;
export const SHELF_ROWS = (() => {
  const rows = [{ z: ROOM.minZ + 0.38, faces: [0], name: 'A' }];
  for (let k = 0; k < NDOUBLES; k++) {
    const c = FIRST_DOUBLE + k * ROW_PITCH;
    rows.push({ z: c, faces: [Math.PI, 0], name: String.fromCharCode(66 + k) });
  }
  return rows;
})();
export const SHELF_PLACES = (() => {
  const out = [];
  const xs = [...COL_X, ...COL_X.map((x) => -x).reverse()];
  for (const r of SHELF_ROWS) {
    const zs = r.faces.length === 1 ? [[r.z, 0]] : [[r.z - 0.32, Math.PI], [r.z + 0.32, 0]];
    for (const [z, ry] of zs) for (const x of xs) out.push([x, z, ry]);
  }
  return out;
})();
export const BLOCK_X = (4.45 + (NCOLS - 1) * 2.65 / 2); // Mitte eines Regalblocks (für Reihenschilder)

// Bereich, in dem nichts platziert werden darf (Regalblöcke inkl. Gänge bleiben frei begehbar).
export const SHELF_ZONE_FRONT = FIRST_DOUBLE + (NDOUBLES - 1) * ROW_PITCH + 1.9;

export const DOOR = { x: 0, z: ROOM.minZ + 0.05, w: 2.75 };
// Großer Fallrohr-Schacht an der Vorderwand, am Ende des Hauptgangs zwischen den Regalblöcken
export const CHUTE = { x: 0, z: ROOM.maxZ - 2.75, ry: Math.PI, r: 2.6 };
export const CHUTE_DROP = { x: 0, z: ROOM.maxZ - 6.4 }; // hier stehen Spieler und Helfer beim Einwerfen
// 6 Förderband-Anschlüsse am Fallrohr: links und rechts neben der Einwurföffnung (Winkel lokal, 0 = in den Raum).
// at = Ende des Bands am Boden, hatch = Klappe in der Rohrwand.
export const CHUTE_PORT_ANGLES = [1.15, 1.5, 1.85, -1.15, -1.5, -1.85];
export const CHUTE_PORTS = CHUTE_PORT_ANGLES.map((a) => {
  const loc = (r) => {
    const lx = Math.sin(a) * r, lz = Math.cos(a) * r;
    const c = Math.cos(CHUTE.ry), s = Math.sin(CHUTE.ry);
    return { x: CHUTE.x + lx * c + lz * s, z: CHUTE.z - lx * s + lz * c };
  };
  return { a, at: loc(CHUTE.r + 0.95), hatch: loc(CHUTE.r + 0.02) };
});
export const ENTRANCE = { x: -11, z: ROOM.maxZ - 0.02 }; // Eingangstür zur Straße
export const TERMINAL = { x: -5.6, z: 26.2, ry: 0.5 };
export const PLAYER_START = { x: 0, z: 18 };
export const BREAK_AREA = { x: -22, z: 27.3 }; // hier warten Helfer ohne Platz

// Deko beim Eingang: Kasse, Vitrine, Kartons [x, z, y, w, h, d, Aufdruck], Pflanzen [x, z, Größe].
// Alles davon (und das Terminal) kann man im Bau-Modus entfernen.
export const decorBoxId = (x) => (x < 0 ? 'boxesL' : 'boxesR');
export const DECOR = {
  counter: { x: 11, z: 28.6 },
  showcase: { x: -14, z: 29.2 },
  boxes: [
    [-28.9, 28.9, 0, 0.7, 0.5, 0.55, 'ERWACHEN'], [-28.85, 28.9, 0.5, 0.6, 0.45, 0.5, ''], [-28.1, 29.2, 0, 0.6, 0.5, 0.5, 'ERWACHEN'],
    [29.0, 28.8, 0, 0.7, 0.55, 0.6, 'ERWACHEN'], [29.0, 28.8, 0.55, 0.6, 0.4, 0.5, ''], [28.2, 29.2, 0, 0.55, 0.45, 0.5, 'SCHATTENREICH'],
  ].map((b) => [wx(b[0]), ...b.slice(1)]),
  plants: [[wx(-29.4), 18, 1.1], [wx(29.4), 14, 1.0], [-2.4, ROOM.minZ + 0.5, 0.9], [2.4, ROOM.minZ + 0.5, 0.9], [-19.5, 29.4, 1.0], [19.5, 29.4, 1.0]],
};

/**
 * Stationstypen. Maße in Metern (w entlang lokal x, d entlang lokal z).
 * Der Spieler arbeitet von vorne (+z lokal). Sitzplätze sind Stehplätze der Helfer.
 */
export const STATION_TYPES = {
  table: {
    name: 'Öffnungstisch', short: 'Tisch', w: 2.5, d: 1.1,
    seats: [[-0.5, -0.95], [0.5, -0.95]], // höchstens 2 Öffner je Tisch (Marius 2026-12-18)
    robotDrop: [-1.75, 0.85],
    pickup: [1.0, 1.0], // Ablage (ungegradete Karten)
    // Förderband-Anschlüsse: at = Startpunkt des Bands am Boden, edge = Rand der Station (Rutsche), y = Höhe dort
    outs: [{ at: [0.75, 1.45], edge: [0.75, 0.45], y: 0.9 }],
    // Eingang für Packs von der Sammelstation (vorne links, beim Packstapel)
    ins: [{ at: [-0.75, 1.45], edge: [-0.75, 0.45], y: 0.95, packs: true }],
  },
  // Sammelstation: Regal-Roboter laden hier Packs ab, Förderbänder bringen sie zu den Tischen
  collector: {
    name: 'Sammelstation', short: 'Sammel', w: 2.2, d: 1.6,
    seats: [],
    robotDrop: [-0.6, 1.3],
    outs: [{ at: [-2.05, 0], edge: [-1.1, 0], y: 0.75 }, { at: [2.05, 0], edge: [1.1, 0], y: 0.75 }, { at: [0.6, 1.75], edge: [0.6, 0.8], y: 0.75 }],
    ins: [],
  },
  grading: {
    name: 'Grading-Station', short: 'Grading', w: 2.0, d: 1.1,
    seats: [[-0.5, -0.95], [0.5, -0.95]], // höchstens 2 Graderinnen je Station
    pickup: [1.0, 1.0], // fertige Karten
    outs: [{ at: [0.65, 1.45], edge: [0.65, 0.45], y: 0.88 }],
    ins: [{ at: [-0.55, 1.45], edge: [-0.55, 0.45], y: 0.88 }, { at: [1.95, -0.1], edge: [0.95, -0.1], y: 0.88 }],
  },
  // Merger: bis zu 3 Bänder rein (links, rechts, hinten), eins raus (vorne). Kein Personal.
  merger: {
    name: 'Merger', short: 'Merger', w: 1.2, d: 1.2,
    seats: [],
    outs: [{ at: [0, 1.15], edge: [0, 0.5], y: 0.55 }],
    ins: [{ at: [-1.15, 0], edge: [-0.5, 0], y: 0.55 }, { at: [1.15, 0], edge: [0.5, 0], y: 0.55 }, { at: [0, -1.15], edge: [0, -0.5], y: 0.55 }],
  },
};

// Am Anfang gibt es keine Stationen: der erste Öffnungstisch kommt mit dem ersten NPC-Öffner,
// die erste Grading-Station mit dem Upgrade „Grading-Tisch“. Hier werden sie dann aufgestellt.
export const DEFAULT_STATIONS = [];
// Spalten fürs automatische Aufstellen: Tisch schräg hinter seiner Grading-Station (Band läuft gerade in deren Seiteneingang),
// davor die Merger, ganz hinten die Sammelstationen. Passt auch ins Erdgeschoss (30 m breit).
const COLS = [-12, -6, 6, 12, 0];
export const AUTO_SPOTS = {
  collector: [{ x: -12, z: 5.5, rot: 0 }, { x: 12, z: 5.5, rot: 0 }, { x: -3, z: 5.5, rot: 0 }, { x: 3, z: 5.5, rot: 0 }],
  table: [...COLS.map((x) => ({ x: x + 1.2, z: 10.5, rot: 0 })), { x: -8, z: 5.5, rot: 0 }, { x: 8, z: 5.5, rot: 0 }],
  grading: COLS.map((x) => ({ x, z: 16, rot: 0 })),
  merger: [{ x: -8, z: 22, rot: 0 }, { x: 8, z: 22, rot: 0 }, { x: -12.5, z: 22, rot: 0 }, { x: 12.5, z: 22, rot: 0 }],
};

/** Lokaler Punkt einer Station -> Weltkoordinaten (Drehung in 90°-Schritten). */
export function toWorld(st, lx, lz) {
  const a = st.rot * Math.PI / 2;
  const c = Math.cos(a), s = Math.sin(a);
  return { x: st.x + lx * c + lz * s, z: st.z - lx * s + lz * c };
}

/** Achsenparalleles Rechteck einer Station (mit Rand m). */
export function stationRect(st, m = 0) {
  const t = STATION_TYPES[st.type];
  const swap = st.rot % 2 === 1;
  const hw = (swap ? t.d : t.w) / 2 + m, hd = (swap ? t.w : t.d) / 2 + m;
  return { minX: st.x - hw, maxX: st.x + hw, minZ: st.z - hd, maxZ: st.z + hd };
}

export function rectsOverlap(a, b) {
  return a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;
}

export function boxRect(x, z, hw, hd) {
  return { minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd };
}

/** Bereiche, die fest belegt sind (Tür, Schacht, Terminal, Eingangsbereich). */
// Feste Flächen. Mit id: Deko, die man im Bau-Modus entfernen kann (dann wird die Fläche frei).
export const RESERVED = [
  boxRect(DOOR.x, DOOR.z + 1.5, 2.2, 1.6),
  boxRect(CHUTE.x, (CHUTE.z + CHUTE_DROP.z) / 2, CHUTE.r + 1.2, (CHUTE_DROP.z - CHUTE.z) / -2 + CHUTE.r + 0.5),
  boxRect(ENTRANCE.x, ENTRANCE.z - 1.5, 1.6, 1.6),
  boxRect(PLAYER_START.x, PLAYER_START.z, 1.2, 1.2),
  boxRect(BREAK_AREA.x, BREAK_AREA.z - 0.8, 2.2, 1.8),
  { ...boxRect(TERMINAL.x, TERMINAL.z, 1.3, 1.3), id: 'terminal' },
  { ...boxRect(DECOR.counter.x, DECOR.counter.z, 1.7, 0.6), id: 'counter' },
  { ...boxRect(DECOR.showcase.x, DECOR.showcase.z, 1.3, 0.5), id: 'showcase' },
  { ...boxRect(wx(-28.6), 29, 1, 1), id: 'boxesL' },
  { ...boxRect(wx(28.6), 29, 1, 1), id: 'boxesR' },
  ...DECOR.plants.map(([x, z], i) => ({ ...boxRect(x, z, 0.4, 0.4), id: `plant${i}` })),
];

// ---------- Verschrottete Regale: Platz im Regalbereich ----------
// Leere Regale kann man im Bau-Modus verschrotten. Ihr Platz (Regal + halber Gang davor) wird frei.
// Noch stehende Regale behalten ihre Fläche und 1 m Gang davor, der Mittelgang bleibt immer frei.
const HALF_PITCH = 2.65 / 2;
const ACCESS = 1.0; // Gang vor einem stehenden Regal, der frei bleiben muss
const AISLE_HALF = 3.2; // Mittelgang zur Treppe (reicht etwas über die Regalkanten, damit Bänder nahtlos herauskommen)
/** Fläche, die ein verschrottetes Regal freigibt. */
export function shelfTile(i) {
  const [x, z, ry] = SHELF_PLACES[i];
  const f = ry === 0 ? 1 : -1; // Vorderseite zeigt nach +z (0) oder -z (π)
  const back = z - f * (SHELF_D / 2 + 0.02), front = z + f * (SHELF_D / 2 + 1.55);
  return { minX: x - HALF_PITCH, maxX: x + HALF_PITCH, minZ: Math.min(back, front), maxZ: Math.max(back, front) };
}
/** Fläche, die ein stehendes Regal braucht (Regal + Zugang davor). */
export function shelfKeepout(i) {
  const [x, z, ry] = SHELF_PLACES[i];
  const f = ry === 0 ? 1 : -1;
  const back = z - f * (SHELF_D / 2 + 0.05), front = z + f * (SHELF_D / 2 + ACCESS);
  return { minX: x - SHELF_W / 2 - 0.05, maxX: x + SHELF_W / 2 + 0.05, minZ: Math.min(back, front), maxZ: Math.max(back, front) };
}

const MASK = 0.25;
const MW = Math.ceil((ROOM.maxX - ROOM.minX) / MASK);
const MH = Math.max(1, Math.ceil((SHELF_ZONE_FRONT - ROOM.minZ) / MASK));
/**
 * Raster (0,25 m) über den Regalbereich: 1 = dort darf gebaut werden (verschrottet, kein Gang, kein Regal),
 * 2 = nur Förderbänder (Mittelgang: Bänder sind begehbar, so kommen sie aus den Regalgängen heraus).
 * Wird nach jedem Verschrotten neu berechnet. Ohne verschrottete Regale ist alles gesperrt.
 */
export function shelfZoneMask(scrapped) {
  const m = new Uint8Array(MW * MH);
  if (!scrapped || !scrapped.size) return m;
  const stamp = (r, v) => {
    const i0 = Math.max(0, Math.ceil((r.minX - ROOM.minX) / MASK - 0.5)), i1 = Math.min(MW - 1, Math.floor((r.maxX - ROOM.minX) / MASK - 0.5));
    const j0 = Math.max(0, Math.ceil((r.minZ - ROOM.minZ) / MASK - 0.5)), j1 = Math.min(MH - 1, Math.floor((r.maxZ - ROOM.minZ) / MASK - 0.5));
    for (let j = j0; j <= j1; j++) m.fill(v, j * MW + i0, j * MW + i1 + 1);
  };
  for (const i of scrapped) stamp(shelfTile(i), 1);
  for (let i = 0; i < SHELF_PLACES.length; i++) if (!scrapped.has(i)) stamp(shelfKeepout(i), 0);
  stamp({ minX: -AISLE_HALF, maxX: AISLE_HALF, minZ: ROOM.minZ, maxZ: SHELF_ZONE_FRONT }, 2);
  stamp(boxRect(DOOR.x, DOOR.z + 1.5, 2.2, 1.6), 0);
  return m;
}
/** Liegt der Punkt im Regalbereich auf freigegebener Fläche? belt = auch Mittelgang (nur für Förderbänder). */
export function maskFree(mask, x, z, belt = false) {
  if (!mask) return false;
  const i = Math.floor((x - ROOM.minX) / MASK), j = Math.floor((z - ROOM.minZ) / MASK);
  if (i < 0 || j < 0 || i >= MW || j >= MH) return false;
  const v = mask[j * MW + i];
  return v === 1 || (belt && v === 2);
}
/** Rechteck vollständig auf freigegebener Fläche (nur der Teil im Regalbereich zählt)? */
function rectInMask(mask, r) {
  const z1 = Math.min(r.maxZ, SHELF_ZONE_FRONT);
  for (let z = r.minZ + MASK / 2; z < z1; z += MASK / 2) for (let x = r.minX + MASK / 2; x < r.maxX; x += MASK / 2) if (!maskFree(mask, x, z)) return false;
  return true;
}

/** Grund, warum eine Station hier nicht stehen darf, oder null. mask = shelfZoneMask der verschrotteten Regale. */
export function placementProblem(cand, stations, ignoreId, removed = [], mask = null) {
  const ring = stationRect(cand, 1.0); // Platz für Helfer rundherum
  if (ring.minX < ROOM.minX || ring.maxX > ROOM.maxX || ring.minZ < ROOM.minZ || ring.maxZ > ROOM.maxZ) return 'zu nah an der Wand';
  if (ring.minZ < SHELF_ZONE_FRONT && !rectInMask(mask, ring)) {
    return mask && mask.includes(1) ? 'zu nah an Regalen oder am Mittelgang' : 'Regalgänge müssen frei bleiben – leere Regale kannst du verschrotten (Entf)';
  }
  for (const z of RESERVED) if ((!z.id || !removed.includes(z.id)) && rectsOverlap(ring, z)) return 'Platz ist reserviert';
  for (const o of stations) {
    if (o.id === ignoreId) continue;
    if (rectsOverlap(ring, stationRect(o, 0.6))) return 'zu nah an einer anderen Station';
  }
  return null;
}
