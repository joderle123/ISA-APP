// Helfer für die Prüfungs-Trainings (pruefung.js) und ihre Modul-Daten (pt-*.js): Zufall, Zahlen, kleine HTML-Bausteine, Mathe-Bilder.
// Bewusst ohne Abhängigkeit zur Spiel-Logik, damit die Daten-Dateien klein und lesbar bleiben.
import { esc } from './rahmen.js';
export { esc };

// ---------- Zufall ----------
// „Modul 4“ (Voie de préparation) oder „Technique 7e“
export const stufeText = (d, wort = 'Modul') => (d.klasse ? 'Technique ' + d.klasse : wort + ' ' + d.nr);
export const zufall = (a) => a[Math.floor(Math.random() * a.length)];
export const mischen = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const ganz = (a, b) => a + Math.floor(Math.random() * (b - a + 1));            // ganze Zahl von a bis b
export const einige = (a, n) => mischen(a).slice(0, n);
// richtige Antwort + falsche (ohne Doppelte), gemischt
export const wahlAus = (richtig, falsche, n = 3) => mischen([richtig, ...mischen([...new Set(falsche.map(String))].filter((x) => x !== String(richtig))).slice(0, n - 1)]);

// ---------- Zahlen (Schreibweise wie in Luxemburg: 1.000.000 und 3,5) ----------
export function zahl(n, stellen = null) {
  if (n == null || Number.isNaN(n)) return '';
  const neg = n < 0; let x = Math.abs(n);
  let [g, d] = (stellen != null ? x.toFixed(stellen) : String(Math.round(x * 1e6) / 1e6)).split('.');
  g = g.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '−' : '') + g + (d ? ',' + d : '');
}
// Eingabe → Zahl (Punkt als Tausender-Trenner, Komma als Dezimal-Trenner; 3/4 als Bruch; Einheit dahinter wird ignoriert)
export function zahlWert(s) {
  let t = String(s == null ? '' : s).trim().replace(/[\s  ']/g, '').replace(/−|–/g, '-');
  t = t.replace(/^[a-zA-Z]{1,3}=/, '');   // „x = 5“ zählt wie „5“
  const m = t.match(/^[-+]?\d[\d.,]*(\/\d+)?/); if (!m) return NaN;
  t = m[0];
  if (t.includes('/')) { const [a, b] = t.split('/'); const z = zahlWert(a), n = +b; return n ? z / n : NaN; }
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^[-+]?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return Number(t);
}

// ---------- Text vergleichen ----------
const apo = (s) => String(s == null ? '' : s).normalize('NFC').replace(/[’`´‘]/g, "'").replace(/\s*'\s*/g, "'");
export const normT = (s) => apo(s).replace(/\s+/g, ' ').replace(/\s*([,;:])\s*/g, '$1 ').replace(/[.!?…]+\s*$/, '').replace(/\s+/g, ' ').trim();
const ohneAkzent = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const ohneUmlaut = (s) => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss');
const lose = (s) => ohneAkzent(ohneUmlaut(normT(s))).toLowerCase().replace(/[-,]/g, ' ').replace(/\s+/g, ' ').trim();
export function aehnlich(a, b) {
  a = lose(a); b = lose(b); if (!a || !b) return 0;
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - d[m][n] / Math.max(m, n);
}
// Ergebnis: { erg: 'ok' | 'fast' | 'falsch', grund? }. gross: Groß-/Kleinschreibung zählt (z. B. Nomen groß). zahl: Zahlen vergleichen.
export function pruefe(eingabe, loesungen, { zahl: alsZahl = false, gross = false, sprache = 'de' } = {}) {
  const ls = [].concat(loesungen).map(String);
  if (!String(eingabe || '').trim()) return { erg: 'falsch' };
  if (alsZahl) {
    const w = zahlWert(eingabe);
    if (ls.some((l) => Math.abs(zahlWert(l) - w) < 1e-9)) return { erg: 'ok' };
    return { erg: 'falsch' };
  }
  const e = normT(eingabe);
  if (ls.some((l) => normT(l) === e)) return { erg: 'ok' };
  const l1 = ls.find((l) => normT(l).toLowerCase() === e.toLowerCase());
  if (l1) return gross ? { erg: 'falsch', grund: 'Groß oder klein? Richtig: <b>' + esc(l1) + '</b>.' } : { erg: 'fast', grund: 'Achte auf Groß- und Kleinschreibung: <b>' + esc(l1) + '</b>.' };
  const l2 = ls.find((l) => lose(l) === lose(e));
  if (l2) return { erg: 'fast', grund: (sprache === 'fr' ? 'Achte auf die Akzente: <b>' : 'Fast genau – achte auf ä, ö, ü, ß und die Zeichen: <b>') + esc(l2) + '</b>.' };
  const l3 = ls.find((l) => normT(l).length >= 10 && aehnlich(l, e) >= 0.9);
  if (l3) return { erg: 'fast', grund: 'Fast genau – ein kleiner Tippfehler: <b>' + esc(l3) + '</b>.' };
  return { erg: 'falsch' };
}

// ---------- HTML-Bausteine für die Erklärungen ----------
export const lead = (t) => '<p class="kr-lead">' + t + '</p>';
export const achtung = (t) => '<p class="pf-achtung"><b>⚠️ Achtung:</b> ' + t + '</p>';
export const trick = (t) => '<p class="pf-tipp-l">🧠 ' + t + '</p>';
export const regeln = (zeilen) => '<div class="pf-regeln">' + zeilen.map((z) => '<p>' + z + '</p>').join('') + '</div>';
export const luecke = '<span class="pf-luecke">___</span>';
// So steht es im Test: Consigne, Beispielfrage, Beispielantwort
export const soTest = (consigne, de = '', frage = '', antwort = '') => '<div class="pf-testbsp"><span class="pf-tb-k">📝 So fragt der Test</span><p class="pf-tb-c">' + esc(consigne) + '</p>' + (de ? '<small>' + esc(de) + '</small>' : '') +
  (frage ? '<p class="pf-tb-f">' + frage + '</p>' : '') + (antwort ? '<p class="pf-tb-p">✓ ' + antwort + '</p>' : '') + '</div>';
// Tabelle: kopf = [..], zeilen = [[..], ..]; Zellen dürfen HTML enthalten
export const tabelle = (kopf, zeilen, klasse = '') => '<div class="pt-tab-wrap"><table class="pt-tab ' + klasse + '">' + (kopf ? '<tr>' + kopf.map((k) => '<th>' + k + '</th>').join('') + '</tr>' : '') +
  zeilen.map((z) => '<tr>' + z.map((x, i) => (i === 0 && kopf ? '<th>' + x + '</th>' : '<td>' + x + '</td>')).join('') + '</tr>').join('') + '</table></div>';
// Lese-Text als Kasten (für Leseverstehen): titel, saetze (Array) oder html
export const textKasten = (titel, inhalt) => '<div class="pf-text"><h4>' + esc(titel) + '</h4><p>' + (Array.isArray(inhalt) ? inhalt.map(esc).join(' ') : inhalt) + '</p></div>';
// Wortliste mit Übersetzung: [[Wort, Bedeutung], ..]
export const woerter = (paare) => '<p class="pf-zahlen">' + paare.map(([w, b]) => '<span><small>' + esc(b) + '</small>' + esc(w) + '</span>').join('') + '</p>';

// ---------- Mathe-Bilder (SVG) ----------
// Stellenwerttafel: zahlen = [Zahl, …]; stellen ab Millionen
export function stellentafel(zahlen, { stellen = ['M', 'HT', 'ZT', 'T', 'H', 'Z', 'E'], leer = false } = {}) {
  const n = stellen.length;
  return '<div class="pt-tab-wrap"><table class="pt-tab pt-stellen"><tr>' + stellen.map((s) => '<th>' + s + '</th>').join('') + '</tr>' +
    zahlen.map((z) => { const d = String(Math.round(z)).padStart(n, ' ').slice(-n).split(''); return '<tr>' + d.map((c) => '<td>' + (leer || c === ' ' ? '' : c) + '</td>').join('') + '</tr>'; }).join('') + '</table></div>';
}
// Zahlenstrahl von a bis b mit Schritt; markiert = [[Wert, Beschriftung]]
export function zahlenstrahl(a, b, schritt, markiert = [], { breit = 520, beschriften = null } = {}) {
  const x = (v) => 30 + (v - a) / (b - a) * (breit - 60), n = Math.round((b - a) / schritt);
  let s = '<svg viewBox="0 0 ' + breit + ' 90" class="pt-svg" role="img" aria-label="Zahlenstrahl"><line x1="20" y1="50" x2="' + (breit - 14) + '" y2="50" stroke="currentColor" stroke-width="3"/><path d="M' + (breit - 14) + ' 44 L' + (breit - 4) + ' 50 L' + (breit - 14) + ' 56" fill="currentColor"/>';
  for (let i = 0; i <= n; i++) { const v = a + i * schritt, xx = x(v), gross = beschriften ? beschriften(v, i) : i === 0 || i === n || i % 5 === 0; s += '<line x1="' + xx + '" y1="' + (gross ? 40 : 44) + '" x2="' + xx + '" y2="' + (gross ? 60 : 56) + '" stroke="currentColor" stroke-width="2"/>' + (gross ? '<text x="' + xx + '" y="80" font-size="14" text-anchor="middle" fill="currentColor">' + zahl(v) + '</text>' : ''); }
  markiert.forEach(([v, t]) => { const xx = x(v); s += '<path d="M' + xx + ' 38 L' + (xx - 7) + ' 24 L' + (xx + 7) + ' 24 Z" fill="#ff5d73"/><text x="' + xx + '" y="18" font-size="16" font-weight="800" text-anchor="middle" fill="#ff5d73">' + esc(t) + '</text>'; });
  return s + '</svg>';
}
// Uhr (Zifferblatt) – h, m
export function uhr(h, m, px = 170) {
  const a = (Math.PI * 2 * ((h % 12) + m / 60)) / 12, b = (Math.PI * 2 * m) / 60;
  const zahlenRing = Array.from({ length: 12 }, (_, i) => { const w = (Math.PI * 2 * (i + 1)) / 12; return '<text x="' + (100 + Math.sin(w) * 72) + '" y="' + (106 - Math.cos(w) * 72) + '" font-size="17" font-weight="800" text-anchor="middle" fill="#1d2233">' + (i + 1) + '</text>'; }).join('');
  const striche = Array.from({ length: 60 }, (_, i) => { const w = (Math.PI * 2 * i) / 60, l = i % 5 ? 4 : 9; return '<line x1="' + (100 + Math.sin(w) * 92) + '" y1="' + (100 - Math.cos(w) * 92) + '" x2="' + (100 + Math.sin(w) * (92 - l)) + '" y2="' + (100 - Math.cos(w) * (92 - l)) + '" stroke="#1d2233" stroke-width="' + (i % 5 ? 1.5 : 3) + '"/>'; }).join('');
  return '<svg viewBox="0 0 200 200" width="' + px + '" height="' + px + '" class="pt-uhr" role="img" aria-label="Uhr"><circle cx="100" cy="100" r="96" fill="#fff" stroke="#1d2233" stroke-width="4"/>' + striche + zahlenRing +
    '<line x1="100" y1="100" x2="' + (100 + Math.sin(a) * 48) + '" y2="' + (100 - Math.cos(a) * 48) + '" stroke="#1d2233" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="100" y1="100" x2="' + (100 + Math.sin(b) * 74) + '" y2="' + (100 - Math.cos(b) * 74) + '" stroke="#3a6fd8" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#1d2233"/></svg>';
}
// Lineal mit einer Strecke (für Längen): laengeMm, bis cm
export function lineal(laengeMm, bisCm = 12) {
  const px = 40, x0 = 20; let s = '<svg viewBox="0 0 ' + (bisCm * px + 40) + ' 90" class="pt-svg" role="img" aria-label="Lineal"><rect x="' + x0 + '" y="40" width="' + bisCm * px + '" height="44" rx="6" fill="#ffe8a3" stroke="#b08a2e"/>';
  for (let mm = 0; mm <= bisCm * 10; mm++) { const x = x0 + mm * px / 10, l = mm % 10 === 0 ? 18 : mm % 5 === 0 ? 12 : 7; s += '<line x1="' + x + '" y1="40" x2="' + x + '" y2="' + (40 + l) + '" stroke="#6b5310" stroke-width="' + (mm % 10 ? 1 : 2) + '"/>' + (mm % 10 === 0 ? '<text x="' + x + '" y="78" font-size="13" text-anchor="middle" fill="#6b5310">' + mm / 10 + '</text>' : ''); }
  return s + '<line x1="' + x0 + '" y1="22" x2="' + (x0 + laengeMm * px / 10) + '" y2="22" stroke="#e0507a" stroke-width="7" stroke-linecap="round"/></svg>';
}
// einfache Figuren: art = quadrat | rechteck | dreieck | kreis | trapez | parallelogramm | raute | fuenfeck | sechseck
export function figur(art, { farbe = '#5ec8ff', px = 150 } = {}) {
  const f = 'fill="' + farbe + '" fill-opacity=".35" stroke="' + farbe + '" stroke-width="4"';
  const P = { quadrat: '<rect x="30" y="30" width="100" height="100" ' + f + '/>', rechteck: '<rect x="10" y="45" width="140" height="70" ' + f + '/>', dreieck: '<path d="M80 18 L148 140 L12 140 Z" ' + f + '/>',
    kreis: '<circle cx="80" cy="80" r="62" ' + f + '/>', trapez: '<path d="M45 40 L115 40 L150 125 L10 125 Z" ' + f + '/>', parallelogramm: '<path d="M45 40 L150 40 L115 125 L10 125 Z" ' + f + '/>',
    raute: '<path d="M80 12 L145 80 L80 148 L15 80 Z" ' + f + '/>', fuenfeck: '<path d="M80 15 L147 64 L121 143 L39 143 L13 64 Z" ' + f + '/>', sechseck: '<path d="M45 18 L115 18 L150 80 L115 142 L45 142 L10 80 Z" ' + f + '/>' };
  return '<svg viewBox="0 0 160 160" width="' + px + '" height="' + px + '" class="pt-svg" role="img" aria-label="' + art + '">' + (P[art] || '') + '</svg>';
}
// Kreis mit Mittelpunkt M und Radius oder Durchmesser eingezeichnet
export function kreisMass(art, wert, einheit = 'cm') {
  return '<svg viewBox="0 0 220 180" width="220" class="pt-svg" role="img" aria-label="Kreis"><circle cx="110" cy="90" r="76" fill="#5ec8ff" fill-opacity=".2" stroke="#5ec8ff" stroke-width="4"/><circle cx="110" cy="90" r="4" fill="currentColor"/><text x="104" y="84" font-size="15" text-anchor="end" fill="currentColor">M</text>' +
    (art === 'r' ? '<line x1="110" y1="90" x2="186" y2="90" stroke="#e0507a" stroke-width="4"/><text x="150" y="82" font-size="16" font-weight="800" text-anchor="middle" fill="#e0507a">' + esc(wert) + ' ' + einheit + '</text>'
      : '<line x1="34" y1="90" x2="186" y2="90" stroke="#e0507a" stroke-width="4"/><text x="110" y="112" font-size="16" font-weight="800" text-anchor="middle" fill="#e0507a">' + esc(wert) + ' ' + einheit + '</text>') + '</svg>';
}

// Zahl in Worten (Deutsch), 0 bis 1.000.000 – so wie man sie in Luxemburg schreibt: „dreihundertzweitausend“
const EINS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const ZEHN = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
const u100 = (n) => (n < 20 ? EINS[n] : (n % 10 ? (n % 10 === 1 ? 'ein' : EINS[n % 10]) + 'und' : '') + ZEHN[Math.floor(n / 10)]);
const u1000 = (n) => { const h = Math.floor(n / 100), r = n % 100; return (h ? (h === 1 ? 'ein' : EINS[h]) + 'hundert' : '') + (r ? u100(r) : ''); };
export function zahlWort(n) {
  n = Math.round(n); if (n === 0) return 'null'; if (n === 1000000) return 'eine Million';
  const t = Math.floor(n / 1000), r = n % 1000;
  return (t ? u1000(t).replace(/eins$/, 'ein') + 'tausend' : '') + (r ? u1000(r) : '');
}
// Schriftliche Rechnung untereinander (stellengerecht): zahlen = [a, b], op = '+' | '−'; ergebnis leer lassen oder zeigen
export function spaltenRechnung(zahlen, op = '+', { ergebnis = null, uebertrag = null } = {}) {
  const st = Math.max(...zahlen.map((z) => String(z).length), ergebnis != null ? String(ergebnis).length : 0) + 1;
  const zeile = (z, vor = '', kl = '') => '<tr class="' + kl + '"><td class="op">' + vor + '</td>' + String(z == null ? '' : z).padStart(st, ' ').split('').map((c) => '<td>' + (c === ' ' ? '' : c) + '</td>').join('') + '</tr>';
  return '<div class="pt-tab-wrap"><table class="pt-rechnung">' + zeile(zahlen[0]) + zahlen.slice(1).map((z) => zeile(z, op)).join('') +
    (uebertrag ? zeile(uebertrag, '', 'ue') : '') + zeile(ergebnis == null ? '' : ergebnis, '', 'erg') + '</table></div>';
}
// 🔊-Knopf für Französisch-Beispiele in Erklärungen und Aufgaben (das Training spielt den Text mit französischer Stimme ab)
export const hoerKnopf = (t) => '<button type="button" class="pf-hoer" data-hoer="' + esc(String(t).replace(/<[^>]+>/g, '')) + '" aria-label="Anhören">🔊</button>';
