// LEISE-4 „Laut oder leise“ – REAL TALK #01, Stunde 2 (Alle kommen zu Wort). Auftrag 29.11.2026.
// Die Stunde zeigt: Wenn nur die Lauten reden, gehen Ideen verloren. Das Spiel lässt es erleben und üben:
//   1 Die Ideen-Runde – erst laut (du kommst kaum dazwischen, die Ideen der Leisen bleiben Gedankenblasen), dann still
//     schreiben (du tippst selbst). Am Ende stehen beide Zahlen nebeneinander.
//   2 Du leitest – vier Leute, ein Plakat bis morgen. Sami will ein Video. Amira weiß, warum das nicht klappt, sagt es aber
//     nicht. Mit den richtigen Zügen (Stille-Runde, Reihum, gezielt fragen) kommt ihr Einwand rechtzeitig.
//   3 Mythos oder Fakt? – sechs Sätze über Laute und Leise, im Quiz-Tempo, mit Quellen.
// Danach: „Mein Laut-leise-Profil“ zum Drucken.
import { esc, NEIN, beantwortet, blattAuto, blattZeigen } from './rahmen.js';
import { ablauf, fragenSeite, karteZeigen, quiz } from './bausteine.js';

const CODE = 'LEISE-4';
const LAUT = [
  { wer: 'Sami', t: 'Papierflieger!' }, { wer: 'Ben', t: 'Kugel und werfen!' }, { wer: 'Sami', t: 'Fächer! Nein, Flieger mit Turbo!' },
  { wer: 'Ben', t: 'Zettel schreiben!' }, { wer: 'Sami', t: 'Hut! Ein Hut!' }, { wer: 'Ben', t: 'Ins Gesicht kleben 😂' },
  { wer: 'Sami', t: 'Noch ein Flieger, aber größer!' }, { wer: 'Ben', t: 'Schiff!' },
];
const LEISE_GEDANKEN = [
  { wer: 'Amira', t: 'Origami-Kranich' }, { wer: 'Noah', t: 'Daumenkino' }, { wer: 'Amira', t: 'Schablone zum Sprühen' },
  { wer: 'Noah', t: 'Labyrinth zeichnen' }, { wer: 'Amira', t: 'Briefumschlag falten' }, { wer: 'Noah', t: 'Papier-Brücke' },
  { wer: 'Lea', t: 'Pappmaché-Maske' }, { wer: 'Lea', t: 'Lesezeichen' },
];
const STILL = { Sami: ['Flieger', 'Hut', 'Fächer', 'Kugel'], Ben: ['Schiff', 'Zettel', 'Konfetti'], Amira: ['Kranich', 'Schablone', 'Umschlag', 'Pop-up-Karte', 'Blume'], Noah: ['Daumenkino', 'Labyrinth', 'Brücke', 'Würfel'], Lea: ['Maske', 'Lesezeichen', 'Fensterbild'] };
const MYTHEN = [
  { t: 'Leise Leute sind schüchtern.', antworten: ['Mythos', 'Fakt'], richtig: 0, fakt: 'Leise heißt oft: Kraft tanken in Ruhe. Schüchtern heißt: Angst vor Bewertung. Das ist nicht dasselbe – es gibt auch schüchterne Laute.', quelle: 'Persönlichkeitspsychologie (Introversion ≠ Schüchternheit), z. B. Cheek & Buss 1981' },
  { t: 'Man ist entweder laut oder leise.', antworten: ['Mythos', 'Fakt'], richtig: 0, fakt: 'Die meisten Menschen liegen irgendwo in der Mitte – je nach Lage mal lauter, mal leiser.', quelle: 'Big-Five-Forschung: Extraversion ist normalverteilt' },
  { t: 'Wer in einer Gruppe am meisten redet, wird eher als Anführer gesehen – auch wenn die Ideen nicht besser sind.', antworten: ['Mythos', 'Fakt'], richtig: 1, fakt: 'Genau so: Redezeit wird mit Können verwechselt. Darum gehen gute leise Ideen unter.', quelle: 'MacLaren u. a. 2020, The Leadership Quarterly („babble hypothesis“)' },
  { t: 'Wenn alle erst still aufschreiben, kommen meist mehr Ideen zusammen als beim lauten Durcheinander.', antworten: ['Mythos', 'Fakt'], richtig: 1, fakt: 'Beim Reden muss man warten, bis man dran ist – und vergisst dabei die eigene Idee.', quelle: 'Diehl & Stroebe 1987, Journal of Personality and Social Psychology (Produktionsblockade)' },
  { t: 'Leise Leute sind schlechtere Chefs.', antworten: ['Mythos', 'Fakt'], richtig: 0, fakt: 'Mit Teams, die selbst Ideen einbringen, sind ruhigere Chefs oft sogar erfolgreicher – weil sie zuhören.', quelle: 'Grant, Gino & Hofmann 2011, Academy of Management Journal' },
  { t: 'Laute Leute sind im Schnitt etwas öfter gut gelaunt.', antworten: ['Mythos', 'Fakt'], richtig: 1, fakt: 'Im Schnitt ja, ein kleiner Unterschied. Das sagt nichts darüber, wer wertvoller ist.', quelle: 'Lucas & Fujita 2000, Journal of Personality and Social Psychology (Meta-Analyse)' },
];
const LINIEN = [['laut', 'leise'], ['rede gern', 'höre gern zu'], ['probiere sofort', 'schaue erst zu'], ['gern unter Leuten', 'gern für mich']];
const FRAGEN_GRUPPE = ['Von wem kam bei euch zuletzt die Idee, die ihr wirklich umgesetzt habt?', 'Was hätte die Gruppe tun können, damit Amira früher etwas sagt?', 'Was können die Lauten in eurer Gruppe richtig gut – und was die Leisen?'];

export function leiseSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};

  // ---------- Teil 1: Die Ideen-Runde ----------
  async function ideen() {
    R.hilfe('Runde A: Alle rufen durcheinander. Tipp „Ich!“, wenn gerade eine Lücke ist – sonst geht deine Idee unter. Runde B: Alle schreiben still. Tipp so viele Ideen ein, wie dir einfallen.');
    await karteZeigen(R, { kicker: 'Teil 1 · Die Ideen-Runde', titel: 'Was kann man alles mit einem Blatt Papier machen?', emoji: '📄', text: 'Runde A: laut. Alle rufen durcheinander – 40 Sekunden. Willst du eine Idee sagen, tipp „Ich!“ in einer Lücke. Runde B: still. Alle schreiben für sich.' });
    // Runde A
    const el = R.seite('<span class="kr-kicker">Runde A · laut</span><div class="id-uhr"><i></i></div><div class="id-raum"><div class="id-laut"></div><div class="id-gedanken"><small>Gedanken, die keiner hört</small></div></div>' +
      '<div class="id-unten"><span class="id-zahl">gesagt: <b>0</b></span><button type="button" class="kr-btn haupt id-ich" data-ich>🙋 Ich!</button></div><div class="tk-rueck"></div>', { schmal: true, aufgabe: 'Alle rufen durcheinander. Tipp „Ich!“, wenn gerade niemand redet – sonst geht deine Idee unter.' });
    const gesagt = [], ich = [];
    const meineIdeen = ['Origami-Frosch', 'Einkaufsliste', 'Notizblock'];
    let letzt = 0, versuche = 0, aus = false;
    const laut = el.querySelector('.id-laut'), ged = el.querySelector('.id-gedanken');
    const blase = (ziel, wer, t, art = '') => { ziel.insertAdjacentHTML('beforeend', '<div class="id-b ' + art + '"><b>' + esc(wer) + '</b> ' + esc(t) + '</div>'); ziel.scrollTop = ziel.scrollHeight; };
    const uhr = el.querySelector('.id-uhr i'); uhr.style.transition = 'width 40s linear'; requestAnimationFrame(() => requestAnimationFrame(() => { uhr.style.width = '0%'; }));
    const uhren = [];
    LAUT.forEach((x, i) => uhren.push(setTimeout(() => { if (aus) return; blase(laut, x.wer, x.t); gesagt.push(x); letzt = performance.now(); R.ton('klick'); el.querySelector('.id-zahl b').textContent = String(gesagt.length + ich.length); }, 1200 + i * 4600 + Math.random() * 900)));
    LAUT.forEach((x, i) => uhren.push(setTimeout(() => { if (aus) return; blase(laut, x.wer, ['Genau!', 'Und noch …', 'Wartet, wartet!', 'Haha, ja!'][i % 4]); letzt = performance.now(); }, 3300 + i * 4600 + Math.random() * 700)));
    LEISE_GEDANKEN.forEach((x, i) => uhren.push(setTimeout(() => { if (!aus) blase(ged, x.wer, x.t, 'denkt'); }, 2500 + i * 4500)));
    el.querySelector('[data-ich]').addEventListener('click', () => {
      if (aus) return;
      versuche++;
      if (performance.now() - letzt > 1500 && ich.length < meineIdeen.length) { const t = meineIdeen[ich.length]; ich.push(t); blase(laut, 'Du', t, 'ich'); R.ton('pling'); el.querySelector('.id-zahl b').textContent = String(gesagt.length + ich.length); letzt = performance.now(); }
      else { R.ton('falsch'); R.meldung('Sami redet schon wieder. Keine Lücke.'); }
    });
    await R.pause(40000);
    aus = true; uhren.forEach(clearTimeout); el.querySelector('[data-ich]').disabled = true;
    const sprecher = new Set(gesagt.map((x) => x.wer)); if (ich.length) sprecher.add('du');
    const a = { ideen: gesagt.length + ich.length, leute: sprecher.size, meine: ich.length, versuche };
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis">⏱ <b>Zeit um.</b> ' + a.ideen + ' Ideen von ' + a.leute + ' Leuten. Und ' + LEISE_GEDANKEN.length + ' Ideen sind nur Gedanken geblieben.</div><div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Runde B: still ➜</button></div>';
    await R.warte(el, '[data-w="ok"]');
    // Runde B
    const el2 = R.seite('<span class="kr-kicker">Runde B · still</span><div class="id-uhr"><i></i></div><h2 class="kr-h2" data-vor>Was kann man mit einem Blatt Papier machen? Schreib still.</h2>' +
      '<div class="id-eingabe"><input type="text" maxlength="40" placeholder="Deine Idee …" class="kr-feld id-feld" style="min-height:56px"><button type="button" class="kr-btn haupt" data-plus>+</button></div><div class="id-meine"></div>' +
      '<div class="tk-rueck"></div>', { schmal: true, aufgabe: 'Schreib still deine Ideen: Was kann man mit einem Blatt Papier machen? Nach jeder Idee „+“. Du hast 60 Sekunden.' });
    const uhr2 = el2.querySelector('.id-uhr i'); uhr2.style.transition = 'width 60s linear'; requestAnimationFrame(() => requestAnimationFrame(() => { uhr2.style.width = '0%'; }));
    const still = [];
    const feldEl = el2.querySelector('.id-feld');
    const dazu = () => { const t = feldEl.value.trim(); if (!t) return; still.push(t); feldEl.value = ''; el2.querySelector('.id-meine').insertAdjacentHTML('beforeend', '<span class="kr-chip an">' + esc(t) + '</span>'); R.ton('pling'); feldEl.focus(); };
    el2.querySelector('[data-plus]').addEventListener('click', dazu);
    feldEl.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); dazu(); } });
    setTimeout(() => { try { feldEl.focus(); } catch (e) { /* egal */ } }, 100);
    const weiter = R.warte(el2, '[data-w="fertig"]');
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-knoepfe"><button type="button" class="kr-btn" data-w="fertig">Fertig – mir fällt nichts mehr ein</button></div>';
    await Promise.race([weiter, R.pause(60000)]);
    const andere = Object.values(STILL).reduce((s, l) => s + l.length, 0);
    const b = { ideen: andere + still.length, leute: Object.keys(STILL).length + (still.length ? 1 : 0), meine: still.length, texte: still };
    const max = Math.max(a.ideen, b.ideen);
    const el3 = R.seite('<span class="kr-kicker">Teil 1 · Laut gegen still</span><h2 class="kr-h2">Zwei Runden, gleiche Leute</h2>' +
      '<div class="id-balken"><div><b>A · laut</b><div class="id-bar" style="--w:' + (a.ideen / max * 100) + '%"><span>' + a.ideen + ' Ideen · ' + a.leute + ' Leute</span></div></div>' +
      '<div><b>B · still</b><div class="id-bar still" style="--w:' + (b.ideen / max * 100) + '%"><span>' + b.ideen + ' Ideen · ' + b.leute + ' Leute</span></div></div></div>' +
      '<div class="kr-hinweis">In Runde B kamen auch Amira, Noah und Lea vor – mit Ideen wie Kranich, Daumenkino, Pappmaché.</div>' +
      '<div class="kr-hinweis ' + (b.meine > a.meine ? 'gut' : '') + '">🧪 <b>Dein eigenes Ergebnis:</b> ' + a.meine + (a.meine === 1 ? ' Idee laut, ' : ' Ideen laut, ') + b.meine + ' still. ' + (b.meine > a.meine ? 'Bei dir hat die Stille geholfen.' : b.meine === a.meine ? 'Bei dir kein Unterschied.' : 'Bei dir war laut besser. Auch das gibt es – manche denken beim Reden.') + '</div>' +
      R.fakt('Wenn alle erst still aufschreiben, kommen meist mehr Ideen zusammen. Beim Reden muss man warten – und vergisst dabei die eigene Idee.', 'Diehl & Stroebe 1987, Journal of Personality and Social Psychology') +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Vergleich die beiden Runden: Wie viele Ideen – von wie vielen Leuten? Dann „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el3, '[data-w="ok"]');
    return { a, b };
  }

  // ---------- Teil 2: Du leitest ----------
  // Zustand: Redezeit je Person, Samis Laune, Amiras Bereitschaft, ob ihr Einwand gesagt wurde. Acht Züge bis zur Entscheidung.
  async function leiten() {
    R.hilfe('Du leitest die Gruppe. Jeder Zug ist eine Moderations-Aktion. Ziel: Amira sagt rechtzeitig, was sie denkt – und Sami wird dabei nicht vorgeführt. Tipp: Leise brauchen oft erst Zeit, dann eine Frage.');
    await karteZeigen(R, { kicker: 'Teil 2 · Du leitest', titel: 'Ein Plakat bis morgen.', emoji: '🎙️', text: 'Vier Leute: Sami, Ben, Amira, Noah. Sami ruft sofort: „Wir drehen ein Video!“ Amira denkt: „Ein Video bis morgen? Das schaffen wir nie.“ Sie sagt es nicht. Du hast acht Züge, dann wird entschieden.' });
    await R.einmal('leiten', { emoji: '🎙️', titel: 'Du leitest die Gruppe', punkte: ['Oben siehst du, wer wie viel redet – und wie Sami gelaunt ist.', 'Jeder Tipp auf eine Aktion ist ein Zug. Du hast 8 Züge.', 'Leise Leute brauchen oft erst Zeit – dann eine Frage.', 'Wenn du so weit bist: „Abstimmen“.'] });
    const L = { rede: { Sami: 3, Ben: 1, Amira: 0, Noah: 0 }, laune: 3, bereit: 0, noahBereit: 0, einwand: false, noahIdee: false, zug: 0, stoppt: 0, log: [] };
    const AKT = [
      { id: 'still', sy: '🤫', t: 'Zwei Minuten still: Jeder schreibt auf, was für und gegen den Plan spricht.' },
      { id: 'reihum', sy: '🔄', t: 'Reihum: Jede Person sagt einen Satz.' },
      { id: 'amira', sy: '🙋', t: '„Amira, was denkst du?“' },
      { id: 'stopp', sy: '✋', t: '„Danke, Sami. Kurz Stopp – wer noch?“' },
      { id: 'zusammen', sy: '📝', t: '„Bisher haben wir …“ (zusammenfassen)' },
      { id: 'abstimmen', sy: '🗳', t: 'Abstimmen. Jetzt entscheiden.' },
    ];
    const el = R.seite('<span class="kr-kicker">Teil 2 · Du leitest</span><div class="ld-tisch"></div><div class="ld-chat"></div><h3 class="kt-frage ld-zug"></h3><div class="kr-raster zwei ld-akt">' + AKT.map((a) => '<button type="button" class="kr-wahl" data-w="' + a.id + '"><span class="sy">' + a.sy + '</span><b>' + esc(a.t) + '</b></button>').join('') + '</div><div class="tk-rueck"></div>', { schmal: true });
    R.aufgabe('Du leitest. Tipp in jedem Zug eine Aktion. Ziel: Amira und Noah sagen, was sie denken – bevor abgestimmt wird. Und Sami soll nicht sauer werden.');
    const chat = el.querySelector('.ld-chat');
    const sag = (wer, t, art = '') => { chat.insertAdjacentHTML('beforeend', '<div class="kt-blase ' + art + '"><b>' + esc(wer) + '</b><p>' + esc(t) + '</p></div>'); chat.scrollTop = chat.scrollHeight; };
    const tisch = () => {
      const sum = Object.values(L.rede).reduce((s, v) => s + v, 0) || 1;
      el.querySelector('.ld-tisch').innerHTML = Object.entries(L.rede).map(([n, v]) => '<div class="ld-p"><span>' + ({ Sami: '🗣️', Ben: '🧢', Amira: '✏️', Noah: '🎧' })[n] + '</span><b>' + n + '</b><i><em style="width:' + Math.round(v / sum * 100) + '%"></em></i><small>' + Math.round(v / sum * 100) + ' %</small></div>').join('') +
        '<div class="ld-p laune"><span>' + ['😠', '😕', '🙂', '😄'][Math.max(0, Math.min(3, Math.round(L.laune)))] + '</span><b>Samis Laune</b></div>';
      el.querySelector('.ld-zug').textContent = 'Zug ' + Math.min(L.zug + 1, 8) + ' von 8 – was machst du?';
    };
    sag('Sami', 'Wir drehen ein Video! Ich hab schon die Idee, wir brauchen nur …'); sag('Ben', 'Ja, Video ist cool.'); sag('Amira', '(denkt) Ein Video bis morgen? Das schaffen wir nie.', 'denkt');
    tisch();
    let entschieden = null;
    while (L.zug < 8 && !entschieden) {
      const { w } = await R.warte(el, '.ld-akt [data-w]');
      L.zug++; L.log.push(w);
      let rueck = '';
      if (w === 'still') { L.bereit += 2; L.noahBereit += 2; sag('—', 'Zwei Minuten Stille. Alle schreiben.', 'tut'); sag('Amira', '(schreibt) Video bis morgen: kein Schnitt, keine Musik, keine Zeit.', 'denkt'); rueck = 'Stille hilft den Leisen: Erst denken, dann reden.'; }
      else if (w === 'reihum') { L.bereit += 1; L.noahBereit += 1; L.rede.Ben++; L.rede.Noah++; L.rede.Amira++; L.rede.Sami++; sag('Ben', 'Video.'); sag('Noah', 'Vielleicht beides? Plakat und ein kurzes Foto?'); L.noahIdee = true; sag('Amira', L.bereit >= 2 ? 'Ich glaub, das Video wird zu viel bis morgen.' : 'Äh … passt.'); if (L.bereit >= 2) L.einwand = true; sag('Sami', 'Video!!'); rueck = 'Reihum: jeder kommt einmal dran – auch Noah hat eine Idee.'; }
      else if (w === 'amira') { L.rede.Amira++; if (L.bereit >= 2) { L.einwand = true; sag('Amira', 'Ehrlich? Ein Video bis morgen schaffen wir nie. Kein Schnitt, keine Musik. Ein Plakat mit einem QR-Code zu einem kurzen Clip – das geht.'); rueck = '🎯 Jetzt war sie bereit. Ihr Einwand ist auf dem Tisch.'; } else { L.bereit = Math.max(0, L.bereit - 1); sag('Amira', 'Äh … weiß nicht. Passt schon.'); rueck = 'Vor allen, ohne Vorlauf – das macht Druck. Leise brauchen oft erst Zeit.'; } }
      else if (w === 'stopp') { L.stoppt++; if (L.stoppt > 2) { L.laune -= 2; sag('Sami', 'Darf ich jetzt gar nichts mehr sagen, oder was?'); rueck = 'Zu oft gestoppt – Sami fühlt sich vorgeführt.'; } else { L.laune -= 0.5; sag('Sami', 'Okay, okay.'); rueck = 'Freundlich gestoppt. Platz für andere.'; } }
      else if (w === 'zusammen') { L.rede.Ben++; sag('Du', 'Bisher haben wir: Sami will ein Video, Ben findet es cool' + (L.noahIdee ? ', Noah sagt: beides' : '') + (L.einwand ? ', Amira sagt: bis morgen zu viel.' : '.')); sag('Ben', L.einwand ? 'Stimmt, bis morgen ist knapp.' : 'Also Video.'); rueck = 'Zusammenfassen zeigt, was schon gesagt wurde – und was fehlt.'; }
      else if (w === 'abstimmen') { entschieden = L.einwand ? 'plakat' : 'video'; }
      if (w !== 'stopp' && w !== 'abstimmen' && L.zug % 2 === 0) { L.rede.Sami += L.stoppt ? 1 : 2; sag('Sami', ['Und mit Drohne! Haha.', 'Ich kenn eine App, die macht das automatisch!', 'Video wird mega.'][L.zug % 3]); }
      L.laune = Math.min(3, L.laune + (w === 'zusammen' ? 0.5 : 0));
      el.querySelector('.tk-rueck').innerHTML = rueck ? '<div class="kr-hinweis">' + rueck + '</div>' : '';
      tisch();
    }
    if (!entschieden) entschieden = L.einwand ? 'plakat' : 'video';
    el.querySelector('.ld-zug').textContent = 'Abgestimmt nach ' + L.zug + (L.zug === 1 ? ' Zug.' : ' Zügen.');
    const klappt = entschieden === 'plakat';
    const sum = Object.values(L.rede).reduce((s, v) => s + v, 0) || 1;
    const amiraAnteil = Math.round(L.rede.Amira / sum * 100), noahAnteil = Math.round(L.rede.Noah / sum * 100);
    el.querySelector('.ld-akt').innerHTML = '';
    el.querySelector('.tk-rueck').innerHTML = '<div class="kt-tom' + (klappt ? ' gut' : '') + '"><span>' + (klappt ? '🖼' : '📹') + '</span><p data-vor>' + (klappt ? 'Am nächsten Tag: Das Plakat hängt. Unten ein QR-Code zu einem 20-Sekunden-Clip, den Sami gedreht hat. Amira hat den Plan gerettet – und Sami hat sein Video.' : 'Am nächsten Tag: Das Video ist nicht fertig. Der Lehrer: „Amira, du musst mehr mitmachen.“ Dabei hatte sie es die ganze Zeit gewusst.') + '</p></div>' +
      '<div class="kr-hinweis">Amira hat ' + amiraAnteil + ' % der Zeit geredet, Noah ' + noahAnteil + ' %. Samis Laune: ' + ['😠', '😕', '🙂', '😄'][Math.max(0, Math.min(3, Math.round(L.laune)))] + '</div>' +
      (noahAnteil ? '' : '<div class="kr-hinweis schlecht">🎧 Noah kam gar nicht dran. Dabei hatte er auch eine Idee: „Vielleicht beides?“ Eine Runde reihum hätte ihn geholt.</div>') +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>';
    R.ton(klappt ? 'melodie2' : 'falsch');
    el.querySelector('.tk-rueck').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="ok"]');
    return { klappt, einwand: L.einwand, laune: Math.round(L.laune), amiraAnteil, noahAnteil, zuege: L.log };
  }

  // ---------- Teil 3: Mythos oder Fakt ----------
  const mythen = () => quiz(R, { kicker: 'Teil 3 · Mythos oder Fakt?', titel: 'Laut, leise – was stimmt?', intro: 'Sechs Sätze über Laute und Leise. Mythos oder Fakt?', fragen: MYTHEN, zeit: 15 });

  // ---------- Abschluss ----------
  function abzeichen() {
    const i = (T().ideen || {}).erg, l = (T().leiten || {}).erg, m = (T().mythen || {}).erg;
    return [
      { t: '💡 Still gedacht', ja: !!i && i.b.meine >= 2, x: i ? i.b.meine + ' eigene Ideen in der stillen Runde' : '' },
      { t: '🎙️ Alle gehört', ja: !!l && l.klappt && l.laune >= 1 && l.noahAnteil !== 0, x: l ? (l.klappt ? 'Amiras Einwand kam rechtzeitig' + (l.laune >= 1 ? '' : ', aber Sami war sauer') + (l.noahAnteil === 0 ? ', aber Noah kam nicht dran' : '') : 'Amira kam nicht zu Wort') : '' },
      { t: '🧠 Mythen-Jäger', ja: !!m && m.richtig >= 5, x: m ? m.richtig + ' von ' + m.von + ' richtig' : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    R.hilfe('Jetzt geht es um dich. Kein Richtig, kein Falsch. Bei jeder Frage geht „Möchte ich nicht sagen“.');
    const a = stand.check = stand.check || { __privat: { brauche: true } };
    const linie = (i) => ({ id: 'l' + i, titel: LINIEN[i][0] + ' ↔ ' + LINIEN[i][1], art: 'stufen', ohnePrivat: true, nein: false, optionen: [{ w: '1', t: '◀◀', s: LINIEN[i][0] }, { w: '2', t: '◀' }, { w: '3', t: '●', s: 'Mitte' }, { w: '4', t: '▶' }, { w: '5', t: '▶▶', s: LINIEN[i][1] }] });
    await fragenSeite(R, { kicker: 'Mein Laut-leise-Profil · 1 von 2', titel: 'Wo stehst du?', lead: 'Auf jeder Linie ein Tipp. Die Mitte ist erlaubt.', a, fragen: [
      '<div class="kr-zeile" style="margin-top:10px"><span class="kr-leise">Diese Linien aufs Blatt?</span>' + '<span class="kr-privat" data-privat="linien"><button type="button" data-p="0" class="' + ((a.__privat || {}).linien ? '' : 'an') + '">👥 für die Gruppe</button><button type="button" data-p="1" class="' + ((a.__privat || {}).linien ? 'an' : '') + '">🔒 nur für mich</button></span></div>',
      linie(0), linie(1), linie(2), linie(3),
      { id: 'gut', titel: 'Was können Leute deiner Seite richtig gut?', art: 'feld', platz: 'Zum Beispiel: zuhören, Ideen haben, andere mitreißen …' },
    ] });
    await fragenSeite(R, { kicker: 'Mein Laut-leise-Profil · 2 von 2', titel: 'Die andere Seite', a, fragen: [
      { id: 'oefter', titel: 'Was möchtest du öfter können?', art: 'chips', optionen: [{ w: 'sagen', t: 'öfter etwas sagen' }, { w: 'zuhoeren', t: 'öfter zuhören' }, { w: 'passt', t: 'passt so' }] },
      { id: 'wo', titel: 'Wo willst du das diese Woche ausprobieren?', art: 'chips', optionen: [{ w: 'schule', t: 'in der Schule' }, { w: 'freunde', t: 'bei Freunden' }, { w: 'verein', t: 'im Verein' }, { w: 'netz', t: 'im Netz' }] },
      { id: 'brauche', titel: 'Was brauchst du, damit du in einer Gruppe etwas sagst?', art: 'feld', platz: 'Zum Beispiel: kurz Zeit zum Nachdenken. Dass mich jemand fragt.' },
      { id: 'amira', titel: 'Morgen arbeitet die Gruppe wieder zusammen. Was sagt Amira diesmal?', art: 'feld', platz: 'Amira sagt: …' },
    ], knopf: 'Mein Laut-leise-Profil ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Mein Laut-leise-Profil', datei: 'Mein-Laut-leise-Profil', qrText: qrText(), text: 'Beide Seiten punkten. Dein Profil für die Gruppe.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  const OEFTER = { sagen: 'öfter etwas sagen', zuhoeren: 'öfter zuhören', passt: 'passt so' };
  const WO = { schule: 'in der Schule', freunde: 'bei Freunden', verein: 'im Verein', netz: 'im Netz' };
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const linien = LINIEN.map((l, i) => (a['l' + i] ? l[0] + '  ' + ['●○○○○', '○●○○○', '○○●○○', '○○○●○', '○○○○●'][+a['l' + i] - 1] + '  ' + l[1] : null)).filter(Boolean);
    const liste = [
      { id: 'linien', titel: 'Wo ich stehe', wert: linien },
      { id: 'gut', titel: 'Das kann meine Seite gut', wert: ok(a.gut) ? a.gut : '' },
      { id: 'oefter', titel: 'Öfter können möchte ich', wert: ok(a.oefter) ? OEFTER[a.oefter] : '' },
      { id: 'wo', titel: 'Ausprobieren will ich es', wert: ok(a.wo) ? WO[a.wo] : '' },
      { id: 'brauche', titel: 'Damit ich etwas sage, brauche ich', wert: ok(a.brauche) ? a.brauche : '' },
      { id: 'amira', titel: 'Amira sagt diesmal', wert: ok(a.amira) ? a.amira : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && (Array.isArray(f.wert) ? f.wert.length > 0 : !!f.wert) }));
    return { liste, privat: liste.filter((f) => !g(f.id) && (Array.isArray(f.wert) ? f.wert.length : f.wert)).length };
  }
  async function blattMalen() {
    const { liste } = felder(), F = Object.fromEntries(liste.map((f) => [f.id, f]));
    const z = (f) => (f.zeigen ? f : { ...f, wert: '', leer: true });
    const i = (T().ideen || {}).erg;
    return blattAuto({ titel: 'Mein Laut-leise-Profil', unter: 'REAL TALK #01 · Stunde 2 · Laut oder leise', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#7cc7ff', a2: '#a77bff', akzent: '#4f5fd6',
      abschnitte: [
        { titel: 'Wo ich stehe', felder: [{ ...z(F.linien), breit: true }] },
        { titel: 'Beide Seiten punkten', felder: [z(F.gut), z(F.oefter), z(F.wo), z(F.brauche)] },
        { titel: 'Aus dem Spiel', felder: [{ titel: 'Ideen-Runde', wert: i ? 'laut: ' + i.a.ideen + ' Ideen von ' + i.a.leute + ' Leuten · still: ' + i.b.ideen + ' Ideen von ' + i.b.leute + ' Leuten' : '' }, z(F.amira)] },
      ],
      kaesten: { text: 'Probier die andere Seite: Bist du eher leise, sag einmal als Erstes etwas. Bist du eher laut, hör einmal nur zu.', n: 1 },
      fragen: FRAGEN_GRUPPE.slice(0, 2) });
  }
  function qrText() { const { liste } = felder(); return ['MEIN LAUT-LEISE-PROFIL' + (R.spielerName ? ' · ' + R.spielerName : ''), ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + (Array.isArray(f.wert) ? f.wert.join(' / ') : f.wert))].join('\n').slice(0, 1200); }
  function eintragSichern() {
    const i = (T().ideen || {}).erg, l = (T().leiten || {}).erg, m = (T().mythen || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const ZUG = { still: 'Stille-Runde', reihum: 'Reihum', amira: 'Amira gefragt', stopp: 'Sami gestoppt', zusammen: 'Zusammengefasst', abstimmen: 'Abgestimmt' };
    const lehrer = [
      ['Ideen-Runde', i ? 'laut ' + i.a.ideen + ' Ideen / ' + i.a.leute + ' Leute (selbst ' + i.a.meine + ', ' + i.a.versuche + ' Versuche reinzukommen) · still ' + i.b.ideen + ' / ' + i.b.leute + ' (selbst ' + i.b.meine + ')' : '–'],
      ['Moderation', l ? (l.klappt ? 'Amiras Einwand kam rechtzeitig' : 'Video-Plan gescheitert') + ' · Amira ' + l.amiraAnteil + ' % Redezeit · Züge: ' + l.zuege.map((z) => ZUG[z]).join(' → ') : '–'],
      ['Mythos oder Fakt', m ? m.richtig + ' von ' + m.von + ' (' + m.punkte + ' Punkte)' : '–'],
      ['Ziel (fürs Blatt)', (() => { const o = liste.find((f) => f.id === 'oefter'), w = liste.find((f) => f.id === 'wo'); return [o && o.zeigen ? o.wert : '', w && w.zeigen ? w.wert : ''].filter(Boolean).join(' · ') || 'nicht geteilt'; })()],
      ['Amiras Satz (eigene Worte)', (() => { const x = liste.find((f) => f.id === 'amira'); return x && x.zeigen ? x.wert : 'nicht geteilt'; })()],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((f) => f.zeigen).map((f) => [f.titel + ':', Array.isArray(f.wert) ? f.wert.join(' / ') : f.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🎧', kicker: 'REAL TALK #01 · Stunde 2 · Laut oder leise', titel: 'Die stille Idee', text: 'Was fehlt einer Gruppe, wenn nur die Lauten reden? Drei Teile: erleben, leiten, Mythen knacken. Dann dein Laut-leise-Profil.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🎧 Kopfhörer „Leise“ verdient' : 'alle drei = Kopfhörer „Leise“'); } },
      teile: [
        { id: 'ideen', t: 'Die Ideen-Runde', sy: '📄', x: 'Erst laut, dann still. Wer kommt zu Wort?', lauf: ideen, marke: (e) => e.a.ideen + ' ↔ ' + e.b.ideen + ' Ideen' },
        { id: 'leiten', t: 'Du leitest', sy: '🎙️', x: 'Ein Plakat bis morgen. Bring Amira zu Wort.', lauf: leiten, marke: (e) => (e.klappt ? 'Plan gerettet' : 'Video gescheitert') },
        { id: 'mythen', t: 'Mythos oder Fakt?', sy: '⚡', x: 'Sechs Sätze im Quiz-Tempo.', lauf: mythen, marke: (e) => e.richtig + '/' + e.von },
      ],
      schluss: { sy: '🎚️', t: 'Mein Laut-leise-Profil', x: 'Wo du stehst, was deine Seite kann. Zum Drucken.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
