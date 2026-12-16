// Baut das Spiel zu einer einzigen HTML-Datei (dist/index.html), die per Doppelklick läuft.
// Zusätzlich: dist/karten.html, eine Galerie aller Karten.
import { build, context } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const watch = process.argv.includes('--watch');

const inline = (htmlIn, htmlOut) => ({
  name: 'inline-html',
  setup(b) {
    b.onEnd((res) => {
      if (res.errors.length) return;
      const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
      const html = readFileSync(htmlIn, 'utf8').replace('<script>/*__GAME__*/</script>', () => `<script>${js}</script>`);
      mkdirSync('dist', { recursive: true });
      writeFileSync(htmlOut, html);
      console.log(`${htmlOut} (${(html.length / 1024).toFixed(0)} KB)`);
    });
  },
});

const base = { bundle: true, minify: true, format: 'iife', target: 'es2020', write: false };
const targets = [
  { ...base, entryPoints: ['src/main.js'], plugins: [inline('src/index.html', 'dist/index.html')] },
  { ...base, entryPoints: ['src/gallery.js'], plugins: [inline('src/karten.html', 'dist/karten.html')] },
];

if (watch) {
  for (const t of targets) await (await context(t)).watch();
  console.log('Beobachte src/ …');
} else {
  await Promise.all(targets.map((t) => build(t)));
}
