// Prüfungs-Training Français · Module 8 « Famille et santé » (Inhalte: Modulheft tools/hefte/inhalt/franzoesisch-m8.mjs, A2.2–B1.1)
// Vie en famille, sentiments (colère, désaccord), mouvements et positions du corps, vêtements, caractère, santé.
// 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben.
// Erklärungen auf Deutsch, alles Getestete auf Französisch. Personen, Familien und Texte: ausgedacht.
import { esc, zufall, ganz, wahlAus, lead, achtung, trick, regeln, soTest, tabelle, textKasten, hoerKnopf, mischen } from './pruefung-hilfe.js';

const W = (frage, richtig, falsche, warum, x = {}) => ({ typ: 'wahl', frage, optionen: x.optionen || wahlAus(String(richtig), falsche.map(String), x.n || 4), richtig: String(richtig), warum, ...x });
const T = (frage, loesung, warum, x = {}) => ({ typ: 'tippen', frage, loesungen: [...new Set([].concat(loesung).map(String))], warum, ...x });
const K = (frage, kacheln, extra, loesungen, warum, x = {}) => ({ typ: 'kacheln', frage, kacheln: mischen(kacheln.concat(extra)), folge: kacheln, loesungen: [].concat(loesungen), warum, ...x });
const L = '<span class="pf-luecke">___</span>';
const lueckeSatz = (s) => esc(s).replace('___', L);
const teile = (s) => { const i = s.indexOf('___'); return { vor: s.slice(0, i).trim(), nach: s.slice(i + 3).trim() }; };
// ganzer Satz (nach Apostroph kein Leerzeichen: « à l’ » + « oreille » → « à l’oreille »)
const voll = (s, r) => s.replace('___', r).replace(/’ /g, '’');
const zeig = (s, r) => esc(s).replace('___', '<b>' + esc(r) + '</b>').replace(/’<\/b> /g, '’</b>');
// Lückensatz zum Antippen (Satz in der Frage) und zum Schreiben (Hinweis in der Frage, Satz um das Feld herum)
const WL = (hinweis, satz, r, falsche, warum, x = {}) => W(lueckeSatz(satz) + (hinweis ? ' <small>' + hinweis + '</small>' : ''), r, falsche, warum, { hoerNach: voll(satz, r), ...x });
const TL = (hinweis, satz, r, warum, x = {}) => T(hinweis, r, warum, { ...teile(satz), breit: true, hoerNach: voll(satz, [].concat(r)[0]), ...x });
const F = (s) => s + ' ' + hoerKnopf(s);          // französisches Beispiel mit 🔊
const FR = (zeilen) => regeln(zeilen.map(F));
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ohneKomma = (s) => s.replace(/,/g, '');

const C = {
  peri: ['Complète avec venir de, être en train de, être sur le point de ou se mettre à.', 'Ergänze mit venir de, être en train de, être sur le point de oder se mettre à.'],
  periForm: ['Conjugue l’expression au présent.', 'Konjugiere den Ausdruck im Präsens.'],
  ger: ['Complète avec le gérondif.', 'Ergänze mit dem Gérondif (en + -ant).'],
  gerSatz: ['Fais une seule phrase avec le gérondif.', 'Mach aus zwei Sätzen einen Satz mit dem Gérondif.'],
  adv: ['Forme l’adverbe en -ment.', 'Bilde das Adverb auf -ment.'],
  sans: ['Fais une seule phrase avec sans + infinitif.', 'Verbinde die zwei Sätze mit sans + Infinitiv.'],
  imp: ['Complète avec l’impératif.', 'Ergänze den Imperativ.'],
  mal: ['Complète avec au, à la, à l’ ou aux.', 'Ergänze au, à la, à l’ oder aux.'],
  geste: ['Quel geste ? Choisis la bonne phrase.', 'Welche Geste? Wähle den passenden Satz.'],
  gesteT: ['Complète avec le bon verbe.', 'Ergänze das passende Verb.'],
  subj: ['Complète avec il faut que + subjonctif.', 'Ergänze das Verb nach il faut que (Subjonctif).'],
  poli: ['Demande poliment. Complète.', 'Bitte höflich um etwas. Ergänze.'],
  tuvous: ['Tu ou vous ? Choisis la bonne phrase.', 'Du oder Sie? Wähle den passenden Satz.'],
  tuvousT: ['Écris la phrase avec tu ou avec vous.', 'Schreib den Satz mit tu oder mit vous.'],
  reagir: ['Qu’est-ce que tu dis ? Choisis.', 'Was sagst du? Wähle.'],
  reagirT: ['Complète la réaction.', 'Ergänze die Reaktion.'],
  part: ['Complète avec du, de la, de l’ ou des.', 'Ergänze du, de la, de l’ oder des.'],
  quant: ['Complète avec de ou d’.', 'Ergänze de oder d’.'],
  en: ['Réponds avec le pronom en.', 'Antworte mit dem Pronomen en.'],
  temps: ['Complète avec avant, avant de, après ou pour.', 'Ergänze avant, avant de, après oder pour.'],
  vet: ['Complète avec à, de ou en.', 'Ergänze à, de oder en.'],
  lien: ['Complète avec parce que, donc, pour, pourtant ou par contre.', 'Ergänze das passende Bindewort.'],
  grace: ['Complète avec grâce à ou à cause de.', 'Ergänze grâce à oder à cause de.'],
  avis: ['Complète l’avis.', 'Ergänze die Meinung.'],
  rf: ['Lis le texte. Vrai ou faux ?', 'Lies den Text. Richtig oder falsch?'],
  info: ['Lis le texte et réponds aux questions.', 'Lies den Text und beantworte die Fragen.'],
};

// ---------- Etappe 1: Was passiert gerade? Les périphrases verbales et le gérondif ----------
const P_FORM = {
  venir: { je: 'viens', tu: 'viens', il: 'vient', nous: 'venons', vous: 'venez', ils: 'viennent' },
  etre: { je: 'suis', tu: 'es', il: 'est', nous: 'sommes', vous: 'êtes', ils: 'sont' },
  mettre: { je: 'me mets', tu: 'te mets', il: 'se met', nous: 'nous mettons', vous: 'vous mettez', ils: 'se mettent' },
};
const PERI = {
  venir: { name: 'venir de', form: (p) => P_FORM.venir[p] + ' de', falsch: (p) => P_FORM.venir[p] + ' à', wann: 'gerade eben – Signal <i>il y a un instant</i>' },
  train: { name: 'être en train de', form: (p) => P_FORM.etre[p] + ' en train de', falsch: (p) => P_FORM.etre[p] + ' en train à', wann: 'jetzt gerade, schon eine Weile – Signal <i>depuis …</i>' },
  point: { name: 'être sur le point de', form: (p) => P_FORM.etre[p] + ' sur le point de', falsch: (p) => P_FORM.etre[p] + ' sur le point à', wann: 'gleich – Signal <i>dans une minute</i>' },
  mettre: { name: 'se mettre à', form: (p) => P_FORM.mettre[p] + ' à', falsch: (p) => P_FORM.mettre[p] + ' de', wann: 'plötzlich anfangen – Signal <i>tout à coup</i>' },
};
const PERSONEN = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
// [Satz, Ausdruck, Person] – jeder Satz hat ein Signalwort. Bei „depuis …“ / „tout à coup“ wäre „sur le point de“
// manchmal auch denkbar – darum ist es dort nie eine falsche Option (PERI_NICHT).
const PERI_S = [
  ['Le film commence dans une minute : il ___ commencer.', 'point', 'il'], ['Chut ! Depuis une heure, mon frère ___ dormir.', 'train', 'il'],
  ['Ma sœur a fini ses devoirs il y a un instant : elle ___ finir.', 'venir', 'il'], ['Il pleut. Tout à coup, le chien ___ aboyer : ouaf, ouaf !', 'mettre', 'il'],
  ['Depuis dix minutes, Papa ___ passer l’aspirateur.', 'train', 'il'], ['Lina a ouvert les yeux il y a un instant : elle ___ se réveiller.', 'venir', 'il'],
  ['Lio part dans une minute : il ___ partir.', 'point', 'il'], ['Le match a fini il y a un instant : il ___ finir.', 'venir', 'il'],
  ['Tout à coup, le public ___ chanter. Quelle ambiance !', 'mettre', 'il'], ['Rappelle plus tard ! Depuis vingt minutes, nous ___ manger.', 'train', 'nous'],
  ['Depuis une heure, les élèves ___ répéter la scène.', 'train', 'ils'], ['Nous partons dans une minute : nous ___ partir.', 'point', 'nous'],
  ['Le bébé dort. Tout à coup, il ___ pleurer très fort.', 'mettre', 'il'], ['Mes cousins ont téléphoné il y a un instant : ils ___ téléphoner.', 'venir', 'ils'],
  ['Depuis ce matin, tu ___ ranger ta chambre ? Bravo !', 'train', 'tu'], ['Sami raconte une blague. Tout à coup, je ___ rire : ha, ha !', 'mettre', 'je'],
  ['Les invités partent dans une minute : ils ___ partir.', 'point', 'ils'],
];
const PERI_NICHT = { train: ['point'], mettre: ['point'], venir: [], point: [] };
const P_SUBJ = [['Je', 'je'], ['Tu', 'tu'], ['Lina', 'il'], ['Mon père', 'il'], ['Nous', 'nous'], ['Vous', 'vous'], ['Lio et Sami', 'ils'], ['Les enfants', 'ils']];
const P_TUN = ['faire la vaisselle', 'ranger le salon', 'mettre la table', 'passer l’aspirateur', 'sortir la poubelle', 'faire les courses', 'préparer le repas', 'laver la voiture'];
// [Satz, Infinitiv, nous-Form (null = Ausnahme), typische Fehler]
const GER = [
  ['Je fais la vaisselle ___ de la musique.', 'écouter', 'écoutons', []], ['Lina range sa chambre ___.', 'chanter', 'chantons', []],
  ['Papa prépare le repas ___.', 'téléphoner', 'téléphonons', []], ['Sami entre ___ un grand geste.', 'faire', 'faisons', ['en fairant']],
  ['Mamie dit bonjour ___.', 'sourire', 'sourions', []], ['___ ensemble, on va plus vite.', 'travailler', 'travaillons', []],
  ['Cours sur place ___ les genoux.', 'lever', 'levons', []], ['Fais des cercles avec les bras ___ calmement.', 'respirer', 'respirons', []],
  ['Chloé revient ___ la tête.', 'baisser', 'baissons', []], ['Je fais mes devoirs ___ un chocolat chaud.', 'boire', 'buvons', ['en boivant']],
  ['Lio s’est blessé ___ au foot.', 'jouer', 'jouons', []], ['Sami répond ___.', 'rire', 'rions', ['en rirant']],
  ['On apprend une langue ___ des films.', 'regarder', 'regardons', []], ['Noah s’endort ___ un livre.', 'lire', 'lisons', ['en lirant']],
  ['Je mets la table ___ des chips.', 'manger', 'mangeons', ['en mangant']],
  ['On apprend beaucoup ___ curieux.', 'être', null, ['en êtant', 'en soyant', 'en être']],
  ['___ un planning sur le frigo, on se dispute moins.', 'avoir', null, ['en avant', 'en ayent', 'en avoir']],
];
const gerForm = (g) => (g[2] ? 'en ' + g[2].slice(0, -3) + 'ant' : g[1] === 'être' ? 'en étant' : 'en ayant');
// [Satz 1, Satz 2, Kacheln des Ergebnisses, Infinitiv, Präsens-Form (typischer Fehler)]
const GSATZ = [
  ['Je fais la vaisselle.', 'J’écoute de la musique.', ['Je', 'fais', 'la vaisselle', 'en', 'écoutant', 'de la musique'], 'écouter', 'écoute'],
  ['Lina range sa chambre.', 'Elle chante.', ['Lina', 'range', 'sa chambre', 'en', 'chantant'], 'chanter', 'chante'],
  ['Papa prépare le repas.', 'Il téléphone.', ['Papa', 'prépare', 'le repas', 'en', 'téléphonant'], 'téléphoner', 'téléphone'],
  ['Sami mange.', 'Il regarde un film.', ['Sami', 'mange', 'en', 'regardant', 'un film'], 'regarder', 'regarde'],
  ['Mamie entre.', 'Elle sourit.', ['Mamie', 'entre', 'en', 'souriant'], 'sourire', 'sourit'],
  ['Noah fait ses devoirs.', 'Il boit un chocolat chaud.', ['Noah', 'fait', 'ses devoirs', 'en', 'buvant', 'un chocolat chaud'], 'boire', 'boit'],
  ['Chloé revient.', 'Elle baisse la tête.', ['Chloé', 'revient', 'en', 'baissant', 'la tête'], 'baisser', 'baisse'],
  ['Je cours sur place.', 'Je lève les genoux.', ['Je', 'cours', 'sur place', 'en', 'levant', 'les genoux'], 'lever', 'lève'],
  ['Sami répond.', 'Il rit.', ['Sami', 'répond', 'en', 'riant'], 'rire', 'rit'],
];
const E1 = {
  id: 'action', t: 'Qu’est-ce qui se passe ?', sy: '🎬', farbe: '#5ec8ff', ex: 'Ex. 1', punkte: 9,
  imTest: [C.peri, C.periForm, C.ger, C.gerSatz],
  regeln: [
    { t: 'Gerade eben, jetzt, gleich, plötzlich', kurz: '<b>venir de</b> = gerade eben · <b>être en train de</b> = gerade dabei · <b>être sur le point de</b> = gleich · <b>se mettre à</b> = anfangen',
      html: () => lead('Mit diesen vier Ausdrücken sagst du, <b>wann</b> etwas passiert. Danach kommt immer ein Verb im <b>Infinitiv</b> (Grundform).') +
        tabelle(['Ausdruck', 'wann?', 'Signalwort', 'Beispiel'], [
          ['<b>venir de</b> + Inf.', 'gerade eben (schon vorbei)', 'il y a un instant', F('Lina <b>vient de</b> se réveiller.')],
          ['<b>être en train de</b> + Inf.', 'jetzt gerade', 'depuis une heure · en ce moment', F('Papa <b>est en train de</b> passer l’aspirateur.')],
          ['<b>être sur le point de</b> + Inf.', 'gleich (noch nicht)', 'dans une minute', F('Lio <b>est sur le point de</b> partir.')],
          ['<b>se mettre à</b> + Inf.', 'anfangen', 'tout à coup', F('Lina <b>se met à</b> ranger.')]]) +
        trick('Such zuerst das <b>Signalwort</b> im Satz – es verrät dir den Ausdruck.') +
        soTest(C.peri[0], C.peri[1], 'Le film commence dans une minute : il ' + L + ' commencer.', 'Il <b>est sur le point de</b> commencer.'),
      aufgaben: ['peri', 'peri', 'peri'] },
    { t: 'Die Formen: venir, être, se mettre', kurz: 'je <b>viens</b> de · il <b>vient</b> de · ils <b>viennent</b> de · je <b>suis</b> en train de · je <b>me mets</b> à · il <b>se met</b> à',
      html: () => lead('Nur das <b>erste</b> Verb ändert sich. <b>de</b> oder <b>à</b> und der Infinitiv bleiben immer gleich.') +
        tabelle(['', 'venir de', 'être en train de', 'se mettre à'], [['je', '<b>viens</b> de', '<b>suis</b> en train de', '<b>me mets</b> à'], ['tu', '<b>viens</b> de', '<b>es</b> en train de', '<b>te mets</b> à'],
          ['il / elle / on', '<b>vient</b> de', '<b>est</b> en train de', '<b>se met</b> à'], ['nous', '<b>venons</b> de', '<b>sommes</b> en train de', '<b>nous mettons</b> à'],
          ['vous', '<b>venez</b> de', '<b>êtes</b> en train de', '<b>vous mettez</b> à'], ['ils / elles', '<b>viennent</b> de', '<b>sont</b> en train de', '<b>se mettent</b> à']]) +
        FR(['Nous <b>venons de</b> faire la vaisselle.', 'Les enfants <b>se mettent à</b> ranger.']) +
        achtung('venir <b>de</b>, en train <b>de</b>, sur le point <b>de</b> – aber se mettre <b>à</b>. Bei se mettre wechselt das kleine Wort: je <b>me</b> mets, tu <b>te</b> mets, il <b>se</b> met. Vor einem Vokal: il vient <b>d’</b>arriver.') +
        soTest(C.periForm[0], C.periForm[1], 'Nous ' + L + ' finir le ménage. (venir de)', 'Nous <b>venons de</b> finir le ménage.'),
      aufgaben: ['periForm', 'periForm'] },
    { t: 'Le gérondif: en + -ant', kurz: '<b>en</b> + nous-Form ohne -ons + <b>-ant</b>: nous écout<s>ons</s> → <b>en écoutant</b> · Ausnahmen: <b>en étant, en ayant, en sachant</b>',
      html: () => lead('Mit dem <b>Gérondif</b> sagst du, dass jemand <b>zwei Dinge gleichzeitig</b> macht. So geht es: Nimm die <b>nous</b>-Form, streich <b>-ons</b>, häng <b>-ant</b> an. Davor steht immer <b>en</b>.') +
        tabelle(['Infinitiv', 'nous-Form', 'Gérondif'], [['écouter', 'nous écout<s>ons</s>', '<b>en écoutant</b>'], ['faire', 'nous fais<s>ons</s>', '<b>en faisant</b>'], ['boire', 'nous buv<s>ons</s>', '<b>en buvant</b>'],
          ['manger', 'nous mange<s>ons</s>', '<b>en mangeant</b>'], ['être · avoir · savoir', '–', '<b>en étant · en ayant · en sachant</b>']]) +
        FR(['Je range <b>en chantant</b>.', 'Mamie dit bonjour <b>en souriant</b>.']) +
        achtung('Das <b>en</b> nie vergessen! Nicht: „Je range chantant.“ Und: avoir → <b>en ayant</b>, nicht „en avant“. boire → <b>en buvant</b>, nicht „en boivant“.') +
        soTest(C.ger[0], C.ger[1], 'Je fais la vaisselle ' + L + ' de la musique. (écouter)', 'Je fais la vaisselle <b>en écoutant</b> de la musique.'),
      aufgaben: ['gerondif', 'gerondif', 'gerondif'] },
    { t: 'Zwei Sätze → ein Satz', kurz: 'Gleiche Person, zwei Handlungen: Je fais la vaisselle. J’écoute de la musique. → Je fais la vaisselle <b>en écoutant</b> de la musique.',
      html: () => lead('Im Test sollst du oft aus <b>zwei Sätzen</b> mit dem Gérondif <b>einen</b> machen. Der erste Satz bleibt, das Verb aus dem zweiten wird zum Gérondif.') +
        tabelle(['zwei Sätze', 'ein Satz'], [['Lina range sa chambre. Elle chante.', F('Lina range sa chambre <b>en chantant</b>.')], ['Papa prépare le repas. Il téléphone.', F('Papa prépare le repas <b>en téléphonant</b>.')]]) +
        trick('Das Gérondif gehört immer zur <b>gleichen Person</b> wie das Subjekt: Lina range … <b>en chantant</b> → Lina singt.') +
        soTest(C.gerSatz[0], C.gerSatz[1], 'Sami mange. Il regarde un film.', 'Sami mange <b>en regardant</b> un film.'),
      aufgaben: ['gerSatz', 'gerSatz'] },
  ],
  karten: {
    peri: { t: 'Gerade eben, jetzt oder gleich?', gen: (b) => {
      const [s, k, p] = zufall(PERI_S), r = PERI[k].form(p), andere = Object.keys(PERI).filter((x) => x !== k && !PERI_NICHT[k].includes(x)).map((x) => PERI[x].form(p));
      const warum = PERI[k].wann + ' → <b>' + PERI[k].name + '</b>: ' + zeig(s, r);
      if (b < 2) return WL('', s, r, [...andere, PERI[k].falsch(p)], warum, { consigne: C.peri });
      return TL('Ergänze: <b>venir de, être en train de, être sur le point de</b> oder <b>se mettre à</b>.', s, r, warum, { consigne: C.peri });
    } },
    periForm: { t: 'Die Formen: viens de, se met à …', gen: (b) => {
      const [S, p] = zufall(P_SUBJ), k = zufall(Object.keys(PERI)), s = S + ' ___ ' + zufall(P_TUN) + '.', r = PERI[k].form(p);
      const warum = S + ' = <b>' + p + '</b> → ' + PERI[k].name + ' → ' + zeig(s, r);
      if (b < 2) return WL('(' + PERI[k].name + ')', s, r, PERSONEN.map((q) => PERI[k].form(q)).concat(PERI[k].falsch(p)), warum, { consigne: C.periForm });
      return TL('Ergänze <b>' + PERI[k].name + '</b> im Präsens.', s, r, warum, { consigne: C.periForm });
    } },
    gerondif: { t: 'Le gérondif: en écoutant …', gen: (b) => {
      const g = zufall(GER), [s, inf, nous, extra] = g, vorn = s.startsWith('___'), roh = gerForm(g), r = vorn ? gross(roh) : roh;
      const stamm = nous ? nous.slice(0, -3) : '';
      const falsch = (nous ? ['en ' + nous, 'en ' + inf, 'en ' + stamm + 'ent'] : []).concat(extra).map((x) => (vorn ? gross(x) : x));
      const warum = (nous ? 'nous <b>' + stamm + '</b>ons → <b>' + roh + '</b>' : 'Ausnahme: ' + inf + ' → <b>' + roh + '</b>') + ': ' + zeig(s, r);
      if (b < 2) return WL('(' + inf + ')', s, r, falsch, warum, { consigne: C.ger });
      return TL('Ergänze das Gérondif von <b>' + inf + '</b>.', s, r, warum, { consigne: C.ger });
    } },
    gerSatz: { t: 'Zwei Sätze → ein Satz', gen: (b) => {
      const [a1, a2, k, inf, praes] = zufall(GSATZ), r = k.join(' ') + '.', i = k.indexOf('en');
      const mit = (arr) => arr.join(' ') + '.';
      const warum = 'Gleiche Person, zwei Handlungen: <b>' + esc(r) + '</b>';
      const frage = 'Mach einen Satz: <i>' + esc(a1) + ' ' + esc(a2) + '</i>';
      if (b === 0) return W(frage, r, [mit([...k.slice(0, i + 1), praes, ...k.slice(i + 2)]), mit([...k.slice(0, i + 1), k[i + 1].replace(/ant$/, 'ons'), ...k.slice(i + 2)]), mit([...k.slice(0, i + 1), inf, ...k.slice(i + 2)])], warum, { consigne: C.gerSatz, hoerNach: r });
      if (b === 1) return K(frage + '<br><small>Bau den Satz.</small>', k, [praes], [k.join(' ')], warum, { consigne: C.gerSatz, hoerNach: r });
      return T(frage, r, warum, { breit: true, consigne: C.gerSatz, hoerNach: r });
    } },
  },
  test: () => [['peri', 1], ['peri', 1], ['peri', 1], ['periForm', 1], ['periForm', 1], ['gerondif', 1], ['gerondif', 1], ['gerSatz', 2]],
  spiel: { t: 'Zeit-Blitz', sy: '⚡', was: 'Gerade eben, jetzt oder gleich? Tipp schnell die passende Form.', karten: ['peri', 'periForm', 'gerondif'] },
};

// ---------- Etappe 2: Le corps qui bouge – Adverbien, sans + Infinitiv, Imperativ, avoir mal à ----------
// [Adjektiv m., Adjektiv f., Adverb, Satz, typische Fehler]
const ADV = [
  ['calme', 'calme', 'calmement', 'Mamie parle ___.', ['calmment', 'calme', 'calmemant']], ['lent', 'lente', 'lentement', 'Chloé revient ___.', ['lentment', 'lent', 'lentemant']],
  ['doux', 'douce', 'doucement', 'Elle ferme la porte ___.', ['douxment', 'doux', 'douçement']], ['brusque', 'brusque', 'brusquement', 'Sami se lève ___.', ['brusquemment', 'brusque', 'brusqement']],
  ['joyeux', 'joyeuse', 'joyeusement', 'Mamie appelle ___ les enfants.', ['joyeuxment', 'joyeux', 'joyeusemant']], ['gentil', 'gentille', 'gentiment', 'Mamie sourit ___.', ['gentillement', 'gentil', 'gentilment']],
  ['vrai', 'vraie', 'vraiment', 'Ce film est ___ drôle.', ['vraiement', 'vrai', 'vraimant']], ['profond', 'profonde', 'profondément', 'Respire ___ par le nez.', ['profondement', 'profondment', 'profond']],
  ['tranquille', 'tranquille', 'tranquillement', 'Marche ___ sur place.', ['tranquilement', 'tranquille', 'tranquillemant']], ['rapide', 'rapide', 'rapidement', 'À la fin, cours ___ jusqu’au mur.', ['rapidment', 'rapide', 'rapidemant']],
  ['sérieux', 'sérieuse', 'sérieusement', 'Lina travaille ___ pour l’école.', ['sérieuxment', 'sérieux', 'sérieusemant']], ['léger', 'légère', 'légèrement', 'Plie ___ les genoux.', ['légerement', 'légèrment', 'léger']],
];
const ADV_AUSNAHME = { gentil: 'Ausnahme: gentil → <b>gentiment</b>.', vrai: 'Ausnahme: Nach einem Vokal nimmt man die männliche Form: vrai → <b>vraiment</b>.', profond: 'Ausnahme mit é: profond → <b>profondément</b>.' };
// [zwei Sätze, Lückensatz, Infinitiv, 3. Person Präsens, Partizip (bei -er)]
const SANS = [
  ['Elle sort. Elle ne dit pas un mot.', 'Elle sort ___ un mot.', 'dire', 'dit'], ['Il entre dans la classe. Il ne dit pas bonjour.', 'Il entre dans la classe ___ bonjour.', 'dire', 'dit'],
  ['Elle part. Elle ne ferme pas la porte.', 'Elle part ___ la porte.', 'fermer', 'ferme'], ['Sami mange. Il ne regarde pas son portable.', 'Sami mange ___ son portable.', 'regarder', 'regarde'],
  ['Plie les jambes. Ne lève pas les talons.', 'Plie les jambes ___ les talons.', 'lever', 'lève'], ['Chloé écrit. Elle ne lève pas les yeux.', 'Chloé écrit ___ les yeux.', 'lever', 'lève'],
  ['Lio part au foot. Il ne range pas sa chambre.', 'Lio part au foot ___ sa chambre.', 'ranger', 'range'], ['Mamie écoute. Elle ne parle pas.', 'Mamie écoute ___.', 'parler', 'parle'],
  ['Il traverse la rue. Il ne regarde pas.', 'Il traverse la rue ___.', 'regarder', 'regarde'], ['Elle chante. Elle ne regarde pas le texte.', 'Elle chante ___ le texte.', 'regarder', 'regarde'],
];
// Imperativ: [Infinitiv, tu-Form, vous-Form, Rest (tu), Rest (vous), Fehler tu, Fehler vous]
const IMP = [
  ['plier', 'Plie', 'Pliez', 'les genoux.', 'les genoux.', ['Plies', 'Plier'], ['Plier', 'Plies']],
  ['tendre', 'Tends', 'Tendez', 'les bras devant toi.', 'les bras devant vous.', ['Tend', 'Tendre'], ['Tendre', 'Tendes']],
  ['lever', 'Lève', 'Levez', 'la jambe droite.', 'la jambe droite.', ['Lèves', 'Lever'], ['Lever', 'Lèvez']],
  ['poser', 'Pose', 'Posez', 'les avant-bras par terre.', 'les avant-bras par terre.', ['Poses', 'Poser'], ['Poser', 'Poses']],
  ['tourner', 'Tourne', 'Tournez', 'la tête à gauche.', 'la tête à gauche.', ['Tournes', 'Tourner'], ['Tourner', 'Tournes']],
  ['marcher', 'Marche', 'Marchez', 'tranquillement sur place.', 'tranquillement sur place.', ['Marches', 'Marcher'], ['Marcher', 'Marches']],
  ['courir', 'Cours', 'Courez', 'lentement autour du terrain.', 'lentement autour du terrain.', ['Coure', 'Courir'], ['Courir', 'Courrez']],
  ['sauter', 'Saute', 'Sautez', 'dix fois sur place.', 'dix fois sur place.', ['Sautes', 'Sauter'], ['Sauter', 'Sautes']],
  ['respirer', 'Respire', 'Respirez', 'profondément.', 'profondément.', ['Respires', 'Respirer'], ['Respirer', 'Respires']],
  ['s’allonger', 'Allonge-toi', 'Allongez-vous', 'sur le dos.', 'sur le dos.', ['Allonge-te', 'Allonges-toi', 'Te allonge'], ['Allongez-toi', 'Allonge-vous', 'Vous allongez']],
  ['se lever', 'Lève-toi', 'Levez-vous', 'lentement.', 'lentement.', ['Lève-te', 'Lèves-toi', 'Te lève'], ['Levez-toi', 'Lève-vous', 'Vous levez']],
  ['s’arrêter', 'Arrête-toi', 'Arrêtez-vous', 'si tu as mal.', 'si vous avez mal.', ['Arrête-te', 'Arrêtes-toi', 'Te arrête'], ['Arrêtez-toi', 'Arrête-vous', 'Vous arrêtez']],
  ['se retourner', 'Retourne-toi', 'Retournez-vous', 'vers le public.', 'vers le public.', ['Retourne-te', 'Retournes-toi', 'Te retourne'], ['Retournez-toi', 'Retourne-vous', 'Vous retournez']],
];
// Körperteile: [Nomen mit Artikel, Nomen, au / à la / à l’ / aux]
const KOERPER = [['la tête', 'tête', 'à la'], ['le dos', 'dos', 'au'], ['le ventre', 'ventre', 'au'], ['les pieds', 'pieds', 'aux'], ['la jambe', 'jambe', 'à la'], ['le bras', 'bras', 'au'],
  ['l’oreille', 'oreille', 'à l’'], ['les yeux', 'yeux', 'aux'], ['le genou', 'genou', 'au'], ['la gorge', 'gorge', 'à la'], ['les dents', 'dents', 'aux'], ['l’épaule', 'épaule', 'à l’'],
  ['le cou', 'cou', 'au'], ['la main', 'main', 'à la']];
const MAL_S = [['J’ai mal', '.'], ['Mamie a mal', '.'], ['Tu as mal', ' ?'], ['Noah a mal', '.'], ['Les joueurs ont mal', '.'], ['Après le sport, j’ai mal', '.'], ['Chloé a mal', '.']];
// Gesten: [Situation (deutsch), Satz, Lückensatz, Verb, weitere richtige Formen]
const GESTE = [
  ['Sami ist genervt: Er verdreht die Augen.', 'Il lève les yeux au ciel.', 'Il ___ les yeux au ciel.', 'lève', []],
  ['Chloé ist sauer: Sie verschränkt die Arme.', 'Elle croise les bras.', 'Elle ___ les bras.', 'croise', []],
  ['Lio weiß es nicht: Er zuckt mit den Schultern.', 'Il hausse les épaules.', 'Il ___ les épaules.', 'hausse', []],
  ['Chloé schämt sich: Sie senkt den Kopf.', 'Elle baisse la tête.', 'Elle ___ la tête.', 'baisse', []],
  ['Mamie setzt sich langsam hin.', 'Elle s’assoit lentement.', 'Elle ___ lentement.', 's’assoit', ['s’assied']],
  ['Sami steht plötzlich auf.', 'Il se lève brusquement.', 'Il ___ brusquement.', 'se lève', []],
  ['Lina dreht sich zum Publikum um.', 'Elle se retourne vers le public.', 'Elle ___ vers le public.', 'se retourne', []],
  ['Noah legt sich auf den Rücken.', 'Il s’allonge sur le dos.', 'Il ___ sur le dos.', 's’allonge', []],
  ['Die Schauspielerin hebt den Kopf.', 'Elle lève la tête.', 'Elle ___ la tête.', 'lève', []],
];
const E2 = {
  id: 'corps', t: 'Le corps qui bouge', sy: '🤸', farbe: '#ffd166', ex: 'Ex. 2', punkte: 9,
  imTest: [C.adv, C.sans, C.imp, C.mal],
  regeln: [
    { t: 'Les adverbes en -ment', kurz: 'weibliche Form + <b>-ment</b>: lente → <b>lentement</b> · douce → <b>doucement</b> · Ausnahmen: <b>gentiment, vraiment, profondément</b>',
      html: () => lead('Ein <b>Adverb</b> sagt, <b>wie</b> jemand etwas macht (langsam, ruhig …). Du nimmst die <b>weibliche</b> Form des Adjektivs und hängst <b>-ment</b> an.') +
        tabelle(['Adjektiv (m.)', 'weiblich', 'Adverb'], [['calme', 'calme', '<b>calmement</b>'], ['lent', 'lente', '<b>lentement</b>'], ['doux', 'douce', '<b>doucement</b>'], ['joyeux', 'joyeuse', '<b>joyeusement</b>'], ['léger', 'légère', '<b>légèrement</b>']]) +
        FR(['Mamie parle <b>calmement</b>, mais <b>fermement</b>.', 'Chloé revient <b>lentement</b>.']) +
        achtung('Ausnahmen: gentil → <b>gentiment</b> · vrai → <b>vraiment</b> · profond → <b>profondément</b> (mit é).') +
        soTest(C.adv[0], C.adv[1], 'Sami se lève ' + L + '. (brusque)', 'Sami se lève <b>brusquement</b>.'),
      aufgaben: ['adverbe', 'adverbe', 'adverbe'] },
    { t: 'sans + Infinitiv', kurz: '<b>sans</b> + Infinitiv = ohne zu …: Elle sort <b>sans dire</b> un mot.',
      html: () => lead('<b>sans</b> heißt „ohne“. Danach steht das Verb im <b>Infinitiv</b> – ohne ne und ohne pas.') +
        tabelle(['zwei Sätze', 'ein Satz'], [['Elle sort. Elle ne dit pas un mot.', F('Elle sort <b>sans dire</b> un mot.')], ['Sami mange. Il ne regarde pas son portable.', F('Sami mange <b>sans regarder</b> son portable.')]]) +
        achtung('Nach sans kommt der <b>Infinitiv</b>: sans regard<b>er</b> – nicht „sans regarde“ und nicht „sans regardé“. Und kein <b>pas</b>: nicht „sans pas dire“.') +
        soTest(C.sans[0], C.sans[1], 'Elle part. Elle ne ferme pas la porte.', 'Elle part <b>sans fermer</b> la porte.'),
      aufgaben: ['sans', 'sans'] },
    { t: 'Der Imperativ: Plie ! Pliez !', kurz: 'tu: <b>Plie</b> les genoux. (kein -s bei -er) · vous: <b>Pliez</b> les genoux. · <b>Allonge-toi</b> ! · <b>Allongez-vous</b> !',
      html: () => lead('Mit dem <b>Imperativ</b> gibst du Anweisungen – im Sport, im Theater, im Rezept. Ohne Subjekt: nicht „tu plies“, sondern nur <b>Plie !</b>') +
        tabelle(['', 'tu (ein Kind)', 'vous (die Klasse)'], [['plier', '<b>Plie</b> les genoux.', '<b>Pliez</b> les genoux.'], ['tendre', '<b>Tends</b> les bras.', '<b>Tendez</b> les bras.'], ['courir', '<b>Cours</b> lentement.', '<b>Courez</b> lentement.'], ['s’allonger', '<b>Allonge-toi</b> sur le dos.', '<b>Allongez-vous</b> sur le dos.']]) +
        FR(['<b>Lève-toi</b> lentement !', '<b>Respirez</b> profondément !']) +
        achtung('Bei <b>-er</b>-Verben hat die tu-Form <b>kein -s</b>: <b>Plie</b> ! – nicht „Plies“. Bei sich-Verben: <b>-toi</b> und <b>-vous</b> hinten mit Bindestrich: Lève-<b>toi</b> !') +
        soTest(C.imp[0], C.imp[1], L + ' les genoux. (plier, tu)', '<b>Plie</b> les genoux.'),
      aufgaben: ['imperatif', 'imperatif'] },
    { t: 'Der Körper: avoir mal à … und Gesten', kurz: 'J’ai mal <b>au</b> dos · <b>à la</b> tête · <b>à l’</b>oreille · <b>aux</b> pieds (à + le = au · à + les = aux)',
      html: () => lead('Wenn dir etwas wehtut, sagst du <b>avoir mal à</b> + Körperteil. Dabei verschmelzen à und der Artikel:') +
        tabelle(['Artikel', 'à + Artikel', 'Beispiel'], [['le dos', '<b>au</b>', F('J’ai mal <b>au</b> dos.')], ['la tête', '<b>à la</b>', F('J’ai mal <b>à la</b> tête.')], ['l’oreille', '<b>à l’</b>', F('J’ai mal <b>à l’</b>oreille.')], ['les pieds', '<b>aux</b>', F('J’ai mal <b>aux</b> pieds.')]]) +
        achtung('Nie „à le“ oder „à les“! Es heißt immer <b>au</b> und <b>aux</b>.') +
        lead('Gesten im Theater:') + FR(['Il <b>lève les yeux au ciel</b>. (verdreht die Augen)', 'Elle <b>croise les bras</b>.', 'Il <b>hausse les épaules</b>. (zuckt mit den Schultern)', 'Elle <b>baisse la tête</b>.']),
      aufgaben: ['mal', 'geste', 'mal'] },
  ],
  karten: {
    adverbe: { t: 'Adverbien auf -ment', gen: (b) => {
      const [m, f, adv, s, falsch] = zufall(ADV), warum = (ADV_AUSNAHME[m] || m + ' → weiblich ' + f + ' → <b>' + adv + '</b>.') + ' ' + zeig(s, adv);
      if (b < 2) return WL('(' + m + ')', s, adv, falsch, warum, { consigne: C.adv });
      return TL('Bilde das Adverb von <b>' + m + '</b>.', s, adv, warum, { consigne: C.adv });
    } },
    sans: { t: 'sans + Infinitiv', gen: (b) => {
      const [a, s, inf, praes] = zufall(SANS), r = 'sans ' + inf, warum = 'Nach <b>sans</b> steht der Infinitiv: ' + zeig(s, r);
      const falsch = ['sans ' + praes, 'sans pas ' + inf, 'sans ne ' + inf].concat(/er$/.test(inf) ? ['sans ' + inf.replace(/er$/, 'é')] : []);
      if (b < 2) return WL('<br>(' + esc(a) + ')', s, r, falsch, warum, { consigne: C.sans });
      return TL('Verbinde mit <b>sans</b> + Infinitiv: <i>' + esc(a) + '</i>', s, r, warum, { consigne: C.sans });
    } },
    imperatif: { t: 'Imperativ: Plie ! Pliez !', gen: (b) => {
      const [inf, tu, vous, restT, restV, fT, fV] = zufall(IMP), istTu = Math.random() < 0.5, r = istTu ? tu : vous, s = '___ ' + (istTu ? restT : restV);
      const wer = istTu ? 'Die Trainerin spricht mit <b>einem Kind</b> (tu).' : 'Die Trainerin spricht mit <b>der ganzen Klasse</b> (vous).';
      const warum = (istTu ? 'tu' : 'vous') + ' + ' + inf + ' → <b>' + r + '</b>' + (istTu && /e$/.test(tu) ? ' (kein -s bei -er-Verben)' : '') + ': ' + zeig(s, r);
      if (b < 2) return WL('<br>' + wer + ' (' + inf + ')', s, r, (istTu ? [vous, ...fT] : [tu, ...fV]), warum, { consigne: C.imp });
      return TL(wer + ' Ergänze <b>' + inf + '</b> im Imperativ.', s, r, warum, { consigne: C.imp });
    } },
    mal: { t: 'avoir mal au, à la, aux …', gen: (b) => {
      const [art, nom, r] = zufall(KOERPER), [S, end] = zufall(MAL_S), s = S + ' ___ ' + nom + end;
      const warum = art + ' → à + ' + art.split(' ')[0].replace(/’.*/, '’') + ' = <b>' + r + '</b>: ' + zeig(s, r);
      if (b < 2) return WL('', s, r, ['au', 'à la', 'à l’', 'aux', 'à le', 'à les'], warum, { consigne: C.mal });
      return TL('Ergänze <b>au, à la, à l’</b> oder <b>aux</b>.', s, r, warum, { consigne: C.mal });
    } },
    geste: { t: 'Gesten und Bewegungen', gen: (b) => {
      const [de, satz, s, r, alt] = zufall(GESTE), su = satz.split(' ')[0], warum = '„' + esc(de) + '“ → <b>' + esc(satz) + '</b>';
      if (b < 2) return W('„' + esc(de) + '“', satz, GESTE.filter((g) => g[1] !== satz && g[1].split(' ')[0] === su).map((g) => g[1]), warum, { consigne: C.geste, hoerNach: satz });
      return TL('„' + esc(de) + '“ Ergänze das Verb.', s, [r, ...alt], warum, { consigne: C.gesteT });
    } },
  },
  test: () => [['adverbe', 1], ['adverbe', 1], ['sans', 1], ['sans', 1], ['imperatif', 1], ['imperatif', 1], ['mal', 1], ['mal', 1], ['geste', 1]],
  spiel: { t: 'Körper-Blitz', sy: '🤸', was: 'Adverb, Imperativ oder au / à la / aux? Tipp schnell die richtige Form.', karten: ['adverbe', 'imperatif', 'mal'] },
};

// ---------- Etappe 3: Tu peux m’aider ? – il faut que, höflich bitten, tu oder vous, Streit und Versöhnung ----------
// [Satz, Infinitiv, Lösung, typische Fehler]
const SUBJ = [
  ['Il faut que tu ___ ta chambre avant la fête.', 'ranger', 'ranges', ['range', 'ranger', 'rangé']], ['Il faut que tu ___ tes devoirs vendredi.', 'faire', 'fasses', ['fais', 'fasse', 'faire']],
  ['Il faut que tu ___ chercher les chaises.', 'aller', 'ailles', ['vas', 'aille', 'alles']], ['Il faut que tu ___ là à 15 heures.', 'être', 'sois', ['es', 'soit', 'être']],
  ['Il faut que tu ___ ton portable avec toi.', 'avoir', 'aies', ['as', 'ait', 'avoir']], ['Il faut que tout ___ prêt à 15 heures.', 'être', 'soit', ['est', 'sois', 'être']],
  ['Il faut que quelqu’un m’___ à gonfler les ballons.', 'aider', 'aide', ['aides', 'aider', 'aidé']], ['Il faut que quelqu’un ___ demander des chaises à la voisine.', 'aller', 'aille', ['va', 'ailles', 'aller']],
  ['Il faut que je ___ mes devoirs ce soir.', 'faire', 'fasse', ['fais', 'fasses', 'fait']], ['Il faut que j’___ chez le médecin.', 'aller', 'aille', ['vais', 'ailles', 'aller']],
  ['Il faut qu’elle ___ patiente avec son frère.', 'être', 'soit', ['est', 'sois', 'être']], ['Il faut que j’___ les plantes de Mme Dubois.', 'arroser', 'arrose', ['arroses', 'arroser', 'arrosé']],
  ['Il faut que j’___ mon maillot de bain.', 'avoir', 'aie', ['ai', 'aies', 'avoir']], ['Il faut qu’on ___ un planning pour toute la famille.', 'faire', 'fasse', ['fait', 'fasses', 'faire']],
  ['Il faut que Lio ___ la vaisselle ce soir.', 'faire', 'fasse', ['fait', 'fasses', 'faire']],
];
// höflich bitten: [Satz, Lösung, typische Fehler, Erklärung]
const POLI = [
  ['Est-ce que tu ___ m’aider ?', 'pourrais', ['pourriez', 'pourrait', 'pourais'], 'tu → <b>tu pourrais</b> (Konditional = höflich)'],
  ['Madame, vous ___ me prêter quatre chaises ?', 'pourriez', ['pourrais', 'pourrait', 'pouriez'], 'vous → <b>vous pourriez</b> (Konditional = höflich)'],
  ['Sami, est-ce que tu ___ décorer le salon ?', 'pourrais', ['pourriez', 'pourraient', 'pourais'], 'tu → <b>tu pourrais</b>'],
  ['Monsieur, vous ___ répéter, s’il vous plaît ?', 'pourriez', ['pourrais', 'pourraient', 'pouriez'], 'vous → <b>vous pourriez</b>'],
  ['Bonjour ! Je ___ un paquet de sucre, s’il vous plaît.', 'voudrais', ['voudrait', 'voudriez', 'vouderais'], 'je → <b>je voudrais</b> (höflich: ich hätte gern)'],
  ['Ça te ___ de fermer la fenêtre ?', 'dérange', ['déranges', 'dérangez', 'déranger'], '<b>Ça</b> ist wie il → <b>ça dérange</b> (stört es dich …?)'],
  ['Ça vous ___ de m’aider, Madame ?', 'dérange', ['dérangez', 'déranges', 'déranger'], '<b>Ça</b> ist wie il → <b>ça dérange</b> – auch mit vous'],
  ['Excusez-moi de vous ___.', 'déranger', ['dérangez', 'dérangé', 'dérange'], 'nach <b>de</b> kommt der Infinitiv → <b>déranger</b>'],
  ['Est-ce que tu ___ arroser mes plantes la semaine prochaine ?', 'pourrais', ['pourriez', 'pourrait', 'pourais'], 'tu → <b>tu pourrais</b>'],
  ['Nous ___ deux billets pour le concert, s’il vous plaît.', 'voudrions', ['voudraient', 'voudrais', 'voudriez'], 'nous → <b>nous voudrions</b> (höflich)'],
];
// [Situation, wer, tu-Satz, vous-Satz, zwei falsche Mischformen]
const TUVOUS = [
  ['Du sprichst mit der Nachbarin, Mme Dubois.', 'vous', 'Excuse-moi de te déranger.', 'Excusez-moi de vous déranger.', ['Excusez-moi de te déranger.', 'Excusez-moi de vous dérangez.']],
  ['Du bittest deinen Freund Noah um Hilfe.', 'tu', 'Est-ce que tu pourrais m’aider ?', 'Est-ce que vous pourriez m’aider ?', ['Est-ce que tu pourriez m’aider ?', 'Est-ce que vous pourrais m’aider ?']],
  ['Du verstehst den Lehrer nicht.', 'vous', 'Tu peux répéter, s’il te plaît ?', 'Vous pouvez répéter, s’il vous plaît ?', ['Vous pouvez répéter, s’il te plaît ?', 'Tu peux répéter, s’il vous plaît ?']],
  ['Du fragst die Verkäuferin in der Épicerie.', 'vous', 'Tu as de la confiture, s’il te plaît ?', 'Vous avez de la confiture, s’il vous plaît ?', ['Vous as de la confiture, s’il vous plaît ?', 'Tu avez de la confiture, s’il te plaît ?']],
  ['Du sprichst mit deinem kleinen Bruder.', 'tu', 'Tu peux ranger tes jouets ?', 'Vous pouvez ranger vos jouets ?', ['Vous peux ranger tes jouets ?', 'Tu pouvez ranger tes jouets ?']],
  ['Du bedankst dich bei der Nachbarin.', 'vous', 'Merci, tu es très gentille !', 'Merci, vous êtes très gentille !', ['Merci, vous es très gentille !', 'Merci, tu êtes très gentille !']],
  ['Du schreibst deiner Oma.', 'tu', 'Mamie, tu viens à ma fête ?', 'Mamie, vous venez à ma fête ?', ['Mamie, tu venez à ma fête ?', 'Mamie, vous viens à ma fête ?']],
  ['Du fragst die Sportlehrerin.', 'vous', 'Tu pourrais m’expliquer l’exercice ?', 'Vous pourriez m’expliquer l’exercice ?', ['Vous pourrais m’expliquer l’exercice ?', 'Tu pourriez m’expliquer l’exercice ?']],
];
// [Situation, Reaktion, falsche Reaktionen, Lückensatz, Lösung(en)]
const REAGIR = [
  ['Dein Bruder hilft nie im Haushalt. Du findest das ungerecht.', 'Ce n’est pas juste !', ['Avec plaisir !', 'Bonne idée !', 'Tu as raison.'], 'Ce n’est pas ___ !', ['juste']],
  ['Deine Geschwister streiten seit einer Stunde. Du willst, dass es aufhört.', 'Ça suffit !', ['Pas de problème !', 'Avec plaisir !', 'Je veux bien.'], 'Ça ___ !', ['suffit']],
  ['Du hast deine Schwester angeschrien. Jetzt tut es dir leid.', 'Pardon, je me suis énervé(e).', ['Ça suffit !', 'Tu exagères !', 'Ce n’est pas juste !'], 'Pardon, je me suis ___.', ['énervé', 'énervée', 'énervé(e)']],
  ['Dein Freund ist sehr wütend. Du willst ihn beruhigen.', 'Calme-toi !', ['J’en ai marre !', 'Tu exagères !', 'Ce n’est pas juste !'], 'Calme-___ !', ['toi']],
  ['Du bist nicht einverstanden.', 'Je ne suis pas d’accord !', ['Je suis d’accord.', 'Tu as raison.', 'Avec plaisir !'], 'Je ne suis pas ___ !', ['d’accord']],
  ['Nach dem Streit willst du mit deinem Vater eine Lösung finden.', 'On trouve une solution ?', ['Ça suffit !', 'Tu ne comprends rien !', 'J’en ai marre !'], 'On trouve une ___ ?', ['solution']],
  ['Die Nachbarin bittet dich um einen Gefallen. Du sagst gern ja.', 'Avec plaisir !', ['Ce n’est pas juste !', 'Ça suffit !', 'Je ne suis pas d’accord.'], 'Avec ___ !', ['plaisir']],
  ['Ein Freund bittet dich um Hilfe. Du hast leider keine Zeit.', 'Désolé(e), je ne peux pas.', ['Avec plaisir !', 'Je veux bien !', 'Pas de problème !'], 'Désolé(e), je ne ___ pas.', ['peux']],
  ['Dein Vater sagt: „Je fais tout tout seul !“ Er hat recht.', 'Tu as raison, Papa.', ['Tu exagères, Papa.', 'Ça suffit, Papa !', 'Avec plaisir, Papa.'], 'Tu as ___, Papa.', ['raison']],
];
const E3 = {
  id: 'service', t: 'Tu peux m’aider ?', sy: '🤝', farbe: '#ff8a8a', ex: 'Ex. 3', punkte: 8,
  imTest: [C.subj, C.poli, C.tuvous, C.reagir],
  regeln: [
    { t: 'il faut que + Subjonctif', kurz: 'il faut que tu <b>ranges</b> · que tu <b>fasses</b> · que tu <b>ailles</b> · que tu <b>sois</b> · que tu <b>aies</b>',
      html: () => lead('Nach <b>il faut que</b> (man muss / du musst) steht der <b>Subjonctif</b>. Bei <b>-er</b>-Verben klingt er wie das Präsens. <b>faire, aller, être, avoir</b> musst du auswendig lernen.') +
        tabelle(['', 'que je / j’', 'que tu', 'qu’il / elle / on'], [['ranger', 'range', '<b>ranges</b>', 'range'], ['faire', '<b>fasse</b>', '<b>fasses</b>', '<b>fasse</b>'], ['aller', '<b>aille</b>', '<b>ailles</b>', '<b>aille</b>'], ['être', '<b>sois</b>', '<b>sois</b>', '<b>soit</b>'], ['avoir', '<b>aie</b>', '<b>aies</b>', '<b>ait</b>']]) +
        FR(['Il faut que tu <b>fasses</b> tes devoirs vendredi.', 'Il faut que tout <b>soit</b> prêt à 15 heures.']) +
        achtung('Nach il faut que <b>nicht</b> das normale Präsens: nicht „il faut que tu fais“, sondern <b>que tu fasses</b>. Einfacher ohne Person: <b>Il faut ranger</b> le salon.') +
        soTest(C.subj[0], C.subj[1], 'Il faut que tu ' + L + ' chercher les chaises. (aller)', 'Il faut que tu <b>ailles</b> chercher les chaises.'),
      aufgaben: ['subj', 'subj', 'subj'] },
    { t: 'Höflich um etwas bitten', kurz: 'Est-ce que <b>tu pourrais</b> … ? · <b>Vous pourriez</b> … ? · <b>Ça te dérange de</b> … ? · <b>Je voudrais</b> …',
      html: () => lead('Mit dem <b>Konditional</b> klingt deine Bitte höflich – wie „könntest du“ und „ich hätte gern“ auf Deutsch.') +
        tabelle(['', 'pouvoir (können)', 'vouloir (wollen)'], [['je', 'pourrais', '<b>voudrais</b>'], ['tu', '<b>pourrais</b>', 'voudrais'], ['nous', 'pourrions', '<b>voudrions</b>'], ['vous', '<b>pourriez</b>', 'voudriez']]) +
        FR(['Est-ce que <b>tu pourrais</b> m’aider ?', '<b>Vous pourriez</b> me prêter quatre chaises ?', '<b>Ça te dérange de</b> fermer la fenêtre ?']) +
        achtung('<b>pourrais</b> und <b>pourriez</b> mit <b>rr</b>. Und: tu pourr<b>ais</b> – vous pourr<b>iez</b>.') +
        soTest(C.poli[0], C.poli[1], 'Est-ce que tu ' + L + ' m’aider ? (pouvoir)', 'Est-ce que tu <b>pourrais</b> m’aider ?'),
      aufgaben: ['poli', 'poli'] },
    { t: 'tu oder vous?', kurz: '<b>tu</b>: Freunde, Familie, Kinder · <b>vous</b>: Erwachsene, die du nicht gut kennst, Lehrer, Nachbarn, Verkäufer',
      html: () => lead('Im Französischen gibt es zwei Arten, jemanden anzusprechen – wie <b>du</b> und <b>Sie</b>.') +
        tabelle(['tu', 'vous'], [['Freunde, Familie, Kinder', 'Erwachsene, Lehrer, Nachbarn, Verkäufer'], [F('Excuse-<b>moi</b> de <b>te</b> déranger.'), F('Excusez-<b>moi</b> de <b>vous</b> déranger.')], [F('<b>Tu peux</b> répéter, s’il <b>te</b> plaît ?'), F('<b>Vous pouvez</b> répéter, s’il <b>vous</b> plaît ?')]]) +
        achtung('Bleib in <b>einer</b> Form: nicht „Vous pouvez répéter, s’il <b>te</b> plaît ?“. Mit vous auch <b>vos</b> statt tes.'),
      aufgaben: ['tuvous', 'tuvous'] },
    { t: 'Wut, Streit und Versöhnung', kurz: 'Ça suffit ! · Ce n’est pas juste ! · Je ne suis pas d’accord ! · Calme-toi ! · Pardon, je me suis énervé(e). · On trouve une solution ?',
      html: () => lead('Streit gibt es in jeder Familie. So zeigst du deine Gefühle – und so versöhnst du dich wieder:') +
        tabelle(['Wut, Streit', 'sich beruhigen, sich entschuldigen'], [[F('Ça suffit !'), F('Calme-toi !')], [F('Ce n’est pas juste !'), F('Pardon, je me suis énervé.')], [F('Je ne suis pas d’accord !'), F('Je suis désolée.')], [F('J’en ai marre !') + ' <small>(Umgangssprache)</small>', F('On trouve une solution ?')]]) +
        lead('Auf eine Bitte antworten:') + FR(['Ja: <b>Avec plaisir !</b> · <b>Je veux bien.</b> · <b>Pas de problème !</b>', 'Nein: <b>Désolé, je ne peux pas, parce que</b> j’ai foot.']) +
        trick('„Du hast recht“ heißt <b>Tu as raison</b> – nicht „tu as droit“.'),
      aufgaben: ['reagir', 'reagir'] },
  ],
  karten: {
    subj: { t: 'il faut que + Subjonctif', gen: (b) => {
      const [s, inf, r, falsch] = zufall(SUBJ), warum = 'Nach <b>il faut que</b> → Subjonctif von ' + inf + ': ' + zeig(s, r);
      if (b < 2) return WL('(' + inf + ')', s, r, falsch, warum, { consigne: C.subj });
      return TL('Ergänze <b>' + inf + '</b> im Subjonctif.', s, r, warum, { consigne: C.subj });
    } },
    poli: { t: 'Höflich bitten: pourrais, pourriez …', gen: (b) => {
      const [s, r, falsch, wie] = zufall(POLI), warum = wie + ': ' + zeig(s, r);
      const verb = /pourr/.test(r) ? 'pouvoir' : /voud/.test(r) ? 'vouloir' : 'déranger';
      if (b < 2) return WL('(' + verb + ')', s, r, falsch, warum, { consigne: C.poli });
      return TL('Ergänze <b>' + verb + '</b> – höflich.', s, r, warum, { consigne: C.poli });
    } },
    tuvous: { t: 'tu oder vous?', gen: (b) => {
      const [sit, wer, tu, vous, falsch] = zufall(TUVOUS), r = wer === 'tu' ? tu : vous, anders = wer === 'tu' ? vous : tu;
      const warum = esc(sit) + ' → <b>' + wer + '</b>: ' + esc(r);
      if (b < 2) return W('<b>' + esc(sit) + '</b> Was sagst du?', r, [anders, ...falsch], warum, { consigne: C.tuvous, hoerNach: r });
      return T('<b>' + esc(sit) + '</b><br>Schreib den Satz mit <b>' + wer + '</b>: <i>' + esc(anders) + '</i>', [r, ohneKomma(r)], warum, { breit: true, consigne: C.tuvousT, hoerNach: r });
    } },
    reagir: { t: 'Wut, Streit, Versöhnung', gen: (b) => {
      const [sit, r, falsch, s, ls] = zufall(REAGIR), warum = esc(sit) + ' → <b>' + esc(r) + '</b>';
      if (b < 2) return W('<b>' + esc(sit) + '</b> Was sagst du?', r, falsch, warum, { consigne: C.reagir, hoerNach: r });
      return TL('<b>' + esc(sit) + '</b> Ergänze.', s, ls, warum, { consigne: C.reagirT });
    } },
  },
  test: () => [['subj', 1], ['subj', 1], ['subj', 1], ['poli', 1], ['poli', 1], ['tuvous', 1], ['reagir', 1], ['reagir', 1]],
};

// ---------- Etappe 4: À table ! – du, de la, des · de nach Mengen · en · avant de, après, pour ----------
const PART = [
  ['Au petit-déjeuner, je mange ___ pain.', 'du', 'le pain'], ['Le matin, je bois ___ lait.', 'du', 'le lait'], ['À midi, il y a ___ viande.', 'de la', 'la viande'],
  ['Après le sport, je bois ___ eau.', 'de l’', 'l’eau'], ['Amira prend ___ haricots verts.', 'des', 'les haricots'], ['Il y a ___ salade.', 'de la', 'la salade'],
  ['Mets ___ confiture sur ta crêpe.', 'de la', 'la confiture'], ['Finn mange ___ frites.', 'des', 'les frites'], ['On ajoute ___ sucre.', 'du', 'le sucre'],
  ['Il faut manger ___ légumes tous les jours.', 'des', 'les légumes'], ['Je mets ___ huile dans la poêle.', 'de l’', 'l’huile'], ['Le soir, nous mangeons ___ soupe.', 'de la', 'la soupe'],
  ['Amira prend ___ riz.', 'du', 'le riz'], ['Tu veux ___ fromage ?', 'du', 'le fromage'], ['Il y a encore ___ yaourts ?', 'des', 'les yaourts'],
];
// [Satz, Lösung, typischer Fehler, Grund]
const QUANT = [
  ['Je ne mange pas ___ viande.', 'de', 'de la', 'Verneinung'], ['Finn ne veut pas ___ légumes.', 'de', 'des', 'Verneinung'], ['Il n’y a plus ___ mousse au chocolat.', 'de', 'de la', 'Verneinung'],
  ['Je voudrais un kilo ___ farine.', 'de', 'de la', 'Menge'], ['Il me faut une bouteille ___ eau.', 'd’', 'de l’', 'Menge, vor Vokal'], ['Ajoute une pincée ___ sel.', 'de', 'du', 'Menge'],
  ['Je bois beaucoup ___ eau.', 'd’', 'de l’', 'Menge, vor Vokal'], ['Un paquet ___ pâtes, s’il vous plaît.', 'de', 'des', 'Menge'], ['Il y a un peu ___ beurre dans la poêle.', 'de', 'du', 'Menge'],
  ['Un pot ___ confiture, s’il vous plaît.', 'de', 'de la', 'Menge'], ['Je ne bois pas ___ soda.', 'de', 'du', 'Verneinung'], ['Une boîte ___ œufs, s’il vous plaît.', 'd’', 'des', 'Menge, vor Vokal'],
  ['Je n’ai pas ___ argent sur moi.', 'd’', 'de l’', 'Verneinung, vor Vokal'], ['Je mange une tranche ___ pain.', 'de', 'du', 'Menge'],
];
// [Frage, Hinweis, Antwort, falsche Antworten]
const EN = [
  ['Tu bois de l’eau ?', 'oui', 'Oui, j’en bois.', ['Oui, je bois en.', 'Oui, j’y bois.', 'Oui, je la bois.']],
  ['Tu manges des légumes ?', 'oui, tous les jours', 'Oui, j’en mange tous les jours.', ['Oui, je mange en tous les jours.', 'Oui, je les en mange tous les jours.', 'Oui, j’en mange des tous les jours.']],
  ['Tu bois du soda ?', 'non', 'Non, je n’en bois pas.', ['Non, je ne bois pas en.', 'Non, je n’en pas bois.', 'Non, je ne le bois pas.']],
  ['Il y a encore des pommes ?', 'oui, trois', 'Oui, il y en a trois.', ['Oui, il en y a trois.', 'Oui, il y a trois en.', 'Oui, il les y a trois.']],
  ['Tu veux des haricots ?', 'non merci', 'Non merci, je n’en veux pas.', ['Non merci, je ne veux pas en.', 'Non merci, je n’en pas veux.', 'Non merci, je ne les en veux pas.']],
  ['Vous avez du beurre ?', 'oui', 'Oui, j’en ai.', ['Oui, je en ai.', 'Oui, j’ai en.', 'Oui, je l’ai.']],
  ['Tu manges des fruits ?', 'oui, cinq par jour', 'Oui, j’en mange cinq par jour.', ['Oui, je mange cinq en par jour.', 'Oui, j’en mange cinq des par jour.', 'Oui, je les mange cinq par jour.']],
  ['Il y a encore de la mousse au chocolat ?', 'non, plus', 'Non, il n’y en a plus.', ['Non, il n’en y a plus.', 'Non, il n’y a plus en.', 'Non, il y n’en a plus.']],
  ['Tu prends du pain ?', 'oui', 'Oui, j’en prends.', ['Oui, je prends en.', 'Oui, je en prends.', 'Oui, je le prends.']],
  ['Vous voulez combien d’œufs ?', 'six', 'J’en veux six.', ['Je veux six en.', 'J’en veux six des.', 'Je les veux six.']],
  ['Tu fais du sport ?', 'oui, trois fois par semaine', 'Oui, j’en fais trois fois par semaine.', ['Oui, je fais en trois fois par semaine.', 'Oui, je le fais trois fois par semaine.', 'Oui, j’y fais trois fois par semaine.']],
];
// [Satz, Lösung, falsche Optionen (wirklich falsch), Grund]
const TEMPS = [
  ['___ cuisiner, je me lave les mains.', 'Avant de', ['Avant', 'Après'], 'vor einem Infinitiv: <b>avant de</b>'],
  ['___ le repas, on fait la vaisselle.', 'Après', ['Après de', 'Avant de'], 'vor einem Nomen: <b>après</b> (ohne de)'],
  ['Je mets un tablier ___ protéger mes vêtements.', 'pour', ['avant', 'après', 'pour de'], 'Ziel (damit / um zu) + Infinitiv: <b>pour</b>'],
  ['Laisse reposer la pâte une heure ___ faire cuire les crêpes.', 'avant de', ['avant', 'après'], 'vor einem Infinitiv: <b>avant de</b>'],
  ['Verse le lait petit à petit ___ éviter les grumeaux.', 'pour', ['avant', 'après', 'pour de'], 'Ziel + Infinitiv: <b>pour</b>'],
  ['___ une minute, retourne la crêpe.', 'Après', ['Après de', 'Avant de'], 'vor einem Nomen: <b>après</b>'],
  ['Fais un trou au milieu ___ ajouter les œufs.', 'pour', ['avant', 'après', 'pour d’'], 'Ziel + Infinitiv: <b>pour</b>'],
  ['___ faire du sport, on s’échauffe.', 'Avant de', ['Avant', 'Après'], 'vor einem Infinitiv: <b>avant de</b>'],
  ['C’est une recette ___ quatre personnes.', 'pour', ['pour de', 'avant de'], 'für + Nomen: <b>pour</b>'],
  ['___ l’échauffement, on peut se mettre à jouer.', 'Après', ['Après de', 'Avant de'], 'vor einem Nomen: <b>après</b>'],
  ['___ manger, on se lave les mains.', 'Avant de', ['Avant', 'Après'], 'vor einem Infinitiv: <b>avant de</b>'],
  ['On s’échauffe ___ ne pas se blesser.', 'pour', ['avant', 'après', 'pour de'], 'Ziel + Infinitiv: <b>pour</b>'],
];
const E4 = {
  id: 'repas', t: 'À table !', sy: '🍽', farbe: '#7dffb0', ex: 'Ex. 4', punkte: 8,
  imTest: [C.part, C.quant, C.en, C.temps],
  regeln: [
    { t: 'du, de la, de l’, des – etwas davon', kurz: '<b>du</b> pain · <b>de la</b> viande · <b>de l’</b>eau · <b>des</b> fruits (du = de + le · des = de + les)',
      html: () => lead('Wenn du eine <b>unbestimmte Menge</b> meinst (etwas Brot, etwas Wasser), steht der <b>Teilungsartikel</b>. Er hängt vom Nomen ab:') +
        tabelle(['Nomen', 'Teilungsartikel', 'Beispiel'], [['le pain', '<b>du</b>', F('Je mange <b>du</b> pain.')], ['la viande', '<b>de la</b>', F('Il y a <b>de la</b> viande.')], ['l’eau', '<b>de l’</b>', F('Je bois <b>de l’</b>eau.')], ['les fruits', '<b>des</b>', F('Je mange <b>des</b> fruits.')]]) +
        achtung('Nie „de le“ oder „de les“! Es heißt <b>du</b> und <b>des</b>.') +
        soTest(C.part[0], C.part[1], 'À midi, il y a ' + L + ' viande.', 'À midi, il y a <b>de la</b> viande.'),
      aufgaben: ['partitif', 'partitif'] },
    { t: 'Nach Verneinung und Mengen: nur de', kurz: 'je ne mange <b>pas de</b> viande · un kilo <b>de</b> farine · beaucoup <b>d’</b>eau',
      html: () => lead('Nach der <b>Verneinung</b> (ne … pas, ne … plus) und nach einer <b>Mengenangabe</b> steht nur <b>de</b> – vor einem Vokal <b>d’</b>.') +
        tabelle(['', 'Beispiel'], [['Verneinung', F('Je ne mange <b>pas de</b> viande.')], ['Menge', F('un kilo <b>de</b> farine · une bouteille <b>d’</b>eau')], ['viel / wenig', F('beaucoup <b>de</b> lait · un peu <b>de</b> beurre')]]) +
        regeln(['Mengen: un kilo · un litre · un paquet · une bouteille · un pot · une boîte · une tranche · une pincée']) +
        achtung('Nicht: „un kilo <s>de la</s> farine“, „pas <s>du</s> soda“. Richtig: un kilo <b>de</b> farine · pas <b>de</b> soda.'),
      aufgaben: ['quantite', 'quantite'] },
    { t: 'Das Pronomen en', kurz: '<b>en</b> ersetzt du / de la / des + Nomen: Tu bois de l’eau ? – Oui, j’<b>en</b> bois. · Non, je n’<b>en</b> bois pas.',
      html: () => lead('<b>en</b> ersetzt ein Nomen mit <b>du, de la, des</b> (oder eine Menge). Es steht <b>vor dem Verb</b>.') +
        tabelle(['Frage', 'Antwort mit en'], [['Tu bois de l’eau ?', F('Oui, j’<b>en</b> bois.')], ['Tu manges des fruits ?', F('Oui, j’<b>en</b> mange cinq.')], ['Tu veux des haricots ?', F('Non, je n’<b>en</b> veux pas.')], ['Il y a encore des pommes ?', F('Non, il n’y <b>en</b> a plus.')]]) +
        achtung('en steht <b>vor</b> dem Verb, bei der Verneinung zwischen <b>n’</b> und dem Verb: je <b>n’en</b> bois <b>pas</b>. Bei il y a: il <b>y en</b> a.') +
        soTest(C.en[0], C.en[1], 'Tu bois du soda ? (non)', 'Non, je <b>n’en</b> bois pas.'),
      aufgaben: ['en', 'en'] },
    { t: 'Im Rezept: avant de, après, pour', kurz: '<b>avant</b> + Nomen · <b>avant de</b> + Infinitiv · <b>après</b> + Nomen · <b>pour</b> + Infinitiv (Ziel) oder Nomen',
      html: () => lead('In Rezepten und Anleitungen sagen diese Wörter, <b>wann</b> und <b>wozu</b> man etwas macht. Schau, was <b>danach</b> kommt: ein Nomen oder ein Infinitiv?') +
        tabelle(['', '+ Nomen', '+ Infinitiv'], [['vorher', F('<b>avant</b> le repas'), F('<b>avant de</b> cuisiner')], ['nachher', F('<b>après</b> le repas'), '–'], ['Ziel / für', F('<b>pour</b> 4 personnes'), F('<b>pour</b> éviter les grumeaux')]]) +
        achtung('Vor einem Infinitiv heißt es <b>avant de</b> – nicht nur „avant“: <b>Avant de</b> cuisiner, lave-toi les mains.') +
        soTest(C.temps[0], C.temps[1], L + ' le repas, on fait la vaisselle.', '<b>Après</b> le repas, on fait la vaisselle.'),
      aufgaben: ['temps', 'temps'] },
  ],
  karten: {
    partitif: { t: 'du, de la, de l’, des', gen: (b) => {
      const [s, r, nom] = zufall(PART), warum = nom + ' → <b>' + r + '</b>: ' + zeig(s, r);
      if (b < 2) return WL('', s, r, [], warum, { optionen: ['du', 'de la', 'de l’', 'des'], consigne: C.part });
      return TL('Ergänze <b>du, de la, de l’</b> oder <b>des</b>.', s, r, warum, { consigne: C.part });
    } },
    quantite: { t: 'pas de, un kilo de …', gen: (b) => {
      const [s, r, fehler, grund] = zufall(QUANT), warum = grund + ' → nur <b>' + r + '</b>: ' + zeig(s, r);
      if (b < 2) return WL('', s, r, [r === 'de' ? 'd’' : 'de', fehler, 'des'], warum, { consigne: C.quant });
      return TL('Ergänze <b>de</b> oder <b>d’</b>.', s, r, warum, { consigne: C.quant });
    } },
    en: { t: 'Das Pronomen en', gen: (b) => {
      const [f, h, r, falsch] = zufall(EN), warum = '<b>en</b> ersetzt das Nomen und steht vor dem Verb: <b>' + esc(r) + '</b>';
      const frage = '<b>' + esc(f) + '</b> ' + hoerKnopf(f) + '<br><small>Antworte mit <b>en</b>: (' + esc(h) + ')</small>';
      if (b === 0) return W(frage, r, falsch, warum, { consigne: C.en, hoerNach: r });
      const w = r.replace(/\.$/, '').split(' ');
      if (b === 1) return K(frage, w, ['les', 'des'], [w.join(' ')], warum, { consigne: C.en, hoerNach: r });
      return T(frage, [r, ohneKomma(r), r.replace('Non merci,', 'Non, merci,')], warum, { breit: true, consigne: C.en, hoerNach: r });
    } },
    temps: { t: 'avant de, après, pour', gen: (b) => {
      const [s, r, falsch, grund] = zufall(TEMPS), warum = grund + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, falsch, warum, { consigne: C.temps });
      return TL('Ergänze <b>avant, avant de, après</b> oder <b>pour</b>.', s, r, warum, { consigne: C.temps });
    } },
  },
  test: () => [['partitif', 1], ['partitif', 1], ['quantite', 1], ['quantite', 1], ['en', 2], ['temps', 1], ['temps', 1]],
  spiel: { t: 'Kantinen-Blitz', sy: '🍽', was: 'du, de la oder des? de oder d’? Tipp schnell die richtige Form.', karten: ['partitif', 'quantite', 'temps'] },
};

// ---------- Etappe 5: Acheter malin – Kleidung (à, de, en), Gründe und Folgen, Meinung ----------
const VET = [['Un pull ___ laine.', 'en', 'Material'], ['Une veste ___ capuche.', 'à', 'Detail'], ['Des chaussures ___ sport.', 'de', 'wofür'], ['Un sac ___ cuir.', 'en', 'Material'],
  ['Une robe ___ manches courtes.', 'à', 'Detail'], ['Des bottes ___ pluie.', 'de', 'wofür'], ['Une veste ___ ski.', 'de', 'wofür'], ['Des chaussures ___ lacets.', 'à', 'Detail'],
  ['Un t-shirt ___ coton.', 'en', 'Material'], ['Un pantalon ___ jean.', 'en', 'Material'], ['Une chemise ___ manches longues.', 'à', 'Detail'], ['Un maillot ___ bain.', 'de', 'wofür'],
  ['Une doudoune ___ polyester.', 'en', 'Material'], ['Une veste ___ poches.', 'à', 'Detail'], ['Des chaussures ___ montagne.', 'de', 'wofür'], ['Des gants ___ laine.', 'en', 'Material']];
const VET_WAS = { en: '<b>en</b> + Material', à: '<b>à</b> + Detail (mit …)', de: '<b>de</b> + wofür' };
// [Satz, Lösung, falsche Optionen, weitere richtige Lösungen, Erklärung]
const LIEN = [
  ['Je prends le modèle C ___ cette veste est chaude.', 'parce que', ['donc', 'pour', 'pourtant'], ['car'], 'Grund → <b>parce que</b>'],
  ['Max a une veste neuve. ___, il avait froid à la montagne.', 'Pourtant', ['Donc', 'Parce que', 'Pour'], ['Par contre', 'Mais'], 'Gegensatz, unerwartet → <b>pourtant</b> (trotzdem)'],
  ['Il pleut, ___ je mets ma veste de pluie.', 'donc', ['pourtant', 'parce que', 'pour'], ['alors', 'c’est pourquoi'], 'Folge → <b>donc</b> (also)'],
  ['J’achète des baskets ___ courir.', 'pour', ['donc', 'parce que', 'pourtant'], [], 'Ziel + Infinitiv → <b>pour</b>'],
  ['Ces chaussures sont solides. ___, elles sont trop chères.', 'Par contre', ['Donc', 'Parce que', 'Pour'], ['Pourtant', 'Mais'], 'Gegensatz → <b>par contre</b> (dagegen)'],
  ['Je n’ai pas froid ___ j’ai une doudoune.', 'parce que', ['donc', 'pourtant', 'pour'], ['car'], 'Grund → <b>parce que</b>'],
  ['Les baskets B ne sont pas chères, ___ je les prends.', 'donc', ['parce que', 'pourtant', 'pour'], ['alors', 'c’est pourquoi'], 'Folge → <b>donc</b>'],
  ['Sami met des chaussures imperméables ___ avoir les pieds au sec.', 'pour', ['donc', 'parce que', 'pourtant'], [], 'Ziel + Infinitiv → <b>pour</b>'],
  ['La veste A est légère. ___, elle n’est pas très chaude.', 'Par contre', ['Donc', 'Parce que', 'Pour'], ['Mais'], 'Gegensatz → <b>par contre</b>'],
  ['J’ai acheté le modèle A ___ il n’était pas cher.', 'parce qu’', ['parce que', 'donc', 'pourtant'], ['car'], 'Grund → <b>parce que</b>, vor Vokal <b>parce qu’</b>'],
];
// [Satz, Lösung, falsche Optionen, Erklärung]
const GRACE = [
  ['___ la capuche, je n’ai pas froid aux oreilles.', 'Grâce à', ['À cause de', 'Grâce au', 'À cause du'], 'positiv + la → <b>grâce à</b>'],
  ['___ froid, je mets deux pulls.', 'À cause du', ['Grâce au', 'À cause de le', 'Grâce à le'], 'negativ + le → <b>à cause du</b> (de + le = du)'],
  ['___ la pluie, j’ai les pieds mouillés.', 'À cause de', ['Grâce à', 'À cause du', 'Grâce au'], 'negativ + la → <b>à cause de</b>'],
  ['___ la garantie, je peux échanger la veste.', 'Grâce à', ['À cause de', 'Grâce au', 'À cause du'], 'positiv + la → <b>grâce à</b>'],
  ['___ prix, je ne prends pas les chaussures en cuir.', 'À cause du', ['Grâce au', 'À cause de le', 'Grâce à le'], 'negativ + le → <b>à cause du</b>'],
  ['___ soldes, la veste coûte seulement 65 €.', 'Grâce aux', ['À cause des', 'Grâce à les', 'À cause de les'], 'positiv + les → <b>grâce aux</b> (à + les = aux)'],
  ['___ bonnet, je n’ai pas froid aux oreilles.', 'Grâce au', ['À cause du', 'Grâce à le', 'À cause de le'], 'positiv + le → <b>grâce au</b> (à + le = au)'],
  ['___ planning, on ne se dispute plus à la maison.', 'Grâce au', ['À cause du', 'Grâce à le', 'À cause de le'], 'positiv + le → <b>grâce au</b>'],
  ['___ son mal de dos, Mme Dubois ne porte pas les chaises.', 'À cause de', ['Grâce à', 'À cause du', 'Grâce au'], 'negativ → <b>à cause de</b>'],
  ['___ écrans, on dort moins bien.', 'À cause des', ['Grâce aux', 'À cause de les', 'Grâce à les'], 'negativ + les → <b>à cause des</b> (de + les = des)'],
  ['___ échauffement, on se blesse moins.', 'Grâce à l’', ['À cause de l’', 'Grâce au', 'Grâce à le'], 'positiv + l’ → <b>grâce à l’</b>'],
];
// [Satz, Lösung, falsche Optionen, weitere richtige Lösungen]
const AVIS = [
  ['___ d’un garçon qui trouve un robot.', 'Ça parle', ['Ça parle de', 'C’est parle', 'Ça parler'], [], 'Ça parle de … = Es geht um …'],
  ['___, c’est l’humour.', 'Ce qui m’a plu', ['Ce que m’a plu', 'Qui m’a plu', 'Ce qui m’a plaît'], [], 'Was mir gefallen hat: <b>Ce qui m’a plu</b>, c’est …'],
  ['___, la fin est un peu triste.', 'À mon avis', ['Pour mon avis', 'Dans mon avis', 'À mon avi'], ['Selon moi', 'Pour moi'], 'Meiner Meinung nach = <b>À mon avis</b>'],
  ['Je ___ que c’était trop long.', 'trouve', ['trouve de', 'trouves', 'suis trouvé'], ['pense', 'crois'], 'Ich finde, dass … = <b>Je trouve que</b> …'],
  ['Je ___ ce film à toute la famille.', 'conseille', ['conseil', 'conseilles', 'conseiller'], ['recommande'], 'empfehlen = <b>conseiller</b> → je conseille'],
  ['J’ai trouvé ___ génial !', 'ça', ['sa', 'ce', 'il'], [], '<b>ça</b> = das (sa = sein/ihr)'],
  ['Tu ___ ! Le film n’est pas si long.', 'exagères', ['exagère', 'exagérez', 'exagérer'], [], 'tu → <b>tu exagères</b> (du übertreibst)'],
  ['Je suis d’accord avec toi : tu as ___.', 'raison', ['droit', 'raisons', 'raisonne'], [], 'Du hast recht = <b>Tu as raison</b>'],
];
const E5 = {
  id: 'achat', t: 'Acheter malin', sy: '👕', farbe: '#b48cff', ex: 'Ex. 5', punkte: 8,
  imTest: [C.vet, C.lien, C.grace, C.avis],
  regeln: [
    { t: 'Kleidung beschreiben: en, à, de', kurz: '<b>en</b> + Material (en laine) · <b>à</b> + Detail (à capuche) · <b>de</b> + wofür (de ski)',
      html: () => lead('Mit drei kleinen Wörtern beschreibst du ein Kleidungsstück genau:') +
        tabelle(['', 'fragt nach', 'Beispiele'], [['<b>en</b>', 'Material: woraus?', F('un pull <b>en</b> laine · un sac <b>en</b> cuir')], ['<b>à</b>', 'Detail: mit was?', F('une veste <b>à</b> capuche · des chaussures <b>à</b> lacets')], ['<b>de</b>', 'Zweck: wofür?', F('une veste <b>de</b> ski · des bottes <b>de</b> pluie')]]) +
        trick('Frag dich: <b>Woraus</b> ist es? → en. <b>Was hat es</b>? → à. <b>Wofür</b> ist es? → de. (Beim Material hört man auch „un pull <i>de</i> laine“ – im Test schreibst du <b>en</b>.)') +
        soTest(C.vet[0], C.vet[1], 'Une veste ' + L + ' capuche.', 'Une veste <b>à</b> capuche.'),
      aufgaben: ['vetement', 'vetement'] },
    { t: 'Ideen verbinden: Grund, Folge, Ziel, Gegensatz', kurz: 'Grund: <b>parce que</b> · Folge: <b>donc</b> · Ziel: <b>pour</b> + Inf. · Gegensatz: <b>par contre, pourtant, mais</b>',
      html: () => lead('Wenn du einen Kauf begründest, verbindest du deine Ideen:') +
        tabelle(['', 'Wörter', 'Beispiel'], [['Grund (warum?)', '<b>parce que</b> · car', F('Je prends le modèle C <b>parce qu’</b>il est chaud.')], ['Folge (also)', '<b>donc</b> · alors', F('Il pleut, <b>donc</b> je mets ma veste.')],
          ['Ziel (um zu)', '<b>pour</b> + Infinitiv', F('J’achète des baskets <b>pour</b> courir.')], ['Gegensatz', '<b>par contre</b> · <b>pourtant</b> · mais', F('Elles sont solides. <b>Par contre</b>, elles sont chères.')]]) +
        achtung('Vor einem Vokal: <b>parce qu’</b>il, <b>parce qu’</b>elle.') +
        soTest(C.lien[0], C.lien[1], 'Il pleut, ' + L + ' je mets ma veste de pluie.', 'Il pleut, <b>donc</b> je mets ma veste de pluie.'),
      aufgaben: ['lien', 'lien'] },
    { t: 'grâce à oder à cause de?', kurz: '<b>grâce à</b> = dank (positiv) · <b>à cause de</b> = wegen (negativ) · grâce <b>au</b>, grâce <b>aux</b> · à cause <b>du</b>, à cause <b>des</b>',
      html: () => lead('Beide nennen einen Grund – aber: <b>grâce à</b> für etwas <b>Gutes</b>, <b>à cause de</b> für etwas <b>Schlechtes</b>. Danach kommt ein <b>Nomen</b>.') +
        tabelle(['', 'grâce à (+)', 'à cause de (–)'], [['+ le', 'grâce <b>au</b> bonnet', 'à cause <b>du</b> froid'], ['+ la', 'grâce <b>à la</b> capuche', 'à cause <b>de la</b> pluie'], ['+ l’', 'grâce <b>à l’</b>échauffement', 'à cause <b>de l’</b>orage'], ['+ les', 'grâce <b>aux</b> soldes', 'à cause <b>des</b> écrans']]) +
        FR(['<b>Grâce à</b> la capuche, je n’ai pas froid.', '<b>À cause de</b> la pluie, j’ai froid.']) +
        achtung('Nie „à le“, „de le“, „à les“, „de les“: <b>au, du, aux, des</b>.'),
      aufgaben: ['grace', 'grace'] },
    { t: 'Seine Meinung sagen', kurz: '<b>Ça parle de</b> … · <b>Ce qui m’a plu, c’est</b> … · <b>À mon avis</b>, … · <b>Je trouve que</b> … · <b>Je le conseille à</b> … · <b>Tu as raison.</b>',
      html: () => lead('Nach einem Film, einem Theaterstück oder einem Kauf sagst du, was du denkst:') +
        FR(['<b>Ça parle d’</b>un garçon qui trouve un robot.', '<b>Ce qui m’a plu, c’est</b> l’humour.', '<b>À mon avis</b>, la fin est un peu triste.', '<b>Je trouve que</b> c’était trop long.', '<b>Je le conseille à</b> toute la famille.']) +
        lead('Reagieren:') + FR(['<b>Je suis d’accord avec toi.</b> · <b>Tu as raison.</b>', '<b>Je ne suis pas d’accord.</b> · <b>Tu exagères !</b>']) +
        achtung('Nicht „<s>pour</s> mon avis“, sondern <b>à</b> mon avis. Nicht „tu as <s>droit</s>“, sondern <b>tu as raison</b>.'),
      aufgaben: ['avis', 'avis'] },
  ],
  karten: {
    vetement: { t: 'en laine, à capuche, de ski', gen: (b) => {
      const [s, r] = zufall(VET), warum = VET_WAS[r] + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, [], warum, { optionen: r === 'en' ? ['à', 'en', 'avec'] : ['à', 'de', 'en'], consigne: C.vet });
      return TL('Ergänze <b>à, de</b> oder <b>en</b>.', s, r === 'en' ? ['en', 'de'] : r, warum, { consigne: C.vet });
    } },
    lien: { t: 'parce que, donc, pour, pourtant', gen: (b) => {
      const [s, r, falsch, auch, grund] = zufall(LIEN), warum = grund + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, falsch, warum, { consigne: C.lien });
      return TL('Ergänze das passende Bindewort.', s, [r, ...auch], warum, { consigne: C.lien });
    } },
    grace: { t: 'grâce à oder à cause de?', gen: (b) => {
      const [s, r, falsch, grund] = zufall(GRACE), warum = grund + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, falsch, warum, { consigne: C.grace });
      return TL('Ergänze <b>grâce à</b> oder <b>à cause de</b> (mit au, du, aux, des …).', s, r, warum, { consigne: C.grace });
    } },
    avis: { t: 'Meinung sagen', gen: (b) => {
      const [s, r, falsch, auch, grund] = zufall(AVIS), warum = grund + ': ' + zeig(s, r);
      if (b < 2) return WL('', s, r, falsch, warum, { consigne: C.avis });
      return TL('Ergänze den Ausdruck.', s, [r, ...auch], warum, { consigne: C.avis });
    } },
  },
  test: () => [['vetement', 1], ['vetement', 1], ['lien', 1], ['lien', 1], ['grace', 1], ['grace', 1], ['avis', 1], ['avis', 1]],
};

// ---------- Etappe 6: Texte inconnu ----------
const TEXTE = [
  { titel: 'Le planning de la famille', text: 'Bonjour ! Je m’appelle Nele et j’ai treize ans. Chez nous, avant, on se disputait souvent à cause du ménage. Mon petit frère Ben ne rangeait jamais sa chambre et Maman faisait tout toute seule. Un samedi, elle s’est mise en colère : « Ça suffit ! » Alors, nous avons fait un planning. Il est sur le frigo. Maintenant, je mets la table et je fais la vaisselle le lundi et le jeudi. Ben sort la poubelle. Papa fait les courses le samedi. Le dimanche, on range tous ensemble pendant une heure, en écoutant de la musique. Après, on mange une pizza !',
    rf: [['Avant, la famille se disputait à cause du ménage.', true], ['Ben rangeait toujours sa chambre.', false], ['Le planning est sur le frigo.', true], ['Nele fait la vaisselle le mardi.', false], ['Papa fait les courses le samedi.', true], ['Le dimanche, on range pendant deux heures.', false]],
    info: [['Qu’est-ce que Ben fait ?', 'Il sort la poubelle.', ['Il fait la vaisselle.', 'Il fait les courses.', 'Il met la table.'], ['Il sort la poubelle', 'sortir la poubelle', 'la poubelle', 'Ben sort la poubelle', 'sort la poubelle']],
      ['Qu’est-ce que la famille fait le dimanche ?', 'Elle range ensemble pendant une heure.', ['Elle va au cinéma.', 'Elle fait les courses.', 'Elle dort toute la journée.'], ['Ils rangent ensemble', 'Ils rangent tous ensemble', 'Elle range ensemble', 'On range tous ensemble', 'Ils rangent pendant une heure', 'ranger ensemble', 'Ils rangent']],
      ['Qu’est-ce qu’ils mangent après ?', 'Une pizza.', ['Des crêpes.', 'Des lasagnes.', 'Une salade.'], ['une pizza', 'pizza', 'Ils mangent une pizza', 'de la pizza']]] },
  { titel: 'Chez le médecin', text: 'Lundi matin, Noah ne se sent pas bien. Il a mal à la tête et mal à la gorge. Il a aussi de la fièvre : 38,5 degrés. Sa mère appelle le cabinet du docteur Weber. À dix heures, ils vont chez le médecin. Le docteur regarde la gorge de Noah. « C’est une angine, dit-il. Il faut que tu restes au lit pendant trois jours. Bois beaucoup d’eau ! » Noah est triste : samedi, il a un match de foot. « Si tu te reposes bien, tu pourras peut-être jouer », dit le docteur en souriant.',
    rf: [['Noah a mal au ventre.', false], ['Noah a de la fièvre.', true], ['Ils vont chez le médecin à dix heures.', true], ['Noah doit rester au lit pendant une semaine.', false], ['Samedi, Noah a un match de foot.', true], ['Le docteur est en colère.', false]],
    info: [['Où est-ce que Noah a mal ?', 'À la tête et à la gorge.', ['Au dos et aux pieds.', 'Au ventre.', 'Aux oreilles.'], ['à la tête et à la gorge', 'la tête et la gorge', 'Il a mal à la tête et à la gorge', 'tête et gorge']],
      ['Combien de jours est-ce que Noah doit rester au lit ?', 'Trois jours.', ['Un jour.', 'Une semaine.', 'Deux jours.'], ['trois jours', '3 jours', 'trois', '3', 'pendant trois jours', 'Il doit rester au lit pendant trois jours']],
      ['Qu’est-ce que Noah doit boire ?', 'Beaucoup d’eau.', ['Du soda.', 'Du lait chaud.', 'Du jus d’orange.'], ['beaucoup d’eau', 'de l’eau', 'eau', 'Il doit boire beaucoup d’eau']]] },
  { titel: 'Classe de neige : la liste', text: 'Chers élèves, du lundi 3 au vendredi 7 février, la classe 7P2 part en classe de neige. À la montagne, il fait très froid : parfois moins quinze degrés ! Voici la liste des vêtements : une veste de ski chaude et imperméable, un pantalon de ski, deux pulls en laine, un bonnet, des gants et des chaussures de montagne à lacets. N’oubliez pas les lunettes de soleil ! Vous n’avez pas besoin d’apporter de skis : on les loue sur place. Le séjour coûte 320 euros. Si vous avez des questions, appelez le secrétariat. Mme Sabli',
    rf: [['La classe de neige dure cinq jours.', true], ['À la montagne, il fait chaud.', false], ['Il faut une veste imperméable.', true], ['Les élèves doivent apporter leurs skis.', false], ['Il faut deux pulls en coton.', false], ['Il ne faut pas oublier les lunettes de soleil.', true]],
    info: [['Quelles chaussures faut-il ?', 'Des chaussures de montagne à lacets.', ['Des baskets en tissu.', 'Des bottes de pluie.', 'Des chaussures à talons.'], ['des chaussures de montagne', 'des chaussures de montagne à lacets', 'chaussures de montagne', 'Il faut des chaussures de montagne']],
      ['Combien coûte le séjour ?', '320 euros.', ['230 euros.', '65 euros.', '32 euros.'], ['320 euros', '320 €', '320', 'trois cent vingt euros', 'Il coûte 320 euros']],
      ['Qui faut-il appeler si on a des questions ?', 'Le secrétariat.', ['Le médecin.', 'Le prof de sport.', 'La voisine.'], ['le secrétariat', 'secrétariat', 'Il faut appeler le secrétariat', 'On appelle le secrétariat']]] },
  { titel: 'Bien dormir, c’est important !', text: 'Les jeunes de 12 à 16 ans ont besoin de neuf heures de sommeil par nuit. Pourtant, beaucoup d’ados dorment seulement sept heures. Pourquoi ? À cause des écrans ! Le soir, on regarde des séries ou on joue sur son portable, donc on s’endort tard. Les conseils du docteur Lenz : arrête les écrans une heure avant de dormir. Lis un livre ou écoute de la musique calme. Ne bois pas de soda le soir. Et fais du sport pendant la journée : en bougeant, on dort mieux la nuit !',
    rf: [['Les jeunes ont besoin de neuf heures de sommeil.', true], ['Beaucoup d’ados dorment dix heures.', false], ['Les écrans sont un problème.', true], ['Le docteur conseille de boire du soda le soir.', false], ['Il faut arrêter les écrans une heure avant de dormir.', true], ['Le sport aide à mieux dormir.', true]],
    info: [['Combien d’heures dorment beaucoup d’ados ?', 'Sept heures.', ['Neuf heures.', 'Cinq heures.', 'Douze heures.'], ['sept heures', '7 heures', 'sept', '7', '7 h', 'seulement sept heures']],
      ['Pourquoi est-ce que les ados s’endorment tard ?', 'À cause des écrans.', ['À cause du sport.', 'À cause de l’école.', 'À cause de la musique.'], ['à cause des écrans', 'les écrans', 'des écrans', 'écrans', 'parce qu’ils regardent des écrans']],
      ['Qu’est-ce qu’on peut faire avant de dormir ?', 'Lire un livre ou écouter de la musique calme.', ['Jouer sur son portable.', 'Boire du soda.', 'Regarder une série.'], ['lire un livre', 'lire', 'écouter de la musique', 'écouter de la musique calme', 'lire un livre ou écouter de la musique', 'On peut lire un livre']]] },
  { titel: 'Message de Chloé', text: 'Salut Mamie ! Je suis désolée pour dimanche. Je me suis énervée et je suis sortie sans dire un mot. Ce n’était pas gentil. En fait, mon amie Léa était très triste : elle venait de se disputer avec sa meilleure amie. Je voulais l’aider. La prochaine fois, je t’explique tout de suite, promis ! Est-ce que tu pourrais me donner ta recette de lasagnes ? Je voudrais les préparer pour Papa samedi. Gros bisous, Chloé',
    rf: [['Chloé écrit à sa grand-mère.', true], ['Chloé est sortie en disant au revoir.', false], ['Léa était triste.', true], ['Léa s’est disputée avec Chloé.', false], ['Chloé demande une recette.', true], ['Chloé veut préparer des crêpes.', false]],
    info: [['Pourquoi est-ce que Chloé s’excuse ?', 'Elle est sortie sans dire un mot.', ['Elle a cassé une assiette.', 'Elle est arrivée en retard.', 'Elle n’a pas mangé les lasagnes.'], ['Elle est sortie sans dire un mot', 'elle est sortie sans rien dire', 'Elle s’est énervée', 'Elle s’est énervée et elle est sortie sans dire un mot', 'parce qu’elle est sortie sans dire un mot', 'sortie sans dire un mot']],
      ['Pourquoi est-ce que Léa était triste ?', 'Elle venait de se disputer avec sa meilleure amie.', ['Elle était malade.', 'Elle avait perdu son portable.', 'Elle avait une mauvaise note.'], ['Elle s’est disputée avec sa meilleure amie', 'Elle venait de se disputer avec sa meilleure amie', 'une dispute avec sa meilleure amie', 'parce qu’elle s’est disputée avec sa meilleure amie', 'Elle s’est disputée avec son amie']],
      ['Pour qui est-ce que Chloé veut préparer des lasagnes ?', 'Pour son père.', ['Pour sa grand-mère.', 'Pour Léa.', 'Pour son frère.'], ['pour son père', 'son père', 'Papa', 'pour Papa', 'pour son papa', 'Elle veut les préparer pour son père']]] },
];
// Drei Aufgaben hintereinander zum selben Text – wie im Test (ein Text, mehrere Fragen)
let leseZ = ganz(0, 14);
const leseText = () => TEXTE[Math.floor(leseZ++ / 3) % TEXTE.length];
const kasten = (tx) => textKasten(tx.titel, esc(tx.text));
const E6 = {
  id: 'lesen', t: 'Texte inconnu', sy: '🔎', farbe: '#ff9f6b', ex: 'Ex. 6', punkte: 10,
  imTest: [C.rf, C.info],
  regeln: [
    { t: 'Erst die Aufgabe, dann der Text', kurz: 'Lies zuerst den Satz oder die Frage. Dann suchst du im Text <b>genau die Stelle</b>, die dazu passt.',
      html: () => lead('Du musst nicht jedes Wort verstehen. So gehst du vor:') +
        regeln(['① Lies den <b>Satz</b> oder die <b>Frage</b>.', '② Such im Text das <b>Schlüsselwort</b> (Name, Zahl, Tag, Ort).', '③ Lies den Satz im Text <b>genau</b> – und vergleiche.']) +
        kasten(TEXTE[0]) + soTest(C.rf[0], C.rf[1], '« Ben rangeait toujours sa chambre. »', '<b>faux</b> – im Text steht: Ben ne rangeait <b>jamais</b> sa chambre.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Vrai ou faux: auf kleine Wörter achten', kurz: 'Achte auf <b>Zahlen, Tage, Personen</b> und auf <b>ne … pas / ne … jamais</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders:') +
        regeln(['Text: « le lundi et le <b>jeudi</b> » – Satz: « le <b>mardi</b> » → faux', 'Text: « ne rangeait <b>jamais</b> » – Satz: « rangeait <b>toujours</b> » → faux', 'Text: « pendant <b>une heure</b> » – Satz: « pendant <b>deux heures</b> » → faux']) +
        tabelle(['Wort', 'heißt'], [['toujours ↔ jamais', 'immer ↔ nie'], ['avant ↔ maintenant', 'früher ↔ jetzt'], ['seulement', 'nur'], ['ne … plus', 'nicht mehr']]) +
        trick('Ein Satz ist nur <b>vrai</b>, wenn <b>alles</b> stimmt.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Qui ?</b> Person · <b>Où ?</b> Ort · <b>Quand ?</b> Zeit · <b>Combien ?</b> Zahl · <b>Pourquoi ?</b> Grund (parce que, à cause de) · <b>Qu’est-ce que … ?</b> was',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst. Eine kurze Antwort reicht – die Wörter findest du im Text.') +
        tabelle(['Fragewort', 'heißt', 'Antwort'], [['Qui ?', 'wer?', 'eine Person: Ben, sa mère …'], ['Où ?', 'wo? wohin?', 'ein Ort: chez le médecin …'], ['Quand ?', 'wann?', 'eine Zeit: le samedi, à dix heures …'], ['Combien ?', 'wie viel?', 'eine Zahl: trois jours, 320 euros …'], ['Pourquoi ?', 'warum?', 'ein Grund: parce que … / à cause de …'], ['Qu’est-ce que … ?', 'was?', 'eine Sache oder Tätigkeit']]) +
        soTest(C.info[0], C.info[1], 'Qu’est-ce que Ben fait ?', 'Il sort la poubelle.'),
      aufgaben: ['info', 'info'] },
  ],
  karten: {
    rf: { t: 'Vrai ou faux ?', gen: () => { const tx = leseText(), [s, ok] = zufall(tx.rf); return W('« ' + esc(s) + ' »', ok ? 'vrai' : 'faux', [], 'Lies im Text nach: Der Satz ist <b>' + (ok ? 'vrai' : 'faux') + '</b>.', { text: kasten(tx), optionen: ['vrai', 'faux'], consigne: C.rf }); } },
    info: { t: 'Questions sur le texte', gen: (b) => {
      const tx = leseText(), [f, r, falsch, ls] = zufall(tx.info), warum = 'Im Text steht es: <b>' + esc(r) + '</b>';
      if (b < 2) return W('<b>' + esc(f) + '</b>', r, falsch, warum, { text: kasten(tx), consigne: C.info });
      return T('<b>' + esc(f) + '</b>', [r, ...ls], warum, { text: kasten(tx), breit: true, aehnlich: 0.8, muster: r, consigne: C.info });
    } },
  },
  test: () => [['rf', 1], ['rf', 1], ['rf', 1], ['info', 2], ['rf', 1], ['rf', 1], ['rf', 1], ['info', 2]],
};

// ---------- Etappe 7: Mon texte – eine Nachricht, um einen Streit in der Familie zu klären ----------
const E7 = {
  id: 'texte', t: 'Mon texte : régler une dispute', sy: '✍️', farbe: '#2fd3a0', ex: 'Ex. 7', punkte: 8,
  imTest: [['Écris un message à ton frère ou à ta sœur (inventé) pour régler une dispute. Écris huit phrases.', 'Schreib deinem Bruder oder deiner Schwester (ausgedacht) eine Nachricht, um einen Streit zu klären. Schreib acht Sätze.']],
  regeln: [{ t: 'So baust du deine Nachricht', kurz: '',
    html: () => lead('Im Test schreibst du eine Nachricht nach einem Streit in der Familie (eine ausgedachte Familie). Hier baust du sie <b>einmal</b> – dann lernst du sie, bis sie sitzt.') +
      textKasten('Beispiel: Lina écrit à son frère Lio', 'Salut Lio, je t’écris parce que je veux trouver une solution. Pardon, je me suis énervée samedi. À mon avis, le problème, c’est que tu ne fais jamais la vaisselle. Quand tu ne m’aides pas, je suis en colère. Il faut qu’on fasse un planning. Est-ce que tu pourrais sortir la poubelle le mardi ? Moi, je mets la table tous les soirs. En travaillant ensemble, on va plus vite ! Bisous, Lina') + ' ' + hoerKnopf('Salut Lio, je t’écris parce que je veux trouver une solution. Pardon, je me suis énervée samedi. À mon avis, le problème, c’est que tu ne fais jamais la vaisselle. Quand tu ne m’aides pas, je suis en colère. Il faut qu’on fasse un planning. Est-ce que tu pourrais sortir la poubelle le mardi ? Moi, je mets la table tous les soirs. En travaillant ensemble, on va plus vite !') +
      regeln(['Zeig deine Gefühle – aber <b>ruhig</b>: Quand tu …, je suis en colère / triste.', 'Benutze, was du gelernt hast: <b>il faut que</b> + Subjonctif · <b>tu pourrais</b> … ? · <b>en</b> + -ant.', 'Jeder Satz beginnt mit einem <b>Großbuchstaben</b> und endet mit einem <b>Punkt</b> oder <b>?</b>.']) +
      achtung('Mädchen schreiben: je me suis énervé<b>e</b>, je suis désolé<b>e</b>. Die Familie darf ausgedacht sein – du musst nichts über deine echte Familie erzählen.') }],
  schreiben: {
    consigne: ['Écris ta phrase pour régler la dispute.', 'Schreib deinen Satz, um den Streit zu klären.'],
    merken: ['Je t’écris parce que … · Pardon, je me suis énervé(e). · À mon avis, le problème, c’est que …', 'Quand tu …, je suis … · Il faut que tu fasses / ranges … · Est-ce que tu pourrais … ?', 'Moi, je … · En travaillant ensemble, on va plus vite.'],
    felder: [
      { id: 'pourquoi', frage: 'Warum schreibst du?', vor: 'Je t’écris parce que', beispiele: ['je veux trouver une solution', 'nous nous sommes disputés samedi', 'je ne veux plus me disputer avec toi'], muss: 'parce|écris|ecris' },
      { id: 'pardon', frage: 'Entschuldige dich.', vor: 'Pardon,', beispiele: ['je me suis énervé hier', 'je me suis énervée hier', 'j’ai crié trop fort'], muss: 'pardon|désolé|desole|excuse' },
      { id: 'probleme', frage: 'Was ist das Problem?', vor: 'À mon avis, le problème, c’est que', beispiele: ['tu ne fais jamais la vaisselle', 'je fais tout le ménage', 'tu prends toujours la salle de bain le matin'], muss: 'avis|problème|probleme|trouve' },
      { id: 'sentiment', frage: 'Wie fühlst du dich dann?', vor: 'Quand tu', beispiele: ['ne m’aides pas, je suis en colère', 'ne ranges pas ta chambre, je suis triste', 'cries, je me sens mal'], muss: 'quand|suis|sens' },
      { id: 'faut', frage: 'Was muss sich ändern? (il faut que …)', vor: 'Il faut que', beispiele: ['tu ranges ta chambre le samedi', 'tu fasses la vaisselle le lundi', 'chacun fasse sa part'], muss: 'faut' },
      { id: 'service', frage: 'Bitte höflich um etwas.', vor: 'Est-ce que tu pourrais', nach: ' ?', beispiele: ['sortir la poubelle le mardi', 'faire la vaisselle le lundi', 'ranger le salon avec moi'], muss: 'pourrais|pourriez|peux' },
      { id: 'moi', frage: 'Was machst du selbst?', vor: 'Moi, je', beispiele: ['mets la table tous les soirs', 'fais les courses le samedi', 'passe l’aspirateur le dimanche'], muss: 'moi|je' },
      { id: 'ensemble', frage: 'Wie endest du? (en + -ant)', vor: 'En travaillant ensemble,', beispiele: ['on va plus vite', 'on a plus de temps pour jouer', 'tout le monde est content'], muss: 'ensemble|en ' },
    ],
  },
};

export default {
  code: 'TEST-FR8', fach: 'fr', nr: 8, titel: 'Famille et santé', thema: 'Vie en famille, colère et désaccord, demander un service, le corps, manger, vêtements, donner son avis', a1: '#b8392f', a2: '#ff8a7a', sprache: 'fr',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Quelle partie du test est déjà plus facile ? – Welcher Teil des Tests geht schon leichter?', 'Qu’est-ce que tu révises demain ? – Was übst du morgen noch – und wie?'],
  belohnung: ['Hoodie „En forme“', { art: 'oben', sy: '🤸', wert: '#b8392f' }],
};
