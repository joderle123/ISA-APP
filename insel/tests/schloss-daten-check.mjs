// Prüft alle 900 Codes von „Vier Schlösser“ ohne Browser: jedes Schloss lösbar, jeder Hinweis nötig, alle Teile verteilt.
import { schloesser, teileFuer } from '../src/lycee/training/schloss.js';
let n = 0, bad = 0; const F = (c, t) => { bad++; if (bad < 20) console.log('  ✗ ' + c + ' ' + t); };
for (let a = 2; a <= 4; a++) for (let s = 1; s <= 3; s++) for (let z = 0; z < 100; z++) {
  const c = '' + a + s + String(z).padStart(2, '0'), D = schloesser(c), E = schloesser(c); n++;
  if (JSON.stringify(D) !== JSON.stringify(E)) F(c, 'nicht wiederholbar');
  const [A, B, P, Z] = D.S;
  if (new Set(A.loesung).size !== 3 || A.loesung.some((i, k) => i < 0 || A.zeichen[i].join() !== A.stuecke[k].z.join())) F(c, 'Zeichen'); if (A.zeichen.length !== (s === 3 ? 12 : 9)) F(c, 'Zeichenzahl');
  if (B.loesung.every((v, i) => v === B.start[i])) F(c, 'Schalter schon richtig');
  if (P.geht.filter(Boolean).length !== 1 || !P.geht[P.loesung]) F(c, 'Plan nicht eindeutig');
  if (!/^\d{6}$/.test(Z.loesung) || Z.stuecke.some((q) => q.folge.filter((f) => f[1] === q.f).map((f) => f[0]).join('') !== q.zahl)) F(c, 'Ziffern');
  for (let k = 0; k < 4; k++) { const alle = [...Array(a).keys()].flatMap((p) => teileFuer(D, k, p)); if (alle.sort().join() !== (k === 2 ? '0,1,2,3' : '0,1,2')) F(c, 'Teile Schloss ' + k); for (let p = 0; p < a; p++) if (p !== D.S[k].wer && !teileFuer(D, k, p).length) F(c, 'Platz ' + p + ' ohne Hinweis bei ' + k); }
}
console.log('schloss-daten :: ' + n + ' Codes, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
