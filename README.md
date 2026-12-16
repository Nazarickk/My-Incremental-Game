# TCG Madness

Incremental Game in First-Person: Du stehst in einem Kartenladen voller Booster-Packs und machst ihn leer, Pack für Pack. Design: [docs/design.md](docs/design.md).

## Demo spielen

`dist/index.html` herunterladen und im Browser öffnen (Doppelklick reicht, keine Installation nötig).

**Steuerung:** WASD laufen, Shift rennen, Maus umsehen, Klick oder E benutzen (gedrückt halten wiederholt), Rechtsklick oder R reißt Packs in der Hand auf, U öffnet die Upgrades, Tab blendet die Hilfe ein und aus, K öffnet das Sammelalbum, B schaltet den Bau-Modus um (R drehen, Entf oder X abbauen/entfernen, Q oder Rechtsklick abbrechen), G schaltet die Grafik zwischen hoch und schnell um, Esc pausiert.

**Dev-Cheats (zum Testen):** Einfg, S-Abf oder F8 öffnet ein Cheat-Menü mit Geld, Packs, allen Upgrades, Zeitsprung und Sprung auf 97 %.

Alle Karten ansehen: `dist/karten.html` (Kartengalerie mit Filtern nach Farbe, Typ und Seltenheit).

## Was die Demo enthält

- Das Erdgeschoss als große Halle (60 × 80 m) mit 500.000 Packs in 500 Regalen, aufgestellt in 25 Reihen mit Gängen. Die Regale leeren sich sichtbar.
- Stilisiert-realistische Grafik: Materialien mit Licht und Schatten, Umgebungsverdeckung, zehn eigene Booster-Sets mit je drei Motiven, neue Hand in der Ich-Perspektive.
- Packs öffnest du selbst in der Hand. Ungegradete Karten wandern in die Kartentasche und können direkt in den Schacht.
- Die Stationen: Regal → (Öffnungstisch für NPC-Öffner) → Grading → Schacht (erst hier gibt es Geld). Der Grading-Tisch ist ein Upgrade mit kleinem PSA-Multiplikator (Note 1 bis 10). Der Schacht ist ein riesiges Fallrohr am Ende des Hauptgangs gegenüber den Regalen; die Karten fliegen sichtbar hinein.
- Am Anfang stehen keine Stationen: der erste Öffnungstisch kommt automatisch mit dem ersten NPC-Öffner (oder Regal-Roboter), die erste Grading-Station mit dem Upgrade „Grading-Tisch“.
- Bau-Modus: Stationen frei aufstellen, verschieben, drehen und wieder abbauen (ins Lager). Deko am Eingang (Terminal, Theke, Vitrine, Kartons, Pflanzen) lässt sich entfernen. Weitere Stationen gibt es im Menü unter „Einrichtung“.
- Helfer gehören zu einer Station und werden im Menü unter „Personal“ oder per Klick auf den Helfer zugewiesen. Sie finden ihren Weg selbst.
- Upgrade-Menü mit 7 Kategorien, über 40 Upgrades, Gamechangern (Staubsauger, Öffner-Arm, Autoklick-Handschuh, Rohrpost …) und Meilensteinen ([docs/upgrades.md](docs/upgrades.md)).
- Set „Erwachen“ mit 110 eigenen Karten: Kreaturen, Artefakte, Sofortzauber, Hexereien und Länder in fünf Farben (Glut, Flut, Hain, Licht, Schatten), dazu mehrfarbige und farblose Karten. Jede Rare und Mythic gibt es zusätzlich als Special Art im Vollbild.
- Eigener Rand je Seltenheit (src/cardframe.js): Common Schiefer mit Eckwinkeln, Uncommon gebürstetes Silber mit Nieten und Ranken, Rare poliertes Gold mit Rautengravur und Rubin-Ecken, Mythic Obsidian mit glühenden Lavarissen, Flammen-Ecken und Krone, Special Art Holo-Prisma mit Kristall-Ecken. Bildfenster, Namens- und Typzeile tragen die Zierlinie der Seltenheit. Die Farbe der Karte steckt im Rahmen und in den Kosten-Symbolen.
- Effekte im Spiel und in der Galerie (src/cardfx.js): Goldglanz (Rare), Glutpulsieren und Funken (Mythic), Holo-Schimmer (Special Art), Strahlenkranz hinter großen Treffern, vergrößerte Karte kippt mit der Maus.
- Aufreißen mit Spannung (src/hype.js): Die Packs werden angehoben und zittern immer stärker, die 15 Karten werden verdeckt ausgeteilt und einzeln umgedreht. Die beste Karte bleibt verdeckt und lädt sich Farbstufe für Farbstufe auf (manchmal zuckt sie eine Stufe höher und fällt zurück), dann dreht sie sich mit einem Highlight je Stufe um: Guter Zug (Gold), Mythic (Orange), Episch (Violett, Münzregen), Legendär (Special Art, Holo), Jackpot (Götterpack, zwei Special Arts oder Special Art einer Mythic). Dazu Lichtblitz aus der Hand, Kamerastoß, Funkenfontäne, Fanfare, hochrollender Geldzähler und „Neuer Rekord“.
- Glücksdruck: Ein Balken füllt sich mit jedem Pack ohne Mythic; nach 30 Packs ist die nächste Mythic garantiert. Packs kurz hintereinander zählen als Serie (🔥), das Reißgeräusch wird dabei immer höher.
- Laufen mit Gewicht: Anlaufen und Abbremsen, Kopf und Hand wippen im Schrittrhythmus, hörbare Schritte, leichte Neigung beim Seitwärtsgehen, weiteres Blickfeld beim Rennen, die Hand schwingt der Maus etwas hinterher.
- Neue Karten tragen ein „NEU“-Schild und landen im Sammelalbum. Dev-Cheats: „Highlights testen“ öffnet ein Pack mit genau der gewählten Stufe.
- Bei 98 % öffnet sich die Tür zum 1. Stock (Ende der Demo).
- Speicherstand im Browser, Fortschritt läuft weiter, während der Tab im Hintergrund ist (2 Stunden, mit „Nachtschicht“ 12 Stunden).

## Entwickeln

```bash
npm install
npm run build   # baut dist/index.html und dist/karten.html
npm run dev     # baut bei jeder Änderung neu
```

Code in `src/`: `upgrades.js` (alle Upgrades und Formeln), `state.js` (Zahlen, Booster-Ziehung, Speicherstand), `cards.js` (Kartenliste und Kartenrahmen), `cardart.js` (gezeichnete Kartenbilder als SVG), `gallery.js` (Kartengalerie), `layout.js` (Grundriss, Stationstypen, Platzierungsregeln), `nav.js` (Wegfindung), `build.js` (Bau-Modus), `bake.js` (fasst statische Modelle zusammen), `world.js` (Modelle des Ladens), `packs.js` (Booster-Sets), `textures.js` (prozedurale Texturen), `characters.js` (Figuren), `hand.js` (Hand in der Ich-Perspektive), `main.js` (Steuerung, Spiellogik, Helfer), `ui.js` (HUD, Menü, Album). Grafik mit [three.js](https://threejs.org), keine externen Bilder.
