// Handy-/Tablet-Steuerung (Touch). Schaltet sich auf Geräten mit grobem Zeiger (Finger) von selbst ein.
// Erzwingen: ?touch=1 in der Adresse, abschalten: ?touch=0.
//
//   unten links   Joystick: laufen (ganz nach außen = rennen)
//   rechts        wischen: umsehen · kurz tippen: benutzen (wie Linksklick), ins Leere: hopsen
//   unten rechts  ✋ Benutzen (gedrückt halten wiederholt) · 💥 Aufreißen (Rechtsklick / R) · 🛤 Förderband (F)
//   oben rechts   Upgrades, Inventar, Album, Bauen, ☰ (Erfolge, Schichtende, Hilfe, Ton, Grafik, Vollbild, PC-Steuerung, Hauptmenü, Cheats)
//   Bau-Modus     Drehen, Abbauen (lang halten: ganze Reihe leerer Regale), Abbrechen, Lager-Stationen 1–3, Fertig
//
// Alle Größen hängen an --u (kleinere Bildschirmseite), Ränder beachten Notch und Gestenleiste (safe-area).
// Menüs und Tasten laufen über dieselben Tastatur-Handler wie am PC (synthetische keydown/keyup),
// damit es nur einen Weg für jede Aktion gibt.

import { setTouchScale } from './uiscale.js';

// Ein Spiel für PC und Handy: Steuerung „Automatisch“ (Standard) erkennt das Gerät beim Start.
// Laptops mit Touchscreen behalten Maus und Tastatur, weil ihr Hauptzeiger die Maus ist.
// Im Startbildschirm lässt sich die Wahl von Hand festlegen (gespeichert); sie wirkt sofort, ohne Neuladen.
const q = typeof location !== 'undefined' ? location.search : '';
const mm = (m) => typeof matchMedia === 'function' && matchMedia(m).matches;
const nav = typeof navigator !== 'undefined' ? navigator : {};
const ua = nav.userAgent || '';
const tp = nav.maxTouchPoints || 0;
/** Kennt das Gerät als Handy/Tablet: true = Touch. */
function detectTouch() {
  // Grober Hauptzeiger (Finger) oder kein Hover mit Touchscreen: Handy/Tablet
  if (mm('(pointer: coarse)') || (mm('(hover: none)') && tp > 0)) return true;
  if (tp <= 0) return false;
  // Tablets mit Stift (z. B. Samsung Galaxy Tab Lite mit S Pen) melden oft einen feinen Zeiger mit Hover,
  // obwohl man mit dem Finger spielt. Darum zusätzlich nach dem Gerät fragen.
  const uad = nav.userAgentData;
  if ((uad && (uad.mobile || uad.platform === 'Android')) || /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|SamsungBrowser/i.test(ua)) return true;
  // „Desktop-Ansicht“: Chrome auf großen Android-Tablets, Samsung Internet und iPad-Safari geben sich als
  // Linux- bzw. Mac-Rechner aus. Mit Touchscreen ist das praktisch immer ein Tablet (Windows-/Chromebook-Laptops nicht).
  if (tp > 1 && (/Macintosh/.test(ua) || (/Linux/.test(ua) && !/CrOS/.test(ua)))) return true;
  return false;
}
/** Was die Erkennung meint: true = Handy/Tablet. Kann sich beim ersten Fingertipp im Startbildschirm noch ändern. */
export let DEVICE_TOUCH = detectTouch();
const CONTROL_KEY = 'tcg-steuerung';
export const CONTROLS = ['auto', 'pc', 'touch'];
let saved = 'auto';
try { const v = localStorage.getItem(CONTROL_KEY); if (CONTROLS.includes(v)) saved = v; } catch (e) { /* egal */ }
/** Gewählte Steuerung: 'auto' | 'pc' | 'touch' (?touch=1 / ?touch=0 in der Adresse gehen vor). */
export let CONTROL = /[?&]touch=1\b/.test(q) ? 'touch' : /[?&]touch=0\b/.test(q) ? 'pc' : saved;
const resolve = () => CONTROL === 'touch' || (CONTROL === 'auto' && DEVICE_TOUCH);
/** Touch-Steuerung aktiv? Ändert sich live mit setControl(). */
export let TOUCH = resolve();
/** Kurzer Text, was erkannt wurde (für den Startbildschirm). */
export function controlNote() {
  const dev = DEVICE_TOUCH ? 'Handy/Tablet erkannt' : 'PC erkannt';
  if (CONTROL === 'auto') return `${dev}, also ${TOUCH ? 'Touch' : 'Maus + Tastatur'}.`;
  return `Von Hand gewählt (${dev}).`;
}
let onChange = null;
/** Steuerung festlegen und speichern ('auto' | 'pc' | 'touch'). Wirkt sofort, ohne Neuladen. */
export function setControl(mode, store = true) {
  if (!CONTROLS.includes(mode)) return;
  CONTROL = mode;
  if (store) try { localStorage.setItem(CONTROL_KEY, mode); } catch (e) { /* egal */ }
  applyControl();
}
function applyControl() {
  const was = TOUCH;
  TOUCH = resolve();
  if (TOUCH && !built && api0) build(api0);
  if (built) built.apply(TOUCH);
  if (onChange) onChange(TOUCH, was);
}
/** Steuerung „Automatisch“ hat einen PC erkannt, aber der Bildschirm wird mit dem Finger oder Stift bedient:
 *  dann ist es ein Tablet. Nur vor Spielbeginn (Touchscreen-Laptops mitten im Spiel nicht umschalten). */
export function noticeTouch() {
  if (DEVICE_TOUCH) return false;
  DEVICE_TOUCH = true;
  applyControl();
  return true;
}

/** Analoger Joystick: f = vorwärts (-1…1), s = seitwärts (-1…1), run = ganz ausgelenkt. */
export const stick = { f: 0, s: 0, run: false };

const CSS = `
body.touch { -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent;
  --u: clamp(38px, 10.5vmin, 76px); --gap: calc(var(--u) * .16);
  --sl: max(env(safe-area-inset-left, 0px), 8px); --sr: max(env(safe-area-inset-right, 0px), 8px);
  --st: max(env(safe-area-inset-top, 0px), 8px); --sb: max(env(safe-area-inset-bottom, 0px), 8px); }
/* Aufgeklappte Klapphandys: fast quadratisch, Knöpfe nicht größer als auf dem Handy nötig */
@media (min-width: 560px) and (min-height: 520px) and (max-width: 999px) and (max-height: 999px) { body.touch { --u: 58px; } body.touch #tc-build .tb { width: 54px; } }
body.touch #help-hint { display: none !important; }
/* Werkzeugleiste und Hilfe liegen über der Wisch-Fläche, sonst kommen Tipps dort nicht an; Menüs liegen über allem */
body.touch #hud { z-index: 2; }
body.touch .overlay { z-index: 3; }
#tc { position: fixed; inset: 0; pointer-events: none; font-family: inherit; color: var(--ink); }
#tc.off { display: none; }
#tc-look { position: absolute; inset: 0; pointer-events: auto; touch-action: none; }
#tc .tb { pointer-events: auto; touch-action: none; display: flex; flex-direction: column; align-items: center; justify-content: center;
  width: var(--u); height: var(--u); border: 3px solid var(--ink); border-radius: calc(var(--u) * .28); background: rgba(255,247,230,.88);
  box-shadow: 0 3px 0 var(--ink); font-size: calc(var(--u) * .42); line-height: 1; font-weight: 900; padding: 0; color: var(--ink); font-family: inherit; }
#tc .tb small { font-size: calc(var(--u) * .17); margin-top: calc(var(--u) * .05); white-space: nowrap; }
#tc .tb.down { transform: translateY(2px) scale(.94); box-shadow: 0 1px 0 var(--ink); background: var(--pop); }
#tc .tb.on { background: var(--mint); }
#tc-bar { position: absolute; top: var(--st); right: var(--sr); display: flex; gap: var(--gap); }
#tc-bar .tb { width: calc(var(--u) * .9); height: calc(var(--u) * .9); }
#tc-more { position: absolute; top: calc(var(--st) + var(--u) * .9 + var(--gap)); right: var(--sr); display: none; grid-template-columns: repeat(3, auto); gap: var(--gap);
  padding: var(--gap); background: #fff7e6; border: 3px solid var(--ink); border-radius: calc(var(--u) * .3); box-shadow: 0 4px 0 var(--ink); pointer-events: auto; }
#tc-more.show { display: grid; }
#tc-more { z-index: 4; } /* über Geld und Etagen-Anzeige (#hud, z-index 2) */
#tc-more .tb { width: calc(var(--u) * 1.5); height: calc(var(--u) * 1.05); }
#tc-act { position: absolute; right: var(--sr); bottom: var(--sb); width: calc(var(--u) * 3.1); height: calc(var(--u) * 3.1); }
#tc-act .tb { position: absolute; }
#tc-use { right: 0; bottom: 0; width: calc(var(--u) * 1.75) !important; height: calc(var(--u) * 1.75) !important; border-radius: 50% !important; background: rgba(255,224,102,.92) !important; font-size: calc(var(--u) * .7) !important; }
#tc-use.down { background: #ffd23f !important; }
#tc-rip { right: calc(var(--u) * 1.95); bottom: calc(var(--u) * .15); border-radius: 50% !important; background: rgba(255,93,143,.88) !important; }
#tc-belt { right: calc(var(--u) * .4); bottom: calc(var(--u) * 1.95); border-radius: 50% !important; }
#tc-build { position: absolute; right: calc(var(--sr) + var(--u) * 3.3); bottom: var(--sb); display: none; flex-wrap: nowrap; gap: var(--gap);
  overflow-x: auto; overscroll-behavior: contain; scrollbar-width: none; padding-top: 4px;
  max-width: calc(100vw - var(--sl) - var(--sr) - var(--u) * 6.5); }
#tc-build .tb { flex: 0 0 auto; }
body.building #tc-build { display: flex; }
/* Hochkant: neben Joystick und Daumen-Knöpfen ist kein Platz, also darüber (die Werkzeugleiste ist beim Bauen aus) */
@media (orientation: portrait) { #tc-build { left: var(--sl); right: var(--sr); bottom: var(--hb); max-width: none; } #tc-build .tb:first-child { margin-left: auto; } #tc-build .tb:last-child { margin-right: auto; } }
body.building #tc-rip { display: none; }
#tc-build .tb { width: calc(var(--u) * 1.1); height: calc(var(--u) * 1.05); background: rgba(217,255,244,.92); }
#tc-stick { position: absolute; left: calc(var(--sl) + var(--u) * 1.5); top: calc(100% - var(--sb) - var(--u) * 1.5); width: calc(var(--u) * 2.4); height: calc(var(--u) * 2.4); margin: calc(-1.2 * var(--u)) 0 0 calc(-1.2 * var(--u));
  border-radius: 50%; background: rgba(255,255,255,.22); border: 3px solid rgba(43,33,64,.55); box-shadow: inset 0 0 0 calc(var(--u) * .05) rgba(255,255,255,.35); }
#tc-stick i { position: absolute; left: 50%; top: 50%; width: calc(var(--u) * 1.05); height: calc(var(--u) * 1.05); margin: calc(var(--u) * -.525) 0 0 calc(var(--u) * -.525);
  border-radius: 50%; background: rgba(255,247,230,.9); border: 3px solid var(--ink); box-shadow: 0 3px 0 var(--ink); }
#tc-stick.run i { background: var(--pop); }
#tc-stick.idle { opacity: .55; }

/* HUD (zoomt in main mit --ui, siehe src/uiscale.js): Abstände hier in gezoomten Pixeln, also / var(--ui).
   Geld oben links, Etagen-Leiste darunter (oben rechts sitzen die Touch-Knöpfe). */
body.touch #money { left: calc(var(--sl) / var(--ui, 1)); top: calc(var(--st) / var(--ui, 1)); }
body.touch #top { left: calc(var(--sl) / var(--ui, 1)); right: auto; top: 66px; transform: none; flex-wrap: wrap; gap: 4px 10px; max-width: calc(var(--uw, 100vw) * .5); white-space: normal; }
body.touch #progress { width: 120px; }
body.touch #help { top: auto; bottom: calc(var(--hb) / var(--ui, 1) + 10px); left: 50%; transform: translateX(-50%); max-width: calc(var(--uw, 100vw) - 20px); z-index: 2; pointer-events: auto; }
body.touch #hotbar { bottom: calc(var(--hb) / var(--ui, 1)); pointer-events: auto; }
body.touch #hotbar .slot b { display: none; }
body.touch #hands { bottom: calc(var(--hb) / var(--ui, 1) + 80px); white-space: normal; text-align: center; max-width: calc(var(--uw, 100vw) * .72); }
body.touch #prompt { white-space: normal; text-align: center; max-width: calc(var(--uw, 100vw) * .7); }
@media (orientation: portrait) { body.touch.building #prompt { top: auto; bottom: calc(50% + 24px); } } /* Platz für die Bau-Knöpfe */
body.touch #build { display: none !important; } /* Bau-Knöpfe ersetzen die Tasten-Liste */
body.touch.building #hotbar, body.touch.building #hands { display: none; }
/* Niedrige Bildschirme (Handy quer): Hände-Anzeige kleiner, damit sie den Hinweis in der Mitte nicht verdeckt */
@media (max-height: 430px) { body.touch #hands { font-size: 14px; padding: 4px 12px; bottom: calc(var(--hb) / var(--ui, 1) + 72px); max-width: calc(var(--uw, 100vw) * .5); } }
/* Höhe der Werkzeugleiste: quer ganz unten zwischen Joystick und Knöpfen, hochkant über den Knöpfen */
body.touch { --hb: var(--sb); }
@media (orientation: portrait) { body.touch { --hb: calc(var(--sb) + var(--u) * 3.3); } }
/* Menü-Knöpfe groß genug für Finger (mind. ~40 px auf dem Bildschirm, auch wenn --ui die Menüs verkleinert) */
body.touch .overlay button { min-height: calc(40px / var(--ui, 1)); }
body.touch .overlay button:not(.tb) { min-width: calc(40px / var(--ui, 1)); }
/* Kartenfächer, Combo und Glücksdruck nicht unter die Daumen-Knöpfe legen */
body.touch #hype .fan { bottom: calc((var(--hb) + 70px) / var(--ui, 1)); }
body.touch.ui-narrow #hype .fan { bottom: calc((var(--hb) + 70px) / (var(--ui, 1) * .6)); }
body.touch #hype .pity { right: calc(var(--sr) / var(--ui, 1)); bottom: calc((var(--sb) + var(--u) * 3.3 + 24px) / var(--ui, 1)); width: calc(var(--u) * 3.1 / var(--ui, 1)); }
body.touch #hype .combo { right: calc(var(--sr) / var(--ui, 1)); bottom: calc((var(--sb) + var(--u) * 3.3 + 40px) / var(--ui, 1)); }
@media (orientation: portrait) { body.touch #hype .pity, body.touch #hype .combo { right: auto; left: calc(var(--sl) / var(--ui, 1)); bottom: calc((var(--hb) + 80px) / var(--ui, 1)); } body.touch #hype .combo { bottom: calc((var(--hb) + 96px) / var(--ui, 1)); transform-origin: 0 50%; } }
/* Menüs mit dem Finger scrollen */
body.touch .overlay { touch-action: pan-y; }
body.touch .overlay * { touch-action: pan-x pan-y; }
@keyframes tcfade { to { opacity: 0; visibility: hidden; } }
@media (orientation: portrait) and (max-width: 600px) { #tc-rot { display: block !important; } }
#tc-rot { display: none; animation: tcfade 1s 7s forwards; position: absolute; left: 50%; top: calc(var(--st) + var(--u) * 1.1 + 40px); transform: translateX(-50%); padding: 4px 10px; font-size: clamp(10px, 3vmin, 13px); font-weight: 800;
  background: rgba(255,247,230,.85); border: 2px solid var(--ink); border-radius: 10px; white-space: nowrap; opacity: .85; }
`;

const HELP = 'Joystick unten links: laufen (ganz außen = rennen) · Rechts wischen: umsehen · Kurz tippen oder ✋: benutzen (halten wiederholt) · Tippen ins Leere: hopsen<br>'
  + '💥 Packs in der Hand aufreißen (halten: weiter) · 🛤 Förderband legen · Werkzeugleiste unten antippen<br>'
  + '⬆️ Upgrades · 🎒 Inventar · 📖 Album · 🔨 Bau-Modus · ☰ Erfolge, Schichtende, Ton, Grafik, Vollbild, PC-Steuerung, Hauptmenü'/*#cheats*/ + ', Cheats'/*#/cheats*/;

// Prompt- und Toast-Texte: Tasten-Hinweise in Knopf-Hinweise übersetzen
const WORDS = [
  [/Rucksack \[I\]/g, 'Rucksack'], [/ · Erfolge: J\b/g, ''], [/Dauerhafte Upgrades: P\b/g, 'Dauerhafte Upgrades: ☰'],
  [/Umschalt \+ Entf:/g, '🗑 lang halten:'], [/\bR drehen/g, '↻ drehen'], [/\(G: selbst wählen\)/g, '(☰ → Grafik)'],
  [/R \/ Rechtsklick/g, '💥'], [/Rechtsklick \/ R/g, '💥'], [/Rechtsklick abbrechen/g, '✖ abbrechen'], [/Rechtsklick/g, '💥'],
  [/\bKlick:/g, 'Tippen:'], [/\bKlick\b/g, 'Tippen'],
  [/Mausrad oder Taste \d/g, 'Werkzeugleiste'], [/Mausrad(?: \/ 1[–-]3)?/g, 'Werkzeugleiste'],
  [/\bF: Förderband/g, '🛤 Förderband'], [/drück F\b/g, 'tipp 🛤'],
  [/Entf \/ X:/g, '🗑'], [/\bQ abbrechen/g, '✖ abbrechen'],
  [/mit Taste \d im Bau-Modus/g, 'im Bau-Modus über das Lager'],
  [/\s?\[I\]/g, ' 🎒'], [/\s?\[K\]/g, ' 📖'], [/\s?\[B\]/g, ' 🔨'], [/\s?\[U\]/g, ' ⬆️'], [/\s?\[J\]/g, ' 🏅'], [/\s?\[P\]/g, ' 🌙'], [/\s?\[F\]/g, ' 🛤'],
  [/\(Taste G[^)]*\)/g, ''], [/ \(M\)/g, ''],
];
export function touchText(s) {
  if (!TOUCH || !s) return s;
  for (const [re, to] of WORDS) s = s.replace(re, to);
  return s;
}

/**
 * Baut die Touch-Oberfläche auf.
 * api: { started(): bool, active(): bool (im Spiel, kein Menü), building(): bool, player, useDown(), useUp(), tap(), key(code, down) }
 */
let api0 = null, built = null;
export function initTouch(api, change) {
  api0 = api;
  onChange = change || null;
  if (TOUCH) build(api);
  return { fullscreen: () => { if (built && TOUCH) built.fullscreen(); } };
}

function build(api) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  // Was die Touch-Steuerung ändert, merken, damit ein Wechsel zurück auf Maus + Tastatur es wiederherstellt
  const vp = document.querySelector('meta[name=viewport]');
  const vpPc = vp ? vp.getAttribute('content') : '';
  const startPs = [...document.querySelectorAll('#start p')];
  const startPc = startPs.map((el) => el.innerHTML);
  const help = document.getElementById('help');
  const helpPc = help ? help.innerHTML : '';
  // Tastenhinweise in Knöpfen („Weiter (K)“, „Inventar (I) · …“) gibt es am Handy nicht: entfernen, auch wenn Menüs neu zeichnen
  const KEYS = /\s?[([](?:[A-Z]|Esc|Tab|Entf)[)\]]/g;
  const strip = (n) => {
    if (!TOUCH) return;
    const bs = n.nodeType === 1 ? (n.matches('button, .pill') ? [n] : n.querySelectorAll('button, .pill')) : [];
    for (const b of bs) for (const t of b.childNodes) if (t.nodeType === 3 && KEYS.test(t.data)) { KEYS.lastIndex = 0; t.data = t.data.replace(KEYS, ''); }
  };
  strip(document.body);
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'characterData') { const el = m.target.parentElement; if (el && el.matches('button, .pill')) strip(el); }
      else for (const n of m.addedNodes) if (n.nodeType === 1) strip(n); else if (n.parentElement && n.parentElement.matches('button, .pill')) strip(n.parentElement);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });

  const root = document.createElement('div');
  root.id = 'tc';
  root.className = 'off';
  root.innerHTML = `
    <div id="tc-look"></div>
    <div id="tc-stick" class="idle"><i></i></div>
    <div id="tc-rot">Tipp: Handy quer halten</div>
    <div id="tc-bar">
      <button class="tb" data-key="KeyU">⬆️</button><button class="tb" data-key="KeyI">🎒</button><button class="tb" data-key="KeyK">📖</button>
      <button class="tb" data-key="KeyB" id="tc-b">🔨</button><button class="tb" id="tc-menu">☰</button>
    </div>
    <div id="tc-more">
      <button class="tb" data-key="KeyJ">🏅<small>Erfolge</small></button><button class="tb" data-key="KeyP">🌙<small>Schichtende</small></button>
      <button class="tb" data-key="Tab">❓<small>Hilfe</small></button><button class="tb" data-key="KeyM">🔊<small>Ton</small></button>
      <button class="tb" data-key="KeyG">🖥️<small>Grafik</small></button><button class="tb" id="tc-fs">⛶<small>Vollbild</small></button>
      <button class="tb" id="tc-pc">🖱️<small>PC-Steuerung</small></button><button class="tb" data-key="KeyH">🏠<small>Hauptmenü</small></button>
      <!--#cheats--><button class="tb" data-key="F8">🛠️<small>Cheats</small></button><!--#/cheats-->
    </div>
    <div id="tc-build">
      <button class="tb" data-key="KeyB">✔<small>Fertig</small></button><button class="tb" data-key="KeyR">↻<small>Drehen</small></button>
      <button class="tb" data-key="KeyQ">✖<small>Abbrechen</small></button><button class="tb" data-key="KeyX" data-long="1">🗑<small>Abbauen</small></button>
      <button class="tb" data-key="Digit1">🪑<small>Tisch</small></button><button class="tb" data-key="Digit2">🔍<small>Grading</small></button>
      <button class="tb" data-key="Digit3">📥<small>Sammel</small></button>
    </div>
    <div id="tc-act">
      <button class="tb" id="tc-belt" data-key="KeyF">🛤</button>
      <button class="tb" id="tc-rip" data-key="KeyR" data-hold="1">💥</button>
      <button class="tb" id="tc-use">✋</button>
    </div>`;
  const start = document.getElementById('start');
  if (start) start.before(root); else document.body.appendChild(root);
  const $ = (id) => document.getElementById(id);
  const more = $('tc-more');

  // ---- Knöpfe ----
  const press = (b, fn) => {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      b.classList.add('down');
      try { b.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
      fn(true);
    });
    const up = (e) => { if (!b.classList.contains('down')) return; e.preventDefault(); b.classList.remove('down'); fn(false); };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  };
  // 🗑 lang halten = wie Umschalt + Entf (ganze Reihe leerer Regale verschrotten)
  const shifted = (code) => { for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { code, shiftKey: true, bubbles: true, cancelable: true })); };
  for (const b of root.querySelectorAll('[data-long]')) {
    const code = b.dataset.key;
    let timer = 0, fired = false;
    press(b, (down) => {
      if (down) { fired = false; timer = setTimeout(() => { fired = true; if (navigator.vibrate) navigator.vibrate(30); shifted(code); }, 550); }
      else { clearTimeout(timer); if (!fired) { api.key(code, true); api.key(code, false); } }
    });
  }
  for (const b of root.querySelectorAll('[data-key]:not([data-long])')) {
    const code = b.dataset.key, hold = !!b.dataset.hold;
    press(b, (down) => {
      if (down) { api.key(code, true); if (!hold) api.key(code, false); if (b.parentElement === more) more.classList.remove('show'); }
      else if (hold) api.key(code, false);
    });
  }
  press($('tc-use'), (down) => (down ? api.useDown() : api.useUp()));
  press($('tc-menu'), (down) => { if (down) more.classList.toggle('show'); });
  press($('tc-fs'), (down) => { if (down) { more.classList.remove('show'); toggleFullscreen(); } });
  // Auf Maus + Tastatur umschalten (z. B. Tablet mit Tastatur): gespeichert, zurück im Startbildschirm
  press($('tc-pc'), (down) => {
    if (!down) return;
    more.classList.remove('show');
    setControl('pc');
  });

  // Werkzeugleiste antippen (ersetzt Mausrad und 1–3)
  const hotbar = $('hotbar');
  if (hotbar) hotbar.addEventListener('pointerdown', (e) => {
    if (!TOUCH) return;
    const slot = e.target.closest && e.target.closest('.slot');
    if (!slot) return;
    e.preventDefault();
    const i = [...hotbar.children].indexOf(slot);
    if (i >= 0 && !api.building()) { api.key('Digit' + (i + 1), true); api.key('Digit' + (i + 1), false); }
  });
  // Hilfe-Panel antippen schließt es
  if (help) help.addEventListener('pointerdown', (e) => { if (!TOUCH) return; e.preventDefault(); api.key('Tab', true); api.key('Tab', false); });

  // ---- Joystick und Umsehen ----
  const look = $('tc-look'), stickEl = $('tc-stick'), knob = stickEl.firstElementChild;
  let stickId = null, sx = 0, sy = 0;
  const lookers = new Map(); // pointerId → { x, y, t, moved }
  const unit = () => stickEl.offsetWidth / 2.4 || 56;
  function homeStick() {
    stickEl.style.left = stickEl.style.top = '';
    knob.style.transform = '';
    stickEl.classList.add('idle');
    stickEl.classList.remove('run');
  }
  function setStick(x, y) {
    const R = unit() * 1.2;
    let dx = x - sx, dy = y - sy;
    const d = Math.hypot(dx, dy);
    if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const m = Math.min(1, d / R);
    const amt = m < 0.12 ? 0 : (m - 0.12) / 0.88; // kleine tote Zone in der Mitte
    stick.s = d ? (dx / (d > R ? R : d)) * amt : 0;
    stick.f = d ? (-dy / (d > R ? R : d)) * amt : 0;
    stick.run = m > 0.92;
    stickEl.classList.toggle('run', stick.run);
  }
  look.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    more.classList.remove('show');
    if (!api.active()) return;
    const w = window.innerWidth, h = window.innerHeight;
    const inStickZone = e.clientX < w * 0.42 && e.clientY > h * 0.38;
    try { look.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
    if (inStickZone && stickId == null) {
      stickId = e.pointerId;
      sx = e.clientX; sy = e.clientY;
      stickEl.style.left = sx + 'px'; stickEl.style.top = sy + 'px';
      stickEl.classList.remove('idle');
      setStick(sx, sy);
      return;
    }
    lookers.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 });
  });
  look.addEventListener('pointermove', (e) => {
    if (e.pointerId === stickId) { setStick(e.clientX, e.clientY); return; }
    const L = lookers.get(e.pointerId);
    if (!L) return;
    const dx = e.clientX - L.x, dy = e.clientY - L.y;
    L.x = e.clientX; L.y = e.clientY; L.moved += Math.abs(dx) + Math.abs(dy);
    if (!api.active()) return;
    const k = 3.4 / Math.max(window.innerWidth, window.innerHeight);
    const p = api.player;
    p.yaw -= dx * k;
    p.pitch = Math.max(-1.45, Math.min(1.45, p.pitch - dy * k));
    p.lookX -= Math.max(-60, Math.min(60, dx)) * k * 0.6;
    p.lookY += Math.max(-60, Math.min(60, dy)) * k * 0.6;
  });
  const end = (e) => {
    if (e.pointerId === stickId) { stickId = null; stick.f = stick.s = 0; stick.run = false; homeStick(); return; }
    const L = lookers.get(e.pointerId);
    if (!L) return;
    lookers.delete(e.pointerId);
    // Kurzes Tippen ohne Wischen = benutzen (wie ein Linksklick). 500 ms statt 300: auf langsamen Geräten kommt das
    // Loslassen erst mit dem nächsten Bild an, sonst gehen Tipps verloren.
    if (e.type === 'pointerup' && L.moved < 12 && performance.now() - L.t < 500 && api.active()) { if (api.tap) api.tap(); else { api.useDown(); api.useUp(); } }
  };
  look.addEventListener('pointerup', end);
  look.addEventListener('pointercancel', end);
  look.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('resize', () => { if (stickId == null) homeStick(); hudAt = 0; });
  homeStick();

  function toggleFullscreen() {
    const d = document, el = d.documentElement;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } catch (err) { /* iPhone-Safari kennt kein Vollbild für Seiten */ }
  }

  // Geld, Etagen-Anzeige und Meldungen unter die Knopfleiste oben rechts schieben, sobald sie sich überschneiden
  // (schmale Handys, großes Geld, Tablets hochkant). Werte in gezoomten Pixeln, daher / --ui.
  const hudEls = ['money', 'top', 'toast'].map((id) => document.getElementById(id));
  function layoutHud() {
    const [money, top, toast] = hudEls;
    const bar = $('tc-bar').getBoundingClientRect();
    if (!money || !top || !bar.width) return;
    const ui = parseFloat(getComputedStyle(document.body).getPropertyValue('--ui')) || 1;
    const hit = (r) => r.right > bar.left - 6 && r.top < bar.bottom + 4;
    money.style.top = '';
    let m = money.getBoundingClientRect();
    if (hit(m)) { money.style.top = (bar.bottom + 6) / ui + 'px'; m = money.getBoundingClientRect(); }
    top.style.top = '';
    const t0 = top.getBoundingClientRect();
    let y = m.bottom + 6;
    if (t0.right > bar.left - 6 && y < bar.bottom + 6) y = bar.bottom + 6;
    top.style.top = y / ui + 'px';
    const below = top.getBoundingClientRect().bottom;
    if (toast) toast.style.top = (below + 8) / ui + 'px';
    const rot = $('tc-rot'); if (rot) rot.style.top = below + 8 + 'px'; // #tc ist nicht gezoomt
  }
  let hudAt = 0, moneyTxt = '';

  // Sichtbar erst im Spiel; Menü-Overlays liegen ohnehin darüber
  let wasActive = null;
  function tick() {
    const a = TOUCH && api.started();
    if (a !== wasActive) { wasActive = a; root.classList.toggle('off', !a); }
    if (!api.active() && stickId != null) { stickId = null; stick.f = stick.s = 0; stick.run = false; homeStick(); }
    if (!api.active()) lookers.clear();
    const now = performance.now(), mt = hudEls[0] ? hudEls[0].textContent.length : 0;
    if (a && (now - hudAt > 1000 || mt !== moneyTxt)) { hudAt = now; moneyTxt = mt; layoutHud(); }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // Touch-Oberfläche ein- oder ausschalten (Wechsel ohne Neuladen)
  function apply(on) {
    document.body.classList.toggle('touch', on);
    setTouchScale(on);
    // Bis in die Ränder zeichnen (Notch), Zoomen per Doppeltipp/Spreizen verhindern
    if (vp) vp.setAttribute('content', on ? 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover' : vpPc);
    startPs.forEach((el, i) => { el.innerHTML = on ? startPc[i].replace('reiß sie mit Rechtsklick in der Hand auf', 'reiß sie mit 💥 in der Hand auf') : startPc[i]; });
    if (help) help.innerHTML = on ? HELP : helpPc;
    if (on) strip(document.body);
    more.classList.remove('show');
    if (!on) { stickId = null; stick.f = stick.s = 0; stick.run = false; lookers.clear(); homeStick(); }
    wasActive = null;
    for (const id of ['money', 'top', 'toast']) { const el = document.getElementById(id); if (el) el.style.top = ''; }
    hudAt = 0;
  }
  built = { fullscreen: toggleFullscreen, apply };
  apply(true);
}
