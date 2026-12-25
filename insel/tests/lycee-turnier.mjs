// Klassen-Turnier: Spielplan (jede Person genau zwei Spiele, nie gegen sich selbst) und Rangliste
import { plan, rangliste } from '../src/lycee/turnier.js';
let fehler = 0; const pruef = (t, ok) => { if (!ok) fehler++; console.log((ok ? 'ok   ' : 'FEHL ') + t); };
for (let n = 2; n <= 8; n++) { const p = plan(n), z = Array(n).fill(0); p.forEach(([a, b]) => { z[a]++; z[b]++; }); pruef(n + ' Personen: ' + p.length + ' Spiele', z.every((x) => x === 2) && p.every(([a, b]) => a !== b)); }
pruef('Rangliste: Punkte, dann Siege', rangliste([{ p: 4, siege: 1, tipps: 1, los: 0 }, { p: 6, siege: 1, tipps: 3, los: 0 }, { p: 6, siege: 2, tipps: 0, los: 1 }]).map((x) => x.siege + '' + x.tipps).join() === '20,13,11');
process.exit(fehler ? 1 : 0);
