# Design-Notiz: TCG-Store Incremental Game

Stand: 16.12.2026

## Pitch und Thema

Der Spieler steht in einem mehrstöckigen TCG-Laden, der bis unter die Decke mit Booster-Packs vollgestellt ist. Das Ziel ist, den kompletten Laden leer zu machen: jedes Pack auf jedem Stockwerk öffnen. Jedes Pack wird aus dem Regal genommen, geöffnet, gegradet und in einen Schacht geworfen, der die Karten zu Geld macht. Dieses Geld fließt in ein großes Upgrade-Menü.

- **Titel:** TCG Madness.
- **Format:** Browser-Spiel, ein Bildschirm, läuft auch im Hintergrund weiter.
- **Kein Ladenbetrieb:** Es gibt keine Kunden, keinen Verkauf und keinen Nachschub. Es geht nur ums Öffnen.
- **Ziel:** Alle Stockwerke leer. Die Zahl der Packs ist so riesig, dass sie zuerst unmöglich wirkt.
- **Stil:** Fantasy-Sammelkartenspiel im Format klassischer TCGs wie Magic: The Gathering: fünf Farben, Seltenheitsstufen, Sets, Foils.
- **Rechtliches:** Alle Karten, Sets, Namen und Bilder sind eigene Erfindungen. Keine Markennamen, Kartennamen, Symbole oder Artworks aus Magic, damit das Spiel öffentlich bleiben darf.

## Core Loop

Jedes Pack durchläuft vier Stationen, und erst am Ende gibt es Geld. Jede Station ist ein eigener Engpass, den man mit Upgrades und später mit Automatisierung beschleunigt.

1. **Regal:** Pack aus dem Regal nehmen. Am Anfang ein Klick pro Pack.
2. **Öffnungstisch:** Pack aufreißen, die Karten fliegen kurz ins Bild. Seltene Treffer bekommen einen Effekt (Glanz, Ton, große Zahl).
3. **Grading-Station:** Karten bewerten. Die Note (1 bis 10) multipliziert den Kartenwert, eine 10 kann den Wert vervielfachen.
4. **Schacht:** Die bewerteten Karten in den Schacht werfen. Erst hier wird ihr Wert als Geld gutgeschrieben.

Mit dem Geld kauft man Upgrades und Automatisierung, öffnet neue Stockwerke und räumt so den Laden immer schneller leer.

Ein großer Zähler zeigt immer, wie viele Packs im Laden noch übrig sind, zum Beispiel „1.011.101.009.212 Packs übrig“. Er schrumpft unendlich langsam, bis die Automatisierung ihn zum Rasen bringt.

## Ressourcen und Kartenwerte

Es gibt eine Hauptwährung (Geld) und zwei Nebenressourcen, die erst später wichtig werden.

| Ressource | Woher | Wofür |
| --- | --- | --- |
| Geld | Kartenwert × Grading-Note, beim Einwurf in den Schacht | Upgrades, neue Booster-Sorten |
| Sammlungspunkte | Erste Kopie jeder Karte | Set-Boni (Set komplett = dauerhafter Multiplikator) |
| Erfahrung | Schichtende (siehe Prestige) | Dauerhafte Upgrades |

Jeder Booster hat 15 Karten. Die Seltenheit bestimmt den Grundwert, ein Zufallsfaktor von 0,8 bis 1,5 sorgt für Schwankung.

| Seltenheit | Karten pro Pack | Grundwert | Chance pro Slot |
| --- | --- | --- | --- |
| Common | 10 | 0,05 $ | fest |
| Uncommon | 3 | 0,20 $ | fest |
| Rare | 1 | 2 $ | 87,5 % |
| Mythic | 1 (statt Rare) | 15 $ | 12,5 % |
| Foil (beliebige Seltenheit) | 1 Bonus-Slot | Wert × 3 | 1 zu 6 |
| Special Art | ersetzt eine Karte | 250 $ | 1 zu 500 |

Alle Werte sind Startwerte für das erste Set und wachsen mit jedem neuen Set (siehe Booster-Typen).

## Stockwerke und Booster-Sorten

Die Stockwerke sind die große Fortschrittsachse: fünf Etagen, jede eine größere Halle mit zehnmal so vielen Packs wie die darunter und wertvolleren Booster-Sorten. Das nächste Stockwerk öffnet sich erst, wenn 98 % des aktuellen geöffnet sind. Die letzten 2 % räumt später der Saugroboter leer. Upgrades, Stationen und Helfer nimmt man mit; jede Etage schaltet neue Upgrades frei. Im Erdgeschoss liegt der Fokus auf Handarbeit (Staubsauger, mechanische Hand); Helfer, Roboter und weitere Stationen gibt es dort nur in kleiner Zahl. Jede Etage hebt diese Obergrenzen an und bringt neue Handarbeit-Upgrades (Tabelle in docs/upgrades.md).

| Stockwerk | Packs | Booster-Sorten (Platzhalter) | Kartenwert |
| --- | --- | --- | --- |
| Erdgeschoss | 500.000 (500 Regale) | Draft-Booster „Erwachen“ | ×1 |
| 1. Stock | 5 Mio. (744 Regale) | Set-Booster | ×4 |
| 2. Stock | 50 Mio. (962 Regale) | Collector-Booster | ×15 |
| 3. Stock | 500 Mio. (1.204 Regale) | Vintage-Booster (alte Sets) | ×60 |
| Dachboden | 5 Mrd. (1.470 Regale) | verstaubte Erstauflagen | ×250 |

Insgesamt liegen gut 5,5 Milliarden Packs im Laden. Wenn alle fünf Etagen leer sind, ist das Spiel gewonnen: Im Upgrade-Menü erscheint ein letztes, kostenloses Upgrade „Gras anfassen“. Wer es kauft, hat das Spiel gewonnen und wird aus dem Laden entlassen. Weitere Stockwerke (Keller, Lager im Hinterhof) können später als Erweiterung dazukommen.

Innerhalb eines Stockwerks wählt der Spieler, welchen Stapel er öffnet. Wertvollere Sorten bringen mehr Geld pro Pack, öffnen sich aber langsamer.

## Upgrade-Menü

Das Upgrade-Menü ist das Herz des Spiels und in Kategorien (Reiter) geteilt. Die meisten Upgrades sind stufenweise kaufbar, die Kosten steigen je Stufe um den Faktor 1,15.

| Kategorie | Beispiele | Wirkung |
| --- | --- | --- |
| Regal | Lange Arme, Einkaufskorb, Rollwagen | Mehr Packs pro Griff: 1 → 5 → 36 (ganze Display) |
| Öffnen | Flinke Finger, Teppichmesser, Reißmaschine | Öffnungszeit pro Pack −10 % je Stufe, mehrere Packs gleichzeitig |
| Graden | Lupe, Lichtbox, Prüfmikroskop | Schneller graden, bessere Noten, höherer Noten-Multiplikator |
| Schacht | Breiterer Schacht, Turbo-Rutsche, Kartenpresse | Mehr Karten pro Wurf, Bonus pro Einwurf |
| Glück | Gutes Gefühl, Glückssocken, Sechster Sinn | Höhere Chance auf Mythic, Foil, Special Art |
| Stockwerke | Generalschlüssel, Lastenaufzug, Taschenlampe | Treppe öffnet früher, Grenzen der nächsten Etage früher, Wert-Bonus je leerem Stockwerk (eigener Reiter mit der Etagen-Übersicht) |
| Automatisierung | siehe nächster Abschnitt | Stationen laufen ohne Klick |

Meilenstein-Upgrades setzen Akzente: zum Beispiel ab 1.000 geöffneten Packs „Alle Commons ×2“, bei komplettem Set „Dieses Set ×3“ oder bei leerem Stockwerk „Alles ×5“. Sie geben dem Menü Tiefe, ohne neue Systeme zu brauchen.

## Automatisierung

Jede der vier Stationen wird einzeln automatisiert, so wird aus dem Klickspiel nach und nach eine Fabrik. Nachschub gibt es nie: jedes geöffnete Pack fehlt dem Laden für immer.

| Station | Erste Automatisierung | Ausbau |
| --- | --- | --- |
| Regal | Roboter nimmt Packs aus dem Regal | Förderband bringt die Packs direkt zum Öffnungstisch, mehr Roboter pro Regal |
| Öffnungstisch | NPC-Helfer öffnet mit, 1 Pack alle 5 Sekunden | Mehr NPCs am Tisch, größere Tische, Reißmaschine |
| Grading-Station | NPC-Grader bewertet Karten | Scanner-Roboter, bessere Noten durch geschulte NPCs |
| Schacht | NPC wirft die Karten ein | Rutsche vom Grading direkt in den Schacht |

### Laden selbst einrichten

Jede Etage ist eine große Halle: hinten stehen die Regale in langen Reihen mit Gängen dazwischen, vorne ist freie Fläche. Der Schacht ist fest in eine Seitenwand eingebaut, weit weg von den Tischen, damit die Wege zählen. Öffnungstische und Grading-Stationen stellt der Spieler selbst auf: im Bau-Modus aufnehmen, verschieben, drehen. Weitere Stationen kauft er im Reiter „Einrichtung“; sie landen im Lager, bis er ihnen einen Platz gibt. Die Regalgänge müssen frei bleiben. **Leere Regale verschrotten:** Ein leeres Booster-Regal lässt sich im Bau-Modus gegen eine kleine Gebühr verschrotten (Entf / X; Umschalt + Entf nimmt alle zusammenhängenden leeren Regale derselben Reihe). Die Gebühr ist 250 $ × Wert-Faktor der Etage (Erdgeschoss 250 $, Dachboden 62.500 $). Die Fläche des Regals und der halbe Gang davor werden frei: Dort dürfen Stationen stehen, solange sie 1 m Abstand zu noch stehenden Regalen (2 m vor deren Front) und zum Mittelgang halten und keinen Weg zu Regalen mit Packs oder zur Treppe versperren. Förderbänder dürfen zusätzlich durch den Mittelgang laufen, damit sie aus den Regalgängen herauskommen. Verschrottete Regale bleiben je Etage gespeichert; das Schichtende stellt sie wieder auf (alle Regale wieder voll). Stationen gelten auf allen Etagen: Passt eine auf einer anderen Etage nicht (zwischen dort noch vollen Regalen oder in der Wand der kleineren Halle), rückt sie automatisch nach vorne auf einen freien Platz, die Förderbänder werden neu verlegt, und sie kehrt an ihren alten Platz zurück, sobald er wieder passt (Marius 19.12.). Nur wenn vorne nichts frei ist, kommt sie ins Lager. Mehr freie Fläche zu kaufen gibt es bewusst nicht.

Jeder Helfer gehört zu einer Station. Öffner arbeiten für einen Tisch, Regal-Roboter für eine Sammelstation, Graderinnen für eine Grading-Station. Ein Tisch hat 5 Plätze für Öffner, eine Grading-Station 4 für Graderinnen. Zugewiesen wird im Reiter „Personal“ oder per Klick auf den Helfer im Laden. Wer keinen Platz hat, wartet in der Pausenecke. Die Helfer finden ihren Weg selbst um alle Stationen herum, so wird das Layout selbst zur Optimierung: kurze Wege zwischen Regal und Tisch bringen mehr Durchsatz.

**Kaufgrenzen passen zusammen.** Man kann nie mehr kaufen, als die Kette braucht. Maß ist die Zahl der Öffnungstische (`link` in `src/upgrades.js` und `src/state.js`): 1 Sammelstation je 3 Tische, 2 Roboter je Sammelstation, 1 Grading-Station je Tisch, 1 Merger je 3 Grading-Stationen, 2 Helfer je Tisch und Grading-Station. Voll ausgebaut: 12 Tische, 12 Grading-Stationen, 4 Sammelstationen, 8 Roboter, 4 Merger. Die Roboter-Ladung ist je Etage so gewählt, dass das auch für die hintersten Regale reicht. Wer schon mehr gekauft hat, behält es.

**Förderbänder.** Karten wandern nicht von selbst weiter: Zwischen den Stationen legt der Spieler Förderbänder (Bau-Modus, Taste F an einer Station). Regal-Roboter laden die Packs an einer **Sammelstation** ab (kommt mit dem ersten Roboter); von dort führen bis zu 3 Bänder zu den Öffnungstischen. Öffnungstisch → Grading-Station oder → Fallrohr, Grading-Station → Fallrohr. Das Fallrohr hat 6 Anschlüsse, jeder nimmt ein Band; eine Grading-Station hat 2 Eingänge. Bänder kosten 2 $ pro Meter (beim Abbauen gibt es das Geld zurück), suchen sich selbst einen Weg im 0,5-m-Raster, kreuzen sich nicht und werden beim Versetzen einer Station automatisch neu verlegt. Ohne Band bleiben die Karten an der Station liegen, bis der Spieler sie holt. Der Förderband-Motor und der Förderband-Ausbau (5 sichtbare Ausbaustufen, ersetzt die frühere Rohrpost) machen die Bänder schneller.

Die Stationen bilden eine Kette: ist eine zu langsam, staut es sich davor. Der Spieler hilft dort per Klick aus, wo es gerade hakt, und kauft gezielt das Upgrade für den Engpass.

- **Saugroboter:** Räumt automatisch Reste früherer Stockwerke leer, während der Spieler oben weitermacht.
- **Auto-Upgrade:** Kauft die günstigsten Upgrades selbstständig (an- und abschaltbar).
- **Kein Offline-Ertrag** (Marius, 2026-12-17): Im Hintergrund oder bei geschlossenem Spiel ruht der Laden. Wer Stempeluhr, Nachtschicht oder Doppelschicht schon gekauft hatte, bekommt die Kosten zurück.

Aktives Klicken bleibt wertvoll: ein Combo-Zähler für schnelles Klicken gibt kurzzeitig einen Bonus, den Roboter und NPCs nicht bekommen.

## Prestige: Schichtende

Wenn das Wachstum langsamer wird, macht der Spieler Feierabend und beginnt am nächsten Tag mit mehr Erfahrung. Seit 19.12.2026 (Marius) ist das ein halber Werksreset: Geld, Upgrades und die Stockwerke werden zurückgesetzt, man startet wieder im Erdgeschoss und alle Regale sind wieder voll. So lassen sich auch alte Sammlungen weiter füllen. Das Ziel „Gras anfassen“ schafft man also in einer einzigen Schicht; die Erfahrung macht jede neue Schicht schneller. Eingebaut in `src/shift.js` (Logik) und `src/shiftui.js` (Menü), geöffnet mit **P** oder im Upgrade-Menü über „🌙 Schichtende“.

- **Immer möglich** (Marius 23.12.): Eine Schicht lässt sich auch ohne neue Erfahrung beenden, damit man nie festsitzt. Für den Erfolg „Alter Hase“ zählen nur Schichten mit neuer Erfahrung.
- **Kleines Extra-Menü** mit zwei Punkten: „Schicht beenden“ und „Dauerhafte Upgrades“.
- **Zwei Schritte** (Marius 19.12.): „Schicht beenden“ schreibt die Erfahrung gut und zeigt sofort die Dauerhaften Upgrades. Erst „🌅 Neue Schicht beginnen“ setzt zurück, so wirken frisch gekaufte Upgrades (Schichtübergabe, Gutes Gedächtnis) schon in der neuen Schicht. Dazwischen lässt sich das Menü nicht schließen; der Zustand steht als `st.shiftPending` im Spielstand und übersteht Neuladen.
- **Belohnung:** Erfahrung insgesamt = 10 Punkte je Zehnerpotenz des insgesamt verdienten Geldes ab 100.000 $ (1 Mio. $ = 10, 1 Mrd. $ = 40, 1 Bio. $ = 70), abzüglich der Erfahrung, die man schon bekommen hat. Dazu 5 Punkte je Etage über dem Erdgeschoss, die in dieser Schicht erreicht wurde (seit 23.12.2026, jede Schicht neu; „Schnelle Auffassung“ zählt auch hier), damit sich ein Schichtende auch dann noch lohnt, wenn das Geld allein kaum mehr Punkte bringt. (Bis Dezember 2026 war es die Wurzel-Formel, die viel zu große Boni brachte.)
- **Erfahrung** gibt je Punkt dauerhaft +2 % auf Kartenwert und Tempo (Aufreißen, mechanische Hand; Helfer nur über „Routine“), auch nachdem man sie ausgegeben hat.
- **Zurückgesetzt beim Schichtende:** alle Stockwerke (zurück ins Erdgeschoss, alle Regale wieder voll, verschrottete Regale stehen wieder, höhere Etagen wieder gesperrt), Geld, gekaufte Upgrades und Einrichtung, Stationen, Förderbänder, Helfer, Karten in Hand, Tasche und an Stationen. Das Spiel lädt dafür einmal neu (wie beim Etagenwechsel).
- **Schichtübergabe** behält auch Regal-Roboter und Saugroboter (Saugroboter-Flotte).
- **Bleibt immer:** Sammelalbum und Inventar, Statistik, Meilensteine, Erfolge, gewählte Booster-Sorten, Erfahrung und Dauerhafte Upgrades. Mit „Schichtübergabe“ zusätzlich Stationen, Förderbänder, Helfer und ihre Upgrades (Kategorie Automatisierung, Grading-Tisch, Einrichtung); die Stationen starten leer.
- **Dauerhafte Upgrades** (Kosten in Erfahrung):

| Upgrade | Wirkung je Stufe | Stufen |
| --- | --- | --- |
| Kennerblick (ab 2 Erfahrung) | Kartenwert ×1,06 | 10 |
| Routine (ab 2 Erfahrung) | Aufreißen, Greifen, Graden, Helfer ×1,07 schneller | 10 |
| Gutes Gedächtnis (ab 6 Erfahrung) | Staubsauger, mechanische Hand und Automatik-Hand bleiben, dazu 15 % der Upgrade-Stufen (ohne Einrichtung) | 5 |
| Schichtübergabe (15 Erfahrung) | Automatisierung bleibt stehen: Stationen, Förderbänder, Helfer und ihre Upgrades | 1 |
| Schnelle Auffassung (ab 4 Erfahrung) | +20 % Erfahrung | 5 |

Balance (Simulation `scripts/balance-sim.mjs`, 19.12.2026): Mit dem Zurücksetzen der Stockwerke dauerte ein Lauf mit Schichtenden etwa eine Stunde länger. Darum Erfahrung +2 % statt +1 % je Punkt, Kennerblick ×1,08 statt ×1,04, Routine ×1,10 statt ×1,07. Ergebnis: mit Schichtenden 3:57 h (bestes Preis-Leistungs-Verhältnis) bzw. 4:45 h (Auto-Kauf), vorher 4:00 h bzw. 5:03 h; ohne Schichtende unverändert 5:12 h bzw. 6:21 h. Sinnvoll ist ein Schichtende, wenn es mindestens so viel Erfahrung bringt wie man schon hat, und nicht mehr, sobald der Dachboden offen ist.

Aufgeräumt am 22.12.2026 (Marius: zu viele unnötige Dauerhafte Upgrades): Trinkgeld vom Chef, Eigene Werkzeugkiste, Stammpersonal und Glückspilz sind weg. In der Simulation dauerte ein Lauf ohne sie nicht länger (3:46 h statt 3:57 h), die Erfahrung war in den übrigen besser angelegt. Die Werkzeuge stecken jetzt in „Gutes Gedächtnis“, die Helfer in „Schichtübergabe“ (15 statt 25 Erfahrung, also schon nach der ersten Schicht). Alte Spielstände bekommen die ausgegebene Erfahrung einmalig zurück (`refundOldPerks` in `src/shift.js`).

Bezahlbar gemacht am 23.12.2026 (Marius: die meisten Dauerhaften Upgrades kaufte man nie): Alle Stufen zusammen kosteten vorher über 800.000 Erfahrung, ein ganzer Durchlauf bringt aber nur etwa 125 (mit „Schnelle Auffassung“ das Doppelte). Jetzt kosten alle fünf Upgrades bis zur höchsten Stufe zusammen 233 Erfahrung und sind nach einem kompletten Durchlauf und ein bis zwei Schichtenden erreichbar. Kennerblick und Routine haben kleinere Schritte, damit ein Durchlauf gleich lang bleibt (Simulation: 3:02 h bestes Preis-Leistungs-Verhältnis, 3:51 h Auto-Kauf, vorher 3:02 h und 3:53 h). Alte Spielstände: Stufen über dem neuen Maximum und zu viel bezahlte Erfahrung kommen einmalig zurück.

Ein Hinweis erscheint einmal pro Schicht, sobald das Schichtende mindestens so viel neue Erfahrung bringt wie man schon hat (mindestens 10). Dev-Cheats: „+25 Erfahrung“, „+1.000 Erfahrung“, „Dauerhafte Upgrades zurücksetzen“, „Schichtende-Menü öffnen“.

## Offene Fragen und nächste Schritte

- [x] Titel festgelegt: „TCG Madness“.
- [ ] Sollen Karten einzeln sichtbar sein (mit Namen und Bild) oder reicht eine Zusammenfassung pro Pack?
- [ ] Grafik: einfache Formen und Farben zum Start, oder gleich gezeichnete Karten?
- [ ] Technik: reines HTML/JavaScript oder ein Framework wie React? Speicherstand im Browser (localStorage).
- [ ] Erster Prototyp: ein Regal, Öffnen per Klick, Geldanzeige, drei Upgrades. Danach alle vier Stationen, Stockwerke und Automatisierung.

## Erfolge (Achievements)

Menü **J** (auch als Knopf im Upgrade-Menü und im Abschluss-Bildschirm). Jeder Erfolg bringt eine kleine Geldbelohnung (Marius, 17.12.): Stufe 1 mindestens 100 $ oder 2 % vom bisher Verdienten, Stufe 2 mindestens 1.000 $ oder 5 %, Stufe 3 mindestens 10.000 $ oder 10 %. Das Geld zählt nicht als „verdient“ (keine Erfahrung, keine Meilensteine). Upgrades freischalten bleibt Sache der Meilensteine (große Mengenziele). Erfolge sind besondere Momente zum Sammeln: Highlights (Episch, Legendär, Jackpot), Serien, Götterpack, Glücksdruck, teure Einzelkarten, Kontostand, ein großer Wurf in den Schacht, PSA 10, Helfer, Förderbänder, Werkzeuge, Regale verschrotten, jede neue Etage, Album, Schichtende und zwei geheime Erfolge. Seit 23.12.2026 (Marius) auch: alle Upgrades mindestens einmal gekauft, alle Gamechanger (beides zählt über alle Schichten), alle Dauerhaften Upgrades auf der höchsten Stufe, 100 Erfahrung, zum zweiten Mal auf dem Dachboden, 50 Helfer, Hyper-Band, 1 Billion $ auf dem Konto, 1 Milliarde $ in einem Wurf und ein geheimer Erfolg. Der letzte Erfolg ist der Meta-Erfolg **„Alles erreicht“**: alle anderen Erfolge geschafft. Er ersetzt den Erfolg „Gras anfassen“; das kostenlose Abschluss-Upgrade mit diesem Namen gibt es weiter, es beendet das Spiel.

Code: `src/achievements.js` (Liste und Prüfung, Spielstand `st.ach = { got, c }`), `src/achui.js` (Menü). Erfolge bleiben beim Schichtende und gehen nur beim Zurücksetzen des Spielstands verloren. Dev-Cheats: „Alle Erfolge“, „Erfolge zurücksetzen“.
