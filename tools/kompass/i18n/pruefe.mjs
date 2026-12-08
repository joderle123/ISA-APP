// Prüft ein Kompass-Wörterbuch gegen die gesammelten deutschen Texte.
//   node tools/kompass/i18n/pruefe.mjs <heft> [<schluessel.json>]
//   <heft> z. B. 01-ich → prüft i18n/01-ich.fr.json und i18n/01-ich.en.json
//   Ohne <schluessel.json> wird nur die Form geprüft (Platzhalter). Mit: auch fehlende und überzählige Einträge.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
const [heft, schluesselDatei] = process.argv.slice(2);
if (!heft) { console.error('Aufruf: node pruefe.mjs <heft> [<schluessel.json>]'); process.exit(2); }
const schluessel = schluesselDatei ? Object.keys(JSON.parse(readFileSync(schluesselDatei, 'utf8'))) : null;
const marken = (s) => (s.match(/\{\d+\}|<\/?\d+>/g) || []).sort().join(' ');
let fehler = 0;
for (const sp of ['fr', 'en']) {
  const f = join(HIER, `${heft}.${sp}.json`);
  if (!existsSync(f)) { console.log(`${sp}: kein Wörterbuch`); continue; }
  let D;
  try { D = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { console.log(`${sp}: kein gültiges JSON: ${e.message}`); fehler++; continue; }
  const falsch = Object.entries(D).filter(([k, v]) => typeof v !== 'string' || marken(k) !== marken(v));
  const leer = Object.entries(D).filter(([, v]) => typeof v === 'string' && !v.trim());
  const deutsch = Object.entries(D).filter(([k, v]) => k.length > 25 && k === v);
  const fehlt = schluessel ? schluessel.filter((k) => !(k in D)) : [];
  const alt = schluessel ? Object.keys(D).filter((k) => !schluessel.includes(k)) : [];
  console.log(`${sp}: ${Object.keys(D).length} Einträge · Platzhalter falsch ${falsch.length} · leer ${leer.length} · unübersetzt ${deutsch.length}` + (schluessel ? ` · fehlt ${fehlt.length} · alt ${alt.length}` : ''));
  for (const [k, v] of falsch.slice(0, 10)) console.log('  Platzhalter:', JSON.stringify(k).slice(0, 90), '→', JSON.stringify(v).slice(0, 90));
  for (const k of fehlt.slice(0, 10)) console.log('  fehlt:', JSON.stringify(k).slice(0, 110));
  fehler += falsch.length + leer.length + fehlt.length;
}
process.exit(fehler ? 1 : 0);
