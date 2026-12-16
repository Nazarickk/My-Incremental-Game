// Grundriss der Etage: Raumgröße, Regalreihen, feste Punkte (Tür, Schacht, Terminal),
// Stationstypen mit Sitzplätzen und Platzierungsregeln. Keine Grafik hier.

export const ROOM = { minX: -25, maxX: 25, minZ: -20, maxZ: 20, h: 5 };

export const SHELF_W = 2.55;
export const SHELF_D = 0.6;

// Regalreihen im hinteren Teil des Raums, links und rechts vom Mittelgang zur Tür.
// Je Block 7 Spalten; Reihen: Wandreihe + zwei Doppelreihen (Rücken an Rücken).
export const SHELF_PLACES = (() => {
  const out = [];
  const cols = [];
  for (let i = 0; i < 7; i++) cols.push(-22.3 + i * 2.65);
  const xs = [...cols, ...cols.map((x) => -x).reverse()];
  const rows = [
    [-19.62, 0], // Wandreihe, Front nach vorne
    [-14.32, Math.PI], [-13.68, 0], // Doppelreihe A
    [-8.32, Math.PI], [-7.68, 0], // Doppelreihe B
  ];
  for (const [z, ry] of rows) for (const x of xs) out.push([x, z, ry]);
  return out;
})();

// Bereich, in dem nichts platziert werden darf (Regalblöcke inkl. Gänge bleiben frei begehbar).
export const SHELF_ZONE_FRONT = -7.38;

export const DOOR = { x: 0, z: -19.95, w: 2.75 };
export const CHUTE = { x: 24.9, z: 12, ry: -Math.PI / 2 }; // in der rechten Wand
export const CHUTE_DROP = { x: 23.7, z: 12 };
export const TERMINAL = { x: -3.5, z: 17.8, ry: 0.5 };
export const PLAYER_START = { x: 0, z: 15 };
export const BREAK_AREA = { x: -7, z: 17.5 }; // hier warten Helfer ohne Platz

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
  { type: 'table', x: -12, z: 0, rot: 0 },
  { type: 'grading', x: 6, z: 6, rot: 0 },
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
  boxRect(DOOR.x, -18.5, 2.2, 1.6),
  boxRect(CHUTE_DROP.x, CHUTE.z, 2.0, 2.0),
  boxRect(TERMINAL.x, TERMINAL.z, 1.3, 1.3),
  boxRect(PLAYER_START.x, PLAYER_START.z + 2, 1.5, 3),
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
