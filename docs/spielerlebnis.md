# Fassung „Spielerlebnis“ (Branch claude/project-thread-cnvuwg)

Ziel: mehr Abwechslung, Entscheidungen und kleine Höhepunkte in der Grundschleife. Eigener Speicherplatz (`tcgm-madness-v1`), der Spielstand des Hauptspiels bleibt unberührt.

| Baustein | Kurz | Dateien |
|---|---|---|
| Joker | 22 Karten, 1 aus 3 wählen, Stufe 1–5, 3 Plätze (+1 im 1. und 3. Stock, +2 über „Weites Hemd“). Gelten bis zum Schichtende. | `jokers.js` |
| MADNESS (V) | Lädt durch Aufreißen, Treffer und volle Rucksäcke. 15 s lang 2,5-faches Tempo, Helfer ×2, Karten ×1,5. | `play.js` |
| Chef-Aufträge | Immer drei, passend zum eigenen Tempo. Alle 8 ein Joker-Draft. Die ersten vier sind die Einführung. | `play.js` |
| Ereignisse | Goldenes Regal, Kartenregen, Glücksstunde, Artis Geschenk (alle ~2 Minuten). | `events.js` |
| Riesen-Booster | Bei 30 % und 70 % jeder Etage. Leuchtender Ring zählt dreifach, Beute: seltener Draft. | `events.js` |
| Etagen-Regeln | 1. Stock Foil-Fieber, 2. Hochspannung, 3. Goldrausch, Dachboden Geisterstunde. | `play.js` |

Joker-Drafts gibt es außerdem bei 15, 50 und 85 % jeder Etage. Anzeige und Joker-Menü (C): `playui.js`.

## Balance
Ohne Ausgleich halbierte das Neue die Spieldauer (4:02 h auf 2:06 bis 2:35 h). Darum kosten Upgrades doppelt so viel (`COST_SCALE` 5), und die oberen Etagen haben mehr Packs (20 Mio., 250 Mio., 1,3 Mrd., 11 Mrd.).
`node scripts/balance-sim.mjs`: 3:55 bis 4:47 h je nach Jokern, Auto-Kauf 4:32 h, mit Schichtende 2:35 h. `SEED=…` würfelt andere Joker, `FUN=0` rechnet ohne die neuen Systeme.
