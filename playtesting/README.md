# Playtesting: TCG Madness als Einzelspieler-Testversion

`tcg-madness.html` ist TCG Madness allein, ohne den Commander Playtester. Eine einzige Datei, ohne Server:
Doppelklick darauf (Chrome, Edge oder Firefox) startet direkt das Spiel.

## Was drin ist

- TCG Madness aus `main` (Gesamtversion Runde 9 plus Fehlerbehebungen aus dem Prüflisten-Test, PR 40: Schild „Packs übrig“ passt, Hand zeigt die gegriffenen Booster mit ihrer Sorte, Rucksack mit 200 Karten und drei Upgrades; dazu alles aus Runde 8: Auto-Kauf, Booster-Sorten, Meilensteine, Reiter Stockwerke, Offline-Ertrag bis 24 h, Erfolge mit J und Geldbelohnung, Set-Bonus), gebaut als `dist/index.html`.

## Hinweise

- Die Booster enthalten die Karten aus der Deckbibliothek des Playtesters. Ihre Bilder kommen von Scryfall und brauchen Internet.
  Ohne Internet nimmt das Spiel automatisch das eigene Set „Erwachen“ mit unseren Motiven (eigenes Album je Set, Umschalter im Album).
- Der Spielstand liegt im Browser (localStorage) der geöffneten Datei. Ein anderer Browser oder Pfad beginnt neu.
- Dev-Cheats: Einfg / S-Abf (F8 als Ersatz). Spielstand zurücksetzen: Entf zweimal.
- Die F12-Fassung im Playtester ist im Branch `playtester-f12` eingefroren und wird vorerst nicht weiter aktualisiert. Weiterentwickelt wird diese Einzelspieler-Fassung.

## Neu bauen

```bash
npm run build                      # im Spiel-Repo, Branch main
cp dist/index.html playtesting/tcg-madness.html
```
