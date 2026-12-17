# TCG Madness im Commander Playtester (F12)

TCG Madness läuft als Nebenprogramm im Commander Playtester (mi3kk1/MTG-playtester, Branch `Eicler_Multiplayer`).
F12 öffnet das Spiel als schwebendes Fenster über dem Playtester, F12 (oder ✕) schließt es wieder; der Spielstand wird dabei gespeichert.
Beim ersten Öffnen erscheint das Fenster sofort mit „TCG Madness lädt …“, das Spiel baut sich ein Bild später auf.
Schließen hält das Spiel nur an und blendet es aus (es zeichnet dann nichts mehr, die Helfer arbeiten rechnerisch weiter
wie in einem verborgenen Tab). Erneutes Öffnen ist dadurch sofort da. Nach 10 Minuten geschlossen wird das Spiel ganz
abgebaut (WebGL, Ereignisse, Timer), damit der Playtester den Speicher zurückbekommt; das nächste Öffnen lädt dann neu.
Das Fenster lässt sich an der Titelleiste verschieben, unten rechts in der Größe ändern und mit ▢ oder Doppelklick auf die Leiste maximieren.
Position und Größe werden gemerkt. Der Playtester bleibt dahinter sichtbar: Ein Klick in den Playtester gibt ihm die Tasten zurück, ein Klick ins Spielfenster holt sie wieder ins Spiel.

## Was gebaut wird

`npm run build` erzeugt zusätzlich `dist/tcg-madness-embed.js`: ein einziges Skript mit dem ganzen Spiel.
Es setzt nur einen globalen Namen, `TCGMadness`.

- Quelle: `src/embed/loader.js` (Lader, F12, Shadow DOM, Aufräumen) und `src/embed/shim.js`.
- Der Spielcode ist derselbe wie in `dist/index.html`. esbuild ersetzt nur die Browser-Globals (`window`, `document`,
  `localStorage`, `location`, Timer, `requestAnimationFrame`, `AudioContext`) durch Fassaden des Laders.
- Etagenwechsel: Statt die Seite neu zu laden, wird nur das Spiel neu gestartet. Eine laufende Partie im Playtester bleibt.

## Sicherheit: keine Änderung am Server nötig

Die Einbindung hält die Sicherheitsarchitektur des Playtesters unverändert ein:

| Regel des Playtesters | Wie TCG Madness sie einhält |
|---|---|
| CSP `script-src 'self' 'unsafe-inline'`, kein `unsafe-eval` | Spiel startet als inline `<script>`; kein `eval`, kein `new Function`, keine Worker |
| `connect-src` nur eigene Seite, Scryfall, GitHub | Das Spiel macht keine `fetch`/WebSocket-Zugriffe; Bilder laden nur als `<img>` |
| `img-src 'self' data: blob: https:` | Grafiken entstehen im Browser (Canvas, data:). Kartenbilder sind `<img>`-Links auf `cards.scryfall.io`, genau wie im Playtester selbst |
| `frame-ancestors 'none'`, `X-Frame-Options: DENY` | Kein iframe, das Spiel läuft im Shadow DOM derselben Seite |
| Server: nur GET/HEAD, feste Dateiliste, keine Schreibzugriffe | Keine neue Route, kein Upload, keine Server-Speicherung |
| Ein Script-Scope für engine.js und ui.js | Spielcode in eigener IIFE, nur `TCGMadness` ist global |
| Tastenkürzel (U, A, M, F, L, G, X, B, ?, Leertaste …) | Maus und Mausrad im Spielfenster gehen nur ans Spiel; Tasten nur, solange das Spielfenster aktiv ist |

Spielstände liegen im `localStorage` des Browsers unter dem Präfix des Playtesters: `ctt.tcgm.*`.
Der Server sieht sie nie.

## Einbau im Playtester (nur zur Info, nicht in diesem Repo)

1. `dist/tcg-madness-embed.js` als `src/tcg-madness.js` in den Playtester kopieren.
2. In `tools/build.mjs` das Skript an die Seite hängen, z. B.:
   ```js
   const page = H + ui + data + js + '<script>' + text('tcg-madness.js') + '</script>';
   ```
3. Backup-Datei („Back up everything“, `src/ui-plus.js`):
   ```js
   // in backup():
   const b = { …, tcgm: globalThis.TCGMadness?.exportSave() };
   // in restore(b):
   if (b.tcgm) globalThis.TCGMadness?.importSave(b.tcgm);
   ```
   `importSave` nimmt nur Text-Werte mit einfachen Schlüsseln (höchstens 16, zusammen unter 4 MB) und schreibt nur unter `ctt.tcgm.`.

Hinweis: F12 öffnet sonst die Entwicklerwerkzeuge. Auf der Playtester-Seite fängt das Spiel F12 ab, die Werkzeuge sind über Strg+Umschalt+I weiter erreichbar.

## Test

```bash
npm run build
node scripts/test-embed.mjs ../mtg-playtester/docs/index.html
```

Der Test lädt die echte Playtester-Seite mit deren CSP und Headern, öffnet das Spiel mit F12, prüft Tasten-Isolation,
Etagenwechsel ohne Neuladen, Speichern unter `ctt.tcgm.*`, Schließen/Wiederöffnen und dass keine CSP-Verstöße auftreten.
