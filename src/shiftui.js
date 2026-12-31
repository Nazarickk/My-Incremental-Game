// Kleines Extra-Menü „Schichtende“ [P]: Schicht beenden und Dauerhafte Upgrades (Logik in shift.js).
import { PERKS, perkCost, perkStats, xpGain, xpFromFloors, xpFree, pendingGain, nextXpAt, XP_BONUS, FLOOR_XP } from './shift.js';
import { fmtInt, fmtMoney } from './state.js';

const $ = (id) => document.getElementById(id);
let page = 'end'; // 'end' = Schicht beenden, 'perks' = Dauerhafte Upgrades
let lastKey = '';
let hooks = {};
let armed = 0;

/** hooks: { endShift(), startShift(), buyPerk(id), close(), getState() } */
export function initShiftMenu(h) {
  hooks = h;
  $('shift-close').onclick = () => hooks.close();
  for (const b of $('shift-tabs').children) b.onclick = () => { page = b.dataset.page; armed = 0; lastKey = ''; render(hooks.getState()); };
}

export function openPage(p) { page = p; armed = 0; lastKey = ''; }
export function refresh() { lastKey = ''; }

const pctTxt = (v) => `${Math.round(v * 100).toLocaleString('de-DE')} %`;

export function render(st) {
  const perm = st.perm;
  const gain = xpGain(st);
  const free = xpFree(perm);
  const armedNow = armed > performance.now();
  const pending = !!st.shiftPending; // Schicht beendet, neue noch nicht begonnen: nur Dauerhafte Upgrades
  if (pending) page = 'perks';
  const key = `${page}|${gain}|${free}|${perm.xp}|${JSON.stringify(perm.levels)}|${armedNow}|${st.reached}|${pending}`;
  if (key === lastKey) { if (page === 'end') liveText(st); return; }
  lastKey = key;
  $('shift-xp').textContent = `⭐ ${fmtInt(free)} Erfahrung frei`;
  $('shift-bonus').textContent = `Bonus +${pctTxt(XP_BONUS * perm.xp)}`;
  $('shift-tabs').style.display = pending ? 'none' : '';
  document.querySelector('#shift .mx')?.classList.toggle('off', !!pending); // dort hieße Schließen: neue Schicht
  $('shift-close').textContent = pending ? '🌅 Neue Schicht beginnen' : 'Weiter (P)';
  for (const b of $('shift-tabs').children) {
    b.classList.toggle('on', b.dataset.page === page);
    if (b.dataset.page === 'perks') b.classList.toggle('dot', PERKS.some((p) => (perm.levels[p.id] || 0) < p.max && free >= perkCost(p, perm.levels[p.id] || 0)));
    if (b.dataset.page === 'end') b.classList.toggle('dot', gain > 0 && gain >= Math.max(5, perm.got || 0) && (st.reached || 0) < 4);
  }
  const list = $('shift-body');
  list.innerHTML = '';
  if (page === 'end') renderEnd(st, list, gain, armedNow);
  else { if (pending) renderStart(st, list, pendingGain(st)); renderPerks(st, list, free, pending); }
}

function renderEnd(st, list, gain, armedNow) {
  const perm = st.perm;
  const info = document.createElement('div');
  info.className = 'up note';
  info.innerHTML = `<b>Feierabend machen?</b>
    <div class="up-desc">Wenn es zäh wird, beendest du deine Schicht und fängst morgen mit mehr Erfahrung neu an.
    Jeder Erfahrungspunkt macht <i>alle</i> Karten +${pctTxt(XP_BONUS)} wertvoller und dich beim Aufreißen +${pctTxt(XP_BONUS)} schneller (deine Helfer werden mit „Routine“ schneller),
    für immer, auch wenn du ihn für Dauerhafte Upgrades ausgibst.
    Erfahrung gibt es für verdientes Geld und dazu +${FLOOR_XP} ⭐ je Etage, die du in dieser Schicht erreicht hast (jede Schicht wieder).
    Nach dem Klick gibst du die neue Erfahrung zuerst aus, erst dann beginnt die neue Schicht.</div>`;
  list.appendChild(info);

  const auto = perkStats(perm).handover;
  const lost = document.createElement('div');
  lost.className = 'up';
  lost.innerHTML = `<div class="up-head"><b>🔄 Zurückgesetzt</b></div>
    <div class="up-desc">Du startest wieder im Erdgeschoss, <b>alle Stockwerke sind wieder voll</b> (auch verschrottete Regale stehen wieder) ·
      Geld · gekaufte Upgrades · ${auto ? '' : 'Einrichtung, Stationen, Förderbänder und Helfer · '}Karten in Hand, Tasche und an den Stationen</div>`;
  list.appendChild(lost);
  const kept = document.createElement('div');
  kept.className = 'up';
  kept.innerHTML = `<div class="up-head"><b>✅ Bleibt</b></div>
    <div class="up-desc">Sammelalbum und Inventar (mit vollen Regalen kannst du alte Sammlungen weiter füllen) · Meilensteine und Erfolge ·
      Erfahrung und Dauerhafte Upgrades${auto ? ' · 🤝 Stationen, Förderbänder, Helfer und ihre Upgrades (Schichtübergabe)' : ''}</div>`;
  list.appendChild(kept);

  const end = document.createElement('div');
  end.className = 'up key shift-end can';
  end.innerHTML = `<div class="badge">SCHICHT ${fmtInt((perm.shifts || 0) + 1)}</div>
    <div class="up-head"><b>🌙 Schicht beenden</b><small>${gain > 0 ? `+${fmtInt(gain)} Erfahrung` : 'noch keine Erfahrung'}</small></div>
    <div class="up-desc">Insgesamt verdient: <b id="shift-earned"></b>${xpFromFloors(st) ? ` · für Etagen: +${fmtInt(xpFromFloors(st))} ⭐` : ''}<br>
      <span id="shift-next"></span><br>
      ${(st.reached || 0) >= 4 && !st.won ? 'Tipp: Du bist schon auf dem Dachboden. Ein Schichtende schickt dich zurück ins Erdgeschoss, fertig machen geht meist schneller.'
        : gain > 0 && gain < Math.max(5, perm.got || 0) ? 'Tipp: Am meisten bringt ein Schichtende, wenn die neue Erfahrung mindestens so groß ist wie deine bisherige.' : gain <= 0 ? 'Du kannst trotzdem neu anfangen, bekommst dafür aber keine Erfahrung.' : ''}</div>
    <button>${armedNow ? 'Wirklich? Nochmal klicken' : gain <= 0 ? 'Schicht ohne neue Erfahrung beenden' : `Schicht beenden · +${fmtInt(gain)} ⭐`}</button>`;
  end.querySelector('button').onclick = () => {
    if (armed > performance.now()) { armed = 0; hooks.endShift(); return; }
    armed = performance.now() + 4000;
    lastKey = '';
    render(st);
    setTimeout(() => { lastKey = ''; }, 4100);
  };
  list.appendChild(end);
  liveText(st);
}

/** Zahlen, die sich laufend ändern, ohne das Menü neu aufzubauen (sonst gehen Klicks verloren). */
function liveText(st) {
  const next = nextXpAt(st);
  const a = $('shift-earned'), b = $('shift-next');
  if (a) a.textContent = fmtMoney(st.stats.earned);
  if (b) b.textContent = `Nächster Punkt aus Geld bei ${fmtMoney(next)} (noch ${fmtMoney(Math.max(0, next - st.stats.earned))})`;
}

/** Zwischen Schichtende und neuer Schicht: Erfahrung ist gutgeschrieben, jetzt ausgeben, dann neu anfangen. */
function renderStart(st, list, gain) {
  const el = document.createElement('div');
  el.className = 'up key shift-end can';
  el.innerHTML = `<div class="badge">FEIERABEND</div>
    <div class="up-head"><b>🌙 Schicht ${fmtInt(st.perm.shifts || 0)} beendet</b><small>${gain > 0 ? `+${fmtInt(gain)} ⭐ Erfahrung` : 'keine neue Erfahrung'}</small></div>
    <div class="up-desc">Gib freie Erfahrung jetzt für Dauerhafte Upgrades aus: Sie wirken schon ab der ersten Minute der neuen Schicht
      (z. B. Schichtübergabe und Gutes Gedächtnis). Dann geht es im Erdgeschoss mit vollen Regalen weiter.</div>
    <button>🌅 Neue Schicht ${fmtInt((st.perm.shifts || 0) + 1)} beginnen</button>`;
  el.querySelector('button').onclick = () => hooks.startShift();
  list.appendChild(el);
}

function renderPerks(st, list, free, pending = false) {
  const perm = st.perm;
  const p = perkStats(perm);
  if (!pending) {
    const note = document.createElement('div');
    note.className = 'up note';
    note.innerHTML = `<b>Dauerhafte Upgrades</b><div class="up-desc">Gekauft mit Erfahrung, bleiben für immer, auch über jedes Schichtende hinweg.</div>`;
    list.appendChild(note);
  }
  for (const k of PERKS) {
    const lvl = perm.levels[k.id] || 0;
    const maxed = lvl >= k.max;
    const cost = perkCost(k, lvl);
    const can = !maxed && free >= cost;
    const el = document.createElement('div');
    el.className = 'up perk' + (can ? ' can' : '') + (maxed ? ' maxed' : '');
    el.innerHTML = `<div class="up-head"><b>${k.icon} ${k.name}</b><small>Stufe ${lvl} / ${k.max}</small></div>
      <div class="up-desc">${k.desc(p)} ${maxed ? '' : `<span>${k.next(p)}</span>`}</div>
      <button ${can ? '' : 'disabled'}>${maxed ? 'Maximal' : `${fmtInt(cost)} ⭐`}</button>`;
    el.querySelector('button').onclick = () => hooks.buyPerk(k.id);
    list.appendChild(el);
  }
}
