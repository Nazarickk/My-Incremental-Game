// Kartenset „Erwachen“ (ERW): alle Karten des ersten Boosters, eigene Namen, Texte und Bilder.
// Rahmen und Kartenbild werden als SVG gebaut und als Bild-URL zwischengespeichert.
import { drawArt, PALETTES, INK, mix } from './cardart.js';

export const SET = { code: 'ERW', name: 'Erwachen' };

// Essenz-Farben in Kosten: F Glut, W Flut, H Hain, L Licht, S Schatten
const COST_COL = { F: 'glut', W: 'flut', H: 'hain', L: 'licht', S: 'schatten' };
export const COL_NAMES = { glut: 'Glut', flut: 'Flut', hain: 'Hain', licht: 'Licht', schatten: 'Schatten', neutral: 'Farblos' };
export const COL_INDEX = { glut: 0, flut: 1, hain: 2, licht: 3, schatten: 4, neutral: 5 };
export const RARITY_NAMES = { C: 'Common', U: 'Uncommon', R: 'Rare', M: 'Mythic', S: 'Special Art' };
const TYPE_NAMES = { K: 'Kreatur', A: 'Artefakt', AK: 'Artefakt-Kreatur', S: 'Sofortzauber', H: 'Hexerei', L: 'Land' };

const cr = (k, o = {}) => ({ kind: 'creature', k, ...o });
const it = (k, o = {}) => ({ kind: 'item', k, ...o });
const sp = (k, o = {}) => ({ kind: 'spell', k, ...o });
const ld = (k, o = {}) => ({ kind: 'land', k, ...o });

// [Name, Farben, Typ, Untertyp, Seltenheit, Kosten, Stärke/Widerstand, Regeltext, Flavor, Bild, Extras]
const RAW = [
  // ---------------- GLUT ----------------
  ['Funkenwichtel', 'glut', 'K', 'Kobold', 'C', '1F', '1/1', 'Wenn der Funkenwichtel ins Spiel kommt, verursacht er 1 Schaden an einem beliebigen Ziel.', 'Er hat das Streichholz nicht erfunden. Er benutzt es nur sehr, sehr oft.', cr('wichtel', { body: '#ff8a5c' })],
  ['Glutkobold-Rabauke', 'glut', 'K', 'Kobold Krieger', 'C', '2F', '2/1', 'Eilig (kann im Zug, in dem er ins Spiel kommt, angreifen).', '„Erst anzünden, dann fragen!“', cr('wichtel', { body: '#d9483a', flip: true })],
  ['Aschefuchs', 'glut', 'K', 'Fuchs', 'C', '1F', '2/1', 'Eilig.', 'Seine Spuren glimmen noch Stunden später.', cr('fuchs', { body: '#ff7a3d', fire: [150, 58, 0.6] })],
  ['Lavakröte', 'glut', 'K', 'Kröte', 'C', '2F', '1/4', 'Immer wenn die Lavakröte geblockt wird, erhält sie +2/+0 bis zum Ende des Zuges.', 'Wer sie küsst, verbrennt sich die Lippen.', cr('kroete', { body: '#e0563a', accent: '#ffd84a' })],
  ['Kraterkäfer', 'glut', 'K', 'Insekt', 'C', '3F', '3/2', 'Panzer 1 (Schaden an dieser Kreatur wird um 1 verringert).', null, cr('kaefer', { body: '#c23b22', accent: '#ffb347' })],
  ['Funkenregen', 'glut', 'S', '', 'C', 'F', null, 'Der Funkenregen verursacht 2 Schaden an einem beliebigen Ziel.', 'Hübsch anzusehen. Aus sicherer Entfernung.', sp('meteor')],
  ['Hitzewallung', 'glut', 'H', '', 'C', '1F', null, 'Bis zu zwei Kreaturen erhalten +2/+0 und Eilig bis zum Ende des Zuges.', null, sp('explosion')],
  ['Magmaschmied-Golem', 'glut', 'K', 'Golem', 'U', '4F', '4/3', 'Immer wenn der Magmaschmied-Golem angreift, verursacht er 1 Schaden an jedem Gegner.', 'Gebaut, um zu schmieden. Geblieben, um zu zerschmettern.', cr('golem', { body: '#6b4a44', accent: '#ff8a3d' })],
  ['Kichernde Feuerfledermaus', 'glut', 'K', 'Fledermaus', 'U', '2F', '2/1', 'Fliegt. Eilig.', 'Man hört sie lange, bevor man sie riecht.', cr('fledermaus', { body: '#ff6b4a', fire: [100, 30, 0.5] })],
  ['Vulkanhamster', 'glut', 'K', 'Hamster', 'U', '1F', '1/2', 'Immer wenn du einen Zauber wirkst, erhält der Vulkanhamster +1/+0 bis zum Ende des Zuges.', 'Klein, wütend, feuerfest.', cr('hamster', { body: '#ff9a5c', fire: [128, 70, 0.6] })],
  ['Kesselexplosion', 'glut', 'S', '', 'U', '2F', null, 'Die Kesselexplosion verursacht 3 Schaden an jeder Kreatur mit Stärke 2 oder weniger.', '„Ich hab doch nur umgerührt!“', sp('explosion')],
  ['Meteorschauer', 'glut', 'H', '', 'U', '3FF', null, 'Der Meteorschauer verursacht 4 Schaden, beliebig aufgeteilt auf eine oder mehrere Kreaturen.', null, sp('meteor', { bg: 'schatten' })],
  ['Aschephönix', 'glut', 'K', 'Phönix', 'R', '2FF', '3/2', 'Fliegt, Eilig. Wenn der Aschephönix stirbt, kehrt er am Ende des Zuges ins Spiel zurück.', 'Er stirbt so oft, dass er den Weg auswendig kennt.', cr('vogel', { body: '#ff6b4a', accent: '#ffd84a', fire: [100, 40, 0.8], glow: '#ffb347' })],
  ['Krater-Berserker', 'glut', 'K', 'Kobold Berserker', 'R', '3F', '4/2', 'Eilig. Der Krater-Berserker greift in jedem Kampf an, falls möglich.', 'Pause ist für Leute mit Geduld.', cr('ritter', { body: '#c23b22', accent: '#ffd84a' })],
  ['Feuersturm-Kreisel', 'glut', 'H', '', 'R', '3FF', null, 'Der Feuersturm-Kreisel verursacht 5 Schaden an jeder Kreatur, die nicht fliegt.', 'Wetterbericht für heute: wechselhaft, mit Neigung zu Weltuntergang.', sp('tornado')],
  ['Ignivar, der Weltenbrand', 'glut', 'K', 'Drache', 'M', '4FF', '6/6', 'Fliegt. Immer wenn Ignivar angreift, verursacht er 3 Schaden an jedem Gegner und an jeder anderen Kreatur.', 'Der Himmel wurde orange. Dann wurde er still.', cr('drache', { body: '#e8452c', accent: '#ffd84a', fire: [40, 56, 1.1], glow: '#ffb347', crown: [78, 26, 0.8] }), { leg: true, vm: 2 }],

  // ---------------- FLUT ----------------
  ['Pfützenschleim', 'flut', 'K', 'Schleim', 'C', '1W', '1/2', 'Immer wenn der Pfützenschleim blockt, ziehe eine Karte und wirf dann eine Karte ab.', 'Er war mal ein Ozean. Dann kam der Sommer.', cr('schleim', { body: '#47a8ff' })],
  ['Gezeitenkrake', 'flut', 'K', 'Krake', 'C', '3W', '2/4', 'Wenn die Gezeitenkrake ins Spiel kommt, schicke eine Kreatur auf die Hand ihres Besitzers zurück.', null, cr('oktopus', { body: '#5b8cff' })],
  ['Sturmeule', 'flut', 'K', 'Vogel', 'C', '2W', '1/2', 'Fliegt. Wenn die Sturmeule ins Spiel kommt, sieh dir die obersten zwei Karten deines Stapels an.', 'Sie kennt jeden Wind beim Vornamen.', cr('eule', { body: '#6aa7e8' })],
  ['Muschelschildkröte', 'flut', 'K', 'Schildkröte', 'C', '2W', '0/5', 'Wachsam (greift an, ohne müde zu werden).', 'Geduld ist auch eine Rüstung.', cr('schildkroete', { body: '#47a8ff', accent: '#ff8fb8' })],
  ['Nebelgeist', 'flut', 'K', 'Geist', 'C', '1W', '1/1', 'Fliegt. Der Nebelgeist kann nur von fliegenden Kreaturen geblockt werden.', null, cr('geist', { body: '#bfe4ff', accent: '#7ef0ff' })],
  ['Strudel', 'flut', 'S', '', 'C', '1W', null, 'Schicke eine Kreatur auf die Hand ihres Besitzers zurück.', '„Wo ist mein Ritter hin?“ – „Gute Frage.“', sp('wirbel')],
  ['Flaschenpost', 'flut', 'H', '', 'C', '2W', null, 'Ziehe zwei Karten.', 'Inhalt: eine Karte. Zustand: leicht feucht.', sp('welle')],
  ['Himmelswal', 'flut', 'K', 'Wal', 'U', '5W', '5/5', 'Fliegt.', 'Wenn er singt, regnet es drei Tage lang.', cr('wal', { body: '#5b9dff' })],
  ['Tiefsee-Lehrling', 'flut', 'K', 'Magier', 'U', '1W', '1/1', 'Immer wenn du einen Sofortzauber wirkst, ziehe eine Karte.', 'Lektion eins: nicht ertrinken.', cr('magier', { body: '#3b7fd9' })],
  ['Riffschlange', 'flut', 'K', 'Schlange', 'U', '3W', '3/3', 'Die Riffschlange kann nicht geblockt werden, solange du mehr Karten auf der Hand hast als ein Gegner.', null, cr('schlange', { body: '#2fb8c9' })],
  ['Nein, danke!', 'flut', 'S', '', 'U', '1WW', null, 'Neutralisiere einen Zauber.', 'Höflich, aber bestimmt.', sp('schild')],
  ['Große Flut', 'flut', 'H', '', 'U', '3WW', null, 'Schicke alle Kreaturen mit Stärke 3 oder weniger auf die Hand ihrer Besitzer zurück.', null, sp('welle')],
  ['Kapitänin Perlmuschel', 'flut', 'K', 'Seefahrerin', 'R', '2WW', '2/3', 'Andere Flut-Kreaturen, die du kontrollierst, erhalten +1/+1.', '„Kurs halten! Und jemand soll den Wal füttern.“', cr('magier', { body: '#2a6fc9', accent: '#ffe066' })],
  ['Spiegelsee-Geist', 'flut', 'K', 'Geist', 'R', '3W', '3/3', 'Fliegt. Wenn der Spiegelsee-Geist ins Spiel kommt, erschaffe einen Spielstein, der eine Kopie einer anderen Kreatur ist.', 'Schau ihn an, und er schaut zurück. Mit deinem Gesicht.', cr('geist', { body: '#a9d8ff', accent: '#ffffff', glow: '#7ef0ff' })],
  ['Zeitstau', 'flut', 'H', '', 'R', '4WW', null, 'Nimm nach diesem Zug einen zusätzlichen Zug.', 'Montags gibt es zwei Dienstage.', sp('wirbel', { bg: 'schatten' })],
  ['Aquorra, Herrin der Tiefe', 'flut', 'K', 'Krake', 'M', '4WW', '6/6', 'Ziehe zu Beginn deines Zuges eine zusätzliche Karte. Kreaturen deiner Gegner erhalten -1/-0.', 'Das Meer gehört ihr. Der Rest ist nur geliehen.', cr('oktopus', { body: '#3a5fe0', accent: '#7ef0ff', glow: '#7ef0ff', crown: [100, 22, 1.1] }), { leg: true, vm: 1.6 }],

  // ---------------- HAIN ----------------
  ['Moospilzling', 'hain', 'K', 'Pilz', 'C', 'H', '1/1', 'Wenn der Moospilzling stirbt, erschaffe einen 1/1 Pilz-Spielstein.', 'Wo einer wächst, wachsen bald zwölf.', cr('pilz', { body: '#4fcf6a' })],
  ['Waldkäfer', 'hain', 'K', 'Insekt', 'C', '1H', '2/2', '', 'Sein Panzer glänzt nach jedem Regen wie neu.', cr('kaefer', { body: '#3fb65a', accent: '#ffe066' })],
  ['Rankenwolf', 'hain', 'K', 'Wolf', 'C', '2H', '3/2', 'Pirschend (kann nur von Kreaturen mit Stärke 2 oder mehr geblockt werden).', null, cr('wolf', { body: '#6f8f6a', accent: '#ffe066' })],
  ['Eichelhamster', 'hain', 'K', 'Hamster', 'C', 'H', '1/1', 'Wenn der Eichelhamster ins Spiel kommt, erhältst du eine Essenz einer Farbe deiner Wahl.', 'Er hat Vorräte für drei Winter. In den Backen.', cr('hamster', { body: '#c98b5a' })],
  ['Kristallhirsch-Kitz', 'hain', 'K', 'Hirsch', 'C', '2H', '2/3', '', 'Die Kristalle wachsen mit. Das Kitz findet das noch witzig.', cr('hirsch', { body: '#d09a6a', accent: '#bff5ff' })],
  ['Saftschub', 'hain', 'S', '', 'C', 'H', null, 'Eine Kreatur erhält +3/+3 bis zum Ende des Zuges.', null, sp('ranken')],
  ['Sprießende Pfade', 'hain', 'H', '', 'C', '1H', null, 'Suche in deinem Stapel nach einer Landkarte und bringe sie ins Spiel. Mische danach.', 'Der Wald baut seine Wege selbst.', sp('ranken', { bg: 'licht' })],
  ['Rindenwächter', 'hain', 'K', 'Baumwesen', 'U', '4H', '3/6', 'Wachsam. Andere Kreaturen, die du kontrollierst, erhalten +0/+1.', '„Hmmm … zu … schnell …“', cr('baumwesen', { body: '#4fcf6a' })],
  ['Kristallhirsch', 'hain', 'K', 'Hirsch', 'U', '3H', '4/3', 'Immer wenn der Kristallhirsch angreift, erhältst du 2 Lebenspunkte.', null, cr('hirsch', { body: '#b97f50', accent: '#7ef0ff', sparkles: true })],
  ['Pilzkönig', 'hain', 'K', 'Pilz Adliger', 'U', '3H', '2/2', 'Pilze, die du kontrollierst, erhalten +1/+1.', 'Sein Reich ist klein, feucht und erstaunlich loyal.', cr('pilz', { body: '#e04a4a', crown: [100, 24, 1] })],
  ['Dornenhecke', 'hain', 'S', '', 'U', '1H', null, 'Verhindere in diesem Zug allen Kampfschaden.', null, sp('ranken', { bg: 'schatten' })],
  ['Käferschwarm', 'hain', 'H', '', 'U', '3HH', null, 'Erschaffe drei 2/2 grüne Käfer-Spielsteine.', 'Ein Käfer ist niedlich. Dreihundert sind ein Wetterphänomen.', cr('kaefer', { body: '#2fa84a', accent: '#ffe066' })],
  ['Uralter Moosgolem', 'hain', 'K', 'Golem', 'R', '5HH', '7/7', 'Walzend (überschüssiger Kampfschaden geht an den verteidigenden Spieler).', 'Er schlief tausend Jahre. Jemand hat ihn mit einem Booster geweckt.', cr('golem', { body: '#7d8a74', accent: '#b4ff7a' })],
  ['Hüterin des Hains', 'hain', 'K', 'Druidin', 'R', '1HH', '2/2', 'Einmal pro Zug: Erhalte zwei Hain-Essenz.', 'Sie spricht mit Bäumen. Die Bäume antworten langsam.', cr('magier', { body: '#2f9e4a', accent: '#ffe066' })],
  ['Erwachen des Waldes', 'hain', 'H', '', 'R', '3HH', null, 'Alle Länder, die du kontrollierst, werden zu 4/4 Baumwesen-Kreaturen. Sie sind weiterhin Länder.', 'Das Set heißt nicht umsonst so.', cr('baumwesen', { body: '#35b85a', glow: '#ffe066', sparkles: true })],
  ['Großmutter Wurzelherz', 'hain', 'K', 'Baumwesen', 'M', '5HH', '8/8', 'Walzend. Erschaffe am Ende deines Zuges einen 1/1 Pilz-Spielstein für jedes Land, das du kontrollierst.', 'Sie hat jeden Wald gepflanzt, den du kennst. Und ein paar, die du nicht kennst.', cr('baumwesen', { body: '#ff8fb8', accent: '#ffffff', glow: '#ffe066', crown: [100, 6, 1] }), { leg: true, vm: 1.7 }],

  // ---------------- LICHT ----------------
  ['Sonnenküken', 'licht', 'K', 'Vogel', 'C', 'L', '1/1', 'Fliegt.', 'Es kann noch nicht richtig fliegen. Leuchten kann es schon.', cr('vogel', { body: '#ffd84a', accent: '#ff9a3d' })],
  ['Torwächter-Lehrling', 'licht', 'K', 'Ritter', 'C', '1L', '1/3', 'Wachsam.', '„Halt! Wer da? Ach, ihr seid’s. Weitermachen.“', cr('ritter', { body: '#ffd84a', accent: '#47a8ff' })],
  ['Lichtschleim', 'licht', 'K', 'Schleim', 'C', '1L', '1/1', 'Wenn der Lichtschleim ins Spiel kommt, erhältst du 3 Lebenspunkte.', null, cr('schleim', { body: '#ffe066' })],
  ['Sonnenkater', 'licht', 'K', 'Katze', 'C', '2L', '2/2', 'Flinkhieb (verursacht Kampfschaden vor Kreaturen ohne Flinkhieb).', 'Er schläft nur dort, wo gerade die Sonne scheint.', cr('katze', { body: '#ffbf4a' })],
  ['Glockenturm-Eule', 'licht', 'K', 'Vogel', 'C', '3L', '2/3', 'Fliegt.', null, cr('eule', { body: '#f2e2b8', accent: '#ffd84a' })],
  ['Schützender Schein', 'licht', 'S', '', 'C', 'L', null, 'Eine Kreatur kann in diesem Zug nicht zerstört werden.', null, sp('schild')],
  ['Morgenröte', 'licht', 'H', '', 'C', '1L', null, 'Du erhältst 5 Lebenspunkte. Ziehe eine Karte.', 'Jeder Tag fängt gleich an: hell und voller Packs.', sp('strahl')],
  ['Paladin der Mittagsstunde', 'licht', 'K', 'Ritter', 'U', '3L', '3/3', 'Flinkhieb, Wachsam.', '„Um zwölf Uhr wird abgerechnet.“', cr('ritter', { body: '#ffc21a', accent: '#ffffff', glow: '#fff6c8' })],
  ['Wolkenwal', 'licht', 'K', 'Wal', 'U', '4L', '3/5', 'Fliegt.', null, cr('wal', { body: '#fff1c8', accent: '#ffd84a' })],
  ['Laternenträgerin', 'licht', 'K', 'Klerikerin', 'U', '2L', '2/2', 'Andere Kreaturen, die du kontrollierst, erhalten +1/+0.', 'Sie geht voran, damit niemand im Lager verloren geht.', cr('magier', { body: '#f2d06a', accent: '#ffffff' })],
  ['Lichtbann', 'licht', 'S', '', 'U', '1L', null, 'Verbanne eine angreifende Kreatur.', null, sp('strahl', { bg: 'schatten' })],
  ['Sternenregen', 'licht', 'H', '', 'U', '2LL', null, 'Erschaffe zwei 1/1 fliegende Stern-Spielsteine.', 'Wünsch dir was. Zweimal.', sp('sterne', { bg: 'schatten' })],
  ['Sonnenschwingen-Wächterin', 'licht', 'K', 'Engel', 'R', '3LL', '4/4', 'Fliegt, Wachsam. Andere fliegende Kreaturen, die du kontrollierst, erhalten +1/+1.', 'Ihre Flügel werfen keinen Schatten.', cr('engel', { body: '#ffd84a' })],
  ['Goldfeder-Greifvogel', 'licht', 'K', 'Vogel', 'R', '2LL', '3/3', 'Fliegt. Wenn der Goldfeder-Greifvogel ins Spiel kommt, erhältst du 3 Lebenspunkte.', null, cr('vogel', { body: '#ffc21a', accent: '#ffffff', glow: '#fff6c8' })],
  ['Mittagssonne', 'licht', 'H', '', 'R', '2LL', null, 'Zerstöre alle Kreaturen.', 'Um Punkt zwölf gibt es keine Schatten. Und keine Gegner.', sp('explosion', { glow: '#ffffff' })],
  ['Solveig, Stimme der Morgenröte', 'licht', 'K', 'Engel', 'M', '3LLL', '5/5', 'Fliegt, Flinkhieb, Lebensbund (Schaden, den sie verursacht, gibt dir ebenso viele Lebenspunkte).', 'Wenn sie singt, öffnen sich alle Packs im Umkreis von selbst.', cr('engel', { body: '#ffc21a', glow: '#ffffff', crown: [100, 22, 0.8] }), { leg: true, vm: 1.8 }],

  // ---------------- SCHATTEN ----------------
  ['Sumpfkröte', 'schatten', 'K', 'Kröte', 'C', '1S', '2/1', 'Wenn die Sumpfkröte stirbt, verliert jeder Gegner 1 Lebenspunkt.', 'Sie quakt nicht. Sie flüstert.', cr('kroete', { body: '#7a5fbf', accent: '#7dffb0' })],
  ['Kellerfledermaus', 'schatten', 'K', 'Fledermaus', 'C', 'S', '1/1', 'Fliegt.', 'Sie wohnt im Lager, seit es das Lager gibt.', cr('fledermaus', { body: '#8a6fd0' })],
  ['Kichernder Schattenwichtel', 'schatten', 'K', 'Kobold', 'C', '1S', '2/1', '', '„Hihihi. Hinter dir!“', cr('wichtel', { body: '#9b7ad6', flip: true })],
  ['Moorgeist', 'schatten', 'K', 'Geist', 'C', '2S', '2/2', 'Fliegt.', null, cr('geist', { body: '#c9b6ff', accent: '#7dffb0' })],
  ['Grübelschleim', 'schatten', 'K', 'Schleim', 'C', '2S', '2/3', 'Wenn der Grübelschleim stirbt, ziehe eine Karte.', 'Er denkt sehr viel nach. Meistens über Abendessen.', cr('schleim', { body: '#7a4fd0' })],
  ['Griff aus dem Dunkel', 'schatten', 'S', '', 'C', '1S', null, 'Eine Kreatur erhält -3/-3 bis zum Ende des Zuges.', null, sp('haende')],
  ['Grabgeflüster', 'schatten', 'H', '', 'C', '2S', null, 'Nimm eine Kreaturenkarte aus deinem Ablagestapel auf deine Hand.', 'Die Toten haben gute Ratschläge. Und viel Zeit.', sp('auge')],
  ['Schattenfuchs', 'schatten', 'K', 'Fuchs', 'U', '1S', '2/2', 'Hinterhalt (du kannst ihn jederzeit spielen, auch im Zug eines Gegners).', 'Du siehst ihn erst, wenn er dich schon gesehen hat.', cr('fuchs', { body: '#5a4a8a', accent: '#7dffb0' })],
  ['Gruftritter', 'schatten', 'K', 'Untoter Ritter', 'U', '3S', '4/3', 'Wenn der Gruftritter stirbt, erschaffe einen 2/2 fliegenden Geist-Spielstein.', null, cr('ritter', { body: '#4a3a7a', accent: '#7dffb0' })],
  ['Mondschein-Hexer', 'schatten', 'K', 'Hexer', 'U', '2S', '2/2', 'Einmal pro Zug: Zahle 2 Lebenspunkte und ziehe eine Karte.', '„Wissen hat seinen Preis. Ich zahle in Raten.“', cr('magier', { body: '#5a34b0', accent: '#7dffb0' })],
  ['Seelenzapfer', 'schatten', 'S', '', 'U', '2S', null, 'Zerstöre eine Kreatur, die keine Schatten-Kreatur ist.', null, sp('haende', { glow: '#7dffb0' })],
  ['Albtraumtor', 'schatten', 'H', '', 'U', '3S', null, 'Jeder Gegner wirft zwei Karten aus seiner Hand ab.', 'Was hindurchkommt, will deine Karten. Nur die guten.', sp('portal')],
  ['Fürstin der Fledermäuse', 'schatten', 'K', 'Fledermaus Adlige', 'R', '2SS', '3/3', 'Fliegt, Lebensbund.', 'Sie lädt zum Ball. Niemand kommt zweimal.', cr('fledermaus', { body: '#6a3fc0', accent: '#ff5d8f', crown: [100, 38, 0.9], glow: '#ff5d8f' })],
  ['Moorschlange', 'schatten', 'K', 'Schlange', 'R', '3SS', '5/4', 'Giftzahn (jeder Schaden, den sie an einer Kreatur verursacht, zerstört diese).', null, cr('schlange', { body: '#4f8a5a', accent: '#7dffb0' })],
  ['Ewige Nacht', 'schatten', 'H', '', 'R', '3SS', null, 'Alle Kreaturen erhalten -2/-2 bis zum Ende des Zuges.', 'Der Mond ging auf. Und blieb einfach dort.', sp('wirbel', { glow: '#7dffb0' })],
  ['Umbrax, Drache der Finsternis', 'schatten', 'K', 'Drache', 'M', '4SS', '6/5', 'Fliegt, Giftzahn. Wenn Umbrax ins Spiel kommt, zerstöre alle anderen Kreaturen mit Stärke 3 oder weniger.', 'Wo er landet, beginnt die Nacht.', cr('drache', { body: '#4a2f8a', accent: '#7dffb0', glow: '#9b6bff', crown: [78, 26, 0.8] }), { leg: true, vm: 1.9 }],

  // ---------------- ARTEFAKTE ----------------
  ['Rostiges Schwert', '', 'A', 'Ausrüstung', 'C', '1', null, 'Ausgerüstete Kreatur erhält +1/+0. Ausrüsten 1.', 'Gefunden unter Regal 7. Keiner will es zurück.', it('schwert')],
  ['Heiltrank im Angebot', '', 'A', '', 'C', '1', null, 'Opfere den Heiltrank im Angebot: Du erhältst 4 Lebenspunkte.', 'Haltbar bis: gestern.', it('trank')],
  ['Leere Laterne', '', 'A', '', 'C', '2', null, 'Einmal pro Zug: Erhalte eine Essenz einer Farbe deiner Wahl.', null, it('laterne', { accent: '#ffe066' })],
  ['Zahnrad-Golem', '', 'AK', 'Golem', 'U', '4', '3/3', '', 'Läuft mit Öl, Fleiß und einer Prise Magie.', cr('golem', { body: '#9aa6b2', accent: '#7ed6ff' })],
  ['Kristallkugel', '', 'A', '', 'U', '3', null, 'Sieh dir zu Beginn deines Zuges die oberste Karte deines Stapels an.', 'Sie zeigt die Zukunft. Meistens nur Common-Karten.', it('kugel')],
  ['Kompass der Verirrten', '', 'A', '', 'U', '2', null, 'Opfere den Kompass: Suche in deinem Stapel nach einer Landkarte und nimm sie auf die Hand.', 'Die Nadel zeigt immer zum nächsten Pack.', it('kompass')],
  ['Dicker Wälzer', '', 'A', '', 'U', '3', null, 'Einmal pro Zug: Zahle 3 Essenz und ziehe eine Karte.', null, it('buch', { accent: '#ffe066' })],
  ['Krone der fünf Essenzen', '', 'A', '', 'R', '4', null, 'Kreaturen, die du kontrollierst, erhalten +1/+1 für jede ihrer Farben.', 'Fünf Steine, fünf Farben, ein sehr schwerer Hut.', it('krone')],
  ['Sanduhr der Ewigkeit', '', 'A', '', 'R', '5', null, 'Jeder Spieler kann pro Zug nur einen Zauber wirken.', null, it('sanduhr', { accent: '#ffe066' })],
  ['Uhrwerk-Drache', '', 'AK', 'Drache', 'R', '6', '4/4', 'Fliegt. Wenn der Uhrwerk-Drache ins Spiel kommt, erhalten andere Artefakt-Kreaturen +1/+1.', 'Tick. Tack. Feuer.', cr('drache', { body: '#9aa6b2', accent: '#ffd84a', glow: '#7ed6ff' })],
  ['Schlüssel zum Hinterzimmer', '', 'A', '', 'M', '0', null, 'Einmal pro Zug: Erhalte zwei Essenz. Gib sie nur für Artefakte aus.', 'Was dahinter liegt? Noch mehr Packs.', it('schluessel'), { leg: true, vm: 2.5 }],
  ['Der Goldene Hammer', '', 'A', 'Ausrüstung', 'M', '5', null, 'Ausgerüstete Kreatur erhält +4/+4 und Walzend. Ausrüsten 3.', 'Wer ihn hebt, darf den Laden schließen.', it('hammer'), { leg: true, vm: 1.5 }],

  // ---------------- MEHRFARBIG ----------------
  ['Gezeitenhirsch', 'flut,hain', 'K', 'Hirsch', 'U', '2WH', '3/4', 'Wenn der Gezeitenhirsch ins Spiel kommt, ziehe eine Karte.', 'Er grast am Meeresgrund.', cr('hirsch', { body: '#5aa0b0', accent: '#7ef0ff' })],
  ['Moorpilz-Hexe', 'hain,schatten', 'K', 'Pilz Hexe', 'U', '1HS', '3/3', 'Immer wenn eine andere Kreatur stirbt, erschaffe einen 1/1 Pilz-Spielstein.', null, cr('pilz', { body: '#8a4fd0' })],
  ['Dampfwal', 'glut,flut', 'K', 'Wal', 'R', '2FW', '4/4', 'Fliegt. Immer wenn der Dampfwal angreift, verursacht er 1 Schaden an jedem Gegner.', 'Halb Wolke, halb Kessel, ganz schlechte Laune.', cr('wal', { body: '#ff8a6a', accent: '#ffffff' })],
  ['Sonnenfeuer-Phönix', 'glut,licht', 'K', 'Phönix', 'R', '2FL', '4/3', 'Fliegt, Eilig.', null, cr('vogel', { body: '#ffb347', accent: '#ff6b4a', fire: [100, 40, 0.8] })],
  ['Zwielichtritter', 'licht,schatten', 'K', 'Ritter', 'R', '1LS', '3/3', 'Lebensbund, Giftzahn.', 'Halb Morgen, halb Mitternacht, ganz pünktlich.', cr('ritter', { body: '#8a6fd0', accent: '#ffd84a' })],
  ['Pakko, Geist des Ungeöffneten', 'glut,flut,hain,licht,schatten', 'K', 'Geist', 'M', 'FWHLS', '7/7', 'Fliegt. Wenn Pakko ins Spiel kommt, öffne ein Pack und nimm alle Karten daraus auf die Hand.', 'Er spukt in jedem Laden, in dem noch ein Pack zu ist.', cr('geist', { body: '#ffffff', accent: '#ff5df0', glow: '#ffe066', crown: [100, 20, 1] }), { leg: true, vm: 3 }],

  // ---------------- LÄNDER ----------------
  ['Glutkrater', 'glut', 'L', '', 'C', '', null, 'Einmal pro Zug: Erhalte eine Glut-Essenz.', null, ld('glut', { bg: 'glut' }), { basic: true }],
  ['Flutbucht', 'flut', 'L', '', 'C', '', null, 'Einmal pro Zug: Erhalte eine Flut-Essenz.', null, ld('flut', { bg: 'flut' }), { basic: true }],
  ['Hainlichtung', 'hain', 'L', '', 'C', '', null, 'Einmal pro Zug: Erhalte eine Hain-Essenz.', null, ld('hain', { bg: 'hain' }), { basic: true }],
  ['Lichtwiese', 'licht', 'L', '', 'C', '', null, 'Einmal pro Zug: Erhalte eine Licht-Essenz.', null, ld('licht', { bg: 'licht' }), { basic: true }],
  ['Schattenmoor', 'schatten', 'L', '', 'C', '', null, 'Einmal pro Zug: Erhalte eine Schatten-Essenz.', null, ld('schatten', { bg: 'schatten' }), { basic: true }],
  ['Geysirbucht', 'glut,flut', 'L', '', 'U', '', null, 'Einmal pro Zug: Erhalte eine Glut- oder Flut-Essenz.', 'Das Wasser kocht hier von selbst. Praktisch für Tee.', ld('flut')],
  ['Aschewald', 'glut,hain', 'L', '', 'U', '', null, 'Einmal pro Zug: Erhalte eine Glut- oder Hain-Essenz.', null, ld('hain')],
  ['Leuchtturmklippe', 'flut,licht', 'L', '', 'U', '', null, 'Einmal pro Zug: Erhalte eine Flut- oder Licht-Essenz.', null, ld('licht')],
  ['Pilzsenke', 'hain,schatten', 'L', '', 'U', '', null, 'Einmal pro Zug: Erhalte eine Hain- oder Schatten-Essenz.', 'Was hier wächst, wächst im Dunkeln.', ld('schatten')],
  ['Sonnenschmiede', 'licht,glut', 'L', '', 'U', '', null, 'Einmal pro Zug: Erhalte eine Licht- oder Glut-Essenz.', null, ld('glut')],
  ['Turm der tausend Booster', '', 'L', '', 'R', '', null, 'Einmal pro Zug: Erhalte eine Essenz einer Farbe deiner Wahl.', 'Er wächst jede Nacht um ein Regal.', ld('turm', { bg: 'licht' })],
  ['Verlassener Kartenladen', '', 'L', '', 'R', '', null, 'Einmal pro Zug: Erhalte eine farblose Essenz. Opfere ihn: Ziehe zwei Karten.', 'Das Schild hängt noch. Die Packs sind alle offen.', ld('laden', { bg: 'hain' })],
];

// ---------- Datenbank ----------
export const CARDS = RAW.map((e, i) => {
  const [name, colStr, type, sub, r, cost, pt, text, flavor, art, extra = {}] = e;
  const cols = colStr ? colStr.split(',') : [];
  return {
    id: i, no: i + 1, name, cols, type, sub, r, cost, pt, text, flavor, art,
    leg: !!extra.leg, basic: !!extra.basic, vm: extra.vm || 1,
    seed: 1000 + i * 7919,
  };
});

/** Karten nach Seltenheit, für die Booster-Ziehung. */
export const POOL = { C: [], U: [], R: [], M: [] };
for (const c of CARDS) POOL[c.r].push(c.id);

/** Farb-Index (0–4 wie COLORS in state.js, 5 = farblos) für Partikel und Effekte. */
export function colorIndex(card) {
  return card.cols.length === 1 ? COL_INDEX[card.cols[0]] : card.cols.length ? COL_INDEX[card.cols[0]] : 5;
}

// ---------- Kartenrahmen ----------
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function wrap(text, max) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max) { if (cur) lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

const RARITY_COL = { C: '#2b2140', U: '#c9d3dc', R: '#ffcf40', M: '#ff7a1a', S: '#ff5df0' };

function frameColors(card) {
  const cols = card.cols;
  if (card.type === 'A' || card.type === 'AK' || (!cols.length && card.type !== 'L')) return ['#c9d3dc', '#7d8996'];
  if (!cols.length) return ['#d9c29a', '#8a6a44'];
  if (cols.length >= 3) return ['#ffe066', '#c98b3a'];
  if (cols.length === 2) return [PALETTES[cols[0]].m, PALETTES[cols[1]].m];
  const p = PALETTES[cols[0]];
  return card.type === 'L' ? [mix(p.m, '#d9c29a', 0.45), mix(p.d, '#6b4a2a', 0.4)] : [p.m, p.d];
}

function costSvg(cost, right, y) {
  if (!cost) return '';
  const syms = cost.match(/\d+|[FWHLS]/g) || [];
  let x = right;
  let s = '';
  for (let i = syms.length - 1; i >= 0; i--) {
    const sym = syms[i];
    if (/\d/.test(sym)) {
      s += `<circle cx="${x - 7.5}" cy="${y}" r="7.5" fill="#d8d2c8" stroke="${INK}" stroke-width="1.8"/><text x="${x - 7.5}" y="${y + 3.8}" font-size="11" font-weight="900" text-anchor="middle" fill="${INK}">${sym}</text>`;
    } else {
      const p = PALETTES[COST_COL[sym]];
      const cx = x - 7.5;
      s += `<path d="M${cx},${y - 8.5} L${cx + 7.4},${y - 4.2} L${cx + 7.4},${y + 4.2} L${cx},${y + 8.5} L${cx - 7.4},${y + 4.2} L${cx - 7.4},${y - 4.2}Z" fill="${p.m}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${cx - 3},${y - 4} L${cx},${y - 5.6} L${cx + 1.5},${y - 3}" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>`;
    }
    x -= 16;
  }
  return s;
}

// Set-Symbol: kleines Booster-Pack in der Farbe der Seltenheit
function setSymbol(x, y, r) {
  const c = RARITY_COL[r];
  const fill = r === 'S' ? 'url(#rb)' : c;
  return `<path d="M${x - 6},${y - 8} l3,-2 l3,2 l3,-2 l3,2 L${x + 6},${y + 8} L${x - 6},${y + 8}Z" fill="${fill}" stroke="${r === 'C' ? '#fff' : INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x - 3},${y} L${x + 3},${y}" stroke="${r === 'C' ? '#fff' : INK}" stroke-width="1.4"/>`;
}

// Rand je Seltenheit: Common schlicht, Uncommon Silber, Rare Gold, Mythic Glut-Gold mit Edelsteinen, Special Art Regenbogen
const BORDER = {
  C: { g: ['#2b2140', '#2b2140'], line: null, gem: null },
  U: { g: ['#f4f8fb', '#8d99a6'], line: '#ffffff', gem: '#c9d3dc' },
  R: { g: ['#fff0a0', '#c98b1a'], line: '#fff6c8', gem: '#ffcf40' },
  M: { g: ['#ffd27a', '#e0401a'], line: '#ffe9a8', gem: '#ff5d2a' },
  S: { g: null, line: '#ffffff', gem: '#ff5df0' },
};
function rarityBorder(r) {
  const b = BORDER[r];
  let s = '';
  if (r === 'S') s += `<rect width="250" height="350" rx="16" fill="url(#rb)"/>`;
  else s += `<defs><linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b.g[0]}"/><stop offset=".5" stop-color="${b.g[1]}"/><stop offset="1" stop-color="${b.g[0]}"/></linearGradient></defs><rect width="250" height="350" rx="16" fill="url(#bd)"/>`;
  s += `<rect x="1" y="1" width="248" height="348" rx="15" fill="none" stroke="${INK}" stroke-width="2"/>`;
  if (b.line) s += `<rect x="4" y="4" width="242" height="342" rx="13" fill="none" stroke="${b.line}" stroke-width="1" opacity=".8"/>`;
  if (r === 'U') {
    // Silber: feine Nieten entlang des Randes
    for (let y = 40; y < 330; y += 30) s += `<circle cx="5" cy="${y}" r="1.6" fill="#fff" stroke="${INK}" stroke-width=".8"/><circle cx="245" cy="${y}" r="1.6" fill="#fff" stroke="${INK}" stroke-width=".8"/>`;
  }
  if (r === 'R') {
    // Gold: gravierte Rauten entlang des Randes
    for (let y = 40; y < 330; y += 24) s += `<path d="M5,${y - 4} L8,${y} L5,${y + 4} L2,${y}Z M245,${y - 4} L248,${y} L245,${y + 4} L242,${y}Z" fill="#fff6c8" stroke="#8a5a1a" stroke-width=".8"/>`;
  }
  if (r === 'M') {
    // Mythic: Flammenzacken an den Seiten
    for (let y = 30; y < 330; y += 20) s += `<path d="M1,${y} Q7,${y + 5} 3,${y + 12} Q9,${y + 6} 9,${y}Z M249,${y} Q243,${y + 5} 247,${y + 12} Q241,${y + 6} 241,${y}Z" fill="#ffe066" opacity=".9"/>`;
  }
  if (r === 'S') {
    for (let i = 0; i < 14; i++) { const y = 30 + i * 22; s += `<circle cx="5" cy="${y}" r="1.4" fill="#fff"/><circle cx="245" cy="${y + 11}" r="1.4" fill="#fff"/>`; }
  }
  if (r === 'R' || r === 'M' || r === 'S') {
    // Ecken-Ornamente
    for (const [x, y] of [[9, 9], [241, 9], [9, 341], [241, 341]]) {
      s += `<path d="M${x},${y - 7} L${x + 7},${y} L${x},${y + 7} L${x - 7},${y}Z" fill="${b.gem}" stroke="${INK}" stroke-width="1.6"/>`;
      if (r !== 'R') s += `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`;
    }
  }
  if (r === 'M' || r === 'S') {
    // Zacken oben und unten in der Mitte
    s += `<path d="M105,7 L115,-1 L125,6 L135,-1 L145,7Z" fill="${r === 'M' ? '#ffb347' : 'url(#rb)'}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }
  return s;
}
const RARITY_LABEL = { C: 'COMMON', U: 'UNCOMMON', R: 'RARE', M: 'MYTHIC', S: 'SPECIAL ART' };
function rarityPlate(r, cx) {
  const t = RARITY_LABEL[r];
  const w = t.length * 5.4 + 14;
  const fill = r === 'S' ? 'url(#rb)' : r === 'C' ? '#4a3f5e' : BORDER[r].g[1];
  const tc = r === 'C' ? '#fff' : INK;
  return `<rect x="${cx - w / 2}" y="329" width="${w}" height="12" rx="6" fill="${fill}" stroke="${INK}" stroke-width="1.4"/><text x="${cx}" y="338" font-size="7.5" font-weight="900" text-anchor="middle" fill="${tc}" letter-spacing=".6">${t}</text>`;
}

function typeLine(card) {
  let t = TYPE_NAMES[card.type];
  if (card.basic) t = 'Standardland';
  if (card.leg) t = `Legendäre${card.type === 'K' ? ' Kreatur' : card.type === 'AK' ? ' Artefakt-Kreatur' : 's Artefakt'}`;
  return card.sub ? `${t} – ${card.sub}` : t;
}

/** Komplettes Karten-SVG (250 × 350). special = Special-Art-Vollbild-Variante. */
export function cardSvg(card, special = false) {
  const [f1, f2] = frameColors(card);
  const rc = special ? 'S' : card.r;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350" width="250" height="350" font-family="Trebuchet MS, Verdana, sans-serif">`;
  s += `<defs><linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${f1}"/><stop offset="1" stop-color="${f2}"/></linearGradient>`;
  s += `<linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5d8f"/><stop offset=".25" stop-color="#ffb347"/><stop offset=".5" stop-color="#ffe066"/><stop offset=".75" stop-color="#7ed6c0"/><stop offset="1" stop-color="#9b6bff"/></linearGradient>`;
  s += `<clipPath id="cardclip"><rect x="7" y="7" width="236" height="336" rx="11"/></clipPath></defs>`;
  s += rarityBorder(rc);

  const nameBar = '#fff7e6';
  const boxFill = special ? 'rgba(255,253,246,.82)' : mix('#fffdf6', f1, 0.08);
  if (special) {
    s += `<g clip-path="url(#cardclip)"><svg x="7" y="7" width="236" height="336" viewBox="25 0 150 213.6" preserveAspectRatio="xMidYMid slice">${drawArt(card, true)}</svg></g>`;
    s += `<rect x="7" y="7" width="236" height="336" rx="11" fill="none" stroke="url(#rb)" stroke-width="5"/>`;
  } else {
    s += `<rect x="10" y="10" width="230" height="330" rx="10" fill="url(#fr)"/>`;
    s += `<path d="M10,60 Q125,40 240,70 L240,10 L10,10Z" fill="#fff" opacity=".12"/>`;
    s += `<rect x="10" y="10" width="230" height="330" rx="10" fill="none" stroke="${INK}" stroke-width="2"/>`;
    s += `<rect x="18" y="47" width="214" height="150" fill="#fff"/><svg x="18" y="47" width="214" height="150" viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice">${drawArt(card)}</svg>`;
    s += `<rect x="18" y="47" width="214" height="150" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  }

  // Namenszeile
  const costW = card.cost ? (card.cost.match(/\d+|[FWHLS]/g) || []).length * 16 : 0;
  const nameMax = 222 - costW - 16;
  const nameLen = card.name.length * 7.6;
  s += `<rect x="14" y="14" width="222" height="28" rx="9" fill="${special ? 'rgba(255,247,230,.88)' : nameBar}" stroke="${INK}" stroke-width="2"/>`;
  s += `<text x="22" y="33" font-size="14" font-weight="800" fill="${INK}"${nameLen > nameMax ? ` textLength="${nameMax}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(card.name)}</text>`;
  s += costSvg(card.cost, 230, 28);

  // Typzeile
  const tl = typeLine(card);
  const tlLen = tl.length * 6.1;
  s += `<rect x="14" y="200" width="222" height="24" rx="8" fill="${special ? 'rgba(255,247,230,.88)' : nameBar}" stroke="${INK}" stroke-width="2"/>`;
  s += `<text x="22" y="216.5" font-size="11.5" font-weight="700" fill="${INK}"${tlLen > 186 ? ' textLength="186" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(tl)}</text>`;
  s += setSymbol(222, 212, rc);

  // Textbox
  s += `<rect x="18" y="228" width="214" height="94" rx="6" fill="${boxFill}" stroke="${INK}" stroke-width="2"/>`;
  const rules = card.text ? wrap(card.text, 36) : [];
  const flav = card.flavor ? wrap(card.flavor, 40) : [];
  let y = 244;
  const maxLines = 6;
  const useFlavor = flav.length && rules.length + flav.length <= maxLines;
  const block = rules.length + (useFlavor ? flav.length : 0);
  if (block <= 3) y = 262 - block * 6.5;
  for (const line of rules.slice(0, maxLines)) { s += `<text x="26" y="${y}" font-size="11" fill="${INK}">${esc(line)}</text>`; y += 13; }
  if (useFlavor) {
    if (rules.length) { s += `<line x1="40" y1="${y - 6}" x2="210" y2="${y - 6}" stroke="${INK}" stroke-width="1" opacity=".35"/>`; y += 3; }
    for (const line of flav) { s += `<text x="26" y="${y}" font-size="10" font-style="italic" fill="${INK}" opacity=".8">${esc(line)}</text>`; y += 12; }
  }

  // Stärke/Widerstand
  if (card.pt) {
    s += `<rect x="182" y="310" width="54" height="25" rx="9" fill="${special ? 'rgba(255,247,230,.95)' : nameBar}" stroke="${INK}" stroke-width="2"/>`;
    s += `<text x="209" y="328" font-size="15" font-weight="900" text-anchor="middle" fill="${INK}">${esc(card.pt)}</text>`;
  }
  // Fußzeile
  const no = String(card.no).padStart(3, '0');
  s += `<text x="16" y="337" font-size="7.5" font-weight="700" fill="#fff" opacity=".9">${no}/${String(CARDS.length).padStart(3, '0')} · ${SET.code}</text>`;
  s += rarityPlate(rc, card.pt ? 120 : 125);
  s += `</svg>`;
  return s;
}

/** Rückseite einer Karte (eigenes Design). */
export function backSvg() {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350" width="250" height="350">`;
  s += `<defs><radialGradient id="bk" cx="50%" cy="50%" r="65%"><stop offset="0" stop-color="#7a5cff"/><stop offset="1" stop-color="#2b2140"/></radialGradient></defs>`;
  s += `<rect width="250" height="350" rx="16" fill="${INK}"/><rect x="9" y="9" width="232" height="332" rx="11" fill="url(#bk)"/>`;
  s += `<rect x="20" y="20" width="210" height="310" rx="8" fill="none" stroke="#ffe066" stroke-width="3" stroke-dasharray="8 6"/>`;
  const cols = ['#ff6b4a', '#47a8ff', '#4fcf6a', '#ffd84a', '#9b6bff'];
  cols.forEach((c, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const x = 125 + Math.cos(a) * 52, y = 175 + Math.sin(a) * 52;
    s += `<path d="M${x},${y - 14} L${x + 12},${y - 7} L${x + 12},${y + 7} L${x},${y + 14} L${x - 12},${y + 7} L${x - 12},${y - 7}Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
  });
  s += `<circle cx="125" cy="175" r="30" fill="#ffe066" stroke="${INK}" stroke-width="3"/>`;
  s += `<text x="125" y="170" font-family="Trebuchet MS, sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="${INK}">TCG</text><text x="125" y="186" font-family="Trebuchet MS, sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="${INK}">MADNESS</text>`;
  s += `</svg>`;
  return s;
}

const urlCache = new Map();
const toUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** Bild-URL einer Karte (zwischengespeichert). */
export function cardUrl(id, special = false) {
  const key = `${id}${special ? 's' : ''}`;
  let u = urlCache.get(key);
  if (!u) { u = toUrl(cardSvg(CARDS[id], special)); urlCache.set(key, u); }
  return u;
}
let backUrl = null;
export function cardBackUrl() { return backUrl || (backUrl = toUrl(backSvg())); }
