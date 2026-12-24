// KOMPASS #05 „Grenzen“ – Fassung 6 (8.12.2026, nach dem Feedback zu #01): Schülerheft, kleines Lehrerheft und Material (jede Vorlage auf eigener Seite, M1 …), je DE/FR/EN.
//   Neu in Fassung 6: Stopp-Experiment zu dritt (eine Person misst) mit Brücke in den Alltag, Stopp-Plan statt „Rechte anmalen“,
//   Nachfrage-Test mit Nein-Karten statt „vier Freiwillige, die Klasse stimmt ab“, Nein-Stationen mit Beobachter-Liste,
//   Punkte-Experiment (klappt schon zu dritt) statt Linien-Experiment mit Eingeweihten, Konter-Ping-Pong,
//   „Der Verbündete“ (Asch: eine zweite Stimme macht es leichter) statt Gähnen und Freundlichkeits-Welle,
//   Ja / nachfragen / Stopp und „Kommt drauf an“ statt offensichtlicher Zweier-Antworten, Zwickmühle beim Hilfe-Holen, Hilfe-Karte zum Mitnehmen.
// Vier Kapitel à Doppelstunde: 1 Meine Grenzen spüren · 2 Nein sagen · 3 Gruppendruck · 4 Die Grenzen der anderen
//   node tools/kompass/grenzen.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
import { join } from 'node:path';
import { HIER, esc, fall, matrix, satzzeile, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { ZWICK_MATERIAL, ZWICK_CSS, zwickSeite, zwickBlaetter, zwickLehrer } from './zwickmuehlen.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-grenzen.json');
const KAP = kapitel({
  1: ['Meine Grenzen spüren', 'Nähe und Abstand'],
  2: ['Nein sagen', 'Klar und freundlich'],
  3: ['Gruppendruck', 'Bei mir bleiben'],
  4: ['Die Grenzen der anderen', 'Fragen und respektieren'],
});
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '05', thema: 'Grenzen', KAP, peep });

let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

const MATERIAL = [
  ['ampel', 'Ampelkarten', '1.3', 'ampel', 1, 'ein Satz pro Person · ausschneiden'],
  ['arten', 'Nein-Karten', '2.2', 'nachfrage', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['werkzeuge', 'Nein-Werkzeug-Karten', '2.3', 'werkzeuge', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['stationen', 'Stationsschilder A–D', '2.4', 'stationen', 2, 'an vier Stellen im Raum aufhängen'],
  ['bildA', 'Punktebild A', '3.1', 'punkte', 3, 'eins für die Lehrperson · nur 5 Sekunden zeigen'],
  ['bildB', 'Punktebild B', '3.1', 'punkte', 3, 'eins für die Lehrperson · nur 5 Sekunden zeigen'],
  ['druck', 'Druck- und Konter-Karten', '3.2', 'konter', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['szenen', 'Szenen „Der Verbündete“', '3.4', 'verbuendet', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['spass', 'Schilder „Spaß“, „Kommt drauf an“, „Kein Spaß mehr“', '4.3', 'spass', 4, 'an drei Stellen im Raum aufhängen'],
  ['hilfe', 'Hilfe-Karten', '4.4', 'hilfe', 4, 'eine Karte pro Person · ausschneiden'],
  ZWICK_MATERIAL,
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte
const STOPP_RUNDEN = [['🙂', 'Runde 1', 'Dein Partner kommt freundlich lächelnd auf dich zu.'], ['😐', 'Runde 2', 'Dein Partner kommt mit ernstem Gesicht auf dich zu, wie ein Fremder.'], ['🏃', 'Runde 3', 'Dein Partner kommt schnell auf dich zu.']];
const ALLTAG_NAH = [['🚌', 'im vollen Bus'], ['🧍', 'in der Schlange'], ['🍽️', 'in der Kantine'], ['⚽', 'auf dem Pausenhof'], ['🏠', 'zu Hause'], ['📱', 'im Chat']];
const WER_DARF = [['🤗', 'mich umarmen'], ['✋', 'mir ein High five geben'], ['🫱', 'mir die Hand auf die Schulter legen'], ['📱', 'mein Handy nehmen'], ['📸', 'ein Foto von mir posten'], ['🚪', 'in mein Zimmer kommen'], ['💬', 'mir private Fragen stellen']];
const KREISE = [['🏠', 'Familie'], ['👫', 'Freunde'], ['🙋', 'Bekannte'], ['❓', 'Fremde']];
const BAUCH = [
  'Jemand aus der Klasse setzt sich in der Kantine ganz dicht neben dich.', 'Deine Tante will dich zur Begrüßung küssen.', 'Ein Freund nimmt dein Handy und liest deine Nachrichten.',
  'Der Trainer zeigt dir eine Übung und tippt dir dabei kurz an die Schulter.', 'Jemand Unbekanntes im Internet fragt nach deiner Adresse.', 'Deine Freundin will dich umarmen, weil du traurig bist.',
  'Ein Mitschüler kitzelt dich, obwohl du schon Stopp gesagt hast.', 'Jemand fragt: „Darf ich dein Foto in unseren Gruppenchat schicken?“',
];
const KOERPER = [['🫃', 'im Bauch'], ['💓', 'Herzklopfen'], ['🙆', 'Schultern spannen'], ['🥶', 'mir wird kalt'], ['🥵', 'mir wird heiß'], ['🧊', 'ich erstarre']];
const STOPP_PLAN = [['↩️', 'einen Schritt zurück'], ['✋', 'die Stopp-Hand heben'], ['🗣️', '„Stopp, das ist mir zu nah.“'], ['🚶', 'weggehen'], ['🙋', 'jemanden holen'], ['👀', 'die Person ansehen']];
const RECHTE = [['🙅', 'Ich darf Nein sagen, auch zu Freunden.'], ['🔁', 'Ich darf meine Meinung ändern.'], ['🤐', 'Ich muss nicht erklären, warum.'], ['🙋', 'Ich darf Hilfe holen.']];

const NEIN_ARTEN = [['🤫', 'leise und lächelnd'], ['😡', 'laut und wütend'], ['😐', 'ruhig und fest'], ['🤷', 'unsicher, wie eine Frage']];
const STARKES_NEIN = [['👀', 'Blick in die Augen'], ['🧍', 'gerade stehen'], ['🗣️', 'klare, ruhige Stimme'], ['🙅', 'kein Lächeln dabei'], ['✋', 'Hand als Stopp-Zeichen'], ['🔁', 'nicht diskutieren']];
const NEIN_WERKZEUGE = [
  ['🛑', 'Klares Nein', '„Nein, das will ich nicht.“'], ['💬', 'Nein mit Grund', '„Nein, ich habe gleich Training.“'], ['🔁', 'Nein mit Vorschlag', '„Nein. Aber wir können zusammen Fußball spielen.“'],
  ['📀', 'Die Schallplatte', 'Immer wieder ruhig dasselbe: „Nein. Ich mache das nicht.“'], ['🚶', 'Weggehen', 'Einfach gehen. Du musst nicht diskutieren.'], ['😄', 'Mit Humor', '„Ich? Nie im Leben!“, dann das Thema wechseln.'],
];
const NEIN_STATIONEN = [
  ['A', '📝', 'Ein Mitschüler will jeden Tag deine Hausaufgaben abschreiben.'],
  ['B', '🏃', 'Dein Freund will, dass du mit ihm die letzte Stunde schwänzt.'],
  ['C', '🔑', 'Jemand will dein Passwort, „nur ganz kurz“.'],
  ['D', '🚫', 'Deine Clique will, dass du jemanden aus der Gruppe ausschließt.'],
];
const BEOB_NEIN = ['Blick in die Augen', 'ruhige, klare Stimme', 'gerade gestanden', 'nicht diskutiert'];

const PUNKTE = 143;   // beide Punktebilder haben genau so viele Punkte
const DRUCK_SAETZE = ['Sei kein Feigling!', 'Alle machen das!', 'Nur dieses eine Mal.', 'Wenn du mein Freund wärst, …', 'Stell dich nicht so an.', 'Das merkt doch keiner.'];
const KONTER = ['Ein Freund würde mich nicht drängen.', 'Mutig ist, wer Nein sagen kann.', 'Ich merke es, und das reicht.', 'Einmal ist auch schon zu viel.', 'Dann mache ich halt nicht mit.', 'Ich entscheide selbst, was okay ist.'];
const ZIEHEN = [['👟', 'Kleidung und Marken'], ['🎵', 'Musik und Serien'], ['😂', 'über jemanden lachen'], ['🚬', 'Rauchen oder Vapen probieren'], ['🙈', 'eine Mutprobe'], ['💬', 'die Meinung über eine Person']];
const AUSSTIEG = [['📱', 'Nachricht mit Codewort an meine Familie'], ['🕐', '„Ich muss los, ich werde abgeholt.“'], ['🧍', 'eine Freundin mitnehmen, die auch Nein sagt'], ['🚶', 'einfach gehen'], ['🙋', 'eine erwachsene Person fragen'], ['🔄', 'etwas anderes vorschlagen']];
const SZENEN = ['„Alle gehen nach der Schule in den Park rauchen. Kommst du mit?“', '„Wir schicken das peinliche Foto von Lina in den Gruppenchat. Mach mit!“', '„Wir lassen Tom heute beim Fußball nicht mitspielen.“',
  '„Komm, wir klingeln überall und rennen weg.“', '„Alle schreiben in der Umfrage, dass der Neue komisch ist.“', '„Wir nehmen im Laden heimlich einen Kaugummi mit. Traust du dich?“'];
const VB_ROLLEN = [['😤', 'Gruppe', 'drängt mit Druck-Sätzen, fair und ohne Anfassen'], ['🧍', 'Ich', 'entscheidet und sagt Ja oder Nein'], ['🤝', 'Verbündeter', 'nur in Runde B: sagt als Erster „Ich mach da nicht mit.“'], ['👀', 'Beobachter', 'bei vier oder fünf: achtet auf Stimme und Haltung']];

const MENUE = [['👋', 'Winken'], ['🤜', 'Faust'], ['✋', 'High five'], ['🤝', 'Hand geben'], ['🙇', 'Verbeugung'], ['🕺', 'kleiner Tanz']];
const SIGNALE = [['Sie sagt klar: „Ja, gern!“', 'J'], ['Er sagt: „Ich weiß nicht …“', 'N'], ['Sie sagt nichts und schaut weg.', 'S'], ['Er sagt: „Ja, aber nicht vor allen.“', 'J', 'Ja, aber nur ohne Publikum'],
  ['Sie sagt: „Okay … wenn du unbedingt willst.“', 'S', 'oder nachfragen: ein Ja aus Druck ist kein Ja'], ['Er nickt, lächelt und sagt: „Klar!“', 'J'], ['Sie hat letzte Woche Ja gesagt. Heute schaut sie unsicher.', 'N', 'ein Ja gilt nicht für immer'], ['Er sagt Ja, nachdem er dreimal gedrängt wurde.', 'S']];
const SPASS = [['Ihr rauft zum Spaß, und beide lachen.', 'S'], ['Einer ruft „Stopp!“, der andere macht weiter.', 'K'], ['Ihr rauft. Einer lacht, sagt aber leise „Hör auf“.', 'K', 'Stopp zählt, auch mit Lachen'],
  ['Ein Spitzname, den die Person selbst mag.', 'S'], ['Ein Spitzname: Die Person lacht mit, wird aber rot.', 'D', 'fragen'], ['Ein Witz über jemanden, der nicht dabei ist.', 'D', 'Würde die Person mitlachen?'],
  ['Ein lustiges Video, das du selbst von dir gepostet hast.', 'S'], ['Ein Video von jemand anderem. Alle lachen, auch die Person. Es wird weitergeschickt.', 'D', 'Hat die Person Ja zum Weiterschicken gesagt?']];
const MERKEN = [['😄', 'lacht ehrlich mit'], ['✋', 'sagt Stopp'], ['😳', 'wird rot'], ['🚶', 'geht weg'], ['🤐', 'wird still'], ['😬', 'lacht nur kurz und gezwungen']];
const KLAEREN = [['Dein Sitznachbar hat seine Hausaufgaben vergessen.', 'S'], ['Jemand wird jeden Tag in der Pause geschubst.', 'H'], ['Zwei Freunde streiten laut, vertragen sich aber gleich wieder.', 'S'],
  ['Im Chat wird ein Foto verschickt, das eine Mitschülerin bloßstellt.', 'H'], ['Dein bester Freund erzählt dir, dass er sich selbst verletzt. Du sollst es niemandem sagen.', 'H'], ['Jemand schreibt bei dir ab.', 'S'],
  ['Ein Erwachsener schreibt einem Mitschüler komische Nachrichten und will sich heimlich treffen.', 'H'], ['Eine Freundin sagt, dass sie nicht mehr leben will.', 'H']];

const BLASE_TEXT = ['Stell dich bequem hin. Die Füße stehen fest auf dem Boden. Du hast um dich herum genug Platz …',
  'Atme ruhig ein … und langsam aus. Spür, wie du stehst …',
  'Jetzt streckst du die Arme zur Seite aus und drehst dich langsam einmal im Kreis. So weit reicht deine Blase …',
  'Lass die Arme sinken. Stell dir die Blase um dich herum vor. Vielleicht hat sie eine Farbe …',
  'Das ist dein Raum. Du bestimmst, wer hineindarf. Bei manchen Menschen ist die Blase groß, bei anderen klein. Beides ist in Ordnung …',
  'Jetzt gehst du langsam durch den Raum. Du achtest darauf, die Blasen der anderen nicht zu berühren. Wenn du jemandem nahekommst: kurz nicken, dann weiter …',
  'Bleib wieder stehen. Atme noch einmal tief aus. Deine Blase bleibt bei dir, auch wenn du sie nicht siehst.'];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const GRENZ_CSS = `
table.mass { width: 100%; border-collapse: collapse; flex: none; }
table.mass th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; padding: 1mm; text-align: center; }
table.mass td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; text-align: center; font-size: 10.5pt; }
table.mass td.r { text-align: left; } table.mass td.r b { color: var(--k); }
table.mass td i { display: inline-block; width: 16mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
table.mass td .e { font-family: 'Noto Color Emoji'; font-size: 13pt; }
.zonen { height: 30mm; flex: none; }
.zonen svg { width: 100%; height: 100%; }
table.wer { width: 100%; border-collapse: collapse; flex: none; }
table.wer th { font: 700 8.5pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.wer th .e { display: block; font-family: 'Noto Color Emoji'; font-size: 14pt; }
table.wer td { border-top: 0.3mm solid var(--linie); padding: 1.9mm 1.5mm; font-size: 10.5pt; font-weight: 700; }
table.wer td.e { width: 8mm; font-family: 'Noto Color Emoji'; font-size: 13pt; } table.wer td.c { width: 22mm; text-align: center; }
table.wer td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.ampel { width: 100%; border-collapse: collapse; flex: none; }
table.ampel th { font: 700 8pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; font-family: 'Noto Color Emoji'; }
table.ampel td { border-top: 0.3mm solid var(--linie); padding: 1.7mm 1.5mm; font-size: 10.3pt; }
table.ampel td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.ampel td.c { width: 13mm; text-align: center; } table.ampel td.c i { display: inline-block; width: 6mm; height: 6mm; border-radius: 50%; border: 0.7mm solid; }
.plan { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 2.6mm 4mm; display: grid; gap: 1.6mm; flex: none; }
.plan h3 { font-size: 12.5pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.rechte { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6mm 3mm; flex: none; }
.rechte span { display: flex; gap: 2mm; align-items: center; background: var(--kz); border-radius: 3mm; padding: 1.8mm 3mm; font-weight: 700; font-size: 10pt; color: var(--k); }
.rechte .e { font-family: 'Noto Color Emoji'; font-size: 13pt; }
.arten4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.arten4 > div { border-radius: 3.5mm; padding: 2.4mm 2mm; display: grid; justify-items: center; text-align: center; gap: 1mm; background: var(--kz); align-content: start; }
.arten4 .e { font-family: 'Noto Color Emoji'; font-size: 20pt; } .arten4 b { font-size: 10pt; }
.arten4 .st { display: grid; grid-template-columns: auto auto; gap: .8mm 1.5mm; font-size: 8.4pt; color: var(--leise); align-items: center; text-align: left; }
.arten4 .st i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1mm; display: inline-block; }
.werkzeuge { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.werkzeuge > div { border: 0.45mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; grid-template-columns: 9mm 1fr 6mm; gap: 2mm; align-items: center; }
.werkzeuge .e { font-family: 'Noto Color Emoji'; font-size: 18pt; } .werkzeuge b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; } .werkzeuge span.bsp { font-size: 9.5pt; font-style: italic; }
.werkzeuge i { width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.st { width: 100%; border-collapse: collapse; flex: none; }
table.st th { font: 700 8pt 'Bricolage'; color: var(--k); text-transform: uppercase; padding: 0 1mm 1mm; text-align: center; }
table.st td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; font-size: 10.2pt; vertical-align: middle; }
table.st td.b { width: 9mm; font: 700 13pt 'Bricolage'; color: var(--k); text-align: center; }
table.st td.w { width: 60mm; white-space: nowrap; } table.st td.w .e { font-family: 'Noto Color Emoji'; font-size: 11.5pt; letter-spacing: .6mm; }
table.st td.ok { width: 18mm; text-align: center; } table.st td.ok i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.beob { border: 0.5mm solid var(--k); border-radius: 3.5mm; padding: 2.4mm 4mm; display: grid; gap: 1mm; flex: none; }
.beob h3 { font-size: 11.5pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.beob .reihen { display: grid; grid-template-columns: 1fr repeat(4, 11mm); align-items: center; font-size: 10pt; }
.beob .reihen > span { border-bottom: 0.3mm solid var(--linie); padding: 1.1mm 0; }
.beob .reihen .k { text-align: center; font: 700 9pt 'Bricolage'; color: var(--k); }
.beob .reihen i { display: block; margin: 0 auto; width: 4.8mm; height: 4.8mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.pkt { width: 100%; border-collapse: collapse; flex: none; }
table.pkt th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; padding: 0 1mm 1mm; text-align: center; }
table.pkt td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; text-align: center; font-size: 10.5pt; }
table.pkt td.r { text-align: left; font-weight: 700; }
table.pkt td i { display: inline-block; width: 22mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; }
.ping { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.vb-rollen { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; flex: none; }
.vb-rollen > div { border-radius: 3.5mm; padding: 2mm; display: grid; justify-items: center; text-align: center; gap: .4mm; background: var(--kz); align-content: start; }
.vb-rollen .e { font-family: 'Noto Color Emoji'; font-size: 16pt; } .vb-rollen b { font: 700 10.5pt 'Bricolage'; color: var(--k); } .vb-rollen span:last-child { font-size: 8.4pt; line-height: 1.2; }
.schwer { display: grid; grid-template-columns: 1fr; gap: 0; flex: none; }
.schwer > div { display: grid; grid-template-columns: 52mm repeat(5, 1fr); align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.6mm 0; font-size: 10.5pt; font-weight: 700; }
.schwer > div.kopf { font: 700 8pt 'Bricolage'; color: var(--leise); text-transform: uppercase; letter-spacing: .04em; border-bottom: 0.45mm solid var(--k); text-align: center; }
.schwer > div.kopf span:first-child { text-align: left; }
.schwer i { justify-self: center; width: 7.5mm; height: 7.5mm; border-radius: 50%; border: 0.45mm solid var(--k); display: grid; place-items: center; font: 700 9pt 'Bricolage'; font-style: normal; color: var(--leise); }
.menue { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.menue > div { border-radius: 3.5mm; padding: 2.2mm 1mm; display: grid; justify-items: center; gap: .6mm; background: var(--kz); font-weight: 700; font-size: 10pt; }
.menue .e { font-family: 'Noto Color Emoji'; font-size: 20pt; }
table.jn { width: 100%; border-collapse: collapse; flex: none; }
table.jn th { font: 700 8.5pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; }
table.jn td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.3pt; }
table.jn td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.jn td.c { width: 22mm; text-align: center; } table.jn td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; }
.hilfe-mini { border: 0.5mm dashed var(--k); border-radius: 3mm; background: #fff; padding: 2.5mm 3mm; display: grid; gap: 1mm; font-size: 8.5pt; transform: rotate(-2deg); }
.hilfe-mini b { font: 700 10pt 'Bricolage'; color: var(--k); }
`;

// ---------------------------------------------------------------- Grafiken
function zonenSvg() {
  const z = [[0, 34, '#d4446c', 'ganz nah', 'bis 45 cm', 'Familie, beste Freunde'], [34, 74, '#e08a0b', 'persönlich', 'bis 1,2 m', 'Freunde'], [74, 120, '#0e8a73', 'sozial', 'bis 3,5 m', 'Bekannte, Lehrer'], [120, 176, '#2f7fbf', 'öffentlich', 'mehr als 3,5 m', 'Fremde']];
  let s = `<svg viewBox="0 0 200 34">`;
  z.forEach(([a, b, f, t, m, w]) => (s += `<rect x="${20 + a}" y="4" width="${b - a}" height="16" fill="${f}" fill-opacity=".18" stroke="${f}" stroke-width="0.6"/><text x="${20 + (a + b) / 2}" y="11" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4.2" fill="${f}">${t}</text><text x="${20 + (a + b) / 2}" y="17" text-anchor="middle" font-family="Atkinson" font-size="3.4" fill="#1b2233">${m}</text><text x="${20 + (a + b) / 2}" y="27" text-anchor="middle" font-family="Atkinson" font-size="3.4" fill="#5b6474">${w}</text>`));
  s += `<circle cx="12" cy="12" r="6" fill="#1f2b4d"/><text x="12" y="13.6" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="4" fill="#fff">ICH</text>`;
  return s + '</svg>';
}
// Punktebild: n Punkte, feste Zufallsfolge (Saat), ohne Überlappung
function punkteSvg(saat, n, farbe, r) {
  let a = saat >>> 0;
  const zufall = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const B = 180, H = 220, pkt = [];
  let versuche = 0;
  while (pkt.length < n && versuche < 200000) {
    versuche++;
    const x = r + 4 + zufall() * (B - 2 * r - 8), y = r + 4 + zufall() * (H - 2 * r - 8);
    if (pkt.every(([px, py]) => (px - x) ** 2 + (py - y) ** 2 > (2.6 * r) ** 2)) pkt.push([x, y]);
  }
  if (pkt.length < n) throw new Error('Punktebild: zu wenig Platz');
  return `<svg viewBox="0 0 ${B} ${H}" style="width:${B}mm;height:${H}mm">${pkt.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${farbe}"/>`).join('')}</svg>`;
}


// ---------------------------------------------------------------- Schülerheft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Grenzen spüren, klar Nein sagen, bei sich bleiben und die Grenzen der anderen achten', [['u-amira', 80], ['u-tom', 82], ['u-lio', 60], ['u-jana', 80], ['u-yusuf', 82], ['u-lea', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Jeder Mensch hat eine unsichtbare Grenze um sich herum, wie eine Blase. Wie groß sie ist, hängt davon ab, wer dir nahekommt und wie. In diesem Kapitel misst du deine Blase in einem Experiment, findest heraus, wer was darf, lernst, auf dein Bauchgefühl zu hören, und machst deinen Stopp-Plan.', [
    ['1.1', 'Das Stopp-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
    ['1.2', 'Wer darf was?', meta(['uhr', '15 Min'], ['allein', 'allein'])],
    ['1.3', 'Die Bauchgefühl-Ampel', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['1.4', 'Meine Blase und mein Stopp-Plan', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['allein', 'allein'])],
  ], 'Wie viel Nähe ist für mich okay?', 'k1-kopf'));

  s.push(seite(1, `${merk('stopp')}
    ${ueb('1.1', 'Das Stopp-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    ${aktion('raum', 'So geht es', ['Ihr seid zu dritt: Eine Person steht still, eine geht, eine misst. Ihr steht euch in etwa fünf Metern Abstand gegenüber.', 'Wer geht, kommt langsam auf dich zu. Sobald es dir unangenehm wird, sagst du laut: <b>„Stopp!“</b>', 'Wer misst, zählt den Abstand in Fußlängen. Nach drei Runden tauscht ihr, bis jeder einmal stand.'])}
    ${vorhersage('In welcher Runde sagst du am frühesten Stopp?', ['Runde 1', 'Runde 2', 'Runde 3'])}
    <table class="mass"><thead><tr><th></th><th style="text-align:left">So kommt die Person</th><th>Abstand in Fußlängen</th></tr></thead><tbody>
      ${STOPP_RUNDEN.map(([e, r, t]) => `<tr><td class="r"><span class="e">${e}</span> <b>${r}</b></td><td class="r">${t}</td><td><i></i></td></tr>`).join('')}
    </tbody></table>
    ${regel('Bei „Stopp!“ bleibt die Person sofort stehen. Immer. Auch wenn es nur ein Spiel ist.')}
    ${teil('!', 'Die vier Zonen um dich herum')}
    <div class="zonen">${zonenSvg()}</div>
    ${wissen('Fast alle sagen bei einer fremden Person früher Stopp als bei einer vertrauten. Wie groß deine Blase ist, darfst du selbst bestimmen. Sie kann an jedem Tag anders sein, und wie nah normal ist, ist auch von Land zu Land verschieden.')}
    ${teil('!', 'Und im Alltag? Wo kommt dir oft jemand zu nah? Kreuz an.')}
    ${tickliste(ALLTAG_NAH, 3)}
  `));

  s.push(seite(1, `${merk('wer')}
    ${ueb('1.2', 'Wer darf was?', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Kreuz an, wer was bei dir darf. Es gibt kein Richtig oder Falsch: Das bestimmst du.</p>
    <table class="wer"><thead><tr><th></th><th></th>${KREISE.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${WER_DARF.map(([e, t]) => `<tr><td class="e">${e}</td><td>${t}</td>${KREISE.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${aktion('paar', 'Wer will, vergleicht zu zweit', 'Zeigt euch eure Tabellen nur, wenn ihr wollt. Wo seid ihr verschieden? Was für dich okay ist, muss für den anderen nicht okay sein.')}
    ${ankreuzen('Bei wie vielen Zeilen wart ihr verschieden?', ['0–2', '3–5', 'mehr als 5'])}
    ${wissen('Auch Menschen aus der Familie oder enge Freunde dürfen nicht alles. Du darfst zu einer Umarmung Nein sagen, auch bei der Oma. Und du darfst deine Meinung ändern: Gestern okay heißt nicht heute okay.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k1-nah', 46), 'Umarmen? Bei meiner Mama ja. Beim Trainer lieber nicht.', 22)}</div>
  `));

  s.push(seite(1, `${merk('ampel')}
    ${ueb('1.3', 'Die Bauchgefühl-Ampel', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Dein Bauch merkt oft zuerst, wenn etwas nicht stimmt. Eine Person liest eine Situation vor. Auf „3, 2, 1“ halten alle gleichzeitig eine Ampelkarte hoch: <b style="color:#0e8a73">grün</b> = okay, <b style="color:#b98500">gelb</b> = komisches Gefühl, <b style="color:#d4446c">rot</b> = Stopp! ${mat(M.ampel)}</p>
    <table class="ampel"><thead><tr><th></th><th></th><th>🟢</th><th>🟡</th><th>🔴</th></tr></thead><tbody>
      ${BAUCH.map((t, i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c"><i style="border-color:#0e8a73"></i></td><td class="c"><i style="border-color:#e0a400"></i></td><td class="c"><i style="border-color:#d4446c"></i></td></tr>`).join('')}
    </tbody></table>
    ${ankreuzen('Wie oft hatten alle dieselbe Farbe?', ['0–2 Mal', '3–5 Mal', 'öfter'])}
    ${teil('!', 'Wo spürst du ein „Gelb“ oder „Rot“ im Körper? Kreuz an.')}
    ${tickliste(KOERPER, 3)}
    ${wissen('Ein komisches Gefühl ist ein Warnsignal, auch wenn du nicht erklären kannst, warum. Du musst es nicht begründen. Gelb heißt: vorsichtig sein. Rot heißt: Stopp sagen, weggehen, Hilfe holen.')}
    ${teil('?', 'Dieselbe Umarmung, andere Person: Wie ist es bei dir? Kreuz an.')}
    ${matrix(['🟢', '🟡', '🔴'], ['beste Freundin, bester Freund', 'jemand aus der Klasse', 'ein Bekannter deiner Eltern'])}
  `));

  s.push(seite(1, `${merk('blase')}
    ${ueb('1.4', 'Meine Blase und mein Stopp-Plan', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['allein', 'allein']))}
    <div class="zwei" style="grid-template-columns:1fr 46mm;align-items:center">
      ${aktion('herz', 'Meine Blase spüren', ['Alle stehen im Raum verteilt. Deine Lehrerin oder dein Lehrer liest langsam eine kurze Anleitung vor.', 'Du streckst die Arme aus und drehst dich einmal im Kreis. So groß ist deine Blase.', 'Dann gehst du langsam durch den Raum, ohne die Blasen der anderen zu berühren.'])}
      ${peep('k1-blase', 58)}
    </div>
    ${teil('!', 'Meine Rechte. Sie gelten für alle, auch für dich.')}
    <div class="rechte">${RECHTE.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="plan"><h3>${ic('schloss')} Mein Stopp-Plan</h3>
      <p>Wenn mir jemand zu nahe kommt, dann … Kreuz an, was du machen willst.</p>
      ${tickliste(STOPP_PLAN, 3)}
      <div class="satz"><b style="color:var(--k)">Mein Stopp-Satz:</b><span class="l"></span></div></div>
    <div style="flex:1"></div>
    ${check(['Ich spüre, wann mir jemand zu nahe kommt.', 'Ich weiß, dass ich bestimme, wer was darf.', 'Ich habe einen Stopp-Plan.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Nein sagen ist manchmal schwer, besonders bei Freunden. Man will niemanden enttäuschen und nicht als Spielverderber dastehen. Dabei ist ein klares Nein ein Zeichen von Stärke. In diesem Kapitel testest du, bei welchem Nein andere wirklich aufhören, lernst sechs Nein-Werkzeuge und übst sie an Stationen.', [
    ['2.1', 'Das Ja-Nein-Duell', meta(['uhr', '10 Min'], ['paar', 'zu zweit'])],
    ['2.2', 'Der Nachfrage-Test', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['2.3', 'Sechs Nein-Werkzeuge', meta(['uhr', '15 Min'], ['allein', 'allein'])],
    ['2.4', 'Die Nein-Stationen', meta(['uhr', '40 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
  ], 'Wie sage ich Nein, ohne Streit?', 'k2-kopf'));

  s.push(seite(2, `${merk('nachfrage')}
    ${ueb('2.1', 'Das Ja-Nein-Duell', meta(['uhr', '10 Min'], ['paar', 'zu zweit']))}
    ${aktion('paar', 'So geht es', ['Ihr steht euch gegenüber. Eine Person darf nur „Ja!“ sagen, die andere nur „Nein!“. Zu dritt schaut eine Person zu und tauscht dann ein.', 'Versucht, euch zu überzeugen, nur mit diesem einen Wort: laut, leise, bittend, streng, lustig.', 'Nach einer Minute tauscht ihr.'])}
    ${ankreuzen('Was war schwerer?', ['Ja sagen', 'Nein sagen', 'gleich'])}
    ${ueb('2.2', 'Der Nachfrage-Test', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Bei welchem Nein hört der andere wirklich auf? Das testet ihr. Die Frage ist immer dieselbe: <b>„Kommst du mit, die letzte Stunde schwänzen?“</b> ${mat(M.arten)}</p>
    ${vorhersage('Bei welchem Nein fragt man am wenigsten nach?', NEIN_ARTEN.map(([, t]) => t))}
    ${aktion('karten', 'So geht es', ['Wer Nein sagt, zieht geheim eine Nein-Karte. Die Person daneben stellt die Frage.', 'Antwort: „Nein, ich komme nicht mit.“ Genau so, wie es auf der Karte steht.', 'Wer gefragt hat, kreuzt ehrlich an: Würde ich nochmal fragen? Und rät die Karte.', 'Reihum, bis jede Karte zweimal dran war. Eure Lehrerin oder euer Lehrer spielt mit.'])}
    <div class="arten4">${NEIN_ARTEN.map(([e, t]) => `<div><span class="e">${e}</span><b>${t}</b><span class="st"><i></i>nochmal fragen<i></i>aufhören<i></i>nochmal fragen<i></i>aufhören</span></div>`).join('')}</div>
    ${wissen('Ein Nein wirkt vor allem durch Körper und Stimme. Am wenigsten nachgefragt wird meist bei einem ruhigen, festen Nein. War es bei euch auch so? Trotzdem gilt: Auch ein leises Nein ist ein Nein. Wer es hört, hört auf.')}
  `));

  s.push(seite(2, `${merk('werkzeuge')}
    ${ueb('2.3', 'Sechs Nein-Werkzeuge', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Es gibt viele Arten, Nein zu sagen. Lies die sechs Werkzeuge. Kreuz die zwei an, die am besten zu dir passen. ${mat(M.werkzeuge)}</p>
    <div class="werkzeuge">${NEIN_WERKZEUGE.map(([e, t, b]) => `<div><span class="e">${e}</span><span><b>${t}</b><span class="bsp">${esc(b)}</span></span><i></i></div>`).join('')}</div>
    ${teil('!', 'So sieht ein starkes Nein aus. Kreuz an, was du schon kannst.')}
    ${tickliste(STARKES_NEIN, 3)}
    ${wissen('Du schuldest niemandem eine lange Erklärung. Ein Grund kann helfen, ist aber nicht nötig. Und wenn jemand nach deinem Nein weiterdrängt, ist er derjenige, der eine Grenze überschreitet, nicht du.')}
    ${fall('Deine beste Freundin will deine Hausaufgaben abschreiben. Sie hatte zu Hause eine schlimme Woche.', 'Hilfst du ihr so, oder sagst du Nein?', ['Ja, dieses Mal.', 'Nein, aber ich helfe anders.', 'Nein.'])}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k2-druck', 46), 'Komm schon, nur ganz kurz!', 22)}
      ${sprecher(peep('k2-nein', 46), 'Nein. Ich mache das nicht.', 22)}
    </div>
  `));

  s.push(seite(2, `${merk('stationen')}
    ${ueb('2.4', 'Die Nein-Stationen', meta(['uhr', '40 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">An vier Stationen hängt je eine Situation. Ihr geht zu dritt von Station zu Station. Eine Person drängt, eine sagt Nein, eine beobachtet. Dann tauscht ihr. Probiert an jeder Station ein anderes Werkzeug aus. ${mat(M.stationen, M.werkzeuge)}</p>
    <table class="st"><thead><tr><th></th><th style="text-align:left">Situation</th><th>Mein Werkzeug: kreis ein</th><th>hat geklappt</th></tr></thead><tbody>
      ${NEIN_STATIONEN.map(([b, e, t]) => `<tr><td class="b">${b}</td><td><span style="font-size:12pt;font-family:'Noto Color Emoji'">${e}</span> ${esc(t)}</td><td class="w"><span class="e">${NEIN_WERKZEUGE.map(([x]) => x).join(' ')}</span></td><td class="ok"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${regel('Wer drängt, spielt eine Rolle und bleibt fair: nicht anfassen, nicht beleidigen. Nach drei Versuchen gibt er auf.')}
    <div class="beob"><h3>${ic('auge')} Beobachter-Liste: Das Nein hatte …</h3>
      <div class="reihen"><span></span>${['A', 'B', 'C', 'D'].map((x) => `<span class="k">${x}</span>`).join('')}${BEOB_NEIN.map((t) => `<span>${esc(t)}</span>${'<span><i></i></span>'.repeat(4)}`).join('')}</div></div>
    ${ankreuzen('Wie fühlt sich Nein sagen jetzt an?', ['leichter', 'gleich', 'noch schwer'])}
    <div style="flex:1"></div>
    ${check(['Ich kann ruhig und fest Nein sagen.', 'Ich kenne mindestens zwei Nein-Werkzeuge.', 'Ich weiß, dass ich mein Nein nicht erklären muss.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'In einer Gruppe will jeder dazugehören. Darum macht man manchmal Dinge, die man allein nie tun würde. Das nennt man Gruppendruck. In diesem Kapitel testest du in einem Experiment, wie stark andere an dir ziehen, lernst Druck-Sätze zu kontern, machst deinen Ausstiegs-Plan und erlebst, wie viel ein Verbündeter ausmacht.', [
    ['3.1', 'Das Punkte-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['3.2', 'Druck-Sätze kontern', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['3.3', 'Mein Ausstiegs-Plan', meta(['uhr', '15 Min'], ['allein', 'allein'])],
    ['3.4', 'Der Verbündete', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Szene'])],
  ], 'Was mache ich, wenn alle anderen etwas anderes wollen?', 'k3-kopf'));

  s.push(seite(3, `${merk('punkte')}
    ${ueb('3.1', 'Das Punkte-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Wie viele Punkte sind auf dem Bild? Eure Lehrerin oder euer Lehrer zeigt zwei Bilder, jedes nur <b>5 Sekunden</b>. Zählen geht nicht, ihr müsst schätzen. ${mat(M.bildA, M.bildB)}</p>
    ${aktion('auge', 'So geht es', ['<b>Bild A:</b> Jeder schätzt still und schreibt seine Zahl geheim auf. Dann lest ihr alle Zahlen vor.', '<b>Bild B:</b> Diesmal sagt jeder seine Zahl laut, einer nach dem anderen. Erst danach schreibst du sie auf.', 'Tragt die höchste und die niedrigste Zahl der Gruppe ein.'])}
    ${vorhersage('Bei Bild B liegen unsere Zahlen …', ['weiter auseinander', 'gleich weit', 'näher zusammen'])}
    <table class="pkt"><thead><tr><th></th><th>Bild A · still</th><th>Bild B · laut</th></tr></thead><tbody>
      ${['Meine Zahl', 'Höchste Zahl der Gruppe', 'Niedrigste Zahl der Gruppe'].map((t) => `<tr><td class="r">${t}</td><td><i></i></td><td><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="punkte" style="display:flex;gap:6mm;align-items:center;flex-wrap:wrap;background:var(--kz);border-radius:3.5mm;padding:2.5mm 4mm;flex:none">${feld('Auflösung: Beide Bilder haben', 'Punkte.', 16)}</div>
    ${ankreuzen('Meine Zahl bei Bild B ging in Richtung der ersten Zahl, die laut gesagt wurde:', ['ja', 'nein', 'weiß nicht'])}
    ${wissen('Wenn wir unsicher sind, orientieren wir uns an anderen, oft ohne es zu merken. Der Forscher Solomon Asch hat das 1951 gezeigt: Viele sagten bei einer leichten Aufgabe mindestens einmal eine falsche Antwort nach, nur weil die Gruppe es tat. Aber: Sobald <b>eine</b> Person widersprach, blieben fast alle bei ihrer Meinung.')}
    ${teil('!', 'Du weißt jetzt: Andere ziehen an deiner Zahl. Wo ziehen andere im echten Leben an dir? Kreuz an. Nur für dich.')}
    ${tickliste(ZIEHEN, 3)}
  `));

  s.push(seite(3, `${merk('konter')}
    ${ueb('3.2', 'Druck-Sätze kontern', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Diese Sätze hört man, wenn jemand Druck macht. Verbinde jeden Druck-Satz mit einer Antwort, die passt. Es gibt mehr als eine Lösung.</p>
    <div class="verbinden">
      <div class="vb-spalte stopp"><span class="vb-kopf">😤 Druck-Satz</span>${DRUCK_SAETZE.map((t) => `<span class="vb">„${esc(t)}“<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf">💪 Konter</span>${KONTER.map((t) => `<span class="vb"><i></i>„${esc(t)}“</span>`).join('')}</div>
    </div>
    <div class="ping">
      ${aktion('karten', `Konter-Ping-Pong ${mat(M.druck)}`, ['Eine Person zieht eine Druck-Karte und liest sie vor.', 'Die andere kontert in drei Sekunden: mit einer Konter-Karte oder einem eigenen Satz.', 'Zu dritt zählt die dritte Person: Wie viele Konter in einer Minute?'])}
      <div class="box" style="align-content:start">${feld('Runde 1:', 'Konter', 14)}${feld('Runde 2:', 'Konter', 14)}<p class="klein">Ein Konter zählt, wenn er ruhig, kurz und ohne Beleidigung ist.</p></div>
    </div>
    <div class="satz"><b style="color:var(--k)">Mein bester Konter:</b><span class="l"></span></div>
    ${wissen('Druck-Sätze wollen, dass du dich schlecht fühlst: feige, uncool, kein richtiger Freund. Wer das durchschaut, kann ruhig bleiben. Ein kurzer, fester Satz reicht. Dann das Thema wechseln oder gehen.')}
  `));

  s.push(seite(3, `${merk('ausstieg')}
    ${ueb('3.3', 'Mein Ausstiegs-Plan', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Manchmal ist es leichter, eine Situation zu verlassen, als zu diskutieren. Dafür hilft ein Plan, den du schon vorher hast. Kreuz an, was zu dir passt.</p>
    ${tickliste(AUSSTIEG, 2)}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('schloss')} Mein geheimes Codewort</p><p>Mach mit deiner Familie ein Codewort aus. Wenn du es per Nachricht schickst, wissen sie: Ruf mich sofort an und hol mich ab, ohne Fragen. Schreib es nur auf, wenn du willst.</p><div class="satz"><span class="e">🔐</span><span class="l"></span></div></div>
    ${teil('?', 'Mein Plan in drei Zeilen')}
    ${satzzeile('Mein erster Satz:')}
    ${satzzeile('So komme ich nach Hause:')}
    ${satzzeile('Diese Person rufe ich an:')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k3-gruppe', 46), 'Bleib doch noch, alle bleiben!', 22)}
      ${sprecher(peep('k3-mutig', 46), 'Sorry, ich werde gleich abgeholt. Bis morgen!', 22)}
    </div>
    ${wissen('Ein Ausstieg ist kein Weglaufen, sondern klug. Du musst nicht gewinnen. Es reicht, wenn du nicht mitmachst.')}
  `));

  s.push(seite(3, `${merk('verbuendet')}
    ${ueb('3.4', 'Der Verbündete', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Szene']))}
    <p class="lead">Asch hat gezeigt: Schon <b>eine</b> Person, die widerspricht, macht es viel leichter, bei sich zu bleiben. Stimmt das? Spielt es nach. Jede Szene zweimal: <b>Runde A</b> allein, <b>Runde B</b> mit einem Verbündeten. ${mat(M.szenen)}</p>
    <div class="vb-rollen">${VB_ROLLEN.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    ${aktion('raum', 'So geht es', ['Zieht eine Szenen-Karte und verteilt die Rollen. Eure Lehrerin oder euer Lehrer kann die Gruppe spielen.', 'Runde A: Die Gruppe drängt. „Ich“ entscheidet allein.', 'Runde B: Dieselbe Szene. Diesmal sagt der Verbündete zuerst: „Ich mach da nicht mit.“', 'Nach jeder Runde kreuzt „Ich“ unten an, wie schwer das Nein war. Dann wechseln die Rollen.'])}
    <div class="schwer"><div class="kopf"><span>Wie schwer war Nein?</span><span>leicht</span><span></span><span></span><span></span><span>sehr schwer</span></div>
      ${['Runde A · allein', 'Runde B · mit Verbündetem'].map((t) => `<div><span>${t}</span>${[1, 2, 3, 4, 5].map((n) => `<i>${n}</i>`).join('')}</div>`).join('')}</div>
    <div class="plan" style="--k:${KAP[3].f}"><h3>🤝 Mein Verbündeten-Plan</h3>
      <div class="satz"><span>Wer könnte mein Verbündeter sein? (Anfangsbuchstaben reichen)</span><span class="l"></span></div>
      <div class="satz"><span>Für wen kann ich der Verbündete sein?</span><span class="l"></span></div></div>
    <div style="flex:1"></div>
    ${check(['Ich weiß, wie stark andere an mir ziehen können.', 'Ich kann einen Druck-Satz kontern.', 'Ich habe einen Ausstiegs-Plan und einen Verbündeten.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Grenzen gelten in beide Richtungen: Du hast welche, und die anderen auch. Man sieht sie nicht immer, darum ist eine Frage wichtig: „Ist das okay für dich?“ In diesem Kapitel übst du zu fragen, lernst, welche Signale Ja, Stopp oder „Frag nach!“ bedeuten, findest heraus, wann Spaß kein Spaß mehr ist, und wann Hilfe holen wichtig ist.', [
    ['4.1', 'Das Begrüßungs-Menü', meta(['uhr', '10 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe'])],
    ['4.2', 'Ja, Stopp oder nachfragen?', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['4.3', 'Wann ist Spaß kein Spaß mehr?', meta(['uhr', '25 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe'])],
    ['4.4', 'Selbst klären oder Hilfe holen?', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'])],
  ], 'Wie merke ich, was für andere okay ist?', 'k4-kopf'));

  s.push(seite(4, `${merk('menue')}
    ${ueb('4.1', 'Das Begrüßungs-Menü', meta(['uhr', '10 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">Alle gehen durch den Raum, auch eure Lehrerin oder euer Lehrer. Wenn du jemandem begegnest, fragst du: <b>„Wie möchtest du begrüßt werden?“</b> Die andere Person zeigt auf ein Bild, und genau so begrüßt ihr euch. Jeder begrüßt jeden zweimal, jedes Mal mit neuer Frage.</p>
    <div class="menue">${MENUE.map(([e, t]) => `<div><span class="e">${e}</span>${t}</div>`).join('')}</div>
    ${ueb('4.2', 'Ja, Stopp oder nachfragen?', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p>Ob eine Umarmung, ein Foto, ein Kuss: Okay ist es nur, wenn die andere Person klar Ja sagt. Was bedeuten diese Signale? Kreuzt zu zweit an. Nicht alles ist eindeutig.</p>
    <table class="jn"><thead><tr><th></th><th></th><th style="color:#0e8a73">✅ heißt Ja</th><th style="color:#a35f00">❓ nachfragen</th><th style="color:#d4446c">🛑 heißt Stopp</th></tr></thead><tbody>
      ${SIGNALE.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#a35f00"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Schweigen, Zögern, „Vielleicht“ oder ein Ja nach Drängen sind <b>kein</b> Ja. Ein Ja darf jederzeit zurückgenommen werden, und ein Ja von gestern gilt nicht automatisch heute. Im Zweifel: fragen, und ein Nein ohne Beleidigtsein annehmen.')}
  `));

  s.push(seite(4, `${merk('spass')}
    ${ueb('4.3', 'Wann ist Spaß kein Spaß mehr?', meta(['uhr', '25 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">Raufen, Witze, Spitznamen, Videos: Was für den einen Spaß ist, kann für den anderen wehtun. Eine Person liest eine Situation vor. Alle gehen zu einem Schild: <b>Spaß</b>, <b>Kommt drauf an</b> oder <b>Kein Spaß mehr</b>. Wer bei „Kommt drauf an“ steht, sagt: Woran würdest du es merken? ${mat(M.spass)}</p>
    <table class="jn"><thead><tr><th></th><th></th><th style="color:#0e8a73">😄 Spaß</th><th style="color:#a35f00">🤔 kommt drauf an</th><th style="color:#d4446c">😣 kein Spaß mehr</th></tr></thead><tbody>
      ${SPASS.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#a35f00"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${teil('!', 'Woran merkst du, dass es kein Spaß mehr ist? Kreuz an.')}
    ${tickliste(MERKEN, 3)}
    ${wissen('Spaß ist nur Spaß, wenn <b>alle</b> lachen, auch die Person, um die es geht. Sobald einer Stopp sagt, rot wird, weggeht oder nicht mehr mitlacht, ist die Grenze erreicht. Dann hört man auf und fragt: „Alles okay?“')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('k4-nein', 40), 'Hör auf. Das ist nicht mehr lustig.', 18)}
      ${sprecher(peep('k4-frage', 40), 'Okay, sorry. Alles gut bei dir?', 18)}
    </div>
  `));

  s.push(seite(4, `${merk('hilfe')}
    ${ueb('4.4', 'Selbst klären oder Hilfe holen?', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Viele sagen: „Ich will nicht petzen.“ Aber Hilfe holen ist kein Petzen. Petzen will jemandem schaden. Hilfe holen schützt jemanden. Sortiert in der Gruppe und kreuzt an. Achtung, Situation 5 ist eine Zwickmühle.</p>
    <table class="jn"><thead><tr><th></th><th></th><th style="color:#2f7fbf">🤝 kann ich selbst klären</th><th style="color:#d4446c">🙋 Hilfe holen!</th></tr></thead><tbody>
      ${KLAEREN.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c" style="color:#2f7fbf"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Wenn jemand verletzt, bedroht oder bloßgestellt wird, oder wenn jemand nicht mehr leben will, holst du sofort Hilfe bei einer erwachsenen Person, der du vertraust. Ein Versprechen gilt nicht, wenn jemand in Gefahr ist. Das ist mutig, nicht verräterisch.')}
    <div class="zwei">
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} Meine Hilfe-Karte ${mat(M.hilfe)}</p><p>Schreib zwei Personen auf, denen du vertraust. Die Nummern 116 111 und 112 stehen schon drauf. Steck die Karte ein.</p></div>
      ${aktion('herz', 'Ja und Nein im Körper · 1 Min', 'Augen zu. Sag in Gedanken „Ja“ zu etwas, das du magst, dann „Nein“ zu etwas, das du nicht willst. Wo spürst du den Unterschied?')}
    </div>
    <div style="flex:1"></div>
    ${check(['Ich frage, bevor ich jemandem nahekomme.', 'Ich weiß, dass nur ein klares Ja ein Ja ist.', 'Ich weiß, wann ich Hilfe holen muss.'])}
  `));
  s.push(zwickSeite('05', seite, merk('zwick'), M.zwick));
  return s.join('\n');
}


// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.ampel-raster { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr); gap: 0; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.ampel-raster > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 4mm; display: flex; }
.ampel-raster > div > span { flex: 1; border-radius: 6mm; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2mm; color: #fff; font: 700 22pt 'Bricolage'; }
.ampel-raster .e { font-family: 'Noto Color Emoji'; font-size: 30pt; }
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 6mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .e { font-family: 'Noto Color Emoji'; font-size: 56pt; line-height: 1; }
.schild2 h1 { font-size: 40pt; }
.schild2 .buchst { font: 700 110pt/1 'Bricolage'; }
.schild2 p { font-size: 15pt; max-width: 165mm; }
.pbild { flex: 1; display: grid; place-items: center; }
.pbild > div { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 4mm; background: #fff; }
.pbild h2 { font: 700 30pt 'Bricolage'; color: var(--k); text-align: center; margin-bottom: 2mm; }
.tk-raster { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.tk-raster > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 5mm 6mm; display: flex; flex-direction: column; gap: 2mm; justify-content: center; }
.tk-raster h2 { font-size: 15pt; color: var(--k); }
.tk-raster .z { display: flex; align-items: flex-end; gap: 2mm; font-size: 10pt; white-space: nowrap; } .tk-raster .z .l { flex: 1; border-bottom: 0.4mm solid var(--linie); height: 8mm; }
.tk-raster .nr { font-size: 10.5pt; font-weight: 700; display: flex; justify-content: space-between; border-top: 0.3mm solid var(--linie); padding-top: 1mm; }
.tk-raster .nr b { color: var(--k); font-family: 'Bricolage'; font-size: 12pt; }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // M1 Ampelkarten (drei Sätze pro Seite)
  const ampel = [['#0e8a73', '🟢', 'okay'], ['#e0a400', '🟡', 'komisch'], ['#d4446c', '🔴', 'Stopp']];
  b.push(mseite(...k('ampel'), `<div class="ampel-raster">${[0, 1, 2].map(() => ampel.map(([f, e, t]) => `<div><span style="background:${f}"><span class="e">${e}</span>${t}</span></div>`).join('')).join('')}</div>`));
  // M2 Nein-Karten (zwei Sätze)
  const art = ([e, w]) => karte('Nein-Karte', vi[0], vi[1], 'Übung 2.2', { e, w: 'Nein, ' + w, s: '„Nein, ich komme nicht mit.“' });
  b.push(mraster(...k('arten'), [...NEIN_ARTEN.map(art), ...NEIN_ARTEN.map(art)], 2));
  // M3 Nein-Werkzeuge
  b.push(mraster(...k('werkzeuge'), [...NEIN_WERKZEUGE.map(([e, w, s2]) => karte('Nein-Werkzeug', vi[0], vi[1], 'Übung 2.3', { e, w, s: s2 })), ...NEIN_WERKZEUGE.map(([e, w, s2]) => karte('Nein-Werkzeug', vi[0], vi[1], 'Übung 2.3', { e, w, s: s2 }))]));
  // M4 Stationsschilder (zwei pro Seite)
  const station = ([bu, e, t]) => `<div style="background:#dcf2ec"><span class="buchst" style="color:#0b6b59">${bu}</span><span class="e">${e}</span><p>${esc(t)}</p><p style="font-size:10.5pt;color:#5b6474">Eine Person drängt, eine sagt Nein, eine beobachtet. Dann tauschen.</p></div>`;
  b.push(mseite(MI.stationen.kap, MI.stationen.code, MI.stationen.titel + ' 1/2', minfo('stationen'), `<div class="schild2">${station(NEIN_STATIONEN[0])}${station(NEIN_STATIONEN[1])}</div>`));
  b.push(mseite(MI.stationen.kap, MI.stationen.code, MI.stationen.titel + ' 2/2', minfo('stationen'), `<div class="schild2">${station(NEIN_STATIONEN[2])}${station(NEIN_STATIONEN[3])}</div>`));
  // M5, M6 Punktebilder (gleich viele Punkte, anders verteilt)
  b.push(mseite(...k('bildA'), `<div class="pbild"><div><h2>Bild A</h2>${punkteSvg(5101, PUNKTE, '#1f2b4d', 2.3)}</div></div>`));
  b.push(mseite(...k('bildB'), `<div class="pbild"><div><h2>Bild B</h2>${punkteSvg(7713, PUNKTE, '#b23157', 2.6)}</div></div>`));
  // M7 Druck- und Konter-Karten
  b.push(mraster(...k('druck'), [...DRUCK_SAETZE.map((w) => karte('Druck-Satz', ro[0], ro[1], 'Übung 3.2', { e: '😤', w: '„' + w + '“' }, 'text')), ...KONTER.map((w) => karte('Konter', gr[0], gr[1], 'Übung 3.2', { e: '💪', w: '„' + w + '“' }, 'text'))]));
  // M8 Szenen und Rollen
  b.push(mraster(...k('szenen'), [...SZENEN.map((w) => karte('Szene', or[0], or[1], 'Der Verbündete', { w }, 'text')), ...VB_ROLLEN.map(([e, w, s2]) => karte('Rolle', or[0], or[1], 'Der Verbündete', { e, w, s: s2 })), leerkarte('Szene', or[0], or[1], 'eigene Szene'), leerkarte('Szene', or[0], or[1], 'eigene Szene')]));
  // M9 drei Schilder auf einer Seite
  b.push(mseite(...k('spass'), `<div class="schild2"><div style="background:#dcf2ec"><span class="e">😄</span><h1 style="color:#0b6b59">Spaß</h1></div><div style="background:#fdf0d8"><span class="e">🤔</span><h1 style="color:#a35f00">Kommt drauf an</h1><p>Woran würdest du es merken?</p></div><div style="background:#fbe3ea"><span class="e">😣</span><h1 style="color:#b23157">Kein Spaß mehr</h1></div></div>`));
  // M10 Hilfe-Karten (8)
  const hk = `<div><h2>🙋 Meine Hilfe-Karte</h2><span class="z"><span>Diese Person frage ich:</span><span class="l"></span></span><span class="z"><span>Und diese:</span><span class="l"></span></span><span class="z"><span>SePAS an meiner Schule:</span><span class="l"></span></span><span class="nr"><span>Kinder- und Jugendtelefon</span><b>116 111</b></span><span class="nr"><span>Notruf</span><b>112</b></span></div>`;
  b.push(mseite(...k('hilfe'), `<div class="tk-raster">${hk.repeat(8)}</div>`));
  b.push(...zwickBlaetter(minfo('zwick'), MI.zwick));
  return b.join('\n');
}


// ---------------------------------------------------------------- Kleines Lehrerheft
const { lseite, lband } = lehrerRahmen({ nr: '05', thema: 'Grenzen', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
.l-loes i { color: var(--k); }
`;
const mc = (key) => mcode(M[key]);
const loes = (liste, namen) => liste.map(([, l, h], i) => `${i + 1} <i>${namen[l]}</i>${h ? ` (${esc(h)})` : ''}`).join(' · ');
function lehrerheft() {
  const p = [];
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #05 · Lehrerheft · Fassung 7</span><h1>Grenzen · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten. Gebaut für Gruppen von 3 bis 5 Jugendlichen, geht auch mit bis zu 12. Die Jugendlichen spüren und benennen eigene Grenzen, üben ein klares Nein mit Körper und Stimme, erleben sozialen Einfluss im Experiment und lernen, die Grenzen anderer zu erfragen und zu achten. Alles, was Sie drucken, steht im Material-Heft (M1, M2 …).</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Meine Grenzen spüren</b>Stopp-Experiment zu dritt · Distanzzonen · Wer darf was? · Bauchgefühl-Ampel · Meine Blase und mein Stopp-Plan</div>
      <div style="${kv(2)}"><b>2 · Nein sagen</b>Ja-Nein-Duell · Nachfrage-Test mit Nein-Karten · Sechs Nein-Werkzeuge · Nein-Stationen mit Beobachter-Liste</div>
      <div style="${kv(3)}"><b>3 · Gruppendruck</b>Punkte-Experiment · Druck-Sätze kontern und Konter-Ping-Pong · Ausstiegs-Plan mit Codewort · Der Verbündete</div>
      <div style="${kv(4)}"><b>4 · Die Grenzen der anderen</b>Begrüßungs-Menü · Ja, Stopp oder nachfragen? · Spaß, kommt drauf an, kein Spaß mehr · Selbst klären oder Hilfe holen? · Hilfe-Karte</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 4 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Das Thema berührt Erfahrungen mit Übergriffen, Mobbing oder Gewalt. Niemand muss eigene Erlebnisse erzählen. In Szenen werden Karten gespielt.', 'Wer bei bestimmten Situationen auffällig reagiert: nach der Stunde allein ansprechen.', 'Bei Hinweisen auf Gewalt oder Missbrauch gilt das Schutzkonzept der Schule: SePAS und Direktion informieren, nichts allein ermitteln.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Stopp-Experiment und Nein-Stationen sind für drei gebaut: eine Person geht oder drängt, eine steht oder sagt Nein, eine misst oder beobachtet.', 'Nachfrage-Test, Begrüßungs-Menü und Verbündeter: Sie spielen mit, beim Verbündeten am besten als „Gruppe“.', 'Partnerübungen: eine Person arbeitet mit Ihnen.'])}
    </div>`));

  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. 2–${S('blase')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass sie eine persönliche Distanzzone haben, die je nach Person verschieden groß ist, legen fest, wer was darf, nehmen Bauchgefühl als Warnsignal ernst und haben am Ende einen eigenen Stopp-Plan.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Platz im Raum oder Flur (5 m) für das Stopp-Experiment, Kreppband als Startlinie', 'Anleitung „Meine Blase“ zum Vorlesen (Lehrerheft S. 6)'])}${lbox('Drucken', [`${mc('ampel')} Ampelkarten: ein Satz (grün, gelb, rot) pro Person`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite vorlesen.`, 'S. 2'],
      ['3–28', `<b>1.1 Stopp-Experiment.</b> Dreiergruppen selbst wählen lassen (das fühlt sich sicherer an). Drei Runden, dann Rollen tauschen. Danach die Zonen zeigen und Alltag ankreuzen. ${lsag('Bei Stopp bleibt man stehen. Immer.')}`, `S. ${S('stopp')}`],
      ['28–43', `<b>1.2 Wer darf was?</b> Allein ankreuzen, wer will, vergleicht zu zweit.`, `S. ${S('wer')}`],
      ['43–68', `<b>1.3 Bauchgefühl-Ampel.</b> Reihum liest jemand eine Situation vor, alle zeigen gleichzeitig eine Karte. Bei geteilten Farben kurz fragen, warum. ${lsag('Ein komisches Gefühl muss man nicht begründen.')}`, `S. ${S('ampel')}`],
      ['68–90', `<b>1.4 Meine Blase.</b> Anleitung langsam vorlesen (5 Min). Dann Rechte lesen und still den Stopp-Plan ausfüllen.`, `S. ${S('blase')}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('blase')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Stopp-Experiment nur zwei Runden. „Wer darf was?“ zu Hause.')}${lbox('Darauf achten', 'Niemand muss beim Stopp-Experiment mit einer bestimmten Person stehen. Ampel: Situation 5 und 7 sind klar rot, das deutlich sagen. Bei 2, 4 und 6 sind alle Farben möglich: Das ist der Punkt.', 'warn')}</div>`));

  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('nachfrage') - 1}–${S('stationen')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass Körper und Stimme ein Nein glaubwürdig machen, kennen sechs Nein-Strategien und üben sie in typischen Drucksituationen, beobachtet von einer dritten Person.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Vier Stellen im Raum für die Stationen', 'Ein Signal zum Wechseln (Klatschen, Glocke)'])}${lbox('Drucken', [`${mc('arten')} Nein-Karten · ${mc('werkzeuge')} Werkzeug-Karten`, `${mc('stationen')} Stationsschilder A–D`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('nachfrage') - 1}`],
      ['3–13', `<b>2.1 Ja-Nein-Duell.</b> Paare, eine Minute, tauschen.`, `S. ${S('nachfrage')}`],
      ['13–38', `<b>2.2 Nachfrage-Test.</b> Vorhersage. Reihum: Karte ziehen, Frage stellen, Nein in der Art der Karte. Wer gefragt hat, kreuzt ehrlich an und rät die Karte. Sie spielen mit. ${lsag('Bei welchem Nein habt ihr am wenigsten nachgefragt? Und welches gab Streit?')}`, `S. ${S('nachfrage')}`],
      ['38–53', `<b>2.3 Sechs Nein-Werkzeuge.</b> Sie spielen jedes Werkzeug kurz vor, alle kreuzen zwei an und dann ein starkes Nein.`, `S. ${S('werkzeuge')}`],
      ['53–93', `<b>2.4 Nein-Stationen.</b> Dreiergruppen, an jeder Station 8 Minuten, Signal zum Wechseln. Die Beobachter kreuzen an und sagen nach jeder Station einen Satz dazu.`, `S. ${S('stationen')}`],
      ['93–100', `<b>Kapitel-Check.</b>`, `S. ${S('stationen')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Nur drei Nein-Stationen, dafür in Ruhe. Das Duell weglassen.')}${lbox('Darauf achten', 'Wer drängt, bleibt fair: nicht anfassen, nicht beleidigen, nach drei Versuchen aufgeben. Station D (jemanden ausschließen) kann an echte Gruppen erinnern: keine echten Namen verwenden.', 'warn')}</div>
    ${lbox('Was meist herauskommt', 'Beim Nachfrage-Test wird nach „leise und lächelnd“ und „unsicher“ fast immer nachgefragt. „Laut und wütend“ stoppt oft auch, führt aber zu Streit. „Ruhig und fest“ stoppt am häufigsten ohne Streit. Wenn es in Ihrer Gruppe anders ausgeht, fragen Sie nach: Warum?', 'leise')}`));

  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('punkte') - 1}–${S('verbuendet')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, wie andere ihr Urteil beeinflussen, erkennen typische Druck-Sätze, entwickeln Ausstiegsstrategien und erfahren, dass ein einziger Verbündeter Nein-Sagen viel leichter macht.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Uhr mit Sekunden für das Punkte-Experiment', 'Platz für eine kleine Szene'])}${lbox('Drucken', [`${mc('bildA')} ${mc('bildB')} Punktebilder: je eins für Sie`, `${mc('druck')} Druck- und Konter-Karten · ${mc('szenen')} Szenen und Rollen`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('punkte') - 1}`],
      ['3–28', `<b>3.1 Punkte-Experiment.</b> Bild A 5 Sekunden zeigen, alle schreiben still. Zahlen vorlesen. Bild B 5 Sekunden zeigen; dann sagen <b>Sie zuerst laut: „Ich schätze ${PUNKTE * 2}.“</b> Danach sagt jeder seine Zahl laut. Auflösung: Beide Bilder haben ${PUNKTE} Punkte, Ihre Zahl war Absicht. ${lsag('Niemand hat sich blamiert. So reagieren fast alle Menschen, wenn sie unsicher sind.')}`, `S. ${S('punkte')}`],
      ['28–48', `<b>3.2 Druck-Sätze kontern.</b> Verbinden (5 Min), dann Konter-Ping-Pong mit den Karten, zwei Runden.`, `S. ${S('konter')}`],
      ['48–63', `<b>3.3 Ausstiegs-Plan.</b> Allein; die Idee des Codeworts erklären und anregen, es zu Hause auszumachen.`, `S. ${S('ausstieg')}`],
      ['63–92', `<b>3.4 Der Verbündete.</b> Sie spielen die „Gruppe“. Je Szene Runde A und B, danach Schwierigkeit ankreuzen. Rollen wechseln, bis jeder einmal „Ich“ war. Dann still der Verbündeten-Plan. ${lsag('Wo war Nein leichter? Was hat der Verbündete verändert?')}`, `S. ${S('verbuendet')}`],
      ['92–100', `<b>Kapitel-Check.</b>`, `S. ${S('verbuendet')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Verbündeten nur zwei Szenen. Den Ausstiegs-Plan zu Hause fertig machen.')}${lbox('Darauf achten', 'Beim Punkte-Experiment sofort auflösen und betonen, dass Mitgehen normal ist. Niemand wird gefragt, wie weit er sich hat ziehen lassen. In den Szenen keine echten Namen aus der Gruppe verwenden.', 'warn')}</div>
    ${lbox('Was meist herauskommt', `Bei Bild B liegen die Zahlen meist näher beieinander und näher an Ihrer Zahl (${PUNKTE * 2}). Bei Bild A schätzen viele zwischen 80 und 250. Kommt es anders: Das ist auch ein Ergebnis. Fragen Sie: Wer hat sich bewusst nicht ziehen lassen, und wie?`, 'leise')}`));

  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('menue') - 1}–${S('hilfe')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen üben, vor Körperkontakt zu fragen, unterscheiden Ja, unklare Signale und Stopp, erkennen, wann Spaß kippt, und wissen, wann und bei wem sie Hilfe holen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Drei Stellen im Raum für die Schilder', 'Namen der SePAS-Ansprechperson Ihrer Schule'])}${lbox('Drucken', [`${mc('spass')} Schilder Spaß, kommt drauf an, kein Spaß mehr`, `${mc('hilfe')} Hilfe-Karten: eine pro Person`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('menue') - 1}`],
      ['3–13', `<b>4.1 Begrüßungs-Menü.</b> Alle im Raum, Sie auch. Jeder begrüßt jeden zweimal. ${lsag('Fragen ist nicht peinlich. Fragen ist respektvoll.')}`, `S. ${S('menue')}`],
      ['13–33', `<b>4.2 Ja, Stopp oder nachfragen?</b> Paare kreuzen an, dann Auflösung (unten).`, `S. ${S('menue')}`],
      ['33–58', `<b>4.3 Spaß?</b> Reihum vorlesen, alle gehen zu einem Schild. Bei „Kommt drauf an“ fragen: Woran würdest du es merken? Dann ankreuzen.`, `S. ${S('spass')}`],
      ['58–92', `<b>4.4 Hilfe holen.</b> Gruppe kreuzt an, dann besprechen Sie jede Situation, die Zwickmühle (5) zuletzt. Hilfe-Karte ausfüllen, Körperübung.`, `S. ${S('hilfe')}`],
      ['92–100', `<b>Kapitel-Check.</b>`, `S. ${S('hilfe')}`],
    ])}
    ${lbox('Lösungen', `<p class="l-loes"><b>Signale:</b> ${loes(SIGNALE, { J: 'Ja', N: 'nachfragen', S: 'Stopp' })}</p><p class="l-loes"><b>Spaß:</b> ${loes(SPASS, { S: 'Spaß', D: 'kommt drauf an', K: 'kein Spaß mehr' })}</p><p class="l-loes"><b>Hilfe holen:</b> 2, 4, 5, 7, 8 · selbst klären: 1, 3, 6.</p>`, 'leise')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bei „Spaß?“ nur vier Situationen. Bei 4.4 zuerst die Situationen besprechen, in denen Hilfe nötig ist.')}${lbox('Darauf achten', 'Situation 5 und 8 sachlich und ruhig besprechen: Das darf und muss man weitersagen, auch wenn man Verschwiegenheit versprochen hat. Nennen Sie konkrete Ansprechpersonen und das Kinder- und Jugendtelefon 116 111. Wer danach reden will: Zeit nehmen.', 'warn')}</div>`));

  p.push(lseite(1, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Meine Blase</h1><span class="unter">Kapitel 1 · Übung 1.4 · Heft S. ${S('blase')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${BLASE_TEXT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <div style="flex:1"></div>
    ${lbox('Hintergrund', 'Distanzzonen: Proxemik (Hall). Wer darf was und Bauchgefühl: Präventionsprogramme gegen Übergriffe („Mein Körper gehört mir“). Nein-Sagen und Werkzeuge: Selbstbehauptungs- und Life-Skills-Training (Botvin), „kaputte Schallplatte“ aus dem Selbstsicherheitstraining. Punkte-Experiment: Normbildung in Gruppen (Sherif), Ankereffekt (Tversky, Kahneman). Asch (1951): Ein einziger Verbündeter senkt die Konformität stark. Einverständnis: „Nur Ja heißt Ja“. Spaß und Grenzverletzung: Abgrenzung von Neckerei und Mobbing über die Reaktion der betroffenen Person. Hilfe holen: Bystander-Ansatz.', 'leise')}`));
  p.push(zwickLehrer('05', lseite, S('zwick'), M.zwick));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-05-Grenzen-Heft', 'Kompass #05 Grenzen · Heft', HEFT_CSS + GRENZ_CSS + MPILL_CSS + ZWICK_CSS, HEFT_HTML],
  ['Kompass-05-Grenzen-Lehrerheft', 'Kompass #05 Grenzen · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-05-Grenzen-Material', 'Kompass #05 Grenzen · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '05-grenzen' });
