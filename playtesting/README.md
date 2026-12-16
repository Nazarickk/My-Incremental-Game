# Playtesting: Commander Playtester + TCG Madness in einer Datei

`commander-playtester-tcg-madness.html` ist eine spielbare Einzelspieler-Fassung zum lokalen Öffnen, ohne Server:
Doppelklick auf die Datei (Chrome, Edge oder Firefox). F12 öffnet TCG Madness als Fenster über dem Playtester, F12 oder ✕ schließt es.

## Was drin ist

- Commander Playtester, Branch `Eicler_Multiplayer` (Stand `9ab7f73`, unverändert gebaut als `docs/index.html`), Einzelspieler gegen den Computer.
- TCG Madness aus `main` (Stand `139f967`), `dist/tcg-madness-embed.js`, ans Ende der Seite gehängt.
- Zwei Zeilen im Playtester-Code der Datei: „Back up everything“ sichert den TCG-Madness-Spielstand mit, „Restore backup“ stellt ihn wieder her.

## Einschränkungen

- Kartenbilder (Playtester und Booster der Deckbibliothek) kommen von Scryfall und brauchen Internet.
  Ohne Internet nimmt TCG Madness automatisch das eigene Set „Erwachen“ mit unseren Motiven (eigenes Album je Set, Umschalter im Album).
- Kein Online-Mehrspieler: Lobby, Deck-Links (Archidekt/Moxfield) und Server-Funktionen brauchen den Playtester-Server.
- Spielstände liegen im Browser (localStorage) der geöffneten Datei. Ein anderer Browser oder Pfad beginnt neu; „Back up everything“ nimmt alles mit.

## Lizenz

Der Commander Playtester steht unter GPL-3.0 (Kartendaten aus Forge), siehe `LICENSE-commander-playtester.txt`.
Quelltext: https://github.com/mi3kk1/MTG-playtester (Branch `Eicler_Multiplayer`). Diese Datei ist eine Weitergabe davon und steht damit ebenfalls unter GPL-3.0.
Kartenbilder werden nur verlinkt, nicht mitgeliefert.

## Neu bauen

```bash
npm run build   # im Spiel-Repo, Branch main
# Playtester: bash build.sh im Playtester-Checkout (Eicler_Multiplayer), dann docs/index.html nehmen,
# die zwei Backup-Zeilen einsetzen (siehe docs/playtester.md) und dist/tcg-madness-embed.js als <script> vor </body> hängen.
```
