// Prüft die Modul-Daten der Prüfungs-Trainings (kurs/pt-*.js) ohne Browser: jede Karte auf jeder Stufe oft erzeugen
// Aufruf: node tests/pt-daten-check.mjs [pt-ma1 pt-de1 …]   (ohne Argument: alle pt-*.js)
import { readdirSync } from 'node:fs';
import { pruefe } from '../src/lycee/kurs/pruefung-hilfe.js';
const dir = new URL('../src/lycee/kurs/', import.meta.url);
const namen = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).filter((f) => /^pt-(?!t-kern)[a-z]+(-[a-z]+)?\d?e?\.js$/.test(f)).map((f) => f.replace('.js', ''));
let fehler = 0; const F = (m) => { fehler++; if (fehler < 60) console.log('  ✗ ' + m); };
const text = (x) => String(x == null ? '' : x).replace(/<[^>]+>/g, '');
const alle = []; for (const n of namen) { const m = await import(new URL(n + '.js', dir)); alle.push(...(n === 'pt-t-fr' ? [m.FR7E, m.FR6E, m.FR5E] : [m.default]).map((d) => [n, d])); }
for (const [n, def] of alle) {
  console.log('■ ' + n + ' (' + def.code + ')');
  const summe = def.etappen.reduce((a, e) => a + e.punkte, 0); if (summe !== 60) F(n + ': Punkte zusammen ' + summe + ' statt 60');
  for (const E of def.etappen) {
    if (E.schreiben) { if (!E.schreiben.felder.length) F(E.id + ': keine Felder'); continue; }
    for (const r of E.regeln) {
      try { const h = r.html(); if (/undefined|NaN/.test(text(h))) F(E.id + ' Regel „' + text(r.t) + '“: undefined/NaN'); } catch (e) { F(E.id + ' Regel html: ' + e.message); }
      for (const k of [].concat(typeof r.aufgaben === 'function' ? r.aufgaben() : r.aufgaben)) {
        const [kid, thema] = k.split('@');
        if (!E.karten[kid]) { F(E.id + ': Regel verweist auf fehlende Karte ' + k); continue; }
        // Themen-Filter (karte@thema): auf jeder Stufe erzeugen, nichts Leeres oder Kaputtes
        if (thema) for (let b = 0; b <= 3; b++) for (let i = 0; i < 40; i++) {
          let A; try { A = E.karten[kid].gen(b, thema); } catch (e) { F(E.id + ': ' + k + ' b' + b + ' Fehler ' + e.message); break; }
          if (!A || /undefined|NaN/.test(text(A.frage) + text(A.warum))) { F(E.id + ': ' + k + ' b' + b + ' erzeugt nichts Gültiges'); break; }
        }
      }
    }
    const tp = E.test().reduce((a, [k, p]) => { if (!E.karten[k]) F(E.id + ': Test-Karte fehlt ' + k); return a + p; }, 0);
    if (tp !== E.punkte) F(E.id + ': Test ' + tp + ' Punkte statt ' + E.punkte);
    if (E.spiel) for (const k of E.spiel.karten) for (let i = 0; i < 30; i++) { const A = E.karten[k].gen(0); if (A.typ !== 'wahl' || A.mehrfach) { F(E.id + ': Spiel-Karte ' + k + ' ist auf Stufe 0 keine Einzel-Wahl'); break; } }
    for (const [kid, K] of Object.entries(E.karten)) for (let b = 0; b <= 3; b++) for (let i = 0; i < 150; i++) {
      let A; try { A = K.gen(b); } catch (e) { F(E.id + ':' + kid + ' b' + b + ' Fehler ' + e.message); break; }
      const wo = E.id + ':' + kid + ' b' + b + ' „' + text(A.frage).slice(0, 70) + '“';
      const alles = [A.frage, A.warum, ...(A.optionen || []), ...(A.loesungen || []), ...(A.kacheln || [])].map(text).join(' ');
      if (/undefined|NaN|Infinity|\[object/.test(alles)) { F(wo + ': undefined/NaN im Text: ' + alles.slice(0, 160)); break; }
      if (!A.warum) F(wo + ': ohne Erklärung');
      if (A.typ === 'wahl') {
        const o = A.optionen.map(String), r = [].concat(A.richtig).map(String);
        if (new Set(o).size !== o.length) { F(wo + ': doppelte Optionen ' + o.join(' | ')); break; }
        if (o.length < 2) { F(wo + ': weniger als 2 Optionen'); break; }
        if (!r.every((x) => o.includes(x))) { F(wo + ': richtige Antwort fehlt in den Optionen: ' + r + ' / ' + o.join(' | ')); break; }
      } else if (A.typ === 'tippen') {
        if (!A.loesungen || !A.loesungen.length) { F(wo + ': keine Lösung'); break; }
        if (pruefe(A.loesungen[0], A.loesungen, { zahl: A.zahl, gross: A.gross, sprache: def.sprache }).erg !== 'ok') { F(wo + ': eigene Lösung wird nicht erkannt: ' + A.loesungen[0]); break; }
        if (A.zahl && A.loesungen.some((l) => Number.isNaN(Number(String(l).replace(/\./g, '').replace(',', '.'))))) { F(wo + ': Zahl-Lösung ist keine Zahl: ' + A.loesungen); break; }
      } else if (A.typ === 'kacheln') {
        if ([...A.folge].sort().join('|') !== [...A.kacheln].sort().join('|') && !A.loesungen) { F(wo + ': Kacheln passen nicht zur Folge'); break; }
      } else { F(wo + ': unbekannter Typ ' + A.typ); break; }
    }
  }
}
console.log(fehler ? '✗ ' + fehler + ' Fehler' : '✓ alles in Ordnung');
process.exit(fehler ? 1 : 0);
