// Handy-/Tablet-Steuerung (Touch). Schaltet sich auf Geräten mit grobem Zeiger (Finger) von selbst ein.
// Erzwingen: ?touch=1 in der Adresse, abschalten: ?touch=0.
//
//   unten links   Joystick: laufen (ganz nach außen = rennen)
//   rechts        wischen: umsehen · kurz tippen: benutzen (wie Linksklick)
//   unten rechts  ✋ Benutzen (gedrückt halten wiederholt) · 💥 Aufreißen (Rechtsklick / R) · 🛤 Förderband (F)
//   oben rechts   Upgrades, Inventar, Album, Bauen, ☰ (Erfolge, Schichtende, Hilfe, Ton, Grafik, Vollbild, Cheats)
//   Bau-Modus     Drehen, Abbauen, Abbrechen, Lager-Stationen 1–3, Fertig
//
// Alle Größen hängen an --u (kleinere Bildschirmseite), Ränder beachten Notch und Gestenleiste (safe-area).
// Menüs und Tasten laufen über dieselben Tastatur-Handler wie am PC (synthetische keydown/keyup),
// damit es nur einen Weg für jede Aktion gibt.

const q = typeof location !== 'undefined' ? location.search : '';
const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
export const TOUCH = /[?&]touch=1\b/.test(q) || (coarse && !/[?&]touch=0\b/.test(q));

/** Analoger Joystick: f = vorwärts (-1…1), s = seitwärts (-1…1), run = ganz ausgelenkt. */
export const stick = { f: 0, s: 0, run: false };

const CSS = `
body.touch { touch-action: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent;
  --u: clamp(38px, 10.5vmin, 76px); --gap: calc(var(--u) * .16);
  --sl: max(env(safe-area-inset-left, 0px), 8px); --sr: max(env(safe-area-inset-right, 0px), 8px);
  --st: max(env(safe-area-inset-top, 0px), 8px); --sb: max(env(safe-area-inset-bottom, 0px), 8px); }
body.touch #help-hint { display: none !important; }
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
#tc-more .tb { width: calc(var(--u) * 1.35); height: calc(var(--u) * 1.05); }
#tc-act { position: absolute; right: var(--sr); bottom: var(--sb); width: calc(var(--u) * 3.1); height: calc(var(--u) * 3.1); }
#tc-act .tb { position: absolute; }
#tc-use { right: 0; bottom: 0; width: calc(var(--u) * 1.75) !important; height: calc(var(--u) * 1.75) !important; border-radius: 50% !important; background: rgba(255,224,102,.92) !important; font-size: calc(var(--u) * .7) !important; }
#tc-use.down { background: #ffd23f !important; }
#tc-rip { right: calc(var(--u) * 1.95); bottom: calc(var(--u) * .15); border-radius: 50% !important; background: rgba(255,93,143,.88) !important; }
#tc-belt { right: calc(var(--u) * .4); bottom: calc(var(--u) * 1.95); border-radius: 50% !important; }
#tc-build { position: absolute; right: calc(var(--sr) + var(--u) * 3.3); bottom: var(--sb); display: none; flex-wrap: wrap-reverse; justify-content: flex-end; gap: var(--gap);
  max-width: calc(100vw - var(--sl) - var(--sr) - var(--u) * 7); }
body.building #tc-build { display: flex; }
body.building #tc-rip { display: none; }
#tc-build .tb { width: calc(var(--u) * 1.2); height: calc(var(--u) * 1.05); background: rgba(217,255,244,.92); }
#tc-stick { position: absolute; left: calc(var(--sl) + var(--u) * 1.5); top: calc(100% - var(--sb) - var(--u) * 1.5); width: calc(var(--u) * 2.4); height: calc(var(--u) * 2.4); margin: calc(-1.2 * var(--u)) 0 0 calc(-1.2 * var(--u));
  border-radius: 50%; background: rgba(255,255,255,.22); border: 3px solid rgba(43,33,64,.55); box-shadow: inset 0 0 0 calc(var(--u) * .05) rgba(255,255,255,.35); }
#tc-stick i { position: absolute; left: 50%; top: 50%; width: calc(var(--u) * 1.05); height: calc(var(--u) * 1.05); margin: calc(var(--u) * -.525) 0 0 calc(var(--u) * -.525);
  border-radius: 50%; background: rgba(255,247,230,.9); border: 3px solid var(--ink); box-shadow: 0 3px 0 var(--ink); }
#tc-stick.run i { background: var(--pop); }
#tc-stick.idle { opacity: .55; }

/* HUD auf kleinen Touch-Bildschirmen: Geld und Etagen-Leiste links oben untereinander, Knöpfe rechts oben */
body.touch #money { top: var(--st); left: var(--sl); font-size: clamp(14px, 4.6vmin, 26px); padding: .25em .7em; border-width: 3px; border-radius: 12px; box-shadow: 0 3px 0 var(--ink); }
body.touch #top { top: calc(var(--st) + clamp(14px, 4.6vmin, 26px) * 1.9 + 4px); left: var(--sl); right: auto; transform: none; font-size: clamp(10px, 2.8vmin, 14px); gap: 8px; padding: 3px 10px; }
body.touch #top #progress { width: clamp(50px, 16vmin, 160px); }
body.touch #counter { font-size: clamp(11px, 3.6vmin, 18px); }
body.touch #progress-text { font-size: clamp(9px, 2.6vmin, 12px); }
@media (max-width: 720px) { body.touch #progress-text { display: none; } }
/* Höhe der Werkzeugleiste: quer ganz unten zwischen Joystick und Knöpfen, hochkant über den Knöpfen */
body.touch { --hb: var(--sb); }
@media (orientation: portrait) { body.touch { --hb: calc(var(--sb) + var(--u) * 3.3); } }
body.touch #help { top: auto; bottom: calc(var(--hb) + 10px); left: 50%; transform: translateX(-50%); max-width: min(94vw, 560px); font-size: clamp(11px, 3vmin, 14px); z-index: 2; pointer-events: auto; }
body.touch #hotbar { bottom: var(--hb); pointer-events: auto; gap: 6px; }
body.touch #hotbar .slot { width: clamp(46px, 13vmin, 74px); height: clamp(40px, 11vmin, 62px); }
body.touch #hotbar .slot .ico { font-size: clamp(18px, 5.5vmin, 26px); }
body.touch #hotbar .slot .nm { font-size: clamp(8px, 2.3vmin, 11px); }
body.touch #hotbar .slot b { display: none; }
body.touch #hands { bottom: calc(var(--hb) + clamp(40px, 11vmin, 62px) + 10px); font-size: clamp(11px, 3.4vmin, 18px); padding: .3em .9em; max-width: 60vw; overflow: hidden; text-overflow: ellipsis; }
body.touch #prompt { font-size: clamp(11px, 3.4vmin, 16px); white-space: normal; text-align: center; max-width: min(80vw, 520px); }
body.touch #build { top: auto; bottom: calc(var(--hb) + clamp(40px, 11vmin, 62px) * 2 + 20px); margin: 0; font-size: clamp(10px, 3vmin, 14px); white-space: normal; max-width: 70vw; text-align: center; }
body.touch #toast { max-width: 80vw; }
body.touch #build { display: none !important; } /* Bau-Knöpfe ersetzen die Tasten-Liste */
body.touch.building #hotbar { display: none; }
/* Menüs: passen ins Fenster und lassen sich mit dem Finger scrollen */
body.touch .overlay { touch-action: pan-y; }
/* --mz: Verkleinerung der Menüs, damit die PC-Menüs auf jedes Handy passen (setzt fitMenus) */
body.touch .overlay > .panel { zoom: var(--mz, 1); max-width: calc((100vw - 12px) / var(--mz, 1)); max-height: calc((100vh - 12px) / var(--mz, 1)); max-height: calc((100dvh - 12px) / var(--mz, 1)); overflow: auto; -webkit-overflow-scrolling: touch; }
/* Menüs mit eigener Scroll-Liste: volle Höhe, Kopf und Fuß bleiben stehen, nur die Liste scrollt */
body.touch #menu .panel, body.touch #shift .panel, body.touch #ach .panel, body.touch #album .panel, body.touch #inventory .panel {
  height: calc((100vh - 12px) / var(--mz, 1)); height: calc((100dvh - 12px) / var(--mz, 1)); max-height: none; overflow: hidden; }
body.touch .overlay * { touch-action: pan-x pan-y; }
@keyframes tcfade { to { opacity: 0; visibility: hidden; } }
@media (orientation: portrait) { #tc-rot { display: block !important; } }
#tc-rot { display: none; animation: tcfade 1s 7s forwards; position: absolute; left: 50%; top: calc(var(--st) + var(--u) * 1.1 + 40px); transform: translateX(-50%); padding: 4px 10px; font-size: clamp(10px, 3vmin, 13px); font-weight: 800;
  background: rgba(255,247,230,.85); border: 2px solid var(--ink); border-radius: 10px; white-space: nowrap; opacity: .85; }
`;

const HELP = 'Joystick unten links: laufen (ganz außen = rennen) · Rechts wischen: umsehen · Kurz tippen oder ✋: benutzen (halten wiederholt)<br>'
  + '💥 Packs in der Hand aufreißen (halten: weiter) · 🛤 Förderband legen · Werkzeugleiste unten antippen<br>'
  + '⬆️ Upgrades · 🎒 Inventar · 📖 Album · 🔨 Bau-Modus · ☰ Erfolge, Schichtende, Ton, Grafik, Vollbild, Cheats';

// Prompt- und Toast-Texte: Tasten-Hinweise in Knopf-Hinweise übersetzen
const WORDS = [
  [/Rechtsklick \/ R/g, '💥'], [/Rechtsklick abbrechen/g, '✖ abbrechen'], [/Rechtsklick/g, '💥'],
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
 * api: { started(): bool, active(): bool (im Spiel, kein Menü), building(): bool, player, useDown(), useUp(), key(code, down) }
 */
export function initTouch(api) {
  if (!TOUCH) return null;
  document.body.classList.add('touch');
  // Bis in die Ränder zeichnen (Notch), Zoomen per Doppeltipp/Spreizen verhindern
  const vp = document.querySelector('meta[name=viewport]');
  if (vp) vp.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  // Menüs (für PC gebaut, ca. 1100×760) auf die Bildschirmgröße verkleinern, aber lesbar lassen
  const fitMenus = () => {
    const z = Math.max(0.62, Math.min(1, window.innerWidth / 900, window.innerHeight / 620));
    document.body.style.setProperty('--mz', z.toFixed(3));
  };
  fitMenus();
  window.addEventListener('resize', fitMenus);
  for (const el of document.querySelectorAll('#start p')) el.innerHTML = el.innerHTML.replace('reiß sie mit Rechtsklick in der Hand auf', 'reiß sie mit 💥 in der Hand auf');
  const help = document.getElementById('help');
  if (help) help.innerHTML = HELP;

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
      <button class="tb" data-key="F8">🛠️<small>Cheats</small></button>
    </div>
    <div id="tc-build">
      <button class="tb" data-key="KeyR">↻<small>Drehen</small></button><button class="tb" data-key="KeyX">🗑<small>Abbauen</small></button>
      <button class="tb" data-key="Digit1">🪑<small>Tisch</small></button><button class="tb" data-key="Digit2">🔍<small>Grading</small></button>
      <button class="tb" data-key="Digit3">📥<small>Sammel</small></button><button class="tb" data-key="KeyQ">✖<small>Abbrechen</small></button>
      <button class="tb" data-key="KeyB">✔<small>Fertig</small></button>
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
  for (const b of root.querySelectorAll('[data-key]')) {
    const code = b.dataset.key, hold = !!b.dataset.hold;
    press(b, (down) => {
      if (down) { api.key(code, true); if (!hold) api.key(code, false); if (b.parentElement === more) more.classList.remove('show'); }
      else if (hold) api.key(code, false);
    });
  }
  press($('tc-use'), (down) => (down ? api.useDown() : api.useUp()));
  press($('tc-menu'), (down) => { if (down) more.classList.toggle('show'); });
  press($('tc-fs'), (down) => { if (down) { more.classList.remove('show'); toggleFullscreen(); } });

  // Werkzeugleiste antippen (ersetzt Mausrad und 1–3)
  const hotbar = $('hotbar');
  if (hotbar) hotbar.addEventListener('pointerdown', (e) => {
    const slot = e.target.closest && e.target.closest('.slot');
    if (!slot) return;
    e.preventDefault();
    const i = [...hotbar.children].indexOf(slot);
    if (i >= 0 && !api.building()) { api.key('Digit' + (i + 1), true); api.key('Digit' + (i + 1), false); }
  });
  // Hilfe-Panel antippen schließt es
  if (help) help.addEventListener('pointerdown', (e) => { e.preventDefault(); api.key('Tab', true); api.key('Tab', false); });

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
    // Kurzes Tippen ohne Wischen = benutzen (wie ein Linksklick)
    if (e.type === 'pointerup' && L.moved < 12 && performance.now() - L.t < 300 && api.active()) { api.useDown(); api.useUp(); }
  };
  look.addEventListener('pointerup', end);
  look.addEventListener('pointercancel', end);
  look.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('resize', () => { if (stickId == null) homeStick(); });
  homeStick();

  function toggleFullscreen() {
    const d = document, el = d.documentElement;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } catch (err) { /* iPhone-Safari kennt kein Vollbild für Seiten */ }
  }

  // Sichtbar erst im Spiel; Menü-Overlays liegen ohnehin darüber
  let wasActive = null;
  function tick() {
    const a = api.started();
    if (a !== wasActive) { wasActive = a; root.classList.toggle('off', !a); }
    if (!api.active() && stickId != null) { stickId = null; stick.f = stick.s = 0; stick.run = false; homeStick(); }
    if (!api.active()) lookers.clear();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return { fullscreen: toggleFullscreen };
}
