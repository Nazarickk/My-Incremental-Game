# TCG Madness

Incremental Game in First-Person: Du stehst in einem Kartenladen voller Booster-Packs und machst ihn leer, Pack für Pack. Design: [docs/design.md](docs/design.md).

## Demo spielen

`dist/index.html` herunterladen und im Browser öffnen (Doppelklick reicht, keine Installation nötig).

**Steuerung:** WASD laufen, Shift rennen, Maus umsehen, Klick oder E benutzen (gedrückt halten wiederholt), U oder Tab öffnet die Upgrades, K öffnet das Sammelalbum, Esc pausiert.

Alle Karten ansehen: `dist/karten.html` (Kartengalerie mit Filtern nach Farbe, Typ und Seltenheit).

## Was die Demo enthält

- Das Erdgeschoss mit 10.000 Packs in 10 Regalen. Die Regale leeren sich sichtbar.
- Die vier Stationen aus dem Design: Regal → Öffnungstisch → Grading → Schacht (erst hier gibt es Geld).
- Set „Erwachen“ mit 110 eigenen Karten: Kreaturen, Artefakte, Sofortzauber, Hexereien und Länder in fünf Farben (Glut, Flut, Hain, Licht, Schatten), dazu mehrfarbige und farblose Karten. Jede Rare und Mythic gibt es zusätzlich als Special Art im Vollbild.
- Eigener Rand je Seltenheit: Common schlicht dunkel, Uncommon Silber, Rare Gold mit Ecksteinen, Mythic Glutgold mit Flammenrand, Special Art Regenbogen. Die Farbe der Karte steckt im Rahmen und in den Kosten-Symbolen.
- Beim Öffnen fächern sich die 15 Karten unten auf, der beste Treffer erscheint groß. Neue Karten tragen ein „NEU“-Schild und landen im Sammelalbum.
- Foils, Noten 1 bis 10.
- Upgrade-Menü mit 6 Kategorien, Kosten steigen pro Stufe.
- Automatisierung: Regal-Roboter, NPC-Öffner, NPC-Graderinnen, Schacht-Helfer, Kaffeemaschine.
- Bei 98 % öffnet sich die Tür zum 1. Stock (Ende der Demo).
- Speicherstand im Browser, Fortschritt läuft weiter, während der Tab im Hintergrund ist (bis 2 Stunden).

## Entwickeln

```bash
npm install
npm run build   # baut dist/index.html
npm run dev     # baut bei jeder Änderung neu
```

Code in `src/`: `state.js` (Zahlen, Upgrades, Booster-Ziehung), `cards.js` (Kartenliste und Kartenrahmen), `cardart.js` (gezeichnete Kartenbilder als SVG), `gallery.js` (Kartengalerie), `world.js` (Laden), `characters.js` (Figuren), `main.js` (Steuerung, Spiellogik, Helfer), `ui.js` (HUD und Menü). Grafik mit [three.js](https://threejs.org), alles im Cartoon-Look aus einfachen Formen, keine externen Bilder.
