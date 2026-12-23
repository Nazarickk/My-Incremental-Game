// Aufreiß-Erlebnis: Karten werden ausgeteilt und einzeln umgedreht, die letzte Karte lädt sich
// sichtbar auf (Farbe steigt Stufe für Stufe) und dreht sich dann mit einem Highlight um, das zur
// Stufe des Treffers passt. Dazu: Geldzähler, Rekorde, „Glücksdruck“ (Mythic-Garantie) und Combo.
//
// Stufen (tierOf):
// 0 normal (eine gewöhnliche Rare) · 1 GUTER ZUG (Foil-Rare, zwei Rares, sehr gute Rare)
// 2 MYTHIC · 3 EPISCH (Foil-Mythic, begehrte Mythic, zwei Mythics) · 4 LEGENDÄR (Special Art)
// 5 JACKPOT (Götterpack, zwei Special Arts, Special Art einer Mythic)
import { cardName, fmtMoney, RARITY } from './state.js';
import { CARDS, cardEl, cardBackUrl } from './cards.js';
import { addFx, raysNode } from './cardfx.js';
import { tone, noise } from './ui.js';
import { duck, excite } from './audio.js';

export const TIERS = [
  { name: '', color: '#ffffff', glow: 'rgba(255,255,255,.6)' },
  { name: 'GUTER ZUG!', color: '#ffcf40', glow: 'rgba(255,207,64,.9)' },
  { name: 'MYTHIC!', color: '#ff7a1a', glow: 'rgba(255,122,26,.95)' },
  { name: 'EPISCH!', color: '#c23bff', glow: 'rgba(194,59,255,.95)' },
  { name: 'LEGENDÄR!', color: '#ff5df0', glow: 'rgba(255,93,240,1)' },
  { name: 'JACKPOT!', color: '#ffe066', glow: 'rgba(255,224,102,1)' },
];
// Farben, durch die sich die verdeckte letzte Karte auflädt (Stufe 0 bis 5)
const CHARGE = ['#9fb3c8', '#ffcf40', '#ff7a1a', '#c23bff', '#ff5df0', '#ffe066'];

export function tierOf(cards, s = {}) {
  const S = cards.filter((c) => c.r === 'S' && !c.k);
  const X = cards.filter((c) => c.r === 'S' && c.k); // weitere Sonderdrucke: kleineres Highlight
  const M = cards.filter((c) => c.r === 'M');
  const R = cards.filter((c) => c.r === 'R');
  if (cards.god || S.length >= 2 || S.some((c) => c.foil || CARDS[c.id].r === 'M')) return 5;
  if (S.length) return 4;
  if (M.length >= 2 || M.some((c) => c.foil || CARDS[c.id].vm >= 2.5)) return 3;
  if (M.length || X.some((c) => CARDS[c.id].r === 'M' || CARDS[c.id].r === 'R')) return 2;
  if (X.length) return 1;
  // obere ~10 % der Rare-Preisspanne; Etagen-Wertfaktor mitrechnen, sonst wäre ab dem 1. Stock jede Rare „gut“
  const rareTop = RARITY.R.base * (s.rareMult || 1) * (s.floorValue || 1) * (s.boosterValue || 1) * 1.29;
  if (R.length >= 2 || R.some((c) => c.foil || c.v >= rareTop)) return 1;
  return 0;
}

// ---------- Töne ----------
const snd = {
  deal: () => noise(0.06, 0.05, 'highpass', 3000),
  flip: (i) => tone(700 + i * 55, 0.035, 'square', 0.018),
  charge: (k) => { tone(220 * Math.pow(2, k / 3), 0.32, 'sawtooth', 0.035, 0, 220 * Math.pow(2, k / 3)); noise(0.3, 0.03 + k * 0.01, 'bandpass', 900 + k * 500); },
  tease: () => { tone(520, 0.45, 'triangle', 0.06, 0, -300); tone(260, 0.5, 'sine', 0.05, 0.05, -120); },
  boom: (v = 0.2) => { tone(70, 0.7, 'sine', v, 0, -40); noise(0.4, v * 0.5, 'lowpass', 400); },
  chord: (root, type = 'triangle', vol = 0.05, dur = 0.6) => [0, 4, 7, 12].forEach((s, i) => tone(root * Math.pow(2, s / 12), dur, type, vol, i * 0.05)),
  coinTick: (i) => tone(1500 + (i % 5) * 120, 0.03, 'square', 0.015),
  bells: (n, d = 0.07) => { for (let i = 0; i < n; i++) tone(i % 2 ? 1568 : 2093, 0.12, 'square', 0.03, i * d); },
};
function fanfare(t) {
  // Musik macht Platz für die Fanfare und wird danach eine Weile lebhafter
  if (t >= 1) { duck(t >= 4 ? 0.15 : 0.35, 0.8 + t * 0.5); excite(0.3 + t * 0.15); }
  if (t === 1) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.06, i * 0.06));
  if (t === 2) { snd.boom(0.16); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.25, 'square', 0.04, i * 0.06)); }
  if (t === 3) { snd.boom(0.22); snd.chord(330, 'sawtooth', 0.035, 1.1); [659, 784, 988, 1319, 1568, 1976].forEach((f, i) => tone(f, 0.3, 'square', 0.035, 0.15 + i * 0.06)); }
  if (t === 4) { snd.boom(0.26); snd.chord(262, 'sawtooth', 0.03, 1.6); snd.chord(523, 'triangle', 0.04, 1.6); [1047, 1319, 1568, 2093, 2637, 3136].forEach((f, i) => tone(f, 0.25, 'sine', 0.04, 0.2 + i * 0.08)); }
  if (t === 5) { snd.boom(0.3); snd.bells(18, 0.065); snd.chord(392, 'sawtooth', 0.035, 2); setTimeout(() => snd.chord(523, 'square', 0.03, 1.6), 1200); }
}

// ---------- Darstellung ----------
const CSS = `
#hype { position: fixed; inset: 0; pointer-events: none; z-index: 5; }
#hype .flash { position: absolute; inset: 0; opacity: 0; }
#hype .flash.go { animation: hyFlash var(--d, .6s) ease-out; }
#hype .flash.go2 { animation: hyFlash2 var(--d, .6s) ease-out; }
#hype .vig { position: absolute; inset: 0; opacity: 0; transition: opacity .3s; }
#hype .vig.on { opacity: var(--vo, 1); }
#hype .dim { position: absolute; inset: 0; background: radial-gradient(circle at 50% 42%, rgba(10,6,24,.15), rgba(10,6,24,.82) 70%); opacity: 0; transition: opacity .35s; }
#hype .dim.on { opacity: 1; }
#hype .fan { position: absolute; left: 50%; bottom: 66px; width: 0; height: 0; }
#hype .fan { transition: transform .4s, opacity .4s; }
#hype .fan.sunk { transform: translateY(70px) scale(.85); opacity: .55; }
#hype .fan .slot { position: absolute; left: -42px; bottom: 0; width: 84px; height: 118px; transform-origin: 50% 260%;
  transform: translateX(var(--x)) rotate(var(--rot)); animation: hyDeal .28s calc(var(--i) * 22ms) both cubic-bezier(.2,1.4,.5,1); perspective: 600px; }
/* Leistung: Die 15 kleinen Fächer-Karten bekommen keine Misch-Effekte (mix-blend-mode, Dauer-Animationen):
   Die zwingen den Browser, jede Karte bei jedem Bild der Flug-Animation neu zu berechnen. Volle Effekte hat die große Trefferkarte. */
#hype .fan .slot { will-change: transform, opacity; }
#hype .fan .tcg > .fx { display: none; }
#hype .fan .tcg, #hype .fan .tcg.r-M { animation: none; }
#hype .fan .tcg.foil::before { mix-blend-mode: normal; animation: none; opacity: .22; }
#hype .fan .tcg.foil::after { display: none; }
#hype .fan.fast .slot { animation-duration: .16s; animation-delay: calc(var(--i) * 8ms); }
#hype .inner { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform .22s cubic-bezier(.3,1.5,.5,1); }
#hype .slot.open .inner { transform: rotateY(180deg); }
#hype .face, #hype .back { position: absolute; inset: 0; backface-visibility: hidden; border-radius: 9px; box-shadow: 0 4px 0 rgba(43,33,64,.5); }
#hype .face { transform: rotateY(180deg); }
#hype .back img { width: 100%; height: 100%; border-radius: 9px; display: block; }
#hype .slot.r-R .face { box-shadow: 0 0 0 3px #ffcf40, 0 0 14px 3px #ffcf40; }
#hype .slot.r-M .face { box-shadow: 0 0 0 3px #ff7a1a, 0 0 22px 6px #ff7a1a; }
#hype .slot.r-S .face { box-shadow: 0 0 0 3px #fff, 0 0 26px 8px #ff5df0; }
#hype .slot.charging { z-index: 3; }
#hype .slot.charging .back { box-shadow: 0 0 0 3px var(--cc), 0 0 calc(10px + var(--k) * 9px) calc(2px + var(--k) * 4px) var(--cc); animation: hyShake calc(.2s - var(--k) * .025s) linear infinite; }
#hype .slot.charging .back::after { content: ""; position: absolute; inset: 0; border-radius: 9px; background: var(--cc); mix-blend-mode: screen; opacity: calc(.15 + var(--k) * .1); }
#hype .slot .badge { position: absolute; top: -9px; right: -6px; padding: 1px 6px; font-size: 11px; font-weight: 900; color: var(--ink); background: var(--pop); border: 2px solid var(--ink); border-radius: 8px; transform: rotateY(180deg); backface-visibility: hidden; }
#hype .hit { position: absolute; left: 50%; top: 45%; transform: translate(-50%, -50%); text-align: center; animation: hyPop .55s cubic-bezier(.2,1.6,.4,1) both; }
#hype .hit .tcg.big { width: 210px; height: 294px; margin: 8px auto; border-radius: 13px; }
#hype .hit .title { display: inline-block; padding: 4px 18px; font-size: 30px; font-weight: 900; color: #fff; background: var(--tc); border: 4px solid var(--ink); border-radius: 14px; box-shadow: 0 4px 0 var(--ink); -webkit-text-stroke: 1px var(--ink); letter-spacing: 1px; }
#hype .hit .name { display: block; margin-top: 2px; font-size: 15px; font-weight: 900; color: #fff; text-shadow: 0 2px 0 var(--ink), 0 0 6px var(--ink); }
#hype .hit .val { display: inline-block; margin-top: 4px; padding: 3px 14px; font-size: 24px; font-weight: 900; color: var(--ink); background: var(--pop); border: 4px solid var(--ink); border-radius: 14px; box-shadow: 0 4px 0 var(--ink); font-variant-numeric: tabular-nums; }
#hype .hit .multi { display: block; margin: 4px auto 0; width: max-content; padding: 1px 10px; font-size: 15px; font-weight: 900; color: var(--ink); background: #7ed6c0; border: 3px solid var(--ink); border-radius: 10px; }
#hype .hit .rec { display: block; margin: 6px auto 0; width: max-content; padding: 2px 10px; font-size: 14px; font-weight: 900; color: #fff; background: var(--pink); border: 3px solid var(--ink); border-radius: 10px; animation: hyBlink .5s steps(2) infinite; }
#hype .hit.t1 .tcg.big { box-shadow: 0 0 0 4px #ffcf40, 0 0 40px 10px rgba(255,207,64,.8); }
#hype .hit.t2 .tcg.big { box-shadow: 0 0 0 4px #ff7a1a, 0 0 50px 16px rgba(255,122,26,.85); }
#hype .hit.t3 .tcg.big { box-shadow: 0 0 0 4px #c23bff, 0 0 60px 20px rgba(194,59,255,.85); width: 230px; height: 322px; }
#hype .hit.t4 .tcg.big, #hype .hit.t5 .tcg.big { box-shadow: 0 0 0 4px #fff, 0 0 70px 24px rgba(255,93,240,.9); width: 250px; height: 350px; }
#hype .hit.t3 .title { font-size: 40px; }
#hype .hit.t4 .title { font-size: 46px; background: linear-gradient(90deg, #ff5d8f, #ffb347, #ffe066, #7ed6c0, #47a8ff, #9b6bff); }
#hype .hit.t5 .title { font-size: 58px; color: #ffe066; background: #d4142e; animation: hyJack .25s steps(2) infinite; }
#hype .hit.t5 .title span { display: inline-block; animation: hyRoll .5s calc(var(--j) * 90ms) both cubic-bezier(.2,1.6,.4,1); }
/* Gebündelte Treffer: mehrere Karten nebeneinander */
#hype .hit.bundle .row { display: flex; gap: 14px; justify-content: center; align-items: flex-end; margin-top: 8px; }
#hype .hit.bundle .cell { position: relative; width: 150px; animation: hyPopIn .45s calc(var(--j) * 110ms) cubic-bezier(.2,1.6,.4,1) both; }
#hype .hit.bundle .cell .tcg.big { width: 150px; height: 210px; margin: 6px auto 0; border-radius: 11px; box-shadow: 0 0 0 4px var(--tc), 0 0 34px 8px var(--tc); }
#hype .hit.bundle .cell.t4 .tcg.big, #hype .hit.bundle .cell.t5 .tcg.big { box-shadow: 0 0 0 4px #fff, 0 0 40px 12px rgba(255,93,240,.9); }
#hype .hit.bundle .cell .tag { display: inline-block; padding: 1px 8px; font-size: 13px; font-weight: 900; color: #fff; background: var(--tc); border: 3px solid var(--ink); border-radius: 9px; -webkit-text-stroke: .5px var(--ink); }
#hype .hit.bundle .cell .name { font-size: 12px; max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#hype .hit.bundle .cell .badge { position: absolute; top: 22px; right: -6px; padding: 1px 6px; font-size: 11px; font-weight: 900; color: var(--ink); background: var(--pop); border: 2px solid var(--ink); border-radius: 8px; }
#hype .hit.bundle .more { display: block; margin-top: 4px; font-size: 14px; font-weight: 900; color: #fff; text-shadow: 0 2px 0 var(--ink); }
.ui-narrow #hype .hit.bundle { zoom: calc(var(--ui, 1) * .55); }
#hype .combo { position: absolute; right: 22px; bottom: 56px; transform-origin: 100% 50%; font-size: 22px; font-weight: 900; color: #fff; -webkit-text-stroke: 1.5px var(--ink); text-shadow: 0 3px 0 var(--ink); opacity: 0; transition: opacity .2s; }
#hype .combo.on { opacity: 1; }
#hype .combo.bump { animation: hyBump .18s ease-out; }
#hype .combo.bump2 { animation: hyBump2 .18s ease-out; }
#hype .pity { position: absolute; right: 20px; bottom: 26px; width: 200px; height: 8px; border: 2px solid var(--ink); border-radius: 6px; background: rgba(255,255,255,.75); overflow: hidden; opacity: .9; }
#hype .pity i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #ffcf40, #ff7a1a); transition: width .3s; }
#hype .pity.hot i { background: linear-gradient(90deg, #ff7a1a, #ff2d55); animation: hyHot .5s ease-in-out infinite alternate; }
#hype .pity b { position: absolute; left: 0; right: 0; top: -19px; font-size: 12px; font-weight: 900; text-align: center; color: #fff; -webkit-text-stroke: 1px var(--ink); }
#hype .pity { overflow: visible; }
#hype .rain { position: absolute; inset: 0; overflow: hidden; }
#hype .rain i { position: absolute; top: -40px; font-style: normal; font-size: var(--s); animation: hyFall var(--t) linear var(--d) both; }
/* Mit der Fenstergröße skalieren (src/uiscale.js) */
#hype .fan, #hype .hit, #hype .combo, #hype .pity { zoom: var(--ui, 1); }
#hype .hit { width: max-content; }
#hype .hit .title { white-space: nowrap; }
/* Schmale Fenster (Handy hochkant): Fächer und Trefferkarte etwas kleiner, damit sie ins Bild passen */
.ui-narrow #hype .fan { zoom: calc(var(--ui, 1) * .6); }
.ui-narrow #hype .hit { zoom: calc(var(--ui, 1) * .85); }
@keyframes hyFlash { 0% { opacity: .95; } 100% { opacity: 0; } }
@keyframes hyFlash2 { 0% { opacity: .95; } 100% { opacity: 0; } }
@keyframes hyDeal { from { transform: translateX(0) rotate(0) translateY(160px) scale(.4); opacity: 0; } to { transform: translateX(var(--x)) rotate(var(--rot)); opacity: 1; } }
@keyframes hyShake { 0% { transform: translate(0,0) rotate(0); } 25% { transform: translate(calc(var(--k) * 1px), calc(var(--k) * -1px)) rotate(calc(var(--k) * .6deg)); } 50% { transform: translate(calc(var(--k) * -1px), 0) rotate(0); } 75% { transform: translate(0, calc(var(--k) * 1px)) rotate(calc(var(--k) * -.6deg)); } }
@keyframes hyPop { from { transform: translate(-50%, -50%) scale(.2) rotate(-10deg); opacity: 0; } to { transform: translate(-50%, -50%) scale(1); opacity: 1; } }
@keyframes hyPopIn { from { transform: translateY(40px) scale(.3); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes hyBlink { 50% { filter: brightness(1.5); } }
@keyframes hyJack { 50% { color: #fff; background: #ff7a1a; } }
@keyframes hyRoll { from { transform: translateY(-60px) scale(.3); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes hyBump { 50% { transform: scale(1.3); } }
@keyframes hyBump2 { 50% { transform: scale(1.3); } }
@keyframes hyHot { to { filter: brightness(1.4); } }
@keyframes hyFall { from { transform: translateY(0) rotate(0); } to { transform: translateY(110vh) rotate(var(--r)); } }
`;

const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
let root, fanBox, hitBox, flash, vig, dim, rain, comboEl, pityEl;
function init() {
  if (root) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  root = el('div', '', document.getElementById('hud') || document.body); root.id = 'hype';
  dim = el('div', 'dim', root);
  vig = el('div', 'vig', root);
  rain = el('div', 'rain', root);
  flash = el('div', 'flash', root);
  fanBox = el('div', '', root);
  hitBox = el('div', '', root);
  comboEl = el('div', 'combo', root);
  pityEl = el('div', 'pity', root); pityEl.innerHTML = '<b></b><i></i>';
}

function cardFace(c, cls = '', small = false) {
  const e = cardEl(c.id, c.r, c.foil, cls, small, c.k || 0);
  e.querySelector('img').loading = 'eager'; // Enthüllung: sofort laden
  return e;
}

function doFlash(color, dur = 0.6) {
  flash.style.background = color; flash.style.setProperty('--d', `${dur}s`);
  const g = flash.classList.contains('go'); // wie bei combo(): Wechsel statt erzwungenem Layout
  flash.classList.toggle('go', !g); flash.classList.toggle('go2', g);
}
function coinRain(n, chars) {
  for (let i = 0; i < n; i++) {
    const c = el('i', '', rain);
    c.textContent = chars[i % chars.length];
    c.style.left = `${Math.random() * 100}%`;
    c.style.setProperty('--s', `${18 + Math.random() * 26}px`);
    c.style.setProperty('--t', `${1.2 + Math.random() * 1.4}s`);
    c.style.setProperty('--d', `${Math.random() * 1.2}s`);
    c.style.setProperty('--r', `${(Math.random() - 0.5) * 900}deg`);
    setTimeout(() => c.remove(), 4000);
  }
}

// ---------- Ablauf ----------
let run = 0;           // laufende Enthüllung (zum Abbrechen alter Timer)
let busyUntil = 0;     // bis wann eine größere Enthüllung nicht überschrieben wird
let busyTier = -1;
let timers = [];
const later = (ms, fn) => { const id = run; timers.push(setTimeout(() => { if (id === run) fn(); }, ms)); };
function clear() { run++; timers.forEach(clearTimeout); timers = []; fanBox.innerHTML = ''; hitBox.innerHTML = ''; dim.classList.remove('on'); vig.classList.remove('on'); }

/**
 * Pack-Inhalt enthüllen. `fx(tier)` wird beim großen Moment aufgerufen (Kamera, Licht, Partikel in 3D).
 * `fast` = Spieler reißt sehr schnell auf: kürzere Animation. Gibt die Stufe zurück.
 */
export function reveal(cards, { fresh = new Set(), s = {}, fast = false, record = false, onBig = () => {}, total = 0 } = {}) {
  init();
  const tier = tierOf(cards, s);
  const now = performance.now();
  // Läuft gerade ein Highlight (ab MYTHIC), wird ein weiterer Treffer nicht dazwischengeschoben, sondern
  // gesammelt und danach gebündelt gezeigt. Kleinere Packs überschreiben eine laufende Enthüllung nicht.
  if (pending.length || (now < busyUntil && busyTier >= 2)) {
    if (tier >= 2) {
      const best = cards.reduce((a, b) => (b.v > a.v ? b : a));
      queueHit({ tier, best, record, fresh: fresh.has(best), onBig, hits: 0 });
    }
    return tier;
  }
  if (now < busyUntil && tier <= busyTier) return tier;
  clear();
  const id = run;
  const sorted = cards.slice().sort((a, b) => a.v - b.v);
  const n = sorted.length;
  const best = sorted[n - 1];
  const fan = el('div', `fan${fast ? ' fast' : ''}`, fanBox);
  const slots = sorted.map((c, i) => {
    const sl = el('div', `slot r-${c.r}`, fan);
    sl.style.setProperty('--i', i);
    sl.style.setProperty('--rot', `${(i - (n - 1) / 2) * 3.2}deg`);
    sl.style.setProperty('--x', `${(i - (n - 1) / 2) * 38}px`);
    const inner = el('div', 'inner', sl);
    const back = el('div', 'back', inner); back.innerHTML = `<img src="${cardBackUrl()}" alt="" draggable="false">`;
    const face = cardFace(c, 'face', true); inner.appendChild(face);
    if (fresh.has(c)) inner.insertAdjacentHTML('beforeend', '<b class="badge">NEU</b>');
    return sl;
  });
  snd.deal();
  // Karten nacheinander umdrehen, die beste zuletzt (bei Stufe ≥ 1 lädt sie sich erst auf)
  const dealMs = fast ? 140 : 300;
  const flipGap = fast ? 10 : tier >= 2 ? 45 : 28;
  const holdLast = tier >= 1 || best.r === 'M' || best.r === 'S';
  const flipCount = holdLast ? n - 1 : n;
  for (let i = 0; i < flipCount; i++) later(dealMs + i * flipGap, () => { slots[i].classList.add('open'); if (!fast || i % 3 === 0) snd.flip(i); });
  let tEnd = dealMs + flipCount * flipGap;
  if (!holdLast) {
    busyUntil = now + tEnd; busyTier = tier;
    later(tEnd + (fast ? 500 : 900), () => { fanBox.innerHTML = ''; });
    return tier;
  }
  // Aufladen: die Farbe steigt Stufe für Stufe; manchmal zuckt sie eine Stufe höher und fällt zurück (knapp!)
  const last = slots[n - 1];
  const steps = Math.max(1, tier);
  const stepMs = fast ? 140 : tier >= 4 ? 420 : tier >= 3 ? 360 : 300;
  const tease = tier < 4 && Math.random() < (tier <= 1 ? 0.3 : 0.18);
  later(tEnd, () => { last.classList.add('charging'); last.style.setProperty('--k', 0); last.style.setProperty('--cc', CHARGE[0]); if (tier >= 3) dim.classList.add('on'); });
  for (let k = 1; k <= steps; k++) {
    later(tEnd + k * stepMs, () => { last.style.setProperty('--k', k); last.style.setProperty('--cc', CHARGE[k]); snd.charge(k); });
  }
  tEnd += (steps + 1) * stepMs;
  if (tease) {
    later(tEnd - stepMs * 0.4, () => { last.style.setProperty('--k', steps + 1); last.style.setProperty('--cc', CHARGE[steps + 1]); snd.charge(steps + 1); });
    later(tEnd + stepMs * 0.35, () => { last.style.setProperty('--k', steps); last.style.setProperty('--cc', CHARGE[steps]); snd.tease(); });
    tEnd += stepMs;
  }
  // Der große Moment
  const hits = cards.filter((c) => c.r === 'R' || c.r === 'M' || c.r === 'S').length;
  later(tEnd, () => {
    last.classList.remove('charging'); last.classList.add('open');
    if (tier === 0) { snd.flip(n); return; }
    fan.classList.add('sunk');
    showHit([{ tier, best, hits, record, total, fresh: fresh.has(best), onBig }]);
  });
  const show = SHOW[tier];
  busyUntil = now + tEnd + show * 0.7; busyTier = tier;
  bigAt = now + tEnd; endAt = now + tEnd + show;
  later(tEnd + show, finish);
  return tier;
}

// Wie lange ein Highlight stehen bleibt (ms, je Stufe)
const SHOW = [0, 1600, 2300, 3200, 4200, 5200];
// Bündeln: Wer schneller aufreißt, als die Highlights laufen, bekommt die weiteren Treffer gesammelt
// in EINER Anzeige (mehrere Karten nebeneinander) statt sich gegenseitig abbrechender Animationen.
let pending = [];      // wartende Treffer (Stufe ≥ 2), werden nach dem laufenden Highlight gebündelt gezeigt
let bigAt = 0;         // wann der große Moment des laufenden Highlights kommt/kam
let endAt = 0;         // wann das laufende Highlight regulär endet
const MIN_SHOW = 1100; // so lange bleibt ein Highlight mindestens stehen, auch wenn schon weitere warten
const MAX_PENDING = 8;
const BUNDLE_CARDS = 5; // so viele Karten passen in die Bündel-Anzeige, der Rest wird nur gezählt

function queueHit(item) {
  pending.push(item);
  if (pending.length > MAX_PENDING) { pending.sort(byRank); pending.length = MAX_PENDING; }
  // Das laufende Highlight wird verkürzt, damit die gesammelten Treffer bald drankommen
  const now = performance.now();
  const at = Math.min(endAt, Math.max(bigAt + MIN_SHOW, now + 250));
  later(Math.max(0, at - now), finish);
}
const byRank = (a, b) => b.tier - a.tier || b.best.v - a.best.v;

/** Laufendes Highlight beenden: warten Treffer, kommen sie jetzt gebündelt, sonst aufräumen. */
function finish() {
  if (!pending.length) { busyUntil = 0; busyTier = -1; hitBox.innerHTML = ''; fanBox.innerHTML = ''; vig.classList.remove('on'); dim.classList.remove('on'); return; }
  const items = pending.sort(byRank); pending = [];
  clear();
  showHit(items);
  const tier = items[0].tier;
  const show = SHOW[tier] + Math.min(4, items.length - 1) * 450;
  const now = performance.now();
  busyUntil = now + show * 0.7; busyTier = tier;
  bigAt = now; endAt = now + show;
  later(show, finish);
}

/** Trefferanzeige: eine Karte (wie gewohnt) oder mehrere Karten gebündelt nebeneinander. */
function showHit(items) {
  const id = run;
  const tier = items[0].tier, best = items[0].best, t = TIERS[tier];
  const multi = items.length > 1;
  fanfare(tier);
  if (multi) snd.bells(Math.min(10, items.length * 2), 0.08);
  doFlash(tier >= 4 ? 'radial-gradient(circle, #fff, rgba(255,93,240,.6) 60%, rgba(71,168,255,.4))' : `radial-gradient(circle, #fff, ${t.glow} 70%)`, tier >= 3 ? 0.9 : 0.5);
  vig.style.background = `radial-gradient(ellipse at 50% 45%, transparent ${tier >= 4 ? 40 : 58}%, ${t.glow} 125%)`;
  vig.style.setProperty('--vo', tier >= 3 ? 1 : 0.6);
  vig.classList.add('on');
  const hit = el('div', `hit t${tier}${multi ? ' bundle' : ''}`, hitBox);
  hit.style.setProperty('--tc', t.color);
  const title = !multi && best.foil && tier < 4 ? t.name.replace('!', ' FOIL!') : t.name;
  const tt = el('div', 'title', hit);
  if (tier === 5) title.split('').forEach((ch, j) => { const sp = el('span', '', tt); sp.textContent = ch; sp.style.setProperty('--j', j); });
  else tt.textContent = title;
  let target;
  if (!multi) {
    const it = items[0];
    if (it.hits >= 2) el('span', 'multi', hit).textContent = it.hits === 2 ? 'DOPPELTREFFER!' : `${it.hits}-FACH-TREFFER!`;
    if (tier >= 2) hit.appendChild(raysNode(best.r === 'S' ? 'S' : best.r === 'M' ? 'M' : 'R'));
    hit.appendChild(cardFace(best, 'big sway'));
    const nm = el('span', 'name', hit); nm.textContent = cardName(best);
    target = tier >= 3 ? it.total || best.v : best.v;
  } else {
    el('span', 'multi', hit).textContent = `${items.length} HIGHLIGHTS AUF EINMAL!`;
    const row = el('div', 'row', hit);
    items.slice(0, BUNDLE_CARDS).forEach((it, j) => {
      const cell = el('div', `cell t${it.tier}`, row);
      cell.style.setProperty('--tc', TIERS[it.tier].color);
      cell.style.setProperty('--j', j);
      el('b', 'tag', cell).textContent = TIERS[it.tier].name.replace('!', '');
      cell.appendChild(cardFace(it.best, 'big'));
      if (it.fresh) el('b', 'badge', cell).textContent = 'NEU';
      el('span', 'name', cell).textContent = cardName(it.best);
    });
    if (items.length > BUNDLE_CARDS) el('span', 'more', hit).textContent = `+${items.length - BUNDLE_CARDS} weitere`;
    target = items.reduce((a, it) => a + it.best.v, 0);
  }
  const val = el('div', 'val', hit); val.textContent = fmtMoney(0);
  // Geldzähler rollt hoch
  const label = multi ? 'Zusammen: ' : tier >= 3 && items[0].total ? 'Pack: ' : '';
  const rollMs = 350 + tier * 220;
  const t0 = performance.now();
  let ticks = 0;
  const roll = () => {
    if (id !== run) return;
    const p = Math.min(1, (performance.now() - t0) / rollMs);
    val.textContent = label + fmtMoney(target * (1 - Math.pow(1 - p, 3)));
    if (++ticks % 3 === 0 && p < 1) snd.coinTick(ticks);
    if (p < 1) requestAnimationFrame(roll);
  };
  requestAnimationFrame(roll);
  if (items.some((it) => it.record)) el('span', 'rec', hit).textContent = 'NEUER REKORD!';
  if (tier >= 3 || multi) coinRain(Math.min(120, (tier <= 3 ? 24 : tier === 4 ? 46 : 90) + (items.length - 1) * 12), tier === 5 ? ['🪙', '💰', '💎', '⭐'] : tier === 4 ? ['✨', '💎', '⭐', '🪙'] : ['🪙', '✨']);
  items[0].onBig(tier, best);
}

/** Combo-Anzeige: viele Packs kurz hintereinander. */
let comboTimer = null;
export function combo(n) {
  init();
  if (n >= 5) excite(Math.min(1, n / 40));
  if (n < 3) { comboEl.classList.remove('on'); return; }
  comboEl.textContent = `🔥 ${n}er-Serie`;
  comboEl.style.color = n >= 50 ? '#ff2d55' : n >= 20 ? '#ff7a1a' : n >= 10 ? '#ffcf40' : '#fff';
  comboEl.classList.add('on');
  // Neu anstoßen durch Wechsel zwischen zwei gleichen Animationen. Kein offsetWidth: Das erzwang bei jedem Riss ein neues Seitenlayout
  const b = comboEl.classList.contains('bump');
  comboEl.classList.toggle('bump', !b); comboEl.classList.toggle('bump2', b);
  clearTimeout(comboTimer);
  comboTimer = setTimeout(() => comboEl.classList.remove('on'), 2600);
}

/** Glücksdruck: Balken füllt sich mit jedem Pack ohne Mythic; voll = nächster Pack hat sicher eine Mythic. */
export function pity(dry, max, visible = true) {
  init();
  pityEl.style.display = visible && dry > 0 ? 'block' : 'none';
  const p = Math.min(1, dry / max);
  pityEl.querySelector('i').style.width = `${(p * 100).toFixed(1)}%`;
  pityEl.classList.toggle('hot', p >= 0.75);
  pityEl.querySelector('b').textContent = p >= 1 ? 'MYTHIC GARANTIERT!' : `Glücksdruck ${Math.round(p * 100)} %`;
}

export const hypeSfx = snd;
