// TEST-FR1 „Prêt pour le test !“ – Prüfungs-Training Französisch, Modul 1 (Auftrag 30.11.2026).
// Für jemanden, der „zu Hause nicht lernen kann“: kurze Einheiten, sich selbst abfragen statt lesen, Fehler kommen wieder,
// und sichtbar machen, dass es wirkt (Prognose /60). Damit es Spaß macht: ein Boss („Le Test“, 60 PV), Combos, Sterne,
// drei Minispiele mit Rekorden (Tage-Sprint, Uhr stellen, Verb-Blitz) und Jetons für den Shop – nur für echtes Lernen.
// Aufbau wie der Test: Ex. 1 Les jours · Ex. 2 L’heure + Emploi du temps · Ex. 3 Être/avoir · Ex. 4 Aller · Ex. 5 Texte · Ex. 6 Production.
// Lernkarten mit Kästen 0–3: richtig → +1 (Kasten 3 „sicher“ erst an einem anderen Tag), falsch → −1 und gleich nochmal.
// Erst erkennen (antippen), dann bauen (Kacheln), dann selbst schreiben (wie im Test).
import { bossBild } from './boss.js';
import { esc, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, blattZeigen, BLATT_B, BLATT_H } from './rahmen.js';
import * as D from './fr1-daten.js';
import { FR1_TON } from './fr1-ton.js';   // Aufnahmen (tools/fr1-ton/aufnehmen.py)

const CODE = 'TEST-FR1';
const tagHeute = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const zufall = (a) => a[Math.floor(Math.random() * a.length)];
const mischen = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ohneAkzent = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
export const norm = (s) => String(s || '').toLowerCase().replace(/[’`´‘]/g, "'").replace(/\s*'\s*/g, "'").replace(/^\s*il est\s+/, '').replace(/[.!?;:]+\s*$/, '').replace(/\s*,\s*/g, ', ').replace(/\s+/g, ' ').trim();
const lose = (s) => ohneAkzent(norm(s)).replace(/-/g, ' ').replace(/,/g, '').replace(/\s+/g, ' ').trim();
// 'ok' · 'fast' (nur Akzent, Bindestrich, Komma, Groß-/Kleinschreibung) · 'falsch'
export function pruefe(eingabe, loesungen, { klein = false } = {}) {
  const e = norm(eingabe); if (!e) return { erg: 'falsch' };
  if (loesungen.map(norm).includes(e)) {
    if (klein && /^[A-ZÀ-Ý]/.test(String(eingabe).trim())) return { erg: 'fast', grund: 'Tage schreibt man auf Französisch klein.' };
    return { erg: 'ok' };
  }
  if (loesungen.some((l) => lose(l) === lose(e))) {
    const l = loesungen.find((x) => lose(x) === lose(e));
    return { erg: 'fast', grund: ohneAkzent(norm(l)) !== norm(l) && ohneAkzent(e) === e ? 'Achte auf die Akzente: <b>' + esc(l) + '</b>.' : 'Fast genau: <b>' + esc(l) + '</b>.' };
  }
  const plural = loesungen.find((l) => lose(l).replace(/heures?/g, 'heure') === lose(e).replace(/heures?/g, 'heure'));
  if (plural) return { erg: 'fast', grund: 'Ab zwei Uhr mit s: <b>heures</b> – nur <b>une heure</b> ohne s.' };
  return { erg: 'falsch' };
}
// kleiner Abstand zweier Sätze (für „Mein Text blind“)
function aehnlich(a, b) {
  a = lose(a); b = lose(b); if (!a || !b) return 0;
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - d[m][n] / Math.max(m, n);
}
// Vorlese-Text in Sätze teilen und vereinheitlichen – derselbe Schlüssel beim Aufnehmen (tools/fr1-ton) und beim Abspielen
export const tonSchluessel = (x) => String(x).normalize('NFC').replace(/'/g, '’').replace(/_{2,}/g, ' … ').replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').replace(/\s+/g, ' ').replace(/[\s.…]+$/, '').trim();
export function saetzeZumVorlesen(t) {
  return String(t).normalize('NFC').replace(/([.!?])\s+(?=[A-ZÀ-Ý«„])/g, '$1\u0000').split('\u0000').map(tonSchluessel)   // ohne Lookbehind (ältere iPads).filter((x) => x && /[a-zà-ÿ]/i.test(x));
}
export const tonName = (k) => { let h = 0x811c9dc5; for (const c of k) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
// Französisch vorlesen (eigene Stimme, fr-FR)
// Gerätestimme nur noch als Notlösung (z. B. für den eigenen Vornamen): beste französische Stimme, langsam
const frStimme = () => {
  const vs = (window.speechSynthesis.getVoices() || []).filter((x) => /^fr[-_]/i.test(x.lang || ''));
  return vs.find((x) => /^fr[-_]FR/i.test(x.lang) && x.localService) || vs.find((x) => /^fr[-_]FR/i.test(x.lang)) || vs[0] || null;
};
function geraet(t, token) {
  return new Promise((ok) => {
    try {
      const s = window.speechSynthesis; if (!s || !window.SpeechSynthesisUtterance || !t.trim()) { ok(); return; }
      const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; const v = frStimme(); if (v) u.voice = v; u.rate = 0.8;
      u.onend = u.onerror = () => ok(); if (token.aus) { ok(); return; } s.speak(u); setTimeout(ok, 8000);
    } catch (e) { ok(); }
  });
}
// Aufnahmen (tools/fr1-ton): ein gemeinsames Audio-Element – auf dem iPad gibt das erste Tippen den Ton frei
let tonEl = null, tonJetzt = { aus: true };
function spiele(b64, token) {
  return new Promise((ok) => {
    try {
      if (!tonEl) tonEl = new Audio();
      const fertig = () => { tonEl.onended = tonEl.onerror = null; ok(); };
      tonEl.onended = tonEl.onerror = fertig; tonEl.src = 'data:audio/mpeg;base64,' + b64;
      if (token.aus) { ok(); return; }
      const p = tonEl.play(); if (p && p.catch) p.catch(fertig);
    } catch (e) { ok(); }
  });
}
export function tonStopp() {
  tonJetzt.aus = true;
  try { if (tonEl) tonEl.pause(); } catch (e) { /* egal */ }
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* egal */ }
}
const TESTMODUS = typeof location !== 'undefined' && /[?&]test\b/.test(location.search);
// Satzanfänge mit Aufnahme, deren Rest die Person selbst schreibt („Je m’appelle …“)
const ANFAENGE = D.TEXT_BAU.filter((f) => !f.wahl).map((f) => f.vor);
// Französisch vorlesen: Satz für Satz die Aufnahme; fehlt eine, liest die Gerätestimme (fr-FR) diesen Satz
export function sprich(t) {
  tonStopp();
  const token = { aus: false }; tonJetzt = token;
  (async () => {
    for (const satz of saetzeZumVorlesen(t)) {
      if (token.aus) return;
      const b = FR1_TON[tonName(satz)];
      if (TESTMODUS) (window.__tonGespielt = window.__tonGespielt || []).push(b ? 'aufnahme' : 'geraet');
      if (b) { await spiele(b, token); continue; }
      const anf = ANFAENGE.find((a) => satz.startsWith(a) && FR1_TON[tonName(a)]);
      if (anf) { await spiele(FR1_TON[tonName(anf)], token); await geraet(satz.slice(anf.length), token); } else await geraet(satz, token);
    }
  })();
}
// Test (?test): jeder 🔊-Satz ohne Aufnahme wird gemerkt (window.__tonFehlt) – der Test verlangt, dass nichts fehlt
const hoer = (t) => {
  if (TESTMODUS) for (const x of saetzeZumVorlesen(t)) if (!FR1_TON[tonName(x)] && !ANFAENGE.some((a) => x.startsWith(a))) (window.__tonFehlt = window.__tonFehlt || []).push(x);
  return '<button type="button" class="pf-hoer" data-hoer="' + esc(t) + '" aria-label="Auf Französisch vorlesen">🔊</button>';
};

// ---------- Uhr ----------
export function uhrSvg(h, m, { px = 210, klasse = '' } = {}) {
  const pt = (a, r) => [100 + r * Math.sin(a * Math.PI / 180), 100 - r * Math.cos(a * Math.PI / 180)];
  let s = '<svg class="pf-uhr ' + klasse + '" viewBox="0 0 200 200" width="' + px + '" height="' + px + '" role="img" aria-label="Uhr"><circle cx="100" cy="100" r="94" class="pf-u-rand"/>';
  for (let i = 0; i < 60; i++) { const [x1, y1] = pt(i * 6, i % 5 ? 86 : 80), [x2, y2] = pt(i * 6, 90); s += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" class="' + (i % 5 ? 'pf-u-st' : 'pf-u-st5') + '"/>'; }
  for (let i = 1; i <= 12; i++) { const [x, y] = pt(i * 30, 66); s += '<text x="' + x.toFixed(1) + '" y="' + (y + 6).toFixed(1) + '" class="pf-u-z">' + i + '</text>'; }
  const [hx, hy] = pt(((h % 12) + m / 60) * 30, 46), [mx, my] = pt(m * 6, 74);
  s += '<line x1="100" y1="100" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) + '" class="pf-u-h" data-zeiger="h"/><line x1="100" y1="100" x2="' + mx.toFixed(1) + '" y2="' + my.toFixed(1) + '" class="pf-u-m" data-zeiger="m"/><circle cx="100" cy="100" r="5" class="pf-u-mitte"/></svg>';
  return s;
}
const uhrTokens = (t) => { const w = t.split(' '); if (w[0] === 'midi' || w[0] === 'minuit') return [w[0], w.slice(1).join(' ')].filter(Boolean); return [w[0], w[1], w.slice(2).join(' ')].filter(Boolean); };
const MIN_WOERTER = ['et quart', 'et demie', 'moins le quart', 'cinq', 'dix', 'vingt', 'vingt-cinq', 'moins cinq', 'moins dix', 'moins vingt', 'moins vingt-cinq'];

// ---------- Stundenplan ----------
const zaehle = (p, f) => D.TAGE5.reduce((n, t) => n + p.tage[t].filter((x) => x === f).length, 0);
const wo = (p, f) => D.TAGE5.flatMap((t) => p.tage[t].map((x, i) => (x === f ? [t, D.ZEITEN[i]] : null)).filter(Boolean));
function planHtml(p, hl = null) {
  return '<div class="pf-plan-wrap"><p class="pf-plan-t">L’emploi du temps de ' + esc(p.wer) + '</p><table class="pf-plan"><thead><tr><th>Jour</th>' + D.ZEITEN.map((z) => '<th class="' + (hl && hl[1] === z ? 'hl' : '') + '">' + z + '</th>').join('') + '</tr></thead><tbody>' +
    D.TAGE5.map((t) => '<tr class="' + (hl && hl[0] === t ? 'hl' : '') + '"><th>' + gross(t) + '</th>' + p.tage[t].map((x, i) => '<td class="' + (hl && hl[0] === t && hl[1] === D.ZEITEN[i] ? 'treffer' : '') + '">' + (x ? esc(x) : '–') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}

// ---------- Lernkarten ----------
const KARTEN = [
  { id: 'j:ordre', st: 'jours', t: 'Reihenfolge der Tage' }, { id: 'j:apres', st: 'jours', t: 'Tag danach (après)' }, { id: 'j:avant', st: 'jours', t: 'Tag davor (avant)' },
  { id: 'j:demain', st: 'jours', t: 'demain' }, { id: 'j:hier', st: 'jours', t: 'hier' }, { id: 'j:premier', st: 'jours', t: 'erster/letzter Tag' }, { id: 'j:entre', st: 'jours', t: 'Tag dazwischen' },
  ...D.JOURS.map((j) => ({ id: 'j:' + j, st: 'jours', t: j + ' schreiben' })),
  ...Object.entries(D.HEURE_REGELN).map(([id, r]) => ({ id, st: 'heure', t: r.t })),
  { id: 'e:faecher', st: 'emploi', t: 'Fächer auf Französisch' }, { id: 'e:matiere', st: 'emploi', t: 'Quelle matière ?' }, { id: 'e:heure', st: 'emploi', t: 'À quelle heure ?' },
  { id: 'e:jour', st: 'emploi', t: 'Quel jour ?' }, { id: 'e:combien', st: 'emploi', t: 'Combien de fois ?' }, { id: 'e:yatil', st: 'emploi', t: 'Y a-t-il … ?' },
  { id: 'e:premiere', st: 'emploi', t: 'erstes/letztes Fach' }, { id: 'e:quels', st: 'emploi', t: 'Quels jours ?' }, { id: 'e:commence', st: 'emploi', t: 'Quel jour commence par … ?' },
  { id: 'e:nombre', st: 'emploi', t: 'Combien de matières ?' }, { id: 'e:jourheure', st: 'emploi', t: 'Tag und Uhrzeit' },
  ...['etre', 'avoir'].flatMap((v) => D.PERSONEN.map((p) => ({ id: 'v:' + v + ':' + p, st: 'etre', t: D.VERBEN[v].zeigen[p] }))),
  { id: 'v:etest', st: 'etre', t: 'est oder et' }, { id: 'v:nomen', st: 'etre', t: 'Nomen → il/elle/ils/elles' },
  ...D.PERSONEN.map((p) => ({ id: 'v:aller:' + p, st: 'aller', t: D.VERBEN.aller.zeigen[p] })),
  { id: 'a:comment', st: 'aller', t: 'Comment vas-tu … ? (ganzer Satz)' }, { id: 'a:ou', st: 'aller', t: 'Où vas-tu … ? (ganzer Satz)' },
  { id: 'l:0', st: 'texte', t: 'Alter und Nationalität' }, { id: 'l:1', st: 'texte', t: 'Avec qui … ?' }, { id: 'l:2', st: 'texte', t: 'Comment … et pourquoi ?' }, { id: 'l:3', st: 'texte', t: 'Que fait-il/elle … ?' }, { id: 'l:4', st: 'texte', t: 'Où va … ?' },
  { id: 'w:bau', st: 'ecrit', t: 'Text gebaut' }, { id: 'w:luecke', st: 'ecrit', t: 'Text mit Lücken' }, { id: 'w:blind', st: 'ecrit', t: 'Text aus dem Kopf' },
];
const KARTE = Object.fromEntries(KARTEN.map((k) => [k.id, k]));
const STATION = Object.fromEntries(D.STATIONEN.map((s) => [s.id, s]));

const NOMEN = [['Ma trousse', 'elle'], ['Les élèves', 'ils'], ['Mon frère', 'il'], ['Mes sœurs', 'elles'], ['Le prof', 'il'], ['La prof', 'elle'], ['Les cahiers', 'ils'], ['Mes amies', 'elles'], ['Le bus', 'il'], ['Ma mère', 'elle'], ['Les garçons', 'ils'], ['Les filles', 'elles']];
const VERWECHSLER = {
  etre: { je: ['es', 'est'], tu: ['est', 'suis'], il: ['es', 'et'], nous: ['sont', 'êtes'], vous: ['sommes', 'sont'], ils: ['son', 'ont'] },
  avoir: { je: ['as', 'a'], tu: ['a', 'ai'], il: ['as', 'à'], nous: ['avez', 'ont'], vous: ['avons', 'ont'], ils: ['sont', 'on'] },
  aller: { je: ['va', 'vas'], tu: ['va', 'vais'], il: ['vas', 'vont'], nous: ['allez', 'vont'], vous: ['allons', 'vont'], ils: ['vas', 'allons'] },
};
const SCHREIBFEHLER = { lundi: ['lindi', 'lundy'], mardi: ['mardie', 'marde'], mercredi: ['mecredi', 'mercrdi'], jeudi: ['jedi', 'jeudy'], vendredi: ['vendredie', 'vendrdi'], samedi: ['samdi', 'sammedi'], dimanche: ['dimanch', 'dimenche'] };
// Consignes wie im Test (für „Wie im Test“ und den Test blanc)
const CONSIGNE = {
  heure: ['Quelle heure est-il ? Écris l’heure en lettres.', 'Wie spät ist es? Schreib die Uhrzeit in Wörtern.'],
  emploi: ['Regarde l’emploi du temps et réponds.', 'Schau in den Stundenplan und beantworte die Frage.'],
  texte: ['Lis le texte, puis réponds avec des phrases complètes.', 'Lies den Text und antworte in ganzen Sätzen.'],
};
// Jede Aufgabe hat ihre eigene Consigne: französisch wie im Test, dazu auf Deutsch, was genau gefragt ist
function consigneFuer(A) {
  const id = A.karte || '', t = A.typ;
  if (id === 'j:ordre') return ['Mets les jours dans l’ordre.', 'Bring die sieben Tage in die richtige Reihenfolge.'];
  if (id === 'j:apres') return ['Écris le jour qui vient après.', 'Welcher Tag kommt danach (après)?'];
  if (id === 'j:avant') return ['Écris le jour qui vient avant.', 'Welcher Tag kommt davor (avant)?'];
  if (/^j:(demain|hier|premier|entre)$/.test(id)) return ['Complète la phrase avec le bon jour.', 'Ergänze den Satz mit dem richtigen Tag.'];
  if (id.startsWith('j:')) return t === 'wahl' ? ['Choisis la bonne orthographe.', 'Welche Schreibweise ist richtig?'] : ['Écris le jour en français.', 'Schreib den Tag auf Französisch – klein.'];
  if (id.startsWith('h:')) return t === 'tippen' ? CONSIGNE.heure : ['Quelle heure est-il ?', 'Wie spät ist es auf der Uhr?'];
  if (id === 'e:faecher') return ['Les matières', 'Die Fächer auf Französisch.'];
  if (id.startsWith('e:')) return CONSIGNE.emploi;
  if (id === 'v:etest') return ['Complète avec « est » ou « et ».', 'est (= ist) oder et (= und)?'];
  if (id === 'v:nomen') return ['Remplace par il, elle, ils ou elles.', 'Welches Wort passt für das Nomen?'];
  if (id.startsWith('v:etre:')) return ['Complète avec le verbe ÊTRE.', 'Setz die richtige Form von être (sein) ein.'];
  if (id.startsWith('v:avoir:')) return ['Complète avec le verbe AVOIR.', 'Setz die richtige Form von avoir (haben) ein.'];
  if (id.startsWith('v:aller:')) return ['Complète avec le verbe ALLER.', 'Setz die richtige Form von aller (gehen) ein.'];
  if (id.startsWith('a:')) return ['Réponds avec une phrase complète.', t === 'kacheln' ? 'Bau einen ganzen Satz mit je vais.' : 'Antworte mit einem ganzen Satz – mit je vais.'];
  if (id.startsWith('l:')) return ['Lis le texte et réponds avec une phrase complète.', 'Lies den Text. Finde die Stelle und antworte mit einem ganzen Satz.'];
  if (id === 'w:luecke') return ['Complète ton texte.', 'Ergänze deinen eigenen Satz.'];
  if (id === 'w:blind') return ['Écris ta phrase.', 'Schreib deinen Satz aus dem Kopf.'];
  return null;
}
// So steht es im Test (Übersicht jeder Etappe)
const IM_TEST = {
  jours: [['Écris le jour qui vient avant et le jour qui vient après.', 'Schreib den Tag davor und den Tag danach.'], ['Complète les phrases avec le bon jour.', 'Ergänze die Sätze mit dem richtigen Tag.']],
  heure: [['Quelle heure est-il ? Écris l’heure en lettres.', 'Wie spät ist es? Schreib die Uhrzeit in Wörtern – nicht in Zahlen.']],
  emploi: [['Regarde l’emploi du temps et réponds aux questions.', 'Schau in den Stundenplan und beantworte die Fragen.']],
  etre: [['Complète avec le verbe ÊTRE ou AVOIR.', 'Setz die richtige Form von être oder avoir ein.']],
  aller: [['Complète avec le verbe ALLER au présent.', 'Setz die richtige Form von aller ein.'], ['Réponds avec une phrase complète et le verbe ALLER.', 'Antworte mit einem ganzen Satz und mit aller.']],
  texte: [['Lis le texte, puis réponds avec des phrases complètes.', 'Lies den Text und antworte in ganzen Sätzen.']],
  ecrit: [['Écris un texte de 8 à 10 phrases. Présente-toi, puis raconte ta semaine.', 'Schreib 8 bis 10 Sätze: Stell dich vor, dann erzähl von deiner Woche.']],
};
const fmt = (x) => String(x).replace('.', ',');
const TEXT_FRAGE = { name: 'Wie heißt du?', age: 'Wie alt bist du?', classe: 'In welcher Klasse bist du?', cours: 'Wann beginnt der Unterricht?', jour: 'Was hast du am Montag?', prefere: 'Was ist dein Lieblingsfach?', ecole: 'Wie kommst du zur Schule?', apres: 'Wohin gehst du nach der Schule?', mercredi: 'Was machst du am Mittwochnachmittag?', humeur: 'Wie bist du in der Schule?' };
const GEISTER = [['Ben', 9.8], ['Amira', 7.4], ['Malik', 6.1], ['Chloé', 5.2]];

export function testFr1Spiel({ R, stand, sichern, fertig, jetons = () => {} }) {
  stand.k = stand.k || {}; stand.tage = stand.tage || []; stand.min = stand.min || 0; stand.erklaert = stand.erklaert || {};
  stand.proben = stand.proben || []; stand.fehler = stand.fehler || {}; stand.rek = stand.rek || {}; stand.text = stand.text || {};
  stand.anz = stand.anz || 0; stand.richtig = stand.richtig || 0; stand.ziel = stand.ziel || 40;
  const box = (id) => (stand.k[id] ? stand.k[id].b : 0);
  const anteil = (st) => { const ks = KARTEN.filter((k) => k.st === st); return ks.reduce((a, k) => a + box(k.id), 0) / (ks.length * 3); };
  const sterne = (st) => { const a = anteil(st); return a >= 0.95 ? 3 : a >= 0.6 ? 2 : a >= 0.3 ? 1 : 0; };
  const prognose = () => Math.round(D.STATIONEN.reduce((a, s) => a + s.punkte * anteil(s.id), 0));
  const test = () => { try { return /[?&]test\b/.test(location.search); } catch (e) { return false; } };
  const loesungZeigen = (x) => { if (test()) window.__pf = x; };
  // Lernweg: 7 Etappen (= Teile des Tests), je ① Lernen → ② Üben → ③ Wie im Test. Neu (Dez. 2026), Lernkarten bleiben.
  stand.weg = stand.weg || {};
  const sitzungT0 = Date.now();
  const REIHE = D.STATIONEN.map((s) => s.id);
  const W = (st) => (stand.weg[st] = stand.weg[st] || { l: 0, u: 0, tn: 0, bp: 0, letzt: '' });
  const schwelle = (st) => Math.ceil(STATION[st].punkte * 0.75 * 2) / 2;   // ab 3/4 der Punkte ist die Etappe geschafft
  const geschafft = (st) => W(st).tn > 0 && W(st).bp >= schwelle(st);

  // Lernkarte nach einer Antwort weiterschalten
  function lernen(id, ok, eingabe = '', richtig = '') {
    const k = (stand.k[id] = stand.k[id] || { b: 0, r: 0, f: 0 }); const tag = tagHeute();
    if (ok === 'hilfe') { k.t = tag; return; }
    if (ok) { k.r++; if (k.b < 2) { k.b++; if (k.b === 2) k.t2 = tag; } else if (k.b === 2 && k.t2 !== tag) k.b = 3; }
    else {
      k.f++; k.b = Math.max(0, k.b - 1); k.t2 = k.b >= 2 ? tag : null;
      if (eingabe) { const f = (stand.fehler[id] = stand.fehler[id] || []); f.push([String(eingabe).slice(0, 40), String(richtig).slice(0, 40)]); stand.fehler[id] = f.slice(-4); }
    }
    k.t = tag; stand.anz++; if (ok) stand.richtig++;
    if (!stand.tage.includes(tag)) stand.tage.push(tag);
    sichern();
  }

  // ---------- Aufgaben erzeugen ----------
  const wahlAus = (richtig, falsche, n = 3) => mischen([richtig, ...mischen(falsche.filter((x) => x !== richtig)).slice(0, n - 1)]);
  function aufgabeFuer(id) {
    const b = box(id), k = KARTE[id], A = { karte: id, st: k.st };
    // --- Tage ---
    if (id === 'j:ordre') return { ...A, typ: 'kacheln', frage: 'Die Woche beginnt mit <b>lundi</b> …', kacheln: mischen(D.JOURS), folge: D.JOURS, loesungen: [D.JOURS.join(' ')], muster: D.JOURS.join(' · '), warum: 'Eselsbrücke: lundi (Lune/Mond) · mardi (Mars) · mercredi (Merkur) · jeudi (Jupiter) · vendredi (Venus) · samedi · dimanche.' };
    if (/^j:(apres|avant|demain|hier|premier|entre)$/.test(id)) {
      const art = id.slice(2), i = Math.floor(Math.random() * 7), J = D.JOURS;
      let frage, r, hoerT, warum;
      if (art === 'apres') { r = J[(i + 1) % 7]; frage = 'Quel jour vient <b>après</b> ' + J[i] + ' ?'; hoerT = 'Quel jour vient après ' + J[i] + ' ?'; warum = '<b>après</b> = danach: ' + J[i] + ' ➜ <b>' + r + '</b>.'; }
      else if (art === 'avant') { r = J[(i + 6) % 7]; frage = 'Quel jour vient <b>avant</b> ' + J[i] + ' ?'; hoerT = 'Quel jour vient avant ' + J[i] + ' ?'; warum = '<b>avant</b> = davor: <b>' + r + '</b> ➜ ' + J[i] + '.'; }
      else if (art === 'demain') { r = J[(i + 1) % 7]; frage = 'Aujourd’hui, c’est ' + J[i] + '. <b>Demain</b>, c’est …'; hoerT = 'Aujourd’hui, c’est ' + J[i] + '. Demain, c’est …'; warum = '<b>demain</b> = morgen, also der Tag danach: ' + J[i] + ' ➜ <b>' + r + '</b>.'; }
      else if (art === 'hier') { r = J[(i + 6) % 7]; frage = 'Aujourd’hui, c’est ' + J[i] + '. <b>Hier</b>, c’était …'; hoerT = 'Aujourd’hui, c’est ' + J[i] + '. Hier, c’était …'; warum = '<b>hier</b> = gestern, also der Tag davor: <b>' + r + '</b> ➜ ' + J[i] + '.'; }
      else if (art === 'premier') { const erst = Math.random() < 0.6; r = erst ? 'lundi' : 'dimanche'; frage = 'Le <b>' + (erst ? 'premier' : 'dernier') + '</b> jour de la semaine, c’est le …'; hoerT = 'Le ' + (erst ? 'premier' : 'dernier') + ' jour de la semaine, c’est le …'; warum = '<b>' + (erst ? 'premier = erster' : 'dernier = letzter') + '</b>. Die Woche beginnt mit lundi und endet mit dimanche.'; }
      else { const a = Math.floor(Math.random() * 5); r = J[a + 1]; frage = 'Le jour <b>entre</b> ' + J[a] + ' et ' + J[a + 2] + ', c’est le …'; hoerT = 'Le jour entre ' + J[a] + ' et ' + J[a + 2] + ', c’est le …'; warum = '<b>entre</b> = zwischen: ' + J[a] + ' ➜ <b>' + r + '</b> ➜ ' + J[a + 2] + '.'; }
      warum += '<br><small>' + J.join(' · ') + '</small>';
      if (b === 0) return { ...A, typ: 'wahl', frage, hoer: hoerT, optionen: wahlAus(r, D.JOURS, 3), richtig: r, warum };
      return { ...A, typ: 'tippen', frage, hoer: hoerT, loesungen: [r], klein: true, warum };
    }
    if (/^j:[a-z]+$/.test(id)) {
      const j = id.slice(2), de = D.JOURS_DE[D.JOURS.indexOf(j)];
      const frage = 'Wie heißt <b>' + de + '</b> auf Französisch?';
      if (b === 0) return { ...A, typ: 'wahl', frage, optionen: mischen([j, ...SCHREIBFEHLER[j]]), richtig: j, warum: 'So schreibt man es: <b>' + j + '</b> – klein.', hoerNach: j };
      return { ...A, typ: 'tippen', frage, loesungen: [j], klein: true, warum: 'So schreibt man es: <b>' + j + '</b> – klein.', hoerNach: j };
    }
    // --- Uhr ---
    if (id.startsWith('h:')) {
      const [h, m] = zufall(D.UHRZEITEN.filter(([hh, mm]) => D.heureRegel(hh, mm) === id));
      const ls = [...new Set(D.heureTexte(h, m))], muster = ls[0];
      const warum = uhrWarum(h, m, muster);
      const bild = uhrSvg(h, m);
      if (b === 0) {
        const n = h % 12 + 1, sw = (x) => (x === 1 ? 'une heure' : D.ZAHL[x] + ' heures'), zeigt = D.ZAHL[m / 5] || 'douze';
        const tk = uhrTokens(muster), minT = tk.length > 1 && !/^heures?$/.test(tk[tk.length - 1]) ? tk[tk.length - 1] : '';
        const kand = m > 30 ? [sw(h) + ' ' + minT, sw(h) + ' ' + zeigt, sw(n) + ' ' + zeigt, sw(h) + ' et ' + zeigt]
          : m === 0 ? (h === 12 ? ['douze heure', 'midi heures', 'une heure'] : h === 1 ? ['un heure', 'une heures', 'deux heures'] : [sw(h % 12 + 1), sw((h + 10) % 12 + 1), sw((h + 1) % 12 + 1)])
            : [sw(h) + ' ' + zeigt, sw(n) + ' ' + (m === 15 ? 'moins le quart' : m === 30 ? 'et quart' : 'moins ' + minT), sw(h) + ' ' + (m === 30 ? 'et quart' : 'et demie')];
        const falsch = [...new Set(kand.filter((x) => !ls.includes(x)))].slice(0, 2);
        return { ...A, typ: 'wahl', frage: 'Il est …', bild, optionen: mischen([muster, ...falsch]), richtig: ls, muster, warum, hoerNach: 'Il est ' + muster };
      }
      if (b === 1) {
        const tok = uhrTokens(muster), n2 = (h + (m > 30 ? 1 : 0)) % 12 + 1;
        const pool = [...tok, ...(tok[0] === 'midi' || tok[0] === 'minuit' ? ['douze', 'heures'] : [D.ZAHL[n2 === 0 ? 12 : n2], tok[1] === 'heures' ? 'heure' : 'heures']), zufall(MIN_WOERTER.filter((x) => !tok.includes(x)))];
        return { ...A, typ: 'kacheln', frage: 'Il est …', bild, folge: tok, kacheln: mischen([...new Set(pool)]), loesungen: ls, muster, warum, hoerNach: 'Il est ' + muster };
      }
      return { ...A, typ: 'tippen', frage: 'Quelle heure est-il ?', bild, vor: 'Il est', loesungen: ls, muster, warum, hoerNach: 'Il est ' + muster };
    }
    // --- Stundenplan ---
    if (id.startsWith('e:')) return planAufgabe(id, b, A);
    // --- Verben ---
    if (id === 'v:etest') {
      const s = zufall(D.ET_EST);
      return { ...A, typ: 'wahl', frage: esc(s.vor) + ' <span class="pf-luecke">___</span> ' + esc(s.nach), optionen: ['est', 'et'], richtig: s.r, hoerNach: s.vor + ' ' + s.r + ' ' + s.nach, warum: '<b>est</b> = ist (Verb être). <b>et</b> = und. Trick: Passt „ist“? → est. Passt „und“? → et.' };
    }
    if (id === 'v:nomen') {
      const [n, p] = zufall(NOMEN);
      return { ...A, typ: 'wahl', frage: 'Welches Wort passt für <b>' + esc(n) + '</b>?', optionen: ['il', 'elle', 'ils', 'elles'], richtig: p, warum: '<b>' + esc(n) + ' = ' + p + '</b>. Ein Junge/ein Ding (le, mon) → il · ein Mädchen/eine Sache mit la, ma → elle · mehrere (les, mes) → ils oder elles.' };
    }
    if (/^v:(etre|avoir|aller):/.test(id)) {
      const [, v, p] = id.split(':'), s = zufall(D.SAETZE.filter((x) => x.v === v && x.p === p)), r = D.VERBEN[v].formen[p];
      const frage = esc(s.vor) + (s.vor.endsWith('’') ? '' : ' ') + '<span class="pf-luecke">___</span> ' + esc(s.nach) + ' <small class="pf-verb">(' + D.VERBEN[v].name + ')</small>';
      const hoerT = s.vor + (s.vor.endsWith('’') ? '' : ' ') + r + ' ' + s.nach;
      const warum = '<b>' + D.VERBEN[v].zeigen[p] + '</b>' + (s.nomen ? ' – ' + esc(s.nomen) : '') + '. ' + D.VERBEN[v].name + ': ' + D.PERSONEN.map((q) => D.VERBEN[v].zeigen[q]).join(' · ');
      const hilfe = s.nomen ? '<p class="pf-nomen">💡 ' + esc(s.nomen) + '</p>' : '';
      if (b === 0) return { ...A, typ: 'wahl', frage: frage + hilfe, optionen: mischen([r, ...VERWECHSLER[v][p]]), richtig: r, warum, hoerNach: hoerT };
      if (b === 1) return { ...A, typ: 'wahl', frage: frage + hilfe, optionen: mischen(Object.values(D.VERBEN[v].formen)), richtig: r, warum, hoerNach: hoerT };
      return { ...A, typ: 'tippen', frage, vor: '', loesungen: [r], warum, hoerNach: hoerT };
    }
    if (id === 'a:comment' || id === 'a:ou') {
      const q = id === 'a:comment' ? D.ALLER_FRAGEN[0] : zufall(D.ALLER_FRAGEN.slice(1));
      const wahl = mischen(q.wahl).slice(0, 3);
      const loes = wahl.map((w) => [...q.start, w].join(' '));
      const warum = 'Ganzer Satz: aus <b>tu vas</b> wird <b>je vais</b>. Zum Beispiel: <b>' + esc(q.muster) + '</b>';
      if (b <= 1) return { ...A, typ: 'kacheln', frage: '<b>' + esc(q.f) + '</b> ' + hoer(q.f) + '<br><small class="pf-de">' + esc(q.de) + '</small>', kacheln: mischen([...q.start, ...wahl, ...q.falsch]), folge: [...q.start, wahl[0]], loesungen: loes, muster: q.muster, warum, frei: true };
      return { ...A, typ: 'tippen', frage: '<b>' + esc(q.f) + '</b> ' + hoer(q.f) + '<br><small class="pf-de">Antworte mit einem ganzen Satz.</small>', satz: q.id, loesungen: [q.muster], muster: q.muster, warum, breit: true };
    }
    // --- Text ---
    if (id.startsWith('l:')) {
      const T = zufall(D.TEXTE), q = T.fragen[+id.slice(2)];
      return { ...A, typ: 'lesen', T, q, frage: '<b>' + esc(q.f) + '</b>' + (b === 0 ? '<br><small class="pf-de">' + esc(q.de) + '</small>' : ''), loesungen: q.teile.map((t) => t.join(' ')), muster: q.teile[0].join(' '),
        warum: 'Ganzer Satz mit <b>' + T.er + '</b> statt je – und <b>son/sa/ses</b> statt mon/ma/mes.' };
    }
    // --- Mein Text ---
    if (id === 'w:luecke' || id === 'w:blind') {
      const fertigeSaetze = D.TEXT_BAU.filter((f) => stand.text[f.id]);
      const f = zufall(fertigeSaetze), satz = textSatz(f);
      if (id === 'w:luecke') return { ...A, typ: 'tippen', frage: 'Dein Satz: ' + esc(TEXT_FRAGE[f.id]), vor: f.vor, nach: f.nach === '.' ? '.' : f.nach, loesungen: [stand.text[f.id]], muster: satz, warum: 'Dein Satz: <b>' + esc(satz) + '</b>' };
      return { ...A, typ: 'tippen', frage: '<b>' + esc(TEXT_FRAGE[f.id]) + '</b><br><small class="pf-de">Schreib deinen Satz aus dem Kopf.</small>', vor: '', loesungen: [satz], muster: satz, aehnlich: 0.85, warum: 'Dein Satz: <b>' + esc(satz) + '</b>', breit: true };
    }
    return null;
  }
  function uhrWarum(h, m, muster) {
    const naechste = h % 12 + 1;
    if (m === 0) return h === 12 ? 'Zwölf Uhr mittags = <b>midi</b> (nachts: minuit).' : h === 1 ? '<b>une heure</b> – bei eins ohne s.' : 'Volle Stunde: <b>' + muster + '</b>. Ab zwei mit s: heures.';
    if (m === 15) return 'Viertel nach = <b>et quart</b>.';
    if (m === 30) return 'Halb = <b>et demie</b> – die Stunde bleibt: ' + muster + '.';
    if (m === 45) return 'Viertel vor: Nimm die <b>nächste</b> Stunde (' + (naechste === 12 ? 'midi' : D.ZAHL[naechste]) + ') <b>moins le quart</b>.';
    if (m < 30) return 'Nach der vollen Stunde: Stunde + <b>' + muster.split(' ').slice(-1)[0] + '</b>.';
    return 'Nach halb: Nimm die <b>nächste</b> Stunde und zieh ab: <b>' + muster + '</b>.';
  }
  function planAufgabe(id, b, A, pFest = null) {
    const p = pFest || zufall(D.PLAENE), alle = Object.keys(D.FAECHER), er = p.er;
    const plan = (hl) => planHtml(p, b === 0 ? hl : null);
    const zellen = D.TAGE5.flatMap((t) => D.ZEITEN.map((z, i) => [t, z, p.tage[t][i]]));
    const einmal = alle.filter((f) => zaehle(p, f) === 1), mehr = alle.filter((f) => zaehle(p, f) >= 2);
    if (id === 'e:faecher') {
      const f = zufall(alle), rueck = b >= 1;
      return rueck ? { ...A, typ: 'wahl', frage: 'Wie heißt <b>' + D.FAECHER[f] + '</b> auf Französisch?', optionen: wahlAus(f, alle, 4), richtig: f, hoerNach: f, warum: D.FAECHER[f] + ' = <b>' + f + '</b>' }
        : { ...A, typ: 'wahl', frage: 'Was heißt <b>' + f + '</b>?', hoer: f, optionen: wahlAus(D.FAECHER[f], Object.values(D.FAECHER), 4), richtig: D.FAECHER[f], warum: f + ' = <b>' + D.FAECHER[f] + '</b>' };
    }
    if (id === 'e:matiere') { const [t, z, f] = zufall(zellen.filter((c) => c[2])); return { ...A, typ: 'wahl', frage: 'Quelle matière a lieu le ' + t + ' à ' + z + ' ?', bild: plan([t, z]), optionen: wahlAus(f, alle, 4), richtig: f, warum: 'Zeile <b>' + t + '</b>, Spalte <b>' + z + '</b> → ' + f + '.' }; }
    if (id === 'e:heure') { const f = zufall(einmal), [t, z] = wo(p, f)[0]; return { ...A, typ: 'wahl', frage: 'À quelle heure a lieu le cours ' + D.de(f) + ' ?', bild: plan([t, z]), optionen: D.ZEITEN, richtig: z, warum: 'Such <b>' + f + '</b> in der Tabelle, dann oben die Uhrzeit: ' + z + '.' }; }
    if (id === 'e:jour') { const f = zufall(einmal), [t, z] = wo(p, f)[0]; return { ...A, typ: 'wahl', frage: 'Quel jour y a-t-il ' + f + ' ?', bild: plan([t, z]), optionen: D.TAGE5, richtig: t, warum: 'Such <b>' + f + '</b>, dann links den Tag: ' + t + '.' }; }
    if (id === 'e:combien') { const f = zufall(alle), n = zaehle(p, f); return { ...A, typ: 'wahl', frage: 'Combien de fois y a-t-il ' + f + ' dans la semaine ?', bild: plan(null), optionen: ['1', '2', '3', '4'], richtig: String(n), warum: 'Zähl alle Felder mit <b>' + f + '</b>: ' + n + '.' }; }
    if (id === 'e:yatil') { const [t, z] = Math.random() < 0.4 ? ['mercredi', '13h30'] : zufall(zellen.filter((c) => c[2])); const ja = !!p.tage[t][D.ZEITEN.indexOf(z)]; return { ...A, typ: 'wahl', frage: 'Y a-t-il cours le ' + t + ' à ' + z + ' ?', bild: plan([t, z]), optionen: ['oui', 'non'], richtig: ja ? 'oui' : 'non', warum: 'Y a-t-il …? = Gibt es …? → <b>oui</b> oder <b>non</b>. Bei „–“ ist frei.' }; }
    if (id === 'e:premiere') { const t = zufall(D.TAGE5), erst = Math.random() < 0.65, l = p.tage[t].filter(Boolean), f = erst ? l[0] : l[l.length - 1]; return { ...A, typ: 'wahl', frage: 'Quelle est la ' + (erst ? 'première' : 'dernière') + ' matière du ' + t + ' ?', bild: plan(null), optionen: wahlAus(f, alle, 4), richtig: f, warum: (erst ? 'première = erste → ganz links' : 'dernière = letzte → ganz rechts (ohne „–“)') + ': ' + f + '.' }; }
    if (id === 'e:quels') { const f = zufall(mehr), tage = [...new Set(wo(p, f).map((x) => x[0]))]; return { ...A, typ: 'wahl', mehrfach: true, frage: 'Quels jours ' + p.wer + ' a-t-' + er + ' ' + f + ' ? <small class="pf-de">(mehrere antippen)</small>', bild: plan(null), optionen: D.TAGE5, richtig: tage, warum: '<b>Quels</b> jours = welche Tage (Mehrzahl): ' + tage.join(' et ') + '.' }; }
    if (id === 'e:commence') { const ersteF = D.TAGE5.map((t) => p.tage[t][0]); const f = zufall(ersteF.filter((x) => ersteF.filter((y) => y === x).length === 1)); const t = D.TAGE5[ersteF.indexOf(f)]; return { ...A, typ: 'wahl', frage: 'Quel jour commence par ' + f + ' ?', bild: plan(null), optionen: D.TAGE5, richtig: t, warum: 'commence par = beginnt mit → erste Spalte (8h00): ' + t + '.' }; }
    if (id === 'e:nombre') { const t = zufall(D.TAGE5), n = p.tage[t].filter(Boolean).length; return { ...A, typ: 'wahl', frage: 'Combien de matières ' + p.wer + ' a-t-' + er + ' le ' + t + ' ?', bild: plan([t, null]), optionen: ['2', '3', '4', '5'], richtig: String(n), warum: 'Zähl die Fächer in der Zeile ' + t + ' („–“ zählt nicht): ' + n + '.' }; }
    if (id === 'e:jourheure') { const f = zufall(einmal), [t, z] = wo(p, f)[0]; return { ...A, typ: 'zwei', frage: 'Quel jour et à quelle heure a lieu le cours ' + D.de(f) + ' ?', bild: plan(null), gruppen: [D.TAGE5, D.ZEITEN], richtig: [t, z], warum: f + ': <b>' + t + '</b> à <b>' + z + '</b>.' }; }
    return null;
  }
  const textSatz = (f) => f.vor + ' ' + (stand.text[f.id] || '…') + (f.nach === '.' ? '.' : ' ' + f.nach);

  // ---------- eine Aufgabe zeigen und auswerten ----------
  // ergibt { erg: 'ok'|'fast'|'falsch'|'hilfe', antwort }
  async function stelle(Aufg, { kopf = '', pruefung = false } = {}) {
    const A = Aufg, st = STATION[A.st];
    // Consigne: französisch wie im Test (im Blatt) – was genau zu tun ist, steht auf Deutsch oben bei „Deine Aufgabe“
    const c = A.consigne || consigneFuer(A);
    const consigne = c ? '<p class="pf-consigne"><span class="pf-c-k">Consigne</span><span class="pf-c-fr">' + esc(c[0]) + '</span></p>' : '';
    let eingabe = '';
    if (A.typ === 'wahl') eingabe = '<div class="pf-optionen' + (A.optionen.length > 4 ? ' viele' : '') + '">' + A.optionen.map((o) => '<button type="button" class="pf-opt" data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>' + (A.mehrfach ? '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen">Prüfen ✓</button></div>' : '');
    else if (A.typ === 'zwei') eingabe = A.gruppen.map((g, i) => '<div class="pf-optionen" data-g="' + i + '">' + g.map((o) => '<button type="button" class="pf-opt" data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>').join('') + '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen">Prüfen ✓</button></div>';
    else if (A.typ === 'tippen') eingabe = '<div class="pf-tipp' + (A.breit ? ' breit' : '') + '">' + (A.vor ? '<span>' + esc(A.vor) + '</span>' : '') + '<input class="pf-ein" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Antwort">' + (A.nach ? '<span>' + esc(A.nach) + '</span>' : '') + '</div>' +
      '<div class="pf-akzente">' + ['é', 'è', 'ê', 'à', 'ç', 'â', 'ô', '’'].map((a) => '<button type="button" data-a="' + a + '">' + a + '</button>').join('') + '</div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen">Prüfen ✓</button>' + (pruefung ? '' : '<button type="button" class="kr-btn" data-w="tipp">💡 Tipp</button>') + '</div>';
    else if (A.typ === 'kacheln') eingabe = '<div class="pf-zeile" aria-label="Deine Antwort"></div><div class="pf-kacheln">' + A.kacheln.map((t, i) => '<button type="button" class="pf-kachel" data-k="' + i + '">' + esc(t) + '</button>').join('') + '</div><div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen">Prüfen ✓</button><button type="button" class="kr-btn" data-w="leer">↺ Leeren</button></div>';
    else if (A.typ === 'lesen') eingabe = '<div class="pf-text"><h4>' + esc(A.T.titel) + ' ' + hoer(A.T.saetze.join(' ')) + '</h4><p>' + A.T.saetze.map((s, i) => '<button type="button" class="pf-satz" data-i="' + i + '">' + esc(s) + '</button>').join(' ') + '</p></div><p class="pf-schritt">🔎 <b>Schritt 1:</b> Tipp den Satz im Text an, in dem die Antwort steht.</p><div class="pf-bau" hidden></div>';
    const el = R.seite(kopf + consigne + '<div class="pf-aufgabe" style="--st:' + (st ? st.farbe : '#5ec8ff') + '">' + (A.bild ? '<div class="pf-bild">' + A.bild + '</div>' : '') +
      '<div class="pf-frage" data-vor>' + A.frage + (A.hoer ? ' ' + hoer(A.hoer.replace(/ ?…$/, '')) : '') + '</div>' + eingabe + '<div class="pf-rueck"></div></div>', { schmal: true, aufgabe: (c && c[1] ? esc(c[1]) + ' ' : '') + aufgabeText(A) });
    const rueck = el.querySelector('.pf-rueck');
    let erg = 'falsch', antwort = '', hilfe = false;
    // Lösung für Tests
    loesungZeigen({ typ: A.typ, loesung: A.typ === 'wahl' || A.typ === 'zwei' ? A.richtig : A.typ === 'lesen' ? { satz: A.q.satz, teile: A.q.teile[0] } : A.typ === 'kacheln' ? A.folge : A.loesungen[0] });
    if (A.typ === 'wahl' && !A.mehrfach) {
      const { knopf } = await R.warte(el, '.pf-opt');
      antwort = knopf.dataset.o; const ok = Array.isArray(A.richtig) ? A.richtig.includes(antwort) : antwort === A.richtig; erg = ok ? 'ok' : 'falsch';
      el.querySelectorAll('.pf-opt').forEach((b) => { b.disabled = true; const r = Array.isArray(A.richtig) ? A.richtig.includes(b.dataset.o) : b.dataset.o === A.richtig; b.classList.toggle('richtig', r); b.classList.toggle('falsch', b === knopf && !r); });
    } else if (A.typ === 'wahl' || A.typ === 'zwei') {
      const an = new Set(); const gw = {};
      el.addEventListener('click', (e) => { const b = e.target.closest('.pf-opt'); if (!b || b.disabled) return; R.ton('klick');
        if (A.typ === 'zwei') { const g = b.parentElement.dataset.g; b.parentElement.querySelectorAll('.pf-opt').forEach((x) => x.classList.toggle('an', x === b)); gw[g] = b.dataset.o; }
        else { if (an.has(b.dataset.o)) an.delete(b.dataset.o); else an.add(b.dataset.o); b.classList.toggle('an', an.has(b.dataset.o)); } });
      for (;;) {
        await R.warte(el, '[data-w="pruefen"]');
        if (A.typ === 'zwei' ? Object.keys(gw).length < 2 : !an.size) { R.meldung(A.typ === 'zwei' ? 'Wähl einen Tag <b>und</b> eine Uhrzeit.' : 'Tipp zuerst mindestens einen Tag an.'); continue; }
        break;
      }
      if (A.typ === 'zwei') { antwort = gw[0] + ' · ' + gw[1]; erg = gw[0] === A.richtig[0] && gw[1] === A.richtig[1] ? 'ok' : 'falsch'; }
      else { antwort = [...an].join(', '); const soll = new Set(A.richtig); erg = an.size === soll.size && [...an].every((x) => soll.has(x)) ? 'ok' : 'falsch'; }
      el.querySelectorAll('.pf-opt').forEach((b) => { b.disabled = true; const soll = A.typ === 'zwei' ? A.richtig[+b.parentElement.dataset.g] === b.dataset.o : A.richtig.includes(b.dataset.o); b.classList.toggle('richtig', soll); b.classList.toggle('falsch', b.classList.contains('an') && !soll); });
      el.querySelector('[data-w="pruefen"]').remove();
    } else if (A.typ === 'tippen') {
      const inp = el.querySelector('.pf-ein'); setTimeout(() => { try { inp.focus(); } catch (e) { /* egal */ } }, 60);
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); const p = el.querySelector('[data-w="pruefen"]'); if (p) p.click(); } });
      el.querySelector('.pf-akzente').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; const s = inp.selectionStart ?? inp.value.length; inp.value = inp.value.slice(0, s) + b.dataset.a + inp.value.slice(inp.selectionEnd ?? s); inp.focus(); try { inp.setSelectionRange(s + 1, s + 1); } catch (x) { /* egal */ } });
      for (;;) {
        const { w } = await R.warte(el, '[data-w]');
        if (w === 'tipp') { hilfe = true; const m = A.muster || A.loesungen[0]; inp.placeholder = m.slice(0, Math.max(1, Math.ceil(m.length / 3))) + '…'; R.meldung('Der Anfang steht jetzt grau im Feld.'); continue; }
        if (!inp.value.trim()) { R.meldung('Schreib zuerst deine Antwort ins Feld.'); continue; }
        break;
      }
      antwort = inp.value;
      let pr = pruefe(antwort, A.loesungen, { klein: A.klein });
      if (pr.erg === 'falsch' && A.satz) pr = satzPruefen(antwort, A.satz);
      if (pr.erg === 'falsch' && A.aehnlich && A.loesungen.some((l) => aehnlich(l, antwort) >= A.aehnlich)) pr = { erg: 'fast', grund: 'Fast wie dein Satz: <b>' + esc(A.muster) + '</b>' };
      erg = pr.erg; A.grund = pr.grund;
      inp.disabled = true; inp.classList.add(erg === 'falsch' ? 'falsch' : 'richtig');
      el.querySelector('.pf-akzente').hidden = true; el.querySelector('.kr-knoepfe').remove();
    } else if (A.typ === 'kacheln') {
      const zeile = el.querySelector('.pf-zeile'), gewaehlt = [];
      const zeichne = () => { zeile.innerHTML = gewaehlt.length ? gewaehlt.map((i, j) => '<button type="button" class="pf-kachel drin" data-z="' + j + '">' + esc(A.kacheln[i]) + '</button>').join('') : '<span class="pf-platz">Tipp die Kacheln unten an …</span>'; el.querySelectorAll('.pf-kacheln .pf-kachel').forEach((b) => { b.classList.toggle('weg', gewaehlt.includes(+b.dataset.k)); }); };
      zeichne();
      el.addEventListener('click', (e) => { const b = e.target.closest('.pf-kachel'); if (!b || b.disabled) return; R.ton('klick');
        if (b.dataset.z != null) gewaehlt.splice(+b.dataset.z, 1); else if (!gewaehlt.includes(+b.dataset.k)) gewaehlt.push(+b.dataset.k); zeichne(); });
      for (;;) {
        const { w } = await R.warte(el, '[data-w]');
        if (w === 'leer') { gewaehlt.length = 0; zeichne(); continue; }
        if (!gewaehlt.length) { R.meldung('Tipp zuerst Kacheln an.'); continue; }
        break;
      }
      antwort = gewaehlt.map((i) => A.kacheln[i]).join(' ');
      erg = pruefe(antwort, A.loesungen).erg === 'falsch' ? 'falsch' : 'ok';
      el.querySelectorAll('.pf-kachel').forEach((b) => { b.disabled = true; }); zeile.classList.add(erg === 'ok' ? 'richtig' : 'falsch');
      el.querySelector('.kr-knoepfe').remove();
    } else if (A.typ === 'lesen') {
      const sch = el.querySelector('.pf-schritt');
      let treffer = false;
      for (let v = 0; v < 2 && !treffer; v++) {
        const { knopf } = await R.warte(el, '.pf-satz');
        treffer = A.q.satz.includes(+knopf.dataset.i);
        knopf.classList.add(treffer ? 'richtig' : 'falsch');
        if (!treffer) { R.ton('falsch'); R.meldung(v === 0 ? 'Nicht ganz. Such das Schlüsselwort aus der Frage im Text.' : 'Hier steht es – schau genau hin.'); }
      }
      A.q.satz.forEach((i) => el.querySelector('.pf-satz[data-i="' + i + '"]').classList.add('richtig'));
      el.querySelectorAll('.pf-satz').forEach((b) => { b.disabled = true; });
      sch.innerHTML = '✍️ <b>Schritt 2:</b> Bau die Antwort als ganzen Satz – mit <b>' + A.T.er + '</b>, nicht mit je.';
      const bau = el.querySelector('.pf-bau'); bau.hidden = false;
      const kach = mischen([...A.q.teile[0], ...A.q.extra]);
      bau.innerHTML = '<div class="pf-zeile"></div><div class="pf-kacheln">' + kach.map((t, i) => '<button type="button" class="pf-kachel" data-k="' + i + '">' + esc(t) + '</button>').join('') + '</div><div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen">Prüfen ✓</button><button type="button" class="kr-btn" data-w="leer">↺ Leeren</button></div>';
      const zeile = bau.querySelector('.pf-zeile'), gewaehlt = [];
      const zeichne = () => { zeile.innerHTML = gewaehlt.length ? gewaehlt.map((i, j) => '<button type="button" class="pf-kachel drin" data-z="' + j + '">' + esc(kach[i]) + '</button>').join('') : '<span class="pf-platz">Tipp die Teile unten an …</span>'; bau.querySelectorAll('.pf-kacheln .pf-kachel').forEach((b) => b.classList.toggle('weg', gewaehlt.includes(+b.dataset.k))); };
      zeichne(); bau.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      loesungZeigen({ typ: 'lesen2', loesung: A.q.teile[0] });
      bau.addEventListener('click', (e) => { const b = e.target.closest('.pf-kachel'); if (!b || b.disabled) return; R.ton('klick'); if (b.dataset.z != null) gewaehlt.splice(+b.dataset.z, 1); else if (!gewaehlt.includes(+b.dataset.k)) gewaehlt.push(+b.dataset.k); zeichne(); });
      for (;;) { const { w } = await R.warte(bau, '[data-w]'); if (w === 'leer') { gewaehlt.length = 0; zeichne(); continue; } if (!gewaehlt.length) { R.meldung('Tipp zuerst Teile an.'); continue; } break; }
      antwort = gewaehlt.map((i) => kach[i]).join(' ');
      const satzOk = A.loesungen.map(norm).includes(norm(antwort));
      erg = satzOk ? (treffer ? 'ok' : 'fast') : 'falsch';
      if (!treffer && satzOk) A.grund = 'Den Satz hast du gut gebaut. Nächstes Mal findest du die Stelle im Text sicher selbst.';
      bau.querySelectorAll('.pf-kachel').forEach((b) => { b.disabled = true; }); zeile.classList.add(satzOk ? 'richtig' : 'falsch'); bau.querySelector('.kr-knoepfe').remove();
    }
    if (hilfe && erg !== 'falsch') erg = 'hilfe';
    // Rückmeldung
    const muster = A.muster || (Array.isArray(A.richtig) ? (A.typ === 'zwei' ? A.richtig.join(' à ') : A.richtig.join(', ')) : A.richtig) || (A.loesungen || [])[0] || '';
    if (!pruefung) {
      const kopfT = erg === 'ok' ? zufall(['✓ Richtig!', '✓ Genau!', '✓ Parfait !', '✓ Super!', '✓ Bien joué !']) : erg === 'fast' ? '≈ Fast!' : erg === 'hilfe' ? '✓ Richtig – mit Tipp.' : '✗ Noch nicht.';
      rueck.innerHTML = '<div class="kr-hinweis ' + (erg === 'falsch' ? 'schlecht' : 'gut') + '" data-vor><b>' + kopfT + '</b> ' + (erg === 'fast' && A.grund ? A.grund + ' ' : '') +
        (erg === 'falsch' ? 'Richtig ist: <b>' + esc(muster) + '</b>' + (A.vor === 'Il est' ? ' (Il est …)' : '') + '<br>' + (A.warum || '') : erg === 'ok' && box(A.karte) >= 2 ? '' : (A.warum ? '<span class="pf-leise">' + A.warum + '</span>' : '')) + '</div>';
      R.ton(erg === 'falsch' ? 'falsch' : 'pling'); if (erg === 'falsch') R.vib(40);
      // Nach einem Fehler beim Schreiben: einmal richtig abschreiben (so bleibt es hängen)
      if (erg === 'falsch' && A.typ === 'tippen') {
        rueck.insertAdjacentHTML('beforeend', '<div class="pf-ab"><p>✍️ Schreib es einmal richtig ab:</p><div class="pf-tipp' + (A.breit ? ' breit' : '') + '">' + (A.vor ? '<span>' + esc(A.vor) + '</span>' : '') + '<input class="pf-ein pf-ab-ein" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + esc(muster) + '">' + (A.nach ? '<span>' + esc(A.nach) + '</span>' : '') + '</div></div>');
        const ab = rueck.querySelector('.pf-ab-ein'); setTimeout(() => { try { ab.focus(); } catch (e) { /* egal */ } }, 60);
        rueck.insertAdjacentHTML('beforeend', '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button></div>');
        loesungZeigen({ typ: 'abschreiben', loesung: muster });
        ab.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); rueck.querySelector('[data-w="weiter"]').click(); } });
        for (let v = 0; ; v++) {
          await R.warte(rueck, '[data-w="weiter"]');
          if (pruefe(ab.value, [muster]).erg !== 'falsch' || v >= 2) break;
          R.meldung('Noch nicht ganz gleich. Schau genau: <b>' + esc(muster) + '</b>'); ab.classList.add('kr-wackelt'); setTimeout(() => ab.classList.remove('kr-wackelt'), 500);
        }
      } else {
        rueck.insertAdjacentHTML('beforeend', '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button>' + ((A.hoerNach || A.hoer) ? hoer((A.hoerNach || A.hoer).replace(/…/g, muster)) : '') + '</div>');
        rueck.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        await R.warte(rueck, '[data-w="weiter"]');
      }
    }
    return { erg, antwort, muster };
  }
  function satzPruefen(antwort, art) {
    const a = norm(antwort).replace(/’/g, "'");
    const ok = art === 'comment' ? /^je vais (a|à) l'?[ée]cole (en|à|a) [a-zéèêàç' -]{2,}$/.test(a) || /^je vais (a|à) l'?[ée]cole (avec|en|à|a) /.test(a)
      : /^((apr[eè]s l'[ée]cole|le samedi),? )?je vais (à|a|au|aux|chez|en) [a-zéèêàç' -]{2,}( (apr[eè]s l'[ée]cole|le samedi))?$/.test(a);
    if (ok) return /[àéè]/.test(antwort) || !/(a l'|apres|ecole)/.test(lose(antwort)) ? { erg: 'ok' } : { erg: 'fast', grund: 'Achte auf die Akzente: <b>à</b>, <b>école</b>, <b>après</b>.' };
    if (/^tu vas/.test(a)) return { erg: 'falsch' };
    return { erg: 'falsch' };
  }
  const aufgabeText = (A) => ({ wahl: A.mehrfach ? 'Tipp alle passenden an, dann „Prüfen“.' : 'Tipp die richtige Antwort an.', zwei: 'Tipp einen Tag und eine Uhrzeit an, dann „Prüfen“.', tippen: 'Schreib die Antwort ins Feld, dann „Prüfen“.', kacheln: 'Tipp die Kacheln der Reihe nach an, dann „Prüfen“.', lesen: 'Zuerst: Tipp den Satz im Text an, in dem die Antwort steht.' }[A.typ] || '');

  // ---------- Alles auf einen Blick (Spickzettel je Etappe; Ex. 6: Erklärung vor dem Textbauen) ----------
  const ERKLAERUNG = {
    jours: () => '<h2 class="kr-h2">📅 Les jours – die Wochentage</h2><p class="kr-lead">Sieben Tage, immer in derselben Reihe. Und: <b>klein</b> schreiben!</p>' +
      '<div class="pf-wochen">' + D.JOURS_HAKEN.map(([sy, j, t], i) => '<div><span>' + sy + '</span><b>' + j + '</b><small>' + D.JOURS_DE[i] + '</small><i>' + esc(t) + '</i>' + hoer(j) + '</div>').join('') + '</div>' +
      '<div class="pf-regeln"><p><b>avant</b> = davor · <b>après</b> = danach</p><p><b>hier</b> = gestern · <b>aujourd’hui</b> = heute · <b>demain</b> = morgen</p><p><b>le premier jour</b> = lundi · <b>le dernier jour</b> = dimanche · <b>entre</b> = zwischen</p></div>',
    heure: () => '<h2 class="kr-h2">🕗 L’heure – die Uhrzeit</h2><p class="kr-lead">Kurzer Zeiger = Stunde. Langer Zeiger = Minuten. Dann: <b>Il est</b> + Zahl + <b>heures</b>.</p>' +
      '<div class="pf-uhren">' + [[8, 0], [7, 15], [10, 30], [9, 45], [3, 20], [4, 50]].map(([h, m]) => '<div>' + uhrSvg(h, m, { px: 120 }) + '<b>' + D.heureTexte(h, m)[0] + '</b>' + hoer('Il est ' + D.heureTexte(h, m)[0]) + '</div>').join('') + '</div>' +
      '<div class="pf-regeln"><p>:15 → <b>et quart</b> · :30 → <b>et demie</b></p><p>:45 → <b>nächste</b> Stunde <b>moins le quart</b> (9:45 = dix heures moins le quart)</p><p>nach halb → nächste Stunde <b>moins</b> … (4:50 = cinq heures moins dix)</p><p>1 Uhr → <b>une heure</b> (ohne s) · 12 Uhr → <b>midi</b> (Mittag) / <b>minuit</b> (Nacht)</p></div>' +
      '<p class="pf-zahlen">' + D.ZAHL.slice(1).map((z, i) => '<span><small>' + (i + 1) + '</small>' + z + '</span>').join('') + ' ' + hoer(D.ZAHL.slice(1).join(', ')) + '</p>',
    emploi: () => '<h2 class="kr-h2">🗓 L’emploi du temps – der Stundenplan</h2><p class="kr-lead">Links der Tag, oben die Uhrzeit. Wo sich Zeile und Spalte treffen, steht das Fach.</p>' + planHtml(D.PLAENE[0], ['mardi', '9h00']) +
      '<div class="pf-regeln">' + D.FRAGEWOERTER.map(([f, de, a]) => '<p><b>' + esc(f) + '</b> = ' + esc(de) + ' <span class="pf-leise">' + esc(a) + '</span></p>').join('') + '</div>' +
      '<p class="pf-zahlen">' + Object.entries(D.FAECHER).map(([f, de]) => '<span><small>' + de + '</small>' + f + '</span>').join('') + '</p>',
    etre: () => '<h2 class="kr-h2">🧩 Être et avoir</h2><p class="kr-lead">Die zwei wichtigsten Verben. Lern sie wie einen Rap – laut, sechs Zeilen.</p>' + verbTabelle(['etre', 'avoir']) +
      '<div class="pf-regeln"><p>⚠️ <b>est</b> = ist · <b>et</b> = und. (Il <b>est</b> grand <b>et</b> sympa.)</p><p>⚠️ <b>j’ai</b> – nie „je ai“.</p><p>Ein Nomen? Erst das passende Wort finden: <b>Ma trousse = elle</b> → elle <b>est</b> · <b>Les élèves = ils</b> → ils <b>sont</b></p></div>',
    aller: () => '<h2 class="kr-h2">🚌 Le verbe aller</h2><p class="kr-lead">aller = gehen, fahren. Es ist unregelmäßig – also auswendig.</p>' + verbTabelle(['aller']) +
      '<div class="pf-regeln"><p>Frage mit <b>tu vas</b> → Antwort mit <b>je vais</b>: Comment vas-tu à l’école ? → <b>Je vais à l’école en bus.</b></p><p><b>en</b> bus · <b>en</b> voiture · <b>en</b> train – aber <b>à</b> pied · <b>à</b> vélo · <b>à</b> trottinette</p><p>Où vas-tu après l’école ? → <b>Après l’école, je vais à la maison.</b></p></div>',
    texte: () => '<h2 class="kr-h2">🔎 Texte inconnu – wie ein Detektiv</h2><p class="kr-lead">Du musst nicht jedes Wort verstehen. Drei Schritte reichen.</p>' +
      '<ol class="pf-schritte"><li><b>Frage lesen</b> – das Schlüsselwort finden (âge, avec qui, comment, mercredi …).</li><li><b>Im Text suchen</b> – der Satz mit dem Schlüsselwort hat die Antwort.</li><li><b>Ganzer Satz</b> – Sofia sagt „je“, du schreibst <b>elle</b>: je suis → <b>elle est</b> · j’ai → <b>elle a</b> · je vais → <b>elle va</b> · mon/ma/mes → <b>son/sa/ses</b>.</li></ol>' +
      '<div class="pf-regeln"><p>Text: „J’ai onze ans.“ → Quel âge a Sofia ? → <b>Elle a onze ans.</b></p><p>Text: „avec mes parents“ → Avec qui habite-t-elle ? → <b>Elle habite avec ses parents.</b></p></div>',
    ecrit: () => '<h2 class="kr-h2">✍️ Mon texte – dein Text</h2><p class="kr-lead">Im Test schreibst du 8 bis 10 Sätze über dich und deine Woche. Der Trick: Du baust deinen Text <b>jetzt</b> – und lernst ihn wie einen Song-Text. Dann ist er im Test schon fertig in deinem Kopf.</p>' +
      '<ol class="pf-schritte"><li><b>Bauen</b> – Satz für Satz, mit deinen Antworten.</li><li><b>Lücken</b> – ein Wort fehlt, du schreibst es.</li><li><b>Blind</b> – ganzer Satz aus dem Kopf.</li></ol><p class="kr-leise">Pflicht im Test: <b>je suis</b>, <b>j’ai</b>, <b>je vais</b> und eine Uhrzeit. Dein Bauplan hat alles drin.</p>',
  };
  const verbTabelle = (vs) => '<div class="pf-verben">' + vs.map((v) => '<div><h4>' + D.VERBEN[v].name + ' <small>(' + D.VERBEN[v].de + ')</small> ' + hoer(D.PERSONEN.map((p) => D.VERBEN[v].zeigen[p].replace(' / elles', '').replace(' / elle', '')).join(', ')) + '</h4>' + D.PERSONEN.map((p) => '<p>' + D.VERBEN[v].zeigen[p].replace(/(\S+)$/, '<b>$1</b>') + '</p>').join('') + '</div>').join('') + '</div>';
  async function erklaeren(st, { knopf = 'Zurück ➜' } = {}) {
    const el = R.seite('<span class="kr-kicker">' + STATION[st].sy + ' ' + esc(STATION[st].t) + ' · Alles auf einen Blick</span>' + ERKLAERUNG[st]() + '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">' + esc(knopf) + '</button></div>', { schmal: true, aufgabe: 'Lies alles in Ruhe. Tipp 🔊, um das Französische zu hören.' });
    await R.warte(el, '[data-w="ok"]');
  }

  // ---------- ① Lernen: Regel für Regel – Erklärung, Beispiel, „So fragt der Test“, Achtung, dann gleich ausprobieren ----------
  const lead = (t) => '<p class="kr-lead">' + t + '</p>';
  const achtung = (t) => '<p class="pf-achtung"><b>⚠️ Achtung:</b> ' + t + '</p>';
  const trick = (t) => '<p class="pf-tipp-l">🧠 ' + t + '</p>';
  const soTest = (fr, de, frage = '', antwort = '', h = '') => '<div class="pf-testbsp"><span class="pf-tb-k">📝 So fragt der Test</span><p class="pf-tb-c">' + esc(fr) + '</p><small>' + esc(de) + '</small>' +
    (frage ? '<p class="pf-tb-f"><span class="pf-tb-q">' + frage + '</span>' + (h ? hoer(h) : '') + '<span class="pf-tb-p">➜</span><b>' + antwort + '</b></p>' : '') + '</div>';
  const tagReihe = (tage, an) => '<div class="pf-reihe">' + tage.map(([k, j], i) => '<div class="' + (i === an ? 'an' : '') + '"><small>' + k + '</small><b>' + j + '</b></div>').join('') + '</div>';
  const uhrBsp = (zs) => '<div class="pf-uhren">' + zs.map(([h, m]) => { const t = D.heureTexte(h, m)[0]; return '<div>' + uhrSvg(h, m, { px: 110 }) + '<small>' + h + ':' + String(m).padStart(2, '0') + '</small><b>Il est ' + t + '.</b>' + hoer('Il est ' + t) + '</div>'; }).join('') + '</div>';
  const fragewoerter = (idx) => '<div class="pf-regeln">' + idx.map((i) => { const [f, de, a] = D.FRAGEWOERTER[i]; return '<p><b>' + esc(f) + '</b> = ' + esc(de) + ' <span class="pf-leise">' + esc(a) + '</span></p>'; }).join('') + '</div>';
  const schwaechste = (ids, n) => mischen(ids).sort((a, b) => box(a) - box(b)).slice(0, n);
  const P0 = D.PLAENE[0];   // Léa – das Beispiel in den Erklärungen
  const LEKTION = {
    jours: [
      { t: 'Die sieben Tage', kurz: 'lundi · mardi · mercredi · jeudi · vendredi · samedi · dimanche – immer <b>klein</b>.',
        html: () => lead('Die Woche hat sieben Tage, immer in derselben Reihe. Auf Französisch schreibt man sie <b>klein</b>: lundi – nicht Lundi.') +
          '<div class="pf-wochen">' + D.JOURS_HAKEN.map(([sy, j, t], i) => '<div><span>' + sy + '</span><b>' + j + '</b><small>' + D.JOURS_DE[i] + '</small><i>' + esc(t) + '</i>' + hoer(j) + '</div>').join('') + '</div>' +
          trick('Eselsbrücke: Die Tage heißen nach Planeten – lundi kommt von la Lune (Mond), mardi von Mars, mercredi von Merkur …') +
          soTest('Écris le jour en français.', 'Schreib den Tag auf Französisch – klein.', 'Mittwoch = …', 'mercredi') +
          achtung('Die schweren Wörter: mer<b>c</b>redi (mit r und c) · sam<b>e</b>di (mit e in der Mitte) · dimanch<b>e</b> (mit e am Ende).'),
        aufgaben: () => ['j:ordre', ...schwaechste(['j:mercredi', 'j:jeudi', 'j:vendredi', 'j:samedi', 'j:dimanche'], 2)] },
      { t: 'avant und après', kurz: '<b>avant</b> = davor · <b>après</b> = danach. Nach dimanche kommt wieder lundi.',
        html: () => lead('<b>avant</b> = davor · <b>après</b> = danach. Denk an die Reihe der Tage und geh einen Schritt nach links oder nach rechts.') +
          tagReihe([['avant', 'mardi'], ['', 'mercredi'], ['après', 'jeudi']], 1) +
          soTest('Écris le jour qui vient avant et le jour qui vient après.', 'Schreib den Tag davor und den Tag danach.', 'Quel jour vient <b>après</b> mercredi ?', 'jeudi', 'Quel jour vient après mercredi ?') +
          achtung('Die Woche ist ein Kreis: Nach <b>dimanche</b> kommt wieder <b>lundi</b> – und vor lundi kommt dimanche.'),
        aufgaben: () => [...mischen(['j:apres', 'j:avant']), ...schwaechste(['j:apres', 'j:avant'], 1)] },
      { t: 'hier, aujourd’hui, demain', kurz: '<b>hier</b> = gestern · <b>aujourd’hui</b> = heute · <b>demain</b> = morgen.',
        html: () => lead('<b>aujourd’hui</b> = heute · <b>demain</b> = morgen, also der Tag danach · <b>hier</b> = gestern, also der Tag davor.') +
          tagReihe([['hier', 'lundi'], ['aujourd’hui', 'mardi'], ['demain', 'mercredi']], 1) +
          soTest('Complète les phrases avec le bon jour.', 'Ergänze die Sätze mit dem richtigen Tag.', 'Aujourd’hui, c’est mardi. <b>Demain</b>, c’est …', 'mercredi', 'Aujourd’hui, c’est mardi. Demain, c’est mercredi') +
          achtung('<b>hier</b> heißt nicht „hier“ wie auf Deutsch – es heißt <b>gestern</b>!'),
        aufgaben: () => ['j:demain', 'j:hier'] },
      { t: 'le premier, le dernier, entre', kurz: '<b>le premier jour</b> = lundi · <b>le dernier jour</b> = dimanche · <b>entre</b> = zwischen.',
        html: () => lead('<b>le premier jour</b> = der erste Tag ➜ lundi · <b>le dernier jour</b> = der letzte Tag ➜ dimanche · <b>entre</b> = zwischen.') +
          tagReihe([['', 'mardi'], ['entre', 'mercredi'], ['', 'jeudi']], 1) +
          soTest('Complète les phrases avec le bon jour.', 'Ergänze die Sätze mit dem richtigen Tag.', 'Le jour <b>entre</b> mardi et jeudi, c’est le …', 'mercredi', 'Le jour entre mardi et jeudi, c’est le mercredi'),
        aufgaben: () => ['j:premier', 'j:entre'] },
    ],
    heure: [
      { t: 'Die volle Stunde', kurz: 'Il est huit heure<b>s</b>. · une heure (ohne s) · 12 Uhr mittags = <b>midi</b>.',
        html: () => lead('Der <b>kurze</b> Zeiger zeigt die Stunde, der <b>lange</b> die Minuten. Steht der lange Zeiger oben auf der 12, ist es eine volle Stunde: <b>Il est</b> + Zahl + <b>heures</b>.') +
          uhrBsp([[8, 0], [1, 0], [12, 0]]) +
          '<p class="pf-zahlen">' + D.ZAHL.slice(1).map((z, i) => '<span><small>' + (i + 1) + '</small>' + z + '</span>').join('') + ' ' + hoer(D.ZAHL.slice(1).join(', ')) + '</p>' +
          soTest(CONSIGNE.heure[0], 'Wie spät ist es? Schreib die Uhrzeit in Wörtern – nicht in Zahlen.', uhrSvg(8, 0, { px: 64 }) + ' Il est …', 'huit heures') +
          achtung('<b>une heure</b> – ohne s. Ab zwei mit s: deux heure<b>s</b>. Und 12 Uhr mittags heißt <b>midi</b>.'),
        aufgaben: () => schwaechste(['h:pile', 'h:une', 'h:midi'], 3) },
      { t: 'Viertel nach und halb', kurz: ':15 ➜ <b>et quart</b> · :30 ➜ <b>et demie</b> (die Stunde bleibt).',
        html: () => lead('Zeigt der lange Zeiger auf die 3, ist es Viertel nach: <b>et quart</b>. Zeigt er auf die 6, ist es halb: <b>et demie</b>.') + uhrBsp([[7, 15], [10, 30]]) +
          soTest(CONSIGNE.heure[0], 'Wie spät ist es? Schreib die Uhrzeit in Wörtern – nicht in Zahlen.', uhrSvg(10, 30, { px: 64 }) + ' Il est …', 'dix heures et demie') +
          achtung('Auf Deutsch sagt man „halb elf“. Auf Französisch bleibt die Stunde, die schon war: 10:30 = <b>dix heures et demie</b>.'),
        aufgaben: () => ['h:quart', 'h:demie'] },
      { t: 'Minuten nach der vollen Stunde', kurz: 'bis :30 ➜ Stunde + Minuten: 8:10 = huit heures <b>dix</b>.',
        html: () => lead('Bis zur halben Stunde sagst du die Stunde und dann einfach die Minuten: <b>cinq</b>, <b>dix</b>, <b>vingt</b>, <b>vingt-cinq</b>.') + uhrBsp([[8, 10], [3, 20]]) +
          soTest(CONSIGNE.heure[0], 'Wie spät ist es? Schreib die Uhrzeit in Wörtern – nicht in Zahlen.', uhrSvg(8, 10, { px: 64 }) + ' Il est …', 'huit heures dix'),
        aufgaben: () => ['h:apres', 'h:apres'] },
      { t: 'Minuten vor der vollen Stunde', kurz: 'nach :30 ➜ <b>nächste</b> Stunde <b>moins</b> …: 4:50 = cinq heures moins dix.',
        html: () => lead('Nach halb zählt man von der <b>nächsten</b> Stunde zurück. <b>moins</b> heißt „weniger“: 9:45 = zehn Uhr weniger ein Viertel = <b>dix heures moins le quart</b>.') + uhrBsp([[9, 45], [4, 50]]) +
          soTest(CONSIGNE.heure[0], 'Wie spät ist es? Schreib die Uhrzeit in Wörtern – nicht in Zahlen.', uhrSvg(4, 50, { px: 64 }) + ' Il est …', 'cinq heures moins dix') +
          achtung('Nimm die <b>nächste</b> Stunde! 9:45 ➜ <b>dix</b> heures moins le quart – nicht neuf.'),
        aufgaben: () => ['h:moinsquart', 'h:moins', 'h:moins'] },
    ],
    emploi: [
      { t: 'Den Stundenplan lesen', kurz: 'Zeile = <b>Tag</b>, Spalte = <b>Uhrzeit</b>. Wo sie sich treffen, steht das Fach.',
        html: () => lead('Links steht der <b>Tag</b>, oben die <b>Uhrzeit</b>. Wo sich Zeile und Spalte treffen, steht das Fach.') + planHtml(P0, ['mardi', '9h00']) +
          soTest(CONSIGNE.emploi[0], CONSIGNE.emploi[1], 'Quelle matière a lieu le mardi à 9h00 ?', 'histoire') +
          '<p class="pf-zahlen">' + Object.entries(D.FAECHER).map(([f, de]) => '<span><small>' + de + '</small>' + f + '</span>').join('') + '</p>',
        aufgaben: () => ['e:faecher', 'e:matiere', 'e:matiere'] },
      { t: 'Wann? Welcher Tag?', kurz: '<b>À quelle heure ?</b> = um wie viel Uhr · <b>Quel jour ?</b> = welcher Tag · <b>Quels jours ?</b> = welche Tage (mehrere).',
        html: () => lead('Das Fragewort sagt dir, was du im Plan suchen musst:') + fragewoerter([1, 2, 3]) + planHtml(P0, ['jeudi', '10h30']) +
          soTest(CONSIGNE.emploi[0], CONSIGNE.emploi[1], 'À quelle heure a lieu le cours de musique ?', '10h30') +
          achtung('<b>Quels jours</b> – mit s – heißt: mehrere Tage. Dann tippst du alle passenden an.'),
        aufgaben: () => ['e:heure', 'e:jour', 'e:quels'] },
      { t: 'Zählen und Ja/Nein', kurz: '<b>Combien de … ?</b> = wie viele ➜ eine Zahl · <b>Y a-t-il … ?</b> = gibt es ➜ oui oder non.',
        html: () => lead('Manche Fragen wollen eine <b>Zahl</b> – andere nur <b>oui</b> oder <b>non</b>:') + fragewoerter([4, 5]) + planHtml(P0, ['mercredi', '13h30']) +
          soTest(CONSIGNE.emploi[0], CONSIGNE.emploi[1], 'Y a-t-il cours le mercredi à 13h30 ?', 'non') +
          achtung('Ein Strich „–“ heißt: kein Unterricht. Er zählt nicht mit.'),
        aufgaben: () => ['e:combien', 'e:yatil', 'e:nombre'] },
      { t: 'Erstes, letztes, beginnt mit', kurz: '<b>première</b> = erste (links) · <b>dernière</b> = letzte (rechts) · <b>commence par</b> = beginnt mit.',
        html: () => lead('<b>la première matière</b> = das erste Fach (ganz links) · <b>la dernière matière</b> = das letzte Fach (ganz rechts, ohne „–“) · <b>commence par</b> = beginnt mit.') + planHtml(P0, ['lundi', null]) +
          soTest(CONSIGNE.emploi[0], CONSIGNE.emploi[1], 'Quelle est la dernière matière du lundi ?', 'sport'),
        aufgaben: () => ['e:premiere', 'e:commence', 'e:jourheure'] },
    ],
    etre: [
      { t: 'être = sein', kurz: 'je <b>suis</b> · tu <b>es</b> · il/elle <b>est</b> · nous <b>sommes</b> · vous <b>êtes</b> · ils/elles <b>sont</b>',
        html: () => lead('<b>être</b> ist unregelmäßig. Lern die sechs Formen wie einen Rap – laut, Zeile für Zeile.') + verbTabelle(['etre']) +
          soTest('Complète avec le verbe ÊTRE.', 'Setz die richtige Form von être ein.', 'Nous <span class="pf-luecke">___</span> au gymnase.', 'sommes', 'Nous sommes au gymnase') +
          achtung('tu <b>es</b> und il <b>est</b> klingen gleich. Schau, wer davor steht.'),
        aufgaben: () => schwaechste(D.PERSONEN.map((p) => 'v:etre:' + p), 3) },
      { t: 'avoir = haben', kurz: 'j’<b>ai</b> · tu <b>as</b> · il/elle <b>a</b> · nous <b>avons</b> · vous <b>avez</b> · ils/elles <b>ont</b>',
        html: () => lead('<b>avoir</b> = haben. Auch das Alter sagt man mit avoir: <b>J’ai treize ans.</b> (wörtlich: Ich habe dreizehn Jahre.)') + verbTabelle(['avoir']) +
          soTest('Complète avec le verbe AVOIR.', 'Setz die richtige Form von avoir ein.', 'Les élèves <span class="pf-luecke">___</span> une pause.', 'ont', 'Les élèves ont une pause') +
          achtung('<b>j’ai</b> – nie „je ai“. Und: ils <b>ont</b> (sie haben) ist nicht ils <b>sont</b> (sie sind).'),
        aufgaben: () => schwaechste(D.PERSONEN.map((p) => 'v:avoir:' + p), 3) },
      { t: 'Ein Nomen statt il oder elle', kurz: 'Ma trousse = <b>elle</b> ➜ est · Les élèves = <b>ils</b> ➜ sont',
        html: () => lead('Im Test steht oft ein Nomen statt <b>il</b> oder <b>elle</b>. Frag dich zuerst: Welches Wort passt? Dann nimm dessen Form.') +
          '<div class="pf-regeln"><p><b>Mon frère</b>, le prof ➜ <b>il</b> ➜ Mon frère <b>est</b> grand.</p><p><b>Ma trousse</b>, ma sœur ➜ <b>elle</b> ➜ Ma trousse <b>est</b> bleue.</p><p><b>Les élèves</b>, mes amis ➜ <b>ils</b> ➜ Les élèves <b>sont</b> en classe.</p><p><b>Mes sœurs</b>, les filles ➜ <b>elles</b> ➜ Mes sœurs <b>ont</b> un chat.</p></div>' +
          trick('<b>le, mon</b> ➜ il · <b>la, ma</b> ➜ elle · <b>les, mes</b> (mehrere) ➜ ils oder elles.') +
          soTest('Remplace par il, elle, ils ou elles.', 'Welches Wort passt für das Nomen?', '<b>Mes amis</b> sont sympas. ➜ … sont sympas.', 'ils'),
        aufgaben: () => ['v:nomen', 'v:nomen', ...schwaechste(['v:etre:il', 'v:etre:ils', 'v:avoir:il', 'v:avoir:ils'], 1)] },
      { t: 'est oder et?', kurz: '<b>est</b> = ist (Verb) · <b>et</b> = und.',
        html: () => lead('<b>est</b> und <b>et</b> klingen fast gleich – aber: <b>est</b> = ist · <b>et</b> = und.') +
          '<div class="pf-regeln"><p>Il <b>est</b> grand <b>et</b> sympa. = Er <b>ist</b> groß <b>und</b> nett.</p></div>' +
          trick('Setz auf Deutsch „ist“ ein. Passt es? ➜ <b>est</b>. Passt „und“? ➜ <b>et</b>.') +
          soTest('Complète avec « est » ou « et ».', 'est (= ist) oder et (= und)?', 'Léa ' + '<span class="pf-luecke">___</span>' + ' grande.', 'est'),
        aufgaben: () => ['v:etest', 'v:etest'] },
    ],
    aller: [
      { t: 'aller = gehen, fahren', kurz: 'je <b>vais</b> · tu <b>vas</b> · il/elle <b>va</b> · nous <b>allons</b> · vous <b>allez</b> · ils/elles <b>vont</b>',
        html: () => lead('<b>aller</b> heißt gehen oder fahren. Es ist ganz unregelmäßig – also auswendig, wie einen Rap.') + verbTabelle(['aller']) +
          soTest('Complète avec le verbe ALLER au présent.', 'Setz die richtige Form von aller ein.', 'Nous <span class="pf-luecke">___</span> à la cantine à midi.', 'allons', 'Nous allons à la cantine à midi') +
          achtung('ils <b>vont</b> – nicht „allent“. Nur nous <b>all</b>ons und vous <b>all</b>ez fangen mit all- an.'),
        aufgaben: () => schwaechste(D.PERSONEN.map((p) => 'v:aller:' + p), 4) },
      { t: 'Wie kommst du zur Schule?', kurz: 'Comment vas-tu à l’école ? ➜ <b>Je vais à l’école en bus.</b> (en bus · à pied)',
        html: () => lead('Die Frage hat <b>tu vas</b> (du gehst). Deine Antwort hat <b>je vais</b> (ich gehe) – und zwar als <b>ganzer Satz</b>.') +
          soTest('Réponds avec une phrase complète et le verbe ALLER.', 'Antworte mit einem ganzen Satz und mit aller.', 'Comment vas-tu à l’école ?', 'Je vais à l’école en bus.', 'Comment vas-tu à l’école ?') +
          '<div class="pf-regeln"><p><b>en</b> bus · <b>en</b> voiture · <b>en</b> train</p><p><b>à</b> pied · <b>à</b> vélo · <b>à</b> trottinette</p></div>' +
          achtung('Nur „en bus“ gibt keinen Punkt. Im Test zählt der <b>ganze Satz</b>.'),
        aufgaben: () => ['a:comment', 'a:comment'] },
      { t: 'Wohin gehst du?', kurz: 'Où vas-tu après l’école ? ➜ <b>Après l’école, je vais à la maison.</b>',
        html: () => lead('<b>Où</b> = wohin. Nimm die Wörter aus der Frage und setz <b>je vais</b> + Ort dahinter.') +
          soTest('Réponds avec une phrase complète et le verbe ALLER.', 'Antworte mit einem ganzen Satz und mit aller.', 'Où vas-tu après l’école ?', 'Après l’école, je vais à la maison.', 'Où vas-tu après l’école ?') +
          '<div class="pf-regeln"><p><b>à la</b> maison · <b>à la</b> piscine · <b>au</b> parc · <b>au</b> foot · <b>chez</b> mon ami</p></div>',
        aufgaben: () => ['a:ou', 'a:ou'] },
    ],
    texte: [
      { t: 'Wie ein Detektiv: das Schlüsselwort', kurz: 'Frage lesen ➜ <b>Schlüsselwort</b> finden ➜ im Text den Satz mit diesem Wort suchen.',
        html: () => lead('Du musst nicht jedes Wort verstehen. Such in der Frage das <b>Schlüsselwort</b> – und dann dieses Wort im Text. Dort steht die Antwort.') +
          '<ol class="pf-schritte"><li><b>Frage lesen:</b> Quel <u>âge</u> a Marco ? ➜ âge = Alter ➜ such „ans“.</li><li><b>Im Text suchen:</b> „Salut, je m’appelle Marco et j’ai <u>douze ans</u>.“</li><li><b>Antworten</b> – mit einem ganzen Satz (Regel 2 und 3).</li></ol>' +
          soTest(CONSIGNE.texte[0], CONSIGNE.texte[1]),
        aufgaben: () => ['l:0'] },
      { t: 'Aus je wird il oder elle', kurz: 'je suis ➜ <b>il est</b> · j’ai ➜ <b>il a</b> · je vais ➜ <b>il va</b> · mon/ma/mes ➜ <b>son/sa/ses</b>',
        html: () => lead('Im Text spricht Marco selbst: <b>je</b>. Du schreibst <b>über</b> ihn: <b>il</b> – bei einem Mädchen <b>elle</b>.') +
          '<div class="pf-regeln"><p>je suis ➜ <b>il est</b> · j’ai ➜ <b>il a</b> · je vais ➜ <b>il va</b> · j’habite ➜ <b>il habite</b></p><p>mon frère ➜ <b>son</b> frère · ma mère ➜ <b>sa</b> mère · mes parents ➜ <b>ses</b> parents</p></div>' +
          soTest(CONSIGNE.texte[0], CONSIGNE.texte[1], 'Text: « J’ai douze ans. » – Quel âge a Marco ?', 'Il a douze ans.') +
          achtung('„J’ai douze ans“ abschreiben gibt keinen Punkt. Im Test muss es heißen: <b>Il a douze ans.</b>'),
        aufgaben: () => ['l:1', 'l:2'] },
      { t: 'Immer ein ganzer Satz', kurz: 'Jede Antwort ist ein <b>ganzer Satz</b> – nimm die Wörter der Frage.',
        html: () => lead('Für jede Antwort gibt es im Test <b>2 Punkte</b> – aber nur mit einem ganzen Satz. Trick: Nimm die Wörter aus der Frage.') +
          '<div class="pf-regeln"><p>Que fait-il <b>le mercredi après-midi</b> ? ➜ <b>Le mercredi après-midi, il va</b> au foot.</p><p>Comment va-t-il à l’école et <b>pourquoi</b> ? ➜ … <b>parce que</b> … (= weil)</p></div>' +
          soTest(CONSIGNE.texte[0], CONSIGNE.texte[1], 'Que fait-il le mercredi après-midi ?', 'Le mercredi après-midi, il va au foot.'),
        aufgaben: () => ['l:3', 'l:4'] },
    ],
  };
  const MERKEN_ECRIT = ['Pflicht im Text: <b>je suis</b>, <b>j’ai</b>, <b>je vais</b> und eine Uhrzeit.', '8 bis 10 Sätze – jeder beginnt groß und endet mit einem Punkt.', 'Tage klein: le lundi, le mercredi …'];
  const merkenHtml = (st) => '<div class="pf-merken"><h3>🧠 Das merkst du dir</h3><ul>' + (st === 'ecrit' ? MERKEN_ECRIT : LEKTION[st].map((b) => b.kurz)).map((t) => '<li>' + t + '</li>').join('') + '</ul></div>';
  const fehlerHtml = (F, titel = 'Das war noch nicht richtig – so geht es:') => (F.length ? '<div class="pf-fehler"><h3>' + titel + '</h3><ul>' + F.slice(0, 10).map((f) => {
    f = Array.isArray(f) ? { a: f[0], r: f[1] } : f;
    return '<li><span>' + (f.t ? esc(f.t) + ': ' : '') + (f.a != null ? 'du: „' + esc(f.a || '(leer)') + '“' : '') + '</span><b>' + esc(f.r) + '</b>' + (f.w ? '<small>' + f.w + '</small>' : '') + '</li>';
  }).join('') + '</ul></div>' : '');

  // ---------- Der Weg: was kommt als Nächstes? ----------
  const SCHRITT = { lernen: ['①', '📖', 'Lernen'], ueben: ['②', '✏️', 'Üben'], test: ['③', '📝', 'Wie im Test'] };
  function schrittWas(art, st) {
    const s = STATION[st], ab = 'Ab ' + fmt(schwelle(st)) + ' von ' + s.punkte + ' Punkten ist die Etappe geschafft.';
    if (st === 'ecrit') return { lernen: 'Erst die Erklärung, dann baust du deinen eigenen Text – Satz für Satz.', ueben: 'Deinen Text lernen: erst mit Lücken, dann ganz aus dem Kopf.', test: 'Den ganzen Text frei schreiben – wie im Test. ' + ab }[art];
    return { lernen: LEKTION[st].length + ' Regeln, jede mit Beispiel. Nach jeder Regel probierst du es gleich aus.', ueben: (st === 'texte' ? 5 : 8) + ' Aufgaben gemischt, mit Tipp und Erklärung. Was falsch war, kommt wieder.', test: 'Wie im echten Test: ohne Hilfe, mit Punkten. ' + ab }[art];
  }
  const wdhFaellig = () => { const h = tagHeute(); return stand.wdhTag !== h && stand.tage.some((t) => t !== h) && REIHE.some((st) => W(st).u > 0); };
  function schrittVon(st) {
    const w = W(st);
    if (!w.l) return 'lernen';
    if (!w.u) return 'ueben';
    if (geschafft(st) || (w.tn >= 2 && w.letzt === 't')) return null;   // nicht festhängen: die Fehler kommen beim Wiederholen wieder
    return w.letzt === 't' ? 'ueben' : 'test';
  }
  function naechster() {
    if (wdhFaellig()) return { art: 'wdh' };
    for (const st of REIHE) { const a = schrittVon(st); if (a) return { art: a, st }; }
    if (!stand.proben.some((p) => p.s >= 45)) return { art: 'probe' };
    return { art: 'wdh' };
  }
  function naechsterText(n) {
    if (n.art === 'wdh') return { sy: '🔁', t: 'Aufwärmen: kurz wiederholen', was: '6 Aufgaben aus deinen Etappen – damit nichts verloren geht. Etwa 3 Minuten.', farbe: '#5ec8ff' };
    if (n.art === 'probe') return stand.probe ? { sy: '🏁', t: 'Test blanc – weitermachen', was: 'Teil ' + (stand.probe.teil + 1) + ' von 7. Deine Punkte sind gespeichert.', farbe: '#ff5d73' }
      : { sy: '🏁', t: 'Test blanc – der ganze Probe-Test', was: 'Alle Teile wie im echten Test, 60 Punkte. Etwa 30 Minuten – zwischen den Teilen kannst du Pause machen.', farbe: '#ff5d73' };
    const s = STATION[n.st], [nr, sy, name] = SCHRITT[n.art];
    return { sy: s.sy, t: 'Etappe ' + (REIHE.indexOf(n.st) + 1) + ' · ' + s.t, schritt: nr + ' ' + sy + ' ' + name, was: schrittWas(n.art, n.st), farbe: s.farbe };
  }
  function serie() { let n = 0; const d = new Date(); const set = new Set(stand.tage); for (let i = 0; i < 60; i++) { const x = new Date(d); x.setDate(d.getDate() - i); const s = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); if (set.has(s)) n++; else if (i > 0) break; } return n; }
  function fortschrittKopf() {
    const n = naechster();
    R.wurzel.querySelectorAll('.kr-fort i').forEach((x, j) => { const st = REIHE[j]; x.className = st ? (geschafft(st) ? 'fertig' : n.st === st ? 'jetzt' : '') : (stand.proben.some((p) => p.s >= 45) ? 'fertig' : n.art === 'probe' ? 'jetzt' : ''); });
  }
  // Ende jedes Schritts: was du geschafft hast – und ein Knopf zum nächsten Schritt (der rote Faden)
  async function schrittEnde({ kicker = '', titel = '', inhalt = '' }) {
    fortschrittKopf();
    const nt = naechsterText(naechster()), min = Math.round((Date.now() - sitzungT0) / 60000);
    const el = R.seite('<div class="kr-mitte pf-ende">' + (kicker ? '<span class="kr-kicker">' + esc(kicker) + '</span>' : '') + (titel ? '<h2 class="kr-h2">' + titel + '</h2>' : '') + inhalt +
      '<div class="pf-next klein" style="--st:' + nt.farbe + '"><span class="kr-kicker">Als Nächstes</span><p><b>' + nt.sy + ' ' + esc(nt.t) + (nt.schritt ? ' · ' + nt.schritt : '') + '</b><small>' + esc(nt.was) + '</small></p></div>' +
      (min >= 20 ? '<p class="kr-leise">Du lernst schon ' + min + ' Minuten. Eine Pause ist auch Lernen – morgen geht es genau hier weiter.</p>' : '') +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button><button type="button" class="kr-btn" data-w="uebersicht">Zur Übersicht</button></div></div>',
      { schmal: true, aufgabe: '„Weiter“ startet den nächsten Schritt – oder geh zur Übersicht.' });
    const { w } = await R.warte(el, '[data-w]');
    return w === 'weiter' ? 'weiter' : null;
  }

  // ---------- Übersicht: Gegner, „Als Nächstes“, der Weg ----------
  async function karte() {
    fortschrittKopf();
    const prog = prognose(), beste = stand.proben.reduce((a, p) => Math.max(a, p.s), 0), sr = serie(), hp = Math.max(0, 60 - prog);
    const n = naechster(), nt = naechsterText(n), geuebt = REIHE.some((st) => W(st).u > 0 || W(st).tn > 0);
    const zeile = (st, i) => {
      const s = STATION[st], w = W(st), ok = geschafft(st), jetzt = n.st === st;
      const stat = ok ? '✓ ' + fmt(w.bp) + ' / ' + s.punkte : jetzt ? '▶ jetzt' : w.tn ? fmt(w.bp) + ' / ' + s.punkte : w.l ? 'begonnen' : '';
      return '<button type="button" class="pf-ez' + (ok ? ' fertig' : '') + (jetzt ? ' jetzt' : '') + '" data-w="et:' + st + '" style="--st:' + s.farbe + '"><span class="pf-ez-nr">' + (i + 1) + '</span><span class="pf-ez-sy">' + s.sy + '</span>' +
        '<span class="pf-ez-t"><b>' + esc(s.t) + '</b><small>' + s.ex + ' · ' + s.punkte + ' Punkte im Test</small></span>' +
        '<span class="pf-ez-r"><span class="pf-ez-s">' + [w.l, w.u, ok].map((x, j) => '<i class="' + (x ? 'ok' : '') + '" title="' + SCHRITT[['lernen', 'ueben', 'test'][j]][2] + '">' + (j + 1) + '</i>').join('') + '</span><span class="pf-ez-st">' + stat + '</span></span></button>';
    };
    const el = R.seite('<div class="pf-boss klein"><div class="pf-boss-kopf"><span class="pf-boss-fig">' + bossBild({ fach: 'fr', nr: 1 }) + '</span><div><span class="kr-kicker">Dein Gegner</span><h2>LE TEST · Module 1</h2><p>Les jours, l’heure et les verbes · 60 Punkte</p></div>' +
      '<div class="pf-serie"><b>🔥 ' + sr + '</b><small>' + (sr === 1 ? 'Tag' : 'Tage') + ' in Folge</small></div></div>' +
      '<div class="pf-hp"><i style="width:' + Math.round(hp / 60 * 100) + '%"></i><span>❤️ ' + hp + ' / 60 PV</span></div>' +
      '<p class="pf-prog">Wenn heute Test wäre: <b>ca. ' + prog + ' / 60</b>' + (stand.prog0 != null && prog > stand.prog0 ? ' <span class="pf-plus">▲ +' + (prog - stand.prog0) + ' seit dem Start</span>' : '') + (beste ? ' · Test blanc: <b>' + fmt(beste) + '</b>' : '') + '</p></div>' +
      '<div class="pf-next" style="--st:' + nt.farbe + '"><span class="kr-kicker">Als Nächstes</span><div class="pf-next-in"><span class="pf-next-sy">' + nt.sy + '</span><div><b>' + esc(nt.t) + '</b>' + (nt.schritt ? '<span class="pf-chip">' + nt.schritt + '</span>' : '') + '<small>' + esc(nt.was) + '</small></div></div>' +
      '<button type="button" class="kr-btn haupt pf-los" data-w="weiter">▶ Los geht’s</button></div>' +
      '<h3 class="pf-weg-t">🗺 Dein Weg zum Test <small>7 Etappen = die Teile des Tests · jede mit ① Lernen ② Üben ③ Wie im Test</small></h3><div class="pf-weg">' + REIHE.map(zeile).join('') +
      '<button type="button" class="pf-ez boss' + (n.art === 'probe' ? ' jetzt' : '') + (beste >= 45 ? ' fertig' : '') + '" data-w="probe" style="--st:#ff5d73"><span class="pf-ez-nr">🏁</span><span class="pf-ez-sy">👾</span><span class="pf-ez-t"><b>Test blanc</b><small>Der ganze Probe-Test · 60 Punkte</small></span><span class="pf-ez-r"><span class="pf-ez-st">' + (stand.probe ? '⏸ Teil ' + (stand.probe.teil + 1) + ' von 7' : beste >= 45 ? '👑 ' + fmt(beste) + ' / 60' : beste ? fmt(beste) + ' / 60' : 'ab 45 Punkten besiegt') + '</span></span></button></div>' +
      '<div class="kr-knoepfe pf-fuss">' + (geuebt ? '<button type="button" class="kr-btn" data-w="wdh">🔁 Wiederholen</button>' : '') + '<button type="button" class="kr-btn" data-w="blatt">📄 Lernblatt</button><button type="button" class="kr-btn" data-w="tricks">🧠 So lernst du hier</button></div>',
      { aufgabe: 'Tipp „Los geht’s“ – die App zeigt dir immer den nächsten Schritt.' });
    const { w } = await R.warte(el, '[data-w]');
    return w;
  }

  // ---------- Etappe: was im Test kommt, die drei Schritte, Bonus-Spiel ----------
  async function etappe(st) {
    fortschrittKopf();
    const s = STATION[st], i = REIHE.indexOf(st), w = W(st), ok = geschafft(st), empf = schrittVon(st);
    const karten = KARTEN.filter((k) => k.st === st), sicher = karten.filter((k) => box(k.id) === 3).length;
    const zeile = (art, erledigt, status) => { const [, sy, name] = SCHRITT[art]; return '<button type="button" class="pf-sz' + (erledigt ? ' ok' : '') + (art === empf ? ' jetzt' : '') + '" data-w="' + art + ':' + st + '"><span class="pf-sz-nr">' + (['lernen', 'ueben', 'test'].indexOf(art) + 1) + '</span><span class="pf-sz-t"><b>' + sy + ' ' + name + '</b><small>' + esc(schrittWas(art, st)) + '</small></span><span class="pf-sz-st">' + status + '</span></button>'; };
    const spiel = { jours: ['sprint', '⏱', 'Tage-Sprint', 'Alle sieben Tage, so schnell du kannst.'], heure: ['uhr', '🕹', 'Uhr stellen', 'Zieh die Zeiger auf die richtige Zeit.'], etre: ['blitz', '⚡', 'Verb-Blitz', '60 Sekunden être, avoir und aller.'], aller: ['blitz', '⚡', 'Verb-Blitz', '60 Sekunden être, avoir und aller.'] }[st];
    const el = R.seite('<span class="kr-kicker">Etappe ' + (i + 1) + ' von ' + REIHE.length + ' · ' + s.ex + ' · ' + s.punkte + ' Punkte im Test</span>' +
      '<h2 class="kr-h2">' + s.sy + ' ' + esc(s.t) + (ok ? ' <span class="pf-chip gut">✓ geschafft</span>' : '') + '</h2>' +
      '<div class="pf-imtest"><span class="pf-tb-k">📝 So steht es im Test</span>' + IM_TEST[st].map(([fr, de]) => '<p class="pf-tb-c">' + esc(fr) + '</p><small>' + esc(de) + '</small>').join('') + '</div>' +
      '<div class="pf-schritte-z" style="--st:' + s.farbe + '">' + zeile('lernen', w.l, w.l ? '✓' : '') + zeile('ueben', w.u, w.u ? '✓ ' + w.u + '×' : '') +
      zeile('test', ok, w.tn ? (ok ? '✓ ' : 'beste: ') + fmt(w.bp) + ' / ' + s.punkte : '') + '</div>' +
      (spiel ? '<div class="pf-bonus"><button type="button" class="kr-wahl" data-w="spiel:' + spiel[0] + ':' + st + '"><span class="sy">' + spiel[1] + '</span><b>Bonus-Spiel: ' + spiel[2] + '</b><small>' + spiel[3] + '</small></button></div>' : '') +
      (st !== 'ecrit' ? '<details class="pf-kannst"><summary>Was du schon kannst: ' + sicher + ' von ' + karten.length + ' sicher</summary><div class="pf-karten">' + karten.map((k) => '<span class="b' + box(k.id) + '">' + esc(k.t) + '</span>').join('') + '</div><p class="kr-leise">Grau = neu · gelb = einmal richtig · hellgrün = geübt · grün = sicher (auch am nächsten Tag noch richtig).</p></details>' : '') +
      '<div class="kr-knoepfe pf-fuss">' + (st === 'ecrit' ? (Object.keys(stand.text).length ? '<button type="button" class="kr-btn" data-w="text">📄 Mein Text</button>' : '') : '<button type="button" class="kr-btn" data-w="blick:' + st + '">📄 Alles auf einen Blick</button>') + '<button type="button" class="kr-btn" data-w="zurueck">← Übersicht</button></div>',
      { schmal: true, aufgabe: empf ? 'Tipp den leuchtenden Schritt – oder wähl selbst einen.' : 'Geschafft! Du kannst alles nochmal machen – oder zurück zur Übersicht.' });
    const { w: x } = await R.warte(el, '[data-w]');
    if (x === 'zurueck') return null;
    if (x.startsWith('blick:')) { await erklaeren(st); return 'et:' + st; }
    return x;
  }

  // ---------- ① Lernen ----------
  async function lektion(st) {
    const s = STATION[st];
    if (st === 'ecrit') {
      const el = R.seite('<span class="kr-kicker">' + s.sy + ' ' + esc(s.t) + ' · ① Lernen</span>' + ERKLAERUNG.ecrit() + soTest(IM_TEST.ecrit[0][0], IM_TEST.ecrit[0][1]) + '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Los – Text bauen ➜</button></div>', { schmal: true, aufgabe: 'Lies, wie es geht. Dann „Text bauen“.' });
      await R.warte(el, '[data-w="ok"]');
      await textBauen();
    } else {
      const L = LEKTION[st];
      for (let i = 0; i < L.length; i++) {
        const b = L[i], punkte = '<span class="pf-punkte">' + L.map((_, j) => '<i class="' + (j < i ? 'f' : j === i ? 'j' : '') + '"></i>').join('') + '</span>';
        const el = R.seite('<div class="pf-runde"><span class="kr-kicker">' + s.sy + ' ' + esc(s.t) + ' · ① Lernen · Regel ' + (i + 1) + ' von ' + L.length + '</span>' + punkte + '</div><h2 class="kr-h2">' + b.t + '</h2>' + b.html() +
          '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Verstanden – ausprobieren ➜</button></div>', { schmal: true, aufgabe: 'Lies die Regel. Tipp 🔊 zum Anhören. Dann „Verstanden“.' });
        await R.warte(el, '[data-w="ok"]');
        const ids = b.aufgaben(), n0 = ids.length;
        for (let j = 0; j < ids.length; j++) {
          const A = aufgabeFuer(ids[j]); if (!A) continue;
          const kopf = '<div class="pf-runde"><span class="kr-kicker">① Lernen · Regel ' + (i + 1) + ': ' + b.t + ' · Aufgabe ' + (j + 1) + ' / ' + ids.length + '</span></div>';
          const r = await stelle(A, { kopf });
          lernen(ids[j], r.erg === 'hilfe' ? 'hilfe' : r.erg !== 'falsch', r.antwort, r.muster);
          if (r.erg === 'falsch' && ids.length < n0 + 2) ids.push(ids[j]);   // falsch? gleich nochmal – bis es sitzt
        }
      }
    }
    if (!W(st).l) jetons(2, 'Regeln gelernt');   // nur beim ersten Mal
    W(st).l = 1; stand.erklaert[st] = true; sichern(); eintrag();
    R.ton('melodie2');
    return schrittEnde({ kicker: s.sy + ' ' + s.t + ' · ① Lernen', titel: st === 'ecrit' ? '✍️ Schritt 1 geschafft: Dein Text steht!' : '📖 Schritt 1 geschafft: alle Regeln gelernt!', inhalt: merkenHtml(st) });
  }

  // ---------- ② Üben (und 🔁 Wiederholen) ----------
  async function ueben(st) {
    if (st === 'ecrit' && Object.keys(stand.text).length < 5) await textBauen();
    return training({ station: st, n: st === 'texte' ? 5 : st === 'ecrit' ? 6 : 8 });
  }
  function warteschlange(station, n) {
    const kandidat = (k) => k.id !== 'w:bau' && (k.st !== 'ecrit' || Object.keys(stand.text).length >= 5);
    const sortiert = (ks) => mischen(ks).sort((a, b) => box(a.id) - box(b.id));
    if (station) {
      const ks = sortiert(KARTEN.filter((k) => k.st === station && kandidat(k)));
      const out = []; while (out.length < n && ks.length) out.push(...ks.slice(0, n - out.length));
      return mischen(out).map((k) => k.id);
    }
    // Wiederholen: aus allen Etappen, die schon geübt wurden – Schwaches zuerst, dann „fast sichere“ von früheren Tagen
    const geuebt = REIHE.filter((st) => W(st).u > 0 || W(st).tn > 0);
    const ks = KARTEN.filter((k) => geuebt.includes(k.st) && kandidat(k) && stand.k[k.id]);
    return mischen([...sortiert(ks.filter((k) => box(k.id) < 3)), ...mischen(ks.filter((k) => box(k.id) === 3))].slice(0, n)).map((k) => k.id);
  }
  async function training({ station = null, n = 8, wdh = false } = {}) {
    const t0 = Date.now(), vorher = prognose(), sterneVor = Object.fromEntries(D.STATIONEN.map((s) => [s.id, sterne(s.id)]));
    if (stand.prog0 == null) stand.prog0 = vorher;
    const liste = warteschlange(station, n), nochmal = {}, fehlerHeute = [], s = station && STATION[station];
    if (!liste.length) { R.meldung('Hier gibt es noch nichts zu wiederholen. Fang mit Etappe 1 an.'); return null; }
    const name = s ? s.sy + ' ' + esc(s.t) + ' · ② Üben' : '🔁 Wiederholen';
    let richtig = 0, combo = 0, maxCombo = 0, gezaehlt = 0;
    for (let i = 0; i < liste.length; i++) {
      const id = liste[i];
      const A = aufgabeFuer(id); if (!A) continue;
      const kopf = '<div class="pf-runde"><span class="kr-kicker">' + name + ' · ' + (i + 1) + ' / ' + liste.length + '</span>' +
        '<span class="pf-punkte">' + liste.map((_, j) => '<i class="' + (j < i ? 'f' : j === i ? 'j' : '') + '"></i>').join('') + '</span>' + (combo >= 2 ? '<span class="pf-combo">🔥 ' + combo + 'er-Combo</span>' : '') + '</div>';
      const r = await stelle(A, { kopf });
      const ok = r.erg !== 'falsch';
      lernen(id, r.erg === 'hilfe' ? 'hilfe' : ok, r.antwort, r.muster);
      gezaehlt++;
      if (ok) { richtig++; combo++; maxCombo = Math.max(maxCombo, combo); if (combo === 5 || combo === 10) R.meldung('🔥 <b>' + combo + ' richtig hintereinander!</b>'); }
      else { combo = 0; fehlerHeute.push({ t: KARTE[id].t, a: r.antwort, r: r.muster, w: A.warum }); nochmal[id] = (nochmal[id] || 0) + 1; if (nochmal[id] <= 2 && liste.length < n + 6) liste.splice(Math.min(liste.length, i + 3), 0, id); }
    }
    const min = Math.max(1, Math.round((Date.now() - t0) / 60000)); stand.min += min;
    if (station) { const w = W(station); w.u = (w.u || 0) + 1; w.letzt = 'u'; }
    if (wdh) stand.wdhTag = tagHeute();
    const nachher = prognose(), neuSterne = D.STATIONEN.filter((x) => sterne(x.id) > sterneVor[x.id]);
    const j = Math.min(6, Math.floor(richtig / 2)) + neuSterne.reduce((a, x) => a + 2 * (sterne(x.id) - sterneVor[x.id]), 0);
    if (j) jetons(j, 'Französisch-Training');
    sichern(); eintrag();
    R.ton(nachher > vorher ? 'melodie2' : 'pling');
    return schrittEnde({ kicker: (s ? s.sy + ' ' + s.t + ' · ② Üben' : '🔁 Wiederholen'), titel: 'Runde geschafft',
      inhalt: '<div class="pf-gross">' + richtig + ' / ' + gezaehlt + '</div><p class="kr-lead">richtig' + (maxCombo >= 3 ? ' · beste Combo: 🔥 ' + maxCombo : '') + '</p>' +
        '<p class="pf-prog">Wenn heute Test wäre: <b>ca. ' + nachher + ' / 60</b>' + (nachher > vorher ? ' <span class="pf-plus">▲ +' + (nachher - vorher) + '</span>' : '') + '</p>' +
        (neuSterne.length ? '<p class="pf-neu">⭐ Neuer Stern: ' + neuSterne.map((x) => x.sy + ' ' + esc(x.t)).join(' · ') + '</p>' : '') + (j ? '<p class="pf-neu">💰 +' + j + ' Jetons für den Shop</p>' : '') +
        (fehlerHeute.length ? fehlerHtml(fehlerHeute, 'Das übst du nochmal – es kommt wieder:') : '<p class="pf-neu">Keine Fehler. Stark!</p>') });
  }

  // ---------- ③ Wie im Test: genau der Teil des Tests, mit Punkten, ohne Hilfe – danach Fehler mit Erklärung ----------
  async function etappenTest(st) {
    const s = STATION[st], i = REIHE.indexOf(st), schw = schwelle(st);
    const el = R.seite('<span class="kr-kicker">' + s.sy + ' ' + esc(s.t) + ' · ③ Wie im Test</span><h2 class="kr-h2">📝 ' + s.ex + ' – genau wie im Test</h2>' +
      '<ul class="pf-regelliste"><li>Die gleichen Aufgaben wie im Test – mit neuen Sätzen.</li><li>Keine Tipps und keine Lösungen zwischendurch.</li><li>Am Ende siehst du deine Punkte und was falsch war – mit Erklärung.</li><li>Ab <b>' + fmt(schw) + ' von ' + s.punkte + ' Punkten</b> ist die Etappe geschafft.</li></ul>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="los">Los ➜</button><button type="button" class="kr-btn" data-w="ueben">Lieber noch üben</button></div>', { schmal: true, aufgabe: 'Tipp „Los“, wenn du bereit bist.' });
    const { w: x } = await R.warte(el, '[data-w]');
    if (x !== 'los') return 'ueben:' + st;
    const P = probeBauen(), F = [], [name, max, f] = teileFuer(P, F)[i];
    const kopf = '<div class="pf-runde"><span class="kr-kicker">' + s.sy + ' ' + esc(s.t) + ' · ③ Wie im Test · ' + max + ' Punkte</span></div>';
    const pkt = Math.round((await f(kopf)) * 2) / 2;
    const w = W(st), vorher = geschafft(st);
    w.tn = (w.tn || 0) + 1; w.letzt = 't'; w.bp = Math.max(w.bp || 0, pkt); w.lp = pkt; sichern();
    const jetzt = pkt >= schw;
    if (geschafft(st) && !vorher) jetons(3, 'Etappe geschafft');
    eintrag(); R.ton(jetzt ? 'melodie2' : 'pling');
    return schrittEnde({ kicker: name, titel: jetzt ? '🎉 Etappe ' + (i + 1) + ' geschafft!' : 'Fast – noch nicht ganz',
      inhalt: '<div class="pf-gross">' + fmt(pkt) + ' / ' + max + '</div><p class="kr-lead">' + (jetzt ? 'Das würde im Test so klappen.' : 'Ab ' + fmt(schw) + ' Punkten ist die Etappe geschafft. ' + (w.tn >= 2 ? 'Du kannst trotzdem weitergehen – deine Fehler kommen beim Wiederholen wieder.' : 'Üb jetzt deine Fehler – dann versuch es nochmal.')) + '</p>' +
        (st === 'ecrit' ? '<p class="kr-leise">Den Text bewertet die App nur ungefähr. Deine Lehrperson sieht ihn genauer an.</p>' : fehlerHtml(F)) + merkenHtml(st) });
  }

  // ---------- Minispiel: Tage-Sprint ----------
  async function sprint() {
    const reihe = mischen(D.JOURS);
    const el = R.seite('<span class="kr-kicker">Minispiel · Tage-Sprint</span><h2 class="kr-h2">⏱ Alle sieben Tage – so schnell du kannst!</h2><p class="kr-lead">Tipp die Tage in der richtigen Reihenfolge: <b>lundi</b> zuerst. Falsch getippt = +1 Sekunde.</p>' +
      '<div class="pf-sprint-zeit"><b>0,0 s</b><small>' + (stand.rek.sprint ? 'Dein Rekord: ' + (stand.rek.sprint / 1000).toFixed(1).replace('.', ',') + ' s' : 'Noch kein Rekord') + '</small></div>' +
      '<div class="pf-sprint-ziel">' + D.JOURS.map(() => '<i></i>').join('') + '</div><div class="pf-sprint">' + reihe.map((j) => '<button type="button" class="pf-kachel gross" data-j="' + j + '">' + j + '</button>').join('') + '</div>' +
      '<div class="pf-geister">' + GEISTER.map(([n, t]) => '<span>' + n + ' ' + String(t).replace('.', ',') + ' s</span>').join('') + '</div>', { schmal: true, aufgabe: 'Tipp die Tage von lundi bis dimanche – so schnell du kannst.' });
    loesungZeigen({ typ: 'sprint', loesung: D.JOURS });
    const zeitEl = el.querySelector('.pf-sprint-zeit b'); let t0 = 0, strafe = 0, fehler = 0, uhr = 0;
    try {
      for (let i = 0; i < 7; i++) {
        for (;;) {
          const { knopf } = await R.warte(el, '[data-j]');
          if (!t0) { t0 = performance.now(); uhr = setInterval(() => { zeitEl.textContent = ((performance.now() - t0 + strafe) / 1000).toFixed(1).replace('.', ',') + ' s'; }, 100); }
          if (knopf.dataset.j === D.JOURS[i]) { knopf.disabled = true; knopf.classList.add('richtig'); el.querySelectorAll('.pf-sprint-ziel i')[i].textContent = D.JOURS[i]; el.querySelectorAll('.pf-sprint-ziel i')[i].classList.add('an'); R.ton('pling'); break; }
          strafe += 1000; fehler++; knopf.classList.add('kr-wackelt'); setTimeout(() => knopf.classList.remove('kr-wackelt'), 500); R.ton('falsch'); R.vib(30);
        }
      }
    } finally { clearInterval(uhr); }
    const ms = Math.round(performance.now() - t0 + strafe), s = (ms / 1000).toFixed(1).replace('.', ',');
    const rekord = !stand.rek.sprint || ms < stand.rek.sprint; if (rekord) stand.rek.sprint = ms;
    lernen('j:ordre', fehler === 0);
    const besiegt = GEISTER.filter(([, t]) => ms / 1000 < t).map(([n]) => n);
    if (rekord && stand.rek.sprintJ !== tagHeute()) { stand.rek.sprintJ = tagHeute(); jetons(1, 'Tage-Sprint-Rekord'); }
    sichern(); R.ton(rekord ? 'melodie2' : 'pling');
    const el2 = R.seite('<div class="kr-mitte"><span class="kr-kicker">Tage-Sprint</span><div class="pf-gross">' + s + ' s</div><p class="kr-lead">' + (rekord ? '🏆 Neuer Rekord!' : 'Rekord: ' + (stand.rek.sprint / 1000).toFixed(1).replace('.', ',') + ' s') + (fehler ? ' · ' + fehler + ' Fehler (+' + fehler + ' s)' : ' · ohne Fehler') + '</p>' +
      '<p class="pf-neu">' + (besiegt.length === GEISTER.length ? '👑 Du bist schneller als alle!' : besiegt.length ? 'Schneller als ' + besiegt.join(', ') + '. Nächster: ' + GEISTER[besiegt.length][0] + ' (' + String(GEISTER[besiegt.length][1]).replace('.', ',') + ' s)' : 'Nächstes Ziel: ' + GEISTER[0][0] + ' (' + String(GEISTER[0][1]).replace('.', ',') + ' s)') + '</p>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="nochmal">↺ Nochmal</button><button type="button" class="kr-btn" data-w="ok">Zurück</button></div></div>', { schmal: true, aufgabe: 'Nochmal versuchen – oder zurück.' });
    const { w } = await R.warte(el2, '[data-w]');
    if (w === 'nochmal') return sprint();
  }

  // ---------- Minispiel: Uhr stellen (Zeiger ziehen) ----------
  async function uhrStellen() {
    const zeiten = mischen(D.UHRZEITEN.filter(([h, m]) => h !== 12 || m)).slice(0, 5);
    let punkte = 0;
    for (let r = 0; r < zeiten.length; r++) {
      const [h, m] = zeiten[r], text = D.heureTexte(h, m)[0];
      let sh = 12, sm = 0;
      const el = R.seite('<span class="kr-kicker">Minispiel · Uhr stellen · ' + (r + 1) + ' / ' + zeiten.length + '</span><h2 class="kr-h2">Il est ' + esc(text) + '. ' + hoer('Il est ' + text) + '</h2>' +
        '<p class="kr-leise">Zieh die Zeiger – oder nimm die Knöpfe. Kurzer Zeiger = Stunde, langer Zeiger = Minuten.</p><div class="pf-stell"></div>' +
        '<div class="pf-stell-knoepfe"><span>Stunde</span><button type="button" data-s="h-">−</button><button type="button" data-s="h+">+</button><span>Minuten</span><button type="button" data-s="m-">−5</button><button type="button" data-s="m+">+5</button></div>' +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen">Prüfen ✓</button></div><div class="pf-rueck"></div>', { schmal: true, aufgabe: 'Stell die Uhr auf: Il est ' + text + '. Dann „Prüfen“.' });
      loesungZeigen({ typ: 'uhr', loesung: [h, m] });
      const box2 = el.querySelector('.pf-stell');
      const zeichne = () => { box2.innerHTML = uhrSvg(sh, sm, { px: 260, klasse: 'stellbar' }); };
      zeichne();
      let zieh = null;
      const winkel = (e) => { const r2 = box2.querySelector('svg').getBoundingClientRect(); const x = e.clientX - (r2.left + r2.width / 2), y = e.clientY - (r2.top + r2.height / 2); return { a: (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, d: Math.hypot(x, y) / (r2.width / 2) }; };
      box2.addEventListener('pointerdown', (e) => { const { a, d } = winkel(e); const ah = ((sh % 12) + sm / 60) * 30, am = sm * 6; const diff = (x, y) => Math.min(Math.abs(x - y), 360 - Math.abs(x - y)); zieh = d > 0.62 ? 'm' : d < 0.42 ? 'h' : diff(a, am) < diff(a, ah) ? 'm' : 'h'; try { box2.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } e.preventDefault(); });
      box2.addEventListener('pointermove', (e) => { if (!zieh) return; const { a } = winkel(e); if (zieh === 'm') { const nm = Math.round(a / 30) * 5 % 60; if (nm !== sm) { if (sm >= 45 && nm <= 15) sh = sh % 12 + 1; else if (sm <= 15 && nm >= 45) sh = (sh + 10) % 12 + 1; sm = nm; zeichne(); } } else { const nh = Math.round(a / 30) % 12 || 12; if (nh !== sh) { sh = nh; zeichne(); } } });
      const los = () => { zieh = null; }; box2.addEventListener('pointerup', los); box2.addEventListener('pointercancel', los);
      el.querySelector('.pf-stell-knoepfe').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s; if (s === 'h+') sh = sh % 12 + 1; if (s === 'h-') sh = (sh + 10) % 12 + 1; if (s === 'm+') { sm += 5; if (sm === 60) { sm = 0; sh = sh % 12 + 1; } } if (s === 'm-') { sm -= 5; if (sm < 0) { sm = 55; sh = (sh + 10) % 12 + 1; } } zeichne(); R.ton('klick'); });
      await R.warte(el, '[data-w="pruefen"]');
      const ok = sh === h && sm === m; if (ok) punkte++;
      lernen(D.heureRegel(h, m), ok, sh + ':' + String(sm).padStart(2, '0'), text);
      el.querySelector('.pf-stell-knoepfe').remove(); el.querySelector('.kr-knoepfe').remove();
      box2.innerHTML = '<div class="pf-zwei-uhren"><div>' + uhrSvg(sh, sm, { px: 170 }) + '<small>deine Uhr</small></div>' + (ok ? '' : '<div>' + uhrSvg(h, m, { px: 170 }) + '<small>richtig</small></div>') + '</div>';
      el.querySelector('.pf-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '"><b>' + (ok ? '✓ Genau!' : '✗ Noch nicht.') + '</b> ' + (ok ? '' : uhrWarum(h, m, text)) + '</div><div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button></div>';
      R.ton(ok ? 'pling' : 'falsch');
      await R.warte(el, '[data-w="weiter"]');
    }
    const rekord = punkte > (stand.rek.uhr || 0); if (rekord) stand.rek.uhr = punkte; sichern();
    if (punkte >= 4) jetons(1, 'Uhr stellen');
    const el = R.seite('<div class="kr-mitte"><span class="kr-kicker">Uhr stellen</span><div class="pf-gross">' + punkte + ' / ' + zeiten.length + '</div><p class="kr-lead">' + (punkte === zeiten.length ? '⏰ Perfekt – du kannst die Uhr!' : rekord ? '🏆 Neuer Rekord!' : 'Weiter so!') + '</p><div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="nochmal">↺ Nochmal</button><button type="button" class="kr-btn" data-w="ok">Zurück</button></div></div>', { schmal: true, aufgabe: 'Nochmal – oder zurück.' });
    const { w } = await R.warte(el, '[data-w]');
    if (w === 'nochmal') return uhrStellen();
  }

  // ---------- Minispiel: Verb-Blitz (60 Sekunden) ----------
  async function blitz() {
    const DAUER = test() ? 8000 : 60000;   // im automatischen Test kürzer
    const paare = ['etre', 'avoir', 'aller'].flatMap((v) => D.PERSONEN.map((p) => [v, p]));
    const el = R.seite('<span class="kr-kicker">Minispiel · Verb-Blitz</span><h2 class="kr-h2">⚡ 60 Sekunden. So viele Verben wie möglich.</h2><p class="kr-lead">Tipp die richtige Form. Jede richtige in Folge macht mehr Punkte (Combo ×2, ×3 …). Ein Fehler – Combo weg.</p>' +
      '<div class="pf-blitz-kopf"><span class="pf-blitz-zeit">60</span><span class="pf-blitz-punkte">0</span><span class="pf-blitz-combo"></span></div><div class="pf-blitz-bar"><i></i></div>' +
      '<div class="pf-blitz-frage"></div><div class="pf-blitz-blasen"></div><p class="kr-leise">' + (stand.rek.blitz ? 'Highscore: ' + stand.rek.blitz : 'Noch kein Highscore') + '</p>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="los">Los! ⚡</button></div>', { schmal: true, aufgabe: 'Tipp „Los!“. Dann tipp immer die richtige Verbform.' });
    await R.warte(el, '[data-w="los"]');
    el.querySelector('.kr-knoepfe').remove();
    const t0 = performance.now(); let punkte = 0, combo = 0, beste = 0, richtig = 0, falsch = 0; const gesehen = new Set();
    const zeitEl = el.querySelector('.pf-blitz-zeit'), bar = el.querySelector('.pf-blitz-bar i');
    let ende; const zeitAus = new Promise((ok) => { ende = setTimeout(() => ok('aus'), DAUER); });
    const uhr = setInterval(() => { const rest = Math.max(0, DAUER - (performance.now() - t0)); zeitEl.textContent = Math.ceil(rest / 1000); bar.style.width = (rest / DAUER * 100) + '%'; }, 100);
    try {
      for (;;) {
        const offen = paare.filter(([v, p]) => box('v:' + v + ':' + p) < 3);
        const [v, p] = zufall(offen.length && Math.random() < 0.7 ? offen : paare), r = D.VERBEN[v].formen[p];
        const pron = p === 'je' ? (v === 'avoir' ? 'j’' : 'je') : p === 'il' ? zufall(['il', 'elle']) : p === 'ils' ? zufall(['ils', 'elles']) : p;
        el.querySelector('.pf-blitz-frage').innerHTML = '<b>' + pron + '</b> <span class="pf-luecke">___</span> <small>(' + D.VERBEN[v].name + ')</small>';
        const opt = mischen([r, ...mischen(Object.values(D.VERBEN[v].formen).filter((x) => x !== r)).slice(0, 3)]);
        el.querySelector('.pf-blitz-blasen').innerHTML = opt.map((o, i) => '<button type="button" class="pf-blase" data-b="' + esc(o) + '" style="--i:' + i + '">' + esc(o) + '</button>').join('');
        loesungZeigen({ typ: 'blitz', loesung: r });
        const wt = R.warte(el, '[data-b]'); wt.catch(() => {});
        const x = await Promise.race([wt, zeitAus]);
        if (x === 'aus') break;
        const ok = x.knopf.dataset.b === r, id = 'v:' + v + ':' + p;
        if (ok) { combo++; beste = Math.max(beste, combo); richtig++; punkte += 10 * Math.min(5, 1 + Math.floor(combo / 3)); R.ton('pling'); x.knopf.classList.add('richtig'); }
        else { combo = 0; falsch++; R.ton('falsch'); R.vib(30); x.knopf.classList.add('falsch'); el.querySelector('.pf-blitz-frage').insertAdjacentHTML('beforeend', ' <span class="pf-blitz-loes">→ ' + esc(pron) + (pron.endsWith('’') ? '' : ' ') + esc(r) + '</span>'); }
        if (!gesehen.has(id) || !ok) { gesehen.add(id); lernen(id, ok, x.knopf.dataset.b, r); }
        el.querySelector('.pf-blitz-punkte').textContent = punkte; el.querySelector('.pf-blitz-combo').textContent = combo >= 3 ? '🔥 ×' + Math.min(5, 1 + Math.floor(combo / 3)) : '';
        await R.pause(ok ? 220 : 900);
      }
    } finally { clearInterval(uhr); clearTimeout(ende); }
    const rekord = punkte > (stand.rek.blitz || 0); if (rekord) stand.rek.blitz = punkte; sichern();
    if (richtig >= 15) jetons(Math.min(3, Math.floor(richtig / 15)), 'Verb-Blitz');
    R.ton(rekord ? 'melodie2' : 'pling');
    const el2 = R.seite('<div class="kr-mitte"><span class="kr-kicker">Verb-Blitz</span><div class="pf-gross">' + punkte + '</div><p class="kr-lead">' + (rekord ? '🏆 Neuer Highscore!' : 'Highscore: ' + stand.rek.blitz) + ' · ' + richtig + ' richtig, ' + falsch + ' falsch · beste Combo ' + beste + '</p>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="nochmal">↺ Nochmal</button><button type="button" class="kr-btn" data-w="ok">Zurück</button></div></div>', { schmal: true, aufgabe: 'Nochmal – oder zurück.' });
    const { w } = await R.warte(el2, '[data-w]');
    if (w === 'nochmal') return blitz();
  }

  // ---------- Mein Text (Ex. 6): bauen, Lücken, blind ----------
  async function meinText() {
    const saetze = D.TEXT_BAU.filter((f) => stand.text[f.id]).map(textSatz);
    const el = R.seite('<span class="kr-kicker">✍️ Mon texte · Ex. 6</span><h2 class="kr-h2">Mein Text</h2>' +
      (saetze.length ? '<div class="pf-meintext">' + saetze.map((x) => '<p>' + esc(x) + '</p>').join('') + '</div>' + hoer(saetze.join(' ')) + checkliste() : '<p class="kr-lead">Noch kein Text. Bau ihn jetzt – Satz für Satz. Dauert 5 Minuten.</p>') +
      '<p class="kr-leise" style="margin-top:10px">Schreib ihn auch einmal mit der Hand ins Heft – im Test schreibst du auch mit der Hand.</p>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="bau">' + (saetze.length ? '✏️ Text ändern' : '🧱 Text bauen') + '</button><button type="button" class="kr-btn" data-w="zurueck">Zurück</button></div>', { schmal: true, aufgabe: 'Lies deinen Text. Tipp 🔊 zum Anhören.' });
    const { w } = await R.warte(el, '[data-w]');
    if (w === 'bau') { await textBauen(); return meinText(); }
    return 'et:ecrit';
  }
  function checkliste() {
    const saetze = D.TEXT_BAU.filter((f) => stand.text[f.id]), formen = new Set(saetze.map((f) => f.form).filter(Boolean));
    const c = [[saetze.length >= 8 && saetze.length <= 10, 'J’ai écrit 8 à 10 phrases. (' + saetze.length + ')'], [formen.has('heure'), 'J’ai écrit au moins une heure.'], [formen.has('je suis') && formen.has('j’ai') && formen.has('je vais'), 'J’ai utilisé je suis, j’ai et je vais.'], [true, 'J’ai vérifié l’orthographe. ✓ (die App hat geholfen)']];
    return '<div class="pf-check"><b>JE RELIS MON TEXTE</b>' + c.map(([ok, t]) => '<p class="' + (ok ? 'ok' : '') + '">' + (ok ? '☑' : '☐') + ' ' + esc(t) + '</p>').join('') + '</div>';
  }
  async function textBauen() {
    for (let i = 0; i < D.TEXT_BAU.length; i++) {
      const f = D.TEXT_BAU[i], wert = stand.text[f.id] || '';
      const el = R.seite('<span class="kr-kicker">Mein Text · Satz ' + (i + 1) + ' von ' + D.TEXT_BAU.length + '</span><h2 class="kr-h2">' + esc(TEXT_FRAGE[f.id]) + '</h2>' +
        '<div class="pf-bausatz"><span>' + esc(f.vor) + '</span><b class="pf-luecke">' + esc(wert || '___') + '</b><span>' + esc(f.nach === '.' ? '.' : f.nach) + '</span></div>' +
        (f.wahl ? '<div class="pf-optionen viele">' + f.wahl.map((o) => '<button type="button" class="pf-opt ' + (o === wert ? 'an' : '') + '" data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>' : '') +
        '<div class="pf-tipp"><input class="pf-ein" type="text" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(f.frei || 'oder selbst schreiben …') + '" value="' + esc(f.wahl && f.wahl.includes(wert) ? '' : wert) + '"></div>' +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">Weiter ➜</button>' + (f.id === 'name' || f.id === 'humeur' ? '<button type="button" class="kr-btn" data-w="weg">Satz weglassen</button>' : '') + '</div>', { schmal: true, aufgabe: f.wahl ? 'Tipp, was für dich stimmt – oder schreib es selbst. Dann „Weiter“.' : 'Schreib es ins Feld. Dann „Weiter“.' });
      const inp = el.querySelector('.pf-ein'), luecke = el.querySelector('.pf-luecke'); let gewaehlt = wert;
      inp.addEventListener('keydown', (e) => e.stopPropagation());
      inp.addEventListener('input', () => { gewaehlt = inp.value.trim(); luecke.textContent = gewaehlt || '___'; el.querySelectorAll('.pf-opt').forEach((b) => b.classList.remove('an')); });
      el.addEventListener('click', (e) => { const b = e.target.closest('.pf-opt'); if (!b) return; gewaehlt = b.dataset.o; inp.value = ''; luecke.textContent = gewaehlt; el.querySelectorAll('.pf-opt').forEach((x) => x.classList.toggle('an', x === b)); R.ton('klick'); });
      for (;;) {
        const { w } = await R.warte(el, '[data-w]');
        if (w === 'weg') { delete stand.text[f.id]; break; }
        if (!gewaehlt) { R.meldung('Tipp eine Antwort an oder schreib etwas.'); continue; }
        stand.text[f.id] = gewaehlt.replace(/[.\s]+$/, ''); break;
      }
      sichern();
    }
    if (Object.keys(stand.text).length >= 8) { stand.k['w:bau'] = { b: 3, r: 1, f: 0, t: tagHeute() }; sichern(); }
    const el = R.seite('<span class="kr-kicker">Mein Text</span><h2 class="kr-h2">🎉 Dein Text steht.</h2><div class="pf-meintext">' + D.TEXT_BAU.filter((f) => stand.text[f.id]).map((f) => '<p>' + esc(textSatz(f)) + '</p>').join('') + '</div>' + checkliste() +
      '<p class="kr-lead" style="margin-top:12px">Jetzt lernst du ihn wie einen Song: hören 🔊, lesen, dann mit Lücken, dann blind. Schreib ihn auch einmal mit der Hand ins Heft – im Test schreibst du auch mit der Hand.</p>' +
      '<div class="kr-knoepfe">' + hoer(D.TEXT_BAU.filter((f) => stand.text[f.id]).map(textSatz).join(' ')) + '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Lies deinen Text. Tipp 🔊 zum Anhören.' });
    eintrag();
    await R.warte(el, '[data-w="ok"]');
  }

  // ---------- Bosskampf: Probe-Test (/60), Teil für Teil, mit Pause dazwischen ----------
  function probeBauen() {
    const p = zufall(D.PLAENE), T = zufall(D.TEXTE), tage3 = mischen([0, 1, 2, 3, 4, 5, 6]).slice(0, 3);
    const zeiten = mischen(Object.keys(D.HEURE_REGELN)).map((r) => zufall(D.UHRZEITEN.filter(([h, m]) => D.heureRegel(h, m) === r)));
    const saetze = (v, n) => mischen(D.PERSONEN).slice(0, n).map((pp) => zufall(D.SAETZE.filter((x) => x.v === v && x.p === pp)));
    return { plan: D.PLAENE.indexOf(p), text: D.TEXTE.indexOf(T), tage3, zeiten, etre: saetze('etre', 5), avoir: saetze('avoir', 5), aller: saetze('aller', 6), teil: 0, p: [], fehler: [] };
  }
  // Die Teile des Tests – dieselben für „③ Wie im Test“ (ein Teil) und den Test blanc (alle). F sammelt die Fehler mit Erklärung.
  function teileFuer(P, F) {
    const plan = D.PLAENE[P.plan], T = D.TEXTE[P.text];
    const punkt = (x, max, id, richtig, A) => {   // fast richtig = halbe Punkte
      const ok = x.erg === 'ok' || x.erg === 'hilfe';
      if (id) lernen(id, x.erg !== 'falsch', x.antwort, richtig);
      if (!ok) F.push({ t: id && KARTE[id] ? KARTE[id].t : '', a: x.antwort, r: richtig + (x.erg === 'fast' ? ' (halber Punkt)' : ''), w: A && A.warum });
      return ok ? max : x.erg === 'fast' ? max / 2 : 0;
    };
    return [
      ['Ex. 1 · Les jours', 10, async (kopf) => {
        let pkt = 0;
        for (const i of P.tage3) {
          for (const [art, r] of [['avant', D.JOURS[(i + 6) % 7]], ['après', D.JOURS[(i + 1) % 7]]]) {
            const A = { st: 'jours', consigne: IM_TEST.jours[0], typ: 'tippen', frage: 'Quel jour vient <b>' + art + '</b> ' + D.JOURS[i] + ' ?', loesungen: [r], klein: true, warum: '<b>' + art + '</b> = ' + (art === 'avant' ? 'davor' : 'danach') + '. ' + D.JOURS.join(' · ') };
            pkt += punkt(await stelle(A, { kopf, pruefung: true }), 1, art === 'avant' ? 'j:avant' : 'j:apres', r, A);
          }
        }
        for (const id of ['j:demain', 'j:hier', 'j:premier', 'j:entre']) { const B = aufgabeFuer(id), A = { ...B, typ: 'tippen', consigne: IM_TEST.jours[1], loesungen: [B.richtig || B.loesungen[0]], klein: true }; pkt += punkt(await stelle(A, { kopf, pruefung: true }), 1, id, A.loesungen[0], A); }
        return pkt;
      }],
      ['Ex. 2 A · L’heure', 4, async (kopf) => {
        let pkt = 0;
        for (const [h, m] of P.zeiten) { const ls = [...new Set(D.heureTexte(h, m))]; const A = { st: 'heure', consigne: CONSIGNE.heure, typ: 'tippen', frage: 'Quelle heure est-il ?', bild: uhrSvg(h, m), vor: 'Il est', loesungen: ls, muster: ls[0], warum: uhrWarum(h, m, ls[0]) }; pkt += punkt(await stelle(A, { kopf, pruefung: true }), 0.5, D.heureRegel(h, m), ls[0], A); }
        return pkt;
      }],
      ['Ex. 2 B · L’emploi du temps', 6, async (kopf) => {
        let pkt = 0; const ids = ['e:matiere', 'e:heure', 'e:jour', 'e:combien', 'e:combien', 'e:yatil', 'e:premiere', 'e:quels', 'e:matiere', 'e:commence', 'e:nombre', 'e:jourheure'];
        for (const id of ids) { const A = planAufgabe(id, 3, { karte: id, st: 'emploi', consigne: CONSIGNE.emploi }, plan); pkt += punkt(await stelle(A, { kopf, pruefung: true }), 0.5, id, Array.isArray(A.richtig) ? A.richtig.join(', ') : A.richtig, A); }
        return pkt;
      }],
      ['Ex. 3 · Être et avoir', 10, async (kopf) => {
        let pkt = 0;
        for (const s of [...P.etre, ...P.avoir]) { const r = D.VERBEN[s.v].formen[s.p]; const A = { st: 'etre', consigne: ['Complète avec le verbe ' + (s.v === 'etre' ? 'ÊTRE' : 'AVOIR') + '.', 'Setz die richtige Form von ' + D.VERBEN[s.v].name + ' ein.'], typ: 'tippen', frage: esc(s.vor) + (s.vor.endsWith('’') ? '' : ' ') + '<span class="pf-luecke">___</span> ' + esc(s.nach), loesungen: [r], warum: '<b>' + D.VERBEN[s.v].zeigen[s.p] + '</b>' + (s.nomen ? ' – ' + esc(s.nomen) : '') + '.' }; pkt += punkt(await stelle(A, { kopf, pruefung: true }), 1, 'v:' + s.v + ':' + s.p, r, A); }
        return pkt;
      }],
      ['Ex. 4 · Le verbe aller', 10, async (kopf) => {
        let pkt = 0;
        for (const s of P.aller) { const r = D.VERBEN.aller.formen[s.p]; const A = { st: 'aller', consigne: IM_TEST.aller[0], typ: 'tippen', frage: esc(s.vor) + ' <span class="pf-luecke">___</span> ' + esc(s.nach), loesungen: [r], warum: '<b>' + D.VERBEN.aller.zeigen[s.p] + '</b>' + (s.nomen ? ' – ' + esc(s.nomen) : '') + '.' }; pkt += punkt(await stelle(A, { kopf, pruefung: true }), 1, 'v:aller:' + s.p, r, A); }
        for (const q of [D.ALLER_FRAGEN[0], D.ALLER_FRAGEN[1]]) { const A = { st: 'aller', consigne: IM_TEST.aller[1], typ: 'tippen', frage: '<b>' + esc(q.f) + '</b>', satz: q.id, loesungen: [q.muster], muster: q.muster, breit: true, warum: 'Ganzer Satz mit <b>je vais</b>.' }; pkt += punkt(await stelle(A, { kopf, pruefung: true }), 2, q.id === 'comment' ? 'a:comment' : 'a:ou', q.muster, A); }
        return pkt;
      }],
      ['Ex. 5 · Texte inconnu', 10, async (kopf) => {
        let pkt = 0;
        for (let i = 0; i < 5; i++) { const q = T.fragen[i]; const A = { st: 'texte', consigne: CONSIGNE.texte, typ: 'lesen', T, q, frage: '<b>' + esc(q.f) + '</b>', loesungen: q.teile.map((t) => t.join(' ')), muster: q.teile[0].join(' '), warum: 'Ganzer Satz mit <b>' + T.er + '</b> statt je.' }; pkt += punkt(await stelle(A, { kopf, pruefung: true }), 2, 'l:' + i, q.teile[0].join(' '), A); }
        return pkt;
      }],
      ['Ex. 6 · Production écrite', 10, async (kopf) => {
        const el = R.seite(kopf + '<p class="pf-consigne"><span class="pf-c-k">Consigne</span><span class="pf-c-fr">Écris un texte de 8 à 10 phrases. Présente-toi (nom, âge, classe), puis raconte ta semaine. Utilise au moins une fois : je suis · j’ai · je vais · une heure.</span></p>' +
          '<textarea class="kr-feld pf-produktion" rows="10" maxlength="1400" placeholder="Je m’appelle …" spellcheck="false" autocapitalize="sentences"></textarea><p class="kr-leise pf-zaehler">0 Sätze</p>' +
          '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="fertig">Abgeben ✓</button></div>', { schmal: true, aufgabe: 'Schreib 8 bis 10 Sätze über dich und deine Woche – mit je suis, j’ai, je vais und einer Uhrzeit. Dann „Abgeben“.' });
        const ta = el.querySelector('textarea'); ta.addEventListener('keydown', (e) => e.stopPropagation());
        const zaehlen = () => (ta.value.match(/[^.!?]+[.!?]/g) || []).filter((s) => s.trim().split(/\s+/).length >= 2).length;
        ta.addEventListener('input', () => { el.querySelector('.pf-zaehler').textContent = zaehlen() + ' Sätze'; });
        loesungZeigen({ typ: 'produktion', loesung: D.TEXT_BAU.map((f) => f.vor + ' ' + (f.wahl ? f.wahl[0] : 'Sam') + (f.nach === '.' ? '.' : ' ' + f.nach)).join(' ') });
        await R.warte(el, '[data-w="fertig"]');
        const t = ta.value, s = zaehlen(), l = lose(t);
        let pkt = s >= 8 ? 3 : s >= 5 ? 2 : s >= 2 ? 1 : 0;
        const formen = [[/\bje suis\b/, 'je suis'], [/\bj'ai\b/, 'j’ai'], [/\bje vais\b/, 'je vais'], [/\bheures?\b|\bmidi\b/, 'une heure']];
        formen.forEach(([re, f]) => { if (re.test(l)) pkt++; else F.push({ t: 'Pflicht im Text', r: f + ' fehlt noch' }); });
        if (/\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/.test(l)) pkt++;
        if (t.split(/\s+/).filter(Boolean).length >= 60) pkt++;
        const satzAnfang = (t.match(/(^|[.!?]\s+)([a-zàâçéèêîôû])/g) || []).length; if (s >= 2 && satzAnfang === 0) pkt++;
        if (s < 8) F.push({ t: 'Länge', r: s + ' Sätze – im Test 8 bis 10' });
        P.eigenText = t.slice(0, 1400); if (s >= 6) lernen('w:blind', true);
        return Math.min(10, pkt);
      }],
    ];
  }
  async function probe() {
    if (!stand.probe) {
      const el = R.seite('<div class="pf-boss gross"><div class="pf-boss-kopf"><span class="pf-boss-fig">' + bossBild({ fach: 'fr', nr: 1 }) + '</span><div><span class="kr-kicker">Bosskampf</span><h2>Test blanc – der ganze Probe-Test</h2><p>Genau wie der echte Test: alle Teile, 60 Punkte, neue Aufgaben.</p></div></div>' +
        '<ul class="pf-regelliste"><li>Keine Tipps, keine Lösungen zwischendurch – wie im Test.</li><li>Nach jedem Teil siehst du deine Punkte und deine Fehler – mit Erklärung.</li><li>Du kannst nach jedem Teil Pause machen und später weiter.</li><li>Ab <b>45 Punkten</b> ist der Boss besiegt: 👑 Krone „Bien joué“.</li></ul>' +
        '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="los">⚔️ Bosskampf starten</button><button type="button" class="kr-btn" data-w="zurueck">← Lieber noch üben</button></div></div>', { schmal: true, aufgabe: 'Starte den Probe-Test – oder üb noch.' });
      const { w } = await R.warte(el, '[data-w]'); if (w !== 'los') return null;
      stand.probe = probeBauen(); stand.probe.t0 = Date.now(); sichern();
    }
    const P = stand.probe, NAMEN = teileFuer(P, []).map(([n, m]) => [n, m]);
    while (P.teil < NAMEN.length) {
      const F = (P.fehlerTeil = []), [name, max, f] = teileFuer(P, F)[P.teil];
      const kopf = '<div class="pf-runde"><span class="kr-kicker">⚔️ Test blanc · ' + esc(name) + ' · ' + max + ' Punkte</span><span class="pf-hp mini"><i style="width:' + Math.round(Math.max(0, 60 - P.p.reduce((a, x) => a + x, 0)) / 60 * 100) + '%"></i></span></div>';
      const pkt = Math.round((await f(kopf)) * 2) / 2;
      P.p[P.teil] = pkt; P.teil++; sichern();
      const sum = P.p.reduce((a, x) => a + x, 0);
      R.ton(pkt >= max * 0.75 ? 'melodie2' : 'pling');
      const el = R.seite('<div class="kr-mitte"><span class="kr-kicker">' + esc(name) + '</span><div class="pf-gross">' + fmt(pkt) + ' / ' + max + '</div><p class="kr-lead">' + (pkt >= max * 0.9 ? '💥 Volltreffer!' : pkt >= max * 0.6 ? '💥 Treffer!' : 'Der Boss hält noch. Weiter!') + '</p>' +
        '<div class="pf-hp gross"><i style="width:' + Math.round(Math.max(0, 60 - sum) / 60 * 100) + '%"></i><span>👾 ' + Math.max(0, 60 - sum) + ' PV übrig · du hast ' + fmt(sum) + ' Punkte</span></div>' +
        (name.includes('Ex. 6') ? '<p class="kr-leise">Den Text bewertet die App nur ungefähr. Deine Lehrperson sieht ihn genauer an.</p>' : '') + fehlerHtml(P.fehlerTeil, 'Richtig wäre:') +
        '<div class="kr-knoepfe">' + (P.teil < NAMEN.length ? '<button type="button" class="kr-btn haupt" data-w="weiter">Weiter: ' + esc(NAMEN[P.teil][0]) + ' ➜</button><button type="button" class="kr-btn" data-w="pause">⏸ Pause – später weiter</button>' : '<button type="button" class="kr-btn haupt" data-w="weiter">Ergebnis ➜</button>') + '</div></div>', { schmal: true, aufgabe: 'Schau deine Punkte an. Dann weiter – oder Pause.' });
      const { w } = await R.warte(el, '[data-w]');
      if (w === 'pause') { eintrag(); return null; }
    }
    // Ergebnis wie das Deckblatt des Tests
    const sum = Math.round(P.p.reduce((a, x) => a + x, 0) * 2) / 2;
    const besiegt = sum >= 45, warBesiegt = stand.proben.some((x) => x.s >= 45);
    stand.proben.push({ datum: new Date().toISOString(), p: P.p.slice(), s: sum, min: Math.max(1, Math.round((Date.now() - (P.t0 || Date.now())) / 60000)) });
    stand.probeText = P.eigenText || stand.probeText; stand.probe = null; sichern();
    jetons(5 + (besiegt && !warBesiegt ? 10 : 0), besiegt ? 'Boss besiegt!' : 'Probe-Test');
    eintrag();
    R.ton(besiegt ? 'melodie2' : 'pling');
    const namen = ['Ex. 1 Les jours', 'Ex. 2 A L’heure', 'Ex. 2 B Emploi du temps', 'Ex. 3 Être et avoir', 'Ex. 4 Aller', 'Ex. 5 Texte inconnu', 'Ex. 6 Production'], maxe = NAMEN.map((x) => x[1]);
    const schwach = REIHE.filter((st, i) => P.p[i] < maxe[i] * 0.75).map((st) => STATION[st].sy + ' ' + STATION[st].t);
    const el = R.seite('<div class="kr-mitte"><span class="kr-kicker">Test blanc · Ergebnis</span>' + (besiegt ? '<div class="pf-sieg">👑</div><h2 class="kr-h2">Boss besiegt!</h2>' : '<h2 class="kr-h2">Der Boss lebt noch – aber er wackelt.</h2>') +
      '<div class="pf-deckblatt">' + namen.map((n, i) => '<div class="' + (P.p[i] < maxe[i] * 0.75 ? 'schwach' : '') + '"><small>' + esc(n) + '</small><b>' + fmt(P.p[i]) + ' / ' + maxe[i] + '</b></div>').join('') + '<div class="total"><small>TOTAL</small><b>' + fmt(sum) + ' / 60</b></div></div>' +
      '<p class="kr-lead">' + (besiegt ? 'Mit diesem Ergebnis kannst du ruhig in den Test gehen. 👑 Die Krone „Bien joué“ wartet in der Garderobe.' : 'Ab 45 ist der Boss besiegt.') + '</p>' +
      (schwach.length ? '<p class="pf-neu">Hier holst du noch Punkte: ' + schwach.join(' · ') + '</p><p class="kr-leise">In der Übersicht: Etappe antippen ➜ ② Üben und ③ Wie im Test.</p>' : '') +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Zur Übersicht ➜</button></div></div>', { schmal: true, aufgabe: 'Schau dein Ergebnis an. Dann „Zur Übersicht“.' });
    await R.warte(el, '[data-w]');
    return null;
  }

  // ---------- Lernblatt (A4 zum Ausdrucken) ----------
  async function lernblatt() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Mon antisèche', unter: 'Français · Module 1 · Lernblatt', rechts: ['Les jours, l’heure', 'et les verbes'], a1: '#5ec8ff', a2: '#b48cff' });
    const L = 70, B = BLATT_B - 140, halb = (B - 40) / 2; let y = 250;
    const titel = (t, x, yy, f = '#3a6fd8') => { schrift(c, 21, 900, f); c.fillText(t.toUpperCase(), x, yy); return yy + 32; };
    const zeile = (t, x, yy, br, gr = 21, dick = 700) => { schrift(c, gr, dick, '#1d2233'); return umbruch(c, t, x, yy, br, gr + 9, 3); };
    let y1 = titel('Les jours (klein schreiben!)', L, y); D.JOURS.forEach((j, i) => { y1 = zeile(j + ' – ' + D.JOURS_DE[i], L, y1, halb); });
    y1 = zeile('avant = davor · après = danach · hier = gestern · demain = morgen', L, y1 + 6, halb, 18);
    let y2 = titel('L’heure', L + halb + 40, y);
    ['Il est huit heures. (8:00)', 'Il est sept heures et quart. (7:15)', 'Il est dix heures et demie. (10:30)', 'Il est dix heures moins le quart. (9:45)', 'Il est trois heures vingt. (3:20)', 'Il est cinq heures moins dix. (4:50)', 'une heure · midi (12:00) · minuit'].forEach((t) => { y2 = zeile(t, L + halb + 40, y2, halb, 19); });
    y = Math.max(y1, y2) + 16; c.strokeStyle = '#e6e8ef'; c.lineWidth = 2; c.beginPath(); c.moveTo(L, y); c.lineTo(L + B, y); c.stroke(); y += 36;
    const drittel = (B - 60) / 3;
    ['etre', 'avoir', 'aller'].forEach((v, k) => { const x = L + k * (drittel + 30); let yy = titel(D.VERBEN[v].name + ' (' + D.VERBEN[v].de + ')', x, y, '#7a5af5'); D.PERSONEN.forEach((p) => { yy = zeile(D.VERBEN[v].zeigen[p], x, yy, drittel, 21, 800); }); });
    y += 32 + 6 * 30 + 16;
    schrift(c, 19, 800, '#d4512d'); y = umbruch(c, '⚠ est = ist · et = und · j’ai (nie „je ai“) · Ma trousse = elle · Les élèves = ils', L, y, B, 28, 2) + 10;
    c.strokeStyle = '#e6e8ef'; c.beginPath(); c.moveTo(L, y); c.lineTo(L + B, y); c.stroke(); y += 36;
    y1 = titel('Fragen im Stundenplan', L, y); D.FRAGEWOERTER.forEach(([f, de]) => { y1 = zeile(f + ' = ' + de, L, y1, halb, 19); });
    y2 = titel('Texte inconnu – ganze Sätze', L + halb + 40, y);
    ['je suis → il/elle est', 'j’ai → il/elle a', 'je vais → il/elle va', 'mon/ma/mes → son/sa/ses', 'Comment vas-tu à l’école ? → Je vais à l’école en bus.'].forEach((t) => { y2 = zeile(t, L + halb + 40, y2, halb, 19); });
    y = Math.max(y1, y2) + 16; c.strokeStyle = '#e6e8ef'; c.beginPath(); c.moveTo(L, y); c.lineTo(L + B, y); c.stroke(); y += 36;
    const satz = D.TEXT_BAU.filter((f) => stand.text[f.id]).map(textSatz);
    y = titel('Mon texte', L, y, '#2f8a5a');
    if (satz.length) { schrift(c, 21, 700, '#1d2233'); y = umbruch(c, satz.join(' '), L, y, B, 31, 9); }
    else { schrift(c, 20, 700, '#8a90a2'); y = umbruch(c, 'Noch leer – bau deinen Text in der App (Etappe 7 ✍️ Mon texte).', L, y, B, 30, 2); }
    fuss(c, 'Annexe Junglinster · Prêt pour le test ! · Code TEST-FR1 · 10 Minuten am Tag reichen');
    void rund; void BLATT_H;
    await blattZeigen(R, { cv, titel: 'Mon antisèche – Lernblatt', datei: 'lernblatt-francais-module-1', text: 'Zum Lernen: aufhängen, ins Heft legen, vor dem Test lesen. (Im Test selbst ist es natürlich verboten 😉)', weiter: 'Zur Übersicht' });
  }

  // ---------- So lernst du hier ----------
  async function tricks() {
    const el = R.seite('<span class="kr-kicker">Lern-Tricks</span><h2 class="kr-h2">🧠 Lernen ist kein Talent. Es ist ein Trick.</h2>' +
      '<ol class="pf-schritte"><li><b>Kurz und oft.</b> 10 Minuten jeden Tag bringen mehr als 2 Stunden am Abend vor dem Test.</li><li><b>Dich abfragen statt lesen.</b> Lesen fühlt sich gut an, bleibt aber kaum hängen. Selbst antworten – auch falsch – bleibt hängen.</li><li><b>Fehler sind Futter.</b> Was du falsch machst, kommt gleich wieder. Darum lernst du hier so schnell.</li><li><b>Schlafen hilft.</b> Über Nacht sortiert dein Kopf das Gelernte. Darum gibt es ⭐⭐⭐ erst, wenn du es auch am nächsten Tag kannst.</li><li><b>Laut sagen.</b> Tipp 🔊 und sprich nach – so lernt auch dein Ohr mit.</li></ol>' +
      R.fakt('Wer sich selbst abfragt, behält deutlich mehr als jemand, der den Stoff nur noch einmal liest – und Wiederholen mit Pausen dazwischen wirkt stärker als alles auf einmal.', 'Dunlosky et al. 2013, Psychological Science in the Public Interest') +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Verstanden ➜</button></div>', { schmal: true, aufgabe: 'Lies die Tricks. Dann „Verstanden“.' });
    await R.warte(el, '[data-w]');
  }

  // ---------- Resümee für die Lehrperson ----------
  function eintrag() {
    const prog = prognose(), pr = stand.proben, letzte = pr[pr.length - 1];
    const schwach = KARTEN.filter((k) => k.st !== 'ecrit' && stand.k[k.id] && stand.k[k.id].f > 0).sort((a, b) => (stand.k[b.id].f - stand.k[b.id].r * 0.3) - (stand.k[a.id].f - stand.k[a.id].r * 0.3)).slice(0, 4);
    const sicher = D.STATIONEN.filter((s) => sterne(s.id) >= 2).map((s) => s.t);
    const lehrer = [
      ['Geübt', stand.tage.length + (stand.tage.length === 1 ? ' Tag' : ' Tage') + ' · ' + stand.min + ' Min. · ' + stand.anz + ' Aufgaben (' + (stand.anz ? Math.round(stand.richtig / stand.anz * 100) : 0) + ' % richtig)'],
      ['Lernweg', REIHE.map((x, i) => (i + 1) + ' ' + STATION[x].t + ': ' + (geschafft(x) ? '✓ ' + fmt(W(x).bp) + '/' + STATION[x].punkte : W(x).tn ? fmt(W(x).bp) + '/' + STATION[x].punkte : W(x).u ? 'geübt' : W(x).l ? 'gelernt' : '–')).join(' · ')],
      ['Prognose für den Test', 'ca. ' + prog + ' / 60' + (stand.prog0 != null ? ' (beim Start ' + stand.prog0 + ')' : '')],
      ['Probe-Test', letzte ? pr.map((x) => String(x.s).replace('.', ',') + '/60 am ' + new Date(x.datum).toLocaleDateString('de-LU')).join(' · ') + ' · zuletzt: ' + letzte.p.map((x, i) => ['Ex.1', 'Ex.2A', 'Ex.2B', 'Ex.3', 'Ex.4', 'Ex.5', 'Ex.6'][i] + ' ' + String(x).replace('.', ',')).join(' · ') : 'noch nicht gemacht'],
      ['Schon gut', sicher.length ? sicher.join(', ') : '– noch nichts mit ⭐⭐'],
      ['Übt noch', schwach.length ? schwach.map((k) => k.t + (stand.fehler[k.id] && stand.fehler[k.id].length ? ' (z. B. „' + stand.fehler[k.id][stand.fehler[k.id].length - 1][0] + '“ statt „' + stand.fehler[k.id][stand.fehler[k.id].length - 1][1] + '“)' : '')).join(' · ') : '–'],
      ['Eigener Text (Ex. 6)', Object.keys(stand.text).length ? Object.keys(stand.text).length + ' Sätze gebaut' : 'noch nicht gebaut'],
      ['Rekorde', [stand.rek.sprint ? 'Tage-Sprint ' + (stand.rek.sprint / 1000).toFixed(1).replace('.', ',') + ' s' : '', stand.rek.uhr ? 'Uhr ' + stand.rek.uhr + '/5' : '', stand.rek.blitz ? 'Verb-Blitz ' + stand.rek.blitz : ''].filter(Boolean).join(' · ') || '–'],
    ];
    const st = D.STATIONEN.map((s) => [s.sy + ' ' + s.t + ' (' + s.ex + ')', sterne(s.id), 3]);
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, stand.min),
      spiel: { sterne: st, lehrer, blatt: [], fragenTitel: 'Fürs Gespräch mit der Lehrperson', fragen: ['Was ging heute schon leichter als beim ersten Mal?', 'Welcher Teil des Tests macht dir noch Sorgen – und was übst du dafür morgen?'], belohnt: pr.some((x) => x.s >= 45) },
      frage: 'Was ging heute schon leichter als beim ersten Mal?', satz: '', skillJa: st.filter((x) => x[1] >= 2).length, skillVon: st.length, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }

  // ---------- Ablauf ----------
  async function lauf() {
    R.wurzel.addEventListener('click', (e) => { const b = e.target.closest('[data-hoer]'); if (b) { e.stopPropagation(); sprich(b.dataset.hoer); } }, true);
    // 🔊 oben im Fenster: Französisches mit der französischen Aufnahme (nicht mit der deutschen Vorlese-Stimme)
    R.vorleser = () => {
      const b = [...R.buehne.querySelectorAll('.pf-hoer')].find((x) => !x.closest('[hidden]'));
      if (b) sprich(b.dataset.hoer); else R.vorlesen();
    };
    R.hilfe('Dein Weg zum Französisch-Test (Modul 1): 7 Etappen – genau die Teile des Tests. Jede Etappe hat drei Schritte: ① Lernen (Regel für Regel, mit Beispielen), ② Üben (mit Tipp und Erklärung) und ③ Wie im Test (ohne Hilfe, mit Punkten). Der große Knopf „Los geht’s“ zeigt immer den nächsten Schritt. Am Ende kommt der Test blanc: Ab 45 von 60 Punkten ist der Boss besiegt. An einem neuen Tag wärmst du dich zuerst kurz auf – so bleibt alles im Kopf.');
    await R.einmal('fr1-weg', { emoji: '🗺', titel: 'Prêt pour le test !', punkte: ['Dein Weg zum Test hat <b>7 Etappen</b> – genau die Teile des Tests (Ex. 1 bis Ex. 6).', 'Jede Etappe hat drei Schritte: <b>① Lernen</b> – die Regeln mit Beispielen · <b>② Üben</b> – mit Hilfe · <b>③ Wie im Test</b> – mit Punkten.', 'Du musst nichts suchen: Tipp einfach immer auf <b>„Los geht’s“</b>.', 'Am Ende: der <b>Test blanc</b>. Ab 45 von 60 Punkten ist der Boss <b>Le Test</b> besiegt.'] });
    // Jeder Teil kann mit ✕ → „Zur Übersicht“ verlassen werden (nicht zurück ins Spiel); der Stand ist gespeichert
    const teil = async (fn) => {
      R.zurueckZu = 'Zur Übersicht';
      try { return await fn(); } catch (e) { if (e !== R.ZURUECK) throw e; tonStopp(); sichern(); return null; }
      finally { R.zurueckZu = ''; }
    };
    // Jeder Schritt gibt zurück, wohin es weitergeht: 'weiter' (nächster Schritt auf dem Weg), 'et:<etappe>', … oder null (Übersicht)
    async function tue(w) {
      if (w === 'weiter') { const n = naechster(); w = n.st ? n.art + ':' + n.st : n.art; }
      const [a, x, y] = String(w).split(':');
      if (a === 'et') return etappe(x);
      if (a === 'lernen') return lektion(x);
      if (a === 'ueben') return ueben(x);
      if (a === 'test') return etappenTest(x);
      if (a === 'wdh') return training({ wdh: true, n: 6 });
      if (a === 'probe') return probe();
      if (a === 'spiel') { await ({ sprint, uhr: uhrStellen, blitz })[x](); return 'et:' + y; }
      if (a === 'text') return meinText();
      if (a === 'blatt') { await lernblatt(); return null; }
      if (a === 'tricks') { await tricks(); return null; }
      return null;
    }
    try { let w = null; for (;;) { if (!w) w = await karte(); w = await teil(() => tue(w)); } } finally { tonStopp(); }   // Fenster zu: Ton aus
  }
  return { lauf, _test: { aufgabeFuer, prognose, anteil, lernen, KARTEN, ERKLAERUNG, LEKTION, probeBauen, naechster, consigneFuer } };
}
export { KARTEN as FR1_KARTEN };
