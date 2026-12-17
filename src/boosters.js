// Booster-Sorten: auf jeder Etage wählt man, welche Packs man aufreißt.
// • Farbe: Gemischt (alle Karten) oder ein Farb-Booster, der nur Karten dieser Farbe enthält.
//   Farb-Booster kosten nichts extra: Mit ihnen füllt man gezielt die Album-Seiten einer Farbe.
// • Qualität: Standard, Premium oder Sammler-Edition. Höhere Qualität = wertvollere Karten und mehr Treffer,
//   aber das Aufreißen dauert länger (in der Hand, mit der mechanischen Hand und bei den Öffnern am Tisch).
//   Ein Pack bleibt ein Pack: Wer Premium öffnet, verdient mehr pro Sekunde, leert die Etage aber langsamer.
// Die Wahl gilt für die ganze Etage (alle Öffner) und wird pro Etage gespeichert (st.booster[Etage]).
import { FLOORS } from './floors.js';

/** Farben der Farb-Booster (Schlüssel wie card.cols). 'alle' = gemischter Booster, 'farblos' = Karten ohne Farbe. */
export const BOOSTER_COLORS = ['alle', 'licht', 'flut', 'schatten', 'glut', 'hain', 'farblos'];
export const COLOR_ICON = { alle: '🌈', licht: '☀️', flut: '💧', schatten: '💀', glut: '🔥', hain: '🌳', farblos: '⚙️' };
/** Farbtöne für Knöpfe im Menü. */
export const COLOR_HEX = { alle: '#c9b6ff', licht: '#f3ecd2', flut: '#5b9dff', schatten: '#8a7a99', glut: '#e8573a', hain: '#3fae5a', farblos: '#b9c2cb' };

/**
 * Qualitätsstufen. time = Faktor auf die Öffnungsdauer, value = Faktor auf den Kartenwert,
 * mythic/foil = zusätzliche Chance (absolut), hit = Faktor auf Bonus-Treffer, special = Faktor auf Special Art.
 * req = so viele Packs muss man insgesamt geöffnet haben (ab dem 1. Stock ist alles frei).
 * Abgestimmt (tools: siehe docs/upgrades.md) auf etwa: Premium ×2,6 Wert pro Pack, Sammler ×8,
 * also pro Sekunde etwas mehr Geld als Standard, dafür langsamerer Fortschritt auf der Etage.
 */
export const GRADES = [
  { id: 0, name: 'Standard', short: 'Standard', time: 1, value: 1, mythic: 0, foil: 0, hit: 1, special: 1, req: 0 },
  { id: 1, name: 'Premium', short: 'Premium', time: 2.2, value: 2.2, mythic: 0.06, foil: 0.15, hit: 2.5, special: 1.5, req: 500 },
  { id: 2, name: 'Sammler-Edition', short: 'Sammler', time: 6, value: 5.1, mythic: 0.15, foil: 0.35, hit: 6, special: 3, req: 5000 },
];

/** Name des Boosters einer Etage, ohne Anführungszeichen-Zusatz (z. B. „Draft-Booster“). */
export const baseName = (f) => FLOORS[f].booster.replace(/\s*„.*“$/, '');
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** Gewählte Sorte der Etage f (mit Standardwerten). */
export function boosterOf(st, f) {
  const b = (st.booster || {})[f] || {};
  const grade = GRADES[b.grade | 0] ? b.grade | 0 : 0;
  const col = BOOSTER_COLORS.includes(b.col) ? b.col : 'alle';
  return { col, grade };
}

/** Ist die Qualitätsstufe g freigeschaltet? */
export const gradeOpen = (st, g) => g === 0 || (st.reached || 0) > 0 || (st.stats.opened || 0) >= GRADES[g].req;

/** Anzeigename, z. B. „Set-Booster Premium · Blau“. colNames = COL_NAMES aus cards.js. */
export function boosterName(f, sel, colNames) {
  const g = GRADES[sel.grade];
  const base = cap(baseName(f));
  const col = sel.col === 'alle' ? 'Gemischt' : colNames[sel.col === 'farblos' ? 'neutral' : sel.col] || sel.col;
  return `${base}${g.id ? ` ${g.name}` : ''} · ${col}`;
}

/** Sorte auf die abgeleiteten Spielwerte S anwenden (nach derive und Werkzeugen). */
export function applyBooster(S, sel) {
  const g = GRADES[sel.grade] || GRADES[0];
  S.boosterCol = sel.col === 'alle' ? null : sel.col;
  S.boosterGrade = g.id;
  S.boosterValue = g.value;
  S.boosterTime = g.time;
  if (g.id) {
    S.mythic = Math.min(0.6, S.mythic + g.mythic);
    S.foil = Math.min(0.9, S.foil + g.foil);
    S.special = Math.min(0.5, S.special * g.special);
    S.bonusHit = (S.bonusHit ?? 0.02) * g.hit;
  }
  S.openTime *= g.time;
  if (S.mechTime) S.mechTime *= g.time;
  S.openerSpeed /= g.time;
  return S;
}
