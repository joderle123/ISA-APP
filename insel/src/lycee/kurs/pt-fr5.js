// Prüfungs-Training Français · Module 5 « Hier et aujourd’hui » (A2.1–A2.2: évolution d’une mode, vocabulaire historique simple, sa propre histoire)
// Inhalte: Modulheft tools/hefte/inhalt/franzoesisch-m5.mjs – imparfait, passé composé, impératif (pub), interdictions, pronoms le/la/les/lui/leur,
// décrire un objet, inviter / accepter / refuser, connecteurs. 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte.
// Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben. Erklärungen auf Deutsch, alles Getestete auf Französisch.
// Personen, Marken, Legenden und Texte: ausgedacht.
import { esc, zufall, mischen, ganz, wahlAus, lead, achtung, trick, regeln, soTest, tabelle, textKasten, hoerKnopf } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [].concat(loesung).map(String), warum, ...x });
const K = (frage, kacheln, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// Lückensatz zum Schreiben: Die Frage ist nur der Hinweis, der Satz steht um das Eingabefeld herum
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, ...x });
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const voll = (s, r) => s.replace('___', r);
const fett = (s, r) => esc(s).replace('___', '<b>' + esc(r) + '</b>');
const vokal = (w) => /^[aeiouyéèêâîôh]/i.test(w);
const U = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<u>$1</u>');        // [Wort] → unterstrichen
const ohneKl = (s) => s.replace(/[[\]]/g, '');
// Französische Beispielzeilen mit 🔊 (Tags werden für die Stimme entfernt)
const bsp = (zeilen) => regeln(zeilen.map((z) => z + ' ' + hoerKnopf(z)));
const H = (z) => z + ' ' + hoerKnopf(z);
// Beispiel mit 🔊 und deutscher Bedeutung · Schritte „So gehst du vor“
const bspDe = (paare) => regeln(paare.map(([f, de]) => f + ' ' + hoerKnopf(f) + (de ? ' <span class="pf-leise">= ' + de + '</span>' : '')));
const schritte = (zeilen, titel = 'So gehst du vor:') => '<p><b>' + titel + '</b></p><ol class="pf-schritte">' + zeilen.map((z) => '<li>' + z + '</li>').join('') + '</ol>';
const de = (z) => '<br><small>= ' + z + '</small>';

// ---------- Etappe 1: L’imparfait ----------
const ENDUNG = { je: 'ais', tu: 'ais', il: 'ait', nous: 'ions', vous: 'iez', ils: 'aient' };
const PERS = { je: 'je', tu: 'tu', il: 'il / elle / on', nous: 'nous', vous: 'vous', ils: 'ils / elles' };
const IMP_SUBJ = [['je', 'je'], ['tu', 'tu'], ['mon grand-père', 'il'], ['ma grand-mère', 'il'], ['on', 'il'], ['nous', 'nous'], ['vous', 'vous'], ['mes parents', 'ils'], ['les élèves', 'ils']];
const IMP_VERBEN = [
  ['jouer', 'jou', 'au foot dans la cour'], ['habiter', 'habit', 'dans un petit village'], ['aller', 'all', 'à l’école à pied'],
  ['faire', 'fais', 'beaucoup de bricolage'], ['chanter', 'chant', 'souvent en classe'], ['regarder', 'regard', 'des dessins animés'],
  ['écouter', 'écout', 'des cassettes'], ['porter', 'port', 'des jeans très larges'], ['manger', 'mang', 'à la maison à midi'],
  ['prendre', 'pren', 'le bus de sept heures'], ['écrire', 'écriv', 'avec un stylo à plume'], ['finir', 'finiss', 'l’école à quatre heures'],
  ['marcher', 'march', 'trois kilomètres pour aller à l’école'], ['lire', 'lis', 'des bandes dessinées'],
];
const impForm = (st, p) => (st === 'mang' && p !== 'nous' && p !== 'vous' ? 'mange' : st) + ENDUNG[p];
const ZEIT_V = ['Avant,', 'À cette époque,', 'Autrefois,'];
const ETRE_I = { je: 'étais', tu: 'étais', il: 'était', nous: 'étions', vous: 'étiez', ils: 'étaient' };
const AVOIR_I = { je: 'avais', tu: 'avais', il: 'avait', nous: 'avions', vous: 'aviez', ils: 'avaient' };
const EA = [
  ['Avant, l’école ___ petite.', 'être', 'il'], ['Il y ___ seulement quarante élèves.', 'avoir', 'il'], ['Avant, j’___ peur du noir.', 'avoir', 'je'],
  ['Quand tu ___ petit, tu habitais où ?', 'être', 'tu'], ['Nous ___ vingt dans une seule classe.', 'être', 'nous'], ['Vous ___ des ordinateurs à l’école ?', 'avoir', 'vous'],
  ['Les maîtres ___ très sévères.', 'être', 'ils'], ['Les élèves ___ moins de devoirs.', 'avoir', 'ils'], ['À cette époque, ma mère ___ les cheveux longs.', 'avoir', 'il'],
  ['Avant, j’___ plus libre.', 'être', 'je'], ['Mes grands-parents ___ une petite ferme.', 'avoir', 'ils'], ['Au début, le jean ___ un pantalon de travail.', 'être', 'il'],
  ['Nous ___ un vieux téléphone à cadran.', 'avoir', 'nous'], ['Vous ___ contents de votre école ?', 'être', 'vous'], ['Tu ___ un baladeur à cassettes ?', 'avoir', 'tu'],
];
// [Satz, richtig, andere Zeit, Grundform, 'imp' | 'pres']
const AVMA = [
  ['Avant, j’___ à l’école primaire du village.', 'allais', 'vais', 'aller', 'imp'], ['Maintenant, je ___ au lycée en bus.', 'vais', 'allais', 'aller', 'pres'],
  ['Avant, l’école ___ petite.', 'était', 'est', 'être', 'imp'], ['Maintenant, mon lycée ___ très grand.', 'est', 'était', 'être', 'pres'],
  ['Avant, j’___ moins de devoirs.', 'avais', 'ai', 'avoir', 'imp'], ['Aujourd’hui, j’___ plus d’amis.', 'ai', 'avais', 'avoir', 'pres'],
  ['À cette époque, on ___ des cassettes.', 'écoutait', 'écoute', 'écouter', 'imp'], ['De nos jours, on ___ de la musique sur le portable.', 'écoute', 'écoutait', 'écouter', 'pres'],
  ['Dans les années 1970, les jeunes ___ des pantalons pattes d’éléphant.', 'portaient', 'portent', 'porter', 'imp'], ['Aujourd’hui, les jeunes ___ des jeans de toutes les formes.', 'portent', 'portaient', 'porter', 'pres'],
  ['Il y a 2000 ans, les Romains ___ dans notre région.', 'vivaient', 'vivent', 'vivre', 'imp'], ['Maintenant, nous ___ au basket tous les jours.', 'jouons', 'jouions', 'jouer', 'pres'],
  ['Quand j’étais petit, je ___ beaucoup de bricolage.', 'faisais', 'fais', 'faire', 'imp'], ['Maintenant, je ___ du sport tous les jours.', 'fais', 'faisais', 'faire', 'pres'],
];
const MEME = [
  ['Mia et Chloé ont ___ veste.', 'la même', 'la veste'], ['Ben et Tom portent ___ baskets.', 'les mêmes', 'les baskets'], ['Nous avons ___ professeur.', 'le même', 'le professeur'],
  ['Ils écoutent ___ chansons.', 'les mêmes', 'les chansons'], ['Elle a ___ casquette que moi.', 'la même', 'la casquette'], ['Lina et moi, nous avons ___ sac.', 'le même', 'le sac'],
  ['Dans les années 1970, les filles et les garçons portaient ___ jeans.', 'les mêmes', 'les jeans'], ['Tu as ___ téléphone que ton frère ?', 'le même', 'le téléphone'],
  ['Yusuf et Sam habitent dans ___ rue.', 'la même', 'la rue'], ['Mon père et moi, nous aimons ___ musique.', 'la même', 'la musique'],
];
const C_IMP = ['Mets les verbes à l’imparfait.', 'Setz die Verben ins Imparfait.'];
const C_EA = ['Complète avec être ou avoir à l’imparfait.', 'Ergänze être oder avoir im Imparfait.'];
const C_AM = ['Avant ou maintenant ? Mets le verbe à l’imparfait ou au présent.', 'Früher oder heute? Setz das Verb ins Imparfait oder ins Präsens.'];
const C_MEME = ['Complète avec le même, la même ou les mêmes.', 'Ergänze: le même, la même oder les mêmes.'];
const E1 = {
  id: 'imparfait', t: 'L’imparfait', sy: '⏳', farbe: '#e9b44c', ex: 'Ex. 1', punkte: 10,
  imTest: [C_IMP, C_EA, C_AM, C_MEME],
  regeln: [
    { t: 'Das Imparfait bilden', kurz: 'Stamm von <b>nous</b> (nous jou<s>ons</s>) + <b>-ais, -ais, -ait, -ions, -iez, -aient</b>',
      html: () => lead('Mit dem <b>Imparfait</b> beschreibst du, wie etwas <b>früher</b> war und was man früher <b>oft</b> gemacht hat.') +
        schritte(['<b>nous-Form</b> im Präsens suchen: jouer → nous <b>jou</b>ons.', '<b>-ons</b> weg → Stamm: <b>jou-</b>.', '<b>Endung</b> für die Person: je <b>-ais</b> · tu <b>-ais</b> · il <b>-ait</b> · nous <b>-ions</b> · vous <b>-iez</b> · ils <b>-aient</b>.']) +
        tabelle(['Grundform (Infinitiv)', 'nous (Präsens)', 'je', 'ils'], [['jouer', 'nous jou<s>ons</s>', 'je jou<b>ais</b>', 'ils jou<b>aient</b>'], ['aller', 'nous all<s>ons</s>', 'j’all<b>ais</b>', 'ils all<b>aient</b>'], ['faire', 'nous fais<s>ons</s>', 'je fais<b>ais</b>', 'ils fais<b>aient</b>'], ['prendre', 'nous pren<s>ons</s>', 'je pren<b>ais</b>', 'ils pren<b>aient</b>'],
          ['écrire', 'nous écriv<s>ons</s>', 'j’écriv<b>ais</b>', 'ils écriv<b>aient</b>'], ['lire', 'nous lis<s>ons</s>', 'je lis<b>ais</b>', 'ils lis<b>aient</b>'], ['finir', 'nous finiss<s>ons</s>', 'je finiss<b>ais</b>', 'ils finiss<b>aient</b>'], ['vivre', 'nous viv<s>ons</s>', 'je viv<b>ais</b>', 'ils viv<b>aient</b>']]) +
        bspDe([['Avant, nous <b>chantions</b> souvent.', 'Früher haben wir oft gesungen.'], ['Ma grand-mère <b>écrivait</b> avec un stylo à plume.', 'Meine Oma schrieb mit einem Füller.']]) +
        trick('je jou<b>ais</b>, il jou<b>ait</b> und ils jou<b>aient</b> klingen gleich. Schau also genau, <b>wer</b> etwas tut.') +
        achtung('manger: je mang<b>e</b>ais, il mang<b>e</b>ait (mit e, wie in nous mangeons) – aber nous mang<b>ions</b>, vous mang<b>iez</b>.') +
        soTest(C_IMP[0], C_IMP[1], 'Avant, nous ' + L + ' au foot dans la cour. <small>(jouer)</small>', 'Avant, nous <b>jouions</b> au foot dans la cour.'),
      aufgaben: ['endung', 'endung', 'endung'] },
    { t: 'être und avoir im Imparfait', kurz: 'être: j’<b>étais</b>, il <b>était</b>, nous <b>étions</b>, ils <b>étaient</b> · avoir: j’<b>avais</b>, il <b>avait</b>, ils <b>avaient</b> · il y a → il y <b>avait</b>',
      html: () => lead('<b>être</b> hat im Imparfait einen eigenen Stamm: <b>ét-</b>. <b>avoir</b> ist regelmäßig: <b>av-</b>. Die beiden brauchst du in fast jedem Text über früher.') +
        schritte(['<b>être oder avoir?</b> Es steht in der Aufgabe. Tipp: Alter, Dinge besitzen, Angst (avoir peur) → avoir · Eigenschaften (petit, sévère) → être.', '<b>Person bestimmen</b> und die Form aus der Tabelle nehmen.']) +
        tabelle(['', 'être', 'avoir'], [['je / j’', '<b>étais</b>', '<b>avais</b>'], ['tu', '<b>étais</b>', '<b>avais</b>'], ['il / elle / on', '<b>était</b>', '<b>avait</b>'], ['nous', '<b>étions</b>', '<b>avions</b>'], ['vous', '<b>étiez</b>', '<b>aviez</b>'], ['ils / elles', '<b>étaient</b>', '<b>avaient</b>']]) +
        bspDe([['L’école <b>était</b> petite.', 'Die Schule war klein.'], ['Il y <b>avait</b> seulement quarante élèves.', 'Es gab nur vierzig Schüler.']]) +
        achtung('Vor einem Vokal wird je zu <b>j’</b>: j’étais, j’avais – nie „je étais“. Und: il y a (es gibt) → früher: il y <b>avait</b> (es gab).') +
        soTest(C_EA[0], C_EA[1], 'Il y ' + L + ' quarante élèves.', 'Il y <b>avait</b> quarante élèves.'),
      aufgaben: ['etreAvoir', 'etreAvoir', 'etreAvoir'] },
    { t: 'Avant – maintenant', kurz: '<b>avant, à cette époque, autrefois, il y a 50 ans, dans les années 1970</b> → Imparfait · <b>maintenant, aujourd’hui, de nos jours</b> → Präsens',
      html: () => lead('Früher und heute vergleichen: Das Zeitwort am Satzanfang zeigt dir, welche Zeit du brauchst.') +
        schritte(['<b>Lies das Zeitwort</b> am Satzanfang.', '<b>Früher</b> (avant, à cette époque, autrefois, il y a 2000 ans, dans les années 1970, quand j’étais petit) → <b>Imparfait</b>.', '<b>Heute</b> (maintenant, aujourd’hui, de nos jours) → <b>Präsens</b>.']) +
        tabelle(['früher → Imparfait', 'heute → Präsens'], [
          [H('<b>Avant</b>, j’<b>avais</b> une institutrice.') + de('Früher hatte ich eine Lehrerin.'), H('<b>Maintenant</b>, j’<b>ai</b> plusieurs professeurs.') + de('Jetzt habe ich mehrere Lehrer.')],
          [H('<b>À cette époque</b>, on <b>écoutait</b> des cassettes.') + de('Damals hörte man Kassetten.'), H('<b>De nos jours</b>, on <b>écoute</b> de la musique sur le portable.') + de('Heute hört man Musik auf dem Handy.')]]) +
        achtung('<b>il y a</b> + Zeit heißt „vor“: il y a 50 ans = vor 50 Jahren → Imparfait. <b>dans les années 1970</b> = in den 1970er-Jahren.') +
        soTest(C_AM[0], C_AM[1], 'Avant, j’' + L + ' moins de devoirs. <small>(avoir)</small>', 'Avant, j’<b>avais</b> moins de devoirs.'),
      aufgaben: ['avantMaint', 'avantMaint'] },
    { t: 'le même, la même, les mêmes', kurz: '<b>le même</b> sac · <b>la même</b> veste · <b>les mêmes</b> jeans = derselbe, dieselbe, dieselben',
      html: () => lead('<b>le même</b> heißt derselbe, der gleiche. Es richtet sich nach dem <b>Nomen</b> danach.') +
        schritte(['<b>Schau auf das Nomen</b> nach der Lücke: le sac (m.), la veste (f.) oder les jeans (Mehrzahl)?', '<b>Artikel und même passend:</b> le même · la même · les même<b>s</b>.']) +
        tabelle(['Nomen', 'le même …'], [['le sac (männlich)', H('Nous avons <b>le même</b> sac.') + de('Wir haben dieselbe Tasche.')], ['la veste (weiblich)', H('Elle a <b>la même</b> veste que moi.') + de('Sie hat dieselbe Jacke wie ich.')], ['les jeans (Mehrzahl)', H('Ils portaient <b>les mêmes</b> jeans.') + de('Sie trugen dieselben Jeans.')]]) +
        achtung('In der Mehrzahl bekommen <b>beide</b> Wörter ein s: <b>les mêmes</b> – nicht „les même“.') +
        soTest(C_MEME[0], C_MEME[1], 'Mia et Chloé ont ' + L + ' veste.', 'Mia et Chloé ont <b>la même</b> veste.'),
      aufgaben: ['meme', 'meme'] },
  ],
  karten: {
    endung: { t: 'Imparfait: die Endungen', gen: (b) => {
      const [s, p] = zufall(IMP_SUBJ), [inf, st, rest] = zufall(IMP_VERBEN), z = zufall(ZEIT_V), r = impForm(st, p);
      const sub = s === 'je' ? (vokal(r) ? 'j’' : 'je ') : s + ' ', satz = z + ' ' + sub + '___ ' + rest + '.';
      const praes = (st === 'mang' ? 'mange' : st) + 'ons', stamm = impForm(st, 'je').slice(0, -3);
      const warum = 'nous ' + praes + ' → Stamm <b>' + stamm + '-</b> + Endung für ' + PERS[p] + ' <b>-' + ENDUNG[p] + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + inf + ')</small>', r, [...Object.keys(ENDUNG).map((q) => impForm(st, q)), praes], warum, { consigne: C_IMP, hoerNach: voll(satz, r) });
      return TL('Setz <b>' + inf + '</b> ins Imparfait.', satz, [r].concat(sub === 'j’' ? ['j’' + r] : []), warum, { consigne: C_IMP, hoerNach: voll(satz, r) });
    } },
    etreAvoir: { t: 'être und avoir: était, avait …', gen: (b) => {
      const [satz, v, p] = zufall(EA), tab = v === 'être' ? ETRE_I : AVOIR_I, anders = v === 'être' ? AVOIR_I : ETRE_I, r = tab[p];
      const warum = v + ' im Imparfait, ' + PERS[p] + ' → <b>' + r + '</b>: ' + fett(satz, r);
      if (b < 2) {
        const opt = mischen([r, anders[p], ...mischen([...new Set(Object.values(tab))].filter((x) => x !== r)).slice(0, 2)]);
        return W(lueckeSatz(satz), r, [], warum, { optionen: opt, consigne: C_EA, hoerNach: voll(satz, r) });
      }
      return TL('Ergänze <b>' + v + '</b> im Imparfait.', satz, r, warum, { consigne: C_EA, hoerNach: voll(satz, r) });
    } },
    avantMaint: { t: 'Avant oder maintenant?', gen: (b) => {
      const [satz, r, f, inf, zeit] = zufall(AVMA), signal = satz.split(',')[0];
      const warum = '<b>' + esc(signal) + '</b> → ' + (zeit === 'imp' ? 'früher → <b>Imparfait</b>' : 'heute → <b>Präsens</b>') + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + inf + ')</small>', r, [], warum, { optionen: mischen([r, f]), consigne: C_AM, hoerNach: voll(satz, r) });
      return TL('Ergänze <b>' + inf + '</b>: Imparfait oder Präsens?', satz, r, warum, { consigne: C_AM, hoerNach: voll(satz, r) });
    } },
    meme: { t: 'le même, la même, les mêmes', gen: (b) => {
      const [satz, r, nomen] = zufall(MEME), warum = esc(nomen) + ' → <b>' + r + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [], warum, { optionen: b === 0 ? ['le même', 'la même', 'les mêmes'] : mischen(['le même', 'la même', 'les mêmes', 'les même']), consigne: C_MEME, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>le même, la même</b> oder <b>les mêmes</b>.', satz, r, warum, { consigne: C_MEME, hoerNach: voll(satz, r) });
    } },
  },
  test: () => [['endung', 1], ['endung', 1], ['endung', 1], ['etreAvoir', 1], ['etreAvoir', 1], ['etreAvoir', 1], ['avantMaint', 1], ['avantMaint', 1], ['meme', 1], ['meme', 1]],
  spiel: { t: 'Imparfait-Blitz', sy: '⚡', was: 'jouait oder jouaient? était oder avait? Tipp schnell die richtige Form.', karten: ['endung', 'etreAvoir', 'meme'] },
};

// ---------- Etappe 2: Raconter au passé ----------
// [Satz, Grundform, richtig, falsche, Erklärung]
const PC = [
  ['En 1995, un agriculteur ___ une mosaïque dans son champ.', 'découvrir', 'a découvert', ['a découvri', 'est découvert', 'a découvrit'], 'avoir + Partizip <b>découvert</b>'],
  ['Un soir, Elsa ___ une lumière bleue.', 'voir', 'a vu', ['a voit', 'est vue', 'a voyé'], 'avoir + Partizip <b>vu</b>'],
  ['Elsa ___ sa lanterne.', 'prendre', 'a pris', ['a prendu', 'a prit', 'est prise'], 'avoir + Partizip <b>pris</b>'],
  ['Elsa ___ du château sans bruit.', 'sortir', 'est sortie', ['a sorti', 'est sorti', 'a sortie'], 'sortir geht mit <b>être</b>; Elsa ist ein Mädchen → sorti<b>e</b>'],
  ['« Bonsoir, Elsa », ___ le hibou.', 'dire', 'a dit', ['a dis', 'a disé', 'est dit'], 'avoir + Partizip <b>dit</b>'],
  ['Elsa ___ la vieille boîte.', 'ouvrir', 'a ouvert', ['a ouvri', 'a ouvré', 'est ouverte'], 'avoir + Partizip <b>ouvert</b>'],
  ['Enfin, ils ___ devant une grotte.', 'arriver', 'sont arrivés', ['ont arrivé', 'sont arrivé', 'ont arrivés'], 'arriver geht mit <b>être</b>; ils = mehrere → arrivé<b>s</b>'],
  ['La classe ___ le musée.', 'visiter', 'a visité', ['a visiter', 'est visitée', 'a visitée'], 'avoir + Partizip <b>visité</b>'],
  ['Nous ___ un exposé sur les Romains.', 'faire', 'avons fait', ['avons fais', 'avons faire', 'sommes faits'], 'avoir + Partizip <b>fait</b>'],
  ['Hier, Noah ___ au musée avec sa classe.', 'aller', 'est allé', ['a allé', 'est allée', 'a allée'], 'aller geht mit <b>être</b>; Noah ist ein Junge → <b>allé</b>'],
  ['Au printemps, les gens du village ___ les graines.', 'planter', 'ont planté', ['ont planter', 'sont plantés', 'ont plantés'], 'avoir + Partizip <b>planté</b>'],
  ['Tout à coup, le poisson ___ de l’eau.', 'sortir', 'est sorti', ['a sorti', 'est sortie', 'a sortit'], 'sortir geht mit <b>être</b>; le poisson → <b>sorti</b>'],
  ['Mes cousines ___ en vacances hier.', 'partir', 'sont parties', ['ont parti', 'sont partis', 'sont parti'], 'partir geht mit <b>être</b>; mes cousines = mehrere Mädchen → parti<b>es</b>'],
  ['J’___ mon bonnet à la piscine.', 'oublier', 'ai oublié', ['ai oublier', 'ai oubliée', 'suis oublié'], 'avoir + Partizip <b>oublié</b>'],
];
// [Satz, Grundform, richtig, andere Zeit, 'imp' | 'pc', Signal]
const IPC = [
  ['Il ___ froid et la neige tombait doucement.', 'faire', 'faisait', 'a fait', 'imp', 'Beschreibung der Kulisse (Wetter)'],
  ['Tout à coup, Elsa ___ une lumière bleue.', 'voir', 'a vu', 'voyait', 'pc', '<b>Tout à coup</b> → eine plötzliche Handlung'],
  ['Un soir d’hiver, Elsa ___ la vieille boîte.', 'ouvrir', 'a ouvert', 'ouvrait', 'pc', '<b>Un soir</b> → eine Handlung an einem bestimmten Moment'],
  ['Tous les soirs, Elsa ___ la forêt par sa fenêtre.', 'regarder', 'regardait', 'a regardé', 'imp', '<b>Tous les soirs</b> → eine Gewohnheit'],
  ['Au pied du rocher, il y ___ une grande forêt sombre.', 'avoir', 'avait', 'a eu', 'imp', 'Beschreibung der Kulisse'],
  ['En 1995, un agriculteur ___ une mosaïque.', 'découvrir', 'a découvert', 'découvrait', 'pc', '<b>En 1995</b> → ein Ereignis an einem genauen Zeitpunkt'],
  ['Autrefois, les enfants romains ___ aux osselets.', 'jouer', 'jouaient', 'ont joué', 'imp', '<b>Autrefois</b> → wie es früher immer war'],
  ['Hier, Ben ___ son bonnet à la piscine.', 'oublier', 'a oublié', 'oubliait', 'pc', '<b>Hier</b> → eine einmalige, abgeschlossene Handlung'],
  ['Il était une fois une jeune fille qui ___ très curieuse.', 'être', 'était', 'a été', 'imp', 'Beschreibung einer Person am Anfang der Geschichte'],
  ['Un jour, Noah ___ un petit chat dans le jardin.', 'trouver', 'a trouvé', 'trouvait', 'pc', '<b>Un jour</b> → eine einmalige Handlung'],
  ['Soudain, le hibou ___ : « Suis-moi ! »', 'dire', 'a dit', 'disait', 'pc', '<b>Soudain</b> → eine plötzliche Handlung'],
  ['Quand Elsa est sortie, il ___ très sombre dans la forêt.', 'faire', 'faisait', 'a fait', 'imp', 'Wie war es, als etwas passierte? → Kulisse'],
];
const ERK = [['Nous chantions souvent.', 'imparfait'], ['Je vais au lycée en bus.', 'présent'], ['Un agriculteur a découvert une mosaïque.', 'passé composé'], ['Le maître était sévère.', 'imparfait'],
  ['La classe a visité le musée.', 'passé composé'], ['Ils écrivaient avec de l’encre.', 'imparfait'], ['J’ai plusieurs professeurs.', 'présent'], ['Elsa est sortie du château.', 'passé composé'],
  ['Nous sommes en classe.', 'présent'], ['Elle a pris sa lanterne.', 'passé composé'], ['Il faisait très froid.', 'imparfait'], ['Les jeunes adoraient le jean.', 'imparfait'],
  ['Ils sont arrivés devant une grotte.', 'passé composé'], ['On porte des jeans larges.', 'présent'], ['J’ai oublié mon bonnet.', 'passé composé'], ['J’avais peur du noir.', 'imparfait']];
const ERK_W = { imparfait: 'Endung -ais, -ait, -ions, -iez, -aient → <b>imparfait</b>', 'passé composé': 'avoir oder être + Partizip (a découvert, est sortie) → <b>passé composé</b>', présent: 'eine Form von jetzt (ai, vais, sommes, porte) → <b>présent</b>' };
// Legenden: Anfang, Mitte, plötzliches Ereignis, Schluss
const LEG = [
  ['Il était une fois une jeune fille qui vivait dans un château.', 'Un soir, elle est sortie dans la forêt.', 'Tout à coup, elle a vu une lumière bleue.', 'Et depuis ce jour, personne n’a peur de la forêt.'],
  ['Il était une fois un très vieux pont sur la Sûre.', 'Un jour, un garçon a perdu sa clé dans l’eau.', 'Tout à coup, un poisson d’argent est sorti de l’eau.', 'Et depuis ce jour, les enfants disent bonjour à la rivière.'],
  ['Il y a très longtemps, un chevalier courageux habitait dans la vallée.', 'Un matin, il est entré dans une grotte sombre.', 'Soudain, il a trouvé une épée magique.', 'C’est pourquoi, aujourd’hui, on appelle cette grotte « la grotte de l’Épée ».'],
  ['Il était une fois un trésor caché dans la forêt.', 'Un soir d’été, deux enfants ont cherché le trésor.', 'Tout à coup, ils ont trouvé une vieille flûte en or.', 'Et depuis ce jour, on entend de la musique dans la forêt.'],
  ['Il était une fois un petit village au bord d’un lac.', 'Un matin, un vieux pêcheur est parti sur le lac.', 'Soudain, il a trouvé une bouteille dans son filet.', 'Et depuis ce jour, on appelle ce lac « le lac du Pêcheur ».'],
];
const C_PC = ['Mets les verbes au passé composé.', 'Setz die Verben ins Passé composé.'];
const C_IPC = ['Imparfait ou passé composé ? Choisis la bonne forme.', 'Imparfait oder Passé composé? Wähle die richtige Form.'];
const C_ERK = ['C’est quel temps ?', 'Welche Zeit ist das?'];
const C_LEG = ['Lis la légende. Mets les phrases dans l’ordre.', 'Lies die Legende. Bring die Sätze in die richtige Reihenfolge.'];
const E2 = {
  id: 'recit', t: 'Raconter au passé', sy: '📜', farbe: '#d98b5f', ex: 'Ex. 2', punkte: 8,
  imTest: [C_PC, C_IPC, C_LEG],
  regeln: [
    { t: 'Das Passé composé (Wiederholung)', kurz: '<b>avoir</b> + Partizip: il <b>a vu</b>, elle <b>a pris</b> · <b>être</b> bei aller, venir, arriver, partir, sortir …: elle <b>est sortie</b>, ils <b>sont arrivés</b>',
      html: () => lead('Mit dem <b>Passé composé</b> erzählst du, was <b>passiert ist</b>: avoir oder être + Partizip.') +
        schritte(['<b>avoir oder être?</b> aller, venir, arriver, partir, sortir, entrer, rester, tomber → <b>être</b>. Alle anderen → <b>avoir</b>.', '<b>Hilfsverb</b> passend zur Person: il a / il est · ils ont / ils sont.', '<b>Partizip:</b> -er → -é. Die besonderen stehen in der Tabelle. Mit être: elle + <b>e</b>, ils + <b>s</b>.']) +
        tabelle(['Grundform', 'Partizip', 'Beispiel'], [['trouver', 'trouv<b>é</b>', H('Il <b>a trouvé</b> un trésor.') + de('Er hat einen Schatz gefunden.')], ['voir', '<b>vu</b>', H('Elle <b>a vu</b> une lumière.') + de('Sie hat ein Licht gesehen.')], ['prendre', '<b>pris</b>', H('Elle <b>a pris</b> sa lanterne.')],
          ['ouvrir / découvrir', '<b>ouvert / découvert</b>', H('Un agriculteur <b>a découvert</b> une mosaïque.')], ['faire / dire', '<b>fait / dit</b>', H('« Suis-moi ! », <b>a dit</b> le hibou.')], ['sortir', '<b>sorti</b>', H('Elsa <b>est sortie</b>.') + de('Elsa ist hinausgegangen.')]]) +
        achtung('Nicht „il a prit“ oder „il a voit“: Das Partizip ist <b>pris</b>, <b>vu</b>, <b>dit</b>, <b>fait</b>.') +
        soTest(C_PC[0], C_PC[1], 'Un soir, Elsa ' + L + ' une lumière bleue. <small>(voir)</small>', 'Un soir, Elsa <b>a vu</b> une lumière bleue.'),
      aufgaben: ['pc', 'pc'] },
    { t: 'Imparfait oder Passé composé?', kurz: '<b>Imparfait</b> = Kulisse, Beschreibung, Gewohnheit (il faisait froid, tous les soirs) · <b>Passé composé</b> = Handlung (un soir, tout à coup, en 1995, hier)',
      html: () => lead('In einer Geschichte brauchst du beide Zeiten. Das <b>Imparfait</b> malt das Bild (wie war es?). Das <b>Passé composé</b> erzählt, was passiert ist.') +
        schritte(['<b>Such das Signalwort</b> im Satz.', '<b>tous les soirs, souvent, avant, autrefois</b> oder eine Beschreibung (Wetter, Aussehen) → <b>Imparfait</b>.', '<b>un soir, un jour, tout à coup, soudain, hier, en 1995</b> → <b>Passé composé</b>.']) +
        tabelle(['Imparfait – die Kulisse', 'Passé composé – die Handlung'], [
          [H('Il <b>faisait</b> froid.') + de('Es war kalt.'), H('Un soir, Elsa <b>a vu</b> une lumière.') + de('Eines Abends sah Elsa ein Licht.')],
          [H('Tous les soirs, elle <b>regardait</b> la forêt.') + de('Jeden Abend schaute sie in den Wald.'), H('Tout à coup, elle <b>est sortie</b>.') + de('Plötzlich ging sie hinaus.')]]) +
        achtung('Es gibt noch das <b>Präsens</b> (jetzt): je vais, nous sommes, on porte. Es hat keine Imparfait-Endung und kein avoir/être + Partizip.') +
        soTest(C_IPC[0], C_IPC[1], 'Tout à coup, Elsa ' + L + ' une lumière. <small>(voyait / a vu)</small>', 'Tout à coup, Elsa <b>a vu</b> une lumière.'),
      aufgaben: ['ipc', 'ipc', 'erkennen'] },
    { t: 'Eine Legende erzählen', kurz: 'Anfang: <b>Il était une fois</b> … · Handlung: <b>Un soir</b> … <b>Tout à coup</b> / <b>Soudain</b> … · Schluss: <b>Et depuis ce jour</b> … / <b>C’est pourquoi</b> …',
      html: () => lead('Eine <b>légende</b> ist eine erfundene Geschichte, oft mit Zauber. Sie hat immer dieselben vier Bausteine.') +
        schritte(['Such den <b>Anfang</b>: Il était une fois / Il y a très longtemps.', 'Dann die <b>Handlung</b>: Un soir / Un jour / Un matin.', 'Dann die <b>Überraschung</b>: Tout à coup / Soudain.', 'Zum Schluss das <b>Ende</b>: Et depuis ce jour / C’est pourquoi.']) +
        tabelle(['Teil', 'so beginnt der Satz'], [['Anfang', H('<b>Il était une fois</b> un château sur un rocher.') + de('Es war einmal …')], ['Handlung', H('<b>Un soir</b>, Elsa est sortie.') + de('Eines Abends …')], ['Überraschung', H('<b>Tout à coup</b>, elle a vu une lumière.') + de('Plötzlich …')],
          ['Schluss', H('<b>Et depuis ce jour</b>, personne n’a peur de la forêt.') + de('Und seit diesem Tag …')]]) +
        achtung('<b>Il était une fois</b> steht nur am <b>Anfang</b>. <b>Et depuis ce jour</b> / <b>C’est pourquoi</b> stehen am <b>Ende</b>.') +
        soTest(C_LEG[0], C_LEG[1], 'Tout à coup … · Il était une fois … · Et depuis ce jour … · Un soir …', 'Il était une fois … → Un soir … → Tout à coup … → Et depuis ce jour …'),
      aufgaben: ['legende', 'legende'] },
  ],
  karten: {
    pc: { t: 'Passé composé bilden', gen: (b) => {
      const [satz, inf, r, f, wie] = zufall(PC), warum = wie + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + inf + ')</small>', r, f, warum, { consigne: C_PC, hoerNach: voll(satz, r) });
      return TL('Setz <b>' + inf + '</b> ins Passé composé.', satz, r, warum, { consigne: C_PC, hoerNach: voll(satz, r) });
    } },
    ipc: { t: 'Imparfait oder Passé composé?', gen: (b) => {
      const [satz, inf, r, f, zeit, signal] = zufall(IPC), warum = signal + ' → <b>' + (zeit === 'imp' ? 'imparfait' : 'passé composé') + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + inf + ')</small>', r, [], warum, { optionen: mischen([r, f]), consigne: C_IPC, hoerNach: voll(satz, r) });
      return TL('Ergänze <b>' + inf + '</b>: Imparfait oder Passé composé?', satz, r, warum, { consigne: C_IPC, hoerNach: voll(satz, r) });
    } },
    erkennen: { t: 'Welche Zeit ist das?', gen: () => {
      const [s, r] = zufall(ERK);
      return W('<b>' + esc(s) + '</b>', r, [], ERK_W[r] + ': ' + esc(s), { optionen: ['imparfait', 'passé composé', 'présent'], consigne: C_ERK, hoer: s });
    } },
    legende: { t: 'Eine Legende ordnen', gen: (b) => {
      const g = zufall(LEG), warum = 'Anfang (<b>Il était une fois</b> …) → Handlung (<b>Un soir, Un jour</b> …) → plötzlich (<b>Tout à coup, Soudain</b> …) → Ende (<b>Et depuis ce jour, C’est pourquoi</b> …).<br>' + g.map(esc).join(' ');
      if (b < 2) {
        const art = zufall([[0, 'beginnt die Legende'], [2, 'passiert plötzlich etwas'], [3, 'endet die Legende']]);
        return W('In welchem Satz <b>' + art[1] + '</b>?', g[art[0]], [], warum, { optionen: mischen(g), consigne: C_LEG });
      }
      return K('Bring die Sätze der Legende in die richtige Reihenfolge.', g, [g.join(' ')], warum, { consigne: C_LEG });
    } },
  },
  test: () => [['pc', 1], ['pc', 1], ['ipc', 1], ['ipc', 1], ['ipc', 1], ['erkennen', 1], ['legende', 2]],
  spiel: { t: 'Zeiten-Blitz', sy: '📜', was: 'Kulisse oder Handlung? Tipp schnell: imparfait oder passé composé.', karten: ['ipc', 'erkennen', 'pc'] },
};

// ---------- Etappe 3: Impératif et règles ----------
// [Grundform, tu, vous, Rest, typischer Fehler tu, typischer Fehler vous, andere richtige tu-Form]
const IMPER = [
  ['essayer', 'Essaie', 'Essayez', 'les nouvelles saveurs !', 'Essaies', 'Essayé', ['Essaye']], ['prendre', 'Prends', 'Prenez', 'un sachet de fruits !', 'Prend', 'Prendez'],
  ['venir', 'Viens', 'Venez', 'au parc aquatique !', 'Vient', 'Viennez'], ['télécharger', 'Télécharge', 'Téléchargez', 'l’appli !', 'Télécharges', 'Téléchargé'],
  ['manger', 'Mange', 'Mangez', 'des fruits au goûter !', 'Manges', 'Mangé'], ['écouter', 'Écoute', 'Écoutez', 'bien les règles !', 'Écoutes', 'Écouté'],
  ['faire', 'Fais', 'Faites', 'du sport !', 'Fait', 'Faisez'], ['plonger', 'Plonge', 'Plongez', 'dans l’aventure !', 'Plonges', 'Plongé'],
  ['regarder', 'Regarde', 'Regardez', 'cette vieille poupée !', 'Regardes', 'Regardé'], ['aller', 'Va', 'Allez', 'au musée !', 'Vas', 'Allé'],
  ['parler', 'Parle', 'Parlez', 'doucement !', 'Parles', 'Parlé'], ['laisser', 'Laisse', 'Laissez', 'les sacs au vestiaire !', 'Laisses', 'Laissé'],
];
// [Slogan, Wort, Grundform, falsche]
const INF = [
  ['Croquez la nature !', 'Croquez', 'croquer', ['croquir', 'croquez', 'croqué']], ['Venez à quatre, payez trois !', 'Venez', 'venir', ['vener', 'venez', 'viendre']],
  ['Prenez un sachet !', 'Prenez', 'prendre', ['prener', 'prenir', 'prenez']], ['Révisez moins, apprenez mieux !', 'apprenez', 'apprendre', ['apprener', 'apprenir', 'apprenez']],
  ['Téléchargez-la gratuitement !', 'Téléchargez', 'télécharger', ['téléchargir', 'téléchargez', 'téléchargé']], ['Plongez dans l’aventure !', 'Plongez', 'plonger', ['plongir', 'plongez', 'plongé']],
  ['Faites du sport avec nous !', 'Faites', 'faire', ['faiter', 'faisir', 'faites']], ['Choisissez votre couleur !', 'Choisissez', 'choisir', ['choisisser', 'choisissez', 'choiser']],
  ['Découvrez nos nouveaux jeux !', 'Découvrez', 'découvrir', ['découvrer', 'découvrez', 'découvert']], ['Mettez votre casque !', 'Mettez', 'mettre', ['metter', 'mettir', 'mettez']],
  ['Buvez de l’eau !', 'Buvez', 'boire', ['buver', 'buvez', 'buvoir']], ['Essayez nos cinq saveurs !', 'Essayez', 'essayer', ['essayir', 'essayez', 'essayé']],
];
const PUBS = [
  { marque: 'Croq’Fruits', produit: 'des fruits secs en sachet', slogan: '« Croquez la nature ! »', prix: '1,50 € le sachet', public: 'les jeunes, pour le goûter' },
  { marque: 'Quizéo', produit: 'une appli pour réviser', slogan: '« Révisez moins, apprenez mieux ! »', prix: '2,99 € par mois', public: 'les élèves' },
  { marque: 'Les Bulles', produit: 'un parc aquatique', slogan: '« Plongez dans l’aventure ! »', prix: '15 € l’entrée', public: 'les familles et les groupes d’amis' },
  { marque: 'Rangetout', produit: 'un sac à dos avec dix poches', slogan: '« Rangez tout, trouvez tout ! »', prix: '29 €', public: 'les élèves qui perdent leurs affaires' },
  { marque: 'Pédalo', produit: 'un vélo pliant', slogan: '« Roulez partout, rangez-le partout ! »', prix: '199 €', public: 'les jeunes en ville' },
  { marque: 'Sonik', produit: 'des écouteurs sans fil', slogan: '« Écoutez la différence ! »', prix: '39 €', public: 'les jeunes qui aiment la musique' },
];
const PUB_F = [['Quel est le slogan ?', 'slogan', 'Der <b>slogan</b> ist der kurze Werbespruch, oft im Imperativ'], ['Quelle est la marque ?', 'marque', 'Die <b>marque</b> ist der Name des Produkts'],
  ['Quel est le produit ?', 'produit', 'Der <b>produit</b> ist das, was man kaufen kann'], ['Quel est le prix ?', 'prix', 'Der <b>prix</b> ist, was es kostet'], ['C’est pour qui ?', 'public', 'Der <b>public cible</b> sind die Leute, für die die Werbung gemacht ist']];
const INTER = [
  ['À la bibliothèque, ___ crier.', 'il est interdit de'], ['À la piscine, ___ prendre une douche avant la baignade.', 'il faut'], ['Au bord du bassin, ___ courir : le sol est glissant !', 'il est interdit de'],
  ['À vélo, ___ mettre un casque.', 'il faut'], ['Au musée, ___ toucher les objets.', 'il est interdit de'], ['Dans le bus scolaire, ___ rester assis.', 'il faut'],
  ['Dans la cour de l’école, ___ fumer.', 'il est interdit de'], ['Au musée, ___ laisser son sac à dos au vestiaire.', 'il faut'], ['Dans le petit bassin, ___ plonger.', 'il est interdit de'],
  ['Pour traverser la rue, ___ regarder à gauche et à droite.', 'il faut'],
];
const REGLE = [
  ['Il est interdit de courir autour du bassin.', 'courir autour du bassin', 'interdit'], ['Douche obligatoire avant la baignade.', 'prendre une douche avant la baignade', 'obligatoire'],
  ['Défense de manger au bord de l’eau.', 'manger au bord de l’eau', 'interdit'], ['Ne touchez pas les objets.', 'toucher les objets', 'interdit'],
  ['Casque obligatoire pour faire du vélo.', 'mettre un casque à vélo', 'obligatoire'], ['Photos autorisées, mais sans flash.', 'prendre des photos sans flash', 'permis'],
  ['Les chiens sont autorisés dans le parc.', 'venir au parc avec son chien', 'permis'], ['Photos et vidéos interdites.', 'filmer ses copains', 'interdit'],
  ['Les enfants de moins de 10 ans doivent venir avec un adulte.', 'venir avec un adulte quand on a huit ans', 'obligatoire'], ['Ne pas plonger dans le petit bassin.', 'plonger dans le petit bassin', 'interdit'],
  ['Vous pouvez laisser vos sacs au vestiaire.', 'laisser son sac au vestiaire', 'permis'],
];
const REGLE_W = { interdit: 'interdit, défense de, ne … pas → <b>interdit</b> (verboten)', obligatoire: 'obligatoire, il faut, doivent → <b>obligatoire</b> (Pflicht)', permis: 'autorisé, vous pouvez → <b>permis</b> (erlaubt)' };
// Verbot mit ne … pas: Grundform, Person, Wörter
const NEG = [
  ['toucher les objets', 'vous', ['Ne', 'touchez', 'pas', 'les objets']], ['courir autour du bassin', 'vous', ['Ne', 'courez', 'pas', 'autour du bassin']],
  ['manger n’importe quoi', 'tu', ['Ne', 'mange', 'pas', 'n’importe quoi']], ['crier dans le bus', 'vous', ['Ne', 'criez', 'pas', 'dans le bus']],
  ['plonger dans le petit bassin', 'tu', ['Ne', 'plonge', 'pas', 'dans le petit bassin']], ['parler trop fort', 'tu', ['Ne', 'parle', 'pas', 'trop fort']],
  ['oublier votre bonnet', 'vous', ['N’', 'oubliez', 'pas', 'votre bonnet']], ['jeter vos déchets par terre', 'vous', ['Ne', 'jetez', 'pas', 'vos déchets par terre']],
];
const negSatz = (w) => (w[0] + ' ' + w.slice(1).join(' ')).replace('’ ', '’') + ' !';
const C_IMPER = ['Écris l’impératif.', 'Schreib den Imperativ.'];
const C_INF = ['Les slogans sont à l’impératif. Trouve l’infinitif.', 'Die Slogans stehen im Imperativ. Finde die Grundform.'];
const C_PUB = ['Lis la publicité et réponds.', 'Lies die Werbung und antworte.'];
const C_INTER = ['Complète avec « il est interdit de » ou « il faut ».', 'Ergänze: il est interdit de (es ist verboten) oder il faut (man muss).'];
const C_REGLE = ['Lis la règle. C’est permis, interdit ou obligatoire ?', 'Lies die Regel. Ist es erlaubt, verboten oder Pflicht?'];
const C_NEG = ['Écris l’interdiction avec ne … pas.', 'Schreib das Verbot mit ne … pas.'];
const E3 = {
  id: 'regles', t: 'Impératif et règles', sy: '🚫', farbe: '#ff8a8a', ex: 'Ex. 3', punkte: 8,
  imTest: [C_IMPER, C_INF, C_INTER, C_NEG],
  regeln: [
    { t: 'Der Imperativ: Essaie ! Essayez !', kurz: 'tu: <b>Prends !</b> · <b>Mange !</b> (-er-Verben ohne s) · vous: <b>Prenez !</b> · <b>Mangez !</b> – ohne Subjekt',
      html: () => lead('Mit dem <b>Imperativ</b> forderst du jemanden auf: in der Werbung, in Regeln, bei Tipps.') +
        schritte(['<b>Wen sprichst du an?</b> Einen Freund → tu-Form · mehrere oder einen Erwachsenen → vous-Form.', '<b>Präsens-Form</b> nehmen: tu prends · vous prenez.', '<b>Subjekt weglassen:</b> Prends ! Prenez ! Bei -er-Verben fällt bei tu das <b>s</b> weg: Mange !']) +
        tabelle(['Grundform', 'tu', 'vous'], [['essayer', 'Essai<b>e</b> !', 'Essay<b>ez</b> !'], ['manger', 'Mang<b>e</b> !', 'Mang<b>ez</b> !'], ['prendre', 'Prend<b>s</b> !', 'Pren<b>ez</b> !'],
          ['venir', 'Vien<b>s</b> !', 'Ven<b>ez</b> !'], ['faire', 'Fai<b>s</b> !', '<b>Faites</b> !'], ['aller', '<b>Va</b> !', '<b>Allez</b> !']]) +
        bspDe([['<b>Essayez</b> nos cinq saveurs !', 'Probieren Sie unsere fünf Sorten!'], ['<b>Prends</b> un sachet de Croq’Fruits !', 'Nimm eine Tüte Croq’Fruits!']]) +
        achtung('Bei <b>-er-Verben</b> (und bei aller) hat die tu-Form <b>kein s</b>: Mange ! Écoute ! Va ! – nicht „Manges !“. Und: <b>Faites</b> ! (nicht „Faisez“).') +
        soTest(C_IMPER[0], C_IMPER[1], L + ' un sachet de fruits ! <small>(prendre, vous)</small>', '<b>Prenez</b> un sachet de fruits !'),
      aufgaben: ['imperatif', 'imperatif'] },
    { t: 'Werbung lesen: Slogan und Grundform', kurz: 'le <b>produit</b> · la <b>marque</b> · le <b>slogan</b> · le <b>public cible</b> · Croqu<b>ez</b> → croqu<b>er</b>, Ven<b>ez</b> → <b>venir</b>, Pren<b>ez</b> → <b>prendre</b>',
      html: () => lead('Eine Werbung hat immer dieselben Teile. Der <b>Slogan</b> steht fast immer im Imperativ.') +
        tabelle(['Wort', 'auf Deutsch', 'Beispiel'], [['le produit', 'das Produkt', 'des fruits secs'], ['la marque', 'die Marke', 'Croq’Fruits'], ['le slogan', 'der Werbespruch', H('« Croquez la nature ! »')], ['le prix', 'der Preis', '1,50 €'], ['le public cible', 'die Zielgruppe', 'les jeunes']]) +
        schritte(['<b>Imperativ finden</b> (endet meist auf -ez): Croqu<b>ez</b>.', '<b>-ez weg, -er dazu:</b> croqu<b>er</b>, essay<b>er</b>.', '<b>Besondere Verben</b> auswendig: ven<b>ez</b> → venir · pren<b>ez</b> → prendre · faites → faire · buv<b>ez</b> → boire · choisiss<b>ez</b> → choisir · mett<b>ez</b> → mettre · découvr<b>ez</b> → découvrir.']) +
        achtung('Nicht „vener“ oder „prener“: Diese Verben enden nicht auf -er. Lern sie als Paar: Prenez – prendre.') +
        soTest(C_INF[0], C_INF[1], '« <b>Prenez</b> un sachet ! »', 'prendre'),
      aufgaben: ['infinitif', 'pub'] },
    { t: 'Verboten, Pflicht, erlaubt', kurz: '<b>Il est interdit de</b> + Grundform · <b>Défense de</b> … = verboten · <b>Il faut</b> + Grundform · <b>obligatoire</b> = Pflicht · <b>autorisé / permis</b> = erlaubt',
      html: () => lead('Auf Schildern und in Regeln (le règlement) liest du immer wieder diese Ausdrücke.') +
        schritte(['<b>Such das Signalwort:</b> interdit, défense de, ne … pas → <b>verboten</b>.', 'obligatoire, il faut, doivent → <b>Pflicht</b>.', 'autorisé, permis, vous pouvez → <b>erlaubt</b>.']) +
        tabelle(['verboten', 'Pflicht', 'erlaubt'], [[H('<b>Il est interdit de</b> courir.') + de('Rennen ist verboten.'), H('<b>Il faut</b> prendre une douche.') + de('Man muss duschen.'), H('C’est <b>autorisé</b>.') + de('Das ist erlaubt.')], [H('<b>Défense de</b> manger.'), H('Douche <b>obligatoire</b>.'), H('C’est <b>permis</b>.')], [H('Photos <b>interdites</b>.'), H('Tu <b>dois</b> venir avec un adulte.'), H('Vous <b>pouvez</b> laisser vos sacs ici.')]]) +
        achtung('<b>il est interdit de</b> + Grundform – das <b>de</b> nicht vergessen! Aber <b>il faut</b> + Grundform – <b>ohne</b> de: Il faut prendre une douche.') +
        soTest(C_INTER[0], C_INTER[1], 'À la bibliothèque, ' + L + ' crier.', 'À la bibliothèque, <b>il est interdit de</b> crier.'),
      aufgaben: ['interdire', 'regle', 'regle'] },
    { t: 'Verbieten mit ne … pas', kurz: '<b>Ne</b> + Imperativ + <b>pas</b>: <b>Ne</b> touchez <b>pas</b> les objets ! · <b>N’</b>oubliez <b>pas</b> … !',
      html: () => lead('Ein Verbot im Imperativ hat zwei Teile: <b>ne</b> vor dem Verb und <b>pas</b> direkt danach.') +
        schritte(['<b>Imperativ bilden</b> (tu oder vous): touchez.', '<b>Ne</b> davor, <b>pas</b> direkt dahinter: <b>Ne</b> touchez <b>pas</b>.', 'Der Rest kommt <b>nach</b> pas: … les objets !']) +
        bspDe([['<b>Ne</b> touchez <b>pas</b> les objets !', 'Fassen Sie die Gegenstände nicht an!'], ['<b>Ne</b> mange <b>pas</b> n’importe quoi !', 'Iss nicht irgendetwas!'], ['<b>N’</b>oubliez <b>pas</b> votre bonnet !', 'Vergessen Sie Ihre Mütze nicht!']]) +
        achtung('Vor einem Vokal wird ne zu <b>n’</b>: N’oubliez pas … · Nicht „Ne pas touchez“ – ne und pas stehen <b>um</b> das Verb herum.') +
        soTest(C_NEG[0], C_NEG[1], 'toucher les objets (vous)', '<b>Ne touchez pas</b> les objets !'),
      aufgaben: ['negImp', 'negImp'] },
  ],
  karten: {
    imperatif: { t: 'Imperativ: tu und vous', gen: (b) => {
      const [inf, tu, vous, rest, ftu, fvous, alt] = zufall(IMPER), p = zufall(['tu', 'vous']), r = p === 'tu' ? tu : vous, satz = '___ ' + rest;
      const er = /er$/.test(inf), warum = p === 'tu' ? 'Imperativ mit <b>tu</b>: die tu-Form ohne „tu“' + (er ? ', bei -er-Verben ohne s' : '') + ' → ' + fett(satz, r) : 'Imperativ mit <b>vous</b>: die vous-Form ohne „vous“ → ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + inf + ', ' + p + ')</small>', r, p === 'tu' ? [ftu, vous, fvous] : [fvous, tu, ftu], warum, { consigne: C_IMPER, hoerNach: voll(satz, r) });
      return TL('Schreib den Imperativ von <b>' + inf + '</b> (' + p + ').', satz, [r].concat(p === 'tu' && alt ? alt : []), warum, { consigne: C_IMPER, hoerNach: voll(satz, r) });
    } },
    infinitif: { t: 'Slogan: die Grundform', gen: (b) => {
      const [slogan, wort, r, f] = zufall(INF), frage = '« ' + esc(slogan).replace(wort, '<b>' + wort + '</b>') + ' »<br>Welche Grundform steckt in <b>' + wort + '</b>?';
      const warum = '<b>' + wort + '</b> → ' + (/er$/.test(r) ? '-ez weg, -er dazu → ' : 'unregelmäßig → ') + '<b>' + r + '</b>';
      if (b < 2) return W(frage, r, f, warum, { consigne: C_INF, hoer: slogan });
      return T(frage, r, warum, { consigne: C_INF, hoer: slogan });
    } },
    pub: { t: 'Eine Werbung verstehen', gen: () => {
      const p = zufall(PUBS), [f, feld, erkl] = zufall(PUB_F), feldText = (k) => (k === 'produit' ? gross(p.produit) : k === 'public' ? 'Pour ' + p.public : k === 'prix' ? p.prix : p[k]);
      const text = textKasten(p.marque, [gross(p.produit) + '.', p.slogan, 'Prix : ' + p.prix + '.', 'Pour ' + p.public + '.']);
      return W('<b>' + f + '</b>', feldText(feld), [], erkl + ': <b>' + esc(feldText(feld)) + '</b>', { optionen: mischen(mischen(['marque', 'produit', 'slogan', 'prix', 'public'].filter((k) => k !== feld)).slice(0, 3).concat(feld).map(feldText)), text, consigne: C_PUB });
    } },
    interdire: { t: 'il est interdit de / il faut', gen: (b) => {
      const [satz, r] = zufall(INTER), warum = (r === 'il faut' ? 'Das ist eine Pflicht → <b>il faut</b> + Grundform (ohne de)' : 'Das ist verboten → <b>il est interdit de</b> + Grundform') + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [], warum, { optionen: mischen(['il est interdit de', 'il faut', 'il est interdit', 'il faut de']), consigne: C_INTER, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>il est interdit de</b> oder <b>il faut</b>.', satz, r, warum, { consigne: C_INTER, hoerNach: voll(satz, r) });
    } },
    regle: { t: 'Erlaubt, verboten, Pflicht?', gen: () => {
      const [regel, tun, r] = zufall(REGLE);
      return W('<b>« ' + esc(regel) + ' »</b><br>' + esc(gross(tun)) + ', c’est …', r, [], REGLE_W[r] + '.', { optionen: ['permis', 'interdit', 'obligatoire'], consigne: C_REGLE, hoer: regel });
    } },
    negImp: { t: 'Verbot: Ne … pas !', gen: (b) => {
      const [inf, p, w] = zufall(NEG), r = negSatz(w), frage = 'Verbiete: <b>' + esc(inf) + '</b> (' + p + ')';
      const warum = '<b>ne</b> vor das Verb, <b>pas</b> direkt danach: <b>' + esc(r) + '</b>';
      if (b === 0) {
        const f = [(gross(w[1]) + ' ' + w[0].replace('’', 'e').toLowerCase() + ' pas ' + w[3] + ' !'), 'Ne pas ' + w[1] + ' ' + w[3] + ' !', negSatz([w[0], w[1], w[3], 'pas'])];
        return W(frage, r, f, warum, { consigne: C_NEG, hoerNach: r });
      }
      if (b === 1) return K(frage + '<br><small>Bau das Verbot.</small>', w, [w.join(' ')], warum, { consigne: C_NEG, hoerNach: r });
      return T(frage, [r, r.replace(' !', '')], warum, { breit: true, consigne: C_NEG, hoerNach: r });
    } },
  },
  test: () => [['imperatif', 1], ['imperatif', 1], ['infinitif', 1], ['interdire', 1], ['interdire', 1], ['regle', 1], ['negImp', 2]],
  spiel: { t: 'Schilder-Blitz', sy: '🚫', was: 'Erlaubt, verboten oder Pflicht? Imperativ mit oder ohne s? Tipp schnell.', karten: ['regle', 'imperatif', 'interdire'] },
};

// ---------- Etappe 4: Les pronoms le, la, les, lui, leur ----------
// [Satz, Satz mit Lücke, Pronomen, ersetztes Wort, Erklärung]
const COD = [
  ['Il explique les règles.', 'Il ___ explique.', 'les', 'les règles', 'Plural'], ['Je regarde la mosaïque.', 'Je ___ regarde.', 'la', 'la mosaïque', 'weiblich'],
  ['Mia porte le jean de sa mère.', 'Mia ___ porte.', 'le', 'le jean', 'männlich'], ['Nous visitons le château.', 'Nous ___ visitons.', 'le', 'le château', 'männlich'],
  ['Les jeunes adoraient le jean.', 'Les jeunes ___ adoraient.', 'l’', 'le jean', 'vor Vokal'], ['J’aime cette chanson.', 'Je ___ aime.', 'l’', 'cette chanson', 'vor Vokal'],
  ['Noah écoute ses grands-parents.', 'Noah ___ écoute.', 'les', 'ses grands-parents', 'Plural'], ['Ben met son bonnet.', 'Ben ___ met.', 'le', 'son bonnet', 'männlich'],
  ['Tu prends la lanterne ?', 'Tu ___ prends ?', 'la', 'la lanterne', 'weiblich'], ['Je télécharge l’appli.', 'Je ___ télécharge.', 'la', 'l’appli', 'weiblich (une appli)'],
  ['Nous invitons nos amis.', 'Nous ___ invitons.', 'les', 'nos amis', 'Plural'], ['On peut voir la mosaïque au musée.', 'On peut ___ voir au musée.', 'la', 'la mosaïque', 'weiblich – vor der Grundform'],
];
const COI = [
  ['Il parle aux élèves.', 'Il ___ parle.', 'leur', 'aux élèves', 'Plural'], ['Il prête un bonnet à Ben.', 'Il ___ prête un bonnet.', 'lui', 'à Ben', 'eine Person'],
  ['Noah pose des questions à sa grand-mère.', 'Noah ___ pose des questions.', 'lui', 'à sa grand-mère', 'eine Person'], ['Le guide montre une poupée aux enfants.', 'Le guide ___ montre une poupée.', 'leur', 'aux enfants', 'Plural'],
  ['Chloé répond à Sami.', 'Chloé ___ répond.', 'lui', 'à Sami', 'eine Person'], ['Je téléphone à mes grands-parents.', 'Je ___ téléphone.', 'leur', 'à mes grands-parents', 'Plural'],
  ['Le maître-nageur dit bonjour aux élèves.', 'Le maître-nageur ___ dit bonjour.', 'leur', 'aux élèves', 'Plural'], ['Léa propose son aide à Chloé.', 'Léa ___ propose son aide.', 'lui', 'à Chloé', 'eine Person'],
  ['Tu donnes le gâteau à Madame Weber ?', 'Tu ___ donnes le gâteau ?', 'lui', 'à Madame Weber', 'eine Person'], ['Nous envoyons une invitation à nos copains.', 'Nous ___ envoyons une invitation.', 'leur', 'à nos copains', 'Plural'],
];
const PRON = ['le', 'la', 'l’', 'les', 'lui', 'leur'];
// Sätze bauen: a = Satz mit [ersetztem Teil], k = Wörter der Lösung, x = falsche Kachel, f = falsche Sätze, r = Lösung (falls nicht k)
const PSATZ = [
  { a: 'Il explique [les règles].', k: ['Il', 'les', 'explique'], x: 'leur', f: ['Il explique les.', 'Les il explique.'] },
  { a: 'Il prête un bonnet [à Ben].', k: ['Il', 'lui', 'prête', 'un bonnet'], x: 'le', f: ['Il prête lui un bonnet.', 'Il prête un bonnet lui.'] },
  { a: 'Je téléphone [à mes grands-parents].', k: ['Je', 'leur', 'téléphone'], x: 'les', f: ['Je téléphone leur.', 'Je téléphone à leur.'] },
  { a: 'Tu as oublié [ton bonnet] ? – Oui, …', k: ['Oui,', 'je', 'l’', 'ai', 'oublié'], x: 'lui', f: ['Oui, j’ai l’oublié.', 'Oui, j’ai oublié le.'], alt: ['Je l’ai oublié.'] },
  { a: 'Nous regardons [la mosaïque].', k: ['Nous', 'la', 'regardons'], x: 'lui', f: ['Nous regardons la.', 'Nous lui regardons.'] },
  { a: 'Chloé répond [à Sami].', k: ['Chloé', 'lui', 'répond'], x: 'le', f: ['Chloé répond lui.', 'Chloé répond à lui.'] },
  { a: 'Le guide montre la poupée [aux élèves].', k: ['Le guide', 'leur', 'montre', 'la poupée'], x: 'les', f: ['Le guide montre leur la poupée.', 'Le guide montre la poupée leur.'] },
  { a: 'J’ai trouvé [le trésor].', k: ['Je', 'l’', 'ai', 'trouvé'], x: 'lui', f: ['J’ai le trouvé.', 'J’ai trouvé le.'] },
];
const psR = (s) => s.k.join(' ').replace(/’ /g, '’') + '.';
const C_COD = ['Remplace le mot souligné par le, la, l’ ou les.', 'Ersetze das unterstrichene Wort durch le, la, l’ oder les.'];
const C_COI = ['Remplace le mot souligné par lui ou leur.', 'Ersetze das unterstrichene Wort durch lui oder leur.'];
const C_MIX = ['Remplace par le, la, l’, les, lui ou leur.', 'Ersetze durch le, la, l’, les, lui oder leur.'];
const C_PS = ['Récris la phrase avec un pronom.', 'Schreib den Satz neu – mit einem Pronomen.'];
// thema 'einfach' (① Lernen, Regel 1): ohne Sätze mit Verb + Grundform (On peut la voir) – das kommt erst in Regel 3
const pronAufgabe = (pool, c, alle) => (b, thema) => {
  const [orig, satz, r, wort, wie] = thema === 'einfach' ? zufall(pool.filter((x) => !/ peut /.test(x[1]))) : zufall(pool), coi = r === 'lui' || r === 'leur';
  const frage = U(orig.replace(wort, '[' + wort + ']')) + '<br>→ ' + lueckeSatz(satz);
  const warum = '<b>' + esc(wort) + '</b> = ' + (coi ? '<b>à</b> + Person' : 'direktes Objekt (ohne à)') + ', ' + wie + ' → <b>' + r + '</b>: ' + fett(satz, r).replace('’</b> ', '’</b>');
  if (b < 2) return W(frage, r, alle ? PRON : coi ? ['lui', 'leur', 'les', 'leurs', 'le'] : ['le', 'la', 'l’', 'les', 'lui'], warum, { consigne: c, hoerNach: voll(satz, r).replace('’ ', '’') });
  return TL('Ersetze <b>' + esc(wort) + '</b> durch ein Pronomen: ' + U(orig.replace(wort, '[' + wort + ']')), satz, r, warum, { consigne: c, hoerNach: voll(satz, r).replace('’ ', '’') });
};
const E4 = {
  id: 'pronoms', t: 'Les pronoms le, la, lui, leur', sy: '🔁', farbe: '#7dd3fc', ex: 'Ex. 4', punkte: 8,
  imTest: [C_COD, C_COI, C_PS],
  regeln: [
    { t: 'le, la, l’, les – ohne à', kurz: 'Direktes Objekt (ohne à): <b>le</b> (m) · <b>la</b> (f) · <b>l’</b> (vor Vokal) · <b>les</b> (Plural): Il explique les règles → Il <b>les</b> explique.',
      html: () => lead('Ein <b>Pronomen</b> ersetzt ein Nomen, damit du es nicht wiederholen musst. Steht das Nomen <b>direkt</b> nach dem Verb (ohne à), nimmst du <b>le, la, l’</b> oder <b>les</b>.') +
        schritte(['<b>Schau auf das unterstrichene Wort:</b> le / un / mon … → <b>le</b> · la / une / ma … → <b>la</b> · les / mes / nos … → <b>les</b>.', '<b>Beginnt das Verb mit einem Vokal?</b> Dann le/la → <b>l’</b> (je l’aime).', '<b>Pronomen vor das Verb</b> stellen.']) +
        tabelle(['Nomen', 'Pronomen', 'Beispiel'], [['le jean (m)', '<b>le</b>', H('Mia <b>le</b> porte.') + de('Mia trägt sie.')], ['la mosaïque (f)', '<b>la</b>', H('Je <b>la</b> regarde.') + de('Ich schaue es an.')], ['vor Vokal', '<b>l’</b>', H('Je <b>l’</b>aime.') + de('Ich mag es.')], ['les règles (Plural)', '<b>les</b>', H('Il <b>les</b> explique.') + de('Er erklärt sie.')]]) +
        achtung('Das Pronomen steht <b>vor</b> dem Verb: Il <b>les</b> explique – nicht „Il explique les“. Das Geschlecht ist das französische: le jean → <b>le</b> (auch wenn es auf Deutsch „die Jeans“ ist).') +
        soTest(C_COD[0], C_COD[1], 'Il explique <u>les règles</u>. → Il ' + L + ' explique.', 'Il <b>les</b> explique.'),
      aufgaben: ['cod@einfach', 'cod@einfach'] },
    { t: 'lui, leur – mit à', kurz: '<b>à</b> + Person → <b>lui</b> (eine Person) · <b>leur</b> (mehrere): Il parle aux élèves → Il <b>leur</b> parle.',
      html: () => lead('Steht vor der Person ein <b>à</b> (parler à, répondre à, téléphoner à, donner à, prêter à …), nimmst du <b>lui</b> oder <b>leur</b>.') +
        schritte(['<b>Steht à (au, aux) vor der Person?</b> Dann lui oder leur.', '<b>Eine Person</b> (à Ben, à sa grand-mère) → <b>lui</b> · <b>mehrere</b> (aux élèves, à mes parents) → <b>leur</b>.']) +
        tabelle(['mit à', 'Pronomen', 'Beispiel'], [['à Ben, à sa grand-mère', '<b>lui</b>', H('Il <b>lui</b> prête un bonnet.') + de('Er leiht ihm eine Mütze.')], ['aux élèves, à mes parents', '<b>leur</b>', H('Il <b>leur</b> parle.') + de('Er spricht mit ihnen.')]]) +
        achtung('<b>lui</b> gilt für einen Jungen <b>und</b> für ein Mädchen. <b>leur</b> als Pronomen hat <b>nie</b> ein s – nicht „leurs“.') +
        soTest(C_COI[0], C_COI[1], 'Il prête un bonnet <u>à Ben</u>. → Il ' + L + ' prête un bonnet.', 'Il <b>lui</b> prête un bonnet.'),
      aufgaben: ['coi', 'coi'] },
    { t: 'Wo steht das Pronomen?', kurz: 'Das Pronomen steht <b>vor</b> dem Verb: Je <b>l’</b>ai oublié. · On peut <b>la</b> voir. · Chloé <b>lui</b> répond.',
      html: () => lead('Das Pronomen steht immer direkt <b>vor</b> dem Verb, zu dem es gehört.') +
        schritte(['<b>Pronomen wählen</b> (Regel 1 und 2).', '<b>Unterstrichenes Wort streichen.</b>', '<b>Pronomen vor das Verb:</b> im Passé composé vor avoir · bei pouvoir + Grundform vor die Grundform.']) +
        tabelle(['Satz', 'mit Pronomen'], [['Chloé répond à Sami.', H('Chloé <b>lui</b> répond.') + de('Chloé antwortet ihm.')], ['J’ai oublié mon bonnet. <small>(Passé composé)</small>', H('Je <b>l’</b>ai oublié.') + de('Ich habe sie vergessen. (vor avoir)')], ['On peut voir la mosaïque. <small>(+ Grundform)</small>', H('On peut <b>la</b> voir.') + de('Man kann es sehen. (vor der Grundform)')]]) +
        achtung('Im Passé composé: vor <b>avoir</b>, nicht vor dem Partizip: Je <b>l’</b>ai oublié – nicht „J’ai l’oublié“.') +
        soTest(C_PS[0], C_PS[1], 'Tu as oublié <u>ton bonnet</u> ? – Oui, …', 'Oui, <b>je l’ai oublié</b>.'),
      aufgaben: ['satz', 'satz'] },
    { t: 'Direkt oder mit à?', kurz: 'Ohne à → <b>le, la, l’, les</b> · mit <b>à</b> + Person → <b>lui, leur</b>',
      html: () => lead('Schau zuerst, ob vor dem Nomen ein <b>à</b> steht. Dann weißt du, welches Pronomen passt.') +
        schritte(['<b>Steht ein à davor?</b> (à Ben, aux élèves) → <b>lui</b> / <b>leur</b>.', '<b>Kein à?</b> (les règles, la mosaïque) → <b>le / la / l’ / les</b>.']) +
        bspDe([['Il explique <b>les règles</b>. → Il <b>les</b> explique.', 'Er erklärt sie.'], ['Il parle <b>aux élèves</b>. → Il <b>leur</b> parle.', 'Er spricht mit ihnen.']]) +
        achtung('<b>les</b> und <b>leur</b> klingen ähnlich. les = die Sachen/Leute (ohne à) · leur = ihnen (mit à).') +
        soTest(C_MIX[0], C_MIX[1], 'Je téléphone <u>à mes grands-parents</u>. → Je ' + L + ' téléphone.', 'Je <b>leur</b> téléphone.'),
      aufgaben: ['mix', 'mix'] },
  ],
  karten: {
    cod: { t: 'le, la, l’, les', gen: pronAufgabe(COD, C_COD, false) },
    coi: { t: 'lui oder leur', gen: pronAufgabe(COI, C_COI, false) },
    mix: { t: 'Welches Pronomen passt?', gen: (b) => pronAufgabe(Math.random() < 0.5 ? COD : COI, C_MIX, true)(b) },
    satz: { t: 'Sätze mit Pronomen', gen: (b) => {
      const s = zufall(PSATZ), r = psR(s), frage = 'Ersetze das unterstrichene Wort: ' + U(s.a);
      const warum = 'Das Pronomen steht <b>vor</b> dem Verb' + (s.k.includes('ai') ? ' (im Passé composé vor avoir)' : '') + ': <b>' + esc(r) + '</b>';
      if (b === 0) return W(frage + '<br><small>Welcher Satz ist richtig?</small>', r, s.f, warum, { consigne: C_PS, hoerNach: r });
      if (b === 1) return { typ: 'kacheln', frage: frage + '<br><small>Bau den Satz. Eine Kachel bleibt übrig.</small>', kacheln: mischen([...s.k, s.x]), folge: s.k, loesungen: [s.k.join(' ')], warum, consigne: C_PS, hoerNach: r };
      return T(frage, [r].concat(s.alt || []), warum, { breit: true, aehnlich: 0.9, muster: r, consigne: C_PS, hoerNach: r });
    } },
  },
  test: () => [['cod', 1], ['cod', 1], ['coi', 1], ['coi', 1], ['mix', 1], ['mix', 1], ['satz', 2]],
  spiel: { t: 'Pronomen-Blitz', sy: '🔁', was: 'le, la, les, lui oder leur? Tipp schnell das richtige Pronomen.', karten: ['cod', 'coi', 'mix'] },
};

// ---------- Etappe 5: Objets et invitations ----------
const MATIERE = [
  ['Une fenêtre est ___.', 'en verre', ['en tissu', 'en papier', 'en caoutchouc'], 'Glas'], ['Un tee-shirt est ___.', 'en tissu', ['en verre', 'en métal', 'en bois'], 'Stoff'],
  ['Une clé est ___.', 'en métal', ['en papier', 'en tissu', 'en verre'], 'Metall'], ['Un cahier est ___.', 'en papier', ['en verre', 'en métal', 'en caoutchouc'], 'Papier'],
  ['Une gomme est ___.', 'en caoutchouc', ['en verre', 'en métal', 'en papier'], 'Gummi'], ['Un crayon est ___, avec une mine noire à l’intérieur.', 'en bois', ['en verre', 'en tissu', 'en papier'], 'Holz'],
  ['La machine à écrire était lourde : elle était ___.', 'en métal', ['en papier', 'en tissu', 'en caoutchouc'], 'Metall'], ['La disquette était carrée et ___.', 'en plastique', ['en verre', 'en tissu', 'en papier'], 'Plastik'],
  ['Cette vieille table vient d’un arbre de notre forêt : elle est ___.', 'en bois', ['en verre', 'en papier', 'en tissu'], 'Holz'],
];
const FEM = { rond: 'ronde', carré: 'carrée', rectangulaire: 'rectangulaire', long: 'longue', lourd: 'lourde', léger: 'légère', noir: 'noire', blanc: 'blanche' };
// [Nomen, Adjektiv (m), Genus/Zahl]
const ACC = [['une table', 'rond', 'f'], ['une boîte', 'carré', 'f'], ['un écran', 'rectangulaire', 'm'], ['des crayons', 'long', 'mpl'], ['une règle', 'long', 'f'], ['des disquettes', 'carré', 'fpl'],
  ['une valise', 'lourd', 'f'], ['une veste', 'léger', 'f'], ['des assiettes', 'rond', 'fpl'], ['une casquette', 'noir', 'f'], ['des tables', 'rectangulaire', 'fpl'], ['des sacs', 'lourd', 'mpl'], ['une gomme', 'blanc', 'f']];
const accForm = (adj, g) => (g === 'm' ? adj : g === 'mpl' ? adj + 's' : g === 'f' ? FEM[adj] : FEM[adj] + 's');
const ACC_W = { m: 'männlich, Singular → keine Endung', f: 'weiblich → <b>+e</b>', mpl: 'männlich, Plural → <b>+s</b>', fpl: 'weiblich, Plural → <b>+es</b>' };
const DEVIN = [
  ['C’est petit, souvent rectangulaire, en caoutchouc. Ça sert à effacer.', 'une gomme'], ['C’est long et fin, en bois, avec une mine noire. Ça sert à écrire ou à dessiner.', 'un crayon'],
  ['C’est en plastique, rond, avec de la mousse à l’intérieur. On le met sur la tête à vélo. Ça sert à protéger.', 'un casque'],
  ['C’est rectangulaire et plat, en plastique et en verre. Ça sert à téléphoner et à prendre des photos.', 'un portable'],
  ['C’était carré, en plastique. Ça servait à garder des documents d’ordinateur.', 'une disquette'],
  ['C’était en métal et assez lourd. Ça servait à écrire des lettres. Il fallait taper fort sur les touches.', 'une machine à écrire'],
  ['C’est petit, en métal. Ça sert à ouvrir une porte.', 'une clé'], ['C’est en tissu. On le porte sur le dos. Ça sert à transporter ses affaires.', 'un sac à dos'],
  ['C’est long et plat, en plastique ou en bois, avec des centimètres. Ça sert à tracer des lignes.', 'une règle'],
];
const ACCEPTE = ['Avec plaisir ! Je viens.', 'Super, je viens !', 'C’est d’accord, à samedi !', 'Merci pour l’invitation, j’accepte avec plaisir !', 'Bonne idée, j’arrive à 18 h !'];
const REFUSE = ['Désolé, je ne peux pas : je suis malade.', 'Malheureusement, je ne peux pas venir samedi.', 'Je n’ai pas le temps, désolée.', 'Désolée, j’ai un match de basket ce jour-là.', 'Dommage, je pars chez ma tante ce week-end.'];
const DEPLACE = ['On peut déplacer le rendez-vous à 18 h ? Ça te va ?', 'À 15 h, je ne peux pas. On peut se voir à 17 h ?', 'Samedi, c’est difficile. On peut le déplacer à dimanche ?'];
// [Satz, richtig, Optionen, Erklärung]
const CONN = [
  ['Je ne peux pas samedi. ___, dimanche, je suis libre.', 'Par contre', ['Par contre', 'En plus'], 'Gegensatz (nicht samedi – aber dimanche)'],
  ['La soirée est super. ___, l’entrée coûte seulement 3 € !', 'En plus', ['Par contre', 'En plus'], 'noch ein Vorteil dazu'],
  ['Avant, j’étais plus libre. ___, j’avais moins d’amis.', 'Par contre', ['Par contre', 'En plus'], 'Gegensatz (Vorteil – Nachteil)'],
  ['Il y a de la musique et un quiz. ___, il y a des crêpes !', 'En plus', ['Par contre', 'En plus'], 'noch etwas Gutes dazu'],
  ['Ce jean est très joli. ___, il coûte trop cher.', 'Par contre', ['Par contre', 'En plus'], 'Gegensatz (schön – aber zu teuer)'],
  ['Le parc aquatique est génial. ___, il est ouvert tous les jours !', 'En plus', ['Par contre', 'En plus'], 'noch ein Vorteil dazu'],
  ['Léa ne peut pas venir samedi. ___, elle peut aider vendredi.', 'Par contre', ['Par contre', 'En plus'], 'Gegensatz (nicht samedi – aber vendredi)'],
  ['J’ai une veste fluo ___ un bonnet des années 80.', 'et aussi', ['et aussi', 'par contre', 'en plus'], 'mitten im Satz zwei Dinge verbinden'],
  ['Je joue de la guitare ___ du piano.', 'et aussi', ['et aussi', 'par contre', 'en plus'], 'mitten im Satz zwei Dinge verbinden'],
];
const C_MAT = ['Complète avec la matière : en bois, en métal, en verre …', 'Ergänze das Material: en bois, en métal, en verre …'];
const C_ACC = ['Accorde l’adjectif.', 'Gleiche das Adjektiv an.'];
const C_DEV = ['Lis la devinette. Qu’est-ce que c’est ?', 'Lies das Rätsel. Was ist das?'];
const C_REP = ['Lis les réponses à l’invitation.', 'Lies die Antworten auf die Einladung.'];
const C_CONN = ['Complète avec par contre, en plus ou et aussi.', 'Ergänze: par contre (dagegen), en plus (außerdem) oder et aussi (und auch).'];
const E5 = {
  id: 'objets', t: 'Objets et invitations', sy: '🔍', farbe: '#b48cff', ex: 'Ex. 5', punkte: 8,
  imTest: [C_MAT, C_ACC, C_DEV, C_CONN],
  regeln: [
    { t: 'Einen Gegenstand beschreiben', kurz: 'Form: <b>rond, carré, rectangulaire, long, fin</b> · Material: <b>en</b> bois, <b>en</b> métal, <b>en</b> plastique, <b>en</b> verre, <b>en</b> tissu, <b>en</b> papier',
      html: () => lead('So beschreibst du einen Gegenstand: Form, Material, Größe, Farbe. Das Material sagst du mit <b>en</b>.') +
        schritte(['<b>Woraus ist es?</b> Denk an den echten Gegenstand: Fenster → Glas · Heft → Papier.', '<b>en + Material</b> aus der Tabelle.']) +
        tabelle(['Material', 'auf Deutsch'], [['en bois', 'aus Holz'], ['en métal', 'aus Metall'], ['en plastique', 'aus Plastik'], ['en verre', 'aus Glas'], ['en tissu', 'aus Stoff'], ['en papier', 'aus Papier'], ['en caoutchouc', 'aus Gummi']]) +
        bspDe([['Une fenêtre est <b>en verre</b>.', 'Ein Fenster ist aus Glas.'], ['Un crayon est long et fin, <b>en bois</b>.', 'Ein Bleistift ist lang und dünn, aus Holz.']]) +
        achtung('Das Material steht immer mit <b>en</b>: une table <b>en</b> bois – nicht „de bois“ oder „à bois“.') +
        soTest(C_MAT[0], C_MAT[1], 'Une fenêtre est ' + L + '.', 'Une fenêtre est <b>en verre</b>.'),
      aufgaben: ['matiere', 'matiere'] },
    { t: 'Die Form angleichen', kurz: 'un objet <b>rond</b> · une table <b>ronde</b> · une boîte <b>carrée</b> · des crayons <b>longs</b> · une règle <b>longue</b> · une veste <b>légère</b>',
      html: () => lead('Das Adjektiv richtet sich nach dem Nomen.') +
        schritte(['<b>Schau auf den Artikel:</b> un → männlich · une → weiblich · des → Mehrzahl (une table → des tables = weiblich).', '<b>Endung:</b> weiblich <b>+e</b> · Mehrzahl <b>+s</b> · weiblich Mehrzahl <b>+es</b>.', '<b>Besondere Formen</b> aus der Tabelle (!).']) +
        tabelle(['', 'männlich', 'weiblich', 'Plural (w)'], [['rund', 'rond', 'rond<b>e</b>', 'rond<b>es</b>'], ['quadratisch', 'carré', 'carré<b>e</b>', 'carré<b>es</b>'], ['rechteckig', 'rectangulaire', 'rectangulaire', 'rectangulaire<b>s</b>'],
          ['lang', 'long', 'long<b>ue</b> (!)', 'long<b>ues</b>'], ['leicht', 'léger', 'lég<b>ère</b> (!)', 'lég<b>ères</b>'], ['weiß', 'blanc', 'blan<b>che</b> (!)', 'blan<b>ches</b>']]) +
        bspDe([['une table <b>ronde</b>', 'ein runder Tisch'], ['des crayons <b>longs</b>', 'lange Stifte']]) +
        achtung('Endet das Adjektiv schon auf <b>-e</b> (rectangulaire, rouge), bleibt es im Weiblichen gleich. carré → carré<b>e</b>: hier kommt das e nach dem é.') +
        soTest(C_ACC[0], C_ACC[1], 'une boîte ' + L + ' <small>(carré)</small>', 'une boîte <b>carrée</b>'),
      aufgaben: ['accord', 'accord'] },
    { t: 'Ça sert à … – wofür ist das?', kurz: '<b>Ça sert à</b> + Grundform · <b>On l’utilise pour</b> … · früher: <b>ça servait à</b> …',
      html: () => lead('Mit <b>ça sert à</b> sagst du, wofür ein Gegenstand gut ist. Danach kommt eine Grundform.') +
        bspDe([['Une gomme, <b>ça sert à</b> effacer.', 'Ein Radiergummi dient zum Radieren.'], ['La disquette <b>servait à</b> garder des documents.', 'Die Diskette diente zum Speichern von Dokumenten.']]) +
        schritte(['Lies das Rätsel (une devinette) und such die <b>Schlüsselwörter</b>: Form, Material, <b>ça sert à</b> …', 'Was macht man damit? effacer (radieren) → une gomme · ouvrir une porte → une clé.', 'Antworte mit <b>un</b> oder <b>une</b>: C’est <b>une</b> clé.']) +
        achtung('<b>ça servait à</b> (Imparfait) heißt: Das Ding gibt es heute fast nicht mehr – zum Beispiel la disquette, la machine à écrire.') +
        soTest(C_DEV[0], C_DEV[1], 'C’est petit, en métal. Ça sert à ouvrir une porte.', 'C’est <b>une clé</b>.'),
      aufgaben: ['devinette', 'devinette'] },
    { t: 'Einladen, zusagen, absagen', kurz: 'zusagen: <b>Avec plaisir !</b> · absagen: <b>Désolé(e), je ne peux pas parce que</b> … · verschieben: <b>On peut déplacer …? Ça te va ?</b> · <b>par contre</b> = dagegen · <b>en plus</b> = außerdem',
      html: () => lead('So antwortest du auf eine Einladung:') +
        tabelle(['du willst …', 'so sagst du es'], [['zusagen', H('Avec plaisir ! C’est d’accord !')], ['absagen', H('Désolée, je ne peux pas parce que j’ai un match.')], ['verschieben', H('On peut déplacer le rendez-vous à 18 h ? Ça te va ?')]]) +
        schritte(['<b>Gegensatz</b> (nicht das – aber das)? → <b>Par contre</b>.', '<b>Noch etwas Gutes dazu?</b> → <b>En plus</b>.', '<b>Zwei Dinge mitten im Satz</b> verbinden? → <b>et aussi</b>.']) +
        bspDe([['Je ne peux pas samedi. <b>Par contre</b>, dimanche, oui.', 'Samstag kann ich nicht. Sonntag dagegen schon.'], ['Il y a un quiz. <b>En plus</b>, il y a des crêpes !', 'Es gibt ein Quiz. Außerdem gibt es Crêpes!']]) +
        achtung('<b>Désolé</b> schreibt ein Junge, <b>Désolée</b> (mit e) ein Mädchen.') +
        soTest(C_CONN[0], C_CONN[1], 'Je ne peux pas samedi. ' + L + ', dimanche, je suis libre.', '<b>Par contre</b>, dimanche, je suis libre.'),
      aufgaben: ['reponse', 'connecteur', 'connecteur'] },
  ],
  karten: {
    matiere: { t: 'Material: en bois, en verre …', gen: (b) => {
      const [satz, r, f, de] = zufall(MATIERE), warum = de + ' → <b>' + r + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, f, warum, { consigne: C_MAT, hoerNach: voll(satz, r) });
      return TL('Ergänze das Material (<b>' + de + '</b>).', satz, r, warum, { consigne: C_MAT, hoerNach: voll(satz, r) });
    } },
    accord: { t: 'rond, ronde, ronds, rondes', gen: (b) => {
      const [nom, adj, g] = zufall(ACC), r = accForm(adj, g), satz = nom + ' ___';
      const warum = esc(nom) + ': ' + ACC_W[g] + ' → <b>' + esc(nom + ' ' + r) + '</b>' + (['long', 'léger', 'blanc'].includes(adj) && g[0] === 'f' ? ' (' + adj + ' → ' + FEM[adj] + ')' : '');
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + adj + ')</small>', r, ['m', 'f', 'mpl', 'fpl'].map((x) => accForm(adj, x)), warum, { consigne: C_ACC, hoerNach: nom + ' ' + r });
      return TL('Gleiche <b>' + adj + '</b> an.', satz, r, warum, { consigne: C_ACC, hoerNach: nom + ' ' + r });
    } },
    devinette: { t: 'Rätsel: Was ist das?', gen: (b) => {
      const [text, r] = zufall(DEVIN), frage = '<i>« ' + esc(text) + ' »</i><br><b>Qu’est-ce que c’est ?</b>', warum = 'C’est <b>' + r + '</b>.';
      if (b < 2) return W(frage, r, DEVIN.map((d) => d[1]), warum, { consigne: C_DEV, hoer: text });
      return T(frage, [r, r.replace(/^(un|une) /, ''), 'C’est ' + r], warum, { breit: true, aehnlich: 0.85, muster: r, consigne: C_DEV, hoer: text });
    } },
    reponse: { t: 'zusagen, absagen, verschieben', gen: () => {
      const art = zufall(['accepte', 'refuse', 'deplace']);
      const [frage, r, f, erkl] = art === 'accepte' ? ['Welche Antwort <b>sagt zu</b> (accepter)?', zufall(ACCEPTE), mischen(REFUSE).slice(0, 3), 'Zusagen: Avec plaisir, d’accord, je viens …']
        : art === 'refuse' ? ['Welche Antwort <b>sagt ab</b> (refuser)?', zufall(REFUSE), mischen(ACCEPTE).slice(0, 3), 'Absagen: Désolé(e), malheureusement, je ne peux pas …']
          : ['Welche Antwort <b>schlägt eine andere Zeit vor</b> (déplacer)?', zufall(DEPLACE), mischen(ACCEPTE).slice(0, 3), 'Verschieben: On peut déplacer … ? Ça te va ?'];
      return W(frage, r, [], erkl + ' → <b>' + esc(r) + '</b>', { optionen: mischen([r, ...f]), consigne: C_REP });
    } },
    connecteur: { t: 'par contre, en plus, et aussi', gen: (b) => {
      const [satz, r, opt, erkl] = zufall(CONN), warum = erkl + ' → <b>' + r + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [], warum, { optionen: mischen(opt), consigne: C_CONN, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>par contre</b>, <b>en plus</b> oder <b>et aussi</b>.', satz, r, warum, { consigne: C_CONN, hoerNach: voll(satz, r) });
    } },
  },
  test: () => [['matiere', 1], ['accord', 1], ['accord', 1], ['devinette', 1], ['reponse', 1], ['reponse', 1], ['connecteur', 1], ['connecteur', 1]],
};

// ---------- Etappe 6: Texte inconnu ----------
// rf: [Satz, vrai?, Beleg im Text] · info: [Frage, Antwort, falsche Antworten, akzeptierte Antworten]
const TEXTE = [
  { titel: 'L’école de Mamie Rosa', text: 'Je m’appelle Jade. Ma grand-mère s’appelle Rosa. Quand elle était petite, elle habitait dans un village au Portugal. Son école était très petite : il y avait seulement quinze élèves dans une seule classe. Les élèves écrivaient avec un stylo à plume. Le maître était gentil, mais très sévère. Rosa marchait deux kilomètres pour aller à l’école, matin et soir. Aujourd’hui, moi, je prends le bus et j’ai un ordinateur à l’école. Par contre, Mamie avait une très longue récréation !',
    rf: [['Rosa habitait dans une grande ville.', false, 'elle habitait dans un village au Portugal'], ['Dans l’école de Rosa, il y avait quinze élèves.', true, 'il y avait seulement quinze élèves dans une seule classe'], ['Les élèves écrivaient avec un ordinateur.', false, 'Les élèves écrivaient avec un stylo à plume.'], ['Le maître était sévère.', true, 'Le maître était gentil, mais très sévère.'], ['Rosa allait à l’école en bus.', false, 'Rosa marchait deux kilomètres pour aller à l’école'], ['Jade a un ordinateur à l’école.', true, 'j’ai un ordinateur à l’école']],
    info: [['Où habitait Rosa quand elle était petite ?', 'Dans un village au Portugal.', ['Dans une grande ville.', 'Au Luxembourg.', 'Dans une ferme en France.'], ['dans un village au Portugal', 'au Portugal', 'Elle habitait dans un village au Portugal', 'dans un village', 'Portugal']],
      ['Comment est-ce que Rosa allait à l’école ?', 'À pied.', ['En bus.', 'À vélo.', 'En voiture.'], ['à pied', 'Elle allait à l’école à pied', 'Elle marchait', 'Elle marchait deux kilomètres', 'à pied, deux kilomètres']],
      ['Combien de kilomètres est-ce que Rosa marchait ?', 'Deux kilomètres.', ['Trois kilomètres.', 'Quinze kilomètres.', 'Un kilomètre.'], ['deux kilomètres', '2 kilomètres', '2 km', 'deux', '2', 'Elle marchait deux kilomètres']]] },
  { titel: 'Écouter de la musique : hier et aujourd’hui', text: 'Dans les années 1970, on écoutait de la musique sur des disques. Les disques étaient grands, ronds et noirs. Dans les années 1980, les jeunes avaient un baladeur à cassettes : ils écoutaient de la musique dans la rue. Dans les années 2000, on avait un lecteur MP3, petit et léger. Aujourd’hui, on écoute de la musique sur le portable, avec des écouteurs sans fil. Par contre, les disques reviennent à la mode : mon oncle Malik en achète tous les mois !',
    rf: [['Dans les années 1970, on écoutait des disques.', true, 'Dans les années 1970, on écoutait de la musique sur des disques.'], ['Les disques étaient petits et blancs.', false, 'Les disques étaient grands, ronds et noirs.'], ['Dans les années 1980, les jeunes avaient un baladeur.', true, 'les jeunes avaient un baladeur à cassettes'], ['Le lecteur MP3 était grand et lourd.', false, 'un lecteur MP3, petit et léger'], ['Aujourd’hui, on écoute de la musique sur le portable.', true, 'Aujourd’hui, on écoute de la musique sur le portable'], ['L’oncle Malik n’achète jamais de disques.', false, 'mon oncle Malik en achète tous les mois']],
    info: [['Sur quoi est-ce que les jeunes écoutaient de la musique dans les années 1980 ?', 'Sur un baladeur à cassettes.', ['Sur un portable.', 'Sur un lecteur MP3.', 'Sur un ordinateur.'], ['sur un baladeur à cassettes', 'sur un baladeur', 'un baladeur', 'un baladeur à cassettes', 'des cassettes', 'sur des cassettes']],
      ['Comment était le lecteur MP3 ?', 'Petit et léger.', ['Grand et noir.', 'Lourd et carré.', 'Rond et en bois.'], ['petit et léger', 'Il était petit et léger', 'petit', 'léger']],
      ['Qu’est-ce que l’oncle Malik achète tous les mois ?', 'Des disques.', ['Des cassettes.', 'Un portable.', 'Des écouteurs.'], ['des disques', 'disques', 'Il achète des disques', 'un disque']]] },
  { titel: 'Règlement de la bibliothèque', text: 'Bienvenue à la bibliothèque du lycée ! Elle est ouverte du lundi au vendredi, de 8 h à 17 h. Le mercredi, elle ferme à midi. Il est interdit de manger et de boire dans la salle. Parlez doucement : les autres élèves travaillent. Les portables doivent rester dans le sac. Vous pouvez emprunter trois livres pendant deux semaines. Il faut rendre les livres à l’heure. Si vous perdez un livre, vous devez le payer.',
    rf: [['La bibliothèque est ouverte le samedi.', false, 'Elle est ouverte du lundi au vendredi'], ['Le mercredi, la bibliothèque ferme à midi.', true, 'Le mercredi, elle ferme à midi.'], ['On peut manger dans la salle.', false, 'Il est interdit de manger et de boire dans la salle.'], ['On peut emprunter trois livres.', true, 'Vous pouvez emprunter trois livres'], ['On peut garder les livres pendant un mois.', false, 'Vous pouvez emprunter trois livres pendant deux semaines.'], ['Si on perd un livre, on doit le payer.', true, 'Si vous perdez un livre, vous devez le payer.']],
    info: [['Qu’est-ce qui est interdit dans la salle ?', 'Manger et boire.', ['Lire des livres.', 'Travailler.', 'Emprunter des livres.'], ['manger et boire', 'de manger et de boire', 'Il est interdit de manger et de boire', 'manger', 'boire']],
      ['Où est-ce que les portables doivent rester ?', 'Dans le sac.', ['Sur la table.', 'À la maison.', 'Au vestiaire.'], ['dans le sac', 'le sac', 'Ils doivent rester dans le sac', 'dans les sacs']],
      ['Pendant combien de temps est-ce qu’on peut emprunter un livre ?', 'Pendant deux semaines.', ['Pendant une semaine.', 'Pendant un mois.', 'Pendant trois jours.'], ['pendant deux semaines', 'deux semaines', '2 semaines', 'pendant 2 semaines']]] },
  { titel: 'La légende du lac du Pêcheur', text: 'Il était une fois un petit village au bord d’un lac. Les gens étaient pauvres, mais ils étaient heureux. Tous les matins, un vieux pêcheur, Malo, allait sur le lac avec son bateau. Un jour, il a trouvé une bouteille dans son filet. Dans la bouteille, il y avait une carte. Malo a suivi la carte et il a découvert un trésor dans une grotte. Il a partagé l’or avec tout le village. Et depuis ce jour, les gens appellent ce lac « le lac du Pêcheur ».',
    rf: [['Le village était au bord d’un lac.', true, 'un petit village au bord d’un lac'], ['Les gens du village étaient riches.', false, 'Les gens étaient pauvres'], ['Malo allait sur le lac tous les soirs.', false, 'Tous les matins, un vieux pêcheur, Malo, allait sur le lac'], ['Malo a trouvé une bouteille dans son filet.', true, 'il a trouvé une bouteille dans son filet'], ['Le trésor était dans une grotte.', true, 'il a découvert un trésor dans une grotte'], ['Malo a gardé tout l’or pour lui.', false, 'Il a partagé l’or avec tout le village.']],
    info: [['Qui est Malo ?', 'Un vieux pêcheur.', ['Un jeune chevalier.', 'Le maître de l’école.', 'Un riche marchand.'], ['un vieux pêcheur', 'un pêcheur', 'C’est un vieux pêcheur', 'pêcheur', 'Malo est un vieux pêcheur']],
      ['Qu’est-ce qu’il y avait dans la bouteille ?', 'Une carte.', ['De l’or.', 'Une lettre.', 'Une clé.'], ['une carte', 'carte', 'Il y avait une carte', 'une carte au trésor']],
      ['Comment est-ce qu’on appelle le lac aujourd’hui ?', 'Le lac du Pêcheur.', ['Le lac du Trésor.', 'Le lac de Malo.', 'Le lac d’Or.'], ['le lac du Pêcheur', 'lac du Pêcheur', 'On l’appelle le lac du Pêcheur', 'le lac du pêcheur']]] },
  { titel: 'Soirée années 90 !', text: 'Salut à tous ! Samedi 14 mars, la maison des jeunes organise une soirée années 90, de 19 h à 23 h. L’entrée coûte 4 €. Viens avec une tenue des années 90 : jean très large, casquette, grosses baskets… Il y a un concours de danse et un quiz sur la musique. Et en plus, il y a des pizzas ! Inscription avant le 10 mars chez Yusuf, à l’accueil. Attention : il y a seulement quarante places.',
    rf: [['La soirée est un samedi.', true, 'Samedi 14 mars'], ['La soirée commence à 20 h.', false, 'de 19 h à 23 h'], ['L’entrée est gratuite.', false, 'L’entrée coûte 4 €.'], ['Il y a un concours de danse.', true, 'Il y a un concours de danse et un quiz'], ['On s’inscrit chez Yusuf.', true, 'Inscription avant le 10 mars chez Yusuf'], ['Cent personnes peuvent venir.', false, 'il y a seulement quarante places']],
    info: [['Qu’est-ce qu’on porte à la soirée ?', 'Une tenue des années 90.', ['Un costume de chevalier.', 'Un pyjama.', 'Des vêtements de sport.'], ['une tenue des années 90', 'des vêtements des années 90', 'un jean très large', 'jean large, casquette, grosses baskets', 'une tenue des années quatre-vingt-dix']],
      ['Qu’est-ce qu’il y a à manger ?', 'Des pizzas.', ['Des crêpes.', 'Des frites.', 'Des gâteaux.'], ['des pizzas', 'pizzas', 'de la pizza', 'Il y a des pizzas']],
      ['Avant quelle date est-ce qu’il faut s’inscrire ?', 'Avant le 10 mars.', ['Avant le 14 mars.', 'Avant le 4 mars.', 'Avant samedi.'], ['avant le 10 mars', 'le 10 mars', '10 mars', 'avant le dix mars']]] },
];
// Drei Aufgaben hintereinander zum selben Text – wie im Test (ein Text, mehrere Fragen)
let leseZ = ganz(0, 14);
const leseText = () => TEXTE[Math.floor(leseZ++ / 3) % TEXTE.length];
const kasten = (tx) => textKasten(tx.titel, esc(tx.text));
const C_RF = ['Lis le texte. Vrai ou faux ?', 'Lies den Text. Richtig (vrai) oder falsch (faux)?'];
const C_INFO = ['Lis le texte et réponds aux questions.', 'Lies den Text und beantworte die Fragen.'];
const E6 = {
  id: 'texte', t: 'Texte inconnu', sy: '📖', farbe: '#ff9f6b', ex: 'Ex. 6', punkte: 10,
  imTest: [C_RF, C_INFO],
  regeln: [
    { t: 'Erst die Frage, dann der Text', kurz: 'Lies zuerst die Frage. Such das <b>Schlüsselwort</b> (Name, Zahl, Ort, Zeit) und dann <b>genau diese Stelle</b> im Text.',
      html: () => lead('Du musst nicht jedes Wort verstehen. Du suchst nur die Stelle, an der die Antwort steht.') +
        schritte(['Lies die <b>Frage</b> oder den Satz.', 'Such das <b>Schlüsselwort</b>: einen Namen, eine Zahl, einen Ort, eine Zeit.', 'Lies den Satz im Text <b>genau</b> – und vergleiche Wort für Wort.']) +
        kasten(TEXTE[0]) +
        achtung('Was <b>im Text</b> steht, zählt – nicht, was du denkst.') +
        soTest(C_RF[0], C_RF[1], '« Rosa allait à l’école en bus. »<small>= Rosa fuhr mit dem Bus zur Schule.</small>', '<b>faux</b> – im Text steht: Rosa <b>marchait</b> deux kilomètres.<small>= Rosa ging zwei Kilometer zu Fuß.</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Vrai ou faux: auf kleine Wörter achten', kurz: 'Achte auf <b>Zahlen, Tage, Namen</b> und auf <b>ne … pas, ne … jamais, tous, seulement</b>.',
      html: () => lead('<b>vrai</b> = richtig · <b>faux</b> = falsch. Ein falscher Satz sieht fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders:') +
        schritte(['Such die <b>Stelle im Text</b>, um die es geht.', 'Vergleiche <b>Wort für Wort</b>: Zahl, Name, Ort, Zeit, ne … pas.', 'Alles gleich → <b>vrai</b>. Ein Wort anders → <b>faux</b>.']) +
        regeln(['Text: „<b>quinze</b> élèves“ – Satz: „<b>cent</b> élèves“ → <b>faux</b> <span class="pf-leise">= fünfzehn Schüler – hundert Schüler</span>', 'Text: „Malo allait sur le lac <b>tous les matins</b>“ – Satz: „<b>tous les soirs</b>“ → <b>faux</b> <span class="pf-leise">= jeden Morgen – jeden Abend</span>', 'Text: „Il a <b>partagé</b> l’or avec tout le village“ – Satz: „Il a <b>gardé</b> tout l’or“ → <b>faux</b> <span class="pf-leise">= Er hat das Gold mit dem ganzen Dorf geteilt. – Er hat das ganze Gold behalten.</span>']) +
        achtung('Ein Satz ist nur <b>vrai</b>, wenn <b>alles</b> stimmt. Achte auch auf die Zeit: <b>avant</b> (früher) oder <b>aujourd’hui</b> (heute)?') +
        soTest(C_RF[0], C_RF[1], '« Malo allait sur le lac tous les soirs. »<small>= Malo fuhr jeden Abend auf den See.</small>', '<b>faux</b> – im Text steht: <b>Tous les matins</b>, Malo allait sur le lac.<small>= Jeden Morgen fuhr Malo auf den See.</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Où ?</b> → Ort · <b>Quand ?</b> → Zeit · <b>Qui ?</b> → Person · <b>Combien ?</b> → Zahl · <b>Comment ?</b> → wie · <b>Qu’est-ce que … ?</b> → was',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst. Eine kurze Antwort reicht.') +
        tabelle(['Fragewort', 'du suchst', 'Beispiel'], [['<b>Où</b> … ?', 'einen Ort', H('Où habitait Rosa ? – Dans un village au Portugal.') + de('Wo wohnte Rosa? – In einem Dorf in Portugal.')], ['<b>Quand</b> … ?', 'eine Zeit', H('Quand est la soirée ? – Samedi 14 mars.') + de('Wann ist der Abend? – Samstag, 14. März.')], ['<b>Qui</b> … ?', 'eine Person', H('Qui est Malo ? – Un vieux pêcheur.') + de('Wer ist Malo? – Ein alter Fischer.')],
          ['<b>Combien</b> … ?', 'eine Zahl', H('Combien d’élèves ? – Quinze.') + de('Wie viele Schüler? – Fünfzehn.')], ['<b>Comment</b> … ?', 'wie', H('Comment allait-elle à l’école ? – À pied.') + de('Wie kam sie zur Schule? – Zu Fuß.')], ['<b>Qu’est-ce que</b> … ?', 'eine Sache', H('Qu’est-ce qu’il y a à manger ? – Des pizzas.') + de('Was gibt es zu essen? – Pizza.')]]) +
        schritte(['<b>Fragewort</b> lesen: Was suchst du?', '<b>Stelle im Text</b> finden.', '<b>Kurz antworten</b> – nur die Information, die gefragt ist.']) +
        achtung('Im Text erzählt Jade: « <b>Ma</b> grand-mère … » (= meine Oma). In der Antwort schreibst du <b>über</b> sie: <b>Sa</b> grand-mère (= ihre Oma) / <b>Elle</b> …') +
        soTest(C_INFO[0], C_INFO[1], 'Comment est-ce que Rosa allait à l’école ?<small>= Wie kam Rosa zur Schule?</small>', 'À pied.<small>= Zu Fuß.</small>'),
      aufgaben: ['info', 'info'] },
  ],
  karten: {
    rf: { t: 'Vrai ou faux?', gen: () => { const tx = leseText(), [s, ok, beleg] = zufall(tx.rf); return W('« ' + esc(s) + ' »', ok ? 'vrai' : 'faux', [], 'Der Satz ist <b>' + (ok ? 'vrai (richtig)' : 'faux (falsch)') + '</b>. Im Text steht: <i>' + esc(beleg) + '</i>', { text: kasten(tx), optionen: ['vrai', 'faux'], consigne: C_RF }); } },
    info: { t: 'Fragen zum Text', gen: (b) => {
      const tx = leseText(), [f, r, falsch, ls] = zufall(tx.info), warum = 'Im Text steht es: <b>' + esc(r) + '</b>';
      if (b < 2) return W('<b>' + esc(f) + '</b>', r, falsch, warum, { text: kasten(tx), consigne: C_INFO });
      return T('<b>' + esc(f) + '</b>', [r, ...ls], warum, { text: kasten(tx), breit: true, aehnlich: 0.8, muster: r, consigne: C_INFO });
    } },
  },
  test: () => [['rf', 1], ['rf', 1], ['rf', 1], ['info', 2], ['rf', 1], ['rf', 1], ['rf', 1], ['info', 2]],
};

// ---------- Etappe 7: Mon texte – avant et maintenant ----------
const E7 = {
  id: 'ecrit', t: 'Mon texte : avant et maintenant', sy: '✍️', farbe: '#2fd3a0', ex: 'Ex. 7', punkte: 8,
  imTest: [['Écris un texte de 8 phrases : raconte ton enfance (avant) et compare avec ta vie maintenant. Utilise l’imparfait, le présent et par contre.', 'Schreib 8 Sätze: Erzähl von früher und vergleiche mit heute. Benutze Imparfait, Präsens und par contre.']],
  regeln: [{ t: 'So schreibst du über früher und heute', kurz: '',
    html: () => lead('Im Test schreibst du einen kurzen Text: Wie war es <b>früher</b>? Wie ist es <b>heute</b>? Hier baust du ihn <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Noah raconte', 'Quand j’étais enfant, j’habitais dans un petit village. Avant, j’allais à l’école à pied. Je jouais souvent aux billes avec mes cousins. J’avais un vélo bleu et peur du noir. Maintenant, je suis au lycée. Maintenant, j’ai un portable et beaucoup d’amis. Par contre, j’ai plus de devoirs. Un jour, j’ai gagné un concours de dessin.') +
      ' ' + hoerKnopf('Quand j’étais enfant, j’habitais dans un petit village. Avant, j’allais à l’école à pied. Je jouais souvent aux billes avec mes cousins. J’avais un vélo bleu et peur du noir. Maintenant, je suis au lycée. Maintenant, j’ai un portable et beaucoup d’amis. Par contre, j’ai plus de devoirs. Un jour, j’ai gagné un concours de dessin.') +
      regeln(['<b>Früher</b> → Imparfait: j’habit<b>ais</b>, j’all<b>ais</b>, je jou<b>ais</b>, j’<b>avais</b>, j’<b>étais</b>', '<b>Heute</b> → Präsens: je <b>suis</b>, j’<b>ai</b>, je <b>vais</b>', 'Ein Ereignis (un jour) → Passé composé: j’<b>ai gagné</b>, j’<b>ai trouvé</b>', 'Jeder Satz beginnt groß und endet mit einem Punkt. Vor Vokal: <b>j’</b> (j’avais, nie „je avais“).']) +
      achtung('Du darfst auch etwas erfinden. Deine Adresse oder echte Namen von anderen gehören <b>nicht</b> in den Text.') +
      soTest('Écris un texte de 8 phrases : ton enfance (avant) et ta vie maintenant.', 'Schreib 8 Sätze: deine Kindheit (früher) und dein Leben heute.', '', 'Quand j’étais enfant, j’habitais … Maintenant, je suis … Par contre, …') }],
  schreiben: {
    consigne: ['Écris une phrase complète.', 'Schreib einen ganzen Satz.'],
    merken: ['Früher: Quand j’étais enfant, j’habitais … · Avant, j’allais … · Je jouais … · J’avais …', 'Heute: Maintenant, je suis … · Maintenant, j’ai … · Par contre, …', 'Ein Ereignis: Un jour, j’ai … (passé composé). Großbuchstabe am Anfang, Punkt am Ende.'],
    felder: [
      { id: 'village', frage: 'Wo hast du als Kind gewohnt?', vor: 'Quand j’étais enfant, j’habitais', beispiele: ['dans un petit village', 'à Esch-sur-Alzette', 'au Portugal', 'dans un appartement en ville'], muss: 'habitais|habitait|[ée]tais' },
      { id: 'ecole', frage: 'Wie bist du früher zur Schule gegangen?', vor: 'Avant, j’allais à l’école', beispiele: ['à pied', 'en bus', 'à vélo', 'avec mon grand frère'], muss: 'allais|allait' },
      { id: 'jeu', frage: 'Was hast du früher oft gespielt?', vor: 'Je jouais souvent', beispiele: ['aux billes avec mes cousins', 'au foot dans la cour', 'aux cartes avec ma grand-mère', 'dans le parc'], muss: 'jouais|jouait' },
      { id: 'avais', frage: 'Was hattest du früher?', vor: 'J’avais', beispiele: ['un vélo bleu', 'un petit chat', 'peur du noir', 'beaucoup de jouets'], muss: 'avais|avait' },
      { id: 'suis', frage: 'Wo bist du jetzt?', vor: 'Maintenant, je suis', beispiele: ['au lycée', 'en 6P', 'dans une nouvelle classe', 'plus sportif'], muss: 'suis' },
      { id: 'ai', frage: 'Was hast du jetzt?', vor: 'Maintenant, j’ai', beispiele: ['un portable', 'beaucoup d’amis', 'un skateboard', 'plusieurs professeurs'], muss: 'j.?\\s?ai\\b|\\bai\\b' },
      { id: 'contre', frage: 'Was ist heute anders – nicht so gut?', vor: 'Par contre,', beispiele: ['j’ai plus de devoirs', 'j’ai moins de temps libre', 'je ne joue plus aux billes'], muss: 'par contre' },
      { id: 'souvenir', frage: 'Was ist dir einmal passiert?', vor: 'Un jour, j’ai', beispiele: ['gagné un concours de dessin', 'trouvé un petit chat dans le jardin', 'perdu ma première dent à l’école', 'fait du vélo sans les petites roues'], muss: '\\bai\\b|j.?\\s?ai|suis' },
    ],
  },
};

export default {
  code: 'TEST-FR5', fach: 'fr', nr: 5, titel: 'Hier et aujourd’hui', thema: 'Imparfait, passé composé, impératif et règles, pronoms le/la/lui/leur, objets, invitations, texte inconnu',
  a1: '#8c5d0b', a2: '#e9c77f', sprache: 'fr',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Imparfait oder Passé composé – woran erkennst du jetzt den Unterschied?', 'Welcher Teil des Tests war heute noch schwer – und wie übst du ihn morgen?'],
  belohnung: ['Fischerhut „Zeitreise“', { art: 'kopf', sy: '⏳', wert: 'bucket', farbe: '#8c5d0b' }],
};
