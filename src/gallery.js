// Kartengalerie: alle Karten der Magic-Sets seit 2020, wie sie in den Boostern stecken (dist/karten.html). Ein Set pro Ansicht.
import { CARDS, MSETS, SET, RARITY_NAMES, cardEl, cardBackUrl } from './cards.js';
import { attachTilt } from './cardfx.js';

const grid = document.getElementById('grid');
const zoom = document.getElementById('zoom');
const filters = document.getElementById('filters');
const GROUPS = [
  ['alle', 'Alle'], ['licht', 'Weiß'], ['flut', 'Blau'], ['schatten', 'Schwarz'], ['glut', 'Rot'], ['hain', 'Grün'],
  ['multi', 'Mehrfarbig'], ['farblos', 'Farblos'], ['leg', 'Legendär'], ['C', 'Common'], ['U', 'Uncommon'], ['R', 'Rare'], ['M', 'Mythic'], ['S', 'Special Art'], ['foil', 'Foil-Ansicht'],
];
const match = {
  alle: () => true,
  foil: () => true,
  multi: (c) => c.cols.length > 1,
  farblos: (c) => !c.cols.length,
  leg: (c) => c.leg,
};
let cur = 'alle';
let set = 0;
function render() {
  grid.innerHTML = '';
  const special = cur === 'S';
  const foil = cur === 'foil';
  const list = MSETS[set].cards.map((id) => CARDS[id]).filter((c) => (special ? (c.r === 'R' || c.r === 'M')
    : match[cur] ? match[cur](c) : ['C', 'U', 'R', 'M'].includes(cur) ? c.r === cur : c.cols.length === 1 && c.cols[0] === cur));
  for (const c of list) {
    const r = special ? 'S' : c.r;
    const el = cardEl(c.id, r, foil, '', true);
    el.title = `${c.name} · ${RARITY_NAMES[r]} · Gewicht ${c.w} je 1000 Booster`;
    el.onclick = () => {
      zoom.innerHTML = '';
      zoom.appendChild(attachTilt(cardEl(c.id, r, foil, 'zoomcard')));
      zoom.classList.add('show');
    };
    grid.appendChild(el);
  }
  document.getElementById('count').textContent = `${list.length} Karten`;
  for (const b of filters.children) if (b.dataset.f) b.classList.toggle('on', b.dataset.f === cur);
}
for (const [id, name] of GROUPS) {
  const b = document.createElement('button');
  b.textContent = name; b.dataset.f = id;
  b.onclick = () => { cur = id; render(); };
  filters.appendChild(b);
}
const sel = document.createElement('select');
sel.innerHTML = MSETS.map((m) => `<option value="${m.i}">${m.year} · ${m.name.replace(/&/g, '&amp;').replace(/</g, '&lt;')} (${m.cards.length})</option>`).join('');
sel.onchange = () => { set = +sel.value; render(); };
filters.appendChild(sel);
zoom.onclick = () => zoom.classList.remove('show');
document.getElementById('title').textContent = `${SET.name}: ${CARDS.length} Karten aus ${MSETS.length} Sets · inoffizielles Fanprojekt, Magic: The Gathering © Wizards of the Coast`;
document.getElementById('back').src = cardBackUrl();
render();
