// TCG Madness als Nebenprogramm im Commander Playtester (mi3kk1/MTG-playtester).
// Diese Datei wird zu dist/tcg-madness-embed.js gebaut (scripts/build.mjs) und enthält das ganze
// Spiel als Text. Der Playtester bindet sie als ein inline <script> in seine HTML-Datei ein.
//
// Was der Lader tut, passend zur Sicherheitsarchitektur des Playtesters:
// - F12 öffnet/schließt das Spiel als schwebendes Fenster über dem Playtester (verschiebbar, Größe änderbar,
//   maximierbar); der Playtester bleibt dahinter sichtbar und bedienbar. Kein iframe (frame-ancestors 'none'),
//   kein neuer Host, keine Netzwerkzugriffe (connect-src bleibt unverändert), kein eval/new Function:
//   das Spiel startet als inline <script>, das deckt script-src 'unsafe-inline' ab.
// - Das Spiel läuft in einem eigenen Shadow DOM: sein CSS und seine IDs berühren die Seite nicht.
// - Globale Namen: nur `TCGMadness` (die Spielmodule liegen in einer IIFE).
// - Maus im Fenster geht nur ans Spiel. Tasten gehen ans Spiel, solange es aktiv ist (zuletzt ins Fenster
//   geklickt); ein Klick in den Playtester gibt die Tasten wieder an den Playtester.
// - Spielstände liegen im Browser unter dem Präfix des Playtesters (`ctt.tcgm.`), nichts geht an den Server.
// - Beim Schließen (F12) wird gespeichert und das Spiel nur angehalten und ausgeblendet: Erneutes Öffnen ist dann sofort da,
//   statt Welt, Texturen und Shader neu aufzubauen. Die Helfer arbeiten in der Pause rechnerisch weiter (wie bei einem
//   verborgenen Browser-Tab). Bleibt es länger als PARK_MS geschlossen, wird alles abgebaut (Ereignisse, Timer, WebGL,
//   Audio, DOM), damit der Playtester den Speicher zurückbekommt.
// - Beim ersten Öffnen erscheint das Fenster sofort mit einer Ladeanzeige; das Spiel startet ein Bild später.
/* global __GAME_JS__, __GAME_HTML__, __GAME_CSS__ */
(() => {
  if (globalThis.TCGMadness) return;
  const W = globalThis, D = W.document;
  const PREFIX = 'ctt.tcgm.';
  const KEY_EVENTS = new Set(['keydown', 'keyup', 'keypress']);
  const POINTER_EVENTS = new Set(['mousedown', 'mouseup', 'mousemove', 'wheel', 'click', 'dblclick', 'contextmenu',
    'pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend']);

  // Bleibt über Neustarts erhalten (Etagenwechsel übergibt den Spielstand über window.name).
  let winName = '';
  let run = null;

  // Speicher: eigener Namensraum im localStorage des Playtesters.
  const store = {
    getItem(k) { try { return W.localStorage.getItem(PREFIX + k); } catch (e) { return null; } },
    setItem(k, v) { try { W.localStorage.setItem(PREFIX + k, String(v)); } catch (e) { /* voll oder gesperrt */ } },
    removeItem(k) { try { W.localStorage.removeItem(PREFIX + k); } catch (e) { /* egal */ } },
    keys() { const r = []; try { for (let i = 0; i < W.localStorage.length; i++) { const k = W.localStorage.key(i); if (k && k.startsWith(PREFIX)) r.push(k.slice(PREFIX.length)); } } catch (e) { /* egal */ } return r; },
  };

  const bindAll = (real, over) => new Proxy(over, {
    get(t, k) {
      if (k in t) return t[k];
      const v = real[k];
      return typeof v === 'function' ? v.bind(real) : v;
    },
    set(t, k, v) { t[k] = v; return true; },
    has(t, k) { return k in t || k in real; },
  });

  // Fenster-Rahmen (liegt im Shadow DOM, berührt die Seite nicht).
  const WIN_CSS = `
:host { all: initial; display: flex; flex-direction: column; background: #1b1530; border: 3px solid #2b2140; border-radius: 12px;
  box-shadow: 0 18px 60px rgba(0,0,0,.45); overflow: hidden; font-family: "Trebuchet MS", system-ui, sans-serif; }
:host(.tcgm-maxed) { left: 0 !important; top: 0 !important; width: 100vw !important; height: 100vh !important; border-radius: 0; }
:host(.tcgm-inactive) { opacity: .92; }
.tcgm-bar { flex: none; height: 30px; display: flex; align-items: center; gap: 10px; padding: 0 4px 0 12px; background: #2b2140; color: #ffe066;
  cursor: move; user-select: none; font-size: 14px; }
.tcgm-bar b { flex: 1; letter-spacing: .5px; }
.tcgm-hint { color: #cfc4ee; font-size: 12px; }
.tcgm-bar button { width: 30px; height: 24px; border: 0; border-radius: 6px; background: transparent; color: #fff; font: inherit; cursor: pointer; }
.tcgm-bar button:hover { background: #4a3d6b; } .tcgm-bar .tcgm-x:hover { background: #d8345f; }
.tcgm-body { position: relative; flex: 1 1 auto; height: auto; min-height: 0; contain: strict; container-type: size; overflow: hidden; }
.tcgm-loading { position: absolute; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; background: #1b1530;
  color: #ffe066; font-size: 20px; letter-spacing: .5px; }
.tcgm-grip { position: absolute; right: 0; bottom: 0; width: 18px; height: 18px; cursor: nwse-resize; z-index: 10;
  background: linear-gradient(135deg, transparent 50%, rgba(255,255,255,.55) 50%, rgba(255,255,255,.55) 60%, transparent 60%, transparent 72%, rgba(255,255,255,.55) 72%, rgba(255,255,255,.55) 82%, transparent 82%); }
`;
  const MIN_W = 480, MIN_H = 320;
  const PARK_MS = 10 * 60 * 1000;
  function readWin() {
    let v = null;
    try { v = JSON.parse(store.getItem('win') || 'null'); } catch (e) { /* egal */ }
    const vw = W.innerWidth, vh = W.innerHeight;
    const w = Math.round(Math.min(vw * 0.72, 1280)), h = Math.round(Math.min(vh * 0.78, 820));
    const d = { x: Math.round((vw - w) / 2), y: Math.round((vh - h) / 2), w, h };
    return v && [v.x, v.y, v.w, v.h].every(Number.isFinite) ? v : d;
  }
  function readRect(host) { const b = host.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }
  function place(host, v) {
    const vw = W.innerWidth, vh = W.innerHeight;
    const w = Math.max(MIN_W, Math.min(v.w, vw)), h = Math.max(MIN_H, Math.min(v.h, vh));
    const x = Math.max(0, Math.min(v.x, vw - w)), y = Math.max(0, Math.min(v.y, vh - h));
    Object.assign(host.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  }
  function saveWin(host) { store.setItem('win', JSON.stringify(readRect(host))); }

  function start() {
    const host = D.createElement('div');
    host.id = 'tcg-madness';
    host.setAttribute('style', 'position:fixed;z-index:2147483000;');
    const root = host.attachShadow({ mode: 'open' });
    const style = D.createElement('style');
    style.textContent = __GAME_CSS__ + WIN_CSS;
    root.appendChild(style);
    const bar = D.createElement('div');
    bar.className = 'tcgm-bar';
    bar.innerHTML = '<b>TCG Madness</b><span class="tcgm-hint">F12: schließen</span><button class="tcgm-max" title="Maximieren">▢</button><button class="tcgm-x" title="Schließen (F12)">✕</button>';
    root.appendChild(bar);
    const body = D.createElement('div');
    body.className = 'tcgm-body';
    body.innerHTML = __GAME_HTML__; // fester Text aus src/index.html, keine Variablen
    root.appendChild(body);
    const grip = D.createElement('div');
    grip.className = 'tcgm-grip';
    root.appendChild(grip);
    const loading = D.createElement('div');
    loading.className = 'tcgm-loading';
    loading.textContent = 'TCG Madness lädt …';
    root.appendChild(loading);
    D.body.appendChild(host);
    place(host, readWin());

    const r = {
      host, root, body, active: true, dead: false, paused: false, parkTimer: 0, held: [], listeners: [], keyHandlers: [], timers: new Set(), intervals: new Set(), frames: new Set(), audio: [], win: null,
    };
    // Ereignisse der Seite vom Spiel fernhalten, solange es offen ist.
    const stop = (e) => e.stopPropagation();
    for (const t of POINTER_EVENTS) host.addEventListener(t, stop);
    // Aktiv = Tasten gehen ans Spiel. Klick ins Fenster aktiviert, Klick in den Playtester deaktiviert.
    const setActive = (on) => { r.active = on; host.classList.toggle('tcgm-inactive', !on); };
    host.addEventListener('pointerdown', () => setActive(true), true);
    const outside = (e) => { if (!e.composedPath().includes(host)) setActive(false); };
    W.addEventListener('pointerdown', outside, true); r.listeners.push([W, 'pointerdown', outside, true]);
    const onKey = (e) => {
      if (r.dead || r.paused || e.key === 'F12') return;
      if (!r.active && !root.pointerLockElement && D.pointerLockElement !== host) return;
      for (const [type, fn] of r.keyHandlers.slice()) if (type === e.type) { try { fn(e); } catch (err) { console.error(err); } }
      e.stopImmediatePropagation();
    };
    for (const t of KEY_EVENTS) { W.addEventListener(t, onKey, true); r.listeners.push([W, t, onKey, true]); }

    const listen = (target, type, fn, opts) => {
      if (target === W || target === D) {
        if (KEY_EVENTS.has(type)) { r.keyHandlers.push([type, fn]); return; }
        if (POINTER_EVENTS.has(type)) target = host;
      }
      target.addEventListener(type, fn, opts);
      r.listeners.push([target, type, fn, opts]);
    };
    const unlisten = (target, type, fn, opts) => {
      if (target === W || target === D) {
        if (KEY_EVENTS.has(type)) { r.keyHandlers = r.keyHandlers.filter((h) => h[1] !== fn); return; }
        if (POINTER_EVENTS.has(type)) target = host;
      }
      target.removeEventListener(type, fn, opts);
    };

    const setT = (fn, ms, ...a) => { const id = W.setTimeout(() => { r.timers.delete(id); if (!r.dead) fn(...a); }, ms); r.timers.add(id); return id; };
    const clearT = (id) => { r.timers.delete(id); W.clearTimeout(id); };
    const setI = (fn, ms, ...a) => { const id = W.setInterval(() => { if (!r.dead) fn(...a); }, ms); r.intervals.add(id); return id; };
    const clearI = (id) => { r.intervals.delete(id); W.clearInterval(id); };
    // In der Pause werden Bildaufrufe gesammelt und beim Wiederöffnen nachgereicht (das Spiel zeichnet dann nicht).
    const raf = (fn) => { const id = W.requestAnimationFrame((t) => { r.frames.delete(id); if (r.dead) return; if (r.paused) r.held.push(fn); else fn(t); }); r.frames.add(id); return id; };
    const caf = (id) => { r.frames.delete(id); W.cancelAnimationFrame(id); };
    const RealAC = W.AudioContext || W.webkitAudioContext;
    const AC = RealAC && function AudioContextTracked(...a) { const c = new RealAC(...a); r.audio.push(c); return c; };

    const docProxy = bindAll(D, {
      getElementById: (id) => root.getElementById(id),
      querySelector: (s) => root.querySelector(s),
      querySelectorAll: (s) => root.querySelectorAll(s),
      get body() { return body; },
      get head() { return root; },
      // Gesperrtes Element: In Chrome liefert ShadowRoot.pointerLockElement die Spielfläche. Manche Browser liefern dort
      // nichts oder null und melden auf der Seite das Fenster-Element (oder direkt die Spielfläche): dann das auswerten.
      get pointerLockElement() {
        const e = root.pointerLockElement;
        if (e) return e;
        const d = D.pointerLockElement;
        if (d && (d === host || root.contains(d))) return root.getElementById('game');
        return null;
      },
      // Angehalten zählt für das Spiel wie ein verborgener Tab: Es speichert und holt die Zeit beim Wiederöffnen auf.
      get hidden() { return r.paused || D.hidden; },
      get visibilityState() { return r.paused ? 'hidden' : D.visibilityState; },
      get activeElement() { return root.activeElement || D.activeElement; },
      addEventListener: (t, f, o) => listen(D, t, f, o),
      removeEventListener: (t, f, o) => unlisten(D, t, f, o),
    });
    const loc = { reload: () => { W.setTimeout(restart, 0); }, get href() { return W.location.href; } };
    r.win = bindAll(W, {
      get name() { return winName; }, set name(v) { winName = String(v); },
      tcgEmbed: true, // das Spiel läuft im Playtester-Fenster
      get innerWidth() { return body.clientWidth || 1; },
      get innerHeight() { return body.clientHeight || 1; },
      addEventListener: (t, f, o) => listen(W, t, f, o),
      removeEventListener: (t, f, o) => unlisten(W, t, f, o),
      get document() { return docProxy; },
      get localStorage() { return store; },
      get location() { return loc; },
      setTimeout: setT, clearTimeout: clearT, setInterval: setI, clearInterval: clearI,
      requestAnimationFrame: raf, cancelAnimationFrame: caf,
      AudioContext: AC, webkitAudioContext: undefined,
    });

    // Fenster verschieben, Größe ändern, maximieren. Größenänderung meldet das Spiel als 'resize'.
    const fireResize = () => { if (r.paused) return; for (const [t, type, fn] of r.listeners) if (t === W && type === 'resize') { try { fn(new Event('resize')); } catch (e) { console.error(e); } } };
    const ro = new ResizeObserver(fireResize); ro.observe(body); r.ro = ro;
    // Ausgeblendet (geschlossen) hat das Fenster die Größe 0: dann nichts anpassen, sonst schrumpft es auf die Mindestgröße
    const keepIn = () => { if (!r.paused && !host.classList.contains('tcgm-maxed')) place(host, readRect(host)); };
    W.addEventListener('resize', keepIn); r.listeners.push([W, 'resize', keepIn, undefined]);
    const drag = (e, mode) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const s0 = readRect(host), x0 = e.clientX, y0 = e.clientY;
      host.classList.remove('tcgm-maxed');
      const move = (ev) => {
        const dx = ev.clientX - x0, dy = ev.clientY - y0;
        place(host, mode === 'move' ? { ...s0, x: s0.x + dx, y: s0.y + dy } : { ...s0, w: s0.w + dx, h: s0.h + dy });
      };
      const up = () => { W.removeEventListener('pointermove', move, true); W.removeEventListener('pointerup', up, true); saveWin(host); };
      W.addEventListener('pointermove', move, true); W.addEventListener('pointerup', up, true);
    };
    bar.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) drag(e, 'move'); });
    grip.addEventListener('pointerdown', (e) => drag(e, 'size'));
    bar.querySelector('.tcgm-x').onclick = () => close();
    bar.querySelector('.tcgm-max').onclick = () => { host.classList.toggle('tcgm-maxed'); place(host, readWin()); saveWin(host); };
    bar.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) bar.querySelector('.tcgm-max').onclick(); });

    r.boot = () => {
      if (r.dead) return;
      W.__TCGM_RUN__ = {
        window: r.win, document: docProxy, localStorage: store, location: loc,
        requestAnimationFrame: raf, cancelAnimationFrame: caf, setTimeout: setT, clearTimeout: clearT, setInterval: setI, clearInterval: clearI,
        AudioContext: AC,
      };
      const s = D.createElement('script');
      s.textContent = __GAME_JS__;
      try { root.appendChild(s); } finally { delete W.__TCGM_RUN__; }
      // Ladeanzeige weg, sobald das erste Bild gezeichnet ist
      raf(() => raf(() => loading.remove()));
    };
    run = r;
    // Erst das Fenster mit der Ladeanzeige zeigen, dann (nach dem nächsten Bild) das Spiel aufbauen
    W.requestAnimationFrame(() => W.setTimeout(r.boot, 0));
  }

  /** Feuert die 'visibilitychange'-Handler des Spiels (es liest dann document.hidden). */
  function fireVisibility(r) {
    for (const [t, type, fn] of r.listeners.slice()) if (type === 'visibilitychange' && t !== W) { try { fn(new Event('visibilitychange')); } catch (e) { console.error(e); } }
  }
  /** Schließen: speichern, anhalten, ausblenden. Nach PARK_MS ganz abbauen. */
  function park() {
    const r = run;
    if (!r || r.paused) return;
    r.paused = true;
    try { if (r.root.pointerLockElement || D.pointerLockElement === r.host) D.exitPointerLock(); } catch (e) { /* egal */ }
    fireVisibility(r);
    r.audio.forEach((c) => { try { c.suspend(); } catch (e) { /* egal */ } });
    r.host.style.display = 'none';
    r.parkTimer = W.setTimeout(() => { if (run === r && r.paused) stopRun(false); }, PARK_MS);
  }
  /** Wiederöffnen nach park(): sofort sichtbar, Spiel holt die Pausenzeit auf. */
  function unpark() {
    const r = run;
    if (!r || !r.paused) return;
    W.clearTimeout(r.parkTimer);
    r.host.style.display = '';
    if (!r.host.classList.contains('tcgm-maxed')) place(r.host, readRect(r.host)); // falls die Seite inzwischen kleiner wurde
    r.paused = false;
    r.active = true; r.host.classList.remove('tcgm-inactive');
    r.audio.forEach((c) => { try { c.resume(); } catch (e) { /* egal */ } });
    fireVisibility(r);
    const held = r.held; r.held = [];
    for (const fn of held) raf0(r, fn);
  }
  function raf0(r, fn) { const id = W.requestAnimationFrame((t) => { r.frames.delete(id); if (!r.dead) fn(t); }); r.frames.add(id); }

  /** Spiel speichern und alles abbauen. */
  function stopRun(save = true) {
    const r = run;
    if (!r) return;
    run = null;
    if (save) for (const [, type, fn] of r.listeners.filter((l) => l[1] === 'beforeunload')) { try { fn(new Event('beforeunload')); } catch (e) { console.error(e); } }
    r.dead = true;
    W.clearTimeout(r.parkTimer);
    if (r.ro) r.ro.disconnect();
    for (const [t, type, fn, o] of r.listeners) t.removeEventListener(type, fn, o);
    r.timers.forEach((id) => W.clearTimeout(id));
    r.intervals.forEach((id) => W.clearInterval(id));
    r.frames.forEach((id) => W.cancelAnimationFrame(id));
    r.audio.forEach((c) => { try { c.close(); } catch (e) { /* egal */ } });
    try { if (D.pointerLockElement === r.host) D.exitPointerLock(); } catch (e) { /* egal */ }
    const g = r.win && r.win.__tcg;
    try { if (g && g.renderer) { g.renderer.dispose(); g.renderer.forceContextLoss(); } } catch (e) { /* egal */ }
    r.host.remove();
  }

  function restart() { stopRun(true); start(); }
  function open() { if (!run) start(); else unpark(); }
  function close() { park(); }
  function toggle() { if (run && !run.paused) close(); else open(); }

  W.addEventListener('keydown', (e) => {
    if (e.key !== 'F12' || e.repeat) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    toggle();
  }, true);
  W.addEventListener('pagehide', () => { if (run) stopRun(true); });

  W.TCGMadness = Object.freeze({
    open, close, toggle,
    get isOpen() { return !!run && !run.paused; },
    /** Für Sicherungsdateien des Playtesters: alle Spielstand-Einträge als Objekt. */
    exportSave() { const o = {}; for (const k of store.keys()) o[k] = store.getItem(k); return o; },
    /** Gegenstück zu exportSave(); nur Text-Werte, nur unter dem eigenen Präfix. */
    importSave(o) {
      if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
      const ent = Object.entries(o).filter(([k, v]) => typeof v === 'string' && /^[\w.-]{1,64}$/.test(k));
      if (ent.length > 16 || ent.reduce((n, [, v]) => n + v.length, 0) > 4e6) return false;
      const wasOpen = !!run && !run.paused;
      if (run) stopRun(false);
      for (const k of store.keys()) store.removeItem(k);
      for (const [k, v] of ent) store.setItem(k, v);
      if (wasOpen) start();
      return true;
    },
    get _game() { return run && run.win && run.win.__tcg; },
  });
})();
