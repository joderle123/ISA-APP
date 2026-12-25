// Globus-Daten: jeder Ort ist mit seinem eigenen Punkt ein Treffer, Länder richtig erkannt, Abstände stimmen
import { THEMEN } from '../src/lycee/erde-orte.js'; import { messen, imLand, km, sterne, auswahl, karte } from '../src/lycee/globus.js';
let ok = 0, rot = 0; const p = (n, x, z) => { if (x) { ok++; } else { rot++; console.log('✗ ' + n, z); } };
const ids = new Set();
for (const t of THEMEN) {
  p(t.id + ' mindestens 8 Orte', t.orte.length >= 8);
  for (const o of t.orte) {
    p('id doppelt ' + o.id, !ids.has(o.id)); ids.add(o.id); const e = messen(o, o.p); p(o.name + ' trifft sich selbst', sterne(t, o, e.d) === 3 && (e.d < 0.01 || o.id === 'cv'), e);
    if (o.iso) p(o.name + ' auf der Karte', karte().some((l) => l.iso === o.iso)); p(o.name + ' Texte', o.tipp && o.info && !o.tipp.includes(o.name));
    p(o.name + ' Gegenseite 0 Sterne', sterne(t, o, messen(o, [-o.p[0], o.p[1] > 0 ? o.p[1] - 180 : o.p[1] + 180]).d) === 0);
  }
}
p('Paris–Berlin ~878 km', Math.abs(km([48.86, 2.35], [52.52, 13.4]) - 878) < 12, km([48.86, 2.35], [52.52, 13.4]));
for (const [n, iso, q, drin] of [['Trier', 442, [49.76, 6.64], false], ['Stadt Luxemburg', 442, [49.61, 6.13], true], ['Junglinster', 442, [49.71, 6.25], true], ['Metz', 442, [49.12, 6.18], false], ['Coimbra', 620, [40.2, -8.4], true], ['Moskau', 643, [55.75, 37.6], true], ['Simferopol', 804, [44.95, 34.1], true], ['Simferopol', 643, [44.95, 34.1], false], ['Kyjiw', 804, [50.45, 30.5], true], ['Prag', 276, [50.08, 14.43], false]]) p(n + ' in ' + iso + ': ' + drin, imLand(iso, q) === drin);
{ const e = messen(THEMEN[1].orte.find((o) => o.id === 'lux'), [49.76, 6.64]); p('Trier: etwa 10 km bis Luxemburg', e.d > 3 && e.d < 25, e); }
{ const l = auswahl(THEMEN[0], { afrika: 0, asien: 1, pazifik: 1, indik: 1 }); p('Verfehltes kommt wieder', l.length === 5 && l.some((o) => o.id === 'afrika')); }
console.log(ok + ' grün, ' + rot + ' rot'); process.exit(rot ? 1 : 0);
