// Gemeinsame Bausteine der Technique-Trainings (pt-t-*.js, 7e/6e/5e). Vieles kommt aus den geprüften Modul-Trainings (nimm),
// neu ist nur, was die Compétences disciplinaires bzw. Deutschstandards zusätzlich verlangen.
import { esc, zufall, mischen, ganz, wahlAus, zahl, lead, achtung, trick, regeln, soTest, tabelle, textKasten } from './pruefung-hilfe.js';
import { hoerKnopf } from './pruefung-hilfe.js';
export { esc, zufall, mischen, ganz, wahlAus, zahl, lead, achtung, trick, regeln, soTest, tabelle, textKasten };
export const H = (z) => z + ' ' + hoerKnopf(z);   // französische Zeile mit 🔊
export const de = (z) => '<br><small>= ' + z + '</small>';
export const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
export const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), warum, ...x });
export const TZ = (frage, x, warum, extra = {}) => T(frage, zahl(x).replace('−', '-'), warum, { zahl: true, muster: zahl(x), ...extra });   // Zahl eintippen
export const K = (frage, kacheln, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
export const KX = (frage, folge, extra, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(folge.concat(extra)), folge, loesungen: [folge.join(' ')], warum, ...x });
export const L = '<span class="pf-luecke">___</span>';
export const lueckeSatz = (s) => esc(s).replace('___', L);
export const TL = (hinweis, satz, r, warum, x = {}) => { const i = satz.indexOf('___'); return T(hinweis, r, warum, { vor: satz.slice(0, i).trim(), nach: satz.slice(i + 3).trim(), breit: true, ...x }); };
export const B = (t) => '<b class="pt-zahl">' + t + '</b>';
export const SO = (s) => '<p class="pf-schritt"><b>So gehst du vor:</b></p><ol class="pf-schritte">' + s.map((x) => '<li>' + x + '</li>').join('') + '</ol>';
export const BSP = (titel, zeilen) => '<div class="pf-regeln pt-bsp"><p><b>✏️ Beispiel: ' + titel + '</b></p>' + zeilen.map((z) => '<p>' + z + '</p>').join('') + '</div>';
// eine geprüfte Etappe aus einem Modul-Training übernehmen, nur mit neuer Teil-Nummer
export const nimm = (def, id, n, x = {}) => ({ ...def.etappen.find((e) => e.id === id), ex: (def.fach === 'fr' ? 'Ex. ' : 'Teil ') + n, ...x });
export const teil = (E, n) => ({ ...E, ex: 'Teil ' + n });
// falsche Zahlen neben der richtigen
export const nahe = (x, l = []) => [...new Set([...l, x + 1, x - 1, x + 10, x * 2, x + 2, x + 5].filter((v) => v !== x && Number.isFinite(v)))].slice(0, 5).map((v) => zahl(v));
// Lückensatz aus einer Liste [Satz mit ___, richtig, falsche, warum, auch richtig]; ab Stufe 1 oder 2 selbst schreiben
export const luecken = (t, liste, consigne, ab = 1) => ({ t, gen: (b) => { const [s, r, f, why, auch] = zufall(liste), warum = why + ' → <b>' + esc(s.replace("___", r).replace("’ ", "’")) + '</b>'; return b < ab ? W(lueckeSatz(s), r, f, warum, { consigne: [].concat(consigne) }) : TL(esc([].concat(consigne)[0]), s, [r].concat(auch || []), warum, { consigne: [].concat(consigne) }); } });
// immer antippen: [Frage-HTML, richtig, falsche, warum]
export const wahlen = (t, liste, consigne) => ({ t, gen: () => { const [f, r, x, why] = zufall(liste); return W(f, r, x, why, consigne ? { consigne: [].concat(consigne) } : {}); } });
// Satz bauen: Stufe 0 antippen, 1 Kacheln, ab 2 schreiben. [Hinweis-HTML, Kacheln, falsche Sätze, warum]
export const saetze = (t, liste, consigne) => ({ t, gen: (b) => { const [h, k, f, why, auch = []] = zufall(liste), r = k.join(' ').replace(/ ,/g, ',') + '.', warum = why + ' → <b>' + esc(r) + '</b>', mehr = auch.map((x) => x.replace(/\.$/, ''));
  if (b === 0) return W(h, r, f, warum, { consigne: [].concat(consigne) });
  if (b === 1) return K(h + '<br><small>Der Satz beginnt mit „' + esc(k[0]) + '“.</small>', k, [k.join(' ')], warum, { consigne: [].concat(consigne) });
  return T(h, [r, ...mehr], warum, { breit: true, consigne: [].concat(consigne) }); } });
// Lese-Etappe aus einem Text-Pool ({ titel, text, rf: [[Satz, ok, Beleg]], info: [[Frage, richtig, falsche, auch richtig]] })
export function leseEtappe({ id = 'lesen', t, n, farbe = '#ff9f6b', TEXTE, regeln: R, punkte = 10 }) {
  let z = ganz(0, 14); const tx = () => TEXTE[Math.floor(z++ / 3) % TEXTE.length], kasten = (x) => textKasten(x.titel, esc(x.text).replace(/ · /g, '<br>'));
  return { id, t, sy: '📖', farbe, ex: 'Teil ' + n, punkte, imTest: [['Lies den Text. Richtig oder falsch?'], ['Lies den Text. Beantworte die Fragen.']], regeln: R(kasten),
    karten: {
      rf: { t: 'Richtig oder falsch?', gen: () => { const x = tx(), [s, ok, beleg] = zufall(x.rf); return W('„' + esc(s) + '“', ok ? 'richtig' : 'falsch', [], 'Der Satz ist <b>' + (ok ? 'richtig' : 'falsch') + '</b>. ' + esc(beleg), { text: kasten(x), optionen: ['richtig', 'falsch'], consigne: ['Lies den Text. Richtig oder falsch?'] }); } },
      info: { t: 'Fragen zum Text', gen: (b) => { const x = tx(), [f, r, fa, ls, why] = zufall(x.info), warum = '<b>' + esc(r) + '</b>' + (why ? ' ' + esc(why) : ''); return b < 2 || !ls ? W('<b>' + esc(f) + '</b>', r, fa, warum, { text: kasten(x), consigne: ['Lies den Text. Beantworte die Fragen.'] }) : T('<b>' + esc(f) + '</b>', [r, ...ls], warum, { text: kasten(x), breit: true, aehnlich: 0.8, muster: r, consigne: ['Lies den Text. Beantworte die Fragen.'] }); } },
    },
    test: () => [['rf', 1], ['rf', 1], ['rf', 1], ['info', 2], ['rf', 1], ['rf', 1], ['rf', 1], ['info', 2]] };
}
// Säulendiagramm (Farben passen zum dunklen Fenster); ab = Anfang der Achse (für „Hier trickst jemand“)
export function saeulen(daten, { ab = 0, bis = null, schritt = 5, einheit = '' } = {}) {
  const max = bis || Math.ceil(Math.max(...daten.map((d) => d[1])) / schritt) * schritt, H = 130, b = 54, y = (v) => 150 - (v - ab) / (max - ab) * H; let s = '';
  for (let v = ab; v <= max; v += schritt) s += '<line x1="34" x2="' + (44 + daten.length * b) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#5a7386" stroke-width="' + (v === ab ? 2 : 0.7) + '"/><text x="28" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="currentColor">' + zahl(v) + '</text>';
  daten.forEach(([n, v], i) => { s += '<rect x="' + (46 + i * b) + '" y="' + y(v) + '" width="34" height="' + (150 - y(v)) + '" rx="4" fill="' + ['#5ec8ff', '#ffc857', '#7dffb0', '#ff9f6b', '#cfa8ff'][i % 5] + '"/><text x="' + (63 + i * b) + '" y="166" text-anchor="middle" font-size="11" fill="currentColor">' + esc(n) + '</text>'; });
  return '<svg viewBox="0 0 ' + (50 + daten.length * b) + ' 174" width="' + Math.min(420, (50 + daten.length * b) * 1.4) + '" style="max-width:100%;display:block;margin:6px auto" role="img" aria-label="Säulendiagramm">' + (einheit ? '<text x="4" y="12" font-size="10" fill="currentColor">' + esc(einheit) + '</text>' : '') + s + '</svg>';
}
