// Mehrsprachigkeit (Auftrag 30.11.2026: das Spiel auch auf Französisch und Englisch).
// Sammelt alle deutschen Texte aus src/lycee (String-Literale und Template-Teile in .js, Werte in .json) mit Ort und Zusammenhang.
// Die Übersetzung liegt in tools/i18n/<sprache>.json ({ deutscher Text: Übersetzung }); build-lycee.mjs setzt sie beim Bauen ein.
//   node tools/i18n/texte.mjs            → Übersicht
//   node tools/i18n/texte.mjs --json     → tools/i18n/quelle.json (alle Texte mit Zusammenhang, für die Übersetzung)
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const HIER = dirname(fileURLToPath(import.meta.url));
const SRC = join(HIER, '..', '..', 'src', 'lycee');
export const AUSLASSEN = [/fr1-ton\.js$/, /-sprachen\.js$/, /bewegungen\.json$/, /\/modelle\//, /\/pwa\//];

// Ist das ein Text für Menschen (und nicht ein Schlüssel, eine CSS-Klasse, ein Pfad …)?
const CODE_WOERTER = new Set(['Alphanumeric', 'Byte', 'Numeric', 'Kanji', 'ECI']);
export function istText(s) {
  const r = s.trim();
  if (CODE_WOERTER.has(r)) return false;
  // Textstück zum Zusammenkleben (' bis ', ' von ', 'aus.'): Leerzeichen am Rand oder Satzzeichen am Ende, nur Buchstaben
  if (/[a-zäöüß]{2}/i.test(r) && /^[A-Za-zÄÖÜäöüß’'-]+(\s+[A-Za-zÄÖÜäöüß’'-]+)*[.!?…,:]?$/.test(r) && (/^\s|\s$/.test(s) || /[.!?…]$/.test(r))) return true;
  const t = s.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\$\{[^}]*\}/g, ' ');
  if (!/[A-Za-zÄÖÜäöüß]{2}/.test(t)) return false;
  if (/^[a-z0-9_.:\/#-]+$/.test(r)) return false;                          // schlüssel, pfad, klasse
  if (/^[A-Z0-9_-]+$/.test(r)) return false;                               // CODE, KONSTANTE
  if (/^[a-z][a-z0-9]*[A-Z][A-Za-z0-9äöüß]*$/.test(r)) return false;       // kamelSchluessel
  if (/^[\w.-]*\/[\w./-]+$/.test(r)) return false;                          // pfad/datei
  if (/^[#\[]/.test(r) || /^\.[a-z_-]/.test(r) || /\[data-[\w-]+/.test(r) && !/[a-zäöüß]{3,}\s+[a-zäöüß]{3,}/i.test(t.replace(/\[[^\]]*\]/g, ''))) return false;   // CSS-Selektor
  if (/^(#|rgba?\(|hsl|url\(|data:|https?:|[\d.]+(px|%|em|rem|s|ms|deg)\b)/.test(r)) return false;
  if (/^["']?\s*[\w-]+=["']?$/.test(r) || /^["']\s+[\w-]+=["']$/.test(r)) return false;   // Attribut-Stück
  if (/^[\w-]+(\s+[\w-]+){0,3}$/.test(r) && !/[A-ZÄÖÜ]/.test(r) && !/[äöüß]/.test(r) && /-|_/.test(r)) return false;   // klasse andere-klasse
  if (/^[a-z]+(\s+[a-z]+){1,3}$/.test(r) && /^(kr|pf|ly|km|mv|sz|on|am|sp)-/.test(r)) return false;
  return true;
}
// Ein einzelnes Wort (z. B. 'traurig') gilt sonst als Schlüssel. Steht es als Wert einer Anzeige-Eigenschaft
// ({ w: 'traurig', t: 'traurig' } → nur das t), ist es Text. So bleiben Schlüssel (w, id …) unberührt.
const ANZEIGE = /(?:^|[{,\s])(t|text|titel|label|kurz|frage|info|hinweis)\s*:\s*$/;
export function istAnzeige(code, l) { return l.q !== '`' && /^[A-Za-zÄÖÜäöüßéè]{2,}$/.test(l.text) && ANZEIGE.test(code.slice(Math.max(0, l.start - 30), l.start - 1)); }
// Dateien, deren Inhalt Deutsch UNTERRICHTET (bleibt in jeder Sprache deutsch)
export const NUR_DEUTSCH = [/\/deutsch\.js$/, /\/lektionen\.js$/, /\/laden-daten\.js$/, /\/besorgung-daten\.js$/, /\/vorort-daten\.js$/, /\/weg-daten\.js$/, /\/pt-[a-z]+(-[a-z]+)*\d?e?\.js$/];   // pt-*: das Prüfungstraining bleibt ganz deutsch (Französisch-Vokabeln und Matheaufgaben wurden sonst halb übersetzt, 25.12.2026)
export function dateien(d = SRC) { return readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? dateien(p) : /\.(js|json)$/.test(n) ? [p] : []; }).filter((p) => !AUSLASSEN.some((r) => r.test(p)) && !NUR_DEUTSCH.some((r) => r.test(p))); }
// Alle Literale einer JS-Datei: { text, start, ende, art } (start/ende = Bereich des Inhalts ohne Anführungszeichen)
export function literale(code, datei = 'x.js') {
  const sf = ts.createSourceFile(datei, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const aus = [];
  const roh = (n) => code.slice(n.getStart(sf), n.end);
  (function lauf(n) {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) return;
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const r = roh(n); aus.push({ text: n.text, start: n.getStart(sf) + 1, ende: n.end - 1, q: r[0], art: ts.isStringLiteral(n) ? 'str' : 'tpl', zeile: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1 });
    } else if (ts.isTemplateExpression(n)) {
      const teile = [n.head, ...n.templateSpans.map((s) => s.literal)];
      for (const t of teile) {
        const r = roh(t), off = ts.isTemplateHead(t) || ts.isTemplateMiddle(t) ? (r.endsWith('${') ? 2 : 0) : 1;
        aus.push({ text: t.text, start: t.getStart(sf) + 1, ende: t.end - off, q: '`', art: 'tpl', zeile: sf.getLineAndCharacterOfPosition(t.getStart(sf)).line + 1 });
      }
    }
    ts.forEachChild(n, lauf);
  })(sf);
  return aus;
}
export function jsonTexte(obj, pfad = '', aus = []) {
  if (typeof obj === 'string') aus.push({ text: obj, pfad });
  else if (Array.isArray(obj)) obj.forEach((x, i) => jsonTexte(x, pfad + '[' + i + ']', aus));
  else if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) jsonTexte(v, pfad + '.' + k, aus);
  return aus;
}
export function alleTexte() {
  const gesehen = new Map();
  for (const p of dateien(SRC)) {
    const rel = relative(SRC, p), code = readFileSync(p, 'utf8');
    const liste = p.endsWith('.json') ? jsonTexte(JSON.parse(code)).map((x) => ({ text: x.text, zeile: x.pfad })) : literale(code, p);
    const zeilen = code.split('\n');
    for (const l of liste) {
      if (!istText(l.text) && !(typeof l.zeile === 'number' && istAnzeige(code, l))) continue;
      if (typeof l.zeile === 'number' && code.slice(Math.max(0, l.start - 6), l.start - 1) === '/*!*/') continue;
      const e = gesehen.get(l.text) || { text: l.text, orte: [] };
      if (e.orte.length < 3) e.orte.push(rel + ':' + l.zeile + (typeof l.zeile === 'number' ? '  ' + (zeilen[l.zeile - 1] || '').trim().slice(0, 200) : ''));
      gesehen.set(l.text, e);
    }
  }
  return [...gesehen.values()];
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const t = alleTexte();
  const zeichen = t.reduce((a, x) => a + x.text.length, 0);
  console.log(t.length + ' Texte, ' + zeichen + ' Zeichen');
  if (process.argv.includes('--json')) writeFileSync(join(HIER, 'quelle.json'), JSON.stringify(t, null, 1));
}
