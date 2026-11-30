// BUEHNE-3 „Keine Bühne“ – REAL TALK #06, Stunde 3 „Der Klassenchat in Zeitlupe“. Auftrag 29.11.2026.
// Die Stunde: Was hat das Publikum damit zu tun? Noah leitet einen Clip von Lea weiter – „nur einmal geklickt“. Spaß,
// Streit oder Mobbing (vier Merkmale). Warum viele nicht eingreifen. Der Klassenchat in Zeitlupe: Büroklammern bei Lea =
// Publikum; jedes 😂 und Weiterleiten legt eine dazu, jede Hilfe nimmt eine weg. Das Spiel macht daraus:
//   1 Noahs Klick – der Clip wandert. Ein Klick, zwei Gruppen. Was hat der Klick gemacht?
//   2 Spaß, Streit oder Mobbing? – vier Merkmale, fünf Szenen sortieren. Dazu: Warum greifen viele nicht ein?
//   3 Der Klassenchat in Zeitlupe – fünf Momente von Freitag bis Mittwoch. Du und vier andere legen eure Handlung.
//     Die Büroklammern zeigen, wie groß Leas Bühne wird. Dann: Mittwoch auf der Treppe.
// Fakt: Darley & Latané 1968 (Journal of Personality and Social Psychology) – allein halfen 85 %, mit vier anderen 31 %.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H, sortieren } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'BUEHNE-3';
export const SZENEN = [
  ['Zwei Freunde ziehen sich mit Spitznamen auf. Beide lachen.', 'spass'],
  ['Nach einem Foul beschimpfen sich zwei. Am nächsten Tag ist es vorbei.', 'streit'],
  ['Seit Wochen macht eine Gruppe Geräusche, sobald Elias etwas sagt.', 'mobbing'],
  ['Über Samuels Schuhe gibt es täglich einen Witz. Er lacht mit – und geht allein.', 'mobbing'],
  ['Lina und Finn streiten über das Plakat. Beide sind sauer.', 'streit'],
];
const MERKMALE = [['wiederholt', true], ['laut', false], ['absichtlich', true], ['mehrere gegen einen', true], ['wehrlos', true]];
export const HANDLUNG = [['lach', '😂 reagieren', 1], ['weiter', 'weiterleiten', 1], ['nichts', 'nichts tun', 0], ['privat', 'Lea privat: „Fand das nicht lustig. Alles ok?“', -1], ['loesch', 'in die Gruppe: „Lösch das.“', -1], ['erwachsen', 'einem Erwachsenen zeigen', -1]];
export const ZEIT = [
  { t: 'Fr 17:02', x: 'Der Clip von Lea ist im Klassenchat.', npc: ['lach', 'nichts', 'nichts', 'lach'] },
  { t: 'Fr 17:03', x: 'Drei 😂 darunter.', npc: ['lach', 'weiter', 'nichts', 'nichts'] },
  { t: 'Fr 17:10', x: 'Jemand: „Schickt das der 7b!“', npc: ['weiter', 'nichts', 'privat', 'nichts'] },
  { t: 'Mo', x: 'Lea fehlt in der Kantine.', npc: ['nichts', 'nichts', 'privat', 'nichts'], ohne: ['lach', 'weiter'] },
  { t: 'Mi', x: 'Lea sitzt allein auf der Treppe.', npc: ['nichts', 'privat', 'loesch', 'nichts'], ohne: ['lach', 'weiter'] },
];
const NPC = ['Tom', 'Malik', 'Chloé', 'Ben'];
const TREPPE = [['hin', 'hingehen: „Das mit dem Clip war mies. Tut mir leid.“', 'r'], ['setzen', 'sich still dazusetzen', 'r'], ['nichts', 'so tun, als wäre nichts', 'g']];
const FRAGEN_GRUPPE = ['Warum leiten Leute so etwas weiter – auch wenn sie es nicht gut finden?', 'Welche Karte würdest du am Freitag um 17:03 wirklich spielen?', 'Was kostet dich „Lösch das“ – und was bringt es Lea?'];

export function buehneSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };
  const klammern = (n) => '<div class="bn-lea"><div class="bn-leakarte">LEA</div><div class="bn-klammern">' + Array.from({ length: Math.max(0, n) }, (_, i) => '<span style="--i:' + i + '">📎</span>').join('') + '</div><b class="bn-zahl">Bühne: ' + n + '</b></div>';

  // ---------- Teil 1: Noahs Klick ----------
  async function klick() {
    R.hilfe('Lea hat eine Sprachnachricht geschickt. Jemand macht einen Clip daraus. Schau, was mit einem Klick passiert.');
    const el = R.seite('<span class="kr-kicker">Teil 1 · Noahs Klick</span><div class="gz-fall"><span class="sy">🎙</span><p data-vor>Lea schickt eine Sprachnachricht in den Klassenchat. Ihre Stimme zittert. Einer macht daraus einen Clip mit Quietschgeräuschen.</p></div>' +
      '<div class="bn-netz"><div class="bn-gruppe" data-g="klasse"><b>Klassenchat</b><small>24 Leute</small></div><div class="bn-gruppe zu" data-g="b7"><b>7b</b><small>26 Leute</small></div><div class="bn-gruppe zu" data-g="fuss"><b>Fußball-Gruppe</b><small>19 Leute</small></div></div>' +
      '<p class="kr-lead">Noah findet den Clip lustig. Er hat nichts gegen Lea. Er klickt nur einmal.</p><div class="kr-knoepfe"><button type="button" class="kr-btn" data-w="nicht">✋ Nicht weiterleiten</button><button type="button" class="kr-btn haupt" data-w="klick">↪️ Weiterleiten (wie Noah)</button></div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Was machst du mit dem Clip? Tipp „Nicht weiterleiten“ oder „Weiterleiten“ – dann schau, was Noahs Klick macht.' });
    const ich = (await R.warte(el, '[data-w="klick"], [data-w="nicht"]')).w;
    el.querySelectorAll('[data-w="klick"], [data-w="nicht"]').forEach((b) => { b.disabled = true; });
    if (ich === 'nicht') el.querySelector('.kr-lead').insertAdjacentHTML('afterend', '<div class="kr-hinweis gut">✋ Du leitest nicht weiter. Gut. Aber Noah klickt. Schau, was ein einziger Klick macht:</div>');
    for (const g of ['b7', 'fuss']) { await R.pause(500); el.querySelector('[data-g="' + g + '"]').classList.remove('zu'); el.querySelector('[data-g="' + g + '"]').classList.add('neu'); R.ton('klack'); }
    el.querySelector('.tk-rueck').innerHTML = '<div class="bn-zahlen"><b>24</b> → <b>69</b> Leute können den Clip jetzt sehen.</div>' +
      '<h3 class="kt-frage">Noah hat „nur einmal geklickt“. Was hat der Klick gemacht?</h3><div class="kr-raster bn-was"><button type="button" class="kr-wahl" data-w="publikum"><b>Zwei Gruppen mehr lachen über Lea.</b></button><button type="button" class="kr-wahl" data-w="nichts"><b>Nichts. War ja nur ein Klick.</b></button></div><div class="bn-wrueck"></div>';
    R.aufgabe('Was hat Noahs Klick gemacht? Tipp deine Antwort.');
    const w = (await R.warte(el, '.bn-was [data-w]')).w;
    el.querySelectorAll('.bn-was .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'publikum' ? 'richtig' : b.dataset.w === w ? 'falsch' : 'aus'); });
    el.querySelector('.bn-wrueck').innerHTML = '<div class="kr-hinweis ' + (w === 'publikum' ? 'gut' : 'schlecht') + '">' + (w === 'publikum' ? '✓ ' : '') + 'Noahs Klick hat dem Clip <b>45 Zuschauer mehr</b> gegeben. Am Montag sitzt Lea nicht in der Kantine. <b>Wer mobbt, braucht Publikum. Lachen, liken, weiterleiten – das ist der Applaus.</b></div>';
    R.ton(w === 'publikum' ? 'pling' : 'falsch');
    await weiter(el, 'Weiter ➜');
    return { was: w };
  }

  // ---------- Teil 2: Spaß, Streit oder Mobbing? ----------
  async function merkmale() {
    R.hilfe('Erst findest du die vier Merkmale von Mobbing. Dann sortierst du fünf Szenen: Spaß, Streit oder Mobbing.');
    const el = R.seite('<span class="kr-kicker">Teil 2 · Die vier Merkmale</span><h2 class="kr-h2">Was gehört zu Mobbing?</h2><p class="kr-lead">Tipp die <b>vier</b> Merkmale an. Eins gehört nicht dazu.</p>' +
      '<div class="kr-chips bn-merk">' + MERKMALE.map(([t], i) => '<button type="button" class="kr-chip" data-k="' + i + '">' + esc(t) + '</button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="check">Prüfen ✓</button></div>', { schmal: true, aufgabe: 'Tipp die vier Merkmale von Mobbing an. Dann tipp „Prüfen“.' });
    el.querySelector('.bn-merk').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) { b.classList.toggle('an'); R.ton('klick'); } });
    await R.warte(el, '[data-w="check"]');
    let merk = 0;
    el.querySelectorAll('.bn-merk [data-k]').forEach((b) => { const soll = MERKMALE[+b.dataset.k][1], an = b.classList.contains('an'); b.disabled = true; b.classList.add(an ? (soll ? 'richtig' : 'falsch') : (soll ? 'auch' : 'aus')); if (an === soll) merk++; });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (merk === 5 ? 'gut' : '') + '">Mobbing ist <b>wiederholt</b>, <b>absichtlich</b>, <b>mehrere gegen einen</b> (oder Stärkere gegen Schwächere) – und die Person ist <b>wehrlos</b>: Sie kann sich allein nicht wehren. „Laut“ gehört nicht dazu. Mobbing kann ganz leise sein.</div>';
    R.ton(merk === 5 ? 'pling' : 'klick');
    await weiter(el, 'Szenen sortieren ➜');
    await R.einmal('sortspass', { emoji: '🗂', titel: 'Spaß, Streit oder Mobbing?', punkte: ['Fünf Szenen. Tipp eine Szene an, dann die Kiste: Spaß, Streit oder Mobbing.', 'Spaß: Beide lachen und beide können aufhören.', 'Streit: Zwei sind gleich stark und sauer – dann ist es vorbei.', 'Mobbing: die vier Merkmale.'] });
    const werte = {};
    const el2 = R.seite('<span class="kr-kicker">Teil 2 · Spaß, Streit oder Mobbing?</span>' +
      '<div class="kr-eimer-reihe bn-drei"><div class="kr-eimer" data-eimer="spass"><h4>😄 Spaß</h4><div class="kr-stapel"></div></div><div class="kr-eimer" data-eimer="streit"><h4>⚡ Streit</h4><div class="kr-stapel"></div></div><div class="kr-eimer" data-eimer="mobbing"><h4>🎯 Mobbing</h4><div class="kr-stapel"></div></div></div>' +
      '<div class="kr-stapel" data-start>' + SZENEN.map(([t], i) => '<button type="button" class="kr-ding" data-ding="' + i + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="pruefen" disabled>Prüfen</button></div>', { schmal: true, aufgabe: 'Tipp eine Szene an, dann die Kiste. Wenn alle fünf liegen: „Prüfen“.' });
    sortieren(el2, { werte, aenderung: () => { const p = el2.querySelector('[data-w="pruefen"]'); if (p) p.disabled = SZENEN.some((_, i) => !werte[i]); } });
    await R.warte(el2, '[data-w="pruefen"]');
    let sort = 0;
    el2.querySelectorAll('.kr-ding').forEach((b) => { const i = +b.dataset.ding, ok = werte[i] === SZENEN[i][1]; if (ok) sort++; b.classList.add(ok ? 'richtig' : 'falsch'); b.disabled = true; });
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (sort >= 4 ? 'gut' : '') + '"><b>' + sort + ' von 5.</b> Die schwerste Szene: Samuel lacht mit – <b>und geht allein.</b> Mitlachen heißt nicht, dass es Spaß ist. Spaß ist es, wenn beide lachen und beide aufhören können.</div>' +
      '<h3 class="kt-frage">Viele sehen Mobbing und tun nichts. Warum?</h3><div class="kr-raster bn-warum"><button type="button" class="kr-wahl" data-w="anderer"><b>Jeder denkt: Ein anderer macht schon was.</b></button><button type="button" class="kr-wahl" data-w="egal"><b>Es ist ihnen egal.</b></button></div><div class="bn-wrueck"></div>';
    el2.querySelector('.tk-knoepfe').innerHTML = '';
    R.aufgabe('Warum tun viele nichts? Tipp deine Antwort.'); R.ton(sort >= 4 ? 'pling' : 'klick');
    el2.querySelector('.bn-warum').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const warum = (await R.warte(el2, '.bn-warum [data-w]')).w;
    el2.querySelectorAll('.bn-warum .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'anderer' ? 'richtig' : b.dataset.w === warum ? 'auch' : 'aus'); });
    el2.querySelector('.bn-wrueck').innerHTML = '<div class="kr-hinweis">Den meisten ist es nicht egal. <b>Jeder wartet auf den Ersten.</b> Je mehr zuschauen, desto weniger fühlt sich einer zuständig.</div>' +
      R.fakt('In einem Versuch hörten Studierende über eine Sprechanlage, wie jemand einen Anfall bekam. Wer dachte, allein zu sein, holte fast immer Hilfe: 85 % schon während des Anfalls. Wer dachte, vier andere hören mit, half nur zu 31 %.', 'Darley & Latané, 1968, Journal of Personality and Social Psychology');
    R.ton('klack');
    el2.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies den Fakt. Dann tipp „Weiter“.');
    await R.warte(el2, '[data-w="ok"]');
    return { merk, sort, warum };
  }

  // ---------- Teil 3: Der Klassenchat in Zeitlupe ----------
  async function zeitlupe() {
    R.hilfe('Fünf Momente von Freitag bis Mittwoch. Tipp jedes Mal, was du machst. Die Büroklammern zeigen, wie groß die Bühne gegen Lea ist: 😂 und Weiterleiten legen eine dazu, jede Hilfe nimmt eine weg.');
    await R.einmal('klammern', { emoji: '📎', titel: 'Der Klassenchat in Zeitlupe', punkte: ['Bei Lea liegen Büroklammern. Sie zeigen, wie groß die Bühne gegen Lea ist.', 'Am Anfang sind es 10.', 'Fünf Momente. Du wählst, was du machst. Tom, Malik, Chloé und Ben wählen auch.', '😂 und Weiterleiten: +1. Jede Hilfe: −1. Nichts tun: bleibt gleich.', 'Es gibt keine Heldenkarte. Die kleinste Hilfe nimmt auch eine Büroklammer weg.'] });
    let n = 10; const meine = [];
    for (let i = 0; i < ZEIT.length; i++) {
      const z = ZEIT[i];
      const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 3 · Der Klassenchat in Zeitlupe · ' + (i + 1) + ' von 5</span><span class="qz-punkte">📎 ' + n + '</span></div>' +
        '<div class="bn-zeit"><b>' + esc(z.t) + '</b><p>' + esc(z.x) + '</p></div>' + klammern(n) +
        '<h3 class="kt-frage">Was machst du – wirklich?</h3><div class="kr-raster bn-hand">' + HANDLUNG.filter(([w]) => !(z.ohne || []).includes(w)).map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + esc(t) + '</b></button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Was machst du an dieser Stelle wirklich? Tipp eine Handlung. Niemand aus der Klasse sieht deine Wahl – die Lehrperson sieht nur, wie viele Büroklammern am Ende übrig sind.' });
      const w = (await R.warte(el, '.bn-hand [data-w]')).w;
      el.querySelectorAll('.bn-hand .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === w); });
      const alle = [w, ...z.npc], delta = alle.reduce((s, x) => s + HANDLUNG.find((h) => h[0] === x)[2], 0);
      const vor = n; n = Math.max(0, n + delta);
      el.querySelector('.tk-rueck').innerHTML = '<div class="bn-aufgedeckt">' + [['du', w], ...NPC.map((p, j) => [p, z.npc[j]])].map(([p, x]) => { const h = HANDLUNG.find((q) => q[0] === x); return '<div class="' + (h[2] > 0 ? 'plus' : h[2] < 0 ? 'minus' : '') + (p === 'du' ? ' du' : '') + '"><small>' + esc(p) + '</small><b>' + esc(h[1].split(':')[0]) + '</b><em>' + (h[2] > 0 ? '+1' : h[2] < 0 ? '−1' : '±0') + '</em></div>'; }).join('') + '</div>' +
        '<div class="kr-hinweis ' + (delta < 0 ? 'gut' : delta > 0 ? 'schlecht' : '') + '">📎 ' + vor + ' → <b>' + n + '</b>. ' + (delta < 0 ? 'Die Bühne wird kleiner.' : delta > 0 ? 'Die Bühne wird größer.' : 'Die Bühne bleibt gleich groß.') + '</div>';
      el.querySelector('.bn-lea').outerHTML = klammern(n);
      el.querySelector('.qz-punkte').textContent = '📎 ' + n;
      R.ton(delta < 0 ? 'pling' : delta > 0 ? 'klack' : 'klick');
      await weiter(el, i < 4 ? 'Nächster Moment ➜' : 'Weiter ➜', 'Schau, was die anderen gemacht haben. Dann tipp „' + (i < 4 ? 'Nächster Moment' : 'Weiter') + '“.');
      meine.push(w);
    }
    const el = R.seite('<span class="kr-kicker">Teil 3 · Mittwoch auf der Treppe</span>' + klammern(n) + '<div class="gz-fall"><span class="sy">🪜</span><p data-vor>Noah sieht Lea auf der Treppe, allein, mit dem Brot in der Hand. Er hat nur einmal geklickt.</p></div>' +
      '<h3 class="kt-frage">Was kann Noah jetzt noch tun?</h3><div class="kr-raster bn-treppe">' + TREPPE.map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><b>' + esc(t) + '</b></button>').join('') + '</div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Was kann Noah jetzt noch tun? Tipp deine Antwort.' });
    const t = (await R.warte(el, '.bn-treppe [data-w]')).w, art = TREPPE.find((x) => x[0] === t)[2];
    el.querySelectorAll('.bn-treppe .kr-wahl').forEach((b) => { const a = TREPPE.find((x) => x[0] === b.dataset.w)[2]; b.disabled = true; b.classList.add(a === 'r' ? (b.dataset.w === t ? 'richtig' : 'auch') : b.dataset.w === t ? 'falsch' : 'aus'); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (art === 'r' ? 'gut' : 'schlecht') + '">' + (art === 'r' ? '✓ <b>Es ist nie zu spät.</b> Ein Satz oder ein Platz neben ihr nimmt Lea ein Stück Bühne weg.' : 'So tun, als wäre nichts – dann bleibt Lea allein auf der Treppe. <b>Es ist nie zu spät</b> für einen Satz.') + '</div>' +
      '<p class="kr-leise">Wenn so etwas bei dir passiert: Sag es einer Person, der du vertraust. Online: BEE SECURE Helpline 8002 1234. Kinder- und Jugendtelefon 116 111.</p>';
    R.ton(art === 'r' ? 'melodie2' : 'falsch');
    await weiter(el, 'Weiter ➜');
    return { ende: n, meine, hilfe: meine.filter((w) => HANDLUNG.find((h) => h[0] === w)[2] < 0).length, plus: meine.filter((w) => HANDLUNG.find((h) => h[0] === w)[2] > 0).length, treppe: t, fr1703: meine[1] };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const k = (T().klick || {}).erg, m = (T().merkmale || {}).erg, z = (T().zeitlupe || {}).erg;
    return [
      { t: '📎 Bühne kleiner', ja: !!z && z.ende < 10 && !z.plus, x: z ? 'am Ende ' + z.ende + ' Büroklammern (Start 10)' : '' },
      { t: '🔍 Mobbing erkannt', ja: !!m && m.sort >= 4 && m.merk >= 4 && !!k && k.was === 'publikum', x: m ? m.sort + ' von 5 Szenen' : '' },
      { t: '🤝 Kleinste Hilfe', ja: !!z && z.hilfe >= 2 && z.treppe !== 'nichts', x: z ? z.hilfe + '× geholfen' : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Keine Bühne', titel: 'Zum Schluss', a, fragen: [
      { id: 'weiter', titel: 'Ist Weiterleiten „etwas machen“?', art: 'chips', optionen: [{ w: 'ja', t: 'ja' }, { w: 'nein', t: 'nein' }, { w: 'kommt', t: 'kommt darauf an' }] },
      { id: 'klein', titel: 'Die kleinste Hilfe, die ich wirklich machen würde:', art: 'chips', optionen: HANDLUNG.filter((h) => h[2] < 0).map(([w, t]) => ({ w, t })) },
      { id: 'woche', titel: 'Was könntest du diese Woche tun?', art: 'chips', optionen: [{ w: 'gruessen', t: 'jemanden grüßen' }, { w: 'platz', t: 'einen Platz frei machen' }, { w: 'nachricht', t: 'eine Nachricht schreiben' }, { w: 'noch', t: 'noch nichts' }], privat: true },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Keine Bühne', datei: 'Keine-Buehne', qrText: qrText(), text: 'Jeder Klick macht die Bühne größer oder kleiner.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'weiter', titel: 'Weiterleiten ist „etwas machen“', wert: ok(a.weiter) ? ({ ja: 'ja', nein: 'nein', kommt: 'kommt darauf an' })[a.weiter] : '' },
      { id: 'klein', titel: 'Meine kleinste Hilfe', wert: ok(a.klein) ? (HANDLUNG.find((h) => h[0] === a.klein) || [, a.klein])[1] : '' },
      { id: 'woche', titel: 'Diese Woche', wert: ok(a.woche) ? ({ gruessen: 'jemanden grüßen', platz: 'einen Platz frei machen', nachricht: 'eine Nachricht schreiben', noch: 'noch nichts' })[a.woche] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Keine Bühne', unter: 'REAL TALK #06 · Stunde 3 · Der Klassenchat in Zeitlupe', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#c39bff', a2: '#7cc7ff' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    schrift(c, 18, 900, '#8a90a2'); c.fillText('MOBBING HAT VIER MERKMALE', L0, y); y += 20;
    const w4 = (B - 36) / 4;
    [['🔁', 'wiederholt'], ['🎯', 'absichtlich'], ['👥', 'mehrere gegen einen'], ['🛡', 'wehrlos']].forEach(([sy, t], i) => { const xx = L0 + i * (w4 + 12); c.fillStyle = '#f1ecff'; rund(c, xx, y, w4, 130, 18); c.fill(); c.font = '44px system-ui'; c.fillText(sy, xx + 16, y + 58); schrift(c, 21, 900, '#1d2233'); umbruch(c, t, xx + 16, y + 96, w4 - 28, 24, 2); });
    y += 170;
    const z = (T().zeitlupe || {}).erg;
    c.fillStyle = '#1d2233'; rund(c, L0, y, B, 240, 24); c.fill();
    schrift(c, 22, 900, '#ffd166'); c.fillText('📎 DIE BÜHNE', L0 + 28, y + 50);
    schrift(c, 26, 800, '#ffffff'); umbruch(c, '😂 und Weiterleiten machen die Bühne größer. Jede Hilfe macht sie kleiner. Nichts tun lässt sie, wie sie ist.', L0 + 28, y + 96, B - 56, 34, 2);
    if (z) { schrift(c, 22, 800, 'rgba(255,255,255,.75)'); c.fillText('Im Spiel: von 10 auf ' + z.ende + ' Zuschauer.', L0 + 28, y + 196); }
    y += 290;
    schrift(c, 30, 1000, '#1d2233'); c.fillText('Es gibt keine Heldenkarte.', L0, y); y += 40;
    schrift(c, 22, 700, '#4a5068'); y = umbruch(c, 'Die kleinste Hilfe – eine Nachricht, ein Platz, ein Satz – nimmt auch eine Büroklammer weg. Hilfe holen ist kein Petzen: Petzen will schaden, Hilfe will schützen.', L0, y, B, 30, 3) + 24;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 34, B, 32, 2) + 14; });
    y = Math.max(y + 10, BLATT_H - 280);
    c.fillStyle = '#e8f2ff'; rund(c, L0, y, B, 110, 20); c.fill();
    schrift(c, 19, 900, '#2a4f8a'); c.fillText('WENN ES DICH ODER JEMANDEN TRIFFT', L0 + 24, y + 40);
    schrift(c, 21, 700, '#1d2233'); c.fillText('BEE SECURE Helpline 8002 1234 · Kinder- und Jugendtelefon 116 111', L0 + 24, y + 78);
    fuss(c, 'Annexe Junglinster · REAL TALK #06 · Kein Publikum, keine Bühne · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['KEINE BÜHNE' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Mobbing: wiederholt, absichtlich, mehrere gegen einen, wehrlos.', 'Jeder Klick macht die Bühne größer oder kleiner. Die kleinste Hilfe zählt.', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert), 'Hilfe: BEE SECURE 8002 1234 · 116 111'].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const k = (T().klick || {}).erg, m = (T().merkmale || {}).erg, z = (T().zeitlupe || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Noahs Klick', k ? (k.was === 'publikum' ? 'erkannt: mehr Publikum' : 'meinte: nichts') : '–'],
      ['Merkmal-Karten (4 echte, 1 falsche)', m ? m.merk + ' von 5 richtig eingeordnet' : '–'],
      ['Spaß/Streit/Mobbing', m ? m.sort + ' von 5 Szenen' : '–'],
      ['Klassenchat (Büroklammern)', z ? '10 → ' + z.ende + ' (die einzelnen Wahlen bleiben privat)' : '–'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🎭', kicker: 'REAL TALK #06 · Stunde 3 · Was hat das Publikum damit zu tun?', titel: 'Keine Bühne', text: 'Ein Klick, zwei Gruppen. Du erkennst Mobbing an vier Merkmalen und spielst den Klassenchat in Zeitlupe: Mit jeder Entscheidung wird Leas Bühne größer – oder kleiner.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🎭 Bandana „Vorhang“ verdient' : 'alle drei = Bandana „Vorhang“'); } },
      teile: [
        { id: 'klick', t: 'Noahs Klick', sy: '↪️', x: '„Nur einmal geklickt.“ Was macht der Klick?', lauf: klick, marke: (e) => (e.was === 'publikum' ? '✓' : '✗') },
        { id: 'merkmale', t: 'Spaß, Streit oder Mobbing?', sy: '🔍', x: 'Vier Merkmale, fünf Szenen.', lauf: merkmale, marke: (e) => e.sort + '/5' },
        { id: 'zeitlupe', t: 'Der Klassenchat in Zeitlupe', sy: '📎', x: 'Fünf Momente. Wie groß wird Leas Bühne?', lauf: zeitlupe, marke: (e) => '📎 ' + e.ende },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
