// TCG Madness als Nebenprogramm im Commander Playtester (mi3kk1/MTG-playtester).
// Diese Datei wird zu dist/tcg-madness-embed.js gebaut (scripts/build.mjs) und enthält das ganze
// Spiel als Text. Der Playtester bindet sie als ein inline <script> in seine HTML-Datei ein.
//
// Was der Lader tut, passend zur Sicherheitsarchitektur des Playtesters:
// - F12 öffnet/schließt das Spiel als Vollbild-Ebene. Kein iframe (frame-ancestors 'none'),
//   kein neuer Host, keine Netzwerkzugriffe (connect-src bleibt unverändert), kein eval/new Function:
//   das Spiel startet als inline <script>, das deckt script-src 'unsafe-inline' ab.
// - Das Spiel läuft in einem eigenen Shadow DOM: sein CSS und seine IDs berühren die Seite nicht.
// - Globale Namen: nur `TCGMadness` (die Spielmodule liegen in einer IIFE).
// - Tasten und Maus gehen nur ans Spiel, solange es offen ist; der Playtester bekommt sie dann nicht.
// - Spielstände liegen im Browser unter dem Präfix des Playtesters (`ctt.tcgm.`), nichts geht an den Server.
// - Beim Schließen wird gespeichert und alles abgebaut: Ereignisse, Timer, WebGL, Audio, DOM.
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

  function start() {
    const host = D.createElement('div');
    host.id = 'tcg-madness';
    host.setAttribute('style', 'position:fixed;inset:0;z-index:2147483000;');
    const root = host.attachShadow({ mode: 'open' });
    const style = D.createElement('style');
    style.textContent = __GAME_CSS__;
    root.appendChild(style);
    const body = D.createElement('div');
    body.className = 'tcgm-body';
    body.innerHTML = __GAME_HTML__; // fester Text aus src/index.html, keine Variablen
    root.appendChild(body);
    D.body.appendChild(host);

    const r = {
      host, root, body, dead: false, listeners: [], keyHandlers: [], timers: new Set(), intervals: new Set(), frames: new Set(), audio: [], win: null,
    };
    // Ereignisse der Seite vom Spiel fernhalten, solange es offen ist.
    const stop = (e) => e.stopPropagation();
    for (const t of POINTER_EVENTS) host.addEventListener(t, stop);
    const onKey = (e) => {
      if (r.dead || e.key === 'F12') return;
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
    const raf = (fn) => { const id = W.requestAnimationFrame((t) => { r.frames.delete(id); if (!r.dead) fn(t); }); r.frames.add(id); return id; };
    const caf = (id) => { r.frames.delete(id); W.cancelAnimationFrame(id); };
    const RealAC = W.AudioContext || W.webkitAudioContext;
    const AC = RealAC && function AudioContextTracked(...a) { const c = new RealAC(...a); r.audio.push(c); return c; };

    const docProxy = bindAll(D, {
      getElementById: (id) => root.getElementById(id),
      querySelector: (s) => root.querySelector(s),
      querySelectorAll: (s) => root.querySelectorAll(s),
      get body() { return body; },
      get head() { return root; },
      get pointerLockElement() { return root.pointerLockElement; },
      get activeElement() { return root.activeElement || D.activeElement; },
      addEventListener: (t, f, o) => listen(D, t, f, o),
      removeEventListener: (t, f, o) => unlisten(D, t, f, o),
    });
    const loc = { reload: () => { W.setTimeout(restart, 0); }, get href() { return W.location.href; } };
    r.win = bindAll(W, {
      get name() { return winName; }, set name(v) { winName = String(v); },
      addEventListener: (t, f, o) => listen(W, t, f, o),
      removeEventListener: (t, f, o) => unlisten(W, t, f, o),
      get document() { return docProxy; },
      get localStorage() { return store; },
      get location() { return loc; },
      setTimeout: setT, clearTimeout: clearT, setInterval: setI, clearInterval: clearI,
      requestAnimationFrame: raf, cancelAnimationFrame: caf,
      AudioContext: AC, webkitAudioContext: undefined,
    });

    W.__TCGM_RUN__ = {
      window: r.win, document: docProxy, localStorage: store, location: loc,
      requestAnimationFrame: raf, cancelAnimationFrame: caf, setTimeout: setT, clearTimeout: clearT, setInterval: setI, clearInterval: clearI,
      AudioContext: AC,
    };
    const s = D.createElement('script');
    s.textContent = __GAME_JS__;
    try { root.appendChild(s); } finally { delete W.__TCGM_RUN__; }
    run = r;
  }

  /** Spiel speichern und alles abbauen. */
  function stopRun(save = true) {
    const r = run;
    if (!r) return;
    run = null;
    if (save) for (const [, type, fn] of r.listeners.filter((l) => l[1] === 'beforeunload')) { try { fn(new Event('beforeunload')); } catch (e) { console.error(e); } }
    r.dead = true;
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
  function open() { if (!run) start(); }
  function close() { stopRun(true); }
  function toggle() { if (run) close(); else open(); }

  W.addEventListener('keydown', (e) => {
    if (e.key !== 'F12' || e.repeat) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    toggle();
  }, true);
  W.addEventListener('pagehide', () => { if (run) stopRun(true); });

  W.TCGMadness = Object.freeze({
    open, close, toggle,
    get isOpen() { return !!run; },
    /** Für Sicherungsdateien des Playtesters: alle Spielstand-Einträge als Objekt. */
    exportSave() { const o = {}; for (const k of store.keys()) o[k] = store.getItem(k); return o; },
    /** Gegenstück zu exportSave(); nur Text-Werte, nur unter dem eigenen Präfix. */
    importSave(o) {
      if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
      const ent = Object.entries(o).filter(([k, v]) => typeof v === 'string' && /^[\w.-]{1,64}$/.test(k));
      if (ent.length > 16 || ent.reduce((n, [, v]) => n + v.length, 0) > 4e6) return false;
      const wasOpen = !!run;
      if (wasOpen) stopRun(false);
      for (const k of store.keys()) store.removeItem(k);
      for (const [k, v] of ent) store.setItem(k, v);
      if (wasOpen) start();
      return true;
    },
    get _game() { return run && run.win && run.win.__tcg; },
  });
})();
