// HUD, Upgrade-Menü, Karten-Enthüllung, schwebende Zahlen und Töne.
import { UPGRADES, CATEGORIES, FURNITURE, upgradeCost, derive, fmtMoney, fmtInt, COLORS, RARITY } from './state.js';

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
let revealTimer = null;
export function revealPack(cards) {
  const box = $('reveal');
  box.innerHTML = '';
  const sorted = cards.slice().sort((a, b) => a.v - b.v);
  sorted.forEach((c, i) => {
    const el = document.createElement('div');
    el.className = `card r-${c.r}${c.foil ? ' foil' : ''}`;
    el.style.setProperty('--c', COLORS[c.c].hex);
    el.style.setProperty('--i', i);
    el.style.setProperty('--rot', `${(i - (sorted.length - 1) / 2) * 4}deg`);
    el.innerHTML = `<i></i><em>${c.r === 'S' ? '★' : c.r}</em>`;
    box.appendChild(el);
  });
  box.className = 'show';
  const best = sorted[sorted.length - 1];
  if (best.r === 'M' || best.r === 'S' || best.v >= 5) {
    const tag = best.r === 'S' ? 'SPECIAL ART!' : best.r === 'M' ? 'MYTHIC!' : best.foil ? 'FOIL!' : 'Treffer!';
    const el = document.createElement('div');
    el.className = `hit r-${best.r}`;
    el.innerHTML = `<b>${tag}</b><span>${best.name || RARITY[best.r].name}${best.foil ? ' (Foil)' : ''}</span><strong>${fmtMoney(best.v)}</strong>`;
    box.appendChild(el);
    best.r === 'R' ? sfx.rare() : sfx.mythic();
  } else if (best.r === 'R' && best.v > 2.6) {
    sfx.rare();
  }
  clearTimeout(revealTimer);
  revealTimer = setTimeout(() => { box.className = ''; }, best.r === 'M' || best.r === 'S' ? 2200 : 1300);
}

// ---------- Upgrade-Menü ----------
const de = (t) => t.replace(/(\d)\.(\d)/g, '$1,$2');
let tab = 'regal';
let onBuy = null;
let lastKey = '';
let currentState = () => null;
let hooks = {};
// Zusätzliche Reiter neben den Upgrades: Einrichtung (Stationen kaufen/aufstellen) und Personal (Helfer zuweisen)
const EXTRA_TABS = [{ id: 'einrichtung', name: 'Einrichtung' }, { id: 'personal', name: 'Personal' }];
export function initMenu(buy, onClose, onReset, getState, extra = {}) {
  onBuy = buy;
  currentState = getState;
  hooks = extra;
  const tabs = $('tabs');
  tabs.innerHTML = '';
  for (const c of [...CATEGORIES, ...EXTRA_TABS]) {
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
  if (tab === 'einrichtung') return renderFurniture(st);
  if (tab === 'personal') return renderCrew(st);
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
    note.innerHTML = '<b>Laden einrichten</b><div class="up-desc">Gekaufte Stationen stellst du selbst auf. Im Laden <b>B</b> drücken: Stationen anklicken zum Versetzen, <b>R</b> dreht. Helfer verteilst du im Reiter „Personal“ oder per Klick auf den Helfer.</div>';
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
