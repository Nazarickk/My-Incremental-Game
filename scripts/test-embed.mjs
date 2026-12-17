// Prüft die eingebettete Fassung im echten Playtester, mit dessen Sicherheits-Headern (CSP usw.).
// Aufruf: node scripts/test-embed.mjs <Pfad zur Playtester-HTML, z. B. ../mtg-playtester/docs/index.html>
// Braucht Playwright (require('playwright')) und vorher `npm run build`.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const page0 = process.argv[2];
if (!page0) { console.error('Pfad zur Playtester-HTML fehlt'); process.exit(2); }
const CSP = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: blob: https:",
  "connect-src 'self' https://api.scryfall.com https://mi3kk1.github.io https://raw.githubusercontent.com",
  "object-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'",
].join('; ');
const embed = readFileSync('dist/tcg-madness-embed.js', 'utf8');
const html = readFileSync(page0, 'utf8').replace('</body>', () => `<script>${embed}</script></body>`);
const srv = createServer((q, s) => {
  s.writeHead(q.url === '/' ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': CSP, 'X-Frame-Options': 'DENY', 'Cross-Origin-Opener-Policy': 'same-origin' });
  s.end(q.url === '/' ? html : '');
}).listen(0);
const url = `http://127.0.0.1:${srv.address().port}/`;

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const problems = [];
page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|Failed to load resource/.test(m.text())) problems.push(m.text()); });
page.on('pageerror', (e) => problems.push(String(e)));
page.on('securitypolicyviolation', () => {});
await page.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => console.error('CSP: ' + e.violatedDirective + ' ' + e.blockedURI)));
let fail = 0;
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fail++; };

await page.goto(url);
await page.waitForTimeout(800);
check(await page.evaluate(() => typeof TCGMadness === 'object' && !TCGMadness.isOpen), 'Lader da, Spiel zu');
await page.keyboard.press('F12');
await page.waitForTimeout(2500);
check(await page.evaluate(() => TCGMadness.isOpen && !!document.getElementById('tcg-madness')?.shadowRoot.getElementById('game')), 'F12 öffnet das Spiel im Shadow DOM');
check(await page.evaluate(() => !document.getElementById('hud') && !document.getElementById('game')), 'keine Spiel-IDs in der Seite');
const rect = await page.evaluate(() => { const b = document.getElementById('tcg-madness').getBoundingClientRect(); const c = document.getElementById('tcg-madness').shadowRoot.getElementById('game').getBoundingClientRect(); return { w: b.width, h: b.height, cw: c.width, ch: c.height, cx: c.left, bx: b.left }; });
check(rect.w < 1280 && rect.h < 800 && rect.cw <= rect.w && rect.ch < rect.h && rect.cx >= rect.bx, 'schwebendes Fenster, Spiel passt hinein (' + JSON.stringify(rect) + ')');
await page.screenshot({ path: process.env.SHOT || '/tmp/test-embed-offen.png' });
// Taste "?" öffnet sonst die Tastenhilfe des Playtesters: darf bei offenem Spiel nicht ankommen
const before = await page.evaluate(() => document.body.innerText.length);
await page.keyboard.press('Shift+Slash');
await page.keyboard.press('KeyM');
await page.waitForTimeout(300);
check(await page.evaluate((b) => document.body.innerText.length === b, before), 'Tasten gehen nicht an den Playtester');
// Klick in den Playtester gibt die Tasten zurück
await page.mouse.click(15, 15);
await page.keyboard.press('Shift+Slash');
await page.waitForTimeout(400);
check(await page.evaluate((b) => document.body.innerText.length !== b, before), 'nach Klick daneben bekommt der Playtester die Tasten');
await page.keyboard.press('Escape');
await page.waitForTimeout(200);
const g = () => page.evaluate(() => { const t = TCGMadness._game; return t && { floor: t.st.floor, money: t.st.money }; });
check(!!(await g()), 'Spielzustand erreichbar');
// Umsehen ohne gedrückte Maustaste: Klick auf Start fängt den Mauszeiger, Bewegung dreht die Kamera
const sb = await page.evaluate(() => { const r = document.getElementById('tcg-madness').shadowRoot; const b = r.getElementById('start-btn'); if (!r.getElementById('start').classList.contains('show')) return null; const q = b.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; });
if (sb) await page.mouse.click(sb[0], sb[1]); else await page.mouse.click(640, 420);
await page.waitForTimeout(800);
const look = await page.evaluate(() => {
  const r = document.getElementById('tcg-madness').shadowRoot, c = r.getElementById('game'), pl = TCGMadness._game.player, y = pl.yaw;
  c.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, composed: true, movementX: 40 }));
  return { lock: r.pointerLockElement === c, turned: pl.yaw !== y, drag: r.querySelector('.tcgm-body').classList.contains('drag') };
});
check(look.lock && look.turned && !look.drag, 'Mauszeiger gefangen, Umsehen ohne Maustaste (' + JSON.stringify(look) + ')');
await page.evaluate(() => document.exitPointerLock());
await page.waitForTimeout(200);
// Etagenwechsel ohne Neuladen der Seite
await page.evaluate(() => { window.__marker = 1; const t = TCGMadness._game; t.st.reached = Math.max(t.st.reached, 1); t.travel(1); });
await page.waitForTimeout(3000);
check(await page.evaluate(() => window.__marker === 1 && TCGMadness.isOpen), 'Etagenwechsel lädt die Seite nicht neu');
check((await g())?.floor === 1, 'Spiel steht danach im 1. Stock');
await page.evaluate(() => { TCGMadness._game.st.money = 12345; });
await page.keyboard.press('F12');
await page.waitForTimeout(300);
// Schließen hält das Spiel nur an (ausgeblendet, keine Bilder mehr), damit erneutes Öffnen sofort geht
check(await page.evaluate(() => !TCGMadness.isOpen && getComputedStyle(document.getElementById('tcg-madness')).display === 'none'), 'F12 schließt (Fenster weg)');
const fr0 = await page.evaluate(() => TCGMadness._game.renderer.info.render.frame);
await page.waitForTimeout(600);
check(await page.evaluate((f) => TCGMadness._game.renderer.info.render.frame === f, fr0), 'geschlossen wird nichts mehr gezeichnet');
check(await page.evaluate(() => (JSON.parse(localStorage.getItem('ctt.tcgm.packrush-demo-v1') || '{}').money || 0) >= 12345), 'beim Schließen gespeichert');
const keys = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('pack') || k.includes('tcg')));
check(keys.length > 0 && keys.every((k) => k.startsWith('ctt.tcgm.')), 'Spielstand nur unter ctt.tcgm.* (' + keys.join(', ') + ')');
// Wiederöffnen baut nichts neu auf: Der Aufruf selbst ist schnell (Bildrate hängt hier am Software-Rendering des Tests)
const reopenMs = await page.evaluate(() => { const a = performance.now(); TCGMadness.open(); return performance.now() - a; });
check(await page.evaluate(() => TCGMadness.isOpen && getComputedStyle(document.getElementById('tcg-madness')).display !== 'none'), 'F12 öffnet wieder');
check(reopenMs < 300, `Wieder öffnen ohne Neuaufbau (${reopenMs.toFixed(0)} ms)`);
const fr1 = await page.evaluate(() => TCGMadness._game.renderer.info.render.frame);
await page.waitForFunction((f) => TCGMadness._game.renderer.info.render.frame > f, fr1, { timeout: 15000 });
check(true, 'Spiel zeichnet nach dem Öffnen weiter');
let s = await g();
check(s && s.floor === 1 && s.money >= 12345, 'Wieder öffnen: gleicher Spielstand');
// Spielstand neu einlesen baut das Spiel ganz neu auf und lädt den Stand aus dem Speicher
const saved = await page.evaluate(() => TCGMadness.exportSave());
check(await page.evaluate((o) => TCGMadness.importSave(o), saved), 'importSave startet neu');
await page.waitForTimeout(3000);
s = await g();
check(s && s.floor === 1 && s.money >= 12345, 'Neustart lädt den Spielstand');
check(await page.evaluate(() => JSON.stringify(TCGMadness.exportSave()).includes('packrush')), 'exportSave liefert den Spielstand');
check(problems.length === 0, 'keine Fehler/CSP-Verstöße' + (problems.length ? ': ' + problems.slice(0, 5).join(' | ') : ''));
await browser.close();
srv.close();
process.exit(fail ? 1 : 0);
