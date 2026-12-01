// KOMPASS EXTRA „Achtsam im Wald“: eine Stunde (60 Min) draußen, kompakt auf zwei Seiten (Auftrag 1.12.2026, zweite Fassung),
// auf Deutsch, Englisch und Französisch:
// Seite 1 Ablauf für die Lehrperson, Seite 2 Challenge-Blatt für die Teams mit fünf Challenges:
// Farben finden, Geräusche hören und aufschreiben, Tierspuren, Texturen, Lieblingsbaum oder -pflanze fotografieren.
//   node tools/kompass/wald.mjs [<zielordner>] [de,en,fr]        (Standard: offline/kompass, alle drei Sprachen)
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';

const HIER = dirname(fileURLToPath(import.meta.url));
const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const SPRACHEN = (process.argv[3] || 'de,en,fr').split(',');
const require = createRequire(join(HIER, '..', '..', 'package.json'));
const { chromium } = require('playwright');
const PEEPS = JSON.parse(readFileSync(join(HIER, 'peeps-ich.json'), 'utf8'));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const schrift = (d) => pathToFileURL(join(HIER, 'schrift', d)).href;
const peep = (k, h) => `<div class="peep" style="height:${h}mm">${PEEPS[k]}</div>`;

// ---------------------------------------------------------------- Inhalte, sprachunabhängig
const FARBTOENE = ['#3f8f3a', '#6b4a2b', '#e0b62c', '#b8412c', '#8d949c', '#f3efe6'];
const SPUR_EMOJI = ['🌰', '🪶', '🕳️', '🪵', '👣', '🕸️', '🍃', '🐌'];
const TEXTUR_EMOJI = ['🪶', '🪨', '🫧', '🌵', '💧', '🧱'];
const CHIP_EMOJI = ['🎨', '👂', '🐾', '✋', '📷'];

// ---------------------------------------------------------------- Texte je Sprache
// {chips} im Ablauf wird durch die fünf Challenge-Chips ersetzt.
const TEXTE = {
  de: {
    datei: 'Kompass-Extra-Achtsam-im-Wald.pdf',
    titel: 'Achtsam im Wald',
    kicker: 'Kompass Extra · eine Stunde draußen · für die Lehrperson',
    intro: 'Fünf Challenges, bei denen die Schüler mit allen Sinnen hinschauen, hinhören und anfassen. Weniger rennen, mehr bemerken.',
    material: ['Material', ['Challenge-Blatt (S. 2), eines pro Team (2–3 Schüler), Unterlage und Stift', 'Ein Handy pro Team für das Foto', 'Pfeife, Erste-Hilfe-Set, Zeckenpinzette']],
    sicherheit: ['Sicherheit', ['Gebiet vorher abgehen, Grenzen zeigen', 'Pfiff: einmal = still, dreimal = zum Treffpunkt', 'Teams bleiben in Sichtweite; nichts essen, keine Pilze anfassen', 'Lange Hosen; danach auf Zecken absuchen']],
    ablauf: 'Ablauf · 60 Minuten',
    spalten: ['Zeit', 'Was passiert'],
    zeilen: [
      ['0–5', '<b>Start am Treffpunkt.</b> Regeln, Pfiff und Grenzen zeigen. Teams bilden, Blätter verteilen, jeder kreist seine Stimmung „vorher“ ein. Handys bleiben im Rucksack, nur eines pro Team darf für das Foto raus.'],
      ['5–10', '<b>Ankommen.</b> Alle stehen im Kreis, Augen zu oder Blick auf den Boden. Eine Minute ganz still: Was hört ihr? Was riecht ihr? Drei tiefe Atemzüge, dann geht es los.', '„Heute gewinnt nicht, wer am schnellsten ist, sondern wer am meisten bemerkt.“'],
      ['10–45', '<b>Fünf Challenges im Team</b>, in beliebiger Reihenfolge: {chips} Für die Geräusche setzt sich das Team hin und ist <b>zwei Minuten ganz still</b>, erst danach wird aufgeschrieben. Nur nehmen, was schon am Boden liegt; nichts abreißen. Nach 20 Minuten ein Pfiff: Zwischenstand, wer braucht Hilfe?'],
      ['45–55', '<b>Zurück zum Treffpunkt, zeigen.</b> Jedes Team zeigt sein Foto und erzählt, warum es gerade diesen Baum oder diese Pflanze gewählt hat. Dann reihum: das seltsamste Geräusch, die schwierigste Farbe, die beste Spur.'],
      ['55–60', '<b>Abschluss.</b> Stimmung „nachher“ einkreisen und vergleichen. Jeder sagt ein Wort für die Stunde.', '„Was davon könnt ihr auch zu Hause machen? Kurz rausgehen, still hinhören, tief atmen.“'],
    ],
    chips: ['Farben', 'Geräusche', 'Tierspuren', 'Texturen', 'Lieblingsbaum'],
    unruhig: ['Wenn die Gruppe unruhig ist', 'Zum Start ein kurzes Fangspiel, dann erst die Minute Stille. Feste Teams, klare Zeit: nach 20 Minuten Pfiff. Wer schnell fertig ist, sucht eine zweite Farbe für jedes Feld.'],
    regen: ['Wenn es regnet', 'Regen hören ist ein eigenes Geräusch. Blätter in Klarsichthüllen, Bleistifte. Bei Gewitter oder Sturm nicht in den Wald, sondern auf den Schulhof mit Bäumen.'],
    hintergrund: '<b>Hintergrund.</b> Die Stunde folgt dem „Flow Learning“ von Joseph Cornell (<i>Mit Kindern die Natur erleben</i>): ankommen, Sinne schärfen, selbst erleben, teilen. Achtsamkeit heißt, absichtlich und ohne zu bewerten im Moment zu sein (Jon Kabat-Zinn). Zeit im Wald senkt bei vielen Menschen messbar Stress („Waldbaden“, Shinrin-yoku); die Stimmung vorher und nachher macht das für die Schüler sichtbar.',
    blattTitel: 'Wald-Challenge',
    blattIntro: 'Fünf Challenges, ihr entscheidet die Reihenfolge. Schafft ihr alle? Hakt das Kästchen rechts ab.',
    team: 'Team',
    vorher: 'Wie geht’s dir? Vorher:',
    nachher: 'Nachher:',
    geschafft: 'geschafft',
    ch: [
      ['Farben', 'Findet etwas in jeder Farbe. Was ist es?'],
      ['Geräusche', 'Setzt euch hin, zwei Minuten ganz still. Dann schreibt auf, was ihr gehört habt.'],
      ['Tierspuren', 'Findet mindestens drei Spuren. Nicht anfassen: Kot, tote Tiere, Pilze.'],
      ['Texturen', 'Findet etwas, das sich so anfühlt. Schreibt auf, was es ist.'],
      ['Lieblingsbaum oder Lieblingspflanze', 'Fotografiert euren Liebling mit dem Handy.'],
    ],
    farben: ['grün', 'braun', 'gelb', 'rot', 'grau', 'hell / weiß'],
    nah: 'nah', weit: 'weit',
    leisestes: 'Das leiseste Geräusch war:',
    spuren: ['angeknabberter Zapfen oder Nuss', 'Feder', 'Loch im Boden', 'Loch im Baum (Specht)', 'Fußabdruck im Matsch', 'Spinnennetz', 'angefressenes Blatt', 'Schleimspur'],
    welchesTier: 'Welches Tier war das wohl?',
    texturen: ['weich', 'rau', 'glatt', 'stachelig', 'feucht', 'hart'],
    foto: ['Was ist es?', 'Warum gerade dieser?', 'So fühlt sich die Rinde oder das Blatt an:'],
    zeichnen: 'Oder zeichnet ihn hier.',
    fussRegel: 'Nur nehmen, was am Boden liegt. Nichts abreißen.',
  },
  en: {
    datei: 'Kompass-Extra-Mindful-in-the-Forest.pdf',
    titel: 'Mindful in the Forest',
    kicker: 'Kompass Extra · one hour outdoors · for the teacher',
    intro: 'Five challenges in which pupils look, listen and touch with all their senses. Less running, more noticing.',
    material: ['Materials', ['Challenge sheet (p. 2), one per team (2–3 pupils), clipboard and pen', 'One phone per team for the photo', 'Whistle, first-aid kit, tick tweezers']],
    sicherheit: ['Safety', ['Walk the area beforehand, show the boundaries', 'Whistle: once = silence, three times = back to the meeting point', 'Teams stay within sight; eat nothing, don’t touch mushrooms', 'Long trousers; check for ticks afterwards']],
    ablauf: 'Lesson plan · 60 minutes',
    spalten: ['Time', 'What happens'],
    zeilen: [
      ['0–5', '<b>Start at the meeting point.</b> Explain the rules, the whistle and the boundaries. Form teams, hand out the sheets, everyone circles their mood “before”. Phones stay in bags; only one per team may come out for the photo.'],
      ['5–10', '<b>Arriving.</b> Everyone stands in a circle, eyes closed or looking at the ground. One minute of complete silence: What can you hear? What can you smell? Three deep breaths, then off you go.', '“Today the winner isn’t the fastest, but the one who notices the most.”'],
      ['10–45', '<b>Five challenges in teams</b>, in any order: {chips} For the sounds, the team sits down and stays <b>completely silent for two minutes</b>; only then do they write. Only take what is already on the ground; don’t pull anything off. After 20 minutes, one whistle: progress check, who needs help?'],
      ['45–55', '<b>Back to the meeting point, show and tell.</b> Each team shows its photo and explains why it chose this particular tree or plant. Then take turns: the strangest sound, the hardest colour, the best track.'],
      ['55–60', '<b>Wrap-up.</b> Circle the mood “after” and compare. Everyone says one word about the lesson.', '“Which of these things can you do at home too? Step outside for a moment, listen quietly, breathe deeply.”'],
    ],
    chips: ['Colours', 'Sounds', 'Animal tracks', 'Textures', 'Favourite tree'],
    unruhig: ['If the group is restless', 'Start with a quick game of tag, then the minute of silence. Fixed teams, clear timing: whistle after 20 minutes. Teams that finish early find a second thing for each colour.'],
    regen: ['If it rains', 'The rain itself is a sound to listen to. Sheets in plastic sleeves, pencils. In a thunderstorm or strong wind, don’t go into the forest; use the school grounds with trees instead.'],
    hintergrund: '<b>Background.</b> The lesson follows Joseph Cornell’s “Flow Learning” (<i>Sharing Nature with Children</i>): arrive, sharpen the senses, experience directly, share. Mindfulness means paying attention on purpose, in the present moment and without judging (Jon Kabat-Zinn). For many people, time in the forest measurably lowers stress (“forest bathing”, shinrin-yoku); the mood before and after makes this visible to the pupils.',
    blattTitel: 'Forest Challenge',
    blattIntro: 'Five challenges, you choose the order. Can you do them all? Tick the box on the right.',
    team: 'Team',
    vorher: 'How are you? Before:',
    nachher: 'After:',
    geschafft: 'done',
    ch: [
      ['Colours', 'Find something in each colour. What is it?'],
      ['Sounds', 'Sit down and stay completely silent for two minutes. Then write down what you heard.'],
      ['Animal tracks', 'Find at least three signs. Don’t touch: droppings, dead animals, mushrooms.'],
      ['Textures', 'Find something that feels like this. Write down what it is.'],
      ['Favourite tree or plant', 'Take a photo of your favourite with the phone.'],
    ],
    farben: ['green', 'brown', 'yellow', 'red', 'grey', 'light / white'],
    nah: 'near', weit: 'far',
    leisestes: 'The quietest sound was:',
    spuren: ['nibbled cone or nut', 'feather', 'hole in the ground', 'hole in a tree (woodpecker)', 'footprint in the mud', 'spider web', 'nibbled leaf', 'slime trail'],
    welchesTier: 'Which animal might it have been?',
    texturen: ['soft', 'rough', 'smooth', 'prickly', 'damp', 'hard'],
    foto: ['What is it?', 'Why this one?', 'The bark or the leaf feels like this:'],
    zeichnen: 'Or draw it here.',
    fussRegel: 'Only take what is on the ground. Don’t pull anything off.',
  },
  fr: {
    datei: 'Kompass-Extra-Pleine-conscience-en-foret.pdf',
    titel: 'Pleine conscience en forêt',
    kicker: 'Kompass Extra · une heure dehors · pour l’enseignant(e)',
    intro: 'Cinq défis où les élèves regardent, écoutent et touchent avec tous leurs sens. Moins courir, plus remarquer.',
    material: ['Matériel', ['Feuille de défis (p. 2), une par équipe (2–3 élèves), support rigide et stylo', 'Un téléphone par équipe pour la photo', 'Sifflet, trousse de secours, tire-tique']],
    sicherheit: ['Sécurité', ['Parcourir la zone avant, montrer les limites', 'Sifflet : une fois = silence, trois fois = retour au point de rendez-vous', 'Les équipes restent à portée de vue ; ne rien manger, ne pas toucher aux champignons', 'Pantalon long ; vérifier les tiques après la sortie']],
    ablauf: 'Déroulement · 60 minutes',
    spalten: ['Temps', 'Ce qui se passe'],
    zeilen: [
      ['0–5', '<b>Départ au point de rendez-vous.</b> Expliquer les règles, le sifflet et les limites. Former les équipes, distribuer les feuilles, chacun entoure son humeur « avant ». Les téléphones restent dans le sac ; un seul par équipe peut sortir pour la photo.'],
      ['5–10', '<b>Arriver.</b> Tout le monde se tient en cercle, yeux fermés ou regard vers le sol. Une minute de silence complet : Qu’entendez-vous ? Que sentez-vous ? Trois grandes respirations, puis c’est parti.', '« Aujourd’hui, ce n’est pas le plus rapide qui gagne, mais celui qui remarque le plus de choses. »'],
      ['10–45', '<b>Cinq défis en équipe</b>, dans l’ordre de leur choix : {chips} Pour les sons, l’équipe s’assoit et reste <b>deux minutes en silence complet</b> ; ensuite seulement, on note. Ne prendre que ce qui est déjà par terre ; ne rien arracher. Après 20 minutes, un coup de sifflet : point d’étape, qui a besoin d’aide ?'],
      ['45–55', '<b>Retour au point de rendez-vous, on montre.</b> Chaque équipe montre sa photo et explique pourquoi elle a choisi cet arbre ou cette plante. Puis à tour de rôle : le son le plus étrange, la couleur la plus difficile, la plus belle trace.'],
      ['55–60', '<b>Clôture.</b> Entourer l’humeur « après » et comparer. Chacun dit un mot sur cette heure.', '« Qu’est-ce que vous pouvez aussi faire à la maison ? Sortir un moment, écouter en silence, respirer profondément. »'],
    ],
    chips: ['Couleurs', 'Sons', 'Traces d’animaux', 'Textures', 'Arbre préféré'],
    unruhig: ['Si le groupe est agité', 'Commencer par un petit jeu de chat, puis seulement la minute de silence. Équipes fixes, temps clair : coup de sifflet après 20 minutes. Les équipes qui ont fini vite cherchent une deuxième chose pour chaque couleur.'],
    regen: ['S’il pleut', 'La pluie est un son à écouter. Feuilles dans des pochettes plastiques, crayons à papier. En cas d’orage ou de tempête, pas de forêt : aller dans la cour de l’école, près des arbres.'],
    hintergrund: '<b>Contexte.</b> L’heure suit le « Flow Learning » de Joseph Cornell (<i>Vivez la nature avec les enfants</i>) : arriver, éveiller les sens, vivre l’expérience, partager. La pleine conscience, c’est être attentif au moment présent, volontairement et sans juger (Jon Kabat-Zinn). Chez beaucoup de personnes, le temps passé en forêt réduit le stress de façon mesurable (« bain de forêt », shinrin-yoku) ; l’humeur avant et après le rend visible pour les élèves.',
    blattTitel: 'Défis en forêt',
    blattIntro: 'Cinq défis, vous choisissez l’ordre. Vous arrivez à tous les réussir ? Cochez la case à droite.',
    team: 'Équipe',
    vorher: 'Comment ça va ? Avant :',
    nachher: 'Après :',
    geschafft: 'réussi',
    ch: [
      ['Couleurs', 'Trouvez quelque chose de chaque couleur. Qu’est-ce que c’est ?'],
      ['Sons', 'Asseyez-vous, deux minutes en silence complet. Puis notez ce que vous avez entendu.'],
      ['Traces d’animaux', 'Trouvez au moins trois traces. Ne pas toucher : crottes, animaux morts, champignons.'],
      ['Textures', 'Trouvez quelque chose qui est comme ça au toucher. Notez ce que c’est.'],
      ['Arbre ou plante préférée', 'Prenez votre favori en photo avec le téléphone.'],
    ],
    farben: ['vert', 'brun', 'jaune', 'rouge', 'gris', 'clair / blanc'],
    nah: 'près', weit: 'loin',
    leisestes: 'Le son le plus discret était :',
    spuren: ['pomme de pin ou noix grignotée', 'plume', 'trou dans le sol', 'trou dans un arbre (pic)', 'empreinte dans la boue', 'toile d’araignée', 'feuille grignotée', 'trace de bave'],
    welchesTier: 'Quel animal était-ce, à votre avis ?',
    texturen: ['doux', 'rugueux', 'lisse', 'piquant', 'humide', 'dur'],
    foto: ['Qu’est-ce que c’est ?', 'Pourquoi ce choix ?', 'L’écorce ou la feuille est comme ça au toucher :'],
    zeichnen: 'Ou faites un dessin ici.',
    fussRegel: 'Ne prendre que ce qui est par terre. Ne rien arracher.',
  },
};

// Französische Typografie: schmales geschütztes Leerzeichen vor : ; ! ? » und nach «.
const typo = (sprache, html) => (sprache === 'fr' ? html.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ') : html);

// ---------------------------------------------------------------- Stil
const CSS = `
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-regular.ttf')}'); font-weight: 400; }
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-bold.ttf')}'); font-weight: 700; }
@font-face { font-family: 'Atkinson'; src: url('${schrift('atkinson-italic.ttf')}'); font-weight: 400; font-style: italic; }
@font-face { font-family: 'Bricolage'; src: url('${schrift('bricolage-500.ttf')}'); font-weight: 500; }
@font-face { font-family: 'Bricolage'; src: url('${schrift('bricolage-700.ttf')}'); font-weight: 700; }
:root { --k: #2e7d4f; --kz: #e3f1e7; --km: #a8d5b6; --erde: #8a5a2b; --erdez: #f3e8da; --tinte: #1b2233; --leise: #5b6474; --linie: #c9d0da; --warn: #fdf0d8; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: 'Atkinson', 'Noto Color Emoji', sans-serif; font-size: 10.5pt; line-height: 1.4; color: var(--tinte); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
h1, h2, h3 { font-family: 'Bricolage', 'Atkinson', sans-serif; font-weight: 700; margin: 0; line-height: 1.12; }
p { margin: 0; }
.e { font-family: 'Noto Color Emoji'; font-style: normal; }
.peep svg { height: 100%; width: auto; display: block; }
.peep { display: flex; justify-content: center; }
.seite { width: 210mm; height: 297mm; padding: 0 13mm 12mm; position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 3mm; break-after: page; }
.fuss { position: absolute; left: 13mm; right: 13mm; bottom: 5.5mm; display: flex; justify-content: space-between; font-size: 8pt; color: var(--leise); }
.band { margin: 0 -13mm; padding: 9mm 13mm 6mm; background: var(--k); color: #fff; position: relative; overflow: hidden; flex: none; }
.band::before { content: ""; position: absolute; right: -25mm; top: -40mm; width: 110mm; height: 110mm; border-radius: 50%; background: var(--km); opacity: .22; }
.band .kicker { font: 700 8.5pt 'Bricolage'; letter-spacing: .16em; text-transform: uppercase; opacity: .85; position: relative; }
.band h1 { font-size: 28pt; margin-top: 1mm; position: relative; }
.band p { font-size: 11pt; max-width: 125mm; margin-top: 1.5mm; position: relative; }
.band .bp { position: absolute; right: 12mm; bottom: -1mm; display: flex; gap: 2mm; align-items: flex-end; }
h2 { font-size: 13pt; color: var(--k); }
.zwei { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.box { background: var(--kz); border-radius: 3mm; padding: 2.5mm 3.5mm; flex: none; font-size: 9.8pt; }
.box.warn { background: var(--warn); }
.box.grau { background: #f3f5f8; font-size: 9pt; }
.box h3 { font-size: 11pt; color: var(--k); margin-bottom: .8mm; }
.box.warn h3 { color: #a35f00; }
ul { margin: 0; padding-left: 4.5mm; } li { margin: .2mm 0; }
table { width: 100%; border-collapse: collapse; flex: none; }
th { text-align: left; font: 700 8pt 'Bricolage'; letter-spacing: .06em; text-transform: uppercase; color: var(--k); border-bottom: 0.5mm solid var(--k); padding: 1mm 1.5mm; }
td { vertical-align: top; border-bottom: 0.3mm solid var(--linie); padding: 2mm 1.5mm; font-size: 10.2pt; }
td.zeit { font-weight: 700; color: var(--k); white-space: nowrap; width: 15mm; font-variant-numeric: tabular-nums; }
td .sag { display: block; margin-top: .8mm; font-style: italic; color: var(--k); }
.chips { display: flex; flex-wrap: wrap; gap: 1.5mm; }
.chips span { background: #fff; border-radius: 99px; padding: .5mm 2.5mm; font-size: 9.5pt; font-weight: 700; }
/* Challenge-Blatt */
.blatt-kopf { display: grid; grid-template-columns: 1fr 72mm; gap: 4mm; align-items: end; flex: none; padding-top: 9mm; }
.blatt-kopf h1 { font-size: 26pt; color: var(--k); }
.blatt-kopf p { font-size: 10.5pt; }
.team { display: grid; gap: 1mm; font-size: 10pt; color: var(--leise); }
.team .l { border-bottom: 0.4mm solid var(--linie); height: 8mm; }
.ch { border: 0.5mm solid var(--km); border-radius: 4mm; padding: 2.6mm 3.5mm; display: grid; gap: 1.8mm; flex: none; }
.ch-kopf { display: flex; align-items: center; gap: 2.5mm; }
.ch-kopf .e { font-size: 17pt; line-height: 1; }
.ch-kopf h2 { font-size: 13.5pt; color: var(--tinte); }
.ch-kopf .nr { font: 700 8pt 'Bricolage'; color: #fff; background: var(--k); border-radius: 99px; padding: .6mm 2.4mm; }
.ch-kopf .auf { font-size: 9.8pt; color: var(--leise); margin-left: auto; text-align: right; max-width: 92mm; }
.ch-kopf .ok { width: 7mm; height: 7mm; border: 0.5mm solid var(--k); border-radius: 1.5mm; flex: none; }
.farben { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; }
.farben div { display: grid; gap: .8mm; }
.farben i { height: 7mm; border-radius: 1.5mm; border: 0.3mm solid #c9d0da; }
.farben span { font-size: 8pt; color: var(--leise); text-align: center; }
.farben .l { border-bottom: 0.3mm solid var(--linie); height: 7mm; }
.ger { display: grid; grid-template-columns: 1fr 1fr; gap: 0 6mm; }
.ger div { display: flex; align-items: flex-end; gap: 2mm; border-bottom: 0.3mm solid var(--linie); height: 8.5mm; padding-bottom: .8mm; font-size: 8.5pt; color: var(--leise); }
.ger div .n { font: 700 9pt 'Bricolage'; color: var(--k); width: 4mm; }
.ger div .sp { flex: 1; }
.ger div i { width: 4mm; height: 4mm; border-radius: 50%; border: 0.4mm solid var(--k); display: inline-block; vertical-align: -0.6mm; }
.spuren { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5mm 3mm; font-size: 9.5pt; }
.spuren span { display: flex; align-items: center; gap: 1.5mm; }
.spuren i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; }
.spuren .e { font-size: 12pt; }
.zeile { display: flex; align-items: flex-end; gap: 2mm; font-size: 10pt; }
.zeile .l { flex: 1; border-bottom: 0.3mm solid var(--linie); height: 7mm; }
.tex { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.6mm 5mm; }
.tex div { display: flex; align-items: flex-end; gap: 1.8mm; height: 8.5mm; border-bottom: 0.3mm solid var(--linie); padding-bottom: .8mm; }
.tex b { font-size: 10pt; color: var(--k); min-width: 17mm; }
.tex .e { font-size: 12pt; }
.foto { display: grid; grid-template-columns: 1fr 44mm; gap: 4mm; align-items: center; }
.foto .rahmen { border: 0.5mm dashed var(--km); border-radius: 3mm; height: 26mm; display: grid; place-items: center; font-size: 8.5pt; color: var(--leise); text-align: center; padding: 2mm; }
.stimmung { display: flex; align-items: center; gap: 3mm; font-size: 10pt; flex: none; }
.stimmung b { color: var(--k); font-family: 'Bricolage'; white-space: nowrap; }
.stimmung .e { font-size: 14pt; letter-spacing: 3mm; white-space: nowrap; }
`;

function seiten(t) {
  const s = [];
  const liste = ([h, punkte]) => `<h3>${h}</h3><ul>${punkte.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  const chips = `<div class="chips" style="margin:1mm 0">${t.chips.map((x, i) => `<span>${CHIP_EMOJI[i]} ${x}</span>`).join('')}</div>`;
  // ---------- Seite 1: für die Lehrperson
  s.push(`<section class="seite">
    <div class="band"><div class="kicker">${t.kicker}</div><h1>${t.titel}</h1>
      <p>${t.intro}</p>
      <div class="bp">${peep('u-finn', 34)}${peep('k1-leise', 26)}</div></div>
    <div class="zwei">
      <div class="box">${liste(t.material)}</div>
      <div class="box warn">${liste(t.sicherheit)}</div>
    </div>
    <h2>${t.ablauf}</h2>
    <table><thead><tr><th>${t.spalten[0]}</th><th>${t.spalten[1]}</th></tr></thead><tbody>
      ${t.zeilen.map(([zeit, was, sag]) => `<tr><td class="zeit">${zeit}</td><td>${was.replace('{chips}', chips)}${sag ? `<span class="sag">${sag}</span>` : ''}</td></tr>`).join('\n      ')}
    </tbody></table>
    <div class="zwei">
      <div class="box"><h3>${t.unruhig[0]}</h3><p>${t.unruhig[1]}</p></div>
      <div class="box"><h3>${t.regen[0]}</h3><p>${t.regen[1]}</p></div>
    </div>
    <div class="box grau">${t.hintergrund}</div>
    <div class="fuss"><span>Kompass Extra · ${t.titel}</span><span>1</span></div></section>`);

  // ---------- Seite 2: Challenge-Blatt
  const ch = (nr, e, inhalt) => `<div class="ch"><div class="ch-kopf"><span class="nr">${nr}</span><span class="e">${e}</span><h2>${t.ch[nr - 1][0]}</h2><span class="auf">${t.ch[nr - 1][1]}</span><span class="ok" title="${t.geschafft}"></span></div>${inhalt}</div>`;
  const gesichter = '<span class="e">😫😕😐🙂😄</span>';
  s.push(`<section class="seite">
    <div class="blatt-kopf"><div><h1>${t.blattTitel}</h1><p>${t.blattIntro}</p></div>
      <div class="team"><span>${t.team}</span><span class="l"></span></div></div>
    <div class="stimmung"><b>${t.vorher}</b>${gesichter}<span style="margin-left:auto"></span><b>${t.nachher}</b>${gesichter}</div>
    ${ch(1, '🎨', `<div class="farben">${FARBTOENE.map((f, i) => `<div><i style="background:${f}"></i><span>${t.farben[i]}</span><span class="l"></span></div>`).join('')}</div>`)}
    ${ch(2, '👂', `<div class="ger">${Array.from({ length: 8 }, (_, i) => `<div><span class="n">${i + 1}</span><span class="sp"></span><span><i></i> ${t.nah}</span><span><i></i> ${t.weit}</span></div>`).join('')}</div>
      <div class="zeile"><span>${t.leisestes}</span><span class="l"></span></div>`)}
    ${ch(3, '🐾', `<div class="spuren">${SPUR_EMOJI.map((e, i) => `<span><i></i><span class="e">${e}</span>${esc(t.spuren[i])}</span>`).join('')}</div>
      <div class="zeile"><span>${t.welchesTier}</span><span class="l"></span></div>`)}
    ${ch(4, '✋', `<div class="tex">${TEXTUR_EMOJI.map((e, i) => `<div><span class="e">${e}</span><b>${t.texturen[i]}</b><span style="flex:1"></span></div>`).join('')}</div>`)}
    ${ch(5, '📷', `<div class="foto"><div style="display:grid;gap:2mm">${t.foto.map((f) => `<div class="zeile"><span>${f}</span><span class="l"></span></div>`).join('')}</div><div class="rahmen">${t.zeichnen}</div></div>`)}
    <div class="fuss"><span>Kompass Extra · ${t.titel} · ${t.fussRegel}</span><span>2</span></div></section>`);
  return s.join('\n');
}

mkdirSync(ZIEL, { recursive: true });
const TMP = join(tmpdir(), 'kompass-wald');
mkdirSync(TMP, { recursive: true });
const browser = await chromium.launch();
for (const sprache of SPRACHEN) {
  const t = TEXTE[sprache];
  if (!t) throw new Error('Unbekannte Sprache: ' + sprache);
  const html = join(TMP, `wald-${sprache}.html`);
  writeFileSync(html, `<!doctype html><html lang="${sprache}"><head><meta charset="utf-8"><title>${t.titel}</title><style>${CSS}</style></head><body>${typo(sprache, seiten(t))}</body></html>`);
  const p = await browser.newPage();
  await p.goto(pathToFileURL(html).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  // Prüfen, ob Inhalt über den unteren Rand (12 mm Polster) hinausläuft.
  const ueber = await p.evaluate(() => [...document.querySelectorAll('.seite')].map((sec, i) => {
    const unten = sec.getBoundingClientRect().bottom - (12 / 25.4) * 96;
    const max = Math.max(...[...sec.children].filter((c) => !c.classList.contains('fuss')).map((c) => c.getBoundingClientRect().bottom));
    return max > unten + 0.5 ? `Seite ${i + 1}: ${Math.round(((max - unten) * 25.4) / 96)} mm zu lang` : null;
  }).filter(Boolean));
  if (ueber.length) console.warn(`! ${sprache}: ${ueber.join(', ')}`);
  const ziel = join(ZIEL, t.datei);
  await p.pdf({ path: ziel, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await p.close();
  console.log('→ ' + ziel);
}
await browser.close();
if (!process.env.KOMPASS_HTML) rmSync(TMP, { recursive: true, force: true });
