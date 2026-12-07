// Prüfungs-Training Français · Module 4 « Médias et stars » (A2.1: films, séries, journal télévisé, presse, professions).
// Inhalte: Modulheft tools/hefte/inhalt/franzoesisch-m4.mjs (mots interrogatifs, médias, métiers au féminin, qualités, pluriel en -aux,
// comparatif et superlatif, meilleur/mieux, passé composé avec avoir et être, naître, dates, déjà/jamais/pas encore, pronom y,
// savoir/connaître, ce que/ce qui, il y a trop de / il manque / aucun).
// 7 Etappen = 7 Teile des Tests (Ex. 1–7), zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben.
// Getestet wird nur Französisch, erklärt wird auf Deutsch. Alle Personen (auch die „Stars“), Medien, Filme und Ereignisse: ausgedacht.
import { esc, zufall, mischen, ganz, wahlAus, lead, achtung, trick, regeln, soTest, tabelle, textKasten, hoerKnopf, woerter } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), warum, ...x });
const K = (frage, kacheln, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// Lückensatz zum Schreiben: Die Frage ist nur der Hinweis, der Satz steht um das Eingabefeld herum
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, ...x });
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const klein1 = (s) => s.charAt(0).toLowerCase() + s.slice(1);
// Satz mit eingesetzter Lösung (ohne Leerzeichen nach j’, l’, d’) – als Text und mit fetter Lösung
const voll = (s, r) => s.replace('___', r).replace(/’ /g, '’');
const fett = (s, r) => esc(s).replace('___', '<b>' + esc(r) + '</b>').replace(/’<\/b> /g, '’</b>');
// Französisches Beispiel mit 🔊
const fr = (s) => s + ' ' + hoerKnopf(s);
const hoerAlle = (t, was = 'Alle Formen anhören') => '<p class="kr-leise">' + hoerKnopf(t) + ' ' + was + '</p>';
// Beispiele: Französisch mit 🔊 und deutscher Bedeutung · Schritte „So gehst du vor“
const bsp = (f, de) => f + ' ' + hoerKnopf(f) + (de ? ' <span class="pf-leise">= ' + de + '</span>' : '');
const beispiele = (paare) => regeln(paare.map(([f, de]) => bsp(f, de)));
const schritte = (zeilen, titel = 'So gehst du vor:') => '<p><b>' + titel + '</b></p><ol class="pf-schritte">' + zeilen.map((z) => '<li>' + z + '</li>').join('') + '</ol>';
const de = (z) => '<br><small>= ' + z + '</small>';
// Themen-Filter für ① Lernen (karte@thema): nur Beispiele, die schon erklärt sind – ohne thema der ganze Pool
const ausThema = (pool, thema, filter) => { const p = thema && filter[thema] ? pool.filter(filter[thema]) : pool; return zufall(p.length ? p : pool); };
// Lückensatz: bis Stufe 1 antippen, ab Stufe 2 selbst schreiben
function LK(b, { satz, r, falsche = [], warum, consigne, hinweis, klein = '', alt = [], optionen = null, vorFrage = '', hoer = null }) {
  const hoerNach = hoer || voll(satz, r);
  if (b < 2) return W(vorFrage + lueckeSatz(satz) + (klein ? ' <small>(' + klein + ')</small>' : ''), r, falsche, warum, { consigne, hoerNach, ...(optionen ? { optionen } : {}) });
  return TL(vorFrage + hinweis, satz, [r, ...alt], warum, { consigne, hoerNach });
}
// Satz in Kacheln: Satzzeichen hängen am Wort davor, der Schlusspunkt fällt weg
const kachelnAus = (s) => s.replace(/\s*[.?!]$/, '').split(' ').reduce((a, w) => (/^[!?:,]$/.test(w) && a.length ? (a[a.length - 1] += ' ' + w, a) : (a.push(w), a)), []);
// Ganzer Satz: Stufe 0 antippen, Stufe 1 Kacheln, ab Stufe 2 selbst schreiben
function SATZ(b, { frage, r, falsche, warum, consigne, alt = [] }) {
  if (b === 0) return W(frage, r, falsche, warum, { consigne, hoerNach: r });
  if (b === 1) return K(frage + '<br><small>Bau den Satz.</small>', kachelnAus(r), [r], warum, { consigne, hoerNach: r });
  return T(frage, [r, ...alt], warum, { breit: true, consigne, hoerNach: r });
}
const PERS = { je: 'je', tu: 'tu', il: 'il / elle / on', nous: 'nous', vous: 'vous', ils: 'ils / elles' };

// ---------- Etappe 1: Médias et questions ----------
const QW = ['qui', 'qu’est-ce que', 'où', 'quand', 'comment', 'pourquoi', 'combien'];
const INTERRO = [['___ a chanté samedi soir ? – Nora Valen.', 'Qui', 'eine Person'], ['___ est le concert ? – À Esch-sur-Alzette.', 'Où', 'einen Ort'], ['Le concert est ___ ? – Samedi soir.', 'quand', 'eine Zeit'],
  ['Ils ont planté ___ d’arbres ? – 200.', 'combien', 'eine Zahl'], ['___ les bus sont en retard ? – Parce qu’un camion est en panne.', 'Pourquoi', 'einen Grund (parce que)'], ['___ tu viens au festival ? – En bus.', 'Comment', 'die Art und Weise'],
  ['___ tu lis ? – Un article sur le sport.', 'Qu’est-ce que', 'eine Sache'], ['___ a gagné la finale ? – Les filles de Wiltz.', 'Qui', 'eine Person'], ['Le journal télévisé commence ___ ? – À 20 heures.', 'quand', 'eine Zeit'],
  ['___ tu écoutes le matin ? – La radio des jeunes.', 'Qu’est-ce que', 'eine Sache'], ['Tu lis le journal ___ ? – Sur mon portable.', 'comment', 'die Art und Weise'], ['___ est la bibliothèque ? – Derrière la mairie.', 'Où', 'einen Ort'],
  ['La place de cinéma coûte ___ ? – Huit euros.', 'combien', 'eine Zahl, einen Preis'], ['___ tu ne regardes pas la télé ? – Parce que je préfère les podcasts.', 'Pourquoi', 'einen Grund (parce que)']];
const MEDIEN = [['On le lit. Il a des articles et des photos. Il sort tous les jours.', 'le journal'], ['On l’écoute dans la voiture ou dans la cuisine.', 'la radio'],
  ['Ce sont les nouvelles à la télévision, par exemple à 20 heures.', 'le journal télévisé'], ['C’est une émission audio sur internet. On l’écoute quand on veut.', 'le podcast'],
  ['Cette personne écrit des articles ou fait des reportages.', 'le / la journaliste'], ['Ce sont des nouvelles très courtes à la radio.', 'le flash info'],
  ['Il sort chaque semaine ou chaque mois, avec beaucoup de photos.', 'le magazine'], ['C’est le texte d’un ou d’une journaliste dans le journal.', 'l’article'],
  ['C’est une page sur internet, par exemple d’un journal ou d’une école.', 'le site internet']];
const FRAGEN = [
  { a: 'Je lis le journal sur mon portable.', hint: 'comment est-ce que · tu · lire le journal', r: 'Comment est-ce que tu lis le journal ?', alt: ['Comment tu lis le journal ?', 'Tu lis le journal comment ?', 'Comment lis-tu le journal ?'], falsch: ['Comment est-ce que tu lit le journal ?', 'Comment est-ce tu lis le journal ?', 'Où est-ce que tu lis le journal ?'] },
  { a: 'J’écoute la radio le matin.', hint: 'quand est-ce que · tu · écouter la radio', r: 'Quand est-ce que tu écoutes la radio ?', alt: ['Tu écoutes la radio quand ?', 'Quand écoutes-tu la radio ?', 'Quand tu écoutes la radio ?'], falsch: ['Quand est-ce que tu écoute la radio ?', 'Quand est-ce tu écoutes la radio ?', 'Pourquoi est-ce que tu écoutes la radio ?'] },
  { a: 'Je regarde une série policière.', hint: 'qu’est-ce que · tu · regarder', r: 'Qu’est-ce que tu regardes ?', alt: ['Tu regardes quoi ?', 'Que regardes-tu ?'], falsch: ['Qu’est-ce que tu regarde ?', 'Qu’est-ce tu regardes ?', 'Qui est-ce que tu regardes ?'] },
  { a: 'Nora Valen chante ce soir.', hint: 'qui · chanter ce soir', r: 'Qui chante ce soir ?', alt: ['Qui est-ce qui chante ce soir ?'], falsch: ['Qui chantent ce soir ?', 'Qu’est-ce que chante ce soir ?', 'Où chante ce soir ?'] },
  { a: 'Le concert est à Esch-sur-Alzette.', hint: 'où · être · le concert', r: 'Où est le concert ?', alt: ['Le concert est où ?'], falsch: ['Où es le concert ?', 'Où sont le concert ?', 'Quand est le concert ?'] },
  { a: 'Le bus est en retard parce qu’un camion est en panne.', hint: 'pourquoi · le bus · être en retard', r: 'Pourquoi le bus est en retard ?', alt: ['Pourquoi est-ce que le bus est en retard ?', 'Pourquoi le bus est-il en retard ?'], falsch: ['Pourquoi le bus es en retard ?', 'Pourquoi est-ce le bus est en retard ?', 'Comment le bus est en retard ?'] },
  { a: 'Le concert a duré deux heures.', hint: 'combien de temps · durer (passé composé) · le concert', r: 'Combien de temps a duré le concert ?', alt: ['Le concert a duré combien de temps ?', 'Combien de temps est-ce que le concert a duré ?', 'Combien de temps le concert a-t-il duré ?', 'Combien de temps le concert a duré ?'], falsch: ['Combien de temps a duré la concert ?', 'Combien de temps est duré le concert ?', 'Combien temps a duré le concert ?'] },
  { a: 'Il y a 3000 personnes au concert.', hint: 'il y a · combien de personnes · au concert', r: 'Il y a combien de personnes au concert ?', alt: ['Combien de personnes y a-t-il au concert ?', 'Combien de personnes est-ce qu’il y a au concert ?', 'Combien de personnes il y a au concert ?'], falsch: ['Il y a combien des personnes au concert ?', 'Il y a combien personnes au concert ?', 'Il y a combien de personne au concert ?'] }];
const NEWS = [{ s: 'Mardi dernier, 60 élèves ont planté 200 arbres à Ettelbruck.', qui: '60 élèves', quoi: 'ils ont planté 200 arbres', ou: 'à Ettelbruck', quand: 'mardi dernier' },
  { s: 'Samedi soir, Nora Valen a chanté devant 3000 personnes à Esch-sur-Alzette.', qui: 'Nora Valen', quoi: 'elle a chanté devant 3000 personnes', ou: 'à Esch-sur-Alzette', quand: 'samedi soir' },
  { s: 'Hier soir, les filles de Wiltz ont gagné la finale de basket à Luxembourg.', qui: 'les filles de Wiltz', quoi: 'elles ont gagné la finale de basket', ou: 'à Luxembourg', quand: 'hier soir' },
  { s: 'Ce matin, un camion est tombé en panne entre Mersch et Ettelbruck.', quoi: 'un camion est tombé en panne', ou: 'entre Mersch et Ettelbruck', quand: 'ce matin', extra: 'les bus' },
  { s: 'Vendredi dernier, notre classe a gagné le grand quiz des écoles à la bibliothèque de Mersch.', qui: 'notre classe', quoi: 'elle a gagné le grand quiz des écoles', ou: 'à la bibliothèque de Mersch', quand: 'vendredi dernier' },
  { s: 'Lundi matin, à Hosingen, une vache est sortie de son pré.', quoi: 'une vache est sortie de son pré', ou: 'à Hosingen', quand: 'lundi matin', extra: 'la police' },
  { s: 'Dimanche, 500 coureurs ont fait la course de 5 km dans le parc de Mersch.', qui: '500 coureurs', quoi: 'ils ont fait la course de 5 km', ou: 'dans le parc de Mersch', quand: 'dimanche' }];
const W5 = { qui: ['Qui ?', 'einer Person'], quoi: ['Quoi ?', 'dem, was passiert ist'], ou: ['Où ?', 'einem Ort'], quand: ['Quand ?', 'einer Zeit'] };
const C_QW = ['Complète avec le bon mot interrogatif.', 'Ergänze das richtige Fragewort.'];
const C_MEDIA = ['Quel média ? Choisis le bon mot.', 'Welches Medium? Wähle das richtige Wort.'];
const C_FRAGE = ['Écris la question.', 'Schreib die passende Frage.'];
const C_NEWS = ['Lis la nouvelle. Trouve l’information.', 'Lies die Nachricht. Finde die Information.'];
const E1 = {
  id: 'medias', t: 'Médias et questions', sy: '📰', farbe: '#5ec8ff', ex: 'Ex. 1', punkte: 8,
  imTest: [C_QW, C_FRAGE, C_NEWS],
  regeln: [
    { t: 'Die Fragewörter', kurz: '<b>qui ?</b> Person · <b>qu’est-ce que ?</b> Sache · <b>où ?</b> Ort · <b>quand ?</b> Zeit · <b>comment ?</b> wie · <b>pourquoi ?</b> warum · <b>combien (de) ?</b> wie viel',
      html: () => lead('Das Fragewort sagt, was du wissen willst. Im Test steht die <b>Antwort</b> schon da – sie zeigt dir das Fragewort.') +
        schritte(['<b>Lies die Antwort</b> hinter dem Strich (–).', '<b>Was nennt sie?</b> Eine Person, einen Ort, eine Zeit, eine Zahl …', '<b>Fragewort</b> aus der Tabelle nehmen. Am Satzanfang groß: Qui, Où …']) +
        tabelle(['Fragewort', 'Deutsch', 'Antwort nennt'], [['qui ?', 'wer?', 'eine Person'], ['qu’est-ce que ?', 'was?', 'eine Sache'], ['où ?', 'wo? wohin?', 'einen Ort'], ['quand ?', 'wann?', 'eine Zeit'], ['comment ?', 'wie?', 'die Art (en bus …)'], ['pourquoi ?', 'warum?', 'einen Grund: parce que …'], ['combien ?', 'wie viel?', 'eine Zahl, einen Preis']]) +
        beispiele([['Qui a gagné ? – Les filles de Wiltz.', 'Wer hat gewonnen? – Die Mädchen aus Wiltz.'], ['Où est le concert ? – À Esch.', 'Wo ist das Konzert? – In Esch.']]) +
        achtung('<b>qui</b> (wer) und <b>qu’est-ce que</b> (was) nicht verwechseln: Person → qui · Sache → qu’est-ce que.') +
        soTest(C_QW[0], C_QW[1], L + ' a chanté samedi soir ? – Nora Valen.', '<b>Qui</b> a chanté samedi soir ?'),
      aufgaben: ['interro', 'interro', 'interro'] },
    { t: 'Fragen selbst schreiben', kurz: 'Fragewort + <b>est-ce que</b> + Satz: <b>Quand est-ce que</b> tu écoutes la radio ? · oder kurz: Tu écoutes la radio <b>quand</b> ?',
      html: () => lead('Im Test steht eine Antwort. Du schreibst die Frage dazu.') +
        schritte(['<b>Fragewort</b> finden (wie in Regel 1).', '<b>Frage bauen:</b> Fragewort + <b>est-ce que</b> + <b>tu</b> + Verb + Rest.', '<b>Verb</b> für tu: j’écoute → tu écout<b>es</b>.']) +
        tabelle(['Antwort', 'Frage'], [['J’écoute la radio le matin.', fr('Quand est-ce que tu écoutes la radio ?') + de('Wann hörst du Radio?')], ['Je lis le journal sur mon portable.', fr('Comment est-ce que tu lis le journal ?') + de('Wie liest du die Zeitung?')], ['Je regarde une série.', fr('Qu’est-ce que tu regardes ?') + de('Was schaust du?')], ['Nora Valen chante.', fr('Qui chante ?') + de('Wer singt?')]]) +
        achtung('Fragst du mit <b>qui</b> nach der Person, die etwas tut, kommt direkt das Verb: <b>Qui chante</b> ce soir ? Mit être geht es kurz: <b>Où est</b> le concert ?') +
        soTest(C_FRAGE[0], C_FRAGE[1], 'Réponse : « J’écoute la radio le matin. »', 'Quand est-ce que tu écoutes la radio ?'),
      aufgaben: ['question', 'question'] },
    { t: 'Die Medien', kurz: 'la presse écrite: <b>le journal</b>, <b>le magazine</b>, <b>l’article</b> · audiovisuell: <b>la radio</b>, <b>la télévision</b>, <b>le journal télévisé</b> · internet: <b>le site</b>, <b>le podcast</b>',
      html: () => lead('Wo bekommst du Nachrichten? Das sind die wichtigsten Wörter:') +
        woerter([['le journal', 'die Zeitung'], ['le magazine', 'die Zeitschrift'], ['l’article', 'der Artikel'], ['la radio', 'das Radio'], ['la télévision', 'das Fernsehen'], ['le journal télévisé', 'die Nachrichten im TV'], ['le flash info', 'Kurznachrichten'], ['le site internet', 'die Webseite'], ['le podcast', 'der Podcast'], ['le / la journaliste', 'Journalist/in']]) +
        hoerAlle('le journal, le magazine, l’article, la radio, la télévision, le journal télévisé, le flash info, le site internet, le podcast, le journaliste', 'Wörter anhören') +
        schritte(['Lies die Beschreibung und such das <b>Schlüsselwort</b>: on <b>lit</b> (man liest) · on <b>écoute</b> (man hört) · à la <b>télévision</b> · sur <b>internet</b>.', 'Wähl das passende Medium.']) +
        achtung('<b>le journal</b> = die Zeitung · <b>le journal télévisé</b> = die Nachrichten im Fernsehen. Nicht verwechseln!') +
        soTest(C_MEDIA[0], C_MEDIA[1], '« On l’écoute dans la voiture ou dans la cuisine. »', '<b>la radio</b>'),
      aufgaben: ['medium', 'medium'] },
    { t: 'Eine Nachricht: qui ? quoi ? où ? quand ?', kurz: 'Eine gute Nachricht antwortet auf <b>qui ? quoi ? où ? quand ?</b> – Zeit und Ort stehen oft am Anfang.',
      html: () => lead('Eine kurze Nachricht (une nouvelle brève) beantwortet vier Fragen. Such sie im Satz:') +
        tabelle(['Frage', 'im Satz', 'Deutsch'], [['Quand ?', '<b>Mardi dernier</b>', 'wann? – eine Zeit'], ['Qui ?', '<b>60 élèves</b>', 'wer? – eine Person'], ['Quoi ?', '<b>ont planté 200 arbres</b>', 'was? – was passiert ist'], ['Où ?', '<b>à Ettelbruck</b>', 'wo? – ein Ort']]) +
        beispiele([['Mardi dernier, 60 élèves ont planté 200 arbres à Ettelbruck.', 'Letzten Dienstag haben 60 Schüler in Ettelbruck 200 Bäume gepflanzt.']]) +
        schritte(['<b>Lies die Frage:</b> Qui, Quoi, Où oder Quand?', '<b>Tipp den passenden Teil an.</b> Ein Ort hat oft à oder dans · eine Zeit: lundi, hier soir, ce matin.']) +
        achtung('<b>Quoi ?</b> fragt nach dem, was passiert ist – das ist meistens der Teil mit dem <b>Verb</b>: ils ont planté 200 arbres.') +
        soTest(C_NEWS[0], C_NEWS[1], '« Hier soir, les filles de Wiltz ont gagné la finale à Luxembourg. » <b>Où ?</b>', '<b>à Luxembourg</b>'),
      aufgaben: ['news', 'news'] },
  ],
  karten: {
    interro: { t: 'qui, où, quand, comment …', gen: (b) => {
      const [satz, r, was] = zufall(INTERRO), opt = /^[A-ZÀ-Ý]/.test(r) ? QW.map(gross) : QW;
      return LK(b, { satz, r, falsche: opt, warum: 'Die Antwort nennt ' + was + ' → <b>' + esc(r) + '</b>: ' + fett(satz, r), consigne: C_QW, alt: /^[A-ZÀ-Ý]/.test(r) ? [klein1(r)] : [], hinweis: 'Ergänze das Fragewort (qui, qu’est-ce que, où, quand, comment, pourquoi, combien).' });
    } },
    medium: { t: 'Die Medien', gen: () => {
      const [def, r] = zufall(MEDIEN);
      return W('« ' + esc(def) + ' » – Qu’est-ce que c’est ?', r, MEDIEN.map((x) => x[1]), '« ' + esc(def) + ' » → <b>' + esc(r) + '</b>', { consigne: C_MEDIA, hoerNach: r });
    } },
    question: { t: 'Fragen schreiben', gen: (b) => {
      const f = zufall(FRAGEN), warum = 'Die Frage zur Antwort „' + esc(f.a) + '“: <b>' + esc(f.r) + '</b>';
      if (b === 0) return W('Antwort: <b>« ' + esc(f.a) + ' »</b> – Welche Frage passt?', f.r, f.falsch, warum, { consigne: C_FRAGE, hoerNach: f.r });
      if (b === 1) return K('Antwort: <b>« ' + esc(f.a) + ' »</b><br>Bau die Frage: <small>' + esc(f.hint) + '</small>', kachelnAus(f.r), [f.r], warum, { consigne: C_FRAGE, hoerNach: f.r });
      return T('Antwort: <b>« ' + esc(f.a) + ' »</b><br>Schreib die Frage: <small>' + esc(f.hint) + '</small>', [f.r, ...f.alt], warum, { breit: true, consigne: C_FRAGE, hoerNach: f.r });
    } },
    news: { t: 'qui ? quoi ? où ? quand ?', gen: () => {
      const n = zufall(NEWS), k = zufall(['quoi', 'ou', 'quand', ...(n.qui ? ['qui'] : [])]), teileN = [n.quoi, n.ou, n.quand, n.qui || n.extra];
      return W('« ' + esc(n.s) + ' »<br><b>' + W5[k][0] + '</b>', n[k], [], W5[k][0] + ' fragt nach ' + W5[k][1] + ' → <b>' + esc(n[k]) + '</b>', { optionen: mischen(teileN), consigne: C_NEWS, hoerNach: n.s });
    } },
  },
  test: () => [['interro', 1], ['interro', 1], ['interro', 1], ['medium', 1], ['question', 2], ['news', 1], ['news', 1]],
  spiel: { t: 'Question-Blitz', sy: '❓', was: 'qui, où, quand, combien? Tipp schnell das passende Fragewort.', karten: ['interro', 'medium', 'news'] },
};

// ---------- Etappe 2: Les métiers et les qualités ----------
const METIER = [['acteur', 'actrice', ['acteuse', 'acteure', 'actrise'], '-teur → -trice'], ['chanteur', 'chanteuse', ['chantrice', 'chanteure', 'chanteuze'], 'chanter → chant<b>euse</b> (-eur → -euse)'],
  ['présentateur', 'présentatrice', ['présentateuse', 'présentateure', 'présentatrise'], '-teur → -trice'], ['cuisinier', 'cuisinière', ['cuisinieuse', 'cuisiniere', 'cuisinie'], '-ier → -ière'],
  ['journaliste', 'journaliste', ['journalistesse', 'journalisteuse', 'journalistine'], 'endet schon auf -e → bleibt gleich'], ['photographe', 'photographe', ['photographeuse', 'photographesse', 'photographine'], 'endet schon auf -e → bleibt gleich'],
  ['danseur', 'danseuse', ['danstrice', 'danseure', 'danseuze'], 'danser → dans<b>euse</b> (-eur → -euse)'], ['infirmier', 'infirmière', ['infirmieuse', 'infirmiere', 'infirmièrre'], '-ier → -ière'],
  ['musicien', 'musicienne', ['musiciene', 'musicientrice', 'musicieuse'], '-ien → -ienne (doppeltes n)'], ['vendeur', 'vendeuse', ['vendrice', 'vendeure', 'vendeuze'], 'vendre → vend<b>euse</b> (-eur → -euse)'],
  ['directeur', 'directrice', ['directeuse', 'directeure', 'directrise'], '-teur → -trice'], ['boulanger', 'boulangère', ['boulangeuse', 'boulangere', 'boulangerre'], '-er → -ère'],
  ['serveur', 'serveuse', ['servrice', 'serveure', 'serveuze'], 'servir → serv<b>euse</b> (-eur → -euse)'], ['animateur', 'animatrice', ['animateuse', 'animateure', 'animatrise'], '-teur → -trice']];
const QADJ = { créatif: ['créatif', 'créative', 'créatifs', 'créatives'], sérieux: ['sérieux', 'sérieuse', 'sérieux', 'sérieuses'], curieux: ['curieux', 'curieuse', 'curieux', 'curieuses'], patient: ['patient', 'patiente', 'patients', 'patientes'],
  organisé: ['organisé', 'organisée', 'organisés', 'organisées'], sportif: ['sportif', 'sportive', 'sportifs', 'sportives'], courageux: ['courageux', 'courageuse', 'courageux', 'courageuses'], gentil: ['gentil', 'gentille', 'gentils', 'gentilles'] };
const QFEHL = { créatif: ['créatife', 'créatifes'], sérieux: ['sérieuxe', 'sérieuxs'], curieux: ['curieuxe', 'curieuxs'], sportif: ['sportife'], courageux: ['courageuxe'], gentil: ['gentile'], patient: ['patiantes'], organisé: ['organisé'] };
const QWER = ['masculin singulier', 'féminin singulier', 'masculin pluriel', 'féminin pluriel'];
const QUAL = [['créatif', 'Inès est très ___.', 1, 'Inès = elle'], ['sérieux', 'Ils sont ___ et organisés.', 2, 'ils'], ['curieux', 'Mia est ___ : elle pose beaucoup de questions.', 1, 'Mia = elle'],
  ['patient', 'Les présentatrices sont ___.', 3, 'les présentatrices = elles'], ['organisé', 'Ma sœur est très ___.', 1, 'ma sœur = elle'], ['sportif', 'Elle est ___ : elle fait du basket et du vélo.', 1, 'elle'],
  ['courageux', 'La journaliste est ___.', 1, 'la journaliste = elle'], ['créatif', 'Les garçons du club vidéo sont ___.', 2, 'les garçons = ils'], ['sérieux', 'Inès est ___ : elle fait toujours ses devoirs.', 1, 'Inès = elle'],
  ['curieux', 'Mes frères sont ___.', 2, 'mes frères = ils'], ['gentil', 'La vendeuse est très ___.', 1, 'la vendeuse = elle'], ['patient', 'Le caméraman est ___.', 0, 'le caméraman = il']];
const PLUR = [['un journal → des ___', 'journaux', ['journals', 'journauxs', 'journal'], '-al → -aux'], ['un animal → des ___', 'animaux', ['animals', 'animauxs', 'animal'], '-al → -aux'],
  ['un métier → des ___', 'métiers', ['métieres', 'métierx', 'métier'], '+ s'], ['un bateau → des ___', 'bateaux', ['bateaus', 'bateauxs', 'bateau'], '-eau → -eaux'],
  ['un cheval → des ___', 'chevaux', ['chevals', 'chevauxs', 'cheval'], '-al → -aux'], ['un gâteau → des ___', 'gâteaux', ['gâteaus', 'gâteau', 'gâtaux'], '-eau → -eaux'],
  ['un jeu → des ___', 'jeux', ['jeus', 'jeu', 'jeuxs'], '-eu → -eux'], ['un prix → des ___', 'prix', ['prixs', 'prixes', 'prixe'], 'endet schon auf -x → bleibt gleich'],
  ['un film → des ___', 'films', ['filmes', 'filmx', 'film'], '+ s'], ['un hôpital → des ___', 'hôpitaux', ['hôpitals', 'hôpital', 'hôpitauxs'], '-al → -aux'],
  ['un journaliste → des ___', 'journalistes', ['journalistex', 'journalistaux', 'journaliste'], '+ s']];
const VOUSQ = [['Tu fais quel métier ?', 'Vous faites quel métier ?', ['Vous faisez quel métier ?', 'Vous fais quel métier ?', 'Tu faites quel métier ?']],
  ['Tu travailles ici depuis quand ?', 'Vous travaillez ici depuis quand ?', ['Vous travailles ici depuis quand ?', 'Vous travaillons ici depuis quand ?', 'Tu travaillez ici depuis quand ?']],
  ['Qu’est-ce que tu aimes dans ton métier ?', 'Qu’est-ce que vous aimez dans votre métier ?', ['Qu’est-ce que vous aimez dans ton métier ?', 'Qu’est-ce que vous aimes dans votre métier ?', 'Qu’est-ce que tu aimez dans votre métier ?']],
  ['Tu peux répéter ?', 'Vous pouvez répéter ?', ['Vous peux répéter ?', 'Vous pouvons répéter ?', 'Vous peuvez répéter ?']],
  ['Tu as commencé à quel âge ?', 'Vous avez commencé à quel âge ?', ['Vous as commencé à quel âge ?', 'Vous êtes commencé à quel âge ?', 'Vous avons commencé à quel âge ?']],
  ['Tu es journaliste ?', 'Vous êtes journaliste ?', ['Vous es journaliste ?', 'Vous est journaliste ?', 'Vous êtez journaliste ?']],
  ['Tu chantes en français ?', 'Vous chantez en français ?', ['Vous chantes en français ?', 'Vous chantons en français ?', 'Vous chanter en français ?']],
  ['Tu vas sortir un nouvel album ?', 'Vous allez sortir un nouvel album ?', ['Vous allons sortir un nouvel album ?', 'Vous vas sortir un nouvel album ?', 'Vous aller sortir un nouvel album ?']]];
const C_FEM = ['Écris le métier au féminin.', 'Schreib den Beruf in der weiblichen Form.'];
const C_QUAL = ['Accorde la qualité.', 'Pass die Eigenschaft an.'];
const C_PLUR = ['Écris le pluriel.', 'Schreib die Mehrzahl.'];
const C_VOUS = ['Écris la question pour un adulte (vous).', 'Schreib die Frage für einen Erwachsenen (vous).'];
const E2 = {
  id: 'metiers', t: 'Les métiers et les qualités', sy: '🎤', farbe: '#ffd166', ex: 'Ex. 2', punkte: 8,
  imTest: [C_FEM, C_QUAL, C_PLUR, C_VOUS],
  regeln: [
    { t: 'Berufe: männlich und weiblich', kurz: 'act<b>eur</b> → act<b>rice</b> · chant<b>eur</b> → chant<b>euse</b> · cuisin<b>ier</b> → cuisin<b>ière</b> · musici<b>en</b> → musici<b>enne</b> · journaliste → journaliste',
      html: () => lead('Viele Berufe haben eine <b>weibliche Form</b>. Die Endung zeigt dir, wie sie gebildet wird.') +
        schritte(['<b>Schau auf die Endung</b> des männlichen Berufs: -teur, -eur, -ier, -er, -ien oder -e?', '<b>Tausch die Endung</b> nach der Tabelle.']) +
        tabelle(['Endung', 'masculin', 'féminin'], [['-teur → -trice', 'un acteur, un présentateur', 'une act<b>rice</b>, une présenta<b>trice</b>'], ['-eur → -euse', 'un chanteur, un vendeur', 'une chant<b>euse</b>, une vend<b>euse</b>'], ['-ier → -ière', 'un cuisinier, un infirmier', 'une cuisini<b>ère</b>, une infirmi<b>ère</b>'], ['-er → -ère', 'un boulanger', 'une boulang<b>ère</b>'], ['-ien → -ienne', 'un musicien', 'une musici<b>enne</b>'], ['-e bleibt', 'un journaliste, un photographe', 'une journaliste, une photographe']]) +
        hoerAlle('un acteur, une actrice. Un chanteur, une chanteuse. Un cuisinier, une cuisinière. Un musicien, une musicienne.', 'Beispiele anhören') +
        beispiele([['Il est acteur. Elle est <b>actrice</b>.', 'Er ist Schauspieler. Sie ist Schauspielerin.'], ['Mon oncle est cuisinier, ma tante est <b>cuisinière</b>.', 'Mein Onkel ist Koch, meine Tante ist Köchin.']]) +
        trick('Gibt es ein Verb dazu (chanter, vendre, danser, servir)? Dann meistens <b>-euse</b>: chanteuse, vendeuse. Sonst wird <b>-teur</b> zu <b>-trice</b>: actrice, directrice.') +
        achtung('Akzent nicht vergessen: cuisini<b>è</b>re, infirmi<b>è</b>re, boulang<b>è</b>re. Und doppeltes n: musicie<b>nn</b>e.') +
        soTest(C_FEM[0], C_FEM[1], 'Il est acteur. Elle est ' + L + '.', 'Elle est <b>actrice</b>.'),
      aufgaben: ['feminin', 'feminin', 'feminin'] },
    { t: 'Eigenschaften anpassen', kurz: 'curi<b>eux</b> → curi<b>euse</b> · créat<b>if</b> → créat<b>ive</b> · patient → patient<b>e</b> · gent<b>il</b> → genti<b>lle</b> · Mehrzahl: + s (curieux bleibt curieux)',
      html: () => lead('Auch Eigenschaften passen sich an. Achte auf die besonderen Endungen.') +
        schritte(['<b>Wer?</b> il, elle, ils oder elles? (Inès → elle · mes frères → ils)', '<b>Endung</b> aus der Tabelle: -eux → -euse · -if → -ive · -il → -ille · sonst + e.', '<b>Mehrzahl:</b> + s – aber -eux bleibt gleich.']) +
        tabelle(['il est …', 'elle est …', 'ils sont …', 'elles sont …'], [['curieu<b>x</b>', 'curieu<b>se</b>', 'curieu<b>x</b>', 'curieu<b>ses</b>'], ['sérieu<b>x</b>', 'sérieu<b>se</b>', 'sérieu<b>x</b>', 'sérieu<b>ses</b>'], ['créat<b>if</b>', 'créat<b>ive</b>', 'créat<b>ifs</b>', 'créat<b>ives</b>'], ['patient', 'patient<b>e</b>', 'patient<b>s</b>', 'patient<b>es</b>'], ['gentil', 'genti<b>lle</b>', 'gentil<b>s</b>', 'genti<b>lles</b>']]) +
        beispiele([['Mia est curieuse et créative.', 'Mia ist neugierig und kreativ.'], ['Ils sont sérieux et organisés.', 'Sie sind ernsthaft und gut organisiert.']]) +
        achtung('-eux bleibt in der männlichen Mehrzahl gleich: ils sont curieu<b>x</b> (nicht: curieuxs).') +
        soTest(C_QUAL[0], C_QUAL[1], 'Inès est très ' + L + '. <small>(créatif)</small>', 'Inès est très <b>créative</b>.'),
      aufgaben: ['qualite', 'qualite'] },
    { t: 'Die Mehrzahl: + s, -aux, -eaux', kurz: 'un film → des film<b>s</b> · un journ<b>al</b> → des journ<b>aux</b> · un bat<b>eau</b> → des bat<b>eaux</b> · un j<b>eu</b> → des j<b>eux</b> · un prix → des prix',
      html: () => lead('Normalerweise hängst du ein <b>-s</b> an. Aber ein paar Endungen sind besonders.') +
        schritte(['<b>Schau auf das Ende</b> des Wortes: -al, -eau, -eu, -s/-x oder etwas anderes?', '<b>Mehrzahl</b> nach der Tabelle bilden.']) +
        tabelle(['Endung', 'singulier', 'pluriel'], [['normal: + s', 'un film, un métier', 'des film<b>s</b>, des métier<b>s</b>'], ['-al → -aux', 'un journal, un animal', 'des journ<b>aux</b>, des anim<b>aux</b>'], ['-eau → -eaux', 'un bateau, un gâteau', 'des bate<b>aux</b>, des gâte<b>aux</b>'], ['-eu → -eux', 'un jeu', 'des je<b>ux</b>'], ['-s, -x bleiben', 'un prix', 'des prix']]) +
        beispiele([['Je lis des journaux.', 'Ich lese Zeitungen.'], ['Il aime les animaux.', 'Er mag Tiere.']]) +
        achtung('Nicht „des journals“. Und nach -aux kommt <b>kein</b> s mehr: journaux – nicht „journauxs“.') +
        soTest(C_PLUR[0], C_PLUR[1], 'un journal → des ' + L, 'des <b>journaux</b>'),
      aufgaben: ['pluriel', 'pluriel'] },
    { t: 'Höflich fragen: vous', kurz: 'Einen Erwachsenen fragst du mit <b>vous</b>: Vous <b>faites</b> quel métier ? · Vous <b>travaillez</b> ici depuis quand ? · Vous pouvez répéter ?',
      html: () => lead('Im Interview mit einem Erwachsenen sagst du <b>vous</b> (Sie).') +
        schritte(['<b>tu</b> → <b>vous</b>.', '<b>Verb</b> anpassen: meistens <b>-ez</b> (tu travailles → vous travaill<b>ez</b>).', '<b>ton, ta, tes</b> → <b>votre</b> (votre métier).']) +
        tabelle(['à un copain (tu)', 'à un adulte (vous)'], [['Tu fais quel métier ?', fr('Vous faites quel métier ?') + de('Welchen Beruf haben Sie?')], ['Tu travailles ici depuis quand ?', fr('Vous travaillez ici depuis quand ?') + de('Seit wann arbeiten Sie hier?')], ['Qu’est-ce que tu aimes dans ton métier ?', fr('Qu’est-ce que vous aimez dans votre métier ?') + de('Was mögen Sie an Ihrem Beruf?')]]) +
        achtung('Besondere Formen: vous <b>êtes</b>, vous <b>faites</b>, vous <b>dites</b> – nicht „vous faisez“. Und: vous <b>avez</b>, vous <b>allez</b>, vous <b>pouvez</b>.') +
        soTest(C_VOUS[0], C_VOUS[1], 'Tu es journaliste ?', 'Vous êtes journaliste ?'),
      aufgaben: ['vous', 'vous'] },
  ],
  karten: {
    feminin: { t: 'acteur → actrice', gen: (b) => {
      const [m, f, falsch, regel] = zufall(METIER), satz = 'Il est ' + m + '. Elle est ___.';
      return LK(b, { satz, r: f, falsche: falsch, warum: regel + ': un ' + m + ' → une <b>' + f + '</b>', consigne: C_FEM, hinweis: 'Schreib den Beruf in der weiblichen Form.' });
    } },
    qualite: { t: 'curieux → curieuse', gen: (b) => {
      const [a, satz, i, wer] = zufall(QUAL), r = QADJ[a][i];
      return LK(b, { satz, r, falsche: [...QADJ[a], ...(QFEHL[a] || [])], warum: wer + ' → ' + QWER[i] + ' → <b>' + r + '</b>: ' + fett(satz, r), consigne: C_QUAL, klein: a, hinweis: 'Ergänze die richtige Form von <b>' + a + '</b>.' });
    } },
    pluriel: { t: 'journal → journaux', gen: (b) => {
      const [satz, r, falsch, regel] = zufall(PLUR);
      return LK(b, { satz, r, falsche: falsch, warum: regel + ': ' + fett(satz, r), consigne: C_PLUR, hinweis: 'Schreib die Mehrzahl.', hoer: satz.replace(' → des ___', ', des ' + r) });
    } },
    vous: { t: 'Fragen mit vous', gen: (b) => {
      const [tu, r, falsch] = zufall(VOUSQ);
      return SATZ(b, { frage: 'Du interviewst einen Erwachsenen. Frag mit <b>vous</b>: <b>' + esc(tu) + '</b>', r, falsche: falsch, warum: 'Mit <b>vous</b> (und votre): <b>' + esc(r) + '</b>', consigne: C_VOUS });
    } },
  },
  test: () => [['feminin', 1], ['feminin', 1], ['feminin', 1], ['qualite', 1], ['qualite', 1], ['pluriel', 1], ['vous', 2]],
  spiel: { t: 'Métier-Blitz', sy: '🎤', was: 'actrice oder acteuse? curieuse oder curieuxe? Tipp schnell die richtige Form.', karten: ['feminin', 'qualite', 'pluriel'] },
};

// ---------- Etappe 3: Films et comparaisons ----------
const FILME = ['« Planète Zéro »', '« Rire au collège »', '« Robots en vacances »', '« Le Phare des étoiles »', '« Mission Lune »', '« Le Secret du lac »'];
const KRIT = ['drôle', 'triste', 'long', 'intéressant', 'passionnant'];
const sterne = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
const MEILL = [['C’est le ___ film de l’année !', 'meilleur', 'le film = masculin → meilleur', true], ['Elle chante ___ que moi.', 'mieux', 'chanter = ein Verb → mieux', false],
  ['La ___ série, c’est « L’Ombre du port ».', 'meilleure', 'la série = féminin → meilleure', true], ['Tu joues ___ au basket maintenant.', 'mieux', 'jouer = ein Verb → mieux', false],
  ['Ce film est ___ que l’autre.', 'meilleur', 'le film = masculin → meilleur (nicht: plus bon)', true], ['Ces séries sont ___ que les films.', 'meilleures', 'les séries = féminin pluriel → meilleures', true],
  ['Les effets spéciaux de « Planète Zéro » sont les ___.', 'meilleurs', 'les effets = masculin pluriel → meilleurs', true], ['Nora danse ___ que son frère.', 'mieux', 'danser = ein Verb → mieux', false],
  ['Pour moi, c’est la ___ actrice du film.', 'meilleure', 'l’actrice = féminin → meilleure', true], ['Léo joue ___ dans la série que dans le film.', 'mieux', 'jouer = ein Verb → mieux', false]];
const SUPER = [['C’est la série ___ drôle de l’année.', 'la plus', 'la série = féminin'], ['C’est le film ___ triste du festival.', 'le plus', 'le film = masculin'], ['Ce sont les acteurs ___ connus du pays.', 'les plus', 'les acteurs = Mehrzahl'],
  ['Nora Valen est la chanteuse ___ célèbre du Luxembourg.', 'la plus', 'la chanteuse = féminin'], ['C’est le jeu ___ cher du magasin.', 'le plus', 'le jeu = masculin'], ['Ce sont les séries ___ regardées de l’année.', 'les plus', 'les séries = Mehrzahl'],
  ['« Planète Zéro » a les effets spéciaux ___ impressionnants.', 'les plus', 'les effets spéciaux = Mehrzahl'], ['C’est l’émission ___ intéressante de la semaine.', 'la plus', 'l’émission = féminin']];
const GENRE = [['On rit beaucoup. C’est très drôle.', 'une comédie'], ['Il y a des monstres et on a très peur.', 'un film d’horreur'], ['Les personnages sont dessinés ou faits à l’ordinateur.', 'un film d’animation'],
  ['L’histoire se passe dans l’espace, dans le futur.', 'un film de science-fiction'], ['Des policiers cherchent un voleur, épisode après épisode.', 'une série policière'], ['Il y a beaucoup de courses-poursuites et d’explosions.', 'un film d’action'],
  ['On apprend des choses sur la nature ou sur l’histoire.', 'un documentaire'], ['Les héros voyagent et cherchent un trésor.', 'un film d’aventure']];
const C_COMP = ['Regarde les notes. Complète avec plus, moins ou aussi.', 'Schau die Noten an. Ergänze plus, moins oder aussi.'];
const C_MEILL = ['Complète avec meilleur, meilleure, meilleurs, meilleures ou mieux.', 'Ergänze meilleur(e)(s) oder mieux.'];
const C_SUPER = ['Complète avec le plus, la plus ou les plus.', 'Ergänze le plus, la plus oder les plus.'];
const C_GENRE = ['Quel genre de film ? Choisis.', 'Welche Filmart? Wähle.'];
const E3 = {
  id: 'films', t: 'Films et comparaisons', sy: '🎬', farbe: '#ff8a8a', ex: 'Ex. 3', punkte: 8,
  imTest: [C_COMP, C_MEILL, C_SUPER],
  regeln: [
    { t: 'Vergleichen: plus, moins, aussi … que', kurz: '<b>plus</b> drôle <b>que</b> (+) · <b>moins</b> triste <b>que</b> (–) · <b>aussi</b> long <b>que</b> (=)',
      html: () => lead('So vergleichst du zwei Filme: <b>plus</b> (mehr), <b>moins</b> (weniger) oder <b>aussi</b> (genauso) + Adjektiv + <b>que</b>.') +
        schritte(['<b>Zähl die Sterne:</b> Der erste Film hat mehr → <b>plus</b> · weniger → <b>moins</b> · gleich viele → <b>aussi</b>.', '<b>Satz:</b> Film 1 est plus/moins/aussi + Adjektiv + <b>que</b> Film 2.']) +
        tabelle(['', 'Beispiel', 'Deutsch'], [['+ plus … que', fr('La comédie est plus drôle que le film.'), 'lustiger als'], ['– moins … que', fr('La série est moins triste que le film.'), 'weniger traurig als'], ['= aussi … que', fr('Ce film est aussi long que l’autre.'), 'genauso lang wie']]) +
        achtung('Lies die Sterne in der <b>Reihenfolge</b> des Satzes: Der Film, der <b>vorne</b> im Satz steht, ist Film 1.') +
        soTest(C_COMP[0], C_COMP[1], '« Mission Lune » ★★★★☆ – « Rire au collège » ★★☆☆☆ (drôle)<br>« Mission Lune » est ' + L + ' drôle que « Rire au collège ».', '« Mission Lune » est <b>plus</b> drôle que « Rire au collège ».'),
      aufgaben: ['comparatif', 'comparatif'] },
    { t: 'bon → meilleur, bien → mieux', kurz: 'Nie „plus bon“: <b>meilleur</b> (meilleure, meilleurs, meilleures) beim Nomen · <b>mieux</b> beim Verb: Elle chante <b>mieux</b>.',
      html: () => lead('Für „besser“ gibt es zwei Wörter: <b>meilleur</b> (beim Nomen) und <b>mieux</b> (beim Verb).') +
        schritte(['<b>Was ist besser?</b> Eine Sache, ein Nomen (film, série) → <b>meilleur</b>. Wie jemand etwas <b>tut</b> (chanter, jouer) → <b>mieux</b>.', '<b>meilleur anpassen:</b> la série → meilleur<b>e</b> · les films → meilleur<b>s</b> · les séries → meilleur<b>es</b>. mieux bleibt immer gleich.']) +
        tabelle(['', 'gut', 'besser'], [['beim Nomen', 'un <b>bon</b> film · une <b>bonne</b> série', 'un <b>meilleur</b> film · une <b>meilleure</b> série'], ['beim Verb', 'Elle chante <b>bien</b>.', 'Elle chante <b>mieux</b>.']]) +
        beispiele([['C’est le meilleur film de l’année !', 'Das ist der beste Film des Jahres!'], ['Elle chante mieux que moi.', 'Sie singt besser als ich.']]) +
        achtung('Nicht: „plus bon“ oder „plus bien“. Richtig: <b>meilleur</b> und <b>mieux</b>.') +
        soTest(C_MEILL[0], C_MEILL[1], 'Elle chante ' + L + ' que moi.', 'Elle chante <b>mieux</b> que moi.'),
      aufgaben: ['meilleur', 'meilleur', 'meilleur'] },
    { t: 'Der Superlativ: le plus, la plus, les plus', kurz: 'le film <b>le plus</b> drôle · la série <b>la plus</b> drôle · les acteurs <b>les plus</b> connus · <b>le meilleur</b> film',
      html: () => lead('Ist etwas <b>am</b> lustigsten, sagst du <b>le plus / la plus / les plus</b> + Adjektiv.') +
        schritte(['<b>Schau auf das Nomen</b> vor der Lücke: le film, la série, les acteurs?', '<b>Gleicher Artikel</b> vor plus: le film <b>le</b> plus · la série <b>la</b> plus · les acteurs <b>les</b> plus.']) +
        beispiele([['C’est le film <b>le plus</b> triste du festival.', 'Das ist der traurigste Film des Festivals.'], ['C’est la série <b>la plus</b> drôle de l’année.', 'Das ist die lustigste Serie des Jahres.'], ['Ce sont les acteurs <b>les plus</b> connus du pays.', 'Das sind die bekanntesten Schauspieler des Landes.']]) +
        achtung('Bei l’ vor dem Nomen: l’émission ist féminin → l’émission <b>la plus</b> intéressante.') +
        soTest(C_SUPER[0], C_SUPER[1], 'C’est la série ' + L + ' drôle de l’année.', 'C’est la série <b>la plus</b> drôle de l’année.'),
      aufgaben: ['superlatif', 'superlatif'] },
    { t: 'Die Filmarten', kurz: 'une comédie · un film d’action · un film d’horreur · un film d’animation · un film de science-fiction · un film d’aventure · une série policière · un documentaire',
      html: () => lead('So heißen die Arten von Filmen und Serien:') +
        woerter([['une comédie', 'eine Komödie'], ['un film d’action', 'ein Actionfilm'], ['un film d’horreur', 'ein Horrorfilm'], ['un film d’animation', 'ein Animationsfilm'], ['un film de science-fiction', 'ein Science-Fiction-Film'], ['un film d’aventure', 'ein Abenteuerfilm'], ['une série policière', 'eine Krimiserie'], ['un documentaire', 'eine Dokumentation']]) +
        hoerAlle('une comédie, un film d’action, un film d’horreur, un film d’animation, un film de science-fiction, un film d’aventure, une série policière, un documentaire', 'Wörter anhören') +
        schritte(['Lies die Beschreibung und such das <b>Schlüsselwort</b>: drôle, peur, espace, policiers, trésor, nature …', 'Wähl die passende Filmart.']) +
        achtung('Vor einem Vokal steht <b>d’</b>: un film <b>d’</b>action, <b>d’</b>horreur. Aber: un film <b>de</b> science-fiction.') +
        soTest(C_GENRE[0], C_GENRE[1], '« On rit beaucoup. C’est très drôle. »', '<b>une comédie</b>'),
      aufgaben: ['genre', 'genre'] },
  ],
  karten: {
    comparatif: { t: 'plus, moins, aussi … que', gen: (b) => {
      const [A, B] = mischen(FILME), k = zufall(KRIT), rel = zufall(['plus', 'moins', 'aussi']);
      let a = ganz(1, 5), c = ganz(1, 5);
      if (rel === 'aussi') c = a; else { while (a === c) c = ganz(1, 5); if ((rel === 'plus') !== (a > c)) [a, c] = [c, a]; }
      const noten = 'Note « ' + k + ' » : ' + esc(A) + ' ' + sterne(a) + ' · ' + esc(B) + ' ' + sterne(c) + '<br>';
      const satz = A + ' est ___ ' + k + ' que ' + B + '.';
      const st = (n) => n + (n === 1 ? ' Stern' : ' Sterne'), warum = st(a) + ' gegen ' + st(c) + ' → ' + (rel === 'plus' ? 'mehr' : rel === 'moins' ? 'weniger' : 'genauso') + ' → <b>' + rel + '</b>: ' + fett(satz, rel);
      return LK(b, { satz, r: rel, warum, consigne: C_COMP, optionen: ['plus', 'moins', 'aussi'], vorFrage: noten, hinweis: 'Ergänze: <b>plus, moins</b> oder <b>aussi</b>?' });
    } },
    meilleur: { t: 'meilleur oder mieux?', gen: (b) => {
      const [satz, r, info, adj] = zufall(MEILL);
      const falsche = adj ? ['meilleur', 'meilleure', 'meilleurs', 'meilleures', 'plus bon'] : ['mieux', 'meilleur', 'meilleure', 'plus bien'];
      return LK(b, { satz, r, falsche, warum: info + ': ' + fett(satz, r), consigne: C_MEILL, hinweis: 'Ergänze: <b>meilleur(e)(s)</b> oder <b>mieux</b>?' });
    } },
    superlatif: { t: 'le plus, la plus, les plus', gen: (b) => {
      const [satz, r, info] = zufall(SUPER);
      return LK(b, { satz, r, warum: info + ' → <b>' + r + '</b>: ' + fett(satz, r), consigne: C_SUPER, optionen: ['le plus', 'la plus', 'les plus', 'plus'], hinweis: 'Ergänze: <b>le plus, la plus</b> oder <b>les plus</b>?' });
    } },
    genre: { t: 'Die Filmarten', gen: () => {
      const [def, r] = zufall(GENRE);
      return W('« ' + esc(def) + ' » – C’est …', r, GENRE.map((x) => x[1]), '« ' + esc(def) + ' » → <b>' + esc(r) + '</b>', { consigne: C_GENRE, hoerNach: 'C’est ' + r + '.' });
    } },
  },
  test: () => [['comparatif', 1], ['comparatif', 1], ['meilleur', 1], ['meilleur', 1], ['meilleur', 1], ['superlatif', 1], ['genre', 1], ['genre', 1]],
};

// ---------- Etappe 4: Raconter au passé ----------
const PCF = [['voir', 'Un automobiliste ___ la vache.', 'a vu', ['est vu', 'a voir', 'a vue'], 'avoir'], ['arriver', 'Un jeune agriculteur ___ avec des pommes.', 'est arrivé', ['a arrivé', 'est arriver', 'est arrivés'], 'être'],
  ['tomber', 'Le chien ___ dans la Moselle.', 'est tombé', ['a tombé', 'est tomber', 'est tombée'], 'être'], ['appeler', 'Kevin ___ les pompiers.', 'a appelé', ['est appelé', 'a appeler', 'a appelés'], 'avoir'],
  ['applaudir', 'Les gens ___.', 'ont applaudi', ['sont applaudis', 'ont applaudé', 'ont applaudir'], 'avoir'], ['sortir', 'La vache ___ de son pré.', 'est sortie', ['a sorti', 'est sorti', 'est sortir'], 'être'],
  ['gagner', 'Les filles de Wiltz ___ la finale.', 'ont gagné', ['sont gagnées', 'ont gagnées', 'ont gagner'], 'avoir'], ['chanter', 'Nora ___ pendant deux heures.', 'a chanté', ['est chantée', 'a chantée', 'a chanter'], 'avoir'],
  ['venir', '3000 personnes ___ au concert.', 'sont venues', ['ont venu', 'sont venus', 'sont venu'], 'être'], ['écrire', 'Elle ___ sa première chanson à douze ans.', 'a écrit', ['a écrite', 'est écrite', 'a écrivé'], 'avoir'],
  ['partir', 'Notre classe ___ en train.', 'est partie', ['a parti', 'est parti', 'est partis'], 'être'], ['faire', 'Samedi, il ___ très beau.', 'a fait', ['est fait', 'a faire', 'a faisé'], 'avoir'],
  ['rester', 'Nous ___ sous la tente.', 'sommes restés', ['avons resté', 'sommes resté', 'sommes rester'], 'être'], ['naître', 'Nora Valen ___ en 2006.', 'est née', ['a né', 'est né', 'a naît'], 'être'],
  ['naître', 'Léo Marchal ___ à Dudelange.', 'est né', ['a né', 'est née', 'est naître'], 'être']];
const DATES = [['Nora Valen est née ___ 2006.', 'en', ['à', 'pendant', 'depuis'], 'Jahr → en'], ['___ six ans, elle a commencé le piano.', 'À', ['En', 'Pendant', 'Depuis'], 'Alter → à'],
  ['___ son enfance, elle a chanté dans une chorale.', 'Pendant', ['À', 'Entre', 'Pour'], 'ein Zeitraum → pendant'], ['___ 2023 et 2025, elle a donné cent concerts.', 'Entre', ['Depuis', 'À', 'Pour'], 'von … bis → entre … et'],
  ['Son nouvel album sort ___ mars.', 'en', ['à', 'pendant', 'depuis'], 'Monat → en'], ['___ ce jour, beaucoup de gens connaissent son nom.', 'Depuis', ['Pendant', 'Entre', 'Pour'], 'seit → depuis'],
  ['Kevin est né ___ 2004 à Differdange.', 'en', ['à', 'depuis', 'pendant'], 'Jahr → en'], ['___ sept ans, il a commencé le foot.', 'À', ['En', 'Pendant', 'Depuis'], 'Alter → à'],
  ['___ les vacances, il a travaillé dans un café.', 'Pendant', ['À', 'Entre', 'En'], 'ein Zeitraum → pendant'], ['Elle chante dans des concerts ___ 2023.', 'depuis', ['pendant', 'entre', 'à'], 'seit → depuis']];
const DEJA = [['Je n’ai ___ vu une vache sur la route. C’est la première fois !', 'jamais', 'nie → ne … jamais'], ['Tu as ___ fini ton article ? – Oui, il est prêt !', 'déjà', 'schon → déjà'],
  ['Il est 19 h 55. Le film commence à 20 h. Il n’a ___ commencé.', 'pas encore', 'noch nicht → ne … pas encore'], ['Il est midi. Tu as déjà mangé ? – Non, ___. J’ai faim !', 'pas encore', 'noch nicht → pas encore'],
  ['Lina habite à Paris maintenant. Elle n’habite ___ à Esch.', 'plus', 'nicht mehr → ne … plus'], ['Nous avons ___ vu ce film deux fois. Il est super !', 'déjà', 'schon → déjà'],
  ['Le concert est fini. Nora ne chante ___.', 'plus', 'nicht mehr → ne … plus'], ['Tu as ___ lu ce magazine ? – Oui, la semaine dernière.', 'déjà', 'schon → déjà']];
const RECIT = [['Un chien tombe dans la rivière.', 'Un chien est tombé dans la rivière.', ['Un chien a tombé dans la rivière.', 'Un chien est tombée dans la rivière.', 'Un chien est tomber dans la rivière.']],
  ['Kevin appelle les pompiers.', 'Kevin a appelé les pompiers.', ['Kevin est appelé les pompiers.', 'Kevin a appeler les pompiers.', 'Kevin a appelés les pompiers.']],
  ['Les pompiers arrivent.', 'Les pompiers sont arrivés.', ['Les pompiers ont arrivé.', 'Les pompiers sont arrivé.', 'Les pompiers sont arrivées.']],
  ['La vache sort de son pré.', 'La vache est sortie de son pré.', ['La vache a sorti de son pré.', 'La vache est sorti de son pré.', 'La vache est sortir de son pré.']],
  ['Tout le monde applaudit.', 'Tout le monde a applaudi.', ['Tout le monde a applaudé.', 'Tout le monde a applaudit.', 'Tout le monde ont applaudi.']],
  ['Nora chante pendant deux heures.', 'Nora a chanté pendant deux heures.', ['Nora est chantée pendant deux heures.', 'Nora a chantée pendant deux heures.', 'Nora a chanter pendant deux heures.']],
  ['Nous prenons des photos.', 'Nous avons pris des photos.', ['Nous sommes pris des photos.', 'Nous avons prendu des photos.', 'Nous avons prises des photos.']],
  ['Les voitures s’arrêtent.', 'Les voitures se sont arrêtées.', ['Les voitures se sont arrêtés.', 'Les voitures se sont arrêté.', 'Les voitures s’ont arrêtées.']],
  ['Notre classe part en train.', 'Notre classe est partie en train.', ['Notre classe a parti en train.', 'Notre classe est parti en train.', 'Notre classe est partir en train.']]];
const C_PCF = ['Complète au passé composé.', 'Ergänze im passé composé.'];
const C_DATES = ['Complète avec en, à, pendant, entre ou depuis.', 'Ergänze en, à, pendant, entre oder depuis.'];
const C_DEJA = ['Complète avec déjà, jamais, pas encore ou plus.', 'Ergänze déjà, jamais, pas encore oder plus.'];
const C_RECIT = ['Raconte au passé composé. Écris la phrase.', 'Erzähl im passé composé. Schreib den Satz.'];
const E4 = {
  id: 'passe', t: 'Raconter au passé', sy: '🗞', farbe: '#7dffb0', ex: 'Ex. 4', punkte: 10,
  imTest: [C_PCF, C_DATES, C_DEJA, C_RECIT],
  regeln: [
    { t: 'passé composé: avoir oder être?', kurz: 'Die meisten Verben: <b>avoir</b> + Partizip: il <b>a vu</b>, ils <b>ont gagné</b> · Bewegung und naître: <b>être</b>: il <b>est arrivé</b>, elle <b>est née</b>',
      html: () => lead('In einer Nachricht (fait divers) wird im <b>passé composé</b> erzählt: Hilfsverb (<b>avoir</b> oder <b>être</b>) + <b>Partizip</b>.') +
        schritte(['<b>être-Verb?</b> aller, venir, partir, sortir, arriver, rester, tomber, naître → <b>être</b>. Alle anderen → <b>avoir</b>.', '<b>Hilfsverb</b> passend zur Person: il a / il est · ils ont / ils sont.', '<b>Partizip</b> aus der Tabelle. Mit avoir bleibt es immer gleich.']) +
        tabelle(['Grundform (Infinitiv)', 'Partizip', 'Beispiel'], [['-er: appeler, gagner …', 'appel<b>é</b>, gagn<b>é</b>', fr('Kevin a appelé les pompiers.') + de('Kevin hat die Feuerwehr gerufen.')], ['applaudir, sortir, partir', 'applaud<b>i</b>, sort<b>i</b>, part<b>i</b>', fr('Les gens ont applaudi.') + de('Die Leute haben geklatscht.')], ['voir · venir', '<b>vu</b> · <b>venu</b>', fr('Un automobiliste a vu la vache.') + de('Ein Autofahrer hat die Kuh gesehen.')], ['écrire · faire', '<b>écrit</b> · <b>fait</b>', fr('Elle a écrit une chanson.')], ['naître', '<b>né</b>', fr('Léo est né à Dudelange.')]]) +
        achtung('Mit <b>avoir</b> keine Endung: Nora a chant<b>é</b> (nicht: chantée). Und: il <b>est</b> tombé – nicht „il a tombé“.') +
        soTest(C_PCF[0], C_PCF[1], 'Kevin ' + L + ' les pompiers. <small>(appeler)</small>', 'Kevin <b>a appelé</b> les pompiers.'),
      aufgaben: ['pcForm@avoir', 'pcForm@avoir'] },
    { t: 'Mit être: die Endung passt sich an', kurz: 'aller, venir, partir, sortir, arriver, rester, tomber, <b>naître</b> → <b>être</b> + Angleichung: elle est sorti<b>e</b> · ils sont arrivé<b>s</b> · elle est né<b>e</b>',
      html: () => lead('Mit <b>être</b> passt sich das Partizip an die Person an – wie ein Adjektiv.') +
        schritte(['<b>Wer?</b> Ein Nomen ist wie il, elle, ils oder elles: la vache → elle · les pompiers → ils.', '<b>Endung:</b> elle <b>+e</b> · ils <b>+s</b> · elles <b>+es</b>.']) +
        tabelle(['', 'masculin', 'féminin'], [['eins', 'Le chien est tombé.', 'La vache est sorti<b>e</b>.'], ['mehrere', 'Les pompiers sont arrivé<b>s</b>.', '3000 personnes sont venu<b>es</b>.'], ['naître', 'Léo est né à Dudelange.', 'Nora est né<b>e</b> en 2006.']]) +
        beispiele([['Notre classe est partie en train.', 'Unsere Klasse ist mit dem Zug gefahren.'], ['Les voitures se sont arrêtées.', 'Die Autos haben angehalten. – Auch Verben mit se nehmen être.']]) +
        achtung('Nicht: „Elle <s>a né</s>“. Richtig: Elle <b>est née</b>. · la classe und une personne sind weiblich: la classe est parti<b>e</b>.') +
        soTest(C_RECIT[0], C_RECIT[1], 'La vache sort de son pré.', 'La vache <b>est sortie</b> de son pré.'),
      aufgaben: ['pcForm@etre', 'recit'] },
    { t: 'Daten: en, à, pendant, entre, depuis', kurz: '<b>en</b> 2006, <b>en</b> mars · <b>à</b> six ans · <b>pendant</b> son enfance · <b>entre</b> 2023 <b>et</b> 2025 · <b>depuis</b> ce jour (seit)',
      html: () => lead('In einer Biografie brauchst du Wörter für die Zeit.') +
        schritte(['<b>Was steht nach der Lücke?</b> Ein Jahr oder Monat → <b>en</b> · ein Alter (six ans) → <b>à</b>.', 'Ein Zeitraum (les vacances, son enfance) → <b>pendant</b> · zwei Jahre mit et → <b>entre</b> · seit damals bis heute → <b>depuis</b>.']) +
        tabelle(['Wort', 'Deutsch', 'Beispiel'], [['en', 'im (Jahr, Monat)', fr('Elle est née en 2006.')], ['à', 'mit (Alter)', fr('À six ans, elle a commencé le piano.')], ['pendant', 'während', fr('Pendant son enfance, elle a chanté.')], ['entre … et', 'zwischen … und', fr('Entre 2023 et 2025, elle a donné cent concerts.')], ['depuis', 'seit', fr('Depuis ce jour, tout le monde connaît son nom.')]]) +
        achtung('Beim Jahr nie „à 2006“ oder „dans 2006“ – richtig: <b>en</b> 2006. Beim Alter: <b>à</b> six ans.') +
        soTest(C_DATES[0], C_DATES[1], L + ' six ans, elle a commencé le piano.', '<b>À</b> six ans, elle a commencé le piano.'),
      aufgaben: ['dates', 'dates'] },
    { t: 'déjà, jamais, pas encore, plus', kurz: 'J’ai <b>déjà</b> vu ça. (schon) · Je <b>n’</b>ai <b>jamais</b> vu ça. (nie) · Il <b>n’</b>a <b>pas encore</b> commencé. (noch nicht) · Il <b>n’</b>est <b>plus</b> là. (nicht mehr)',
      html: () => lead('Mit diesen Wörtern sagst du, <b>ob</b> und <b>wann</b> etwas passiert ist.') +
        schritte(['<b>Steht ne / n’ im Satz?</b> Dann ist es jamais, pas encore oder plus. Ohne ne → meistens <b>déjà</b>.', '<b>Bedeutung prüfen:</b> nie → jamais · noch nicht (kommt noch) → pas encore · nicht mehr (war früher so) → plus.']) +
        tabelle(['Wort', 'Deutsch', 'Beispiel'], [['déjà', 'schon', fr('Tu as déjà fini ? – Oui !')], ['ne … jamais', 'nie', fr('Je n’ai jamais vu ça !')], ['ne … pas encore', 'noch nicht', fr('Le film n’a pas encore commencé.')], ['ne … plus', 'nicht mehr', fr('Il n’est plus là.')]]) +
        achtung('Auf „Tu as déjà mangé ?“ antwortest du kurz: <b>Oui, déjà !</b> oder <b>Non, pas encore.</b> – nicht „non, jamais“, wenn es noch kommt.') +
        soTest(C_DEJA[0], C_DEJA[1], 'Je n’ai ' + L + ' vu une vache sur la route. C’est la première fois !', 'Je n’ai <b>jamais</b> vu une vache sur la route.'),
      aufgaben: ['deja', 'deja'] },
  ],
  karten: {
    pcForm: { t: 'a vu, est arrivé …', gen: (b, thema) => {
      // Regel 1: nur Verben mit avoir · Regel 2: Verben mit être (Endung passt sich an)
      const [inf, satz, r, falsch, hv] = ausThema(PCF, thema, { avoir: (x) => x[4] === 'avoir', etre: (x) => x[4] === 'être' });
      return LK(b, { satz, r, falsche: falsch, warum: inf + ' → <b>' + hv + '</b>' + (hv === 'être' ? ' + Angleichung' : '') + ': ' + fett(satz, r), consigne: C_PCF, klein: inf, hinweis: 'Ergänze <b>' + inf + '</b> im passé composé.' });
    } },
    dates: { t: 'en, à, pendant, entre, depuis', gen: (b) => {
      const [satz, r, falsch, info] = zufall(DATES);
      return LK(b, { satz, r, falsche: falsch, warum: info + ': ' + fett(satz, r), consigne: C_DATES, alt: /^[A-ZÀ-Ý]/.test(r) ? [klein1(r)] : [], hinweis: 'Ergänze: <b>en, à, pendant, entre</b> oder <b>depuis</b>?' });
    } },
    deja: { t: 'déjà, jamais, pas encore, plus', gen: (b) => {
      const [satz, r, info] = zufall(DEJA);
      return LK(b, { satz, r, warum: info + ': ' + fett(satz, r), consigne: C_DEJA, optionen: ['déjà', 'jamais', 'pas encore', 'plus'], hinweis: 'Ergänze: <b>déjà, jamais, pas encore</b> oder <b>plus</b>?' });
    } },
    recit: { t: 'Einen Fait divers erzählen', gen: (b) => {
      const [a, r, falsch] = zufall(RECIT);
      const mitEtre = / (sont|est|suis|sommes|êtes|es) /.test(r);
      const warum = (mitEtre ? 'Bewegung (oder Verb mit se) → <b>être</b> + Partizip, die Endung passt sich an' : '<b>avoir</b> + Partizip, ohne Endung') + ': <b>' + esc(r) + '</b>';
      return SATZ(b, { frage: 'Schreib im passé composé: <b>' + esc(a) + '</b>', r, falsche: falsch, warum, consigne: C_RECIT });
    } },
  },
  test: () => [['pcForm', 1], ['pcForm', 1], ['pcForm', 1], ['pcForm', 1], ['dates', 1], ['dates', 1], ['deja', 1], ['deja', 1], ['recit', 2]],
  spiel: { t: 'Fait-divers-Blitz', sy: '⚡', was: 'a vu oder est vu? jamais oder déjà? Tipp schnell die richtige Form.', karten: ['pcForm', 'dates', 'deja'] },
};

// ---------- Etappe 5: Avis, envies, pronoms ----------
const YQ = [['Tu vas au festival ? (oui)', 'Oui, j’y vais.', ['Oui, je y vais.', 'Oui, je vais y.', 'Oui, j’y va.'], []],
  ['Tu vas à la piscine ? (non)', 'Non, je n’y vais pas.', ['Non, je ne vais pas y.', 'Non, je n’y pas vais.', 'Non, je y ne vais pas.'], []],
  ['Vous allez au cinéma ? (oui)', 'Oui, nous y allons.', ['Oui, nous allons y.', 'Oui, nous y allez.', 'Oui, y nous allons.'], ['Oui, on y va.']],
  ['Elle va à l’atelier radio ? (oui)', 'Oui, elle y va.', ['Oui, elle va y.', 'Oui, y elle va.', 'Oui, elle y vont.'], []],
  ['Ils vont au stade ? (non)', 'Non, ils n’y vont pas.', ['Non, ils ne vont pas y.', 'Non, ils n’y pas vont.', 'Non, ils y ne vont pas.'], []],
  ['Tu vas chez Mia ? (oui)', 'Oui, j’y vais.', ['Oui, je vais y.', 'Oui, je y vais.', 'Oui, j’y vas.'], []],
  ['Vous allez à la course ? (non)', 'Non, nous n’y allons pas.', ['Non, nous ne allons pas y.', 'Non, nous n’y pas allons.', 'Non, nous y n’allons pas.'], ['Non, on n’y va pas.']],
  ['Tu vas à Paris cet été ? (non)', 'Non, je n’y vais pas.', ['Non, je ne vais pas y.', 'Non, je ne y vais pas.', 'Non, je n’y vais.'], []]];
const SAV = { je: 'sais', tu: 'sais', il: 'sait', nous: 'savons', vous: 'savez', ils: 'savent' };
const CON = { je: 'connais', tu: 'connais', il: 'connaît', nous: 'connaissons', vous: 'connaissez', ils: 'connaissent' };
const SC = [['Je ___ jouer du piano.', 'savoir', 'je', '+ Grundform (etwas können) → savoir'], ['Tu ___ ce film ?', 'connaître', 'tu', '+ ein Film, den man kennt → connaître'],
  ['Elle ___ bien Esch.', 'connaître', 'il', '+ ein Ort → connaître'], ['Nous ___ où est la salle.', 'savoir', 'nous', '+ où … (eine Information) → savoir'],
  ['Vous ___ Nora Valen ?', 'connaître', 'vous', '+ eine Person → connaître'], ['Ils ___ nager.', 'savoir', 'ils', '+ Grundform → savoir'],
  ['Tu ___ à quelle heure commence le film ?', 'savoir', 'tu', '+ eine Information → savoir'], ['Je ne ___ pas cette ville.', 'connaître', 'je', '+ ein Ort → connaître'],
  ['Mia ___ chanter en anglais.', 'savoir', 'il', '+ Grundform → savoir'], ['Mes parents ___ le chanteur.', 'connaître', 'ils', '+ eine Person → connaître'],
  ['Vous ___ quand sort l’album ?', 'savoir', 'vous', '+ quand … (eine Information) → savoir']];
const CEQ = [['___ j’aime, c’est la piscine.', 'Ce que'], ['___ me plaît, c’est le parc.', 'Ce qui'], ['___ je déteste, c’est le bruit.', 'Ce que'], ['___ est super, c’est le cinéma.', 'Ce qui'],
  ['___ je préfère, c’est jouer dehors.', 'Ce que'], ['___ m’intéresse, c’est la musique.', 'Ce qui'], ['___ tu fais, c’est génial !', 'Ce que'], ['___ est difficile, c’est de parler au micro.', 'Ce qui'],
  ['___ m’a plu, c’est le kayak.', 'Ce qui'], ['___ nous avons aimé, c’est le feu de camp.', 'Ce que']];
const COMM = [['Pas un seul bus le dimanche : il n’y a ___ bus.', 'aucun', ['aucune', 'pas', 'trop de'], 'le bus = masculin → aucun'],
  ['Pas une seule piste cyclable : il n’y a ___ piste cyclable.', 'aucune', ['aucun', 'pas', 'trop de'], 'la piste = féminin → aucune'],
  ['La rue est très bruyante : il y a ___ voitures.', 'trop de', ['trop des', 'aucune', 'trop'], 'zu viele → trop de'],
  ['Les jeunes n’ont pas d’endroit pour se rencontrer : il ___ une maison des jeunes.', 'manque', ['manquent', 'manques', 'manquer'], 'es fehlt → il manque'],
  ['Pas un seul cinéma dans le village : il n’y a ___ cinéma.', 'aucun', ['aucune', 'aucuns', 'trop de'], 'le cinéma = masculin → aucun'],
  ['Il n’y a ___ boulangerie dans mon village.', 'aucune', ['aucun', 'aucunes', 'trop de'], 'la boulangerie = féminin → aucune'],
  ['Dans la cour, il y a ___ bruit : on ne peut pas parler.', 'trop de', ['trop du', 'aucun', 'trop'], 'zu viel → trop de'],
  ['Notre commune est super, mais il ___ un terrain de basket.', 'manque', ['manquent', 'manques', 'manquer'], 'es fehlt → il manque'],
  ['Il n’y a ___ arbre dans la rue principale.', 'aucun', ['aucune', 'aucuns', 'pas'], 'l’arbre = masculin → aucun']];
const C_Y = ['Réponds avec le pronom y.', 'Antworte mit dem Pronomen y.'];
const C_SC = ['Complète avec savoir ou connaître.', 'Ergänze savoir oder connaître.'];
const C_CEQ = ['Complète avec ce que ou ce qui.', 'Ergänze ce que oder ce qui.'];
const C_COMM = ['Complète avec il y a trop de, il manque, aucun ou aucune.', 'Ergänze il y a trop de, il manque, aucun oder aucune.'];
const E5 = {
  id: 'avis', t: 'Avis, envies et pronoms', sy: '💬', farbe: '#b48cff', ex: 'Ex. 5', punkte: 8,
  imTest: [C_Y, C_SC, C_CEQ, C_COMM],
  regeln: [
    { t: 'Das Pronomen y = dorthin', kurz: '<b>y</b> ersetzt einen Ort: Tu vas au festival ? – Oui, j’<b>y</b> vais. · Non, je <b>n’y</b> vais <b>pas</b>. · On <b>y</b> va !',
      html: () => lead('<b>y</b> heißt „dort“ oder „dorthin“. So musst du den Ort nicht wiederholen.') +
        schritte(['<b>Ort weglassen:</b> au festival, à la piscine, chez Mia → <b>y</b>.', '<b>y vor das Verb:</b> je + y → <b>j’y</b> vais · nous <b>y</b> allons.', '<b>Bei non:</b> ne + y + Verb + pas → je <b>n’y</b> vais <b>pas</b>.']) +
        tabelle(['Frage', 'Antwort', 'Deutsch'], [['Tu vas au festival ?', fr('Oui, j’y vais.'), 'Ja, ich gehe hin.'], ['Tu vas à la piscine ?', fr('Non, je n’y vais pas.'), 'Nein, ich gehe nicht hin.'], ['Vous allez au cinéma ?', fr('Oui, nous y allons.'), 'Ja, wir gehen hin.']]) +
        achtung('Nicht: „je vais y“ oder „je y vais“. Richtig: <b>j’y vais</b>. Die Frage mit <b>vous</b> beantwortest du mit <b>nous</b>.') +
        soTest(C_Y[0], C_Y[1], 'Tu vas au festival ? (oui)', 'Oui, j’y vais.'),
      aufgaben: ['y', 'y'] },
    { t: 'savoir oder connaître?', kurz: '<b>savoir</b> + Grundform oder Information: Je <b>sais</b> chanter. Je <b>sais</b> où elle habite. · <b>connaître</b> + Person, Ort, Film: Je <b>connais</b> Nora. Je <b>connais</b> Esch.',
      html: () => lead('Beide heißen „wissen“ oder „kennen“ – aber sie werden verschieden benutzt.') +
        schritte(['<b>Was kommt nach der Lücke?</b> Ein Verb (nager) oder où, quand, à quelle heure → <b>savoir</b>. Eine Person, ein Ort, ein Film → <b>connaître</b>.', '<b>Form</b> passend zur Person aus der Tabelle.']) +
        tabelle(['', 'savoir', 'connaître'], [['je', 'sais', 'connais'], ['tu', 'sais', 'connais'], ['il / elle', 'sait', 'conna<b>î</b>t'], ['nous', 'savons', 'connaissons'], ['vous', 'savez', 'connaissez'], ['ils / elles', 'savent', 'connaissent']]) +
        hoerAlle('je sais, tu sais, il sait, nous savons, vous savez, ils savent. Je connais, tu connais, il connaît, nous connaissons, vous connaissez, ils connaissent.') +
        beispiele([['Je sais jouer du piano.', 'Ich kann Klavier spielen.'], ['Vous connaissez Nora Valen ?', 'Kennen Sie Nora Valen?']]) +
        achtung('il conna<b>î</b>t mit Hut auf dem i. Und „ich kann schwimmen“ heißt <b>je sais nager</b> (savoir!).') +
        soTest(C_SC[0], C_SC[1], 'Vous ' + L + ' Nora Valen ?', 'Vous <b>connaissez</b> Nora Valen ?'),
      aufgaben: ['savoir', 'savoir'] },
    { t: 'ce que oder ce qui?', kurz: '<b>Ce que</b> j’aime, c’est … (danach eine Person, die etwas tut: je, tu …) · <b>Ce qui</b> me plaît, c’est … (danach gleich das Verb)',
      html: () => lead('Mit <b>ce que</b> und <b>ce qui</b> sagst du deine Meinung: „Was ich mag, ist …“.') +
        schritte(['<b>Schau direkt hinter die Lücke.</b>', 'Steht dort <b>je, tu, nous …</b> (wer etwas tut)? → <b>Ce que</b>.', 'Steht dort gleich ein <b>Verb</b> oder <b>me / m’</b> + Verb? → <b>Ce qui</b>.']) +
        tabelle(['', 'danach kommt', 'Beispiel', 'Deutsch'], [['<b>ce que</b>', 'je, tu, nous …', fr('Ce que j’aime, c’est le parc.'), 'Was ich mag, ist der Park.'], ['<b>ce qui</b>', 'ein Verb (oder me + Verb)', fr('Ce qui me plaît, c’est le cinéma.'), 'Was mir gefällt, ist das Kino.']]) +
        achtung('Vor einem Vokal: ce que → <b>ce qu’</b>il aime. Aber ce qui bleibt immer ce qui.') +
        soTest(C_CEQ[0], C_CEQ[1], L + ' j’aime, c’est la piscine.', '<b>Ce que</b> j’aime, c’est la piscine.'),
      aufgaben: ['ceQue', 'ceQue'] },
    { t: 'Was es gibt und was fehlt', kurz: 'Il y a <b>trop de</b> voitures. · Il <b>manque</b> un endroit pour les jeunes. · Il <b>n’</b>y a <b>aucun</b> bus (m.) / <b>aucune</b> piste (f.).',
      html: () => lead('So sagst du, was in deiner Gemeinde gut ist und was fehlt.') +
        schritte(['<b>Zu viel?</b> → il y a <b>trop de</b>.', '<b>Es fehlt etwas?</b> → il <b>manque</b> + un / une …', '<b>Kein einziges?</b> → il n’y a <b>aucun</b> (le …) / <b>aucune</b> (la …).']) +
        tabelle(['', 'Deutsch', 'Beispiel'], [['il y a trop de', 'es gibt zu viel(e)', fr('Il y a trop de voitures.')], ['il manque', 'es fehlt', fr('Il manque une maison des jeunes.')], ['il n’y a aucun …', 'es gibt keinen einzigen', fr('Il n’y a aucun bus le dimanche.')], ['il n’y a aucune …', 'es gibt keine einzige', fr('Il n’y a aucune piste cyclable.')]]) +
        achtung('<b>aucun</b> braucht immer <b>ne</b>: Il <b>n’</b>y a aucun bus. Und es passt sich an: aucun (le bus), aucun<b>e</b> (la piste). Nach trop nur <b>de</b>: trop <b>de</b> bruit.') +
        soTest(C_COMM[0], C_COMM[1], 'Pas un seul bus le dimanche : il n’y a ' + L + ' bus.', 'il n’y a <b>aucun</b> bus.'),
      aufgaben: ['commune', 'commune'] },
  ],
  karten: {
    y: { t: 'Oui, j’y vais.', gen: (b) => {
      const [f, r, falsch, alt] = zufall(YQ);
      return SATZ(b, { frage: 'Antworte mit <b>y</b>: <b>' + esc(f) + '</b>', r, falsche: falsch, alt, warum: '<b>y</b> steht vor dem Verb: <b>' + esc(r) + '</b>', consigne: C_Y });
    } },
    savoir: { t: 'savoir oder connaître?', gen: (b) => {
      const [satz, v, p, info] = zufall(SC), r = (v === 'savoir' ? SAV : CON)[p], anders = (v === 'savoir' ? CON : SAV)[p];
      const mehr = mischen([...new Set([...Object.values(SAV), ...Object.values(CON)])].filter((x) => x !== r && x !== anders)).slice(0, 2);
      return LK(b, { satz, r, warum: info + ' → <b>' + r + '</b>: ' + fett(satz, r), consigne: C_SC, optionen: mischen([r, anders, ...mehr]), alt: r === 'connaît' ? ['connait'] : [], hinweis: 'Ergänze: <b>savoir</b> oder <b>connaître</b> in der richtigen Form.' });
    } },
    ceQue: { t: 'ce que oder ce qui?', gen: (b) => {
      const [satz, r] = zufall(CEQ);
      const warum = (r === 'Ce que' ? 'Danach kommt eine Person, die etwas tut (je, tu, nous …) → <b>Ce que</b>: ' : 'Danach kommt direkt das Verb (oder me, m’ + Verb) → <b>Ce qui</b>: ') + fett(satz, r);
      return LK(b, { satz, r, warum, consigne: C_CEQ, optionen: ['Ce que', 'Ce qui', 'Qu’est-ce que'], alt: [klein1(r)], hinweis: 'Ergänze: <b>Ce que</b> oder <b>Ce qui</b>?' });
    } },
    commune: { t: 'trop de, il manque, aucun', gen: (b) => {
      const [satz, r, falsch, info] = zufall(COMM);
      return LK(b, { satz, r, falsche: falsch, warum: info + ': ' + fett(satz, r), consigne: C_COMM, hinweis: 'Ergänze: <b>trop de, manque, aucun</b> oder <b>aucune</b>.' });
    } },
  },
  test: () => [['y', 2], ['savoir', 1], ['savoir', 1], ['ceQue', 1], ['ceQue', 1], ['commune', 1], ['commune', 1]],
};

// ---------- Etappe 6: Texte inconnu ----------
// rf: [Satz, vrai?, Beleg im Text] · info: [Frage, Antwort, falsche Antworten, weitere richtige Antworten]
const TEXTE = [
  { titel: 'En bref · Echternach : un festival de films pour les jeunes', text: 'Samedi dernier, 400 jeunes sont venus au premier festival de courts métrages à Echternach. Les élèves de six lycées ont présenté leurs films. Le prix du meilleur film est allé à la classe 5P2 de Wiltz pour « Le Dernier Bus », une comédie de dix minutes. « Nous avons travaillé trois mois sur ce film », explique Mia, 14 ans. Le festival va revenir l’année prochaine.',
    rf: [['Le festival a eu lieu samedi dernier.', true, 'Samedi dernier, 400 jeunes sont venus'], ['300 jeunes sont venus au festival.', false, '400 jeunes sont venus'], ['Les élèves de six lycées ont présenté des films.', true, 'Les élèves de six lycées ont présenté leurs films.'],
      ['Le film de Wiltz est un film d’horreur.', false, '« Le Dernier Bus », une comédie de dix minutes'], ['La classe de Wiltz a travaillé trois mois sur son film.', true, 'Nous avons travaillé trois mois sur ce film'], ['Il n’y aura plus de festival.', false, 'Le festival va revenir l’année prochaine.']],
    info: [['Où est-ce que le festival a eu lieu ?', 'À Echternach.', ['À Wiltz.', 'À Esch-sur-Alzette.', 'À Mersch.'], ['Il a eu lieu à Echternach.', 'Le festival a eu lieu à Echternach.', 'Echternach.']],
      ['Qui a gagné le prix du meilleur film ?', 'La classe 5P2 de Wiltz.', ['Mia.', 'Un lycée d’Echternach.', 'Six lycées.'], ['La classe de Wiltz.', 'La 5P2 de Wiltz.', 'Une classe de Wiltz.', 'La 5P2.', 'La classe 5P2.']],
      ['Combien de temps dure « Le Dernier Bus » ?', 'Dix minutes.', ['Trois mois.', 'Une heure.', 'Quatorze minutes.'], ['10 minutes', 'Il dure dix minutes.', 'Le film dure dix minutes.', 'Il dure 10 minutes.']]] },
  { titel: 'Portrait · Léo Marchal, l’acteur de « L’Ombre du port »', text: 'Léo Marchal est né en 2004 à Dudelange. À huit ans, il a joué dans une pièce de théâtre à l’école. Pendant ses études, il a travaillé comme serveur dans un café. En 2023, il a eu son premier grand rôle : un jeune policier dans la série « L’Ombre du port ». Aujourd’hui, il habite à Paris. Ce qu’il aime le plus ? « Jouer avec des acteurs plus âgés. J’apprends beaucoup ! »',
    rf: [['Léo Marchal est né à Dudelange.', true, 'Léo Marchal est né en 2004 à Dudelange.'], ['Il a fait du théâtre pour la première fois à dix ans.', false, 'À huit ans, il a joué dans une pièce de théâtre'], ['Il a travaillé comme serveur.', true, 'il a travaillé comme serveur dans un café'],
      ['Dans la série, il joue un médecin.', false, 'un jeune policier dans la série'], ['Aujourd’hui, il habite à Luxembourg.', false, 'Aujourd’hui, il habite à Paris.'], ['Il aime jouer avec des acteurs plus âgés.', true, 'Jouer avec des acteurs plus âgés.']],
    info: [['Quand est-ce que Léo Marchal est né ?', 'En 2004.', ['En 2023.', 'En 2008.', 'À huit ans.'], ['2004', 'Il est né en 2004.']],
      ['Quel rôle est-ce qu’il joue dans « L’Ombre du port » ?', 'Un jeune policier.', ['Un serveur.', 'Un acteur.', 'Un journaliste.'], ['Un policier.', 'Il joue un jeune policier.', 'Il joue un policier.']],
      ['Où est-ce qu’il habite aujourd’hui ?', 'À Paris.', ['À Dudelange.', 'À Luxembourg.', 'À Bruxelles.'], ['Paris.', 'Il habite à Paris.']]] },
  { titel: 'Petite annonce · La télé des jeunes cherche…', text: '… des présentateurs et des présentatrices de 13 à 16 ans pour l’émission « Planète Ados », le samedi matin. Tu es curieux ou curieuse, tu parles clairement et tu aimes le contact avec les gens ? · Nous cherchons aussi un monteur ou une monteuse vidéo : tu dois être patient(e) et organisé(e). · Pas d’expérience ? Pas de problème : nous t’apprenons le métier ! · Envoie-nous un message avant le 15 mars.',
    rf: [['C’est une émission de télévision.', true, 'La télé des jeunes cherche… pour l’émission « Planète Ados »'], ['L’émission passe le dimanche matin.', false, 'le samedi matin'], ['Les présentateurs ont entre 13 et 16 ans.', true, 'de 13 à 16 ans'],
      ['Le monteur vidéo doit être patient.', true, 'tu dois être patient(e) et organisé(e)'], ['Il faut avoir de l’expérience.', false, 'Pas d’expérience ? Pas de problème'], ['Il faut envoyer un message avant le 15 mai.', false, 'Envoie-nous un message avant le 15 mars.']],
    info: [['Quand passe l’émission ?', 'Le samedi matin.', ['Le dimanche matin.', 'Le samedi soir.', 'Le 15 mars.'], ['Samedi matin.', 'Elle passe le samedi matin.', 'Le samedi.']],
      ['Comment doit être le monteur ou la monteuse vidéo ?', 'Patient et organisé.', ['Curieux et drôle.', 'Sportif.', 'Célèbre.'], ['Patiente et organisée.', 'Patient(e) et organisé(e).', 'Il doit être patient et organisé.', 'Être patient et organisé.']],
      ['Qu’est-ce qu’il faut faire avant le 15 mars ?', 'Envoyer un message.', ['Faire un stage.', 'Aller à la télé.', 'Acheter un micro.'], ['Il faut envoyer un message.', 'On doit envoyer un message.', 'Un message.']]] },
  { titel: 'Faits divers · Un chat sur le toit du bus', text: 'Lundi matin, à Ettelbruck, un chauffeur de bus a entendu un bruit bizarre. D’abord, il a arrêté le bus. Ensuite, il est sorti et il a vu un petit chat sur le toit ! Les passagers ont pris des photos. Puis, les pompiers sont arrivés et ils ont pris le chat. Finalement, le bus est reparti avec quinze minutes de retard. « Je n’ai jamais vu ça ! », raconte le chauffeur.',
    rf: [['L’histoire s’est passée lundi matin.', true, 'Lundi matin, à Ettelbruck'], ['Le chauffeur a vu un chien.', false, 'il a vu un petit chat sur le toit'], ['Le chat était sur le toit du bus.', true, 'un petit chat sur le toit'],
      ['Les passagers ont appelé la police.', false, 'Les passagers ont pris des photos.'], ['Les pompiers ont pris le chat.', true, 'les pompiers sont arrivés et ils ont pris le chat'], ['Le bus est reparti sans retard.', false, 'le bus est reparti avec quinze minutes de retard']],
    info: [['Où est-ce que l’histoire s’est passée ?', 'À Ettelbruck.', ['À Wiltz.', 'À Diekirch.', 'À Mersch.'], ['Ettelbruck.', 'Elle s’est passée à Ettelbruck.']],
      ['Qu’est-ce que le chauffeur a fait d’abord ?', 'Il a arrêté le bus.', ['Il a appelé les pompiers.', 'Il a pris des photos.', 'Il est monté sur le toit.'], ['Arrêter le bus.', 'Il arrête le bus.', 'D’abord, il a arrêté le bus.']],
      ['Le bus a combien de minutes de retard ?', 'Quinze minutes.', ['Cinq minutes.', 'Vingt minutes.', 'Une heure.'], ['15 minutes', 'Quinze.', '15', 'Le bus a quinze minutes de retard.']]] },
  { titel: 'Le top 3 du club ciné', text: 'Numéro 1 : « Mission Lune », film de science-fiction, 9 voix · Numéro 2 : « Rire au collège », comédie, 7 voix · Numéro 3 : « Le Secret du lac », film d’aventure, 5 voix · L’avis de Jade : Pour moi, « Rire au collège » est plus drôle que « Mission Lune », mais « Mission Lune » est le meilleur film : les effets spéciaux sont magnifiques et l’histoire est passionnante. « Le Secret du lac » est un peu long, mais les acteurs jouent très bien.',
    rf: [['Le numéro 1 est un film de science-fiction.', true, 'Numéro 1 : « Mission Lune », film de science-fiction'], ['La comédie a 9 voix.', false, '« Rire au collège », comédie, 7 voix'], ['Pour Jade, la comédie est plus drôle que le film de science-fiction.', true, '« Rire au collège » est plus drôle que « Mission Lune »'],
      ['Pour Jade, le meilleur film, c’est la comédie.', false, '« Mission Lune » est le meilleur film'], ['Jade trouve le film d’aventure un peu long.', true, '« Le Secret du lac » est un peu long'], ['Dans le film d’aventure, les acteurs jouent mal.', false, 'les acteurs jouent très bien']],
    info: [['Quel film est numéro 1 ?', '« Mission Lune ».', ['« Rire au collège ».', '« Le Secret du lac ».', '« Planète Zéro ».'], ['C’est « Mission Lune ».', 'Le film de science-fiction.']],
      ['Quel genre de film est « Le Secret du lac » ?', 'Un film d’aventure.', ['Une comédie.', 'Un film de science-fiction.', 'Un film d’horreur.'], ['C’est un film d’aventure.', 'Film d’aventure.']],
      ['Pourquoi « Mission Lune » est le meilleur film pour Jade ?', 'Les effets spéciaux sont magnifiques et l’histoire est passionnante.', ['Il est très drôle.', 'Il est très court.', 'Les acteurs sont connus.'], ['Parce que les effets spéciaux sont magnifiques et l’histoire est passionnante.', 'Les effets spéciaux sont magnifiques.', 'Parce que les effets spéciaux sont magnifiques.', 'Les effets spéciaux et l’histoire.']]] },
];
// Drei Aufgaben hintereinander zum selben Text – wie im Test (ein Text, mehrere Fragen)
let leseZ = ganz(0, 14);
const leseText = () => TEXTE[Math.floor(leseZ++ / 3) % TEXTE.length];
const kasten = (tx) => textKasten(tx.titel, esc(tx.text).replace(/ · /g, '<br>'));
const EIGEN = /^(«|M\. |Mia|Jade|Léo|Nora|Echternach|Ettelbruck|Paris)/;
const varianten = (ls) => [...new Set(ls.flatMap((x) => { const o = x.replace(/«\s*|\s*»/g, ''); return [x, o, ...(EIGEN.test(x) ? [] : [klein1(x), klein1(o)])]; }))];
const C_RF = ['Lis le texte. Vrai ou faux ?', 'Lies den Text. Richtig oder falsch?'];
const C_INFO = ['Lis le texte et réponds aux questions.', 'Lies den Text und beantworte die Fragen.'];
const E6 = {
  id: 'lecture', t: 'Texte inconnu', sy: '📖', farbe: '#ff9f6b', ex: 'Ex. 6', punkte: 10,
  imTest: [C_RF, C_INFO],
  regeln: [
    { t: 'Erst die Frage, dann der Text', kurz: 'Lies zuerst den Satz oder die Frage. Such dann im Text das <b>Schlüsselwort</b> (Name, Zahl, Datum, Ort …).',
      html: () => lead('Nachrichten, Porträts und Anzeigen haben viele Zahlen und Namen. Du musst nicht jedes Wort verstehen.') +
        schritte(['Lies den <b>Satz</b> oder die <b>Frage</b>.', 'Such im Text das <b>Schlüsselwort</b>: einen Namen, eine Zahl, ein Datum.', 'Lies den Satz im Text <b>genau</b> – und vergleiche Wort für Wort.']) +
        kasten(TEXTE[0]) +
        achtung('Was <b>im Text</b> steht, zählt – nicht, was du denkst.') +
        soTest(C_RF[0], C_RF[1], '« 300 jeunes sont venus au festival. »<small>= 300 Jugendliche sind zum Festival gekommen.</small>', '<b>faux</b> – im Text steht: <b>400</b> jeunes sont venus.<small>= 400 Jugendliche sind gekommen.</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Vrai ou faux: genau vergleichen', kurz: 'Achte auf <b>Zahlen, Daten, Berufe</b> und auf <b>ne … plus / ne … jamais</b>. Nur wenn <b>alles</b> stimmt, ist der Satz <b>vrai</b>.',
      html: () => lead('<b>vrai</b> = richtig · <b>faux</b> = falsch. Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders – oder der Satz sagt das Gegenteil:') +
        schritte(['Such die <b>Stelle im Text</b>, um die es geht.', 'Vergleiche <b>Wort für Wort</b>: Zahl, Name, Ort, Zeit, ne … pas.', 'Alles gleich → <b>vrai</b>. Ein Wort anders → <b>faux</b>.']) +
        regeln(['Text: « un jeune <b>policier</b> » – Satz: « il joue un <b>médecin</b> » → <b>faux</b> <span class="pf-leise">= ein junger Polizist – er spielt einen Arzt</span>', 'Text: « Le festival <b>va revenir</b>. » – Satz: « Il <b>n’y aura plus</b> de festival. » → <b>faux</b> <span class="pf-leise">= Das Festival kommt wieder. – Es wird kein Festival mehr geben.</span>', 'Text: « Rire au collège est plus drôle que Mission Lune » – Satz: « la comédie est plus drôle » → <b>vrai</b> <span class="pf-leise">= … ist lustiger als … – die Komödie ist lustiger</span>']) +
        achtung('Ein Satz kann <b>andere Wörter</b> benutzen und trotzdem vrai sein. Frag dich: Sagt er <b>dasselbe</b> wie der Text?') +
        soTest(C_RF[0], C_RF[1], '« Dans la série, il joue un médecin. »<small>= In der Serie spielt er einen Arzt.</small>', '<b>faux</b> – im Text steht: un jeune <b>policier</b>.<small>= ein junger Polizist</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Qui ?</b> Person · <b>Où ?</b> Ort · <b>Quand ?</b> Zeit · <b>Combien ?</b> Zahl · <b>Pourquoi ?</b> Grund (parce que …). Kurz antworten – oder mit <b>il / elle</b>.',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst. Eine kurze Antwort reicht.') +
        tabelle(['Frage', 'du suchst', 'Antwort'], [[fr('<b>Qui</b> a gagné le prix ?') + de('Wer hat den Preis gewonnen?'), 'eine Person, eine Gruppe', 'La classe 5P2 de Wiltz.' + de('Die Klasse 5P2 aus Wiltz.')], [fr('<b>Quand</b> est-il né ?') + de('Wann ist er geboren?'), 'ein Datum', 'En 2004.' + de('2004.')], [fr('<b>Où</b> habite-t-il ?') + de('Wo wohnt er?'), 'einen Ort', 'À Paris.' + de('In Paris.')], [fr('<b>Combien</b> de minutes ?') + de('Wie viele Minuten?'), 'eine Zahl', 'Quinze minutes.' + de('Fünfzehn Minuten.')], ['<b>Pourquoi</b> … ?' + de('Warum …?'), 'einen Grund', 'Parce que …' + de('Weil …')]]) +
        schritte(['<b>Fragewort</b> lesen: Was suchst du?', '<b>Stelle im Text</b> finden.', '<b>Kurz antworten</b> – oder als ganzer Satz mit <b>il / elle</b>.']) +
        achtung('Im Text spricht der Chauffeur selbst: « Je n’ai jamais vu ça ! » (= So etwas habe ich nie gesehen!) Du schreibst <b>über</b> ihn: <b>Il</b> n’a jamais vu ça. (= Er hat so etwas nie gesehen.)') +
        soTest(C_INFO[0], C_INFO[1], 'Où est-ce que le festival a eu lieu ?<small>= Wo hat das Festival stattgefunden?</small>', 'À Echternach.<small>= In Echternach.</small>'),
      aufgaben: ['info', 'info'] },
  ],
  karten: {
    rf: { t: 'Vrai ou faux ?', gen: () => {
      const tx = leseText(), [s, ok, beleg] = zufall(tx.rf);
      return W('« ' + esc(s) + ' »', ok ? 'vrai' : 'faux', [], 'Der Satz ist <b>' + (ok ? 'vrai' : 'faux') + '</b>. Im Text steht: <i>' + esc(beleg) + '</i>', { text: kasten(tx), optionen: ['vrai', 'faux'], consigne: C_RF });
    } },
    info: { t: 'Questions sur le texte', gen: (b) => {
      const tx = leseText(), [f, r, falsch, ls] = zufall(tx.info), warum = 'Im Text steht es: <b>' + esc(r) + '</b>';
      if (b < 2) return W('<b>' + esc(f) + '</b>', r, falsch, warum, { text: kasten(tx), consigne: C_INFO });
      return T('<b>' + esc(f) + '</b>', varianten([r, ...ls]), warum, { text: kasten(tx), breit: true, muster: r, ...(/\d/.test(r) || r.length < 12 ? {} : { aehnlich: 0.8 }), consigne: C_INFO });
    } },
  },
  test: () => [['rf', 1], ['rf', 1], ['rf', 1], ['info', 2], ['rf', 1], ['rf', 1], ['rf', 1], ['info', 2]],
};

// ---------- Etappe 7: Mon texte – ma série préférée ----------
const BSP7 = 'Ma série préférée, c’est « La Classe des Inventeurs ». C’est une série pour les jeunes. C’est l’histoire de quatre élèves qui construisent des robots. Le personnage principal s’appelle Max. C’est un personnage drôle et très curieux. Je regarde la série le samedi soir avec ma sœur. Elle est plus drôle que les autres séries. Pour moi, c’est la meilleure série parce que l’histoire est passionnante.';
const E7 = {
  id: 'texte', t: 'Mon texte : ma série préférée', sy: '✍️', farbe: '#2fd3a0', ex: 'Ex. 7', punkte: 8,
  imTest: [['Présente ta série préférée (vraie ou inventée) : le titre, le genre, l’histoire, le personnage principal, quand tu la regardes, une comparaison et ton avis.', 'Stell deine Lieblingsserie vor (echt oder ausgedacht): Titel, Art, Handlung, Hauptfigur, wann du sie schaust, einen Vergleich und deine Meinung.']],
  regeln: [{ t: 'So stellst du deine Lieblingsserie vor', kurz: '',
    html: () => lead('Im Test stellst du eine Serie vor – eine echte oder eine ausgedachte. Hier baust du deinen Text <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: la série préférée de Sami', esc(BSP7)) + hoerAlle(BSP7, 'Beispiel anhören') +
      regeln(['Die Art: C’est <b>une</b> série policière · <b>une</b> comédie · <b>un</b> dessin animé.', '<b>la</b> série ist weiblich: <b>Elle</b> est plus drôl<b>e</b> · plus passionnant<b>e</b> – und es heißt <b>la meilleure</b> série.', 'Vergleichen: plus … <b>que</b> · moins … <b>que</b> · aussi … <b>que</b>. Begründen: <b>parce que</b> …']) +
      achtung('Du darfst eine Serie erfinden. Schreib nur, was du auch sagen möchtest.') +
      soTest('Présente ta série préférée : le titre, le genre, l’histoire, le personnage principal, quand tu la regardes, une comparaison, ton avis.', 'Stell deine Lieblingsserie vor: Titel, Art, Handlung, Hauptfigur, wann du sie schaust, einen Vergleich, deine Meinung.', '', 'Ma série préférée, c’est « … ». C’est une comédie. …') }],
  schreiben: {
    consigne: ['Présente ta série préférée. Écris une phrase complète.', 'Stell deine Lieblingsserie vor. Schreib einen ganzen Satz.'],
    merken: ['Ma série préférée, c’est « … ». · C’est une série … / une comédie …', 'C’est l’histoire de / d’ … · Le personnage principal s’appelle … · C’est un personnage …', 'Elle est plus … que … · Pour moi, c’est la meilleure série parce que …'],
    felder: [
      { id: 'titre', frage: 'Quelle est ta série préférée ? (Wie heißt deine Lieblingsserie?)', vor: 'Ma série préférée, c’est', beispiele: ['« L’Ombre du port »', '« La Classe des Inventeurs »', '« Planète Ados »'], muss: 's[ée]rie|c.est' },
      { id: 'genre', frage: 'C’est quel genre de série ? (Was für eine Serie ist es?)', vor: 'C’est', beispiele: ['une série policière', 'une comédie', 'une série de science-fiction', 'un dessin animé'], muss: 'c.est|s[ée]rie' },
      { id: 'histoire', frage: 'C’est l’histoire de qui ? (Worum geht es?)', vor: 'C’est l’histoire', beispiele: ['d’une jeune journaliste', 'de quatre élèves qui construisent des robots', 'd’un policier à Esch'], muss: 'histoire' },
      { id: 'personnage', frage: 'Comment s’appelle le personnage principal ? (Wie heißt die Hauptfigur?)', vor: 'Le personnage principal s’appelle', beispiele: ['Max', 'Lou', 'Inès'], muss: 'appelle|personnage' },
      { id: 'qualite', frage: 'Comment est ce personnage ? (Wie ist die Figur?)', vor: 'C’est un personnage', beispiele: ['drôle et courageux', 'très curieux', 'intelligent et sympa'], muss: 'personnage|est' },
      { id: 'quand', frage: 'Quand est-ce que tu regardes la série ? (Wann schaust du sie?)', vor: 'Je regarde la série', beispiele: ['le samedi soir', 'avec ma sœur', 'sur ma tablette'], muss: 'regarde' },
      { id: 'comparer', frage: 'Compare la série. (Vergleiche die Serie.)', vor: 'Elle est plus', beispiele: ['drôle que les autres séries', 'passionnante que le journal télévisé', 'intéressante que « Planète Zéro »'], muss: 'plus|moins|aussi' },
      { id: 'avis', frage: 'Pourquoi c’est ta série préférée ? (Warum ist es deine Lieblingsserie?)', vor: 'Pour moi, c’est la meilleure série parce que', beispiele: ['l’histoire est passionnante', 'les acteurs jouent très bien', 'je rigole beaucoup'], muss: 'parce|meilleure' },
    ],
  },
};

export default {
  code: 'TEST-FR4', fach: 'fr', nr: 4, titel: 'Médias et stars', thema: 'Films, séries, journal télévisé, presse, professions, comparer, raconter au passé', a1: '#b0285f', a2: '#f0a6c3', sprache: 'fr',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Kopfhörer „Star“', { art: 'kopf', sy: '🎬', wert: 'kopfhoerer', farbe: '#b0285f' }],
};
