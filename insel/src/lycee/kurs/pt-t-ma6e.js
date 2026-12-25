// Prüfungs-Training Mathe · Technique 6e (Voie d’orientation, 6G). Inhalte nach „mathématiques, cycle inférieur EST – Compétences
// disciplinaires“ (men.public.lu, ISBN 978-2-87995-976-4). Geprüfte Etappen aus den Modulen 5 bis 9, neu: die drei Prozent-Fragen.
import MA5 from './pt-ma5.js';
import MA6 from './pt-ma6.js';
import MA7 from './pt-ma7.js';
import MA8 from './pt-ma8.js';
import MA9 from './pt-ma9.js';
import { W, TZ, B, SO, BSP, nimm, nahe, zufall, ganz, zahl, lead, achtung, trick, soTest, tabelle } from './pt-t-kern.js';

const PZ = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80], r2 = (x) => Math.round(x * 100) / 100;
const drei = () => { const p = zufall(PZ), g = ganz(2, 20) * 20; return { p, g, w: r2(g * p / 100) }; };
const SACH = [(p, g, w) => ['Von ' + g + ' Jugendlichen fahren ' + p + ' % mit dem Bus. Wie viele sind das?', 'w'], (p, g, w) => ['Ein Rad kostet ' + g + ' €. Du zahlst ' + p + ' % an. Wie viel Euro sind das?', 'w'],
  (p, g, w) => ['Von ' + g + ' Losen gewinnen ' + zahl(w) + '. Wie viel Prozent sind das?', 'p'], (p, g, w) => ['Du hast ' + zahl(w) + ' € von ' + g + ' € gespart. Wie viel Prozent sind das?', 'p'],
  (p, g, w) => [p + ' % vom Preis sind ' + zahl(w) + ' €. Wie teuer ist die Jacke?', 'g'], (p, g, w) => [zahl(w) + ' Personen sind ' + p + ' % vom Verein. Wie viele Mitglieder hat der Verein?', 'g']];
const NAME = { w: 'Prozentwert (der Teil)', p: 'Prozentsatz (die %)', g: 'Grundwert (das Ganze)' };
const E2 = {
  id: 'prozent3', t: 'Prozent: die drei Fragen', sy: '💯', farbe: '#ffc857', ex: 'Teil 2', punkte: 10,
  imTest: [['Berechne den Prozentwert, den Prozentsatz oder den Grundwert.'], ['Berechne den neuen Preis.']],
  regeln: [
    { t: 'Was ist gegeben, was ist gesucht?', kurz: '<b>Grundwert</b> = das Ganze (100 %) · <b>Prozentsatz</b> = die % · <b>Prozentwert</b> = der Teil.',
      html: () => lead('In jeder Prozent-Aufgabe gibt es drei Zahlen. Zwei kennst du, eine suchst du.') + tabelle(['Name', 'Beispiel', 'erkennst du an'], [['Grundwert', '60 €', '„von“ 60 €, vorher, alle'], ['Prozentsatz', '20 %', 'dem Zeichen %'], ['Prozentwert', '12 €', '„das sind“ 12 €']]) + SO(['Such die Zahl mit <b>%</b>.', 'Such das <b>Ganze</b>: Was sind 100 %?', 'Die dritte Zahl ist der Teil. Welche fehlt?']) + trick('Frag dich: Ist meine Zahl das Ganze oder ein Teil davon?') + soTest('Was ist gesucht?', '', '12 Personen sind 20 % vom Verein. Wie viele Mitglieder hat er?', 'gesucht: das Ganze = <b>Grundwert</b>'), aufgaben: ['was', 'was'] },
    { t: 'Über 1 % rechnen', kurz: 'Teil gesucht: <b>Ganzes : 100 · p</b>. Der Weg über 1 % klappt immer.',
      html: () => lead('Finde zuerst 1 %. Dann kannst du jeden Prozentsatz ausrechnen.') + BSP('15 % von 60 €', ['100 % → 60 €', '1 % → 60 : 100 = 0,60 €', '15 % → 0,60 · 15 = <b>9 €</b>']) + SO(['Das Ganze durch 100 teilen.', 'Mal den Prozentsatz.', 'Prüfen: Unter 100 % muss weniger herauskommen als das Ganze.']) + trick('Schnell im Kopf: 10 % = : 10 · 50 % = die Hälfte · 25 % = ein Viertel · 5 % = die Hälfte von 10 %.') + soTest('Berechne den Prozentwert.', '', '30 % von 80 €', '80 : 100 · 30 = <b>24 €</b>'), aufgaben: ['wert', 'wert'] },
    { t: 'Wie viel Prozent sind das?', kurz: 'Prozentsatz gesucht: <b>Teil : Ganzes · 100</b>.',
      html: () => lead('Teil geteilt durch Ganzes. Das ist der Anteil als Dezimalzahl.') + BSP('12 von 48 Losen gewinnen', ['12 : 48 = 0,25', '0,25 · 100 = <b>25 %</b>']) + achtung('Der <b>Teil</b> steht vorn. 48 : 12 = 4 wäre falsch herum.') + soTest('Berechne den Prozentsatz.', '', '18 € von 60 €', '18 : 60 · 100 = <b>30 %</b>'), aufgaben: ['satz', 'satz'] },
    { t: 'Das Ganze finden', kurz: 'Grundwert gesucht: <b>Teil : Prozentsatz · 100</b>.',
      html: () => lead('Du kennst nur den Teil. Geh zurück auf 1 % und dann hoch auf 100 %.') + BSP('20 % sind 12 €', ['20 % → 12 €', '1 % → 12 : 20 = 0,60 €', '100 % → 0,60 · 100 = <b>60 €</b>']) + SO(['Teil durch den Prozentsatz teilen: Das ist 1 %.', 'Mal 100.', 'Prüfen: Das Ganze muss größer sein als der Teil.']) + soTest('Berechne den Grundwert.', '', '25 % sind 9 kg', '9 : 25 · 100 = <b>36 kg</b>'), aufgaben: ['grund', 'grund'] },
    { t: 'Rabatt und Aufschlag', kurz: '20 % Rabatt: Du zahlst noch <b>80 %</b>. 20 % Aufschlag: Du zahlst <b>120 %</b>.',
      html: () => lead('Im Laden sparst du einen Schritt, wenn du gleich fragst: Wie viel Prozent zahle ich noch?') + BSP('80 € mit 20 % Rabatt', ['Ich zahle 100 % − 20 % = 80 %', '80 € · 0,8 = <b>64 €</b>']) + achtung('Erst 20 % Rabatt und dann nochmal 10 % sind <b>nicht</b> 30 %. Die 10 % gehen vom neuen Preis ab.') + soTest('Berechne den neuen Preis.', '', '50 € mit 10 % Aufschlag', '50 · 1,1 = <b>55 €</b>'), aufgaben: ['rabatt', 'rabatt', 'doppelt'] },
  ],
  karten: {
    was: { t: 'Was ist gesucht?', gen: () => { const { p, g, w } = drei(), [f, a] = zufall(SACH)(p, g, w); return W('<b>' + f + '</b><br>Was ist gesucht?', NAME[a], [], a === 'w' ? 'Das Ganze (' + g + ') und die ' + p + ' % kennst du. Gesucht ist der Teil.' : a === 'p' ? 'Das Ganze (' + g + ') und den Teil (' + zahl(w) + ') kennst du. Gesucht sind die Prozent.' : 'Den Teil (' + zahl(w) + ') und die ' + p + ' % kennst du. Gesucht ist das Ganze.', { optionen: Object.values(NAME) }); } },
    wert: { t: 'Prozentwert', gen: (b) => { const { p, g, w } = drei(), why = g + ' : 100 · ' + p + ' = <b>' + zahl(w) + ' €</b>', f = 'Wie viel sind ' + B(p + ' % von ' + g + ' €'); return b === 0 ? W(f, zahl(w) + ' €', nahe(w, [r2(g - w), r2(w / 10), p]).map((x) => x + ' €'), why) : TZ(f, w, why, { nach: '€' }); } },
    satz: { t: 'Prozentsatz', gen: (b) => { const { p, g, w } = drei(), why = zahl(w) + ' : ' + g + ' = ' + zahl(p / 100) + ' → <b>' + p + ' %</b>', f = 'Wie viel Prozent sind ' + B(zahl(w) + ' € von ' + g + ' €'); return b === 0 ? W(f, p + ' %', nahe(p, [100 - p, w, p / 5]).map((x) => x + ' %'), why) : TZ(f, p, why, { nach: '%' }); } },
    grund: { t: 'Grundwert', gen: (b) => { const { p, g, w } = drei(), why = zahl(w) + ' : ' + p + ' · 100 = <b>' + g + ' €</b>', f = B(p + ' % sind ' + zahl(w) + ' €') + 'Wie groß ist das Ganze?'; return b === 0 ? W(f, g + ' €', nahe(g, [r2(w * p), r2(w * 100), g + 100, g / 2]).map((x) => x + ' €'), why) : TZ(f, g, why, { nach: '€' }); } },
    rabatt: { t: 'Neuer Preis', gen: (b) => { const { p, g, w } = drei(), auf = Math.random() < 0.3 && p <= 30, r = r2(auf ? g + w : g - w), why = 'Du zahlst ' + (auf ? 100 + p : 100 - p) + ' %: ' + g + ' · ' + zahl((auf ? 100 + p : 100 - p) / 100) + ' = <b>' + zahl(r) + ' €</b>', f = 'Preis: ' + B(g + ' €') + p + ' % ' + (auf ? 'Aufschlag' : 'Rabatt') + '. Neuer Preis?'; return b === 0 ? W(f, zahl(r) + ' €', nahe(r, [w, g - p, r2(auf ? g - w : g + w)].filter((x) => x > 0)).map((x) => x + ' €'), why) : TZ(f, r, why, { nach: '€', consigne: ['Berechne den neuen Preis.'] }); } },
    doppelt: { t: 'Rabatt auf Rabatt', gen: () => { const g = ganz(1, 5) * 100, p = zufall([10, 20, 50]), q = zufall([10, 20]), n = g * (100 - p) / 100, r = n * (100 - q) / 100; return W('Eine Jacke kostet ' + g + ' €. Erst ' + p + ' % Rabatt, an der Kasse nochmal ' + q + ' %. Was zahlst du?', zahl(r) + ' €', [zahl(g * (100 - p - q) / 100) + ' €', zahl(n) + ' €', zahl(g - p - q) + ' €'], g + ' € − ' + p + ' % = ' + zahl(n) + ' €. Davon ' + q + ' % weg: <b>' + zahl(r) + ' €</b>. Die zweiten Prozente gehen vom <b>neuen</b> Preis ab.'); } },
  },
  test: () => [['was', 1], ['wert', 2], ['satz', 2], ['grund', 2], ['rabatt', 2], ['doppelt', 1]],
  spiel: { t: 'Schnäppchen-Check', sy: '🏷️', was: 'Rabatt oder Aufschlag? Finde schnell den neuen Preis.', karten: ['rabatt', 'wert'] },
};
export default {
  code: 'TEST-MA6E', fach: 'ma', nr: 16, klasse: '6e', titel: 'Prozente, Terme, Körper', thema: 'Brüche, Prozentrechnung, Dreisatz, Rechnen mit Vorzeichen, ausmultiplizieren und ausklammern, Volumen', a1: '#c07a1f', a2: '#ffd78a', sprache: 'de',
  etappen: [nimm(MA8, 'brueche', 1), E2, nimm(MA5, 'dreisatz', 3), nimm(MA6, 'maldurch', 4), nimm(MA9, 'klammer', 5), nimm(MA7, 'koerper', 6)],
  fragen: ['Wo begegnen dir Prozente außerhalb der Schule?', 'Welcher Teil sitzt noch nicht – und wann übst du ihn?'],
  belohnung: ['Stirnband „6e“', { art: 'kopf', sy: '💯', wert: 'stirnband', farbe: '#b8791f' }],
};
