// FILM-1 „Zwei Filme“ – REAL TALK #04, Stunde 1 „Film im Kopf“. Auftrag 29.11.2026.
// Die Stunde: Zwischen Sache und Gefühl sitzt ein Gedanke. Ben und die zwei blauen Haken. Die Kette (Sache → Gedanke →
// Gefühl), die Wie-wahrscheinlich-Linie mit einer neuen Info, mein zweiter Film. Das Spiel macht daraus:
//   1 Zwei Filme – Bens Abend zweimal: erst mit seinem dunklen Gedanken, dann mit deinem. Was passiert um 20:30?
//   2 Die Kette – drei Sachen: Leg den Gedanken dazwischen und schau, was die Laune macht.
//   3 Die Linie – acht Sachen: Wie wahrscheinlich stimmt der dunkle Gedanke? Dann kommt eine neue Info.
// Fakt: Orobio de Castro et al. 2002 (Child Development) – wer in unklaren Momenten schnell Böses annimmt, gerät öfter in Streit.
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite } from './bausteine.js';

const CODE = 'FILM-1';
export const PAARE = [
  ['Gelesen. Keine Antwort.', 'Sie hat keinen Bock auf mich.', 'Sie hat gerade keine Zeit.', 'Abends schreibt sie: „Sorry, Akku war tot 😅“'],
  ['Zwei tuscheln und schauen zu dir.', 'Die lästern über mich.', 'Die reden über irgendwas.', 'Dann zeigen sie dir ein Video von ihrem Hund.'],
  ['Der Lehrer sagt: „Komm nach der Stunde zu mir.“', 'Jetzt gibt es Ärger.', 'Vielleicht will er nur etwas fragen.', 'Er fragt, ob du beim Schulfest hilfst.'],
  ['Du bist nicht zur Party eingeladen.', 'Keiner will mich dabeihaben.', 'Es war nur Platz für wenige.', 'Es war ein Geburtstag nur mit Familie.'],
  ['Dein Freund geht ohne Gruß an dir vorbei.', 'Er ist sauer auf mich.', 'Er hat mich nicht gesehen.', 'Später schreibt er: „Bin noch sauer wegen gestern.“', true],
  ['Du bekommst den Test zurück: 22 von 60.', 'Ich bin dumm.', 'Diesmal habe ich zu wenig geübt.', 'Die halbe Klasse hat unter 30.'],
  ['Jemand lacht, als du dein Tablett hinstellst.', 'Die lachen über mich.', 'Da war gerade ein Witz.', 'Später sagt Tom: „Sorry, wir haben über deine Mütze gelacht. War blöd.“', true],
  ['Der Trainer sagt nach dem Spiel nichts zu dir.', 'Ich war schlecht.', 'Er hatte den Kopf woanders.', 'Am Samstag stellt er dich wieder auf.'],
].map(([sache, dunkel, anders, info, stuetzt]) => ({ sache, dunkel, anders, info, stuetzt: !!stuetzt }));
const BEN_ANDERS = [
  { id: 'training', t: 'Vielleicht ist sie beim Training.' },
  { id: 'spaeter', t: 'Sie antwortet bestimmt später.' },
  { id: 'nachfragen', t: 'Wenn bis morgen nichts kommt, frag ich nach.' },
  { id: 'dunkel', t: 'Sie lacht bestimmt über mich.', dunkel: true },
];
const FRAGEN_GRUPPE = ['Was macht ihr, wenn eine Antwort nicht kommt – warten, nachschreiben, löschen?', 'Wann merkt ihr den Gedanken zwischen Sache und Gefühl – sofort, später oder gar nicht?', 'Bei welcher Sache war es am schwersten, umzudenken – obwohl die Info klar war?'];

export function filmSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};
  const laune = (v) => '<div class="fi-laune"><small>Bens Laune</small><div><i style="width:' + v + '%;background:' + (v < 35 ? '#ff5d73' : v < 65 ? '#ffd166' : '#3ddc97') + '"></i></div></div>';

  // ---------- Teil 1: Zwei Filme ----------
  async function filme() {
    R.hilfe('Bens Abend läuft zweimal. Film 1 mit seinem dunklen Gedanken. In Film 2 wählst du einen anderen Gedanken. Achte auf die Laune – und auf 20:30.');
    await R.einmal('zweifilme', { emoji: '🎬', titel: 'Zwei Filme', punkte: ['Zwischen einer Sache und deinem Gefühl sitzt ein Gedanke.', 'Bens Abend läuft gleich zweimal.', 'Film 1: Ben denkt das Schlimmste. Film 2: Du wählst, was Ben denkt.', 'Achte auf die Laune – und darauf, was um 20:30 passiert.'] });
    // Film 1
    const F1 = [['18:02', 'Ben', '„Gehst du Samstag mit ins Kino?“', 70, 'ich'], ['18:03', '', '✓✓ gelesen', 70, 'tut'], ['18:12', '💭', 'Sie hat keinen Bock mehr auf mich.', 45, 'denkt'], ['18:22', '💭', 'Sie lacht gerade über meine Nachricht.', 25, 'denkt'], ['18:32', '', 'Ben löscht den Chat.', 10, 'tut'], ['20:30', 'Mila', '„Sorry, war beim Training. Klar, wann?“', 10, 'sie'], ['20:31', '', 'Ben sieht es nicht mehr. Er hat den Chat ja gelöscht.', 5, 'tut']];
    const el = R.seite('<span class="kr-kicker">Teil 1 · Film 1 · Bens dunkler Film</span><div class="fi-film"><div class="kt-handy fi-chat"></div>' + laune(70) + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="weiter">▶ Weiter</button></div>', { schmal: true, aufgabe: 'Tipp „Weiter“ und schau Bens Abend an. Achte auf seine Laune.' });
    for (let i = 0; i < F1.length; i++) {
      const [uhr, wer, t, l, art] = F1[i];
      el.querySelector('.fi-chat').insertAdjacentHTML('beforeend', '<div class="kt-blase ' + (art === 'ich' ? 'ich' : art === 'denkt' ? 'denkt' : art === 'tut' ? 'tut' : '') + '"><b>' + esc(uhr + (wer ? ' · ' + wer : '')) + '</b><p>' + esc(t) + '</p></div>');
      el.querySelector('.fi-laune').outerHTML = laune(l);
      R.ton(art === 'denkt' ? 'falsch' : art === 'sie' ? 'pling' : 'klick');
      el.querySelector('.fi-chat').scrollTop = 9999;
      if (i < F1.length - 1) await R.warte(el, '[data-w="weiter"]');
    }
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis schlecht"><b>Was wusste Ben sicher?</b> Nur: Mila hat die Nachricht gelesen. Alles andere war sein Film. Und der Film hat ihm den Abend verdorben – nicht Mila.</div>';
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">⏪ Film 2 – du wählst den Gedanken</button>';
    R.aufgabe('Lies, was Ben wirklich wusste. Dann tipp „Film 2“.');
    await R.warte(el, '[data-w="ok"]');
    // Film 2
    const el2 = R.seite('<span class="kr-kicker">Teil 1 · Film 2 · dein Film</span><div class="fi-film"><div class="kt-handy fi-chat"><div class="kt-blase ich"><b>18:02 · Ben</b><p>„Gehst du Samstag mit ins Kino?“</p></div><div class="kt-blase tut"><b>18:03</b><p>✓✓ gelesen</p></div></div>' + laune(70) + '</div>' +
      '<h3 class="kt-frage">18:12 – keine Antwort. Was denkt Ben diesmal?</h3><div class="kr-raster fi-ged">' + BEN_ANDERS.map((g) => '<button type="button" class="kr-wahl" data-w="' + g.id + '"><span class="sy">💭</span><b>' + esc(g.t) + '</b></button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Wähl, was Ben um 18:12 denkt.' });
    const g = (await R.warte(el2, '.fi-ged [data-w]')).w;
    const G = BEN_ANDERS.find((x) => x.id === g);
    el2.querySelectorAll('.fi-ged .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === g); });
    const chat = el2.querySelector('.fi-chat');
    const add = (uhr, wer, t, art) => { chat.insertAdjacentHTML('beforeend', '<div class="kt-blase ' + art + '"><b>' + esc(uhr + (wer ? ' · ' + wer : '')) + '</b><p>' + esc(t) + '</p></div>'); chat.scrollTop = 9999; };
    add('18:12', '💭', G.t, 'denkt');
    if (G.dunkel) {
      el2.querySelector('.fi-laune').outerHTML = laune(25);
      el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis schlecht">Das ist wieder der dunkle Film. Probier einen Gedanken, der <b>auch</b> stimmen könnte.</div>';
      R.ton('falsch');
      el2.querySelectorAll('.fi-ged .kr-wahl').forEach((b) => { if (b.dataset.w !== 'dunkel') b.disabled = false; });
      R.aufgabe('Wähl einen anderen Gedanken – einen, der auch stimmen könnte.');
      const g2 = (await R.warte(el2, '.fi-ged [data-w]:not([disabled])')).w;
      const G2 = BEN_ANDERS.find((x) => x.id === g2);
      el2.querySelectorAll('.fi-ged .kr-wahl').forEach((b) => { b.disabled = true; b.classList.toggle('gewaehlt', b.dataset.w === g2); });
      add('18:13', '💭', G2.t, 'denkt');
    }
    el2.querySelector('.fi-laune').outerHTML = laune(62);
    add('18:30', '', 'Ben zockt eine Runde mit Malik.', 'tut');
    await R.pause(500);
    add('20:30', 'Mila', '„Sorry, war beim Training. Klar, wann?“', '');
    el2.querySelector('.fi-laune').outerHTML = laune(92);
    add('20:31', 'Ben', '„Cool! 18 Uhr vor dem Kino?“', 'ich');
    R.ton('melodie2');
    el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut">✓ <b>Gleiche Sache, anderer Gedanke, anderer Abend.</b> Die zwei blauen Haken waren in beiden Filmen gleich.</div>' +
      R.fakt('Wer in unklaren Momenten schnell das Böse annimmt („Der hat das absichtlich gemacht“), gerät öfter in Streit. Das zeigt eine große Auswertung vieler Studien mit Kindern und Jugendlichen.', 'Orobio de Castro et al., 2002, Child Development');
    el2.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Vergleich die zwei Filme. Dann tipp „Weiter“.');
    el2.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el2, '[data-w="ok"]');
    return { erst: g, direkt: !G.dunkel };
  }

  // ---------- Teil 2: Die Kette ----------
  async function kette() {
    R.hilfe('Die Sache bleibt gleich. Leg erst den dunklen Gedanken dazwischen, dann den anderen – und schau, was die Laune macht.');
    await R.einmal('kette', { emoji: '🔗', titel: 'Die Kette', punkte: ['Links die Sache. Rechts das Gefühl. In der Mitte fehlt der Gedanke.', 'Tipp einen Gedanken an – er rutscht in die Mitte.', 'Schau, was mit der Laune passiert. Dann probier den anderen Gedanken.'] });
    const erg = [];
    for (const p of [PAARE[0], PAARE[2], PAARE[6]]) {
      const el = R.seite('<span class="kr-kicker">Teil 2 · Die Kette · ' + (erg.length + 1) + ' von 3</span>' +
        '<div class="fi-kette"><div class="fi-glied sache"><small>SACHE</small><b>' + esc(p.sache) + '</b></div><span>→</span><div class="fi-glied ged"><small>GEDANKE</small><b>?</b></div><span>→</span><div class="fi-glied gef"><small>GEFÜHL</small><b class="fi-sm">😐</b></div></div>' +
        '<div class="kr-raster fi-zwei">' + [['dunkel', p.dunkel], ['anders', p.anders]].map(([w, t]) => '<button type="button" class="kr-wahl" data-w="' + w + '"><span class="sy">💭</span><b>„' + esc(t) + '“</b></button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp einen der zwei Gedanken. Er kommt in die Mitte der Kette. Schau, was mit dem Gefühl passiert.' });
      const gesehen = new Set();
      while (gesehen.size < 2) {
        const w = (await R.warte(el, '.fi-zwei [data-w]')).w;
        gesehen.add(w);
        el.querySelector('.fi-glied.ged b').textContent = '„' + (w === 'dunkel' ? p.dunkel : p.anders) + '“';
        el.querySelector('.fi-glied.ged').className = 'fi-glied ged ' + w;
        el.querySelector('.fi-sm').textContent = w === 'dunkel' ? '😞' : '🙂';
        el.querySelector('.fi-glied.gef').className = 'fi-glied gef ' + w;
        el.querySelectorAll('.fi-zwei .kr-wahl').forEach((b) => b.classList.toggle('gewaehlt', gesehen.has(b.dataset.w)));
        R.ton(w === 'dunkel' ? 'falsch' : 'pling');
        if (gesehen.size < 2) R.aufgabe('Jetzt tipp den anderen Gedanken. Was passiert mit dem Gefühl?');
      }
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut">✓ <b>Die Sache ist gleich geblieben.</b> Nur der Gedanke hat die Laune verändert.</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (erg.length < 2 ? 'Nächste Sache ➜' : 'Weiter ➜') + '</button>';
      R.aufgabe('Lies den Satz. Dann tipp „' + (erg.length < 2 ? 'Nächste Sache' : 'Weiter') + '“.');
      await R.warte(el, '[data-w="ok"]');
      erg.push(p.sache);
    }
    return { ketten: erg.length };
  }

  // ---------- Teil 3: Die Wie-wahrscheinlich-Linie ----------
  async function linie() {
    R.hilfe('Stell dich auf die Linie: Wie wahrscheinlich stimmt der dunkle Gedanke? Dann kommt eine neue Info – und du darfst deinen Platz ändern.');
    await R.einmal('linie', { emoji: '📏', titel: 'Die Wie-wahrscheinlich-Linie', punkte: ['Du siehst eine Sache und den dunklen Gedanken dazu.', 'Tipp auf die Linie: Wie wahrscheinlich stimmt der Gedanke? 0 % bis 100 %.', 'Dann kommt eine neue Info. Du darfst deinen Platz ändern.', 'Es gibt kein Falsch. Du stellst dich für die Figur, nicht für dich.'] });
    const erg = [];
    const STUFEN = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    for (const p of PAARE) {
      const el = R.seite('<span class="kr-kicker">Teil 3 · Die Linie · ' + (erg.length + 1) + ' von 8</span><div class="gz-fall"><span class="sy">📌</span><small>Die Sache</small><p data-vor>' + esc(p.sache) + '</p><div class="kt-blase denkt"><b>💭 dunkler Gedanke</b><p>„' + esc(p.dunkel) + '“</p></div></div>' +
        '<h3 class="kt-frage fi-frage">Wie wahrscheinlich stimmt der Gedanke?</h3><div class="fi-linie">' + STUFEN.map((s) => '<button type="button" class="fi-punkt" data-p="' + s + '"><i></i><small>' + s + '</small></button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp auf die Linie: Wie wahrscheinlich stimmt der dunkle Gedanke? 0 = sicher nicht, 100 = ganz sicher.' });
      const vor = +(await R.warte(el, '.fi-punkt')).knopf.dataset.p;
      el.querySelector('.fi-punkt[data-p="' + vor + '"]').classList.add('vor');
      el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis fi-info">🆕 <b>Neue Info:</b> ' + esc(p.info) + '</div>';
      el.querySelector('.fi-frage').textContent = 'Und jetzt? Wo stehst du?';
      R.aufgabe('Lies die neue Info. Tipp neu auf die Linie – du darfst deinen Platz ändern.');
      R.ton('pling');
      const nach = +(await R.warte(el, '.fi-punkt')).knopf.dataset.p;
      el.querySelectorAll('.fi-punkt').forEach((b) => { b.disabled = true; });
      el.querySelector('.fi-punkt[data-p="' + nach + '"]').classList.add('nach');
      const richtig = p.stuetzt ? nach >= vor : nach < vor || (vor <= 10 && nach <= vor);
      el.querySelector('.tk-rueck').insertAdjacentHTML('beforeend', '<div class="kr-hinweis ' + (richtig ? 'gut' : '') + '">' + (p.stuetzt
        ? (nach >= vor ? '✓ <b>Genau hingeschaut.</b> Diesmal spricht die Info <i>für</i> den Gedanken. Dunkle Gedanken sind nicht immer falsch – aber jetzt weißt du es und kannst handeln: fragen, reden.' : 'Hm. Diesmal spricht die Info eher <i>für</i> den Gedanken. Es geht nicht ums Runtergehen – sondern ums genaue Hinschauen.')
        : (vor <= 10 && nach <= vor ? '✓ Du hast dem dunklen Gedanken gar nicht erst geglaubt. ' : nach < vor ? '✓ Von ' + vor + ' auf ' + nach + ' – um ' + (vor - nach) + ' runter. ' : nach === vor ? 'Du bist stehen geblieben – obwohl die Info dagegen spricht. ' : 'Du bist sogar hochgegangen – obwohl die Info dagegen spricht. ') + 'Ein anderer Gedanke, der auch stimmen könnte: <i>„' + esc(p.anders) + '“</i>') + '</div>');
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (erg.length < 7 ? 'Nächste Sache ➜' : 'Auswertung ➜') + '</button>';
      R.aufgabe('Lies die Rückmeldung. Dann tipp „' + (erg.length < 7 ? 'Nächste Sache' : 'Auswertung') + '“.');
      await R.warte(el, '[data-w="ok"]');
      erg.push({ sache: p.sache, vor, nach, richtig });
    }
    const schnitt = (k) => Math.round(erg.reduce((s, x) => s + x[k], 0) / erg.length);
    const dif = (x) => x.vor - x.nach, maxD = Math.max(...erg.map(dif)), top = erg.filter((x) => dif(x) === maxD);
    const ohne = (t) => esc(t.replace(/[.!?]$/, ''));
    const fazit = maxD <= 0 ? 'Du bist nie runtergegangen. Frag dich: Welche Info hätte dich überzeugt? Und: Zweimal sprach die Info wirklich für den Gedanken.'
      : top.length === erg.length ? 'Überall gleich weit runter – jedes Mal um ' + maxD + '.'
      : top.length > 2 ? 'Am meisten bewegt hast du dich bei ' + top.length + ' Sachen – jedes Mal um ' + maxD + '.'
      : top.length === 1 ? 'Am meisten bewegt hast du dich bei „' + ohne(top[0].sache) + '“ – von ' + top[0].vor + ' auf ' + top[0].nach + ' %.'
      : 'Am meisten bewegt hast du dich bei „' + top.map((x) => ohne(x.sache)).join('“ und „') + '“ – jedes Mal um ' + maxD + '.';
    const el = R.seite('<span class="kr-kicker">Teil 3 · Auswertung</span><h2 class="kr-h2" data-vor>Vor der Info: im Schnitt ' + schnitt('vor') + ' %. Danach: ' + schnitt('nach') + ' %.</h2>' +
      '<div class="fi-bars">' + erg.map((x) => '<div><small>' + esc(x.sache) + '</small><div class="fi-bar"><i class="vor" style="width:' + x.vor + '%"></i><i class="nach" style="width:' + x.nach + '%"></i></div></div>').join('') + '</div>' +
      '<p class="kr-lead" data-vor>' + fazit + ' Der dunkle Gedanke fühlt sich an wie 100 Prozent – bis man mehr weiß.</p>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Schau dir an, wie weit du deinen Platz geändert hast. Dann tipp „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { erg, vor: schnitt('vor'), nach: schnitt('nach'), runter: erg.filter((x) => x.nach < x.vor).length, richtig: erg.filter((x) => x.richtig).length, weit: maxD > 0 ? top.map((x) => x.sache).join(' / ') : '–' };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const f = (T().filme || {}).erg, k = (T().kette || {}).erg, l = (T().linie || {}).erg;
    return [
      { t: '🎬 Zweiter Film', ja: !!f, x: f ? (f.direkt ? 'gleich einen anderen Gedanken gewählt' : 'im zweiten Anlauf umgedacht') : '' },
      { t: '🔗 Kette gelegt', ja: !!k && k.ketten >= 3, x: k ? k.ketten + ' Ketten gelegt' : '' },
      { t: '📏 Genau hingeschaut', ja: !!l && (l.richtig != null ? l.richtig >= 6 : l.runter >= 6), x: l ? (l.richtig != null ? l.richtig + ' von 8 Infos richtig genutzt' : 'bei ' + l.runter + ' von 8 runter') : '' },
    ];
  }
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: { moment: true, zweiter: true, fragen: true } };
    await fragenSeite(R, { kicker: 'Mein zweiter Film', titel: 'Zum Schluss – nur für dich, wenn du willst', a, fragen: [
      { id: 'moment', titel: 'Ein Moment, der dir zuletzt die Laune verdorben hat.', art: 'feld', platz: 'Ein Stichwort reicht.' },
      { id: 'zweiter', titel: 'Dein zweiter Film: Was könnte auch stimmen?', art: 'feld', platz: 'Vielleicht …' },
      { id: 'fragen', titel: 'Wen könntest du fragen, um mehr zu wissen?', art: 'feld', platz: 'Eine Person reicht.' },
      { id: 'erst', titel: 'Dein erster Gedanke ist meistens …', art: 'chips', optionen: [{ w: 'dunkel', t: 'einer, der runterzieht' }, { w: 'anders', t: 'einer, der auch stimmen könnte' }, { w: 'weiss', t: 'weiß nicht' }] },
    ], knopf: 'Mein Blatt ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Zwei Filme', datei: 'Zwei-Filme', qrText: qrText(), text: 'Deine Linie, deine Kette – und Platz für deinen zweiten Film.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'moment', titel: 'Das hat mir die Laune verdorben', wert: ok(a.moment) ? a.moment : '' },
      { id: 'zweiter', titel: 'Mein zweiter Film', wert: ok(a.zweiter) ? a.zweiter : '' },
      { id: 'fragen', titel: 'Fragen könnte ich', wert: ok(a.fragen) ? a.fragen : '' },
      { id: 'erst', titel: 'Mein erster Gedanke ist meistens', wert: ok(a.erst) ? ({ dunkel: 'einer, der runterzieht', anders: 'einer, der auch stimmen könnte', weiss: 'weiß nicht' })[a.erst] : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && !!f.wert }));
    return { liste, privat: liste.filter((f) => !g(f.id) && f.wert).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Zwei Filme', unter: 'REAL TALK #04 · Stunde 1 · Film im Kopf', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ffd166', a2: '#7cc7ff' });
    const L0 = 70, B = BLATT_B - 140;
    // die Kette als Grafik
    let y = 250; const gw = (B - 80) / 3;
    [['SACHE', '#e8ecf7', 'Was passiert ist'], ['GEDANKE', '#fff1c2', 'Was ich mir dazu sage'], ['GEFÜHL', '#dff7ea', 'Wie es mir dann geht']].forEach(([t, f, x], i) => {
      const xx = L0 + i * (gw + 40); c.fillStyle = f; rund(c, xx, y, gw, 150, 24); c.fill();
      schrift(c, 24, 1000, '#1d2233'); c.fillText(t, xx + 24, y + 50); schrift(c, 22, 700, '#4a5068'); umbruch(c, x, xx + 24, y + 92, gw - 48, 28, 2);
      if (i < 2) { schrift(c, 40, 900, '#8a90a2'); c.fillText('→', xx + gw + 6, y + 88); }
    });
    y += 190;
    schrift(c, 20, 800, '#1d2233'); y = umbruch(c, 'Die Sache kann ich oft nicht ändern. Den Gedanken kann ich prüfen: Was weiß ich sicher? Was könnte auch stimmen? Wen kann ich fragen?', L0, y, B, 30, 3) + 20;
    // Linie
    const l = (T().linie || {}).erg;
    if (l) {
      schrift(c, 21, 900, '#2f7fbf'); c.fillText('MEINE LINIE: VOR UND NACH DER NEUEN INFO', L0, y); y += 20;
      l.erg.forEach((x) => { y += 46; schrift(c, 18, 800, '#1d2233'); umbruch(c, x.sache, L0, y + 6, 420, 22, 1); const bx = L0 + 440, bw = B - 440; c.fillStyle = '#eef0f7'; rund(c, bx, y - 18, bw, 30, 10); c.fill(); c.fillStyle = '#ffb3bd'; rund(c, bx, y - 18, bw * x.vor / 100, 14, 6); c.fill(); c.fillStyle = '#3ddc97'; rund(c, bx, y - 2, bw * x.nach / 100, 14, 6); c.fill(); });
      y += 40; schrift(c, 16, 800, '#8a90a2'); c.fillText('rosa = vor der Info · grün = nach der Info', L0 + 440, y); y += 40;
    }
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L0, y); schrift(c, 24, 800, '#1d2233'); y = umbruch(c, f.wert, L0, y + 32, B, 30, 2) + 12; });
    if (y < BLATT_H - 260) {
      schrift(c, 21, 900, '#e0603a'); c.fillText('MEIN ZWEITER FILM (zum Ausfüllen, wenn es passiert)', L0, y + 10);
      ['Die Sache:', 'Mein erster Gedanke:', 'Was auch stimmen könnte:'].forEach((t, i) => { const yy = y + 60 + i * 56; schrift(c, 20, 800, '#4a5068'); c.fillText(t, L0, yy); c.strokeStyle = '#c9cede'; c.lineWidth = 2; c.beginPath(); c.moveTo(L0 + 300, yy + 4); c.lineTo(L0 + B, yy + 4); c.stroke(); });
    }
    fuss(c, 'Annexe Junglinster · REAL TALK #04 · Gleiche Sache, anderer Gedanke, anderer Abend · „nur für mich“ steht nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); const l = (T().linie || {}).erg; return ['ZWEI FILME' + (R.spielerName ? ' · ' + R.spielerName : ''), 'Sache → Gedanke → Gefühl', l ? 'Linie: vorher ' + l.vor + ' %, nachher ' + l.nach + ' %' : '', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + f.wert)].filter(Boolean).join('\n').slice(0, 1200); }
  function eintragSichern() {
    const f = (T().filme || {}).erg, k = (T().kette || {}).erg, l = (T().linie || {}).erg;
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Zwei Filme', f ? 'Ben denkt im zweiten Film: „' + BEN_ANDERS.find((x) => x.id === f.erst).t + '“' + (f.direkt ? '' : ' (dann umgedacht)') : '–'],
      ['Kette', k ? k.ketten + ' von 3 gelegt' : '–'],
      ['Linie', l ? 'vorher im Schnitt ' + l.vor + ' %, nachher ' + l.nach + ' % · ' + l.runter + ' von 8 runter' : '–'],
      ['Am meisten bewegt', l ? l.weit : '–'],
      ['Erster Gedanke meistens', ((liste.find((x) => x.id === 'erst') || {}).zeigen && liste.find((x) => x.id === 'erst').wert) || 'nicht geteilt'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((x) => x.zeigen).map((x) => [x.titel + ':', x.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '🎬', kicker: 'REAL TALK #04 · Stunde 1 · Film im Kopf', titel: 'Zwei Filme', text: 'Zwischen Sache und Gefühl sitzt ein Gedanke. Du spielst Bens Abend zweimal, legst die Kette und stellst dich auf die Wie-wahrscheinlich-Linie.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '🎬 Regie-Kappe verdient' : 'alle drei = Regie-Kappe'); } },
      teile: [
        { id: 'filme', t: 'Zwei Filme', sy: '🎬', x: 'Bens Abend – einmal dunkel, einmal mit deinem Gedanken.', lauf: filme, marke: () => 'zwei Filme gesehen' },
        { id: 'kette', t: 'Die Kette', sy: '🔗', x: 'Sache → Gedanke → Gefühl.', lauf: kette, marke: (e) => e.ketten + '/3' },
        { id: 'linie', t: 'Die Linie', sy: '📏', x: 'Wie wahrscheinlich? Dann die neue Info.', lauf: linie, marke: (e) => e.vor + ' % → ' + e.nach + ' %' },
      ],
      schluss: { sy: '📄', t: 'Mein zweiter Film', x: 'Vier Fragen – die ersten drei nur für dich.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
