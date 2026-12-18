// Oberfläche für den Commander-Deckbau [L]. Regeln und Export liegen in decks.js.
// Links: Karten aus dem Album (Suche, Filter). Rechts: Commander, Standardländer, Deckliste, Prüfung, Export.
import { CARDS, MSETS, RARITY_NAMES, cardEl, landUrl } from './cards.js';
import { cardNode } from './cardfx.js';
import { MLANDS, landByKey } from './mtgsets.js';
import { attachTilt } from './cardfx.js';
import {
  BASICS, DECK_SIZE, MAX_DECKS, TYPE_GROUPS, albumIds, artOf, basicCount, basicDesign, basicName, landDesigns, printOptions, cardProblem, checkDeck, cmdProblem, deckCount,
  deckFileName, deckText, ensureDecks, fillBasics, idOf, newDeck, setCommander, typeGroup,
} from './decks.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const POOL_LIMIT = 120; // so viele Karten (Designs) höchstens auf einmal
const PIP = { W: '#f8f1d0', U: '#7fb6ea', B: '#7c6f72', R: '#ef7a5a', G: '#6fbf73' };

let getSt = () => null;
let onChange = () => {};
let sfx = null;
// Filter der Album-Liste
const F = { q: '', col: 'alle', type: 'alle', fit: true };

const COL_FILTERS = [
  ['alle', 'Alle'], ['cmd', '★ Commander'], ['W', 'Weiß'], ['U', 'Blau'], ['B', 'Schwarz'], ['R', 'Rot'], ['G', 'Grün'], ['multi', 'Mehrfarbig'], ['C', 'Farblos'],
];

const deck = () => { const st = getSt(); ensureDecks(st); return st.decks[st.deckSel]; };
const pips = (c) => {
  const ci = [...idOf(c)];
  return ci.length ? ci.map((k) => `<i class="pip" style="background:${PIP[k]}" title="${k}"></i>`).join('') : '<i class="pip c" title="farblos"></i>';
};

/** Karte in einem Design als Element; ohne o: das im Deck gewählte (normal, Foil, Special Art, Sonderdruck). */
function designEl(id, cls, small, o = artOf(getSt(), deck(), id)) {
  return cardEl(id, o.special ? 'S' : CARDS[id].r, o.foil, cls, small, o.k);
}

function zoom(id, slot = null) {
  const z = $('album-zoom');
  z.innerHTML = '';
  const o = slot ? printOptions(getSt(), id).find((x) => x.slot === slot) : undefined;
  z.appendChild(attachTilt(designEl(id, 'zoomcard', false, o)));
  z.classList.add('show');
}

/** Auswahl des Designs, wenn mehr als eins im Album liegt. */
function designPick(st, d, id, empty = '') {
  const opts = printOptions(st, id);
  if (opts.length < 2) return empty;
  const cur = artOf(st, d, id).slot;
  return `<select class="dart" data-id="${id}" title="Design für Deck und Export">${opts.map((o) => `<option value="${o.slot}"${o.slot === cur ? ' selected' : ''}>🎨 ${esc(o.label)}</option>`).join('')}</select>`;
}

function changed(sound = 'drop') {
  onChange();
  if (sfx && sfx[sound]) sfx[sound]();
  render();
}

export function initDecks({ getState, change, close, toAlbum, sfx: s }) {
  getSt = getState; onChange = change; sfx = s;
  $('deck-close').onclick = close;
  $('deck-to-album').onclick = toAlbum;
  $('deck-pick').onchange = (e) => { getSt().deckSel = +e.target.value; changed('grab'); };
  $('deck-new').onclick = () => {
    const st = getSt();
    if (st.decks.length >= MAX_DECKS) { sfx && sfx.nope(); return; }
    st.decks.push(newDeck(`Deck ${st.decks.length + 1}`));
    st.deckSel = st.decks.length - 1;
    changed('grab');
  };
  $('deck-name').oninput = (e) => { deck().name = e.target.value.slice(0, 40); onChange(); renderPick(); };
  $('deck-del').onclick = () => {
    const st = getSt();
    const d = deck();
    const b = $('deck-del');
    // zweimal klicken, ohne Browser-Dialog
    if (!b.classList.contains('armed') && (d.cmd != null || d.cards.length || basicCount(d))) {
      b.classList.add('armed'); b.textContent = 'Wirklich löschen?';
      setTimeout(() => { b.classList.remove('armed'); b.textContent = 'Löschen'; }, 3000);
      return;
    }
    b.classList.remove('armed'); b.textContent = 'Löschen';
    st.decks.splice(st.deckSel, 1);
    ensureDecks(st);
    changed('grab');
  };
  $('deck-q').oninput = (e) => { F.q = e.target.value.trim().toLowerCase(); renderPool(); };
  $('deck-fit').onchange = (e) => { F.fit = e.target.checked; renderPool(); };
  const cf = $('deck-cols');
  for (const [id, name] of COL_FILTERS) {
    const b = document.createElement('button');
    b.textContent = name; b.dataset.f = id;
    b.onclick = () => { F.col = id; renderPool(); };
    cf.appendChild(b);
  }
  const tf = $('deck-type');
  tf.innerHTML = `<option value="alle">Alle Typen</option>${TYPE_GROUPS.map(([t, n]) => `<option value="${t}">${n}</option>`).join('')}`;
  tf.onchange = (e) => { F.type = e.target.value; renderPool(); };
  $('deck-fill').onclick = () => { if (fillBasics(deck())) changed(); else sfx && sfx.nope(); };
  $('deck-export').onclick = exportFile;
  $('deck-prints').onchange = (e) => { getSt().deckPrints = e.target.checked; onChange(); };
  $('deck-list').onchange = (e) => {
    if (e.target.id === 'deck-snow') { deck().snow = e.target.checked; changed('grab'); return; }
    const sel = e.target.closest('select.dart');
    if (!sel) return;
    const d = deck();
    if (!d.art) d.art = {};
    d.art[+sel.dataset.id] = sel.value;
    changed('grab');
  };
  $('deck-copy').onclick = copyText;
  // Klicks in Liste und Deck (ein Handler je Bereich)
  // Kartenraster links: jedes Design eine eigene Karte mit + / − / ★
  $('deck-pool').onclick = (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const id = +b.dataset.id;
    const slot = b.dataset.slot;
    const d = deck();
    if (!d.art) d.art = {};
    const a = b.dataset.a;
    if (a === 'add') {
      const inDeck = d.cards.includes(id) || d.cmd === id;
      if (!inDeck && deckCount(d) >= DECK_SIZE) { sfx && sfx.nope(); flash(`Das Deck hat schon ${DECK_SIZE} Karten.`); return; }
      if (!inDeck) d.cards.push(id);
      d.art[id] = slot; // Karte schon im Deck: nur das Design wechseln
      changed();
    } else if (a === 'rm') {
      if (d.cmd === id) d.cmd = null; else d.cards = d.cards.filter((x) => x !== id);
      changed('grab');
    } else if (a === 'cmd') {
      setCommander(d, id); d.art[id] = slot; changed();
    } else if (a === 'zoom') zoom(id, slot);
    else if (a === 'lplus' || a === 'lminus') landClick(a, b.dataset.k, b.dataset.land || '');
    else if (a === 'lzoom') landZoom(b.dataset.k, b.dataset.land || '');
  };
  $('deck-list').onclick = (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const d = deck();
    const a = b.dataset.a;
    const id = +b.dataset.id;
    if (a === 'rm') { d.cards = d.cards.filter((x) => x !== id); changed('grab'); }
    else if (a === 'uncmd') { d.cmd = null; changed('grab'); }
    else if (a === 'cmd') { setCommander(d, id); changed(); }
    else if (a === 'zoom') zoom(id);
    else if (a === 'bzero') { d.basics[b.dataset.k] = 0; changed('grab'); }
    else if (a === 'bplus' || a === 'bminus') {
      const k = b.dataset.k;
      if (a === 'bplus' && deckCount(d) >= DECK_SIZE) { sfx && sfx.nope(); return; }
      d.basics[k] = Math.max(0, d.basics[k] + (a === 'bplus' ? 1 : -1));
      changed('grab');
    }
  };
}

// ---------- Standardländer als Karten im Raster ----------
const BASIC_NAME = Object.fromEntries(BASICS);
const LAND_HEX = { W: '#f3ecd2', U: '#5b9dff', B: '#8a7a99', R: '#e8573a', G: '#3fae5a', C: '#c9c2b8' };
/** Beispielbild eines Landtyps ohne bestimmten Druck: der erste Druck dieses Typs. */
const sampleLand = (k) => MLANDS.find((l) => l.type === k && !l.snow) || null;
/** Karte eines Standardlands (Scryfall-Bild, sonst eine schlichte Karte mit Namen). */
function landEl(k, l, cls = '', small = true) {
  const p = l || sampleLand(k);
  const url = p ? landUrl(p.sid, small) : '';
  const el = cardNode(url, 'C', `land ${cls}`.trim());
  const img = el.querySelector('img');
  img.alt = BASIC_NAME[k];
  img.referrerPolicy = 'no-referrer';
  img.loading = 'lazy';
  const plain = () => { img.remove(); el.style.background = LAND_HEX[k]; el.insertAdjacentHTML('afterbegin', `<span class="lname">${BASIC_NAME[k]}</span>`); };
  if (!url) plain(); else img.onerror = plain;
  return el;
}
function landZoom(k, key) {
  const z = $('album-zoom');
  z.innerHTML = '';
  z.appendChild(attachTilt(landEl(k, landByKey(key) || null, 'zoomcard', false)));
  z.classList.add('show');
}
/** + / − an einer Land-Karte: Anzahl ändern und dieses Design wählen. */
function landClick(a, k, key) {
  const d = deck();
  if (!d.bart) d.bart = {};
  if (a === 'lplus') {
    if (deckCount(d) >= DECK_SIZE) { sfx && sfx.nope(); flash(`Das Deck hat schon ${DECK_SIZE} Karten.`); return; }
    d.basics[k] = (d.basics[k] || 0) + 1;
    d.bart[k] = key;
    changed('grab');
  } else {
    if (!d.basics[k]) return;
    d.basics[k]--;
    changed('grab');
  }
}
/** Land-Karten fürs Raster: je Landtyp „Standard“ plus jedes freigeschaltete Design. */
function landTiles(st, d, cmdCi) {
  const out = [];
  for (const [k, name] of BASICS) {
    if (F.type !== 'alle' && F.type !== 'Land') continue;
    if (F.col === 'cmd' || F.col === 'multi') continue;
    if ('WUBRG'.includes(F.col) && F.col.length === 1 && F.col !== k) continue;
    if (F.col === 'C' && k !== 'C') continue;
    if (F.fit && cmdCi && k !== 'C' && !cmdCi.has(k)) continue;
    if (F.q && !name.toLowerCase().includes(F.q) && !'basic land'.includes(F.q) && !(d.snow && 'snow'.includes(F.q))) continue;
    for (const l of [null, ...landDesigns(st, k)]) out.push({ k, name, l });
  }
  return out;
}

let flashT = 0;
function flash(text) {
  const el = $('deck-msg');
  el.textContent = text; el.classList.add('show');
  clearTimeout(flashT);
  flashT = setTimeout(() => el.classList.remove('show'), 2600);
}

const exportText = (d) => deckText(d, $('deck-headers').checked, $('deck-prints').checked ? getSt() : null);

function exportFile() {
  const d = deck();
  const blob = new Blob([exportText(d)], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = deckFileName(d);
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  flash(`${a.download} gespeichert.`);
}

async function copyText() {
  const text = exportText(deck());
  try { await navigator.clipboard.writeText(text); flash('Deckliste in die Zwischenablage kopiert.'); } catch (e) {
    flash('Kopieren hat nicht geklappt. Nimm „Als .txt speichern“.');
  }
}

export function openDecks() { $('decks').classList.add('show'); render(); }
export function closeDecks() { $('decks').classList.remove('show'); $('album-zoom').classList.remove('show'); }
export const decksOpen = () => $('decks').classList.contains('show');

function render() {
  ensureDecks(getSt());
  $('deck-prints').checked = getSt().deckPrints !== false;
  renderPick();
  renderPool();
  renderDeck();
}

function renderPick() {
  const st = getSt();
  const pick = $('deck-pick');
  pick.innerHTML = st.decks.map((d, i) => `<option value="${i}"${i === st.deckSel ? ' selected' : ''}>${esc(d.name)} · ${deckCount(d)}/${DECK_SIZE}${checkDeck(st, d).ok ? ' ✓' : ''}</option>`).join('');
  const name = $('deck-name');
  if (document.activeElement !== name) name.value = deck().name;
  $('deck-new').disabled = st.decks.length >= MAX_DECKS;
}

function renderPool() {
  const st = getSt();
  const d = deck();
  for (const b of $('deck-cols').children) b.classList.toggle('on', b.dataset.f === F.col);
  $('deck-fit').checked = F.fit;
  const ids = albumIds(st);
  const cmdCi = d.cmd != null ? idOf(CARDS[d.cmd]) : null;
  const used = new Set(d.cards);
  const rows = [];
  for (const id of ids) {
    const c = CARDS[id];
    if (F.q && !c.name.toLowerCase().includes(F.q) && !c.type.toLowerCase().includes(F.q)) continue;
    const ci = idOf(c);
    if (F.col === 'cmd' && !c.cmd) continue;
    if ('WUBRG'.includes(F.col) && F.col.length === 1 && !ci.has(F.col)) continue;
    if (F.col === 'multi' && ci.size < 2) continue;
    if (F.col === 'C' && ci.size) continue;
    if (F.type !== 'alle' && typeGroup(c) !== F.type) continue;
    // „Nur passende Karten“: außerhalb der Farbidentität ausblenden (Commander-Kandidaten bleiben sichtbar)
    if (F.fit && cmdCi && F.col !== 'cmd' && [...ci].some((k) => !cmdCi.has(k))) continue;
    rows.push(c);
  }
  rows.sort((a, b) => (b.cmd - a.cmd) * (d.cmd == null ? 1 : 0) || a.name.localeCompare(b.name, 'en'));
  const full = deckCount(d) >= DECK_SIZE;
  const pool = $('deck-pool');
  pool.innerHTML = '';
  let tiles = 0, cut = 0;
  // Standardländer zuerst: unbegrenzt, + zählt hoch, − runter; jedes freigeschaltete Design eine eigene Karte
  for (const { k, name, l } of landTiles(st, d, cmdCi)) {
    const key = l ? l.key : '';
    const cur = (d.bart && d.bart[k]) || '';
    const mine = d.basics[k] > 0 && cur === key;
    const t = document.createElement('div');
    t.className = `dtile land${mine ? ' in' : ''}`;
    const img = landEl(k, l);
    img.dataset.a = 'lzoom'; img.dataset.k = k; img.dataset.land = key; img.title = 'Groß ansehen';
    t.appendChild(img);
    const b = (a, label, title, dis = false) => `<button class="dbtn" data-a="${a}" data-k="${k}" data-land="${key}"${dis ? ' disabled' : ''} title="${esc(title)}">${label}</button>`;
    t.insertAdjacentHTML('beforeend', `<div class="dtbar">${b('lplus', '+', mine || !d.basics[k] ? `${name} dazu` : `${name} dazu, ab jetzt in diesem Design`, full)}${mine ? b('lminus', '−', `Ein ${name} weniger`) : ''}</div>`
      + (mine ? `<b class="dcnt">×${d.basics[k]}</b>` : '')
      + `<small><b>${esc(basicName(d, k, name))}</b>${l ? `Design · ${MSETS[l.set].code} ${esc(l.num)}` : 'Standard · beliebig oft'}</small>`);
    pool.appendChild(t);
  }
  for (const c of rows) {
    const inDeck = used.has(c.id) || d.cmd === c.id;
    const cur = inDeck ? artOf(st, d, c.id).slot : null;
    const prob = d.cmd === c.id ? '' : cardProblem(st, d, c.id);
    const cp = cmdProblem(c);
    for (const o of printOptions(st, c.id)) {
      if (tiles >= POOL_LIMIT) { cut++; continue; }
      tiles++;
      const mine = cur === o.slot;
      const t = document.createElement('div');
      t.className = `dtile${mine ? ' in' : ''}${inDeck && !mine ? ' other' : ''}${prob && !inDeck ? ' bad' : ''}${o.special ? ' sa' : ''}`;
      if (prob && !inDeck) t.title = prob;
      const img = designEl(c.id, '', true, o);
      img.dataset.a = 'zoom'; img.dataset.id = c.id; img.dataset.slot = o.slot;
      img.title = 'Groß ansehen';
      t.appendChild(img);
      const btn = (a, label, title, dis = false, cls = '') => `<button class="dbtn ${cls}" data-a="${a}" data-id="${c.id}" data-slot="${o.slot}"${dis ? ' disabled' : ''} title="${esc(title)}">${label}</button>`;
      const addTitle = inDeck ? 'Dieses Design im Deck verwenden' : prob || (full ? 'Deck ist voll' : 'Ins Deck');
      t.insertAdjacentHTML('beforeend', `<div class="dtbar">`
        + (mine ? btn('rm', '−', 'Aus dem Deck') : btn('add', inDeck ? '⇄' : '+', addTitle, !inDeck && (!!prob || full)))
        + (c.cmd && !cp ? btn('cmd', '★', 'Zum Commander machen', false, `star${d.cmd === c.id && mine ? ' on' : ''}`) : '')
        + `</div><small><b>${esc(c.name)}</b>${esc(o.label)} · ${MSETS[c.set].code}</small>`);
      pool.appendChild(t);
    }
  }
  if (cut) pool.insertAdjacentHTML('beforeend', `<p class="more">… und ${cut} weitere Designs. Such nach einem Namen oder Typ.</p>`);
  if (!ids.length) pool.insertAdjacentHTML('beforeend', '<p class="more">Noch keine Karten im Album. Leg Karten aus dem Inventar ins Album (K), dann kannst du hier mit ihnen bauen.</p>');
  else if (!rows.length) pool.insertAdjacentHTML('beforeend', '<p class="more">Keine Karten zu diesem Filter.</p>');
  $('deck-poolcount').textContent = `${ids.length} Karten im Album · ${rows.length} passen zum Filter · jedes Design eine Karte: + ins Deck, − raus, ⇄ Design wechseln, ★ Commander`;
}

function renderDeck() {
  const st = getSt();
  const d = deck();
  const chk = checkDeck(st, d);
  const count = chk.count;
  const cnt = $('deck-count');
  cnt.textContent = `${count} / ${DECK_SIZE}`;
  cnt.className = `pill${chk.ok ? ' mint' : count > DECK_SIZE ? ' over' : ''}`;
  $('deck-legal').textContent = chk.ok ? '✓ Legales Commander-Deck' : '✗ Noch nicht legal';
  $('deck-legal').className = `pill ${chk.ok ? 'mint' : 'warn'}`;
  const h = [];
  // Commander
  h.push('<h3>Commander</h3>');
  if (d.cmd != null) {
    const c = CARDS[d.cmd];
    h.push(`<div class="dcmd${chk.bad.has(d.cmd) ? ' bad' : ''}"><div class="dcard" data-a="zoom" data-id="${c.id}"></div><div><b>${esc(c.name)}</b><small>${esc(c.type)}</small><span class="pips">${pips(c)}</span>${designPick(st, d, c.id)}`
      + `<button class="dbtn wide" data-a="uncmd">Commander entfernen</button></div></div>`);
  } else h.push('<p class="more">Wähle einen Commander mit ★ in der Liste links (Filter „★ Commander“).</p>');
  // Standardländer: Anzahl und Design wählt man links an den Land-Karten; hier nur die Liste und der Snow-Schalter
  const ci = d.cmd != null ? idOf(CARDS[d.cmd]) : null;
  h.push(`<h3>Standardländer <small>${basicCount(d)}</small><label class="dsnow" title="Alle Standardländer als Snow-Covered (für Karten, die Snow-Länder brauchen). Beim Export mit Designs wird ein Snow-Druck aus unseren Sets genommen."><input type="checkbox" id="deck-snow"${d.snow ? ' checked' : ''}> ❄ Snow</label></h3>`);
  let anyBasic = false;
  for (const [k, name] of BASICS) {
    if (!d.basics[k]) continue;
    anyBasic = true;
    const l = basicDesign(d, k);
    const bad = chk.badBasics.includes(k);
    h.push(`<div class="drow${bad ? ' bad' : ''}"><i class="pip${k === 'C' ? ' c' : ''}"${PIP[k] ? ` style="background:${PIP[k]}"` : ''}></i>`
      + `<span class="dname">${d.basics[k]}× ${esc(basicName(d, k, name))}<small> · ${l ? `${MSETS[l.set].code} ${esc(l.num)}` : 'Standard'}</small></span><span></span>`
      + `<button class="dbtn" data-a="bminus" data-k="${k}" title="Eins weniger">−</button><button class="dbtn" data-a="bzero" data-k="${k}" title="Alle ${name} entfernen">×</button></div>`);
  }
  if (!anyBasic) h.push(`<p class="more">Noch keine. Klick links bei Plains, Island … auf +${ci ? '' : ' (oder unten „Auffüllen“)'}.</p>`);
  // Karten nach Typ
  const groups = new Map();
  for (const id of d.cards) {
    const g = typeGroup(CARDS[id]);
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(CARDS[id]);
  }
  for (const [t, n] of [...TYPE_GROUPS, ['Other', 'Sonstige']]) {
    const list = groups.get(t);
    if (!list) continue;
    list.sort((a, b) => a.name.localeCompare(b.name, 'en'));
    h.push(`<h3>${n} <small>${list.length}</small></h3>`);
    for (const c of list) {
      const bad = chk.bad.has(c.id);
      h.push(`<div class="drow${bad ? ' bad' : ''}"${bad ? ` title="${esc(cardProblem(st, d, c.id))}"` : ''}><span class="pips">${pips(c)}</span>`
        + `<button class="dname" data-a="zoom" data-id="${c.id}">${esc(c.name)}</button>`
        + designPick(st, d, c.id, '<span></span>')
        + (c.cmd && !cmdProblem(c) ? `<button class="dbtn star" data-a="cmd" data-id="${c.id}" title="Zum Commander machen">★</button>` : '<span class="dbtn ph"></span>')
        + `<button class="dbtn" data-a="rm" data-id="${c.id}" title="Aus dem Deck">×</button></div>`);
    }
  }
  if (!d.cards.length) h.push('<p class="more">Noch keine Karten. Mit + links legst du Album-Karten ins Deck.</p>');
  $('deck-list').innerHTML = h.join('');
  // kleines Bild des Commanders
  const slot = $('deck-list').querySelector('.dcard');
  if (slot && d.cmd != null) slot.appendChild(designEl(d.cmd, '', true));
  // Prüfung
  $('deck-problems').innerHTML = chk.ok
    ? '<li class="ok">Ein Commander, 100 Karten, jede nur einmal, alles in der Farbidentität. Bereit für den Export!</li>'
    : chk.problems.map((p) => `<li>${esc(p)}</li>`).join('');
  const need = DECK_SIZE - count;
  const fill = $('deck-fill');
  fill.disabled = !(need > 0 && d.cmd != null);
  fill.textContent = need > 0 && d.cmd != null ? `Mit ${need} Standardländern auffüllen` : 'Mit Standardländern auffüllen';
}
