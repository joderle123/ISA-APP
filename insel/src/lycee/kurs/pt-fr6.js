// Prüfungs-Training Français · Module 6 « Nature et avenir » (A2.1–A2.2: ville et campagne, espaces naturels, protection de la nature, avenir)
// Inhalte: Modulheft tools/hefte/inhalt/franzoesisch-m6.mjs – futur simple, si + présent → futur, imparfait / passé composé, adverbes en -ment,
// connecteurs du récit, être en train de, adjectifs de caractère, présenter un animal, impératif + pronoms, gestes pour la planète, certitude,
// ville / campagne, car / parce que / depuis / il y a, familier / standard. 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte.
// Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben. Erklärungen auf Deutsch, alles Getestete auf Französisch.
// Personen, Tiere, Refuge und Projekte: ausgedacht. Informationen über die Natur: vereinfacht.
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
const bspDe = (paare) => regeln(paare.map(([f, d]) => f + ' ' + hoerKnopf(f) + (d ? ' <span class="pf-leise">= ' + d + '</span>' : '')));
const schritte = (zeilen, titel = 'So gehst du vor:') => '<p><b>' + titel + '</b></p><ol class="pf-schritte">' + zeilen.map((z) => '<li>' + z + '</li>').join('') + '</ol>';
const de = (z) => '<br><small>= ' + z + '</small>';
const PERS = { je: 'je', tu: 'tu', il: 'il / elle / on', nous: 'nous', vous: 'vous', ils: 'ils / elles' };

// ---------- Etappe 1: Le futur simple ----------
const END_F = { je: 'ai', tu: 'as', il: 'a', nous: 'ons', vous: 'ez', ils: 'ont' };
const ANDERE = { je: ['il', 'tu', 'ils'], tu: ['il', 'je', 'vous'], il: ['tu', 'je', 'ils'], nous: ['ils', 'vous', 'il'], vous: ['nous', 'tu', 'ils'], ils: ['nous', 'il', 'tu'] };
const FUT_SUBJ = [['je', 'je'], ['tu', 'tu'], ['ma sœur', 'il'], ['mon frère', 'il'], ['on', 'il'], ['nous', 'nous'], ['vous', 'vous'], ['les gens', 'ils'], ['mes amis', 'ils']];
// [Grundform, Futur-Stamm, Rest]
const FUT_V = [
  ['habiter', 'habiter', 'près de la nature'], ['prendre', 'prendr', 'le train pour aller au travail'], ['manger', 'manger', 'moins de viande'],
  ['planter', 'planter', 'des arbres dans la ville'], ['construire', 'construir', 'des maisons en bois'], ['voyager', 'voyager', 'en train électrique'],
  ['travailler', 'travailler', 'avec des robots'], ['choisir', 'choisir', 'un métier dans la nature'], ['vivre', 'vivr', 'dans une ville plus verte'],
  ['apprendre', 'apprendr', 'à réparer les objets'], ['protéger', 'protéger', 'les animaux sauvages'], ['utiliser', 'utiliser', 'des panneaux solaires'],
];
const ZEIT_F = ['En 2050,', 'Plus tard,', 'Dans vingt ans,'];
const IRR_ST = { être: 'ser', avoir: 'aur', aller: 'ir', faire: 'fer', pouvoir: 'pourr', voir: 'verr', venir: 'viendr', devoir: 'devr' };
const IRR_FALSCH = { être: 'êtrer', avoir: 'avoir', aller: 'aller', faire: 'fair', pouvoir: 'pouvoir', voir: 'voir', venir: 'venir', devoir: 'devoir' };
const IRR = [
  ['En 2050, je ___ ingénieur en robotique.', 'être', 'je'], ['Dans vingt ans, nous ___ des voitures électriques.', 'avoir', 'nous'], ['En 2050, il ___ très chaud en été.', 'faire', 'il'],
  ['Plus tard, tu ___ sur la Lune ?', 'aller', 'tu'], ['En 2050, les villes ___ plus vertes.', 'être', 'ils'], ['En 2050, il y ___ moins d’eau.', 'avoir', 'il'],
  ['Plus tard, des robots ___ le ménage.', 'faire', 'ils'], ['En 2050, on ___ à l’école sans chauffeur.', 'aller', 'il'], ['Demain soir, vous ___ peut-être le castor.', 'voir', 'vous'],
  ['Bientôt, nous ___ changer nos habitudes.', 'devoir', 'nous'], ['Je ___ demain, c’est promis !', 'venir', 'je'], ['Plus tard, avec un robot, tu ___ te reposer.', 'pouvoir', 'tu'],
  ['Plus tard, Chloé ___ médecin.', 'être', 'il'], ['Une fois par mois, un grand-père ___ aider les élèves.', 'venir', 'il'], ['L’année prochaine, nous ___ un potager.', 'avoir', 'nous'],
];
// [Satz, Grundform, richtig, andere Zeit, 'imp' | 'fut']
const ZEIT = [
  ['Il y a cent ans, il y ___ moins de voitures.', 'avoir', 'avait', 'aura', 'imp'], ['En 2050, il y ___ des jardins sur les toits.', 'avoir', 'aura', 'avait', 'fut'],
  ['Autrefois, les gens ___ à pied au village.', 'aller', 'allaient', 'iront', 'imp'], ['Plus tard, les gens ___ au travail en tram.', 'aller', 'iront', 'allaient', 'fut'],
  ['Au début, je ne ___ presque rien. Maintenant, je comprends les vidéos simples.', 'comprendre', 'comprenais', 'comprendrai', 'imp'], ['L’année prochaine, je ___ mieux le français.', 'parler', 'parlerai', 'parlais', 'fut'],
  ['Quand mes grands-parents étaient jeunes, il ___ plus froid en hiver.', 'faire', 'faisait', 'fera', 'imp'], ['En 2050, il ___ plus chaud en été.', 'faire', 'fera', 'faisait', 'fut'],
  ['Il y a quatre ans, Kevin n’___ pas l’école.', 'aimer', 'aimait', 'aimera', 'imp'], ['Dans dix ans, Amira ___ avec les animaux.', 'travailler', 'travaillera', 'travaillait', 'fut'],
  ['Bientôt, nous ___ des tomates dans le potager.', 'planter', 'planterons', 'plantions', 'fut'],
];
// [Satz, Grundform, richtig, falsche, Teil: 'si' | 'haupt']
const SI = [
  ['Si tu ___, tu réussiras.', 'travailler', 'travailles', ['travailleras', 'travaillerais', 'travaillais'], 'si'],
  ['Si j’ai le temps, je ___.', 'venir', 'viendrai', ['viendrais', 'venais', 'venirai'], 'haupt'],
  ['Si nous ___ un stage, nous apprendrons beaucoup.', 'trouver', 'trouvons', ['trouverons', 'trouverions', 'trouvions'], 'si'],
  ['S’il fait beau, on ___ au parc.', 'aller', 'ira', ['irait', 'allera', 'allait'], 'haupt'],
  ['Si vous revenez le soir, vous ___ peut-être le castor.', 'voir', 'verrez', ['verriez', 'voirez', 'voyiez'], 'haupt'],
  ['Si chaque classe ___ un petit geste, nous aurons une école plus verte.', 'faire', 'fait', ['fera', 'ferait', 'faisait'], 'si'],
  ['Si la direction est d’accord, nous ___ des tomates.', 'planter', 'planterons', ['planterions', 'plantions', 'planterrons'], 'haupt'],
  ['S’il ___ demain, nous resterons à la maison.', 'pleuvoir', 'pleut', ['pleuvra', 'pleuvait', 'pleuvrait'], 'si'],
  ['Si tu ___ ce chiot, tu devras le promener trois fois par jour.', 'adopter', 'adoptes', ['adopteras', 'adopterais', 'adoptais'], 'si'],
  ['Si on éteint la lumière, on ___ de l’énergie.', 'économiser', 'économisera', ['économiserait', 'économisait', 'économisra'], 'haupt'],
  ['Si j’ai de bonnes notes, je ___ une formation d’assistante vétérinaire.', 'faire', 'ferai', ['ferais', 'faisais', 'fairai'], 'haupt'],
];
const C_FUT = ['Mets les verbes au futur simple.', 'Setz die Verben ins Futur simple.'];
const C_ZEIT = ['Avant ou plus tard ? Imparfait ou futur ?', 'Früher oder später? Imparfait oder Futur?'];
const C_SI = ['Complète : si + présent → futur.', 'Ergänze: si + Präsens → Futur.'];
const E1 = {
  id: 'futur', t: 'Le futur simple', sy: '🚀', farbe: '#5ec8ff', ex: 'Ex. 1', punkte: 10,
  imTest: [C_FUT, C_ZEIT, C_SI],
  regeln: [
    { t: 'Das Futur simple bilden', kurz: 'Grundform + <b>-ai, -as, -a, -ons, -ez, -ont</b> · Verben auf -re: e weg (prendr<b>ai</b>)',
      html: () => lead('Mit dem <b>Futur simple</b> sprichst du über die <b>Zukunft</b>: Vorhersagen, Pläne für später.') +
        schritte(['<b>Grundform (Infinitiv)</b> nehmen: travailler, finir. Endet er auf <b>-re</b>, fällt das e weg: prendre → prendr-.', '<b>Endung</b> für die Person: je <b>-ai</b> · tu <b>-as</b> · il <b>-a</b> · nous <b>-ons</b> · vous <b>-ez</b> · ils <b>-ont</b>.']) +
        tabelle(['', 'travailler', 'finir', 'prendre (e weg)'], [['je / j’', 'travailler<b>ai</b>', 'finir<b>ai</b>', 'prendr<b>ai</b>'], ['tu', 'travailler<b>as</b>', 'finir<b>as</b>', 'prendr<b>as</b>'], ['il / elle / on', 'travailler<b>a</b>', 'finir<b>a</b>', 'prendr<b>a</b>'],
          ['nous', 'travailler<b>ons</b>', 'finir<b>ons</b>', 'prendr<b>ons</b>'], ['vous', 'travailler<b>ez</b>', 'finir<b>ez</b>', 'prendr<b>ez</b>'], ['ils / elles', 'travailler<b>ont</b>', 'finir<b>ont</b>', 'prendr<b>ont</b>']]) +
        bspDe([['On <b>mangera</b> moins de viande.', 'Man wird weniger Fleisch essen.'], ['Plus tard, je <b>travaillerai</b> avec les animaux.', 'Später werde ich mit Tieren arbeiten.']]) +
        trick('Die Endungen kennst du schon: Es ist fast das Präsens von <b>avoir</b> – j’<b>ai</b>, tu <b>as</b>, il <b>a</b>, ils <b>ont</b>.') +
        achtung('Im Futur hört man immer ein <b>r</b> vor der Endung: je travaille<b>r</b>ai, il prend<b>r</b>a. Nicht „je travaillai“.') +
        soTest(C_FUT[0], C_FUT[1], 'En 2050, nous ' + L + ' des arbres dans la ville. <small>(planter)</small>', 'En 2050, nous <b>planterons</b> des arbres dans la ville.'),
      aufgaben: ['futur', 'futur'] },
    { t: 'Unregelmäßige Stämme', kurz: 'être → <b>ser</b>ai · avoir → <b>aur</b>ai · aller → <b>ir</b>ai · faire → <b>fer</b>ai · pouvoir → <b>pourr</b>ai · voir → <b>verr</b>ai · venir → <b>viendr</b>ai · devoir → <b>devr</b>ai',
      html: () => lead('Ein paar wichtige Verben haben einen <b>eigenen Stamm</b>. Die Endungen bleiben gleich.') +
        schritte(['<b>Stamm</b> aus der Tabelle nehmen: faire → fer-.', '<b>Endung</b> wie immer: il fer<b>a</b>, nous fer<b>ons</b>.']) +
        tabelle(['Grundform', 'Stamm', 'Beispiel'], [['être', '<b>ser-</b>', H('Je <b>serai</b> ingénieur.') + de('Ich werde Ingenieur sein.')], ['avoir', '<b>aur-</b>', H('Il y <b>aura</b> moins d’eau.') + de('Es wird weniger Wasser geben.')], ['aller', '<b>ir-</b>', H('On <b>ira</b> à l’école sans chauffeur.')], ['faire', '<b>fer-</b>', H('Il <b>fera</b> très chaud.') + de('Es wird sehr heiß sein.')],
          ['pouvoir', '<b>pourr-</b>', H('Tu <b>pourras</b> te reposer.')], ['voir', '<b>verr-</b>', H('Vous le <b>verrez</b> peut-être.')], ['venir', '<b>viendr-</b>', H('Je <b>viendrai</b> demain.')], ['devoir', '<b>devr-</b>', H('Nous <b>devrons</b> changer nos habitudes.')]]) +
        achtung('Nicht „je allerai“ oder „il faira“! Richtig: j’<b>irai</b>, il <b>fera</b>. Und <b>il y a</b> → im Futur: il y <b>aura</b>.') +
        soTest(C_FUT[0], C_FUT[1], 'En 2050, il ' + L + ' très chaud en été. <small>(faire)</small>', 'En 2050, il <b>fera</b> très chaud en été.'),
      aufgaben: ['irr', 'irr', 'irr'] },
    { t: 'Früher, jetzt, später', kurz: '<b>avant, autrefois, au début, il y a 100 ans</b> → Imparfait · <b>maintenant</b> → Präsens · <b>en 2050, plus tard, dans dix ans, l’année prochaine, bientôt</b> → Futur',
      html: () => lead('Die Zeitwörter zeigen dir, welche Zeit du brauchst.') +
        schritte(['<b>Zeitwort suchen:</b> früher (il y a cent ans, autrefois, au début, quand … étaient jeunes) oder später (en 2050, plus tard, dans dix ans, l’année prochaine, bientôt)?', '<b>Früher → Imparfait</b> (nous-Stamm + -ais, -ait …): il fais<b>ait</b>.', '<b>Später → Futur</b>: il fer<b>a</b>.']) +
        tabelle(['früher → Imparfait', 'später → Futur'], [[H('<b>Il y a cent ans</b>, il y <b>avait</b> moins de voitures.') + de('Vor hundert Jahren gab es weniger Autos.'), H('<b>En 2050</b>, il y <b>aura</b> des voitures électriques.') + de('2050 wird es Elektroautos geben.')],
          [H('<b>Au début</b>, je ne <b>comprenais</b> rien.') + de('Am Anfang verstand ich nichts.'), H('<b>L’année prochaine</b>, je <b>parlerai</b> mieux.') + de('Nächstes Jahr werde ich besser sprechen.')]]) +
        achtung('<b>il y a</b> + Zeit (il y a cent ans) heißt „vor“ → Vergangenheit. <b>dans</b> + Zeit (dans dix ans) heißt „in“ → Zukunft.') +
        soTest(C_ZEIT[0], C_ZEIT[1], 'En 2050, il y ' + L + ' des jardins sur les toits. <small>(avoir)</small>', 'En 2050, il y <b>aura</b> des jardins sur les toits.'),
      aufgaben: ['zeit', 'zeit'] },
    { t: 'si + Präsens → Futur', kurz: '<b>Si</b> + Präsens, … Futur: <b>Si</b> tu <b>travailles</b>, tu <b>réussiras</b>. – Nach <b>si</b> nie Futur!',
      html: () => lead('Mit <b>si</b> (wenn) sagst du, was passiert, <b>wenn</b> eine Bedingung erfüllt ist.') +
        schritte(['<b>Wo ist die Lücke?</b> Im Teil mit <b>si</b> → <b>Präsens</b> (si tu travaill<b>es</b>).', 'Im <b>anderen</b> Teil → <b>Futur</b> (tu réussir<b>as</b>).']) +
        tabelle(['si + Präsens', 'Futur'], [[H('<b>Si</b> tu <b>trouves</b> un projet,') + de('Wenn du ein Projekt findest,'), H('tu <b>travailleras</b> mieux.') + de('wirst du besser arbeiten.')], [H('<b>S’</b>il <b>fait</b> beau,') + de('Wenn das Wetter schön ist,'), H('on <b>ira</b> au parc.') + de('gehen wir in den Park.')]]) +
        achtung('Nach <b>si</b> steht <b>nie</b> das Futur: si tu <s>travailleras</s> → si tu <b>travailles</b>. Und: si + il → <b>s’il</b>.') +
        soTest(C_SI[0], C_SI[1], 'Si j’ai le temps, je ' + L + '. <small>(venir)</small>', 'Si j’ai le temps, je <b>viendrai</b>.'),
      aufgaben: ['si', 'si'] },
  ],
  karten: {
    futur: { t: 'Futur: regelmäßige Verben', gen: (b) => {
      const [s, p] = zufall(FUT_SUBJ), [inf, st, rest] = zufall(FUT_V), z = zufall(ZEIT_F), r = st + END_F[p];
      const sub = s === 'je' ? (vokal(r) ? 'j’' : 'je ') : s + ' ', satz = z + ' ' + sub + '___ ' + rest + '.';
      const warum = (st === inf ? 'Grundform <b>' + inf + '</b>' : '<b>' + inf + '</b> → e weg → <b>' + st + '</b>') + ' + Endung für ' + PERS[p] + ' <b>-' + END_F[p] + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + inf + ')</small>', r, ANDERE[p].map((q) => st + END_F[q]), warum, { consigne: C_FUT, hoerNach: voll(satz, r) });
      return TL('Setz <b>' + inf + '</b> ins Futur simple.', satz, [r].concat(sub === 'j’' ? ['j’' + r] : []), warum, { consigne: C_FUT, hoerNach: voll(satz, r) });
    } },
    irr: { t: 'Futur: serai, aurai, irai, ferai …', gen: (b) => {
      const [satz, v, p] = zufall(IRR), r = IRR_ST[v] + END_F[p], warum = v + ' → Stamm <b>' + IRR_ST[v] + '-</b> + <b>-' + END_F[p] + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + v + ')</small>', r, [IRR_FALSCH[v] + END_F[p], ...ANDERE[p].slice(0, 2).map((q) => IRR_ST[v] + END_F[q])], warum, { consigne: C_FUT, hoerNach: voll(satz, r) });
      return TL('Setz <b>' + v + '</b> ins Futur simple.', satz, r, warum, { consigne: C_FUT, hoerNach: voll(satz, r) });
    } },
    zeit: { t: 'Imparfait oder Futur?', gen: (b) => {
      const [satz, inf, r, f, zeit] = zufall(ZEIT), signal = satz.split(',')[0];
      const warum = '<b>' + esc(signal) + '</b> → ' + (zeit === 'imp' ? 'früher → <b>Imparfait</b>' : 'später → <b>Futur</b>') + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + inf + ')</small>', r, [], warum, { optionen: mischen([r, f]), consigne: C_ZEIT, hoerNach: voll(satz, r) });
      return TL('Ergänze <b>' + inf + '</b>: Imparfait oder Futur?', satz, r, warum, { consigne: C_ZEIT, hoerNach: voll(satz, r) });
    } },
    si: { t: 'si + Präsens → Futur', gen: (b) => {
      const [satz, inf, r, f, teil] = zufall(SI), warum = (teil === 'si' ? 'Nach <b>si</b> steht das <b>Präsens</b>' : 'Nach dem si-Teil (Präsens) kommt das <b>Futur</b>') + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + inf + ')</small>', r, f, warum, { consigne: C_SI, hoerNach: voll(satz, r) });
      return TL('Ergänze <b>' + inf + '</b> (si + Präsens → Futur).', satz, r, warum, { consigne: C_SI, hoerNach: voll(satz, r) });
    } },
  },
  test: () => [['futur', 1], ['futur', 1], ['futur', 1], ['irr', 1], ['irr', 1], ['irr', 1], ['zeit', 1], ['zeit', 1], ['si', 1], ['si', 1]],
  spiel: { t: 'Futur-Blitz', sy: '🚀', was: 'serai, aura, iront? Tipp schnell die richtige Form im Futur.', karten: ['futur', 'irr', 'zeit'] },
};

// ---------- Etappe 2: Raconter une aventure ----------
// [Satz, Grundform, richtig, andere Zeit, 'imp' | 'pc', Signal]
const IPC = [
  ['Quand nous sommes partis, il ___ beau.', 'faire', 'faisait', 'a fait', 'imp', 'Wie war das Wetter, als wir losgingen? → Kulisse'],
  ['Soudain, nous ___ un cerf.', 'voir', 'avons vu', 'voyions', 'pc', '<b>Soudain</b> → eine plötzliche Handlung'],
  ['Nous ___ depuis une heure quand nous avons vu la cascade.', 'marcher', 'marchions', 'avons marché', 'imp', 'Was war gerade im Gang? → Kulisse'],
  ['Tout à coup, Chloé ___ : « Où est le chemin ? »', 'crier', 'a crié', 'criait', 'pc', '<b>Tout à coup</b> → eine plötzliche Handlung'],
  ['Le soleil ___ et mon portable n’avait plus de batterie.', 'descendre', 'descendait', 'est descendu', 'imp', 'Beschreibung der Situation'],
  ['Heureusement, le garde forestier ___ très rapidement.', 'arriver', 'est arrivé', 'arrivait', 'pc', 'eine Handlung der Geschichte'],
  ['À la fin, nous ___ un chocolat chaud au village.', 'boire', 'avons bu', 'buvions', 'pc', '<b>À la fin</b> → die letzte Handlung'],
  ['C’___ un dimanche d’hiver.', 'être', 'était', 'a été', 'imp', 'Beschreibung: Wann war es?'],
  ['Quand je suis sorti, il ___ très fort.', 'neiger', 'neigeait', 'a neigé', 'imp', 'Wie war das Wetter, als …? → Kulisse'],
  ['Soudain, mon frère ___ dans la neige.', 'tomber', 'est tombé', 'tombait', 'pc', '<b>Soudain</b> → eine plötzliche Handlung'],
  ['D’abord, nous ___ une bataille de boules de neige.', 'faire', 'avons fait', 'faisions', 'pc', '<b>D’abord</b> → die erste Handlung'],
  ['Il ___ de plus en plus sombre et j’avais peur.', 'faire', 'faisait', 'a fait', 'imp', 'Beschreibung der Situation'],
];
// [Adjektiv, Adverb, Satz, falsche]
const ADV = [
  ['rapide', 'rapidement', 'Le garde forestier est arrivé ___.', ['rapide', 'rapidment', 'rapidemant']],
  ['heureux', 'heureusement', '___, il ne pleuvait pas.', ['heureuxment', 'heureusment', 'heureux']],
  ['doux', 'doucement', 'Parlez ___ : les animaux ont peur du bruit.', ['douxment', 'doucment', 'doux']],
  ['final', 'finalement', '___, nous sommes rentrés à la maison.', ['finalment', 'final', 'finallement']],
  ['discret', 'discrètement', 'Le chat sauvage vit ___ dans la forêt.', ['discretment', 'discrètment', 'discret']],
  ['malheureux', 'malheureusement', '___, le castor dort pendant la journée.', ['malheureuxment', 'malheureusment', 'malheureux']],
  ['lent', 'lentement', 'Le hérisson marche ___.', ['lentment', 'lent', 'lentemant']],
  ['vrai', 'vraiment', 'Cette cascade est ___ belle !', ['vraiement', 'vrai', 'vraimant']],
  ['calme', 'calmement', 'Léa a expliqué ___ où nous étions.', ['calmment', 'calme', 'calmemant']],
  ['sérieux', 'sérieusement', 'Ben travaille ___ pour le projet vert.', ['sérieuxment', 'sérieusment', 'sérieux']],
  ['facile', 'facilement', 'Avec une carte, nous avons ___ trouvé le chemin.', ['facilment', 'facile', 'facilemant']],
];
const ADV_W = { rapide: 'rapide (schon mit e) + ment', heureux: 'heureux → weiblich heureuse + ment', doux: 'doux → weiblich douce + ment', final: 'final → weiblich finale + ment', discret: 'discret → weiblich discrète + ment',
  malheureux: 'malheureux → weiblich malheureuse + ment', lent: 'lent → weiblich lente + ment', vrai: 'vrai endet auf Vokal → vrai + ment (ohne e)', calme: 'calme (schon mit e) + ment', sérieux: 'sérieux → weiblich sérieuse + ment', facile: 'facile (schon mit e) + ment' };
const ORDRE = [
  ['D’abord, nous avons marché entre les rochers.', 'Soudain, nous nous sommes perdues.', 'Heureusement, le garde forestier est arrivé.', 'À la fin, nous avons bu un chocolat chaud.'],
  ['D’abord, nous avons fait une bataille de boules de neige.', 'Soudain, mon frère est tombé dans la neige.', 'Heureusement, il n’avait pas mal.', 'Finalement, nous sommes rentrés à la maison.'],
  ['D’abord, la classe a compté les déchets de la cantine.', 'Ensuite, les élèves ont proposé des solutions.', 'Maintenant, il y a deux fois moins de déchets.', 'Bientôt, un grand-père viendra aider à réparer les vélos.'],
  ['D’abord, nous avons pris le bus pour la réserve naturelle.', 'Ensuite, la guide nous a montré un arbre.', 'Tout à coup, nous avons vu un renard.', 'À la fin, nous avons pique-niqué au bord de la rivière.'],
  ['D’abord, Mia a brossé la vieille chatte.', 'Ensuite, elle a nourri les lapins.', 'Soudain, un chien a aboyé très fort.', 'Heureusement, sa tante l’a vite calmé.'],
];
const C_IPC = ['Imparfait ou passé composé ? Conjugue.', 'Imparfait oder Passé composé? Konjugiere.'];
const C_ADV = ['Forme l’adverbe en -ment.', 'Bilde das Adverb auf -ment.'];
const C_ORDRE = ['Remets l’histoire dans l’ordre.', 'Bring die Geschichte in die richtige Reihenfolge.'];
const E2 = {
  id: 'recit', t: 'Raconter une aventure', sy: '🥾', farbe: '#ffd166', ex: 'Ex. 2', punkte: 8,
  imTest: [C_IPC, C_ADV, C_ORDRE],
  regeln: [
    { t: 'Imparfait oder Passé composé?', kurz: '<b>Imparfait</b> = die Situation (il faisait beau, nous marchions) · <b>Passé composé</b> = die Handlungen (soudain, nous avons vu …)',
      html: () => lead('Wenn du ein Abenteuer erzählst, brauchst du zwei Zeiten: Das <b>Imparfait</b> beschreibt die <b>Situation</b>, das <b>Passé composé</b> erzählt die <b>Handlungen</b>.') +
        schritte(['<b>Frag dich:</b> Beschreibt der Satz, wie es war (Wetter, Ort, Gefühl, was gerade lief)? → <b>Imparfait</b>.', 'Erzählt er, was dann <b>passiert</b> ist (soudain, tout à coup, d’abord, à la fin)? → <b>Passé composé</b>.']) +
        tabelle(['Imparfait – die Situation', 'Passé composé – die Handlung'], [[H('Il <b>faisait</b> beau.') + de('Das Wetter war schön.'), H('Nous <b>avons quitté</b> le chemin.') + de('Wir haben den Weg verlassen.')], [H('Nous <b>marchions</b> entre les rochers.') + de('Wir gingen zwischen den Felsen.'), H('Soudain, Chloé <b>a crié</b>.') + de('Plötzlich hat Chloé geschrien.')]]) +
        achtung('Nach <b>depuis</b> + Zeit in einer Geschichte steht das Imparfait: Nous <b>marchions</b> depuis une heure.') +
        soTest(C_IPC[0], C_IPC[1], 'Soudain, nous ' + L + ' un cerf. <small>(voir)</small>', 'Soudain, nous <b>avons vu</b> un cerf.'),
      aufgaben: ['ipc', 'ipc'] },
    { t: 'Adverbien auf -ment', kurz: 'weibliches Adjektiv + <b>-ment</b>: heureuse → heureuse<b>ment</b>, douce → douce<b>ment</b> · Vokal am Ende: vrai → vrai<b>ment</b>',
      html: () => lead('Ein <b>Adverb</b> sagt, <b>wie</b> etwas passiert. Viele Adverbien enden auf <b>-ment</b> (wie „-lich“ im Deutschen).') +
        schritte(['<b>Weibliche Form</b> des Adjektivs bilden: heureux → heureuse · lent → lente.', '<b>-ment</b> anhängen: heureuse<b>ment</b>.', 'Endet das Adjektiv auf einen <b>Vokal</b> (vrai), kommt -ment direkt dran: vrai<b>ment</b>.']) +
        tabelle(['Adjektiv', 'weiblich', 'Adverb'], [['rapide', 'rapide', 'rapide<b>ment</b>'], ['heureux', 'heureuse', 'heureuse<b>ment</b>'], ['doux', 'douce', 'douce<b>ment</b>'], ['discret', 'discrète', 'discrète<b>ment</b>'], ['lent', 'lente', 'lente<b>ment</b>'], ['vrai', '–', 'vrai<b>ment</b> (!)']]) +
        bspDe([['Le garde est arrivé <b>rapidement</b>.', 'Der Förster ist schnell gekommen.'], ['<b>Heureusement</b>, il ne pleuvait pas.', 'Zum Glück regnete es nicht.']]) +
        achtung('Nicht „heureuxment“: Du brauchst die <b>weibliche</b> Form: heureu<b>se</b> → heureu<b>sement</b>.') +
        soTest(C_ADV[0], C_ADV[1], L + ', il ne pleuvait pas. <small>(heureux)</small>', '<b>Heureusement</b>, il ne pleuvait pas.'),
      aufgaben: ['adverbe', 'adverbe'] },
    { t: 'Die Geschichte ordnen', kurz: '<b>d’abord</b> → <b>ensuite</b> → <b>soudain / tout à coup</b> → <b>heureusement</b> → <b>à la fin / finalement</b> · <b>depuis ce jour</b>, …',
      html: () => lead('Diese Wörter zeigen die Reihenfolge einer Geschichte. Sie stehen am <b>Satzanfang</b>.') +
        schritte(['<b>Lies nur das erste Wort</b> jedes Satzes.', '<b>Ordne nach der Tabelle:</b> d’abord → ensuite → soudain → heureusement → à la fin.']) +
        tabelle(['Wort', 'auf Deutsch', 'wann?'], [['d’abord', 'zuerst', 'Anfang'], ['ensuite / après', 'dann / danach', 'Mitte'], ['soudain / tout à coup', 'plötzlich', 'das Problem'], ['heureusement', 'zum Glück', 'die Lösung'], ['à la fin / finalement', 'am Ende / schließlich', 'Schluss'], ['maintenant · bientôt', 'jetzt · bald', 'heute · später']]) +
        bspDe([['<b>D’abord</b>, nous avons marché entre les rochers.', 'Zuerst sind wir zwischen den Felsen gegangen.'], ['<b>À la fin</b>, nous avons bu un chocolat chaud.', 'Am Ende haben wir eine heiße Schokolade getrunken.']]) +
        achtung('<b>Soudain</b> steht nie am Anfang: Erst muss etwas normal laufen, dann passiert plötzlich etwas.') +
        soTest(C_ORDRE[0], C_ORDRE[1], 'Soudain, … · À la fin, … · D’abord, … · Heureusement, …', 'D’abord → Soudain → Heureusement → À la fin'),
      aufgaben: ['ordre', 'ordre'] },
  ],
  karten: {
    ipc: { t: 'Imparfait oder Passé composé?', gen: (b) => {
      const [satz, inf, r, f, zeit, signal] = zufall(IPC), warum = signal + ' → <b>' + (zeit === 'imp' ? 'imparfait' : 'passé composé') + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + inf + ')</small>', r, [], warum, { optionen: mischen([r, f]), consigne: C_IPC, hoerNach: voll(satz, r) });
      return TL('Ergänze <b>' + inf + '</b>: Imparfait oder Passé composé?', satz, r, warum, { consigne: C_IPC, hoerNach: voll(satz, r) });
    } },
    adverbe: { t: 'Adverbien auf -ment', gen: (b) => {
      const [adj, adv, satz, f] = zufall(ADV), vorn = satz.startsWith('___'), g = (x) => (vorn ? gross(x) : x), r = g(adv);
      const warum = ADV_W[adj] + ' → ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + adj + ')</small>', r, f.map(g), warum, { consigne: C_ADV, hoerNach: voll(satz, r) });
      return TL('Bilde das Adverb von <b>' + adj + '</b>.', satz, r, warum, { consigne: C_ADV, hoerNach: voll(satz, r) });
    } },
    ordre: { t: 'Die Geschichte ordnen', gen: (b) => {
      const g = zufall(ORDRE), warum = 'Die Reihenfolge: ' + g.map((x) => '<b>' + esc(x.split(',')[0]) + '</b>').join(' → ') + '.<br>' + g.map(esc).join(' ');
      if (b === 0) { const [i, wann] = zufall([[0, 'am Anfang'], [3, 'am Ende']]); return W('Welcher Satz steht <b>' + wann + '</b>?', g[i], [], warum, { optionen: mischen(g), consigne: C_ORDRE }); }
      return K('Bring die Geschichte in die richtige Reihenfolge.', g, [g.join(' ')], warum, { consigne: C_ORDRE });
    } },
  },
  test: () => [['ipc', 1], ['ipc', 1], ['ipc', 1], ['adverbe', 1], ['adverbe', 1], ['adverbe', 1], ['ordre', 2]],
  spiel: { t: 'Abenteuer-Blitz', sy: '🥾', was: 'Situation oder Handlung? heureusement oder heureuxment? Tipp schnell.', karten: ['ipc', 'adverbe'] },
};

// ---------- Etappe 3: Les animaux ----------
const ETRE = { je: 'suis', tu: 'es', il: 'est', nous: 'sommes', vous: 'êtes', ils: 'sont' };
const ETRE_FALSCH = { je: 'est', tu: 'est', il: 'es', nous: 'sont', vous: 'est', ils: 'est' };
const ETD = [['Mia', 'il', 'brosser la vieille chatte.'], ['Nous', 'nous', 'nourrir les lapins.'], ['Tu', 'tu', 'faire tes devoirs ?'], ['Les chiens', 'ils', 'jouer dans le jardin.'], ['Je', 'je', 'promener le chien du voisin.'],
  ['Ma tante', 'il', 'promener les chiens du refuge.'], ['Vous', 'vous', 'regarder un film sur les castors ?'], ['Le castor', 'il', 'construire un barrage.'], ['Mes amis', 'ils', 'préparer le pique-nique.'], ['Je', 'je', 'lire un livre sur les animaux.']];
const CFEM = { affectueux: 'affectueuse', joueur: 'joueuse', peureux: 'peureuse', doux: 'douce', curieux: 'curieuse', timide: 'timide', calme: 'calme' };
const CDE = { affectueux: 'verschmust', joueur: 'verspielt', peureux: 'ängstlich', doux: 'sanft', curieux: 'neugierig', timide: 'schüchtern', calme: 'ruhig' };
const CAR = [['Mimi est très ___.', 'affectueux', 'f'], ['Ma chienne est très ___.', 'joueur', 'f'], ['Les lapins sont ___.', 'peureux', 'mpl'], ['La vieille chatte est très ___.', 'doux', 'f'],
  ['Biscotte est une petite chienne ___.', 'curieux', 'f'], ['Mes deux chattes sont ___.', 'timide', 'fpl'], ['Caramel est ___ et très joueur.', 'affectueux', 'm'], ['Les chiennes du refuge sont ___.', 'joueur', 'fpl'],
  ['Cette vieille chatte est ___.', 'calme', 'f'], ['Les petites souris sont ___.', 'peureux', 'fpl'], ['Mon chat est ___ : il veut tout voir.', 'curieux', 'm'], ['Ces deux lapines sont très ___.', 'doux', 'fpl']];
const cForm = (a, g) => (g === 'm' ? a : g === 'mpl' ? (/x$/.test(a) ? a : a + 's') : g === 'f' ? CFEM[a] : CFEM[a] + 's');
const C_W = { m: 'männlich, Singular', f: 'weiblich', mpl: 'männlich, Plural', fpl: 'weiblich, Plural' };
// [Satz, richtig, falsche]
const PORTRAIT = [
  ['Le chat sauvage ___ à un gros chat gris.', 'ressemble', ['vit', 'mange', 'a'], '<b>ressembler à</b> = ähnlich sein wie'],
  ['Pistache ___ besoin de beaucoup de place.', 'a', ['est', 'vit', 'fait'], '<b>avoir besoin de</b> = brauchen'],
  ['Le chat sauvage ___ protégé : il est interdit de le chasser.', 'est', ['a', 'vit', 'ressemble'], '<b>être protégé</b> = geschützt sein'],
  ['Le lapin ___ surtout du foin et des légumes.', 'mange', ['vit', 'ressemble', 'est'], '<b>manger</b> + Futter'],
  ['La cigogne noire ___ des poissons et des grenouilles.', 'mange', ['vit', 'ressemble', 'est'], '<b>manger</b> + Futter'],
  ['Le castor ___ des barrages avec du bois.', 'construit', ['mange', 'ressemble', 'vit'], '<b>construire</b> = bauen'],
  ['Caramel ___ courir : il lui faut un jardin.', 'adore', ['vit', 'mange', 'ressemble'], '<b>adorer</b> + Grundform = sehr gern tun'],
  ['Le hérisson ___ des piquants sur le dos.', 'a', ['est', 'vit', 'ressemble'], '<b>avoir</b> = haben'],
  ['En hiver, la cigogne noire ___ en Afrique.', 'part', ['ressemble', 'a', 'construit'], '<b>partir</b> = wegziehen, wegfliegen'],
  ['Mimi ___ dormir au soleil.', 'aime', ['vit', 'mange', 'a'], '<b>aimer</b> + Grundform = gern tun'],
];
const ANIMAUX = [['🐶', 'le chien'], ['🐱', 'le chat'], ['🐇', 'le lapin'], ['🐴', 'le cheval'], ['🐦', 'l’oiseau'], ['🐟', 'le poisson'], ['🦉', 'le hibou'], ['🦊', 'le renard'], ['🦔', 'le hérisson'], ['🐸', 'la grenouille']];
const C_ETD = ['Complète avec être en train de.', 'Ergänze mit être en train de (gerade etwas tun).'];
const C_CAR = ['Accorde l’adjectif.', 'Gleiche das Adjektiv an.'];
const C_PORT = ['Complète le portrait de l’animal.', 'Ergänze das Tierporträt.'];
const C_ANI = ['Comment s’appelle cet animal ?', 'Wie heißt dieses Tier?'];
const E3 = {
  id: 'animaux', t: 'Les animaux', sy: '🐾', farbe: '#7dffb0', ex: 'Ex. 3', punkte: 8,
  imTest: [C_ETD, C_CAR, C_PORT],
  regeln: [
    { t: 'être en train de – gerade etwas tun', kurz: '<b>être en train de</b> + Grundform = gerade etwas tun: Je <b>suis en train de</b> brosser la chatte.',
      html: () => lead('Mit <b>être en train de</b> sagst du, was jemand <b>gerade jetzt</b> macht.') +
        schritte(['<b>Wer?</b> Person bestimmen: Mia → elle · les chiens → ils.', '<b>être</b> passend: suis, es, est, sommes, êtes, sont.', 'Dann <b>en train de</b> + Verb in der Grundform.']) +
        tabelle(['', 'être en train de + Grundform'], [['je', '<b>suis</b> en train de brosser'], ['tu', '<b>es</b> en train de faire'], ['il / elle', '<b>est</b> en train de promener'], ['nous', '<b>sommes</b> en train de nourrir'], ['vous', '<b>êtes</b> en train de regarder'], ['ils / elles', '<b>sont</b> en train de jouer']]) +
        bspDe([['Je <b>suis en train de</b> brosser Mimi.', 'Ich bürste gerade Mimi.'], ['Qu’est-ce que tu <b>es en train de</b> faire ?', 'Was machst du gerade?']]) +
        achtung('Das <b>de</b> nicht vergessen – nicht „en train à“. Vor einem Vokal: en train <b>d’</b>écrire.') +
        soTest(C_ETD[0], C_ETD[1], 'Nous ' + L + ' nourrir les lapins.', 'Nous <b>sommes en train de</b> nourrir les lapins.'),
      aufgaben: ['enTrain', 'enTrain'] },
    { t: 'Der Charakter: männlich und weiblich', kurz: 'affectu<b>eux</b> → affectu<b>euse</b> · jou<b>eur</b> → jou<b>euse</b> · dou<b>x</b> → dou<b>ce</b> · calme, timide bleiben gleich',
      html: () => lead('Das Adjektiv richtet sich nach dem Tier: männlich oder weiblich, eins oder mehrere.') +
        schritte(['<b>Welches Tier?</b> chien, chat, lapin → männlich · chienne, chatte, lapine, souris → weiblich.', '<b>Endung</b> aus der Tabelle: -eux → -euse · -eur → -euse · doux → douce.', '<b>Mehrzahl:</b> + s – aber -eux bleibt gleich.']) +
        tabelle(['il est …', 'elle est …', 'auf Deutsch'], [['affectu<b>eux</b>', 'affectu<b>euse</b>', 'verschmust'], ['peur<b>eux</b>', 'peur<b>euse</b>', 'ängstlich'], ['curi<b>eux</b>', 'curi<b>euse</b>', 'neugierig'], ['jou<b>eur</b>', 'jou<b>euse</b>', 'verspielt'], ['dou<b>x</b>', 'dou<b>ce</b>', 'sanft'], ['calme · timide', 'calme · timide', 'ruhig · schüchtern']]) +
        bspDe([['Caramel est <b>affectueux</b>. Mimi est <b>affectueuse</b>.', 'Caramel ist verschmust. Mimi ist verschmust.'], ['La chatte est très <b>douce</b>.', 'Die Katze ist sehr sanft.']]) +
        achtung('Mehrzahl: <b>-eux</b> bleibt gleich (des lapins peur<b>eux</b>), sonst <b>+s</b>: des chattes peur<b>euses</b>, timide<b>s</b>.') +
        soTest(C_CAR[0], C_CAR[1], 'Mimi est très ' + L + '. <small>(affectueux)</small>', 'Mimi est très <b>affectueuse</b>.'),
      aufgaben: ['caractere', 'caractere'] },
    { t: 'Ein Tier vorstellen', kurz: 'Il <b>vit</b> … · Il <b>mange</b> … · Il <b>ressemble à</b> … · Il <b>a besoin de</b> … · Il <b>est protégé</b>.',
      html: () => lead('Mit diesen Bausteinen stellst du ein Tier vor. Das <b>kleine Wort danach</b> zeigt dir oft das richtige Verb.') +
        schritte(['<b>Schau, was nach der Lücke kommt:</b> à … → ressemble · besoin de → a · protégé → est · ein Verb (courir, dormir) → adore / aime.', '<b>Futter</b> (des poissons, du foin) → mange · <b>Ort</b> (près des rivières) → vit.']) +
        tabelle(['Baustein', 'Deutsch', 'Beispiel'], [['vivre: il <b>vit</b>', 'leben', H('Le castor <b>vit</b> près des rivières.')], ['manger', 'fressen', H('Il <b>mange</b> des poissons.')], ['ressembler <b>à</b>', 'aussehen wie', H('Il <b>ressemble à</b> un gros chat.')],
          ['avoir besoin <b>de</b>', 'brauchen', H('Il <b>a besoin de</b> beaucoup de place.')], ['être protégé', 'geschützt sein', H('Il <b>est protégé</b>.')], ['construire: il <b>construit</b>', 'bauen', H('Le castor <b>construit</b> des barrages.')], ['adorer / aimer + Verb', 'sehr gern / gern tun', H('Mimi <b>aime</b> dormir au soleil.')]]) +
        achtung('<b>besoin</b> geht mit <b>avoir</b>: il <b>a</b> besoin de … – nicht „il est besoin“.') +
        soTest(C_PORT[0], C_PORT[1], 'Le chat sauvage ' + L + ' à un gros chat gris.', 'Le chat sauvage <b>ressemble</b> à un gros chat gris.'),
      aufgaben: ['portrait', 'portrait'] },
    { t: 'Die Tiere', kurz: 'le chien · le chat · le lapin · le cheval · l’oiseau · le poisson · le hibou · le renard · le hérisson · la grenouille',
      html: () => lead('Lern die Tiere immer <b>mit Artikel</b> (le, la, l’).') +
        schritte(['<b>Schau das Bild an.</b>', '<b>Sag das Tier mit Artikel</b>: le, la oder l’.']) +
        tabelle(['', 'Tier', 'Deutsch'], [['🐶', H('le chien'), 'der Hund'], ['🐱', H('le chat'), 'die Katze'], ['🐇', H('le lapin'), 'das Kaninchen'], ['🐴', H('le cheval'), 'das Pferd'], ['🐦', H('l’oiseau'), 'der Vogel'], ['🐟', H('le poisson'), 'der Fisch'], ['🦉', H('le hibou'), 'die Eule'], ['🦊', H('le renard'), 'der Fuchs'], ['🦔', H('le hérisson'), 'der Igel'], ['🐸', H('la grenouille'), 'der Frosch']]) +
        achtung('Das Geschlecht ist oft anders als auf Deutsch: <b>die</b> Katze = <b>le</b> chat · <b>der</b> Frosch = <b>la</b> grenouille. Vor einem Vokal: <b>l’</b>oiseau.') +
        soTest(C_ANI[0], C_ANI[1], '🦊', '<b>le renard</b>'),
      aufgaben: ['animal', 'animal'] },
  ],
  karten: {
    enTrain: { t: 'être en train de', gen: (b) => {
      const [S, p, rest] = zufall(ETD), r = ETRE[p] + ' en train de', satz = S + ' ___ ' + rest, warum = PERS[p] + ' → <b>' + ETRE[p] + '</b> + en train <b>de</b> + Grundform: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [ETRE_FALSCH[p] + ' en train de', ETRE[p] + ' en train', ETRE[p] + ' en train à'], warum, { consigne: C_ETD, hoerNach: voll(satz, r) });
      return TL('Ergänze mit <b>être en train de</b>.', satz, r, warum, { consigne: C_ETD, hoerNach: voll(satz, r) });
    } },
    caractere: { t: 'affectueux, affectueuse …', gen: (b) => {
      const [satz, a, g] = zufall(CAR), r = cForm(a, g), warum = '<b>' + esc(satz.split(/ (?:est|sont) /)[0]) + '</b>: ' + C_W[g] + ' → <b>' + r + '</b> (' + CDE[a] + '): ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + a + ')</small>', r, ['m', 'f', 'mpl', 'fpl'].map((x) => cForm(a, x)).concat(a === 'joueur' ? ['joueure'] : a === 'doux' ? ['douse'] : []), warum, { consigne: C_CAR, hoerNach: voll(satz, r) });
      return TL('Gleiche <b>' + a + '</b> an.', satz, r, warum, { consigne: C_CAR, hoerNach: voll(satz, r) });
    } },
    portrait: { t: 'Ein Tier vorstellen', gen: (b) => {
      const [satz, r, f, erkl] = zufall(PORTRAIT), warum = erkl + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, f, warum, { consigne: C_PORT, hoerNach: voll(satz, r) });
      return TL('Ergänze das passende Verb.', satz, r, warum, { consigne: C_PORT, hoerNach: voll(satz, r) });
    } },
    animal: { t: 'Die Tiere', gen: (b) => {
      const [sy, r] = zufall(ANIMAUX), bild = '<div style="font-size:72px;line-height:1.1;text-align:center">' + sy + '</div>';
      if (b < 2) return W('<b>Comment s’appelle cet animal ?</b>', r, ANIMAUX.map((x) => x[1]), 'C’est <b>' + r + '</b>.', { bild, consigne: C_ANI, hoerNach: r });
      return T('<b>Comment s’appelle cet animal ?</b> <small>(mit le, la oder l’)</small>', [r, r.replace(/^(le|la) |^l’/, '')], 'C’est <b>' + r + '</b>.', { bild, consigne: C_ANI, hoerNach: r });
    } },
  },
  test: () => [['enTrain', 1], ['enTrain', 1], ['caractere', 1], ['caractere', 1], ['caractere', 1], ['portrait', 1], ['portrait', 1], ['animal', 1]],
  spiel: { t: 'Tier-Blitz', sy: '🐾', was: 'Welches Tier? affectueux oder affectueuse? Tipp schnell.', karten: ['animal', 'caractere', 'portrait'] },
};

// ---------- Etappe 4: Conseils et planète ----------
// [Satz mit [Objekt], richtig, falsche]
const IP = [
  ['Promène [le chien] !', 'Promène-le !', ['Le promène !', 'Promène-lui !', 'Promène-les !']], ['Brosse [la chatte] !', 'Brosse-la !', ['La brosse !', 'Brosse-lui !', 'Brosse-le !']],
  ['Donne de l’eau [au lapin] !', 'Donne-lui de l’eau !', ['Lui donne de l’eau !', 'Donne-le de l’eau !', 'Donne-leur de l’eau !']], ['Caresse [les chatons] !', 'Caresse-les !', ['Les caresse !', 'Caresse-leur !', 'Caresse-le !']],
  ['Nourrissez [le chiot] !', 'Nourrissez-le !', ['Le nourrissez !', 'Nourrissez-lui !', 'Nourrissez-la !']], ['Donnez ces médicaments [à Rocky] !', 'Donnez-lui ces médicaments !', ['Lui donnez ces médicaments !', 'Donnez-le ces médicaments !', 'Donnez-leur ces médicaments !']],
  ['Éteins [la lumière] !', 'Éteins-la !', ['L’éteins !', 'Éteins-lui !', 'Éteins-le !']], ['Triez [les déchets] !', 'Triez-les !', ['Les triez !', 'Triez-leur !', 'Triez-la !']],
  ['Répare [ton vélo] !', 'Répare-le !', ['Le répare !', 'Répare-lui !', 'Répare-la !']], ['Téléphone [à tes grands-parents] !', 'Téléphone-leur !', ['Leur téléphone !', 'Téléphone-les !', 'Téléphone-lui !']],
  ['Parle [à la vétérinaire] !', 'Parle-lui !', ['Lui parle !', 'Parle-la !', 'Parle-leur !']], ['Vaccinez [votre chiot] !', 'Vaccinez-le !', ['Le vaccinez !', 'Vaccinez-lui !', 'Vaccinez-les !']],
];
// [il faut …, Imperativ (vous), falsche]
const CONSEIL = [
  ['Il faut promener le chien.', 'Promenez le chien !', ['Promené le chien !', 'Promènez le chien !', 'Promenez-le chien !']],
  ['Il faut donner de l’eau au chat.', 'Donnez de l’eau au chat !', ['Donné de l’eau au chat !', 'Donnez du l’eau au chat !', 'Donnez de l’eau à le chat !']],
  ['Il ne faut pas donner de chocolat au chien.', 'Ne donnez pas de chocolat au chien !', ['Ne pas donnez de chocolat au chien !', 'Donnez ne pas de chocolat au chien !', 'Ne donnez pas du chocolat au chien !']],
  ['Il faut trier les déchets.', 'Triez les déchets !', ['Trié les déchets !', 'Triiez les déchets !', 'Triez le déchets !']],
  ['Il faut éteindre la lumière.', 'Éteignez la lumière !', ['Éteindez la lumière !', 'Éteinez la lumière !', 'Éteigné la lumière !']],
  ['Il ne faut pas jeter les bouteilles dans la nature.', 'Ne jetez pas les bouteilles dans la nature !', ['Ne pas jetez les bouteilles dans la nature !', 'Ne jettez pas les bouteilles dans la nature !', 'Jetez ne pas les bouteilles dans la nature !']],
  ['Il faut prendre rendez-vous chez le vétérinaire.', 'Prenez rendez-vous chez le vétérinaire !', ['Prendez rendez-vous chez le vétérinaire !', 'Prennez rendez-vous chez le vétérinaire !', 'Pris rendez-vous chez le vétérinaire !']],
  ['Il ne faut pas faire de bruit dans la forêt.', 'Ne faites pas de bruit dans la forêt !', ['Ne faisez pas de bruit dans la forêt !', 'Ne pas faites de bruit dans la forêt !', 'Ne faites pas du bruit dans la forêt !']],
  ['Il faut réparer les vélos cassés.', 'Réparez les vélos cassés !', ['Réparé les vélos cassés !', 'Réparrez les vélos cassés !', 'Réparez les vélos cassé !']],
  ['Il faut économiser l’eau.', 'Économisez l’eau !', ['Économisé l’eau !', 'Économisez le eau !', 'Économisiez l’eau !']],
];
const GESTE = [
  ['Il faut ___ la lumière en sortant.', 'éteindre'], ['On peut ___ son vélo au lieu d’en acheter un nouveau.', 'réparer'], ['Prends une douche courte pour ___ l’eau.', 'économiser'],
  ['À la cantine, il faut ___ les déchets : le papier ici, le plastique là.', 'trier'], ['Pour ___ l’énergie, ferme la fenêtre quand le chauffage est allumé.', 'économiser'],
  ['Mon pantalon a un trou ? Je vais le ___.', 'réparer'], ['Le verre dans la poubelle verte, le papier dans la poubelle bleue : il faut ___ les déchets.', 'trier'],
  ['Quand tu quittes la salle, il faut ___ l’ordinateur.', 'éteindre'],
];
const GESTE_DE = { éteindre: 'ausschalten', réparer: 'reparieren', économiser: 'sparen', trier: 'trennen, sortieren' };
const CERT_OPT = ['sûr (100 %)', 'presque sûr (70 %)', 'pas sûr (50 % ou moins)'];
const CERT = [['Je suis sûr que c’est possible.', 0], ['C’est certain : il fera plus chaud.', 0], ['Je suis sûre qu’il y aura un potager.', 0], ['Je suis certaine que les robots feront le ménage.', 0],
  ['Je crois qu’il fera plus chaud en été.', 1], ['Je pense que les villes seront plus vertes.', 1], ['Je crois que nous pouvons changer les choses.', 1], ['Je pense qu’il y aura de nouveaux métiers.', 1],
  ['Peut-être qu’on aura un potager.', 2], ['Je ne suis pas sûre que ça marche.', 2], ['Je ne sais pas si c’est possible.', 2], ['J’en doute.', 2], ['Il y aura peut-être moins d’eau.', 2]];
const CERT_W = ['<b>je suis sûr(e) que, c’est certain</b> → 100 %', '<b>je crois que, je pense que</b> → ungefähr 70 %', '<b>peut-être, je ne suis pas sûr(e), je ne sais pas si, j’en doute</b> → 50 % oder weniger'];
const C_IP = ['Remplace par un pronom : le, la, les, lui ou leur.', 'Ersetze durch ein Pronomen: le, la, les, lui oder leur.'];
const C_CONS = ['Donne le conseil à l’impératif (vous).', 'Gib den Rat im Imperativ (vous).'];
const C_GESTE = ['Complète avec trier, éteindre, réparer ou économiser.', 'Ergänze: trier, éteindre, réparer oder économiser.'];
const C_CERT = ['La personne est sûre ou pas sûre ?', 'Ist die Person sicher oder nicht?'];
const E4 = {
  id: 'planete', t: 'Conseils pour la planète', sy: '🌍', farbe: '#2fd3a0', ex: 'Ex. 4', punkte: 8,
  imTest: [C_IP, C_CONS, C_GESTE, C_CERT],
  regeln: [
    { t: 'Imperativ mit Pronomen: Promène-le !', kurz: 'Imperativ + <b>-le, -la, -les, -lui, -leur</b>: Promène<b>-le</b> ! · Donne<b>-lui</b> de l’eau ! · Verneint: <b>Ne lui</b> donne <b>pas</b> de chocolat !',
      html: () => lead('Beim Imperativ steht das Pronomen <b>hinter</b> dem Verb, mit einem <b>Bindestrich</b>.') +
        schritte(['<b>Pronomen wählen:</b> ohne à → le (m.), la (f.), les (Mehrzahl) · mit <b>à</b> + Person → lui (eine), leur (mehrere).', '<b>Unterstrichenes streichen.</b>', '<b>Pronomen hinter das Verb</b> – mit Bindestrich: Promène<b>-le</b> !']) +
        tabelle(['Rat', 'mit Pronomen'], [['Promène <u>le chien</u> !', H('Promène<b>-le</b> !') + de('Geh mit ihm spazieren!')], ['Brosse <u>la chatte</u> !', H('Brosse<b>-la</b> !') + de('Bürste sie!')], ['Caresse <u>les chatons</u> !', H('Caresse<b>-les</b> !') + de('Streichle sie!')], ['Donne de l’eau <u>au lapin</u> !', H('Donne<b>-lui</b> de l’eau !') + de('Gib ihm Wasser!')], ['Téléphone <u>à tes grands-parents</u> !', H('Téléphone<b>-leur</b> !') + de('Ruf sie an!')]]) +
        achtung('Nicht „Le promène !“: Beim Imperativ steht das Pronomen <b>hinten</b>. Nur beim Verbot steht es vorn: <b>Ne lui</b> donnez <b>pas</b> de chocolat !') +
        soTest(C_IP[0], C_IP[1], 'Promène <u>le chien</u> !', '<b>Promène-le</b> !'),
      aufgaben: ['impPron', 'impPron'] },
    { t: 'Ratschläge geben', kurz: '<b>Il faut</b> + Grundform → Imperativ: Promen<b>ez</b> le chien ! · <b>Il ne faut pas</b> … → <b>Ne</b> donnez <b>pas</b> de … !',
      html: () => lead('Ein Rat kann mit <b>il faut</b> beginnen – oder direkt im <b>Imperativ</b> stehen.') +
        schritte(['<b>il faut</b> weglassen.', '<b>Verb</b> in die vous-Form ohne vous: promener → <b>Promenez</b> !', '<b>il ne faut pas</b> → <b>Ne</b> + Verb + <b>pas</b> … !']) +
        tabelle(['il faut …', 'Imperativ (vous)'], [['Il faut promener le chien.', H('<b>Promenez</b> le chien !') + de('Gehen Sie mit dem Hund spazieren!')], ['Il faut éteindre la lumière.', H('<b>Éteignez</b> la lumière !') + de('Schalten Sie das Licht aus!')], ['Il faut prendre rendez-vous.', H('<b>Prenez</b> rendez-vous !') + de('Machen Sie einen Termin!')], ['Il ne faut pas donner de chocolat.', H('<b>Ne donnez pas</b> de chocolat !') + de('Geben Sie keine Schokolade!')]]) +
        achtung('Besondere vous-Formen: <b>faites</b> (faire) · <b>prenez</b> (prendre) · <b>éteignez</b> (éteindre). Und nach <b>pas</b> steht <b>de</b>: pas <b>de</b> bruit – nicht „pas du“.') +
        soTest(C_CONS[0], C_CONS[1], 'Il faut trier les déchets.', '<b>Triez</b> les déchets !'),
      aufgaben: ['conseil', 'conseil'] },
    { t: 'Gesten für die Umwelt', kurz: '<b>trier</b> les déchets · <b>éteindre</b> la lumière · <b>économiser</b> l’eau · <b>réparer</b> au lieu de jeter',
      html: () => lead('Diese Verben brauchst du, wenn es um die Umwelt geht.') +
        schritte(['<b>Lies den ganzen Satz:</b> Worum geht es? Müll → trier · Licht, Computer → éteindre · Wasser, Energie → économiser · etwas ist kaputt → réparer.', '<b>Verb in der Grundform</b> einsetzen.']) +
        tabelle(['Verb', 'auf Deutsch', 'Beispiel'], [['trier', 'trennen', H('Il faut <b>trier</b> les déchets.')], ['éteindre', 'ausschalten', H('Il faut <b>éteindre</b> la lumière.')], ['économiser', 'sparen', H('Prends une douche courte pour <b>économiser</b> l’eau.')], ['réparer', 'reparieren', H('On peut <b>réparer</b> son vélo.')]]) +
        achtung('<b>éteindre</b> heißt ausschalten – nicht „éteinder“. Nach il faut, pour, peut steht immer die Grundform.') +
        soTest(C_GESTE[0], C_GESTE[1], 'Il faut ' + L + ' la lumière en sortant.', 'Il faut <b>éteindre</b> la lumière en sortant.'),
      aufgaben: ['geste', 'geste'] },
    { t: 'Sicher oder nicht sicher?', kurz: '<b>Je suis sûr(e) que</b> (100 %) · <b>Je crois / pense que</b> (70 %) · <b>Peut-être</b>, <b>je ne suis pas sûr(e)</b>, <b>j’en doute</b> (50 % oder weniger)',
      html: () => lead('Über die Zukunft weiß man nichts genau. So sagst du, wie sicher du bist:') +
        schritte(['<b>Such das Signalwort</b> im Satz: sûr, certain · crois, pense · peut-être, pas sûr, doute.', '<b>Ordne es zu</b>: 100 %, 70 % oder 50 % und weniger.']) +
        tabelle(['wie sicher?', 'so sagst du es'], [['100 %', H('<b>Je suis sûr que</b> c’est possible.') + de('Ich bin sicher, dass …') + '<br>' + H('<b>C’est certain</b> !')], ['70 %', H('<b>Je crois qu’</b>il fera plus chaud.') + de('Ich glaube, dass …') + '<br>' + H('<b>Je pense que</b> les villes seront plus vertes.')],
          ['50 % oder weniger', H('<b>Peut-être qu’</b>on aura un potager.') + de('Vielleicht …') + '<br>' + H('<b>Je ne suis pas sûre que</b> ça marche.') + '<br>' + H('<b>J’en doute.</b>') + de('Ich bezweifle es.')]]) +
        achtung('Achte auf <b>ne … pas</b>: je suis sûr = 100 %, aber je <b>ne</b> suis <b>pas</b> sûr = 50 % oder weniger.') +
        soTest(C_CERT[0], C_CERT[1], '« Je pense que les villes seront plus vertes. »', '<b>presque sûr (70 %)</b>'),
      aufgaben: ['certitude', 'certitude'] },
  ],
  karten: {
    impPron: { t: 'Promène-le ! Donne-lui …', gen: (b) => {
      const [a, r, f] = zufall(IP), frage = 'Ersetze das Unterstrichene: ' + U(a), warum = 'Imperativ: das Pronomen steht <b>hinter</b> dem Verb, mit Bindestrich: <b>' + esc(r) + '</b>';
      if (b < 2) return W(frage, r, f, warum, { consigne: C_IP, hoerNach: r });
      return T(frage, [r, r.replace(' !', '')], warum, { breit: true, consigne: C_IP, hoerNach: r });
    } },
    conseil: { t: 'Il faut … → Imperativ', gen: (b) => {
      const [faut, r, f] = zufall(CONSEIL), frage = 'Gib den Rat mit <b>vous</b>: <i>« ' + esc(faut) + ' »</i>', warum = (/ne faut pas/.test(faut) ? 'Verbot: <b>ne</b> + Imperativ + <b>pas</b>' : 'vous-Form ohne vous') + ': <b>' + esc(r) + '</b>';
      if (b === 0) return W(frage, r, f, warum, { consigne: C_CONS, hoerNach: r });
      const k = r.replace(' !', '').split(' ');
      if (b === 1) return K(frage + '<br><small>Bau den Satz.</small>', k, [k.join(' ')], warum, { consigne: C_CONS, hoerNach: r });
      return T(frage, [r, r.replace(' !', '')], warum, { breit: true, aehnlich: 0.92, muster: r, consigne: C_CONS, hoerNach: r });
    } },
    geste: { t: 'trier, éteindre, réparer, économiser', gen: (b) => {
      const [satz, r] = zufall(GESTE), warum = '<b>' + r + '</b> = ' + GESTE_DE[r] + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [], warum, { optionen: mischen(['trier', 'éteindre', 'réparer', 'économiser']), consigne: C_GESTE, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>trier, éteindre, réparer</b> oder <b>économiser</b>.', satz, r, warum, { consigne: C_GESTE, hoerNach: voll(satz, r) });
    } },
    certitude: { t: 'sûr oder pas sûr?', gen: () => {
      const [s, i] = zufall(CERT);
      return W('« ' + esc(s) + ' »<br>La personne est …', CERT_OPT[i], [], CERT_W[i] + '.', { optionen: CERT_OPT, consigne: C_CERT, hoer: s });
    } },
  },
  test: () => [['impPron', 1], ['impPron', 1], ['conseil', 1], ['conseil', 1], ['geste', 1], ['geste', 1], ['certitude', 1], ['certitude', 1]],
};

// ---------- Etappe 5: Ville ou campagne ? ----------
const VC = [['beaucoup de magasins', 'en ville'], ['des champs et des vaches', 'à la campagne'], ['un bus toutes les dix minutes', 'en ville'], ['le calme et l’air pur', 'à la campagne'],
  ['des embouteillages le matin', 'en ville'], ['une ferme avec des poules', 'à la campagne'], ['un immeuble de huit étages', 'en ville'], ['des chevreuils derrière la maison', 'à la campagne'],
  ['le bruit des voitures', 'en ville'], ['un petit village près de la forêt', 'à la campagne'], ['un grand centre commercial', 'en ville'], ['un tracteur sur la route', 'à la campagne']];
// [Satz, richtig, falsche, deutsches Wort]
const MOT = [
  ['En ville, j’habite au quatrième étage d’___.', 'un immeuble', ['une ferme', 'des vaches', 'le calme'], 'Wohnhaus'],
  ['Le matin, il y a ___ : les voitures n’avancent pas.', 'des embouteillages', ['le calme', 'un immeuble', 'une ferme'], 'Staus'],
  ['Mon oncle a des vaches et des poules : il habite dans ___.', 'une ferme', ['un immeuble', 'des embouteillages', 'le calme'], 'Bauernhof'],
  ['Dans le champ, il y a ___ qui mangent de l’herbe.', 'des vaches', ['des embouteillages', 'un immeuble', 'le calme'], 'Kühe'],
  ['J’aime la campagne pour ___ : il n’y a pas de bruit.', 'le calme', ['des embouteillages', 'un immeuble', 'le bruit'], 'die Ruhe'],
  ['Le matin, je vois ___ qui sortent de la forêt.', 'des chevreuils', ['des embouteillages', 'un immeuble', 'le calme'], 'Rehe'],
];
// [Satz, richtig, Optionen, Erklärung]
const CD3 = ['car', 'depuis', 'il y a'];
const CD = [
  ['Je prends le bus, ___ je n’ai pas de vélo.', 'car', CD3, 'ein Grund folgt'], ['Elle habite à Wiltz ___ trois ans.', 'depuis', CD3, 'es dauert bis heute an'],
  ['Il aime la campagne, ___ c’est calme.', 'car', CD3, 'ein Grund folgt'], ['Nous sommes au lycée ___ septembre.', 'depuis', CD3, 'es dauert bis heute an'],
  ['Rocky ne mange plus ___ hier.', 'depuis', CD3, 'es dauert bis heute an'], ['Ma grand-mère habite dans cette ferme ___ quarante ans.', 'depuis', CD3, 'es dauert bis heute an'],
  ['Promenez le chiot souvent, ___ il doit apprendre à faire ses besoins dehors.', 'car', CD3, 'ein Grund folgt'], ['Je préfère la ville, ___ je n’ai pas de voiture.', 'car', CD3, 'ein Grund folgt'],
  ['Nous avons adopté Mimi ___ deux mois.', 'il y a', CD3, 'ein abgeschlossenes Ereignis in der Vergangenheit (vor …)'], ['Mon oncle a acheté une ferme ___ dix ans.', 'il y a', CD3, 'ein abgeschlossenes Ereignis in der Vergangenheit (vor …)'],
  ['Pourquoi tu préfères la ville ? – ___ tout est près.', 'Parce que', ['Parce que', 'Car', 'Depuis'], 'Antwort auf <b>Pourquoi ?</b> – car steht nie am Anfang einer Antwort'],
  ['Pourquoi tu aimes la campagne ? – ___ c’est calme.', 'Parce que', ['Parce que', 'Car', 'Depuis'], 'Antwort auf <b>Pourquoi ?</b> – car steht nie am Anfang einer Antwort'],
];
// [familier, Standard-Satz mit Lücke, richtig, falsche, Wort]
const REG = [
  ['Mon père cherche un boulot.', 'Mon père cherche ___.', 'un travail', ['un livre', 'une voiture', 'un ami'], 'boulot'],
  ['Ma tante a une nouvelle bagnole.', 'Ma tante a une nouvelle ___.', 'voiture', ['travail', 'livre', 'maison'], 'bagnole'],
  ['Je lis un bouquin sur les animaux.', 'Je lis ___ sur les animaux.', 'un livre', ['un travail', 'une voiture', 'un film'], 'bouquin'],
  ['Ce soir, je dois bosser.', 'Ce soir, je dois ___.', 'travailler', ['dormir', 'manger', 'sortir'], 'bosser'],
  ['J’achète des fringues pour l’été.', 'J’achète des ___ pour l’été.', 'vêtements', ['livres', 'voitures', 'légumes'], 'fringues'],
  ['Samedi, je vais au cinéma avec un pote.', 'Samedi, je vais au cinéma avec ___.', 'un ami', ['un livre', 'un travail', 'une voiture'], 'pote'],
];
const C_VC = ['En ville ou à la campagne ?', 'In der Stadt oder auf dem Land?'];
const C_MOT = ['Complète avec le bon mot.', 'Ergänze das passende Wort.'];
const C_CD = ['Complète avec car, depuis, il y a ou parce que.', 'Ergänze: car (denn), depuis (seit), il y a (vor) oder parce que (weil).'];
const C_REG = ['Familier → standard : écris le mot standard.', 'Umgangssprache → Standard: Schreib das Standardwort.'];
const E5 = {
  id: 'lieux', t: 'Ville ou campagne ?', sy: '🏘', farbe: '#b48cff', ex: 'Ex. 5', punkte: 8,
  imTest: [C_MOT, C_CD, C_REG],
  regeln: [
    { t: 'In der Stadt – auf dem Land', kurz: '<b>en ville</b>: l’immeuble, le bus, les magasins, les embouteillages, le bruit · <b>à la campagne</b>: le village, la ferme, le champ, la forêt, le calme',
      html: () => lead('So beschreibst du einen Wohnort. Achte auf die kleinen Wörter: <b>en</b> ville, <b>à la</b> campagne.') +
        tabelle(['en ville', 'à la campagne'], [['l’immeuble (Wohnhaus)', 'le village (Dorf)'], ['les magasins (Geschäfte)', 'la ferme (Bauernhof)'], ['les embouteillages (Staus)', 'le champ (Feld)'], ['le bruit (Lärm)', 'le calme (Ruhe), l’air pur'], ['le bus toutes les dix minutes', 'les vaches (Kühe), les chevreuils (Rehe)']]) +
        schritte(['<b>Lies den ganzen Satz</b> und such Hinweise: Autos, die nicht fahren → embouteillages · Kühe und Hühner → ferme.', '<b>Wähl das Wort</b> mit dem passenden Artikel.']) +
        bspDe([['<b>L’avantage</b>, c’est que tout est près.', 'Der Vorteil ist, dass alles nah ist.'], ['<b>L’inconvénient</b>, c’est le bruit.', 'Der Nachteil ist der Lärm.']]) +
        achtung('<b>en</b> ville, aber <b>à la</b> campagne – nicht „en campagne“.') +
        soTest(C_MOT[0], C_MOT[1], 'Mon oncle a des vaches : il habite dans ' + L + '.', 'Mon oncle a des vaches : il habite dans <b>une ferme</b>.'),
      aufgaben: ['villeCampagne', 'mot', 'mot'] },
    { t: 'car, parce que, depuis, il y a', kurz: '<b>car</b> / <b>parce que</b> = denn, weil · <b>Pourquoi ? – Parce que</b> … · <b>depuis</b> + Präsens = seit · <b>il y a</b> + Passé composé = vor',
      html: () => lead('Mit <b>car</b> und <b>parce que</b> gibst du einen Grund an. Mit <b>depuis</b> und <b>il y a</b> sagst du etwas über die Zeit.') +
        schritte(['<b>Kommt danach ein Grund?</b> → <b>car</b>. Am Anfang einer Antwort auf Pourquoi ? → <b>Parce que</b>.', '<b>Kommt danach eine Zeit?</b> Dauert es bis heute (j’habite …) → <b>depuis</b>. Ist es vorbei (nous avons adopté …) → <b>il y a</b>.']) +
        tabelle(['Wort', 'Bedeutung', 'Beispiel'], [['car', 'denn', H('Je préfère la ville, <b>car</b> je n’ai pas de voiture.')], ['parce que', 'weil', H('Pourquoi ? – <b>Parce que</b> tout est près.')],
          ['depuis', 'seit (dauert noch an)', H('J’habite ici <b>depuis</b> trois ans.')], ['il y a', 'vor (ist vorbei)', H('Nous avons adopté Mimi <b>il y a</b> deux mois.')]]) +
        achtung('Eine Antwort auf <b>Pourquoi ?</b> beginnt mit <b>Parce que</b>, nie mit „Car“. <b>depuis</b> mit Präsens (j’habite), <b>il y a</b> mit Passé composé (nous avons adopté).') +
        soTest(C_CD[0], C_CD[1], 'Elle habite à Wiltz ' + L + ' trois ans.', 'Elle habite à Wiltz <b>depuis</b> trois ans.'),
      aufgaben: ['carDepuis', 'carDepuis', 'carDepuis'] },
    { t: 'Umgangssprache oder Standard?', kurz: 'le <b>boulot</b> = le travail · la <b>bagnole</b> = la voiture · un <b>bouquin</b> = un livre · <b>bosser</b> = travailler · un <b>pote</b> = un ami · les <b>fringues</b> = les vêtements',
      html: () => lead('Mit Freunden sprichst du <b>familier</b> (locker). In der Schule, im Test und mit Erwachsenen sprichst du <b>standard</b>.') +
        schritte(['<b>Such das lockere Wort</b> im Satz (z. B. boulot).', '<b>Tausch es</b> gegen das Standardwort aus der Tabelle (le travail).']) +
        tabelle(['familier', 'standard', 'auf Deutsch'], [['le boulot', '<b>le travail</b>', 'die Arbeit'], ['la bagnole', '<b>la voiture</b>', 'das Auto'], ['un bouquin', '<b>un livre</b>', 'ein Buch'], ['bosser', '<b>travailler</b>', 'arbeiten'], ['un pote', '<b>un ami</b>', 'ein Freund'], ['les fringues', '<b>les vêtements</b>', 'die Kleider']]) +
        bspDe([['Mon père cherche un <b>travail</b>.', 'Mein Vater sucht eine Arbeit.'], ['Je lis un <b>livre</b>.', 'Ich lese ein Buch.']]) +
        achtung('Im Test und in einem Brief an Erwachsene schreibst du immer <b>standard</b>.') +
        soTest(C_REG[0], C_REG[1], '« Je lis un bouquin. » → Je lis ' + L + '.', 'Je lis <b>un livre</b>.'),
      aufgaben: ['registre', 'registre'] },
  ],
  karten: {
    villeCampagne: { t: 'en ville oder à la campagne?', gen: () => {
      const [s, r] = zufall(VC);
      return W('<b>' + esc(s) + '</b> – c’est plutôt …', r, [], '<b>' + esc(s) + '</b> → typisch <b>' + r + '</b>.', { optionen: ['en ville', 'à la campagne'], consigne: C_VC, hoer: s });
    } },
    mot: { t: 'Wörter: Stadt und Land', gen: (b) => {
      const [satz, r, f, de] = zufall(MOT), warum = de + ' = <b>' + r + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, f, warum, { consigne: C_MOT, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>' + de + '</b> (mit Artikel).', satz, r, warum, { consigne: C_MOT, hoerNach: voll(satz, r) });
    } },
    carDepuis: { t: 'car, depuis, il y a, parce que', gen: (b) => {
      const [satz, r, opt, erkl] = zufall(CD), warum = erkl + ' → <b>' + r + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [], warum, { optionen: mischen(opt), consigne: C_CD, hoerNach: voll(satz, r) });
      const alt = r === 'car' ? [vokal(satz.split('___')[1].trim()) ? 'parce qu’' : 'parce que'] : [];   // „weil“ geht hier auch
      return TL('Ergänze: <b>car, depuis, il y a</b> oder <b>parce que</b>.', satz, [r, ...alt], warum, { consigne: C_CD, hoerNach: voll(satz, r) });
    } },
    registre: { t: 'familier → standard', gen: (b) => {
      const [fam, satz, r, f, wort] = zufall(REG), frage = '<i>« ' + esc(fam) + ' »</i> (familier)<br>Standard: ' + lueckeSatz(satz), warum = '<b>' + wort + '</b> (familier) = <b>' + r + '</b> (standard): ' + fett(satz, r);
      if (b < 2) return W(frage, r, f, warum, { consigne: C_REG, hoerNach: voll(satz, r) });
      return TL('Schreib das Standardwort für <b>' + wort + '</b>. <i>« ' + esc(fam) + ' »</i>', satz, r, warum, { consigne: C_REG, hoerNach: voll(satz, r) });
    } },
  },
  test: () => [['villeCampagne', 1], ['mot', 1], ['mot', 1], ['carDepuis', 1], ['carDepuis', 1], ['carDepuis', 1], ['registre', 1], ['registre', 1]],
  spiel: { t: 'Stadt-Land-Blitz', sy: '🏘', was: 'Stadt oder Land? car oder depuis? Tipp schnell die richtige Antwort.', karten: ['villeCampagne', 'carDepuis', 'mot'] },
};

// ---------- Etappe 6: Texte inconnu ----------
// rf: [Satz, vrai?, Beleg im Text] · info: [Frage, Antwort, falsche Antworten, akzeptierte Antworten]
const TEXTE = [
  { titel: 'De la ville à la campagne', text: 'Je m’appelle Nele et j’ai quatorze ans. Depuis deux ans, j’habite dans un petit village près de Clervaux, dans le nord du pays. Avant, j’habitais à Luxembourg-Ville, dans un immeuble. En ville, tout était près : le cinéma, la piscine, mes amis. Par contre, il y avait beaucoup de bruit. Maintenant, j’habite dans une maison avec un grand jardin. Le matin, je vois des chevreuils derrière la maison ! L’inconvénient, c’est le bus : il part à 6 h 50. Plus tard, je crois que je vivrai dans une petite ville, pas trop loin de la nature.',
    rf: [['Nele habite à la campagne depuis deux ans.', true, 'Depuis deux ans, j’habite dans un petit village'], ['Avant, Nele habitait dans une maison avec un jardin.', false, 'Avant, j’habitais à Luxembourg-Ville, dans un immeuble.'], ['En ville, il y avait beaucoup de bruit.', true, 'il y avait beaucoup de bruit'], ['Nele voit des chevreuils derrière la maison.', true, 'je vois des chevreuils derrière la maison'], ['Le bus de Nele part à 7 h 50.', false, 'il part à 6 h 50'], ['Plus tard, Nele veut vivre dans une très grande ville.', false, 'je crois que je vivrai dans une petite ville']],
    info: [['Où est-ce que Nele habitait avant ?', 'À Luxembourg-Ville, dans un immeuble.', ['Dans un village près de Clervaux.', 'Dans une ferme.', 'À Wiltz, dans une maison.'], ['à Luxembourg-Ville', 'Luxembourg-Ville', 'dans un immeuble', 'à Luxembourg-Ville dans un immeuble', 'Elle habitait à Luxembourg-Ville', 'en ville']],
      ['Quel est l’inconvénient de la campagne pour Nele ?', 'Le bus part très tôt.', ['Il y a trop de bruit.', 'Il n’y a pas de jardin.', 'Elle n’a pas d’amis.'], ['le bus', 'le bus part à 6 h 50', 'le bus part tôt', 'Le bus part très tôt', 'le bus part à 6h50', 'C’est le bus']],
      ['Où est-ce que Nele vivra plus tard ?', 'Dans une petite ville.', ['Dans une grande ville.', 'Dans une ferme.', 'À la mer.'], ['dans une petite ville', 'une petite ville', 'Elle vivra dans une petite ville', 'dans une petite ville pas trop loin de la nature']]] },
  { titel: 'Une sortie en forêt', text: 'Mercredi dernier, notre classe a fait une sortie en forêt avec une guide nature, Mme Hoffmann. Il faisait froid, mais il ne pleuvait pas. D’abord, nous avons marché le long d’une rivière. Soudain, la guide s’est arrêtée : « Chut ! Regardez ! » Un renard traversait le chemin. Malheureusement, il est parti très rapidement. Ensuite, nous avons trouvé des traces de castor sur un arbre. À la fin, nous avons ramassé les déchets dans la forêt : deux sacs ! Depuis ce jour, Ben ne jette plus rien par terre. (Sam, 7P2)',
    rf: [['La classe a fait une sortie avec une guide nature.', true, 'notre classe a fait une sortie en forêt avec une guide nature'], ['Il pleuvait beaucoup.', false, 'Il faisait froid, mais il ne pleuvait pas.'], ['D’abord, la classe a marché le long d’une rivière.', true, 'D’abord, nous avons marché le long d’une rivière.'], ['Le renard est resté longtemps sur le chemin.', false, 'il est parti très rapidement'], ['Les élèves ont trouvé des traces de castor.', true, 'nous avons trouvé des traces de castor sur un arbre'], ['Les élèves ont ramassé cinq sacs de déchets.', false, 'nous avons ramassé les déchets dans la forêt : deux sacs !']],
    info: [['Quel animal traversait le chemin ?', 'Un renard.', ['Un castor.', 'Un chevreuil.', 'Un hérisson.'], ['un renard', 'renard', 'C’était un renard', 'Un renard traversait le chemin']],
      ['Où étaient les traces de castor ?', 'Sur un arbre.', ['Sur le chemin.', 'Dans la rivière.', 'Sur un rocher.'], ['sur un arbre', 'un arbre', 'Elles étaient sur un arbre']],
      ['Qu’est-ce que les élèves ont fait à la fin ?', 'Ils ont ramassé les déchets.', ['Ils ont mangé un gâteau.', 'Ils ont nagé dans la rivière.', 'Ils ont planté des arbres.'], ['ils ont ramassé les déchets', 'Ils ont ramassé des déchets', 'ramasser les déchets', 'ramassé les déchets', 'les déchets', 'Ils ont ramassé deux sacs de déchets']]] },
  { titel: 'Refuge : Noisette cherche une famille', text: 'Noisette est une petite chienne marron de deux ans. Elle a de longues oreilles et les yeux noirs. Elle est très affectueuse et un peu peureuse : quand il y a du bruit, elle se cache sous la table. Elle adore les promenades et elle s’entend bien avec les chats. Par contre, elle n’aime pas rester seule. Elle a besoin d’une famille calme, avec un jardin. Visites au refuge : le mercredi et le samedi, de 14 h à 17 h.',
    rf: [['Noisette est une chienne.', true, 'Noisette est une petite chienne marron'], ['Noisette a cinq ans.', false, 'une petite chienne marron de deux ans'], ['Noisette est un peu peureuse.', true, 'Elle est très affectueuse et un peu peureuse'], ['Noisette ne s’entend pas avec les chats.', false, 'elle s’entend bien avec les chats'], ['Noisette aime rester seule.', false, 'elle n’aime pas rester seule'], ['On peut visiter le refuge le samedi.', true, 'Visites au refuge : le mercredi et le samedi']],
    info: [['Quel est le caractère de Noisette ?', 'Elle est affectueuse et un peu peureuse.', ['Elle est calme et timide.', 'Elle est joueuse et curieuse.', 'Elle est sportive et têtue.'], ['affectueuse et un peu peureuse', 'Elle est affectueuse et un peu peureuse', 'affectueuse et peureuse', 'très affectueuse et un peu peureuse', 'Elle est très affectueuse et un peu peureuse']],
      ['Qu’est-ce qu’elle fait quand il y a du bruit ?', 'Elle se cache sous la table.', ['Elle aboie très fort.', 'Elle court dans le jardin.', 'Elle dort.'], ['elle se cache sous la table', 'Elle se cache', 'sous la table', 'se cacher sous la table']],
      ['De quoi est-ce que Noisette a besoin ?', 'D’une famille calme, avec un jardin.', ['D’une famille sportive, sans jardin.', 'D’un autre chien.', 'D’une grande maison en ville.'], ['d’une famille calme avec un jardin', 'une famille calme', 'une famille calme avec un jardin', 'Elle a besoin d’une famille calme avec un jardin', 'd’une famille calme']]] },
  { titel: 'Notre école en 2050', text: 'Comment sera notre école en 2050 ? Les élèves de la 7P2 ont fait des prédictions. Amira pense qu’il y aura un grand potager derrière l’école et que les élèves mangeront les légumes du jardin à la cantine. Ben croit que les cours commenceront à neuf heures et que les élèves viendront à l’école à vélo ou en bus électrique. Lio est sûr que des robots nettoieront les salles. Par contre, Nele n’est pas sûre qu’on aura encore des livres en papier : peut-être que tout sera sur la tablette.',
    rf: [['Amira pense qu’il y aura un potager.', true, 'Amira pense qu’il y aura un grand potager derrière l’école'], ['Selon Ben, les cours commenceront à huit heures.', false, 'Ben croit que les cours commenceront à neuf heures'], ['Selon Ben, les élèves viendront à vélo ou en bus électrique.', true, 'les élèves viendront à l’école à vélo ou en bus électrique'], ['Lio pense que les élèves nettoieront les salles.', false, 'Lio est sûr que des robots nettoieront les salles.'], ['Nele est sûre qu’il y aura des livres en papier.', false, 'Nele n’est pas sûre qu’on aura encore des livres en papier'], ['Selon Amira, les élèves mangeront les légumes du jardin.', true, 'les élèves mangeront les légumes du jardin à la cantine']],
    info: [['Qui pense que des robots nettoieront les salles ?', 'Lio.', ['Amira.', 'Ben.', 'Nele.'], ['Lio', 'C’est Lio', 'Lio est sûr']],
      ['À quelle heure est-ce que les cours commenceront, selon Ben ?', 'À neuf heures.', ['À huit heures.', 'À sept heures.', 'À dix heures.'], ['à neuf heures', 'neuf heures', '9 heures', 'à 9 heures', 'à 9 h', '9 h', 'à 9h']],
      ['Qu’est-ce qu’il y aura derrière l’école, selon Amira ?', 'Un grand potager.', ['Une piscine.', 'Un parking.', 'Une forêt.'], ['un grand potager', 'un potager', 'potager', 'Il y aura un grand potager']]] },
  { titel: 'La 6P1 économise l’énergie', text: 'Depuis janvier, la classe 6P1 a un projet : économiser l’énergie. D’abord, les élèves ont mesuré la température dans les salles. Résultat : il faisait trop chaud ! Maintenant, ils baissent le chauffage et ils éteignent les lumières pendant la récréation. Deux élèves, Sara et Malik, vérifient chaque vendredi que les ordinateurs sont éteints. « Si toutes les classes font comme nous, l’école économisera beaucoup d’argent », explique Sara. Le mois prochain, la classe présentera son projet aux parents.',
    rf: [['Le projet a commencé en janvier.', true, 'Depuis janvier, la classe 6P1 a un projet'], ['Dans les salles, il faisait trop froid.', false, 'Résultat : il faisait trop chaud !'], ['Les élèves éteignent les lumières pendant la récréation.', true, 'ils éteignent les lumières pendant la récréation'], ['Sara et Malik vérifient les ordinateurs chaque lundi.', false, 'Sara et Malik, vérifient chaque vendredi que les ordinateurs sont éteints'], ['Selon Sara, l’école économisera de l’argent.', true, 'l’école économisera beaucoup d’argent'], ['La classe a déjà présenté son projet aux parents.', false, 'Le mois prochain, la classe présentera son projet aux parents.']],
    info: [['Quel est le projet de la classe ?', 'Économiser l’énergie.', ['Planter des arbres.', 'Trier les déchets.', 'Réparer des vélos.'], ['économiser l’énergie', 'économiser de l’énergie', 'Le projet est d’économiser l’énergie', 'l’énergie']],
      ['Qu’est-ce que les élèves ont mesuré ?', 'La température dans les salles.', ['Le bruit dans la cour.', 'Les déchets de la cantine.', 'L’eau des toilettes.'], ['la température', 'la température dans les salles', 'Ils ont mesuré la température', 'la température des salles']],
      ['Quand est-ce que la classe présentera son projet ?', 'Le mois prochain.', ['La semaine prochaine.', 'En janvier.', 'Vendredi.'], ['le mois prochain', 'mois prochain', 'Le mois prochain, aux parents', 'Elle le présentera le mois prochain']]] },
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
        soTest(C_RF[0], C_RF[1], '« Le bus de Nele part à 7 h 50. »<small>= Neles Bus fährt um 7.50 Uhr ab.</small>', '<b>faux</b> – im Text steht: Le bus part à <b>6 h 50</b>.<small>= Der Bus fährt um 6.50 Uhr ab.</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Vrai ou faux: auf kleine Wörter achten', kurz: 'Achte auf <b>Zahlen, Tage, Namen</b>, auf <b>ne … pas / ne … plus</b> und darauf, <b>wer</b> etwas sagt oder glaubt.',
      html: () => lead('<b>vrai</b> = richtig · <b>faux</b> = falsch. Ein falscher Satz sieht fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders:') +
        schritte(['Such die <b>Stelle im Text</b>, um die es geht.', 'Vergleiche <b>Wort für Wort</b>: Zahl, Name, Ort, Zeit, ne … pas.', 'Alles gleich → <b>vrai</b>. Ein Wort anders → <b>faux</b>.']) +
        regeln(['Text: „il <b>faisait trop chaud</b>“ – Satz: „il faisait trop <b>froid</b>“ → <b>faux</b> <span class="pf-leise">= es war zu heiß – es war zu kalt</span>', 'Text: „<b>Lio</b> est sûr que des robots nettoieront …“ – Satz: „Lio pense que les <b>élèves</b> nettoieront …“ → <b>faux</b> <span class="pf-leise">= Lio ist sicher, dass Roboter … putzen werden. – Lio denkt, dass die Schüler … putzen werden.</span>', 'Text: „Nele <b>n’est pas sûre</b>“ – Satz: „Nele <b>est sûre</b>“ → <b>faux</b> <span class="pf-leise">= Nele ist nicht sicher. – Nele ist sicher.</span>']) +
        achtung('Ein Satz ist nur <b>vrai</b>, wenn <b>alles</b> stimmt. Achte auch auf die Zeit: <b>avant</b> (früher), <b>maintenant</b> (jetzt), <b>plus tard</b> (später).') +
        soTest(C_RF[0], C_RF[1], '« Dans les salles, il faisait trop froid. »<small>= In den Räumen war es zu kalt.</small>', '<b>faux</b> – im Text steht: il faisait trop <b>chaud</b>.<small>= es war zu heiß</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Où ?</b> → Ort · <b>Quand ?</b> → Zeit · <b>Qui ?</b> → Person · <b>Quel … ?</b> → welcher · <b>De quoi … ?</b> → wovon · <b>Qu’est-ce que … ?</b> → was',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst. Eine kurze Antwort reicht.') +
        tabelle(['Fragewort', 'du suchst', 'Beispiel'], [['<b>Où</b> … ?', 'einen Ort', H('Où habitait Nele avant ? – À Luxembourg-Ville.') + de('Wo wohnte Nele früher? – In Luxemburg-Stadt.')], ['<b>Quand</b> … ?', 'eine Zeit', H('Quand est-ce que la classe présentera son projet ? – Le mois prochain.') + de('Wann stellt die Klasse ihr Projekt vor? – Nächsten Monat.')],
          ['<b>Qui</b> … ?', 'eine Person', H('Qui pense que des robots nettoieront les salles ? – Lio.') + de('Wer denkt, dass Roboter die Räume putzen werden? – Lio.')], ['<b>Quel animal</b> … ?', 'ein Tier', H('Quel animal traversait le chemin ? – Un renard.') + de('Welches Tier lief über den Weg? – Ein Fuchs.')], ['<b>De quoi</b> … a besoin ?', 'was gebraucht wird', H('De quoi est-ce que Noisette a besoin ? – D’une famille calme.') + de('Was braucht Noisette? – Eine ruhige Familie.')]]) +
        schritte(['<b>Fragewort</b> lesen: Was suchst du?', '<b>Stelle im Text</b> finden.', '<b>Kurz antworten</b> – nur die Information, die gefragt ist.']) +
        achtung('Im Text spricht Nele selbst: « <b>j’</b>habite » (= ich wohne). In der Antwort schreibst du <b>über</b> sie: <b>Elle</b> habite … (= sie wohnt)') +
        soTest(C_INFO[0], C_INFO[1], 'Quel animal traversait le chemin ?<small>= Welches Tier lief über den Weg?</small>', 'Un renard.<small>= Ein Fuchs.</small>'),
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

// ---------- Etappe 7: Mon texte – ma ville en 2050 ----------
const E7 = {
  id: 'ecrit', t: 'Mon texte : ma ville en 2050', sy: '✍️', farbe: '#7fd4b0', ex: 'Ex. 7', punkte: 8,
  imTest: [['Imagine ta ville ou ton village en 2050. Écris un texte de 8 phrases au futur simple. Utilise aussi « je crois que » et « si … ».', 'Stell dir deine Stadt oder dein Dorf im Jahr 2050 vor. Schreib 8 Sätze im Futur simple. Benutze auch „je crois que“ und „si …“.']],
  regeln: [{ t: 'So schreibst du über die Zukunft', kurz: '',
    html: () => lead('Im Test schreibst du einen kurzen Text über die <b>Zukunft</b>. Hier baust du ihn <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Yusuf imagine sa ville', 'En 2050, ma ville sera plus verte. Il y aura des arbres dans toutes les rues. Les gens iront au travail en tram. Moi, j’habiterai dans une maison écologique. Je serai architecte. Je crois qu’il fera plus chaud en été. Si tout le monde fait un petit geste, nous aurons une planète plus propre. Pour la planète, je trierai mes déchets.') +
      ' ' + hoerKnopf('En 2050, ma ville sera plus verte. Il y aura des arbres dans toutes les rues. Les gens iront au travail en tram. Moi, j’habiterai dans une maison écologique. Je serai architecte. Je crois qu’il fera plus chaud en été. Si tout le monde fait un petit geste, nous aurons une planète plus propre. Pour la planète, je trierai mes déchets.') +
      regeln(['Futur simple: je <b>serai</b>, il y <b>aura</b>, ils <b>iront</b>, il <b>fera</b>, j’habite<b>rai</b>, je trie<b>rai</b>', '<b>si</b> + Präsens → Futur: Si tout le monde <b>fait</b> un geste, nous <b>aurons</b> …', 'Jeder Satz beginnt groß und endet mit einem Punkt.']) +
      achtung('Du darfst auch eine ausgedachte Stadt beschreiben. Deine Adresse gehört <b>nicht</b> in den Text.') +
      soTest('Imagine ta ville en 2050. Écris 8 phrases au futur simple.', 'Stell dir deine Stadt 2050 vor. Schreib 8 Sätze im Futur simple.', '', 'En 2050, ma ville sera plus verte. Il y aura … Je crois que …') }],
  schreiben: {
    consigne: ['Écris une phrase complète au futur.', 'Schreib einen ganzen Satz im Futur.'],
    merken: ['En 2050, ma ville sera … · Il y aura … · Les gens iront …', 'Moi, j’habiterai … · Je serai … · Je crois qu’il fera …', 'Si tout le monde fait un petit geste, nous aurons … (si + Präsens → Futur)'],
    felder: [
      { id: 'ville', frage: 'Wie wird deine Stadt 2050 sein?', vor: 'En 2050, ma ville sera', beispiele: ['plus verte', 'plus calme', 'très moderne', 'pleine de jardins'], muss: 'sera' },
      { id: 'aura', frage: 'Was wird es dort geben?', vor: 'Il y aura', beispiele: ['des arbres dans toutes les rues', 'des panneaux solaires sur les toits', 'un grand parc au centre', 'moins de voitures'], muss: 'aura' },
      { id: 'transport', frage: 'Wie werden die Leute zur Arbeit fahren?', vor: 'Les gens iront au travail', beispiele: ['en tram', 'à vélo', 'en bus électrique', 'à pied'], muss: 'iront' },
      { id: 'maison', frage: 'Wo wirst du wohnen?', vor: 'Moi, j’habiterai', beispiele: ['dans une maison écologique', 'à la campagne', 'au bord d’un lac', 'dans un petit appartement'], muss: 'habiterai|vivrai' },
      { id: 'metier', frage: 'Welchen Beruf wirst du haben?', vor: 'Je serai', beispiele: ['architecte', 'vétérinaire', 'mécanicien', 'infirmière', 'jardinier'], muss: 'serai' },
      { id: 'climat', frage: 'Wie wird das Wetter sein? (Was glaubst du?)', vor: 'Je crois qu’il fera', beispiele: ['plus chaud en été', 'moins froid en hiver', 'très chaud en août'], muss: 'fera' },
      { id: 'si', frage: 'Was passiert, wenn alle etwas tun?', vor: 'Si tout le monde fait un petit geste,', beispiele: ['nous aurons une planète plus propre', 'nous vivrons mieux', 'la nature sera plus belle'], muss: '(rai|ras|ra|rons|rez|ront)\\b' },
      { id: 'geste', frage: 'Was wirst du für die Umwelt tun?', vor: 'Pour la planète, je', beispiele: ['trierai mes déchets', 'prendrai le vélo', 'éteindrai la lumière', 'réparerai mes objets'], muss: 'rai\\b' },
    ],
  },
};

export default {
  code: 'TEST-FR6', fach: 'fr', nr: 6, titel: 'Nature et avenir', thema: 'Futur simple, si + présent, raconter une aventure, les animaux, conseils pour la planète, ville et campagne, texte inconnu',
  a1: '#2f7d32', a2: '#a5d6a7', sprache: 'fr',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Futur simple: Welche unregelmäßigen Formen (serai, aurai, irai, ferai …) sitzen schon?', 'Welcher Teil des Tests war heute noch schwer – und wie übst du ihn morgen?'],
  belohnung: ['Mütze „Wald“', { art: 'kopf', sy: '🌲', wert: 'muetze', farbe: '#2f7d32' }],
};
