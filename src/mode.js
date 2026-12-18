// Spielmodus (Marius 18.12.): zwei getrennte Spielstände, die nebeneinander laufen (floors.js: SLOT).
// • Normaler Spielstand: jede Etage hat ihre eigenen Magic-Sets, wie bisher.
// • Deckbau-Spielstand: alle Sets lassen sich schon ab dem Erdgeschoss auf jeder Etage öffnen, damit man schnell
//   Karten fürs Commander-Deck sammeln kann. Damit sich das Spiel nicht verändert, zählen Album-Bonus und
//   Set-Bonus eines Sets erst, wenn man dessen Etage erreicht hat.
// Zurücksetzen betrifft nur den Spielstand, in dem man gerade ist; der neue bleibt im selben Modus.
import { SLOT } from './floors.js';

const deck = SLOT === 'deck';
/** Läuft gerade der Deckbau-Spielstand? */
export const isDeckMode = () => deck;
/** Zählt der Album-Bonus eines Sets (Etage setFloor) schon? Im normalen Spielstand immer. */
export const bonusCounts = (st, setFloor) => !deck || setFloor <= ((st && st.reached) || 0);
