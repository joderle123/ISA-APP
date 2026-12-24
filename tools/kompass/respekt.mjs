// KOMPASS #13 „Respekt“ – Fassung 6 (8.12.2026, Feedback der Lehrperson zu #01): Schülerheft, kleines Lehrerheft und Material
//   (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: alles klappt zu dritt (Lehrperson spielt mit, Rekord statt Wettbewerb), Ecken-Wirbel mit Namen statt Klassen-Wirbel,
//   Schubladen-Raten mit Steckbrief-Karten statt Team-Experiment (mit 3–5 Bekannten zeigt das Punkte-Verteilen den Effekt nicht verlässlich),
//   Zwei-Fragen-Probe mit drei Wänden (Vorurteil · Urteil · Beobachtung, nicht immer eindeutig), Schubladen-Treppe (Allport) mit Szenen-Karten,
//   echte Zwickmühlen mit Wechsel-Frage, Mitte-Experiment mit Übertrag (Geschmack · Fakt · Sicht), Ton-Spiel mit drei Kanälen,
//   Echo-Gespräch zu dritt mit Echo-Prüfer, Chat-Antworten mit Wechsel-Frage. Ich-Botschaften gehören hierher (#06, #09, #13).
// Vier Kapitel à Doppelstunde: 1 Alle anders · 2 Vorurteile erkennen · 3 Mich hineinversetzen · 4 Respektvoll reden
//   node tools/kompass/respekt.mjs [<zielordner>]        (Standard: offline/kompass)
// Schutzregeln: keine Gruppe wird vorgeführt, keine Klischees über echte Gruppen, keine echten Merkmale von Jugendlichen der Gruppe.
// Darum: Gemeinsamkeiten nur über Vorlieben, Vorurteile an erfundenen Personen und harmlosen Gruppen (Fans, Gamer, Erwachsene), Rollen nur per Karte.
import { join } from 'node:path';
import { HIER, esc, fall, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { IPAD_BOX } from './zwickmuehlen.mjs';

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
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '13', thema: 'Respekt', KAP, peep, fussText: 'Anders ist nicht falsch. Hilfe: Klassenlehrer/in, SePAS, 116 111' });

// Seitenzahlen im Heft: merk('x') auf einer Seite, S('x') liefert sie (zwei Durchläufe von heft())
let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

// Material: Reihenfolge = Reihenfolge im Kurs
const MATERIAL = [
  ['fragen', 'Fragen-Karten', '1.1', 'rennen', 1, 'ein Satz pro Paar · ausschneiden'],
  ['ecken', 'Ecken-Schilder A–D', '1.2 · 2.4', 'wirbel', 1, 'in vier Ecken des Raums hängen · auch für Übung 2.4'],
  ['raetsel', 'Hinweis-Karten „Rätsel in Teilen“', '1.3', 'raetsel', 1, 'ein Satz (Karte 1–4) pro Gruppe · ausschneiden'],
  ['steckbrief', 'Steckbrief-Karten', '2.1', 'schublade', 2, 'ein Satz pro Gruppe · ausschneiden · in der Mitte nach hinten falten'],
  ['waende', 'Wand-Schilder Vorurteil · Urteil · Beobachtung', '2.2', 'probe', 2, 'an drei Wände hängen · Streifen auseinanderschneiden'],
  ['szenen', 'Szenen-Karten „Schubladen-Treppe“', '2.3', 'treppe', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['zahl', 'Zahl-Karte „6“', '3.1', 'mitte', 3, 'auf festes Papier · Quadrat ausschneiden · flach in die Mitte legen'],
  ['standbild', 'Standbild-Karten', '3.2', 'standbild', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['streit', 'Streit-Karten', '3.3', 'platz', 3, 'ein Satz pro Dreiergruppe · ausschneiden'],
  ['plaetze', 'Platz-Schilder A und B', '3.3', 'platz', 3, 'ein Paar pro Dreiergruppe · auf den Boden legen'],
  ['haltung', 'Haltungs-Karten', '4.1', 'ton', 4, 'ein Satz pro Gruppe · ausschneiden'],
  ['janein', 'Schilder „Ja“ und „Nein“', '4.2', 'echo', 4, 'an die zwei Enden einer Linie im Raum'],
  ['angriff', 'Angriffs-Karten', '4.3', 'umbau', 4, 'ein Satz pro Gruppe · ausschneiden'],
  ['werkzeug', 'Werkzeug-Karten „Ich-Botschaft“', '4.3', 'umbau', 4, 'ein Satz pro Gruppe · ausschneiden'],
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte
// Kapitel 1: nur harmlose Vorlieben, nichts über Herkunft, Religion, Familie oder Körper
const FRAGEN = [['🍕', 'Was isst du am liebsten?'], ['🐾', 'Hund, Katze oder gar kein Tier?'], ['🌅', 'Bist du morgens gleich wach oder eher müde?'], ['🌦️', 'Was ist deine Lieblingsjahreszeit?'],
  ['🎵', 'Welche Musik hörst du gern?'], ['⚽', 'Was machst du gern in der Freizeit?'], ['🍫', 'Süß oder salzig?'], ['🎬', 'Welche Serie oder welchen Film magst du?'],
  ['📚', 'Welches Schulfach magst du am liebsten?'], ['🕷️', 'Wovor ekelst du dich?'], ['🎮', 'Welches Spiel spielst du gern?'], ['🏖️', 'Berge, Meer oder Stadt?']];
// Ecken-Wirbel: Thema und vier Ecken A–D
const WIRBEL = [
  ['🌦️', 'Jahreszeit', [['🌸', 'Frühling'], ['☀️', 'Sommer'], ['🍂', 'Herbst'], ['❄️', 'Winter']]],
  ['😋', 'Geschmack', [['🍬', 'süß'], ['🥨', 'salzig'], ['🍋', 'sauer'], ['🌶️', 'scharf']]],
  ['🌅', 'Morgens', [['🐓', 'gleich wach'], ['😴', 'eher müde'], ['☕', 'erst nach dem Frühstück'], ['🤷', 'mal so, mal so']]],
  ['🐾', 'Tier', [['🐶', 'Hund'], ['🐱', 'Katze'], ['🐠', 'anderes'], ['🚫', 'keins']]],
  ['🏖️', 'Ferien', [['⛰️', 'Berge'], ['🌊', 'Meer'], ['🏙️', 'Stadt'], ['🏠', 'zu Hause']]],
  ['🎧', 'Freizeit', [['🌳', 'draußen'], ['🎮', 'am Bildschirm'], ['🏃', 'Sport'], ['🎨', 'etwas machen']]],
];
// Rätsel in Teilen (Puzzle-Methode): Lösung Platz 1 Lea (Schach), 2 Aylin (Tanzen), 3 Noah (Gitarre), 4 Tiago (Fußball)
const HOBBYS = [['♟️', 'Schach'], ['💃', 'Tanzen'], ['🎸', 'Gitarre'], ['⚽', 'Fußball']];
const RAETSEL = [
  ['Lea sitzt ganz links, auf Platz 1.', 'Lea spielt nicht Gitarre.'],
  ['Tiago sitzt ganz rechts, auf Platz 4.', 'Noah spielt Gitarre.'],
  ['Noah sitzt nicht neben Lea.', 'Aylin sitzt neben Noah.'],
  ['Die Person auf Platz 4 spielt Fußball.', 'Die Person, die tanzt, sitzt direkt neben Lea.'],
];
const RAETSEL_BERICHT = [['📢', 'Ich habe meine Hinweise laut vorgelesen.'], ['❓', 'Ich habe nachgefragt.'], ['💡', 'Ich habe eine Lösung vorgeschlagen.'], ['👂', 'Ich habe gewartet, bis jemand fertig war.'], ['🔁', 'Ich habe einen Fehler gefunden.'], ['✍️', 'Ich habe in den Bus eingetragen.']];
const KREIS_SAETZE = ['Ich war schon mal nervös vor einem Test.', 'Ich habe schon mal gelacht, bis mir der Bauch wehtat.', 'Ich habe schon mal jemanden vermisst.', 'Ich war schon mal neu in einer Gruppe.', 'Ich freue mich, wenn mich jemand lobt.', 'Ich habe schon mal etwas Schweres gelernt.', 'Ich habe mich schon mal über etwas Ungerechtes geärgert.'];
const PLAN1 = [['❓', 'jemanden fragen, was er gern macht'], ['🔗', 'drei Gemeinsamkeiten mit jemandem finden'], ['🍽️', 'mich in der Pause zu jemand Neuem setzen'], ['🗣️', 'ein Wort in einer anderen Sprache lernen'], ['🧩', 'in der Gruppenarbeit alle fragen'], ['👋', 'jemanden grüßen, den ich wenig kenne']];

// Kapitel 2
// Steckbriefe: [Zeichen, Name, Etikett, [[Frage, [Optionen], Index der Lösung]], Überraschung]
const STECKBRIEFE = [
  ['🛹', 'Jonas, 14', 'fährt jeden Tag Skateboard.', [['Lieblingsfach', ['Sport', 'Mathe', 'Kunst'], 0], ['Musik', ['Rap', 'Klassik', 'Rock'], 1], ['Am Samstag', ['Skatepark', 'hilft im Café', 'schläft lange'], 1]], 'Er spielt Cello in der Musikschule.'],
  ['📚', 'Lara, 13', 'trägt eine Brille und liest viel.', [['Lieblingsfach', ['Deutsch', 'Sport', 'Informatik'], 1], ['Musik', ['leise Musik', 'Rock', 'Pop'], 1], ['Am Samstag', ['liest', 'Handballspiel', 'zockt'], 1]], 'Sie hat in ihrem Handballteam die meisten Tore geworfen.'],
  ['🎮', 'Sam, 15', 'spielt jeden Abend am Computer.', [['Lieblingsfach', ['Informatik', 'Biologie', 'Sport'], 1], ['Musik', ['Elektro', 'Blasmusik', 'Rap'], 1], ['Am Samstag', ['zockt', 'angelt mit Opa', 'schläft lange'], 1]], 'Er spielt Trompete in der Musikgesellschaft.'],
  ['👵', 'Rita, 72', 'ist Oma von fünf Enkeln.', [['Früher Beruf', ['Köchin', 'Ingenieurin', 'Lehrerin'], 1], ['Musik', ['Schlager', 'Rock', 'Klassik'], 1], ['Am Samstag', ['backt Kuchen', 'fährt Motorrad', 'strickt'], 1]], 'Sie hat ihren Motorradführerschein mit 65 gemacht.'],
];
const TIPP_QUELLEN = [['📺', 'aus Filmen, Serien oder Videos'], ['👥', 'von dem, was andere sagen'], ['🙋', 'von Menschen, die ich kenne'], ['⚡', 'einfach aus dem Bauch']];
// [Satz, V = Vorurteil, U = Urteil über einen Menschen, B = Beobachtung, Hinweis für die Lehrperson]
const SAETZE = [
  ['Die Fans vom anderen Verein sind alle unfair.', 'V', '„alle“: eine ganze Gruppe'],
  ['Mia war heute als Erste fertig.', 'B', 'ein Mensch, ein Moment, man kann es sehen'],
  ['Noah ist faul.', 'U', 'ein Mensch, aber kein Beweis: Was genau hat er getan?'],
  ['Erwachsene verstehen nichts von Spielen.', 'V', 'eine ganze Gruppe'],
  ['Tom ist unhöflich. Er hat heute nicht gegrüßt.', 'U', 'Beobachtung (nicht gegrüßt) plus Urteil (unhöflich). Vielleicht hat er niemanden gesehen.'],
  ['Wir haben gefragt: 14 von 20 in der Klasse mögen Pizza.', 'B', 'über eine Gruppe, aber gezählt: kein Vorurteil'],
  ['Die Neue ist bestimmt eingebildet.', 'U', 'ein Mensch, „bestimmt“ ist geraten'],
  ['Gamer sind alle unsportlich.', 'V', 'eine ganze Gruppe'],
  ['Ben hat heute in der Pause allein gesessen.', 'B', 'Beobachtung. „Ben hat keine Freunde“ wäre ein Urteil.'],
  ['Lehrer haben immer Lieblingsschüler.', 'V', '„immer“: alle Lehrer'],
];
const DREI = [['V', '🗄️', 'Vorurteil', 'über alle in einer Gruppe: „Die … sind alle …“', '#b23157', '#fbe3ea'], ['U', '⚖️', 'Urteil', 'über einen Menschen, ohne Beweis: „Noah ist faul.“', '#a35f00', '#fdf0d8'], ['B', '👀', 'Beobachtung', 'was man sehen oder zählen kann: „Noah hat heute keine Hausaufgaben.“', '#0b6b59', '#dcf2ec']];
// Schubladen-Treppe (nach Allport 1954): [Zeichen, Stufe, Beispiel]
const TREPPE = [['💭', 'Denken', '„Die sind alle …“'], ['💬', 'Reden', 'Sprüche und Witze über „die“'], ['🚶', 'Meiden', 'nicht neben „denen“ sitzen'], ['🚫', 'Ausschließen', 'nicht mitmachen lassen, schlechter behandeln'], ['👊', 'Angreifen', 'beschimpfen, schubsen']];
// Szenen-Karten: [Text, Stufe]
const SZENEN = [
  ['Leon denkt: „Die aus der Parallelklasse sind alle Streber.“', 1],
  ['Im Gruppenchat macht einer einen Witz über die Neuen. Alle schicken 😂.', 2],
  ['In der Kantine setzt sich niemand an den Tisch der Neuen.', 3],
  ['Kim wird beim Sport nie gewählt. „Die vom Dorf können nicht kicken.“', 4],
  ['Nach dem Spiel werden Fans des anderen Vereins beschimpft und geschubst.', 5],
  ['Sara sagt über die Leisen: „Mit denen kann man eh nichts anfangen.“', 2],
  ['Tom sagt bei der Gruppenarbeit: „Nicht mit dem. Der kann eh nichts.“', 4],
  ['Ein Junge macht einen Umweg, um nicht an „den Komischen“ vorbeizugehen.', 3],
];
const STOPP_IDEEN = [['🙅', 'nicht mitlachen'], ['🗣️', '„Hör auf, das ist nicht okay.“'], ['🤝', 'die Person einladen'], ['❓', '„Woher weißt du das?“'], ['🧑‍🏫', 'Hilfe holen']];
// Zwickmühlen: kurz, Text, Antworten A–C (D = eigene Idee), Werte, Wechsel-Frage (nur im Lehrerheft)
const DILEMMAS = [
  { kurz: 'Der Witz im Chat', t: 'In eurem Gruppenchat schickt Leon einen Witz über die Neue. Alle schicken 😂. Leon ist dein bester Freund.', o: ['Ich schicke auch ein 😂.', 'Ich schreibe nichts.', 'Ich schreibe: „Find ich nicht witzig.“', 'eigene Idee'], w: [['🤝', 'Freundschaft'], ['⚖️', 'Fairness']], wechsel: 'Und wenn die Neue auch in dem Chat ist und alles liest?' },
  { kurz: 'Die Mannschaft', t: 'Ihr wählt Teams für das Turnier. Alle sagen, wer mit Ben spielt, wird ausgelacht. Ben spielt gut. Du bist mit Wählen dran.', o: ['Ich wähle Ben.', 'Ich wähle jemand anderen.', 'Ich frage die anderen, warum sie lachen.', 'eigene Idee'], w: [['⭐', 'dazugehören'], ['⚖️', 'Fairness']], wechsel: 'Und wenn du selbst erst seit einer Woche in der Gruppe bist?' },
  { kurz: 'Der Trainer', t: 'Dein Trainer sagt vor allen: „Die aus Hinterdorf sind halt langsam.“ Zwei aus deinem Team kommen aus Hinterdorf. Du willst am Samstag spielen.', o: ['Ich sage nichts.', 'Ich rede nach dem Training allein mit ihm.', 'Ich sage sofort: „Das stimmt nicht.“', 'eigene Idee'], w: [['⚽', 'spielen dürfen'], ['🦁', 'Mut']], wechsel: 'Und wenn die zwei dich bitten, nichts zu sagen?' },
];
const DILEMMAS_EXTRA = [['Beim Familienessen erzählt dein Onkel einen Witz über „die aus dem Süden“. Alle lachen.', 'Und wenn dein kleiner Bruder mithört?'], ['Deine Freundin will die Neue nicht in eure Gruppe lassen: „Die passt nicht zu uns.“', 'Und wenn du die Neue auch noch nicht kennst?']];
const PLAN2 = [['🔍', 'bei „alle“ und „immer“: zwei Fragen stellen'], ['🙅', 'bei Witzen über andere: nicht mitlachen'], ['💬', 'ein Gegenbeispiel sagen'], ['🤝', 'jemanden kennenlernen, über den ich nur Sprüche kenne'], ['🗄️', 'merken, wenn ich selbst eine Schublade aufmache'], ['🛑', 'auf der unteren Stufe stoppen']];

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
// Mitte-Experiment, Übertrag: [Streit, G = Geschmack, F = Fakt, S = Sicht]
const WER_RECHT = [
  ['Lina findet den Film langweilig. Tom findet ihn spannend.', 'G'],
  ['Ali sagt, der Bus fährt um 7:10. Mia sagt, um 7:20.', 'F'],
  ['Sara denkt, Ben lacht über sie. Ben sagt, er lacht über ein Video.', 'S'],
  ['Tim sagt, er saß zuerst auf dem Platz. Jana sagt, sie war zuerst da.', 'F'],
  ['Kim findet, die Gruppe hat sie vergessen. Die anderen dachten, sie wollte nicht mitkommen.', 'S'],
];
const STREIT = [
  ['🪑', 'Du sitzt auf einem Platz. Jemand sagt: „Das ist meiner!“'], ['⚽', 'Du hast den Ball verloren, den du geliehen hattest.'], ['🎧', 'Im Bus hört jemand laut Musik. Du willst lesen.'],
  ['📋', 'Bei der Gruppenarbeit will einer alles allein bestimmen.'], ['🍪', 'Dein Bruder hat deine Kekse gegessen.'], ['📺', 'Du willst Fußball schauen. Deine Mutter will die Nachrichten sehen.'],
];
const BLICK = [['👀', 'Sehen', 'Was ist wirklich passiert? Nur die Fakten.'], ['🔄', 'Wechseln', 'Stell dich auf den Platz des anderen. Was weiß, will und fühlt er?'], ['❓', 'Fragen', '„Wie siehst du das?“']];
const PLAN3 = [['👀', 'erst klären: Was ist wirklich passiert?'], ['🔄', 'bei Streit an den Platz des anderen denken'], ['❓', 'fragen: „Wie siehst du das?“'], ['🤝', 'verstehen, auch wenn ich anders denke'], ['🧩', 'mir einen zweiten Grund überlegen'], ['🎨', 'Geschmack, Fakt oder Sicht? erst prüfen']];

// Kapitel 4
const HALTUNGEN = [['🙂', 'freundlich'], ['🙄', 'genervt'], ['😏', 'von oben herab'], ['😟', 'unsicher'], ['😠', 'wütend'], ['😌', 'ruhig und klar']];
const KANAELE = [['🗣️', 'Stimme und Körper', 'Runde 1 und 2'], ['👂', 'nur Stimme', 'Runde 3 und 4: Die anderen schließen die Augen.'], ['🧍', 'nur Körper', 'Runde 5 und 6: Du sagst den Satz ohne Ton.']];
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
const ICH_TEILE = [['📍', 'Was ist passiert?', 'Nur die Sache, ohne „immer“ und „nie“.'], ['💭', 'Wie geht es mir?', '„Das ärgert mich.“ „Ich kann nicht …“'], ['🙏', 'Was wünsche ich mir?', '„Bitte …“ „Kannst du …?“']];
// Chat: Nachricht, vier Antworten, Wechsel-Frage
const CHATS = [
  ['Deine Idee für den Ausflug ist voll dumm 🙄', ['Was gefällt dir daran nicht?', 'Deine war auch nicht besser.', 'Ok 👍', 'Erst mal nichts. Morgen reden.'], 'Und wenn das in der Klassengruppe steht, wo alle mitlesen?'],
  ['Warum hast du mich nicht ins Team genommen??', ['Wir waren schon fünf. Nächstes Mal gern.', 'Weil du immer alles bestimmst.', 'Sorry, ich habe nicht nachgedacht.', 'nichts antworten'], 'Und wenn es wirklich stimmt, dass die Person immer alles bestimmt?'],
  ['Du hast echt keine Ahnung von Fußball.', ['Kann sein. Wer ist dein Lieblingsspieler?', 'Und du keine von Mathe.', '😂😂😂', 'Lass mich in Ruhe.'], 'Und wenn das schon der fünfte Spruch heute ist?'],
];
const PLAN4 = [['🙂', 'auf meinen Ton und meinen Blick achten'], ['🔁', '„Du meinst also …“ sagen, bevor ich widerspreche'], ['🔧', 'die Sache kritisieren, nicht den Menschen'], ['💬', 'eine Ich-Botschaft sagen, wenn mich etwas stört'], ['🌬️', 'im Chat: lesen, atmen, dann schreiben'], ['👂', 'andere ausreden lassen']];
const WERKZEUGE = [
  ['🌉', 'Brücken bauen', 'neugierig sein, fragen, verbinden'], ['🧩', 'Viele Gruppen', 'niemand ist nur eine Gruppe'], ['🔍', 'Zwei-Fragen-Probe', 'Für alle? Woher weiß ich das?'],
  ['💬', 'Gegenbeispiel', '„Das stimmt nicht für alle.“'], ['🛑', 'Früh stoppen', 'auf der unteren Stufe der Treppe'], ['⚖️', 'Zwickmühle', 'Was gewinne ich, was verliere ich?'],
  ['👀', 'Sehen, wechseln, fragen', 'den Blick wechseln'], ['🎨', 'Geschmack, Fakt, Sicht', 'Wer hat recht? Erst prüfen.'], ['🧠', 'Zweiter Grund', 'Verhalten ist nicht der Grund'],
  ['🙂', 'Ton und Körper', 'ruhig, offen, klar'], ['🔁', 'Echo', 'zuhören, wiederholen, Meinung sagen'], ['🔧', 'Sache, nicht Mensch', 'Kritik ohne Angriff'],
];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const RES_CSS = `
.gehoer { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; } .gehoer .zeichnen { height: 39mm; min-height: 0; }
.gehoer.kreise > div { display: flex; align-items: center; gap: 1.6mm; font-size: 9.8pt; } .gehoer.kreise b { margin-right: auto; color: var(--k); } .gehoer.kreise span { width: 6.2mm; height: 6.2mm; border: .35mm solid var(--k); border-radius: 50%; display: grid; place-items: center; color: var(--k); font-weight: 700; font-size: 9pt; }
.ai { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.ai > div { border-radius: 4mm; padding: 2.6mm 4mm; display: grid; grid-template-columns: 12mm 1fr; gap: 0 2.5mm; align-items: center; }
.ai .e { font-size: 22pt; grid-row: span 2; text-align: center; } .ai b { font: 700 13pt 'Bricolage'; } .ai span.t { font-size: 9.8pt; }
.ai.drei { grid-template-columns: repeat(3, 1fr); } .ai.drei > div { grid-template-columns: 1fr; text-align: center; justify-items: center; padding: 2.4mm 3mm; } .ai.drei .e { grid-row: auto; font-size: 18pt; } .ai.drei span.t { font-size: 9pt; }
.stufen { display: grid; gap: 2.5mm; flex: none; }
.stufen > div { border-radius: 3.5mm; padding: 2.6mm 3mm; display: grid; gap: .8mm; color: #fff; align-content: start; }
.stufen .sn { font: 700 16pt/1 'Bricolage'; opacity: .85; } .stufen .e { font-size: 15pt; }
.stufen b { font: 700 12pt 'Bricolage'; } .stufen .bsp { font-size: 9.6pt; }
.merkw { display: flex; justify-content: center; gap: 3mm; flex-wrap: wrap; flex: none; }
.merkw span { background: var(--k); color: #fff; border-radius: 99px; padding: 1.4mm 5mm; font: 700 11pt 'Bricolage'; }
.naehe { display: grid; grid-template-columns: 38mm 1fr; gap: 2mm 3mm; align-items: center; background: var(--kz); border-radius: 3.5mm; padding: 2.6mm 4mm; flex: none; }
.naehe b { font: 700 10.5pt 'Bricolage'; color: var(--k); }
.naehe .reihe { display: flex; align-items: center; gap: 3mm; }
.naehe .reihe span.n { width: 8.5mm; height: 8.5mm; border-radius: 50%; border: 0.45mm solid var(--k); background: #fff; display: grid; place-items: center; font: 700 10.5pt 'Bricolage'; color: var(--k); }
.naehe .reihe .pol { font-size: 9pt; color: var(--leise); }
/* 1.1 Rennen */
table.rennen { width: 100%; border-collapse: collapse; flex: none; }
table.rennen th { font: 700 8pt 'Bricolage'; color: var(--k); text-align: left; padding: 0 1.5mm 1mm; text-transform: uppercase; letter-spacing: .04em; }
table.rennen td { border-top: 0.3mm solid var(--linie); padding: 1.8mm 1.5mm; vertical-align: middle; }
table.rennen td.r { font: 700 11pt 'Bricolage'; color: var(--k); width: 20mm; white-space: nowrap; }
table.rennen td.name { width: 46mm; } table.rennen td.name span { display: block; border-bottom: 0.35mm solid var(--linie); height: 8mm; }
table.rennen td.st i { display: block; height: 11mm; border: 0.45mm dashed var(--k); border-radius: 2mm; background: #fff; }
table.rennen td.z { width: 22mm; } table.rennen td.z i { display: block; width: 17mm; height: 10mm; border: 0.5mm solid var(--k); border-radius: 2mm; }
/* 1.2 Ecken-Wirbel */
.wirbel2 { display: grid; flex: none; }
.wirbel2 > div { display: grid; grid-template-columns: 30mm 1fr 44mm; gap: 2.5mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.5mm 0; }
.wirbel2 > div.kopf { font: 700 8pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .04em; border-bottom: 0.45mm solid var(--k); padding: 0 0 1mm; }
.wirbel2 .th { font: 700 10.5pt 'Bricolage'; color: var(--k); display: flex; gap: 1.5mm; align-items: center; }
.wirbel2 .th .e { font-size: 13pt; }
.wirbel2 .opts { display: grid; grid-template-columns: 1fr 1fr; gap: .8mm 2mm; font-size: 9.4pt; font-weight: 700; }
.wirbel2 .opts span { display: inline-flex; align-items: center; gap: 1.2mm; }
.wirbel2 .opts b { width: 5mm; height: 5mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 7.5pt 'Bricolage'; flex: none; }
.wirbel2 .mit { border-bottom: 0.4mm solid var(--k); height: 9mm; }
/* 1.3 Bus */
.bus { border: 0.7mm solid var(--k); border-radius: 6mm 6mm 3mm 3mm; padding: 3mm 4mm 4mm; display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; background: var(--kz); flex: none; position: relative; }
.bus .sitz { background: #fff; border-radius: 3mm; padding: 2mm; display: grid; justify-items: center; gap: 1.2mm; border: 0.4mm solid var(--km); }
.bus .sitz b { font: 700 9.5pt 'Bricolage'; color: var(--k); }
.bus .sitz i { width: 26mm; height: 9mm; border-bottom: 0.45mm solid var(--k); display: block; }
.bus .sitz .hob { display: flex; gap: 1.2mm; font-size: 12pt; }
.bus .sitz .hob span { width: 7mm; height: 7mm; border-radius: 50%; border: 0.35mm solid var(--km); display: grid; place-items: center; }
.frage-gross { background: var(--k); color: #fff; border-radius: 3.5mm; padding: 3mm 4mm; font: 700 13pt/1.25 'Bricolage'; flex: none; }
.frage-gross span { display: block; font: 400 10pt 'Atkinson'; opacity: .92; margin-top: 1mm; }
/* 2.1 Steckbriefe */
.sb-raster { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.sb { border: 0.5mm solid var(--km); border-radius: 3.5mm; overflow: hidden; display: grid; background: #fff; }
.sb-kopf { background: var(--kz); padding: 1.8mm 3mm; display: grid; grid-template-columns: 6mm 10mm 1fr; gap: 0 2mm; align-items: center; }
.sb-kopf .n { width: 6mm; height: 6mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 9pt 'Bricolage'; grid-row: span 2; }
.sb-kopf .e { font-size: 19pt; grid-row: span 2; text-align: center; }
.sb-kopf b { font: 700 11pt 'Bricolage'; color: var(--k); } .sb-kopf span.t { font-size: 9pt; }
.sb-z { display: grid; grid-template-columns: 21mm 1fr 6mm; gap: 1.5mm; align-items: center; padding: 1.4mm 3mm; border-top: 0.3mm solid var(--linie); font-size: 9pt; }
.sb-z .f { font-weight: 700; color: var(--k); font-size: 8.6pt; }
.sb-z .o { display: flex; flex-wrap: wrap; gap: .6mm 2.4mm; }
.sb-z .o span { display: inline-flex; align-items: center; gap: 1mm; }
.sb-z .o i { width: 3.8mm; height: 3.8mm; border-radius: 50%; border: 0.4mm solid var(--k); flex: none; }
.sb-z > i { width: 5.2mm; height: 5.2mm; border: 0.5mm solid #0e8a73; border-radius: 1.2mm; }
.sb-fuss { display: flex; justify-content: flex-end; align-items: center; gap: 1.5mm; font-size: 8pt; color: #0b6b59; font-weight: 700; padding: 0 3mm 1.2mm; }
.kette { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5mm; flex: none; }
.kette > div { border-radius: 3.5mm; padding: 2.4mm 3mm; display: grid; gap: .6mm; position: relative; background: var(--kz); align-content: start; }
.kette > div:not(:last-child)::after { content: "➜"; position: absolute; right: -4.6mm; top: 40%; color: var(--k); font-size: 12pt; }
.kette .e { font-size: 15pt; } .kette b { font: 700 10.5pt 'Bricolage'; color: var(--k); } .kette span.t { font-size: 9pt; font-style: italic; }
.quiz { border: 0.5mm solid var(--k); border-radius: 3.5mm; padding: 3mm 4mm; display: grid; gap: 1.8mm; flex: none; }
.quiz p { font-size: 10.5pt; }
.quiz .opt { display: grid; gap: 1mm; font-size: 10.5pt; }
.quiz .opt span { display: flex; gap: 2mm; align-items: center; } .quiz .opt i { width: 5mm; height: 5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; } .quiz .opt b { color: var(--k); font-family: 'Bricolage'; }
.kopfstand { transform: rotate(180deg); font-size: 9pt; color: var(--leise); background: var(--sanft); border-radius: 2.5mm; padding: 1.8mm 3mm; }
/* 2.2 drei Wände */
table.vb3 { width: 100%; border-collapse: collapse; flex: none; }
table.vb3 th { font: 700 8pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; }
table.vb3 th .e { display: block; font-size: 12pt; }
table.vb3 td { border-top: 0.3mm solid var(--linie); padding: 1mm 1.5mm; font-size: 10.2pt; }
table.vb3 td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.vb3 td.c { width: 21mm; text-align: center; } table.vb3 td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
/* 2.3 Treppe */
.treppe2 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; align-items: end; flex: none; }
.treppe2 > div { border-radius: 3mm 3mm 0 0; color: #fff; padding: 2.4mm; display: flex; flex-direction: column; gap: .8mm; }
.treppe2 .sn { font: 700 15pt/1 'Bricolage'; opacity: .85; }
.treppe2 .e { font-size: 15pt; line-height: 1.1; }
.treppe2 b { font: 700 11pt 'Bricolage'; }
.treppe2 .bsp { font-size: 8.6pt; line-height: 1.25; }
.treppe2 .nrn { margin-top: auto; display: flex; gap: 1.2mm; } .treppe2 .nrn i { width: 7.5mm; height: 7.5mm; background: #fff; border-radius: 1.5mm; }
.treppe-boden { height: 2mm; background: var(--tinte); border-radius: 1mm; flex: none; margin-top: -3.4mm; }
/* 2.4 Zwickmühlen (wie #01) */
.dilemmas { display: grid; gap: 2.5mm; flex: none; }
.dil { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2.4mm 3.5mm; display: grid; gap: 1.5mm; }
.dil-t { font-weight: 700; font-size: 10.4pt; display: flex; gap: 2.5mm; align-items: flex-start; }
.dil-t .n { background: var(--k); color: #fff; width: 6mm; height: 6mm; border-radius: 50%; display: grid; place-items: center; font: 700 9pt 'Bricolage'; flex: none; }
.dil-t .kurz { color: var(--k); }
.dil-o { display: grid; grid-template-columns: 1fr 1fr; gap: 1mm 4mm; font-size: 9.8pt; }
.dil-o span { display: flex; align-items: center; gap: 1.5mm; }
.dil-o i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; }
.dil-o b { color: var(--k); font-family: 'Bricolage'; }
.dil-u { display: flex; flex-wrap: wrap; align-items: center; gap: 1mm 2mm; font-size: 9pt; }
.dil-u .lab { font-weight: 700; color: var(--k); }
.dil-u .wchip { border: 0.35mm solid var(--km); border-radius: 99px; padding: .2mm 2.2mm .2mm 1.2mm; display: inline-flex; gap: 1mm; align-items: center; font-weight: 700; }
.dil-u .wchip .e { font-size: 10pt; }
.dil-u .oder { color: var(--leise); }
.dil-u .sp { flex: 1; }
.dil-u > span.kr { display: inline-flex; gap: 1.2mm; align-items: center; }
.dil-u i { width: 4.2mm; height: 4.2mm; border: 0.45mm solid var(--k); border-radius: 1.1mm; display: inline-block; }
/* Kapitel 3 */
.sicht { display: grid; grid-template-columns: auto 1fr 1fr; gap: 2mm 4mm; align-items: center; background: var(--kz); border-radius: 3.5mm; padding: 2.6mm 4mm; flex: none; }
.sicht .k { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; text-align: center; }
.sicht b { font: 700 11pt 'Bricolage'; } .sicht .wahl { display: flex; gap: 4mm; justify-content: center; font-size: 10.5pt; font-weight: 700; }
.sicht .wahl span { display: inline-flex; gap: 1.3mm; align-items: center; } .sicht .wahl i { width: 5mm; height: 5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; background: #fff; display: inline-block; }
table.vb2 { width: 100%; border-collapse: collapse; flex: none; }
table.vb2 th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.vb2 th .e { display: block; font-size: 12pt; }
table.vb2 td { border-top: 0.3mm solid var(--linie); padding: 1.3mm 1.5mm; font-size: 10.2pt; }
table.vb2 td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.vb2 td.c { width: 22mm; text-align: center; } table.vb2 td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.beob { width: 100%; border-collapse: collapse; flex: none; }
table.beob th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.beob th .e { display: block; font-size: 12pt; }
table.beob td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.3pt; font-weight: 700; }
table.beob td.c { text-align: center; } table.beob td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
/* Kapitel 4 */
.haltung { display: grid; grid-template-columns: repeat(6, 1fr); gap: 2mm; flex: none; }
.haltung > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm 1mm; display: grid; justify-items: center; text-align: center; gap: .6mm; font-size: 9.2pt; font-weight: 700; }
.haltung .n { font: 700 10pt 'Bricolage'; color: #fff; background: var(--k); border-radius: 50%; width: 6mm; height: 6mm; display: grid; place-items: center; }
.haltung .e { font-size: 17pt; }
.kanal { display: grid; flex: none; }
.kanal > div { display: grid; grid-template-columns: 9mm 40mm 1fr auto; gap: 2.5mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.6mm 0; font-size: 10pt; }
.kanal .e { font-size: 15pt; text-align: center; } .kanal b { font: 700 11pt 'Bricolage'; color: var(--k); } .kanal .h { color: var(--leise); font-size: 9.2pt; }
.kanal .kr { display: flex; gap: 3mm; font-size: 9pt; font-weight: 700; } .kanal .kr span { display: inline-flex; gap: 1.2mm; align-items: center; }
.kanal .kr i { width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.meinungen { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5mm 3mm; flex: none; }
.meinungen span { border: 0.4mm solid var(--km); border-radius: 99px; padding: 1.1mm 4mm; font-weight: 700; font-size: 9.8pt; }
.chat { display: grid; gap: 2.2mm; flex: none; }
.chat > div { display: grid; grid-template-columns: 58mm 1fr; gap: 3mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding-bottom: 2mm; }
.chat .msg { background: #f3f5f8; border-radius: 3mm 3mm 3mm 1mm; padding: 2mm 3mm; font-size: 10.2pt; font-weight: 700; }
.chat .opts { display: grid; grid-template-columns: 1fr 1fr; gap: .8mm 3mm; font-size: 9.6pt; }
.chat .opts span { display: flex; gap: 1.5mm; align-items: center; } .chat .opts i { width: 4.6mm; height: 4.6mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; }
.chat .wf { grid-column: 2; display: flex; gap: 3mm; font-size: 9pt; color: var(--k); font-weight: 700; } .chat .wf span { display: inline-flex; gap: 1.2mm; align-items: center; }
.chat .wf i { width: 4.2mm; height: 4.2mm; border: 0.45mm solid var(--k); border-radius: 1.1mm; display: inline-block; }
.werkzeug { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; flex: none; }
.werkzeug > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.4mm 2.5mm; display: grid; grid-template-columns: 9mm 1fr 6mm; gap: 0 2mm; align-items: center; }
.werkzeug .e { font-size: 16pt; grid-row: span 2; text-align: center; } .werkzeug b { font: 700 10.5pt 'Bricolage'; color: var(--k); }
.werkzeug span.t { font-size: 8.8pt; color: var(--leise); grid-column: 2; }
.werkzeug i { width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; grid-row: 1 / span 2; grid-column: 3; }
.hilfeseite { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; flex: none; }
.hilfeseite > div { display: grid; grid-template-columns: 11mm 1fr; gap: 2.5mm; align-items: center; border: 0.5mm solid var(--km); border-radius: 4mm; padding: 1.8mm 3.5mm; }
.hilfeseite .e { font-size: 19pt; text-align: center; } .hilfeseite b { font: 700 11.5pt 'Bricolage'; color: var(--k); display: block; } .hilfeseite span.t { font-size: 9.6pt; color: var(--leise); }
.nie { background: var(--k); color: #fff; border-radius: 5mm; padding: 3mm 6mm; text-align: center; font: 700 16pt/1.2 'Bricolage'; flex: none; }
.nie span { display: block; font: 400 11pt 'Atkinson'; opacity: .92; margin-top: 2mm; }
.plan2 { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 3mm 4.5mm; display: grid; gap: 2.4mm; flex: none; }
.plan2 .satz { font-size: 10.8pt; white-space: normal; } .plan2 .satz > span:first-child { flex: none; max-width: 120mm; } .plan2 .satz .l { height: 9.5mm; min-width: 40mm; }
.hilfe-leiste { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5mm 4mm; border: 0.45mm solid var(--k); border-radius: 3mm; padding: 2mm 3.5mm; font-size: 9.8pt; flex: none; }
.hilfe-leiste b { color: var(--k); font-family: 'Bricolage'; }
.hilfe-leiste span { display: inline-flex; gap: 1.2mm; align-items: center; font-weight: 700; }
`;

// ---------------------------------------------------------------- kleine Bausteine
const stufen = (l, farben) => `<div class="stufen" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(([e, t, b], i) => `<div style="background:${farben[i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="bsp">${esc(b)}</span></div>`).join('')}</div>`;
const merkw = (l) => `<div class="merkw">${l.map((t) => `<span>${esc(t)}</span>`).join('')}</div>`;
const naehe = (zeilen, links = 'fremd', rechts = 'nah') => `<div class="naehe">${zeilen.map((z) => `<b>${z}</b><span class="reihe"><span class="pol">${links}</span>${[1, 2, 3, 4, 5].map((n) => `<span class="n">${n}</span>`).join('')}<span class="pol">${rechts}</span></span>`).join('')}</div>`;
const hilfeLeiste = () => `<div class="hilfe-leiste"><b>Wirst du immer wieder schlecht behandelt?</b><span>Es ist nicht deine Schuld.</span><span><span class="e">🧑‍🏫</span>Klassenlehrer/in</span><span><span class="e">🧡</span>SePAS</span><span><span class="e">📞</span>116&nbsp;111</span></div>`;
const TREPPE_FARBEN = ['#8c86d9', '#6f66d6', '#5a4fcf', '#b23157', '#8f1d3f'];

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Verschieden sein, Schubladen öffnen, den Blick wechseln, respektvoll reden', [['f:u-mia', 80], ['gr:u-yusuf', 82], ['nu:u-lio', 60], ['ae:u-chloe', 80], ['i:u-jana', 82], ['ak:u-ben', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'In jeder Gruppe sind alle anders. Alle haben andere Hobbys, Sprachen, Familien und Stärken. Anders ist nicht falsch. In diesem Kapitel sucht ihr Gemeinsamkeiten, wechselt die Ecken und löst ein Rätsel, das nur alle zusammen schaffen.', [
    ['1.1', 'Das Gemeinsamkeiten-Rennen', meta(['uhr', '25 Min'], ['paar', 'zu zweit'])],
    ['1.2', 'Der Ecken-Wirbel', meta(['uhr', '15 Min'], ['raum', 'Raum'])],
    ['1.3', 'Das Rätsel in Teilen', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['1.4', 'Der stille Kreis', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
  ], 'Was verbindet uns, obwohl wir so verschieden sind?', 'nu:k2-kopf'));

  s.push(seite(1, `${merk('rennen')}
    ${ueb('1.1', 'Das Gemeinsamkeiten-Rennen', meta(['uhr', '25 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Unterschiede sieht man sofort. Gemeinsamkeiten muss man suchen. Wie viele findest du in drei Minuten? Ihr spielt zwei Runden mit verschiedenen Partnern, gegen euren eigenen Rekord.</p>
    ${vorhersage('Wie viele findest du in 3 Minuten?', ['0 bis 2', '3 bis 5', '6 oder mehr'])}
    ${aktion('paar', `So geht es ${mat(M.fragen)}`, ['Bildet Paare. Seid ihr zu dritt, spielt eure Lehrerin oder euer Lehrer mit.', 'Vorher: Kreis unten ein, wie nah du dich der Person fühlst.', 'Zieht abwechselnd eine Fragen-Karte. Beide antworten. Ist die Antwort gleich, macht ihr einen Strich.', 'Nach 3 Minuten zählt ihr die Striche. Dann neues Paar, Runde 2: Schafft ihr einen neuen Rekord?'])}
    ${regel('Du entscheidest, was du erzählst. Bei jeder Frage darfst du „weiter“ sagen.')}
    <table class="rennen"><thead><tr><th></th><th>Mit wem?</th><th>Gemeinsamkeiten (Striche)</th><th>Zahl</th></tr></thead><tbody>
      ${['Runde 1', 'Runde 2'].map((r) => `<tr><td class="r">${r}</td><td class="name"><span></span></td><td class="st"><i></i></td><td class="z"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${naehe(['Runde 1 · vorher', 'Runde 1 · nachher'])}
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${merkw(['neugierig sein', 'fragen', 'verbinden'])}
    ${wissen('Menschen mögen sich oft mehr, wenn sie merken: Wir sind uns ähnlich (Byrne, 1971). Schon das gleiche Lieblingsessen kann eine Brücke sein. Die Unterschiede bleiben. Aber sie sind nicht mehr das Einzige, was man sieht.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('nu:k2-lachen', 34), 'Du magst auch keine Spinnen? Ich auch nicht!', 16)}</div>
  `));

  s.push(seite(1, `${merk('wirbel')}
    ${ueb('1.2', 'Der Ecken-Wirbel', meta(['uhr', '15 Min'], ['raum', 'Raum']))}
    <p class="lead">Jeder Mensch gehört zu vielen Gruppen. Und die Gruppen ändern sich ständig. Mit wem stehst du in einer Ecke, und wie lange?</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('raum', `So geht es ${mat(M.ecken)}`, ['In vier Ecken hängen die Schilder A, B, C und D.', 'Ein Thema wird gerufen. Unten steht, welche Ecke was bedeutet.', 'Alle gehen in ihre Ecke, ohne zu reden. Eure Lehrerin oder euer Lehrer macht mit.', 'Schreib auf, wer mit dir in der Ecke steht. Dann kommt das nächste Thema.'])}
      ${peep('i:k1-gruppe-a', 46)}
    </div>
    <div class="wirbel2"><div class="kopf"><span>Thema</span><span>Ecken</span><span>Mit mir in der Ecke</span></div>
      ${WIRBEL.map(([e, t, opt]) => `<div><span class="th"><span class="e">${e}</span>${t}</span><span class="opts">${opt.map(([e2, t2], j) => `<span><b>${'ABCD'[j]}</b><span class="e">${e2}</span>${t2}</span>`).join('')}</span><span class="mit"></span></div>`).join('')}
    </div>
    <div class="ankreuzen"><b>Am öftesten in meiner Ecke:</b><span class="zeile-kurz"></span>${feld('', 'mal', 12)}</div>
    ${ankreuzen('War eine Person immer in deiner Ecke?', ['ja', 'nein'])}
    ${ankreuzen('Warst du einmal allein in einer Ecke?', ['ja', 'nein'])}
    ${wissen('Mit jeder Person hast du etwas gemeinsam. Mit niemandem hast du alles gemeinsam. Jeder gehört zu vielen Gruppen: Geschmack, Hobby, Sprachen, Verein, Familie. Darum passt kein Mensch ganz in eine Schublade.')}
  `));

  s.push(seite(1, `${merk('raetsel')}
    ${ueb('1.3', 'Das Rätsel in Teilen', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Jede Person hat eine Karte mit zwei Hinweisen. Jeder weiß etwas anderes. Nur zusammen könnt ihr das Rätsel lösen.</p>
    <div class="frage-gross">Vier Jugendliche sitzen im Bus nebeneinander: Lea, Noah, Aylin und Tiago. Wer spielt Schach?<span>Jede Person hat ein anderes Hobby: Schach, Tanzen, Gitarre oder Fußball.</span></div>
    ${vorhersage('Schafft es jemand allein?', ['ja, leicht', 'vielleicht', 'nein'])}
    ${aktion('karten', `So geht es ${mat(M.raetsel)}`, ['Verteilt die vier Hinweis-Karten. Zu dritt bekommt eine Person zwei Karten. Zu fünft trägt die fünfte Person in den Bus ein.', 'Runde 1: Eine Minute allein. Kannst du die Frage mit deiner Karte lösen?', 'Runde 2: Jetzt redet ihr. Jede Person liest ihre Hinweise vor. Zeigen ist verboten.', 'Tragt die Lösung in den Bus ein: Name und Hobby.'])}
    <div class="bus">${[1, 2, 3, 4].map((n) => `<div class="sitz"><b>Platz ${n}</b><i></i><span class="hob">${HOBBYS.map(([e]) => `<span>${e}</span>`).join('')}</span></div>`).join('')}</div>
    <div class="ankreuzen">${ankreuzen('Allein gelöst?', ['ja', 'nein'])}<span style="margin-left:auto"></span>${feld('Zusammen gelöst in', 'Minuten', 12)}</div>
    ${teil('!', 'Spielbericht: Was hast du in Runde 2 gemacht? Kreuz an.')}
    ${tickliste(RAETSEL_BERICHT, 2)}
    ${wissen('Jede Person wusste etwas anderes. Erst zusammen war das Bild ganz. So ist es auch in einer Gruppe: Verschiedene Menschen wissen und können Verschiedenes. Diese Methode heißt Puzzle-Methode (Aronson, 1978). Klassen, die oft so arbeiten, verstehen sich oft besser.')}
  `));

  s.push(seite(1, `${merk('kreis')}
    ${ueb('1.4', 'Der stille Kreis', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Eine Übung ganz ohne Worte. Ihr merkt: Viele Erfahrungen kennen alle, egal wie verschieden wir sind.</p>
    <div class="zwei" style="grid-template-columns:1fr 42mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Alle sitzen im Kreis, auch eure Lehrerin oder euer Lehrer. Es bleibt ganz still.', 'Ein Satz wird vorgelesen. Wenn er für dich stimmt, steh langsam auf.', 'Schau dich ruhig um. Wer steht mit dir? Atme einmal ein und aus. Dann setz dich wieder.', 'Niemand muss aufstehen. Du entscheidest selbst.'])}
      ${peep('f:k4-zuhoeren', 48)}
    </div>
    <div class="ankreuzen">${feld('Bei so vielen Sätzen bin ich aufgestanden:', 'von ' + KREIS_SAETZE.length, 12)}</div>
    <div class="ankreuzen">${feld('Bei so vielen stand mindestens eine andere Person mit mir:', '', 12)}</div>
    ${ankreuzen('Nach der Übung fühle ich mich der Gruppe:', ['näher', 'gleich', 'weiter weg'])}
    ${teil('!', 'Mein Plan. Kreuz eins oder zwei an.')}
    ${tickliste(PLAN1, 2)}
    ${fall('In der Pause sprecht ihr zu viert Portugiesisch. Eine neue Schülerin setzt sich dazu. Sie versteht kein Wort.', 'Wechselt ihr die Sprache?', ['ja', 'nein', 'eine Person übersetzt'])}
    <div style="flex:1"></div>
    ${check(['Ich weiß: Anders ist nicht falsch.', 'Ich kann Gemeinsamkeiten mit anderen finden.', 'Ich weiß: Jeder gehört zu vielen Gruppen.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Jeder Mensch hat Schubladen im Kopf. Ein Vorurteil steckt alle Menschen einer Gruppe in dieselbe Schublade, bevor man sie kennt. In diesem Kapitel merkt ihr, wie schnell der Kopf Lücken füllt. Ihr prüft Sätze mit zwei Fragen und entscheidet in echten Zwickmühlen.', [
    ['2.1', 'Schubladen-Raten', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['2.2', 'Die Zwei-Fragen-Probe', meta(['uhr', '20 Min'], ['raum', 'Raum'])],
    ['2.3', 'Die Schubladen-Treppe', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'])],
    ['2.4', 'Zwickmühlen-Ecken', meta(['uhr', '30 Min'], ['raum', 'Raum'])],
  ], 'Woran erkenne ich eine Schublade im Kopf?', 'g:k3-kopf'));

  s.push(seite(2, `${merk('schublade')}
    ${ueb('2.1', 'Schubladen-Raten', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Du siehst nur ein Bild und einen Satz. Was weißt du dann über einen Menschen? Der Kopf füllt die Lücken sofort. Aber stimmt, was er einfüllt?</p>
    ${vorhersage('Wie viele Tipps stimmen?', ['0 bis 3', '4 bis 7', '8 oder mehr'])}
    ${aktion('karten', `So geht es ${mat(M.steckbrief)}`, ['Eine Person zeigt die Vorderseite einer Steckbrief-Karte. Die Rückseite bleibt verdeckt.', 'Jeder tippt still: Kreis bei jeder Frage eine Antwort ein.', 'Dann wird die Karte umgedreht. Mach ein Häkchen bei jedem Treffer.', 'Vier Karten. Dann zählt ihr eure Treffer.'])}
    <div class="sb-raster">${STECKBRIEFE.map(([e, n, t, q], i) => `<div class="sb"><div class="sb-kopf"><span class="n">${i + 1}</span><span class="e">${e}</span><b>${esc(n)}</b><span class="t">${esc(t)}</span></div>
      ${q.map(([f, o]) => `<div class="sb-z"><span class="f">${esc(f)}?</span><span class="o">${o.map((x) => `<span><i></i>${esc(x)}</span>`).join('')}</span><i></i></div>`).join('')}<div class="sb-fuss">Treffer ✓</div></div>`).join('')}</div>
    <div class="zaehlen">${ic('stern')} <span>Meine Treffer:</span><i></i><span>von 12. Vergleicht: Wer hatte die meisten?</span></div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
  `));

  s.push(seite(2, `
    ${teil(1, 'Woher kamen deine Tipps? Kreuz an, was stimmt.')}
    ${tickliste(TIPP_QUELLEN, 2)}
    ${teil(2, 'So arbeitet eine Schublade')}
    <div class="kette">${[['🏷️', 'Etikett', '„Skater“'], ['🖼️', 'Bild im Kopf', '„Der mag nur Sport.“'], ['⚖️', 'Urteil', '„Mit dem kann man nicht lernen.“'], ['🚪', 'Verhalten', '„Den frage ich nicht.“']].map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span class="t">${esc(b)}</span></div>`).join('')}</div>
    <div class="ai">
      <div style="background:#eceafc"><span class="e">🗂️</span><b style="color:#3d33a8">Schublade</b><span class="t">Der Kopf sortiert: Skater, Oma, Gamer. Das spart Zeit. Das macht jeder.</span></div>
      <div style="background:#fbe3ea"><span class="e">🗄️</span><b style="color:#b23157">Vorurteil</b><span class="t">eine feste Meinung über alle in einer Gruppe, bevor man sie kennt: „Die sind alle …“</span></div>
    </div>
    ${teil(3, 'Was glaubst du?')}
    <div class="quiz"><p>1971 teilte der Forscher Henri Tajfel Jugendliche (14 und 15 Jahre) in zwei Gruppen ein. Der Grund war eine Kleinigkeit: welche Bilder ihnen besser gefielen. Dann sollten sie Geld an andere verteilen, die sie nicht kannten. Sie selbst bekamen nichts. Was passierte?</p>
      <div class="opt"><span><i></i><b>A</b> Sie verteilten fast immer gerecht.</span><span><i></i><b>B</b> Viele gaben der eigenen Gruppe mehr.</span><span><i></i><b>C</b> Viele gaben der anderen Gruppe mehr, um nett zu sein.</span></div>
      <div class="kopfstand"><b>Auflösung:</b> B. Viele gaben der eigenen Gruppe mehr. Oft war ihnen ein Vorsprung für die eigene Gruppe sogar wichtiger als mehr Geld für alle. So schnell entsteht ein „wir“ und ein „die“.</div></div>
    ${wissen('Schubladen hat jeder. Sie werden gefährlich, wenn man sie nicht mehr aufmacht. Wie man sie öffnet, übst du auf der nächsten Seite.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('g:k3-detektiv', 40), 'Ich hätte nie gedacht, dass Jonas Cello spielt!', 20)}
      ${sprecher(peep('nu:k2-lachen', 40), 'Und Rita fährt Motorrad!', 20)}
    </div>
  `));

  s.push(seite(2, `${merk('probe')}
    ${ueb('2.2', 'Die Zwei-Fragen-Probe', meta(['uhr', '20 Min'], ['raum', 'Raum']))}
    <p class="lead">Nicht jeder Satz ist ein Vorurteil. Aber nicht jeder ist eine Beobachtung. Prüft die Sätze mit zwei Fragen.</p>
    <div class="ai drei">${DREI.map(([, e, t, b, f, z]) => `<div style="background:${z}"><span class="e">${e}</span><b style="color:${f}">${t}</b><span class="t">${esc(b)}</span></div>`).join('')}</div>
    ${stufen([['👐', 'Für alle?', 'Geste: Arme weit auf.'], ['🔍', 'Woher weiß ich das?', 'Geste: Hand wie eine Lupe vor das Auge.']], ['#0e8a73', '#5a4fcf'])}
    ${aktion('raum', `So geht es ${mat(M.waende)}`, ['Eine Person liest einen Satz vor. Alle machen die zwei Fragen mit den Gesten.', 'Geh zur passenden Wand. Danach kreuzt du an.', 'Bei einem Vorurteil oder Urteil: Wer findet ein Gegenbeispiel oder einen besseren Satz?'])}
    <table class="vb3"><thead><tr><th></th><th></th>${DREI.map(([, e, t, , f]) => `<th style="color:${f}"><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${SAETZE.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Auch ein Urteil über einen Menschen kann falsch sein. Die zwei Fragen helfen bei beidem.')}
  `));

  s.push(seite(2, `${merk('treppe')}
    ${ueb('2.3', 'Die Schubladen-Treppe', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Eine Schublade bleibt nicht immer im Kopf. Manchmal wird daraus Schritt für Schritt mehr. Man kann es sich wie eine Treppe vorstellen.</p>
    <div class="treppe2">${TREPPE.map(([e, t, b], i) => `<div style="background:${TREPPE_FARBEN[i]};height:${44 + i * 10}mm"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="bsp">${esc(b)}</span><span class="nrn"><i></i><i></i></span></div>`).join('')}</div>
    <div class="treppe-boden"></div>
    ${aktion('gruppe', `In der Gruppe mit den Szenen-Karten ${mat(M.szenen)}`, ['Lest eine Szenen-Karte. Auf welche Stufe gehört sie? Schreibt die Nummer der Karte in ein Kästchen der Stufe.', 'Ihr seid nicht einig? Jede Person sagt einen Satz, warum.', 'Sucht euch zwei Szenen aus: Wer könnte hier stoppen? Und wie?'])}
    ${teil('!', 'Ideen zum Stoppen')}
    <div class="ideen"><span class="lab">Ideen:</span>${STOPP_IDEEN.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="satz"><b style="color:var(--k)">Bei Szene</b><span class="l" style="flex:0 0 14mm"></span><b style="color:var(--k)">würde ich so stoppen:</b><span class="l"></span></div>
    <div class="satz"><span class="l"></span></div>
    ${wissen('Der Forscher Gordon Allport hat 1954 beschrieben, wie aus Worten über eine Gruppe Schritt für Schritt Taten werden können. Auf jeder Stufe kann man stoppen. Auf den unteren ist es meistens leichter.')}
  `));

  s.push(seite(2, `${merk('zwick')}
    ${ueb('2.4', 'Zwickmühlen-Ecken: Was würdest du tun?', meta(['uhr', '30 Min'], ['raum', 'Raum']))}
    <div class="zwei" style="grid-template-columns:1fr 34mm;align-items:center">
      ${aktion('raum', `So geht es ${mat(M.ecken)}`, ['Lest eine Zwickmühle. In jeder Ecke hängt eine Antwort: A, B, C oder D (eigene Idee).', 'Erst still entscheiden. Dann geht jeder in seine Ecke.', 'Jede Ecke sagt einen Satz: Was gewinne ich, was verliere ich?', 'Dann kommt eine <b>Wechsel-Frage</b>. Wer jetzt anders denkt, wechselt die Ecke.'])}
      ${peep('i:k4-dilemma', 46)}
    </div>
    ${regel('Respekt ist leicht, wenn er nichts kostet. Hier kostet jede Wahl etwas. Es gibt keine richtige Antwort.')}
    <div class="dilemmas">${DILEMMAS.map((d, i) => `<div class="dil"><div class="dil-t"><span class="n">${i + 1}</span><span><b class="kurz">${esc(d.kurz)}.</b> ${esc(d.t)}</span></div>
      <div class="dil-o">${d.o.map((o, j) => `<span><i></i><b>${'ABCD'[j]}</b> ${esc(o)}</span>`).join('')}</div>
      <div class="dil-u"><span class="lab">Mir war wichtiger:</span>${d.w.map(([e, w]) => `<span class="wchip"><span class="e">${e}</span>${esc(w)}</span>`).join('<span class="oder">oder</span>')}<span class="sp"></span><span class="lab">Wechsel-Frage:</span><span class="kr"><i></i> Ich bleibe.</span><span class="kr"><i></i> Ich wechsle.</span></div></div>`).join('')}</div>
    ${wissen('In einer Zwickmühle zeigt sich, was dir wichtig ist. Mut heißt nicht, immer laut zu sein. Auch nicht mitlachen oder später allein reden ist eine Wahl.')}
  `));

  // Abschluss Kapitel 2: eigene Schublade (privat), Plan, Hilfe
  s.push(seite(2, `${merk('k2ende')}
    <div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Nur für dich</span></div><h2>Meine Schublade öffnen</h2></div>
    <p class="lead">Jeder hat Schubladen, auch du. Such dir eine aus, die du bei dir bemerkt hast. Niemand liest das. ${ic('schloss')}</p>
    <div class="plan2">
      <div class="satz"><span>Über diese Gruppe denke ich schnell „die sind alle …“:</span><span class="l"></span></div>
      <div class="satz"><span>👐 Für alle? Ich kenne eine Person, bei der es nicht stimmt:</span><span class="l"></span></div>
      <div class="satz"><span>🔍 Woher weiß ich das? Ich habe es</span><span class="l"></span></div>
      <div class="ankreuzen" style="font-size:10pt"><span><i></i> selbst erlebt</span><span><i></i> gehört</span><span><i></i> in Videos gesehen</span><span><i></i> weiß nicht</span></div>
      <div class="satz"><span>🤝 Mit dieser Person könnte ich mal reden:</span><span class="l"></span></div>
    </div>
    ${teil('!', 'Mein Plan. Kreuz eins oder zwei an.')}
    ${tickliste(PLAN2, 2)}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('gr:k1-stopp', 40), 'Ich lache da nicht mit.', 20)}
      ${sprecher(peep('g:k3-detektiv', 40), 'Woher weißt du das?', 20)}
    </div>
    ${hilfeLeiste()}
    ${check(['Ich weiß, was ein Vorurteil ist.', 'Ich kann die Zwei-Fragen-Probe machen.', 'Ich weiß, wo ich auf der Treppe stoppen kann.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Wir sehen, was ein Mensch tut. Warum er es tut, sehen wir oft nicht. In diesem Kapitel erlebt ihr, dass man von verschiedenen Plätzen Verschiedenes sieht. Ihr ratet Gründe hinter Standbildern und tauscht im Rollenspiel den Platz.', [
    ['3.1', 'Das Mitte-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['3.2', 'Standbild mit Geheimnis', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['3.3', 'Platz tauschen', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
    ['3.4', 'Zeichnen nach Gehör', meta(['uhr', '12 Min'], ['paar', 'zu zweit'])],
  ], 'Wie sieht es die andere Person?', 'f:k4-kopf'));

  s.push(seite(3, `${merk('mitte')}
    ${ueb('3.1', 'Das Mitte-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">In der Mitte des Kreises liegen ein paar Dinge. Jede Person sieht sie von ihrem Platz aus. Seht ihr alle dasselbe?</p>
    ${vorhersage('Sehen alle dasselbe?', ['ja', 'fast alle', 'nein'])}
    ${aktion('auge', `So geht es ${mat(M.zahl)}`, ['Alle sitzen im Kreis, auch eure Lehrerin oder euer Lehrer. In der Mitte liegt eine große Zahl-Karte. Daneben steht eine Tasse mit einem Bild auf nur einer Seite.', 'Kreuz an, was du von deinem Platz aus siehst. Ganz still.', 'Vergleicht: Wer sieht eine 6, wer eine 9? Wer sieht das Bild?', 'Tausch den Platz mit der Person gegenüber. Was siehst du jetzt?'])}
    <div class="sicht">
      <span></span><span class="k">von meinem Platz</span><span class="k">vom Platz gegenüber</span>
      <b>🔢 Die Zahl ist eine</b><span class="wahl"><span><i></i>6</span><span><i></i>9</span></span><span class="wahl"><span><i></i>6</span><span><i></i>9</span></span>
      <b>☕ Auf der Tasse sehe ich</b><span class="wahl"><span><i></i>ein Bild</span><span><i></i>kein Bild</span></span><span class="wahl"><span><i></i>ein Bild</span><span><i></i>kein Bild</span></span>
    </div>
    ${wissen('Alle hatten recht. Jede Person sah von ihrem Platz aus etwas anderes. Aber Vorsicht: Nicht bei jedem Streit haben beide recht. Manchmal kann man nachschauen.')}
    ${teil('!', 'Du weißt jetzt: Der Platz verändert, was man sieht. Aber wer hat bei diesen Streits recht? Kreuz an, was hilft.')}
    <table class="vb2"><thead><tr><th></th><th></th><th><span class="e">🎨</span>Geschmack: beide dürfen recht haben</th><th><span class="e">📏</span>Fakt: nachschauen</th><th><span class="e">❓</span>Sicht: fragen</th></tr></thead><tbody>
      ${WER_RECHT.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
  `));

  s.push(seite(3, `${merk('standbild')}
    ${ueb('3.2', 'Standbild mit Geheimnis', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Ein oder zwei Personen bauen ein Standbild, wie ein Foto. Ihr seht nur, was sie tun. Den Grund kennen nur sie. Wie viele Gründe findet ihr?</p>
    ${vorhersage('Wie viele Gründe findet ihr?', ['1 oder 2', '3 bis 5', 'mehr als 5'])}
    ${aktion('karten', `So geht es ${mat(M.standbild)}`, ['Wer baut, zieht eine Standbild-Karte. Unten steht der geheime Grund. Zu dritt baut eine Person allein, oder eure Lehrerin oder euer Lehrer baut mit.', 'Baut das Standbild. Bei „Klappe!“ friert ihr ein. Oder ihr spielt es 10 Sekunden in Zeitlupe.', 'Die anderen sammeln Gründe: Was weiß, will oder fühlt die Person vielleicht? Jeder Grund ist ein Strich.', 'Dann wird der Grund verraten. War er dabei? Danach baut jemand anderes.'])}
    ${regel('Die Rollen kommen von der Karte. Niemand spielt sich selbst oder eine echte Person aus der Schule.')}
    <table class="vb2"><thead><tr><th></th><th style="text-align:left">Was man sieht</th><th>Gründe gefunden</th><th>Grund dabei?</th></tr></thead><tbody>
      ${STANDBILDER.map(([e, t], i) => `<tr><td class="n">${i + 1}</td><td><span class="e">${e}</span> ${esc(t)}</td><td class="c" style="width:26mm"><i style="width:13mm;height:8mm;border-radius:2mm"></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="ankreuzen">${feld('Unser Rekord: so viele Gründe für ein Standbild:', '', 12)}</div>
    ${merkw(['Was ich sehe, ist nicht immer der Grund.'])}
    ${wissen('Wir sehen das Verhalten. Den Grund sehen wir nicht. Der Kopf füllt die Lücke schnell, oft falsch. Sicher weißt du es erst, wenn du fragst.')}
  `));

  s.push(seite(3, `${merk('platz')}
    ${ueb('3.3', 'Platz tauschen', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">Bei einem Streit sieht jeder die Sache von seinem Platz. Mit drei Schritten wechselst du den Blick.</p>
    ${stufen(BLICK, ['#5a4fcf', '#e08a0b', '#0e8a73'])}
    ${aktion('gruppe', `Das Rollenspiel zu dritt ${mat(M.streit, M.plaetze)}`, ['A und B stehen sich gegenüber, jede Person auf ihrem Platz-Schild. C beobachtet. Seid ihr mehr, beobachten zwei.', 'A zieht eine Streit-Karte und erzählt von seinem Platz aus: „Ich sehe …“', 'A und B tauschen die Plätze. A spricht jetzt als B: „Ich weiß …, ich will …, ich fühle …“', 'Zum Schluss fragt A die Person B: „Wie siehst du das?“ C kreuzt an. Dann neue Rollen.'])}
    <table class="beob"><thead><tr><th style="text-align:left">Für C: Was hat A als B gesagt?</th>${[['🧠', 'weiß'], ['🎯', 'will'], ['💗', 'fühlt'], ['❓', 'gefragt']].map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${['Runde 1', 'Runde 2', 'Runde 3'].map((r) => `<tr><td>${r}</td>${[1, 2, 3, 4].map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${ankreuzen('Am schwersten war für mich:', ['weiß', 'will', 'fühlt', 'fragen'])}
    ${merkw(['Verstehen heißt nicht recht geben.'])}
    ${wissen('Wer die andere Sicht kennt, findet leichter eine Lösung. Du musst nicht recht geben. Du darfst anders denken. Aber ihr könnt besser miteinander reden.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('ae:k3-a', 40), 'Ich saß zuerst hier!', 20)}
      ${sprecher(peep('ae:k3-schlichter', 40), 'Tauscht mal die Plätze. Wie sieht es jetzt aus?', 20)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Zeichnen nach Gehör', meta(['uhr', '12 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Du weißt genau, was du meinst. Weiß es der andere auch? Testet es mit einer Zeichnung, die nur einer von euch sieht.</p>
    ${vorhersage('Welche Zeichnung wird ähnlicher?', ['ohne Fragen', 'mit Fragen', 'beide gleich'])}
    ${aktion('stift', 'So geht es', ['Zeichne links heimlich eine Figur aus vier Formen: Kreis, Dreieck, Viereck, Strich.', 'Setzt euch so, dass ihr eure Hefte nicht seht. A beschreibt die Figur, B zeichnet rechts. B darf <b>nichts fragen</b>.', 'Tauscht. B beschreibt, A zeichnet. A darf jetzt <b>alles fragen</b>. Zu dritt zeichnen immer zwei.', 'Vergleicht eure Figuren.'])}
    <div class="gehoer"><div class="zeichnen"><span class="lab">Meine geheime Figur</span></div><div class="zeichnen"><span class="lab">Das habe ich gehört</span></div></div>
    <div class="gehoer kreise">${['Ohne Fragen: So ähnlich', 'Mit Fragen: So ähnlich'].map((t) => `<div><b>${t}</b>${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div>`).join('')}</div>
    ${wissen('Wer die Figur kennt, denkt: Das ist doch klar! Der andere hört aber nur Worte. So entstehen viele Missverständnisse. Nachfragen hilft.')}
    ${teil('!', 'Mein Plan. Kreuz eins oder zwei an.')}
    ${tickliste(PLAN3.slice(0, 4), 2)}
    <div style="flex:1"></div>
    ${check(['Ich weiß: Von jedem Platz sieht man etwas anderes.', 'Ich kann mir mehrere Gründe für ein Verhalten denken.', 'Ich kann den Blick wechseln: sehen, wechseln, fragen.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Du darfst deine Meinung sagen und widersprechen. Es kommt darauf an, wie. In diesem Kapitel testet ihr, was Stimme und Körper sagen. Ihr übt das Echo-Gespräch, baut verletzende Sätze um und übt eine kurze Pause vor der Antwort.', [
    ['4.1', 'Das Ton-Spiel', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'])],
    ['4.2', 'Das Echo-Gespräch', meta(['uhr', '30 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
    ['4.3', 'Die Umbau-Werkstatt', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['4.4', 'Die 10-Sekunden-Pause', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wie kann ich widersprechen, ohne zu verletzen?', 'gr:k4-kopf'));

  s.push(seite(4, `${merk('ton')}
    ${ueb('4.1', 'Das Ton-Spiel', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Derselbe Satz kann freundlich oder verletzend sein. Es kommt auf Stimme, Gesicht und Körper an. Der Satz heißt heute: <b>„Ich sehe das anders.“</b></p>
    ${vorhersage('Was verrät die Haltung am besten?', ['die Stimme', 'der Körper', 'beides'])}
    ${aktion('karten', `So geht es ${mat(M.haltung)}`, ['Wer dran ist, zieht eine Haltungs-Karte. Niemand sonst sieht sie.', 'Sag „Ich sehe das anders.“ So, wie es auf der Karte steht.', 'Die anderen raten: Welche Haltung war es? Zeigt die Nummer mit den Fingern.', 'Reihum, sechs Runden. Je zwei Runden mit Stimme und Körper, nur Stimme, nur Körper.'])}
    <div class="haltung">${HALTUNGEN.map(([e, t], i) => `<div><span class="n">${i + 1}</span><span class="e">${e}</span><span>${t}</span></div>`).join('')}</div>
    <div class="kanal">${KANAELE.map(([e, t, h]) => `<div><span class="e">${e}</span><b>${t}</b><span class="h">${h}</span><span class="kr"><span><i></i>richtig</span><span><i></i>richtig</span></span></div>`).join('')}</div>
    ${ankreuzen('Am leichtesten zu raten war:', ['Stimme und Körper', 'nur Stimme', 'nur Körper'])}
    ${teil('!', 'Welche Haltungen sind respektvoll? Kreis oben die Nummern ein.')}
    ${wissen('Nicht nur die Worte zählen. Stimme, Blick und Haltung reden mit. Augenrollen oder ein spöttischer Ton machen aus einem normalen Satz einen Angriff. Respektvoll heißt: ruhige Stimme, offener Blick, klare Worte.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('ae:k4-ok', 40), 'Ich sehe das anders. (ruhig)', 20)}
      ${sprecher(peep('ae:k1-wut', 40), 'Ich sehe das anders! (wütend)', 20)}
    </div>
  `));

  s.push(seite(4, `${merk('echo')}
    ${ueb('4.2', 'Das Echo-Gespräch', meta(['uhr', '30 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">Wer widerspricht, will oft sofort seine Meinung sagen. Beim Echo-Gespräch gilt eine Regel: Erst sagst du, was der andere gemeint hat. Dann darfst du antworten.</p>
    ${vorhersage('Wann fühlst du dich verstanden?', ['frei reden', 'mit Echo', 'gleich'])}
    ${aktion('raum', `Die Meinungs-Linie ${mat(M.janein)}`, ['Ein Satz wird vorgelesen. Stell dich auf die Linie: „Ja“ an einem Ende, „Nein“ am anderen.', 'A und B stehen weit auseinander. Steht ihr alle gleich? Dann spielt eine Person die andere Meinung. Kreis euren Satz ein.'])}
    <div class="meinungen">${MEINUNGEN.map((t) => `<span>„${esc(t)}“</span>`).join('')}</div>
    ${aktion('gruppe', 'Zwei Runden zu dritt', ['A und B reden. C ist der Echo-Prüfer. Danach tauscht ihr.', 'Runde 1: Zwei Minuten frei reden. Jeder sagt seine Meinung.', 'Runde 2 mit Echo-Regel: Erst wiederholen: „Du meinst also …“ Der andere sagt „Genau“ oder „Nicht ganz“. Dann: „Ich sehe das anders, weil …“', 'C passt auf: Wer ohne Echo antwortet, fängt noch mal an. C zählt die Echos.'])}
    ${naehe(['Runde 1 · frei', 'Runde 2 · Echo'], 'gar nicht', 'sehr')}
    <div class="ankreuzen">${feld('Als Echo-Prüfer habe ich gezählt:', 'Echos', 12)}</div>
    ${merkw(['zuhören', 'wiederholen', 'Meinung sagen'])}
    ${wissen('Wer sich verstanden fühlt, hört selbst besser zu. Darum bleibt ein Streit mit Echo-Regel oft ruhiger. Ihr müsst am Ende nicht einer Meinung sein.')}
  `));

  s.push(seite(4, `${merk('umbau')}
    ${ueb('4.3', 'Die Umbau-Werkstatt', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Manche Sätze greifen den Menschen an. Respektvoll heißt: Du kritisierst die Sache, nicht den Menschen. In der Werkstatt baut ihr Angriffe um.</p>
    <div class="ai">
      <div style="background:#fbe3ea"><span class="e">❌</span><b style="color:#b23157">Angriff auf den Menschen</b><span class="t">„Du bist so dumm.“ Der andere wehrt sich oder greift zurück an.</span></div>
      <div style="background:#dcf2ec"><span class="e">✅</span><b style="color:#0b6b59">Kritik an der Sache</b><span class="t">„Ich sehe das anders.“ Der andere kann etwas ändern.</span></div>
    </div>
    ${teil('🔧', 'Die drei Werkzeuge der Ich-Botschaft')}
    ${merkw(ICH_TEILE.map(([e, t]) => e + ' ' + t))}
    ${aktion('karten', `So geht es ${mat(M.angriff, M.werkzeug)}`, ['Legt die drei Werkzeug-Karten offen hin. Zieht eine Angriffs-Karte.', 'Welche Sache steckt hinter dem Angriff? Was ist wirklich passiert?', 'Baut den Satz mit den drei Werkzeugen um. Wer will, sagt ihn laut, mit ruhiger Stimme.', 'Die anderen zeigen Daumen hoch, Mitte oder runter: Klingt das respektvoll? Dann die nächste Karte.'])}
    ${teil('!', 'Verbinde jeden Angriff mit dem passenden Umbau.')}
    <div class="verbinden">
      <div class="vb-spalte stopp"><span class="vb-kopf" style="color:#b23157">❌ Angriff</span>${UMBAU_HEFT.map((i) => `<span class="vb">„${esc(UMBAU[i][0])}“<i></i></span>`).join('')}</div>
      <div></div>
      <div class="vb-spalte weiter"><span class="vb-kopf" style="color:#0b6b59">✅ Umbau</span>${UMBAU_REIHE.map((i) => `<span class="vb"><i></i>„${esc(UMBAU[i][1])}“</span>`).join('')}</div>
    </div>
    ${wissen('Bekannt gemacht hat die Ich-Botschaft der Psychologe Thomas Gordon. Merksatz: klar in der Sache, freundlich zum Menschen.')}
  `));

  s.push(seite(4, `${merk('pause')}
    ${ueb('4.4', 'Die 10-Sekunden-Pause', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Wenn dich etwas ärgert, kommt die Antwort oft zu schnell. Eine kurze Pause hilft, im Gespräch und im Chat. Welche Antwort passt? Das hängt oft davon ab, wer mitliest.</p>
    ${aktion('herz', 'So geht es', ['Eine Person liest eine ärgerliche Nachricht vor.', 'Hand auf den Bauch. Atme langsam ein und zähl bis 4. Atme aus und zähl bis 6. Lass die Schultern sinken.', 'Erst jetzt: Wähl eine Antwort und kreuz sie an.', 'Dann kommt eine Wechsel-Frage. Würdest du jetzt anders antworten?'])}
    <div class="chat">${CHATS.map(([m, o]) => `<div><span class="msg">${esc(m)}</span><span class="opts">${o.map((x) => `<span><i></i>${esc(x)}</span>`).join('')}</span><span></span><span class="wf">Wechsel-Frage: <span><i></i> Ich bleibe.</span><span><i></i> Ich ändere.</span></span></div>`).join('')}</div>
    ${merkw(['lesen', 'atmen', 'dann schreiben'])}
    ${ankreuzen('Nach der Pause fühle ich mich:', ['ruhiger', 'gleich', 'noch sauer'])}
    ${teil('!', 'Mein Plan. Kreuz eins oder zwei an.')}
    ${tickliste(PLAN4, 2)}
  `));

  s.push(seite(4, `
    <div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Für dich</span></div><h2>Meine Respekt-Werkzeuge</h2></div>
    <p class="lead">Das sind alle Werkzeuge aus diesem Heft. Kreuz deine drei wichtigsten an.</p>
    <div class="werkzeug">${WERKZEUGE.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${esc(t)}</b><i></i><span class="t">${esc(b)}</span></div>`).join('')}</div>
    ${check(['Ich achte auf Stimme, Blick und Haltung.', 'Ich kann zuhören, wiederholen und dann meine Meinung sagen.', 'Ich kritisiere die Sache, nicht den Menschen.'])}
    <p><b>Wenn Respekt fehlt:</b> Wirst du wegen deiner Herkunft, deiner Sprache, deiner Religion, deines Aussehens, einer Behinderung oder deiner Familie immer wieder schlecht behandelt? Oder passiert es jemand anderem?</p>
    <div class="nie">Es ist nicht deine Schuld.<span>Niemand darf dich schlecht behandeln, weil du so bist, wie du bist. Hol dir Hilfe. Du musst das nicht allein lösen.</span></div>
    <div class="hilfeseite">
      <div><span class="e">🧑‍🏫</span><span><b>Klassenlehrerin oder Klassenlehrer</b><span class="t">jeden Schultag</span></span></div>
      <div><span class="e">🧡</span><span><b>SePAS in deiner Schule</b><span class="t">hört zu und hilft weiter</span></span></div>
      <div><span class="e">📞</span><span><b>Kinder- und Jugendtelefon 116&nbsp;111</b><span class="t">kostenlos und anonym</span></span></div>
      <div><span class="e">💻</span><span><b>BEE SECURE Helpline 8002&nbsp;1234</b><span class="t">bei Hass und Hetze im Netz</span></span></div>
      <div><span class="e">🚨</span><span><b>Notruf 112</b><span class="t">bei Gefahr, sofort</span></span></div>
      <div><span class="e">🤝</span><span><b>Eine Person, der du vertraust</b><span class="t">Freundin, Freund, Familie, Trainer</span></span></div>
    </div>
  `));
  return s.join('\n');
}


// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 6mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .e { font-family: 'Noto Color Emoji'; font-size: 60pt; line-height: 1; }
.schild2 h1 { font-size: 40pt; }
.schild2 .buchst { font: 700 120pt/1 'Bricolage'; }
.schild2 p { font-size: 15pt; max-width: 160mm; }
.schild2 .klein2 { font-size: 11pt; color: #5b6474; }
.klapp-raster { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.klapp { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; display: grid; grid-template-rows: 1fr 1fr; }
.klapp > div { padding: 5mm 6mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 2mm; position: relative; }
.klapp > div:first-child { border-bottom: 0.4mm dotted #5b6474; }
.klapp .falz { position: absolute; right: 2mm; bottom: -2.4mm; font-size: 7pt; color: #5b6474; background: #fff; padding: 0 1mm; }
.klapp .band2 { position: absolute; top: 3mm; left: 3mm; right: 3mm; display: flex; justify-content: space-between; font: 700 7pt 'Bricolage'; letter-spacing: .08em; text-transform: uppercase; padding: 1.2mm 2mm; border-radius: 1.5mm; background: #dcf2ec; color: #0b6b59; }
.klapp .e { font-family: 'Noto Color Emoji'; font-size: 40pt; line-height: 1.1; }
.klapp .nm { font: 700 18pt 'Bricolage'; }
.klapp .lab2 { font-size: 13pt; }
.klapp dl { margin: 6mm 0 0; display: grid; grid-template-columns: auto 1fr; gap: 1mm 3mm; text-align: left; font-size: 11pt; }
.klapp dt { font-weight: 700; color: #0b6b59; } .klapp dd { margin: 0; font-weight: 700; }
.klapp .ueber { font-size: 10pt; color: #5b6474; font-style: italic; }
.drei-wand { flex: 1; display: flex; flex-direction: column; }
.drei-wand > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; }
.drei-wand > div:last-child { border-bottom: 0; }
.drei-wand .e { font-family: 'Noto Color Emoji'; font-size: 46pt; line-height: 1; }
.drei-wand h1 { font-size: 40pt; } .drei-wand p { font-size: 14pt; }
.zahl-quadrat { flex: 1; display: grid; place-items: center; }
.zahl-quadrat > div { width: 176mm; height: 176mm; border: 0.5mm dashed #8f9a94; display: grid; place-items: center; font: 700 150mm/1 'Bricolage'; color: #1f2b4d; }
.platz .e { font-size: 50pt; }
.platz .saetze { display: grid; gap: 2mm; font: 700 15pt 'Bricolage'; color: #5b6474; }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // M1 Fragen-Karten
  b.push(mraster(...k('fragen'), FRAGEN.map(([e, w]) => karte('Frage', vi[0], vi[1], 'Übung 1.1', { e, w }, 'text'))));
  // M2 Ecken A–D (zwei pro Seite)
  const ecke = (x) => `<div style="background:#eceafc"><span class="buchst" style="color:#3d33a8">${x}</span><p>Ecke ${x}</p>${x === 'D' ? '<p class="klein2">Übung 2.4: eigene Idee</p>' : ''}</div>`;
  b.push(mseite(MI.ecken.kap, MI.ecken.code, MI.ecken.titel + ' 1/2', minfo('ecken'), `<div class="schild2">${ecke('A')}${ecke('B')}</div>`));
  b.push(mseite(MI.ecken.kap, MI.ecken.code, MI.ecken.titel + ' 2/2', minfo('ecken'), `<div class="schild2">${ecke('C')}${ecke('D')}</div>`));
  // M3 Hinweis-Karten: drei Sätze zu je vier Karten
  const rk = (n, [h1, h2]) => `<div class="karte text"><div class="band" style="background:${or[1]};color:${or[0]}"><span>Hinweis-Karte ${n}</span><span>Übung 1.3</span></div><div class="e">🚌</div><div class="w" style="font-size:12.5pt">${esc(h1)}</div><div class="w" style="font-size:12.5pt">${esc(h2)}</div><div class="s">Nicht zeigen, nur vorlesen.</div></div>`;
  b.push(mraster(...k('raetsel'), [0, 1, 2].flatMap(() => RAETSEL.map((h, i) => rk(i + 1, h)))));
  // M4 Steckbrief-Karten zum Falten
  const klapp = ([e, n, t, q, ue]) => `<div class="klapp"><div><span class="band2"><span>Steckbrief</span><span>Übung 2.1</span></span><span class="e">${e}</span><span class="nm">${esc(n)}</span><span class="lab2">${esc(t)}</span><span class="falz">✂ hier nach hinten falten</span></div>
    <div><span class="band2"><span>Auflösung</span><span>${esc(n)}</span></span><dl>${q.map(([f, o, r]) => `<dt>${esc(f)}:</dt><dd>${esc(o[r])}</dd>`).join('')}</dl><span class="ueber">${esc(ue)}</span></div></div>`;
  b.push(mseite(...k('steckbrief'), `<div class="klapp-raster">${STECKBRIEFE.map(klapp).join('')}</div>`));
  // M5 Wand-Schilder
  b.push(mseite(...k('waende'), `<div class="drei-wand">${DREI.map(([, e, t, bsp, f, z]) => `<div style="background:${z}"><span class="e">${e}</span><h1 style="color:${f}">${t}</h1><p style="color:${f}">${esc(bsp)}</p></div>`).join('')}</div>`));
  // M6 Szenen-Karten
  b.push(mraster(...k('szenen'), SZENEN.map(([t], i) => karte('Szene ' + (i + 1), vi[0], vi[1], 'Schubladen-Treppe', { e: '🪜', w: t }, 'text')), 2));
  // M7 Zahl-Karte
  b.push(mseite(...k('zahl'), `<div class="zahl-quadrat"><div>6</div></div><p style="text-align:center;font-size:9pt;color:#5b6474">Ohne Strich und ohne Hinweis, wo oben ist. Die Kopfzeile abschneiden.</p>`));
  // M8 Standbild-Karten
  b.push(mraster(...k('standbild'), STANDBILDER.map(([e, t, g]) => `<div class="karte text"><div class="band" style="background:${or[1]};color:${or[0]}"><span>Standbild</span><span>Übung 3.2</span></div><div class="e">${e}</div><div class="w" style="font-size:14pt">${esc(t)}</div><div class="s" style="border-top:0.3mm dashed #c9d0da;padding-top:2mm"><b>Geheimer Grund:</b> ${esc(g)}</div></div>`), 2));
  // M9 Streit-Karten
  b.push(mraster(...k('streit'), STREIT.map(([e, w]) => karte('Streit', vi[0], vi[1], 'Übung 3.3', { e, w }, 'text')), 2));
  // M10 Platz-Schilder
  const platz = (x, f, z) => `<div class="platz" style="background:${z}"><span class="e">👣</span><h1 style="color:${f}">Platz ${x}</h1><div class="saetze"><span>Ich sehe …</span><span>Ich weiß …</span><span>Ich will …</span><span>Ich fühle …</span></div></div>`;
  b.push(mseite(...k('plaetze'), `<div class="schild2">${platz('A', '#3d33a8', '#eceafc')}${platz('B', '#a35f00', '#fdf0d8')}</div>`));
  // M11 Haltungs-Karten
  b.push(mraster(...k('haltung'), HALTUNGEN.map(([e, w], i) => karte('Haltung ' + (i + 1), gr[0], gr[1], 'Übung 4.1', { e, w, s: 'Sag: „Ich sehe das anders.“ So, wie es hier steht.' })), 2));
  // M12 Ja und Nein
  b.push(mseite(...k('janein'), `<div class="schild2"><div style="background:#dcf2ec"><span class="e">👍</span><h1 style="color:#0b6b59">Ja</h1><p style="color:#0b6b59">Das finde ich auch.</p></div><div style="background:#fbe3ea"><span class="e">👎</span><h1 style="color:#b23157">Nein</h1><p style="color:#b23157">Das sehe ich anders.</p></div></div>`));
  // M13 Angriffs-Karten, M14 Werkzeug-Karten
  b.push(mraster(...k('angriff'), UMBAU.map(([a]) => karte('Angriff', ro[0], ro[1], 'Übung 4.3', { e: '❌', w: '„' + a + '“' }, 'text')), 2));
  b.push(mraster(...k('werkzeug'), ICH_TEILE.map(([e, w, s2], i) => karte('Werkzeug ' + (i + 1), gr[0], gr[1], 'Übung 4.3', { e, w, s: s2 })), 1));
  return b.join('\n');
}


// ---------------------------------------------------------------- Kleines Lehrerheft: eine Seite je Doppelstunde
const { lseite, lband } = lehrerRahmen({ nr: '13', thema: 'Respekt', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.wechsel li { margin: .6mm 0; } .wechsel i { color: var(--k); }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
.l-loes { font-size: 8.8pt; }
`;
const mc = (key) => mcode(M[key]);
function lehrerheft() {
  const p = [];
  const loesung = 'Platz 1 Lea (Schach), Platz 2 Aylin (Tanzen), Platz 3 Noah (Gitarre), Platz 4 Tiago (Fußball).';
  // Seite 1: Überblick
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #13 · Lehrerheft · Fassung 7</span><h1>Respekt · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten. Gebaut für Gruppen von 3 bis 5 Jugendlichen, geht auch mit bis zu 12. Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …). Dieselbe Nummer steht im Schülerheft bei der Übung.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Alle anders</b>Gemeinsamkeiten-Rennen mit Rekord · Ecken-Wirbel · Rätsel in Teilen mit Spielbericht · Der stille Kreis</div>
      <div style="${kv(2)}"><b>2 · Vorurteile erkennen</b>Schubladen-Raten mit Steckbriefen · Tajfel-Frage · Zwei-Fragen-Probe an drei Wänden · Schubladen-Treppe · Zwickmühlen-Ecken</div>
      <div style="${kv(3)}"><b>3 · Mich hineinversetzen</b>Mitte-Experiment (6 oder 9) mit Geschmack, Fakt, Sicht · Standbild mit Geheimnis · Platz tauschen zu dritt · Zeichnen nach Gehör</div>
      <div style="${kv(4)}"><b>4 · Respektvoll reden</b>Ton-Spiel mit drei Kanälen · Echo-Gespräch mit Echo-Prüfer · Umbau-Werkstatt (Ich-Botschaft) · Chat-Pause mit Wechsel-Frage · Hilfe-Seite</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 4 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Alles ist freiwillig. „Weiter“ ist immer eine gute Antwort. Die Hefte werden nicht eingesammelt.', 'Keine Gruppe vorführen: nie „Wer ist hier Muslim?“ oder „Erzähl mal, wie das bei euch ist“. Niemand spricht für eine Gruppe.', 'Keine Vorurteile über echte Gruppen an der Tafel sammeln. Geübt wird an erfundenen Personen und harmlosen Gruppen.', 'Fällt ein abwertender Spruch: ruhig und kurz stoppen („Das ist abwertend. Das sagen wir hier nicht.“), Gespräch danach allein.', 'Meldet sich jemand als betroffen: zuhören, ernst nehmen, nicht relativieren, SePAS einbeziehen.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Sie spielen mit: Gemeinsamkeiten-Rennen, Ecken-Wirbel, stiller Kreis, Mitte-Experiment. Beim Zeichnen nach Gehör beschreibt eine Person, zwei zeichnen.', 'Rätsel in Teilen: Eine Person nimmt zwei Hinweis-Karten.', 'Standbild: Eine Person baut, zwei raten. Oder Sie bauen mit.', 'Platz tauschen und Echo-Gespräch sind für genau drei Personen gebaut (A, B und Beobachter).'])}
    </div>`));

  // Kapitel 1
  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. ${S('rennen') - 1}–${S('kreis')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass Gemeinsamkeiten Nähe schaffen, dass jeder zu vielen wechselnden Gruppen gehört und dass verschiedene Menschen zusammen mehr schaffen. Merkwörter: anders ist nicht falsch; neugierig sein, fragen, verbinden.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Stoppuhr; vier Ecken im Raum frei machen', 'Stuhlkreis für den stillen Kreis', 'Fragen-Karten mischen'])}${lbox('Drucken', [`${mc('fragen')} Fragen-Karten: ein Satz pro Paar`, `${mc('ecken')} Ecken-Schilder A–D (auch für 2.4)`, `${mc('raetsel')} Hinweis-Karten: ein Satz pro Gruppe`])}</div>
    ${lablauf([
      ['0–5', `<b>Einstieg.</b> Kapitelseite. Regel: Jeder erzählt nur, was er erzählen will. „Weiter“ ist erlaubt.`, `S. ${S('rennen') - 1}`],
      ['5–30', `<b>1.1 Gemeinsamkeiten-Rennen.</b> Paare, zu dritt spielen Sie mit. Nähe vorher, 3 Min Fragen-Karten, Striche zählen, Nähe nachher. Runde 2 mit neuem Partner: neuer Rekord? ${lsag('Unterschiede sieht man sofort. Gemeinsamkeiten muss man suchen.')}`, `S. ${S('rennen')}`],
      ['30–45', `<b>1.2 Ecken-Wirbel.</b> Schilder A–D in die Ecken. Sie rufen die sechs Themen aus dem Heft und gehen selbst mit. Nach jeder Runde Namen eintragen. ${lsag('Mit jedem habt ihr etwas gemeinsam, mit niemandem alles.')}`, `S. ${S('wirbel')}`],
      ['45–70', `<b>1.3 Rätsel in Teilen.</b> Vorhersage, 1 Min allein, dann nur reden, nicht zeigen. Zeit messen, Spielbericht ankreuzen. Lösung: ${loesung} ${lsag('Jede Person hatte ein Stück. Erst zusammen war es ganz.')}`, `S. ${S('raetsel')}`],
      ['70–90', `<b>1.4 Der stille Kreis.</b> Sie sitzen mit im Kreis und stehen selbst auch auf. Sätze langsam vorlesen (unten), nach jedem ein Atemzug. Danach eintragen.`, `S. ${S('kreis')}`],
      ['90–100', `<b>Plan und Kapitel-Check.</b> Freiwillig: Was hat euch überrascht?`, `S. ${S('kreis')}`],
    ])}
    ${lbox('Zum Vorlesen: Der stille Kreis', `<ol class="l-liste">${KREIS_SAETZE.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Ecken-Wirbel mit vier Themen. Im stillen Kreis vier Sätze. Beim Rennen nur eine Runde.')}${lbox('Darauf achten', 'Nur Vorlieben, keine Fragen zu Herkunft, Religion, Familie oder Körper. Keine eigenen Sätze im stillen Kreis ergänzen. Wer sitzen bleibt, wird nicht angesprochen. Wer nicht gut laufen kann: Die anderen kommen in seine Ecke.', 'warn')}</div>`));

  // Kapitel 2
  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('schublade') - 1}–${S('k2ende')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen merken, wie schnell der Kopf aus einem Etikett ein ganzes Bild macht, unterscheiden Vorurteil, Urteil und Beobachtung, sehen, wie aus Worten Taten werden können, und entscheiden in Zwickmühlen, was ihnen Respekt wert ist.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['drei Wände für die Schilder freihalten', 'Ecken-Schilder A–D hängen noch (aus Kapitel 1)', 'Steckbrief-Karten falten'])}${lbox('Drucken', [`${mc('steckbrief')} Steckbrief-Karten · ${mc('waende')} Wand-Schilder`, `${mc('szenen')} Szenen-Karten: ein Satz pro Gruppe`, `${mc('ecken')} Ecken-Schilder A–D`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('schublade') - 1}`],
      ['3–18', `<b>2.1 Schubladen-Raten.</b> Sie zeigen die vier Karten nacheinander. Alle tippen still, dann umdrehen, Treffer zählen. ${lsag('Ihr hattet nur ein Etikett. Den Rest hat euer Kopf eingefüllt.')}`, `S. ${S('schublade')}`],
      ['18–28', `<b>Woher kamen die Tipps?</b> Kette lesen, Tajfel-Frage tippen lassen, dann Auflösung (steht kopfüber). ${lsag('Schubladen hat jeder. Gefährlich wird es, wenn man sie nicht mehr aufmacht.')}`, `S. ${S('schublade') + 1}`],
      ['28–48', `<b>2.2 Zwei-Fragen-Probe.</b> Gesten üben. Ein Jugendlicher liest vor, alle gehen zu einer Wand. Bei 5, 6 und 9 lohnt das Gespräch (Lösung unten).`, `S. ${S('probe')}`],
      ['48–63', `<b>2.3 Schubladen-Treppe.</b> Szenen-Karten auf die Stufen sortieren, dann zwei Szenen: Wer stoppt wie? ${lsag('Auf jeder Stufe kann man stoppen. Unten ist es leichter.')}`, `S. ${S('treppe')}`],
      ['63–92', `<b>2.4 Zwickmühlen-Ecken.</b> Pro Zwickmühle: still wählen, in die Ecke, ein Satz pro Ecke, dann Ihre Wechsel-Frage (unten). ${lsag('Was gewinnst du, was verlierst du?')}`, `S. ${S('zwick')}`],
      ['92–100', `<b>Meine Schublade öffnen (still, privat), Plan, Hilfe-Leiste, Kapitel-Check.</b>`, `S. ${S('k2ende')}`],
    ])}
    ${lbox('Lösungen und Wechsel-Fragen', `<p class="l-loes"><b>2.2:</b> ${SAETZE.map(([, v, h], i) => `${i + 1} ${v === 'V' ? 'Vorurteil' : v === 'U' ? 'Urteil' : 'Beobachtung'}${[2, 4, 5, 6, 8].includes(i) ? ` <i>(${esc(h)})</i>` : ''}`).join(' · ')}</p>
      <p class="l-loes"><b>2.3 (Vorschlag, Diskussion erlaubt):</b> ${SZENEN.map(([, st], i) => `${i + 1} → Stufe ${st}`).join(' · ')}</p>
      <ol class="l-liste wechsel">${DILEMMAS.map((d) => `<li><b>${esc(d.kurz)}:</b> <i>${esc(d.wechsel)}</i></li>`).join('')}</ol><p class="l-loes"><b>Weitere Zwickmühlen:</b> ${DILEMMAS_EXTRA.map(([t, w]) => `${esc(t)} <i>${esc(w)}</i>`).join(' · ')}</p>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bei der Probe sechs Sätze. Zwei Zwickmühlen statt drei.')}${lbox('Darauf achten', 'Kommt ein Klischee über eine echte Gruppe, nicht diskutieren: die zwei Fragen darauf anwenden und weitergehen. Wer selbst Ausgrenzung erlebt, kann bei der Treppe betroffen sein: später allein ansprechen.', 'warn')}</div>`));

  // Kapitel 3
  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('mitte') - 1}–${S('platz') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass der Standort bestimmt, was man sieht, unterscheiden Geschmack, Fakt und Sicht, suchen Gründe hinter Verhalten und wechseln im Rollenspiel den Blick (sehen, wechseln, fragen). Verstehen heißt nicht recht geben.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['eine Tasse mit Bild oder Aufkleber auf nur einer Seite', 'Stuhlkreis; Bild der Tasse zu einer Hälfte des Kreises drehen'])}${lbox('Drucken', [`${mc('zahl')} Zahl-Karte „6“ auf festes Papier`, `${mc('standbild')} Standbild-Karten · ${mc('streit')} Streit-Karten`, `${mc('plaetze')} Platz-Schilder A und B`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('mitte') - 1}`],
      ['3–23', `<b>3.1 Mitte-Experiment.</b> Vorhersage, still ankreuzen, vergleichen, Platz tauschen. Dann die fünf Streits zuordnen. ${lsag('Beide hatten recht. Aber nicht bei jedem Streit: Manchmal kann man nachschauen.')}`, `S. ${S('mitte')}`],
      ['23–48', `<b>3.2 Standbild mit Geheimnis.</b> Reihum bauen ein oder zwei Personen, die anderen sammeln Gründe (Striche). Vier bis sechs Karten. ${lsag('Was ich sehe, ist nicht immer der Grund.')}`, `S. ${S('standbild')}`],
      ['48–83', `<b>3.3 Platz tauschen.</b> Einmal vorspielen (Sie sind B). Dann zu dritt mit Streit-Karten und Platz-Schildern, drei Runden, Rollen wechseln. ${lsag('Ich kann dich verstehen und trotzdem anders denken.')}`, `S. ${S('platz')}`],
      ['83–95', `<b>3.4 Zeichnen nach Gehör.</b> Eine Minute zeichnen, dann je drei Minuten beschreiben. In Runde 1 sind auch Nicken und Kopfschütteln verboten. Danach vergleichen. ${lsag('Für dich war es klar. Beim anderen kam etwas anderes an. Das passiert im Streit ständig.')}`, `S. ${S('platz') + 1}`],
      ['95–100', `<b>Plan und Kapitel-Check.</b>`, `S. ${S('platz') + 1}`],
    ])}
    ${lbox('Lösung „Wer hat recht?“', `<p class="l-loes">${WER_RECHT.map(([, x], i) => `${i + 1} ${x === 'G' ? 'Geschmack' : x === 'F' ? 'Fakt' : 'Sicht'}`).join(' · ')}. Zu 4: ein Fakt, aber oft nicht mehr prüfbar. Dann hilft fragen und eine Regel finden. Zu 3 und 5: Beide Sichten sind echt, darum fragen.</p>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Drei Standbilder statt sechs. Beim Platz-Tauschen zwei Runden.')}${lbox('Darauf achten', 'Die Szenen sind erfunden und harmlos. Reagiert jemand betroffen (zum Beispiel „allein in der Pause“), nicht nachfragen, später allein ansprechen. Berührung ist freiwillig, ohne Begründung.', 'warn')}</div>`));

  // Kapitel 4
  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('ton') - 1}–${S('pause') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, wie Stimme und Körper eine Aussage verändern, üben das Echo-Gespräch, bauen Angriffe mit der Ich-Botschaft um und üben eine Pause vor der Antwort, auch im Chat.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Klebeband: eine Linie im Raum', 'Sätze für die Meinungs-Linie aus dem Heft auswählen'])}${lbox('Drucken', [`${mc('haltung')} Haltungs-Karten · ${mc('janein')} Schilder Ja und Nein`, `${mc('angriff')} Angriffs-Karten · ${mc('werkzeug')} Werkzeug-Karten`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('ton') - 1}`],
      ['3–18', `<b>4.1 Ton-Spiel.</b> Reihum je eine Karte, immer derselbe Satz. Runde 1–2 normal, 3–4 Augen zu, 5–6 ohne Ton. Respektvoll sind 1 und 6. ${lsag('Derselbe Satz, sechs Wirkungen. Stimme, Blick und Haltung reden mit.')}`, `S. ${S('ton')}`],
      ['18–45', `<b>4.2 Echo-Gespräch.</b> Meinungs-Linie mit zwei, drei Sätzen. Sie zeigen die Echo-Regel einmal vor. Zu dritt: A, B, Echo-Prüfer; dreimal tauschen. ${lsag('Erst zeigen, dass ich dich verstanden habe. Dann sage ich, was ich denke.')}`, `S. ${S('echo')}`],
      ['45–70', `<b>4.3 Umbau-Werkstatt.</b> Angriff und Sache an einem Beispiel. Dann Karte für Karte umbauen, Daumen-Rückmeldung, danach die Verbinde-Aufgabe. Lösung: ${UMBAU_HEFT.map((i, n) => `${n + 1} → ${UMBAU_REIHE.indexOf(i) + 1}`).join(', ')}.`, `S. ${S('umbau')}`],
      ['70–85', `<b>4.4 Chat-Pause.</b> Nachricht vorlesen, Pause anleiten (4 ein, 6 aus), wählen. Dann Ihre Wechsel-Frage (unten). ${lsag('Es gibt nicht die eine richtige Antwort. Es kommt darauf an, wer mitliest.')}`, `S. ${S('pause')}`],
      ['85–100', `<b>Werkzeuge und Hilfe-Seite.</b> Gemeinsam lesen, Hilfe-Wege nennen, Raum des SePAS sagen. Kapitel-Check.`, `S. ${S('pause')}–${S('pause') + 1}`],
    ])}
    ${lbox('Wechsel-Fragen zur Chat-Pause (nur Sie lesen sie vor)', `<ol class="l-liste wechsel">${CHATS.map(([m, , w]) => `<li><b>${esc(m)}</b> <i>${esc(w)}</i></li>`).join('')}</ol>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Ton-Spiel mit vier Runden. Echo-Gespräch nur mit der Echo-Runde. In der Werkstatt drei Karten.')}${lbox('Darauf achten', 'Angriffe nur von den Karten, nie gegen eine Person im Raum. Wer Deutsch als Zweitsprache spricht, darf beim Echo mit wenigen Wörtern wiederholen. Keine Meinungs-Sätze zu Religion, Politik oder Herkunft.', 'warn')}</div>
    <div style="zoom:.93">${IPAD_BOX}</div>
    <div style="zoom:.93">${lbox('Quellen', 'Ähnlichkeit: Byrne 1971. Puzzle-Methode: Aronson 1978. Minimale Gruppen: Tajfel, Billig, Bundy, Flament 1971. Stufen des Vorurteils: Allport 1954. Perspektive: Piaget, Inhelder 1956; Attributionsfehler: Ross 1977. Wer spricht, überschätzt, wie klar es beim anderen ankommt: Keysar, Henly 2002. Ich-Botschaft: Gordon 1970. Echo: aktives Zuhören nach Rogers. Die Regel „7 % Worte, 93 % Körper“ (Mehrabian) gilt nur für eine sehr enge Versuchslage; sagen Sie nur: Ton und Körper reden mit.', 'leise')}</div>`));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };   // erster Durchlauf: Seitenzahlen sammeln
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-13-Respekt-Heft', 'Kompass #13 Respekt · Heft', HEFT_CSS + RES_CSS + MPILL_CSS, HEFT_HTML],
  ['Kompass-13-Respekt-Lehrerheft', 'Kompass #13 Respekt · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-13-Respekt-Material', 'Kompass #13 Respekt · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '13-respekt' });
