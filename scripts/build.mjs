// Baut das Spiel zu einer einzigen HTML-Datei (dist/index.html), die per Doppelklick läuft.
import { build, context } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const watch = process.argv.includes('--watch');

const inline = {
  name: 'inline-html',
  setup(b) {
    b.onEnd((res) => {
      if (res.errors.length) return;
      const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
      const html = readFileSync('src/index.html', 'utf8').replace('<script>/*__GAME__*/</script>', () => `<script>${js}</script>`);
      mkdirSync('dist', { recursive: true });
      writeFileSync('dist/index.html', html);
      console.log(`dist/index.html (${(html.length / 1024).toFixed(0)} KB)`);
    });
  },
};

const opts = {
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  write: false,
  plugins: [inline],
};

if (watch) {
  const ctx = await context(opts);
  await ctx.watch();
  console.log('Beobachte src/ …');
} else {
  await build(opts);
}
