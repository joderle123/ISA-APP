// STOPP-4 „Nein ist ein Satz“ – REAL TALK #05, Stunde 4 „Stopp.“. Auftrag 29.11.2026.
// Die Stunde: Wie sagst du Stopp, sodass es ankommt? Jana und das Foto (gleiche Bitte, anderes Ergebnis). Die Jury: drei
// Stopps mit demselben Wort. Ein Stopp hat drei Teile: Körper, Stimme, Worte. Die Leiter von unklar bis klar. Und das
// „Okay“, wenn man selbst ein Nein hört. Das Spiel macht daraus:
//   1 Jana und das Foto – der Chat, dann der nächste Tag. Was war anders?
//   2 Die Jury – drei Stopps, dasselbe Wort (das Gerät spricht). Wie ernst nimmst du es? Dazu: Mythos oder wahr?
//   3 Drei Leute, drei Nein – die Leiter von unklar bis klar, dann baust du dein Stopp aus Körper, Stimme, Worten.
//     Wer drängelt, hört es zweimal. Am Ende hörst du selbst ein Nein.
// Fakt: Roelofs 2017 (Philosophical Transactions of the Royal Society B) – Erstarren ist eine automatische Schutzreaktion.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H, sortieren } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';
import { figurSvg } from './figur.js';

const CODE = 'STOPP-4';
const JANA = { haut: '#c98d63', haar: '#1e1410', oben: '#c0392b' };
const ANDERS = [['sie steht vor ihm', true], ['kein Lächeln', true], ['kein „haha“', true], ['„Jetzt.“', true], ['sie schreit', false], ['sie sagt „bitte“', false]];
export const JURY = [
  { id: 1, t: 'leise, mit Lächeln', gef: 'froh', text: 'Stopp …', p: 1.4, r: 1.1, v: 0.45, npc: [1, 0, 2, 1] },
  { id: 2, t: 'laut, mit Grinsen', gef: 'zappelig', text: 'STOPP!', p: 1.3, r: 1.5, v: 1, npc: [2, 1, 2, 3], laut: true },
  { id: 3, t: 'ruhig, klar, mit Hand', gef: 'ok', text: 'Stopp.', p: 0.8, r: 0.8, v: 1, npc: [5, 4, 5, 4], hand: true },
];
const UNTERSCHIED = [['Worte', false], ['Stimme', true], ['Gesicht', true], ['Hand', true], ['Haltung', true]];
export const MYTHEN = [
  { t: 'Ein gutes Stopp ist laut.', wahr: false, x: 'Ein gutes Stopp ist klar. Brüllen klingt nach Kontrollverlust – Laut heißt nicht klar.' },
  { t: 'Ein Nein muss man begründen.', wahr: false, x: 'Muss man nicht. „Nein.“ ist ein ganzer Satz.' },
  { t: 'Wenn ich erstarre, bin ich selbst schuld.', wahr: false, x: 'Erstarren ist ein Schutzprogramm des Körpers. Schuld hat, wer die Grenze überschreitet.', fakt: true },
  { t: 'Weggehen ist auch ein klares Stopp.', wahr: true, x: 'Stimmt. Weggehen ist klar. Danach kannst du es jemandem sagen.' },
  { t: 'Mit „Sorry“ und „vielleicht“ klingt ein Nein netter – aber auch weniger ernst.', wahr: true, x: 'Stimmt. Höflich ist okay. Aber zu viel Verpackung klingt wie: „Frag nochmal.“' },
];
export const STOPPS = [['haha', '„haha, lass mal“', 'unklar'], ['nein', '„Nein.“', 'klar'], ['jetzt', '„Hör auf. Jetzt.“', 'klar'], ['spaeter', '„Vielleicht später …“', 'unklar'], ['will', '„Ich will das nicht.“', 'klar'], ['weiss', '„Äh, ich weiß nicht …“', 'unklar'], ['sorry', '„Sorry, könntest du eventuell …“', 'unklar'], ['weg', 'weggehen', 'klar']];
const KOERPER = [['gerade', 'gerade stehen, Blick zur Person', 'k'], ['laecheln', 'lächeln, Blick zum Boden', 'u'], ['taschen', 'Hände in den Taschen, wegdrehen', 'u']];
const STIMME = [['fest', 'ruhig und fest', 'k'], ['leise', 'leise und fragend', 'u'], ['bruell', 'laut brüllen', 'u']];
const WORTE = [['hoer', '„Hör auf.“', 'k'], ['lass', '„Lass das.“', 'k'], ['nein', '„Nein.“', 'k'], ['sorry', '„Sorry, könntest du eventuell …“', 'u'], ['haha', '„haha, lass mal“', 'u']];
export const LEUTE = [
  { wer: 'Ben', sy: '📱', t: 'Ben nimmt dein Handy und scrollt durch deine Fotos.', weiter: 'Boah, chill. Ich schau doch nur.', ok: 'Okay, okay. Hier.' },
  { wer: 'Tom', sy: '🏷', t: 'Tom nennt dich wieder bei dem Spitznamen, den du hasst.', weiter: 'Ist doch nur Spaß, Spaßbremse.', ok: 'Okay. Sorry.' },
  { wer: 'Malik', sy: '🚪', t: 'Malik will, dass du mit ihm die letzte Stunde schwänzt: „Komm schon, nur einmal. Alle machen mit.“', weiter: 'Komm schon. Nur einmal!', ok: 'Okay. Dann nicht.', draengt: true },
];
const NOCHMAL = [['wieder', '„Nein. Ich sage es nicht noch einmal.“', 'r'], ['weg', 'weggehen', 'r'], ['ok', '„Na gut … einmal.“', 'g']];
const nochText = (p, w, t) => (w === 'weg' && p.wer === 'Ben' ? 'Hand hinhalten: „Mein Handy. Jetzt.“' : t);   // bei Ben hast du kein Handy zum Weggehen
const HOEREN = [['okay', '„Okay.“', 'r'], ['warum', '„Warum denn? Ist doch nur ein Foto!“', 'g'], ['chill', '„Boah, chill mal.“', 'g'], ['trotzdem', 'Du machst das Foto trotzdem.', 'g']];
const NPC = ['Lea', 'Malik', 'Tom', 'Ben'];
const FRAGEN_GRUPPE = ['Warum sagen viele „haha, lass mal“, wenn sie eigentlich „Hör auf“ meinen?', 'Was fällt euch am schwersten: Körper, Stimme oder Worte?', 'Wie fühlt es sich an, „Okay“ zu sagen, wenn man ein Nein hört?'];

function sprich(text, { p = 1, r = 1, v = 1 } = {}) {
  try { const s = window.speechSynthesis; if (!s || typeof SpeechSynthesisUtterance === 'undefined') return; s.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[„“…]/g, '')); u.lang = 'de-DE'; u.pitch = p; u.rate = r; u.volume = v; s.speak(u); } catch (e) { /* ohne Ton geht es auch */ }
}

export function stoppSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };
  const wahl = async (el, sel, liste, rueck) => {
    const w = (await R.warte(el, sel + ' [data-w]')).w, art = liste.find((x) => x[0] === w)[2];
    el.querySelectorAll(sel + ' .kr-wahl').forEach((b) => { const a = liste.find((x) => x[0] === b.dataset.w)[2]; b.disabled = true; b.classList.add(a === 'r' ? 'richtig' : b.dataset.w === w ? (a === 'g' ? 'falsch' : 'auch') : 'aus'); });
    if (rueck) rueck(w, art);
    return { w, art };
  };

  // ---------- Teil 1: Jana und das Foto ----------
  async function jana() {
    R.hilfe('Lies Janas Chat. Dann siehst du den nächsten Tag. Tipp alles an, was beim zweiten Mal anders war.');
    const el = R.seite('<span class="kr-kicker">Teil 1 · Jana und das Foto · Tag 1</span><div class="gz-fall"><span class="sy">📸</span><p data-vor>Ein Junge aus der Parallelklasse stellt ein Foto von Jana in die Klassengruppe.</p></div>' +
      '<div class="kt-handy sp-chat"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Lies den Chat. Warte, bis er fertig ist.' });
    const chat = el.querySelector('.sp-chat');
    const add = (wer, t, art) => { chat.insertAdjacentHTML('beforeend', '<div class="kt-blase ' + (art || '') + '"><b>' + esc(wer) + '</b><p>' + esc(t) + '</p></div>'); R.ton('klick'); };
    add('Junge', '📷 [Foto von Jana beim Essen]'); await R.pause(700);
    add('Jana', 'haha lösch das mal bitte 😅', 'ich'); await R.pause(800);
    add('Junge', '😂😂😂'); await R.pause(600);
    add('', '12 Leute haben das Foto gesehen.', 'tut'); await R.pause(400);
    await weiter(el, 'Am nächsten Tag ➜', 'Das Foto bleibt. Tipp „Am nächsten Tag“.');
    const el2 = R.seite('<span class="kr-kicker">Teil 1 · Jana und das Foto · Tag 2</span><div class="gz-fall"><span class="sy">🏫</span><p data-vor>Am nächsten Tag steht Jana vor ihm. Gerade. Kein Lächeln. Ruhige, feste Stimme.</p></div>' +
      '<div class="sp-jana"><div class="tk-figur">' + figurSvg(JANA, 'ok', { px: 150 }) + '<div class="kr-sprech">Lösch das Foto. Jetzt.</div></div><div class="sp-folge">🗑 <b>Er löscht es.</b><small>Gleiche Bitte. Anderes Ergebnis.</small></div></div>' +
      '<p class="kr-lead"><b>Was war beim zweiten Mal anders?</b> Tipp alles an, was passt.</p><div class="kr-chips sp-anders">' + ANDERS.map(([t], i) => '<button type="button" class="kr-chip" data-k="' + i + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="check">Prüfen ✓</button></div>', { schmal: true, aufgabe: 'Tipp alles an, was beim zweiten Mal anders war. Dann tipp „Prüfen“.' });
    sprich('Lösch das Foto. Jetzt.', { p: 0.85, r: 0.85 });
    el2.querySelector('.sp-anders').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) { b.classList.toggle('an'); R.ton('klick'); } });
    await R.warte(el2, '[data-w="check"]');
    let richtig = 0, falsch = 0;
    el2.querySelectorAll('.sp-anders [data-k]').forEach((b) => { const soll = ANDERS[+b.dataset.k][1], an = b.classList.contains('an'); b.disabled = true; b.classList.add(an ? (soll ? 'richtig' : 'falsch') : (soll ? 'auch' : 'aus')); if (an && soll) richtig++; if (an && !soll) falsch++; });
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (richtig >= 3 && !falsch ? 'gut' : '') + '"><b>' + richtig + ' von 4 gefunden.</b> Jana schreit nicht und sagt nicht „bitte“. Sie steht gerade, lächelt nicht, sagt kein „haha“ – und sagt „Jetzt.“ <b>„haha“ und 😅 klangen wie ein Witz.</b></div>';
    R.ton(richtig >= 3 && !falsch ? 'pling' : 'klack');
    await weiter(el2, 'Weiter ➜');
    return { richtig, falsch };
  }

  // ---------- Teil 2: Die Jury ----------
  async function jury() {
    R.hilfe('Drei Leute sagen dasselbe Wort: „Stopp.“ Hör und schau genau. Gib jedes Mal 0 bis 5 Punkte: Wie ernst nimmst du es?');
    await R.einmal('jury', { emoji: '⚖️', titel: 'Du bist die Jury', punkte: ['Drei Leute sagen „Stopp“. Immer dasselbe Wort.', 'Mach den Ton an. Tipp „Nochmal hören“, so oft du willst.', 'Gib jedes Mal 0 bis 5 Punkte: Wie ernst nimmst du dieses Stopp?'] });
    const punkte = [];
    for (const j of JURY) {
      const el = R.seite('<span class="kr-kicker">Teil 2 · Die Jury · Stopp ' + j.id + ' von 3</span><div class="sp-buehne' + (j.laut ? ' laut' : '') + '"><div class="tk-figur">' + figurSvg({ haut: '#e8c39e', haar: '#3a2618', oben: '#4a6fa5' }, j.gef, { px: 150 }) + '<div class="kr-sprech' + (j.laut ? ' laut' : '') + '">' + esc(j.text) + '</div></div>' + (j.hand ? '<div class="sp-hand">✋</div>' : '') + '<p class="kr-leise">So klingt es: ' + esc(j.t) + '</p><button type="button" class="kr-btn" data-hoer>🔊 Nochmal hören</button></div>' +
        '<h3 class="kt-frage">Wie ernst nimmst du dieses Stopp?</h3><div class="sp-punkte">' + [0, 1, 2, 3, 4, 5].map((n) => '<button type="button" class="kr-wahl" data-w="' + n + '"><b>' + n + '</b><small>' + (n === 0 ? 'gar nicht' : n === 5 ? 'sehr ernst' : '') + '</small></button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Hör und schau. Tipp 0 bis 5: Wie ernst nimmst du dieses Stopp?' });
      sprich('Stopp', j); el.querySelector('[data-hoer]').addEventListener('click', () => sprich('Stopp', j));
      const n = +(await R.warte(el, '.sp-punkte [data-w]')).w;
      el.querySelectorAll('.sp-punkte .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', +b.dataset.w === n); });
      el.querySelector('.tk-rueck').innerHTML = '<div class="sp-npc">' + NPC.map((p, i) => '<div><small>' + p + '</small><b>' + j.npc[i] + '</b></div>').join('') + '<div class="ich"><small>du</small><b>' + n + '</b></div></div>';
      R.ton('klick');
      await weiter(el, j.id < 3 ? 'Nächstes Stopp ➜' : 'Auswerten ➜', 'Schau, wie die anderen bewertet haben. Dann tipp „' + (j.id < 3 ? 'Nächstes Stopp' : 'Auswerten') + '“.');
      punkte.push(n);
    }
    const el = R.seite('<span class="kr-kicker">Teil 2 · Was hat den Unterschied gemacht?</span><div class="sp-balken">' + JURY.map((j, i) => '<div><i style="height:' + (14 + punkte[i] * 22) + 'px"></i><b>' + punkte[i] + '</b><small>Stopp ' + j.id + '<br>' + esc(j.t) + '</small></div>').join('') + '</div>' +
      '<p class="kr-lead">Alle drei haben <b>dasselbe Wort</b> gesagt. <b>Was hat den Unterschied gemacht?</b> Tipp alles an, was passt.</p><div class="kr-chips sp-unter">' + UNTERSCHIED.map(([t], i) => '<button type="button" class="kr-chip" data-k="' + i + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="check">Prüfen ✓</button></div>', { schmal: true, aufgabe: 'Was hat den Unterschied gemacht? Tipp alles an, was passt. Dann tipp „Prüfen“.' });
    el.querySelector('.sp-unter').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) { b.classList.toggle('an'); R.ton('klick'); } });
    await R.warte(el, '[data-w="check"]');
    let worte = false, richtig = 0;
    el.querySelectorAll('.sp-unter [data-k]').forEach((b) => { const soll = UNTERSCHIED[+b.dataset.k][1], an = b.classList.contains('an'); if (an && !soll) worte = true; if (an && soll) richtig++; b.disabled = true; b.classList.add(an ? (soll ? 'richtig' : 'falsch') : (soll ? 'auch' : 'aus')); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (!worte && richtig >= 3 ? 'gut' : '') + '">' + (worte ? 'Die Worte waren gleich – immer „Stopp“. ' : '✓ ') + 'Den Unterschied machen <b>Stimme, Gesicht, Hand und Haltung.</b> Ein Stopp hat drei Teile: 🧍 Körper · 🔊 Stimme · 💬 Worte.</div>';
    R.ton(!worte ? 'pling' : 'klack');
    await weiter(el, 'Mythos oder wahr? ➜');
    await R.einmal('mythos', { emoji: '🧐', titel: 'Mythos oder wahr?', punkte: ['Fünf Sätze über Nein und Stopp.', 'Tipp „Stimmt“ oder „Mythos“.', 'Ein Mythos ist etwas, das viele glauben – das aber nicht stimmt.'] });
    let mythen = 0;
    for (let i = 0; i < MYTHEN.length; i++) {
      const m = MYTHEN[i];
      const el2 = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 2 · Mythos oder wahr? · ' + (i + 1) + ' von 5</span><span class="qz-punkte">' + mythen + ' richtig</span></div><div class="sp-mythos"><p>„' + esc(m.t) + '“</p></div>' +
        '<div class="kr-raster sp-mw"><button type="button" class="kr-wahl" data-w="wahr"><span class="sy">✅</span><b>Stimmt</b></button><button type="button" class="kr-wahl" data-w="mythos"><span class="sy">🧐</span><b>Mythos</b></button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Stimmt der Satz – oder ist er ein Mythos? Tipp deine Antwort.' });
      const w = (await R.warte(el2, '.sp-mw [data-w]')).w, ok = (w === 'wahr') === m.wahr;
      if (ok) mythen++;
      el2.querySelectorAll('.sp-mw .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
      el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '">' + (ok ? '✓ ' : '✗ ') + '<b>' + (m.wahr ? 'Stimmt.' : 'Mythos.') + '</b> ' + esc(m.x) + '</div>' +
        (m.fakt ? R.fakt('Erstarren (Freeze) ist eine automatische Schutzreaktion des Körpers bei Gefahr – bei Tieren und bei Menschen. Man entscheidet sich nicht dafür. Wer erstarrt, hat nichts falsch gemacht.', 'Roelofs, 2017, Philosophical Transactions of the Royal Society B') : '');
      R.ton(ok ? 'pling' : 'falsch');
      await weiter(el2, i < 4 ? 'Nächster Satz ➜' : 'Weiter ➜');
    }
    return { punkte, worte, richtig, mythen };
  }

  // ---------- Teil 3: Drei Leute, drei Nein ----------
  async function dreiNein() {
    R.hilfe('Erst sortierst du: unklar oder klar? Dann baust du dein Stopp aus Körper, Stimme und Worten – für drei Leute.');
    await R.einmal('leiter', { emoji: '🪜', titel: 'Unklar oder klar?', punkte: ['Acht Arten, Stopp zu sagen.', 'Tipp eine Karte an, dann den Eimer: unklar oder klar.', 'Wenn alle acht liegen: „Prüfen“.'] });
    const werte = {};
    const el = R.seite('<span class="kr-kicker">Teil 3 · Unklar oder klar?</span><h2 class="kr-h2" data-vor>Welches Stopp kommt an?</h2>' +
      '<div class="kr-eimer-reihe"><div class="kr-eimer" data-eimer="unklar"><h4>🌫 unklar</h4><div class="kr-stapel"></div></div><div class="kr-eimer" data-eimer="klar"><h4>✋ klar</h4><div class="kr-stapel"></div></div></div>' +
      '<div class="kr-stapel" data-start>' + STOPPS.map(([, t], i) => '<button type="button" class="kr-ding" data-ding="' + i + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen" disabled>Prüfen</button></div>', { schmal: true, aufgabe: 'Tipp eine Karte an, dann den Eimer: unklar oder klar. Wenn alle acht liegen: „Prüfen“.' });
    sortieren(el, { werte, aenderung: () => { const p = el.querySelector('[data-w="pruefen"]'); if (p) p.disabled = STOPPS.some((_, i) => !werte[i]); } });
    await R.warte(el, '[data-w="pruefen"]');
    let leiter = 0;
    el.querySelectorAll('.kr-ding').forEach((b) => { const i = +b.dataset.ding, ok = werte[i] === STOPPS[i][2]; if (ok) leiter++; b.classList.add(ok ? 'richtig' : 'falsch'); b.disabled = true; });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (leiter >= 7 ? 'gut' : '') + '"><b>' + leiter + ' von 8.</b> Klar sind kurze Sätze ohne Lächeln und ohne Entschuldigung – und weggehen. Unklar: lachen, „vielleicht“, „sorry, könntest du …“.</div>';
    R.ton(leiter >= 7 ? 'pling' : 'klick');
    await weiter(el, 'Drei Leute ➜');
    await R.einmal('bauen', { emoji: '🧱', titel: 'Bau dein Stopp', punkte: ['Drei Leute wollen heute etwas von dir.', 'Bau jedes Mal dein Stopp: 🧍 Körper, 🔊 Stimme, 💬 Worte. Je ein Teil.', 'Dann tipp „Stopp sagen“. Das Gerät spricht deinen Satz – so, wie du die Stimme gewählt hast.', 'Nicht jeder hört beim ersten Mal auf.'] });
    const erg = [];
    for (const p of LEUTE) {
      const gew = {};
      const block = (id, titel, liste) => '<div class="sp-teil"><h4>' + titel + '</h4><div class="kr-chips" data-teil="' + id + '">' + liste.map(([w, t]) => '<button type="button" class="kr-chip" data-v="' + w + '">' + esc(t) + '</button>').join('') + '</div></div>';
      const el2 = R.seite('<span class="kr-kicker">Teil 3 · Drei Leute, drei Nein · ' + (erg.length + 1) + ' von 3</span><div class="gz-fall"><span class="sy">' + p.sy + '</span><p data-vor>' + esc(p.t) + '</p></div>' +
        '<div class="sp-bau">' + block('koerper', '🧍 Körper', KOERPER) + block('stimme', '🔊 Stimme', STIMME) + block('worte', '💬 Worte', WORTE) + '</div>' +
        '<div class="kt-handy sp-antwort"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="sagen" disabled>✋ Stopp sagen</button></div>', { schmal: true, aufgabe: 'Wähl je einen Teil: Körper, Stimme, Worte. Dann tipp „Stopp sagen“.' });
      el2.querySelector('.sp-bau').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b || b.disabled) return; const box = b.closest('[data-teil]'); box.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('an', x === b)); gew[box.dataset.teil] = b.dataset.v; R.ton('klick'); const s = el2.querySelector('[data-w="sagen"]'); if (s) s.disabled = !(gew.koerper && gew.stimme && gew.worte); });
      await R.warte(el2, '[data-w="sagen"]');
      el2.querySelectorAll('.sp-bau [data-v]').forEach((b) => { b.disabled = true; });
      const art = (l, v) => l.find((x) => x[0] === v)[2];
      const klar = { koerper: art(KOERPER, gew.koerper) === 'k', stimme: art(STIMME, gew.stimme) === 'k', worte: art(WORTE, gew.worte) === 'k' };
      const alleKlar = klar.koerper && klar.stimme && klar.worte;
      const satz = WORTE.find((x) => x[0] === gew.worte)[1];
      sprich(satz, gew.stimme === 'fest' ? { p: 0.85, r: 0.85 } : gew.stimme === 'leise' ? { p: 1.35, r: 1.05, v: 0.5 } : { p: 1.2, r: 1.5 });
      const chat = el2.querySelector('.sp-antwort');
      chat.insertAdjacentHTML('beforeend', '<div class="kt-blase ich"><b>Du · ' + esc(KOERPER.find((x) => x[0] === gew.koerper)[1]) + ' · ' + esc(STIMME.find((x) => x[0] === gew.stimme)[1]) + '</b><p>' + esc(satz) + '</p></div>');
      await R.pause(500);
      let ende = 'stopp', zweites = null;
      if (alleKlar && !p.draengt) {
        chat.insertAdjacentHTML('beforeend', '<div class="kt-blase"><b>' + esc(p.wer) + '</b><p>„' + esc(p.ok) + '“</p></div>');
        el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut">✓ <b>Angekommen.</b> Körper, Stimme und Worte sagen dasselbe.</div>'; R.ton('melodie2');
      } else {
        chat.insertAdjacentHTML('beforeend', '<div class="kt-blase"><b>' + esc(p.wer) + '</b><p>„' + esc(p.weiter) + '“</p></div>');
        const fehlt = Object.keys(klar).filter((k) => !klar[k]).map((k) => ({ koerper: 'Körper', stimme: 'Stimme', worte: 'Worte' })[k]);
        el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (alleKlar ? '' : 'schlecht') + '">' + (alleKlar ? 'Dein Stopp war klar. <b>Manche drängeln trotzdem.</b> Was jetzt?' : 'Nicht angekommen. Unklar war: <b>' + esc(fehlt.join(', ')) + '</b>. Was jetzt?') + '</div>' +
          '<div class="kr-raster sp-nochmal">' + NOCHMAL.map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + esc(nochText(p, w, t)) + '</b></button>').join('') + '</div>';
        el2.querySelector('.tk-knoepfe').innerHTML = '';
        R.aufgabe(esc(p.wer) + ' hört nicht auf. Was machst du jetzt? Tipp eine Antwort.'); R.ton('falsch');
        el2.querySelector('.sp-nochmal').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        zweites = await wahl(el2, '.sp-nochmal', NOCHMAL);
        if (zweites.art === 'r') { if (zweites.w === 'wieder') sprich('Nein. Ich sage es nicht noch einmal.', { p: 0.85, r: 0.85 }); chat.insertAdjacentHTML('beforeend', '<div class="kt-blase ich"><b>Du</b><p>' + esc(nochText(p, zweites.w, NOCHMAL.find((x) => x[0] === zweites.w)[1])) + '</p></div><div class="kt-blase"><b>' + esc(p.wer) + '</b><p>„' + esc(p.ok) + '“</p></div>'); }
        else chat.insertAdjacentHTML('beforeend', '<div class="kt-blase ich"><b>Du</b><p>„Na gut … einmal.“</p></div><div class="kt-blase tut"><b>Später</b><p>Du ärgerst dich über dich selbst.</p></div>');
        el2.querySelector('.tk-rueck').insertAdjacentHTML('beforeend', '<div class="kr-hinweis ' + (zweites.art === 'r' ? 'gut' : 'schlecht') + '">' + (zweites.art === 'r' ? '✓ ' + (zweites.w === 'weg' ? 'Weggehen ist klar. Danach kannst du es jemandem sagen.' : 'Einmal wiederholen – gleich ruhig, gleich klar. Kein Diskutieren.') : '✗ Wer drängelt, hofft genau darauf. Dein Nein gilt auch beim zweiten Mal.') + '</div>');
        R.ton(zweites.art === 'r' ? 'pling' : 'klack');
        ende = zweites.art === 'r' ? 'zweimal' : 'nachgegeben';
      }
      await weiter(el2, erg.length < 2 ? 'Nächste Person ➜' : 'Weiter ➜');
      erg.push({ alleKlar, ende, satz: gew.worte, stimme: gew.stimme, koerper: gew.koerper });
    }
    // Und jetzt hörst du ein Nein
    const el3 = R.seite('<span class="kr-kicker">Teil 3 · Jetzt hörst du ein Nein</span><div class="gz-fall"><span class="sy">📸</span><p data-vor>Du willst ein lustiges Foto von Malik machen. Für die Klassengruppe.</p></div>' +
      '<div class="sp-jana"><div class="tk-figur">' + figurSvg({ haut: '#8d5a3b', haar: '#120c08', oben: '#2f6f4f' }, 'ok', { px: 150 }) + '<div class="kr-sprech">Nein. Lass das.</div></div></div>' +
      '<h3 class="kt-frage">Was sagst du?</h3><div class="kr-raster sp-hoeren">' + HOEREN.map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + esc(t) + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Malik sagt Nein. Was sagst du? Tipp deine Antwort.' });
    sprich('Nein. Lass das.', { p: 0.85, r: 0.85 });
    const h = await wahl(el3, '.sp-hoeren', HOEREN);
    el3.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (h.art === 'r' ? 'gut' : 'schlecht') + '">' + (h.art === 'r' ? '✓ <b>„Okay.“</b> Ohne Diskussion. Das kostet kurz Stolz – und bringt Respekt. Malik weiß jetzt: Bei dir zählt sein Nein.' : '✗ Ein Nein gilt auch, wenn man es selbst hört. Nachbohren oder beleidigt sein heißt: Dein Nein zählt nicht. Besser: <b>„Okay.“</b>') + '</div>';
    R.ton(h.art === 'r' ? 'melodie2' : 'falsch');
    await weiter(el3, 'Weiter ➜');
    return { leiter, klar: erg.filter((e) => e.alleKlar).length, nachgegeben: erg.filter((e) => e.ende === 'nachgegeben').length, okay: h.w === 'okay', hoeren: h.w, erg };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const j = (T().jury || {}).erg, d = (T().drei || {}).erg, ja = (T().jana || {}).erg;
    return [
      { t: '✋ Klares Stopp', ja: !!d && d.klar >= 2 && !d.nachgegeben, x: d ? d.klar + ' von 3 beim ersten Mal klar' : '' },
      { t: '⚖️ Gute Jury', ja: !!j && !j.worte && j.mythen >= 4 && !!ja && ja.richtig >= 3, x: j ? 'Mythen ' + j.mythen + '/5' : '' },
      { t: '👌 Okay gesagt', ja: !!d && d.okay, x: d ? (d.okay ? '„Okay.“ auf ein Nein' : 'noch nicht') : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Nein ist ein Satz', titel: 'Zum Schluss', a, fragen: [
      { id: 'wo', titel: 'Wo könntest du diese Woche ein klares Stopp brauchen? Etwas Kleines reicht.', art: 'chips', optionen: [{ w: 'sachen', t: 'jemand nimmt meine Sachen' }, { w: 'name', t: 'ein Spitzname, den ich nicht mag' }, { w: 'draengeln', t: 'jemand drängelt: „Komm schon“' }, { w: 'online', t: 'online' }], privat: true },
      { id: 'satz', titel: 'Dann sage ich – gerade, ruhig, ohne Lächeln:', art: 'feld', platz: 'Zum Beispiel: „Hör auf. Jetzt.“' },
      { id: 'leicht', titel: 'Wie leicht fällt dir ein Nein jetzt?', art: 'chips', optionen: [{ w: 'schwer', t: 'noch schwer' }, { w: 'mittel', t: 'geht so' }, { w: 'leicht', t: 'leicht' }] },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Nein ist ein Satz', datei: 'Nein-ist-ein-Satz', qrText: qrText(), text: 'Körper, Stimme, Worte – und „Okay“, wenn du ein Nein hörst.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'wo', titel: 'Hier brauche ich ein Stopp', wert: ok(a.wo) ? ({ sachen: 'jemand nimmt meine Sachen', name: 'ein Spitzname, den ich nicht mag', draengeln: 'jemand drängelt', online: 'online' })[a.wo] : '' },
      { id: 'satz', titel: 'Mein Stopp-Satz', wert: ok(a.satz) ? String(a.satz).trim() : '' },
      { id: 'leicht', titel: 'Nein sagen fällt mir', wert: ok(a.leicht) ? ({ schwer: 'noch schwer', mittel: 'geht so', leicht: 'leicht' })[a.leicht] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Nein ist ein Satz', unter: 'REAL TALK #05 · Stunde 4 · Stopp.', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ff6b6b', a2: '#ffd166' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    const w3 = (B - 40) / 3;
    [['🧍', 'KÖRPER', 'Gerade stehen. Blick zur Person. Kein Lächeln.'], ['🔊', 'STIMME', 'Ruhig und fest. Laut heißt nicht klar.'], ['💬', 'WORTE', 'Kurz. Keine Entschuldigung. Keine Begründung.']].forEach(([sy, t, tx], i) => { const xx = L0 + i * (w3 + 20); c.fillStyle = ['#fdecea', '#fff3d6', '#e8f2ff'][i]; rund(c, xx, y, w3, 230, 24); c.fill(); c.font = '58px system-ui'; c.fillText(sy, xx + 22, y + 76); schrift(c, 28, 1000, '#1d2233'); c.fillText(t, xx + 22, y + 128); schrift(c, 20, 700, '#4a5068'); umbruch(c, tx, xx + 22, y + 162, w3 - 44, 26, 3); });
    y += 280;
    const { liste } = felder();
    const mein = liste.find((f) => f.id === 'satz' && f.zeigen);
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 190, 24); c.fill();
    schrift(c, 21, 900, '#ff9f9f'); c.fillText('MEIN STOPP-SATZ', L0 + 28, y + 50);
    schrift(c, 46, 1000, '#ffffff'); umbruch(c, mein ? mein.wert : '„Hör auf. Jetzt.“', L0 + 28, y + 118, B - 56, 52, 2);
    y += 240;
    c.fillStyle = '#e8f7ef'; rund(c, L0, y, B, 120, 22); c.fill();
    schrift(c, 21, 900, '#1d6b4a'); c.fillText('UND WENN ICH EIN NEIN HÖRE:', L0 + 26, y + 44);
    schrift(c, 36, 1000, '#1d2233'); c.fillText('„Okay.“ – ohne Diskussion.', L0 + 26, y + 94);
    y += 170;
    liste.filter((f) => f.zeigen && f.id !== 'satz').forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 34, B, 32, 2) + 14; });
    y = Math.max(y + 10, BLATT_H - 330);
    schrift(c, 18, 900, '#8a90a2'); c.fillText('GUT ZU WISSEN', L0, y);
    schrift(c, 21, 700, '#1d2233'); y = umbruch(c, 'Wer erstarrt, hat nichts falsch gemacht – das ist ein Schutzprogramm des Körpers. Weggehen ist auch ein klares Stopp. Wenn jemand nicht aufhört: Sag es einer Person, der du vertraust. Kinder- und Jugendtelefon 116 111 · online: BEE SECURE Helpline 8002 1234.', L0, y + 32, B, 28, 4);
    fuss(c, 'Annexe Junglinster · REAL TALK #05 · Nein ist ein ganzer Satz · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['NEIN IST EIN SATZ' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Körper: gerade, Blick zur Person. Stimme: ruhig, fest. Worte: kurz, ohne Entschuldigung.', 'Wenn ich ein Nein höre: „Okay.“', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert), 'Hilfe: 116 111 · BEE SECURE 8002 1234'].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const ja = (T().jana || {}).erg, j = (T().jury || {}).erg, d = (T().drei || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Jana: was war anders?', ja ? ja.richtig + ' von 4' + (ja.falsch ? ' · ' + ja.falsch + ' falsch' : '') : '–'],
      ['Jury (Stopp 1/2/3)', j ? j.punkte.join(' / ') + (j.worte ? ' · dachte: die Worte' : '') : '–'],
      ['Mythos oder wahr', j ? j.mythen + ' von 5' : '–'],
      ['Unklar oder klar', d ? d.leiter + ' von 8 richtig sortiert' : '–'],
      ['Drei Nein', d ? d.klar + ' von 3 beim ersten Mal klar' + (d.nachgegeben ? ' · ' + d.nachgegeben + '× nachgegeben' : '') : '–'],
      ['Nein hören', d ? ({ okay: '„Okay.“', warum: 'diskutiert', chill: 'beleidigt', trotzdem: 'Foto trotzdem gemacht' })[d.hoeren] : '–'],
      ['Stopp-Satz', ((liste.find((x) => x.id === 'satz') || {}).zeigen && liste.find((x) => x.id === 'satz').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '✋', kicker: 'REAL TALK #05 · Stunde 4 · Wie sagst du Stopp, sodass es ankommt?', titel: 'Nein ist ein Satz', text: 'Jana sagt zweimal dasselbe – mit anderem Ergebnis. Du bist die Jury für drei Stopps, sagst dreimal Nein mit Körper, Stimme und Worten – und dann hörst du selbst eins.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🧢 Stopp-Kappe verdient' : 'alle drei = Stopp-Kappe'); } },
      teile: [
        { id: 'jana', t: 'Jana und das Foto', sy: '📸', x: 'Gleiche Bitte, anderes Ergebnis. Was war anders?', lauf: jana, marke: (e) => e.richtig + '/4' },
        { id: 'jury', t: 'Die Jury', sy: '⚖️', x: 'Drei Stopps, ein Wort. Ton an! Dazu: Mythos oder wahr?', lauf: jury, marke: (e) => e.mythen + '/5' },
        { id: 'drei', t: 'Drei Leute, drei Nein', sy: '✋', x: 'Unklar oder klar? Dann dein Stopp – und ein Nein für dich.', lauf: dreiNein, marke: (e) => e.klar + '/3' },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
