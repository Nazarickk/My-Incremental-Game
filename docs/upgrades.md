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

## Übersicht

| Kategorie | Stufen-Upgrades | Gamechanger |
|---|---|---|
| Einsammeln | Lange Arme, Einkaufskorb, Saugkraft, XXL-Saugbeutel | Booster-Staubsauger (gedrückt halten saugt Packs ein, 6 m Reichweite), Reihen-Düse (×10) |
| Hände | Noch eine Hand (bis 8 Hände, alles in der Hand ×Hände), Klick-Ausdauer | Beidhändig, Autoklick-Handschuh (kein Klicken mehr nötig) |
| Öffnen | Flinke Finger, Teppichmesser, Weitere Greifarme, Stapelriss, Doppelboden (Bonus-Packs) | Mechanischer Öffner-Arm (öffnet Packs in der Hand von selbst) |
| Graden | Lupe, Lichtbox, Kalibrierte Waage (Mindestnote), Gem-Mint-Jäger (Note 10 bis ×5), Strenge Skala | Grading-Tisch, Rohrpost (gegradete Karten direkt in den Schacht) |
| Schacht | Breiterer Schacht, Großeinwurf (Bonus für viele Karten auf einmal), Sammlerbörse | Auktionshaus (Mythic und Special Art ×4) |
| Glück | Glückssocken, Sechster Sinn, Vierblättriges Kleeblatt (zweite Rare), Götterpack (alles Rare+) | Glückssträhne (nach einem Mythic 10 Packs doppeltes Glück) |
| Helfer | Roboter, NPC-Öffner, NPC-Graderin, Schacht-Helfer, Kaffeemaschine, Schulung | Nachtschicht (12 statt 2 Stunden offline) |

Kartenstapel (Tasche, Ablage, Grading) speichern nur Anzahl und Gesamtwert, damit auch sehr große Etagen mit Millionen Karten flüssig laufen.

## Kartenpreise, Inventar und Album

- Jede Karte hat einen festen Listenpreis je Seltenheit: Common um 0,10 $, Uncommon um 0,50 $, Rare um 5 $, Mythic 15 bis 30 $ (je nach Begehrtheit), Special Art 40 bis 135 $. Foil ×3, Sammlerbörse und Auktionshaus obendrauf.
- Ein Pack bringt so im Schnitt ~10,40 $ statt früher ~6,30 $. Alle Upgrade- und Einrichtungskosten sind deshalb ×1,6 (`COST_SCALE` in `src/upgrades.js`), das Tempo bleibt gleich.
- Selbst geöffnete Karten landen im **Inventar** [I], nach Preis sortiert. Ins **Album** [K] kommen sie nur, wenn du sie einzeln einlegst.
- Jede eingelegte Karte gibt dauerhaft Bonus auf den Schacht-Erlös: Common +0,2 %, Uncommon +0,5 %, Rare +1 %, Mythic +3 %, Special Art +2 %, Foil doppelt. Komplettes Album ≈ +135 %.
- Schacht und Grading-Tisch halten auf Wunsch je eine Kopie jeder Karte zurück, die im Album noch fehlt. NPC-Öffner legen dir fehlende Karten ebenfalls beiseite.

## Balance

Abgestimmt auf ein Erdgeschoss mit etwa 500.000 Packs. Eine Simulation (kauft immer das billigste Upgrade, idealisiertes Laufen) braucht rund 45 Minuten bis 98 %, im echten Spiel dürfte es eher 1 bis 1,5 Stunden dauern. Grobe Stationen: Beidhändig und Grading-Tisch nach wenigen Minuten, Staubsauger nach etwa 8, Öffner-Arm nach etwa 20, Rohrpost und Auktionshaus nach etwa 40 Minuten. Alles auf Maximum kostet rund 8,7 Mrd. $, das reicht bis in die oberen Etagen. Simulation: Stufen, Kosten und Formeln stehen alle in `src/upgrades.js`.
