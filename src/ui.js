// HUD, Upgrade-Menü, Karten-Enthüllung, Sammelalbum, schwebende Zahlen und Töne.
import { UPGRADES, CATEGORIES, upgradeCost, derive, fmtMoney, fmtInt, cardName } from './state.js';
import { CARDS, RARITY_NAMES, cardUrl, cardBackUrl } from './cards.js';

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
export function updateHud(st, s, info) {
  $('money').textContent = fmtMoney(st.money);
  $('counter').textContent = `${fmtInt(info.left)} Packs übrig`;
  const pct = Math.min(1, info.opened / info.needed);
  $('progress-fill').style.width = `${(pct * 100).toFixed(2)}%`;
  $('progress-text').textContent = st.unlocked
    ? '1. Stock freigeschaltet!'
    : `${(pct * 98).toFixed(1).replace('.', ',')} % von 98 % bis zum 1. Stock`;
  const h = st.hands;
  let hand = 'Hände frei';
  if (h.kind === 'packs') hand = `${fmtInt(h.n)} / ${fmtInt(s.carry)} Packs in der Hand`;
  if (h.kind === 'raw') hand = `${fmtInt(h.n)} ungegradete Karten in der Hand`;
  if (h.kind === 'graded') hand = `${fmtInt(h.n)} gegradete Karten (${fmtMoney(h.value * s.valueMult)})`;
  $('hands').textContent = hand;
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
  return el;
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
    wrap.appendChild(cardEl(best, 'big'));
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
      el.innerHTML = `<img src="${cardUrl(c.id, tab.special)}" alt="" draggable="false"><span>×${fmtInt(n)}</span>`;
      el.onclick = () => {
        $('album-zoom').innerHTML = `<img src="${cardUrl(c.id, tab.special)}" alt="">`;
        $('album-zoom').classList.add('show');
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
let onBuy = null;
let lastKey = '';
let currentState = () => null;
export function initMenu(buy, onClose, onReset, getState) {
  onBuy = buy;
  currentState = getState;
  const tabs = $('tabs');
  tabs.innerHTML = '';
  for (const c of CATEGORIES) {
    const b = document.createElement('button');
    b.textContent = c.name; b.dataset.tab = c.id;
    b.onclick = () => { tab = c.id; lastKey = ''; renderMenu(currentState()); };
    tabs.appendChild(b);
  }
  $('menu-close').onclick = onClose;
  $('menu-reset').onclick = () => {
    if ($('menu-reset').dataset.armed) { onReset(); return; }
    $('menu-reset').dataset.armed = '1';
    $('menu-reset').textContent = 'Wirklich? Nochmal klicken';
    setTimeout(() => { delete $('menu-reset').dataset.armed; $('menu-reset').textContent = 'Spielstand zurücksetzen'; }, 3000);
  };
}

export function renderMenu(st) {
  const s = derive(st.levels);
  $('menu-money').textContent = fmtMoney(st.money);
  const key = `${tab}|${JSON.stringify(st.levels)}|${st.unlocked}`;
  const list = $('upgrades');
  if (key !== lastKey) {
    // Aufbau nur bei Tab- oder Stufenwechsel, damit Klicks nicht ins Leere gehen
    lastKey = key;
    for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === tab);
    list.innerHTML = '';
    for (const u of UPGRADES.filter((x) => x.cat === tab)) {
      const lvl = st.levels[u.id] || 0;
      const maxed = lvl >= u.max;
      const n = derive({ ...st.levels, [u.id]: lvl + 1 });
      const el = document.createElement('div');
      el.className = 'up';
      el.dataset.id = u.id;
      el.innerHTML = `
        <div class="up-head"><b>${u.name}</b><small>Stufe ${lvl}${u.max ? ' / ' + u.max : ''}</small></div>
        <div class="up-desc">${de(u.desc(s))} ${maxed ? '' : `<span>${de(u.next(s, n))}</span>`}</div>
        <button></button>`;
      el.querySelector('button').onclick = () => onBuy(u);
      list.appendChild(el);
    }
    if (st.unlocked) {
      const el = document.createElement('div');
      el.className = 'up note';
      el.innerHTML = '<b>Demo-Ende erreicht</b><div class="up-desc">Der 1. Stock (10 Mio. Packs) ist frei. Er kommt in der nächsten Version.</div>';
      list.appendChild(el);
    }
  }
  for (const el of list.querySelectorAll('.up[data-id]')) {
    const u = UPGRADES.find((x) => x.id === el.dataset.id);
    const lvl = st.levels[u.id] || 0;
    const maxed = lvl >= u.max;
    const cost = upgradeCost(u, lvl);
    const can = !maxed && st.money >= cost;
    el.className = 'up' + (maxed ? ' maxed' : can ? ' can' : '');
    const btn = el.querySelector('button');
    btn.disabled = !can;
    const label = maxed ? 'Maximal' : fmtMoney(cost);
    if (btn.textContent !== label) btn.textContent = label;
  }
}

export function refreshMenu() { lastKey = ''; }
