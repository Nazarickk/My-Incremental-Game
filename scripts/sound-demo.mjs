// Hörprobe ohne 3D-Welt: baut nur die Tonmodule und spielt eine feste Folge ab.
// Aufruf: node scripts/sound-demo.mjs [ausgabe.webm]  (braucht Playwright und ffmpeg ist optional)
import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const outFile = process.argv[2] || 'dist/hoerprobe.webm';
const entry = `
import * as audio from './src/audio.js';
import { sfx } from './src/ui.js';
import { hypeSfx } from './src/hype.js';
window.__demo = { audio, sfx, hypeSfx, tone: audio.tone };
`;
const js = (await build({ stdin: { contents: entry, resolveDir: process.cwd() }, bundle: true, format: 'iife', write: false })).outputFiles[0].text;
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(String(e)));
const patch = () => {
  const AC = window.AudioContext;
  window.AudioContext = function (...a) {
    const c = new AC(...a);
    const dst = c.createMediaStreamDestination();
    window.__rec = new MediaRecorder(dst.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 160000 });
    window.__chunks = []; window.__rec.ondataavailable = (e) => window.__chunks.push(e.data);
    const mk = c.createDynamicsCompressor;
    c.createDynamicsCompressor = function () { const n = mk.call(c); const o = n.connect; n.connect = function (d, ...r) { if (d === c.destination) o.call(n, dst); return o.call(n, d, ...r); }; return n; };
    return c;
  };
};
await page.setContent('<!doctype html><body></body>');
await page.addScriptTag({ content: `(${patch})()` });
await page.addScriptTag({ content: js });
const steps = [
  ['Musik Erdgeschoss', 'audio.setFloorMusic(0); audio.setShredderPos({ x: 0, z: -3 }); audio.setListener(0, 0, 0); audio.startAudio(); __rec.start(); window.__ti = setInterval(() => audio.setListener(0, 0, 0), 30);', 9000],
  ['Pack aufreißen', 'sfx.rip(0);', 1400],
  ['Karten austeilen', 'hypeSfx.deal(); for (let i = 0; i < 8; i++) setTimeout(() => hypeSfx.flip(i), 150 + i * 120);', 1700],
  ['Aufladen + Mythic', 'for (let k = 1; k <= 3; k++) setTimeout(() => hypeSfx.charge(k), (k - 1) * 380); setTimeout(() => { audio.duck(0.35, 1.8); audio.excite(0.6); hypeSfx.boom(0.16); [523, 659, 784, 1047, 1319].forEach((f, i) => __demo.tone(f, 0.25, "square", 0.04, i * 0.06)); }, 1250);', 4200],
  ['Reißwolf (ein paar Karten)', 'audio.shred(12, 1); sfx.coin();', 2800],
  ['Reißwolf (Stapel)', 'audio.shred(300, 1); sfx.coin();', 3600],
  ['Kasse', 'sfx.buy();', 1500],
  ['Schritte', 'for (let i = 0; i < 6; i++) setTimeout(() => sfx.step(i, false), i * 420);', 2700],
  ['Musik aufgeregt (Serie)', 'audio.excite(1);', 10000],
];
for (const [name, code, ms] of steps) {
  console.log(name);
  await page.evaluate(`(() => { const { audio, sfx, hypeSfx } = window.__demo; ${code} })()`);
  await page.waitForTimeout(ms);
}
const b64 = await page.evaluate(async () => {
  __rec.stop(); await new Promise((r) => setTimeout(r, 400));
  const buf = new Uint8Array(await new Blob(__chunks).arrayBuffer());
  let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
});
writeFileSync(outFile, Buffer.from(b64, 'base64'));
console.log(outFile);
await browser.close();
