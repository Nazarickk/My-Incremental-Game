# TCG Madness

Incremental Game in First-Person: Du stehst in einem Kartenladen voller Booster-Packs und machst ihn leer, Pack für Pack. Design: [docs/design.md](docs/design.md).

## Demo spielen

`dist/index.html` herunterladen und im Browser öffnen (Doppelklick reicht, keine Installation nötig).

**Steuerung:** WASD laufen, Shift rennen, Maus umsehen, Klick oder E benutzen (gedrückt halten wiederholt), Rechtsklick oder R reißt Packs in der Hand auf, U oder Tab öffnet die Upgrades, B schaltet den Bau-Modus um (R drehen, Q oder Rechtsklick abbrechen), Esc pausiert.

## Was die Demo enthält

- Das Erdgeschoss als große Halle (60 × 80 m) mit 500.000 Packs in 500 Regalen, aufgestellt in 25 Reihen mit Gängen. Die Regale leeren sich sichtbar.
- Die vier Stationen aus dem Design: Regal → Öffnungstisch → Grading → Schacht (erst hier gibt es Geld). Der Schacht ist in die Wand eingebaut, die Stationen stehen weit auseinander.
- Bau-Modus: Öffnungstische und Grading-Stationen frei aufstellen, verschieben und drehen. Weitere Stationen gibt es im Menü unter „Einrichtung“.
- Helfer gehören zu einer Station und werden im Menü unter „Personal“ oder per Klick auf den Helfer zugewiesen. Sie finden ihren Weg selbst.
- Karten mit Seltenheiten, Foils und Special Arts (Werte aus der Design-Notiz), Noten 1 bis 10.
- Upgrade-Menü mit 7 Kategorien, über 40 Upgrades, Gamechangern und Meilensteinen ([docs/upgrades.md](docs/upgrades.md)).
- Automatisierung: Regal-Roboter, NPC-Öffner, NPC-Graderinnen, Schacht-Helfer, Kaffeemaschine.
- Bei 98 % öffnet sich die Tür zum 1. Stock (Ende der Demo).
- Speicherstand im Browser, Fortschritt läuft weiter, während der Tab im Hintergrund ist (bis 2 Stunden).

## Entwickeln

```bash
npm install
npm run build   # baut dist/index.html
npm run dev     # baut bei jeder Änderung neu
```

Code in `src/`: `upgrades.js` (alle Upgrades und Formeln), `state.js` (Zahlen, Karten, Speicherstand), `layout.js` (Grundriss, Stationstypen, Platzierungsregeln), `nav.js` (Wegfindung), `build.js` (Bau-Modus), `bake.js` (fasst statische Modelle zusammen), `world.js` (Modelle des Ladens), `characters.js` (Figuren), `main.js` (Steuerung, Spiellogik, Helfer), `ui.js` (HUD und Menü). Grafik mit [three.js](https://threejs.org), alles im Cartoon-Look aus einfachen Formen, keine externen Bilder.
