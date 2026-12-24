// Zweite, unabhängige Prüfung der Prüfungs-Trainings: Rechnungen in Frage und Erklärung nachrechnen, gleichwertige Antworten,
// verratene Lösungen (richtige Antwort auffällig lang). Aufruf: node tests/pt-inhalt-check.mjs [pt-ma1 …]
import { readdirSync } from 'node:fs';
const dir = new URL('../src/lycee/kurs/', import.meta.url);
const namen = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).filter((f) => /^pt-[a-z]+\d\.js$/.test(f)).map((f) => f.replace('.js', ''));
const text = (x) => String(x == null ? '' : x).replace(/<span class="[^"]*(?:bruch|br)[^"]*"[^>]*>.*?<\/span>(?:<\/span>)*/g, ' BRUCH ').replace(/<(br|\/p|\/li|\/td|\/th|\/div)[^>]*>/g, ' ; ').replace(/<sup>2<\/sup>/g, '²').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const num = (s) => Number(s.replace(/\.(?=\d{3})/g, '').replace(',', '.'));
const Z = '\\(?[-−]?\\d+(?:\\.\\d{3})*(?:,\\d+)?\\)?';
const EINH = '(?: ?(?:€|%|°C|°|mm|cm|dm|km|m|kg|g|t|ml|cl|l|h|min|s)[²³]?(?![a-zäöü]))?';
const RE = new RegExp('((?:' + Z + EINH + '\\s*[·+−\\-–:×]\\s*)+' + Z + EINH + ')\\s*=\\s*((?:' + Z + EINH + '\\s*[·+−\\-–×]\\s*|' + Z + EINH + ' : )*' + Z + ')(?!\\d)', 'g');
const wert = (a) => { const t = a.replace(new RegExp('(?<=\\d\\)?)' + EINH.replace(/\?$/, ''), 'g'), ''); const js = t.replace(/\d+(?:\.\d{3})*(?:,\d+)?/g, (x) => String(num(x))).replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/:/g, '/'); if (!/^[-\d.+*/() ]+$/.test(js)) return NaN; try { return Function('return ' + js.replace(/--/g, '- -'))(); } catch (e) { return NaN; } };
let n = 0, gerechnet = 0; const gesehen = new Set(); const F = (k, m) => { if (gesehen.has(k)) return; gesehen.add(k); n++; console.log('  ✗ ' + m); };
for (const nn of namen) {
  const def = (await import(new URL(nn + '.js', dir))).default; console.log('■ ' + nn);
  const rechne = (wo, t0) => { const t = t0.replace(/(\S): (?=\S)/g, '$1 ; ').replace(/ · (?=[^=;·]*(?:mm|cm|dm|km|m|ml|l|kg|g|t|min|h) = )/g, ' ; '); if (/BRUCH/.test(t)) return; for (const m of t.matchAll(RE)) { const vor = t.slice(Math.max(0, m.index - 3), m.index); if (/[\d·+−:×\/(,]\s*$/.test(vor) || /^\s*Rest/.test(t.slice(m.index + m[0].length))) continue; const a = wert(m[1]), b = wert(m[2]); if (Number.isNaN(a) || Number.isNaN(b)) continue; gerechnet++; const nk = (/^\(?[-−]?[\d.,]+\)?$/.test(m[2]) ? m[2].split(',')[1] || '' : '0000').length; if (Math.abs(a - b) > 0.5 * 10 ** -nk + 1e-9) F(wo + 'r', wo + ' Rechnung: „' + m[0] + '“ (wäre ' + Math.round(a * 1e4) / 1e4 + ')'); } };
  for (const E of def.etappen) {
    if (E.schreiben) continue;
    for (const r of E.regeln) { const w = nn + ' ' + E.id + ' Regel „' + text(r.t) + '“'; for (let i = 0; i < 6; i++) rechne(w, text(r.html())); rechne(w, text(r.kurz)); }
    for (const [kid, K] of Object.entries(E.karten)) { let lang = 0, wahl = 0;
      for (let b = 0; b <= 3; b++) for (let i = 0; i < 120; i++) { const A = K.gen(b), wo = nn + ' ' + E.id + ':' + kid; rechne(wo, text(A.warum));
        if (A.typ === 'wahl') { const o = A.optionen.map((x) => text(x).trim()), r = text([].concat(A.richtig)[0]).trim();
          const z = o.map((x) => (/^[-−]?[\d.]+(,\d+)?$/.test(x) ? num(x.replace('−', '-')) : NaN)); for (let p = 0; p < z.length; p++) for (let q = 0; q < p; q++) if (z[p] === z[q]) F(wo + 'g', wo + ' gleichwertig: ' + o.join(' | '));
          if (!A.mehrfach && !Array.isArray(A.richtig)) { wahl++; const rest = Math.max(...o.filter((x) => x !== r).map((x) => x.length)); if (r.length > 14 && r.length > rest * 1.35) lang++; } }
        if (A.typ === 'tippen' && !A.zahl) { const q = ' ' + text(A.frage).toLowerCase() + ' '; const l = String(A.loesungen[0]).toLowerCase(); if (l.length > 4 && q.includes(l) && !/(schreib|ordne|diktat|recopie|ab\b|ähnlich|bild|verb|wort|satz|:)/.test(q)) F(wo + 'v', wo + ' Lösung steht in der Frage: ' + text(A.frage).slice(0, 110) + ' → ' + A.loesungen[0]); } }
      if (wahl > 30 && lang / wahl > 0.6) F(nn + E.id + kid + 'l', nn + ' ' + E.id + ':' + kid + ' richtige Antwort meist auffällig lang (' + Math.round(lang / wahl * 100) + ' %)'); }
  }
}
console.log(n + ' Hinweise, ' + gerechnet + ' Rechnungen geprüft');
