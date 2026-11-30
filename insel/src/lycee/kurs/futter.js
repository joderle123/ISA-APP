// FUTTER-2 „Treibstoff“ – REAL TALK #08, Stunde 2. Auftrag 29.11.2026.
// Die Stunde: Was hat dein Tank mit deiner Laune zu tun? Yusuf in der Turnhalle: kein Frühstück, zwei Energy-Drinks,
// Chips, um 14:50 ein Rempler – und er brüllt. Hunger macht gereizt, zehn Minuten Bewegung reichen, Trinken zählt mit.
// Der 10-Minuten-Test. Das Rucksack-Rennen mit Leer-Machern und Ladern. Mini-Schritt eine Stunde vorher. Das Spiel:
//   1 Yusufs Tank – vier Uhrzeiten: Wie voll ist sein Tank? Wo kippt es? Hat die Sportlehrerin recht?
//   2 Der Treppen-Test – Akku vorher, eine Minute echte Bewegung, Akku nachher.
//   3 Das Rucksack-Rennen – sechs Leer-Macher im Rucksack. Lauf 1, dann für jedes Buch einen Lader, der wirklich geht. Lauf 2.
// Fakten: Thayer 1987 (Journal of Personality and Social Psychology) – zehn Minuten zügig gehen geben mehr Energie als ein
// Schokoriegel. Armstrong et al. 2012 (Journal of Nutrition) – schon wenig zu trinken drückt Laune und Konzentration.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'FUTTER-2';
const schnell = () => (typeof window !== 'undefined' && window.__kursSchnell ? 0.08 : 1);
export const YUSUF = [
  { u: '7:20', t: 'verschlafen, kein Frühstück, ein Energy-Drink an der Haltestelle', ok: ['halb'], auch: ['leer'] },
  { u: '10:00', t: 'Pause: noch ein Energy-Drink', ok: ['leer'], auch: ['halb'] },
  { u: '12:30', t: 'mittags eine Tüte Chips', ok: ['leer'], auch: [] },
  { u: '14:50', t: 'Sport. Noah rempelt ihn an. Yusuf brüllt.', ok: ['leer'], auch: [] },
];
export const LEER = [
  { id: 'frueh', t: 'kein Frühstück', passt: ['brot', 'apfel', 'nuesse', 'warm'] },
  { id: 'energy', t: 'zwei Energy-Drinks', passt: ['brunnen', 'flasche'] },
  { id: 'durst', t: 'den ganzen Vormittag nichts getrunken', passt: ['brunnen', 'flasche'] },
  { id: 'chips', t: 'mittags nur Chips', passt: ['warm', 'apfel', 'nuesse', 'brot'] },
  { id: 'handy', t: 'bis 1 Uhr am Handy', passt: ['flur', 'licht'] },
  { id: 'sitzen', t: 'den ganzen Tag gesessen', passt: ['treppe', 'luft'] },
];
export const LADER = [['brunnen', 'Wasser aus dem Trinkbrunnen'], ['brot', 'das Pausenbrot wirklich essen'], ['apfel', 'ein Apfel'], ['warm', 'etwas Warmes in der Kantine'], ['nuesse', 'eine Handvoll Nüsse'], ['treppe', '10 Minuten Treppe oder Hof'], ['flur', 'Handy um 22 Uhr in den Flur'], ['luft', 'in der Pause raus an die Luft'], ['licht', 'Licht früher aus'], ['flasche', 'eine Flasche Wasser im Rucksack']];
const FRAGEN_GRUPPE = ['Wann seid ihr am schnellsten gereizt – mit Hunger, müde oder nach zu viel Handy?', 'Was ist euer schnellster Akku-Lader in der Pause?', 'Welcher Lader geht bei euch wirklich – auch an einem schlechten Tag?'];

export function futterSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const weiter = async (el, t, aufgabe) => { el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + t + '</button>'; R.aufgabe(aufgabe || 'Lies das. Dann tipp „' + t.replace(/[➜]/g, '').trim() + '“.'); el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await R.warte(el, '[data-w="ok"]'); };

  // ---------- Teil 1: Yusufs Tank ----------
  async function tank() {
    R.hilfe('Yusufs Tag in vier Uhrzeiten. Tipp bei jeder: Wie voll ist sein Tank – leer, halb oder voll?');
    await R.einmal('tank', { emoji: '⛽', titel: 'Yusufs Tank', punkte: ['Yusuf hat einen schlechten Tag. Du siehst vier Uhrzeiten.', 'Tipp bei jeder: Wie voll ist Yusufs Tank? Leer, halb oder voll.', 'Energy-Drinks und Chips: Füllen die wirklich?'] });
    const erg = [];
    const el = R.seite('<span class="kr-kicker">Teil 1 · Yusufs Tank</span><div class="fu-tag">' + YUSUF.map((y, i) => '<div class="fu-zeit" data-i="' + i + '"><b>' + y.u + '</b><p>' + esc(y.t) + '</p><div class="fu-wahl">' + [['leer', '🪫'], ['halb', '🔋½'], ['voll', '🔋']].map(([w, sy]) => '<button type="button" class="kr-chip" data-v="' + w + '">' + sy + ' ' + w + '</button>').join('') + '</div></div>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="check" disabled>Prüfen ✓</button></div>', { schmal: true, aufgabe: 'Tipp bei allen vier Uhrzeiten: leer, halb oder voll. Dann „Prüfen“.' });
    const wahl = {};
    el.querySelector('.fu-tag').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b || b.disabled) return; const z = b.closest('.fu-zeit'); z.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('an', x === b)); wahl[z.dataset.i] = b.dataset.v; R.ton('klick'); el.querySelector('[data-w="check"]').disabled = Object.keys(wahl).length < 4; });
    await R.warte(el, '[data-w="check"]');
    let richtig = 0;
    YUSUF.forEach((y, i) => { const w = wahl[i], ok = y.ok.includes(w), auch = y.auch.includes(w); if (ok || auch) richtig++; const z = el.querySelector('.fu-zeit[data-i="' + i + '"]'); z.querySelectorAll('[data-v]').forEach((b) => { b.disabled = true; b.classList.add(y.ok.includes(b.dataset.v) ? 'richtig' : b.dataset.v === w ? (auch ? 'auch' : 'falsch') : 'aus'); }); erg.push(w); });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (richtig >= 3 ? 'gut' : '') + '"><b>' + richtig + ' von 4.</b> Energy-Drinks und Chips geben kurz Schwung – <b>aber sie füllen den Tank nicht.</b> Um 14:50 ist Yusuf leer. Dann reicht ein Rempler.</div>' +
      '<h3 class="kt-frage">Die Sportlehrerin sagt: „Du hast ein Problem mit deiner Art.“ Stimmt das?</h3><div class="kr-raster fu-art"><button type="button" class="kr-wahl" data-w="nicht"><b>Nicht ganz. Gebrüllt hat Yusuf – aber mit leerem Tank kippt man viel schneller.</b></button><button type="button" class="kr-wahl" data-w="ja"><b>Ja.</b></button></div><div class="fu-arueck"></div>';
    el.querySelector('.tk-knoepfe').innerHTML = '';
    R.ton(richtig >= 3 ? 'pling' : 'klack'); R.aufgabe('Hat die Sportlehrerin recht? Tipp deine Antwort.');
    const art = (await R.warte(el, '.fu-art [data-w]')).w;
    el.querySelectorAll('.fu-art .kr-wahl').forEach((b) => { b.disabled = true; b.classList.add(b.dataset.w === 'nicht' ? 'richtig' : b.dataset.w === art ? 'falsch' : 'aus'); });
    el.querySelector('.fu-arueck').innerHTML = '<div class="kr-hinweis ' + (art === 'nicht' ? 'gut' : '') + '">' + (art === 'nicht' ? '✓ ' : '') + 'Yusuf ist verantwortlich für sein Brüllen. Aber <b>ein leerer Tank macht gereizt</b> – das ist Körper, nicht Charakter. Und: <b>Trinken zählt mit.</b></div>' +
      R.fakt('In einem Versuch tranken junge Frauen etwas weniger, als sie brauchten. Schon dann hatten sie schlechtere Laune, mehr Kopfweh und konnten sich schlechter konzentrieren.', 'Armstrong et al., 2012, Journal of Nutrition');
    R.ton('melodie2');
    await weiter(el, 'Weiter ➜');
    return { richtig, art, wahl: erg };
  }

  // ---------- Teil 2: Der Treppen-Test ----------
  async function treppe() {
    R.hilfe('Erst schiebst du: Wie voll ist dein Akku? Dann bewegst du dich eine Minute lang in echt – Treppe, Raum oder auf der Stelle. Dann nochmal schieben.');
    await R.einmal('treppe', { emoji: '🚶', titel: 'Der Treppen-Test', punkte: ['Prüf selbst: Reichen ein paar Minuten Bewegung?', 'Erst: Wie voll ist dein Akku gerade? Nur für dich.', 'Dann: eine Minute echte Bewegung. Wenn du kannst, steh dabei auf – oder geh wirklich eine Treppe.', 'Danach schiebst du nochmal.'] });
    const el = R.seite('<span class="kr-kicker">Teil 2 · Der Treppen-Test · vorher</span><h3 class="kt-frage">Wie voll ist dein Akku gerade? 🔒 nur für dich</h3><div class="fu-regler"><input type="range" min="0" max="10" value="5" data-r="vor"><b>5</b></div>' +
      '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="los">Zur Treppe ➜</button></div>', { schmal: true, aufgabe: 'Schieb den Regler: Wie voll ist dein Akku gerade? Dann tipp „Zur Treppe“.' });
    const r1 = el.querySelector('[data-r]'); r1.addEventListener('input', () => { r1.nextElementSibling.textContent = r1.value; });
    await R.warte(el, '[data-w="los"]');
    const vor = +r1.value;
    // echte Bewegung statt Tippen: eine Minute, dann wieder schieben
    const BEWEGUNG = [['treppe', '🪜', 'Eine Treppe hoch und runter'], ['gehen', '🚶', 'Zügig durch den Raum gehen'], ['platz', '🏃', 'Auf der Stelle laufen + 10 Hampelmänner']];
    const el2 = R.seite('<span class="kr-kicker">Teil 2 · Der Treppen-Test · eine Minute</span><h2 class="kr-h2" data-vor>Steh auf. Eine Minute Bewegung – in echt.</h2>' +
      '<div class="kr-raster fu-bew">' + BEWEGUNG.map(([w, sy, t]) => '<button type="button" class="kr-wahl" data-a="' + w + '"><span class="sy">' + sy + '</span><b>' + t + '</b></button>').join('') + '</div>' +
      '<div class="fu-treppe" hidden><div class="fu-figur">🧍</div><div class="an-timer fu-uhr"><i></i><b>60</b></div></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Wähl, was du machst. Dann beweg dich eine Minute lang – das Spiel zählt mit.' });
    const echt = (await R.warte(el2, '.fu-bew [data-a]')).knopf.dataset.a;
    el2.querySelectorAll('.fu-bew .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.a === echt); });
    el2.querySelector('.fu-treppe').hidden = false; R.aufgabe('Los! Beweg dich. Nach einer Minute geht es weiter.'); R.ton('trommel');
    const dauer = 60000 * schnell(), bar = el2.querySelector('.fu-uhr i'), zahl = el2.querySelector('.fu-uhr b'), fig = el2.querySelector('.fu-figur');
    bar.style.transition = 'width ' + (dauer / 1000) + 's linear'; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '0%'; }));
    let rest = 60; const iv = setInterval(() => { rest = Math.max(0, rest - 1); zahl.textContent = rest; fig.style.setProperty('--h', (60 - rest) / 60); fig.textContent = rest % 2 ? '🚶' : '🏃'; }, dauer / 60);
    await R.pause(dauer); clearInterval(iv);
    el2.querySelector('.tk-rueck').innerHTML = '<h3 class="kt-frage">Und jetzt? Wie voll ist dein Akku?</h3><div class="fu-regler"><input type="range" min="0" max="10" value="' + vor + '" data-r="nach"><b>' + vor + '</b></div>';
    el2.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Vergleichen ➜</button>';
    R.ton('melodie2'); R.aufgabe('Schieb den Regler: Wie voll ist dein Akku jetzt? Dann tipp „Vergleichen“.');
    const r2 = el2.querySelector('[data-r="nach"]'); r2.addEventListener('input', () => { r2.nextElementSibling.textContent = r2.value; });
    await R.warte(el2, '[data-w="ok"]');
    const nach = +r2.value;
    const el3 = R.seite('<span class="kr-kicker">Teil 2 · Der Treppen-Test · Ergebnis</span><div class="fu-vgl"><div><small>vorher</small><b>' + vor + '</b></div><span>➜</span><div><small>nachher</small><b>' + nach + '</b></div></div>' +
      '<p class="kr-lead">' + (nach > vor ? 'Dein Akku ist gestiegen. ' : nach === vor ? 'Gleich geblieben – auch das ist ein Ergebnis. ' : 'Gesunken – auch das kommt vor. ') + 'Im Versuch waren es zehn Minuten – du hattest nur eine. Bei vielen steigt der Akku trotzdem schon ein bisschen. <b>Zehn Minuten reichen.</b></p>' +
      R.fakt('In einem Versuch gingen Leute zehn Minuten zügig – an anderen Tagen aßen sie stattdessen einen Schokoriegel. Nach dem Gehen fühlten sie sich bis zu zwei Stunden lang energiegeladener und weniger angespannt. Nach dem Riegel fühlten sie sich eine Stunde später müder.', 'Thayer, 1987, Journal of Personality and Social Psychology') +
      '<div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Vergleich vorher und nachher. Dann tipp „Weiter“.' });
    R.ton('pling');
    await R.warte(el3, '[data-w="ok"]');
    return { vor, nach, echt };
  }

  // ---------- Teil 3: Das Rucksack-Rennen ----------
  async function lauf(nr, buecher) {
    const el = R.seite('<div class="qz-kopf"><span class="kr-kicker">Teil 3 · Rucksack-Rennen · Lauf ' + nr + '</span><span class="qz-punkte fu-uhr">0,0 s</span></div>' +
      '<div class="fu-bahn"><div class="fu-renner"><span>🏃</span><em>🎒' + (buecher ? ' ' + '📕'.repeat(buecher) : '') + '</em></div><div class="fu-ziel">🏁</div></div>' +
      '<p class="kr-leise" style="text-align:center">' + (buecher ? 'Im Rucksack: ' + buecher + ' Bücher. Jedes macht dich langsamer.' : 'Der Rucksack ist leer.') + '</p>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt fu-schritt" data-w="schritt">🏃 Schritt! (schnell tippen)</button></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp so schnell du kannst auf „Schritt!“, bis du am Ziel bist.' });
    const renner = el.querySelector('.fu-renner'), uhr = el.querySelector('.fu-uhr');
    let pos = 0, t0 = 0; const schritt = 100 / (12 + buecher * 4);
    const iv = setInterval(() => { if (t0) uhr.textContent = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ',') + ' s'; }, 100);
    await new Promise((ok) => { el.querySelector('[data-w="schritt"]').addEventListener('click', () => { if (!t0) t0 = performance.now(); pos = Math.min(100, pos + schritt); renner.style.left = 'calc(' + pos + '% - ' + (pos / 100 * 60) + 'px)'; R.ton('klick'); if (pos >= 100) ok(); }); });
    clearInterval(iv);
    const sek = Math.round((performance.now() - t0) / 100) / 10;
    uhr.textContent = String(sek).replace('.', ',') + ' s';
    el.querySelector('[data-w="schritt"]').disabled = true;
    R.ton('melodie2');
    return { el, sek, taps: Math.ceil(100 / schritt) };
  }
  async function rucksack() {
    R.hilfe('Im Rucksack liegen sechs Leer-Macher. Du rennst einmal. Dann suchst du für jedes Buch einen Lader, der an einem Schultag wirklich geht. Dann rennst du nochmal.');
    await R.einmal('rucksack', { emoji: '🎒', titel: 'Das Rucksack-Rennen', punkte: ['Im Rucksack liegen sechs Bücher. Jedes ist ein Leer-Macher – zum Beispiel „kein Frühstück“.', 'Lauf 1: Tipp so schnell du kannst auf „Schritt!“. Mit sechs Büchern dauert es.', 'Dann suchst du für jedes Buch einen Lader, der um diese Uhrzeit wirklich geht. Dann kommt das Buch raus.', 'Lauf 2: gegen deine eigene Zeit.'] });
    const l1 = await lauf(1, 6);
    l1.el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis">⏱ Lauf 1: <b>' + String(l1.sek).replace('.', ',') + ' s</b> mit sechs Büchern.</div>';
    await weiter(l1.el, 'Bücher rausholen ➜');
    const raus = {}; let fehl = 0;
    const el = R.seite('<span class="kr-kicker">Teil 3 · Lader suchen</span><p class="kr-lead">Tipp ein Buch an. Dann einen Lader, der <b>um diese Uhrzeit wirklich geht – mit dem, was du an einem Schultag hast.</b></p>' +
      '<div class="fu-buecher">' + LEER.map((l) => '<button type="button" class="fu-buch" data-l="' + l.id + '">📕 ' + esc(l.t) + '</button>').join('') + '</div>' +
      '<div class="kr-chips fu-lader">' + LADER.map(([w, t]) => '<button type="button" class="kr-chip" data-la="' + w + '">⚡ ' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="fu-info"></div><div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok" disabled>Lauf 2 ➜</button></div>', { schmal: true, aufgabe: 'Tipp ein Buch und dann einen passenden Lader. Für alle sechs Bücher. Dann „Lauf 2“.' });
    let aktiv = null;
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-l]'), la = e.target.closest('[data-la]');
      if (b && !b.disabled) { aktiv = b.dataset.l; el.querySelectorAll('[data-l]').forEach((x) => x.classList.toggle('an', x === b)); R.ton('klick'); el.querySelector('.fu-info').innerHTML = ''; return; }
      if (la) {
        if (!aktiv) { R.meldung('Tipp zuerst ein Buch an.'); return; }
        const l = LEER.find((x) => x.id === aktiv), ok = l.passt.includes(la.dataset.la);
        if (ok) { raus[aktiv] = la.dataset.la; const bb = el.querySelector('[data-l="' + aktiv + '"]'); bb.disabled = true; bb.classList.remove('an'); bb.classList.add('raus'); bb.textContent = '✓ ' + l.t + ' → ' + LADER.find((x) => x[0] === la.dataset.la)[1]; R.ton('pling'); el.querySelector('.fu-info').innerHTML = '<div class="kr-hinweis gut">✓ Buch raus!</div>'; aktiv = null; }
        else { fehl++; R.ton('falsch'); el.querySelector('.fu-info').innerHTML = '<div class="kr-hinweis schlecht">Passt nicht ganz zu „' + esc(l.t) + '“. Was füllt genau diese Lücke?</div>'; }
        el.querySelector('[data-w="ok"]').disabled = Object.keys(raus).length < 6;
      }
    });
    await R.warte(el, '[data-w="ok"]');
    const l2 = await lauf(2, 6 - Object.keys(raus).length);
    const schneller = l2.sek < l1.sek;
    l2.el.querySelector('.tk-rueck').innerHTML = '<div class="fu-vgl"><div><small>Lauf 1 · voll</small><b>' + String(l1.sek).replace('.', ',') + ' s</b></div><span>➜</span><div><small>Lauf 2 · leer</small><b>' + String(l2.sek).replace('.', ',') + ' s</b></div></div>' +
      '<div class="kr-hinweis ' + (schneller ? 'gut' : '') + '">' + (schneller ? '✓ Ohne die Leer-Macher bist du viel schneller. ' : '') + 'Kein Lader ist ein Wundermittel. Aber jeder nimmt ein Buch aus dem Rucksack. <b>Die Lader, die du wirklich hast, zählen.</b></div>';
    await weiter(l2.el, 'Weiter ➜');
    return { lauf1: l1.sek, lauf2: l2.sek, raus: Object.keys(raus).length, fehl, lader: Object.values(raus) };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const t = (T().tank || {}).erg, tr = (T().treppe || {}).erg, r = (T().rucksack || {}).erg;
    return [
      { t: '⛽ Tank gelesen', ja: !!t && t.richtig >= 3 && t.art === 'nicht', x: t ? t.richtig + ' von 4 Uhrzeiten' : '' },
      { t: '🚶 Treppen-Test', ja: !!tr, x: tr ? 'Akku ' + tr.vor + ' → ' + tr.nach : '' },
      { t: '🎒 Rucksack leer', ja: !!r && r.raus === 6 && r.fehl <= 2, x: r ? r.raus + ' von 6 Büchern raus' : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: {} };
    await fragenSeite(R, { kicker: 'Treibstoff', titel: 'Zum Schluss', a, fragen: [
      { id: 'leer', titel: 'Was ist bei dir an einem schlechten Tag am ehesten leer?', art: 'chips', optionen: ['Schlaf', 'Essen', 'Trinken', 'Bewegung', 'Pause', 'jemand zum Reden'].map((t) => ({ w: t, t })), privat: true },
      { id: 'lader', titel: 'Mein Lader, der wirklich geht:', art: 'chips', optionen: LADER.map(([w, t]) => ({ w, t })) },
      { id: 'pruefen', titel: 'Bevor du das nächste Mal streitest: Was prüfst du zuerst?', art: 'chips', optionen: [{ w: 'tank', t: 'meinen Tank: gegessen, getrunken, geschlafen?' }, { w: 'anderer', t: 'ob der andere angefangen hat' }] },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Treibstoff', datei: 'Treibstoff', qrText: qrText(), text: 'Was deinen Tank leert – und was ihn wirklich füllt.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'leer', titel: 'An schlechten Tagen leer', wert: ok(a.leer) ? a.leer : '' },
      { id: 'lader', titel: 'Mein Lader', wert: ok(a.lader) ? (LADER.find((x) => x[0] === a.lader) || [, a.lader])[1] : '' },
      { id: 'pruefen', titel: 'Vor einem Streit prüfe ich', wert: ok(a.pruefen) ? ({ tank: 'meinen Tank', anderer: 'ob der andere angefangen hat' })[a.pruefen] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Treibstoff', unter: 'REAL TALK #08 · Stunde 2 · Essen, Trinken, Bewegen', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#7dffb0', a2: '#ffd166' });
    const L0 = 70, B = BLATT_B - 140;
    let y = 250;
    const w3 = (B - 40) / 3;
    [['🍞', 'HUNGER', 'macht gereizt. Das ist Körper, nicht Charakter.'], ['💧', 'TRINKEN', 'zählt mit. Wenig trinken drückt die Laune.'], ['🚶', 'ZEHN MINUTEN', 'zügig gehen reichen für mehr Energie.']].forEach(([sy, t, tx], i) => { const xx = L0 + i * (w3 + 20); c.fillStyle = ['#fff3d6', '#e8f2ff', '#e8f7ef'][i]; rund(c, xx, y, w3, 210, 22); c.fill(); c.font = '54px system-ui'; c.fillText(sy, xx + 20, y + 70); schrift(c, 24, 1000, '#1d2233'); c.fillText(t, xx + 20, y + 118); schrift(c, 19, 700, '#4a5068'); umbruch(c, tx, xx + 20, y + 150, w3 - 40, 24, 2); });
    y += 260;
    schrift(c, 18, 900, '#8a90a2'); c.fillText('LEER-MACHER  →  LADER, DIE WIRKLICH GEHEN', L0, y); y += 20;
    const r = (T().rucksack || {}).erg;
    LEER.forEach((l, i) => { const la = r && r.lader[i] ? LADER.find((x) => x[0] === r.lader[i]) : LADER.find((x) => x[0] === l.passt[0]); const yy = y + i * 54; c.fillStyle = '#fdecea'; rund(c, L0, yy, B / 2 - 20, 44, 12); c.fill(); c.fillStyle = '#e8f7ef'; rund(c, L0 + B / 2 + 20, yy, B / 2 - 20, 44, 12); c.fill(); schrift(c, 19, 800, '#1d2233'); c.fillText(l.t, L0 + 14, yy + 29); c.fillText(LADER.find((x) => x[0] === l.passt[0]) && la ? la[1] : '', L0 + B / 2 + 34, yy + 29); schrift(c, 22, 900, '#1d2233'); c.fillText('→', L0 + B / 2 - 8, yy + 30); });
    y += 6 * 54 + 30;
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 26, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 34, B, 32, 2) + 14; });
    if (y < BLATT_H - 220) {
      schrift(c, 21, 900, '#e0603a'); c.fillText('MEIN MINI-SCHRITT – VIER TAGE', L0, y + 20);
      schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Eine Stunde, bevor es bei mir oft kippt, esse oder trinke ich etwas – oder gehe zehn Minuten.', L0, y + 54, B, 30, 2);
      [0, 1, 2, 3].forEach((i) => { c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L0 + i * 120, y + 110, 100, 64, 14); c.stroke(); schrift(c, 20, 900, '#1d2233'); c.fillText(String(i + 1), L0 + i * 120 + 42, y + 150); });
    }
    fuss(c, 'Annexe Junglinster · REAL TALK #08 · Treibstoff · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); return ['TREIBSTOFF' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Hunger macht gereizt · Trinken zählt mit · zehn Minuten Bewegung reichen.', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const t = (T().tank || {}).erg, tr = (T().treppe || {}).erg, r = (T().rucksack || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Yusufs Tank', t ? t.richtig + ' von 4 · Sportlehrerin hat recht? ' + (t.art === 'nicht' ? 'nicht ganz' : 'ja') : '–'],
      ['Treppen-Test', tr ? 'Akku ' + tr.vor + ' → ' + tr.nach + (tr.echt ? ' (echte Treppe)' : '') : '–'],
      ['Rucksack-Rennen', r ? 'Lauf 1 ' + r.lauf1 + ' s → Lauf 2 ' + r.lauf2 + ' s' : '–'],
      ['Lader gefunden', r ? r.raus + ' von 6 · ' + r.fehl + '× daneben' : '–'],
      ['Mein Lader', ((liste.find((x) => x.id === 'lader') || {}).zeigen && liste.find((x) => x.id === 'lader').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function start() {
    return ablauf(R, stand, {
      hero: { emoji: '⛽', kicker: 'REAL TALK #08 · Stunde 2 · Was hat dein Tank mit deiner Laune zu tun?', titel: 'Treibstoff', text: 'Yusuf brüllt um 14:50 – und es hat mit seinem Frühstück zu tun. Du liest seinen Tank, machst den Treppen-Test und rennst mit einem Rucksack voller Leer-Macher.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🎒 Sportrucksack mit Flasche verdient' : 'alle drei = Sportrucksack mit Flasche'); } },
      teile: [
        { id: 'tank', t: 'Yusufs Tank', sy: '⛽', x: 'Vier Uhrzeiten. Wo kippt es?', lauf: tank, marke: (e) => e.richtig + '/4' },
        { id: 'treppe', t: 'Der Treppen-Test', sy: '🚶', x: 'Akku vorher, eine Minute Bewegung, Akku nachher.', lauf: treppe, marke: (e) => e.vor + ' → ' + e.nach },
        { id: 'rucksack', t: 'Das Rucksack-Rennen', sy: '🎒', x: 'Sechs Leer-Macher – und Lader, die wirklich gehen.', lauf: rucksack, marke: (e) => e.lauf1 + ' → ' + e.lauf2 + ' s' },
      ],
      schluss: { sy: '📄', t: 'Mein Blatt', x: 'Drei kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf: start, eintragSichern };
}
