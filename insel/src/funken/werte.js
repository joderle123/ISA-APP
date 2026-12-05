// Funkenreich: Gegenstände (Waffen, Rüstungen) und die Werte des Helden (Schaden, Tempo, Leben …).
import { KLASSEN, WAFFEN, RUESTUNGEN, SELTENHEIT, ZUEGE, KARTEN, HELD, MONSTER, GRUPPEN, ATTRIBUTE, ATT_WIRKUNG, TREFFER_GRUND, AUSWEICHEN_MAX, TASCHE_GRUND, GEG_ATT, STUFE2, gegAttMenge, gegLevel, grundSchaden, ruestungWert, ruestungLeben, verkaufWert } from './daten.js';
import { wirkung } from './kompass.js';
import { TEILE, TEIL_WERTE, SETS, PLAETZE, PLATZ_NAME } from './inhalt/gegenstaende.js';
import { FERTIGKEITEN } from './inhalt/fertigkeiten.js';
const NEU = ['nebenhand', 'kopf', 'umhang', 'schuhe', 'ring', 'amulett'];
const teilListe = (typ, klasse) => { const T = TEILE[typ]; return T.alle || T[klasse] || T.krieger; };
// Stufe eines neuen Teils nach Monster-Level (Listen sind kürzer als bei Waffen)
export function teilStufe(typ, klasse, l) { if (typ === 'waffe') return Math.max(1, Math.min(8, 1 + Math.floor((l - 1) / 2))); if (typ === 'ruestung') return Math.max(1, Math.min(6, 1 + Math.floor((l - 1) / 2.6))); return Math.max(1, Math.min(teilListe(typ, klasse).length, 1 + Math.floor((l - 1) / 4))); }
// Grundwerte eines neuen Teils (ohne Eigenschaften): { ruestung, leben, block, schaden, krit, kritSchaden, lade, tempo, ausweichen } in % bzw. Punkten
export function teilWerte(g) {
  const T = TEIL_WERTE[g.typ]; if (!T) return {};
  const W = T.ruestung || T.leben || T.krit || T.tempo || T.ausweichen ? T : T[g.klasse] || {};
  const m = SELTENHEIT[g.sel].mal * (1 + 0.06 * (g.plus || 0)), out = {};
  for (const n in W) out[n] = Math.round((W[n][0] + W[n][1] * g.t) * m * 10) / 10;
  return out;
}

let naechsteId = 1;
export function setzeNaechsteId(n) { naechsteId = Math.max(naechsteId, n); }

// typ: 'waffe' | 'ruestung' · klasse · t = Stufe · sel = Seltenheit 0–3
export function neuerGegenstand(typ, klasse, t, sel, R) {
  const fuer = klasse;
  if (NEU.indexOf(typ) >= 0 && TEILE[typ].alle) klasse = 'alle';
  if (NEU.indexOf(typ) >= 0 && klasse === 'neuling') klasse = 'krieger';
  const liste = typ === 'waffe' ? WAFFEN[klasse] : typ === 'ruestung' ? RUESTUNGEN[klasse] : teilListe(typ, klasse);
  t = Math.max(1, Math.min(liste.length, t));
  const g = { id: naechsteId++, typ, klasse, t, sel: sel || 0, plus: 0, karten: [], zug: null, att: {}, lv: NEU.indexOf(typ) >= 0 ? Math.max(1, (t - 1) * 4) : gegLevel(typ, t) };
  if (g.sel >= 1 && R) g.zug = R.wahl(Object.keys(ZUEGE));
  // Eigenschafts-Boni: gewöhnlich 1, selten 2, episch 3, legendär 4 (bevorzugt die passenden der Klasse)
  const bev = (GEG_ATT[klasse] || GEG_ATT[fuer] || GEG_ATT.neuling)[typ === 'waffe' || typ === 'nebenhand' || typ === 'ring' ? 'waffe' : 'ruestung'], alle = Object.keys(ATTRIBUTE);
  const n = Math.min(4, NEU.indexOf(typ) >= 0 ? g.sel : g.sel + 1);
  for (let i = 0; i < n; i++) {
    const a = i < bev.length && (!R || R.next() < 0.8) ? bev[i] : alle[Math.floor((R ? R.next() : 0.5) * alle.length)];
    g.att[a] = (g.att[a] || 0) + Math.max(1, Math.round(gegAttMenge(t, g.sel) * (i === 0 ? 1 : 0.6)));
  }
  return g;
}
export const eintrag = (g) => (g.typ === 'waffe' ? WAFFEN[g.klasse][g.t - 1] : g.typ === 'ruestung' ? RUESTUNGEN[g.klasse][g.t - 1] : teilListe(g.typ, g.klasse)[g.t - 1]);
export const gegName = (g) => (g.set && SETS[g.set] ? SETS[g.set].teile[g.typ] : eintrag(g)[0]) + (g.plus ? ' +' + g.plus : '');
export const gegBild = (g) => (NEU.indexOf(g.typ) >= 0 ? eintrag(g)[1] : eintrag(g)[2]);
export { PLAETZE, PLATZ_NAME, SETS };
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
export const passt = (held, g) => (g.klasse === held.klasse || (g.klasse === 'alle' && held.klasse !== 'neuling')) && held.level >= (g.lv || 1);
export const warumNicht = (held, g) => (g.klasse === 'alle' && held.klasse === 'neuling' ? 'Erst mit deiner Klasse.' : g.klasse !== held.klasse && g.klasse !== 'alle' ? 'Nur für ' + KLASSEN[g.klasse].name + (held.klasse === 'neuling' ? '. Wähle zuerst deine Klasse.' : '.') : held.level < (g.lv || 1) ? 'Ab Level ' + g.lv + '.' : '');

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
const TW = { ruestung: 'Rüstung', leben: 'Leben', block: '% Block', schaden: '% Schaden', krit: '% kritische Treffer', kritSchaden: '% Krit-Schaden', lade: '% schnelleres Laden', tempo: '% Lauftempo', ausweichen: '% Ausweichen' };
export function teilText(g) { const tw = teilWerte(g); return Object.keys(tw).map((n) => '+' + String(tw[n]).replace('.', ',') + (TW[n].charAt(0) === '%' ? ' ' + TW[n] : ' ' + TW[n])).join(' · ').replace(/\+(\S+) % /g, '+$1 % '); }
export const attText = (att) => Object.keys(att || {}).map((a) => '+' + att[a] + ' ' + ATTRIBUTE[a].name).join(', ');

const LEIH = {};
export function leihWaffe(klasse) { return LEIH[klasse] || (LEIH[klasse] = { id: -1, typ: 'waffe', klasse, t: 1, sel: 0, plus: 0, karten: [], zug: null, leih: true }); }

// Alle Werte des Helden. Schreibt in w (wiederverwendet).
const kart = { schaden: 0, krit: 0, kritSchaden: 0, takt: 0, tempo: 0, leben: 0, ruestung: 0, gold: 0, lade: 0, ausweichen: 0, block: 0, nah: 0, lebenP: 0, ruestungP: 0, weite: 0, fokusHeil: 0 };
// Set-Teile zählen und Boni sammeln: { id: n }
export function setZahl(held) { const z = {}; for (const n of PLAETZE) { const g = held[n]; if (g && g.set) z[g.set] = (z[g.set] || 0) + 1; } return z; }
// Text eines Bonus (für Sets)
export function bonusText(b) {
  const t = [];
  for (const n in b) { if (n === 'gegen') { for (const gr in b.gegen) t.push('+' + P(b.gegen[gr]) + ' Schaden gegen ' + GRUPPEN[gr]); continue; } t.push(WTEXT[n] ? WTEXT[n](b[n]) : n === 'ausweichen' ? '+' + P(b[n]) + ' Ausweichen' : ATTRIBUTE[n] ? '+' + b[n] + ' ' + ATTRIBUTE[n].name : ''); }
  return t.filter(Boolean).join(', ');
}
const ATT_NAMEN = Object.keys(ATTRIBUTE);
export function berechneWerte(held, kompass, w) {
  w = w || { kw: {}, zuege: new Set(), att: {}, attBonus: {}, gegen: {} };
  const kKlasse = held.leihKlasse || held.klasse, kl = KLASSEN[kKlasse];
  const waffe = held.leihKlasse ? leihWaffe(held.leihKlasse) : held.waffe;
  for (const n in kart) kart[n] = 0;
  for (const a of ATT_NAMEN) w.attBonus[a] = 0;
  for (const g in w.gegen) w.gegen[g] = 0;
  const zuege = w.zuege; zuege.clear();
  for (const pl of PLAETZE) {
    const g = held[pl];
    if (!g) continue;
    if (NEU.indexOf(pl) >= 0) {   // Grundwerte der neuen Teile
      const tw = teilWerte(g);
      if (tw.ruestung) kart.ruestung += tw.ruestung; if (tw.leben) kart.leben += tw.leben; if (tw.block) kart.block += tw.block / 100;
      if (tw.schaden) kart.schaden += tw.schaden / 100; if (tw.krit) kart.krit += tw.krit / 100; if (tw.kritSchaden) kart.kritSchaden += tw.kritSchaden / 100;
      if (tw.lade) kart.lade += tw.lade / 100; if (tw.tempo) kart.tempo += tw.tempo / 100; if (tw.ausweichen) kart.ausweichen += tw.ausweichen / 100;
    }
    if (g.zug) zuege.add(g.zug);
    if (g.att) for (const a in g.att) w.attBonus[a] += g.att[a];
    for (const id of g.karten) {
      const c = KARTEN[id]; if (!c) continue;
      if (c.zug) zuege.add(c.zug);
      if (c.w) for (const n in c.w) { if (n in kart) kart[n] += c.w[n]; else w.attBonus[n] += c.w[n]; }
      if (c.gegen) for (const gr in c.gegen) w.gegen[gr] = (w.gegen[gr] || 0) + c.gegen[gr];
    }
  }
  // Set-Boni
  const sz = setZahl(held);
  for (const id in sz) { const st = SETS[id]; if (!st) continue; for (const n in st.boni) if (sz[id] >= +n) { const b = st.boni[n]; for (const k in b) { if (k === 'gegen') { for (const gr in b.gegen) w.gegen[gr] = (w.gegen[gr] || 0) + b.gegen[gr]; } else if (k in kart) kart[k] += b[k]; else if (k in w.attBonus) w.attBonus[k] += b[k]; } } }
  w.sets = sz;
  // Fertigkeiten (dauerhaft)
  const fe = held.fert || {};
  for (const id in fe) {
    const f = FERTIGKEITEN[id], s = fe[id]; if (!f || f.art !== 'passiv' || !s || f.klasse !== held.klasse) continue;
    const v = (n) => f.werte[n][Math.min(5, s) - 1];
    if (id === 'klingenkunst') { kart.nah += v('nah') / 100; kart.krit += v('krit') / 100; }
    if (id === 'eisenhaut') { kart.ruestungP += v('ruestung') / 100; kart.lebenP += v('leben') / 100; }
    if (id === 'adlerauge') { kart.krit += v('krit') / 100; kart.weite += v('weite'); }
    if (id === 'leichtfuss') { kart.tempo += v('tempo') / 100; kart.ausweichen += v('ausweichen') / 100; }
    if (id === 'weisheit') { kart.nah += v('zauber') / 100; kart.lade += v('lade') / 100; }
    if (id === 'stillequelle') { kart.fokusHeil += v('heil') / 100; kart.kritSchaden += v('kritSchaden') / 100; }
  }
  // Stärkungen (Kampfschrei) und Segen des Schreins
  const buff = (held.buffs && held.buffs.schaden && held.buffs.schaden.w) || 0, segen = held.segen > 0 ? 0.05 : 0;
  const basis = held.att || {};
  for (const a of ATT_NAMEN) w.att[a] = (basis[a] || 5) + w.attBonus[a];
  const A = w.att, AW = ATT_WIRKUNG;
  const kw = wirkung(kompass, held.klasse, zuege, w.kw);
  const [a, b] = waffe ? waffenSchaden(waffe) : [1, 2];
  const lf = 1 + 0.07 * (held.level - 1);
  // Eigenschaft für den Schaden: Nahkampf Kraft, Bogen Geschick, Zauber Geist
  const attF = !kl.fern ? 1 + AW.kraft.nahSchaden * A.kraft : kl.geschoss === 'pfeil' ? 1 + AW.geschick.fernSchaden * A.geschick : 1 + AW.geist.zauberSchaden * A.geist;
  const stufe2 = held.stufe >= 2 && STUFE2[held.klasse] ? STUFE2[held.klasse].bonus : 0;
  const f = lf * kl.schadenMal * (1 + kart.schaden + stufe2 + kart.nah + buff + segen) * attF;
  w.klasse = kKlasse; w.fern = kl.fern; w.geschoss = kl.geschoss; w.reichweite = kl.reichweite + (kl.fern ? kart.weite : 0);
  w.attFaktor = attF;
  w.basisMin = a * f; w.basisMax = b * f;
  w.min = Math.max(1, Math.round(a * f * (1 + kw.schaden))); w.max = Math.max(w.min, Math.round(b * f * (1 + kw.schaden)));
  w.kompassSchaden = kw.schaden;
  w.angriffe = (1 / kl.takt) * (1 + kw.takt + kart.takt) * (1 + AW.gewandtheit.takt * A.gewandtheit);
  w.krit = Math.max(0, (HELD.krit + kart.krit + kw.krit + AW.glueck.krit * A.glueck) * (1 + kw.konz));
  w.kritMal = HELD.kritMal * (1 + kw.kritSchaden) + kart.kritSchaden;
  w.treffer = Math.min(1, TREFFER_GRUND + AW.geschick.treffer * A.geschick);
  w.ausweichen = Math.min(AUSWEICHEN_MAX, AW.gewandtheit.ausweichen * A.gewandtheit + kart.ausweichen);
  w.block = Math.min(0.5, kart.block); w.fokusHeil = kart.fokusHeil;
  const rw = ruestungWerte(held.ruestung);
  const basisKl = KLASSEN[held.klasse];
  w.leben = Math.round((basisKl.leben[0] + basisKl.leben[1] * (held.level - 1) + rw.leben + kart.leben + AW.ausdauer.leben * A.ausdauer) * (1 + kart.lebenP));
  w.ruestung = Math.round((rw.r + kart.ruestung + AW.ausdauer.ruestung * A.ausdauer) * (1 + kart.ruestungP));
  w.schutz = w.ruestung / (w.ruestung + 50);
  w.abwehr = kw.abwehr;
  w.tempo = basisKl.tempo * (1 + kw.tempo + kart.tempo);
  w.lade = Math.max(0.3, (1 + kw.lade + kart.lade + AW.geist.lade * A.geist) * (1 + kw.konz));
  w.ep = kw.ep + (held.segen > 0 ? 0.1 : 0); w.gold = kart.gold; w.heil = kw.heil; w.rast = kw.rast;
  w.beute = 1 + AW.glueck.beute * A.glueck;
  w.plaetze = Math.min(40, TASCHE_GRUND + AW.kraft.plaetze * A.kraft);
  w.dps = ((w.min + w.max) / 2) * w.angriffe * (1 + w.krit * (w.kritMal - 1)) * w.treffer;
  return w;
}

// Beschreibung eines Gegenstands für das Inventar (Zeilen)
export function gegZeilen(g, held) {
  const z = [];
  if (g.typ === 'waffe') { const [a, b] = waffenSchaden(g); z.push('Schaden ' + a + '–' + b); }
  else if (g.typ === 'ruestung') { const r = ruestungWerte(g); z.push('Rüstung ' + r.r + ' · Leben +' + r.leben); }
  else z.push(teilText(g));
  if (g.set && SETS[g.set]) { const st = SETS[g.set], n = held ? (setZahl(held)[g.set] || 0) : 0; z.push('Set „' + st.name + '“ (' + n + '/' + Object.keys(st.teile).length + '): ' + Object.keys(st.boni).map((k) => k + ' Teile: ' + bonusText(st.boni[k])).join(' · ')); }
  z.push(SELTENHEIT[g.sel].name + ' · Stufe ' + g.t + (SELTENHEIT[g.sel].plaetze ? ' · Kartenplätze ' + g.karten.length + '/' + SELTENHEIT[g.sel].plaetze : ''));
  if (g.att && Object.keys(g.att).length) z.push(attText(g.att));
  if (g.zug) z.push('Wesenszug ' + ZUEGE[g.zug].name + ': ' + ZUEGE[g.zug].text);
  for (const c of g.karten) z.push(karteName(c) + ': ' + karteText(c));
  if (g.lv > 1) z.push('Ab Level ' + g.lv);
  if (held) { const w = warumNicht(held, g); if (w) z.push(w); }
  return z;
}
