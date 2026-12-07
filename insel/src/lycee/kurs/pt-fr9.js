// Prüfungs-Training Français · Module 9 « La vie culturelle » (Inhalte: Modulheft tools/hefte/inhalt/franzoesisch-m9.mjs, B1.1)
// Sociétés différentes, la chanson, la poésie, exprimer son opinion et ses émotions, goûts ; enquête, chiffres et sources.
// 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben.
// Erklärungen auf Deutsch, alles Getestete auf Französisch. Personen, Lieder, Gedichte, Umfragen und Zahlen: ausgedacht.
import { esc, zufall, ganz, mischen, wahlAus, lead, achtung, trick, regeln, soTest, tabelle, textKasten, hoerKnopf } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [...new Set([].concat(loesung).map(String))], warum, ...x });
const K = (frage, kacheln, extra, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln.concat(extra)), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// ganzer Satz (nach Apostroph kein Leerzeichen: « tellement d’ » + « étoiles » → « tellement d’étoiles »)
const voll = (s, r) => s.replace('___', r).replace(/’ /g, '’');
const zeig = (s, r) => esc(s).replace('___', '<b>' + esc(r) + '</b>').replace(/’<\/b> /g, '’</b>');
const WL = (hinweis, satz, r, falsche, warum, x = {}) => W(lueckeSatz(satz) + (hinweis ? ' <small>' + hinweis + '</small>' : ''), r, falsche, warum, { hoerNach: voll(satz, r), ...x });
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, hoerNach: voll(satz, [].concat(r)[0]), ...x });
const F = (s) => s + ' ' + hoerKnopf(s);          // französisches Beispiel mit 🔊
const FR = (zeilen) => regeln(zeilen.map(F));
// Beispiel mit 🔊 und deutscher Bedeutung · Schritte „So gehst du vor“
const bspDe = (paare) => regeln(paare.map(([f, d]) => F(f) + (d ? ' <span class="pf-leise">= ' + d + '</span>' : '')));
const schritte = (zeilen, titel = 'So gehst du vor:') => '<p><b>' + titel + '</b></p><ol class="pf-schritte">' + zeilen.map((z) => '<li>' + z + '</li>').join('') + '</ol>';
const de = (z) => '<br><small>= ' + z + '</small>';
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ohneKomma = (s) => s.replace(/,/g, '');
const vokal = (w) => /^[aeiouhéèêàâîôœ]/i.test(w);

const C = {
  avis: ['Complète avec la bonne expression.', 'Ergänze den passenden Ausdruck.'],
  pref: ['Complète avec au, à la, à l’ ou aux.', 'Ergänze au, à la, à l’ oder aux.'],
  coll: ['Complète avec la plupart des, beaucoup de, les gens, on ou tout le monde.', 'Ergänze die passende Mengen- oder Gruppenangabe.'],
  collV: ['Complète avec le verbe au présent.', 'Ergänze das Verb im Präsens.'],
  tel: ['Complète avec tel, telle, tels ou telles.', 'Ergänze tel, telle, tels oder telles.'],
  emo: ['Complète l’expression.', 'Ergänze den Ausdruck für das Gefühl.'],
  sique: ['Complète avec si, tellement ou tellement de.', 'Ergänze si, tellement oder tellement de.'],
  que: ['Fais une seule phrase avec si … que ou tellement de … que.', 'Mach aus zwei Sätzen einen Satz mit si … que oder tellement de … que.'],
  poesie: ['Lis le vers. Réponds.', 'Lies den Vers und antworte.'],
  compAdj: ['Complète avec plus, aussi ou moins.', 'Ergänze plus, aussi oder moins.'],
  compNom: ['Complète avec plus de, autant de ou moins de.', 'Ergänze plus de, autant de oder moins de.'],
  meilleur: ['Complète avec meilleur ou mieux.', 'Ergänze meilleur (mit Endung) oder mieux.'],
  oppo: ['Complète avec alors que, tandis que, par contre ou mais.', 'Ergänze das passende Wort für den Gegensatz.'],
  quest: ['Complète avec le bon mot interrogatif.', 'Ergänze das passende Fragewort.'],
  vous: ['Pose la question poliment avec vous.', 'Stell die Frage höflich mit vous.'],
  devoir: ['Complète avec devoir au présent ou avec il faut.', 'Ergänze devoir im Präsens oder il faut.'],
  qte: ['Complète avec la bonne expression de quantité.', 'Ergänze die passende Mengenangabe.'],
  ord: ['Complète avec le bon nombre ordinal.', 'Ergänze die passende Ordnungszahl.'],
  cause: ['Complète avec parce que, à cause de, grâce à ou dû à.', 'Ergänze parce que, à cause de, grâce à oder dû à.'],
  source: ['Cite la source. Complète.', 'Nenne die Quelle. Ergänze.'],
  rf: ['Lis le texte. Vrai ou faux ?', 'Lies den Text. Richtig oder falsch?'],
  info: ['Lis le texte et réponds aux questions.', 'Lies den Text und beantworte die Fragen.'],
};

// ---------- Etappe 1: Chacun ses goûts ! – Meinung, préférer A à B, Gruppen, tel ----------
// [Satz, Lösung, falsche Optionen, weitere richtige Lösungen, Erklärung]
const AVIS = [
  ['___, le rap est trop répétitif.', 'À mon avis', ['Pour mon avis', 'Dans mon avis', 'À mon avi'], ['Selon moi', 'Pour moi'], 'Meiner Meinung nach = <b>À mon avis</b>'],
  ['Je ___ que Nour chante mieux.', 'trouve', ['trouve de', 'trouves', 'suis trouvé'], ['pense', 'crois'], 'Ich finde, dass … = <b>Je trouve que</b> …'],
  ['___, ce sont les paroles.', 'Ce qui me plaît', ['Ce que me plaît', 'Qui me plaît', 'Ce qui me plaire'], ['Ce qui me plait'], 'Was mir gefällt = <b>Ce qui me plaît</b>, c’est …'],
  ['Et vous, qu’est-ce que vous en ___ ?', 'pensez', ['pense', 'penser', 'pensé'], [], 'vous → <b>vous pensez</b>: Qu’est-ce que vous en pensez ?'],
  ['Et toi, tu en penses ___ ?', 'quoi', ['que', 'qui', 'quel'], [], 'Was meinst du dazu? = <b>Tu en penses quoi ?</b>'],
  ['Je suis d’accord avec toi : tu as ___.', 'raison', ['droit', 'raisons', 'raisonne'], [], 'Du hast recht = <b>Tu as raison</b> (nicht „droit“)'],
  ['Des goûts et des couleurs, on ne ___ pas !', 'discute', ['discutent', 'discutons', 'discuter'], [], '<b>on</b> + Verb wie bei il → <b>on discute</b>'],
  ['Moi, je ___ le rock : j’adore la guitare.', 'préfère', ['préféré', 'préfères', 'préférer'], [], 'je → <b>je préfère</b> (mit è)'],
  ['Ce n’est pas mon ___, mais je respecte ton avis.', 'style', ['stil', 'stile', 'genre de'], ['genre'], '<b>Ce n’est pas mon style.</b> = Das ist nicht mein Ding.'],
];
// préférer A à B: [Nomen mit Artikel, Nomen ohne Artikel, Art: m / f / v (Vokal) / pl]
const STILE = [['le rap', 'rap', 'm'], ['le rock', 'rock', 'm'], ['la pop', 'pop', 'f'], ['l’électro', 'électro', 'v'], ['la musique classique', 'musique classique', 'f'], ['le jazz', 'jazz', 'm'], ['le slam', 'slam', 'm'], ['la chanson française', 'chanson française', 'f']];
const DINGE = [['les concerts', 'concerts', 'pl'], ['les albums', 'albums', 'pl'], ['les films', 'films', 'pl'], ['les séries', 'séries', 'pl'], ['les livres', 'livres', 'pl'], ['l’opéra', 'opéra', 'v'], ['la radio', 'radio', 'f'], ['le cinéma', 'cinéma', 'm']];
const A_ART = { m: 'au', f: 'à la', v: 'à l’', pl: 'aux' };
const A_WIE = { m: 'à + le = <b>au</b>', f: 'à + la = <b>à la</b>', v: 'à + l’ = <b>à l’</b>', pl: 'à + les = <b>aux</b>' };
const PREF_S = [['Je préfère', 'je'], ['Lina préfère', 'il'], ['Mes amis préfèrent', 'ils'], ['Nous préférons', 'nous'], ['Ben préfère', 'il']];
// [Satz, Lösung, falsche Optionen, weitere richtige Lösungen, Erklärung, Verb (bei Verb-Lücken)]
const COLL = [
  ['___ élèves écoutent de la musique le soir.', 'La plupart des', ['La plupart de', 'Beaucoup des', 'Tout le monde'], ['Beaucoup d’'], 'die meisten = <b>la plupart des</b> + Nomen im Plural'],
  ['Il y a ___ monde au concert.', 'beaucoup de', ['beaucoup des', 'la plupart du', 'beaucoup du'], [], 'viel(e) = <b>beaucoup de</b> (ohne Artikel)'],
  ['À la fin du concert, ___ chante.', 'tout le monde', ['les gens', 'la plupart des gens', 'beaucoup de gens'], ['on'], 'chante (Singular) → <b>tout le monde</b> (alle = Singular!)'],
  ['Dans le bus, ___ écoutent souvent de la musique.', 'les gens', ['on', 'tout le monde', 'la gens'], ['beaucoup de gens', 'la plupart des gens', 'beaucoup de jeunes'], 'écoutent (Plural) → <b>les gens</b> (die Leute)'],
  ['En Belgique, ___ parle français, néerlandais et allemand.', 'on', ['les gens', 'nous', 'la plupart'], ['tout le monde'], 'parle (Singular) → <b>on</b> (man)'],
  ['La plupart des jeunes ___ du rap.', 'écoutent', ['écoute', 'écoutes', 'écouter'], [], '<b>la plupart des</b> + Verb immer im Plural → <b>écoutent</b>', 'écouter'],
  ['Tout le monde ___ le refrain.', 'chante', ['chantent', 'chantons', 'chanter'], [], '<b>tout le monde</b> + Verb im Singular → <b>chante</b>', 'chanter'],
  ['On ___ des heures pour un seul morceau.', 'travaille', ['travaillent', 'travaillons', 'travailles'], [], '<b>on</b> + Verb wie bei il → <b>travaille</b>', 'travailler'],
  ['Beaucoup de gens ___ que le classique est ennuyeux.', 'disent', ['dit', 'disons', 'dites'], [], '<b>beaucoup de gens</b> + Verb im Plural → <b>disent</b>', 'dire'],
  ['Les gens ___ que c’est facile.', 'pensent', ['pense', 'penses', 'pensons'], [], '<b>les gens</b> + Verb im Plural → <b>pensent</b>', 'penser'],
];
// [Satz, Lösung, Nomen]
const TEL = [
  ['Je n’ai jamais entendu une ___ voix !', 'telle', 'la voix (f.)'], ['Un ___ concert, c’est magique.', 'tel', 'le concert (m.)'], ['De ___ morceaux, j’en écoute tous les jours.', 'tels', 'les morceaux (m. Pl.)'],
  ['Avec de ___ paroles, la chanson me touche.', 'telles', 'les paroles (f. Pl.)'], ['Une ___ énergie, je ne la trouve nulle part ailleurs !', 'telle', 'l’énergie (f.)'], ['Je n’ai jamais vu un ___ public !', 'tel', 'le public (m.)'],
  ['De ___ chansons me donnent envie de danser.', 'telles', 'les chansons (f. Pl.)'], ['Un ___ rythme, c’est parfait pour le sport.', 'tel', 'le rythme (m.)'], ['De ___ concerts coûtent cher.', 'tels', 'les concerts (m. Pl.)'],
  ['Une ___ mélodie, je ne l’oublie pas.', 'telle', 'la mélodie (f.)'],
];
const E1 = {
  id: 'gouts', t: 'Chacun ses goûts !', sy: '🎵', farbe: '#5ec8ff', ex: 'Ex. 1', punkte: 9,
  imTest: [C.avis, C.pref, C.coll, C.tel],
  regeln: [
    { t: 'Seine Meinung sagen und nachfragen', kurz: '<b>À mon avis</b>, … · <b>Je trouve que</b> … · <b>Ce qui me plaît, c’est</b> … · <b>Tu en penses quoi ?</b> · <b>Tu as raison.</b> · <b>Ce n’est pas mon style.</b>',
      html: () => lead('Über Musik kann man gut diskutieren. So sagst du deine Meinung, fragst andere und reagierst.') +
        tabelle(['Französisch', 'Deutsch'], [[F('<b>À mon avis</b>, le rap est répétitif.'), 'Meiner Meinung nach …'], [F('<b>Je trouve que</b> Nour chante bien.'), 'Ich finde, dass …'], [F('<b>Ce qui me plaît, c’est</b> la voix.'), 'Was mir gefällt, ist …'],
          [F('<b>Tu en penses quoi ?</b> · <b>Qu’est-ce que vous en pensez ?</b>'), 'Was meinst du / meinen Sie dazu?'], [F('Je suis d’accord. · <b>Tu as raison.</b>'), 'Ich bin einverstanden. · Du hast recht.'], [F('Moi, je <b>préfère</b> le rock.'), 'Ich mag lieber Rock.'], [F('<b>Ce n’est pas mon style.</b>'), 'Das ist nicht mein Ding.'], [F('Des goûts et des couleurs, on ne <b>discute</b> pas !'), 'Über Geschmack lässt sich nicht streiten.']]) +
        schritte(['<b>Lies den ganzen Satz</b> um die Lücke.', 'Such den Ausdruck in der Tabelle, der genau passt – mit allen kleinen Wörtern.']) +
        achtung('Nicht „<s>pour</s> mon avis“ – sondern <b>à</b> mon avis. Nicht „tu as <s>droit</s>“ – sondern <b>tu as raison</b>.') +
        soTest(C.avis[0], C.avis[1], L + ', le rap est trop répétitif.', '<b>À mon avis</b>, le rap est trop répétitif.'),
      aufgaben: ['avis', 'avis', 'avis'] },
    { t: 'Je préfère A à B', kurz: 'préférer A <b>à</b> B: Je préfère le rock <b>au</b> rap · <b>à la</b> pop · <b>à l’</b>électro · <b>aux</b> concerts',
      html: () => lead('Ich mag A lieber als B = <b>Je préfère A à B</b>. Das <b>à</b> verschmilzt mit dem Artikel von B.') +
        schritte(['<b>Artikel von B</b> suchen: le rap · la pop · l’électro · les albums.', '<b>à + Artikel:</b> à + le = <b>au</b> · à + la = <b>à la</b> · à + l’ = <b>à l’</b> · à + les = <b>aux</b>.']) +
        tabelle(['B mit Artikel', 'à + Artikel', 'Beispiel'], [['le rap', '<b>au</b>', F('Je préfère le rock <b>au</b> rap.')], ['la pop', '<b>à la</b>', F('Je préfère le jazz <b>à la</b> pop.')], ['l’électro', '<b>à l’</b>', F('Je préfère la pop <b>à l’</b>électro.')], ['les albums', '<b>aux</b>', F('Je préfère les concerts <b>aux</b> albums.')]]) +
        bspDe([['Je préfère le rock au rap.', 'Ich mag Rock lieber als Rap.'], ['Je préfère les concerts aux albums.', 'Ich mag Konzerte lieber als Alben.']]) +
        achtung('Nicht „je préfère A <s>que</s> B“ und nie „à le“ / „à les“.') +
        soTest(C.pref[0], C.pref[1], 'Je préfère la pop ' + L + ' rock.', 'Je préfère la pop <b>au</b> rock.'),
      aufgaben: ['preferer', 'preferer'] },
    { t: 'Viele Menschen: la plupart, beaucoup de, les gens, on, tout le monde', kurz: '<b>la plupart des</b> jeunes écout<b>ent</b> · <b>beaucoup de</b> gens · <b>les gens</b> pens<b>ent</b> · <b>on</b> écout<b>e</b> · <b>tout le monde</b> chant<b>e</b>',
      html: () => lead('Mit diesen Wörtern sprichst du über eine <b>Gruppe</b>. Achte auf das Verb: Singular oder Plural?') +
        schritte(['<b>Schau auf das Verb</b> im Satz: Endung -e (Singular) oder -ent (Plural)?', 'Singular → <b>on</b> oder <b>tout le monde</b> · Plural → <b>la plupart des</b>, <b>beaucoup de</b>, <b>les gens</b>.', 'Fehlt das Verb? Dann umgekehrt: nach tout le monde / on → <b>-e</b>, nach la plupart des / les gens → <b>-ent</b>.']) +
        tabelle(['Ausdruck', 'heißt', 'Verb', 'Beispiel'], [['<b>la plupart des</b> + Nomen', 'die meisten', 'Plural', F('La plupart des jeunes <b>écoutent</b> du rap.')], ['<b>beaucoup de</b> + Nomen', 'viele', 'Plural', F('Beaucoup de gens <b>disent</b> que …')],
          ['<b>les gens</b>', 'die Leute', 'Plural', F('Les gens <b>pensent</b> que c’est facile.')], ['<b>on</b>', 'man / wir', 'Singular', F('On <b>travaille</b> des heures.')], ['<b>tout le monde</b>', 'alle', 'Singular!', F('Tout le monde <b>chante</b> le refrain.')]]) +
        achtung('<b>tout le monde</b> heißt „alle“, aber das Verb steht im <b>Singular</b>: tout le monde chant<b>e</b>. Und: beaucoup <b>de</b> gens – nicht „beaucoup <s>des</s> gens“.') +
        soTest(C.coll[0], C.coll[1], L + ' élèves écoutent de la musique le soir.', '<b>La plupart des</b> élèves écoutent de la musique le soir.'),
      aufgaben: ['coll', 'coll'] },
    { t: 'tel, telle, tels, telles', kurz: '<b>tel</b> = so ein: un <b>tel</b> concert · une <b>telle</b> voix · de <b>tels</b> morceaux · de <b>telles</b> chansons',
      html: () => lead('<b>tel</b> heißt „so ein / solch“. Es passt sich dem Nomen an – wie ein Adjektiv.') +
        schritte(['<b>Schau auf das Nomen</b> nach der Lücke und auf un / une / de davor.', 'männlich → <b>tel</b> · weiblich → <b>telle</b> · männlich Mehrzahl → <b>tels</b> · weiblich Mehrzahl → <b>telles</b>.']) +
        tabelle(['', 'eins', 'mehrere'], [['männlich', F('un <b>tel</b> concert'), F('de <b>tels</b> morceaux')], ['weiblich', F('une <b>telle</b> voix'), F('de <b>telles</b> chansons')]]) +
        bspDe([['Je n’ai jamais entendu une <b>telle</b> voix !', 'So eine Stimme habe ich noch nie gehört!'], ['Un <b>tel</b> concert, c’est magique.', 'So ein Konzert ist magisch.']]) +
        achtung('Das Geschlecht ist das französische: <b>la</b> voix → tel<b>le</b> (auch wenn es auf Deutsch „die Stimme“ ist) · <b>le</b> rythme → tel.') +
        soTest(C.tel[0], C.tel[1], 'Un ' + L + ' concert, c’est magique.', 'Un <b>tel</b> concert, c’est magique.'),
      aufgaben: ['tel', 'tel'] },
  ],
  karten: {
    avis: { t: 'Meinung sagen', gen: (b) => {
      const [s, r, falsch, auch, grund] = zufall(AVIS), warum = grund + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, falsch, warum, { consigne: C.avis });
      return TL('Ergänze den passenden Ausdruck.', s, [r, ...auch], warum, { consigne: C.avis });
    } },
    preferer: { t: 'préférer A à B', gen: (b) => {
      const gruppe = zufall([STILE, DINGE]), [A, B] = mischen(gruppe).slice(0, 2), [S] = zufall(PREF_S), r = A_ART[B[2]], s = S + ' ' + A[0] + ' ___ ' + B[1] + '.';
      const warum = 'préférer A <b>à</b> B · ' + esc(B[0]) + ' → ' + A_WIE[B[2]] + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, ['au', 'à la', 'à l’', 'aux', 'à le', 'à les'], warum, { consigne: C.pref });
      return TL('Ergänze <b>au, à la, à l’</b> oder <b>aux</b>.', s, r, warum, { consigne: C.pref });
    } },
    coll: { t: 'la plupart, beaucoup, on …', gen: (b) => {
      const [s, r, falsch, auch, grund, verb] = zufall(COLL), warum = grund + ': ' + zeig(s, r);
      if (b < 2) return WL(verb ? '(' + verb + ')' : '', s, r, falsch, warum, { consigne: verb ? C.collV : C.coll });
      return TL(verb ? 'Ergänze <b>' + verb + '</b> im Präsens.' : 'Ergänze die passende Gruppenangabe.', s, [r, ...auch], warum, { consigne: verb ? C.collV : C.coll });
    } },
    tel: { t: 'tel, telle, tels, telles', gen: (b) => {
      const [s, r, nom] = zufall(TEL), warum = nom + ' → <b>' + r + '</b>: ' + zeig(s, r);
      if (b < 2) return WL('', s, r, [], warum, { optionen: ['tel', 'telle', 'tels', 'telles'], consigne: C.tel });
      return TL('Ergänze <b>tel, telle, tels</b> oder <b>telles</b>.', s, r, warum, { consigne: C.tel });
    } },
  },
  test: () => [['avis', 1], ['avis', 1], ['avis', 1], ['preferer', 1], ['preferer', 1], ['coll', 1], ['coll', 1], ['tel', 1], ['tel', 1]],
  spiel: { t: 'Geschmacks-Blitz', sy: '⚡', was: 'au oder aux? tel oder telle? Tipp schnell die richtige Form.', karten: ['preferer', 'tel', 'coll'] },
};

// ---------- Etappe 2: Une chanson qui fait du bien – Gefühle, si / tellement … que, Poesie ----------
// [Satz, Lösung, falsche Optionen, deutsche Bedeutung]
const EMO = [
  ['Cette chanson me ___ triste.', 'rend', ['fait', 'donne', 'rends'], 'Dieses Lied macht mich traurig. – rendre + Adjektiv'],
  ['Ce rythme me donne ___ de danser.', 'envie', ['envier', 'envies', 'avoir envie'], 'Dieser Rhythmus macht mir Lust zu tanzen.'],
  ['Quand j’écoute ce refrain, j’ai des ___.', 'frissons', ['frisson', 'froids', 'frissonnes'], 'Bei diesem Refrain habe ich Gänsehaut.'],
  ['C’était si beau que j’avais les larmes aux ___.', 'yeux', ['œils', 'œil', 'yeuxs'], 'Ich hatte Tränen in den Augen.'],
  ['Cette musique me fait du ___.', 'bien', ['bon', 'bonne', 'beau'], 'Diese Musik tut mir gut.'],
  ['Le soir, je me ___ seule.', 'sens', ['sent', 'sentir', 'suis'], 'Abends fühle ich mich allein.'],
  ['Ses paroles me ___ beaucoup.', 'touchent', ['touche', 'touchons', 'toucher'], 'Ihre Worte berühren mich sehr. – les paroles = Plural'],
  ['Cette chanson ___ rend heureux.', 'me', ['moi', 'je', 'm’'], 'Dieses Lied macht mich glücklich.'],
];
// [Satz, Lösung, falsche Optionen, weitere richtige Lösungen, Erklärung]
const SIQUE = [
  ['Il y a ___ monde que je ne vois pas la scène.', 'tellement de', ['si', 'tellement', 'si de'], [], 'vor einem Nomen (monde) → <b>tellement de</b>'],
  ['La chanson est ___ triste que j’ai les larmes aux yeux.', 'si', ['tellement de', 'si de', 'tel'], ['tellement'], 'vor einem Adjektiv (triste) → <b>si</b> oder tellement'],
  ['J’aime ___ ce groupe !', 'tellement', ['tellement de', 'si', 'tel'], [], 'nach einem Verb (aime) → <b>tellement</b>'],
  ['Il a ___ chansons que je ne les connais pas toutes.', 'tellement de', ['si', 'tellement', 'si de'], [], 'vor einem Nomen (chansons) → <b>tellement de</b>'],
  ['Sa voix est ___ belle que je pleure.', 'si', ['tellement de', 'si de', 'tel'], ['tellement'], 'vor einem Adjektiv (belle) → <b>si</b> oder tellement'],
  ['Il y a ___ bruit que je n’entends rien.', 'tellement de', ['si', 'tellement', 'si de'], [], 'vor einem Nomen (bruit) → <b>tellement de</b>'],
  ['Le rythme est ___ rapide que tout le monde danse.', 'si', ['tellement de', 'si de', 'tel'], ['tellement'], 'vor einem Adjektiv (rapide) → <b>si</b> oder tellement'],
  ['Il y a ___ étoiles que la nuit n’est plus si noire.', 'tellement d’', ['tellement de', 'si', 'tellement'], [], 'vor einem Nomen mit Vokal (étoiles) → <b>tellement d’</b>'],
  ['Je suis ___ fatigué que je m’endors pendant le film.', 'si', ['tellement de', 'si de', 'tel'], ['tellement'], 'vor einem Adjektiv (fatigué) → <b>si</b> oder tellement'],
  ['Nour chante ___ bien que tout le monde se tait.', 'si', ['tellement de', 'si de', 'tel'], ['tellement'], 'vor einem Adverb (bien) → <b>si</b> oder tellement'],
];
// [Satz 1, Satz 2, Kacheln des Ergebnisses]
const QUE = [
  ['Le concert était beau.', 'J’ai pleuré.', ['Le concert', 'était', 'si', 'beau', 'que', 'j’ai pleuré']],
  ['Il y a beaucoup de bruit.', 'Je n’entends rien.', ['Il y a', 'tellement de', 'bruit', 'que', 'je n’entends rien']],
  ['Le rythme est rapide.', 'Tout le monde danse.', ['Le rythme', 'est', 'si', 'rapide', 'que', 'tout le monde danse']],
  ['La voix de Nour est douce.', 'Je m’endors.', ['La voix de Nour', 'est', 'si', 'douce', 'que', 'je m’endors']],
  ['Il y a beaucoup de monde.', 'Je ne vois pas la scène.', ['Il y a', 'tellement de', 'monde', 'que', 'je ne vois pas la scène']],
  ['Les paroles sont tristes.', 'J’ai les larmes aux yeux.', ['Les paroles', 'sont', 'si', 'tristes', 'que', 'j’ai les larmes aux yeux']],
  ['Le film est long.', 'Je m’ennuie.', ['Le film', 'est', 'si', 'long', 'que', 'je m’ennuie']],
  ['Il y a beaucoup de chansons.', 'Je ne les connais pas toutes.', ['Il y a', 'tellement de', 'chansons', 'que', 'je ne les connais pas toutes']],
];
// Reime: [Wort, Reim, Wörter ohne Reim]
const RIME = [['soir', 'noir', ['nuit', 'matin', 'lune']], ['cœur', 'peur', ['tête', 'amour', 'corps']], ['ami', 'nuit', ['lune', 'jour', 'soleil']], ['chanson', 'maison', ['rue', 'ville', 'porte']],
  ['étoile', 'voile', ['mer', 'ciel', 'lune']], ['rêve', 'se lève', ['dort', 'part', 'chante']], ['tête', 'tempête', ['cœur', 'pluie', 'bruit']], ['gris', 'soucis', ['temps', 'nuages', 'vent']],
  ['forte', 'portes', ['murs', 'ville', 'pont']], ['dort', 'sors', ['pars', 'chante', 'rêve']], ['pont', 'chanson', ['mur', 'rive', 'arbre']], ['mer', 'hier', ['eau', 'sable', 'vague']]];
const FIGUR = [['Il est courageux comme un lion.', 'une comparaison'], ['Je suis un pont.', 'une métaphore'], ['Elle chante comme un oiseau.', 'une comparaison'], ['Ma sœur est un soleil.', 'une métaphore'],
  ['Je suis là, je suis là, je suis toujours là.', 'une répétition'], ['Ses cheveux sont noirs comme la nuit.', 'une comparaison'], ['La ville est une jungle.', 'une métaphore'],
  ['Je chante, je chante, je chante pour toi.', 'une répétition'], ['Mon cœur est une tempête.', 'une métaphore'], ['Je suis léger comme une plume.', 'une comparaison'], ['Encore un jour, encore une nuit, encore un rêve.', 'une répétition']];
const FIGUR_WAS = { 'une comparaison': 'mit <b>comme</b> → une comparaison (Vergleich)', 'une métaphore': 'ohne comme: etwas <b>ist</b> etwas anderes → une métaphore', 'une répétition': 'dieselben Wörter kommen wieder → une répétition (Wiederholung)' };
const POEM = 'Ma ville est une forêt de lumière, / je marche, je marche dans la nuit claire. / Mon cœur bat comme un tambour, / il chante pour toi, il chante toujours.';
const E2 = {
  id: 'emotions', t: 'Une chanson qui fait du bien', sy: '🎤', farbe: '#ffd166', ex: 'Ex. 2', punkte: 8,
  imTest: [C.emo, C.sique, C.que, C.poesie],
  regeln: [
    { t: 'Gefühle ausdrücken', kurz: 'Ça me <b>rend</b> triste · Ça me <b>donne envie de</b> danser · Ça me <b>touche</b> · Ça me <b>fait du bien</b> · J’ai <b>des frissons</b> · Je <b>me sens</b> seul(e)',
      html: () => lead('Musik macht etwas mit uns. So sagst du, was ein Lied mit dir macht.') +
        tabelle(['Französisch', 'Deutsch'], [[F('Cette chanson <b>me rend</b> triste.'), 'macht mich traurig'], [F('Ça <b>me donne envie de</b> danser.'), 'macht mir Lust zu tanzen'], [F('Ses paroles <b>me touchent</b>.'), 'berühren mich'],
          [F('Ça <b>me fait du bien</b>.'), 'tut mir gut'], [F('J’ai <b>des frissons</b>.'), 'Ich habe Gänsehaut.'], [F('J’ai <b>les larmes aux yeux</b>.'), 'Ich habe Tränen in den Augen.'], [F('Je <b>me sens</b> seul.'), 'Ich fühle mich allein.']]) +
        schritte(['<b>Lies die deutsche Bedeutung</b> unter dem Satz.', '<b>Such den Ausdruck</b> in der Tabelle und schreib das fehlende Wort.', '<b>Verb passend</b> zur Person: les paroles → touch<b>ent</b> · je → me <b>sens</b>.']) +
        achtung('„macht mich traurig“ heißt <b>me rend</b> triste – nicht „me <s>fait</s> triste“. „tut mir gut“ heißt <b>me fait du bien</b> – nicht „du <s>bon</s>“.') +
        soTest(C.emo[0], C.emo[1], 'Cette chanson me ' + L + ' triste.', 'Cette chanson me <b>rend</b> triste.'),
      aufgaben: ['emotion', 'emotion'] },
    { t: 'si / tellement … que', kurz: '<b>si</b> + Adjektiv + <b>que</b> · <b>tellement de</b> + Nomen + <b>que</b> · Verb + <b>tellement</b>: Sa voix est <b>si</b> belle <b>que</b> je pleure.',
      html: () => lead('Mit <b>si … que</b> und <b>tellement … que</b> sagst du: „so …, dass …“.') +
        schritte(['<b>Schau, was direkt nach der Lücke kommt.</b>', 'Ein Adjektiv oder bien (belle, triste, bien) → <b>si</b> (oder tellement).', 'Ein Nomen (bruit, monde, chansons) → <b>tellement de</b>, vor Vokal <b>tellement d’</b>. Steht die Lücke nach einem Verb (j’aime …) → <b>tellement</b>.']) +
        tabelle(['danach kommt', 'Wort', 'Beispiel'], [['ein Adjektiv', '<b>si</b> (oder tellement)', F('Sa voix est <b>si</b> belle <b>que</b> je pleure.') + de('Ihre Stimme ist so schön, dass ich weine.')], ['ein Nomen', '<b>tellement de / d’</b>', F('Il y a <b>tellement de</b> monde <b>que</b> je ne vois rien.') + de('Es sind so viele Leute da, dass ich nichts sehe.')], ['nach einem Verb', '<b>tellement</b>', F('J’aime <b>tellement</b> ce groupe !') + de('Ich mag diese Band so sehr!')]]) +
        achtung('Vor einem Nomen <b>immer mit de</b>: tellement <b>de</b> bruit, tellement <b>d’</b>étoiles – nie „si de“.') +
        soTest(C.sique[0], C.sique[1], 'Il y a ' + L + ' bruit que je n’entends rien.', 'Il y a <b>tellement de</b> bruit que je n’entends rien.'),
      aufgaben: ['sique', 'sique'] },
    { t: 'Zwei Sätze → ein Satz mit … que', kurz: 'Le concert était beau. J’ai pleuré. → Le concert était <b>si</b> beau <b>que</b> j’ai pleuré.',
      html: () => lead('Im Test machst du oft aus <b>zwei</b> Sätzen <b>einen</b>.') +
        schritte(['<b>Erster Satz:</b> vor das Adjektiv kommt <b>si</b> · aus beaucoup de wird <b>tellement de</b>.', 'Den Punkt streichen, <b>que</b> dazwischen.', '<b>Zweiter Satz</b> klein weiter: … que <b>j’</b>ai pleuré.']) +
        tabelle(['zwei Sätze', 'ein Satz'], [['Le concert était beau. J’ai pleuré.', F('Le concert était <b>si</b> beau <b>que</b> j’ai pleuré.') + de('Das Konzert war so schön, dass ich geweint habe.')], ['Il y a beaucoup de bruit. Je n’entends rien.', F('Il y a <b>tellement de</b> bruit <b>que</b> je n’entends rien.') + de('Es ist so laut, dass ich nichts höre.')]]) +
        achtung('Nach dem Adjektiv steht <b>que</b> – nicht „qui“.') +
        soTest(C.que[0], C.que[1], 'Le rythme est rapide. Tout le monde danse.', 'Le rythme est <b>si</b> rapide <b>que</b> tout le monde danse.'),
      aufgaben: ['phraseQue', 'phraseQue'] },
    { t: 'Die Werkzeuge der Poesie', kurz: 'la <b>rime</b> (soir – noir) · la <b>comparaison</b> (fort <b>comme</b> un lion) · la <b>métaphore</b> (Je suis un pont.) · la <b>répétition</b> · le <b>vers</b> · la <b>strophe</b>',
      html: () => lead('Lieder, Slams und Gedichte spielen mit Klängen und Bildern. Lies das kleine Gedicht:') +
        textKasten('Ma ville la nuit', esc(POEM).replace(/ \/ /g, '<br>')) + ' ' + hoerKnopf(POEM.replace(/ \/ /g, ' ')) +
        tabelle(['Werkzeug', 'was ist das?', 'im Gedicht'], [['la <b>rime</b>', 'Reim: gleicher Klang am Ende', 'lumière – claire · tambour – toujours'], ['la <b>comparaison</b>', 'Vergleich mit <b>comme</b>', 'Mon cœur bat <b>comme</b> un tambour.'],
          ['la <b>métaphore</b>', 'Bild ohne comme: A <b>ist</b> B', 'Ma ville <b>est</b> une forêt de lumière.'], ['la <b>répétition</b>', 'Wiederholung', 'je marche, je marche']]) +
        schritte(['Steht <b>comme</b> da? → comparaison.', 'Kein comme, aber „A <b>ist</b> B“? → métaphore. Kommen Wörter <b>mehrmals</b>? → répétition.', 'Reim: Sprich die Wörter laut 🔊 – klingt das <b>Ende</b> gleich?']) +
        achtung('Beim Reim zählt der <b>Klang</b>, nicht die Schreibung: gris – soucis reimen sich.') +
        soTest(C.poesie[0], C.poesie[1], '« Il est courageux comme un lion. » C’est …', '<b>une comparaison</b> (mit comme)'),
      aufgaben: ['poesie', 'poesie'] },
  ],
  karten: {
    emotion: { t: 'Gefühle ausdrücken', gen: (b) => {
      const [s, r, falsch, de] = zufall(EMO), warum = esc(de) + ' → ' + zeig(s, r);
      if (b < 2) return WL('<br>= ' + esc(de), s, r, falsch, warum, { consigne: C.emo });
      return TL('Ergänze: <i>' + esc(de) + '</i>', s, r, warum, { consigne: C.emo });
    } },
    sique: { t: 'si, tellement, tellement de', gen: (b) => {
      const [s, r, falsch, auch, grund] = zufall(SIQUE), warum = grund + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, falsch, warum, { consigne: C.sique });
      return TL('Ergänze <b>si, tellement</b> oder <b>tellement de</b>.', s, [r, ...auch], warum, { consigne: C.sique });
    } },
    phraseQue: { t: 'Zwei Sätze → si … que', gen: (b) => {
      const [a1, a2, k] = zufall(QUE), r = k.join(' ') + '.', mitSi = k.includes('si');
      const tausch = (a, c) => k.map((x) => (x === a ? c : x)).join(' ') + '.';
      const falsch = mitSi ? [tausch('si', 'tellement de'), tausch('si', 'si de'), tausch('que', 'qui')] : [tausch('tellement de', 'si'), tausch('tellement de', 'tellement'), tausch('que', 'qui')];
      const warum = (mitSi ? 'Adjektiv → <b>si</b> … que' : 'Nomen → <b>tellement de</b> … que') + ': <b>' + esc(r) + '</b>';
      const frage = 'Mach einen Satz: <i>' + esc(a1) + ' ' + esc(a2) + '</i>';
      if (b === 0) return W(frage, r, falsch, warum, { consigne: C.que, hoerNach: r });
      if (b === 1) return K(frage + '<br><small>Bau den Satz.</small>', k, [mitSi ? 'tellement de' : 'si'], [k.join(' ')], warum, { consigne: C.que, hoerNach: r });
      return T(frage, mitSi ? [r, tausch('si', 'tellement')] : r, warum, { breit: true, consigne: C.que, hoerNach: r });
    } },
    poesie: { t: 'Reim, Vergleich, Metapher', gen: () => {
      if (Math.random() < 0.5) {
        const [w, r, falsch] = zufall(RIME);
        return W('Quel mot rime avec « <b>' + esc(w) + '</b> » ? ' + hoerKnopf(w), r, falsch, '« ' + esc(w) + ' » und « <b>' + esc(r) + '</b> » enden gleich (gleicher Klang) → une rime.', { consigne: ['Quel mot rime ? Choisis.', 'Welches Wort reimt sich? Wähle.'], hoerNach: w + ', ' + r });
      }
      const [v, r] = zufall(FIGUR);
      return W('« ' + esc(v) + ' » ' + hoerKnopf(v) + '<br>C’est …', r, [], FIGUR_WAS[r] + '.', { optionen: ['une comparaison', 'une métaphore', 'une répétition'], consigne: ['Comparaison, métaphore ou répétition ?', 'Vergleich, Metapher oder Wiederholung?'] });
    } },
  },
  test: () => [['emotion', 1], ['emotion', 1], ['sique', 1], ['sique', 1], ['phraseQue', 2], ['poesie', 1], ['poesie', 1]],
};

// ---------- Etappe 3: Ailleurs, c’est comment ? – Vergleiche und Gegensätze ----------
// [Satz, Zeichen, Lösung]
const COMPADJ = [
  ['Le Québec est ___ froid que le Luxembourg.', '+', 'plus'], ['Les journées au Québec sont ___ longues qu’au Luxembourg.', '=', 'aussi'], ['L’hiver au Luxembourg est ___ froid qu’au Québec.', '–', 'moins'],
  ['La veste C est ___ chère que la veste A.', '+', 'plus'], ['Le rap est ___ populaire que le rock.', '+', 'plus'], ['Le jazz est ___ populaire que la pop.', '–', 'moins'],
  ['Mon frère est ___ grand que moi : nous faisons 1,60 m tous les deux.', '=', 'aussi'], ['Le Brésil est ___ grand que le Luxembourg.', '+', 'plus'], ['La guitare est ___ lourde que la batterie.', '–', 'moins'],
  ['Cette chanson est ___ triste que l’autre : les deux me font pleurer.', '=', 'aussi'], ['Le bus est ___ rapide que le vélo.', '+', 'plus'], ['Le slam est ___ connu que le rap.', '–', 'moins'],
];
const ZEICHEN = { '+': 'mehr (+) → <b>plus</b>', '=': 'gleich (=) → <b>aussi</b>', '–': 'weniger (–) → <b>moins</b>' };
// [Satz, Lösung] – Mengen
const COMPNOM = [
  ['Au Sénégal, il y a souvent ___ élèves par classe qu’ici.', 'plus d’', '+'], ['Le Luxembourg a ___ habitants que le Brésil.', 'moins d’', '–'], ['Ici, il y a ___ pâtisseries qu’au Québec.', 'autant de', '='],
  ['Vous parlez ___ langues que nous.', 'plus de', '+'], ['J’ai ___ temps libre que mon frère.', 'moins de', '–'], ['Ma sœur a ___ livres que moi.', 'autant de', '='],
  ['Dans la chorale, il y a ___ filles que de garçons.', 'plus de', '+'], ['Les adultes écoutent ___ musique que les jeunes.', 'moins de', '–'], ['Au Japon, il y a ___ clubs après l’école qu’ici.', 'plus de', '+'],
  ['Notre école a ___ élèves que l’école de Félix.', 'autant d’', '='],
];
// [Satz, Lösung, falsche Optionen, Erklärung]
const MEILLEUR = [
  ['Les pâtisseries d’ici sont ___ qu’au Québec.', 'meilleures', ['plus bonnes', 'meilleurs', 'meilleure'], 'bon → <b>meilleur</b>; les pâtisseries (f. Pl.) → meilleur<b>es</b>'],
  ['Nour chante ___ que moi.', 'mieux', ['meilleur', 'plus bien', 'meilleure'], 'chanter (Verb) + bien → <b>mieux</b>'],
  ['Ce morceau est ___ que l’autre.', 'meilleur', ['plus bon', 'meilleure', 'meilleurs'], 'le morceau (Nomen, m.) + bon → <b>meilleur</b>'],
  ['Je danse ___ qu’avant.', 'mieux', ['meilleur', 'plus bien', 'meilleure'], 'danser (Verb) + bien → <b>mieux</b>'],
  ['Tu joues ___ de la guitare que l’année dernière.', 'mieux', ['meilleur', 'plus bien', 'meilleure'], 'jouer (Verb) + bien → <b>mieux</b>'],
  ['C’est le ___ concert de l’année !', 'meilleur', ['plus bon', 'meilleure', 'mieux'], 'le concert (m.) → <b>le meilleur</b> concert'],
  ['Les élèves écrivent ___ après l’atelier.', 'mieux', ['meilleurs', 'plus bien', 'meilleur'], 'écrire (Verb) + bien → <b>mieux</b>'],
  ['Ma note est ___ qu’au dernier test.', 'meilleure', ['plus bonne', 'meilleur', 'meilleures'], 'la note (f.) + bon → <b>meilleure</b>'],
  ['Avec un bon casque, on entend ___.', 'mieux', ['meilleur', 'plus bien', 'meilleure'], 'entendre (Verb) + bien → <b>mieux</b>'],
  ['C’est la ___ chanson de l’album.', 'meilleure', ['plus bonne', 'meilleur', 'mieux'], 'la chanson (f.) → <b>la meilleure</b> chanson'],
];
// [Satz, Lösung, falsche Optionen, weitere richtige Lösungen, Erklärung]
const OPPO = [
  ['Au Japon, l’école commence en avril, ___ au Luxembourg, elle commence en septembre.', 'alors qu’', ['alors que', 'donc', 'parce qu’'], ['tandis qu’', 'mais'], 'Gegensatz im selben Satz → <b>alors que</b>, vor Vokal <b>alors qu’</b>'],
  ['Félix parle deux langues, ___ Yusuf en parle cinq.', 'alors que', ['donc', 'parce que', 'alors qu’'], ['tandis que', 'mais'], 'Gegensatz im selben Satz → <b>alors que</b> (während)'],
  ['Un groupe vient le matin, ___ l’autre vient l’après-midi.', 'tandis que', ['donc', 'parce que', 'tandis qu’'], ['alors que', 'mais', 'et'], 'Gegensatz im selben Satz → <b>tandis que</b> (während)'],
  ['Il fait très froid au Québec. ___, l’école est bien chauffée.', 'Par contre', ['Donc', 'Parce que', 'Alors que'], ['Mais', 'Pourtant'], 'neuer Satz mit Gegensatz → <b>Par contre</b>, … (dagegen)'],
  ['À l’école, Aminata parle français, ___ à la maison, elle parle wolof.', 'mais', ['donc', 'parce que', 'pour'], ['alors qu’', 'tandis qu’', 'par contre'], 'Gegensatz → <b>mais</b> (aber)'],
  ['Moi, j’adore le rap, ___ mon frère préfère le rock.', 'alors que', ['donc', 'parce que', 'pour'], ['tandis que', 'mais'], 'Gegensatz im selben Satz → <b>alors que</b>'],
  ['Les billets de concert coûtent cher. ___, l’atelier slam est gratuit.', 'Par contre', ['Donc', 'Parce que', 'Alors que'], ['Mais'], 'neuer Satz mit Gegensatz → <b>Par contre</b>, …'],
  ['Au Brésil, on parle portugais, ___ au Québec, on parle français.', 'alors qu’', ['alors que', 'donc', 'parce qu’'], ['tandis qu’', 'mais', 'par contre'], 'Gegensatz → <b>alors que</b>, vor Vokal <b>alors qu’</b>'],
];
const E3 = {
  id: 'comparer', t: 'Ailleurs, c’est comment ?', sy: '🌍', farbe: '#ff8a8a', ex: 'Ex. 3', punkte: 9,
  imTest: [C.compAdj, C.compNom, C.meilleur, C.oppo],
  regeln: [
    { t: 'plus / aussi / moins + Adjektiv + que', kurz: '+ <b>plus</b> froid <b>que</b> · = <b>aussi</b> long <b>que</b> · – <b>moins</b> cher <b>que</b> (vor Vokal: qu’)',
      html: () => lead('Mit einem <b>Adjektiv</b> (froid, grand, populaire) vergleichst du so:') +
        schritte(['<b>Schau auf das Zeichen</b> in Klammern: (+), (=) oder (–).', '(+) → <b>plus</b> · (=) → <b>aussi</b> · (–) → <b>moins</b>.', 'Danach Adjektiv + <b>que</b> (vor Vokal <b>qu’</b>).']) +
        tabelle(['', 'Wort', 'Beispiel'], [['+ mehr', '<b>plus</b> … que', F('Le Québec est <b>plus</b> froid <b>que</b> le Luxembourg.') + de('Québec ist kälter als Luxemburg.')], ['= gleich', '<b>aussi</b> … que', F('Les journées sont <b>aussi</b> longues <b>qu’</b>au Québec.') + de('Die Tage sind genauso lang wie in Québec.')], ['– weniger', '<b>moins</b> … que', F('Le slam est <b>moins</b> connu <b>que</b> le rap.') + de('Slam ist weniger bekannt als Rap.')]]) +
        achtung('Mit Adjektiv heißt „genauso“ <b>aussi</b> – nicht „autant“. Das Adjektiv passt sich an: les journées sont longu<b>es</b>.') +
        soTest(C.compAdj[0], C.compAdj[1], 'Le Brésil est ' + L + ' grand que le Luxembourg. (+)', 'Le Brésil est <b>plus</b> grand que le Luxembourg.'),
      aufgaben: ['compAdj', 'compAdj'] },
    { t: 'Mengen vergleichen: plus de, autant de, moins de', kurz: '+ <b>plus de</b> langues · = <b>autant de</b> pâtisseries · – <b>moins d’</b>élèves … <b>que</b>',
      html: () => lead('Mit einem <b>Nomen</b> (wie viele?) brauchst du <b>de</b> – vor einem Vokal <b>d’</b>.') +
        schritte(['<b>Zeichen</b> in Klammern: (+) → <b>plus de</b> · (=) → <b>autant de</b> · (–) → <b>moins de</b>.', '<b>Beginnt das Nomen mit einem Vokal</b> (élèves, habitants)? → <b>d’</b>: plus d’élèves.']) +
        tabelle(['', 'Wort', 'Beispiel'], [['+ mehr', '<b>plus de</b>', F('Vous parlez <b>plus de</b> langues <b>que</b> nous.') + de('Ihr sprecht mehr Sprachen als wir.')], ['= gleich viel', '<b>autant de</b>', F('Il y a <b>autant de</b> pâtisseries qu’au Québec.') + de('Es gibt genauso viele Konditoreien wie in Québec.')], ['– weniger', '<b>moins de / d’</b>', F('Le Luxembourg a <b>moins d’</b>habitants que le Brésil.') + de('Luxemburg hat weniger Einwohner als Brasilien.')]]) +
        achtung('Vor einem Nomen heißt „genauso viel“ <b>autant de</b> – nicht „aussi de“. Und das <b>de</b> nicht vergessen: plus <b>de</b> langues.') +
        soTest(C.compNom[0], C.compNom[1], 'Vous parlez ' + L + ' langues que nous. <small>(+)</small>', 'Vous parlez <b>plus de</b> langues que nous.'),
      aufgaben: ['compNom', 'compNom'] },
    { t: 'bon → meilleur · bien → mieux', kurz: '<b>bon</b> (Adjektiv) → <b>meilleur(e)(s)</b> · <b>bien</b> (Adverb, beim Verb) → <b>mieux</b> · nie „plus bon“, nie „plus bien“',
      html: () => lead('Zwei Ausnahmen: „besser“ heißt <b>meilleur</b> oder <b>mieux</b>.') +
        schritte(['Geht es um ein <b>Ding</b> (le concert, la note, les pâtisseries)? → <b>meilleur</b>, mit Endung: -e (f.), -s (m. Pl.), -es (f. Pl.).', 'Geht es darum, <b>wie</b> jemand etwas tut (chanter, danser, entendre)? → <b>mieux</b>.']) +
        tabelle(['', 'beschreibt', 'besser', 'Beispiel'], [['bon', 'ein Nomen', '<b>meilleur</b> · meilleure · meilleurs · meilleures', F('Les pâtisseries sont <b>meilleures</b>.') + de('Die Kuchen sind besser.')], ['bien', 'ein Verb', '<b>mieux</b> (bleibt immer gleich)', F('Nour chante <b>mieux</b> que moi.') + de('Nour singt besser als ich.')]]) +
        achtung('Nie „plus bon“ oder „plus bien“. <b>le</b> meilleur concert · <b>la</b> meilleur<b>e</b> chanson.') +
        soTest(C.meilleur[0], C.meilleur[1], 'Nour chante ' + L + ' que moi.', 'Nour chante <b>mieux</b> que moi.'),
      aufgaben: ['meilleur', 'meilleur'] },
    { t: 'Gegensätze: alors que, tandis que, par contre, mais', kurz: '<b>alors que</b> / <b>tandis que</b> = während (im selben Satz) · <b>Par contre</b>, … = dagegen (neuer Satz) · <b>mais</b> = aber',
      html: () => lead('Wenn du zwei Länder vergleichst, zeigst du Unterschiede.') +
        schritte(['<b>Steht die Lücke am Anfang eines neuen Satzes</b> (nach einem Punkt)? → <b>Par contre</b>, …', '<b>Mitten im Satz</b> (nach einem Komma)? → <b>alors que</b> / <b>tandis que</b> (oder mais).', 'Vor einem Vokal: alors <b>qu’</b>, tandis <b>qu’</b>.']) +
        tabelle(['Wort', 'wo?', 'Beispiel'], [['<b>alors que</b>', 'mitten im Satz', F('Félix parle deux langues, <b>alors que</b> Yusuf en parle cinq.') + de('Félix spricht zwei Sprachen, während Yusuf fünf spricht.')], ['<b>tandis que</b>', 'mitten im Satz', F('Un groupe vient le matin, <b>tandis que</b> l’autre vient l’après-midi.') + de('Eine Gruppe kommt morgens, während die andere nachmittags kommt.')],
          ['<b>par contre</b>', 'Anfang eines neuen Satzes', F('Il fait froid. <b>Par contre</b>, l’école est chauffée.')], ['<b>mais</b>', 'mitten im Satz', F('On parle français, <b>mais</b> aussi wolof.')]]) +
        achtung('<b>donc</b> (also) und <b>parce que</b> (weil) sind <b>keine</b> Gegensätze.') +
        soTest(C.oppo[0], C.oppo[1], 'Félix parle deux langues, ' + L + ' Yusuf en parle cinq.', 'Félix parle deux langues, <b>alors que</b> Yusuf en parle cinq.'),
      aufgaben: ['oppo', 'oppo'] },
  ],
  karten: {
    compAdj: { t: 'plus, aussi, moins … que', gen: (b) => {
      const [s, z, r] = zufall(COMPADJ), warum = ZEICHEN[z] + ': ' + zeig(s, r);
      if (b < 2) return WL('(' + z + ')', s, r, [], warum, { optionen: ['plus', 'aussi', 'moins', 'autant'], consigne: C.compAdj });
      return TL('Ergänze <b>plus, aussi</b> oder <b>moins</b>. (' + z + ')', s, r, warum, { consigne: C.compAdj });
    } },
    compNom: { t: 'plus de, autant de, moins de', gen: (b) => {
      const [s, r, z] = zufall(COMPNOM), elid = /’$/.test(r), basis = r.replace(/ d(e|’)$/, ''), anders = basis + (elid ? ' de' : ' d’');
      const falsch = [basis, anders, basis === 'autant' ? 'aussi ' + (elid ? 'd’' : 'de') : (basis === 'plus' ? 'moins ' : 'plus ') + (elid ? 'd’' : 'de')];
      const warum = '(' + z + ') mit Nomen → <b>' + basis + ' de</b>' + (elid ? ', vor Vokal <b>' + r + '</b>' : '') + ': ' + zeig(s, r);
      if (b < 2) return WL('(' + z + ')', s, r, falsch, warum, { consigne: C.compNom });
      return TL('Ergänze <b>plus de, autant de</b> oder <b>moins de</b>. (' + z + ')', s, r, warum, { consigne: C.compNom });
    } },
    meilleur: { t: 'meilleur oder mieux?', gen: (b) => {
      const [s, r, falsch, grund] = zufall(MEILLEUR), warum = grund + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, falsch, warum, { consigne: C.meilleur });
      return TL('Ergänze <b>meilleur</b> (mit der richtigen Endung) oder <b>mieux</b>.', s, r, warum, { consigne: C.meilleur });
    } },
    oppo: { t: 'alors que, tandis que, par contre', gen: (b) => {
      const [s, r, falsch, auch, grund] = zufall(OPPO), warum = grund + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, falsch, warum, { consigne: C.oppo });
      return TL('Ergänze das passende Wort für den Gegensatz.', s, [r, ...auch], warum, { consigne: C.oppo });
    } },
  },
  test: () => [['compAdj', 1], ['compAdj', 1], ['compNom', 1], ['compNom', 1], ['meilleur', 1], ['meilleur', 1], ['oppo', 1], ['oppo', 1], ['oppo', 1]],
  spiel: { t: 'Vergleichs-Blitz', sy: '🌍', was: 'plus, aussi, moins? meilleur oder mieux? Tipp schnell das richtige Wort.', karten: ['compAdj', 'compNom', 'meilleur'] },
};

// ---------- Etappe 4: On fait une enquête ! – Fragen stellen, höflich mit vous, devoir und il faut ----------
// [Frage mit Lücke und Antwort, Lösung, falsche Optionen, Erklärung]
const QUEST = [
  ['___ musique écoutes-tu ? – Du rap.', 'Quelle', ['Quel', 'Quels', 'Qu’est-ce que'], 'la musique (f.) → <b>Quelle</b>'],
  ['___ instrument joues-tu ? – La guitare.', 'Quel', ['Quelle', 'Quels', 'Combien de'], 'l’instrument (m.) → <b>Quel</b>'],
  ['___ styles préfères-tu ? – Le rap et la pop.', 'Quels', ['Quel', 'Quelles', 'Qu’est-ce que'], 'les styles (m. Pl.) → <b>Quels</b>'],
  ['___ chanteuses aimes-tu ? – Nour et Lou.', 'Quelles', ['Quels', 'Quelle', 'Qu’est-ce que'], 'les chanteuses (f. Pl.) → <b>Quelles</b>'],
  ['___ temps écoutes-tu de la musique par jour ? – Deux heures.', 'Combien de', ['Combien', 'Quel', 'Combien du'], 'eine Menge (wie viel?) → <b>Combien de</b>'],
  ['___ fois par an vas-tu au concert ? – Deux fois.', 'Combien de', ['Combien', 'Quelle', 'Combien des'], 'eine Zahl (wie oft?) → <b>Combien de</b>'],
  ['___ écoutes-tu de la musique ? – Dans ma chambre.', 'Où', ['Quand', 'Pourquoi', 'Comment'], 'ein Ort → <b>Où</b>'],
  ['___ aimes-tu ce groupe ? – Parce que les paroles sont belles.', 'Pourquoi', ['Comment', 'Quand', 'Où'], 'ein Grund (parce que) → <b>Pourquoi</b>'],
  ['___ tu joues d’un instrument ? – Oui, du piano.', 'Est-ce que', ['Qu’est-ce que', 'Est-ce', 'Quel'], 'Antwort oui / non → <b>Est-ce que</b>'],
  ['___ écoutez-vous de la musique ? – Le soir.', 'Quand', ['Combien', 'Pourquoi', 'Quel'], 'eine Zeit → <b>Quand</b>'],
];
// [tu-Frage, richtige vous-Fragen, falsche, Kacheln, falsche Kachel]
const VOUS = [
  ['Tu écoutes quelle musique ?', ['Quelle musique écoutez-vous ?', 'Quelle musique est-ce que vous écoutez ?', 'Vous écoutez quelle musique ?'], ['Quelle musique écoutes-vous ?', 'Quelle musique écoutez-tu ?', 'Quelle musique écoute-vous ?'], ['Quelle', 'musique', 'écoutez-vous'], 'écoutes-tu'],
  ['Tu joues d’un instrument ?', ['Est-ce que vous jouez d’un instrument ?', 'Jouez-vous d’un instrument ?', 'Vous jouez d’un instrument ?'], ['Est-ce que vous jouer d’un instrument ?', 'Est-ce que vous joues d’un instrument ?', 'Est-ce que tu jouez d’un instrument ?'], ['Est-ce que', 'vous', 'jouez', 'd’un instrument'], 'joues'],
  ['Tu vas souvent au concert ?', ['Est-ce que vous allez souvent au concert ?', 'Allez-vous souvent au concert ?', 'Vous allez souvent au concert ?'], ['Est-ce que vous vas souvent au concert ?', 'Est-ce que vous allé souvent au concert ?', 'Est-ce que tu allez souvent au concert ?'], ['Est-ce que', 'vous', 'allez', 'souvent', 'au concert'], 'vas'],
  ['Pourquoi tu aimes ce groupe ?', ['Pourquoi aimez-vous ce groupe ?', 'Pourquoi est-ce que vous aimez ce groupe ?'], ['Pourquoi aimes-vous ce groupe ?', 'Pourquoi aimez-tu ce groupe ?', 'Pourquoi aime-vous ce groupe ?'], ['Pourquoi', 'aimez-vous', 'ce groupe'], 'aimes-tu'],
  ['Tu écoutes de la musique combien de temps par jour ?', ['Combien de temps écoutez-vous de la musique par jour ?', 'Combien de temps est-ce que vous écoutez de la musique par jour ?'], ['Combien de temps écoutes-vous de la musique par jour ?', 'Combien de temps écoutez-tu de la musique par jour ?', 'Combien de temps écoute-vous de la musique par jour ?'], ['Combien de temps', 'écoutez-vous', 'de la musique', 'par jour'], 'écoutes-tu'],
  ['Tu as une minute ?', ['Vous avez une minute ?', 'Avez-vous une minute ?', 'Est-ce que vous avez une minute ?'], ['Vous as une minute ?', 'Avez-tu une minute ?', 'As-vous une minute ?'], ['Est-ce que', 'vous', 'avez', 'une minute'], 'as'],
  ['Où tu écoutes de la musique ?', ['Où écoutez-vous de la musique ?', 'Où est-ce que vous écoutez de la musique ?'], ['Où écoutes-vous de la musique ?', 'Où écoutez-tu de la musique ?', 'Où écoute-vous de la musique ?'], ['Où', 'écoutez-vous', 'de la musique'], 'écoutes-tu'],
  ['Tu préfères le rap ou le jazz ?', ['Est-ce que vous préférez le rap ou le jazz ?', 'Préférez-vous le rap ou le jazz ?', 'Vous préférez le rap ou le jazz ?'], ['Est-ce que vous préfères le rap ou le jazz ?', 'Préférez-tu le rap ou le jazz ?', 'Est-ce que vous préféré le rap ou le jazz ?'], ['Est-ce que', 'vous', 'préférez', 'le rap', 'ou le jazz'], 'préfères'],
];
const DEV_FORMEN = ['dois', 'doit', 'devons', 'devez', 'doivent', 'devont', 'doient'];
// [Satz, Lösung, Person]
const DEV = [
  ['Dans l’atelier, on ___ respecter les autres.', 'doit', 'on'], ['Nous ___ interroger cent vingt élèves.', 'devons', 'nous'], ['Les élèves ___ répondre honnêtement.', 'doivent', 'ils'],
  ['Tu ___ poser des questions claires.', 'dois', 'tu'], ['Je ___ noter toutes les réponses.', 'dois', 'je'], ['Vous ___ parler plus fort, s’il vous plaît.', 'devez', 'vous'],
  ['Amira ___ compter les résultats.', 'doit', 'elle'], ['Ben et Amira ___ présenter l’enquête samedi.', 'doivent', 'ils'], ['On ne ___ pas se moquer des autres.', 'doit', 'on'],
];
const FAUT = ['Pour une bonne enquête, ___ poser des questions claires.', 'À un concert, ___ mettre des bouchons d’oreilles.', 'Après une heure de musique, ___ faire une pause.', 'Dans un exposé, ___ parler lentement et regarder le public.'];
const E4 = {
  id: 'enquete', t: 'On fait une enquête !', sy: '🎙', farbe: '#7dffb0', ex: 'Ex. 4', punkte: 8,
  imTest: [C.quest, C.vous, C.devoir],
  regeln: [
    { t: 'Fragen stellen', kurz: '<b>Quel / Quelle / Quels / Quelles</b> + Nomen · <b>Combien de</b> · <b>Où</b> · <b>Quand</b> · <b>Pourquoi</b> · <b>Est-ce que</b> (Antwort oui / non)',
      html: () => lead('Für eine Umfrage brauchst du gute Fragen. Schau auf die <b>Antwort</b>: Sie zeigt dir das Fragewort.') +
        schritte(['<b>Lies die Antwort</b> nach dem Strich (–).', 'Ort → <b>Où</b> · Zeit → <b>Quand</b> · Grund (parce que) → <b>Pourquoi</b> · Zahl, Menge → <b>Combien de</b> · oui / non → <b>Est-ce que</b>.', 'Steht ein <b>Nomen</b> nach der Lücke (musique, instrument)? → <b>Quel</b>, passend zum Nomen.']) +
        tabelle(['Fragewort', 'fragt nach', 'Beispiel'], [['<b>Quel</b> / <b>Quelle</b> / <b>Quels</b> / <b>Quelles</b>', 'welche(r)? – passt zum Nomen', F('<b>Quelle</b> musique écoutes-tu ?') + de('Welche Musik hörst du?')], ['<b>Combien de</b>', 'wie viel? wie viele?', F('<b>Combien de</b> temps écoutes-tu de la musique ?') + de('Wie lange hörst du Musik?')],
          ['<b>Où</b> · <b>Quand</b> · <b>Pourquoi</b>', 'Ort · Zeit · Grund', F('<b>Pourquoi</b> aimes-tu ce groupe ?')], ['<b>Est-ce que</b>', 'Antwort oui / non', F('<b>Est-ce que</b> tu joues d’un instrument ?')]]) +
        achtung('<b>Quel</b> passt sich dem Nomen an: quel<b>le</b> musique (f.), quel<b>s</b> styles (m. Pl.), quel<b>les</b> chanteuses (f. Pl.).') +
        soTest(C.quest[0], C.quest[1], L + ' musique écoutes-tu ? – Du rap.', '<b>Quelle</b> musique écoutes-tu ?'),
      aufgaben: ['quest', 'quest', 'quest'] },
    { t: 'Höflich fragen mit vous', kurz: 'Erwachsene fragst du mit <b>vous</b>: Quelle musique <b>écoutez-vous</b> ? · <b>Est-ce que vous</b> jouez d’un instrument ? · <b>Vous avez</b> une minute ?',
      html: () => lead('Bei Erwachsenen (Lehrer, Sekretärin, Leute auf der Straße) fragst du mit <b>vous</b>.') +
        schritte(['<b>tu</b> → <b>vous</b>.', '<b>Verb</b> auf <b>-ez</b>: tu écoutes → vous écout<b>ez</b> (aber: vous <b>avez</b>, vous <b>allez</b>).', '<b>Am einfachsten:</b> Est-ce que vous … ? Oder umgedreht mit Bindestrich: écoutez<b>-vous</b> ?']) +
        tabelle(['mit tu (Freunde)', 'mit vous (Erwachsene)'], [['Tu écoutes quelle musique ?', F('Quelle musique <b>écoutez-vous</b> ?') + de('Welche Musik hören Sie?')], ['Tu joues d’un instrument ?', F('<b>Est-ce que vous jouez</b> d’un instrument ?') + de('Spielen Sie ein Instrument?')], ['Tu as une minute ?', F('<b>Vous avez</b> une minute ?') + de('Haben Sie eine Minute?')]]) +
        bspDe([['Excusez-moi, on fait une enquête. Vous avez une minute ?', 'Entschuldigung, wir machen eine Umfrage. Haben Sie eine Minute?']]) +
        achtung('Bleib bei vous: écout<b>ez</b>-<b>vous</b> – nicht „écoutes-vous“ und nicht „écoutez-tu“.') +
        soTest(C.vous[0], C.vous[1], 'Tu joues d’un instrument ?', 'Est-ce que vous jouez d’un instrument ?'),
      aufgaben: ['vous', 'vous'] },
    { t: 'devoir und il faut', kurz: 'je <b>dois</b> · tu <b>dois</b> · il / on <b>doit</b> · nous <b>devons</b> · vous <b>devez</b> · ils <b>doivent</b> · <b>il faut</b> + Grundform',
      html: () => lead('Regeln und Pflichten sagst du mit <b>devoir</b> (müssen) oder <b>il faut</b> (man muss). Danach kommt ein Verb in der <b>Grundform (Infinitiv)</b>.') +
        schritte(['Steht in Klammern <b>(man muss)</b>? → <b>il faut</b>.', 'Steht <b>(devoir)</b>? → Person bestimmen und die Form aus der Tabelle nehmen: on → <b>doit</b>, les élèves → <b>doivent</b>.']) +
        tabelle(['', 'devoir'], [['je / tu', '<b>dois</b>'], ['il / elle / on', '<b>doit</b>'], ['nous', '<b>devons</b>'], ['vous', '<b>devez</b>'], ['ils / elles', '<b>doivent</b>']]) +
        bspDe([['Dans l’atelier, on <b>doit</b> respecter les autres.', 'Im Workshop muss man die anderen respektieren.'], ['<b>Il faut</b> écouter jusqu’au bout.', 'Man muss bis zum Ende zuhören.']]) +
        achtung('ils <b>doivent</b> – nicht „devont“. Nach <b>il faut</b> kommt die Grundform direkt – ohne „de“ und ohne „que“.') +
        soTest(C.devoir[0], C.devoir[1], 'Nous ' + L + ' interroger cent vingt élèves.', 'Nous <b>devons</b> interroger cent vingt élèves.'),
      aufgaben: ['devoir', 'devoir', 'devoir'] },
  ],
  karten: {
    quest: { t: 'Fragewörter', gen: (b) => {
      const [s, r, falsch, grund] = zufall(QUEST), warum = grund + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, falsch, warum, { consigne: C.quest });
      return TL('Ergänze das passende Fragewort.', s, r, warum, { consigne: C.quest });
    } },
    vous: { t: 'Höflich fragen mit vous', gen: (b) => {
      const [tu, richtig, falsch, k, extra] = zufall(VOUS), r = richtig[0], warum = 'Mit <b>vous</b>: <b>' + esc(r) + '</b>';
      const frage = 'Frag eine erwachsene Person mit <b>vous</b>: <i>' + esc(tu) + '</i>';
      if (b === 0) return W(frage, r, falsch, warum, { consigne: C.vous, hoerNach: r });
      if (b === 1) return K(frage + '<br><small>Bau die Frage.</small>', k, [extra], [k.join(' ')].concat(richtig), warum, { consigne: C.vous, hoerNach: r });
      return T(frage, richtig, warum, { breit: true, consigne: C.vous, hoerNach: r });
    } },
    devoir: { t: 'devoir und il faut', gen: (b) => {
      if (Math.random() < 0.3) {
        const s = zufall(FAUT), r = 'il faut', warum = 'man muss = <b>il faut</b> + Grundform: ' + zeig(s, r);
        if (b < 2) return WL('(man muss)', s, r, ['il faut que', 'on faut', 'il faut de'], warum, { consigne: C.devoir });
        return TL('Ergänze <b>il faut</b> (man muss).', s, [r, 'on doit'], warum, { consigne: C.devoir });
      }
      const [s, r, p] = zufall(DEV), warum = p + ' → <b>' + r + '</b>: ' + zeig(s, r);
      if (b < 2) return WL('(devoir)', s, r, DEV_FORMEN, warum, { consigne: C.devoir });
      return TL('Ergänze <b>devoir</b> im Präsens.', s, r, warum, { consigne: C.devoir });
    } },
  },
  test: () => [['quest', 1], ['quest', 1], ['quest', 1], ['vous', 1], ['vous', 1], ['devoir', 1], ['devoir', 1], ['devoir', 1]],
};

// ---------- Etappe 5: Les chiffres parlent – Mengen, Ordnungszahlen, Ursachen, Quellen ----------
// [Prozent, Ausdruck, Rest des Satzes, weitere richtige Lösungen, Gruppe: a = „des/les + Nomen“, b = eigene Form]
const QTE = [
  [100, 'Tous les', 'élèves ont répondu à l’enquête.', [], 'a'], [96, 'Presque tous les', 'élèves ont un portable.', ['La grande majorité des'], 'a'],
  [75, 'Trois quarts des', 'élèves écoutent de la musique le soir.', [], 'a'], [64, 'La majorité des', 'jeunes écoutent de la musique plus de deux heures par jour.', ['La plupart des'], 'a'],
  [50, 'La moitié des', 'élèves font du sport.', [], 'a'], [33, 'Un tiers des', 'jeunes lisent un livre par mois.', [], 'a'], [25, 'Un quart des', 'élèves vont à l’école à pied.', [], 'a'],
  [8, 'Une minorité d’', 'élèves jouent du violon.', ['Un petit groupe d’'], 'a'], [20, 'Un élève sur cinq', 'joue d’un instrument.', [], 'b'], [10, 'Un élève sur dix', 'va au théâtre.', [], 'b'],
];
const QTE_A = [[100, 'Tous les'], [96, 'Presque tous les'], [75, 'Trois quarts des'], [64, 'La majorité des'], [50, 'La moitié des'], [33, 'Un tiers des'], [25, 'Un quart des'], [8, 'Une minorité de']];
const QTE_B = ['Un élève sur deux', 'Un élève sur trois', 'Un élève sur quatre', 'Un élève sur cinq', 'Un élève sur dix'];
// [Satz, Lösung, falsche Optionen, weitere richtige Lösungen]
const ORD = [
  ['Le rap arrive ___ : il a 38 %.', 'premier', ['première', 'un', 'premiers'], [], '1er'], ['La pop est ___ avec 27 %.', 'deuxième', ['deux', 'deuxièmes', 'deuxiéme'], ['seconde'], '2e'],
  ['L’électro arrive ___ avec 15 %.', 'troisième', ['trois', 'troisièmes', 'troisiéme'], [], '3e'], ['La guitare arrive ___ : c’est l’instrument préféré.', 'première', ['premier', 'une', 'premières'], [], '1re'],
  ['Le piano arrive ___.', 'deuxième', ['deux', 'deuxièmes', 'deuxiéme'], ['second'], '2e'], ['Le jazz arrive ___ avec 5 %.', 'quatrième', ['quatre', 'quatrièmes', 'quatriéme'], [], '4e'],
  ['Malik a gagné : il arrive ___ au concours de slam.', 'premier', ['première', 'un', 'premiers'], [], '1er'], ['Amira a gagné : elle arrive ___ au concours de chant.', 'première', ['premier', 'une', 'premières'], [], '1re'],
  ['Le rock et les autres styles sont ___ avec 10 %.', 'derniers', ['dernier', 'dernières', 'derniéres'], [], '5e, le dernier groupe'], ['La batterie arrive ___.', 'troisième', ['trois', 'troisièmes', 'troisiéme'], [], '3e'],
];
// [Satz, Lösung, falsche Optionen, Erklärung]
const CAUSE = [
  ['Je n’entends rien ___ bruit.', 'à cause du', ['grâce au', 'à cause de le', 'dû au'], 'negativ + le bruit → <b>à cause du</b> (de + le = du)'],
  ['___ bouchons, je protège mes oreilles.', 'Grâce aux', ['À cause des', 'Grâce à les', 'Dû aux'], 'positiv + les bouchons → <b>grâce aux</b> (à + les = aux)'],
  ['Le sifflement est ___ concert d’hier.', 'dû au', ['due au', 'grâce au', 'dû à le'], 'le sifflement (m.) est <b>dû au</b> concert (= kommt vom Konzert)'],
  ['Je fais une pause ___ mes oreilles sont fatiguées.', 'parce que', ['à cause de', 'grâce à', 'dû à'], 'danach kommt ein ganzer Satz mit Verb → <b>parce que</b>'],
  ['___ règle des 60/60, j’écoute moins fort.', 'Grâce à la', ['Grâce au', 'Grâce à le', 'Dû à la'], 'positiv + la règle → <b>grâce à la</b>'],
  ['La fatigue est ___ manque de sommeil.', 'due au', ['dû au', 'grâce au', 'due à le'], 'la fatigue (f.) est <b>due au</b> manque de sommeil'],
  ['Peu de jeunes vont au théâtre ___ prix des billets.', 'à cause du', ['grâce au', 'à cause de le', 'dû au'], 'negativ + le prix → <b>à cause du</b>'],
  ['___ casque qui réduit le bruit, on n’a pas besoin de monter le son.', 'Grâce au', ['À cause du', 'Grâce à le', 'Grâce le'], 'positiv + le casque → <b>grâce au</b>'],
  ['___ concerts trop forts, beaucoup de jeunes ont des acouphènes.', 'À cause des', ['Grâce aux', 'À cause de les', 'À cause du'], 'negativ + les concerts → <b>à cause des</b> (de + les = des)'],
  ['Je suis fatigué ___ j’ai écouté de la musique toute la nuit.', 'parce que', ['à cause de', 'grâce à', 'à cause du'], 'danach kommt ein ganzer Satz mit Verb → <b>parce que</b>'],
];
// [Satz, Lösung, weitere richtige Lösung]
const SOURCE = [
  ['___ l’enquête, 95 % des élèves écoutent de la musique tous les jours.', 'Selon', 'D’après'], ['___ Mme Rantini, ces résultats sont intéressants.', 'D’après', 'Selon'],
  ['___ les chercheurs, c’est dû au prix des billets.', 'Selon', 'D’après'], ['___ l’OMS, beaucoup de jeunes écoutent la musique trop fort.', 'Selon', 'D’après'],
  ['___ ma mère, j’écoute de la musique trop longtemps !', 'D’après', 'Selon'], ['___ l’article, le rap arrive premier.', 'D’après', 'Selon'],
];
const E5 = {
  id: 'chiffres', t: 'Les chiffres parlent', sy: '📊', farbe: '#b48cff', ex: 'Ex. 5', punkte: 8,
  imTest: [C.qte, C.ord, C.cause, C.source],
  regeln: [
    { t: 'Mengen: tous, la plupart, la moitié …', kurz: '100 % <b>tous les</b> · 90–99 % <b>presque tous les</b> · über 50 % <b>la majorité des / la plupart des</b> · 50 % <b>la moitié des</b> · 33 % <b>un tiers des</b> · 25 % <b>un quart des</b> · unter 50 % <b>une minorité de</b>',
      html: () => lead('Ergebnisse einer Umfrage sagst du mit Mengenwörtern statt mit Zahlen.') +
        schritte(['<b>Lies die Prozentzahl</b> in Klammern.', '<b>Such den Ausdruck</b> in der Tabelle (Spalte „etwa“).', 'Am Satzanfang groß schreiben: <b>La</b> moitié des …']) +
        tabelle(['Ausdruck', 'etwa', 'Beispiel'], [['<b>tous les</b>', '100 %', F('Tous les élèves ont répondu.') + de('Alle Schüler haben geantwortet.')], ['<b>presque tous les</b>', '90–99 %', F('Presque tous les élèves ont un portable.') + de('Fast alle Schüler haben ein Handy.')], ['<b>la majorité des</b> · <b>la plupart des</b>', 'über 50 %', F('La plupart des jeunes écoutent du rap.')],
          ['<b>la moitié des</b>', '50 %', F('La moitié des élèves font du sport.') + de('Die Hälfte der Schüler macht Sport.')], ['<b>trois quarts des</b>', '75 %', F('Trois quarts des élèves écoutent de la musique le soir.')], ['<b>un tiers des</b> · <b>un quart des</b>', '33 % · 25 %', F('Un quart des élèves vont à pied à l’école.')], ['<b>une minorité de / d’</b>', 'unter 50 %', F('Une minorité d’élèves jouent du violon.')], ['<b>un élève sur cinq</b> · <b>sur dix</b>', '20 % · 10 %', F('Un élève sur cinq joue d’un instrument.')]]) +
        achtung('Nach <b>la plupart des</b> steht das Verb im <b>Plural</b>. Bei <b>un élève sur cinq</b> im Singular: joue.') +
        soTest(C.qte[0], C.qte[1], L + ' élèves font du sport. (50 %)', '<b>La moitié des</b> élèves font du sport.'),
      aufgaben: ['qte', 'qte', 'qte'] },
    { t: 'Ordnungszahlen: premier, deuxième …', kurz: '1er <b>premier</b> / 1re <b>première</b> · 2e <b>deuxième</b> · 3e <b>troisième</b> · <b>dernier</b> · 38 % = trente-huit <b>pour cent</b>',
      html: () => lead('Wer ist auf Platz 1, 2, 3? Die Ordnungszahl endet auf <b>-ième</b> – nur Platz 1 ist anders.') +
        schritte(['<b>Platz</b> in Klammern lesen: 1er, 1re, 2e, 3e …', '<b>Zahl + -ième</b>: deux → deux<b>ième</b>, trois → trois<b>ième</b>, quatre → quatr<b>ième</b>.', '<b>Platz 1 und „letzter“ anpassen:</b> le rap → premier · la guitare → premi<b>ère</b> · les styles → derni<b>ers</b>.']) +
        tabelle(['', 'männlich', 'weiblich'], [['1', '<b>premier</b> (1er)', '<b>première</b> (1re)'], ['2', 'deuxième (2e)', 'deuxième (2e)'], ['3', 'troisième (3e)', 'troisième (3e)'], ['4', 'quatrième (4e)', 'quatrième (4e)'], ['zuletzt', '<b>dernier</b> · derniers', '<b>dernière</b> · dernières']]) +
        bspDe([['Le rap arrive <b>premier</b> avec 38 %.', 'Rap ist mit 38 % auf Platz 1.'], ['La guitare arrive <b>première</b>.', 'Die Gitarre ist auf Platz 1.']]) +
        achtung('-i<b>è</b>me schreibt man mit <b>è</b> (accent grave) – nicht „deuxiéme“. quatre → quatr<b>ième</b> (ohne e).') +
        soTest(C.ord[0], C.ord[1], 'La pop est ' + L + ' avec 27 %. (2e)', 'La pop est <b>deuxième</b> avec 27 %.'),
      aufgaben: ['ord', 'ord'] },
    { t: 'Ursachen nennen: parce que, à cause de, grâce à, dû à', kurz: '<b>parce que</b> + Satz · <b>à cause du / de la / des</b> (–) · <b>grâce au / à la / aux</b> (+) · <b>dû au / due au</b> + Nomen',
      html: () => lead('Warum ist etwas so? Schau, was nach der Lücke kommt: ein <b>ganzer Satz</b> oder ein <b>Nomen</b>?') +
        schritte(['<b>Ganzer Satz</b> mit Verb (mes oreilles sont …) → <b>parce que</b>.', '<b>Nomen</b> und etwas Schlechtes → <b>à cause de</b> · etwas Gutes → <b>grâce à</b> · nach <b>est</b> → <b>dû à</b> (due à bei weiblich).', '<b>Verschmelzen:</b> à + le = au · à + les = aux · de + le = du · de + les = des.']) +
        tabelle(['Wort', 'danach', 'Beispiel'], [['<b>parce que</b>', 'ein Satz (mit Verb)', F('Je fais une pause <b>parce que</b> mes oreilles sont fatiguées.') + de('… weil meine Ohren müde sind.')], ['<b>à cause de</b> (–)', 'Nomen', F('Je n’entends rien <b>à cause du</b> bruit.') + de('Ich höre wegen des Lärms nichts.')],
          ['<b>grâce à</b> (+)', 'Nomen', F('<b>Grâce aux</b> bouchons, je protège mes oreilles.')], ['<b>dû à / due à</b>', 'Nomen', F('Le sifflement est <b>dû au</b> concert.')]]) +
        achtung('<b>dû</b> passt sich an: le sifflement est <b>dû</b> au … · la fatigue est <b>due</b> au …') +
        soTest(C.cause[0], C.cause[1], 'Je n’entends rien ' + L + ' bruit.', 'Je n’entends rien <b>à cause du</b> bruit.'),
      aufgaben: ['cause', 'cause'] },
    { t: 'Quellen nennen: selon, d’après', kurz: '<b>Selon</b> l’enquête, … · <b>D’après</b> Mme Rantini, … = laut, nach Meinung von',
      html: () => lead('Wenn du Zahlen oder Meinungen weitergibst, sagst du, <b>woher</b> sie kommen.') +
        schritte(['<b>Selon</b> oder <b>D’après</b> an den Satzanfang – beide sind richtig.', 'Dann die Quelle: l’enquête, l’article, Mme Rantini …', 'Komma – und dann die Information.']) +
        bspDe([['<b>Selon</b> l’enquête, 95 % des élèves écoutent de la musique.', 'Laut der Umfrage hören 95 % der Schüler Musik.'], ['<b>D’après</b> Mme Rantini, ces résultats sont intéressants.', 'Laut Frau Rantini sind diese Ergebnisse interessant.']]) +
        achtung('„Nach Frau Rantini“ heißt <b>d’après</b> Mme Rantini – nicht „<s>après</s> Mme Rantini“ (après = danach, zeitlich).') +
        soTest(C.source[0], C.source[1], L + ' l’enquête, 95 % des élèves écoutent de la musique.', '<b>Selon</b> l’enquête, … (oder: <b>D’après</b> l’enquête, …)'),
      aufgaben: ['source', 'source'] },
  ],
  karten: {
    qte: { t: 'Mengen: la moitié, un quart …', gen: (b) => {
      const [p, r, rest, auch, gr] = zufall(QTE), s = '___ ' + rest, v = vokal(rest);
      let falsch;
      if (gr === 'b') falsch = QTE_B.filter((x) => x !== r);
      else falsch = QTE_A.filter(([q, x]) => x !== r && !(x === 'La majorité des' && p > 50) && !(x === 'Une minorité de' && p < 50)).map(([, x]) => (x === 'Une minorité de' && v ? 'Une minorité d’' : x));
      const warum = p + ' % → <b>' + r + '</b>: ' + zeig(s, r);
      if (b < 2) return WL('(' + p + ' %)', s, r, falsch, warum, { consigne: C.qte });
      return TL('Ergänze die Mengenangabe für <b>' + p + ' %</b>.', s, [r, ...auch], warum, { consigne: C.qte });
    } },
    ord: { t: 'premier, deuxième …', gen: (b) => {
      const [s, r, falsch, auch, h] = zufall(ORD), warum = h + ' → <b>' + r + '</b>: ' + zeig(s, r);
      if (b < 2) return WL('(' + h + ')', s, r, falsch, warum, { consigne: C.ord });
      return TL('Ergänze die Ordnungszahl in Buchstaben. (' + h + ')', s, [r, ...auch], warum, { consigne: C.ord });
    } },
    cause: { t: 'parce que, à cause de, grâce à, dû à', gen: (b) => {
      const [s, r, falsch, grund] = zufall(CAUSE), warum = grund + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, falsch, warum, { consigne: C.cause });
      return TL('Ergänze <b>parce que, à cause de, grâce à</b> oder <b>dû à</b> (mit au, du, aux, des …).', s, r, warum, { consigne: C.cause });
    } },
    source: { t: 'selon, d’après', gen: (b) => {
      const [s, r, auch] = zufall(SOURCE), warum = 'laut / nach Meinung von = <b>selon</b> oder <b>d’après</b>: ' + zeig(s, r);
      if (b < 2) return WL('', s, r, ['Après', 'D’accord', 'Selon de'], warum, { consigne: C.source });
      return TL('Nenne die Quelle: <b>selon</b> oder <b>d’après</b>.', s, [r, auch], warum, { consigne: C.source });
    } },
  },
  test: () => [['qte', 1], ['qte', 1], ['qte', 1], ['ord', 1], ['ord', 1], ['cause', 1], ['cause', 1], ['source', 1]],
  spiel: { t: 'Zahlen-Blitz', sy: '📊', was: 'La moitié, un quart, premier? Tipp schnell die richtige Form.', karten: ['qte', 'ord', 'cause'] },
};

// ---------- Etappe 6: Texte inconnu ----------
const TEXTE = [
  { titel: 'Forum : ta musique préférée ?', text: 'Jade_13 : Moi, j’écoute surtout de la pop. Ce qui me plaît, ce sont les mélodies : je les chante toute la journée ! · Malik_beat : Je ne suis pas d’accord avec Jade. La pop, c’est toujours la même chose. Moi, je préfère le slam, parce que les textes parlent de la vraie vie. · Sara.violon : Moi, je joue du violon depuis six ans, donc j’aime la musique classique. Mais j’écoute aussi du rap avec mon frère. Des goûts et des couleurs, on ne discute pas !',
    rf: [['Jade écoute surtout du rap.', false, 'Moi, j’écoute surtout de la pop.'], ['Jade aime les mélodies de la pop.', true, 'Ce qui me plaît, ce sont les mélodies'], ['Malik est d’accord avec Jade.', false, 'Je ne suis pas d’accord avec Jade.'], ['Malik préfère le slam.', true, 'Moi, je préfère le slam'], ['Sara joue du violon depuis six ans.', true, 'je joue du violon depuis six ans'], ['Sara n’écoute jamais de rap.', false, 'Mais j’écoute aussi du rap avec mon frère.']],
    info: [['Pourquoi est-ce que Malik préfère le slam ?', 'Les textes parlent de la vraie vie.', ['Il joue du violon.', 'Les mélodies sont belles.', 'C’est toujours la même chose.'], ['les textes parlent de la vraie vie', 'parce que les textes parlent de la vraie vie', 'la vraie vie', 'Les textes parlent de la vie']],
      ['De quel instrument Sara joue-t-elle ?', 'Du violon.', ['Du piano.', 'De la guitare.', 'De la batterie.'], ['du violon', 'violon', 'le violon', 'Elle joue du violon']],
      ['Avec qui Sara écoute-t-elle du rap ?', 'Avec son frère.', ['Avec Jade.', 'Avec sa mère.', 'Avec Malik.'], ['avec son frère', 'son frère', 'Elle écoute du rap avec son frère']]] },
  { titel: 'Rencontre : Lou, 16 ans, slameuse', text: 'Journal : Lou, comment as-tu découvert le slam ? · Lou : À douze ans, j’étais très timide. Ma prof de français m’a emmenée à un atelier slam à la bibliothèque. Au début, j’avais tellement peur que je ne disais rien. · Journal : Et aujourd’hui ? · Lou : Aujourd’hui, je slame devant deux cents personnes ! Le slam m’a donné confiance. · Journal : Un conseil pour les débutants ? · Lou : Écris sur ce qui te touche : ta famille, ton quartier, tes rêves. Et dis ton texte lentement, en regardant le public.',
    rf: [['Lou a découvert le slam à douze ans.', true, 'À douze ans, … Ma prof de français m’a emmenée à un atelier slam'], ['À douze ans, Lou était très timide.', true, 'À douze ans, j’étais très timide.'], ['C’est son père qui l’a emmenée à l’atelier.', false, 'Ma prof de français m’a emmenée à un atelier slam'], ['Au début, Lou parlait beaucoup.', false, 'j’avais tellement peur que je ne disais rien'], ['Aujourd’hui, Lou slame devant deux cents personnes.', true, 'Aujourd’hui, je slame devant deux cents personnes !'], ['Lou conseille de dire son texte très vite.', false, 'dis ton texte lentement']],
    info: [['Où était l’atelier slam ?', 'À la bibliothèque.', ['Au centre culturel.', 'Dans la cour.', 'À la Maison des jeunes.'], ['à la bibliothèque', 'la bibliothèque', 'bibliothèque', 'dans la bibliothèque']],
      ['Qu’est-ce que le slam a donné à Lou ?', 'De la confiance.', ['De l’argent.', 'Un prix.', 'Une guitare.'], ['confiance', 'de la confiance', 'la confiance', 'Il lui a donné confiance', 'Le slam lui a donné confiance']],
      ['Sur quoi faut-il écrire, selon Lou ?', 'Sur ce qui nous touche.', ['Sur les vacances.', 'Sur les animaux.', 'Sur les profs.'], ['sur ce qui nous touche', 'ce qui nous touche', 'sur ce qui te touche', 'ce qui te touche', 'la famille, le quartier, les rêves', 'sa famille, son quartier, ses rêves', 'ta famille, ton quartier, tes rêves']]] },
  { titel: 'Une journée d’école à Thiès', text: 'Je m’appelle Awa, j’ai treize ans et j’habite à Thiès, au Sénégal. Mon école est plus grande que les écoles du Luxembourg : il y a mille deux cents élèves ! Dans ma classe, nous sommes quarante-cinq, alors que chez vous, il y a souvent vingt élèves. Les cours commencent à huit heures et finissent à treize heures, parce que l’après-midi, il fait trop chaud pour travailler. À l’école, on parle français, tandis qu’à la maison, on parle wolof. Mon rêve ? Devenir médecin.',
    rf: [['Awa habite au Sénégal.', true, 'j’habite à Thiès, au Sénégal'], ['L’école d’Awa a deux cents élèves.', false, 'il y a mille deux cents élèves'], ['Dans la classe d’Awa, il y a quarante-cinq élèves.', true, 'Dans ma classe, nous sommes quarante-cinq'], ['Les cours finissent à seize heures.', false, 'Les cours commencent à huit heures et finissent à treize heures'], ['À la maison, Awa parle wolof.', true, 'à la maison, on parle wolof'], ['Awa veut devenir professeure.', false, 'Mon rêve ? Devenir médecin.']],
    info: [['Combien d’élèves y a-t-il dans la classe d’Awa ?', 'Quarante-cinq.', ['Vingt.', 'Mille deux cents.', 'Trente.'], ['quarante-cinq', '45', 'quarante cinq', '45 élèves', 'quarante-cinq élèves', 'Il y a quarante-cinq élèves']],
      ['Pourquoi est-ce qu’il n’y a pas de cours l’après-midi ?', 'Il fait trop chaud.', ['Les élèves travaillent.', 'Les profs sont fatigués.', 'Il pleut.'], ['il fait trop chaud', 'parce qu’il fait trop chaud', 'trop chaud', 'il fait chaud', 'à cause de la chaleur']],
      ['Quel est le rêve d’Awa ?', 'Devenir médecin.', ['Devenir chanteuse.', 'Habiter au Luxembourg.', 'Devenir professeure.'], ['devenir médecin', 'médecin', 'Elle veut devenir médecin', 'être médecin', 'Son rêve, c’est devenir médecin']]] },
  { titel: 'Enquête : les jeunes et les livres', text: 'La classe 6P1 a interrogé quatre-vingts élèves sur la lecture. Voici les résultats. La moitié des élèves lisent au moins un livre par mois. Les BD arrivent premières (45 %), devant les romans (30 %) et les mangas (25 %). Un quart des élèves ne lisent jamais pour le plaisir. Selon eux, les livres sont trop longs ou ennuyeux. La plupart des élèves lisent le soir, au lit. D’après Mme Klein, la bibliothécaire, il faut plus de livres courts à la bibliothèque. Elle va en acheter cinquante !',
    rf: [['La classe a interrogé quatre-vingts élèves.', true, 'La classe 6P1 a interrogé quatre-vingts élèves'], ['La moitié des élèves lisent un livre par mois.', true, 'La moitié des élèves lisent au moins un livre par mois.'], ['Les romans arrivent premiers.', false, 'Les BD arrivent premières (45 %), devant les romans (30 %)'], ['Un quart des élèves ne lisent jamais pour le plaisir.', true, 'Un quart des élèves ne lisent jamais pour le plaisir.'], ['La plupart des élèves lisent le matin.', false, 'La plupart des élèves lisent le soir, au lit.'], ['Mme Klein va acheter cent livres.', false, 'Elle va en acheter cinquante !']],
    info: [['Qu’est-ce qui arrive premier ?', 'Les BD.', ['Les romans.', 'Les mangas.', 'Les magazines.'], ['les BD', 'BD', 'les bandes dessinées', 'Les BD arrivent premières']],
      ['Pourquoi est-ce que certains élèves ne lisent jamais ?', 'Les livres sont trop longs ou ennuyeux.', ['Ils n’ont pas de livres.', 'La bibliothèque est fermée.', 'Ils préfèrent le sport.'], ['les livres sont trop longs ou ennuyeux', 'trop longs ou ennuyeux', 'trop longs', 'ennuyeux', 'parce que les livres sont trop longs ou ennuyeux', 'Les livres sont trop longs']],
      ['Qui est Mme Klein ?', 'La bibliothécaire.', ['La prof de français.', 'La directrice.', 'Une élève.'], ['la bibliothécaire', 'bibliothécaire', 'C’est la bibliothécaire', 'Elle est bibliothécaire']]] },
  { titel: 'Fête de la musique à Junglinster', text: 'Samedi 21 juin · 16 h : la chorale de l’école chante sur la place. · 18 h : concours de slam à la bibliothèque (inscription sur place, trois minutes maximum, pas de musique). · 20 h : concert du groupe Les Ondes dans la cour de l’école. Entrée libre ! · Attention : à cause du bruit, des bouchons d’oreilles sont distribués gratuitement à l’entrée. Il y a des boissons et des crêpes au stand de la 7P2. S’il pleut, le concert a lieu au centre culturel.',
    rf: [['La fête a lieu un samedi.', true, 'Samedi 21 juin'], ['La chorale chante à 18 h.', false, '16 h : la chorale de l’école chante sur la place'], ['Pour le slam, on a trois minutes maximum.', true, 'trois minutes maximum'], ['Le concert coûte dix euros.', false, 'Entrée libre !'], ['On reçoit des bouchons d’oreilles gratuits.', true, 'des bouchons d’oreilles sont distribués gratuitement'], ['S’il pleut, le concert est annulé.', false, 'S’il pleut, le concert a lieu au centre culturel.']],
    info: [['Où a lieu le concours de slam ?', 'À la bibliothèque.', ['Sur la place.', 'Dans la cour.', 'Au centre culturel.'], ['à la bibliothèque', 'la bibliothèque', 'bibliothèque', 'dans la bibliothèque']],
      ['Pourquoi est-ce qu’on distribue des bouchons d’oreilles ?', 'À cause du bruit.', ['À cause de la pluie.', 'Pour dormir.', 'À cause du froid.'], ['à cause du bruit', 'le bruit', 'pour protéger les oreilles', 'parce qu’il y a du bruit', 'pour protéger ses oreilles', 'Il y a beaucoup de bruit']],
      ['Où a lieu le concert s’il pleut ?', 'Au centre culturel.', ['Dans la cour.', 'À la bibliothèque.', 'Sur la place.'], ['au centre culturel', 'le centre culturel', 'centre culturel', 'Il a lieu au centre culturel']]] },
];
// Drei Aufgaben hintereinander zum selben Text – wie im Test (ein Text, mehrere Fragen)
let leseZ = ganz(0, 14);
const leseText = () => TEXTE[Math.floor(leseZ++ / 3) % TEXTE.length];
const kasten = (tx) => textKasten(tx.titel, esc(tx.text).replace(/ · /g, '<br>'));
const E6 = {
  id: 'lesen', t: 'Texte inconnu', sy: '🔎', farbe: '#ff9f6b', ex: 'Ex. 6', punkte: 10,
  imTest: [C.rf, C.info],
  regeln: [
    { t: 'Erst die Aufgabe, dann der Text', kurz: 'Lies zuerst den Satz oder die Frage. Dann suchst du im Text <b>genau die Stelle</b>, die dazu passt.',
      html: () => lead('Du musst nicht jedes Wort verstehen. Du suchst nur die Stelle, an der die Antwort steht.') +
        schritte(['Lies den <b>Satz</b> oder die <b>Frage</b>.', 'Such im Text das <b>Schlüsselwort</b> (Name, Zahl, Ort, Instrument).', 'Lies den Satz im Text <b>genau</b> – und vergleiche Wort für Wort.']) +
        kasten(TEXTE[0]) +
        achtung('Was <b>im Text</b> steht, zählt – nicht, was du denkst.') +
        soTest(C.rf[0], C.rf[1], '« Malik est d’accord avec Jade. »<small>= Malik ist mit Jade einverstanden.</small>', '<b>faux</b> – im Text steht: Je <b>ne</b> suis <b>pas</b> d’accord avec Jade.<small>= Ich bin nicht mit Jade einverstanden.</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Vrai ou faux: auf kleine Wörter achten', kurz: 'Achte auf <b>Zahlen, Personen, Orte</b> und auf <b>ne … pas / ne … jamais</b>, <b>alors que</b>, <b>mais</b>.',
      html: () => lead('<b>vrai</b> = richtig · <b>faux</b> = falsch. Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders:') +
        schritte(['Such die <b>Stelle im Text</b>, um die es geht.', 'Vergleiche <b>Wort für Wort</b>: Zahl, Name, Ort, Zeit, ne … pas.', 'Alles gleich → <b>vrai</b>. Ein Wort anders → <b>faux</b>.']) +
        regeln(['Text: « <b>mille deux cents</b> élèves » – Satz: « <b>deux cents</b> élèves » → faux <span class="pf-leise">= 1200 Schüler – 200 Schüler</span>', 'Text: « Ma <b>prof</b> de français m’a emmenée » – Satz: « <b>son père</b> » → faux <span class="pf-leise">= Meine Französischlehrerin hat mich mitgenommen. – ihr Vater</span>', 'Text: « <b>Mais</b> j’écoute aussi du rap » – Satz: « n’écoute <b>jamais</b> de rap » → faux <span class="pf-leise">= Aber ich höre auch Rap. – hört nie Rap</span>']) +
        tabelle(['Wort', 'heißt'], [['ne … jamais · ne … pas', 'nie · nicht'], ['alors que · tandis que', 'während (Gegensatz)'], ['devant', 'vor (in einer Rangliste)'], ['selon · d’après', 'laut, nach Meinung von']]) +
        achtung('Ein Satz ist nur <b>vrai</b>, wenn <b>alles</b> stimmt. Ein einziges falsches Wort macht ihn <b>faux</b>.') +
        soTest(C.rf[0], C.rf[1], '« L’école d’Awa a deux cents élèves. »<small>= Awas Schule hat 200 Schüler.</small>', '<b>faux</b> – im Text steht: il y a <b>mille deux cents</b> élèves.<small>= Es gibt 1200 Schüler.</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Qui ?</b> Person · <b>Où ?</b> Ort · <b>Combien ?</b> Zahl · <b>Pourquoi ?</b> Grund (parce que, à cause de) · <b>Quel … ?</b> welche(r)',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst. Eine kurze Antwort reicht – die Wörter findest du im Text.') +
        tabelle(['Fragewort', 'heißt', 'Antwort'], [['Qui ?', 'wer?', 'eine Person: la bibliothécaire …' + de('die Bibliothekarin …')], ['Où ?', 'wo?', 'ein Ort: à la bibliothèque …' + de('in der Bibliothek …')], ['Combien ?', 'wie viel?', 'eine Zahl: quarante-cinq …' + de('45 …')], ['Pourquoi ?', 'warum?', 'ein Grund: parce que … / à cause de …' + de('weil … / wegen …')], ['Quel / Quelle … ?', 'welche(r)?', 'ein Ding: le violon, devenir médecin …' + de('die Geige, Arzt werden …')]]) +
        schritte(['<b>Fragewort</b> lesen: Was suchst du?', '<b>Stelle im Text</b> finden.', '<b>Kurz antworten</b> – mit den Wörtern aus dem Text.']) +
        achtung('Im Text spricht Sara selbst: « <b>je</b> joue du violon » (= ich spiele Geige). In der Antwort schreibst du <b>über</b> sie: <b>Elle</b> joue du violon. (= Sie spielt Geige.)') +
        soTest(C.info[0], C.info[1], 'De quel instrument Sara joue-t-elle ?<small>= Welches Instrument spielt Sara?</small>', 'Du violon.<small>= Geige.</small>'),
      aufgaben: ['info', 'info'] },
  ],
  karten: {
    rf: { t: 'Vrai ou faux ?', gen: () => { const tx = leseText(), [s, ok, beleg] = zufall(tx.rf); return W('« ' + esc(s) + ' »', ok ? 'vrai' : 'faux', [], 'Der Satz ist <b>' + (ok ? 'vrai (richtig)' : 'faux (falsch)') + '</b>. Im Text steht: <i>' + esc(beleg) + '</i>', { text: kasten(tx), optionen: ['vrai', 'faux'], consigne: C.rf }); } },
    info: { t: 'Questions sur le texte', gen: (b) => {
      const tx = leseText(), [f, r, falsch, ls] = zufall(tx.info), warum = 'Im Text steht es: <b>' + esc(r) + '</b>';
      if (b < 2) return W('<b>' + esc(f) + '</b>', r, falsch, warum, { text: kasten(tx), consigne: C.info });
      return T('<b>' + esc(f) + '</b>', [r, ...ls], warum, { text: kasten(tx), breit: true, aehnlich: 0.8, muster: r, consigne: C.info });
    } },
  },
  test: () => [['rf', 1], ['rf', 1], ['rf', 1], ['info', 2], ['rf', 1], ['rf', 1], ['rf', 1], ['info', 2]],
};

// ---------- Etappe 7: Mon texte – Mon coup de cœur (eine Liedkritik für die Schülerzeitung) ----------
const BSP = 'Mon coup de cœur, c’est « Quand la ville dort » de Nour. Cette chanson parle d’une personne qui se sent seule le soir. Ce qui me plaît, c’est le refrain : tout le monde chante ensemble. Quand je l’écoute, ça me fait du bien. La mélodie est si douce que je l’écoute avant de dormir. À mon avis, elle est plus belle que les autres chansons de l’album. Je l’aime parce que les paroles parlent de la vraie vie. Je la conseille à tous les jeunes.';
const E7 = {
  id: 'texte', t: 'Mon texte : mon coup de cœur', sy: '✍️', farbe: '#2fd3a0', ex: 'Ex. 7', punkte: 8,
  imTest: [['Présente une chanson que tu aimes (vraie ou inventée) pour la page « Coup de cœur » du journal de l’école. Écris huit phrases.', 'Stell ein Lied, das du magst (echt oder ausgedacht), für die Seite „Coup de cœur“ der Schülerzeitung vor. Schreib acht Sätze.']],
  regeln: [{ t: 'So baust du deine Liedkritik', kurz: '',
    html: () => lead('Im Test stellst du ein Lied vor und sagst deine Meinung. Hier baust du deinen Text <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: le coup de cœur de Mia', esc(BSP)) + ' ' + hoerKnopf(BSP) +
      regeln(['Erst <b>was</b> (Titel, Sänger/in, wovon es handelt), dann <b>deine Meinung</b> und deine <b>Gefühle</b>, am Ende eine <b>Empfehlung</b>.', 'Benutze, was du gelernt hast: <b>Ce qui me plaît, c’est</b> … · <b>si</b> … <b>que</b> · <b>plus</b> … <b>que</b> · <b>parce que</b> · <b>À mon avis</b>.', 'Jeder Satz beginnt mit einem <b>Großbuchstaben</b> und endet mit einem <b>Punkt</b>.']) +
      achtung('Das Lied darf echt oder ausgedacht sein. Den Titel schreibst du in « … ». Und: la chanson ist weiblich → Je <b>la</b> conseille, elle est bel<b>le</b>.') +
      soTest('Présente une chanson que tu aimes. Écris huit phrases.', 'Stell ein Lied vor, das du magst. Schreib acht Sätze.', '', 'Mon coup de cœur, c’est « … » de … Cette chanson parle de … Ce qui me plaît, c’est …') }],
  schreiben: {
    consigne: ['Écris ta phrase pour présenter ta chanson.', 'Schreib deinen Satz über dein Lied.'],
    merken: ['Mon coup de cœur, c’est « … » de … · Cette chanson parle de …', 'Ce qui me plaît, c’est … · Quand je l’écoute, ça me … · La mélodie est si … que …', 'À mon avis, elle est plus … que … · Je l’aime parce que … · Je la conseille à …'],
    felder: [
      { id: 'titre', frage: 'Welches Lied stellst du vor? (Titel und Künstler – auch ausgedacht)', vor: 'Mon coup de cœur, c’est', beispiele: ['« Quand la ville dort » de Nour', '« Soleil de minuit » du groupe Les Ondes', '« Mon quartier » de Kenza'], muss: 'coup|chanson|«|"' },
      { id: 'theme', frage: 'Wovon handelt das Lied?', vor: 'Cette chanson parle', beispiele: ['d’une personne qui se sent seule le soir', 'de l’amitié et des vacances', 'd’un garçon qui part loin de sa famille'], muss: 'parle' },
      { id: 'plait', frage: 'Was gefällt dir daran?', vor: 'Ce qui me plaît, c’est', beispiele: ['le refrain', 'la voix de la chanteuse', 'le rythme', 'les paroles'], muss: 'pla[iî]t|aime|adore' },
      { id: 'emotion', frage: 'Was fühlst du, wenn du es hörst?', vor: 'Quand je l’écoute,', beispiele: ['ça me donne envie de danser', 'ça me fait du bien', 'j’ai des frissons'], muss: 'quand|me |j’|j\'' },
      { id: 'sique', frage: 'Bilde einen Satz mit si … que oder tellement … que.', vor: 'La mélodie est', beispiele: ['si douce que je l’écoute avant de dormir', 'tellement belle que je la chante toute la journée', 'si rapide que tout le monde danse'], muss: 'si |tellement' },
      { id: 'compar', frage: 'Vergleiche mit anderen Liedern (plus / moins / aussi … que).', vor: 'À mon avis, elle est', beispiele: ['plus belle que les autres chansons de l’album', 'meilleure que les chansons à la radio', 'moins triste que sa première chanson'], muss: 'plus|moins|aussi|meilleur' },
      { id: 'pourquoi', frage: 'Warum magst du das Lied? (parce que …)', vor: 'Je l’aime parce que', beispiele: ['les paroles parlent de la vraie vie', 'le rythme me donne de l’énergie', 'la chanteuse a une voix magnifique'], muss: 'parce|car' },
      { id: 'conseil', frage: 'Wem empfiehlst du es?', vor: 'Je la conseille à', beispiele: ['tous les jeunes', 'mes amis qui aiment la pop', 'toute la classe'], muss: 'conseille|recommande' },
    ],
  },
};

export default {
  code: 'TEST-FR9', fach: 'fr', nr: 9, titel: 'La vie culturelle', thema: 'Goûts et opinions, émotions, chanson et poésie, comparer les pays, enquête, chiffres et sources', a1: '#4a3fb0', a2: '#9d8cff', sprache: 'fr',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Quelle partie du test est déjà plus facile ? – Welcher Teil des Tests geht schon leichter?', 'Qu’est-ce que tu révises demain ? – Was übst du morgen noch – und wie?'],
  belohnung: ['Kopfhörer „Coup de cœur“', { art: 'kopf', sy: '🎧', wert: 'kopfhoerer', farbe: '#4a3fb0' }],
};
