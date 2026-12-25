// Alle Mathe-Blätter ohne Browser: jedes Blatt oft erzeugen, Lücken und Lösungen müssen passen (node tests/mathe-blaetter.mjs)
import { MATHE, matheBlatt } from '../src/lycee/mathe.js';
let fehler = 0; const F = (m) => { if (fehler++ < 40) console.log('  ✗ ' + m); };
for (const m of MATHE) for (const b of m.blaetter) {
  if (!b) { F('Modul ' + m.nr + ': Blatt fehlt'); continue; }
  for (let s = 1; s < 300; s++) for (const a of matheBlatt(m.nr, b.id, s * 7919).aufgaben) {
    const wo = b.id + ' „' + a.t + '“ → ' + a.a;
    if (/undefined|NaN|Infinity/.test(JSON.stringify(a))) F(wo + ' kaputt');
    if (a.wahl) { if (!a.wahl.includes(a.a) || !a.t.includes('◻')) F(wo + ' Wahl'); } else if ((a.t.match(/___/g) || []).length !== a.a.length) F(wo + ' Lücken');
    else if (a.a.some((x) => !/^-?\d+(,\d{1,4})?$/.test(x))) F(wo + ' Zahl unschön');
  }
}
console.log(MATHE.length + ' Stufen, ' + new Set(MATHE.flatMap((m) => m.blaetter.map((b) => b.id))).size + ' Blätter');
console.log(fehler ? '✗ ' + fehler + ' Fehler' : '✓ alles in Ordnung'); process.exit(fehler ? 1 : 0);
