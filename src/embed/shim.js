// Nur für den eingebetteten Build (dist/tcg-madness-embed.js, siehe scripts/build.mjs).
// esbuild ersetzt damit im ganzen Spielcode (auch in three.js) die Browser-Globals durch die
// Fassaden des Laders (src/embed/loader.js): DOM-Zugriffe landen im eigenen Shadow DOM,
// Ereignisse, Timer und Animation werden mitgezählt und beim Schließen wieder abgebaut,
// localStorage bekommt einen eigenen Namensraum, und location.reload() startet nur das Spiel neu.
const C = globalThis.__TCGM_RUN__;
export const window = C.window;
export const document = C.document;
export const localStorage = C.localStorage;
export const location = C.location;
export const requestAnimationFrame = C.requestAnimationFrame;
export const cancelAnimationFrame = C.cancelAnimationFrame;
export const setTimeout = C.setTimeout;
export const clearTimeout = C.clearTimeout;
export const setInterval = C.setInterval;
export const clearInterval = C.clearInterval;
export const AudioContext = C.AudioContext;
