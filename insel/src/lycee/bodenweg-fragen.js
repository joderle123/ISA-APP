// Fragen für „Boden weg!“: dieselben wie im Prüfungs-Training (pt-*.js, Stufe 0 = antippen) und in den Kompass-Heften.
// Nur kurze Fragen mit 2 bis 4 kurzen Antworten, damit man sie im Laufen lesen kann. Reine Funktionen (Tests).
import { PRUEFUNGEN, PT_FAECHER, PT_TECHNIK, TECHNIK_KLASSEN, ptCode } from './kurs/pruefung-daten.js';
import { KOMPASS_HEFTE } from './kurs/kompass-daten.js';
import { wissen } from './training/klasse.js';

export const roh = (h) => String(h == null ? '' : h).replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, '’').replace(/\s+/g, ' ').trim();
// Brüche, Bilder, Tabellen und Hörknöpfe brauchen Platz: solche Fragen bleiben im Prüfungs-Training
const schlicht = (h) => !(String(h).match(/<\/?([a-z0-9]+)([^>]*)>/gi) || []).some((t) => !/^<\/?(b|strong|i|em|br|small)\b/i.test(t) && !/^<span class="(pf-luecke|pf-leise)">$/i.test(t) && !/^<\/span>$/i.test(t));
const misch = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const FAECHER_BW = [...PT_FAECHER.map(([f, name, themen]) => ({ id: f, name, themen: themen.map((t, i) => ({ code: ptCode(f, i + 1), kurz: 'M' + (i + 1), t })).concat(PT_TECHNIK[f].map((t, i) => ({ code: ptCode(f, TECHNIK_KLASSEN[i]), kurz: TECHNIK_KLASSEN[i].toLowerCase(), t }))).filter((x) => PRUEFUNGEN[x.code]) })),
  { id: 'kp', name: '🧭 Kompass', themen: KOMPASS_HEFTE.map(([h, name]) => ({ code: 'KP' + h, kurz: '#' + h, t: name })) }];

function ausPt(code, n, da) {
  const d = PRUEFUNGEN[code], karten = []; if (!d) return [];
  for (const e of d.etappen) for (const [k, v] of Object.entries(e.karten || {})) karten.push({ k: e.id + ':' + k, gen: v.gen });
  const aus = []; let runde = 0;
  while (aus.length < n && runde++ < 6) for (const c of misch(karten)) {   // möglichst jede Karte einmal, dann von vorn
    if (aus.length >= n) break;
    for (let v = 0; v < 6; v++) {
      let A = null; try { A = c.gen(0); } catch (e) { continue; }
      if (!A || A.typ !== 'wahl' || A.mehrfach || A.bild || A.text || !Array.isArray(A.optionen) || !schlicht(A.frage) || !schlicht(A.optionen.join(' '))) continue;
      const frage = roh(A.frage), o = A.optionen.map(roh), r = o.indexOf(roh(A.richtig));
      if (r < 0 || frage.length > 95 || o.length < 2 || o.length > 4 || o.some((x) => !x || x.length > 30) || new Set(o).size !== o.length || da.has(frage)) continue;
      const kon = [].concat(A.consigne || []), mix = misch(o); da.add(frage);
      aus.push({ frage, hinweis: /\?/.test(frage) ? '' : roh(kon[kon.length - 1] || ''), antworten: mix, richtig: mix.indexOf(o[r]), warum: A.warum || '' }); break;
    }
  }
  return aus;
}
function ausKompass(heft, n, da) {
  const kurz = (t, a) => (f) => f.t.length <= t && f.antworten.length >= 2 && f.antworten.length <= 4 && f.antworten.every((x) => String(x).length <= a);
  const w = misch(wissen(heft)), k1 = w.filter(kurz(105, 34)), alle = k1.length >= n * 1.5 ? k1 : k1.concat(w.filter((f) => !k1.includes(f)).filter(kurz(150, 62)));   // längere nur, wenn es sonst zu wenige sind
  return alle.filter((f) => !da.has(f.t) && da.add(f.t)).slice(0, n).map((f) => ({ frage: roh(f.t), hinweis: f.art === 'faelle' ? '' : roh(f.kopf), antworten: f.antworten.map(roh), richtig: f.richtig, warum: f.x }));
}
export function fragenBW(code, n = 8) { const da = new Set(); return /^KP/.test(code) ? ausKompass(code.slice(2), n, da) : ausPt(code, n, da); }
// eigene Aufgaben der Lehrperson (lernen.js): nur, was auf Tafel und Schilder passt
const esc = (t) => String(t || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
export function ausPaket(paket, n = 8) { return misch((paket && paket.eigen && paket.aufgaben) || []).filter((a) => a.frage.length <= 150 && a.antworten.length >= 2 && a.antworten.length <= 4 && a.antworten.every((x) => x.length <= 62)).slice(0, n)
  .map((a) => { const m = misch(a.antworten.map((_, i) => i)); return { frage: a.frage, hinweis: '', antworten: m.map((i) => a.antworten[i]), richtig: m.indexOf(a.richtig), warum: esc(a.erklaerung) }; }); }
// Gedächtnis: Was beim ersten Versuch falsch war, kommt in der nächsten Runde wieder (höchstens drei), bis es sitzt
export function mitAlten(neu, alte, n = 8) { const a = misch(alte || []).slice(0, 3).map((f) => ({ ...nochmalBW(f), nochmal: false, alt: true })), f = neu.filter((x) => !a.some((y) => y.frage === x.frage)).slice(0, n - a.length); a.forEach((x, i) => f.splice(Math.min(f.length, 1 + i * 2), 0, x)); return f; }
export function meineFragen(wieder, n = 8) { return misch(Object.entries(wieder || {}).flatMap(([von, l]) => l.map((f) => ({ ...f, von })))).slice(0, n).map((f) => ({ ...nochmalBW(f), nochmal: false, alt: true })); }
export function merkeAlte(liste, runde) { let l = (liste || []).slice(); for (const { f, ok } of runde) { l = l.filter((x) => x.frage !== f.frage); if (!ok) l.push({ frage: f.frage, hinweis: f.hinweis, antworten: f.antworten, richtig: f.richtig, warum: f.warum }); } return l.slice(-12); }
// dieselbe Frage noch einmal, Antworten neu gemischt
export function nochmalBW(f) { const m = f.antworten.length === 2 ? f.antworten.slice() : misch(f.antworten); return { ...f, antworten: m, richtig: m.indexOf(f.antworten[f.richtig]), nochmal: true }; }
// Zeit zum Lesen, Denken und Hinlaufen
export const zeitBW = (f, leicht) => Math.round(Math.max(11, Math.min(32, 7 + (f.frage.length + f.hinweis.length + f.antworten.join('').length) / 11)) * (leicht ? 1.5 : 1));
