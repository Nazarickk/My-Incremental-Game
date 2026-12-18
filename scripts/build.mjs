// Baut das Spiel zu einer einzigen HTML-Datei (dist/index.html), die per Doppelklick läuft.
// Zusätzlich: dist/karten.html, eine Galerie aller Karten.
import { build, context } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const watch = process.argv.includes('--watch');
// Cheatfreie Fassung (zum Weitergeben): node scripts/build.mjs --ohne-cheats → dist/ohne-cheats/tcg-madness.html.
// Entfernt alles zwischen /*#cheats*/ … /*#/cheats*/ (JS, CSS) und <!--#cheats--> … <!--#/cheats--> (HTML),
// also Cheat-Menü, Tasten Einfg/F8/S-Abf, den Cheats-Knopf am Handy und window.__tcg.
const noCheats = process.argv.includes('--ohne-cheats');
const stripCheats = (t) => t.replace(/\/\*#cheats\*\/[\s\S]*?\/\*#\/cheats\*\//g, '').replace(/<!--#cheats-->[\s\S]*?<!--#\/cheats-->/g, '');
const strip = {
  name: 'strip-cheats',
  setup(b) {
    b.onLoad({ filter: /src[\\/][^\\/]+\.js$/ }, (args) => ({ contents: stripCheats(readFileSync(args.path, 'utf8')), loader: 'js' }));
  },
};

const inline = (htmlIn, htmlOut) => ({
  name: 'inline-html',
  setup(b) {
    b.onEnd((res) => {
      if (res.errors.length) return;
      const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
      let html = readFileSync(htmlIn, 'utf8');
      if (noCheats) html = stripCheats(html);
      html = html.replace('<script>/*__GAME__*/</script>', () => `<script>${js}</script>`);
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

// Eingebettete Fassung für den Commander Playtester (src/embed/loader.js): dist/tcg-madness-embed.js.
// Gleicher Spielcode, aber die Browser-Globals kommen aus src/embed/shim.js (Shadow DOM, eigener Speicher-Namensraum).
const embed = {
  name: 'embed-loader',
  setup(b) {
    b.onEnd(async (res) => {
      if (res.errors.length) return;
      const game = res.outputFiles[0].text;
      const html = readFileSync('src/index.html', 'utf8');
      const css = html.match(/<style>([\s\S]*?)<\/style>/)[1]
        .replace(/:root\b/g, ':host')
        .replace(/\bhtml, body\b/g, '.tcgm-body')
        .replace(/(^|[\s,}])body\./g, '$1.tcgm-body.')
        .replace(/(^|[\s,}])body\b/g, '$1.tcgm-body')
        // Das Spiel läuft in einem Fenster: Viewport-Einheiten auf die Fenstergröße umstellen.
        .replace(/(\d)vw\b/g, '$1cqw').replace(/(\d)vh\b/g, '$1cqh');
      const bodyHtml = html.match(/<body>([\s\S]*?)<script>\/\*__GAME__\*\/<\/script>/)[1].trim();
      const hostCss = '';
      const loader = await build({ entryPoints: ['src/embed/loader.js'], bundle: true, minify: true, format: 'esm', target: 'es2020', write: false,
        define: { __GAME_JS__: JSON.stringify(game), __GAME_HTML__: JSON.stringify(bodyHtml), __GAME_CSS__: JSON.stringify(hostCss + css) } });
      // Darf als inline <script> in eine HTML-Datei: kein "</script" im Text.
      const out = loader.outputFiles[0].text.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
      mkdirSync('dist', { recursive: true });
      writeFileSync('dist/tcg-madness-embed.js', out);
      console.log(`dist/tcg-madness-embed.js (${(out.length / 1024).toFixed(0)} KB)`);
    });
  },
};
targets.push({ ...base, entryPoints: ['src/main.js'], inject: ['src/embed/shim.js'], plugins: [embed] });

if (noCheats) {
  const out = 'dist/ohne-cheats/tcg-madness.html';
  mkdirSync('dist/ohne-cheats', { recursive: true });
  const r = await build({ ...base, entryPoints: ['src/main.js'], plugins: [strip, inline('src/index.html', out)] });
  const html = readFileSync(out, 'utf8');
  for (const bad of ['DEV-CHEATS', '__tcg', 'cheat-list', '#cheats']) if (html.includes(bad)) { console.error(`Cheatfrei: ${bad} steckt noch drin`); process.exit(1); }
} else if (watch) {
  for (const t of targets) await (await context(t)).watch();
  console.log('Beobachte src/ …');
} else {
  await Promise.all(targets.map((t) => build(t)));
}
