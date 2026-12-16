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
| Graden | Lupe, Lichtbox, Kalibrierte Waage (Mindestnote), Gem-Mint-Jäger (Note 10 bis ×5), Strenge Skala | Grading-Tisch |
| Schacht | Breiterer Schacht, Großeinwurf (Bonus für viele Karten auf einmal), Sammlerbörse | Auktionshaus (Mythic und Special Art ×4) |
| Glück | Glückssocken, Sechster Sinn, Vierblättriges Kleeblatt (zweite Rare), Götterpack (alles Rare+) | Glückssträhne (nach einem Mythic 10 Packs doppeltes Glück) |
| Helfer | Roboter, NPC-Öffner, NPC-Graderin, Roboter-Turbo, Öffner-Training, Grading-Routine, Förderband-Ausbau (5 Stufen: Gummi-, Rollen-, Express-, Turbo-, Hyper-Band), Förderband-Motor, Kaffeemaschine, Schulung | Nachtschicht (12 statt 2 Stunden offline) |

Kartenstapel (Tasche, Ablage, Grading) speichern nur Anzahl und Gesamtwert, damit auch sehr große Etagen mit Millionen Karten flüssig laufen.

## Balance

Abgestimmt auf ein Erdgeschoss mit etwa 500.000 Packs. Eine Simulation (kauft immer das billigste Upgrade, idealisiertes Laufen) braucht rund 45 Minuten bis 98 %, im echten Spiel dürfte es eher 1 bis 1,5 Stunden dauern. Grobe Stationen: Beidhändig und Grading-Tisch nach wenigen Minuten, Staubsauger nach etwa 8, Öffner-Arm nach etwa 20, Auktionshaus nach etwa 40 Minuten. Alles auf Maximum kostet rund 8,7 Mrd. $, das reicht bis in die oberen Etagen. Simulation: Stufen, Kosten und Formeln stehen alle in `src/upgrades.js`.
