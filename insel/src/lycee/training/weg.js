// „Dein Weg“ (Idee der Lehrperson vom 24.12.2026): Ein kurzer Check schlägt vor, mit welchem der vier Kapitel eines Hefts man anfängt.
// Bewusst keine neuen Übungen je Profil: Der Weg ordnet nur die vier vorhandenen Kapitel. Jedes fertige Kapitel gibt eine Werkzeug-Karte.
// Brücke zur Klasse: Der „Fall für alle“ lässt sich nur mit mehreren Werkzeugen lösen (fall()).
// Gespeichert wird nur die Reihenfolge (S.merke.weg[heft]), nicht die einzelnen Antworten. Probe mit Heft #06 „Ärger“.
import { esc } from '../kurs/rahmen.js';
import { misch } from './malen.js';

const FARBE = { 1: '#8b7cf6', 2: '#27b791', 3: '#f0a02c', 4: '#ee6c91' };

export const WEGE = {
  '06': {
    titel: 'Ärger',
    kapitel: {
      1: { t: 'Wut verstehen', grund: 'Du merkst manchmal erst spät, was dich wütend macht.', stark: 'Du merkst früh, was mit dir los ist.',
        werkzeug: { sy: '🧊', t: 'Eisberg-Frage', s: ['Was ist passiert?', 'Was fühle ich unter der Wut?', 'Was hat mir gefehlt?'] } },
      2: { t: 'Stopp, bevor es knallt', grund: 'Bei dir geht es in der ersten Minute oft sehr schnell.', stark: 'Du hältst die erste Minute gut aus.',
        werkzeug: { sy: '⏸️', t: 'Stopp-Taste', s: ['Mein erstes Warnsignal bemerken', 'Nichts sagen, nichts schreiben', 'Dreimal lang ausatmen oder kurz rausgehen'] } },
      3: { t: 'Streit lösen', grund: 'Sagen, was dich stört, ist für dich oft der schwerste Teil.', stark: 'Du sagst, was du brauchst, ohne anzugreifen.',
        werkzeug: { sy: '💬', t: 'Ich-Botschaft', s: ['Das ist passiert.', 'So geht es mir damit.', 'Das wünsche ich mir.'] } },
      4: { t: 'Wieder gut machen', grund: 'Nach einem Streit bleibt bei dir eher etwas offen.', stark: 'Du gehst nach einem Streit auf andere zu.',
        werkzeug: { sy: '🔧', t: 'Echte Entschuldigung', s: ['Das habe ich getan.', 'Es tut mir leid.', 'So mache ich es wieder gut.'] } },
    },
    // [Kapitel, Situation, [[Antwort, Punkte] …]]: 0 = hier lohnt sich Üben, 2 = sitzt schon
    situationen: [
      [1, 'Du kommst gereizt aus der Schule. Weißt du, woran es liegt?', [['Ja, meistens schnell.', 2], ['Oft erst am Abend oder am nächsten Tag.', 1], ['Meistens nicht.', 0]]],
      [2, 'Jemand schreibt in der Gruppe etwas Gemeines über dich. Was tust du in der ersten Minute?', [['Ich schreibe sofort zurück.', 0], ['Ich schreibe eine Antwort, schicke sie aber noch nicht ab.', 2], ['Ich lege das Handy weg, denke aber die ganze Zeit daran.', 1]]],
      [3, 'Deine Schwester hat schon wieder dein Ladekabel. Was sagst du?', [['„Immer nimmst du meine Sachen!“', 0], ['Nichts. Ich hole es mir einfach zurück.', 1], ['„Ich brauche es heute Abend. Frag mich bitte vorher.“', 2]]],
      [4, 'Du hast jemanden angeschrien. Eine Stunde später tut es dir leid. Was tust du?', [['Ich tue so, als wäre nichts gewesen.', 0], ['Ich sage kurz „Sorry“.', 1], ['Ich sage, was ich falsch gemacht habe.', 2]]],
      [1, 'Ein Freund sagt euer Treffen kurz vorher ab. Du bist sauer. Was weißt du in dem Moment über dich?', [['Ich bin einfach nur sauer.', 0], ['Irgendetwas daran trifft mich, aber ich weiß nicht, was.', 1], ['Ich bin enttäuscht, weil ich mich gefreut habe.', 2]]],
      [2, 'Beim Sport foult dich jemand, und niemand pfeift. Was passiert?', [['Ich foule zurück.', 0], ['Ich schimpfe laut und spiele weiter.', 1], ['Ich atme durch und spiele weiter.', 2]]],
      [3, 'In der Gruppenarbeit wollen zwei etwas anderes als du. Was tust du?', [['Ich mache nicht mehr mit.', 0], ['Ich gebe nach, damit Ruhe ist.', 1], ['Ich frage, was ihnen daran wichtig ist.', 2]]],
      [4, 'Du machst aus Versehen etwas kaputt, das einer Freundin gehört. Sie hat es nicht gesehen.', [['Ich sage erst einmal nichts.', 0], ['Ich sage es, wenn sie fragt.', 1], ['Ich sage es ihr gleich.', 2]]],
    ],
    rueckblick: [[1, 'Ich war gereizt und wusste nicht, warum.'], [2, 'Ich habe etwas gesagt oder geschrieben, das ich später bereut habe.'], [3, 'Ich war sauer auf jemanden und habe es der Person nicht gesagt.'], [4, 'Nach einem Streit war es noch tagelang komisch.']],
    faelle: [
      { sy: '📱', t: 'Das Bild in der Gruppe', text: ['In der Klassengruppe steht ein Bild von Noah. Er fällt beim Sport hin. Zwölf Leute lachen.', 'Noah schreibt eine Beleidigung an Mia. Sie hat das Bild geschickt.', 'Mia zeigt die Nachricht der Lehrerin.'],
        fragen: { 1: 'Was steckt bei Noah unter der Wut? Und was hat Mia sich gedacht?', 2: 'Wer hätte wann auf Stopp drücken können?', 3: 'Was sagt Noah zu Mia, ohne sie anzugreifen?', 4: 'Wer muss hier etwas gutmachen? Wie?' },
        wechsel: 'Was ändert sich, wenn Noah letzte Woche selbst so ein Bild geschickt hat?' },
      { sy: '📋', t: 'Das zerrissene Plakat', text: ['Elif hat das Plakat für die Gruppe fast allein gemacht.', 'Kurz vor der Stunde sagt Tiago: „Meine Idee war besser.“', 'Elif reißt das Plakat durch. In einer Stunde ist die Vorstellung.'],
        fragen: { 1: 'Was hat Elif gefehlt? Was denkt Tiago gerade?', 2: 'Woran hätte Elif merken können, dass es gleich knallt?', 3: 'Was sagt Elif zu Tiago? Was sagt er?', 4: 'Wie wird die Vorstellung noch gerettet? Wer tut was?' },
        wechsel: 'Was ändert sich, wenn Tiago vorher drei Tage krank war?' },
      { sy: '⚽', t: 'Das Foul', text: ['Beim Pausenturnier foult Luca. Ben fällt hin, sein Knie blutet.', 'Luca sagt: „Das war keine Absicht.“', 'Bens Freund Kai schubst Luca. Jetzt stehen sechs Leute um sie herum.'],
        fragen: { 1: 'Warum wird Kai wütend, obwohl er nicht gefoult wurde?', 2: 'Was kann Luca jetzt tun, damit es nicht größer wird? Und Kai?', 3: 'Was sagt Ben, wenn er wieder steht?', 4: 'Wie entschuldigt man sich für etwas, das keine Absicht war?' },
        wechsel: 'Was ändert sich, wenn es doch Absicht war?' },
      { sy: '🏠', t: 'Samstagabend', text: ['Inès soll am Samstag auf ihren kleinen Bruder aufpassen. Alle ihre Freundinnen gehen ins Kino.', 'Sie schreit ihre Mutter an: „Ich hasse dich!“', 'Am Abend reden die beiden kein Wort miteinander.'],
        fragen: { 1: 'Was steckt unter dem Satz von Inès? Was fehlt der Mutter?', 2: 'Welcher Satz hätte die erste Minute gerettet?', 3: 'Wie sagt Inès, was sie braucht?', 4: 'Wer macht am Abend den ersten Schritt? Welchen?' },
        wechsel: 'Was ändert sich, wenn die Mutter zuerst geschrien hat?' },
    ],
  },
};

// Punkte je Kapitel → Reihenfolge: das schwächste zuerst, bei Gleichstand in der Reihenfolge des Hefts
export function reihenfolge(p) { return [1, 2, 3, 4].sort((a, b) => p[a] - p[b] || a - b); }

const karteHtml = (W, n, gross) => { const w = W.kapitel[n].werkzeug; return '<div class="wg-wz' + (gross ? ' gross' : '') + '" style="--k:' + FARBE[n] + '"><span class="e">' + w.sy + '</span><b>' + esc(w.t) + '</b><ol>' + w.s.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol></div>'; };

async function check(G, W) {
  G.seite('<div class="tr-start"><div class="tr-sy">🧭</div><span class="tr-klein">' + esc(W.titel) + '</span><h2>Dein Weg</h2><p>Acht kurze Situationen. Tipp an, was du <b>wahrscheinlich</b> tust, nicht das, was gut klingt.</p><p class="tr-tipp">Deine Antworten werden nicht gespeichert und nicht gezeigt. Übrig bleibt nur ein Vorschlag, womit du anfängst.</p><button type="button" class="tr-btn haupt" data-w="los">Los</button></div>', 'mitte');
  await G.wahl(); const p = { 1: 0, 2: 0, 3: 0, 4: 0 }, L = W.situationen;
  for (let i = 0; i < L.length; i++) {
    const [kap, t, A] = L[i], M = misch(A); G.werte({ Frage: i + 1 + ' / ' + (L.length + 1) });
    G.zeig({ weg: 'frage', i, kap, M }); G.seite('<div class="wg-frage"><h2>' + esc(t) + '</h2>' + M.map((a, j) => '<button type="button" data-w="' + j + '">' + esc(a[0]) + '</button>').join('') + '</div>', 'mitte');
    p[kap] += M[Number(await G.wahl())][1];
  }
  G.werte({ Frage: L.length + 1 + ' / ' + (L.length + 1) }); const r = {}, WIE = ['Nie', 'Einmal', 'Öfter'];
  G.zeig({ weg: 'rueck' }); G.seite('<div class="wg-frage breit"><h2>Und in den letzten zwei Wochen?</h2>' + W.rueckblick.map(([k, t]) => '<div class="wg-rueck"><span>' + esc(t) + '</span><i>' + WIE.map((w, j) => '<button type="button" data-w="' + k + j + '">' + w + '</button>').join('') + '</i></div>').join('') + '<button type="button" class="tr-btn haupt" data-w="ok" disabled>Zu meinem Weg</button></div>', 'rollt mitte');
  for (;;) { const w = await G.wahl(); if (w === 'ok') break; r[w[0]] = Number(w[1]); G.feld.querySelectorAll('[data-w^="' + w[0] + '"]').forEach((b) => b.classList.toggle('an', b.dataset.w === w)); G.feld.querySelector('[data-w="ok"]').disabled = Object.keys(r).length < 4; }
  for (const k of Object.keys(r)) p[k] += 2 - r[k];
  return p;   // 0 bis 6 je Kapitel
}

// Ergebnis: Kapitel-Nummer, die gestartet werden soll, oder null
export async function deinWeg(G, heft, { stand, sichern, fertig }) {
  const W = WEGE[heft];
  for (;;) {
    if (!stand.reihe) { const p = await check(G, W), r = reihenfolge(p); stand.reihe = r; stand.stark = p[r[3]] >= 4 ? r[3] : 0; stand.weit = p[r[0]] >= 5; stand.datum = new Date().toISOString().slice(0, 10); sichern(); G.ton('fertig'); }
    const da = stand.reihe.filter((n) => fertig(n)), naechst = stand.reihe.find((n) => !fertig(n)); G.werte({ Werkzeuge: da.length + ' / 4' });
    G.zeig({ weg: 'plan', reihe: stand.reihe });
    G.seite('<div class="wg-plan"><h2>' + (naechst ? 'Dein Weg durch „' + esc(W.titel) + '“' : 'Du hast alle vier Werkzeuge') + '</h2>' +
      '<p>' + (!naechst ? 'Nimm sie mit in den Fall für alle.' : da.length ? 'Weiter mit dem nächsten Kapitel. Du kannst auch ein anderes antippen.' : stand.weit ? 'Du bist hier schon weit. Fang an, wo du am neugierigsten bist.' : esc(W.kapitel[stand.reihe[0]].grund) + ' Darum fängst du hier an. Du kannst auch ein anderes Kapitel antippen.') + '</p>' +
      '<div class="wg-stationen">' + stand.reihe.map((n, i) => { const f = fertig(n), K = W.kapitel[n]; return '<button type="button" class="wg-st' + (f ? ' fertig' : n === naechst ? ' jetzt' : '') + '" style="--k:' + FARBE[n] + '" data-w="k' + n + '"><em>' + (f ? '✓' : i + 1) + '</em><b>' + esc(K.t) + '</b><small>' + (f ? 'Werkzeug: ' + esc(K.werkzeug.t) : n === stand.stark ? esc(K.stark) : 'Kapitel ' + n + ' · etwa 15 Minuten') + '</small></button>'; }).join('') + '</div>' +
      '<div class="tr-knoepfe"><button type="button" class="tr-btn" data-w="neu">Neu einschätzen</button><button type="button" class="tr-btn' + (naechst ? '' : ' haupt') + '" data-w="wz"' + (da.length ? '' : ' disabled') + '>Meine Werkzeuge</button>' + (naechst ? '<button type="button" class="tr-btn haupt" data-w="k' + naechst + '">Kapitel starten</button>' : '') + '</div></div>', 'rollt mitte');
    const w = await G.wahl();
    if (w === 'neu') { delete stand.reihe; continue; }
    if (w === 'wz') { G.seite('<div class="wg-plan"><h2>Meine Werkzeuge</h2><p>Zeig in der Klasse nur die Karte. Wie du geantwortet hast, bleibt bei dir.</p><div class="wg-karten">' + da.map((n) => karteHtml(W, n)).join('') + '</div><div class="tr-knoepfe"><button type="button" class="tr-btn haupt" data-w="z">Zurück</button></div></div>', 'rollt mitte'); await G.wahl(); continue; }
    return Number(w.slice(1));
  }
}

// Der Fall für alle: an der Tafel, jede Gruppe löst ihren Teil mit ihrem Werkzeug
export async function fallFuerAlle(G, heft) {
  const W = WEGE[heft]; G.werte({});
  for (;;) {
    G.zeig({ fall: 'wahl' }); G.seite('<div class="wg-plan"><h2>Ein Fall für alle</h2><p>Vier Fragen, vier Werkzeuge. Allein mit einem kommt ihr nicht durch.</p><div class="wg-stationen">' + W.faelle.map((f, i) => '<button type="button" class="wg-st" style="--k:' + FARBE[i + 1] + '" data-w="' + i + '"><em>' + f.sy + '</em><b>' + esc(f.t) + '</b><small>' + esc(f.text[0]) + '</small></button>').join('') + '</div><div class="tr-knoepfe"><button type="button" class="tr-btn" data-w="z">Zurück</button></div></div>', 'rollt mitte');
    const w = await G.wahl(); if (w === 'z') return; const F = W.faelle[Number(w)], ok = new Set(); let uhr = 0, stop = null;
    G.zeig({ fall: 'arbeit', F });
    G.seite('<div class="wg-fall"><div class="wg-text"><h2>' + F.sy + ' ' + esc(F.t) + '</h2>' + F.text.map((t) => '<p>' + esc(t) + '</p>').join('') + '</div><p class="kq-hin">Teilt euch nach euren Werkzeugen auf. Fehlt eines, übernehmt ihr die Frage zusammen.</p><div class="wg-teile">' + [1, 2, 3, 4].map((n) => { const z = W.kapitel[n].werkzeug; return '<button type="button" style="--k:' + FARBE[n] + '" data-w="' + n + '"><span>' + z.sy + ' ' + esc(z.t) + '</span><b>' + esc(F.fragen[n]) + '</b><small>' + z.s.map(esc).join(' · ') + '</small></button>'; }).join('') + '</div><div class="tr-knoepfe"><button type="button" class="tr-btn" data-w="uhr">4 Minuten starten</button><button type="button" class="tr-btn haupt" data-w="auf" disabled>Wechsel-Frage</button></div></div>', 'rollt');
    for (;;) {
      const x = await G.wahl(); if (x === 'auf') break;
      if (x === 'uhr') { uhr = 240; if (stop) stop(); const b = G.feld.querySelector('[data-w="uhr"]'); stop = G.je((dt) => { uhr -= dt; const s = Math.max(0, Math.ceil(uhr)); b.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (!s) { G.ton('fertig'); stop(); stop = null; b.textContent = 'Zeit um'; } }); continue; }
      const n = Number(x); if (ok.has(n)) ok.delete(n); else ok.add(n); G.feld.querySelector('[data-w="' + n + '"]').classList.toggle('ok', ok.has(n)); G.feld.querySelector('[data-w="auf"]').disabled = ok.size < 4;
    }
    if (stop) stop(); G.ton('auf');
    G.seite('<div class="tr-start wg-ende"><span class="tr-klein">' + F.sy + ' ' + esc(F.t) + '</span><div class="kq-wechsel"><small>Wechsel-Frage</small><b>' + esc(F.wechsel) + '</b></div><p>Erst eine Minute still. Dann sagt jede Gruppe: Bleibt eure Antwort, oder ändert ihr sie?</p><div class="kq-wechsel"><small>Zum Schluss</small><b>Welches Werkzeug hat euch am weitesten gebracht?</b></div><div class="tr-zwei"><button type="button" class="tr-btn" data-w="a">Anderer Fall</button><button type="button" class="tr-btn haupt" data-w="f">Fertig</button></div></div>', 'rollt mitte');
    if ((await G.wahl()) === 'f') return;
  }
}
