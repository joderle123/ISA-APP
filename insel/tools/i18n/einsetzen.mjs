// Setzt beim Bauen die Übersetzung ein (build-lycee.mjs, LYCEE_SPRACHE=fr|en): jedes deutsche String-Literal bzw.
// jeder Template-Teil in src/lycee, der in tools/i18n/<sprache>.json steht, wird durch die Übersetzung ersetzt.
// Der Quelltext bleibt deutsch; Schlüssel, Klassen und Speicher-Schlüssel bleiben unberührt (nur Texte stehen im Wörterbuch).
// Ein Literal direkt hinter /*!*/ bleibt immer, wie es ist (z. B. die Namen der Sprachen in der Sprachwahl).
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { literale, AUSLASSEN, NUR_DEUTSCH } from './texte.mjs';

const HIER = dirname(fileURLToPath(import.meta.url));
// feste Ersetzungen je Sprache (Sprach-Codes für Datum, Zahlen und Stimme)
const CODES = { fr: { 'de-DE': 'fr-FR', 'de-LU': 'fr-LU', 'de-CH': 'fr-CH', 'de-AT': 'fr-FR' }, en: { 'de-DE': 'en-GB', 'de-LU': 'en-GB', 'de-CH': 'en-GB', 'de-AT': 'en-GB' } };

export function woerterbuch(sprache) {
  const w = {};
  for (const n of [sprache + '.json', sprache + '-extra.json']) { const p = join(HIER, n); if (existsSync(p)) Object.assign(w, JSON.parse(readFileSync(p, 'utf8'))); }
  Object.assign(w, CODES[sprache] || {});
  return w;
}
const escFuer = (q, s) => {
  let x = s.replace(/\\/g, '\\\\').replace(/\r/g, '\\r').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  if (q === '`') return x.replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
  return x.replace(/\n/g, '\\n').split(q).join('\\' + q);
};
export function uebersetzeJs(code, w, datei = 'x.js') {
  const ls = literale(code, datei).filter((l) => Object.prototype.hasOwnProperty.call(w, l.text) && w[l.text] !== l.text && code.slice(Math.max(0, l.start - 6), l.start - 1) !== '/*!*/');
  if (!ls.length) return { code, n: 0 };
  ls.sort((a, b) => b.start - a.start);
  let out = code;
  for (const l of ls) out = out.slice(0, l.start) + escFuer(l.q, w[l.text]) + out.slice(l.ende);
  return { code: out, n: ls.length };
}
export function uebersetzeJson(obj, w) {
  if (typeof obj === 'string') return Object.prototype.hasOwnProperty.call(w, obj) ? w[obj] : obj;
  if (Array.isArray(obj)) return obj.map((x) => uebersetzeJson(x, w));
  if (obj && typeof obj === 'object') return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, uebersetzeJson(v, w)]));
  return obj;
}
// CSS: Texte in content: '…'
export const uebersetzeCss = (css, w) => css.replace(/content:\s*(['"])((?:(?!\1).)*)\1/g, (m, q, t) => (w[t] && w[t] !== t ? 'content: ' + q + w[t].split(q).join('\\' + q) + q : m));

export function i18nPlugin(sprache, statistik = { dateien: 0, texte: 0 }) {
  const w = woerterbuch(sprache);
  return {
    name: 'i18n-' + sprache,
    setup(build) {
      build.onLoad({ filter: /[\\/]src[\\/](lycee|engine)[\\/].*\.js$/ }, (args) => {
        const code = readFileSync(args.path, 'utf8');
        if (AUSLASSEN.some((r) => r.test(args.path)) || NUR_DEUTSCH.some((r) => r.test(args.path))) return { contents: code, loader: 'js' };
        const { code: neu, n } = uebersetzeJs(code, w, args.path);
        if (n) { statistik.dateien++; statistik.texte += n; }
        return { contents: neu, loader: 'js' };
      });
      build.onLoad({ filter: /[\\/]src[\\/]lycee[\\/].*\.json$/ }, (args) => {
        const roh = readFileSync(args.path, 'utf8');
        if (AUSLASSEN.some((r) => r.test(args.path))) return { contents: roh, loader: 'json' };
        return { contents: JSON.stringify(uebersetzeJson(JSON.parse(roh), w)), loader: 'json' };
      });
    },
  };
}
