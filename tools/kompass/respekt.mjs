// KOMPASS #13 „Respekt“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Muster von #10 Mobbing (siehe README.md, Abschnitt „Vorgehen“).
//   1 Alle anders · 2 Vorurteile erkennen · 3 Mich hineinversetzen · 4 Respektvoll reden
//   node tools/kompass/respekt.mjs [<zielordner>]        (Standard: offline/kompass)
// Die Stunde in der Klasse ist das Erleben in der Gruppe (Experimente, Bewegung, Standbilder, Rollenspiele).
// Die Online-Kapitel KP13-1 … KP13-4 (insel/src/lycee/kurs/kp13.js) vertiefen allein, mit anderen Beispielen.
// Gleiche Merkwörter wie online: neugierig sein – fragen – verbinden, Schubladen, Zwei-Fragen-Probe (Für alle? Woher weiß ich das?),
// sehen – wechseln – fragen, Verstehen heißt nicht recht geben, Ton und Körper, Ich-Botschaft, zuhören – wiederholen – Meinung sagen.
// Schutzregeln: keine Gruppe wird vorgeführt, keine Klischees über echte Gruppen, keine echten Merkmale von Kindern der Klasse.
// Darum: Gemeinsamkeiten nur über harmlose Vorlieben, Vorurteile an erfundenen Teams (Kreise und Dreiecke), Rollen nur per Karte.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
// Figuren aus vorhandenen Heften (keine neuen): nu = #00 Neu hier, f = #02 Gefühle, i = #01 Ich, ae = #06 Ärger, gr = #05 Grenzen, g = #04 Gedanken, ak = #08 Akku
const FIG = { nu: peepsLaden('peeps-neu.json'), f: peepsLaden('peeps-gefuehle.json'), i: peepsLaden('peeps-ich.json'), ae: peepsLaden('peeps-aerger.json'), gr: peepsLaden('peeps-grenzen.json'), g: peepsLaden('peeps-gedanken.json'), ak: peepsLaden('peeps-akku.json') };
const peep = (k, h, extra = '') => { const [d, s] = k.split(':'); return FIG[d](s, h, extra); };
const KAP = kapitel({
  1: ['Alle anders', 'Verschieden und verbunden'],
  2: ['Vorurteile erkennen', 'Schubladen öffnen'],
  3: ['Mich hineinversetzen', 'Den Blick wechseln'],
  4: ['Respektvoll reden', 'Klar in der Sache, freundlich zum Menschen'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '13', thema: 'Respekt', KAP, peep, fussText: 'Anders ist nicht falsch. Hilfe: Klassenlehrer/in, SePAS, 116 111' });

// ---------------------------------------------------------------- Inhalte
// Kapitel 1: nur harmlose Vorlieben, nichts über Herkunft, Religion, Familie oder Körper
const FRAGEN = [['🍕', 'Was isst du am liebsten?'], ['🐾', 'Hund, Katze oder gar kein Tier?'], ['🌅', 'Bist du morgens gleich wach oder eher müde?'], ['🌦️', 'Was ist deine Lieblingsjahreszeit?'],
  ['🎵', 'Welche Musik hörst du gern?'], ['⚽', 'Was machst du gern in der Freizeit?'], ['🍫', 'Süß oder salzig?'], ['🎬', 'Welche Serie oder welchen Film magst du?'],
  ['📚', 'Welches Schulfach magst du am liebsten?'], ['🕷️', 'Wovor ekelst du dich?'], ['🎮', 'Welches Spiel spielst du gern?'], ['🏖️', 'Berge, Meer oder Stadt?']];
const WIRBEL = [
  ['🌦️', 'Jahreszeit', [['🌸', 'Frühling'], ['☀️', 'Sommer'], ['🍂', 'Herbst'], ['❄️', 'Winter']]],
  ['😋', 'Geschmack', [['🍬', 'süß'], ['🥨', 'salzig'], ['🍋', 'sauer'], ['🌶️', 'scharf']]],
  ['🌅', 'Morgens', [['🐓', 'gleich wach'], ['😴', 'eher müde']]],
  ['🐾', 'Lieblingstier', [['🐶', 'Hund'], ['🐱', 'Katze'], ['🐠', 'anderes'], ['🚫', 'keins']]],
  ['🏖️', 'Ferien', [['⛰️', 'Berge'], ['🌊', 'Meer'], ['🏙️', 'Stadt']]],
];
// Rätsel in Teilen (Puzzle-Methode): Lösung Platz 1 Lea (Schach), 2 Aylin (Tanzen), 3 Noah (Gitarre), 4 Tiago (Fußball)
const HOBBYS = [['♟️', 'Schach'], ['💃', 'Tanzen'], ['🎸', 'Gitarre'], ['⚽', 'Fußball']];
const RAETSEL = [
  ['Lea sitzt ganz links, auf Platz 1.', 'Lea spielt nicht Gitarre.'],
  ['Tiago sitzt ganz rechts, auf Platz 4.', 'Noah spielt Gitarre.'],
  ['Noah sitzt nicht neben Lea.', 'Aylin sitzt neben Noah.'],
  ['Die Person auf Platz 4 spielt Fußball.', 'Die Person, die tanzt, sitzt direkt neben Lea.'],
];
const KREIS_SAETZE = ['Ich war schon mal nervös vor einem Test.', 'Ich habe schon mal gelacht, bis mir der Bauch wehtat.', 'Ich habe schon mal jemanden vermisst.', 'Ich war schon mal neu in einer Gruppe.', 'Ich freue mich, wenn mich jemand lobt.', 'Ich habe schon mal etwas Schweres gelernt.', 'Ich habe mich schon mal über etwas Ungerechtes geärgert.'];
const PLAN1 = [['❓', 'jemanden fragen, was er gern macht'], ['🔗', 'drei Gemeinsamkeiten mit jemandem finden'], ['🍽️', 'mich in der Pause zu jemand Neuem setzen'], ['🗣️', 'ein Wort in einer anderen Sprache lernen'], ['🧩', 'in der Gruppenarbeit alle fragen'], ['👋', 'jemanden grüßen, den ich wenig kenne']];

// Kapitel 2: Vorurteile nur über erfundene Teams und harmlose Gruppen
const TEAMS = [['🔵', 'Team Kreis', '#2f7fbf', '#e3eefb'], ['🔺', 'Team Dreieck', '#d4446c', '#fbe3ea']];
// [Satz, V = Vorurteil, B = Beobachtung]
const SAETZE = [
  ['Die Dreiecke sind alle langsam.', 'V'], ['Mia aus Team Kreis war heute als Erste fertig.', 'B'], ['Alle Kreise schummeln.', 'V'], ['Noah hat beim Rätsel zweimal gelacht.', 'B'],
  ['Lehrer trinken alle Kaffee.', 'V'], ['Unser Bus kam heute zehn Minuten zu spät.', 'B'], ['Die Fans vom anderen Fußballverein sind alle doof.', 'V'], ['Herr Weber trägt heute einen roten Pullover.', 'B'],
  ['Erwachsene verstehen nichts von Spielen.', 'V'], ['Elif hat beim Sport drei Tore geschossen.', 'B'],
];
const PLAN2 = [['🔍', 'bei „alle“ und „immer“: zwei Fragen stellen'], ['🙅', 'bei Witzen über andere: nicht mitlachen'], ['💬', 'ein Gegenbeispiel sagen'], ['🤝', 'mit jemandem aus einer anderen Gruppe reden'], ['🗄️', 'merken, wenn ich selbst eine Schublade aufmache'], ['❓', 'fragen, bevor ich urteile']];

// Kapitel 3
// Standbilder: [Zeichen, was man sieht, geheimer Grund]
const STANDBILDER = [
  ['🎒', 'Jemand sitzt in der Pause allein und schaut auf den Boden.', 'Sie ist erst seit einer Woche hier und kennt noch niemanden.'],
  ['🚪', 'Jemand kommt rein, knallt die Tasche auf den Tisch und sagt nichts.', 'Er hat den Bus verpasst und ist den ganzen Weg gerannt.'],
  ['🙈', 'Jemand dreht sich weg, als die anderen „Hallo!“ rufen.', 'Sie hat Zahnschmerzen und will gerade nicht reden.'],
  ['😂', 'Jemand lacht laut, während die Lehrerin spricht.', 'Er ist sehr nervös, weil er gleich einen Vortrag hält.'],
  ['🍽️', 'Jemand sitzt in der Kantine und isst nichts.', 'Sie hatte ein großes Frühstück und hat keinen Hunger.'],
  ['📱', 'Jemand antwortet seit zwei Tagen nicht im Gruppenchat.', 'Er hilft nach der Schule im Laden seiner Tante.'],
];
const STREIT = [
  ['🪑', 'Du sitzt auf einem Platz. Jemand sagt: „Das ist meiner!“'], ['⚽', 'Du hast den Ball verloren, den du geliehen hattest.'], ['🎧', 'Im Bus hört jemand laut Musik. Du willst lesen.'],
  ['📋', 'Bei der Gruppenarbeit will einer alles allein bestimmen.'], ['🍪', 'Dein Bruder hat deine Kekse gegessen.'], ['📺', 'Du willst Fußball schauen. Deine Mutter will die Nachrichten sehen.'],
];
const BLICK = [['👀', 'Sehen', 'Was ist wirklich passiert? Nur die Fakten.'], ['🔄', 'Wechseln', 'Stell dich auf den Platz des anderen. Was weiß, will und fühlt er?'], ['❓', 'Fragen', '„Wie siehst du das?“']];
const PLAN3 = [['👀', 'erst klären: Was ist wirklich passiert?'], ['🔄', 'bei Streit an den Platz des anderen denken'], ['❓', 'fragen: „Wie siehst du das?“'], ['🤝', 'verstehen, auch wenn ich anders denke'], ['🧩', 'mir einen zweiten Grund überlegen'], ['👂', 'erst zuhören, dann urteilen']];

// Kapitel 4
const HALTUNGEN = [['🙂', 'freundlich'], ['🙄', 'genervt'], ['😏', 'von oben herab'], ['😟', 'unsicher'], ['😠', 'wütend'], ['😌', 'ruhig und klar']];
const MEINUNGEN = ['Hausaufgaben am Wochenende sind okay.', 'Pizza mit Ananas schmeckt gut.', 'Handys sollten in der Pause erlaubt sein.', 'Hunde sind bessere Haustiere als Katzen.', 'Gruppenarbeit ist besser als allein arbeiten.', 'Die Schule sollte später anfangen.'];
// [Angriff auf den Menschen, Kritik an der Sache]
const UMBAU = [
  ['Du bist so langsam, ey!', 'Wir haben nur noch 5 Minuten. Kannst du dich beeilen?'],
  ['Dein Plakat ist voll hässlich.', 'Die Schrift ist sehr klein. Ich kann sie kaum lesen.'],
  ['Du redest nur Unsinn.', 'Ich sehe das anders. Darf ich sagen, warum?'],
  ['Halt endlich die Klappe!', 'Ich kann mich nicht konzentrieren. Bitte sei kurz leise.'],
  ['Du bist so unfair!', 'Ich war zweimal nicht dran. Das ärgert mich. Darf ich jetzt?'],
  ['Du machst immer alles kaputt!', 'Mein Stift ist kaputt. Bitte frag, bevor du ihn nimmst.'],
  ['Du bist total peinlich.', 'Das Video von mir ist mir unangenehm. Lösch es bitte.'],
  ['Mit dir kann man nicht reden.', 'Ich fühle mich nicht gehört. Hörst du mir kurz zu?'],
];
const UMBAU_HEFT = [0, 1, 2, 3, 4];
const UMBAU_REIHE = [2, 4, 0, 3, 1];
const ICH_TEILE = [['📍', 'Was ist passiert?'], ['💭', 'Wie geht es mir?'], ['🙏', 'Was wünsche ich mir?']];
const CHATS = [
  ['Deine Idee für den Ausflug ist voll dumm 🙄', ['Deine ist noch dümmer!', 'Was gefällt dir daran nicht?', 'Erst mal nichts. Morgen reden wir.']],
  ['Warum hast du mich nicht ins Team genommen??', ['Weil du nervst.', 'Wir waren schon fünf. Nächstes Mal gern.', 'Ist mir doch egal.']],
  ['Du hast echt keine Ahnung von Fußball.', ['Und du von gar nichts.', 'Kann sein. Wer ist dein Lieblingsspieler?', '😂😂😂']],
];
const PLAN4 = [['🙂', 'auf meinen Ton und meinen Blick achten'], ['🔁', '„Du meinst also …“ sagen, bevor ich widerspreche'], ['🔧', 'die Sache kritisieren, nicht den Menschen'], ['💬', 'eine Ich-Botschaft sagen, wenn mich etwas stört'], ['🌬️', 'im Chat: lesen, atmen, dann schreiben'], ['👂', 'andere ausreden lassen']];
const WERKZEUGE = [
  ['🌉', 'Brücken bauen', 'neugierig sein, fragen, verbinden'], ['🔗', 'Gemeinsamkeiten', 'suchen, nicht nur Unterschiede sehen'], ['🧩', 'Viele Gruppen', 'niemand ist nur eine Gruppe'],
  ['🔍', 'Zwei-Fragen-Probe', 'Für alle? Woher weiß ich das?'], ['💬', 'Gegenbeispiel', '„Das stimmt nicht für alle.“'], ['🤝', 'Kennenlernen', 'macht Schubladen kleiner'],
  ['👀', 'Sehen, wechseln, fragen', 'den Blick wechseln'], ['🧠', 'Zweiter Grund', 'Verhalten ist nicht der Grund'], ['⚖️', 'Verstehen', 'heißt nicht recht geben'],
  ['🙂', 'Ton und Körper', 'ruhig, offen, klar'], ['🔁', 'Echo', 'zuhören, wiederholen, Meinung sagen'], ['🔧', 'Sache, nicht Mensch', 'Kritik ohne Angriff'],
];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const RES_CSS = `
.ai { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.ai > div { border-radius: 4mm; padding: 3mm 4mm; display: grid; grid-template-columns: 12mm 1fr; gap: 0 2.5mm; align-items: center; }
.ai .e { font-size: 24pt; grid-row: span 2; text-align: center; } .ai b { font: 700 13.5pt 'Bricolage'; } .ai span.t { font-size: 10pt; }
.stufen { display: grid; gap: 2.5mm; flex: none; }
.stufen > div { border-radius: 3.5mm; padding: 3mm; display: grid; gap: 1mm; color: #fff; align-content: start; }
.stufen .sn { font: 700 18pt/1 'Bricolage'; opacity: .85; } .stufen .e { font-size: 16pt; }
.stufen b { font: 700 12pt 'Bricolage'; } .stufen .bsp { font-size: 9.8pt; }
.merk { display: flex; justify-content: center; gap: 3mm; flex-wrap: wrap; flex: none; }
.merk span { background: var(--k); color: #fff; border-radius: 99px; padding: 1.4mm 5mm; font: 700 11pt 'Bricolage'; }
.naehe { display: grid; grid-template-columns: 34mm 1fr; gap: 2mm 3mm; align-items: center; background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; flex: none; }
.naehe b { font: 700 11pt 'Bricolage'; color: var(--k); }
.naehe .reihe { display: flex; align-items: center; gap: 3mm; }
.naehe .reihe span.n { width: 9mm; height: 9mm; border-radius: 50%; border: 0.45mm solid var(--k); background: #fff; display: grid; place-items: center; font: 700 11pt 'Bricolage'; color: var(--k); }
.naehe .reihe .pol { font-size: 9pt; color: var(--leise); }
.striche { display: flex; align-items: center; gap: 3mm; flex: none; }
.striche b { font: 700 11pt 'Bricolage'; color: var(--k); white-space: nowrap; }
.striche i { flex: 1; height: 12mm; border: 0.45mm dashed var(--k); border-radius: 2mm; background: #fff; display: block; }
table.wirbel { width: 100%; border-collapse: collapse; flex: none; }
table.wirbel th { font: 700 8.5pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: left; }
table.wirbel td { border-top: 0.3mm solid var(--linie); padding: 2mm 1.5mm; font-size: 10.5pt; }
table.wirbel td.n { width: 30mm; font: 700 10.5pt 'Bricolage'; white-space: nowrap; } table.wirbel td.n .e { font-size: 13pt; }
table.wirbel .opt { display: inline-flex; gap: 1.3mm; align-items: center; margin-right: 4mm; font-weight: 700; }
table.wirbel .opt .e { font-size: 13pt; }
table.wirbel td.c { text-align: center; width: 18mm; } table.wirbel td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.wirbel td.z i { display: inline-block; width: 14mm; height: 8.5mm; border: 0.45mm solid var(--k); border-radius: 2mm; vertical-align: middle; }
.bus { border: 0.7mm solid var(--k); border-radius: 6mm 6mm 3mm 3mm; padding: 3mm 4mm 4mm; display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; background: var(--kz); flex: none; position: relative; }
.bus .sitz { background: #fff; border-radius: 3mm; padding: 2mm; display: grid; justify-items: center; gap: 1.2mm; border: 0.4mm solid var(--km); }
.bus .sitz b { font: 700 9.5pt 'Bricolage'; color: var(--k); }
.bus .sitz i { width: 14mm; height: 11mm; border: 0.5mm solid var(--k); border-radius: 2mm; display: block; }
.bus .sitz .hob { display: flex; gap: 1.2mm; font-size: 12pt; }
.bus .sitz .hob span { width: 7mm; height: 7mm; border-radius: 50%; border: 0.35mm solid var(--km); display: grid; place-items: center; }
.frage-gross { background: var(--k); color: #fff; border-radius: 3.5mm; padding: 3mm 4mm; font: 700 13pt/1.25 'Bricolage'; flex: none; }
.frage-gross span { display: block; font: 400 10pt 'Atkinson'; opacity: .92; margin-top: 1mm; }
.teams { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.teams > div { border-radius: 4mm; padding: 3mm; display: flex; align-items: center; justify-content: center; gap: 3mm; font: 700 15pt 'Bricolage'; }
.teams .e { font-size: 22pt; }
.teams i { width: 6mm; height: 6mm; border: 0.5mm solid currentColor; border-radius: 50%; display: inline-block; }
table.punkte { width: 100%; border-collapse: collapse; flex: none; }
table.punkte th { font: 700 8.5pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; text-transform: uppercase; letter-spacing: .04em; }
table.punkte td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; text-align: center; font-size: 10.5pt; }
table.punkte td.r { text-align: left; font: 700 10.5pt 'Bricolage'; color: var(--k); width: 34mm; }
table.punkte td i { display: inline-block; width: 15mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; vertical-align: middle; }
table.punkte td.plus { font: 700 12pt 'Bricolage'; color: var(--leise); width: 8mm; }
table.vb2 { width: 100%; border-collapse: collapse; flex: none; }
table.vb2 th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.vb2 th .e { display: block; font-size: 12pt; }
table.vb2 td { border-top: 0.3mm solid var(--linie); padding: 1.2mm 1.5mm; font-size: 10.3pt; }
table.vb2 td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.vb2 td.c { width: 22mm; text-align: center; } table.vb2 td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.sicht { display: grid; grid-template-columns: auto 1fr 1fr; gap: 2mm 4mm; align-items: center; background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; flex: none; }
.sicht .k { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; text-align: center; }
.sicht b { font: 700 11pt 'Bricolage'; } .sicht .wahl { display: flex; gap: 4mm; justify-content: center; font-size: 10.5pt; font-weight: 700; }
.sicht .wahl span { display: inline-flex; gap: 1.3mm; align-items: center; } .sicht .wahl i { width: 5mm; height: 5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; background: #fff; display: inline-block; }
.haltung { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.haltung > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm 1mm; display: grid; justify-items: center; text-align: center; gap: .6mm; font-size: 9.2pt; font-weight: 700; }
.haltung .n { font: 700 10pt 'Bricolage'; color: #fff; background: var(--k); border-radius: 50%; width: 6mm; height: 6mm; display: grid; place-items: center; }
.haltung .e { font-size: 17pt; }
.runden6 { display: grid; grid-template-columns: auto repeat(6, 1fr); gap: 1.5mm 2mm; align-items: center; flex: none; font-size: 10pt; }
.runden6 b { font: 700 9pt 'Bricolage'; color: var(--k); text-align: center; } .runden6 .lab { font-weight: 700; }
.runden6 i { justify-self: center; width: 6mm; height: 6mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: block; }
.meinungen { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5mm 3mm; flex: none; }
.meinungen span { border: 0.4mm solid var(--km); border-radius: 99px; padding: 1.2mm 4mm; font-weight: 700; font-size: 10pt; }
.chat { display: grid; gap: 2mm; flex: none; }
.chat > div { display: grid; grid-template-columns: 70mm 1fr; gap: 3mm; align-items: center; }
.chat .msg { background: #f3f5f8; border-radius: 3mm 3mm 3mm 1mm; padding: 2mm 3mm; font-size: 10.3pt; font-weight: 700; }
.chat .opts { display: grid; gap: .8mm; font-size: 9.8pt; }
.chat .opts span { display: flex; gap: 1.5mm; align-items: center; } .chat .opts i { width: 4.6mm; height: 4.6mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; }
table.beob { width: 100%; border-collapse: collapse; flex: none; }
table.beob th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.beob th .e { display: block; font-size: 12pt; }
table.beob td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; font-size: 10.3pt; font-weight: 700; }
table.beob td.c { text-align: center; } table.beob td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.werkzeug { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; flex: none; }
.werkzeug > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.4mm 2.5mm; display: grid; grid-template-columns: 9mm 1fr 6mm; gap: 0 2mm; align-items: center; }
.werkzeug .e { font-size: 16pt; grid-row: span 2; text-align: center; } .werkzeug b { font: 700 10.5pt 'Bricolage'; color: var(--k); }
.werkzeug span.t { font-size: 8.8pt; color: var(--leise); grid-column: 2; }
.werkzeug i { width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; grid-row: 1 / span 2; grid-column: 3; }
.hilfeseite { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; flex: none; }
.hilfeseite > div { display: grid; grid-template-columns: 11mm 1fr; gap: 2.5mm; align-items: center; border: 0.5mm solid var(--km); border-radius: 4mm; padding: 1.8mm 3.5mm; }
.hilfeseite .e { font-size: 19pt; text-align: center; } .hilfeseite b { font: 700 11.5pt 'Bricolage'; color: var(--k); display: block; } .hilfeseite span.t { font-size: 9.6pt; color: var(--leise); }
.nie { background: var(--k); color: #fff; border-radius: 5mm; padding: 4mm 6mm; text-align: center; font: 700 18pt/1.2 'Bricolage'; flex: none; }
.nie span { display: block; font: 400 11pt 'Atkinson'; opacity: .92; margin-top: 2mm; }
.hilfe-leiste { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5mm 4mm; border: 0.45mm solid var(--k); border-radius: 3mm; padding: 2mm 3.5mm; font-size: 9.8pt; flex: none; }
.hilfe-leiste b { color: var(--k); font-family: 'Bricolage'; }
.hilfe-leiste span { display: inline-flex; gap: 1.2mm; align-items: center; font-weight: 700; }
`;

// ---------------------------------------------------------------- kleine Bausteine
const stufen = (l, farben) => `<div class="stufen" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(([e, t, b], i) => `<div style="background:${farben[i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="bsp">${esc(b)}</span></div>`).join('')}</div>`;
const merk = (l) => `<div class="merk">${l.map((t) => `<span>${esc(t)}</span>`).join('')}</div>`;
const naehe = (zeilen, links = 'fremd', rechts = 'nah') => `<div class="naehe">${zeilen.map((z) => `<b>${z}</b><span class="reihe"><span class="pol">${links}</span>${[1, 2, 3, 4, 5].map((n) => `<span class="n">${n}</span>`).join('')}<span class="pol">${rechts}</span></span>`).join('')}</div>`;
const hilfeLeiste = () => `<div class="hilfe-leiste"><b>Wirst du immer wieder schlecht behandelt?</b><span>Es ist nicht deine Schuld.</span><span><span class="e">🧑‍🏫</span>Klassenlehrer/in</span><span><span class="e">🧡</span>SePAS</span><span><span class="e">📞</span>116&nbsp;111</span></div>`;

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Verschieden sein, Schubladen öffnen, den Blick wechseln, respektvoll reden', [['f:u-mia', 80], ['gr:u-yusuf', 82], ['nu:u-lio', 60], ['ae:u-chloe', 80], ['i:u-jana', 82], ['ak:u-ben', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'In jeder Klasse sind alle anders. Alle haben andere Hobbys, Sprachen, Familien und Stärken. Anders ist nicht falsch. In diesem Kapitel sucht ihr Gemeinsamkeiten, bildet immer neue Gruppen und löst ein Rätsel, das nur alle zusammen schaffen.', [
    ['1.1', 'Das Gemeinsamkeiten-Rennen', meta(['uhr', '25 Min'], ['paar', 'zu zweit'])],
    ['1.2', 'Der Gruppen-Wirbel', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['1.3', 'Das Rätsel in Teilen', meta(['uhr', '25 Min'], ['gruppe', 'zu viert'])],
    ['1.4', 'Der stille Kreis', meta(['uhr', '15 Min'], ['klasse', 'Klasse'])],
  ], 'Was verbindet uns, obwohl wir so verschieden sind?', 'nu:k2-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Das Gemeinsamkeiten-Rennen', meta(['uhr', '25 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Unterschiede sieht man sofort. Gemeinsamkeiten muss man suchen. Wie viele findest du in drei Minuten mit jemandem, den du noch nicht so gut kennst?</p>
    ${vorhersage('Wie viele Gemeinsamkeiten findet ihr in 3 Minuten?', ['0 bis 2', '3 bis 5', '6 oder mehr'])}
    ${aktion('paar', 'So geht es', ['Die Lehrperson bildet Paare per Los. Setzt euch gegenüber.', 'Vorher: Kreis unten ein, wie nah du dich der Person fühlst.', 'Zieht abwechselnd eine Fragen-Karte. Beide antworten. Ist es gleich: ein Strich!', 'Nach 3 Minuten zählt ihr die Striche. Dann kreist du noch einmal ein.'])}
    ${regel('Du entscheidest, was du erzählst. Bei jeder Frage darfst du „weiter“ sagen.')}
    <div class="striche"><b>Gemeinsamkeiten:</b><i></i>${feld('zusammen:', '', 12)}</div>
    ${naehe(['vorher', 'nachher'])}
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${merk(['neugierig sein', 'fragen', 'verbinden'])}
    ${wissen('Menschen mögen sich oft mehr, wenn sie merken: Wir sind uns ähnlich (Byrne, 1971). Schon das gleiche Lieblingsessen kann eine Brücke sein. Die Unterschiede bleiben. Aber sie sind nicht mehr das Einzige, was man sieht.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('nu:k2-lachen', 40), 'Du magst auch keine Spinnen? Ich auch nicht!', 20)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Der Gruppen-Wirbel', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Jeder Mensch gehört zu vielen Gruppen. Und die Gruppen ändern sich ständig. Probiert es aus, ganz ohne Worte.</p>
    ${aktion('raum', 'So geht es', ['Die Lehrperson ruft ein Thema, zum Beispiel: „Jahreszeit!“', 'Alle laufen los und suchen die Personen, die so sind wie sie. Ohne Worte, nur mit Gesten!', 'Bildet Gruppen. Schaut euch um: Wer ist diesmal bei dir?', 'Neues Thema, neue Gruppen. Fünf Runden. Kreis danach deine Gruppen ein.'])}
    <table class="wirbel"><thead><tr><th>Runde</th><th>Meine Gruppe</th></tr></thead><tbody>
      ${WIRBEL.map(([e, t, opt], i) => `<tr><td class="n">${i + 1} <span class="e">${e}</span> ${t}</td><td>${opt.map(([e2, t2]) => `<span class="opt"><span class="e">${e2}</span>${t2}</span>`).join('')}</td></tr>`).join('')}
    </tbody></table>
    <div class="ankreuzen">${feld('Mit so vielen verschiedenen Personen war ich in einer Gruppe:', '', 14)}</div>
    ${ankreuzen('War eine Person in allen fünf Runden in deiner Gruppe?', ['ja', 'nein'])}
    ${wissen('Jeder gehört zu vielen Gruppen: Jahreszeit, Geschmack, Hobby, Sprachen, Verein, Familie. Niemand ist nur eine Gruppe. Darum passt kein Mensch ganz in eine Schublade.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('i:k1-gruppe-a', 44), 'Sommer? Dann komm zu uns!', 22)}
      ${sprecher(peep('i:k1-gruppe-b', 44), 'Und beim Essen bin ich bei dir.', 22)}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Das Rätsel in Teilen', meta(['uhr', '25 Min'], ['gruppe', 'zu viert']))}
    <p class="lead">Ihr seid zu viert. Jede Person hat eine Karte mit zwei Hinweisen. Jeder weiß etwas anderes. Nur zusammen könnt ihr das Rätsel lösen.</p>
    <div class="frage-gross">Vier Kinder sitzen im Bus nebeneinander: Lea, Noah, Aylin und Tiago. Wer spielt Schach?<span>Jedes Kind hat ein anderes Hobby: Schach, Tanzen, Gitarre oder Fußball.</span></div>
    ${vorhersage('Schafft es jemand allein, nur mit seiner Karte?', ['ja, leicht', 'vielleicht', 'nein'])}
    ${aktion('karten', 'So geht es', ['Jede Person liest ihre Karte leise. Zeig sie den anderen nicht.', 'Runde 1: Eine Minute allein. Kannst du die Frage lösen?', 'Runde 2: Jetzt redet ihr. Jede Person liest ihre Hinweise vor. Zeigen ist verboten.', 'Tragt die Lösung in den Bus ein: Anfangsbuchstabe und Hobby einkreisen.'])}
    <div class="bus">${[1, 2, 3, 4].map((n) => `<div class="sitz"><b>Platz ${n}</b><i></i><span class="hob">${HOBBYS.map(([e]) => `<span>${e}</span>`).join('')}</span></div>`).join('')}</div>
    <div class="ankreuzen">${ankreuzen('Allein gelöst?', ['ja', 'nein'])}${feld('Zusammen gelöst in', 'Minuten', 12)}</div>
    ${ankreuzen('Hat jede Person etwas gebraucht?', ['ja', 'nein'])}
    ${wissen('Jede Person wusste etwas anderes. Erst zusammen war das Bild ganz. So ist es auch in einer Klasse: Verschiedene Menschen wissen und können Verschiedenes. Diese Methode heißt Puzzle-Methode (Aronson, 1978). Klassen, die oft so arbeiten, verstehen sich oft besser.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('i:k3-team', 40), 'Ohne deinen Hinweis wären wir nie fertig geworden!', 20)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Der stille Kreis', meta(['uhr', '15 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Eine Übung ganz ohne Worte. Ihr merkt: Viele Gefühle kennen alle, egal wie verschieden wir sind.</p>
    <div class="zwei" style="grid-template-columns:1fr 42mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Alle sitzen im Kreis. Es bleibt ganz still.', 'Die Lehrperson liest einen Satz vor. Wenn er für dich stimmt, steh langsam auf.', 'Schau dich ruhig um. Wer steht mit dir? Atme einmal ein und aus. Dann setz dich wieder.', 'Niemand muss aufstehen. Du entscheidest selbst.'])}
      ${peep('f:k4-zuhoeren', 48)}
    </div>
    <div class="ankreuzen">${feld('Bei so vielen Sätzen bin ich aufgestanden:', 'von ' + KREIS_SAETZE.length, 12)}</div>
    ${ankreuzen('Mit mir sind aufgestanden:', ['fast immer viele', 'manchmal viele', 'selten viele'])}
    ${ankreuzen('Nach der Übung fühle ich mich der Klasse:', ['näher', 'gleich', 'ferner'])}
    ${teil('!', 'Mein Plan. Kreuz eins oder zwei an.')}
    ${tickliste(PLAN1, 2)}
    <div style="flex:1"></div>
    ${check(['Ich weiß: Anders ist nicht falsch.', 'Ich kann Gemeinsamkeiten mit anderen finden.', 'Ich weiß: Jeder gehört zu vielen Gruppen.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Jeder Mensch hat Schubladen im Kopf. Ein Vorurteil steckt alle Menschen einer Gruppe in dieselbe Schublade, bevor man sie kennt. In diesem Kapitel erlebt ihr, wie schnell das geht, sogar bei erfundenen Teams. Und ihr lernt, Schubladen zu öffnen.', [
    ['2.1', 'Das Team-Experiment', meta(['uhr', '20 Min'], ['klasse', 'Klasse'])],
    ['2.2', 'Die Zwei-Fragen-Probe', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['2.3', 'Kennenlernen über die Grenze', meta(['uhr', '30 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['2.4', 'Etiketten ablegen', meta(['uhr', '10 Min'], ['klasse', 'Klasse'])],
  ], 'Woran erkenne ich eine Schublade im Kopf?', 'g:k3-kopf'));

  const punkte = (n) => `<table class="punkte"><thead><tr><th></th><th>eine Person aus meinem Team</th><th></th><th>eine Person aus dem anderen Team</th></tr></thead><tbody>
      ${Array.from({ length: n }, (_, i) => `<tr><td class="r">Entscheidung ${i + 1}</td><td><i></i></td><td class="plus">+</td><td><i></i></td></tr>`).join('')}
      <tr><td class="r">Zusammen</td><td><i></i></td><td class="plus">+</td><td><i></i></td></tr></tbody></table>`;
  s.push(seite(2, `
    ${ueb('2.1', 'Das Team-Experiment', meta(['uhr', '20 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Jede Person zieht verdeckt eine Karte: Kreis oder Dreieck. So entstehen zwei Teams, rein zufällig. Was macht das mit uns?</p>
    <div class="teams">${TEAMS.map(([e, t, f, z]) => `<div style="background:${z};color:${f}"><i></i><span class="e">${e}</span>${t}</div>`).join('')}</div>
    <p class="klein" style="text-align:center">Kreis dein Team ein.</p>
    ${vorhersage('Verteilst du die Punkte gerecht?', ['ja, immer 5 und 5', 'meistens', 'nein, mein Team bekommt mehr'])}
    ${aktion('karten', 'So geht es', ['Zieh eine Team-Karte und leg sie gut sichtbar vor dich. Bleib auf deinem Platz.', 'Verteile in jeder Zeile genau 10 Punkte: an eine Person aus deinem Team und an eine aus dem anderen Team.', 'Du kennst die Personen nicht. Du selbst bekommst nichts. Ganz still und allein.', 'Die Lehrperson fragt: Wer hat dem eigenen Team mehr gegeben? Hände hoch, Augen zu.'])}
    ${punkte(3)}
    <div class="ankreuzen">${feld('Dem eigenen Team mehr gegeben haben:', '', 12)}${feld('von', '', 12)}</div>
    ${wissen('Der Forscher Henri Tajfel hat das 1971 so getestet. Die Teams waren nach einer Kleinigkeit eingeteilt. Trotzdem gaben viele „ihrem“ Team mehr. So schnell entsteht ein „wir“ und ein „die“. Das kann fast jedem passieren. Wichtig ist, es zu bemerken.')}
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Die Zwei-Fragen-Probe', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Ein Vorurteil ist eine feste Meinung über eine ganze Gruppe. Man urteilt, bevor man die Menschen kennt. Oft hört man dabei „alle“, „immer“ oder „die“.</p>
    <div class="ai">
      <div style="background:#fbe3ea"><span class="e">🗄️</span><b style="color:#b23157">Vorurteil</b><span class="t">über alle in einer Gruppe: „Die Dreiecke sind alle …“</span></div>
      <div style="background:#dcf2ec"><span class="e">👀</span><b style="color:#0b6b59">Beobachtung</b><span class="t">über einen Menschen in einem Moment: „Ben hat heute …“</span></div>
    </div>
    ${stufen([['👐', 'Für alle?', 'Geste: Arme weit auf.'], ['🔍', 'Woher weiß ich das?', 'Geste: Hand wie eine Lupe vor das Auge.']], ['#0e8a73', '#5a4fcf'])}
    ${aktion('raum', 'So geht es', ['Die Lehrperson liest einen Satz vor. Alle machen die zwei Fragen mit den Gesten.', 'Geh zur Wand „Vorurteil“ oder zur Wand „Beobachtung“. Danach kreuzt du an.', 'Wer will, sagt ein Gegenbeispiel: „Das stimmt nicht für alle. Ich kenne …“'])}
    <table class="vb2"><thead><tr><th></th><th></th><th><span class="e">🗄️</span>Vorurteil</th><th><span class="e">👀</span>Beobachtung</th></tr></thead><tbody>
      ${SAETZE.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c"><i></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Das Gehirn spart gern Arbeit. Darum steckt es Menschen schnell in Schubladen. Schubladen hat jeder. Du kannst sie öffnen: mit den zwei Fragen und mit einem Gegenbeispiel.')}
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Kennenlernen über die Grenze', meta(['uhr', '30 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Was passiert, wenn Kreise und Dreiecke sich kennenlernen? Drei kurze Interviews, immer mit jemandem aus dem anderen Team. Danach verteilst du noch einmal Punkte.</p>
    ${vorhersage('Verteilst du danach anders?', ['gerechter', 'gleich', 'noch mehr für mein Team'])}
    ${aktion('raum', 'So geht es', ['Stellt euch in zwei Reihen gegenüber: Kreise auf der einen Seite, Dreiecke auf der anderen.', 'Zieht eine Fragen-Karte. Zwei Minuten: Beide fragen, beide antworten.', 'Gong: Die Dreiecke gehen einen Platz weiter. Neue Person, neue Karte.', 'Nach drei Runden: Setz dich und verteile die Punkte noch einmal.'])}
    <div class="ankreuzen">${['Runde 1', 'Runde 2', 'Runde 3'].map((r) => feld(r + ': Gemeinsamkeiten', '', 10)).join('')}</div>
    ${punkte(3)}
    ${ankreuzen('Im Vergleich zu vorher habe ich verteilt:', ['gerechter', 'gleich', 'weniger gerecht'])}
    ${wissen('Wer sich kennenlernt, hat oft weniger Vorurteile. Das zeigen sehr viele Studien (Pettigrew und Tropp, 2006). Am besten klappt es auf Augenhöhe, mit einem gemeinsamen Ziel und freundlich.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('f:k4-erzaehlen', 40), 'Ich bin ein Dreieck und Fan von Katzen.', 20)}
      ${sprecher(peep('f:k4-zuhoeren', 40), 'Ich bin ein Kreis. Und ich auch!', 20)}
    </div>
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Etiketten ablegen', meta(['uhr', '10 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Die Teams waren nur ein Spiel. Jetzt legt ihr die Etiketten ab und seid wieder einfach ihr selbst.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Alle stehen im Kreis. Nimm deine Team-Karte in die Hand.', 'Schau sie an. Atme einmal tief ein und aus.', 'Nacheinander legt jede Person ihre Karte in die Mitte und sagt: „Ich bin mehr als ein Kreis.“ oder „Ich bin mehr als ein Dreieck.“', 'Schüttelt Arme und Beine aus. Dann drei ruhige Atemzüge, eine Hand auf dem Bauch.'])}
      ${peep('ae:k2-cool', 50)}
    </div>
    ${ankreuzen('Hast du heute eine Schublade in deinem Kopf bemerkt?', ['ja', 'vielleicht', 'nein'])}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Mein Plan. Kreuz eins oder zwei an.')}
    ${tickliste(PLAN2, 2)}
    ${regel('Ein Witz über eine ganze Gruppe ist nur lustig, wenn alle mitlachen können. Lacht man über jemanden, musst du nicht mitlachen.')}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich weiß, was ein Vorurteil ist.', 'Ich kann die Zwei-Fragen-Probe machen.', 'Ich weiß: Kennenlernen macht Schubladen kleiner.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Wir sehen, was ein Mensch tut. Warum er es tut, sehen wir oft nicht. In diesem Kapitel erlebt ihr, dass man von verschiedenen Plätzen Verschiedenes sieht. Ihr ratet Gründe hinter Standbildern und tauscht im Rollenspiel den Platz.', [
    ['3.1', 'Das Mitte-Experiment', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['3.2', 'Standbild mit Geheimnis', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['3.3', 'Platz tauschen', meta(['uhr', '30 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
    ['3.4', 'Rücken an Rücken', meta(['uhr', '10 Min'], ['paar', 'zu zweit'])],
  ], 'Wie sieht es die andere Person?', 'f:k4-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Das Mitte-Experiment', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">In der Mitte des Kreises liegen ein paar Dinge. Jede Person sieht sie von ihrem Platz aus. Seht ihr alle dasselbe?</p>
    ${vorhersage('Sehen alle im Kreis dasselbe?', ['ja', 'fast alle', 'nein'])}
    ${aktion('auge', 'So geht es', ['Alle sitzen im Kreis. In der Mitte liegt eine große Zahl-Karte. Daneben steht eine Tasse mit einem Bild auf nur einer Seite.', 'Kreuz an, was du von deinem Platz aus siehst. Ganz still, nicht herumlaufen.', 'Die Lehrperson fragt: Wer sieht eine 6? Wer eine 9? Wer sieht das Bild auf der Tasse?', 'Tausch den Platz mit jemandem, der dir gegenübersitzt. Was siehst du jetzt?'])}
    <div class="sicht">
      <span></span><span class="k">von meinem Platz</span><span class="k">vom Platz gegenüber</span>
      <b>🔢 Die Zahl ist eine</b><span class="wahl"><span><i></i>6</span><span><i></i>9</span></span><span class="wahl"><span><i></i>6</span><span><i></i>9</span></span>
      <b>☕ Auf der Tasse sehe ich</b><span class="wahl"><span><i></i>ein Bild</span><span><i></i>kein Bild</span></span><span class="wahl"><span><i></i>ein Bild</span><span><i></i>kein Bild</span></span>
    </div>
    <div class="ankreuzen">${feld('Eine 6 haben gesehen:', '', 12)}${feld('Eine 9 haben gesehen:', '', 12)}</div>
    ${wissen('Alle hatten recht. Jede Person sah von ihrem Platz aus etwas anderes. So ist es auch bei einem Streit: Jeder sieht die Sache von seinem Platz. Wer den Platz wechselt, versteht mehr.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('gr:k4-frage', 44), 'Das ist doch eine 6!', 22)}
      ${sprecher(peep('g:k3-detektiv', 44), 'Von hier ist es eine 9!', 22)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Standbild mit Geheimnis', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Eine Gruppe baut ein Standbild, wie ein Foto. Ihr seht nur, was die Personen tun. Den Grund kennt nur die Gruppe. Wie viele Gründe findet ihr?</p>
    ${vorhersage('Wie viele Gründe findet die Klasse für ein Standbild?', ['1 oder 2', '3 bis 5', 'mehr als 5'])}
    ${aktion('karten', 'So geht es', ['Eine Gruppe zieht eine Standbild-Karte. Unten auf der Karte steht der geheime Grund.', 'Die Gruppe baut das Standbild. „Klappe!“: Alle frieren ein.', 'Die Klasse sammelt Gründe: Was weiß, will oder fühlt die Person vielleicht?', 'Dann verrät die Gruppe den Grund. War er dabei?'])}
    ${regel('Die Rollen kommen von der Karte. Niemand spielt sich selbst oder eine echte Person aus der Schule.')}
    <table class="vb2"><thead><tr><th></th><th style="text-align:left">Was man sieht</th><th>Gründe gefunden</th><th>Grund dabei?</th></tr></thead><tbody>
      ${STANDBILDER.map(([e, t], i) => `<tr><td class="n">${i + 1}</td><td><span class="e">${e}</span> ${esc(t)}</td><td class="c" style="width:26mm"><i style="width:13mm;height:8mm;border-radius:2mm"></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${merk(['Was ich sehe, ist nicht immer der Grund.'])}
    ${wissen('Wir sehen das Verhalten. Den Grund sehen wir nicht. Der Kopf füllt die Lücke schnell, oft falsch. Sicher weißt du es erst, wenn du fragst.')}
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Platz tauschen', meta(['uhr', '30 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">Bei einem Streit sieht jeder die Sache von seinem Platz. Mit drei Schritten wechselst du den Blick.</p>
    ${stufen(BLICK, ['#5a4fcf', '#e08a0b', '#0e8a73'])}
    ${aktion('gruppe', 'Das Rollenspiel zu dritt', ['A und B stehen sich gegenüber, jede Person auf einem Blatt Papier. C beobachtet.', 'A zieht eine Streit-Karte und erzählt von seinem Blatt aus: „Ich sehe …“', 'A und B tauschen die Blätter. A spricht jetzt als B: „Ich weiß …, ich will …, ich fühle …“', 'Zum Schluss fragt A die Person B: „Wie siehst du das?“ C kreuzt an. Dann neue Rollen.'])}
    <table class="beob"><thead><tr><th style="text-align:left">Für C: Was hat A als B gesagt?</th>${[['🧠', 'weiß'], ['🎯', 'will'], ['💗', 'fühlt'], ['❓', 'gefragt']].map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${['Runde 1', 'Runde 2', 'Runde 3'].map((r) => `<tr><td>${r}</td>${[1, 2, 3, 4].map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${merk(['Verstehen heißt nicht recht geben.'])}
    ${wissen('Wer die andere Sicht kennt, findet leichter eine Lösung. Du musst nicht recht geben. Du darfst anders denken. Aber ihr könnt besser miteinander reden.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('ae:k3-a', 40), 'Ich saß zuerst hier!', 20)}
      ${sprecher(peep('ae:k3-schlichter', 40), 'Tauscht mal die Plätze. Wie sieht es jetzt aus?', 20)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Rücken an Rücken', meta(['uhr', '10 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Sich in andere hineinversetzen beginnt mit Spüren. In dieser Übung spürst du den Atem eines anderen Menschen.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Setzt euch zu zweit Rücken an Rücken auf den Boden.', 'Schließt die Augen. Spür zuerst deinen eigenen Atem.', 'Jetzt spür den Rücken hinter dir. Wann atmet die andere Person ein? Wann aus?', 'Versucht, ohne Worte im selben Takt zu atmen. Zwei Minuten.', 'Zum Schluss: Augen auf, umdrehen, ein kurzes „Danke“.'])}
      ${peep('ak:k1-ruhe', 46)}
    </div>
    ${regel('Ohne Berührung geht es auch: Setzt euch gegenüber. Eine Person hebt und senkt langsam die Hand im Atem-Takt. Die andere atmet mit.')}
    ${ankreuzen('Habt ihr einen gemeinsamen Takt gefunden?', ['ja', 'ein bisschen', 'nein'])}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Mein Plan. Kreuz eins oder zwei an.')}
    ${tickliste(PLAN3, 2)}
    <div style="flex:1"></div>
    ${check(['Ich weiß: Von jedem Platz sieht man etwas anderes.', 'Ich kann mir mehrere Gründe für ein Verhalten denken.', 'Ich kann den Blick wechseln: sehen, wechseln, fragen.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Du darfst deine Meinung sagen und widersprechen. Es kommt darauf an, wie. In diesem Kapitel testet ihr, was Stimme und Körper sagen. Ihr übt das Echo-Gespräch, baut verletzende Sätze um und übt eine kurze Pause vor der Antwort.', [
    ['4.1', 'Das Ton-Spiel', meta(['uhr', '15 Min'], ['klasse', 'Klasse'])],
    ['4.2', 'Das Echo-Gespräch', meta(['uhr', '30 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['4.3', 'Die Umbau-Werkstatt', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['4.4', 'Die 10-Sekunden-Pause', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wie kann ich widersprechen, ohne zu verletzen?', 'gr:k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Das Ton-Spiel', meta(['uhr', '15 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Derselbe Satz kann freundlich oder verletzend sein. Es kommt auf Stimme, Gesicht und Körper an. Der Satz heißt heute: <b>„Ich sehe das anders.“</b></p>
    ${vorhersage('Erratet ihr die Haltung nur an Stimme und Körper?', ['fast immer', 'manchmal', 'selten'])}
    ${aktion('karten', 'So geht es', ['Eine Person zieht eine Haltungs-Karte. Niemand sonst sieht sie.', 'Sie sagt „Ich sehe das anders.“ So, wie es auf der Karte steht.', 'Die Klasse rät: Welche Haltung war es? Zeigt die Nummer mit den Fingern.', 'Sechs Runden mit verschiedenen Personen. Kreuz an, ob du richtig lagst.'])}
    <div class="haltung">${HALTUNGEN.map(([e, t], i) => `<div><span class="n">${i + 1}</span><span class="e">${e}</span><span>${t}</span></div>`).join('')}</div>
    <div class="runden6"><span class="lab">Runde</span>${[1, 2, 3, 4, 5, 6].map((n) => `<b>${n}</b>`).join('')}<span class="lab">richtig geraten</span>${'<i></i>'.repeat(6)}</div>
    ${teil('!', 'Welche Haltungen sind respektvoll? Kreis oben die Nummern ein.')}
    ${wissen('Nicht nur die Worte zählen. Stimme, Blick und Haltung reden mit. Augenrollen oder ein spöttischer Ton machen aus einem normalen Satz einen Angriff. Respektvoll heißt: ruhige Stimme, offener Blick, klare Worte.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('ae:k4-ok', 42), 'Ich sehe das anders. (ruhig)', 20)}
      ${sprecher(peep('ae:k1-wut', 42), 'Ich sehe das anders! (wütend)', 20)}
    </div>
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Das Echo-Gespräch', meta(['uhr', '30 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Wer widerspricht, will oft sofort seine Meinung sagen. Beim Echo-Gespräch gilt eine Regel: Erst sagst du, was der andere gemeint hat. Dann darfst du antworten.</p>
    ${vorhersage('Wann fühlst du dich besser verstanden?', ['im freien Gespräch', 'im Echo-Gespräch', 'gleich'])}
    ${aktion('raum', 'Die Meinungs-Linie', ['Die Lehrperson liest einen Satz vor. Stell dich auf die Linie: „Ja“ an einem Ende, „Nein“ am anderen.', 'Such dir eine Person vom anderen Ende. Ihr seid jetzt ein Paar. Kreis euren Satz ein.'])}
    <div class="meinungen">${MEINUNGEN.map((t) => `<span>„${esc(t)}“</span>`).join('')}</div>
    ${aktion('paar', 'Zwei Runden', ['Runde 1: Zwei Minuten frei reden. Jeder sagt seine Meinung.', 'Runde 2 mit Echo-Regel: Erst wiederholen: „Du meinst also …“ Der andere sagt „Genau“ oder „Nicht ganz“. Dann: „Ich sehe das anders, weil …“', 'Nach jeder Runde kreist du ein: Wie verstanden habe ich mich gefühlt?'])}
    ${naehe(['Runde 1 · frei', 'Runde 2 · Echo'], 'gar nicht', 'sehr')}
    ${merk(['zuhören', 'wiederholen', 'Meinung sagen'])}
    ${wissen('Wer sich verstanden fühlt, hört selbst besser zu. Darum bleibt ein Streit mit Echo-Regel oft ruhiger. Ihr müsst am Ende nicht einer Meinung sein.')}
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Die Umbau-Werkstatt', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Manche Sätze greifen den Menschen an. Respektvoll heißt: Du kritisierst die Sache, nicht den Menschen. In der Werkstatt baut ihr Angriffe um.</p>
    <div class="ai">
      <div style="background:#fbe3ea"><span class="e">❌</span><b style="color:#b23157">Angriff auf den Menschen</b><span class="t">„Du bist so dumm.“ Der andere wehrt sich oder greift zurück an.</span></div>
      <div style="background:#dcf2ec"><span class="e">✅</span><b style="color:#0b6b59">Kritik an der Sache</b><span class="t">„Ich sehe das anders.“ Der andere kann etwas ändern.</span></div>
    </div>
    ${teil('🔧', 'Die drei Werkzeuge der Ich-Botschaft')}
    ${merk(ICH_TEILE.map(([e, t]) => e + ' ' + t))}
    ${aktion('karten', 'So geht es', ['Jede Gruppe bekommt vier Angriffs-Karten und die drei Werkzeug-Karten.', 'Lest einen Angriff. Welche Sache steckt dahinter?', 'Baut den Satz mit den Werkzeugen um. Sagt ihn laut, mit ruhiger Stimme.', 'Eure beste Umbau-Idee stellt ihr der Klasse vor.'])}
    ${teil('!', 'Verbinde jeden Angriff mit dem passenden Umbau.')}
    <div class="verbinden">
      <div class="vb-spalte stopp"><span class="vb-kopf" style="color:#b23157">❌ Angriff</span>${UMBAU_HEFT.map((i) => `<span class="vb">„${esc(UMBAU[i][0])}“<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf" style="color:#0b6b59">✅ Umbau</span>${UMBAU_REIHE.map((i) => `<span class="vb"><i></i>„${esc(UMBAU[i][1])}“</span>`).join('')}</div>
    </div>
    ${wissen('Bekannt gemacht hat die Ich-Botschaft der Psychologe Thomas Gordon. Merksatz: klar in der Sache, freundlich zum Menschen.')}
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Die 10-Sekunden-Pause', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Wenn dich etwas ärgert, kommt die Antwort oft zu schnell. Eine kurze Pause hilft, im Gespräch und im Chat.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Die Lehrperson liest eine ärgerliche Nachricht vor.', 'Hand auf den Bauch. Atme langsam ein und zähl bis 4. Atme aus und zähl bis 6.', 'Lass die Schultern sinken. Mach dein Gesicht weich.', 'Erst jetzt: Wähl eine Antwort und kreuz sie an.'])}
      ${peep('f:k3-atmen', 46)}
    </div>
    <div class="chat">${CHATS.map(([m, o]) => `<div><span class="msg">${esc(m)}</span><span class="opts">${o.map((x) => `<span><i></i>${esc(x)}</span>`).join('')}</span></div>`).join('')}</div>
    ${merk(['lesen', 'atmen', 'dann schreiben'])}
    ${ankreuzen('Nach der Pause fühle ich mich:', ['ruhiger', 'gleich', 'noch sauer'])}
    ${teil('!', 'Mein Plan. Kreuz eins oder zwei an.')}
    ${tickliste(PLAN4, 2)}
    <div style="flex:1"></div>
    ${check(['Ich achte auf Stimme, Blick und Haltung.', 'Ich kann zuhören, wiederholen und dann meine Meinung sagen.', 'Ich kritisiere die Sache, nicht den Menschen.'])}
  `));

  s.push(seite(4, `
    <div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Für dich</span></div><h2>Meine Respekt-Werkzeuge</h2></div>
    <p class="lead">Das sind alle Werkzeuge aus diesem Heft. Kreuz deine drei wichtigsten an.</p>
    <div class="werkzeug">${WERKZEUGE.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${esc(t)}</b><i></i><span class="t">${esc(b)}</span></div>`).join('')}</div>
    <p class="lead"><b>Wenn Respekt fehlt:</b> Wirst du wegen deiner Herkunft, deiner Sprache, deiner Religion, deines Aussehens, einer Behinderung oder deiner Familie immer wieder schlecht behandelt? Oder siehst du, dass es jemand anderem passiert?</p>
    <div class="nie">Es ist nicht deine Schuld.<span>Niemand darf dich schlecht behandeln, weil du so bist, wie du bist. Hol dir Hilfe. Du musst das nicht allein lösen.</span></div>
    <div class="hilfeseite">
      <div><span class="e">🧑‍🏫</span><span><b>Klassenlehrerin oder Klassenlehrer</b><span class="t">jeden Schultag</span></span></div>
      <div><span class="e">🧡</span><span><b>SePAS in deiner Schule</b><span class="t">hört zu und hilft weiter</span></span></div>
      <div><span class="e">📞</span><span><b>Kinder- und Jugendtelefon 116&nbsp;111</b><span class="t">kostenlos und anonym</span></span></div>
      <div><span class="e">💻</span><span><b>BEE SECURE Helpline 8002&nbsp;1234</b><span class="t">bei Hass und Hetze im Netz</span></span></div>
      <div><span class="e">🚨</span><span><b>Notruf 112</b><span class="t">bei Gefahr, sofort</span></span></div>
      <div><span class="e">🤝</span><span><b>Eine Person, der du vertraust</b><span class="t">Freundin, Freund, Familie, Trainer</span></span></div>
    </div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end;gap:10mm">${peep('nu:k4-team', 44)}${peep('f:u-nele', 40)}${peep('gr:k3-mutig', 44)}</div>
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // S. 1: Fragen-Karten (1.1 und 2.3)
  b.push(raster('Fragen-Karten', 'Übung 1.1 und 2.3 · ein Satz pro Paar · nur harmlose Fragen, jeder darf „weiter“ sagen', FRAGEN.map(([e, w]) => karte('Frage', vi[0], vi[1], 'Übung 1.1 · 2.3', { e, w }, 'text'))));
  // S. 2: Rätsel-Karten, drei Sätze zu je vier Karten
  const rk = (n, [h1, h2]) => `<div class="karte text"><div class="band" style="background:${or[1]};color:${or[0]}"><span>Hinweis-Karte ${n}</span><span>Übung 1.3</span></div><div class="e">🚌</div><div class="w" style="font-size:12.5pt">${esc(h1)}</div><div class="w" style="font-size:12.5pt">${esc(h2)}</div><div class="s">Nicht zeigen, nur vorlesen.</div></div>`;
  b.push(raster('Rätsel in Teilen: Hinweis-Karten', 'Übung 1.3 · jede Gruppe bekommt je eine Karte 1, 2, 3 und 4 · für sechs Gruppen zweimal drucken', [0, 1, 2].flatMap(() => RAETSEL.map((h, i) => rk(i + 1, h)))));
  // S. 3: Team-Karten
  const tk = ([e, t, f, z]) => `<div class="karte" style="background:${z}"><div class="band" style="background:#fff;color:${f}"><span>Team-Karte</span><span>Übung 2.1</span></div><div class="e" style="font-size:54pt">${e}</div><div class="w" style="color:${f}">${t}</div><div class="s">Nur ein Spiel. Am Ende legst du die Karte ab.</div></div>`;
  b.push(raster('Team-Karten', 'Übung 2.1 bis 2.4 · gut mischen, verdeckt ziehen lassen · für eine Klasse zweimal drucken', [0, 1, 2, 3, 4, 5].flatMap(() => TEAMS.map(tk))));
  // S. 4: Wand-Schilder Vorurteil und Beobachtung
  const halb = (l, hinweis) => `<section class="pm" style="padding:0;gap:0">${l.map(([e, t, u, f, z], j) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5mm;text-align:center;background:${z};${j === 0 ? 'border-bottom:0.4mm dashed #8f9a94' : ''}"><span style="font-family:'Noto Color Emoji';font-size:66pt;line-height:1">${e}</span><h1 style="font-size:54pt;color:${f}">${t}</h1><span style="font-size:18pt;color:${f}">${u}</span><span style="font-size:9pt;color:#5b6474">${hinweis}</span></div>`).join('')}</section>`;
  b.push(halb([['🗄️', 'Vorurteil', 'über alle in einer Gruppe', '#b23157', '#fbe3ea'], ['👀', 'Beobachtung', 'über einen Menschen in einem Moment', '#0b6b59', '#dcf2ec']], 'Übung 2.2 · an zwei gegenüberliegende Wände · Blatt in der Mitte durchschneiden'));
  // S. 5: Zahl-Karte für das Mitte-Experiment
  b.push(`<section class="pm"><p class="hinweis">Übung 3.1 · auf festes Papier drucken · flach in die Mitte des Stuhlkreises legen, ohne Strich und ohne Hinweis, wo oben ist</p>
    <div style="flex:1;display:grid;place-items:center"><span style="font:700 520pt/1 Bricolage;color:#1f2b4d">6</span></div></section>`);
  // S. 6: Standbild-Karten und Streit-Karten
  b.push(raster('Standbild-Karten und Streit-Karten', 'Übung 3.2 (orange, mit geheimem Grund) und 3.3 (violett) · Rollen nur per Karte', [
    ...STANDBILDER.map(([e, t, g]) => `<div class="karte text"><div class="band" style="background:${or[1]};color:${or[0]}"><span>Standbild</span><span>Übung 3.2</span></div><div class="e">${e}</div><div class="w" style="font-size:12.5pt">${esc(t)}</div><div class="s" style="border-top:0.3mm dashed #c9d0da;padding-top:1.5mm"><b>Geheimer Grund:</b> ${esc(g)}</div></div>`),
    ...STREIT.map(([e, w]) => karte('Streit', vi[0], vi[1], 'Übung 3.3', { e, w }, 'text')),
  ]));
  // S. 7: Haltungs-Karten und Chat-Karten
  b.push(raster('Haltungs-Karten und Chat-Karten', 'Übung 4.1 (grün) und 4.4 (rot) · ausschneiden', [
    ...HALTUNGEN.map(([e, w], i) => karte('Haltung ' + (i + 1), gr[0], gr[1], 'Übung 4.1', { e, w, s: 'Sag: „Ich sehe das anders.“ So, wie es hier steht.' })),
    ...CHATS.map(([m]) => karte('Chat', ro[0], ro[1], 'Übung 4.4', { e: '📱', w: m }, 'text')),
    ...[0, 1, 2].map(() => leerkarte('Chat', ro[0], ro[1], 'eigene Chat-Karte')),
  ]));
  // S. 8: Meinungs-Linie
  b.push(halb([['👍', 'Ja', 'Das finde ich auch.', '#0b6b59', '#dcf2ec'], ['👎', 'Nein', 'Das sehe ich anders.', '#b23157', '#fbe3ea']], 'Übung 4.2 · an die zwei Enden einer Linie im Raum · Blatt in der Mitte durchschneiden'));
  // S. 9: Angriffs-Karten und Werkzeug-Karten
  b.push(raster('Angriffs-Karten und Werkzeug-Karten', 'Übung 4.3 · ein Satz pro Gruppe · zwei Gruppen teilen sich einen Bogen', [
    ...UMBAU.map(([a, u]) => karte('Angriff', ro[0], ro[1], 'Übung 4.3', { e: '❌', w: '„' + a + '“', s: 'Ein Umbau-Beispiel: „' + u + '“' }, 'text')),
    ...ICH_TEILE.map(([e, w], i) => karte('Werkzeug ' + (i + 1), gr[0], gr[1], 'Übung 4.3', { e, w })),
    leerkarte('Angriff', ro[0], ro[1], 'eigene Angriffs-Karte'),
  ]));
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('introvertiert', 'zu Kapitel 1: wie verschieden Menschen sind und dass es kein „besser“ gibt'), vid('asch', 'zu Kapitel 2: wie stark eine Gruppe das eigene Urteil beeinflusst'), vid('solidaritaet', 'zu Kapitel 3: wie viel Mitgefühl und Hilfsbereitschaft in Menschen steckt')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  const loesung = 'Platz 1 Lea (Schach), Platz 2 Aylin (Tanzen), Platz 3 Noah (Gitarre), Platz 4 Tiago (Fußball). Weg: Lea links und Tiago rechts; Noah nicht neben Lea, also Platz 3, Aylin Platz 2; Platz 4 spielt Fußball; Noah Gitarre; die Person, die tanzt, sitzt neben Lea, also Aylin. Für Lea bleibt Schach.';
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #13 · für Lehrpersonen</div><h1>Respekt · vier Doppelstunden</h1>
    <p>Die Schüler suchen Gemeinsamkeiten über Unterschiede hinweg, erleben, wie schnell ein „wir“ und „die“ entsteht, prüfen Vorurteile mit der Zwei-Fragen-Probe, wechseln den Blick (sehen, wechseln, fragen) und üben, respektvoll zu widersprechen. Die Stunde in der Klasse ist das Erleben in der Gruppe. Die Online-Kapitel KP13-1 bis KP13-4 vertiefen danach allein, mit anderen Beispielen und denselben Merkwörtern.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Alle anders</b><br>Gemeinsamkeiten-Rennen mit Nähe-Messung · Gruppen-Wirbel · Rätsel in Teilen (Puzzle-Methode) · Der stille Kreis</div>
    <div ${kap(2)}><b>2 · Vorurteile erkennen</b><br>Team-Experiment (Kreise und Dreiecke) · Zwei-Fragen-Probe an den Wänden · Kennenlernen über die Grenze · Etiketten ablegen</div>
    <div ${kap(3)}><b>3 · Mich hineinversetzen</b><br>Mitte-Experiment (6 oder 9) · Standbild mit Geheimnis · Platz tauschen zu dritt · Rücken an Rücken</div>
    <div ${kap(4)}><b>4 · Respektvoll reden</b><br>Ton-Spiel · Echo-Gespräch an der Meinungs-Linie · Umbau-Werkstatt · 10-Sekunden-Pause · Hilfe-Seite</div>
  </div>
  <div class="box warn"><b>Bevor Sie beginnen.</b> In Ihrer Klasse sitzen Jugendliche mit vielen Herkünften, Sprachen, Religionen und Familienformen, manche mit Behinderung. Einige haben selbst Ausgrenzung oder Rassismus erlebt. Das Heft ist so gebaut, dass niemand zum Beispiel für eine Gruppe wird.
    <ul><li><b>Keine Gruppe vorführen.</b> Fragen Sie nie „Wer ist hier Muslim?“, „Wer kommt aus …?“ oder „Erzähl mal, wie das bei euch ist“. Niemand spricht für eine Gruppe. Wer von sich erzählen möchte, darf es freiwillig.</li>
    <li><b>Keine Klischees wiederholen.</b> Vorurteile werden im Heft an erfundenen Teams (Kreise und Dreiecke) und an harmlosen Gruppen geübt (Lehrer, Erwachsene, Fans). Sammeln Sie keine Vorurteile über echte Gruppen an der Tafel: Was einmal an der Tafel steht, bleibt hängen.</li>
    <li><b>Keine echten Merkmale von Kindern.</b> Gemeinsamkeiten werden nur über Vorlieben gesucht (Essen, Musik, Jahreszeit). Fragen nach Familie, Herkunft, Religion oder Körper kommen nicht vor. Jeder darf bei jeder Frage „weiter“ sagen.</li>
    <li><b>Wenn ein abwertender Spruch fällt:</b> sofort, ruhig und kurz stoppen („Das ist abwertend. Das sagen wir hier nicht.“), dann weiterarbeiten. Kein Verhör vor der Klasse, Gespräch danach allein. Bei wiederholter Diskriminierung gilt das Schutzkonzept Ihrer Schule (Klassenleitung, SePAS, Direktion).</li>
    <li><b>Wenn Betroffene sich melden:</b> zuhören, ernst nehmen, nicht relativieren („war sicher nicht so gemeint“). Der Satz „Es ist nicht deine Schuld“ gilt auch hier.</li></ul></div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Alle anders <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass Gemeinsamkeiten das Gefühl von Nähe verändern, dass jeder zu vielen wechselnden Gruppen gehört und dass verschiedene Menschen zusammen mehr schaffen. Merkwörter: anders ist nicht falsch; neugierig sein, fragen, verbinden.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6</li><li>Lose für die Paare (z. B. Zahlen doppelt); Fragen-Karten (Kartenbogen S. 1), ein Satz pro Paar; Stoppuhr</li><li>Rätsel-Karten (S. 2), ein Satz zu vier Karten pro Gruppe</li><li>Ein Stuhlkreis für den stillen Kreis</li></ul>
  ${zeitplan([
    ['0–5', `<b>Einstieg.</b> Kapitelseite S. 2. ${sag('Heute geht es darum, wie verschieden wir sind und was uns trotzdem verbindet. Ihr erzählt nur, was ihr erzählen wollt.')}`, 'Heft S. 2'],
    ['5–30', `<b>1.1 Gemeinsamkeiten-Rennen.</b> Paare per Los, möglichst nicht die besten Freunde. Vorhersage, Nähe vorher einkreisen, 3 Minuten Fragen-Karten, Striche zählen, Nähe nachher. Wenn Zeit ist: zweite Runde mit neuem Paar. Kurz sammeln: Bei wem ist die Zahl nachher höher? ${sag('Unterschiede sieht man sofort. Gemeinsamkeiten muss man suchen. Neugierig sein, fragen, verbinden.')}`, 'Lose, Fragen-Karten, Heft S. 3'],
    ['30–45', `<b>1.2 Gruppen-Wirbel.</b> Fünf Themen nacheinander rufen (Jahreszeit, Geschmack, morgens, Lieblingstier, Ferien). Gruppenfinden ohne Worte, nur mit Gesten. Nach jeder Runde: „Schaut euch um.“ Am Ende eintragen. ${sag('Niemand ist nur eine Gruppe. Und die Gruppen wechseln dauernd.')}`, 'Heft S. 4'],
    ['45–70', `<b>1.3 Rätsel in Teilen.</b> Vierergruppen, jede Person eine Hinweis-Karte. Vorhersage, eine Minute allein, dann nur reden, nicht zeigen. Zeit messen. Lösung: ${loesung} Bei Dreiergruppen nimmt eine Person zwei Karten. ${sag('Jede Person hatte ein Stück. Erst zusammen war es ganz.')}`, 'Rätsel-Karten, Heft S. 5'],
    ['70–88', `<b>1.4 Der stille Kreis.</b> Stuhlkreis, absolute Stille vereinbaren. Sie lesen langsam vor, mit Pausen: ${KREIS_SAETZE.map((t) => '„' + t + '“').join(' · ')}. Nach jedem Satz ein Atemzug, dann setzen sich alle. Danach im Heft eintragen und den Plan ankreuzen.`, 'Heft S. 6'],
    ['88–100', `<b>Kapitel-Check.</b> Kurz fragen: „Was hat euch überrascht?“ (freiwillig).`, 'Heft S. 6'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Beim Gemeinsamkeiten-Rennen kann es Paare geben, die sich nicht mögen. Bleiben Sie in der Nähe und beenden Sie notfalls das Paar ohne Aufsehen. Beim stillen Kreis nur die Sätze aus dem Heft verwenden: Sie sind so gewählt, dass sie fast alle betreffen und nichts Persönliches verraten. Ergänzen Sie keine Sätze zu Herkunft, Religion, Familie oder Gesundheit. Wer sitzen bleibt, wird nicht angesprochen. Beim Gruppen-Wirbel achten Sie auf Schüler im Rollstuhl oder mit eingeschränkter Bewegung: Die Gruppe kommt zu ihnen.</div>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Den Gruppen-Wirbel auf drei Runden kürzen. Beim stillen Kreis vier Sätze.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Ähnlichkeit und Sympathie: Wahrgenommene Ähnlichkeit, zum Beispiel in Einstellungen, erhöht die Sympathie (Byrne 1971, „The attraction paradigm“). · Viele Gruppen gleichzeitig: Wer Menschen in mehreren, sich überschneidenden Kategorien wahrnimmt, urteilt weniger nach einer einzigen Kategorie (Forschung zu „crossed categorization“ und multiplen Identitäten). · Puzzle-Methode: Elliot Aronson und Kollegen (1978, „The Jigsaw Classroom“); in Klassen, die so lernten, mochten sich Schüler aus verschiedenen Gruppen mehr. · Der stille Kreis ist eine Übung zur Verbundenheit, angelehnt an das Motiv „genau wie ich“ aus Übungen zum Mitgefühl.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Vorurteile erkennen <span>Doppelstunde · Heft S. 7–11</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben im Experiment, wie schnell Menschen „ihre“ Gruppe bevorzugen, unterscheiden Vorurteil und Beobachtung, prüfen Sätze mit der Zwei-Fragen-Probe (Für alle? Woher weiß ich das?) und erfahren, dass Kennenlernen Vorurteile kleiner macht.</p>
  <h3>Material</h3><ul><li>Heft S. 7–11</li><li>Team-Karten (Kartenbogen S. 3), gemischt, halb Kreis, halb Dreieck</li><li>Wand-Schilder Vorurteil und Beobachtung (S. 4)</li><li>Fragen-Karten (S. 1); ein Gong oder eine Glocke; eine Kiste für die Team-Karten</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7. Noch nichts über das Experiment verraten.`, 'Heft S. 7'],
    ['3–23', `<b>2.1 Team-Experiment.</b> Karten verdeckt ziehen lassen, sichtbar hinlegen, alle bleiben auf ihrem Platz. Vorhersage. Dann still und allein drei Entscheidungen zu je 10 Punkten. Auswertung mit geschlossenen Augen und Handzeichen; Sie zählen und sagen nur die Zahl. Nicht nach Teams auswerten und keine Siegerteams ausrufen. ${sag('Die Teams waren reiner Zufall. Und trotzdem halten viele schon zu „ihrem“ Team. So schnell entsteht ein Wir und ein Die. Das ist kein Fehler von euch. Das kann fast jedem passieren.')}`, 'Team-Karten, Heft S. 8'],
    ['23–43', `<b>2.2 Zwei-Fragen-Probe.</b> Die beiden Gesten einüben. Sie lesen die zehn Sätze vor; alle machen die Gesten und gehen zur Wand. Bei Vorurteilen: ein Gegenbeispiel sammeln. Lösung: Vorurteil sind ${SAETZE.map(([, v], i) => (v === 'V' ? i + 1 : null)).filter(Boolean).join(', ')}; Beobachtung sind ${SAETZE.map(([, v], i) => (v === 'B' ? i + 1 : null)).filter(Boolean).join(', ')}. ${sag('Für alle? Woher weiß ich das? Schon diese zwei Fragen öffnen die Schublade.')}`, 'Wand-Schilder, Heft S. 9'],
    ['43–75', `<b>2.3 Kennenlernen über die Grenze.</b> Zwei Reihen, Kreise gegenüber Dreiecken (bei ungleicher Zahl sind Sie Gesprächspartner oder eine Person pausiert). Drei Runden zu je zwei Minuten mit Fragen-Karten, nach dem Gong rücken die Dreiecke weiter. Danach setzen, erneut Punkte verteilen, vergleichen. ${sag('Wer sich kennenlernt, braucht die Schublade weniger.')}`, 'Fragen-Karten, Gong, Heft S. 10'],
    ['75–88', `<b>2.4 Etiketten ablegen.</b> Kreis, jede Person legt die Karte mit dem Satz „Ich bin mehr als …“ in die Kiste. Ausschütteln, drei Atemzüge. Dann Plan ankreuzen.`, 'Kiste, Heft S. 11'],
    ['88–100', `<b>Kapitel-Check und Hilfe-Wege.</b> Die Hilfe-Leiste vorlesen.`, 'Heft S. 11'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Das Team-Experiment kann kurz Rivalität erzeugen. Vermeiden Sie Wettkämpfe zwischen den Teams und lösen Sie die Teams am Ende der Stunde sichtbar auf (2.4). Schüler, die sich in der Schule ohnehin als „die anderen“ erleben, können das Experiment als vertraut empfinden; bleiben Sie bei der Botschaft: Das ist ein menschlicher Mechanismus, kein Urteil über Personen. Bei der Zwei-Fragen-Probe keine eigenen Beispiele über echte Gruppen ergänzen und auch keine aus der Klasse aufnehmen. Kommt doch ein Klischee über eine echte Gruppe, nicht diskutieren, sondern die Probe darauf anwenden und weitergehen.</div>
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Bei der Zwei-Fragen-Probe sechs Sätze. Beim Kennenlernen zwei Runden.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Paradigma der minimalen Gruppen: Tajfel, Billig, Bundy und Flament (1971) teilten Jugendliche nach einem belanglosen Kriterium ein; beim Verteilen von Punkten an Unbekannte bevorzugten viele die eigene Gruppe, obwohl sie selbst nichts davon hatten. Daraus entstand die Theorie der sozialen Identität (Tajfel und Turner). · Kontakthypothese: Gordon Allport (1954, „The Nature of Prejudice“); Bedingungen: gleicher Status, gemeinsames Ziel, Kooperation, Unterstützung durch Autoritäten. Eine Metaanalyse über 515 Studien zeigte, dass Kontakt Vorurteile im Mittel verringert (Pettigrew und Tropp 2006). · Vorurteile als „Schubladen“: Kategorisieren ist eine normale Leistung des Gehirns; problematisch wird es, wenn es zu festen, abwertenden Urteilen über ganze Gruppen führt.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Mich hineinversetzen <span>Doppelstunde · Heft S. 12–16</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass verschiedene Standpunkte zu verschiedenen Wahrnehmungen führen, unterscheiden Verhalten und Grund, wechseln im Rollenspiel den Blick (sehen, wechseln, fragen) und erfahren: Verstehen heißt nicht recht geben.</p>
  <h3>Material</h3><ul><li>Heft S. 12–16</li><li>Zahl-Karte „6“ (Kartenbogen S. 5) und eine Tasse mit einem Bild oder Aufkleber auf nur einer Seite</li><li>Standbild-Karten und Streit-Karten (S. 6)</li><li>Pro Dreiergruppe zwei leere Blätter als „Plätze“</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 12.`, 'Heft S. 12'],
    ['3–18', `<b>3.1 Mitte-Experiment.</b> Stuhlkreis, Karte und Tasse in der Mitte (Bild zu einer Hälfte des Kreises gedreht). Vorhersage, still ankreuzen, Hände heben, dann Platz mit dem Gegenüber tauschen. ${sag('Beide hatten recht. Jeder sieht von seinem Platz aus etwas anderes.')}`, 'Zahl-Karte, Tasse, Heft S. 13'],
    ['18–48', `<b>3.2 Standbild mit Geheimnis.</b> Gruppen zu drei bis vier. Eine Gruppe nach der anderen baut ihr Standbild; die Klasse sammelt Gründe (Sie zählen an der Tafel mit Strichen), dann löst die Gruppe auf. Vier bis sechs Standbilder. ${sag('Was ich sehe, ist nicht immer der Grund. Sicher weiß ich es erst, wenn ich frage.')}`, 'Standbild-Karten, Heft S. 14'],
    ['48–80', `<b>3.3 Platz tauschen.</b> Die drei Schritte zeigen und einmal mit einer freiwilligen Person vorspielen (Sie sind B). Dann Dreiergruppen mit Streit-Karten, drei Runden, Rollen wechseln. Zum Schluss: „Was war schwer am Platz des anderen?“ ${sag('Ich kann dich verstehen und trotzdem anders denken.')}`, 'Streit-Karten, Blätter, Heft S. 15'],
    ['80–92', `<b>3.4 Rücken an Rücken.</b> Paare wählen selbst: Rücken an Rücken oder gegenüber ohne Berührung. Zwei Minuten still, Sie geben Anfang und Ende mit einem leisen Ton.`, 'Heft S. 16'],
    ['92–100', `<b>Plan und Kapitel-Check.</b>`, 'Heft S. 16'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Die Standbild-Szenen sind alltäglich und erfunden. Niemand spielt eine echte Person aus der Schule, und die geheimen Gründe bleiben harmlos. Wenn jemand bei einer Szene merklich betroffen reagiert (zum Beispiel „allein in der Pause“), nicht nachfragen, später allein ansprechen. Bei „Rücken an Rücken“ ist Berührung freiwillig; Paare dürfen sich die Variante ohne Berührung aussuchen, ohne Begründung.</div>
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Drei Standbilder statt sechs. Beim Platz-Tauschen zwei Runden.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Perspektivenübernahme: Piaget und Inhelder (1956) zeigten mit dem Drei-Berge-Versuch, wie Kinder lernen, dass andere von einem anderen Standort anderes sehen. Das Mitte-Experiment überträgt die Idee auf die Klasse. · Fundamentaler Attributionsfehler: Wir erklären das Verhalten anderer eher mit ihrer Person als mit der Situation (Ross 1977). Das Standbild macht die Lücke zwischen Verhalten und Grund sichtbar. · Wer sich bewusst in eine Person hineinversetzt, empfindet mehr Mitgefühl und hilft eher (Batson und Kollegen, z. B. Toi und Batson 1982). · Rollentausch (Platz tauschen) stammt aus dem Psychodrama und wird in der Streitschlichtung genutzt.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Respektvoll reden <span>Doppelstunde · Heft S. 17–22</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, wie Stimme und Körper eine Aussage verändern, üben das Echo-Gespräch (zuhören, wiederholen, Meinung sagen), unterscheiden Angriff auf den Menschen und Kritik an der Sache, bauen Angriffe mit den drei Teilen der Ich-Botschaft um und üben eine kurze Pause vor der Antwort, auch im Chat.</p>
  <h3>Material</h3><ul><li>Heft S. 17–22</li><li>Haltungs-Karten und Chat-Karten (Kartenbogen S. 7)</li><li>Schilder Ja und Nein (S. 8) an den Enden einer Linie im Raum (Klebeband)</li><li>Angriffs- und Werkzeug-Karten (S. 9), ein halber Bogen pro Gruppe</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 17.`, 'Heft S. 17'],
    ['3–18', `<b>4.1 Ton-Spiel.</b> Vorhersage. Sechs Freiwillige nacheinander, je eine Haltungs-Karte, immer derselbe Satz. Die Klasse zeigt die Nummer mit den Fingern. Zum Schluss: Welche Haltungen sind respektvoll? (1 und 6.) ${sag('Derselbe Satz, sechs Wirkungen. Stimme, Blick und Haltung reden mit.')}`, 'Haltungs-Karten, Heft S. 18'],
    ['18–48', `<b>4.2 Echo-Gespräch.</b> Meinungs-Linie mit zwei oder drei Sätzen aus dem Heft; Paare bilden sich über die Linie hinweg. Runde 1 frei (2 Minuten), Runde 2 mit Echo-Regel (3 Minuten). Sie zeigen die Echo-Regel vorher einmal mit einer freiwilligen Person. Nach jeder Runde einkreisen. Kurz auswerten per Handzeichen. ${sag('Erst zeigen, dass ich dich verstanden habe. Dann sage ich, was ich denke.')}`, 'Schilder, Klebeband, Heft S. 19'],
    ['48–73', `<b>4.3 Umbau-Werkstatt.</b> Angriff und Sache an einem Beispiel zeigen. Gruppen zu dritt oder viert mit vier Angriffs-Karten und den drei Werkzeugen. Je Gruppe ein Umbau laut vor der Klasse, ruhig gesprochen. Danach die Verbinde-Aufgabe. Lösung: ${UMBAU_HEFT.map((i, n) => `${n + 1} → ${UMBAU_REIHE.indexOf(i) + 1}`).join(', ')}. ${sag('Klar in der Sache, freundlich zum Menschen.')}`, 'Angriffs- und Werkzeug-Karten, Heft S. 20'],
    ['73–88', `<b>4.4 10-Sekunden-Pause.</b> Sie lesen die drei Chat-Nachrichten nacheinander vor, jedes Mal leiten Sie die Pause an (4 ein, 6 aus, Schultern sinken), erst dann kreuzen alle an. Kurz besprechen, warum die mittlere Antwort meist weiterhilft.`, 'Chat-Karten, Heft S. 21'],
    ['88–100', `<b>Kapitel-Check und Hilfe-Seite.</b> Die Seite „Meine Respekt-Werkzeuge“ gemeinsam lesen, die Hilfe-Wege nennen, Raum des SePAS sagen.`, 'Heft S. 21–22'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Beim Ton-Spiel und in der Umbau-Werkstatt werden Angriffe nur von den Karten vorgelesen, nie gegen eine Person im Raum gerichtet; die Sätze sind bewusst mild und enthalten keine Schimpfwörter über Gruppen. Schüler, die Deutsch als Zweitsprache sprechen, dürfen beim Echo-Gespräch auch mit wenigen Wörtern oder in einer gemeinsamen Sprache wiederholen; es geht ums Verstehen, nicht um Grammatik. Die Meinungs-Sätze sind harmlos gewählt; nehmen Sie keine Sätze zu Religion, Politik oder Herkunft auf. Die Hilfe-Seite nennt Hilfe bei Diskriminierung. Wenn sich jemand meldet, gilt das Schutzkonzept der Schule.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Ton-Spiel mit vier Runden. Echo-Gespräch nur mit der Echo-Runde. In der Werkstatt nur die Verbinde-Aufgabe und zwei Umbauten laut.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Ich-Botschaften: Thomas Gordon (1970, „Parent Effectiveness Training“, deutsch „Familienkonferenz“). · Echo-Regel: angelehnt an das aktive Zuhören nach Carl Rogers und an den „kontrollierten Dialog“ aus der Kommunikations- und Paarberatung. · Stimme und Körper: Die oft zitierte Regel „7 % Worte, 93 % Körper“ (nach Mehrabian) gilt nur für eine sehr enge Versuchssituation; sagen Sie deshalb nur: Ton und Körper reden mit. · Die 10-Sekunden-Pause verbindet eine verlängerte Ausatmung mit einer Entscheidung erst nach der Pause; sie knüpft an Heft #06 (Ärger) an.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-13-Respekt-Heft', 'Kompass #13 Respekt · Heft', HEFT_CSS + RES_CSS, heft()],
  ['Kompass-13-Respekt-Karten', 'Kompass #13 Respekt · Karten', KARTEN_CSS + RES_CSS, karten()],
  ['Kompass-13-Respekt-Lehrer', 'Kompass #13 Respekt · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #13 · Respekt · für Lehrpersonen')],
]);
