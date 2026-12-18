// Effekte für Karten im Browser: Glanz je Seltenheit, Holo-Schimmer, Glut-Pulsieren und Kipp-Effekt mit der Maus.
// Wird von Spiel (Aufreißen, Album) und Kartengalerie genutzt.
// Uncommon: Silberglanz beim Drüberfahren · Rare: Goldglanz läuft regelmäßig über die Karte
// Mythic: Glanz + pulsierendes Glutleuchten + aufsteigende Funken · Special Art: wandernder Regenbogen-Holo-Schimmer.
// Foil: Regenbogen-Folie über dem Kartenbild (die echten Kartenbilder haben keine Foil-Information).

const CSS = `
.tcg { position: relative; border-radius: 9px; --mx: 50%; --my: 50%; --rx: 0deg; --ry: 0deg; }
.tcg > img { display: block; width: 100%; height: 100%; border-radius: inherit; }
.tcg > .fx { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; overflow: hidden; }
.tcg > .fx::before, .tcg > .fx::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
/* Glanzstreifen */
.tcg.r-U > .fx::before, .tcg.r-R > .fx::before, .tcg.r-M > .fx::before {
  background: linear-gradient(110deg, transparent 38%, rgba(255,255,255,.0) 42%, rgba(255,255,255,.75) 49%, rgba(255,255,255,.0) 56%, transparent 60%);
  background-size: 300% 100%; background-position: 130% 0; mix-blend-mode: overlay; }
.tcg.r-U:hover > .fx::before { animation: tcgGlint 1.1s ease-out; }
.tcg.r-R > .fx::before { background-image: linear-gradient(110deg, transparent 38%, rgba(255,246,200,0) 42%, rgba(255,246,200,.95) 49%, rgba(255,246,200,0) 56%, transparent 60%); animation: tcgGlint 3.2s ease-in-out infinite; }
.tcg.r-M > .fx::before { background-image: linear-gradient(110deg, transparent 36%, rgba(255,220,140,0) 41%, rgba(255,240,190,1) 49%, rgba(255,160,60,0) 57%, transparent 62%); animation: tcgGlint 2.4s ease-in-out infinite; mix-blend-mode: screen; opacity: .65; }
/* Mythic: Funken steigen auf */
.tcg.r-M > .fx::after {
  background-image: radial-gradient(circle, #ffd27a 0 1.2px, transparent 2px), radial-gradient(circle, #ff8a3a 0 1px, transparent 1.8px), radial-gradient(circle, #fff1b8 0 .8px, transparent 1.5px);
  background-size: 37px 53px, 23px 41px, 29px 31px; background-position: 0 0, 11px 7px, 5px 19px;
  animation: tcgEmbers 4s linear infinite; mix-blend-mode: screen; opacity: .75;
  -webkit-mask: linear-gradient(to top, #000, transparent 85%); mask: linear-gradient(to top, #000, transparent 85%); }
.tcg.r-M { animation: tcgPulse 1.8s ease-in-out infinite; }
/* Special Art: Holo */
.tcg.r-S > .fx::before {
  background: repeating-linear-gradient(125deg, #ff5d8f 0%, #ffb347 6%, #ffe066 12%, #7dffb0 18%, #47d4ff 24%, #9b6bff 30%, #ff5df0 36%);
  background-size: 260% 260%; mix-blend-mode: color-dodge; opacity: .32; animation: tcgHolo 6s linear infinite; }
.tcg.r-S > .fx::after {
  background-image: radial-gradient(circle, #fff 0 1px, transparent 1.6px), radial-gradient(circle, #fff 0 .7px, transparent 1.3px);
  background-size: 31px 43px, 19px 27px; background-position: 3px 5px, 13px 17px; mix-blend-mode: screen; animation: tcgTwinkle 1.6s ease-in-out infinite alternate; }
/* Licht folgt der Maus beim Kippen */
.tcg.tilt { transform: perspective(900px) rotateX(var(--rx)) rotateY(var(--ry)); transition: transform .12s ease-out; will-change: transform; }
.tcg.tilt > .fx { background: radial-gradient(circle at var(--mx) var(--my), rgba(255,255,255,.38), transparent 45%); mix-blend-mode: soft-light; }
.tcg.tilt.r-S > .fx::before { background-position: var(--mx) var(--my); animation: none; opacity: .45; }
.tcg.tilt.r-R > .fx::before, .tcg.tilt.r-M > .fx::before { animation-duration: 2s; }
/* Strahlenkranz hinter großen Treffern */
.tcg-rays { position: absolute; left: 50%; top: 50%; width: 520px; height: 520px; margin: -260px 0 0 -260px; border-radius: 50%; pointer-events: none; z-index: -1;
  -webkit-mask: radial-gradient(circle, #000 18%, transparent 68%); mask: radial-gradient(circle, #000 18%, transparent 68%); animation: tcgSpin 9s linear infinite; }
.tcg-rays.r-R { background: repeating-conic-gradient(rgba(255,214,90,.75) 0 8deg, transparent 8deg 22deg); }
.tcg-rays.r-M { background: repeating-conic-gradient(rgba(255,122,26,.85) 0 7deg, rgba(255,214,90,.45) 7deg 11deg, transparent 11deg 20deg); animation-duration: 6s; }
.tcg-rays.r-S { background: repeating-conic-gradient(#ff5d8f 0 6deg, transparent 6deg 12deg, #ffe066 12deg 18deg, transparent 18deg 24deg, #47d4ff 24deg 30deg, transparent 30deg 36deg, #9b6bff 36deg 42deg, transparent 42deg 48deg); opacity: .8; animation-duration: 7s; }
.tcg.sway { animation: tcgSway 3s ease-in-out infinite; }
.tcg.sway.r-M { animation: tcgSway 3s ease-in-out infinite, tcgPulse 1.8s ease-in-out infinite; }
/* Foil: Regenbogen-Schimmer über dem ganzen Kartenbild, wandert mit (beim Kippen folgt er der Maus) */
.tcg.foil::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 1;
  background: linear-gradient(125deg, rgba(255,0,128,.55), rgba(255,170,0,.5) 16%, rgba(255,255,0,.45) 30%, rgba(0,255,140,.45) 46%, rgba(0,200,255,.5) 62%, rgba(140,80,255,.55) 78%, rgba(255,0,200,.5));
  background-size: 300% 300%; mix-blend-mode: color-dodge; opacity: .38; animation: tcgFoil 5s linear infinite; }
.tcg.foil::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 1; mix-blend-mode: screen;
  background: linear-gradient(115deg, transparent 25%, rgba(255,120,220,.4) 38%, rgba(255,255,170,.55) 46%, rgba(120,230,255,.4) 54%, transparent 68%);
  background-size: 260% 100%; animation: tcgShine 2.2s linear infinite; }
.tcg.tilt.foil::before { background-position: var(--mx) var(--my); animation: none; opacity: .5; }
.tcg.foil > .fx { z-index: 2; }
/* Echte Kartenbilder: abgerundete Ecken wie die Karte, Seltenheit als feiner Rand */
.tcg > img { object-fit: cover; background: #16121f; }
.tcg.r-U > img { box-shadow: inset 0 0 0 1px rgba(200,210,220,.6); }
/* Special Art: nur das Artwork, über die ganze Karte, mit Namensband */
.tcg.sa > img { object-fit: cover; object-position: 50% 30%; }
.tcg > .sa-name { position: absolute; left: 6%; right: 6%; bottom: 5%; z-index: 3; padding: .3em .4em; border-radius: .5em; pointer-events: none;
  background: rgba(20,14,32,.72); color: #fff; font: 700 clamp(6px, 8cqw, 15px)/1.15 "Trebuchet MS", Verdana, sans-serif; text-align: center;
  box-shadow: 0 0 0 1px rgba(255,255,255,.5); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tcg.sa { container-type: inline-size; }
@keyframes tcgFoil { from { background-position: 0% 0%; } to { background-position: 100% 100%; } }
@keyframes tcgShine { from { background-position: 130% 0; } to { background-position: -30% 0; } }
@keyframes tcgGlint { 0% { background-position: 130% 0; } 55%, 100% { background-position: -30% 0; } }
@keyframes tcgEmbers { from { background-position: 0 0, 11px 7px, 5px 19px; } to { background-position: 6px -106px, 3px -82px, 12px -93px; } }
@keyframes tcgPulse { 0%, 100% { filter: drop-shadow(0 0 4px rgba(255,122,26,.55)); } 50% { filter: drop-shadow(0 0 12px rgba(255,150,40,.95)); } }
@keyframes tcgHolo { from { background-position: 0% 0%; } to { background-position: 100% 100%; } }
@keyframes tcgTwinkle { from { opacity: .25; } to { opacity: .9; } }
@keyframes tcgSpin { to { transform: rotate(360deg); } }
@keyframes tcgSway { 0%, 100% { transform: perspective(900px) rotateY(-9deg) rotateX(3deg); } 50% { transform: perspective(900px) rotateY(9deg) rotateX(-3deg); } }
`;

let injected = false;
export function injectCardFx() {
  if (injected || typeof document === 'undefined') return;
  injected = true;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
}

/** Effekt-Ebene an ein Karten-Element (.tcg mit <img>) hängen. */
export function addFx(el) {
  injectCardFx();
  if (!el.querySelector(':scope > .fx')) el.appendChild(Object.assign(document.createElement('i'), { className: 'fx' }));
  return el;
}

/** Karte als Element: <div class="tcg r-X"><img><i class="fx"></div> */
export function cardNode(url, r, cls = '') {
  const el = document.createElement('div');
  el.className = `tcg r-${r} ${cls}`.trim();
  const img = document.createElement('img');
  if (url) img.src = url;
  img.alt = ''; img.draggable = false;
  el.appendChild(img);
  return addFx(el);
}

/** Karte kippt mit der Maus, Licht und Holo folgen dem Zeiger. */
export function attachTilt(el, max = 14) {
  el.classList.add('tilt');
  el.addEventListener('pointermove', (e) => {
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    el.style.setProperty('--ry', `${((x - 0.5) * max * 2).toFixed(1)}deg`);
    el.style.setProperty('--rx', `${((0.5 - y) * max * 2).toFixed(1)}deg`);
  });
  el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  return el;
}

/** Strahlenkranz hinter einer großen Karte (Rare, Mythic, Special Art). */
export function raysNode(r) {
  const d = document.createElement('div');
  d.className = `tcg-rays r-${r}`;
  return d;
}
