// KOMPASS #02 „Gefühle“ – Fassung 6 (8.12.2026, nach dem Feedback zu #01): Schülerheft, kleines Lehrerheft und Material (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: Tabu als Gruppe gegen die Uhr (statt zwei Teams) mit Zeichnen- und Geräusch-Joker, Gefühls-Leiter mit einer Familie pro Person,
//   Herzschlag-Experiment als fairer Vergleich (sitzen oder langsam atmen) mit Brücke, Statuen mit Geräusch-Runde, Zitronen-Experiment statt Haltungs-Experiment
//   (der Effekt ist sicher und sofort spürbar), Parcours als eine Gruppe mit Übungsplan, Werkzeug-Matrix ohne „brave“ Antworten, „Was tut gut?“ als Partner-Raten,
//   Wetter-Runde und Mitfühl-Auftrag statt „Gute Wünsche“ und geheimer Engel (klappt zu dritt, nicht kitschig).
// Vier Kapitel à Doppelstunde: 1 Was fühle ich? · 2 Wo spüre ich es? · 3 Was mache ich damit? · 4 Wie geht es den anderen?
//   node tools/kompass/gefuehle.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
import { join } from 'node:path';
import { HIER, esc, fall, matrix, satzzeile, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { ZWICK_MATERIAL, ZWICK_CSS, zwickSeite, zwickBlaetter, zwickLehrer } from './zwickmuehlen.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-gefuehle.json');
const KAP = kapitel({
  1: ['Was fühle ich?', 'Gefühle erkennen und benennen'],
  2: ['Wo spüre ich es?', 'Gefühle im Körper'],
  3: ['Was mache ich damit?', 'Mit Gefühlen umgehen'],
  4: ['Wie geht es den anderen?', 'Mitfühlen und zuhören'],
});
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '02', thema: 'Gefühle', KAP, peep });

let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

const MATERIAL = [
  ['tabu', 'Tabu-Karten', '1.2', 'tabu', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['leiter', 'Leiter-Karten', '1.3', 'leiter', 1, 'ein Satz pro Gruppe · ausschneiden · gemischt austeilen'],
  ['statuen', 'Statuen-Karten', '2.3', 'statuen', 2, 'ein Satz pro Gruppe · ausschneiden · verdeckt ziehen'],
  ['stationen', 'Stationskarten Werkzeug-Parcours', '3.1', 'parcours', 3, 'an sechs Plätzen im Raum auslegen'],
  ['werkzeug', 'Werkzeug-Karten für das Duell', '3.3', 'matrix', 3, 'ein Satz pro Person · ausschneiden'],
  ['schuhe', 'Papierschuhe', '4.1', 'schuhe', 4, 'drei Blätter · auf den Boden legen'],
  ['situationen', 'Situationskarten „In anderen Schuhen“', '4.1', 'schuhe', 4, 'ein Satz · ausschneiden'],
  ['erzaehl', 'Erzählkarten', '4.2', 'zuhoeren', 4, 'ein Satz pro Gruppe · ausschneiden'],
  ['wetter', 'Wetterkarten', '4.4', 'wetter', 4, 'ein Satz pro Person · ausschneiden'],
  ZWICK_MATERIAL,
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte
const GESICHTER = [
  ['f1', ['wütend', 'traurig', 'überrascht']], ['f2', ['müde', 'traurig', 'stolz']], ['f3', ['froh', 'verlegen', 'ängstlich']], ['f4', ['wütend', 'ängstlich', 'froh']],
  ['f5', ['überrascht', 'angeekelt', 'traurig']], ['f6', ['stolz', 'froh', 'angeekelt']], ['f7', ['stolz', 'ängstlich', 'gelangweilt']], ['f8', ['wütend', 'verlegen', 'überrascht']],
];
const LOESUNG = ['wütend', 'traurig', 'froh', 'ängstlich', 'überrascht', 'angeekelt', 'stolz', 'verlegen'];
const TABU = [
  ['💚', 'Eifersucht', ['Freund', 'Freundin', 'neidisch']], ['🥱', 'Langeweile', ['langweilig', 'nichts', 'Zeit']], ['🏅', 'Stolz', ['geschafft', 'gut', 'Erfolg']],
  ['🏠', 'Heimweh', ['Zuhause', 'vermissen', 'Familie']], ['😳', 'Peinlichkeit', ['rot', 'schämen', 'Fehler']], ['🎁', 'Vorfreude', ['bald', 'warten', 'freuen']],
  ['😮‍💨', 'Erleichterung', ['endlich', 'puh', 'geschafft']], ['🌧️', 'Einsamkeit', ['allein', 'Freunde', 'niemand']], ['👀', 'Neid', ['haben wollen', 'auch', 'ungerecht']],
  ['😱', 'Panik', ['Angst', 'schnell', 'Hilfe']], ['🙏', 'Dankbarkeit', ['danke', 'Geschenk', 'helfen']], ['😞', 'Enttäuschung', ['traurig', 'erwartet', 'schade']],
  ['💘', 'Verliebtheit', ['Herz', 'mögen', 'Schmetterlinge']], ['😬', 'Nervosität', ['Prüfung', 'zittern', 'aufgeregt']], ['😠', 'Wut', ['sauer', 'schreien', 'ärgern']],
  ['😏', 'Schadenfreude', ['lachen', 'Pech', 'gemein']], ['🥺', 'Mitleid', ['leidtun', 'traurig', 'helfen']], ['🤢', 'Ekel', ['eklig', 'igitt', 'Spinne']],
  ['😓', 'Schuld', ['Fehler', 'sorry', 'schuldig']], ['🧐', 'Neugier', ['wissen', 'fragen', 'spannend']], ['🌙', 'Sehnsucht', ['vermissen', 'weit weg', 'wünschen']],
  ['😣', 'Stress', ['viel', 'Druck', 'Zeit']], ['🌱', 'Hoffnung', ['vielleicht', 'Zukunft', 'wünschen']], ['🙈', 'Scham', ['peinlich', 'rot', 'verstecken']],
];
const LEITERN = [
  ['😠', 'Wut', '#d4446c', ['wütend', 'genervt', 'außer mir', 'gereizt']],
  ['😨', 'Angst', '#5a4fcf', ['nervös', 'panisch', 'unsicher', 'ängstlich']],
  ['😢', 'Trauer', '#2f7fbf', ['traurig', 'enttäuscht', 'verzweifelt', 'bedrückt']],
  ['😄', 'Freude', '#e08a0b', ['begeistert', 'zufrieden', 'überglücklich', 'froh']],
];
const LEITER_LOESUNG = [['Wut', 'genervt, gereizt, wütend, außer mir'], ['Angst', 'unsicher, nervös, ängstlich, panisch'], ['Trauer', 'enttäuscht, bedrückt, traurig, verzweifelt'], ['Freude', 'zufrieden, froh, begeistert, überglücklich']];
const RAD = [
  ['froh', '#f2b300', ['stolz', 'dankbar']], ['überrascht', '#e08a0b', ['neugierig', 'verwirrt']], ['ängstlich', '#5a4fcf', ['nervös', 'unsicher']],
  ['traurig', '#2f7fbf', ['einsam', 'enttäuscht']], ['angeekelt', '#0e8a73', ['abgestoßen', 'peinlich berührt']], ['wütend', '#d4446c', ['genervt', 'eifersüchtig']],
];
const KOERPER_GEF = [['Wut', '#e5484d', '🔴 rot'], ['Angst', '#7c5cd6', '🟣 lila'], ['Freude', '#f2b300', '🟡 gelb'], ['Traurigkeit', '#3f7fd6', '🔵 blau']];
const PULS = [['🪑', 'Start: in Ruhe sitzen'], ['🏃', 'Runde A: nach 30 Hampelmännern'], ['🪑', 'Runde A: dann 1 Minute einfach sitzen'], ['🏃', 'Runde B: nach 30 Hampelmännern'], ['🌬️', 'Runde B: dann 1 Minute langsam atmen']];
const ATMEN_WANN = [['📝', 'vor einem Test'], ['😤', 'bei Streit'], ['🛌', 'beim Einschlafen'], ['🎤', 'vor einem Vortrag']];
const STATUEN = [['😤', 'Wut'], ['😨', 'Angst'], ['🥳', 'Freude'], ['😢', 'Trauer'], ['😳', 'Scham'], ['🏆', 'Stolz'], ['🥱', 'Langeweile'], ['😲', 'Überraschung']];
const GEDANKE_KOERPER = [['😰', 'Ich denke an einen Test und bekomme Bauchweh.'], ['💓', 'Ich denke an einen Streit und mein Herz klopft.'], ['🌙', 'Ich denke an morgen und kann nicht schlafen.'], ['😋', 'Ich denke an Essen und bekomme Hunger.'], ['🥶', 'Ich denke an etwas Gruseliges und bekomme Gänsehaut.'], ['🏖️', 'Ich denke an etwas Schönes und werde ruhiger.']];
const SCAN_ORTE = [['🦶', 'Füße'], ['🦵', 'Beine'], ['⭕', 'Bauch'], ['🫁', 'Brust'], ['💪', 'Arme'], ['🖐️', 'Hände'], ['🙆', 'Schultern'], ['🙂', 'Gesicht']];

const STATIONEN = [
  { n: 1, e: '🟦', t: 'Kasten-Atmung', r: 'Atme 4 Sekunden ein, halte 4, atme 4 aus, halte 4. Fahr dabei mit dem Finger die Seiten des Quadrats ab. Vier Runden.' },
  { n: 2, e: '✊', t: 'Anspannen und loslassen', r: 'Mach Fäuste, drück 5 Sekunden ganz fest. Loslassen. Dann Schultern hoch zu den Ohren, 5 Sekunden, fallen lassen. Dreimal.' },
  { n: 3, e: '🏃', t: 'Bewegung', r: '20 Hampelmänner oder eine Minute auf der Stelle laufen. Dann still stehen und spüren.' },
  { n: 4, e: '✏️', t: 'Kritzeln', r: 'Zwei Minuten frei kritzeln oder ein Muster ausmalen. Nicht schön, einfach machen.' },
  { n: 5, e: '🧊', t: 'Kälte', r: 'Halte eine kalte Wasserflasche in den Händen oder an die Stirn. Eine Minute lang.' },
  { n: 6, e: '🔢', t: 'Rückwärts zählen', r: 'Zähl von 100 in Dreierschritten rückwärts: 100, 97, 94 … Wie weit kommst du?' },
];
const MATRIX_DINGE = [
  ['🗯️', 'jemandem sofort die Meinung sagen'], ['🗣️', 'mit jemandem reden'], ['⚽', 'Sport machen'], ['🎮', 'die ganze Nacht zocken'],
  ['😭', 'weinen'], ['🎧', 'laut Musik hören'], ['🍫', 'viel Süßes essen'], ['📓', 'aufschreiben, was los ist'],
  ['🚪', 'allein in mein Zimmer gehen'], ['😴', 'schlafen'], ['🤐', 'so tun, als wäre nichts'], ['🛋️', 'in ein Kissen schreien'],
];
const MATRIX_FELDER = [['hilft jetzt und später', '#0e8a73', '#dcf2ec'], ['hilft nur jetzt', '#a35f00', '#fdf0d8'], ['hilft erst später', '#2f7fbf', '#dceaf6'], ['kommt drauf an', '#5b6474', '#f3f5f8']];
const DUELL = ['Gleich ist die Mathe-Arbeit, und dein Herz rast.', 'Jemand hat dich in der Pause beleidigt. Du kochst vor Wut.', 'Du bist traurig, weil deine Freundin umzieht.', 'Du kannst abends nicht einschlafen, weil dir Gedanken durch den Kopf gehen.', 'Im Bus schauen dich alle an, und du wirst nervös.', 'Du hast ein Spiel verloren und möchtest den Controller werfen.', 'Du sitzt im Unterricht und bist plötzlich total gereizt.', 'Du wartest beim Arzt und hast Angst vor der Spritze.'];
const KOFFER = [['😠', 'Wenn ich wütend bin'], ['😨', 'Wenn ich Angst habe'], ['😢', 'Wenn ich traurig bin'], ['😵', 'Wenn alles zu viel ist'], ['⭐', 'Das hilft mir immer']];

const SCHUHE = [
  'Lea wird nicht zu einer Party eingeladen. Ihre beste Freundin schon.',
  'Noah schießt das entscheidende Tor. Der Trainer lobt aber nur die anderen.',
  'In der Pause lacht jemand über Amiras Akzent.',
  'Ben bekommt einen kleinen Bruder. Alle kümmern sich nur noch um das Baby.',
  'Mia hat sich lange auf den Ausflug gefreut. Jetzt ist sie krank.',
  'Tom ist neu in der Klasse und sitzt in der Kantine allein.',
  'Yusuf hat eine gute Note bekommen. Sein Freund hat eine schlechte und redet nicht mehr mit ihm.',
  'Sami soll vor der Gruppe vorlesen. Er liest nicht gut.',
];
const SCHUH_ROLLEN = [['#5a4fcf', '#eceafc', '👟', 'Schuhe 1: Die Person selbst', '„Ich bin …, ich fühle mich …, weil …“'], ['#0e8a73', '#dcf2ec', '👞', 'Schuhe 2: Jemand, der dabei war', '„Ich habe gesehen …, ich glaube, sie fühlt sich …“'], ['#e08a0b', '#fdf0d8', '🥾', 'Schuhe 3: Ein guter Freund', '„Ich würde zu ihr sagen …“']];
const ERZAEHL = ['Mein schönster Urlaub', 'Etwas, das mich in letzter Zeit geärgert hat', 'Mein Lieblingsessen und warum', 'Ein Moment, in dem ich mutig war', 'Was ich am Wochenende gemacht habe', 'Ein Film oder Spiel, das ich mag', 'Etwas, worauf ich mich freue', 'Ein Tier, das ich mag'];
const ZUHOEREN = [['👀', 'schaut an'], ['🙂', 'nickt, zeigt Interesse'], ['🤐', 'unterbricht nicht'], ['❓', 'fragt nach'], ['🔁', 'wiederholt mit eigenen Worten'], ['💬', 'nennt ein Gefühl']];
const REAKTIONEN = ['„Willst du darüber reden?“', '„Komm, wir gehen raus. Du brauchst Ablenkung.“', '„Das kenne ich. Bei meiner Katze war es genauso.“', '„Soll ich dich lieber in Ruhe lassen?“', '„Ich bin da, wenn du mich brauchst.“', '„Kopf hoch, Tierärzte können heute viel.“', '„Was hat der Tierarzt genau gesagt?“', '„Soll ich mitkommen, wenn du ihn besuchst?“'];
const WETTER = [['☀️', 'sonnig', 'Mir geht es richtig gut.'], ['🌤️', 'heiter', 'Ganz okay.'], ['☁️', 'bewölkt', 'Irgendwie grau.'], ['🌧️', 'Regen', 'Mir geht es nicht so gut.'], ['⛈️', 'Gewitter', 'In mir brodelt es.'], ['🌫️', 'Nebel', 'Ich weiß nicht, was ich fühle.']];
const AUFTRAG = [['❓', 'Ich frage jemanden: „Wie geht’s dir wirklich?“'], ['🪑', 'Ich setze mich zu jemandem, der allein ist.'], ['👂', 'Ich höre einmal zu, ohne zu unterbrechen.'], ['🤝', 'Ich biete jemandem meine Hilfe an.'], ['📵', 'Ich lege beim Reden das Handy weg.'], ['🔍', 'Ich merke, wenn jemand anders als sonst ist.']];
const KOERPERREISE = [
  'Setz dich bequem hin, beide Füße auf dem Boden. Schließ die Augen oder schau auf den Tisch.',
  'Spür deine Füße. Sind sie warm oder kalt? Drücken sie auf den Boden? …',
  'Wandere mit deiner Aufmerksamkeit in die Beine. Sind sie schwer oder leicht? …',
  'Jetzt in den Bauch. Wie bewegt er sich beim Atmen? …',
  'Spür deine Brust. Schlägt dein Herz schnell oder langsam? …',
  'Wandere in die Schultern. Sind sie hochgezogen? Lass sie einmal sinken. …',
  'Spür deine Arme und Hände. Sind die Hände locker oder fest? …',
  'Jetzt dein Gesicht: die Stirn, die Augen, der Kiefer. Lass den Kiefer locker. …',
  'Spür zum Schluss den ganzen Körper auf einmal. Atme noch einmal tief ein … und aus.',
  'Öffne langsam die Augen. Streck dich, wenn du magst.',
];
const ZITRONE = [
  'Setz dich bequem hin. Schließ die Augen, wenn du magst, oder schau auf den Tisch.',
  'Stell dir vor, du stehst in einer Küche. Auf dem Tisch liegt eine dicke, gelbe Zitrone. …',
  'Nimm sie in die Hand. Spür die kühle, etwas raue Schale. …',
  'Leg sie auf ein Brett und schneide sie in der Mitte durch. Der Saft spritzt ein bisschen. …',
  'Du riechst den frischen, sauren Duft. …',
  'Nimm eine Hälfte und führ sie langsam zum Mund. …',
  'Und jetzt beißt du kräftig hinein. Der saure Saft läuft über deine Zunge. …',
  'Öffne die Augen. Was passiert gerade in deinem Mund?',
];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const GEF_CSS = `
.gesichter8 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.gesichter8 > div { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2mm; display: grid; justify-items: center; gap: 1.2mm; }
.gesichter8 .nr { justify-self: start; font: 700 9pt 'Bricolage'; color: #fff; background: var(--k); border-radius: 99px; padding: .3mm 2.2mm; }
.gesichter8 .peep { height: 30mm; overflow: hidden; }
.gesichter8 .opt { display: flex; flex-wrap: wrap; justify-content: center; gap: 1mm; }
.gesichter8 .opt span { border: 0.35mm solid var(--km); border-radius: 99px; padding: .2mm 2mm; font-size: 9pt; font-weight: 700; }
.tabu-karten { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.tabu { border-radius: 4mm; overflow: hidden; border: 0.6mm solid var(--k); }
.tabu .tw { background: var(--k); color: #fff; padding: 2mm 3.5mm; font: 700 14pt 'Bricolage'; display: flex; gap: 2mm; align-items: center; }
.tabu .tv { padding: 1.6mm 3.5mm; display: flex; gap: 3mm; font-size: 10.5pt; }
.tabu .tv span::before { content: "✗ "; color: #d4446c; font-weight: 700; }
table.tpunkte { width: 100%; border-collapse: collapse; flex: none; }
table.tpunkte th { font: 700 8pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; padding: 0 1.5mm .6mm; text-align: left; }
table.tpunkte td { border-bottom: 0.3mm solid var(--linie); height: 8.6mm; padding: 0 1.5mm; }
table.tpunkte td.r { width: 22mm; font-weight: 700; color: var(--k); }
table.tpunkte td.z { width: 30mm; } table.tpunkte td.z i { display: inline-block; width: 18mm; height: 7mm; border: 0.45mm solid var(--k); border-radius: 1.6mm; vertical-align: middle; }
.leitern { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; flex: none; }
.leiter { border-radius: 3.5mm; padding: 2.5mm; display: grid; gap: 1.5mm; }
.leiter h4 { margin: 0; font: 700 12pt 'Bricolage'; display: flex; gap: 1.5mm; align-items: center; color: #fff; }
.leiter .woerter { display: grid; gap: 1.2mm; }
.leiter .wort { display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,.9); border-radius: 2mm; padding: 1mm 2mm; font-weight: 700; font-size: 10pt; }
.leiter .wort i { width: 7mm; height: 6.5mm; border: 0.45mm solid currentColor; border-radius: 1.4mm; background: #fff; }
.rad { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.rad svg { height: 100%; width: auto; max-width: 100%; }
.koerper4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; flex: none; }
.koerper4 > div { display: grid; justify-items: center; gap: 1mm; }
.koerper4 b { font: 700 11pt 'Bricolage'; }
.koerper4 svg { height: 62mm; width: auto; }
.koerper4.klein svg { height: 40mm; }
.koerper4 span { font-size: 9pt; color: var(--leise); }
table.puls { width: 100%; border-collapse: collapse; flex: none; }
table.puls th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; padding: 1mm; text-align: center; }
table.puls td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; text-align: center; font-size: 10.5pt; }
table.puls td.r { text-align: left; font-weight: 700; }
table.puls td i { display: inline-block; width: 16mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
table.puls td .e { font-size: 14pt; }
table.puls tr.b td { background: var(--kz); }
.vergleich { display: flex; gap: 6mm; align-items: center; flex-wrap: wrap; background: var(--kz); border-radius: 3.5mm; padding: 2.5mm 4mm; flex: none; }
.vergleich > b { font: 700 11pt 'Bricolage'; color: var(--k); }
.skala5 { display: flex; gap: 2mm; align-items: center; font-size: 10pt; }
.skala5 span { width: 8mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 10pt 'Bricolage'; color: var(--k); }
.skala5 span.t { border: 0; width: auto; font: 400 9pt 'Atkinson'; color: var(--leise); }
.zitrone { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.zitrone > div { border-radius: 3.5mm; padding: 2.5mm 3.5mm; display: grid; gap: 1.5mm; background: #fdf6c9; }
.zitrone b { font: 700 11pt 'Bricolage'; color: #8a6d00; }
.parcours { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 3mm; flex: none; }
.st { border: 0.5mm solid var(--km); border-radius: 4mm; padding: 2.5mm 3mm; display: grid; gap: 1.2mm; align-content: start; }
.st .k { display: flex; align-items: center; gap: 2mm; }
.st .n { width: 6.5mm; height: 6.5mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 10pt 'Bricolage'; flex: none; }
.st .e { font-size: 15pt; } .st h3 { font-size: 11.5pt; color: var(--k); }
.st p { font-size: 9.3pt; }
.st .gs { display: flex; justify-content: space-around; font-family: 'Noto Color Emoji'; font-size: 15pt; border-top: 0.3mm solid var(--linie); padding-top: 1.2mm; margin-top: auto; }
.mdinge { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1mm 3mm; flex: none; }
.mdinge > span { display: flex; align-items: center; gap: 1.5mm; border-bottom: 0.3mm solid var(--linie); padding: 1.2mm 0; font-size: 10pt; font-weight: 700; }
.mdinge b { font: 700 9pt 'Bricolage'; color: #fff; background: var(--k); border-radius: 50%; width: 5.6mm; height: 5.6mm; display: grid; place-items: center; flex: none; }
.matrix { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.matrix > div { border-radius: 3.5mm; padding: 2mm 3mm; min-height: 22mm; display: flex; flex-direction: column; gap: 1mm; border: 0.5mm solid; }
.matrix > div b { font: 700 10.5pt 'Bricolage'; }
.matrix > div span { font-size: 8.5pt; color: var(--leise); }
.koffer { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; }
.koffer svg { height: 100%; width: auto; max-width: 100%; }
.uebplan { display: flex; align-items: center; gap: 4mm; flex-wrap: wrap; background: var(--kz); border-radius: 3.5mm; padding: 2.5mm 4mm; flex: none; }
.uebplan > b { font: 700 11pt 'Bricolage'; color: var(--k); }
.uebplan .tg { display: flex; gap: 1.6mm; } .uebplan .tg span { width: 8mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 7.5pt 'Bricolage'; color: var(--leise); background: #fff; }
.reaktionen { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 4mm; flex: none; }
.reaktionen > div { display: flex; justify-content: space-between; align-items: center; gap: 2mm; border: 0.35mm solid var(--km); border-radius: 3mm; padding: 2mm 3mm; font-size: 10.5pt; font-weight: 700; min-height: 12mm; }
.reaktionen i { width: 6mm; height: 6mm; border: 0.45mm solid var(--k); border-radius: 50%; flex: none; }
table.beobz { width: 100%; border-collapse: collapse; flex: none; }
table.beobz th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; padding: 1mm; text-align: center; }
table.beobz td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; font-size: 10.5pt; }
table.beobz td.c { text-align: center; } table.beobz td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.beobz td .e { font-size: 13pt; margin-right: 1.5mm; }
.schuhe { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.schuhe > div { border-radius: 4mm; padding: 3mm; display: grid; justify-items: center; text-align: center; gap: 1mm; }
.schuhe .e { font-size: 24pt; } .schuhe b { font: 700 11.5pt 'Bricolage'; } .schuhe span:last-child { font-size: 10pt; font-style: italic; }
.wetter { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.wetter > div { background: var(--kz); border-radius: 3mm; padding: 2mm 1.5mm; display: grid; justify-items: center; text-align: center; gap: .5mm; }
.wetter .e { font-family: 'Noto Color Emoji'; font-size: 20pt; line-height: 1.1; } .wetter b { font: 700 10pt 'Bricolage'; color: var(--k); } .wetter span:last-child { font-size: 8.4pt; color: var(--leise); line-height: 1.2; }
.nachher { border: 0.6mm dashed var(--k); border-radius: 4mm; padding: 2.5mm 4mm; display: grid; gap: 1.5mm; flex: none; }
.nachher > b { font: 700 11pt 'Bricolage'; color: var(--k); }
`;

// ---------------------------------------------------------------- Grafiken
function koerperSvg(z = {}) {
  const f = (k) => (z[k] ? `fill="${z[k][0]}" fill-opacity="${z[k][1]}"` : 'fill="#fff"');
  const st = 'stroke="#1b2233" stroke-width="0.9"';
  return `<svg viewBox="0 0 60 122">
    <rect x="17" y="63" width="12" height="54" rx="5" ${f('beine')} ${st}/><rect x="31" y="63" width="12" height="54" rx="5" ${f('beine')} ${st}/>
    <rect x="5" y="27" width="10" height="38" rx="5" ${f('arme')} ${st}/><rect x="45" y="27" width="10" height="38" rx="5" ${f('arme')} ${st}/>
    <circle cx="10" cy="68" r="5" ${f('haende')} ${st}/><circle cx="50" cy="68" r="5" ${f('haende')} ${st}/>
    <rect x="15" y="24" width="30" height="22" rx="7" ${f('brust')} ${st}/><rect x="16" y="44" width="28" height="22" rx="6" ${f('bauch')} ${st}/>
    <rect x="26" y="19" width="8" height="7" ${f('kopf')} ${st}/><circle cx="30" cy="11" r="9.5" ${f('kopf')} ${st}/></svg>`;
}
// Vereinfachte Ergebnisse der Körperlandkarten-Studie (Nummenmaa u. a. 2014)
const FORSCHUNG = [
  { kopf: ['#e5484d', 0.8], brust: ['#e5484d', 0.85], bauch: ['#e5484d', 0.35], arme: ['#e5484d', 0.75], haende: ['#e5484d', 0.95] },
  { kopf: ['#7c5cd6', 0.5], brust: ['#7c5cd6', 0.9], bauch: ['#7c5cd6', 0.5] },
  { kopf: ['#f2b300', 0.9], brust: ['#f2b300', 0.9], bauch: ['#f2b300', 0.8], arme: ['#f2b300', 0.8], haende: ['#f2b300', 0.8], beine: ['#f2b300', 0.75] },
  { kopf: ['#3f7fd6', 0.35], brust: ['#3f7fd6', 0.55], arme: ['#9aa2b1', 0.35], haende: ['#9aa2b1', 0.35], beine: ['#9aa2b1', 0.35] },
];

function radSvg() {
  const c = 100, r0 = 22, r1 = 58, r2 = 96, n = RAD.length;
  const p = (a, r) => [c + r * Math.cos(a), c + r * Math.sin(a)];
  const sektor = (a1, a2, ri, ra, farbe, op) => { const [x1, y1] = p(a1, ra), [x2, y2] = p(a2, ra), [x3, y3] = p(a2, ri), [x4, y4] = p(a1, ri); return `<path d="M${x1} ${y1} A${ra} ${ra} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${ri} ${ri} 0 0 0 ${x4} ${y4} Z" fill="${farbe}" fill-opacity="${op}" stroke="#fff" stroke-width="1.2"/>`; };
  const text = (a, r, t, gr, farbe) => { const [x, y] = p(a, r); return `<text x="${x}" y="${y + gr / 3}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${gr}" fill="${farbe}">${esc(t)}</text>`; };
  let s = `<svg viewBox="0 0 200 200">`;
  RAD.forEach(([innen, farbe, aussen], i) => {
    const a1 = (i / n) * 2 * Math.PI - Math.PI / 2, a2 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2, am = (a1 + a2) / 2;
    s += sektor(a1, a2, r0, r1, farbe, 0.85) + text(am, (r0 + r1) / 2, innen, 6.4, '#fff');
    aussen.forEach((w, j) => { const b1 = a1 + (j * (a2 - a1)) / 2, b2 = a1 + ((j + 1) * (a2 - a1)) / 2; s += sektor(b1, b2, r1, r2, farbe, 0.28) + text((b1 + b2) / 2, (r1 + r2) / 2, w, w.length > 12 ? 4.2 : 5.4, '#1b2233'); });
  });
  s += `<circle cx="${c}" cy="${c}" r="${r0}" fill="#fff" stroke="#c9d0da" stroke-width="0.6"/><text x="${c}" y="${c - 1}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.2" fill="#1f2b4d">Wie geht’s</text><text x="${c}" y="${c + 5.5}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.2" fill="#1f2b4d">dir jetzt?</text>`;
  return s + '</svg>';
}

function kofferSvg() {
  let s = `<svg viewBox="0 0 200 150"><rect x="78" y="6" width="44" height="18" rx="6" fill="none" stroke="#e08a0b" stroke-width="3"/>
    <rect x="8" y="20" width="184" height="124" rx="10" fill="#fdf0d8" stroke="#e08a0b" stroke-width="2"/>`;
  const felder = [[14, 26, 88, 54], [104, 26, 82, 54], [14, 84, 58, 54], [76, 84, 52, 54], [132, 84, 54, 54]];
  felder.forEach(([x, y, w, h], i) => (s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#fff" stroke="#f6d39a" stroke-width="1"/><text x="${x + 4}" y="${y + 9}" font-family="Bricolage" font-weight="700" font-size="4.6" fill="#a35f00">${esc(KOFFER[i][1])}</text>`));
  return s + '</svg>';
}

function schuhSvg(farbe) {
  return `<svg viewBox="0 0 80 190" width="100%" height="100%"><path d="M40 6 C62 6 72 30 70 62 C68 92 60 104 62 132 C64 160 58 184 40 184 C22 184 16 162 18 134 C20 106 12 92 10 62 C8 30 18 6 40 6 Z" fill="${farbe}" fill-opacity=".25" stroke="${farbe}" stroke-width="2"/></svg>`;
}

// ---------------------------------------------------------------- Schülerheft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  const skala = (n = 5, links = '', rechts = '') => `<div class="skala5">${links ? `<span class="t">${links}</span>` : ''}${Array.from({ length: n }, (_, i) => `<span>${i + 1}</span>`).join('')}${rechts ? `<span class="t">${rechts}</span>` : ''}</div>`;
  s.push(deckel('Gefühle erkennen, im Körper spüren, gut mit ihnen umgehen und andere verstehen', [['u-mia', 78], ['u-ben', 82], ['u-nele', 60], ['u-sami', 80], ['u-lina', 80], ['u-tom', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Gefühle sind wie Botschaften: Sie zeigen dir, was gerade wichtig ist. Je mehr Wörter du für Gefühle kennst, desto besser kannst du sagen, was in dir los ist, und desto besser verstehen dich andere. In diesem Kapitel wirst du zum Gefühle-Detektiv.', [
    ['1.1', 'Gesichter-Detektive', meta(['uhr', '15 Min'], ['allein', 'allein'], ['paar', 'zu zweit'])],
    ['1.2', 'Gefühle-Tabu gegen die Uhr', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['1.3', 'Die Gefühls-Leiter', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['1.4', 'Das Gefühlsrad und eine stille Minute', meta(['uhr', '20 Min'], ['allein', 'allein'], ['paar', 'zu zweit'])],
  ], 'Wie heißt das, was ich gerade fühle?', 'k1-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Gesichter-Detektive', meta(['uhr', '15 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    <p class="lead">Schau dir jedes Gesicht genau an: Augen, Mund, Augenbrauen, Haltung. Welches Gefühl zeigt die Person? <b>Kreis ein Wort ein.</b></p>
    ${vorhersage('Wie viele erkennst du richtig?', ['0–3', '4–6', '7–8'])}
    <div class="gesichter8">${GESICHTER.map(([k, opt], i) => `<div><span class="nr">${i + 1}</span>${peep(k, 30)}<div class="opt">${opt.map((o) => `<span>${o}</span>`).join('')}</div></div>`).join('')}</div>
    ${aktion('paar', 'Vergleicht zu zweit', ['Wo habt ihr etwas anderes eingekreist? Erklärt euch, woran ihr es erkannt habt.', 'Eure Lehrerin oder euer Lehrer löst auf. Zählt eure Treffer.'])}
    <div class="ankreuzen">${feld('Meine Treffer:', 'von 8', 14)}</div>
    ${wissen('Ein Lachen verstehen Menschen fast überall. Bei Angst oder Ekel sind sie sich viel weniger einig. Und nicht jeder zeigt ein Gefühl gleich: Manche werden bei Wut laut, manche ganz still. Ein Gesicht allein kann also täuschen. Sicher weißt du es erst, wenn du fragst.')}
  `));

  s.push(seite(1, `${merk('tabu')}
    ${ueb('1.2', 'Gefühle-Tabu gegen die Uhr', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Erklär ein Gefühl, ohne das Wort selbst und ohne die verbotenen Wörter zu sagen. Die anderen raten. Ihr spielt <b>alle zusammen gegen die Uhr</b>. ${mat(M.tabu)}</p>
    <div class="zwei" style="grid-template-columns:1fr 62mm;align-items:center">
      ${aktion('karten', 'So geht das Spiel', ['Eine Person erklärt zwei Minuten lang, eine Karte nach der anderen. Alle anderen raten. Seid ihr nur drei? Dann spielt eure Lehrerin oder euer Lehrer mit.', 'Jede erratene Karte ist ein Punkt für die ganze Gruppe. Sagt jemand ein verbotenes Wort, ist die Karte weg.', '<b>Joker:</b> Einmal pro Runde darfst du die Karte zeichnen oder mit einem Geräusch zeigen, ohne Wörter.', 'Dann erklärt die nächste Person. Schafft ihr einen neuen Rekord?'])}
      ${sprecher(peep('k1-tabu', 40), 'Das fühlst du, wenn du jemanden ganz lange nicht gesehen hast …', 16)}
    </div>
    <div class="tabu-karten">${TABU.slice(0, 2).map(([e, w, v]) => `<div class="tabu"><div class="tw"><span class="e">${e}</span>${w}</div><div class="tv">${v.map((x) => `<span>${x}</span>`).join('')}</div></div>`).join('')}</div>
    ${ideen('So kannst du erklären:', [['🕐', 'Wann fühlt man das?'], ['🙂', 'Wie sieht man dabei aus?'], ['🏃', 'Was macht man dann?'], ['🎬', 'eine kleine Geschichte']])}
    <table class="tpunkte"><thead><tr><th></th><th>Wer erklärt?</th><th>Karten erraten</th></tr></thead><tbody>${[1, 2, 3, 4, 5].map((n) => `<tr><td class="r">Runde ${n}</td><td></td><td class="z"><i></i></td></tr>`).join('')}<tr><td class="r">Summe</td><td style="color:var(--leise);font-size:9.5pt">Unser Rekord bisher:</td><td class="z"><i style="border-width:0.7mm"></i></td></tr></tbody></table>
    ${wissen('Wer viele Gefühlswörter kennt, kann genauer sagen, was los ist. „Mir geht’s schlecht“ kann vieles heißen: einsam, enttäuscht, gestresst, eifersüchtig. Je genauer das Wort, desto besser kann man helfen.')}
  `));

  s.push(seite(1, `${merk('leiter')}
    ${ueb('1.3', 'Die Gefühls-Leiter', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Gefühle können schwach oder stark sein. Wer nur ein bisschen genervt ist, ist noch lange nicht außer sich.</p>
    ${aktion('karten', `In der Gruppe mit den Leiter-Karten ${mat(M.leiter)}`, ['Die 16 Karten liegen gemischt auf dem Tisch. Jeder wählt eine Familie: Wut, Angst, Trauer oder Freude. Zu dritt nimmt eure Lehrerin oder euer Lehrer die vierte.', 'Such die vier Karten deiner Familie und leg sie als Leiter: unten das schwächste Gefühl, oben das stärkste.', 'Zeig deine Leiter den anderen. Wer anders denkt, darf eine Karte verschieben, muss aber sagen, warum.', 'Trag dann im Heft die Zahlen ein: 1 = schwach, 4 = stark.'])}
    <div class="leitern">${LEITERN.map(([e, t, f, w]) => `<div class="leiter" style="background:${f};color:${f}"><h4><span class="e">${e}</span>${t}</h4><div class="woerter">${w.map((x) => `<span class="wort">${x}<i></i></span>`).join('')}</div></div>`).join('')}</div>
    <div class="teil"><b>!</b> Wie stark ist das Gefühl? Kreis die passende Zahl ein.</div>
    <div class="zwei">
      <div class="box"><p><b>Jemand schubst dich aus Versehen.</b></p>${skala(4, '', 'Wut')}</div>
      <div class="box"><p><b>Morgen ist dein erster Tag im Praktikum.</b></p>${skala(4, '', 'Angst')}</div>
    </div>
    ${wissen('Ein Gefühl wird nicht sofort riesig. Es steigt wie auf einer Leiter. Wer merkt, auf welcher Stufe er gerade steht, kann früher etwas tun, bevor es ganz oben ist.')}
    ${teil('?', 'Meine Leiter: Woran merkt man es bei dir?')}
    ${satzzeile('Wenn ich nur genervt bin:')}
    ${satzzeile('Wenn ich außer mir bin:')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Das Gefühlsrad', meta(['uhr', '20 Min'], ['allein', 'allein'], ['paar', 'zu zweit']))}
    ${aktion('herz', 'Eine stille Minute', 'Setz dich bequem hin, schließ die Augen oder schau auf den Tisch. Eine Minute lang spürst du nach: Welches Gefühl ist gerade da? Vielleicht sind es auch zwei. Dann malst du sie im Rad an.', 1)}
    <div class="rad">${radSvg()}</div>
    ${aktion('paar', 'Mit einem Partner', 'Wenn du magst, zeigst du deinem Partner ein Gefühl aus dem Rad und erzählst einen Satz dazu: „Heute fühle ich mich …, weil …“ Wer nicht möchte, sagt „Pass“.', 2)}
    ${check(['Ich kenne mehr Wörter für Gefühle als vorher.', 'Ich kann sagen, wie stark ein Gefühl ist.', 'Ich kann ein Gesicht „lesen“.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Gefühle passieren nicht nur im Kopf. Wenn du wütend bist, wird dir heiß. Wenn du Angst hast, klopft dein Herz. Dein Körper merkt Gefühle oft früher als du selbst. In diesem Kapitel findest du heraus, wo du Gefühle spürst, und testest mit Experimenten, wie Körper, Gedanken und Gefühle zusammenhängen.', [
    ['2.1', 'Meine Körperlandkarte', meta(['uhr', '20 Min'], ['allein', 'allein'], ['stift', 'malen'])],
    ['2.2', 'Das Herzschlag-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein'], ['raum', 'Raum'])],
    ['2.3', 'Gefühls-Statuen und das Zitronen-Experiment', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['2.4', 'Eine Reise durch den Körper', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wo im Körper spüre ich meine Gefühle?', 'k2-kopf'));

  s.push(seite(2, `${merk('landkarte')}
    ${ueb('2.1', 'Meine Körperlandkarte', meta(['uhr', '20 Min'], ['allein', 'allein'], ['stift', 'malen']))}
    <p class="lead">Wo spürst du diese Gefühle im Körper? Denk an einen Moment, in dem du das Gefühl hattest. Mal die Stellen in der passenden Farbe an: stark = viel Farbe, schwach = wenig.</p>
    ${vorhersage('Bei welchem Gefühl malst du am meisten Körper an?', ['Wut', 'Angst', 'Freude', 'Traurigkeit'])}
    <div class="koerper4">${KOERPER_GEF.map(([t, f, l]) => `<div>${koerperSvg()}<b style="color:${f}">${t}</b><span>${l}</span></div>`).join('')}</div>
    ${teil('!', 'Das haben Forscher herausgefunden: Über 700 Menschen haben solche Karten gemalt.')}
    <div class="koerper4 klein">${KOERPER_GEF.map(([t, f], i) => `<div>${koerperSvg(FORSCHUNG[i])}<b style="color:${f}">${t}</b></div>`).join('')}</div>
    ${ankreuzen('Ist deine Karte ähnlich?', ['sehr ähnlich', 'ein bisschen', 'ganz anders'])}
    ${wissen('Bei <b>Wut</b> spüren viele Hitze im Kopf, in der Brust und in den Händen, als wollte der Körper zuschlagen. Bei <b>Angst</b> zieht sich die Brust zusammen. <b>Freude</b> spüren viele im ganzen Körper. Bei <b>Traurigkeit</b> fühlen sich Arme und Beine schwer und kraftlos an.')}
  `));

  s.push(seite(2, `${merk('puls')}
    ${ueb('2.2', 'Das Herzschlag-Experiment', meta(['uhr', '20 Min'], ['allein', 'allein'], ['raum', 'Raum']))}
    <p class="lead">Leg zwei Finger an die Seite deines Halses oder innen ans Handgelenk. Zähl 15 Sekunden lang die Schläge. Mal 4 ergibt deinen Puls pro Minute. Du testest: <b>Wie bekommt man sein Herz schneller wieder ruhig?</b></p>
    ${vorhersage('Was bremst den Puls stärker?', ['sitzen', 'langsam atmen', 'gleich'])}
    <table class="puls"><thead><tr><th></th><th>Schläge in 15 Sek.</th><th>× 4 = Puls</th></tr></thead><tbody>
      ${PULS.map(([e, t], i) => `<tr${i > 2 ? ' class="b"' : ''}><td class="r"><span class="e">${e}</span> ${t}</td><td><i></i></td><td><i></i></td></tr>`).join('')}
    </tbody></table>
    ${aktion('herz', 'Langsam atmen, so geht es', 'Atme durch die Nase ein und zähl bis 4. Atme langsam durch den Mund aus und zähl bis 6. Das Ausatmen ist länger als das Einatmen.')}
    <div class="vergleich"><b>So viel ist der Puls gesunken:</b>${feld('Runde A', '', 16)}${feld('Runde B', '', 16)}${ankreuzen('', ['Vorhersage richtig', 'falsch'])}</div>
    ${teil('?', 'Herzklopfen ohne Sport: Wann könnte dir langsames Atmen helfen? Kreuz an.')}
    ${tickliste(ATMEN_WANN, 4)}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 46mm">
      ${wissen('Nach Sport wird dein Herz von allein langsamer. Mit langem Ausatmen geht es bei vielen etwas schneller. Bei Angst oder Wut schlägt dein Herz auch schnell. Langes Ausatmen ist dann eine Bremse, die du immer dabeihast.')}
      ${peep('k2-puls', 40)}
    </div>
  `));

  s.push(seite(2, `${merk('statuen')}
    ${ueb('2.3', 'Gefühls-Statuen', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    ${aktion('gruppe', `So geht es ${mat(M.statuen)}`, ['Wer dran ist, zieht verdeckt eine Karte. Du baust die Statue allein oder holst dir eine zweite Person dazu.', 'Friere in einer Haltung ein, die das Gefühl zeigt. Ohne Worte, ohne Bewegung. Die anderen raten.', 'Noch nicht erraten? Dann erwacht die Statue drei Sekunden lang: mit Bewegung und einem Geräusch, aber ohne Wörter.'])}
    <div class="kreis-chips">${STATUEN.map(([e, t]) => `<span><span class="e">${e}</span> ${t}</span>`).join('')}</div>
    <div class="ankreuzen">${feld('Erraten als Statue:', '', 12)}${feld('erst mit Bewegung und Geräusch:', '', 12)}</div>
    ${ueb('2.3', 'Das Zitronen-Experiment', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p>Kann ein Gedanke deinen Körper verändern? Deine Lehrerin oder dein Lehrer liest eine kurze Geschichte vor. Du hörst nur zu.</p>
    ${vorhersage('Passiert dabei etwas in deinem Mund?', ['ja', 'nein', 'weiß nicht'])}
    <div class="zitrone"><div><b>🍋 Vorher: Wie viel Spucke ist in deinem Mund?</b>${skala(5, 'trocken', 'sehr viel')}</div><div><b>🍋 Nachher: Wie viel Spucke ist jetzt da?</b>${skala(5, 'trocken', 'sehr viel')}</div></div>
    ${teil('!', 'Du weißt jetzt: Schon ein Gedanke verändert den Körper. Wann passiert dir das? Kreuz an.')}
    ${tickliste(GEDANKE_KOERPER, 2)}
    ${wissen('Dein Körper unterscheidet nicht immer zwischen echt und vorgestellt. Darum macht schon der Gedanke an eine Prüfung Herzklopfen. Das geht auch andersherum: Wer an einen ruhigen Ort denkt, wird oft ruhiger.')}
  `));

  s.push(seite(2, `${merk('reise')}
    ${ueb('2.4', 'Eine Reise durch den Körper', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <p class="lead">Deine Lehrerin oder dein Lehrer führt dich langsam durch deinen Körper, von den Füßen bis zum Kopf. Du musst nichts verändern, nur bemerken: Ist es warm oder kalt, angespannt oder locker?</p>
    ${regel('Du darfst die Augen offen lassen. Wenn es dir unangenehm wird, schaust du einfach auf einen Punkt im Raum und atmest ruhig weiter.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:center">${peep('k2-ruhig', 64)}</div>
    ${teil('!', 'Wo warst du am lockersten? Und wo am meisten angespannt?')}
    <div class="zwei">
      <div class="box"><b style="color:#0e8a73">Am lockersten</b>${tickliste(SCAN_ORTE, 2)}</div>
      <div class="box"><b style="color:#d4446c">Am meisten angespannt</b>${tickliste(SCAN_ORTE, 2)}</div>
    </div>
    ${check(['Ich weiß, wo ich Gefühle im Körper spüre.', 'Ich kann mein Herz mit Atmen bremsen.', 'Ich weiß, dass Gedanken den Körper verändern.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Gefühle kann man nicht abschalten, und das ist gut so. Aber man kann lernen, mit ihnen umzugehen, damit sie einen nicht überrollen. Dafür gibt es Werkzeuge, und nicht jedes passt zu jedem. In diesem Kapitel probierst du sechs Werkzeuge aus, sortierst, was wann hilft, und packst deinen eigenen Notfall-Koffer.', [
    ['3.1', 'Der Werkzeug-Parcours', meta(['uhr', '32 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['3.2', 'Hilft jetzt, hilft später?', meta(['uhr', '17 Min'], ['paar', 'zu zweit'])],
    ['3.3', 'Das Werkzeug-Duell', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'])],
    ['3.4', 'Mein Notfall-Koffer', meta(['uhr', '20 Min'], ['stift', 'zeichnen'], ['allein', 'allein'])],
  ], 'Was hilft mir, wenn ein Gefühl zu stark wird?', 'k3-kopf'));

  s.push(seite(3, `${merk('parcours')}
    ${ueb('3.1', 'Der Werkzeug-Parcours', meta(['uhr', '32 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">An sechs Stationen probiert ihr zusammen je ein Werkzeug aus. Ihr habt an jeder Station <b>4 Minuten</b>. Danach kreist du ein, wie gut es dir getan hat. ${mat(M.stationen)}</p>
    <div class="parcours">${STATIONEN.map((x) => `<div class="st"><div class="k"><span class="n">${x.n}</span><span class="e">${x.e}</span><h3>${x.t}</h3></div><p>${x.r}</p><div class="gs"><span>😀</span><span>😐</span><span>🙁</span></div></div>`).join('')}</div>
    ${teil('!', 'Meine zwei besten Werkzeuge:')}
    <div class="zwei"><div class="satz"><b style="color:var(--k)">1</b><span class="l"></span></div><div class="satz"><b style="color:var(--k)">2</b><span class="l"></span></div></div>
    ${teil('?', 'Nicht jedes Werkzeug passt überall. Welche Nummer nimmst du wo?')}
    <div class="zwei">${feld('📚 mitten im Unterricht: Nr.', '', 14)}${feld('🚌 im vollen Bus: Nr.', '', 14)}${feld('🌙 nachts im Bett: Nr.', '', 14)}${feld('⚽ nach einem verlorenen Spiel: Nr.', '', 14)}</div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 50mm">
      ${wissen('Es gibt Werkzeuge für den Körper (atmen, bewegen, Kälte) und Werkzeuge für den Kopf (zählen, kritzeln). Bei starker Wut hilft vielen zuerst der Körper, danach der Kopf. Heute warst du ruhig. Im Ernstfall klappt ein Werkzeug nur, wenn du es vorher oft geübt hast.')}
      ${peep('k3-atmen', 48)}
    </div>
  `));

  s.push(seite(3, `${merk('matrix')}
    ${ueb('3.2', 'Hilft jetzt, hilft später?', meta(['uhr', '17 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Manches tut im Moment gut, macht später aber Ärger. Anderes ist im Moment schwer, hilft aber auf Dauer. Und manches hängt davon ab, <b>wie</b> und <b>wie lange</b> man es macht.</p>
    <div class="mdinge">${MATRIX_DINGE.map(([e, t], i) => `<span><b>${i + 1}</b><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    ${teil(1, 'Schreibt die Nummern zu zweit in die Felder. Ihr dürft euch streiten!')}
    <div class="matrix">${MATRIX_FELDER.map(([t, f, z]) => `<div style="border-color:${f};background:${z}"><b style="color:${f}">${t}</b></div>`).join('')}</div>
    <div class="satz"><b style="color:var(--k)">Hier waren wir uns nicht einig: Nummer</b><span class="l" style="flex:0 0 14mm"></span><span>, weil</span><span class="l"></span></div>
    ${wissen('Viele Dinge sind nicht einfach gut oder schlecht. Weinen tut im Moment weh und hilft oft später. Zocken lenkt ab, aber die ganze Nacht macht müde. Wer mehrere Werkzeuge kennt, kann wählen.')}
    ${ueb('3.3', 'Das Werkzeug-Duell', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe']))}
    ${aktion('karten', `So geht das Spiel ${mat(M.werkzeug)}`, ['Jeder hat die sechs Werkzeug-Karten vor sich.', 'Eure Lehrerin oder euer Lehrer liest eine Situation vor. Ihr habt 10 Sekunden.', 'Auf „Jetzt!“ halten alle gleichzeitig die Karte hoch, die sie nehmen würden.', 'Wer eine andere Karte hat als die anderen, erklärt kurz, warum. Es gibt kein Richtig oder Falsch.'])}
  `));

  s.push(seite(3, `${merk('koffer')}
    ${ueb('3.4', 'Mein Notfall-Koffer', meta(['uhr', '20 Min'], ['stift', 'zeichnen'], ['allein', 'allein']))}
    <p class="lead">Pack deinen Koffer für schwierige Momente. Zeichne oder schreib in jedes Fach ein Werkzeug, das dir hilft. Nimm Werkzeuge aus dem Parcours oder eigene.</p>
    <div class="koffer">${kofferSvg()}</div>
    ${ideen('Ideen:', [['🌬️', 'Kasten-Atmung'], ['🏃', 'Bewegung'], ['🎧', 'Lieblingslied'], ['🗣️', 'mit jemandem reden'], ['🐶', 'Haustier'], ['🚿', 'kalt duschen'], ['📓', 'aufschreiben'], ['🎨', 'zeichnen'], ['🛌', 'kurz hinlegen']])}
    <div class="uebplan"><b>Übungsplan: Ich übe dieses Werkzeug diese Woche dreimal, auch wenn ich ruhig bin:</b><span class="satz" style="flex:1;min-width:50mm"><span class="l"></span></span><span class="tg"><span>1</span><span>2</span><span>3</span></span></div>
    ${regel('Wenn ein Gefühl lange bleibt oder dir Angst macht, gehört in jeden Koffer auch: mit einer Person reden, der du vertraust, zum Beispiel beim SePAS.')}
    ${check(['Ich kenne mindestens zwei Werkzeuge, die mir helfen.', 'Ich weiß, was jetzt und was später hilft.', 'Ich habe einen Plan, wann ich mein Werkzeug übe.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Andere Menschen haben auch Gefühle, und man sieht sie nicht immer. Wer merkt, wie es anderen geht, und gut zuhören kann, ist ein guter Freund und ein guter Teamplayer. In diesem Kapitel schlüpfst du in fremde Schuhe, übst richtiges Zuhören, findest heraus, was anderen wirklich guttut, und probierst es eine Woche lang aus.', [
    ['4.1', 'Spiegel-Spiel und In anderen Schuhen', meta(['uhr', '28 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['4.2', 'Richtig zuhören', meta(['uhr', '25 Min'], ['gruppe', 'zu dritt'])],
    ['4.3', 'Was tut gut?', meta(['uhr', '12 Min'], ['paar', 'zu zweit'])],
    ['4.4', 'Wie geht’s dir wirklich? Und mein Auftrag', meta(['uhr', '24 Min'], ['gruppe', 'Gruppe'])],
  ], 'Wie merke ich, wie es anderen geht?', 'k4-kopf'));

  s.push(seite(4, `${merk('schuhe')}
    ${ueb('4.1', 'Das Spiegel-Spiel', meta(['uhr', '8 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    ${aktion('paar', 'So geht es', ['Stellt euch gegenüber. Eine Person bewegt sich ganz langsam, die andere ist ihr Spiegel und macht alles gleichzeitig nach. Zu dritt: zwei Spiegel.', 'Zeigt auch Gefühle: ein trauriges Gesicht, ein stolzer Gang, ein wütender Blick.', 'Nach zwei Minuten tauscht ihr. Ganz zum Schluss: Wer führt? Keiner weiß es mehr.'])}
    ${ueb('4.1', 'In anderen Schuhen', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p>Auf dem Boden liegen drei Paar Schuhe aus Papier. Wer hineinsteigt, spricht als diese Person. ${mat(M.schuhe, M.situationen)}</p>
    <div class="schuhe">${SCHUH_ROLLEN.map(([f, z, e, t, b]) => `<div style="background:${z}"><span class="e">${e}</span><b style="color:${f}">${t}</b><span>${b}</span></div>`).join('')}</div>
    ${aktion('karten', 'So geht es', ['Eure Lehrerin oder euer Lehrer liest eine Situationskarte vor.', 'Jeder steigt in ein Paar Schuhe und spricht. Seid ihr mehr als drei, helfen die anderen: Welches Gefühl könnte noch passen?', 'Nächste Karte: Jeder geht ein Paar Schuhe weiter.'])}
    ${ideen('Gefühlswörter:', [['😞', 'enttäuscht'], ['😢', 'traurig'], ['😳', 'beschämt'], ['😠', 'wütend'], ['🌧️', 'einsam'], ['💚', 'eifersüchtig'], ['😟', 'unsicher'], ['🙈', 'übersehen']])}
    ${ankreuzen('Am schwersten war für mich:', ['Schuhe 1', 'Schuhe 2', 'Schuhe 3'])}
    ${teil('?', 'Raten oder fragen? Was würdest du die Person selbst fragen?')}
    ${satzzeile('Meine Frage:')}
  `));

  s.push(seite(4, `${merk('zuhoeren')}
    ${ueb('4.2', 'Richtig zuhören', meta(['uhr', '25 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Zuhören heißt nicht nur still sein. Gutes Zuhören kann man sehen und lernen.</p>
    <div class="zwei" style="grid-template-columns:1fr 1fr;align-items:end">
      ${sprecher(peep('k4-erzaehlen', 42), 'Und dann hat er einfach nicht mehr geantwortet …', 20)}
      ${sprecher(peep('k4-zuhoeren', 42), 'Das klingt, als wärst du ziemlich enttäuscht.', 20)}
    </div>
    ${aktion('gruppe', `Zu dritt, drei Runden ${mat(M.erzaehl)}`, ['Eine Person erzählt zwei Minuten zu einem Thema von den Karten.', 'Eine Person hört zu und benutzt alles aus dem Beobachtungsbogen.', 'Eine Person beobachtet und kreuzt an, was sie sieht. Zu viert gibt es zwei Beobachter.', 'Danach sagt der Beobachter zwei Dinge, die gut waren. Dann wechseln die Rollen.'])}
    ${teil('!', 'Beobachtungsbogen: Was macht der Zuhörer?')}
    <table class="beobz"><thead><tr><th></th><th>Runde 1</th><th>Runde 2</th><th>Runde 3</th></tr></thead><tbody>
      ${ZUHOEREN.map(([e, t]) => `<tr><td><span class="e">${e}</span>${t}</td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Gute Zuhörer sagen mit eigenen Worten, was sie gehört haben, und nennen ein Gefühl: „Das klingt, als wärst du enttäuscht.“ Dann fühlt sich die andere Person verstanden, auch ohne Ratschlag.')}
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Was tut gut?', meta(['uhr', '12 Min'], ['paar', 'zu zweit']))}
    <div class="zwei" style="grid-template-columns:1fr 50mm;align-items:center">
      <p class="lead">Stell dir vor, du erzählst: <b>„Mein Hund ist schwer krank. Ich habe solche Angst um ihn.“</b> Welche zwei Sätze würden <b>dir</b> am meisten guttun? Kreis zwei Punkte aus. Dein Partner sieht es nicht.</p>
      ${peep('k4-troesten', 48)}
    </div>
    <div class="reaktionen">${REAKTIONEN.map((t) => `<div><span>${t}</span><i></i></div>`).join('')}</div>
    ${aktion('paar', 'Jetzt rät dein Partner', 'Welche zwei Sätze hast du gewählt? Dein Partner tippt. Dann tauscht ihr.')}
    <div class="ankreuzen">${feld('Mein Partner hat', 'von 2 richtig geraten.', 12)}</div>
    ${wissen('Es gibt nicht die eine richtige Antwort. Was der einen Person guttut, nervt die andere. Manche wollen reden, manche Ablenkung, manche Ruhe. Darum hilft oft eine einfache Frage: <b>„Was brauchst du gerade?“</b>')}
    <div class="satz"><b style="color:var(--k)">Wenn es mir schlecht geht, brauche ich am meisten:</b><span class="l"></span></div>
    ${fall('Dein Freund sitzt allein da und sagt: „Lass mich in Ruhe.“ Er sieht sehr traurig aus.', 'Was machst du?', ['Ich gehe.', 'Ich bleibe still da.', 'Ich schreibe ihm später.'])}
  `));

  s.push(seite(4, `${merk('wetter')}
    ${ueb('4.4', 'Wie geht’s dir wirklich?', meta(['uhr', '14 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">„Wie geht’s?“ – „Gut.“ So läuft es meistens. Aber stimmt das? Mit den Wetterkarten zeigt ihr, wie es euch wirklich geht. ${mat(M.wetter)}</p>
    <div class="wetter">${WETTER.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    ${aktion('gruppe', 'So geht die Wetter-Runde', ['Jeder legt verdeckt eine Wetterkarte vor sich, auch eure Lehrerin oder euer Lehrer.', 'Auf „Los!“ drehen alle gleichzeitig um.', 'Reihum fragt eine Person eine andere nach: „Du hast Regen. Magst du sagen, was los ist?“', 'Wer gefragt wird, darf erzählen oder „Pass“ sagen. Wer fragt, hört richtig zu, wie in Übung 4.2.'])}
    ${regel('„Pass“ ist immer erlaubt. Was hier erzählt wird, bleibt hier.')}
    ${teil('!', 'Mein Mitfühl-Auftrag für diese Woche: Kreuz einen an.')}
    ${tickliste(AUFTRAG, 2)}
    <div class="nachher"><b>Nächste Woche: Wie ist es gelaufen?</b>${ankreuzen('', ['gemacht', 'zum Teil', 'nicht geschafft'])}<div class="satz"><span>So hat die Person reagiert:</span><span class="l"></span></div></div>
    <div style="flex:1"></div>
    ${check(['Ich kann mich in andere hineinversetzen.', 'Ich weiß, wie gutes Zuhören geht.', 'Ich frage nach, was jemand braucht.'])}
  `));
  s.push(zwickSeite('02', seite, merk('zwick'), M.zwick));
  return s.join('\n');
}


// ---------------------------------------------------------------- Material
const MAT_CSS = `
.karte.tabu-k { padding: 10mm 4mm 4mm; justify-content: flex-start; }
.karte.tabu-k .w { font-size: 19pt; margin-top: 1mm; }
.karte.tabu-k .verb { display: grid; gap: .6mm; font-size: 11.5pt; color: #b23157; font-weight: 700; margin-top: 1.5mm; }
.karte.tabu-k .e { font-size: 30pt; }
.schuhpaar { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 14mm; padding: 4mm 14mm 0; min-height: 0; }
.schuh-lab { text-align: center; display: grid; gap: 1mm; flex: none; }
.schuh-lab b { font: 700 24pt 'Bricolage'; } .schuh-lab span { font-size: 14pt; font-style: italic; }
.mraster2 { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); flex: 1; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.mraster2 > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 7mm 8mm; display: flex; flex-direction: column; gap: 3mm; justify-content: center; }
.mraster2 .k { display: flex; align-items: center; gap: 3mm; }
.mraster2 .n { width: 11mm; height: 11mm; border-radius: 50%; background: #e08a0b; color: #fff; display: grid; place-items: center; font: 700 16pt 'Bricolage'; flex: none; }
.mraster2 .e { font-family: 'Noto Color Emoji'; font-size: 26pt; } .mraster2 h2 { font-size: 19pt; color: #a35f00; }
.mraster2 p { font-size: 12.5pt; line-height: 1.4; }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // M1 Tabu
  const tabu = TABU.map(([e, w, v]) => `<div class="karte tabu-k"><div class="band" style="background:${vi[1]};color:${vi[0]}"><span>Gefühle-Tabu</span><span>nicht sagen:</span></div><div class="e">${e}</div><div class="w">${w}</div><div class="verb">${v.map((x) => `<span>✗ ${esc(x)}</span>`).join('')}</div></div>`);
  b.push(mraster(MI.tabu.kap, MI.tabu.code, MI.tabu.titel + ' · 1/2', minfo('tabu'), tabu.slice(0, 12)));
  b.push(mraster(MI.tabu.kap, MI.tabu.code, MI.tabu.titel + ' · 2/2', minfo('tabu'), tabu.slice(12)));
  // M2 Leiter-Karten (ohne Familienname, damit die Gruppe selbst sortiert)
  const lk = LEITERN.flatMap(([, , , w]) => w).sort((a, z) => a.localeCompare(z, 'de')).map((x) => karte('Gefühls-Leiter', vi[0], vi[1], 'Übung 1.3', { w: x }));
  b.push(mraster(MI.leiter.kap, MI.leiter.code, MI.leiter.titel + ' · 1/2', minfo('leiter'), lk.slice(0, 12)));
  b.push(mraster(MI.leiter.kap, MI.leiter.code, MI.leiter.titel + ' · 2/2', minfo('leiter'), lk.slice(12).concat(Array(8).fill(leerkarte('Gefühls-Leiter', vi[0], vi[1], 'eigenes Gefühlswort')))));
  // M3 Statuen
  b.push(mraster(...k('statuen'), [...STATUEN.map(([e, w]) => karte('Gefühls-Statue', gr[0], gr[1], 'geheim', { e, w })), ...Array(4).fill(leerkarte('Gefühls-Statue', gr[0], gr[1], 'eigenes Gefühl'))]));
  // M4 Stationskarten (sechs große Karten)
  b.push(mseite(...k('stationen'), `<div class="mraster2">${STATIONEN.map((x) => `<div><div class="k"><span class="n">${x.n}</span><span class="e">${x.e}</span><h2>${x.t}</h2></div><p>${x.r}</p></div>`).join('')}</div>`));
  // M5 Werkzeug-Karten fürs Duell (zwei Sätze pro Seite)
  const wz = STATIONEN.map((x) => karte('Werkzeug', or[0], or[1], 'Duell', { e: x.e, w: x.t }));
  b.push(mraster(...k('werkzeug'), [...wz, ...wz]));
  // M6 Papierschuhe (drei Seiten)
  SCHUH_ROLLEN.forEach(([f, , e, t, s2], i) => b.push(mseite(MI.schuhe.kap, MI.schuhe.code, `${MI.schuhe.titel} · ${i + 1}/3`, minfo('schuhe'), `<div class="schuh-lab"><b style="color:${f}">${e} ${t}</b><span>${s2}</span></div><div class="schuhpaar">${schuhSvg(f)}${schuhSvg(f)}</div>`)));
  // M7 Situationskarten, M8 Erzählkarten
  b.push(mraster(...k('situationen'), [...SCHUHE.map((w) => karte('Andere Schuhe', ro[0], ro[1], 'Übung 4.1', { w }, 'text')), ...Array(4).fill(leerkarte('Andere Schuhe', ro[0], ro[1], 'eigene Situation'))]));
  b.push(mraster(...k('erzaehl'), [...ERZAEHL.map((w) => karte('Erzähl-Thema', ro[0], ro[1], 'Übung 4.2', { e: '💬', w }, 'text')), ...Array(4).fill(leerkarte('Erzähl-Thema', ro[0], ro[1], 'eigenes Thema'))]));
  // M9 Wetterkarten (zwei Sätze pro Seite)
  const we = WETTER.map(([e, w, s2]) => karte('Wetter', '#1f5f86', '#e3f1f8', 'Übung 4.4', { e, w, s: s2 }));
  b.push(mraster(...k('wetter'), [...we, ...we]));
  b.push(...zwickBlaetter(minfo('zwick'), MI.zwick));
  return b.join('\n');
}


// ---------------------------------------------------------------- Kleines Lehrerheft
const { lseite, lband } = lehrerRahmen({ nr: '02', thema: 'Gefühle', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
.l-liste2 { margin: 0; padding-left: 5mm; columns: 2; column-gap: 6mm; } .l-liste2 li { margin: .3mm 0; break-inside: avoid; }
`;
const mc = (key) => mcode(M[key]);
function lehrerheft() {
  const p = [];
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #02 · Lehrerheft · Fassung 7</span><h1>Gefühle · vier Doppelstunden</h1>
      <p>Die Jugendlichen lernen Gefühle zu erkennen und genau zu benennen, spüren sie im Körper, probieren Werkzeuge für starke Gefühle aus und üben, sich in andere hineinzuversetzen. Vier Kapitel, je 100 Minuten, gebaut für 3 bis 5 Jugendliche (geht bis 12). Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …). Dieselbe Nummer steht im Schülerheft bei der Übung.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Was fühle ich?</b>Gesichter-Detektive · Tabu als Gruppe gegen die Uhr · Gefühls-Leiter · Gefühlsrad mit stiller Minute</div>
      <div style="${kv(2)}"><b>2 · Wo spüre ich es?</b>Körperlandkarte mit Forschungsvergleich · Herzschlag-Experiment (sitzen oder atmen?) · Gefühls-Statuen · Zitronen-Experiment · Körperreise</div>
      <div style="${kv(3)}"><b>3 · Was mache ich damit?</b>Werkzeug-Parcours · Werkzeug-Matrix „jetzt oder später“ · Werkzeug-Duell · Notfall-Koffer mit Übungsplan</div>
      <div style="${kv(4)}"><b>4 · Wie geht es den anderen?</b>Spiegel-Spiel · In anderen Schuhen · Richtig zuhören zu dritt · Was tut gut? (Partner-Raten) · Wetter-Runde · Mitfühl-Auftrag</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 3 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Gefühle sind persönlich. Niemand muss eigene Gefühle zeigen oder erzählen; „Pass“ ist immer erlaubt.', 'Die Hefte werden nicht eingesammelt und nicht bewertet.', 'Zeigt jemand starke Traurigkeit, Angst oder Hoffnungslosigkeit: nach der Stunde allein ansprechen, den SePAS einbeziehen.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Tabu: alle gegen die Uhr, Sie spielen mit. Leiter: Sie nehmen die vierte Familie.', 'Statuen: Wer dran ist, baut allein oder mit einer zweiten Person.', 'Schuhe: Bei drei Personen steht jede in einem Paar. Zuhören: Rollen genau zu dritt.', 'Wetter-Runde: Sie legen auch eine Karte.'])}
    </div>`));

  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. 2–6`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erkennen Grundgefühle an Gesicht und Haltung, erweitern ihren Gefühlswortschatz und unterscheiden schwache und starke Gefühle. Am Ende benennen sie ihr eigenes Gefühl im Rad.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Stoppuhr für das Tabu (2 Min pro Runde)', 'Papier und Stift für den Zeichen-Joker', 'Buntstifte'])}${lbox('Drucken', [`${mc('tabu')} Tabu-Karten: ein Satz (24 Karten)`, `${mc('leiter')} Leiter-Karten: ein Satz, gemischt`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite, die große Frage.`, 'S. 2'],
      ['3–18', `<b>1.1 Gesichter-Detektive.</b> Vorhersage, 4 Min allein, 4 Min zu zweit, dann lösen Sie auf (unten). ${lsag('Woran hast du es erkannt? Und was hätte die Situation verraten?')}`, 'S. 3'],
      ['18–43', `<b>1.2 Tabu gegen die Uhr.</b> Jede Person erklärt 2 Min, die Gruppe rät, Punkte zusammenzählen. Joker: einmal zeichnen oder Geräusch. ${lsag('Erklär, wann man das fühlt, wie man aussieht oder was man dann tut.')}`, `S. ${S('tabu')}`],
      ['43–63', `<b>1.3 Gefühls-Leiter.</b> Jede Person eine Familie, Leiter legen, vorstellen, verschieben mit Begründung. Dann Zahlen ins Heft, die zwei Situationen kurz besprechen.`, `S. ${S('leiter')}`],
      ['63–90', `<b>1.4 Gefühlsrad.</b> Eine stille Minute, dann malt jeder seine Gefühle an. Wer mag, erzählt einem Partner einen Satz. ${lsag('Es gibt keine falschen Gefühle. Jedes Gefühl hat einen Grund.')}`, `S. ${S('leiter') + 1}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('leiter') + 1}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Tabu drei Runden. Das Gefühlsrad zu Hause fertig ausmalen.')}${lbox('Darauf achten', 'Beim Tabu nicht über falsch Erklärte lachen. Wer nicht erklären will, darf zeichnen oder die Zeit stoppen. Beim Rad wird nichts vorgelesen.', 'warn')}</div>
    ${lbox('Lösungen', `<b>1.1:</b> ${LOESUNG.map((w, i) => `${i + 1} ${w}`).join(' · ')}<br><b>1.3 (eine mögliche Reihenfolge, von schwach nach stark):</b> ${LEITER_LOESUNG.map(([f, l]) => `${f}: ${l}`).join(' · ')}. Andere Reihenfolgen sind erlaubt, wenn sie begründet werden.`, 'leise')}`));

  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('landkarte') - 1}–${S('reise')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen entdecken, wo sie Gefühle im Körper spüren, und erleben in zwei Experimenten, wie Körper, Atem und Gedanken zusammenhängen. Sie lernen langes Ausatmen als „Bremse“ kennen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Buntstifte in Rot, Lila, Gelb, Blau', 'Stoppuhr mit Sekunden', 'Vorlesetexte Zitrone und Körperreise (S. 6–7)'])}${lbox('Drucken', [`${mc('statuen')} Statuen-Karten: ein Satz`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('landkarte') - 1}`],
      ['3–23', `<b>2.1 Körperlandkarte.</b> Vorhersage, 8 Min malen, vergleichen. Dann die Forschungsbilder. ${lsag('Wo ist deine Karte anders? Das ist erlaubt.')}`, `S. ${S('landkarte')}`],
      ['23–43', `<b>2.2 Herzschlag.</b> Puls finden üben. Ruhe messen. Runde A: 30 Hampelmänner, messen, 1 Min sitzen, messen. 3 Min Pause. Runde B: 30 Hampelmänner, messen, 1 Min langsam atmen (4 ein, 6 aus), messen. Differenzen vergleichen.`, `S. ${S('puls')}`],
      ['43–58', `<b>2.3 Gefühls-Statuen.</b> Verdeckt ziehen, Statue bauen, raten; bei Bedarf drei Sekunden Bewegung und Geräusch.`, `S. ${S('statuen')}`],
      ['58–73', `<b>Zitronen-Experiment.</b> Vorher einkreisen, Sie lesen langsam vor (S. 6), nachher einkreisen. Dann die Brücke. ${lsag('Es gab keine Zitrone. Trotzdem hat dein Körper reagiert. Wo passiert dir das sonst?')}`, `S. ${S('statuen')}`],
      ['73–90', `<b>2.4 Körperreise.</b> Langsam vorlesen (S. 7), danach ankreuzen.`, `S. ${S('reise')}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('reise')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Herzschlag nur Runde B. Statuen: drei Karten.')}${lbox('Darauf achten', 'Beim Pulsmessen gibt es keine richtigen Werte; niemand vergleicht laut. Wer Herzprobleme oder Asthma hat, geht ruhig auf der Stelle statt Hampelmänner. Bei Zitrone und Körperreise dürfen alle die Augen offen lassen.', 'warn')}</div>
    ${lbox('Ehrlich zum Herzschlag', 'Nach Sport sinkt der Puls immer, auch ohne Atmen. Darum der Vergleich A gegen B. Bei vielen sinkt er mit langem Ausatmen etwas stärker, bei manchen nicht. Beides ist ein gültiges Ergebnis. Das Zitronen-Experiment wirkt dagegen bei fast allen sofort.', 'leise')}`));

  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('parcours') - 1}–${S('koffer')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen probieren sechs Werkzeuge aus, unterscheiden, was jetzt und was später hilft, und stellen einen Notfall-Koffer mit einem konkreten Übungsplan zusammen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Station 4: Papier und Stifte · Station 5: kalte Wasserflaschen', 'ein Signal zum Wechseln', 'leise Musik für den Koffer'])}${lbox('Drucken', [`${mc('stationen')} Stationskarten: ein Blatt`, `${mc('werkzeug')} Werkzeug-Karten: ein Satz pro Person`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('parcours') - 1}`],
      ['3–35', `<b>3.1 Parcours.</b> Die Gruppe geht zusammen, 4 Min pro Station. Nach jeder Station Gesicht einkreisen, am Ende zwei beste Werkzeuge. ${lsag('Nicht jedes Werkzeug passt zu jedem. Du suchst deine eigenen.')}`, `S. ${S('parcours')}`],
      ['35–52', `<b>3.2 Werkzeug-Matrix.</b> Paare tragen die Nummern ein, dann vergleichen Sie: Wo gab es Streit? Es gibt keine feste Lösung.`, `S. ${S('matrix')}`],
      ['52–67', `<b>3.3 Werkzeug-Duell.</b> Sie lesen Situationen vor (unten), alle halten auf „Jetzt!“ eine Karte hoch, Abweichler begründen.`, `S. ${S('matrix')}`],
      ['67–92', `<b>3.4 Notfall-Koffer.</b> Allein und still, dann Übungsplan: ein Werkzeug dreimal in der Woche üben.`, `S. ${S('koffer')}`],
      ['92–100', `<b>Kapitel-Check.</b> Nächste Stunde fragen: Wer hat geübt?`, `S. ${S('koffer')}`],
    ])}
    ${lbox('Situationen für das Werkzeug-Duell (nur Sie lesen sie vor)', `<ol class="l-liste2">${DUELL.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Nur vier Stationen (1, 2, 3, 5). Das Duell mit vier Situationen.')}${lbox('Darauf achten', 'Selbstverletzendes Verhalten kann als „Werkzeug“ genannt werden. Nicht vor der Gruppe vertiefen, aber ernst nehmen: nach der Stunde allein ansprechen, den SePAS einbeziehen.', 'warn')}</div>
    ${lbox('Zur Matrix', 'Gute Streitfragen: Weinen (jetzt schwer, später erleichternd), Zocken (kurz ja, die ganze Nacht nein), allein ins Zimmer (Ruhe oder Rückzug?), sofort die Meinung sagen (ehrlich oder verletzend?). Fragen Sie nach dem Wie und Wie lange.', 'leise')}`));

  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('schuhe') - 1}–${S('wetter')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen üben Perspektivwechsel und aktives Zuhören, erfahren, dass Menschen Verschiedenes brauchen, und nehmen sich einen konkreten Mitfühl-Auftrag für die Woche vor.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Schuhe auf den Boden legen', 'Stoppuhr für die Erzählrunden (2 Min)', 'Termin für das Nachfragen nächste Woche'])}${lbox('Drucken', [`${mc('schuhe')} Papierschuhe (3 Blätter) · ${mc('situationen')} Situationskarten`, `${mc('erzaehl')} Erzählkarten · ${mc('wetter')} Wetterkarten: ein Satz pro Person`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('schuhe') - 1}`],
      ['3–11', `<b>4.1 Spiegel-Spiel.</b> Paare (zu dritt: zwei Spiegel), zweimal zwei Minuten.`, `S. ${S('schuhe')}`],
      ['11–31', `<b>In anderen Schuhen.</b> Sie lesen eine Karte vor, jeder spricht aus einem Paar Schuhe, dann weiterrücken. Drei bis vier Karten. ${lsag('Du musst nicht wissen, wie es der Person wirklich geht. Du darfst vermuten.')}`, `S. ${S('schuhe')}`],
      ['31–56', `<b>4.2 Richtig zuhören.</b> Sie zeigen erst schlechtes Zuhören (Handy, unterbrechen), dann gutes. Dann drei Runden zu dritt.`, `S. ${S('zuhoeren')}`],
      ['56–68', `<b>4.3 Was tut gut?</b> Jeder wählt zwei Sätze, der Partner rät. ${lsag('Wer hat dasselbe gewählt wie sein Partner? Was heißt das für das Trösten?')}`, `S. ${S('zuhoeren') + 1}`],
      ['68–92', `<b>4.4 Wetter-Runde und Auftrag.</b> Sie legen auch eine Karte. Nachfragen üben. Dann wählt jeder einen Auftrag.`, `S. ${S('wetter')}`],
      ['92–100', `<b>Kapitel-Check.</b> Nächste Woche: Wetter-Runde zum Start und Auftrag nachfragen.`, `S. ${S('wetter')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Das Spiegel-Spiel weglassen. Die Wetter-Runde als Einstieg in die nächste Stunde.')}${lbox('Darauf achten', 'Situationen, die einem Jugendlichen gerade passiert sind, lassen Sie weg. Bei der Wetter-Runde nicht nachbohren: „Pass“ gilt. Wer Gewitter oder Nebel zeigt, sprechen Sie nach der Stunde kurz allein an.', 'warn')}</div>
    ${lbox('Die Wetter-Runde als Ritual', 'Die Wetterkarten eignen sich als Start jeder Kompass-Stunde: zwei Minuten, umdrehen, eine Nachfrage. So üben die Jugendlichen jede Woche, ehrlich zu antworten und nachzufragen.', 'leise')}`));

  p.push(lseite(2, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Die Zitrone</h1><span class="unter">Kapitel 2 · Übung 2.3 · Heft S. ${S('statuen')}</span></div><span class="info">langsam lesen<br>bei … 3–4 Sekunden Pause</span></div>
    <div class="l-text">${ZITRONE.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    ${lbox('Danach', 'Erst „nachher“ einkreisen lassen, dann fragen: Wer hatte mehr Spucke im Mund? Die meisten heben die Hand. Wer nichts gemerkt hat: ganz normal, manche reagieren weniger.', 'weiss')}`));
  p.push(lseite(2, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Eine Reise durch den Körper</h1><span class="unter">Kapitel 2 · Übung 2.4 · Heft S. ${S('reise')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${KOERPERREISE.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <div style="flex:1"></div>
    ${lbox('Hintergrund', 'Gesichter: Grundgefühle (Ekman); Kontext spielt beim Erkennen mit (Barrett). Gefühlswortschatz und Benennen: emotionale Granularität (Barrett), Affekt-Benennung (Lieberman). Gefühlsrad nach Willcox. Körperlandkarte: Nummenmaa u. a. 2014. Langes Ausatmen aktiviert den beruhigenden Teil des Nervensystems. Zitrone: Vorstellung löst Speichelfluss aus (klassische Demonstration). Statuen: Standbilder (Boal). Körperreise: Body-Scan (Kabat-Zinn). Werkzeuge: Skills aus der DBT für Jugendliche, Progressive Muskelentspannung (Jacobson); jetzt oder später: Prozessmodell der Emotionsregulation (Gross). Zuhören: aktives Zuhören (Rogers, Gordon). Was tut gut: Validierung statt Kleinreden.', 'leise')}`));
  p.push(zwickLehrer('02', lseite, S('zwick'), M.zwick));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-02-Gefuehle-Heft', 'Kompass #02 Gefühle · Heft', HEFT_CSS + GEF_CSS + MPILL_CSS + ZWICK_CSS, HEFT_HTML],
  ['Kompass-02-Gefuehle-Lehrerheft', 'Kompass #02 Gefühle · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-02-Gefuehle-Material', 'Kompass #02 Gefühle · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '02-gefuehle' });
