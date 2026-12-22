# Upgrade-System

Alle Upgrade-Daten und Formeln stehen in `src/upgrades.js`. Die Spiellogik liest nur die abgeleiteten Werte aus `derive()`.

## Grundablauf (neu)

- Packs aus dem Regal nehmen und **in der Hand aufreißen** (Rechtsklick oder R). Die Karten landen in der Kartentasche.
- Die Tasche lässt sich direkt in den **Schacht** werfen: Karten bringen ihren Basiswert.
- Der **Grading-Tisch** ist ein freischaltbares Upgrade. Noten 1 bis 10 geben einen kleinen Multiplikator (Note 5 = ×1, je Note darüber +5 %, Note 10 = ×1,5). Upgrades machen ihn stärker.
- Der Öffnungstisch ist für die NPC-Öffner. Man kann dort Packs für sie ablegen oder wieder aufnehmen.

## Arten von Upgrades

- **Stufen-Upgrades** mit vielen Stufen. Viele haben **Meilensteine** (alle 10 Stufen verdoppelt sich die Wirkung).
- **Gamechanger**: eine Stufe, teuer, ändern den Ablauf.
- **Freischaltungen**: gesperrte Upgrades zeigen, was man dafür braucht (geöffnete Packs oder andere Upgrades).
- Kaufen in ×1, ×10 oder Max.
- **Auto-Kauf** (Einstellung, kein Upgrade, von Anfang an da): Schalter oben im Upgrade-Menü. Ist er an, kauft das Spiel laufend die günstigste bezahlbare Upgrade-Stufe aus allen Reitern (auch Gamechanger), höchstens etwa zwei Käufe pro Sekunde. Einrichtung zählt nicht mit, weil man sie selbst aufstellt. Der Schalter zeigt das nächste Upgrade samt Preis, wird gespeichert und bleibt beim Schichtende erhalten.

## Übersicht

| Kategorie | Stufen-Upgrades | Gamechanger |
|---|---|---|
| Einsammeln | Lange Arme, Saugkraft, XXL-Saugbeutel, Verlängertes Saugrohr; ab 1. Stock Industriesauger, ab 3. Stock Turbinen-Sauger, Dachboden Schwarzes-Loch-Sauger | Booster-Staubsauger (Werkzeug, Mausrad/2: gedrückt halten saugt Packs ein, 6 m Reichweite, eigener Beutel), Reihen-Düse (ab 2. Stock) |
| Hände | Rucksack (wie viele Karten du trägst, bevor du verkaufen musst), ab 1. Stock Trekkingrucksack, ab 3. Stock Bodenloser Rucksack, Noch eine Hand (bis 8 Hände, alles in der Hand ×Hände), Klick-Ausdauer | Beidhändig, Autoklick-Handschuh (kein Klicken mehr nötig) |
| Öffnen | Flinke Finger, Teppichmesser, Greifkraft und Hydraulik (mechanische Hand), Doppelboden; ab 1. Stock Stapelriss, ab 2. Stock Hydraulikpresse, ab 3. Stock Titan-Hand | Mechanische Hand (Werkzeug, Mausrad/3: R reißt alle Packs in der Hand auf einmal auf), Automatik-Hand (ab 1. Stock, reißt von selbst auf, solange die mechanische Hand gewählt ist) |
| Graden | Lupe, Lichtbox, Kalibrierte Waage (Mindestnote), Gem-Mint-Jäger (Note 10 bis ×5), Strenge Skala | Grading-Tisch |
| Schacht | Breiterer Schacht, Großeinwurf (Bonus für viele Karten auf einmal), Sammlerbörse | Auktionshaus (Mythic und Special Art ×4), Unikate zurückhalten (fürs Album fehlende Karten bleiben beim Verkaufen je einmal zurück, im Inventar an/aus; ohne Upgrade wird alles verkauft) |
| Glück | Glückssocken, Sechster Sinn, Vierblättriges Kleeblatt (zweite Rare, mehr Bonus-Treffer), Götterpack (alles Rare+) | Glückssträhne (nach einem Mythic 10 Packs doppeltes Glück) |
| Helfer (im EG gedeckelt, siehe unten) | Roboter, NPC-Öffner, NPC-Graderin, Roboter-Turbo, Öffner-Training, Grading-Routine, Förderband-Ausbau (5 Stufen: Gummi-, Rollen-, Express-, Turbo-, Hyper-Band), Förderband-Motor, Kaffeemaschine; ab 2. Stock Schulung, ab 3. Stock Roboter Mk II, Dachboden Helfer-KI | – |

**Rucksack:** Selbst geöffnete Karten und Karten von der Tisch-Ablage landen im Rucksack. Er fasst anfangs 1.000 Karten (gut 66 Packs); ist er voll, reißt du nichts mehr auf und nimmst nichts mehr von der Ablage, bis du am Schacht (oder Grading-Tisch) verkaufst. Packs, die gerade aufgerissen werden, zählen schon mit, auch die mechanische Hand reißt nur so viele auf, wie hineinpassen. Karten, die „Unikate zurückhalten“ fürs Album aufhebt, zählen nicht. Rucksack ×1,33 je Stufe (40 Stufen, Preis ×2 je Stufe), Trekkingrucksack ×1,08 je Stufe, Bodenloser Rucksack ×1,05 je Stufe. Meisterhände, Götterhände und Ladenlegende wirken nicht auf den Rucksack (sonst war er auf den oberen Etagen unendlich groß). Nach dem Schichtende ist der Rucksack wieder klein (Upgrades weg).

Kartenstapel (Tasche, Ablage, Grading) speichern nur Anzahl und Gesamtwert, damit auch sehr große Etagen mit Millionen Karten flüssig laufen.

## Seltenheiten und Highlights

Gemessen mit 200.000 simulierten Packs (Stufen wie in `src/hype.js`):

| | Kein Highlight | Guter Zug | Mythic | Episch | Legendär | Jackpot |
|---|---|---|---|---|---|---|
| Ohne Glücks-Upgrades | 81 % | 5 % | 10 % | 3,6 % | 0,15 % | 0,06 % |
| Glück voll ausgebaut | 47 % | 23 % | 20 % | 9 % | 0,35 % | 0,65 % |

- Jedes Pack hat eine Rare. Ist sie gewöhnlich, gibt es **kein Highlight** (schnelles Aufdecken ohne Aufladen).
- **Bonus-Treffer:** Jeder der 3 Uncommon-Plätze wird mit 2 % zur Rare oder Mythic (Kleeblatt +10 % je Stufe). So hat etwa jedes 16. Pack zwei Treffer (**DOPPELTREFFER**), ganz selten drei.
- Glückssocken: Mythic 12,5 % bis höchstens 25 %, Foil 16,7 % bis höchstens 30 % (+3 % je Stufe). Sechster Sinn: Special Art 1 zu 500 bis 1 zu 200. Kleeblatt: zweite Rare 3 % je Stufe. Glückssträhne verdoppelt (Mythic höchstens 50 %).
- Beim Öffnen vieler Packs auf einmal (mechanische Hand, Teppichmesser) wird ein echtes Pack gezeigt, nicht das beste. Nur Legendär und Jackpot drängen sich nach vorn. Treffer der übrigen Packs stehen in einer kurzen Meldung.
- „Guter Zug“ bei einer Rare heißt jetzt: obere ~10 % der Rare-Preise auf der jeweiligen Etage (vorher war ab dem 1. Stock wegen des Etagen-Wertfaktors jede Rare ein guter Zug).

## Kartenpreise, Inventar und Album

- Jede Karte hat einen festen Listenpreis je Seltenheit: Common um 0,10 $, Uncommon um 0,50 $, Rare um 5 $, Mythic 15 bis 30 $ (je nach Begehrtheit), Special Art 40 bis 135 $. Foil ×3, Sammlerbörse und Auktionshaus obendrauf.
- Ein Pack bringt so im Schnitt ~10,40 $ statt früher ~6,30 $. Alle Upgrade- und Einrichtungskosten sind deshalb ×1,6 (`COST_SCALE` in `src/upgrades.js`), das Tempo bleibt gleich.
- Selbst geöffnete Karten landen im **Inventar** [I], nach Preis sortiert. Ins **Album** [K] kommen sie nur, wenn du sie einzeln einlegst.
- Jede eingelegte Karte gibt dauerhaft Bonus auf den Schacht-Erlös: Common +0,2 %, Uncommon +0,5 %, Rare +1 %, Mythic +3 %, Special Art +2 %, Foil doppelt. Komplettes Album ≈ +135 %.
- **Set-Bonus:** Jedes Magic-Set hat seine eigene Album-Seite. Liegt jede Karte eines Sets im Album (normale Plätze, Foil egal, Special Arts zählen nicht), steigt der Schacht-Erlös um **+10 %**, für jedes komplette Set zusammengezählt (52 Sets = ×6,2). Album-Bonus je Karte: ein komplettes Set bringt +10 % (normale Plätze) und +3 % (alle Special Arts), egal wie groß das Set ist. Erfolge: erstes komplettes Set, 10 Sets, alle Sets einer Etage, 500 und 2.500 verschiedene Karten. Dev-Cheat „Erstes Set der Etage bis auf 1 Karte füllen“ zum Testen.
- Schacht und Grading-Tisch halten auf Wunsch je eine Kopie jeder Karte zurück, die im Album noch fehlt. NPC-Öffner legen dir fehlende Karten ebenfalls beiseite.

## Balance

Abgestimmt (Dezember 2026) auf einen ganzen Durchlauf bis „Gras anfassen“ von **6 bis 8 Stunden**. Die Simulation `scripts/balance-sim.mjs` spielt das Spiel mit den echten Formeln aus `src/` durch (Laufen zum Regal, Greifen, Aufreißen, Rucksack, Schacht, Grading, Helfer, Etagen, Meilensteine, Album und Sets, Schichtende); `scripts/balance-caps.mjs` zeigt je Etage, wie viel man höchstens schafft, wenn alles bis zur Etagen-Grenze ausgebaut ist.

| Lauf (Simulation) | EG fertig | 1. Stock | 2. Stock | 3. Stock | Laden leer |
|---|---|---|---|---|---|
| Kluger Spieler, mit Schichtende | 0:56 | 1:48 | 3:00 | 4:15 | 6:12 |
| Auto-Kauf, mit Schichtende | 1:14 | 2:06 | 3:18 | 4:34 | 6:31 |
| Kluger Spieler, ohne Schichtende | 0:51 | 1:51 | 3:19 | 5:01 | 7:48 |
| Auto-Kauf, ohne Schichtende | 1:01 | 2:02 | 3:37 | 5:21 | 8:09 |

(Spalten = Zeit, zu der die nächste Etage aufgeht.) Ohne Album-Pflege dauert es gut 9 Stunden, wer immer die wertvollste Booster-Sorte öffnet ebenfalls (mehr Geld, aber die Etage leert sich langsamer).

Die Hebel:

- **Etagen-Grenzen für alle Stufen-Upgrades** (`FLOOR_SHARE` in `src/upgrades.js`): Jedes Stufen-Upgrade ohne eigene Grenzen lässt sich im Erdgeschoss bis 40 % seiner Höchststufe ausbauen, dann 47 / 57 / 70 / 86 / 100 %. Upgrades, die erst auf einer höheren Etage kommen, starten dort bei 40 %. Stufen darüber kosten je Etage ×40. So ist nicht schon nach 15 Minuten alles gekauft, und jede Etage bringt neue Stufen.
- **Rucksack** startet mit 1.000 Karten statt 200 (der Anfang war zu zäh) und wächst ×1,33 je Stufe statt ×1,35, zum doppelten Preis je Stufe.
- **Wert-Boni** kleiner: Kenner-Meilensteine, Goldener Schacht, Ausverkauft-Schild, Sammlerstolz, Set-Bonus, Online-Börse (+25 % je Stufe) und Taschenlampe; Großeinwurf zählt höchstens 1.500 Karten.
- **Etagen-Upgrades** oben viel schwächer (Titan-Hand, Hydraulikpresse, Turbinen- und Schwarzes-Loch-Sauger, Meister- und Götterhände, Reihen-Düse ×3).
- **Helfer** ab dem 1. Stock ×16 (Kisten statt Packs), dafür Roboter Mk II und Helfer-KI flacher. Oben tragen sie etwa die Hälfte, auf dem Dachboden mehr als der Spieler.
- **Schichtende**: Erfahrung = 10 Punkte je Zehnerpotenz verdienten Geldes ab 100.000 $ (1 Mio. $ = 10, 1 Mrd. $ = 40, 1 Bio. $ = 70) statt Wurzel-Formel, die nach wenigen Schichten ×1.000 und mehr brachte. Die Erfahrung macht Karten wertvoller und das Aufreißen schneller, Helfer nur noch über „Routine“ (×1,1 je Stufe). Typisch sind 4 bis 5 Schichtenden pro Durchlauf.

Bekannt und noch offen: Auf dem 3. Stock und dem Dachboden gibt es gegen Ende einer Schicht Strecken von 15 bis 45 Minuten ohne neuen Kauf. Dort ist das Schichtende gedacht.

### Helfer-Kette (22.12.2026)

- **Grader und Öffner:** Eine Graderin bewertet pro Arbeitsgang alles, was ein Öffner im selben Takt aufreißt, samt Bonus-Packs (Doppelboden), plus 15 % Reserve (`gradeLoad`, `NPC.gradeReserve`). Vorher zählten die Bonus-Packs nicht mit und das Grading schaffte bei gleicher Stufe nur 77 bis 85 % der Karten.
- **Kein Bremsen durch die Bildrate:** Helfer arbeiten mit der übrigen Zeit im selben Bild weiter, und sehr kurze Arbeitsgänge werden zu Stapeln von mindestens 0,25 s zusammengefasst (`NPC.minCycle`). Vorher kostete jeder Übergang ein ganzes Bild: Voll ausgebaut öffneten die Helfer im 3. Stock nur 58 % und auf dem Dachboden nur 29 % der berechneten Menge (bei 60 Bildern pro Sekunde, bei 15 nur 22 % und 7 %). Jetzt sind es überall ab dem 1. Stock 97 bis 100 %.
- Roboter laden 90 statt 60 Packs je `npcCap`, Tische und Sammelstationen halten bei schnellen Öffnern mehr Vorrat, und die oberen Band-Typen tragen mehr.
- Nur Automatisierung (Helfer zuerst gekauft, sonst Auto-Kauf, neue Karten ins Album, die ersten 20 Minuten von Hand; `AUTO=1 node scripts/balance-sim.mjs help none 60`): 11:57 h, davon Dachboden 1:57 h (Ziel von Marius: etwa 2 h).
- Spieldauer mit Handarbeit in der Simulation: 4:02 h ohne Schichtende (Auto-Kauf 5:07 h), 3:02 h mit. Die alten Werte (5:12, 6:21 und 3:57 h) rechneten ohne die Bildraten-Bremse; mit ihr waren es rund 7:37, 9:16 und 5:36 h.

## Etagen (fünf Stück, siehe `src/floors.js`)

| Etage | Packs | Regale | Kartenwert | Neu freigeschaltet |
| --- | --- | --- | --- | --- |
| Erdgeschoss | 500.000 | 500 | ×1 | Fokus Handarbeit: Hände, Staubsauger, mechanische Hand, Grading, Schacht, Glück; dazu wenige Helfer (Obergrenzen) |
| 1. Stock | 5 Mio. | 744 | ×4 | höhere Helfer-Grenzen, Laufschuhe, Kartenfächer, Automatik-Hand, Industriesauger, Saugroboter (leert untere Etagen), Förderbänder und Sammelstation, Stapelriss, Auktionshaus, Götterpack, Glückssträhne, Autoklick-Handschuh |
| 2. Stock | 50 Mio. | 962 | ×15 | Schnellgriff, Fingerspitzengefühl, Reihen-Düse, Hydraulikpresse, Online-Börse, Schulung |
| 3. Stock | 500 Mio. | 1.204 | ×60 | Meisterhände, Turbinen-Sauger, Titan-Hand, Roboter Mk II |
| Dachboden | 5 Mrd. | 1.470 | ×250 | Götterhände, Schwarzes-Loch-Sauger, Helfer-KI |

Jede Etage ist eine größere Halle (mehr Regalspalten nach außen, mehr Reihen nach hinten); der vordere Bereich mit Schacht und Stationen ist überall gleich, deshalb nimmt man Stationen und Helfer mit. Die nächste Etage öffnet bei 98 % der höchsten (mit dem Generalschlüssel früher). Gewechselt wird über die Treppe hinten im Laden oder im Upgrade-Menü, Reiter „Stockwerke“ (das Spiel lädt dabei die neue Halle). Sind alle fünf Etagen leer, erscheint dort das kostenlose letzte Upgrade „Gras anfassen“: Abschluss-Achievement, Spiel gewonnen. Die Balance der oberen Etagen ist eine erste Schätzung.

## Reiter „Stockwerke“

Oben die Etagen-Upgrades, darunter die Übersicht aller Etagen mit „Hingehen“ (früher eigener Reiter „Etagen“).

| Upgrade | Stufen | Kosten ab | Frei ab | Wirkung |
| --- | --- | --- | --- | --- |
| Generalschlüssel | 8 | 4.800 $ (×3,5 je Stufe) | 1.000 Packs geöffnet | Treppe zur nächsten Etage öffnet 1 % früher je Stufe: 98 % → 90 %. Den Rest räumt später der Saugroboter. |
| Lastenaufzug | 3 | 32.000 $ (×12 je Stufe) | 20.000 Packs geöffnet | Die Obergrenzen (Helfer, Einrichtung) der nächsten Etage gelten schon ab 75 / 50 / 25 % der höchsten Etage, also vor der Treppe. Die Preise dieser Stufen bleiben wie gehabt. |
| Taschenlampe | 10 | 3,2 Mio. $ (×3 je Stufe) | 1. Stock erreicht | In komplett leeren Etagen findet man vergessene Kartenkisten: +10 % Kartenwert je Stufe und leerer Etage (z. B. Stufe 5 und zwei leere Etagen: ×2). |

## Obergrenzen je Etage (Helfer und Einrichtung)

Helfer, ihre Tempo-Upgrades und weitere Stationen gibt es schon im Erdgeschoss, aber nur wenige. Die Grenze hängt von der höchsten erreichten Etage ab (`caps` in `src/upgrades.js` und `src/state.js`). Stufen über der Erdgeschoss-Grenze kosten je Etage ×40 (`FLOOR_PRICE`). Ab dem 1. Stock schaffen alle Helfer mehr pro Arbeitsgang: ×1,4 / ×1,6 / ×1,8 / ×2 vom 1. Stock bis zum Dachboden (`HELPER_GEAR`). Roboter Mk II und Helfer-KI geben je Stufe ×1,05 Menge.

| Upgrade | EG | 1. Stock | 2. Stock | 3. Stock | Dachboden |
| --- | --- | --- | --- | --- | --- |
| Regal-Roboter | 2 | 4 | 6 | 8 | 10 |
| NPC-Öffner | 2 | 4 | 6 | 8 | 10 |
| NPC-Graderin | 1 | 3 | 5 | 6 | 8 |
| Förderband-Motor | 3 | 6 | 9 | 12 | 15 |
| Förderband-Ausbau | – | 1 | 2 | 3 | 4 |
| Roboter-Turbo, Öffner-Training, Grading-Routine | 5 | 10 | 15 | 20 | 25 |
| Kaffeemaschine | 5 | 10 | 15 | 22 | 30 |
| Weitere Öffnungstische | 1 | 2 | 3 | 4 | 5 |
| Weitere Sammelstationen | – | 1 | 2 | 3 | 3 |
| Weitere Grading-Stationen | 1 | 2 | 3 | 4 | 4 |

Helfer erscheinen ab 2.000 geöffneten Packs (Kaffeemaschine ab 5.000), damit der Anfang Handarbeit bleibt.

Neue Handarbeit je Etage: 1. Stock Laufschuhe (Lauftempo bis ×2) und Kartenfächer (Graden pro Klick bis ×11), 2. Stock Schnellgriff (Greifen/Tragen bis ×11) und Fingerspitzengefühl (Packs gleichzeitig bis ×11, mechanische Hand bis ×6), 3. Stock Meisterhände (alles von Hand bis ×14), Dachboden Götterhände (alles von Hand bis ×29), jeweils ohne Rucksack.

## Werkzeuge (Hotbar)

Staubsauger und mechanische Hand sind Werkzeuge, keine Dauer-Effekte. Unten in der Mitte sitzt eine Leiste mit drei Plätzen: 1 Hand, 2 Staubsauger, 3 mechanische Hand. Mausrad oder Tasten 1 bis 3 wechseln. Nur das gewählte Werkzeug wirkt:

- **Hand:** Klick am Regal greift Packs, Rechtsklick/R reißt so viele auf, wie Hände und Teppichmesser schaffen. Wie viele Packs in die Hand passen, bestimmt das Upgrade **Handgröße** (Kategorie Hände, 30 Stufen, ×2 alle 10 Stufen; früher „Einkaufskorb“, alte Stufen bleiben erhalten).
- **Staubsauger:** Gedrückt halten am Regal saugt ein, Reichweite über Saugrohr. Das Saugtempo hängt am Hand-Tempo: Packs pro Griff ÷ Klick-Intervall × Saugfaktor (×1,5, Saugkraft +10 % je Stufe, alle 20 Stufen ×2) × Industriesauger (×1,5 je Stufe). Jedes Hand-Upgrade macht den Sauger mit stärker. Gedrückthalten mit der bloßen Hand am Regal läuft mit 85 % des Klick-Tempos (GRAB_PACE). Der Sauger hat einen eigenen Beutel: Handgröße × XXL-Saugbeutel × Industriesauger (× Turbine, Schwarzes Loch). Mit dem Sauger kann man nicht aufreißen.
- **Mechanische Hand:** R/Rechtsklick reißt bis zu Greifkraft-Packs auf einmal auf; mit Automatik-Hand passiert das von selbst, aber nur, solange sie gewählt ist. Sie nimmt keine Packs auf (weder vom Regal noch von Tisch oder Sammelstation); typisch: mit dem Sauger einsammeln, dann auf die mechanische Hand wechseln.

## Booster-Sorten (Menü → Booster, `src/boosters.js`)

Auf jeder Etage wählt man, welche Packs man und alle Öffner aufreißen. Die Wahl wird pro Etage gespeichert (`st.booster`) und bleibt beim Schichtende.

**Farbe:** Gemischt oder ein Farb-Booster (Weiß/Licht, Blau/Flut, Schwarz/Schatten, Rot/Glut, Grün/Hain, Farblos). Ein Farb-Booster enthält nur Karten dieser Farbe (mehrfarbige Karten in jeder ihrer Farben). Kein Aufpreis, gleiche Öffnungsdauer: Damit füllt man gezielt das Album.

**Qualität:** Ein Pack bleibt ein Pack. Wertvollere Sorten bringen mehr pro Pack und etwas mehr pro Sekunde, leeren die Etage aber langsamer.

| Qualität | Öffnen dauert | Kartenwert | Mythic | Foil | Bonus-Treffer | Special Art | frei ab | Wert/Pack | Wert/Sekunde | Packs mit Highlight |
|---|---|---|---|---|---|---|---|---|---|---|
| Standard | ×1 | ×1 | – | – | ×1 | ×1 | Start | ×1 | ×1 | ~27 % |
| Premium | ×2,2 | ×2,2 | +6 % | +15 % | ×2,5 | ×1,5 | 500 Packs | ~×2,6 | ~×1,2 | ~39 % |
| Sammler-Edition | ×6 | ×5,1 | +15 % | +35 % | ×6 | ×3 | 5.000 Packs | ~×8 | ~×1,35 | ~57 % |

Ab dem 1. Stock sind alle Qualitäten frei. Die Öffnungsdauer gilt für die Hand, die mechanische Hand und die Öffner am Tisch. Gemessen mit 40.000 Packs ohne Upgrades. Cheat-Menü → Etagen → „Alle Booster-Sorten freischalten“.

## Meilensteine (`src/milestones.js`, Reiter „Meilensteine“)

Ein Meilenstein gibt keinen Bonus direkt. Er schaltet ein neues Upgrade frei, das dann ganz normal mit Geld gekauft wird. Erreichte Meilensteine stehen in `st.miles` und bleiben für immer, auch nach dem Schichtende (die Upgrade-Stufen werden dabei wie alle anderen zurückgesetzt). Gesperrte Meilenstein-Upgrades zeigen ihr Ziel und einen Fortschrittsbalken.

| Meilenstein | schaltet frei | Wirkung je Stufe | Stufen | Grundpreis |
|---|---|---|---|---|
| 1.000 Packs geöffnet | Common-Kenner | Commons +20 % Wert | 10 | 2.000 $ |
| Erste Mythic gezogen | Mythic-Jäger | Mythics +15 % Wert | 10 | 600 $ |
| Erste Special Art gezogen | Holo-Sammler | Special-Art-Chance +20 % | 10 | 3.000 $ |
| 10.000 Packs geöffnet | Uncommon-Kenner | Uncommons +20 % Wert | 10 | 20.000 $ |
| 50 Karten im Album | Sammlerstolz | Album-Bonus +20 % | 6 | 15.000 $ |
| 100 Mythics gezogen | Glücksdruck-Ventil | Glücksdruck greift 2 Packs früher (30 → 10) | 10 | 30.000 $ |
| 100.000 Packs geöffnet | Rare-Kenner | Rares +15 % Wert | 10 | 250.000 $ |
| 1 Million $ am Schacht verdient | Goldener Schacht | Schacht-Erlös +8 % | 15 | 100.000 $ |
| Eine Etage komplett leer | Ausverkauft-Schild | alle Karten +20 % Wert | 10 | 2 Mio. $ |
| 1 Million Packs geöffnet | Fließbandgriff | Aufreißen und mechanische Hand ×1,11 schneller | 15 | 5 Mio. $ |
| 100 Millionen Packs geöffnet | Ladenlegende | ×1,2 auf Kartenwert, Greifen, Handgröße, Öffnen, Graden | 10 | 5 Mrd. $ |

Die Grundpreise werden wie alle Upgrades noch mit `COST_SCALE` multipliziert. Mythic- und Special-Art-Zähler kommen aus dem Gesehen-Zähler `st.album`, gelten also auch für alte Spielstände. Dev-Cheats: „Alle Meilensteine erreichen“ und „Meilensteine zurücksetzen“.
