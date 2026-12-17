# TCG Madness

Incremental Game in First-Person: Du stehst in einem Kartenladen voller Booster-Packs und machst ihn leer, Pack für Pack. Design: [docs/design.md](docs/design.md).

## Demo spielen

`dist/index.html` herunterladen und im Browser öffnen (Doppelklick reicht, keine Installation nötig).

**Steuerung:** WASD laufen, Shift rennen, Maus umsehen, Klick oder E benutzen (gedrückt halten wiederholt), R oder Rechtsklick reißt Packs in der Hand auf (Klick ins Leere nicht, R halten reißt weiter auf), U öffnet die Upgrades, P das Schichtende-Menü (Neustart mit Erfahrung und Dauerhaften Upgrades), Tab blendet die Hilfe ein und aus, K öffnet das Sammelalbum, B schaltet den Bau-Modus um (R drehen, Entf oder X abbauen/entfernen, Q oder Rechtsklick abbrechen), G schaltet die Grafik durch (Hoch, Mittel, Schnell, Sparsam, Auto; Auto senkt die Stufe selbst, wenn das Spiel ruckelt), Esc pausiert.

**Handy und Tablet (Branch `handy-version`):** Auf Touch-Geräten schaltet sich die Touch-Steuerung von selbst ein (erzwingen mit `?touch=1`, abschalten mit `?touch=0`). Joystick unten links zum Laufen (ganz außen = rennen), rechts wischen zum Umsehen, kurz tippen oder ✋ benutzen (halten wiederholt), 💥 reißt Packs auf, 🛤 legt ein Förderband, Werkzeugleiste antippen. Oben rechts: ⬆️ Upgrades, 🎒 Inventar, 📖 Album, 🔨 Bau-Modus, ☰ Erfolge, Schichtende, Hilfe, Ton, Grafik, Vollbild, Cheats. Im Bau-Modus erscheinen Knöpfe für Drehen, Abbauen, Lager-Stationen, Abbrechen und Fertig. Knöpfe und Menüs richten sich nach der Bildschirmgröße und beachten Notch und Gestenleiste. Code: `src/touch.js`.

**Sicherheit:** Das Spiel ist eine einzelne HTML-Datei ohne Server. Eine Content-Security-Policy in `src/index.html` erlaubt nur den eingebetteten Code, verbietet jede Verbindung nach außen (nur Kartenbilder von cards.scryfall.io dürfen laden) und keine Formulare. Spielstände (localStorage und Etagenwechsel über window.name) werden beim Laden bereinigt (`clean` in `src/state.js`): keine HTML-Zeichen, keine Prototyp-Schlüssel, Etage begrenzt.

**Dev-Cheats (zum Testen):** Einfg, S-Abf oder F8 öffnet ein Cheat-Menü mit Geld, Packs, allen Upgrades, Zeitsprung und Sprung auf 97 %.

Alle Karten ansehen: `dist/karten.html` (Kartengalerie mit Filtern nach Farbe, Typ und Seltenheit).

## Was die Demo enthält

- Das Erdgeschoss als große Halle (60 × 80 m) mit 500.000 Packs in 500 Regalen, aufgestellt in 25 Reihen mit Gängen. Die Regale leeren sich sichtbar.
- Stilisiert-realistische Grafik: Materialien mit Licht und Schatten, Umgebungsverdeckung, zehn eigene Booster-Sets mit je drei Motiven, neue Hand in der Ich-Perspektive.
- Packs öffnest du selbst in der Hand. Ungegradete Karten wandern in die Kartentasche und können direkt in den Schacht.
- Die Stationen: Regal → (Öffnungstisch für NPC-Öffner) → Grading → Schacht (erst hier gibt es Geld). Der Grading-Tisch ist ein Upgrade mit kleinem PSA-Multiplikator (Note 1 bis 10). Der Schacht ist ein riesiges Fallrohr am Ende des Hauptgangs gegenüber den Regalen; die Karten fliegen sichtbar hinein.
- Am Anfang stehen keine Stationen: der erste Öffnungstisch kommt automatisch mit dem ersten NPC-Öffner (oder Regal-Roboter), die erste Grading-Station mit dem Upgrade „Grading-Tisch“.
- Bau-Modus: Stationen frei aufstellen, verschieben, drehen und wieder abbauen (ins Lager). Deko am Eingang (Terminal, Theke, Vitrine, Kartons, Pflanzen) lässt sich entfernen. Leere Booster-Regale lassen sich gegen eine kleine Gebühr verschrotten (Entf / X, Umschalt + Entf: alle leeren Regale der Reihe); ihr Platz wird frei für Stationen und Förderbänder. Weitere Stationen gibt es im Menü unter „Einrichtung“.
- Helfer gehören zu einer Station und werden im Menü unter „Personal“ oder per Klick auf den Helfer zugewiesen. Sie finden ihren Weg selbst.
- Upgrade-Menü mit 7 Kategorien, über 40 Upgrades, Gamechangern (Staubsauger, Öffner-Arm, Autoklick-Handschuh, Rohrpost …) und Meilensteinen ([docs/upgrades.md](docs/upgrades.md)).
- Karten aus der Deckbibliothek des Commander Playtesters (mi3kk1/MTG-playtester, Branch `Eicler_Multiplayer`): alle 1.221 Karten aus dessen 21 Decks, ohne Standardländer (src/decklib.js, erzeugt von `scripts/import-decks.mjs`). Die Seltenheit stammt aus den Forge-Editionsdaten, auf denen auch der Playtester aufbaut (häufigste Seltenheit der normalen Drucke); nur 5 Karten ohne Eintrag sind geschätzt. Kartenbilder werden wie im Playtester von Scryfall verlinkt, nicht kopiert; ohne Internet zeigt die Karte einen schlichten Ersatz mit Name, Typ und Seltenheit. Special Art = das Artwork der Rare/Mythic über die ganze Karte mit Namensband. Foils bekommen eine Regenbogen-Folie über dem Kartenbild.
- Effekte im Spiel und in der Galerie (src/cardfx.js): Goldglanz (Rare), Glutpulsieren und Funken (Mythic), Holo-Schimmer (Special Art), Strahlenkranz hinter großen Treffern, vergrößerte Karte kippt mit der Maus.
- Aufreißen mit Spannung (src/hype.js): Die Packs werden angehoben und zittern immer stärker, die 15 Karten werden verdeckt ausgeteilt und einzeln umgedreht. Die beste Karte bleibt verdeckt und lädt sich Farbstufe für Farbstufe auf (manchmal zuckt sie eine Stufe höher und fällt zurück), dann dreht sie sich mit einem Highlight je Stufe um: Guter Zug (Gold), Mythic (Orange), Episch (Violett, Münzregen), Legendär (Special Art, Holo), Jackpot (Götterpack, zwei Special Arts oder Special Art einer Mythic). Dazu Lichtblitz aus der Hand, Kamerastoß, Funkenfontäne, Fanfare, hochrollender Geldzähler und „Neuer Rekord“.
- Glücksdruck: Ein Balken füllt sich mit jedem Pack ohne Mythic; nach 30 Packs ist die nächste Mythic garantiert. Packs kurz hintereinander zählen als Serie (🔥), das Reißgeräusch wird dabei immer höher.
- Laufen mit Gewicht: Anlaufen und Abbremsen, Kopf und Hand wippen im Schrittrhythmus, hörbare Schritte, leichte Neigung beim Seitwärtsgehen, weiteres Blickfeld beim Rennen, die Hand schwingt der Maus etwas hinterher.
- Neue Karten tragen ein „NEU“-Schild und landen im Sammelalbum. Dev-Cheats: „Highlights testen“ öffnet ein Pack mit genau der gewählten Stufe.
- Bei 98 % öffnet sich die Tür zum 1. Stock (Ende der Demo).
- Leisten und Menüs passen sich der Fenster- und Bildschirmgröße an (src/uiscale.js): auf großen Bildschirmen größer (1440p, 4K), in kleinen Fenstern kleiner; auf Handy-Größe füllen die Menüs den Bildschirm und die Reiter lassen sich seitlich wischen.
- Speicherstand im Browser, Fortschritt läuft weiter, während der Tab im Hintergrund ist (anfangs 2 Stunden, per Upgrade bis 24 Stunden: Stempeluhr, Nachtschicht, Doppelschicht).

## Entwickeln

```bash
npm install
npm run build   # baut dist/index.html und dist/karten.html
npm run dev     # baut bei jeder Änderung neu
```

Karten neu aus der Deckbibliothek holen (nach neuen Decks im Playtester):

```bash
git clone -b Eicler_Multiplayer https://github.com/mi3kk1/MTG-playtester ../mtg-playtester
git clone --depth 1 --filter=blob:none --sparse https://github.com/Card-Forge/forge ../forge
git -C ../forge sparse-checkout set forge-gui/res/editions
node scripts/import-decks.mjs ../mtg-playtester ../forge/forge-gui/res/editions
npm run build
```

Alte Spielstände mit Karten aus dem früheren Set werden beim Laden umgestellt: Inventar und Album-Karten werden zu Bulk in der Kartentasche (Wert bleibt).


Code in `src/`: `upgrades.js` (alle Upgrades und Formeln), `state.js` (Zahlen, Booster-Ziehung, Speicherstand), `cards.js` (Kartenliste und Kartenrahmen), `cardart.js` (gezeichnete Kartenbilder als SVG), `gallery.js` (Kartengalerie), `layout.js` (Grundriss, Stationstypen, Platzierungsregeln), `nav.js` (Wegfindung), `build.js` (Bau-Modus), `bake.js` (fasst statische Modelle zusammen), `world.js` (Modelle des Ladens), `packs.js` (Booster-Sets), `textures.js` (prozedurale Texturen), `characters.js` (Figuren), `hand.js` (Hand in der Ich-Perspektive), `touch.js` (Touch-Steuerung für Handy und Tablet), `main.js` (Steuerung, Spiellogik, Helfer), `ui.js` (HUD, Menü, Album). Grafik mit [three.js](https://threejs.org), keine externen Bilder.
