// Anzeige der Spielspaß-Schicht (play.js): linke Spalte im HUD (Ereignis, MADNESS-Leiste, Joker, Chef-Aufträge)
// und das Joker-Menü [C] mit Draft, Reihenfolge und Aufträgen.
import { JOKERS, COMBOS, combosOf, comboWith, jokerById, jokerText, RARITY_LABEL, MAX_LEVEL } from './jokers.js';
import { questText, questIcon, QUESTS_PER_DRAFT, TUTORIAL, mottoById } from './play.js';
import { TOUCH, touchText } from './touch.js';
import { fmtInt } from './state.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
let hooks = {};
let picked = -1; // Draft bei voller Reihe: gewählte Karte, für die noch ein Platz frei werden muss
let menuKey = '';

/** hooks: { close(), pick(k, replace), reroll(), skip(), move(i, dir), swap(id), tapDraft(), tapMad() } */
export function initPlayUi(h) {
  hooks = h;
  $('joker-close').onclick = () => hooks.close();
  $('pl-jokers').addEventListener('pointerdown', (e) => { if (TOUCH) { e.preventDefault(); hooks.tapDraft(); } });
  $('pl-mad').addEventListener('pointerdown', (e) => { if (TOUCH) { e.preventDefault(); hooks.tapMad(); } });
}

// ---------- HUD ----------
const cache = {};
function put(id, html, cls) {
  const key = html + '|' + (cls || '');
  if (cache[id] === key) return;
  cache[id] = key;
  const el = $(id);
  el.innerHTML = html;
  if (cls != null) el.className = cls;
}
const style = (id, k, v) => { const c = `${id}.${k}`; if (cache[c] !== v) { cache[c] = v; $(id).style[k] = v; } };

/** x: { p, S, slots, ctx, tracker: { icon, title, sub, angle, share, cls } | null, hide } */
export function renderHud(x) {
  const { p, S } = x;
  style('play', 'display', x.hide ? 'none' : 'flex');
  if (x.hide) return;
  place();
  const t = x.tracker;
  style('pl-event', 'display', t ? 'flex' : 'none');
  if (t) {
    put('pl-ev-text', `<b>${esc(t.icon)} ${esc(t.title)}</b><small>${esc(t.sub)}</small>`);
    style('pl-event', 'background', t.cls || '#ffe066');
    style('pl-arrow', 'visibility', t.angle == null ? 'hidden' : 'visible');
    if (t.angle != null) style('pl-arrow', 'transform', `rotate(${Math.round((t.angle * 180) / Math.PI / 4) * 4}deg)`);
    style('pl-ev-bar', 'width', `${Math.round((t.share ?? 0) * 100)}%`);
  }
  const on = p.mad > 0, ready = !on && p.charge >= 1;
  put('pl-mad-text', on ? `⚡ MADNESS! ${p.mad.toFixed(0)} s` : ready ? `⚡ MADNESS bereit${TOUCH ? ' – antippen!' : ': V drücken!'}` : `⚡ MADNESS ${Math.floor(p.charge * 100)} %`);
  const cls = on ? 'on' : ready ? 'ready' : '';
  if (cache.madcls !== cls) { cache.madcls = cls; $('pl-mad').className = cls; document.body.classList.toggle('madready', ready); }
  style('pl-mad-fill', 'width', `${(100 * (on ? Math.min(1, p.mad / S.madLen) : p.charge)).toFixed(1)}%`);
  const drafts = p.drafts + p.bossDrafts;
  const row = Array.from({ length: Math.max(x.slots, p.jokers.length) }, (_, i) => {
    const e = p.jokers[i], j = e && jokerById[e.id];
    return j ? `<i class="r${j.r}">${j.icon}<u>${e.l}</u></i>` : '<i class="empty">·</i>';
  }).join('');
  const mo = mottoById[p.motto];
  const combos = combosOf(p.jokers);
  put('pl-jokers', `<span class="row">${row}</span>${mo || combos.length ? `<span class="mo">${mo ? `${mo.icon} ${mo.name}` : ''}${combos.map((c) => ` ${c.icon}`).join('')}</span>` : ''}${p.mottoOffer ? `<span class="draft">📜 Motto wählen${TOUCH ? '' : ' [C]'}</span>` : ''}${drafts ? `<span class="draft">🃏 Joker wählen${TOUCH ? '' : ' [C]'}${drafts > 1 ? ` ×${drafts}` : ''}</span>` : ''}`);
  style('pl-jokers', 'display', p.jokers.length || drafts || mo || p.mottoOffer ? 'flex' : 'none');
  put('pl-quests', p.quests.map((q) => `<div class="q${q.tut ? ' tut' : ''}"><span>${questIcon(q)} ${esc(touchText(questText(q, x.ctx)))}</span>${q.goal > 1 ? `<em>${q.type === 'haul' ? `Rekord ${Math.floor((q.have / q.goal) * 100)} %` : `${fmtInt(q.have)}/${fmtInt(q.goal)}`}</em>` : ''}<b style="width:${Math.floor((100 * q.have) / q.goal)}%"></b></div>`).join(''));
}
let placeAt = -1e5, moved = true, watch = null;
/** Spalte unter das legen, was links oben schon steht (Geld, Etagen-Leiste auf dem Handy, Tab-Hinweis). */
function place() {
  const now = performance.now();
  if (!watch) { // nur neu messen, wenn sich dort oben etwas an der Größe geändert hat: Messen erzwingt ein neues Seitenlayout
    watch = new ResizeObserver(() => { moved = true; });
    for (const id of ['money', 'top', 'help-hint', 'help']) watch.observe($(id));
    window.addEventListener('resize', () => { moved = true; });
  }
  if (now - placeAt < (moved ? 700 : 15000)) return;
  placeAt = now; moved = false;
  const ui = parseFloat(getComputedStyle(document.body).getPropertyValue('--ui')) || 1;
  const el = $('play'), w = el.offsetWidth * ui || 200;
  let y = 8;
  for (const id of ['money', 'top', 'help-hint', 'help']) {
    const r = $(id).getBoundingClientRect();
    if (r.width && r.left < w + 14) y = Math.max(y, r.bottom + 7);
  }
  style('play', 'top', `${(y / ui).toFixed(0)}px`);
}

/** Kurzer Aufblitzer der Auftragsliste, wenn einer fertig ist. */
export function flashQuests() { const el = $('pl-quests'); const f = el.classList.contains('flash'); el.classList.toggle('flash', !f); el.classList.toggle('flash2', f); }
/** MADNESS-Schleier über dem Bild. */
export function setMad(on) { document.body.classList.toggle('mad', on); }
export function setLuck(on) { document.body.classList.toggle('luck', on); }

// ---------- Joker-Menü ----------
export function refresh() { menuKey = ''; picked = -1; }
const cardHtml = (j, l, extra = '', cls = '') => `<div class="jk r${j.r} ${cls}"><div class="jk-top"><span>${RARITY_LABEL[j.r]}</span><span>${'★'.repeat(l)}<s>${'★'.repeat(MAX_LEVEL - l)}</s></span></div><div class="jk-ico">${j.icon}</div><b>${j.name}</b><p>${jokerText(j, l)}</p>${extra}</div>`;

/** x: { p, slots, ctx, reroll: { cost, ok }, skip, money(v), rule } */
export function renderMenu(x) {
  const { p } = x;
  const o = p.offer;
  const key = JSON.stringify([p.motto, p.mottoOffer, x.combos, p.jokers, o, p.drafts, p.bossDrafts, x.slots, picked, x.reroll.ok, x.reroll.cost, p.quests, p.qDone]);
  if (key === menuKey) return;
  menuKey = key;
  const full = p.jokers.length >= x.slots;
  const body = $('joker-body');
  let html = '';
  if (p.mottoOffer) {
    html += `<div class="jk-head"><h3>📜 Wähle ein Motto</h3><small>Eine Spielregel mit Vor- und Nachteil. Sie gilt bis zur nächsten neuen Etage oder zum Schichtende.</small></div><div class="jk-offer">`;
    html += p.mottoOffer.map((id, k) => { const m = mottoById[id]; return `<div class="jk motto"><div class="jk-ico">${m.icon}</div><b>${m.name}</b><p class="plus">＋ ${m.plus}</p><p class="minus">－ ${m.minus}</p><button data-motto="${k}">Nehmen${TOUCH ? '' : ` [${k + 1}]`}</button></div>`; }).join('');
    html += '</div>';
  }
  if (o && !p.mottoOffer) {
    html += `<div class="jk-head"><h3>${o.boss ? '🎁 Beute aus dem Riesen-Booster' : '🃏 Wähle einen Joker'}</h3><small>${picked >= 0 ? 'Alle Plätze voll: Welcher Joker soll gehen? (unten antippen)' : 'Joker gelten bis zum Schichtende. Dieselbe Karte noch einmal = eine Stufe höher.'}</small></div><div class="jk-offer${o.ids.length > 3 ? ' four' : ''}">`;
    html += o.ids.map((id, k) => {
      const j = jokerById[id], own = p.jokers.find((e) => e.id === id), l = own ? own.l + 1 : 1;
      const label = own ? `Stufe ${l}` : full ? 'Tauschen' : 'Nehmen';
      const co = comboWith(p.jokers, id)[0];
      return cardHtml(j, l, `${co ? `<small class="co">🔗 Kombo mit ${jokerById[co.of.find((y) => y !== id)].name}</small>` : ''}<button data-pick="${k}">${label}${TOUCH ? '' : ` [${k + 1}]`}</button>`, picked === k ? 'sel' : '');
    }).join('');
    html += `</div><div class="jk-act"><button data-reroll ${x.reroll.ok ? '' : 'disabled'}>🎲 Neu würfeln (${x.reroll.cost ? esc(x.money(x.reroll.cost)) : 'gratis'})</button><button data-skip>Keinen nehmen (+${esc(x.money(x.skip))})</button></div>`;
  }
  html += `<div class="jk-head"><h3>Deine Joker (${p.jokers.length}/${x.slots})</h3><small>${p.jokers.length ? 'Wirken alle zusammen. Reihenfolge zählt nur für die Blaupause.' : 'Noch keine. Drafts gibt es für Etagen-Fortschritt, Chef-Aufträge und Riesen-Booster.'}</small></div><div class="jk-own">`;
  html += p.jokers.map((e, i) => cardHtml(jokerById[e.id], e.l, picked >= 0 ? `<button data-replace="${i}">Diesen ersetzen</button>` : `<div class="jk-mv"><button data-move="${i},-1" ${i ? '' : 'disabled'}>◀</button><button data-move="${i},1" ${i < p.jokers.length - 1 ? '' : 'disabled'}>▶</button></div>`, 'small')).join('');
  html += '</div>';
  const cs = combosOf(p.jokers);
  if (cs.length) html += `<div class="jk-cs">${cs.map((c) => `<span>${c.icon} <b>${c.name}</b>: ${c.desc}</span>`).join('')}</div>`;
  if (!o && !p.mottoOffer) {
    const mo = mottoById[p.motto];
    if (mo) html += `<div class="jk-head"><h3>📜 Motto: ${mo.icon} ${mo.name}</h3><small>${mo.plus}, dafür: ${mo.minus}</small></div>`;
    html += `<div class="jk-head"><h3>Chef-Aufträge</h3><small>${p.tut < TUTORIAL.length ? 'Erst die Einführung, dann gibt es den ersten Joker.' : `Noch ${QUESTS_PER_DRAFT - (p.qDone % QUESTS_PER_DRAFT)} bis zum nächsten Joker-Draft. ${fmtInt(p.qDone)} erledigt.`}</small></div><div class="jk-qs">`;
    html += p.quests.map((q) => `<div><span>${questIcon(q)} ${esc(touchText(questText(q, x.ctx)))}</span>${q.tut ? '' : `<button data-swap="${q.id}">Tauschen</button>`}</div>`).join('');
    html += '</div>';
    if (x.rule) html += `<div class="jk-head"><h3>${x.rule.icon} ${x.rule.name}</h3><small>${x.rule.desc}</small></div>`;
    html += `<div class="jk-head"><h3>🔗 Kombos (${COMBOS.filter((c) => x.combos[c.id]).length}/${COMBOS.length} gefunden)</h3><small>Zwei bestimmte Joker zusammen haben einen Zusatz-Effekt.</small></div><div class="jk-all">${COMBOS.map((c) => (x.combos[c.id] ? `<span>${c.icon} ${c.name}: ${c.of.map((id) => jokerById[id].icon).join(' + ')} · ${c.desc}</span>` : `<span class="unk">${jokerById[c.of[0]].icon} + ❔</span>`)).join('')}</div>`;
    html += `<div class="jk-head"><h3>Alle Joker (${JOKERS.length})</h3></div><div class="jk-all">${JOKERS.map((j) => `<span class="r${j.r}" title="${esc(jokerText(j, 1))}">${j.icon} ${j.name}</span>`).join('')}</div>`;
  }
  body.innerHTML = html;
  for (const b of body.querySelectorAll('button')) b.onclick = () => {
    const d = b.dataset;
    if (d.motto != null) hooks.motto(+d.motto);
    else if (d.pick != null) choose(+d.pick, p, x.slots);
    else if (d.replace != null) { const k = picked; picked = -1; hooks.pick(k, +d.replace); }
    else if (d.reroll != null) { picked = -1; hooks.reroll(); }
    else if (d.skip != null) { picked = -1; hooks.skip(); }
    else if (d.move) { const [i, dir] = d.move.split(',').map(Number); hooks.move(i, dir); }
    else if (d.swap) hooks.swap(+d.swap);
  };
}
/** Karte k aus dem Angebot wählen (Klick oder Taste 1–3). Volle Reihe: erst fragen, welcher Joker gehen soll. */
export function choose(k, p, slots) {
  if (p.mottoOffer) { hooks.motto(k); return; }
  const o = p.offer; if (!o || !o.ids[k]) return;
  const own = p.jokers.some((e) => e.id === o.ids[k]);
  if (!own && p.jokers.length >= slots) { picked = picked === k ? -1 : k; hooks.redraw(); return; }
  picked = -1;
  hooks.pick(k, -1);
}
