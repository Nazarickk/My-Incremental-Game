# Fassung „Spielerlebnis“ (Branch claude/project-thread-cnvuwg)

Ziel: mehr Abwechslung, Entscheidungen und kleine Höhepunkte in der Grundschleife. Eigener Speicherplatz (`tcgm-madness-v1`), der Spielstand des Hauptspiels bleibt unberührt.

| Baustein | Kurz | Dateien |
|---|---|---|
| Joker | 28 Karten, 1 aus 3 wählen, Stufe 1–5, 3 Plätze (+1 im 1. und 3. Stock, +2 über „Weites Hemd“). Gelten bis zum Schichtende. | `jokers.js` |
| MADNESS (V) | Lädt durch Aufreißen, Treffer und volle Rucksäcke. 15 s lang 2,5-faches Tempo, Helfer ×2, Karten ×1,5. | `play.js` |
| Chef-Aufträge | Immer drei, passend zum eigenen Tempo. Alle 8 ein Joker-Draft. Die ersten vier sind die Einführung. | `play.js` |
| Ereignisse | Goldenes Regal, Kartenregen, Glücksstunde, Artis Geschenk (alle ~2 Minuten). | `events.js` |
| Riesen-Booster | Bei 30 % und 70 % jeder Etage. Leuchtender Ring zählt dreifach, Beute: seltener Draft. | `events.js` |
| Kombos | 12 Paare von Jokern mit Zusatz-Effekt, gefundene bleiben im Joker-Menü stehen (`st.combos`). | `jokers.js` |
| Mottos | Bei jeder neuen Etage und ab der zweiten Schicht: 1 aus 3 Spielregeln mit Vor- und Nachteil (8 Stück). | `play.js` |
| Glücksrad | Ereignis: 8 gleich wahrscheinliche Felder, erste Drehung gratis, bis zu drei weitere gegen Geld. | `events.js` |
| Durchgeknallter Roboter | Ereignis: dreimal erwischen, dann Geld und 60 s Helfer-Turbo (×2). | `events.js` |
| Riesen-Booster je Etage | normal, flink (weicht aus), gepanzert (5 Ring-Treffer), vergoldet (Geld je Riss), Spuk (verschwindet). | `events.js` |
| Etagen-Regeln | 1. Stock Foil-Fieber, 2. Hochspannung, 3. Goldrausch, Dachboden Geisterstunde. | `play.js` |

Joker-Drafts gibt es außerdem bei 15, 50 und 85 % jeder Etage. Anzeige und Joker-Menü (C): `playui.js`.

## Helfer-Kette: Kaufgrenzen passen zusammen
Man kann nie mehr kaufen, als die Kette braucht. Maß ist die Zahl der Öffnungstische (`link` in `upgrades.js` und `state.js`): 1 Sammelstation je 3 Tische, 2 Roboter je Sammelstation, 1 Grading-Station je Tisch, 2 Helfer je Tisch und Grading-Station, 1 Merger je 3 Grading-Stationen. Voll ausgebaut: 12 Tische, 12 Grading-Stationen, 4 Sammelstationen, 8 Roboter, 4 Merger (vorher 5, 12 und 8). Die Roboter-Ladung ist je Etage so gewählt, dass bis zu den hintersten Regalen alle gebraucht werden. Der Kasten „Deine Kette“ (`chain.js`) in den Reitern Einrichtung und Personal zeigt den Engpass und was fehlt.

## Balance
Ohne Ausgleich halbierte das Neue die Spieldauer (4:02 h auf 2:06 bis 2:35 h). Darum kosten Upgrades doppelt so viel (`COST_SCALE` 5), und die oberen Etagen haben mehr Packs (25 Mio., 350 Mio., 2 Mrd., 16 Mrd.).
`node scripts/balance-sim.mjs`: 3:14 bis 4:12 h je nach Jokern, Auto-Kauf 5:49 h, mit Schichtende 2:51 h. `SEED=…` würfelt andere Joker, `FUN=0` rechnet ohne die neuen Systeme.

## Dauerhafte Upgrades und Erfolge (23.12.2026, aus dem Hauptspiel übernommen)
Preise, Etagen-Erfahrung, neue Erfolge und „Alles erreicht“ wie im Hauptspiel (docs/design.md). „Weites Hemd“ kostet 10 und 20 Erfahrung. Alle sechs Dauerhaften Upgrades zusammen: 263 Erfahrung. Der Meta-Erfolg verlangt auch die Erfolge aus „MADNESS und Joker“. Simulation: mit Schichtenden 2:47 h (vorher 2:51 h), Auto-Kauf mit Schichtenden 3:15 h.
