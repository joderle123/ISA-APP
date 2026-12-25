// Pläne für „Bau nach Ansage“: Aus derselben dreistelligen Zahl entsteht auf jedem Gerät derselbe Plan. Ohne DOM (tests/lycee-ansage.mjs).
export const FORMEN = ['kreis', 'quadrat', 'dreieck', 'stern', 'pfeil'], FARBEN = ['rot', 'blau', 'gelb', 'gruen'];
export const STUFE = { 1: { n: 4, teile: 4, hilfe: true, formen: 4 }, 2: { n: 4, teile: 6, hilfe: false, formen: 4 }, 3: { n: 5, teile: 8, hilfe: false, formen: 5 } };
const zufall = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const gueltig = (code) => /^[123]\d\d$/.test(code);
// → { n, hilfe, felder: { 'zeile,spalte': 'form farbe drehung' } }
export function plan(code) {
  const S = STUFE[code[0]], r = zufall(+code * 7919 + 17), felder = {}; let versuch = 0, pfeile = 0;
  while (Object.keys(felder).length < S.teile && versuch++ < 500) {
    const k = Math.floor(r() * S.n) + ',' + Math.floor(r() * S.n); if (felder[k]) continue;
    const rest = S.teile - Object.keys(felder).length, form = S.formen === 5 && pfeile < 2 && rest <= 2 - pfeile ? 'pfeil' : FORMEN[Math.floor(r() * S.formen)], farbe = FARBEN[Math.floor(r() * 4)], teil = form + ' ' + farbe;
    if (Object.values(felder).filter((x) => x.startsWith(teil)).length > (S.teile > 6 ? 1 : 0)) continue;   // nicht mehrmals dasselbe Teil
    if (form === 'pfeil') pfeile++; felder[k] = teil + ' ' + (form === 'pfeil' ? Math.floor(r() * 4) : 0);
  }
  return { n: S.n, hilfe: S.hilfe, felder };
}
// Vergleich: richtige Felder, falsche (Teil liegt falsch oder ist falsch) und leere
export function vergleiche(soll, ist) {
  const gut = [], falsch = [], fehlt = [];
  for (const k of new Set([...Object.keys(soll), ...Object.keys(ist)])) { if (soll[k] && soll[k] === ist[k]) gut.push(k); else if (ist[k]) falsch.push(k); else fehlt.push(k); }
  return { gut, falsch, fehlt, alles: !falsch.length && !fehlt.length };
}
