// Ton und Musik: alles wird im Browser mit WebAudio erzeugt (keine Dateien, kein Netz).
// Läuft dadurch offline, im Artifact und im Playtester-Fenster unter dessen CSP.
//
// Aufbau: Quelle → Bus (Effekte / Musik / Umgebung) → Gesamt → Kompressor → Lautsprecher.
// Weltgeräusche (Reißwolf, Helfer) werden nach Abstand leiser und links/rechts verteilt.

const KEY = 'tcg-audio';
const DEF = { master: 0.8, sfx: 0.9, music: 0.45, amb: 0.6, muted: false, route: 'auto' };
export const settings = { ...DEF };
try { Object.assign(settings, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* egal */ }
if (!['auto', 'direct', 'media'].includes(settings.route)) settings.route = 'auto';
function saveSettings() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* egal */ } }

let ac = null;
let out = null; // Gesamt-Lautstärke
const bus = {};
let noiseBuf = null, brownBuf = null;
let musicDuck = null;
let comp = null; // letzter Knoten vor der Ausgabe

// ---------- Ausgabeweg ----------
// „Direkt“: WebAudio spielt selbst auf den Lautsprecher (normal). „Medienspieler“: der fertige Ton läuft als Stream
// durch ein <audio>-Element, also denselben Weg wie Videos. Der Samsung-Browser auf Tablets blieb über den direkten
// Weg stumm, obwohl der Ton als „läuft“ gemeldet wurde; dort ist deshalb der Medienspieler voreingestellt.
const UA = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
export const SAMSUNG = /SamsungBrowser/i.test(UA);
let mediaDest = null, mediaEl = null;
export function routeNow() {
  if (typeof window === 'undefined' || !window.MediaStream) return 'direct';
  return settings.route === 'media' || (settings.route === 'auto' && SAMSUNG) ? 'media' : 'direct';
}
function applyRoute() {
  if (!ac || !comp) return;
  try { comp.disconnect(); } catch (e) { /* egal */ }
  if (routeNow() === 'media' && ac.createMediaStreamDestination) {
    try {
      if (!mediaDest) mediaDest = ac.createMediaStreamDestination();
      comp.connect(mediaDest);
      if (!mediaEl) { mediaEl = document.createElement('audio'); mediaEl.setAttribute('playsinline', ''); mediaEl.autoplay = true; }
      if (mediaEl.srcObject !== mediaDest.stream) mediaEl.srcObject = mediaDest.stream;
      playMedia();
      return;
    } catch (e) { try { comp.disconnect(); } catch (e2) { /* egal */ } }
  }
  comp.connect(ac.destination);
  if (mediaEl) mediaEl.pause();
}
function playMedia() {
  if (!mediaEl || hiddenNow || routeNow() !== 'media') return;
  if (mediaEl.paused) { const p = mediaEl.play(); if (p && p.catch) p.catch(() => {}); }
}
export function setRoute(r) {
  settings.route = ['auto', 'direct', 'media'].includes(r) ? r : 'auto';
  saveSettings();
  applyRoute();
}

// Einmal beim ersten Antippen eine kurze stille WAV-Datei über ein <audio>-Element abspielen. Einige Android-Browser
// geben Medien (auch WebAudio) erst frei, nachdem ein echtes Medienelement einmal gestartet wurde.
let htmlUnlocked = false;
function htmlUnlock() {
  if (htmlUnlocked || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return;
  htmlUnlocked = true;
  try {
    const n = 800, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
    v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
    const url = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    const el = document.createElement('audio');
    el.setAttribute('playsinline', ''); el.src = url;
    const p = el.play();
    const done = () => setTimeout(() => URL.revokeObjectURL(url), 2000);
    if (p && p.then) p.then(done, done); else done();
  } catch (e) { /* egal */ }
}

function build() {
  // Erst nach einer echten Eingabe anlegen: so startet der AudioContext gleich „running“ statt „suspended“.
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; return; }
  comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  applyRoute();
  out = ac.createGain(); out.connect(comp);
  for (const k of ['sfx', 'music', 'amb']) { bus[k] = ac.createGain(); bus[k].connect(out); }
  // Musik hat einen eigenen „Ducker“, damit große Treffer kurz durchkommen
  musicDuck = ac.createGain(); musicDuck.connect(bus.music);
  applyVolumes();
  // Rauschen einmal erzeugen und für alle Geräusche wiederverwenden
  const len = ac.sampleRate * 2;
  noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  brownBuf = ac.createBuffer(1, len, ac.sampleRate);
  const b = brownBuf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; b[i] = last * 3.5; }
  // Übergang am Schleifenende glätten
  for (let i = 0; i < 2000; i++) { const k = i / 2000; b[len - 2000 + i] = b[len - 2000 + i] * (1 - k) + b[i] * k; }
}

/** AudioContext holen (startet ihn beim ersten Mal; Browser erlauben Ton erst nach einer Eingabe). */
export function ctx() {
  if (!ac) { if (!mayStart()) return null; build(); }
  if (!ac) return null;
  if (ac.state !== 'running' && ac.state !== 'closed' && !hiddenNow) ac.resume().catch(() => {});
  return ac;
}

// ---------- Ton freischalten (Tablets und Handys) ----------
// Chrome auf Android zählt ein Antippen erst beim Loslassen (pointerup / touchend / click) als Eingabe, die Ton
// erlaubt; pointerdown mit Finger oder Stift reicht nicht. Wurde der AudioContext vorher angelegt, bleibt er
// „suspended“ und das Spiel ist stumm, egal wie die Regler stehen. Deshalb: bei JEDER solchen Eingabe prüfen,
// ob der Ton läuft, sonst fortsetzen und einen stillen Puffer abspielen (weckt auch Bluetooth-Ausgaben und WebViews).
let gestured = false;
function mayStart() {
  return gestured || !!(typeof navigator !== 'undefined' && navigator.userActivation && navigator.userActivation.hasBeenActive);
}
function unlock() {
  if (hiddenNow) return;
  gestured = true;
  const fresh = !ac;
  const a = ctx(); if (!a || a.state === 'closed') return;
  htmlUnlock();
  playMedia();
  if (fresh && wanted) { startAmbience(); startMusic(); }
  if (a.state === 'running' && unlocked) return;
  try {
    const b = a.createBuffer(1, 1, a.sampleRate);
    const s = a.createBufferSource(); s.buffer = b; s.connect(a.destination); s.start(0);
  } catch (e) { /* egal */ }
  a.resume().then(() => { if (a.state === 'running') unlocked = true; }).catch(() => {});
}
let unlocked = false;
if (typeof window !== 'undefined') {
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown', 'mousedown']) window.addEventListener(ev, unlock, { capture: true, passive: true });
}

// Wächter: Manche Android-Geräte lassen den AudioContext beim Wechsel der Ausgabe (Bluetooth-Kopfhörer verbunden
// oder getrennt) auf „running“ stehen, aber die Zeit läuft nicht mehr weiter, und es kommt nichts mehr heraus.
// Dann den Ton einmal komplett neu aufbauen (höchstens ein paar Mal, damit nichts endlos neu startet).
let wdWall = 0, wdTime = 0, rebuilds = 0, wanted = false;
function watchdog() {
  if (!ac || hiddenNow || !wanted) return;
  const now = performance.now();
  if (!wdWall) { wdWall = now; wdTime = ac.currentTime; return; }
  if (now - wdWall < 2500) return;
  const moved = ac.currentTime - wdTime;
  const stuck = ac.state === 'running' && moved < 0.05;
  wdWall = now; wdTime = ac.currentTime;
  playMedia();
  if (ac.state === 'suspended' || ac.state === 'interrupted') { ac.resume().catch(() => {}); return; }
  if (stuck && rebuilds < 3) { rebuilds++; rebuild(); }
}
function rebuild() {
  const old = ac;
  stopMusic();
  ac = null; out = null; comp = null; mediaDest = null; shredder = null; roomOn = false; sendIn = null; musicDuck = null; unlocked = false;
  for (const k of Object.keys(bus)) delete bus[k];
  try { old.close(); } catch (e) { /* egal */ }
  wdWall = 0;
  startAudio();
}
if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
  // Kopfhörer an/aus: gleich nachsehen, statt auf den nächsten Wächter-Durchlauf zu warten
  navigator.mediaDevices.addEventListener('devicechange', () => { wdWall = 0; if (ac && ac.state !== 'running') ac.resume().catch(() => {}); });
}
/** Für den Reiter „Ton“: läuft die Ausgabe wirklich? */
export function outputState() {
  if (!ac) return 'off';
  if (ac.state !== 'running') return 'blocked';
  if (routeNow() === 'media' && mediaEl && mediaEl.paused) return 'blocked';
  return 'running';
}
/** Kurzer Bericht für den Reiter „Ton“, damit man am Gerät sieht, wo es hakt. */
export function diag() {
  const br = SAMSUNG ? 'Samsung Internet' : /Firefox/.test(UA) ? 'Firefox' : /Edg\//.test(UA) ? 'Edge' : /Chrome/.test(UA) ? 'Chrome' : /Safari/.test(UA) ? 'Safari' : 'Browser';
  const st = { running: 'läuft', suspended: 'angehalten', interrupted: 'unterbrochen', closed: 'geschlossen' };
  return `${br} · Weg: ${routeNow() === 'media' ? 'Medienspieler' : 'direkt'} · Ton: ${ac ? st[ac.state] || ac.state : 'noch nicht gestartet'}`
    + (ac ? ` · ${ac.sampleRate} Hz · Uhr ${ac.currentTime.toFixed(1)} s` : '')
    + (routeNow() === 'media' && mediaEl ? ` · Medienspieler ${mediaEl.paused ? 'pausiert' : 'spielt'}` : '');
}
/** Testton aus dem Menü (ist selbst ein Antippen, darf also den Ton freischalten). */
export function testTone() {
  gestured = true;
  unlock();
  wdWall = 0;
  tone(660, 0.18, 'sine', 0.12, 0, 0, { attack: 0.01 });
  tone(990, 0.3, 'sine', 0.1, 0.16, 0, { attack: 0.01 });
}

function applyVolumes() {
  if (!ac) return;
  const t = ac.currentTime;
  out.gain.setTargetAtTime(settings.muted ? 0 : settings.master, t, 0.05);
  bus.sfx.gain.setTargetAtTime(settings.sfx, t, 0.05);
  bus.music.gain.setTargetAtTime(settings.music * 0.85, t, 0.05);
  bus.amb.gain.setTargetAtTime(settings.amb, t, 0.05);
}
export function setVolume(k, v) {
  settings[k] = Math.max(0, Math.min(1, v));
  if (k === 'music' && v > 0) startMusic();
  applyVolumes(); saveSettings();
}
export function toggleMute(force) {
  settings.muted = force ?? !settings.muted;
  if (!settings.muted) { ctx(); startMusic(); }
  applyVolumes(); saveSettings();
  return settings.muted;
}

// Im Hintergrund (anderer Tab, F12-Fenster zu) schweigen und keine Takte verpassen
let hiddenNow = false;
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    hiddenNow = document.hidden;
    if (!ac) return;
    if (document.hidden) { ac.suspend(); if (mediaEl) mediaEl.pause(); } else { ac.resume(); playMedia(); }
  });
}

// ---------- Bausteine ----------
function dest(o) {
  const b = bus[o.bus || 'sfx'];
  if (!o.pan) return o.bus === 'music' ? musicDuck : b;
  const p = ac.createStereoPanner ? ac.createStereoPanner() : null;
  if (!p) return b;
  p.pan.value = Math.max(-1, Math.min(1, o.pan));
  p.connect(o.bus === 'music' ? musicDuck : b);
  return p;
}

/** Ein Ton: Frequenz, Dauer, Wellenform, Lautstärke, Verzögerung, Gleiten (Hz). */
export function tone(freq, dur, type = 'sine', vol = 0.08, delay = 0, slide = 0, o = {}) {
  const a = ctx(); if (!a || vol <= 0) return;
  const t = (o.at ?? a.currentTime) + delay;
  const osc = a.createOscillator(); const g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (o.detune) osc.detune.value = o.detune;
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  const atk = o.attack || 0;
  if (atk) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk); }
  else g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, atk + 0.01));
  let node = g;
  if (o.lp) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); node = f; }
  osc.connect(g); node.connect(dest(o));
  if (o.send && sendIn) node.connect(sendIn);
  osc.start(t); osc.stop(t + Math.max(dur, atk) + 0.05);
}

/** Rauschen durch einen Filter, klingt in `dur` Sekunden ab. */
export function noise(dur, vol = 0.12, type = 'highpass', freq = 1800, o = {}) {
  const a = ctx(); if (!a || vol <= 0) return;
  const t = (o.at ?? a.currentTime) + (o.delay || 0);
  const s = a.createBufferSource(); s.buffer = noiseBuf;
  const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (o.q) f.Q.value = o.q;
  if (o.sweep) f.frequency.exponentialRampToValueAtTime(Math.max(40, freq + o.sweep), t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.linearRampToValueAtTime(0, t + dur);
  s.connect(f); f.connect(g); g.connect(dest(o));
  if (o.send && sendIn) g.connect(sendIn);
  s.start(t, Math.random() * Math.max(0, 1.95 - dur)); s.stop(t + dur + 0.02);
}

// ---------- Raumklang für Weltgeräusche ----------
const ear = { x: 0, z: 0, yaw: 0 };
/** Jeden Frame aus main.js: wo steht der Spieler und wohin schaut er. */
export function setListener(x, z, yaw) { ear.x = x; ear.z = z; ear.yaw = yaw; watchdog(); updateLoops(); if (musicOn) schedule(); }
/** Lautstärke-Faktor und Stereo-Position für einen Punkt in der Welt. */
export function spatial(p, range = 28) {
  if (!p) return { g: 1, pan: 0 };
  const dx = p.x - ear.x, dz = p.z - ear.z;
  const d = Math.hypot(dx, dz);
  const g = d < 2 ? 1 : Math.max(0, 1 - (d - 2) / range) ** 2;
  // Kamera schaut nach -z bei yaw 0; rechts ist +x
  const rx = Math.cos(ear.yaw), rz = -Math.sin(ear.yaw);
  const pan = d > 0.5 ? ((dx * rx + dz * rz) / d) * 0.8 : 0;
  return { g, pan };
}

// ---------- Reißwolf am Fallrohr ----------
// Läuft leise im Leerlauf, wenn man in der Nähe ist, und heult auf, wenn Karten hineinfallen.
let shredder = null;
let shredPos = null;
export function setShredderPos(p) { shredPos = p ? { x: p.x, z: p.z } : null; }
function makeShredder() {
  const a = ctx(); if (!a || shredder) return;
  const g = a.createGain(); g.gain.value = 0;
  const pan = a.createStereoPanner ? a.createStereoPanner() : null;
  if (pan) { g.connect(pan); pan.connect(bus.amb); } else g.connect(bus.amb);
  // Motor: zwei leicht verstimmte Sägezähne, tief gefiltert
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; lp.Q.value = 2;
  const m1 = a.createOscillator(); m1.type = 'sawtooth'; m1.frequency.value = 48;
  const m2 = a.createOscillator(); m2.type = 'sawtooth'; m2.frequency.value = 96.7;
  const mg = a.createGain(); mg.gain.value = 0.05;
  m1.connect(lp); m2.connect(lp); lp.connect(mg); mg.connect(g);
  // Schneidwalzen: Rauschen, im Takt der Messer „gehackt“
  const nz = a.createBufferSource(); nz.buffer = noiseBuf; nz.loop = true;
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.9;
  const chop = a.createGain(); chop.gain.value = 0;
  const lfo = a.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 14;
  const depth = a.createGain(); depth.gain.value = 0;
  lfo.connect(depth); depth.connect(chop.gain);
  nz.connect(bp); bp.connect(chop); chop.connect(g);
  [m1, m2, nz, lfo].forEach((n) => n.start());
  shredder = { g, pan, m1, m2, lp, mg, chop, depth, lfo, bp, load: 0 };
}
/** Karten in den Reißwolf: n Karten, Stärke 0..1 (vom Spieler laut, über Bänder leiser). */
export function shred(n = 1, strength = 1) {
  const a = ctx(); if (!a) return;
  makeShredder(); if (!shredder) return;
  const t = a.currentTime;
  const S = shredder;
  const dur = 0.55 + Math.min(1.7, Math.log10(n + 1) * 0.65);
  const k = Math.max(0.25, Math.min(1, strength));
  // Motor sackt unter Last ab und zieht wieder hoch
  for (const [o, base] of [[S.m1, 48], [S.m2, 96.7]]) {
    o.frequency.cancelScheduledValues(t);
    o.frequency.setTargetAtTime(base * 1.35, t, 0.04);
    o.frequency.setTargetAtTime(base * 1.05, t + 0.12, 0.12);
    o.frequency.setTargetAtTime(base * 1.3, t + dur * 0.7, 0.1);
    o.frequency.setTargetAtTime(base, t + dur + 0.1, 0.25);
  }
  S.lp.frequency.cancelScheduledValues(t);
  S.lp.frequency.setTargetAtTime(1100, t, 0.05); S.lp.frequency.setTargetAtTime(380, t + dur, 0.3);
  S.mg.gain.cancelScheduledValues(t);
  S.mg.gain.setTargetAtTime(0.09 * k, t, 0.03); S.mg.gain.setTargetAtTime(0.05, t + dur, 0.3);
  // Zerhacken: kräftig während die Karten durchlaufen
  S.depth.gain.cancelScheduledValues(t); S.chop.gain.cancelScheduledValues(t);
  S.chop.gain.setTargetAtTime(0.08 * k, t + 0.05, 0.03); S.chop.gain.setTargetAtTime(0, t + dur, 0.15);
  S.depth.gain.setTargetAtTime(0.06 * k, t + 0.05, 0.03); S.depth.gain.setTargetAtTime(0, t + dur, 0.15);
  S.lfo.frequency.setTargetAtTime(18 + Math.random() * 8, t, 0.05);
  S.bp.frequency.setTargetAtTime(1700 + Math.random() * 600, t, 0.05); S.bp.frequency.setTargetAtTime(1300, t + dur, 0.2);
  S.load = Math.max(S.load, dur + 0.3);
  // Papier reißt: kurze, trockene Knacker über die ganze Dauer
  const sp = spatial(shredPos, 30);
  const v = sp.g * k;
  if (v > 0.02) {
    const bursts = Math.min(14, 3 + Math.ceil(Math.sqrt(n) * 1.2));
    for (let i = 0; i < bursts; i++) {
      const at = t + 0.08 + (i / bursts) * dur * 0.85 + Math.random() * 0.05;
      noise(0.04 + Math.random() * 0.05, 0.11 * v, 'bandpass', 2200 + Math.random() * 3000, { at, q: 1.2, pan: sp.pan });
    }
    noise(0.18, 0.08 * v, 'highpass', 3500, { at: t + 0.05, sweep: -2500, pan: sp.pan }); // Einwurf „Ratsch“
    tone(62, dur * 0.8, 'square', 0.035 * v, 0, -14, { lp: 240, pan: sp.pan }); // Getriebe-Brummen
  }
}
function updateLoops() {
  if (!ac || !shredder) return;
  tickLoops();
  const t = ac.currentTime;
  const sp = spatial(shredPos, 26);
  const idle = 0.35; // Leerlauf-Brummen
  shredder.g.gain.setTargetAtTime(sp.g * (shredder.load > 0 ? 1 : idle), t, 0.08);
  if (shredder.pan) shredder.pan.pan.setTargetAtTime(sp.pan, t, 0.08);
}
let lastLoop = 0;
function tickLoops() {
  if (!ac || !shredder) return;
  const now = ac.currentTime;
  const dt = Math.min(0.5, now - (lastLoop || now)); lastLoop = now;
  if (shredder.load > 0) shredder.load -= dt;
}

// ---------- Raumklang des Ladens ----------
let roomOn = false;
export function startAmbience() {
  const a = ctx(); if (!a || roomOn) return;
  roomOn = true;
  makeShredder();
  // Lüftung: braunes Rauschen, dumpf
  const s = a.createBufferSource(); s.buffer = brownBuf; s.loop = true;
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
  const g = a.createGain(); g.gain.value = 0.05;
  s.connect(lp); lp.connect(g); g.connect(bus.amb); s.start();
  // Neonröhren: ganz leises 100-Hz-Summen mit Obertönen
  for (const [f, v] of [[100, 0.004], [200, 0.003], [300, 0.0015]]) {
    const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const og = a.createGain(); og.gain.value = v; o.connect(og); og.connect(bus.amb); o.start();
  }
}

// ---------- Musik (wird beim Spielen komponiert) ----------
// Ruhiger Lo-Fi-Groove: Pads, Bass, sanftes Schlagzeug und eine Melodie aus der Pentatonik.
// Jede Etage hat eigene Tonart, Tempo und Akkordfolge. Bei Serien und großen Treffern wird es dichter.
const STYLES = [
  { name: 'Erdgeschoss', bpm: 88, root: 57, prog: [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -3, 0, 4], [-2, 2, 5, 9]], scale: [0, 3, 5, 7, 10] },
  { name: '1. Stock', bpm: 94, root: 60, prog: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 2], [-5, -1, 2, 5]], scale: [0, 2, 4, 7, 9] },
  { name: '2. Stock', bpm: 98, root: 55, prog: [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [-2, 2, 5, 9]], scale: [0, 3, 5, 7, 10] },
  { name: '3. Stock', bpm: 104, root: 62, prog: [[0, 4, 7, 11], [2, 5, 9, 12], [-3, 0, 4, 7], [-5, -1, 2, 7]], scale: [0, 2, 4, 7, 9] },
  { name: 'Dachboden', bpm: 82, root: 52, prog: [[0, 3, 7, 10], [-2, 2, 5, 9], [-4, 0, 3, 7], [-5, -1, 2, 5]], scale: [0, 3, 5, 7, 10] },
];
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
let style = STYLES[0];
let musicOn = false, timer = null, nextT = 0, step = 0, bar = 0;
let intensity = 0, intensityTarget = 0;
let melodyIdx = 2;
let lastSched = 0;
let sendIn = null; // Echo für Melodie und Pads

function makeEcho() {
  const a = ac;
  sendIn = a.createGain(); sendIn.gain.value = 0.35;
  const d = a.createDelay(1); d.delayTime.value = (60 / style.bpm) * 0.75;
  const fb = a.createGain(); fb.gain.value = 0.32;
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
  sendIn.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(musicDuck);
  sendIn.userData = d;
}

export function setFloorMusic(i) {
  style = STYLES[Math.max(0, Math.min(STYLES.length - 1, i | 0))];
  if (sendIn) sendIn.userData.delayTime.value = (60 / style.bpm) * 0.75;
}
/** 0..1: Serien und Treffer machen die Musik dichter. Fällt von selbst wieder ab. */
export function excite(v) { intensityTarget = Math.max(intensityTarget, Math.min(1, v)); }
/** Musik kurz leiser, damit eine Fanfare durchkommt. */
export function duck(depth = 0.3, secs = 2) {
  if (!ac || !musicDuck) return;
  const t = ac.currentTime;
  musicDuck.gain.cancelScheduledValues(t);
  musicDuck.gain.setTargetAtTime(depth, t, 0.05);
  musicDuck.gain.setTargetAtTime(1, t + secs, 0.6);
}

export function startMusic() {
  if (musicOn || settings.music <= 0) return;
  const a = ctx(); if (!a) return;
  musicOn = true;
  if (!sendIn) makeEcho();
  startAmbience();
  nextT = a.currentTime + 0.15; step = 0; bar = 0;
  timer = setInterval(schedule, 50); // zusätzlich zu jedem Bild (setListener)
}

function schedule() {
  if (!ac) return;
  if (ac.state !== 'running') return;
  const now = ac.currentTime;
  if (nextT < now - 0.5) nextT = now + 0.05; // nach einer Pause nicht nachholen
  const dt = Math.min(0.5, Math.max(0, now - lastSched)); lastSched = now;
  intensityTarget = Math.max(0, intensityTarget - dt * 0.06); // nach ~15 s wieder ruhig
  intensity += (intensityTarget - intensity) * Math.min(1, dt * 0.8);
  const sixteenth = 60 / style.bpm / 4;
  // Vorlauf: auch bei ruckelnden Bildern (schwache Rechner) keine Lücken
  while (nextT < now + 0.4) {
    playStep(step, nextT, sixteenth);
    nextT += sixteenth;
    if (++step >= 16) { step = 0; bar++; }
  }
}

function playStep(s, t, six) {
  const swing = s % 2 ? six * 0.18 : 0;
  const at = t + swing;
  const phrase = Math.floor(bar / 8) % 4;
  const breakdown = phrase === 3 && bar % 8 < 4; // alle 32 Takte: kurz nur Pads und Melodie
  const chord = style.prog[Math.floor(bar / 2) % style.prog.length];
  const root = style.root;
  const o = { bus: 'music', at };
  // Pads: ein Akkord alle zwei Takte, weich ein- und ausgeblendet
  if (s === 0 && bar % 2 === 0) {
    const len = six * 32;
    for (const iv of chord) {
      tone(mtof(root + iv), len, 'triangle', 0.022, 0, 0, { ...o, attack: 0.6, lp: 900, detune: -7, send: true });
      tone(mtof(root + iv), len, 'sawtooth', 0.007, 0, 0, { ...o, attack: 0.8, lp: 700, detune: 8 });
    }
  }
  // Bass
  const bassPat = intensity > 0.5 ? [0, 3, 6, 8, 10, 14] : [0, 6, 10];
  if (!breakdown && bassPat.includes(s)) {
    const n = root - 24 + chord[0] + (s === 10 && Math.random() < 0.4 ? 7 : 0);
    tone(mtof(n), six * 2.2, 'triangle', 0.09, 0, 0, { ...o, lp: 400 });
    tone(mtof(n), six * 2, 'sine', 0.07, 0, 0, o);
  }
  // Schlagzeug
  if (!breakdown) {
    if (s === 0 || s === 8 || (s === 10 && intensity > 0.35) || (s === 7 && Math.random() < 0.15)) {
      tone(110, 0.32, 'sine', 0.16, 0, -70, o); // Kick
    }
    if (s === 4 || s === 12) { noise(0.16, 0.05, 'bandpass', 1800, { ...o, q: 0.8 }); noise(0.07, 0.035, 'highpass', 5000, o); } // Snare/Clap
    const hat = intensity > 0.45 ? true : s % 2 === 0;
    if (hat) noise(s % 4 === 2 ? 0.06 : 0.03, (s % 4 === 2 ? 0.03 : 0.018) * (0.7 + intensity * 0.6), 'highpass', 7500, o);
  } else if (s === 0) noise(1.2, 0.015, 'highpass', 3000, { ...o, sweep: 5000 });
  // Melodie: Zufallsspaziergang auf der Tonleiter, Dichte nach Stimmung
  const dens = 0.16 + intensity * 0.35 + (breakdown ? 0.1 : 0);
  const onBeat = s % 2 === 0;
  if ((onBeat ? Math.random() < dens : Math.random() < dens * 0.25) && bar % 8 !== 7) {
    melodyIdx += [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)];
    melodyIdx = Math.max(0, Math.min(9, melodyIdx));
    const sc = style.scale;
    const n = root + 12 + sc[melodyIdx % sc.length] + 12 * Math.floor(melodyIdx / sc.length);
    tone(mtof(n), six * (onBeat ? 2.5 : 1.5), 'triangle', 0.035, 0, 0, { ...o, send: true, lp: 2600 });
    tone(mtof(n) * 2, six * 1.2, 'sine', 0.008, 0, 0, o); // Glöckchen-Oberton
  }
  // Höhepunkt: funkelnde Arpeggios bei großer Aufregung
  if (intensity > 0.7 && s % 2 === 1) {
    const iv = chord[(s >> 1) % chord.length];
    tone(mtof(root + 24 + iv), six * 1.4, 'square', 0.008 * intensity, 0, 0, { ...o, lp: 3500, send: true });
  }
}

/** Beim Spielstart (nach dem ersten Klick): Raumklang und Musik an. */
export function startAudio() { wanted = true; if (!ctx()) return; unlock(); startAmbience(); startMusic(); }

// ---------- Ladenkatze schnurrt ----------
// Echtes Schnurren: tiefes Brummen (~25 Stöße pro Sekunde) beim Ein- und Ausatmen, ausatmen etwas lauter.
// Mittlere Frequenzen dazu, damit man es auch über Tablet-Lautsprecher hört. Streichelt man weiter,
// schnurrt sie einfach länger, statt dass sich mehrere Schnurrer überlagern.
let purrUntil = 0;
export function purr(secs = 3.2, vol = 0.22) {
  const a = ctx(); if (!a) return;
  const now = a.currentTime;
  let t = Math.max(now + 0.02, purrUntil);
  const end = now + secs;
  if (end <= purrUntil - 0.6) return; // läuft noch lang genug
  // Atemzüge: je ~0,75 s ein, 0,9 s aus, kurze Pause dazwischen
  while (t < end) {
    for (const [len, k, rate] of [[0.75, 0.7, 23], [0.9, 1, 26]]) {
      if (t >= end + 0.3) break;
      purrBreath(a, t, len, vol * k, rate + Math.random() * 2);
      t += len + 0.08;
    }
  }
  purrUntil = t;
}
function purrBreath(a, t, len, vol, rate) {
  // Grundschwingung: Sägezahn in Schnurr-Rate, gefiltert (Kehle)
  const saw = a.createOscillator(); saw.type = 'sawtooth'; saw.frequency.setValueAtTime(rate, t);
  saw.frequency.linearRampToValueAtTime(rate * 0.92, t + len);
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 3;
  // Rauschen für den „Luft“-Anteil, im selben Takt gepulst
  const nz = a.createBufferSource(); nz.buffer = noiseBuf;
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 260; bp.Q.value = 0.8;
  const pulse = a.createGain(); pulse.gain.value = 0.5;
  const lfo = a.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = rate;
  const depth = a.createGain(); depth.gain.value = 0.5;
  lfo.connect(depth); depth.connect(pulse.gain);
  const env = a.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(vol, t + len * 0.25);
  env.gain.setValueAtTime(vol, t + len * 0.7);
  env.gain.linearRampToValueAtTime(0.0001, t + len);
  const sg = a.createGain(); sg.gain.value = 0.55;
  saw.connect(lp); lp.connect(sg); sg.connect(pulse);
  const ng = a.createGain(); ng.gain.value = 0.9;
  nz.connect(bp); bp.connect(ng); ng.connect(pulse);
  pulse.connect(env); env.connect(bus.sfx);
  for (const n of [saw, lfo]) { n.start(t); n.stop(t + len + 0.05); }
  nz.start(t, Math.random() * 1.2); nz.stop(t + len + 0.05);
}

export function stopMusic() { musicOn = false; clearInterval(timer); timer = null; }
export const musicName = () => style.name;
