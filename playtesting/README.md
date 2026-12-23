# Playtesting: TCG Madness als Einzelspieler-Testversion

`tcg-madness.html` ist TCG Madness allein, ohne den Commander Playtester. Eine einzige Datei, ohne Server:
Doppelklick darauf (Chrome, Edge oder Firefox) startet direkt das Spiel.

## Was drin ist

- Stand `main` vom 2026-12-23 (PR 75): Alle Dauerhaften Upgrades sind bezahlbar (zusammen 233 Erfahrung), Schichtende gibt zusätzlich Erfahrung je Etage und geht auch ohne neue Erfahrung. 11 neue Erfolge, „Alles erreicht“ ersetzt den Erfolg „Gras anfassen“. Weniger Ruckler beim Aufreißen. Dazu passende Kaufgrenzen für Roboter, Sammelstationen und Merger (PR 74).
- Stand `main` vom 2026-12-22 (PR 73): Grader kommen den Öffnern hinterher (15 % Reserve), Helfer hängen nicht mehr an der Bildrate und werden mit jeder Etage stärker (Dachboden nur mit Automatisierung etwa 2 h), Dauerhafte Upgrades von 9 auf 5 aufgeräumt (Erfahrung wird erstattet).
- Stand `main` vom 2026-12-19 (PR 70): Schichtende ist ein halber Werksreset (zurück ins Erdgeschoss, alle Stockwerke wieder voll, Album bleibt), neues Dauerhaftes Upgrade „Schichtübergabe“ (Stationen, Bänder, Helfer, Roboter bleiben), stärkere Dauerhafte Boni, Stationen rücken auf anderen Etagen nach vorne statt ins Lager. Dazu Sound-Auswahl PC-Audio/Handy-Audio (PR 69). Testlauf-Fixes (PR 71): kein Schichtende-Hinweis mehr auf dem Dachboden. Erfahrung vor der neuen Schicht ausgeben (PR 72).
- Stand `main` vom 2026-12-18 (PR 67): Rucksack, Handgröße, Saugbeutel, Aufnehmen und Öffnen auf jeder Etage aufeinander abgestimmt, Klick-Ausdauer beschleunigt auch das Aufreißen von Hand, Schichtende-Boni abgeschwächt (Spielzeit etwa 4 h mit Schichtende, 5-6 h ohne). Dazu Hauptmenü (H) und Highlights abschaltbar (PR 66).
- Stand `main` vom 2026-12-18 (PR 65): Staubsauger skaliert mit dem Hand-Tempo und ist billiger, Aufnehmen per Hand 85 %, Sauger nur einsammeln, mechanische Hand nur aufreißen. Dazu alles bis dahin: Springen (PR 64), Wirtschaft mit Band-Kapazität und Mergern (PR 63), Special Prints, Deckbau-Spielstand.
- TCG Madness aus `main` (PR 45, 2026-12-17): echte Magic-Sets seit 2020 als Booster (ein Booster je Set, echte Ziehgewichte, Album je Set mit Set-Bonus), lebendigere Grafik (Staub, Sonnenstrahlen, Straße vor den Fenstern, Ladenkatze, Plakate), Performance bei voller Automatisierung, Menüs passen sich der Fenstergröße an. Kein Offline-Ertrag mehr: Stempeluhr, Nachtschicht und Doppelschicht sind weg, schon gekaufte Stufen werden beim Laden erstattet. Gebaut als `dist/index.html`.

## Hinweise

- Kartenbilder und Set-Artwork kommen von Scryfall und brauchen Internet. Ohne Internet zeigen die Karten unsere eigenen Motive (Umschalter im Album); die Sammlung bleibt dieselbe.
- Der Spielstand liegt im Browser (localStorage) der geöffneten Datei. Ein anderer Browser oder Pfad beginnt neu.
- Dev-Cheats: Einfg / S-Abf (F8 als Ersatz). Spielstand zurücksetzen: Entf zweimal.
- Eine Datei für PC, Handy und Tablet (erkennt das Gerät selbst). Die F12-Fassung im Playtester ist im Branch `playtester-f12` eingefroren.

## Neu bauen

```bash
npm run build                      # im Spiel-Repo, Branch main
cp dist/index.html playtesting/tcg-madness.html
```
