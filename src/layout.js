// Grundriss der Etage: Raumgröße, Regalreihen, feste Punkte (Tür, Schacht, Terminal),
// Stationstypen mit Sitzplätzen und Platzierungsregeln. Keine Grafik hier.

export const ROOM = { minX: -30, maxX: 30, minZ: -50, maxZ: 30, h: 5 };

export const SHELF_W = 2.55;
export const SHELF_D = 0.6;

// Regalreihen im hinteren Teil der Halle, links und rechts vom Mittelgang zur Tür.
// Je Block 10 Spalten; Reihen: Wandreihe + 12 Doppelreihen (Rücken an Rücken) = 25 Regalreihen × 20 = 500 Regale.
const COL_X = [];
for (let i = 0; i < 10; i++) COL_X.push(-28.3 + i * 2.65);
const ROW_PITCH = 4.28; // Doppelreihe + Gang
const FIRST_DOUBLE = ROOM.minZ + 4.6;
export const SHELF_ROWS = (() => {
  const rows = [{ z: ROOM.minZ + 0.38, faces: [0], name: 'A' }];
  for (let k = 0; k < 12; k++) {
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
export const BLOCK_X = 16.375; // Mitte eines Regalblocks (für Reihenschilder)

// Bereich, in dem nichts platziert werden darf (Regalblöcke inkl. Gänge bleiben frei begehbar).
export const SHELF_ZONE_FRONT = FIRST_DOUBLE + 11 * ROW_PITCH + 1.9;

export const DOOR = { x: 0, z: ROOM.minZ + 0.05, w: 2.75 };
export const CHUTE = { x: ROOM.maxX - 0.1, z: 22, ry: -Math.PI / 2 }; // in der rechten Wand
export const CHUTE_DROP = { x: ROOM.maxX - 1.3, z: 22 };
export const TERMINAL = { x: -3.5, z: 27.8, ry: 0.5 };
export const PLAYER_START = { x: 0, z: 25 };
export const BREAK_AREA = { x: -7, z: 27.5 }; // hier warten Helfer ohne Platz

// Deko beim Eingang: Kasse, Vitrine, Kartons [x, z, y, w, h, d, Aufdruck], Pflanzen [x, z, Größe]
export const DECOR = {
  counter: { x: 11, z: 28.6 },
  showcase: { x: -14, z: 29.2 },
  boxes: [
    [-28.9, 28.9, 0, 0.7, 0.5, 0.55, 'ERWACHEN'], [-28.85, 28.9, 0.5, 0.6, 0.45, 0.5, ''], [-28.1, 29.2, 0, 0.6, 0.5, 0.5, 'ERWACHEN'],
    [29.0, 28.8, 0, 0.7, 0.55, 0.6, 'ERWACHEN'], [29.0, 28.8, 0.55, 0.6, 0.4, 0.5, ''], [28.2, 29.2, 0, 0.55, 0.45, 0.5, 'SCHATTENREICH'],
  ],
  plants: [[-29.4, 18, 1.1], [29.4, 14, 1.0], [-2.4, ROOM.minZ + 0.5, 0.9], [2.4, ROOM.minZ + 0.5, 0.9], [-19.5, 29.4, 1.0], [19.5, 29.4, 1.0]],
};

/**
 * Stationstypen. Maße in Metern (w entlang lokal x, d entlang lokal z).
 * Der Spieler arbeitet von vorne (+z lokal). Sitzplätze sind Stehplätze der Helfer.
 */
export const STATION_TYPES = {
  table: {
    name: 'Öffnungstisch', short: 'Tisch', w: 2.5, d: 1.1,
    seats: [[-0.8, -0.95], [0, -0.95], [0.8, -0.95], [-1.7, -0.2], [1.7, -0.2]],
    robotDrop: [-1.75, 0.85],
    pickup: [1.0, 1.0], // Ablage (ungegradete Karten)
  },
  grading: {
    name: 'Grading-Station', short: 'Grading', w: 2.0, d: 1.1,
    seats: [[-0.5, -0.95], [0.5, -0.95], [-1.5, -0.2], [-1.5, 0.75]],
    pickup: [1.0, 1.0], // fertige Karten
  },
};

export const DEFAULT_STATIONS = [
  { type: 'table', x: -12, z: 10, rot: 0 },
  { type: 'grading', x: 6, z: 16, rot: 0 },
];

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
export const RESERVED = [
  boxRect(DOOR.x, DOOR.z + 1.5, 2.2, 1.6),
  boxRect(CHUTE_DROP.x, CHUTE.z, 2.0, 2.0),
  boxRect(TERMINAL.x, TERMINAL.z, 1.3, 1.3),
  boxRect(PLAYER_START.x, PLAYER_START.z + 2, 1.5, 3),
  boxRect(BREAK_AREA.x, BREAK_AREA.z - 0.8, 2.2, 1.8),
  boxRect(DECOR.counter.x, DECOR.counter.z, 1.7, 0.6),
  boxRect(DECOR.showcase.x, DECOR.showcase.z, 1.3, 0.5),
  boxRect(-28.6, 29, 1, 1), boxRect(28.6, 29, 1, 1),
  ...DECOR.plants.map(([x, z]) => boxRect(x, z, 0.4, 0.4)),
];

/** Grund, warum eine Station hier nicht stehen darf, oder null. */
export function placementProblem(cand, stations, ignoreId) {
  const ring = stationRect(cand, 1.0); // Platz für Helfer rundherum
  if (ring.minX < ROOM.minX || ring.maxX > ROOM.maxX || ring.minZ < ROOM.minZ || ring.maxZ > ROOM.maxZ) return 'zu nah an der Wand';
  if (ring.minZ < SHELF_ZONE_FRONT) return 'Regalgänge müssen frei bleiben';
  for (const z of RESERVED) if (rectsOverlap(ring, z)) return 'Platz ist reserviert';
  for (const o of stations) {
    if (o.id === ignoreId) continue;
    if (rectsOverlap(ring, stationRect(o, 0.6))) return 'zu nah an einer anderen Station';
  }
  return null;
}
