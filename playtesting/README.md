# Playtesting: TCG Madness als Einzelspieler-Testversion

`tcg-madness.html` ist TCG Madness allein, ohne den Commander Playtester. Eine einzige Datei, ohne Server:
Doppelklick darauf (Chrome, Edge oder Firefox) startet direkt das Spiel.

## Was drin ist

- TCG Madness aus `main` (Gesamtversion Runde 7: Leistung, Ton und Musik, Schichtende, Regale verschrotten), gebaut als `dist/index.html`.

## Hinweise

- Die Booster enthalten die Karten aus der Deckbibliothek des Playtesters. Ihre Bilder kommen von Scryfall und brauchen Internet.
  Ohne Internet nimmt das Spiel automatisch das eigene Set „Erwachen“ mit unseren Motiven (eigenes Album je Set, Umschalter im Album).
- Der Spielstand liegt im Browser (localStorage) der geöffneten Datei. Ein anderer Browser oder Pfad beginnt neu.
- Dev-Cheats: Einfg / S-Abf (F8 als Ersatz). Spielstand zurücksetzen: Entf zweimal.
- Die F12-Fassung im Playtester liegt weiter in `main` (`dist/tcg-madness-embed.js`, siehe `docs/playtester.md`).

## Neu bauen

```bash
npm run build                      # im Spiel-Repo, Branch main
cp dist/index.html playtesting/tcg-madness.html
```
