// Ton und Musik: alles wird im Browser mit WebAudio erzeugt (keine Dateien, kein Netz).
// Läuft dadurch offline, im Artifact und im Playtester-Fenster unter dessen CSP.
//
// Aufbau: Quelle → Bus (Effekte / Musik / Umgebung) → Gesamt → Kompressor → Lautsprecher.
// Weltgeräusche (Reißwolf, Helfer) werden nach Abstand leiser und links/rechts verteilt.
//
// Zwei Ausgabewege (Reiter „Ton“): „PC-Audio“ spielt WebAudio direkt ab (wie immer). „Handy-Audio“ rechnet jeden
// Ton vorab mit einem OfflineAudioContext aus, macht daraus eine WAV-Datei und spielt die über <audio>-Elemente ab.
// Grund: Im Samsung-Browser auf Tablets bleibt WebAudio stumm, normale Audiodateien klingen aber.

const KEY = 'tcg-audio';
const DEF = { master: 0.8, sfx: 0.9, music: 0.45, amb: 0.6, muted: false, route: 'auto' };
export const settings = { ...DEF };
try { Object.assign(settings, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* egal */ }
if (!['auto', 'pc', 'handy'].includes(settings.route)) settings.route = 'auto';
function saveSettings() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* egal */ } }

let ac = null;
let out = null; // Gesamt-Lautstärke
const bus = {};
let noiseBuf = null, brownBuf = null;
let musicDuck = null;
let comp = null; // letzter Knoten vor der Ausgabe

// ---------- Ausgabeweg ----------
const UA = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
export const SAMSUNG = /SamsungBrowser/i.test(UA);
const OAC = typeof window !== 'undefined' ? window.OfflineAudioContext || window.webkitOfflineAudioContext : null;
/** 'pc' = WebAudio direkt, 'handy' = vorab berechnete Audiodateien. Automatisch: Handy-Audio nur im Samsung-Browser. */
export function routeNow() {
  if (!OAC || typeof document === 'undefined') return 'pc';
  return settings.route === 'handy' || (settings.route === 'auto' && SAMSUNG) ? 'handy' : 'pc';
}
const handy = () => !rendering && routeNow() === 'handy';

// Kurze stille WAV-Datei (einmal erzeugt): zum Freischalten der <audio>-Elemente beim ersten Antippen.
let silentUrl = null;
function silentWav() {
  if (silentUrl || typeof Blob === 'undefined' || !URL.createObjectURL) return silentUrl;
  const n = 800, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
  const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  silentUrl = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  return silentUrl;
}
let htmlUnlocked = false;
function htmlUnlock() {
  if (htmlUnlocked) return;
  htmlUnlocked = true;
  try { const url = silentWav(); if (!url) return; const el = newEl(); el.src = url; el.play().catch(() => {}); } catch (e) { /* egal */ }
}
function newEl() { const el = document.createElement('audio'); el.setAttribute('playsinline', ''); el.preload = 'auto'; return el; }

function makeBuffers(a) {
  const len = a.sampleRate * 2;
  noiseBuf = a.createBuffer(1, len, a.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  brownBuf = a.createBuffer(1, len, a.sampleRate);
  const b = brownBuf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; b[i] = last * 3.5; }
  // Übergang am Schleifenende glätten
  for (let i = 0; i < 2000; i++) { const k = i / 2000; b[len - 2000 + i] = b[len - 2000 + i] * (1 - k) + b[i] * k; }
}

function build() {
  // Erst nach einer echten Eingabe anlegen: so startet der AudioContext gleich „running“ statt „suspended“.
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; return; }
  comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  comp.connect(ac.destination);
  out = ac.createGain(); out.connect(comp);
  for (const k of ['sfx', 'music', 'amb']) { bus[k] = ac.createGain(); bus[k].connect(out); }
  // Musik hat einen eigenen „Ducker“, damit große Treffer kurz durchkommen
  musicDuck = ac.createGain(); musicDuck.connect(bus.music);
  applyVolumes();
  // Rauschen einmal erzeugen und für alle Geräusche wiederverwenden
  if (!noiseBuf) makeBuffers(ac);
}

/** AudioContext holen (startet ihn beim ersten Mal; Browser erlauben Ton erst nach einer Eingabe). */
export function ctx() {
  if (rendering) return ac;
  if (routeNow() === 'handy') return null;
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
  htmlUnlock();
  if (routeNow() === 'handy') { primeEls(); if (wanted) fileStart(); return; }
  const fresh = !ac;
  const a = ctx(); if (!a || a.state === 'closed') return;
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
  if (ac.state === 'suspended' || ac.state === 'interrupted') { ac.resume().catch(() => {}); return; }
  if (stuck && rebuilds < 3) { rebuilds++; rebuild(); }
}
function rebuild() {
  const old = ac;
  stopMusic();
  ac = null; out = null; comp = null; shredder = null; roomOn = false; sendIn = null; musicDuck = null; unlocked = false;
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
  if (routeNow() === 'handy') return fileErr ? 'blocked' : gestured ? 'running' : 'off';
  if (!ac) return 'off';
  if (ac.state !== 'running') return 'blocked';
  return 'running';
}
/** Kurzer Bericht für den Reiter „Ton“, damit man am Gerät sieht, wo es hakt. */
export function diag() {
  const br = SAMSUNG ? 'Samsung Internet' : /Firefox/.test(UA) ? 'Firefox' : /Edg\//.test(UA) ? 'Edge' : /Chrome/.test(UA) ? 'Chrome' : /Safari/.test(UA) ? 'Safari' : 'Browser';
  if (routeNow() === 'handy') {
    const L = Object.values(loops);
    return `${br} · Handy-Audio · ${fileOn ? 'läuft' : gestured ? 'bereit' : 'wartet auf Antippen'} · ${cache.size} Töne berechnet`
      + ` · Schleifen ${L.filter((x) => x.url && !x.el.paused).length}/3`
      + (fileErr ? ` · Fehler: ${fileErr}` : '');
  }
  const st = { running: 'läuft', suspended: 'angehalten', interrupted: 'unterbrochen', closed: 'geschlossen' };
  return `${br} · PC-Audio · ${ac ? st[ac.state] || ac.state : 'noch nicht gestartet'}`
    + (ac ? ` · ${ac.sampleRate} Hz · Uhr ${ac.currentTime.toFixed(1)} s` : '')
    + (!OAC ? ' · Handy-Audio nicht möglich' : '');
}
/** Ausgabeweg umschalten, ohne neu zu laden. */
export function setRoute(r) {
  const before = routeNow();
  settings.route = ['auto', 'pc', 'handy'].includes(r) ? r : 'auto';
  saveSettings();
  const now = routeNow();
  if (now === before) return;
  if (now === 'handy') {
    if (ac) {
      const old = ac;
      stopMusic();
      ac = null; out = null; comp = null; shredder = null; roomOn = false; sendIn = null; musicDuck = null; unlocked = false;
      for (const k of Object.keys(bus)) delete bus[k];
      try { old.close(); } catch (e) { /* egal */ }
    }
    primeEls();
    if (wanted) fileStart();
  } else {
    fileStop();
    if (wanted) startAudio();
  }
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
  if (!ac || rendering) { fileTick(true); return; }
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
    if (document.hidden) { for (const L of Object.values(loops)) L.el.pause(); } else if (fileOn) for (const L of Object.values(loops)) if (L.url) L.el.play().catch(() => {});
    if (!ac) return;
    if (document.hidden) ac.suspend(); else ac.resume();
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
  if (handy()) { fileQueue('t', [freq, dur, type, vol, delay, slide, o]); return; }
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
  if (handy()) { fileQueue('n', [dur, vol, type, freq, o]); return; }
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
export function setListener(x, z, yaw) { ear.x = x; ear.z = z; ear.yaw = yaw; fileTick(); watchdog(); updateLoops(); if (musicOn) schedule(); }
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
  if (handy()) { fileShred(n, strength); return; }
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
  if (fileOn) fileMusic();
  if (sendIn) sendIn.userData.delayTime.value = (60 / style.bpm) * 0.75;
}
let tempo = 1;
/** Musik schneller spielen (MADNESS). Nur die laufend erzeugte Musik; die fertige Schleife am Handy bleibt, wie sie ist. */
export function setTempo(v) { tempo = v; }
/** 0..1: Serien und Treffer machen die Musik dichter. Fällt von selbst wieder ab. */
export function excite(v) { intensityTarget = Math.max(intensityTarget, Math.min(1, v)); }
/** Musik kurz leiser, damit eine Fanfare durchkommt. */
export function duck(depth = 0.3, secs = 2) {
  if (routeNow() === 'handy') { duckDepth = depth; duckUntil = performance.now() + secs * 1000; return; }
  if (!ac || !musicDuck) return;
  const t = ac.currentTime;
  musicDuck.gain.cancelScheduledValues(t);
  musicDuck.gain.setTargetAtTime(depth, t, 0.05);
  musicDuck.gain.setTargetAtTime(1, t + secs, 0.6);
}

export function startMusic() {
  if (routeNow() === 'handy') { if (fileOn) fileMusic(); return; }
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
  const sixteenth = 60 / (style.bpm * tempo) / 4;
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
export function startAudio() {
  wanted = true;
  if (routeNow() === 'handy') { if (gestured) { primeEls(); fileStart(); } return; }
  if (!ctx()) return; unlock(); startAmbience(); startMusic(); }

// ---------- Ladenkatze schnurrt ----------
// Echtes Schnurren: tiefes Brummen (~25 Stöße pro Sekunde) beim Ein- und Ausatmen, ausatmen etwas lauter.
// Mittlere Frequenzen dazu, damit man es auch über Tablet-Lautsprecher hört. Streichelt man weiter,
// schnurrt sie einfach länger, statt dass sich mehrere Schnurrer überlagern.
let purrUntil = 0;
export function purr(secs = 3.2, vol = 0.22) {
  if (handy()) { filePurr(secs, vol); return; }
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

// ---------- Handy-Audio: Töne vorab berechnen und als Audiodateien abspielen ----------
// Jeder Ton wird mit denselben Bausteinen wie oben gebaut, aber in einem OfflineAudioContext. Dafür werden die
// globalen Knoten (ac, Busse, Echo, Reißwolf) kurz auf den Offline-Kontext umgebogen. Das Ergebnis wird WAV und
// läuft über <audio>. Gleiche Töne werden zwischengespeichert. Musik, Raumklang und Reißwolf laufen als Schleifen.
let rendering = false;
let fileOn = false, fileErr = '';
const FSR = 22050;
function offline(len, fn, channels = 2) {
  const oc = new OAC(channels, Math.max(64, Math.ceil(len * FSR)), FSR);
  const saved = [ac, out, musicDuck, sendIn, shredder, roomOn, { ...bus }];
  ac = oc; out = oc.createGain(); out.connect(oc.destination);
  for (const k of ['sfx', 'music', 'amb']) { bus[k] = oc.createGain(); bus[k].connect(out); }
  musicDuck = oc.createGain(); musicDuck.connect(bus.music);
  sendIn = null; shredder = null; roomOn = false;
  if (!noiseBuf) makeBuffers(oc);
  rendering = true;
  try { fn(oc); } finally {
    rendering = false;
    [ac, out, musicDuck, sendIn, shredder, roomOn] = saved;
    for (const k of Object.keys(bus)) delete bus[k];
    Object.assign(bus, saved[6]);
  }
  return oc.startRendering();
}
/** AudioBuffer → WAV-Datei (16 Bit). Mit loopLen wird der Nachhall ans Schleifenende vorne untergemischt. */
function wavUrl(buf, loopLen = 0) {
  const ch = buf.numberOfChannels;
  const d = [];
  for (let c = 0; c < ch; c++) d.push(buf.getChannelData(c));
  let n = buf.length;
  if (loopLen) {
    const L = Math.min(n, Math.round(loopLen * buf.sampleRate));
    for (let c = 0; c < ch; c++) { const x = d[c]; for (let i = L; i < n; i++) x[(i - L) % L] += x[i]; }
    n = L;
  } else {
    // Stille am Ende abschneiden
    let last = 0;
    for (let c = 0; c < ch; c++) { const x = d[c]; for (let i = n - 1; i > last; i--) if (Math.abs(x[i]) > 0.0005) { last = i; break; } }
    n = Math.min(n, last + 200);
  }
  const ab = new ArrayBuffer(44 + n * ch * 2), v = new DataView(ab);
  const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, ch, true); v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * ch * 2, true);
  v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * ch * 2, true);
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const x = Math.max(-1, Math.min(1, d[c][i])); v.setInt16(o, x * 32767, true); o += 2; }
  return URL.createObjectURL(new Blob([ab], { type: 'audio/wav' }));
}

// Spieler für kurze Töne (reihum) und je einer für jede Schleife
const POOL = 12;
const pool = [];
let poolI = 0;
const loops = {};
function loopEl(name) { if (!loops[name]) { loops[name] = { el: newEl(), key: null, url: null, vol: -1 }; loops[name].el.loop = true; } return loops[name]; }
let primed = false;
/** Beim Antippen: alle <audio>-Elemente einmal starten, damit sie später ohne Antippen spielen dürfen. */
function primeEls() {
  if (primed) return;
  const url = silentWav(); if (!url) return;
  primed = true;
  for (let i = 0; i < POOL; i++) { if (!pool[i]) pool[i] = newEl(); pool[i].src = url; pool[i].play().catch(() => {}); }
  for (const n of ['room', 'shred', 'music']) { const L = loopEl(n); if (!L.url) { L.el.src = url; L.el.play().catch(() => {}); } }
}
function playOnce(url, v) {
  if (hiddenNow || v <= 0.002) return;
  let el = pool[poolI];
  if (!el) el = pool[poolI] = newEl();
  poolI = (poolI + 1) % POOL;
  el.loop = false; el.src = url; el.volume = Math.max(0, Math.min(1, v));
  el.play().catch(() => {});
}
const lvl = (k) => (settings.muted ? 0 : settings.master * settings[k]);

// Kurze Töne: alles, was in einem Durchlauf aufgerufen wird (z. B. die vier Töne von sfx.buy), wird ein Klang.
let batch = null;
const cache = new Map();
let lastBatchKey = '', lastBatchAt = 0;
const sig = (x) => (typeof x === 'number' ? +x.toPrecision(2) : x && typeof x === 'object' ? (Array.isArray(x) ? x.map(sig) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, sig(v)]))) : x);
function remember(key, p) {
  cache.set(key, p);
  p.catch((e) => { fileErr = String((e && e.message) || e); cache.delete(key); });
  if (cache.size > 160) {
    const [k0, p0] = cache.entries().next().value;
    cache.delete(k0);
    p0.then((u) => setTimeout(() => URL.revokeObjectURL(u), 8000), () => {});
  }
  return p;
}
function fileQueue(kind, args) {
  if (!gestured || hiddenNow || settings.muted) return;
  if (!batch) { batch = []; queueMicrotask(flushBatch); }
  batch.push([kind, args]);
}
function flushBatch() {
  const b = batch; batch = null;
  if (!b || !b.length) return;
  const key = JSON.stringify(sig(b));
  const now = performance.now();
  if (key === lastBatchKey && now - lastBatchAt < 40) return;
  lastBatchKey = key; lastBatchAt = now;
  let p = cache.get(key);
  if (!p) {
    let len = 0;
    for (const [k, a] of b) {
      len = Math.max(len, k === 't' ? (a[4] || 0) + Math.max(a[1] || 0, (a[6] && a[6].attack) || 0) : ((a[4] && a[4].delay) || 0) + (a[0] || 0));
    }
    try {
      p = remember(key, offline(len + 0.12, () => { for (const [k, a] of b) (k === 't' ? tone : noise)(...a); }).then((buf) => wavUrl(buf)));
    } catch (e) { fileErr = String((e && e.message) || e); return; }
  }
  const busK = b.some(([k, a]) => (k === 't' ? a[6] : a[4])?.bus === 'amb') ? 'amb' : 'sfx';
  p.then((url) => playOnce(url, lvl(busK)), () => {});
}

function fileStart() {
  if (!OAC || fileOn || !gestured) return;
  fileOn = true; fileErr = '';
  setLoop('room', 'room', () => offline(9, () => startAmbience()).then((b) => wavUrl(b, 8)));
  setLoop('shred', 'shred', () => offline(5, () => { makeShredder(); if (shredder) shredder.g.gain.value = 1; }).then((b) => wavUrl(b, 4)));
  fileMusic();
  fileTick(true);
}
function fileStop() {
  fileOn = false;
  for (const L of Object.values(loops)) L.el.pause();
}
function setLoop(name, key, make) {
  const L = loopEl(name);
  if (L.key === key) { if (L.url && fileOn && !hiddenNow) L.el.play().catch(() => {}); return; }
  L.key = key;
  let p;
  try { p = make(); } catch (e) { fileErr = String((e && e.message) || e); return; }
  p.then((url) => {
    if (L.key !== key) { URL.revokeObjectURL(url); return; }
    const old = L.url;
    L.url = url; L.el.loop = true; L.el.src = url; L.vol = -1;
    fileTick(true);
    if (fileOn && !hiddenNow) L.el.play().catch(() => {});
    if (old) setTimeout(() => URL.revokeObjectURL(old), 3000);
  }, (e) => { fileErr = String((e && e.message) || e); L.key = null; });
}
// Musik: 16 Takte des Etagen-Stils am Stück berechnen und als Schleife spielen
function fileMusic() {
  if (!fileOn || settings.music <= 0) return;
  const s = style;
  const six = 60 / s.bpm / 4;
  const loopLen = 16 * 16 * six;
  setLoop('music', 'music:' + s.name, () => offline(loopLen + 4, () => {
    const keep = [style, bar, intensity, melodyIdx];
    try {
      style = s; intensity = 0.3; melodyIdx = 2;
      makeEcho();
      let t = 0;
      for (bar = 0; bar < 16; bar++) for (let k = 0; k < 16; k++) { playStep(k, t, six); t += six; }
    } finally { [style, bar, intensity, melodyIdx] = keep; }
  }, 1).then((b) => wavUrl(b, loopLen)));
}
let duckDepth = 1, duckUntil = 0, duckF = 1, lastTick = 0, lastRetry = 0;
function setLoopVol(n, v) {
  const L = loops[n]; if (!L || !L.url) return;
  v = Math.max(0, Math.min(1, v));
  if (Math.abs(L.vol - v) < 0.008) return;
  L.vol = v; L.el.volume = v;
}
/** Jedes Bild: Lautstärke der Schleifen (Regler, Abstand zum Reißwolf, Ducking). */
function fileTick(force) {
  if (!fileOn) return;
  const now = performance.now();
  const dt = Math.min(0.2, (now - (lastTick || now)) / 1000); lastTick = now;
  if (now < duckUntil) duckF = duckDepth; else duckF += (1 - duckF) * Math.min(1, dt * 2.5);
  setLoopVol('music', lvl('music') * 0.85 * duckF);
  setLoopVol('room', lvl('amb'));
  setLoopVol('shred', lvl('amb') * spatial(shredPos, 26).g * 0.35);
  // Hängt eine Schleife (z. B. nach dem Wechsel der Ausgabe), alle paar Sekunden neu anstoßen
  if ((force || now - lastRetry > 3000) && !hiddenNow) {
    lastRetry = now;
    for (const L of Object.values(loops)) if (L.url && L.el.paused) L.el.play().catch(() => {});
  }
}
function fileShred(n, strength) {
  if (!fileOn || settings.muted) return;
  const v = spatial(shredPos, 30).g;
  if (v < 0.02) return;
  const nb = n <= 1 ? 1 : n <= 4 ? 3 : n <= 15 ? 10 : n <= 60 ? 30 : 100;
  const k = Math.max(0.25, Math.min(1, strength));
  const kb = k > 0.7 ? 1 : k > 0.4 ? 0.5 : 0.25;
  const key = `shred:${nb}:${kb}`;
  let p = cache.get(key);
  if (!p) {
    const dur = 0.55 + Math.min(1.7, Math.log10(nb + 1) * 0.65);
    try {
      p = remember(key, offline(dur + 1.2, () => {
        const pos = shredPos; shredPos = null;
        try {
          makeShredder(); if (!shredder) return;
          shred(nb, kb);
          shredder.g.gain.setValueAtTime(1, 0); shredder.g.gain.setValueAtTime(1, dur + 0.4);
          shredder.g.gain.linearRampToValueAtTime(0, dur + 1.1);
        } finally { shredPos = pos; }
      }).then((b) => wavUrl(b)));
    } catch (e) { fileErr = String((e && e.message) || e); return; }
  }
  p.then((url) => playOnce(url, lvl('amb') * v), () => {});
}
let purrWall = 0;
function filePurr(secs, vol) {
  if (!gestured || settings.muted) return;
  const now = performance.now();
  if (now < purrWall - 600) return; // schnurrt noch
  purrWall = now + secs * 1000;
  const key = `purr:${secs}:${vol}`;
  let p = cache.get(key);
  if (!p) {
    try {
      p = remember(key, offline(secs + 1.2, () => { const keep = purrUntil; purrUntil = 0; try { purr(secs, vol); } finally { purrUntil = keep; } }).then((b) => wavUrl(b)));
    } catch (e) { fileErr = String((e && e.message) || e); return; }
  }
  p.then((url) => playOnce(url, lvl('sfx')), () => {});
}
/** Für Tests: die fertigen Schleifen-Dateien. */
export const handyLoops = () => Object.fromEntries(Object.entries(loops).map(([k, L]) => [k, { url: L.url, paused: L.el.paused, vol: L.vol }]));
