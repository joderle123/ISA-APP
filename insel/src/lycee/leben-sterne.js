// Sterne aus den Spielen „Fürs echte Leben“: eine Zählung für Spielemenü, Garderobe und Fortschrittsanzeige.
// Jede Runde zählt höchstens 3 Sterne; gezählt wird immer die beste Runde. Jetons dazu: alltag.js.
export const LEBEN = { beruf: 3, besorg: 9, auftritt: 5, fuehrer: 12, wohnung: 3, gespraech: 3, feuer: 3, bancomat: 3, seitenlage: 3, flug: 3, umzug: 3, hemd: 3, service: 3, hundtreff: 3, regal: 3, vortrag: 3, knack: 3, brief: 3, tischrunde: 3, radweg: 3, knips: 3, markt: 3, koch: 3, rohr: 3, kanu: 3, feed: 3, maler: 3, palast: 3, ohr: 3, morgen: 3, gesicht: 3, sauber: 3, schlaf: 3, wunde: 3, fokus: 3, baby: 3, ruhe: 3, packen: 3, kuehl: 3, augen: 2, bau: 3, band: 3, notruf: 3, laden: 9, rad: 3, waesche: 2, brems: 3, strom: 12, posten: 4, zimmer: 4, monat: 5, kasse: 3, kueche: 3, falle: 2, fahrt: 5, herz: 3 };   // Spiel → Anzahl Runden
// Sterne einer Runde (Herzdruck speichert Prozent statt Sterne)
export const stufeVon = (id, x) => (typeof x !== 'number' ? 0 : id === 'herz' ? (x >= 75 ? 3 : x >= 50 ? 2 : x >= 25 ? 1 : 0) : x <= 3 ? x : 0);
export function sterneVon(merke, id) {
  const b = ((merke || {})[id] || {}).best; if (!b) return 0;
  return Math.min(LEBEN[id] * 3, Object.values(b).reduce((a, x) => a + stufeVon(id, x), 0));
}
export const lebenSterne = (merke) => Object.keys(LEBEN).reduce((a, id) => a + sterneVon(merke, id), 0);
export const LEBEN_MAX = Object.values(LEBEN).reduce((a, n) => a + n * 3, 0);
