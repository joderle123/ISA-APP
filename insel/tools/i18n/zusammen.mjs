// Fügt die übersetzten Teile (tmp/i18n/<sprache>-NN.json, Schlüssel = Nummer in quelle-alle.json) zu tools/i18n/<sprache>.json
// zusammen ({ deutscher Text: Übersetzung }) und prüft jedes Paar (pruefe.mjs). Fehlerhafte Paare bleiben deutsch.
//   node tools/i18n/zusammen.mjs fr
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pruefePaar } from './pruefe.mjs';
const HIER = dirname(fileURLToPath(import.meta.url)), ARBEIT = join(HIER, '..', '..', '..', 'tmp', 'i18n');
const sprache = process.argv[2] || 'fr';
const alle = JSON.parse(readFileSync(join(ARBEIT, 'quelle-alle.json'), 'utf8'));
const ziel = join(HIER, sprache + '.json');
const w = existsSync(ziel) ? JSON.parse(readFileSync(ziel, 'utf8')) : {};
let neu = 0, schlecht = 0; const teile = [];
for (const n of readdirSync(ARBEIT).filter((f) => new RegExp('^' + sprache + '-\\d+\\.json$').test(f)).sort()) {
  const u = JSON.parse(readFileSync(join(ARBEIT, n), 'utf8')); let k = 0;
  for (const [i, x] of Object.entries(u)) {
    const e = alle[+i]; if (!e) continue;
    if (pruefePaar(e.text, x).length) { schlecht++; continue; }
    if (w[e.text] !== x) { w[e.text] = x; neu++; } k++;
  }
  teile.push(n + ' ' + k);
}
writeFileSync(ziel, JSON.stringify(w, null, 0).replace(/","/g, '",\n"'));
const fertig = alle.filter((e) => Object.prototype.hasOwnProperty.call(w, e.text)).length;
console.log(teile.join(' · '));
console.log(sprache + '.json: ' + Object.keys(w).length + ' Einträge (' + neu + ' neu, ' + schlecht + ' verworfen) · ' + fertig + ' / ' + alle.length + ' Texte übersetzt (' + Math.round(fertig / alle.length * 100) + ' %)');
