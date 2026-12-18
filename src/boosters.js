// Booster-Sorten: auf jeder Etage wählt man, welche Packs man aufreißt.
// • Set: Gemischt (die Regale zeigen die Sets der Etage, jedes Pack ist ein Booster seines Regals) oder ein
//   bestimmtes Magic-Set der Etage: Dann öffnen du und deine Öffner nur noch Booster dieses Sets und füllen
//   gezielt seine Album-Seite. Kostet nichts extra.
// • Qualität: Standard, Premium oder Sammler-Edition. Höhere Qualität = wertvollere Karten und mehr Treffer,
//   aber das Aufreißen dauert länger (in der Hand, mit der mechanischen Hand und bei den Öffnern am Tisch).
//   Ein Pack bleibt ein Pack: Wer Premium öffnet, verdient mehr pro Sekunde, leert die Etage aber langsamer.
// Die Wahl gilt für die ganze Etage (alle Öffner) und wird pro Etage gespeichert (st.booster[Etage]).
import { FLOORS } from './floors.js';
import { MSETS, setsOfFloor } from './mtgsets.js';
import { isDeckMode } from './mode.js';

/** Set-Wahl einer Etage: 'alle' oder ein Set-Code der Etage (Deckbau-Modus: jedes Set; „alle“ bleibt der Mix der Etage). */
export const boosterSets = (f) => ['alle', ...(isDeckMode() ? [...setsOfFloor(f), ...MSETS.map((m) => m.i).filter((i) => MSETS[i].floor !== f)] : setsOfFloor(f)).map((i) => MSETS[i].code)];
/** Farbton eines Sets für Knöpfe (nach seiner Hauptfarbe). */
const COL_HEX = { licht: '#f3ecd2', flut: '#5b9dff', schatten: '#8a7a99', glut: '#e8573a', hain: '#3fae5a' };
export const setHex = (code) => {
  const s = MSETS.find((x) => x.code === code);
  return s && s.cols[0] ? COL_HEX[s.cols[0]] : '#c9b6ff';
};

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

/** Name des Boosters einer Etage (Packungs-Art), z. B. „Play-Booster“. */
export const baseName = (f) => FLOORS[f].booster.replace(/\s*„.*“$/, '');

/** Gewählte Sorte der Etage f (mit Standardwerten). */
export function boosterOf(st, f) {
  const b = (st.booster || {})[f] || {};
  const grade = GRADES[b.grade | 0] ? b.grade | 0 : 0;
  const set = boosterSets(f).includes(b.set) ? b.set : 'alle';
  return { set, grade };
}

/** Ist die Qualitätsstufe g freigeschaltet? */
export const gradeOpen = (st, g) => g === 0 || (st.reached || 0) > 0 || (st.stats.opened || 0) >= GRADES[g].req;

/** Anzeigename, z. B. „Kaldheim · Premium“ oder „Gemischt (alle Sets der Etage)“. */
export function boosterName(f, sel) {
  const g = GRADES[sel.grade];
  const s = sel.set === 'alle' ? null : MSETS.find((x) => x.code === sel.set);
  return `${s ? `${s.name}-${s.kind}` : 'Gemischte Booster'}${g.id ? ` ${g.name}` : ''}`;
}

/** Sorte auf die abgeleiteten Spielwerte S anwenden (nach derive und Werkzeugen). */
export function applyBooster(S, sel) {
  const g = GRADES[sel.grade] || GRADES[0];
  const s = sel.set === 'alle' ? null : MSETS.find((x) => x.code === sel.set);
  S.boosterSet = s ? s.i : null;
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
