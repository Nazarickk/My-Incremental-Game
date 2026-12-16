(()=>{if(globalThis.TCGMadness)return;let r=globalThis,u=r.document,p="ctt.tcgm.",y=new Set(["keydown","keyup","keypress"]),x=new Set(["mousedown","mouseup","mousemove","wheel","click","dblclick","contextmenu","pointerdown","pointerup","pointermove","touchstart","touchmove","touchend"]),_="",f=null,h={getItem(t){try{return r.localStorage.getItem(p+t)}catch{return null}},setItem(t,n){try{r.localStorage.setItem(p+t,String(n))}catch{}},removeItem(t){try{r.localStorage.removeItem(p+t)}catch{}},keys(){let t=[];try{for(let n=0;n<r.localStorage.length;n++){let l=r.localStorage.key(n);l&&l.startsWith(p)&&t.push(l.slice(p.length))}}catch{}return t}},L=(t,n)=>new Proxy(n,{get(l,o){if(o in l)return l[o];let a=t[o];return typeof a=="function"?a.bind(t):a},set(l,o,a){return l[o]=a,!0},has(l,o){return o in l||o in t}}),te=`
:host { all: initial; display: flex; flex-direction: column; background: #1b1530; border: 3px solid #2b2140; border-radius: 12px;
  box-shadow: 0 18px 60px rgba(0,0,0,.45); overflow: hidden; font-family: "Trebuchet MS", system-ui, sans-serif; }
:host(.tcgm-maxed) { left: 0 !important; top: 0 !important; width: 100vw !important; height: 100vh !important; border-radius: 0; }
:host(.tcgm-inactive) { opacity: .92; }
.tcgm-bar { flex: none; height: 30px; display: flex; align-items: center; gap: 10px; padding: 0 4px 0 12px; background: #2b2140; color: #ffe066;
  cursor: move; user-select: none; font-size: 14px; }
.tcgm-bar b { flex: 1; letter-spacing: .5px; }
.tcgm-hint { color: #cfc4ee; font-size: 12px; }
.tcgm-bar button { width: 30px; height: 24px; border: 0; border-radius: 6px; background: transparent; color: #fff; font: inherit; cursor: pointer; }
.tcgm-bar button:hover { background: #4a3d6b; } .tcgm-bar .tcgm-x:hover { background: #d8345f; }
.tcgm-body { position: relative; flex: 1 1 auto; height: auto; min-height: 0; contain: strict; container-type: size; overflow: hidden; }
.tcgm-grip { position: absolute; right: 0; bottom: 0; width: 18px; height: 18px; cursor: nwse-resize; z-index: 10;
  background: linear-gradient(135deg, transparent 50%, rgba(255,255,255,.55) 50%, rgba(255,255,255,.55) 60%, transparent 60%, transparent 72%, rgba(255,255,255,.55) 72%, rgba(255,255,255,.55) 82%, transparent 82%); }
`,ne=480,re=320;function I(){let t=null;try{t=JSON.parse(h.getItem("win")||"null")}catch{}let n=r.innerWidth,l=r.innerHeight,o=Math.round(Math.min(n*.72,1280)),a=Math.round(Math.min(l*.78,820)),m={x:Math.round((n-o)/2),y:Math.round((l-a)/2),w:o,h:a};return t&&[t.x,t.y,t.w,t.h].every(Number.isFinite)?t:m}function b(t){let n=t.getBoundingClientRect();return{x:n.left,y:n.top,w:n.width,h:n.height}}function g(t,n){let l=r.innerWidth,o=r.innerHeight,a=Math.max(ne,Math.min(n.w,l)),m=Math.max(re,Math.min(n.h,o)),s=Math.max(0,Math.min(n.x,l-a)),k=Math.max(0,Math.min(n.y,o-m));Object.assign(t.style,{left:s+"px",top:k+"px",width:a+"px",height:m+"px"})}function M(t){h.setItem("win",JSON.stringify(b(t)))}function w(){let t=u.createElement("div");t.id="tcg-madness",t.setAttribute("style","position:fixed;z-index:2147483000;");let n=t.attachShadow({mode:"open"}),l=u.createElement("style");l.textContent=`
  :host { --ink: #2b2140; --pop: #ffe066; --pink: #ff5d8f; --mint: #7ed6c0; }
  * { box-sizing: border-box; }
  .tcgm-body { margin: 0; height: 100%; overflow: hidden; background: #bfe3ff; font-family: "Trebuchet MS", "Comic Sans MS", system-ui, sans-serif; color: var(--ink); user-select: none; }
  canvas#game { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }
  .panel { background: #fff7e6; border: 4px solid var(--ink); border-radius: 18px; box-shadow: 0 5px 0 var(--ink); }

  #hud { position: fixed; inset: 0; pointer-events: none; }
  #money { position: absolute; top: 16px; left: 16px; padding: 8px 18px; font-size: 30px; font-weight: 900; background: var(--pop); }
  /* Etagen-Anzeige: schmale, flache Leiste oben mittig */
  #top { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 12px; padding: 5px 14px; border-width: 3px; border-radius: 12px; box-shadow: 0 3px 0 var(--ink); white-space: nowrap; }
  #counter { font-size: 18px; font-weight: 900; letter-spacing: .3px; }
  #progress { width: 170px; height: 10px; border: 2px solid var(--ink); border-radius: 6px; background: #fff; overflow: hidden; }
  #progress-fill { height: 100%; width: 0; background: repeating-linear-gradient(45deg, var(--pink), var(--pink) 8px, #ff86a9 8px, #ff86a9 16px); transition: width .2s; }
  #progress-text { font-size: 12px; font-weight: 700; opacity: .8; }
  #hotbar { position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%); display: flex; gap: 8px; }
  #hotbar .slot { position: relative; width: 74px; height: 62px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(255,255,255,.88); border: 3px solid var(--ink); border-radius: 12px; box-shadow: 0 3px 0 rgba(43,33,64,.45); transition: transform .12s, background .12s; }
  #hotbar .slot b { position: absolute; left: 6px; top: 2px; font-size: 12px; opacity: .6; }
  #hotbar .slot .ico { font-size: 26px; line-height: 1; }
  #hotbar .slot .nm { font-size: 11px; font-weight: 800; margin-top: 3px; white-space: nowrap; }
  #hotbar .slot.sel { background: var(--pop); transform: translateY(-6px) scale(1.06); }
  #hotbar .slot.locked { opacity: .45; }
  #hands { position: absolute; bottom: 92px; left: 50%; transform: translateX(-50%); padding: 8px 18px; font-size: 18px; font-weight: 800; white-space: nowrap; }
  #help { position: absolute; top: 92px; left: 16px; font-size: 13px; font-weight: 700; padding: 8px 12px; line-height: 1.5; }
  #help-hint { position: absolute; top: 92px; left: 16px; font-size: 12px; font-weight: 800; padding: 3px 10px; border-width: 3px; border-radius: 10px; box-shadow: 0 3px 0 var(--ink); opacity: .85; }
  #help.hidden, #help-hint.hidden { display: none; }
  #cheat .panel { width: min(620px, 92cqw); padding: 18px 22px; background: #1f1a2b; color: #e8ffe8; border-color: #000; box-shadow: 0 6px 0 #000; font-family: Consolas, "Courier New", monospace; }
  #cheat h2 { margin: 0 0 4px; font-size: 22px; color: #7dffb0; }
  #cheat h3 { margin: 14px 0 6px; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #b9a8ff; }
  #cheat-info { font-size: 13px; opacity: .85; }
  #cheat .cheat-row { display: flex; flex-wrap: wrap; gap: 8px; }
  #cheat button { font: inherit; font-weight: 700; font-size: 14px; padding: 7px 12px; color: #e8ffe8; background: #332a48; border: 2px solid #7dffb0; border-radius: 8px; cursor: pointer; }
  #cheat button:hover { background: #4a3d6b; }
  #cheat #cheat-close { margin-top: 16px; border-color: #ff5d8f; }
  #cheat small { display: block; margin-top: 10px; opacity: .6; }
  #crosshair { position: absolute; left: 50%; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px; border: 3px solid #fff; border-radius: 50%; box-shadow: 0 0 0 2px var(--ink); transition: transform .1s; }
  #crosshair.on { transform: scale(1.5); border-color: var(--pop); }
  #prompt { position: absolute; left: 50%; top: calc(50% + 28px); transform: translateX(-50%); padding: 6px 14px; font-weight: 800; font-size: 16px; background: rgba(255,255,255,.92); border: 3px solid var(--ink); border-radius: 12px; white-space: nowrap; transition: opacity .15s; }
  #toast { position: absolute; top: 62px; left: 50%; transform: translateX(-50%) translateY(-10px); opacity: 0; padding: 8px 16px; font-weight: 800; background: #fff; border: 3px solid var(--ink); border-radius: 12px; transition: all .2s; }
  #toast.show { opacity: 1; transform: translateX(-50%); }
  #toast.good { background: #d8ffd0; }
  #banner { position: absolute; top: 34%; left: 50%; transform: translate(-50%, -50%) scale(.6); opacity: 0; text-align: center; padding: 18px 34px; background: var(--pop); border: 5px solid var(--ink); border-radius: 24px; box-shadow: 0 8px 0 var(--ink); transition: all .35s cubic-bezier(.2,1.6,.4,1); }
  #banner.show { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  #banner b { display: block; font-size: 40px; }
  #banner span { display: block; font-size: 18px; font-weight: 700; max-width: 520px; }

  #floats { position: fixed; inset: 0; pointer-events: none; overflow: hidden; }
  .float { position: absolute; transform: translate(-50%, -50%); font-weight: 900; font-size: 24px; color: #fff; -webkit-text-stroke: 1.5px var(--ink); text-shadow: 0 3px 0 var(--ink); animation: rise 1.3s ease-out forwards; white-space: nowrap; }
  .float.money { color: var(--pop); font-size: 30px; }
  .float.big { color: var(--pink); font-size: 36px; }
  .float.grade { color: #b6ffe9; font-size: 20px; }
  .float.pack { font-size: 20px; }
  @keyframes rise { 0% { opacity: 0; margin-top: 10px; } 15% { opacity: 1; } 100% { opacity: 0; margin-top: -80px; } }

  #reveal { position: fixed; inset: 0; pointer-events: none; opacity: 0; transition: opacity .25s; }
  #reveal.show { opacity: 1; }
  .tcg { position: relative; border-radius: 9px; }
  .tcg img { display: block; width: 100%; height: 100%; border-radius: inherit; }
  .tcg.foil::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; mix-blend-mode: screen; background: linear-gradient(115deg, transparent 25%, rgba(255,120,220,.45) 38%, rgba(255,255,160,.55) 46%, rgba(120,230,255,.45) 54%, transparent 68%); background-size: 260% 100%; animation: shine 1.6s linear infinite; }
  #reveal .fan { position: absolute; left: 50%; bottom: 140px; width: 0; height: 0; }
  #reveal .fan .tcg { position: absolute; left: -42px; bottom: 0; width: 84px; height: 118px; transform-origin: 50% 260%; transform: translateX(var(--x)) rotate(var(--rot)); box-shadow: 0 4px 0 rgba(43,33,64,.5); animation: deal .4s calc(var(--i) * 35ms) both cubic-bezier(.2,1.4,.5,1); }
  #reveal .fan .tcg.r-R { box-shadow: 0 0 0 3px #ffcf40, 0 0 14px 3px #ffcf40; }
  #reveal .fan .tcg.r-M { box-shadow: 0 0 0 3px #ff7a1a, 0 0 22px 6px #ff7a1a; }
  #reveal .fan .tcg.r-S { box-shadow: 0 0 0 3px #fff, 0 0 26px 8px #ff5df0; }
  #reveal .badge { position: absolute; top: -9px; right: -6px; padding: 1px 6px; font-size: 11px; font-weight: 900; color: var(--ink); background: var(--pop); border: 2px solid var(--ink); border-radius: 8px; }
  #reveal .hit { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -62%); text-align: center; animation: pop .5s cubic-bezier(.2,1.6,.4,1) both; }
  #reveal .hit .tcg.big { width: 200px; height: 280px; margin: 6px auto; border-radius: 13px; }
  #reveal .hit.r-R .tcg.big { box-shadow: 0 0 0 4px #ffcf40, 0 0 40px 10px rgba(255,207,64,.8); }
  #reveal .hit.r-M .tcg.big { box-shadow: 0 0 0 4px #ff7a1a, 0 0 50px 16px rgba(255,122,26,.85); }
  #reveal .hit.r-S .tcg.big { box-shadow: 0 0 0 4px #fff, 0 0 60px 20px rgba(255,93,240,.85); }
  #reveal .hit b, #reveal .hit strong { display: inline-block; padding: 3px 14px; font-size: 26px; font-weight: 900; color: var(--pink); background: #fff; border: 4px solid var(--ink); border-radius: 14px; box-shadow: 0 4px 0 var(--ink); }
  #reveal .hit strong { color: var(--ink); background: var(--pop); font-size: 22px; }
  #reveal .hit.r-S b { background: linear-gradient(90deg, #ff5d8f, #ffb347, #ffe066, #7ed6c0, #47a8ff, #9b6bff); color: #fff; -webkit-text-stroke: 1px var(--ink); }
  @keyframes deal { from { transform: translateX(0) rotate(0) translateY(160px) scale(.4); opacity: 0; } to { transform: translateX(var(--x)) rotate(var(--rot)); opacity: 1; } }
  @keyframes shine { from { background-position: 150% 0; } to { background-position: -110% 0; } }
  @keyframes pop { from { transform: translate(-50%, -62%) scale(.3) rotate(-8deg); } to { transform: translate(-50%, -62%) scale(1); } }

  #album .panel, #inventory .panel { width: min(1100px, 96cqw); height: 90cqh; display: flex; flex-direction: column; padding: 16px 20px; }
  #album header, #inventory header { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
  #album h2, #inventory h2 { margin: 0; font-size: 30px; }
  .hgroup { display: flex; gap: 8px; flex-wrap: wrap; }
  .pill { font-weight: 900; background: var(--pop); border: 3px solid var(--ink); border-radius: 12px; padding: 4px 12px; }
  .pill.mint { background: var(--mint); }
  #album .hint, #inventory .hint { margin: 8px 0 0; font-weight: 700; font-size: 14px; }
  #album-tabs, #inv-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin: 12px 0; }
  #album-tabs button, #inv-tabs button, #album .foot button, #inventory .foot button { font: inherit; font-weight: 800; padding: 6px 12px; border: 3px solid var(--ink); border-radius: 12px; background: #fff; cursor: pointer; }
  #album-tabs button.on, #inv-tabs button.on { background: var(--mint); }
  #album .foot, #inventory .foot { display: flex; justify-content: flex-end; gap: 8px; margin-top: 10px; }
  #album-close, #inv-close { background: var(--pop) !important; }
  #album-to-inv.glow { background: var(--mint) !important; animation: pulseBtn 1.2s ease-in-out infinite; }
  @keyframes pulseBtn { 50% { transform: scale(1.05); } }
  #album-grid { flex: 1; overflow: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(124px, 1fr)); gap: 12px; padding: 6px; }
  #album .slot { position: relative; cursor: pointer; text-align: center; }
  #album .slot img { width: 100%; aspect-ratio: 5 / 7; display: block; border-radius: 8px; }
  #album .slot .tcg { border-radius: 6.4% / 4.6%; transition: transform .12s; }
  #album .slot:not(.empty):hover .tcg, #album .slot.ready:hover .tcg { transform: scale(1.05) rotate(-1deg); }
  #album .slot.empty { cursor: default; }
  #album .slot.empty img { opacity: .35; filter: grayscale(.6); }
  #album .slot.ready { cursor: pointer; }
  #album .slot.ready .tcg.ghost { opacity: .55; outline: 3px dashed var(--ink); outline-offset: 3px; }
  #album .slot.ready .tcg.ghost img { opacity: 1; filter: none; }
  #album .slot span { display: block; font-size: 12px; font-weight: 800; margin-top: 3px; }
  #album .slot .place { position: absolute; left: 50%; top: 40%; transform: translateX(-50%); font: inherit; font-size: 12px; font-weight: 900; padding: 3px 8px; border: 3px solid var(--ink); border-radius: 10px; background: var(--mint); cursor: pointer; }
  #inventory .keep { font-weight: 700; font-size: 14px; display: flex; gap: 6px; align-items: center; margin-bottom: 8px; }
  #inv-grid { flex: 1; overflow: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; padding: 6px; align-content: start; }
  #inv-grid .item { display: grid; grid-template-columns: 72px 1fr; grid-template-rows: auto auto; gap: 4px 10px; background: #fff; border: 3px solid var(--ink); border-radius: 12px; padding: 8px; }
  #inv-grid .item.wants { background: #eafff4; }
  #inv-grid .item .tcg { grid-row: span 2; width: 72px; height: 100px; border-radius: 6px; cursor: zoom-in; }
  #inv-grid .item .tcg img { width: 100%; height: 100%; display: block; }
  #inv-grid .item .info { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
  #inv-grid .item .info b { font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #inv-grid .item .info small { font-size: 12px; font-weight: 700; opacity: .75; }
  #inv-grid .item .info em { font-style: normal; font-weight: 900; font-size: 18px; }
  #inv-grid .item button { font: inherit; font-size: 13px; font-weight: 900; padding: 4px 8px; border: 3px solid var(--ink); border-radius: 10px; background: var(--mint); cursor: pointer; align-self: end; }
  #inv-grid .item button:disabled { background: #eee; cursor: default; opacity: .7; }
  #inv-grid .tcg, #inv-grid .tcg *, #inv-grid .tcg::before, #inv-grid .tcg::after { animation: none !important; }
  #inv-grid .more { grid-column: 1 / -1; font-weight: 700; opacity: .7; }
  #album-zoom { position: fixed; inset: 0; z-index: 30; display: none; align-items: center; justify-content: center; background: rgba(43,33,64,.6); cursor: zoom-out; }
  #album-zoom.show { display: flex; }
  #album-zoom .zoomcard { height: min(84cqh, 700px); aspect-ratio: 5 / 7; border-radius: 6.4% / 4.6%; box-shadow: 0 10px 40px rgba(0,0,0,.5); cursor: zoom-out; }
  #album-zoom .zoomcard img { animation: pop2 .3s cubic-bezier(.2,1.5,.4,1) both; }
  @keyframes pop2 { from { transform: scale(.5); } to { transform: scale(1); } }

  .overlay { position: fixed; inset: 0; display: none; align-items: center; justify-content: center; background: rgba(43,33,64,.45); }
  .overlay.show { display: flex; }
  #start .panel { max-width: 560px; padding: 26px 32px; text-align: center; }
  #start h1 { margin: 0 0 4px; font-size: 54px; color: var(--pink); -webkit-text-stroke: 2px var(--ink); text-shadow: 0 5px 0 var(--ink); }
  #start p { font-weight: 700; line-height: 1.45; }
  #start .steps { display: flex; gap: 8px; justify-content: center; margin: 14px 0; flex-wrap: wrap; }
  #start .steps div { background: #fff; border: 3px solid var(--ink); border-radius: 12px; padding: 6px 10px; font-weight: 800; font-size: 14px; }
  .btn { font: inherit; font-weight: 900; font-size: 22px; padding: 10px 26px; border: 4px solid var(--ink); border-radius: 16px; background: var(--pop); box-shadow: 0 5px 0 var(--ink); cursor: pointer; color: var(--ink); }
  .btn:active { transform: translateY(3px); box-shadow: 0 2px 0 var(--ink); }
  #pause .panel { padding: 20px 30px; font-size: 24px; font-weight: 900; cursor: pointer; }

  #menu .panel { width: min(760px, 94cqw); max-height: 86cqh; display: flex; flex-direction: column; padding: 18px 20px; }
  #menu header { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  #menu h2 { margin: 0; font-size: 30px; }
  #menu-money { font-size: 24px; font-weight: 900; background: var(--pop); border: 3px solid var(--ink); border-radius: 12px; padding: 4px 12px; }
  #tabs { display: flex; gap: 6px; flex-wrap: wrap; margin: 12px 0; }
  #tabs button { font: inherit; font-weight: 800; padding: 6px 12px; border: 3px solid var(--ink); border-radius: 12px; background: #fff; cursor: pointer; }
  #tabs button.on { background: var(--mint); }
  #upgrades { overflow: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; padding: 4px; }
  .up { background: #fff; border: 3px solid var(--ink); border-radius: 14px; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; }
  .up.can { background: #f2fff0; }
  .up.maxed { opacity: .65; }
  .up.note { grid-column: 1 / -1; background: #ffe0f0; }
  .up-head { display: flex; justify-content: space-between; align-items: baseline; }
  .up-head b { font-size: 18px; }
  .up-head small { font-weight: 700; opacity: .7; }
  .up-desc { font-size: 14px; font-weight: 700; }
  .up-desc span { color: #2f9e7a; }
  .up button { font: inherit; font-weight: 900; font-size: 16px; padding: 6px; border: 3px solid var(--ink); border-radius: 10px; background: var(--pop); cursor: pointer; }
  .up button:disabled { background: #ddd; cursor: default; }
  #tabs button { position: relative; }
  #tabs button.dot i { position: absolute; top: -6px; right: -6px; width: 12px; height: 12px; border-radius: 50%; background: #ff4f7b; border: 2px solid var(--ink); }
  #buy-amount { display: flex; gap: 4px; }
  #buy-amount button { font: inherit; font-weight: 800; padding: 3px 9px; border: 3px solid var(--ink); border-radius: 10px; background: #fff; cursor: pointer; }
  #buy-amount button.on { background: var(--mint); }
  .up { position: relative; }
  .up.key { background: linear-gradient(135deg, #fff6d6, #ffe0f5); border-width: 4px; }
  .up.key.can { background: linear-gradient(135deg, #fff2a8, #ffc8ec); box-shadow: 0 0 0 3px #ffd84a; }
  .up .badge { position: absolute; top: -11px; left: 10px; font-size: 11px; font-weight: 900; letter-spacing: .06em; background: #ff4f7b; color: #fff; border: 2px solid var(--ink); border-radius: 8px; padding: 1px 6px; }
  .up.locked { background: #eee; border-style: dashed; opacity: .75; }
  .up.locked .up-desc { font-weight: 700; opacity: .8; }
  .up-mile { position: relative; font-size: 12px; font-weight: 800; color: #7a4fd0; background: #efe6ff; border-radius: 6px; padding: 2px 6px; overflow: hidden; }
  .up-cap { font-size: 12px; font-weight: 800; color: #8a5a00; background: #fff1cf; border-radius: 6px; padding: 2px 6px; margin-top: 4px; }
  .up-mile i { position: absolute; left: 0; bottom: 0; height: 3px; background: #7a4fd0; }
  #menu footer { display: flex; justify-content: space-between; margin-top: 12px; }
  #menu footer button { font: inherit; font-weight: 800; padding: 6px 12px; border: 3px solid var(--ink); border-radius: 12px; background: #fff; cursor: pointer; }
  #menu-close { background: var(--pop) !important; }
  .tcgm-body.drag canvas#game { cursor: grab; }
  #build { display: none; position: absolute; top: 112px; left: 50%; transform: translateX(-50%); margin-top: 44px; padding: 6px 14px; font-size: 14px; font-weight: 800; background: #d9fff4; white-space: nowrap; }
  .tcgm-body.building #crosshair { border-radius: 3px; border-color: var(--mint); }
  .up button.place { background: var(--mint); }
  .up.crew .opts { display: flex; flex-wrap: wrap; gap: 6px; }
  .up.crew .opts button { font-size: 14px; padding: 4px 8px; background: #fff; }
  .up.crew .opts button.on { background: var(--mint); }
  .up.floor .up-mile { height: 10px; padding: 0; }
  .up.floor .up-mile i { height: 100%; background: repeating-linear-gradient(45deg, var(--pink), var(--pink) 8px, #ff86a9 8px, #ff86a9 16px); }
  .up.floor.here { box-shadow: 0 0 0 3px var(--mint); }
  .up.floor.locked button { opacity: .6; }
  .up.grass { grid-column: 1 / -1; background: linear-gradient(135deg, #d9ffd0, #fff6c2); }
  #travel { background: #1b1426; color: #fff; font-size: 28px; font-weight: 900; }
  #win .panel { text-align: center; max-width: 560px; background: linear-gradient(160deg, #e6ffd9, #fff4c4); }
  #win h1 { font-size: 40px; margin: 6px 0; }
`+te,n.appendChild(l);let o=u.createElement("div");o.className="tcgm-bar",o.innerHTML='<b>TCG Madness</b><span class="tcgm-hint">F12: schlie\xDFen</span><button class="tcgm-max" title="Maximieren">\u25A2</button><button class="tcgm-x" title="Schlie\xDFen (F12)">\u2715</button>',n.appendChild(o);let a=u.createElement("div");a.className="tcgm-body",a.innerHTML=`<canvas id="game"></canvas>
<div id="floats"></div>
<div id="hud">
  <div id="money" class="panel">0,00 $</div>
  <div id="top" class="panel">
    <div id="counter">500.000 Packs \xFCbrig</div>
    <div id="progress"><div id="progress-fill"></div></div>
    <div id="progress-text"></div>
  </div>
  <div id="toast"></div>
  <div id="banner"></div>
  <div id="crosshair"></div>
  <div id="prompt"></div>
  <div id="hands" class="panel">H\xE4nde frei</div>
  <div id="hotbar"></div>
  <div id="build" class="panel"></div>
  <div id="help" class="panel hidden">WASD laufen \xB7 Shift rennen \xB7 Maus umsehen<br>Klick / E benutzen (gedr\xFCckt halten geht auch)<br>Rechtsklick / R: Packs in der Hand aufrei\xDFen<br>Mausrad / 1\u20133: Werkzeug w\xE4hlen (Hand, Staubsauger, mechanische Hand)<br>U: Upgrades \xB7 B: Bau-Modus (Entf: abbauen) \xB7 F: F\xF6rderband legen \xB7 I: Inventar \xB7 K: Sammelalbum \xB7 G: Grafik<br>Tab: Hilfe aus \xB7 Einfg / S-Abf: Dev-Cheats \xB7 Entf (2\xD7): Spielstand zur\xFCcksetzen</div>
  <div id="help-hint" class="panel">Tab: Hilfe</div>
  <div id="reveal"></div>
</div>

<div id="start" class="overlay show">
  <div class="panel">
    <h1>TCG Madness</h1>
    <p>Dein erster Tag im Kartenladen. F\xFCnf Etagen, jede gr\xF6\xDFer als die darunter, voll mit Booster-Packs: <b>500.000</b> im Erdgeschoss, <b>5 Millionen</b> im 1. Stock, bis zu <b>5 Milliarden</b> auf dem Dachboden. Deine Aufgabe: alles aufmachen.</p>
    <div class="steps"><div>1 \xB7 Regal</div><div>2 \xB7 In der Hand \xF6ffnen</div><div>3 \xB7 Grading</div><div>4 \xB7 Schacht = Geld</div></div>
    <p>Hol Packs aus dem Regal, rei\xDF sie mit Rechtsklick in der Hand auf und wirf die Karten in den Schacht. Mit dem Geld kaufst du Upgrades: im Erdgeschoss vor allem Handarbeit (Staubsauger, mechanische Hand, Grading-Tisch) und nur ein paar Helfer. Jede Etage erlaubt mehr Helfer und Tische und bringt neue Handarbeit-Upgrades. Bei 98 % geht die Treppe zur n\xE4chsten Etage auf. Sind alle Etagen leer, hast du gewonnen.</p>
    <button id="start-btn" class="btn">Schicht beginnen</button>
  </div>
</div>
<div id="travel" class="overlay"><div id="travel-text">Treppenhaus \u2026</div></div>
<div id="win" class="overlay">
  <div class="panel">
    <h1>\u{1F331} Gras angefasst!</h1>
    <p>Du hast den kompletten Laden leer gemacht: alle f\xFCnf Etagen, jedes einzelne Booster-Pack. Der Chef schaut sich die leeren Regale an, sch\xFCttelt den Kopf und schickt dich nach Hause. <b>Du bist entlassen.</b></p>
    <p id="win-stats"></p>
    <p><b>Achievement: Gras anfassen</b> \u2013 Spiel gewonnen.</p>
    <button id="win-close" class="btn">Noch ein bisschen bleiben</button>
  </div>
</div>
<div id="pause" class="overlay"><div class="panel">Pause \u2013 klicken zum Weiterspielen</div></div>
<div id="menu" class="overlay">
  <div class="panel">
    <header><h2>Upgrades</h2><div id="buy-amount"></div><div id="menu-money"></div></header>
    <div id="tabs"></div>
    <div id="upgrades"></div>
    <footer><button id="menu-reset">Spielstand zur\xFCcksetzen</button><button id="menu-close">Weiter (U)</button></footer>
  </div>
</div>
<div id="cheat" class="overlay">
  <div class="panel">
    <h2>DEV-CHEATS</h2>
    <div id="cheat-info"></div>
    <div id="cheat-list"></div>
    <button id="cheat-close">Schlie\xDFen (Einfg)</button>
    <small>Nur zum Testen. \xD6ffnen/Schlie\xDFen mit Einfg, S-Abf oder F8.</small>
  </div>
</div>
<div id="album" class="overlay">
  <div class="panel">
    <header><h2>Sammelalbum \u2013 Erwachen</h2><div class="hgroup"><div id="album-bonus" class="pill mint"></div><div id="album-count" class="pill"></div></div></header>
    <p class="hint">Karten kommen nicht von selbst ins Album: Leg sie einzeln aus deinem Inventar ein. Jede eingelegte Karte erh\xF6ht dauerhaft den Erl\xF6s am Schacht, wird daf\xFCr aber nicht verkauft.</p>
    <div id="album-tabs"></div>
    <div id="album-grid"></div>
    <div class="foot"><button id="album-to-inv"></button><button id="album-close">Weiter (K)</button></div>
  </div>
</div>
<div id="inventory" class="overlay">
  <div class="panel">
    <header><h2>Inventar</h2><div id="inv-count" class="pill"></div></header>
    <p id="inv-sell" class="hint"></p>
    <div id="inv-tabs"></div>
    <label class="keep"><input type="checkbox" id="inv-keep"> Karten, die im Album noch fehlen, beim Einwerfen und Graden zur\xFCckhalten (je 1 St\xFCck)</label>
    <div id="inv-grid"></div>
    <p id="inv-bulk" class="hint"></p>
    <div class="foot"><button id="inv-to-album">Sammelalbum (K)</button><button id="inv-close">Weiter (I)</button></div>
  </div>
</div>
<div id="album-zoom"></div>`,n.appendChild(a);let m=u.createElement("div");m.className="tcgm-grip",n.appendChild(m),u.body.appendChild(t),g(t,I());let s={host:t,root:n,body:a,active:!0,dead:!1,listeners:[],keyHandlers:[],timers:new Set,intervals:new Set,frames:new Set,audio:[],win:null},k=e=>e.stopPropagation();for(let e of x)t.addEventListener(e,k);let T=e=>{s.active=e,t.classList.toggle("tcgm-inactive",!e)};t.addEventListener("pointerdown",()=>T(!0),!0);let N=e=>{e.composedPath().includes(t)||T(!1)};r.addEventListener("pointerdown",N,!0),s.listeners.push([r,"pointerdown",N,!0]);let z=e=>{if(!(s.dead||e.key==="F12")&&!(!s.active&&n.pointerLockElement==null)){for(let[c,i]of s.keyHandlers.slice())if(c===e.type)try{i(e)}catch(d){console.error(d)}e.stopImmediatePropagation()}};for(let e of y)r.addEventListener(e,z,!0),s.listeners.push([r,e,z,!0]);let F=(e,c,i,d)=>{if(e===r||e===u){if(y.has(c)){s.keyHandlers.push([c,i]);return}x.has(c)&&(e=t)}e.addEventListener(c,i,d),s.listeners.push([e,c,i,d])},H=(e,c,i,d)=>{if(e===r||e===u){if(y.has(c)){s.keyHandlers=s.keyHandlers.filter(S=>S[1]!==i);return}x.has(c)&&(e=t)}e.removeEventListener(c,i,d)},q=(e,c,...i)=>{let d=r.setTimeout(()=>{s.timers.delete(d),s.dead||e(...i)},c);return s.timers.add(d),d},R=e=>{s.timers.delete(e),r.clearTimeout(e)},W=(e,c,...i)=>{let d=r.setInterval(()=>{s.dead||e(...i)},c);return s.intervals.add(d),d},O=e=>{s.intervals.delete(e),r.clearInterval(e)},P=e=>{let c=r.requestAnimationFrame(i=>{s.frames.delete(c),s.dead||e(i)});return s.frames.add(c),c},G=e=>{s.frames.delete(e),r.cancelAnimationFrame(e)},j=r.AudioContext||r.webkitAudioContext,B=j&&function(...c){let i=new j(...c);return s.audio.push(i),i},D=L(u,{getElementById:e=>n.getElementById(e),querySelector:e=>n.querySelector(e),querySelectorAll:e=>n.querySelectorAll(e),get body(){return a},get head(){return n},get pointerLockElement(){return n.pointerLockElement},get activeElement(){return n.activeElement||u.activeElement},addEventListener:(e,c,i)=>F(u,e,c,i),removeEventListener:(e,c,i)=>H(u,e,c,i)}),J={reload:()=>{r.setTimeout(oe,0)},get href(){return r.location.href}};s.win=L(r,{get name(){return _},set name(e){_=String(e)},get innerWidth(){return a.clientWidth||1},get innerHeight(){return a.clientHeight||1},addEventListener:(e,c,i)=>F(r,e,c,i),removeEventListener:(e,c,i)=>H(r,e,c,i),get document(){return D},get localStorage(){return h},get location(){return J},setTimeout:q,clearTimeout:R,setInterval:W,clearInterval:O,requestAnimationFrame:P,cancelAnimationFrame:G,AudioContext:B,webkitAudioContext:void 0});let ie=()=>{for(let[e,c,i]of s.listeners)if(e===r&&c==="resize")try{i(new Event("resize"))}catch(d){console.error(d)}},X=new ResizeObserver(ie);X.observe(a),s.ro=X;let Y=()=>{t.classList.contains("tcgm-maxed")||g(t,b(t))};r.addEventListener("resize",Y),s.listeners.push([r,"resize",Y,void 0]);let K=(e,c)=>{if(e.button!==0)return;e.preventDefault();let i=b(t),d=e.clientX,S=e.clientY;t.classList.remove("tcgm-maxed");let V=Q=>{let Z=Q.clientX-d,ee=Q.clientY-S;g(t,c==="move"?{...i,x:i.x+Z,y:i.y+ee}:{...i,w:i.w+Z,h:i.h+ee})},$=()=>{r.removeEventListener("pointermove",V,!0),r.removeEventListener("pointerup",$,!0),M(t)};r.addEventListener("pointermove",V,!0),r.addEventListener("pointerup",$,!0)};o.addEventListener("pointerdown",e=>{e.target.closest("button")||K(e,"move")}),m.addEventListener("pointerdown",e=>K(e,"size")),o.querySelector(".tcgm-x").onclick=()=>E(),o.querySelector(".tcgm-max").onclick=()=>{t.classList.toggle("tcgm-maxed"),g(t,I()),M(t)},o.addEventListener("dblclick",e=>{e.target.closest("button")||o.querySelector(".tcgm-max").onclick()}),r.__TCGM_RUN__={window:s.win,document:D,localStorage:h,location:J,requestAnimationFrame:P,cancelAnimationFrame:G,setTimeout:q,clearTimeout:R,setInterval:W,clearInterval:O,AudioContext:B};let U=u.createElement("script");U.textContent=`(()=>{var Qi=globalThis.__TCGM_RUN__,We=Qi.window,ve=Qi.document,mt=Qi.localStorage,Et=Qi.location,bt=Qi.requestAnimationFrame,Pt=Qi.cancelAnimationFrame,nt=Qi.setTimeout,St=Qi.clearTimeout,At=Qi.setInterval,Lt=Qi.clearInterval,kt=Qi.AudioContext;var jm=0,Fd=1,eg=2;var oo=1,tg=2,na=3,Ss=0,_n=1,Rn=2,Vn=0,ia=1,Od=2,Bd=3,zd=4,Zh=5;var $i=100,ng=101,ig=102,rg=103,sg=104,ao=200,og=201,ag=202,lg=203,Hd=204,Gd=205,Rl=206,cg=207,Cl=208,hg=209,fg=210,ug=211,dg=212,pg=213,mg=214,ph=0,mh=1,gh=2,Ho=3,xh=4,yh=5,vh=6,Mh=7,Kh=0,gg=1,xg=2,Sr=0,Pl=1,Ll=2,Il=3,lo=4,kl=5,Dl=6,Nl=7;var $d=300,co=301,ra=302,Yh=303,Qh=304,oi=1e3,vr=1001,_h=1002,An=1003,yg=1004;var Ul=1005;var pi=1006,Jh=1007;var jr=1008;var ai=1009,Vd=1010,Wd=1011,sa=1012,jh=1013,sr=1014,Vi=1015,Wn=1016,ef=1017,tf=1018,es=1020,Xd=35902,qd=35899,Zd=1021,Kd=1022,Ii=1023,Yr=1026,or=1027,nf=1028,rf=1029,Es=1030,sf=1031;var of=1033,Fl=33776,Ol=33777,Bl=33778,zl=33779,af=35840,lf=35841,cf=35842,hf=35843,ff=36196,uf=37492,df=37496,pf=37488,mf=37489,Hl=37490,gf=37491,xf=37808,yf=37809,vf=37810,Mf=37811,_f=37812,bf=37813,Sf=37814,Ef=37815,wf=37816,Tf=37817,Af=37818,Rf=37819,Cf=37820,Pf=37821,Lf=36492,If=36494,kf=36495,Df=36283,Nf=36284,Gl=36285,Uf=36286;var Ya=2300,bh=2301,uh=2302,Ed=2303,wd=2400,Td=2401,Ad=2402;var vg=3200;var oa=0,Mg=1,ar="",Tn="srgb",Qa="srgb-linear",Ja="linear",Wt="srgb";var dh=7680;var _g=519,bg=512,Sg=513,Eg=514,Yd=515,wg=516,Tg=517,Qd=518,Jd=519,jd=35044;var ep="300 es",zi=2e3,Go=2001;function dv(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function pv(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function ja(n){return ve.createElementNS("http://www.w3.org/1999/xhtml",n)}function Ag(){let n=ja("canvas");return n.style.display="block",n}var xm={},$o=null;function el(...n){let e="THREE."+n.shift();$o?$o("log",e,...n):console.log(e,...n)}function Rg(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function dt(...n){n=Rg(n);let e="THREE."+n.shift();if($o)$o("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function ut(...n){n=Rg(n);let e="THREE."+n.shift();if($o)$o("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function to(...n){let e=n.join(" ");e in xm||(xm[e]=!0,dt(...n))}function Cg(n,e,t){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:nt(s,t);break;default:i()}}nt(s,t)})}var Pg={[ph]:ph,[gh]:vh,[xh]:xh,[Ho]:yh,[mh]:mh,[vh]:gh,[Mh]:Mh,[yh]:Ho},Mr=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let r=i[e];if(r!==void 0){let s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let r=i.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,e);e.target=null}}},ii=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Ju=Math.PI/180,Sh=180/Math.PI;function ws(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ii[n&255]+ii[n>>8&255]+ii[n>>16&255]+ii[n>>24&255]+"-"+ii[e&255]+ii[e>>8&255]+"-"+ii[e>>16&15|64]+ii[e>>24&255]+"-"+ii[t&63|128]+ii[t>>8&255]+"-"+ii[t>>16&255]+ii[t>>24&255]+ii[i&255]+ii[i>>8&255]+ii[i>>16&255]+ii[i>>24&255]).toLowerCase()}function Nt(n,e,t){return Math.max(e,Math.min(t,n))}function mv(n,e){return(n%e+e)%e}function ju(n,e,t){return(1-t)*n+t*e}function Lg(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Ff(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Ig(n,e){if(e.constructor===Float32Array)return n;let t=Ff(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function kg(n,e){if(e.constructor===Float32Array)return n;let t=Ff(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var op=class op{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Nt(this.x,e.x,t.x),this.y=Nt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Nt(this.x,e,t),this.y=Nt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Nt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Nt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),r=Math.sin(t),s=this.x-e.x,o=this.y-e.y;return this.x=s*i-o*r+e.x,this.y=s*r+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};op.prototype.isVector2=!0;var Ee=op,mi=class{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,s,o,a){let l=i[r+0],c=i[r+1],h=i[r+2],f=i[r+3],u=s[o+0],d=s[o+1],g=s[o+2],x=s[o+3];if(f!==x||l!==u||c!==d||h!==g){let p=l*u+c*d+h*g+f*x;p<0&&(u=-u,d=-d,g=-g,x=-x,p=-p);let m=1-a;if(p<.9995){let v=Math.acos(p),_=Math.sin(v);m=Math.sin(m*v)/_,a=Math.sin(a*v)/_,l=l*m+u*a,c=c*m+d*a,h=h*m+g*a,f=f*m+x*a}else{l=l*m+u*a,c=c*m+d*a,h=h*m+g*a,f=f*m+x*a;let v=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=v,c*=v,h*=v,f*=v}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=f}static multiplyQuaternionsFlat(e,t,i,r,s,o){let a=i[r],l=i[r+1],c=i[r+2],h=i[r+3],f=s[o],u=s[o+1],d=s[o+2],g=s[o+3];return e[t]=a*g+h*f+l*d-c*u,e[t+1]=l*g+h*u+c*f-a*d,e[t+2]=c*g+h*d+a*u-l*f,e[t+3]=h*g-a*f-l*u-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,r=e._y,s=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(r/2),f=a(s/2),u=l(i/2),d=l(r/2),g=l(s/2);switch(o){case"XYZ":this._x=u*h*f+c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f-u*d*g;break;case"YXZ":this._x=u*h*f+c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f+u*d*g;break;case"ZXY":this._x=u*h*f-c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f-u*d*g;break;case"ZYX":this._x=u*h*f-c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f+u*d*g;break;case"YZX":this._x=u*h*f+c*d*g,this._y=c*d*f+u*h*g,this._z=c*h*g-u*d*f,this._w=c*h*f-u*d*g;break;case"XZY":this._x=u*h*f-c*d*g,this._y=c*d*f-u*h*g,this._z=c*h*g+u*d*f,this._w=c*h*f+u*d*g;break;default:dt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],r=t[4],s=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],f=t[10],u=i+a+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-l)*d,this._y=(s-c)*d,this._z=(o-r)*d}else if(i>a&&i>f){let d=2*Math.sqrt(1+i-a-f);this._w=(h-l)/d,this._x=.25*d,this._y=(r+o)/d,this._z=(s+c)/d}else if(a>f){let d=2*Math.sqrt(1+a-i-f);this._w=(s-c)/d,this._x=(r+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+f-i-a);this._w=(o-r)/d,this._x=(s+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Nt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,r=e._y,s=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+o*a+r*c-s*l,this._y=r*h+o*l+s*a-i*c,this._z=s*h+o*c+i*l-r*a,this._w=o*h-i*a-r*l-s*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,r=e._y,s=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,r=-r,s=-s,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},ap=class ap{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ym.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ym.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*r,this.y=s[1]*t+s[4]*i+s[7]*r,this.z=s[2]*t+s[5]*i+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,s=e.elements,o=1/(s[3]*t+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*r+s[12])*o,this.y=(s[1]*t+s[5]*i+s[9]*r+s[13])*o,this.z=(s[2]*t+s[6]*i+s[10]*r+s[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,r=this.z,s=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*r-a*i),h=2*(a*t-s*r),f=2*(s*i-o*t);return this.x=t+l*c+o*f-a*h,this.y=i+l*h+a*c-s*f,this.z=r+l*f+s*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*r,this.y=s[1]*t+s[5]*i+s[9]*r,this.z=s[2]*t+s[6]*i+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Nt(this.x,e.x,t.x),this.y=Nt(this.y,e.y,t.y),this.z=Nt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Nt(this.x,e,t),this.y=Nt(this.y,e,t),this.z=Nt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Nt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,r=e.y,s=e.z,o=t.x,a=t.y,l=t.z;return this.x=r*l-s*a,this.y=s*o-i*l,this.z=i*a-r*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return ed.copy(this).projectOnVector(e),this.sub(ed)}reflect(e){return this.sub(ed.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Nt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};ap.prototype.isVector3=!0;var k=ap,ed=new k,ym=new mi,lp=class lp{constructor(e,t,i,r,s,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,o,a,l,c)}set(e,t,i,r,s,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=r,h[2]=a,h[3]=t,h[4]=s,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,s=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],f=i[7],u=i[2],d=i[5],g=i[8],x=r[0],p=r[3],m=r[6],v=r[1],_=r[4],M=r[7],T=r[2],w=r[5],y=r[8];return s[0]=o*x+a*v+l*T,s[3]=o*p+a*_+l*w,s[6]=o*m+a*M+l*y,s[1]=c*x+h*v+f*T,s[4]=c*p+h*_+f*w,s[7]=c*m+h*M+f*y,s[2]=u*x+d*v+g*T,s[5]=u*p+d*_+g*w,s[8]=u*m+d*M+g*y,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-i*s*h+i*a*l+r*s*c-r*o*l}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],f=h*o-a*c,u=a*l-h*s,d=c*s-o*l,g=t*f+i*u+r*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=f*x,e[1]=(r*c-h*i)*x,e[2]=(a*i-r*o)*x,e[3]=u*x,e[4]=(h*t-r*l)*x,e[5]=(r*s-a*t)*x,e[6]=d*x,e[7]=(i*l-c*t)*x,e[8]=(o*t-i*s)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,s,o,a){let l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-r*c,r*l,-r*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return to("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(td.makeScale(e,t)),this}rotate(e){return to("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(td.makeRotation(-e)),this}translate(e,t){return to("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(td.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};lp.prototype.isMatrix3=!0;var yt=lp,td=new yt,vm=new yt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Mm=new yt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function gv(){let n={enabled:!0,workingColorSpace:Qa,spaces:{},convert:function(r,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===Wt&&(r.r=Kr(r.r),r.g=Kr(r.g),r.b=Kr(r.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Wt&&(r.r=zo(r.r),r.g=zo(r.g),r.b=zo(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===ar?Ja:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,o){return r.copy(this.spaces[o].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Qa]:{primaries:e,whitePoint:i,transfer:Ja,toXYZ:vm,fromXYZ:Mm,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Tn},outputColorSpaceConfig:{drawingBufferColorSpace:Tn}},[Tn]:{primaries:e,whitePoint:i,transfer:Wt,toXYZ:vm,fromXYZ:Mm,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Tn}}}),n}var Dt=gv();function Kr(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function zo(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var bo,Eh=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{bo===void 0&&(bo=ja("canvas")),bo.width=e.width,bo.height=e.height;let r=bo.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),i=bo}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ja("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let r=i.getImageData(0,0,e.width,e.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=Kr(s[o]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Kr(t[i]/255)*255):t[i]=Kr(t[i]);return{data:t,width:e.width,height:e.height}}else return dt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},xv=0,Vo=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xv++}),this.uuid=ws(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(nd(r[o].image)):s.push(nd(r[o]))}else s=nd(r);i.url=s}return t||(e.images[this.uuid]=i),i}};function nd(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Eh.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(dt("Texture: Unable to serialize Texture."),{})}var yv=0,id=new k,gi=class n extends Mr{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=vr,r=vr,s=pi,o=jr,a=Ii,l=ai,c=n.DEFAULT_ANISOTROPY,h=ar){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:yv++}),this.uuid=ws(),this.name="",this.source=new Vo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ee(0,0),this.repeat=new Ee(1,1),this.center=new Ee(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new yt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(id).x}get height(){return this.source.getSize(id).y}get depth(){return this.source.getSize(id).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){dt(\`Texture.setValues(): parameter '\${t}' has value of undefined.\`);continue}let r=this[t];if(r===void 0){dt(\`Texture.setValues(): property '\${t}' does not exist.\`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==$d)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case oi:e.x=e.x-Math.floor(e.x);break;case vr:e.x=e.x<0?0:1;break;case _h:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case oi:e.y=e.y-Math.floor(e.y);break;case vr:e.y=e.y<0?0:1;break;case _h:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};gi.DEFAULT_IMAGE=null;gi.DEFAULT_MAPPING=$d;gi.DEFAULT_ANISOTROPY=1;var cp=class cp{constructor(e=0,t=0,i=0,r=1){this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,s=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*r+o[12]*s,this.y=o[1]*t+o[5]*i+o[9]*r+o[13]*s,this.z=o[2]*t+o[6]*i+o[10]*r+o[14]*s,this.w=o[3]*t+o[7]*i+o[11]*r+o[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,s,l=e.elements,c=l[0],h=l[4],f=l[8],u=l[1],d=l[5],g=l[9],x=l[2],p=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-x)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+x)<.1&&Math.abs(g+p)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let _=(c+1)/2,M=(d+1)/2,T=(m+1)/2,w=(h+u)/4,y=(f+x)/4,S=(g+p)/4;return _>M&&_>T?_<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(_),r=w/i,s=y/i):M>T?M<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(M),i=w/r,s=S/r):T<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(T),i=y/s,r=S/s),this.set(i,r,s,t),this}let v=Math.sqrt((p-g)*(p-g)+(f-x)*(f-x)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(p-g)/v,this.y=(f-x)/v,this.z=(u-h)/v,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Nt(this.x,e.x,t.x),this.y=Nt(this.y,e.y,t.y),this.z=Nt(this.z,e.z,t.z),this.w=Nt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Nt(this.x,e,t),this.y=Nt(this.y,e,t),this.z=Nt(this.z,e,t),this.w=Nt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Nt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};cp.prototype.isVector4=!0;var dn=cp,wh=class extends Mr{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:pi,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new dn(0,0,e,t),this.scissorTest=!1,this.viewport=new dn(0,0,e,t),this.textures=[];let r=i.count;for(let s=0;s<r;s++)this.textures[s]=new gi({width:e,height:t,depth:i.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:pi,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=i,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let r=Object.assign({},e.textures[t].image);this.textures[t].source=new Vo(r)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Dn=class extends wh{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},tl=class extends gi{constructor(e=null,t=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=An,this.minFilter=An,this.wrapR=vr,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Th=class extends gi{constructor(e=null,t=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=An,this.minFilter=An,this.wrapR=vr,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var qh=class qh{constructor(e,t,i,r,s,o,a,l,c,h,f,u,d,g,x,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,o,a,l,c,h,f,u,d,g,x,p)}set(e,t,i,r,s,o,a,l,c,h,f,u,d,g,x,p){let m=this.elements;return m[0]=e,m[4]=t,m[8]=i,m[12]=r,m[1]=s,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=h,m[10]=f,m[14]=u,m[3]=d,m[7]=g,m[11]=x,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new qh().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,r=1/So.setFromMatrixColumn(e,0).length(),s=1/So.setFromMatrixColumn(e,1).length(),o=1/So.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,r=e.y,s=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(r),c=Math.sin(r),h=Math.cos(s),f=Math.sin(s);if(e.order==="XYZ"){let u=o*h,d=o*f,g=a*h,x=a*f;t[0]=l*h,t[4]=-l*f,t[8]=c,t[1]=d+g*c,t[5]=u-x*c,t[9]=-a*l,t[2]=x-u*c,t[6]=g+d*c,t[10]=o*l}else if(e.order==="YXZ"){let u=l*h,d=l*f,g=c*h,x=c*f;t[0]=u+x*a,t[4]=g*a-d,t[8]=o*c,t[1]=o*f,t[5]=o*h,t[9]=-a,t[2]=d*a-g,t[6]=x+u*a,t[10]=o*l}else if(e.order==="ZXY"){let u=l*h,d=l*f,g=c*h,x=c*f;t[0]=u-x*a,t[4]=-o*f,t[8]=g+d*a,t[1]=d+g*a,t[5]=o*h,t[9]=x-u*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let u=o*h,d=o*f,g=a*h,x=a*f;t[0]=l*h,t[4]=g*c-d,t[8]=u*c+x,t[1]=l*f,t[5]=x*c+u,t[9]=d*c-g,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let u=o*l,d=o*c,g=a*l,x=a*c;t[0]=l*h,t[4]=x-u*f,t[8]=g*f+d,t[1]=f,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=d*f+g,t[10]=u-x*f}else if(e.order==="XZY"){let u=o*l,d=o*c,g=a*l,x=a*c;t[0]=l*h,t[4]=-f,t[8]=c*h,t[1]=u*f+x,t[5]=o*h,t[9]=d*f-g,t[2]=g*f-d,t[6]=a*h,t[10]=x*f+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(vv,e,Mv)}lookAt(e,t,i){let r=this.elements;return Ti.subVectors(e,t),Ti.lengthSq()===0&&(Ti.z=1),Ti.normalize(),us.crossVectors(i,Ti),us.lengthSq()===0&&(Math.abs(i.z)===1?Ti.x+=1e-4:Ti.z+=1e-4,Ti.normalize(),us.crossVectors(i,Ti)),us.normalize(),zc.crossVectors(Ti,us),r[0]=us.x,r[4]=zc.x,r[8]=Ti.x,r[1]=us.y,r[5]=zc.y,r[9]=Ti.y,r[2]=us.z,r[6]=zc.z,r[10]=Ti.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,s=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],f=i[5],u=i[9],d=i[13],g=i[2],x=i[6],p=i[10],m=i[14],v=i[3],_=i[7],M=i[11],T=i[15],w=r[0],y=r[4],S=r[8],P=r[12],A=r[1],L=r[5],O=r[9],V=r[13],N=r[2],X=r[6],j=r[10],q=r[14],Me=r[3],Z=r[7],ie=r[11],ae=r[15];return s[0]=o*w+a*A+l*N+c*Me,s[4]=o*y+a*L+l*X+c*Z,s[8]=o*S+a*O+l*j+c*ie,s[12]=o*P+a*V+l*q+c*ae,s[1]=h*w+f*A+u*N+d*Me,s[5]=h*y+f*L+u*X+d*Z,s[9]=h*S+f*O+u*j+d*ie,s[13]=h*P+f*V+u*q+d*ae,s[2]=g*w+x*A+p*N+m*Me,s[6]=g*y+x*L+p*X+m*Z,s[10]=g*S+x*O+p*j+m*ie,s[14]=g*P+x*V+p*q+m*ae,s[3]=v*w+_*A+M*N+T*Me,s[7]=v*y+_*L+M*X+T*Z,s[11]=v*S+_*O+M*j+T*ie,s[15]=v*P+_*V+M*q+T*ae,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],r=e[8],s=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],f=e[6],u=e[10],d=e[14],g=e[3],x=e[7],p=e[11],m=e[15],v=l*d-c*u,_=a*d-c*f,M=a*u-l*f,T=o*d-c*h,w=o*u-l*h,y=o*f-a*h;return t*(x*v-p*_+m*M)-i*(g*v-p*T+m*w)+r*(g*_-x*T+m*y)-s*(g*M-x*w+p*y)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],r=e[8],s=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-i*(s*h-a*l)+r*(s*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],f=e[9],u=e[10],d=e[11],g=e[12],x=e[13],p=e[14],m=e[15],v=t*a-i*o,_=t*l-r*o,M=t*c-s*o,T=i*l-r*a,w=i*c-s*a,y=r*c-s*l,S=h*x-f*g,P=h*p-u*g,A=h*m-d*g,L=f*p-u*x,O=f*m-d*x,V=u*m-d*p,N=v*V-_*O+M*L+T*A-w*P+y*S;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let X=1/N;return e[0]=(a*V-l*O+c*L)*X,e[1]=(r*O-i*V-s*L)*X,e[2]=(x*y-p*w+m*T)*X,e[3]=(u*w-f*y-d*T)*X,e[4]=(l*A-o*V-c*P)*X,e[5]=(t*V-r*A+s*P)*X,e[6]=(p*M-g*y-m*_)*X,e[7]=(h*y-u*M+d*_)*X,e[8]=(o*O-a*A+c*S)*X,e[9]=(i*A-t*O-s*S)*X,e[10]=(g*w-x*M+m*v)*X,e[11]=(f*M-h*w-d*v)*X,e[12]=(a*P-o*L-l*S)*X,e[13]=(t*L-i*P+r*S)*X,e[14]=(x*_-g*T-p*v)*X,e[15]=(h*T-f*_+u*v)*X,this}scale(e){let t=this.elements,i=e.x,r=e.y,s=e.z;return t[0]*=i,t[4]*=r,t[8]*=s,t[1]*=i,t[5]*=r,t[9]*=s,t[2]*=i,t[6]*=r,t[10]*=s,t[3]*=i,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),r=Math.sin(t),s=1-i,o=e.x,a=e.y,l=e.z,c=s*o,h=s*a;return this.set(c*o+i,c*a-r*l,c*l+r*a,0,c*a+r*l,h*a+i,h*l-r*o,0,c*l-r*a,h*l+r*o,s*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,s,o){return this.set(1,i,s,0,e,1,o,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){let r=this.elements,s=t._x,o=t._y,a=t._z,l=t._w,c=s+s,h=o+o,f=a+a,u=s*c,d=s*h,g=s*f,x=o*h,p=o*f,m=a*f,v=l*c,_=l*h,M=l*f,T=i.x,w=i.y,y=i.z;return r[0]=(1-(x+m))*T,r[1]=(d+M)*T,r[2]=(g-_)*T,r[3]=0,r[4]=(d-M)*w,r[5]=(1-(u+m))*w,r[6]=(p+v)*w,r[7]=0,r[8]=(g+_)*y,r[9]=(p-v)*y,r[10]=(1-(u+x))*y,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let s=this.determinantAffine();if(s===0)return i.set(1,1,1),t.identity(),this;let o=So.set(r[0],r[1],r[2]).length(),a=So.set(r[4],r[5],r[6]).length(),l=So.set(r[8],r[9],r[10]).length();s<0&&(o=-o),Ji.copy(this);let c=1/o,h=1/a,f=1/l;return Ji.elements[0]*=c,Ji.elements[1]*=c,Ji.elements[2]*=c,Ji.elements[4]*=h,Ji.elements[5]*=h,Ji.elements[6]*=h,Ji.elements[8]*=f,Ji.elements[9]*=f,Ji.elements[10]*=f,t.setFromRotationMatrix(Ji),i.x=o,i.y=a,i.z=l,this}makePerspective(e,t,i,r,s,o,a=zi,l=!1){let c=this.elements,h=2*s/(t-e),f=2*s/(i-r),u=(t+e)/(t-e),d=(i+r)/(i-r),g,x;if(l)g=s/(o-s),x=o*s/(o-s);else if(a===zi)g=-(o+s)/(o-s),x=-2*o*s/(o-s);else if(a===Go)g=-o/(o-s),x=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,r,s,o,a=zi,l=!1){let c=this.elements,h=2/(t-e),f=2/(i-r),u=-(t+e)/(t-e),d=-(i+r)/(i-r),g,x;if(l)g=1/(o-s),x=o/(o-s);else if(a===zi)g=-2/(o-s),x=-(o+s)/(o-s);else if(a===Go)g=-1/(o-s),x=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};qh.prototype.isMatrix4=!0;var wt=qh,So=new k,Ji=new wt,vv=new k(0,0,0),Mv=new k(1,1,1),us=new k,zc=new k,Ti=new k,_m=new wt,bm=new mi,Ci=class n{constructor(e=0,t=0,i=0,r=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let r=e.elements,s=r[0],o=r[4],a=r[8],l=r[1],c=r[5],h=r[9],f=r[2],u=r[6],d=r[10];switch(t){case"XYZ":this._y=Math.asin(Nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,s),this._z=0);break;case"ZXY":this._x=Math.asin(Nt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Nt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Nt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,s)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-Nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:dt("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return _m.makeRotationFromQuaternion(e),this.setFromRotationMatrix(_m,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return bm.setFromEuler(this),this.setFromQuaternion(bm,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ci.DEFAULT_ORDER="XYZ";var Wo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},_v=0,Sm=new k,Eo=new mi,$r=new wt,Hc=new k,Oa=new k,bv=new k,Sv=new mi,Em=new k(1,0,0),wm=new k(0,1,0),Tm=new k(0,0,1),Am={type:"added"},Ev={type:"removed"},wo={type:"childadded",child:null},rd={type:"childremoved",child:null},Un=class n extends Mr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_v++}),this.uuid=ws(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new k,t=new Ci,i=new mi,r=new k(1,1,1);function s(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new wt},normalMatrix:{value:new yt}}),this.matrix=new wt,this.matrixWorld=new wt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Wo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Eo.setFromAxisAngle(e,t),this.quaternion.multiply(Eo),this}rotateOnWorldAxis(e,t){return Eo.setFromAxisAngle(e,t),this.quaternion.premultiply(Eo),this}rotateX(e){return this.rotateOnAxis(Em,e)}rotateY(e){return this.rotateOnAxis(wm,e)}rotateZ(e){return this.rotateOnAxis(Tm,e)}translateOnAxis(e,t){return Sm.copy(e).applyQuaternion(this.quaternion),this.position.add(Sm.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Em,e)}translateY(e){return this.translateOnAxis(wm,e)}translateZ(e){return this.translateOnAxis(Tm,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4($r.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Hc.copy(e):Hc.set(e,t,i);let r=this.parent;this.updateWorldMatrix(!0,!1),Oa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?$r.lookAt(Oa,Hc,this.up):$r.lookAt(Hc,Oa,this.up),this.quaternion.setFromRotationMatrix($r),r&&($r.extractRotation(r.matrixWorld),Eo.setFromRotationMatrix($r),this.quaternion.premultiply(Eo.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ut("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Am),wo.child=e,this.dispatchEvent(wo),wo.child=null):ut("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ev),rd.child=e,this.dispatchEvent(rd),rd.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),$r.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),$r.multiply(e.parent.matrixWorld)),e.applyMatrix4($r),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Am),wo.child=e,this.dispatchEvent(wo),wo.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Oa,e,bv),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Oa,Sv,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,r=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*i-s[8]*r,s[13]+=i-s[1]*t-s[5]*i-s[9]*r,s[14]+=r-s[2]*t-s[6]*i-s[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let s=this.children;for(let o=0,a=s.length;o<a;o++)s[o].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(a=>({...a})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];s(e.shapes,f)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(e.materials,this.material[l]));r.material=a}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];r.animations.push(s(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),f=o(e.shapes),u=o(e.skeletons),d=o(e.animations),g=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),f.length>0&&(i.shapes=f),u.length>0&&(i.skeletons=u),d.length>0&&(i.animations=d),g.length>0&&(i.nodes=g)}return i.object=r,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let r=e.children[i];this.add(r.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Un.DEFAULT_UP=new k(0,1,0);Un.DEFAULT_MATRIX_AUTO_UPDATE=!0;Un.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ye=class extends Un{constructor(){super(),this.isGroup=!0,this.type="Group"}},wv={type:"move"},Xo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ye,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ye,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ye,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let r=null,s=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let x of e.hand.values()){let p=t.getJointPose(x,i),m=this._getHandJoint(c,x);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,g=.005;c.inputState.pinching&&u>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(r=t.getPose(e.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(wv)))}return a!==null&&(a.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Ye;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Dg={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ds={h:0,s:0,l:0},Gc={h:0,s:0,l:0};function sd(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var it=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Tn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Dt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,r=Dt.workingColorSpace){return this.r=e,this.g=t,this.b=i,Dt.colorSpaceToWorking(this,r),this}setHSL(e,t,i,r=Dt.workingColorSpace){if(e=mv(e,1),t=Nt(t,0,1),i=Nt(i,0,1),t===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+t):i+t-i*t,o=2*i-s;this.r=sd(o,s,e+1/3),this.g=sd(o,s,e),this.b=sd(o,s,e-1/3)}return Dt.colorSpaceToWorking(this,r),this}setStyle(e,t=Tn){function i(s){s!==void 0&&parseFloat(s)<1&&dt("Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\\w+)\\(([^\\)]*)\\)/.exec(e)){let s,o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)\\s*(?:,\\s*(\\d+(?:\\.\\d+)?|\\.\\d+)\\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\\s*(\\d+(?:\\.\\d+)?|\\.\\d+)\\%\\s*,\\s*(\\d+(?:\\.\\d+)?|\\.\\d+)\\%\\s*,\\s*(\\d+(?:\\.\\d+)?|\\.\\d+)\\%\\s*(?:,\\s*(\\d+(?:\\.\\d+)?|\\.\\d+)\\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,t);break;case"hsl":case"hsla":if(s=/^\\s*([+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+))\\s*,\\s*(\\d+(?:\\.\\d+)?|\\.\\d+)\\%\\s*,\\s*(\\d+(?:\\.\\d+)?|\\.\\d+)\\%\\s*(?:,\\s*(\\d+(?:\\.\\d+)?|\\.\\d+)\\s*)?$/.exec(a))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:dt("Color: Unknown color model "+e)}}else if(r=/^\\#([A-Fa-f\\d]+)$/.exec(e)){let s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(s,16),t);dt("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Tn){let i=Dg[e.toLowerCase()];return i!==void 0?this.setHex(i,t):dt("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Kr(e.r),this.g=Kr(e.g),this.b=Kr(e.b),this}copyLinearToSRGB(e){return this.r=zo(e.r),this.g=zo(e.g),this.b=zo(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Tn){return Dt.workingToColorSpace(ri.copy(this),e),Math.round(Nt(ri.r*255,0,255))*65536+Math.round(Nt(ri.g*255,0,255))*256+Math.round(Nt(ri.b*255,0,255))}getHexString(e=Tn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Dt.workingColorSpace){Dt.workingToColorSpace(ri.copy(this),t);let i=ri.r,r=ri.g,s=ri.b,o=Math.max(i,r,s),a=Math.min(i,r,s),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let f=o-a;switch(c=h<=.5?f/(o+a):f/(2-o-a),o){case i:l=(r-s)/f+(r<s?6:0);break;case r:l=(s-i)/f+2;break;case s:l=(i-r)/f+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Dt.workingColorSpace){return Dt.workingToColorSpace(ri.copy(this),t),e.r=ri.r,e.g=ri.g,e.b=ri.b,e}getStyle(e=Tn){Dt.workingToColorSpace(ri.copy(this),e);let t=ri.r,i=ri.g,r=ri.b;return e!==Tn?\`color(\${e} \${t.toFixed(3)} \${i.toFixed(3)} \${r.toFixed(3)})\`:\`rgb(\${Math.round(t*255)},\${Math.round(i*255)},\${Math.round(r*255)})\`}offsetHSL(e,t,i){return this.getHSL(ds),this.setHSL(ds.h+e,ds.s+t,ds.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(ds),e.getHSL(Gc);let i=ju(ds.h,Gc.h,t),r=ju(ds.s,Gc.s,t),s=ju(ds.l,Gc.l,t);return this.setHSL(i,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*r,this.g=s[1]*t+s[4]*i+s[7]*r,this.b=s[2]*t+s[5]*i+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ri=new it;it.NAMES=Dg;var nl=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new it(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},no=class extends Un{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ci,this.environmentIntensity=1,this.environmentRotation=new Ci,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ji=new k,Vr=new k,od=new k,Wr=new k,To=new k,Ao=new k,Rm=new k,ad=new k,ld=new k,cd=new k,hd=new dn,fd=new dn,ud=new dn,Zr=class n{constructor(e=new k,t=new k,i=new k){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),ji.subVectors(e,t),r.cross(ji);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,i,r,s){ji.subVectors(r,t),Vr.subVectors(i,t),od.subVectors(e,t);let o=ji.dot(ji),a=ji.dot(Vr),l=ji.dot(od),c=Vr.dot(Vr),h=Vr.dot(od),f=o*c-a*a;if(f===0)return s.set(0,0,0),null;let u=1/f,d=(c*l-a*h)*u,g=(o*h-a*l)*u;return s.set(1-d-g,g,d)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,Wr)===null?!1:Wr.x>=0&&Wr.y>=0&&Wr.x+Wr.y<=1}static getInterpolation(e,t,i,r,s,o,a,l){return this.getBarycoord(e,t,i,r,Wr)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Wr.x),l.addScaledVector(o,Wr.y),l.addScaledVector(a,Wr.z),l)}static getInterpolatedAttribute(e,t,i,r,s,o){return hd.setScalar(0),fd.setScalar(0),ud.setScalar(0),hd.fromBufferAttribute(e,t),fd.fromBufferAttribute(e,i),ud.fromBufferAttribute(e,r),o.setScalar(0),o.addScaledVector(hd,s.x),o.addScaledVector(fd,s.y),o.addScaledVector(ud,s.z),o}static isFrontFacing(e,t,i,r){return ji.subVectors(i,t),Vr.subVectors(e,t),ji.cross(Vr).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ji.subVectors(this.c,this.b),Vr.subVectors(this.a,this.b),ji.cross(Vr).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,s){return n.getInterpolation(e,this.a,this.b,this.c,t,i,r,s)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,r=this.b,s=this.c,o,a;To.subVectors(r,i),Ao.subVectors(s,i),ad.subVectors(e,i);let l=To.dot(ad),c=Ao.dot(ad);if(l<=0&&c<=0)return t.copy(i);ld.subVectors(e,r);let h=To.dot(ld),f=Ao.dot(ld);if(h>=0&&f<=h)return t.copy(r);let u=l*f-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(i).addScaledVector(To,o);cd.subVectors(e,s);let d=To.dot(cd),g=Ao.dot(cd);if(g>=0&&d<=g)return t.copy(s);let x=d*c-l*g;if(x<=0&&c>=0&&g<=0)return a=c/(c-g),t.copy(i).addScaledVector(Ao,a);let p=h*g-d*f;if(p<=0&&f-h>=0&&d-g>=0)return Rm.subVectors(s,r),a=(f-h)/(f-h+(d-g)),t.copy(r).addScaledVector(Rm,a);let m=1/(p+x+u);return o=x*m,a=u*m,t.copy(i).addScaledVector(To,o).addScaledVector(Ao,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},_r=class{constructor(e=new k(1/0,1/0,1/0),t=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(er.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(er.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=er.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=s.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,er):er.fromBufferAttribute(s,o),er.applyMatrix4(e.matrixWorld),this.expandByPoint(er);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),$c.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),$c.copy(i.boundingBox)),$c.applyMatrix4(e.matrixWorld),this.union($c)}let r=e.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,er),er.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ba),Vc.subVectors(this.max,Ba),Ro.subVectors(e.a,Ba),Co.subVectors(e.b,Ba),Po.subVectors(e.c,Ba),ps.subVectors(Co,Ro),ms.subVectors(Po,Co),Ys.subVectors(Ro,Po);let t=[0,-ps.z,ps.y,0,-ms.z,ms.y,0,-Ys.z,Ys.y,ps.z,0,-ps.x,ms.z,0,-ms.x,Ys.z,0,-Ys.x,-ps.y,ps.x,0,-ms.y,ms.x,0,-Ys.y,Ys.x,0];return!dd(t,Ro,Co,Po,Vc)||(t=[1,0,0,0,1,0,0,0,1],!dd(t,Ro,Co,Po,Vc))?!1:(Wc.crossVectors(ps,ms),t=[Wc.x,Wc.y,Wc.z],dd(t,Ro,Co,Po,Vc))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,er).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(er).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Xr[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Xr[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Xr[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Xr[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Xr[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Xr[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Xr[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Xr[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Xr),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Xr=[new k,new k,new k,new k,new k,new k,new k,new k],er=new k,$c=new _r,Ro=new k,Co=new k,Po=new k,ps=new k,ms=new k,Ys=new k,Ba=new k,Vc=new k,Wc=new k,Qs=new k;function dd(n,e,t,i,r){for(let s=0,o=n.length-3;s<=o;s+=3){Qs.fromArray(n,s);let a=r.x*Math.abs(Qs.x)+r.y*Math.abs(Qs.y)+r.z*Math.abs(Qs.z),l=e.dot(Qs),c=t.dot(Qs),h=i.dot(Qs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var kn=new k,Xc=new Ee,Tv=0,Mi=class extends Mr{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Tv++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=jd,this.updateRanges=[],this.gpuType=Vi,this.version=0,this._normalizationScale=e!==void 0?Ff(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Xc.fromBufferAttribute(this,t),Xc.applyMatrix3(e),this.setXY(t,Xc.x,Xc.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)kn.fromBufferAttribute(this,t),kn.applyMatrix3(e),this.setXYZ(t,kn.x,kn.y,kn.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)kn.fromBufferAttribute(this,t),kn.applyMatrix4(e),this.setXYZ(t,kn.x,kn.y,kn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)kn.fromBufferAttribute(this,t),kn.applyNormalMatrix(e),this.setXYZ(t,kn.x,kn.y,kn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)kn.fromBufferAttribute(this,t),kn.transformDirection(e),this.setXYZ(t,kn.x,kn.y,kn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Ig(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):kg(e,this.array)}};var il=class extends Mi{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var rl=class extends Mi{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var $t=class extends Mi{constructor(e,t,i){super(new Float32Array(e),t,i)}},Av=new _r,za=new k,pd=new k,xs=class{constructor(e=new k,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Av.setFromPoints(e).getCenter(i);let r=0;for(let s=0,o=e.length;s<o;s++)r=Math.max(r,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;za.subVectors(e,this.center);let t=za.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector(za,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(pd.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(za.copy(e.center).add(pd)),this.expandByPoint(za.copy(e.center).sub(pd))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Rv=0,Bi=new wt,md=new Un,Lo=new k,Ai=new _r,Ha=new _r,$n=new k,Fn=class n extends Mr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Rv++}),this.uuid=ws(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(dv(e)?rl:il)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new yt().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Bi.makeRotationFromQuaternion(e),this.applyMatrix4(Bi),this}rotateX(e){return Bi.makeRotationX(e),this.applyMatrix4(Bi),this}rotateY(e){return Bi.makeRotationY(e),this.applyMatrix4(Bi),this}rotateZ(e){return Bi.makeRotationZ(e),this.applyMatrix4(Bi),this}translate(e,t,i){return Bi.makeTranslation(e,t,i),this.applyMatrix4(Bi),this}scale(e,t,i){return Bi.makeScale(e,t,i),this.applyMatrix4(Bi),this}lookAt(e){return md.lookAt(e),md.updateMatrix(),this.applyMatrix4(md.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Lo).negate(),this.translate(Lo.x,Lo.y,Lo.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let r=0,s=e.length;r<s;r++){let o=e[r];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new $t(i,3))}else{let i=Math.min(e.length,t.count);for(let r=0;r<i;r++){let s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&dt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _r);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ut("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){let s=t[i];Ai.setFromBufferAttribute(s),this.morphTargetsRelative?($n.addVectors(this.boundingBox.min,Ai.min),this.boundingBox.expandByPoint($n),$n.addVectors(this.boundingBox.max,Ai.max),this.boundingBox.expandByPoint($n)):(this.boundingBox.expandByPoint(Ai.min),this.boundingBox.expandByPoint(Ai.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ut('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new xs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ut("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(e){let i=this.boundingSphere.center;if(Ai.setFromBufferAttribute(e),t)for(let s=0,o=t.length;s<o;s++){let a=t[s];Ha.setFromBufferAttribute(a),this.morphTargetsRelative?($n.addVectors(Ai.min,Ha.min),Ai.expandByPoint($n),$n.addVectors(Ai.max,Ha.max),Ai.expandByPoint($n)):(Ai.expandByPoint(Ha.min),Ai.expandByPoint(Ha.max))}Ai.getCenter(i);let r=0;for(let s=0,o=e.count;s<o;s++)$n.fromBufferAttribute(e,s),r=Math.max(r,i.distanceToSquared($n));if(t)for(let s=0,o=t.length;s<o;s++){let a=t[s],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)$n.fromBufferAttribute(a,c),l&&(Lo.fromBufferAttribute(e,c),$n.add(Lo)),r=Math.max(r,i.distanceToSquared($n))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&ut('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ut("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,r=t.normal,s=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new Mi(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let P=0;P<i.count;P++)a[P]=new k,l[P]=new k;let h=new k,f=new k,u=new k,d=new Ee,g=new Ee,x=new Ee,p=new k,m=new k;function v(P,A,L){c[P]=c[A]=c[L]=1,h.fromBufferAttribute(i,P),f.fromBufferAttribute(i,A),u.fromBufferAttribute(i,L),d.fromBufferAttribute(s,P),g.fromBufferAttribute(s,A),x.fromBufferAttribute(s,L),f.sub(h),u.sub(h),g.sub(d),x.sub(d);let O=1/(g.x*x.y-x.x*g.y);isFinite(O)&&(p.copy(f).multiplyScalar(x.y).addScaledVector(u,-g.y).multiplyScalar(O),m.copy(u).multiplyScalar(g.x).addScaledVector(f,-x.x).multiplyScalar(O),a[P].add(p),a[A].add(p),a[L].add(p),l[P].add(m),l[A].add(m),l[L].add(m))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let P=0,A=_.length;P<A;++P){let L=_[P],O=L.start,V=L.count;for(let N=O,X=O+V;N<X;N+=3)v(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let M=new k,T=new k,w=new k,y=new k;function S(P){w.fromBufferAttribute(r,P),y.copy(w);let A=a[P];M.copy(A),M.sub(w.multiplyScalar(w.dot(A))).normalize(),T.crossVectors(y,A);let O=T.dot(l[P])<0?-1:1;o.setXYZW(P,M.x,M.y,M.z,O)}for(let P=0,A=i.count;P<A;++P)c[P]&&S(P);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Mi(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,d=i.count;u<d;u++)i.setXYZ(u,0,0,0);let r=new k,s=new k,o=new k,a=new k,l=new k,c=new k,h=new k,f=new k;if(e)for(let u=0,d=e.count;u<d;u+=3){let g=e.getX(u+0),x=e.getX(u+1),p=e.getX(u+2);r.fromBufferAttribute(t,g),s.fromBufferAttribute(t,x),o.fromBufferAttribute(t,p),h.subVectors(o,s),f.subVectors(r,s),h.cross(f),a.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,p),a.add(h),l.add(h),c.add(h),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let u=0,d=t.count;u<d;u+=3)r.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),h.subVectors(o,s),f.subVectors(r,s),h.cross(f),i.setXYZ(u+0,h.x,h.y,h.z),i.setXYZ(u+1,h.x,h.y,h.z),i.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)$n.fromBufferAttribute(e,t),$n.normalize(),e.setXYZ(t,$n.x,$n.y,$n.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,f=a.normalized,u=new c.constructor(l.length*h),d=0,g=0;for(let x=0,p=l.length;x<p;x++){a.isInterleavedBufferAttribute?d=l[x]*a.data.stride+a.offset:d=l[x]*h;for(let m=0;m<h;m++)u[g++]=c[d++]}return new Mi(u,h,f)}if(this.index===null)return dt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,r=this.attributes;for(let a in r){let l=r[a],c=e(l,i);t.setAttribute(a,c)}let s=this.morphAttributes;for(let a in s){let l=[],c=s[a];for(let h=0,f=c.length;h<f;h++){let u=c[h],d=e(u,i);l.push(d)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let r={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){let d=c[f];h.push(d.toJSON(e.data))}h.length>0&&(r[l]=h,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let r=e.attributes;for(let c in r){let h=r[c];this.setAttribute(c,h.clone(t))}let s=e.morphAttributes;for(let c in s){let h=[],f=s[c];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let f=o[c];this.addGroup(f.start,f.count,f.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},sl=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=jd,this.updateRanges=[],this.version=0,this.uuid=ws()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let r=0,s=this.stride;r<s;r++)this.array[e+r]=t.array[i+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Cm(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let i=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(i,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Cm(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function Cm(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=ws()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var di=new k,qo=class n{constructor(e,t,i,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=r,this._normalizationScale=e!==void 0?Ff(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)di.fromBufferAttribute(this,t),di.applyMatrix4(e),this.setXYZ(t,di.x,di.y,di.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)di.fromBufferAttribute(this,t),di.applyNormalMatrix(e),this.setXYZ(t,di.x,di.y,di.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)di.fromBufferAttribute(this,t),di.transformDirection(e),this.setXYZ(t,di.x,di.y,di.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=r,this.data.array[e+3]=s,this}clone(e){if(e===void 0){el("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let r=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return new Mi(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){el("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let r=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Ig(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):kg(e,this.data.array)}},gd=new k,Cv=new k,Pv=new yt,Ri=class{constructor(e=new k(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let r=gd.subVectors(i,t).cross(Cv.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let r=e.delta(gd),s=this.normal.dot(r);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/s;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(r,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Pv.getNormalMatrix(e),r=this.coplanarPoint(gd).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Lv=0,tr=class extends Mr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Lv++}),this.uuid=ws(),this.name="",this.type="Material",this.blending=ia,this.side=Ss,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Hd,this.blendDst=Gd,this.blendEquation=$i,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new it(0,0,0),this.blendAlpha=0,this.depthFunc=Ho,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=_g,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=dh,this.stencilZFail=dh,this.stencilZPass=dh,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){dt(\`Material: parameter '\${t}' has value of undefined.\`);continue}let r=this[t];if(r===void 0){dt(\`Material: '\${t}' is not a property of THREE.\${this.type}.\`);continue}r&&r.isColor?r.set(i):r&&r.isVector2&&i&&i.isVector2||r&&r.isEuler&&i&&i.isEuler||r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){let o=[];for(let a in s){let l=s[a];delete l.metadata,o.push(l)}return o}if(t){let s=r(e.textures),o=r(e.images);s.length>0&&(i.textures=s),o.length>0&&(i.images=o)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new it().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Ri().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ee().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ee().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let r=t.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Zo=class extends tr{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new it(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Io,Ga=new k,ko=new k,Do=new k,No=new Ee,$a=new Ee,Ng=new wt,qc=new k,Va=new k,Zc=new k,Pm=new Ee,xd=new Ee,Lm=new Ee,ol=class extends Un{constructor(e=new Zo){if(super(),this.isSprite=!0,this.type="Sprite",Io===void 0){Io=new Fn;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new sl(t,5);Io.setIndex([0,1,2,0,2,3]),Io.setAttribute("position",new qo(i,3,0,!1)),Io.setAttribute("uv",new qo(i,2,3,!1))}this.geometry=Io,this.material=e,this.center=new Ee(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&ut('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ko.setFromMatrixScale(this.matrixWorld),Ng.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Do.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ko.multiplyScalar(-Do.z);let i=this.material.rotation,r,s;i!==0&&(s=Math.cos(i),r=Math.sin(i));let o=this.center;Kc(qc.set(-.5,-.5,0),Do,o,ko,r,s),Kc(Va.set(.5,-.5,0),Do,o,ko,r,s),Kc(Zc.set(.5,.5,0),Do,o,ko,r,s),Pm.set(0,0),xd.set(1,0),Lm.set(1,1);let a=e.ray.intersectTriangle(qc,Va,Zc,!1,Ga);if(a===null&&(Kc(Va.set(-.5,.5,0),Do,o,ko,r,s),xd.set(0,1),a=e.ray.intersectTriangle(qc,Zc,Va,!1,Ga),a===null))return;let l=e.ray.origin.distanceTo(Ga);l<e.near||l>e.far||t.push({distance:l,point:Ga.clone(),uv:Zr.getInterpolation(Ga,qc,Va,Zc,Pm,xd,Lm,new Ee),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function Kc(n,e,t,i,r,s){No.subVectors(n,t).addScalar(.5).multiply(i),r!==void 0?($a.x=s*No.x-r*No.y,$a.y=r*No.x+s*No.y):$a.copy(No),n.copy(e),n.x+=$a.x,n.y+=$a.y,n.applyMatrix4(Ng)}var qr=new k,yd=new k,Yc=new k,Qc=new k,al=class{constructor(e=new k,t=new k(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,qr)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=qr.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(qr.copy(this.origin).addScaledVector(this.direction,t),qr.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){yd.copy(e).add(t).multiplyScalar(.5),Yc.copy(t).sub(e).normalize(),Qc.copy(this.origin).sub(yd);let s=e.distanceTo(t)*.5,o=-this.direction.dot(Yc),a=Qc.dot(this.direction),l=-Qc.dot(Yc),c=Qc.lengthSq(),h=Math.abs(1-o*o),f,u,d,g;if(h>0)if(f=o*l-a,u=o*a-l,g=s*h,f>=0)if(u>=-g)if(u<=g){let x=1/h;f*=x,u*=x,d=f*(f+o*u+2*a)+u*(o*f+u+2*l)+c}else u=s,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*l)+c;else u=-s,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*l)+c;else u<=-g?(f=Math.max(0,-(-o*s+a)),u=f>0?-s:Math.min(Math.max(-s,-l),s),d=-f*f+u*(u+2*l)+c):u<=g?(f=0,u=Math.min(Math.max(-s,-l),s),d=u*(u+2*l)+c):(f=Math.max(0,-(o*s+a)),u=f>0?s:Math.min(Math.max(-s,-l),s),d=-f*f+u*(u+2*l)+c);else u=o>0?-s:s,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,f),r&&r.copy(yd).addScaledVector(Yc,u),d}intersectSphere(e,t){if(e.radius<0)return null;qr.subVectors(e.center,this.origin);let i=qr.dot(this.direction),r=qr.dot(qr)-i*i,s=e.radius*e.radius;if(r>s)return null;let o=Math.sqrt(s-r),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,s,o,a,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(i=(e.min.x-u.x)*c,r=(e.max.x-u.x)*c):(i=(e.max.x-u.x)*c,r=(e.min.x-u.x)*c),h>=0?(s=(e.min.y-u.y)*h,o=(e.max.y-u.y)*h):(s=(e.max.y-u.y)*h,o=(e.min.y-u.y)*h),i>o||s>r||((s>i||isNaN(i))&&(i=s),(o<r||isNaN(r))&&(r=o),f>=0?(a=(e.min.z-u.z)*f,l=(e.max.z-u.z)*f):(a=(e.max.z-u.z)*f,l=(e.min.z-u.z)*f),i>l||a>r)||((a>i||i!==i)&&(i=a),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,qr)!==null}intersectTriangle(e,t,i,r,s){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,f=e.x-o.x,u=e.y-o.y,d=e.z-o.z,g=t.x-o.x,x=t.y-o.y,p=t.z-o.z,m=i.x-o.x,v=i.y-o.y,_=i.z-o.z,M=Math.abs(l),T=Math.abs(c),w=Math.abs(h),y,S,P,A,L,O,V,N,X,j,q,Me;if(M>=T&&M>=w?(P=l,O=f,X=g,Me=m,l>=0?(y=c,S=h,A=u,L=d,V=x,N=p,j=v,q=_):(y=h,S=c,A=d,L=u,V=p,N=x,j=_,q=v)):T>=w?(P=c,O=u,X=x,Me=v,c>=0?(y=h,S=l,A=d,L=f,V=p,N=g,j=_,q=m):(y=l,S=h,A=f,L=d,V=g,N=p,j=m,q=_)):(P=h,O=d,X=p,Me=_,h>=0?(y=l,S=c,A=f,L=u,V=g,N=x,j=m,q=v):(y=c,S=l,A=u,L=f,V=x,N=g,j=v,q=m)),P===0)return null;let Z=y/P,ie=S/P,ae=1/P,Ie=A-Z*O,z=L-ie*O,C=V-Z*X,H=N-ie*X,G=j-Z*Me,$=q-ie*Me,W=G*H-$*C,pe=Ie*$-z*G,Qe=C*z-H*Ie;if(r){if(W<0||pe<0||Qe<0)return null}else if((W<0||pe<0||Qe<0)&&(W>0||pe>0||Qe>0))return null;let be=W+pe+Qe;if(be===0)return null;let Ve=ae*(W*O+pe*X+Qe*Me);return(be>0?Ve<0:Ve>0)?null:this.at(Ve/be,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Xt=class extends tr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new it(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ci,this.combine=Kh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Im=new wt,Js=new al,Jc=new xs,km=new k,jc=new k,eh=new k,th=new k,vd=new k,nh=new k,Dm=new k,ih=new k,ye=class extends Un{constructor(e=new Fn,t=new Xt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){let i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(r,e);let a=this.morphTargetInfluences;if(s&&a){nh.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=a[l],f=s[l];h!==0&&(vd.fromBufferAttribute(f,e),o?nh.addScaledVector(vd,h):nh.addScaledVector(vd.sub(t),h))}t.add(nh)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Jc.copy(i.boundingSphere),Jc.applyMatrix4(s),Js.copy(e.ray).recast(e.near),!(Jc.containsPoint(Js.origin)===!1&&(Js.intersectSphere(Jc,km)===null||Js.origin.distanceToSquared(km)>(e.far-e.near)**2))&&(Im.copy(s).invert(),Js.copy(e.ray).applyMatrix4(Im),!(i.boundingBox!==null&&Js.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Js)))}_computeIntersections(e,t,i){let r,s=this.geometry,o=this.material,a=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,f=s.attributes.normal,u=s.groups,d=s.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=u.length;g<x;g++){let p=u[g],m=o[p.materialIndex],v=Math.max(p.start,d.start),_=Math.min(a.count,Math.min(p.start+p.count,d.start+d.count));for(let M=v,T=_;M<T;M+=3){let w=a.getX(M),y=a.getX(M+1),S=a.getX(M+2);r=rh(this,m,e,i,c,h,f,w,y,S),r&&(r.faceIndex=Math.floor(M/3),r.face.materialIndex=p.materialIndex,t.push(r))}}else{let g=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let p=g,m=x;p<m;p+=3){let v=a.getX(p),_=a.getX(p+1),M=a.getX(p+2);r=rh(this,o,e,i,c,h,f,v,_,M),r&&(r.faceIndex=Math.floor(p/3),t.push(r))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,x=u.length;g<x;g++){let p=u[g],m=o[p.materialIndex],v=Math.max(p.start,d.start),_=Math.min(l.count,Math.min(p.start+p.count,d.start+d.count));for(let M=v,T=_;M<T;M+=3){let w=M,y=M+1,S=M+2;r=rh(this,m,e,i,c,h,f,w,y,S),r&&(r.faceIndex=Math.floor(M/3),r.face.materialIndex=p.materialIndex,t.push(r))}}else{let g=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let p=g,m=x;p<m;p+=3){let v=p,_=p+1,M=p+2;r=rh(this,o,e,i,c,h,f,v,_,M),r&&(r.faceIndex=Math.floor(p/3),t.push(r))}}}};function Iv(n,e,t,i,r,s,o,a){let l;if(e.side===_n?l=i.intersectTriangle(o,s,r,!0,a):l=i.intersectTriangle(r,s,o,e.side===Ss,a),l===null)return null;ih.copy(a),ih.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(ih);return c<t.near||c>t.far?null:{distance:c,point:ih.clone(),object:n}}function rh(n,e,t,i,r,s,o,a,l,c){n.getVertexPosition(a,jc),n.getVertexPosition(l,eh),n.getVertexPosition(c,th);let h=Iv(n,e,t,i,jc,eh,th,Dm);if(h){let f=new k;Zr.getBarycoord(Dm,jc,eh,th,f),r&&(h.uv=Zr.getInterpolatedAttribute(r,a,l,c,f,new Ee)),s&&(h.uv1=Zr.getInterpolatedAttribute(s,a,l,c,f,new Ee)),o&&(h.normal=Zr.getInterpolatedAttribute(o,a,l,c,f,new k),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new k,materialIndex:0};Zr.getNormal(jc,eh,th,u.normal),h.face=u,h.barycoord=f}return h}var Qr=class extends gi{constructor(e=null,t=1,i=1,r,s,o,a,l,c=An,h=An,f,u){super(null,o,a,l,c,h,r,s,f,u),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ys=class extends Mi{constructor(e,t,i,r=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Uo=new wt,Nm=new wt,sh=[],Um=new _r,kv=new wt,Wa=new ye,Xa=new xs,nr=class extends ye{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ys(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<i;r++)this.setMatrixAt(r,kv)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new _r),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Uo),Um.copy(e.boundingBox).applyMatrix4(Uo),this.boundingBox.union(Um)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new xs),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Uo),Xa.copy(e.boundingSphere).applyMatrix4(Uo),this.boundingSphere.union(Xa)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,r=this.morphTexture.source.data.data,s=i.length+1,o=e*s+1;for(let a=0;a<i.length;a++)i[a]=r[o+a]}raycast(e,t){let i=this.matrixWorld,r=this.count;if(Wa.geometry=this.geometry,Wa.material=this.material,Wa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Xa.copy(this.boundingSphere),Xa.applyMatrix4(i),e.ray.intersectsSphere(Xa)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,Uo),Nm.multiplyMatrices(i,Uo),Wa.matrixWorld=Nm,Wa.raycast(e,sh);for(let o=0,a=sh.length;o<a;o++){let l=sh[o];l.instanceId=s,l.object=this,t.push(l)}sh.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ys(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,r=i.length+1;this.morphTexture===null&&(this.morphTexture=new Qr(new Float32Array(r*this.count),r,this.count,nf,Vi));let s=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=r*e;return s[l]=a,s.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},js=new xs,Dv=new Ee(.5,.5),oh=new k,vs=class{constructor(e=new Ri,t=new Ri,i=new Ri,r=new Ri,s=new Ri,o=new Ri){this.planes=[e,t,i,r,s,o]}set(e,t,i,r,s,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=zi,i=!1){let r=this.planes,s=e.elements,o=s[0],a=s[1],l=s[2],c=s[3],h=s[4],f=s[5],u=s[6],d=s[7],g=s[8],x=s[9],p=s[10],m=s[11],v=s[12],_=s[13],M=s[14],T=s[15];if(r[0].setComponents(c-o,d-h,m-g,T-v).normalize(),r[1].setComponents(c+o,d+h,m+g,T+v).normalize(),r[2].setComponents(c+a,d+f,m+x,T+_).normalize(),r[3].setComponents(c-a,d-f,m-x,T-_).normalize(),i)r[4].setComponents(l,u,p,M).normalize(),r[5].setComponents(c-l,d-u,m-p,T-M).normalize();else if(r[4].setComponents(c-l,d-u,m-p,T-M).normalize(),t===zi)r[5].setComponents(c+l,d+u,m+p,T+M).normalize();else if(t===Go)r[5].setComponents(l,u,p,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),js.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),js.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(js)}intersectsSprite(e){js.center.set(0,0,0);let t=Dv.distanceTo(e.center);return js.radius=.7071067811865476+t,js.applyMatrix4(e.matrixWorld),this.intersectsSphere(js)}intersectsSphere(e){let t=this.planes,i=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let r=t[i];if(oh.x=r.normal.x>0?e.max.x:e.min.x,oh.y=r.normal.y>0?e.max.y:e.min.y,oh.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(oh)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Fm=new wt,Ah=class n{constructor(){this.coordinateSystem=zi,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let r=0;r<t.length;r++){let s=t[r];Fm.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),i[r]===void 0&&(i[r]=new vs),i[r].setFromProjectionMatrix(Fm,s.coordinateSystem,s.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new vs),t[r].copy(i[r]);return this._count=e._count,this}clone(){return new n().copy(this)}};var ll=class extends gi{constructor(e=[],t=co,i,r,s,o,a,l,c,h){super(e,t,i,r,s,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ir=class extends gi{constructor(e,t,i,r,s,o,a,l,c){super(e,t,i,r,s,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var rr=class extends gi{constructor(e,t,i=sr,r,s,o,a=An,l=An,c,h=Yr,f=1){if(h!==Yr&&h!==or)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:f};super(u,r,s,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Vo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},cl=class extends rr{constructor(e,t=sr,i=co,r,s,o=An,a=An,l,c=Yr){let h={width:e,height:e,depth:1},f=[h,h,h,h,h,h];super(e,e,t,i,r,s,o,a,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},hl=class extends gi{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},xe=class n extends Fn{constructor(e=1,t=1,i=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:r,heightSegments:s,depthSegments:o};let a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);let l=[],c=[],h=[],f=[],u=0,d=0;g("z","y","x",-1,-1,i,t,e,o,s,0),g("z","y","x",1,-1,i,t,-e,o,s,1),g("x","z","y",1,1,e,i,t,r,o,2),g("x","z","y",1,-1,e,i,-t,r,o,3),g("x","y","z",1,-1,e,t,i,r,s,4),g("x","y","z",-1,-1,e,t,-i,r,s,5),this.setIndex(l),this.setAttribute("position",new $t(c,3)),this.setAttribute("normal",new $t(h,3)),this.setAttribute("uv",new $t(f,2));function g(x,p,m,v,_,M,T,w,y,S,P){let A=M/y,L=T/S,O=M/2,V=T/2,N=w/2,X=y+1,j=S+1,q=0,Me=0,Z=new k;for(let ie=0;ie<j;ie++){let ae=ie*L-V;for(let Ie=0;Ie<X;Ie++){let z=Ie*A-O;Z[x]=z*v,Z[p]=ae*_,Z[m]=N,c.push(Z.x,Z.y,Z.z),Z[x]=0,Z[p]=0,Z[m]=w>0?1:-1,h.push(Z.x,Z.y,Z.z),f.push(Ie/y),f.push(1-ie/S),q+=1}}for(let ie=0;ie<S;ie++)for(let ae=0;ae<y;ae++){let Ie=u+ae+X*ie,z=u+ae+X*(ie+1),C=u+(ae+1)+X*(ie+1),H=u+(ae+1)+X*ie;l.push(Ie,z,H),l.push(z,C,H),Me+=6}a.addGroup(d,Me,P),d+=Me,u+=q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Hi=class n extends Fn{constructor(e=1,t=1,i=4,r=8,s=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:r,heightSegments:s},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),r=Math.max(3,Math.floor(r)),s=Math.max(1,Math.floor(s));let o=[],a=[],l=[],c=[],h=t/2,f=Math.PI/2*e,u=t,d=2*f+u,g=i*2+s,x=r+1,p=new k,m=new k;for(let v=0;v<=g;v++){let _=0,M=0,T=0,w=0;if(v<=i){let P=v/i,A=P*Math.PI/2;M=-h-e*Math.cos(A),T=e*Math.sin(A),w=-e*Math.cos(A),_=P*f}else if(v<=i+s){let P=(v-i)/s;M=-h+P*t,T=e,w=0,_=f+P*u}else{let P=(v-i-s)/i,A=P*Math.PI/2;M=h+e*Math.sin(A),T=e*Math.cos(A),w=e*Math.sin(A),_=f+u+P*f}let y=Math.max(0,Math.min(1,_/d)),S=0;v===0?S=.5/r:v===g&&(S=-.5/r);for(let P=0;P<=r;P++){let A=P/r,L=A*Math.PI*2,O=Math.sin(L),V=Math.cos(L);m.x=-T*V,m.y=M,m.z=T*O,a.push(m.x,m.y,m.z),p.set(-T*V,w,T*O),p.normalize(),l.push(p.x,p.y,p.z),c.push(A+S,y)}if(v>0){let P=(v-1)*x;for(let A=0;A<r;A++){let L=P+A,O=P+A+1,V=v*x+A,N=v*x+A+1;o.push(L,O,V),o.push(O,N,V)}}}this.setIndex(o),this.setAttribute("position",new $t(a,3)),this.setAttribute("normal",new $t(l,3)),this.setAttribute("uv",new $t(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},br=class n extends Fn{constructor(e=1,t=32,i=0,r=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:r},t=Math.max(3,t);let s=[],o=[],a=[],l=[],c=new k,h=new Ee;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let f=0,u=3;f<=t;f++,u+=3){let d=i+f/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[u]/e+1)/2,h.y=(o[u+1]/e+1)/2,l.push(h.x,h.y)}for(let f=1;f<=t;f++)s.push(f,f+1,0);this.setIndex(s),this.setAttribute("position",new $t(o,3)),this.setAttribute("normal",new $t(a,3)),this.setAttribute("uv",new $t(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},pt=class n extends Fn{constructor(e=1,t=1,i=1,r=32,s=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:r,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:l};let c=this;r=Math.floor(r),s=Math.floor(s);let h=[],f=[],u=[],d=[],g=0,x=[],p=i/2,m=0;v(),o===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new $t(f,3)),this.setAttribute("normal",new $t(u,3)),this.setAttribute("uv",new $t(d,2));function v(){let M=new k,T=new k,w=0,y=(t-e)/i;for(let S=0;S<=s;S++){let P=[],A=S/s,L=A*(t-e)+e;for(let O=0;O<=r;O++){let V=O/r,N=V*l+a,X=Math.sin(N),j=Math.cos(N);T.x=L*X,T.y=-A*i+p,T.z=L*j,f.push(T.x,T.y,T.z),M.set(X,y,j).normalize(),u.push(M.x,M.y,M.z),d.push(V,1-A),P.push(g++)}x.push(P)}for(let S=0;S<r;S++)for(let P=0;P<s;P++){let A=x[P][S],L=x[P+1][S],O=x[P+1][S+1],V=x[P][S+1];(e>0||P!==0)&&(h.push(A,L,V),w+=3),(t>0||P!==s-1)&&(h.push(L,O,V),w+=3)}c.addGroup(m,w,0),m+=w}function _(M){let T=g,w=new Ee,y=new k,S=0,P=M===!0?e:t,A=M===!0?1:-1;for(let O=1;O<=r;O++)f.push(0,p*A,0),u.push(0,A,0),d.push(.5,.5),g++;let L=g;for(let O=0;O<=r;O++){let N=O/r*l+a,X=Math.cos(N),j=Math.sin(N);y.x=P*j,y.y=p*A,y.z=P*X,f.push(y.x,y.y,y.z),u.push(0,A,0),w.x=X*.5+.5,w.y=j*.5*A+.5,d.push(w.x,w.y),g++}for(let O=0;O<r;O++){let V=T+O,N=L+O;M===!0?h.push(N,N+1,V):h.push(N+1,N,V),S+=3}c.addGroup(m,S,M===!0?1:2),m+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Jr=class n extends pt{constructor(e=1,t=1,i=32,r=1,s=!1,o=0,a=Math.PI*2){super(0,e,t,i,r,s,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:r,openEnded:s,thetaStart:o,thetaLength:a}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Pi=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){dt("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,r=this.getPoint(0),s=0;t.push(0);for(let o=1;o<=e;o++)i=this.getPoint(o/e),s+=i.distanceTo(r),t.push(s),r=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),r=0,s=i.length,o;t?o=t:o=e*i[s-1];let a=0,l=s-1,c;for(;a<=l;)if(r=Math.floor(a+(l-a)/2),c=i[r]-o,c<0)a=r+1;else if(c>0)l=r-1;else{l=r;break}if(r=l,i[r]===o)return r/(s-1);let h=i[r],u=i[r+1]-h,d=(o-h)/u;return(r+d)/(s-1)}getTangent(e,t){let r=e-1e-4,s=e+1e-4;r<0&&(r=0),s>1&&(s=1);let o=this.getPoint(r),a=this.getPoint(s),l=t||(o.isVector2?new Ee:new k);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new k,r=[],s=[],o=[],a=new k,l=new wt;for(let d=0;d<=e;d++){let g=d/e;r[d]=this.getTangentAt(g,new k)}s[0]=new k,o[0]=new k;let c=Number.MAX_VALUE,h=Math.abs(r[0].x),f=Math.abs(r[0].y),u=Math.abs(r[0].z);h<=c&&(c=h,i.set(1,0,0)),f<=c&&(c=f,i.set(0,1,0)),u<=c&&i.set(0,0,1),a.crossVectors(r[0],i).normalize(),s[0].crossVectors(r[0],a),o[0].crossVectors(r[0],s[0]);for(let d=1;d<=e;d++){if(s[d]=s[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(r[d-1],r[d]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(Nt(r[d-1].dot(r[d]),-1,1));s[d].applyMatrix4(l.makeRotationAxis(a,g))}o[d].crossVectors(r[d],s[d])}if(t===!0){let d=Math.acos(Nt(s[0].dot(s[e]),-1,1));d/=e,r[0].dot(a.crossVectors(s[0],s[e]))>0&&(d=-d);for(let g=1;g<=e;g++)s[g].applyMatrix4(l.makeRotationAxis(r[g],d*g)),o[g].crossVectors(r[g],s[g])}return{tangents:r,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Ko=class extends Pi{constructor(e=0,t=0,i=1,r=1,s=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new Ee){let i=t,r=Math.PI*2,s=this.aEndAngle-this.aStartAngle,o=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(o?s=0:s=r),this.aClockwise===!0&&!o&&(s===r?s=-r:s=s-r);let a=this.aStartAngle+e*s,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=l-this.aX,d=c-this.aY;l=u*h-d*f+this.aX,c=u*f+d*h+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Rh=class extends Ko{constructor(e,t,i,r,s,o){super(e,t,i,i,r,s,o),this.isArcCurve=!0,this.type="ArcCurve"}};function tp(){let n=0,e=0,t=0,i=0;function r(s,o,a,l){n=s,e=a,t=-3*s+3*o-2*a-l,i=2*s-2*o+a+l}return{initCatmullRom:function(s,o,a,l,c){r(o,a,c*(a-s),c*(l-o))},initNonuniformCatmullRom:function(s,o,a,l,c,h,f){let u=(o-s)/c-(a-s)/(c+h)+(a-o)/h,d=(a-o)/h-(l-o)/(h+f)+(l-a)/f;u*=h,d*=h,r(o,a,u,d)},calc:function(s){let o=s*s,a=o*s;return n+e*s+t*o+i*a}}}var Om=new k,Bm=new k,Md=new tp,_d=new tp,bd=new tp,Ch=class extends Pi{constructor(e=[],t=!1,i="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=r}getPoint(e,t=new k){let i=t,r=this.points,s=r.length,o=(s-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:l===0&&a===s-1&&(a=s-2,l=1);let c,h;this.closed||a>0?c=r[(a-1)%s]:(Bm.subVectors(r[0],r[1]).add(r[0]),c=Bm);let f=r[a%s],u=r[(a+1)%s];if(this.closed||a+2<s?h=r[(a+2)%s]:(Om.subVectors(r[s-1],r[s-2]).add(r[s-1]),h=Om),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(f),d),x=Math.pow(f.distanceToSquared(u),d),p=Math.pow(u.distanceToSquared(h),d);x<1e-4&&(x=1),g<1e-4&&(g=x),p<1e-4&&(p=x),Md.initNonuniformCatmullRom(c.x,f.x,u.x,h.x,g,x,p),_d.initNonuniformCatmullRom(c.y,f.y,u.y,h.y,g,x,p),bd.initNonuniformCatmullRom(c.z,f.z,u.z,h.z,g,x,p)}else this.curveType==="catmullrom"&&(Md.initCatmullRom(c.x,f.x,u.x,h.x,this.tension),_d.initCatmullRom(c.y,f.y,u.y,h.y,this.tension),bd.initCatmullRom(c.z,f.z,u.z,h.z,this.tension));return i.set(Md.calc(l),_d.calc(l),bd.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let r=e.points[t];this.points.push(r.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let r=this.points[t];e.points.push(r.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let r=e.points[t];this.points.push(new k().fromArray(r))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function zm(n,e,t,i,r){let s=(i-e)*.5,o=(r-t)*.5,a=n*n,l=n*a;return(2*t-2*i+s+o)*l+(-3*t+3*i-2*s-o)*a+s*n+t}function Nv(n,e){let t=1-n;return t*t*e}function Uv(n,e){return 2*(1-n)*n*e}function Fv(n,e){return n*n*e}function Za(n,e,t,i){return Nv(n,e)+Uv(n,t)+Fv(n,i)}function Ov(n,e){let t=1-n;return t*t*t*e}function Bv(n,e){let t=1-n;return 3*t*t*n*e}function zv(n,e){return 3*(1-n)*n*n*e}function Hv(n,e){return n*n*n*e}function Ka(n,e,t,i,r){return Ov(n,e)+Bv(n,t)+zv(n,i)+Hv(n,r)}var fl=class extends Pi{constructor(e=new Ee,t=new Ee,i=new Ee,r=new Ee){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=r}getPoint(e,t=new Ee){let i=t,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return i.set(Ka(e,r.x,s.x,o.x,a.x),Ka(e,r.y,s.y,o.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ph=class extends Pi{constructor(e=new k,t=new k,i=new k,r=new k){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=r}getPoint(e,t=new k){let i=t,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return i.set(Ka(e,r.x,s.x,o.x,a.x),Ka(e,r.y,s.y,o.y,a.y),Ka(e,r.z,s.z,o.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ul=class extends Pi{constructor(e=new Ee,t=new Ee){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Ee){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Ee){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Lh=class extends Pi{constructor(e=new k,t=new k){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new k){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new k){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},dl=class extends Pi{constructor(e=new Ee,t=new Ee,i=new Ee){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Ee){let i=t,r=this.v0,s=this.v1,o=this.v2;return i.set(Za(e,r.x,s.x,o.x),Za(e,r.y,s.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ih=class extends Pi{constructor(e=new k,t=new k,i=new k){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new k){let i=t,r=this.v0,s=this.v1,o=this.v2;return i.set(Za(e,r.x,s.x,o.x),Za(e,r.y,s.y,o.y),Za(e,r.z,s.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},pl=class extends Pi{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Ee){let i=t,r=this.points,s=(r.length-1)*e,o=Math.floor(s),a=s-o,l=r[o===0?o:o-1],c=r[o],h=r[o>r.length-2?r.length-1:o+1],f=r[o>r.length-3?r.length-1:o+2];return i.set(zm(a,l.x,c.x,h.x,f.x),zm(a,l.y,c.y,h.y,f.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let r=e.points[t];this.points.push(r.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let r=this.points[t];e.points.push(r.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let r=e.points[t];this.points.push(new Ee().fromArray(r))}return this}},Rd=Object.freeze({__proto__:null,ArcCurve:Rh,CatmullRomCurve3:Ch,CubicBezierCurve:fl,CubicBezierCurve3:Ph,EllipseCurve:Ko,LineCurve:ul,LineCurve3:Lh,QuadraticBezierCurve:dl,QuadraticBezierCurve3:Ih,SplineCurve:pl}),kh=class extends Pi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Rd[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),r=this.getCurveLengths(),s=0;for(;s<r.length;){if(r[s]>=i){let o=r[s]-i,a=this.curves[s],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}s++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,r=this.curves.length;i<r;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let r=0,s=this.curves;r<s.length;r++){let o=s[r],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(t.push(h),i=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let r=e.curves[t];this.curves.push(r.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let r=this.curves[t];e.curves.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let r=e.curves[t];this.curves.push(new Rd[r.type]().fromJSON(r))}return this.cacheLengths=null,this}},ml=class extends kh{constructor(e){super(),this.type="Path",this.currentPoint=new Ee,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new ul(this.currentPoint.clone(),new Ee(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,r){let s=new dl(this.currentPoint.clone(),new Ee(e,t),new Ee(i,r));return this.curves.push(s),this.currentPoint.set(i,r),this}bezierCurveTo(e,t,i,r,s,o){let a=new fl(this.currentPoint.clone(),new Ee(e,t),new Ee(i,r),new Ee(s,o));return this.curves.push(a),this.currentPoint.set(s,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new pl(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,r,s,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,i,r,s,o),this}absarc(e,t,i,r,s,o){return this.absellipse(e,t,i,i,r,s,o),this}ellipse(e,t,i,r,s,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,i,r,s,o,a,l),this}absellipse(e,t,i,r,s,o,a,l){let c=new Ko(e,t,i,r,s,o,a,l);if(this.curves.length>0){let f=c.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Yo=class extends ml{constructor(e){super(e),this.uuid=ws(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,r=this.holes.length;i<r;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let r=e.holes[t];this.holes.push(r.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let r=this.holes[t];e.holes.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let r=e.holes[t];this.holes.push(new ml().fromJSON(r))}return this}};function Gv(n,e,t=2){let i=e&&e.length,r=i?e[0]*t:n.length,s=Ug(n,0,r,t,!0),o=[];if(!s||s.next===s.prev)return o;let a,l,c;if(i&&(s=qv(n,e,s,t)),n.length>80*t){a=n[0],l=n[1];let h=a,f=l;for(let u=t;u<r;u+=t){let d=n[u],g=n[u+1];d<a&&(a=d),g<l&&(l=g),d>h&&(h=d),g>f&&(f=g)}c=Math.max(h-a,f-l),c=c!==0?32767/c:0}return gl(s,o,t,a,l,c,0),o}function Ug(n,e,t,i,r){let s;if(r===rM(n,e,t,i)>0)for(let o=e;o<t;o+=i)s=Hm(o/i|0,n[o],n[o+1],s);else for(let o=t-i;o>=e;o-=i)s=Hm(o/i|0,n[o],n[o+1],s);return s&&Qo(s,s.next)&&(yl(s),s=s.next),s}function io(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Qo(t,t.next)||yn(t.prev,t,t.next)===0)){if(yl(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function gl(n,e,t,i,r,s,o){if(!n)return;!o&&s&&Jv(n,i,r,s);let a=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(s?Vv(n,i,r,s):$v(n)){e.push(l.i,n.i,c.i),yl(n),n=c.next,a=c.next;continue}if(n=c,n===a){o?o===1?(n=Wv(io(n),e),gl(n,e,t,i,r,s,2)):o===2&&Xv(n,e,t,i,r,s):gl(io(n),e,t,i,r,s,1);break}}}function $v(n){let e=n.prev,t=n,i=n.next;if(yn(e,t,i)>=0)return!1;let r=e.x,s=t.x,o=i.x,a=e.y,l=t.y,c=i.y,h=Math.min(r,s,o),f=Math.min(a,l,c),u=Math.max(r,s,o),d=Math.max(a,l,c),g=i.next;for(;g!==e;){if(g.x>=h&&g.x<=u&&g.y>=f&&g.y<=d&&qa(r,a,s,l,o,c,g.x,g.y)&&yn(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Vv(n,e,t,i){let r=n.prev,s=n,o=n.next;if(yn(r,s,o)>=0)return!1;let a=r.x,l=s.x,c=o.x,h=r.y,f=s.y,u=o.y,d=Math.min(a,l,c),g=Math.min(h,f,u),x=Math.max(a,l,c),p=Math.max(h,f,u),m=Cd(d,g,e,t,i),v=Cd(x,p,e,t,i),_=n.prevZ,M=n.nextZ;for(;_&&_.z>=m&&M&&M.z<=v;){if(_.x>=d&&_.x<=x&&_.y>=g&&_.y<=p&&_!==r&&_!==o&&qa(a,h,l,f,c,u,_.x,_.y)&&yn(_.prev,_,_.next)>=0||(_=_.prevZ,M.x>=d&&M.x<=x&&M.y>=g&&M.y<=p&&M!==r&&M!==o&&qa(a,h,l,f,c,u,M.x,M.y)&&yn(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;_&&_.z>=m;){if(_.x>=d&&_.x<=x&&_.y>=g&&_.y<=p&&_!==r&&_!==o&&qa(a,h,l,f,c,u,_.x,_.y)&&yn(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;M&&M.z<=v;){if(M.x>=d&&M.x<=x&&M.y>=g&&M.y<=p&&M!==r&&M!==o&&qa(a,h,l,f,c,u,M.x,M.y)&&yn(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function Wv(n,e){let t=n;do{let i=t.prev,r=t.next.next;!Qo(i,r)&&Og(i,t,t.next,r)&&xl(i,r)&&xl(r,i)&&(e.push(i.i,t.i,r.i),yl(t),yl(t.next),t=n=r),t=t.next}while(t!==n);return io(t)}function Xv(n,e,t,i,r,s){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&tM(o,a)){let l=Bg(o,a);o=io(o,o.next),l=io(l,l.next),gl(o,e,t,i,r,s,0),gl(l,e,t,i,r,s,0);return}a=a.next}o=o.next}while(o!==n)}function qv(n,e,t,i){let r=[];for(let s=0,o=e.length;s<o;s++){let a=e[s]*i,l=s<o-1?e[s+1]*i:n.length,c=Ug(n,a,l,i,!1);c===c.next&&(c.steiner=!0),r.push(eM(c))}r.sort(Zv);for(let s=0;s<r.length;s++)t=Kv(r[s],t);return t}function Zv(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),r=(e.next.y-e.y)/(e.next.x-e.x);t=i-r}return t}function Kv(n,e){let t=Yv(n,e);if(!t)return e;let i=Bg(t,n);return io(i,i.next),io(t,t.next)}function Yv(n,e){let t=e,i=n.x,r=n.y,s=-1/0,o;if(Qo(n,t))return t;do{if(Qo(n,t.next))return t.next;if(r<=t.y&&r>=t.next.y&&t.next.y!==t.y){let f=t.x+(r-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(f<=i&&f>s&&(s=f,o=t.x<t.next.x?t:t.next,f===i))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,l=o.x,c=o.y,h=1/0;t=o;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Fg(r<c?i:s,r,l,c,r<c?s:i,r,t.x,t.y)){let f=Math.abs(r-t.y)/(i-t.x);xl(t,n)&&(f<h||f===h&&(t.x>o.x||t.x===o.x&&Qv(o,t)))&&(o=t,h=f)}t=t.next}while(t!==a);return o}function Qv(n,e){return yn(n.prev,n,e.prev)<0&&yn(e.next,n,n.next)<0}function Jv(n,e,t,i){let r=n;do r.z===0&&(r.z=Cd(r.x,r.y,e,t,i)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==n);r.prevZ.nextZ=null,r.prevZ=null,jv(r)}function jv(n){let e,t=1;do{let i=n,r;n=null;let s=null;for(e=0;i;){e++;let o=i,a=0;for(let c=0;c<t&&(a++,o=o.nextZ,!!o);c++);let l=t;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||i.z<=o.z)?(r=i,i=i.nextZ,a--):(r=o,o=o.nextZ,l--),s?s.nextZ=r:n=r,r.prevZ=s,s=r;i=o}s.nextZ=null,t*=2}while(e>1);return n}function Cd(n,e,t,i,r){return n=(n-t)*r|0,e=(e-i)*r|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function eM(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Fg(n,e,t,i,r,s,o,a){return(r-o)*(e-a)>=(n-o)*(s-a)&&(n-o)*(i-a)>=(t-o)*(e-a)&&(t-o)*(s-a)>=(r-o)*(i-a)}function qa(n,e,t,i,r,s,o,a){return!(n===o&&e===a)&&Fg(n,e,t,i,r,s,o,a)}function tM(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!nM(n,e)&&(xl(n,e)&&xl(e,n)&&iM(n,e)&&(yn(n.prev,n,e.prev)||yn(n,e.prev,e))||Qo(n,e)&&yn(n.prev,n,n.next)>0&&yn(e.prev,e,e.next)>0)}function yn(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Qo(n,e){return n.x===e.x&&n.y===e.y}function Og(n,e,t,i){let r=lh(yn(n,e,t)),s=lh(yn(n,e,i)),o=lh(yn(t,i,n)),a=lh(yn(t,i,e));return!!(r!==s&&o!==a||r===0&&ah(n,t,e)||s===0&&ah(n,i,e)||o===0&&ah(t,n,i)||a===0&&ah(t,e,i))}function ah(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function lh(n){return n>0?1:n<0?-1:0}function nM(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Og(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function xl(n,e){return yn(n.prev,n,n.next)<0?yn(n,e,n.next)>=0&&yn(n,n.prev,e)>=0:yn(n,e,n.prev)<0||yn(n,n.next,e)<0}function iM(n,e){let t=n,i=!1,r=(n.x+e.x)/2,s=(n.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&r<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Bg(n,e){let t=Pd(n.i,n.x,n.y),i=Pd(e.i,e.x,e.y),r=n.next,s=e.prev;return n.next=e,e.prev=n,t.next=r,r.prev=t,i.next=t,t.prev=i,s.next=i,i.prev=s,i}function Hm(n,e,t,i){let r=Pd(n,e,t);return i?(r.next=i.next,r.prev=i,i.next.prev=r,i.next=r):(r.prev=r,r.next=r),r}function yl(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Pd(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function rM(n,e,t,i){let r=0;for(let s=e,o=t-i;s<t;s+=i)r+=(n[o]-n[s])*(n[s+1]+n[o+1]),o=s;return r}var Ld=class{static triangulate(e,t,i=2){return Gv(e,t,i)}},eo=class n{static area(e){let t=e.length,i=0;for(let r=t-1,s=0;s<t;r=s++)i+=e[r].x*e[s].y-e[s].x*e[r].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],r=[],s=[];Gm(e),$m(i,e);let o=e.length;t.forEach(Gm);for(let l=0;l<t.length;l++)r.push(o),o+=t[l].length,$m(i,t[l]);let a=Ld.triangulate(i,r);for(let l=0;l<a.length;l+=3)s.push(a.slice(l,l+3));return s}};function Gm(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function $m(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var vl=class n extends Fn{constructor(e=new Yo([new Ee(.5,.5),new Ee(-.5,.5),new Ee(-.5,-.5),new Ee(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,r=[],s=[];for(let a=0,l=e.length;a<l;a++){let c=e[a];o(c)}this.setAttribute("position",new $t(r,3)),this.setAttribute("uv",new $t(s,2)),this.computeVertexNormals();function o(a){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,f=t.depth!==void 0?t.depth:1,u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,d=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:d-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,p=t.bevelSegments!==void 0?t.bevelSegments:3,m=t.extrudePath,v=t.UVGenerator!==void 0?t.UVGenerator:sM,_,M=!1,T,w,y,S;if(m){_=m.getSpacedPoints(h),M=!0,u=!1;let ee=m.isCatmullRomCurve3?m.closed:!1;T=m.computeFrenetFrames(h,ee),w=new k,y=new k,S=new k}u||(p=0,d=0,g=0,x=0);let P=a.extractPoints(c),A=P.shape,L=P.holes;if(!eo.isClockWise(A)){A=A.reverse();for(let ee=0,_e=L.length;ee<_e;ee++){let me=L[ee];eo.isClockWise(me)&&(L[ee]=me.reverse())}}function V(ee){let me=10000000000000001e-36,Re=ee[0];for(let F=1;F<=ee.length;F++){let de=F%ee.length,Q=ee[de],Se=Q.x-Re.x,we=Q.y-Re.y,$e=Se*Se+we*we,D=Math.max(Math.abs(Q.x),Math.abs(Q.y),Math.abs(Re.x),Math.abs(Re.y)),xt=me*D*D;if($e<=xt){ee.splice(de,1),F--;continue}Re=Q}}V(A),L.forEach(V);let N=L.length,X=A;for(let ee=0;ee<N;ee++){let _e=L[ee];A=A.concat(_e)}function j(ee,_e,me){return _e||ut("ExtrudeGeometry: vec does not exist"),ee.clone().addScaledVector(_e,me)}let q=A.length;function Me(ee,_e,me){let Re,F,de,Q=ee.x-_e.x,Se=ee.y-_e.y,we=me.x-ee.x,$e=me.y-ee.y,D=Q*Q+Se*Se,xt=Q*$e-Se*we;if(Math.abs(xt)>Number.EPSILON){let rt=Math.sqrt(D),Ht=Math.sqrt(we*we+$e*$e),Ce=_e.x-Se/rt,nn=_e.y+Q/rt,ot=me.x-$e/Ht,ht=me.y+we/Ht,R=((ot-Ce)*$e-(ht-nn)*we)/(Q*$e-Se*we);Re=Ce+Q*R-ee.x,F=nn+Se*R-ee.y;let b=Re*Re+F*F;if(b<=2)return new Ee(Re,F);de=Math.sqrt(b/2)}else{let rt=!1;Q>Number.EPSILON?we>Number.EPSILON&&(rt=!0):Q<-Number.EPSILON?we<-Number.EPSILON&&(rt=!0):Math.sign(Se)===Math.sign($e)&&(rt=!0),rt?(Re=-Se,F=Q,de=Math.sqrt(D)):(Re=Q,F=Se,de=Math.sqrt(D/2))}return new Ee(Re/de,F/de)}let Z=[];for(let ee=0,_e=X.length,me=_e-1,Re=ee+1;ee<_e;ee++,me++,Re++)me===_e&&(me=0),Re===_e&&(Re=0),Z[ee]=Me(X[ee],X[me],X[Re]);let ie=[],ae,Ie=Z.concat();for(let ee=0,_e=N;ee<_e;ee++){let me=L[ee];ae=[];for(let Re=0,F=me.length,de=F-1,Q=Re+1;Re<F;Re++,de++,Q++)de===F&&(de=0),Q===F&&(Q=0),ae[Re]=Me(me[Re],me[de],me[Q]);ie.push(ae),Ie=Ie.concat(ae)}let z;if(p===0)z=eo.triangulateShape(X,L);else{let ee=[],_e=[];for(let me=0;me<p;me++){let Re=me/p,F=d*Math.cos(Re*Math.PI/2),de=g*Math.sin(Re*Math.PI/2)+x;for(let Q=0,Se=X.length;Q<Se;Q++){let we=j(X[Q],Z[Q],de);pe(we.x,we.y,-F),Re===0&&ee.push(we)}for(let Q=0,Se=N;Q<Se;Q++){let we=L[Q];ae=ie[Q];let $e=[];for(let D=0,xt=we.length;D<xt;D++){let rt=j(we[D],ae[D],de);pe(rt.x,rt.y,-F),Re===0&&$e.push(rt)}Re===0&&_e.push($e)}}z=eo.triangulateShape(ee,_e)}let C=z.length,H=g+x;for(let ee=0;ee<q;ee++){let _e=u?j(A[ee],Ie[ee],H):A[ee];M?(y.copy(T.normals[0]).multiplyScalar(_e.x),w.copy(T.binormals[0]).multiplyScalar(_e.y),S.copy(_[0]).add(y).add(w),pe(S.x,S.y,S.z)):pe(_e.x,_e.y,0)}for(let ee=1;ee<=h;ee++)for(let _e=0;_e<q;_e++){let me=u?j(A[_e],Ie[_e],H):A[_e];M?(y.copy(T.normals[ee]).multiplyScalar(me.x),w.copy(T.binormals[ee]).multiplyScalar(me.y),S.copy(_[ee]).add(y).add(w),pe(S.x,S.y,S.z)):pe(me.x,me.y,f/h*ee)}for(let ee=p-1;ee>=0;ee--){let _e=ee/p,me=d*Math.cos(_e*Math.PI/2),Re=g*Math.sin(_e*Math.PI/2)+x;for(let F=0,de=X.length;F<de;F++){let Q=j(X[F],Z[F],Re);pe(Q.x,Q.y,f+me)}for(let F=0,de=L.length;F<de;F++){let Q=L[F];ae=ie[F];for(let Se=0,we=Q.length;Se<we;Se++){let $e=j(Q[Se],ae[Se],Re);M?pe($e.x,$e.y+_[h-1].y,_[h-1].x+me):pe($e.x,$e.y,f+me)}}}G(),$();function G(){let ee=r.length/3;if(u){let _e=0,me=q*_e;for(let Re=0;Re<C;Re++){let F=z[Re];Qe(F[2]+me,F[1]+me,F[0]+me)}_e=h+p*2,me=q*_e;for(let Re=0;Re<C;Re++){let F=z[Re];Qe(F[0]+me,F[1]+me,F[2]+me)}}else{for(let _e=0;_e<C;_e++){let me=z[_e];Qe(me[2],me[1],me[0])}for(let _e=0;_e<C;_e++){let me=z[_e];Qe(me[0]+q*h,me[1]+q*h,me[2]+q*h)}}i.addGroup(ee,r.length/3-ee,0)}function $(){let ee=r.length/3,_e=0;W(X,_e),_e+=X.length;for(let me=0,Re=L.length;me<Re;me++){let F=L[me];W(F,_e),_e+=F.length}i.addGroup(ee,r.length/3-ee,1)}function W(ee,_e){let me=ee.length;for(;--me>=0;){let Re=me,F=me-1;F<0&&(F=ee.length-1);for(let de=0,Q=h+p*2;de<Q;de++){let Se=q*de,we=q*(de+1),$e=_e+Re+Se,D=_e+F+Se,xt=_e+F+we,rt=_e+Re+we;be($e,D,xt,rt)}}}function pe(ee,_e,me){l.push(ee),l.push(_e),l.push(me)}function Qe(ee,_e,me){Ve(ee),Ve(_e),Ve(me);let Re=r.length/3,F=v.generateTopUV(i,r,Re-3,Re-2,Re-1);Ae(F[0]),Ae(F[1]),Ae(F[2])}function be(ee,_e,me,Re){Ve(ee),Ve(_e),Ve(Re),Ve(_e),Ve(me),Ve(Re);let F=r.length/3,de=v.generateSideWallUV(i,r,F-6,F-3,F-2,F-1);Ae(de[0]),Ae(de[1]),Ae(de[3]),Ae(de[1]),Ae(de[2]),Ae(de[3])}function Ve(ee){r.push(l[ee*3+0]),r.push(l[ee*3+1]),r.push(l[ee*3+2])}function Ae(ee){s.push(ee.x),s.push(ee.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return oM(t,i,e)}static fromJSON(e,t){let i=[];for(let s=0,o=e.shapes.length;s<o;s++){let a=t[e.shapes[s]];i.push(a)}let r=e.options.extrudePath;return r!==void 0&&(e.options.extrudePath=new Rd[r.type]().fromJSON(r)),new n(i,e.options)}},sM={generateTopUV:function(n,e,t,i,r){let s=e[t*3],o=e[t*3+1],a=e[i*3],l=e[i*3+1],c=e[r*3],h=e[r*3+1];return[new Ee(s,o),new Ee(a,l),new Ee(c,h)]},generateSideWallUV:function(n,e,t,i,r,s){let o=e[t*3],a=e[t*3+1],l=e[t*3+2],c=e[i*3],h=e[i*3+1],f=e[i*3+2],u=e[r*3],d=e[r*3+1],g=e[r*3+2],x=e[s*3],p=e[s*3+1],m=e[s*3+2];return Math.abs(a-h)<Math.abs(o-c)?[new Ee(o,1-l),new Ee(c,1-f),new Ee(u,1-g),new Ee(x,1-m)]:[new Ee(a,1-l),new Ee(h,1-f),new Ee(d,1-g),new Ee(p,1-m)]}};function oM(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,r=n.length;i<r;i++){let s=n[i];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var ln=class n extends Fn{constructor(e=1,t=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:r};let s=e/2,o=t/2,a=Math.floor(i),l=Math.floor(r),c=a+1,h=l+1,f=e/a,u=t/l,d=[],g=[],x=[],p=[];for(let m=0;m<h;m++){let v=m*u-o;for(let _=0;_<c;_++){let M=_*f-s;g.push(M,-v,0),x.push(0,0,1),p.push(_/a),p.push(1-m/l)}}for(let m=0;m<l;m++)for(let v=0;v<a;v++){let _=v+c*m,M=v+c*(m+1),T=v+1+c*(m+1),w=v+1+c*m;d.push(_,M,w),d.push(M,T,w)}this.setIndex(d),this.setAttribute("position",new $t(g,3)),this.setAttribute("normal",new $t(x,3)),this.setAttribute("uv",new $t(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};var Ft=class n extends Fn{constructor(e=1,t=32,i=16,r=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:r,phiLength:s,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],f=new k,u=new k,d=[],g=[],x=[],p=[];for(let m=0;m<=i;m++){let v=[],_=m/i,M=o+_*a,T=e*Math.cos(M),w=Math.sqrt(e*e-T*T),y=0;m===0&&o===0?y=.5/t:m===i&&l===Math.PI&&(y=-.5/t);for(let S=0;S<=t;S++){let P=S/t,A=r+P*s;f.x=-w*Math.cos(A),f.y=T,f.z=w*Math.sin(A),g.push(f.x,f.y,f.z),u.copy(f).normalize(),x.push(u.x,u.y,u.z),p.push(P+y,1-_),v.push(c++)}h.push(v)}for(let m=0;m<i;m++)for(let v=0;v<t;v++){let _=h[m][v+1],M=h[m][v],T=h[m+1][v],w=h[m+1][v+1];(m!==0||o>0)&&d.push(_,M,w),(m!==i-1||l<Math.PI)&&d.push(M,T,w)}this.setIndex(d),this.setAttribute("position",new $t(g,3)),this.setAttribute("normal",new $t(x,3)),this.setAttribute("uv",new $t(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Yn=class n extends Fn{constructor(e=1,t=.4,i=12,r=48,s=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:r,arc:s,thetaStart:o,thetaLength:a},i=Math.floor(i),r=Math.floor(r);let l=[],c=[],h=[],f=[],u=new k,d=new k,g=new k;for(let x=0;x<=i;x++){let p=o+x/i*a;for(let m=0;m<=r;m++){let v=m/r*s;d.x=(e+t*Math.cos(p))*Math.cos(v),d.y=(e+t*Math.cos(p))*Math.sin(v),d.z=t*Math.sin(p),c.push(d.x,d.y,d.z),u.x=e*Math.cos(v),u.y=e*Math.sin(v),g.subVectors(d,u).normalize(),h.push(g.x,g.y,g.z),f.push(m/r),f.push(x/i)}}for(let x=1;x<=i;x++)for(let p=1;p<=r;p++){let m=(r+1)*x+p-1,v=(r+1)*(x-1)+p-1,_=(r+1)*(x-1)+p,M=(r+1)*x+p;l.push(m,v,M),l.push(v,_,M)}this.setIndex(l),this.setAttribute("position",new $t(c,3)),this.setAttribute("normal",new $t(h,3)),this.setAttribute("uv",new $t(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function ho(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let r=n[t][i];if(Vm(r))r.isRenderTargetTexture?(dt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone();else if(Array.isArray(r))if(Vm(r[0])){let s=[];for(let o=0,a=r.length;o<a;o++)s[o]=r[o].clone();e[t][i]=s}else e[t][i]=r.slice();else e[t][i]=r}}return e}function li(n){let e={};for(let t=0;t<n.length;t++){let i=ho(n[t]);for(let r in i)e[r]=i[r]}return e}function Vm(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function aM(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function np(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Dt.workingColorSpace}var Wi={clone:ho,merge:li},lM=\`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}\`,cM=\`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}\`,On=class extends tr{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=lM,this.fragmentShader=cM,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ho(e.uniforms),this.uniformsGroups=aM(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let r in this.uniforms){let o=this.uniforms[r].value;o&&o.isTexture?t.uniforms[r]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[r]={type:"m4",value:o.toArray()}:t.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let r=e.uniforms[i];switch(this.uniforms[i]={},r.type){case"t":this.uniforms[i].value=t[r.value]||null;break;case"c":this.uniforms[i].value=new it().setHex(r.value);break;case"v2":this.uniforms[i].value=new Ee().fromArray(r.value);break;case"v3":this.uniforms[i].value=new k().fromArray(r.value);break;case"v4":this.uniforms[i].value=new dn().fromArray(r.value);break;case"m3":this.uniforms[i].value=new yt().fromArray(r.value);break;case"m4":this.uniforms[i].value=new wt().fromArray(r.value);break;default:this.uniforms[i].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Jo=class extends On{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},vt=class extends tr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new it(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new it(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=oa,this.normalScale=new Ee(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ci,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},jo=class extends vt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Ee(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Nt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new it(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new it(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new it(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return to('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){to('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Ml=class extends tr{constructor(e){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=oa,this.normalScale=new Ee(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(e)}copy(e){return super.copy(e),this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this}},_l=class extends tr{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new it(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new it(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=oa,this.normalScale=new Ee(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ci,this.combine=Kh,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Dh=class extends tr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=vg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Nh=class extends tr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Fo(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function ch(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var Ms=class{constructor(e,t,i,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,r=t[i],s=t[i-1];n:{e:{let o;t:{i:if(!(e<r)){for(let a=i+2;;){if(r===void 0){if(e<s)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(s=r,r=t[++i],e<r)break e}o=t.length;break t}if(!(e>=s)){let a=t[1];e<a&&(i=2,s=a);for(let l=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(r=s,s=t[--i-1],e>=s)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(r=t[i],s=t[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,r)}return this.interpolate_(i,s,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,r=this.valueSize,s=e*r;for(let o=0;o!==r;++o)t[o]=i[s+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Uh=class extends Ms{constructor(e,t,i,r){super(e,t,i,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:wd,endingEnd:wd}}intervalChanged_(e,t,i){let r=this.parameterPositions,s=e-2,o=e+1,a=r[s],l=r[o];if(a===void 0)switch(this.getSettings_().endingStart){case Td:s=e,a=2*t-i;break;case Ad:s=r.length-2,a=t+r[s]-r[s+1];break;default:s=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Td:o=e,l=2*i-t;break;case Ad:o=1,l=i+r[1]-r[0];break;default:o=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=s*h,this._offsetNext=o*h}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,g=(i-t)/(r-t),x=g*g,p=x*g,m=-u*p+2*u*x-u*g,v=(1+u)*p+(-1.5-2*u)*x+(-.5+u)*g+1,_=(-1-d)*p+(1.5+d)*x+.5*g,M=d*p-d*x;for(let T=0;T!==a;++T)s[T]=m*o[h+T]+v*o[c+T]+_*o[l+T]+M*o[f+T];return s}},Fh=class extends Ms{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(i-t)/(r-t),f=1-h;for(let u=0;u!==a;++u)s[u]=o[c+u]*f+o[l+u]*h;return s}},Oh=class extends Ms{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Bh=class extends Ms{interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,f=this.outTangents;if(!h||!f){let g=(i-t)/(r-t),x=1-g;for(let p=0;p!==a;++p)s[p]=o[c+p]*x+o[l+p]*g;return s}let u=a*2,d=e-1;for(let g=0;g!==a;++g){let x=o[c+g],p=o[l+g],m=d*u+g*2,v=f[m],_=f[m+1],M=e*u+g*2,T=h[M],w=h[M+1],y=fM(i,t,v,T,r);s[g]=zg(y,x,_,w,p)}return s}};function zg(n,e,t,i,r){let s=1-n;return s*s*s*e+3*s*s*n*t+3*s*n*n*i+n*n*n*r}function hM(n,e,t,i,r){let s=1-n;return 3*s*s*(t-e)+6*s*n*(i-t)+3*n*n*(r-i)}function fM(n,e,t,i,r){let s=(n-e)/(r-e);for(let o=0;o<8;o++){let a=zg(s,e,t,i,r)-n;if(Math.abs(a)<1e-10)break;let l=hM(s,e,t,i,r);if(Math.abs(l)<1e-10)break;s=Math.max(0,Math.min(1,s-a/l))}return s}var Li=class{constructor(e,t,i,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Fo(t,this.TimeBufferType),this.values=Fo(i,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Fo(e.times,Array),values:Fo(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(i.interpolation=r),ch(e.settings)&&(i.settings={inTangents:Fo(e.settings.inTangents,Array),outTangents:Fo(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Oh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Fh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Uh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Bh(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Ya:t=this.InterpolantFactoryMethodDiscrete;break;case bh:t=this.InterpolantFactoryMethodLinear;break;case uh:t=this.InterpolantFactoryMethodSmooth;break;case Ed:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return dt("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ya;case this.InterpolantFactoryMethodLinear:return bh;case this.InterpolantFactoryMethodSmooth:return uh;case this.InterpolantFactoryMethodBezier:return Ed}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]+=e;ch(this.settings)&&(Wm(this.settings.inTangents,e),Wm(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]*=e;ch(this.settings)&&(Xm(this.settings.inTangents,e),Xm(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,r=i.length,s=0,o=r-1;for(;s!==r&&i[s]<e;)++s;for(;o!==-1&&i[o]>t;)--o;if(++o,s!==0||o!==r){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=i.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ut("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,r=this.values,s=i.length;s===0&&(ut("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==s;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){ut("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){ut("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(r!==void 0&&pv(r))for(let a=0,l=r.length;a!==l;++a){let c=r[a];if(isNaN(c)){ut("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),r=this.getInterpolation()===uh,s=e.length-1,o=1;for(let a=1;a<s;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(r)l=!0;else{let f=a*i,u=f-i,d=f+i;for(let g=0;g!==i;++g){let x=t[f+g];if(x!==t[u+g]||x!==t[d+g]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let f=a*i,u=o*i;for(let d=0;d!==i;++d)t[u+d]=t[f+d]}++o}}if(s>0){e[o]=e[s];for(let a=s*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,r=new i(this.name,e,t);return r.createInterpolant=this.createInterpolant,ch(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function Wm(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function Xm(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}Li.prototype.ValueTypeName="";Li.prototype.TimeBufferType=Float32Array;Li.prototype.ValueBufferType=Float32Array;Li.prototype.DefaultInterpolation=bh;var _s=class extends Li{constructor(e,t,i){super(e,t,i)}};_s.prototype.ValueTypeName="bool";_s.prototype.ValueBufferType=Array;_s.prototype.DefaultInterpolation=Ya;_s.prototype.InterpolantFactoryMethodLinear=void 0;_s.prototype.InterpolantFactoryMethodSmooth=void 0;var zh=class extends Li{constructor(e,t,i,r){super(e,t,i,r)}};zh.prototype.ValueTypeName="color";var Hh=class extends Li{constructor(e,t,i,r){super(e,t,i,r)}};Hh.prototype.ValueTypeName="number";var Gh=class extends Ms{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(r-t),c=e*a;for(let h=c+a;c!==h;c+=4)mi.slerpFlat(s,0,o,c-a,o,c,l);return s}},bl=class extends Li{constructor(e,t,i,r){super(e,t,i,r)}InterpolantFactoryMethodLinear(e){return new Gh(this.times,this.values,this.getValueSize(),e)}};bl.prototype.ValueTypeName="quaternion";bl.prototype.InterpolantFactoryMethodSmooth=void 0;var bs=class extends Li{constructor(e,t,i){super(e,t,i)}};bs.prototype.ValueTypeName="string";bs.prototype.ValueBufferType=Array;bs.prototype.DefaultInterpolation=Ya;bs.prototype.InterpolantFactoryMethodLinear=void 0;bs.prototype.InterpolantFactoryMethodSmooth=void 0;var $h=class extends Li{constructor(e,t,i,r){super(e,t,i,r)}};$h.prototype.ValueTypeName="vector";var Vh=class{constructor(e,t,i){let r=this,s=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,s===!1&&r.onStart!==void 0&&r.onStart(h,o,a),s=!0},this.itemEnd=function(h){o++,r.onProgress!==void 0&&r.onProgress(h,o,a),o===a&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(h){r.onError!==void 0&&r.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){let d=c[f],g=c[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Hg=new Vh,Wh=class{constructor(e){this.manager=e!==void 0?e:Hg,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(r,s){i.load(e,r,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Wh.DEFAULT_MATERIAL_NAME="__DEFAULT";var ea=class extends Un{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new it(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Sl=class extends ea{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Un.DEFAULT_UP),this.updateMatrix(),this.groundColor=new it(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Sd=new wt,qm=new k,Zm=new k,El=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ee(512,512),this.mapType=ai,this.map=null,this.mapPass=null,this.matrix=new wt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new vs,this._frameExtents=new Ee(1,1),this._viewportCount=1,this._viewports=[new dn(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;qm.setFromMatrixPosition(e.matrixWorld),t.position.copy(qm),Zm.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Zm),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,r){Sd.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Sd,e.coordinateSystem,e.reversedDepth);let s=this._frameExtents,o=r?r.z/s.x:1,a=r?r.w/s.y:1,l=r?r.x/s.x:0,c=r?r.y/s.y:0;e.coordinateSystem===Go||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(Sd)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},hh=new k,fh=new mi,yr=new k,wl=class extends Un{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new wt,this.projectionMatrix=new wt,this.projectionMatrixInverse=new wt,this.coordinateSystem=zi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(hh,fh,yr),yr.x===1&&yr.y===1&&yr.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(hh,fh,yr.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(hh,fh,yr),yr.x===1&&yr.y===1&&yr.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(hh,fh,yr.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},gs=new k,Km=new Ee,Ym=new Ee,si=class extends wl{constructor(e=50,t=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Sh*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Ju*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Sh*2*Math.atan(Math.tan(Ju*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){gs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(gs.x,gs.y).multiplyScalar(-e/gs.z),gs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(gs.x,gs.y).multiplyScalar(-e/gs.z)}getViewSize(e,t){return this.getViewBounds(e,Km,Ym),t.subVectors(Ym,Km)}setViewOffset(e,t,i,r,s,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Ju*.5*this.fov)/this.zoom,i=2*t,r=this.aspect*i,s=-.5*r,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;s+=o.offsetX*r/l,t-=o.offsetY*i/c,r*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(s+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Id=class extends El{constructor(){super(new si(90,1,.5,500)),this.isPointLightShadow=!0}},Gi=class extends ea{constructor(e,t,i=0,r=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=r,this.shadow=new Id}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},ro=class extends wl{constructor(e=-1,t=1,i=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=i-e,o=i+e,a=r+t,l=r-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,o=s+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},kd=class extends El{constructor(){super(new ro(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Tl=class extends ea{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Un.DEFAULT_UP),this.updateMatrix(),this.target=new Un,this.shadow=new kd}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Oo=-90,Bo=1,ta=class extends Un{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new si(Oo,Bo,e,t);r.layers=this.layers,this.add(r);let s=new si(Oo,Bo,e,t);s.layers=this.layers,this.add(s);let o=new si(Oo,Bo,e,t);o.layers=this.layers,this.add(o);let a=new si(Oo,Bo,e,t);a.layers=this.layers,this.add(a);let l=new si(Oo,Bo,e,t);l.layers=this.layers,this.add(l);let c=new si(Oo,Bo,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,r,s,o,a,l]=t;for(let c of t)this.remove(c);if(e===zi)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Go)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,o,a,l,c,h]=this.children,f=e.getRenderTarget(),u=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(i,0,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(i,1,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=x,e.setRenderTarget(i,5,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(f,u,d),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Xh=class extends si{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Al=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=uM.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function uM(){this._document.hidden===!1&&this.reset()}var ip="\\\\[\\\\]\\\\.:\\\\/",dM=new RegExp("["+ip+"]","g"),rp="[^"+ip+"]",pM="[^"+ip.replace("\\\\.","")+"]",mM=/((?:WC+[\\/:])*)/.source.replace("WC",rp),gM=/(WCOD+)?/.source.replace("WCOD",pM),xM=/(?:\\.(WC+)(?:\\[(.+)\\])?)?/.source.replace("WC",rp),yM=/\\.(WC+)(?:\\[(.+)\\])?/.source.replace("WC",rp),vM=new RegExp("^"+mM+gM+xM+yM+"$"),MM=["material","materials","bones","map"],Dd=class{constructor(e,t,i){let r=i||fn.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,r=this._bindings[i];r!==void 0&&r.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=i.length;r!==s;++r)i[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},fn=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\\s/g,"_").replace(dM,"")}static parseTrackName(e){let t=vM.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=i.nodeName&&i.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=i.nodeName.substring(r+1);MM.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,r),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},r=i(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)e[t++]=i[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,r=t.propertyName,s=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){dt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){ut("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ut("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ut("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ut("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ut("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ut("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){ut("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[r];if(o===void 0){let c=t.nodeName;ut("PropertyBinding: Trying to update property for track: "+c+"."+r+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){ut("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ut("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};fn.Composite=Dd;fn.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};fn.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};fn.prototype.GetterByBindingType=[fn.prototype._getValue_direct,fn.prototype._getValue_array,fn.prototype._getValue_arrayElement,fn.prototype._getValue_toArray];fn.prototype.SetterByBindingTypeAndVersioning=[[fn.prototype._setValue_direct,fn.prototype._setValue_direct_setNeedsUpdate,fn.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[fn.prototype._setValue_array,fn.prototype._setValue_array_setNeedsUpdate,fn.prototype._setValue_array_setMatrixWorldNeedsUpdate],[fn.prototype._setValue_arrayElement,fn.prototype._setValue_arrayElement_setNeedsUpdate,fn.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[fn.prototype._setValue_fromArray,fn.prototype._setValue_fromArray_setNeedsUpdate,fn.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var YT=new Float32Array(1);var Qm=new wt,so=class{constructor(e,t,i=0,r=1/0){this.ray=new al(e,t),this.near=i,this.far=r,this.camera=null,this.layers=new Wo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):ut("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Qm.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Qm),this}intersectObject(e,t=!0,i=[]){return Nd(e,this,i,t),i.sort(Jm),i}intersectObjects(e,t=!0,i=[]){for(let r=0,s=e.length;r<s;r++)Nd(e[r],this,i,t);return i.sort(Jm),i}};function Jm(n,e){return n.distance-e.distance}function Nd(n,e,t,i){let r=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(r=!1),r===!0&&i===!0){let s=n.children;for(let o=0,a=s.length;o<a;o++)Nd(s[o],e,t,!0)}}var hp=class hp{constructor(e,t,i,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,r){let s=this.elements;return s[0]=e,s[2]=t,s[1]=i,s[3]=r,this}};hp.prototype.isMatrix2=!0;var Ud=hp;function sp(n,e,t,i){let r=_M(i);switch(t){case Zd:return n*e;case nf:return n*e/r.components*r.byteLength;case rf:return n*e/r.components*r.byteLength;case Es:return n*e*2/r.components*r.byteLength;case sf:return n*e*2/r.components*r.byteLength;case Kd:return n*e*3/r.components*r.byteLength;case Ii:return n*e*4/r.components*r.byteLength;case of:return n*e*4/r.components*r.byteLength;case Fl:case Ol:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Bl:case zl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case lf:case hf:return Math.max(n,16)*Math.max(e,8)/4;case af:case cf:return Math.max(n,8)*Math.max(e,8)/2;case ff:case uf:case pf:case mf:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case df:case Hl:case gf:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case xf:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case yf:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case vf:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Mf:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case _f:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case bf:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Sf:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Ef:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case wf:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Tf:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Af:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Rf:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Cf:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Pf:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Lf:case If:case kf:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Df:case Nf:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Gl:case Uf:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(\`Unable to determine texture byte length for \${t} format.\`)}function _M(n){switch(n){case ai:case Vd:return{byteLength:1,components:1};case sa:case Wd:case Wn:return{byteLength:2,components:1};case ef:case tf:return{byteLength:2,components:4};case sr:case jh:case Vi:return{byteLength:4,components:1};case Xd:case qd:return{byteLength:4,components:3}}throw new Error(\`THREE.TextureUtils: Unknown texture type \${n}.\`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof We<"u"&&(We.__THREE__?dt("WARNING: Multiple instances of Three.js being imported."):We.__THREE__="187");function c1(){let n=null,e=!1,t=null,i=null;function r(s,o){i=n.requestAnimationFrame(r),t(s,o)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(r),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function AM(n){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,f=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:f}}function i(a,l,c){let h=l.array,f=l.updateRanges;if(n.bindBuffer(c,a),f.length===0)n.bufferSubData(c,0,h);else{f.sort((d,g)=>d.start-g.start);let u=0;for(let d=1;d<f.length;d++){let g=f[u],x=f[d];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++u,f[u]=x)}f.length=u+1;for(let d=0,g=f.length;d<g;d++){let x=f[d];n.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(n.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:r,remove:s,update:o}}var RM=\`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif\`,CM=\`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif\`,PM=\`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif\`,LM=\`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif\`,IM=\`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif\`,kM=\`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif\`,DM=\`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif\`,NM=\`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif\`,UM=\`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif\`,FM=\`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif\`,OM=\`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif\`,BM=\`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif\`,zM=\`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated\`,HM=\`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif\`,GM=\`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif\`,$M=\`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif\`,VM=\`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif\`,WM=\`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif\`,XM=\`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif\`,qM=\`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif\`,ZM=\`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif\`,KM=\`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif\`,YM=\`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif\`,QM=\`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated\`,JM=\`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif\`,jM=\`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif\`,e_=\`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif\`,t_=\`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif\`,n_=\`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif\`,i_="gl_FragColor = linearToOutputTexel( gl_FragColor );",r_=\`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}\`,s_=\`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif\`,o_=\`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif\`,a_=\`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif\`,l_=\`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif\`,c_=\`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif\`,h_=\`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif\`,f_=\`#ifdef USE_FOG
	varying float vFogDepth;
#endif\`,u_=\`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif\`,d_=\`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif\`,p_=\`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}\`,m_=\`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif\`,g_=\`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;\`,x_=\`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert\`,y_=\`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>\`,v_=\`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif\`,M_=\`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;\`,__=\`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon\`,b_=\`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;\`,S_=\`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong\`,E_=\`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif\`,w_=\`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}\`,T_=\`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif\`,A_=\`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif\`,R_=\`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif\`,C_=\`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif\`,P_=\`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif\`,L_=\`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif\`,I_=\`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif\`,k_=\`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif\`,D_=\`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif\`,N_=\`#ifdef USE_MAP
	uniform sampler2D map;
#endif\`,U_=\`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif\`,F_=\`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif\`,O_=\`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif\`,B_=\`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif\`,z_=\`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif\`,H_=\`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif\`,G_=\`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif\`,$_=\`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif\`,V_=\`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif\`,W_=\`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;\`,X_=\`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif\`,q_=\`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif\`,Z_=\`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif\`,K_=\`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif\`,Y_=\`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif\`,Q_=\`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif\`,J_=\`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif\`,j_=\`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif\`,eb=\`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif\`,tb=\`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );\`,nb=\`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}\`,ib=\`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif\`,rb=\`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;\`,sb=\`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif\`,ob=\`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif\`,ab=\`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif\`,lb=\`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif\`,cb=\`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif\`,hb=\`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif\`,fb=\`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif\`,ub=\`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}\`,db=\`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif\`,pb=\`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif\`,mb=\`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif\`,gb=\`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif\`,xb=\`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif\`,yb=\`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif\`,vb=\`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif\`,Mb=\`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }\`,_b=\`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif\`,bb=\`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif\`,Sb=\`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif\`,Eb=\`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif\`,wb=\`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif\`,Tb=\`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif\`,Ab=\`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}\`,Rb=\`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}\`,Cb=\`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}\`,Pb=\`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}\`,Lb=\`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}\`,Ib=\`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}\`,kb=\`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}\`,Db=\`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}\`,Nb=\`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}\`,Ub=\`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}\`,Fb=\`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}\`,Ob=\`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}\`,Bb=\`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}\`,zb=\`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}\`,Hb=\`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}\`,Gb=\`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,$b=\`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}\`,Vb=\`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,Wb=\`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}\`,Xb=\`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,qb=\`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}\`,Zb=\`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}\`,Kb=\`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}\`,Yb=\`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,Qb=\`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}\`,Jb=\`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,jb=\`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}\`,eS=\`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,tS=\`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}\`,nS=\`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}\`,iS=\`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}\`,rS=\`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}\`,sS=\`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}\`,oS=\`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}\`,It={alphahash_fragment:RM,alphahash_pars_fragment:CM,alphamap_fragment:PM,alphamap_pars_fragment:LM,alphatest_fragment:IM,alphatest_pars_fragment:kM,aomap_fragment:DM,aomap_pars_fragment:NM,batching_pars_vertex:UM,batching_vertex:FM,begin_vertex:OM,beginnormal_vertex:BM,bsdfs:zM,iridescence_fragment:HM,bumpmap_pars_fragment:GM,clipping_planes_fragment:$M,clipping_planes_pars_fragment:VM,clipping_planes_pars_vertex:WM,clipping_planes_vertex:XM,color_fragment:qM,color_pars_fragment:ZM,color_pars_vertex:KM,color_vertex:YM,common:QM,defaultnormal_vertex:JM,displacementmap_pars_vertex:jM,displacementmap_vertex:e_,emissivemap_fragment:t_,emissivemap_pars_fragment:n_,colorspace_fragment:i_,colorspace_pars_fragment:r_,envmap_fragment:s_,envmap_common_pars_fragment:o_,envmap_pars_fragment:a_,envmap_pars_vertex:l_,envmap_physical_pars_fragment:v_,envmap_vertex:c_,fog_vertex:h_,fog_pars_vertex:f_,fog_fragment:u_,fog_pars_fragment:d_,gradientmap_pars_fragment:p_,lightmap_pars_fragment:m_,lights_lambert_fragment:g_,lights_lambert_pars_fragment:x_,lights_pars_begin:y_,lights_toon_fragment:M_,lights_toon_pars_fragment:__,lights_phong_fragment:b_,lights_phong_pars_fragment:S_,lights_physical_fragment:E_,lights_physical_pars_fragment:w_,lights_fragment_begin:T_,lights_fragment_maps:A_,lights_fragment_end:R_,lightprobes_pars_fragment:C_,logdepthbuf_fragment:P_,logdepthbuf_pars_fragment:L_,logdepthbuf_pars_vertex:I_,logdepthbuf_vertex:k_,map_fragment:D_,map_pars_fragment:N_,map_particle_fragment:U_,map_particle_pars_fragment:F_,metalnessmap_fragment:O_,metalnessmap_pars_fragment:B_,morphinstance_vertex:z_,morphcolor_vertex:H_,morphnormal_vertex:G_,morphtarget_pars_vertex:$_,morphtarget_vertex:V_,normal_fragment_begin:W_,normal_fragment_maps:X_,normal_pars_fragment:q_,normal_pars_vertex:Z_,normal_vertex:K_,normalmap_pars_fragment:Y_,clearcoat_normal_fragment_begin:Q_,clearcoat_normal_fragment_maps:J_,clearcoat_pars_fragment:j_,iridescence_pars_fragment:eb,opaque_fragment:tb,packing:nb,premultiplied_alpha_fragment:ib,project_vertex:rb,dithering_fragment:sb,dithering_pars_fragment:ob,roughnessmap_fragment:ab,roughnessmap_pars_fragment:lb,shadowmap_pars_fragment:cb,shadowmap_pars_vertex:hb,shadowmap_vertex:fb,shadowmask_pars_fragment:ub,skinbase_vertex:db,skinning_pars_vertex:pb,skinning_vertex:mb,skinnormal_vertex:gb,specularmap_fragment:xb,specularmap_pars_fragment:yb,tonemapping_fragment:vb,tonemapping_pars_fragment:Mb,transmission_fragment:_b,transmission_pars_fragment:bb,uv_pars_fragment:Sb,uv_pars_vertex:Eb,uv_vertex:wb,worldpos_vertex:Tb,background_vert:Ab,background_frag:Rb,backgroundCube_vert:Cb,backgroundCube_frag:Pb,cube_vert:Lb,cube_frag:Ib,depth_vert:kb,depth_frag:Db,distance_vert:Nb,distance_frag:Ub,equirect_vert:Fb,equirect_frag:Ob,linedashed_vert:Bb,linedashed_frag:zb,meshbasic_vert:Hb,meshbasic_frag:Gb,meshlambert_vert:$b,meshlambert_frag:Vb,meshmatcap_vert:Wb,meshmatcap_frag:Xb,meshnormal_vert:qb,meshnormal_frag:Zb,meshphong_vert:Kb,meshphong_frag:Yb,meshphysical_vert:Qb,meshphysical_frag:Jb,meshtoon_vert:jb,meshtoon_frag:eS,points_vert:tS,points_frag:nS,shadow_vert:iS,shadow_frag:rS,sprite_vert:sS,sprite_frag:oS},qe={common:{diffuse:{value:new it(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new yt},alphaMap:{value:null},alphaMapTransform:{value:new yt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new yt}},envmap:{envMap:{value:null},envMapRotation:{value:new yt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new yt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new yt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new yt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new yt},normalScale:{value:new Ee(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new yt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new yt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new yt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new yt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new it(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new it(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new yt},alphaTest:{value:0},uvTransform:{value:new yt}},sprite:{diffuse:{value:new it(16777215)},opacity:{value:1},center:{value:new Ee(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new yt},alphaMap:{value:null},alphaMapTransform:{value:new yt},alphaTest:{value:0}}},wr={basic:{uniforms:li([qe.common,qe.specularmap,qe.envmap,qe.aomap,qe.lightmap,qe.fog]),vertexShader:It.meshbasic_vert,fragmentShader:It.meshbasic_frag},lambert:{uniforms:li([qe.common,qe.specularmap,qe.envmap,qe.aomap,qe.lightmap,qe.emissivemap,qe.bumpmap,qe.normalmap,qe.displacementmap,qe.fog,qe.lights,{emissive:{value:new it(0)},envMapIntensity:{value:1}}]),vertexShader:It.meshlambert_vert,fragmentShader:It.meshlambert_frag},phong:{uniforms:li([qe.common,qe.specularmap,qe.envmap,qe.aomap,qe.lightmap,qe.emissivemap,qe.bumpmap,qe.normalmap,qe.displacementmap,qe.fog,qe.lights,{emissive:{value:new it(0)},specular:{value:new it(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:It.meshphong_vert,fragmentShader:It.meshphong_frag},standard:{uniforms:li([qe.common,qe.envmap,qe.aomap,qe.lightmap,qe.emissivemap,qe.bumpmap,qe.normalmap,qe.displacementmap,qe.roughnessmap,qe.metalnessmap,qe.fog,qe.lights,{emissive:{value:new it(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:It.meshphysical_vert,fragmentShader:It.meshphysical_frag},toon:{uniforms:li([qe.common,qe.aomap,qe.lightmap,qe.emissivemap,qe.bumpmap,qe.normalmap,qe.displacementmap,qe.gradientmap,qe.fog,qe.lights,{emissive:{value:new it(0)}}]),vertexShader:It.meshtoon_vert,fragmentShader:It.meshtoon_frag},matcap:{uniforms:li([qe.common,qe.bumpmap,qe.normalmap,qe.displacementmap,qe.fog,{matcap:{value:null}}]),vertexShader:It.meshmatcap_vert,fragmentShader:It.meshmatcap_frag},points:{uniforms:li([qe.points,qe.fog]),vertexShader:It.points_vert,fragmentShader:It.points_frag},dashed:{uniforms:li([qe.common,qe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:It.linedashed_vert,fragmentShader:It.linedashed_frag},depth:{uniforms:li([qe.common,qe.displacementmap]),vertexShader:It.depth_vert,fragmentShader:It.depth_frag},normal:{uniforms:li([qe.common,qe.bumpmap,qe.normalmap,qe.displacementmap,{opacity:{value:1}}]),vertexShader:It.meshnormal_vert,fragmentShader:It.meshnormal_frag},sprite:{uniforms:li([qe.sprite,qe.fog]),vertexShader:It.sprite_vert,fragmentShader:It.sprite_frag},background:{uniforms:{uvTransform:{value:new yt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:It.background_vert,fragmentShader:It.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new yt}},vertexShader:It.backgroundCube_vert,fragmentShader:It.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:It.cube_vert,fragmentShader:It.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:It.equirect_vert,fragmentShader:It.equirect_frag},distance:{uniforms:li([qe.common,qe.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:It.distance_vert,fragmentShader:It.distance_frag},shadow:{uniforms:li([qe.lights,qe.fog,{color:{value:new it(0)},opacity:{value:1}}]),vertexShader:It.shadow_vert,fragmentShader:It.shadow_frag}};wr.physical={uniforms:li([wr.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new yt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new yt},clearcoatNormalScale:{value:new Ee(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new yt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new yt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new yt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new yt},sheen:{value:0},sheenColor:{value:new it(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new yt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new yt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new yt},transmissionSamplerSize:{value:new Ee},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new yt},attenuationDistance:{value:0},attenuationColor:{value:new it(0)},specularColor:{value:new it(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new yt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new yt},anisotropyVector:{value:new Ee},anisotropyMap:{value:null},anisotropyMapTransform:{value:new yt}}]),vertexShader:It.meshphysical_vert,fragmentShader:It.meshphysical_frag};var Of={r:0,b:0,g:0},aS=new wt,h1=new yt;h1.set(-1,0,0,0,1,0,0,0,1);function lS(n,e,t,i,r,s){let o=new it(0),a=r===!0?0:1,l,c,h=null,f=0,u=null;function d(v){let _=v.isScene===!0?v.background:null;if(_&&_.isTexture){let M=v.backgroundBlurriness>0;_=e.get(_,M)}return _}function g(v){let _=!1,M=d(v);M===null?p(o,a):M&&M.isColor&&(p(M,1),_=!0);let T=n.xr.getEnvironmentBlendMode();T==="additive"?t.buffers.color.setClear(0,0,0,1,s):T==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(n.autoClear||_)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function x(v,_){let M=d(_);M&&M.isCubeTexture?(c===void 0&&(c=new ye(new xe(1,1,1),new On({name:"BackgroundCubeMaterial",uniforms:ho(wr.backgroundCube.uniforms),vertexShader:wr.backgroundCube.vertexShader,fragmentShader:wr.backgroundCube.fragmentShader,side:_n,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(T,w,y){this.matrixWorld.copyPosition(y.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(aS.makeRotationFromEuler(_.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(h1),c.material.toneMapped=Dt.getTransfer(M.colorSpace)!==Wt,(h!==M||f!==M.version||u!==n.toneMapping)&&(c.material.needsUpdate=!0,h=M,f=M.version,u=n.toneMapping),c.layers.enableAll(),v.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new ye(new ln(2,2),new On({name:"BackgroundMaterial",uniforms:ho(wr.background.uniforms),vertexShader:wr.background.vertexShader,fragmentShader:wr.background.fragmentShader,side:Ss,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,l.material.toneMapped=Dt.getTransfer(M.colorSpace)!==Wt,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||f!==M.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,h=M,f=M.version,u=n.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function p(v,_){v.getRGB(Of,np(n)),t.buffers.color.setClear(Of.r,Of.g,Of.b,_,s)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(v,_=1){o.set(v),a=_,p(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(v){a=v,p(o,a)},render:g,addToRenderList:x,dispose:m}}function cS(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=u(null),s=r,o=!1;function a(L,O,V,N,X){let j=!1,q=f(L,N,V,O);s!==q&&(s=q,c(s.object)),j=d(L,N,V,X),j&&g(L,N,V,X),X!==null&&e.update(X,n.ELEMENT_ARRAY_BUFFER),(j||o)&&(o=!1,M(L,O,V,N),X!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(X).buffer))}function l(){return n.createVertexArray()}function c(L){return n.bindVertexArray(L)}function h(L){return n.deleteVertexArray(L)}function f(L,O,V,N){let X=N.wireframe===!0,j=i[O.id];j===void 0&&(j={},i[O.id]=j);let q=L.isInstancedMesh===!0?L.id:0,Me=j[q];Me===void 0&&(Me={},j[q]=Me);let Z=Me[V.id];Z===void 0&&(Z={},Me[V.id]=Z);let ie=Z[X];return ie===void 0&&(ie=u(l()),Z[X]=ie),ie}function u(L){let O=[],V=[],N=[];for(let X=0;X<t;X++)O[X]=0,V[X]=0,N[X]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:V,attributeDivisors:N,object:L,attributes:{},index:null}}function d(L,O,V,N){let X=s.attributes,j=O.attributes,q=0,Me=V.getAttributes();for(let Z in Me)if(Me[Z].location>=0){let ae=X[Z],Ie=j[Z];if(Ie===void 0&&(Z==="instanceMatrix"&&L.instanceMatrix&&(Ie=L.instanceMatrix),Z==="instanceColor"&&L.instanceColor&&(Ie=L.instanceColor)),ae===void 0||ae.attribute!==Ie||Ie&&ae.data!==Ie.data)return!0;q++}return s.attributesNum!==q||s.index!==N}function g(L,O,V,N){let X={},j=O.attributes,q=0,Me=V.getAttributes();for(let Z in Me)if(Me[Z].location>=0){let ae=j[Z];ae===void 0&&(Z==="instanceMatrix"&&L.instanceMatrix&&(ae=L.instanceMatrix),Z==="instanceColor"&&L.instanceColor&&(ae=L.instanceColor));let Ie={};Ie.attribute=ae,ae&&ae.data&&(Ie.data=ae.data),X[Z]=Ie,q++}s.attributes=X,s.attributesNum=q,s.index=N}function x(){let L=s.newAttributes;for(let O=0,V=L.length;O<V;O++)L[O]=0}function p(L){m(L,0)}function m(L,O){let V=s.newAttributes,N=s.enabledAttributes,X=s.attributeDivisors;V[L]=1,N[L]===0&&(n.enableVertexAttribArray(L),N[L]=1),X[L]!==O&&(n.vertexAttribDivisor(L,O),X[L]=O)}function v(){let L=s.newAttributes,O=s.enabledAttributes;for(let V=0,N=O.length;V<N;V++)O[V]!==L[V]&&(n.disableVertexAttribArray(V),O[V]=0)}function _(L,O,V,N,X,j,q){q===!0?n.vertexAttribIPointer(L,O,V,X,j):n.vertexAttribPointer(L,O,V,N,X,j)}function M(L,O,V,N){x();let X=N.attributes,j=V.getAttributes(),q=O.defaultAttributeValues;for(let Me in j){let Z=j[Me];if(Z.location>=0){let ie=X[Me];if(ie===void 0&&(Me==="instanceMatrix"&&L.instanceMatrix&&(ie=L.instanceMatrix),Me==="instanceColor"&&L.instanceColor&&(ie=L.instanceColor)),ie!==void 0){let ae=ie.normalized,Ie=ie.itemSize,z=e.get(ie);if(z===void 0)continue;let C=z.buffer,H=z.type,G=z.bytesPerElement,$=H===n.INT||H===n.UNSIGNED_INT||ie.gpuType===jh;if(ie.isInterleavedBufferAttribute){let W=ie.data,pe=W.isInterleavedBuffer===!0?W.stride:W.itemSize,Qe=ie.offset;if(W.isInstancedInterleavedBuffer||W.isInstancedBufferAttribute){for(let be=0;be<Z.locationSize;be++)m(Z.location+be,W.meshPerAttribute);L.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let be=0;be<Z.locationSize;be++)p(Z.location+be);n.bindBuffer(n.ARRAY_BUFFER,C);for(let be=0;be<Z.locationSize;be++)_(Z.location+be,Ie/Z.locationSize,H,ae,pe*G,(Qe+Ie/Z.locationSize*be)*G,$)}else{if(ie.isInstancedBufferAttribute){for(let W=0;W<Z.locationSize;W++)m(Z.location+W,ie.meshPerAttribute);L.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let W=0;W<Z.locationSize;W++)p(Z.location+W);n.bindBuffer(n.ARRAY_BUFFER,C);for(let W=0;W<Z.locationSize;W++)_(Z.location+W,Ie/Z.locationSize,H,ae,Ie*G,Ie/Z.locationSize*W*G,$)}}else if(q!==void 0){let ae=q[Me];if(ae!==void 0)switch(ae.length){case 2:n.vertexAttrib2fv(Z.location,ae);break;case 3:n.vertexAttrib3fv(Z.location,ae);break;case 4:n.vertexAttrib4fv(Z.location,ae);break;default:n.vertexAttrib1fv(Z.location,ae)}}}}v()}function T(){P();for(let L in i){let O=i[L];for(let V in O){let N=O[V];for(let X in N){let j=N[X];for(let q in j)h(j[q].object),delete j[q];delete N[X]}}delete i[L]}}function w(L){if(i[L.id]===void 0)return;let O=i[L.id];for(let V in O){let N=O[V];for(let X in N){let j=N[X];for(let q in j)h(j[q].object),delete j[q];delete N[X]}}delete i[L.id]}function y(L){for(let O in i){let V=i[O];for(let N in V){let X=V[N];if(X[L.id]===void 0)continue;let j=X[L.id];for(let q in j)h(j[q].object),delete j[q];delete X[L.id]}}}function S(L){for(let O in i){let V=i[O],N=L.isInstancedMesh===!0?L.id:0,X=V[N];if(X!==void 0){for(let j in X){let q=X[j];for(let Me in q)h(q[Me].object),delete q[Me];delete X[j]}delete V[N],Object.keys(V).length===0&&delete i[O]}}}function P(){A(),o=!0,s!==r&&(s=r,c(s.object))}function A(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:P,resetDefaultState:A,dispose:T,releaseStatesOfGeometry:w,releaseStatesOfObject:S,releaseStatesOfProgram:y,initAttributes:x,enableAttribute:p,disableUnusedAttributes:v}}function hS(n,e,t){let i;function r(l){i=l}function s(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function o(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let u=0;for(let d=0;d<h;d++)u+=c[d];t.update(u,i,1)}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a}function fS(n,e,t,i){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){let y=e.get("EXT_texture_filter_anisotropic");r=n.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(y){return!(y!==Ii&&i.convert(y)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(y){let S=y===Wn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(y!==ai&&y!==Vi&&!S&&i.convert(y)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(y){if(y==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(dt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&f===!1;t.reversedDepthBuffer===!0&&f===!1&&dt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&f===!0&&dt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),_=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=n.getParameter(n.MAX_SAMPLES),w=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:v,maxVaryings:_,maxFragmentUniforms:M,maxSamples:T,samples:w}}function uS(n){let e=this,t=null,i=0,r=!1,s=!1,o=new Ri,a=new yt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||i!==0||r;return r=u,i=f.length,d},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(f,u){t=h(f,u,0)},this.setState=function(f,u,d){let g=f.clippingPlanes,x=f.clipIntersection,p=f.clipShadows,m=n.get(f);if(!r||g===null||g.length===0||s&&!p)s?h(null):c();else{let v=s?0:i,_=v*4,M=m.clippingState||null;l.value=M,M=h(g,u,_,d);for(let T=0;T!==_;++T)M[T]=t[T];m.clippingState=M,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(f,u,d,g){let x=f!==null?f.length:0,p=null;if(x!==0){if(p=l.value,g!==!0||p===null){let m=d+x*4,v=u.matrixWorldInverse;a.getNormalMatrix(v),(p===null||p.length<m)&&(p=new Float32Array(m));for(let _=0,M=d;_!==x;++_,M+=4)o.copy(f[_]).applyMatrix4(v,a),o.normal.toArray(p,M),p[M+3]=o.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,p}}var Wl=class extends Dn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},r=[i,i,i,i,i,i];this.texture=new ll(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:\`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			\`,fragmentShader:\`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			\`},r=new xe(5,5,5),s=new On({name:"CubemapFromEquirect",uniforms:ho(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:_n,blending:Vn});s.uniforms.tEquirect.value=t;let o=new ye(r,s),a=t.minFilter;return t.minFilter===jr&&(t.minFilter=pi),new ta(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,r=!0){let s=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,r);e.setRenderTarget(s)}},Gg=256,dS=3,pS=20,f1=256,u1=16,mS=3,gS=new k,xS=new it,la=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ta(1,10,null),this._boxMesh=new ye(new xe(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,r=100,s={}){let{size:o=256,position:a=gS}=s,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let f=l.autoClear,u=l.autoClearColor,d=l.autoClearDepth,g=l.autoClearStencil,x=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(e.background=l.getClearColor(xS));let p=new ta(i,r,h);return p.position.copy(a),p.update(l,e),l.autoClear=f,l.autoClearColor=u,l.autoClearDepth=d,l.autoClearStencil=g,e.background=x,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Wg(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Vg(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Gg,Lg(e))}_fromTexture(e,t){e.mapping===co||e.mapping===ra?this._setSize(e.image.length===0?Gg:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=$g(e,!1,!1),i=Math.log2(e)-dS;for(let r=0;r<=i;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=$g(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let r=this._boxMesh,s=this._cubeCamera;r.material=i,s.renderTarget=e,s.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),s.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===co||e.mapping===ra?(this._cubemapMaterial===null&&(this._cubemapMaterial=Wg()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Vg()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=yS(),this._integrationMaterial=vS());let t=this._cubeSize,i=e.texture.mipmaps.length-1,r=this._ggxMaterial.uniforms;r.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(t/u1);for(let o=0;o<=i;o++){let a=n.lodToRoughness(o,i);if(o>i-mS)s.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(f1*Math.pow(a,4)))+.5:0;r.roughness.value=a,r.lodBias.value=l,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=MS());let i=this._blurMaterial,r=i.uniforms,s=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=s.texture,this._renderCube(e,0,i),r.envMap.value=e.texture,this._renderCube(s,0,i)}};function $g(n,e,t){return new Wl(n,{minFilter:jr,generateMipmaps:e,type:Wn,colorSpace:Qa,depthBuffer:t})}function Xl(n,e,t){return new On({name:n,uniforms:e,vertexShader:It.cube_vert,fragmentShader:t,side:_n,blending:Vn,depthTest:!1,depthWrite:!1})}function yS(){return Xl("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},\`

		#define GGX_SAMPLES \${f1}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	\`)}function vS(){return Xl("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:u1}},\`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	\`)}function MS(){return Xl("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},\`

		#define SAMPLES \${pS}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	\`)}function Vg(){return Xl("PMREMEquirectangularToCubemap",{envMap:{value:null}},\`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	\`)}function Wg(){return Xl("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},\`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	\`)}function _S(n){let e=new WeakMap,t=new WeakMap,i=null;function r(u,d=!1){return u==null?null:d?o(u):s(u)}function s(u){if(u&&u.isTexture){let d=u.mapping;if(d===Yh||d===Qh)if(e.has(u)){let g=e.get(u).texture;return a(g,u.mapping)}else{let g=u.image;if(g&&g.height>0){let x=new Wl(g.height);return x.fromEquirectangularTexture(n,u),e.set(u,x),u.addEventListener("dispose",c),a(x.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let d=u.mapping,g=d===Yh||d===Qh,x=d===co||d===ra;if(g||x){let p=t.get(u),m=p!==void 0?p.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return i===null&&(i=new la(n)),p=g?i.fromEquirectangular(u,p):i.fromCubemap(u,p),p.texture.pmremVersion=u.pmremVersion,t.set(u,p),p.texture;if(p!==void 0)return p.texture;{let v=u.image;return g&&v&&v.height>0||x&&v&&l(v)?(i===null&&(i=new la(n)),p=g?i.fromEquirectangular(u):i.fromCubemap(u),p.texture.pmremVersion=u.pmremVersion,t.set(u,p),u.addEventListener("dispose",h),p.texture):null}}}return u}function a(u,d){return d===Yh?u.mapping=co:d===Qh&&(u.mapping=ra),u}function l(u){let d=0,g=6;for(let x=0;x<g;x++)u[x]!==void 0&&d++;return d===g}function c(u){let d=u.target;d.removeEventListener("dispose",c);let g=e.get(d);g!==void 0&&(e.delete(d),g.dispose())}function h(u){let d=u.target;d.removeEventListener("dispose",h);let g=t.get(d);g!==void 0&&(t.delete(d),g.dispose())}function f(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:r,dispose:f}}function bS(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let r=n.getExtension(i);return e[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let r=t(i);return r===null&&to("WebGLRenderer: "+i+" extension not supported."),r}}}function SS(n,e,t,i){let r={},s=new WeakMap,o=new FinalizationRegistry(g=>delete r[g]);function a(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(let p in g.attributes)e.remove(g.attributes[p]);g.removeEventListener("dispose",a),delete r[g.id],o.unregister(g);let x=s.get(g);x&&(e.remove(x),s.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,x){return r[x.id]!==void 0||(x.addEventListener("dispose",a),r[x.id]=new WeakRef(x),o.register(x,x.id,x),t.memory.geometries++),x}function h(g){let x=g.attributes;for(let p in x)e.update(x[p],n.ARRAY_BUFFER)}function f(g){let x=g.index,p=g.attributes.position,m=0;if(p===void 0)return;let v=x!==null?x.array.length:p.array.length/3-1,_=p.count>=65535?rl:il,M=new _(Math.ceil(v/3)*6,1),T=M.array;if(x!==null){let y=x.array;m=x.version;for(let S=0,P=0;S<v;S+=3){let A=y[S+0],L=y[S+1],O=y[S+2];T[P++]=A,T[P++]=L,T[P++]=L,T[P++]=O,T[P++]=O,T[P++]=A}}else{m=p.version;for(let y=0,S=0;y<v;y+=3){let P=y+0,A=y+1,L=y+2;T[S++]=P,T[S++]=A,T[S++]=A,T[S++]=L,T[S++]=L,T[S++]=P}}M.version=m;let w=s.get(g);w&&e.remove(w),s.set(g,M)}function u(g){let x=s.get(g);if(x){let p=g.index;p!==null&&x.version<p.version&&f(g)}else f(g);return s.get(g)}function d(){for(let g in r){let x=r[g].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:u,dispose:d}}function ES(n,e,t){let i;function r(f){i=f}let s,o;function a(f){s=f.type,o=f.bytesPerElement}function l(f,u){n.drawElements(i,u,s,f*o),t.update(u,i,1)}function c(f,u,d){d!==0&&(n.drawElementsInstanced(i,u,s,f*o,d),t.update(u,i,d))}function h(f,u,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,s,f,0,d);let x=0;for(let p=0;p<d;p++)x+=u[p];t.update(x,i,1)}this.setMode=r,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function wS(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(s/3);break;case n.LINES:t.lines+=a*(s/2);break;case n.LINE_STRIP:t.lines+=a*(s-1);break;case n.LINE_LOOP:t.lines+=a*s;break;case n.POINTS:t.points+=a*s;break;default:ut("WebGLInfo: Unknown draw mode:",o);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:i}}function TS(n,e,t){let i=new WeakMap,r=new dn;function s(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=h!==void 0?h.length:0,u=i.get(a);if(u===void 0||u.count!==f){let P=function(){y.dispose(),i.delete(a),a.removeEventListener("dispose",P)};u!==void 0&&u.texture.dispose();let d=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],_=0;d===!0&&(_=1),g===!0&&(_=2),x===!0&&(_=3);let M=a.attributes.position.count*_,T=1;M>e.maxTextureSize&&(T=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let w=new Float32Array(M*T*4*f),y=new tl(w,M,T,f);y.type=Vi,y.needsUpdate=!0;let S=_*4;for(let A=0;A<f;A++){let L=p[A],O=m[A],V=v[A],N=M*T*4*A;for(let X=0;X<L.count;X++){let j=X*S;d===!0&&(r.fromBufferAttribute(L,X),w[N+j+0]=r.x,w[N+j+1]=r.y,w[N+j+2]=r.z,w[N+j+3]=0),g===!0&&(r.fromBufferAttribute(O,X),w[N+j+4]=r.x,w[N+j+5]=r.y,w[N+j+6]=r.z,w[N+j+7]=0),x===!0&&(r.fromBufferAttribute(V,X),w[N+j+8]=r.x,w[N+j+9]=r.y,w[N+j+10]=r.z,w[N+j+11]=V.itemSize===4?r.w:1)}}u={count:f,texture:y,size:new Ee(M,T)},i.set(a,u),a.addEventListener("dispose",P)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let g=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:s}}function AS(n,e,t,i,r){let s=new WeakMap;function o(c){let h=r.render.frame,f=c.geometry,u=e.get(c,f);if(s.get(u)!==h&&(e.update(u),s.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==h&&(d.update(),s.set(d,h))}return u}function a(){s=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var RS={[Pl]:"LINEAR_TONE_MAPPING",[Ll]:"REINHARD_TONE_MAPPING",[Il]:"CINEON_TONE_MAPPING",[lo]:"ACES_FILMIC_TONE_MAPPING",[Dl]:"AGX_TONE_MAPPING",[Nl]:"NEUTRAL_TONE_MAPPING",[kl]:"CUSTOM_TONE_MAPPING"};function CS(n,e,t,i,r,s){let o=new Dn(e,t,{type:n,depthBuffer:r,stencilBuffer:s,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new Fn;h.setAttribute("position",new $t([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new $t([0,2,0,0,2,0],2));let f=new Jo({uniforms:{tDiffuse:{value:null}},vertexShader:\`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}\`,fragmentShader:\`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}\`,depthTest:!1,depthWrite:!1}),u=new ye(h,f),d=new ro(-1,1,1,-1,0,1),g=null,x=null,p=!1,m,v=null,_=[],M=!1;this.setSize=function(T,w){o.setSize(T,w),a!==null&&a.setSize(T,w),l!==null&&l.setSize(T,w);for(let y=0;y<_.length;y++){let S=_[y];S.setSize&&S.setSize(T,w)}},this.setEffects=function(T){_=T,M=_.length>0&&_[0].isRenderPass===!0;let w=o.width,y=o.height;_.length>0&&a===null&&(a=new Dn(w,y,{type:Wn,depthBuffer:!1,stencilBuffer:!1}),l=new Dn(w,y,{type:Wn,depthBuffer:!1,stencilBuffer:!1}));let S=r===!0&&_.some(P=>P.needsDepthTexture===!0);S!==(o.depthTexture!==null)&&(S===!0&&c===null&&(c=new rr(w,y),s===!0&&(c.format=or,c.type=es)),o.dispose(),o.depthTexture=S?c:null,o.resolveDepthBuffer=S,o.storeMultisampledDepthBuffer=S);for(let P=0;P<_.length;P++){let A=_[P];A.setSize&&A.setSize(w,y),S&&A.needsDepthTexture===!0&&A.setDepthTexture&&A.setDepthTexture(c)}},this.begin=function(T,w){if(p||T.toneMapping===Sr&&_.length===0)return!1;if(v=w,w!==null){let y=w.width,S=w.height;(o.width!==y||o.height!==S)&&this.setSize(y,S)}return M===!1&&T.setRenderTarget(o),m=T.toneMapping,T.toneMapping=Sr,!0},this.hasRenderPass=function(){return M},this.end=function(T,w){T.toneMapping=m,p=!0;let y=o,S=a;for(let P=0;P<_.length;P++){let A=_[P];A.enabled!==!1&&(A.render(T,S,y,w),A.needsSwap!==!1&&(y=S,S=S===a?l:a))}if(g!==T.outputColorSpace||x!==T.toneMapping){g=T.outputColorSpace,x=T.toneMapping,f.defines={},Dt.getTransfer(g)===Wt&&(f.defines.SRGB_TRANSFER="");let P=RS[x];P&&(f.defines[P]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=y.texture,T.setRenderTarget(v),T.render(u,d),v=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),f.dispose()}}var d1=new gi,p1=new rr(1,1),m1=new cl(1),g1=new tl,x1=new Th,y1=new ll,Xg=[],qg=[],Zg=new Float32Array(16),Kg=new Float32Array(9),Yg=new Float32Array(4);function ca(n,e,t){let i=n[0];if(i<=0||i>0)return n;let r=e*t,s=Xg[r];if(s===void 0&&(s=new Float32Array(r),Xg[r]=s),e!==0){i.toArray(s,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(s,a)}return s}function Bn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function zn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Hf(n,e){let t=qg[e];t===void 0&&(t=new Int32Array(e),qg[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function PS(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function LS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bn(t,e))return;n.uniform2fv(this.addr,e),zn(t,e)}}function IS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Bn(t,e))return;n.uniform3fv(this.addr,e),zn(t,e)}}function kS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bn(t,e))return;n.uniform4fv(this.addr,e),zn(t,e)}}function DS(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Bn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),zn(t,e)}else{if(Bn(t,i))return;Yg.set(i),n.uniformMatrix2fv(this.addr,!1,Yg),zn(t,i)}}function NS(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Bn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),zn(t,e)}else{if(Bn(t,i))return;Kg.set(i),n.uniformMatrix3fv(this.addr,!1,Kg),zn(t,i)}}function US(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Bn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),zn(t,e)}else{if(Bn(t,i))return;Zg.set(i),n.uniformMatrix4fv(this.addr,!1,Zg),zn(t,i)}}function FS(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function OS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bn(t,e))return;n.uniform2iv(this.addr,e),zn(t,e)}}function BS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Bn(t,e))return;n.uniform3iv(this.addr,e),zn(t,e)}}function zS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bn(t,e))return;n.uniform4iv(this.addr,e),zn(t,e)}}function HS(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function GS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bn(t,e))return;n.uniform2uiv(this.addr,e),zn(t,e)}}function $S(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Bn(t,e))return;n.uniform3uiv(this.addr,e),zn(t,e)}}function VS(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bn(t,e))return;n.uniform4uiv(this.addr,e),zn(t,e)}}function Gf(n){return n.version===0&&(n.compareFunction=Jd,n.needsUpdate=!0),n}function WS(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?s=Gf(p1):s=d1,t.setTexture2D(e||s,r)}function XS(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(e||x1,r)}function qS(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_CUBE_SHADOW?s=Gf(m1):s=y1,t.setTextureCube(e||s,r)}function ZS(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(e||g1,r)}function KS(n){switch(n){case 5126:return PS;case 35664:return LS;case 35665:return IS;case 35666:return kS;case 35674:return DS;case 35675:return NS;case 35676:return US;case 5124:case 35670:return FS;case 35667:case 35671:return OS;case 35668:case 35672:return BS;case 35669:case 35673:return zS;case 5125:return HS;case 36294:return GS;case 36295:return $S;case 36296:return VS;case 35678:case 36198:case 36298:case 36306:case 35682:return WS;case 35679:case 36299:case 36307:return XS;case 35680:case 36300:case 36308:case 36293:return qS;case 36289:case 36303:case 36311:case 36292:return ZS}}function YS(n,e){n.uniform1fv(this.addr,e)}function QS(n,e){let t=ca(e,this.size,2);n.uniform2fv(this.addr,t)}function JS(n,e){let t=ca(e,this.size,3);n.uniform3fv(this.addr,t)}function jS(n,e){let t=ca(e,this.size,4);n.uniform4fv(this.addr,t)}function e2(n,e){let t=ca(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function t2(n,e){let t=ca(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function n2(n,e){let t=ca(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function i2(n,e){n.uniform1iv(this.addr,e)}function r2(n,e){n.uniform2iv(this.addr,e)}function s2(n,e){n.uniform3iv(this.addr,e)}function o2(n,e){n.uniform4iv(this.addr,e)}function a2(n,e){n.uniform1uiv(this.addr,e)}function l2(n,e){n.uniform2uiv(this.addr,e)}function c2(n,e){n.uniform3uiv(this.addr,e)}function h2(n,e){n.uniform4uiv(this.addr,e)}function f2(n,e,t){let i=this.cache,r=e.length,s=Hf(t,r);Bn(i,s)||(n.uniform1iv(this.addr,s),zn(i,s));let o;this.type===n.SAMPLER_2D_SHADOW?o=Gf(p1):o=d1;for(let a=0;a!==r;++a)t.setTexture2D(e[a]||o,s[a])}function u2(n,e,t){let i=this.cache,r=e.length,s=Hf(t,r);Bn(i,s)||(n.uniform1iv(this.addr,s),zn(i,s));for(let o=0;o!==r;++o)t.setTexture3D(e[o]||x1,s[o])}function d2(n,e,t){let i=this.cache,r=e.length,s=Hf(t,r);Bn(i,s)||(n.uniform1iv(this.addr,s),zn(i,s));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=Gf(m1):o=y1;for(let a=0;a!==r;++a)t.setTextureCube(e[a]||o,s[a])}function p2(n,e,t){let i=this.cache,r=e.length,s=Hf(t,r);Bn(i,s)||(n.uniform1iv(this.addr,s),zn(i,s));for(let o=0;o!==r;++o)t.setTexture2DArray(e[o]||g1,s[o])}function m2(n){switch(n){case 5126:return YS;case 35664:return QS;case 35665:return JS;case 35666:return jS;case 35674:return e2;case 35675:return t2;case 35676:return n2;case 5124:case 35670:return i2;case 35667:case 35671:return r2;case 35668:case 35672:return s2;case 35669:case 35673:return o2;case 5125:return a2;case 36294:return l2;case 36295:return c2;case 36296:return h2;case 35678:case 36198:case 36298:case 36306:case 35682:return f2;case 35679:case 36299:case 36307:return u2;case 35680:case 36300:case 36308:case 36293:return d2;case 36289:case 36303:case 36311:case 36292:return p2}}var dp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=KS(t.type)}},pp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=m2(t.type)}},mp=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let r=this.seq;for(let s=0,o=r.length;s!==o;++s){let a=r[s];a.setValue(e,t[a.id],i)}}},fp=/(\\w+)(\\])?(\\[|\\.)?/g;function Qg(n,e){n.seq.push(e),n.map[e.id]=e}function g2(n,e,t){let i=n.name,r=i.length;for(fp.lastIndex=0;;){let s=fp.exec(i),o=fp.lastIndex,a=s[1],l=s[2]==="]",c=s[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===r){Qg(t,c===void 0?new dp(a,n,e):new pp(a,n,e));break}else{let f=t.map[a];f===void 0&&(f=new mp(a),Qg(t,f)),t=f}}}var aa=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);g2(a,l,this)}let r=[],s=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(o):s.push(o);r.length>0&&(this.seq=r.concat(s))}setValue(e,t,i,r){let s=this.map[t];s!==void 0&&s.setValue(e,i,r)}setOptional(e,t,i){let r=t[i];r!==void 0&&this.setValue(e,i,r)}static upload(e,t,i,r){for(let s=0,o=t.length;s!==o;++s){let a=t[s],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,r)}}static seqWithValue(e,t){let i=[];for(let r=0,s=e.length;r!==s;++r){let o=e[r];o.id in t&&i.push(o)}return i}};function Jg(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var x2=37297,y2=0;function v2(n,e){let t=n.split(\`
\`),i=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let o=r;o<s;o++){let a=o+1;i.push(\`\${a===e?">":" "} \${a}: \${t[o]}\`)}return i.join(\`
\`)}var jg=new yt;function M2(n){Dt._getMatrix(jg,Dt.workingColorSpace,n);let e=\`mat3( \${jg.elements.map(t=>t.toFixed(4))} )\`;switch(Dt.getTransfer(n)){case Ja:return[e,"LinearTransferOETF"];case Wt:return[e,"sRGBTransferOETF"];default:return dt("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function e1(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),s=(n.getShaderInfoLog(e)||"").trim();if(i&&s==="")return"";let o=/ERROR: 0:(\\d+)/.exec(s);if(o){let a=parseInt(o[1]);return t.toUpperCase()+\`

\`+s+\`

\`+v2(n.getShaderSource(e),a)}else return s}function _2(n,e){let t=M2(e);return[\`vec4 \${n}( vec4 value ) {\`,\`	return \${t[1]}( vec4( \${t[0]} * value.rgb, value.a ) );\`,"}"].join(\`
\`)}var b2={[Pl]:"Linear",[Ll]:"Reinhard",[Il]:"Cineon",[lo]:"ACESFilmic",[Dl]:"AgX",[Nl]:"Neutral",[kl]:"Custom"};function S2(n,e){let t=b2[e];return t===void 0?(dt("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Bf=new k;function E2(){Dt.getLuminanceCoefficients(Bf);let n=Bf.x.toFixed(4),e=Bf.y.toFixed(4),t=Bf.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",\`	const vec3 weights = vec3( \${n}, \${e}, \${t} );\`,"	return dot( weights, rgb );","}"].join(\`
\`)}function w2(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Vl).join(\`
\`)}function T2(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(\`
\`)}function A2(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){let s=n.getActiveAttrib(e,r),o=s.name,a=1;s.type===n.FLOAT_MAT2&&(a=2),s.type===n.FLOAT_MAT3&&(a=3),s.type===n.FLOAT_MAT4&&(a=4),t[o]={type:s.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function Vl(n){return n!==""}function t1(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function n1(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var R2=/^[ \\t]*#include +<([\\w\\d./]+)>/gm;function gp(n){return n.replace(R2,C2)}function C2(n,e){let t=It[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return gp(t)}var P2=/#pragma unroll_loop_start\\s+for\\s*\\(\\s*int\\s+i\\s*=\\s*(\\d+)\\s*;\\s*i\\s*<\\s*(\\d+)\\s*;\\s*i\\s*\\+\\+\\s*\\)\\s*{([\\s\\S]+?)}\\s+#pragma unroll_loop_end/g;function i1(n){return n.replace(P2,L2)}function L2(n,e,t,i){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=i.replace(/\\[\\s*i\\s*\\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function r1(n){let e=\`precision \${n.precision} float;
	precision \${n.precision} int;
	precision \${n.precision} sampler2D;
	precision \${n.precision} samplerCube;
	precision \${n.precision} sampler3D;
	precision \${n.precision} sampler2DArray;
	precision \${n.precision} sampler2DShadow;
	precision \${n.precision} samplerCubeShadow;
	precision \${n.precision} sampler2DArrayShadow;
	precision \${n.precision} isampler2D;
	precision \${n.precision} isampler3D;
	precision \${n.precision} isamplerCube;
	precision \${n.precision} isampler2DArray;
	precision \${n.precision} usampler2D;
	precision \${n.precision} usampler3D;
	precision \${n.precision} usamplerCube;
	precision \${n.precision} usampler2DArray;
	\`;return n.precision==="highp"?e+=\`
#define HIGH_PRECISION\`:n.precision==="mediump"?e+=\`
#define MEDIUM_PRECISION\`:n.precision==="lowp"&&(e+=\`
#define LOW_PRECISION\`),e}var I2={[oo]:"SHADOWMAP_TYPE_PCF",[na]:"SHADOWMAP_TYPE_VSM"};function k2(n){return I2[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var D2={[ra]:"ENVMAP_MODE_REFRACTION"};function N2(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":D2[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var U2={[Kh]:"ENVMAP_BLENDING_MULTIPLY",[gg]:"ENVMAP_BLENDING_MIX",[xg]:"ENVMAP_BLENDING_ADD"};function F2(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":U2[n.combine]||"ENVMAP_BLENDING_NONE"}function O2(n,e,t,i){let r=n.getContext(),s=t.defines,o=t.vertexShader,a=t.fragmentShader,l=k2(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=N2(t),f=F2(t),u=w2(t),d=T2(s),g=r.createProgram(),x,p,m=t.glslVersion?"#version "+t.glslVersion+\`
\`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Vl).join(\`
\`),x.length>0&&(x+=\`
\`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Vl).join(\`
\`),p.length>0&&(p+=\`
\`)):(x=[r1(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",\`
\`].filter(Vl).join(\`
\`),p=[r1(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+f:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Sr?"#define TONE_MAPPING":"",t.toneMapping!==Sr?It.tonemapping_pars_fragment:"",t.toneMapping!==Sr?S2("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",It.colorspace_pars_fragment,_2("linearToOutputTexel",t.outputColorSpace),E2(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",\`
\`].filter(Vl).join(\`
\`)),o=gp(o),o=t1(o,t),o=n1(o,t),a=gp(a),a=t1(a,t),a=n1(a,t),o=i1(o),a=i1(a),t.isRawShaderMaterial!==!0&&(m=\`#version 300 es
\`,x=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(\`
\`)+\`
\`+x,p=["#define varying in",t.glslVersion===ep?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ep?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(\`
\`)+\`
\`+p);let v=m+x+o,_=m+p+a,M=Jg(r,r.VERTEX_SHADER,v),T=Jg(r,r.FRAGMENT_SHADER,_);r.attachShader(g,M),r.attachShader(g,T),t.index0AttributeName!==void 0?r.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&r.bindAttribLocation(g,0,"position"),r.linkProgram(g);function w(A){if(n.debug.checkShaderErrors){let L=r.getProgramInfoLog(g)||"",O=r.getShaderInfoLog(M)||"",V=r.getShaderInfoLog(T)||"",N=L.trim(),X=O.trim(),j=V.trim(),q=!0,Me=!0;if(r.getProgramParameter(g,r.LINK_STATUS)===!1)if(q=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,g,M,T);else{let Z=e1(r,M,"vertex"),ie=e1(r,T,"fragment");ut("WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(g,r.VALIDATE_STATUS)+\`

Material Name: \`+A.name+\`
Material Type: \`+A.type+\`

Program Info Log: \`+N+\`
\`+Z+\`
\`+ie)}else N!==""?dt("WebGLProgram: Program Info Log:",N):(X===""||j==="")&&(Me=!1);Me&&(A.diagnostics={runnable:q,programLog:N,vertexShader:{log:X,prefix:x},fragmentShader:{log:j,prefix:p}})}r.deleteShader(M),r.deleteShader(T),y=new aa(r,g),S=A2(r,g)}let y;this.getUniforms=function(){return y===void 0&&w(this),y};let S;this.getAttributes=function(){return S===void 0&&w(this),S};let P=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=r.getProgramParameter(g,x2)),P},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=y2++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=M,this.fragmentShader=T,this}var B2=0,xp=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(i)===!1&&(r.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new yp(e),t.set(e,i)),i}},yp=class{constructor(e){this.id=B2++,this.code=e,this.usedTimes=0}};function z2(n){return n===Es||n===Hl||n===Gl}function H2(n,e,t,i,r,s){let o=new Wo,a=new xp,l=new Set,c=[],h=new Map,f=i.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(y){return l.add(y),y===0?"uv":\`uv\${y}\`}function g(y,S,P,A,L,O){let V=A.fog,N=L.geometry,X=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?A.environment:null,j=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,q=e.get(y.envMap||X,j),Me=u[y.type],Z=i.precision;y.precision!==null&&(Z=i.getMaxPrecision(y.precision),Z!==y.precision&&dt("WebGLProgram.getParameters:",y.precision,"not supported, using",Z,"instead."));let ie=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,ae=ie!==void 0?ie.length:0,Ie=0;N.morphAttributes.position!==void 0&&(Ie=1),N.morphAttributes.normal!==void 0&&(Ie=2),N.morphAttributes.color!==void 0&&(Ie=3);let z,C,H,G;if(Me){let Xe=wr[Me];z=Xe.vertexShader,C=Xe.fragmentShader}else{z=y.vertexShader,C=y.fragmentShader;let Xe=a.getVertexShaderStage(y),en=a.getFragmentShaderStage(y);a.update(y,Xe,en),H=Xe.id,G=en.id}let $=n.getRenderTarget(),W=n.state.buffers.depth.getReversed(),pe=L.isInstancedMesh===!0,Qe=L.isBatchedMesh===!0,be=!!y.map,Ve=!!y.matcap,Ae=!!q,ee=Ae&&q.isPMREMTexture===!0,_e=!!y.aoMap,me=!!y.lightMap,Re=!!y.bumpMap&&y.wireframe===!1,F=!!y.normalMap,de=!!y.displacementMap,Q=!!y.emissiveMap,Se=!!y.metalnessMap,we=!!y.roughnessMap,$e=y.anisotropy>0,D=y.clearcoat>0,xt=y.diffuseRoughness>0,rt=y.dispersion>0,Ht=y.retroreflectivity>0,Ce=y.iridescence>0,nn=y.sheen>0,ot=y.transmission>0,ht=$e&&!!y.anisotropyMap,R=D&&!!y.clearcoatMap,b=D&&!!y.clearcoatNormalMap,K=D&&!!y.clearcoatRoughnessMap,Te=xt&&!!y.diffuseRoughnessMap,ge=Ce&&!!y.iridescenceMap,Le=Ce&&!!y.iridescenceThicknessMap,Ne=nn&&!!y.sheenColorMap,se=nn&&!!y.sheenRoughnessMap,ce=!!y.specularMap,ke=!!y.specularColorMap,U=!!y.specularIntensityMap,ue=ot&&!!y.transmissionMap,oe=ot&&!!y.thicknessMap,Oe=!!y.gradientMap,De=!!y.alphaMap,Fe=y.alphaTest>0,at=!!y.alphaHash,Ct=!!y.extensions,Pe=Sr;y.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(Pe=n.toneMapping);let lt=ee?q.isCompressedCubeTexture?q.image[0].mipmaps:q.mipmaps:null,Tt={shaderID:Me,shaderType:y.type,shaderName:y.name,vertexShader:z,fragmentShader:C,defines:y.defines,customVertexShaderID:H,customFragmentShaderID:G,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:Z,batching:Qe,batchingColor:Qe&&L._colorsTexture!==null,instancing:pe,instancingColor:pe&&L.instanceColor!==null,instancingMorph:pe&&L.morphTexture!==null,outputColorSpace:$===null?n.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:Dt.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:be,matcap:Ve,envMap:Ae,envMapMode:Ae&&q.mapping,envMapPMREM:ee,envMapMaxLod:ee?lt.length-1:null,envMapSize:ee?lt[0].width:null,aoMap:_e,lightMap:me,bumpMap:Re,normalMap:F,displacementMap:de,emissiveMap:Q,normalMapObjectSpace:F&&y.normalMapType===Mg,normalMapTangentSpace:F&&y.normalMapType===oa,packedNormalMap:F&&y.normalMapType===oa&&z2(y.normalMap.format),metalnessMap:Se,roughnessMap:we,anisotropy:$e,anisotropyMap:ht,clearcoat:D,clearcoatMap:R,clearcoatNormalMap:b,clearcoatRoughnessMap:K,diffuseRoughness:xt,diffuseRoughnessMap:Te,dispersion:rt,retroreflection:Ht,iridescence:Ce,iridescenceMap:ge,iridescenceThicknessMap:Le,sheen:nn,sheenColorMap:Ne,sheenRoughnessMap:se,specularMap:ce,specularColorMap:ke,specularIntensityMap:U,transmission:ot,transmissionMap:ue,thicknessMap:oe,gradientMap:Oe,opaque:y.transparent===!1&&y.blending===ia&&y.alphaToCoverage===!1,alphaMap:De,alphaTest:Fe,alphaHash:at,combine:y.combine,mapUv:be&&d(y.map.channel),aoMapUv:_e&&d(y.aoMap.channel),lightMapUv:me&&d(y.lightMap.channel),bumpMapUv:Re&&d(y.bumpMap.channel),normalMapUv:F&&d(y.normalMap.channel),displacementMapUv:de&&d(y.displacementMap.channel),emissiveMapUv:Q&&d(y.emissiveMap.channel),metalnessMapUv:Se&&d(y.metalnessMap.channel),roughnessMapUv:we&&d(y.roughnessMap.channel),anisotropyMapUv:ht&&d(y.anisotropyMap.channel),clearcoatMapUv:R&&d(y.clearcoatMap.channel),clearcoatNormalMapUv:b&&d(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:K&&d(y.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Te&&d(y.diffuseRoughnessMap.channel),iridescenceMapUv:ge&&d(y.iridescenceMap.channel),iridescenceThicknessMapUv:Le&&d(y.iridescenceThicknessMap.channel),sheenColorMapUv:Ne&&d(y.sheenColorMap.channel),sheenRoughnessMapUv:se&&d(y.sheenRoughnessMap.channel),specularMapUv:ce&&d(y.specularMap.channel),specularColorMapUv:ke&&d(y.specularColorMap.channel),specularIntensityMapUv:U&&d(y.specularIntensityMap.channel),transmissionMapUv:ue&&d(y.transmissionMap.channel),thicknessMapUv:oe&&d(y.thicknessMap.channel),alphaMapUv:De&&d(y.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(F||$e),vertexNormals:!!N.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!N.attributes.uv&&(be||De),fog:!!V,useFog:y.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||N.attributes.normal===void 0&&F===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:W,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:ae,morphTextureStride:Ie,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:O.filter(Xe=>Xe.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:y.dithering,shadowMapEnabled:n.shadowMap.enabled&&P.length>0,shadowMapType:n.shadowMap.type,toneMapping:Pe,decodeVideoTexture:be&&y.map.isVideoTexture===!0&&Dt.getTransfer(y.map.colorSpace)===Wt,decodeVideoTextureEmissive:Q&&y.emissiveMap.isVideoTexture===!0&&Dt.getTransfer(y.emissiveMap.colorSpace)===Wt,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Rn,flipSided:y.side===_n,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Ct&&y.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ct&&y.extensions.multiDraw===!0||Qe)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Tt.vertexUv1s=l.has(1),Tt.vertexUv2s=l.has(2),Tt.vertexUv3s=l.has(3),l.clear(),Tt}function x(y){let S=[];if(y.shaderID?S.push(y.shaderID):(S.push(y.customVertexShaderID),S.push(y.customFragmentShaderID)),y.defines!==void 0)for(let P in y.defines)S.push(P),S.push(y.defines[P]);return y.isRawShaderMaterial===!1&&(p(S,y),m(S,y),S.push(n.outputColorSpace)),S.push(y.customProgramCacheKey),S.join()}function p(y,S){y.push(S.precision),y.push(S.outputColorSpace),y.push(S.envMapMode),y.push(S.envMapPMREM),y.push(S.envMapMaxLod),y.push(S.envMapSize),y.push(S.mapUv),y.push(S.alphaMapUv),y.push(S.lightMapUv),y.push(S.aoMapUv),y.push(S.bumpMapUv),y.push(S.normalMapUv),y.push(S.displacementMapUv),y.push(S.emissiveMapUv),y.push(S.metalnessMapUv),y.push(S.roughnessMapUv),y.push(S.anisotropyMapUv),y.push(S.clearcoatMapUv),y.push(S.clearcoatNormalMapUv),y.push(S.clearcoatRoughnessMapUv),y.push(S.diffuseRoughnessMapUv),y.push(S.iridescenceMapUv),y.push(S.iridescenceThicknessMapUv),y.push(S.sheenColorMapUv),y.push(S.sheenRoughnessMapUv),y.push(S.specularMapUv),y.push(S.specularColorMapUv),y.push(S.specularIntensityMapUv),y.push(S.transmissionMapUv),y.push(S.thicknessMapUv),y.push(S.combine),y.push(S.fogExp2),y.push(S.sizeAttenuation),y.push(S.morphTargetsCount),y.push(S.numSunLights),y.push(S.numDirLights),y.push(S.numPointLights),y.push(S.numSpotLights),y.push(S.numSpotLightMaps),y.push(S.numHemiLights),y.push(S.numRectAreaLights),y.push(S.numSunLightShadows),y.push(S.numDirLightShadows),y.push(S.numPointLightShadows),y.push(S.numSpotLightShadows),y.push(S.numSpotLightShadowsWithMaps),y.push(S.numLightProbes),y.push(S.numLightProbeGrids),y.push(S.shadowMapType),y.push(S.toneMapping),y.push(S.numClippingPlanes),y.push(S.numClipIntersection),y.push(S.depthPacking)}function m(y,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),y.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),y.push(o.mask)}function v(y){let S=u[y.type],P;if(S){let A=wr[S];P=Wi.clone(A.uniforms)}else P=y.uniforms;return P}function _(y,S){let P=h.get(S);return P!==void 0?++P.usedTimes:(P=new O2(n,S,y,r),c.push(P),h.set(S,P)),P}function M(y){if(--y.usedTimes===0){let S=c.indexOf(y);c[S]=c[c.length-1],c.pop(),h.delete(y.cacheKey),y.destroy()}}function T(y){a.remove(y)}function w(){a.dispose()}return{getParameters:g,getProgramCacheKey:x,getUniforms:v,acquireProgram:_,releaseProgram:M,releaseShaderCache:T,programs:c,dispose:w}}function G2(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function r(o,a,l){n.get(o)[a]=l}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:r,dispose:s}}function $2(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function s1(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function o1(){let n=[],e=0,t=[],i=[],r=[];function s(){e=0,t.length=0,i.length=0,r.length=0}function o(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function a(u,d,g,x,p,m){let v=n[e];return v===void 0?(v={id:u.id,object:u,geometry:d,material:g,materialVariant:o(u),groupOrder:x,renderOrder:u.renderOrder,z:p,group:m},n[e]=v):(v.id=u.id,v.object=u,v.geometry=d,v.material=g,v.materialVariant=o(u),v.groupOrder=x,v.renderOrder=u.renderOrder,v.z=p,v.group=m),e++,v}function l(u,d,g,x,p,m,v){v.reversedDepth===!0&&(p=-p);let _=a(u,d,g,x,p,m);g.transmission>0?i.push(_):g.transparent===!0?r.push(_):t.push(_)}function c(u,d,g,x,p,m){let v=a(u,d,g,x,p,m);g.transmission>0?i.unshift(v):g.transparent===!0?r.unshift(v):t.unshift(v)}function h(u,d){t.length>1&&t.sort(u||$2),i.length>1&&i.sort(d||s1),r.length>1&&r.sort(d||s1)}function f(){for(let u=e,d=n.length;u<d;u++){let g=n[u];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:r,init:s,push:l,unshift:c,finish:f,sort:h}}function V2(){let n=new WeakMap;function e(i,r){let s=n.get(i),o;return s===void 0?(o=new o1,n.set(i,[o])):r>=s.length?(o=new o1,s.push(o)):o=s[r],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function W2(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new k,color:new it};break;case"SpotLight":t={position:new k,direction:new k,color:new it,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new k,color:new it,distance:0,decay:0};break;case"HemisphereLight":t={direction:new k,skyColor:new it,groundColor:new it};break;case"RectAreaLight":t={color:new it,position:new k,halfWidth:new k,halfHeight:new k};break}return n[e.id]=t,t}}}function X2(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ee,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var q2=0;function Z2(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function K2(n){let e=new W2,t=X2(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new k);let r=new k,s=new wt,o=new wt;function a(c){let h=0,f=0,u=0;for(let O=0;O<9;O++)i.probe[O].set(0,0,0);let d=0,g=0,x=0,p=0,m=0,v=0,_=0,M=0,T=0,w=0,y=0,S=0,P=0,A=0;c.sort(Z2);for(let O=0,V=c.length;O<V;O++){let N=c[O],X=N.color,j=N.intensity,q=N.distance,Me=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===Es?Me=N.shadow.map.texture:Me=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)h+=X.r*j,f+=X.g*j,u+=X.b*j;else if(N.isLightProbe){for(let Z=0;Z<9;Z++)i.probe[Z].addScaledVector(N.sh.coefficients[Z],j);A++}else if(N.isSunLight){let Z=e.get(N);if(Z.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let ie=N.shadow,ae=t.get(N);ae.shadowIntensity=ie.intensity,ae.shadowBias=ie.bias,ae.shadowNormalBias=ie.normalBias,ae.shadowRadius=ie.radius,ae.shadowMapSize.copy(ie.mapSize).multiply(ie.getFrameExtents()),i.sunShadow[g]=ae,i.sunShadowMap[g]=Me;let Ie=ie.getViewportCount();for(let z=0;z<Ie;z++)i.sunShadowMatrix[x+z]=ie.getMatrix(z),i.sunShadowCascade[x+z]=ie._cascadeData[z];x+=Ie,g++}i.sun[d]=Z,d++}else if(N.isDirectionalLight){let Z=e.get(N);if(Z.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let ie=N.shadow,ae=t.get(N);ae.shadowIntensity=ie.intensity,ae.shadowBias=ie.bias,ae.shadowNormalBias=ie.normalBias,ae.shadowRadius=ie.radius,ae.shadowMapSize=ie.mapSize,i.directionalShadow[p]=ae,i.directionalShadowMap[p]=Me,i.directionalShadowMatrix[p]=N.shadow.matrix,T++}i.directional[p]=Z,p++}else if(N.isSpotLight){let Z=e.get(N);Z.position.setFromMatrixPosition(N.matrixWorld),Z.color.copy(X).multiplyScalar(j),Z.distance=q,Z.coneCos=Math.cos(N.angle),Z.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),Z.decay=N.decay,i.spot[v]=Z;let ie=N.shadow;if(N.map&&(i.spotLightMap[S]=N.map,S++,ie.updateMatrices(N),N.castShadow&&P++),i.spotLightMatrix[v]=ie.matrix,N.castShadow){let ae=t.get(N);ae.shadowIntensity=ie.intensity,ae.shadowBias=ie.bias,ae.shadowNormalBias=ie.normalBias,ae.shadowRadius=ie.radius,ae.shadowMapSize=ie.mapSize,i.spotShadow[v]=ae,i.spotShadowMap[v]=Me,y++}v++}else if(N.isRectAreaLight){let Z=e.get(N);Z.color.copy(X).multiplyScalar(j),Z.halfWidth.set(N.width*.5,0,0),Z.halfHeight.set(0,N.height*.5,0),i.rectArea[_]=Z,_++}else if(N.isPointLight){let Z=e.get(N);if(Z.color.copy(N.color).multiplyScalar(N.intensity),Z.distance=N.distance,Z.decay=N.decay,N.castShadow){let ie=N.shadow,ae=t.get(N);ae.shadowIntensity=ie.intensity,ae.shadowBias=ie.bias,ae.shadowNormalBias=ie.normalBias,ae.shadowRadius=ie.radius,ae.shadowMapSize=ie.mapSize,ae.shadowCameraNear=ie.camera.near,ae.shadowCameraFar=ie.camera.far,i.pointShadow[m]=ae,i.pointShadowMap[m]=Me,i.pointShadowMatrix[m]=N.shadow.matrix,w++}i.point[m]=Z,m++}else if(N.isHemisphereLight){let Z=e.get(N);Z.skyColor.copy(N.color).multiplyScalar(j),Z.groundColor.copy(N.groundColor).multiplyScalar(j),i.hemi[M]=Z,M++}}_>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=qe.LTC_FLOAT_1,i.rectAreaLTC2=qe.LTC_FLOAT_2):(i.rectAreaLTC1=qe.LTC_HALF_1,i.rectAreaLTC2=qe.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=f,i.ambient[2]=u;let L=i.hash;(L.sunLength!==d||L.directionalLength!==p||L.pointLength!==m||L.spotLength!==v||L.rectAreaLength!==_||L.hemiLength!==M||L.numSunShadows!==g||L.numDirectionalShadows!==T||L.numPointShadows!==w||L.numSpotShadows!==y||L.numSpotMaps!==S||L.numLightProbes!==A)&&(i.sun.length=d,i.directional.length=p,i.spot.length=v,i.rectArea.length=_,i.point.length=m,i.hemi.length=M,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=w,i.pointShadowMap.length=w,i.pointShadowMatrix.length=w,i.spotShadow.length=y,i.spotShadowMap.length=y,i.spotLightMatrix.length=y+S-P,i.spotLightMap.length=S,i.numSpotLightShadowsWithMaps=P,i.numLightProbes=A,L.sunLength=d,L.directionalLength=p,L.pointLength=m,L.spotLength=v,L.rectAreaLength=_,L.hemiLength=M,L.numSunShadows=g,L.numDirectionalShadows=T,L.numPointShadows=w,L.numSpotShadows=y,L.numSpotMaps=S,L.numLightProbes=A,i.version=q2++)}function l(c,h){let f=0,u=0,d=0,g=0,x=0,p=0,m=h.matrixWorldInverse;for(let v=0,_=c.length;v<_;v++){let M=c[v];if(M.isSunLight){let T=i.sun[f];T.direction.setFromMatrixPosition(M.matrixWorld),T.direction.transformDirection(m),f++}else if(M.isDirectionalLight){let T=i.directional[u];T.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),T.direction.sub(r),T.direction.transformDirection(m),u++}else if(M.isSpotLight){let T=i.spot[g];T.position.setFromMatrixPosition(M.matrixWorld),T.position.applyMatrix4(m),T.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),T.direction.sub(r),T.direction.transformDirection(m),g++}else if(M.isRectAreaLight){let T=i.rectArea[x];T.position.setFromMatrixPosition(M.matrixWorld),T.position.applyMatrix4(m),o.identity(),s.copy(M.matrixWorld),s.premultiply(m),o.extractRotation(s),T.halfWidth.set(M.width*.5,0,0),T.halfHeight.set(0,M.height*.5,0),T.halfWidth.applyMatrix4(o),T.halfHeight.applyMatrix4(o),x++}else if(M.isPointLight){let T=i.point[d];T.position.setFromMatrixPosition(M.matrixWorld),T.position.applyMatrix4(m),d++}else if(M.isHemisphereLight){let T=i.hemi[p];T.direction.setFromMatrixPosition(M.matrixWorld),T.direction.transformDirection(m),p++}}}return{setup:a,setupView:l,state:i}}function a1(n){let e=new K2(n),t=[],i=[],r=[];function s(f){h.camera=f,t.length=0,i.length=0,r.length=0}function o(f){f.isLightProbeGrid?r.push(f):t.push(f)}function a(f){i.push(f)}function l(){e.setup(t),r.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function c(f){e.setupView(t,f)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:r,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function Y2(n){let e=new WeakMap;function t(r,s=0){let o=e.get(r),a;return o===void 0?(a=new a1(n),e.set(r,[a])):s>=o.length?(a=new a1(n),o.push(a)):a=o[s],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var Q2=\`void main() {
	gl_Position = vec4( position, 1.0 );
}\`,J2=\`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}\`,j2=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],eE=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],l1=new wt,$l=new k,up=new k;function tE(n,e,t){let i=new vs,r=new Ee,s=new Ee,o=new dn,a=new Dh,l=new Nh,c={},h=t.maxTextureSize,f={[Ss]:_n,[_n]:Ss,[Rn]:Rn},u=new On({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ee},radius:{value:4}},vertexShader:Q2,fragmentShader:J2}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let g=new Fn;g.setAttribute("position",new Mi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new ye(g,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=oo;let m=this.type;this.render=function(w,y,S){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||w.length===0)return;this.type===tg&&(dt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=oo);let P=n.getRenderTarget(),A=n.getActiveCubeFace(),L=n.getActiveMipmapLevel(),O=n.state;O.setBlending(Vn),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let V=m!==this.type;V&&y.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(X=>X.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,X=w.length;N<X;N++){let j=w[N],q=j.shadow;if(q===void 0){dt("WebGLShadowMap:",j,"has no shadow.");continue}if(q.autoUpdate===!1&&q.needsUpdate===!1)continue;r.copy(q.mapSize);let Me=q.getFrameExtents();r.multiply(Me),s.copy(q.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/Me.x),r.x=s.x*Me.x,q.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/Me.y),r.y=s.y*Me.y,q.mapSize.y=s.y));let Z=n.state.buffers.depth.getReversed();if(q.camera._reversedDepth=Z,q.map===null||V===!0){if(q.map!==null&&(q.map.depthTexture!==null&&(q.map.depthTexture.dispose(),q.map.depthTexture=null),q.map.dispose()),this.type===na){if(j.isPointLight){dt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}q.map=new Dn(r.x,r.y,{format:Es,type:Wn,minFilter:pi,magFilter:pi,generateMipmaps:!1}),q.map.texture.name=j.name+".shadowMap",q.map.depthTexture=new rr(r.x,r.y,Vi),q.map.depthTexture.name=j.name+".shadowMapDepth",q.map.depthTexture.format=Yr,q.map.depthTexture.compareFunction=null,q.map.depthTexture.minFilter=An,q.map.depthTexture.magFilter=An}else j.isPointLight?(q.map=new Wl(r.x),q.map.depthTexture=new cl(r.x,sr)):(q.map=new Dn(r.x,r.y),q.map.depthTexture=new rr(r.x,r.y,sr)),q.map.depthTexture.name=j.name+".shadowMap",q.map.depthTexture.format=Yr,this.type===oo?(q.map.depthTexture.compareFunction=Z?Qd:Yd,q.map.depthTexture.minFilter=pi,q.map.depthTexture.magFilter=pi):(q.map.depthTexture.compareFunction=null,q.map.depthTexture.minFilter=An,q.map.depthTexture.magFilter=An);q.camera.updateProjectionMatrix()}q.map.isWebGLCubeRenderTarget!==!0&&(q.map.width!==r.x||q.map.height!==r.y)&&q.map.setSize(r.x,r.y);let ie=q.map.isWebGLCubeRenderTarget?6:q.getViewportCount();j.isPointLight!==!0&&q.updateMatrices(j,S);let ae=(q.camera.layers.mask&4294967294)!==0?q.camera.layers:S.layers;for(let Ie=0;Ie<ie;Ie++){let z=q.getCamera(Ie);if(j.isPointLight){let C=q.camera,H=q.matrix,G=j.distance||C.far;G!==C.far&&(C.far=G,C.updateProjectionMatrix()),$l.setFromMatrixPosition(j.matrixWorld),C.position.copy($l),up.copy(C.position),up.add(j2[Ie]),C.up.copy(eE[Ie]),C.lookAt(up),C.updateMatrixWorld(),H.makeTranslation(-$l.x,-$l.y,-$l.z),l1.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse),q._frustum.setFromProjectionMatrix(l1,C.coordinateSystem,C.reversedDepth)}if(q.map.isWebGLCubeRenderTarget)n.setRenderTarget(q.map,Ie),n.clear();else{Ie===0&&(n.setRenderTarget(q.map),n.clear());let C=q.getViewport(Ie);o.set(s.x*C.x,s.y*C.y,s.x*C.z,s.y*C.w),O.viewport(o)}i=q.getFrustum(Ie),M(y,S,z,j,ae,this.type)}q.isPointLightShadow!==!0&&this.type===na&&v(q,S),q.needsUpdate=!1}m=this.type,p.needsUpdate=!1,n.setRenderTarget(P,A,L)};function v(w,y){let S=e.update(x);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new Dn(r.x,r.y,{format:Es,type:Wn}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),u.uniforms.shadow_pass.value=w.map.depthTexture,u.uniforms.resolution.value.set(w.map.width,w.map.height),u.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(y,null,S,u,x,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(y,null,S,d,x,null)}function _(w,y,S,P){let A=null,L=S.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(L!==void 0)A=L;else if(A=S.isPointLight===!0?l:a,n.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){let O=A.uuid,V=y.uuid,N=c[O];N===void 0&&(N={},c[O]=N);let X=N[V];X===void 0&&(X=A.clone(),N[V]=X,y.addEventListener("dispose",T)),A=X}if(A.visible=y.visible,A.wireframe=y.wireframe,P===na?A.side=y.shadowSide!==null?y.shadowSide:y.side:A.side=y.shadowSide!==null?y.shadowSide:f[y.side],A.alphaMap=y.alphaMap,A.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,A.map=y.map,A.clipShadows=y.clipShadows,A.clippingPlanes=y.clippingPlanes,A.clipIntersection=y.clipIntersection,A.displacementMap=y.displacementMap,A.displacementScale=y.displacementScale,A.displacementBias=y.displacementBias,A.wireframeLinewidth=y.wireframeLinewidth,A.linewidth=y.linewidth,S.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let O=n.properties.get(A);O.light=S}return A}function M(w,y,S,P,A,L){if(w.visible===!1)return;if(w.layers.test(A)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&L===na)&&(!w.frustumCulled||w.intersectsFrustum(i))){w.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,w.matrixWorld);let N=e.update(w),X=w.material;if(Array.isArray(X)){let j=N.groups;for(let q=0,Me=j.length;q<Me;q++){let Z=j[q],ie=X[Z.materialIndex];if(ie&&ie.visible){let ae=_(w,ie,P,L);w.onBeforeShadow(n,w,y,S,N,ae,Z),n.renderBufferDirect(S,null,N,ae,w,Z),w.onAfterShadow(n,w,y,S,N,ae,Z)}}}else if(X.visible){let j=_(w,X,P,L);w.onBeforeShadow(n,w,y,S,N,j,null),n.renderBufferDirect(S,null,N,j,w,null),w.onAfterShadow(n,w,y,S,N,j,null)}}let V=w.children;for(let N=0,X=V.length;N<X;N++)M(V[N],y,S,P,A,L)}function T(w){w.target.removeEventListener("dispose",T);for(let S in c){let P=c[S],A=w.target.uuid;A in P&&(P[A].dispose(),delete P[A])}}}function nE(n,e){function t(){let U=!1,ue=new dn,oe=null,Oe=new dn(0,0,0,0);return{setMask:function(De){oe!==De&&!U&&(n.colorMask(De,De,De,De),oe=De)},setLocked:function(De){U=De},setClear:function(De,Fe,at,Ct,Pe){Pe===!0&&(De*=Ct,Fe*=Ct,at*=Ct),ue.set(De,Fe,at,Ct),Oe.equals(ue)===!1&&(n.clearColor(De,Fe,at,Ct),Oe.copy(ue))},reset:function(){U=!1,oe=null,Oe.set(-1,0,0,0)}}}function i(){let U=!1,ue=!1,oe=null,Oe=null,De=null;return{setReversed:function(Fe){if(ue!==Fe){let at=e.get("EXT_clip_control");Fe?at.clipControlEXT(at.LOWER_LEFT_EXT,at.ZERO_TO_ONE_EXT):at.clipControlEXT(at.LOWER_LEFT_EXT,at.NEGATIVE_ONE_TO_ONE_EXT),ue=Fe;let Ct=De;De=null,this.setClear(Ct)}},getReversed:function(){return ue},setTest:function(Fe){Fe?W(n.DEPTH_TEST):pe(n.DEPTH_TEST)},setMask:function(Fe){oe!==Fe&&!U&&(n.depthMask(Fe),oe=Fe)},setFunc:function(Fe){if(ue&&(Fe=Pg[Fe]),Oe!==Fe){switch(Fe){case ph:n.depthFunc(n.NEVER);break;case mh:n.depthFunc(n.ALWAYS);break;case gh:n.depthFunc(n.LESS);break;case Ho:n.depthFunc(n.LEQUAL);break;case xh:n.depthFunc(n.EQUAL);break;case yh:n.depthFunc(n.GEQUAL);break;case vh:n.depthFunc(n.GREATER);break;case Mh:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Oe=Fe}},setLocked:function(Fe){U=Fe},setClear:function(Fe){De!==Fe&&(De=Fe,ue&&(Fe=1-Fe),n.clearDepth(Fe))},reset:function(){U=!1,oe=null,Oe=null,De=null,ue=!1}}}function r(){let U=!1,ue=null,oe=null,Oe=null,De=null,Fe=null,at=null,Ct=null,Pe=null;return{setTest:function(lt){U||(lt?W(n.STENCIL_TEST):pe(n.STENCIL_TEST))},setMask:function(lt){ue!==lt&&!U&&(n.stencilMask(lt),ue=lt)},setFunc:function(lt,Tt,Xe){(oe!==lt||Oe!==Tt||De!==Xe)&&(n.stencilFunc(lt,Tt,Xe),oe=lt,Oe=Tt,De=Xe)},setOp:function(lt,Tt,Xe){(Fe!==lt||at!==Tt||Ct!==Xe)&&(n.stencilOp(lt,Tt,Xe),Fe=lt,at=Tt,Ct=Xe)},setLocked:function(lt){U=lt},setClear:function(lt){Pe!==lt&&(n.clearStencil(lt),Pe=lt)},reset:function(){U=!1,ue=null,oe=null,Oe=null,De=null,Fe=null,at=null,Ct=null,Pe=null}}}let s=new t,o=new i,a=new r,l={},c=new WeakMap,h={},f={},u={},d=new WeakMap,g=[],x=null,p=!1,m=null,v=null,_=null,M=null,T=null,w=null,y=null,S=new it(0,0,0),P=0,A=!1,L=null,O=null,V=null,N=null,X=null,j=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),q=!1,Me=0,Z=n.getParameter(n.VERSION);Z.indexOf("WebGL")!==-1?(Me=parseFloat(/^WebGL (\\d)/.exec(Z)[1]),q=Me>=1):Z.indexOf("OpenGL ES")!==-1&&(Me=parseFloat(/^OpenGL ES (\\d)/.exec(Z)[1]),q=Me>=2);let ie=null,ae={},Ie=n.getParameter(n.SCISSOR_BOX),z=n.getParameter(n.VIEWPORT),C=new dn().fromArray(Ie),H=new dn().fromArray(z);function G(U,ue,oe,Oe){let De=new Uint8Array(4),Fe=n.createTexture();n.bindTexture(U,Fe),n.texParameteri(U,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(U,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let at=0;at<oe;at++)U===n.TEXTURE_3D||U===n.TEXTURE_2D_ARRAY?n.texImage3D(ue,0,n.RGBA,1,1,Oe,0,n.RGBA,n.UNSIGNED_BYTE,De):n.texImage2D(ue+at,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,De);return Fe}let $={};$[n.TEXTURE_2D]=G(n.TEXTURE_2D,n.TEXTURE_2D,1),$[n.TEXTURE_CUBE_MAP]=G(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),$[n.TEXTURE_2D_ARRAY]=G(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),$[n.TEXTURE_3D]=G(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),W(n.DEPTH_TEST),o.setFunc(Ho),Re(!1),F(Fd),W(n.CULL_FACE),_e(Vn);function W(U){h[U]!==!0&&(n.enable(U),h[U]=!0)}function pe(U){h[U]!==!1&&(n.disable(U),h[U]=!1)}function Qe(U,ue){return u[U]!==ue?(n.bindFramebuffer(U,ue),u[U]=ue,U===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=ue),U===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=ue),!0):!1}function be(U,ue){let oe=g,Oe=!1;if(U){oe=d.get(ue),oe===void 0&&(oe=[],d.set(ue,oe));let De=U.textures;if(oe.length!==De.length||oe[0]!==n.COLOR_ATTACHMENT0){for(let Fe=0,at=De.length;Fe<at;Fe++)oe[Fe]=n.COLOR_ATTACHMENT0+Fe;oe.length=De.length,Oe=!0}}else oe[0]!==n.BACK&&(oe[0]=n.BACK,Oe=!0);Oe&&n.drawBuffers(oe)}function Ve(U){return x!==U?(n.useProgram(U),x=U,!0):!1}let Ae={[$i]:n.FUNC_ADD,[ng]:n.FUNC_SUBTRACT,[ig]:n.FUNC_REVERSE_SUBTRACT};Ae[rg]=n.MIN,Ae[sg]=n.MAX;let ee={[ao]:n.ZERO,[og]:n.ONE,[ag]:n.SRC_COLOR,[Hd]:n.SRC_ALPHA,[fg]:n.SRC_ALPHA_SATURATE,[Cl]:n.DST_COLOR,[Rl]:n.DST_ALPHA,[lg]:n.ONE_MINUS_SRC_COLOR,[Gd]:n.ONE_MINUS_SRC_ALPHA,[hg]:n.ONE_MINUS_DST_COLOR,[cg]:n.ONE_MINUS_DST_ALPHA,[ug]:n.CONSTANT_COLOR,[dg]:n.ONE_MINUS_CONSTANT_COLOR,[pg]:n.CONSTANT_ALPHA,[mg]:n.ONE_MINUS_CONSTANT_ALPHA};function _e(U,ue,oe,Oe,De,Fe,at,Ct,Pe,lt){if(U===Vn){p===!0&&(pe(n.BLEND),p=!1);return}if(p===!1&&(W(n.BLEND),p=!0),U!==Zh){if(U!==m||lt!==A){if((v!==$i||T!==$i)&&(n.blendEquation(n.FUNC_ADD),v=$i,T=$i),lt)switch(U){case ia:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Od:n.blendFunc(n.ONE,n.ONE);break;case Bd:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case zd:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ut("WebGLState: Invalid blending: ",U);break}else switch(U){case ia:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Od:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Bd:ut("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case zd:ut("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ut("WebGLState: Invalid blending: ",U);break}_=null,M=null,w=null,y=null,S.set(0,0,0),P=0,m=U,A=lt}return}De=De||ue,Fe=Fe||oe,at=at||Oe,(ue!==v||De!==T)&&(n.blendEquationSeparate(Ae[ue],Ae[De]),v=ue,T=De),(oe!==_||Oe!==M||Fe!==w||at!==y)&&(n.blendFuncSeparate(ee[oe],ee[Oe],ee[Fe],ee[at]),_=oe,M=Oe,w=Fe,y=at),(Ct.equals(S)===!1||Pe!==P)&&(n.blendColor(Ct.r,Ct.g,Ct.b,Pe),S.copy(Ct),P=Pe),m=U,A=!1}function me(U,ue){U.side===Rn?pe(n.CULL_FACE):W(n.CULL_FACE);let oe=U.side===_n;ue&&(oe=!oe),Re(oe),U.blending===ia&&U.transparent===!1?_e(Vn):_e(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),s.setMask(U.colorWrite);let Oe=U.stencilWrite;a.setTest(Oe),Oe&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Q(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?W(n.SAMPLE_ALPHA_TO_COVERAGE):pe(n.SAMPLE_ALPHA_TO_COVERAGE)}function Re(U){L!==U&&(U?n.frontFace(n.CW):n.frontFace(n.CCW),L=U)}function F(U){U!==jm?(W(n.CULL_FACE),U!==O&&(U===Fd?n.cullFace(n.BACK):U===eg?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):pe(n.CULL_FACE),O=U}function de(U){U!==V&&(q&&n.lineWidth(U),V=U)}function Q(U,ue,oe){U?(W(n.POLYGON_OFFSET_FILL),(N!==ue||X!==oe)&&(N=ue,X=oe,o.getReversed()&&(ue=-ue,oe=-oe),n.polygonOffset(ue,oe))):pe(n.POLYGON_OFFSET_FILL)}function Se(U){U?W(n.SCISSOR_TEST):pe(n.SCISSOR_TEST)}function we(U){U===void 0&&(U=n.TEXTURE0+j-1),ie!==U&&(n.activeTexture(U),ie=U)}function $e(U,ue,oe){oe===void 0&&(ie===null?oe=n.TEXTURE0+j-1:oe=ie);let Oe=ae[oe];Oe===void 0&&(Oe={type:void 0,texture:void 0},ae[oe]=Oe),(Oe.type!==U||Oe.texture!==ue)&&(ie!==oe&&(n.activeTexture(oe),ie=oe),n.bindTexture(U,ue||$[U]),Oe.type=U,Oe.texture=ue)}function D(){let U=ae[ie];U!==void 0&&U.type!==void 0&&(n.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function xt(){try{n.compressedTexImage2D(...arguments)}catch(U){ut("WebGLState:",U)}}function rt(){try{n.compressedTexImage3D(...arguments)}catch(U){ut("WebGLState:",U)}}function Ht(){try{n.texSubImage2D(...arguments)}catch(U){ut("WebGLState:",U)}}function Ce(){try{n.texSubImage3D(...arguments)}catch(U){ut("WebGLState:",U)}}function nn(){try{n.compressedTexSubImage2D(...arguments)}catch(U){ut("WebGLState:",U)}}function ot(){try{n.compressedTexSubImage3D(...arguments)}catch(U){ut("WebGLState:",U)}}function ht(){try{n.texStorage2D(...arguments)}catch(U){ut("WebGLState:",U)}}function R(){try{n.texStorage3D(...arguments)}catch(U){ut("WebGLState:",U)}}function b(){try{n.texImage2D(...arguments)}catch(U){ut("WebGLState:",U)}}function K(){try{n.texImage3D(...arguments)}catch(U){ut("WebGLState:",U)}}function Te(U){return f[U]!==void 0?f[U]:n.getParameter(U)}function ge(U,ue){f[U]!==ue&&(n.pixelStorei(U,ue),f[U]=ue)}function Le(U){C.equals(U)===!1&&(n.scissor(U.x,U.y,U.z,U.w),C.copy(U))}function Ne(U){H.equals(U)===!1&&(n.viewport(U.x,U.y,U.z,U.w),H.copy(U))}function se(U,ue){let oe=c.get(ue);oe===void 0&&(oe=new WeakMap,c.set(ue,oe));let Oe=oe.get(U);Oe===void 0&&(Oe=n.getUniformBlockIndex(ue,U.name),n.uniformBlockBinding(ue,Oe,Oe),oe.set(U,Oe))}function ce(U,ue,oe){let De=c.get(ue).get(U);l[De]!==oe&&(n.bindBufferBase(n.UNIFORM_BUFFER,De,oe),l[De]=oe)}function ke(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},f={},ie=null,ae={},u={},l={},d=new WeakMap,g=[],x=null,p=!1,m=null,v=null,_=null,M=null,T=null,w=null,y=null,S=new it(0,0,0),P=0,A=!1,L=null,O=null,V=null,N=null,X=null,C.set(0,0,n.canvas.width,n.canvas.height),H.set(0,0,n.canvas.width,n.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:W,disable:pe,bindFramebuffer:Qe,drawBuffers:be,useProgram:Ve,setBlending:_e,setMaterial:me,setFlipSided:Re,setCullFace:F,setLineWidth:de,setPolygonOffset:Q,setScissorTest:Se,activeTexture:we,bindTexture:$e,unbindTexture:D,compressedTexImage2D:xt,compressedTexImage3D:rt,texImage2D:b,texImage3D:K,pixelStorei:ge,getParameter:Te,updateUBOMapping:se,uniformBlockBinding:ce,texStorage2D:ht,texStorage3D:R,texSubImage2D:Ht,texSubImage3D:Ce,compressedTexSubImage2D:nn,compressedTexSubImage3D:ot,scissor:Le,viewport:Ne,reset:ke}}function iE(n,e,t,i,r,s,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ee,h=new WeakMap,f=new Set,u,d=new WeakMap,g=new Set,x=new FinalizationRegistry(R=>g.delete(R)),p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,b){return p?new OffscreenCanvas(R,b):ja("canvas")}function v(R,b,K){let Te=1,ge=ht(R);if((ge.width>K||ge.height>K)&&(Te=K/Math.max(ge.width,ge.height)),Te<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let Le=Math.floor(Te*ge.width),Ne=Math.floor(Te*ge.height);u===void 0&&(u=m(Le,Ne));let se=b?m(Le,Ne):u;return se.width=Le,se.height=Ne,se.getContext("2d").drawImage(R,0,0,Le,Ne),dt("WebGLRenderer: Texture has been resized from ("+ge.width+"x"+ge.height+") to ("+Le+"x"+Ne+")."),se}else return"data"in R&&dt("WebGLRenderer: Image in DataTexture is too big ("+ge.width+"x"+ge.height+")."),R;return R}function _(R){return R.generateMipmaps}function M(R){n.generateMipmap(R)}function T(R){return R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?n.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function w(R,b,K,Te,ge,Le=!1){if(R!==null){if(n[R]!==void 0)return n[R];dt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let Ne;Te&&(Ne=e.get("EXT_texture_norm16"),Ne||dt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let se=b;if(b===n.RED&&(K===n.FLOAT&&(se=n.R32F),K===n.HALF_FLOAT&&(se=n.R16F),K===n.UNSIGNED_BYTE&&(se=n.R8),K===n.UNSIGNED_SHORT&&Ne&&(se=Ne.R16_EXT),K===n.SHORT&&Ne&&(se=Ne.R16_SNORM_EXT)),b===n.RED_INTEGER&&(K===n.UNSIGNED_BYTE&&(se=n.R8UI),K===n.UNSIGNED_SHORT&&(se=n.R16UI),K===n.UNSIGNED_INT&&(se=n.R32UI),K===n.BYTE&&(se=n.R8I),K===n.SHORT&&(se=n.R16I),K===n.INT&&(se=n.R32I)),b===n.RG&&(K===n.FLOAT&&(se=n.RG32F),K===n.HALF_FLOAT&&(se=n.RG16F),K===n.UNSIGNED_BYTE&&(se=n.RG8),K===n.UNSIGNED_SHORT&&Ne&&(se=Ne.RG16_EXT),K===n.SHORT&&Ne&&(se=Ne.RG16_SNORM_EXT)),b===n.RG_INTEGER&&(K===n.UNSIGNED_BYTE&&(se=n.RG8UI),K===n.UNSIGNED_SHORT&&(se=n.RG16UI),K===n.UNSIGNED_INT&&(se=n.RG32UI),K===n.BYTE&&(se=n.RG8I),K===n.SHORT&&(se=n.RG16I),K===n.INT&&(se=n.RG32I)),b===n.RGB_INTEGER&&(K===n.UNSIGNED_BYTE&&(se=n.RGB8UI),K===n.UNSIGNED_SHORT&&(se=n.RGB16UI),K===n.UNSIGNED_INT&&(se=n.RGB32UI),K===n.BYTE&&(se=n.RGB8I),K===n.SHORT&&(se=n.RGB16I),K===n.INT&&(se=n.RGB32I)),b===n.RGBA_INTEGER&&(K===n.UNSIGNED_BYTE&&(se=n.RGBA8UI),K===n.UNSIGNED_SHORT&&(se=n.RGBA16UI),K===n.UNSIGNED_INT&&(se=n.RGBA32UI),K===n.BYTE&&(se=n.RGBA8I),K===n.SHORT&&(se=n.RGBA16I),K===n.INT&&(se=n.RGBA32I)),b===n.RGB&&(K===n.UNSIGNED_SHORT&&Ne&&(se=Ne.RGB16_EXT),K===n.SHORT&&Ne&&(se=Ne.RGB16_SNORM_EXT),K===n.UNSIGNED_INT_5_9_9_9_REV&&(se=n.RGB9_E5),K===n.UNSIGNED_INT_10F_11F_11F_REV&&(se=n.R11F_G11F_B10F)),b===n.RGBA){let ce=Le?Ja:Dt.getTransfer(ge);K===n.FLOAT&&(se=n.RGBA32F),K===n.HALF_FLOAT&&(se=n.RGBA16F),K===n.UNSIGNED_BYTE&&(se=ce===Wt?n.SRGB8_ALPHA8:n.RGBA8),K===n.UNSIGNED_SHORT&&Ne&&(se=Ne.RGBA16_EXT),K===n.SHORT&&Ne&&(se=Ne.RGBA16_SNORM_EXT),K===n.UNSIGNED_SHORT_4_4_4_4&&(se=n.RGBA4),K===n.UNSIGNED_SHORT_5_5_5_1&&(se=n.RGB5_A1)}return(se===n.R16F||se===n.R32F||se===n.RG16F||se===n.RG32F||se===n.RGBA16F||se===n.RGBA32F)&&e.get("EXT_color_buffer_float"),se}function y(R,b){let K;return R?b===null||b===sr||b===es?K=n.DEPTH24_STENCIL8:b===Vi?K=n.DEPTH32F_STENCIL8:b===sa&&(K=n.DEPTH24_STENCIL8,dt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===sr||b===es?K=n.DEPTH_COMPONENT24:b===Vi?K=n.DEPTH_COMPONENT32F:b===sa&&(K=n.DEPTH_COMPONENT16),K}function S(R,b){return _(R)===!0||R.isFramebufferTexture&&R.minFilter!==An&&R.minFilter!==pi?Math.log2(Math.max(b.width,b.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?b.mipmaps.length:1}function P(R){let b=new WeakRef(R);i.get(R).__ref=b,g.add(b),x.register(R,b,b)}function A(R){let b=i.get(R).__ref;b!==void 0&&(g.delete(b),x.unregister(b))}function L(R){V(R.target)}function O(R){N(R.target)}function V(R){R.removeEventListener("dispose",L),A(R),j(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&f.delete(R)}function N(R){R.removeEventListener("dispose",O),A(R),Me(R)}function X(){for(let R of g){let b=R.deref();b!==void 0&&(b.isRenderTarget===!0?N(b):V(b))}g.clear(),f.clear()}function j(R){let b=i.get(R);if(b.__webglInit===void 0)return;let K=R.source,Te=d.get(K);if(Te){let ge=Te[b.__cacheKey];ge.usedTimes--,ge.usedTimes===0&&q(R),Object.keys(Te).length===0&&d.delete(K)}i.remove(R)}function q(R){let b=i.get(R);n.deleteTexture(b.__webglTexture);let K=R.source,Te=d.get(K);delete Te[b.__cacheKey],o.memory.textures--}function Me(R){let b=i.get(R);b.__depthDisposeCallback&&b.__depthDisposeCallback();let K=R.depthTexture;if(K&&K.renderTarget===R&&V(K),R.isWebGLCubeRenderTarget)for(let ge=0;ge<6;ge++){if(Array.isArray(b.__webglFramebuffer[ge]))for(let Le=0;Le<b.__webglFramebuffer[ge].length;Le++)n.deleteFramebuffer(b.__webglFramebuffer[ge][Le]);else n.deleteFramebuffer(b.__webglFramebuffer[ge]);b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer[ge])}else{if(Array.isArray(b.__webglFramebuffer))for(let ge=0;ge<b.__webglFramebuffer.length;ge++)n.deleteFramebuffer(b.__webglFramebuffer[ge]);else n.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&n.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let ge=0;ge<b.__webglColorRenderbuffer.length;ge++)b.__webglColorRenderbuffer[ge]&&n.deleteRenderbuffer(b.__webglColorRenderbuffer[ge]);b.__webglDepthRenderbuffer&&n.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let Te=R.textures;for(let ge=0,Le=Te.length;ge<Le;ge++){let Ne=i.get(Te[ge]);Ne.__webglTexture&&(n.deleteTexture(Ne.__webglTexture),o.memory.textures--),i.remove(Te[ge])}i.remove(R)}let Z=0;function ie(){Z=0}function ae(){return Z}function Ie(R){Z=R}function z(){let R=Z;return R>=r.maxTextures&&dt("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+r.maxTextures),Z+=1,R}function C(R){let b=[];return b.push(R.wrapS),b.push(R.wrapT),b.push(R.wrapR||0),b.push(R.magFilter),b.push(R.minFilter),b.push(R.anisotropy),b.push(R.internalFormat),b.push(R.format),b.push(R.type),b.push(R.generateMipmaps),b.push(R.mipmapsAutoUpdate),b.push(R.premultiplyAlpha),b.push(R.flipY),b.push(R.unpackAlignment),b.push(R.colorSpace),b.join()}function H(R,b){let K=i.get(R);if(R.isVideoTexture&&nn(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&K.__version!==R.version){let Te=R.image;if(Te===null)dt("WebGLRenderer: Texture marked for update but no image data found.");else if(Te.complete===!1)dt("WebGLRenderer: Texture marked for update but image is incomplete");else{me(K,R,b);return}}else R.isExternalTexture&&(K.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,K.__webglTexture,n.TEXTURE0+b)}function G(R,b){let K=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&K.__version!==R.version){me(K,R,b);return}else R.isExternalTexture&&(K.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,K.__webglTexture,n.TEXTURE0+b)}function $(R,b){let K=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&K.__version!==R.version){me(K,R,b);return}t.bindTexture(n.TEXTURE_3D,K.__webglTexture,n.TEXTURE0+b)}function W(R,b){let K=i.get(R);if(R.version>0&&K.__version!==R.version){Re(K,R,b);return}t.bindTexture(n.TEXTURE_CUBE_MAP,K.__webglTexture,n.TEXTURE0+b)}let pe={[oi]:n.REPEAT,[vr]:n.CLAMP_TO_EDGE,[_h]:n.MIRRORED_REPEAT},Qe={[An]:n.NEAREST,[yg]:n.NEAREST_MIPMAP_NEAREST,[Ul]:n.NEAREST_MIPMAP_LINEAR,[pi]:n.LINEAR,[Jh]:n.LINEAR_MIPMAP_NEAREST,[jr]:n.LINEAR_MIPMAP_LINEAR},be={[bg]:n.NEVER,[Jd]:n.ALWAYS,[Sg]:n.LESS,[Yd]:n.LEQUAL,[Eg]:n.EQUAL,[Qd]:n.GEQUAL,[wg]:n.GREATER,[Tg]:n.NOTEQUAL};function Ve(R,b){if(b.type===Vi&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===pi||b.magFilter===Jh||b.magFilter===Ul||b.magFilter===jr||b.minFilter===pi||b.minFilter===Jh||b.minFilter===Ul||b.minFilter===jr)&&dt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(R,n.TEXTURE_WRAP_S,pe[b.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,pe[b.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,pe[b.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,Qe[b.magFilter]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,Qe[b.minFilter]),b.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,be[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===An||b.minFilter!==Ul&&b.minFilter!==jr||b.type===Vi&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){let K=e.get("EXT_texture_filter_anisotropic");n.texParameterf(R,K.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function Ae(R,b){let K=!1;R.__webglInit===void 0&&(R.__webglInit=!0,b.addEventListener("dispose",L),P(b));let Te=b.source,ge=d.get(Te);ge===void 0&&(ge={},d.set(Te,ge));let Le=C(b);if(Le!==R.__cacheKey){ge[Le]===void 0&&(ge[Le]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,K=!0),ge[Le].usedTimes++;let Ne=ge[R.__cacheKey];Ne!==void 0&&(ge[R.__cacheKey].usedTimes--,Ne.usedTimes===0&&q(b)),R.__cacheKey=Le,R.__webglTexture=ge[Le].texture}return K}function ee(R,b,K){return Math.floor(Math.floor(R/K)/b)}function _e(R,b,K,Te){let Le=R.updateRanges;if(Le.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,b.width,b.height,K,Te,b.data);else{Le.sort((U,ue)=>U.start-ue.start);let Ne=0;for(let U=1;U<Le.length;U++){let ue=Le[Ne],oe=Le[U],Oe=ue.start+ue.count,De=ee(oe.start,b.width,4),Fe=ee(ue.start,b.width,4);oe.start<=Oe+1&&De===Fe&&ee(oe.start+oe.count-1,b.width,4)===De?ue.count=Math.max(ue.count,oe.start+oe.count-ue.start):(++Ne,Le[Ne]=oe)}Le.length=Ne+1;let se=t.getParameter(n.UNPACK_ROW_LENGTH),ce=t.getParameter(n.UNPACK_SKIP_PIXELS),ke=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,b.width);for(let U=0,ue=Le.length;U<ue;U++){let oe=Le[U],Oe=Math.floor(oe.start/4),De=Math.ceil(oe.count/4),Fe=Oe%b.width,at=Math.floor(Oe/b.width),Ct=De,Pe=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,Fe),t.pixelStorei(n.UNPACK_SKIP_ROWS,at),t.texSubImage2D(n.TEXTURE_2D,0,Fe,at,Ct,Pe,K,Te,b.data)}R.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,se),t.pixelStorei(n.UNPACK_SKIP_PIXELS,ce),t.pixelStorei(n.UNPACK_SKIP_ROWS,ke)}}function me(R,b,K){let Te=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(Te=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(Te=n.TEXTURE_3D);let ge=Ae(R,b),Le=b.source;t.bindTexture(Te,R.__webglTexture,n.TEXTURE0+K);let Ne=i.get(Le);if(Le.version!==Ne.__version||ge===!0){if(t.activeTexture(n.TEXTURE0+K),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){let Pe=Dt.getPrimaries(Dt.workingColorSpace),lt=b.colorSpace===ar?null:Dt.getPrimaries(b.colorSpace),Tt=b.colorSpace===ar||Pe===lt?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Tt)}t.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment);let ce=v(b.image,!1,r.maxTextureSize);ce=ot(b,ce);let ke=s.convert(b.format,b.colorSpace),U=s.convert(b.type),ue=w(b.internalFormat,ke,U,b.normalized,b.colorSpace,b.isVideoTexture);Ve(Te,b);let oe,Oe=b.mipmaps,De=b.isVideoTexture!==!0,Fe=Ne.__version===void 0||ge===!0,at=Le.dataReady,Ct=S(b,ce);if(b.isDepthTexture)ue=y(b.format===or,b.type),Fe&&(De?t.texStorage2D(n.TEXTURE_2D,1,ue,ce.width,ce.height):t.texImage2D(n.TEXTURE_2D,0,ue,ce.width,ce.height,0,ke,U,null));else if(b.isDataTexture)if(Oe.length>0){De&&Fe&&t.texStorage2D(n.TEXTURE_2D,Ct,ue,Oe[0].width,Oe[0].height);for(let Pe=0,lt=Oe.length;Pe<lt;Pe++)oe=Oe[Pe],De?at&&t.texSubImage2D(n.TEXTURE_2D,Pe,0,0,oe.width,oe.height,ke,U,oe.data):t.texImage2D(n.TEXTURE_2D,Pe,ue,oe.width,oe.height,0,ke,U,oe.data);b.generateMipmaps=!1}else De?(Fe&&t.texStorage2D(n.TEXTURE_2D,Ct,ue,ce.width,ce.height),at&&_e(b,ce,ke,U)):t.texImage2D(n.TEXTURE_2D,0,ue,ce.width,ce.height,0,ke,U,ce.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){De&&Fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ct,ue,Oe[0].width,Oe[0].height,ce.depth);for(let Pe=0,lt=Oe.length;Pe<lt;Pe++)if(oe=Oe[Pe],b.format!==Ii)if(ke!==null)if(De){if(at)if(b.layerUpdates.size>0){let Tt=sp(oe.width,oe.height,b.format,b.type);for(let Xe of b.layerUpdates){let en=oe.data.subarray(Xe*Tt/oe.data.BYTES_PER_ELEMENT,(Xe+1)*Tt/oe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Pe,0,0,Xe,oe.width,oe.height,1,ke,en)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Pe,0,0,0,oe.width,oe.height,ce.depth,ke,oe.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Pe,ue,oe.width,oe.height,ce.depth,0,oe.data,0,0);else dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else De?at&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,Pe,0,0,0,oe.width,oe.height,ce.depth,ke,U,oe.data):t.texImage3D(n.TEXTURE_2D_ARRAY,Pe,ue,oe.width,oe.height,ce.depth,0,ke,U,oe.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{De&&Fe&&t.texStorage2D(n.TEXTURE_2D,Ct,ue,Oe[0].width,Oe[0].height);for(let Pe=0,lt=Oe.length;Pe<lt;Pe++)oe=Oe[Pe],b.format!==Ii?ke!==null?De?at&&t.compressedTexSubImage2D(n.TEXTURE_2D,Pe,0,0,oe.width,oe.height,ke,oe.data):t.compressedTexImage2D(n.TEXTURE_2D,Pe,ue,oe.width,oe.height,0,oe.data):dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):De?at&&t.texSubImage2D(n.TEXTURE_2D,Pe,0,0,oe.width,oe.height,ke,U,oe.data):t.texImage2D(n.TEXTURE_2D,Pe,ue,oe.width,oe.height,0,ke,U,oe.data)}else if(b.isDataArrayTexture)if(De){if(Fe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ct,ue,ce.width,ce.height,ce.depth),at)if(b.layerUpdates.size>0){let Pe=sp(ce.width,ce.height,b.format,b.type);for(let lt of b.layerUpdates){let Tt=ce.data.subarray(lt*Pe/ce.data.BYTES_PER_ELEMENT,(lt+1)*Pe/ce.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,lt,ce.width,ce.height,1,ke,U,Tt)}b.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ce.width,ce.height,ce.depth,ke,U,ce.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ue,ce.width,ce.height,ce.depth,0,ke,U,ce.data);else if(b.isData3DTexture)De?(Fe&&t.texStorage3D(n.TEXTURE_3D,Ct,ue,ce.width,ce.height,ce.depth),at&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ce.width,ce.height,ce.depth,ke,U,ce.data)):t.texImage3D(n.TEXTURE_3D,0,ue,ce.width,ce.height,ce.depth,0,ke,U,ce.data);else if(b.isFramebufferTexture){if(Fe)if(De)t.texStorage2D(n.TEXTURE_2D,Ct,ue,ce.width,ce.height);else{let Pe=ce.width,lt=ce.height;for(let Tt=0;Tt<Ct;Tt++)t.texImage2D(n.TEXTURE_2D,Tt,ue,Pe,lt,0,ke,U,null),Pe>>=1,lt>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in n){let Pe=n.canvas;if(Pe.hasAttribute("layoutsubtree")||Pe.setAttribute("layoutsubtree","true"),ce.parentNode!==Pe){Pe.appendChild(ce),f.add(b),Pe.onpaint=lt=>{let Tt=lt.changedElements;for(let Xe of f)Tt.includes(Xe.image)&&(Xe.needsUpdate=!0)},Pe.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,ce);else{let Tt=n.RGBA,Xe=n.RGBA,en=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Tt,Xe,en,ce)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Oe.length>0){if(De&&Fe){let Pe=ht(Oe[0]);t.texStorage2D(n.TEXTURE_2D,Ct,ue,Pe.width,Pe.height)}for(let Pe=0,lt=Oe.length;Pe<lt;Pe++)oe=Oe[Pe],De?at&&t.texSubImage2D(n.TEXTURE_2D,Pe,0,0,ke,U,oe):t.texImage2D(n.TEXTURE_2D,Pe,ue,ke,U,oe);b.generateMipmaps=!1}else if(De){if(Fe){let Pe=ht(ce);t.texStorage2D(n.TEXTURE_2D,Ct,ue,Pe.width,Pe.height)}at&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ke,U,ce)}else t.texImage2D(n.TEXTURE_2D,0,ue,ke,U,ce);_(b)&&b.mipmapsAutoUpdate===!0&&M(Te),Ne.__version=Le.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function Re(R,b,K){if(b.image.length!==6)return;let Te=Ae(R,b),ge=b.source;t.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+K);let Le=i.get(ge);if(ge.version!==Le.__version||Te===!0){t.activeTexture(n.TEXTURE0+K);let Ne=Dt.getPrimaries(Dt.workingColorSpace),se=b.colorSpace===ar?null:Dt.getPrimaries(b.colorSpace),ce=b.colorSpace===ar||Ne===se?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ce);let ke=b.isCompressedTexture||b.image[0].isCompressedTexture,U=b.image[0]&&b.image[0].isDataTexture,ue=[];for(let Xe=0;Xe<6;Xe++)!ke&&!U?ue[Xe]=v(b.image[Xe],!0,r.maxCubemapSize):ue[Xe]=U?b.image[Xe].image:b.image[Xe],ue[Xe]=ot(b,ue[Xe]);let oe=ue[0],Oe=s.convert(b.format,b.colorSpace),De=s.convert(b.type),Fe=w(b.internalFormat,Oe,De,b.normalized,b.colorSpace),at=b.isVideoTexture!==!0,Ct=Le.__version===void 0||Te===!0,Pe=ge.dataReady,lt=S(b,oe);Ve(n.TEXTURE_CUBE_MAP,b);let Tt;if(b.isDepthTexture){if(Fe=y(b.format===or,b.type),Ct)if(at)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,Fe,oe.width,oe.height);else for(let Xe=0;Xe<6;Xe++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,0,Fe,oe.width,oe.height,0,Oe,De,null)}else if(ke){at&&Ct&&t.texStorage2D(n.TEXTURE_CUBE_MAP,lt,Fe,oe.width,oe.height);for(let Xe=0;Xe<6;Xe++){Tt=ue[Xe].mipmaps;for(let en=0;en<Tt.length;en++){let Hn=Tt[en];b.format!==Ii?Oe!==null?at?Pe&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,en,0,0,Hn.width,Hn.height,Oe,Hn.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,en,Fe,Hn.width,Hn.height,0,Hn.data):dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):at?Pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,en,0,0,Hn.width,Hn.height,Oe,De,Hn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,en,Fe,Hn.width,Hn.height,0,Oe,De,Hn.data)}}}else{if(Tt=b.mipmaps,at&&Ct){Tt.length>0&&lt++;let Xe=ht(ue[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,lt,Fe,Xe.width,Xe.height)}for(let Xe=0;Xe<6;Xe++)if(U){at?Pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,0,0,0,ue[Xe].width,ue[Xe].height,Oe,De,ue[Xe].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,0,Fe,ue[Xe].width,ue[Xe].height,0,Oe,De,ue[Xe].data);for(let en=0;en<Tt.length;en++){let hs=Tt[en].image[Xe].image;at?Pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,en+1,0,0,hs.width,hs.height,Oe,De,hs.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,en+1,Fe,hs.width,hs.height,0,Oe,De,hs.data)}}else{at?Pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,0,0,0,Oe,De,ue[Xe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,0,Fe,Oe,De,ue[Xe]);for(let en=0;en<Tt.length;en++){let Hn=Tt[en];at?Pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,en+1,0,0,Oe,De,Hn.image[Xe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Xe,en+1,Fe,Oe,De,Hn.image[Xe])}}}_(b)&&b.mipmapsAutoUpdate===!0&&M(n.TEXTURE_CUBE_MAP),Le.__version=ge.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function F(R,b,K,Te,ge,Le){let Ne=s.convert(K.format,K.colorSpace),se=s.convert(K.type),ce=w(K.internalFormat,Ne,se,K.normalized,K.colorSpace),ke=i.get(b),U=i.get(K);if(U.__renderTarget=b,!ke.__hasExternalTextures){let ue=Math.max(1,b.width>>Le),oe=Math.max(1,b.height>>Le);ge===n.TEXTURE_3D||ge===n.TEXTURE_2D_ARRAY?t.texImage3D(ge,Le,ce,ue,oe,b.depth,0,Ne,se,null):t.texImage2D(ge,Le,ce,ue,oe,0,Ne,se,null)}t.bindFramebuffer(n.FRAMEBUFFER,R),Ce(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Te,ge,U.__webglTexture,0,Ht(b)):(ge===n.TEXTURE_2D||ge>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ge<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,Te,ge,U.__webglTexture,Le),t.bindFramebuffer(n.FRAMEBUFFER,null)}function de(R,b,K){if(n.bindRenderbuffer(n.RENDERBUFFER,R),b.depthBuffer){let Te=b.depthTexture,ge=Te&&Te.isDepthTexture?Te.type:null,Le=y(b.stencilBuffer,ge),Ne=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;Ce(b)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ht(b),Le,b.width,b.height):K?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ht(b),Le,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,Le,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ne,n.RENDERBUFFER,R)}else{let Te=b.textures;for(let ge=0;ge<Te.length;ge++){let Le=Te[ge],Ne=s.convert(Le.format,Le.colorSpace),se=s.convert(Le.type),ce=w(Le.internalFormat,Ne,se,Le.normalized,Le.colorSpace);Ce(b)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ht(b),ce,b.width,b.height):K?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ht(b),ce,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,ce,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Q(R,b,K){let Te=b.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,R),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ge=i.get(b.depthTexture);ge.__renderTarget=b;let Le=Te?b.depthTexture.image[0]:b.depthTexture.image;(!ge.__webglTexture||Le.width!==b.width||Le.height!==b.height)&&(Le.width=b.width,Le.height=b.height,b.depthTexture.needsUpdate=!0),Te?W(b.depthTexture,0):H(b.depthTexture,0);let Ne=ge.__webglTexture,se=Ht(b),ce=Te?n.TEXTURE_CUBE_MAP_POSITIVE_X+K:n.TEXTURE_2D,ke=b.depthTexture.format===or?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(b.depthTexture.format===Yr)Ce(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ke,ce,Ne,0,se):n.framebufferTexture2D(n.FRAMEBUFFER,ke,ce,Ne,0);else if(b.depthTexture.format===or)Ce(b)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ke,ce,Ne,0,se):n.framebufferTexture2D(n.FRAMEBUFFER,ke,ce,Ne,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Se(R){let b=i.get(R),K=R.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==R.depthTexture){let Te=R.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),Te){let ge=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,Te.removeEventListener("dispose",ge)};Te.addEventListener("dispose",ge),b.__depthDisposeCallback=ge}b.__boundDepthTexture=Te}if(R.depthTexture&&!b.__autoAllocateDepthBuffer)if(K)for(let Te=0;Te<6;Te++)Q(b.__webglFramebuffer[Te],R,Te);else R.texture.mipmaps.length>0?Q(b.__webglFramebuffer[0],R,0):Q(b.__webglFramebuffer,R,0);else if(K){b.__webglDepthbuffer=[];for(let Te=0;Te<6;Te++)if(t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[Te]),b.__webglDepthbuffer[Te]===void 0)b.__webglDepthbuffer[Te]=n.createRenderbuffer(),de(b.__webglDepthbuffer[Te],R,!1);else{let ge=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Le=b.__webglDepthbuffer[Te];n.bindRenderbuffer(n.RENDERBUFFER,Le),n.framebufferRenderbuffer(n.FRAMEBUFFER,ge,n.RENDERBUFFER,Le)}}else if(R.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=n.createRenderbuffer(),de(b.__webglDepthbuffer,R,!1);else{let ge=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Le=b.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,Le),n.framebufferRenderbuffer(n.FRAMEBUFFER,ge,n.RENDERBUFFER,Le)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function we(R,b,K){let Te=i.get(R);b!==void 0&&F(Te.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),K!==void 0&&Se(R)}function $e(R){let b=R.texture,K=i.get(R),Te=i.get(b);R.addEventListener("dispose",O),P(R);let ge=R.textures,Le=R.isWebGLCubeRenderTarget===!0,Ne=ge.length>1;if(Ne||(Te.__webglTexture===void 0&&(Te.__webglTexture=n.createTexture()),Te.__version=b.version,o.memory.textures++),Le){K.__webglFramebuffer=[];for(let se=0;se<6;se++)if(b.mipmaps.length>0){K.__webglFramebuffer[se]=[];for(let ce=0;ce<b.mipmaps.length;ce++)K.__webglFramebuffer[se][ce]=n.createFramebuffer()}else K.__webglFramebuffer[se]=n.createFramebuffer()}else{if(b.mipmaps.length>0){K.__webglFramebuffer=[];for(let se=0;se<b.mipmaps.length;se++)K.__webglFramebuffer[se]=n.createFramebuffer()}else K.__webglFramebuffer=n.createFramebuffer();if(Ne)for(let se=0,ce=ge.length;se<ce;se++){let ke=i.get(ge[se]);ke.__webglTexture===void 0&&(ke.__webglTexture=n.createTexture(),o.memory.textures++)}if(R.samples>0&&Ce(R)===!1){K.__webglMultisampledFramebuffer=n.createFramebuffer(),K.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,K.__webglMultisampledFramebuffer);for(let se=0;se<ge.length;se++){let ce=ge[se];K.__webglColorRenderbuffer[se]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,K.__webglColorRenderbuffer[se]);let ke=s.convert(ce.format,ce.colorSpace),U=s.convert(ce.type),ue=w(ce.internalFormat,ke,U,ce.normalized,ce.colorSpace,R.isXRRenderTarget===!0),oe=Ht(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,oe,ue,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+se,n.RENDERBUFFER,K.__webglColorRenderbuffer[se])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(K.__webglDepthRenderbuffer=n.createRenderbuffer(),de(K.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Le){t.bindTexture(n.TEXTURE_CUBE_MAP,Te.__webglTexture),Ve(n.TEXTURE_CUBE_MAP,b);for(let se=0;se<6;se++)if(b.mipmaps.length>0)for(let ce=0;ce<b.mipmaps.length;ce++)F(K.__webglFramebuffer[se][ce],R,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+se,ce);else F(K.__webglFramebuffer[se],R,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+se,0);_(b)?M(n.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}else if(Ne){for(let se=0,ce=ge.length;se<ce;se++){let ke=ge[se],U=i.get(ke),ue=n.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ue=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ue,U.__webglTexture),Ve(ue,ke),F(K.__webglFramebuffer,R,ke,n.COLOR_ATTACHMENT0+se,ue,0),_(ke)&&M(ue)}t.unbindTexture()}else{let se=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(se=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(se,Te.__webglTexture),Ve(se,b),b.mipmaps.length>0)for(let ce=0;ce<b.mipmaps.length;ce++)F(K.__webglFramebuffer[ce],R,b,n.COLOR_ATTACHMENT0,se,ce);else F(K.__webglFramebuffer,R,b,n.COLOR_ATTACHMENT0,se,0);_(b)?M(se):b.mipmaps.length>0&&n.texParameteri(se,n.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}R.depthBuffer&&Se(R)}function D(R){let b=R.textures;for(let K=0,Te=b.length;K<Te;K++){let ge=b[K];if(_(ge)&&ge.mipmapsAutoUpdate===!0){let Le=T(R),Ne=i.get(ge).__webglTexture;t.bindTexture(Le,Ne),M(Le),t.unbindTexture()}}}let xt=[];function rt(R){if(R.samples>0){if(Ce(R)===!1){let b=R.textures,K=R.width,Te=R.height,ge=n.COLOR_BUFFER_BIT,Le=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ne=i.get(R),se=b.length>1;if(se)for(let ke=0;ke<b.length;ke++)t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ke,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ke,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ne.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglFramebuffer);for(let ke=0;ke<b.length;ke++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(ge|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(ge|=n.STENCIL_BUFFER_BIT)),se){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ne.__webglColorRenderbuffer[ke]);let U=i.get(b[ke]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,U,0)}n.blitFramebuffer(0,0,K,Te,0,0,K,Te,ge,n.NEAREST),l===!0&&(xt.length=0,xt.push(n.COLOR_ATTACHMENT0+ke),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&xt.push(Le),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,xt))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),se)for(let ke=0;ke<b.length;ke++){t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ke,n.RENDERBUFFER,Ne.__webglColorRenderbuffer[ke]);let U=i.get(b[ke]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ke,n.TEXTURE_2D,U,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let b=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[b])}}}function Ht(R){return Math.min(r.maxSamples,R.samples)}function Ce(R){let b=i.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function nn(R){let b=o.render.frame;h.get(R)!==b&&(h.set(R,b),R.update())}function ot(R,b){let K=R.colorSpace,Te=R.format,ge=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||K!==Qa&&K!==ar&&(Dt.getTransfer(K)===Wt?(Te!==Ii||ge!==ai)&&dt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ut("WebGLTextures: Unsupported texture color space:",K)),b}function ht(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=z,this.resetTextureUnits=ie,this.getTextureUnits=ae,this.setTextureUnits=Ie,this.setTexture2D=H,this.setTexture2DArray=G,this.setTexture3D=$,this.setTextureCube=W,this.rebindTextures=we,this.setupRenderTarget=$e,this.updateRenderTargetMipmap=D,this.updateMultisampleRenderTarget=rt,this.setupDepthRenderbuffer=Se,this.setupFrameBufferTexture=F,this.useMultisampledRTT=Ce,this.dispose=X}function rE(n,e){function t(i,r=ar){let s,o=Dt.getTransfer(r);if(i===ai)return n.UNSIGNED_BYTE;if(i===ef)return n.UNSIGNED_SHORT_4_4_4_4;if(i===tf)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Xd)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===qd)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Vd)return n.BYTE;if(i===Wd)return n.SHORT;if(i===sa)return n.UNSIGNED_SHORT;if(i===jh)return n.INT;if(i===sr)return n.UNSIGNED_INT;if(i===Vi)return n.FLOAT;if(i===Wn)return n.HALF_FLOAT;if(i===Zd)return n.ALPHA;if(i===Kd)return n.RGB;if(i===Ii)return n.RGBA;if(i===Yr)return n.DEPTH_COMPONENT;if(i===or)return n.DEPTH_STENCIL;if(i===nf)return n.RED;if(i===rf)return n.RED_INTEGER;if(i===Es)return n.RG;if(i===sf)return n.RG_INTEGER;if(i===of)return n.RGBA_INTEGER;if(i===Fl||i===Ol||i===Bl||i===zl)if(o===Wt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===Fl)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Ol)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Bl)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===zl)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===Fl)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Ol)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Bl)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===zl)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===af||i===lf||i===cf||i===hf)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===af)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===lf)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===cf)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===hf)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ff||i===uf||i===df||i===pf||i===mf||i===Hl||i===gf)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===ff||i===uf)return o===Wt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===df)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===pf)return s.COMPRESSED_R11_EAC;if(i===mf)return s.COMPRESSED_SIGNED_R11_EAC;if(i===Hl)return s.COMPRESSED_RG11_EAC;if(i===gf)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===xf||i===yf||i===vf||i===Mf||i===_f||i===bf||i===Sf||i===Ef||i===wf||i===Tf||i===Af||i===Rf||i===Cf||i===Pf)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===xf)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===yf)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===vf)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Mf)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===_f)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===bf)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Sf)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ef)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===wf)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Tf)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Af)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Rf)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Cf)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Pf)return o===Wt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Lf||i===If||i===kf)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===Lf)return o===Wt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===If)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===kf)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Df||i===Nf||i===Gl||i===Uf)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===Df)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Nf)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Gl)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Uf)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===es?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var sE=\`
void main() {

	gl_Position = vec4( position, 1.0 );

}\`,oE=\`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}\`,vp=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new hl(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new On({vertexShader:sE,fragmentShader:oE,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ye(new ln(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Mp=class extends Mr{constructor(e,t){super();let i=this,r=null,s=1,o=null,a="local-floor",l=1,c=null,h=null,f=null,u=null,d=null,g=null,x=typeof XRWebGLBinding<"u",p=new vp,m={},v=t.getContextAttributes(),_=null,M=null,T=[],w=[],y=new Ee,S=null,P=null,A=new si;A.viewport=new dn;let L=new si;L.viewport=new dn;let O=[A,L],V=new Xh,N=null,X=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(C){let H=T[C];return H===void 0&&(H=new Xo,T[C]=H),H.getTargetRaySpace()},this.getControllerGrip=function(C){let H=T[C];return H===void 0&&(H=new Xo,T[C]=H),H.getGripSpace()},this.getHand=function(C){let H=T[C];return H===void 0&&(H=new Xo,T[C]=H),H.getHandSpace()};function j(C){let H=w.indexOf(C.inputSource);if(H===-1)return;let G=T[H];G!==void 0&&(G.update(C.inputSource,C.frame,c||o),G.dispatchEvent({type:C.type,data:C.inputSource}))}function q(){r.removeEventListener("select",j),r.removeEventListener("selectstart",j),r.removeEventListener("selectend",j),r.removeEventListener("squeeze",j),r.removeEventListener("squeezestart",j),r.removeEventListener("squeezeend",j),r.removeEventListener("end",q),r.removeEventListener("inputsourceschange",Me);for(let C=0;C<T.length;C++){let H=w[C];H!==null&&(w[C]=null,T[C].disconnect(H))}N=null,X=null,p.reset();for(let C in m)delete m[C];if(e.setRenderTarget(_),d=null,u=null,f=null,r=null,M=null,z.stop(),i.isPresenting=!1,e.setPixelRatio(S),e.setSize(y.width,y.height,!1),P!==null){let C=P.camera;C.fov=P.fov,C.zoom=P.zoom,C.updateProjectionMatrix(),P=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(C){s=C,i.isPresenting===!0&&dt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(C){a=C,i.isPresenting===!0&&dt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(C){c=C},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&x&&(f=new XRWebGLBinding(r,t)),f},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(C){if(r=C,r!==null){if(_=e.getRenderTarget(),r.addEventListener("select",j),r.addEventListener("selectstart",j),r.addEventListener("selectend",j),r.addEventListener("squeeze",j),r.addEventListener("squeezestart",j),r.addEventListener("squeezeend",j),r.addEventListener("end",q),r.addEventListener("inputsourceschange",Me),v.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(y),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let G=null,$=null,W=null;v.depth&&(W=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,G=v.stencil?or:Yr,$=v.stencil?es:sr);let pe={colorFormat:t.RGBA8,depthFormat:W,scaleFactor:s};f=this.getBinding(),u=f.createProjectionLayer(pe),r.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),M=new Dn(u.textureWidth,u.textureHeight,{format:Ii,type:ai,depthTexture:new rr(u.textureWidth,u.textureHeight,$,void 0,void 0,void 0,void 0,void 0,void 0,G),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let G={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(r,t,G),r.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new Dn(d.framebufferWidth,d.framebufferHeight,{format:Ii,type:ai,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await r.requestReferenceSpace(a),z.setContext(r),z.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function Me(C){for(let H=0;H<C.removed.length;H++){let G=C.removed[H],$=w.indexOf(G);$>=0&&(w[$]=null,T[$].disconnect(G))}for(let H=0;H<C.added.length;H++){let G=C.added[H],$=w.indexOf(G);if($===-1){for(let pe=0;pe<T.length;pe++)if(pe>=w.length){w.push(G),$=pe;break}else if(w[pe]===null){w[pe]=G,$=pe;break}if($===-1)break}let W=T[$];W&&W.connect(G)}}function Z(C,H){H===null?C.matrixWorld.copy(C.matrix):C.matrixWorld.multiplyMatrices(H.matrixWorld,C.matrix),C.matrixWorldInverse.copy(C.matrixWorld).invert()}this.updateCamera=function(C){if(r===null)return;let H=C.near,G=C.far;p.texture!==null&&(p.depthNear>0&&(H=p.depthNear),p.depthFar>0&&(G=p.depthFar)),V.near=L.near=A.near=H,V.far=L.far=A.far=G,(N!==V.near||X!==V.far)&&(r.updateRenderState({depthNear:V.near,depthFar:V.far}),N=V.near,X=V.far),V.layers.mask=C.layers.mask|6,A.layers.mask=V.layers.mask&-5,L.layers.mask=V.layers.mask&-3;let $=C.parent,W=V.cameras;Z(V,$);for(let pe=0;pe<W.length;pe++)Z(W[pe],$);V.projectionMatrix.copy(A.projectionMatrix),V.projectionMatrixInverse.copy(A.projectionMatrixInverse),P===null&&C.isPerspectiveCamera&&(P={camera:C,fov:C.fov,zoom:C.zoom}),ie(C,V,$)};function ie(C,H,G){G===null?C.matrix.copy(H.matrixWorld):(C.matrix.copy(G.matrixWorld),C.matrix.invert(),C.matrix.multiply(H.matrixWorld)),C.matrix.decompose(C.position,C.quaternion,C.scale),C.updateMatrixWorld(!0),C.projectionMatrix.copy(H.projectionMatrix),C.projectionMatrixInverse.copy(H.projectionMatrixInverse),C.isPerspectiveCamera&&(C.fov=Sh*2*Math.atan(1/C.projectionMatrix.elements[5]),C.zoom=1)}this.getCamera=function(){return V},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(C){l=C,u!==null&&(u.fixedFoveation=C),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=C)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(V)},this.getCameraTexture=function(C){return m[C]};let ae=null;function Ie(C,H){if(h=H.getViewerPose(c||o),g=H,h!==null){let G=h.views;d!==null&&(e.setRenderTargetFramebuffer(M,d.framebuffer),e.setRenderTarget(M));let $=!1;G.length!==V.cameras.length&&(V.cameras.length=0,$=!0);for(let be=0;be<G.length;be++){let Ve=G[be],Ae=null;if(d!==null)Ae=d.getViewport(Ve);else{let _e=f.getViewSubImage(u,Ve);Ae=_e.viewport,be===0&&(e.setRenderTargetTextures(M,_e.colorTexture,_e.depthStencilTexture),e.setRenderTarget(M))}let ee=O[be];ee===void 0&&(ee=new si,ee.layers.enable(be),ee.viewport=new dn,O[be]=ee),ee.matrix.fromArray(Ve.transform.matrix),ee.matrix.decompose(ee.position,ee.quaternion,ee.scale),ee.projectionMatrix.fromArray(Ve.projectionMatrix),ee.projectionMatrixInverse.copy(ee.projectionMatrix).invert(),ee.viewport.set(Ae.x,Ae.y,Ae.width,Ae.height),be===0&&(V.matrix.copy(ee.matrix),V.matrix.decompose(V.position,V.quaternion,V.scale)),$===!0&&V.cameras.push(ee)}let W=r.enabledFeatures;if(W&&W.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&x){f=i.getBinding();let be=f.getDepthInformation(G[0]);be&&be.isValid&&be.texture&&p.init(be,r.renderState)}if(W&&W.includes("camera-access")&&x){e.state.unbindTexture(),f=i.getBinding();for(let be=0;be<G.length;be++){let Ve=G[be].camera;if(Ve){let Ae=m[Ve];Ae||(Ae=new hl,m[Ve]=Ae);let ee=f.getCameraImage(Ve);Ae.sourceTexture=ee}}}}for(let G=0;G<T.length;G++){let $=w[G],W=T[G];$!==null&&W!==void 0&&W.update($,H,c||o)}ae&&ae(C,H),H.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:H}),g=null}let z=new c1;z.setAnimationLoop(Ie),this.setAnimationLoop=function(C){ae=C},this.dispose=function(){}}},aE=new wt,v1=new yt;v1.set(-1,0,0,0,1,0,0,0,1);function lE(n,e){function t(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function i(p,m){m.color.getRGB(p.fogColor.value,np(n)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function r(p,m,v,_,M){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?s(p,m):m.isMeshLambertMaterial?(s(p,m),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(s(p,m),f(p,m)):m.isMeshPhongMaterial?(s(p,m),h(p,m),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(s(p,m),u(p,m),m.isMeshPhysicalMaterial&&d(p,m,M)):m.isMeshMatcapMaterial?(s(p,m),g(p,m)):m.isMeshDepthMaterial?s(p,m):m.isMeshDistanceMaterial?(s(p,m),x(p,m)):m.isMeshNormalMaterial?s(p,m):m.isLineBasicMaterial?(o(p,m),m.isLineDashedMaterial&&a(p,m)):m.isPointsMaterial?l(p,m,v,_):m.isSpriteMaterial?c(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function s(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,t(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===_n&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,t(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===_n&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,t(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,t(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);let v=e.get(m),_=v.envMap,M=v.envMapRotation;_&&(p.envMap.value=_,p.envMapRotation.value.setFromMatrix4(aE.makeRotationFromEuler(M)).transpose(),_.isCubeTexture&&_.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(v1),p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,p.aoMapTransform))}function o(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform))}function a(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,v,_){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*v,p.scale.value=_*.5,m.map&&(p.map.value=m.map,t(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function h(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function f(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function u(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function d(p,m,v){p.ior.value=m.ior,m.diffuseRoughness>0&&(p.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===_n&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.retroreflectivity>0&&(p.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=v.texture,p.transmissionSamplerSize.value.set(v.width,v.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function x(p,m){let v=e.get(m).light;p.referencePosition.value.setFromMatrixPosition(v.matrixWorld),p.nearDistance.value=v.shadow.camera.near,p.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function cE(n,e,t,i){let r={},s={};function o(v,_){let M=_.program;i.uniformBlockBinding(v,M,r[v.id])}function a(v,_){let M=r[v.id];M===void 0&&(g(v),M=l(v),r[v.id]=M,v.addEventListener("dispose",p));let T=_.program;i.updateUBOMapping(v,T);let w=e.render.frame;s[v.id]!==w&&(c(v),s[v.id]=w)}function l(v){let _=n.createBuffer(),M=v.__size,T=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,_),n.bufferData(n.UNIFORM_BUFFER,M,T),n.bindBuffer(n.UNIFORM_BUFFER,null),_}function c(v){let _=r[v.id],M=v.uniforms,T=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,_);for(let w=0,y=M.length;w<y;w++){let S=M[w];if(Array.isArray(S))for(let P=0,A=S.length;P<A;P++)h(S[P],w,P,T);else h(S,w,0,T)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(v,_,M,T){if(u(v,_,M,T)===!0){let w=v.__offset,y=v.value;if(Array.isArray(y)){let S=0;for(let P=0;P<y.length;P++){let A=y[P],L=x(A,!0);f(A,v.__data,S),S+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else f(y,v.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,w,v.__data)}}function f(v,_,M){typeof v=="number"||typeof v=="boolean"?_[M]=v:v.isMatrix3?(_[M]=v.elements[0],_[M+1]=v.elements[1],_[M+2]=v.elements[2],_[M+3]=0,_[M+4]=v.elements[3],_[M+5]=v.elements[4],_[M+6]=v.elements[5],_[M+7]=0,_[M+8]=v.elements[6],_[M+9]=v.elements[7],_[M+10]=v.elements[8],_[M+11]=0):ArrayBuffer.isView(v)?_.set(v.subarray(0,_.length-M),M):v.toArray(_,M)}function u(v,_,M,T){let w=v.value,y=_+"_"+M;if(Array.isArray(w)){T[y]===void 0&&(T[y]=[]);let S=T[y],P=!1;for(let A=0;A<w.length;A++)d(w[A],S,A)===!0&&(P=!0);return P}return d(w,T,y)}function d(v,_,M){if(_[M]===void 0)return typeof v=="number"||typeof v=="boolean"?_[M]=v:ArrayBuffer.isView(v)?_[M]=v.slice():_[M]=v.clone(),!0;{let T=_[M];if(typeof v=="number"||typeof v=="boolean"){if(T!==v)return _[M]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(T.equals(v)===!1)return T.copy(v),!0}}return!1}function g(v){let _=v.uniforms,M=0,T=16;for(let y=0,S=_.length;y<S;y++){let P=Array.isArray(_[y])?_[y]:[_[y]];for(let A=0,L=P.length;A<L;A++){let O=P[A],V=Array.isArray(O.value)?O.value:[O.value],N=Array.isArray(_[y])||Array.isArray(O.value),X=M;for(let q=0,Me=V.length;q<Me;q++){let Z=V[q],ie=x(Z,N),ae=M%T,Ie=ae%ie.boundary,z=ae+Ie;M+=Ie,z!==0&&T-z<ie.storage&&(M+=T-z),q===0&&(X=M),M+=ie.storage}let j=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new j((M-X)/Float32Array.BYTES_PER_ELEMENT),O.__offset=X}}let w=M%T;return w>0&&(M+=T-w),v.__size=M,v.__cache={},this}function x(v,_){let M={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(M.boundary=4,M.storage=4):v.isVector2?(M.boundary=8,M.storage=8):v.isVector3||v.isColor?(M.boundary=16,M.storage=12):v.isVector4?(M.boundary=16,M.storage=16):v.isMatrix3?(M.boundary=16,M.storage=48):v.isMatrix4?(M.boundary=16,M.storage=64):v.isTexture?dt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(M.boundary=16,M.storage=v.byteLength):dt("WebGLRenderer: Unsupported uniform value type.",v),_===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function p(v){let _=v.target;_.removeEventListener("dispose",p),n.deleteBuffer(r[_.id]),delete r[_.id],delete s[_.id]}function m(){for(let v in r)n.deleteBuffer(r[v]);r={},s={}}return{bind:o,update:a,dispose:m}}var hE=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Er=null;function fE(){return Er===null&&(Er=new Qr(hE,16,16,Es,Wn),Er.name="DFG_LUT",Er.minFilter=pi,Er.magFilter=pi,Er.wrapS=vr,Er.wrapT=vr,Er.generateMipmaps=!1,Er.needsUpdate=!0),Er}var zf=class{constructor(e={}){let{canvas:t=Ag(),context:i=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:d=ai}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=o;let x=d,p=new Set([of,sf,rf]),m=new Set([ai,sr,sa,es,ef,tf]),v=new Uint32Array(4),_=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},T=null,w=null,y=[],S=[],P=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Sr,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,L=!1,O=null,V=null,N=null,X=null;this._outputColorSpace=Tn;let j=0,q=0,Me=null,Z=-1,ie=null,ae=new dn,Ie=new dn,z=null,C=new it(0),H=0,G=t.width,$=t.height,W=1,pe=null,Qe=null,be=new dn(0,0,G,$),Ve=new dn(0,0,G,$),Ae=!1,ee=new vs,_e=new Ah,me=!1,Re=!1,F=new wt,de=new k,Q=new dn,Se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},we=!1;function $e(){return Me===null?W:1}let D=i;function xt(E,B){return t.getContext(E,B)}let rt,Ht,Ce,nn,ot,ht,R,b,K,Te,ge,Le,Ne,se,ce,ke,U,ue,oe,Oe,De,Fe,at;try{let E={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",\`three.js r\${"187"}\`),t.addEventListener("webglcontextlost",lt,!1),t.addEventListener("webglcontextrestored",Tt,!1),t.addEventListener("webglcontextcreationerror",Xe,!1),D===null){let B="webgl2";if(D=xt(B,E),D===null)throw xt(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ct()}catch(E){throw t.removeEventListener("webglcontextlost",lt,!1),t.removeEventListener("webglcontextrestored",Tt,!1),t.removeEventListener("webglcontextcreationerror",Xe,!1),ut("WebGLRenderer: "+E.message),E}function Ct(){rt=new bS(D),rt.init(),De=new rE(D,rt),Ht=new fS(D,rt,e,De),Ce=new nE(D,rt),Ht.reversedDepthBuffer&&u&&Ce.buffers.depth.setReversed(!0),V=D.createFramebuffer(),N=D.createFramebuffer(),X=D.createFramebuffer(),nn=new wS(D),ot=new G2,ht=new iE(D,rt,Ce,ot,Ht,De,nn),R=new _S(A),b=new AM(D),Fe=new cS(D,b),K=new SS(D,b,nn,Fe),Te=new AS(D,K,b,Fe,nn),ue=new TS(D,Ht,ht),ce=new uS(ot),ge=new H2(A,R,rt,Ht,Fe,ce),Le=new lE(A,ot),Ne=new V2,se=new Y2(rt),U=new lS(A,R,Ce,Te,g,l),ke=new tE(A,Te,Ht),at=new cE(D,nn,Ht,Ce),oe=new hS(D,rt,nn),Oe=new ES(D,rt,nn),nn.programs=ge.programs,A.capabilities=Ht,A.extensions=rt,A.properties=ot,A.renderLists=Ne,A.shadowMap=ke,A.state=Ce,A.info=nn}x!==ai&&(P=new CS(x,t.width,t.height,a,r,s));let Pe=new Mp(A,D);this.xr=Pe,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let E=rt.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=rt.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(E){E!==void 0&&(W=E,this.setSize(G,$,!1))},this.getSize=function(E){return E.set(G,$)},this.setSize=function(E,B,ne=!0){if(Pe.isPresenting){dt("WebGLRenderer: Can't change size while VR device is presenting.");return}G=E,$=B,t.width=Math.floor(E*W),t.height=Math.floor(B*W),ne===!0&&(t.style.width=E+"px",t.style.height=B+"px"),P!==null&&P.setSize(t.width,t.height),this.setViewport(0,0,E,B)},this.getDrawingBufferSize=function(E){return E.set(G*W,$*W).floor()},this.setDrawingBufferSize=function(E,B,ne){G=E,$=B,W=ne,t.width=Math.floor(E*ne),t.height=Math.floor(B*ne),this.setViewport(0,0,E,B)},this.setEffects=function(E){if(x===ai){ut("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let B=0;B<E.length;B++)if(E[B].isOutputPass===!0){dt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(ae)},this.getViewport=function(E){return E.copy(be)},this.setViewport=function(E,B,ne,Y){E.isVector4?be.set(E.x,E.y,E.z,E.w):be.set(E,B,ne,Y),Ce.viewport(ae.copy(be).multiplyScalar($e()).round())},this.getScissor=function(E){return E.copy(Ve)},this.setScissor=function(E,B,ne,Y){E.isVector4?Ve.set(E.x,E.y,E.z,E.w):Ve.set(E,B,ne,Y),Ce.scissor(Ie.copy(Ve).multiplyScalar($e()).round())},this.getScissorTest=function(){return Ae},this.setScissorTest=function(E){Ce.setScissorTest(Ae=E)},this.setOpaqueSort=function(E){pe=E},this.setTransparentSort=function(E){Qe=E},this.getClearColor=function(E){return E.copy(U.getClearColor())},this.setClearColor=function(){U.setClearColor(...arguments)},this.getClearAlpha=function(){return U.getClearAlpha()},this.setClearAlpha=function(){U.setClearAlpha(...arguments)},this.clear=function(E=!0,B=!0,ne=!0){let Y=0;if(E){let J=!1;if(Me!==null){let ze=Me.texture.format;J=p.has(ze)}if(J){let ze=Me.texture.type,je=m.has(ze),Be=U.getClearColor(),Ze=U.getClearAlpha(),st=Be.r,_t=Be.g,Ot=Be.b;je?(v[0]=st,v[1]=_t,v[2]=Ot,v[3]=Ze,D.clearBufferuiv(D.COLOR,0,v)):(_[0]=st,_[1]=_t,_[2]=Ot,_[3]=Ze,D.clearBufferiv(D.COLOR,0,_))}else Y|=D.COLOR_BUFFER_BIT}B&&(Y|=D.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ne&&(Y|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Y!==0&&D.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),O=E},this.dispose=function(){t.removeEventListener("webglcontextlost",lt,!1),t.removeEventListener("webglcontextrestored",Tt,!1),t.removeEventListener("webglcontextcreationerror",Xe,!1),U.dispose(),Ne.dispose(),se.dispose(),ht.dispose(),ot.dispose(),R.dispose(),Te.dispose(),K.dispose(),Fe.dispose(),at.dispose(),ge.dispose(),Pe.dispose(),Pe.removeEventListener("sessionstart",am),Pe.removeEventListener("sessionend",lm),qs.stop()};function lt(E){E.preventDefault(),el("WebGLRenderer: Context Lost."),L=!0}function Tt(){el("WebGLRenderer: Context Restored."),L=!1;let E=nn.autoReset,B=ke.enabled,ne=ke.autoUpdate,Y=ke.needsUpdate,J=ke.type;Ct(),nn.autoReset=E,ke.enabled=B,ke.autoUpdate=ne,ke.needsUpdate=Y,ke.type=J}function Xe(E){ut("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function en(E){let B=E.target;B.removeEventListener("dispose",en),Hn(B)}function Hn(E){hs(E),ot.remove(E)}function hs(E){let B=ot.get(E).programs;B!==void 0&&(B.forEach(function(ne){ge.releaseProgram(ne)}),E.isShaderMaterial&&ge.releaseShaderCache(E))}this.renderBufferDirect=function(E,B,ne,Y,J,ze){B===null&&(B=Se);let je=J.isMesh&&J.matrixWorld.determinantAffine()<0,Be=hv(E,B,ne,Y,J);Ce.setMaterial(Y,je);let Ze=ne.index,st=1;if(Y.wireframe===!0){if(Ze=K.getWireframeAttribute(ne),Ze===void 0)return;st=2}let _t=ne.drawRange,Ot=ne.attributes.position,et=_t.start*st,Bt=(_t.start+_t.count)*st;ze!==null&&(et=Math.max(et,ze.start*st),Bt=Math.min(Bt,(ze.start+ze.count)*st)),Ze!==null?(et=Math.max(et,0),Bt=Math.min(Bt,Ze.count)):Ot!=null&&(et=Math.max(et,0),Bt=Math.min(Bt,Ot.count));let In=Bt-et;if(In<0||In===1/0)return;Fe.setup(J,Y,Be,ne,Ze);let hn,an=oe;if(Ze!==null&&(hn=b.get(Ze),an=Oe,an.setIndex(hn)),J.isMesh)Y.wireframe===!0?(Ce.setLineWidth(Y.wireframeLinewidth*$e()),an.setMode(D.LINES)):an.setMode(D.TRIANGLES);else if(J.isLine){let ti=Y.linewidth;ti===void 0&&(ti=1),Ce.setLineWidth(ti*$e()),J.isLineSegments?an.setMode(D.LINES):J.isLineLoop?an.setMode(D.LINE_LOOP):an.setMode(D.LINE_STRIP)}else J.isPoints?an.setMode(D.POINTS):J.isSprite&&an.setMode(D.TRIANGLES);if(J.isBatchedMesh)if(rt.get("WEBGL_multi_draw"))an.renderMultiDraw(J._multiDrawStarts,J._multiDrawCounts,J._multiDrawCount);else{let ti=J._multiDrawStarts,tt=J._multiDrawCounts,ui=J._multiDrawCount,Kt=Ze?b.get(Ze).bytesPerElement:1,Zs=ot.get(Y).currentProgram.getUniforms();for(let ni=0;ni<ui;ni++)Zs.setValue(D,"_gl_DrawID",ni),an.render(ti[ni]/Kt,tt[ni])}else if(J.isInstancedMesh)an.renderInstances(et,In,J.count);else if(ne.isInstancedBufferGeometry){let ti=ne._maxInstanceCount!==void 0?ne._maxInstanceCount:1/0,tt=Math.min(ne.instanceCount,ti);an.renderInstances(et,In,tt)}else an.render(et,In)};function om(E,B,ne,Y){O!==null&&E.isNodeMaterial&&O.setObject(Y,E),me===!0&&ce.setState(E,ne,!1),E.transparent===!0&&E.side===Rn&&E.forceSinglePass===!1?(E.side=_n,E.needsUpdate=!0,Fa(E,B,Y),E.side=Ss,E.needsUpdate=!0,Fa(E,B,Y),E.side=Rn):Fa(E,B,Y)}this.compile=function(E,B,ne=null){ne===null&&(ne=E),O!==null&&O.renderStart(E,B,ne),w=se.get(ne),w.init(B),S.push(w),ne.traverseVisible(function(J){J.isLight&&J.layers.test(B.layers)&&(w.pushLight(J),J.castShadow&&w.pushShadow(J))}),E!==ne&&E.traverseVisible(function(J){J.isLight&&J.layers.test(B.layers)&&(w.pushLight(J),J.castShadow&&w.pushShadow(J))}),w.setupLights(),O!==null&&O.updateLights(w.state.lightsArray),Re=this.localClippingEnabled,me=ce.init(this.clippingPlanes,Re),me===!0&&ce.setGlobalState(this.clippingPlanes,B),O!==null&&ke.render(w.state.shadowsArray,ne,B);let Y=new Set;return E.traverse(function(J){if(!(J.isMesh||J.isPoints||J.isLine||J.isSprite))return;let ze=J.material;if(ze)if(Array.isArray(ze))for(let je=0;je<ze.length;je++){let Be=ze[je];om(Be,ne,B,J),Y.add(Be)}else om(ze,ne,B,J),Y.add(ze)}),w=S.pop(),O!==null&&O.renderEnd(),Y},this.compileAsync=function(E,B,ne=null){let Y=this.compile(E,B,ne);return new Promise(J=>{function ze(){if(Y.forEach(function(je){let Ze=ot.get(je).currentProgram;(Ze===void 0||Ze.isReady())&&Y.delete(je)}),Y.size===0){J(E);return}nt(ze,10)}rt.get("KHR_parallel_shader_compile")!==null?ze():nt(ze,10)})};let Yu=null;function lv(E){Yu&&Yu(E)}function am(){qs.stop()}function lm(){qs.start()}let qs=new c1;qs.setAnimationLoop(lv),typeof self<"u"&&qs.setContext(self),this.setAnimationLoop=function(E){Yu=E,Pe.setAnimationLoop(E),E===null?qs.stop():qs.start()},Pe.addEventListener("sessionstart",am),Pe.addEventListener("sessionend",lm),this.render=function(E,B){if(B!==void 0&&B.isCamera!==!0){ut("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;O!==null&&O.renderStart(E,B);let ne=Pe.enabled===!0&&Pe.isPresenting===!0,Y=P!==null&&(Me===null||ne)&&P.begin(A,Me);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),Pe.enabled===!0&&Pe.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(Pe.cameraAutoUpdate===!0&&Pe.updateCamera(B),B=Pe.getCamera()),E.isScene===!0&&E.onBeforeRender(A,E,B,Me),w=se.get(E,S.length),w.init(B),w.state.textureUnits=ht.getTextureUnits(),S.push(w),F.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),B.isArrayCamera?_e.setFromArrayCamera(B):ee.setFromProjectionMatrix(F,zi,B.reversedDepth),Re=this.localClippingEnabled,me=ce.init(this.clippingPlanes,Re),T=Ne.get(E,y.length),T.init(),y.push(T),this.info.render.frame++,Pe.enabled===!0&&Pe.isPresenting===!0){let je=A.xr.getDepthSensingMesh();je!==null&&Qu(je,B,-1/0,A.sortObjects)}Qu(E,B,0,A.sortObjects),T.finish(),O!==null&&O.updateLights(w.state.lightsArray),A.sortObjects===!0&&T.sort(pe,Qe),we=Pe.enabled===!1||Pe.isPresenting===!1||Pe.hasDepthSensing()===!1,we&&U.addToRenderList(T,E),this.info.autoReset===!0&&this.info.reset(),me===!0&&ce.beginShadows();let J=w.state.shadowsArray;if(ke.render(J,E,B),me===!0&&ce.endShadows(),(Y&&P.hasRenderPass())===!1){let je=T.opaque,Be=T.transmissive;if(w.setupLights(),B.isArrayCamera){let Ze=B.cameras;if(Be.length>0)for(let st=0,_t=Ze.length;st<_t;st++){let Ot=Ze[st];hm(je,Be,E,Ot)}we&&U.render(E);for(let st=0,_t=Ze.length;st<_t;st++){let Ot=Ze[st];cm(T,E,Ot,Ot.viewport)}}else Be.length>0&&hm(je,Be,E,B),we&&U.render(E),cm(T,E,B)}Me!==null&&q===0&&(ht.updateMultisampleRenderTarget(Me),ht.updateRenderTargetMipmap(Me)),Y&&P.end(A),E.isScene===!0&&E.onAfterRender(A,E,B),Fe.resetDefaultState(),Z=-1,ie=null,S.pop(),S.length>0?(w=S[S.length-1],ht.setTextureUnits(w.state.textureUnits),me===!0&&ce.setGlobalState(A.clippingPlanes,w.state.camera)):w=null,y.pop(),y.length>0?T=y[y.length-1]:T=null,O!==null&&O.renderEnd()};function Qu(E,B,ne,Y){if(E.visible===!1)return;if(E.layers.test(B.layers)){if(E.isGroup)ne=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(B);else if(E.isLight)w.pushLight(E),E.castShadow&&w.pushShadow(E);else if(E.isSprite){let je=B.isArrayCamera?_e:ee;if(!E.frustumCulled||E.intersectsFrustum(je)){Y&&Q.setFromMatrixPosition(E.matrixWorld).applyMatrix4(F);let Be=Te.update(E),Ze=E.material;Ze.visible&&T.push(E,Be,Ze,ne,Q.z,null,B)}}else if(E.isMesh||E.isLine||E.isPoints){let je=B.isArrayCamera?_e:ee;if(!E.frustumCulled||E.intersectsFrustum(je)){let Be=Te.update(E),Ze=E.material;if(Y&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Q.copy(E.boundingSphere.center)):(Be.boundingSphere===null&&Be.computeBoundingSphere(),Q.copy(Be.boundingSphere.center)),Q.applyMatrix4(E.matrixWorld).applyMatrix4(F)),Array.isArray(Ze)){let st=Be.groups;for(let _t=0,Ot=st.length;_t<Ot;_t++){let et=st[_t],Bt=Ze[et.materialIndex];Bt&&Bt.visible&&T.push(E,Be,Bt,ne,Q.z,et,B)}}else Ze.visible&&T.push(E,Be,Ze,ne,Q.z,null,B)}}}let ze=E.children;for(let je=0,Be=ze.length;je<Be;je++)Qu(ze[je],B,ne,Y)}function cm(E,B,ne,Y){let{opaque:J,transmissive:ze,transparent:je}=E;w.setupLightsView(ne),me===!0&&ce.setGlobalState(A.clippingPlanes,ne),Y&&Ce.viewport(ae.copy(Y)),J.length>0&&Oc(J,B,ne),ze.length>0&&Oc(ze,B,ne),je.length>0&&Oc(je,B,ne),Ce.buffers.depth.setTest(!0),Ce.buffers.depth.setMask(!0),Ce.buffers.color.setMask(!0),Ce.setPolygonOffset(!1)}function hm(E,B,ne,Y){if((ne.isScene===!0?ne.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[Y.id]===void 0){let et=rt.has("EXT_color_buffer_half_float")||rt.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[Y.id]=new Dn(1,1,{generateMipmaps:!0,type:et?Wn:ai,minFilter:jr,samples:Math.max(4,Ht.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Dt.workingColorSpace})}let ze=w.state.transmissionRenderTarget[Y.id],je=Y.viewport||ae;ze.setSize(je.z*A.transmissionResolutionScale,je.w*A.transmissionResolutionScale);let Be=A.getRenderTarget(),Ze=A.getActiveCubeFace(),st=A.getActiveMipmapLevel();A.setRenderTarget(ze),A.getClearColor(C),H=A.getClearAlpha(),H<1&&A.setClearColor(16777215,.5),A.clear(),we&&U.render(ne);let _t=A.toneMapping;A.toneMapping=Sr;let Ot=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),w.setupLightsView(Y),me===!0&&ce.setGlobalState(A.clippingPlanes,Y),Oc(E,ne,Y),ht.updateMultisampleRenderTarget(ze),ht.updateRenderTargetMipmap(ze),rt.has("WEBGL_multisampled_render_to_texture")===!1){let et=!1;for(let Bt=0,In=B.length;Bt<In;Bt++){let hn=B[Bt],{object:an,geometry:ti,material:tt,group:ui}=hn;if(tt.side===Rn&&an.layers.test(Y.layers)){let Kt=tt.side;tt.side=_n,tt.needsUpdate=!0,fm(an,ne,Y,ti,tt,ui),tt.side=Kt,tt.needsUpdate=!0,et=!0}}et===!0&&(ht.updateMultisampleRenderTarget(ze),ht.updateRenderTargetMipmap(ze))}A.setRenderTarget(Be,Ze,st),A.setClearColor(C,H),Ot!==void 0&&(Y.viewport=Ot),A.toneMapping=_t}function Oc(E,B,ne){let Y=B.isScene===!0?B.overrideMaterial:null;for(let J=0,ze=E.length;J<ze;J++){let je=E[J],{object:Be,geometry:Ze,group:st}=je,_t=je.material;_t.allowOverride===!0&&Y!==null&&(_t=Y),Be.layers.test(ne.layers)&&fm(Be,B,ne,Ze,_t,st)}}function fm(E,B,ne,Y,J,ze){O!==null&&J.isNodeMaterial&&O.setObject(E,J),E.onBeforeRender(A,B,ne,Y,J,ze),E.modelViewMatrix.multiplyMatrices(ne.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),J.onBeforeRender(A,B,ne,Y,E,ze),J.transparent===!0&&J.side===Rn&&J.forceSinglePass===!1?(J.side=_n,J.needsUpdate=!0,A.renderBufferDirect(ne,B,Y,J,E,ze),J.side=Ss,J.needsUpdate=!0,A.renderBufferDirect(ne,B,Y,J,E,ze),J.side=Rn):A.renderBufferDirect(ne,B,Y,J,E,ze),E.onAfterRender(A,B,ne,Y,J,ze)}function um(E){let B=0;for(let ne of E)ne.texture!==null&&B++;return B}function Fa(E,B,ne){B.isScene!==!0&&(B=Se);let Y=ot.get(E),J=w.state.lights,ze=w.state.shadowsArray,je=J.state.version,Be=ge.getParameters(E,J.state,ze,B,ne,w.state.lightProbeGridArray),Ze=ge.getProgramCacheKey(Be),st=Y.programs;Y.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?B.environment:null,Y.fog=B.fog;let _t=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;Y.envMap=R.get(E.envMap||Y.environment,_t),Y.envMapRotation=Y.environment!==null&&E.envMap===null?B.environmentRotation:E.envMapRotation,st===void 0&&(E.addEventListener("dispose",en),st=new Map,Y.programs=st,Y.programVariants=new Map);let Ot=st.get(Ze);if(Ot!==void 0){if(Y.currentProgram===Ot&&Y.lightsStateVersion===je)return pm(E,Be),Ot}else Be.uniforms=ge.getUniforms(E),O!==null&&E.isNodeMaterial&&O.build(E,ne,Be),E.onBeforeCompile(Be,A),Ot=ge.acquireProgram(Be,Ze),st.set(Ze,Ot),Y.uniforms=Be.uniforms;let et=Y.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(et.clippingPlanes=ce.uniform),pm(E,Be),Y.needsLights=uv(E),Y.lightsStateVersion=je,Y.needsLights&&(et.ambientLightColor.value=J.state.ambient,et.lightProbe.value=J.state.probe,et.sunLights.value=J.state.sun,et.sunLightShadows.value=J.state.sunShadow,et.directionalLights.value=J.state.directional,et.directionalLightShadows.value=J.state.directionalShadow,et.spotLights.value=J.state.spot,et.spotLightShadows.value=J.state.spotShadow,et.rectAreaLights.value=J.state.rectArea,et.ltc_1.value=J.state.rectAreaLTC1,et.ltc_2.value=J.state.rectAreaLTC2,et.pointLights.value=J.state.point,et.pointLightShadows.value=J.state.pointShadow,et.hemisphereLights.value=J.state.hemi,et.sunShadowMatrix.value=J.state.sunShadowMatrix,et.sunShadowCascade.value=J.state.sunShadowCascade,et.directionalShadowMatrix.value=J.state.directionalShadowMatrix,et.spotLightMatrix.value=J.state.spotLightMatrix,et.spotLightMap.value=J.state.spotLightMap,et.pointShadowMatrix.value=J.state.pointShadowMatrix),Y.numLightProbeGrids=um(w.state.lightProbeGridArray),Y.currentProgram=Ot,Y.uniformsList=null,Ot}function cv(E,B,ne,Y,J){let ze=ot.get(E),je=ze.currentProgram.id+","+Y+","+J,Be=ze.programVariants.get(je);return Be===void 0?(Be=Fa(E,B,ne),ze.programVariants.set(je,Be)):(ze.currentProgram=Be,ze.uniformsList=null,ze.outputColorSpace=Y,ze.toneMapping=J),Be}function dm(E){if(E.uniformsList===null){let B=E.currentProgram.getUniforms();E.uniformsList=aa.seqWithValue(B.seq,E.uniforms)}return E.uniformsList}function pm(E,B){let ne=ot.get(E);ne.outputColorSpace=B.outputColorSpace,ne.batching=B.batching,ne.batchingColor=B.batchingColor,ne.instancing=B.instancing,ne.instancingColor=B.instancingColor,ne.instancingMorph=B.instancingMorph,ne.skinning=B.skinning,ne.morphTargets=B.morphTargets,ne.morphNormals=B.morphNormals,ne.morphColors=B.morphColors,ne.morphTargetsCount=B.morphTargetsCount,ne.numClippingPlanes=B.numClippingPlanes,ne.numIntersection=B.numClipIntersection,ne.vertexAlphas=B.vertexAlphas,ne.vertexTangents=B.vertexTangents,ne.toneMapping=B.toneMapping}function hv(E,B,ne,Y,J){B.isScene!==!0&&(B=Se),ht.resetTextureUnits();let ze=B.fog,je=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial?B.environment:null,Be=Me===null?A.outputColorSpace:Me.isXRRenderTarget===!0?Me.texture.colorSpace:Dt.workingColorSpace,Ze=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial&&!Y.envMap||Y.isMeshPhongMaterial&&!Y.envMap,st=R.get(Y.envMap||je,Ze),_t=Y.vertexColors===!0&&!!ne.attributes.color&&ne.attributes.color.itemSize===4,Ot=!!ne.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),et=!!ne.morphAttributes.position,Bt=!!ne.morphAttributes.normal,In=!!ne.morphAttributes.color,hn=Sr;Y.toneMapped&&(Me===null||Me.isXRRenderTarget===!0)&&(hn=A.toneMapping);let an=ne.morphAttributes.position||ne.morphAttributes.normal||ne.morphAttributes.color,ti=an!==void 0?an.length:0,tt=ot.get(Y),ui=w.state.lights;if(me===!0&&(Re===!0||E!==ie)){let xn=E===ie&&Y.id===Z;ce.setState(Y,E,xn)}let Kt=!1,Zs=!1;Y.version===tt.__version?tt.needsLights&&tt.lightsStateVersion!==ui.state.version||J.isBatchedMesh&&tt.batching===!1||!J.isBatchedMesh&&tt.batching===!0||J.isBatchedMesh&&tt.batchingColor===!0&&J._colorsTexture===null||J.isBatchedMesh&&tt.batchingColor===!1&&J._colorsTexture!==null||J.isInstancedMesh&&tt.instancing===!1||!J.isInstancedMesh&&tt.instancing===!0||J.isSkinnedMesh&&tt.skinning===!1||!J.isSkinnedMesh&&tt.skinning===!0||J.isInstancedMesh&&tt.instancingColor===!0&&J.instanceColor===null||J.isInstancedMesh&&tt.instancingColor===!1&&J.instanceColor!==null||J.isInstancedMesh&&tt.instancingMorph===!0&&J.morphTexture===null||J.isInstancedMesh&&tt.instancingMorph===!1&&J.morphTexture!==null||tt.envMap!==st||Y.fog===!0&&tt.fog!==ze||tt.numClippingPlanes!==void 0&&(tt.numClippingPlanes!==ce.numPlanes||tt.numIntersection!==ce.numIntersection)||tt.vertexAlphas!==_t||tt.vertexTangents!==Ot||tt.morphTargets!==et||tt.morphNormals!==Bt||tt.morphColors!==In||tt.morphTargetsCount!==ti||tt.numLightProbeGrids!==um(w.state.lightProbeGridArray)?Kt=!0:(tt.outputColorSpace!==Be||tt.toneMapping!==hn)&&(Zs=!0):(Kt=!0,tt.__version=Y.version);let ni=tt.currentProgram;(Kt===!0||Zs===!0)&&(ni=Zs===!0?cv(Y,B,J,Be,hn):Fa(Y,B,J),O&&Y.isNodeMaterial&&O.onUpdateProgram(Y,ni,tt));let Bc=!1,fs=!1,Ks=!1,Gt=ni.getUniforms(),Kn=tt.uniforms;if(Ce.useProgram(ni.program)&&(Bc=!0,fs=!0,Ks=!0),Y.id!==Z&&(Z=Y.id,fs=!0),Bc||ie!==E){Ce.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),Gt.setValue(D,"projectionMatrix",E.projectionMatrix),Gt.setValue(D,"viewMatrix",E.matrixWorldInverse);let Gn=Gt.map.cameraPosition;Gn!==void 0&&Gn.setValue(D,de.setFromMatrixPosition(E.matrixWorld)),Ht.logarithmicDepthBuffer&&Gt.setValue(D,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&Gt.setValue(D,"isOrthographic",E.isOrthographicCamera===!0),ie!==E&&(ie=E,fs=!0,Ks=!0)}if(tt.needsLights&&(ui.state.sunShadowMap.length>0&&Gt.setValue(D,"sunShadowMap",ui.state.sunShadowMap,ht),ui.state.directionalShadowMap.length>0&&Gt.setValue(D,"directionalShadowMap",ui.state.directionalShadowMap,ht),ui.state.spotShadowMap.length>0&&Gt.setValue(D,"spotShadowMap",ui.state.spotShadowMap,ht),ui.state.pointShadowMap.length>0&&Gt.setValue(D,"pointShadowMap",ui.state.pointShadowMap,ht)),J.isSkinnedMesh){Gt.setOptional(D,J,"bindMatrix"),Gt.setOptional(D,J,"bindMatrixInverse");let xn=J.skeleton;xn&&(xn.boneTexture===null&&xn.computeBoneTexture(),Gt.setValue(D,"boneTexture",xn.boneTexture,ht))}J.isBatchedMesh&&(Gt.setOptional(D,J,"batchingTexture"),Gt.setValue(D,"batchingTexture",J._matricesTexture,ht),Gt.setOptional(D,J,"batchingIdTexture"),Gt.setValue(D,"batchingIdTexture",J._indirectTexture,ht),Gt.setOptional(D,J,"batchingColorTexture"),J._colorsTexture!==null&&Gt.setValue(D,"batchingColorTexture",J._colorsTexture,ht));let Yi=ne.morphAttributes;if((Yi.position!==void 0||Yi.normal!==void 0||Yi.color!==void 0)&&ue.update(J,ne,ni),(fs||tt.receiveShadow!==J.receiveShadow)&&(tt.receiveShadow=J.receiveShadow,Gt.setValue(D,"receiveShadow",J.receiveShadow)),(Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial)&&Y.envMap===null&&B.environment!==null&&(Kn.envMapIntensity.value=B.environmentIntensity),Kn.dfgLUT!==void 0&&(Kn.dfgLUT.value=fE()),fs){if(Gt.setValue(D,"toneMappingExposure",A.toneMappingExposure),tt.needsLights&&fv(Kn,Ks),ze&&Y.fog===!0&&Le.refreshFogUniforms(Kn,ze),Le.refreshMaterialUniforms(Kn,Y,W,$,w.state.transmissionRenderTarget[E.id]),tt.needsLights&&tt.numLightProbeGrids>0){let xn=M,Gn=0;for(let Gr of w.state.lightProbeGridArray)Gr.texture!==null&&(xn.textures[Gn]=Gr.texture,xn.min[Gn]=Gr.boundingBox.min,xn.max[Gn]=Gr.boundingBox.max,xn.resolution[Gn]=Gr.resolution,Gn++);for(let Gr in xn)xn[Gr].length=Gn;Kn.probesSH.value=xn.textures,Kn.probesMin.value=xn.min,Kn.probesMax.value=xn.max,Kn.probesResolution.value=xn.resolution}aa.upload(D,dm(tt),Kn,ht)}if(Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(aa.upload(D,dm(tt),Kn,ht),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&Gt.setValue(D,"center",J.center),Gt.setValue(D,"modelViewMatrix",J.modelViewMatrix),Gt.setValue(D,"normalMatrix",J.normalMatrix),Gt.setValue(D,"modelMatrix",J.matrixWorld),Y.uniformsGroups!==void 0){let xn=Y.uniformsGroups;for(let Gn=0,Gr=xn.length;Gn<Gr;Gn++){let gm=xn[Gn];at.update(gm,ni),at.bind(gm,ni)}}return ni}function fv(E,B){E.ambientLightColor.needsUpdate=B,E.lightProbe.needsUpdate=B,E.sunLights.needsUpdate=B,E.sunLightShadows.needsUpdate=B,E.directionalLights.needsUpdate=B,E.directionalLightShadows.needsUpdate=B,E.pointLights.needsUpdate=B,E.pointLightShadows.needsUpdate=B,E.spotLights.needsUpdate=B,E.spotLightShadows.needsUpdate=B,E.rectAreaLights.needsUpdate=B,E.hemisphereLights.needsUpdate=B}function uv(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return q},this.getRenderTarget=function(){return Me},this.setRenderTargetTextures=function(E,B,ne){let Y=ot.get(E);Y.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),ot.get(E.texture).__webglTexture=B,ot.get(E.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:ne,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,B){let ne=ot.get(E);ne.__webglFramebuffer=B,ne.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(E,B=0,ne=0){Me=E,j=B,q=ne;let Y=null,J=!1,ze=!1;if(E){let Be=ot.get(E);if(Be.__useDefaultFramebuffer!==void 0){Ce.bindFramebuffer(D.FRAMEBUFFER,Be.__webglFramebuffer),ae.copy(E.viewport),Ie.copy(E.scissor),z=E.scissorTest,Ce.viewport(ae),Ce.scissor(Ie),Ce.setScissorTest(z),Z=-1;return}else if(Be.__webglFramebuffer===void 0)ht.setupRenderTarget(E);else if(Be.__hasExternalTextures)ht.rebindTextures(E,ot.get(E.texture).__webglTexture,ot.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let _t=E.depthTexture;if(Be.__boundDepthTexture!==_t){if(_t!==null&&ot.has(_t)&&(E.width!==_t.image.width||E.height!==_t.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ht.setupDepthRenderbuffer(E)}}let Ze=E.texture;(Ze.isData3DTexture||Ze.isDataArrayTexture||Ze.isCompressedArrayTexture)&&(ze=!0);let st=ot.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(st[B])?Y=st[B][ne]:Y=st[B],J=!0):E.samples>0&&ht.useMultisampledRTT(E)===!1?Y=ot.get(E).__webglMultisampledFramebuffer:Array.isArray(st)?Y=st[ne]:Y=st,ae.copy(E.viewport),Ie.copy(E.scissor),z=E.scissorTest}else ae.copy(be).multiplyScalar(W).floor(),Ie.copy(Ve).multiplyScalar(W).floor(),z=Ae;if(ne!==0&&(Y=V),Ce.bindFramebuffer(D.FRAMEBUFFER,Y)&&Ce.drawBuffers(E,Y),Ce.viewport(ae),Ce.scissor(Ie),Ce.setScissorTest(z),J){let Be=ot.get(E.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+B,Be.__webglTexture,ne)}else if(ze){let Be=B;for(let Ze=0;Ze<E.textures.length;Ze++){let st=ot.get(E.textures[Ze]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+Ze,st.__webglTexture,ne,Be)}}else if(E!==null&&ne!==0){let Be=ot.get(E.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Be.__webglTexture,ne)}Z=-1};function mm(E){let B=ot.get(E);return(B.__readFormat!==E.format||B.__readType!==E.type)&&(B.__readFormat=E.format,B.__readType=E.type,B.__formatReadable=Ht.textureFormatReadable(E.format),B.__typeReadable=Ht.textureTypeReadable(E.type)),B}this.readRenderTargetPixels=function(E,B,ne,Y,J,ze,je,Be=0){if(!(E&&E.isWebGLRenderTarget)){ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ze=ot.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&je!==void 0&&(Ze=Ze[je],Array.isArray(Ze)&&(Ze=Ze[0])),Ze){Ce.bindFramebuffer(D.FRAMEBUFFER,Ze);try{let st=E.textures[Be],_t=st.format,Ot=st.type;E.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+Be);let et=mm(st);if(et.__formatReadable===!1){ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(et.__typeReadable===!1){ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=E.width-Y&&ne>=0&&ne<=E.height-J&&D.readPixels(B,ne,Y,J,De.convert(_t),De.convert(Ot),ze)}finally{let st=Me!==null?ot.get(Me).__webglFramebuffer:null;Ce.bindFramebuffer(D.FRAMEBUFFER,st)}}},this.readRenderTargetPixelsAsync=async function(E,B,ne,Y,J,ze,je,Be=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ze=ot.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&je!==void 0&&(Ze=Ze[je],Array.isArray(Ze)&&(Ze=Ze[0])),Ze)if(B>=0&&B<=E.width-Y&&ne>=0&&ne<=E.height-J){Ce.bindFramebuffer(D.FRAMEBUFFER,Ze);let st=E.textures[Be],_t=st.format,Ot=st.type;E.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+Be);let et=mm(st);if(et.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(et.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Bt=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,Bt),D.bufferData(D.PIXEL_PACK_BUFFER,ze.byteLength,D.STREAM_READ),D.readPixels(B,ne,Y,J,De.convert(_t),De.convert(Ot),0),D.bindBuffer(D.PIXEL_PACK_BUFFER,null);let In=Me!==null?ot.get(Me).__webglFramebuffer:null;Ce.bindFramebuffer(D.FRAMEBUFFER,In);let hn=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await Cg(D,hn,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,Bt),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,ze),D.bindBuffer(D.PIXEL_PACK_BUFFER,null),D.deleteBuffer(Bt),D.deleteSync(hn),ze}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,B=null,ne=0){let Y=Math.pow(2,-ne),J=Math.floor(E.image.width*Y),ze=Math.floor(E.image.height*Y),je=B!==null?B.x:0,Be=B!==null?B.y:0;ht.setTexture2D(E,0),D.copyTexSubImage2D(D.TEXTURE_2D,ne,0,0,je,Be,J,ze),Ce.unbindTexture()},this.copyTextureToTexture=function(E,B,ne=null,Y=null,J=0,ze=0){let je,Be,Ze,st,_t,Ot,et,Bt,In,hn=E.isCompressedTexture?E.mipmaps[ze]:E.image;if(ne!==null)je=ne.max.x-ne.min.x,Be=ne.max.y-ne.min.y,Ze=ne.isBox3?ne.max.z-ne.min.z:1,st=ne.min.x,_t=ne.min.y,Ot=ne.isBox3?ne.min.z:0;else{let Gt=Math.pow(2,-J);je=Math.floor(hn.width*Gt),Be=Math.floor(hn.height*Gt),E.isDataArrayTexture?Ze=hn.depth:E.isData3DTexture?Ze=Math.floor(hn.depth*Gt):Ze=1,st=0,_t=0,Ot=0}Y!==null?(et=Y.x,Bt=Y.y,In=Y.z):(et=0,Bt=0,In=0);let an=De.convert(B.format),ti=De.convert(B.type),tt;B.isData3DTexture?(ht.setTexture3D(B,0),tt=D.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(ht.setTexture2DArray(B,0),tt=D.TEXTURE_2D_ARRAY):(ht.setTexture2D(B,0),tt=D.TEXTURE_2D),Ce.activeTexture(D.TEXTURE0),Ce.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,B.flipY),Ce.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),Ce.pixelStorei(D.UNPACK_ALIGNMENT,B.unpackAlignment);let ui=Ce.getParameter(D.UNPACK_ROW_LENGTH),Kt=Ce.getParameter(D.UNPACK_IMAGE_HEIGHT),Zs=Ce.getParameter(D.UNPACK_SKIP_PIXELS),ni=Ce.getParameter(D.UNPACK_SKIP_ROWS),Bc=Ce.getParameter(D.UNPACK_SKIP_IMAGES);Ce.pixelStorei(D.UNPACK_ROW_LENGTH,hn.width),Ce.pixelStorei(D.UNPACK_IMAGE_HEIGHT,hn.height),Ce.pixelStorei(D.UNPACK_SKIP_PIXELS,st),Ce.pixelStorei(D.UNPACK_SKIP_ROWS,_t),Ce.pixelStorei(D.UNPACK_SKIP_IMAGES,Ot);let fs=E.isDataArrayTexture||E.isData3DTexture,Ks=B.isDataArrayTexture||B.isData3DTexture;if(E.isDepthTexture){let Gt=ot.get(E),Kn=ot.get(B),Yi=ot.get(Gt.__renderTarget),xn=ot.get(Kn.__renderTarget);Ce.bindFramebuffer(D.READ_FRAMEBUFFER,Yi.__webglFramebuffer),Ce.bindFramebuffer(D.DRAW_FRAMEBUFFER,xn.__webglFramebuffer);for(let Gn=0;Gn<Ze;Gn++)fs&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,ot.get(E).__webglTexture,J,Ot+Gn),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,ot.get(B).__webglTexture,ze,In+Gn)),D.blitFramebuffer(st,_t,st+je,_t+Be,et,Bt,et+je,Bt+Be,D.DEPTH_BUFFER_BIT,D.NEAREST);Ce.bindFramebuffer(D.READ_FRAMEBUFFER,null),Ce.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(J!==0||E.isRenderTargetTexture||ot.has(E)){let Gt=ot.get(E),Kn=ot.get(B);Ce.bindFramebuffer(D.READ_FRAMEBUFFER,N),Ce.bindFramebuffer(D.DRAW_FRAMEBUFFER,X);for(let Yi=0;Yi<Ze;Yi++)fs?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Gt.__webglTexture,J,Ot+Yi):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Gt.__webglTexture,J),Ks?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Kn.__webglTexture,ze,In+Yi):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Kn.__webglTexture,ze),J!==0?D.blitFramebuffer(st,_t,st+je,_t+Be,et,Bt,et+je,Bt+Be,D.COLOR_BUFFER_BIT,D.NEAREST):Ks?D.copyTexSubImage3D(tt,ze,et,Bt,In+Yi,st,_t,je,Be):D.copyTexSubImage2D(tt,ze,et,Bt,st,_t,je,Be);Ce.bindFramebuffer(D.READ_FRAMEBUFFER,null),Ce.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else Ks?E.isDataTexture||E.isData3DTexture?D.texSubImage3D(tt,ze,et,Bt,In,je,Be,Ze,an,ti,hn.data):B.isCompressedArrayTexture?D.compressedTexSubImage3D(tt,ze,et,Bt,In,je,Be,Ze,an,hn.data):D.texSubImage3D(tt,ze,et,Bt,In,je,Be,Ze,an,ti,hn):E.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,ze,et,Bt,je,Be,an,ti,hn.data):E.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,ze,et,Bt,hn.width,hn.height,an,hn.data):D.texSubImage2D(D.TEXTURE_2D,ze,et,Bt,je,Be,an,ti,hn);Ce.pixelStorei(D.UNPACK_ROW_LENGTH,ui),Ce.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Kt),Ce.pixelStorei(D.UNPACK_SKIP_PIXELS,Zs),Ce.pixelStorei(D.UNPACK_SKIP_ROWS,ni),Ce.pixelStorei(D.UNPACK_SKIP_IMAGES,Bc),ze===0&&B.generateMipmaps===!0&&B.mipmapsAutoUpdate===!0&&D.generateMipmap(tt),Ce.unbindTexture()},this.initRenderTarget=function(E){ot.get(E).__webglFramebuffer===void 0&&ht.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?ht.setTextureCube(E,0):E.isData3DTexture?ht.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?ht.setTexture2DArray(E,0):ht.setTexture2D(E,0),Ce.unbindTexture()},this.resetState=function(){j=0,q=0,Me=null,Ce.reset(),Fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return zi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Dt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Dt._getUnpackColorSpace()}};var fe="#2b2140",le=\`stroke="\${fe}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"\`,re=\`stroke="\${fe}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"\`,Tr={glut:{m:"#ff6b4a",d:"#c23b22",l:"#ffb199",a:"#ffd84a",sky:["#ffe1a0","#ff8a4f"],ground:"#7a2e1f"},flut:{m:"#47a8ff",d:"#1f5fa8",l:"#bfe4ff",a:"#7ef0ff",sky:["#e8f8ff","#7cc8ff"],ground:"#2f86d6"},hain:{m:"#4fcf6a",d:"#24874a",l:"#c4f5b4",a:"#ffe066",sky:["#f2ffdc","#a8e6a0"],ground:"#4caf50"},licht:{m:"#ffd84a",d:"#d19a12",l:"#fff6c8",a:"#ffffff",sky:["#fffdf0","#ffe39a"],ground:"#ecd68e"},schatten:{m:"#9b6bff",d:"#5a34b0",l:"#d6c4ff",a:"#7dffb0",sky:["#5a4790","#1e1638"],ground:"#2a2040"},neutral:{m:"#b8c2cc",d:"#6b7785",l:"#eef2f5",a:"#7ed6ff",sky:["#f6ecda","#e2d2b8"],ground:"#b07a4a"}};function M1(n){let e=parseInt(n.slice(1),16);return[e>>16&255,e>>8&255,e&255]}function fa(n,e,t){let i=M1(n),r=M1(e);return"#"+i.map((s,o)=>Math.round(s+(r[o]-s)*t).toString(16).padStart(2,"0")).join("")}var uE=(n,e=.35)=>fa(n,"#1a1028",e),_1=(n,e=.45)=>fa(n,"#ffffff",e);function dE(n,e){return{m:n,d:uE(n),l:_1(n),a:e||_1(n,.7)}}function $f(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var gt=n=>Math.round(n*10)/10;function qt(n,e,t=5,i=.8){return\`<circle cx="\${n}" cy="\${e}" r="\${t}" fill="#fff" \${re}/><circle cx="\${gt(n+i)}" cy="\${gt(e+.6)}" r="\${gt(t*.52)}" fill="\${fe}"/><circle cx="\${gt(n+i-t*.22)}" cy="\${gt(e-t*.2)}" r="\${gt(t*.2)}" fill="#fff"/>\`}function _p(n,e,t,i){return\`<circle cx="\${n}" cy="\${e}" r="\${t*2.2}" fill="\${i}" opacity=".35"/><ellipse cx="\${n}" cy="\${e}" rx="\${t}" ry="\${t*.8}" fill="\${i}" \${re}/>\`}function bp(n,e,t,i,r=.45,s=5,o=-90){let a=[];for(let l=0;l<s*2;l++){let c=l%2?t*r:t,h=(o+l*180/s)*Math.PI/180;a.push(\`\${gt(n+Math.cos(h)*c)},\${gt(e+Math.sin(h)*c)}\`)}return\`<polygon points="\${a.join(" ")}" fill="\${i}" \${re}/>\`}function bn(n,e,t,i="#fff"){return\`<path d="M\${n},\${e-t} Q\${n},\${e} \${n+t},\${e} Q\${n},\${e} \${n},\${e+t} Q\${n},\${e} \${n-t},\${e} Q\${n},\${e} \${n},\${e-t}Z" fill="\${i}"/>\`}function pE(n,e,t=1,i="#ff5d8f"){return\`<g transform="translate(\${n},\${e}) scale(\${t})"><path d="M-14,0 L-16,-14 L-8,-7 L0,-18 L8,-7 L16,-14 L14,0Z" fill="#ffd84a" \${re}/><circle cx="0" cy="-5" r="2.6" fill="\${i}" \${re}/></g>\`}function _i(n,e,t,i){return\`<circle cx="\${n}" cy="\${e}" r="\${t}" fill="\${i}" opacity=".28"/><circle cx="\${n}" cy="\${e}" r="\${t*.7}" fill="\${i}" opacity=".25"/>\`}function Yt(n=100,e=44){return\`<ellipse cx="\${n}" cy="119" rx="\${e}" ry="5" fill="\${fe}" opacity=".22"/>\`}function Zl(n,e,t,i,r){return\`<g transform="translate(\${n},\${e}) scale(\${t})"><path d="M0,0 C-12,-4 -10,-20 -2,-30 C-2,-20 6,-20 4,-32 C14,-22 14,-6 0,0Z" fill="\${i}" \${re}/><path d="M0,-3 C-5,-6 -4,-14 0,-18 C1,-12 5,-12 4,-18 C8,-12 7,-5 0,-3Z" fill="\${r}"/></g>\`}function ql(n,e,t){return\`<defs><linearGradient id="\${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="\${e}"/><stop offset="1" stop-color="\${t}"/></linearGradient></defs><rect x="-60" y="-100" width="320" height="270" fill="url(#\${n})"/>\`}function Ts(n,e,t,i="#fff",r=.9){return\`<g transform="translate(\${n},\${e}) scale(\${t})" opacity="\${r}"><path d="M-22,6 Q-26,-6 -12,-6 Q-10,-18 4,-14 Q14,-22 22,-8 Q32,-6 28,6Z" fill="\${i}"/></g>\`}var ha={glut(n){let e=ql("sk","#ffe1a0","#ff8a4f");e+=\`<circle cx="\${150+n()*30}" cy="22" r="16" fill="#fff1b0" opacity=".9"/>\`,e+='<path d="M-60,118 L10,118 L48,52 L62,46 L74,54 L120,118 L260,118 L260,170 L-60,170Z" fill="#8d3a24"/>',e+='<path d="M48,52 L62,46 L74,54 L68,62 L62,56 L56,64Z" fill="#ffb347"/>',e+='<path d="M120,118 L150,80 L166,76 L180,84 L220,118Z" fill="#a84a2c" opacity=".8"/>',e+='<rect x="-60" y="112" width="320" height="58" fill="#7a2e1f"/><path d="M-60,114 Q20,108 100,114 T260,112 L260,120 L-60,120Z" fill="#5e2216"/>',e+='<path d="M30,140 Q60,126 90,136 T150,132" stroke="#ffb347" stroke-width="3" fill="none" opacity=".8"/>';for(let t=0;t<10;t++)e+=\`<circle cx="\${gt(n()*200)}" cy="\${gt(n()*110-20)}" r="\${gt(.8+n()*1.6)}" fill="#ffe066" opacity=".85"/>\`;return e},flut(n){let e=ql("sk","#e8f8ff","#7cc8ff");return e+=Ts(40+n()*20,20,1.1)+Ts(150,34+n()*10,.8)+Ts(90,-40,1.4),e+='<rect x="-60" y="96" width="320" height="80" fill="#2f86d6"/>',e+='<path d="M-60,96 Q-40,88 -20,96 T20,96 T60,96 T100,96 T140,96 T180,96 T220,96 T260,96 L260,104 L-60,104Z" fill="#7ad0ff"/>',e+='<path d="M-60,118 Q-30,110 0,118 T60,118 T120,118 T180,118 T240,118" stroke="#bfe9ff" stroke-width="2.5" fill="none" opacity=".8"/>',e+='<path d="M-60,140 Q-30,132 0,140 T60,140 T120,140 T180,140 T240,140" stroke="#bfe9ff" stroke-width="2.5" fill="none" opacity=".6"/>',e},hain(n){let e=ql("sk","#f2ffdc","#a8e6a0");e+=\`<circle cx="\${30+n()*20}" cy="18" r="13" fill="#fffbe0" opacity=".9"/>\`;for(let t=0;t<7;t++){let i=-50+t*45+n()*18,r=40+n()*30,s=20+n()*10;e+=\`<rect x="\${gt(i-3)}" y="\${gt(118-r)}" width="6" height="\${gt(r)}" fill="#5c7a3a" opacity=".6"/><circle cx="\${gt(i)}" cy="\${gt(118-r)}" r="\${gt(s)}" fill="#6fbf6a" opacity=".55"/>\`}e+='<rect x="-60" y="112" width="320" height="58" fill="#4caf50"/><path d="M-60,113 Q0,106 60,113 T180,112 T260,113 L260,118 L-60,118Z" fill="#3d8a3a"/>';for(let t=0;t<14;t++){let i=n()*200;e+=\`<path d="M\${gt(i)},\${gt(130+n()*30)} l2,-6 l2,6" stroke="#2e7a32" stroke-width="1.5" fill="none"/>\`}for(let t=0;t<6;t++)e+=\`<circle cx="\${gt(n()*200)}" cy="\${gt(124+n()*30)}" r="2" fill="\${["#fff","#ffe066","#ff8fb8"][t%3]}"/>\`;return e},licht(n){let e=ql("sk","#fffdf0","#ffe39a"),t=100+(n()-.5)*40,i="";for(let r=0;r<12;r++){let s=r/12*Math.PI*2,o=s+.12;i+=\`M\${gt(t)},-10 L\${gt(t+Math.cos(s)*260)},\${gt(-10+Math.sin(s)*260)} L\${gt(t+Math.cos(o)*260)},\${gt(-10+Math.sin(o)*260)}Z \`}return e+=\`<path d="\${i}" fill="#fff" opacity=".35"/><circle cx="\${gt(t)}" cy="-10" r="30" fill="#fff8d0"/><circle cx="\${gt(t)}" cy="-10" r="22" fill="#fff"/>\`,e+=Ts(30,40,1)+Ts(170,52,1.2)+Ts(60,-50,1.4),e+='<rect x="-60" y="110" width="320" height="60" fill="#ecd68e"/><path d="M-60,112 Q40,102 100,110 T260,108 L260,118 L-60,118Z" fill="#f6e6a8"/>',e+=\`<rect x="20" y="96" width="10" height="16" fill="#fff" \${re}/><path d="M17,96 L25,86 L33,96Z" fill="#ffd84a" \${re}/>\`,e+=\`<rect x="168" y="92" width="12" height="20" fill="#fff" \${re}/><path d="M165,92 L174,80 L183,92Z" fill="#ffd84a" \${re}/>\`,e},schatten(n){let e=ql("sk","#5a4790","#1e1638");for(let i=0;i<22;i++)e+=\`<circle cx="\${gt(n()*220-10)}" cy="\${gt(n()*160-90)}" r="\${gt(.5+n()*1.2)}" fill="#fff" opacity="\${gt(.5+n()*.5)}"/>\`;let t=150+n()*25;return e+=\`<circle cx="\${gt(t)}" cy="20" r="15" fill="#f3ecff"/><circle cx="\${gt(t+7)}" cy="16" r="13" fill="#4c3c80"/>\`,e+='<path d="M10,118 L14,70 L4,56 M14,78 L26,62 M12,92 L0,84" stroke="#120c22" stroke-width="4" fill="none" stroke-linecap="round"/>',e+='<path d="M184,118 L180,80 L190,66 M181,92 L170,82" stroke="#120c22" stroke-width="4" fill="none" stroke-linecap="round"/>',e+='<rect x="-60" y="112" width="320" height="58" fill="#2a2040"/><path d="M-60,113 Q20,106 100,113 T260,112 L260,118 L-60,118Z" fill="#1f1733"/>',e+='<ellipse cx="50" cy="114" rx="60" ry="6" fill="#b9a6ff" opacity=".18"/><ellipse cx="160" cy="120" rx="70" ry="7" fill="#b9a6ff" opacity=".15"/>',e},neutral(n){let e='<rect x="-60" y="-100" width="320" height="270" fill="#f6ecda"/>';for(let t=0;t<6;t++){let i=-70+t*30;e+=\`<rect x="-60" y="\${i+22}" width="320" height="5" fill="#a0683e"/>\`;for(let r=0;r<26;r++){let s=["#ff6b4a","#47a8ff","#4fcf6a","#ffd84a","#9b6bff"][(r+t*2+Math.floor(n()*2))%5];e+=\`<rect x="\${-58+r*12.4}" y="\${i+6}" width="10" height="16" rx="1.5" fill="\${s}" opacity=".55"/>\`}}e+='<rect x="-60" y="108" width="320" height="62" fill="#b07a4a"/><rect x="-60" y="108" width="320" height="6" fill="#8a5a34"/>';for(let t=0;t<8;t++)e+=\`<line x1="\${-40+t*40}" y1="114" x2="\${-60+t*40}" y2="170" stroke="#8a5a34" stroke-width="1.5"/>\`;return e},kosmos(n){let e='<defs><radialGradient id="ko" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#ff9ad5"/><stop offset=".45" stop-color="#7a5cff"/><stop offset="1" stop-color="#140c30"/></radialGradient></defs><rect x="-60" y="-100" width="320" height="400" fill="url(#ko)"/>',t=["#ff5d8f","#ffb347","#ffe066","#7ed6c0","#47a8ff","#9b6bff"];for(let i=0;i<6;i++)e+=\`<circle cx="100" cy="70" r="\${40+i*22}" fill="none" stroke="\${t[i]}" stroke-width="7" opacity=".35" stroke-dasharray="\${30+i*10} \${18+i*6}" transform="rotate(\${i*27} 100 70)"/>\`;for(let i=0;i<30;i++)e+=bn(gt(n()*240-20),gt(n()*260-100),gt(1.5+n()*3),"#fff");return e}};function mE(n,e,t){return\`<defs><clipPath id="cl"><polygon points="-60,-100 150,-100 50,170 -60,170"/></clipPath><clipPath id="cr"><polygon points="150,-100 260,-100 260,170 50,170"/></clipPath></defs><g clip-path="url(#cl)">\${ha[n](t).replace(/id="sk"/,'id="sk1"').replace(/url\\(#sk\\)/,"url(#sk1)")}</g><g clip-path="url(#cr)">\${ha[e](t).replace(/id="sk"/,'id="sk2"').replace(/url\\(#sk\\)/,"url(#sk2)")}</g><line x1="150" y1="-100" x2="50" y2="170" stroke="#fff" stroke-width="3" opacity=".7"/>\`}var b1={drache(n){let e=Yt(108,58);return e+=\`<path d="M130,100 C165,112 180,95 186,76 C190,92 178,124 128,114Z" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M96,66 L40,20 L52,46 L26,44 L48,64 L30,74 L84,84Z" fill="\${n.d}" \${le}/>\`,e+=\`<path d="M118,64 L172,16 L164,44 L190,40 L170,62 L186,72 L128,84Z" fill="\${n.d}" \${le}/>\`,e+=\`<path d="M118,64 L172,16 L164,44Z M118,64 L164,44 L170,62Z" fill="\${n.l}" opacity=".35"/>\`,e+=\`<ellipse cx="86" cy="112" rx="10" ry="8" fill="\${n.m}" \${le}/><ellipse cx="128" cy="112" rx="10" ry="8" fill="\${n.m}" \${le}/>\`,e+=\`<ellipse cx="108" cy="94" rx="38" ry="24" fill="\${n.m}" \${le}/>\`,e+=\`<ellipse cx="102" cy="100" rx="22" ry="14" fill="\${n.l}"/><path d="M84,96 L120,96 M86,103 L118,103" stroke="\${n.d}" stroke-width="1.5" opacity=".6"/>\`,e+=\`<path d="M90,86 Q78,64 70,48 L90,42 Q96,62 110,78Z" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M120,72 l6,-8 l3,9 M130,74 l7,-6 l1,9 M140,80 l8,-4 l-1,8" fill="\${n.a}" \${re}/>\`,e+=\`<path d="M86,30 L98,12 L94,33Z" fill="\${n.a}" \${re}/><path d="M76,28 L80,10 L72,30Z" fill="\${n.a}" \${re}/>\`,e+=\`<ellipse cx="78" cy="40" rx="20" ry="15" fill="\${n.m}" \${le}/><ellipse cx="60" cy="47" rx="15" ry="9" fill="\${n.m}" \${le}/>\`,e+=\`<circle cx="52" cy="44" r="1.6" fill="\${fe}"/><path d="M48,52 Q58,56 70,52" stroke="\${fe}" stroke-width="2" fill="none"/>\`,e+=qt(80,37,5.5,-1),e+=\`<path d="M73,30 L87,32" stroke="\${fe}" stroke-width="2.5"/>\`,e},golem(n){let e=Yt(100,50);return e+=\`<rect x="76" y="98" width="18" height="20" rx="4" fill="\${n.d}" \${le}/><rect x="106" y="98" width="18" height="20" rx="4" fill="\${n.d}" \${le}/>\`,e+=\`<path d="M68,56 L132,56 L138,100 L62,100Z" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M76,66 L92,74 L84,88 M118,64 L110,80 L124,90" stroke="\${n.a}" stroke-width="3" fill="none" stroke-linecap="round"/>\`,e+=\`<rect x="42" y="56" width="26" height="48" rx="9" fill="\${n.m}" \${le}/><rect x="132" y="56" width="26" height="48" rx="9" fill="\${n.m}" \${le}/>\`,e+=\`<rect x="40" y="96" width="30" height="18" rx="7" fill="\${n.d}" \${le}/><rect x="130" y="96" width="30" height="18" rx="7" fill="\${n.d}" \${le}/>\`,e+=\`<rect x="84" y="30" width="32" height="28" rx="6" fill="\${n.m}" \${le}/>\`,e+=_p(93,43,3.6,n.a)+_p(107,43,3.6,n.a),e+=\`<path d="M86,58 Q100,64 114,58" stroke="\${n.d}" stroke-width="2" fill="none"/>\`,e+=\`<path d="M70,56 Q80,50 92,56 Q98,52 104,56" fill="\${n.l}" opacity=".7"/><circle cx="56" cy="62" r="5" fill="\${n.l}" opacity=".6"/>\`,e},fuchs(n){let e=Yt(110,46);return e+=\`<path d="M118,112 C168,118 178,62 150,52 C160,80 140,96 116,96Z" fill="\${n.m}" \${le}/><path d="M150,52 C160,62 162,72 160,80 C152,74 150,64 150,52Z" fill="#fff" \${re}/>\`,e+=\`<ellipse cx="100" cy="94" rx="26" ry="24" fill="\${n.m}" \${le}/><ellipse cx="98" cy="96" rx="13" ry="17" fill="#fff"/>\`,e+=\`<rect x="86" y="104" width="9" height="15" rx="4" fill="\${n.d}" \${re}/><rect x="104" y="104" width="9" height="15" rx="4" fill="\${n.d}" \${re}/>\`,e+=\`<path d="M80,50 L76,20 L98,40Z" fill="\${n.m}" \${le}/><path d="M120,50 L124,20 L102,40Z" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M81,44 L79,28 L92,40Z M119,44 L121,28 L108,40Z" fill="\${n.d}"/>\`,e+=\`<ellipse cx="100" cy="56" rx="25" ry="19" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M82,60 Q100,86 118,60 Q108,66 100,64 Q92,66 82,60Z" fill="#fff" \${re}/><circle cx="100" cy="72" r="3" fill="\${fe}"/>\`,e+=qt(90,54,4.5)+qt(110,54,4.5),e},wichtel(n){let e=Yt(100,34);return e+=\`<ellipse cx="90" cy="117" rx="9" ry="4" fill="\${n.d}" \${re}/><ellipse cx="110" cy="117" rx="9" ry="4" fill="\${n.d}" \${re}/>\`,e+=\`<rect x="86" y="100" width="7" height="16" fill="\${n.m}" \${re}/><rect x="107" y="100" width="7" height="16" fill="\${n.m}" \${re}/>\`,e+=\`<path d="M78,104 L84,76 L116,76 L122,104 L110,100 L100,106 L90,100Z" fill="\${n.d}" \${le}/>\`,e+=\`<path d="M84,80 Q66,86 62,72" stroke="\${fe}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M84,80 Q66,86 62,72" stroke="\${n.m}" stroke-width="5" fill="none" stroke-linecap="round"/>\`,e+=\`<rect x="58" y="44" width="5" height="30" rx="2" fill="#8a5a3b" \${re}/>\`+Zl(60.5,46,.7,"#ff8a3d","#ffe066"),e+=\`<path d="M116,80 Q132,88 136,98" stroke="\${fe}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M116,80 Q132,88 136,98" stroke="\${n.m}" stroke-width="5" fill="none" stroke-linecap="round"/>\`,e+=\`<path d="M78,56 L44,40 L76,68Z" fill="\${n.m}" \${le}/><path d="M122,56 L156,40 L124,68Z" fill="\${n.m}" \${le}/>\`,e+=\`<ellipse cx="100" cy="58" rx="26" ry="22" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M84,66 Q100,82 116,66Z" fill="\${fe}"/><path d="M89,67 l3,5 l3,-5 M105,67 l3,5 l3,-5" fill="#fff"/>\`,e+=\`<ellipse cx="100" cy="60" rx="5" ry="4" fill="\${n.d}" \${re}/>\`+qt(90,50,5.5,1)+qt(111,49,4.5,-1),e},geist(n){let e=_i(100,66,52,n.a);return e+=\`<path d="M66,112 L66,62 Q66,22 100,22 Q134,22 134,62 L134,112 Q126,100 118,112 Q110,100 100,112 Q90,100 82,112 Q74,100 66,112Z" fill="\${n.l}" opacity=".95" \${le}/>\`,e+=\`<path d="M68,66 Q48,70 44,56" stroke="\${fe}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M68,66 Q48,70 44,56" stroke="\${n.l}" stroke-width="5" fill="none" stroke-linecap="round"/>\`,e+=\`<path d="M132,66 Q152,74 158,62" stroke="\${fe}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M132,66 Q152,74 158,62" stroke="\${n.l}" stroke-width="5" fill="none" stroke-linecap="round"/>\`,e+=\`<ellipse cx="88" cy="54" rx="6" ry="9" fill="\${fe}"/><ellipse cx="112" cy="54" rx="6" ry="9" fill="\${fe}"/><circle cx="86" cy="50" r="2" fill="#fff"/><circle cx="110" cy="50" r="2" fill="#fff"/>\`,e+=\`<ellipse cx="100" cy="74" rx="6" ry="7" fill="\${fe}"/><ellipse cx="80" cy="64" rx="5" ry="3" fill="#ff9ab8" opacity=".6"/><ellipse cx="120" cy="64" rx="5" ry="3" fill="#ff9ab8" opacity=".6"/>\`,e},kroete(n){let e=Yt(100,52);return e+=\`<ellipse cx="64" cy="112" rx="14" ry="7" fill="\${n.m}" \${le}/><ellipse cx="136" cy="112" rx="14" ry="7" fill="\${n.m}" \${le}/>\`,e+=\`<ellipse cx="100" cy="96" rx="44" ry="24" fill="\${n.m}" \${le}/><ellipse cx="100" cy="104" rx="28" ry="13" fill="\${n.l}"/>\`,e+=\`<circle cx="80" cy="72" r="13" fill="\${n.m}" \${le}/><circle cx="120" cy="72" r="13" fill="\${n.m}" \${le}/>\`,e+=qt(80,71,7.5)+qt(120,71,7.5,-.8),e+=\`<path d="M70,92 Q100,104 130,92" stroke="\${fe}" stroke-width="2.5" fill="none"/>\`,e+=\`<circle cx="70" cy="86" r="4" fill="\${n.d}"/><circle cx="132" cy="88" r="3" fill="\${n.d}"/><circle cx="120" cy="104" r="3.5" fill="\${n.d}"/><circle cx="76" cy="104" r="2.5" fill="\${n.d}"/>\`,e+=\`<ellipse cx="82" cy="116" rx="10" ry="5" fill="\${n.m}" \${re}/><ellipse cx="118" cy="116" rx="10" ry="5" fill="\${n.m}" \${re}/>\`,e},wal(n){let e="";return e+=Ts(40,110,1.4,"#fff",.85)+Ts(160,104,1.2,"#fff",.85),e+=\`<path d="M150,64 Q170,60 176,44 L192,34 Q186,54 194,70 L178,66 Q168,78 148,80Z" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M24,72 Q24,36 80,34 Q140,34 156,66 Q152,96 92,98 Q30,98 24,72Z" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M28,78 Q40,96 92,98 Q140,96 152,74 Q120,86 80,84 Q44,84 28,78Z" fill="\${n.l}" \${re}/>\`,e+=\`<path d="M44,86 L130,86 M50,92 L120,92" stroke="\${n.d}" stroke-width="1.5" opacity=".5"/>\`,e+=\`<path d="M90,82 Q96,104 112,108 Q108,94 104,82Z" fill="\${n.d}" \${re}/>\`,e+=qt(52,64,4.5,-.6)+\`<path d="M28,74 Q40,78 50,76" stroke="\${fe}" stroke-width="2" fill="none"/>\`,e+=\`<path d="M64,34 Q60,20 66,10 M64,34 Q72,22 80,18" stroke="\${n.a}" stroke-width="3" fill="none" stroke-linecap="round"/>\`,e+=\`<circle cx="66" cy="8" r="3" fill="\${n.a}"/><circle cx="82" cy="16" r="2.5" fill="\${n.a}"/>\`,e},hirsch(n){let e=Yt(112,46);e+=\`<rect x="86" y="82" width="7" height="36" rx="3" fill="\${n.d}" \${re}/><rect x="98" y="84" width="7" height="34" rx="3" fill="\${n.m}" \${re}/>\`,e+=\`<rect x="124" y="82" width="7" height="36" rx="3" fill="\${n.d}" \${re}/><rect x="136" y="84" width="7" height="34" rx="3" fill="\${n.m}" \${re}/>\`,e+=\`<path d="M146,70 Q156,66 158,74" stroke="\${fe}" stroke-width="6" fill="none" stroke-linecap="round"/>\`,e+=\`<ellipse cx="114" cy="78" rx="36" ry="17" fill="\${n.m}" \${le}/><ellipse cx="112" cy="84" rx="22" ry="8" fill="\${n.l}"/>\`,e+='<circle cx="126" cy="72" r="2.5" fill="#fff"/><circle cx="136" cy="78" r="2" fill="#fff"/><circle cx="118" cy="70" r="2" fill="#fff"/>',e+=\`<path d="M84,74 Q76,56 70,44 L86,40 Q90,56 98,70Z" fill="\${n.m}" \${le}/>\`;let t="M76,34 L68,14 L58,8 M68,14 L72,2 M70,20 L56,18 M84,32 L92,12 L104,6 M92,12 L90,0 M90,18 L104,16";return e+=\`<path d="\${t}" stroke="\${fe}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="\${t}" stroke="\${n.a}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\`,e+=\`<path d="M70,32 L58,26 L66,38Z M90,32 L102,26 L94,38Z" fill="\${n.m}" \${re}/>\`,e+=\`<ellipse cx="78" cy="40" rx="13" ry="11" fill="\${n.m}" \${le}/><ellipse cx="68" cy="48" rx="9" ry="7" fill="\${n.l}" \${re}/><circle cx="63" cy="47" r="2.5" fill="\${fe}"/>\`,e+=qt(80,37,4,-.8),e},ritter(n){let e=Yt(100,40);return e+=\`<path d="M80,62 L70,116 L130,116 L120,62Z" fill="\${n.d}" \${le}/>\`,e+=\`<rect x="86" y="96" width="11" height="22" rx="3" fill="#8b95a1" \${re}/><rect x="103" y="96" width="11" height="22" rx="3" fill="#8b95a1" \${re}/>\`,e+=\`<path d="M82,62 L118,62 L122,100 L78,100Z" fill="#c9d3dc" \${le}/><path d="M100,64 L100,98" stroke="\${n.m}" stroke-width="5"/><path d="M82,80 L118,80" stroke="\${fe}" stroke-width="1.5" opacity=".5"/>\`,e+=\`<path d="M138,18 L146,12 L144,22 L134,74 L128,72Z" fill="#eef2f5" \${re}/><rect x="122" y="70" width="20" height="5" rx="2" fill="\${n.a}" \${re} transform="rotate(12 132 72)"/>\`,e+=\`<circle cx="130" cy="80" r="6" fill="#c9d3dc" \${re}/>\`,e+=\`<path d="M56,66 L84,66 L84,88 Q84,104 70,110 Q56,104 56,88Z" fill="\${n.m}" \${le}/><path d="M70,72 L70,102 M60,84 L80,84" stroke="\${n.a}" stroke-width="4"/>\`,e+=\`<path d="M84,56 Q84,30 100,30 Q116,30 116,56 L116,64 L84,64Z" fill="#c9d3dc" \${le}/><rect x="88" y="44" width="24" height="5" rx="2" fill="\${fe}"/>\`,e+=\`<path d="M100,30 Q104,14 120,10 Q112,20 116,30 Q108,24 100,30Z" fill="\${n.m}" \${re}/>\`,e+='<path d="M90,36 Q96,32 104,34" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>',e},pilz(n){let e=Yt(100,40);return e+=\`<path d="M82,72 Q76,116 84,118 L116,118 Q124,116 118,72Z" fill="#f6e8cc" \${le}/>\`,e+=\`<path d="M82,90 Q70,96 66,108" stroke="\${fe}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M82,90 Q70,96 66,108" stroke="#f6e8cc" stroke-width="4" fill="none" stroke-linecap="round"/>\`,e+=\`<path d="M118,90 Q130,94 136,84" stroke="\${fe}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M118,90 Q130,94 136,84" stroke="#f6e8cc" stroke-width="4" fill="none" stroke-linecap="round"/>\`,e+=qt(93,90,4.5)+qt(108,90,4.5)+\`<path d="M95,102 Q101,108 107,102" stroke="\${fe}" stroke-width="2.2" fill="none"/>\`,e+='<ellipse cx="88" cy="99" rx="4" ry="2.5" fill="#ff9ab8" opacity=".7"/><ellipse cx="113" cy="99" rx="4" ry="2.5" fill="#ff9ab8" opacity=".7"/>',e+=\`<path d="M50,74 Q56,24 100,22 Q144,24 150,74 Q100,86 50,74Z" fill="\${n.m}" \${le}/>\`,e+=\`<circle cx="78" cy="48" r="7" fill="#fff" \${re}/><circle cx="106" cy="36" r="6" fill="#fff" \${re}/><circle cx="126" cy="56" r="7.5" fill="#fff" \${re}/><circle cx="96" cy="62" r="4.5" fill="#fff" \${re}/>\`,e+='<path d="M62,58 Q70,40 86,32" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>',e},vogel(n){let e=Yt(100,30);return e+=\`<path d="M92,96 L80,126 L94,112 L100,130 L106,112 L120,126 L108,96Z" fill="\${n.a}" \${le}/>\`,e+=\`<path d="M84,74 Q50,70 30,36 Q50,46 56,40 Q62,54 72,50 Q76,62 90,62Z" fill="\${n.d}" \${le}/>\`,e+=\`<path d="M116,74 Q150,70 170,36 Q150,46 144,40 Q138,54 128,50 Q124,62 110,62Z" fill="\${n.d}" \${le}/>\`,e+=\`<ellipse cx="100" cy="82" rx="22" ry="22" fill="\${n.m}" \${le}/><ellipse cx="100" cy="88" rx="13" ry="14" fill="\${n.l}"/>\`,e+=\`<path d="M100,36 Q96,20 104,14 Q102,24 108,28 Q110,22 116,22 Q110,32 108,38Z" fill="\${n.a}" \${re}/>\`,e+=\`<circle cx="100" cy="50" r="16" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M96,54 L100,66 L104,54Z" fill="#ffb347" \${re}/>\`+qt(93,47,4)+qt(107,47,4,-.6),e+=\`<path d="M90,104 l-4,8 M110,104 l4,8" stroke="\${fe}" stroke-width="2.5"/>\`,e},eule(n){let e=\`<rect x="30" y="112" width="140" height="8" rx="4" fill="#8a5a3b" \${re}/><path d="M150,112 L160,100" stroke="\${fe}" stroke-width="4"/>\`;return e+=\`<path d="M72,60 Q60,90 76,112 L84,84Z" fill="\${n.d}" \${le}/><path d="M128,60 Q140,90 124,112 L116,84Z" fill="\${n.d}" \${le}/>\`,e+=\`<ellipse cx="100" cy="80" rx="30" ry="34" fill="\${n.m}" \${le}/><ellipse cx="100" cy="92" rx="18" ry="20" fill="\${n.l}"/>\`,e+=\`<path d="M90,86 l4,4 l4,-4 M102,86 l4,4 l4,-4 M96,96 l4,4 l4,-4" stroke="\${n.d}" stroke-width="1.8" fill="none"/>\`,e+=\`<path d="M76,52 L70,30 L88,46Z M124,52 L130,30 L112,46Z" fill="\${n.m}" \${le}/>\`,e+=\`<circle cx="88" cy="60" r="13" fill="\${n.l}" \${re}/><circle cx="112" cy="60" r="13" fill="\${n.l}" \${re}/>\`,e+=qt(88,60,8.5,.5)+qt(112,60,8.5,-.5),e+=\`<path d="M96,68 L100,78 L104,68Z" fill="#ffb347" \${re}/>\`,e+='<path d="M88,112 l-3,4 M92,112 l0,5 M108,112 l0,5 M112,112 l3,4" stroke="#ffb347" stroke-width="3" stroke-linecap="round"/>',e},schlange(n){let e="M36,112 C60,92 92,126 112,104 C130,84 96,72 112,56 C122,46 138,48 142,40",t=Yt(90,56);return t+=\`<path d="\${e}" stroke="\${fe}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="\${e}" stroke="\${n.m}" stroke-width="16.5" fill="none" stroke-linecap="round"/>\`,t+=\`<path d="\${e}" stroke="\${n.d}" stroke-width="6" fill="none" stroke-dasharray="3 9" stroke-linecap="round"/>\`,t+='<path d="M150,38 L166,36 L162,32 M166,36 L162,40" stroke="#ff4a6a" stroke-width="2.2" fill="none" stroke-linecap="round"/>',t+=\`<ellipse cx="146" cy="36" rx="16" ry="11" fill="\${n.m}" \${le} transform="rotate(-12 146 36)"/>\`,t+=qt(146,31,4.5,1)+\`<path d="M140,24 Q146,20 152,22" stroke="\${fe}" stroke-width="2" fill="none"/>\`,t+=\`<path d="M28,114 L22,120" stroke="\${n.m}" stroke-width="5" stroke-linecap="round"/>\`,t},kaefer(n){let e=Yt(104,50);return e+=\`<path d="M74,104 l-10,14 M94,106 l-4,12 M120,106 l4,12 M140,102 l10,14" stroke="\${fe}" stroke-width="4" stroke-linecap="round"/>\`,e+=\`<circle cx="58" cy="90" r="16" fill="\${n.d}" \${le}/>\`,e+=\`<path d="M48,82 Q36,62 46,46 Q48,62 58,76" fill="\${n.a}" \${re}/>\`,e+=qt(52,90,4.5,-1),e+=\`<path d="M64,106 Q62,56 108,52 Q152,54 154,106Z" fill="\${n.m}" \${le}/><path d="M108,52 L108,106" stroke="\${fe}" stroke-width="2.5"/>\`,e+='<path d="M78,70 Q88,60 100,58" stroke="#fff" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/>',e+=\`<circle cx="88" cy="88" r="5" fill="\${n.d}"/><circle cx="128" cy="80" r="6" fill="\${n.d}"/><circle cx="134" cy="96" r="4" fill="\${n.d}"/>\`,e},katze(n){let e=Yt(104,44);return e+=\`<path d="M120,112 Q156,110 150,80 Q146,66 136,70 Q146,86 130,100" stroke="\${fe}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M120,112 Q156,110 150,80 Q146,66 136,70 Q146,86 130,100" stroke="\${n.m}" stroke-width="7" fill="none" stroke-linecap="round"/>\`,e+=\`<ellipse cx="100" cy="94" rx="27" ry="25" fill="\${n.m}" \${le}/><ellipse cx="100" cy="98" rx="14" ry="16" fill="\${n.l}"/>\`,e+=\`<path d="M78,86 l8,2 M76,96 l8,0 M122,86 l-8,2 M124,96 l-8,0" stroke="\${n.d}" stroke-width="3" stroke-linecap="round"/>\`,e+=\`<ellipse cx="90" cy="117" rx="8" ry="5" fill="\${n.m}" \${re}/><ellipse cx="110" cy="117" rx="8" ry="5" fill="\${n.m}" \${re}/>\`,e+=\`<path d="M78,50 L80,28 L94,42Z M122,50 L120,28 L106,42Z" fill="\${n.m}" \${le}/><path d="M82,44 L83,34 L90,41Z M118,44 L117,34 L110,41Z" fill="#ff9ab8"/>\`,e+=\`<ellipse cx="100" cy="56" rx="25" ry="20" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M96,46 l0,-8 M100,46 l0,-9 M104,46 l0,-8" stroke="\${n.d}" stroke-width="2.5" stroke-linecap="round"/>\`,e+=qt(90,54,5)+qt(110,54,5,-.5),e+=\`<path d="M97,63 L103,63 L100,66Z" fill="#ff7aa0" \${re}/><path d="M100,66 Q96,71 92,68 M100,66 Q104,71 108,68" stroke="\${fe}" stroke-width="1.8" fill="none"/>\`,e+=\`<path d="M74,62 l-12,-2 M74,66 l-12,2 M126,62 l12,-2 M126,66 l12,2" stroke="\${fe}" stroke-width="1.3"/>\`,e},oktopus(n){let e=Yt(100,56),t=["M76,72 Q50,90 56,112 Q62,124 48,124","M86,78 Q74,104 84,120","M100,80 Q100,104 92,124","M112,80 Q118,100 112,122","M122,76 Q140,98 132,116 Q128,124 140,126","M128,70 Q158,80 160,100 Q162,112 172,108"];for(let i of t)e+=\`<path d="\${i}" stroke="\${fe}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="\${i}" stroke="\${n.m}" stroke-width="9" fill="none" stroke-linecap="round"/>\`;return e+=\`<path d="M44,90 Q30,96 34,108" stroke="\${fe}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M44,90 Q30,96 34,108" stroke="\${n.m}" stroke-width="7" fill="none" stroke-linecap="round"/>\`,e+=\`<ellipse cx="100" cy="52" rx="36" ry="34" fill="\${n.m}" \${le}/>\`,e+=\`<circle cx="82" cy="34" r="4" fill="\${n.l}"/><circle cx="118" cy="30" r="5" fill="\${n.l}"/><circle cx="108" cy="22" r="3" fill="\${n.l}"/>\`,e+=qt(88,58,7)+qt(112,58,7,-.6),e+=\`<path d="M94,72 Q100,77 106,72" stroke="\${fe}" stroke-width="2.2" fill="none"/>\`,e},schildkroete(n){let e=Yt(104,58);return e+=\`<ellipse cx="72" cy="112" rx="11" ry="7" fill="#8fd18a" \${re}/><ellipse cx="138" cy="112" rx="11" ry="7" fill="#8fd18a" \${re}/>\`,e+=\`<path d="M58,92 Q36,96 34,80 Q34,66 48,66 Q60,68 66,84Z" fill="#8fd18a" \${le}/>\`+qt(44,74,4,-1)+\`<path d="M36,84 Q42,86 46,84" stroke="\${fe}" stroke-width="2" fill="none"/>\`,e+=\`<path d="M154,96 L166,92 L156,104Z" fill="#8fd18a" \${re}/>\`,e+=\`<path d="M54,104 Q58,46 106,44 Q154,46 158,104Z" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M90,56 L122,56 L130,76 L114,94 L98,94 L82,76Z" fill="none" stroke="\${n.d}" stroke-width="2.5"/><path d="M90,56 L82,50 M122,56 L130,50 M130,76 L150,80 M82,76 L62,80 M98,94 L94,104 M114,94 L118,104" stroke="\${n.d}" stroke-width="2.5"/>\`,e+=\`<path d="M50,104 L162,104" stroke="\${fe}" stroke-width="6" stroke-linecap="round"/><path d="M52,104 L160,104" stroke="\${n.l}" stroke-width="3" stroke-linecap="round"/>\`,e+=\`<path d="M106,44 L106,28" stroke="\${fe}" stroke-width="3"/><path d="M106,30 Q90,20 86,30 Q96,24 106,30 Q112,16 124,20 Q112,22 106,30" fill="\${n.a}" \${re}/>\`,e},magier(n){let e=Yt(100,34);return e+=\`<path d="M138,16 L138,118" stroke="\${fe}" stroke-width="7" stroke-linecap="round"/><path d="M138,18 L138,116" stroke="#8a5a3b" stroke-width="3.5" stroke-linecap="round"/>\`,e+=_i(138,16,14,n.a)+\`<circle cx="138" cy="16" r="7" fill="\${n.a}" \${re}/>\`,e+=\`<path d="M70,118 L82,62 Q100,52 118,62 L130,118Z" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M72,112 L128,112" stroke="\${n.a}" stroke-width="4"/><path d="M100,62 L100,118" stroke="\${n.d}" stroke-width="2"/>\`,e+=\`<path d="M118,70 Q130,76 134,70" stroke="\${fe}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M118,70 Q130,76 134,70" stroke="\${n.m}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="136" cy="70" r="4" fill="#ffd9b8" \${re}/>\`,e+=\`<path d="M82,70 Q70,82 74,90" stroke="\${fe}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M82,70 Q70,82 74,90" stroke="\${n.m}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="74" cy="92" r="4" fill="#ffd9b8" \${re}/>\`,e+=bn(70,100,5,n.a)+bn(62,88,3,n.a),e+=\`<circle cx="100" cy="52" r="13" fill="#ffd9b8" \${le}/>\`,e+=\`<path d="M88,56 Q100,84 112,56 Q100,62 88,56Z" fill="#f2f2f2" \${re}/>\`,e+=qt(95,50,3.4)+qt(105,50,3.4),e+=\`<path d="M76,42 Q100,48 124,42 Q120,34 112,34 Q106,8 94,2 Q98,20 88,34 Q80,34 76,42Z" fill="\${n.d}" \${le}/>\`,e+=\`<path d="M86,36 Q100,40 114,36" stroke="\${n.a}" stroke-width="3.5" fill="none"/>\`+bp(96,22,3.5,n.a),e},schleim(n){let e=Yt(100,44);return e+=\`<path d="M58,116 Q50,72 100,52 Q150,72 142,116 Q122,122 100,116 Q78,122 58,116Z" fill="\${n.m}" opacity=".88" \${le}/>\`,e+=\`<circle cx="116" cy="98" r="8" fill="#ffd84a" \${re} opacity=".8"/><text x="116" y="101.5" font-size="9" font-weight="900" text-anchor="middle" fill="\${fe}" opacity=".7">$</text>\`,e+='<ellipse cx="80" cy="74" rx="8" ry="12" fill="#fff" opacity=".55" transform="rotate(30 80 74)"/><circle cx="72" cy="92" r="3" fill="#fff" opacity=".5"/>',e+=qt(90,82,6)+qt(110,82,6,-.6)+\`<path d="M94,96 Q100,101 106,96" stroke="\${fe}" stroke-width="2.2" fill="none"/>\`,e+=\`<circle cx="146" cy="108" r="6" fill="\${n.m}" opacity=".85" \${re}/><circle cx="52" cy="112" r="4" fill="\${n.m}" opacity=".85" \${re}/>\`,e},wolf(n){let e=Yt(110,52);return e+=\`<path d="M144,78 Q170,74 176,56 Q172,82 148,92Z" fill="\${n.m}" \${le}/>\`,e+=\`<rect x="92" y="84" width="9" height="34" rx="4" fill="\${n.d}" \${re}/><rect x="134" y="84" width="9" height="34" rx="4" fill="\${n.d}" \${re}/>\`,e+=\`<ellipse cx="118" cy="80" rx="34" ry="17" fill="\${n.m}" \${le}/>\`,e+=\`<rect x="104" y="86" width="9" height="32" rx="4" fill="\${n.m}" \${re}/><rect x="146" y="84" width="9" height="34" rx="4" fill="\${n.m}" \${re}/>\`,e+=\`<path d="M88,66 Q80,82 92,96 Q100,88 104,72Z" fill="\${n.l}" \${le}/>\`,e+=\`<path d="M76,44 L74,22 L88,36Z M90,40 L94,20 L102,38Z" fill="\${n.m}" \${le}/>\`,e+=\`<path d="M70,46 Q86,34 100,46 Q104,62 90,66 L56,66 Q50,64 52,58Z" fill="\${n.m}" \${le}/>\`,e+=\`<circle cx="53" cy="59" r="3.2" fill="\${fe}"/><path d="M58,66 L80,66" stroke="\${fe}" stroke-width="2"/><path d="M62,66 l2,4 l2,-4 M70,66 l2,4 l2,-4" fill="#fff" \${re}/>\`,e+=_p(80,50,3.4,n.a),e},fledermaus(n){let e="";return e+=\`<path d="M92,60 Q60,40 22,52 Q30,62 26,72 Q38,68 44,80 Q54,72 62,84 Q72,74 92,80Z" fill="\${n.d}" \${le}/>\`,e+=\`<path d="M108,60 Q140,40 178,52 Q170,62 174,72 Q162,68 156,80 Q146,72 138,84 Q128,74 108,80Z" fill="\${n.d}" \${le}/>\`,e+=\`<path d="M92,62 L40,56 M92,66 L52,74 M108,62 L160,56 M108,66 L148,74" stroke="\${n.m}" stroke-width="1.8" opacity=".7"/>\`,e+=\`<ellipse cx="100" cy="76" rx="17" ry="21" fill="\${n.m}" \${le}/><ellipse cx="100" cy="82" rx="9" ry="11" fill="\${n.l}"/>\`,e+=\`<path d="M88,52 L82,30 L96,46Z M112,52 L118,30 L104,46Z" fill="\${n.m}" \${le}/>\`,e+=\`<circle cx="100" cy="56" r="14" fill="\${n.m}" \${le}/>\`+qt(94,54,4.2,.6)+qt(106,54,4.2,-.6),e+=\`<path d="M95,63 Q100,66 105,63" stroke="\${fe}" stroke-width="1.8" fill="none"/><path d="M96,63 l1.5,4 l1.5,-3.5 M102,63.5 l1.5,3.5 l1.5,-4" fill="#fff" \${re}/>\`,e+=\`<path d="M94,96 l-2,6 M106,96 l2,6" stroke="\${fe}" stroke-width="2.5" stroke-linecap="round"/>\`,e},baumwesen(n){let e=Yt(100,52);return e+='<path d="M78,118 L70,124 M122,118 L132,124 M96,118 L94,126" stroke="#6b4428" stroke-width="5" stroke-linecap="round"/>',e+=\`<path d="M76,118 L84,58 L116,58 L124,118Z" fill="#8a5a3b" \${le}/><path d="M92,70 L90,110 M108,72 L112,108" stroke="#6b4428" stroke-width="2"/>\`,e+=\`<path d="M86,70 Q62,64 48,40 M58,52 L44,54" stroke="\${fe}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M86,70 Q62,64 48,40 M58,52 L44,54" stroke="#8a5a3b" stroke-width="6" fill="none" stroke-linecap="round"/>\`,e+=\`<path d="M114,72 Q140,70 152,50 M142,62 L156,66" stroke="\${fe}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M114,72 Q140,70 152,50 M142,62 L156,66" stroke="#8a5a3b" stroke-width="6" fill="none" stroke-linecap="round"/>\`,e+=\`<circle cx="46" cy="38" r="10" fill="\${n.m}" \${re}/><circle cx="154" cy="46" r="10" fill="\${n.m}" \${re}/>\`,e+=\`<circle cx="78" cy="40" r="22" fill="\${n.d}" \${le}/><circle cx="122" cy="40" r="22" fill="\${n.d}" \${le}/><circle cx="100" cy="28" r="26" fill="\${n.m}" \${le}/><circle cx="88" cy="50" r="16" fill="\${n.m}" \${le}/><circle cx="114" cy="50" r="16" fill="\${n.m}" \${le}/>\`,e+=\`<circle cx="86" cy="22" r="3" fill="\${n.a}"/><circle cx="118" cy="30" r="3" fill="\${n.a}"/><circle cx="72" cy="40" r="2.5" fill="\${n.a}"/><circle cx="130" cy="46" r="2.5" fill="\${n.a}"/>\`,e+=\`<ellipse cx="92" cy="78" rx="5" ry="4" fill="\${fe}"/><ellipse cx="108" cy="78" rx="5" ry="4" fill="\${fe}"/><circle cx="92" cy="78" r="2" fill="\${n.a}"/><circle cx="108" cy="78" r="2" fill="\${n.a}"/>\`,e+=\`<path d="M92,92 Q100,98 108,92" stroke="\${fe}" stroke-width="2.5" fill="none"/>\`,e},engel(n){let e=Yt(100,36),t=i=>\`<path d="M\${100+i*8},62 Q\${100+i*50},20 \${100+i*84},28 Q\${100+i*70},40 \${100+i*80},48 Q\${100+i*62},54 \${100+i*72},66 Q\${100+i*52},70 \${100+i*58},84 Q\${100+i*34},80 \${100+i*12},88Z" fill="#fff" \${le}/>\`;return e+=t(-1)+t(1),e+=\`<path d="M58,44 Q70,46 80,56 M52,58 Q66,58 78,66 M142,44 Q130,46 120,56 M148,58 Q134,58 122,66" stroke="\${n.l}" stroke-width="2" fill="none"/>\`,e+=\`<path d="M146,6 L146,118" stroke="\${fe}" stroke-width="6" stroke-linecap="round"/><path d="M146,8 L146,116" stroke="\${n.a}" stroke-width="3" stroke-linecap="round"/><path d="M146,0 L152,14 L146,20 L140,14Z" fill="#eef2f5" \${re}/>\`,e+=\`<path d="M74,118 L84,62 Q100,54 116,62 L126,118Z" fill="\${n.l}" \${le}/><path d="M84,62 L116,62 L112,86 L88,86Z" fill="\${n.m}" \${re}/>\`,e+=\`<path d="M116,68 Q132,74 142,66" stroke="\${fe}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M116,68 Q132,74 142,66" stroke="\${n.l}" stroke-width="5" fill="none" stroke-linecap="round"/>\`,e+=\`<path d="M86,40 Q84,64 92,70 L108,70 Q116,64 114,40Z" fill="\${n.d}" \${re}/>\`,e+=\`<circle cx="100" cy="46" r="13" fill="#ffd9b8" \${le}/>\`+qt(95,46,3.2)+qt(105,46,3.2),e+=\`<path d="M96,53 Q100,56 104,53" stroke="\${fe}" stroke-width="1.6" fill="none"/>\`,e+=\`<path d="M87,42 Q90,30 100,31 Q112,30 114,44 Q104,36 87,42Z" fill="\${n.d}" \${re}/>\`,e+=\`<ellipse cx="100" cy="24" rx="15" ry="4" fill="none" stroke="\${fe}" stroke-width="5"/><ellipse cx="100" cy="24" rx="15" ry="4" fill="none" stroke="\${n.a==="#ffffff"?"#ffd84a":n.a}" stroke-width="2.6"/>\`,e},hamster(n){let e=Yt(100,36);return e+=\`<ellipse cx="100" cy="92" rx="31" ry="27" fill="\${n.m}" \${le}/><ellipse cx="100" cy="100" rx="19" ry="17" fill="#fff6e8"/>\`,e+=\`<circle cx="78" cy="68" r="7" fill="\${n.m}" \${re}/><circle cx="122" cy="68" r="7" fill="\${n.m}" \${re}/><circle cx="78" cy="68" r="3.5" fill="#ff9ab8"/><circle cx="122" cy="68" r="3.5" fill="#ff9ab8"/>\`,e+='<ellipse cx="80" cy="90" rx="9" ry="7" fill="#ffc2d4" opacity=".75"/><ellipse cx="120" cy="90" rx="9" ry="7" fill="#ffc2d4" opacity=".75"/>',e+=qt(89,80,5.2)+qt(111,80,5.2,-.6),e+=\`<path d="M97,88 L103,88 L100,91Z" fill="#ff7aa0"/><path d="M100,91 Q95,96 92,92 M100,91 Q105,96 108,92" stroke="\${fe}" stroke-width="1.8" fill="none"/><rect x="98" y="93" width="4" height="4" fill="#fff" \${re}/>\`,e+=\`<ellipse cx="90" cy="104" rx="5" ry="4" fill="#ffd9c8" \${re}/><ellipse cx="110" cy="104" rx="5" ry="4" fill="#ffd9c8" \${re}/>\`,e+=\`<ellipse cx="86" cy="118" rx="8" ry="3.5" fill="#ffd9c8" \${re}/><ellipse cx="114" cy="118" rx="8" ry="3.5" fill="#ffd9c8" \${re}/>\`,e}},gE={schwert(n){let e=Yt(100,40)+_i(100,60,40,n.a);return e+=\`<g transform="rotate(-35 100 66)"><path d="M94,14 L100,2 L106,14 L106,84 L94,84Z" fill="#eef2f5" \${le}/><path d="M100,8 L100,82" stroke="#b8c2cc" stroke-width="2"/>\`,e+=\`<rect x="78" y="84" width="44" height="8" rx="4" fill="\${n.a==="#7ed6ff"?"#c98b3a":n.a}" \${le}/><rect x="95" y="92" width="10" height="22" rx="3" fill="#8a5a3b" \${re}/><circle cx="100" cy="118" r="6" fill="#ffd84a" \${re}/>\`,e+='<path d="M96,40 l3,8 M102,58 l-2,6" stroke="#c98b3a" stroke-width="2.5" opacity=".7"/></g>',e},krone(n){let e=Yt(100,44)+_i(100,70,46,"#ffe066");return e+=\`<rect x="60" y="104" width="80" height="12" rx="3" fill="#c94a6a" \${le}/>\`,e+=\`<path d="M62,104 L56,52 L76,74 L88,40 L100,70 L112,40 L124,74 L144,52 L138,104Z" fill="#ffd84a" \${le}/>\`,e+=\`<rect x="62" y="88" width="76" height="16" fill="#ffc21a" \${re}/>\`,["#ff6b4a","#47a8ff","#4fcf6a","#fff6c8","#9b6bff"].forEach((i,r)=>{e+=\`<circle cx="\${70+r*15}" cy="96" r="4.5" fill="\${i}" \${re}/>\`}),e+=\`<circle cx="56" cy="50" r="4" fill="#fff" \${re}/><circle cx="88" cy="38" r="4" fill="#fff" \${re}/><circle cx="112" cy="38" r="4" fill="#fff" \${re}/><circle cx="144" cy="50" r="4" fill="#fff" \${re}/>\`,e+=bn(130,30,7)+bn(66,80,4),e},laterne(n){let e=Yt(100,30);return e+=\`<path d="M86,30 Q100,8 114,30" stroke="\${fe}" stroke-width="4" fill="none"/>\`,e+=\`<path d="M80,36 L120,36 L114,28 L86,28Z" fill="#3a3550" \${le}/>\`,e+=_i(100,72,46,n.a),e+=\`<path d="M82,36 L118,36 L114,106 L86,106Z" fill="\${n.a}" opacity=".85" \${le}/>\`,e+=Zl(100,86,1,"#ffb347","#fff6c8"),e+='<path d="M90,36 L90,106 M110,36 L110,106" stroke="#3a3550" stroke-width="3"/>',e+=\`<rect x="78" y="106" width="44" height="12" rx="3" fill="#3a3550" \${le}/>\`,e},trank(n){let e=Yt(100,32);return e+=\`<rect x="92" y="22" width="16" height="12" rx="2" fill="#c98b3a" \${le}/>\`,e+=\`<path d="M90,34 L110,34 L110,54 Q136,64 134,90 Q132,118 100,118 Q68,118 66,90 Q64,64 90,54Z" fill="#e9f6ff" opacity=".9" \${le}/>\`,e+='<path d="M68,86 Q100,78 132,86 Q132,116 100,116 Q68,116 68,86Z" fill="#ff5d8f"/>',e+='<circle cx="88" cy="96" r="4" fill="#fff" opacity=".6"/><circle cx="110" cy="102" r="3" fill="#fff" opacity=".6"/><circle cx="102" cy="90" r="2" fill="#fff" opacity=".6"/>',e+='<ellipse cx="80" cy="72" rx="4" ry="9" fill="#fff" opacity=".7"/>',e+=\`<g transform="rotate(14 136 52)"><rect x="118" y="44" width="36" height="18" rx="3" fill="#ffe066" \${re}/><text x="136" y="57" font-size="10" font-weight="900" text-anchor="middle" fill="\${fe}">-50%</text></g><path d="M112,40 L124,46" stroke="\${fe}" stroke-width="1.5"/>\`,e},kugel(n){let e=Yt(100,36);return e+=\`<path d="M74,118 L82,98 L118,98 L126,118Z" fill="#8a5a3b" \${le}/><path d="M78,96 Q100,104 122,96" stroke="\${fe}" stroke-width="2.5" fill="#c98b3a"/>\`,e+=_i(100,62,50,n.a),e+=\`<circle cx="100" cy="62" r="36" fill="#cfe9ff" opacity=".9" \${le}/>\`,e+='<path d="M80,64 Q90,44 106,50 Q120,56 112,70 Q104,80 94,72 Q88,66 96,60" stroke="#9b6bff" stroke-width="4" fill="none" stroke-linecap="round"/>',e+='<ellipse cx="86" cy="44" rx="6" ry="10" fill="#fff" opacity=".75" transform="rotate(30 86 44)"/>'+bn(116,72,4,"#fff"),e},kompass(n){let e=Yt(100,40);return e+=\`<circle cx="100" cy="70" r="40" fill="#ffd84a" \${le}/><circle cx="100" cy="70" r="32" fill="#fff8e6" \${re}/>\`,e+=\`<rect x="96" y="22" width="8" height="10" rx="2" fill="#ffd84a" \${re}/><circle cx="100" cy="20" r="5" fill="none" stroke="\${fe}" stroke-width="2.5"/>\`,e+=\`<text x="100" y="48" font-size="9" font-weight="900" text-anchor="middle" fill="\${fe}">N</text>\`,e+=\`<path d="M100,70 L94,74 L118,44Z" fill="#ff5d8f" \${re}/><path d="M100,70 L106,66 L82,96Z" fill="#b8c2cc" \${re}/><circle cx="100" cy="70" r="3.5" fill="\${fe}"/>\`,e+=\`<path d="M62,70 l6,0 M132,70 l6,0 M100,102 l0,6" stroke="\${fe}" stroke-width="2"/>\`,e},buch(n){let e=Yt(100,52);return e+=\`<path d="M48,104 L100,114 L152,104 L152,96 L100,106 L48,96Z" fill="#fff6e8" \${le}/>\`,e+=\`<path d="M50,56 L100,66 L150,56 L150,98 L100,108 L50,98Z" fill="#5a34b0" \${le}/>\`,e+=\`<path d="M100,66 L100,108" stroke="\${fe}" stroke-width="2.5"/>\`,e+=\`<path d="M118,76 L134,72 L134,92 L118,96Z" fill="#ffd84a" \${re}/>\`,e+=_i(78,80,18,n.a)+bp(78,81,9,n.a),e+='<path d="M58,58 L58,96 M142,58 L142,96" stroke="#ffd84a" stroke-width="3"/>',e+=bn(70,40,5,n.a)+bn(130,44,4,n.a),e},sanduhr(n){let e=Yt(100,32)+_i(100,70,44,n.a);return e+=\`<rect x="70" y="20" width="60" height="10" rx="3" fill="#8a5a3b" \${le}/><rect x="70" y="108" width="60" height="10" rx="3" fill="#8a5a3b" \${le}/>\`,e+=\`<path d="M74,30 L74,108 M126,30 L126,108" stroke="\${fe}" stroke-width="6"/><path d="M74,30 L74,108 M126,30 L126,108" stroke="#c98b3a" stroke-width="3"/>\`,e+=\`<path d="M82,30 L118,30 Q118,56 104,68 Q118,80 118,108 L82,108 Q82,80 96,68 Q82,56 82,30Z" fill="#e9f6ff" opacity=".85" \${le}/>\`,e+='<path d="M88,44 L112,44 Q110,56 100,64 Q90,56 88,44Z" fill="#ffd84a"/><path d="M100,66 L100,98" stroke="#ffd84a" stroke-width="2"/><path d="M84,106 Q100,88 116,106Z" fill="#ffd84a"/>',e+=bn(140,40,5)+bn(60,92,4),e},schluessel(n){let e=Yt(100,46)+_i(70,60,34,"#ffe066");return e+=\`<g transform="rotate(-25 100 70)"><circle cx="66" cy="70" r="20" fill="#ffd84a" \${le}/><circle cx="66" cy="70" r="9" fill="#f6ecda" \${re}/>\`,e+=\`<rect x="84" y="65" width="74" height="10" rx="3" fill="#ffd84a" \${le}/><path d="M138,75 L138,90 L146,90 L146,80 L152,80 L152,92 L158,92 L158,75Z" fill="#ffd84a" \${re}/>\`,e+=\`<circle cx="66" cy="50" r="3" fill="#ff5d8f" \${re}/><circle cx="46" cy="70" r="3" fill="#47a8ff" \${re}/><circle cx="66" cy="90" r="3" fill="#4fcf6a" \${re}/></g>\`,e+=\`<g transform="translate(150,26) rotate(12)"><rect x="-12" y="-9" width="24" height="18" rx="2" fill="#fff" \${re}/><text x="0" y="4" font-size="9" font-weight="900" text-anchor="middle" fill="\${fe}">LAGER</text></g>\`,e+=bn(120,40,6)+bn(40,100,4),e},hammer(n){let e=Yt(100,44)+_i(100,46,46,"#ffe066");return e+=\`<g transform="rotate(20 100 70)"><rect x="95" y="44" width="10" height="72" rx="4" fill="#8a5a3b" \${le}/><path d="M95,100 L105,100 M95,108 L105,108" stroke="#5c3a22" stroke-width="2"/>\`,e+=\`<rect x="62" y="22" width="76" height="30" rx="6" fill="#ffd84a" \${le}/><rect x="56" y="18" width="10" height="38" rx="3" fill="#ffc21a" \${re}/><rect x="134" y="18" width="10" height="38" rx="3" fill="#ffc21a" \${re}/>\`,e+=\`<path d="M90,30 L110,30 L104,44 L96,44Z" fill="#ff5d8f" \${re}/><path d="M70,28 L88,28" stroke="#fff" stroke-width="3" opacity=".7"/></g>\`,e+=bn(40,40,6)+bn(160,90,5),e},zahnrad(n){let e=Yt(100,40),t=(i,r,s,o,a)=>{let l="";for(let c=0;c<o*2;c++){let h=c/(o*2)*Math.PI*2,f=(c+1)/(o*2)*Math.PI*2,u=c%2?s:s+7;l+=\`\${c?"L":"M"}\${gt(i+Math.cos(h)*u)},\${gt(r+Math.sin(h)*u)} L\${gt(i+Math.cos(f)*u)},\${gt(r+Math.sin(f)*u)} \`}return\`<path d="\${l}Z" fill="\${a}" \${le}/><circle cx="\${i}" cy="\${r}" r="\${s*.35}" fill="#f6ecda" \${re}/>\`};return e+=t(80,72,26,9,"#c98b3a")+t(130,52,18,7,"#b8c2cc")+t(128,98,13,6,"#ffd84a"),e}},xE={blitz(n){let e=_i(110,70,70,n.a);return e+=\`<path d="M120,-40 L84,52 L104,52 L76,128 L140,36 L116,36 L140,-40Z" fill="#fff6c8" \${le}/>\`,e+='<path d="M126,-30 L96,46 L114,46 L94,104" stroke="#fff" stroke-width="4" fill="none" opacity=".9"/>',e+='<path d="M76,128 L50,118 M76,128 L60,140 M76,128 L96,140" stroke="#fff6c8" stroke-width="4" stroke-linecap="round"/>',e+=bn(56,60,8)+bn(150,96,6)+bn(40,100,5),e},explosion(n){let e="",t=(i,r,s,o=12,a=0)=>{let l="";for(let c=0;c<o*2;c++){let h=(c/(o*2)*360+a)*(Math.PI/180),f=c%2?r:i;l+=\`\${c?"L":"M"}\${gt(100+Math.cos(h)*f)},\${gt(72+Math.sin(h)*f)} \`}return\`<path d="\${l}Z" fill="\${s}" \${le}/>\`};return e+=t(80,46,n.d,12,8)+t(60,34,n.m,11)+t(38,22,n.a,9,15)+'<circle cx="100" cy="72" r="14" fill="#fff"/>',e+=\`<rect x="40" y="30" width="10" height="10" fill="#8a5a3b" \${re} transform="rotate(30 45 35)"/><rect x="150" y="104" width="12" height="8" fill="#8a5a3b" \${re} transform="rotate(-20 156 108)"/>\`,e},welle(n){let e=\`<path d="M-20,140 L-20,90 Q20,20 90,26 Q150,32 160,76 Q150,56 128,56 Q104,58 110,82 Q116,100 140,96 Q120,120 80,118 L80,140Z" fill="\${n.m}" \${le}/>\`;return e+='<path d="M90,26 Q150,32 160,76 Q150,56 128,56 Q104,58 110,82" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',e+=\`<circle cx="160" cy="66" r="5" fill="#fff" \${re}/><circle cx="170" cy="80" r="3.5" fill="#fff" \${re}/><circle cx="152" cy="52" r="3" fill="#fff" \${re}/>\`,e+=\`<path d="M0,110 Q20,100 40,108 M10,124 Q30,116 50,122" stroke="\${n.l}" stroke-width="3" fill="none"/>\`,e+=\`<g transform="rotate(-30 132 108)"><rect x="124" y="98" width="16" height="22" rx="6" fill="#d6f5ff" opacity=".9" \${re}/><rect x="128" y="92" width="8" height="8" fill="#c98b3a" \${re}/><rect x="127" y="104" width="10" height="8" fill="#fff6e8"/></g>\`,e},wirbel(n){let e="";for(let t=0;t<5;t++){let i=14+t*13;e+=\`<path d="M\${100+i},70 A\${i},\${i*.8} 0 1 0 \${100-i*.2},\${70-i*.8}" fill="none" stroke="\${fe}" stroke-width="9" stroke-linecap="round" transform="rotate(\${t*50} 100 70)"/>\`,e+=\`<path d="M\${100+i},70 A\${i},\${i*.8} 0 1 0 \${100-i*.2},\${70-i*.8}" fill="none" stroke="\${t%2?n.l:n.m}" stroke-width="5" stroke-linecap="round" transform="rotate(\${t*50} 100 70)"/>\`}return e+=\`<circle cx="100" cy="70" r="8" fill="\${n.a}" \${re}/>\`,e+=\`<g transform="rotate(40 150 40)"><rect x="140" y="30" width="16" height="22" rx="2" fill="#fff6e8" \${re}/></g><g transform="rotate(-25 56 104)"><rect x="48" y="94" width="16" height="22" rx="2" fill="#fff6e8" \${re}/></g>\`,e},ranken(n){let e="",t=["M30,140 Q20,90 60,70 Q90,56 80,30 Q76,14 92,8","M170,140 Q186,96 150,78 Q120,64 130,36","M100,140 Q96,104 112,88 Q126,74 116,56"];for(let r of t)e+=\`<path d="\${r}" stroke="\${fe}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="\${r}" stroke="\${n.d}" stroke-width="6.5" fill="none" stroke-linecap="round"/>\`;let i=(r,s,o)=>\`<path d="M\${r},\${s} q10,-14 22,-6 q-8,14 -22,6Z" fill="\${n.m}" \${re} transform="rotate(\${o} \${r} \${s})"/>\`;return e+=i(54,74,-20)+i(84,40,200)+i(150,80,160)+i(126,48,-40)+i(112,90,10)+i(32,110,200),e+=\`<circle cx="92" cy="8" r="7" fill="\${n.a}" \${re}/><circle cx="130" cy="36" r="6" fill="#ff8fb8" \${re}/><circle cx="116" cy="56" r="5" fill="\${n.a}" \${re}/>\`,e+=\`<path d="M64,64 l-5,-4 M140,72 l4,-5 M104,98 l-5,1" stroke="\${fe}" stroke-width="2.5"/>\`,e},strahl(n){let e='<path d="M70,-100 L130,-100 L150,120 L50,120Z" fill="#fff" opacity=".55"/><path d="M86,-100 L114,-100 L124,120 L76,120Z" fill="#fff" opacity=".8"/>';e+=\`<ellipse cx="100" cy="118" rx="56" ry="9" fill="\${n.a==="#ffffff"?"#ffe066":n.a}" opacity=".8" \${re}/>\`;for(let t=0;t<7;t++)e+=bn(60+t*13,20+t*37%80,3+t%3*2,"#fff");return e+=\`<path d="M90,118 L90,96 Q90,84 100,84 Q110,84 110,96 L110,118Z" fill="\${fe}" opacity=".55"/><circle cx="100" cy="76" r="8" fill="\${fe}" opacity=".55"/>\`,e},haende(n){let e="",t=(i,r,s)=>\`<g transform="translate(\${i},126) rotate(\${r}) scale(\${s})"><path d="M-10,10 L-12,-40 Q-18,-56 -14,-70 Q-10,-60 -8,-50 L-8,-78 Q-4,-84 0,-78 L0,-52 L2,-82 Q6,-88 10,-80 L8,-50 L14,-72 Q18,-76 20,-68 L14,-36 Q24,-46 28,-40 Q20,-22 12,10Z" fill="#1a1028" \${le}/><path d="M-6,-30 Q2,-26 8,-32" stroke="\${n.m}" stroke-width="2" fill="none" opacity=".8"/></g>\`;return e+=_i(100,90,70,n.m),e+=t(60,-18,.9)+t(140,16,.95)+t(100,0,1.1),e+=\`<circle cx="84" cy="44" r="3" fill="\${n.a}"/><circle cx="118" cy="40" r="3" fill="\${n.a}"/>\`,e},meteor(n){let e="",t=(i,r,s)=>\`<path d="M\${i},\${r} L\${i-s*5},\${r-s*4}" stroke="#ffe066" stroke-width="\${s*1.2}" stroke-linecap="round" opacity=".7"/><path d="M\${i},\${r} L\${i-s*3.5},\${r-s*2.8}" stroke="#fff" stroke-width="\${s*.6}" stroke-linecap="round"/><circle cx="\${i}" cy="\${r}" r="\${s}" fill="\${n.m}" \${le}/><circle cx="\${i-s*.3}" cy="\${r-s*.3}" r="\${s*.3}" fill="\${n.d}"/>\`;return e+=t(150,60,13)+t(90,30,8)+t(60,90,7)+t(176,110,6),e+=\`<path d="M110,124 L120,108 L130,124 L140,112 L148,124" stroke="\${n.a}" stroke-width="4" fill="none"/>\`,e},sterne(n){let e="",t=[n.a==="#ffffff"?"#ffe066":n.a,"#fff",n.l];for(let i=0;i<9;i++){let r=20+i*47%170,s=10+i*29%90;e+=\`<path d="M\${r},\${s} L\${r-22},\${s-22}" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>\`+bp(r,s,7+i%3*3,t[i%3])}return e},tornado(n){let e="";for(let t=0;t<7;t++){let i=10+t*15,r=56-t*7,s=100+Math.sin(t*.9)*8;e+=\`<ellipse cx="\${gt(s)}" cy="\${i}" rx="\${r}" ry="\${8-t*.5}" fill="\${t%2?n.m:n.d}" \${le}/>\`}return e+=\`<path d="M30,30 Q40,20 50,30 M150,40 Q160,30 172,40" stroke="\${n.l}" stroke-width="3" fill="none"/>\`,e+=Zl(150,86,.8,n.m,"#ffe066")+Zl(54,70,.7,n.m,"#ffe066"),e},schild(n){let e=\`<path d="M40,118 Q40,30 100,26 Q160,30 160,118Z" fill="\${n.a==="#ffffff"?"#ffe066":n.a}" opacity=".3" \${le}/>\`;return e+='<path d="M58,50 Q80,34 100,34" stroke="#fff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>',e+=\`<path d="M82,72 L118,72 L118,94 Q118,110 100,118 Q82,110 82,94Z" fill="\${n.m}" \${le}/><path d="M100,76 L100,112 M86,90 L114,90" stroke="#fff" stroke-width="4"/>\`,e+=bn(52,80,5)+bn(148,70,6)+bn(130,40,4),e},auge(n){let e=_i(100,52,60,n.m);return e+=\`<path d="M30,52 Q100,-6 170,52 Q100,110 30,52Z" fill="#f3ecff" \${le}/>\`,e+=\`<circle cx="100" cy="52" r="24" fill="\${n.m}" \${le}/><ellipse cx="100" cy="52" rx="7" ry="18" fill="\${fe}"/><circle cx="92" cy="44" r="4" fill="#fff"/>\`,e+=\`<path d="M44,40 L34,26 M66,24 L60,10 M100,18 L100,4 M134,24 L140,10 M156,40 L166,26" stroke="\${fe}" stroke-width="3" stroke-linecap="round"/>\`,e},portal(n){let e=\`<ellipse cx="100" cy="66" rx="50" ry="56" fill="\${fe}" \${le}/>\`;for(let t=0;t<5;t++)e+=\`<ellipse cx="100" cy="66" rx="\${46-t*9}" ry="\${52-t*10}" fill="none" stroke="\${t%2?n.m:n.a}" stroke-width="3" stroke-dasharray="20 10" transform="rotate(\${t*30} 100 66)"/>\`;return e+=\`<path d="M50,66 Q30,40 46,20 M150,66 Q170,40 154,20" stroke="\${n.d}" stroke-width="6" fill="none" stroke-linecap="round"/>\`,e+=\`<g transform="rotate(20 100 66)"><rect x="92" y="54" width="16" height="22" rx="2" fill="#fff6e8" \${re} opacity=".85"/></g>\`,e}},yE={glut:()=>\`<path d="M40,118 L84,30 L100,24 L116,30 L160,118Z" fill="#8d3a24" \${le}/><path d="M84,30 L100,24 L116,30 L108,44 L100,36 L92,48Z" fill="#ffb347" \${re}/><path d="M100,40 Q96,70 104,96 Q98,112 104,118" stroke="#ff8a3d" stroke-width="5" fill="none"/><path d="M94,22 Q86,0 100,-10 Q110,-22 104,-40" stroke="#6b5a5a" stroke-width="12" fill="none" opacity=".5" stroke-linecap="round"/>\`,flut:()=>\`<path d="M118,96 L130,40 L152,34 L170,96Z" fill="#c9d3dc" \${le}/><path d="M130,40 L152,34 L148,52 L134,56Z" fill="#fff"/><path d="M20,96 Q50,82 80,96" fill="#f6e6a8" \${re}/><path d="M40,92 L44,70 M44,70 Q36,64 30,68 M44,70 Q52,62 58,66 M44,70 Q44,60 50,58" stroke="#3d8a3a" stroke-width="3" fill="none" stroke-linecap="round"/>\`,hain:()=>\`<rect x="94" y="64" width="12" height="54" fill="#8a5a3b" \${le}/><circle cx="100" cy="46" r="30" fill="#4fcf6a" \${le}/><circle cx="80" cy="60" r="18" fill="#24874a" \${le}/><circle cx="122" cy="60" r="18" fill="#24874a" \${le}/><circle cx="92" cy="40" r="3" fill="#ffe066"/><circle cx="112" cy="34" r="3" fill="#ffe066"/>\`,licht:()=>\`<path d="M60,118 L60,60 L72,44 L84,60 L84,118Z" fill="#fff" \${le}/><path d="M116,118 L116,60 L128,44 L140,60 L140,118Z" fill="#fff" \${le}/><path d="M84,118 L84,80 Q100,64 116,80 L116,118Z" fill="#fff6c8" \${le}/><path d="M92,118 L92,92 Q100,84 108,92 L108,118Z" fill="#d19a12" \${re}/><path d="M60,60 L72,44 L84,60Z M116,60 L128,44 L140,60Z" fill="#ffd84a" \${re}/>\`,schatten:()=>\`<path d="M20,118 Q60,108 100,116 T180,114" stroke="#5a7a4a" stroke-width="4" fill="none"/><ellipse cx="100" cy="120" rx="60" ry="8" fill="#3f5a3a" \${re}/><path d="M70,118 L70,88 M70,92 L62,84 M130,118 L130,80 M130,86 L140,78" stroke="#120c22" stroke-width="4" stroke-linecap="round"/><circle cx="96" cy="100" r="2" fill="#7dffb0"/><circle cx="110" cy="96" r="2" fill="#7dffb0"/><circle cx="84" cy="94" r="1.6" fill="#7dffb0"/>\`,turm:()=>{let n=\`<path d="M70,118 L76,-60 L124,-60 L130,118Z" fill="#b07a4a" \${le}/>\`;for(let e=-50;e<112;e+=14)for(let t=0;t<4;t++)n+=\`<rect x="\${79+t*11}" y="\${e}" width="8" height="11" rx="1" fill="\${["#ff6b4a","#47a8ff","#4fcf6a","#ffd84a","#9b6bff"][(t+e/14+50)%5|0]}" \${re}/>\`;return n+=\`<path d="M70,-60 L100,-90 L130,-60Z" fill="#c94a6a" \${le}/>\`,n},laden:()=>{let n=\`<rect x="40" y="56" width="120" height="62" fill="#e6d2b0" \${le}/><path d="M34,58 L100,24 L166,58Z" fill="#8a5a3b" \${le}/>\`;return n+=\`<rect x="48" y="66" width="44" height="22" fill="#cfe9ff" \${re}/><path d="M52,70 L64,84 M70,68 L86,86" stroke="#fff" stroke-width="3" opacity=".8"/><rect x="108" y="74" width="26" height="44" fill="#8a5a3b" \${re}/>\`,n+=\`<rect x="52" y="44" width="96" height="14" rx="3" fill="#ffe066" \${re}/><text x="100" y="55" font-size="9.5" font-weight="900" text-anchor="middle" fill="\${fe}">KARTEN</text>\`,n+=\`<path d="M44,100 l40,0" stroke="\${fe}" stroke-width="2"/><rect x="50" y="92" width="8" height="8" fill="#ff6b4a" \${re}/><rect x="62" y="92" width="8" height="8" fill="#47a8ff" \${re}/>\`,n}};function Sp(n,e=!1){let t=$f(n.seed),i=n.art,r=n.cols,s="";e?s+=ha.kosmos(t):i.bg?s+=ha[i.bg](t):r.length>=3?s+=ha.kosmos(t):r.length===2?s+=mE(r[0],r[1],t):s+=ha[r[0]||"neutral"](t);let o=Tr[r[0]||"neutral"],a=i.body?dE(i.body,i.accent||o.a):{m:o.m,d:o.d,l:o.l,a:i.accent||o.a};if(r.length===2&&!i.body&&(a={m:Tr[r[0]].m,d:Tr[r[1]].d,l:Tr[r[1]].l,a:Tr[r[1]].a}),i.glow&&(s+=_i(100,66,62,i.glow)),i.kind==="creature"){let l=b1[i.k](a);i.flip&&(l=\`<g transform="translate(200,0) scale(-1,1)">\${l}</g>\`),s+=l,i.crown&&(s+=pE(i.crown[0],i.crown[1],i.crown[2]||1)),i.fire&&(s+=Zl(i.fire[0],i.fire[1],i.fire[2]||1,"#ff8a3d","#ffe066"))}else i.kind==="item"?s+=gE[i.k](a):i.kind==="spell"?s+=xE[i.k](a):i.kind==="land"&&(s+=yE[i.k]());if(i.sparkles||e)for(let l=0;l<(e?8:4);l++)s+=bn(gt(t()*190+5),gt(t()*120-(e?30:0)),gt(2+t()*4),"#fff");return s}var QR=Object.keys(b1);var Jt=n=>Math.round(n*10)/10,Ut=12;function E1(){let n=t=>t.map((i,r)=>\`<stop offset="\${Jt(r/(t.length-1))}" stop-color="\${i}"/>\`).join(""),e="";return e+=\`<linearGradient id="gS" x1="0" y1="0" x2="1" y2="1">\${n(["#ffffff","#aeb8c3","#eef2f5","#7f8b98","#e3e8ed","#97a2ae","#f8fafc","#b3bcc6"])}</linearGradient>\`,e+=\`<linearGradient id="gSv" x1="0" y1="0" x2="0" y2="1">\${n(["#ffffff","#c3cbd3","#7f8b98"])}</linearGradient>\`,e+=\`<linearGradient id="gG" x1="0" y1="0" x2="1" y2="1">\${n(["#fff6c8","#e2a62a","#fff0a0","#a8700e","#ffd75a","#8a5a10","#ffe9a0","#c98b1a"])}</linearGradient>\`,e+=\`<linearGradient id="gGv" x1="0" y1="0" x2="0" y2="1">\${n(["#fff6c8","#ffcf40","#a8700e"])}</linearGradient>\`,e+=\`<linearGradient id="gM" x1="0" y1="0" x2="1" y2="1">\${n(["#fff1b8","#ff9a1a","#ffe08a","#d4420a","#ffc24a","#b8300a","#ffe9a8"])}</linearGradient>\`,e+=\`<linearGradient id="gMv" x1="0" y1="0" x2="0" y2="1">\${n(["#fff1b8","#ffb347","#d4420a"])}</linearGradient>\`,e+=\`<linearGradient id="gO" x1="0" y1="0" x2="1" y2="1">\${n(["#3a1a1e","#140a10","#2c0f0c","#0c060a","#3a140c"])}</linearGradient>\`,e+=\`<linearGradient id="gC" x1="0" y1="0" x2="1" y2="1">\${n(["#4a4258","#2b2433","#3d354a","#231d2b"])}</linearGradient>\`,e+=\`<linearGradient id="gH1" x1="0" y1="0" x2="1" y2="1">\${n(["#ff5d8f","#ffb347","#ffe066","#7dffb0","#47d4ff","#9b6bff","#ff5df0","#ffb347"])}</linearGradient>\`,e+=\`<linearGradient id="gH2" x1="1" y1="0" x2="0" y2="1">\${n(["#ffffff","#7ef0ff","#ff9ef0","#fff6a0","#ffffff"])}</linearGradient>\`,e+='<pattern id="pBr" width="6" height="3" patternUnits="userSpaceOnUse"><path d="M0,1H6" stroke="#fff" stroke-width=".6" opacity=".45"/><path d="M0,2.5H4" stroke="#000" stroke-width=".4" opacity=".12"/></pattern>',e+='<pattern id="pHa" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0V5" stroke="#fff" stroke-width="1" opacity=".07"/></pattern>',e+='<pattern id="pHo" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="14" height="5" fill="#fff" opacity=".38"/><rect y="9" width="14" height="1.5" fill="#fff" opacity=".5"/></pattern>',e+='<filter id="fGl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>',e+='<radialGradient id="gGem" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#ff8aa0"/><stop offset=".7" stop-color="#d0103a"/><stop offset="1" stop-color="#6a0420"/></radialGradient>',e+='<radialGradient id="gFire" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fff8d0"/><stop offset=".35" stop-color="#ffcf40"/><stop offset=".8" stop-color="#ff5a12"/><stop offset="1" stop-color="#8a1a06"/></radialGradient>',e+='<radialGradient id="gCry" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#c9f4ff"/><stop offset="1" stop-color="#b48bff"/></radialGradient>',e}var Ar=(n,e,t,i="#fff",r=1)=>\`<path d="M\${n},\${Jt(e-t)} Q\${n},\${e} \${Jt(n+t)},\${e} Q\${n},\${e} \${n},\${Jt(e+t)} Q\${n},\${e} \${Jt(n-t)},\${e} Q\${n},\${e} \${n},\${Jt(e-t)}Z" fill="\${i}" opacity="\${r}"/>\`,Xn=(n,e,t=1,i=1,r=16)=>\`<rect x="\${n}" y="\${n}" width="\${250-n*2}" height="\${350-n*2}" rx="\${Math.max(2,r-n)}" fill="none" stroke="\${e}" stroke-width="\${t}" opacity="\${i}"/>\`,vE=\`M16,0 H234 Q250,0 250,16 V334 Q250,350 234,350 H16 Q0,350 0,334 V16 Q0,0 16,0Z M\${Ut+4},\${Ut} Q\${Ut},\${Ut} \${Ut},\${Ut+4} V\${350-Ut-4} Q\${Ut},\${350-Ut} \${Ut+4},\${350-Ut} H\${250-Ut-4} Q\${250-Ut},\${350-Ut} \${250-Ut},\${350-Ut-4} V\${Ut+4} Q\${250-Ut},\${Ut} \${250-Ut-4},\${Ut}Z\`,Kl=(n,e=1)=>\`<path d="\${vE}" fill="\${n}" fill-rule="evenodd" opacity="\${e}"/>\`,ME=[[0,0,1,1],[250,0,-1,1],[0,350,1,-1],[250,350,-1,-1]],Yl=n=>ME.map(([e,t,i,r])=>\`<g transform="translate(\${e},\${t}) scale(\${i},\${r})">\${n}</g>\`).join("");function S1(n,e,t,i){let r="";for(let s=e;s<=t;s+=n)r+=i(Ut/2,s)+i(250-Ut/2,s);return r}function w1(n,e){let t="",i='<rect width="250" height="350" rx="16"';if(n==="C")t+=\`\${i} fill="url(#gC)"/>\`+Kl("url(#pHa)"),t+=Xn(1,fe,2)+Xn(4,"#6e6484",.8,.9)+Xn(Ut-1,"#141018",1.2,.9);else if(n==="U")t+=\`\${i} fill="url(#gS)"/>\`+Kl("url(#pBr)"),t+=Xn(1,fe,2)+Xn(3,"#ffffff",1,.9)+Xn(Ut-2,"#5d6874",1.2)+Xn(Ut-.6,"#ffffff",.8,.7),t+=S1(36,44,310,(r,s)=>\`<circle cx="\${r}" cy="\${s}" r="2.1" fill="url(#gSv)" stroke="#4a5560" stroke-width=".8"/><circle cx="\${Jt(r-.6)}" cy="\${Jt(s-.7)}" r=".7" fill="#fff"/>\`);else if(n==="R"){t+=\`\${i} fill="url(#gG)"/>\`+Kl("url(#pBr)",.6),t+=Xn(1,fe,2)+Xn(3,"#fff6c8",1)+Xn(Ut-2,"#7a4a08",1.2)+Xn(Ut-.6,"#fff6c8",.8,.8),t+=S1(14,34,318,(r,s)=>\`<path d="M\${r},\${s-4.5} L\${r+3},\${s} L\${r},\${s+4.5} L\${r-3},\${s}Z" fill="#fff0a0" stroke="#8a5a10" stroke-width=".7"/><circle cx="\${r}" cy="\${s+7}" r=".9" fill="#8a5a10"/>\`);for(let r=40;r<=210;r+=14)r>95&&r<155||(t+=\`<path d="M\${r-4.5},\${Ut/2} L\${r},\${Ut/2-3} L\${r+4.5},\${Ut/2} L\${r},\${Ut/2+3}Z" fill="#fff0a0" stroke="#8a5a10" stroke-width=".7"/>\`)}else if(n==="M"){t+=\`\${i} fill="url(#gO)"/>\`;let r=$f(e*3+11),s="",o=(a,l,c)=>{let h=a,f=l,u=\`M\${Jt(h)},\${Jt(f)}\`,d=3+Math.floor(r()*3);for(let g=0;g<d;g++)c?(h+=5+r()*9,f=2+r()*(Ut-4)):(f+=5+r()*9,h=(a<125?2:250-Ut+2)+r()*(Ut-4)),u+=\` L\${Jt(h)},\${Jt(f)}\`;s+=\`<path d="\${u}" fill="none" stroke="#ff5a12" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="\${u}" fill="none" stroke="#ffe08a" stroke-width=".8" stroke-linecap="round"/>\`};for(let a=26;a<320;a+=22+r()*16)o(6,a,!1);for(let a=30;a<320;a+=22+r()*16)o(244,a,!1);for(let a=26;a<210;a+=30+r()*20)o(a,6,!0),o(a+8,344,!0);t+=\`<g filter="url(#fGl)">\${s}</g>\`,t+=Xn(1,fe,2)+Xn(2.6,"url(#gM)",1.6)+Xn(Ut-1.4,"url(#gM)",2.4)+Xn(Ut-.2,"#3a0c04",.8);for(let a=0;a<22;a++){let l=a%4,c=r(),h=l===0?2+r()*8:l===1?240+r()*8:20+c*210,f=l<2?20+c*310:l===2?2+r()*8:340+r()*8;t+=\`<circle cx="\${Jt(h)}" cy="\${Jt(f)}" r="\${Jt(.5+r()*.9)}" fill="#ffd27a" opacity="\${Jt(.5+r()*.5)}"/>\`}}else if(n==="S"){t+=\`\${i} fill="url(#gH1)"/>\`+Kl("url(#gH2)",.45)+Kl("url(#pHo)"),t+=Xn(1,fe,2)+Xn(3,"#ffffff",1.2,.9)+Xn(Ut-1,"#ffffff",1.4,.95);let r=$f(e+77);for(let s=0;s<16;s++){let a=(s%2===0?6:244)+(r()-.5)*4,l=24+r()*300;t+=Ar(Jt(a),Jt(l),Jt(2+r()*2.5),"#fff",Jt(.7+r()*.3))}}return t}function T1(n){let e="";if(n==="C")e+=Yl('<path d="M5,22 V9 Q5,5 9,5 H22" fill="none" stroke="#8d82a6" stroke-width="1.6" stroke-linecap="round"/>');else if(n==="U")e+=Yl(\`<path d="M3,30 Q3,3 30,3" fill="none" stroke="#fff" stroke-width="1.4" opacity=".9"/><path d="M8,26 Q9,12 16,12 Q22,12 20,17 Q18,20 15,18" fill="none" stroke="#4a5560" stroke-width="1.4" stroke-linecap="round"/><path d="M26,8 Q12,9 12,16" fill="none" stroke="#4a5560" stroke-width="1.4" stroke-linecap="round"/><circle cx="11" cy="11" r="3.4" fill="url(#gSv)" stroke="\${fe}" stroke-width="1.2"/><circle cx="10" cy="10" r="1" fill="#fff"/>\`);else if(n==="R")e+=Yl(\`<path d="M0,40 L0,14 Q0,0 14,0 L40,0 L36,5 L18,6 Q8,7 7,16 L6,36Z" fill="url(#gGv)" stroke="#7a4a08" stroke-width="1"/><path d="M4,26 Q4,4 26,4" fill="none" stroke="#fff6c8" stroke-width="1"/><path d="M14,3 L25,14 L14,25 L3,14Z" fill="url(#gG)" stroke="\${fe}" stroke-width="1.4"/><circle cx="14" cy="14" r="5" fill="url(#gGem)" stroke="\${fe}" stroke-width="1.2"/>\${Ar(12,12,2.2,"#fff")}\`),e+=Ar(125,6,4.5,"#fff")+Ar(110,5,2.4,"#fff",.85)+Ar(140,5,2.4,"#fff",.85);else if(n==="M"){e+=Yl(\`<path d="M0,48 Q6,34 3,20 Q9,26 10,18 Q8,8 20,3 Q18,10 26,10 Q34,6 48,0 L16,0 Q0,0 0,16Z" fill="url(#gMv)" stroke="#7a1a04" stroke-width="1.1" stroke-linejoin="round"/><g filter="url(#fGl)"><circle cx="13" cy="13" r="6" fill="url(#gFire)" stroke="\${fe}" stroke-width="1.3"/></g>\${Ar(11,11,2.2,"#fff")}\`);for(let t of[0,350]){let i=t?-1:1,r="";for(let s=70;s<=180;s+=10)r+=\`M\${s-5},\${t} Q\${s-4},\${t+i*7} \${s},\${t+i*(s%20?9:11)} Q\${s+1},\${t+i*5} \${s+5},\${t}Z \`;e+=\`<path d="\${r}" fill="url(#gMv)" stroke="#7a1a04" stroke-width=".8" stroke-linejoin="round" opacity=".95"/>\`}e+=\`<g transform="translate(125,1)"><path d="M-16,10 L-18,-1 L-9,5 L0,-3 L9,5 L18,-1 L16,10Z" fill="url(#gMv)" stroke="\${fe}" stroke-width="1.4" stroke-linejoin="round"/><g filter="url(#fGl)"><circle cx="0" cy="5" r="3" fill="url(#gFire)" stroke="\${fe}" stroke-width="1"/></g></g>\`}else n==="S"&&(e+=Yl(\`<path d="M14,1 L27,14 L14,27 L1,14Z" fill="url(#gCry)" stroke="\${fe}" stroke-width="1.4"/><path d="M14,1 L14,27 M1,14 L27,14" stroke="#fff" stroke-width=".8" opacity=".8"/><path d="M14,1 L27,14 L14,14Z" fill="#fff" opacity=".45"/><path d="M1,14 L14,27 L14,14Z" fill="#9b6bff" opacity=".35"/>\`),e+=Ar(125,6,5,"#fff")+Ar(108,5,2.6,"#fff",.9)+Ar(142,5,2.6,"#fff",.9)+Ar(125,344,4,"#fff",.9));return e}function A1(n,e,t,i,r){let s=(a,l,c,h=1)=>\`<rect x="\${Jt(e-a)}" y="\${Jt(t-a)}" width="\${Jt(i+a*2)}" height="\${Jt(r+a*2)}" fill="none" stroke="\${l}" stroke-width="\${c}" opacity="\${h}"/>\`,o="";if(n==="C")o+=s(0,fe,2.5);else if(n==="U")o+=s(1.8,"url(#gS)",3.6)+s(3.6,fe,1.2)+s(0,fe,1.4);else if(n==="R"){o+=s(2,"url(#gG)",4)+s(4,fe,1.3)+s(0,fe,1.4)+s(2,"#fff6c8",.6,.8);for(let[a,l]of[[e,t],[e+i,t],[e,t+r],[e+i,t+r]])o+=\`<rect x="\${a-4}" y="\${l-4}" width="8" height="8" transform="rotate(45 \${a} \${l})" fill="url(#gGv)" stroke="\${fe}" stroke-width="1.1"/>\`}else if(n==="M"){o+=\`<g filter="url(#fGl)">\${s(.5,"#ff7a1a",2,.9)}</g>\`+s(2.4,"url(#gM)",4.4)+s(4.6,fe,1.3)+s(0,fe,1.3);for(let[a,l]of[[e,t],[e+i,t],[e,t+r],[e+i,t+r]])o+=\`<g filter="url(#fGl)"><circle cx="\${a}" cy="\${l}" r="4" fill="url(#gFire)" stroke="\${fe}" stroke-width="1.1"/></g>\`}return o}var R1={C:null,U:"url(#gS)",R:"url(#gG)",M:"url(#gM)",S:"url(#gH1)"},_E={C:"COMMON",U:"UNCOMMON",R:"RARE",M:"MYTHIC",S:"SPECIAL ART"},bE={C:"#3d354a",U:"url(#gSv)",R:"url(#gGv)",M:"url(#gO)",S:"url(#gH1)"};function C1(n,e){let t=_E[n],i=t.length*5.6+20,r=337,s=n==="C"||n==="M"?"#fff":fe,o="";if(n==="R"||n==="M"||n==="S"){let c=n==="R"?"url(#gGv)":n==="M"?"url(#gMv)":"url(#gCry)";for(let h of[-1,1]){let f=e+h*(i/2-2);o+=\`<path d="M\${f},\${r-5} L\${f+h*10},\${r-8} L\${f+h*7},\${r} L\${f+h*10},\${r+8} L\${f},\${r+5}Z" fill="\${c}" stroke="\${fe}" stroke-width="1.1" stroke-linejoin="round"/>\`}}let a=\`<rect x="\${Jt(e-i/2)}" y="\${r-7}" width="\${Jt(i)}" height="14" rx="7" fill="\${bE[n]}" stroke="\${fe}" stroke-width="1.5"/>\`;o+=n==="M"?\`\${a}<rect x="\${Jt(e-i/2+1.5)}" y="\${r-5.5}" width="\${Jt(i-3)}" height="11" rx="5.5" fill="none" stroke="url(#gM)" stroke-width="1.2"/>\`:a,n==="S"&&(o+=\`<rect x="\${Jt(e-i/2)}" y="\${r-7}" width="\${Jt(i)}" height="14" rx="7" fill="url(#pHo)"/>\`);let l=\`<text x="\${e}" y="\${r+3}" font-size="7.8" font-weight="900" text-anchor="middle" fill="\${s}" letter-spacing=".7">\${t}</text>\`;return o+=n==="M"?\`<g filter="url(#fGl)">\${l.replace("#fff","#ffd27a")}</g>\`:l,o}var SE={code:"ERW",name:"Erwachen"},EE={F:"glut",W:"flut",H:"hain",L:"licht",S:"schatten"};var P1={glut:0,flut:1,hain:2,licht:3,schatten:4,neutral:5},Ep={C:"Common",U:"Uncommon",R:"Rare",M:"Mythic",S:"Special Art"},wE={K:"Kreatur",A:"Artefakt",AK:"Artefakt-Kreatur",S:"Sofortzauber",H:"Hexerei",L:"Land"},Je=(n,e={})=>({kind:"creature",k:n,...e}),Rr=(n,e={})=>({kind:"item",k:n,...e}),vn=(n,e={})=>({kind:"spell",k:n,...e}),Xi=(n,e={})=>({kind:"land",k:n,...e}),TE=[["Funkenwichtel","glut","K","Kobold","C","1F","1/1","Wenn der Funkenwichtel ins Spiel kommt, verursacht er 1 Schaden an einem beliebigen Ziel.","Er hat das Streichholz nicht erfunden. Er benutzt es nur sehr, sehr oft.",Je("wichtel",{body:"#ff8a5c"})],["Glutkobold-Rabauke","glut","K","Kobold Krieger","C","2F","2/1","Eilig (kann im Zug, in dem er ins Spiel kommt, angreifen).","\\u201EErst anz\\xFCnden, dann fragen!\\u201C",Je("wichtel",{body:"#d9483a",flip:!0})],["Aschefuchs","glut","K","Fuchs","C","1F","2/1","Eilig.","Seine Spuren glimmen noch Stunden sp\\xE4ter.",Je("fuchs",{body:"#ff7a3d",fire:[150,58,.6]})],["Lavakr\\xF6te","glut","K","Kr\\xF6te","C","2F","1/4","Immer wenn die Lavakr\\xF6te geblockt wird, erh\\xE4lt sie +2/+0 bis zum Ende des Zuges.","Wer sie k\\xFCsst, verbrennt sich die Lippen.",Je("kroete",{body:"#e0563a",accent:"#ffd84a"})],["Kraterk\\xE4fer","glut","K","Insekt","C","3F","3/2","Panzer 1 (Schaden an dieser Kreatur wird um 1 verringert).",null,Je("kaefer",{body:"#c23b22",accent:"#ffb347"})],["Funkenregen","glut","S","","C","F",null,"Der Funkenregen verursacht 2 Schaden an einem beliebigen Ziel.","H\\xFCbsch anzusehen. Aus sicherer Entfernung.",vn("meteor")],["Hitzewallung","glut","H","","C","1F",null,"Bis zu zwei Kreaturen erhalten +2/+0 und Eilig bis zum Ende des Zuges.",null,vn("explosion")],["Magmaschmied-Golem","glut","K","Golem","U","4F","4/3","Immer wenn der Magmaschmied-Golem angreift, verursacht er 1 Schaden an jedem Gegner.","Gebaut, um zu schmieden. Geblieben, um zu zerschmettern.",Je("golem",{body:"#6b4a44",accent:"#ff8a3d"})],["Kichernde Feuerfledermaus","glut","K","Fledermaus","U","2F","2/1","Fliegt. Eilig.","Man h\\xF6rt sie lange, bevor man sie riecht.",Je("fledermaus",{body:"#ff6b4a",fire:[100,30,.5]})],["Vulkanhamster","glut","K","Hamster","U","1F","1/2","Immer wenn du einen Zauber wirkst, erh\\xE4lt der Vulkanhamster +1/+0 bis zum Ende des Zuges.","Klein, w\\xFCtend, feuerfest.",Je("hamster",{body:"#ff9a5c",fire:[128,70,.6]})],["Kesselexplosion","glut","S","","U","2F",null,"Die Kesselexplosion verursacht 3 Schaden an jeder Kreatur mit St\\xE4rke 2 oder weniger.","\\u201EIch hab doch nur umger\\xFChrt!\\u201C",vn("explosion")],["Meteorschauer","glut","H","","U","3FF",null,"Der Meteorschauer verursacht 4 Schaden, beliebig aufgeteilt auf eine oder mehrere Kreaturen.",null,vn("meteor",{bg:"schatten"})],["Ascheph\\xF6nix","glut","K","Ph\\xF6nix","R","2FF","3/2","Fliegt, Eilig. Wenn der Ascheph\\xF6nix stirbt, kehrt er am Ende des Zuges ins Spiel zur\\xFCck.","Er stirbt so oft, dass er den Weg auswendig kennt.",Je("vogel",{body:"#ff6b4a",accent:"#ffd84a",fire:[100,40,.8],glow:"#ffb347"})],["Krater-Berserker","glut","K","Kobold Berserker","R","3F","4/2","Eilig. Der Krater-Berserker greift in jedem Kampf an, falls m\\xF6glich.","Pause ist f\\xFCr Leute mit Geduld.",Je("ritter",{body:"#c23b22",accent:"#ffd84a"})],["Feuersturm-Kreisel","glut","H","","R","3FF",null,"Der Feuersturm-Kreisel verursacht 5 Schaden an jeder Kreatur, die nicht fliegt.","Wetterbericht f\\xFCr heute: wechselhaft, mit Neigung zu Weltuntergang.",vn("tornado")],["Ignivar, der Weltenbrand","glut","K","Drache","M","4FF","6/6","Fliegt. Immer wenn Ignivar angreift, verursacht er 3 Schaden an jedem Gegner und an jeder anderen Kreatur.","Der Himmel wurde orange. Dann wurde er still.",Je("drache",{body:"#e8452c",accent:"#ffd84a",fire:[40,56,1.1],glow:"#ffb347",crown:[78,26,.8]}),{leg:!0,vm:2}],["Pf\\xFCtzenschleim","flut","K","Schleim","C","1W","1/2","Immer wenn der Pf\\xFCtzenschleim blockt, ziehe eine Karte und wirf dann eine Karte ab.","Er war mal ein Ozean. Dann kam der Sommer.",Je("schleim",{body:"#47a8ff"})],["Gezeitenkrake","flut","K","Krake","C","3W","2/4","Wenn die Gezeitenkrake ins Spiel kommt, schicke eine Kreatur auf die Hand ihres Besitzers zur\\xFCck.",null,Je("oktopus",{body:"#5b8cff"})],["Sturmeule","flut","K","Vogel","C","2W","1/2","Fliegt. Wenn die Sturmeule ins Spiel kommt, sieh dir die obersten zwei Karten deines Stapels an.","Sie kennt jeden Wind beim Vornamen.",Je("eule",{body:"#6aa7e8"})],["Muschelschildkr\\xF6te","flut","K","Schildkr\\xF6te","C","2W","0/5","Wachsam (greift an, ohne m\\xFCde zu werden).","Geduld ist auch eine R\\xFCstung.",Je("schildkroete",{body:"#47a8ff",accent:"#ff8fb8"})],["Nebelgeist","flut","K","Geist","C","1W","1/1","Fliegt. Der Nebelgeist kann nur von fliegenden Kreaturen geblockt werden.",null,Je("geist",{body:"#bfe4ff",accent:"#7ef0ff"})],["Strudel","flut","S","","C","1W",null,"Schicke eine Kreatur auf die Hand ihres Besitzers zur\\xFCck.","\\u201EWo ist mein Ritter hin?\\u201C \\u2013 \\u201EGute Frage.\\u201C",vn("wirbel")],["Flaschenpost","flut","H","","C","2W",null,"Ziehe zwei Karten.","Inhalt: eine Karte. Zustand: leicht feucht.",vn("welle")],["Himmelswal","flut","K","Wal","U","5W","5/5","Fliegt.","Wenn er singt, regnet es drei Tage lang.",Je("wal",{body:"#5b9dff"})],["Tiefsee-Lehrling","flut","K","Magier","U","1W","1/1","Immer wenn du einen Sofortzauber wirkst, ziehe eine Karte.","Lektion eins: nicht ertrinken.",Je("magier",{body:"#3b7fd9"})],["Riffschlange","flut","K","Schlange","U","3W","3/3","Die Riffschlange kann nicht geblockt werden, solange du mehr Karten auf der Hand hast als ein Gegner.",null,Je("schlange",{body:"#2fb8c9"})],["Nein, danke!","flut","S","","U","1WW",null,"Neutralisiere einen Zauber.","H\\xF6flich, aber bestimmt.",vn("schild")],["Gro\\xDFe Flut","flut","H","","U","3WW",null,"Schicke alle Kreaturen mit St\\xE4rke 3 oder weniger auf die Hand ihrer Besitzer zur\\xFCck.",null,vn("welle")],["Kapit\\xE4nin Perlmuschel","flut","K","Seefahrerin","R","2WW","2/3","Andere Flut-Kreaturen, die du kontrollierst, erhalten +1/+1.","\\u201EKurs halten! Und jemand soll den Wal f\\xFCttern.\\u201C",Je("magier",{body:"#2a6fc9",accent:"#ffe066"})],["Spiegelsee-Geist","flut","K","Geist","R","3W","3/3","Fliegt. Wenn der Spiegelsee-Geist ins Spiel kommt, erschaffe einen Spielstein, der eine Kopie einer anderen Kreatur ist.","Schau ihn an, und er schaut zur\\xFCck. Mit deinem Gesicht.",Je("geist",{body:"#a9d8ff",accent:"#ffffff",glow:"#7ef0ff"})],["Zeitstau","flut","H","","R","4WW",null,"Nimm nach diesem Zug einen zus\\xE4tzlichen Zug.","Montags gibt es zwei Dienstage.",vn("wirbel",{bg:"schatten"})],["Aquorra, Herrin der Tiefe","flut","K","Krake","M","4WW","6/6","Ziehe zu Beginn deines Zuges eine zus\\xE4tzliche Karte. Kreaturen deiner Gegner erhalten -1/-0.","Das Meer geh\\xF6rt ihr. Der Rest ist nur geliehen.",Je("oktopus",{body:"#3a5fe0",accent:"#7ef0ff",glow:"#7ef0ff",crown:[100,22,1.1]}),{leg:!0,vm:1.6}],["Moospilzling","hain","K","Pilz","C","H","1/1","Wenn der Moospilzling stirbt, erschaffe einen 1/1 Pilz-Spielstein.","Wo einer w\\xE4chst, wachsen bald zw\\xF6lf.",Je("pilz",{body:"#4fcf6a"})],["Waldk\\xE4fer","hain","K","Insekt","C","1H","2/2","","Sein Panzer gl\\xE4nzt nach jedem Regen wie neu.",Je("kaefer",{body:"#3fb65a",accent:"#ffe066"})],["Rankenwolf","hain","K","Wolf","C","2H","3/2","Pirschend (kann nur von Kreaturen mit St\\xE4rke 2 oder mehr geblockt werden).",null,Je("wolf",{body:"#6f8f6a",accent:"#ffe066"})],["Eichelhamster","hain","K","Hamster","C","H","1/1","Wenn der Eichelhamster ins Spiel kommt, erh\\xE4ltst du eine Essenz einer Farbe deiner Wahl.","Er hat Vorr\\xE4te f\\xFCr drei Winter. In den Backen.",Je("hamster",{body:"#c98b5a"})],["Kristallhirsch-Kitz","hain","K","Hirsch","C","2H","2/3","","Die Kristalle wachsen mit. Das Kitz findet das noch witzig.",Je("hirsch",{body:"#d09a6a",accent:"#bff5ff"})],["Saftschub","hain","S","","C","H",null,"Eine Kreatur erh\\xE4lt +3/+3 bis zum Ende des Zuges.",null,vn("ranken")],["Sprie\\xDFende Pfade","hain","H","","C","1H",null,"Suche in deinem Stapel nach einer Landkarte und bringe sie ins Spiel. Mische danach.","Der Wald baut seine Wege selbst.",vn("ranken",{bg:"licht"})],["Rindenw\\xE4chter","hain","K","Baumwesen","U","4H","3/6","Wachsam. Andere Kreaturen, die du kontrollierst, erhalten +0/+1.","\\u201EHmmm \\u2026 zu \\u2026 schnell \\u2026\\u201C",Je("baumwesen",{body:"#4fcf6a"})],["Kristallhirsch","hain","K","Hirsch","U","3H","4/3","Immer wenn der Kristallhirsch angreift, erh\\xE4ltst du 2 Lebenspunkte.",null,Je("hirsch",{body:"#b97f50",accent:"#7ef0ff",sparkles:!0})],["Pilzk\\xF6nig","hain","K","Pilz Adliger","U","3H","2/2","Pilze, die du kontrollierst, erhalten +1/+1.","Sein Reich ist klein, feucht und erstaunlich loyal.",Je("pilz",{body:"#e04a4a",crown:[100,24,1]})],["Dornenhecke","hain","S","","U","1H",null,"Verhindere in diesem Zug allen Kampfschaden.",null,vn("ranken",{bg:"schatten"})],["K\\xE4ferschwarm","hain","H","","U","3HH",null,"Erschaffe drei 2/2 gr\\xFCne K\\xE4fer-Spielsteine.","Ein K\\xE4fer ist niedlich. Dreihundert sind ein Wetterph\\xE4nomen.",Je("kaefer",{body:"#2fa84a",accent:"#ffe066"})],["Uralter Moosgolem","hain","K","Golem","R","5HH","7/7","Walzend (\\xFCbersch\\xFCssiger Kampfschaden geht an den verteidigenden Spieler).","Er schlief tausend Jahre. Jemand hat ihn mit einem Booster geweckt.",Je("golem",{body:"#7d8a74",accent:"#b4ff7a"})],["H\\xFCterin des Hains","hain","K","Druidin","R","1HH","2/2","Einmal pro Zug: Erhalte zwei Hain-Essenz.","Sie spricht mit B\\xE4umen. Die B\\xE4ume antworten langsam.",Je("magier",{body:"#2f9e4a",accent:"#ffe066"})],["Erwachen des Waldes","hain","H","","R","3HH",null,"Alle L\\xE4nder, die du kontrollierst, werden zu 4/4 Baumwesen-Kreaturen. Sie sind weiterhin L\\xE4nder.","Das Set hei\\xDFt nicht umsonst so.",Je("baumwesen",{body:"#35b85a",glow:"#ffe066",sparkles:!0})],["Gro\\xDFmutter Wurzelherz","hain","K","Baumwesen","M","5HH","8/8","Walzend. Erschaffe am Ende deines Zuges einen 1/1 Pilz-Spielstein f\\xFCr jedes Land, das du kontrollierst.","Sie hat jeden Wald gepflanzt, den du kennst. Und ein paar, die du nicht kennst.",Je("baumwesen",{body:"#ff8fb8",accent:"#ffffff",glow:"#ffe066",crown:[100,6,1]}),{leg:!0,vm:1.7}],["Sonnenk\\xFCken","licht","K","Vogel","C","L","1/1","Fliegt.","Es kann noch nicht richtig fliegen. Leuchten kann es schon.",Je("vogel",{body:"#ffd84a",accent:"#ff9a3d"})],["Torw\\xE4chter-Lehrling","licht","K","Ritter","C","1L","1/3","Wachsam.","\\u201EHalt! Wer da? Ach, ihr seid\\u2019s. Weitermachen.\\u201C",Je("ritter",{body:"#ffd84a",accent:"#47a8ff"})],["Lichtschleim","licht","K","Schleim","C","1L","1/1","Wenn der Lichtschleim ins Spiel kommt, erh\\xE4ltst du 3 Lebenspunkte.",null,Je("schleim",{body:"#ffe066"})],["Sonnenkater","licht","K","Katze","C","2L","2/2","Flinkhieb (verursacht Kampfschaden vor Kreaturen ohne Flinkhieb).","Er schl\\xE4ft nur dort, wo gerade die Sonne scheint.",Je("katze",{body:"#ffbf4a"})],["Glockenturm-Eule","licht","K","Vogel","C","3L","2/3","Fliegt.",null,Je("eule",{body:"#f2e2b8",accent:"#ffd84a"})],["Sch\\xFCtzender Schein","licht","S","","C","L",null,"Eine Kreatur kann in diesem Zug nicht zerst\\xF6rt werden.",null,vn("schild")],["Morgenr\\xF6te","licht","H","","C","1L",null,"Du erh\\xE4ltst 5 Lebenspunkte. Ziehe eine Karte.","Jeder Tag f\\xE4ngt gleich an: hell und voller Packs.",vn("strahl")],["Paladin der Mittagsstunde","licht","K","Ritter","U","3L","3/3","Flinkhieb, Wachsam.","\\u201EUm zw\\xF6lf Uhr wird abgerechnet.\\u201C",Je("ritter",{body:"#ffc21a",accent:"#ffffff",glow:"#fff6c8"})],["Wolkenwal","licht","K","Wal","U","4L","3/5","Fliegt.",null,Je("wal",{body:"#fff1c8",accent:"#ffd84a"})],["Laternentr\\xE4gerin","licht","K","Klerikerin","U","2L","2/2","Andere Kreaturen, die du kontrollierst, erhalten +1/+0.","Sie geht voran, damit niemand im Lager verloren geht.",Je("magier",{body:"#f2d06a",accent:"#ffffff"})],["Lichtbann","licht","S","","U","1L",null,"Verbanne eine angreifende Kreatur.",null,vn("strahl",{bg:"schatten"})],["Sternenregen","licht","H","","U","2LL",null,"Erschaffe zwei 1/1 fliegende Stern-Spielsteine.","W\\xFCnsch dir was. Zweimal.",vn("sterne",{bg:"schatten"})],["Sonnenschwingen-W\\xE4chterin","licht","K","Engel","R","3LL","4/4","Fliegt, Wachsam. Andere fliegende Kreaturen, die du kontrollierst, erhalten +1/+1.","Ihre Fl\\xFCgel werfen keinen Schatten.",Je("engel",{body:"#ffd84a"})],["Goldfeder-Greifvogel","licht","K","Vogel","R","2LL","3/3","Fliegt. Wenn der Goldfeder-Greifvogel ins Spiel kommt, erh\\xE4ltst du 3 Lebenspunkte.",null,Je("vogel",{body:"#ffc21a",accent:"#ffffff",glow:"#fff6c8"})],["Mittagssonne","licht","H","","R","2LL",null,"Zerst\\xF6re alle Kreaturen.","Um Punkt zw\\xF6lf gibt es keine Schatten. Und keine Gegner.",vn("explosion",{glow:"#ffffff"})],["Solveig, Stimme der Morgenr\\xF6te","licht","K","Engel","M","3LLL","5/5","Fliegt, Flinkhieb, Lebensbund (Schaden, den sie verursacht, gibt dir ebenso viele Lebenspunkte).","Wenn sie singt, \\xF6ffnen sich alle Packs im Umkreis von selbst.",Je("engel",{body:"#ffc21a",glow:"#ffffff",crown:[100,22,.8]}),{leg:!0,vm:1.8}],["Sumpfkr\\xF6te","schatten","K","Kr\\xF6te","C","1S","2/1","Wenn die Sumpfkr\\xF6te stirbt, verliert jeder Gegner 1 Lebenspunkt.","Sie quakt nicht. Sie fl\\xFCstert.",Je("kroete",{body:"#7a5fbf",accent:"#7dffb0"})],["Kellerfledermaus","schatten","K","Fledermaus","C","S","1/1","Fliegt.","Sie wohnt im Lager, seit es das Lager gibt.",Je("fledermaus",{body:"#8a6fd0"})],["Kichernder Schattenwichtel","schatten","K","Kobold","C","1S","2/1","","\\u201EHihihi. Hinter dir!\\u201C",Je("wichtel",{body:"#9b7ad6",flip:!0})],["Moorgeist","schatten","K","Geist","C","2S","2/2","Fliegt.",null,Je("geist",{body:"#c9b6ff",accent:"#7dffb0"})],["Gr\\xFCbelschleim","schatten","K","Schleim","C","2S","2/3","Wenn der Gr\\xFCbelschleim stirbt, ziehe eine Karte.","Er denkt sehr viel nach. Meistens \\xFCber Abendessen.",Je("schleim",{body:"#7a4fd0"})],["Griff aus dem Dunkel","schatten","S","","C","1S",null,"Eine Kreatur erh\\xE4lt -3/-3 bis zum Ende des Zuges.",null,vn("haende")],["Grabgefl\\xFCster","schatten","H","","C","2S",null,"Nimm eine Kreaturenkarte aus deinem Ablagestapel auf deine Hand.","Die Toten haben gute Ratschl\\xE4ge. Und viel Zeit.",vn("auge")],["Schattenfuchs","schatten","K","Fuchs","U","1S","2/2","Hinterhalt (du kannst ihn jederzeit spielen, auch im Zug eines Gegners).","Du siehst ihn erst, wenn er dich schon gesehen hat.",Je("fuchs",{body:"#5a4a8a",accent:"#7dffb0"})],["Gruftritter","schatten","K","Untoter Ritter","U","3S","4/3","Wenn der Gruftritter stirbt, erschaffe einen 2/2 fliegenden Geist-Spielstein.",null,Je("ritter",{body:"#4a3a7a",accent:"#7dffb0"})],["Mondschein-Hexer","schatten","K","Hexer","U","2S","2/2","Einmal pro Zug: Zahle 2 Lebenspunkte und ziehe eine Karte.","\\u201EWissen hat seinen Preis. Ich zahle in Raten.\\u201C",Je("magier",{body:"#5a34b0",accent:"#7dffb0"})],["Seelenzapfer","schatten","S","","U","2S",null,"Zerst\\xF6re eine Kreatur, die keine Schatten-Kreatur ist.",null,vn("haende",{glow:"#7dffb0"})],["Albtraumtor","schatten","H","","U","3S",null,"Jeder Gegner wirft zwei Karten aus seiner Hand ab.","Was hindurchkommt, will deine Karten. Nur die guten.",vn("portal")],["F\\xFCrstin der Flederm\\xE4use","schatten","K","Fledermaus Adlige","R","2SS","3/3","Fliegt, Lebensbund.","Sie l\\xE4dt zum Ball. Niemand kommt zweimal.",Je("fledermaus",{body:"#6a3fc0",accent:"#ff5d8f",crown:[100,38,.9],glow:"#ff5d8f"})],["Moorschlange","schatten","K","Schlange","R","3SS","5/4","Giftzahn (jeder Schaden, den sie an einer Kreatur verursacht, zerst\\xF6rt diese).",null,Je("schlange",{body:"#4f8a5a",accent:"#7dffb0"})],["Ewige Nacht","schatten","H","","R","3SS",null,"Alle Kreaturen erhalten -2/-2 bis zum Ende des Zuges.","Der Mond ging auf. Und blieb einfach dort.",vn("wirbel",{glow:"#7dffb0"})],["Umbrax, Drache der Finsternis","schatten","K","Drache","M","4SS","6/5","Fliegt, Giftzahn. Wenn Umbrax ins Spiel kommt, zerst\\xF6re alle anderen Kreaturen mit St\\xE4rke 3 oder weniger.","Wo er landet, beginnt die Nacht.",Je("drache",{body:"#4a2f8a",accent:"#7dffb0",glow:"#9b6bff",crown:[78,26,.8]}),{leg:!0,vm:1.9}],["Rostiges Schwert","","A","Ausr\\xFCstung","C","1",null,"Ausger\\xFCstete Kreatur erh\\xE4lt +1/+0. Ausr\\xFCsten 1.","Gefunden unter Regal 7. Keiner will es zur\\xFCck.",Rr("schwert")],["Heiltrank im Angebot","","A","","C","1",null,"Opfere den Heiltrank im Angebot: Du erh\\xE4ltst 4 Lebenspunkte.","Haltbar bis: gestern.",Rr("trank")],["Leere Laterne","","A","","C","2",null,"Einmal pro Zug: Erhalte eine Essenz einer Farbe deiner Wahl.",null,Rr("laterne",{accent:"#ffe066"})],["Zahnrad-Golem","","AK","Golem","U","4","3/3","","L\\xE4uft mit \\xD6l, Flei\\xDF und einer Prise Magie.",Je("golem",{body:"#9aa6b2",accent:"#7ed6ff"})],["Kristallkugel","","A","","U","3",null,"Sieh dir zu Beginn deines Zuges die oberste Karte deines Stapels an.","Sie zeigt die Zukunft. Meistens nur Common-Karten.",Rr("kugel")],["Kompass der Verirrten","","A","","U","2",null,"Opfere den Kompass: Suche in deinem Stapel nach einer Landkarte und nimm sie auf die Hand.","Die Nadel zeigt immer zum n\\xE4chsten Pack.",Rr("kompass")],["Dicker W\\xE4lzer","","A","","U","3",null,"Einmal pro Zug: Zahle 3 Essenz und ziehe eine Karte.",null,Rr("buch",{accent:"#ffe066"})],["Krone der f\\xFCnf Essenzen","","A","","R","4",null,"Kreaturen, die du kontrollierst, erhalten +1/+1 f\\xFCr jede ihrer Farben.","F\\xFCnf Steine, f\\xFCnf Farben, ein sehr schwerer Hut.",Rr("krone")],["Sanduhr der Ewigkeit","","A","","R","5",null,"Jeder Spieler kann pro Zug nur einen Zauber wirken.",null,Rr("sanduhr",{accent:"#ffe066"})],["Uhrwerk-Drache","","AK","Drache","R","6","4/4","Fliegt. Wenn der Uhrwerk-Drache ins Spiel kommt, erhalten andere Artefakt-Kreaturen +1/+1.","Tick. Tack. Feuer.",Je("drache",{body:"#9aa6b2",accent:"#ffd84a",glow:"#7ed6ff"})],["Schl\\xFCssel zum Hinterzimmer","","A","","M","0",null,"Einmal pro Zug: Erhalte zwei Essenz. Gib sie nur f\\xFCr Artefakte aus.","Was dahinter liegt? Noch mehr Packs.",Rr("schluessel"),{leg:!0,vm:2.5}],["Der Goldene Hammer","","A","Ausr\\xFCstung","M","5",null,"Ausger\\xFCstete Kreatur erh\\xE4lt +4/+4 und Walzend. Ausr\\xFCsten 3.","Wer ihn hebt, darf den Laden schlie\\xDFen.",Rr("hammer"),{leg:!0,vm:1.5}],["Gezeitenhirsch","flut,hain","K","Hirsch","U","2WH","3/4","Wenn der Gezeitenhirsch ins Spiel kommt, ziehe eine Karte.","Er grast am Meeresgrund.",Je("hirsch",{body:"#5aa0b0",accent:"#7ef0ff"})],["Moorpilz-Hexe","hain,schatten","K","Pilz Hexe","U","1HS","3/3","Immer wenn eine andere Kreatur stirbt, erschaffe einen 1/1 Pilz-Spielstein.",null,Je("pilz",{body:"#8a4fd0"})],["Dampfwal","glut,flut","K","Wal","R","2FW","4/4","Fliegt. Immer wenn der Dampfwal angreift, verursacht er 1 Schaden an jedem Gegner.","Halb Wolke, halb Kessel, ganz schlechte Laune.",Je("wal",{body:"#ff8a6a",accent:"#ffffff"})],["Sonnenfeuer-Ph\\xF6nix","glut,licht","K","Ph\\xF6nix","R","2FL","4/3","Fliegt, Eilig.",null,Je("vogel",{body:"#ffb347",accent:"#ff6b4a",fire:[100,40,.8]})],["Zwielichtritter","licht,schatten","K","Ritter","R","1LS","3/3","Lebensbund, Giftzahn.","Halb Morgen, halb Mitternacht, ganz p\\xFCnktlich.",Je("ritter",{body:"#8a6fd0",accent:"#ffd84a"})],["Pakko, Geist des Unge\\xF6ffneten","glut,flut,hain,licht,schatten","K","Geist","M","FWHLS","7/7","Fliegt. Wenn Pakko ins Spiel kommt, \\xF6ffne ein Pack und nimm alle Karten daraus auf die Hand.","Er spukt in jedem Laden, in dem noch ein Pack zu ist.",Je("geist",{body:"#ffffff",accent:"#ff5df0",glow:"#ffe066",crown:[100,20,1]}),{leg:!0,vm:3}],["Glutkrater","glut","L","","C","",null,"Einmal pro Zug: Erhalte eine Glut-Essenz.",null,Xi("glut",{bg:"glut"}),{basic:!0}],["Flutbucht","flut","L","","C","",null,"Einmal pro Zug: Erhalte eine Flut-Essenz.",null,Xi("flut",{bg:"flut"}),{basic:!0}],["Hainlichtung","hain","L","","C","",null,"Einmal pro Zug: Erhalte eine Hain-Essenz.",null,Xi("hain",{bg:"hain"}),{basic:!0}],["Lichtwiese","licht","L","","C","",null,"Einmal pro Zug: Erhalte eine Licht-Essenz.",null,Xi("licht",{bg:"licht"}),{basic:!0}],["Schattenmoor","schatten","L","","C","",null,"Einmal pro Zug: Erhalte eine Schatten-Essenz.",null,Xi("schatten",{bg:"schatten"}),{basic:!0}],["Geysirbucht","glut,flut","L","","U","",null,"Einmal pro Zug: Erhalte eine Glut- oder Flut-Essenz.","Das Wasser kocht hier von selbst. Praktisch f\\xFCr Tee.",Xi("flut")],["Aschewald","glut,hain","L","","U","",null,"Einmal pro Zug: Erhalte eine Glut- oder Hain-Essenz.",null,Xi("hain")],["Leuchtturmklippe","flut,licht","L","","U","",null,"Einmal pro Zug: Erhalte eine Flut- oder Licht-Essenz.",null,Xi("licht")],["Pilzsenke","hain,schatten","L","","U","",null,"Einmal pro Zug: Erhalte eine Hain- oder Schatten-Essenz.","Was hier w\\xE4chst, w\\xE4chst im Dunkeln.",Xi("schatten")],["Sonnenschmiede","licht,glut","L","","U","",null,"Einmal pro Zug: Erhalte eine Licht- oder Glut-Essenz.",null,Xi("glut")],["Turm der tausend Booster","","L","","R","",null,"Einmal pro Zug: Erhalte eine Essenz einer Farbe deiner Wahl.","Er w\\xE4chst jede Nacht um ein Regal.",Xi("turm",{bg:"licht"})],["Verlassener Kartenladen","","L","","R","",null,"Einmal pro Zug: Erhalte eine farblose Essenz. Opfere ihn: Ziehe zwei Karten.","Das Schild h\\xE4ngt noch. Die Packs sind alle offen.",Xi("laden",{bg:"hain"})]],Sn=TE.map((n,e)=>{let[t,i,r,s,o,a,l,c,h,f,u={}]=n,d=i?i.split(","):[];return{id:e,no:e+1,name:t,cols:d,type:r,sub:s,r:o,cost:a,pt:l,text:c,flavor:h,art:f,leg:!!u.leg,basic:!!u.basic,vm:u.vm||1,seed:1e3+e*7919}}),ts={C:[],U:[],R:[],M:[]};for(let n of Sn)ts[n.r].push(n.id);function N1(n){return n.cols.length===1||n.cols.length?P1[n.cols[0]]:5}var Ql=n=>String(n).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");function L1(n,e){let t=n.split(" "),i=[],r="";for(let s of t)(r+" "+s).trim().length>e?(r&&i.push(r),r=s):r=(r+" "+s).trim();return r&&i.push(r),i}var AE={C:"#2b2140",U:"url(#gSv)",R:"url(#gGv)",M:"url(#gMv)",S:"url(#gH1)"};function RE(n){let e=n.cols;if(n.type==="A"||n.type==="AK"||!e.length&&n.type!=="L")return["#c9d3dc","#7d8996"];if(!e.length)return["#d9c29a","#8a6a44"];if(e.length>=3)return["#ffe066","#c98b3a"];if(e.length===2)return[Tr[e[0]].m,Tr[e[1]].m];let t=Tr[e[0]];return n.type==="L"?[fa(t.m,"#d9c29a",.45),fa(t.d,"#6b4a2a",.4)]:[t.m,t.d]}function CE(n,e,t){if(!n)return"";let i=n.match(/\\d+|[FWHLS]/g)||[],r=e,s="";for(let o=i.length-1;o>=0;o--){let a=i[o];if(/\\d/.test(a))s+=\`<circle cx="\${r-7.5}" cy="\${t}" r="7.5" fill="#d8d2c8" stroke="\${fe}" stroke-width="1.8"/><text x="\${r-7.5}" y="\${t+3.8}" font-size="11" font-weight="900" text-anchor="middle" fill="\${fe}">\${a}</text>\`;else{let l=Tr[EE[a]],c=r-7.5;s+=\`<path d="M\${c},\${t-8.5} L\${c+7.4},\${t-4.2} L\${c+7.4},\${t+4.2} L\${c},\${t+8.5} L\${c-7.4},\${t+4.2} L\${c-7.4},\${t-4.2}Z" fill="\${l.m}" stroke="\${fe}" stroke-width="1.8" stroke-linejoin="round"/><path d="M\${c-3},\${t-4} L\${c},\${t-5.6} L\${c+1.5},\${t-3}" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>\`}r-=16}return s}function PE(n,e,t){let r=AE[t];return\`<path d="M\${n-6},\${e-8} l3,-2 l3,2 l3,-2 l3,2 L\${n+6},\${e+8} L\${n-6},\${e+8}Z" fill="\${r}" stroke="\${t==="C"?"#fff":fe}" stroke-width="1.6" stroke-linejoin="round"/><path d="M\${n-3},\${e} L\${n+3},\${e}" stroke="\${t==="C"?"#fff":fe}" stroke-width="1.4"/>\`}function LE(n,e){let t=0;for(let i of n)t+=/[mwMW]/.test(i)?.84:/[A-Z\xC4\xD6\xDC]/.test(i)?.68:/[iljtfr.,:;'!|() ]/.test(i)?.3:.55;return t*e}var I1=(n,e,t)=>LE(n,e)>t?\` textLength="\${t}" lengthAdjust="spacingAndGlyphs"\`:"";function IE(n){let e=wE[n.type];return n.basic&&(e="Standardland"),n.leg&&(e=\`Legend\\xE4re\${n.type==="K"?" Kreatur":n.type==="AK"?" Artefakt-Kreatur":"s Artefakt"}\`),n.sub?\`\${e} \\u2013 \${n.sub}\`:e}function kE(n,e=!1){let[t,i]=RE(n),r=e?"S":n.r,s=R1[r],o='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350" width="250" height="350" font-family="Trebuchet MS, Verdana, sans-serif">';o+=\`<defs><linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="\${t}"/><stop offset="1" stop-color="\${i}"/></linearGradient>\`,o+='<linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5d8f"/><stop offset=".25" stop-color="#ffb347"/><stop offset=".5" stop-color="#ffe066"/><stop offset=".75" stop-color="#7ed6c0"/><stop offset="1" stop-color="#9b6bff"/></linearGradient>',o+=E1(),o+='<clipPath id="cardclip"><rect x="12" y="12" width="226" height="326" rx="8"/></clipPath></defs>',o+=w1(r,n.seed);let a="#fff7e6",l="rgba(255,250,240,.86)",c=e?"rgba(255,253,246,.84)":fa("#fffdf6",t,.08),h=(y,S,P,A,L,O)=>{let V=\`<rect x="\${y}" y="\${S}" width="\${P}" height="\${A}" rx="\${L}" fill="\${O}" stroke="\${fe}" stroke-width="2"/>\`;return s&&(V+=\`<rect x="\${y+2.2}" y="\${S+2.2}" width="\${P-4.4}" height="\${A-4.4}" rx="\${L-2}" fill="none" stroke="\${s}" stroke-width="1.6"/>\`),V};e?(o+=\`<g clip-path="url(#cardclip)"><svg x="12" y="12" width="226" height="326" viewBox="25 0 150 213.6" preserveAspectRatio="xMidYMid slice">\${Sp(n,!0)}</svg></g>\`,o+=\`<rect x="12" y="12" width="226" height="326" rx="8" fill="none" stroke="\${fe}" stroke-width="2"/>\`):(o+='<rect x="12" y="12" width="226" height="326" rx="8" fill="url(#fr)"/>',o+='<path d="M12,60 Q125,40 238,70 L238,12 L12,12Z" fill="#fff" opacity=".12"/>',o+=\`<rect x="12" y="12" width="226" height="326" rx="8" fill="none" stroke="\${fe}" stroke-width="2"/>\`,o+=\`<rect x="21" y="48" width="208" height="148" fill="#fff"/><svg x="21" y="48" width="208" height="148" viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice">\${Sp(n)}</svg>\`,o+=A1(r,21,48,208,148));let u=218-(n.cost?(n.cost.match(/\\d+|[FWHLS]/g)||[]).length*16:0)-18,d=n.name.length*7.6;o+=h(16,16,218,28,9,e?l:a),o+=\`<text x="25" y="35" font-size="14" font-weight="800" fill="\${fe}"\${d>u?\` textLength="\${u}" lengthAdjust="spacingAndGlyphs"\`:""}>\${Ql(n.name)}</text>\`,o+=CE(n.cost,228,30);let g=IE(n),x=g.length*6.1;o+=h(16,200,218,24,8,e?l:a),o+=\`<text x="25" y="216.5" font-size="11.5" font-weight="700" fill="\${fe}"\${x>180?' textLength="180" lengthAdjust="spacingAndGlyphs"':""}>\${Ql(g)}</text>\`,o+=PE(219,212,r),o+=\`<rect x="20" y="228" width="210" height="92" rx="6" fill="\${c}" stroke="\${fe}" stroke-width="2"/>\`,r!=="C"&&(o+=\`<rect x="23" y="231" width="204" height="86" rx="4" fill="none" stroke="\${s}" stroke-width=".9" opacity=".75"/>\`);let p=n.text?L1(n.text,34):[],m=n.flavor?L1(n.flavor,39):[],v=244,_=6,M=m.length&&p.length+m.length<=_,T=p.length+(M?m.length:0);T<=3&&(v=262-T*6.5);for(let y of p.slice(0,_))o+=\`<text x="28" y="\${v}" font-size="11" fill="\${fe}"\${I1(y,11,196)}>\${Ql(y)}</text>\`,v+=13;if(M){p.length&&(o+=\`<line x1="40" y1="\${v-6}" x2="210" y2="\${v-6}" stroke="\${fe}" stroke-width="1" opacity=".35"/>\`,v+=3);for(let y of m)o+=\`<text x="28" y="\${v}" font-size="10" font-style="italic" fill="\${fe}" opacity=".8"\${I1(y,10,196)}>\${Ql(y)}</text>\`,v+=12}n.pt&&(o+=h(180,308,54,26,9,e?"rgba(255,247,230,.95)":a),o+=\`<text x="207" y="326.5" font-size="15" font-weight="900" text-anchor="middle" fill="\${fe}">\${Ql(n.pt)}</text>\`);let w=String(n.no).padStart(3,"0");return o+=\`<text x="31" y="333" font-size="7.5" font-weight="700" fill="#fff" opacity=".9">\${w} \\xB7 \${SE.code}</text>\`,o+=T1(r),o+=C1(r,n.pt?121:125),o+="</svg>",o}function DE(){let n='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350" width="250" height="350">';return n+='<defs><radialGradient id="bk" cx="50%" cy="50%" r="65%"><stop offset="0" stop-color="#7a5cff"/><stop offset="1" stop-color="#2b2140"/></radialGradient></defs>',n+=\`<rect width="250" height="350" rx="16" fill="\${fe}"/><rect x="9" y="9" width="232" height="332" rx="11" fill="url(#bk)"/>\`,n+='<rect x="20" y="20" width="210" height="310" rx="8" fill="none" stroke="#ffe066" stroke-width="3" stroke-dasharray="8 6"/>',["#ff6b4a","#47a8ff","#4fcf6a","#ffd84a","#9b6bff"].forEach((t,i)=>{let r=i/5*Math.PI*2-Math.PI/2,s=125+Math.cos(r)*52,o=175+Math.sin(r)*52;n+=\`<path d="M\${s},\${o-14} L\${s+12},\${o-7} L\${s+12},\${o+7} L\${s},\${o+14} L\${s-12},\${o+7} L\${s-12},\${o-7}Z" fill="\${t}" stroke="\${fe}" stroke-width="2.5"/>\`}),n+=\`<circle cx="125" cy="175" r="30" fill="#ffe066" stroke="\${fe}" stroke-width="3"/>\`,n+=\`<text x="125" y="170" font-family="Trebuchet MS, sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="\${fe}">TCG</text><text x="125" y="186" font-family="Trebuchet MS, sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="\${fe}">MADNESS</text>\`,n+="</svg>",n}var k1=new Map,U1=n=>\`data:image/svg+xml;charset=utf-8,\${encodeURIComponent(n)}\`;function Vf(n,e=!1){let t=\`\${n}\${e?"s":""}\`,i=k1.get(t);return i||(i=U1(kE(Sn[n],e)),k1.set(t,i)),i}var D1=null;function Wf(){return D1||(D1=U1(DE()))}var Tp=n=>n.r==="S"?\`s\${n.id}\`:String(n.id),wp=n=>Tp(n)+(n.foil&&n.r!=="S"?"f":"");function Xf(n){let e=n[0]==="s",t=n.endsWith("f"),i=parseInt(n.slice(e?1:0),10);return{id:i,r:e?"S":Sn[i].r,foil:t,slot:e?\`s\${i}\`:String(i)}}var F1={C:.002,U:.005,R:.01,M:.03,S:.02};function qf(n){return(!n.inv||typeof n.inv!="object")&&(n.inv={}),(!n.binder||typeof n.binder!="object")&&(n.binder={}),n.keepNew===void 0&&(n.keepNew=!0),n}function Zf(n){let e=0;for(let[t,i]of Object.entries(n.binder||{})){let r=t[0]==="s"?"S":Sn[+t]&&Sn[+t].r;r&&(e+=F1[r]*(i.foil?2:1))}return 1+e}var Kf=(n,e)=>F1[n]*(e&&n!=="S"?2:1);function Ap(n,e){for(let t of e){let i=wp(t),r=n.inv[i]||(n.inv[i]={n:0,v:0});r.n++,r.v+=t.v,n.pocket.n++,n.pocket.v+=t.v}}function As(n,e){let t=Xf(e),i=n.binder[t.slot];return!i||t.foil&&!i.foil}function Rp(n){return Object.entries(n.inv).filter(([,e])=>e.n>0).map(([e,t])=>({key:e,...Xf(e),n:t.n,v:t.v,price:t.v/t.n})).sort((e,t)=>t.price-e.price||e.id-t.id)}function O1(n){let e=0,t=0;for(let i of Object.values(n.inv))e+=i.n,t+=i.v;return{n:Math.max(0,n.pocket.n-e),v:Math.max(0,n.pocket.v-t)}}function B1(n,e){let t=n.inv[e];if(!t||t.n<=0||!As(n,e))return!1;let i=Xf(e),r=t.v/t.n;t.n--,t.v-=r,t.n<=0&&delete n.inv[e],n.pocket.n=Math.max(0,n.pocket.n-1),n.pocket.v=Math.max(0,n.pocket.v-r);let s=n.binder[i.slot];if(s){let o=n.inv[i.slot]||(n.inv[i.slot]={n:0,v:0});o.n++,o.v+=s.v,n.pocket.n++,n.pocket.v+=s.v}return n.binder[i.slot]={foil:i.foil,v:r,t:Date.now()},!0}function z1(n){if(!n.keepNew)return[];let e=[],t=new Set,i=Object.keys(n.inv).filter(r=>n.inv[r].n>0).sort((r,s)=>(s.endsWith("f")?1:0)-(r.endsWith("f")?1:0));for(let r of i){if(!As(n,r))continue;let s=Xf(r);t.has(s.slot)||(t.add(s.slot),e.push(r))}return e}function Rs(n){let e=z1(n),t=0,i=0;for(let r of e){let s=n.inv[r];t++,i+=s.v/s.n}return{n:Math.max(0,n.pocket.n-t),v:Math.max(0,n.pocket.v-i),held:e.length}}function Cp(n){let e=z1(n),t={},i=0,r=0;for(let o of e){let a=n.inv[o],l=a.v/a.n;t[o]={n:1,v:l},i++,r+=l}let s={n:Math.max(0,n.pocket.n-i),v:Math.max(0,n.pocket.v-r)};return n.inv=t,n.pocket={n:i,v:r},s}function H1(n,e){let t=[],i=[];for(let r of e){let s=wp(r);As(n,s)&&!(n.inv[s]&&n.inv[s].n)&&!i.some(o=>wp(o)===s)?i.push(r):t.push(r)}return i.length&&Ap(n,i),t.diverted=i,t}var jl="packrush-demo-v1",Jl="tcgm-floor:",rn=[{name:"Erdgeschoss",short:"EG",packs:5e5,cols:10,doubles:12,value:1,booster:"Draft-Booster \\u201EErwachen\\u201C",wall:"#9cc7d9"},{name:"1. Stock",short:"1. OG",packs:5e6,cols:12,doubles:15,value:4,booster:"Set-Booster",wall:"#b9d9a8"},{name:"2. Stock",short:"2. OG",packs:5e7,cols:13,doubles:18,value:15,booster:"Collector-Booster",wall:"#e3c2e8"},{name:"3. Stock",short:"3. OG",packs:5e8,cols:14,doubles:21,value:60,booster:"Vintage-Booster",wall:"#f0d39a"},{name:"Dachboden",short:"Dach",packs:5e9,cols:15,doubles:24,value:250,booster:"verstaubte Erstauflagen",wall:"#c9b8a6"}],ns=rn.length-1,Yf=.98,ec=n=>2*rn[n].cols*(1+2*rn[n].doubles);function ua(n,e){let t=ec(n),i=Math.floor(rn[n].packs/t);return i+(e<rn[n].packs-i*t?1:0)}var da=n=>Array.from({length:ec(n)},(e,t)=>ua(n,t));function NE(){try{if(typeof We<"u"&&We.name&&We.name.startsWith(Jl))return JSON.parse(We.name.slice(Jl.length)).floor|0}catch{}try{let n=mt.getItem(jl);if(n)return JSON.parse(n).floor|0}catch{}return 0}var ct=Math.max(0,Math.min(ns,NE())),tc=rn[ct];function G1(){try{if(We.name&&We.name.startsWith(Jl)){let n=JSON.parse(We.name.slice(Jl.length));return We.name="",n}}catch{We.name=""}return null}function $1(n){try{We.name=Jl+n}catch{}Et.reload()}var Pp=n=>n===0?"Erdgeschoss":rn[n].name;var Qf=tc.cols,kp=tc.doubles,Lp=4.45+(Qf-1)*2.65+1.7,Ue={minX:-Lp,maxX:Lp,minZ:-50-(kp-12)*4.28,maxZ:30,h:5},UE=Lp-30,nc=n=>n+Math.sign(n)*UE;var Ip=[];for(let n=0;n<Qf;n++)Ip.push(-4.45-(Qf-1-n)*2.65);var X1=4.28,q1=Ue.minZ+4.6,Dp=(()=>{let n=[{z:Ue.minZ+.38,faces:[0],name:"A"}];for(let e=0;e<kp;e++){let t=q1+e*X1;n.push({z:t,faces:[Math.PI,0],name:String.fromCharCode(66+e)})}return n})(),Jf=(()=>{let n=[],e=[...Ip,...Ip.map(t=>-t).reverse()];for(let t of Dp){let i=t.faces.length===1?[[t.z,0]]:[[t.z-.32,Math.PI],[t.z+.32,0]];for(let[r,s]of i)for(let o of e)n.push([o,r,s])}return n})(),Z1=4.45+(Qf-1)*2.65/2,Np=q1+(kp-1)*X1+1.9,hr={x:0,z:Ue.minZ+.05,w:2.75},sn={x:0,z:Ue.maxZ-2.75,ry:Math.PI,r:2.6},V1={x:0,z:Ue.maxZ-6.4},FE=[1.15,1.5,1.85,-1.15,-1.5,-1.85],K1=FE.map(n=>{let e=t=>{let i=Math.sin(n)*t,r=Math.cos(n)*t,s=Math.cos(sn.ry),o=Math.sin(sn.ry);return{x:sn.x+i*s+r*o,z:sn.z-i*o+r*s}};return{a:n,at:e(sn.r+.95),hatch:e(sn.r+.02)}}),Cs={x:-11,z:Ue.maxZ-.02},Ps={x:-5.6,z:26.2,ry:.5},ic={x:0,z:18},rc={x:-22,z:27.3},Y1=n=>n<0?"boxesL":"boxesR",Cr={counter:{x:11,z:28.6},showcase:{x:-14,z:29.2},boxes:[[-28.9,28.9,0,.7,.5,.55,"ERWACHEN"],[-28.85,28.9,.5,.6,.45,.5,""],[-28.1,29.2,0,.6,.5,.5,"ERWACHEN"],[29,28.8,0,.7,.55,.6,"ERWACHEN"],[29,28.8,.55,.6,.4,.5,""],[28.2,29.2,0,.55,.45,.5,"SCHATTENREICH"]].map(n=>[nc(n[0]),...n.slice(1)]),plants:[[nc(-29.4),18,1.1],[nc(29.4),14,1],[-2.4,Ue.minZ+.5,.9],[2.4,Ue.minZ+.5,.9],[-19.5,29.4,1],[19.5,29.4,1]]},ci={table:{name:"\\xD6ffnungstisch",short:"Tisch",w:2.5,d:1.1,seats:[[-.8,-.95],[0,-.95],[.8,-.95],[-1.7,-.2],[1.7,-.2]],robotDrop:[-1.75,.85],pickup:[1,1],outs:[{at:[.75,1.45],edge:[.75,.45],y:.9}],ins:[{at:[-.75,1.45],edge:[-.75,.45],y:.95,packs:!0}]},collector:{name:"Sammelstation",short:"Sammel",w:2.2,d:1.6,seats:[],robotDrop:[-.6,1.3],outs:[{at:[-2.05,0],edge:[-1.1,0],y:.75},{at:[2.05,0],edge:[1.1,0],y:.75},{at:[.6,1.75],edge:[.6,.8],y:.75}],ins:[]},grading:{name:"Grading-Station",short:"Grading",w:2,d:1.1,seats:[[-.5,-.95],[.5,-.95],[-1.5,-.2],[-1.5,.75]],pickup:[1,1],outs:[{at:[.65,1.45],edge:[.65,.45],y:.88}],ins:[{at:[-.55,1.45],edge:[-.55,.45],y:.88},{at:[1.95,-.1],edge:[.95,-.1],y:.88}]}},Up=[],Q1={collector:[{x:-12,z:5.5,rot:0},{x:12,z:5.5,rot:0},{x:-18,z:5.5,rot:0}],table:[{x:-12,z:10,rot:0},{x:-12,z:15,rot:0},{x:-6,z:10,rot:0}],grading:[{x:6,z:16,rot:0},{x:10,z:12,rot:0},{x:6,z:10,rot:0}]};function sc(n,e,t){let i=n.rot*Math.PI/2,r=Math.cos(i),s=Math.sin(i);return{x:n.x+e*r+t*s,z:n.z-e*s+t*r}}function Ls(n,e=0){let t=ci[n.type],i=n.rot%2===1,r=(i?t.d:t.w)/2+e,s=(i?t.w:t.d)/2+e;return{minX:n.x-r,maxX:n.x+r,minZ:n.z-s,maxZ:n.z+s}}function W1(n,e){return n.minX<e.maxX&&n.maxX>e.minX&&n.minZ<e.maxZ&&n.maxZ>e.minZ}function cr(n,e,t,i){return{minX:n-t,maxX:n+t,minZ:e-i,maxZ:e+i}}var OE=[cr(hr.x,hr.z+1.5,2.2,1.6),cr(sn.x,(sn.z+V1.z)/2,sn.r+1.2,(V1.z-sn.z)/-2+sn.r+.5),cr(Cs.x,Cs.z-1.5,1.6,1.6),cr(ic.x,ic.z,1.2,1.2),cr(rc.x,rc.z-.8,2.2,1.8),{...cr(Ps.x,Ps.z,1.3,1.3),id:"terminal"},{...cr(Cr.counter.x,Cr.counter.z,1.7,.6),id:"counter"},{...cr(Cr.showcase.x,Cr.showcase.z,1.3,.5),id:"showcase"},{...cr(nc(-28.6),29,1,1),id:"boxesL"},{...cr(nc(28.6),29,1,1),id:"boxesR"},...Cr.plants.map(([n,e],t)=>({...cr(n,e,.4,.4),id:\`plant\${t}\`}))];function jf(n,e,t,i=[]){let r=Ls(n,1);if(r.minX<Ue.minX||r.maxX>Ue.maxX||r.minZ<Ue.minZ||r.maxZ>Ue.maxZ)return"zu nah an der Wand";if(r.minZ<Np)return"Regalg\\xE4nge m\\xFCssen frei bleiben";for(let s of OE)if((!s.id||!i.includes(s.id))&&W1(r,s))return"Platz ist reserviert";for(let s of e)if(s.id!==t&&W1(r,Ls(s,.6)))return"zu nah an einer anderen Station";return null}var Bp=[{id:"regal",name:"Einsammeln",icon:"\\u{1F4E6}"},{id:"haende",name:"H\\xE4nde",icon:"\\u270B"},{id:"oeffnen",name:"\\xD6ffnen",icon:"\\u2702\\uFE0F"},{id:"graden",name:"Graden",icon:"\\u{1F50D}"},{id:"schacht",name:"Schacht",icon:"\\u{1F4B0}"},{id:"glueck",name:"Gl\\xFCck",icon:"\\u{1F340}"},{id:"auto",name:"Helfer",icon:"\\u{1F916}"}],hi=(n,e=1)=>\`\${(n*100).toFixed(e)} %\`,Rt=(n,e=2)=>\`\\xD7\${n.toFixed(e)}\`,jt=n=>new Intl.NumberFormat("de-DE").format(Math.round(n)),pa=[{name:"Gummiband",frame:5989490,edge:"#f2c230"},{name:"Rollenband",frame:4026291,edge:"#9fd3ff"},{name:"Express-Band",frame:3119706,edge:"#7dffb0"},{name:"Turbo-Band",frame:13207071,edge:"#ffe066"},{name:"Hyper-Band",frame:9059025,edge:"#ff7df0"}],is=[{id:"arme",cat:"regal",name:"Lange Arme",base:5,factor:1.38,max:50,every:25,desc:n=>\`\${jt(n.grab)} Packs pro Griff\`,next:(n,e)=>\`\\u2192 \${jt(e.grab)}\`},{id:"sauger",cat:"regal",key:!0,name:"Booster-Staubsauger",base:2500,req:{opened:1500},desc:()=>"Neues Werkzeug (Mausrad oder Taste 2): Maustaste am Regal gedr\\xFCckt halten saugt Packs am laufenden Band ein, auch aus 6 m Entfernung.",next:()=>""},{id:"saugkraft",cat:"regal",name:"Saugkraft",base:2e3,factor:1.45,max:40,every:20,req:{up:["sauger",1]},desc:n=>\`\${jt(n.vacuumRate)} Packs pro Sekunde\`,next:(n,e)=>\`\\u2192 \${jt(e.vacuumRate)}\`},{id:"saugbeutel",cat:"regal",name:"XXL-Saugbeutel",base:15e3,factor:3.2,max:10,req:{up:["sauger",1]},desc:n=>\`Sauger fasst \${Rt(n.bagMult,0)} (\${jt(n.vacuumCap)} Packs)\`,next:(n,e)=>\`\\u2192 \${Rt(e.bagMult,0)}\`},{id:"laufschuhe",cat:"regal",name:"Laufschuhe",base:1e5,factor:1.8,max:10,req:{floor:1},desc:n=>\`Lauftempo \${Rt(n.walkMult,1)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.walkMult,1)}\`},{id:"saugrohr",cat:"regal",name:"Verl\\xE4ngertes Saugrohr",base:6e3,factor:1.9,max:8,req:{up:["sauger",1]},desc:n=>\`Saugt aus \${n.vacuumReach.toFixed(1).replace(".",",")} m Entfernung\`,next:(n,e)=>\`\\u2192 \${e.vacuumReach.toFixed(1).replace(".",",")} m\`},{id:"industriesauger",cat:"regal",name:"Industriesauger",base:4e5,factor:2.6,max:10,req:{up:["sauger",1],floor:1},desc:n=>\`Saugkraft \\xD7\${jt(n.vacuumBoost)} (Etage 1. Stock)\`,next:(n,e)=>\`\\u2192 \\xD7\${jt(e.vacuumBoost)}\`},{id:"reihenduese",cat:"regal",key:!0,name:"Reihen-D\\xFCse",base:2e7,req:{up:["saugkraft",20],floor:2},desc:()=>"Der Sauger zieht ganze Booster-Reihen auf einmal: Saugkraft und Griff \\xD75.",next:()=>""},{id:"turbine",cat:"regal",name:"Turbinen-Sauger",base:5e9,factor:3,max:10,req:{up:["sauger",1],floor:3},desc:n=>\`Saugkraft \\xD7\${jt(n.turbine)}, Tragen \\xD7\${jt(n.turbine)}\`,next:(n,e)=>\`\\u2192 \\xD7\${jt(e.turbine)}\`},{id:"schwarzesloch",cat:"regal",name:"Schwarzes-Loch-Sauger",base:2e12,factor:3.5,max:10,req:{up:["turbine",5],floor:4},desc:n=>\`Saugkraft \\xD7\${jt(n.blackHole)}, Tragen \\xD7\${jt(n.blackHole)}\`,next:(n,e)=>\`\\u2192 \\xD7\${jt(e.blackHole)}\`},{id:"korb",cat:"haende",name:"Handgr\\xF6\\xDFe",base:30,factor:1.8,max:30,every:10,desc:n=>\`Bis zu \${jt(n.handCap)} Packs in der Hand\`,next:(n,e)=>\`\\u2192 \${jt(e.handCap)}\`},{id:"beidhaendig",cat:"haende",key:!0,name:"Beidh\\xE4ndig",base:150,req:{opened:100},desc:()=>"Zwei H\\xE4nde: doppelt so viele Packs pro Griff, doppelt so viele Packs gleichzeitig \\xF6ffnen, doppelt so viel graden.",next:()=>""},{id:"extrahand",cat:"haende",name:"Noch eine Hand",base:6e4,factor:5,max:6,req:{up:["beidhaendig",1]},desc:n=>\`\${n.hands} H\\xE4nde (alles in der Hand \${Rt(n.hands,0)})\`,next:(n,e)=>\`\\u2192 \${e.hands}\`},{id:"ausdauer",cat:"haende",name:"Klick-Ausdauer",base:20,factor:1.55,max:20,desc:n=>\`Gedr\\xFCckt halten wiederholt alle \${n.holdInterval.toFixed(3)} s\`,next:(n,e)=>\`\\u2192 \${e.holdInterval.toFixed(3)} s\`},{id:"schnellgriff",cat:"haende",name:"Schnellgriff",base:5e6,factor:2,max:10,req:{up:["beidhaendig",1],floor:2},desc:n=>\`Greifen und Tragen \${Rt(n.quickGrab,0)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.quickGrab,0)}\`},{id:"meisterhaende",cat:"haende",name:"Meisterh\\xE4nde",base:2e8,factor:2.2,max:10,req:{up:["schnellgriff",3],floor:3},desc:n=>\`Alles von Hand \${Rt(n.master,0)}: Greifen, Saugen, \\xD6ffnen, Graden\`,next:(n,e)=>\`\\u2192 \${Rt(e.master,0)}\`},{id:"goetterhaende",cat:"haende",name:"G\\xF6tterh\\xE4nde",base:1e10,factor:2.4,max:10,req:{up:["meisterhaende",3],floor:4},desc:n=>\`Alles von Hand noch einmal \${Rt(n.divine,0)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.divine,0)}\`},{id:"handschuh",cat:"haende",key:!0,name:"Autoklick-Handschuh",base:4e4,req:{up:["ausdauer",5],floor:1},desc:()=>"Du musst nicht mehr klicken: Wo du hinschaust, wird automatisch gegriffen, ge\\xF6ffnet und gegradet.",next:()=>""},{id:"finger",cat:"oeffnen",name:"Flinke Finger",base:8,factor:1.38,max:40,every:20,desc:n=>\`Aufrei\\xDFen dauert \${n.openTime.toFixed(2)} s\`,next:(n,e)=>\`\\u2192 \${e.openTime.toFixed(2)} s\`},{id:"messer",cat:"oeffnen",name:"Teppichmesser",base:80,factor:1.95,max:10,desc:n=>\`\${jt(n.parallel)} Pack(s) gleichzeitig in der Hand\`,next:(n,e)=>\`\\u2192 \${jt(e.parallel)}\`},{id:"arm",cat:"oeffnen",key:!0,name:"Mechanische Hand",base:8e3,req:{opened:4e3},desc:()=>"Neues Werkzeug (Mausrad oder Taste 3): Mit der mechanischen Hand rei\\xDFt R oder Rechtsklick alle Packs auf einmal auf, die du gerade h\\xE4ltst.",next:()=>""},{id:"greifarme",cat:"oeffnen",name:"Greifkraft",base:15e3,factor:2.2,max:15,req:{up:["arm",1]},desc:n=>\`Mechanische Hand fasst \${jt(n.mechCap)} Packs pro Zug\`,next:(n,e)=>\`\\u2192 \${jt(e.mechCap)}\`},{id:"hydraulik",cat:"oeffnen",name:"Hydraulik",base:12e3,factor:1.8,max:20,every:10,req:{up:["arm",1]},desc:n=>\`Ein Zug dauert \${n.mechTime.toFixed(2).replace(".",",")} s\`,next:(n,e)=>\`\\u2192 \${e.mechTime.toFixed(2).replace(".",",")} s\`},{id:"automatik",cat:"oeffnen",key:!0,name:"Automatik-Hand",base:15e5,req:{up:["arm",1],floor:1},desc:()=>"Die mechanische Hand arbeitet von selbst: Solange du sie ausgew\\xE4hlt hast und Packs h\\xE4ltst, rei\\xDFt sie sie auf.",next:()=>""},{id:"presse",cat:"oeffnen",name:"Hydraulikpresse",base:2e8,factor:3,max:10,req:{up:["arm",1],floor:2},desc:n=>\`Mechanische Hand fasst \\xD7\${jt(n.press)}\`,next:(n,e)=>\`\\u2192 \\xD7\${jt(e.press)}\`},{id:"titanhand",cat:"oeffnen",name:"Titan-Hand",base:1e10,factor:3.2,max:10,req:{up:["presse",3],floor:3},desc:n=>\`Mechanische Hand fasst \\xD7\${jt(n.titan)} und ist doppelt so schnell je Stufe ab 5\`,next:(n,e)=>\`\\u2192 \\xD7\${jt(e.titan)}\`},{id:"stapel",cat:"oeffnen",name:"Stapelriss",base:8e4,factor:2.8,max:10,req:{up:["messer",4],floor:1},desc:n=>\`\${n.packsPerRip} Packs pro Riss\`,next:(n,e)=>\`\\u2192 \${e.packsPerRip}\`},{id:"fingerspitzen",cat:"oeffnen",name:"Fingerspitzengef\\xFChl",base:5e6,factor:2,max:10,req:{up:["arm",1],floor:2},desc:n=>\`Packs gleichzeitig \${Rt(n.fingertip,0)}, mechanische Hand \${Rt(n.fingertipMech,1)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.fingertip,0)} / \${Rt(e.fingertipMech,1)}\`},{id:"doppelboden",cat:"oeffnen",name:"Doppelboden",base:2e4,factor:2.1,max:10,req:{opened:8e3},desc:n=>\`\${hi(n.bonusPack,0)} Chance auf ein Bonus-Pack im Pack\`,next:(n,e)=>\`\\u2192 \${hi(e.bonusPack,0)}\`},{id:"gradingtisch",cat:"graden",key:!0,name:"Grading-Tisch",base:300,req:{opened:300},desc:()=>"Schaltet die Grading-Station frei. Karten bekommen eine Note von 1 bis 10 und damit einen kleinen Wert-Multiplikator.",next:()=>""},{id:"lupe",cat:"graden",name:"Lupe",base:10,factor:1.35,max:50,every:25,req:{up:["gradingtisch",1]},desc:n=>\`\${jt(n.gradePerClick)} Karten pro Klick\`,next:(n,e)=>\`\\u2192 \${jt(e.gradePerClick)}\`},{id:"lichtbox",cat:"graden",name:"Lichtbox",base:80,factor:1.6,max:15,req:{up:["gradingtisch",1]},desc:n=>\`Notenbonus +\${n.gradeBonus.toFixed(1)}\`,next:(n,e)=>\`\\u2192 +\${e.gradeBonus.toFixed(1)}\`},{id:"kalibrierung",cat:"graden",name:"Kalibrierte Waage",base:4e4,factor:3,max:5,req:{up:["lichtbox",5]},desc:n=>\`Mindestnote \${n.minGrade}\`,next:(n,e)=>\`\\u2192 \${e.minGrade}\`},{id:"kartenfaecher",cat:"graden",name:"Kartenf\\xE4cher",base:2e5,factor:1.9,max:10,req:{up:["gradingtisch",1],floor:1},desc:n=>\`Graden pro Klick \${Rt(n.fan,0)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.fan,0)}\`},{id:"gemmint",cat:"graden",name:"Gem-Mint-J\\xE4ger",base:1e4,factor:2.1,max:10,req:{up:["gradingtisch",1],opened:5e3},desc:n=>\`Note 10 \${Rt(n.tenMult,2)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.tenMult,2)}\`},{id:"notenskala",cat:"graden",name:"Strenge Skala",base:2e4,factor:2.2,max:10,req:{up:["gradingtisch",1],opened:1e4},desc:n=>\`Jede Note \\xFCber 5 z\\xE4hlt +\${hi(n.gradeStep,0)}\`,next:(n,e)=>\`\\u2192 +\${hi(e.gradeStep,0)}\`},{id:"schacht",cat:"schacht",name:"Breiterer Schacht",base:20,factor:1.17,max:60,every:10,desc:n=>\`Wert \${Rt(n.valueMult)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.valueMult)}\`},{id:"grosseinwurf",cat:"schacht",name:"Gro\\xDFeinwurf",base:2e3,factor:2,max:10,desc:n=>\`Bonus f\\xFCr viele Karten auf einmal: bis +\${hi(n.bulk*Math.log2(1+1e3/15),0)} bei 1.000 Karten\`,next:(n,e)=>\`\\u2192 +\${hi(e.bulk*Math.log2(1+1e3/15),0)}\`},{id:"sammler",cat:"schacht",name:"Sammlerb\\xF6rse",base:5e3,factor:1.95,max:15,req:{opened:3e3},desc:n=>\`Rares, Mythics und Special Arts \${Rt(n.rareMult)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.rareMult)}\`},{id:"auktion",cat:"schacht",key:!0,name:"Auktionshaus",base:2e6,req:{up:["sammler",8],floor:1},desc:()=>"Mythics und Special Arts werden versteigert statt verramscht: Wert \\xD72.",next:()=>""},{id:"saugroboter",cat:"schacht",key:!0,name:"Saugroboter",base:5e6,req:{floor:1},desc:()=>"Ein Saugroboter r\\xE4umt die Reste der unteren Etagen leer, w\\xE4hrend du oben weitermachst. Ihre Karten gehen direkt in den Schacht.",next:()=>""},{id:"saugflotte",cat:"schacht",name:"Saugroboter-Flotte",base:2e7,factor:2.4,max:30,every:10,req:{up:["saugroboter",1]},desc:n=>\`\${jt(n.cleanRate)} Packs/s auf unteren Etagen\`,next:(n,e)=>\`\\u2192 \${jt(e.cleanRate)}/s\`},{id:"boerse",cat:"schacht",name:"Online-B\\xF6rse",base:5e8,factor:2.5,max:20,req:{floor:2},desc:n=>\`Alle Karten \${Rt(n.exchange)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.exchange)}\`},{id:"socken",cat:"glueck",name:"Gl\\xFCckssocken",base:60,factor:1.45,max:25,desc:n=>\`Mythic \${hi(n.mythic)}, Foil \${hi(n.foil)}\`,next:(n,e)=>\`\\u2192 \${hi(e.mythic)}, \${hi(e.foil)}\`},{id:"sinn",cat:"glueck",name:"Sechster Sinn",base:1500,factor:1.75,max:15,desc:n=>\`Special Art 1 zu \${jt(1/n.special)}\`,next:(n,e)=>\`\\u2192 1 zu \${jt(1/e.special)}\`},{id:"kleeblatt",cat:"glueck",name:"Vierbl\\xE4ttriges Kleeblatt",base:8e3,factor:2,max:10,req:{opened:2e3},desc:n=>\`\${hi(n.extraRare,0)} Chance auf eine zweite Rare, Bonus-Treffer \${hi(n.bonusHit,1)} je Uncommon\`,next:(n,e)=>\`\\u2192 \${hi(e.extraRare,0)}, \${hi(e.bonusHit,1)}\`},{id:"goetterpack",cat:"glueck",name:"G\\xF6tterpack",base:3e5,factor:3,max:5,req:{opened:3e4,floor:1},desc:n=>\`\${hi(n.godPack,2)} Chance: alle Karten Rare oder besser\`,next:(n,e)=>\`\\u2192 \${hi(e.godPack,2)}\`},{id:"straehne",cat:"glueck",key:!0,name:"Gl\\xFCcksstr\\xE4hne",base:8e5,req:{up:["socken",15],floor:1},desc:()=>"Nach jedem Mythic oder Special Art haben die n\\xE4chsten 10 Packs doppeltes Gl\\xFCck.",next:()=>""},{id:"roboter",cat:"auto",name:"Regal-Roboter",base:100,factor:2.4,max:10,caps:[2,4,6,8,10],req:{opened:2e3},desc:n=>\`\${n.robots} Roboter bringen Packs zur Sammelstation\`,next:(n,e)=>\`\\u2192 \${e.robots}\`},{id:"oeffner",cat:"auto",name:"NPC-\\xD6ffner",base:150,factor:2.4,max:10,caps:[2,4,6,8,10],req:{opened:2e3},desc:n=>\`\${n.openers} Helfer \\xF6ffnen am Tisch\`,next:(n,e)=>\`\\u2192 \${e.openers}\`},{id:"grader",cat:"auto",name:"NPC-Graderin",base:250,factor:2.4,max:8,caps:[1,3,5,6,8],req:{up:["gradingtisch",1],opened:2e3},desc:n=>\`\${n.graders} Graderinnen bewerten die Karten ihrer Station\`,next:(n,e)=>\`\\u2192 \${e.graders}\`},{id:"bandmotor",cat:"auto",name:"F\\xF6rderband-Motor",base:400,factor:2.2,max:15,caps:[3,6,9,12,15],req:{opened:2e3},desc:n=>\`F\\xF6rderb\\xE4nder laufen \${n.beltSpeed.toFixed(1).replace(".",",")} m/s\`,next:(n,e)=>\`\\u2192 \${e.beltSpeed.toFixed(1).replace(".",",")} m/s\`},{id:"bandstufe",cat:"auto",name:"F\\xF6rderband-Ausbau",base:5e3,factor:12,max:4,caps:[0,1,2,3,4],req:{up:["oeffner",1],floor:1},desc:n=>\`\${pa[n.beltTier].name}: \${Rt(n.beltTierMult,1)} Tempo\`,next:(n,e)=>\`\\u2192 \${pa[e.beltTier].name} (\${Rt(e.beltTierMult,1)})\`},{id:"robotempo",cat:"auto",name:"Roboter-Turbo",base:300,factor:1.7,max:25,every:10,caps:[5,10,15,20,25],req:{up:["roboter",1]},desc:n=>\`Roboter fahren \${Rt(n.robotSpeed)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.robotSpeed)}\`},{id:"oeffnertempo",cat:"auto",name:"\\xD6ffner-Training",base:350,factor:1.7,max:25,every:10,caps:[5,10,15,20,25],req:{up:["oeffner",1]},desc:n=>\`\\xD6ffner rei\\xDFen \${Rt(n.openerSpeed)} schneller auf\`,next:(n,e)=>\`\\u2192 \${Rt(e.openerSpeed)}\`},{id:"gradertempo",cat:"auto",name:"Grading-Routine",base:500,factor:1.7,max:25,every:10,caps:[5,10,15,20,25],req:{up:["grader",1]},desc:n=>\`Graderinnen arbeiten \${Rt(n.graderSpeed)} schneller\`,next:(n,e)=>\`\\u2192 \${Rt(e.graderSpeed)}\`},{id:"kaffee",cat:"auto",name:"Kaffeemaschine",base:1500,factor:1.6,max:30,every:15,caps:[5,10,15,22,30],req:{opened:5e3},desc:n=>\`Helfer-Tempo \${Rt(n.npcSpeed)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.npcSpeed)}\`},{id:"schulung",cat:"auto",name:"Schulung",base:5e7,factor:2.2,max:12,req:{floor:2},desc:n=>\`Helfer schaffen \${Rt(n.npcCap,1)} pro Arbeitsgang\`,next:(n,e)=>\`\\u2192 \${Rt(e.npcCap,1)}\`},{id:"nachtschicht",cat:"auto",key:!0,name:"Nachtschicht",base:1e8,req:{up:["roboter",4],floor:2},desc:()=>"Helfer arbeiten weiter, w\\xE4hrend du weg bist: bis 12 statt 2 Stunden.",next:()=>""},{id:"roboflotte",cat:"auto",name:"Roboter Mk II",base:2e10,factor:3,max:10,req:{up:["roboter",1],floor:3},desc:n=>\`Helfer schaffen \${Rt(n.fleet,0)} pro Arbeitsgang\`,next:(n,e)=>\`\\u2192 \${Rt(e.fleet,0)}\`},{id:"helferki",cat:"auto",name:"Helfer-KI",base:5e12,factor:3.5,max:10,req:{up:["roboflotte",3],floor:4},desc:n=>\`Helfer-Tempo und Menge \${Rt(n.ai,0)}\`,next:(n,e)=>\`\\u2192 \${Rt(e.ai,0)}\`}],Fp=["Erdgeschoss","1. Stock","2. Stock","3. Stock","Dachboden"],J1=Object.fromEntries(is.map(n=>[n.id,n])),BE=8,zp=0;function Hp(n){zp=Math.max(0,n|0)}var fo=n=>n.key?1:n.max,Op=(n,e)=>n.caps?Math.min(fo(n),n.caps[Math.min(e,n.caps.length-1)]):fo(n),ki=n=>Op(n,zp);function zE(n,e){if(!n.caps)return 0;for(let t=0;t<n.caps.length;t++)if(e<n.caps[t])return t;return n.caps.length-1}function eu(n){let e=ki(n);for(let t=zp+1;t<Fp.length;t++)if(Op(n,t)>e)return\`\${Fp[t]}: bis \${Op(n,t)}\`;return""}var HE=1.6;function Is(n,e){return Math.ceil(n.base*HE*Math.pow(n.factor||1,e)*BE**zE(n,e))}function tu(n,e,t,i){let r=0,s=0,o=ki(n);for(;e+r<o&&r<i;){let a=Is(n,e+r);if(i===1/0&&s+a>t)break;s+=a,r++}return{n:r,cost:s}}function ma(n,e){let t=n.req;return t?!(t.floor&&(e.reached||0)<t.floor||t.opened&&e.opened<t.opened||t.up&&(e.levels[t.up[0]]||0)<t.up[1]):!0}function j1(n){let e=n.req||{},t=[];return e.up&&t.push(\`\${J1[e.up[0]].name}\${ki(J1[e.up[0]])>1?\` Stufe \${e.up[1]}\`:""}\`),e.opened&&t.push(\`\${jt(e.opened)} Packs ge\\xF6ffnet\`),e.floor&&t.push(\`\${Fp[e.floor]} erreicht\`),t.join(" + ")}function ex(n,e){if(!n.every)return null;let t=(Math.floor(e/n.every)+1)*n.every;return t<=n.max?t:null}var fr=(n,e)=>2**Math.floor(n/e);function ga(n){let e=S=>n[S]||0,t=e("beidhaendig")?2+e("extrahand"):1,i=1+e("schnellgriff"),r=1.8**e("meisterhaende"),s=2**e("goetterhaende"),o=r*s,a=1+e("fingerspitzen"),l=1+.5*e("fingerspitzen"),c=1+e("kartenfaecher"),h=e("reihenduese")?5:1,f=(1+e("arme"))*fr(e("arme"),25)*t*h*i*o,u=!!e("sauger"),d=3**e("turbine"),g=4**e("schwarzesloch"),x=2**e("saugbeutel")*d*g,p=2**e("industriesauger"),m=2**e("roboflotte"),v=3**e("helferki"),_=(1+.5*e("schulung"))*m*v,M=Math.max(f,(10+15*e("korb")+2*e("arme"))*fr(e("korb"),10)*t*i*o),T=!!e("arm"),w=3**e("presse"),y=4**e("titanhand");return{grab:f,handCap:M,vacuumCap:u?Math.max(M,M*x*p):M,carry:M,bagMult:x,vacuum:u,vacuumRate:u?5*(1+.25*e("saugkraft"))*fr(e("saugkraft"),20)*t*h*p*d*g*o:0,vacuumBoost:p,turbine:d,blackHole:g,vacuumReach:u?6+1.25*e("saugrohr"):3.4,reach:3.4,walkMult:1+.1*e("laufschuhe"),quickGrab:i,master:r,divine:s,fingertip:a,fingertipMech:l,fan:c,hands:t,holdInterval:Math.max(.02,.16*Math.pow(.86,e("ausdauer"))),autoHold:!!e("handschuh"),openTime:Math.max(.05,1.2*Math.pow(.95,e("finger"))/fr(e("finger"),20)),parallel:(1+e("messer"))*t*a*o,mech:T,mechCap:T?Math.round(25*1.6**e("greifarme"))*t*w*y*l*o:0,mechTime:Math.max(.15,1.5*Math.pow(.9,e("hydraulik"))/fr(e("hydraulik"),10)/(e("titanhand")>=5?2**(e("titanhand")-4):1)),press:w,titan:y,autoOpen:T&&!!e("automatik"),packsPerRip:1+e("stapel"),bonusPack:.03*e("doppelboden"),grading:!!e("gradingtisch"),gradePerClick:(5+5*e("lupe"))*fr(e("lupe"),25)*t*c*o,gradeBonus:.3*e("lichtbox"),minGrade:1+e("kalibrierung"),tenMult:1.5+.25*e("gemmint"),gradeStep:.05+.03*e("notenskala"),valueMult:(1+.1*e("schacht"))*(1+.5*e("boerse")),exchange:1+.5*e("boerse"),bulk:.015*e("grosseinwurf"),rareMult:1+.1*e("sammler"),chaseMult:e("auktion")?2:1,mythic:Math.min(.25,.125*(1+.03*e("socken"))),foil:Math.min(.3,1/6*(1+.03*e("socken"))),special:1/500*(1+.1*e("sinn")),extraRare:Math.min(1,.03*e("kleeblatt")),bonusHit:.02*(1+.1*e("kleeblatt")),godPack:.001*e("goetterpack"),streak:e("straehne")?10:0,robots:e("roboter"),openers:e("oeffner"),graders:e("gradingtisch")?e("grader"):0,beltTier:Math.min(pa.length-1,e("bandstufe")),beltTierMult:1.6**e("bandstufe"),beltSpeed:1.2*(1+.25*e("bandmotor"))*1.6**e("bandstufe"),npcSpeed:(1+.15*e("kaffee"))*fr(e("kaffee"),15)*v,npcCap:_,fleet:m,ai:v,robotSpeed:(1+.15*e("robotempo"))*fr(e("robotempo"),10),openerSpeed:(1+.15*e("oeffnertempo"))*fr(e("oeffnertempo"),10),graderSpeed:(1+.15*e("gradertempo"))*fr(e("gradertempo"),10),cleaner:!!e("saugroboter"),cleanRate:e("saugroboter")?200*(1+.6*e("saugflotte"))*fr(e("saugflotte"),10)*5**Math.max(0,e("saugflotte")-20):0,offlineHours:e("nachtschicht")?12:2}}function tx(n){return{...n,mythic:Math.min(.5,n.mythic*2),foil:Math.min(.6,n.foil*2),special:n.special*2,extraRare:Math.min(1,n.extraRare*2),bonusHit:n.bonusHit*2,godPack:n.godPack*2}}function nx(n,e){return n>=10?e.tenMult:Math.max(.6,1+(n-5)*e.gradeStep)}function Gp(n,e){return 1+e.bulk*Math.log2(1+n/15)}var GE=ec(ct),ya=rn[ct].packs,$E=15,ru=[{id:"glut",name:"Glut",hex:"#ff6b4a"},{id:"flut",name:"Flut",hex:"#47a8ff"},{id:"hain",name:"Hain",hex:"#4fcf6a"},{id:"licht",name:"Licht",hex:"#ffd84a"},{id:"schatten",name:"Schatten",hex:"#9b6bff"}],oc={C:{name:"Common",base:.1},U:{name:"Uncommon",base:.5},R:{name:"Rare",base:5},M:{name:"Mythic",base:20},S:{name:"Special Art",base:50}};function va(n){return n&&n.id!=null&&Sn[n.id]?Sn[n.id].name:n&&n.name}var Wp=[{id:"m_table",type:"table",name:"Weiterer \\xD6ffnungstisch",base:120,factor:2.4,max:5,caps:[1,2,3,4,5],desc:"Platz f\\xFCr 5 \\xD6ffner, eigener Packstapel und eigene Ablage"},{id:"m_collector",type:"collector",name:"Weitere Sammelstation",base:200,factor:2.6,max:3,caps:[0,1,2,3,3],desc:"Weiterer Abladeplatz f\\xFCr Regal-Roboter, bis zu 3 F\\xF6rderb\\xE4nder zu den Tischen"},{id:"m_grading",type:"grading",name:"Weitere Grading-Station",base:180,factor:2.4,max:4,caps:[1,2,3,4,4],desc:"Platz f\\xFCr 4 Graderinnen, eigener Stapel fertiger Karten"}],sx={};for(let n of Object.keys(ts))sx[n]=ts[n].reduce((e,t)=>e+Sn[t].vm,0)/ts[n].length;var ix=n=>.75+(n*37+11)%61/100,$p=n=>Math.max(.01,Math.round(n*100)/100);function VE(n,e){let t=Sn[n];return $p(e==="S"?oc.S.base*ix(n)*(t.r==="M"?2:1):e==="M"?oc.M.base*t.vm/sx.M:oc[e].base*ix(n))}function rs(n,e,t=!1){let i;if(n==="S"){let a=Math.random()<.3?ts.M:ts.R;i=a[Math.random()*a.length|0]}else i=ts[n][Math.random()*ts[n].length|0];let r=Sn[i],s=N1(r),o={id:i,r:n,c:s<ru.length?s:Math.random()*ru.length|0,foil:t,v:VE(i,n)};return t&&(o.v*=3),o.v*=e.floorValue||1,(n==="R"||n==="M"||n==="S")&&(o.v*=e.rareMult||1),(n==="M"||n==="S")&&(o.v*=e.chaseMult||1),o}var WE=.02,nu=n=>Math.random()<n.mythic?"M":"R";function lc(n){let e=[];if(n.godPack&&Math.random()<n.godPack){for(let t=0;t<$E;t++)e.push(rs(Math.random()<n.special*5?"S":nu(n),n,Math.random()<n.foil));return e.god=!0,e}for(let t=0;t<10;t++)e.push(rs("C",n));for(let t=0;t<3;t++)e.push(rs("U",n));if(e.push(rs(nu(n),n)),Math.random()<n.foil){let t=Math.random(),i=t<.7?"C":t<.92?"U":t<.985?"R":"M";e.push(rs(i,n,!0))}else e.push(rs("C",n));n.extraRare&&Math.random()<n.extraRare&&(e[9]=rs(nu(n),n));for(let t=10;t<13;t++)Math.random()<(n.bonusHit??WE)&&(e[t]=rs(nu(n),n));return Math.random()<n.special&&(e[Math.random()*9|0]=rs("S",n)),e}function XE(n,e){let t=Math.round(2.5+Math.random()*5+Math.random()*2.5+e.gradeBonus),i=Math.max(e.minGrade||1,Math.min(10,t));return{grade:i,value:n.v*nx(i,e)}}var ac=()=>({n:0,v:0});function su(n,e){for(let t of e)n.v+=t.v;n.n+=e.length}function cc(n,e){n.n+=e.n,n.v+=e.v,e.n=0,e.v=0}function Xp(n,e){let t=Math.min(n.n,Math.max(0,Math.floor(e))),i=n.n?n.v*(t/n.n):0;return n.n-=t,n.v-=i,n.n<=0&&(n.n=0,n.v=0),{n:t,v:i}}function ox(n,e){let t=Math.min(n.n,100),i=0,r=0,s=!1;for(let o=0;o<t;o++){let a=XE({v:1},e);i+=a.value,r+=a.grade,a.grade===10&&(s=!0)}return{value:t?n.v*(i/t):0,avg:t?r/t:0,ten:s}}function xa(n,e,t,i,r){let s={id:n,type:e,x:t,z:i,rot:r};return e==="table"?Object.assign(s,{queue:0,tray:ac()}):e==="collector"?Object.assign(s,{queue:0}):Object.assign(s,{queue:ac(),graded:{n:0,value:0}}),s}function iu(){return{v:4,money:0,floor:0,reached:0,shelves:da(0),floorShelves:{},won:!1,levels:{},hands:{kind:null,n:0,value:0},pocket:ac(),inProgress:[],streak:0,dry:0,stations:Up.map((n,e)=>xa(e+1,n.type,n.x,n.z,n.rot)),nextId:Up.length+1,storage:{table:0,grading:0,collector:0},crew:{robot:[],opener:[],grader:[]},stats:{opened:0,earned:0,best:null},unlocked:!1,seenIntro:!1,album:{},inv:{},binder:{},keepNew:!0,removed:[],belts:[],nextBelt:0}}function rx(n,e){for(let t=n.shelves.length-1;t>=0&&e>0;t--){let i=Math.min(e,n.shelves[t]);n.shelves[t]-=i,e-=i}}var Vp=n=>Array.isArray(n)?(()=>{let e=ac();return su(e,n),e})():n||ac();function qE(n){let e;if(n.v===4)e=Object.assign(iu(),n);else if(n.v===3||n.v===2){if(e=Object.assign(iu(),n,{v:4}),n.v===2){for(let s of e.stations)s.z+=10;let r=Array.isArray(n.shelves)?n.shelves:[];e.shelves=da(0),rx(e,Math.max(0,r.length*1e3-r.reduce((s,o)=>s+o,0)))}}else{e=iu(),e.money=n.money||0,e.levels=n.levels||{},e.stats=n.stats||e.stats,e.seenIntro=!!n.seenIntro,e.hands=n.hands||e.hands;let r=Array.isArray(n.shelves)?n.shelves:[];rx(e,Math.max(0,1e4-r.reduce((a,l)=>a+l,0)));let s=xa(1,"table",-12,10,0),o=xa(2,"grading",6,16,0);e.stations=[s,o],e.nextId=3,s.queue=n.tableQueue||0,s.tray=n.tray||[],o.queue=n.gradeQueue||[],o.graded=n.graded||{n:0,value:0}}let t=e.hands||{};e.pocket=Vp(e.pocket),t.kind==="raw"&&su(e.pocket,t.cards||[]),t.kind!=="packs"&&t.kind!=="graded"&&(e.hands={kind:null,n:0,value:0}),delete e.hands.cards,e.inProgress=(e.inProgress||[]).map(r=>typeof r=="number"?{t:r,n:1}:r);for(let r of e.stations)r.type==="table"?(r.tray=Vp(r.tray),r.queue+=(r.inProgress||[]).length,delete r.inProgress):r.type==="grading"&&(r.queue=Vp(r.queue));let i=e.levels;if(!i.gradingtisch&&(i.lupe||i.lichtbox||i.grader||e.stations.some(r=>r.type==="grading"&&(r.queue.n||r.graded.n)))&&(i.gradingtisch=1),e.stations=e.stations.filter(r=>r.type==="collector"?!0:r.type==="table"?i.oeffner||i.roboter||i.m_table||r.queue||r.tray.n:i.gradingtisch||i.m_grading||r.queue.n||r.graded.n),e.removed=e.removed||[],e.belts=e.belts||[],e.nextBelt=e.nextBelt||0,i.werfer){for(let r=0;r<i.werfer;r++)e.money+=Math.ceil(400*Math.pow(2.5,r));delete i.werfer}i.rohrpost&&(e.money+=3e6,delete i.rohrpost),e.crew&&delete e.crew.runner,e.storage.collector=e.storage.collector||0,e.crew&&e.crew.robot&&e.crew.robot.some(r=>e.stations.some(s=>s.id===r&&s.type!=="collector"))&&(e.crew.robot=[]),e.reached==null&&(e.reached=e.unlocked?1:0),delete e.unlocked,e.floor=e.floor|0,e.floorShelves=e.floorShelves||{},!e.floorShelves[0]&&(e.floor===0||!n.floorShelves)&&(e.floorShelves[0]=e.shelves);for(let r=0;r<=e.reached;r++){let s=ec(r),o=e.floorShelves[r];(!Array.isArray(o)||o.length!==s)&&(e.floorShelves[r]=da(r))}return qf(e),e}function ax(n){return n.floor!==ct&&(n.floor=ct),ct>n.reached&&(n.reached=ct),(!n.floorShelves[ct]||n.floorShelves[ct].length!==GE)&&(n.floorShelves[ct]=da(ct)),n.shelves=n.floorShelves[ct],n}function ss(n,e){let t=n.floorShelves[e];return t?t.reduce((i,r)=>i+r,0):rn[e].packs}var qp=(n,e)=>1-ss(n,e)/rn[e].packs,ou=n=>rn.reduce((e,t,i)=>e+ss(n,i),0);function qi(n,e){let t=n.stations.filter(r=>r.type===e.type),i=ci[e.type];return t.length>1?\`\${i.short} \${t.indexOf(e)+1}\`:i.short}var Zp=n=>JSON.stringify({...n,shelves:void 0,t:Date.now()});function lx(n){try{mt.setItem(jl,Zp(n))}catch{}}function cx(){try{let n=G1(),e=n?null:mt.getItem(jl),t=n||e&&JSON.parse(e);return t?(t.shelves||(t.shelves=(t.floorShelves||{})[t.floor|0]||da(0)),ax(qE(t))):null}catch{return null}}var Kp=()=>ax(iu());function hx(){try{mt.removeItem(jl)}catch{}}var ZE=new Intl.NumberFormat("de-DE",{minimumFractionDigits:2,maximumFractionDigits:2}),KE=new Intl.NumberFormat("de-DE"),un=n=>\`\${ZE.format(n)} $\`,ft=n=>KE.format(Math.floor(n));var Yp=new Map;function Ge(n,e={}){let t=typeof n=="number"&&!e.map&&!e.bumpMap?n+JSON.stringify(e):null;if(t&&Yp.has(t))return Yp.get(t);let i=new vt({color:n,roughness:.72,metalness:0,...e});return t&&Yp.set(t,i),i}function xi(n=12107465,e=.38){return Ge(n,{metalness:.85,roughness:e})}function yi(n,e=.35){return Ge(n,{roughness:e,metalness:0})}var fx=2366e3,YE=0,QE=new Xt({color:fx,side:_n}),Qp=new Map;function JE(n){if(Qp.has(n))return Qp.get(n);let e=new Xt({color:fx,side:_n});return e.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace("#include <begin_vertex>",\`#include <begin_vertex>
 transformed += normalize(normal) * \${n.toFixed(4)};\`)},e.customProgramCacheKey=()=>"outline"+n,Qp.set(n,e),e}function jE(n,e=.02){if(e*=YE,e<=0)return n;let t=n.geometry,i;if(t.type==="BoxGeometry"){let{width:r,height:s,depth:o}=t.parameters;i=new ye(t,QE),i.scale.set(1+2*e/r,1+2*e/s,1+2*e/o)}else i=new ye(t,JE(e));return i.raycast=()=>{},i.userData.outline=!0,n.add(i),n}function te(n,e,t=[0,0,0],i=.02,r=null){let s=new ye(n,typeof e=="object"?e:Ge(e));return s.position.set(t[0],t[1],t[2]),i&&jE(s,i),r&&r.add(s),s}function En(n,e,t,i=.02,r=3){let s=new Yo,o=-n/2+i,a=-e/2+i,l=n-2*i,c=e-2*i;s.moveTo(o,a-i),s.lineTo(o+l,a-i),s.absarc(o+l,a,i,-Math.PI/2,0),s.lineTo(o+l+i,a+c),s.absarc(o+l,a+c,i,0,Math.PI/2),s.lineTo(o,a+c+i),s.absarc(o,a+c,i,Math.PI/2,Math.PI),s.lineTo(o-i,a),s.absarc(o,a,i,Math.PI,Math.PI*1.5);let h=new vl(s,{depth:t-2*i,bevelEnabled:!0,bevelSize:i,bevelThickness:i,bevelSegments:r,curveSegments:r*2});return h.translate(0,0,-(t-2*i)/2),h.computeVertexNormals(),h}var Di=class{constructor(e=2,t=.5,i={}){this.canvas=ve.createElement("canvas"),this.canvas.width=512,this.canvas.height=Math.round(512*(t/e)),this.ctx=this.canvas.getContext("2d"),this.tex=new ir(this.canvas),this.tex.colorSpace=Tn,this.opts={bg:"#fff7e6",fg:"#2b2140",size:.42,...i};let r=new Zo({map:this.tex,transparent:!0,depthWrite:!1,toneMapped:!1});this.sprite=new ol(r),this.sprite.scale.set(e,t,1),this.text=null}set(e){let t=Array.isArray(e)?e.join(\`
\`):e;if(t===this.text)return;this.text=t;let{ctx:i,canvas:r}=this,s=r.width,o=r.height;i.clearRect(0,0,s,o);let a=o*.3;i.fillStyle=this.opts.bg,i.strokeStyle="#2b2140",i.lineWidth=10,i.beginPath(),i.roundRect(6,6,s-12,o-12,a),i.fill(),i.stroke();let l=t.split(\`
\`),c=Math.floor(o*this.opts.size/Math.max(1,l.length*.75));i.fillStyle=this.opts.fg,i.font=\`800 \${c}px "Trebuchet MS", "Comic Sans MS", system-ui, sans-serif\`,i.textAlign="center",i.textBaseline="middle",l.forEach((h,f)=>{let u=o/2+(f-(l.length-1)/2)*c*1.1;i.fillText(h,s/2,u)}),this.tex.needsUpdate=!0}};function qn(n=1){let e=n>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)%1e5/1e5)}function pn(n,e,t,{srgb:i=!0,repeat:r=null}={}){let s=ve.createElement("canvas");s.width=n,s.height=e,t(s.getContext("2d"),n,e);let o=new ir(s);return i&&(o.colorSpace=Tn),o.anisotropy=8,r&&(o.wrapS=o.wrapT=oi,o.repeat.set(r[0],r[1])),{tex:o,canvas:s}}function Ma(n,e,t,i,r,s=.06,o=!0){for(let a=0;a<i;a++){let l=o?0:255;n.fillStyle=\`rgba(\${l},\${l},\${l},\${r()*s})\`;let c=1+r()*2;n.fillRect(r()*e,r()*t,c,c)}}var ew=(n,e)=>{let t=new it(n);return t.multiplyScalar(e),"#"+t.getHexString()};function au(n="#a8724a",e=3,t=[1,1]){let i=r=>(s,o,a)=>{let l=qn(e);s.fillStyle=r?"#808080":n,s.fillRect(0,0,o,a);let c=4;for(let h=0;h<c;h++){let f=h/c*a,u=.88+l()*.24;r||(s.fillStyle=ew(n,u),s.fillRect(0,f,o,a/c));for(let d=0;d<26;d++){let g=f+l()*(a/c),x=1+l()*4,p=.005+l()*.02,m=l()*10;s.strokeStyle=r?\`rgba(40,40,40,\${.15+l()*.2})\`:\`rgba(60,30,10,\${.05+l()*.12})\`,s.lineWidth=.6+l()*1.6,s.beginPath();for(let v=0;v<=o;v+=8)s.lineTo(v,g+Math.sin(v*p+m)*x);s.stroke()}if(l()<.5){let d=l()*o,g=f+(.3+l()*.4)*(a/c);for(let x=9;x>1;x-=2)s.strokeStyle=r?"rgba(30,30,30,0.3)":"rgba(70,35,15,0.22)",s.beginPath(),s.ellipse(d,g,x*2.2,x,0,0,Math.PI*2),s.stroke()}s.fillStyle=r?"#2a2a2a":"rgba(40,20,5,0.45)",s.fillRect(0,f,o,1.5)}};return{map:pn(256,256,i(!1),{repeat:t}).tex,bumpMap:pn(256,256,i(!0),{srgb:!1,repeat:t}).tex}}function ux(n){let t=i=>(r,s,o)=>{let a=qn(11),l=s/4;for(let c=0;c<4;c++)for(let h=0;h<4;h++){let f=(h+c)%2,u=74+a()*4-f*8;if(r.fillStyle=i?"#909090":\`hsl(34, \${34+a()*6}%, \${u}%)\`,r.fillRect(h*l,c*l,l,l),!i)for(let d=0;d<6;d++){let g=r.createRadialGradient(h*l+a()*l,c*l+a()*l,0,h*l+a()*l,c*l+a()*l,l*.6);g.addColorStop(0,"rgba(120,80,40,0.05)"),g.addColorStop(1,"rgba(120,80,40,0)"),r.fillStyle=g,r.fillRect(h*l,c*l,l,l)}}i||Ma(r,s,o,2600,a,.08),r.strokeStyle=i?"#202020":"rgba(95,70,45,0.55)",r.lineWidth=3;for(let c=0;c<=4;c++)r.beginPath(),r.moveTo(c*l,0),r.lineTo(c*l,o),r.stroke(),r.beginPath(),r.moveTo(0,c*l),r.lineTo(s,c*l),r.stroke()};return{map:pn(512,512,t(!1),{repeat:n}).tex,bumpMap:pn(512,512,t(!0),{srgb:!1,repeat:n}).tex}}function Jp(n,e=5,t=[4,1]){let i=r=>(s,o,a)=>{let l=qn(e);s.fillStyle=r?"#808080":n,s.fillRect(0,0,o,a),Ma(s,o,a,5e3,l,r?.35:.05),Ma(s,o,a,2500,l,r?.3:.04,!1)};return{map:pn(256,256,i(!1),{repeat:t}).tex,bumpMap:pn(256,256,i(!0),{srgb:!1,repeat:t}).tex}}function dx(n){let e=t=>(i,r,s)=>{let o=qn(9);i.fillStyle=t?"#909090":"#f4efe6",i.fillRect(0,0,r,s),Ma(i,r,s,3e3,o,t?.5:.12),i.fillStyle=t?"#303030":"#d7d0c4",i.fillRect(0,0,r,6),i.fillRect(0,0,6,s)};return{map:pn(128,128,e(!1),{repeat:n}).tex,bumpMap:pn(128,128,e(!0),{srgb:!1,repeat:n}).tex}}function px(n="#e9e2d4"){return pn(256,128,(e,t,i)=>{e.fillStyle=n,e.fillRect(0,0,t,i);let r=qn(4);Ma(e,t,i,800,r,.05),e.fillStyle="rgba(60,45,30,0.55)";for(let s=8;s<i;s+=16)for(let o=8;o<t;o+=16)e.beginPath(),e.arc(o,s,2.2,0,Math.PI*2),e.fill()},{repeat:[3,3]}).tex}function mx(n,e){return pn(512,32,(t,i,r)=>{let s=qn(e);t.fillStyle=n,t.fillRect(0,0,i,r),t.fillStyle="rgba(255,255,255,0.25)",t.fillRect(0,0,i,4);for(let o=12;o<i-60;o+=100+s()*30){t.fillStyle="#fffdf3",t.fillRect(o,5,54,r-10),t.fillStyle="#e8343a",t.fillRect(o,5,6,r-10),t.fillStyle="#241a30",t.font='700 15px "Trebuchet MS", sans-serif',t.fillText(\`\${(3+s()*2).toFixed(2).replace(".",",")}\`,o+10,r-10),t.fillStyle="#241a30";for(let a=0;a<8;a++)t.fillRect(o+40+a%3,8+a*2,8,1)}}).tex}function jp(n=2,e=""){return pn(256,256,(t,i,r)=>{let s=qn(n);t.fillStyle="#c49a6c",t.fillRect(0,0,i,r);for(let o=0;o<60;o++){t.strokeStyle=\`rgba(90,60,30,\${s()*.08})\`,t.lineWidth=1;let a=s()*r;t.beginPath(),t.moveTo(0,a),t.lineTo(i,a+(s()-.5)*6),t.stroke()}Ma(t,i,r,1500,s,.08),t.fillStyle="rgba(215,190,150,0.85)",t.fillRect(i/2-22,0,44,r),e&&(t.fillStyle="rgba(40,25,15,0.75)",t.font='900 30px "Trebuchet MS", sans-serif',t.textAlign="center",t.fillText(e,i/2,r*.7),t.font='700 16px "Trebuchet MS", sans-serif',t.fillText("36 BOOSTER \\xB7 ZERBRECHLICH",i/2,r*.82))}).tex}function gx(){return pn(256,180,(n,e,t)=>{n.fillStyle="#2f7d5b",n.fillRect(0,0,e,t),n.strokeStyle="rgba(220,255,235,0.35)",n.lineWidth=1;for(let i=0;i<e;i+=16)n.beginPath(),n.moveTo(i,0),n.lineTo(i,t),n.stroke();for(let i=0;i<t;i+=16)n.beginPath(),n.moveTo(0,i),n.lineTo(e,i),n.stroke();n.strokeStyle="rgba(220,255,235,0.6)",n.lineWidth=2,n.beginPath(),n.moveTo(0,t-12),n.lineTo(e,t-12),n.stroke(),n.beginPath(),n.moveTo(e*.1,0),n.lineTo(e*.9,t),n.stroke()}).tex}function e0(){return pn(256,32,(n,e,t)=>{n.fillStyle="#f5c518",n.fillRect(0,0,e,t),n.fillStyle="#2a2420";for(let i=-t;i<e+t;i+=32)n.beginPath(),n.moveTo(i,t),n.lineTo(i+16,t),n.lineTo(i+16+t,0),n.lineTo(i+t,0),n.fill()},{repeat:[3,1]}).tex}function xx(){return pn(512,256,(n,e,t)=>{let i=n.createLinearGradient(0,0,0,t*.6);i.addColorStop(0,"#7fc3f5"),i.addColorStop(1,"#d8eefc"),n.fillStyle=i,n.fillRect(0,0,e,t);let r=qn(21);n.fillStyle="rgba(255,255,255,0.9)";for(let o=0;o<6;o++){let a=r()*e,l=20+r()*50;for(let c=0;c<4;c++)n.beginPath(),n.arc(a+c*14,l+c%2*5,12+r()*8,0,7),n.fill()}let s=0;for(;s<e;){let o=60+r()*70,a=80+r()*90;n.fillStyle=\`hsl(\${20+r()*30}, \${25+r()*25}%, \${55+r()*20}%)\`,n.fillRect(s,t*.75-a,o,a),n.fillStyle="rgba(60,90,120,0.6)";for(let l=t*.75-a+12;l<t*.75-22;l+=26)for(let c=s+8;c<s+o-14;c+=20)n.fillRect(c,l,10,14);s+=o+4}n.fillStyle="#b9b3a8",n.fillRect(0,t*.75,e,t*.08),n.fillStyle="#5b5d63",n.fillRect(0,t*.83,e,t*.17),n.fillStyle="#e8e2c8";for(let o=0;o<e;o+=50)n.fillRect(o,t*.91,26,3)}).tex}var _a=[{id:"asch",name:"Aschenthron",sub:"Die Glut erwacht",c1:"#3a0a06",c2:"#d9481c",c3:"#ffb347",logo:"#ffd27a",creature:"dragon",sky:"fire",symbol:"flame"},{id:"velm",name:"Velmora",sub:"Gezeiten der Tiefe",c1:"#041a33",c2:"#1663a8",c3:"#5fd0ff",logo:"#c9f1ff",creature:"kraken",sky:"sea",symbol:"wave"},{id:"hain",name:"Hain der Riesen",sub:"Wildwuchs",c1:"#0b2412",c2:"#2f7d3a",c3:"#b6e36a",logo:"#e9ffc2",creature:"stag",sky:"forest",symbol:"leaf"},{id:"sonn",name:"Sonnenwacht",sub:"Schwur des Lichts",c1:"#4a3a10",c2:"#d8b24a",c3:"#fff5cf",logo:"#fff8e0",creature:"angel",sky:"dawn",symbol:"sun"},{id:"nacht",name:"Nachtkrone",sub:"Blutmondzeit",c1:"#12030f",c2:"#5b1035",c3:"#e0457b",logo:"#ffc7d8",creature:"lich",sky:"night",symbol:"moon"},{id:"kris",name:"Kristallgipfel",sub:"Ewiges Eis",c1:"#0c2233",c2:"#4b8fb3",c3:"#e3f7ff",logo:"#f2fbff",creature:"golem",sky:"ice",symbol:"crystal"},{id:"sturm",name:"Sturmfeste",sub:"Donnerjagd",c1:"#101523",c2:"#3c4f78",c3:"#9fb8ff",logo:"#e2eaff",creature:"griffin",sky:"storm",symbol:"bolt"},{id:"karv",name:"Ruinen von Karveth",sub:"Vergessene Reiche",c1:"#2b1a0c",c2:"#a8743a",c3:"#f2d39b",logo:"#fff0cc",creature:"sphinx",sky:"desert",symbol:"eye"},{id:"schat",name:"Schattenreich",sub:"Zwischen den Welten",c1:"#0d0818",c2:"#3b2466",c3:"#a77dff",logo:"#e6d9ff",creature:"wraith",sky:"void",symbol:"star"},{id:"erw",name:"Erwachen",sub:"Grundset",c1:"#1b1026",c2:"#7a3fa8",c3:"#ffd84a",logo:"#ffe9a8",creature:"phoenix",sky:"aurora",symbol:"gem"}],fc=3;function tw(n,e,t,i,r,s){let o=n.createLinearGradient(0,0,0,t);o.addColorStop(0,i.c1),o.addColorStop(.55,i.c2),o.addColorStop(1,i.c1),n.fillStyle=o,n.fillRect(0,0,e,t);let a=e*(.35+s*.15),l=t*.42,c=n.createRadialGradient(a,l,4,a,l,e*.75);if(c.addColorStop(0,i.c3),c.addColorStop(.25,i.c3+"aa"),c.addColorStop(1,"rgba(0,0,0,0)"),n.fillStyle=c,n.fillRect(0,0,e,t),n.save(),i.sky==="fire"||i.sky==="desert")for(let h=0;h<70;h++)n.fillStyle=\`rgba(255,\${150+r()*100},80,\${r()*.6})\`,n.beginPath(),n.arc(r()*e,r()*t,r()*2+.5,0,7),n.fill();else if(i.sky==="night"||i.sky==="void"||i.sky==="aurora"){for(let h=0;h<120;h++)n.fillStyle=\`rgba(255,255,255,\${r()*.8})\`,n.fillRect(r()*e,r()*t*.6,1.2,1.2);if(i.sky==="night"&&(n.fillStyle="#ffd9e4",n.beginPath(),n.arc(e*.72,t*.25,26,0,7),n.fill()),i.sky==="aurora")for(let h=0;h<3;h++){n.strokeStyle=\`hsla(\${120+h*60},90%,65%,0.25)\`,n.lineWidth=18,n.beginPath();for(let f=0;f<=e;f+=8)n.lineTo(f,t*.2+h*22+Math.sin(f*.03+h)*14);n.stroke()}}else if(i.sky==="storm"){n.strokeStyle="rgba(220,230,255,0.85)",n.lineWidth=2.5;for(let h=0;h<2;h++){let f=r()*e,u=0;for(n.beginPath(),n.moveTo(f,u);u<t*.6;)f+=(r()-.5)*30,u+=15+r()*15,n.lineTo(f,u);n.stroke()}}n.fillStyle="rgba(0,0,0,0.55)",n.beginPath(),n.moveTo(0,t);for(let h=0;h<=e;h+=16){let f=t*.78;i.sky==="forest"?f-=Math.sin(h*.2)>0?40+r()*30:10:i.sky==="ice"||i.sky==="storm"?f-=Math.abs(Math.sin(h*.02+s))*70:i.sky==="sea"?f=t*.82+Math.sin(h*.08+s)*6:i.sky==="desert"?f-=h%96<40?50:0:f-=r()*30,n.lineTo(h,f)}n.lineTo(e,t),n.fill(),n.restore()}function nw(n,e,t,i,r,s){let o=e*(.5+(s-1)*.06),a=t*.5,l=e/256*(1+(s===2?-.12:0));n.save(),n.translate(o,a),n.scale(s===1?-l:l,l);let c=n.createLinearGradient(-80,-100,80,100);c.addColorStop(0,i.c3),c.addColorStop(.25,i.c2),c.addColorStop(1,"#000"),n.fillStyle=c,n.shadowColor=i.c3,n.shadowBlur=18;let h=f=>{n.shadowBlur=10,n.fillStyle="#fff6c0",f.forEach(([u,d])=>{n.beginPath(),n.arc(u,d,3.2,0,7),n.fill()})};switch(n.beginPath(),i.creature){case"dragon":case"phoenix":case"griffin":{for(let f of[-1,1]){n.moveTo(f*20,-20),n.quadraticCurveTo(f*90,-120,f*120,-60);for(let u=0;u<4;u++)n.quadraticCurveTo(f*(100-u*22),-40+u*8,f*(95-u*24),-20+u*14);n.lineTo(f*20,10)}if(n.fill(),n.beginPath(),n.ellipse(0,30,32,50,0,0,7),n.moveTo(8,-10),n.quadraticCurveTo(30,-60,8,-85),n.lineTo(-12,-78),n.quadraticCurveTo(-4,-50,-10,-10),n.ellipse(0,-88,18,13,.2,0,7),i.creature==="dragon"&&(n.moveTo(-8,-98),n.lineTo(-18,-122),n.lineTo(-2,-100),n.moveTo(8,-98),n.lineTo(16,-124),n.lineTo(12,-98)),i.creature==="griffin"&&(n.moveTo(14,-88),n.lineTo(34,-80),n.lineTo(14,-80)),n.moveTo(20,70),n.quadraticCurveTo(70,110,40,130),n.quadraticCurveTo(60,100,10,80),n.fill(),i.creature==="phoenix"){n.fillStyle="rgba(255,200,80,0.5)";for(let f=0;f<12;f++)n.beginPath(),n.ellipse((r()-.5)*200,-40+r()*60,6,20,r()*3,0,7),n.fill()}h([[6,-90]]);break}case"kraken":{n.ellipse(0,-50,50,62,0,0,7),n.fill(),n.lineCap="round",n.strokeStyle=c;for(let f=0;f<8;f++){n.lineWidth=16-f*.8,n.beginPath();let u=-1.2+f*.34;n.moveTo(Math.sin(u)*30,0),n.bezierCurveTo(Math.sin(u)*90,60,Math.sin(u)*40+(r()-.5)*80,110,Math.sin(u)*120,130+r()*20),n.stroke()}h([[-18,-40],[18,-40]]);break}case"stag":{n.ellipse(0,40,60,38,0,0,7),n.rect(-50,50,12,70),n.rect(36,50,12,70),n.rect(-25,55,10,62),n.rect(15,55,10,62),n.moveTo(30,20),n.quadraticCurveTo(50,-30,40,-50),n.lineTo(20,-50),n.lineTo(10,20),n.ellipse(32,-62,16,22,.3,0,7),n.fill(),n.lineCap="round",n.strokeStyle=c,n.lineWidth=6;for(let f of[-1,1]){n.beginPath(),n.moveTo(30+f*8,-80),n.quadraticCurveTo(30+f*40,-120,30+f*30,-150),n.stroke();for(let u=0;u<3;u++)n.beginPath(),n.moveTo(30+f*(14+u*8),-95-u*16),n.lineTo(30+f*(34+u*10),-100-u*20),n.stroke()}h([[38,-66]]);break}case"angel":{for(let f of[-1,1])n.moveTo(f*12,-40),n.bezierCurveTo(f*120,-140,f*130,20,f*40,40);n.fill(),n.beginPath(),n.moveTo(-20,-40),n.lineTo(20,-40),n.lineTo(50,130),n.lineTo(-50,130),n.closePath(),n.ellipse(0,-62,16,19,0,0,7),n.moveTo(30,-20),n.lineTo(70,-130),n.lineTo(76,-128),n.lineTo(38,-16),n.fill(),n.strokeStyle="#fff3b0",n.lineWidth=4,n.beginPath(),n.ellipse(0,-88,20,6,0,0,7),n.stroke();break}case"lich":case"wraith":{n.moveTo(0,-110),n.bezierCurveTo(60,-100,60,-20,70,130);for(let f=70;f>-70;f-=20)n.lineTo(f-10,110+(f/20%2?20:0));n.bezierCurveTo(-60,-20,-60,-100,0,-110),n.fill(),n.fillStyle="#000",n.shadowBlur=0,n.beginPath(),n.ellipse(0,-70,22,26,0,0,7),n.fill(),i.creature==="lich"&&(n.strokeStyle=i.c3,n.lineWidth=4,n.beginPath(),n.moveTo(-60,120),n.lineTo(-50,-60),n.stroke(),n.fillStyle=i.c3,n.shadowBlur=20,n.beginPath(),n.arc(-50,-66,8,0,7),n.fill()),n.shadowColor=i.c3,h([[-8,-70],[8,-70]]);break}case"golem":{n.rect(-50,-40,100,90),n.rect(-28,-82,56,42),n.rect(-86,-34,30,80),n.rect(56,-34,30,80),n.rect(-44,50,34,70),n.rect(10,50,34,70),n.fill(),n.strokeStyle="rgba(255,255,255,0.35)",n.lineWidth=2,n.shadowBlur=0;for(let f=0;f<9;f++)n.beginPath(),n.moveTo((r()-.5)*100,(r()-.5)*160),n.lineTo((r()-.5)*100,(r()-.5)*160),n.stroke();n.shadowColor=i.c3,h([[-10,-64],[10,-64]]);break}case"sphinx":{n.ellipse(0,50,80,34,0,0,7),n.rect(-70,60,16,50),n.rect(48,60,16,50),n.moveTo(-50,30),n.lineTo(-60,-40),n.lineTo(-20,-30),n.lineTo(-10,20),n.ellipse(-48,-58,20,24,0,0,7);for(let f of[-1,1])n.moveTo(0,30),n.quadraticCurveTo(40+f*10,-90,100+f*10,-70),n.quadraticCurveTo(60,-10,40,30);n.fill(),h([[-42,-60]]);break}default:n.ellipse(0,0,60,80,0,0,7),n.fill()}n.restore()}function yx(n,e,t,i,r,s){switch(n.save(),n.translate(e,t),n.fillStyle=s,n.strokeStyle=s,n.lineWidth=i*.18,n.beginPath(),r.symbol){case"flame":n.moveTo(0,-i),n.quadraticCurveTo(i,0,0,i),n.quadraticCurveTo(-i,0,0,-i),n.fill();break;case"wave":n.arc(0,0,i*.9,Math.PI,0),n.quadraticCurveTo(i*.2,i*.6,-i*.2,0),n.fill();break;case"leaf":n.ellipse(0,0,i*.5,i,.5,0,7),n.fill();break;case"sun":n.arc(0,0,i*.45,0,7),n.fill();for(let o=0;o<8;o++){let a=o/8*Math.PI*2;n.beginPath(),n.moveTo(Math.cos(a)*i*.6,Math.sin(a)*i*.6),n.lineTo(Math.cos(a)*i,Math.sin(a)*i),n.stroke()}break;case"moon":n.arc(0,0,i,.6,Math.PI*2-.6),n.arc(i*.45,0,i*.7,Math.PI*2-.9,.9,!0),n.fill();break;case"crystal":n.moveTo(0,-i),n.lineTo(i*.6,0),n.lineTo(0,i),n.lineTo(-i*.6,0),n.fill();break;case"bolt":n.moveTo(i*.2,-i),n.lineTo(-i*.5,i*.1),n.lineTo(0,i*.1),n.lineTo(-i*.2,i),n.lineTo(i*.5,-i*.1),n.lineTo(0,-i*.1),n.fill();break;case"eye":n.ellipse(0,0,i,i*.5,0,0,7),n.fill(),n.fillStyle="#000",n.beginPath(),n.arc(0,0,i*.3,0,7),n.fill();break;case"star":for(let o=0;o<10;o++){let a=o/10*Math.PI*2-Math.PI/2,l=o%2?i*.4:i;n.lineTo(Math.cos(a)*l,Math.sin(a)*l)}n.fill();break;default:n.moveTo(0,-i),n.lineTo(i,0),n.lineTo(0,i),n.lineTo(-i,0),n.fill()}n.restore()}function iw(n,e,t){return pn(256,420,(i,r,s)=>{let o=qn(1e3+e*10+t);tw(i,r,s,n,o,t),nw(i,r,s,n,o,t);let a=i.createRadialGradient(r/2,s/2,r*.3,r/2,s/2,r*.95);a.addColorStop(0,"rgba(0,0,0,0)"),a.addColorStop(1,"rgba(0,0,0,0.6)"),i.fillStyle=a,i.fillRect(0,0,r,s);let l=n.name.split(" "),c=n.name.length>12&&l.length>1?[l.slice(0,-1).join(" "),l[l.length-1]]:[n.name];i.textAlign="center",i.textBaseline="middle",c.forEach((f,u)=>{let d=44;for(i.font=\`900 \${d}px Georgia, "Times New Roman", serif\`;i.measureText(f.toUpperCase()).width>r-30&&d>18;)d-=2,i.font=\`900 \${d}px Georgia, "Times New Roman", serif\`;let g=62+u*(d*.95)-(c.length-1)*10,x=i.createLinearGradient(0,g-d/2,0,g+d/2);x.addColorStop(0,"#ffffff"),x.addColorStop(.5,n.logo),x.addColorStop(1,n.c2),i.lineWidth=6,i.strokeStyle="rgba(0,0,0,0.85)",i.strokeText(f.toUpperCase(),r/2,g),i.fillStyle=x,i.fillText(f.toUpperCase(),r/2,g)}),i.font="italic 700 16px Georgia, serif",i.fillStyle=n.logo,i.shadowColor="#000",i.shadowBlur=4,i.fillText(n.sub,r/2,c.length>1?122:96),i.shadowBlur=0,i.fillStyle="rgba(0,0,0,0.6)",i.beginPath(),i.arc(r-30,s-92,17,0,7),i.fill(),i.strokeStyle=n.logo,i.lineWidth=2,i.stroke(),yx(i,r-30,s-92,10,n,n.logo);let h=i.createLinearGradient(0,s-70,0,s-26);h.addColorStop(0,"rgba(0,0,0,0.85)"),h.addColorStop(1,"rgba(0,0,0,0.95)"),i.fillStyle=h,i.fillRect(0,s-70,r,44),i.fillStyle=n.logo,i.fillRect(0,s-70,r,2),i.fillStyle="#ffffff",i.font='800 15px "Trebuchet MS", Arial, sans-serif',i.fillText("DRAFT-BOOSTER",r/2,s-55),i.font='600 11px "Trebuchet MS", Arial, sans-serif',i.fillStyle="#d8d8d8",i.fillText("15 SAMMELKARTEN \\xB7 TCG MADNESS",r/2,s-38);for(let f of[0,s-16]){let u=i.createLinearGradient(0,f,0,f+16);u.addColorStop(0,"#9aa0a8"),u.addColorStop(.5,"#f2f4f7"),u.addColorStop(1,"#8a9098"),i.fillStyle=u,i.fillRect(0,f,r,16),i.fillStyle="rgba(0,0,0,0.22)";for(let d=0;d<r;d+=5)i.fillRect(d,f+2,2,12)}i.fillStyle="#222",i.beginPath(),i.moveTo(0,30),i.lineTo(7,34),i.lineTo(0,38),i.fill()}).tex}function rw(n,e){return pn(256,420,(t,i,r)=>{let s=qn(2e3+e),o=t.createLinearGradient(0,0,i,r);o.addColorStop(0,n.c2),o.addColorStop(1,n.c1),t.fillStyle=o,t.fillRect(0,0,i,r),t.globalAlpha=.12,yx(t,i/2,r/2,90,n,"#fff"),t.globalAlpha=1,t.textAlign="center",t.fillStyle=n.logo,t.font="900 22px Georgia, serif",t.fillText(n.name.toUpperCase(),i/2,70),t.fillStyle="#eee",t.font='600 11px "Trebuchet MS", sans-serif',["Enth\\xE4lt 15 zuf\\xE4llige Karten:","1 Rare oder Mythic \\xB7 3 Uncommons","10 Commons \\xB7 1 Land oder Foil"].forEach((a,l)=>t.fillText(a,i/2,110+l*16)),t.fillStyle="#fff",t.fillRect(i/2-50,r-110,100,46),t.fillStyle="#000";for(let a=i/2-44;a<i/2+44;a+=2)s()>.45&&t.fillRect(a,r-106,1.5,32);t.font="9px monospace",t.fillText("4 006381 "+(1e5+e*1111),i/2,r-68);for(let a of[0,r-16]){let l=t.createLinearGradient(0,a,0,a+16);l.addColorStop(0,"#9aa0a8"),l.addColorStop(.5,"#f2f4f7"),l.addColorStop(1,"#8a9098"),t.fillStyle=l,t.fillRect(0,a,i,16),t.fillStyle="rgba(0,0,0,0.22)";for(let c=0;c<i;c+=5)t.fillRect(c,a+2,2,12)}}).tex}function t0(n=.1,e=.16,t=.035){let i=new xe(n,e,t,6,12,1),r=i.attributes.position,s=new k,o=e*.045;for(let a=0;a<r.count;a++){s.fromBufferAttribute(r,a);let l=Math.abs(s.y)/(e/2),c=Math.abs(s.x)/(n/2),h=Math.sign(s.z)||1,f=Math.cos(Math.min(1,c)*Math.PI/2)**.5*Math.cos(Math.min(1,l)*Math.PI/2)**.35;Math.abs(s.y)>e/2-o&&(f=.04),s.z=h*(t/2)*Math.max(.04,f),r.setXYZ(a,s.x,s.y,s.z)}return i.computeVertexNormals(),i}var hc=null;function vx(){return hc||(hc=[],_a.forEach((n,e)=>{let t=new vt({map:rw(n,e),roughness:.28,metalness:.25});for(let i=0;i<fc;i++){let r=new vt({map:iw(n,e,i),roughness:.26,metalness:.22});hc.push({set:e,variant:i,mats:[t,t,t,t,r,t]})}}),hc)}function _x(n,e=!1){let t=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),r=new Set(Object.keys(n[0].morphAttributes)),s={},o={},a=n[0].morphTargetsRelative,l=new Fn;l.morphTargetsRelative=a;let c=0;for(let h=0;h<n.length;++h){let f=n[h],u=0,d=0;if(t!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let g in f.attributes){if(!i.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+g+'" attribute exists among all geometries, or in none of them.'),null;s[g]===void 0&&(s[g]=[]),s[g].push(f.attributes[g]),u++}if(u!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let g in f.morphAttributes){if(!r.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(f.morphAttributes[g].length!==n[0].morphAttributes[g].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+g+'" morph attribute.'),null;o[g]===void 0&&(o[g]=[]),o[g].push(f.morphAttributes[g]),d++}if(d!==r.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let g;if(t)g=f.index.count;else if(f.attributes.position!==void 0)g=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,g,h),c+=g}}if(t){let h=0,f=[];for(let u=0;u<n.length;++u){let d=n[u].index;for(let g=0;g<d.count;++g)f.push(d.getX(g)+h);h+=n[u].attributes.position.count}l.setIndex(f)}for(let h in s){let f=Mx(s[h]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,f)}for(let h in o){let f=o[h][0].length;if(f!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let u=0;u<f;++u){let d=[];for(let x=0;x<o[h].length;++x)d.push(o[h][x][u]);let g=Mx(d);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}}return l}function Mx(n){let e,t,i,r=-1,s=0;for(let c=0;c<n.length;++c){let h=n[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=h.gpuType),r!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=h.count*t}let o=new e(s),a=new Mi(o,t,i),l=0;for(let c=0;c<n.length;++c){let h=n[c];if(h.isInterleavedBufferAttribute){let f=l/t;for(let u=0,d=h.count;u<d;u++)for(let g=0;g<t;g++){let x=h.getComponent(u,g);a.setComponent(u+f,g,x)}}else o.set(h.array,l);l+=h.count*t}return r!==void 0&&(a.gpuType=r),a}var bx=["position","normal","uv"];function sw(n){for(let e=n;e;e=e.parent)if(!e.visible)return!1;return!0}function Sx(n,e){let t=new Map,i=[];for(let r of n)r.updateMatrixWorld(!0),r.traverse(s=>{if(!s.isMesh||s.isInstancedMesh||Array.isArray(s.material)||!sw(s))return;let o=s.geometry;if(!bx.every(c=>o.attributes[c]))return;let a=o.index?o.toNonIndexed():o.clone();for(let c of Object.keys(a.attributes))bx.includes(c)||a.deleteAttribute(c);if(a.morphAttributes={},a.clearGroups(),a.applyMatrix4(s.matrixWorld),s.matrixWorld.determinant()<0)return;let l=s.material.uuid;t.has(l)||t.set(l,{mat:s.material,geos:[],order:s.renderOrder}),t.get(l).geos.push(a),i.push(s)});for(let r of i){if(r.children.some(s=>!i.includes(s))){r.material=r.material.clone(),r.material.visible=!1,r.raycast=()=>{};continue}r.parent?.remove(r)}for(let{mat:r,geos:s,order:o}of t.values()){let a=_x(s,!1);if(!a)continue;a.computeBoundingSphere();let l=new ye(a,r);l.renderOrder=o,l.matrixAutoUpdate=!1,l.raycast=()=>{};let c=r.isMeshBasicMaterial||r.transparent;l.castShadow=!c&&!(r.emissiveIntensity>1)&&!r.userData.noShadow,l.receiveShadow=!c,r.transparent&&(l.userData.noAO=!0),e.add(l)}}var Pr=Ue.maxX-Ue.minX,Lr=Ue.maxZ-Ue.minZ,Ke=null;function ow(){let n=ux([Pr/2.4,Lr/2.4]),e=Jp(tc.wall,5,[Pr/4,1]),t=Jp("#f2dcc2",6,[Lr/4,1]),i=dx([Pr/.6,Lr/.6]),r=au("#b9824f",3,[1,1]),s=au("#6e4a32",8,[Pr/12,1]),o=au("#6e4a32",9,[Lr/12,1]);return{floor:Ge(16777215,{map:n.map,bumpMap:n.bumpMap,bumpScale:1.2,roughness:.42,envMapIntensity:.35}),wallBack:Ge(16777215,{map:e.map,bumpMap:e.bumpMap,bumpScale:.6,roughness:.9}),wallSide:Ge(16777215,{map:t.map,bumpMap:t.bumpMap,bumpScale:.6,roughness:.9}),wainBack:Ge(16777215,{map:s.map,bumpMap:s.bumpMap,bumpScale:1,roughness:.55}),wainSide:Ge(16777215,{map:o.map,bumpMap:o.bumpMap,bumpScale:1,roughness:.55}),ceiling:Ge(16777215,{map:i.map,bumpMap:i.bumpMap,bumpScale:.8,roughness:.95}),oak:Ge(16777215,{map:r.map,bumpMap:r.bumpMap,bumpScale:1,roughness:.5}),steel:xi(12041671,.35),darkSteel:xi(5068130,.45),chrome:xi(15265010,.15),gold:xi(14856508,.3),rubber:Ge(2763312,{roughness:.9}),trim:Ge(3877924,{roughness:.6}),crown:Ge(16052198,{roughness:.8}),peg:Ge(16777215,{map:px(),roughness:.8}),lampFrame:(()=>{let l=xi(13225686,.4).clone();return l.userData.noShadow=!0,l})(),lightPanel:new vt({color:16777215,emissive:16774884,emissiveIntensity:1.6,roughness:1}),glass:new jo({color:14677247,roughness:.05,metalness:0,transmission:0,transparent:!0,opacity:.22,depthWrite:!1})}}function aw(){return vx().map(n=>n.mats)}function lw(n,e,t){return pn(256,360,(i,r,s)=>{let o=i.createLinearGradient(0,0,0,s);o.addColorStop(0,\`hsl(\${t},70%,62%)\`),o.addColorStop(1,\`hsl(\${(t+60)%360},60%,32%)\`),i.fillStyle=o,i.fillRect(0,0,r,s),i.fillStyle="rgba(20,10,30,0.45)",i.beginPath(),i.ellipse(r/2,s*.55,60,80,0,0,7),i.ellipse(r/2,s*.32,34,32,0,0,7),i.fill(),i.beginPath(),i.moveTo(r/2-40,s*.48),i.quadraticCurveTo(10,s*.25,20,s*.7),i.closePath(),i.moveTo(r/2+40,s*.48),i.quadraticCurveTo(r-10,s*.25,r-20,s*.7),i.closePath(),i.fill(),i.fillStyle="#fff6b0",i.beginPath(),i.arc(r/2-12,s*.32,5,0,7),i.arc(r/2+12,s*.32,5,0,7),i.fill(),i.fillStyle="#fff",i.strokeStyle="#241a30",i.lineWidth=7,i.font='900 42px "Trebuchet MS", sans-serif',i.textAlign="center",i.strokeText(n,r/2,62),i.fillText(n,r/2,62),i.font='800 26px "Trebuchet MS", sans-serif',i.strokeText(e,r/2,s-34),i.fillText(e,r/2,s-34);let a=qn(t);for(let l=0;l<1500;l++)i.fillStyle=\`rgba(255,255,255,\${a()*.06})\`,i.fillRect(a()*r,a()*s,2,2)}).tex}function cw(n,e){return pn(512,64,(t,i,r)=>{let s=t.createLinearGradient(0,0,0,r);s.addColorStop(0,e),s.addColorStop(1,"#"+new it(e).multiplyScalar(.7).getHexString()),t.fillStyle=s,t.fillRect(0,0,i,r),t.fillStyle="rgba(255,255,255,0.3)",t.fillRect(0,0,i,5),t.fillStyle="#fff",t.font='900 34px "Trebuchet MS", sans-serif',t.textAlign="center",t.textBaseline="middle",t.shadowColor="rgba(0,0,0,0.35)",t.shadowOffsetY=2,t.shadowBlur=3,t.fillText(n,i/2,r/2+2)}).tex}var Rx=null;function hw(){return _a.map((n,e)=>({strip:Ge(16777215,{map:mx(n.c2,e*7+1),roughness:.4}),sign:Ge(16777215,{map:cw(n.name.toUpperCase(),n.c2),roughness:.45})}))}var Cx=.1,i0=.16,cu=.035,Ex=20,uo=10,lu=5,uc=.42,po=t0(Cx,i0,cu),mo=null;function go(n=0){return mo[n%mo.length]}function fw(n){let e=new Ye,t=2.55,i=.6,r=lu*uc+.25,s=Rx[n%_a.length];te(new xe(t,.1,i),Ke.darkSteel,[0,.05,0],.01,e);for(let l of[-t/2,t/2])te(new xe(.05,r+.1,.05),Ke.steel,[l,(r+.1)/2,-i/2+.03],.01,e),te(new xe(.04,r,i),Ke.steel,[l,r/2,0],.01,e);te(new xe(t,r,.03),Ke.peg,[0,r/2,-i/2],.01,e);for(let l=0;l<=lu;l++)if(te(new xe(t-.04,.025,i-.04),Ke.steel,[0,.09+l*uc,0],.008,e),l<lu){te(new xe(t-.04,.045,.012),Ke.steel,[0,.075+l*uc,i/2-.016],0,e);let c=new ye(new ln(t-.04,.045),s.strip);c.position.set(0,.075+l*uc,i/2-.009),e.add(c)}te(new xe(t+.06,.26,.05),Ke.steel,[0,r+.2,-i/2+.06],.012,e);let o=new ye(new ln(t+.04,.24),s.sign);o.position.set(0,r+.2,-i/2+.0855),e.add(o);let a=new ye(new xe(t,r,i+.3),new Xt);return a.visible=!1,a.position.set(0,r/2,.15),a.userData={kind:"shelf",idx:n},e.add(a),{group:e,hit:a,stacks:[]}}var s0=.048,Px=(uo-1)*s0+cu,uw=.6,dw=uw/2-.06-(uo-1)*s0-cu/2,r0=null;function pw(n){let e=_a[Math.floor(n/fc)],{tex:t}=pn(128,32,(a,l,c)=>{let h=a.createLinearGradient(0,0,0,c);h.addColorStop(0,e.c2),h.addColorStop(.5,e.c3),h.addColorStop(1,e.c2),a.fillStyle=h,a.fillRect(0,0,l,c),a.fillStyle="rgba(255,255,255,0.3)",a.fillRect(0,0,l,4),a.fillRect(0,c-4,l,4),a.fillStyle="rgba(20,10,30,0.55)";for(let f=1;f<uo;f++)a.fillRect(f/uo*l-1,0,2,c)}),i=new vt({map:t,roughness:.3,metalness:.2}),r=new vt({color:new it(e.c2),roughness:.35,metalness:.2}),[,,,,s,o]=mo[n];return[i,i,r,r,s,o]}function mw(n,e){let t=new xe(Cx,i0,Px),i=mo.map(()=>0),r=qn(50);for(let s of e){let o=s.idx%_a.length;for(let a=lu-1;a>=0;a--)for(let l=0;l<Ex;l++){let c=o*fc+Math.floor(r()*7)%fc;s.stacks.push({mi:c,i:i[c]++,x:(l-(Ex-1)/2)*.118,y:.1+a*uc+i0/2+.005,n:-1,yaw:(r()-.5)*.08,tilt:-.03-r()*.03})}}r0=mo.map((s,o)=>{let a=new nr(t,pw(o),Math.max(1,i[o]));return a.castShadow=!0,a.receiveShadow=!0,n.add(a),a});for(let s of e)s.cap=ua(ct,s.idx),s.shown=-1,o0(s,s.cap);for(let s of r0)s.computeBoundingSphere()}var n0=new wt,wx=new k,Tx=new mi,Ax=new k,gw=new Ci;function o0(n,e){if(n.shown===e)return;n.shown=e;let t=e<=0?1e3:Math.min(999,Math.floor((1-e/n.cap)*1e3));n.stacks.forEach((i,r)=>{let s=uo-Math.max(0,Math.min(uo,t-r*uo));if(s===i.n)return;if(i.n=s,s===0)n0.makeScale(0,0,0);else{let a=(s-1)*s0+cu;wx.set(i.x,i.y,dw+a/2),Tx.setFromEuler(gw.set(i.tilt,i.yaw,0)),Ax.set(1,1,a/Px),n0.compose(wx,Tx,Ax).premultiply(n.group.matrixWorld)}let o=r0[i.mi];o.setMatrixAt(i.i,n0),o.instanceMatrix.needsUpdate=!0})}function xw(n,e,t,i,r){let s=Ge(16777215,{map:jp(i,r),roughness:.95}),o=Ge(16777215,{map:jp(i+1),roughness:.95});return new ye(new xe(n,e,t),[s,s,o,o,s,s])}function yw(n=1){let e=new Ye;te(new pt(.22,.17,.4,20),Ge(12870719,{roughness:.8}),[0,.2,0],.015,e),te(new pt(.2,.2,.03,20),Ge(4863014,{roughness:1}),[0,.39,0],0,e);let t=Ge(4165450,{roughness:.55,side:Rn}),i=Ge(3042874,{roughness:.55,side:Rn}),r=qn(Math.floor(n*100));for(let s=0;s<11;s++){let o=new Ye;o.position.y=.38,o.rotation.set(.35+r()*.55,s/11*Math.PI*2+r()*.4,0,"YXZ");let a=new ye(new Ft(.16,10,6),s%2?t:i);a.scale.set(.55,.12,1.6),a.position.set(0,.32+r()*.25,0),a.rotation.x=.8,o.add(a),te(new pt(.008,.01,.45,5),i,[0,.18,0],0,o),e.add(o)}return e.scale.setScalar(n),e}function vw(){let n=new Ye;te(new xe(1.25,.06,.62),Ke.lampFrame,[0,0,0],.01,n);let e=new ye(new xe(1.15,.02,.52),Ke.lightPanel);return e.position.y=-.035,n.add(e),n}var Ni=10,Mw=6,_w=5;function bw(n){let e=ve.createElement("canvas");e.width=Pr*Ni,e.height=Lr*Ni;let t=e.getContext("2d"),i=o=>(o-Ue.minX)*Ni,r=o=>(o-Ue.minZ)*Ni;t.fillStyle="rgb(92,92,92)",t.fillRect(0,0,e.width,e.height),t.globalCompositeOperation="lighter";for(let[o,a]of n){let l=3.4*Ni,c=t.createRadialGradient(i(o),r(a),0,i(o),r(a),l);c.addColorStop(0,"rgba(85,85,85,1)"),c.addColorStop(.35,"rgba(45,45,45,1)"),c.addColorStop(1,"rgba(0,0,0,1)"),t.fillStyle=c,t.fillRect(i(o)-l,r(a)-l,2*l,2*l)}t.globalCompositeOperation="multiply",t.filter=\`blur(\${Math.round(.35*Ni)}px)\`,t.fillStyle="rgb(120,120,120)";for(let[o,a]of Jf)t.fillRect(i(o-1.42),r(a-.42),2.84*Ni,.84*Ni);t.filter=\`blur(\${Math.round(.12*Ni)}px)\`,t.fillStyle="rgb(90,90,90)";for(let[o,a]of Jf)t.fillRect(i(o-1.3),r(a-.33),2.6*Ni,.66*Ni);t.filter=\`blur(\${Math.round(.5*Ni)}px)\`,t.lineWidth=.9*Ni,t.strokeStyle="rgb(150,150,150)",t.strokeRect(0,0,e.width,e.height),t.filter="none",t.globalCompositeOperation="source-over";let s=new ir(e);return s.colorSpace=ar,s.flipY=!1,s.anisotropy=8,s}function Sw(n,e){n.onBeforeCompile=t=>{t.uniforms.shadeMap={value:e},t.vertexShader=t.vertexShader.replace("#include <common>",\`#include <common>
varying vec2 vShadeUv;\`).replace("#include <begin_vertex>",\`#include <begin_vertex>
  vShadeUv = ((modelMatrix * vec4(transformed, 1.0)).xz - vec2(\${Ue.minX.toFixed(1)}, \${Ue.minZ.toFixed(1)})) / vec2(\${Pr.toFixed(1)}, \${Lr.toFixed(1)});\`),t.fragmentShader=t.fragmentShader.replace("#include <common>",\`#include <common>
varying vec2 vShadeUv;
uniform sampler2D shadeMap;\`).replace("#include <tonemapping_fragment>",\`gl_FragColor.rgb *= texture2D(shadeMap, vShadeUv).r * 2.0;
#include <tonemapping_fragment>\`)},n.customProgramCacheKey=()=>"floorShade"}function ks(n,e,t,i){return{minX:n-t,maxX:n+t,minZ:e-i,maxZ:e+i}}function Lx(n){Ke=ow(),mo=aw(),Rx=hw();let e=[],t=[],i=[],r=F=>(n.add(F),i.push(F),F),s=new ye(new ln(Pr,Lr),Ke.floor);s.rotation.x=-Math.PI/2,s.position.set((Ue.minX+Ue.maxX)/2,0,(Ue.minZ+Ue.maxZ)/2),s.receiveShadow=!0,n.add(s);let o=new ye(new ln(Pr,Lr),Ke.ceiling);o.rotation.x=Math.PI/2,o.position.set(s.position.x,Ue.h,s.position.z),n.add(o);let a=1.05,l=(Ue.minX+Ue.maxX)/2,c=(Ue.minZ+Ue.maxZ)/2,h=[[Pr,[l,0,Ue.minZ],0,Ke.wallBack,Ke.wainBack],[Pr,[l,0,Ue.maxZ],Math.PI,Ke.wallBack,Ke.wainBack],[Lr,[Ue.minX,0,c],Math.PI/2,Ke.wallSide,Ke.wainSide],[Lr,[Ue.maxX,0,c],-Math.PI/2,Ke.wallSide,Ke.wainSide]];for(let[F,de,Q,Se,we]of h){let $e=new Ye;$e.position.set(...de),$e.rotation.y=Q,n.add($e);let D=new ye(new ln(F,Ue.h-a),Se);D.position.y=a+(Ue.h-a)/2,D.receiveShadow=!0,$e.add(D);let xt=new ye(new xe(F,a,.04),we);xt.position.set(0,a/2,.02),xt.receiveShadow=!0,$e.add(xt),te(new xe(F,.06,.07),Ke.oak,[0,a,.035],0,$e),te(new xe(F,.12,.06),Ke.trim,[0,.06,.05],0,$e),te(new xe(F,.1,.08),Ke.crown,[0,Ue.h-.05,.04],0,$e);for(let rt=-F/2+.6;rt<F/2-.3;rt+=1.2)te(new xe(.03,a-.25,.015),Ke.oak,[rt,a/2+.03,.05],0,$e);$e.traverse(rt=>{rt.raycast=()=>{}}),i.push($e)}let f=[];for(let F=Ue.minX+3;F<Ue.maxX;F+=Mw)for(let de=Ue.minZ+2.5;de<Ue.maxZ;de+=_w){let Q=vw();Q.position.set(F,Ue.h-.03,de),r(Q),f.push([F,de])}Sw(Ke.floor,bw(f));let u=[["ERWACHEN","Jetzt neu!",20,[Ue.minX+.03,2.6,8],Math.PI/2],["SCHATTEN-","REICH bald!",260,[Ue.maxX-.03,2.6,8],-Math.PI/2],["GOD PACK","1 zu 1.000",40,[Ue.maxX-.03,2.6,22],-Math.PI/2],["FOILS!","1 zu 6",180,[-8,2.5,Ue.maxZ-.03],Math.PI],["MYTHIC","Jagd!",320,[8,2.5,Ue.maxZ-.03],Math.PI]];for(let[F,de,Q,Se,we]of u){let $e=new Ye;$e.position.set(...Se),$e.rotation.y=we,n.add($e),te(new xe(1.2,1.65,.03),Ge(2959918,{roughness:.4}),[0,0,0],0,$e);let D=new ye(new ln(1.1,1.55),Ge(16777215,{map:lw(F,de,Q),roughness:.35}));D.position.z=.02,$e.add(D)}let d=new Xt({map:xx()});for(let F of[-20,-6.5,6.5,20]){let de=new Ye;de.position.set(F,2.05,Ue.maxZ-.02),de.rotation.y=Math.PI,n.add(de);let Q=new ye(new ln(3.2,1.7),d);Q.position.z=-.01,de.add(Q),te(new xe(3.4,.12,.14),Ke.darkSteel,[0,.9,.05],.01,de),te(new xe(3.4,.16,.3),Ke.darkSteel,[0,-.9,.1],.01,de);for(let we of[-1.65,0,1.65])te(new xe(.1,1.8,.14),Ke.darkSteel,[we,0,.05],.01,de);let Se=new ye(new ln(3.2,1.7),Ke.glass);Se.position.z=.03,de.add(Se)}{let F=new Ye;F.position.set(Cs.x,0,Cs.z),F.rotation.y=Math.PI,n.add(F);let de=new ye(new ln(2,2.6),d);de.position.set(0,1.3,-.01),F.add(de);for(let we of[-1.05,0,1.05])te(new xe(.1,2.7,.14),Ke.darkSteel,[we,1.35,.05],.01,F);te(new xe(2.2,.12,.14),Ke.darkSteel,[0,2.66,.05],.01,F);for(let we of[-.15,.15])te(new pt(.02,.02,.6,8),Ke.chrome,[we,1.1,.16],0,F);let Q=new ye(new ln(2,2.6),Ke.glass);Q.position.set(0,1.3,.03),F.add(Q);let Se=new ye(new xe(2.2,.015,1.2),Ge(5916480,{roughness:1}));Se.position.set(0,.008,-.8),Se.receiveShadow=!0,F.add(Se)}let g=[];Jf.forEach(([F,de,Q],Se)=>{let we=fw(Se);we.group.position.set(F,0,de),we.group.rotation.y=Q,n.add(we.group),we.group.updateMatrixWorld(!0),we.front=new k(0,0,.95).applyMatrix4(we.group.matrixWorld),we.idx=Se,e.push(we.hit),t.push(ks(F,de,1.35,.32)),i.push(we.group),g.push(we)}),mw(n,g);for(let F of Dp)for(let de of[-1,1]){let Q=new Di(1.4,.5,{bg:"#ffe066"});Q.set(\`Reihe \${F.name}\${de<0?"L":"R"}\`),Q.sprite.position.set(de*Z1,3.3,F.faces.length===1?F.z+.6:F.z),n.add(Q.sprite)}let x=new Ye;x.position.set(sn.x,0,sn.z),x.rotation.y=sn.ry,n.add(x);let p=sn.r,m=.9,v=3,_=.95,M=xi(9082019,.42);M.side=Rn;let T=new vt({color:2896704,roughness:.7,metalness:.4,emissive:1058332,emissiveIntensity:1,side:_n}),w=(F,de,Q=0,Se=Math.PI*2,we=M,$e=p)=>{let D=new ye(new pt($e,$e,de-F,64,1,!0,Q,Se),we);return D.position.y=(F+de)/2,x.add(D),D};w(0,m),w(v,Ue.h+.2),w(m,v,_,Math.PI*2-2*_),w(0,Ue.h+.2,0,Math.PI*2,T,p-.06);for(let F of[.08,m-.04,v+.04,4.2,Ue.h-.1]){let de=te(new Yn(p+.02,.05,8,64),Ke.darkSteel,[0,F,0],0,x);de.rotation.x=Math.PI/2;for(let Q=0;Q<24;Q++){let Se=Q/24*Math.PI*2;F>m-.1&&F<v+.1&&Math.abs(Math.atan2(Math.sin(Se),Math.cos(Se)))<_||te(new Ft(.03,6,4),Ke.chrome,[Math.sin(Se)*(p+.06),F,Math.cos(Se)*(p+.06)],0,x)}}let y=Ge(16777215,{map:e0(),roughness:.5,side:Rn}),S=new ye(new pt(p+.25,p+.02,.14,48,1,!1,-_,2*_),y);S.position.y=m-.02,x.add(S);let P=new ye(new pt(p+.05,p+.05,.1,48,1,!0,-_,2*_),y);P.position.y=v+.05,x.add(P);let A=new vt({color:0,emissive:8257456,emissiveIntensity:1.2}),L=new ye(new br(p-.1,48),A);L.rotation.x=-Math.PI/2,L.position.y=.15,x.add(L);let O=Math.hypot(p*1.5,m-.2),{tex:V}=pn(64,256,(F,de,Q)=>{F.fillStyle="#0d1f17",F.fillRect(0,0,de,Q);for(let Se=0;Se<Q;Se+=32)F.fillStyle="rgba(125,255,176,.55)",F.fillRect(0,Se,de,6)});V.wrapT=oi,V.repeat.set(1,3);let N=new vt({color:2240552,map:V,emissive:16777215,emissiveMap:V,emissiveIntensity:.9,roughness:.4,metalness:.5}),X=new ye(new ln(2*p*Math.sin(_)+.2,O),N);X.position.set(0,(m+.2)/2,p*.1),X.rotation.x=-Math.PI/2-Math.atan2(m-.2,p*1.5),x.add(X);let j=new Gi(8257456,6,7,1.5);j.position.set(0,1.4,.4),x.add(j);let q=te(new pt(p+.3,p+.3,.12,64),Ke.darkSteel,[0,Ue.h-.06,0],0,x);q.userData.noAO=!0;let Me=new ye(new ln(5.6,1.8),Ge(16777215,{map:e0(),roughness:.6}));Me.rotation.x=-Math.PI/2,Me.position.set(0,.006,p+1.1),Me.receiveShadow=!0,x.add(Me);let Z=new Di(3,.9,{bg:"#fff0b3"});Z.sprite.position.set(0,3.65,p+.4),x.add(Z.sprite),Z.set("SCHACHT  $");let ie=new ye(new xe(2*p,v-.2,1.4),new Xt);ie.visible=!1,ie.position.set(0,(v+.2)/2,p+.2),ie.userData={kind:"chute"},x.add(ie),e.push(ie),t.push(ks(sn.x,sn.z,p+.1,p+.1)),x.updateMatrixWorld(!0);let ae=new k(0,1.6,p*.35).applyMatrix4(x.matrixWorld),Ie={},z=(F,de,Q,Se=.8,we=1.2,$e=.8)=>{let D=Ie[F]||(Ie[F]={id:F,objs:[],hits:[],colliders:[]});D.objs.push(de),Q&&(Q.decor=F,t.push(Q),D.colliders.push(Q));let xt=new ye(new xe(Se*2,we*2,$e*2),new Xt);xt.visible=!1,xt.position.y=we,xt.userData={kind:"decor",id:F},de.add(xt),D.hits.push(xt)},C=new Ye;C.position.set(Ps.x,0,Ps.z),C.rotation.y=Ps.ry,n.add(C),te(En(.62,1,.45,.05),yi(3108784,.35),[0,.52,0],.02,C),te(new xe(.66,.05,.5),Ke.darkSteel,[0,.025,0],0,C),te(new xe(.3,.03,.02),Ke.rubber,[0,.7,.23],0,C);let H=te(En(.9,.6,.1,.03),yi(1842210,.3),[0,1.35,.02],.02,C);H.rotation.x=-.25;let{tex:G}=pn(256,160,(F,de,Q)=>{let Se=F.createLinearGradient(0,0,0,Q);Se.addColorStop(0,"#1f7a64"),Se.addColorStop(1,"#114a3d"),F.fillStyle=Se,F.fillRect(0,0,de,Q),F.fillStyle="rgba(255,255,255,0.05)";for(let we=0;we<Q;we+=4)F.fillRect(0,we,de,1);F.fillStyle="#b6ffe9",F.font='900 40px "Trebuchet MS", sans-serif',F.textAlign="center",F.fillText("UPGRADES",de/2,70),F.font='700 24px "Trebuchet MS", sans-serif',F.fillText("klicken oder [U]",de/2,115)}),$=new ye(new ln(.8,.5),new vt({map:G,emissive:16777215,emissiveMap:G,emissiveIntensity:.9,roughness:.15}));$.position.z=.051,H.add($);let W=new ye(new xe(1,2,.8),new Xt);W.visible=!1,W.position.y=1,W.userData={kind:"terminal"},C.add(W),e.push(W),z("terminal",C,ks(Ps.x,Ps.z,.5,.5),.5,1,.45),Ie.terminal.useHit=W;{let{x:F,z:de}=Cr.counter,Q=new Ye;Q.position.set(F,0,de),n.add(Q),te(En(3,.95,.8,.03),Ke.oak,[0,.475,0],.02,Q),te(En(3.1,.05,.9,.02),Ge(2959918,{roughness:.25}),[0,.975,0],.012,Q),te(En(.45,.14,.4,.03),yi(2829107,.4),[-.7,1.07,0],.012,Q);let Se=te(En(.38,.24,.04,.015),yi(2829107,.4),[-.7,1.3,-.1],.01,Q);Se.rotation.x=.3;let we=new ye(new ln(.32,.18),new vt({color:666138,emissive:4063136,emissiveIntensity:.35}));we.position.z=-.021,we.rotation.y=Math.PI,Se.add(we),te(En(.1,.16,.06,.015),yi(4013384,.4),[-.2,1.08,.2],.008,Q);for(let $e=0;$e<5;$e++){let D=new ye(po,go($e*3));D.position.set(.4+$e*.13,1.08,-.15),D.rotation.set(.15,Math.PI,0),Q.add(D)}z("counter",Q,ks(F,de,1.6,.5),1.55,.6,.45)}{let{x:F,z:de}=Cr.showcase,Q=new Ye;Q.position.set(F,0,de),Q.rotation.y=Math.PI,n.add(Q),te(En(2.2,.75,.7,.03),Ke.oak,[0,.375,0],.02,Q),te(new xe(2.1,.02,.6),Ge(2168109,{roughness:.9}),[0,.76,0],0,Q);let Se=qn(31),we=D=>Ge(new it().setHSL(D,.7,.55).getHex(),{metalness:.9,roughness:.15});for(let D=0;D<9;D++){let xt=te(new xe(.13,.004,.18),we(Se()),[-.9+D*.22,.79,(Se()-.5)*.15],.004,Q);xt.rotation.y=(Se()-.5)*.2,xt.rotation.x=-.2}let $e=new ye(new xe(2.2,.45,.7),Ke.glass);$e.position.y=.98,Q.add($e);for(let[D,xt]of[[-1.1,-.35],[1.1,-.35],[-1.1,.35],[1.1,.35]])te(new xe(.03,.45,.03),Ke.chrome,[D,.98,xt],0,Q);te(new xe(2.23,.025,.73),Ke.chrome,[0,1.21,0],0,Q),z("showcase",Q,ks(F,de,1.2,.45),1.15,.65,.4)}Cr.boxes.forEach(([F,de,Q,Se,we,$e,D],xt)=>{let rt=xw(Se,we,$e,xt*3+1,D);rt.position.set(F,Q+we/2,de),rt.rotation.y=(xt%3-1)*.15,n.add(rt);let Ht=Y1(F);if(Q){Ie[Ht].objs.push(rt);return}let Ce=new Ye;Ce.position.set(F,0,de),n.add(Ce),Ce.add(rt),rt.position.set(0,we/2,0),z(Ht,Ce,ks(F,de,Se/2+.1,$e/2+.1),Se/2+.05,(we+.45)/2,$e/2+.05)}),Cr.plants.forEach(([F,de,Q],Se)=>{let we=yw(Q);we.position.set(F,0,de),n.add(we),z(\`plant\${Se}\`,we,ks(F,de,.3,.3),.35/Q,.6/Q,.35/Q)});{let F=new Ye;F.position.set(Ue.maxX-.04,3.4,22),F.rotation.y=-Math.PI/2,n.add(F),te(new pt(.28,.28,.05,32),Ge(2959918,{roughness:.3}),[0,0,.02],0,F).rotation.x=Math.PI/2,te(new pt(.25,.25,.01,32),Ge(16447214,{roughness:.5}),[0,0,.05],0,F).rotation.x=Math.PI/2;for(let de=0;de<12;de++){let Q=de/12*Math.PI*2;te(new xe(.015,.04,.005),Ge(2959918),[Math.sin(Q)*.21,Math.cos(Q)*.21,.058],0,F).rotation.z=-Q}te(new xe(.015,.13,.005),Ge(2959918),[.04,.045,.062],0,F).rotation.z=-.9,te(new xe(.012,.19,.005),Ge(12597547),[-.05,-.07,.065],0,F).rotation.z=2.5}let pe=new Ye;pe.position.set(hr.x,0,hr.z),n.add(pe),te(new xe(.25,2.9,.3),Ke.oak,[-1.25,1.45,0],.015,pe),te(new xe(.25,2.9,.3),Ke.oak,[1.25,1.45,0],.015,pe),te(new xe(2.75,.25,.3),Ke.oak,[0,2.95,0],.015,pe);let Qe=new ye(new ln(2.25,2.85),Ge(2761270,{roughness:1}));Qe.position.set(0,1.42,-.02),pe.add(Qe);for(let F=0;F<6;F++)te(new xe(2.2,.2,.4),Ke.oak,[0,.1+F*.22,.02],0,pe);let be=new Ye;pe.add(be);for(let F=-4;F<=4;F++)te(new pt(.03,.03,2.8,10),Ke.steel,[F*.25,1.4,.12],.008,be);te(new xe(2.3,.07,.05),Ke.steel,[0,2.2,.12],.008,be),te(new xe(2.3,.07,.05),Ke.steel,[0,.6,.12],.008,be);let Ve=te(En(.3,.26,.1,.03),Ke.gold,[0,1.35,.2],.01,be);te(new Yn(.1,.03,10,20,Math.PI),Ke.chrome,[0,.13,0],.008,Ve);let Ae=new Di(1.6,.45,{bg:"#ffe0f0"});Ae.sprite.position.set(0,3.2,.3),pe.add(Ae.sprite);let ee=new ye(new xe(2.4,2.9,.6),new Xt);ee.visible=!1,ee.position.set(0,1.45,.2),ee.userData={kind:"door"},pe.add(ee),e.push(ee);let _e=pn(1024,200,()=>{}),me=new ye(new ln(6.6,1.29),new vt({map:_e.tex,emissive:16777215,emissiveMap:_e.tex,emissiveIntensity:.55,roughness:.3}));me.position.set(hr.x,4.1,hr.z+.1),n.add(me),te(new xe(6.8,1.45,.1),Ge(1842210,{roughness:.4}),[hr.x,4.1,hr.z+.03],.015,n).raycast=()=>{};let Re={value:null,set(F,de){if(F===this.value)return;this.value=F;let Q=_e.canvas.getContext("2d"),Se=1024,we=200;Q.clearRect(0,0,Se,we),Q.fillStyle="#1a1622",Q.fillRect(0,0,Se,we);let $e=Q.createLinearGradient(0,22,0,we-22);$e.addColorStop(0,"#ffe680"),$e.addColorStop(1,"#f2b632"),Q.fillStyle=$e,Q.beginPath(),Q.roundRect(18,18,Se-36,we-36,22),Q.fill(),Q.fillStyle="#241a30",Q.textAlign="center",Q.textBaseline="middle",Q.font='900 92px "Trebuchet MS", sans-serif',Q.fillText(de,Se/2,we/2+4),_e.tex.needsUpdate=!0}};return t.push(ks(hr.x,hr.z+.05,1.4,.3)),n.traverse(F=>{if((F.material===Ke.glass||F.material&&F.material.transparent)&&(F.userData.noAO=!0),!(!F.isMesh||F.isSprite||F.isInstancedMesh)){if(F.userData.outline||F.material===Ke.glass||F.material&&F.material.isMeshBasicMaterial){F.castShadow=!1;return}F===s||F===o||(F.castShadow=!0,F.receiveShadow=!0)}}),Sx(i,n),{hits:e,colliders:t,shelves:g,chute:{group:x,label:Z,glow:A,light:j,mouth:ae,open:0},decor:Ie,door:{group:pe,gate:be,label:Ae},counterSign:Re}}function Ew(){let n=new Ye;te(En(2.5,.07,1.1,.025),Ke.oak,[0,.885,0],.02,n),te(new xe(2.36,.08,.96),Ke.darkSteel,[0,.81,0],0,n);for(let[u,d]of[[-1.15,-.47],[1.15,-.47],[-1.15,.47],[1.15,.47]])te(new xe(.05,.82,.05),Ke.darkSteel,[u,.41,d],.01,n),te(new pt(.035,.035,.02,10),Ke.rubber,[u,.01,d],0,n);te(new xe(2.3,.03,.03),Ke.darkSteel,[0,.15,-.47],0,n),te(new xe(2.3,.03,.03),Ke.darkSteel,[0,.15,.47],0,n),te(new xe(1,.006,.8),Ge(16777215,{map:gx(),roughness:.7}),[-.75,.923,-.05],0,n);let e=new Ye;e.position.set(-.05,.935,.38),e.rotation.y=.5,n.add(e),te(En(.16,.025,.035,.01),yi(15909424),[0,0,0],.006,e),te(new xe(.04,.012,.02),Ke.chrome,[.1,0,0],0,e);let t=mo.map(u=>{let d=new nr(po,u,20);return d.count=0,d.castShadow=!0,n.add(d),d}),i=[];{let u=new wt,d=new mi,g=new Ci,x=new k,p=new k(1,1,1);for(let m=0;m<100;m++){let v=Math.floor(m/12),_=m%12;g.set(-Math.PI/2,0,(Math.random()-.5)*.8),d.setFromEuler(g),x.set(-1+_%4*.17+(Math.random()-.5)*.04,.944+v*.037,-.3+Math.floor(_/4)*.2),u.compose(x,d,p);let M=m*7%t.length,T=t[M],w=i.filter(y=>y[0]===M).length;T.setMatrixAt(w,u),i.push([M,w])}t.forEach(m=>{m.instanceMatrix.needsUpdate=!0,m.frustumCulled=!1})}let r=yi(3843471,.4);te(new xe(.8,.02,.55),r,[.75,.93,.2],.01,n);for(let[u,d,g,x]of[[.75,-.07,.8,.02],[.75,.47,.8,.02],[.36,.2,.02,.55],[1.14,.2,.02,.55]])te(new xe(g,.05,x),r,[u,.955,d],0,n);let s=te(new xe(.3,1,.42),Ge(16513006,{roughness:.6}),[.75,.97,.2],.01,n);s.visible=!1;let o=new Ye;o.position.set(1.55,0,.35),n.add(o),te(new pt(.2,.16,.5,20,1,!0),Ge(6122878,{roughness:.5,metalness:.4,side:Rn}),[0,.25,0],.01,o),te(new Yn(.2,.012,6,24),Ke.darkSteel,[0,.5,0],0,o).rotation.x=Math.PI/2;{let u=qn(77);for(let d=0;d<7;d++){let g=new ye(po,go(d*4));g.scale.set(1,.6,.4),g.position.set((u()-.5)*.18,.43+u()*.06,(u()-.5)*.18),g.rotation.set(u()*3,u()*3,u()*3),o.add(g)}}let a=new ye(new xe(1.6,.6,1.2),new Xt);a.visible=!1,a.position.set(-.45,1.05,0),a.userData={kind:"table"},n.add(a);let l=new ye(new xe(.9,.6,1.2),new Xt);l.visible=!1,l.position.set(.8,1.05,0),l.userData={kind:"tray"},n.add(l);let c=new Di(2.2,.5);c.sprite.position.set(0,2.15,0),n.add(c.sprite);let h=new Di(1.2,.35,{bg:"#d9fff4"});h.sprite.position.set(.8,1.55,.3),n.add(h.sprite);let f=new ye(t0(.22,.34,.07),go(0));return f.castShadow=!0,f.position.set(-.2,1.25,.25),f.visible=!1,n.add(f),a0(n),{group:n,hits:[a,l],pileMeshes:t,pileSlots:i,trayPile:s,label:c,trayLabel:h,openingPack:f,shown:-1}}function ww(){let n=new Ye,e=yi(4281722,.5);te(En(1.9,.8,1,.03),e,[0,.42,0],.02,n),te(new xe(1.8,.06,.9),Ke.rubber,[0,.03,0],0,n);for(let p=0;p<3;p++)te(new xe(.5,.2,.02),yi(5269652,.45),[-.62,.66-p*.23,.505],.006,n),te(new xe(.18,.025,.03),Ke.chrome,[-.62,.7-p*.23,.525],0,n);te(En(2,.06,1.1,.02),Ge(15722972,{roughness:.35}),[0,.86,0],.015,n),te(new pt(.1,.12,.04,20),Ke.darkSteel,[-.15,.91,-.4],.008,n);let t=te(new pt(.018,.018,.5,8),Ke.chrome,[-.15,1.15,-.4],0,n);t.rotation.x=.25;let i=te(new pt(.018,.018,.42,8),Ke.chrome,[-.15,1.42,-.2],0,n);i.rotation.x=-1.1;let r=te(new Jr(.16,.2,20,1,!0),Ge(15116586,{roughness:.3,side:Rn}),[-.15,1.52,.02],.01,n);r.rotation.x=-.5;let s=new ye(new Ft(.05,12,8),new vt({color:16777215,emissive:16773320,emissiveIntensity:3}));s.position.set(0,-.06,0),r.add(s);let o=new Gi(16769704,2.2,2.2,1.6);o.position.set(-.15,1.38,.1),n.add(o);let a=te(new Yn(.16,.022,10,32),Ke.chrome,[-.05,1.15,.05],.008,n);a.rotation.x=-1.1;let l=new ye(new br(.15,24),new jo({color:13627391,roughness:.02,transparent:!0,opacity:.3,clearcoat:1}));a.add(l),te(new pt(.02,.025,.16,8),yi(2829107),[.2,0,0],0,a).rotation.z=Math.PI/2;let c=new Ye;c.position.set(.35,.95,.15),n.add(c),te(new Ft(.05,12,8),Ge(8014378,{roughness:.4}),[0,.32,0],.008,c),te(new pt(.025,.035,.2,10),Ge(8014378,{roughness:.4}),[0,.2,0],.008,c),te(new xe(.16,.05,.1),Ke.darkSteel,[0,.07,0],.008,c),te(new xe(.15,.015,.09),Ge(12597547,{roughness:.9}),[0,.04,0],0,c),te(new xe(.2,.025,.14),Ke.darkSteel,[.3,.9,-.25],.006,n);let h=te(new xe(.3,1,.42),Ge(16513006,{roughness:.6}),[-.55,.92,.15],.01,n);h.visible=!1,te(new xe(.6,.03,.55),yi(14263584,.4),[.65,.905,.2],.01,n);let f=te(new xe(.3,1,.42),Ge(14218704,{roughness:.45}),[.65,.95,.2],.01,n);f.visible=!1;let u=new ye(new xe(1.25,.8,1.2),new Xt);u.visible=!1,u.position.set(-.35,1.1,0),u.userData={kind:"grading"},n.add(u);let d=new ye(new xe(.75,.8,1.2),new Xt);d.visible=!1,d.position.set(.65,1.1,0),d.userData={kind:"graded"},n.add(d);let g=new Di(2.2,.5,{bg:"#e3e8ff"});g.sprite.position.set(0,2.15,0),n.add(g.sprite);let x=new Di(1.3,.35,{bg:"#eaffe0"});return x.sprite.position.set(.65,1.55,.3),n.add(x.sprite),a0(n),{group:n,hits:[u,d],inPile:h,outPile:f,label:g,outLabel:x,stamp:c,lens:a}}function a0(n){n.traverse(e=>{if(!(!e.isMesh||e.isSprite)){if(e.material&&(e.material.transparent||e.material.isMeshBasicMaterial)){e.userData.noAO=!0;return}e.castShadow=!0,e.receiveShadow=!0}})}function Ix(n){return n==="table"?Ew():n==="collector"?Tw():ww()}function Tw(){let n=new Ye;te(new xe(2.2,.12,1.6),Ke.oak,[0,.06,0],.01,n);let e=Ke.darkSteel;te(new xe(2,.05,1.4),e,[0,.15,0],0,n);let t=.85;for(let[a,l,c,h]of[[0,-.7,2,.04],[0,.7,2,.04],[-1,0,.04,1.4],[1,0,.04,1.4]]){te(new xe(c,.05,h),e,[a,.15+t,l],0,n);let f=Math.round(Math.max(c,h)/.2);for(let u=0;u<=f;u++){let d=-.5+u/f;te(new xe(.025,t,.025),xi(13225686,.35),[a+(c>h?d*c:0),.15+t/2,l+(h>c?d*h:0)],0,n)}}for(let[a,l,c]of[[-1.05,0,Math.PI/2],[1.05,0,-Math.PI/2],[.6,.75,0]]){let h=te(new xe(.5,.3,.05),Ge(15909424,{roughness:.4}),[a,.6,l],.01,n);h.rotation.y=c}let i=new Ye;i.position.y=.18,n.add(i);let r=qn(31);for(let a=0;a<70;a++){let l=new ye(po,go(a));l.position.set(-.85+r()*1.7,r()*.8,-.55+r()*1.1),l.rotation.set(r()*3,r()*3,r()*3),l.castShadow=!0,i.add(l)}i.scale.y=.01,i.visible=!1;let s=new ye(new xe(2.2,1.2,1.6),new Xt);s.visible=!1,s.position.y=.6,s.userData={kind:"collector"},n.add(s);let o=new Di(2.2,.5,{bg:"#ffe9c7"});return o.sprite.position.set(0,1.9,0),n.add(o.sprite),a0(n),{group:n,hits:[s],fill:i,label:o}}function kx(n,e){let t=new Ye,i=new Xt({color:8313175,transparent:!0,opacity:.4,depthWrite:!1}),r=new Xt({color:16735581,transparent:!0,opacity:.4,depthWrite:!1}),s=new ye(new xe(n,.9,e),i);s.position.y=.45,t.add(s);let o=new ye(new ln(n+2,e+2),new Xt({color:16777215,transparent:!0,opacity:.18,depthWrite:!1}));o.rotation.x=-Math.PI/2,o.position.y=.02,t.add(o);let a=new ye(new Jr(.25,.5,3),i);return a.rotation.x=Math.PI/2,a.position.set(0,.05,e/2+.55),t.add(a),t.traverse(l=>{l.raycast=()=>{},l.renderOrder=5}),t.setValid=l=>{s.material=l?i:r,a.material=s.material},t}function Dx(n,e){let t=Math.min(e,n.pileSlots.length);if(t===n.shown)return;n.shown=t;let i=n.pileMeshes.map(()=>0);for(let r=0;r<t;r++)i[n.pileSlots[r][0]]++;n.pileMeshes.forEach((r,s)=>{r.count=i[s],r.visible=i[s]>0})}function hu(n,e){if(e<=0){n.visible=!1;return}n.visible=!0;let t=Math.min(.5,.004+e*.0012);n.scale.y=t,n.position.y=.92+t/2+.03}var Ir=.5,Vt=Math.round((Ue.maxX-Ue.minX)/Ir),ur=Math.round((Ue.maxZ-Ue.minZ)/Ir),fu=.3,uu=class{constructor(){this.blocked=new Uint8Array(Vt*ur),this.cache=new Map}rebuild(e){this.blocked.fill(0);for(let t=0;t<ur;t++)for(let i=0;i<Vt;i++)(i===0||t===0||i===Vt-1||t===ur-1)&&(this.blocked[t*Vt+i]=1);for(let t of e){let i=Math.max(0,Math.floor((t.minX-fu-Ue.minX)/Ir)),r=Math.min(Vt-1,Math.floor((t.maxX+fu-Ue.minX)/Ir)),s=Math.max(0,Math.floor((t.minZ-fu-Ue.minZ)/Ir)),o=Math.min(ur-1,Math.floor((t.maxZ+fu-Ue.minZ)/Ir));for(let a=s;a<=o;a++)for(let l=i;l<=r;l++)this.blocked[a*Vt+l]=1}this.cache.clear()}cellOf(e,t){let i=Math.max(0,Math.min(Vt-1,Math.floor((e-Ue.minX)/Ir)));return Math.max(0,Math.min(ur-1,Math.floor((t-Ue.minZ)/Ir)))*Vt+i}center(e){return{x:Ue.minX+(e%Vt+.5)*Ir,z:Ue.minZ+(Math.floor(e/Vt)+.5)*Ir}}nearestFree(e){if(!this.blocked[e])return e;let t=new Uint8Array(Vt*ur),i=[e];t[e]=1;for(let r=0;r<i.length;r++){let s=i[r];if(!this.blocked[s])return s;let o=s%Vt,a=s/Vt|0;for(let[l,c]of[[1,0],[-1,0],[0,1],[0,-1]]){let h=o+l,f=a+c;if(h<0||f<0||h>=Vt||f>=ur)continue;let u=f*Vt+h;t[u]||(t[u]=1,i.push(u))}}return e}lineFree(e,t){let i=e%Vt,r=e/Vt|0,s=t%Vt,o=t/Vt|0,a=Math.max(Math.abs(s-i),Math.abs(o-r))*2;for(let l=0;l<=a;l++){let c=a?l/a:0,h=Math.round(i+(s-i)*c),f=Math.round(r+(o-r)*c);if(this.blocked[f*Vt+h])return!1}return!0}search(e,t){let i=e*1e5+t;if(this.cache.has(i))return this.cache.get(i);let r=new Float32Array(Vt*ur).fill(1/0),s=new Int32Array(Vt*ur).fill(-1),o=new Uint8Array(Vt*ur),a=new l0,l=t%Vt,c=t/Vt|0,h=d=>{let g=Math.abs(d%Vt-l),x=Math.abs((d/Vt|0)-c);return Math.max(g,x)+.414*Math.min(g,x)};r[e]=0,a.push(e,h(e));let f=!1;for(;a.size;){let d=a.pop();if(d===t){f=!0;break}if(o[d])continue;o[d]=1;let g=d%Vt,x=d/Vt|0;for(let p=-1;p<=1;p++)for(let m=-1;m<=1;m++){if(!m&&!p)continue;let v=g+m,_=x+p;if(v<0||_<0||v>=Vt||_>=ur)continue;let M=_*Vt+v;if(this.blocked[M]||o[M]||m&&p&&(this.blocked[x*Vt+v]||this.blocked[_*Vt+g]))continue;let T=r[d]+(m&&p?1.414:1);T<r[M]&&(r[M]=T,s[M]=d,a.push(M,T+h(M)))}}let u=null;if(f){u=[];for(let x=t;x!==-1;x=s[x])u.push(x);u.reverse();let d=[u[0]],g=0;for(;g<u.length-1;){let x=g+1;for(let p=u.length-1;p>g+1;p--)if(this.lineFree(u[g],u[p])){x=p;break}d.push(u[x]),g=x}u=d}return this.cache.size>4e3&&this.cache.clear(),this.cache.set(i,u),u}path(e,t,i,r){let s=this.cellOf(e,t),o=this.nearestFree(s),a=this.nearestFree(this.cellOf(i,r)),l=o===a?[o]:this.search(o,a),c=[];if(o!==s&&c.push(this.center(o)),l)for(let h=1;h<l.length-1;h++)c.push(this.center(l[h]));return c.push({x:i,z:r}),c}},l0=class{constructor(){this.items=[],this.prio=[]}get size(){return this.items.length}push(e,t){let i=this.items,r=this.prio,s=i.length;for(i.push(e),r.push(t);s>0;){let o=s-1>>1;if(r[o]<=t)break;i[s]=i[o],r[s]=r[o],s=o}i[s]=e,r[s]=t}pop(){let e=this.items,t=this.prio,i=e[0],r=e.pop(),s=t.pop();if(e.length){let o=0,a=e.length;for(;;){let l=2*o+1;if(l>=a||(l+1<a&&t[l+1]<t[l]&&l++,t[l]>=s))break;e[o]=e[l],t[o]=t[l],o=l}e[o]=r,t[o]=s}return i}};var Ds=new vt({color:14855565,roughness:.58,metalness:0,emissive:5907478,emissiveIntensity:.12}),dc=new vt({color:15382684,roughness:.66,emissive:5907478,emissiveIntensity:.14}),Aw=new vt({color:13802109,roughness:.8}),Rw=new vt({color:15912383,roughness:.25}),Cw=new vt({color:3115630,roughness:.92}),Pw=new vt({color:2388058,roughness:.9});function Lw(n,e,t){let i=new Ft(1,40,28),r=i.attributes.position,s=(o,a)=>Math.sign(o)*Math.abs(o)**a;for(let o=0;o<r.count;o++){let a=s(r.getX(o),.6),l=s(r.getY(o),.85),c=s(r.getZ(o),.6),h=1-.14*Math.max(0,c);r.setXYZ(o,a*n*h,l*e,c*t)}return i.computeVertexNormals(),i}function ba(n,e,t,i,r,s=[0,0,0],o){let a=new ye(new Ft(1,28,20),n);return a.scale.set(e,t,i),a.position.set(...r),a.rotation.set(...s),o.add(a),a}function Sa(n,e,t,i,r,s=.84){let o=new Ye;o.rotation.x=r,n.add(o);let a=new ye(new Ft(t*1.04,16,12),Ds);a.scale.set(1,s,1),o.add(a);let l=new pt(i,t,e,18,1,!0),c=new ye(l,Ds);c.rotation.x=-Math.PI/2,c.position.z=-e/2,c.scale.set(1,1,s),o.add(c);let h=new Ye;return h.position.z=-e,o.add(h),h}function Nx(n,e){let t=new ye(new Ft(e,16,12),Ds);t.scale.set(1,.84,1.15),t.position.z=-e*.25,n.add(t);let i=new ye(new Ft(e*.82,12,10),dc);i.scale.set(.95,.6,1.2),i.position.set(0,e*.32,e*.5),n.add(i);let r=new ye(new Ft(e*.8,12,8),Rw);r.scale.set(.9,.3,1.1),r.position.set(0,-e*.62,-e*.05),n.add(r)}function Ux(){let n=new Ye,e=new Ye;n.add(e);let t=new ye(Lw(.045,.0165,.052),Ds);t.position.set(0,0,.003),e.add(t),ba(dc,.039,.0075,.044,[0,.0095,0],[0,0,0],e),ba(dc,.022,.011,.034,[.024,.0075,.021],[0,-.45,0],e),ba(dc,.015,.009,.034,[-.028,.0065,.012],[0,.12,0],e);let i=(g,x,p,m)=>{let v=new ye(new Hi(8e-4,p,4,6),Aw);v.rotation.set(Math.PI/2,0,m),v.position.set(g,.0168,x),e.add(v)};i(-.008,-.018,.05,1.35),i(.004,-.004,.045,1.15),i(.012,.018,.035,.55);let r=[[-.031,-.04,[.03,.02,.016],.0084,.09,[.34,.5,.4]],[-.011,-.046,[.039,.025,.019],.0094,.03,[.26,.44,.34]],[.01,-.048,[.042,.027,.02],.0098,-.01,[.22,.4,.3]],[.03,-.045,[.037,.024,.018],.0094,-.06,[.16,.34,.26]]];for(let[g,x,p,m,v,_]of r){let M=new Ye;M.position.set(g,.002,x),M.rotation.y=v,e.add(M),ba(dc,m*1.15,m*.55,m*1.2,[g,.0105,x+.004],[0,0,0],e),ba(Ds,m*1,m*.5,m*1,[g*.96,-.0112,x+.008],[0,0,0],e);let T=new ye(new Hi(m*.24,.032,4,8),Ds);T.rotation.set(Math.PI/2,0,0),T.position.set(g*.6,-.0138,x+.03),T.rotation.z=g*2.2,e.add(T);let w=Sa(M,p[0],m,m*.9,_[0]);w=Sa(w,p[1],m*.9,m*.82,_[1]),w=Sa(w,p[2],m*.82,m*.76,_[2]),Nx(w,m*.78)}let s=new Ye;s.position.set(.034,.004,.03),s.rotation.set(.22,-.72,-.5),e.add(s);let o=Sa(s,.034,.0135,.012,0,.9);o=Sa(o,.028,.0118,.0106,.2,.86),o=Sa(o,.022,.0106,.0098,.28,.84),Nx(o,.0104);let a=new Ye;a.position.set(.002,-.004,.05),a.rotation.set(.5,-.12,0),n.add(a);let l=new ye(new pt(.025,.03,.2,24),Ds);l.rotation.x=Math.PI/2,l.scale.set(1.3,1,.68),l.position.z=.09,a.add(l);let c=ba(Ds,.009,.007,.009,[-.031,-.002,.012],[0,0,0],a),h=new ye(new pt(.048,.056,.3,28),Cw);h.rotation.x=Math.PI/2,h.position.z=.32,a.add(h);let f=new ye(new Yn(.047,.009,10,28),Pw);f.position.z=.172,a.add(f);let u,d;return n.userData.setBack=g=>{u||(u=n.rotation.clone(),d=n.position.clone());let x=g*g*(3-2*g);e.rotation.set(0,0,Math.PI*x),s.rotation.set(.22+.1*x,-.72+.3*x,-.5+.15*x),n.rotation.x=u.x+.5*x,n.rotation.y=u.y-.2*x,n.position.y=d.y+.028*x,n.position.x=d.x-.01*x,a.rotation.z=Math.PI*.25*x,c.position.set(-.031+.06*x,-.002+.012*x,.012)},n}var du=new vt({color:12107980,roughness:.35,metalness:.8}),pu=new vt({color:3949136,roughness:.45,metalness:.7}),Iw=new vt({color:2369070,roughness:.9}),Fx=new vt({color:9067775,roughness:.4,metalness:.15}),Ox=new vt({color:16765503,roughness:.5}),kw=new vt({color:12577023,roughness:.1,metalness:0,transparent:!0,opacity:.55}),Bx=new vt({color:16747050,roughness:.5,emissive:16734720,emissiveIntensity:.4});function Qn(n,e,t,i=[0,0,0],r){let s=new ye(n,e);return s.position.set(...t),s.rotation.set(...i),r.add(s),s}function zx(){let n=new Ye;Qn(new pt(.018,.02,.11,14),Iw,[0,.03,0],[.2,0,0],n);let e=Qn(new pt(.045,.05,.16,20),Fx,[0,.1,.01],[Math.PI/2,0,0],n);Qn(new pt(.052,.052,.02,20),Ox,[0,.1,.085],[Math.PI/2,0,0],n),Qn(new pt(.04,.04,.08,18),kw,[0,.1,-.1],[Math.PI/2,0,0],n);let t=Qn(new pt(.034,.034,.07,14),new vt({color:16739179,roughness:.6}),[0,.1,-.1],[Math.PI/2,0,0],n),i=new Ye;i.position.set(0,.1,-.14),i.rotation.set(.12,.32,0),n.add(i),Qn(new pt(.016,.02,.42,14),du,[0,0,-.21],[Math.PI/2,0,0],i);for(let s=0;s<3;s++)Qn(new Yn(.019,.004,8,18),pu,[0,0,-.06-s*.12],[0,0,0],i);let r=Qn(new xe(.13,.03,.06),Fx,[0,-.01,-.44],[.25,0,0],i);return Qn(new xe(.135,.012,.01),Ox,[0,-.02,-.475],[.25,0,0],i),n.userData={body:e,fill:t,nozzle:r,tube:i},n}function Hx(){let n=new Ye;Qn(new xe(.07,.03,.14),pu,[0,.06,.12],[0,0,0],n),Qn(new xe(.075,.008,.02),Bx,[0,.078,.07],[0,0,0],n);for(let i of[-.025,.025])Qn(new pt(.009,.009,.12,10),pu,[i,.08,.02],[Math.PI/2-.35,0,0],n),Qn(new pt(.005,.005,.1,8),du,[i,.1,-.06],[Math.PI/2-.35,0,0],n);let e=new Ye;e.position.set(0,.12,-.1),n.add(e),Qn(new pt(.035,.04,.03,16),du,[0,0,0],[0,0,0],e),Qn(new Ft(.012,12,8),Bx,[0,.02,0],[0,0,0],e);let t=[];for(let i=0;i<3;i++){let r=i/3*Math.PI*2+Math.PI/6,s=new Ye;s.position.set(Math.cos(r)*.032,-.01,Math.sin(r)*.032),s.rotation.y=-r+Math.PI/2,e.add(s);let o=new Ye;s.add(o),Qn(new xe(.012,.06,.014),du,[0,-.03,.006],[.25,0,0],o),Qn(new xe(.01,.035,.012),pu,[0,-.07,-.006],[-.5,0,0],o),t.push(o)}return n.userData={head:e,claws:t},n}var mu=.5,Gx=14;function $x(n){let{scene:e,camera:t}=n,i=new so,r=new Ri(new k(0,1,0),0),s=new k,o=new Ee(0,0),a={};for(let[x,p]of Object.entries(ci)){let m=kx(p.w,p.d);m.visible=!1,e.add(m),a[x]=m}let l={active:!1,held:null,cand:null,problem:null,lookSid:null,lookDecor:null,lookBid:null,belt:null,plan:null},c=n.belts;function h(){for(let x of Object.values(a))x.visible=!1}l.enter=()=>{l.active=!0,ve.body.classList.add("building")},l.exit=()=>{l.cancel(),l.active=!1,ve.body.classList.remove("building")},l.toggle=()=>{l.active?(l.exit(),n.toast("Bau-Modus beendet")):(l.enter(),n.toast("Bau-Modus: Stationen anklicken zum Versetzen"))},l.cancel=()=>{l.held&&l.held.sid==null&&n.toast("Zur\\xFCck ins Lager gelegt"),l.belt&&n.toast("F\\xF6rderband abgebrochen"),l.belt=null,l.plan=null,c.ghost.hide(),l.held=null,l.cand=null,h()},l.rotate=()=>{l.held&&(l.held.rot=(l.held.rot+1)%4)},l.takeFromStorage=x=>{if(!n.getState().storage[x]){n.toast(\`Kein \${ci[x].name} im Lager \\u2013 kaufen im Men\\xFC unter \\u201EEinrichtung\\u201C\`),n.nope();return}l.held={type:x,sid:null,rot:0}};function f(){i.setFromCamera(o,t);let x=i.ray.intersectPlane(r,s),p=t.getWorldPosition(new k);if(!x||x.distanceTo(p)>Gx){let m=i.ray.direction.clone();m.y=0,m.normalize(),x=p.clone().addScaledVector(m,x?Math.min(Gx,Math.hypot(x.x-p.x,x.z-p.z)):5)}return{x:Math.round(x.x/mu)*mu,z:Math.round(x.z/mu)*mu}}function u(){i.setFromCamera(o,t),i.far=l.belt?16:8;let x=[...n.decorHits(),...c.hits(),n.chuteHit];for(let _ of n.views.values())x.push(..._.hits);let p=i.intersectObjects(x,!1)[0],m={sid:null,decor:null,bid:null,port:null,chute:!1};if(!p)return m;let v=p.object.userData;return v.kind==="decor"?{...m,decor:v.id}:v.kind==="belt"?{...m,bid:v.bid}:v.kind==="chutePort"?{...m,port:v.port,chute:!0}:v.kind==="chute"?{...m,chute:!0,point:p.point}:{...m,sid:v.sid}}l.startBelt=x=>{if(x=x??l.lookSid,x==null){n.toast("Schau auf eine Station (Sammelstation, \\xD6ffnungstisch, Grading) und dr\\xFCck F"),n.nope();return}if(l.held)return;let p=c.freeOuts(x);if(!p.length){n.toast(n.stationById(x).type==="collector"?"Alle 3 Ausg\\xE4nge dieser Sammelstation sind belegt":"Diese Station hat schon ein F\\xF6rderband \\u2013 zum Neu-Legen das Band anschauen und Entf dr\\xFCcken"),n.nope();return}l.belt={from:{kind:"out",sid:x},froms:p.map(m=>({kind:"out",sid:x,port:m}))},l.plan=null};let d="";function g(){let x=n.getState(),p=n.stationById(l.belt.from.sid);if(!p)return l.cancel(),"";let m=u(),v=[],_=null,M={collector:"Packs von der Sammelstation gehen zu einem \\xD6ffnungstisch",table:"schau auf eine Grading-Station oder das Fallrohr",grading:"schau auf das Fallrohr"};if(p.type==="collector"){let S=m.sid!=null?n.stationById(m.sid):null;!S||S.type!=="table"?_=M.collector:c.inBelts(S.id).length?_="dieser Tisch bekommt schon Packs \\xFCber ein Band":v=[{kind:"in",sid:S.id,port:0}]}else if(m.chute){let S=c.ports.filter(P=>!c.portBelt(P.i));m.port!=null?c.portBelt(m.port)?_=\`Anschluss \${m.port+1} ist schon belegt\`:v=[{kind:"chute",port:m.port}]:S.length?v=S.map(P=>({kind:"chute",port:P.i})):_="alle 6 Anschl\\xFCsse am Fallrohr sind belegt"}else if(m.sid!=null){let S=n.stationById(m.sid);m.sid===p.id?_=M[p.type]:S.type!=="grading"?_="B\\xE4nder f\\xFChren zu einer Grading-Station oder zum Fallrohr":p.type==="grading"?_="fertige Karten gehen direkt zum Fallrohr":(v=ci.grading.ins.map((A,L)=>({kind:"in",sid:S.id,port:L})).filter(A=>!c.inBelts(S.id).some(L=>L.to.port===A.port)),v.length||(_="beide Eing\\xE4nge dieser Grading-Station sind belegt"))}else _=M[p.type];let T=_||JSON.stringify(v)+x.stations.map(S=>\`\${S.x},\${S.z},\${S.rot}\`).join("|");if(T!==d){if(d=T,l.plan=null,!_){let S=null;for(let P of v)for(let A of l.belt.froms){let L=c.plan(A,P);!L.problem&&(!S||L.len<S.len)&&(S=L),!S&&L.problem&&(_=L.problem)}S&&(l.plan=S,_=null)}l.planProblem=_}if(_=l.planProblem,l.plan){let S=x.money<l.plan.cost;c.ghost.show(l.plan.cells,!S);let P=l.plan.to.kind==="chute"?\`Fallrohr-Anschluss \${l.plan.to.port+1}\`:n.stationById(l.plan.to.sid).type==="table"?"\\xD6ffnungstisch":"Grading-Station",A=\`\${l.plan.len.toFixed(1).replace(".",",")} m \\xB7 \${n.money(l.plan.cost)}\`;return S?\`Zu teuer: \${A}\`:\`Klick: F\\xF6rderband zu \${P} bauen (\${A}) \\xB7 Q abbrechen\`}let w=c.endpoint(l.belt.from),y=m.sid!=null?n.stationById(m.sid):m.chute?m.port!=null?c.ports[m.port].at:m.point:null;return w&&y?c.ghost.miss(w.edge,new k(y.x,0,y.z)):c.ghost.hide(),\`F\\xF6rderband: \${_} \\xB7 Q abbrechen\`}return l.update=()=>{let x=n.getState();if(h(),l.belt)return g();if(c.ghost.hide(),!l.held){let y=u();l.lookSid=y.sid,l.lookDecor=y.decor,l.lookBid=y.bid;let S=l.lookSid!=null?n.stationById(l.lookSid):null;if(S){let P=c.freeOuts(S.id).length;return\`Klick: \${ci[S.type].name} versetzen \\xB7 \${P?"F: F\\xF6rderband legen":"alle Ausg\\xE4nge belegt"} \\xB7 Entf / X: abbauen (ins Lager)\`}if(l.lookBid!=null){let P=c.beltById(l.lookBid);return\`F\\xF6rderband (\${(P.cells.length/2).toFixed(1).replace(".",",")} m) \\xB7 Entf / X: abbauen (+\${n.money(P.cost||0)} zur\\xFCck)\`}if(y.port!=null){let P=c.portBelt(y.port);return\`Fallrohr-Anschluss \${y.port+1}: \${P?"belegt":"frei"} \\xB7 \${c.freePorts()} von 6 frei\`}return l.lookDecor?\`Entf / X: \${n.decorName(l.lookDecor)} entfernen\`:"Schau auf eine Station (versetzen, F: F\\xF6rderband) oder auf Deko zum Entfernen"}let{x:p,z:m}=f(),v={type:l.held.type,x:p,z:m,rot:l.held.rot},_=jf(v,x.stations,l.held.sid,x.removed||[]),M=n.getPlayer(),T=Ls(v,.35);!_&&M.x>T.minX&&M.x<T.maxX&&M.z>T.minZ&&M.z<T.maxZ&&(_="du stehst im Weg"),l.cand=v,l.problem=_;let w=a[l.held.type];return w.visible=!0,w.position.set(p,0,m),w.rotation.y=l.held.rot*Math.PI/2,w.setValid(!_),_?\`Hier nicht: \${_}\`:"Klick: hier abstellen \\xB7 R drehen \\xB7 Q abbrechen"},l.hasTarget=()=>!!l.held||!!l.belt||l.lookSid!=null||!!l.lookDecor||l.lookBid!=null,l.remove=()=>{l.held||l.belt||(l.lookBid!=null?(n.removeBelt(l.lookBid),l.lookBid=null):l.lookSid!=null?(n.removeStation(l.lookSid),l.lookSid=null):l.lookDecor&&(n.removeDecor(l.lookDecor),l.lookDecor=null))},l.click=()=>{let x=n.getState();if(l.belt){if(!l.plan){n.toast(\`F\\xF6rderband: \${l.planProblem||"kein Ziel"}\`),n.nope();return}if(x.money<l.plan.cost){n.toast(\`Zu wenig Geld: Das Band kostet \${n.money(l.plan.cost)}\`),n.nope();return}x.money-=l.plan.cost,n.onBeltBuilt(c.build(l.plan)),l.belt=null,l.plan=null,d="",c.ghost.hide();return}if(!l.held){if(l.lookSid==null)return;let m=n.stationById(l.lookSid);l.held={type:m.type,sid:m.id,rot:m.rot};return}if(!l.cand)return;if(l.problem){n.toast(\`Hier nicht: \${l.problem}\`),n.nope();return}let p=l.cand;if(l.held.sid!=null){let m=n.stationById(l.held.sid);Object.assign(m,{x:p.x,z:p.z,rot:p.rot}),n.onPlaced(m,!1)}else{x.storage[p.type]--;let m=n.newStation(p.type,p.x,p.z,p.rot);x.stations.push(m),n.onPlaced(m,!0)}l.held=null,l.cand=null,h()},l.hud=()=>{let x=n.getState();if(l.belt)return["BAU-MODUS \\xB7 F\\xD6RDERBAND","aufs Ziel schauen","Klick: bauen","Q / Rechtsklick abbrechen",\`\${c.freePorts()}/6 Anschl\\xFCsse am Rohr frei\`].join(" \\xB7 ");let p=["BAU-MODUS","Klick: aufnehmen / abstellen","F F\\xF6rderband","R drehen","Entf / X abbauen","Q / Rechtsklick abbrechen"];return x.storage.table&&p.push(\`1: Tisch aus dem Lager (\${x.storage.table})\`),x.storage.grading&&p.push(\`2: Grading aus dem Lager (\${x.storage.grading})\`),x.storage.collector&&p.push(\`3: Sammelstation aus dem Lager (\${x.storage.collector})\`),p.push("B beenden"),p.join(" \\xB7 ")},l}var Dw=2,bi=.5,Cn=Math.round((Ue.maxX-Ue.minX)/bi),Ns=Math.round((Ue.maxZ-Ue.minZ)/bi),dr=.3,Nw=.5,Vx=[[1,0],[0,1],[-1,0],[0,-1]],Wx=(n,e)=>{let t=Math.floor((n-Ue.minX)/bi),i=Math.floor((e-Ue.minZ)/bi);return t<0||i<0||t>=Cn||i>=Ns?-1:i*Cn+t},c0=n=>new k(Ue.minX+(n%Cn+.5)*bi,dr,Ue.minZ+(Math.floor(n/Cn)+.5)*bi);function h0(n,e){let t=sc(n,e.at[0],e.at[1]),i=sc(n,e.edge[0],e.edge[1]);return{cell:Wx(t.x,t.z),edge:new k(i.x,e.y,i.z)}}function Xx(n){let{scene:e}=n,t=new Uint8Array(Cn*Ns),i=new Int32Array(Cn*Ns),r=new Map,s=new Map,o=new Map,a=new Map,l=new vt({color:5989490,metalness:.85,roughness:.45}),c=xi(3883340,.5),h=ve.createElement("canvas");h.width=64,h.height=64;let f=new ir(h);f.wrapS=f.wrapT=oi,f.colorSpace=Tn;let u=-1;function d(z){if(z===u)return;u=z;let C=pa[z]||pa[0],H=h.getContext("2d");H.fillStyle="#2a2d33",H.fillRect(0,0,64,64),H.fillStyle="#3c4049";for(let G=0;G<64;G+=16)H.fillRect(0,G,64,7);if(H.fillStyle=C.edge,H.fillRect(0,0,4,64),H.fillRect(60,0,4,64),z>=2){H.fillStyle=C.edge;for(let G=4;G<64;G+=32)H.beginPath(),H.moveTo(32,G),H.lineTo(42,G+10),H.lineTo(22,G+10),H.fill()}f.needsUpdate=!0,l.color.setHex(C.frame)}let g=new vt({map:f,roughness:.8,metalness:.1}),x=Ge(9410984,{roughness:.35,metalness:.5,side:Rn}),p=new Xt,m=1500,v=new nr(new xe(.22,.05,.3),Ge(16777215,{roughness:.6}),m);v.count=0,v.frustumCulled=!1,v.castShadow=!0,v.instanceColor=new ys(new Float32Array(m*3),3),e.add(v);let _=new it(16513006),M=new it(13170108),T=new it(16747069),w=K1.map((z,C)=>{let H=new Ye;e.add(H);let G=new k(z.at.x,dr,z.at.z),$=new k(z.hatch.x,1.15,z.hatch.z),W=new ye(new xe(.62,.5,.08),Ge(1777446,{roughness:.6}));W.position.copy($),W.lookAt(sn.x,1.15,sn.z),H.add(W);let pe=new ye(new xe(.74,.62,.05),Ge(15909424,{roughness:.4}));pe.position.copy($),pe.lookAt(sn.x,1.15,sn.z),pe.translateZ(-.03),H.add(pe);let Qe=new ye(new xe(.62,.04,.62),Ge(3752269,{roughness:.5}));Qe.position.set(G.x,.02,G.z),H.add(Qe);let be=new ye(new Ft(.07,12,8),new vt({color:2236962,emissive:16735581,emissiveIntensity:1.5}));be.position.set($.x,1.52,$.z),H.add(be);let Ve=new Di(.36,.3,{bg:"#fff0b3"});Ve.set(String(C+1)),Ve.sprite.position.set($.x+(G.x-$.x)*.3,1.75,$.z+(G.z-$.z)*.3),H.add(Ve.sprite);let Ae=new ye(new xe(.9,1.2,.9),p);Ae.visible=!1,Ae.position.set(G.x,.6,G.z),Ae.userData={kind:"chutePort",port:C},H.add(Ae);let ee=y(G,$.clone().setY(1));return ee.visible=!1,H.add(ee),{i:C,cell:Wx(z.at.x,z.at.z),at:G,hatch:$,lamp:be,label:Ve,hit:Ae,ramp:ee,flap:W}});function y(z,C){let H=z.distanceTo(C),G=new Ye;G.position.copy(z).add(C).multiplyScalar(.5),G.lookAt(C);let $=new ye(new xe(.42,.03,H),x);$.castShadow=!0,G.add($);for(let W of[-.22,.22]){let pe=new ye(new xe(.03,.09,H),c);pe.position.set(W,.04,0),G.add(pe)}return G}function S(z){return z.kind==="chute"?\`c\${z.port}\`:\`\${z.kind}\${z.sid}:\${z.port??0}\`}function P(z){if(z.kind==="chute"){let G=w[z.port];return{cell:G.cell,edge:G.hatch.clone().setY(1)}}let C=n.stationById(z.sid);if(!C)return null;let H=ci[C.type];return h0(C,z.kind==="out"?H.outs[z.port??0]:H.ins[z.port??0])}function A(){t.fill(0),r.clear();for(let C=0;C<Ns;C++)for(let H=0;H<Cn;H++){let G=Ue.minZ+(C+.5)*bi;(H===0||C===0||H===Cn-1||C===Ns-1||G<Np)&&(t[C*Cn+H]=1)}let z=(C,H)=>{let G=Math.max(0,Math.floor((C.minX-H-Ue.minX)/bi)),$=Math.min(Cn-1,Math.floor((C.maxX+H-Ue.minX)/bi)),W=Math.max(0,Math.floor((C.minZ-H-Ue.minZ)/bi)),pe=Math.min(Ns-1,Math.floor((C.maxZ+H-Ue.minZ)/bi));for(let Qe=W;Qe<=pe;Qe++)for(let be=G;be<=$;be++){let Ve=c0(Qe*Cn+be);Ve.x>C.minX-H&&Ve.x<C.maxX+H&&Ve.z>C.minZ-H&&Ve.z<C.maxZ+H&&(t[Qe*Cn+be]=1)}};for(let C of n.staticRects())z(C,.15);z({minX:sn.x-2.9,maxX:sn.x+2.9,minZ:sn.z-sn.r-2.6,maxZ:sn.z},0);for(let C of n.getState().stations){z(Ls(C,0),.2);let H=ci[C.type];H.outs.forEach((G,$)=>{let W=h0(C,G);W.cell>=0&&r.set(W.cell,S({kind:"out",sid:C.id,port:$}))}),H.ins.forEach((G,$)=>{let W=h0(C,G);W.cell>=0&&r.set(W.cell,S({kind:"in",sid:C.id,port:$}))})}for(let C of w)r.set(C.cell,S({kind:"chute",port:C.i}))}let L=(z,C)=>z>=0&&!t[z]&&(!r.has(z)||C.includes(r.get(z)));function O(z,C,H,G=0){if(z<0||C<0||!L(z,H)||!L(C,H)||i[z]&&i[z]!==G||i[C]&&i[C]!==G)return null;let $=Cn*Ns*4,W=new Float32Array($).fill(1/0),pe=new Int32Array($).fill(-1),Qe=C%Cn,be=C/Cn|0,Ve=me=>Math.abs(me%Cn-Qe)+Math.abs((me/Cn|0)-be),Ae=new f0;for(let me=0;me<4;me++)W[z*4+me]=0,Ae.push(z*4+me,Ve(z));let ee=-1;for(;Ae.size;){let me=Ae.pop(),Re=me>>2,F=me&3;if(Re===C){ee=me;break}let de=Re%Cn,Q=Re/Cn|0;for(let Se=0;Se<4;Se++){if((Se+2)%4===F)continue;let we=de+Vx[Se][0],$e=Q+Vx[Se][1];if(we<0||$e<0||we>=Cn||$e>=Ns)continue;let D=$e*Cn+we;if(!L(D,H)||i[D]&&i[D]!==G)continue;let xt=W[me]+1+(Se!==F?.6:0),rt=D*4+Se;xt<W[rt]&&(W[rt]=xt,pe[rt]=me,Ae.push(rt,xt+Ve(D)))}if(Ae.size>4e5)break}if(ee<0)return null;let _e=[];for(let me=ee;me!==-1;me=pe[me])_e.push(me>>2);return _e.reverse(),_e}function V(z,C,H=0){let G=P(z),$=P(C);if(!G||!$)return{problem:"Station fehlt"};let W=O(G.cell,$.cell,[S(z),S(C)],H);if(!W)return{problem:"kein freier Weg (Anschluss zugestellt oder B\\xE4nder im Weg)"};let pe=W.length*bi;return{cells:W,from:z,to:C,len:pe,cost:Math.ceil(pe*Dw)}}function N(z){let C=P(z.from),H=P(z.to),G=[C.edge],$=z.cells.map(c0);for(let W=0;W<$.length;W++){if(W>0&&W<$.length-1){let pe=$[W-1],Qe=$[W],be=$[W+1];if(pe.x===Qe.x&&Qe.x===be.x||pe.z===Qe.z&&Qe.z===be.z)continue}G.push($[W])}return G.push(H.edge),G}function X(z){let C=new Ye,H=[],G=N(z),$=G.slice(1,-1);C.add(y(G[0],G[1])),z.to.kind!=="chute"&&C.add(y(G[G.length-2],G[G.length-1]));for(let pe=0;pe<$.length-1;pe++){let Qe=$[pe],be=$[pe+1],Ve=Qe.distanceTo(be)+bi,Ae=Qe.clone().add(be).multiplyScalar(.5),ee=new Ye;ee.position.set(Ae.x,0,Ae.z),ee.rotation.y=Math.atan2(be.x-Qe.x,be.z-Qe.z),C.add(ee);let _e=new ye(new xe(.5,.1,Ve),l);_e.position.y=dr-.06,_e.castShadow=!0,_e.receiveShadow=!0,ee.add(_e);let me=new ln(.4,Ve),Re=me.attributes.uv;for(let Q=0;Q<Re.count;Q++)Re.setY(Q,Re.getY(Q)*Ve*2);let F=new ye(me,g);F.rotation.x=-Math.PI/2,F.position.y=dr-.005,F.receiveShadow=!0,ee.add(F);for(let Q of[-.24,.24]){let Se=new ye(new xe(.03,.05,Ve),c);Se.position.set(Q,dr+.01,0),ee.add(Se)}for(let Q=-Ve/2+.3;Q<Ve/2;Q+=1)for(let Se of[-.2,.2]){let we=new ye(new xe(.04,dr-.1,.04),c);we.position.set(Se,(dr-.1)/2,Q),ee.add(we)}let de=new ye(new xe(.6,.6,Ve),p);de.visible=!1,de.position.y=.3,de.userData={kind:"belt",bid:z.id},ee.add(de),H.push(de)}if($.length===1){let pe=new ye(new xe(.6,.6,.6),p);pe.visible=!1,pe.position.set($[0].x,.3,$[0].z),pe.userData={kind:"belt",bid:z.id},C.add(pe),H.push(pe)}let W=[0];for(let pe=1;pe<G.length;pe++)W.push(W[pe-1]+G[pe].distanceTo(G[pe-1]));return e.add(C),{group:C,hits:H,pts:G,lens:W,len:W[W.length-1]}}function j(z){let C=s.get(z);C&&(e.remove(C.group),C.group.traverse(H=>{H.geometry&&H.geometry.dispose()}),s.delete(z))}function q(z,C){for(let H of z.cells)i[H]=C?z.id:i[H]===z.id?0:i[H]}let Me=z=>{let C=P(z.from),H=P(z.to);return C&&H&&C.cell===z.cells[0]&&H.cell===z.cells[z.cells.length-1]},Z=z=>z.cells.every(C=>L(C,[S(z.from),S(z.to)])&&(!i[C]||i[C]===z.id));function ie(z,C,H){if(!C)return;if(z.to.kind==="chute"){n.cashIn(C,H,z,w[z.to.port]);return}let G=n.stationById(z.to.sid);G&&G.type==="table"?G.queue+=C:G?(G.queue.n+=C,G.queue.v+=H):ae(z,C,H)}function ae(z,C,H,G=n.getState()){let $=G.stations.find(W=>W.id===z.from.sid);$&&$.type==="collector"?$.queue+=C:$&&$.type==="table"?($.tray.n+=C,$.tray.v+=H):$?($.graded.n+=C,$.graded.value+=H):(G.pocket.n+=C,G.pocket.v+=H)}let Ie={BELT_Y:dr,ports:w,hits:()=>[...[...s.values()].flatMap(z=>z.hits),...w.map(z=>z.hit)],beltById:z=>n.getState().belts.find(C=>C.id===z),outBelt:z=>n.getState().belts.find(C=>C.from.sid===z),outBelts:z=>n.getState().belts.filter(C=>C.from.sid===z),freeOuts(z){let C=n.stationById(z);if(!C)return[];let H=Ie.outBelts(z).map(G=>G.from.port??0);return ci[C.type].outs.map((G,$)=>$).filter(G=>!H.includes(G))},inBelts:z=>n.getState().belts.filter(C=>C.to.kind==="in"&&C.to.sid===z),portBelt:z=>n.getState().belts.find(C=>C.to.kind==="chute"&&C.to.port===z),freePorts:()=>w.filter(z=>!Ie.portBelt(z.i)).length,rebuild(){let z=n.getState();z.belts=z.belts||[],A(),i.fill(0);let C=[],H=[];for(let $ of z.belts)P($.from)&&P($.to)&&$.cells&&$.cells.length&&Me($)&&Z($)?(q($,!0),C.push($)):H.push($);let G=[];for(let $ of H){let W=P($.from)&&P($.to)?V($.from,$.to,$.id):{problem:!0};if(W.problem){G.push($);continue}$.cells=W.cells,q($,!0),C.push($),j($.id)}for(let $ of G)Ie.remove($.id,!0,!0);z.belts=z.belts.filter($=>!G.includes($));for(let $ of[...s.keys()])z.belts.some(W=>W.id===$)||j($);for(let $ of z.belts)s.has($.id)||s.set($.id,X($));for(let $ of w){let W=!!Ie.portBelt($.i);$.ramp.visible=W,$.lamp.material.emissive.setHex(W?6160266:16735581)}G.length&&!n.quiet()&&n.toast(\`\${G.length} F\\xF6rderband\${G.length>1?"b\\xE4nder":""} hatte keinen Weg mehr und wurde abgebaut (Geld zur\\xFCck)\`)},plan:(z,C)=>V(z,C),build(z){let C=n.getState(),H={id:C.nextBelt=(C.nextBelt||0)+1,from:z.from,to:z.to,cells:z.cells,cost:z.cost};return C.belts.push(H),q(H,!0),s.set(H.id,X(H)),Ie.rebuild(),H},remove(z,C=!0,H=!1){let G=n.getState(),$=G.belts.find(W=>W.id===z);if($){for(let W of o.get(z)||[])$.to.kind==="chute"||n.stationById($.to.sid)?ie($,W.n,W.v):ae($,W.n,W.v);o.delete(z),a.delete(z),q($,!1),C&&(G.money+=$.cost||0),H||(G.belts=G.belts.filter(W=>W!==$)),j(z),H||Ie.rebuild()}},tick(z,C){let H=n.getState(),G=C.beltSpeed||1.2,$=200*(C.npcCap||1);for(let W of H.belts){let pe=s.get(W.id),Qe=pe?pe.len:W.cells.length*bi+1,be=o.get(W.id);be||(be=[],o.set(W.id,be));let Ve=(a.get(W.id)||0)+z;if(Ve>=Nw){Ve=0;let Ae=n.stationById(W.from.sid);if(Ae&&Ae.type==="collector"&&Ae.queue>0){let ee=n.stationById(W.to.sid),_e=be.reduce((Re,F)=>Re+F.n,0),me=ee?Math.min(Ae.queue,Math.max(0,Math.ceil($-ee.queue-_e)),Math.max(8,Math.round(40*G))):0;me>0&&(be.push({d:0,n:me,v:0,g:2}),Ae.queue-=me)}else Ae&&Ae.type==="table"&&Ae.tray.n?(be.push({d:0,n:Ae.tray.n,v:Ae.tray.v,g:0}),Ae.tray.n=0,Ae.tray.v=0):Ae&&Ae.type==="grading"&&Ae.graded.n&&(be.push({d:0,n:Ae.graded.n,v:Ae.graded.value,g:1}),Ae.graded={n:0,value:0})}a.set(W.id,Ve);for(let Ae of be)Ae.d+=G*z;for(;be.length&&be[0].d>=Qe;){let Ae=be.shift();ie(W,Ae.n,Ae.v)}}},update(z,C){f.offset.y-=(C.beltSpeed||1.2)*z*2,d(C.beltTier||0);let H=n.getState(),G=new wt,$=new mi,W=new k,pe=new k(1,1,1),Qe=new k(0,1,0),be=0;for(let Ve of H.belts){let Ae=s.get(Ve.id),ee=o.get(Ve.id);if(!(!Ae||!ee))for(let _e of ee){if(be>=m)break;let me=Math.min(_e.d,Ae.len),Re=1;for(;Re<Ae.lens.length-1&&Ae.lens[Re]<me;)Re++;let F=Ae.pts[Re-1],de=Ae.pts[Re],Q=(me-Ae.lens[Re-1])/Math.max(1e-6,Ae.lens[Re]-Ae.lens[Re-1]);W.lerpVectors(F,de,Math.min(1,Q)),W.y+=.035+Math.min(.08,_e.n*4e-4),$.setFromAxisAngle(Qe,Math.atan2(de.x-F.x,de.z-F.z));let Se=1+Math.min(2.5,_e.n/40);G.compose(W,$,pe.set(1,Se,1)),v.setMatrixAt(be,G),v.setColorAt(be,_e.g===2?T:_e.g?M:_),be++}}v.count=be,v.instanceMatrix.needsUpdate=!0,v.instanceColor&&(v.instanceColor.needsUpdate=!0)},releaseInto(z){for(let C of z.belts||[])for(let H of o.get(C.id)||[])ae(C,H.n,H.v,z)},onBelt(z){return(o.get(z)||[]).reduce((C,H)=>C+H.n,0)},ghost:(()=>{let C=new Xt({color:8313175,transparent:!0,opacity:.55,depthWrite:!1}),H=new Xt({color:16735581,transparent:!0,opacity:.55,depthWrite:!1}),G=new nr(new xe(.46,.12,.46),C,600);G.count=0,G.frustumCulled=!1,G.renderOrder=5,G.raycast=()=>{},e.add(G);let $=new ye(new pt(.06,.06,1,8),H);return $.visible=!1,$.raycast=()=>{},e.add($),{show(W,pe){G.material=pe?C:H;let Qe=new wt;G.count=Math.min(600,W.length);for(let be=0;be<G.count;be++){let Ve=c0(W[be]);Qe.makeTranslation(Ve.x,dr,Ve.z),G.setMatrixAt(be,Qe)}G.instanceMatrix.needsUpdate=!0,$.visible=!1},miss(W,pe){if(G.count=0,!W||!pe){$.visible=!1;return}$.visible=!0;let Qe=W.clone().setY(dr+.2),be=pe.clone().setY(dr+.2);$.position.copy(Qe).add(be).multiplyScalar(.5),$.scale.set(1,Qe.distanceTo(be),1),$.quaternion.setFromUnitVectors(new k(0,1,0),be.clone().sub(Qe).normalize())},hide(){G.count=0,$.visible=!1}}})(),endpoint:P};return Ie}var f0=class{constructor(){this.items=[],this.prio=[]}get size(){return this.items.length}push(e,t){let i=this.items,r=this.prio,s=i.length;for(i.push(e),r.push(t);s>0;){let o=s-1>>1;if(r[o]<=t)break;i[s]=i[o],r[s]=r[o],s=o}i[s]=e,r[s]=t}pop(){let e=this.items,t=this.prio,i=e[0],r=e.pop(),s=t.pop();if(e.length){let o=0,a=e.length;for(;;){let l=2*o+1;if(l>=a||(l+1<a&&t[l+1]<t[l]&&l++,t[l]>=s))break;e[o]=e[l],t[o]=t[l],o=l}e[o]=r,t[o]=s}return i}};var Uw=[16175541,15250575,12880482,9263675,16374982,7029289],Fw=[3877408,13213770,10239783,2038554,7096975,5981750,14275788],Ow=[15226687,4034518,5025634,15116586,9330646,14704766,15921128],Bw=[3095900,3881794,5917242,2902590],Ea=n=>n[Math.random()*n.length|0],Zx=new Xt({color:0,transparent:!0,opacity:.22,depthWrite:!1}),zw=new br(.34,24);function Kx(n){return n.traverse(e=>{e.isMesh&&e.material!==Zx&&!e.material.transparent&&(e.castShadow=!0)}),n}function Yx(n){let e=new ye(zw,Zx);e.rotation.x=-Math.PI/2,e.position.y=.012,n.add(e)}function qx(n,e,t,i,r=.027){let s=te(new Ft(r,16,12),Ge(16514040,{roughness:.2}),[e,t,i],.006,n);s.scale.set(1,.9,.7);let o=te(new Ft(r*.62,14,10),Ge(Ea([4881333,5913122,4160074,2829099]),{roughness:.15}),[0,0,r*.55],0,s),a=te(new Ft(r*.32,10,8),Ge(854546,{roughness:.1}),[0,0,r*.32],0,o),l=new ye(new Ft(r*.13,8,6),new Xt({color:16777215}));l.position.set(r*.14,r*.16,r*.2),a.add(l);let c=te(new Ft(r*1.06,14,8,0,Math.PI*2,0,Math.PI*.42),Ge(n.userData.skin),[0,.002,0],0,s);return c.rotation.x=-.25,s}function u0(n,e,t,i,r,s=.012){let o=te(new pt(t,i,e,14),r,[0,-e/2,0],s,n);return te(new Ft(t,12,10),r,[0,0,0],0,n),o}function Hw(n,e){let t=new Ye;n.add(t);let i=te(En(.075,.09,.035,.015,2),e,[0,-.045,0],.006,t);for(let s=0;s<4;s++){let o=te(new Hi(.011,.035,4,6),e,[-.026+s*.017,-.105+Math.abs(s-1.5)*.004,.004],0,t);o.rotation.x=.25}let r=te(new Hi(.012,.03,4,6),e,[.045,-.05,.012],0,t);return r.rotation.z=-.6,t}function Gw(n,e,t){let i=Ge(e,{roughness:.6}),r=te(new Ft(.2,28,16,0,Math.PI*2,0,Math.PI*.5),i,[0,.02,-.02],.01,n);if(r.scale.set(1.05,1.08,1.08),r.rotation.x=-.5,t===0)for(let s=0;s<6;s++)te(new Jr(.045,.12,8),i,[-.12+s*.048,.17,.11],0,n).rotation.set(1.2,0,(s-2.5)*.15);else if(t===1)te(new Ft(.085,16,12),i,[0,.16,-.17],.008,n);else if(t===2){let s=te(new Hi(.05,.22,6,10),i,[0,-.02,-.22],.008,n);s.rotation.x=.35}else if(t===3){let s=yi(3115630,.5),o=te(new Ft(.212,28,12,0,Math.PI*2,0,Math.PI*.42),s,[0,.06,-.01],.01,n);o.scale.set(1.04,1,1.08),o.rotation.x=-.15;let a=te(new pt(.13,.13,.014,24,1,!1,-Math.PI/2,Math.PI),s,[0,.105,.14],.006,n);a.scale.set(1,1,.75),a.rotation.x=.12}for(let s of[-1,1])te(new Ft(.06,10,8),i,[s*.175,-.02,-.03],0,n).scale.set(.5,1.2,1.2)}function Qx(n={}){let e=n.skin??Ea(Uw),t=Ge(e,{roughness:.55}),i=n.hair??Ea(Fw),r=Ge(n.shirt??Ea(Ow),{roughness:.85}),s=Ge(Ea(Bw),{roughness:.9}),o=Ge(Ea([2761762,15921906,7027490]),{roughness:.5}),a=.94+Math.random()*.12,l=new Ye;Yx(l);let c=new Ye;c.scale.setScalar(a),l.add(c);let h=new Ye;h.position.set(-.1,.86,0),c.add(h);let f=new Ye;f.position.set(.1,.86,0),c.add(f);for(let P of[h,f]){u0(P,.8,.085,.06,s,.014);let A=te(En(.11,.08,.24,.035,2),o,[0,-.81,.04],.01,P);te(new xe(.112,.02,.242),Ge(15658734,{roughness:.8}),[0,-.03,0],0,A)}let u=new Ye;u.position.set(0,.92,0),c.add(u),te(new pt(.17,.16,.16,18),s,[0,0,0],.012,u).scale.z=.75,te(new pt(.168,.168,.04,18),Ge(3811872,{roughness:.4}),[0,.08,0],0,u).scale.z=.76,te(new xe(.05,.035,.02),xi(14201418,.3),[0,.08,.13],0,u),te(new Hi(.17,.28,8,18),r,[0,.3,0],.014,u).scale.set(1.08,1,.72),te(new Yn(.07,.022,8,18),r,[0,.57,0],0,u).rotation.x=Math.PI/2,te(new pt(.055,.06,.1,12),t,[0,.6,0],0,u);let g=Ge(3115630,{roughness:.9}),x=te(En(.27,.5,.012,.005,2),g,[0,.1,.122],.006,u);te(new br(.035,20),Ge(15909424,{roughness:.4}),[0,.14,.008],0,x),te(new xe(.15,.07,.006),Ge(2519641,{roughness:.9}),[0,-.1,.008],0,x),te(new xe(.008,.2,.004),g,[-.09,.36,.125],0,u).rotation.z=.25,te(new xe(.008,.2,.004),g,[.09,.36,.125],0,u).rotation.z=-.25,te(En(.07,.03,.006,.004,1),Ge(16777215,{roughness:.3}),[.09,.42,.115],0,u);let p=P=>{let A=new Ye;A.position.set(P*.215,1.47,0),c.add(A),u0(A,.3,.058,.05,r,.012);let L=new Ye;L.position.y=-.3,L.rotation.x=-.15,A.add(L),u0(L,.25,.045,.036,t,.01);let O=new Ye;return O.position.y=-.25,L.add(O),Hw(O,t).rotation.y=P*-.3,A.userData.fore=L,A},m=p(-1),v=p(1),_=new Ye;_.position.set(0,1.71,0),_.scale.setScalar(.84),c.add(_),_.userData.skin=e,te(new Ft(.19,32,24),t,[0,0,0],.014,_).scale.set(.95,1.08,1),te(new Ft(.12,20,14),t,[0,-.085,.045],0,_).scale.set(1.05,.8,.9);for(let P of[-1,1])te(new Ft(.04,12,10),t,[P*.18,-.01,0],.006,_).scale.set(.5,1,.8);Gw(_,i,Math.random()*4|0),qx(_,-.065,.015,.16),qx(_,.065,.015,.16);let T=Ge(i===14275788?9078144:i,{roughness:.7});for(let P of[-1,1]){let A=te(new Hi(.009,.05,4,6),T,[P*.066,.065,.172],0,_);A.rotation.z=Math.PI/2+P*.12}let w=te(new Jr(.03,.075,12),t,[0,-.025,.19],.005,_);w.rotation.x=-1.35,te(new Ft(.024,10,8),t,[0,-.05,.195],0,_);let y=te(new Yn(.038,.009,8,16,Math.PI),Ge(10111562,{roughness:.5}),[0,-.1,.165],0,_);y.rotation.z=Math.PI;for(let P of[-1,1]){let A=new ye(new Ft(.035,10,8),Ge(16747146,{transparent:!0,opacity:.1,roughness:.6}));A.position.set(P*.11,-.05,.135),A.scale.set(1,.6,.4),_.add(A)}if(Math.random()<.3){let P=xi(2829104,.3);for(let A of[-1,1])te(new Yn(.038,.006,6,20),P,[A*.066,.015,.2],0,_);te(new pt(.005,.005,.05,6),P,[0,.02,.2],0,_).rotation.z=Math.PI/2}let S=new Ye;return S.position.set(0,1.02,.36),c.add(S),l.userData.rig={legL:h,legR:f,armL:m,armR:v,head:_,body:u,carry:S,bodyY:.92,headY:1.71},l.userData.t=Math.random()*10,Kx(l)}function Jx(){let n=new Ye;Yx(n);let e=yi(15769648,.4),t=xi(4015184,.45),i=xi(12041671,.3),r=te(En(.6,.16,.5,.05),t,[0,.16,0],.012,n);for(let g of[-.31,.31])for(let x of[-.16,.16]){let p=te(new pt(.09,.09,.06,20),Ge(1973794,{roughness:.85}),[g,.09,x],.008,n);p.rotation.z=Math.PI/2,te(new pt(.045,.045,.065,12),i,[0,0,0],0,p)}let s=new Ye;s.position.set(0,.55,0),n.add(s),te(En(.52,.48,.42,.06),e,[0,0,0],.014,s);for(let g=0;g<4;g++)te(new xe(.02,.1,.005),t,[-.12+g*.08,-.16,-.212],0,s);te(new xe(.53,.04,.43),t,[0,-.2,0],0,s);let o=te(En(.38,.24,.03,.02),Ge(1054752,{roughness:.15}),[0,.06,.205],.006,s),a=new vt({color:0,emissive:6288383,emissiveIntensity:2.2});for(let g of[-.08,.08]){let x=new ye(new br(.035,16),a);x.scale.y=1.3,x.position.set(g,.02,.017),o.add(x)}let l=new ye(new Yn(.045,.008,6,12,Math.PI),a);l.position.set(0,-.045,.017),l.rotation.z=Math.PI,o.add(l),te(new pt(.012,.012,.2,6),i,[.15,.33,-.08],0,s);let c=new ye(new Ft(.035,12,10),new vt({color:2228224,emissive:16728160,emissiveIntensity:2}));c.position.set(.15,.44,-.08),s.add(c);let h=g=>{let x=new Ye;x.position.set(g*.29,.1,.05),n.add(x),x.position.y=.65,te(new Ft(.05,12,10),t,[0,0,0],.008,x);let p=te(new pt(.03,.03,.24,10),i,[0,-.1,.07],.008,x);p.rotation.x=-.8;for(let m of[-1,1])te(new xe(.015,.07,.03),t,[m*.025,-.15,0],0,p);return x},f=h(-1),u=h(1),d=new Ye;return d.position.set(0,.82,.05),n.add(d),n.userData.rig={body:s,bulb:c,armL:f,armR:u,carry:d,robot:!0},n.userData.t=Math.random()*10,Kx(n)}function jx(n,e,t,i){let r=n.userData.rig;n.userData.t+=e*(t?9:i?12:2);let s=n.userData.t;if(r.robot){r.body.position.y=.55+(t?Math.abs(Math.sin(s))*.05:Math.sin(s)*.01),r.bulb.scale.setScalar(i?1+.3*Math.abs(Math.sin(s*2)):1),r.armL.rotation.x=i?Math.sin(s)*.6:0,r.armR.rotation.x=i?-Math.sin(s)*.6:0;return}let o=t?Math.sin(s)*.6:0;r.legL.rotation.x=o,r.legR.rotation.x=-o,i?(r.armL.rotation.x=-.75+Math.sin(s)*.35,r.armR.rotation.x=-.75-Math.sin(s)*.35,r.armL.userData.fore.rotation.x=-.7+Math.sin(s*1.3)*.25,r.armR.userData.fore.rotation.x=-.7-Math.sin(s*1.3)*.25):r.carry.children.length?(r.armL.rotation.x=-1.1,r.armR.rotation.x=-1.1,r.armL.userData.fore.rotation.x=r.armR.userData.fore.rotation.x=-.35):(r.armL.rotation.x=-o*.8,r.armR.rotation.x=o*.8,r.armL.userData.fore.rotation.x=r.armR.userData.fore.rotation.x=-.15-Math.abs(o)*.3),r.body.position.y=r.bodyY+(t?Math.abs(Math.sin(s))*.04:Math.sin(s*.5)*.01),r.head.position.y=r.headY+(t?Math.abs(Math.sin(s))*.05:Math.sin(s*.5)*.015),r.head.rotation.z=i?Math.sin(s*.5)*.08:0}var wa={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:\`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}\`,fragmentShader:\`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}\`};var Ui=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},$w=new ro(-1,1,1,-1,0,1),d0=class extends Fn{constructor(){super(),this.setAttribute("position",new $t([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new $t([0,2,0,0,2,0],2))}},Vw=new d0,Us=class{constructor(e){this._mesh=new ye(Vw,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,$w)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var gu=class extends Ui{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof On?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Wi.clone(e.uniforms),this.material=new On({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Us(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var pc=class extends Ui{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let r=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),s.buffers.stencil.setFunc(r.ALWAYS,o,4294967295),s.buffers.stencil.setClear(a),s.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(r.EQUAL,1,4294967295),s.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),s.buffers.stencil.setLocked(!0)}},xu=class extends Ui{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var yu=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new Ee);this._width=i.width,this._height=i.height,t=new Dn(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Wn}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new gu(wa),this.copyPass.material.blending=Vn,this.timer=new Al}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let r=0,s=this.passes.length;r<s;r++){let o=this.passes[r];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(r),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),o.needsSwap){if(i){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}pc!==void 0&&(o instanceof pc?i=!0:o instanceof xu&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new Ee);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(i,r),this.renderTarget2.setSize(i,r);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(i,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var vu=class extends Ui{constructor(e,t,i=null,r=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=r,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new it}render(e,t,i){let r=e.autoClear;e.autoClear=!1;let s,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=r}};var mc={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new Ee},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new wt},cameraProjectionMatrixInverse:{value:new wt},cameraWorldMatrix:{value:new wt},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new k(-1,-1,-1)},sceneBoxMax:{value:new k(1,1,1)}},vertexShader:\`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}\`,fragmentShader:\`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif
			
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				#if PERSPECTIVE_CAMERA == 1
					vec3 viewDir = normalize(-viewPos.xyz);
				#else
					vec3 viewDir = vec3(0., 0., 1.);
				#endif
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}\`},gc={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:\`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}\`,fragmentShader:\`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}\`},Mu={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:\`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}\`,fragmentShader:\`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}\`};function ey(n=5){let e=Math.floor(n)%2===0?Math.floor(n)+1:Math.floor(n),t=Ww(e),i=t.length,r=new Uint8Array(i*4);for(let o=0;o<i;++o){let a=t[o],l=2*Math.PI*a/i,c=new k(Math.cos(l),Math.sin(l),0).normalize();r[o*4]=(c.x*.5+.5)*255,r[o*4+1]=(c.y*.5+.5)*255,r[o*4+2]=127,r[o*4+3]=255}let s=new Qr(r,e,e);return s.wrapS=oi,s.wrapT=oi,s.needsUpdate=!0,s}function Ww(n){let e=Math.floor(n)%2===0?Math.floor(n)+1:Math.floor(n),t=e*e,i=Array(t).fill(0),r=Math.floor(e/2),s=e-1;for(let o=1;o<=t;){if(r===-1&&s===e?(s=e-2,r=0):(s===e&&(s=0),r<0&&(r=e-1)),i[r*e+s]!==0){s-=2,r++;continue}else i[r*e+s]=o++;s++,r--}return i}var xc={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:p0(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new Ee},cameraProjectionMatrixInverse:{value:new wt},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:\`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}\`,fragmentShader:\`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}\`};function p0(n,e,t){let i=Xw(n,e,t),r="vec3[SAMPLES](";for(let s=0;s<n;s++){let o=i[s];r+=\`vec3(\${o.x}, \${o.y}, \${o.z})\${s<n-1?",":")"}\`}return r}function Xw(n,e,t){let i=[];for(let r=0;r<n;r++){let s=2*Math.PI*e*r/n,o=Math.pow(r/(n-1),t);i.push(new k(Math.cos(s),Math.sin(s),o))}return i}var _u=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let i,r,s,o=.5*(Math.sqrt(3)-1),a=(e+t)*o,l=Math.floor(e+a),c=Math.floor(t+a),h=(3-Math.sqrt(3))/6,f=(l+c)*h,u=l-f,d=c-f,g=e-u,x=t-d,p,m;g>x?(p=1,m=0):(p=0,m=1);let v=g-p+h,_=x-m+h,M=g-1+2*h,T=x-1+2*h,w=l&255,y=c&255,S=this.perm[w+this.perm[y]]%12,P=this.perm[w+p+this.perm[y+m]]%12,A=this.perm[w+1+this.perm[y+1]]%12,L=.5-g*g-x*x;L<0?i=0:(L*=L,i=L*L*this._dot(this.grad3[S],g,x));let O=.5-v*v-_*_;O<0?r=0:(O*=O,r=O*O*this._dot(this.grad3[P],v,_));let V=.5-M*M-T*T;return V<0?s=0:(V*=V,s=V*V*this._dot(this.grad3[A],M,T)),70*(i+r+s)}noise3d(e,t,i){let r,s,o,a,c=(e+t+i)*.3333333333333333,h=Math.floor(e+c),f=Math.floor(t+c),u=Math.floor(i+c),d=1/6,g=(h+f+u)*d,x=h-g,p=f-g,m=u-g,v=e-x,_=t-p,M=i-m,T,w,y,S,P,A;v>=_?_>=M?(T=1,w=0,y=0,S=1,P=1,A=0):v>=M?(T=1,w=0,y=0,S=1,P=0,A=1):(T=0,w=0,y=1,S=1,P=0,A=1):_<M?(T=0,w=0,y=1,S=0,P=1,A=1):v<M?(T=0,w=1,y=0,S=0,P=1,A=1):(T=0,w=1,y=0,S=1,P=1,A=0);let L=v-T+d,O=_-w+d,V=M-y+d,N=v-S+2*d,X=_-P+2*d,j=M-A+2*d,q=v-1+3*d,Me=_-1+3*d,Z=M-1+3*d,ie=h&255,ae=f&255,Ie=u&255,z=this.perm[ie+this.perm[ae+this.perm[Ie]]]%12,C=this.perm[ie+T+this.perm[ae+w+this.perm[Ie+y]]]%12,H=this.perm[ie+S+this.perm[ae+P+this.perm[Ie+A]]]%12,G=this.perm[ie+1+this.perm[ae+1+this.perm[Ie+1]]]%12,$=.6-v*v-_*_-M*M;$<0?r=0:($*=$,r=$*$*this._dot3(this.grad3[z],v,_,M));let W=.6-L*L-O*O-V*V;W<0?s=0:(W*=W,s=W*W*this._dot3(this.grad3[C],L,O,V));let pe=.6-N*N-X*X-j*j;pe<0?o=0:(pe*=pe,o=pe*pe*this._dot3(this.grad3[H],N,X,j));let Qe=.6-q*q-Me*Me-Z*Z;return Qe<0?a=0:(Qe*=Qe,a=Qe*Qe*this._dot3(this.grad3[G],q,Me,Z)),32*(r+s+o+a)}noise4d(e,t,i,r){let s=this.grad4,o=this.simplex,a=this.perm,l=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,h,f,u,d,g,x=(e+t+i+r)*l,p=Math.floor(e+x),m=Math.floor(t+x),v=Math.floor(i+x),_=Math.floor(r+x),M=(p+m+v+_)*c,T=p-M,w=m-M,y=v-M,S=_-M,P=e-T,A=t-w,L=i-y,O=r-S,V=P>A?32:0,N=P>L?16:0,X=A>L?8:0,j=P>O?4:0,q=A>O?2:0,Me=L>O?1:0,Z=V+N+X+j+q+Me,ie=o[Z][0]>=3?1:0,ae=o[Z][1]>=3?1:0,Ie=o[Z][2]>=3?1:0,z=o[Z][3]>=3?1:0,C=o[Z][0]>=2?1:0,H=o[Z][1]>=2?1:0,G=o[Z][2]>=2?1:0,$=o[Z][3]>=2?1:0,W=o[Z][0]>=1?1:0,pe=o[Z][1]>=1?1:0,Qe=o[Z][2]>=1?1:0,be=o[Z][3]>=1?1:0,Ve=P-ie+c,Ae=A-ae+c,ee=L-Ie+c,_e=O-z+c,me=P-C+2*c,Re=A-H+2*c,F=L-G+2*c,de=O-$+2*c,Q=P-W+3*c,Se=A-pe+3*c,we=L-Qe+3*c,$e=O-be+3*c,D=P-1+4*c,xt=A-1+4*c,rt=L-1+4*c,Ht=O-1+4*c,Ce=p&255,nn=m&255,ot=v&255,ht=_&255,R=a[Ce+a[nn+a[ot+a[ht]]]]%32,b=a[Ce+ie+a[nn+ae+a[ot+Ie+a[ht+z]]]]%32,K=a[Ce+C+a[nn+H+a[ot+G+a[ht+$]]]]%32,Te=a[Ce+W+a[nn+pe+a[ot+Qe+a[ht+be]]]]%32,ge=a[Ce+1+a[nn+1+a[ot+1+a[ht+1]]]]%32,Le=.6-P*P-A*A-L*L-O*O;Le<0?h=0:(Le*=Le,h=Le*Le*this._dot4(s[R],P,A,L,O));let Ne=.6-Ve*Ve-Ae*Ae-ee*ee-_e*_e;Ne<0?f=0:(Ne*=Ne,f=Ne*Ne*this._dot4(s[b],Ve,Ae,ee,_e));let se=.6-me*me-Re*Re-F*F-de*de;se<0?u=0:(se*=se,u=se*se*this._dot4(s[K],me,Re,F,de));let ce=.6-Q*Q-Se*Se-we*we-$e*$e;ce<0?d=0:(ce*=ce,d=ce*ce*this._dot4(s[Te],Q,Se,we,$e));let ke=.6-D*D-xt*xt-rt*rt-Ht*Ht;return ke<0?g=0:(ke*=ke,g=ke*ke*this._dot4(s[ge],D,xt,rt,Ht)),27*(h+f+u+d+g)}_dot(e,t,i){return e[0]*t+e[1]*i}_dot3(e,t,i,r){return e[0]*t+e[1]*i+e[2]*r}_dot4(e,t,i,r,s){return e[0]*t+e[1]*i+e[2]*r+e[3]*s}};var yc=class n extends Ui{constructor(e,t,i=512,r=512,s,o,a){super(),this.width=i,this.height=r,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=ey(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new Dn(this.width,this.height,{type:Wn,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new On({defines:Object.assign({},mc.defines),uniforms:Wi.clone(mc.uniforms),vertexShader:mc.vertexShader,fragmentShader:mc.fragmentShader,blending:Vn,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new Ml,this.normalMaterial.blending=Vn,this.pdMaterial=new On({defines:Object.assign({},xc.defines),uniforms:Wi.clone(xc.uniforms),vertexShader:xc.vertexShader,fragmentShader:xc.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new On({defines:Object.assign({},gc.defines),uniforms:Wi.clone(gc.uniforms),vertexShader:gc.vertexShader,fragmentShader:gc.fragmentShader,blending:Vn}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new On({uniforms:Wi.clone(wa.uniforms),vertexShader:wa.vertexShader,fragmentShader:wa.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:Cl,blendDst:ao,blendEquation:$i,blendSrcAlpha:Rl,blendDstAlpha:ao,blendEquationAlpha:$i}),this.blendMaterial=new On({uniforms:Wi.clone(Mu.uniforms),vertexShader:Mu.vertexShader,fragmentShader:Mu.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:Zh,blendSrc:Cl,blendDst:ao,blendEquation:$i,blendSrcAlpha:Rl,blendDstAlpha:ao,blendEquationAlpha:$i}),this._fsQuad=new Us(null),this._originalClearColor=new it,this.setGBuffer(s?s.depthTexture:void 0,s?s.normalTexture:void 0),o!==void 0&&this.updateGtaoMaterial(o),a!==void 0&&this.updatePdMaterial(a)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let r=new rr;r.format=or,r.type=es,this.normalRenderTarget=new Dn(this.width,this.height,{minFilter:An,magFilter:An,type:Wn,depthTexture:r})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let i=this.normalTexture?1:0;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=i,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=i,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=p0(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,i){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case n.OUTPUT.Off:break;case n.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=Vn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case n.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=Vn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case n.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=Vn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case n.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case n.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=Vn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case n.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=Vn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,i,r,s){e.getClearColor(this._originalClearColor);let o=e.getClearAlpha(),a=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(s||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=a,e.setClearColor(this._originalClearColor),e.setClearAlpha(o)}_renderOverride(e,t,i,r,s){e.getClearColor(this._originalClearColor);let o=e.getClearAlpha(),a=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,r=t.clearColor||r,s=t.clearAlpha||s,r!=null&&(e.setClearColor(r),e.setClearAlpha(s||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=a,e.setClearColor(this._originalClearColor),e.setClearAlpha(o)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(i){(i.isPoints||i.isLine||i.isLine2)&&i.visible&&(i.visible=!1,t.push(i))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new _u,i=e*e*4,r=new Uint8Array(i);for(let o=0;o<e;o++)for(let a=0;a<e;a++){let l=o,c=a;r[(o*e+a)*4]=(t.noise(l,c)*.5+.5)*255,r[(o*e+a)*4+1]=(t.noise(l+e,c)*.5+.5)*255,r[(o*e+a)*4+2]=(t.noise(l,c+e)*.5+.5)*255,r[(o*e+a)*4+3]=(t.noise(l+e,c+e)*.5+.5)*255}let s=new Qr(r,e,e,Ii,ai);return s.wrapS=oi,s.wrapT=oi,s.needsUpdate=!0,s}};yc.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var vc={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:\`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}\`,fragmentShader:\`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}\`};var bu=class extends Ui{constructor(){super(),this.isOutputPass=!0,this.uniforms=Wi.clone(vc.uniforms),this.material=new Jo({name:vc.name,uniforms:this.uniforms,vertexShader:vc.vertexShader,fragmentShader:vc.fragmentShader}),this._fsQuad=new Us(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Dt.getTransfer(this._outputColorSpace)===Wt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Pl?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Ll?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Il?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===lo?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Dl?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Nl?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===kl&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Su=class extends no{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new xe;e.deleteAttribute("uv");let t=new vt({side:_n}),i=new vt,r=new Gi(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let s=new ye(e,t);s.position.set(-.757,13.219,.717),s.scale.set(31.713,28.305,28.591),this.add(s);let o=new nr(e,i,6),a=new Un;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),o.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),o.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),o.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),o.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),o.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),o.setMatrixAt(5,a.matrix),this.add(o);let l=new ye(e,Ta(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new ye(e,Ta(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new ye(e,Ta(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let f=new ye(e,Ta(43));f.position.set(-.462,8.89,14.52),f.scale.set(4.38,5.441,.088),this.add(f);let u=new ye(e,Ta(20));u.position.set(3.235,11.486,-12.541),u.scale.set(2.5,2,.1),this.add(u);let d=new ye(e,Ta(100));d.position.set(0,20,0),d.scale.set(1,.1,1),this.add(d)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Ta(n){return new _l({color:0,emissive:16777215,emissiveIntensity:n})}var qw=\`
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
/* Strahlenkranz hinter gro\\xDFen Treffern */
.tcg-rays { position: absolute; left: 50%; top: 50%; width: 520px; height: 520px; margin: -260px 0 0 -260px; border-radius: 50%; pointer-events: none; z-index: -1;
  -webkit-mask: radial-gradient(circle, #000 18%, transparent 68%); mask: radial-gradient(circle, #000 18%, transparent 68%); animation: tcgSpin 9s linear infinite; }
.tcg-rays.r-R { background: repeating-conic-gradient(rgba(255,214,90,.75) 0 8deg, transparent 8deg 22deg); }
.tcg-rays.r-M { background: repeating-conic-gradient(rgba(255,122,26,.85) 0 7deg, rgba(255,214,90,.45) 7deg 11deg, transparent 11deg 20deg); animation-duration: 6s; }
.tcg-rays.r-S { background: repeating-conic-gradient(#ff5d8f 0 6deg, transparent 6deg 12deg, #ffe066 12deg 18deg, transparent 18deg 24deg, #47d4ff 24deg 30deg, transparent 30deg 36deg, #9b6bff 36deg 42deg, transparent 42deg 48deg); opacity: .8; animation-duration: 7s; }
.tcg.sway { animation: tcgSway 3s ease-in-out infinite; }
.tcg.sway.r-M { animation: tcgSway 3s ease-in-out infinite, tcgPulse 1.8s ease-in-out infinite; }
@keyframes tcgGlint { 0% { background-position: 130% 0; } 55%, 100% { background-position: -30% 0; } }
@keyframes tcgEmbers { from { background-position: 0 0, 11px 7px, 5px 19px; } to { background-position: 6px -106px, 3px -82px, 12px -93px; } }
@keyframes tcgPulse { 0%, 100% { filter: drop-shadow(0 0 4px rgba(255,122,26,.55)); } 50% { filter: drop-shadow(0 0 12px rgba(255,150,40,.95)); } }
@keyframes tcgHolo { from { background-position: 0% 0%; } to { background-position: 100% 100%; } }
@keyframes tcgTwinkle { from { opacity: .25; } to { opacity: .9; } }
@keyframes tcgSpin { to { transform: rotate(360deg); } }
@keyframes tcgSway { 0%, 100% { transform: perspective(900px) rotateY(-9deg) rotateX(3deg); } 50% { transform: perspective(900px) rotateY(9deg) rotateX(-3deg); } }
\`,ty=!1;function Zw(){if(ty||typeof ve>"u")return;ty=!0;let n=ve.createElement("style");n.textContent=qw,ve.head.appendChild(n)}function m0(n){return Zw(),n.querySelector(":scope > .fx")||n.appendChild(Object.assign(ve.createElement("i"),{className:"fx"})),n}function ny(n,e,t=""){let i=ve.createElement("div");i.className=\`tcg r-\${e} \${t}\`.trim();let r=ve.createElement("img");return r.src=n,r.alt="",r.draggable=!1,i.appendChild(r),m0(i)}function iy(n,e=14){return n.classList.add("tilt"),n.addEventListener("pointermove",t=>{let i=n.getBoundingClientRect(),r=(t.clientX-i.left)/i.width,s=(t.clientY-i.top)/i.height;n.style.setProperty("--mx",\`\${(r*100).toFixed(1)}%\`),n.style.setProperty("--my",\`\${(s*100).toFixed(1)}%\`),n.style.setProperty("--ry",\`\${((r-.5)*e*2).toFixed(1)}deg\`),n.style.setProperty("--rx",\`\${((.5-s)*e*2).toFixed(1)}deg\`)}),n.addEventListener("pointerleave",()=>{n.style.setProperty("--rx","0deg"),n.style.setProperty("--ry","0deg")}),n}function ry(n){let e=ve.createElement("div");return e.className=\`tcg-rays r-\${n}\`,e}var zt=n=>ve.getElementById(n),Mc=null;function ay(){if(!Mc)try{Mc=new(We.AudioContext||We.webkitAudioContext)}catch{return null}return Mc.state==="suspended"&&Mc.resume(),Mc}function cn(n,e,t="sine",i=.08,r=0,s=0){let o=ay();if(!o)return;let a=o.currentTime+r,l=o.createOscillator(),c=o.createGain();l.type=t,l.frequency.setValueAtTime(n,a),s&&l.frequency.exponentialRampToValueAtTime(Math.max(40,n+s),a+e),c.gain.setValueAtTime(i,a),c.gain.exponentialRampToValueAtTime(1e-4,a+e),l.connect(c),c.connect(o.destination),l.start(a),l.stop(a+e+.02)}function xo(n,e=.12,t="highpass",i=1800){let r=ay();if(!r)return;let s=r.createBuffer(1,r.sampleRate*n,r.sampleRate),o=s.getChannelData(0);for(let h=0;h<o.length;h++)o[h]=(Math.random()*2-1)*(1-h/o.length);let a=r.createBufferSource();a.buffer=s;let l=r.createBiquadFilter();l.type=t,l.frequency.value=i;let c=r.createGain();c.gain.value=e,a.connect(l),l.connect(c),c.connect(r.destination),a.start()}var Mt={grab:()=>cn(520,.08,"triangle",.06,0,200),drop:()=>cn(300,.1,"triangle",.06,0,-120),rip:(n=0)=>{xo(.22,.1,"highpass",1800+Math.min(40,n)*60),cn(180+Math.min(40,n)*12,.06,"triangle",.03,.02,120)},crinkle:()=>xo(.05,.035,"bandpass",3500+Math.random()*2500),step:(n=0,e=!1)=>{cn(n%2?95:82,.09,"sine",e?.09:.065,0,-35),xo(.07,e?.05:.035,"lowpass",n%2?900:750)},stamp:()=>{cn(140,.08,"square",.05),cn(90,.12,"sine",.08,.02)},coin:()=>{cn(988,.08,"square",.04),cn(1319,.18,"square",.04,.07)},rare:()=>[523,659,784,1047].forEach((n,e)=>cn(n,.18,"triangle",.06,e*.07)),mythic:()=>[523,659,784,1047,1319,1568].forEach((n,e)=>cn(n,.25,"square",.045,e*.06)),buy:()=>{cn(660,.08,"triangle",.06),cn(880,.14,"triangle",.06,.08)},nope:()=>cn(160,.15,"sawtooth",.04),unlock:()=>[392,523,659,784,1047,1319].forEach((n,e)=>cn(n,.35,"triangle",.07,e*.12))},Kw=["EG","1. Stock","2. Stock","3. Stock","Dachboden"];function ly(n,e,t){zt("money").textContent=un(n.money),zt("counter").textContent=\`\${ft(t.left)} Packs \\xFCbrig\`;let i=t.next?Math.min(1,t.done/.98):t.done;zt("progress-fill").style.width=\`\${(i*100).toFixed(2)}%\`;let r=(t.done*100).toFixed(1).replace(".",","),s=Kw[t.floor];zt("progress-text").textContent=t.next?\`\${s}: \${r} % von 98 % bis zum \${t.next}\`:\`\${s}: \${r} % ge\\xF6ffnet\`;let o=n.hands,a="H\\xE4nde frei";o.kind==="packs"&&(a=\`\${ft(o.n)} / \${ft(e.carry)} Packs in der Hand\`),o.kind==="graded"&&(a=\`\${ft(o.n)} gegradete Karten (\${un(o.value*e.valueMult)})\`),n.inProgress.length&&(a+=\` \\xB7 rei\\xDFe \${ft(n.inProgress.reduce((c,h)=>c+h.n,0))} auf\`),n.pocket.n&&(a+=\` \\xB7 Inventar [I]: \${ft(n.pocket.n)} Karten (\${un(n.pocket.v*e.valueMult)})\`),n.streak>0&&(a+=\` \\xB7 \\u{1F340} Gl\\xFCcksstr\\xE4hne \${n.streak}\`),zt("hands").textContent=a;let l=zt("build");l.style.display=t.build?"block":"none",t.build&&l.textContent!==t.build&&(l.textContent=t.build)}function Eu(n){let e=zt("prompt");e.textContent!==n&&(e.textContent=n),e.style.opacity=n?1:0}var sy=null;function tn(n,e=""){let t=zt("toast");t.textContent=n,t.className=\`show \${e}\`,St(sy),sy=nt(()=>{t.className=""},2200)}function Aa(n,e){let t=zt("banner");t.innerHTML=\`<b>\${n}</b><span>\${e}</span>\`,t.className="show",nt(()=>{t.className=""},5e3)}function Fs(n,e,t,i=""){let r=ve.createElement("div");r.className=\`float \${i}\`,r.textContent=n,r.style.left=\`\${e}px\`,r.style.top=\`\${t}px\`,zt("floats").appendChild(r),nt(()=>r.remove(),1300)}var oy=n=>n.replace(/(\\d)\\.(\\d)/g,"$1,$2"),Si="regal",yo=1,cy=null,Zi="",g0=()=>null,kr={},Yw=[{id:"etagen",name:"Etagen",icon:"\\u{1F3E2}"},{id:"einrichtung",name:"Einrichtung",icon:"\\u{1F3D7}\\uFE0F"},{id:"personal",name:"Personal",icon:"\\u{1F465}"}],hy=n=>({opened:n.stats.opened,levels:n.levels,reached:n.reached||0});function x0(n){Si=n,Zi=""}function fy(n,e,t,i,r={}){cy=n,g0=i,kr=r;let s=zt("tabs");s.innerHTML="";for(let a of[...Bp,...Yw]){let l=ve.createElement("button");l.dataset.tab=a.id,l.innerHTML=\`\${a.icon} \${a.name}<i></i>\`,l.onclick=()=>{Si=a.id,Zi="",vo(g0())},s.appendChild(l)}let o=zt("buy-amount");o.innerHTML="";for(let[a,l]of[["\\xD71",1],["\\xD710",10],["Max",1/0]]){let c=ve.createElement("button");c.textContent=a,c.onclick=()=>{yo=l,Zi="",vo(g0())},c.dataset.v=String(l),o.appendChild(c)}zt("menu-close").onclick=e,zt("menu-reset").onclick=()=>{if(zt("menu-reset").dataset.armed){t();return}zt("menu-reset").dataset.armed="1",zt("menu-reset").textContent="Wirklich? Nochmal klicken",nt(()=>{delete zt("menu-reset").dataset.armed,zt("menu-reset").textContent="Spielstand zur\\xFCcksetzen"},3e3)}}function Qw(n,e,t){let i=e.levels[n.id]||0,r=ki(n),s=i>=r,o=ve.createElement("div");if(o.dataset.id=n.id,!ma(n,hy(e)))return o.className="up locked"+(n.key?" key":""),o.innerHTML=\`<div class="up-head"><b>\\u{1F512} \${n.key?"Gamechanger":n.name}</b></div>
      <div class="up-desc">Freischalten: \${j1(n)}</div>\`,o;let a=n.key?1:Math.max(1,Math.min(r-i,yo===1/0?1:yo)),l=ga({...e.levels,[n.id]:Math.min(r,i+a)}),c=ex(n,i),h=eu(n);return o.className="up"+(n.key?" key":""),o.innerHTML=\`
    \${n.key?'<div class="badge">GAMECHANGER</div>':""}
    <div class="up-head"><b>\${n.name}</b><small>\${n.key?s?"aktiv":"":\`Stufe \${i} / \${r}\${r<fo(n)?" \\u{1F512}":""}\`}</small></div>
    <div class="up-desc">\${oy(n.desc(t))} \${s||n.key?"":\`<span>\${oy(n.next(t,l))}</span>\`}</div>
    \${h?\`<div class="up-cap">Etagen-Grenze \\xB7 \${h}</div>\`:""}
    \${c?\`<div class="up-mile">Meilenstein Stufe \${c}: Wirkung \\xD72<i style="width:\${i%n.every/n.every*100}%"></i></div>\`:""}
    <button></button>\`,o.querySelector("button").onclick=()=>cy(n,n.key?1:yo),o}function vo(n){let e=ga(n.levels);if(zt("menu-money").textContent=un(n.money),zt("buy-amount").style.visibility=Si==="einrichtung"||Si==="personal"||Si==="etagen"?"hidden":"",Si==="etagen")return jw(n);if(Si==="einrichtung")return eT(n);if(Si==="personal")return tT(n);let t=hy(n),i=is.filter(o=>ma(o,t)).map(o=>o.id).join(","),r=\`\${Si}|\${yo}|\${JSON.stringify(n.levels)}|\${i}\`,s=zt("upgrades");if(r!==Zi){Zi=r;for(let a of zt("tabs").children)a.classList.toggle("on",a.dataset.tab===Si);for(let a of zt("buy-amount").children)a.classList.toggle("on",a.dataset.v===String(yo));s.innerHTML="";let o=is.filter(a=>a.cat===Si);o.sort((a,l)=>ma(l,t)-ma(a,t)||(l.key?1:0)-(a.key?1:0));for(let a of o)s.appendChild(Qw(a,n,e))}for(let o of zt("tabs").children){let a=is.some(l=>l.cat===o.dataset.tab&&ma(l,t)&&(n.levels[l.id]||0)<ki(l)&&n.money>=Is(l,n.levels[l.id]||0));o.classList.toggle("dot",a)}for(let o of s.querySelectorAll(".up[data-id]:not(.locked)")){let a=is.find(m=>m.id===o.dataset.id),l=n.levels[a.id]||0,c=l>=ki(a),h=a.key?1:yo,{n:f,cost:u}=tu(a,l,n.money,h);h===1/0&&f===0&&!c&&(f=1,u=Is(a,l));let d=!c&&f>0&&n.money>=u;o.classList.toggle("maxed",c),o.classList.toggle("can",d);let g=o.querySelector("button");g.disabled=!d;let x=c&&!a.key&&l<fo(a),p=c?a.key?"Gekauft":x?"Grenze dieser Etage":"Maximal":\`\${f>1?\`+\${f} \\xB7 \`:""}\${un(u)}\`;g.textContent!==p&&(g.textContent=p)}}function _c(){Zi=""}var Jw=n=>n>=1e9?\`\${(n/1e9).toLocaleString("de-DE",{maximumFractionDigits:1})} Mrd.\`:n>=1e6?\`\${(n/1e6).toLocaleString("de-DE",{maximumFractionDigits:1})} Mio.\`:ft(n);function jw(n){let e=zt("upgrades"),t=kr.floorInfo?kr.floorInfo():[],i=t.filter(a=>a.name),r=t.find(a=>!a.name)||{},s=\`etagen|\${i.map(a=>\`\${a.open}\${a.here}\${Math.floor(a.left/Math.max(1,a.packs/1e3))}\`).join(",")}|\${r.grass}|\${r.won}\`;for(let a of zt("tabs").children)a.classList.toggle("on",a.dataset.tab===Si);if(s===Zi)return;if(Zi=s,e.innerHTML="",r.grass||r.won){let a=ve.createElement("div");a.className="up key grass"+(r.won?" maxed":" can"),a.innerHTML=\`<div class="badge">LETZTES UPGRADE</div>
      <div class="up-head"><b>\\u{1F331} Gras anfassen</b><small>\${r.won?"erledigt":"kostenlos"}</small></div>
      <div class="up-desc">Der Laden ist leer. Jedes einzelne Pack ist ge\\xF6ffnet. Zeit, mal rauszugehen.</div>
      <button \${r.won?"disabled":""}>\${r.won?"Gewonnen!":"0,00 $ \\u2013 Gras anfassen"}</button>\`,a.querySelector("button").onclick=()=>kr.touchGrass(),e.appendChild(a)}let o=ve.createElement("div");o.className="up note",o.innerHTML='<b>F\\xFCnf Etagen voller Packs</b><div class="up-desc">Jede Etage ist gr\\xF6\\xDFer und voller als die darunter, mit teureren Boostern. Bei 98 % geht die Treppe zur n\\xE4chsten Etage auf, und neue Upgrades werden frei. Deine Upgrades, Stationen und Helfer nimmst du mit. Sind alle Etagen leer, hast du gewonnen.</div>',e.appendChild(o);for(let a of i){let l=1-a.left/a.packs,c=ve.createElement("div");c.className="up floor"+(a.open?"":" locked")+(a.here?" here":""),c.innerHTML=\`
      <div class="up-head"><b>\${a.open?"":"\\u{1F512} "}\${a.name}</b></div>
      <div class="up-desc">\${Jw(a.packs)} Packs \\xB7 \${a.booster} \\xB7 Kartenwert \\xD7\${a.value}<br><span>\${a.open?\`\${ft(a.left)} \\xFCbrig \\xB7 \${(l*100).toFixed(1).replace(".",",")} % ge\\xF6ffnet\`:"\\xD6ffnet bei 98 % der Etage darunter"}</span></div>
      <div class="up-mile"><i style="width:\${(l*100).toFixed(2)}%"></i></div>
      <button \${a.open&&!a.here?"":"disabled"}>\${a.here?"Du bist hier":a.open?"Hingehen":"Gesperrt"}</button>\`,c.querySelector("button").onclick=()=>kr.travel(a.f),e.appendChild(c)}}function uy(n,e){zt("win-stats").textContent=\`\${ft(n.opened)} Packs ge\\xF6ffnet \\xB7 \${un(n.earned)} verdient\`,zt("win").classList.add("show"),zt("win-close").onclick=()=>{zt("win").classList.remove("show"),e()}}function eT(n){let e=zt("upgrades"),t=\`einrichtung|\${JSON.stringify(n.levels)}|\${JSON.stringify(n.storage)}|\${n.stations.length}|\${n.reached}\`;if(t!==Zi){Zi=t;for(let r of zt("tabs").children)r.classList.toggle("on",r.dataset.tab===Si);e.innerHTML="";let i=ve.createElement("div");i.className="up note",i.innerHTML='<b>Laden einrichten</b><div class="up-desc">Der erste \\xD6ffnungstisch kommt automatisch mit dem ersten NPC-\\xD6ffner, die erste Sammelstation mit dem ersten Regal-Roboter, die erste Grading-Station mit dem Upgrade \\u201EGrading-Tisch\\u201C. Weitere stellst du selbst auf. Im Erdgeschoss ist nur wenig Platz f\\xFCr Helfer-Stationen, jede neue Etage erlaubt mehr. Im Laden <b>B</b> dr\\xFCcken: Stationen anklicken zum Versetzen, <b>R</b> dreht, <b>Entf</b> baut Stationen ab und entfernt Deko. Helfer verteilst du im Reiter \\u201EPersonal\\u201C oder per Klick auf den Helfer.</div>',e.appendChild(i);for(let r of Wp){let s=n.levels[r.id]||0,o=n.stations.filter(h=>h.type===r.type).length,a=n.storage[r.type]||0,l=ve.createElement("div");l.className="up",l.dataset.fid=r.id,l.innerHTML=\`
        <div class="up-head"><b>\${r.name}</b><small>\${s} / \${ki(r)} gekauft\${ki(r)<fo(r)?" \\u{1F512}":""}</small></div>
        <div class="up-desc">\${r.desc}<br><span>\${o} aufgestellt\${a?\` \\xB7 \${a} im Lager\`:""}</span></div>
        \${eu(r)?\`<div class="up-cap">Etagen-Grenze \\xB7 \${eu(r)}</div>\`:""}
        <button class="buy"></button>\${a?'<button class="place">Jetzt aufstellen</button>':""}\`,l.querySelector(".buy").onclick=()=>kr.buyFurniture(r);let c=l.querySelector(".place");c&&(c.onclick=()=>kr.place(r.type)),e.appendChild(l)}}for(let i of e.querySelectorAll(".up[data-fid]")){let r=Wp.find(f=>f.id===i.dataset.fid),s=n.levels[r.id]||0,o=s>=ki(r),a=Is(r,s),l=!o&&n.money>=a;i.className="up"+(o?" maxed":l?" can":"");let c=i.querySelector(".buy");c.disabled=!l;let h=o?s<fo(r)?ki(r)?"Grenze dieser Etage":"Ab 1. Stock":"Maximal":un(a);c.textContent!==h&&(c.textContent=h)}}function tT(n){let e=zt("upgrades"),t=kr.crew?kr.crew():[],i=\`personal|\${JSON.stringify(t)}\`;if(i!==Zi){Zi=i;for(let r of zt("tabs").children)r.classList.toggle("on",r.dataset.tab===Si);if(e.innerHTML="",!t.length){let r=ve.createElement("div");r.className="up note",r.innerHTML='<b>Noch keine Helfer</b><div class="up-desc">Helfer gibt es im Reiter \\u201EHelfer\\u201C (im Erdgeschoss nur wenige, jede Etage erlaubt mehr). Danach teilst du sie hier den Stationen zu.</div>',e.appendChild(r);return}for(let r of t){let s=ve.createElement("div");s.className="up crew",s.innerHTML=\`<div class="up-head"><b>\${r.name}</b></div><div class="opts"></div>\`;let o=s.querySelector(".opts");for(let a of r.options){let l=ve.createElement("button");l.textContent=a.info?\`\${a.label} (\${a.info})\`:a.label,a.id===r.current&&l.classList.add("on"),l.disabled=a.full&&a.id!==r.current,l.onclick=()=>kr.assign(r.kind,r.slot,a.id),o.appendChild(l)}e.appendChild(s)}}}var Ru=[{name:"",color:"#ffffff",glow:"rgba(255,255,255,.6)"},{name:"GUTER ZUG!",color:"#ffcf40",glow:"rgba(255,207,64,.9)"},{name:"MYTHIC!",color:"#ff7a1a",glow:"rgba(255,122,26,.95)"},{name:"EPISCH!",color:"#c23bff",glow:"rgba(194,59,255,.95)"},{name:"LEGEND\\xC4R!",color:"#ff5df0",glow:"rgba(255,93,240,1)"},{name:"JACKPOT!",color:"#ffe066",glow:"rgba(255,224,102,1)"}],wu=["#9fb3c8","#ffcf40","#ff7a1a","#c23bff","#ff5df0","#ffe066"];function Cu(n,e={}){let t=n.filter(o=>o.r==="S"),i=n.filter(o=>o.r==="M"),r=n.filter(o=>o.r==="R");if(n.god||t.length>=2||t.some(o=>o.foil||Sn[o.id].r==="M"))return 5;if(t.length)return 4;if(i.length>=2||i.some(o=>o.foil||Sn[o.id].vm>=2.5))return 3;if(i.length)return 2;let s=oc.R.base*(e.rareMult||1)*(e.floorValue||1)*1.29;return r.length>=2||r.some(o=>o.foil||o.v>=s)?1:0}var Jn={deal:()=>xo(.06,.05,"highpass",3e3),flip:n=>cn(700+n*55,.035,"square",.018),charge:n=>{cn(220*Math.pow(2,n/3),.32,"sawtooth",.035,0,220*Math.pow(2,n/3)),xo(.3,.03+n*.01,"bandpass",900+n*500)},tease:()=>{cn(520,.45,"triangle",.06,0,-300),cn(260,.5,"sine",.05,.05,-120)},boom:(n=.2)=>{cn(70,.7,"sine",n,0,-40),xo(.4,n*.5,"lowpass",400)},chord:(n,e="triangle",t=.05,i=.6)=>[0,4,7,12].forEach((r,s)=>cn(n*Math.pow(2,r/12),i,e,t,s*.05)),coinTick:n=>cn(1500+n%5*120,.03,"square",.015),bells:(n,e=.07)=>{for(let t=0;t<n;t++)cn(t%2?1568:2093,.12,"square",.03,t*e)}};function iT(n){n===1&&[523,659,784,1047].forEach((e,t)=>cn(e,.18,"triangle",.06,t*.06)),n===2&&(Jn.boom(.16),[523,659,784,1047,1319].forEach((e,t)=>cn(e,.25,"square",.04,t*.06))),n===3&&(Jn.boom(.22),Jn.chord(330,"sawtooth",.035,1.1),[659,784,988,1319,1568,1976].forEach((e,t)=>cn(e,.3,"square",.035,.15+t*.06))),n===4&&(Jn.boom(.26),Jn.chord(262,"sawtooth",.03,1.6),Jn.chord(523,"triangle",.04,1.6),[1047,1319,1568,2093,2637,3136].forEach((e,t)=>cn(e,.25,"sine",.04,.2+t*.08))),n===5&&(Jn.boom(.3),Jn.bells(18,.065),Jn.chord(392,"sawtooth",.035,2),nt(()=>Jn.chord(523,"square",.03,1.6),1200))}var rT=\`
#hype { position: fixed; inset: 0; pointer-events: none; z-index: 5; }
#hype .flash { position: absolute; inset: 0; opacity: 0; }
#hype .flash.go { animation: hyFlash var(--d, .6s) ease-out; }
#hype .vig { position: absolute; inset: 0; opacity: 0; transition: opacity .3s; }
#hype .vig.on { opacity: var(--vo, 1); }
#hype .dim { position: absolute; inset: 0; background: radial-gradient(circle at 50% 42%, rgba(10,6,24,.15), rgba(10,6,24,.82) 70%); opacity: 0; transition: opacity .35s; }
#hype .dim.on { opacity: 1; }
#hype .fan { position: absolute; left: 50%; bottom: 66px; width: 0; height: 0; }
#hype .fan { transition: transform .4s, opacity .4s; }
#hype .fan.sunk { transform: translateY(70px) scale(.85); opacity: .55; }
#hype .fan .slot { position: absolute; left: -42px; bottom: 0; width: 84px; height: 118px; transform-origin: 50% 260%;
  transform: translateX(var(--x)) rotate(var(--rot)); animation: hyDeal .28s calc(var(--i) * 22ms) both cubic-bezier(.2,1.4,.5,1); perspective: 600px; }
#hype .fan.fast .slot { animation-duration: .16s; animation-delay: calc(var(--i) * 8ms); }
#hype .inner { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform .22s cubic-bezier(.3,1.5,.5,1); }
#hype .slot.open .inner { transform: rotateY(180deg); }
#hype .face, #hype .back { position: absolute; inset: 0; backface-visibility: hidden; border-radius: 9px; box-shadow: 0 4px 0 rgba(43,33,64,.5); }
#hype .face { transform: rotateY(180deg); }
#hype .back img { width: 100%; height: 100%; border-radius: 9px; display: block; }
#hype .slot.r-R .face { box-shadow: 0 0 0 3px #ffcf40, 0 0 14px 3px #ffcf40; }
#hype .slot.r-M .face { box-shadow: 0 0 0 3px #ff7a1a, 0 0 22px 6px #ff7a1a; }
#hype .slot.r-S .face { box-shadow: 0 0 0 3px #fff, 0 0 26px 8px #ff5df0; }
#hype .slot.charging { z-index: 3; }
#hype .slot.charging .back { box-shadow: 0 0 0 3px var(--cc), 0 0 calc(10px + var(--k) * 9px) calc(2px + var(--k) * 4px) var(--cc); animation: hyShake calc(.2s - var(--k) * .025s) linear infinite; }
#hype .slot.charging .back::after { content: ""; position: absolute; inset: 0; border-radius: 9px; background: var(--cc); mix-blend-mode: screen; opacity: calc(.15 + var(--k) * .1); }
#hype .slot .badge { position: absolute; top: -9px; right: -6px; padding: 1px 6px; font-size: 11px; font-weight: 900; color: var(--ink); background: var(--pop); border: 2px solid var(--ink); border-radius: 8px; transform: rotateY(180deg); backface-visibility: hidden; }
#hype .hit { position: absolute; left: 50%; top: 45%; transform: translate(-50%, -50%); text-align: center; animation: hyPop .55s cubic-bezier(.2,1.6,.4,1) both; }
#hype .hit .tcg.big { width: 210px; height: 294px; margin: 8px auto; border-radius: 13px; }
#hype .hit .title { display: inline-block; padding: 4px 18px; font-size: 30px; font-weight: 900; color: #fff; background: var(--tc); border: 4px solid var(--ink); border-radius: 14px; box-shadow: 0 4px 0 var(--ink); -webkit-text-stroke: 1px var(--ink); letter-spacing: 1px; }
#hype .hit .name { display: block; margin-top: 2px; font-size: 15px; font-weight: 900; color: #fff; text-shadow: 0 2px 0 var(--ink), 0 0 6px var(--ink); }
#hype .hit .val { display: inline-block; margin-top: 4px; padding: 3px 14px; font-size: 24px; font-weight: 900; color: var(--ink); background: var(--pop); border: 4px solid var(--ink); border-radius: 14px; box-shadow: 0 4px 0 var(--ink); font-variant-numeric: tabular-nums; }
#hype .hit .multi { display: block; margin: 4px auto 0; width: max-content; padding: 1px 10px; font-size: 15px; font-weight: 900; color: var(--ink); background: #7ed6c0; border: 3px solid var(--ink); border-radius: 10px; }
#hype .hit .rec { display: block; margin: 6px auto 0; width: max-content; padding: 2px 10px; font-size: 14px; font-weight: 900; color: #fff; background: var(--pink); border: 3px solid var(--ink); border-radius: 10px; animation: hyBlink .5s steps(2) infinite; }
#hype .hit.t1 .tcg.big { box-shadow: 0 0 0 4px #ffcf40, 0 0 40px 10px rgba(255,207,64,.8); }
#hype .hit.t2 .tcg.big { box-shadow: 0 0 0 4px #ff7a1a, 0 0 50px 16px rgba(255,122,26,.85); }
#hype .hit.t3 .tcg.big { box-shadow: 0 0 0 4px #c23bff, 0 0 60px 20px rgba(194,59,255,.85); width: 230px; height: 322px; }
#hype .hit.t4 .tcg.big, #hype .hit.t5 .tcg.big { box-shadow: 0 0 0 4px #fff, 0 0 70px 24px rgba(255,93,240,.9); width: 250px; height: 350px; }
#hype .hit.t3 .title { font-size: 40px; }
#hype .hit.t4 .title { font-size: 46px; background: linear-gradient(90deg, #ff5d8f, #ffb347, #ffe066, #7ed6c0, #47a8ff, #9b6bff); }
#hype .hit.t5 .title { font-size: 58px; color: #ffe066; background: #d4142e; animation: hyJack .25s steps(2) infinite; }
#hype .hit.t5 .title span { display: inline-block; animation: hyRoll .5s calc(var(--j) * 90ms) both cubic-bezier(.2,1.6,.4,1); }
#hype .combo { position: absolute; right: 22px; bottom: 56px; transform-origin: 100% 50%; font-size: 22px; font-weight: 900; color: #fff; -webkit-text-stroke: 1.5px var(--ink); text-shadow: 0 3px 0 var(--ink); opacity: 0; transition: opacity .2s; }
#hype .combo.on { opacity: 1; }
#hype .combo.bump { animation: hyBump .18s ease-out; }
#hype .pity { position: absolute; right: 20px; bottom: 26px; width: 200px; height: 8px; border: 2px solid var(--ink); border-radius: 6px; background: rgba(255,255,255,.75); overflow: hidden; opacity: .9; }
#hype .pity i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #ffcf40, #ff7a1a); transition: width .3s; }
#hype .pity.hot i { background: linear-gradient(90deg, #ff7a1a, #ff2d55); animation: hyHot .5s ease-in-out infinite alternate; }
#hype .pity b { position: absolute; left: 0; right: 0; top: -19px; font-size: 12px; font-weight: 900; text-align: center; color: #fff; -webkit-text-stroke: 1px var(--ink); }
#hype .pity { overflow: visible; }
#hype .rain { position: absolute; inset: 0; overflow: hidden; }
#hype .rain i { position: absolute; top: -40px; font-style: normal; font-size: var(--s); animation: hyFall var(--t) linear var(--d) both; }
@keyframes hyFlash { 0% { opacity: .95; } 100% { opacity: 0; } }
@keyframes hyDeal { from { transform: translateX(0) rotate(0) translateY(160px) scale(.4); opacity: 0; } to { transform: translateX(var(--x)) rotate(var(--rot)); opacity: 1; } }
@keyframes hyShake { 0% { transform: translate(0,0) rotate(0); } 25% { transform: translate(calc(var(--k) * 1px), calc(var(--k) * -1px)) rotate(calc(var(--k) * .6deg)); } 50% { transform: translate(calc(var(--k) * -1px), 0) rotate(0); } 75% { transform: translate(0, calc(var(--k) * 1px)) rotate(calc(var(--k) * -.6deg)); } }
@keyframes hyPop { from { transform: translate(-50%, -50%) scale(.2) rotate(-10deg); opacity: 0; } to { transform: translate(-50%, -50%) scale(1); opacity: 1; } }
@keyframes hyBlink { 50% { filter: brightness(1.5); } }
@keyframes hyJack { 50% { color: #fff; background: #ff7a1a; } }
@keyframes hyRoll { from { transform: translateY(-60px) scale(.3); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes hyBump { 50% { transform: scale(1.3); } }
@keyframes hyHot { to { filter: brightness(1.4); } }
@keyframes hyFall { from { transform: translateY(0) rotate(0); } to { transform: translateY(110vh) rotate(var(--r)); } }
\`,Pn=(n,e,t)=>{let i=ve.createElement(n);return e&&(i.className=e),t&&t.appendChild(i),i},pr,bc,Tu,Ra,Ca,Au,my,os,Pa;function _0(){if(pr)return;let n=ve.createElement("style");n.textContent=rT,ve.head.appendChild(n),pr=Pn("div","",ve.getElementById("hud")||ve.body),pr.id="hype",Au=Pn("div","dim",pr),Ca=Pn("div","vig",pr),my=Pn("div","rain",pr),Ra=Pn("div","flash",pr),bc=Pn("div","",pr),Tu=Pn("div","",pr),os=Pn("div","combo",pr),Pa=Pn("div","pity",pr),Pa.innerHTML="<b></b><i></i>"}function dy(n,e=""){let t=ve.createElement("div");t.className=\`tcg r-\${n.r}\${n.foil?" foil":""} \${e}\`.trim();let i=ve.createElement("img");return i.src=Vf(n.id,n.r==="S"),i.alt=va(n),i.draggable=!1,t.appendChild(i),m0(t)}function sT(n,e=.6){Ra.style.background=n,Ra.style.setProperty("--d",\`\${e}s\`),Ra.classList.remove("go"),Ra.offsetWidth,Ra.classList.add("go")}function oT(n,e){for(let t=0;t<n;t++){let i=Pn("i","",my);i.textContent=e[t%e.length],i.style.left=\`\${Math.random()*100}%\`,i.style.setProperty("--s",\`\${18+Math.random()*26}px\`),i.style.setProperty("--t",\`\${1.2+Math.random()*1.4}s\`),i.style.setProperty("--d",\`\${Math.random()*1.2}s\`),i.style.setProperty("--r",\`\${(Math.random()-.5)*900}deg\`),nt(()=>i.remove(),4e3)}}var Sc=0,y0=0,v0=-1,M0=[],Os=(n,e)=>{let t=Sc;M0.push(nt(()=>{t===Sc&&e()},n))};function aT(){Sc++,M0.forEach(St),M0=[],bc.innerHTML="",Tu.innerHTML="",Au.classList.remove("on"),Ca.classList.remove("on")}function gy(n,{fresh:e=new Set,s:t={},fast:i=!1,record:r=!1,onBig:s=()=>{},total:o=0}={}){_0();let a=Cu(n,t),l=performance.now();if(l<y0&&a<=v0)return a;aT();let c=Sc,h=n.slice().sort((A,L)=>A.v-L.v),f=h.length,u=h[f-1],d=Pn("div",\`fan\${i?" fast":""}\`,bc),g=h.map((A,L)=>{let O=Pn("div",\`slot r-\${A.r}\`,d);O.style.setProperty("--i",L),O.style.setProperty("--rot",\`\${(L-(f-1)/2)*3.2}deg\`),O.style.setProperty("--x",\`\${(L-(f-1)/2)*38}px\`);let V=Pn("div","inner",O),N=Pn("div","back",V);N.innerHTML=\`<img src="\${Wf()}" alt="" draggable="false">\`;let X=dy(A,"face");return V.appendChild(X),e.has(A)&&V.insertAdjacentHTML("beforeend",'<b class="badge">NEU</b>'),O});Jn.deal();let x=i?140:300,p=i?10:a>=2?45:28,m=a>=1||u.r==="M"||u.r==="S",v=m?f-1:f;for(let A=0;A<v;A++)Os(x+A*p,()=>{g[A].classList.add("open"),(!i||A%3===0)&&Jn.flip(A)});let _=x+v*p;if(!m)return y0=l+_,v0=a,Os(_+(i?500:900),()=>{bc.innerHTML=""}),a;let M=g[f-1],T=Math.max(1,a),w=i?140:a>=4?420:a>=3?360:300,y=a<4&&Math.random()<(a<=1?.3:.18);Os(_,()=>{M.classList.add("charging"),M.style.setProperty("--k",0),M.style.setProperty("--cc",wu[0]),a>=3&&Au.classList.add("on")});for(let A=1;A<=T;A++)Os(_+A*w,()=>{M.style.setProperty("--k",A),M.style.setProperty("--cc",wu[A]),Jn.charge(A)});_+=(T+1)*w,y&&(Os(_-w*.4,()=>{M.style.setProperty("--k",T+1),M.style.setProperty("--cc",wu[T+1]),Jn.charge(T+1)}),Os(_+w*.35,()=>{M.style.setProperty("--k",T),M.style.setProperty("--cc",wu[T]),Jn.tease()}),_+=w);let S=Ru[a];Os(_,()=>{if(M.classList.remove("charging"),M.classList.add("open"),a===0){Jn.flip(f);return}iT(a),sT(a>=4?"radial-gradient(circle, #fff, rgba(255,93,240,.6) 60%, rgba(71,168,255,.4))":\`radial-gradient(circle, #fff, \${S.glow} 70%)\`,a>=3?.9:.5),Ca.style.background=\`radial-gradient(ellipse at 50% 45%, transparent \${a>=4?40:58}%, \${S.glow} 125%)\`,Ca.style.setProperty("--vo",a>=3?1:.6),d.classList.add("sunk"),Ca.classList.add("on");let A=Pn("div",\`hit t\${a}\`,Tu);A.style.setProperty("--tc",S.color);let L=u.foil&&a<4?S.name.replace("!"," FOIL!"):S.name,O=Pn("div","title",A);a===5?L.split("").forEach((ae,Ie)=>{let z=Pn("span","",O);z.textContent=ae,z.style.setProperty("--j",Ie)}):O.textContent=L;let V=n.filter(ae=>ae.r==="R"||ae.r==="M"||ae.r==="S").length;V>=2&&(Pn("span","multi",A).textContent=V===2?"DOPPELTREFFER!":\`\${V}-FACH-TREFFER!\`),a>=2&&A.appendChild(ry(u.r==="S"?"S":u.r==="M"?"M":"R")),A.appendChild(dy(u,"big sway"));let N=Pn("span","name",A);N.textContent=va(u);let X=Pn("div","val",A);X.textContent=un(0);let j=a>=3&&o||u.v,q=350+a*220,Me=performance.now(),Z=0,ie=()=>{if(c!==Sc)return;let ae=Math.min(1,(performance.now()-Me)/q);X.textContent=(a>=3&&o?"Pack: ":"")+un(j*(1-Math.pow(1-ae,3))),++Z%3===0&&ae<1&&Jn.coinTick(Z),ae<1&&bt(ie)};bt(ie),r&&(Pn("span","rec",A).textContent="NEUER REKORD!"),a>=3&&oT(a===3?24:a===4?46:90,a===5?["\\u{1FA99}","\\u{1F4B0}","\\u{1F48E}","\\u2B50"]:a===4?["\\u2728","\\u{1F48E}","\\u2B50","\\u{1FA99}"]:["\\u{1FA99}","\\u2728"]),s(a,u)});let P=[0,1600,2300,3200,4200,5200][a];return y0=l+_+P*.7,v0=a,Os(_+P,()=>{Tu.innerHTML="",bc.innerHTML="",Ca.classList.remove("on"),Au.classList.remove("on")}),a}var py=null;function xy(n){if(_0(),n<3){os.classList.remove("on");return}os.textContent=\`\\u{1F525} \${n}er-Serie\`,os.style.color=n>=50?"#ff2d55":n>=20?"#ff7a1a":n>=10?"#ffcf40":"#fff",os.classList.add("on"),os.classList.remove("bump"),os.offsetWidth,os.classList.add("bump"),St(py),py=nt(()=>os.classList.remove("on"),2600)}function yy(n,e,t=!0){_0(),Pa.style.display=t&&n>0?"block":"none";let i=Math.min(1,n/e);Pa.querySelector("i").style.width=\`\${(i*100).toFixed(1)}%\`,Pa.classList.toggle("hot",i>=.75),Pa.querySelector("b").textContent=i>=1?"MYTHIC GARANTIERT!":\`Gl\\xFCcksdruck \${Math.round(i*100)} %\`}var on=n=>ve.getElementById(n),Pu=n=>\`+\${(n*100).toFixed(1).replace(".",",").replace(",0","")} %\`,Ec=()=>null,vy=()=>{},b0=()=>{};function Lu(n,e,t,i=""){let r=ny(Vf(n,e==="S"),e,i);return t&&r.classList.add("foil"),r}function My(n,e,t){let i=on("album-zoom");i.innerHTML="",i.appendChild(iy(Lu(n,e,t,"zoomcard"))),i.classList.add("show")}function E0(n,e){let{st:t}=Ec();return B1(t,n)?(vy(n),!0):(e&&e.nope(),!1)}var _y=[{id:"alle",name:"Alle",f:()=>!0},{id:"glut",name:"Glut",f:n=>n.cols.length===1&&n.cols[0]==="glut"},{id:"flut",name:"Flut",f:n=>n.cols.length===1&&n.cols[0]==="flut"},{id:"hain",name:"Hain",f:n=>n.cols.length===1&&n.cols[0]==="hain"},{id:"licht",name:"Licht",f:n=>n.cols.length===1&&n.cols[0]==="licht"},{id:"schatten",name:"Schatten",f:n=>n.cols.length===1&&n.cols[0]==="schatten"},{id:"multi",name:"Mehrfarbig & Farblos",f:n=>n.cols.length!==1},{id:"special",name:"Special Art",special:!0,f:n=>n.r==="R"||n.r==="M"}],w0="alle",Iu=null;function by({ctx:n,placed:e,switchTo:t,closeAlbum:i,closeInv:r,sfx:s}){Ec=n,vy=e,b0=t,Iu=s,on("album-close").onclick=i,on("album-to-inv").onclick=()=>b0("inv"),on("album-zoom").onclick=()=>on("album-zoom").classList.remove("show");let o=on("album-tabs");for(let l of _y){let c=ve.createElement("button");c.textContent=l.name,c.dataset.tab=l.id,c.onclick=()=>{w0=l.id,ku()},o.appendChild(c)}on("inv-close").onclick=r,on("inv-to-album").onclick=()=>b0("album");let a=on("inv-tabs");for(let l of wy){let c=ve.createElement("button");c.textContent=l.name,c.dataset.tab=l.id,c.onclick=()=>{T0=l.id,Du()},a.appendChild(c)}on("inv-keep").onchange=l=>{Ec().st.keepNew=l.target.checked,Du()}}function Sy(){on("album").classList.add("show"),ku()}function Ey(){on("album").classList.remove("show"),on("album-zoom").classList.remove("show")}function cT(n,e){for(let t of[\`\${e}f\`,e])if(n.inv[t]&&n.inv[t].n>0&&As(n,t))return t;return null}function ku(){let{st:n}=Ec(),e=n.binder,t=_y.find(l=>l.id===w0);for(let l of on("album-tabs").children)l.classList.toggle("on",l.dataset.tab===w0);let i=Sn.filter(l=>e[l.id]).length,r=Sn.filter(l=>e[\`s\${l.id}\`]).length,s=Sn.filter(l=>l.r==="R"||l.r==="M").length;on("album-count").textContent=\`\${i} / \${Sn.length} Karten \\xB7 \${r} / \${s} Special Arts\`,on("album-bonus").textContent=\`Album-Bonus \${Pu(Zf(n)-1)} Schacht-Erl\\xF6s\`;let o=Rp(n).filter(l=>As(n,l.key)).length;on("album-to-inv").textContent=o?\`Inventar (I) \\xB7 \${o} f\\xFCrs Album\`:"Inventar (I)",on("album-to-inv").classList.toggle("glow",o>0);let a=on("album-grid");a.innerHTML="";for(let l of Sn.filter(t.f)){let c=t.special?\`s\${l.id}\`:String(l.id),h=t.special?"S":l.r,f=e[c],u=cT(n,c),d=ve.createElement("div");if(d.className=\`slot r-\${h}\${f?"":" empty"}\${u?" ready":""}\`,f){if(d.appendChild(Lu(l.id,h,f.foil)),d.insertAdjacentHTML("beforeend",\`<span>\${un(f.v)} \\xB7 \${Pu(Kf(h,f.foil))}</span>\`),d.onclick=()=>My(l.id,h,f.foil),u){let g=ve.createElement("button");g.className="place",g.textContent="Foil einlegen",g.onclick=x=>{x.stopPropagation(),E0(u,Iu)&&ku()},d.appendChild(g)}}else if(u)d.appendChild(Lu(l.id,h,u.endsWith("f"),"ghost")),d.insertAdjacentHTML("beforeend","<span>Im Inventar \\xB7 Klick: einlegen</span>"),d.onclick=()=>{E0(u,Iu)&&ku()};else{let g=n.album&&n.album[c];d.innerHTML=\`<img src="\${Wf()}" alt="" draggable="false"><span>#\${String(l.no).padStart(3,"0")} \\xB7 \${Ep[h]}\${g?" \\xB7 gesehen":""}</span>\`}a.appendChild(d)}}var wy=[{id:"alle",name:"Alle",f:()=>!0},{id:"fehlt",name:"Fehlt im Album",f:(n,e)=>As(e,n.key)},{id:"S",name:"Special Art",f:n=>n.r==="S"},{id:"M",name:"Mythic",f:n=>n.r==="M"},{id:"R",name:"Rare",f:n=>n.r==="R"},{id:"U",name:"Uncommon",f:n=>n.r==="U"},{id:"C",name:"Common",f:n=>n.r==="C"},{id:"foil",name:"Foil",f:n=>n.foil}],T0="alle",S0=120;function Ty(){on("inventory").classList.add("show"),Du()}function Ay(){on("inventory").classList.remove("show"),on("album-zoom").classList.remove("show")}function Du(){let{st:n,S:e}=Ec();for(let l of on("inv-tabs").children)l.classList.toggle("on",l.dataset.tab===T0);on("inv-keep").checked=!!n.keepNew;let t=Rp(n),i=O1(n),r=Rs(n);on("inv-count").textContent=\`\${ft(n.pocket.n)} Karten \\xB7 Listenpreis \${un(n.pocket.v)}\`,on("inv-sell").textContent=n.pocket.n?\`Schacht nimmt \${ft(r.n)} Karten f\\xFCr ca. \${un(r.v*e.valueMult)}\${r.held?\` \\xB7 \${ft(r.held)} bleiben f\\xFCrs Album zur\\xFCck\`:""}\`:"Tasche leer. \\xD6ffne Packs in der Hand (Rechtsklick / R).";let s=wy.find(l=>l.id===T0),o=t.filter(l=>s.f(l,n)),a=on("inv-grid");a.innerHTML="";for(let l of o.slice(0,S0)){let c=Sn[l.id],h=As(n,l.key),f=n.binder[l.slot],u=ve.createElement("div");u.className=\`item r-\${l.r}\${h?" wants":""}\`;let d=Lu(l.id,l.r,l.foil);d.onclick=()=>My(l.id,l.r,l.foil),u.appendChild(d);let g=ve.createElement("div");g.className="info",g.innerHTML=\`<b>\${c.name}</b><small>\${Ep[l.r]}\${l.foil?" \\xB7 Foil":""}</small><em>\${un(l.price)}</em><small>\\xD7\${ft(l.n)} \\xB7 zusammen \${un(l.v)}</small>\`,u.appendChild(g);let x=ve.createElement("button");h?(x.textContent=f?\`Foil einlegen \${Pu(Kf(l.r,!0))}\`:\`Ins Album \${Pu(Kf(l.r,l.foil))}\`,x.onclick=()=>{E0(l.key,Iu)&&Du()}):(x.textContent="Im Album \\u2713",x.disabled=!0),u.appendChild(x),a.appendChild(u)}o.length>S0&&a.insertAdjacentHTML("beforeend",\`<p class="more">\\u2026 und \${ft(o.length-S0)} weitere, g\\xFCnstigere Karten</p>\`),o.length||a.insertAdjacentHTML("beforeend",'<p class="more">Keine Karten in dieser Ansicht.</p>'),on("inv-bulk").textContent=i.n?\`Dazu \${ft(i.n)} Karten Bulk (\${un(i.v)}) von Tisch-Ablagen, ohne Einzelnachweis.\`:""}var _o=ve.getElementById("game"),Zn=new zf({canvas:_o,antialias:!0,powerPreference:"high-performance"});Zn.setPixelRatio(Math.min(We.devicePixelRatio,2));Zn.outputColorSpace=Tn;Zn.toneMapping=lo;Zn.toneMappingExposure=1.1;Zn.shadowMap.enabled=!0;Zn.shadowMap.type=oo;Zn.shadowMap.autoUpdate=!1;Zn.shadowMap.needsUpdate=!0;var Mn=new no;Mn.background=new it(14674416);Mn.fog=new nl(14278627,32,88);{let n=new la(Zn);Mn.environment=n.fromScene(new Su,.04).texture,Mn.environmentIntensity=.2,n.dispose()}var wn=new si(72,1,.05,95);Mn.add(wn);var fT=new Sl(16774888,7232072,.24);Mn.add(fT);var Br=new Tl(16773336,3),A0=new k(5,12,10);Br.castShadow=!0;Br.shadow.bias=-5e-4;Br.shadow.normalBias=.03;Mn.add(Br);Mn.add(Br.target);var By=new Gi(16770756,3,12,1.6);Mn.add(By);var zy=new Gi(14412543,2.5,12,1.6);Mn.add(zy);var F0={high:{map:4096,half:22,snap:2,radius:3,pixel:2,ao:!0},low:{map:0,half:13,snap:3,radius:1,pixel:1,ao:!1}},fi=F0.high,O0="";function uT(n){let e=Math.round(n.x/fi.snap)*fi.snap,t=Math.round(n.z/fi.snap)*fi.snap;Br.position.set(e+A0.x,A0.y,t+A0.z),Br.target.position.set(e,0,t),By.position.set(n.x-6,3.6,n.z+2),zy.position.set(n.x+6,3.6,n.z-2);let i=e+","+t;i!==O0&&(O0=i,Zn.shadowMap.needsUpdate=!0)}function Hy(){fi=Gs?F0.high:F0.low;let n=Br.shadow;Br.castShadow=fi.map>0,fi.map&&n.mapSize.x!==fi.map&&(n.mapSize.set(fi.map,fi.map),n.map?.dispose(),n.map=null),n.camera.left=-fi.half,n.camera.right=fi.half,n.camera.top=fi.half,n.camera.bottom=-fi.half,n.camera.near=2,n.camera.far=40,n.camera.updateProjectionMatrix(),n.radius=fi.radius,O0="",Zn.setPixelRatio(Math.min(We.devicePixelRatio,fi.pixel)),Zn.shadowMap.needsUpdate=!0}var Da=new yu(Zn,new Dn(1,1,{type:Wn,samples:4}));Da.addPass(new vu(Mn,wn));var ka=new yc(Mn,wn,1,1);ka.updateGtaoMaterial({radius:.6,distanceExponent:1.5,thickness:1,scale:1.2,samples:12});ka.blendIntensity=.9;{let n=ka._overrideVisibility.bind(ka);ka._overrideVisibility=function(){n(),this.scene.traverse(e=>{(e.isSprite||e.userData.noAO)&&e.visible&&(e.visible=!1,this._visibilityCache.push(e))})}}Da.addPass(ka);Da.addPass(new bu);var Gs=!0;try{Gs=mt.getItem("tcg-gfx")!=="low"}catch{}Hy();function G0(){let n=We.innerWidth,e=We.innerHeight;Zn.setSize(n,e,!1),Da.setPixelRatio(Zn.getPixelRatio()),Da.setSize(n,e),wn.aspect=n/e,wn.updateProjectionMatrix()}We.addEventListener("resize",G0);G0();var mn=Lx(Mn),I=qf(cx()||Kp()),he,$0=0,Fr=()=>{Hp(I.reached),he=ga(I.levels),he.floorValue=rn[ct].value,Gy(),he.valueMult*=Zf(I);let n=0;for(let e=0;e<200;e++)for(let t of lc(he))n+=t.v;$0=n/200},$s=[{id:"hand",name:"Hand",icon:"\\u270B",owned:()=>!0},{id:"sauger",name:"Staubsauger",icon:"\\u{1F300}",owned:n=>n.ownVacuum},{id:"mech",name:"Mech. Hand",icon:"\\u{1F9BE}",owned:n=>n.ownMech}],R0=null,Uu=0;function Gy(){he.ownVacuum==null&&(he.ownVacuum=he.vacuum,he.ownMech=he.mech,he.ownAuto=he.autoOpen),(!I.tool||!$s.some(e=>e.id===I.tool&&e.owned(he)))&&(I.tool="hand"),he.tool=I.tool,he.vacuum=I.tool==="sauger",he.mech=I.tool==="mech",he.autoOpen=he.mech&&he.ownAuto,he.carry=he.vacuum?he.vacuumCap:he.handCap,he.reach=he.vacuum?he.vacuumReach:3.4;let n=$s.filter(e=>e.owned(he)).map(e=>e.id);if(R0){for(let e of n)if(!R0.includes(e)){let t=$s.find(i=>i.id===e);nt(()=>tn(\`Neues Werkzeug: \${t.icon} \${t.name} \\u2013 mit dem Mausrad oder Taste \${$s.indexOf(t)+1} ausw\\xE4hlen\`,"good"),0)}}R0=n,dT()}function dT(){let n=ve.getElementById("hotbar");n&&(n.innerHTML=$s.map((e,t)=>{let i=e.owned(he);return\`<div class="\${["slot",i?"":"locked",I.tool===e.id?"sel":""].join(" ")}"><b>\${t+1}</b><span class="ico">\${i?e.icon:"\\u{1F512}"}</span><span class="nm">\${i?e.name:"???"}</span></div>\`}).join(""))}function $y(n){let e=$s.find(t=>t.id===n);if(!e||!e.owned(he)||I.tool===n){e&&!e.owned(he)&&Mt.nope();return}I.tool=n,Uu=1,as=0,Gy(),Mt.grab()}function pT(n){let e=$s.filter(i=>i.owned(he));if(e.length<2)return;let t=e.findIndex(i=>i.id===I.tool);$y(e[(t+n+e.length)%e.length].id)}Fr();var ls=ss(I,ct),mT=Math.ceil(ya*Yf),V0=()=>Pp(Math.min(ns,I.reached+1)),W0=new uu,Oi=new Map,ei=null,zu=[],Rc=[],gr=n=>I.stations.find(e=>e.id===n);function Vy(n){let e=Oi.get(n.id);e.group.position.set(n.x,0,n.z),e.group.rotation.y=n.rot*Math.PI/2,e.group.updateMatrixWorld(!0)}function X0(n){let e=Ix(n.type);for(let t of e.hits)t.userData.sid=n.id;Mn.add(e.group),Oi.set(n.id,e),Vy(n)}function Wy(){for(let n of Oi.values())Mn.remove(n.group);Oi.clear();for(let n of I.stations)X0(n);Nc()}function Nc(){let n=I.stations.map(t=>Ls(t,.05)),e=new Set(I.removed||[]);zu=[...mn.colliders.filter(t=>!e.has(t.decor)),...n],W0.rebuild(zu),Rc=mn.hits.filter(t=>!(e.has("terminal")&&t===mn.decor.terminal.useHit));for(let t of Oi.values())Rc.push(...t.hits);for(let t of Nn)Rc.push(t.hit),t.goalFn&&Xs(t,t.goalFn);ei&&ei.rebuild()}function B0(n,e,t=0){let i=sc(n,e[0],e[1]);return new k(i.x,t,i.z)}var He={pos:new k(ic.x,0,ic.z),yaw:0,pitch:-.08,bob:0,radius:.3,vel:new Ee,phase:0,stepNo:0,roll:0,fov:72,swayX:0,swayY:0,lookX:0,lookY:0},jn={t:0,dur:1,amp:0,punch:0};function gT(n,e,t=0){n>=jn.amp*(jn.t/jn.dur)&&(jn.amp=n,jn.dur=e,jn.t=e),jn.punch=Math.max(jn.punch,t)}var Fi=new Set,wi=!1,xr=!1,Na=!1,gn=!1,Ln=!1,Ei=new Ye;Ei.position.set(.26,-.24,-.42);Ei.scale.setScalar(1);wn.add(Ei);var $u=Ux();Ei.add($u);$u.rotation.set(.25,.25,.08);$u.position.set(0,-.02,.02);var La=0,C0=1,Vs=new Ye;Vs.position.set(0,0,-.01);Vs.rotation.set(.25,.25,.08);Ei.add(Vs);for(let n=0;n<8;n++){let e=new ye(po,go(n));e.scale.setScalar(.9),e.rotation.set(-Math.PI/2,0,(Math.random()-.5)*.4),e.position.set((Math.random()-.5)*.015,.012+n*.03,-.01),e.visible=!1,Vs.add(e)}var zs=te(new xe(.08,1,.11),Ge(16513006,{roughness:.6}),[0,.04,-.01],0,Ei);zs.rotation.set(.25,.25,.08);zs.visible=!1;var Or=zx();Or.scale.setScalar(.5);Or.position.set(-.02,-.05,.02);Or.rotation.set(.1,.12,.05);Ei.add(Or);var Ws=Hx();Ws.scale.setScalar(.8);Ws.position.set(-.1,0,-.02);Ws.rotation.set(.35,.35,.1);Ei.add(Ws);Or.visible=!1;Ws.visible=!1;var Fu=0;Ei.traverse(n=>{n.renderOrder=10,n.castShadow=!1,n.userData.noAO=!0});var Vu=new Gi(16777215,0,4,1.5);Vu.position.set(.1,.1,-.25);wn.add(Vu);var Tc=0;function xT(n,e){He.bob+=n*2;let t=Math.min(1.3,He.vel.length()/4.5),i=Math.sin(He.bob)*.004*(1-Math.min(1,t));if(He.swayX+=(He.lookX*.012-He.swayX)*Math.min(1,n*8),He.swayY+=(He.lookY*.012-He.swayY)*Math.min(1,n*8),He.lookX*=Math.max(0,1-n*14),He.lookY*=Math.max(0,1-n*14),Ei.position.y=-.24-Math.abs(Math.sin(He.phase))*.016*t+.008*t+i+Math.max(-.03,Math.min(.03,He.swayY)),Ei.position.x=.26+Math.sin(He.phase)*.012*t+Math.max(-.04,Math.min(.04,He.swayX)),Ei.rotation.z=-Math.sin(He.phase)*.03*t+Math.max(-.1,Math.min(.1,He.swayX*2)),Ei.rotation.x=Math.max(-.08,Math.min(.08,He.swayY*2)),Uu=Math.max(0,Uu-n*4),Ei.position.y-=Math.sin(Uu*Math.PI)*.12,Or.visible=he.vacuum,Ws.visible=he.mech,Fu=Math.max(0,Fu-n),he.vacuum){let h=Fu>0?1:0;Or.position.x=-.02+(Math.random()-.5)*.004*h,Or.position.y=-.05+(Math.random()-.5)*.004*h;let f=Math.min(1,I.hands.kind==="packs"?I.hands.n/Math.max(1,he.carry):0);Or.userData.fill.scale.y=Math.max(.02,f),Or.userData.fill.visible=f>0}if(he.mech){let h=I.inProgress.some(u=>u.mech),f=h?.6+Math.sin(performance.now()/40)*.15:0;for(let u of Ws.userData.claws)u.rotation.x+=(f-u.rotation.x)*Math.min(1,n*14);Ws.userData.head.position.y=.12-(h?.03:0)}Tc=Math.max(0,Tc-n*2.2),Vu.intensity=Tc*Tc*18;let r=I.hands,s=r.kind==="packs"?Math.min(8,Math.ceil(r.n/Math.max(1,he.carry/8))):0;Vs.children.forEach((h,f)=>{h.visible=f<s});let o=!r.kind&&!I.inProgress.length;C0+=((o?1:0)-C0)*Math.min(1,n*9),$u.userData.setBack(Math.min(1,Math.max(0,C0)));let a=I.inProgress.length?Math.max(0,Math.min(1,1-I.inProgress[0].t/Math.max(.05,he.openTime))):0;La+=((I.inProgress.length?1:0)-La)*Math.min(1,n*12);let l=performance.now(),c=I.inProgress.length?.04+a*a*.18:0;Vs.rotation.z=.08+Math.sin(l/26)*c,Vs.rotation.x=.25-La*.35+Math.sin(l/37)*c*.5,Vs.position.set(-La*.03,La*.05,La*.04),I.inProgress.length&&he.openTime>.25&&Math.random()<n*(6+a*18)&&Mt.crinkle(),r.kind==="graded"?(zs.visible=!0,zs.material=Ge(14218704,{roughness:.6}),zs.scale.y=Math.min(.07,.008+r.n*4e-4),zs.position.y=.02+zs.scale.y/2):zs.visible=!1}var Xy=0,z0=-1e9;function zr(n=!1,e=0){if(!_o.requestPointerLock){Ry();return}if(ve.pointerLockElement===_o)return;z0=performance.now();let t=()=>{if(!(wi||gn)){if(n&&++Xy>=3){Ry();return}if(!n&&e<8){nt(()=>{!wi&&!gn&&Ln&&zr(!1,e+1)},200);return}!xr&&Ln&&Ic(!0)}};try{let i=_o.requestPointerLock();i&&i.catch&&i.catch(t)}catch{t()}}function Ry(){xr||(xr=!0,Ic(!1),tn("Maus ziehen zum Umsehen (Mauszeiger-Sperre nicht verf\\xFCgbar)"),ve.body.classList.add("drag"))}function yT(){xr&&(xr=!1,ve.body.classList.remove("drag"))}ve.addEventListener("pointerlockchange",()=>{if(wi=ve.pointerLockElement===_o,wi){Xy=0,z0=-1e9,yT(),Ic(!1),Na=!1;return}!Ln||gn||xr||(performance.now()-z0<1500?zr():Ic(!0))});function Ic(n){ve.getElementById("pause").classList.toggle("show",n)}ve.getElementById("start-btn").onclick=()=>vT();ve.getElementById("pause").onclick=()=>{Ic(!1),zr(!0)};function vT(){Ln=!0,I.seenIntro=!0,ve.getElementById("start").classList.remove("show"),zr(!0)}var q0=0,Ou=0;_o.addEventListener("mousedown",n=>{if(!(!Ln||gn)){if(!wi&&!xr){zr(!0);return}if(xr&&zr(!0),n.button===2){Qt.active?Qt.cancel():wi&&Uc();return}n.button===0&&(Na=!0,q0=0,Ou=.28,wi&&Hu())}});We.addEventListener("mouseup",n=>{n.button===0&&(xr&&Na&&q0<6&&Ln&&!gn&&Hu(),Na=!1)});We.addEventListener("mousemove",n=>{if(!(!Ln||gn)&&(wi||xr&&Na)){let e=wi?.0022:.005;He.yaw-=n.movementX*e,He.pitch=Math.max(-1.45,Math.min(1.45,He.pitch-n.movementY*e)),He.lookX-=Math.max(-60,Math.min(60,n.movementX))*e*.6,He.lookY+=Math.max(-60,Math.min(60,n.movementY))*e*.6,q0+=Math.abs(n.movementX)+Math.abs(n.movementY)}});We.addEventListener("keydown",n=>{if(n.code==="Insert"||n.code==="F8"||n.code==="Escape"&&Dr){n.preventDefault(),Ln&&Nr();return}if(!Dr){if(n.code==="KeyK"||n.code==="KeyI"||n.code==="Escape"&&mr){if(!Ln||gn&&!mr)return;n.preventDefault();let e=n.code==="KeyI"?"inv":n.code==="KeyK"?"album":null;Cc(e&&mr!==e?e:!1);return}if(!mr){if(n.code==="Tab"){n.preventDefault(),n.repeat||qy();return}if(n.code==="KeyU"||n.code==="Escape"&&gn){if(n.preventDefault(),!Ln)return;Ki();return}if(n.code==="KeyG"){Gs=!Gs;try{mt.setItem("tcg-gfx",Gs?"high":"low")}catch{}Hy(),G0(),tn(Gs?"Grafik: Hoch (scharfe Schatten, Umgebungsverdeckung)":"Grafik: Schnell (ohne Echtzeitschatten und AO)")}if(n.code==="KeyE"&&Ln&&!gn&&Hu(),n.code==="Space"&&Ln&&!gn&&(n.preventDefault(),Hu()),Ln&&!gn&&!n.repeat){if(n.code==="KeyB"&&Qt.toggle(),n.code==="KeyF")if(Qt.active)Qt.startBelt();else{let e=Wu(),t=e&&e.sid!=null?e.sid:null;t==null?tn("Schau auf einen \\xD6ffnungstisch oder eine Grading-Station und dr\\xFCck F, um ein F\\xF6rderband zu legen"):(Qt.enter(),Qt.startBelt(t))}n.code==="KeyR"&&!Qt.active&&Uc(),n.code==="Delete"&&!Qt.active&&bT(),!Qt.active&&/^Digit[1-3]$/.test(n.code)&&$y($s[+n.code.slice(5)-1].id),Qt.active&&(n.code==="KeyR"&&Qt.rotate(),n.code==="KeyQ"&&Qt.cancel(),n.code==="Digit1"&&Qt.takeFromStorage("table"),n.code==="Digit2"&&Qt.takeFromStorage("grading"),n.code==="Digit3"&&Qt.takeFromStorage("collector"),(n.code==="Delete"||n.code==="KeyX")&&Qt.remove())}Fi.add(n.code)}}});We.addEventListener("keyup",n=>{Fi.delete(n.code),n.code==="PrintScreen"&&Ln&&(n.preventDefault(),Nr())});var Mo=!1;try{Mo=mt.getItem("tcg-help")==="1"}catch{}function qy(n){Mo=n??!Mo,ve.getElementById("help").classList.toggle("hidden",!Mo),ve.getElementById("help-hint").classList.toggle("hidden",Mo);try{mt.setItem("tcg-help",Mo?"1":"0")}catch{}}qy(Mo);var Dr=!1;function Nr(n){mr&&Cc(!1),gn&&!Dr&&Ki(!1),Dr=n??!Dr,gn=Dr,ve.getElementById("cheat").classList.toggle("show",Dr),Dr?(_T(),wi&&ve.exitPointerLock()):Ln&&zr()}function wc(n){let e=n;for(let t=I.shelves.length-1;t>=0&&e>0;t--){let i=Math.min(e,I.shelves[t]);I.shelves[t]-=i,e-=i}return n-e}function Cy(n){Zt=!0;for(let e=0;e<n;e+=.25)Zu(.25);Zt=!1;for(let e of Nn)Dc(e,e.kind==="robot"?"packs":"raw",e.kind==="grader"?e.carryCards.n:e.carry)}var MT=[["Geld",[["+1.000 $",()=>{I.money+=1e3}],["+1 Mio $",()=>{I.money+=1e6}],["+1 Mrd $",()=>{I.money+=1e9}],["Geld auf 0",()=>{I.money=0}]]],["Packs",[["H\\xE4nde voll Packs",()=>{I.hands.kind&&I.hands.kind!=="packs"&&Pc();let n=wc(Math.max(0,he.carry-I.hands.n));I.hands.kind="packs",I.hands.n+=n}],["1.000 Packs \\xF6ffnen",()=>{Zt=!0,Hs(null,wc(1e3)),Zt=!1}],["10.000 Packs \\xF6ffnen",()=>{Zt=!0,Hs(null,wc(1e4)),Zt=!1}],["Auf 97 % springen",()=>{let n=Math.floor(ya*.97),e=wc(Math.max(0,n-(ya-ss(I,ct))));I.stats.opened+=e}],["Etage bis auf 50 Packs leeren",()=>{let n=wc(Math.max(0,ss(I,ct)-50));I.stats.opened+=n}]]],["Werkzeuge",[["Staubsauger + mech. Hand geben",()=>{I.levels.sauger=1,I.levels.arm=1,Fr()}],["Automatik-Hand geben",()=>{I.levels.arm=1,I.levels.automatik=1,Fr()}],["Handgr\\xF6\\xDFe +5 Stufen",()=>{I.levels.korb=Math.min(30,(I.levels.korb||0)+5),Fr()}]]],["Etagen",[["N\\xE4chste Etage freischalten",()=>{I.reached<ns&&Lc(I.reached+1)}],["Alle Etagen freischalten",()=>{for(;I.reached<ns;)Lc(I.reached+1)}],["Andere Etagen leeren",()=>{for(let n=0;n<=I.reached;n++)if(n!==ct){let e=I.floorShelves[n];I.stats.opened+=e.reduce((t,i)=>t+i,0),e.fill(0)}}],["Etagen-Men\\xFC \\xF6ffnen",()=>{Nr(!1),x0("etagen"),Ki(!0)}]]],["Teleport (schaltet die Etage frei)",rn.map((n,e)=>[\`\\u2192 \${n.name}\${e===ct?" (hier)":""}\`,()=>{if(e!==ct){for(Zt=!0;I.reached<e;)Lc(I.reached+1);Zt=!1,Nr(!1),rm(e)}}])],["Highlights testen (\\xF6ffnet ein Pack mit dieser Stufe)",[1,2,3,4,5].map(n=>[Ru[n].name.replace("!",""),()=>{Nr(!1),nt(()=>{Ur=n,Hs(null,1),Ur=null},350)}]).concat([["Ohne Highlight",()=>{Nr(!1),nt(()=>{Ur=0,Hs(null,1),Ur=null},350)}],["Doppeltreffer",()=>{Nr(!1),nt(()=>{Ur="multi",Hs(null,1),Ur=null},350)}],["25 Packs auf einmal",()=>{Nr(!1),nt(()=>Hs(null,25),350)}]])],["Upgrades & Zeit",[["Alle Upgrades max",()=>{for(let n of is)I.levels[n.id]=n.max||1;Fr(),Z0(),em()}],["Upgrades zur\\xFCcksetzen",()=>{I.levels={},Fr()}],["10 Min. vorspulen",()=>Cy(600)],["1 Std. vorspulen",()=>Cy(3600)]]]];function _T(){let n=ve.getElementById("cheat-list");n.innerHTML="";for(let[e,t]of MT){let i=ve.createElement("h3");i.textContent=e,n.appendChild(i);let r=ve.createElement("div");r.className="cheat-row";for(let[s,o]of t){let a=ve.createElement("button");a.textContent=s,a.onclick=()=>{o(),Mt.buy(),_c(),vi(),Py(),tn(\`Cheat: \${s}\`)},r.appendChild(a)}n.appendChild(r)}Py()}function Py(){ve.getElementById("cheat-info").textContent=\`\${un(I.money)} \\xB7 \${ft(I.stats.opened)} Packs ge\\xF6ffnet \\xB7 \${rn[ct].name} \${(qp(I,ct)*100).toFixed(1).replace(".",",")} %\`}ve.getElementById("cheat-close").onclick=()=>Nr(!1);_o.addEventListener("contextmenu",n=>n.preventDefault());var Ly=0;We.addEventListener("wheel",n=>{if(!Ln||gn||mr||Dr||Qt.active||!n.deltaY)return;let e=performance.now();e-Ly<120||(Ly=e,pT(n.deltaY>0?1:-1))},{passive:!0});function Hu(){Qt.active?Qt.click():Y0()}We.addEventListener("blur",()=>Fi.clear());var mr=!1;function Cc(n=!1){Ey(),Ay(),mr=n,gn=!!mr,mr?(mr==="inv"?Ty():Sy(),wi&&ve.exitPointerLock()):Ln&&zr()}by({ctx:()=>({st:I,S:he}),placed:()=>{Fr(),Mt.drop(),vi()},switchTo:n=>Cc(n),closeAlbum:()=>Cc(!1),closeInv:()=>Cc(!1),sfx:Mt});function Ki(n){mr||Dr||(gn=n??!gn,ve.getElementById("menu").classList.toggle("show",gn),gn?(_c(),vo(I),wi&&ve.exitPointerLock()):Ln&&zr())}function Zy(){if(hx(),ct!==0){Ku=!0,Et.reload();return}I=Kp(),Qt.exit(),as=0,OT(),Fr(),im(),Wy(),ls=ss(I,ct),_c(),Ki(!1),tn("Neuer Arbeitstag!")}var P0=0;function bT(){let n=performance.now();if(n<P0){P0=0,Zy();return}P0=n+4e3,Aa("SPIELSTAND ZUR\\xDCCKSETZEN?","Alles geht verloren: Geld, Upgrades, Etagen, Album. Zum Best\\xE4tigen innerhalb von 4 Sekunden noch einmal Entf dr\\xFCcken."),tn("Entf noch einmal = Spielstand l\\xF6schen \\xB7 sonst einfach weiterspielen")}fy(Ky,()=>Ki(!1),Zy,()=>I,{travel:n=>rm(n),touchGrass:()=>ov(),floorInfo:()=>XT(),buyFurniture:ET,place:n=>{Ki(!1),Qt.enter(),Qt.takeFromStorage(n)},crew:()=>UT(),assign:(n,e,t)=>{j0(n,e,t),vo(I)}});function Z0(){let n={collector:he.robots>0,table:he.openers>0,grading:he.grading},e={collector:"Sammelstation aufgestellt \\u2013 hier laden die Roboter ab. Leg mit [F] F\\xF6rderb\\xE4nder zu den Tischen",table:"\\xD6ffnungstisch aufgestellt \\u2013 schau ihn an und leg mit [F] ein F\\xF6rderband zum Fallrohr",grading:"Grading-Station aufgestellt \\u2013 leg ein F\\xF6rderband vom Tisch hierher und von hier zum Fallrohr"},t=!1;for(let i of["collector","table","grading"]){if(!n[i]||I.stations.some(o=>o.type===i)||I.storage[i])continue;let r=ST(i);if(!r){I.storage[i]=(I.storage[i]||0)+1;continue}let s=xa(I.nextId++,i,r.x,r.z,r.rot);I.stations.push(s),X0(s),t=!0,Zt||(tn(e[i],"good"),Hr(new k(s.x,1.2,s.z),16,16769126,2.5))}t&&(Nc(),tm())}function ST(n){let e=t=>!jf({type:n,...t},I.stations,null,I.removed||[]);for(let t of Q1[n])if(e(t))return t;for(let t=22;t>=2;t-=1)for(let i=0;i<=26;i+=1)for(let r of[-1,1]){let s={x:r*i,z:t,rot:0};if(e(s))return s}return null}function ET(n){if(!I.stations.some(i=>i.type===n.type)&&!I.storage[n.type]){tn(n.type==="table"?"Der erste \\xD6ffnungstisch kommt mit dem ersten NPC-\\xD6ffner":n.type==="collector"?"Die erste Sammelstation kommt mit dem ersten Regal-Roboter":"Die erste Grading-Station kommt mit dem Upgrade \\u201EGrading-Tisch\\u201C"),Mt.nope();return}let e=I.levels[n.id]||0,t=Is(n,e);if(e>=ki(n)){tn(\`\${n.name}: mehr gibt es erst auf der n\\xE4chsten Etage\`),Mt.nope();return}if(I.money<t){Mt.nope();return}I.money-=t,I.levels[n.id]=e+1,I.storage[n.type]=(I.storage[n.type]||0)+1,Mt.buy(),Ki(!1),Qt.enter(),Qt.takeFromStorage(n.type),tn(\`\${n.name} gekauft \\u2013 such dir einen Platz aus!\`,"good"),vi()}function Ky(n,e=1){let t=I.levels[n.id]||0,{n:i,cost:r}=tu(n,t,I.money,e);if(!i||I.money<r){Mt.nope();return}I.money-=r,I.levels[n.id]=t+i,Fr(),Z0(),em(),Mt.buy(),n.key?(Mt.unlock(),Aa(n.name,n.desc(he))):tn(\`\${n.name} gekauft (Stufe \${t+i})\`,"good"),vo(I),vi()}function wT(n){let e=He.radius;n.x=Math.max(Ue.minX+.5,Math.min(Ue.maxX-.5,n.x)),n.z=Math.max(Ue.minZ+.5,Math.min(Ue.maxZ-.5,n.z));for(let t of zu){let i=Math.max(t.minX,Math.min(t.maxX,n.x)),r=Math.max(t.minZ,Math.min(t.maxZ,n.z)),s=n.x-i,o=n.z-r,a=s*s+o*o;if(a<e*e)if(a>1e-6){let l=Math.sqrt(a);n.x=i+s/l*e,n.z=r+o/l*e}else{let l=[[t.minX-e-n.x,0],[t.maxX+e-n.x,0],[0,t.minZ-e-n.z],[0,t.maxZ+e-n.z]];l.sort((c,h)=>Math.abs(c[0]+c[1])-Math.abs(h[0]+h[1])),n.x+=l[0][0],n.z+=l[0][1]}}}function TT(n){let e=0,t=0;(Fi.has("KeyW")||Fi.has("ArrowUp"))&&(e+=1),(Fi.has("KeyS")||Fi.has("ArrowDown"))&&(e-=1),Fi.has("KeyA")&&(t-=1),Fi.has("KeyD")&&(t+=1),Fi.has("ArrowLeft")&&(He.yaw+=n*2.2),Fi.has("ArrowRight")&&(He.yaw-=n*2.2);let i=(e||t)&&!gn,r=i&&(Fi.has("ShiftLeft")||Fi.has("ShiftRight")),s=0,o=0;if(i){let T=(r?7:4.5)*(he.walkMult||1),w=Math.hypot(e,t),y=Math.sin(He.yaw),S=Math.cos(He.yaw);s=(-y*e+S*t)/w*T,o=(-S*e-y*t)/w*T}let a=Math.min(1,n*(i?9:11));He.vel.x+=(s-He.vel.x)*a,He.vel.y+=(o-He.vel.y)*a;let l=He.vel.length();if(l>.02){let T=He.pos.x,w=He.pos.z;He.pos.x+=He.vel.x*n,He.pos.z+=He.vel.y*n,wT(He.pos),n>0&&(He.vel.x=(He.pos.x-T)/n,He.vel.y=(He.pos.z-w)/n)}else He.vel.set(0,0);let c=r?1.05:.75,h=He.phase;He.phase+=l*n/c*Math.PI,l<.3&&(He.phase+=(Math.round(He.phase/Math.PI)*Math.PI-He.phase)*Math.min(1,n*6)),Math.floor(He.phase/Math.PI)>Math.floor(h/Math.PI)&&l>1&&Mt.step(He.stepNo++,l>5.5);let f=Math.min(1.3,l/4.5),u=-Math.abs(Math.sin(He.phase))*.045*f+.02*f,d=Math.sin(He.phase)*.025*f,g=l>.1?(He.vel.x*Math.cos(He.yaw)-He.vel.y*Math.sin(He.yaw))/7:0;He.roll+=(-g*.035-He.roll)*Math.min(1,n*6);let x=72+(l>5.2?6:0)-jn.punch*8;He.fov+=(x-He.fov)*Math.min(1,n*5),jn.punch=Math.max(0,jn.punch-n*1.6),Math.abs(wn.fov-He.fov)>.01&&(wn.fov=He.fov,wn.updateProjectionMatrix());let p=0,m=0,v=0;if(jn.t>0){jn.t=Math.max(0,jn.t-n);let T=jn.amp*(jn.t/jn.dur),w=performance.now()/1e3;p=(Math.sin(w*47)+Math.sin(w*83))*.5*T,m=(Math.sin(w*59)+Math.sin(w*71))*.5*T,v=Math.sin(w*39)*T*.6}let _=Math.cos(He.yaw),M=Math.sin(He.yaw);return wn.position.set(He.pos.x+_*d,1.6+u,He.pos.z-M*d),wn.rotation.set(He.pitch+p,He.yaw+m,He.roll+Math.sin(He.phase)*.006*f+v,"YXZ"),l>.3}var Gu=new so;Gu.far=3.4;var AT=new Ee(0,0),Iy=null;function Wu(){Gu.setFromCamera(AT,wn);let n=Gu.intersectObjects(Rc,!1)[0];return Iy=n?n.object.userData:null,Iy}function K0(n,e=1.3){let t=new k;return n.getWorldPosition(t),t.y+=e,t.project(wn),[(t.x*.5+.5)*We.innerWidth,(-t.y*.5+.5)*We.innerHeight]}var Xu={robot:"Regal-Roboter",opener:"\\xD6ffner",grader:"Graderin"},ky=()=>he.autoOpen?"Automatik-Hand rei\\xDFt auf":he.mech?"R / Rechtsklick: mechanische Hand rei\\xDFt alle auf":he.ownMech?"Rechtsklick / R: aufrei\\xDFen (Mausrad: mech. Hand)":"Rechtsklick / R: aufrei\\xDFen";function Yy(n){let e=I.hands;if(!n)return e.kind==="packs"?\`\${ft(e.n)} Packs in der Hand \\xB7 \${ky()}\`:"";let t=n.sid!=null?gr(n.sid):null;switch(n.kind){case"shelf":{let i=I.shelves[n.idx];return i?e.kind&&e.kind!=="packs"?"H\\xE4nde voll \\u2013 erst Karten wegbringen":e.n>=he.carry?\`\${he.vacuum?"Sauger":"Hand"} voll (\${ft(he.carry)}) \\xB7 \${!he.vacuum&&he.ownVacuum&&he.vacuumCap>e.n?"Mausrad: Staubsauger \\xB7 ":""}\${ky()}\`:he.vacuum?\`Gedr\\xFCckt halten: saugen (\${ft(he.vacuumRate)}/s) \\xB7 \${ft(i)} im Regal\`:\`Klick: \${ft(Math.min(he.grab,i,he.carry-e.n))} Pack(s) nehmen \\xB7 \${ft(i)} im Regal\${he.ownVacuum?" \\xB7 Mausrad: Staubsauger":""}\`:"Regal leer"}case"table":return e.kind==="packs"?\`Klick: \${ft(e.n)} Packs f\\xFCr die NPC-\\xD6ffner auf \${qi(I,t)} legen\`:t.queue>0&&!e.kind?\`Klick: Packs vom Tisch nehmen (\${ft(t.queue)})\`:he.openers?\`\${qi(I,t)} \\u2013 hier \\xF6ffnen deine Helfer\`:"\\xD6ffnungstisch f\\xFCr NPC-\\xD6ffner (Helfer-Upgrades). Du \\xF6ffnest Packs in der Hand.";case"collector":{let i=ei.outBelts(t.id).length;return e.kind==="packs"?\`Klick: \${ft(e.n)} Packs in die Sammelstation legen\`:t.queue>0&&!e.kind?\`Klick: Packs nehmen (\${ft(t.queue)}) \\xB7 \${i}/3 B\\xE4nder \\xB7 F: F\\xF6rderband zu einem Tisch\`:\`\${qi(I,t)} \\xB7 \${ft(t.queue)} Packs \\xB7 \${i}/3 B\\xE4nder\${i<3?" \\xB7 F: F\\xF6rderband zu einem Tisch":""}\`}case"tray":{let i=ei.outBelt(t.id)?"F\\xF6rderband l\\xE4uft":"F: F\\xF6rderband legen";return t.tray.n?\`Klick: \${ft(t.tray.n)} Karten in die Kartentasche \\xB7 \${i}\`:\`Ablage leer \\xB7 \${i}\`}case"grading":return he.grading?Rs(I).n?\`Klick: \${ft(Rs(I).n)} Karten aus dem Inventar zum Graden ablegen\`:t.queue.n?\`Klick: \${ft(Math.min(he.gradePerClick,t.queue.n))} Karten graden (\${ft(t.queue.n)} warten)\`:\`\${qi(I,t)} \\u2013 bring Karten aus deiner Tasche\`:"Grading-Tisch gesperrt \\u2013 im Upgrade-Men\\xFC (Graden) freischalten";case"graded":return t.graded.n?e.kind&&e.kind!=="graded"?"H\\xE4nde voll":\`Klick: \${ft(t.graded.n)} fertige Karten nehmen \\u2192 Schacht\`:\`Noch keine fertigen Karten \\xB7 \${ei.outBelt(t.id)?"F\\xF6rderband l\\xE4uft":"F: F\\xF6rderband zum Fallrohr legen"}\`;case"chute":{let i=e.kind==="graded"?e.value:0,r=Rs(I),s=(e.kind==="graded"?e.n:0)+r.n,o=r.held?\` (\${ft(r.held)} bleiben f\\xFCrs Album)\`:"";if(!s)return r.held?\`Fallrohr-Schacht \\xB7 \${ft(r.held)} Karten h\\xE4ltst du f\\xFCrs Album zur\\xFCck [I]\`:"Fallrohr-Schacht \\u2013 hier werden Karten zu Geld";let a=(i+r.v)*he.valueMult*Gp(s,he);return\`Klick: \${ft(s)} Karten einwerfen f\\xFCr \${un(a)}\${o}\`}case"terminal":return"Klick: Upgrade-Men\\xFC \\xF6ffnen";case"door":return I.reached>ct||ct>0?"Klick: Treppenhaus \\u2013 Etage w\\xE4hlen":\`Treppe zum \${V0()} \\u2013 \\xF6ffnet bei 98 % (\${ft(Math.max(0,ls-(ya-mT)))} Packs fehlen)\`;case"agent":{let i=n.agent,r=gr(I.crew[i.kind][i.slot]);return\`\${Xu[i.kind]} \${i.slot+1} \\xB7 \${r?qi(I,r):"Pause"} \\xB7 Klick: anders zuweisen\`}default:return""}}function Uc(n=!1){let e=I.hands;if(e.kind!=="packs"||!e.n)return n||Mt.nope(),!1;let t=!1;if(he.mech&&!I.inProgress.some(r=>r.mech)){let r=Math.min(he.mechCap,e.n);e.n-=r,I.inProgress.push({t:he.mechTime,n:r,mech:!0}),t=!0}let i=he.parallel-I.inProgress.filter(r=>!r.mech).length;if(i<=0&&!t)return!1;for(;i-- >0&&e.n>0;){let r=Math.min(he.packsPerRip,e.n);e.n-=r,I.inProgress.push({t:he.openTime,n:r})}return e.n||Pc(),Zt||Mt.rip(Ac),!0}function Qy(n,e){let t=I.hands,i=I.shelves[n];if(!i||t.kind&&t.kind!=="packs"||t.n>=he.carry)return 0;let r=Math.max(0,Math.min(Math.floor(e),i,he.carry-t.n));return r?(I.shelves[n]-=r,t.kind="packs",t.n+=r,r):0}function Y0(n=!1){let e=Wu(),t=I.hands;if(!e)return Uc(n);let i=e.sid!=null?gr(e.sid):null;switch(e.kind){case"shelf":{if(he.vacuum)return!1;let r=Qy(e.idx,he.grab);return r?(Mt.grab(),Fs(\`+\${ft(r)} \\u{1F4E6}\`,We.innerWidth/2,We.innerHeight/2-40,"pack"),!0):(n||Mt.nope(),!1)}case"table":if(t.kind==="packs")return i.queue+=t.n,Pc(),Mt.drop(),!0;if(!t.kind&&i.queue>0){let r=Math.min(i.queue,he.carry);return i.queue-=r,t.kind="packs",t.n=r,Mt.grab(),!0}return!1;case"collector":if(t.kind==="packs")return i.queue+=t.n,Pc(),Mt.drop(),!0;if(!t.kind&&i.queue>0){let r=Math.min(i.queue,he.carry);return i.queue-=r,t.kind="packs",t.n=r,Mt.grab(),!0}return!1;case"tray":return i.tray.n?(cc(I.pocket,i.tray),Mt.grab(),!0):!1;case"grading":if(!he.grading)return n||(Mt.nope(),tn("Den Grading-Tisch schaltest du im Upgrade-Men\\xFC frei.")),!1;if(Rs(I).n)return cc(i.queue,Cp(I)),Mt.drop(),!0;if(i.queue.n){let r=Xp(i.queue,he.gradePerClick),s=Jy(i,r);Mt.stamp(),Oi.get(i.id).stamp.userData.hit=.25;let[o,a]=K0(Oi.get(i.id).group,1.5);return s.ten&&Fs(\`PSA 10! \${"\\xD7"+he.tenMult.toFixed(2).replace(".",",")}\`,o,a-30,"big"),Fs(\`\\xD8 Note \${s.avg.toFixed(1)}\`,o,a,"grade"),!0}return!1;case"graded":return!i.graded.n||t.kind&&t.kind!=="graded"?!1:(t.kind="graded",t.n+=i.graded.n,t.value+=i.graded.value,i.graded={n:0,value:0},Mt.grab(),!0);case"chute":{let r=Rs(I),s=(t.kind==="graded"?t.n:0)+r.n;if(!s)return!1;let o=Cp(I),a=(t.kind==="graded"?t.value:0)+o.v;return Q0(s,a,!0),t.kind==="graded"&&Pc(),!0}case"terminal":return n||Ki(!0),!1;case"door":return n||(I.reached>ct||ct>0?(x0("etagen"),Ki(!0)):tn(Yy(e))),!1;case"agent":return n||NT(e.agent),!1}return!1}var as=0,Bu=0;function RT(n,e){if(!he.vacuum||!e||e.kind!=="shelf"){as=0;return}if(Fu=.15,as+=he.vacuumRate*n,as<1)return;let t=Qy(e.idx,as);if(as-=Math.floor(as),!t)return;Bu+=t;let i=mn.shelves[e.idx].front;for(let r=0;r<Math.min(3,t);r++)Fc.spawn(new k(i.x+(Math.random()-.5),1+Math.random(),i.z),9071871,new k((He.pos.x-i.x)*1.5,1,(He.pos.z-i.z)*1.5),.5,.7)}function Pc(){I.hands={kind:null,n:0,value:0}}function Jy(n,e){let t=ox(e,he);return n.graded.n+=e.n,n.graded.value+=t.value,t}var Zt=!1,kc=0,Dy=[16513006,16513006,14218704,16766282,12634328,16751164];function CT(n,e){let t=mn.chute.mouth,i=Math.min(14,3+Math.ceil(Math.sqrt(e)));for(let r=0;r<i;r++){let s=.55+Math.random()*.35,o=t.x+(Math.random()-.5)*1.6,a=t.y+(Math.random()-.5)*.5,l=t.z,c=new k(n.x+(Math.random()-.5)*.3,n.y+(Math.random()-.5)*.2,n.z+(Math.random()-.5)*.3),h=new k((o-c.x)/s,(a-c.y)/s+2.5*s,(l-c.z)/s);nt(()=>Fc.spawn(c,Dy[r%Dy.length],h,s,1.4),r*35)}}function Q0(n,e,t,i=!1,r=null){let s=e*he.valueMult*Gp(n,he);if(I.money+=s,I.stats.earned+=s,Zt)return;if(i){if(kc>0)return;kc=.6}Mt.coin(),mn.chute.open=1;let[o,a]=K0(mn.chute.group,3.2);if(Fs(\`+\${un(s)}\`,o+(t?0:(Math.random()-.5)*60),a,"money"),i){Hr(mn.chute.mouth,6,16769126,1.5,!0);return}let l=r?new k(r.x,1.3,r.z):wn.getWorldPosition(new k).add(new k(0,-.35,0)).addScaledVector(wn.getWorldDirection(new k),.5);CT(l,n),nt(()=>Hr(mn.chute.mouth,Math.min(10,3+n/10),16769126,1.5,!0),700)}var Ny=30,Ac=0,Uy=0,Ur=null,Fy=[16777215,16764736,16742938,12729343,16735728,16769126];function PT(n){if(!(n<1)&&(Vu.color.setHex(Fy[n]),Tc=Math.min(1.6,.6+n*.22),gT([0,.004,.012,.022,.032,.045][n],[0,.25,.45,.8,1.1,1.6][n],[0,.15,.35,.6,.85,1][n]),n>=2)){let e=wn.getWorldDirection(new k);e.y=0,e.normalize();let t=wn.getWorldPosition(new k).addScaledVector(e,2.2);t.y=.9,Hr(t,[0,0,10,22,36,60][n],Fy[n],2.2,!0,.35),n>=4&&nt(()=>Hr(t,30,16769126,3,!0,.3),400)}}function Hs(n,e=1){let t=!n,i=null,r=[],s=!1,o=e;if(e>200)o+=Math.round(e*(he.bonusPack||0));else for(let d=0;d<e;d++)he.bonusPack&&Math.random()<he.bonusPack&&o++;let a=120,l=o>a?o/a:1,c=!1,h=[];for(let d=0;d<Math.min(o,a);d++){let g=I.streak>0;g&&I.streak--;let x=t&&(I.dry||0)>=Ny,p=g?tx(he):he,m=lc(x?{...p,mythic:1}:p);if(Ur==="multi"&&d===0){let v=_=>_.filter(M=>M.r==="R"||M.r==="M"||M.r==="S").length;for(let _=0;_<3e3&&v(m)<2;_++)m=lc({...he,bonusHit:.3})}else if(Ur!=null&&d===0){let v=[{foil:0,special:0,mythic:0,extraRare:0,bonusHit:0,godPack:0},{foil:.5,extraRare:.5},{mythic:1},{mythic:1,foil:.9},{special:1},{godPack:1,special:.2}][Ur];for(let _=0;_<3e3&&Cu(m,he)!==Ur;_++)m=lc({...he,...v})}t&&(m.some(v=>v.r==="M"||v.r==="S")?(x&&(c=!0),I.dry=0):I.dry=(I.dry||0)+1),he.streak&&m.some(v=>v.r==="M"||v.r==="S")&&(I.streak=he.streak),m.god&&(s=!0),r.push(...m),t&&h.push(m)}let f=null;if(t){let d=h.map(x=>Cu(x,he)),g=h.length-1;d.forEach((x,p)=>{x>=4&&x>d[g]&&(g=p)}),i=h[g],h.length>1&&(f=[0,0,0,0,0,0],d.forEach((x,p)=>{p!==g&&f[x]++}))}if(t?Ap(I,r):su(n.tray,H1(I,r)),l>1){let d=t?I.pocket:n.tray;d.n+=Math.round(r.length*(l-1)),d.v+=r.reduce((g,x)=>g+x.v,0)*(l-1)}I.stats.opened+=e,I.album||(I.album={});let u=new Set;for(let d of r){let g=Tp(d);I.album[g]||u.add(d),I.album[g]=(I.album[g]||0)+(l>1?Math.max(1,Math.round(l)):1)}if(!Zt)if(o>e&&t&&Fs(\`+\${o-e} Bonus-Pack!\`,We.innerWidth/2,We.innerHeight/2-80,"pack"),s&&!t?(Aa("G\\xD6TTERPACK!","Jede Karte in diesem Pack ist Rare oder besser."),Mt.mythic()):s&&tn("G\\xD6TTERPACK! Jede Karte ist Rare oder besser.","good"),t){let d=performance.now();Ac=d-Uy<2500?Ac+e:e,Uy=d,xy(Ac);let g=i.reduce((M,T)=>T.v>M.v?T:M),x=I.stats.opened>20&&g.v>(I.stats.bestPull||0)&&(g.r==="M"||g.r==="S");g.v>(I.stats.bestPull||0)&&(I.stats.bestPull=g.v);let p=he.openTime<.35||e>1||Ac>=15;gy(i,{fresh:u,s:he,fast:p,record:x,total:i.reduce((M,T)=>M+T.v,0)*he.valueMult,onBig:M=>PT(M)}),yy(I.dry||0,Ny,I.stats.opened>3);let m=c?["Gl\\xFCcksdruck entladen: Mythic garantiert!"]:[],v=c;if(f){let M=[5,4,3,2].filter(T=>f[T]).map(T=>\`\${f[T]}\\xD7 \${Ru[T].name.replace("!","")}\`);v=M.length>0,m.push(\`Andere \${h.length-1} Packs\${l>1?" (Stichprobe)":""}: \${v?M.join(", "):"nichts Besonderes"}\`)}let _=[...u].filter(M=>!i.includes(M));_.length&&m.push(\`Neue Karte: \${va(_.sort((M,T)=>T.v-M.v)[0])}\${_.length>1?\` (+\${_.length-1})\`:""} \\xB7 ins Album \\xFCber Inventar [I]\`),m.length&&tn(m.join(" \\xB7 "),v?"good":"")}else if(u.size)tn(\`Helfer legen neue Karte beiseite: \${va([...u].sort((d,g)=>g.v-d.v)[0])} \\xB7 Inventar [I]\`);else{let d=B0(n,[.2,.2],1.3);for(let x of r.slice(0,8))IT(d,ru[x.c].hex);let g=r.reduce((x,p)=>p.v>x.v?p:x);if(g.r==="M"||g.r==="S"){let[x,p]=K0(Oi.get(n.id).group,1.5);Fs(g.r==="S"?"SPECIAL ART!":"Mythic!",x,p,"big"),Mt.rare()}}}var Fc=LT();function LT(){let n=new ln(.1,.14),e=[],t=new Map,i=r=>(t.has(r)||t.set(r,new Xt({color:r,side:Rn})),t.get(r));return{spawn(r,s,o,a=1,l=1){let c=e.find(h=>!h.alive);if(!c){if(e.length>=300)return;c={m:new ye(n,i(s)),v:new k,alive:!1},Mn.add(c.m),e.push(c)}c.m.material=i(s),c.m.position.copy(r),c.v.copy(o),c.life=a,c.age=0,c.size=l,c.alive=!0,c.m.visible=!0},update(r){for(let s of e)if(s.alive){if(s.age+=r,s.age>s.life){s.alive=!1,s.m.visible=!1;continue}s.v.y-=5*r,s.m.position.addScaledVector(s.v,r),s.m.rotation.x+=r*6,s.m.rotation.y+=r*4,s.m.scale.setScalar(s.size*Math.min(1,(1-s.age/s.life)*2))}}}}function IT(n,e){Fc.spawn(n,new it(e).getHex(),new k((Math.random()-.5)*2.5,2+Math.random()*2,(Math.random()-.5)*2.5),.9)}function Hr(n,e,t,i=2,r=!1,s=r?.8:1){for(let o=0;o<e;o++)Fc.spawn(n,t,new k((Math.random()-.5)*i,1.5+Math.random()*i,(Math.random()-.5)*i),.8,s)}var Nn=[],L0=new k,J0={robot:"collector",opener:"table",grader:"grading"},jy={opener:!0,grader:!0},kT=new xe(.8,1.9,.8),DT=new Xt;function Dc(n,e,t){let i=n.fig.userData.rig.carry;for(;i.children.length;)i.remove(i.children[0]);if(t)if(e==="packs")for(let r=0;r<Math.min(6,t);r++){let s=new ye(po,go(r));s.rotation.x=-Math.PI/2,s.position.y=r*.037,i.add(s)}else{let r=new ye(new xe(.12,Math.min(.2,.01+t*.002),.17),Ge(e==="graded"?14221264:16776693));i.add(r)}}var Ua=(n,e)=>Nn.filter(t=>t.kind===n&&I.crew[n][t.slot]===e);function qu(n,e){return jy[n]?ci[e.type].seats.length:1/0}function ev(n,e=null){let t=null,i=0;for(let r of I.stations){if(r.type!==J0[n])continue;let s=Nn.filter(a=>a!==e&&a.kind===n&&I.crew[n][a.slot]===r.id).length,o=qu(n,r)-s;o>i&&(i=o,t=r.id)}return t}function j0(n,e,t){let i=Nn.find(s=>s.kind===n&&s.slot===e);if(!i)return;let r=t!=null?gr(t):null;if(r&&I.crew[n][e]!==t&&Ua(n,t).length>=qu(n,r)){tn(\`\${qi(I,r)} ist voll besetzt\`),Mt.nope();return}I.crew[n][e]=r?r.id:null,nm(i),i.phase="idle",i.wait=0,Xs(i,()=>cs(i)),Zt||tn(\`\${Xu[n]} \${e+1} \\u2192 \${r?qi(I,r):"Pause"}\`,"good")}function NT(n){let e=[...I.stations.filter(r=>r.type===J0[n.kind]).map(r=>r.id),null],t=I.crew[n.kind][n.slot]??null,i=e.indexOf(t);for(let r=0;r<e.length;r++){i=(i+1)%e.length;let s=e[i];if(s===null)break;let o=gr(s);if(Ua(n.kind,s).filter(a=>a!==n).length<qu(n.kind,o))break}j0(n.kind,n.slot,e[i]),Mt.buy()}function UT(){let n=["robot","opener","grader"];return Nn.slice().sort((e,t)=>n.indexOf(e.kind)-n.indexOf(t.kind)||e.slot-t.slot).map(e=>({kind:e.kind,slot:e.slot,name:\`\${Xu[e.kind]} \${e.slot+1}\`,current:I.crew[e.kind][e.slot]??null,options:[...I.stations.filter(t=>t.type===J0[e.kind]).map(t=>{let i=Ua(e.kind,t.id).filter(s=>s!==e).length,r=qu(e.kind,t);return{id:t.id,label:qi(I,t),full:i>=r,info:r===1/0?\`\${i+(I.crew[e.kind][e.slot]===t.id?1:0)}\`:\`\${Ua(e.kind,t.id).length}/\${r}\`}}),{id:null,label:"Pause",full:!1,info:""}]}))}function FT(n,e){let t=n==="robot"?Jx():Qx(),i={kind:n,slot:e,fig:t,path:[],goalFn:null,wait:0,carry:0,carryCards:{n:0,v:0},carryValue:0,work:0,working:!1,phase:"idle"},r=new ye(kT,DT);return r.visible=!1,r.position.y=.95,r.userData={kind:"agent",agent:i},t.add(r),i.hit=r,I.crew[n][e]===void 0&&(I.crew[n][e]=ev(n)),t.position.set(Cs.x+(Math.random()-.5)*1.2,0,Cs.z-1.2),Mn.add(t),Zt||Hr(new k(t.position.x,1.2,t.position.z),10,16769126,2),i}function cs(n){let e=gr(I.crew[n.kind][n.slot]),t=()=>new k(rc.x+n.slot%4*.8-1.2,0,rc.z-Math.floor(n.slot/4)*.8-(n.kind==="robot"?1.6:0));if(!e)return t();let i=ci[e.type];if(jy[n.kind]){let s=Ua(n.kind,e.id).sort((o,a)=>o.slot-a.slot).indexOf(n);return s>=0&&s<i.seats.length?B0(e,i.seats[s]):t()}let r=Ua(n.kind,e.id).sort((s,o)=>s.slot-o.slot).indexOf(n);return B0(e,[i.robotDrop[0]-r%3*.6,i.robotDrop[1]+Math.floor(r/3)*.6])}function Xs(n,e){n.goalFn=e;let t=e(),i=n.fig.position;n.path=W0.path(i.x,i.z,t.x,t.z).map(r=>new k(r.x,0,r.z))}function em(){let n={robot:he.robots,opener:he.openers,grader:he.graders};for(let e of Object.keys(n)){let t=Nn.filter(i=>i.kind===e).length;for(let i=t;i<n[e];i++){let r=FT(e,i);Nn.push(r),Rc.push(r.hit),Xs(r,()=>cs(r)),I.crew[e][i]==null&&!Zt&&tn(\`\${Xu[e]} \${i+1} hat keinen Platz \\u2013 stell eine weitere Station auf [B]\`)}}}function tm(){for(let n of Nn)if(I.crew[n.kind][n.slot]==null||!gr(I.crew[n.kind][n.slot])){let e=ev(n.kind,n);e!=null&&(I.crew[n.kind][n.slot]=e,Xs(n,()=>cs(n)))}}function OT(){for(let n of Nn)Mn.remove(n.fig);Nn.length=0}function nm(n,e=I){let t=o=>e.stations.find(a=>a.type===o),i=e.stations.find(o=>o.id===e.crew[n.kind][n.slot]),r=o=>{let a=i&&i.type!=="grading"?i:t(n.kind==="robot"?"collector":"table");a?a.queue+=o:e.shelves[n.shelf??0]+=o};n.kind==="robot"&&n.carry&&r(n.carry),n.kind==="opener"&&n.working&&r(n.packs||1);let s=o=>i&&i.type===o?i:t(o);if(n.kind==="grader"){let o=s("grading"),a=o?o.queue:e.pocket;a.n+=n.carryCards.n,a.v+=n.carryCards.v,n.working&&(a.n+=n.batch.n,a.v+=n.batch.v)}e===I&&(n.carry=0,n.carryValue=0,n.carryCards={n:0,v:0},n.batch={n:0,v:0},n.working=!1,n.raw=!1,Zt||Dc(n,"packs",0))}function H0(n,e,t){let i=e-n.position.x,r=t-n.position.z;if(i*i+r*r<1e-6)return;let o=Math.atan2(i,r)-n.rotation.y;for(;o>Math.PI;)o-=Math.PI*2;for(;o<-Math.PI;)o+=Math.PI*2;n.rotation.y+=o*.25}function BT(n,e){let t=(n.kind==="robot"?2.6*he.robotSpeed:2)*he.npcSpeed;if(n.path.length){let i=n.path[0];L0.set(i.x-n.fig.position.x,0,i.z-n.fig.position.z);let r=L0.length(),s=t*e;return r<=s?(n.fig.position.x=i.x,n.fig.position.z=i.z,n.path.shift(),n.path.length||(n.goalFn=null)):n.fig.position.addScaledVector(L0,s/r),Zt||H0(n.fig,i.x,i.z),!0}return!1}function Ia(n){let e=cs(n),t=n.fig.position;return Math.hypot(e.x-t.x,e.z-t.z)>.15?(Xs(n,()=>cs(n)),!1):!0}function zT(n,e){let t=n.fig.position;if(n.wait>0){n.wait-=e*he.npcSpeed;return}let i=gr(I.crew[n.kind][n.slot]);switch(n.kind){case"robot":{if(n.phase==="toShelf"){let l=I.shelves[n.shelf];if(!l){n.phase="idle";return}let c=Math.min(l,Math.round(8*he.npcCap));I.shelves[n.shelf]-=c,n.carry=c,Zt||Dc(n,"packs",c),n.wait=.6,n.phase="toTable",Xs(n,()=>cs(n));return}if(n.phase==="toTable"){if(!i){n.wait=1;return}i.queue+=n.carry,n.carry=0,Zt||Dc(n,"packs",0),n.wait=.4,n.phase="idle";return}if(!i){Ia(n)&&(n.wait=1);return}if(i.queue>=600*he.npcCap){Ia(n)&&(n.wait=1);return}let r=cs(n),s=-1,o=1/0;if(mn.shelves.forEach((l,c)=>{if(!I.shelves[c])return;let h=Math.hypot(l.front.x-r.x,l.front.z-r.z)+(c+n.slot*7)%5*.8;h<o&&(o=h,s=c)}),s<0){n.wait=2;return}n.shelf=s;let a=mn.shelves[s].front;Xs(n,()=>new k(a.x,0,a.z)),n.phase="toShelf";return}case"opener":{if(!i){Ia(n)&&(n.wait=1);return}if(n.working){n.work-=e*he.npcSpeed*he.openerSpeed,n.work<=0&&(n.working=!1,Hs(i,n.packs),Zt||Mt.rip());return}if(!Ia(n))return;Zt||H0(n.fig,i.x,i.z),i.queue>0&&(n.packs=Math.min(i.queue,Math.floor(he.npcCap)),i.queue-=n.packs,n.working=!0,n.work=5);return}case"grader":{if(!i){Ia(n)&&(n.wait=1);return}if(n.working){n.work-=e*he.npcSpeed*he.graderSpeed,n.work<=0&&(n.working=!1,Jy(i,n.batch),Zt||(Oi.get(i.id).stamp.userData.hit=.2,Mt.stamp()));return}if(!Ia(n))return;if(Zt||H0(n.fig,i.x,i.z),i.queue.n){n.batch=Xp(i.queue,Math.round(15*he.npcCap)),n.working=!0,n.work=2.5;return}n.wait=.5;return}}}function HT(n){for(let e of Nn){let t=BT(e,n);t||zT(e,n),Zt||jx(e.fig,n,t,e.working||e.kind==="robot"&&e.wait>0)}}function tv(){let n=JSON.parse(JSON.stringify(I));n.shelves=n.floorShelves[ct];for(let t of Nn)nm(t,n);ei.releaseInto(n);let e=n.inProgress.reduce((t,i)=>t+i.n,0);if(e)if(!n.hands.kind||n.hands.kind==="packs")n.hands.kind="packs",n.hands.n+=e;else{let t=n.stations.find(i=>i.type==="table");if(t)t.queue+=e;else{let i=n.shelves.findIndex((r,s)=>r<ua(ct,s));n.shelves[Math.max(0,i)]+=e}}return n.inProgress=[],n}function vi(){lx(tv())}function im(){let n=new Set(I.removed||[]);for(let[e,t]of Object.entries(mn.decor))for(let i of t.objs)i.visible=!n.has(e)}var GT={terminal:"Upgrade-Terminal",counter:"Kassentheke",showcase:"Vitrine",boxesL:"Kartons",boxesR:"Kartons"},nv=n=>GT[n]||(n.startsWith("plant")?"Pflanze":"Deko");function iv(n){if(!mn.decor[n]||(I.removed||[]).includes(n))return;(I.removed=I.removed||[]).push(n);let e=mn.decor[n].objs[0].position;Hr(new k(e.x,.8,e.z),12,14207144,2),im(),Nc(),Mt.drop(),tn(\`\${nv(n)} entfernt\${n==="terminal"?" \\u2013 Upgrades weiter mit U":""}\`),vi()}function rv(n){for(let t of[...I.belts||[]])(t.from.sid===n.id||t.to.sid===n.id)&&ei.remove(t.id,!0);for(let t of Nn)I.crew[t.kind][t.slot]===n.id&&(nm(t),t.phase="idle",t.wait=0);if(n.type==="table"||n.type==="collector"){let t=n.queue;for(let i=0;i<I.shelves.length&&t>0;i++){let r=1e3-I.shelves[i],s=Math.min(r,t);I.shelves[i]+=s,t-=s}n.tray&&cc(I.pocket,n.tray)}else cc(I.pocket,n.queue),n.graded.n&&Q0(n.graded.n,n.graded.value,!0,!0);I.stations=I.stations.filter(t=>t!==n),I.storage[n.type]=(I.storage[n.type]||0)+1;let e=Oi.get(n.id);e&&(Mn.remove(e.group),Oi.delete(n.id));for(let t of Object.keys(I.crew))I.crew[t]=I.crew[t].map(i=>i===n.id?null:i);Hr(new k(n.x,1,n.z),14,16769126,2),Nc(),tm();for(let t of Nn)t.goalFn||Xs(t,()=>cs(t));Mt.drop(),tn(\`\${ci[n.type].name} abgebaut und ins Lager gelegt \\u2013 mit 1/2 im Bau-Modus wieder aufstellen\`),vi()}ei=Xx({scene:Mn,getState:()=>I,stationById:gr,quiet:()=>Zt,toast:tn,staticRects:()=>{let n=new Set(I.removed||[]);return mn.colliders.filter(e=>!n.has(e.decor))},cashIn:(n,e,t,i)=>{Q0(n,e,!1,!0),!Zt&&kc>.55&&Hr(i.hatch,5,16769126,1.2,!0)}});function $T(n){let e=ei.beltById(n);if(!e)return;let t=ei.onBelt(n);ei.remove(n,!0),Mt.drop(),tn(\`F\\xF6rderband abgebaut (+\${un(e.cost||0)} zur\\xFCck)\${t?\` \\xB7 \${ft(t)} Karten darauf wurden noch abgeliefert\`:""}\`),vi()}var Qt=$x({belts:ei,chuteHit:mn.hits.find(n=>n.userData.kind==="chute"),money:un,removeBelt:$T,onBeltBuilt(n){Mt.buy();let e=ei.endpoint(n.to);e&&Hr(e.edge,14,8313175,2),tn(n.to.kind==="chute"?\`F\\xF6rderband an Fallrohr-Anschluss \${n.to.port+1} gebaut \\u2013 \${ei.freePorts()} von 6 noch frei\`:"F\\xF6rderband zur Grading-Station gebaut","good"),vi()},decorHits:()=>Object.values(mn.decor).filter(n=>!(I.removed||[]).includes(n.id)).flatMap(n=>n.hits),decorName:nv,removeStation:n=>{let e=gr(n);e&&rv(e)},removeDecor:iv,scene:Mn,camera:wn,getState:()=>I,getPlayer:()=>He.pos,views:Oi,stationById:gr,onPlaced(n,e){e?(X0(n),tm()):Vy(n),Nc(),Mt.drop(),vi()},newStation:(n,e,t,i)=>xa(I.nextId++,n,e,t,i),toast:tn,nope:Mt.nope});function Zu(n){for(let e=I.inProgress.length-1;e>=0;e--){let t=I.inProgress[e];t.t-=n,t.t<=0&&(I.inProgress.splice(e,1),Hs(null,t.n))}he.autoOpen&&I.hands.kind==="packs"&&!I.inProgress.some(e=>e.mech)&&Uc(!0),kc>0&&(kc-=n),HT(n),ei.tick(n,he),VT(n),I0-=n,I0<=0&&(I0=.5,ls=ss(I,ct),I.reached<ns&&qp(I,I.reached)>=Yf&&Lc(I.reached+1),!I.won&&I.reached===ns&&!sv&&ou(I)===0&&qT())}var I0=0,Bs=0;function VT(n){if(he.cleaner&&(Bs+=he.cleanRate*n,!(Bs<1))){for(let e=0;e<I.reached&&Bs>=1;e++){if(e===ct)continue;let t=I.floorShelves[e];for(let i=t.length-1;i>=0&&Bs>=1;i--){if(!t[i])continue;let r=Math.min(t[i],Math.floor(Bs));t[i]-=r,Bs-=r,I.stats.opened+=r;let s=r*$0*(rn[e].value/rn[ct].value)*he.valueMult;I.money+=s,I.stats.earned+=s}}Bs=Math.min(Bs,he.cleanRate)}}function Lc(n){I.reached=n,Hp(n),I.floorShelves[n]||(I.floorShelves[n]=WT(n)),_c(),!Zt&&(Mt.unlock(),Aa(\`\${rn[n].name} freigeschaltet!\`,\`\${ft(rn[n].packs)} Packs \${rn[n].booster} warten. Die Treppe ist hinten im Laden \\u2013 oder Upgrade-Men\\xFC \\u2192 Etagen. Neue Upgrades sind frei!\`),vi())}var WT=n=>Array.from({length:2*rn[n].cols*(1+2*rn[n].doubles)},(e,t)=>ua(n,t)),Ku=!1;function rm(n){if(n===ct||n>I.reached)return;I.floor=n;let e=Zp(tv());try{mt.setItem("packrush-demo-v1",e)}catch{}Ku=!0,Ki(!1),ve.getElementById("travel-text").textContent=n>ct?\`Treppe hoch in den \${rn[n].name} \\u2026\`:\`Treppe runter ins \${Pp(n)} \\u2026\`,ve.getElementById("travel").classList.add("show"),nt(()=>$1(e),350)}function XT(){return rn.map((n,e)=>({f:e,name:n.name,booster:n.booster,packs:n.packs,value:n.value,open:e<=I.reached,here:e===ct,left:e<=I.reached?e===ct?ls:ss(I,e):n.packs})).concat([{grass:!I.won&&I.reached===ns&&ou(I)===0,won:I.won}])}var sv=!1;function qT(){sv=!0,!Zt&&(Mt.unlock(),Aa("Der Laden ist leer!","Jedes Pack auf allen f\\xFCnf Etagen ist ge\\xF6ffnet. Im Upgrade-Men\\xFC (Etagen) wartet ein letztes, kostenloses Upgrade \\u2026"))}function ov(){I.won||ou(I)>0||(I.won=!0,vi(),Mt.unlock(),Ki(!1),gn=!0,wi&&ve.exitPointerLock(),uy({opened:I.stats.opened,earned:I.stats.earned},()=>{gn=!1,Ln&&zr(!0)}))}var k0=0;function ZT(n){mn.shelves.forEach((s,o)=>o0(s,I.shelves[o])),ei.update(n,he);let e=performance.now()/1e3;k0-=n;let t=k0<=0;t&&(k0=.2);for(let s of I.stations){let o=Oi.get(s.id);if(o)if(s.type==="collector"){let a=Math.min(1,s.queue/600);o.fill.visible=s.queue>0,o.fill.scale.y=Math.max(.05,a),t&&o.label.set([qi(I,s),\`\${ft(s.queue)} Packs\`])}else if(s.type==="table"){Dx(o,s.queue),hu(o.trayPile,s.tray.n);let a=o.openingPack,l=Nn.find(c=>c.kind==="opener"&&c.working&&I.crew.opener[c.slot]===s.id);if(a.visible=!!l,a.visible){let c=1-l.work/5;a.rotation.z=Math.sin(e*30)*.15*c,a.scale.set(1+c*.3,1-c*.2,1)}t&&(o.label.set([qi(I,s),\`\${ft(s.queue)} Packs\${l?" \\xB7 \\xF6ffne\\u2026":""}\`]),o.trayLabel.set(\`Ablage: \${ft(s.tray.n)}\`))}else hu(o.inPile,s.queue.n),hu(o.outPile,s.graded.n),o.stamp.userData.hit>0&&(o.stamp.userData.hit-=n,o.stamp.position.y=.95+Math.max(0,o.stamp.userData.hit)*.6),o.lens.rotation.z+=n*.5,t&&(o.label.set(he.grading?[qi(I,s),\`\${ft(s.queue.n)} Karten warten\`]:["Grading \\u{1F512}","Upgrade: Grading-Tisch"]),o.outLabel.set(\`Fertig: \${ft(s.graded.n)}\`))}let i=mn.chute;i.open=Math.max(0,i.open-n*.8);let r=.55+Math.sin(e*2.2)*.12+i.open*1.6;i.glow.emissiveIntensity=r,i.light.intensity=3+i.open*10,mn.door.gate.visible=!(I.reached>ct||ct>0),t&&(i.label.set(["SCHACHT",\`Wert \\xD7\${he.valueMult.toFixed(2).replace(".",",")}\`]),mn.door.label.set(I.reached>ct||ct>0?"Treppenhaus":\`\${V0()} \\u{1F512} 98 %\`),mn.counterSign.set(ls,\`\${ft(ls)} Packs \\xFCbrig\`))}function sm(n){if(n<2)return;let e=Math.min(n,he.offlineHours*3600),t={money:I.money,opened:I.stats.opened};Zt=!0;let i=.25;for(let o=0;o<e;o+=i)Zu(i);Zt=!1;for(let o of Nn)Dc(o,o.kind==="robot"?"packs":"raw",o.kind==="grader"?o.carryCards.n:o.carry);as=0;let r=I.money-t.money,s=I.stats.opened-t.opened;(r>.01||s>0)&&tn(\`W\\xE4hrend du weg warst: +\${un(r)}, \${ft(s)} Packs ge\\xF6ffnet\`,"good")}im();Wy();Zt=!0;Z0();em();Zt=!1;for(let n of Nn){let e=cs(n);n.path=[],n.goalFn=null,n.fig.position.set(e.x,0,e.z)}mn.door.gate.visible=!(I.reached>ct||ct>0);I.t&&Nn.length&&sm((Date.now()-I.t)/1e3);delete I.t;I.seenIntro&&(ve.getElementById("start-btn").textContent=ct===4?"Weiter auf dem Dachboden":ct>0?\`Weiter im \${rn[ct].name}\`:"Weiter \\xF6ffnen");var Nu=null;ve.addEventListener("visibilitychange",()=>{ve.hidden?(Nu=performance.now(),vi()):Nu!=null&&(sm((performance.now()-Nu)/1e3),Nu=null)});We.addEventListener("beforeunload",()=>{Ku||vi()});At(()=>{Ku||vi()},5e3);(ct>0||I.reached>0)&&tn(\`\${rn[ct].name}: \${rn[ct].booster} \\xB7 \${ft(ls)} Packs\`,"good");var Oy=performance.now(),D0=0,N0=0,U0=0;function av(n){let e=Math.min(.1,(n-Oy)/1e3);Oy=n;let t=Ln?TT(e):(wn.position.set(He.pos.x,1.6,He.pos.z),wn.rotation.set(He.pitch,He.yaw+Math.sin(n/4e3)*.25,0,"YXZ"),!1);if(Zu(e),Fc.update(e),ZT(e),xT(e,t),Ln&&!gn)if(Qt.active)Eu(Qt.update()),ve.getElementById("crosshair").classList.toggle("on",Qt.hasTarget());else{let i=Wu();Eu(Yy(i)),ve.getElementById("crosshair").classList.toggle("on",!!i);let r=Na&&(wi||xr)||he.autoHold,s=i?["shelf","grading"].includes(i.kind):I.hands.kind==="packs";r&&i&&i.kind==="shelf"&&he.vacuum?RT(e,i):r&&s&&(Ou-=e,Ou<=0&&(Ou=he.holdInterval,Y0(!0))),Bu&&(N0-=e,N0<=0&&(Fs(\`+\${ft(Bu)} \\u{1F4E6}\`,We.innerWidth/2,We.innerHeight/2-40,"pack"),Bu=0,N0=.35,Mt.grab()))}else Eu("");Gu.far=he.reach,ly(I,he,{left:ls,floor:ct,done:1-ls/ya,next:I.reached>ct||I.reached===ns?null:V0(),build:Qt.active?Qt.hud():null}),gn&&(D0-=e,D0<=0&&(D0=.25,vo(I))),uT(He.pos),U0=(U0+1)%4,U0===0&&(Zn.shadowMap.needsUpdate=!0),Gs?Da.render():Zn.render(Mn,wn),bt(av)}bt(av);We.__tcg={belts:ei,get st(){return I},travel:rm,unlockFloor:Lc,touchGrass:ov,recompute:Fr,get packValue(){return $0},get hiQuality(){return Gs},scene:Mn,sun:Br,get S(){return he},interact:Y0,look:Wu,player:He,toggleMenu:Ki,toggleCheat:Nr,simulate:Zu,catchUp:sm,build:Qt,agents:Nn,assign:j0,nav:W0,renderer:Zn,doSave:vi,ripInHand:Uc,buy:Ky,removeStation:rv,removeDecor:iv,world:mn,get colliders(){return zu}};})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
`;try{n.appendChild(U)}finally{delete r.__TCGM_RUN__}f=s}function v(t=!0){let n=f;if(!n)return;if(f=null,t)for(let[,o,a]of n.listeners.filter(m=>m[1]==="beforeunload"))try{a(new Event("beforeunload"))}catch(m){console.error(m)}n.dead=!0,n.ro&&n.ro.disconnect();for(let[o,a,m,s]of n.listeners)o.removeEventListener(a,m,s);n.timers.forEach(o=>r.clearTimeout(o)),n.intervals.forEach(o=>r.clearInterval(o)),n.frames.forEach(o=>r.cancelAnimationFrame(o)),n.audio.forEach(o=>{try{o.close()}catch{}});try{u.pointerLockElement===n.host&&u.exitPointerLock()}catch{}let l=n.win&&n.win.__tcg;try{l&&l.renderer&&(l.renderer.dispose(),l.renderer.forceContextLoss())}catch{}n.host.remove()}function oe(){v(!0),w()}function A(){f||w()}function E(){v(!0)}function C(){f?E():A()}r.addEventListener("keydown",t=>{t.key!=="F12"||t.repeat||(t.preventDefault(),t.stopImmediatePropagation(),C())},!0),r.addEventListener("pagehide",()=>{f&&v(!0)}),r.TCGMadness=Object.freeze({open:A,close:E,toggle:C,get isOpen(){return!!f},exportSave(){let t={};for(let n of h.keys())t[n]=h.getItem(n);return t},importSave(t){if(!t||typeof t!="object"||Array.isArray(t))return!1;let n=Object.entries(t).filter(([o,a])=>typeof a=="string"&&/^[\w.-]{1,64}$/.test(o));if(n.length>16||n.reduce((o,[,a])=>o+a.length,0)>4e6)return!1;let l=!!f;l&&v(!1);for(let o of h.keys())h.removeItem(o);for(let[o,a]of n)h.setItem(o,a);return l&&w(),!0},get _game(){return f&&f.win&&f.win.__tcg}})})();
