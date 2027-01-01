// Sterne aus den Spielen „Fürs echte Leben“: eine Zählung für Spielemenü, Garderobe und Fortschrittsanzeige.
// Jede Runde zählt höchstens 3 Sterne; gezählt wird immer die beste Runde. Jetons gibt es dafür keine.
export const LEBEN = { besorg: 9, packen: 3, kuehl: 3, augen: 2, bau: 3, band: 3, notruf: 3, laden: 9, rad: 3, waesche: 2, brems: 3, strom: 12, posten: 4, zimmer: 4, monat: 5, kasse: 3, kueche: 3, falle: 2, fahrt: 5, herz: 3 };   // Spiel → Anzahl Runden
export function sterneVon(merke, id) {
  const b = ((merke || {})[id] || {}).best; if (!b) return 0;
  if (id === 'herz') return Object.values(b).reduce((a, p) => a + (p >= 75 ? 3 : p >= 50 ? 2 : p >= 25 ? 1 : 0), 0);
  return Math.min(LEBEN[id] * 3, Object.values(b).reduce((a, x) => a + (typeof x === 'number' && x <= 3 ? x : 0), 0));
}
export const lebenSterne = (merke) => Object.keys(LEBEN).reduce((a, id) => a + sterneVon(merke, id), 0);
export const LEBEN_MAX = Object.values(LEBEN).reduce((a, n) => a + n * 3, 0);
