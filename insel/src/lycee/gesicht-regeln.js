// „Mienenspiel“: Regeln und Gesichter ohne Grafik. Sechs Stellen im Gesicht, je von −1 bis 1 oder 0 bis 1.
// bi Brauen innen, ba Brauen außen, li Lid, wa Wange, mw Mundwinkel, mo Mund offen
export const STELLEN = { bi: [-1, 1], ba: [-1, 1], li: [0, 1], wa: [0, 1], mw: [-1, 1], mo: [0, 1] }, TEILNAME = { bi: 'Brauen innen', ba: 'Brauen außen', li: 'Lider', wa: 'Wangen', mw: 'Mundwinkel', mo: 'Kiefer' };
export const RUHE = { bi: 0, ba: 0, li: 0.67, wa: 0, mw: 0, mo: 0 };
export const RUNDEN = { formen: { sy: '🤲', titel: 'Nachformen', text: 'Kurz ansehen, dann selbst kneten.' }, stufen: { sy: '📶', titel: 'Stufen', text: 'Ordne von schwach bis stark.' }, zeichen: { sy: '👀', titel: 'Kleine Zeichen', text: 'Wo hat sich kurz etwas bewegt?' } };
export const GESICHTER = {
  froh: { p: { bi: 0.2, ba: 0.25, li: 0.55, wa: 1, mw: 1, mo: 0.35 }, name: 'Froh', satz: 'Die Wangen schieben sich hoch. Darum werden die Augen schmal.' },
  hoeflich: { p: { bi: 0, ba: 0, li: 0.62, wa: 0.05, mw: 0.75, mo: 0 }, name: 'Höflich gelächelt', satz: 'Nur der Mund macht mit. Wangen und Augen bleiben ruhig.' },
  traurig: { p: { bi: 0.9, ba: -0.6, li: 0.34, wa: 0, mw: -0.8, mo: 0 }, name: 'Traurig', satz: 'Innen gehen die Brauen hoch, außen hängen sie.' },
  wuetend: { p: { bi: -1, ba: 0.5, li: 0.78, wa: 0, mw: -0.55, mo: 0 }, name: 'Wütend', satz: 'Die Brauen drücken innen nach unten, der Mund ist fest zu.' },
  erschrocken: { p: { bi: 0.95, ba: 0.15, li: 1, wa: 0, mw: -0.5, mo: 0.45 }, name: 'Erschrocken', satz: 'Augen weit auf, Brauen innen hoch, Mund leicht offen.' },
  ueberrascht: { p: { bi: 0.9, ba: 0.95, li: 1, wa: 0, mw: 0.05, mo: 0.85 }, name: 'Überrascht', satz: 'Alles geht auf: Brauen, Augen und Kiefer.' },
  angeekelt: { p: { bi: -0.6, ba: -0.25, li: 0.25, wa: 0.75, mw: -0.7, mo: 0.12 }, name: 'Angeekelt', satz: 'Wangen hoch, Augen klein, Mundwinkel unten.' },
  besorgt: { p: { bi: 0.85, ba: -0.1, li: 0.66, wa: 0, mw: -0.25, mo: 0 }, name: 'Besorgt', satz: 'Fast nur die Brauen verraten es.' },
};
export const MATERIAL = { leicht: ['froh', 'ueberrascht', 'wuetend', 'traurig'], schwer: ['hoeflich', 'besorgt', 'angeekelt', 'erschrocken'] };
// Nähe 0…1 je Stelle, dann Mittel. Was im Ziel kaum bewegt ist, zählt halb.
export const naehe = (a, b, s) => { const [u, o] = STELLEN[s]; return Math.max(0, 1 - Math.abs(a[s] - b[s]) / (o - u) * (u < 0 ? 2.1 : 1.35)); };
export const trefferWert = (a, b) => { let s = 0, g = 0; for (const k in STELLEN) { const w = Math.abs(b[k] - RUHE[k]) > 0.2 ? 1 : 0.5; s += naehe(a, b, k) * w; g += w; } return s / g; };
export const sterneFormen = (m) => m >= 0.85 ? 3 : m >= 0.7 ? 2 : 1;
// Vier Stufen je Gefühl, Worte von schwach bis stark
export const REIHEN = {
  aerger: { name: 'Wut', worte: ['Genervt', 'Sauer', 'Sehr wütend', 'Rasend'], p: [{ bi: -0.35, ba: 0, li: 0.5, wa: 0, mw: -0.15, mo: 0 }, { bi: -0.65, ba: 0.15, li: 0.6, wa: 0, mw: -0.5, mo: 0 }, { bi: -1, ba: 0.4, li: 0.78, wa: 0.1, mw: -0.8, mo: 0.08 }, { bi: -1, ba: 0.7, li: 1, wa: 0.5, mw: -0.85, mo: 0.7 }] },
  freude: { name: 'Freude', worte: ['Zufrieden', 'Froh', 'Begeistert', 'Überglücklich'], p: [{ bi: 0, ba: 0, li: 0.56, wa: 0.2, mw: 0.35, mo: 0 }, { bi: 0.1, ba: 0.1, li: 0.52, wa: 0.55, mw: 0.75, mo: 0 }, { bi: 0.3, ba: 0.4, li: 0.62, wa: 0.85, mw: 1, mo: 0.35 }, { bi: 0.6, ba: 0.8, li: 0.6, wa: 1, mw: 1, mo: 0.85 }] },
  angst: { name: 'Angst', worte: ['Unsicher', 'Besorgt', 'Ängstlich', 'Panisch'], p: [{ bi: 0.3, ba: 0, li: 0.62, wa: 0, mw: -0.05, mo: 0 }, { bi: 0.65, ba: -0.05, li: 0.72, wa: 0, mw: -0.3, mo: 0 }, { bi: 0.9, ba: 0.1, li: 0.9, wa: 0, mw: -0.5, mo: 0.22 }, { bi: 1, ba: 0.35, li: 1, wa: 0, mw: -0.6, mo: 0.75 }] },
  trauer: { name: 'Trauer', worte: ['Bedrückt', 'Traurig', 'Unglücklich', 'Verzweifelt'], p: [{ bi: 0.25, ba: -0.1, li: 0.48, wa: 0, mw: -0.15, mo: 0 }, { bi: 0.55, ba: -0.35, li: 0.4, wa: 0, mw: -0.45, mo: 0 }, { bi: 0.85, ba: -0.6, li: 0.3, wa: 0.1, mw: -0.85, mo: 0 }, { bi: 1, ba: -0.8, li: 0.12, wa: 0.5, mw: -1, mo: 0.5 }] },
};
// wie viele Paare falsch herum stehen (0…6)
export const verdreht = (l) => { let n = 0; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (l[i] > l[j]) n++; return n; };
export const sterneStufen = (v) => v === 0 ? 3 : v <= 3 ? 2 : 1;
// Kleine Zeichen: [Stelle, Änderung, was es oft heißt]
export const ZEICHEN = [
  ['bi', 0.7, 'Brauen innen hoch: Oft macht sich jemand Sorgen.'], ['bi', -0.75, 'Brauen innen runter: Ärger, oder jemand denkt scharf nach.'], ['ba', 0.9, 'Brauen außen hoch: oft Zweifel oder Staunen.'], ['li', 0.33, 'Augen weiter auf: Etwas hat überrascht.'],
  ['li', -0.35, 'Lider tiefer: müde, gelangweilt oder misstrauisch.'], ['wa', 1, 'Wangen hoch: Jemand freut sich wirklich, oder es blendet.'], ['mw', 0.6, 'Mundwinkel hoch: ein Lächeln, das gleich wieder weg ist.'], ['mw', -0.65, 'Mundwinkel runter: enttäuscht oder verletzt.'], ['mo', 0.3, 'Kiefer locker: erstaunt, oder jemand will etwas sagen.'],
];
export const ANZAHL = 8, dauerVon = (i) => 1.25 - i * 0.115;
export const gleicheGegend = (a, b) => a === b || (a[0] === 'b' && b[0] === 'b');
export const sterneZeichen = (n) => n >= ANZAHL - 1 ? 3 : n >= 5 ? 2 : 1;
