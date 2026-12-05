// Funkenreich: Gegenstände (Waffen, Rüstungen) und die Werte des Helden (Schaden, Tempo, Leben …).
import { KLASSEN, WAFFEN, RUESTUNGEN, SELTENHEIT, ZUEGE, KARTEN, HELD, MONSTER, GRUPPEN, ATTRIBUTE, ATT_WIRKUNG, TREFFER_GRUND, AUSWEICHEN_MAX, TASCHE_GRUND, GEG_ATT, STUFE2, gegAttMenge, gegLevel, grundSchaden, ruestungWert, ruestungLeben, verkaufWert } from './daten.js';
import { wirkung } from './kompass.js';

let naechsteId = 1;
export function setzeNaechsteId(n) { naechsteId = Math.max(naechsteId, n); }

// typ: 'waffe' | 'ruestung' · klasse · t = Stufe · sel = Seltenheit 0–3
export function neuerGegenstand(typ, klasse, t, sel, R) {
  const liste = typ === 'waffe' ? WAFFEN[klasse] : RUESTUNGEN[klasse];
  t = Math.max(1, Math.min(liste.length, t));
  const g = { id: naechsteId++, typ, klasse, t, sel: sel || 0, plus: 0, karten: [], zug: null, att: {}, lv: gegLevel(typ, t) };
  if (g.sel >= 1 && R) g.zug = R.wahl(Object.keys(ZUEGE));
  // Eigenschafts-Boni: gewöhnlich 1, selten 2, episch 3, legendär 4 (bevorzugt die passenden der Klasse)
  const bev = (GEG_ATT[klasse] || GEG_ATT.neuling)[typ], alle = Object.keys(ATTRIBUTE);
  const n = Math.min(4, g.sel + 1);
  for (let i = 0; i < n; i++) {
    const a = i < bev.length && (!R || R.next() < 0.8) ? bev[i] : alle[Math.floor((R ? R.next() : 0.5) * alle.length)];
    g.att[a] = (g.att[a] || 0) + Math.max(1, Math.round(gegAttMenge(t, g.sel) * (i === 0 ? 1 : 0.6)));
  }
  return g;
}
export const eintrag = (g) => (g.typ === 'waffe' ? WAFFEN : RUESTUNGEN)[g.klasse][g.t - 1];
export const gegName = (g) => eintrag(g)[0] + (g.plus ? ' +' + g.plus : '');
export const gegBild = (g) => eintrag(g)[2];
export const gegHand = (g) => eintrag(g)[1];
export const gegFarbe = (g) => SELTENHEIT[g.sel].farbe;
export const gegPreis = (g) => verkaufWert(g.t, g.sel, g.plus);

export function waffenSchaden(g) {
  const [a, b] = grundSchaden(g.t), m = SELTENHEIT[g.sel].mal * (1 + 0.1 * g.plus);
  return [Math.round(a * m), Math.round(b * m)];
}
export function ruestungWerte(g) {
  if (!g) return { r: 0, leben: 0 };
  const m = SELTENHEIT[g.sel].mal;
  return { r: Math.round(ruestungWert(g.t) * m * (1 + 0.1 * g.plus)), leben: Math.round(ruestungLeben(g.t) * m) };
}
// Kann der Held das tragen? (Klasse und Level)
export const passt = (held, g) => g.klasse === held.klasse && held.level >= (g.lv || 1);
export const warumNicht = (held, g) => (g.klasse !== held.klasse ? 'Nur für ' + KLASSEN[g.klasse].name + (held.klasse === 'neuling' ? '. Wähle zuerst deine Klasse.' : '.') : held.level < (g.lv || 1) ? 'Ab Level ' + g.lv + '.' : '');

// Karten: Name und Text aus dem Monster und der Wirkung
const P = (x) => Math.round(x * 100) + ' %';
const WTEXT = { schaden: (v) => '+' + P(v) + ' Schaden', krit: (v) => '+' + P(v) + ' kritische Treffer', kritSchaden: (v) => '+' + P(v) + ' Krit-Schaden', takt: (v) => '+' + P(v) + ' Angriffstempo',
  tempo: (v) => '+' + P(v) + ' Lauftempo', leben: (v) => '+' + v + ' Leben', ruestung: (v) => '+' + v + ' Rüstung', gold: (v) => '+' + P(v) + ' Gold', lade: (v) => 'Fähigkeiten ' + P(v) + ' schneller' };
export const karteName = (id) => (MONSTER[id] ? MONSTER[id].name : id) + '-Karte';
export function karteText(id) {
  const c = KARTEN[id]; if (!c) return '';
  const t = [];
  if (c.w) for (const n in c.w) t.push(WTEXT[n] ? WTEXT[n](c.w[n]) : '+' + c.w[n] + ' ' + ATTRIBUTE[n].name);
  if (c.gegen) for (const g in c.gegen) t.push('+' + P(c.gegen[g]) + ' Schaden gegen ' + GRUPPEN[g]);
  if (c.zug) t.push(ZUEGE[c.zug].name + ': ' + ZUEGE[c.zug].text);
  return t.join(', ');
}
export const attText = (att) => Object.keys(att || {}).map((a) => '+' + att[a] + ' ' + ATTRIBUTE[a].name).join(', ');

const LEIH = {};
export function leihWaffe(klasse) { return LEIH[klasse] || (LEIH[klasse] = { id: -1, typ: 'waffe', klasse, t: 1, sel: 0, plus: 0, karten: [], zug: null, leih: true }); }

// Alle Werte des Helden. Schreibt in w (wiederverwendet).
const kart = { schaden: 0, krit: 0, kritSchaden: 0, takt: 0, tempo: 0, leben: 0, ruestung: 0, gold: 0, lade: 0 };
const ATT_NAMEN = Object.keys(ATTRIBUTE);
export function berechneWerte(held, kompass, w) {
  w = w || { kw: {}, zuege: new Set(), att: {}, attBonus: {}, gegen: {} };
  const kKlasse = held.leihKlasse || held.klasse, kl = KLASSEN[kKlasse];
  const waffe = held.leihKlasse ? leihWaffe(held.leihKlasse) : held.waffe;
  for (const n in kart) kart[n] = 0;
  for (const a of ATT_NAMEN) w.attBonus[a] = 0;
  for (const g in w.gegen) w.gegen[g] = 0;
  const zuege = w.zuege; zuege.clear();
  for (const g of [held.waffe, held.ruestung]) {
    if (!g) continue;
    if (g.zug) zuege.add(g.zug);
    if (g.att) for (const a in g.att) w.attBonus[a] += g.att[a];
    for (const id of g.karten) {
      const c = KARTEN[id]; if (!c) continue;
      if (c.zug) zuege.add(c.zug);
      if (c.w) for (const n in c.w) { if (n in kart) kart[n] += c.w[n]; else w.attBonus[n] += c.w[n]; }
      if (c.gegen) for (const gr in c.gegen) w.gegen[gr] = (w.gegen[gr] || 0) + c.gegen[gr];
    }
  }
  const basis = held.att || {};
  for (const a of ATT_NAMEN) w.att[a] = (basis[a] || 5) + w.attBonus[a];
  const A = w.att, AW = ATT_WIRKUNG;
  const kw = wirkung(kompass, held.klasse, zuege, w.kw);
  const [a, b] = waffe ? waffenSchaden(waffe) : [1, 2];
  const lf = 1 + 0.07 * (held.level - 1);
  // Eigenschaft für den Schaden: Nahkampf Kraft, Bogen Geschick, Zauber Geist
  const attF = !kl.fern ? 1 + AW.kraft.nahSchaden * A.kraft : kl.geschoss === 'pfeil' ? 1 + AW.geschick.fernSchaden * A.geschick : 1 + AW.geist.zauberSchaden * A.geist;
  const stufe2 = held.stufe >= 2 && STUFE2[held.klasse] ? STUFE2[held.klasse].bonus : 0;
  const f = lf * kl.schadenMal * (1 + kart.schaden + stufe2) * attF;
  w.klasse = kKlasse; w.fern = kl.fern; w.geschoss = kl.geschoss; w.reichweite = kl.reichweite;
  w.attFaktor = attF;
  w.basisMin = a * f; w.basisMax = b * f;
  w.min = Math.max(1, Math.round(a * f * (1 + kw.schaden))); w.max = Math.max(w.min, Math.round(b * f * (1 + kw.schaden)));
  w.kompassSchaden = kw.schaden;
  w.angriffe = (1 / kl.takt) * (1 + kw.takt + kart.takt) * (1 + AW.gewandtheit.takt * A.gewandtheit);
  w.krit = Math.max(0, (HELD.krit + kart.krit + kw.krit + AW.glueck.krit * A.glueck) * (1 + kw.konz));
  w.kritMal = HELD.kritMal * (1 + kw.kritSchaden) + kart.kritSchaden;
  w.treffer = Math.min(1, TREFFER_GRUND + AW.geschick.treffer * A.geschick);
  w.ausweichen = Math.min(AUSWEICHEN_MAX, AW.gewandtheit.ausweichen * A.gewandtheit);
  const rw = ruestungWerte(held.ruestung);
  const basisKl = KLASSEN[held.klasse];
  w.leben = Math.round(basisKl.leben[0] + basisKl.leben[1] * (held.level - 1) + rw.leben + kart.leben + AW.ausdauer.leben * A.ausdauer);
  w.ruestung = rw.r + kart.ruestung + AW.ausdauer.ruestung * A.ausdauer;
  w.schutz = w.ruestung / (w.ruestung + 50);
  w.abwehr = kw.abwehr;
  w.tempo = basisKl.tempo * (1 + kw.tempo + kart.tempo);
  w.lade = Math.max(0.3, (1 + kw.lade + kart.lade + AW.geist.lade * A.geist) * (1 + kw.konz));
  w.ep = kw.ep; w.gold = kart.gold; w.heil = kw.heil; w.rast = kw.rast;
  w.beute = 1 + AW.glueck.beute * A.glueck;
  w.plaetze = Math.min(40, TASCHE_GRUND + AW.kraft.plaetze * A.kraft);
  w.dps = ((w.min + w.max) / 2) * w.angriffe * (1 + w.krit * (w.kritMal - 1)) * w.treffer;
  return w;
}

// Beschreibung eines Gegenstands für das Inventar (Zeilen)
export function gegZeilen(g, held) {
  const z = [];
  if (g.typ === 'waffe') { const [a, b] = waffenSchaden(g); z.push('Schaden ' + a + '–' + b); }
  else { const r = ruestungWerte(g); z.push('Rüstung ' + r.r + ' · Leben +' + r.leben); }
  z.push(SELTENHEIT[g.sel].name + ' · Stufe ' + g.t + (SELTENHEIT[g.sel].plaetze ? ' · Kartenplätze ' + g.karten.length + '/' + SELTENHEIT[g.sel].plaetze : ''));
  if (g.att && Object.keys(g.att).length) z.push(attText(g.att));
  if (g.zug) z.push('Wesenszug ' + ZUEGE[g.zug].name + ': ' + ZUEGE[g.zug].text);
  for (const c of g.karten) z.push(karteName(c) + ': ' + karteText(c));
  if (g.lv > 1) z.push('Ab Level ' + g.lv);
  if (held) { const w = warumNicht(held, g); if (w) z.push(w); }
  return z;
}
