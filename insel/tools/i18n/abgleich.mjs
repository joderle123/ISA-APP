// Findet verrutschte Übersetzungen (Text zur falschen Nummer): vergleicht Zahlen und Emojis in Quelle und Übersetzung.
//   node tools/i18n/abgleich.mjs fr [NN …]
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HIER = dirname(fileURLToPath(import.meta.url)), ARBEIT = join(HIER, '..', '..', '..', 'tmp', 'i18n');
const [sprache = 'fr', ...nur] = process.argv.slice(2);
const alle = JSON.parse(readFileSync(join(ARBEIT, 'quelle-alle.json'), 'utf8'));
const zahlen = (s) => (s.replace(/<[^>]*>/g, ' ').match(/\d+/g) || []).sort().join(',');
const NAMEN = /\b(Noah|Lina|Chiara|Jo|Ben|Mia|Lea|Malik|Tom|Yusuf|Chloé|Amira|Ines|Kim|Lou|Elio|Manon|Sam|Finn|Mila|Kuedes|Tidderich|Laurent|Becker|Sabli|Lenning|Rosa|Jeff|Kiesser)s?\b/g;
const namen = (s) => [...new Set([...s.matchAll(NAMEN)].map((m) => m[1]))].sort().join(',');
const emojis = (s) => [...s.matchAll(/\p{Extended_Pictographic}/gu)].map((m) => m[0]).sort().join('');
let n = 0;
for (const f of readdirSync(ARBEIT).filter((f) => new RegExp('^' + sprache + '-(\\d+)\\.json$').test(f)).sort()) {
  const nr = f.match(/(\d+)/)[1]; if (nur.length && !nur.includes(nr)) continue;
  const u = JSON.parse(readFileSync(join(ARBEIT, f), 'utf8')); let k = 0;
  for (const [i, x] of Object.entries(u)) {
    const de = alle[+i] && alle[+i].text; if (!de) continue;
    const z = zahlen(de) !== zahlen(x), e = emojis(de) !== emojis(x);
    const nm = namen(de) !== namen(x);
    const laenge = de.length > 30 && (x.length > de.length * 2.6 || x.length < de.length * 0.35);
    if (z || e || nm || laenge) { k++; n++; if (k <= 12) console.log(nr + ' #' + i + (z ? ' Zahl' : '') + (e ? ' Emoji' : '') + (nm ? ' Name' : '') + (laenge ? ' Länge' : '') + '\n  DE ' + de.slice(0, 110) + '\n  ' + sprache.toUpperCase() + ' ' + x.slice(0, 110)); }
  }
  if (k) console.log('— ' + f + ': ' + k + ' auffällig');
}
console.log(n + ' auffällige Paare');
