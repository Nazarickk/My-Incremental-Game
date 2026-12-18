// Oberfläche für Inventar [I] und Sammelalbum [K].
// Logik (Einlegen, Zurückhalten, Bonus) liegt in inventory.js.
import { CARDS, MSETS, RARITY_NAMES, COL_NAMES, OWN, CARDSET_KEY, cardEl, cardBackUrl, onImageMode } from './cards.js';
import { FLOOR_SETS, setsOfFloor, PRINT_KIND } from './mtgsets.js';
import { FLOOR, FLOORS } from './floors.js';
import { isDeckMode, bonusCounts } from './mode.js';
import { attachTilt } from './cardfx.js';
import { fmtMoney, fmtInt } from './state.js';
import { inventoryList, bulkOf, albumWants, placeInAlbum, placeAllInAlbum, placeAllKeys, albumMult, bonusOf, releasable, hasMappe, setProgress, setAlbumProgress, setMult, SET_STEP } from './inventory.js';

const $ = (id) => document.getElementById(id);
const pct = (v) => `+${(v * 100).toFixed(v < 0.001 ? 3 : v < 0.01 ? 2 : 1).replace(/\.?0+$/, '').replace('.', ',')} %`;

let getCtx = () => null; // () => { st, S }
let onPlaced = () => {};
let onSwitch = () => {};

function zoom(id, r, foil, k = 0) {
  const z = $('album-zoom');
  z.innerHTML = '';
  z.appendChild(attachTilt(cardEl(id, r, foil, 'zoomcard', false, k)));
  z.classList.add('show');
}

/** Zweiter Pokal in der Set-Liste: alle Karten UND alle Designs (Special Arts, Sonderdrucke) des Sets gefunden. */
const allDesigns = (p) => p.have + p.specials + p.extras >= p.total + p.specialTotal + p.extraTotal;

/** Alle Designs einer Karte im Raster (Normal, Foil, Special Art, Sonderdrucke); Klick auf eins = groß ansehen.
 *  Gesammelte (im Album oder Inventar) bunt, fehlende grau. */
function designs(id) {
  const { st } = getCtx();
  const c = CARDS[id];
  const b = st.binder, inv = st.inv;
  const has = (k) => !!(inv[k] && inv[k].n > 0);
  const list = [{ label: 'Normal', r: c.r, foil: false, k: 0, own: (!!b[id] && !b[id].foil) || has(String(id)) }];
  // Foil nur, wenn sie wirklich gezogen wurde (Marius 18.12.)
  if ((b[id] && b[id].foil) || has(`${id}f`)) list.push({ label: 'Foil', r: c.r, foil: true, k: 0, own: true });
  c.sp.forEach((p, k) => { if (p) list.push({ label: printName(c, k), r: 'S', foil: false, k, own: !!b[`s${id}${k ? `.${k}` : ''}`] || has(`s${id}${k ? `.${k}` : ''}`) }); });
  if (list.length === 1) { zoom(id, c.r, false); return; } // nur eine Fassung: direkt groß
  const z = $('album-zoom');
  z.innerHTML = '';
  const box = document.createElement('div');
  box.className = 'dgrid';
  box.innerHTML = `<h3>${c.name.replace(/[<>&"]/g, '')} <small>${MSETS[c.set].code} · ${list.filter((x) => x.own).length} / ${list.length} Designs gesammelt</small></h3>`;
  const grid = document.createElement('div');
  grid.className = 'dgrid-cards';
  for (const x of list) {
    const t = document.createElement('div');
    t.className = `dg${x.own ? '' : ' missing'}`;
    const el = cardEl(id, x.r, x.foil, '', true, x.k);
    t.appendChild(el);
    t.insertAdjacentHTML('beforeend', `<span>${x.label}${x.own ? '' : ' · fehlt'}</span>`);
    t.onclick = (e) => { e.stopPropagation(); zoom(id, x.r, x.foil, x.k); };
    grid.appendChild(t);
  }
  box.appendChild(grid);
  z.appendChild(box);
  z.classList.add('show');
}

function place(key, sfx) {
  const { st } = getCtx();
  if (!placeInAlbum(st, key)) { sfx && sfx.nope(); return false; }
  onPlaced(key);
  return true;
}

/** Alle passenden Karten (oder nur Special Arts) aus dem Inventar einlegen; danach die offene Ansicht neu zeichnen. */
function placeAll(render, onlySpecial = false) {
  const { st } = getCtx();
  const { n, last } = placeAllInAlbum(st, onlySpecial);
  if (!n) { sfxRef && sfxRef.nope(); return; }
  onPlaced(last, n);
  render();
}

/** Anzahl Inventarkarten, die gerade ins Album passen (je Platz eine, Foil vor normal). */
function readyCount(st, onlySpecial = false) {
  return new Set(placeAllKeys(st, onlySpecial).map((k) => (k.endsWith('f') ? k.slice(0, -1) : k))).size;
}

function setAllButton(id, st) {
  const b = $(id);
  const n = readyCount(st);
  b.textContent = n ? `✨ Alle passenden einlegen (${fmtInt(n)})` : 'Alle passenden einlegen';
  b.disabled = !n;
  b.title = 'Legt jede Karte aus dem Inventar ein, die einen freien Album-Platz füllt (Foil ersetzt eine normale Karte). Fehlt eine Karte ganz im Album, wird auch ein Sonderdruck von ihr eingelegt.';
  const sa = $(id.replace('-all', '-sa'));
  const ns = readyCount(st, true);
  sa.textContent = ns ? `🌈 Alle Special Arts einlegen (${fmtInt(ns)})` : 'Alle Special Arts einlegen';
  sa.disabled = !ns;
  sa.title = 'Legt alle Special Arts und Sonderdrucke (Borderless, Showcase, Extended Art …) aus dem Inventar ein. Sie lassen sich danach im Deckbau als Design wählen. Weitere Sonderdrucke bringen keinen Album-Bonus.';
}

/** Beschriftung eines Special-Art-Platzes: „Special Art“ oder die Art des Sonderdrucks. */
const printName = (c, k) => (k ? PRINT_KIND[c.sp[k].kind] || 'Sonderdruck' : RARITY_NAMES.S);
/** Bonus-Text eines Platzes (weitere Sonderdrucke: nur Sammlung). */
const bonusText = (id, r, foil, k) => (k ? 'ohne Bonus' : pct(bonusOf(id, r, foil)));

// ---------- Sammelalbum ----------
// Pro Magic-Set eine Album-Seite. Das Album wächst mit: Es zeigt die Sets deiner Etage und jedes Set,
// aus dem du schon eine Karte gezogen hast. Jede Karte hat genau einen Platz (plus Special Art).
const ALBUM_TABS = [
  { id: 'alle', name: 'Alle', f: () => true },
  { id: 'fehlt', name: 'Fehlt noch', missing: true, f: () => true },
  { id: 'licht', name: COL_NAMES.licht, f: (c) => c.cols.length === 1 && c.cols[0] === 'licht' },
  { id: 'flut', name: COL_NAMES.flut, f: (c) => c.cols.length === 1 && c.cols[0] === 'flut' },
  { id: 'schatten', name: COL_NAMES.schatten, f: (c) => c.cols.length === 1 && c.cols[0] === 'schatten' },
  { id: 'glut', name: COL_NAMES.glut, f: (c) => c.cols.length === 1 && c.cols[0] === 'glut' },
  { id: 'hain', name: COL_NAMES.hain, f: (c) => c.cols.length === 1 && c.cols[0] === 'hain' },
  { id: 'multi', name: 'Mehrfarbig & Farblos', f: (c) => c.cols.length !== 1 },
  { id: 'special', name: 'Special Arts', special: true, f: (c) => c.sp.length > 1 || !!c.sp[0] },
];
let albumTab = 'alle';
let albumSet = null; // Index in MSETS
let albumQ = ''; // Suchtext (klein geschrieben)
const SEARCH_LIMIT = 150; // so viele Treffer-Karten höchstens
let sfxRef = null;

/** Sets, die das Album zeigt: Sets dieser Etage und alle, aus denen schon eine Karte gesehen oder eingelegt wurde. */
function visibleSets(st) {
  if (isDeckMode()) return MSETS.map((m) => m.i); // Deckbau-Modus: alle Sets offen
  const vis = new Set(FLOOR_SETS);
  for (const src of [st.album || {}, st.binder || {}]) {
    for (const k of Object.keys(src)) {
      const c = CARDS[parseInt(k[0] === 's' ? k.slice(1) : k, 10)];
      if (c) vis.add(c.set);
    }
  }
  return [...vis].sort((a, b) => a - b);
}

/** ctx: () => { st, S }, placed: nach dem Einlegen (Bonus neu rechnen, speichern), switchTo: 'album' | 'inv' */
export function initCollection({ ctx, placed, switchTo, closeAlbum, closeInv, sfx, restart }) {
  getCtx = ctx; onPlaced = placed; onSwitch = switchTo; sfxRef = sfx;
  $('album-close').onclick = closeAlbum;
  const sw = $('album-set');
  swLabel();
  onImageMode(() => { swLabel(); if ($('album').classList.contains('show')) renderAlbum(); if ($('inventory').classList.contains('show')) renderInv(); });
  sw.title = 'Kartenbilder kommen von Scryfall und brauchen Internet. Ohne Netz zeigt jede Karte eines unserer eigenen Motive. Die Sammlung bleibt dieselbe.';
  sw.onclick = () => { // Bilder wechseln: Spiel mit gleichem Spielstand neu starten
    try { localStorage.setItem(CARDSET_KEY, OWN ? 'scryfall' : 'eigene'); } catch (e) { /* egal */ }
    restart();
  };
  $('album-to-inv').onclick = () => onSwitch('inv');
  $('album-all').onclick = () => placeAll(renderAlbum);
  $('inv-all').onclick = () => placeAll(renderInv);
  $('album-sa').onclick = () => placeAll(renderAlbum, true);
  $('inv-sa').onclick = () => placeAll(renderInv, true);
  $('album-zoom').onclick = () => $('album-zoom').classList.remove('show');
  const tabs = $('album-tabs');
  const pick = document.createElement('select');
  pick.id = 'album-pick';
  pick.title = 'Album-Seite: ein Magic-Set';
  pick.onchange = () => { albumSet = +pick.value; renderAlbum(); };
  tabs.appendChild(pick);
  // Suche (Marius 18.12.): Name oder Typ, über alle Sets im Album; leer = die gewählte Set-Seite
  const q = document.createElement('input');
  q.id = 'album-q'; q.type = 'search'; q.placeholder = '🔍 Karte suchen …'; q.spellcheck = false;
  q.title = 'Sucht in allen Sets nach Name oder Typ (englisch, z. B. „Sol Ring“ oder „Dragon“)';
  let qT = 0;
  q.oninput = () => { clearTimeout(qT); qT = setTimeout(() => { albumQ = q.value.trim().toLowerCase(); renderAlbum(); }, 150); };
  tabs.appendChild(q);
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

/** Beschriftung des Bilder-Knopfs (OWN kann sich ohne Neustart ändern, wenn Scryfall weg ist oder zurückkommt). */
function swLabel() {
  $('album-set').textContent = OWN ? 'Bilder: eigene Motive · zu Kartenbildern wechseln' : 'Bilder: Scryfall · zu eigenen Motiven wechseln';
}

export function openAlbum() { $('album').classList.add('show'); renderAlbum(); }
export function closeAlbum() { $('album').classList.remove('show'); $('album-zoom').classList.remove('show'); }

function bestInvKey(st, slot) {
  // Foil vor normal, nur was das Album noch nimmt
  for (const k of [`${slot}f`, slot]) if (st.inv[k] && st.inv[k].n > 0 && albumWants(st, k)) return k;
  return null;
}

/** „im Erdgeschoss“, „im 2. Stock“, „auf dem Dachboden“ */
const where = (f) => (f === FLOORS.length - 1 ? 'auf dem ' : 'im ') + FLOORS[f].name;
const mult = (v) => `×${String(Math.round(v * 10) / 10).replace('.', ',')}`;

function renderAlbum() {
  const { st } = getCtx();
  const binder = st.binder;
  const tab = ALBUM_TABS.find((t) => t.id === albumTab);
  for (const b of $('album-tabs').querySelectorAll('button')) b.classList.toggle('on', b.dataset.tab === albumTab);
  // Set-Auswahl: alle Sets, nach Etagen gruppiert (älteste unten im Erdgeschoss, neueste auf dem Dachboden).
  // Sets noch gesperrter Etagen stehen mit Schloss drin, damit man sieht, was noch kommt.
  const vis = visibleSets(st);
  const reached = st.reached || 0;
  if (albumSet == null) albumSet = FLOOR_SETS[0] ?? vis[0] ?? 0;
  const readySets = new Set(inventoryList(st).filter((e) => albumWants(st, e.key)).map((e) => CARDS[e.id].set));
  const pick = $('album-pick');
  pick.innerHTML = '';
  FLOORS.forEach((fl, f) => {
    const g = document.createElement('optgroup');
    const locked = f > reached && !setsOfFloor(f).some((si) => vis.includes(si));
    const noBonus = !locked && !bonusCounts(st, f);
    g.label = `${fl.name}${f === FLOOR ? ' (hier)' : ''}${locked ? ' · 🔒 noch gesperrt' : noBonus ? ' · 🔒 Bonus erst dort' : ''}`;
    for (const si of setsOfFloor(f)) {
      const m = MSETS[si];
      const p = setAlbumProgress(st, si);
      const o = document.createElement('option');
      o.value = si;
      o.textContent = locked
        ? `🔒 ${m.name} (${m.year})`
        : `${p.done ? '🏆 ' : readySets.has(si) ? '✨ ' : ''}${m.name} (${m.year}) · ${p.have}/${p.total}${p.specialTotal + p.extraTotal ? ` · ${allDesigns(p) ? '🏆 ' : ''}mit allen Designs ${p.have + p.specials + p.extras}/${p.total + p.specialTotal + p.extraTotal}` : ''}`;
      if (si === albumSet) o.selected = true;
      g.appendChild(o);
    }
    pick.appendChild(g);
  });
  const setFloor = MSETS[albumSet].floor;
  const note = $('album-floornote');
  if (note) {
    note.textContent = setFloor === FLOOR && !isDeckMode()
      ? `${MSETS.length} Sets von 2020 bis heute, nach Erscheinen auf die Etagen verteilt. Booster dieses Sets gibt es ${where(FLOOR)}.`
      : isDeckMode()
        ? `Deckbau-Modus: „${MSETS[albumSet].name}“ (Etage: ${FLOORS[setFloor].name}). Seine Regale stehen auf jeder Etage.${bonusCounts(st, setFloor) ? '' : ` 🔒 Album- und Set-Bonus zählen erst, wenn du ${where(setFloor)} angekommen bist. Einlegen und im Deckbau nutzen geht schon.`}`
        : `Booster von „${MSETS[albumSet].name}“ stehen ${where(setFloor)}${setFloor > reached ? ' (noch gesperrt)' : ''}. Hier ${where(FLOOR)}: ${setsOfFloor(FLOOR).length} Sets.`;
  }
  const m = MSETS[albumSet];
  $('album-title').textContent = `Sammelalbum – ${m.name}`;
  const sp = setAlbumProgress(st, albumSet);
  const all = setProgress(st);
  $('album-count').textContent = `${sp.have} / ${sp.total} Karten · ${sp.specials} / ${sp.specialTotal} Special Arts${sp.extraTotal ? ` · ${sp.extras} / ${sp.extraTotal} Sonderdrucke` : ''}`;
  $('album-count').title = `Ganzes Album: ${all.have} / ${all.total} Karten aus ${MSETS.length} Sets (${vis.length} entdeckt)`;
  const cardPart = albumMult(st) / setMult(st) - 1;
  $('album-bonus').textContent = `Album-Bonus ${pct(cardPart)} Schacht-Erlös`;
  const sb = $('album-setbonus');
  sb.classList.toggle('done', sp.done);
  sb.textContent = sp.done
    ? `🏆 Set komplett · ${all.sets} / ${MSETS.length} Sets: Schacht-Erlös ${mult(setMult(st))}`
    : `Set-Bonus +${Math.round(SET_STEP * 100)} %: noch ${sp.total - sp.have === 1 ? '1 Karte' : `${fmtInt(sp.total - sp.have)} Karten`} · ${all.sets} / ${MSETS.length} Sets komplett`;
  sb.title = `Jedes komplette Set (alle normalen Plätze, Special Arts zählen nicht) erhöht den Schacht-Erlös um ${Math.round(SET_STEP * 100)} %. Gerade: ${mult(setMult(st))}.`;
  const ready = inventoryList(st).filter((e) => albumWants(st, e.key)).length;
  setAllButton('album-all', st);
  $('album-to-inv').textContent = ready ? `Inventar (I) · ${ready} fürs Album` : 'Inventar (I)';
  $('album-to-inv').classList.toggle('glow', ready > 0);
  const grid = $('album-grid');
  grid.innerHTML = '';
  // Mit Suchtext: Treffer aus allen Sets des Albums (mit Set-Kürzel), sonst die gewählte Set-Seite
  const ids = albumQ ? vis.flatMap((si) => MSETS[si].cards).filter((id) => CARDS[id].name.toLowerCase().includes(albumQ) || CARDS[id].type.toLowerCase().includes(albumQ)) : m.cards;
  let shown = 0, more = 0;
  for (const id of ids) {
    const c = CARDS[id];
    if (!tab.f(c)) continue;
    if (albumQ && shown >= SEARCH_LIMIT) { more++; continue; }
    // Special-Art-Seite: Haupt-Platz (Rare/Mythic, mit Bonus) und jeder weitere Sonderdruck (nur Sammlung)
    const ks = tab.special ? c.sp.map((p, k) => (p ? k : -1)).filter((k) => k >= 0) : [0];
    for (const k of ks) { const n = grid.children.length; albumSlot(grid, st, tab, c, k, !!albumQ); shown += grid.children.length - n; }
  }
  if (more) grid.insertAdjacentHTML('beforeend', `<p class="more">… und ${fmtInt(more)} weitere Treffer. Such genauer.</p>`);
  if (!grid.children.length) grid.insertAdjacentHTML('beforeend', albumQ ? `<p class="more">Keine Karte zu „${albumQ.replace(/[<>&"]/g, '')}“ in dieser Ansicht.</p>` : '<p class="more">Keine Karten in dieser Ansicht.</p>');
}

/** Eine Kachel im Album. k ≥ 1 = weiterer Sonderdruck. */
function albumSlot(grid, st, tab, c, k, withSet = false) {
  const binder = st.binder;
  const slot = tab.special ? `s${c.id}${k ? `.${k}` : ''}` : String(c.id);
  const r = tab.special ? 'S' : c.r;
  const placed = binder[slot];
  if (tab.missing && placed) return;
  const avail = bestInvKey(st, slot);
  const el = document.createElement('div');
  el.className = `slot r-${r}${placed ? '' : ' empty'}${avail ? ' ready' : ''}`;
  if (placed) {
    el.appendChild(cardEl(c.id, r, placed.foil, '', true, k));
    el.insertAdjacentHTML('beforeend', `<span>${k ? `${printName(c, k)} · ` : ''}${fmtMoney(placed.v)} · ${bonusText(c.id, r, placed.foil, k)}</span>`);
    el.onclick = () => (tab.special ? zoom(c.id, r, placed.foil, k) : designs(c.id));
    const nd = c.sp.filter(Boolean).length;
    if (!tab.special && nd) el.insertAdjacentHTML('beforeend', `<i class="ndes" title="Klick: alle Designs dieser Karte">🎨 ${nd + 1}</i>`);
    if (avail) { // Foil liegt im Inventar: tauschen
      const b = document.createElement('button');
      b.className = 'place'; b.textContent = 'Foil einlegen';
      b.onclick = (e) => { e.stopPropagation(); if (place(avail, sfxRef)) renderAlbum(); };
      el.appendChild(b);
    }
  } else if (avail) {
    el.appendChild(cardEl(c.id, r, avail.endsWith('f'), 'ghost', true, k));
    el.insertAdjacentHTML('beforeend', `<span>Im Inventar · Klick: einlegen</span>`);
    el.onclick = () => { if (place(avail, sfxRef)) renderAlbum(); };
  } else {
    const seen = st.album && st.album[slot];
    // Gesehene Karten zeigen ihren Namen, ungesehene nur Nummer und Seltenheit
    el.innerHTML = `<img src="${cardBackUrl()}" alt="" draggable="false"><span>#${String(c.no).padStart(3, '0')} · ${tab.special ? printName(c, k) : RARITY_NAMES[r]}${seen ? ` · ${c.name.replace(/[<>&"]/g, '')}` : ''}</span>`;
  }
  // Suchtreffer aus allen Sets: Set-Kürzel dazuschreiben, Name immer zeigen (danach wurde ja gesucht)
  if (withSet) {
    const sp = el.querySelector('span');
    if (sp) sp.textContent = `${MSETS[c.set].code} · ${c.name} · ${placed || avail ? sp.textContent : `${tab.special ? printName(c, k) : RARITY_NAMES[r]} · fehlt`}`;
  }
  grid.appendChild(el);
}

// ---------- Inventar ----------
const INV_TABS = [
  { id: 'alle', name: 'Alle', f: () => true },
  { id: 'fehlt', name: 'Fehlt im Album', f: (e, st) => albumWants(st, e.key) },
  { id: 'S', name: 'Special Arts', f: (e) => e.r === 'S' },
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
  setAllButton('inv-all', st);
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
    const card = cardEl(e.id, e.r, e.foil, '', true, e.k);
    card.onclick = () => zoom(e.id, e.r, e.foil, e.k);
    row.appendChild(card);
    const info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = `<b>${def.name}</b><small>${e.r === 'S' ? printName(def, e.k) : RARITY_NAMES[e.r]}${e.foil ? ' · Foil' : ''} · ${MSETS[def.set].code}</small>`
      + `<em>${fmtMoney(e.price)}</em><small>×${fmtInt(e.n)} · zusammen ${fmtMoney(e.v)}</small>`;
    row.appendChild(info);
    const b = document.createElement('button');
    if (wants) {
      b.textContent = placed ? `Foil einlegen ${bonusText(e.id, e.r, true, e.k)}` : `Ins Album ${bonusText(e.id, e.r, e.foil, e.k)}`;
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
