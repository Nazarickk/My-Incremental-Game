// HUD, Upgrade-Menü, Karten-Enthüllung, Sammelalbum, schwebende Zahlen und Töne.
import { FURNITURE, fmtMoney, fmtInt, cardName } from './state.js';
import { UPGRADES, CATEGORIES, upgradeCost, derive, bulkCost, isUnlocked, reqText, nextMilestone, maxOf } from './upgrades.js';
import { CARDS, RARITY_NAMES, cardUrl, cardBackUrl } from './cards.js';
import { addFx, cardNode, attachTilt, raysNode } from './cardfx.js';

const $ = (id) => document.getElementById(id);

// ---------- Töne (WebAudio, ohne Dateien) ----------
let ac = null;
function ctx() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, dur, type = 'sine', vol = 0.08, delay = 0, slide = 0) {
  const a = ctx(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.12) {
  const a = ctx(); if (!a) return;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800;
  const g = a.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(a.destination); s.start();
}
export const sfx = {
  grab: () => tone(520, 0.08, 'triangle', 0.06, 0, 200),
  drop: () => tone(300, 0.1, 'triangle', 0.06, 0, -120),
  rip: () => noise(0.22, 0.1),
  stamp: () => { tone(140, 0.08, 'square', 0.05); tone(90, 0.12, 'sine', 0.08, 0.02); },
  coin: () => { tone(988, 0.08, 'square', 0.04); tone(1319, 0.18, 'square', 0.04, 0.07); },
  rare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.06, i * 0.07)),
  mythic: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.25, 'square', 0.045, i * 0.06)),
  buy: () => { tone(660, 0.08, 'triangle', 0.06); tone(880, 0.14, 'triangle', 0.06, 0.08); },
  nope: () => tone(160, 0.15, 'sawtooth', 0.04),
  unlock: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 'triangle', 0.07, i * 0.12)),
};

// ---------- HUD ----------
const FLOOR_SHORT = ['EG', '1. Stock', '2. Stock', '3. Stock', 'Dachboden'];
export function updateHud(st, s, info) {
  $('money').textContent = fmtMoney(st.money);
  $('counter').textContent = `${fmtInt(info.left)} Packs übrig`;
  const pct = info.next ? Math.min(1, info.done / 0.98) : info.done;
  $('progress-fill').style.width = `${(pct * 100).toFixed(2)}%`;
  const done = (info.done * 100).toFixed(1).replace('.', ',');
  const here = FLOOR_SHORT[info.floor];
  $('progress-text').textContent = info.next
    ? `${here}: ${done} % von 98 % bis zum ${info.next}`
    : `${here}: ${done} % geöffnet`;
  const h = st.hands;
  let hand = 'Hände frei';
  if (h.kind === 'packs') hand = `${fmtInt(h.n)} / ${fmtInt(s.carry)} Packs in der Hand`;
  if (h.kind === 'graded') hand = `${fmtInt(h.n)} gegradete Karten (${fmtMoney(h.value * s.valueMult)})`;
  if (st.inProgress.length) hand += ` · reiße ${fmtInt(st.inProgress.reduce((a, e) => a + e.n, 0))} auf`;
  if (st.pocket.n) hand += ` · Tasche: ${fmtInt(st.pocket.n)} Karten (${fmtMoney(st.pocket.v * s.valueMult)})`;
  if (st.streak > 0) hand += ` · 🍀 Glückssträhne ${st.streak}`;
  $('hands').textContent = hand;
  const b = $('build');
  b.style.display = info.build ? 'block' : 'none';
  if (info.build && b.textContent !== info.build) b.textContent = info.build;
}

export function setPrompt(text) {
  const el = $('prompt');
  if (el.textContent !== text) el.textContent = text;
  el.style.opacity = text ? 1 : 0;
}

let toastTimer = null;
export function toast(text, kind = '') {
  const el = $('toast');
  el.textContent = text;
  el.className = `show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, 2200);
}

export function banner(title, sub) {
  const el = $('banner');
  el.innerHTML = `<b>${title}</b><span>${sub}</span>`;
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

// ---------- Karten-Enthüllung beim Öffnen ----------
// Die Karten fächern sich unten auf; der beste Treffer erscheint groß in der Mitte.
let revealTimer = null;
const HIT_TAG = { S: 'SPECIAL ART!', M: 'MYTHIC!', R: 'RARE!' };
function cardEl(c, cls = '') {
  const el = document.createElement('div');
  el.className = `tcg r-${c.r}${c.foil ? ' foil' : ''} ${cls}`;
  const img = document.createElement('img');
  img.src = cardUrl(c.id, c.r === 'S');
  img.alt = cardName(c);
  img.draggable = false;
  el.appendChild(img);
  return addFx(el);
}
export function revealPack(cards, fresh = new Set()) {
  const box = $('reveal');
  box.innerHTML = '';
  const sorted = cards.slice().sort((a, b) => a.v - b.v);
  const fan = document.createElement('div');
  fan.className = 'fan';
  const n = sorted.length;
  sorted.forEach((c, i) => {
    const el = cardEl(c, fresh.has(c) ? 'new' : '');
    el.style.setProperty('--i', i);
    el.style.setProperty('--rot', `${(i - (n - 1) / 2) * 3.2}deg`);
    el.style.setProperty('--x', `${(i - (n - 1) / 2) * 38}px`);
    if (fresh.has(c)) el.insertAdjacentHTML('beforeend', '<b class="badge">NEU</b>');
    fan.appendChild(el);
  });
  box.appendChild(fan);
  const best = sorted[n - 1];
  const big = best.r === 'M' || best.r === 'S' || best.r === 'R' || best.foil;
  if (big) {
    const wrap = document.createElement('div');
    wrap.className = `hit r-${best.r}`;
    const tag = HIT_TAG[best.r] || 'FOIL!';
    wrap.innerHTML = `<b>${best.foil && best.r !== 'S' ? `${tag.replace('!', '')} FOIL!` : tag}</b>`;
    if (best.r !== 'U' && best.r !== 'C') wrap.appendChild(raysNode(best.r));
    wrap.appendChild(cardEl(best, 'big sway'));
    wrap.insertAdjacentHTML('beforeend', `<strong>${fmtMoney(best.v)}</strong>`);
    box.appendChild(wrap);
    if (best.r === 'M' || best.r === 'S') sfx.mythic(); else sfx.rare();
  }
  box.className = 'show';
  clearTimeout(revealTimer);
  const t = best.r === 'M' || best.r === 'S' ? 3200 : big ? 2400 : 1600;
  revealTimer = setTimeout(() => { box.className = ''; }, t);
}

// ---------- Sammelalbum ----------
const ALBUM_TABS = [
  { id: 'alle', name: 'Alle', f: () => true },
  { id: 'glut', name: 'Glut', f: (c) => c.cols.length === 1 && c.cols[0] === 'glut' },
  { id: 'flut', name: 'Flut', f: (c) => c.cols.length === 1 && c.cols[0] === 'flut' },
  { id: 'hain', name: 'Hain', f: (c) => c.cols.length === 1 && c.cols[0] === 'hain' },
  { id: 'licht', name: 'Licht', f: (c) => c.cols.length === 1 && c.cols[0] === 'licht' },
  { id: 'schatten', name: 'Schatten', f: (c) => c.cols.length === 1 && c.cols[0] === 'schatten' },
  { id: 'multi', name: 'Mehrfarbig & Farblos', f: (c) => c.cols.length !== 1 },
  { id: 'special', name: 'Special Art', special: true, f: (c) => c.r === 'R' || c.r === 'M' },
];
let albumTab = 'alle';
let albumState = null;
export function initAlbum(onClose) {
  $('album-close').onclick = onClose;
  $('album-zoom').onclick = () => $('album-zoom').classList.remove('show');
  const tabs = $('album-tabs');
  for (const t of ALBUM_TABS) {
    const b = document.createElement('button');
    b.textContent = t.name; b.dataset.tab = t.id;
    b.onclick = () => { albumTab = t.id; renderAlbum(); };
    tabs.appendChild(b);
  }
}
export function openAlbum(st) {
  albumState = st;
  $('album').classList.add('show');
  renderAlbum();
}
export function closeAlbum() {
  $('album').classList.remove('show');
  $('album-zoom').classList.remove('show');
}
function renderAlbum() {
  const album = albumState.album || {};
  const tab = ALBUM_TABS.find((t) => t.id === albumTab);
  for (const b of $('album-tabs').children) b.classList.toggle('on', b.dataset.tab === albumTab);
  const found = CARDS.filter((c) => album[c.id]).length;
  const specials = CARDS.filter((c) => album[`s${c.id}`]).length;
  const specialTotal = CARDS.filter((c) => c.r === 'R' || c.r === 'M').length;
  $('album-count').textContent = `${found} / ${CARDS.length} Karten · ${specials} / ${specialTotal} Special Arts`;
  const grid = $('album-grid');
  grid.innerHTML = '';
  for (const c of CARDS.filter(tab.f)) {
    const key = tab.special ? `s${c.id}` : String(c.id);
    const n = album[key] || 0;
    const el = document.createElement('div');
    el.className = `slot r-${tab.special ? 'S' : c.r}${n ? '' : ' empty'}`;
    if (n) {
      const r = tab.special ? 'S' : c.r;
      el.appendChild(cardNode(cardUrl(c.id, tab.special), r));
      el.insertAdjacentHTML('beforeend', `<span>×${fmtInt(n)}</span>`);
      el.onclick = () => {
        const z = $('album-zoom');
        z.innerHTML = '';
        z.appendChild(attachTilt(cardNode(cardUrl(c.id, tab.special), r, 'zoomcard')));
        z.classList.add('show');
      };
    } else {
      el.innerHTML = `<img src="${cardBackUrl()}" alt="" draggable="false"><span>#${String(c.no).padStart(3, '0')} · ${RARITY_NAMES[c.r][0]}</span>`;
    }
    grid.appendChild(el);
  }
}

// ---------- Upgrade-Menü ----------
const de = (t) => t.replace(/(\d)\.(\d)/g, '$1,$2');
let tab = 'regal';
let amount = 1; // 1, 10 oder Infinity (Max)
let onBuy = null;
let lastKey = '';
let currentState = () => null;
let hooks = {};
// Zusätzliche Reiter neben den Upgrades: Einrichtung (Stationen kaufen/aufstellen) und Personal (Helfer zuweisen)
const EXTRA_TABS = [{ id: 'etagen', name: 'Etagen', icon: '🏢' }, { id: 'einrichtung', name: 'Einrichtung', icon: '🏗️' }, { id: 'personal', name: 'Personal', icon: '👥' }];
const ctxOf = (st) => ({ opened: st.stats.opened, levels: st.levels, reached: st.reached || 0 });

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
    el.innerHTML = `<div class="up-head"><b>🔒 ${u.key ? 'Gamechanger' : u.name}</b></div>
      <div class="up-desc">Freischalten: ${reqText(u)}</div>`;
    return el;
  }
  const add = u.key ? 1 : Math.max(1, Math.min(max - lvl, amount === Infinity ? 1 : amount));
  const n = derive({ ...st.levels, [u.id]: Math.min(max, lvl + add) });
  const mile = nextMilestone(u, lvl);
  el.className = 'up' + (u.key ? ' key' : '');
  el.innerHTML = `
    ${u.key ? '<div class="badge">GAMECHANGER</div>' : ''}
    <div class="up-head"><b>${u.name}</b><small>${u.key ? (maxed ? 'aktiv' : '') : `Stufe ${lvl} / ${max}`}</small></div>
    <div class="up-desc">${de(u.desc(s))} ${maxed || u.key ? '' : `<span>${de(u.next(s, n))}</span>`}</div>
    ${mile ? `<div class="up-mile">Meilenstein Stufe ${mile}: Wirkung ×2<i style="width:${((lvl % u.every) / u.every) * 100}%"></i></div>` : ''}
    <button></button>`;
  el.querySelector('button').onclick = () => onBuy(u, u.key ? 1 : amount);
  return el;
}

export function renderMenu(st) {
  const s = derive(st.levels);
  $('menu-money').textContent = fmtMoney(st.money);
  $('buy-amount').style.visibility = tab === 'einrichtung' || tab === 'personal' || tab === 'etagen' ? 'hidden' : '';
  if (tab === 'etagen') return renderFloors(st);
  if (tab === 'einrichtung') return renderFurniture(st);
  if (tab === 'personal') return renderCrew(st);
  const ctx = ctxOf(st);
  // Freischaltungen ändern sich mit geöffneten Packs; nur neu aufbauen, wenn sich etwas ändert
  const unlockedIds = UPGRADES.filter((u) => isUnlocked(u, ctx)).map((u) => u.id).join(',');
  const key = `${tab}|${amount}|${JSON.stringify(st.levels)}|${unlockedIds}`;
  const list = $('upgrades');
  if (key !== lastKey) {
    lastKey = key;
    for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === tab);
    for (const b of $('buy-amount').children) b.classList.toggle('on', b.dataset.v === String(amount));
    list.innerHTML = '';
    const ups = UPGRADES.filter((x) => x.cat === tab);
    // Gamechanger zuerst, gesperrte ans Ende
    ups.sort((a, b) => (isUnlocked(b, ctx) - isUnlocked(a, ctx)) || ((b.key ? 1 : 0) - (a.key ? 1 : 0)));
    for (const u of ups) list.appendChild(card(u, st, s));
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
    const label = maxed ? (u.key ? 'Gekauft' : 'Maximal') : `${n > 1 ? `+${n} · ` : ''}${fmtMoney(cost)}`;
    if (btn.textContent !== label) btn.textContent = label;
  }
}

export function refreshMenu() { lastKey = ''; }

// ---------- Reiter „Etagen“ ----------
const big = (v) => (v >= 1e9 ? `${(v / 1e9).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mrd.`
  : v >= 1e6 ? `${(v / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mio.` : fmtInt(v));
function renderFloors(st) {
  const list = $('upgrades');
  const info = hooks.floorInfo ? hooks.floorInfo() : [];
  const floors = info.filter((x) => x.name);
  const end = info.find((x) => !x.name) || {};
  const key = `etagen|${floors.map((x) => `${x.open}${x.here}${Math.floor(x.left / Math.max(1, x.packs / 1000))}`).join(',')}|${end.grass}|${end.won}`;
  for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === tab);
  if (key === lastKey) return;
  lastKey = key;
  list.innerHTML = '';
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
  const note = document.createElement('div');
  note.className = 'up note';
  note.innerHTML = '<b>Fünf Etagen voller Packs</b><div class="up-desc">Jede Etage ist größer und voller als die darunter, mit teureren Boostern. Bei 98 % geht die Treppe zur nächsten Etage auf, und neue Upgrades werden frei. Deine Upgrades, Stationen und Helfer nimmst du mit. Sind alle Etagen leer, hast du gewonnen.</div>';
  list.appendChild(note);
  for (const x of floors) {
    const done = 1 - x.left / x.packs;
    const el = document.createElement('div');
    el.className = 'up floor' + (x.open ? '' : ' locked') + (x.here ? ' here' : '');
    el.innerHTML = `
      <div class="up-head"><b>${x.open ? '' : '🔒 '}${x.name}</b></div>
      <div class="up-desc">${big(x.packs)} Packs · ${x.booster} · Kartenwert ×${x.value}<br><span>${x.open ? `${fmtInt(x.left)} übrig · ${(done * 100).toFixed(1).replace('.', ',')} % geöffnet` : 'Öffnet bei 98 % der Etage darunter'}</span></div>
      <div class="up-mile"><i style="width:${(done * 100).toFixed(2)}%"></i></div>
      <button ${x.open && !x.here ? '' : 'disabled'}>${x.here ? 'Du bist hier' : x.open ? 'Hingehen' : 'Gesperrt'}</button>`;
    el.querySelector('button').onclick = () => hooks.travel(x.f);
    list.appendChild(el);
  }
}

/** Abschluss: „Gras anfassen“ gekauft. */
export function showWin(stats, onClose) {
  $('win-stats').textContent = `${fmtInt(stats.opened)} Packs geöffnet · ${fmtMoney(stats.earned)} verdient`;
  $('win').classList.add('show');
  $('win-close').onclick = () => { $('win').classList.remove('show'); onClose(); };
}

// ---------- Reiter „Einrichtung“ ----------
function renderFurniture(st) {
  const list = $('upgrades');
  const key = `einrichtung|${JSON.stringify(st.levels)}|${JSON.stringify(st.storage)}|${st.stations.length}`;
  if (key !== lastKey) {
    lastKey = key;
    for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === tab);
    list.innerHTML = '';
    const note = document.createElement('div');
    note.className = 'up note';
    note.innerHTML = '<b>Laden einrichten</b><div class="up-desc">Der erste Öffnungstisch kommt automatisch mit dem ersten NPC-Öffner, die erste Grading-Station mit dem Upgrade „Grading-Tisch“. Weitere stellst du selbst auf. Im Laden <b>B</b> drücken: Stationen anklicken zum Versetzen, <b>R</b> dreht, <b>Entf</b> baut Stationen ab und entfernt Deko. Helfer verteilst du im Reiter „Personal“ oder per Klick auf den Helfer.</div>';
    list.appendChild(note);
    for (const f of FURNITURE) {
      const lvl = st.levels[f.id] || 0;
      const placed = st.stations.filter((x) => x.type === f.type).length;
      const stored = st.storage[f.type] || 0;
      const el = document.createElement('div');
      el.className = 'up';
      el.dataset.fid = f.id;
      el.innerHTML = `
        <div class="up-head"><b>${f.name}</b><small>${lvl} / ${f.max} gekauft</small></div>
        <div class="up-desc">${f.desc}<br><span>${placed} aufgestellt${stored ? ` · ${stored} im Lager` : ''}</span></div>
        <button class="buy"></button>${stored ? '<button class="place">Jetzt aufstellen</button>' : ''}`;
      el.querySelector('.buy').onclick = () => hooks.buyFurniture(f);
      const pl = el.querySelector('.place');
      if (pl) pl.onclick = () => hooks.place(f.type);
      list.appendChild(el);
    }
  }
  for (const el of list.querySelectorAll('.up[data-fid]')) {
    const f = FURNITURE.find((x) => x.id === el.dataset.fid);
    const lvl = st.levels[f.id] || 0;
    const maxed = lvl >= f.max;
    const cost = upgradeCost(f, lvl);
    const can = !maxed && st.money >= cost;
    el.className = 'up' + (maxed ? ' maxed' : can ? ' can' : '');
    const btn = el.querySelector('.buy');
    btn.disabled = !can;
    const label = maxed ? 'Maximal' : fmtMoney(cost);
    if (btn.textContent !== label) btn.textContent = label;
  }
}

// ---------- Reiter „Personal“ ----------
function renderCrew(st) {
  const list = $('upgrades');
  const crew = hooks.crew ? hooks.crew() : [];
  const key = `personal|${JSON.stringify(crew)}`;
  if (key === lastKey) return;
  lastKey = key;
  for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === tab);
  list.innerHTML = '';
  if (!crew.length) {
    const el = document.createElement('div');
    el.className = 'up note';
    el.innerHTML = '<b>Noch keine Helfer</b><div class="up-desc">Helfer gibt es im Reiter „Automatisierung“. Danach teilst du sie hier den Stationen zu.</div>';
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
