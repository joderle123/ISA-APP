// STEUER-5 „Wer fährt?“ – REAL TALK #02, Stunde 2 „Wer sitzt am Steuer?“. Auftrag 29.11.2026.
// Die Stunde: Im Kopf steht ein Steuerpult. Ein Gefühl sitzt am Steuer und lenkt, was du hörst und tust. Kein Gefühl ist
// schlecht – jedes hat einen Job. Noah sagt zu allem „mir egal“. Die Pult-Wette: Dieselbe Situation holt bei jedem ein
// anderes Gefühl ans Steuer. Das Spiel macht daraus:
//   1 Das Steuerpult – derselbe Satz mit sechs Fahrern ausprobieren, dann Tempo-Runde „Wer fährt?“ und „Welches würdest du abschaffen?“
//   2 Unter dem Egal – Noahs Woche: Wer sitzt wirklich am Steuer? Dann spulst du zurück und Noah antwortet anders.
//   3 Die Pult-Wette – sechs Situationen, fünf Leute aus der Klasse: Wo landen die meisten Münzen? Und wo legst du deine?
// Fakt: Wilson et al. 2014 (Science) – viele drückten lieber einen Stromschlag-Knopf, als sich 15 Minuten zu langweilen.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H, HILFE_NUMMERN } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';
import { figurSvg } from './figur.js';

const CODE = 'STEUER-5';
export const PULT = [
  { id: 'freude', t: 'Freude', sy: '😄', farbe: '#ffd166', gef: 'froh', job: 'Sagt: Mehr davon! Holt dich zu Leuten und Dingen, die dir guttun.' },
  { id: 'trauer', t: 'Trauer', sy: '😢', farbe: '#5aa9ff', gef: 'traurig', job: 'Zeigt dir, was dir wichtig war. Und holt andere ran, die trösten.' },
  { id: 'angst', t: 'Angst', sy: '😨', farbe: '#a77bff', gef: 'unruhig', job: 'Sagt: Pass auf! Macht dich schnell und vorsichtig, wenn es gefährlich wird.' },
  { id: 'wut', t: 'Wut', sy: '😠', farbe: '#ff6b5e', gef: 'wuetend', job: 'Meldet: Jemand geht über deine Grenze. Gibt dir Kraft, dich zu wehren.' },
  { id: 'ekel', t: 'Ekel', sy: '🤢', farbe: '#7bd88f', gef: 'misstrauisch', job: 'Sagt: Halt Abstand! Schützt dich vor Giftigem und Ekligem.' },
  { id: 'lw', t: 'Langeweile', sy: '🥱', farbe: '#9aa3b5', gef: 'gelangweilt', job: 'Ist ein Kompass: Sagt dir, dass du etwas Neues brauchst.' },
];
const P = Object.fromEntries(PULT.map((p) => [p.id, p]));
const BLEIB = { freude: 'Vielleicht lobt sie mich.', trauer: 'Sicher wieder was Schlechtes. Wie immer.', angst: 'Oh nein. Was hab ich gemacht?', wut: 'Was will die schon wieder?!', ekel: 'Bäh. Noch länger in dem stickigen Raum.', lw: 'Noch länger hier? Gähn.' };
export const WER = [
  { s: 'Dein Handy ist weg.', r: 'Wer war das?! Ich schwör …', p: 'wut' },
  { s: 'Dein Handy ist weg.', r: 'Oh nein. Was, wenn jemand meine Chats liest?', p: 'angst' },
  { s: 'Du wirst vor allen gelobt.', r: 'Yes! Endlich sieht das mal jemand.', p: 'freude' },
  { s: 'Dein bester Freund sagt zum dritten Mal ab.', r: 'Er hat wohl keine Lust mehr auf mich.', p: 'trauer' },
  { s: 'Jemand isst mit offenem Mund direkt neben dir.', r: 'Bitte nicht. Ich setz mich weg.', p: 'ekel' },
  { s: 'Mathe, 6. Stunde, Arbeitsblatt Nummer vier.', r: 'Noch 40 Minuten. Ich zähl die Deckenplatten.', p: 'lw' },
  { s: 'Jemand lacht, als du reinkommst.', r: 'Hab ich was im Gesicht? Alle schauen.', p: 'angst' },
  { s: 'Jemand lacht, als du reinkommst.', r: 'Lacht ihr über mich? Sagt’s mir ins Gesicht.', p: 'wut' },
];
export const NOAH = [
  { id: 'schule', sy: '🏫', t: 'Noah ist neu an der Schule. In der Pause isst er allein. Lea fragt: „Wie findest du’s hier?“', ok: ['trauer', 'angst'] },
  { id: 'spiel', sy: '⚽', t: 'Samstag. Noahs Vater wollte zum Spiel kommen. Er kommt nicht. Tom fragt: „War dein Vater da?“', ok: ['trauer', 'wut'] },
  { id: 'test', sy: '📝', t: 'Mathetest: 3 von 20. Frau Sommer fragt: „Willst du darüber reden?“', ok: ['angst', 'trauer'] },
  { id: 'nacht', sy: '🎮', t: 'Es ist 3 Uhr nachts. Noah zockt noch. Im Chat fragt Malik: „Pennst du nie?“', ok: ['trauer', 'lw'] },
];
export const WETTE = [
  { id: 'handy', sy: '📱', t: 'Dein Handy ist weg.', npc: { lea: 'angst', tom: 'angst', amira: 'angst', malik: 'wut', ben: 'wut' }, sagt: ['Malik', 'Bei mir ist das Wut. Ich weiß genau, wer es war.'] },
  { id: 'absage', sy: '💬', t: 'Dein bester Freund sagt zum dritten Mal ab.', npc: { lea: 'trauer', tom: 'wut', amira: 'trauer', malik: 'wut', ben: 'trauer' }, sagt: ['Tom', 'Dreimal? Dann bin ich sauer, nicht traurig.'] },
  { id: 'klasse', sy: '🎤', t: 'Du sollst vor der Klasse etwas sagen.', npc: { lea: 'freude', tom: 'angst', amira: 'angst', malik: 'freude', ben: 'freude' }, sagt: ['Malik', 'Bühne? Gib her.'] },
  { id: 'lachen', sy: '🚪', t: 'Jemand lacht, als du reinkommst.', npc: { lea: 'angst', tom: 'wut', amira: 'angst', malik: 'freude', ben: 'angst' }, sagt: ['Malik', 'Vielleicht war was lustig. Ich lach einfach mit.'] },
  { id: 'antwort', sy: '⌛', t: 'Jemand, den du magst, schreibt nicht zurück.', npc: { lea: 'angst', tom: 'lw', amira: 'trauer', malik: 'wut', ben: 'trauer' }, sagt: ['Tom', 'Dann zock ich halt. Kommt schon.'] },
  { id: 'sachen', sy: '🎒', t: 'Jemand hat in deinen Sachen gewühlt.', npc: { lea: 'wut', tom: 'wut', amira: 'ekel', malik: 'wut', ben: 'angst' }, sagt: ['Amira', 'Iiih. Fremde Hände in meinem Rucksack.'] },
];
const LEUTE = [['lea', 'Lea'], ['tom', 'Tom'], ['amira', 'Amira'], ['malik', 'Malik'], ['ben', 'Ben']];
// Was man über die fünf weiß – damit die Wette Schlussfolgern ist, nicht Raten
const PROFIL = { lea: 'sorgt sich schnell · mag Bühne', tom: 'wird schnell sauer · hasst Vorne-Stehen', amira: 'vorsichtig · nimmt sich viel zu Herzen', malik: 'liebt Bühne · Unfairness macht ihn sauer', ben: 'gern vorne · oft unsicher, was andere denken' };
const FRAGEN_GRUPPE = ['Welches Gefühl sitzt bei euch montagmorgens am Steuer?', 'Kennt ihr Leute, die immer „mir egal“ sagen? Was steckt oft dahinter?', 'Bei welcher Situation lagen eure Münzen am weitesten auseinander?'];

export function steuerSpiel({ R, stand, look, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const pultHtml = (an = null, klasse = '', fertigSet = null) => '<div class="stu-pult ' + klasse + '">' + PULT.map((p) => '<button type="button" class="stu-sitz' + (an === p.id ? ' an' : '') + (fertigSet && fertigSet.has(p.id) ? ' gesehen' : '') + '" data-p="' + p.id + '" style="--pf:' + p.farbe + '"><span>' + p.sy + '</span><b>' + p.t + '</b></button>').join('') + '</div>';

  // ---------- Teil 1: Das Steuerpult ----------
  async function pult() {
    R.hilfe('Im Kopf steht ein Steuerpult. Ein Gefühl sitzt am Steuer und lenkt, was du denkst. Tipp die Plätze an und hör, was deine Figur denkt.');
    await R.einmal('pult', { emoji: '🎛', titel: 'Das Steuerpult', punkte: ['Stell dir vor: In deinem Kopf steht ein Steuerpult mit sechs Plätzen.', 'Immer sitzt ein Gefühl am Steuer. Es lenkt, was du hörst und was du tust.', 'Tipp jeden Platz einmal an. Dann siehst du: Derselbe Satz klingt jedes Mal anders.'] });
    const gesehen = new Set();
    const el = R.seite('<span class="kr-kicker">Teil 1 · Das Steuerpult</span><div class="gz-fall"><span class="sy">👩‍🏫</span><p data-vor>Frau Sommer sagt: „Bleib nach der Stunde kurz da.“</p></div>' +
      '<div class="stu-buehne"><div class="tk-figur stu-fig">' + figurSvg(look, 'ok', { px: 160 }) + '<div class="kr-sprech">…</div></div>' + pultHtml(null, '', gesehen) + '</div>' +
      '<p class="kr-leise stu-zahl">0 von 6 Plätzen ausprobiert</p><div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok" disabled>Weiter ➜</button></div>', { schmal: true, aufgabe: 'Tipp jeden der sechs Plätze am Pult an. Lies, was deine Figur dann denkt.' });
    el.addEventListener('click', (e) => {
      const b = e.target.closest('.stu-sitz'); if (!b) return;
      const p = P[b.dataset.p]; gesehen.add(p.id);
      el.querySelectorAll('.stu-sitz').forEach((x) => { x.classList.toggle('an', x === b); x.classList.toggle('gesehen', gesehen.has(x.dataset.p)); });
      el.querySelector('.stu-fig').innerHTML = figurSvg(look, p.gef, { px: 160 }) + '<div class="kr-sprech">' + esc(BLEIB[p.id]) + '</div>';
      el.querySelector('.stu-zahl').textContent = gesehen.size + ' von 6 Plätzen ausprobiert' + (gesehen.size === 6 ? ' ✓ Derselbe Satz – sechs Gedanken.' : '');
      el.querySelector('[data-w="ok"]').disabled = gesehen.size < 6;
      if (gesehen.size === 6) R.aufgabe('Alle sechs ausprobiert. Tipp „Weiter“.');
      R.ton(gesehen.size === 6 ? 'melodie2' : 'klick');
    });
    await R.warte(el, '[data-w="ok"]');
    // Tempo-Runde
    await R.einmal('werfaehrt', { emoji: '⏱', titel: 'Wer fährt?', punkte: ['Du siehst eine Situation und einen Gedanken.', 'Tipp das Gefühl, das am Steuer sitzt.', 'Je schneller du richtig liegst, desto mehr Punkte.'] });
    let punkte = 0, serie = 0, richtig = 0; const zeit = 12;
    for (let i = 0; i < WER.length; i++) {
      const f = WER[i];
      const el2 = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 1 · Wer fährt? · ' + (i + 1) + '/' + WER.length + '</span><span class="qz-punkte">' + punkte + ' Punkte' + (serie >= 2 ? ' · 🔥 ' + serie : '') + '</span></div>' +
        '<div class="qz-frage"><p class="stu-sit">' + esc(f.s) + '</p><p data-vor>„' + esc(f.r) + '“</p></div><div class="qz-uhr"><i></i></div>' + pultHtml(null, 'gross') +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Wer sitzt am Steuer, wenn man so denkt? Tipp das Gefühl, bevor der Balken leer ist.' });
      const t0 = performance.now(), uhr = el2.querySelector('.qz-uhr i');
      uhr.style.transition = 'width ' + zeit + 's linear'; requestAnimationFrame(() => requestAnimationFrame(() => { uhr.style.width = '0%'; }));
      const wahl = await Promise.race([R.warte(el2, '.stu-sitz').then((x) => x.knopf.dataset.p), R.pause(zeit * 1000).then(() => null)]);
      const ok = wahl === f.p, ms = performance.now() - t0, p = ok ? Math.round(1000 * (1 - Math.min(1, ms / (zeit * 1000)) / 2)) : 0;
      if (ok) { richtig++; serie++; punkte += p + (serie >= 3 ? 100 : 0); } else serie = 0;
      uhr.style.transition = 'none';
      el2.querySelectorAll('.stu-sitz').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.p === f.p ? 'richtig' : b.dataset.p === wahl ? 'falsch' : 'aus'); });
      el2.querySelector('.qz-punkte').textContent = punkte + ' Punkte' + (serie >= 2 ? ' · 🔥 ' + serie : '');
      el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : 'schlecht') + '">' + (wahl == null ? '⏱ <b>Zeit um.</b> ' : ok ? '✓ <b>+' + p + (serie >= 3 ? ' +100 Serie' : '') + '</b> ' : '✗ <b>Daneben.</b> ') + 'Am Steuer: ' + P[f.p].sy + ' <b>' + P[f.p].t + '</b>.' + (i > 0 && WER[i - 1].s === f.s ? ' Gleiche Situation wie eben – anderes Gefühl am Steuer.' : '') + '</div>';
      el2.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="weiter">' + (i < WER.length - 1 ? 'Nächste ➜' : 'Ergebnis ➜') + '</button>';
      R.aufgabe('Lies die Auflösung. Dann tipp „' + (i < WER.length - 1 ? 'Nächste' : 'Ergebnis') + '“.');
      R.ton(ok ? 'pling' : 'falsch'); if (!ok) R.vib(60);
      await R.warte(el2, '[data-w="weiter"]');
    }
    // Abschaffen?
    const el3 = R.seite('<span class="kr-kicker">Teil 1 · ' + punkte + ' Punkte · ' + richtig + ' von 8</span><h2 class="kr-h2" data-vor>Welches Gefühl würdest du am liebsten abschaffen?</h2>' + pultHtml(null, 'gross') +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp das Gefühl, das du am liebsten loswerden würdest. Es gibt kein Falsch.' });
    const weg = (await R.warte(el3, '.stu-sitz')).knopf.dataset.p;
    el3.querySelectorAll('.stu-sitz').forEach((b) => { b.disabled = true; b.classList.toggle('an', b.dataset.p === weg); });
    el3.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis"><b>' + P[weg].sy + ' ' + P[weg].t + ' hat einen Job:</b> ' + esc(P[weg].job) + '</div>' +
      R.fakt('In einem Versuch sollten Leute 15 Minuten allein sitzen – ohne Handy, nur mit ihren Gedanken. Es gab einen Knopf für einen leichten Stromschlag. 2 von 3 Männern und 1 von 4 Frauen drückten lieber den Knopf, als sich nur zu langweilen. Langeweile ist stark: Sie schubst dich zu etwas Neuem.', 'Wilson et al., 2014, Science') +
      '<h3 class="kt-frage">Würdest du ' + esc(P[weg].t) + ' immer noch abschaffen?</h3><div class="kr-raster">' + [['ja', 'Ja'], ['nein', 'Nein'], ['weiss', 'Weiß nicht']].map(([w, t]) => '<button type="button" class="kr-wahl stu-noch" data-w="' + w + '"><b>' + t + '</b></button>').join('') + '</div>';
    R.aufgabe('Lies den Job des Gefühls. Dann tipp: Würdest du es immer noch abschaffen?');
    R.ton('pling');
    const noch = (await R.warte(el3, '.stu-noch')).w;
    return { punkte, richtig, weg, noch };
  }

  // ---------- Teil 2: Unter dem Egal ----------
  async function egal() {
    R.hilfe('Noah sagt zu allem „mir egal“. Tipp bei jedem Moment „Unter das Egal schauen“ und wähl, wer bei Noah wirklich am Steuer sitzt.');
    const noahLook = { haut: '#e8c39e', haar: '#6b4a2b', oben: '#2b2f3a' };
    const el0 = R.seite('<div class="kr-hero kr-mitte"><span class="kr-kicker">Teil 2 · Unter dem Egal</span><div class="stu-noah">' + figurSvg(noahLook, 'dicht', { px: 170 }) + '</div><h2 class="kr-h2" data-vor>Das ist Noah, 13.</h2><p class="kr-lead" data-vor>Seit Wochen hat er dieselbe Antwort auf alles: „Mir egal.“ Schau, wer wirklich an seinem Pult sitzt.</p></div>' +
      '<div class="kr-knoepfe kr-mitte" style="justify-content:center"><button type="button" class="kr-btn haupt" data-w="ok">Los ➜</button></div>', { schmal: true, aufgabe: 'Lies, wer Noah ist. Dann tipp „Los“.' });
    await R.warte(el0, '[data-w="ok"]');
    const erg = [];
    for (const m of NOAH) {
      const el = R.seite('<span class="kr-kicker">Teil 2 · Unter dem Egal · ' + (erg.length + 1) + ' von 5</span>' +
        '<div class="wo-szene"><div class="tk-figur">' + figurSvg(noahLook, 'dicht', { px: 150 }) + '<div class="kr-sprech">Mir egal.</div></div><div class="gz-fall"><span class="sy">' + m.sy + '</span><p data-vor>' + esc(m.t) + '</p></div></div>' +
        '<div class="stu-deckel"><button type="button" class="kr-btn haupt" data-w="auf">🔍 Unter das Egal schauen</button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Noah sagt „mir egal“. Tipp „Unter das Egal schauen“.' });
      await R.warte(el, '[data-w="auf"]');
      el.querySelector('.stu-deckel').innerHTML = '<h3 class="kt-frage">Wer sitzt bei Noah wirklich am Steuer?</h3>' + pultHtml();
      R.aufgabe('Tipp das Gefühl, das bei Noah wirklich am Steuer sitzt.');
      R.ton('klick');
      const w = (await R.warte(el, '.stu-sitz')).knopf.dataset.p;
      const ok = m.ok.includes(w);
      el.querySelectorAll('.stu-sitz').forEach((b) => { b.disabled = true; b.classList.add(m.ok.includes(b.dataset.p) ? (b.dataset.p === w ? 'richtig' : 'auch') : b.dataset.p === w ? 'falsch' : 'aus'); });
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (ok ? 'gut' : '') + '">' + (ok ? '✓ <b>Gut gesehen.</b> ' : '<b>Eher nicht.</b> ') + 'Wahrscheinlich: ' + m.ok.map((x) => P[x].sy + ' ' + P[x].t).join(' oder ') + '. „Mir egal“ ist oft ein Deckel: Darunter ist es zu viel.</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
      R.aufgabe('Lies die Auflösung. Dann tipp „Weiter“.');
      R.ton(ok ? 'pling' : 'klick');
      await R.warte(el, '[data-w="ok"]');
      erg.push({ id: m.id, w, ok });
    }
    // Der Controller
    const el = R.seite('<span class="kr-kicker">Teil 2 · Unter dem Egal · 5 von 5</span><div class="wo-szene"><div class="tk-figur">' + figurSvg(noahLook, 'wuetend', { px: 150, wackeln: true }) + '<div class="kr-sprech laut">Lass mich!</div></div>' +
      '<div class="gz-fall"><span class="sy">🎮💥</span><p data-vor>Noahs kleiner Bruder fragt leise: „Bist du traurig?“ Der Controller fliegt an die Wand.</p></div></div>' +
      '<h3 class="kt-frage">Wer sitzt jetzt am Steuer?</h3>' + pultHtml() + '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp das Gefühl, das jetzt bei Noah am Steuer sitzt.' });
    const jetzt = (await R.warte(el, '.stu-sitz')).knopf.dataset.p;
    el.querySelectorAll('.stu-sitz').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.p === 'wut' ? 'richtig' : b.dataset.p === 'trauer' ? 'auch' : b.dataset.p === jetzt ? 'falsch' : 'aus'); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (jetzt === 'wut' ? 'gut' : '') + '">' + (jetzt === 'wut' ? '✓ ' : '') + 'Jetzt fährt die <b>Wut</b>. Aber schau, wer die ganze Woche darunter saß: <b>Trauer</b>. Wer Trauer lange wegdrückt, bei dem übernimmt oft irgendwann die Wut.</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">⏪ Zurückspulen</button>';
    R.aufgabe('Lies die Auflösung. Dann tipp „Zurückspulen“.');
    R.ton('falsch'); R.vib(80);
    await R.warte(el, '[data-w="ok"]');
    // Zurückspulen: Noah antwortet anders
    const el2 = R.seite('<span class="kr-kicker">⏪ Noch einmal</span><div class="wo-szene"><div class="tk-figur">' + figurSvg(noahLook, 'traurig', { px: 150 }) + '</div>' +
      '<div class="gz-fall"><span class="sy">🧒</span><p data-vor>Der kleine Bruder fragt noch einmal: „Bist du traurig?“</p></div></div>' +
      '<h3 class="kt-frage">Was sagt Noah diesmal?</h3><div class="kr-raster">' + [['egal', '„Mir egal.“'], ['bisschen', '„Ja. Ein bisschen.“'], ['nichts', '(sagt nichts)']].map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + t + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Wähl, was Noah diesmal sagt. Dann siehst du, was passiert.' });
    const antwort = (await R.warte(el2, '.kr-raster [data-w]')).w;
    el2.querySelectorAll('.kr-raster .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === antwort); });
    const FOLGE = { egal: ['Der Bruder geht. Noah zockt bis drei. Am nächsten Tag: „Mir egal.“', ''], bisschen: ['Der Bruder setzt sich neben ihn. „Willst du was zusammen zocken? Aber nur bis zehn.“ Noah lacht. Zum ersten Mal seit Wochen.', 'gut'], nichts: ['Der Bruder wartet kurz. Dann geht er. Noah starrt auf den Bildschirm. Nichts ist explodiert – aber nichts ist besser.', ''] };
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + FOLGE[antwort][1] + '">' + esc(FOLGE[antwort][0]) + (antwort !== 'bisschen' ? ' <b>Probier mal:</b> „Ja. Ein bisschen.“ – drei Wörter, und Trauer muss nicht mehr allein fahren.' : ' <b>Drei Wörter.</b> Trauer muss nicht mehr allein fahren.') + '</div>';
    el2.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies, was passiert. Dann tipp „Weiter“.');
    R.ton(antwort === 'bisschen' ? 'melodie2' : 'klick');
    await R.warte(el2, '[data-w="ok"]');
    return { erg, ok: erg.filter((x) => x.ok).length, jetzt, antwort };
  }

  // ---------- Teil 3: Die Pult-Wette ----------
  async function wette() {
    R.hilfe('Zuerst tippst du, wo die meisten aus der Gruppe ihre Münze hinlegen. Dann legst du deine eigene Münze – ehrlich, wie es bei dir wäre.');
    await R.einmal('wette', { emoji: '🪙', titel: 'Die Pult-Wette', punkte: ['Fünf Leute aus der Klasse spielen mit: Lea, Tom, Amira, Malik, Ben. Unter jedem Namen steht, wie die Person so ist – das hilft beim Tippen.', 'Du siehst eine Situation. Zuerst tippst du: Bei welchem Gefühl landen die meisten Münzen?', 'Dann legst du deine eigene Münze: Welches Gefühl käme bei dir ans Steuer?', 'Richtig getippt = 🪙. Deine eigene Münze ist nie falsch.'] });
    const runden = []; let muenzen = 0;
    for (const s of WETTE) {
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 3 · Die Pult-Wette · ' + (runden.length + 1) + ' von 6</span><span class="qz-punkte">🪙 ' + muenzen + '</span></div>' +
        '<div class="gz-fall"><span class="sy">' + s.sy + '</span><p data-vor>' + esc(s.t) + '</p></div>' +
        '<div class="stu-leute">' + LEUTE.map(([id, n]) => '<span data-l="' + id + '"><i>🙂</i>' + n + '<small>' + esc(PROFIL[id]) + '</small></span>').join('') + '<span class="ich"><i>⭐</i>Du</span></div>' +
        '<h3 class="kt-frage stu-schritt">1 · Dein Tipp: Wo landen die meisten Münzen?</h3>' + pultHtml(null, 'gross wette') +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Schritt 1: Tipp das Gefühl, bei dem die meisten aus der Gruppe ihre Münze hinlegen.' });
      const tipp = (await R.warte(el, '.stu-sitz')).knopf.dataset.p;
      el.querySelectorAll('.stu-sitz').forEach((b) => b.classList.toggle('tipp', b.dataset.p === tipp));
      el.querySelector('.stu-schritt').textContent = '2 · Und du? Wo legst du deine Münze?';
      R.aufgabe('Schritt 2: Wo legst du deine eigene Münze? Welches Gefühl käme bei dir ans Steuer? Ehrlich – es gibt kein Falsch.');
      R.ton('klick');
      const meins = (await R.warte(el, '.stu-sitz')).knopf.dataset.p;
      el.querySelectorAll('.stu-sitz').forEach((b) => { b.disabled = true; });
      // Aufdecken: Münzen fallen
      const zahl = Object.fromEntries(PULT.map((p) => [p.id, 0]));
      const fallen = [...LEUTE.map(([id]) => [id, s.npc[id]]), ['ich', meins]];
      for (const [wer, p] of fallen) {
        zahl[p]++;
        const sitz = el.querySelector('.stu-sitz[data-p="' + p + '"]');
        sitz.insertAdjacentHTML('beforeend', '<em class="stu-muenze' + (wer === 'ich' ? ' ich' : '') + '">🪙</em>');
        sitz.dataset.n = zahl[p];
        const l = el.querySelector('.stu-leute [data-l="' + wer + '"] i'); if (l) l.textContent = P[p].sy;
        if (wer === 'ich') el.querySelector('.stu-leute .ich i').textContent = P[p].sy;
        R.ton('klack'); await R.pause(260);
      }
      const npcZahl = Object.fromEntries(PULT.map((p) => [p.id, LEUTE.filter(([id]) => s.npc[id] === p.id).length]));
      const max = Math.max(...Object.values(npcZahl)), sieger = PULT.filter((p) => npcZahl[p.id] === max).map((p) => p.id);
      const treffer = sieger.includes(tipp); if (treffer) muenzen++;
      el.querySelectorAll('.stu-sitz').forEach((b) => b.classList.toggle('sieger', sieger.includes(b.dataset.p)));
      el.querySelector('.qz-punkte').textContent = '🪙 ' + muenzen;
      const verschieden = new Set([...Object.values(s.npc), meins]).size;
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (treffer ? 'gut' : '') + '">' + (treffer ? '✓ <b>Richtig getippt!</b> ' : '<b>Daneben.</b> ') + 'Die meisten: ' + sieger.map((x) => P[x].sy + ' ' + P[x].t).join(', ') + '. ' + verschieden + ' verschiedene Gefühle am Tisch – bei derselben Situation.</div>' +
        '<div class="kt-blase"><b>' + esc(s.sagt[0]) + '</b><p>' + esc(s.sagt[1]) + '</p></div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (runden.length < 5 ? 'Nächste Situation ➜' : 'Auswertung ➜') + '</button>';
      R.aufgabe('Schau, wo die Münzen liegen. Dann tipp „' + (runden.length < 5 ? 'Nächste Situation' : 'Auswertung') + '“.');
      R.ton(treffer ? 'melodie2' : 'pling');
      el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      await R.warte(el, '[data-w="ok"]');
      runden.push({ id: s.id, tipp, meins, treffer, verschieden });
    }
    // Auswertung
    const weit = runden.reduce((a, b) => (b.verschieden > a.verschieden ? b : a));
    const mein = Object.fromEntries(PULT.map((p) => [p.id, runden.filter((r) => r.meins === p.id).length]));
    const el = R.seite('<span class="kr-kicker">Teil 3 · Auswertung · 🪙 ' + muenzen + ' von 6</span><h2 class="kr-h2" data-vor>Am weitesten auseinander: „' + esc(WETTE.find((w) => w.id === weit.id).t) + '“</h2>' +
      '<p class="kr-lead" data-vor>Dieselbe Situation – ' + weit.verschieden + ' verschiedene Gefühle am Steuer. Keiner liegt falsch.</p>' +
      '<h3 class="kt-frage">Deine sechs Münzen</h3><div class="stu-profil">' + PULT.map((p) => '<div style="--pf:' + p.farbe + '"><span>' + p.sy + '</span><i style="height:' + (8 + mein[p.id] * 26) + 'px"></i><b>' + mein[p.id] + '</b><small>' + p.t + '</small></div>').join('') + '</div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Schau dir an, wo deine Münzen lagen. Dann tipp „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { runden, muenzen, mein, weit: weit.id };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const a = (T().pult || {}).erg, b = (T().egal || {}).erg, c = (T().wette || {}).erg;
    return [
      { t: '🎯 Fahrer erkannt', ja: !!a && a.richtig >= 6, x: a ? a.richtig + ' von 8 in der Tempo-Runde' : '' },
      { t: '🔍 Unter dem Egal', ja: !!b && b.ok >= 3 && b.antwort === 'bisschen', x: b ? b.ok + ' von 4 gesehen' + (b.antwort === 'bisschen' ? ', „Ja. Ein bisschen.“' : '') : '' },
      { t: '🪙 Pult-Wette', ja: !!c && c.muenzen >= 3, x: c ? c.muenzen + ' von 6 richtig getippt' : '' },
    ];
  }
  const OPT = PULT.map((p) => ({ w: p.id, t: p.sy + ' ' + p.t }));
  const EGAL = [{ w: 'wirklich', t: 'Es ist mir wirklich egal' }, { w: 'zuviel', t: 'Es ist mir zu viel' }, { w: 'ruhe', t: 'Ich will meine Ruhe' }, { w: 'traurig', t: 'Ich bin traurig' }, { w: 'nie', t: 'Ich sage nie „mir egal“' }];
  const WEM = [{ w: 'freund', t: 'einem Freund / einer Freundin' }, { w: 'lehrer', t: 'einer Lehrperson' }, { w: 'sepas', t: 'Herrn Kuedes (SePAS)' }, { w: 'niemand', t: 'gerade niemandem' }];
  const name = (v, l) => (l.find((o) => o.w === v) || {}).t || v;
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: { jetzt: true } };
    await fragenSeite(R, { kicker: 'Mein Steuerpult', titel: 'Zum Schluss', a, fragen: [
      { id: 'jetzt', titel: 'Wer sitzt gerade bei dir am Steuer?', art: 'chips', optionen: OPT },
      { id: 'montag', titel: 'Und montagmorgens?', art: 'chips', optionen: OPT },
      { id: 'egal', titel: 'Wenn ich „mir egal“ sage, heißt das oft …', art: 'chips', optionen: EGAL },
      { id: 'wem', titel: 'Wem könntest du sagen: „Ja. Ein bisschen.“?', art: 'chips', optionen: WEM, nach: '<p class="kr-leise" style="margin-top:8px">Wenn es gerade niemanden gibt: ' + HILFE_NUMMERN.filter((h) => h[0] === '116 111').map((h) => '<b>' + h[0] + '</b> – ' + h[1]).join('') + '</p>' },
    ], knopf: 'Mein Steuerpult ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Steuerpult', datei: 'Mein-Steuerpult', qrText: qrText(), text: 'Wer bei dir am Steuer sitzt – und wem du es sagen kannst.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'jetzt', titel: 'Gerade am Steuer', wert: ok(a.jetzt) ? name(a.jetzt, OPT) : '' },
      { id: 'montag', titel: 'Montagmorgens am Steuer', wert: ok(a.montag) ? name(a.montag, OPT) : '' },
      { id: 'egal', titel: 'Mein „mir egal“ heißt oft', wert: ok(a.egal) ? name(a.egal, EGAL) : '' },
      { id: 'wem', titel: '„Ja. Ein bisschen.“ sagen kann ich', wert: ok(a.wem) ? name(a.wem, WEM) : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Mein Steuerpult', unter: 'REAL TALK #02 · Stunde 2 · Wer sitzt am Steuer?', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ffd166', a2: '#a77bff' });
    const L = 70, B = BLATT_B - 140, w = (T().wette || {}).erg, mein = w ? w.mein : {};
    // Pult als Halbkreis mit meinen Münzen
    const mx = BLATT_B / 2, my = 760, R1 = 470, R0 = 210;
    c.fillStyle = '#20263d'; c.beginPath(); c.arc(mx, my, R1 + 30, Math.PI, 0); c.closePath(); c.fill();
    PULT.forEach((p, i) => {
      const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
      c.fillStyle = p.farbe; c.beginPath(); c.arc(mx, my, R1, a0 + 0.02, a1 - 0.02); c.arc(mx, my, R0, a1 - 0.02, a0 + 0.02, true); c.closePath(); c.fill();
      const am = (a0 + a1) / 2, tx = mx + Math.cos(am) * (R1 - 80), ty = my + Math.sin(am) * (R1 - 80);
      c.font = '54px system-ui'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText(p.sy, tx, ty + 10);
      schrift(c, 22, 900, '#10131f'); c.textAlign = 'center'; c.fillText(p.t, mx + Math.cos(am) * (R1 - 150), my + Math.sin(am) * (R1 - 150) + 8);
      const n = mein[p.id] || 0;
      if (n) { c.fillStyle = '#10131f'; c.beginPath(); c.arc(mx + Math.cos(am) * (R0 + 48), my + Math.sin(am) * (R0 + 48), 30, 0, Math.PI * 2); c.fill(); schrift(c, 26, 900, '#ffd166'); c.textAlign = 'center'; c.fillText('🪙' + n, mx + Math.cos(am) * (R0 + 48), my + Math.sin(am) * (R0 + 48) + 9); }
      c.textAlign = 'left';
    });
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(mx, my, R0 - 20, Math.PI, 0); c.closePath(); c.fill();
    schrift(c, 22, 900, '#4a5068'); c.textAlign = 'center'; c.fillText('🪙 = meine Münzen', mx, my - 60); c.fillText('in der Pult-Wette', mx, my - 30); c.textAlign = 'left';
    let y = my + 80;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L, y + 34, B, 32, 2) + 16; });
    const p1 = (T().pult || {}).erg;
    if (p1 && p1.weg) { schrift(c, 17, 900, '#8a90a2'); c.fillText('ABSCHAFFEN WOLLTE ICH', L, y); schrift(c, 24, 800, '#1d2233'); y = umbruch(c, P[p1.weg].t + ' – aber sein Job: ' + P[p1.weg].job, L, y + 34, B, 30, 2) + 16; }
    if (y < BLATT_H - 230) {
      schrift(c, 21, 900, '#7a5cff'); c.fillText('DIESE WOCHE', L, y + 10);
      schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Wenn ich „mir egal“ sage oder höre, frage ich mich einmal: Wer sitzt da gerade am Steuer?', L, y + 44, B - 140, 30, 2);
      c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L + B - 100, y + 16, 90, 70, 16); c.stroke();
    }
    fuss(c, 'Annexe Junglinster · REAL TALK · Kein Gefühl ist schlecht – jedes hat einen Job · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); const w = (T().wette || {}).erg; return ['MEIN STEUERPULT' + (R.spielerName ? ' · ' + R.spielerName : ''), w ? 'Meine Münzen: ' + PULT.filter((p) => w.mein[p.id]).map((p) => p.t + ' ' + w.mein[p.id]).join(', ') : '', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].filter(Boolean).join('\n').slice(0, 1200); }
  function eintragSichern() {
    const a = (T().pult || {}).erg, b = (T().egal || {}).erg, w = (T().wette || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const ANTW = { egal: '„Mir egal.“', bisschen: '„Ja. Ein bisschen.“', nichts: 'sagt nichts' };
    const lehrer = [
      ['Wer fährt?', a ? a.richtig + ' von 8 (' + a.punkte + ' Punkte)' : '–'],
      ['Abschaffen', a ? P[a.weg].t + ' → danach: ' + ({ ja: 'immer noch ja', nein: 'nein', weiss: 'weiß nicht' })[a.noch] : '–'],
      ['Noah', b ? b.ok + ' von 4 unter dem Egal gesehen · Controller: ' + P[b.jetzt].t + ' · Noah sagt: ' + ANTW[b.antwort] : '–'],
      ['Pult-Wette', w ? w.muenzen + ' von 6 richtig getippt · eigene Münzen: ' + PULT.filter((p) => w.mein[p.id]).map((p) => p.t + ' ' + w.mein[p.id]).join(', ') : '–'],
      ['Weit auseinander', w ? WETTE.find((x) => x.id === w.weit).t : '–'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((f) => f.zeigen).map((f) => [f.titel + ':', f.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🎛', kicker: 'REAL TALK #02 · Stunde 2 · Wer sitzt am Steuer?', titel: 'Wer fährt?', text: 'In deinem Kopf steht ein Steuerpult. Ein Gefühl fährt – und lenkt, was du hörst. Du probierst das Pult aus, schaust unter Noahs „mir egal“ und wettest mit der Klasse.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🛹 Brett „Lenkrad“ verdient' : 'alle drei = Brett „Lenkrad“'); } },
      teile: [
        { id: 'pult', t: 'Das Steuerpult', sy: '🎛', x: 'Ein Satz, sechs Fahrer. Dann: Wer fährt?', lauf: pult, marke: (e) => e.richtig + '/8' },
        { id: 'egal', t: 'Unter dem Egal', sy: '🔍', x: 'Noah sagt zu allem „mir egal“.', lauf: egal, marke: (e) => e.ok + '/4 gesehen' },
        { id: 'wette', t: 'Die Pult-Wette', sy: '🪙', x: 'Sechs Situationen. Wo landen die Münzen?', lauf: wette, marke: (e) => '🪙 ' + e.muenzen + '/6' },
      ],
      schluss: { sy: '📄', t: 'Mein Steuerpult', x: 'Vier kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
