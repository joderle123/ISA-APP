// Roboter-Labor: Lager, Programme und Ablauf (ohne Bild). Befehle: v = vor, l = links, r = rechts, g = greifen/ablegen, { n, b: [...] } = Schleife.
// Karte: # Regal · . Boden · p Paket · z Ablage · Start [x, y, Richtung] (0 Ost, 1 Süd, 2 West, 3 Nord)
export const LAGER = [
  { id: 'erste', name: 'Erste Lieferung', karte: ['..p.z'], start: [0, 0, 0], ziel: 6, max: 10, tipp: 'Fahr zum Paket, greif es, fahr zur Ablage und leg es ab.' },
  { id: 'ecke', name: 'Um die Ecke', karte: ['..p#', '##.#', '##.z'], start: [0, 0, 0], ziel: 9, max: 13, tipp: 'Links und rechts sind aus der Sicht des Roboters gemeint.' },
  { id: 'gang', name: 'Der lange Gang', karte: ['.....p....z'], start: [0, 0, 0], ziel: 6, max: 9, tipp: 'Fünfmal vor ist auch: Wiederhole 5 mal „vor“.' },
  { id: 'treppe', name: 'Die Treppe', karte: ['p.###', '#..##', '##..#', '###..', '####z'], start: [0, 0, 0], ziel: 7, max: 10, tipp: 'Jede Stufe geht gleich. Was muss der Roboter für eine Stufe tun?' },
  { id: 'doppelt', name: 'Zwei Pakete', karte: ['.p.zp.z'], start: [0, 0, 0], ziel: 6, max: 9, tipp: 'Zwischen Start und erster Ablage passiert dasselbe wie danach.' },
  { id: 'rueck', name: 'Hin und zurück', karte: ['z..p'], start: [0, 0, 0], ziel: 7, max: 10, tipp: 'Umdrehen heißt zweimal in dieselbe Richtung drehen.' },
  { id: 'runde', name: 'Einmal rundherum', karte: ['z..p', '.##.', '.##.', 'p..z'], start: [0, 0, 0], ziel: 6, max: 9, tipp: 'Das Lager hat vier gleiche Seiten.' },
  { id: 'zickzack', name: 'Breite Stufen', karte: ['...######', '##p..####', '####z..##', '######p..', '########z'], start: [0, 0, 0], ziel: 7, max: 11, tipp: 'Greifen und Ablegen ist derselbe Befehl. Er passt darum in jede Runde.' },
  { id: 'gross', name: 'Die große Runde', karte: ['z.p.z', '.###.', 'p###p', '.###.', 'z.p.z'], start: [0, 0, 0], ziel: 8, max: 12, tipp: 'Schreib das Programm für eine Seite. Dann viermal.' },
  { id: 'nischen', name: 'Die Nischen', karte: ['.p.p.p.', '##z#z#z'], start: [0, 0, 0], ziel: 11, max: 14, tipp: 'Am Ende einer Runde muss der Roboter wieder in dieselbe Richtung schauen wie am Anfang.' },
];
export const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
export const groesse = (p) => p.reduce((s, b) => s + 1 + (b.b ? b.b.length : 0), 0);
export const sterne = (lg, n) => (n <= lg.ziel ? 3 : n <= lg.ziel + 2 ? 2 : 1);
// flache Folge: [Befehl, Pfad] – Pfad zeigt auf den Baustein im Programm
export function folge(p) { const o = []; p.forEach((b, i) => { if (b.b) for (let n = 0; n < b.n; n++) b.b.forEach((c, j) => o.push([c, [i, j], n])); else o.push([b, [i], 0]); }); return o; }
export function lauf(lg) {
  const R = { x: lg.start[0], y: lg.start[1], d: lg.start[2], traegt: false }, pakete = [], ziele = [];
  lg.karte.forEach((z, y) => [...z].forEach((c, x) => { if (c === 'p') pakete.push([x, y]); if (c === 'z') ziele.push([x, y, false]); }));
  const frei = (x, y) => y >= 0 && y < lg.karte.length && x >= 0 && x < lg.karte[y].length && lg.karte[y][x] !== '#';
  return { R, pakete, ziele, get fertig() { return ziele.every((z) => z[2]); },
    tu(c) { if (c === 'l') R.d = (R.d + 3) % 4; else if (c === 'r') R.d = (R.d + 1) % 4;
      else if (c === 'v') { const x = R.x + DX[R.d], y = R.y + DY[R.d]; if (!frei(x, y)) return 'regal'; R.x = x; R.y = y; }
      else if (R.traegt) { const z = ziele.find((q) => q[0] === R.x && q[1] === R.y && !q[2]); if (!z) return 'keineAblage'; z[2] = true; R.traegt = false; }
      else { const i = pakete.findIndex((q) => q[0] === R.x && q[1] === R.y); if (i < 0) return 'keinPaket'; pakete.splice(i, 1); R.traegt = true; } return ''; } };
}
export function probe(lg, p) { const l = lauf(lg); for (const [c] of folge(p)) { const f = l.tu(c); if (f) return f; if (l.fertig) return 'ja'; } return l.fertig ? 'ja' : 'offen'; }
// Eigenes Lager gültig: gleich viele Pakete wie Ablagen, mindestens eins, Start auf freiem Boden
export const gueltig = (lg) => { const t = lg.karte.join(''), p = (t.match(/p/g) || []).length, z = (t.match(/z/g) || []).length; return p > 0 && p === z && lg.karte[lg.start[1]][lg.start[0]] !== '#'; };
