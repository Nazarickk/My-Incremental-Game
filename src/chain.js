// Die Helfer-Kette in Zahlen: Regal-Roboter → Sammelstation → Öffnungstisch → Grading-Station → Schacht.
// Läuft auch in Node (scripts/balance-sim.mjs). Anzeige im Menü: ui.js chainHtml(), Reiter „Einrichtung“ und „Personal“.
import { NPC, robotLoad, gradeLoad, collectorsFor, CHUTE_LINES, mergersFor } from './upgrades.js';

export const PACK_N = 15; // Karten je Pack

/** Packs je Sekunde, die ein Roboter aus `dist` Metern Entfernung heranschafft. */
export const robotRate = (S, dist) => robotLoad(S) / ((2 * dist) / (2.6 * S.robotSpeed * S.npcSpeed) + 1 / S.npcSpeed);
/** Packs je Sekunde eines Öffners bzw. einer Graderin. */
export const openerRate = (S) => (S.npcCap * S.npcSpeed * S.openerSpeed) / NPC.openWork;
export const graderRate = (S) => ((gradeLoad(S) / (PACK_N * (1 + (S.bonusPack || 0)))) * S.npcSpeed * S.graderSpeed) / NPC.gradeWork;

/**
 * n: { robots, openers, graders (arbeitende Helfer), tables, gradings, collectors, mergers, fedTables (Tische mit Zulauf), looseTables, looseGradings (ohne Band weg) }
 * Rückgabe: { robots, openers, graders (Packs/s), belts, slow: Engpass oder null, need: { collectors, gradings, mergers }, hints: [] }
 */
export function chainInfo(S, n, dist) {
  const seats = NPC.seats;
  const out = {
    robots: n.robots * robotRate(S, dist),
    openers: Math.min(n.openers, seats * n.tables) * openerRate(S),
    graders: Math.min(n.graders, seats * n.gradings) * graderRate(S),
    belts: (Math.min(n.tables, CHUTE_LINES) * S.beltCap) / PACK_N,
    need: { collectors: collectorsFor(n.tables), gradings: n.tables, mergers: mergersFor(n.gradings) },
    slow: null, hints: [],
  };
  if (!n.robots && !n.openers) return out;
  const list = [['robots', out.robots], ['openers', out.openers], ['belts', out.belts]];
  if (S.grading) list.push(['graders', out.graders]);
  list.sort((a, b) => a[1] - b[1]);
  out.slow = list[0][0];
  const many = (k, one, more) => (k === 1 ? `1 ${one}` : `${k} ${more}`);
  if (n.collectors < out.need.collectors) out.hints.push(`${many(out.need.collectors - n.collectors, 'Sammelstation fehlt', 'Sammelstationen fehlen')} (eine versorgt 3 Tische)`);
  if (n.tables > n.fedTables) out.hints.push(`${many(n.tables - n.fedTables, 'Tisch bekommt', 'Tische bekommen')} keine Packs: Band von einer Sammelstation legen`);
  if (S.grading && n.gradings < n.tables) out.hints.push(`${many(n.tables - n.gradings, 'Grading-Station fehlt', 'Grading-Stationen fehlen')} (eine je Tisch)`);
  if (n.looseTables + n.looseGradings) out.hints.push(`${many(n.looseTables + n.looseGradings, 'Station hat', 'Stationen haben')} kein Band zum Weiterleiten der Karten`);
  if (n.looseGradings && n.gradings > CHUTE_LINES && n.mergers < out.need.mergers) out.hints.push(`${many(out.need.mergers - n.mergers, 'Merger fehlt', 'Merger fehlen')} (einer fasst 3 Grading-Stationen zusammen)`);
  if (n.openers > seats * n.tables) out.hints.push(`${many(n.openers - seats * n.tables, 'Öffner hat', 'Öffner haben')} keinen Platz: Tisch aufstellen`);
  if (n.graders > seats * n.gradings) out.hints.push(`${many(n.graders - seats * n.gradings, 'Graderin hat', 'Graderinnen haben')} keinen Platz: Grading-Station aufstellen`);
  return out;
}
export const SLOW_TIP = {
  robots: 'Mehr Regal-Roboter oder Roboter-Turbo',
  openers: 'Mehr Öffner und Tische oder Öffner-Training',
  graders: 'Mehr Graderinnen oder Grading-Routine',
  belts: 'Förderband-Ausbau oder Förderband-Motor',
};
