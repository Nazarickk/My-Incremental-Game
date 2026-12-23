import { touchText } from './touch.js';
// HUD, Upgrade-Menü, Karten-Enthüllung, schwebende Zahlen und Töne.
import { SLOW_TIP } from './chain.js';
import { FURNITURE, fmtMoney, fmtInt, cardName } from './state.js';
import { UPGRADES, CATEGORIES, upgradeCost, derive, bulkCost, isUnlocked, reqText, nextMilestone, maxOf, fullMax, nextCapText, unlockCtx } from './upgrades.js';
import { MILESTONES, mileOfUpgrade, mileProgress, milesDone } from './milestones.js';
import { CARDS, RARITY_NAMES, cardUrl, cardBackUrl } from './cards.js';
import { addFx, cardNode, attachTilt, raysNode } from './cardfx.js';

const $ = (id) => document.getElementById(id);

// ---------- Töne (WebAudio, ohne Dateien): Bausteine in audio.js ----------
import { tone, noise, spatial, settings as audioSettings, setVolume, toggleMute, musicName, purr, outputState, testTone, setRoute, routeNow, diag, SAMSUNG } from './audio.js';
export { tone, noise };
// Weltgeräusch an Position p: leiser mit Abstand, links/rechts verteilt; zu weit weg = still
const near = (p, fn, range) => { const w = spatial(p, range); if (w.g > 0.02) fn(w.g, w.pan); };
// Helfer-Geräusche zusammen höchstens etwa 14-mal je Sekunde und Art: mehr hört man nicht heraus, jedes kostet aber neue Audio-Knoten
const nextAt = {};
const nearRare = (key, p, fn, range) => near(p, (g, pan) => { const t = performance.now(); if (t < (nextAt[key] || 0)) return; nextAt[key] = t + 70; fn(g, pan); }, range);
export const sfx = {
  grab: () => tone(520, 0.08, 'triangle', 0.06, 0, 200),
  // Ladenkatze: kurzes Miau (Ton gleitet hoch und wieder runter) und Schnurren (tiefes Brummen in Stößen)
  meow: () => { tone(620, 0.16, 'sine', 0.05, 0, 340, { attack: 0.03 }); tone(900, 0.28, 'sine', 0.045, 0.15, -420); tone(1240, 0.12, 'triangle', 0.012, 0.05, 300); },
  purr: () => purr(),
  drop: () => tone(300, 0.1, 'triangle', 0.06, 0, -120),
  // Folie reißt auf: kurzes Ratschen mit fallendem Filter, dann das Knistern der Hülle
  rip: (combo = 0) => {
    const c = Math.min(40, combo);
    noise(0.09, 0.13, 'bandpass', 4200 + c * 60, { q: 0.7, sweep: -2600 });
    noise(0.22, 0.07, 'highpass', 1800 + c * 60, { delay: 0.05 });
    for (let i = 0; i < 3; i++) noise(0.03, 0.05, 'bandpass', 3000 + Math.random() * 3000, { delay: 0.1 + i * 0.05 + Math.random() * 0.03, q: 2 });
    tone(180 + c * 12, 0.06, 'triangle', 0.03, 0.02, 120);
  },
  // Helfer am Tisch reißt ein Pack auf (leiser, aus der Richtung des Tisches)
  ripAt: (p) => nearRare('rip', p, (g, pan) => { noise(0.09, 0.09 * g, 'bandpass', 3800, { q: 0.7, sweep: -2200, pan }); noise(0.18, 0.04 * g, 'highpass', 2000, { delay: 0.05, pan }); }, 18),
  stampAt: (p) => nearRare('stamp', p, (g, pan) => { tone(140, 0.08, 'square', 0.04 * g, 0, 0, { pan }); tone(90, 0.12, 'sine', 0.07 * g, 0.02, 0, { pan }); noise(0.05, 0.05 * g, 'lowpass', 900, { pan }); }, 18),
  // Knistern der Folie, während ein Pack aufgerissen wird
  crinkle: () => noise(0.05, 0.035, 'bandpass', 3500 + Math.random() * 2500),
  // Schritt: dumpfer Absatz + Sohle, abwechselnd links/rechts etwas anders
  step: (i = 0, run = false) => { tone(i % 2 ? 95 : 82, 0.09, 'sine', run ? 0.09 : 0.065, 0, -35); noise(0.07, run ? 0.05 : 0.035, 'lowpass', i % 2 ? 900 : 750); },
  stamp: () => { tone(140, 0.08, 'square', 0.05); tone(90, 0.12, 'sine', 0.08, 0.02); noise(0.05, 0.06, 'lowpass', 900); },
  coin: () => { tone(988, 0.08, 'square', 0.04); tone(1319, 0.18, 'square', 0.04, 0.07); },
  rare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.06, i * 0.07)),
  mythic: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.25, 'square', 0.045, i * 0.06)),
  // MADNESS: Leiste voll, ausgelöst, vorbei
  madReady: () => [659, 880, 1175].forEach((f, i) => tone(f, 0.14, 'square', 0.04, i * 0.08)),
  madStart: () => { noise(0.7, 0.12, 'bandpass', 500, { q: 0.8, sweep: 6000 }); [220, 330, 440, 660, 880, 1320].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.035, i * 0.05, f * 0.5)); },
  madEnd: () => { tone(660, 0.5, 'triangle', 0.05, 0, -440); },
  quest: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.16, 'triangle', 0.055, i * 0.06)),
  event: () => [523, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.15, 'triangle', 0.06, i * 0.09)),
  pick: (i = 0) => tone(700 + i * 70, 0.12, 'square', 0.035, 0, 300),
  card: () => { noise(0.08, 0.08, 'bandpass', 2600, { q: 1.5, sweep: 1500 }); tone(880, 0.12, 'triangle', 0.05, 0.03, 200); },
  bossHit: (weak) => { noise(0.09, 0.13, 'bandpass', weak ? 3600 : 1700, { q: 0.8, sweep: -900 }); tone(weak ? 420 : 170, 0.09, 'square', 0.045, 0, weak ? 260 : -70); },
  boom: () => { noise(0.9, 0.2, 'lowpass', 900, { sweep: -700 }); tone(90, 0.7, 'sine', 0.18, 0, -55); [784, 988, 1175, 1568, 2093].forEach((f, i) => tone(f, 0.35, 'triangle', 0.06, 0.15 + i * 0.07)); },
  // Kasse: Tastenklick, Schublade, „Ka-Tsching“
  buy: () => {
    noise(0.03, 0.08, 'bandpass', 2500, { q: 3 });
    noise(0.12, 0.05, 'lowpass', 700, { delay: 0.05 });
    tone(1976, 0.5, 'sine', 0.045, 0.1); tone(2637, 0.45, 'sine', 0.03, 0.1); tone(3951, 0.25, 'sine', 0.012, 0.1);
    tone(660, 0.08, 'triangle', 0.04, 0.02); tone(880, 0.14, 'triangle', 0.04, 0.08);
  },
  nope: () => tone(160, 0.15, 'sawtooth', 0.04),
  unlock: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 'triangle', 0.07, i * 0.12)),
};

// ---------- HUD ----------
const FLOOR_SHORT = ['EG', '1. Stock', '2. Stock', '3. Stock', 'Dachboden'];
// Nur schreiben, was sich geändert hat: Jeder Schreibzugriff auf Text oder Stil zwingt den Browser,
// das HUD neu zu setzen und zu zeichnen, und das 60-mal pro Sekunde.
const hudCache = new Map();
function setText(id, text) {
  if (hudCache.get(id) === text) return;
  hudCache.set(id, text);
  $(id).textContent = text;
}
export function updateHud(st, s, info) {
  setText('money', fmtMoney(st.money));
  setText('counter', `${fmtInt(info.left)} Packs übrig`);
  const share = info.share || 0.98;
  const pct = info.next ? Math.min(1, info.done / share) : info.done;
  const w = `${(pct * 100).toFixed(2)}%`;
  if (hudCache.get('pw') !== w) { hudCache.set('pw', w); $('progress-fill').style.width = w; }
  const done = (info.done * 100).toFixed(1).replace('.', ',');
  const here = FLOOR_SHORT[info.floor];
  setText('progress-text', info.next
    ? `${here}: ${done} % von ${Math.round(share * 100)} % bis zum ${info.next}`
    : `${here}: ${done} % geöffnet`);
  const h = st.hands;
  let hand = 'Hände frei';
  if (h.kind === 'packs') hand = `${fmtInt(h.n)} / ${fmtInt(s.carry)} Packs in der Hand`;
  if (h.kind === 'packs' && h.gold) hand += ` · ✨ ${fmtInt(h.gold)} goldene`;
  if (h.kind === 'graded') hand = `${fmtInt(h.n)} gegradete Karten (${fmtMoney(h.value * s.valueMult)})`;
  if (st.inProgress.length) hand += ` · reiße ${fmtInt(st.inProgress.reduce((a, e) => a + e.n, 0))} auf`;
  // Rucksack: belegte Plätze (ohne fürs Album zurückgehaltene Karten) von S.bagCap
  const bag = info.bag ?? st.pocket.n;
  if (st.pocket.n || st.inProgress.length) hand += ` · 🎒 Rucksack [I]: ${fmtInt(bag)} / ${fmtInt(s.bagCap)} Karten (${fmtMoney(st.pocket.v * s.valueMult)})${bag >= s.bagCap ? ' VOLL – zum Schacht' : ''}`;
  if (st.streak > 0) hand += ` · 🍀 Glückssträhne ${st.streak}`;
  setText('hands', touchText(hand));
  const disp = info.build ? 'block' : 'none';
  if (hudCache.get('bd') !== disp) { hudCache.set('bd', disp); $('build').style.display = disp; }
  if (info.build) setText('build', info.build);
}

export function setPrompt(text) {
  text = touchText(text);
  if (hudCache.get('prompt') === text) return;
  hudCache.set('prompt', text);
  const el = $('prompt');
  el.textContent = text;
  el.style.opacity = text ? 1 : 0;
}

let toastTimer = null;
export function toast(text, kind = '', ms = 2200) {
  text = touchText(text);
  const el = $('toast');
  el.textContent = text;
  el.className = `show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, ms);
}

export function banner(title, sub) {
  const el = $('banner');
  el.innerHTML = `<b>${touchText(title)}</b><span>${touchText(sub)}</span>`;
  el.className = 'show';
  setTimeout(() => { el.className = ''; }, 5000);
}

export function floatText(text, x, y, cls = '') {
  const el = document.createElement('div');
  el.className = `float ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  $('floats').appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

// Karten-Enthüllung beim Öffnen: siehe hype.js
// Sammelalbum und Inventar: siehe collection.js

// ---------- Upgrade-Menü ----------
const de = (t) => t.replace(/(\d)\.(\d)/g, '$1,$2');
let tab = 'regal';
let amount = 1; // 1, 10 oder Infinity (Max)
let onBuy = null;
let lastKey = '';
let currentState = () => null;
let hooks = {};
// Zusätzliche Reiter neben den Upgrades: Einrichtung (Stationen kaufen/aufstellen) und Personal (Helfer zuweisen)
const EXTRA_TABS = [{ id: 'booster', name: 'Booster', icon: '📦' }, { id: 'einrichtung', name: 'Einrichtung', icon: '🏗️' }, { id: 'personal', name: 'Personal', icon: '👥' }, { id: 'ton', name: 'Ton', icon: '🔊' }];
const ctxOf = unlockCtx;

/** Beim nächsten Öffnen des Menüs diesen Reiter zeigen. */
export function openTab(id) { tab = id; lastKey = ''; }

export function initMenu(buy, onClose, onReset, getState, extra = {}) {
  onBuy = buy;
  currentState = getState;
  hooks = extra;
  const tabs = $('tabs');
  tabs.innerHTML = '';
  for (const c of [...CATEGORIES, ...EXTRA_TABS]) {
    const b = document.createElement('button');
    b.dataset.tab = c.id;
    b.innerHTML = `${c.icon} ${c.name}<i></i>`;
    b.onclick = () => { tab = c.id; lastKey = ''; renderMenu(currentState()); };
    tabs.appendChild(b);
  }
  const amt = $('buy-amount');
  amt.innerHTML = '';
  for (const [label, v] of [['×1', 1], ['×10', 10], ['Max', Infinity]]) {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = () => { amount = v; lastKey = ''; renderMenu(currentState()); };
    b.dataset.v = String(v);
    amt.appendChild(b);
  }
  $('menu-close').onclick = onClose;
  $('auto-buy').onclick = () => { const st = currentState(); if (hooks.setAutoBuy) hooks.setAutoBuy(!st.autoBuy); $('auto-buy').blur(); };
  $('hype-toggle').onclick = () => { const st = currentState(); if (hooks.setHype) hooks.setHype(!!st.noHype); $('hype-toggle').blur(); };
  $('menu-reset').onclick = () => {
    if ($('menu-reset').dataset.armed) { onReset(); return; }
    $('menu-reset').dataset.armed = '1';
    $('menu-reset').textContent = 'Wirklich? Nochmal klicken';
    setTimeout(() => { delete $('menu-reset').dataset.armed; $('menu-reset').textContent = 'Spielstand zurücksetzen'; }, 3000);
  };
}

function card(u, st, s) {
  const lvl = st.levels[u.id] || 0;
  const max = maxOf(u);
  const maxed = lvl >= max;
  const el = document.createElement('div');
  el.dataset.id = u.id;
  if (!isUnlocked(u, ctxOf(st))) {
    el.className = 'up locked' + (u.key ? ' key' : '');
    const m = mileOfUpgrade(u.id);
    if (m) { // Meilenstein-Upgrade: Ziel und Fortschritt zeigen
      const p = mileProgress(st, m);
      el.innerHTML = `<div class="up-head"><b>🔒 ${u.name}</b><small>${m.icon}</small></div>
        <div class="up-desc">Meilenstein: ${m.name}</div>
        <div class="up-mile">${milesNum(p.have, p.goal)}<i style="width:${(p.share * 100).toFixed(1)}%"></i></div>`;
      return el;
    }
    el.innerHTML = `<div class="up-head"><b>🔒 ${u.key ? 'Gamechanger' : u.name}</b></div>
      <div class="up-desc">Freischalten: ${reqText(u)}</div>`;
    return el;
  }
  const add = u.key ? 1 : Math.max(1, Math.min(max - lvl, amount === Infinity ? 1 : amount));
  const n = derive({ ...st.levels, [u.id]: Math.min(max, lvl + add) });
  const mile = nextMilestone(u, lvl);
  const capNote = nextCapText(u);
  el.className = 'up' + (u.key ? ' key' : '');
  el.innerHTML = `
    ${u.key ? '<div class="badge">GAMECHANGER</div>' : ''}
    <div class="up-head"><b>${u.name}</b><small>${u.key ? (maxed ? 'aktiv' : '') : `Stufe ${lvl} / ${max}${max < fullMax(u) ? ' 🔒' : ''}`}</small></div>
    <div class="up-desc">${de(u.desc(s))} ${maxed || u.key ? '' : `<span>${de(u.next(s, n))}</span>`}</div>
    ${capNote ? `<div class="up-cap">Etagen-Grenze · ${capNote}</div>` : ''}
    ${mile ? `<div class="up-mile">Meilenstein Stufe ${mile}: Wirkung ×2<i style="width:${((lvl % u.every) / u.every) * 100}%"></i></div>` : ''}
    <button></button>`;
  el.querySelector('button').onclick = () => onBuy(u, u.key ? 1 : amount);
  return el;
}

export function renderMenu(st) {
  const s = derive(st.levels);
  $('menu-money').textContent = fmtMoney(st.money);
  paintAutoBuy(st);
  $('buy-amount').style.visibility = tab === 'einrichtung' || tab === 'personal' || tab === 'ton' || tab === 'booster' ? 'hidden' : '';
  if (tab === 'ton') return renderSound();
  if (tab === 'booster') return renderBoosters(st);
  if (tab === 'einrichtung') return renderFurniture(st);
  if (tab === 'personal') return renderCrew(st);
  const ctx = ctxOf(st);
  // Freischaltungen ändern sich mit geöffneten Packs; nur neu aufbauen, wenn sich etwas ändert
  const unlockedIds = UPGRADES.filter((u) => isUnlocked(u, ctx)).map((u) => u.id).join(',');
  const mileKey = tab === 'meile' ? MILESTONES.map((m) => Math.floor(mileProgress(st, m).share * 200)).join(',') : '';
  const floorsKey = tab === 'etagen' ? floorsKeyOf() : '';
  const key = `${tab}|${amount}|${JSON.stringify(st.levels)}|${unlockedIds}|${mileKey}|${floorsKey}`;
  const list = $('upgrades');
  if (key !== lastKey) {
    lastKey = key;
    for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === tab);
    for (const b of $('buy-amount').children) b.classList.toggle('on', b.dataset.v === String(amount));
    list.innerHTML = '';
    const ups = UPGRADES.filter((x) => x.cat === tab);
    // Gamechanger zuerst, gesperrte ans Ende (Meilensteine: gesperrte nach Fortschritt)
    const prog = (u) => { const m = mileOfUpgrade(u.id); return m ? mileProgress(st, m).share : 0; };
    ups.sort((a, b) => (isUnlocked(b, ctx) - isUnlocked(a, ctx)) || ((b.key ? 1 : 0) - (a.key ? 1 : 0))
      || (tab === 'meile' && !isUnlocked(a, ctx) ? prog(b) - prog(a) : 0));
    if (tab === 'meile') {
      const note = document.createElement('div');
      note.className = 'up note';
      note.innerHTML = `<b>🏆 Meilensteine: ${milesDone(st)} von ${MILESTONES.length} erreicht</b><div class="up-desc">Jeder Meilenstein schaltet ein neues Upgrade frei, das du dann hier kaufen kannst. Erreichte Meilensteine bleiben auch nach dem Schichtende.</div>`;
      list.appendChild(note);
    }
    if (tab === 'etagen') renderFloors(list, s);
    for (const u of ups) list.appendChild(card(u, st, s));
    if (tab === 'etagen') renderFloorList(list, s);
  }
  // Kaufbare Upgrades pro Kategorie als Punkt am Tab
  for (const b of $('tabs').children) {
    const can = UPGRADES.some((u) => u.cat === b.dataset.tab && isUnlocked(u, ctx)
      && (st.levels[u.id] || 0) < maxOf(u) && st.money >= upgradeCost(u, st.levels[u.id] || 0));
    b.classList.toggle('dot', can);
  }
  for (const el of list.querySelectorAll('.up[data-id]:not(.locked)')) {
    const u = UPGRADES.find((x) => x.id === el.dataset.id);
    const lvl = st.levels[u.id] || 0;
    const maxed = lvl >= maxOf(u);
    const want = u.key ? 1 : amount;
    let { n, cost } = bulkCost(u, lvl, st.money, want);
    if (want === Infinity && n === 0 && !maxed) { n = 1; cost = upgradeCost(u, lvl); }
    const can = !maxed && n > 0 && st.money >= cost;
    el.classList.toggle('maxed', maxed);
    el.classList.toggle('can', can);
    const btn = el.querySelector('button');
    btn.disabled = !can;
    const capped = maxed && !u.key && lvl < fullMax(u);
    const label = maxed ? (u.key ? 'Gekauft' : capped ? 'Grenze dieser Etage' : 'Maximal') : `${n > 1 ? `+${n} · ` : ''}${fmtMoney(cost)}`;
    if (btn.textContent !== label) btn.textContent = label;
  }
}

/** Schalter „Auto-Kauf“ im Menükopf: an/aus und welches Upgrade als Nächstes dran ist. */
function paintAutoBuy(st) {
  const b = $('auto-buy');
  const next = hooks.cheapest ? hooks.cheapest() : null;
  const sub = next ? `nächstes: ${next.u.name} · ${fmtMoney(next.cost)}` : 'alles gekauft';
  const html = `🤖 Auto-Kauf: ${st.autoBuy ? 'an' : 'aus'}<small>${sub}</small>`;
  if (b.innerHTML !== html) b.innerHTML = html;
  b.classList.toggle('on', !!st.autoBuy);
  const h = $('hype-toggle');
  const hh = `✨ Highlights beim Öffnen: ${st.noHype ? 'aus' : 'an'}`;
  if (h.textContent !== hh) h.textContent = hh;
  h.classList.toggle('on', !st.noHype);
}

export function refreshMenu() { lastKey = ''; }

/** „3.450 / 10.000“ bzw. „12,3 Mio. / 100 Mio.“ für Meilenstein-Fortschritt. */
function milesNum(have, goal) {
  const f = (v) => (v >= 1e6 ? `${(v / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mio.` : fmtInt(v));
  return `${f(Math.min(have, goal))} / ${f(goal)}`;
}

// ---------- Reiter „Stockwerke“ (Etagen-Upgrades + Etagen-Übersicht) ----------
const big = (v) => (v >= 1e9 ? `${(v / 1e9).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mrd.`
  : v >= 1e6 ? `${(v / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mio.` : fmtInt(v));
function floorsInfo() {
  const info = hooks.floorInfo ? hooks.floorInfo() : [];
  return { floors: info.filter((x) => x.name), end: info.find((x) => !x.name) || {} };
}
/** Ändert sich etwas an den Etagen (Fortschritt in Promille, offen, leer), wird der Reiter neu aufgebaut. */
function floorsKeyOf() {
  const { floors, end } = floorsInfo();
  return `${floors.map((x) => `${x.open}${x.here}${Math.floor(x.left / Math.max(1, x.packs / 1000))}${x.left === 0}`).join(',')}|${end.grass}|${end.won}|${end.lead}`;
}
/** Kopf des Reiters „Stockwerke“: Gras anfassen (am Ende) und Erklärung. Die Etagen-Upgrades folgen darunter. */
function renderFloors(list, s) {
  const { end } = floorsInfo();
  if (end.grass || end.won) {
    const el = document.createElement('div');
    el.className = 'up key grass' + (end.won ? ' maxed' : ' can');
    el.innerHTML = `<div class="badge">LETZTES UPGRADE</div>
      <div class="up-head"><b>🌱 Gras anfassen</b><small>${end.won ? 'erledigt' : 'kostenlos'}</small></div>
      <div class="up-desc">Der Laden ist leer. Jedes einzelne Pack ist geöffnet. Zeit, mal rauszugehen.</div>
      <button ${end.won ? 'disabled' : ''}>${end.won ? 'Gewonnen!' : '0,00 $ – Gras anfassen'}</button>`;
    el.querySelector('button').onclick = () => hooks.touchGrass();
    list.appendChild(el);
  }
  const share = (s.unlockShare * 100).toFixed(0);
  const note = document.createElement('div');
  note.className = 'up note';
  note.innerHTML = `<b>Fünf Etagen voller Packs</b><div class="up-desc">Jede Etage ist größer und voller als die darunter, mit teureren Boostern. Bei ${share} % geht die Treppe zur nächsten Etage auf, und neue Upgrades werden frei. Deine Upgrades, Stationen und Helfer nimmst du mit. Sind alle Etagen leer, hast du gewonnen.${end.lead ? `<br><span>🛗 Lastenaufzug: Die Grenzen vom ${end.lead} gelten schon.</span>` : ''}</div>`;
  list.appendChild(note);
}
/** Übersicht aller Etagen mit „Hingehen“ (unter den Etagen-Upgrades). */
function renderFloorList(list, s) {
  const { floors } = floorsInfo();
  const share = (s.unlockShare * 100).toFixed(0);
  const head = document.createElement('div');
  head.className = 'up note';
  head.innerHTML = '<b>🏢 Die Etagen</b><div class="up-desc">Hingehen lädt die Halle dieser Etage. Komplett leere Etagen tragen ein 🔦 und zählen für die Taschenlampe.</div>';
  list.appendChild(head);
  for (const x of floors) {
    const done = 1 - x.left / x.packs;
    const el = document.createElement('div');
    el.className = 'up floor' + (x.open ? '' : ' locked') + (x.here ? ' here' : '');
    el.innerHTML = `
      <div class="up-head"><b>${x.open ? '' : '🔒 '}${x.name}</b>${x.open && x.left === 0 ? '<small>🔦 leer</small>' : ''}</div>
      <div class="up-desc">${big(x.packs)} Packs · ${x.booster} · Kartenwert ×${x.value}${x.sets ? `<br><small class="floor-sets">${x.sets}</small>` : ''}<br><span>${x.open ? `${fmtInt(x.left)} übrig · ${(done * 100).toFixed(1).replace('.', ',')} % geöffnet` : `Öffnet bei ${share} % der Etage darunter`}</span></div>
      <div class="up-mile"><i style="width:${(done * 100).toFixed(2)}%"></i></div>
      <button ${x.open && !x.here ? '' : 'disabled'}>${x.here ? 'Du bist hier' : x.open ? 'Hingehen' : 'Gesperrt'}</button>`;
    el.querySelector('button').onclick = () => hooks.travel(x.f);
    list.appendChild(el);
  }
}

// ---------- Reiter „Booster“ (Sorten dieser Etage, boosters.js) ----------
const times = (v) => `×${String(Math.round(v * 10) / 10).replace('.', ',')}`;
function renderBoosters() {
  const list = $('upgrades');
  const b = hooks.boosterInfo ? hooks.boosterInfo() : null;
  for (const x of $('tabs').children) x.classList.toggle('on', x.dataset.tab === tab);
  if (!b) return;
  const key = `booster|${b.sel.set}|${b.sel.grade}|${b.grades.map((g) => (g.open ? 1 : 0)).join('')}|${b.sets.map((x) => x.sub).join('|')}`;
  if (key === lastKey) return;
  lastKey = key;
  list.innerHTML = '';
  const note = document.createElement('div');
  note.className = 'up note';
  note.innerHTML = `<b>Booster-Sorten · ${b.floor}</b><div class="up-desc">Du und deine Öffner reißen gerade <b>${b.name}</b> auf. Jedes Magic-Set ist ein eigener Booster mit seinen echten Karten und Seltenheiten. „Gemischt“: jedes Pack ist ein Booster des Sets aus seinem Regal. Wählst du ein Set, öffnen alle nur noch dieses Set und füllen gezielt seine Album-Seite. Ein Pack bleibt ein Pack: Wertvollere Qualitätsstufen bringen mehr Geld pro Pack, öffnen sich aber langsamer. Die Wahl gilt nur für diese Etage.${b.later ? `<br><small>${b.deck ? '' : `Hier stehen ${b.sets.length - 1} der ${b.total} Sets (${b.years}). `}${b.later}</small>` : ''}</div>`;
  list.appendChild(note);
  const sets = document.createElement('div');
  sets.className = 'up note booster-cols';
  sets.innerHTML = '<b>Set</b><div class="up-desc">Kostet nichts extra und ändert nicht die Öffnungsdauer.</div><div class="opts"></div>';
  for (const c of b.sets) {
    const btn = document.createElement('button');
    btn.className = c.id === b.sel.set ? 'on' : '';
    btn.style.setProperty('--c', c.hex);
    btn.title = c.sub;
    btn.textContent = `${c.done ? '🏆 ' : ''}${c.name}`;
    btn.insertAdjacentHTML('beforeend', `<small style="display:block;font-weight:600;opacity:.75">${c.sub}</small>`);
    btn.onclick = () => hooks.setBooster({ set: c.id });
    sets.querySelector('.opts').appendChild(btn);
  }
  if (b.sets.length > 1) list.appendChild(sets); // Deckbau-Spielstand: keine Set-Wahl, jedes Set hat eigene Regale
  for (const g of b.grades) {
    const on = g.id === b.sel.grade;
    const el = document.createElement('div');
    el.className = 'up booster-grade' + (g.open ? '' : ' locked') + (on ? ' here' : '') + (g.id === 2 ? ' key' : '');
    const perks = g.id ? `Öffnen dauert ${times(g.time)} so lang · Kartenwert ${times(g.value)} · Mythic +${Math.round(g.mythic * 100)} % · Foil +${Math.round(g.foil * 100)} % · Bonus-Treffer ${times(g.hit)} · Special Art ${times(g.special)}` : 'Die normale Sorte: schnell geöffnet, Etage wird am schnellsten leer.';
    el.innerHTML = `${g.id === 2 ? '<div class="badge">SAMMLER</div>' : ''}
      <div class="up-head"><b>${g.open ? '' : '🔒 '}${g.name}</b><small>⏱ ${times(g.time)}</small></div>
      <div class="up-desc">${perks}${g.open ? '' : `<br><span>Freischalten: ${fmtInt(g.req)} Packs geöffnet (${fmtInt(b.opened)} bisher) oder 1. Stock erreicht</span>`}</div>
      <button ${g.open && !on ? '' : 'disabled'}>${on ? 'Wird geöffnet' : g.open ? 'Diese Sorte öffnen' : 'Gesperrt'}</button>`;
    el.querySelector('button').onclick = () => hooks.setBooster({ grade: g.id });
    list.appendChild(el);
  }
}

/** Abschluss: „Gras anfassen“ gekauft. */
export function showWin(stats, onClose) {
  $('win-stats').textContent = `${fmtInt(stats.opened)} Packs geöffnet · ${fmtMoney(stats.earned)} verdient`;
  if (stats.achAll) $('win-ach-count').textContent = `Erfolge: ${fmtInt(stats.ach)} von ${fmtInt(stats.achAll)}.`;
  $('win').classList.add('show');
  $('win-close').onclick = () => { $('win').classList.remove('show'); onClose(); };
}

// ---------- Reiter „Ton“ ----------
const SOUND_ROWS = [
  ['master', 'Gesamt', 'alles zusammen'],
  ['music', 'Musik', 'ruhiger Groove, jede Etage klingt anders, wird bei Serien und Treffern lebhafter'],
  ['sfx', 'Effekte', 'Aufreißen, Highlights, Kasse, Schritte'],
  ['amb', 'Laden', 'Lüftung, Neonröhren und der Reißwolf am Fallrohr'],
];
function renderSound() {
  const list = $('upgrades');
  if (lastKey === 'ton') return;
  lastKey = 'ton';
  for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === tab);
  list.innerHTML = '';
  const head = document.createElement('div');
  head.className = 'up note';
  head.innerHTML = `<b>Ton und Musik</b><div class="up-desc">Alle Töne entstehen direkt im Spiel, ganz ohne Internet. <b>M</b> schaltet den Ton jederzeit an und aus. Gerade läuft: Musik „${musicName()}“.</div>`;
  list.appendChild(head);
  const mute = document.createElement('div');
  mute.className = 'up snd note';
  const mb = document.createElement('button');
  const paint = () => { mb.textContent = audioSettings.muted ? '🔇 Ton ist aus – einschalten' : '🔊 Ton ist an – stumm schalten'; };
  paint();
  mb.onclick = () => { toggleMute(); paint(); };
  mute.appendChild(mb);
  // Testton + Anzeige, ob der Browser den Ton wirklich durchlässt (Tablets blockieren ihn bis zum ersten Tippen)
  const tb = document.createElement('button');
  const st = document.createElement('div');
  st.className = 'up-desc';
  const dg = document.createElement('div');
  dg.className = 'up-desc snd-diag';
  const paintSt = () => {
    const o = outputState();
    st.textContent = o === 'running' ? 'Tonausgabe läuft. Hörst du trotzdem nichts: unten den anderen Ausgabeweg wählen (PC-Audio oder Handy-Audio), sonst die Medien-Lautstärke am Gerät prüfen.' : o === 'blocked' ? 'Der Browser hält den Ton noch an. Tippe auf „Testton“, dann sollte er laufen.' : 'Ton startet mit dem ersten Antippen.';
    dg.textContent = diag();
  };
  const later = () => { setTimeout(paintSt, 300); setTimeout(paintSt, 1500); };
  tb.textContent = '🔔 Testton';
  tb.onclick = () => { testTone(); later(); };
  paintSt();
  mute.appendChild(tb);
  mute.appendChild(st);
  list.appendChild(mute);
  // Ausgabeweg: PC-Audio (WebAudio direkt) oder Handy-Audio (vorab berechnete Audiodateien, für den Samsung-Browser)
  const rt = document.createElement('div');
  rt.className = 'up snd snd-rt';
  rt.innerHTML = `<div class="up-head"><b>Ausgabeweg</b></div><div class="up-desc"><b>PC-Audio</b> spielt den Ton direkt ab, wie bisher. <b>Handy-Audio</b> rechnet jeden Ton vorher aus und spielt ihn als Audiodatei ab. Das hilft, wenn ein Browser (z. B. Samsung Internet) stumm bleibt. Im Samsung-Browser ist Handy-Audio voreingestellt.${SAMSUNG ? ' Dein Browser: Samsung Internet.' : ''}</div>`;
  const rb = document.createElement('div');
  rb.className = 'snd-route';
  const routes = [['pc', '💻 PC-Audio'], ['handy', '📱 Handy-Audio']];
  const paintRt = () => { for (const b of rb.children) b.classList.toggle('on', b.dataset.r === routeNow()); };
  for (const [r, name] of routes) {
    const b = document.createElement('button');
    b.dataset.r = r; b.textContent = name;
    b.onclick = () => { setRoute(r); paintRt(); testTone(); later(); };
    rb.appendChild(b);
  }
  paintRt();
  rt.appendChild(rb);
  rt.appendChild(dg);
  list.appendChild(rt);
  for (const [k, name, desc] of SOUND_ROWS) {
    const row = document.createElement('div');
    row.className = 'up snd';
    row.innerHTML = `<div class="up-head"><b>${name}</b><small>${Math.round(audioSettings[k] * 100)} %</small></div><div class="up-desc">${desc}</div><input type="range" min="0" max="100" step="1" value="${Math.round(audioSettings[k] * 100)}">`;
    const inp = row.querySelector('input');
    const lab = row.querySelector('small');
    inp.oninput = () => {
      setVolume(k, inp.value / 100); lab.textContent = `${inp.value} %`;
      if (audioSettings.muted) { toggleMute(false); paint(); }
      if (k === 'sfx' || k === 'master') sfx.coin();
    };
    inp.onkeydown = (e) => { if (/^(Arrow|Home|End|Page)/.test(e.key)) e.stopPropagation(); };
    row.appendChild(inp);
    list.appendChild(row);
  }
}

// ---------- Helfer-Kette (Reiter „Einrichtung“ und „Personal“) ----------
const CHAIN_ROWS = [['robots', '🤖 Roboter bringen'], ['openers', '📦 Öffner schaffen'], ['graders', '🔍 Graderinnen schaffen'], ['belts', '🛤️ Bänder tragen']];
/** Kasten oben im Reiter: wird in place aktualisiert, damit die Knöpfe darunter stehen bleiben. */
function chainBox(list) {
  const c = hooks.chain && hooks.chain();
  let el = $('chain');
  if (!c || !c.slow) { if (el) el.remove(); return; }
  if (!el || el.parentNode !== list) { if (el) el.remove(); el = document.createElement('div'); el.id = 'chain'; el.className = 'up note'; list.prepend(el); }
  const top = Math.max(c.robots, c.openers, c.graders, 1e-9);
  const rate = (v) => (v < 10 ? v.toFixed(1).replace('.', ',') : fmtInt(v));
  const html = `<b>🔗 Deine Kette</b>${CHAIN_ROWS.map(([k, name]) => `<div class="ch${c.slow === k ? ' slow' : ''}"><span>${name}</span><i><u style="width:${Math.max(3, Math.min(100, (100 * c[k]) / top)).toFixed(0)}%"></u></i><em>${rate(c[k])} Packs/s</em></div>`).join('')}
    <div class="up-desc">🐌 Engpass: ${SLOW_TIP[c.slow]} hilft am meisten.${c.hints.map((h) => `<br>⚠️ ${h}`).join('')}</div>`;
  if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
}

// ---------- Reiter „Einrichtung“ ----------
function renderFurniture(st) {
  const list = $('upgrades');
  const key = `einrichtung|${JSON.stringify(st.levels)}|${JSON.stringify(st.storage)}|${st.stations.length}|${st.reached}`;
  if (key !== lastKey) {
    lastKey = key;
    for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === tab);
    list.innerHTML = '';
    const note = document.createElement('div');
    note.className = 'up note';
    note.innerHTML = '<b>Laden einrichten</b><div class="up-desc">Der erste Öffnungstisch kommt automatisch mit dem ersten NPC-Öffner, die erste Sammelstation mit dem ersten Regal-Roboter, die erste Grading-Station mit dem Upgrade „Grading-Tisch“. Weitere stellst du selbst auf. An jeden Tisch und jede Grading-Station passen 2 Helfer. Mit <b>Mergern</b> fasst du bis zu 3 Bänder zu einem zusammen, so bekommst du mehr Stationen an die 6 Anschlüsse des Fallrohrs. Jede Bandstufe trägt nur eine bestimmte Menge Karten pro Sekunde. Im Laden <b>B</b> drücken: Stationen anklicken zum Versetzen, <b>R</b> dreht, <b>Entf</b> baut Stationen ab und entfernt Deko. Helfer verteilst du im Reiter „Personal“ oder per Klick auf den Helfer.</div>';
    list.appendChild(note);
    for (const f of FURNITURE) {
      const lvl = st.levels[f.id] || 0;
      const placed = st.stations.filter((x) => x.type === f.type).length;
      const stored = st.storage[f.type] || 0;
      const el = document.createElement('div');
      el.className = 'up';
      el.dataset.fid = f.id;
      el.innerHTML = `
        <div class="up-head"><b>${f.name}</b><small>${lvl} / ${maxOf(f)} gekauft${maxOf(f) < fullMax(f) ? ' 🔒' : ''}</small></div>
        <div class="up-desc">${f.desc}<br><span>${placed} aufgestellt${stored ? ` · ${stored} im Lager` : ''}</span></div>
        ${nextCapText(f) ? `<div class="up-cap">Etagen-Grenze · ${nextCapText(f)}</div>` : ''}
        <button class="buy"></button>${stored ? '<button class="place">Jetzt aufstellen</button>' : ''}`;
      el.querySelector('.buy').onclick = () => hooks.buyFurniture(f);
      const pl = el.querySelector('.place');
      if (pl) pl.onclick = () => hooks.place(f.type);
      list.appendChild(el);
    }
  }
  chainBox(list);
  for (const el of list.querySelectorAll('.up[data-fid]')) {
    const f = FURNITURE.find((x) => x.id === el.dataset.fid);
    const lvl = st.levels[f.id] || 0;
    const maxed = lvl >= maxOf(f);
    const cost = upgradeCost(f, lvl);
    const can = !maxed && st.money >= cost;
    el.className = 'up' + (maxed ? ' maxed' : can ? ' can' : '');
    const btn = el.querySelector('.buy');
    btn.disabled = !can;
    const label = maxed ? (lvl < fullMax(f) ? (maxOf(f) ? 'Grenze dieser Etage' : 'Ab 1. Stock') : 'Maximal') : fmtMoney(cost);
    if (btn.textContent !== label) btn.textContent = label;
  }
}

// ---------- Reiter „Personal“ ----------
function renderCrew(st) {
  const list = $('upgrades');
  const crew = hooks.crew ? hooks.crew() : [];
  const key = `personal|${JSON.stringify(crew)}`;
  if (key === lastKey) { chainBox(list); return; }
  lastKey = key;
  for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === tab);
  list.innerHTML = '';
  chainBox(list);
  if (!crew.length) {
    const el = document.createElement('div');
    el.className = 'up note';
    el.innerHTML = '<b>Noch keine Helfer</b><div class="up-desc">Helfer gibt es im Reiter „Helfer“ (im Erdgeschoss nur wenige, jede Etage erlaubt mehr). Danach teilst du sie hier den Stationen zu.</div>';
    list.appendChild(el);
    return;
  }
  for (const c of crew) {
    const el = document.createElement('div');
    el.className = 'up crew';
    el.innerHTML = `<div class="up-head"><b>${c.name}</b></div><div class="opts"></div>`;
    const opts = el.querySelector('.opts');
    for (const o of c.options) {
      const b = document.createElement('button');
      b.textContent = o.info ? `${o.label} (${o.info})` : o.label;
      if (o.id === c.current) b.classList.add('on');
      b.disabled = o.full && o.id !== c.current;
      b.onclick = () => hooks.assign(c.kind, c.slot, o.id);
      opts.appendChild(b);
    }
    list.appendChild(el);
  }
}
