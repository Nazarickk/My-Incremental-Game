// Kartengalerie: zeigt alle Karten des Sets „Erwachen“ inklusive Special Arts (dist/karten.html).
import { CARDS, SET, RARITY_NAMES, cardUrl, cardBackUrl } from './cards.js';
import { cardNode, attachTilt } from './cardfx.js';

const grid = document.getElementById('grid');
const zoom = document.getElementById('zoom');
const filters = document.getElementById('filters');
const GROUPS = [
  ['alle', 'Alle'], ['glut', 'Glut'], ['flut', 'Flut'], ['hain', 'Hain'], ['licht', 'Licht'], ['schatten', 'Schatten'],
  ['multi', 'Mehrfarbig'], ['art', 'Artefakte'], ['land', 'Länder'], ['C', 'Common'], ['U', 'Uncommon'], ['R', 'Rare'], ['M', 'Mythic'], ['S', 'Special Art'],
];
const match = {
  alle: () => true,
  multi: (c) => c.cols.length > 1 && c.type !== 'L',
  art: (c) => c.type === 'A' || c.type === 'AK',
  land: (c) => c.type === 'L',
};
let cur = 'alle';
function render() {
  grid.innerHTML = '';
  const special = cur === 'S';
  const list = CARDS.filter((c) => special ? (c.r === 'R' || c.r === 'M')
    : match[cur] ? match[cur](c) : ['C', 'U', 'R', 'M'].includes(cur) ? c.r === cur : c.cols.length === 1 && c.cols[0] === cur && c.type !== 'L');
  for (const c of list) {
    const r = special ? 'S' : c.r;
    const el = cardNode(cardUrl(c.id, special), r);
    el.title = `${c.name} · ${RARITY_NAMES[r]}`;
    el.onclick = () => {
      zoom.innerHTML = '';
      zoom.appendChild(attachTilt(cardNode(cardUrl(c.id, special), r, 'zoomcard')));
      zoom.classList.add('show');
    };
    grid.appendChild(el);
  }
  document.getElementById('count').textContent = `${list.length} Karten`;
  for (const b of filters.children) b.classList.toggle('on', b.dataset.f === cur);
}
for (const [id, name] of GROUPS) {
  const b = document.createElement('button');
  b.textContent = name; b.dataset.f = id;
  b.onclick = () => { cur = id; render(); };
  filters.appendChild(b);
}
zoom.onclick = () => zoom.classList.remove('show');
document.getElementById('title').textContent = `Set „${SET.name}“ (${SET.code}) · ${CARDS.length} Karten`;
document.getElementById('back').src = cardBackUrl();
render();
