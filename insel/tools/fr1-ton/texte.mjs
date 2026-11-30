// Alle französischen Sätze, die TEST-FR1 vorliest (🔊), für die Aufnahmen sammeln.
// Aufruf: node tools/fr1-ton/texte.mjs > tools/fr1-ton/texte.json
import { testFr1Spiel, saetzeZumVorlesen } from '../../src/lycee/kurs/fr1.js';
import * as D from '../../src/lycee/kurs/fr1-daten.js';

const stand = {};
const R = new Proxy({}, { get: () => () => {} });
const { _test: T } = testFr1Spiel({ R, stand, sichern: () => {}, fertig: () => {} });
const roh = new Set();
const hoerAus = (html) => { for (const m of String(html || '').matchAll(/data-hoer="([^"]*)"/g)) roh.add(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); };
const ausAufgabe = (A) => {
  if (!A) return;
  if (A.hoer) roh.add(A.hoer.replace(/ ?…$/, ''));
  // wie in stelle() (fr1.js): die Lösung wird für „…“ eingesetzt
  const muster = A.muster || (Array.isArray(A.richtig) ? (A.typ === 'zwei' ? A.richtig.join(' à ') : A.richtig.join(', ')) : A.richtig) || (A.loesungen || [])[0] || '';
  if (A.hoerNach || A.hoer) roh.add((A.hoerNach || A.hoer).replace(/…/g, muster));
  if (A.T && A.T.saetze) roh.add(A.T.saetze.join(' '));
  hoerAus(A.frage);
};
for (let runde = 0; runde < 400; runde++) {
  for (const k of T.KARTEN) {
    stand.k[k.id] = { b: runde % 4, r: 0, f: 0 };
    try { ausAufgabe(T.aufgabeFuer(k.id)); } catch (e) { /* Karte ohne Aufgabe */ }
  }
  try { for (const A of T.probeBauen().flatMap((t) => t.aufgaben || t)) ausAufgabe(A); } catch (e) { /* egal */ }
}
for (const f of Object.values(T.ERKLAERUNG)) hoerAus(f());
for (const L of Object.values(T.LEKTION)) for (const b of L) hoerAus(b.html());   // ① Lernen: Regel für Regel
for (const [h, m] of D.UHRZEITEN) roh.add('Il est ' + D.heureTexte(h, m)[0]);
for (const f of D.TEXT_BAU) { if (f.wahl) for (const w of f.wahl) roh.add(f.vor + ' ' + w + (f.nach === '.' ? '.' : ' ' + f.nach)); else roh.add(f.vor); }
const saetze = new Set();
for (const t of roh) for (const s of saetzeZumVorlesen(t)) saetze.add(s);
console.log(JSON.stringify([...saetze].sort(), null, 1));
