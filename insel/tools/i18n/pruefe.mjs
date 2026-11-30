// Prüft Übersetzungen: Ist der „Code“ im Text gleich geblieben? (HTML-Tags und Attribute, ${…}, Lücken ___ und ◻,
// Leerzeichen am Anfang und Ende). Nur title/aria-label/placeholder/alt dürfen übersetzt sein.
//   node tools/i18n/pruefe.mjs <quelle.json> <übersetzung.json>     (Teil-Dateien: [{i, de}] und {i: text})
import { readFileSync } from 'node:fs';
const FREI = /^(title|aria-label|placeholder|alt)$/i;
export function skelett(s) {
  const tags = [...String(s).matchAll(/<\/?([a-zA-Z][\w-]*)([^>]*)>/g)].map((m) => {
    const attr = [...m[2].matchAll(/([\w:-]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g)].map((a) => (FREI.test(a[1]) ? a[1] + '=…' : a[0])).join(' ');
    return (m[0][1] === '/' ? '/' : '') + m[1].toLowerCase() + (attr ? ' ' + attr : '');
  });
  const platz = [...String(s).matchAll(/\$\{[^}]*\}/g)].map((m) => m[0]);
  return { tags, platz, luecken: (String(s).match(/_{3,}|◻/g) || []).length, vorn: /^\s*/.exec(s)[0], hinten: /\s*$/.exec(s)[0], offen: (s.match(/</g) || []).length, zu: (s.match(/>/g) || []).length };
}
export function pruefePaar(de, x) {
  const f = [];
  if (typeof x !== 'string') return ['fehlt'];
  if (de.trim() && !x.trim()) f.push('leer');
  const a = skelett(de), b = skelett(x);
  if (a.tags.join('|') !== b.tags.join('|')) f.push('HTML anders: ' + a.tags.join(' ') + ' ⇒ ' + b.tags.join(' '));
  if (a.platz.join('|') !== b.platz.join('|')) f.push('${…} anders');
  if (a.luecken !== b.luecken) f.push('Lücken ___/◻ anders (' + a.luecken + ' ⇒ ' + b.luecken + ')');
  if (a.vorn !== b.vorn) f.push('Leerzeichen vorn anders');
  if (a.hinten !== b.hinten) f.push('Leerzeichen hinten anders');
  if (a.offen !== b.offen || a.zu !== b.zu) f.push('< > anders');
  if (/\$\{/.test(x) && !/\$\{/.test(de)) f.push('neues ${');
  return f;
}
if (process.argv[1] && process.argv[1].endsWith('pruefe.mjs')) {
  const q = JSON.parse(readFileSync(process.argv[2], 'utf8')), u = JSON.parse(readFileSync(process.argv[3], 'utf8'));
  let n = 0, schlecht = 0;
  for (const e of q) { const f = pruefePaar(e.de, u[e.i]); n++; if (f.length) { schlecht++; if (schlecht <= 40) console.log('✗ ' + e.i + ': ' + f.join('; ') + '\n   DE: ' + JSON.stringify(e.de).slice(0, 200) + '\n   ÜB: ' + JSON.stringify(u[e.i]).slice(0, 200)); } }
  console.log((n - schlecht) + ' / ' + n + ' in Ordnung' + (schlecht ? ', ' + schlecht + ' mit Fehlern' : ''));
  process.exit(schlecht ? 1 : 0);
}
