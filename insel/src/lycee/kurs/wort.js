// WORT-6 „Mehr als zwei Wörter“ – REAL TALK #02, Stunde 1 „Wozu der Mist?“ (Gefühle benennen). Auftrag 29.11.2026.
// Die Stunde: Lio hat nur zwei Wörter – gut und beschissen. Gefühle sind Nachrichten, die Wort-Leiter geht von leise bis laut,
// und jede Sprache zählt. Das Spiel macht daraus:
//   1 Der Übersetzer – fünf Momente aus Lios Tag. Er sagt „beschissen“. Du übersetzt – und siehst, was das genaue Wort ändert.
//   2 Die Laut-Leiter – elf Wörter auf drei Leitern (Wut, Angst, Trauer), dann sechs Momente: Wie laut ist es wirklich?
//   3 Wörter aus aller Welt – Quiz mit Wörtern, die es auf Deutsch nicht gibt, dann dein eigenes Wort.
// Fakten: Lieberman et al. 2007 (Gefühle benennen beruhigt den Alarm im Gehirn), Starr et al. 2020 (genaue Gefühlswörter
// schützen Jugendliche nach Stress), Lomas 2016 (Sammlung unübersetzbarer Gefühlswörter).
import { esc, NEIN, beantwortet, blattZeigen, schriftBereit, blattNeu, schrift, rund, umbruch, kopfband, fuss, BLATT_B, BLATT_H } from './rahmen.js';
import { ablauf, fragenSeite, quiz } from './bausteine.js';
import { figurSvg } from './figur.js';

const CODE = 'WORT-6';
const LIO = { haut: '#c58c5c', haar: '#1e1712', oben: '#3e5f9a' };
export const MOMENTE = [
  { id: 'bus', sy: '🚌', uhr: '7:50 · im Bus', t: 'Heute Morgen hat Lios Bruder Lios Kopfhörer kaputt gemacht. Und dabei gelacht.', wer: 'Malik', frage: 'Ey, was los mit dir?', lio: 'Beschissen.', gef: 'gereizt',
    optionen: ['sauer', 'gekränkt', 'nervös', 'gelangweilt', 'stolz', 'einsam'], passt: ['sauer', 'gekränkt'],
    ohne: 'Okay … chill.', ohneTut: 'Malik dreht sich weg.', mit: 'Echt jetzt? Das ist mies. Willst du bis Freitag meine alten Kopfhörer?' },
  { id: 'test', sy: '📝', uhr: '9:40 · Mathe', t: 'Lio hat zwei Abende gelernt. Zurück kommt eine 4 von 20.', wer: 'Frau Sommer', frage: 'Alles okay, Lio?', lio: 'Beschissen.', gef: 'traurig',
    optionen: ['enttäuscht', 'beschämt', 'erleichtert', 'neidisch', 'aufgedreht', 'angewidert'], passt: ['enttäuscht', 'beschämt'],
    ohne: 'Dann reiß dich zusammen. Nächstes Mal wird’s besser.', ohneTut: '', mit: 'Obwohl du gelernt hast? Dann lag es vielleicht am Wie, nicht am Wie-viel. Bleib kurz da, wir schauen es zusammen an.' },
  { id: 'mensa', sy: '🍝', uhr: '12:15 · Mensa', t: 'Gestern hat Lio beim Vortrag gestottert. Am Nachbartisch machen zwei es nach und lachen.', wer: 'Amira', frage: 'Lio? Wie geht’s?', lio: 'Beschissen.', gef: 'gekraenkt',
    optionen: ['beschämt', 'gekränkt', 'wütend', 'gelangweilt', 'dankbar', 'überrascht'], passt: ['beschämt', 'gekränkt', 'wütend'],
    ohne: 'Ach, wird schon.', ohneTut: 'Amira isst weiter.', mit: 'Das ist nicht okay von denen. Komm, wir setzen uns woanders hin.' },
  { id: 'morgen', sy: '🚪', uhr: '14:05 · Pause', t: 'Morgen hat Lio ein Gespräch bei der Direktion. Er weiß nicht, warum.', wer: 'Herr Kuedes', frage: 'Du siehst aus, als ob dich was drückt.', lio: 'Beschissen.', gef: 'unruhig',
    optionen: ['nervös', 'besorgt', 'panisch', 'wütend', 'stolz', 'gelangweilt'], passt: ['nervös', 'besorgt'], zuLaut: { panisch: 'nervös' },
    ohne: 'Na dann … sag Bescheid, wenn was ist.', ohneTut: '', mit: 'Weil du nicht weißt, worum es geht? Das macht jeden nervös. Ich frag heute nach – dann weißt du es schon vor morgen.' },
  { id: 'korb', sy: '🏀', uhr: '16:40 · Basketball', t: 'Letzter Wurf, es steht unentschieden. Lio trifft.', wer: 'Ben', frage: 'Und? Wie ist es?', lio: 'Gut.', gef: 'froh',
    optionen: ['stolz', 'erleichtert', 'aufgedreht', 'neidisch', 'besorgt', 'leer'], passt: ['stolz', 'erleichtert', 'aufgedreht'],
    ohne: 'Okay.', ohneTut: '', mit: 'Zu Recht! Der Wurf war krass. Morgen wieder?' },
];
export const LEITERN = [
  { id: 'wut', t: 'Wut', farbe: '#ff6b5e', woerter: ['genervt', 'sauer', 'wütend', 'rasend'], gef: ['gereizt', 'gereizt', 'wuetend', 'wuetend'] },
  { id: 'angst', t: 'Angst', farbe: '#a77bff', woerter: ['besorgt', 'nervös', 'ängstlich', 'panisch'], gef: ['unruhig', 'zappelig', 'unruhig', 'unruhig'] },
  { id: 'trauer', t: 'Trauer', farbe: '#5aa9ff', woerter: ['enttäuscht', 'traurig', 'verzweifelt'], gef: ['gekraenkt', 'traurig', 'allein'] },
];
export const REGLER = [
  { id: 'stift', l: 'wut', sy: '✏️', t: 'Jemand nimmt ohne zu fragen deinen Stift.', ok: [0, 1] },
  { id: 'geheimnis', l: 'wut', sy: '🤐', t: 'Dein bester Freund erzählt dein Geheimnis in der Gruppe.', ok: [1, 2] },
  { id: 'test', l: 'angst', sy: '📚', t: 'Morgen ist ein Test. Du hast gelernt, aber nicht alles.', ok: [0, 1] },
  { id: 'aufzug', l: 'angst', sy: '🛗', t: 'Der Aufzug bleibt stecken. Das Licht geht aus.', ok: [2, 3] },
  { id: 'hoodie', l: 'trauer', sy: '👕', t: 'Dein Lieblings-Hoodie ist beim Waschen eingegangen.', ok: [0, 1] },
  { id: 'umzug', l: 'trauer', sy: '✈️', t: 'Deine beste Freundin zieht in ein anderes Land.', ok: [1, 2] },
];
const WELT = [
  { sy: '🇵🇹', t: '„Saudade“ (Portugiesisch) bedeutet …', antworten: ['jemanden vermissen – traurig und schön zugleich', 'sehr hungrig sein', 'sich über Regen freuen', 'Angst vor dem Meer'], richtig: 0, fakt: 'Saudade ist das Gefühl, wenn jemand oder etwas fehlt, das man liebt – mit Trauer und Freude zugleich. In Luxemburg kennen das Wort viele – Portugiesisch wird hier oft gesprochen.', quelle: 'Lomas 2016, Journal of Positive Psychology' },
  { sy: '🇵🇭', t: '„Gigil“ (Filipino) bedeutet …', antworten: ['Angst vor Spinnen', 'der Drang, etwas sehr Süßes zu knuddeln oder zu kneifen', 'zu viel gegessen haben', 'stolz auf die Familie sein'], richtig: 1, fakt: 'Gigil ist das Gefühl, wenn ein Baby oder ein Kätzchen so süß ist, dass man es fast zerdrücken will. Forschende haben das auch bei anderen beobachtet: Sehr Süßes löst oft ein „Zerdrück-Gefühl“ aus – das ist normal und harmlos.', quelle: 'Aragón et al., 2015, Psychological Science' },
  { sy: '🇩🇪', t: '„Fremdschämen“ (Deutsch) bedeutet …', antworten: ['sich für einen Fremden ausgeben', 'Angst vor fremden Leuten', 'sich für jemand anderen schämen', 'ein fremdes Land vermissen'], richtig: 2, fakt: 'Wenn jemand auf der Bühne etwas Peinliches macht und du dich schämst – obwohl du gar nichts gemacht hast. Im Englischen braucht man dafür drei Wörter: „second-hand embarrassment“.', quelle: 'Duden' },
  { sy: '🇫🇷', t: '„L’esprit de l’escalier“ (Französisch) bedeutet …', antworten: ['Angst vor Treppen', 'die perfekte Antwort fällt dir erst ein, wenn es zu spät ist', 'gute Laune am Morgen', 'immer zu spät kommen'], richtig: 1, fakt: 'Wörtlich: „der Geist der Treppe“. Du bist schon auf der Treppe nach unten – und jetzt fällt dir ein, was du hättest sagen sollen. Kennt fast jeder.', quelle: 'nach Diderot, 18. Jahrhundert' },
  { sy: '🇩🇰', t: '„Hygge“ (Dänisch) bedeutet …', antworten: ['warm, gemütlich, zusammen – man fühlt sich sicher', 'sehr aufgeregt vor einem Spiel', 'sich langweilen', 'wütend auf das Wetter'], richtig: 0, fakt: 'Hygge: Kerzen, Decke, Tee, gute Leute. Ein Gefühl von Wärme und Sicherheit.', quelle: 'Lomas 2016, Journal of Positive Psychology' },
  { sy: '🇩🇪', t: '„Fernweh“ (Deutsch) bedeutet …', antworten: ['Schmerzen vom Laufen', 'Heimweh nach zu Hause', 'Angst vor dem Fliegen', 'Sehnsucht nach fernen Orten'], richtig: 3, fakt: 'Das Gegenteil von Heimweh: Du willst weg, irgendwohin, wo du noch nie warst.', quelle: 'Duden' },
];
const NACHRICHT = { sauer: 'Jemand ist über deine Grenze gegangen.', gekränkt: 'Etwas hat dich getroffen, das dir wichtig ist.', enttäuscht: 'Du hast dir etwas anderes erhofft.', beschämt: 'Du hast Angst, dass andere schlecht von dir denken.', wütend: 'Jemand ist über deine Grenze gegangen.', nervös: 'Pass auf – da kommt etwas.', besorgt: 'Pass auf – da kommt etwas.', stolz: 'Mehr davon!', erleichtert: 'Die Gefahr ist vorbei.', aufgedreht: 'Mehr davon!' };
const FRAGEN_GRUPPE = ['Welche zwei Wörter sagt ihr am häufigsten, wenn jemand fragt: „Wie geht’s?“', 'Für welches Gefühl hat eure Sprache ein besseres Wort als Deutsch?', 'Wann ist „beschissen“ trotzdem okay – und wann nicht?'];

export function wortSpiel({ R, stand, sichern, fertig }) {
  stand.t0 = stand.t0 || Date.now();
  const T = () => stand.teile || {};

  // ---------- Teil 1: Der Übersetzer ----------
  async function uebersetzer() {
    R.hilfe('Lio sagt nur „beschissen“ oder „gut“. Lies, was passiert ist. Dann tipp ein oder zwei Wörter, die genauer sagen, was Lio fühlt.');
    await R.einmal('uebersetzen', { emoji: '🗣', titel: 'Du bist Lios Übersetzer', punkte: ['Lio hat nur zwei Wörter: „gut“ und „beschissen“.', 'Lies, was passiert ist.', 'Tipp ein oder zwei Wörter, die genauer sagen, was Lio fühlt. Dann „Übersetzen“.', 'Dann siehst du: Was sagt die andere Person – mit „beschissen“ und mit deinem Wort?'] });
    const erg = [];
    for (const m of MOMENTE) {
      const el = R.seite('<span class="kr-kicker">Teil 1 · Der Übersetzer · ' + (erg.length + 1) + ' von 5</span>' +
        '<div class="wo-szene"><div class="tk-figur">' + figurSvg(LIO, m.gef, { px: 150 }) + '<div class="kr-sprech">' + esc(m.lio) + '</div></div>' +
        '<div class="gz-fall"><span class="sy">' + m.sy + '</span><small>' + esc(m.uhr) + '</small><p data-vor>' + esc(m.t) + '</p><div class="kt-blase"><b>' + esc(m.wer) + '</b><p>' + esc(m.frage) + '</p></div></div></div>' +
        '<h3 class="kt-frage">Was fühlt Lio wirklich? Ein oder zwei Wörter.</h3><div class="kr-chips wo-wahl">' + m.optionen.map((o) => '<button type="button" class="kr-chip" data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="los" disabled>🗣 Übersetzen</button></div>', { schmal: true, aufgabe: 'Lies, was passiert ist. Tipp ein oder zwei Wörter, die genauer sagen, was Lio fühlt. Dann „Übersetzen“.' });
      const gew = [];
      el.addEventListener('click', (e) => {
        const b = e.target.closest('.wo-wahl [data-o]'); if (!b || b.disabled) return;
        const o = b.dataset.o, i = gew.indexOf(o);
        if (i >= 0) gew.splice(i, 1); else if (gew.length < 2) gew.push(o); else { R.meldung('Höchstens zwei.'); return; }
        b.classList.toggle('an', gew.includes(o)); el.querySelector('[data-w="los"]').disabled = !gew.length; R.ton('klick');
      });
      await R.warte(el, '[data-w="los"]');
      const treffer = gew.filter((o) => m.passt.includes(o)), daneben = gew.filter((o) => !m.passt.includes(o));
      const gut = treffer.length > 0 && !daneben.length;
      el.querySelectorAll('.wo-wahl [data-o]').forEach((b) => { b.disabled = true; const p = m.passt.includes(b.dataset.o), g = gew.includes(b.dataset.o); b.classList.remove('an'); b.classList.add(p && g ? 'richtig' : p ? 'auch' : g ? 'falsch' : 'aus'); if (p && g) b.textContent = '✓ ' + b.dataset.o; });
      const satz = 'Ich bin ' + gew.join(' und ') + '.';
      const zuLaut = daneben.find((o) => m.zuLaut && m.zuLaut[o]);
      el.querySelector('.tk-rueck').innerHTML =
        '<div class="wo-vergleich"><div class="wo-spalte nein"><small>Mit „' + esc(m.lio.replace('.', '')) + '“</small><div class="kt-blase ich"><p>' + esc(m.lio) + '</p></div><div class="kt-blase"><b>' + esc(m.wer) + '</b><p>' + esc(m.ohne) + '</p></div>' + (m.ohneTut ? '<p class="kr-leise">' + esc(m.ohneTut) + '</p>' : '') + '</div>' +
        '<div class="wo-spalte ' + (gut ? 'ja' : treffer.length ? 'halb' : 'nein') + '"><small>Mit deinem Wort</small><div class="kt-blase ich"><p>' + esc(satz) + '</p></div><div class="kt-blase"><b>' + esc(m.wer) + '</b><p>' + esc(gut || treffer.length ? m.mit : '„' + gew[0] + '“? Hm. Ich versteh nicht ganz.') + '</p></div></div></div>' +
        '<div class="kr-hinweis ' + (gut ? 'gut' : treffer.length ? '' : 'schlecht') + '">' + (gut ? '✓ <b>Gut übersetzt.</b> ' : treffer.length ? '½ <b>Fast.</b> ' : '✗ <b>Passt nicht ganz.</b> ') +
        (zuLaut ? '„' + esc(zuLaut) + '“ wäre sehr laut. Lio ist eher ' + esc(m.zuLaut[zuLaut]) + '. Wie laut ein Gefühl ist, übst du in Teil 2. ' : '') +
        'Passend: ' + esc(m.passt.join(', ')) + '.' + (NACHRICHT[treffer[0] || m.passt[0]] ? ' Die Nachricht dahinter' + (treffer[0] ? ' („' + esc(treffer[0]) + '“)' : '') + ': <i>' + esc(NACHRICHT[treffer[0] || m.passt[0]]) + '</i>' : '') + '</div>';
      el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (erg.length < 4 ? 'Nächster Moment ➜' : 'Weiter ➜') + '</button>';
      R.aufgabe('Vergleich die zwei Antworten: Was ändert dein Wort? Dann tipp „' + (erg.length < 4 ? 'Nächster Moment' : 'Weiter') + '“.');
      R.ton(gut ? 'melodie2' : treffer.length ? 'pling' : 'falsch');
      el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      await R.warte(el, '[data-w="ok"]');
      erg.push({ id: m.id, gew: [...gew], gut, treffer: treffer.length });
    }
    // Auflösung des Tages
    const el = R.seite('<span class="kr-kicker">Teil 1 · Lios Tag</span><h2 class="kr-h2" data-vor>Lio hat heute vier Mal „beschissen“ gesagt und ein Mal „gut“.</h2>' +
      '<div class="wo-tag">' + MOMENTE.map((m, i) => '<div class="wo-tag-z"><span>' + m.sy + '</span><s>' + esc(m.lio.replace('.', '')) + '</s><b>' + esc((erg[i].gew.filter((o) => m.passt.includes(o)).join(', ')) || m.passt[0]) + '</b></div>').join('') + '</div>' +
      R.fakt('Wer ein Gefühl benennt, beruhigt sein Gehirn: In einer Studie mit Hirn-Scans wurde der Alarm-Bereich (die Amygdala) leiser, wenn Menschen ein Gefühlswort für ein Bild gewählt haben.', 'Lieberman et al., 2007, Psychological Science') +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button></div>', { schmal: true, aufgabe: 'Schau dir Lios Tag an: durchgestrichen, was er gesagt hat – fett, was er gefühlt hat. Dann „Weiter“.' });
    R.ton('melodie2');
    await R.warte(el, '[data-w="ok"]');
    return { erg, gut: erg.filter((x) => x.gut).length };
  }

  // ---------- Teil 2: Die Laut-Leiter ----------
  async function leiter() {
    R.hilfe('Erst ein Wort unten antippen, dann die Leiter, auf die es gehört. Jede Leiter füllt sich von unten (leise) nach oben (laut).');
    await R.einmal('leiter', { emoji: '🪜', titel: 'Die Laut-Leiter', punkte: ['Gefühle haben eine Lautstärke: „genervt“ ist leise, „rasend“ ist laut.', 'Tipp unten ein Wort an. Dann tipp die Leiter, auf die es gehört.', 'Jede Leiter füllt sich von unten nach oben: zuerst das leiseste Wort.'] });
    const alle = LEITERN.flatMap((l) => l.woerter.map((w, i) => ({ w, l: l.id, i }))).sort(() => Math.random() - 0.5);
    const voll = Object.fromEntries(LEITERN.map((l) => [l.id, 0]));
    let fehler = 0, gewaehlt = null, tausch = 0;
    const gesetzt = {};   // je Leiter: schon gesetzte Stufen (Index)
    const leisestes = (L) => Math.min(...L.woerter.map((_, i) => i).filter((i) => !(gesetzt[L.id] || []).includes(i)));
    const leiterHtml = (l) => '<div class="wo-leiter" data-l="' + l.id + '" style="--lf:' + l.farbe + '"><b>' + esc(l.t) + '</b><div class="wo-sprossen">' + l.woerter.map((w, i) => '<div class="wo-sprosse" data-i="' + i + '">' + (i < voll[l.id] ? esc(w) : '') + '</div>').reverse().join('') + '</div><small>⬆ laut · ⬇ leise</small></div>';
    const el = R.seite('<span class="kr-kicker">Teil 2 · Die Laut-Leiter</span><h2 class="kr-h2" data-vor>Elf Wörter, drei Leitern.</h2><p class="kr-lead" data-vor>Unten leise, oben laut. Bring jedes Wort auf seine Leiter – in der richtigen Reihenfolge.</p>' +
      '<div class="wo-leitern">' + LEITERN.map(leiterHtml).join('') + '</div>' +
      '<div class="kr-chips wo-pool">' + alle.map((x) => '<button type="button" class="kr-chip" data-p="' + esc(x.w) + '">' + esc(x.w) + '</button>').join('') + '</div>' +
      '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"></div>', { schmal: true, aufgabe: 'Tipp unten ein Wort an. Dann tipp die Leiter, auf die es gehört. Immer zuerst das leiseste Wort.' });
    await new Promise((ok, nein) => {
      R.warte(el, '[data-w="nie"]').catch(nein);
      el.addEventListener('click', (e) => {
        const p = e.target.closest('.wo-pool [data-p]:not([disabled])'), lt = e.target.closest('.wo-leiter');
        if (p) { gewaehlt = alle.find((x) => x.w === p.dataset.p); el.querySelectorAll('.wo-pool [data-p]').forEach((b) => b.classList.toggle('an', b === p)); R.ton('klick'); R.aufgabe('Jetzt tipp die Leiter, auf die „' + gewaehlt.w + '“ gehört.'); return; }
        if (!lt) return;
        if (!gewaehlt) { R.meldung('Tipp zuerst unten ein Wort an.'); return; }
        const L = LEITERN.find((l) => l.id === lt.dataset.l);
        const rueck = el.querySelector('.tk-rueck');
        if (gewaehlt.l !== L.id) { fehler++; lt.classList.add('kr-wackelt'); setTimeout(() => lt.classList.remove('kr-wackelt'), 500); R.ton('falsch'); rueck.innerHTML = '<div class="kr-hinweis schlecht">„' + esc(gewaehlt.w) + '“ gehört nicht zu ' + esc(L.t) + '.</div>'; return; }
        if (gewaehlt.i > leisestes(L) + 1) { fehler++; lt.classList.add('kr-wackelt'); setTimeout(() => lt.classList.remove('kr-wackelt'), 500); R.ton('falsch'); rueck.innerHTML = '<div class="kr-hinweis">' + (gewaehlt.i > voll[L.id] ? 'Richtige Leiter! Aber auf ' + esc(L.t) + ' fehlt noch ein <b>leiseres</b> Wort.' : 'Das ist leiser als das, was schon dran ist.') + '</div>'; return; }
        if (gewaehlt.i > voll[L.id]) tausch++;   // Nachbarstufe: darüber kann man streiten – zählt nicht als Fehler
        const sp = lt.querySelector('.wo-sprosse[data-i="' + voll[L.id] + '"]'); sp.textContent = gewaehlt.w; sp.classList.add('neu');
        voll[L.id]++; (gesetzt[L.id] = gesetzt[L.id] || []).push(gewaehlt.i);
        const pb = el.querySelector('.wo-pool [data-p="' + gewaehlt.w + '"]'); pb.disabled = true; pb.classList.remove('an'); pb.classList.add('weg');
        rueck.innerHTML = ''; gewaehlt = null; R.ton('pling'); R.aufgabe('Tipp das nächste Wort an. Dann die Leiter.');
        if (LEITERN.every((l) => voll[l.id] === l.woerter.length)) ok();
      });
    });
    el.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis gut">✓ <b>Alle drei Leitern stehen.</b> ' + (fehler ? fehler + '× daneben.' : 'Ohne Fehler!') + (tausch ? ' ' + tausch + '× hast du zwei Nachbar-Stufen anders herum gelegt. Darüber kann man streiten – redet in der Gruppe darüber.' : ' Übrigens: Über manche Stufen kann man streiten. Das ist gut – dann redet ihr darüber.') + '</div>' +
      R.fakt('Wer Gefühle genau unterscheiden kann, steckt Stress besser weg: In einer Studie mit Jugendlichen schützten genaue Gefühlswörter davor, nach stressigen Zeiten niedergeschlagen zu werden.', 'Starr et al., 2020, Emotion');
    el.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button>';
    R.aufgabe('Lies die Auflösung. Dann tipp „Weiter“.');
    R.ton('melodie2');
    el.querySelector('.tk-knoepfe').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await R.warte(el, '[data-w="ok"]');
    // Wie laut ist es wirklich?
    await R.einmal('regler', { emoji: '🎚', titel: 'Wie laut ist es?', punkte: ['Jetzt kommen sechs Momente.', 'Tipp die Stufe, die zum Moment passt. Deine Figur zeigt, wie es aussieht.', 'Zu laut ist nicht ehrlich – zu leise auch nicht.'] });
    const regler = [];
    for (const r of REGLER) {
      const L = LEITERN.find((l) => l.id === r.l);
      const el2 = R.seite('<span class="kr-kicker">Teil 2 · Wie laut ist es? · ' + (regler.length + 1) + ' von 6</span><div class="gz-fall"><span class="sy">' + r.sy + '</span><p data-vor>' + esc(r.t) + '</p></div>' +
        '<div class="wo-regler"><div class="wo-rfig">' + figurSvg({}, 'ok', { px: 150 }) + '</div><div class="wo-stufen" style="--lf:' + L.farbe + '">' + L.woerter.map((w, i) => '<button type="button" class="wo-stufe" data-st="' + i + '"><i style="width:' + Math.round(((i + 1) / L.woerter.length) * 100) + '%"></i><b>' + esc(w) + '</b></button>').reverse().join('') + '</div></div>' +
        '<div class="tk-rueck"></div><div class="kr-knoepfe tk-knoepfe"><button type="button" class="kr-btn haupt" data-w="passt" disabled>So laut ist es ✓</button></div>', { schmal: true, aufgabe: 'Wie laut wäre das Gefühl bei dir? Tipp eine Stufe (' + esc(L.t) + '). Dann „So laut ist es“.' });
      let st = null;
      el2.addEventListener('click', (e) => {
        const b = e.target.closest('.wo-stufe:not([disabled])'); if (!b) return;
        st = +b.dataset.st; el2.querySelectorAll('.wo-stufe').forEach((x) => x.classList.toggle('an', x === b));
        el2.querySelector('.wo-rfig').innerHTML = figurSvg({}, L.gef[st], { px: 150, wackeln: st === L.woerter.length - 1 });
        el2.querySelector('[data-w="passt"]').disabled = false; R.ton('klick');
      });
      await R.warte(el2, '[data-w="passt"]');
      const drin = st >= r.ok[0] && st <= r.ok[1];
      el2.querySelectorAll('.wo-stufe').forEach((b) => { b.disabled = true; const i = +b.dataset.st; b.classList.toggle('bereich', i >= r.ok[0] && i <= r.ok[1]); });
      const wort = L.woerter[st];
      el2.querySelector('.tk-rueck').innerHTML = '<div class="kr-hinweis ' + (drin ? 'gut' : '') + '">' + (drin ? '✓ <b>Passt.</b> „' + esc(wort) + '“ – die meisten würden es ähnlich sagen.' :
        st > r.ok[1] ? '🔊 <b>Ziemlich laut.</b> „' + esc(wort) + '“ – wenn das Wort lauter ist als das Gefühl, wird auch der Streit größer, als er sein muss.' + (st === L.woerter.length - 1 ? ' „' + esc(wort) + '“ heißt: außer Kontrolle. Dann ist erst mal Abstand dran.' : '') :
          '🔈 <b>Ziemlich leise.</b> „' + esc(wort) + '“ – wer ein Gefühl kleiner macht, als es ist, bekommt oft keine Hilfe.') +
        ' Grün markiert: was die meisten sagen würden. Es darf bei dir anders sein.</div>';
      el2.querySelector('.tk-knoepfe').innerHTML = '<button type="button" class="kr-btn haupt" data-w="ok">' + (regler.length < 5 ? 'Nächster Moment ➜' : 'Weiter ➜') + '</button>';
      R.aufgabe('Lies die Rückmeldung. Dann tipp „' + (regler.length < 5 ? 'Nächster Moment' : 'Weiter') + '“.');
      R.ton(drin ? 'pling' : 'klick');
      await R.warte(el2, '[data-w="ok"]');
      regler.push({ id: r.id, st, wort, drin, richtung: drin ? 0 : st > r.ok[1] ? 1 : -1 });
    }
    return { fehler, regler, drin: regler.filter((x) => x.drin).length, lauter: regler.filter((x) => x.richtung > 0).length, leiser: regler.filter((x) => x.richtung < 0).length };
  }

  // ---------- Teil 3: Wörter aus aller Welt ----------
  async function welt() {
    const q = await quiz(R, { kicker: 'Teil 3 · Wörter aus aller Welt', titel: 'Das Wort, das es auf Deutsch nicht gibt', intro: 'Manche Sprachen haben Wörter für Gefühle, die andere nicht haben. Sechs Wörter – was bedeuten sie?', fragen: WELT, zeit: 20 });
    const E = stand.eigen = stand.eigen || { wort: '', sprache: '', drei: ['', '', ''] };
    const el = R.seite('<span class="kr-kicker">Teil 3 · Dein Wort</span><h2 class="kr-h2" data-vor>Und in deiner Sprache?</h2><p class="kr-lead" data-vor>Kennst du ein Gefühlswort aus einer anderen Sprache – oder aus deinem Dialekt? Oder erfinde eins. Erklär es in drei deutschen Wörtern.</p>' +
      '<div class="wo-eigen"><input type="text" class="kr-feld" data-e="wort" maxlength="30" placeholder="Wort, z. B. saudade" value="' + esc(E.wort) + '"><input type="text" class="kr-feld" data-e="sprache" maxlength="30" placeholder="Sprache, z. B. Portugiesisch" value="' + esc(E.sprache) + '">' +
      '<div class="wo-drei">' + [0, 1, 2].map((i) => '<input type="text" class="kr-feld" data-d="' + i + '" maxlength="20" placeholder="Wort ' + (i + 1) + '" value="' + esc(E.drei[i] || '') + '">').join('') + '</div></div>' +
      '<div class="kr-knoepfe"><button type="button" class="kr-btn haupt" data-w="ok">Weiter ➜</button><button type="button" class="kr-btn" data-w="ok">Mir fällt keins ein</button></div>', { schmal: true, aufgabe: 'Schreib ein Gefühlswort aus einer anderen Sprache (oder erfinde eins) und erklär es in drei Wörtern. Oder tipp „Mir fällt keins ein“.' });
    el.addEventListener('keydown', (e) => e.stopPropagation());
    el.addEventListener('input', (e) => { const t = e.target; if (t.dataset.e) E[t.dataset.e] = t.value; if (t.dataset.d) E.drei[+t.dataset.d] = t.value; sichern(); });
    await R.warte(el, '[data-w="ok"]');
    return { ...q, eigen: !!E.wort.trim() };
  }

  // ---------- Abschluss ----------
  function abzeichen() {
    const u = (T().uebersetzer || {}).erg, l = (T().leiter || {}).erg, w = (T().welt || {}).erg;
    return [
      { t: '🗣 Übersetzer', ja: !!u && u.gut >= 4, x: u ? u.gut + ' von 5 Momenten genau übersetzt' : '' },
      { t: '🎚 Feinregler', ja: !!l && l.fehler <= 3 && l.drin >= 4, x: l ? l.drin + ' von 6 Stufen passend, ' + l.fehler + ' Fehler an der Leiter' : '' },
      { t: '🌍 Wortsammler', ja: !!w && w.richtig >= 4, x: w ? w.richtig + ' von 6 Wörtern' + (w.eigen ? ' + ein eigenes' : '') : '' },
    ];
  }
  const OFT = [{ w: 'gut', t: 'gut' }, { w: 'passt', t: 'passt' }, { w: 'egal', t: 'egal' }, { w: 'muede', t: 'müde' }, { w: 'beschissen', t: 'beschissen' }, { w: 'geht', t: 'geht so' }, { w: 'okay', t: 'okay' }, { w: 'chillig', t: 'chillig' }];
  const FEHLT = [{ w: 'wut', t: 'Wut' }, { w: 'angst', t: 'Angst' }, { w: 'trauer', t: 'Trauer' }, { w: 'scham', t: 'Scham' }, { w: 'freude', t: 'Freude' }, { w: 'weiss', t: 'weiß nicht' }];
  const ZU = [{ w: 'freund', t: 'einem Freund / einer Freundin' }, { w: 'lehrer', t: 'einer Lehrperson' }, { w: 'kurs', t: 'hier im Kurs' }, { w: 'mir', t: 'nur mir selbst' }];
  const name = (v, l) => (l.find((o) => o.w === v) || {}).t || v;
  async function abschluss() {
    R.fortschritt(3);
    const a = stand.check = stand.check || { __privat: { heute: true } };
    await fragenSeite(R, { kicker: 'Mein Wortschatz', titel: 'Zum Schluss', a, fragen: [
      { id: 'heute', titel: 'Ein Wort für heute – in jeder Sprache.', art: 'feld', platz: 'Heute bin ich …' },
      { id: 'oft', titel: 'Welche zwei Wörter sagst du am häufigsten, wenn jemand fragt „Wie geht’s?“', text: 'Bis zu zwei.', art: 'chips', mehr: true, optionen: OFT },
      { id: 'fehlt', titel: 'Bei welchem Gefühl fehlen dir am ehesten die Wörter?', art: 'chips', optionen: FEHLT },
      { id: 'zu', titel: 'Diese Woche sage ich einmal genauer, wie es mir geht – zu:', art: 'chips', optionen: ZU },
    ], knopf: 'Meine Wort-Leiter ➜' });
    const cv = await blattMalen();
    const neu = !stand.fertig;
    stand.profil = { datum: new Date().toISOString() }; stand.fertig = true; sichern();
    eintragSichern();
    await blattZeigen(R, { cv, titel: 'Meine Wort-Leiter', datei: 'Meine-Wort-Leiter', qrText: qrText(), text: 'Deine Leitern, dein Wort, dein Plan für die Woche.', privatAnzahl: felder().privat, weiter: 'Fertig ➜' });
    return neu ? 'fertig' : 'zurueck';
  }
  function felder() {
    const a = stand.check || {}, p = a.__privat || {}, g = (id) => !p[id], ok = (v) => beantwortet(v) && v !== NEIN;
    const liste = [
      { id: 'heute', titel: 'Mein Wort für heute', wert: ok(a.heute) ? a.heute : '' },
      { id: 'oft', titel: 'Das sage ich meistens', wert: Array.isArray(a.oft) ? a.oft.map((w) => name(w, OFT)) : ok(a.oft) ? [name(a.oft, OFT)] : [] },
      { id: 'fehlt', titel: 'Da fehlen mir die Wörter', wert: ok(a.fehlt) ? name(a.fehlt, FEHLT) : '' },
      { id: 'zu', titel: 'Genauer sagen will ich es', wert: ok(a.zu) ? name(a.zu, ZU) : '' },
    ].map((f) => ({ ...f, zeigen: g(f.id) && (Array.isArray(f.wert) ? f.wert.length > 0 : !!f.wert) }));
    return { liste, privat: liste.filter((f) => !g(f.id) && (Array.isArray(f.wert) ? f.wert.length : f.wert)).length };
  }
  async function blattMalen() {
    await schriftBereit();
    const { cv, c } = blattNeu();
    kopfband(c, { titel: 'Meine Wort-Leiter', unter: 'REAL TALK #02 · Stunde 1 · Gefühle benennen', rechts: [R.spielerName || ' ', new Date().toLocaleDateString('de-LU')], a1: '#ff9f7a', a2: '#a77bff' });
    const L = 70, B = BLATT_B - 140;
    // drei Leitern
    let y = 250; const bw = (B - 60) / 3, hoch = 430;
    LEITERN.forEach((l, k) => {
      const x = L + k * (bw + 30);
      schrift(c, 30, 900, l.farbe); c.fillText(l.t.toUpperCase(), x, y);
      const y0 = y + 26, n = l.woerter.length, sh = (hoch - 40) / 4;
      c.strokeStyle = l.farbe; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + 18, y0); c.lineTo(x + 18, y0 + hoch); c.moveTo(x + bw - 18, y0); c.lineTo(x + bw - 18, y0 + hoch); c.stroke();
      for (let i = 0; i < 4; i++) {
        const yy = y0 + hoch - 30 - i * sh;
        c.lineWidth = 5; c.beginPath(); c.moveTo(x + 18, yy + 14); c.lineTo(x + bw - 18, yy + 14); c.stroke();
        if (i < n) { c.fillStyle = '#fff'; rund(c, x + 34, yy - 30, bw - 68, 40, 12); c.fill(); schrift(c, 24, 900, '#1d2233'); c.textAlign = 'center'; c.fillText(l.woerter[i], x + bw / 2, yy - 2); c.textAlign = 'left'; }
      }
      schrift(c, 17, 800, '#8a90a2'); c.fillText('leise ⬇   ⬆ laut', x + 26, y0 + hoch + 34);
    });
    y += hoch + 110;
    // Lios Übersetzung
    const u = (T().uebersetzer || {}).erg;
    schrift(c, 21, 900, '#7a5cff'); c.fillText('STATT „BESCHISSEN“ KANN MAN SAGEN', L, y); y += 38;
    schrift(c, 24, 800, '#1d2233');
    const woerter = [...new Set(MOMENTE.flatMap((m, i) => ((u && u.erg[i]) ? u.erg[i].gew.filter((o) => m.passt.includes(o)) : []).concat(m.passt.slice(0, 1))))].filter((w) => !['stolz', 'erleichtert', 'aufgedreht'].includes(w));
    y = umbruch(c, woerter.join(' · '), L, y, B, 32, 2) + 18;
    // eigenes Wort
    const E = stand.eigen || {};
    if ((E.wort || '').trim()) {
      c.fillStyle = '#f3efff'; rund(c, L, y, B, 120, 22); c.fill();
      schrift(c, 18, 900, '#7a5cff'); c.fillText('MEIN WORT' + (E.sprache ? ' · ' + E.sprache.toUpperCase() : ''), L + 28, y + 38);
      schrift(c, 40, 900, '#1d2233'); c.fillText(E.wort.trim(), L + 28, y + 90);
      const w = c.measureText(E.wort.trim()).width;
      schrift(c, 24, 800, '#4a5068'); c.fillText('= ' + (E.drei || []).filter((x) => (x || '').trim()).join(', '), L + 48 + w, y + 88);
      y += 150;
    }
    const { liste } = felder();
    liste.filter((f) => f.zeigen).forEach((f) => { schrift(c, 17, 900, '#8a90a2'); c.fillText(f.titel.toUpperCase(), L, y); schrift(c, 24, 800, '#1d2233'); y = umbruch(c, Array.isArray(f.wert) ? f.wert.join(', ') : f.wert, L, y + 32, B, 30, 2) + 14; });
    if (y < BLATT_H - 220) {
      schrift(c, 21, 900, '#7a5cff'); c.fillText('DIESE WOCHE', L, y + 10);
      schrift(c, 22, 800, '#1d2233'); umbruch(c, 'Wenn jemand fragt „Wie geht’s?“, sag einmal ein genaueres Wort als „gut“ oder „beschissen“.', L, y + 44, B - 140, 30, 2);
      c.strokeStyle = '#1d2233'; c.lineWidth = 4; rund(c, L + B - 100, y + 16, 90, 70, 16); c.stroke();
    }
    fuss(c, 'Annexe Junglinster · REAL TALK · Gefühle sind Nachrichten · Antworten „nur für mich“ stehen nicht hier');
    return cv;
  }
  function qrText() { const { liste } = felder(); const E = stand.eigen || {}; return ['MEINE WORT-LEITER' + (R.spielerName ? ' · ' + R.spielerName : ''), ...LEITERN.map((l) => l.t + ': ' + l.woerter.join(' → ')), E.wort ? 'Mein Wort: ' + E.wort + (E.sprache ? ' (' + E.sprache + ')' : '') + ' = ' + (E.drei || []).filter(Boolean).join(', ') : '', ...liste.filter((f) => f.zeigen).map((f) => f.titel + ': ' + (Array.isArray(f.wert) ? f.wert.join(', ') : f.wert))].filter(Boolean).join('\n').slice(0, 1200); }
  function eintragSichern() {
    const u = (T().uebersetzer || {}).erg, l = (T().leiter || {}).erg, w = (T().welt || {}).erg, E = stand.eigen || {};
    const ab = abzeichen(), { liste } = felder();
    const lehrer = [
      ['Übersetzer', u ? u.gut + ' von 5 genau · gewählt: ' + u.erg.map((x) => x.gew.join('/')).join(' · ') : '–'],
      ['Laut-Leiter', l ? l.fehler + ' Fehler beim Ordnen' : '–'],
      ['Wie laut?', l ? l.drin + ' von 6 im üblichen Bereich' + (l.lauter ? ' · ' + l.lauter + '× lauter' : '') + (l.leiser ? ' · ' + l.leiser + '× leiser' : '') : '–'],
      ['Wörter aus aller Welt', w ? w.richtig + ' von ' + w.von + ' (' + w.punkte + ' Punkte)' : '–'],
      ['Eigenes Wort', (E.wort || '').trim() ? E.wort.trim() + (E.sprache ? ' (' + E.sprache + ')' : '') + ' = ' + (E.drei || []).filter(Boolean).join(', ') : 'keins'],
    ];
    fertig({ code: CODE, art: 'spiel', datum: new Date().toISOString(), min: Math.max(1, Math.round((Date.now() - stand.t0) / 60000)),
      spiel: { sterne: ab.map((x) => [x.t + ' · ' + x.x, x.ja ? 1 : 0, 1]), lehrer, blatt: liste.filter((f) => f.zeigen).map((f) => [f.titel + ':', Array.isArray(f.wert) ? f.wert.join(', ') : f.wert]), fragen: FRAGEN_GRUPPE, belohnt: ab.every((x) => x.ja) },
      frage: FRAGEN_GRUPPE[0], satz: '', skillJa: ab.filter((x) => x.ja).length, skillVon: 3, entscheidungen: [], momente: [], notizen: [], skalen: [] });
  }
  async function lauf() {
    return ablauf(R, stand, {
      hero: { emoji: '💬', kicker: 'REAL TALK #02 · Stunde 1 · Gefühle benennen', titel: 'Mehr als zwei Wörter', text: 'Lio hat nur „gut“ und „beschissen“. Du übersetzt seinen Tag, baust drei Laut-Leitern – und sammelst Gefühlswörter aus aller Welt.',
        unter: () => { const ab = abzeichen(); return ab.map((x) => (x.ja ? '' : '<span style="opacity:.45">') + x.t + (x.ja ? '' : '</span>')).join(' · ') + ' · ' + (ab.every((x) => x.ja) ? '💬 Spur „Gefühle“ verdient' : 'alle drei = Spur „Gefühle“'); } },
      teile: [
        { id: 'uebersetzer', t: 'Der Übersetzer', sy: '🗣', x: 'Fünf Momente aus Lios Tag. Was fühlt er wirklich?', lauf: uebersetzer, marke: (e) => e.gut + '/5 genau' },
        { id: 'leiter', t: 'Die Laut-Leiter', sy: '🪜', x: 'Von genervt bis rasend. Wie laut ist es wirklich?', lauf: leiter, marke: (e) => e.drin + '/6 passend' },
        { id: 'welt', t: 'Wörter aus aller Welt', sy: '🌍', x: 'Saudade, Gigil, Fremdschämen – und dein Wort.', lauf: welt, marke: (e) => e.richtig + '/6' },
      ],
      schluss: { sy: '📄', t: 'Meine Wort-Leiter', x: 'Vier kurze Fragen, dann dein Blatt.' },
      abschluss, nachTeil: () => { if (stand.fertig) eintragSichern(); },
    });
  }
  return { lauf, eintragSichern };
}
