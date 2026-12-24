// Setzt beim Bauen die Übersetzung ein (build-lycee.mjs, LYCEE_SPRACHE=fr|en): jedes deutsche String-Literal bzw.
// jeder Template-Teil in src/lycee, der in tools/i18n/<sprache>.json steht, wird durch die Übersetzung ersetzt.
// Der Quelltext bleibt deutsch; Schlüssel, Klassen und Speicher-Schlüssel bleiben unberührt (nur Texte stehen im Wörterbuch).
// Ein Literal direkt hinter /*!*/ bleibt immer, wie es ist (z. B. die Namen der Sprachen in der Sprachwahl).
// tools/i18n/<sprache>-orte.json: { "kurs/grenze.js": { "ja": "oui" } } – gilt nur in dieser Datei (vor dem Wörterbuch),
// für kurze Wörter, die überall sonst Schlüssel sein könnten, und für Stücke, die je Ort anders heißen müssen.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { literale, istText, istAnzeige, AUSLASSEN, NUR_DEUTSCH } from './texte.mjs';

const HIER = dirname(fileURLToPath(import.meta.url));
const SRC = join(HIER, '..', '..', 'src', 'lycee');
// feste Ersetzungen je Sprache (Sprach-Codes für Datum, Zahlen und Stimme)
const CODES = { fr: { 'de-DE': 'fr-FR', 'de-LU': 'fr-LU', 'de-CH': 'fr-CH', 'de-AT': 'fr-FR' }, en: { 'de-DE': 'en-GB', 'de-LU': 'en-GB', 'de-CH': 'en-GB', 'de-AT': 'en-GB' } };

// Französische Anführungszeichen: « Text » mit geschütztem Leerzeichen. Deutsche „ … “ (auch die vom Code angeklebten)
// werden zu « … »; ein “ am Anfang eines Wortes (vom Übersetzer als öffnendes Zeichen benutzt) wird «.
const NB = '\u00a0';
export function guillemets(s, nurZeichen = false) {
  let x = s.replace(/„/g, '«');
  if (nurZeichen) x = x.replace(/“/g, '»');
  else x = x.replace(/(^|[\s(>\[\/–—-])“(?=[\wÀ-ÿ<¿¡$…]|$)/g, '$1«').replace(/[“”]/g, '»');
  return x.replace(/«[ \u00a0\u202f]*/g, '«' + NB).replace(/[ \u00a0\u202f]*»/g, NB + '»').replace(/ ([?!])(?=[\s<»)]|$)/g, NB + '$1');   // ? und ! nie allein am Zeilenanfang
}
// Englische Anführungszeichen: deutsches „ → “; ein “ direkt hinter einem Wort (schließend) → ”.
export const englisch = (s) => s.replace(/„/g, '“').replace(/^“(?=[\s.,!?;:)<…–-])/, '”').replace(/([^\s(\[>„“])“(?=[\s.,!?;:)<…–-]|$)/g, '$1”');
const nurZeichen = (s) => /[„“]/.test(s) && !/[A-Za-zÄÖÜäöüßÀ-ÿ]{2}/.test(s);

export function woerterbuch(sprache) {
  const w = {};
  for (const n of [sprache + '.json', sprache + '-extra.json']) { const p = join(HIER, n); if (existsSync(p)) Object.assign(w, JSON.parse(readFileSync(p, 'utf8'))); }
  if (sprache === 'fr') for (const k of Object.keys(w)) w[k] = guillemets(w[k]);
  if (sprache === 'en') for (const k of Object.keys(w)) w[k] = englisch(w[k]);
  Object.assign(w, CODES[sprache] || {});
  return w;
}
export function orte(sprache) {
  const p = join(HIER, sprache + '-orte.json');
  const o = existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {};
  if (sprache === 'fr') for (const d of Object.values(o)) for (const k of Object.keys(d)) d[k] = guillemets(d[k]);
  return o;
}
export const escFuer = (q, s) => {
  let x = s.replace(/\\/g, '\\\\').replace(/\r/g, '\\r').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  if (q === '`') return x.replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
  return x.replace(/\n/g, '\\n').split(q).join('\\' + q);
};
// fuer(text) → Übersetzung oder undefined
export function uebersetzeJs(code, w, datei = 'x.js', sprache = '', ort = null) {
  const fuer = (t) => {
    if (ort && Object.prototype.hasOwnProperty.call(ort, t)) return ort[t];
    if (Object.prototype.hasOwnProperty.call(w, t)) return w[t];
    if (sprache === 'fr' && nurZeichen(t)) return guillemets(t, true);
    if (sprache === 'en' && nurZeichen(t)) return t.replace(/“/g, '”').replace(/„/g, '“');   // deutsche „…“ → englische “…”
    return undefined;
  };
  // Einzelne Wörter, die kein Text sind (Schlüssel wie 'ja', 'gut'), nur an Anzeige-Stellen ersetzen (t: …) – oder per <sprache>-orte.json.
  const darf = (l) => (ort && Object.prototype.hasOwnProperty.call(ort, l.text)) || istText(l.text) || istAnzeige(code, l) || nurZeichen(l.text) || !/^[A-Za-zÄÖÜäöüßéè]+$/.test(l.text);
  const ls = literale(code, datei).filter((l) => { const x = fuer(l.text); return x !== undefined && x !== l.text && darf(l) && code.slice(Math.max(0, l.start - 6), l.start - 1) !== '/*!*/'; });
  if (!ls.length) return { code, n: 0 };
  ls.sort((a, b) => b.start - a.start);
  let out = code;
  for (const l of ls) out = out.slice(0, l.start) + escFuer(l.q, fuer(l.text)) + out.slice(l.ende);
  return { code: out, n: ls.length };
}
export function uebersetzeJson(obj, w, ort = null) {
  if (typeof obj === 'string') return ort && Object.prototype.hasOwnProperty.call(ort, obj) ? ort[obj] : Object.prototype.hasOwnProperty.call(w, obj) ? w[obj] : obj;
  if (Array.isArray(obj)) return obj.map((x) => uebersetzeJson(x, w, ort));
  if (obj && typeof obj === 'object') return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, uebersetzeJson(v, w, ort)]));
  return obj;
}
// CSS: Texte in content: '…'
export const uebersetzeCss = (css, w) => css.replace(/content:\s*(['"])((?:(?!\1).)*)\1/g, (m, q, t) => (w[t] && w[t] !== t ? 'content: ' + q + w[t].split(q).join('\\' + q) + q : m));

const relPfad = (p) => relative(SRC, p).split('\\').join('/');
export function i18nPlugin(sprache, statistik = { dateien: 0, texte: 0 }) {
  const w = woerterbuch(sprache), o = orte(sprache);
  return {
    name: 'i18n-' + sprache,
    setup(build) {
      build.onLoad({ filter: /[\\/]src[\\/](lycee|engine)[\\/].*\.js$/ }, (args) => {
        const code = readFileSync(args.path, 'utf8');
        if (AUSLASSEN.some((r) => r.test(args.path)) || NUR_DEUTSCH.some((r) => r.test(args.path))) return { contents: code, loader: 'js' };
        const { code: neu, n } = uebersetzeJs(code, w, args.path, sprache, o[relPfad(args.path)] || null);
        if (n) { statistik.dateien++; statistik.texte += n; }
        return { contents: neu, loader: 'js' };
      });
      build.onLoad({ filter: /[\\/]src[\\/]lycee[\\/].*\.json$/ }, (args) => {
        const roh = readFileSync(args.path, 'utf8');
        if (AUSLASSEN.some((r) => r.test(args.path))) return { contents: roh, loader: 'json' };
        return { contents: JSON.stringify(uebersetzeJson(JSON.parse(roh), w, o[relPfad(args.path)] || null)), loader: 'json' };
      });
    },
  };
}
