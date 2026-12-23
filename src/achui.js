// Menü „Erfolge“ [J]: alle Achievements nach Gruppen, mit Fortschritt (Logik in achievements.js).
import { ACHIEVEMENTS, GROUPS, achProgress, achDone, achReward } from './achievements.js';
import { fmtInt, fmtMoney } from './state.js';

const $ = (id) => document.getElementById(id);
let hooks = {};
let lastKey = '';

/** hooks: { close(), getState(), extra() → { left } } */
export function initAchMenu(h) {
  hooks = h;
  $('ach-close').onclick = () => hooks.close();
}
export function refresh() { lastKey = ''; }

const big = (v, money) => {
  if (v >= 1e12) return `${(v / 1e12).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Bio.${money ? ' $' : ''}`;
  if (v >= 1e9) return `${(v / 1e9).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mrd.${money ? ' $' : ''}`;
  if (v >= 1e6) return `${(v / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mio.${money ? ' $' : ''}`;
  return money ? `${fmtInt(v)} $` : fmtInt(v);
};
const dateTxt = (t) => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric', year: 'numeric' });

export function render(st) {
  const x = hooks.extra ? hooks.extra() : { left: 1 };
  const prog = ACHIEVEMENTS.map((a) => achProgress(st, a, x));
  const key = prog.map((p) => (p.done ? 'd' : Math.floor(p.share * 100))).join(',') + '|' + Math.floor(Math.log10(1 + ((st.stats && st.stats.earned) || 0)) * 20);
  if (key === lastKey) return;
  lastKey = key;
  const done = achDone(st);
  $('ach-count').textContent = `${fmtInt(done)} / ${fmtInt(ACHIEVEMENTS.length)}`;
  $('ach-bar').style.width = `${((done / ACHIEVEMENTS.length) * 100).toFixed(1)}%`;
  const body = $('ach-body');
  body.innerHTML = '';
  for (const g of GROUPS) {
    const items = ACHIEVEMENTS.map((a, i) => [a, prog[i]]).filter(([a]) => a.g === g.id);
    if (!items.length) continue;
    const h = document.createElement('h3');
    h.textContent = `${g.name} · ${items.filter(([, p]) => p.done).length} / ${items.length}`;
    body.appendChild(h);
    for (const [a, p] of items) body.appendChild(tile(st, a, p));
  }
}

function tile(st, a, p) {
  const el = document.createElement('div');
  el.className = 'ach' + (p.done ? ' done' : '') + (a.final ? ' final' : '') + (a.secret && !p.done ? ' secret' : '');
  if (a.secret && !p.done) {
    el.innerHTML = `<div class="ach-icon">❓</div><div><b>Geheimer Erfolg</b><div class="ach-desc">Wird verraten, sobald du ihn erreichst.</div></div>`;
    return el;
  }
  const showBar = !p.done && a.goal > 1 && !a.raw;
  el.innerHTML = `<div class="ach-icon">${a.icon}</div>
    <div><b>${a.name}</b><div class="ach-desc">${a.desc}</div>
    ${p.done ? `<div class="ach-when">✔ erreicht am ${dateTxt(st.ach.got[a.id])}${st.ach.r && st.ach.r[a.id] ? ` · +${fmtMoney(st.ach.r[a.id])} erhalten` : ''}</div>` : ''}
    ${!p.done && !a.final && !a.noReward ? `<div class="ach-reward">💰 Belohnung: ${fmtMoney(achReward(st, a))}</div>` : ''}
    ${showBar ? `<div class="ach-prog"><span>${big(Math.min(p.have, p.goal), a.money)} / ${big(p.goal, a.money)}</span><i style="width:${(p.share * 100).toFixed(1)}%"></i></div>` : ''}
    ${a.final && !p.done ? '<div class="ach-desc"><i>Auch die geheimen Erfolge zählen mit.</i></div>' : ''}</div>`;
  return el;
}
