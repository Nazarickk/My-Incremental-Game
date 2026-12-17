// Oberfläche für Inventar [I] und Sammelalbum [K].
// Logik (Einlegen, Zurückhalten, Bonus) liegt in inventory.js.
import { CARDS, RARITY_NAMES, COL_NAMES, OWN, SET, CARDSET_KEY, cardEl, cardBackUrl } from './cards.js';
import { attachTilt } from './cardfx.js';
import { fmtMoney, fmtInt } from './state.js';
import { inventoryList, bulkOf, albumWants, placeInAlbum, albumMult, bonusOf, releasable, hasMappe, setProgress, SET_BONUS } from './inventory.js';

const $ = (id) => document.getElementById(id);
const pct = (v) => `+${(v * 100).toFixed(v < 0.001 ? 3 : v < 0.01 ? 2 : 1).replace(/\.?0+$/, '').replace('.', ',')} %`;

let getCtx = () => null; // () => { st, S }
let onPlaced = () => {};
let onSwitch = () => {};

function zoom(id, r, foil) {
  const z = $('album-zoom');
  z.innerHTML = '';
  z.appendChild(attachTilt(cardEl(id, r, foil, 'zoomcard')));
  z.classList.add('show');
}

function place(key, sfx) {
  const { st } = getCtx();
  if (!placeInAlbum(st, key)) { sfx && sfx.nope(); return false; }
  onPlaced(key);
  return true;
}

// ---------- Sammelalbum ----------
const ALBUM_TABS = [
  { id: 'alle', name: 'Alle', f: () => true },
  { id: 'licht', name: COL_NAMES.licht, f: (c) => c.cols.length === 1 && c.cols[0] === 'licht' },
  { id: 'flut', name: COL_NAMES.flut, f: (c) => c.cols.length === 1 && c.cols[0] === 'flut' },
  { id: 'schatten', name: COL_NAMES.schatten, f: (c) => c.cols.length === 1 && c.cols[0] === 'schatten' },
  { id: 'glut', name: COL_NAMES.glut, f: (c) => c.cols.length === 1 && c.cols[0] === 'glut' },
  { id: 'hain', name: COL_NAMES.hain, f: (c) => c.cols.length === 1 && c.cols[0] === 'hain' },
  { id: 'multi', name: 'Mehrfarbig & Farblos', f: (c) => c.cols.length !== 1 },
  ...(OWN ? [] : [{ id: 'cmdr', name: 'Commander', f: (c) => c.cmdr }]),
  { id: 'special', name: 'Special Art', special: true, f: (c) => c.r === 'R' || c.r === 'M' },
];
let albumTab = 'alle';
let sfxRef = null;

/** ctx: () => { st, S }, placed: nach dem Einlegen (Bonus neu rechnen, speichern), switchTo: 'album' | 'inv' */
export function initCollection({ ctx, placed, switchTo, closeAlbum, closeInv, sfx, restart }) {
  getCtx = ctx; onPlaced = placed; onSwitch = switchTo; sfxRef = sfx;
  $('album-close').onclick = closeAlbum;
  $('album-title').textContent = `Sammelalbum – ${SET.name}`;
  const sw = $('album-set');
  sw.textContent = OWN ? 'Motive: eigene · zu Deckbibliothek wechseln' : 'Motive: Deckbibliothek · zu eigenen wechseln';
  sw.onclick = () => { // Set wechseln: Spiel mit gleichem Spielstand neu starten
    try { localStorage.setItem(CARDSET_KEY, OWN ? 'decks' : 'eigene'); } catch (e) { /* egal */ }
    restart();
  };
  $('album-to-inv').onclick = () => onSwitch('inv');
  $('album-zoom').onclick = () => $('album-zoom').classList.remove('show');
  const tabs = $('album-tabs');
  for (const t of ALBUM_TABS) {
    const b = document.createElement('button');
    b.textContent = t.name; b.dataset.tab = t.id;
    b.onclick = () => { albumTab = t.id; renderAlbum(); };
    tabs.appendChild(b);
  }
  $('inv-close').onclick = closeInv;
  $('inv-to-album').onclick = () => onSwitch('album');
  const ft = $('inv-tabs');
  for (const t of INV_TABS) {
    const b = document.createElement('button');
    b.textContent = t.name; b.dataset.tab = t.id;
    b.onclick = () => { invTab = t.id; renderInv(); };
    ft.appendChild(b);
  }
  $('inv-keep').onchange = (e) => { getCtx().st.keepNew = e.target.checked; renderInv(); };
}

export function openAlbum() { $('album').classList.add('show'); renderAlbum(); }
export function closeAlbum() { $('album').classList.remove('show'); $('album-zoom').classList.remove('show'); }

function bestInvKey(st, slot) {
  // Foil vor normal, nur was das Album noch nimmt
  for (const k of [`${slot}f`, slot]) if (st.inv[k] && st.inv[k].n > 0 && albumWants(st, k)) return k;
  return null;
}

function renderAlbum() {
  const { st } = getCtx();
  const binder = st.binder;
  const tab = ALBUM_TABS.find((t) => t.id === albumTab);
  for (const b of $('album-tabs').children) b.classList.toggle('on', b.dataset.tab === albumTab);
  const found = CARDS.filter((c) => binder[c.id]).length;
  const specials = CARDS.filter((c) => binder[`s${c.id}`]).length;
  const specialTotal = CARDS.filter((c) => c.r === 'R' || c.r === 'M').length;
  $('album-count').textContent = `${found} / ${CARDS.length} Karten · ${specials} / ${specialTotal} Special Arts`;
  const sp = setProgress(st);
  const cardPart = albumMult(st) / (sp.done ? SET_BONUS : 1) - 1;
  $('album-bonus').textContent = `Album-Bonus ${pct(cardPart)} Schacht-Erlös`;
  const sb = $('album-setbonus');
  sb.classList.toggle('done', sp.done);
  sb.textContent = sp.done ? `🏆 Set komplett: Schacht-Erlös ×${SET_BONUS}` : `Set-Bonus ×${SET_BONUS}: noch ${sp.total - sp.have === 1 ? "1 Karte" : `${fmtInt(sp.total - sp.have)} Karten`}`;
  sb.title = sp.done
    ? `Jede Karte von „${SET.name}“ liegt im Album. Der Schacht-Erlös ist dafür verdreifacht (zusätzlich zum Album-Bonus).`
    : `Lege jede Karte von „${SET.name}“ ins Album (${fmtInt(sp.have)} / ${fmtInt(sp.total)}, Special Arts zählen nicht), dann verdreifacht sich der Schacht-Erlös.`;
  const ready = inventoryList(st).filter((e) => albumWants(st, e.key)).length;
  $('album-to-inv').textContent = ready ? `Inventar (I) · ${ready} fürs Album` : 'Inventar (I)';
  $('album-to-inv').classList.toggle('glow', ready > 0);
  const grid = $('album-grid');
  grid.innerHTML = '';
  for (const c of CARDS.filter(tab.f)) {
    const slot = tab.special ? `s${c.id}` : String(c.id);
    const r = tab.special ? 'S' : c.r;
    const placed = binder[slot];
    const avail = bestInvKey(st, slot);
    const el = document.createElement('div');
    el.className = `slot r-${r}${placed ? '' : ' empty'}${avail ? ' ready' : ''}`;
    if (placed) {
      el.appendChild(cardEl(c.id, r, placed.foil, '', true));
      el.insertAdjacentHTML('beforeend', `<span>${fmtMoney(placed.v)} · ${pct(bonusOf(r, placed.foil))}</span>`);
      el.onclick = () => zoom(c.id, r, placed.foil);
      if (avail) { // Foil liegt im Inventar: tauschen
        const b = document.createElement('button');
        b.className = 'place'; b.textContent = 'Foil einlegen';
        b.onclick = (e) => { e.stopPropagation(); if (place(avail, sfxRef)) renderAlbum(); };
        el.appendChild(b);
      }
    } else if (avail) {
      el.appendChild(cardEl(c.id, r, avail.endsWith('f'), 'ghost', true));
      el.insertAdjacentHTML('beforeend', `<span>Im Inventar · Klick: einlegen</span>`);
      el.onclick = () => { if (place(avail, sfxRef)) renderAlbum(); };
    } else {
      const seen = st.album && st.album[slot];
      el.innerHTML = `<img src="${cardBackUrl()}" alt="" draggable="false"><span>#${String(c.no).padStart(3, '0')} · ${RARITY_NAMES[r]}${seen ? ' · gesehen' : ''}</span>`;
    }
    grid.appendChild(el);
  }
}

// ---------- Inventar ----------
const INV_TABS = [
  { id: 'alle', name: 'Alle', f: () => true },
  { id: 'fehlt', name: 'Fehlt im Album', f: (e, st) => albumWants(st, e.key) },
  { id: 'S', name: 'Special Art', f: (e) => e.r === 'S' },
  { id: 'M', name: 'Mythic', f: (e) => e.r === 'M' },
  { id: 'R', name: 'Rare', f: (e) => e.r === 'R' },
  { id: 'U', name: 'Uncommon', f: (e) => e.r === 'U' },
  { id: 'C', name: 'Common', f: (e) => e.r === 'C' },
  { id: 'foil', name: 'Foil', f: (e) => e.foil },
];
let invTab = 'alle';
const INV_LIMIT = 120; // so viele Kacheln höchstens auf einmal

export function openInv() { $('inventory').classList.add('show'); renderInv(); }
export function closeInv() { $('inventory').classList.remove('show'); $('album-zoom').classList.remove('show'); }

function renderInv() {
  const { st, S } = getCtx();
  for (const b of $('inv-tabs').children) b.classList.toggle('on', b.dataset.tab === invTab);
  $('inv-keep').checked = !!st.keepNew;
  $('inv-keep').parentElement.style.display = hasMappe(st) ? '' : 'none'; // Option erst mit dem Upgrade „Unikate zurückhalten“
  const list = inventoryList(st);
  const bulk = bulkOf(st);
  const rel = releasable(st);
  $('inv-count').textContent = `🎒 Rucksack ${fmtInt(rel.n)} / ${fmtInt(S.bagCap)} Karten${rel.held ? ` (+${fmtInt(rel.held)} fürs Album)` : ''} · Listenpreis ${fmtMoney(st.pocket.v)}`;
  $('inv-sell').textContent = st.pocket.n
    ? `Schacht nimmt ${fmtInt(rel.n)} Karten für ca. ${fmtMoney(rel.v * S.valueMult)}${rel.held ? ` · ${fmtInt(rel.held)} bleiben fürs Album zurück` : ''}`
    : 'Rucksack leer. Öffne Packs in der Hand (Rechtsklick / R).';
  const tab = INV_TABS.find((t) => t.id === invTab);
  const shown = list.filter((e) => tab.f(e, st));
  const grid = $('inv-grid');
  grid.innerHTML = '';
  for (const e of shown.slice(0, INV_LIMIT)) {
    const def = CARDS[e.id];
    const wants = albumWants(st, e.key);
    const placed = st.binder[e.slot];
    const row = document.createElement('div');
    row.className = `item r-${e.r}${wants ? ' wants' : ''}`;
    const card = cardEl(e.id, e.r, e.foil, '', true);
    card.onclick = () => zoom(e.id, e.r, e.foil);
    row.appendChild(card);
    const info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = `<b>${def.name}</b><small>${RARITY_NAMES[e.r]}${e.foil ? ' · Foil' : ''}</small>`
      + `<em>${fmtMoney(e.price)}</em><small>×${fmtInt(e.n)} · zusammen ${fmtMoney(e.v)}</small>`;
    row.appendChild(info);
    const b = document.createElement('button');
    if (wants) {
      b.textContent = placed ? `Foil einlegen ${pct(bonusOf(e.r, true))}` : `Ins Album ${pct(bonusOf(e.r, e.foil))}`;
      b.onclick = () => { if (place(e.key, sfxRef)) renderInv(); };
    } else {
      b.textContent = 'Im Album ✓'; b.disabled = true;
    }
    row.appendChild(b);
    grid.appendChild(row);
  }
  if (shown.length > INV_LIMIT) grid.insertAdjacentHTML('beforeend', `<p class="more">… und ${fmtInt(shown.length - INV_LIMIT)} weitere, günstigere Karten</p>`);
  if (!shown.length) grid.insertAdjacentHTML('beforeend', `<p class="more">Keine Karten in dieser Ansicht.</p>`);
  $('inv-bulk').textContent = bulk.n
    ? `Dazu ${fmtInt(bulk.n)} Karten Bulk (${fmtMoney(bulk.v)}) aus Massen-Öffnen und Tisch-Ablagen, ohne Einzelnachweis.`
    : '';
}
