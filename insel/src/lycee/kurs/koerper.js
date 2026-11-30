// KOERPER-1 „Ohne Worte“ – REAL TALK #05, Stunde 1 „Dein Körper redet mit“. Auftrag 29.11.2026.
// Die Stunde: Drei Kanäle – Worte, Stimme, Körper. Im Chat fehlen zwei, darum kommen Nachrichten oft falsch an. Tom sagt
// „Ja“, aber sein Körper sagt etwas anderes. Ein Kanal, zwei Kanäle, drei Kanäle mit Münzen. Rücken an Rücken zeichnen –
// ohne und mit Nachfragen. Das Spiel macht daraus:
//   1 Tom sagt „Ja“ – vier Momente: Passen Worte und Körper zusammen?
//   2 Ein, zwei, drei Kanäle – „ok.“, „passt schon“ …: erst nur Text, dann mit Stimme (das Gerät spricht), dann mit Körper.
//   3 Rücken an Rücken – nach einer Beschreibung fünf Formen legen. Erst ohne Fragen, dann mit Fragen.
// Fakt: Kruger, Epley et al. 2005 (JPSP) – wer schreibt, überschätzt, wie gut der Ton beim anderen ankommt.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';
import { figurSvg } from './figur.js';

const CODE = 'KOERPER-1';
const TOM = { haut: '#d9a77c', haar: '#2a1d14', oben: '#3b4a6b' };
export const MOMENTE = [
  { t: 'Die Klassenlehrerin fragt in der Pause: „Alles klar bei dir?“', sagt: 'Ja.', koerper: 'Kapuze auf, Blick am Boden, Kiefer fest.', gef: 'gereizt', passt: false, rueck: 'Er sagt „Ja“. Kapuze, Blick, Kiefer sagen: <b>Gar nichts ist klar.</b>' },
  { t: 'Malik fragt: „Kommst du nachher mit zum Basketball?“', sagt: 'Klar!', koerper: 'Tom grinst, springt auf, schnappt den Ball.', gef: 'froh', passt: true },
  { t: 'In Mathe fragt die Lehrerin: „Hast du es verstanden?“', sagt: 'Mhm.', koerper: 'Er schaut weg und kritzelt auf den Rand.', gef: 'gelangweilt', passt: false, rueck: '„Mhm“ heißt hier eher: <b>Nicht verstanden – und keine Lust, es zu sagen.</b>' },
  { t: 'Lea fragt: „Bist du sauer auf mich?“', sagt: 'Nee, passt schon.', koerper: 'Arme verschränkt, dreht sich weg.', gef: 'trotzig', passt: false, rueck: '„Passt schon“ – aber Arme und Rücken sagen: <b>Ja, ich bin sauer.</b>' },
];
const BED = [['freundlich', '🙂 freundlich'], ['genervt', '😤 genervt'], ['traurig', '😔 traurig'], ['weiss', '🤷 kann man nicht wissen']];
const TON = { freundlich: { beschr: 'hoch, warm, mit Lächeln', p: 1.35, r: 1.0, gef: 'froh' }, genervt: { beschr: 'kurz, hart, mit Augenrollen', p: 0.75, r: 1.35, gef: 'gereizt' }, traurig: { beschr: 'leise, langsam, Blick nach unten', p: 0.65, r: 0.7, gef: 'traurig' } };
export const RUNDEN = [
  { kanal: 1, t: 'ok.', echt: 'genervt', npc: ['freundlich', 'genervt', 'weiss', 'traurig'] },
  { kanal: 1, t: '👍', echt: 'freundlich', npc: ['freundlich', 'weiss', 'genervt', 'freundlich'] },
  { kanal: 2, t: 'passt schon', echt: 'traurig', npc: ['traurig', 'traurig', 'genervt', 'weiss'] },
  { kanal: 2, t: 'ja ja', echt: 'genervt', npc: ['genervt', 'genervt', 'freundlich', 'genervt'] },
  { kanal: 3, t: 'schon gut', echt: 'traurig', npc: ['traurig', 'traurig', 'traurig', 'traurig'] },
  { kanal: 3, t: 'klar', echt: 'freundlich', npc: ['freundlich', 'freundlich', 'freundlich', 'freundlich'] },
];
const FORMEN = { kreis: '●', dreieck: '▲', viereck: '■', stern: '★', linie: '━' };
export const BILDER = [
  { teile: { kreis: 0, dreieck: 5, viereck: 15, stern: 3, linie: 10 }, vage: { kreis: 'oben links', dreieck: 'irgendwo in der Mitte', viereck: 'unten', stern: 'oben', linie: 'unten' } },
  { teile: { kreis: 12, dreieck: 2, viereck: 6, stern: 15, linie: 9 }, vage: { kreis: 'unten', dreieck: 'oben', viereck: 'in der Mitte', stern: 'unten', linie: 'links' } },
];
const ORT = (z) => (['ganz oben', 'oben', 'unten', 'ganz unten'][Math.floor(z / 4)]) + ', ' + (['ganz links', 'links', 'rechts', 'ganz rechts'][z % 4]);
const FRAGEN_GRUPPE = ['Woran merkt ihr bei Freunden, dass etwas nicht stimmt – auch wenn sie „passt schon“ sagen?', 'Welche Nachricht schreibt ihr selbst oft – und wie kommt sie wohl an?', 'Ist Nachfragen peinlich – oder klug?'];

function sprich(text, art) {
  try {
    const s = window.speechSynthesis; if (!s || typeof SpeechSynthesisUtterance === 'undefined') return false;
    s.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[👍]/g, 'Daumen hoch')); u.lang = 'de-DE';
    const t = TON[art] || TON.freundlich; u.pitch = t.p; u.rate = t.r; s.speak(u); return true;
  } catch (e) { return false; }
}

export function koerperSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};

  // ---------- Teil 1: Tom sagt „Ja“ ----------
  async function tom() {
    R.hilfe('Tom sagt etwas – und sein Körper sagt auch etwas. Tipp: Passen Worte und Körper zusammen?');
    await R.einmal('kanaele', { emoji: '📡', titel: 'Drei Kanäle', punkte: ['Wir senden auf drei Kanälen: 💬 Worte, 🔊 Stimme, 🧍 Körper.', 'Manchmal sagen alle drei dasselbe. Manchmal nicht.', 'Lies, was Tom sagt – und was sein Körper zeigt. Passen sie zusammen?'] });
    const erg = [];
    for (const m of MOMENTE) {
      const el = R.seite('<span class="kr-kicker">Teil 1 · Tom sagt „Ja“ · ' + (erg.length + 1) + ' von 4</span><div class="gz-fall"><span class="sy">🏫</span><p data-vor>' + esc(m.t) + '</p></div>' +
        '<div class="ko-tom"><div class="tk-figur">' + figurSvg(TOM, m.gef, { px: 150 }) + '<div class="kr-sprech">' + esc(m.sagt) + '</div></div><div class="ko-kan"><div><small>💬 Worte</small><b>„' + esc(m.sagt) + '“</b></div><div><small>🧍 Körper</small><b>' + esc(m.koerper) + '</b></div></div></div>' +
        '<h3 class="kt-frage">Passen Worte und Körper zusammen?</h3><div class="kr-raster ko-passt"><button type="button" class="kr-wahl" data-w="ja"><span class="sy">✅</span><b>Ja, das passt</b></button><button type="button" class="kr-wahl" data-w="nein"><span class="sy">⚠️</span><b>Nein, da stimmt was nicht</b></button></div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies, was Tom sagt und was sein Körper zeigt. Tipp: Passen sie zusammen?' });
      const w = (await R.warte(el, '.ko-passt [data-w]')).w;
      const ok = (w === 'ja') === m.passt;
      el.querySelectorAll('.ko-passt .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '">' + (ok ? '✓ ' : '✗ ') + (m.passt ? 'Worte und Körper sagen dasselbe: Tom freut sich.' : (m.rueck || 'Die Worte sagen „alles gut“. Der Körper sagt etwas anderes.') + ' Wenn beides nicht passt, glauben die meisten dem Körper.') + '</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (erg.length < 3 ? 'Nächster Moment ➜' : 'Weiter ➜') + '</button>';
      R.aufgabe('Lies die Auflösung. Dann tipp „' + (erg.length < 3 ? 'Nächster Moment' : 'Weiter') + '“.');
      R.ton(ok ? 'pling' : 'falsch');
      await R.warte(el, '[data-w="ok"]');
      erg.push({ ok });
    }
    const el = R.seite('<span class="kr-kicker">Teil 1 · Tom sagt „Ja“</span><div class="gz-fall"><span class="sy">🪑</span><p data-vor>In der sechsten Stunde fliegt ein Stuhl. Alle sagen: „Aus dem Nichts.“</p></div>' +
      '<h3 class="kt-frage">Stimmt das – aus dem Nichts?</h3><div class="kr-raster ko-nichts"><button type="button" class="kr-wahl" data-w="nein"><b>Nein. Tom hat den ganzen Tag gesendet – nur nicht mit Worten.</b></button><button type="button" class="kr-wahl" data-w="ja"><b>Ja. Keiner konnte es wissen.</b></button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp: War es wirklich aus dem Nichts?' });
    const n = (await R.warte(el, '.ko-nichts [data-w]')).w;
    el.querySelectorAll('.ko-nichts .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === n); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (n === 'nein' ? 'gut' : '') + '">' + (n === 'nein' ? '✓ ' : '') + 'Kapuze, Blick, Kiefer, verschränkte Arme – Tom hat den ganzen Tag gesendet. Wer auf den Körper schaut, kann früher fragen: „Hey, alles okay? Du wirkst anders.“</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies die Antwort. Dann tipp „Weiter“.');
    R.ton(n === 'nein' ? 'melodie2' : 'klick');
    await R.warte(el, '[data-w="ok"]');
    return { richtig: erg.filter((x) => x.ok).length, nichts: n };
  }

  // ---------- Teil 2: Ein, zwei, drei Kanäle ----------
  async function kanaele() {
    R.hilfe('Erst siehst du nur Text. Dann hörst du die Stimme. Dann siehst du auch den Körper. Tipp jedes Mal, was die Nachricht bedeutet.');
    await R.einmal('muenzen', { emoji: '🪙', titel: 'Ein, zwei, drei Kanäle', punkte: ['Sechs kurze Nachrichten.', 'Runde 1: nur Text – wie im Chat. Runde 2: mit Stimme (Ton an!). Runde 3: mit Stimme und Körper.', 'Leg deine Münze: freundlich, genervt, traurig – oder kann man nicht wissen.', 'Dann siehst du, wo Lea, Tom, Malik und Ben ihre Münzen hingelegt haben.'] });
    const erg = [];
    for (const r of RUNDEN) {
      const ton = TON[r.echt];
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 2 · Runde ' + r.kanal + ' · ' + (r.kanal === 1 ? 'nur Text' : r.kanal === 2 ? 'mit Stimme' : 'mit Stimme und Körper') + '</span><span class="qz-punkte">' + '📡'.repeat(r.kanal) + '</span></div>' +
        '<div class="ko-nachricht">' + (r.kanal === 3 ? '<div class="tk-figur">' + figurSvg({ haut: '#e8c39e', haar: '#4a3020', oben: '#7a3fb0' }, ton.gef, { px: 130 }) + '</div>' : '') + '<div class="ko-bubble">„' + esc(r.t) + '“</div>' +
        (r.kanal >= 2 ? '<button type="button" class="kr-btn ko-hoer" data-hoer>🔊 Nochmal hören</button><p class="kr-leise ko-ton">Ton an und genau hinhören. Kein Ton? Wie es klingt, steht nach deinem Tipp.</p>' : '<p class="kr-leise">Nur Text. Keine Stimme, kein Gesicht.</p>') + '</div>' +
        '<div class="kr-raster ko-bed">' + BED.map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + t + '</b></button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: r.kanal === 1 ? 'Lies die Nachricht. Was bedeutet sie? Leg deine Münze.' : r.kanal === 2 ? 'Hör die Nachricht (Ton an). Was bedeutet sie? Leg deine Münze.' : 'Hör und schau. Was bedeutet die Nachricht? Leg deine Münze.' });
      if (r.kanal >= 2) { sprich(r.t, r.echt); el.querySelector('[data-hoer]').addEventListener('click', () => sprich(r.t, r.echt)); }
      const w = (await R.warte(el, '.ko-bed [data-w]')).w;
      el.querySelectorAll('.ko-bed .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
      const alle = [...r.npc, w], z = {}; alle.forEach((x) => { z[x] = (z[x] || 0) + 1; });
      const ok = r.kanal === 1 ? (w === 'weiss' || w === r.echt) : w === r.echt;
      if (r.kanal >= 2) el.querySelector('.ko-ton').innerHTML = 'So klang es: ' + esc(ton.beschr);
      el.querySelector('.tk-rueck').innerHTML = '<div class="ko-muenzen">' + BED.map(([b, t]) => '<div><small>' + t + '</small><b>' + '🪙'.repeat(z[b] || 0) + '</b></div>').join('') + '</div>' +
        '<div class="kr-hinweis ' + (ok ? 'gut' : '') + '">' + (r.kanal === 1 ? 'Nur Text: Die Münzen liegen ' + (Object.keys(z).length >= 3 ? '<b>verstreut</b>' : 'fast zusammen') + '. Gemeint war: <b>' + esc(BED.find((b) => b[0] === r.echt)[1]) + '</b>. Aus so wenig Text kann man das kaum wissen.' : 'Mit ' + (r.kanal === 2 ? 'Stimme' : 'Stimme und Körper') + ' liegen die Münzen ' + (Object.keys(z).length <= 2 ? '<b>fast alle zusammen</b>' : 'enger') + '. Gemeint war: <b>' + esc(BED.find((b) => b[0] === r.echt)[1]) + '</b>.') + '</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (erg.length < 5 ? 'Nächste Nachricht ➜' : 'Weiter ➜') + '</button>';
      R.aufgabe('Schau, wo die Münzen liegen. Dann tipp „' + (erg.length < 5 ? 'Nächste Nachricht' : 'Weiter') + '“.');
      R.ton(ok ? 'pling' : 'klack');
      el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      await R.warte(el, '[data-w="ok"]');
      erg.push({ kanal: r.kanal, w, ok, streu: Object.keys(z).length });
    }
    const el = R.seite('<span class="kr-kicker">Teil 2 · Auswertung</span><h2 class="kr-h2" data-vor>Je mehr Kanäle, desto klarer die Nachricht.</h2>' +
      '<div class="ko-auswertung">' + [1, 2, 3].map((k) => { const x = erg.filter((e) => e.kanal === k); const st = x.reduce((s, e) => s + e.streu, 0) / x.length; return '<div><b>' + '📡'.repeat(k) + '</b><small>' + (k === 1 ? 'nur Text' : k === 2 ? '+ Stimme' : '+ Körper') + '</small><i style="height:' + Math.round(st * 26) + 'px"></i><em>' + (st >= 3 ? 'verstreut' : st >= 2 ? 'enger' : 'zusammen') + '</em></div>'; }).join('') + '</div>' +
      '<p class="kr-lead" data-vor>Im Chat fehlen zwei Kanäle. Darum: <b>nachfragen statt raten.</b> „Wie meinst du das?“ kostet fünf Sekunden.</p>' +
      R.fakt('In einem Versuch schrieben Leute kurze Nachrichten – mal ernst, mal ironisch. Sie dachten, fast alle würden den Ton richtig erkennen. In Wirklichkeit lag kaum mehr als die Hälfte richtig – fast wie Raten.', 'Kruger, Epley et al., 2005, Journal of Personality and Social Psychology') +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Vergleich die drei Runden. Dann tipp „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { erg, richtig23: erg.filter((x) => x.kanal >= 2 && x.ok).length, weiss: erg.filter((x) => x.kanal === 1 && x.w === 'weiss').length };
  }

  // ---------- Teil 3: Rücken an Rücken ----------
  async function ruecken() {
    R.hilfe('Malik beschreibt ein Bild aus fünf Formen. Du legst sie ins Raster: erst die Form antippen, dann das Feld. Im zweiten Durchgang darfst du nachfragen.');
    await R.einmal('ruecken', { emoji: '✏️', titel: 'Rücken an Rücken', punkte: ['Malik sitzt mit dem Rücken zu dir und beschreibt ein Bild aus fünf Formen.', 'Tipp eine Form an, dann das Feld im Raster, wo sie hin soll.', 'Durchgang 1: Du darfst nichts fragen. Durchgang 2: Tipp „Wo genau?“ – dann sagt Malik es genauer.'] });
    const erg = [];
    for (let d = 0; d < 2; d++) {
      const bild = BILDER[d], fragen = d === 1, gelegt = {}, gefragt = new Set();
      let aktiv = null;
      const el = R.seite('<span class="kr-kicker">Teil 3 · Rücken an Rücken · Durchgang ' + (d + 1) + (fragen ? ' · mit Fragen' : ' · ohne Fragen') + '</span>' +
        '<div class="ko-rr"><div class="ko-besch"><div class="kt-blase"><b>Malik beschreibt</b><p>' + Object.keys(FORMEN).map((f) => '<span class="ko-z" data-f="' + f + '">' + FORMEN[f] + ' ' + f[0].toUpperCase() + f.slice(1) + ': ' + esc(bild.vage[f]) + '</span>').join('<br>') + '</p></div>' +
        (fragen ? '<div class="kr-chips ko-fragen">' + Object.keys(FORMEN).map((f) => '<button type="button" class="kr-chip" data-q="' + f + '">❓ Wo genau ist ' + ({ kreis: 'der Kreis', dreieck: 'das Dreieck', viereck: 'das Viereck', stern: 'der Stern', linie: 'der Strich' })[f] + '?</button>').join('') + '</div>' : '<p class="kr-leise">Fragen ist in diesem Durchgang nicht erlaubt.</p>') + '</div>' +
        '<div><div class="kr-chips ko-formen">' + Object.keys(FORMEN).map((f) => '<button type="button" class="kr-chip" data-form="' + f + '">' + FORMEN[f] + '</button>').join('') + '</div><div class="ko-raster">' + Array.from({ length: 16 }, (_, i) => '<button type="button" class="ko-feld" data-z="' + i + '"></button>').join('') + '</div></div></div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="fertig" disabled>Bild vergleichen ➜</button></div>', { schmal: true, aufgabe: 'Tipp eine Form an, dann das Feld, wo sie hin soll. Alle fünf. ' + (fragen ? 'Du darfst „Wo genau?“ fragen. ' : '') + 'Dann „Bild vergleichen“.' });
      el.addEventListener('click', (e) => {
        const q = e.target.closest('[data-q]'), f = e.target.closest('[data-form]'), z = e.target.closest('.ko-feld');
        if (q && !q.disabled) { const k = q.dataset.q; gefragt.add(k); q.disabled = true; el.querySelector('.ko-z[data-f="' + k + '"]').innerHTML = FORMEN[k] + ' ' + k[0].toUpperCase() + k.slice(1) + ': <b>' + esc(ORT(bild.teile[k])) + '</b>'; R.ton('pling'); return; }
        if (f) { aktiv = f.dataset.form; el.querySelectorAll('[data-form]').forEach((x) => x.classList.toggle('an', x === f)); R.ton('klick'); return; }
        if (z && aktiv) { Object.keys(gelegt).forEach((k) => { if (gelegt[k] === +z.dataset.z) delete gelegt[k]; }); gelegt[aktiv] = +z.dataset.z; el.querySelectorAll('.ko-feld').forEach((x) => { const k = Object.keys(gelegt).find((q2) => gelegt[q2] === +x.dataset.z); x.textContent = k ? FORMEN[k] : ''; }); R.ton('klack'); const b = el.querySelector('[data-w="fertig"]'); if (b) b.disabled = Object.keys(gelegt).length < 5; }
        else if (z) R.meldung('Tipp zuerst oben eine Form an.');
      });
      await R.warte(el, '[data-w="fertig"]');
      const richtig = Object.keys(FORMEN).filter((f) => gelegt[f] === bild.teile[f]).length;
      el.querySelectorAll('.ko-feld').forEach((x) => { const z = +x.dataset.z; const soll = Object.keys(bild.teile).find((k) => bild.teile[k] === z); x.disabled = true; if (soll) x.classList.add(gelegt[soll] === z ? 'richtig' : 'soll'); if (soll && gelegt[soll] !== z) x.textContent = FORMEN[soll]; });
      el.querySelectorAll('[data-form],[data-q]').forEach((x) => { x.disabled = true; });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (richtig >= 4 ? 'gut' : '') + '"><b>' + richtig + ' von 5 am richtigen Platz.</b> ' + (fragen ? (gefragt.size ? 'Du hast ' + gefragt.size + '× nachgefragt.' : 'Du hättest fragen dürfen – hast es aber nicht getan.') + (erg[0] ? ' Ohne Fragen waren es ' + erg[0].richtig + '.' : '') : 'Ohne Fragen ist „irgendwo in der Mitte“ ein Ratespiel.') + '</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (d === 0 ? 'Durchgang 2 – mit Fragen ➜' : 'Weiter ➜') + '</button>';
      R.aufgabe('Grün = richtig. Gestrichelt = da hätte es hingehört. Dann tipp „' + (d === 0 ? 'Durchgang 2' : 'Weiter') + '“.');
      R.ton(richtig >= 4 ? 'melodie2' : 'klick');
      await R.warte(el, '[data-w="ok"]');
      erg.push({ richtig, gefragt: gefragt.size });
    }
    return { ohne: erg[0].richtig, mit: erg[1].richtig, gefragt: erg[1].gefragt };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const t = (T().tom || {}).erg, k = (T().kanaele || {}).erg, r = (T().ruecken || {}).erg;
    return [
      { t: '👀 Körper gelesen', ja: !!t && t.richtig >= 3 && t.nichts === 'nein', x: t ? t.richtig + ' von 4 bei Tom' : '' },
      { t: '📡 Drei Kanäle', ja: !!k && k.richtig23 >= 3, x: k ? k.richtig23 + ' von 4 mit Stimme/Körper richtig' : '' },
      { t: '❓ Nachgefragt', ja: !!r && r.gefragt >= 1 && r.mit >= 4, x: r ? 'ohne Fragen ' + r.ohne + '/5, mit Fragen ' + r.mit + '/5' : '' },
    ];
  }
  const ANTWORT = [{ w: 'nachfragen', t: '„Wie meinst du das?“' }, { w: 'raten', t: 'raten' }, { w: 'beleidigt', t: 'beleidigt sein' }, { w: 'anrufen', t: 'kurz anrufen statt schreiben' }];
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Ohne Worte', titel: 'Zum Schluss', a, fragen: [
      { id: 'ok', titel: 'Du bekommst ein „ok.“ und bist unsicher. Was machst du?', art: 'chips', optionen: ANTWORT },
      { id: 'eigen', titel: 'Welche kurze Nachricht schreibst du selbst oft?', art: 'chips', optionen: ['ok.', 'k', '👍', 'passt', 'egal', 'haha'].map((t) => ({ w: t, t })) },
      { id: 'kanal', titel: 'Welchem Kanal glaubst du am meisten?', art: 'chips', optionen: [{ w: 'worte', t: '💬 den Worten' }, { w: 'stimme', t: '🔊 der Stimme' }, { w: 'koerper', t: '🧍 dem Körper' }] },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Ohne Worte', datei: 'Ohne-Worte', qrText: qrText(), text: 'Drei Kanäle – und ein Satz, der im Chat viel Ärger spart.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'ok', titel: 'Bei einem unklaren „ok.“', wert: ok(a.ok) ? (ANTWORT.find((o) => o.w === a.ok) || {}).t : '' },
      { id: 'eigen', titel: 'Das schreibe ich oft', wert: ok(a.eigen) ? '„' + a.eigen + '“' : '' },
      { id: 'kanal', titel: 'Ich glaube am meisten', wert: ok(a.kanal) ? ({ worte: 'den Worten', stimme: 'der Stimme', koerper: 'dem Körper' })[a.kanal] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Ohne Worte', unter: 'REAL TALK #05 · Stunde 1 · Dein Körper redet mit', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#7cc7ff', a2: '#ffd166' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 260; const w = (B - 40) / 3;
    [['💬', 'WORTE', 'was gesagt oder geschrieben wird'], ['🔊', 'STIMME', 'laut, leise, schnell, hart, weich'], ['🧍', 'KÖRPER', 'Gesicht, Blick, Haltung, Hände']].forEach(([sy, t, x], i) => { const xx = L0 + i * (w + 20); c.fillStyle = ['#e8f2ff', '#fff3d6', '#e8f7ef'][i]; rund(c, xx, y, w, 220, 26); c.fill(); c.font = '64px system-ui'; c.fillText(sy, xx + 24, y + 84); schrift(c, 30, 1000, '#1d2233'); c.fillText(t, xx + 24, y + 140); schrift(c, 20, 700, '#4a5068'); umbruch(c, x, xx + 24, y + 176, w - 48, 26, 2); });
    y += 270;
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 200, 26); c.fill();
    schrift(c, 22, 900, '#ffd166'); c.fillText('IM CHAT FEHLEN ZWEI KANÄLE. DARUM:', L0 + 30, y + 54);
    schrift(c, 54, 1000, '#ffffff'); c.fillText('„Wie meinst du das?“', L0 + 30, y + 130);
    schrift(c, 20, 800, 'rgba(255,255,255,.7)'); c.fillText('Nachfragen statt raten. Kostet fünf Sekunden.', L0 + 30, y + 172);
    y += 250;
    const k = (T().kanaele || {}).erg, r = (T().ruecken || {}).erg;
    if (k) { schrift(c, 17, 900, '#8a90a2'); c.fillText('IM SPIEL', L0, y); schrift(c, 24, 800, '#1d2233'); y = umbruch(c, 'Nur Text: Münzen verstreut. Mit Stimme und Körper: fast alle zusammen.' + (r ? ' Rücken an Rücken: ohne Fragen ' + r.ohne + '/5, mit Fragen ' + r.mit + '/5.' : ''), L0, y + 34, B, 30, 3) + 16; }
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 34, B, 32, 2) + 14; });
    if (y < BLATT_H - 200) {
      schrift(c, 21, 900, '#e0603a'); c.fillText('DIESE WOCHE', L0, y + 20);
      schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Wenn eine Nachricht komisch ankommt, frage ich einmal nach – statt zu raten oder beleidigt zu sein.', L0, y + 54, B - 140, 30, 2);
      c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L0 + B - 100, y + 26, 90, 70, 16); c.stroke();
    }
    fuss(c, 'Annexe Junglinster · REAL TALK #05 · Worte, Stimme, Körper · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['OHNE WORTE' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Drei Kanäle: Worte, Stimme, Körper. Im Chat fehlen zwei – nachfragen!', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const t = (T().tom || {}).erg, k = (T().kanaele || {}).erg, r = (T().ruecken || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Tom', t ? t.richtig + ' von 4 · „aus dem Nichts?“ ' + (t.nichts === 'nein' ? 'nein' : 'ja') : '–'],
      ['Nur Text', k ? k.weiss + ' von 2× „kann man nicht wissen“' : '–'],
      ['Mit Stimme/Körper', k ? k.richtig23 + ' von 4 richtig gelesen' : '–'],
      ['Rücken an Rücken', r ? 'ohne Fragen ' + r.ohne + '/5 · mit Fragen ' + r.mit + '/5 (' + r.gefragt + '× gefragt)' : '–'],
      ['Bei unklarem „ok.“', ((liste.find((x) => x.id === 'ok') || {}).zeigen && liste.find((x) => x.id === 'ok').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🧍', kicker: 'REAL TALK #05 · Stunde 1 · Dein Körper redet mit', titel: 'Ohne Worte', text: 'Worte, Stimme, Körper – drei Kanäle. Du liest Tom, hörst dieselbe Nachricht mit einem, zwei und drei Kanälen und zeichnest Rücken an Rücken: erst ohne, dann mit Fragen.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🕶 Sonnenbrille „Blick“ verdient' : 'alle drei = Sonnenbrille „Blick“'); } },
      teile: [
        { id: 'tom', t: 'Tom sagt „Ja“', sy: '🧍', x: 'Passen Worte und Körper zusammen?', lauf: tom, marke: (e) => e.richtig + '/4' },
        { id: 'kanaele', t: 'Ein, zwei, drei Kanäle', sy: '📡', x: '„ok.“ – erst Text, dann Stimme, dann Körper. Ton an!', lauf: kanaele, marke: (e) => e.richtig23 + '/4' },
        { id: 'ruecken', t: 'Rücken an Rücken', sy: '✏️', x: 'Fünf Formen – ohne und mit Fragen.', lauf: ruecken, marke: (e) => e.ohne + '/5 → ' + e.mit + '/5' },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
