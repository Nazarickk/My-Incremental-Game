// Menüs und HUD passen sich der Fenster- und Bildschirmgröße an.
// Setzt die CSS-Variable --ui (Zoom-Faktor aller Leisten und Menüs, siehe src/index.html):
// - 1 zwischen ca. 1440 × 860 und 1920 × 1080 (so war das Spiel bisher gebaut),
// - darüber größer (1440p ≈ 1,33, 4K = 2), damit die Schrift auf großen Bildschirmen nicht winzig wird,
// - darunter kleiner bis UI_MIN, damit alles in kleine Fenster passt.
// Auf kleinen Fenstern und Handys stellen die Media-Queries in src/index.html zusätzlich das Layout um
// (Menüs bildschirmfüllend, schmalere Spalten, Etagen-Leiste unter dem Geld).
// Elemente mit `zoom` rechnen vw/vh mit dem Zoom um; deshalb nutzt das CSS --uw/--uh (Fenstergröße geteilt durch --ui).
export const UI_MIN = 0.7;
export const UI_MAX = 2;

// Touch-Geräte (Handy, Tablet, siehe src/touch.js): Finger brauchen größere Ziele als die Maus, und Tablets
// hält man näher als einen Monitor. Deshalb dort eine eigene Kurve: 1 bei ca. 1000 × 640 (kleines Tablet quer),
// größere Tablets bis 1,4, Handys bis UI_MIN. Gerechnet mit kurzer und langer Seite, damit hochkant gleich groß wie quer.
let touchMode = false;
export function setTouchScale(on) { touchMode = on; last = ''; applyUiScale(); }

export function uiScale(w, h) {
  if (touchMode) return Math.max(UI_MIN, Math.min(1.4, Math.max(w, h) / 1000, Math.min(w, h) / 640));
  const fit = Math.min(w / 1440, h / 860);
  if (fit < 1) return Math.max(UI_MIN, fit);
  return Math.min(UI_MAX, Math.max(1, Math.min(w / 1920, h / 1080)));
}

let last = '';
export function applyUiScale() {
  const w = window.innerWidth, h = window.innerHeight;
  const s = Math.round(uiScale(w, h) * 100) / 100;
  const key = `${w}x${h}@${s}`;
  if (key === last) return s;
  last = key;
  // Auf body: im eingebetteten Build (F12) ist body das Spielfenster.
  const b = document.body;
  b.style.setProperty('--ui', String(s));
  // Fenstergröße in gezoomten Pixeln: für Menüs, die das Fenster füllen sollen (vw/vh würden mitgezoomt).
  b.style.setProperty('--uw', `${(w / s).toFixed(1)}px`);
  b.style.setProperty('--uh', `${(h / s).toFixed(1)}px`);
  // Kompaktes Layout: Menüs bildschirmfüllend, Etagen-Leiste unter dem Geld (Handy, kleine Fenster).
  b.classList.toggle('ui-compact', w < 760 || h < 560);
  b.classList.toggle('ui-narrow', w < 700);
  return s;
}

export function initUiScale() {
  applyUiScale();
  window.addEventListener('resize', applyUiScale);
  window.visualViewport?.addEventListener?.('resize', applyUiScale);
}
