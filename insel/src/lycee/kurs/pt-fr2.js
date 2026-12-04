// Prüfungs-Training Français · Module 2 « Moi et les autres » (A1.2: description physique, vêtements et couleurs,
// magasins et produits, nourriture et repas, salutations). Inhalte: Modulheft tools/hefte/inhalt/franzoesisch-m2.mjs
// (accord des adjectifs, couleurs, nombres 70–100, articles partitifs, quantités, prendre/vouloir/pouvoir/aller/partir, tu/vous, son/sa/ses).
// 7 Etappen = 7 Teile des Tests (Ex. 1–7), zusammen 60 Punkte. Stufe 0 = antippen, Stufe 1 = antippen oder Kacheln, ab Stufe 2 = selbst schreiben.
// Getestet wird nur Französisch, erklärt wird auf Deutsch. Personen, Läden und Texte: ausgedacht.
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
const klein1 = (s) => s.charAt(0).toLowerCase() + s.slice(1);
// Satz mit eingesetzter Lösung (ohne Leerzeichen nach j’, l’, d’) – als Text und mit fetter Lösung
const voll = (s, r) => s.replace('___', r).replace(/’ /g, '’');
const fett = (s, r) => esc(s).replace('___', '<b>' + esc(r) + '</b>').replace(/’<\/b> /g, '’</b>');
// Französisches Beispiel mit 🔊
const fr = (s) => s + ' ' + hoerKnopf(s);
const hoerAlle = (t, was = 'Alle Formen anhören') => '<p class="kr-leise">' + hoerKnopf(t) + ' ' + was + '</p>';
// Lückensatz: bis Stufe 1 antippen, ab Stufe 2 selbst schreiben
function LK(b, { satz, r, falsche = [], warum, consigne, hinweis, klein = '', alt = [], optionen = null }) {
  const hoerNach = voll(satz, r);
  if (b < 2) return W(lueckeSatz(satz) + (klein ? ' <small>(' + klein + ')</small>' : ''), r, falsche, warum, { consigne, hoerNach, ...(optionen ? { optionen } : {}) });
  return TL(hinweis, satz, [r, ...alt], warum, { consigne, hoerNach });
}
// Satz in Kacheln: Satzzeichen hängen am Wort davor, der Schlusspunkt fällt weg
const kachelnAus = (s) => s.replace(/\s*[.?!]$/, '').split(' ').reduce((a, w) => (/^[!?:,]$/.test(w) && a.length ? (a[a.length - 1] += ' ' + w, a) : (a.push(w), a)), []);

// ---------- Etappe 1: Décrire une personne ----------
const ADJ = { grand: ['grand', 'grande', 'grands', 'grandes'], petit: ['petit', 'petite', 'petits', 'petites'], blond: ['blond', 'blonde', 'blonds', 'blondes'], brun: ['brun', 'brune', 'bruns', 'brunes'],
  content: ['content', 'contente', 'contents', 'contentes'], mignon: ['mignon', 'mignonne', 'mignons', 'mignonnes'], roux: ['roux', 'rousse', 'roux', 'rousses'], long: ['long', 'longue', 'longs', 'longues'],
  court: ['court', 'courte', 'courts', 'courtes'], frisé: ['frisé', 'frisée', 'frisés', 'frisées'], gris: ['gris', 'grise', 'gris', 'grises'], vert: ['vert', 'verte', 'verts', 'vertes'], noir: ['noir', 'noire', 'noirs', 'noires'] };
const ADJ_FEHL = { mignon: ['mignone'], roux: ['rouxs', 'rouse'], long: ['longe'], gris: ['griss'], frisé: ['friséé'] };
const ART = ['masculin singulier (il)', 'féminin singulier (elle)', 'masculin pluriel (ils)', 'féminin pluriel (elles)'];
const ACCORD = [['Zoé est assez ___.', 'grand', 1, 'Zoé = elle'], ['Lou est ___ et elle a les cheveux frisés.', 'petit', 1, 'Lou = elle'], ['Emma est ___ : elle a les cheveux bruns.', 'brun', 1, 'Emma = elle'],
  ['Le professeur est très ___.', 'grand', 0, 'le professeur = il'], ['Tom est ___ : il a les cheveux blonds.', 'blond', 0, 'Tom = il'], ['Ma cousine est très ___ aujourd’hui.', 'content', 1, 'ma cousine = elle'],
  ['La petite sœur de Noah est très ___.', 'mignon', 1, 'la sœur = elle'], ['Les garçons de ma classe sont ___.', 'grand', 2, 'les garçons = ils'], ['Yusuf et Ben sont très ___.', 'content', 2, 'Yusuf et Ben = ils'],
  ['Mia et Lina sont ___.', 'blond', 3, 'Mia et Lina = elles'], ['Mes cousines sont assez ___.', 'petit', 3, 'mes cousines = elles'], ['Zoé a les cheveux ___.', 'roux', 2, 'les cheveux = masculin pluriel'],
  ['Lou a les cheveux ___.', 'frisé', 2, 'les cheveux = masculin pluriel'], ['Le professeur a les cheveux ___.', 'gris', 2, 'les cheveux = masculin pluriel'], ['Ma mère a les cheveux ___.', 'long', 2, 'les cheveux = masculin pluriel'],
  ['Zoé a les yeux ___.', 'vert', 2, 'les yeux = masculin pluriel'], ['C’est une fille ___ avec des lunettes.', 'roux', 1, 'une fille = féminin'], ['Mon oncle a une barbe ___.', 'noir', 1, 'une barbe = féminin'],
  ['Emma a les cheveux ___ et bruns.', 'court', 2, 'les cheveux = masculin pluriel']];
const ESTA = [['Le professeur ___ très grand.', 'est'], ['Il ___ les cheveux gris.', 'a'], ['Zoé ___ les yeux verts.', 'a'], ['Lou ___ petite et un peu timide.', 'est'], ['Ma sœur ___ six ans.', 'a'],
  ['Les filles ___ les cheveux longs.', 'ont'], ['Les garçons ___ très contents.', 'sont'], ['Mon oncle ___ une barbe.', 'a'], ['Mes cousins ___ grands et blonds.', 'sont'], ['Mia et Lina ___ les yeux bleus.', 'ont'],
  ['Mon frère ___ treize ans.', 'a'], ['Le bébé ___ très mignon.', 'est'], ['Mes grands-parents ___ les cheveux gris.', 'ont']];
const ESTA_WARUM = { est: 'Wie ist die Person (Größe, Charakter)? → <b>être</b>', sont: 'Wie sind die Personen (Größe, Charakter)? → <b>être</b>, Mehrzahl', a: 'Haare, Augen, Bart oder Alter → <b>avoir</b>', ont: 'Haare, Augen oder Alter → <b>avoir</b>, Mehrzahl' };
const INT = [['Le pull est ___ petit. Je prends la taille M.', 'trop', 'zu klein'], ['Il est ___ timide.', 'un peu', 'ein bisschen schüchtern'], ['Zoé est ___ grande.', 'assez', 'ziemlich groß'],
  ['M. Girard est ___ grand : deux mètres !', 'très', 'sehr groß'], ['Les baskets coûtent 150 euros. C’est ___ cher pour moi !', 'trop', 'zu teuer'], ['Je suis ___ fatigué ce matin.', 'un peu', 'ein bisschen müde'],
  ['Ma grand-mère est ___ contente de me voir.', 'très', 'sehr froh'], ['Le jean est ___ grand. Je ne peux pas le porter.', 'trop', 'zu groß'], ['Tom est ___ petit pour son âge.', 'assez', 'ziemlich klein'],
  ['Ma petite sœur est ___ drôle.', 'très', 'sehr lustig']];
const DECR = [
  { k: ['Elle', 'a', 'les cheveux', 'longs', 'et', 'roux'], alt: ['Elle a les cheveux roux et longs'], stich: 'elle · avoir · les cheveux · long · et · roux', falsch: ['Elle est les cheveux longs et roux.', 'Elle a les cheveux long et roux.', 'Elle a cheveux longs et roux.'] },
  { k: ['Il', 'a', 'les yeux', 'bleus'], alt: [], stich: 'il · avoir · les yeux · bleu', falsch: ['Il est les yeux bleus.', 'Il a les yeux bleu.', 'Il a les bleus yeux.'] },
  { k: ['Lou', 'est', 'petite', 'et', 'timide'], alt: ['Lou est timide et petite'], stich: 'Lou · être · petit · et · timide', falsch: ['Lou a petite et timide.', 'Lou est petit et timide.', 'Lou est petites et timides.'] },
  { k: ['Le professeur', 'est', 'très', 'grand'], alt: [], stich: 'le professeur · être · très · grand', falsch: ['Le professeur a très grand.', 'Le professeur est grand très.', 'Le professeur est très grande.'] },
  { k: ['Zoé', 'porte', 'des lunettes'], alt: [], stich: 'Zoé · porter · des lunettes', falsch: ['Zoé porter des lunettes.', 'Zoé portes des lunettes.', 'Zoé est des lunettes.'] },
  { k: ['Mon oncle', 'a', 'une barbe', 'et', 'les cheveux', 'gris'], alt: ['Mon oncle a les cheveux gris et une barbe'], stich: 'mon oncle · avoir · une barbe · et · les cheveux · gris', falsch: ['Mon oncle est une barbe et les cheveux gris.', 'Mon oncle a un barbe et les cheveux gris.', 'Mon oncle a une barbe et les gris cheveux.'] },
  { k: ['Mes cousines', 'sont', 'grandes', 'et', 'blondes'], alt: ['Mes cousines sont blondes et grandes'], stich: 'mes cousines · être · grand · et · blond', falsch: ['Mes cousines sont grands et blonds.', 'Mes cousines ont grandes et blondes.', 'Mes cousines est grandes et blondes.'] },
  { k: ['Il', 'est', 'un peu', 'timide'], alt: [], stich: 'il · être · un peu · timide', falsch: ['Il est timide un peu.', 'Il a un peu timide.', 'Il est un peu timides.'] },
  { k: ['Emma', 'a', 'les cheveux', 'courts', 'et', 'bruns'], alt: ['Emma a les cheveux bruns et courts'], stich: 'Emma · avoir · les cheveux · court · et · brun', falsch: ['Emma est les cheveux courts et bruns.', 'Emma a les cheveux court et brun.', 'Emma a les courts cheveux et bruns.'] }];
const C_ACC = ['Complète avec la bonne forme de l’adjectif.', 'Ergänze die richtige Form des Adjektivs.'];
const C_ESTA = ['Complète avec est, a, sont ou ont.', 'Ergänze est, a, sont oder ont.'];
const C_INT = ['Complète avec un peu, assez, très ou trop.', 'Ergänze un peu, assez, très oder trop.'];
const C_DECR = ['Décris la personne. Écris des phrases complètes.', 'Beschreib die Person. Schreib ganze Sätze.'];
const E1 = {
  id: 'portrait', t: 'Décrire une personne', sy: '👤', farbe: '#5ec8ff', ex: 'Ex. 1', punkte: 10,
  imTest: [C_ACC, C_ESTA, C_DECR],
  regeln: [
    { t: 'Für elle: + e', kurz: 'il est grand · elle est grand<b>e</b>. Endet das Adjektiv schon auf <b>-e</b>, bleibt es gleich: timide → timide.',
      html: () => lead('Ein <b>Adjektiv</b> (Eigenschaftswort wie groß, klein, blond) passt sich der Person an. Für ein Mädchen oder eine Frau (<b>elle</b>) hängst du meistens ein <b>-e</b> an.') +
        tabelle(['il (masculin)', 'elle (féminin)'], [['grand', 'grand<b>e</b>'], ['petit', 'petit<b>e</b>'], ['blond', 'blond<b>e</b>'], ['brun', 'brun<b>e</b>'], ['content', 'content<b>e</b>'], ['timide', 'timide (hat schon ein e)']]) +
        regeln([fr('Le professeur est grand.'), fr('Zoé est grand<b>e</b>.'), fr('Ma cousine est très content<b>e</b>.')]) +
        trick('Hör genau hin: Bei <b>grand</b> ist das d stumm, bei <b>grande</b> hörst du es. So erkennst du die weibliche Form.') +
        achtung('Ein paar Adjektive sind besonders: mignon → mignon<b>ne</b> · roux → rou<b>sse</b> · long → long<b>ue</b>.') +
        soTest(C_ACC[0], C_ACC[1], 'Zoé est assez ' + L + '. <small>(grand)</small>', 'Zoé est assez <b>grande</b>.'),
      aufgaben: ['accord', 'accord'] },
    { t: 'Mehrzahl: + s', kurz: 'ils sont grand<b>s</b> · elles sont grand<b>es</b> · <b>les cheveux</b> und <b>les yeux</b> sind männlich Mehrzahl: les cheveux long<b>s</b>, les yeux vert<b>s</b>.',
      html: () => lead('Sprichst du über <b>mehrere</b>, kommt noch ein <b>-s</b> dazu. Wichtig: <b>les cheveux</b> (die Haare) und <b>les yeux</b> (die Augen) sind <b>männlich</b> und <b>Mehrzahl</b>.') +
        tabelle(['', 'masculin', 'féminin'], [['singulier', 'grand', 'grand<b>e</b>'], ['pluriel', 'grand<b>s</b>', 'grand<b>es</b>']]) +
        regeln([fr('Les garçons sont grand<b>s</b>.'), fr('Mia et Lina sont blond<b>es</b>.'), fr('Elle a les cheveux long<b>s</b> et les yeux vert<b>s</b>.')]) +
        achtung('Endet das Adjektiv schon auf <b>-s</b> oder <b>-x</b>, kommt nichts dazu: les cheveux gri<b>s</b> · les cheveux rou<b>x</b>.') +
        trick('Ein Junge und ein Mädchen zusammen = <b>ils</b> → männliche Mehrzahl: Lina et Tom sont grand<b>s</b>.'),
      aufgaben: ['accord', 'decrire'] },
    { t: 'est oder a?', kurz: 'Wie ist sie? → <b>être</b>: Elle <b>est</b> grande. · Haare, Augen, Alter → <b>avoir</b>: Elle <b>a</b> les cheveux longs. · Kleidung, Brille → <b>porter</b>: Elle <b>porte</b> des lunettes.',
      html: () => lead('Für Größe und Charakter nimmst du <b>être</b> (sein). Für Haare, Augen, Bart und Alter nimmst du <b>avoir</b> (haben) – genau wie auf Deutsch: Sie <b>hat</b> lange Haare.') +
        tabelle(['Verb', 'wofür?', 'Beispiel'], [['<b>être</b>', 'Größe, Charakter', 'Il <b>est</b> grand. · Elle <b>est</b> timide.'], ['<b>avoir</b>', 'Haare, Augen, Bart, Alter', 'Elle <b>a</b> les yeux verts. · Il <b>a</b> une barbe.'], ['<b>porter</b>', 'Kleidung, Brille', 'Zoé <b>porte</b> des lunettes.']]) +
        regeln([fr('Il <b>est</b> grand et il <b>a</b> les cheveux gris.'), fr('Les filles <b>ont</b> les cheveux longs. Elles <b>sont</b> contentes.')]) +
        achtung('Nicht: „Elle <s>est</s> les cheveux longs.“ Bei Haaren und Augen immer <b>avoir</b>: il <b>a</b>, ils <b>ont</b>.') +
        soTest(C_ESTA[0], C_ESTA[1], 'Il ' + L + ' les cheveux gris.', 'Il <b>a</b> les cheveux gris.'),
      aufgaben: ['estA', 'estA', 'decrire'] },
    { t: 'un peu, assez, très, trop', kurz: '<b>un peu</b> = ein bisschen · <b>assez</b> = ziemlich · <b>très</b> = sehr · <b>trop</b> = zu. Das Wort steht <b>vor</b> dem Adjektiv.',
      html: () => lead('Mit diesen kleinen Wörtern sagst du, <b>wie stark</b> etwas ist. Sie stehen direkt <b>vor</b> dem Adjektiv.') +
        tabelle(['Wort', 'Deutsch', 'Beispiel'], [['un peu', 'ein bisschen', fr('Il est <b>un peu</b> timide.')], ['assez', 'ziemlich', fr('Elle est <b>assez</b> grande.')], ['très', 'sehr', fr('Il est <b>très</b> grand.')], ['trop', 'zu (ein Problem!)', fr('Le pull est <b>trop</b> petit.')]]) +
        achtung('<b>trop</b> heißt „zu“: Le pull est trop petit = Der Pulli ist zu klein, er passt nicht. Jugendliche sagen manchmal „trop mignon“ für „sehr süß“ – im Test heißt <b>trop</b> aber „zu“.') +
        trick('Beschreibe Menschen immer freundlich. Man macht sich nie über das Aussehen von jemandem lustig.'),
      aufgaben: ['intens', 'intens'] },
  ],
  karten: {
    accord: { t: 'grand, grande, grands …', gen: (b) => {
      const [satz, a, i, wer] = zufall(ACCORD), r = ADJ[a][i];
      const warum = wer + ' → ' + ART[i] + ' → <b>' + esc(r) + '</b>: ' + fett(satz, r);
      return LK(b, { satz, r, falsche: [...ADJ[a], ...(ADJ_FEHL[a] || [])], warum, consigne: C_ACC, klein: a, hinweis: 'Ergänze die richtige Form von <b>' + a + '</b>.' });
    } },
    estA: { t: 'est, a, sont oder ont?', gen: (b) => {
      const [satz, r] = zufall(ESTA);
      return LK(b, { satz, r, warum: ESTA_WARUM[r] + ': ' + fett(satz, r), consigne: C_ESTA, optionen: ['est', 'a', 'sont', 'ont'], hinweis: 'Ergänze: <b>est, a, sont</b> oder <b>ont</b>?' });
    } },
    intens: { t: 'un peu, assez, très, trop', gen: (b) => {
      const [satz, r, de] = zufall(INT);
      return LK(b, { satz, r, warum: '„' + de + '“ → <b>' + r + '</b>: ' + fett(satz, r), consigne: C_INT, klein: '= ' + de, optionen: ['un peu', 'assez', 'très', 'trop'], hinweis: 'Ergänze: <b>' + de + '</b>' });
    } },
    decrire: { t: 'Eine Person beschreiben', gen: (b) => {
      const d = zufall(DECR), s = d.k.join(' ') + '.';
      const warum = '<b>' + esc(s) + '</b> – Haare und Augen mit <b>avoir</b>, Größe mit <b>être</b>; das Adjektiv passt sich an und steht hinter dem Nomen.';
      if (b === 0) return W('Welcher Satz ist richtig? <small>(' + esc(d.stich) + ')</small>', s, d.falsch, warum, { consigne: C_DECR, hoerNach: s });
      if (b === 1) return K('Bau den Satz: <b>' + esc(d.stich) + '</b>', d.k, [d.k.join(' '), ...d.alt], warum, { consigne: C_DECR, hoerNach: s });
      return T('Schreib den Satz: <b>' + esc(d.stich) + '</b>', [s, ...d.alt.map((x) => x + '.')], warum, { breit: true, consigne: C_DECR, hoerNach: s });
    } },
  },
  test: () => [['accord', 1], ['accord', 1], ['accord', 1], ['accord', 1], ['estA', 1], ['estA', 1], ['intens', 1], ['intens', 1], ['decrire', 2]],
  spiel: { t: 'Accord-Blitz', sy: '⚡', was: 'grand, grande oder grands? est oder a? Tipp schnell die richtige Form.', karten: ['accord', 'estA', 'intens'] },
};

// ---------- Etappe 2: Vêtements, couleurs, prix ----------
const COUL = { vert: ['vert', 'verte', 'verts', 'vertes'], noir: ['noir', 'noire', 'noirs', 'noires'], bleu: ['bleu', 'bleue', 'bleus', 'bleues'], gris: ['gris', 'grise', 'gris', 'grises'],
  blanc: ['blanc', 'blanche', 'blancs', 'blanches'], jaune: ['jaune', 'jaune', 'jaunes', 'jaunes'], rouge: ['rouge', 'rouge', 'rouges', 'rouges'], rose: ['rose', 'rose', 'roses', 'roses'] };
const COUL_FEHL = { blanc: ['blance', 'blances'], gris: ['griss'] };
const KLEID = [['Mia porte une veste ___.', 'vert', 1, 'la veste = féminin'], ['J’ai des chaussures ___.', 'noir', 3, 'les chaussures = féminin pluriel'], ['Tu aimes ma casquette ___ ?', 'bleu', 1, 'la casquette = féminin'],
  ['Il a deux pulls ___.', 'gris', 2, 'les pulls = masculin pluriel'], ['Les baskets ___ coûtent 49,90 euros.', 'blanc', 3, 'les baskets = féminin pluriel'], ['Yusuf porte un manteau ___.', 'vert', 0, 'le manteau = masculin'],
  ['Je cherche une chemise ___.', 'blanc', 1, 'la chemise = féminin'], ['Lina porte des chaussettes ___.', 'rose', 3, 'les chaussettes = féminin pluriel'], ['Mon frère a des jeans ___.', 'noir', 2, 'les jeans = masculin pluriel'],
  ['Elle porte une jupe ___.', 'gris', 1, 'la jupe = féminin'], ['Il porte un bonnet ___.', 'blanc', 0, 'le bonnet = masculin'], ['Ben a des tee-shirts ___.', 'bleu', 2, 'les tee-shirts = masculin pluriel'],
  ['Les écharpes ___ sont en solde.', 'rouge', 3, 'les écharpes = féminin pluriel'], ['Emma porte une robe ___.', 'noir', 1, 'la robe = féminin']];
const PLACE = [['ein blauer Pulli', 'le pull · bleu', 'un pull bleu', ['un bleu pull', 'un pull bleue', 'une pull bleue'], 'bleue'],
  ['eine grüne Jacke', 'la veste · vert', 'une veste verte', ['une verte veste', 'une veste vert', 'un veste vert'], 'vert'],
  ['schwarze Turnschuhe', 'les baskets · noir', 'des baskets noires', ['des noires baskets', 'des baskets noirs', 'des baskets noire'], 'noirs'],
  ['ein weißes T-Shirt', 'le tee-shirt · blanc', 'un tee-shirt blanc', ['un blanc tee-shirt', 'un tee-shirt blanche', 'une tee-shirt blanc'], 'blanche'],
  ['eine graue Mütze', 'le bonnet · gris', 'un bonnet gris', ['un gris bonnet', 'un bonnet grise', 'une bonnet grise'], 'grise'],
  ['gelbe Socken', 'les chaussettes · jaune', 'des chaussettes jaunes', ['des jaunes chaussettes', 'des chaussettes jaune', 'des chaussette jaunes'], 'jaune'],
  ['eine rote Kappe', 'la casquette · rouge', 'une casquette rouge', ['une rouge casquette', 'une casquette rouges', 'un casquette rouge'], 'rouges'],
  ['ein schwarzer Schal', 'l’écharpe (f.) · noir', 'une écharpe noire', ['une noire écharpe', 'une écharpe noir', 'un écharpe noir'], 'noir'],
  ['ein weißes Hemd', 'la chemise · blanc', 'une chemise blanche', ['une blanche chemise', 'une chemise blanc', 'une chemise blanches'], 'blanc']];
const EINH = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const ZEHNER = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
function nombre(n) {
  if (n < 20) return EINH[n];
  if (n < 70) { const z = Math.floor(n / 10), e = n % 10; return ZEHNER[z] + (e === 0 ? '' : e === 1 ? ' et un' : '-' + EINH[e]); }
  if (n < 80) return 'soixante' + (n === 71 ? ' et onze' : '-' + EINH[n - 60]);
  if (n === 80) return 'quatre-vingts';
  if (n < 100) return 'quatre-vingt-' + EINH[n - 80];
  return 'cent';
}
function nombreFalsch(n) {
  const f = [];
  if (n >= 71 && n <= 79) f.push('soixante-dix-' + EINH[n - 70]);
  if (n >= 91 && n <= 99) f.push('quatre-vingt-dix-' + EINH[n - 90]);
  if (n >= 81 && n <= 89) f.push('quatre-vingts-' + EINH[n - 80]);
  if (n === 71) f.push('soixante-onze');
  if (n === 80) f.push('quatre-vingt');
  if (n === 81) f.push('quatre-vingt et un');
  if (n === 90) f.push('quatre-vingts-dix');
  f.push(nombre(n - 10));
  f.push(n < 90 ? nombre(n + 10) : nombre(n - 20));
  if (n < 80) f.push(nombre(n + 20));
  return f.filter((x) => x !== nombre(n));
}
const zahlWarum = (n) => (n < 80 ? n + ' = 60 + ' + (n - 60) + ' → soixante + ' + EINH[n - 60] : n === 80 ? '80 = 4 × 20 → quatre-vingt<b>s</b> (mit s)' : n + ' = 80 + ' + (n - 80) + ' → quatre-vingt + ' + EINH[n - 80] + ' (ohne s)') + ' = <b>' + nombre(n) + '</b>';
const PRODUKT = [['Le manteau', 'coûte'], ['La veste d’hiver', 'coûte'], ['Le blouson', 'coûte'], ['Les baskets', 'coûtent'], ['La robe', 'coûte'], ['Les chaussures', 'coûtent'], ['Le sac à dos', 'coûte'], ['Le jean', 'coûte']];
const ER_END = { je: 'e', tu: 'es', il: 'e', nous: 'ons', vous: 'ez', ils: 'ent' };
const PERS = { je: 'je / j’', tu: 'tu', il: 'il / elle / on', nous: 'nous', vous: 'vous', ils: 'ils / elles' };
const ER = [['Je ___ un jean et un sweat.', 'porter', 'je'], ['Tu ___ un bonnet aujourd’hui ?', 'porter', 'tu'], ['Elle ___ une veste rouge.', 'porter', 'il'], ['Nous ___ des baskets blanches.', 'porter', 'nous'],
  ['Vous ___ une cravate, Monsieur ?', 'porter', 'vous'], ['Les élèves ___ un maillot de sport.', 'porter', 'ils', 'les élèves = ils'], ['Yusuf ___ un sweat à capuche.', 'chercher', 'il', 'Yusuf = il'],
  ['Vous ___ quelque chose, Madame ?', 'chercher', 'vous'], ['Le sweat ___ 25 euros.', 'coûter', 'il', 'le sweat = il'], ['Les baskets ___ 49,90 euros.', 'coûter', 'ils', 'les baskets = elles'],
  ['Tu ___ le sweat bleu ou le gris ?', 'aimer', 'tu'], ['Mes amis ___ les soldes.', 'adorer', 'ils', 'mes amis = ils'], ['Nous ___ un cadeau pour Lina.', 'chercher', 'nous'], ['Je ___ la veste noire.', 'aimer', 'je']];
const C_COUL = ['Accorde la couleur.', 'Pass die Farbe an das Nomen an.'];
const C_PLACE = ['Écris en français : le vêtement et la couleur.', 'Schreib auf Französisch: Kleidungsstück und Farbe.'];
const C_PRIX = ['Écris le prix en lettres.', 'Schreib den Preis in Buchstaben.'];
const C_ER = ['Conjugue le verbe au présent.', 'Konjugiere das Verb im Präsens.'];
const E2 = {
  id: 'vetements', t: 'Vêtements, couleurs, prix', sy: '👕', farbe: '#ffd166', ex: 'Ex. 2', punkte: 8,
  imTest: [C_COUL, C_PRIX, C_ER],
  regeln: [
    { t: 'Die Farbe passt sich an', kurz: 'un pull vert · une veste vert<b>e</b> · des baskets vert<b>es</b>. Ausnahme: blanc → blan<b>che</b>. Mit -e am Ende bleibt es: une veste rouge.',
      html: () => lead('Eine Farbe ist ein Adjektiv. Sie passt sich dem Kleidungsstück an: männlich oder weiblich, eins oder mehrere.') +
        tabelle(['masculin', 'féminin', 'pluriel'], [['un pull vert', 'une veste vert<b>e</b>', 'des baskets vert<b>es</b>'], ['un pull noir', 'une veste noir<b>e</b>', 'des baskets noir<b>es</b>'], ['un pull gris', 'une veste gris<b>e</b>', 'des pulls gris'], ['un pull blanc', 'une veste blan<b>che</b>', 'des baskets blan<b>ches</b>'], ['un pull rouge', 'une veste rouge', 'des baskets rouge<b>s</b>']]) +
        hoerAlle('un pull vert, une veste verte, des baskets vertes. Un pull blanc, une veste blanche, des baskets blanches.', 'Beispiele anhören') +
        achtung('<b>marron</b> und <b>orange</b> ändern sich nie: des chaussures marron, une veste orange.') +
        soTest(C_COUL[0], C_COUL[1], 'Mia porte une veste ' + L + '. <small>(vert)</small>', 'Mia porte une veste <b>verte</b>.'),
      aufgaben: ['couleur', 'couleur'] },
    { t: 'Die Farbe steht hinter dem Nomen', kurz: 'un pull <b>bleu</b> – nicht „un bleu pull“. Auf Deutsch ist es umgekehrt: ein <b>blauer</b> Pulli.',
      html: () => lead('Auf Deutsch steht die Farbe <b>vor</b> dem Nomen, auf Französisch <b>dahinter</b>.') +
        tabelle(['Deutsch', 'Français'], [['ein <b>blauer</b> Pulli', fr('un pull <b>bleu</b>')], ['eine <b>grüne</b> Jacke', fr('une veste <b>verte</b>')], ['<b>weiße</b> Turnschuhe', fr('des baskets <b>blanches</b>')]]) +
        achtung('Das Geschlecht ist nicht immer wie auf Deutsch: <b>die</b> Mütze = <b>le</b> bonnet · <b>der</b> Schal = <b>l’écharpe</b> (féminin).'),
      aufgaben: ['place', 'place'] },
    { t: 'Die Zahlen von 70 bis 99', kurz: '70 = <b>soixante-dix</b> (60 + 10) · 71 = soixante <b>et</b> onze · 80 = <b>quatre-vingts</b> (4 × 20) · 81 = quatre-vingt-un · 90 = <b>quatre-vingt-dix</b> (80 + 10)',
      html: () => lead('Ab 70 rechnet das Französische: <b>60 + 10</b>, <b>4 × 20</b>, <b>4 × 20 + 10</b>.') +
        tabelle(['Zahl', 'so rechnet man', 'en lettres'], [['70', '60 + 10', 'soixante-dix'], ['71', '60 + 11', 'soixante <b>et</b> onze'], ['75', '60 + 15', 'soixante-quinze'], ['80', '4 × 20', 'quatre-vingt<b>s</b>'], ['81', '4 × 20 + 1', 'quatre-vingt-un'], ['90', '4 × 20 + 10', 'quatre-vingt-dix'], ['99', '4 × 20 + 19', 'quatre-vingt-dix-neuf']]) +
        hoerAlle('soixante-dix, soixante et onze, soixante-quinze, quatre-vingts, quatre-vingt-un, quatre-vingt-dix, quatre-vingt-dix-neuf', 'Zahlen anhören') +
        regeln([fr('Le manteau coûte soixante-dix-neuf euros.'), fr('Il coûte combien ? – Il coûte quatre-vingt-cinq euros.')]) +
        achtung('Nur <b>80</b> hat ein s: quatre-vingt<b>s</b>. Bei 81, 85, 92 … ohne s: quatre-vingt-cinq. In Belgien und in der Schweiz sagt man auch septante (70) und nonante (90).') +
        soTest(C_PRIX[0], C_PRIX[1], 'Le manteau coûte 79 €.', 'soixante-dix-neuf euros'),
      aufgaben: ['prix', 'prix'] },
    { t: 'porter und die Verben auf -er', kurz: 'je port<b>e</b> · tu port<b>es</b> · il port<b>e</b> · nous port<b>ons</b> · vous port<b>ez</b> · ils port<b>ent</b> – genauso chercher, aimer, coûter.',
      html: () => lead('<b>porter</b> heißt tragen (Kleidung). Es ist ein Verb auf <b>-er</b>: Du nimmst den Stamm (port<s>er</s>) und hängst die Endung an.') +
        tabelle(['', 'porter', 'chercher'], [['je', 'port<b>e</b>', 'cherch<b>e</b>'], ['tu', 'port<b>es</b>', 'cherch<b>es</b>'], ['il / elle / on', 'port<b>e</b>', 'cherch<b>e</b>'], ['nous', 'port<b>ons</b>', 'cherch<b>ons</b>'], ['vous', 'port<b>ez</b>', 'cherch<b>ez</b>'], ['ils / elles', 'port<b>ent</b>', 'cherch<b>ent</b>']]) +
        hoerAlle('je porte, tu portes, il porte, nous portons, vous portez, ils portent') +
        trick('je porte, tu portes, il porte und ils portent klingen <b>gleich</b>. Schau beim Schreiben genau, wer es tut.') +
        achtung('Ein Nomen in der Mehrzahl ist wie <b>ils / elles</b>: Les baskets coût<b>ent</b> 49,90 euros.'),
      aufgaben: ['porter', 'porter'] },
  ],
  karten: {
    couleur: { t: 'Farben anpassen', gen: (b) => {
      const [satz, c, i, info] = zufall(KLEID), r = COUL[c][i];
      const warum = info + ' → <b>' + r + '</b>' + (c === 'blanc' && i % 2 ? ' (blanc → blan<b>che</b>)' : '') + ': ' + fett(satz, r);
      return LK(b, { satz, r, falsche: [...COUL[c], ...(COUL_FEHL[c] || [])], warum, consigne: C_COUL, klein: c, hinweis: 'Ergänze die Farbe <b>' + c + '</b> in der richtigen Form.' });
    } },
    place: { t: 'Kleidung und Farbe', gen: (b) => {
      const [de, hilfe, r, falsch, extra] = zufall(PLACE);
      const warum = 'Die Farbe steht hinter dem Nomen und passt sich an: <b>' + esc(r) + '</b>.';
      if (b === 0) return W('Wie sagt man auf Französisch: <b>' + esc(de) + '</b>?', r, falsch, warum, { consigne: C_PLACE, hoerNach: r });
      const folge = r.split(' ');
      if (b === 1) return { typ: 'kacheln', frage: 'Bau auf Französisch: <b>' + esc(de) + '</b>', kacheln: mischen([...folge, extra]), folge, loesungen: [r], warum, consigne: C_PLACE, hoerNach: r };
      return T('Schreib auf Französisch: <b>' + esc(de) + '</b> <small>(' + esc(hilfe) + ')</small>', r, warum, { breit: true, consigne: C_PLACE, hoerNach: r });
    } },
    prix: { t: 'Preise von 70 bis 99', gen: (b) => {
      const n = ganz(70, 99), [p, v] = zufall(PRODUKT), w = nombre(n), warum = zahlWarum(n) + '.';
      if (b < 2) return W('<b>' + esc(p) + ' ' + v + ' ' + n + ' €.</b> Wie schreibt man den Preis?', w, nombreFalsch(n), warum, { consigne: C_PRIX, hoerNach: p + ' ' + v + ' ' + w + ' euros.' });
      return T('Schreib den Preis in Buchstaben: <b>' + n + ' €</b>', [...new Set([w, w.replace(/ et /g, '-et-'), w + ' euros'])], warum, { vor: p + ' ' + v, nach: 'euros.', breit: true, consigne: C_PRIX, hoerNach: p + ' ' + v + ' ' + w + ' euros.' });
    } },
    porter: { t: 'Verben auf -er: porter …', gen: (b) => {
      const [satz, v, p, wer] = zufall(ER), st = v.slice(0, -2), r = st + ER_END[p];
      const warum = (wer ? wer + ' → ' : '') + '<b>' + PERS[p] + '</b> → Endung <b>-' + ER_END[p] + '</b>: ' + fett(satz, r);
      return LK(b, { satz, r, falsche: [...new Set(Object.values(ER_END).map((e) => st + e)), v], warum, consigne: C_ER, klein: v, hinweis: 'Ergänze das Verb <b>' + v + '</b>.' });
    } },
  },
  test: () => [['couleur', 1], ['couleur', 1], ['couleur', 1], ['place', 1], ['prix', 1], ['prix', 1], ['porter', 1], ['porter', 1]],
  spiel: { t: 'Couleur-Blitz', sy: '🎨', was: 'verte oder vertes? Welcher Preis? Tipp schnell die richtige Form.', karten: ['couleur', 'prix', 'porter'] },
};

// ---------- Etappe 3: Manger et acheter ----------
const PART = [['Je prends ___ jus d’orange.', 'du', 'le jus = masculin'], ['Tu veux ___ confiture ?', 'de la', 'la confiture = féminin'], ['Il boit ___ eau.', 'de l’', 'l’eau beginnt mit einem Vokal'],
  ['Nous mangeons ___ crêpes.', 'des', 'les crêpes = Mehrzahl'], ['Elle prend ___ fromage.', 'du', 'le fromage = masculin'], ['Le matin, je mange ___ pain.', 'du', 'le pain = masculin'],
  ['À midi, il y a ___ soupe.', 'de la', 'la soupe = féminin'], ['Amira mange ___ couscous.', 'du', 'le couscous = masculin'], ['Tu veux ___ eau gazeuse ?', 'de l’', 'l’eau beginnt mit einem Vokal'],
  ['Au goûter, je mange ___ biscuits.', 'des', 'les biscuits = Mehrzahl'], ['Je bois ___ lait.', 'du', 'le lait = masculin'], ['On achète ___ viande à la boucherie.', 'de la', 'la viande = féminin'],
  ['Il y a ___ frites à la cantine.', 'des', 'les frites = Mehrzahl'], ['Je mets ___ huile dans la salade.', 'de l’', 'l’huile beginnt mit einem stummen h + Vokal']];
const NEG = [['Je mange du poulet.', 'Je ne mange pas de poulet.', ['Je ne mange pas du poulet.', 'Je ne pas mange de poulet.', 'Je ne mange de poulet pas.'], 'du'],
  ['Il boit de l’eau.', 'Il ne boit pas d’eau.', ['Il ne boit pas de eau.', 'Il ne boit d’eau pas.', 'Il boit ne pas d’eau.'], 'de l’eau'],
  ['Nous mangeons des frites.', 'Nous ne mangeons pas de frites.', ['Nous ne mangeons pas des frites.', 'Nous ne mangeons pas frites.', 'Nous mangeons ne pas de frites.'], 'des'],
  ['Elle prend du sucre.', 'Elle ne prend pas de sucre.', ['Elle ne prend pas du sucre.', 'Elle ne pas prend de sucre.', 'Elle ne prend de sucre pas.'], 'du'],
  ['Je veux de la soupe.', 'Je ne veux pas de soupe.', ['Je ne veux pas de la soupe.', 'Je ne veux pas soupe.', 'Je veux ne pas de soupe.'], 'la'],
  ['Amira mange de la viande.', 'Amira ne mange pas de viande.', ['Amira ne mange pas de la viande.', 'Amira ne pas mange de viande.', 'Amira ne mange viande pas.'], 'la'],
  ['Ils boivent du lait.', 'Ils ne boivent pas de lait.', ['Ils ne boivent pas du lait.', 'Ils ne pas boivent de lait.', 'Ils ne boivent de lait pas.'], 'du'],
  ['On achète des bonbons.', 'On n’achète pas de bonbons.', ['On ne achète pas de bonbons.', 'On n’achète pas des bonbons.', 'On n’achète de bonbons pas.'], 'des'],
  ['Il y a du fromage.', 'Il n’y a pas de fromage.', ['Il ne y a pas de fromage.', 'Il n’y a pas du fromage.', 'Il y a ne pas de fromage.'], 'du'],
  ['J’ai des œufs.', 'Je n’ai pas d’œufs.', ['Je n’ai pas des œufs.', 'Je ne ai pas d’œufs.', 'J’ai ne pas d’œufs.'], 'des']];
const MENGE = [['Au marché, j’achète ___ de pommes.', 'un kilo', ['une bouteille', 'un verre', 'une tasse']], ['Pour le pique-nique, on prend ___ d’eau.', 'une bouteille', ['un kilo', 'une boîte', 'un paquet']],
  ['Pour le goûter, j’achète ___ de biscuits.', 'un paquet', ['une bouteille', 'un verre', 'une tasse']], ['Pour la salade, il faut ___ de thon.', 'une boîte', ['un verre', 'une tasse', 'une bouteille']],
  ['Le matin, je bois ___ de lait.', 'un verre', ['un kilo', 'un paquet', 'une boîte']], ['Ma grand-mère boit ___ de thé.', 'une tasse', ['un kilo', 'un paquet', 'une boîte']],
  ['Pour la fête, nous achetons ___ de jus d’orange.', 'une bouteille', ['un kilo', 'une tasse', 'un paquet']], ['Pour le gâteau, il faut ___ de farine.', 'un kilo', ['un verre', 'une bouteille', 'une tasse']]];
const MENGE_DE = [['Je voudrais 500 grammes ___ raisin.', 'de', ['du', 'des', 'de la']], ['Un kilo ___ carottes, s’il vous plaît.', 'de', ['des', 'du', 'de la']], ['Une bouteille ___ eau, s’il vous plaît.', 'd’', ['de l’', 'de la', 'des']],
  ['Un paquet ___ biscuits, s’il vous plaît.', 'de', ['des', 'du', 'de la']], ['Je mets un peu ___ sucre.', 'de', ['du', 'des', 'de la']], ['Un verre ___ lait, s’il te plaît !', 'de', ['du', 'des', 'de la']],
  ['Deux cents grammes ___ fromage, s’il vous plaît.', 'de', ['du', 'des', 'de la']], ['Une tasse ___ thé, s’il vous plaît.', 'de', ['du', 'des', 'de la']], ['Une boîte ___ thon, s’il vous plaît.', 'de', ['du', 'des', 'de la']]];
const GOUT = [['J’adore ___ frites.', 'les'], ['Je déteste ___ soupe.', 'la'], ['Elle préfère ___ poisson.', 'le'], ['Tu aimes ___ pâtes ?', 'les'], ['Il adore ___ eau gazeuse.', 'l’'], ['Noah déteste ___ épinards.', 'les'],
  ['J’aime beaucoup ___ chocolat.', 'le'], ['Mia préfère ___ pizza.', 'la'], ['Tu aimes ___ ananas ?', 'l’'], ['Nous adorons ___ crêpes au sucre.', 'les'], ['Mon père déteste ___ fromage.', 'le'], ['Je n’aime pas ___ viande.', 'la']];
const MAG = [['Pour acheter du pain, je vais ___ boulangerie.', 'à la', 'la boulangerie = ein Laden, féminin'], ['Je vais ___ marché le samedi.', 'au', 'le marché: à + le = au'], ['Pour la viande, nous allons ___ boucher.', 'chez le', 'le boucher = eine Person → chez'],
  ['Tu vas ___ épicerie ?', 'à l’', 'l’épicerie beginnt mit einem Vokal'], ['Elle va ___ pharmacie.', 'à la', 'la pharmacie = ein Laden, féminin'], ['Pour les gâteaux, on va ___ pâtisserie.', 'à la', 'la pâtisserie = ein Laden, féminin'],
  ['Il va ___ supermarché en bus.', 'au', 'le supermarché: à + le = au'], ['Le samedi, je vais ___ boulanger.', 'chez le', 'le boulanger = eine Person → chez'], ['Mia et Ben vont ___ stand de Tonio.', 'au', 'le stand: à + le = au'],
  ['Nous allons ___ boutique Arc-en-ciel.', 'à la', 'la boutique = féminin']];
const C_PART = ['Complète avec du, de la, de l’ ou des.', 'Ergänze du, de la, de l’ oder des.'];
const C_NEG = ['Réponds par non. Écris la phrase à la forme négative.', 'Antworte mit Nein. Schreib den Satz verneint.'];
const C_MENGE = ['Complète avec la bonne quantité.', 'Ergänze die passende Menge.'];
const C_GOUT = ['Complète avec le, la, l’ ou les.', 'Ergänze le, la, l’ oder les.'];
const C_MAG = ['Complète avec au, à la, à l’ ou chez le.', 'Ergänze au, à la, à l’ oder chez le.'];
const E3 = {
  id: 'repas', t: 'Manger et acheter', sy: '🍽', farbe: '#ff8a8a', ex: 'Ex. 3', punkte: 8,
  imTest: [C_PART, C_NEG, C_MENGE, C_GOUT],
  regeln: [
    { t: 'du, de la, de l’, des – ein Teil von etwas', kurz: 'Je mange <b>du</b> pain, <b>de la</b> confiture, <b>des</b> frites. Je bois <b>de l’</b>eau. – eine unbestimmte Menge',
      html: () => lead('Isst oder trinkst du <b>etwas davon</b> (keine genaue Menge), steht <b>du, de la, de l’</b> oder <b>des</b>. Auf Deutsch steht da oft gar nichts: Ich esse Brot.') +
        tabelle(['', 'Artikel', 'Beispiel'], [['masculin', '<b>du</b>', fr('Je mange du pain.')], ['féminin', '<b>de la</b>', fr('Tu veux de la confiture ?')], ['Vokal / stummes h', '<b>de l’</b>', fr('Il boit de l’eau.')], ['Mehrzahl', '<b>des</b>', fr('Nous mangeons des frites.')]]) +
        trick('Frag dich: Ist das Nomen <b>le</b>, <b>la</b>, <b>l’</b> oder <b>les</b>? le pain → du pain · la soupe → de la soupe · l’eau → de l’eau · les frites → des frites.') +
        soTest(C_PART[0], C_PART[1], 'Il boit ' + L + ' eau.', 'Il boit <b>de l’</b>eau.'),
      aufgaben: ['partitif', 'partitif', 'partitif'] },
    { t: 'Verneinung: pas de', kurz: 'Nach <b>ne … pas</b> wird du, de la, des zu <b>de</b> (vor Vokal <b>d’</b>): Je ne mange <b>pas de</b> poulet. · Il ne boit <b>pas d’</b>eau.',
      html: () => lead('Sagst du <b>nein</b>, wird aus du, de la, de l’ und des immer <b>de</b> – vor einem Vokal <b>d’</b>. <b>ne</b> steht vor dem Verb, <b>pas</b> danach.') +
        tabelle(['oui', 'non'], [['Je mange <b>du</b> poulet.', 'Je <b>ne</b> mange <b>pas de</b> poulet.'], ['Je veux <b>de la</b> soupe.', 'Je <b>ne</b> veux <b>pas de</b> soupe.'], ['Il boit <b>de l’</b>eau.', 'Il <b>ne</b> boit <b>pas d’</b>eau.'], ['Il y a <b>des</b> frites.', 'Il <b>n’</b>y a <b>pas de</b> frites.']]) +
        regeln([fr('Amira ne mange pas de viande.'), fr('Je n’ai pas d’œufs.')]) +
        achtung('Vor einem Vokal wird <b>ne</b> zu <b>n’</b>: Je <b>n’</b>ai pas … · On <b>n’</b>achète pas … · Il <b>n’</b>y a pas …') +
        soTest(C_NEG[0], C_NEG[1], 'Tu manges du poulet ? – Non, …', 'Je <b>ne</b> mange <b>pas de</b> poulet.'),
      aufgaben: ['pasDe', 'pasDe'] },
    { t: 'Mengen: un kilo de …', kurz: 'un kilo <b>de</b> pommes · une bouteille <b>d’</b>eau · un paquet <b>de</b> biscuits · une boîte <b>de</b> thon · un verre <b>de</b> lait · une tasse <b>de</b> thé',
      html: () => lead('Nach einer <b>Menge</b> steht immer nur <b>de</b> (vor Vokal <b>d’</b>) – nie du, de la oder des.') +
        tabelle(['Menge', 'Deutsch', 'Beispiel'], [['un kilo', 'ein Kilo', 'un kilo <b>de</b> pommes'], ['500 grammes', '500 Gramm', '500 grammes <b>de</b> raisin'], ['une bouteille', 'eine Flasche', 'une bouteille <b>d’</b>eau'], ['un paquet', 'eine Packung', 'un paquet <b>de</b> biscuits'], ['une boîte', 'eine Dose', 'une boîte <b>de</b> thon'], ['un verre', 'ein Glas', 'un verre <b>de</b> lait'], ['une tasse', 'eine Tasse', 'une tasse <b>de</b> thé']]) +
        hoerAlle('un kilo de pommes, une bouteille d’eau, un paquet de biscuits, une boîte de thon, un verre de lait, une tasse de thé', 'Beispiele anhören') +
        achtung('Nicht: „un kilo <s>des</s> carottes“. Richtig: un kilo <b>de</b> carottes.') +
        soTest(C_MENGE[0], C_MENGE[1], L + ' d’eau', '<b>une bouteille</b> d’eau'),
      aufgaben: ['menge', 'mengeDe'] },
    { t: 'aimer, adorer, détester + le, la, les', kurz: 'Nach <b>aimer, adorer, préférer, détester</b> steht <b>le, la, l’, les</b>: J’adore <b>les</b> frites. · Je déteste <b>la</b> soupe.',
      html: () => lead('Sagst du, was du <b>magst</b> oder <b>nicht magst</b>, sprichst du über die Sache <b>allgemein</b>. Dann steht der bestimmte Artikel <b>le, la, l’, les</b>.') +
        regeln([fr('J’adore <b>les</b> frites.'), fr('Je déteste <b>la</b> soupe.'), fr('Elle préfère <b>le</b> poisson.'), fr('Il adore <b>l’</b>eau gazeuse.')]) +
        achtung('Nicht: „J’aime <s>du</s> chocolat.“ Richtig: J’aime <b>le</b> chocolat. Aber: Je mange <b>du</b> chocolat (ein Stück davon).') +
        soTest(C_GOUT[0], C_GOUT[1], 'J’adore ' + L + ' frites.', 'J’adore <b>les</b> frites.'),
      aufgaben: ['gout', 'gout'] },
    { t: 'Einkaufen: au, à la, chez', kurz: 'Ich gehe in einen Laden: <b>au</b> marché · <b>à la</b> boulangerie · <b>à l’</b>épicerie. Zu einer Person: <b>chez le</b> boucher.',
      html: () => lead('Für einen <b>Ort</b> oder <b>Laden</b> nimmst du <b>à</b>. Für eine <b>Person</b> nimmst du <b>chez</b> (bei).') +
        tabelle(['', 'Beispiel'], [['à + le = <b>au</b>', fr('Je vais au marché.')], ['à + la = <b>à la</b>', fr('Il va à la boulangerie.')], ['à + l’ = <b>à l’</b>', fr('Tu vas à l’épicerie ?')], ['chez + Person', fr('Nous allons chez le boucher.')]]) +
        trick('Laden = Ort → <b>à</b>: à la boulangerie. Der Verkäufer = Person → <b>chez</b>: chez le boulanger.'),
      aufgaben: ['magasin', 'magasin'] },
  ],
  karten: {
    partitif: { t: 'du, de la, de l’, des', gen: (b) => {
      const [satz, r, info] = zufall(PART);
      return LK(b, { satz, r, warum: info + ' → <b>' + r + '</b>: ' + fett(satz, r), consigne: C_PART, optionen: ['du', 'de la', 'de l’', 'des'], hinweis: 'Ergänze: <b>du, de la, de l’</b> oder <b>des</b>?' });
    } },
    pasDe: { t: 'ne … pas de', gen: (b) => {
      const [a, r, falsch, extra] = zufall(NEG), warum = 'Nach <b>ne … pas</b> steht <b>de / d’</b>: <b>' + esc(r) + '</b>';
      const frage = 'Verneine: <b>' + esc(a) + '</b>';
      if (b === 0) return W(frage, r, falsch, warum, { consigne: C_NEG, hoerNach: r });
      const folge = kachelnAus(r);
      if (b === 1) return { typ: 'kacheln', frage: frage + '<br><small>Bau den Satz.</small>', kacheln: mischen([...folge, extra]), folge, loesungen: [r], warum, consigne: C_NEG, hoerNach: r };
      return T(frage, r, warum, { breit: true, consigne: C_NEG, hoerNach: r });
    } },
    menge: { t: 'Mengen: un kilo, une bouteille …', gen: (b) => {
      const [satz, r, falsch] = zufall(MENGE);
      return LK(b, { satz, r, falsche: falsch, warum: 'Das passt: ' + fett(satz, r), consigne: C_MENGE, hinweis: 'Ergänze die passende Menge (un kilo, une bouteille, un paquet, une boîte, un verre, une tasse).' });
    } },
    mengeDe: { t: 'Nach einer Menge: de', gen: (b) => {
      const [satz, r, falsch] = zufall(MENGE_DE);
      return LK(b, { satz, r, falsche: falsch, warum: 'Nach einer Menge steht nur <b>de</b> (vor Vokal <b>d’</b>): ' + fett(satz, r), consigne: C_PART, hinweis: 'Ergänze das kleine Wort nach der Menge.' });
    } },
    gout: { t: 'J’adore les … / Je déteste la …', gen: (b) => {
      const [satz, r] = zufall(GOUT);
      return LK(b, { satz, r, warum: 'Nach aimer, adorer, préférer, détester steht der bestimmte Artikel: ' + fett(satz, r), consigne: C_GOUT, optionen: ['le', 'la', 'l’', 'les'], hinweis: 'Ergänze: <b>le, la, l’</b> oder <b>les</b>?' });
    } },
    magasin: { t: 'au, à la, chez le', gen: (b) => {
      const [satz, r, info] = zufall(MAG);
      return LK(b, { satz, r, warum: info + ' → ' + fett(satz, r), consigne: C_MAG, optionen: ['au', 'à la', 'à l’', 'chez le'], hinweis: 'Ergänze: <b>au, à la, à l’</b> oder <b>chez le</b>?' });
    } },
  },
  test: () => [['partitif', 1], ['partitif', 1], ['pasDe', 2], ['menge', 1], ['mengeDe', 1], ['gout', 1], ['magasin', 1]],
};

// ---------- Etappe 4: prendre, vouloir, pouvoir, aller, partir ----------
const FORMEN = {
  prendre: { je: 'prends', tu: 'prends', il: 'prend', nous: 'prenons', vous: 'prenez', ils: 'prennent' }, apprendre: { je: 'apprends', tu: 'apprends', il: 'apprend', nous: 'apprenons', vous: 'apprenez', ils: 'apprennent' },
  vouloir: { je: 'veux', tu: 'veux', il: 'veut', nous: 'voulons', vous: 'voulez', ils: 'veulent' }, pouvoir: { je: 'peux', tu: 'peux', il: 'peut', nous: 'pouvons', vous: 'pouvez', ils: 'peuvent' },
  aller: { je: 'vais', tu: 'vas', il: 'va', nous: 'allons', vous: 'allez', ils: 'vont' }, partir: { je: 'pars', tu: 'pars', il: 'part', nous: 'partons', vous: 'partez', ils: 'partent' } };
const FORM_FEHL = { prendre: ['prenent', 'prendons', 'prendent'], apprendre: ['apprenent', 'apprendons'], vouloir: ['veus', 'voulent', 'veulons'], pouvoir: ['peus', 'pouvent', 'peuvons'], aller: ['allent', 'alles'], partir: ['parts', 'partont'] };
const V_PRENDRE = [['Je ___ une crêpe au sucre.', 'prendre', 'je'], ['Tu ___ un chocolat chaud ?', 'prendre', 'tu'], ['Le matin, Noah ___ un bol de céréales.', 'prendre', 'il', 'Noah = il'], ['Nous ___ le menu du jour.', 'prendre', 'nous'],
  ['Vous ___ le bus ou le train ?', 'prendre', 'vous'], ['Ils ___ une part de tarte.', 'prendre', 'ils'], ['J’___ le français.', 'apprendre', 'je'], ['Marc ___ le portugais.', 'apprendre', 'il', 'Marc = il'],
  ['Nous ___ une chanson pour la fête.', 'apprendre', 'nous'], ['Les élèves ___ l’anglais.', 'apprendre', 'ils', 'les élèves = ils'], ['Tu ___ l’allemand ?', 'apprendre', 'tu'], ['Vous ___ à cuisiner ?', 'apprendre', 'vous']];
const V_VOULOIR = [['Tu ___ un thé ?', 'vouloir', 'tu'], ['Vous ___ de l’eau ?', 'vouloir', 'vous'], ['Elle ___ une crêpe au chocolat.', 'vouloir', 'il'], ['Nous ___ faire un pique-nique.', 'vouloir', 'nous'],
  ['Mes parents ___ partir à huit heures.', 'vouloir', 'ils', 'mes parents = ils'], ['Je ___ venir avec toi.', 'pouvoir', 'je'], ['Tu ___ répéter, s’il te plaît ?', 'pouvoir', 'tu'], ['On ___ aller au parc.', 'pouvoir', 'il', 'on = wie il'],
  ['Vous ___ m’aider, Madame ?', 'pouvoir', 'vous'], ['Ils ___ jouer au foot cet après-midi.', 'pouvoir', 'ils'], ['Je ___ essayer ce pull ?', 'pouvoir', 'je'], ['Nous ___ payer par carte ?', 'pouvoir', 'nous']];
const V_ALLER = [['Je ___ au marché avec ma mère.', 'aller', 'je'], ['Tu ___ à la boulangerie ?', 'aller', 'tu'], ['Mia ___ à la pharmacie.', 'aller', 'il', 'Mia = elle'], ['Nous ___ chez le boucher.', 'aller', 'nous'],
  ['Comment ___-vous, Madame ?', 'aller', 'vous'], ['Mes amis ___ au café.', 'aller', 'ils', 'mes amis = ils'], ['Je ___ en vacances le 28 juillet.', 'partir', 'je'], ['Tu ___ quand ?', 'partir', 'tu'],
  ['Elle ___ le 3 août.', 'partir', 'il'], ['Nous ___ en train.', 'partir', 'nous'], ['Vous ___ à quelle heure ?', 'partir', 'vous'], ['Ils ___ à la mer.', 'partir', 'ils']];
const POLI = [['Au café : « ___ un chocolat chaud, s’il vous plaît. »', 'Je voudrais'], ['Au marché : « ___ un kilo de pommes, s’il vous plaît. »', 'Je voudrais'], ['À la boulangerie : « ___ deux baguettes, s’il vous plaît. »', 'Je voudrais'],
  ['À la cantine : « ___ les pâtes aux légumes, s’il vous plaît. »', 'Je voudrais'], ['Dans la boutique : « ___ un sweat bleu en taille M, s’il vous plaît. »', 'Je voudrais'],
  ['Mia et Ben au stand : « Nous ___ deux cents grammes de fromage. »', 'voudrions'], ['Au café, Mia et Ben disent : « Nous ___ une carafe d’eau, s’il vous plaît. »', 'voudrions']];
const C_VERBE = ['Complète avec la bonne forme du verbe au présent.', 'Ergänze die richtige Form des Verbs im Präsens.'];
const C_POLI = ['Commande poliment avec le verbe vouloir.', 'Bestelle höflich mit dem Verb vouloir.'];
function verbGen(pool) {
  return (b) => {
    const [satz, v, p, wer] = zufall(pool), r = FORMEN[v][p];
    const warum = (wer ? wer + ' → ' : '') + '<b>' + PERS[p] + '</b> + ' + v + ' → <b>' + r + '</b>: ' + fett(satz, r);
    return LK(b, { satz, r, falsche: [...new Set(Object.values(FORMEN[v])), ...FORM_FEHL[v]], warum, consigne: C_VERBE, klein: v, hinweis: 'Ergänze die Form von <b>' + v + '</b>.' });
  };
}
const E4 = {
  id: 'verbes', t: 'prendre, vouloir, pouvoir …', sy: '🧩', farbe: '#7dffb0', ex: 'Ex. 4', punkte: 10,
  imTest: [C_VERBE, C_POLI],
  regeln: [
    { t: 'prendre und apprendre', kurz: 'je <b>prends</b> · tu <b>prends</b> · il <b>prend</b> · nous <b>prenons</b> · vous <b>prenez</b> · ils <b>prennent</b> – apprendre genauso: j’<b>apprends</b> …',
      html: () => lead('<b>prendre</b> = nehmen (auch: essen, trinken, den Bus nehmen). <b>apprendre</b> = lernen – es geht genauso, mit <b>ap</b> davor.') +
        tabelle(['', 'prendre', 'apprendre'], [['je / j’', 'prend<b>s</b>', 'apprend<b>s</b>'], ['tu', 'prend<b>s</b>', 'apprend<b>s</b>'], ['il / elle / on', 'prend', 'apprend'], ['nous', 'pren<b>ons</b>', 'appren<b>ons</b>'], ['vous', 'pren<b>ez</b>', 'appren<b>ez</b>'], ['ils / elles', 'pre<b>nn</b>ent', 'appre<b>nn</b>ent']]) +
        hoerAlle('je prends, tu prends, il prend, nous prenons, vous prenez, ils prennent') +
        achtung('ils pre<b>nn</b>ent mit <b>zwei n</b> – aber nous pre<b>n</b>ons und vous pre<b>n</b>ez mit einem n. Bei il prend gibt es kein t.') +
        soTest(C_VERBE[0], C_VERBE[1], 'Ils ' + L + ' le bus. <small>(prendre)</small>', 'Ils <b>prennent</b> le bus.'),
      aufgaben: ['prendre', 'prendre', 'prendre'] },
    { t: 'vouloir und pouvoir', kurz: 'je <b>veux</b> / <b>peux</b> · tu <b>veux</b> / <b>peux</b> · il <b>veut</b> / <b>peut</b> · nous voulons / pouvons · vous voulez / pouvez · ils <b>veulent</b> / <b>peuvent</b>',
      html: () => lead('<b>vouloir</b> = wollen, <b>pouvoir</b> = können, dürfen. Die beiden gehen fast gleich. Danach steht oft ein zweites Verb im Infinitiv: Je peux <b>venir</b>.') +
        tabelle(['', 'vouloir', 'pouvoir'], [['je', 've<b>ux</b>', 'pe<b>ux</b>'], ['tu', 've<b>ux</b>', 'pe<b>ux</b>'], ['il / elle / on', 've<b>ut</b>', 'pe<b>ut</b>'], ['nous', 'voulons', 'pouvons'], ['vous', 'voulez', 'pouvez'], ['ils / elles', '<b>veulent</b>', '<b>peuvent</b>']]) +
        hoerAlle('je veux, tu veux, il veut, nous voulons, vous voulez, ils veulent. Je peux, tu peux, il peut, nous pouvons, vous pouvez, ils peuvent.') +
        regeln([fr('Tu veux un thé ?'), fr('Vous pouvez m’aider, Madame ?')]) +
        achtung('je und tu mit <b>x</b> (veux, peux), il mit <b>t</b> (veut, peut). Und: ils <b>veulent</b>, ils <b>peuvent</b> – nicht „voulent“, „pouvent“.'),
      aufgaben: ['veux', 'veux', 'veux'] },
    { t: 'aller und partir', kurz: 'aller: je <b>vais</b>, tu <b>vas</b>, il <b>va</b>, nous allons, vous allez, ils <b>vont</b> · partir: je <b>pars</b>, tu <b>pars</b>, il <b>part</b>, nous partons, vous partez, ils partent',
      html: () => lead('<b>aller</b> = gehen, fahren. <b>partir</b> = abfahren, wegfahren, in die Ferien fahren.') +
        tabelle(['', 'aller', 'partir'], [['je', '<b>vais</b>', 'par<b>s</b>'], ['tu', '<b>vas</b>', 'par<b>s</b>'], ['il / elle / on', '<b>va</b>', 'par<b>t</b>'], ['nous', 'allons', 'partons'], ['vous', 'allez', 'partez'], ['ils / elles', '<b>vont</b>', 'partent']]) +
        hoerAlle('je vais, tu vas, il va, nous allons, vous allez, ils vont. Je pars, tu pars, il part, nous partons, vous partez, ils partent.') +
        regeln([fr('Comment allez-vous, Madame ?'), fr('Je pars en vacances le 28 juillet.')]) +
        achtung('ils <b>vont</b> – nicht „allent“. Bei partir fällt bei je, tu, il das <b>t</b> vom Stamm weg: je par<b>s</b>, il par<b>t</b>.'),
      aufgaben: ['partir', 'partir'] },
    { t: 'Höflich bestellen: je voudrais', kurz: 'Im Laden und im Café sagst du: <b>Je voudrais</b> … , s’il vous plaît. (wir: <b>Nous voudrions</b> …)',
      html: () => lead('„Je veux“ ist sehr direkt. Im Café, am Markt oder im Laden sagst du höflich <b>je voudrais</b> (ich hätte gern).') +
        regeln([fr('Je voudrais un chocolat chaud, s’il vous plaît.'), fr('Nous voudrions deux cents grammes de fromage.'), fr('L’addition, s’il vous plaît !')]) +
        achtung('je voudrai<b>s</b> – mit <b>s</b> am Ende. „je voudrai“ ohne s ist eine andere Zeit (Zukunft).') +
        soTest(C_POLI[0], C_POLI[1], 'Au café : « ' + L + ' un chocolat chaud, s’il vous plaît. »', '« <b>Je voudrais</b> un chocolat chaud, s’il vous plaît. »'),
      aufgaben: ['poli', 'poli'] },
  ],
  karten: {
    prendre: { t: 'prendre, apprendre', gen: verbGen(V_PRENDRE) },
    veux: { t: 'vouloir, pouvoir', gen: verbGen(V_VOULOIR) },
    partir: { t: 'aller, partir', gen: verbGen(V_ALLER) },
    poli: { t: 'Je voudrais …', gen: (b) => {
      const [satz, r] = zufall(POLI), nous = r === 'voudrions';
      const warum = (nous ? '<b>nous</b> + höflich → <b>voudrions</b>: ' : 'Höflich bestellen → <b>Je voudrais</b> (mit s): ') + fett(satz, r);
      return LK(b, { satz, r, falsche: nous ? ['voudrais', 'voudrons', 'voudriez'] : ['Je voudrai', 'Je voudrait', 'Donne-moi'], warum, consigne: C_POLI, alt: nous ? [] : ['je voudrais'], hinweis: 'Bestelle höflich mit <b>vouloir</b>.' });
    } },
  },
  test: () => [['prendre', 1], ['prendre', 1], ['prendre', 1], ['veux', 1], ['veux', 1], ['veux', 1], ['partir', 1], ['partir', 1], ['poli', 1], ['poli', 1]],
  spiel: { t: 'Verbe-Blitz', sy: '⚡', was: 'prends, veux, peux, vais? Tipp schnell die richtige Verbform.', karten: ['prendre', 'veux', 'partir'] },
};

// ---------- Etappe 5: Saluer et présenter ----------
const TUVOUS = [['Comment vas-tu ?', 'Comment allez-vous ?', ['Comment vas-vous ?', 'Comment allez-tu ?', 'Comment va-vous ?']],
  ['Tu peux m’aider ?', 'Vous pouvez m’aider ?', ['Vous peux m’aider ?', 'Vous pouvons m’aider ?', 'Tu pouvez m’aider ?']],
  ['Tu veux un thé ?', 'Vous voulez un thé ?', ['Vous veux un thé ?', 'Vous voulons un thé ?', 'Vous veulez un thé ?']],
  ['Tu vas bien ?', 'Vous allez bien ?', ['Vous vas bien ?', 'Vous allons bien ?', 'Vous va bien ?']],
  ['Tu cherches quelque chose ?', 'Vous cherchez quelque chose ?', ['Vous cherches quelque chose ?', 'Vous cherchons quelque chose ?', 'Vous cherche quelque chose ?']],
  ['Tu peux répéter, s’il te plaît ?', 'Vous pouvez répéter, s’il vous plaît ?', ['Vous pouvez répéter, s’il te plaît ?', 'Vous peux répéter, s’il vous plaît ?', 'Tu pouvez répéter, s’il vous plaît ?']],
  ['Tu prends un café ?', 'Vous prenez un café ?', ['Vous prends un café ?', 'Vous prenons un café ?', 'Vous prennez un café ?']],
  ['Tu es fatigué ?', 'Vous êtes fatigué ?', ['Vous es fatigué ?', 'Vous est fatigué ?', 'Vous sommes fatigué ?']]];
// [Emoji, Antwort, falsche Antworten – ohne Antworten, die auch passen könnten]
const CAVA = [['😀', 'Ça va très bien !', ['Pas très bien.', 'Je suis malade.', 'Comme ci, comme ça.', 'Je suis fatigué.']], ['🙂', 'Ça va bien.', ['Pas très bien.', 'Je suis malade.', 'J’ai mal à la tête.', 'Je suis fatigué.']],
  ['😐', 'Comme ci, comme ça.', ['Ça va très bien !', 'Je suis malade.', 'J’ai mal à la tête.']], ['🙁', 'Pas très bien.', ['Ça va très bien !', 'Ça va bien.', 'Comme ci, comme ça.']],
  ['🤒', 'Je suis malade.', ['Ça va très bien !', 'Ça va bien.', 'Comme ci, comme ça.']], ['😴', 'Je suis fatigué.', ['Ça va très bien !', 'J’ai mal à la tête.', 'Je suis malade.']], ['🤕', 'J’ai mal à la tête.', ['Ça va très bien !', 'Ça va bien.', 'Je suis fatigué.']]];
const SONSA = [['Noah présente ___ grand-mère.', 'sa', 'la grand-mère = féminin'], ['Il parle avec ___ beau-père.', 'son', 'le beau-père = masculin'], ['Lina joue avec ___ cousins.', 'ses', 'les cousins = Mehrzahl'],
  ['Hugo adore ___ ballon.', 'son', 'le ballon = masculin'], ['Noah aime ___ famille.', 'sa', 'la famille = féminin'], ['Zoé cherche ___ amie Lou.', 'son', 'amie beginnt mit einem Vokal → son (nicht sa)'],
  ['Elle met ___ écharpe.', 'son', 'écharpe beginnt mit einem Vokal → son (nicht sa)'], ['Sami présente ___ parents.', 'ses', 'les parents = Mehrzahl'], ['Le père de Noah habite avec ___ fils Hugo.', 'son', 'le fils = masculin'],
  ['J’habite avec ___ mère.', 'ma', 'la mère = féminin'], ['Je te présente ___ cousins.', 'mes', 'les cousins = Mehrzahl'], ['Le week-end, je vais chez ___ père.', 'mon', 'le père = masculin'],
  ['Voici ___ école.', 'mon', 'école beginnt mit einem Vokal → mon (nicht ma)'], ['C’est ___ sœur, Lina.', 'ma', 'la sœur = féminin']];
const POUR = [['Mia dit au serveur : « Un chocolat chaud pour ___ ! »', 'moi', 'Mia spricht von sich selbst → moi'], ['Mia demande à Ben : « Et pour ___ ? »', 'toi', 'Mia spricht mit Ben → toi'],
  ['Le serveur parle de Ben : « Une tarte pour ___. »', 'lui', 'Ben = il → lui'], ['Le serveur parle de Mia : « Un thé pour ___. »', 'elle', 'Mia = elle → elle'],
  ['Noah achète un cadeau pour sa sœur. Le cadeau est pour ___.', 'elle', 'sa sœur = elle → elle'], ['Sami donne un ballon à Noah : « C’est pour ___ ! »', 'toi', 'Sami spricht mit Noah → toi'],
  ['Le gâteau est pour Hugo ? – Oui, c’est pour ___.', 'lui', 'Hugo = il → lui'], ['Je prends une crêpe pour ___ et un jus pour mon frère.', 'moi', 'ich selbst → moi']];
const C_TUVOUS = ['Écris la phrase pour un adulte (vous).', 'Schreib den Satz für einen Erwachsenen (vous).'];
const C_CAVA = ['Comment ça va ? Choisis la bonne réponse.', 'Wie geht es dir? Wähle die passende Antwort.'];
const C_SONSA = ['Complète avec mon, ma, mes ou son, sa, ses.', 'Ergänze mon, ma, mes oder son, sa, ses.'];
const C_POUR = ['Complète avec moi, toi, lui ou elle.', 'Ergänze moi, toi, lui oder elle.'];
const E5 = {
  id: 'saluer', t: 'Saluer et présenter', sy: '👋', farbe: '#b48cff', ex: 'Ex. 5', punkte: 6,
  imTest: [C_TUVOUS, C_SONSA],
  regeln: [
    { t: 'tu oder vous?', kurz: 'Freunde, Familie: <b>tu</b> – Salut ! Ça va ? · Erwachsene: <b>vous</b> – Bonjour, Madame ! Comment <b>allez-vous</b> ?',
      html: () => lead('Mit Freunden sagst du <b>tu</b> (du). Mit Erwachsenen, die du nicht gut kennst (Lehrerin, Verkäufer, Nachbarin), sagst du <b>vous</b> (Sie). Das Verb bei vous endet fast immer auf <b>-ez</b>.') +
        tabelle(['mit Freunden (tu)', 'mit Erwachsenen (vous)'], [[fr('Salut ! Ça va ?'), fr('Bonjour, Madame ! Comment allez-vous ?')], [fr('Tu peux m’aider ?'), fr('Vous pouvez m’aider ?')], [fr('Et toi ?'), fr('Et vous ?')], ['die Bise oder ein Check', 'die Hand geben']]) +
        achtung('Ausnahmen bei vous: vous <b>êtes</b>, vous <b>faites</b>, vous <b>dites</b>. Und: s’il <b>te</b> plaît (tu) – s’il <b>vous</b> plaît (vous).') +
        soTest(C_TUVOUS[0], C_TUVOUS[1], 'Tu peux m’aider ?', 'Vous pouvez m’aider ?'),
      aufgaben: ['tuVous', 'tuVous'] },
    { t: 'Comment ça va ?', kurz: '++ Ça va très bien ! · + Ça va bien. · +/– Comme ci, comme ça. / Bof. · – Pas très bien. · Je suis fatigué(e) / malade.',
      html: () => lead('So fragst du, wie es geht, und so antwortest du:') +
        tabelle(['', 'Antwort'], [['++', fr('Ça va très bien ! · Super !')], ['+', fr('Ça va bien. · Ça va.')], ['+/–', fr('Comme ci, comme ça. · Bof.')], ['–', fr('Pas très bien. · Ça ne va pas.')], ['krank, müde', fr('Je suis malade. · Je suis fatigué.')], ['Schmerzen', fr('J’ai mal à la tête.')]]) +
        achtung('Ein Mädchen schreibt: Je suis fatigu<b>ée</b>. (mit e)'),
      aufgaben: ['caVa', 'caVa'] },
    { t: 'mon, ma, mes · son, sa, ses', kurz: 'mein: <b>mon</b> père · <b>ma</b> mère · <b>mes</b> cousins · sein/ihr: <b>son</b> père · <b>sa</b> mère · <b>ses</b> cousins. Vor Vokal: <b>mon</b> amie, <b>son</b> école.',
      html: () => lead('<b>mon, ma, mes</b> = mein(e). <b>son, sa, ses</b> = sein(e) <b>oder</b> ihr(e). Welches du nimmst, hängt vom <b>Nomen</b> ab: le père → son père, la mère → sa mère.') +
        tabelle(['', 'masculin', 'féminin', 'pluriel'], [['à moi (mein)', '<b>mon</b> père', '<b>ma</b> mère', '<b>mes</b> cousins'], ['à lui, à elle (sein, ihr)', '<b>son</b> père', '<b>sa</b> mère', '<b>ses</b> cousins']]) +
        regeln([fr('Noah présente sa grand-mère.'), fr('Lina joue avec ses cousins.')]) +
        achtung('<b>sa</b> mère = die Mutter von Noah <b>oder</b> von Lina – es zählt nur das Nomen (la mère → sa). Vor einem Vokal steht immer <b>mon / son</b>: <b>son</b> amie, <b>mon</b> école.') +
        soTest(C_SONSA[0], C_SONSA[1], 'Noah présente ' + L + ' grand-mère.', 'Noah présente <b>sa</b> grand-mère.'),
      aufgaben: ['sonSa', 'sonSa', 'sonSa'] },
    { t: 'pour moi, pour toi, pour lui, pour elle', kurz: 'Nach <b>pour</b> steht <b>moi, toi, lui, elle</b>: Un chocolat <b>pour moi</b> ! · Et <b>pour toi</b> ? · Une tarte <b>pour lui</b>.',
      html: () => lead('Nach <b>pour</b> (für) sagst du nicht je, tu, il – sondern <b>moi, toi, lui, elle</b>.') +
        tabelle(['Person', 'nach pour', 'Beispiel'], [['je', '<b>moi</b>', fr('Un chocolat chaud pour moi !')], ['tu', '<b>toi</b>', fr('Et pour toi ?')], ['il', '<b>lui</b>', fr('Une tarte pour lui.')], ['elle', '<b>elle</b>', fr('Un thé pour elle.')]]),
      aufgaben: ['pourMoi', 'pourMoi'] },
  ],
  karten: {
    tuVous: { t: 'tu oder vous?', gen: (b) => {
      const [tu, r, falsch] = zufall(TUVOUS), warum = 'Mit einem Erwachsenen sagst du <b>vous</b>, das Verb passt dazu (vous allez, vous pouvez, vous êtes): <b>' + esc(r) + '</b>';
      const frage = 'Du sprichst mit einem Erwachsenen. Sag mit <b>vous</b>: <b>' + esc(tu) + '</b>';
      if (b === 0) return W(frage, r, falsch, warum, { consigne: C_TUVOUS, hoerNach: r });
      if (b === 1) return K(frage + '<br><small>Bau die Frage.</small>', kachelnAus(r), [r], warum, { consigne: C_TUVOUS, hoerNach: r });
      return T(frage, r, warum, { breit: true, consigne: C_TUVOUS, hoerNach: r });
    } },
    caVa: { t: 'Comment ça va ?', gen: () => {
      const [sy, r, falsch] = zufall(CAVA);
      return W('<b>Comment ça va ?</b> <span style="font-size:1.6em">' + sy + '</span> – Was antwortest du?', r, falsch, sy + ' → <b>' + esc(r) + '</b>' + (/fatigué/.test(r) ? ' (Mädchen: fatigu<b>ée</b>)' : ''), { consigne: C_CAVA, hoerNach: r });
    } },
    sonSa: { t: 'mon, ma, mes · son, sa, ses', gen: (b) => {
      const [satz, r, info] = zufall(SONSA), opt = /^m/.test(r) ? ['mon', 'ma', 'mes'] : ['son', 'sa', 'ses'];
      return LK(b, { satz, r, warum: info + ' → <b>' + r + '</b>: ' + fett(satz, r), consigne: C_SONSA, optionen: opt, hinweis: 'Ergänze: <b>' + opt.join(', ') + '</b>?' });
    } },
    pourMoi: { t: 'pour moi, toi, lui, elle', gen: (b) => {
      const [satz, r, info] = zufall(POUR);
      return LK(b, { satz, r, warum: info + ': ' + fett(satz, r), consigne: C_POUR, optionen: ['moi', 'toi', 'lui', 'elle'], hinweis: 'Ergänze: <b>moi, toi, lui</b> oder <b>elle</b>?' });
    } },
  },
  test: () => [['tuVous', 2], ['caVa', 1], ['sonSa', 1], ['sonSa', 1], ['pourMoi', 1]],
};

// ---------- Etappe 6: Texte inconnu ----------
// rf: [Satz, vrai?, Beleg im Text] · info: [Frage, Antwort, falsche Antworten, weitere richtige Antworten]
const TEXTE = [
  { titel: 'Message de Jade à Inès', text: 'Salut Inès ! Dimanche, je viens à ta fête avec mon cousin Malik. Malik a quatorze ans. Il est très grand et un peu timide. Il a les cheveux courts et noirs et il porte des lunettes. Moi, je porte ma veste rouge et des baskets blanches. Je ne mange pas de viande, mais j’adore les pâtes ! À dimanche ! Jade',
    rf: [['Malik est le cousin de Jade.', true, 'mon cousin Malik'], ['Malik a treize ans.', false, 'Malik a quatorze ans.'], ['Malik est petit.', false, 'Il est très grand.'], ['Malik porte des lunettes.', true, 'il porte des lunettes'],
      ['Jade porte une veste rouge.', true, 'je porte ma veste rouge'], ['Jade mange de la viande.', false, 'Je ne mange pas de viande.']],
    info: [['Qui est Malik ?', 'Le cousin de Jade.', ['Le frère de Jade.', 'Le père d’Inès.', 'Un copain de classe.'], ['C’est le cousin de Jade.', 'Il est le cousin de Jade.', 'Son cousin.', 'C’est son cousin.']],
      ['Comment sont les cheveux de Malik ?', 'Courts et noirs.', ['Longs et noirs.', 'Courts et blonds.', 'Frisés et roux.'], ['Il a les cheveux courts et noirs.', 'Ils sont courts et noirs.', 'Noirs et courts.']],
      ['Qu’est-ce que Jade adore ?', 'Les pâtes.', ['La viande.', 'Les frites.', 'La soupe.'], ['Elle adore les pâtes.', 'Jade adore les pâtes.']]] },
  { titel: 'Message de Lina à Amira', text: 'Coucou Amira ! Je suis à la boutique « Mode Jeune » avec ma mère. C’est les soldes ! Il y a un sweat bleu à 25 euros et une veste noire à 79 euros. J’essaie le sweat en taille S, mais il est trop petit. La taille M est parfaite : je le prends ! J’achète aussi un bonnet gris : il coûte 12 euros. La veste est trop chère pour moi. On va au café après ? Lina',
    rf: [['Lina est à la boutique avec sa mère.', true, 'Je suis à la boutique « Mode Jeune » avec ma mère.'], ['Le sweat coûte 25 euros.', true, 'un sweat bleu à 25 euros'], ['La veste est blanche.', false, 'une veste noire'],
      ['La taille S est parfaite.', false, 'J’essaie le sweat en taille S, mais il est trop petit.'], ['Lina achète la veste.', false, 'La veste est trop chère pour moi.'], ['Le bonnet coûte 12 euros.', true, 'il coûte 12 euros']],
    info: [['Où est Lina ?', 'À la boutique « Mode Jeune ».', ['Au café.', 'Au marché.', 'À la maison.'], ['À la boutique.', 'Elle est à la boutique.', 'Elle est à la boutique « Mode Jeune ».', 'Dans une boutique.']],
      ['Combien coûte la veste ?', '79 euros.', ['25 euros.', '12 euros.', '97 euros.'], ['79 €', 'Soixante-dix-neuf euros.', 'Elle coûte 79 euros.', '79']],
      ['Qu’est-ce que Lina achète ?', 'Un sweat bleu et un bonnet gris.', ['Une veste noire.', 'Un sweat et une veste.', 'Un bonnet noir.'], ['Un sweat et un bonnet.', 'Elle achète un sweat bleu et un bonnet gris.', 'Le sweat et le bonnet.', 'Elle achète un sweat et un bonnet.']]] },
  { titel: 'Le blog de Yusuf : mes repas', text: 'Le matin, je n’ai pas très faim. Je bois un verre de lait et je mange une banane. À midi, je mange à la cantine avec mes copains. Aujourd’hui, il y a de la soupe, du poisson avec du riz et un yaourt. Vers seize heures, je prends un goûter : du pain avec du chocolat. Le soir, on dîne à sept heures. Mon plat préféré, c’est la pizza de mon père ! Je déteste les champignons.',
    rf: [['Le matin, Yusuf a très faim.', false, 'Le matin, je n’ai pas très faim.'], ['Le matin, il boit un verre de lait.', true, 'Je bois un verre de lait'], ['À midi, il mange à la maison.', false, 'À midi, je mange à la cantine'],
      ['Aujourd’hui, il y a du poisson à la cantine.', true, 'du poisson avec du riz'], ['Le soir, la famille dîne à sept heures.', true, 'Le soir, on dîne à sept heures.'], ['Yusuf adore les champignons.', false, 'Je déteste les champignons.']],
    info: [['Qu’est-ce que Yusuf mange le matin ?', 'Une banane.', ['Du pain avec du chocolat.', 'Des céréales.', 'Un yaourt.'], ['Il mange une banane.', 'Un verre de lait et une banane.', 'Il boit un verre de lait et il mange une banane.']],
      ['Qu’est-ce qu’il prend comme goûter ?', 'Du pain avec du chocolat.', ['Une banane.', 'Un yaourt.', 'De la soupe.'], ['Il prend du pain avec du chocolat.', 'Du pain et du chocolat.']],
      ['Quel est son plat préféré ?', 'La pizza de son père.', ['Le poisson.', 'La soupe.', 'Les champignons.'], ['La pizza.', 'C’est la pizza de son père.', 'C’est la pizza.', 'Son plat préféré, c’est la pizza de son père.']]] },
  { titel: 'Message de M. Lenz à la classe', text: 'Bonjour à tous ! Vendredi, nous faisons une fête dans la classe. Mia et Noah vont au marché jeudi après l’école. Voici la liste : deux kilos de pommes, un paquet de biscuits, six bouteilles de jus d’orange et 300 grammes de fromage. Ben apporte des gobelets. Notre budget : 40 euros. Attention : Sara ne mange pas de fromage. Elle préfère les fruits.',
    rf: [['La fête est vendredi.', true, 'Vendredi, nous faisons une fête dans la classe.'], ['Mia et Noah vont au supermarché.', false, 'Mia et Noah vont au marché'], ['Ils achètent deux kilos de pommes.', true, 'deux kilos de pommes'],
      ['Ils achètent trois bouteilles de jus d’orange.', false, 'six bouteilles de jus d’orange'], ['Le budget est de 40 euros.', true, 'Notre budget : 40 euros.'], ['Sara adore le fromage.', false, 'Sara ne mange pas de fromage.']],
    info: [['Quand est-ce que Mia et Noah vont au marché ?', 'Jeudi après l’école.', ['Vendredi matin.', 'Samedi.', 'Mercredi après-midi.'], ['Jeudi.', 'Ils vont au marché jeudi après l’école.', 'Le jeudi après l’école.']],
      ['Qu’est-ce que Ben apporte ?', 'Des gobelets.', ['Des biscuits.', 'Du fromage.', 'Des pommes.'], ['Il apporte des gobelets.', 'Ben apporte des gobelets.']],
      ['Qu’est-ce que Sara préfère ?', 'Les fruits.', ['Le fromage.', 'Les biscuits.', 'Le jus d’orange.'], ['Elle préfère les fruits.', 'Sara préfère les fruits.', 'Des fruits.']]] },
  { titel: 'Samedi matin', text: 'Samedi matin, Sara va à la boulangerie. Devant la boulangerie, elle rencontre son voisin, M. Petit. « Bonjour, Monsieur Petit ! Comment allez-vous ? » – « Très bien, merci, Sara. Et toi ? » Ensuite, elle voit sa copine Chloé. Les deux filles se font la bise. « Salut, Chloé ! Ça va ? » – « Bof, je suis un peu fatiguée. » Elles prennent un chocolat chaud au café. Sara paie pour elle et pour Chloé : ça fait six euros.',
    rf: [['Sara va à la boulangerie samedi matin.', true, 'Samedi matin, Sara va à la boulangerie.'], ['M. Petit est le voisin de Sara.', true, 'son voisin, M. Petit'], ['Sara vouvoie M. Petit.', true, 'Bonjour, Monsieur Petit ! Comment allez-vous ?'],
      ['Chloé va très bien.', false, 'Bof, je suis un peu fatiguée.'], ['Sara et Chloé se serrent la main.', false, 'Les deux filles se font la bise.'], ['Les deux chocolats coûtent huit euros.', false, 'ça fait six euros']],
    info: [['Qui est M. Petit ?', 'Le voisin de Sara.', ['Le professeur de Sara.', 'Le père de Chloé.', 'Le boulanger.'], ['C’est le voisin de Sara.', 'Son voisin.', 'C’est son voisin.', 'Il est le voisin de Sara.']],
      ['Comment va Chloé ?', 'Elle est un peu fatiguée.', ['Très bien.', 'Elle est malade.', 'Elle est très contente.'], ['Un peu fatiguée.', 'Elle est fatiguée.', 'Fatiguée.', 'Bof, elle est un peu fatiguée.']],
      ['Qu’est-ce que les filles prennent au café ?', 'Un chocolat chaud.', ['Un thé.', 'Un jus d’orange.', 'Une crêpe.'], ['Elles prennent un chocolat chaud.', 'Des chocolats chauds.', 'Elles prennent des chocolats chauds.', 'Deux chocolats chauds.']]] },
];
// Drei Aufgaben hintereinander zum selben Text – wie im Test (ein Text, mehrere Fragen)
let leseZ = ganz(0, 14);
const leseText = () => TEXTE[Math.floor(leseZ++ / 3) % TEXTE.length];
const kasten = (tx) => textKasten(tx.titel, esc(tx.text));
const EIGEN = /^(«|M\. |Mia|Noah|Ben|Sara|Jade|Malik|Lina|Yusuf|Chloé|Inès|Amira)/;
const varianten = (ls) => [...new Set(ls.flatMap((x) => { const o = x.replace(/«\s*|\s*»/g, ''); return [x, o, ...(EIGEN.test(x) ? [] : [klein1(x), klein1(o)])]; }))];
const C_RF = ['Lis le texte. Vrai ou faux ?', 'Lies den Text. Richtig oder falsch?'];
const C_INFO = ['Lis le texte et réponds aux questions.', 'Lies den Text und beantworte die Fragen.'];
const E6 = {
  id: 'lecture', t: 'Texte inconnu', sy: '📖', farbe: '#ff9f6b', ex: 'Ex. 6', punkte: 10,
  imTest: [C_RF, C_INFO],
  regeln: [
    { t: 'Erst die Frage, dann der Text', kurz: 'Lies zuerst den Satz oder die Frage. Such dann im Text das <b>Schlüsselwort</b> (Name, Zahl, Farbe, Essen …).',
      html: () => lead('Du musst nicht jedes Wort verstehen. So gehst du vor:') +
        regeln(['① Lies den <b>Satz</b> oder die <b>Frage</b>.', '② Such im Text das <b>Schlüsselwort</b>: einen Namen, eine Zahl, eine Farbe.', '③ Lies den Satz im Text <b>genau</b> – und vergleiche.']) +
        kasten(TEXTE[0]) + soTest(C_RF[0], C_RF[1], '« Malik a treize ans. »', '<b>faux</b> – im Text steht: Malik a <b>quatorze</b> ans.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Vrai ou faux: auf kleine Wörter achten', kurz: 'Achte auf <b>Zahlen, Farben, Namen</b> und auf <b>ne … pas</b>. Nur wenn <b>alles</b> stimmt, ist der Satz <b>vrai</b>.',
      html: () => lead('Falsche Sätze sehen fast so aus wie der Text. Oft ist nur <b>ein</b> Wort anders:') +
        regeln(['Text: « quatorze ans » – Satz: « treize ans » → <b>faux</b>', 'Text: « Je <b>ne</b> mange <b>pas</b> de viande. » – Satz: « Jade mange de la viande. » → <b>faux</b>', 'Text: « Il est très grand. » – Satz: « Malik est petit. » → <b>faux</b>']) +
        trick('<b>vrai</b> = richtig · <b>faux</b> = falsch. Ein Satz ist nur vrai, wenn <b>alles</b> stimmt.'),
      aufgaben: ['rf', 'rf'] },
    { t: 'Fragen beantworten', kurz: '<b>Qui ?</b> Person · <b>Où ?</b> Ort · <b>Quand ?</b> Zeit · <b>Qu’est-ce que … ?</b> Sache · <b>Combien ?</b> Zahl, Preis. Aus je wird <b>il / elle</b>.',
      html: () => lead('Das Fragewort sagt dir, was du im Text suchst. Eine kurze Antwort reicht – oder ein ganzer Satz mit <b>il / elle</b>.') +
        tabelle(['Frage', 'du suchst', 'Antwort'], [['Qui est Malik ?', 'eine Person', 'Le cousin de Jade.'], ['Où est Lina ?', 'einen Ort', 'À la boutique.'], ['Quand … ?', 'eine Zeit', 'Jeudi après l’école.'], ['Combien coûte la veste ?', 'einen Preis', '79 euros.'], ['Qu’est-ce que Jade adore ?', 'eine Sache', 'Les pâtes.']]) +
        achtung('Im Text spricht Jade selbst: « J’adore les pâtes. » Du schreibst <b>über</b> sie: <b>Elle</b> adore les pâtes.'),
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

// ---------- Etappe 7: Mon texte – mon portrait ----------
const BSP7 = 'Je m’appelle Rui. J’ai treize ans. Je suis assez grand. J’ai les cheveux courts et noirs. J’ai les yeux marron. Aujourd’hui, je porte une veste bleue et une casquette. J’adore la pizza. Je déteste les épinards.';
const E7 = {
  id: 'texte', t: 'Mon texte : mon portrait', sy: '✍️', farbe: '#2fd3a0', ex: 'Ex. 7', punkte: 8,
  imTest: [['Écris ton portrait pour ta correspondante : nom, âge, taille, cheveux, yeux, vêtements, ce que tu adores et ce que tu détestes.', 'Beschreib dich für deine Brieffreundin: Name, Alter, Größe, Haare, Augen, Kleidung, was du sehr magst und was du gar nicht magst.']],
  regeln: [{ t: 'So schreibst du dein Porträt', kurz: '',
    html: () => lead('Im Test schreibst du einen kurzen Text über dich (oder über eine ausgedachte Person). Hier baust du ihn <b>einmal</b> – dann lernst du ihn, bis er sitzt.') +
      textKasten('Beispiel: Rui écrit à Zoé', esc(BSP7)) + hoerAlle(BSP7, 'Beispiel anhören') +
      regeln(['Haare und Augen mit <b>avoir</b>: J’<b>ai</b> les cheveux courts. · Größe mit <b>être</b>: Je <b>suis</b> assez grand.', 'Als Mädchen passt du das Adjektiv an: Je suis grand<b>e</b>. · Haare: les cheveux long<b>s</b> (Mehrzahl).', 'Nach <b>j’adore</b> und <b>je déteste</b> steht le, la, les: J’adore <b>la</b> pizza.']) +
      achtung('Du darfst auch eine ausgedachte Person beschreiben. Deine Adresse oder Handynummer gehören <b>nicht</b> in den Text.') }],
  schreiben: {
    consigne: ['Écris ton portrait. Écris une phrase complète.', 'Schreib dein Porträt. Schreib einen ganzen Satz.'],
    merken: ['Je m’appelle … · J’ai … ans. · Je suis grand(e) / petit(e).', 'J’ai les cheveux … · J’ai les yeux … (avoir!) · Aujourd’hui, je porte …', 'J’adore les … · Je déteste la … – Großbuchstabe am Anfang, Punkt am Ende.'],
    felder: [
      { id: 'nom', frage: 'Comment tu t’appelles ? (Wie heißt du?)', vor: 'Je m’appelle', beispiele: ['Sam', 'Lina', 'Yusuf', 'Mia'], muss: 'appelle|suis' },
      { id: 'age', frage: 'Tu as quel âge ? (Wie alt bist du?)', vor: 'J’ai', nach: ' ans.', beispiele: ['douze', 'treize', 'quatorze'], muss: 'ai|ans' },
      { id: 'taille', frage: 'Tu es grand(e) ou petit(e) ? (Bist du groß oder klein?)', vor: 'Je suis', beispiele: ['assez grand', 'assez grande', 'petit', 'petite', 'très grand'], muss: 'suis' },
      { id: 'cheveux', frage: 'Comment sont tes cheveux ? (Wie sind deine Haare?)', vor: 'J’ai les cheveux', beispiele: ['courts et noirs', 'longs et bruns', 'frisés', 'blonds'], muss: 'cheveux' },
      { id: 'yeux', frage: 'De quelle couleur sont tes yeux ? (Welche Farbe haben deine Augen?)', vor: 'J’ai les yeux', beispiele: ['marron', 'bleus', 'verts', 'noirs'], muss: 'yeux' },
      { id: 'tenue', frage: 'Qu’est-ce que tu portes aujourd’hui ? (Was trägst du heute?)', vor: 'Aujourd’hui, je porte', beispiele: ['un jean bleu et un sweat gris', 'une veste rouge et des baskets blanches', 'un pull vert'], muss: 'porte' },
      { id: 'adore', frage: 'Qu’est-ce que tu adores manger ? (Was isst du sehr gern?)', vor: 'J’adore', beispiele: ['les frites', 'la pizza', 'les pâtes', 'le chocolat'], muss: 'adore|aime|pr[ée]f[èe]re' },
      { id: 'deteste', frage: 'Qu’est-ce que tu détestes ? (Was magst du gar nicht?)', vor: 'Je déteste', beispiele: ['les épinards', 'la soupe', 'le poisson'], muss: 'd[ée]teste|aime pas' },
    ],
  },
};

export default {
  code: 'TEST-FR2', fach: 'fr', nr: 2, titel: 'Moi et les autres', thema: 'Décrire une personne, vêtements et couleurs, magasins et produits, nourriture et repas, saluer', a1: '#127c74', a2: '#8fd1c9', sprache: 'fr',
  etappen: [E1, E2, E3, E4, E5, E6, E7],
  fragen: ['Welcher Teil des Tests ging heute schon leichter?', 'Was übst du morgen noch – und wie?'],
  belohnung: ['Hoodie „Arc-en-ciel“', { art: 'oben', sy: '🌈', wert: '#127c74' }],
};
