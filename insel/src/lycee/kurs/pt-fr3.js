// Prüfungs-Training Français · Module 3 « Bien-être et vacances » (A1.2–A2.1: loisirs, télévision, corps et santé, vacances).
// Inhalte: Modulheft tools/hefte/inhalt/franzoesisch-m3.mjs (faire du / jouer au, quel, est-ce que, venir/lire/préférer, avoir mal à,
// devoir, beaucoup de / peu de, verbes pronominaux, futur proche, en/au/aux/à, passé composé avec avoir et être).
// 7 Etappen = 7 Teile des Tests (Ex. 1–7), zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben.
// Getestet wird nur Französisch, erklärt wird auf Deutsch. Personen, Sendungen und Texte: ausgedacht. Gesundheit: nur einfache, vorsichtige Tipps.
import { esc, zufall, mischen, ganz, wahlAus, lead, achtung, trick, regeln, soTest, tabelle, textKasten, hoerKnopf, woerter } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), warum, ...x });
const K = (frage, kacheln, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// Lückensatz zum Schreiben: Die Frage ist nur der Hinweis, der Satz steht um das Eingabefeld herum
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, ...x });
const klein1 = (s) => s.charAt(0).toLowerCase() + s.slice(1);
// Satz mit eingesetzter Lösung (ohne Leerzeichen nach j’, l’, d’, m’) – als Text und mit fetter Lösung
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
function LK(b, { satz, r, falsche = [], warum, consigne, hinweis, klein = '', alt = [], optionen = null }) {
  const hoerNach = voll(satz, r);
  if (b < 2) return W(lueckeSatz(satz) + (klein ? ' <small>(' + klein + ')</small>' : ''), r, falsche, warum, { consigne, hoerNach, ...(optionen ? { optionen } : {}) });
  return TL(hinweis, satz, [r, ...alt], warum, { consigne, hoerNach });
}
// Satz in Kacheln: Satzzeichen hängen am Wort davor, der Schlusspunkt fällt weg
const kachelnAus = (s) => s.replace(/\s*[.?!]$/, '').split(' ').reduce((a, w) => (/^[!?:,]$/.test(w) && a.length ? (a[a.length - 1] += ' ' + w, a) : (a.push(w), a)), []);
const PERS = { je: 'je / j’', tu: 'tu', il: 'il / elle / on', nous: 'nous', vous: 'vous', ils: 'ils / elles' };
// Ganzer Satz: Stufe 0 antippen, Stufe 1 Kacheln, ab Stufe 2 selbst schreiben
function SATZ(b, { frage, r, falsche, warum, consigne, alt = [], extra = null }) {
  if (b === 0) return W(frage, r, falsche, warum, { consigne, hoerNach: r });
  const folge = kachelnAus(r);
  if (b === 1) return { typ: 'kacheln', frage: frage + '<br><small>Bau den Satz.</small>', kacheln: mischen(extra ? [...folge, extra] : folge), folge, loesungen: [r], warum, consigne, hoerNach: r };
  return T(frage, [r, ...alt], warum, { breit: true, consigne, hoerNach: r });
}

// ---------- Etappe 1: Loisirs et questions ----------
const FAIRE = [['Je fais ___ vélo le dimanche.', 'du', 'le vélo = masculin'], ['Tu fais ___ danse ?', 'de la', 'la danse = féminin'], ['Luca fait ___ escalade.', 'de l’', 'l’escalade beginnt mit einem Vokal'],
  ['Nous faisons ___ natation au club.', 'de la', 'la natation = féminin'], ['Elle fait ___ judo.', 'du', 'le judo = masculin'], ['Ils font ___ athlétisme.', 'de l’', 'l’athlétisme beginnt mit einem Vokal'],
  ['Je fais ___ skate au parc.', 'du', 'le skate = masculin'], ['Vous faites ___ gymnastique ?', 'de la', 'la gymnastique = féminin'], ['Mia fait ___ équitation.', 'de l’', 'l’équitation beginnt mit einem Vokal'],
  ['On fait ___ kayak cet été ?', 'du', 'le kayak = masculin']];
const JOUER = [['Elle joue ___ basket.', 'au', 'Sport: le basket → à + le = au'], ['Nous jouons ___ cartes.', 'aux', 'Spiel: les cartes → à + les = aux'], ['Je joue ___ piano.', 'du', 'Instrument: le piano → de + le = du'],
  ['Tu joues ___ guitare ?', 'de la', 'Instrument: la guitare → de la'], ['Ils jouent ___ pétanque.', 'à la', 'Spiel: la pétanque → à la'], ['Yusuf joue ___ foot au club.', 'au', 'Sport: le foot → au'],
  ['Mia joue ___ violon.', 'du', 'Instrument: le violon → du'], ['On joue ___ échecs ?', 'aux', 'Spiel: les échecs → aux'], ['Vous jouez ___ batterie ?', 'de la', 'Instrument: la batterie → de la'],
  ['Je joue ___ jeux vidéo le soir.', 'aux', 'Spiel: les jeux vidéo → aux'], ['Lina joue ___ volley.', 'au', 'Sport: le volley → au']];
const QUEL = [['Tu regardes ___ film ce soir ?', 'quel', 'le film = masculin'], ['Tu préfères ___ série ?', 'quelle', 'la série = féminin'], ['Le jeu commence à ___ heure ?', 'quelle', 'l’heure = féminin'],
  ['C’est sur ___ chaîne ?', 'quelle', 'la chaîne = féminin'], ['Tu fais ___ sport ?', 'quel', 'le sport = masculin'], ['Tu préfères ___ activité ?', 'quelle', 'l’activité = féminin'],
  ['Tu joues de ___ instrument ?', 'quel', 'l’instrument = masculin'], ['Tu aimes ___ émissions ?', 'quelles', 'les émissions = féminin pluriel'], ['Tu lis ___ livres en ce moment ?', 'quels', 'les livres = masculin pluriel'],
  ['Le match de basket est ___ jour ?', 'quel', 'le jour = masculin']];
const FRAGEN = [
  { a: 'Je fais de l’escalade.', hint: 'quel sport · tu · faire', r: 'Tu fais quel sport ?', alt: ['Quel sport est-ce que tu fais ?', 'Quel sport fais-tu ?', 'Quel sport tu fais ?'], falsch: ['Tu fais quelle sport ?', 'Tu fait quel sport ?', 'Quel sport tu fait ?'] },
  { a: 'Je joue au club de Differdange.', hint: 'où est-ce que · tu · jouer', r: 'Où est-ce que tu joues ?', alt: ['Tu joues où ?', 'Où joues-tu ?', 'Où est-ce que tu joues au foot ?'], falsch: ['Où est-ce que tu joue ?', 'Où est-ce tu joues ?', 'Quand est-ce que tu joues ?'] },
  { a: 'Oui, j’aime la danse.', hint: 'est-ce que · tu · aimer · la danse', r: 'Est-ce que tu aimes la danse ?', alt: ['Tu aimes la danse ?', 'Aimes-tu la danse ?'], falsch: ['Est-ce que tu aime la danse ?', 'Est-ce tu aimes la danse ?', 'Est-ce que tu aimes le danse ?'] },
  { a: 'Je préfère la série « Les Inventeurs ».', hint: 'quelle série · tu · préférer', r: 'Tu préfères quelle série ?', alt: ['Quelle série est-ce que tu préfères ?', 'Quelle série préfères-tu ?', 'Quelle série tu préfères ?'], falsch: ['Tu préfères quel série ?', 'Tu préfère quelle série ?', 'Tu préfères quelles série ?'] },
  { a: 'Oui, je joue du piano.', hint: 'est-ce que · tu · jouer · du piano', r: 'Est-ce que tu joues du piano ?', alt: ['Tu joues du piano ?', 'Joues-tu du piano ?'], falsch: ['Est-ce que tu joues au piano ?', 'Est-ce que tu joue du piano ?', 'Est-ce que tu joues de piano ?'] },
  { a: 'Je lis des BD le soir.', hint: 'quand est-ce que · tu · lire · des BD', r: 'Quand est-ce que tu lis des BD ?', alt: ['Tu lis des BD quand ?', 'Quand lis-tu des BD ?'], falsch: ['Quand est-ce que tu lit des BD ?', 'Quand est-ce que tu lire des BD ?', 'Où est-ce que tu lis des BD ?'] },
  { a: 'Je viens à vélo.', hint: 'comment est-ce que · tu · venir', r: 'Comment est-ce que tu viens ?', alt: ['Tu viens comment ?', 'Comment viens-tu ?'], falsch: ['Comment est-ce que tu vient ?', 'Comment est-ce que tu venir ?', 'Comment est-ce tu viens ?'] },
  { a: 'Je joue au basket le mardi et le jeudi.', hint: 'quand est-ce que · tu · jouer au basket', r: 'Quand est-ce que tu joues au basket ?', alt: ['Tu joues au basket quand ?', 'Quand joues-tu au basket ?'], falsch: ['Quand est-ce que tu joues du basket ?', 'Quand est-ce que tu joue au basket ?', 'Quand est-ce tu joues au basket ?'] }];
const FORMEN = {
  venir: { je: 'viens', tu: 'viens', il: 'vient', nous: 'venons', vous: 'venez', ils: 'viennent' }, lire: { je: 'lis', tu: 'lis', il: 'lit', nous: 'lisons', vous: 'lisez', ils: 'lisent' },
  préférer: { je: 'préfère', tu: 'préfères', il: 'préfère', nous: 'préférons', vous: 'préférez', ils: 'préfèrent' }, devoir: { je: 'dois', tu: 'dois', il: 'doit', nous: 'devons', vous: 'devez', ils: 'doivent' } };
const FORM_FEHL = { venir: ['venent', 'vienent', 'viennons'], lire: ['lies', 'lient'], préférer: ['préferes', 'préfèrons', 'préférent'], devoir: ['devent', 'doives', 'doient'] };
const VERBEN = [['Tu ___ avec moi au club ?', 'venir', 'tu'], ['Ils ___ au club le samedi.', 'venir', 'ils'], ['Vous ___ samedi ?', 'venir', 'vous'], ['Elle ___ de Differdange.', 'venir', 'il'], ['Je ___ à la fête !', 'venir', 'je'],
  ['Je ___ une BD dans mon lit.', 'lire', 'je'], ['Nous ___ le programme.', 'lire', 'nous'], ['Mia ___ beaucoup.', 'lire', 'il', 'Mia = elle'], ['Mes parents ___ le journal.', 'lire', 'ils', 'mes parents = ils'],
  ['Je ___ les jeux.', 'préférer', 'je'], ['Tu ___ les séries ?', 'préférer', 'tu'], ['Nous ___ le film.', 'préférer', 'nous'], ['Ils ___ les documentaires.', 'préférer', 'ils'], ['Vous ___ quelle chaîne ?', 'préférer', 'vous']];
function verbGen(pool, consigne) {
  return (b) => {
    const [satz, v, p, wer] = zufall(pool), r = FORMEN[v][p];
    const warum = (wer ? wer + ' → ' : '') + '<b>' + PERS[p] + '</b> + ' + v + ' → <b>' + r + '</b>: ' + fett(satz, r);
    return LK(b, { satz, r, falsche: [...new Set(Object.values(FORMEN[v])), ...FORM_FEHL[v]], warum, consigne, klein: v, hinweis: 'Ergänze die Form von <b>' + v + '</b>.' });
  };
}
const C_FAIRE = ['Complète avec du, de la ou de l’.', 'Ergänze du, de la oder de l’.'];
const C_JOUER = ['Complète avec au, à la, aux, du ou de la.', 'Ergänze au, à la, aux, du oder de la.'];
const C_QUEL = ['Complète avec quel, quelle, quels ou quelles.', 'Ergänze quel, quelle, quels oder quelles.'];
const C_FRAGE = ['Écris la question.', 'Schreib die passende Frage.'];
const C_VERBE = ['Complète avec la bonne forme du verbe au présent.', 'Ergänze die richtige Form des Verbs im Präsens.'];
const E1 = {
  id: 'loisirs', t: 'Loisirs et questions', sy: '⚽', farbe: '#5ec8ff', ex: 'Ex. 1', punkte: 8,
  imTest: [C_JOUER, C_QUEL, C_FRAGE, C_VERBE],
  regeln: [
    { t: 'faire du sport: du, de la, de l’', kurz: 'faire <b>du</b> vélo · faire <b>de la</b> danse · faire <b>de l’</b>escalade · Verneint: je ne fais <b>pas de</b> sport.',
      html: () => lead('Viele Sportarten sagst du mit <b>faire</b> (machen). Danach steht <b>du</b>, <b>de la</b> oder <b>de l’</b>.') +
        schritte(['<b>Welcher Artikel gehört zum Sport?</b> le vélo · la danse · l’escalade.', '<b>Tauschen:</b> le → <b>du</b> · la → <b>de la</b> · l’ (Vokal) → <b>de l’</b>.']) +
        tabelle(['', 'Beispiel', 'Deutsch'], [['le vélo → <b>du</b>', fr('Je fais du vélo.'), 'Ich fahre Rad.'], ['la danse → <b>de la</b>', fr('Tu fais de la danse ?'), 'Tanzt du?'], ['l’escalade → <b>de l’</b>', fr('Luca fait de l’escalade.'), 'Luca klettert.'], ['verneint → <b>pas de</b>', fr('Je ne fais pas de sport.'), 'Ich mache keinen Sport.']]) +
        achtung('Nie „de le“ – das wird immer <b>du</b>. Vor einem Vokal nie „de la“, sondern <b>de l’</b>: de l’équitation.') +
        soTest(C_FAIRE[0], C_FAIRE[1], 'Je fais ' + L + ' vélo.', 'Je fais <b>du</b> vélo.'),
      aufgaben: ['faire', 'faire'] },
    { t: 'jouer au … oder jouer du …?', kurz: 'Spiel, Sport: jouer <b>au</b> foot, <b>à la</b> pétanque, <b>aux</b> cartes · Instrument: jouer <b>du</b> piano, <b>de la</b> guitare',
      html: () => lead('<b>jouer</b> = spielen. Bei einem <b>Spiel</b> oder <b>Sport</b> steht <b>à</b>, bei einem <b>Instrument</b> steht <b>de</b>.') +
        schritte(['<b>Spiel/Sport oder Instrument?</b> Ball, Karten, Spiel → à · Musik → de.', '<b>Artikel verschmelzen:</b> à + le = <b>au</b> · à + les = <b>aux</b> · de + le = <b>du</b>. la bleibt: à la, de la.']) +
        tabelle(['', 'Spiel, Sport (à)', 'Instrument (de)'], [['le …', 'jouer <b>au</b> foot', 'jouer <b>du</b> piano'], ['la …', 'jouer <b>à la</b> pétanque', 'jouer <b>de la</b> guitare'], ['les …', 'jouer <b>aux</b> cartes', '—']]) +
        beispiele([['Yusuf joue au foot.', 'Yusuf spielt Fußball.'], ['Mia joue du piano.', 'Mia spielt Klavier.']]) +
        achtung('Nicht: „Je joue <s>au</s> piano.“ Ein Instrument hat immer <b>de</b>: Je joue <b>du</b> piano.') +
        soTest(C_JOUER[0], C_JOUER[1], 'Je joue ' + L + ' piano.', 'Je joue <b>du</b> piano.'),
      aufgaben: ['jouer', 'jouer'] },
    { t: 'quel, quelle, quels, quelles', kurz: '<b>quel</b> film · <b>quelle</b> série · <b>quels</b> livres · <b>quelles</b> émissions – quel passt sich dem Nomen an.',
      html: () => lead('<b>quel</b> heißt welcher, welche, welches. Es passt sich dem <b>Nomen</b> danach an – wie ein Adjektiv.') +
        schritte(['<b>Schau auf das Nomen:</b> le film → masculin · la série → féminin · les livres → Mehrzahl.', '<b>Endung:</b> féminin <b>+e</b> · Mehrzahl <b>+s</b>.']) +
        tabelle(['', 'eins', 'mehrere'], [['masculin', '<b>quel</b> film', '<b>quels</b> livres'], ['féminin', '<b>quelle</b> série', '<b>quelles</b> émissions']]) +
        beispiele([['Tu fais quel sport ?', 'Welchen Sport machst du?'], ['C’est sur quelle chaîne ?', 'Auf welchem Sender ist das?']]) +
        achtung('Alle vier Formen klingen <b>gleich</b>. Beim Schreiben zählt nur das Nomen: l’heure ist féminin → <b>quelle</b> heure.') +
        soTest(C_QUEL[0], C_QUEL[1], 'Tu préfères ' + L + ' série ?', 'Tu préfères <b>quelle</b> série ?'),
      aufgaben: ['quel', 'quel'] },
    { t: 'Fragen mit est-ce que', kurz: '<b>Est-ce que</b> tu aimes … ? (Ja/Nein) · <b>Où est-ce que</b> tu joues ? · <b>Quand est-ce que</b> … ? · <b>Comment est-ce que</b> … ?',
      html: () => lead('Im Test bekommst du eine <b>Antwort</b> und schreibst die passende <b>Frage</b>.') +
        schritte(['<b>Was sagt die Antwort?</b> Oui / Non → Est-ce que · ein Ort → Où · eine Zeit → Quand · wie → Comment · welcher Sport → quel sport.', '<b>Frage bauen:</b> Fragewort + <b>est-ce que</b> + <b>tu</b> + Verb + Rest.', '<b>Verb</b> für tu: je joue → tu jou<b>es</b>.']) +
        tabelle(['Antwort', 'Frage'], [['Oui, j’aime la danse.', fr('Est-ce que tu aimes la danse ?') + de('Magst du Tanzen?')], ['Je joue au club.', fr('Où est-ce que tu joues ?') + de('Wo spielst du?')], ['Je lis le soir.', fr('Quand est-ce que tu lis ?') + de('Wann liest du?')], ['Je viens à vélo.', fr('Comment est-ce que tu viens ?') + de('Wie kommst du?')], ['Je fais de l’escalade.', fr('Tu fais quel sport ?') + de('Welchen Sport machst du?')]]) +
        achtung('Nach <b>est-ce que</b> bleibt die normale Reihenfolge: Où est-ce que <b>tu joues</b> ? Und: je → <b>tu</b> (die Frage geht an die andere Person).') +
        soTest(C_FRAGE[0], C_FRAGE[1], 'Réponse : « Oui, j’aime la danse. »', 'Est-ce que tu aimes la danse ?'),
      aufgaben: ['question@ohneNeueVerben', 'question@ohneNeueVerben'] },
    { t: 'venir, lire, préférer', kurz: 'venir: je <b>viens</b> … ils <b>viennent</b> · lire: je <b>lis</b> … ils <b>lisent</b> · préférer: je préf<b>è</b>re, nous préf<b>é</b>rons, ils préf<b>è</b>rent',
      html: () => lead('Drei Verben für Freizeit und Fernsehen: <b>venir</b> = kommen · <b>lire</b> = lesen · <b>préférer</b> = lieber mögen.') +
        schritte(['<b>Wer?</b> Ein Nomen ist wie il / elle oder ils / elles: Mia → elle.', '<b>Form</b> aus der Tabelle nehmen – auf die Akzente achten.']) +
        tabelle(['', 'venir', 'lire', 'préférer'], [['je', 'viens', 'lis', 'préf<b>è</b>re'], ['tu', 'viens', 'lis', 'préf<b>è</b>res'], ['il / elle / on', 'vien<b>t</b>', 'li<b>t</b>', 'préf<b>è</b>re'], ['nous', 'venons', 'lisons', 'préf<b>é</b>rons'], ['vous', 'venez', 'lisez', 'préf<b>é</b>rez'], ['ils / elles', 'vie<b>nn</b>ent', 'lisent', 'préf<b>è</b>rent']]) +
        hoerAlle('je viens, tu viens, il vient, nous venons, vous venez, ils viennent. Je lis, tu lis, il lit, nous lisons, vous lisez, ils lisent.') +
        beispiele([['Mes parents lisent le journal.', 'Meine Eltern lesen die Zeitung.'], ['Tu préfères les séries ?', 'Magst du lieber Serien?']]) +
        achtung('préférer: <b>è</b> bei je, tu, il, ils – aber <b>é</b> bei nous und vous: nous préf<b>é</b>rons. Und ils vie<b>nn</b>ent mit zwei n.') +
        soTest(C_VERBE[0], C_VERBE[1], 'Ils ' + L + ' au club le samedi. <small>(venir)</small>', 'Ils <b>viennent</b> au club le samedi.'),
      aufgaben: ['verbes', 'verbes'] },
  ],
  karten: {
    faire: { t: 'faire du, de la, de l’', gen: (b) => {
      const [satz, r, info] = zufall(FAIRE);
      return LK(b, { satz, r, warum: info + ' → faire <b>' + r + '</b>: ' + fett(satz, r), consigne: C_FAIRE, optionen: ['du', 'de la', 'de l’', 'au'], hinweis: 'Ergänze: <b>du, de la</b> oder <b>de l’</b>?' });
    } },
    jouer: { t: 'jouer au / jouer du', gen: (b) => {
      const [satz, r, info] = zufall(JOUER);
      return LK(b, { satz, r, falsche: ['au', 'à la', 'aux', 'du', 'de la'], warum: info + ': ' + fett(satz, r), consigne: C_JOUER, hinweis: 'Ergänze: <b>au, à la, aux, du</b> oder <b>de la</b>?' });
    } },
    quel: { t: 'quel, quelle, quels, quelles', gen: (b) => {
      const [satz, r, info] = zufall(QUEL);
      return LK(b, { satz, r, warum: info + ' → <b>' + r + '</b>: ' + fett(satz, r), consigne: C_QUEL, optionen: ['quel', 'quelle', 'quels', 'quelles'], hinweis: 'Ergänze: <b>quel, quelle, quels</b> oder <b>quelles</b>?' });
    } },
    question: { t: 'Fragen stellen', gen: (b, thema) => {
      // venir, lire, préférer kommen erst in der nächsten Regel
      const f = ausThema(FRAGEN, thema, { ohneNeueVerben: (x) => !/venir|lire|préférer/.test(x.hint) }), warum = 'Die Frage zur Antwort „' + esc(f.a) + '“: <b>' + esc(f.r) + '</b>';
      if (b === 0) return W('Antwort: <b>« ' + esc(f.a) + ' »</b> – Welche Frage passt?', f.r, f.falsch, warum, { consigne: C_FRAGE, hoerNach: f.r });
      if (b === 1) return K('Antwort: <b>« ' + esc(f.a) + ' »</b><br>Bau die Frage: <small>' + esc(f.hint) + '</small>', kachelnAus(f.r), [f.r], warum, { consigne: C_FRAGE, hoerNach: f.r });
      return T('Antwort: <b>« ' + esc(f.a) + ' »</b><br>Schreib die Frage: <small>' + esc(f.hint) + '</small>', [f.r, ...f.alt], warum, { breit: true, consigne: C_FRAGE, hoerNach: f.r });
    } },
    verbes: { t: 'venir, lire, préférer', gen: verbGen(VERBEN, C_VERBE) },
  },
  test: () => [['faire', 1], ['jouer', 1], ['jouer', 1], ['quel', 1], ['question', 2], ['verbes', 1], ['verbes', 1]],
  spiel: { t: 'Loisir-Blitz', sy: '⚡', was: 'du, au, quel oder quelle? Tipp schnell das richtige Wort.', karten: ['faire', 'jouer', 'quel'] },
};

// ---------- Etappe 2: Le corps et la santé ----------
const MAL = [['J’ai mal ___ tête.', 'à la', 'la tête'], ['Il a mal ___ dos.', 'au', 'le dos'], ['Elle a mal ___ dents.', 'aux', 'les dents'], ['Tu as mal ___ épaule ?', 'à l’', 'l’épaule'],
  ['J’ai mal ___ ventre.', 'au', 'le ventre'], ['Nina a mal ___ gorge.', 'à la', 'la gorge'], ['Yusuf a mal ___ genou.', 'au', 'le genou'], ['Après la randonnée, j’ai mal ___ pieds.', 'aux', 'les pieds'],
  ['Il a mal ___ oreille.', 'à l’', 'l’oreille'], ['Tu as mal ___ main ?', 'à la', 'la main'], ['Elle a mal ___ bras.', 'au', 'le bras'], ['Le soir, j’ai mal ___ yeux.', 'aux', 'les yeux'], ['Ben a mal ___ jambe.', 'à la', 'la jambe']];
const MAL_REGEL = { 'à la': 'à + la = à la', au: 'à + le = au', 'à l’': 'à + l’ = à l’', aux: 'à + les = aux' };
const CORPS = [['der Kopf', 'la tête'], ['der Rücken', 'le dos'], ['der Bauch', 'le ventre'], ['das Knie', 'le genou'], ['die Hand', 'la main'], ['der Arm', 'le bras'], ['das Bein', 'la jambe'], ['der Fuß', 'le pied'],
  ['der Hals (innen, wenn er weh tut)', 'la gorge'], ['die Schulter', 'l’épaule'], ['das Ohr', 'l’oreille'], ['die Zähne', 'les dents'], ['die Nase', 'le nez'], ['der Mund', 'la bouche'], ['die Augen', 'les yeux'], ['der Finger', 'le doigt']];
const DEVOIR = [['Je ___ faire mes devoirs.', 'devoir', 'je'], ['Tu ___ dormir plus.', 'devoir', 'tu'], ['Yusuf ___ se reposer.', 'devoir', 'il', 'Yusuf = il'], ['Nous ___ partir à huit heures.', 'devoir', 'nous'],
  ['Vous ___ boire de l’eau.', 'devoir', 'vous'], ['Ils ___ aller chez le médecin.', 'devoir', 'ils'], ['Nina ___ éteindre son portable le soir.', 'devoir', 'il', 'Nina = elle'], ['Les élèves ___ bouger plus.', 'devoir', 'ils', 'les élèves = ils'],
  ['Tu ___ manger un fruit le matin.', 'devoir', 'tu']];
const QUANT = [['Amira boit un verre d’eau par jour : elle boit ___ eau.', 'peu d’', ['beaucoup d’', 'peu de l’', 'peu des']], ['Luca fait de l’escalade, du vélo et du foot : il fait ___ sport.', 'beaucoup de', ['beaucoup du', 'peu de', 'beaucoup des']],
  ['Ben joue six heures par jour : il passe ___ temps devant l’écran.', 'trop de', ['trop du', 'peu de', 'trop des']], ['Il mange cinq fruits par jour : il mange ___ fruits.', 'beaucoup de', ['beaucoup des', 'peu de', 'beaucoup du']],
  ['Tom mange un bonbon par semaine : il mange ___ bonbons.', 'peu de', ['peu des', 'trop de', 'beaucoup des']], ['Inès fait du sport trois fois par semaine : elle fait ___ sport.', 'assez de', ['assez du', 'trop des', 'peu des']],
  ['Il y a 25 élèves et 10 chaises : il n’y a pas ___ chaises.', 'assez de', ['assez des', 'assez du', 'de la']], ['Noah boit trois sodas par jour : il boit ___ soda.', 'trop de', ['trop du', 'peu de', 'trop des']],
  ['Tom dort cinq heures : il ne dort pas ___.', 'assez', ['assez de', 'beaucoup de', 'trop de']]];
const C_MAL = ['Complète avec au, à la, à l’ ou aux.', 'Ergänze au, à la, à l’ oder aux.'];
const C_CORPS = ['Écris la partie du corps en français, avec l’article.', 'Schreib den Körperteil auf Französisch, mit Artikel.'];
const C_DEVOIR = ['Complète avec le verbe devoir.', 'Ergänze das Verb devoir.'];
const C_QUANT = ['Complète avec la bonne quantité.', 'Ergänze die passende Menge.'];
const E2 = {
  id: 'sante', t: 'Le corps et la santé', sy: '🤕', farbe: '#ffd166', ex: 'Ex. 2', punkte: 8,
  imTest: [C_MAL, C_CORPS, C_DEVOIR, C_QUANT],
  regeln: [
    { t: 'Die Körperteile', kurz: 'la tête · le dos · le ventre · le bras · la main · la jambe · le genou · le pied · la gorge · l’épaule · les dents · les yeux',
      html: () => lead('Lern die Körperteile immer <b>mit Artikel</b> (le, la, l’, les) – das brauchst du gleich für „J’ai mal <b>à</b> …“.') +
        woerter(CORPS.map(([d, f]) => [f, d.replace(/ \(.*\)/, '')])) +
        schritte(['<b>Lies das deutsche Wort.</b>', '<b>Schreib das französische Wort mit Artikel</b>: le, la, l’ oder les.']) +
        hoerAlle(CORPS.map((x) => x[1]).join(', '), 'Wörter anhören') +
        trick('Lern in kleinen Gruppen: Kopf (la tête, le nez, la bouche, les yeux, l’oreille), Arm (le bras, la main, le doigt), Bein (la jambe, le genou, le pied).') +
        achtung('Das Geschlecht ist oft anders als auf Deutsch: <b>der</b> Kopf = <b>la</b> tête · <b>die</b> Hand = <b>la</b> main · <b>das</b> Bein = <b>la</b> jambe · <b>der</b> Fuß = <b>le</b> pied.') +
        soTest(C_CORPS[0], C_CORPS[1], 'der Rücken', '<b>le dos</b>'),
      aufgaben: ['corps', 'corps'] },
    { t: 'avoir mal à – wo tut es weh?', kurz: 'J’ai mal <b>au</b> dos (le) · <b>à la</b> tête (la) · <b>à l’</b>épaule (l’) · <b>aux</b> dents (les)',
      html: () => lead('„Mir tut … weh“ heißt auf Französisch: <b>J’ai mal à</b> … Das <b>à</b> verschmilzt mit le und les.') +
        schritte(['<b>Welcher Artikel gehört zum Körperteil?</b> le dos · la tête · l’épaule · les dents.', '<b>à + Artikel:</b> à + le = <b>au</b> · à + la = <b>à la</b> · à + l’ = <b>à l’</b> · à + les = <b>aux</b>.']) +
        tabelle(['Körperteil', 'à + Artikel', 'Beispiel', 'Deutsch'], [['le dos', '<b>au</b>', fr('J’ai mal au dos.'), 'Mir tut der Rücken weh.'], ['la tête', '<b>à la</b>', fr('J’ai mal à la tête.'), 'Ich habe Kopfweh.'], ['l’épaule', '<b>à l’</b>', fr('J’ai mal à l’épaule.'), 'Mir tut die Schulter weh.'], ['les dents', '<b>aux</b>', fr('J’ai mal aux dents.'), 'Ich habe Zahnweh.']]) +
        achtung('Nicht: „J’ai mal <s>à le</s> dos“. à + le wird immer zu <b>au</b>, à + les zu <b>aux</b>.') +
        soTest(C_MAL[0], C_MAL[1], 'Elle a mal ' + L + ' dents.', 'Elle a mal <b>aux</b> dents.'),
      aufgaben: ['malA', 'malA', 'malA'] },
    { t: 'devoir und il faut', kurz: 'je <b>dois</b> · tu <b>dois</b> · il <b>doit</b> · nous devons · vous devez · ils <b>doivent</b> + Grundform: Tu dois dormir plus. · <b>Il faut</b> boire de l’eau.',
      html: () => lead('<b>devoir</b> = müssen. Danach steht ein zweites Verb in der <b>Grundform (Infinitiv)</b>. <b>Il faut</b> = man muss.') +
        schritte(['<b>Wer?</b> Person bestimmen: Yusuf → il · les élèves → ils.', '<b>devoir</b> in der richtigen Form aus der Tabelle.', 'Das zweite Verb bleibt in der <b>Grundform</b>: dormir, boire, aller.']) +
        tabelle(['', 'devoir'], [['je', 'doi<b>s</b>'], ['tu', 'doi<b>s</b>'], ['il / elle / on', 'doi<b>t</b>'], ['nous', 'devons'], ['vous', 'devez'], ['ils / elles', '<b>doivent</b>']]) +
        hoerAlle('je dois, tu dois, il doit, nous devons, vous devez, ils doivent') +
        beispiele([['Tu dois te reposer.', 'Du musst dich ausruhen.'], ['Il faut boire assez d’eau.', 'Man muss genug Wasser trinken.']]) +
        achtung('Nach devoir kommt die Grundform: Tu dois <b>dormir</b> (nicht: tu dois dors). Und: ils <b>doivent</b> – nicht „devent“.') +
        soTest(C_DEVOIR[0], C_DEVOIR[1], 'Ils ' + L + ' aller chez le médecin.', 'Ils <b>doivent</b> aller chez le médecin.'),
      aufgaben: ['devoir', 'devoir'] },
    { t: 'beaucoup de, peu de, trop de, assez de', kurz: 'Nach einer Menge steht nur <b>de</b> (vor Vokal <b>d’</b>): beaucoup <b>de</b> sport · peu <b>d’</b>eau · trop <b>de</b> temps · assez <b>de</b> fruits',
      html: () => lead('Mit diesen Wörtern sagst du, <b>wie viel</b>. Danach steht immer nur <b>de</b> oder <b>d’</b> – nie du, de la oder des.') +
        schritte(['<b>Lies das Beispiel:</b> Ist es viel, wenig, zu viel oder genug?', '<b>Wort wählen</b> – danach nur <b>de</b>, vor Vokal <b>d’</b>.']) +
        tabelle(['Wort', 'Deutsch', 'Beispiel'], [['beaucoup de', 'viel', fr('Tu manges beaucoup de fruits.')], ['peu de', 'wenig', fr('Il boit peu d’eau.')], ['trop de', 'zu viel', fr('Il passe trop de temps devant l’écran.')], ['assez de', 'genug', fr('Elle fait assez de sport.')]]) +
        beispiele([['Il ne dort pas assez.', 'Er schläft nicht genug. – Ohne Nomen danach: kein de.']]) +
        achtung('Nicht: „beaucoup <s>du</s> sport“. Richtig: beaucoup <b>de</b> sport.') +
        soTest(C_QUANT[0], C_QUANT[1], 'Noah boit trois sodas par jour : il boit ' + L + ' soda.', 'il boit <b>trop de</b> soda.'),
      aufgaben: ['quantite', 'quantite'] },
  ],
  karten: {
    malA: { t: 'J’ai mal au / à la / aux …', gen: (b) => {
      const [satz, r, nom] = zufall(MAL);
      return LK(b, { satz, r, warum: nom + ' → ' + MAL_REGEL[r] + ': ' + fett(satz, r), consigne: C_MAL, optionen: ['au', 'à la', 'à l’', 'aux'], hinweis: 'Ergänze: <b>au, à la, à l’</b> oder <b>aux</b>?' });
    } },
    corps: { t: 'Die Körperteile', gen: (b) => {
      const [de, r] = zufall(CORPS), warum = de + ' = <b>' + esc(r) + '</b>';
      if (b < 2) return W('Wie heißt das auf Französisch: <b>' + esc(de) + '</b>?', r, CORPS.map((x) => x[1]), warum, { consigne: C_CORPS, hoerNach: r });
      return T('Schreib auf Französisch, mit Artikel (le, la, l’, les): <b>' + esc(de) + '</b>', r, warum, { consigne: C_CORPS, hoerNach: r });
    } },
    devoir: { t: 'devoir: dois, doit, doivent …', gen: verbGen(DEVOIR, C_DEVOIR) },
    quantite: { t: 'beaucoup de, peu de …', gen: (b) => {
      const [satz, r, falsch] = zufall(QUANT);
      const MDE = { 'beaucoup de': 'viel', 'peu de': 'wenig', 'peu d’': 'wenig', 'trop de': 'zu viel', 'assez de': 'genug', assez: 'genug' };
      return LK(b, { satz, r, falsche: falsch, warum: '<b>' + r + '</b> = ' + MDE[r] + (r === 'assez' ? ' (ohne Nomen danach: kein de)' : '. Nach einer Menge steht nur <b>de / d’</b>') + ': ' + fett(satz, r), consigne: C_QUANT, hinweis: 'Ergänze die passende Menge: <b>beaucoup de, peu de, trop de, assez de</b> (vor Vokal d’).' });
    } },
  },
  test: () => [['malA', 1], ['malA', 1], ['malA', 1], ['corps', 1], ['devoir', 1], ['devoir', 1], ['quantite', 1], ['quantite', 1]],
  spiel: { t: 'Aïe-Blitz', sy: '🤕', was: 'au, à la oder aux? Wie heißt der Körperteil? Tipp schnell die richtige Antwort.', karten: ['malA', 'corps', 'devoir'] },
};

// ---------- Etappe 3: La routine du matin ----------
const PRON = [['Je ___ lève à sept heures.', 'me', 'je → me'], ['Tu ___ laves les mains ?', 'te', 'tu → te'], ['Il ___ couche tard.', 'se', 'il → se'], ['Nous ___ habillons vite.', 'nous', 'nous → nous'],
  ['Vous ___ brossez les dents ?', 'vous', 'vous → vous'], ['Ils ___ réveillent à six heures.', 'se', 'ils → se'], ['Je ___ habille dans ma chambre.', 'm’', 'je → me, vor einem Vokal m’'],
  ['Tu ___ habilles vite !', 't’', 'tu → te, vor einem Vokal t’'], ['Luca ___ assoit sur le banc.', 's’', 'il → se, vor einem Vokal s’'], ['Le matin, je ___ lave le visage.', 'me', 'je → me'],
  ['Elle ___ réveille à six heures et demie.', 'se', 'elle → se']];
const CONJ = [['se réveiller', 'Elle ___ à six heures.', 'se réveille', ['se réveilles', 'me réveille', 'se réveillent']], ['s’habiller', 'Je ___ dans ma chambre.', 'm’habille', ['me habille', 'se habille', 'm’habilles']],
  ['se coucher', 'Ils ___ à dix heures.', 'se couchent', ['se couche', 'se couchont', 'leur couchent']], ['se lever', 'Tu ___ tôt ?', 'te lèves', ['te lève', 'se lèves', 'te leves']],
  ['se laver', 'Nous ___ les mains.', 'nous lavons', ['se lavons', 'nous lavez', 'nous lave']], ['se brosser', 'Vous ___ les dents ?', 'vous brossez', ['se brossez', 'vous brossons', 'vous brosser']],
  ['se lever', 'Je ___ à sept heures.', 'me lève', ['me lèves', 'se lève', 'me leve']], ['se coucher', 'Luca ___ à neuf heures.', 'se couche', ['se couches', 'me couche', 'se couchent']],
  ['s’habiller', 'Tu ___ vite.', 't’habilles', ['te habilles', 't’habille', 's’habilles']], ['se réveiller', 'Nous ___ à sept heures.', 'nous réveillons', ['se réveillons', 'nous réveillez', 'nous réveille']]];
const NEGR = [['Je me lève tôt.', 'Je ne me lève pas tôt.', ['Je me ne lève pas tôt.', 'Je ne lève me pas tôt.', 'Je ne me lève tôt pas.']],
  ['Tu te couches tard.', 'Tu ne te couches pas tard.', ['Tu te ne couches pas tard.', 'Tu ne couches te pas tard.', 'Tu ne te couches tard pas.']],
  ['Il se lave.', 'Il ne se lave pas.', ['Il se ne lave pas.', 'Il ne lave se pas.', 'Il ne se pas lave.']],
  ['Nous nous habillons vite.', 'Nous ne nous habillons pas vite.', ['Nous nous ne habillons pas vite.', 'Nous ne habillons nous pas vite.', 'Nous ne nous pas habillons vite.']],
  ['Elle se réveille à six heures.', 'Elle ne se réveille pas à six heures.', ['Elle se ne réveille pas à six heures.', 'Elle ne réveille se pas à six heures.', 'Elle ne se réveille à six heures pas.']],
  ['Je m’habille dans la salle de bains.', 'Je ne m’habille pas dans la salle de bains.', ['Je m’habille ne pas dans la salle de bains.', 'Je ne habille me pas dans la salle de bains.', 'Je ne me habille pas dans la salle de bains.']],
  ['Ils se brossent les dents.', 'Ils ne se brossent pas les dents.', ['Ils se ne brossent pas les dents.', 'Ils ne brossent se pas les dents.', 'Ils ne se pas brossent les dents.']],
  ['Vous vous couchez tôt.', 'Vous ne vous couchez pas tôt.', ['Vous vous ne couchez pas tôt.', 'Vous ne couchez vous pas tôt.', 'Vous ne vous pas couchez tôt.']]];
const ORDRE = [['___, je me réveille. Ensuite, je me lave. Enfin, je prends le bus.', 'D’abord'], ['D’abord, je me lève. ___, je m’habille. Enfin, je prends mon petit-déjeuner.', 'Ensuite'],
  ['D’abord, je me lave. Ensuite, je me brosse les dents. ___, je me couche.', 'Enfin'], ['___, Luca se lève très vite. Ensuite, il s’habille. Enfin, il court à l’arrêt de bus.', 'D’abord'],
  ['D’abord, nous nous réveillons. ___, nous nous lavons. Enfin, nous prenons le petit-déjeuner.', 'Ensuite'], ['D’abord, Tom se lève. Ensuite, il se brosse les dents. ___, il part à l’école.', 'Enfin'],
  ['___, je fais mes devoirs. Ensuite, je mange. Enfin, je me couche.', 'D’abord'], ['D’abord, elle se réveille. ___, elle se lave. Enfin, elle s’habille.', 'Ensuite']];
const ORDRE_WARUM = { 'D’abord': '<b>D’abord</b> = zuerst – der erste Schritt.', Ensuite: '<b>Ensuite</b> (oder Puis) = dann – ein Schritt in der Mitte.', Enfin: '<b>Enfin</b> = zum Schluss – der letzte Schritt.' };
const C_PRON = ['Complète avec me, te, se, nous ou vous.', 'Ergänze me, te, se, nous oder vous.'];
const C_CONJ = ['Conjugue le verbe pronominal au présent.', 'Konjugiere das reflexive Verb im Präsens.'];
const C_NEGR = ['Écris la phrase à la forme négative.', 'Schreib den Satz verneint.'];
const C_ORDRE = ['Complète avec d’abord, ensuite ou enfin.', 'Ergänze d’abord, ensuite oder enfin.'];
const E3 = {
  id: 'routine', t: 'La routine du matin', sy: '⏰', farbe: '#ff8a8a', ex: 'Ex. 3', punkte: 8,
  imTest: [C_PRON, C_CONJ, C_NEGR],
  regeln: [
    { t: 'Die reflexiven Verben: me, te, se …', kurz: 'je <b>me</b> lève · tu <b>te</b> lèves · il <b>se</b> lève · nous <b>nous</b> levons · vous <b>vous</b> levez · ils <b>se</b> lèvent · vor Vokal: <b>m’, t’, s’</b>',
      html: () => lead('Manche Verben haben ein kleines Wort <b>davor</b>: <b>se</b> lever (aufstehen). Das <b>se</b> ändert sich mit der Person.') +
        schritte(['<b>Wer?</b> je → <b>me</b> · tu → <b>te</b> · il, elle, ils, elles → <b>se</b> · nous → <b>nous</b> · vous → <b>vous</b>.', '<b>Fängt das Verb mit einem Vokal oder h an?</b> Dann fällt das e weg: <b>m’</b>, <b>t’</b>, <b>s’</b> (je m’habille).']) +
        tabelle(['', 'se lever', 's’habiller'], [['je', '<b>me</b> lève', '<b>m’</b>habille'], ['tu', '<b>te</b> lèves', '<b>t’</b>habilles'], ['il / elle / on', '<b>se</b> lève', '<b>s’</b>habille'], ['nous', '<b>nous</b> levons', '<b>nous</b> habillons'], ['vous', '<b>vous</b> levez', '<b>vous</b> habillez'], ['ils / elles', '<b>se</b> lèvent', '<b>s’</b>habillent']]) +
        hoerAlle('je me lève, tu te lèves, il se lève, nous nous levons, vous vous levez, ils se lèvent') +
        woerter([['se réveiller', 'aufwachen'], ['se lever', 'aufstehen'], ['se laver', 'sich waschen'], ['s’habiller', 'sich anziehen'], ['se brosser les dents', 'Zähne putzen'], ['se coucher', 'ins Bett gehen']]) +
        beispiele([['Je <b>me</b> lève à sept heures.', 'Ich stehe um sieben Uhr auf.'], ['Tu <b>t’</b>habilles vite.', 'Du ziehst dich schnell an.']]) +
        achtung('Nicht: „je <s>me</s> habille“. Vor einem Vokal immer <b>m’</b>: je <b>m’</b>habille.') +
        soTest(C_PRON[0], C_PRON[1], 'Tu ' + L + ' laves les mains ?', 'Tu <b>te</b> laves les mains ?'),
      aufgaben: ['pronom', 'pronom'] },
    { t: 'Das ganze Verb: je me lève, ils se couchent', kurz: 'Kleines Wort + Verb mit Endung: je me couch<b>e</b> · tu te couch<b>es</b> · nous nous couch<b>ons</b> · vous vous couch<b>ez</b> · ils se couch<b>ent</b>',
      html: () => lead('Im Test schreibst du das <b>ganze</b> Verb: das kleine Wort <b>und</b> die Verbform. Die Endungen sind wie bei allen Verben auf -er.') +
        schritte(['<b>Kleines Wort</b> passend zur Person: me, te, se, nous, vous (vor Vokal m’, t’, s’).', '<b>Endung</b> anhängen: je -e · tu -es · il -e · nous -ons · vous -ez · ils -ent.']) +
        beispiele([['Elle se réveille à six heures.', 'Sie wacht um sechs Uhr auf.'], ['Ils se couchent à dix heures.', 'Sie gehen um zehn Uhr ins Bett.'], ['Nous nous lavons les mains.', 'Wir waschen uns die Hände.']]) +
        achtung('Bei se lever gibt es einen Akzent: je me l<b>è</b>ve, tu te l<b>è</b>ves, ils se l<b>è</b>vent – aber nous nous l<b>e</b>vons, vous vous l<b>e</b>vez.') +
        soTest(C_CONJ[0], C_CONJ[1], 'Je ' + L + ' dans ma chambre. <small>(s’habiller)</small>', 'Je <b>m’habille</b> dans ma chambre.'),
      aufgaben: ['conj', 'conj', 'conj'] },
    { t: 'Verneinung: ne … pas um das Paar', kurz: '<b>ne</b> steht vor me/te/se, <b>pas</b> nach dem Verb: Je <b>ne</b> me lève <b>pas</b>. · Il <b>ne</b> s’habille <b>pas</b>.',
      html: () => lead('Das kleine Wort (me, te, se …) bleibt <b>direkt vor dem Verb</b>. <b>ne</b> kommt davor, <b>pas</b> dahinter.') +
        schritte(['<b>Paar finden:</b> kleines Wort + Verb (me lève).', '<b>ne</b> davor, <b>pas</b> direkt dahinter: je <b>ne</b> me lève <b>pas</b>.', 'Der Rest (tôt, à six heures) kommt <b>nach</b> pas.']) +
        tabelle(['Satz', 'verneint'], [['Je me lève tôt.', 'Je <b>ne</b> me lève <b>pas</b> tôt.'], ['Il se lave.', 'Il <b>ne</b> se lave <b>pas</b>.'], ['Je m’habille.', 'Je <b>ne</b> m’habille <b>pas</b>.']]) +
        beispiele([['Luca se réveille, mais il ne se lève pas.', 'Luca wacht auf, aber er steht nicht auf.'], ['Je ne m’habille pas.', 'Ich ziehe mich nicht an.']]) +
        achtung('Nicht: „Je <s>me ne</s> lève pas.“ Die Reihenfolge ist immer: <b>ne + me + Verb + pas</b>.') +
        soTest(C_NEGR[0], C_NEGR[1], 'Tu te couches tard.', 'Tu <b>ne</b> te couches <b>pas</b> tard.'),
      aufgaben: ['negation', 'negation'] },
    { t: 'Erzählen in der richtigen Reihenfolge', kurz: '<b>D’abord</b> (zuerst) · <b>Ensuite</b> / <b>Puis</b> (dann) · <b>Après</b> (danach) · <b>Enfin</b> (zum Schluss)',
      html: () => lead('Mit diesen Wörtern erzählst du deinen Morgen Schritt für Schritt.') +
        schritte(['<b>Wo steht die Lücke?</b> Erster Satz → D’abord · in der Mitte → Ensuite · letzter Satz → Enfin.', 'Nach dem Wort steht ein <b>Komma</b>.']) +
        beispiele([['<b>D’abord</b>, je me réveille.', 'Zuerst wache ich auf.'], ['<b>Ensuite</b>, je me lave.', 'Dann wasche ich mich.'], ['<b>Enfin</b>, je prends le bus.', 'Zum Schluss nehme ich den Bus.']]) +
        achtung('<b>Enfin</b> heißt hier „zum Schluss“ – nicht „endlich“. Am Satzanfang groß: <b>D’abord</b>.') +
        soTest(C_ORDRE[0], C_ORDRE[1], L + ', je me réveille. Ensuite, je me lave. Enfin, je prends le bus.', '<b>D’abord</b>, je me réveille.'),
      aufgaben: ['ordre', 'ordre'] },
  ],
  karten: {
    pronom: { t: 'me, te, se, nous, vous', gen: (b) => {
      const [satz, r, info] = zufall(PRON);
      return LK(b, { satz, r, falsche: ['me', 'te', 'se', 'nous', 'vous', 'm’', 't’', 's’'], warum: info + ': ' + fett(satz, r), consigne: C_PRON, hinweis: 'Ergänze: <b>me, te, se, nous, vous</b> (vor Vokal m’, t’, s’).' });
    } },
    conj: { t: 'je me lève, il se couche …', gen: (b) => {
      const [inf, satz, r, falsch] = zufall(CONJ);
      return LK(b, { satz, r, falsche: falsch, warum: inf + ' → ' + fett(satz, r), consigne: C_CONJ, klein: inf, hinweis: 'Ergänze das Verb <b>' + inf + '</b> (mit me, te, se …).' });
    } },
    negation: { t: 'ne me … pas', gen: (b) => {
      const [a, r, falsch] = zufall(NEGR);
      return SATZ(b, { frage: 'Verneine: <b>' + esc(a) + '</b>', r, falsche: falsch, warum: '<b>ne</b> + me/te/se + Verb + <b>pas</b>: <b>' + esc(r) + '</b>', consigne: C_NEGR });
    } },
    ordre: { t: 'd’abord, ensuite, enfin', gen: (b) => {
      const [satz, r] = zufall(ORDRE);
      return LK(b, { satz, r, warum: ORDRE_WARUM[r] + ' ' + fett(satz, r), consigne: C_ORDRE, optionen: ['D’abord', 'Ensuite', 'Enfin'], alt: r === 'Ensuite' ? ['Puis', 'Après'] : [], hinweis: 'Ergänze: <b>D’abord, Ensuite</b> oder <b>Enfin</b>?' });
    } },
  },
  test: () => [['pronom', 1], ['pronom', 1], ['conj', 1], ['conj', 1], ['conj', 1], ['negation', 2], ['ordre', 1]],
};

// ---------- Etappe 4: Projets de vacances ----------
const FUT = [['partir', 'Demain, je ___ en train.', 'vais partir', ['vais pars', 'va partir', 'vais parti']], ['faire', 'Tu ___ du kayak cet été ?', 'vas faire', ['vas fais', 'va faire', 'vais faire']],
  ['dormir', 'Nous ___ sous la tente.', 'allons dormir', ['allons dormons', 'allez dormir', 'vont dormir']], ['rester', 'Ben ___ au Luxembourg.', 'va rester', ['va reste', 'vas rester', 'vont rester']],
  ['visiter', 'Vous ___ Paris ?', 'allez visiter', ['allez visitez', 'allons visiter', 'aller visiter']], ['prendre', 'Ils ___ l’avion.', 'vont prendre', ['vont prennent', 'va prendre', 'allent prendre']],
  ['aller', 'Cet été, je ___ en Italie.', 'vais aller', ['vais allé', 'va aller', 'aller aller']], ['manger', 'Ce soir, on ___ au restaurant.', 'va manger', ['va mange', 'vont manger', 'vas manger']],
  ['aller', 'La semaine prochaine, Inès ___ au camp nature.', 'va aller', ['va allé', 'vas aller', 'vont aller']], ['venir', 'Mes cousins ___ chez nous en août.', 'vont venir', ['vont viennent', 'va venir', 'vont venu']]];
const FUTSATZ = [['Je pars en vacances.', 'Je vais partir en vacances.', ['Je vais pars en vacances.', 'Je va partir en vacances.', 'Je partir vais en vacances.']],
  ['Nous dormons sous la tente.', 'Nous allons dormir sous la tente.', ['Nous allons dormons sous la tente.', 'Nous vont dormir sous la tente.', 'Nous allez dormir sous la tente.']],
  ['Il fait du kayak.', 'Il va faire du kayak.', ['Il va fait du kayak.', 'Il vas faire du kayak.', 'Il faire va du kayak.']],
  ['Tu prends le train ?', 'Tu vas prendre le train ?', ['Tu vas prends le train ?', 'Tu va prendre le train ?', 'Tu prendre vas le train ?']],
  ['Elles visitent Lisbonne.', 'Elles vont visiter Lisbonne.', ['Elles vont visitent Lisbonne.', 'Elles va visiter Lisbonne.', 'Elles allent visiter Lisbonne.']],
  ['Je reste à la maison.', 'Je vais rester à la maison.', ['Je vais reste à la maison.', 'Je vas rester à la maison.', 'Je rester vais à la maison.']],
  ['On mange des crêpes.', 'On va manger des crêpes.', ['On va mange des crêpes.', 'On vont manger des crêpes.', 'On manger va des crêpes.']],
  ['Je ne pars pas.', 'Je ne vais pas partir.', ['Je ne vais partir pas.', 'Je ne vais pas pars.', 'Je ne va pas partir.']]];
const PAYS = [['Je vais ___ Italie.', 'en', 'l’Italie = féminin'], ['Il va ___ Portugal.', 'au', 'le Portugal = masculin'], ['Nous allons ___ Paris.', 'à', 'Paris = eine Stadt'],
  ['Elle va ___ États-Unis.', 'aux', 'les États-Unis = Mehrzahl'], ['Tu vas ___ Espagne ?', 'en', 'l’Espagne = féminin'], ['Ils vont ___ Japon.', 'au', 'le Japon = masculin'],
  ['Yusuf va ___ Turquie.', 'en', 'la Turquie = féminin'], ['On va ___ Lisbonne.', 'à', 'Lisbonne = eine Stadt'], ['Je pars ___ Pays-Bas.', 'aux', 'les Pays-Bas = Mehrzahl'],
  ['Vous allez ___ Maroc ?', 'au', 'le Maroc = masculin'], ['Elle part ___ Belgique.', 'en', 'la Belgique = féminin'], ['Nous allons ___ Bruxelles.', 'à', 'Bruxelles = eine Stadt'], ['Amira va ___ Bretagne.', 'en', 'la Bretagne = féminin (eine Region)']];
const TRANS = [['Je vais à l’école ___ pied.', 'à'], ['Nous partons ___ train.', 'en'], ['Il va au club ___ vélo.', 'à'], ['Elles voyagent ___ avion.', 'en'], ['On va à Paris ___ voiture.', 'en'],
  ['Tu viens ___ bus ?', 'en'], ['Je vais chez Lina ___ trottinette.', 'à'], ['Ils partent en Angleterre ___ bateau.', 'en'], ['Elle va au lycée ___ moto.', 'à'], ['Yusuf part en Turquie ___ voiture.', 'en']];
const C_FUT = ['Complète au futur proche (aller + infinitif).', 'Ergänze im futur proche (aller + Grundform).'];
const C_FUTSATZ = ['Écris la phrase au futur proche.', 'Schreib den Satz im futur proche.'];
const C_PAYS = ['Complète avec en, au, aux ou à.', 'Ergänze en, au, aux oder à.'];
const C_TRANS = ['Complète avec en ou à.', 'Ergänze en oder à.'];
const E4 = {
  id: 'vacances', t: 'Projets de vacances', sy: '✈️', farbe: '#7dffb0', ex: 'Ex. 4', punkte: 8,
  imTest: [C_FUT, C_FUTSATZ, C_PAYS, C_TRANS],
  regeln: [
    { t: 'Le futur proche: aller + Grundform', kurz: 'je <b>vais partir</b> · tu <b>vas faire</b> · il <b>va rester</b> · nous <b>allons dormir</b> · vous <b>allez visiter</b> · ils <b>vont prendre</b>',
      html: () => lead('Was du <b>bald</b> machst (demain, ce week-end, cet été), sagst du mit <b>aller</b> + einem zweiten Verb in der <b>Grundform</b>.') +
        schritte(['<b>Wer?</b> Person bestimmen: Ben → il · mes cousins → ils.', '<b>aller</b> passend zur Person: vais, vas, va, allons, allez, vont.', 'Das zweite Verb bleibt in der <b>Grundform</b>: partir, faire, dormir.']) +
        tabelle(['', 'aller', '+ Grundform'], [['je', 'vais', 'partir'], ['tu', 'vas', 'faire du kayak'], ['il / elle / on', 'va', 'rester'], ['nous', 'allons', 'dormir sous la tente'], ['vous', 'allez', 'visiter Paris'], ['ils / elles', 'vont', 'prendre l’avion']]) +
        beispiele([['Cet été, je vais aller au Portugal.', 'Diesen Sommer werde ich nach Portugal fahren.'], ['Je ne vais pas partir.', 'Ich werde nicht wegfahren. – ne … pas um aller.']]) +
        achtung('Nur <b>aller</b> ändert sich, das zweite Verb nie: je vais <b>partir</b> (nicht: je vais pars).') +
        soTest(C_FUT[0], C_FUT[1], 'Demain, je ' + L + ' en train. <small>(partir)</small>', 'Demain, je <b>vais partir</b> en train.'),
      aufgaben: ['futur', 'futur', 'futurSatz'] },
    { t: 'Länder und Städte: en, au, aux, à', kurz: '<b>en</b> France, en Italie (weiblich) · <b>au</b> Portugal (männlich) · <b>aux</b> États-Unis (Mehrzahl) · <b>à</b> Paris (Stadt)',
      html: () => lead('Wohin fährst du? Das kleine Wort davor hängt vom <b>Land</b> ab.') +
        schritte(['<b>Stadt?</b> → <b>à</b>: à Paris, à Lisbonne.', '<b>Land:</b> weiblich (la France) → <b>en</b> · männlich (le Portugal) → <b>au</b> · Mehrzahl (les Pays-Bas) → <b>aux</b>.']) +
        tabelle(['Land / Stadt', 'Wort', 'Beispiel', 'Deutsch'], [['la France, l’Italie', '<b>en</b>', fr('Je vais en Italie.'), 'nach Italien'], ['le Portugal, le Japon', '<b>au</b>', fr('Il va au Portugal.'), 'nach Portugal'], ['les États-Unis', '<b>aux</b>', fr('Elle va aux États-Unis.'), 'in die USA'], ['Paris, Bruxelles', '<b>à</b>', fr('Nous allons à Paris.'), 'nach Paris']]) +
        trick('Endet das Land auf <b>-e</b>, ist es meistens weiblich → <b>en</b>: en France, en Espagne, en Turquie, en Belgique.') +
        achtung('Nicht „à le Portugal“ – à + le wird <b>au</b>.') +
        soTest(C_PAYS[0], C_PAYS[1], 'Il va ' + L + ' Portugal.', 'Il va <b>au</b> Portugal.'),
      aufgaben: ['pays', 'pays'] },
    { t: 'Verkehrsmittel: en bus, à vélo', kurz: 'Du sitzt <b>drin</b>: <b>en</b> bus, en train, en voiture, en avion, en bateau · Du sitzt <b>drauf</b> oder gehst: <b>à</b> vélo, à moto, à trottinette, à pied',
      html: () => lead('Wie reist du? Sitzt du <b>in</b> dem Fahrzeug, nimmst du <b>en</b>. Sitzt du <b>darauf</b> oder gehst du zu Fuß, nimmst du <b>à</b>.') +
        schritte(['<b>Stell es dir vor:</b> Sitzt du drin (mit Dach)? → <b>en</b>.', '<b>Sitzt du drauf oder gehst du?</b> → <b>à</b>.']) +
        tabelle(['en (drin)', 'à (drauf / zu Fuß)'], [['en bus', 'à vélo'], ['en train', 'à moto'], ['en voiture', 'à trottinette'], ['en avion · en bateau', 'à pied']]) +
        hoerAlle('en bus, en train, en voiture, en avion, en bateau, à vélo, à moto, à pied', 'Wörter anhören') +
        beispiele([['Nous partons en train.', 'Wir fahren mit dem Zug.'], ['Je vais à l’école à pied.', 'Ich gehe zu Fuß zur Schule.']]) +
        achtung('Zu Fuß heißt immer <b>à pied</b> – nie „en pied“. Beim Fahrrad schreibst du <b>à vélo</b>.') +
        soTest(C_TRANS[0], C_TRANS[1], 'Elles voyagent ' + L + ' avion.', 'Elles voyagent <b>en</b> avion.'),
      aufgaben: ['transport', 'transport'] },
  ],
  karten: {
    futur: { t: 'je vais partir …', gen: (b) => {
      const [inf, satz, r, falsch] = zufall(FUT);
      return LK(b, { satz, r, falsche: falsch, warum: 'aller in der richtigen Form + <b>' + inf + '</b> in der Grundform: ' + fett(satz, r), consigne: C_FUT, klein: inf, hinweis: 'Ergänze im futur proche: <b>aller + ' + inf + '</b>.' });
    } },
    futurSatz: { t: 'Sätze im futur proche', gen: (b) => {
      const [a, r, falsch] = zufall(FUTSATZ);
      return SATZ(b, { frage: 'Schreib im futur proche: <b>' + esc(a) + '</b>', r, falsche: falsch, warum: 'aller + Grundform: <b>' + esc(r) + '</b>', consigne: C_FUTSATZ });
    } },
    pays: { t: 'en, au, aux, à + Land', gen: (b) => {
      const [satz, r, info] = zufall(PAYS);
      return LK(b, { satz, r, warum: info + ' → <b>' + r + '</b>: ' + fett(satz, r), consigne: C_PAYS, optionen: ['en', 'au', 'aux', 'à'], hinweis: 'Ergänze: <b>en, au, aux</b> oder <b>à</b>?' });
    } },
    transport: { t: 'en bus, à vélo', gen: (b) => {
      const [satz, r] = zufall(TRANS);
      return LK(b, { satz, r, warum: (r === 'en' ? 'Du sitzt im Fahrzeug → <b>en</b>: ' : 'Du sitzt darauf oder gehst zu Fuß → <b>à</b>: ') + fett(satz, r), consigne: C_TRANS, optionen: ['en', 'à', 'au'], hinweis: 'Ergänze: <b>en</b> oder <b>à</b>?' });
    } },
  },
  test: () => [['futur', 1], ['futur', 1], ['futurSatz', 2], ['pays', 1], ['pays', 1], ['transport', 1], ['transport', 1]],
};

// ---------- Etappe 5: Le passé composé ----------
const AV = { je: 'ai', tu: 'as', il: 'a', nous: 'avons', vous: 'avez', ils: 'ont' };
const ET = { je: 'suis', tu: 'es', il: 'est', nous: 'sommes', vous: 'êtes', ils: 'sont' };
const NACHBAR = { je: ['es', 'a'], tu: ['est', 'a'], il: ['as', 'es'], nous: ['avez', 'êtes'], vous: ['avons', 'sommes'], ils: ['sommes', 'avons'] };
const AVET = [['Je ___ allé à Paris en train.', 'je', 'être', 'aller → être'], ['Nous ___ visité un musée.', 'nous', 'avoir', 'visiter → avoir'], ['Elle ___ tombée dans l’eau.', 'il', 'être', 'tomber → être'],
  ['Tu ___ resté à la maison ?', 'tu', 'être', 'rester → être'], ['Ils ___ mangé des glaces.', 'ils', 'avoir', 'manger → avoir'], ['Amira ___ rentrée hier.', 'il', 'être', 'rentrer → être'],
  ['Sami ___ joué au foot tous les jours.', 'il', 'avoir', 'jouer → avoir'], ['Nous ___ partis en train.', 'nous', 'être', 'partir → être'], ['Vous ___ arrivés quand ?', 'vous', 'être', 'arriver → être'],
  ['Tu ___ lu ce livre ?', 'tu', 'avoir', 'lire → avoir'], ['Elles ___ venues à la fête.', 'ils', 'être', 'venir → être'], ['Hier, il ___ fait du vélo.', 'il', 'avoir', 'faire → avoir'],
  ['Vous ___ vu des dauphins ?', 'vous', 'avoir', 'voir → avoir']];
const PPART = [['faire', 'Hier, nous avons ___ du vélo.', 'fait', ['faire', 'faité', 'fais']], ['voir', 'Nous avons ___ des dauphins.', 'vu', ['voir', 'voyé', 'vus']],
  ['prendre', 'Ils ont ___ le train.', 'pris', ['prendu', 'prendre', 'prend']], ['manger', 'J’ai ___ des crêpes.', 'mangé', ['manger', 'mangez', 'mangée']],
  ['lire', 'Tu as ___ ce livre ?', 'lu', ['lire', 'lit', 'lisé']], ['apprendre', 'Amira a ___ à faire de la voile.', 'appris', ['apprendu', 'apprendre', 'apprend']],
  ['jouer', 'Sami a ___ au foot tous les jours.', 'joué', ['jouer', 'jouez', 'jouée']], ['boire', 'Il a ___ un chocolat chaud.', 'bu', ['boire', 'buvé', 'boit']],
  ['dormir', 'Nous avons ___ sous la tente.', 'dormi', ['dormir', 'dormé', 'dort']], ['visiter', 'Vous avez ___ la tour Eiffel ?', 'visité', ['visiter', 'visitez', 'visitée']],
  ['finir', 'J’ai ___ mes devoirs.', 'fini', ['finir', 'finé', 'finis']], ['regarder', 'Elles ont ___ un film.', 'regardé', ['regarder', 'regardez', 'regardées']]];
const PP = { aller: 'allé', partir: 'parti', rester: 'resté', tomber: 'tombé', rentrer: 'rentré', arriver: 'arrivé', venir: 'venu' };
const ACC_E = [['aller', 'Elle est ___ à la plage.', 1, 'elle → + e'], ['partir', 'Ils sont ___ en train.', 2, 'ils → + s'], ['rester', 'Sami et moi, nous sommes ___ à la maison.', 2, 'nous (zwei Jungen) → + s'],
  ['tomber', 'Amira est ___ dans l’eau.', 1, 'Amira = elle → + e'], ['rentrer', 'Mes sœurs sont ___ hier.', 3, 'mes sœurs = elles → + es'], ['aller', 'Léo est ___ à Paris.', 0, 'Léo = il → keine Endung'],
  ['arriver', 'Les filles sont ___ en retard.', 3, 'les filles = elles → + es'], ['rester', 'Tom est ___ chez lui.', 0, 'Tom = il → keine Endung'], ['venir', 'Elles sont ___ à la fête.', 3, 'elles → + es'],
  ['partir', 'Inès est ___ au Portugal.', 1, 'Inès = elle → + e'], ['tomber', 'Les garçons sont ___ du vélo.', 2, 'les garçons = ils → + s']];
const PCS = [['Je joue au basket.', 'J’ai joué au basket.', ['Je suis joué au basket.', 'J’ai jouer au basket.', 'J’ai joue au basket.']],
  ['Nous faisons du vélo.', 'Nous avons fait du vélo.', ['Nous sommes fait du vélo.', 'Nous avons faire du vélo.', 'Nous avons faisé du vélo.']],
  ['Elle va à la plage.', 'Elle est allée à la plage.', ['Elle a allé à la plage.', 'Elle est allé à la plage.', 'Elle est aller à la plage.']],
  ['Il prend le bus.', 'Il a pris le bus.', ['Il a prendu le bus.', 'Il est pris le bus.', 'Il a prend le bus.']],
  ['Tu manges une glace.', 'Tu as mangé une glace.', ['Tu es mangé une glace.', 'Tu as manger une glace.', 'Tu a mangé une glace.']],
  ['Ils restent à la maison.', 'Ils sont restés à la maison.', ['Ils ont resté à la maison.', 'Ils sont resté à la maison.', 'Ils sont rester à la maison.']],
  ['Nous voyons la mer.', 'Nous avons vu la mer.', ['Nous sommes vu la mer.', 'Nous avons voir la mer.', 'Nous avons voyé la mer.']],
  ['Elle tombe dans l’eau.', 'Elle est tombée dans l’eau.', ['Elle a tombé dans l’eau.', 'Elle est tombé dans l’eau.', 'Elle est tomber dans l’eau.']],
  ['Je lis une BD.', 'J’ai lu une BD.', ['Je suis lu une BD.', 'J’ai lire une BD.', 'J’ai lisé une BD.']],
  ['Ils partent en avion.', 'Ils sont partis en avion.', ['Ils ont parti en avion.', 'Ils sont parti en avion.', 'Ils sont partir en avion.']]];
const C_AVET = ['Complète avec avoir ou être.', 'Ergänze avoir oder être.'];
const C_PPART = ['Complète avec le participe passé.', 'Ergänze das Partizip.'];
const C_ACC = ['Complète avec le participe passé. Attention à l’accord !', 'Ergänze das Partizip. Achte auf die Endung!'];
const C_PCS = ['Écris la phrase au passé composé.', 'Schreib den Satz im passé composé.'];
const E5 = {
  id: 'passe', t: 'Le passé composé', sy: '📷', farbe: '#b48cff', ex: 'Ex. 5', punkte: 10,
  imTest: [C_AVET, C_PPART, C_PCS],
  regeln: [
    { t: 'avoir + Partizip', kurz: 'Die meisten Verben: <b>avoir</b> + Partizip. -er → <b>-é</b>: j’ai mang<b>é</b> · besonders: fait, vu, pris, appris, lu, bu, dormi, fini',
      html: () => lead('Mit dem <b>passé composé</b> erzählst du, was passiert ist (hier = gestern). Es hat zwei Teile: <b>avoir</b> + <b>Partizip</b>.') +
        schritte(['<b>avoir</b> passend zur Person: j’ai · tu as · il a · nous avons · vous avez · ils ont.', '<b>Partizip:</b> Verben auf -er → <b>-é</b> (manger → mangé). Die anderen stehen in der Tabelle.']) +
        tabelle(['Grundform', 'Partizip', 'Deutsch'], [['manger, jouer …', 'mang<b>é</b>, jou<b>é</b>', 'gegessen, gespielt'], ['faire', '<b>fait</b>', 'gemacht'], ['voir', '<b>vu</b>', 'gesehen'], ['prendre / apprendre', '<b>pris</b> / <b>appris</b>', 'genommen / gelernt'], ['lire', '<b>lu</b>', 'gelesen'], ['boire', '<b>bu</b>', 'getrunken'], ['dormir, finir', '<b>dormi</b>, <b>fini</b>', 'geschlafen, beendet']]) +
        beispiele([['Hier, j’ai mangé des crêpes.', 'Gestern habe ich Crêpes gegessen.'], ['Nous avons vu des dauphins.', 'Wir haben Delfine gesehen.']]) +
        achtung('Nicht die Grundform schreiben: Nous avons <b>fait</b> du vélo – nicht „avons faire“.') +
        soTest(C_PPART[0], C_PPART[1], 'Hier, nous avons ' + L + ' du vélo. <small>(faire)</small>', 'Hier, nous avons <b>fait</b> du vélo.'),
      aufgaben: ['participe', 'participe', 'participe'] },
    { t: 'avoir oder être?', kurz: 'Die meisten Verben: <b>avoir</b>. Mit <b>être</b>: aller, venir, partir, arriver, rester, tomber, rentrer – je <b>suis</b> allé, il <b>est</b> tombé.',
      html: () => lead('Sieben Verben der <b>Bewegung</b> bilden das passé composé mit <b>être</b>. Alle anderen nehmen <b>avoir</b>.') +
        schritte(['<b>Welches Verb?</b> Schau auf das Partizip: allé → aller · visité → visiter.', '<b>Ist es ein être-Verb?</b> aller, venir, partir, arriver, rester, tomber, rentrer → <b>être</b>. Sonst → <b>avoir</b>.', '<b>Form</b> passend zur Person aus der Tabelle.']) +
        tabelle(['', 'avoir', 'être'], [['je / j’', 'ai', 'suis'], ['tu', 'as', 'es'], ['il / elle', 'a', 'est'], ['nous', 'avons', 'sommes'], ['vous', 'avez', 'êtes'], ['ils / elles', 'ont', 'sont']]) +
        beispiele([['Nous avons visité un musée.', 'Wir haben ein Museum besucht.'], ['Je suis allé à Paris.', 'Ich bin nach Paris gefahren.']]) +
        trick('Die 7 être-Verben sind ein Weg: aller – venir – partir – arriver – rester – tomber – rentrer.') +
        achtung('Nicht: „Elle <s>a</s> tombé“. Richtig: Elle <b>est</b> tombée.') +
        soTest(C_AVET[0], C_AVET[1], 'Elle ' + L + ' tombée dans l’eau.', 'Elle <b>est</b> tombée dans l’eau.'),
      aufgaben: ['avoirEtre', 'avoirEtre', 'avoirEtre'] },
    { t: 'être + Partizip: die Endung passt sich an', kurz: 'Mit être passt sich das Partizip an: il est allé · elle est allé<b>e</b> · ils sont allé<b>s</b> · elles sont allé<b>es</b>',
      html: () => lead('Mit <b>être</b> passt sich das Partizip an – wie ein Adjektiv (grand, grande, grands, grandes).') +
        schritte(['<b>Wer?</b> il, elle, ils oder elles? (Mes sœurs → elles.)', '<b>Endung:</b> elle <b>+e</b> · ils <b>+s</b> · elles <b>+es</b> · il: nichts.']) +
        tabelle(['', 'eins', 'mehrere'], [['masculin', 'il est allé', 'ils sont allé<b>s</b>'], ['féminin', 'elle est allé<b>e</b>', 'elles sont allé<b>es</b>']]) +
        beispiele([['Amira est tombée dans l’eau.', 'Amira ist ins Wasser gefallen.'], ['Nous sommes partis en train.', 'Wir sind mit dem Zug gefahren.'], ['Mes sœurs sont rentrées hier.', 'Meine Schwestern sind gestern zurückgekommen.']]) +
        achtung('Nur mit <b>être</b> gibt es die Endung. Mit avoir nie: Elle a mang<b>é</b> (nicht: mangée).') +
        soTest(C_ACC[0], C_ACC[1], 'Les filles sont ' + L + ' en retard. <small>(arriver)</small>', 'Les filles sont <b>arrivées</b> en retard.'),
      aufgaben: ['accord', 'accord'] },
    { t: 'Ganze Sätze im passé composé', kurz: 'Je joue → <b>J’ai joué</b>. · Elle va → <b>Elle est allée</b>. · Ils prennent → <b>Ils ont pris</b>.',
      html: () => lead('So machst du aus einem Satz im Präsens einen Satz im passé composé:') +
        schritte(['<b>avoir oder être?</b> (aller, partir, rester, tomber … → être)', '<b>Hilfsverb</b> passend zur Person: j’ai, elle est …', '<b>Partizip:</b> -er → -é, oder ein besonderes (fait, vu, pris …). Mit être: Endung anpassen.']) +
        tabelle(['présent', 'passé composé'], [['Je joue au basket.', fr('J’ai joué au basket.') + de('Ich habe Basketball gespielt.')], ['Elle va à la plage.', fr('Elle est allée à la plage.') + de('Sie ist an den Strand gegangen.')], ['Il prend le bus.', fr('Il a pris le bus.') + de('Er hat den Bus genommen.')]]) +
        achtung('Aus <b>je</b> wird vor ai <b>j’</b>: J’ai joué – nicht „Je ai joué“.') +
        soTest(C_PCS[0], C_PCS[1], 'Nous faisons du vélo.', 'Nous <b>avons fait</b> du vélo.'),
      aufgaben: ['phrase', 'phrase'] },
  ],
  karten: {
    avoirEtre: { t: 'avoir oder être?', gen: (b) => {
      const [satz, p, hv, info] = zufall(AVET), r = hv === 'être' ? ET[p] : AV[p];
      return LK(b, { satz, r, falsche: [AV[p], ET[p], ...NACHBAR[p]], warum: info + ': ' + fett(satz, r), consigne: C_AVET, hinweis: 'Ergänze die Form von <b>avoir</b> oder <b>être</b>.' });
    } },
    participe: { t: 'Partizipien: fait, vu, pris …', gen: (b) => {
      const [inf, satz, r, falsch] = zufall(PPART);
      return LK(b, { satz, r, falsche: falsch, warum: inf + ' → <b>' + r + '</b>: ' + fett(satz, r), consigne: C_PPART, klein: inf, hinweis: 'Ergänze das Partizip von <b>' + inf + '</b>.' });
    } },
    accord: { t: 'allé, allée, allés …', gen: (b) => {
      const [inf, satz, i, info] = zufall(ACC_E), pp = PP[inf], formen = [pp, pp + 'e', pp + 's', pp + 'es'], r = formen[i];
      return LK(b, { satz, r, falsche: formen, warum: 'Mit <b>être</b> passt sich das Partizip an: ' + info + ': ' + fett(satz, r), consigne: C_ACC, klein: inf, hinweis: 'Ergänze das Partizip von <b>' + inf + '</b> – mit der richtigen Endung.' });
    } },
    phrase: { t: 'Sätze im passé composé', gen: (b) => {
      const [a, r, falsch] = zufall(PCS);
      const mitEtre = / (sont|est|suis|sommes|êtes|es) /.test(r);
      const warum = (mitEtre ? 'Bewegungsverb → <b>être</b> + Partizip, die Endung passt sich an' : '<b>avoir</b> + Partizip (bei -er: -é; besondere: fait, vu, pris, lu …)') + ': <b>' + esc(r) + '</b>';
      return SATZ(b, { frage: 'Schreib im passé composé: <b>' + esc(a) + '</b>', r, falsche: falsch, warum, consigne: C_PCS });
    } },
  },
  test: () => [['avoirEtre', 1], ['avoirEtre', 1], ['avoirEtre', 1], ['participe', 1], ['participe', 1], ['participe', 1], ['accord', 1], ['accord', 1], ['phrase', 2]],
  spiel: { t: 'Passé-Blitz', sy: '⚡', was: 'ai oder suis? fait oder faire? Tipp schnell die richtige Form.', karten: ['avoirEtre', 'participe', 'accord'] },
};

// ---------- Etappe 6: Texte inconnu ----------
// rf: [Satz, vrai?, Beleg im Text] · info: [Frage, Antwort, falsche Antworten, weitere richtige Antworten]
const TEXTE = [
  { titel: 'Le blog de Malik', text: 'Salut ! Je m’appelle Malik et j’ai treize ans. Mon loisir préféré, c’est le basket. Je joue au club de Mersch deux fois par semaine, le mardi et le vendredi. Le samedi, on a des matchs. Je fais aussi de la natation avec ma sœur Nele, le mercredi après-midi. Je ne joue pas d’instrument, mais j’écoute beaucoup de musique. L’année prochaine, je vais essayer l’escalade !',
    rf: [['Malik a treize ans.', true, 'j’ai treize ans'], ['Il joue au basket une fois par semaine.', false, 'deux fois par semaine, le mardi et le vendredi'], ['Les matchs sont le samedi.', true, 'Le samedi, on a des matchs.'],
      ['Il fait de la natation avec sa sœur.', true, 'Je fais aussi de la natation avec ma sœur Nele'], ['Malik joue de la guitare.', false, 'Je ne joue pas d’instrument'], ['Il fait déjà de l’escalade.', false, 'L’année prochaine, je vais essayer l’escalade !']],
    info: [['Quel est le loisir préféré de Malik ?', 'Le basket.', ['La natation.', 'L’escalade.', 'La musique.'], ['C’est le basket.', 'Son loisir préféré, c’est le basket.', 'Il aime le basket.']],
      ['Quand est-ce qu’il fait de la natation ?', 'Le mercredi après-midi.', ['Le mardi et le vendredi.', 'Le samedi.', 'Le dimanche matin.'], ['Mercredi après-midi.', 'Il fait de la natation le mercredi après-midi.', 'Le mercredi.']],
      ['Qu’est-ce qu’il va essayer l’année prochaine ?', 'L’escalade.', ['Le basket.', 'La guitare.', 'La natation.'], ['Il va essayer l’escalade.', 'De l’escalade.']]] },
  { titel: 'Vendredi soir à la télé', text: '18 h 30 : « Les Robots de Ziggy », dessin animé · 19 h 30 : « Animaux du Grand Nord », documentaire · 20 h 15 : « Le Grand Quiz », jeu · 20 h 45 : « La Forêt magique », film d’aventure, à partir de 12 ans · L’avis de Chloé : J’ai vu « La Forêt magique » au cinéma. C’est l’histoire d’une fille qui parle avec les animaux. Je trouve le film drôle et passionnant, mais un peu long. Ma note : 4 sur 5.',
    rf: [['Le dessin animé commence à 18 h 30.', true, '18 h 30 : « Les Robots de Ziggy », dessin animé'], ['L’émission de 20 h 15 est un documentaire.', false, '20 h 15 : « Le Grand Quiz », jeu'], ['Le film est pour les jeunes à partir de 12 ans.', true, 'film d’aventure, à partir de 12 ans'],
      ['Chloé a vu le film à la télé.', false, 'J’ai vu « La Forêt magique » au cinéma.'], ['Pour Chloé, le film est un peu long.', true, 'mais un peu long'], ['Chloé donne 5 sur 5 au film.', false, 'Ma note : 4 sur 5.']],
    info: [['À quelle heure commence le documentaire ?', 'À 19 h 30.', ['À 18 h 30.', 'À 20 h 15.', 'À 20 h 45.'], ['19 h 30', '19h30', 'À 19h30.', 'Il commence à 19 h 30.', 'À dix-neuf heures trente.', '19:30']],
      ['Quel genre d’émission est « Le Grand Quiz » ?', 'Un jeu.', ['Un film.', 'Un documentaire.', 'Un dessin animé.'], ['C’est un jeu.', 'Jeu.']],
      ['Comment est-ce que Chloé trouve le film ?', 'Drôle et passionnant, mais un peu long.', ['Triste et ennuyeux.', 'Nul.', 'Très court.'], ['Drôle et passionnant.', 'Elle le trouve drôle et passionnant.', 'Elle trouve le film drôle et passionnant, mais un peu long.', 'Passionnant et drôle.']]] },
  { titel: 'Message de Jade à son entraîneur', text: 'Bonjour Monsieur Laurent, je suis désolée, mais je ne viens pas à l’entraînement ce soir. Hier, pendant le match, je suis tombée. J’ai mal au genou et un peu au dos. Ce matin, je suis allée chez le médecin. Il dit : « Tu dois te reposer une semaine. Pas de sport ! » Samedi, je vais venir au match pour regarder. À samedi ! Jade',
    rf: [['Jade va à l’entraînement ce soir.', false, 'je ne viens pas à l’entraînement ce soir'], ['Jade est tombée pendant le match.', true, 'Hier, pendant le match, je suis tombée.'], ['Elle a mal au genou.', true, 'J’ai mal au genou et un peu au dos.'],
      ['Elle est allée chez le médecin hier soir.', false, 'Ce matin, je suis allée chez le médecin.'], ['Elle doit se reposer une semaine.', true, 'Tu dois te reposer une semaine.'], ['Samedi, Jade va jouer le match.', false, 'Samedi, je vais venir au match pour regarder.']],
    info: [['Où est-ce que Jade a mal ?', 'Au genou et un peu au dos.', ['À la tête et au ventre.', 'Au bras.', 'Aux pieds.'], ['Au genou et au dos.', 'Elle a mal au genou et un peu au dos.', 'Elle a mal au genou et au dos.', 'Au genou.', 'Elle a mal au genou.']],
      ['Qu’est-ce que le médecin dit ?', 'Elle doit se reposer une semaine.', ['Elle doit faire du sport.', 'Elle doit aller à l’hôpital.', 'Ce n’est rien.'], ['Tu dois te reposer une semaine.', 'Elle doit se reposer une semaine, pas de sport.', 'Se reposer une semaine.', 'Elle doit se reposer.', 'Pas de sport.']],
      ['Qu’est-ce que Jade va faire samedi ?', 'Elle va regarder le match.', ['Elle va jouer le match.', 'Elle va aller chez le médecin.', 'Elle va rester au lit.'], ['Regarder le match.', 'Elle va venir au match pour regarder.', 'Elle va venir au match.']]] },
  { titel: 'Le journal de Lio – classe verte', text: 'Mardi, en classe verte. Nous nous réveillons à sept heures. D’abord, nous nous lavons et nous nous habillons. Ensuite, nous prenons le petit-déjeuner à sept heures et demie. Aujourd’hui, nous faisons une randonnée de douze kilomètres dans la forêt. Il fait froid, alors je mets un gros pull. Le soir, nous chantons autour du feu. Enfin, à neuf heures et demie, tout le monde se couche. Moi, je suis très fatigué ! Lio',
    rf: [['Les élèves se réveillent à sept heures.', true, 'Nous nous réveillons à sept heures.'], ['Le petit-déjeuner est à huit heures.', false, 'nous prenons le petit-déjeuner à sept heures et demie'], ['La randonnée fait douze kilomètres.', true, 'une randonnée de douze kilomètres'],
      ['Il fait chaud.', false, 'Il fait froid, alors je mets un gros pull.'], ['Le soir, ils regardent un film.', false, 'Le soir, nous chantons autour du feu.'], ['Lio est très fatigué.', true, 'Moi, je suis très fatigué !']],
    info: [['Qu’est-ce que les élèves font d’abord ?', 'Ils se lavent et ils s’habillent.', ['Ils prennent le petit-déjeuner.', 'Ils font une randonnée.', 'Ils se couchent.'], ['Ils se lavent et s’habillent.', 'Ils se lavent.', 'Nous nous lavons et nous nous habillons.', 'Se laver et s’habiller.']],
      ['Où est-ce qu’ils font la randonnée ?', 'Dans la forêt.', ['À la montagne.', 'Au bord de la mer.', 'En ville.'], ['Ils font la randonnée dans la forêt.', 'La forêt.']],
      ['À quelle heure est-ce que tout le monde se couche ?', 'À neuf heures et demie.', ['À sept heures.', 'À dix heures.', 'À minuit.'], ['Neuf heures et demie.', '21 h 30', 'À 21 h 30.', '21h30', 'Tout le monde se couche à neuf heures et demie.', 'Ils se couchent à neuf heures et demie.']]] },
  { titel: 'Carte postale d’Amira', text: 'Coucou Sara ! Je suis au Portugal, chez ma tante, à Porto. Nous sommes partis en avion samedi. Hier, nous avons visité la ville et j’ai mangé des sardines. Il fait beau et chaud : 30 degrés ! Demain, nous allons aller à la plage et je vais faire du surf pour la première fois. Je rentre le 20 août. Bisous, Amira',
    rf: [['Amira est en vacances au Portugal.', true, 'Je suis au Portugal'], ['Elle est partie en train.', false, 'Nous sommes partis en avion samedi.'], ['Hier, elle a mangé des sardines.', true, 'j’ai mangé des sardines'],
      ['Il fait froid.', false, 'Il fait beau et chaud : 30 degrés !'], ['Demain, elle va faire du surf.', true, 'je vais faire du surf pour la première fois'], ['Amira rentre le 2 août.', false, 'Je rentre le 20 août.']],
    info: [['Chez qui est Amira ?', 'Chez sa tante.', ['Chez sa grand-mère.', 'Chez Sara.', 'À l’hôtel.'], ['Elle est chez sa tante.', 'Sa tante.', 'Chez sa tante, à Porto.']],
      ['Qu’est-ce qu’ils ont fait hier ?', 'Ils ont visité la ville.', ['Ils sont allés à la plage.', 'Ils ont fait du surf.', 'Ils sont partis en avion.'], ['Ils ont visité la ville et Amira a mangé des sardines.', 'Ils ont visité Porto.', 'Nous avons visité la ville.', 'Elle a visité la ville.', 'Visiter la ville.']],
      ['Comment est-ce qu’ils sont partis au Portugal ?', 'En avion.', ['En train.', 'En voiture.', 'En bus.'], ['Ils sont partis en avion.', 'Elle est partie en avion.', 'Avion.']]] },
];
// Drei Aufgaben hintereinander zum selben Text – wie im Test (ein Text, mehrere Fragen)
let leseZ = ganz(0, 14);
const leseText = () => TEXTE[Math.floor(leseZ++ / 3) % TEXTE.length];
const kasten = (tx) => textKasten(tx.titel, esc(tx.text).replace(/ · /g, '<br>'));
const EIGEN = /^(«|M\. |Mia|Noah|Ben|Sara|Jade|Malik|Lina|Yusuf|Chloé|Inès|Amira|Lio|Nele)/;
const varianten = (ls) => [...new Set(ls.flatMap((x) => { const o = x.replace(/«\s*|\s*»/g, ''); return [x, o, ...(EIGEN.test(x) ? [] : [klein1(x), klein1(o)])]; }))];
const C_RF = ['Lis le texte. Vrai ou faux ?', 'Lies den Text. Richtig oder falsch?'];
const C_INFO = ['Lis le texte et réponds aux questions.', 'Lies den Text und beantworte die Fragen.'];
const E6 = {
  id: 'lecture', t: 'Texte inconnu', sy: '📖', farbe: '#ff9f6b', ex: 'Ex. 6', punkte: 10,
  imTest: [C_RF, C_INFO],
  regeln: [
    { t: 'Erst die Frage, dann der Text', kurz: 'Lies zuerst den Satz oder die Frage. Such dann im Text das <b>Schlüsselwort</b> (Tag, Uhrzeit, Ort, Körperteil …).',
      html: () => lead('Du musst nicht jedes Wort verstehen. Du suchst nur die Stelle, an der die Antwort steht.') +
        schritte(['Lies den <b>Satz</b> oder die <b>Frage</b>.', 'Such im Text das <b>Schlüsselwort</b>: einen Tag, eine Uhrzeit, einen Ort.', 'Lies den Satz im Text <b>genau</b> – und vergleiche Wort für Wort.']) +
        kasten(TEXTE[0]) +
        achtung('Was <b>im Text</b> steht, zählt – nicht, was du denkst oder was oft so ist.') +
        soTest(C_RF[0], C_RF[1], '« Il joue au basket une fois par semaine. »<small>= Er spielt einmal pro Woche Basketball.</small>', '<b>faux</b> – im Text steht: <b>deux fois</b> par semaine.<small>= zweimal pro Woche</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Vrai ou faux: Zeit und Zeitform beachten', kurz: 'Achte auf <b>Zahlen, Tage, Uhrzeiten</b> – und auf die Zeit: <b>hier</b> (passé composé) oder <b>demain</b> (futur proche)?',
      html: () => lead('<b>vrai</b> = richtig · <b>faux</b> = falsch. Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders:') +
        schritte(['Such die <b>Stelle im Text</b>, um die es geht.', 'Vergleiche <b>Wort für Wort</b>: Zahl, Name, Ort, Zeit, ne … pas.', 'Alles gleich → <b>vrai</b>. Ein Wort anders → <b>faux</b>.']) +
        regeln(['Text: « Ma note : 4 sur 5. » – Satz: « Chloé donne 5 sur 5. » → <b>faux</b> <span class="pf-leise">= Meine Note: 4 von 5. – Chloé gibt 5 von 5.</span>', 'Text: « L’année prochaine, je <b>vais essayer</b> l’escalade. » – Satz: « Il fait <b>déjà</b> de l’escalade. » → <b>faux</b> <span class="pf-leise">= Nächstes Jahr probiere ich Klettern aus. – Er klettert schon.</span>', 'Text: « Nous sommes partis <b>en avion</b>. » – Satz: « Elle est partie en train. » → <b>faux</b> <span class="pf-leise">= Wir sind mit dem Flugzeug gereist. – Sie ist mit dem Zug gefahren.</span>']) +
        achtung('Achte auf die <b>Zeit</b>: <b>hier</b> = gestern (schon passiert) · <b>demain</b>, <b>l’année prochaine</b> = später (noch nicht passiert). Nur wenn <b>alles</b> stimmt, ist der Satz vrai.') +
        soTest(C_RF[0], C_RF[1], '« Il fait déjà de l’escalade. »<small>= Er klettert schon.</small>', '<b>faux</b> – im Text steht: L’année prochaine, je <b>vais essayer</b> l’escalade.<small>= Nächstes Jahr probiere ich Klettern aus.</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Où ?</b> Ort · <b>Quand ? À quelle heure ?</b> Zeit · <b>Comment ?</b> Art und Weise · <b>Qu’est-ce que … ?</b> Sache. Aus je wird <b>il / elle</b>.',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst.') +
        tabelle(['Frage', 'du suchst', 'Antwort'], [['<b>Où</b> … ?' + de('Wo …?'), 'einen Ort', fr('Dans la forêt.') + de('Im Wald.')], ['<b>À quelle heure</b> … ?' + de('Um wie viel Uhr …?'), 'eine Uhrzeit', fr('À 19 h 30.') + de('Um 19.30 Uhr.')], ['<b>Quand</b> … ?' + de('Wann …?'), 'einen Tag, eine Zeit', fr('Le mercredi après-midi.') + de('Am Mittwochnachmittag.')], ['<b>Comment</b> … ?' + de('Wie …?'), 'wie', fr('En avion.') + de('Mit dem Flugzeug.')], ['<b>Qu’est-ce que</b> … ?' + de('Was …?'), 'eine Sache, eine Aktion', fr('Le basket.') + de('Basketball.')]]) +
        schritte(['<b>Fragewort</b> lesen: Was suchst du?', '<b>Stelle im Text</b> finden.', '<b>Kurz antworten</b> – oder als ganzer Satz mit <b>il / elle</b>.']) +
        achtung('Im Text spricht Jade selbst: « J’ai mal au genou. » (= Mir tut das Knie weh.) Du schreibst <b>über</b> sie: <b>Elle a</b> mal au genou. (= Ihr tut das Knie weh.)') +
        soTest(C_INFO[0], C_INFO[1], 'Quel est le loisir préféré de Malik ?<small>= Was ist Maliks liebstes Hobby?</small>', 'Le basket. / C’est le basket.<small>= Basketball.</small>'),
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

// ---------- Etappe 7: Mon texte – une carte postale de vacances ----------
const BSP7 = 'Coucou la classe ! Je suis en vacances au Portugal. Nous sommes partis en avion. Il fait beau et chaud. Hier, j’ai visité la ville. J’ai vu la mer. Demain, je vais aller à la plage. C’est génial ! Je rentre le 20 août.';
const E7 = {
  id: 'texte', t: 'Mon texte : une carte postale', sy: '✍️', farbe: '#2fd3a0', ex: 'Ex. 7', punkte: 8,
  imTest: [['Tu es en vacances. Écris une carte postale à la classe : où tu es, le voyage, la météo, ce que tu as fait hier, ce que tu vas faire demain, ton avis, ton retour.', 'Du bist in den Ferien. Schreib der Klasse eine Postkarte: wo du bist, die Reise, das Wetter, was du gestern gemacht hast, was du morgen machst, wie du es findest, wann du zurückkommst.']],
  regeln: [{ t: 'So schreibst du deine Ferien-Postkarte', kurz: '',
    html: () => lead('Im Test schreibst du eine Postkarte aus den Ferien – echt oder ausgedacht. Hier baust du sie <b>einmal</b> – dann lernst du sie, bis sie sitzt.') +
      textKasten('Beispiel: la carte postale de Rui', esc(BSP7)) + hoerAlle(BSP7, 'Beispiel anhören') +
      regeln(['Gestern (<b>hier</b>) → passé composé: J’<b>ai visité</b> … · Nous <b>sommes partis</b> … (Bewegung: être!)', 'Morgen (<b>demain</b>) → futur proche: Je <b>vais aller</b> … · Je <b>vais faire</b> …', 'Länder: <b>en</b> Italie · <b>au</b> Portugal · <b>à</b> Paris – Reise: <b>en</b> avion, <b>en</b> train']) +
      achtung('Du darfst Ferien erfinden. Schreib keine echte Adresse auf die Karte.') +
      soTest('Écris une carte postale à la classe : où tu es, le voyage, la météo, hier, demain, ton avis, ton retour.', 'Schreib der Klasse eine Postkarte: wo du bist, Reise, Wetter, gestern, morgen, wie du es findest, wann du zurückkommst.', '', 'Coucou la classe ! Je suis en vacances au Portugal. Nous sommes partis en avion. …') }],
  schreiben: {
    consigne: ['Écris ta carte postale de vacances. Écris une phrase complète.', 'Schreib deine Ferien-Postkarte. Schreib einen ganzen Satz.'],
    merken: ['Je suis en vacances <b>au</b> Portugal / <b>en</b> Italie / <b>à</b> la mer. · Nous sommes partis <b>en</b> avion.', 'Il fait beau. · Hier, j’<b>ai</b> visité … · J’<b>ai vu</b> … · Demain, je <b>vais</b> aller …', 'C’est génial ! · Je rentre le … – Großbuchstabe am Anfang, Punkt am Ende.'],
    felder: [
      { id: 'lieu', frage: 'Où es-tu en vacances ? (Wo bist du in den Ferien?)', vor: 'Je suis en vacances', beispiele: ['au Portugal', 'en Italie', 'à la mer', 'dans les Ardennes', 'chez mes grands-parents'], muss: 'suis|vacances' },
      { id: 'voyage', frage: 'Comment est-ce que vous êtes partis ? (Wie seid ihr hingefahren?)', vor: 'Nous sommes partis', beispiele: ['en voiture', 'en train', 'en avion', 'en bus'], muss: 'parti|all[ée]' },
      { id: 'meteo', frage: 'Quel temps fait-il ? (Wie ist das Wetter?)', vor: 'Il fait', beispiele: ['beau et chaud', 'beau', 'un peu froid', '28 degrés'], muss: 'fait|pleut|neige' },
      { id: 'hier', frage: 'Qu’est-ce que tu as fait hier ? (Was hast du gestern gemacht?)', vor: 'Hier, j’ai', beispiele: ['visité la ville', 'mangé une glace', 'fait du vélo', 'joué au volley sur la plage'], muss: 'ai|suis' },
      { id: 'vu', frage: 'Qu’est-ce que tu as vu ? (Was hast du gesehen?)', vor: 'J’ai vu', beispiele: ['la mer', 'des montagnes', 'un château', 'des dauphins'], muss: 'vu' },
      { id: 'demain', frage: 'Qu’est-ce que tu vas faire demain ? (Was machst du morgen?)', vor: 'Demain, je vais', beispiele: ['aller à la plage', 'faire du kayak', 'visiter un musée', 'dormir sous la tente'], muss: 'vais|allons' },
      { id: 'avis', frage: 'C’est comment ? (Wie findest du es?)', vor: 'C’est', nach: ' !', beispiele: ['génial', 'super', 'magnifique', 'très bien'], muss: 'c.est|j.adore' },
      { id: 'retour', frage: 'Quand est-ce que tu rentres ? (Wann kommst du zurück?)', vor: 'Je rentre le', beispiele: ['20 août', '3 juillet', '15 août'], muss: 'rentre' },
    ],
  },
};

export default {
  code: 'TEST-FR3', fach: 'fr', nr: 3, titel: 'Bien-être et vacances', thema: 'Loisirs, télévision, corps et santé, routine, vacances, passé composé', a1: '#c2571a', a2: '#f3b48a', sprache: 'fr',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Sonnenbrille „Vacances“', { art: 'brille', sy: '🏖', wert: 'sonne', farbe: '#c2571a' }],
};
