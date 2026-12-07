// Prüfungs-Training Français · Module 7 « Voyages et émotions » (A2.2: voyages, transports, bagages, personnalité et caractère, sentiments)
// Inhalte: Modulheft tools/hefte/inhalt/franzoesisch-m7.mjs – conditionnel (souhaits, politesse, conseils), si + imparfait → conditionnel,
// durée (pendant, depuis, il y a, du … au), transports, comparatif, bagages, place des adjectifs, beau / nouveau / vieux, caractère,
// c’est / il est, émotions, parce que, qui / que / où, discours rapporté, pronoms COD / COI. 7 Etappen = 7 Teile des Tests, zusammen 60 Punkte.
// Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben. Erklärungen auf Deutsch, alles Getestete auf Französisch.
// Personen, Angebote, Preise und Texte: ausgedacht.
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
const voll = (s, r) => s.replace('___', r).replace('’ ', '’');
const fett = (s, r) => esc(s).replace('___', '<b>' + esc(r) + '</b>').replace('’</b> ', '’</b>');
const vokal = (w) => /^[aeiouyéèêâîôh]/i.test(w);
const U = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<u>$1</u>');        // [Wort] → unterstrichen
// Französische Beispielzeilen mit 🔊 (Tags werden für die Stimme entfernt)
const bsp = (zeilen) => regeln(zeilen.map((z) => z + ' ' + hoerKnopf(z)));
const H = (z) => z + ' ' + hoerKnopf(z);
// Beispiel mit 🔊 und deutscher Bedeutung · Schritte „So gehst du vor“
const bspDe = (paare) => regeln(paare.map(([f, d]) => f + ' ' + hoerKnopf(f) + (d ? ' <span class="pf-leise">= ' + d + '</span>' : '')));
const schritte = (zeilen, titel = 'So gehst du vor:') => '<p><b>' + titel + '</b></p><ol class="pf-schritte">' + zeilen.map((z) => '<li>' + z + '</li>').join('') + '</ol>';
const de = (z) => '<br><small>= ' + z + '</small>';
const PERS = { je: 'je', tu: 'tu', il: 'il / elle / on', nous: 'nous', vous: 'vous', ils: 'ils / elles' };

// ---------- Etappe 1: Le conditionnel ----------
const END_C = { je: 'ais', tu: 'ais', il: 'ait', nous: 'ions', vous: 'iez', ils: 'aient' };
const END_F = { je: 'ai', tu: 'as', il: 'a', nous: 'ons', vous: 'ez', ils: 'ont' };
const ANDERE = { je: ['il', 'ils'], tu: ['il', 'ils'], il: ['ils', 'nous'], nous: ['ils', 'vous'], vous: ['nous', 'ils'], ils: ['il', 'nous'] };
// Konditional: feste Sätze – Bedingung (si + Imparfait) und Folge passen inhaltlich zusammen
// [Satz, Grundform, Stamm (wie im Futur), falscher Stamm oder null, Person]
const COND = [
  ['Si j’étais riche, j’___ au Canada.', 'aller', 'ir', 'aller', 'je'], ['Si j’étais riche, j’___ une grande maison avec un jardin.', 'avoir', 'aur', 'avoir', 'je'],
  ['Si je n’avais pas d’école, je ___ en vacances tout le temps.', 'être', 'ser', null, 'je'], ['Si tu aimais la mer, tu ___ en voilier.', 'voyager', 'voyager', null, 'tu'],
  ['Si tu parlais japonais, tu ___ les mangas en japonais.', 'lire', 'lir', 'lirer', 'tu'], ['Si on gagnait un voyage, on ___ le Japon.', 'visiter', 'visiter', null, 'il'],
  ['Si ma sœur avait une année libre, elle ___ en Australie.', 'partir', 'partir', null, 'il'], ['Si mon frère gagnait un concours, il ___ une nouvelle guitare.', 'acheter', 'achèter', 'achetr', 'il'],
  ['S’il faisait beau, on ___ un pique-nique au parc.', 'faire', 'fer', 'fair', 'il'], ['Si nous avions un bateau, nous ___ le tour du monde.', 'faire', 'fer', 'fair', 'nous'],
  ['Si nous avions un avion, nous ___ voyager partout.', 'pouvoir', 'pourr', 'pouvoir', 'nous'], ['Si vous aviez le temps, vous ___ à Vianden avec la classe ?', 'venir', 'viendr', 'venir', 'vous'],
  ['Si vous étiez riches, vous ___ le Japon ?', 'visiter', 'visiter', null, 'vous'], ['Si mes parents avaient des vacances, ils ___ le train de nuit pour Rome.', 'prendre', 'prendr', 'prender', 'ils'],
  ['S’il faisait beau, mes amies ___ à la plage.', 'aller', 'ir', 'aller', 'ils'], ['Si mes cousins venaient chez nous, ils ___ dans ma chambre.', 'dormir', 'dormir', null, 'ils'],
];
const POLI = [
  ['Donnez-moi un plan !', 'Pourriez-vous me donner un plan ?', ['Pourrais-vous me donner un plan ?', 'Pourriez-vous me donnez un plan ?', 'Pourriez-vous donner moi un plan ?']],
  ['Je veux savoir l’heure d’ouverture.', 'J’aimerais savoir l’heure d’ouverture.', ['Je aimerais savoir l’heure d’ouverture.', 'J’aimerait savoir l’heure d’ouverture.', 'J’aimerais sais l’heure d’ouverture.']],
  ['Vous avez une brochure ?', 'Auriez-vous une brochure ?', ['Aurais-vous une brochure ?', 'Avoiriez-vous une brochure ?', 'Auraient-vous une brochure ?']],
  ['Je veux des renseignements sur le château.', 'Je voudrais des renseignements sur le château.', ['Je voulerais des renseignements sur le château.', 'Je voudrait des renseignements sur le château.', 'Je vouderais des renseignements sur le château.']],
  ['Envoyez-nous les horaires !', 'Pourriez-vous nous envoyer les horaires ?', ['Pourriez-vous nous envoyez les horaires ?', 'Pourrais-vous nous envoyer les horaires ?', 'Pourriez-vous envoyer nous les horaires ?']],
  ['Dites-moi où est la gare !', 'Pourriez-vous me dire où est la gare ?', ['Pourriez-vous me dites où est la gare ?', 'Pourrais-vous me dire où est la gare ?', 'Pourriez-vous dire moi où est la gare ?']],
  ['Je veux une chambre pour deux nuits.', 'Je voudrais une chambre pour deux nuits.', ['Je voudrait une chambre pour deux nuits.', 'Je voulerais une chambre pour deux nuits.', 'Je vouderais une chambre pour deux nuits.']],
  ['Aidez-moi !', 'Pourriez-vous m’aider ?', ['Pourriez-vous me aider ?', 'Pourrais-vous m’aider ?', 'Pourriez-vous m’aidez ?']],
];
// [Problem, Rat, falsche, Bausteine]
const CONS = [
  ['« Je suis très stressée avant les examens. »', 'Tu devrais faire un planning.', ['Tu devrait faire un planning.', 'Tu devrais fais un planning.', 'Tu devrai faire un planning.'], ['tu devrais', 'faire un planning']],
  ['« Je regarde mon portable trois heures par jour. »', 'Il vaut mieux arrêter les écrans le soir.', ['Il vaut mieux arrête les écrans le soir.', 'Il vaut mieux de arrêter les écrans le soir.', 'Il faut mieux arrêter les écrans le soir.'], ['il vaut mieux', 'arrêter les écrans le soir']],
  ['« Ma meilleure amie ne me parle plus. »', 'Je te conseille de lui parler.', ['Je te conseille à lui parler.', 'Je te conseille lui parler.', 'Je conseille te de lui parler.'], ['je te conseille de', 'lui parler']],
  ['« Je suis nouveau et je me sens seul. »', 'Si j’étais toi, je ferais du sport dans un club.', ['Si je serais toi, je ferais du sport dans un club.', 'Si j’étais toi, je ferai du sport dans un club.', 'Si j’étais toi, je fais du sport dans un club.'], ['si j’étais toi', 'je ferais du sport dans un club']],
  ['« J’ai peur de demander de l’aide. »', 'N’hésite pas à demander de l’aide.', ['N’hésite pas de demander de l’aide.', 'N’hésites pas à demander de l’aide.', 'N’hésite pas à demandé de l’aide.'], ['n’hésite pas à', 'demander de l’aide']],
  ['« Je dors seulement six heures par nuit. »', 'Tu devrais dormir plus.', ['Tu devrait dormir plus.', 'Tu devrais dors plus.', 'Tu devrai dormir plus.'], ['tu devrais', 'dormir plus']],
  ['« Je pars en randonnée avec une valise. »', 'Il vaut mieux prendre un sac à dos.', ['Il vaut mieux prends un sac à dos.', 'Il faut mieux prendre un sac à dos.', 'Il vaut mieux de prendre un sac à dos.'], ['il vaut mieux', 'prendre un sac à dos']],
  ['« Je perds toujours mes affaires en voyage. »', 'Je te conseille de mettre ton nom sur tes affaires.', ['Je te conseille à mettre ton nom sur tes affaires.', 'Je te conseille mettre ton nom sur tes affaires.', 'Je te conseille de mets ton nom sur tes affaires.'], ['je te conseille de', 'mettre ton nom sur tes affaires']],
  ['« J’ai de mauvaises notes en maths. »', 'Si j’étais toi, je parlerais à la professeure.', ['Si je serais toi, je parlerais à la professeure.', 'Si j’étais toi, je parlerai à la professeure.', 'Si j’étais toi, je parle à la professeure.'], ['si j’étais toi', 'je parlerais à la professeure']],
];
const woerter = (s) => s.replace(/[.!?]$/, '').split(' ');
const fremdWort = (r, fs) => { const rw = woerter(r); for (const f of fs) { const x = woerter(f).find((w) => !rw.includes(w)); if (x) return x; } return null; };
// [Satz, Grundform, richtig, falsche, Teil]
const SIIMP = [
  ['Si j’avais un avion, j’___ en Australie.', 'aller', 'irais', ['irai', 'allerais', 'vais'], 'haupt'],
  ['Si nous avions le temps, nous ___ du vélo.', 'faire', 'ferions', ['ferons', 'fairions', 'faisons'], 'haupt'],
  ['Si tu venais, ce ___ super !', 'être', 'serait', ['sera', 'serais', 'serai'], 'haupt'],
  ['S’il gagnait, il ___ une guitare.', 'acheter', 'achèterait', ['achètera', 'achète', 'achèteraient'], 'haupt'],
  ['Si j’___ un chien, je le promènerais.', 'avoir', 'avais', ['aurais', 'ai', 'aurai'], 'si'],
  ['Si elle ___ directrice, elle changerait les horaires.', 'être', 'était', ['serait', 'est', 'sera'], 'si'],
  ['Si nous ___ voler, nous irions partout.', 'pouvoir', 'pouvions', ['pourrions', 'pouvons', 'pourrons'], 'si'],
  ['Si j’étais invisible, j’___ partout.', 'entrer', 'entrerais', ['entrerai', 'entre', 'entrerait'], 'haupt'],
  ['Si tu ___ un voyage, où irais-tu ?', 'gagner', 'gagnais', ['gagnerais', 'gagnes', 'gagneras'], 'si'],
  ['Si j’avais des ailes, je ___.', 'voler', 'volerais', ['volerai', 'vole', 'volerait'], 'haupt'],
  ['Si Finn avait beaucoup d’argent, il ___ le tour du monde.', 'faire', 'ferait', ['fera', 'fait', 'ferais'], 'haupt'],
  ['Si Sami ___ parler japonais, il lirait des mangas.', 'pouvoir', 'pouvait', ['pourrait', 'peut', 'pourra'], 'si'],
];
const C_COND = ['Mets les verbes au conditionnel.', 'Setz die Verben ins Konditional.'];
const C_POLI = ['Pose la question de façon polie.', 'Stell die Frage höflich (mit dem Konditional).'];
const C_CONS = ['Donne un conseil.', 'Gib einen Rat.'];
const C_SI = ['Complète : si + imparfait → conditionnel.', 'Ergänze: si + Imparfait → Konditional.'];
const E1 = {
  id: 'conditionnel', t: 'Le conditionnel', sy: '💭', farbe: '#b48cff', ex: 'Ex. 1', punkte: 10,
  imTest: [C_COND, C_POLI, C_CONS, C_SI],
  regeln: [
    { t: 'Das Konditional bilden', kurz: 'Futur-Stamm + Imparfait-Endungen: je parler<b>ais</b>, j’<b>ir</b>ais, je <b>fer</b>ais, je <b>ser</b>ais, j’<b>aur</b>ais, je <b>pourr</b>ais, je <b>voudr</b>ais',
      html: () => lead('Mit dem <b>Konditional</b> sagst du, was du <b>gern</b> tun <b>würdest</b>.') +
        schritte(['<b>Stamm wie im Futur:</b> die Grundform (Infinitiv): parler-, partir-, prendr- (-re: e weg) – oder besonderer Stamm (ir-, fer-, ser-, aur-, pourr-, viendr-, achèter-).', '<b>Endung wie im Imparfait:</b> je <b>-ais</b> · tu <b>-ais</b> · il <b>-ait</b> · nous <b>-ions</b> · vous <b>-iez</b> · ils <b>-aient</b>.']) +
        tabelle(['', 'parler', 'aller (ir-)', 'faire (fer-)', 'être (ser-)'], [['je / j’', 'parler<b>ais</b>', 'ir<b>ais</b>', 'fer<b>ais</b>', 'ser<b>ais</b>'], ['tu', 'parler<b>ais</b>', 'ir<b>ais</b>', 'fer<b>ais</b>', 'ser<b>ais</b>'], ['il / elle / on', 'parler<b>ait</b>', 'ir<b>ait</b>', 'fer<b>ait</b>', 'ser<b>ait</b>'],
          ['nous', 'parler<b>ions</b>', 'ir<b>ions</b>', 'fer<b>ions</b>', 'ser<b>ions</b>'], ['vous', 'parler<b>iez</b>', 'ir<b>iez</b>', 'fer<b>iez</b>', 'ser<b>iez</b>'], ['ils / elles', 'parler<b>aient</b>', 'ir<b>aient</b>', 'fer<b>aient</b>', 'ser<b>aient</b>']]) +
        regeln(['Weitere Stämme wie im Futur: avoir → <b>aur</b>- · pouvoir → <b>pourr</b>- · vouloir → <b>voudr</b>- · venir → <b>viendr</b>- · devoir → <b>devr</b>- · acheter → <b>achèter</b>-']) +
        bspDe([['Si j’avais de l’argent, j’<b>irais</b> au Japon.', 'Wenn ich Geld hätte, würde ich nach Japan fahren.'], ['Ce <b>serait</b> l’aventure !', 'Das wäre ein Abenteuer!']]) +
        achtung('Futur oder Konditional? je parler<b>ai</b> (ich werde sprechen) – je parler<b>ais</b> (ich würde sprechen). Das <b>s</b> macht den Unterschied!') +
        soTest(C_COND[0], C_COND[1], 'Si j’étais riche, j’' + L + ' au Canada. <small>(aller)</small>', 'Si j’étais riche, j’<b>irais</b> au Canada.'),
      aufgaben: ['cond', 'cond'] },
    { t: 'Höflich bitten und wünschen', kurz: '<b>J’aimerais</b> … · <b>Je voudrais</b> … · <b>On pourrait</b> … · <b>Ce serait</b> … · <b>Pourriez-vous</b> … ? · <b>Auriez-vous</b> … ?',
      html: () => lead('Das Konditional ist <b>höflich</b>. Damit äußerst du Wünsche und fragst freundlich – zum Beispiel im Office de tourisme.') +
        schritte(['<b>Je veux</b> → <b>Je voudrais</b> oder <b>J’aimerais</b>.', '<b>Befehl</b> (Donnez-moi …) → <b>Pourriez-vous</b> + me + Verb in der Grundform: Pourriez-vous me donn<b>er</b> … ?', '<b>Vous avez …?</b> → <b>Auriez-vous</b> … ?']) +
        tabelle(['direkt', 'höflich'], [['Je veux des renseignements.', H('<b>Je voudrais</b> des renseignements.') + de('Ich hätte gern Auskünfte.')], ['Donnez-moi un plan !', H('<b>Pourriez-vous</b> me donner un plan ?') + de('Könnten Sie mir einen Plan geben?')], ['Vous avez une brochure ?', H('<b>Auriez-vous</b> une brochure ?') + de('Hätten Sie eine Broschüre?')]]) +
        achtung('Nach <b>pourriez-vous</b> kommt die <b>Grundform</b>: Pourriez-vous me donn<b>er</b> … (nicht „donnez“). Und: <b>j’</b>aimerais – nie „je aimerais“.') +
        soTest(C_POLI[0], C_POLI[1], 'Donnez-moi un plan !', '<b>Pourriez-vous</b> me donner un plan, s’il vous plaît ?'),
      aufgaben: ['poli', 'poli'] },
    { t: 'Ratschläge geben', kurz: '<b>Tu devrais</b> … · <b>Il vaut mieux</b> … · <b>Je te conseille de</b> … · <b>Si j’étais toi, je</b> + Konditional · <b>N’hésite pas à</b> … – immer + Grundform',
      html: () => lead('Jemand hat ein Problem? So gibst du einen Rat.') +
        schritte(['<b>Ausdruck wählen</b> aus der Tabelle.', 'Danach das Verb in der <b>Grundform</b>: Tu devrais <b>faire</b> …', 'Nur bei <b>Si j’étais toi</b> kommt danach <b>je</b> + Konditional: je <b>ferais</b> …']) +
        tabelle(['Ausdruck', 'Beispiel'], [['Tu devrais … (du solltest)', H('<b>Tu devrais</b> faire un planning.') + de('Du solltest einen Plan machen.')], ['Il vaut mieux … (es ist besser)', H('<b>Il vaut mieux</b> arrêter les écrans le soir.') + de('Es ist besser, abends keine Bildschirme zu benutzen.')], ['Je te conseille de … (ich rate dir)', H('<b>Je te conseille de</b> lui parler.')],
          ['Si j’étais toi, je … (wenn ich du wäre)', H('<b>Si j’étais toi, je ferais</b> du sport.')], ['N’hésite pas à … (zögere nicht)', H('<b>N’hésite pas à</b> demander de l’aide.')]]) +
        achtung('Kleine Wörter: conseiller <b>de</b>, hésiter <b>à</b>, il vaut mieux <b>ohne</b> de. Und: Il <b>vaut</b> mieux – nicht „il faut mieux“.') +
        soTest(C_CONS[0], C_CONS[1], '« Je suis très stressée avant les examens. »', '<b>Tu devrais</b> faire un planning.'),
      aufgaben: ['conseil', 'conseil'] },
    { t: 'si + Imparfait → Konditional', kurz: '<b>Si</b> + Imparfait, … Konditional: <b>Si</b> j’<b>avais</b> de l’argent, je <b>ferais</b> le tour du monde. – Nach <b>si</b> nie Konditional!',
      html: () => lead('Wenn du dir etwas <b>vorstellst</b>, das (noch) nicht wahr ist, brauchst du zwei Zeiten.') +
        schritte(['<b>Wo ist die Lücke?</b> Im Teil mit <b>si</b> → <b>Imparfait</b> (si j’av<b>ais</b>).', 'Im <b>anderen</b> Teil → <b>Konditional</b> (je fer<b>ais</b>).']) +
        tabelle(['si + Imparfait', 'Konditional'], [[H('<b>Si</b> j’<b>avais</b> des ailes,') + de('Wenn ich Flügel hätte,'), H('je <b>volerais</b>.') + de('würde ich fliegen.')], [H('<b>Si</b> j’<b>étais</b> invisible,') + de('Wenn ich unsichtbar wäre,'), H('j’<b>irais</b> partout.') + de('würde ich überall hingehen.')]]) +
        regeln(['Vorstellung: <b>Si</b> j’<b>avais</b> le temps, je <b>viendrais</b>. (si + Imparfait → Konditional)', 'Wirklich möglich: <b>Si</b> j’<b>ai</b> le temps, je <b>viendrai</b>. (si + Präsens → Futur)']) +
        achtung('Nach <b>si</b> steht <b>nie</b> das Konditional: si j’<s>aurais</s> → si j’<b>avais</b> · si j’<s>serais</s> → si j’<b>étais</b>.') +
        soTest(C_SI[0], C_SI[1], 'Si j’' + L + ' un chien, je le promènerais. <small>(avoir)</small>', 'Si j’<b>avais</b> un chien, je le promènerais.'),
      aufgaben: ['siImp', 'siImp'] },
  ],
  karten: {
    cond: { t: 'Konditional: irais, ferais …', gen: (b) => {
      const [satz, inf, st, falsch, p] = zufall(COND), r = st + END_C[p], apo = /j’___/.test(satz);
      const warum = 'Stamm wie im Futur <b>' + st + '-</b> + Imparfait-Endung für ' + PERS[p] + ' <b>-' + END_C[p] + '</b>: ' + fett(satz, r);
      const f = [st + END_F[p], ...ANDERE[p].map((q) => st + END_C[q])].concat(falsch ? [falsch + END_C[p]] : []);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + inf + ')</small>', r, f, warum, { consigne: C_COND, hoerNach: voll(satz, r) });
      return TL('Setz <b>' + inf + '</b> ins Konditional.', satz, [r].concat(apo ? ['j’' + r] : []), warum, { consigne: C_COND, hoerNach: voll(satz, r) });
    } },
    poli: { t: 'Höflich fragen', gen: (b) => {
      const [d, r, f] = zufall(POLI), frage = 'Sag es höflich: <i>« ' + esc(d) + ' »</i>', warum = 'Höflich mit dem Konditional: <b>' + esc(r) + '</b>';
      if (b < 2) return W(frage, r, f, warum, { consigne: C_POLI, hoerNach: r });
      const alt = /\?$/.test(r) ? [r.replace(' ?', ', s’il vous plaît ?')] : [r.replace(/\.$/, ', s’il vous plaît.')];
      const tausch = /^J’aimerais/.test(r) ? r.replace('J’aimerais', 'Je voudrais') : /^Je voudrais/.test(r) ? r.replace('Je voudrais', 'J’aimerais') : null;
      if (tausch) alt.push(tausch, tausch.replace(/\.$/, ', s’il vous plaît.'));
      return T(frage, [r, ...alt], warum, { breit: true, aehnlich: 0.92, muster: r, consigne: C_POLI, hoerNach: r });
    } },
    conseil: { t: 'Ratschläge: tu devrais …', gen: (b) => {
      const [prob, r, f, teile2] = zufall(CONS), frage = prob + '<br><small>Welcher Rat ist richtig?</small>', warum = 'Nach dem Ausdruck kommt eine Grundform: <b>' + esc(r) + '</b>';
      if (b === 0) return W(esc(prob) + '<br><small>Welcher Rat ist richtig geschrieben?</small>', r, f, warum, { consigne: C_CONS, hoerNach: r });
      if (b === 1) {
        const w = woerter(r), x = fremdWort(r, f);
        return { typ: 'kacheln', frage: esc(prob) + '<br><small>Bau den Rat. Eine Kachel bleibt übrig.</small>', kacheln: mischen(x ? [...w, x] : w), folge: w, loesungen: [w.join(' ')], warum, consigne: C_CONS, hoerNach: r };
      }
      return T(esc(prob) + '<br>Schreib den Rat mit <b>' + esc(teile2[0]) + '</b> + <b>' + esc(teile2[1]) + '</b>.', [r, r.replace(/\.$/, '')], warum, { breit: true, aehnlich: 0.92, muster: r, consigne: C_CONS, hoerNach: r });
    } },
    siImp: { t: 'si + Imparfait → Konditional', gen: (b) => {
      const [satz, inf, r, f, teil] = zufall(SIIMP), warum = (teil === 'si' ? 'Nach <b>si</b> steht das <b>Imparfait</b>' : 'Nach si + Imparfait kommt das <b>Konditional</b>') + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + inf + ')</small>', r, f, warum, { consigne: C_SI, hoerNach: voll(satz, r) });
      return TL('Ergänze <b>' + inf + '</b> (si + Imparfait → Konditional).', satz, r, warum, { consigne: C_SI, hoerNach: voll(satz, r) });
    } },
  },
  test: () => [['cond', 1], ['cond', 1], ['cond', 1], ['poli', 1], ['poli', 1], ['conseil', 1], ['conseil', 1], ['siImp', 1], ['siImp', 1], ['siImp', 1]],
  spiel: { t: 'Konditional-Blitz', sy: '💭', was: 'irais oder irai? Pourriez-vous oder Pourrais-vous? Tipp schnell die richtige Form.', karten: ['cond', 'siImp', 'poli'] },
};

// ---------- Etappe 2: En voyage ----------
const DUREE = [
  ['Nous resterons à Vianden ___ deux jours.', 'pendant'], ['J’habite au Luxembourg ___ 2019.', 'depuis'], ['J’ai acheté ma valise ___ deux ans.', 'il y a'],
  ['Inspire ___ quatre secondes, puis expire.', 'pendant'], ['Je connais mon correspondant ___ trois ans.', 'depuis'], ['J’ai reçu ta lettre ___ trois jours.', 'il y a'],
  ['Léna est triste ___ lundi.', 'depuis'], ['Finn partirait ___ un an avec ses amis.', 'pendant'], ['Victor Hugo a habité à Vianden ___ plus de 150 ans.', 'il y a'],
];
const DUREE_W = { pendant: '<b>pendant</b> = wie lange etwas dauert (während, lang)', depuis: '<b>depuis</b> = seit – es dauert bis heute an (mit Präsens)', 'il y a': '<b>il y a</b> = vor – ein abgeschlossenes Ereignis (mit Passé composé)' };
// [Satz, richtig, falsche, Hinweis]
const DATES = [
  ['Le voyage de classe a lieu ___.', 'du 4 au 6 mai', ['de 4 à 6 mai', 'du 4 à 6 mai', 'depuis 4 au 6 mai'], 'vom 4. bis 6. Mai'],
  ['Le château est ouvert ___.', 'de 10 h à 18 h', ['du 10 h au 18 h', 'de 10 h au 18 h', 'depuis 10 h à 18 h'], 'von 10 bis 18 Uhr'],
  ['Le télésiège fonctionne ___.', 'd’avril à octobre', ['de avril à octobre', 'du avril au octobre', 'd’avril au octobre'], 'von April bis Oktober'],
  ['La soirée a lieu ___.', 'de 19 h à 22 h', ['du 19 h au 22 h', 'de 19 h au 22 h', 'depuis 19 h à 22 h'], 'von 19 bis 22 Uhr'],
  ['Les grandes vacances durent ___.', 'du 15 juillet au 15 septembre', ['de 15 juillet à 15 septembre', 'du 15 juillet à 15 septembre', 'depuis 15 juillet au 15 septembre'], 'vom 15. Juli bis 15. September'],
  ['L’auberge de jeunesse est fermée ___.', 'de novembre à mars', ['du novembre au mars', 'de novembre au mars', 'depuis novembre à mars'], 'von November bis März'],
];
const TRANSPORT = [['Nous allons à Bruxelles ___ train.', 'en'], ['Je vais à l’école ___ vélo.', 'à'], ['La classe part à Vianden ___ bus.', 'en'], ['Le château est tout près : on y va ___ pied.', 'à'],
  ['Pour aller au Japon, Amira voyagerait ___ avion.', 'en'], ['Mon père va au travail ___ voiture.', 'en'], ['Finn ferait le tour du monde ___ bateau.', 'en'], ['Dans les Ardennes, on peut faire une randonnée ___ cheval.', 'à']];
const ORTE = [['Bruxelles', 'en train'], ['Strasbourg', 'en bus'], ['Vianden', 'en bus'], ['Trèves', 'en train'], ['Metz', 'en train'], ['Liège', 'en bus']];
const BAGAGE = [
  ['Pour boire pendant la randonnée, je prends ___.', 'une gourde', 'Trinkflasche'], ['Pour dormir à l’auberge de jeunesse, il faut ___.', 'un sac de couchage', 'Schlafsack'],
  ['Le soir, dans la forêt, il fait noir : prends ___.', 'une lampe de poche', 'Taschenlampe'], ['Ma brosse à dents et mon dentifrice sont dans ___.', 'une trousse de toilette', 'Kulturbeutel'],
  ['Pour marcher, c’est plus pratique de prendre ___ qu’une valise.', 'un sac à dos', 'Rucksack'], ['S’il pleut, mets ___.', 'un imperméable', 'Regenjacke'],
];
const C_DUREE = ['Complète avec pendant, depuis ou il y a.', 'Ergänze: pendant (während), depuis (seit) oder il y a (vor).'];
const C_DATES = ['Complète avec du … au ou de … à.', 'Ergänze die Zeitangabe mit du … au oder de … à.'];
const C_TRANS = ['Complète avec en ou à.', 'Ergänze: en oder à.'];
const C_COMP = ['Regarde les offres et compare : plus, moins ou aussi.', 'Schau dir die Angebote an und vergleiche: plus, moins oder aussi.'];
const C_BAG = ['Qu’est-ce qu’il faut mettre dans le sac ?', 'Was muss in die Tasche?'];
const E2 = {
  id: 'voyage', t: 'En voyage', sy: '🧳', farbe: '#5ec8ff', ex: 'Ex. 2', punkte: 8,
  imTest: [C_DUREE, C_DATES, C_COMP, C_BAG],
  regeln: [
    { t: 'Die Dauer: pendant, depuis, il y a', kurz: '<b>pendant</b> deux jours (Dauer) · <b>depuis</b> 2019 (seit, bis heute) · <b>il y a</b> un an (vor)',
      html: () => lead('Mit diesen Wörtern sagst du, <b>wann</b> und <b>wie lange</b> etwas ist.') +
        schritte(['<b>Dauert es noch bis heute?</b> (j’habite, je connais, elle est) → <b>depuis</b> = seit.', '<b>Ist es vorbei?</b> (j’ai acheté, j’ai reçu) → <b>il y a</b> = vor.', '<b>Wie lange dauert es?</b> (deux jours, quatre secondes) → <b>pendant</b> = … lang.']) +
        tabelle(['Wort', 'Bedeutung', 'Beispiel'], [['pendant', 'während, … lang', H('Nous resterons à Vianden <b>pendant</b> deux jours.')], ['depuis', 'seit (dauert noch an)', H('J’habite au Luxembourg <b>depuis</b> 2019.')], ['il y a', 'vor (ist vorbei)', H('J’ai acheté ma valise <b>il y a</b> deux ans.')]]) +
        achtung('<b>il y a</b> + Zeit heißt „vor“, nicht „es gibt“: il y a deux ans = vor zwei Jahren.') +
        soTest(C_DUREE[0], C_DUREE[1], 'J’habite au Luxembourg ' + L + ' 2019.', 'J’habite au Luxembourg <b>depuis</b> 2019.'),
      aufgaben: ['duree', 'duree'] },
    { t: 'Von … bis: du … au, de … à', kurz: '<b>du</b> 4 <b>au</b> 6 mai (Datum) · <b>de</b> 10 h <b>à</b> 18 h (Uhrzeit) · <b>de</b> novembre <b>à</b> mars · <b>d’</b>avril à octobre',
      html: () => lead('Für „von … bis“ gibt es zwei Formen.') +
        schritte(['<b>Ein Datum mit Zahl</b> (le 4 mai, le 15 juillet) → <b>du</b> … <b>au</b>.', '<b>Uhrzeit oder Monat ohne Zahl</b> → <b>de</b> … <b>à</b>. Vor einem Vokal: <b>d’</b>avril.']) +
        tabelle(['', 'Beispiel', 'Deutsch'], [['Datum', H('<b>du</b> 4 <b>au</b> 6 mai'), 'vom 4. bis 6. Mai'], ['Uhrzeit', H('<b>de</b> 10 h <b>à</b> 18 h'), 'von 10 bis 18 Uhr'], ['Monat', H('<b>de</b> novembre <b>à</b> mars'), 'von November bis März'], ['Monat mit Vokal', H('<b>d’</b>avril <b>à</b> octobre'), 'von April bis Oktober']]) +
        achtung('Nicht „de 4 à 6 mai“: Bei einem Datum mit Zahl steht immer <b>du … au</b> (le 4 → du 4).') +
        soTest(C_DATES[0], C_DATES[1], 'Le château est ouvert ' + L + '. <small>(von 10 bis 18 Uhr)</small>', 'Le château est ouvert <b>de 10 h à 18 h</b>.'),
      aufgaben: ['dates', 'dates'] },
    { t: 'Verkehrsmittel: en oder à?', kurz: '<b>en</b> train · <b>en</b> bus · <b>en</b> avion · <b>en</b> voiture · <b>en</b> bateau – aber <b>à</b> pied · <b>à</b> vélo · <b>à</b> cheval',
      html: () => lead('Fährst du <b>in</b> etwas drin, sagst du <b>en</b>. Sitzt du <b>auf</b> etwas oder gehst du zu Fuß, sagst du <b>à</b>.') +
        schritte(['<b>Stell es dir vor:</b> Sitzt du drin (mit Dach)? → <b>en</b>.', '<b>Sitzt du drauf oder gehst du?</b> → <b>à</b>.']) +
        tabelle(['en (drin)', 'à (drauf / zu Fuß)'], [[H('<b>en</b> train'), H('<b>à</b> pied')], [H('<b>en</b> bus'), H('<b>à</b> vélo')], [H('<b>en</b> avion'), H('<b>à</b> cheval')], [H('<b>en</b> voiture · <b>en</b> bateau'), '']]) +
        bspDe([['Nous allons à Bruxelles en train.', 'Wir fahren mit dem Zug nach Brüssel.'], ['On y va à pied.', 'Wir gehen zu Fuß hin.']]) +
        achtung('Zu Fuß heißt immer <b>à pied</b> – nie „en pied“.') +
        soTest(C_TRANS[0], C_TRANS[1], 'Nous allons à Bruxelles ' + L + ' train.', 'Nous allons à Bruxelles <b>en</b> train.'),
      aufgaben: ['transport', 'transport'] },
    { t: 'Angebote vergleichen', kurz: '<b>plus</b> … <b>que</b> (mehr als) · <b>moins</b> … <b>que</b> (weniger als) · <b>aussi</b> … <b>que</b> (genauso … wie) · <b>le plus</b> / <b>le moins</b> cher',
      html: () => lead('So vergleichst du zwei Reiseangebote. Schau in die Tabelle.') +
        tabelle(['', 'Bruxelles', 'Strasbourg', 'Vianden'], [['durée', '2 jours', '3 jours', '2 jours'], ['transport', 'en train', 'en bus', 'en bus'], ['prix', '120 €', '180 €', '70 €']]) +
        schritte(['<b>Zahlen</b> der beiden Orte in der Tabelle suchen (Preis oder Tage).', 'Der <b>erste</b> Ort im Satz hat mehr → <b>plus</b> · weniger → <b>moins</b> · gleich viel → <b>aussi</b>.', 'Bei <b>le … cher</b>: höchster Preis → le <b>plus</b> cher · niedrigster → le <b>moins</b> cher.']) +
        bspDe([['Vianden est <b>moins</b> cher <b>que</b> Strasbourg.', 'Vianden ist billiger als Straßburg.'], ['Strasbourg, c’est <b>le plus</b> cher.', 'Straßburg ist am teuersten.']]) +
        achtung('<b>cher</b> heißt teuer. „moins cher“ = billiger. Lies den Satz bis zum Ende: Welcher Ort steht <b>vor</b> que?') +
        soTest(C_COMP[0], C_COMP[1], 'Vianden est ' + L + ' cher que Strasbourg.', 'Vianden est <b>moins</b> cher que Strasbourg.'),
      aufgaben: ['comparer', 'comparer'] },
    { t: 'Der Koffer: Reisewörter', kurz: 'la valise · le sac à dos · le sac de couchage · la lampe de poche · la gourde · la trousse de toilette · l’imperméable · l’auberge de jeunesse',
      html: () => lead('Diese Wörter brauchst du für jede Reise. Lern sie <b>mit</b> un / une.') +
        tabelle(['Französisch', 'Deutsch'], [['une valise', 'ein Koffer'], ['un sac à dos', 'ein Rucksack'], ['un sac de couchage', 'ein Schlafsack'], ['une lampe de poche', 'eine Taschenlampe'], ['une gourde', 'eine Trinkflasche'], ['une trousse de toilette', 'ein Kulturbeutel'], ['un imperméable', 'eine Regenjacke'],
          ['une auberge de jeunesse', 'eine Jugendherberge']]) +
        schritte(['<b>Lies den Satz:</b> Wofür braucht man es? trinken → gourde · dormir → sac de couchage · il pleut → imperméable · il fait noir → lampe de poche.', '<b>Mit un / une</b> schreiben.']) +
        achtung('Das Geschlecht ist anders als auf Deutsch: <b>die</b> Regenjacke = <b>un</b> imperméable · <b>der</b> Kulturbeutel = <b>une</b> trousse de toilette.') +
        soTest(C_BAG[0], C_BAG[1], 'S’il pleut, mets ' + L + '.', 'S’il pleut, mets <b>un imperméable</b>.'),
      aufgaben: ['bagage', 'bagage'] },
  ],
  karten: {
    duree: { t: 'pendant, depuis, il y a', gen: (b) => {
      const [satz, r] = zufall(DUREE), warum = DUREE_W[r] + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [], warum, { optionen: ['pendant', 'depuis', 'il y a'], consigne: C_DUREE, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>pendant, depuis</b> oder <b>il y a</b>.', satz, r, warum, { consigne: C_DUREE, hoerNach: voll(satz, r) });
    } },
    dates: { t: 'du … au, de … à', gen: (b) => {
      const [satz, r, f, de] = zufall(DATES), warum = (/^du /.test(r) ? 'Daten mit Zahl: <b>du</b> … <b>au</b>' : 'Uhrzeiten und Monate: <b>de</b> … <b>à</b> (vor Vokal d’)') + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + de + ')</small>', r, f, warum, { consigne: C_DATES, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>' + de + '</b>', satz, [r, r.replace(/ h/g, 'h')], warum, { consigne: C_DATES, hoerNach: voll(satz, r) });
    } },
    transport: { t: 'en train, à pied', gen: (b) => {
      const [satz, r] = zufall(TRANSPORT), warum = (r === 'en' ? 'Du sitzt <b>drin</b> → <b>en</b>' : 'zu Fuß, auf dem Rad oder Pferd → <b>à</b>') + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [], warum, { optionen: ['en', 'à', 'au'], consigne: C_TRANS, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>en</b> oder <b>à</b>.', satz, r, warum, { consigne: C_TRANS, hoerNach: voll(satz, r) });
    } },
    comparer: { t: 'plus, moins, aussi', gen: (b) => {
      const o = mischen(ORTE).slice(0, 3), preise = mischen([60, 70, 90, 120, 150, 180, 210]).slice(0, 3), tage = o.map(() => zufall([2, 3]));
      const bild = tabelle(['', ...o.map((x) => x[0])], [['durée', ...tage.map((t) => t + ' jours')], ['transport', ...o.map((x) => x[1])], ['prix', ...preise.map((p) => p + ' €')]]);
      const art = zufall(['prix', 'prix', 'duree', 'super']), [i, j] = mischen([0, 1, 2]);
      let satz, r, erkl;
      if (art === 'prix') { satz = 'Le voyage à ' + o[i][0] + ' est ___ cher que le voyage à ' + o[j][0] + '.'; r = preise[i] > preise[j] ? 'plus' : 'moins'; erkl = preise[i] + ' € ' + (r === 'plus' ? '&gt;' : '&lt;') + ' ' + preise[j] + ' €'; }
      else if (art === 'duree') { satz = 'Le séjour à ' + o[i][0] + ' est ___ long que le séjour à ' + o[j][0] + '.'; r = tage[i] > tage[j] ? 'plus' : tage[i] < tage[j] ? 'moins' : 'aussi'; erkl = tage[i] + ' jours – ' + tage[j] + ' jours'; }
      else { const max = preise.indexOf(Math.max(...preise)), min = preise.indexOf(Math.min(...preise)), k = zufall([max, min]); satz = 'Le voyage à ' + o[k][0] + ' est le ___ cher.'; r = k === max ? 'plus' : 'moins'; erkl = preise[k] + ' € ist der ' + (r === 'plus' ? 'höchste' : 'niedrigste') + ' Preis'; }
      const warum = erkl + ' → <b>' + r + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [], warum, { optionen: ['plus', 'moins', 'aussi'], bild, consigne: C_COMP, hoerNach: voll(satz, r) });
      return TL('Schau in die Tabelle. Ergänze: <b>plus, moins</b> oder <b>aussi</b>.', satz, r, warum, { bild, consigne: C_COMP, hoerNach: voll(satz, r) });
    } },
    bagage: { t: 'Im Koffer', gen: (b) => {
      const [satz, r, de] = zufall(BAGAGE), warum = de + ' = <b>' + r + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, BAGAGE.map((x) => x[1]), warum, { consigne: C_BAG, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>' + de + '</b> (mit un / une).', satz, r, warum, { consigne: C_BAG, hoerNach: voll(satz, r) });
    } },
  },
  test: () => [['duree', 1], ['duree', 1], ['dates', 1], ['transport', 1], ['comparer', 1], ['comparer', 1], ['bagage', 1], ['bagage', 1]],
  spiel: { t: 'Reise-Blitz', sy: '🧳', was: 'pendant, depuis oder il y a? en oder à? Tipp schnell die richtige Antwort.', karten: ['duree', 'transport', 'bagage'] },
};

// ---------- Etappe 3: Décrire : adjectifs et caractère ----------
// [Artikel, Adjektiv davor, Nomen, Adjektiv danach]
const PLACE = [['un', 'grand', 'sac', 'noir'], ['une', 'petite', 'gourde', 'bleue'], ['de', 'vieilles', 'baskets', 'blanches'], ['une', 'jolie', 'valise', 'rouge'], ['un', 'nouveau', 'pull', 'chaud'],
  ['une', 'grande', 'chambre', 'calme'], ['une', 'petite', 'poche', 'rouge'], ['un', 'vieux', 'pull', 'gris'], ['un', 'bon', 'hôtel', 'confortable'], ['une', 'jeune', 'guide', 'sympa']];
const FAM = { beau: ['beau', 'bel', 'belle', 'beaux'], nouveau: ['nouveau', 'nouvel', 'nouvelle', 'nouveaux'], vieux: ['vieux', 'vieil', 'vieille', 'vieilles'] };
// [Satz, Familie, richtig, Erklärung]
const BEAU = [
  ['C’est un ___ hôtel.', 'beau', 'bel', 'männlich vor Vokal (hôtel) → bel'], ['J’ai une ___ valise.', 'nouveau', 'nouvelle', 'weiblich → nouvelle'],
  ['Il a un ___ appareil photo.', 'nouveau', 'nouvel', 'männlich vor Vokal (appareil) → nouvel'], ['Quelle ___ vue !', 'beau', 'belle', 'weiblich → belle'],
  ['C’est un ___ voyage.', 'beau', 'beau', 'männlich vor Konsonant → beau'], ['Hugo est un ___ ami de Tom.', 'vieux', 'vieil', 'männlich vor Vokal (ami) → vieil'],
  ['Ma grand-mère a une ___ valise rouge.', 'vieux', 'vieille', 'weiblich → vieille'], ['Tom porte son ___ pull gris.', 'vieux', 'vieux', 'männlich vor Konsonant → vieux'],
  ['Nous avons un ___ correspondant.', 'nouveau', 'nouveau', 'männlich vor Konsonant → nouveau'], ['Vianden est une ___ petite ville.', 'beau', 'belle', 'weiblich → belle'],
  ['C’est un ___ arbre.', 'beau', 'bel', 'männlich vor Vokal (arbre) → bel'], ['J’ai de ___ souvenirs de Vianden.', 'beau', 'beaux', 'männlich, Plural → beaux'],
];
const FEM7 = { bavard: 'bavarde', généreux: 'généreuse', sérieux: 'sérieuse', têtu: 'têtue', jaloux: 'jalouse', drôle: 'drôle', patient: 'patiente', calme: 'calme' };
const DE7 = { bavard: 'gesprächig', généreux: 'großzügig', sérieux: 'ernsthaft', têtu: 'stur', jaloux: 'eifersüchtig', drôle: 'lustig', patient: 'geduldig', calme: 'ruhig' };
const CAR7 = [['Clara est très ___.', 'bavard', 'f'], ['Ma sœur est ___ : elle partage tout.', 'généreux', 'f'], ['Malik est ___ et patient.', 'sérieux', 'm'], ['Mia est un peu ___.', 'têtu', 'f'],
  ['Elle n’est pas du tout ___.', 'jaloux', 'f'], ['Mes amies sont très ___.', 'drôle', 'fpl'], ['Ma correspondante est ___ : elle attend toujours.', 'patient', 'f'], ['Mes frères sont ___.', 'généreux', 'mpl'],
  ['Inès est une fille ___.', 'sérieux', 'f'], ['Léa et Chloé sont ___.', 'bavard', 'fpl'], ['Hugo est ___ et un peu timide.', 'calme', 'm'], ['Mes cousins sont ___.', 'jaloux', 'mpl']];
const cForm = (a, g) => (g === 'm' ? a : g === 'mpl' ? (/x$/.test(a) ? a : a + 's') : g === 'f' ? FEM7[a] : FEM7[a] + 's');
const C_W = { m: 'männlich, Singular', f: 'weiblich', mpl: 'männlich, Plural', fpl: 'weiblich, Plural' };
// [Satz, richtig, Optionen]
const CEST = [
  ['___ Clara.', 'C’est', ['C’est', 'Elle est', 'Il est', 'Ce sont']], ['Clara ? ___ drôle et généreuse.', 'Elle est', ['Elle est', 'C’est', 'Il est', 'Elles sont']],
  ['___ un garçon calme.', 'C’est', ['C’est', 'Il est', 'Elle est', 'Ce sont']], ['Malik ? ___ sérieux et patient.', 'Il est', ['Il est', 'C’est', 'Elle est', 'Ils sont']],
  ['___ quelqu’un de généreux.', 'C’est', ['C’est', 'Il est', 'Elle est', 'Ce sont']], ['___ mes amis de Lyon.', 'Ce sont', ['Ce sont', 'Il est', 'Elle est']],
  ['Mes amis ? ___ sympas.', 'Ils sont', ['Ils sont', 'Ce sont', 'Il est', 'C’est']], ['Hugo ? ___ un correspondant idéal !', 'C’est', ['C’est', 'Il est', 'Elle est', 'Ce sont']],
  ['Mia ? ___ un peu têtue.', 'Elle est', ['Elle est', 'C’est', 'Il est', 'Elles sont']], ['Qui est-ce ? – ___ ma correspondante.', 'C’est', ['C’est', 'Il est', 'Ce sont']],
  ['Clara et Inès ? ___ bavardes.', 'Elles sont', ['Elles sont', 'Ce sont', 'Elle est', 'C’est']], ['Ta correspondante ? ___ une fille très dynamique.', 'C’est', ['C’est', 'Elle est', 'Il est', 'Ce sont']],
];
const C_PLACE = ['Écris le groupe de mots dans le bon ordre.', 'Schreib die Wörter in der richtigen Reihenfolge.'];
const C_BEAU = ['Complète avec beau, bel, belle, nouveau, nouvel, nouvelle, vieux, vieil ou vieille.', 'Ergänze die richtige Form von beau, nouveau oder vieux.'];
const C_CAR = ['Accorde l’adjectif.', 'Gleiche das Adjektiv an.'];
const C_CEST = ['Complète avec c’est, ce sont ou il / elle est, ils / elles sont.', 'Ergänze: c’est / ce sont oder il est / elle est / ils sont / elles sont.'];
const E3 = {
  id: 'adjectifs', t: 'Décrire : adjectifs et caractère', sy: '👤', farbe: '#ff8a8a', ex: 'Ex. 3', punkte: 8,
  imTest: [C_PLACE, C_BEAU, C_CAR, C_CEST],
  regeln: [
    { t: 'Wo steht das Adjektiv?', kurz: 'Meist <b>nach</b> dem Nomen: un sac <b>noir</b> · kurze, häufige <b>davor</b>: <b>grand, petit, beau, joli, bon, jeune, vieux, nouveau</b> → un <b>grand</b> sac <b>noir</b>',
      html: () => lead('Im Französischen stehen die meisten Adjektive <b>hinter</b> dem Nomen (Farben, Formen, Charakter …). Nur ein paar kurze, häufige stehen <b>davor</b>.') +
        schritte(['<b>Artikel</b> zuerst: un, une, de.', 'Ist ein Adjektiv aus der Liste dabei (<b>grand, petit, beau, joli, bon, mauvais, jeune, vieux, nouveau</b>)? → <b>vor</b> das Nomen.', '<b>Nomen</b>, dann das andere Adjektiv (Farbe …) <b>dahinter</b>.']) +
        tabelle(['davor', 'Nomen', 'danach'], [['un <b>grand</b>', 'sac', '<b>noir</b>'], ['une <b>petite</b>', 'poche', '<b>rouge</b>'], ['un <b>vieux</b>', 'pull', '<b>gris</b>'], ['de <b>vieilles</b>', 'baskets', '<b>blanches</b>']]) +
        bspDe([['C’est un <b>grand</b> sac à dos <b>noir</b>.', 'Das ist ein großer schwarzer Rucksack.'], ['J’ai une <b>petite</b> gourde <b>bleue</b>.', 'Ich habe eine kleine blaue Trinkflasche.']]) +
        achtung('In der Mehrzahl wird <b>des</b> vor einem Adjektiv zu <b>de</b> (geschrieben): <b>de</b> vieilles baskets.') +
        soTest(C_PLACE[0], C_PLACE[1], 'un sac · noir · grand', 'un <b>grand</b> sac <b>noir</b>'),
      aufgaben: ['place', 'place'] },
    { t: 'beau – bel – belle, nouveau, vieux', kurz: 'un <b>beau</b> voyage · un <b>bel</b> hôtel (vor Vokal) · une <b>belle</b> vue · un <b>nouvel</b> ami · un <b>vieil</b> ami · une <b>vieille</b> valise',
      html: () => lead('Diese drei Adjektive haben vor einem <b>männlichen Nomen mit Vokal</b> (oder stummem h) eine eigene Form.') +
        schritte(['<b>Nomen weiblich?</b> → belle, nouvelle, vieille.', '<b>Männlich und mit Vokal/h am Anfang</b> (hôtel, ami, arbre)? → bel, nouvel, vieil.', '<b>Männlich mit Konsonant</b> → beau, nouveau, vieux · <b>Mehrzahl</b> → beaux, nouveaux, vieux.']) +
        tabelle(['männlich', 'vor Vokal (m)', 'weiblich', 'Mehrzahl (m)'], [['beau', '<b>bel</b> hôtel', 'belle', 'beaux'], ['nouveau', '<b>nouvel</b> ami', 'nouvelle', 'nouveaux'], ['vieux', '<b>vieil</b> ami', 'vieille', 'vieux']]) +
        bspDe([['C’est un <b>bel</b> hôtel.', 'Das ist ein schönes Hotel.'], ['Quelle <b>belle</b> vue !', 'Was für eine schöne Aussicht!']]) +
        achtung('<b>bel, nouvel, vieil</b> klingen wie die weibliche Form – aber sie gehören nur vor ein <b>männliches</b> Nomen mit Vokal.') +
        soTest(C_BEAU[0], C_BEAU[1], 'C’est un ' + L + ' hôtel. <small>(beau)</small>', 'C’est un <b>bel</b> hôtel.'),
      aufgaben: ['beau', 'beau'] },
    { t: 'Der Charakter', kurz: 'bavar<b>d</b> → bavar<b>de</b> · généreu<b>x</b> → généreu<b>se</b> · jalou<b>x</b> → jalou<b>se</b> · têtu → têtu<b>e</b> · patient → patient<b>e</b> · drôle, calme, sympa bleiben gleich',
      html: () => lead('So beschreibst du den Charakter. Das Adjektiv richtet sich nach der Person.') +
        schritte(['<b>Wer?</b> Junge, Mädchen, mehrere Jungen oder mehrere Mädchen?', '<b>Endung:</b> weiblich meist <b>+e</b> · <b>-eux → -euse</b>, jaloux → jalouse · Mehrzahl <b>+s</b> (-x bleibt).']) +
        tabelle(['il est …', 'elle est …', 'auf Deutsch'], [['bavard', 'bavar<b>de</b>', 'gesprächig'], ['généreux', 'généreu<b>se</b>', 'großzügig'], ['sérieux', 'sérieu<b>se</b>', 'ernsthaft'], ['jaloux', 'jalou<b>se</b>', 'eifersüchtig'], ['têtu', 'têtu<b>e</b>', 'stur'], ['patient', 'patient<b>e</b>', 'geduldig'], ['drôle · calme', 'drôle · calme', 'lustig · ruhig']]) +
        bspDe([['Clara est très <b>bavarde</b>.', 'Clara ist sehr gesprächig.'], ['Mes frères sont <b>généreux</b>.', 'Meine Brüder sind großzügig.']]) +
        achtung('Mehrzahl männlich: <b>-eux</b> und <b>-oux</b> bleiben gleich: ils sont généreu<b>x</b>, jalou<b>x</b> – nicht „généreuxs“.') +
        soTest(C_CAR[0], C_CAR[1], 'Clara est très ' + L + '. <small>(bavard)</small>', 'Clara est très <b>bavarde</b>.'),
      aufgaben: ['caractere', 'caractere'] },
    { t: 'C’est oder il est?', kurz: '<b>C’est</b> + Name / un, une … : C’est Hugo. C’est un garçon calme. · <b>Il / Elle est</b> + Adjektiv: Il est calme. · Plural: <b>Ce sont</b> … / <b>Ils sont</b> …',
      html: () => lead('Beides heißt „er/sie/es ist“. Was <b>danach</b> kommt, entscheidet.') +
        schritte(['<b>Schau direkt hinter die Lücke.</b>', 'Ein Name oder <b>un, une, mon, ma …</b> + Nomen → <b>C’est</b> (Mehrzahl: <b>Ce sont</b>).', 'Nur ein <b>Adjektiv</b> (drôle, calme) → <b>Il est / Elle est</b> (Mehrzahl: <b>Ils / Elles sont</b>).']) +
        tabelle(['danach kommt …', 'du sagst', 'Beispiel'], [['ein Name', '<b>C’est</b>', H('<b>C’est</b> Hugo.') + de('Das ist Hugo.')], ['un / une / mon … + Nomen', '<b>C’est</b>', H('<b>C’est</b> un garçon calme.') + de('Er ist ein ruhiger Junge.')], ['nur ein Adjektiv', '<b>Il est / Elle est</b>', H('<b>Elle est</b> drôle.') + de('Sie ist lustig.')], ['Mehrzahl', '<b>Ce sont</b> + Nomen · <b>Ils / Elles sont</b> + Adjektiv', H('<b>Ce sont</b> mes amis. <b>Ils sont</b> sympas.')]]) +
        achtung('Nicht „Il est un garçon calme“ – vor <b>un / une</b> steht <b>c’est</b>.') +
        soTest(C_CEST[0], C_CEST[1], L + ' un garçon calme.', '<b>C’est</b> un garçon calme.'),
      aufgaben: ['cestIlEst', 'cestIlEst'] },
  ],
  karten: {
    place: { t: 'Adjektiv davor oder danach?', gen: (b) => {
      const [art, vorn, nom, hinten] = zufall(PLACE), r = [art, vorn, nom, hinten].join(' '), cue = art + ' ' + nom + ' · ' + mischen([vorn, hinten]).join(' · ');
      const warum = '<b>' + vorn + '</b> ist kurz und häufig → davor · <b>' + hinten + '</b> → danach: <b>' + esc(r) + '</b>';
      if (b === 0) return W('Welche Reihenfolge ist richtig? <b>' + esc(cue) + '</b>', r, [[art, nom, vorn, hinten].join(' '), [art, hinten, nom, vorn].join(' '), [art, vorn, hinten, nom].join(' ')], warum, { consigne: C_PLACE, hoerNach: r });
      if (b === 1) return K('Bau die Wortgruppe: <b>' + esc(cue) + '</b>', [art, vorn, nom, hinten], [r], warum, { consigne: C_PLACE, hoerNach: r });
      return T('Schreib in der richtigen Reihenfolge: <b>' + esc(cue) + '</b>', [r].concat(art === 'de' ? ['des ' + [vorn, nom, hinten].join(' ')] : []), warum, { breit: true, consigne: C_PLACE, hoerNach: r });
    } },
    beau: { t: 'beau, bel, belle …', gen: (b) => {
      const [satz, fam, r, erkl] = zufall(BEAU), warum = erkl + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + fam + ')</small>', r, [], warum, { optionen: mischen(FAM[fam]), consigne: C_BEAU, hoerNach: voll(satz, r) });
      return TL('Ergänze die richtige Form von <b>' + fam + '</b>.', satz, r, warum, { consigne: C_BEAU, hoerNach: voll(satz, r) });
    } },
    caractere: { t: 'Charakter: bavard, bavarde …', gen: (b) => {
      const [satz, a, g] = zufall(CAR7), r = cForm(a, g), wer = satz.split(/ (?:est|sont|n’est) /)[0], warum = '<b>' + esc(wer) + '</b>: ' + C_W[g] + ' → <b>' + r + '</b> (' + DE7[a] + '): ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz) + ' <small>(' + a + ')</small>', r, ['m', 'f', 'mpl', 'fpl'].map((x) => cForm(a, x)), warum, { consigne: C_CAR, hoerNach: voll(satz, r) });
      return TL('Gleiche <b>' + a + '</b> an.', satz, r, warum, { consigne: C_CAR, hoerNach: voll(satz, r) });
    } },
    cestIlEst: { t: 'c’est oder il est?', gen: (b) => {
      const [satz, r, opt] = zufall(CEST), danach = satz.split('___')[1].trim();
      const warum = (/^C’est|^Ce sont/.test(r) ? 'Danach kommt ein Name oder ein Nomen mit Begleiter → <b>' + r + '</b>' : 'Danach kommt nur ein Adjektiv → <b>' + r + '</b>') + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [], warum, { optionen: mischen(opt), consigne: C_CEST, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>c’est / ce sont</b> oder <b>il / elle est, ils / elles sont</b>. <small>(danach: ' + esc(danach) + ')</small>', satz, r, warum, { consigne: C_CEST, hoerNach: voll(satz, r) });
    } },
  },
  test: () => [['place', 1], ['place', 1], ['beau', 1], ['beau', 1], ['caractere', 1], ['caractere', 1], ['cestIlEst', 1], ['cestIlEst', 1]],
};

// ---------- Etappe 4: Les émotions ----------
// [Satz, richtig, falsche, deutsches Gefühl]
const EMO = [
  ['Lina a réussi son examen : elle est ___.', 'fière', ['fier', 'déçue', 'en colère'], 'stolz'], ['Tom n’a pas pu aller au concert : il est ___.', 'déçu', ['déçue', 'fier', 'soulagé'], 'enttäuscht'],
  ['Quelqu’un a pris mon vélo : je suis ___ !', 'en colère', ['fier', 'soulagé', 'content'], 'wütend'], ['Demain, Amira a un examen : elle est ___.', 'stressée', ['stressé', 'soulagée', 'fière'], 'gestresst'],
  ['Ben a gagné le tournoi : il est ___.', 'content', ['contente', 'déçu', 'en colère'], 'froh'], ['L’exposé s’est bien passé : Chloé est ___.', 'soulagée', ['soulagé', 'déçue', 'stressée'], 'erleichtert'],
  ['Le chat de Noé est malade : il est ___.', 'triste', ['fier', 'content', 'soulagé'], 'traurig'], ['Chloé a perdu la finale de deux points : elle est ___.', 'déçue', ['déçu', 'contente', 'soulagée'], 'enttäuscht'],
  ['Son équipe est en finale : M. Laurent est ___ de ses joueurs.', 'fier', ['fière', 'en colère', 'soulagée'], 'stolz'],
];
const PQ = [['Je suis déçue ___ on a perdu.', 'parce qu’'], ['Elle est triste ___ son chat est malade.', 'parce que'], ['Ben est en colère ___ l’arbitre n’a rien vu.', 'parce que'],
  ['Je suis stressée ___ il y a un examen demain.', 'parce qu’'], ['Tom est fier ___ il a marqué douze points.', 'parce qu’'], ['Je suis contente ___ demain, ce sont les vacances.', 'parce que'],
  ['Amira est soulagée ___ elle a fini son exposé.', 'parce qu’'], ['Noé se sent nul ___ il compare sa vie aux photos des autres.', 'parce qu’'], ['Léna est inquiète ___ Sarah ne lui parle plus.', 'parce que']];
const REAG = [
  ['« J’ai eu 55 sur 60 au test ! »', 'Bravo !', ['Courage !', 'Ce n’est pas grave.', 'Je suis désolé pour toi.']],
  ['« Demain, j’ai un examen très difficile. »', 'Courage !', ['Bravo !', 'Félicitations !', 'Bon anniversaire !']],
  ['« Oh non, j’ai renversé ton verre d’eau ! »', 'Ce n’est pas grave.', ['Bravo !', 'Courage !', 'Félicitations !']],
  ['« Mon chat est malade. Je suis triste. »', 'Je comprends. Tu veux en parler ?', ['Bravo !', 'Félicitations !', 'Super !']],
  ['« J’ai gagné le concours de dessin ! »', 'Félicitations !', ['Courage !', 'Ce n’est pas grave.', 'Je suis désolé pour toi.']],
  ['« Je n’ai pas été invité à la fête de Sam. »', 'Je comprends. Tu veux en parler ?', ['Bravo !', 'Félicitations !', 'Super !']],
  ['« Ce soir, c’est mon premier match. Je suis nerveuse. »', 'Courage ! Tu vas y arriver.', ['Félicitations !', 'Je suis désolé pour toi.', 'Bon appétit !']],
  ['« On a perdu la finale de deux points… »', 'Je comprends. Vous avez bien joué !', ['Félicitations !', 'Bon appétit !', 'Super !']],
];
const C_EMO = ['Quelle émotion ? Complète.', 'Welches Gefühl? Ergänze.'];
const C_PQ = ['Complète avec parce que ou parce qu’.', 'Ergänze: parce que oder parce qu’.'];
const C_REAG = ['Réagis avec gentillesse.', 'Reagiere freundlich.'];
const E4 = {
  id: 'emotions', t: 'Les émotions', sy: '😊', farbe: '#ffd166', ex: 'Ex. 4', punkte: 8,
  imTest: [C_EMO, C_PQ, C_REAG],
  regeln: [
    { t: 'Gefühle benennen', kurz: 'content(e) · fier / <b>fière</b> · soulagé(e) · déçu(e) · triste · stressé(e) · <b>en colère</b> · j’ai <b>peur de</b> …',
      html: () => lead('So sagst du, wie du dich fühlst.') +
        schritte(['<b>Lies die Situation:</b> Was ist passiert? Gewonnen → content, fier · verloren → déçu · Prüfung morgen → stressé · Prüfung vorbei → soulagé.', '<b>Wer?</b> Bei einem Mädchen bekommt das Adjektiv meist ein <b>e</b>.']) +
        tabelle(['il est …', 'elle est …', 'auf Deutsch'], [['content', 'content<b>e</b>', 'froh, zufrieden'], ['fier', 'fi<b>ère</b> (!)', 'stolz'], ['soulagé', 'soulagé<b>e</b>', 'erleichtert'], ['déçu', 'déçu<b>e</b>', 'enttäuscht'], ['stressé', 'stressé<b>e</b>', 'gestresst'], ['triste · en colère', 'triste · en colère', 'traurig · wütend']]) +
        bspDe([['Je suis <b>en colère</b> : ce n’est pas juste !', 'Ich bin wütend: Das ist nicht fair!'], ['Moi, je suis surtout <b>déçue</b>.', 'Ich bin vor allem enttäuscht.']]) +
        achtung('fier → fi<b>ère</b> (mit Akzent). <b>en colère</b> und <b>triste</b> bleiben immer gleich.') +
        soTest(C_EMO[0], C_EMO[1], 'Lina a réussi son examen : elle est ' + L + '.', 'Lina a réussi son examen : elle est <b>fière</b>.'),
      aufgaben: ['emotion', 'emotion'] },
    { t: 'Ein Gefühl erklären: parce que', kurz: 'Je suis déçue <b>parce qu’</b>on a perdu. (vor Vokal: qu’) · Elle est triste <b>parce que</b> son chat est malade.',
      html: () => lead('Mit <b>parce que</b> (weil) erklärst du, <b>warum</b> du dich so fühlst.') +
        schritte(['<b>Schau auf das erste Wort nach der Lücke.</b>', 'Beginnt es mit einem <b>Vokal</b> (il, elle, on, il y a) → <b>parce qu’</b>.', 'Sonst → <b>parce que</b>.']) +
        tabelle(['danach', 'Beispiel'], [['Konsonant', H('Elle est triste <b>parce que</b> son chat est malade.') + de('… weil ihre Katze krank ist.')], ['Vokal (il, elle, on …)', H('Je suis déçue <b>parce qu’</b>on a perdu.') + de('… weil wir verloren haben.')]]) +
        achtung('<b>pourquoi</b> = warum (Frage) · <b>parce que</b> = weil (Antwort). Nach parce qu’ kein Leerzeichen: parce qu’<b>il</b>.') +
        soTest(C_PQ[0], C_PQ[1], 'Je suis stressée ' + L + ' il y a un examen demain.', 'Je suis stressée <b>parce qu’</b>il y a un examen demain.'),
      aufgaben: ['parceQue', 'parceQue'] },
    { t: 'Freundlich reagieren', kurz: '<b>Bravo !</b> · <b>Félicitations !</b> · <b>Courage !</b> · <b>Ce n’est pas grave.</b> · <b>Je comprends. Tu veux en parler ?</b>',
      html: () => lead('Jemand erzählt dir etwas. So reagierst du freundlich.') +
        schritte(['<b>Ist es eine gute oder eine schlechte Nachricht?</b>', 'Gut → Bravo, Félicitations · Angst vor etwas → Courage · kleines Missgeschick → Ce n’est pas grave · traurig → Je comprends.']) +
        tabelle(['Situation', 'Reaktion', 'Deutsch'], [['etwas geschafft, gewonnen', H('Bravo ! Félicitations !'), 'Super! Glückwunsch!'], ['Angst, Prüfung, Spiel', H('Courage ! Tu vas y arriver.'), 'Nur Mut! Du schaffst das.'], ['ein kleines Missgeschick', H('Ce n’est pas grave.'), 'Das ist nicht schlimm.'], ['jemand ist traurig', H('Je comprends. Tu veux en parler ?'), 'Ich verstehe. Willst du darüber reden?']]) +
        achtung('<b>Félicitations</b> passt nur zu guten Nachrichten – nie, wenn jemand traurig ist.') +
        trick('Ein schwieriges Gefühl geht nicht weg? Sprich mit einem Erwachsenen, dem du vertraust, oder ruf <b>116 111</b> an (gratis, anonym).') +
        soTest(C_REAG[0], C_REAG[1], '« Demain, j’ai un examen très difficile. »', '<b>Courage !</b>'),
      aufgaben: ['reagir', 'reagir'] },
  ],
  karten: {
    emotion: { t: 'Welches Gefühl?', gen: (b) => {
      const [satz, r, f, de] = zufall(EMO), warum = de + ' = <b>' + r + '</b>: ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, f, warum, { consigne: C_EMO, hoerNach: voll(satz, r) });
      return TL('Ergänze das Gefühl: <b>' + de + '</b>.', satz, r, warum, { consigne: C_EMO, hoerNach: voll(satz, r) });
    } },
    parceQue: { t: 'parce que oder parce qu’?', gen: (b) => {
      const [satz, r] = zufall(PQ), warum = (r === 'parce qu’' ? 'Danach kommt ein Vokal → <b>parce qu’</b>' : 'Danach kommt ein Konsonant → <b>parce que</b>') + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [], warum, { optionen: mischen(['parce que', 'parce qu’', 'pourquoi']), consigne: C_PQ, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>parce que</b> oder <b>parce qu’</b>.', satz, r, warum, { consigne: C_PQ, hoerNach: voll(satz, r) });
    } },
    reagir: { t: 'Freundlich reagieren', gen: () => {
      const [s, r, f] = zufall(REAG);
      return W(esc(s) + '<br><small>Was antwortest du?</small>', r, f, 'Passend und freundlich: <b>' + esc(r) + '</b>', { consigne: C_REAG, hoer: s.replace(/[«»]/g, '') });
    } },
  },
  test: () => [['emotion', 1], ['emotion', 1], ['emotion', 1], ['parceQue', 1], ['parceQue', 1], ['parceQue', 1], ['reagir', 1], ['reagir', 1]],
  spiel: { t: 'Gefühle-Blitz', sy: '😊', was: 'fier oder fière? parce que oder parce qu’? Tipp schnell die richtige Antwort.', karten: ['emotion', 'parceQue', 'reagir'] },
};

// ---------- Etappe 5: qui, que, où · rapporter · pronoms ----------
const QQ = [
  ['Vianden est une ville ___ se trouve au bord de l’Our.', 'qui'], ['C’est le musée ___ je préfère.', 'que'], ['Voici l’auberge ___ nous dormons.', 'où'], ['C’est un écrivain ___ tout le monde connaît.', 'que'],
  ['Hugo est un garçon ___ joue de la guitare.', 'qui'], ['C’est une amie ___ je vois souvent.', 'que'], ['Je cherche quelqu’un ___ aime la nature.', 'qui'], ['Le château, ___ domine la ville, est très beau.', 'qui'],
  ['C’est la petite ville ___ Victor Hugo a passé l’été 1871.', 'où'], ['C’est un correspondant ___ Yusuf aimerait bien.', 'que'], ['La forêt ___ nous avons fait une randonnée est magnifique.', 'où'],
  ['C’est un garçon ___ il a rencontré à Lyon.', 'qu’'], ['Voici le profil ___ elle a écrit.', 'qu’'],
];
const QQ_W = { qui: 'danach kommt direkt das <b>Verb</b> → <b>qui</b> (Subjekt)', que: 'danach kommt ein <b>Subjekt</b> + Verb → <b>que</b> (Objekt)', 'qu’': 'danach kommt ein Subjekt mit <b>Vokal</b> (il, elle) → <b>qu’</b>', où: 'es geht um einen <b>Ort</b> → <b>où</b>' };
// [Gesagtes, richtig, andere richtige Formen, falsche]
const RAP = [
  ['Zoé : « Il fait beau. »', 'Zoé dit qu’il fait beau.', [], ['Zoé dit que il fait beau.', 'Zoé dit qu’elle fait beau.', 'Zoé dit si il fait beau.']],
  ['Tom : « Je suis content. »', 'Tom m’a dit qu’il est content.', ['Tom m’a dit qu’il était content.'], ['Tom m’a dit que je suis content.', 'Tom m’a dit qu’il suis content.', 'Tom m’a dit si il est content.']],
  ['Hugo : « Tu viens à Vianden ? »', 'Hugo m’a demandé si je viens à Vianden.', ['Hugo m’a demandé si je venais à Vianden.'], ['Hugo m’a demandé que je viens à Vianden.', 'Hugo m’a demandé si tu viens à Vianden.', 'Hugo m’a demandé si je vient à Vianden.']],
  ['Mia : « J’ai un nouveau chat. »', 'Mia m’a dit qu’elle a un nouveau chat.', ['Mia m’a dit qu’elle avait un nouveau chat.'], ['Mia m’a dit que j’ai un nouveau chat.', 'Mia m’a dit qu’il a un nouveau chat.', 'Mia m’a dit qu’elle ai un nouveau chat.']],
  ['Sami : « Je vais au cinéma samedi. »', 'Sami m’a dit qu’il va au cinéma samedi.', ['Sami m’a dit qu’il allait au cinéma samedi.'], ['Sami m’a dit que je vais au cinéma samedi.', 'Sami m’a dit qu’il vais au cinéma samedi.', 'Sami m’a dit si il va au cinéma samedi.']],
  ['Léa : « Je suis fatiguée. »', 'Léa m’a dit qu’elle est fatiguée.', ['Léa m’a dit qu’elle était fatiguée.'], ['Léa m’a dit que je suis fatiguée.', 'Léa m’a dit qu’elle suis fatiguée.', 'Léa m’a dit qu’il est fatigué.']],
  ['Tom : « Mon correspondant arrive en juin. »', 'Tom m’a dit que son correspondant arrive en juin.', ['Tom m’a dit que son correspondant arrivait en juin.'], ['Tom m’a dit que mon correspondant arrive en juin.', 'Tom m’a dit si son correspondant arrive en juin.', 'Tom m’a dit que sa correspondant arrive en juin.']],
  ['Amira : « Tu as un plan de la ville ? »', 'Amira m’a demandé si j’ai un plan de la ville.', ['Amira m’a demandé si j’avais un plan de la ville.'], ['Amira m’a demandé que j’ai un plan de la ville.', 'Amira m’a demandé si tu as un plan de la ville.', 'Amira m’a demandé s’il j’ai un plan de la ville.']],
];
// [Frage, Antwort mit Lücke, Pronomen, unterstrichener Teil, Erklärung]
const PRON7 = [
  ['J’écris à Zoé.', 'Je ___ écris.', 'lui', 'à Zoé', '<b>à</b> + eine Person → <b>lui</b>'], ['Je téléphone à mes parents.', 'Je ___ téléphone.', 'leur', 'à mes parents', '<b>à</b> + mehrere Personen → <b>leur</b>'],
  ['Tu appelles Tom ?', 'Oui, je ___ appelle ce soir.', 'l’', 'Tom', 'direktes Objekt (ohne à), vor Vokal → <b>l’</b>'], ['Tu vois tes amis ?', 'Oui, je ___ vois samedi.', 'les', 'tes amis', 'direktes Objekt, Plural → <b>les</b>'],
  ['Tu réponds à tes parents ?', 'Oui, je ___ réponds.', 'leur', 'à tes parents', '<b>à</b> + mehrere Personen → <b>leur</b>'], ['Tu envoies une photo à Hugo ?', 'Oui, je ___ envoie une photo.', 'lui', 'à Hugo', '<b>à</b> + eine Person → <b>lui</b>'],
  ['Tu invites Clara ?', 'Oui, je ___ invite.', 'l’', 'Clara', 'direktes Objekt (ohne à), vor Vokal → <b>l’</b>'], ['Tu prends ta valise ?', 'Oui, je ___ prends.', 'la', 'ta valise', 'direktes Objekt, weiblich → <b>la</b>'],
  ['Tu mets ton pull ?', 'Oui, je ___ mets.', 'le', 'ton pull', 'direktes Objekt, männlich → <b>le</b>'], ['Tu parles à tes correspondants ?', 'Oui, je ___ parle souvent.', 'leur', 'à tes correspondants', '<b>à</b> + mehrere Personen → <b>leur</b>'],
  ['Tu m’écris une carte ?', 'Oui, je ___ écris une carte.', 't’', 'm’', 'du fragst mich (me) → ich antworte dir: <b>te</b>, vor Vokal <b>t’</b>'], ['Vous nous attendez ?', 'Oui, nous ___ attendons.', 'vous', 'nous', 'ihr fragt uns (nous) → wir antworten euch: <b>vous</b>'],
];
const PRON_OPT = { lui: ['lui', 'leur', 'le', 'la'], leur: ['leur', 'leurs', 'les', 'lui'], 'l’': ['l’', 'le', 'la', 'lui'], la: ['la', 'le', 'lui', 'les'], le: ['le', 'la', 'lui', 'les'], les: ['les', 'leur', 'lui', 'le'], 't’': ['t’', 'te', 'm’', 'lui'], vous: ['vous', 'nous', 'leur', 'les'] };
const C_QQ = ['Complète avec qui, que (qu’) ou où.', 'Ergänze: qui, que (qu’) oder où.'];
const C_RAP = ['Rapporte les paroles.', 'Gib wieder, was die Person gesagt hat.'];
const C_PRON = ['Réponds avec un pronom.', 'Antworte mit einem Pronomen.'];
const E5 = {
  id: 'paroles', t: 'qui, que, où · rapporter des paroles', sy: '💬', farbe: '#7dffb0', ex: 'Ex. 5', punkte: 8,
  imTest: [C_QQ, C_RAP, C_PRON],
  regeln: [
    { t: 'qui, que, où', kurz: '<b>qui</b> + Verb (Subjekt) · <b>que / qu’</b> + Subjekt + Verb (Objekt) · <b>où</b> = Ort: l’auberge <b>où</b> nous dormons',
      html: () => lead('Mit <b>qui, que</b> und <b>où</b> verbindest du zwei Sätze.') +
        schritte(['<b>Schau direkt hinter die Lücke.</b>', 'Kommt gleich ein <b>Verb</b> (joue, aime, se trouve)? → <b>qui</b>.', 'Kommt eine <b>Person</b> + Verb (je préfère, nous avons)? → <b>que</b>, vor Vokal <b>qu’</b>. Geht es um einen <b>Ort</b> (l’auberge, la ville, la forêt), an dem etwas passiert? → <b>où</b>.']) +
        tabelle(['Wort', 'danach kommt …', 'Beispiel'], [['qui', 'ein Verb', H('Hugo est un garçon <b>qui</b> joue de la guitare.') + de('… ein Junge, der Gitarre spielt.')], ['que / qu’', 'eine Person + Verb', H('C’est le musée <b>que</b> je préfère.') + de('… das Museum, das ich am liebsten mag.')], ['où', 'ein Ort (dort, wo)', H('Voici l’auberge <b>où</b> nous dormons.') + de('… die Herberge, in der wir schlafen.')]]) +
        achtung('<b>que</b> wird vor einem Vokal zu <b>qu’</b> (qu’il, qu’elle) – <b>qui</b> nie: un garçon <b>qui</b> aime …') +
        soTest(C_QQ[0], C_QQ[1], 'Je cherche quelqu’un ' + L + ' aime la nature.', 'Je cherche quelqu’un <b>qui</b> aime la nature.'),
      aufgaben: ['quiQue', 'quiQue'] },
    { t: 'Gesagtes wiedergeben', kurz: 'Tom : « <b>Je</b> viens. » → Tom dit qu’<b>il</b> vient. · <b>Il m’a dit que</b> … · Frage ohne Fragewort → <b>Il m’a demandé si</b> …',
      html: () => lead('Du erzählst weiter, was jemand gesagt hat. Achtung: Die <b>Personen</b> ändern sich!') +
        schritte(['<b>Aussage oder Ja/Nein-Frage?</b> Aussage → <b>dit que</b> (vor Vokal qu’) · Frage → <b>a demandé si</b>.', '<b>Personen tauschen:</b> je → il / elle · mon → son · tu → je.', '<b>Verb</b> zur neuen Person passend machen: je suis → il <b>est</b>.']) +
        tabelle(['Tom sagt:', 'du erzählst:'], [['« <b>Je</b> suis content. »', H('Tom m’a dit qu’<b>il</b> est content.') + de('Tom hat mir gesagt, dass er froh ist.')], ['« <b>Mon</b> correspondant arrive en juin. »', H('Tom m’a dit que <b>son</b> correspondant arrive en juin.') + de('… dass sein Brieffreund im Juni kommt.')], ['« <b>Tu</b> viens à Vianden ? »', H('Tom m’a demandé <b>si je</b> viens à Vianden.') + de('Tom hat mich gefragt, ob ich nach Vianden komme.')]]) +
        achtung('Nicht „que il“ – sondern <b>qu’il</b>. Und bei einer Frage nie „que“, sondern <b>si</b> (si + il = <b>s’il</b>).') +
        trick('Nach „il m’a dit“ kannst du das Präsens lassen (qu’il <b>est</b>) oder das Imparfait nehmen (qu’il <b>était</b>). Beides ist richtig.') +
        soTest(C_RAP[0], C_RAP[1], 'Zoé : « Il fait beau. »', 'Zoé dit <b>qu’il fait beau</b>.'),
      aufgaben: ['rapport', 'rapport'] },
    { t: 'Pronomen: le, la, lui, les, leur', kurz: 'ohne à: <b>me, te, le / la / l’, nous, vous, les</b> · mit à + Person: <b>me, te, lui, nous, vous, leur</b> – immer <b>vor</b> dem Verb',
      html: () => lead('Ein Pronomen ersetzt eine Person oder Sache. Es steht <b>vor</b> dem Verb.') +
        schritte(['<b>Steht ein à vor dem unterstrichenen Teil?</b> Ja → <b>lui</b> (eine Person) / <b>leur</b> (mehrere). Nein → <b>le, la, l’, les</b>.', '<b>Fragt jemand dich</b> (m’, me)? Dann antwortest du <b>dir</b>: te / t’. Fragt jemand <b>uns</b>? → vous.']) +
        tabelle(['', 'ohne à', 'mit à'], [['moi', 'me / m’', 'me / m’'], ['toi', 'te / t’', 'te / t’'], ['er / sie', '<b>le / la / l’</b>', '<b>lui</b>'], ['nous', 'nous', 'nous'], ['vous', 'vous', 'vous'], ['sie (mehrere)', '<b>les</b>', '<b>leur</b>']]) +
        bspDe([['J’écris <b>à Zoé</b>. → Je <b>lui</b> écris.', 'Ich schreibe ihr.'], ['Tu appelles <b>Tom</b> ? – Oui, je <b>l’</b>appelle.', 'Ja, ich rufe ihn an.']]) +
        achtung('<b>leur</b> als Pronomen hat nie ein s. Vor einem Vokal: le / la → <b>l’</b> (je l’invite).') +
        soTest(C_PRON[0], C_PRON[1], 'Tu réponds à tes parents ? – Oui, je ' + L + ' réponds.', 'Oui, je <b>leur</b> réponds.'),
      aufgaben: ['pronom', 'pronom'] },
  ],
  karten: {
    quiQue: { t: 'qui, que, où', gen: (b) => {
      const [satz, r] = zufall(QQ), warum = QQ_W[r] + ': ' + fett(satz, r);
      if (b < 2) return W(lueckeSatz(satz), r, [], warum, { optionen: ['qui', 'que', 'qu’', 'où'], consigne: C_QQ, hoerNach: voll(satz, r) });
      return TL('Ergänze: <b>qui, que (qu’)</b> oder <b>où</b>.', satz, r, warum, { consigne: C_QQ, hoerNach: voll(satz, r) });
    } },
    rapport: { t: 'Il m’a dit que …', gen: (b) => {
      const [d, r, alt, f] = zufall(RAP), frage = 'Gib wieder: <i>' + esc(d) + '</i>', frageQ = /\?/.test(d);
      const warum = (frageQ ? 'Ja/Nein-Frage → <b>si</b>, tu → je' : 'Aussage → <b>que / qu’</b>, je → il / elle, mon → son') + ': <b>' + esc(r) + '</b>' + (alt.length ? ' (auch richtig: ' + esc(alt[0]) + ')' : '');
      if (b < 2) return W(frage, r, f, warum, { consigne: C_RAP, hoerNach: r });
      return T(frage, [r, ...alt, r.replace(/\.$/, '')], warum, { breit: true, aehnlich: 0.92, muster: r, consigne: C_RAP, hoerNach: r });
    } },
    pronom: { t: 'Pronomen: lui, leur, l’ …', gen: (b) => {
      const [f, satz, r, teil, erkl] = zufall(PRON7), frage = U(f.replace(teil, '[' + teil + ']')) + '<br>→ ' + lueckeSatz(satz), warum = erkl + ': ' + fett(satz, r);
      if (b < 2) return W(frage, r, [], warum, { optionen: mischen(PRON_OPT[r]), consigne: C_PRON, hoerNach: voll(satz, r) });
      return TL('Antworte mit einem Pronomen: ' + U(f.replace(teil, '[' + teil + ']')), satz, r, warum, { consigne: C_PRON, hoerNach: voll(satz, r) });
    } },
  },
  test: () => [['quiQue', 1], ['quiQue', 1], ['quiQue', 1], ['rapport', 1], ['rapport', 1], ['pronom', 1], ['pronom', 1], ['pronom', 1]],
};

// ---------- Etappe 6: Texte inconnu ----------
// rf: [Satz, vrai?, Beleg im Text] · info: [Frage, Antwort, falsche Antworten, akzeptierte Antworten]
const TEXTE = [
  { titel: 'Notre voyage à Vianden', text: 'Du 4 au 6 mai, notre classe est partie à Vianden en bus. Nous avons dormi à l’auberge de jeunesse, au pied du château. Le premier jour, nous avons visité le château : la vue était magnifique ! Le deuxième jour, nous avons pris le télésiège et nous avons fait une randonnée de trois heures. Le soir, nous étions très fatigués, mais contents. Le dernier jour, il pleuvait, alors nous avons visité la maison de Victor Hugo. Malheureusement, au retour, Tom a oublié son sac dans le bus ! (Lina, 7P2)',
    rf: [['La classe est partie à Vianden en train.', false, 'notre classe est partie à Vianden en bus'], ['Les élèves ont dormi à l’auberge de jeunesse.', true, 'Nous avons dormi à l’auberge de jeunesse'], ['Le premier jour, ils ont visité le château.', true, 'Le premier jour, nous avons visité le château'], ['La randonnée a duré trois heures.', true, 'nous avons fait une randonnée de trois heures'], ['Le dernier jour, il faisait très beau.', false, 'Le dernier jour, il pleuvait'], ['Tom a oublié son sac à l’auberge.', false, 'Tom a oublié son sac dans le bus']],
    info: [['Combien de temps a duré le voyage ?', 'Trois jours.', ['Deux jours.', 'Une semaine.', 'Quatre jours.'], ['trois jours', '3 jours', 'du 4 au 6 mai', 'Le voyage a duré trois jours']],
      ['Qu’est-ce que les élèves ont fait le deuxième jour ?', 'Ils ont pris le télésiège et fait une randonnée.', ['Ils ont visité la maison de Victor Hugo.', 'Ils ont visité le château.', 'Ils sont allés à la piscine.'], ['Ils ont pris le télésiège et ils ont fait une randonnée', 'le télésiège et une randonnée', 'Ils ont fait une randonnée', 'une randonnée', 'Ils ont pris le télésiège']],
      ['Pourquoi est-ce qu’ils ont visité la maison de Victor Hugo ?', 'Parce qu’il pleuvait.', ['Parce qu’ils étaient fatigués.', 'Parce que Tom a oublié son sac.', 'Parce que le château était fermé.'], ['parce qu’il pleuvait', 'il pleuvait', 'à cause de la pluie', 'Il pleuvait']]] },
  { titel: 'Courrier des lecteurs', text: 'Salut ! Je m’appelle Noam et j’ai treize ans. Depuis la rentrée, je suis dans une nouvelle école. Je suis plutôt timide et je ne connais personne. À la récréation, je reste seul et je regarde mon portable. Le soir, je suis triste. Qu’est-ce que je dois faire ? · Notre réponse : Cher Noam, c’est normal d’être timide dans une nouvelle école. Tu devrais participer à un club après l’école : musique, sport ou théâtre. Si j’étais toi, je dirais bonjour à un ou deux élèves chaque jour. Et n’hésite pas à parler à ton professeur principal. Courage !',
    rf: [['Noam est dans une nouvelle école depuis la rentrée.', true, 'Depuis la rentrée, je suis dans une nouvelle école.'], ['Noam est très bavard.', false, 'Je suis plutôt timide'], ['À la récréation, Noam joue au foot avec ses amis.', false, 'À la récréation, je reste seul et je regarde mon portable.'], ['Le soir, Noam est triste.', true, 'Le soir, je suis triste.'], ['Le magazine conseille de participer à un club.', true, 'Tu devrais participer à un club après l’école'], ['Le magazine conseille de ne parler à personne.', false, 'n’hésite pas à parler à ton professeur principal']],
    info: [['Comment est Noam ?', 'Plutôt timide.', ['Très bavard.', 'Têtu et jaloux.', 'Drôle et dynamique.'], ['plutôt timide', 'timide', 'Il est timide', 'Il est plutôt timide']],
      ['Qu’est-ce que Noam fait à la récréation ?', 'Il reste seul et il regarde son portable.', ['Il joue au basket.', 'Il parle avec son professeur.', 'Il lit un livre à la bibliothèque.'], ['il reste seul', 'Il reste seul et regarde son portable', 'il regarde son portable', 'Il reste seul et il regarde son portable']],
      ['À qui est-ce que Noam peut parler ?', 'À son professeur principal.', ['À ses parents.', 'À la directrice.', 'À un médecin.'], ['à son professeur principal', 'son professeur principal', 'au professeur principal', 'à son prof principal', 'à son professeur']]] },
  { titel: 'Cherche correspondante !', text: 'Bonjour ! Je m’appelle Jade, j’ai quatorze ans et j’habite à Nantes, dans l’ouest de la France. Mes amis disent que je suis drôle et généreuse, mais un peu têtue. Je fais de la natation trois fois par semaine et j’adore les mangas. Par contre, je n’aime pas beaucoup le bruit. Je cherche une correspondante qui aime le sport et qui voudrait visiter Nantes avec moi. L’été prochain, j’aimerais venir au Luxembourg ! Si tu m’écrivais, je serais très contente.',
    rf: [['Jade habite à Nantes.', true, 'j’habite à Nantes'], ['Jade a treize ans.', false, 'j’ai quatorze ans'], ['Ses amis disent qu’elle est drôle.', true, 'Mes amis disent que je suis drôle et généreuse'], ['Jade fait de la natation une fois par mois.', false, 'Je fais de la natation trois fois par semaine'], ['Jade adore le bruit.', false, 'je n’aime pas beaucoup le bruit'], ['Jade aimerait venir au Luxembourg.', true, 'L’été prochain, j’aimerais venir au Luxembourg !']],
    info: [['Comment est Jade, selon ses amis ?', 'Drôle et généreuse, mais un peu têtue.', ['Calme et timide.', 'Sérieuse et patiente.', 'Bavarde et jalouse.'], ['drôle et généreuse', 'drôle, généreuse et un peu têtue', 'Elle est drôle et généreuse', 'drôle et généreuse mais un peu têtue', 'Elle est drôle et généreuse, mais un peu têtue']],
      ['Quel sport est-ce que Jade fait ?', 'De la natation.', ['Du basket.', 'Du foot.', 'Du théâtre.'], ['de la natation', 'la natation', 'natation', 'Elle fait de la natation']],
      ['Quelle correspondante est-ce qu’elle cherche ?', 'Une correspondante qui aime le sport.', ['Une correspondante qui aime le bruit.', 'Une correspondante qui joue de la guitare.', 'Une correspondante qui habite à Paris.'], ['une correspondante qui aime le sport', 'qui aime le sport', 'Elle cherche une correspondante qui aime le sport', 'une correspondante sportive']]] },
  { titel: 'Au bureau des objets trouvés', text: 'Employé : Bonjour, je peux vous aider ? · Sara : Bonjour, Monsieur. J’ai oublié ma valise dans le train de Trèves, il y a deux heures. · Employé : Elle est comment, votre valise ? · Sara : C’est une petite valise rouge, avec une étiquette verte. · Employé : Qu’est-ce qu’il y a dedans ? · Sara : Mon vieux pull bleu, une trousse de toilette et un livre. · Employé : Attendez… Une petite valise rouge… La voilà ! · Sara : Oh, merci ! Je suis tellement soulagée !',
    rf: [['Sara a oublié sa valise dans le bus.', false, 'J’ai oublié ma valise dans le train de Trèves'], ['Sara a oublié sa valise il y a deux heures.', true, 'il y a deux heures'], ['La valise est grande et noire.', false, 'C’est une petite valise rouge'], ['Dans la valise, il y a un livre.', true, 'Mon vieux pull bleu, une trousse de toilette et un livre.'], ['L’employé ne trouve pas la valise.', false, 'Une petite valise rouge… La voilà !'], ['À la fin, Sara est soulagée.', true, 'Je suis tellement soulagée !']],
    info: [['Où est-ce que Sara a oublié sa valise ?', 'Dans le train de Trèves.', ['Dans le bus de Vianden.', 'À l’auberge de jeunesse.', 'À l’office de tourisme.'], ['dans le train', 'dans le train de Trèves', 'Elle l’a oubliée dans le train', 'le train de Trèves']],
      ['Comment est la valise ?', 'Petite et rouge, avec une étiquette verte.', ['Grande et noire.', 'Petite et bleue.', 'Rouge, avec une étiquette jaune.'], ['petite et rouge', 'une petite valise rouge', 'C’est une petite valise rouge', 'petite, rouge, avec une étiquette verte', 'rouge avec une étiquette verte', 'C’est une petite valise rouge avec une étiquette verte']],
      ['Qu’est-ce qu’il y a dans la valise ?', 'Un vieux pull, une trousse de toilette et un livre.', ['Un appareil photo et des baskets.', 'Une gourde et une lampe de poche.', 'Un sac de couchage.'], ['un vieux pull, une trousse de toilette et un livre', 'un pull, une trousse de toilette et un livre', 'son vieux pull bleu, une trousse de toilette et un livre', 'un vieux pull bleu, une trousse de toilette et un livre']]] },
  { titel: 'Sondage : si tu pouvais partir n’importe où…', text: 'Si tu pouvais partir n’importe où, où irais-tu ? Les élèves de la 7P2 répondent. Malik : « J’irais en Islande. Je verrais des volcans et je me baignerais dans l’eau chaude. » Sara : « Moi, j’aimerais aller à New York. Je visiterais les musées et je monterais en haut d’un gratte-ciel. » Noah : « Je resterais au Luxembourg ! Je ferais du kayak sur la Sûre et je camperais dans le Mullerthal. Ce serait moins cher et plus écologique. »',
    rf: [['Malik irait en Islande.', true, 'Malik : « J’irais en Islande. »'], ['Malik verrait des volcans.', true, 'Je verrais des volcans'], ['Sara voudrait aller à Londres.', false, 'Moi, j’aimerais aller à New York.'], ['Sara visiterait les musées.', true, 'Je visiterais les musées'], ['Noah partirait très loin.', false, 'Je resterais au Luxembourg !'], ['Noah ferait du ski dans le Mullerthal.', false, 'je ferais du kayak sur la Sûre et je camperais dans le Mullerthal']],
    info: [['Où est-ce que Sara aimerait aller ?', 'À New York.', ['En Islande.', 'Au Japon.', 'Au Luxembourg.'], ['à New York', 'New York', 'Elle aimerait aller à New York']],
      ['Qu’est-ce que Noah ferait sur la Sûre ?', 'Du kayak.', ['De la natation.', 'Du vélo.', 'Du bateau à voile.'], ['du kayak', 'kayak', 'Il ferait du kayak', 'faire du kayak']],
      ['Pourquoi est-ce que Noah resterait au Luxembourg ?', 'Ce serait moins cher et plus écologique.', ['Il a peur de l’avion.', 'Il n’aime pas voyager.', 'Il est malade.'], ['moins cher et plus écologique', 'parce que ce serait moins cher et plus écologique', 'parce que ce serait moins cher', 'moins cher', 'plus écologique', 'C’est moins cher et plus écologique']]] },
];
// Drei Aufgaben hintereinander zum selben Text – wie im Test (ein Text, mehrere Fragen)
let leseZ = ganz(0, 14);
const leseText = () => TEXTE[Math.floor(leseZ++ / 3) % TEXTE.length];
const kasten = (tx) => textKasten(tx.titel, esc(tx.text).replace(/ · /g, '<br>'));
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
        soTest(C_RF[0], C_RF[1], '« La classe est partie à Vianden en train. »<small>= Die Klasse ist mit dem Zug nach Vianden gefahren.</small>', '<b>faux</b> – im Text steht: en <b>bus</b>.<small>= mit dem Bus</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Vrai ou faux: auf kleine Wörter achten', kurz: 'Achte auf <b>Zahlen, Orte, Namen</b>, auf <b>ne … pas / ne … personne</b> und darauf, <b>wer</b> etwas sagt.',
      html: () => lead('<b>vrai</b> = richtig · <b>faux</b> = falsch. Ein falscher Satz sieht fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders:') +
        schritte(['Such die <b>Stelle im Text</b>, um die es geht.', 'Vergleiche <b>Wort für Wort</b>: Zahl, Name, Ort, Zeit, ne … pas.', 'Alles gleich → <b>vrai</b>. Ein Wort anders → <b>faux</b>.']) +
        regeln(['Text: „une randonnée de <b>trois</b> heures“ – Satz: „La randonnée a duré <b>trois</b> heures.“ → <b>vrai</b> <span class="pf-leise">= eine Wanderung von drei Stunden – Die Wanderung hat drei Stunden gedauert.</span>', 'Text: „Je fais de la natation <b>trois fois par semaine</b>“ – Satz: „<b>une fois par mois</b>“ → <b>faux</b> <span class="pf-leise">= Ich schwimme dreimal pro Woche. – einmal im Monat</span>', 'Text: „je <b>n’</b>aime <b>pas</b> beaucoup le bruit“ – Satz: „Jade <b>adore</b> le bruit.“ → <b>faux</b> <span class="pf-leise">= Ich mag Lärm nicht besonders. – Jade liebt Lärm.</span>']) +
        achtung('Ein Satz ist nur <b>vrai</b>, wenn <b>alles</b> stimmt. Bei Wünschen achte auf das Konditional: j’<b>irais</b>, je <b>visiterais</b> = ich würde …') +
        soTest(C_RF[0], C_RF[1], '« Jade adore le bruit. »<small>= Jade liebt Lärm.</small>', '<b>faux</b> – im Text steht: je <b>n’</b>aime <b>pas</b> beaucoup le bruit.<small>= Ich mag Lärm nicht besonders.</small>'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Où ?</b> → Ort · <b>Combien de temps ?</b> → Dauer · <b>Pourquoi ?</b> → <b>Parce que</b> … · <b>Comment est … ?</b> → Aussehen, Charakter · <b>Qu’est-ce que … ?</b> → was',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst. Eine kurze Antwort reicht.') +
        tabelle(['Fragewort', 'du suchst', 'Beispiel'], [['<b>Où</b> … ?', 'einen Ort', H('Où est-ce que Sara a oublié sa valise ? – Dans le train.') + de('Wo hat Sara ihren Koffer vergessen? – Im Zug.')], ['<b>Combien de temps</b> … ?', 'eine Dauer', H('Combien de temps a duré le voyage ? – Trois jours.') + de('Wie lange hat die Reise gedauert? – Drei Tage.')],
          ['<b>Pourquoi</b> … ?', 'einen Grund', H('Pourquoi ont-ils visité la maison de Victor Hugo ? – Parce qu’il pleuvait.') + de('Warum haben sie das Haus von Victor Hugo besucht? – Weil es regnete.')], ['<b>Comment est</b> … ?', 'Aussehen, Charakter', H('Comment est Noam ? – Plutôt timide.') + de('Wie ist Noam? – Eher schüchtern.')], ['<b>Qu’est-ce que</b> … ?', 'eine Sache, eine Handlung', H('Qu’est-ce que Noah ferait sur la Sûre ? – Du kayak.') + de('Was würde Noah auf der Sauer machen? – Kajak fahren.')]]) +
        schritte(['<b>Fragewort</b> lesen: Was suchst du?', '<b>Stelle im Text</b> finden.', '<b>Kurz antworten</b>. Bei Pourquoi ? beginnst du mit <b>Parce que</b>.']) +
        achtung('Im Text spricht Noam selbst: « <b>je</b> reste seul » (= ich bleibe allein). In der Antwort schreibst du <b>über</b> ihn: <b>Il</b> reste seul. (= Er bleibt allein.)') +
        soTest(C_INFO[0], C_INFO[1], 'Pourquoi est-ce qu’ils ont visité la maison de Victor Hugo ?<small>= Warum haben sie das Haus von Victor Hugo besucht?</small>', 'Parce qu’il pleuvait.<small>= Weil es regnete.</small>'),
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

// ---------- Etappe 7: Mon texte – un récit de voyage ----------
const E7 = {
  id: 'ecrit', t: 'Mon texte : un récit de voyage', sy: '✍️', farbe: '#2fd3a0', ex: 'Ex. 7', punkte: 8,
  imTest: [['Raconte un voyage (vrai ou imaginaire) en 8 phrases. Utilise le passé composé, l’imparfait, « parce que » et « j’aimerais ».', 'Erzähl in 8 Sätzen von einer Reise (echt oder ausgedacht). Benutze Passé composé, Imparfait, „parce que“ und „j’aimerais“.']],
  regeln: [{ t: 'So erzählst du von einer Reise', kurz: '',
    html: () => lead('Im Test erzählst du von einer Reise: wohin, wie, was du gemacht hast, wie es war – und wohin du gern einmal fahren würdest. Hier baust du den Text <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Amira raconte', 'L’été dernier, j’ai passé une semaine au bord de la mer. Nous avons voyagé en train. Nous avons dormi dans un petit hôtel. Là-bas, nous avons nagé dans la mer. Dans ma valise, j’avais une nouvelle gourde. C’était génial parce qu’il faisait beau. Par contre, le voyage en train était long. La prochaine fois, j’aimerais aller au Japon.') +
      ' ' + hoerKnopf('L’été dernier, j’ai passé une semaine au bord de la mer. Nous avons voyagé en train. Nous avons dormi dans un petit hôtel. Là-bas, nous avons nagé dans la mer. Dans ma valise, j’avais une nouvelle gourde. C’était génial parce qu’il faisait beau. Par contre, le voyage en train était long. La prochaine fois, j’aimerais aller au Japon.') +
      regeln(['Was ihr gemacht habt → Passé composé: nous <b>avons voyagé</b>, nous <b>avons dormi</b>, nous <b>avons visité</b>', 'Wie es war → Imparfait: c’<b>était</b> génial, il <b>faisait</b> beau, j’<b>avais</b> …', 'Ein Wunsch → Konditional: j’<b>aimerais</b> aller …, je <b>voudrais</b> voir …', 'Adjektive: un <b>grand</b> sac de couchage, une <b>nouvelle</b> gourde, mon <b>vieux</b> pull gris']) +
      achtung('Du darfst auch eine ausgedachte Reise beschreiben. Deine Adresse gehört <b>nicht</b> in den Text.') +
      soTest('Raconte un voyage en 8 phrases.', 'Erzähl in 8 Sätzen von einer Reise.', '', 'L’été dernier, j’ai passé … Nous avons voyagé en … C’était génial parce que … La prochaine fois, j’aimerais …') }],
  schreiben: {
    consigne: ['Écris une phrase complète.', 'Schreib einen ganzen Satz.'],
    merken: ['L’été dernier, j’ai passé … · Nous avons voyagé en … · Nous avons dormi … · Là-bas, nous avons …', 'Dans ma valise, j’avais … · C’était génial parce que … · Par contre, …', 'Ein Wunsch: La prochaine fois, j’aimerais aller … (Konditional)'],
    felder: [
      { id: 'ou', frage: 'Wo warst du?', vor: 'L’été dernier, j’ai passé une semaine', beispiele: ['à Vianden', 'au bord de la mer', 'chez mes grands-parents au Portugal', 'à la montagne'], muss: 'pass' },
      { id: 'transport', frage: 'Wie seid ihr gereist?', vor: 'Nous avons voyagé', beispiele: ['en train', 'en bus', 'en voiture', 'en avion'], muss: 'voyag' },
      { id: 'dormir', frage: 'Wo habt ihr geschlafen?', vor: 'Nous avons dormi', beispiele: ['à l’auberge de jeunesse', 'dans un petit hôtel', 'sous une tente', 'chez ma tante'], muss: 'dormi' },
      { id: 'activite', frage: 'Was habt ihr dort gemacht?', vor: 'Là-bas, nous avons', beispiele: ['visité un château', 'fait une randonnée', 'nagé dans la mer', 'pris le télésiège'], muss: 'avons' },
      { id: 'valise', frage: 'Was hattest du im Koffer?', vor: 'Dans ma valise, j’avais', beispiele: ['un grand sac de couchage', 'mon vieux pull gris', 'une petite lampe de poche', 'une nouvelle gourde'], muss: 'avais' },
      { id: 'emotion', frage: 'Wie war es – und warum?', vor: 'C’était génial parce que', beispiele: ['la vue était magnifique', 'il faisait beau', 'j’étais avec mes amis', 'nous avons beaucoup ri'], muss: 'parce|car' },
      { id: 'contre', frage: 'Was war nicht so gut?', vor: 'Par contre,', beispiele: ['il a plu le dernier jour', 'le voyage en bus était long', 'j’ai oublié mon sac dans le bus'], muss: 'par contre' },
      { id: 'reve', frage: 'Wohin möchtest du das nächste Mal fahren?', vor: 'La prochaine fois, j’aimerais aller', beispiele: ['au Japon', 'à Bruxelles', 'en Islande', 'au Canada'], muss: 'aimerais|voudrais' },
    ],
  },
};

export default {
  code: 'TEST-FR7', fach: 'fr', nr: 7, titel: 'Voyages et émotions', thema: 'Conditionnel, si + imparfait, durée et transports, comparer, adjectifs et caractère, émotions, qui/que/où, rapporter des paroles, pronoms, texte inconnu',
  a1: '#6a2d7a', a2: '#cfa8da', sprache: 'fr',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Konditional oder Futur (irais / irai) – woran erkennst du jetzt den Unterschied?', 'Welcher Teil des Tests war heute noch schwer – und wie übst du ihn morgen?'],
  belohnung: ['Hoodie „Voyage“', { art: 'oben', sy: '🧳', wert: '#6a2d7a' }],
};
