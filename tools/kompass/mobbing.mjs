// KOMPASS #10 „Mobbing“ – Fassung 6 (8.12.2026, nach dem Feedback zu #01): Schülerheft, kleines Lehrerheft und Material
// (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: alles klappt zu dritt (Lehrperson spielt mit, keine Klassen-Abstimmung, kein Klassenplakat mit Punkten),
//   Tisch-Theater mit Rollen-Figuren statt Standbilder zu fünft, Grauzonen und Wechsel-Fragen in der Drei-Finger-Probe,
//   „Stimmt das?“ statt Wunsch-Rolle anmalen, „Petzen oder Hilfe holen?“ mit echten Zwickmühlen, Mut-Karten zum Überreichen,
//   Hilfe-Gespräch aus Sicht von Zeugen (niemand spielt eine Person, die gemobbt wird), Schätzen und Bremsen-Karten statt geheimer Abstimmung,
//   Szenen-Theater: alle sind Zuschauer und probieren sichere Wege (Spielbericht), Regel-Karten mit Regel-Test und Vertrag,
//   Zahnpasta-Test und Weiterleit-Baum rechnen statt Weiterleit-Spiel, Kims Handy aus Papier, Gegenrede in drei Arten und Dilemma-Ecken.
// Vier Kapitel à Doppelstunde: 1 Was ist Mobbing? · 2 Wenn es mich trifft · 3 Hinschauen und handeln · 4 Mobbing im Netz
//   node tools/kompass/mobbing.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
// Schutzregeln: keine echten Fälle, niemand spielt die Person, die gemobbt wird (dafür gibt es Kim aus Papier), Rollen nur per Karte oder Figur,
//   immer mit Hilfe-Wegen (Klassenlehrer/in, SePAS, 116 111, BEE SECURE Helpline 8002 1234, Notruf 112) und „Es ist nie deine Schuld“.
// Die Online-Kapitel KP10-1 … KP10-4 (insel/src/lycee/kurs/kp10.js) vertiefen allein, mit anderen Beispielen.
import { join } from 'node:path';
import { HIER, esc, fall, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, ausgeben,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { IPAD_BOX } from './zwickmuehlen.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
// Figuren aus vorhandenen Heften (keine neuen): g = #05 Grenzen, n = #07 Netz, f = #02 Gefühle
const FIG = { g: peepsLaden('peeps-grenzen.json'), n: peepsLaden('peeps-netz.json'), f: peepsLaden('peeps-gefuehle.json') };
const peep = (k, h, extra = '') => { const [d, s] = k.split(':'); return FIG[d](s, h, extra); };
const KAP = kapitel({
  1: ['Was ist Mobbing?', 'Erkennen und benennen'],
  2: ['Wenn es mich trifft', 'Hilfe holen ist stark'],
  3: ['Hinschauen und handeln', 'Gemeinsam gegen Mobbing'],
  4: ['Mobbing im Netz', 'Fair bleiben, Hilfe holen'],
});
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '10', thema: 'Mobbing', KAP, peep, fussText: 'Es ist nie deine Schuld. Hilfe: Klassenlehrer/in, SePAS, 116 111' });

// Seitenzahlen im Heft: merk('x') auf einer Seite, S('x') liefert sie (zwei Durchläufe, damit Verweise immer stimmen)
let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

// Material: Reihenfolge = Reihenfolge im Kurs. Nummer M1 … steht im Heft bei der Übung, im Lehrerheft und auf jeder Vorlage.
const MATERIAL = [
  ['kim', 'Kim aus Papier', '1.2', 'knitter', 1, 'drei Stück: zum Knicken, für den Mut-Stuhl, für das Szenen-Theater'],
  ['figuren', 'Rollen-Figuren zum Aufstellen', '1.3', 'tisch', 1, 'ein Bogen pro Gruppe · ausschneiden, in der Mitte falten'],
  ['szenen', 'Szenen-Karten', '1.3', 'tisch', 1, 'ein Satz pro Gruppe · auch für 3.2 · ausschneiden'],
  ['mut', 'Mut-Karten für Kim', '2.2', 'mutstuhl', 2, 'ein Bogen für vier Personen · ausschneiden'],
  ['hilfe', 'Situationskarten Hilfe-Gespräch', '2.3', 'gespraech', 2, 'ein Satz pro Dreiergruppe · ausschneiden'],
  ['kaertchen', 'Hilfe-Kärtchen', '2.4', 'hand', 2, 'eins pro Person · ausschneiden'],
  ['bremsen', 'Bremsen-Karten', '3.1', 'bremsen', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['regeln', 'Regel-Karten', '3.3', 'regeln', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['vertrag', 'Unser Vertrag gegen Mobbing', '3.3', 'regeln', 3, 'einer pro Gruppe · gern auf A3'],
  ['handy', 'Kims Handy aus Papier', '4.2', 'notfall', 4, 'eins pro Paar oder Dreiergruppe'],
  ['chats', 'Chat-Karten', '4.2', 'notfall', 4, 'ein Satz pro Paar oder Dreiergruppe · ausschneiden'],
  ['post', 'Kims Post', '4.3', 'gegenrede', 4, 'auf A3 vergrößern · an die Wand hängen'],
  ['dilemma', 'Schilder Dilemma-Ecken A–D', '4.3', 'dilemma', 4, 'in vier Ecken des Raums hängen'],
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte
const MERKMALE = [['🔁', 'Immer wieder', 'Es passiert nicht einmal, sondern oft, über Wochen.'], ['🎯', 'Mit Absicht', 'Es ist kein Versehen. Jemand will verletzen oder ausschließen.'], ['⚖️', 'Ungleich stark', 'Die Person kann sich kaum wehren. Oft sind es mehrere gegen eine.']];
// 1.1 [Situation, Lösung, Wechsel-Frage (nur Lehrperson)]; 4, 7 und 8 sind Grauzonen
const PROBE = [
  ['Jemand rempelt dich im Gang an, aus Versehen. Er sagt „Sorry“.', 'kein Mobbing: ein Versehen'],
  ['Jeden Morgen verstecken drei Jungs Elifs Federmäppchen. Sie lachen, wenn sie sucht.', 'Mobbing: alle drei Merkmale'],
  ['Noah und Tiago streiten laut über ein Fußballspiel. Morgen spielen sie wieder zusammen.', 'Streit: beide sind gleich stark'],
  ['Seit Wochen nennen alle Ben „Zwerg“. Ben lacht immer mit.', 'wahrscheinlich Mobbing: Mitlachen heißt nicht, dass es okay ist', 'Ben sagt zu Hause, dass er nicht mehr in die Schule will.'],
  ['Inès ist wütend und sagt einmal zu Ben: „Du nervst!“', 'nicht nett, aber kein Mobbing: einmal'],
  ['Über Aylin geht seit zwei Wochen ein Gerücht herum. Immer mehr erzählen es weiter.', 'Mobbing: alle drei Merkmale'],
  ['Luca und Mia machen seit Monaten Witze übereinander. Beide lachen.', 'Spaß unter Gleichen', 'Seit gestern lacht Mia nicht mehr. Luca macht weiter, und die anderen lachen mit.'],
  ['Pit wird nie in eine Gruppe eingeladen. Niemand sagt etwas Gemeines. Es passiert jede Woche.', 'Mobbing ohne Worte: ausschließen', 'Die anderen wissen gar nicht, dass Pit gern mitmachen würde.'],
];
const WOCHE = [['Mo', '🪑', 'Keiner setzt sich neben Kim.'], ['Di', '🗣️', 'Jemand ruft: „Iiih, Kim!“'], ['Mi', '📱', 'Ein Foto von Kim wird im Chat ausgelacht.'], ['Do', '😂', 'Alle lachen, als Kim an die Tafel geht.'], ['Fr', '⚽', 'Beim Fußball wählt niemand Kim.']];
const ENTSCHULDIGUNGEN = ['Sorry, Kim, das war nicht so gemeint.', 'Tut mir leid, ich habe nur mitgelacht.', 'Entschuldigung, ich lösche das Foto.', 'Es tut mir leid, dass ich nichts gesagt habe.', 'Sorry. Du kannst morgen in meinem Team spielen.'];
const KIMS_WOCHE = [
  'Das ist Kim. Kim ist neu in der Gruppe. Am Montagmorgen ist Kim noch ganz glatt. Schaut Kim genau an.',
  'Montag: Keiner setzt sich neben Kim. Kim sitzt allein in der letzten Reihe.',
  'Dienstag: Als Kim in den Raum kommt, ruft jemand: „Iiih, Kim!“ Ein paar lachen.',
  'Mittwoch: Ein Foto von Kim geht im Klassenchat herum. Darunter stehen lachende Smileys.',
  'Donnerstag: Kim muss an die Tafel. Alle lachen, bevor Kim etwas gesagt hat.',
  'Freitag: Beim Fußball wählt niemand Kim. Kim bleibt am Rand stehen.',
];
// Teilnehmerrollen (nach Salmivalli u. a. 1996) in einfachen Worten; die Person, die gemobbt wird, ist immer Kim aus Papier
const ROLLEN = [['👑', 'Anführer/in', 'fängt an'], ['🤜', 'Mitmacher/in', 'macht mit'], ['👏', 'Anfeuerer/in', 'lacht, klatscht'], ['🙈', 'Zuschauer/in', 'schaut weg, sagt nichts'], ['🛡️', 'Helfer/in', 'hilft Kim']];
const ROLLEN_HALTUNG = ['zeigt auf Kim, steht breit da', 'steht dicht neben der Anführerin oder dem Anführer', 'hält sich lachend die Hand vor den Mund', 'dreht sich halb weg und schaut aufs Handy', 'steht neben Kim und streckt eine Hand aus'];
// [Zeichen, Ort, Szene, einziger Satz der Anführer-Figur (keine Beleidigung)]
const SZENEN = [['🧢', 'In der Pause', 'Kims Mütze wird herumgeworfen.', 'Fang! Hier rüber!'], ['🍽️', 'In der Kantine', 'Kim kommt mit dem Tablett. Alle sagen: „Besetzt!“', 'Besetzt! Alles besetzt!'], ['🚌', 'Im Bus', 'Hinter Kim wird getuschelt und gelacht.', 'Psst, schau mal, da vorne.'], ['🏐', 'Im Sport', 'Kim wird als Letzte oder Letzter gewählt.', 'Na gut, dann halt Kim.'], ['🎤', 'Vor der Klasse', 'Jemand macht Kims Stimme nach.', 'Hört mal, so redet Kim!'], ['📱', 'Am Handy', 'Ein Foto von Kim geht herum.', 'Habt ihr das gesehen? Schickt es weiter!']];
// 1.4 Stimmt das? [Satz, Lösung]
const STIMMT = [
  ['Wer nur zuschaut, hat mit Mobbing nichts zu tun.', 'stimmt nicht: Zuschauer sind das Publikum'],
  ['Mobbing hört meistens von allein auf.', 'stimmt nicht: Es braucht fast immer Hilfe von außen'],
  ['Wer mobbt, will oft vor den anderen gut dastehen.', 'stimmt'],
  ['Ein einziger gemeiner Satz ist schon Mobbing.', 'stimmt nicht, aber er kann trotzdem wehtun'],
  ['Auch eine Freundin oder ein Freund kann mobben.', 'stimmt'],
  ['Wenn alle mitlachen, ist es nicht so schlimm.', 'stimmt nicht: Mitlachen macht es schlimmer'],
];

// 2.1 Petzen oder Hilfe holen? [Fall, Hinweis für die Lehrperson]
const PETZEN = [
  ['Tom hat bei der Probe abgeschrieben. Du sagst es der Lehrerin.', 'kommt drauf an: Will ich Tom schaden oder geht es mir um Fairness?'],
  ['Elif wird seit Wochen ausgelacht. Du sagst es dem SePAS.', 'Hilfe holen'],
  ['Ben hat dir einmal den Radiergummi weggenommen. Du gehst sofort zur Aufsicht.', 'eher Petzen: einmal, erst selbst klären'],
  ['Ein Freund wird bedroht. Er sagt: „Sag es niemandem!“ Du erzählst es trotzdem.', 'Hilfe holen: Bei Gefahr gilt kein Geheimnis'],
  ['Im Chat wird ein Foto von Mateo ausgelacht. Du zeigst es deiner Mutter.', 'Hilfe holen'],
];
// 2.2 Sätze sortieren [Satz, Lösung]
const SAETZE = [
  ['Es ist nicht deine Schuld.', 'hilft'], ['Wehr dich halt!', 'kommt drauf an: setzt unter Druck, wer sich nicht wehren kann'], ['Setz dich zu uns.', 'hilft'],
  ['Ignorier das einfach.', 'kommt drauf an: bei einem Spruch vielleicht, bei Mobbing nicht'], ['Selbst schuld.', 'hilft nicht'], ['Komm, wir gehen zusammen zum SePAS.', 'hilft'],
  ['Ich regel das für dich.', 'kommt drauf an: erst fragen, was Kim will'], ['Das ist doch nur Spaß.', 'hilft nicht'], ['Stell dich nicht so an.', 'hilft nicht'],
];
const MUT_IDEEN = [['💚', 'Ich bin auf deiner Seite.'], ['🙅', 'Was die sagen, stimmt nicht.'], ['❓', 'Willst du darüber reden?'], ['📞', 'Du kannst auch 116 111 anrufen.'], ['🌟', 'Du bist okay, so wie du bist.']];
// 2.3 Hilfe-Satz aus Sicht einer Zeugin oder eines Zeugen; klappt genauso, wenn es dich selbst trifft
const HILFE_SATZ = [['🙋', 'Ansprechen', '„Haben Sie kurz Zeit? Es ist wichtig.“'], ['📍', 'Was passiert', '„Seit zwei Wochen nehmen zwei Ältere Elif in der Pause …“'], ['💬', 'Was ich sehe', '„Elif sitzt nur noch allein. Ich mache mir Sorgen.“'], ['🎯', 'Was ich mir wünsche', '„Ich will, dass es aufhört. Was können wir tun?“']];
// Situationskarten: immer eine erfundene Figur, A hat es gesehen
const HILFE_KARTEN = [
  ['🎒', 'Elif', 'Seit drei Wochen versteckt jemand jeden Morgen Elifs Sachen. Du hast es gesehen.'],
  ['🍽️', 'Pit', 'In der Kantine sagen alle „Besetzt!“, wenn Pit kommt. Jeden Tag.'],
  ['🗣️', 'Aylin', 'Über Aylin geht ein Gerücht herum. Du weißt, dass es nicht stimmt.'],
  ['📱', 'Mateo', 'Im Klassenchat lachen alle über ein Foto von Mateo. Heute ist er nicht in der Schule.'],
  ['👭', 'Inès', 'Deine Freundin Inès wird jeden Tag ausgelacht. Sie sagt: „Erzähl es bloß keinem.“'],
  ['🚌', 'Noah', 'Im Bus nehmen zwei Ältere Noah jeden Tag die Mütze weg. Noah ist dein Nachbar.'],
];
const HAND_IDEEN = [['👨‍👩‍👧', 'Familie'], ['🧑‍🏫', 'Klassenlehrer/in'], ['🧡', 'SePAS'], ['👫', 'Freundin, Freund'], ['⚽', 'Trainer/in'], ['📞', '116 111']];
const FREUNDLICH = [
  'Setz dich bequem hin. Beide Füße stehen auf dem Boden. Wenn du magst, schließ die Augen. Oder schau auf einen Punkt am Boden. …',
  'Leg eine Hand auf dein Herz oder auf deinen Bauch. … Spür die Wärme deiner Hand. …',
  'Atme ein … und aus. … Noch einmal ein … und aus. … Und ein drittes Mal: ein … und aus. …',
  'Denk an eine Freundin oder einen Freund, der es gerade schwer hat. … Was würdest du ihr oder ihm sagen? …',
  'Jetzt sag dasselbe zu dir. Ganz leise, in Gedanken: „Es ist nicht deine Schuld. … Du bist nicht allein. … Du darfst dir Hilfe holen.“ …',
  'Bleib noch einen Moment so. Spür deine Hand und deinen Atem. …',
  'Nimm die Hand langsam weg. Beweg deine Finger und deine Füße. Öffne die Augen. Willkommen zurück.',
];

// 3.1 Bremsen: was Zuschauer davon abhält zu helfen [Zeichen, Name, Gedanke, möglicher Löser (Lehrerheft)]
const BREMSEN = [
  ['😨', 'Angst', 'Dann bin ich als Nächstes dran.', 'nicht allein handeln, jemanden mitnehmen'],
  ['🤷', 'Weiß nicht, wie', 'Ich weiß nicht, was ich tun soll.', 'die sechs sicheren Wege (Übung 3.2)'],
  ['👥', 'Macht schon wer', 'Das macht bestimmt ein anderer.', '„Ich bin gemeint.“'],
  ['🤐', 'Keine Petze', 'Ich will nicht als Petze gelten.', 'Hilfe holen schützt, Petzen schadet'],
  ['😶', 'Nicht so schlimm', 'Ist doch nur Spaß.', 'Lacht Kim wirklich mit?'],
  ['🧍', 'Nicht mein Freund', 'Ich kenne die Person kaum.', 'Es könnte jeden treffen, auch mich.'],
  ['🤝', 'Meine Freunde', 'Meine Freunde machen mit.', 'nicht mitlachen ist schon ein Anfang'],
  ['🙈', 'Allein', 'Ich wäre ganz allein dagegen.', 'Die meisten denken wie du.'],
];
const WEGE = [['🙅', 'Nicht mitmachen', 'nicht lachen, nicht klatschen, nichts weiterleiten'], ['🚶', 'Kim rausholen', '„Kim, kommst du? Frau Weber sucht dich.“'], ['✋', 'Stopp sagen', '„Hört auf. Das ist nicht lustig.“ Nur, wenn es sicher ist.'], ['👫', 'Andere mitnehmen', '„Komm, wir gehen zusammen hin.“'], ['🧑‍🏫', 'Hilfe holen', 'Lehrperson, Aufsicht, SePAS'], ['💬', 'Später nachfragen', '„Alles okay? Ich hab das gesehen.“']];
const SCHWER = ['das erste Wort', 'allein anfangen', 'den richtigen Satz finden', 'nicht mitlachen', 'nichts davon'];
const REGELN = [['🙅', 'Wir mobben niemanden.'], ['🛡️', 'Wir helfen, wenn jemand gemobbt wird.'], ['🤝', 'Wir lassen niemanden allein oder außen vor.'], ['🧑‍🏫', 'Wenn wir Mobbing sehen, sagen wir es einer erwachsenen Person.'], ['😶', 'Wir lachen nicht mit, wenn jemand ausgelacht wird.'], ['📵', 'Wir posten keine Fotos oder Videos von anderen ohne Erlaubnis.'], ['✋', 'Wenn jemand „Stopp“ sagt, hören wir auf.'], ['🗣️', 'Hilfe holen ist bei uns kein Petzen.']];
// 3.3 Regel-Test: Grenzfälle [Fall, Regel-Nummer, Hinweis, Wechsel-Frage]
const REGEL_TEST = [
  ['Ein Gruppenfoto, auf dem alle lachen. Du postest es, ohne zu fragen.', 6, 'kommt drauf an: Fragen kostet zehn Sekunden', 'Auf dem Foto hat Pit die Augen zu.'],
  ['Ein Freund ist sauer auf Pit: „Mit dem reden wir heute nicht.“ Du machst mit.', 3, 'Verstoß, auch wenn es nur einen Tag ist', 'Pit hat deinen Freund gestern beleidigt.'],
  ['Alle lachen über einen Witz über Kims Stimme. Du lachst kurz mit.', 5, 'Verstoß, aber kein großer: Du kannst sofort aufhören', 'Kim ist nicht im Raum und hört es nicht.'],
  ['Du sagst der Lehrerin, dass Mateo im Chat ausgelacht wird. Die anderen sagen: „Petze!“', 8, 'kein Verstoß: genau das will Regel 8', 'Mateo wollte nicht, dass du es erzählst.'],
];

const ATEM = [4, 6];
const NOTFALL = [['🛑', 'Nicht antworten', 'Handy umdrehen. Atmen. Nicht zurückschreiben.'], ['📸', 'Sichern', 'Screenshot machen, mit Datum und Namen.'], ['🚩', 'Melden und blockieren', 'In der App melden. Die Person blockieren.'], ['🗣️', 'Erzählen', 'Einer erwachsenen Person alles zeigen.']];
// Chat-Karten: [Absender, Nachricht, Zusatz]; die Drohung (2) und das Fake-Profil (5) sind am dringendsten
const CHATS = [
  ['Klassengruppe 7B', 'Wer findet Kim auch peinlich? 😂😂', '14 Leute haben das gelesen'],
  ['unbekannt', 'Morgen nach der Schule bist du dran.', 'neue Nummer'],
  ['Spiel-Chat', 'Kick den Noob raus!!! Keiner will mit dir spielen.', 'schon zum dritten Mal'],
  ['Umfrage', 'Wer ist die peinlichste Person der Klasse? 📊', '9 Stimmen'],
  ['Fake-Profil', 'Ein Profil mit Kims Foto postet komische Sachen.', 'Kim hat es nicht gemacht'],
  ['Gruppe „ohne Kim“', 'Pssst, Kim darf das hier nicht sehen 🤫', 'jemand hat es Kim geschickt'],
];
const POST_GEMEIN = ['😂😂😂', 'lol, peinlich', 'Hat das ein Baby gemalt?'];
const GEGENREDE = [['💚', 'Kim stärken', 'Mir gefällt das Bild!'], ['🛑', 'Die anderen stoppen', 'Hört auf. Das ist nicht lustig.'], ['🙋', 'Eine Frage stellen', 'Würdest du dir so einen Kommentar wünschen?']];
// 4.3 Dilemmas: bei jeder Wahl verliert man etwas; Wechsel-Frage liest nur die Lehrperson vor
const DILEMMAS = [
  { kurz: 'Der beste Freund', t: 'Der gemeinste Kommentar unter Kims Bild ist von deinem besten Freund.', o: ['vor allen widersprechen', 'ihm privat schreiben', 'Kim privat schreiben', 'eigene Idee'], w: [['🤝', 'Freundschaft'], ['⚖️', 'Fairness']], wechsel: 'Dein Freund schreibt: „Wenn du mich vor allen blamierst, sind wir keine Freunde mehr.“' },
  { kurz: 'Alle sehen es', t: 'Bisher hat niemand widersprochen. Wenn du kommentierst, sieht es die ganze Klasse.', o: ['trotzdem kommentieren', 'nichts tun, aber nicht liken', 'Kim privat schreiben', 'eigene Idee'], w: [['🦁', 'Mut'], ['🛡️', 'Sicherheit']], wechsel: 'Gerade hat jemand widersprochen und wird jetzt selbst ausgelacht.' },
  { kurz: 'Kim war auch gemein', t: 'Kim hat dich letzte Woche vor allen ausgelacht.', o: ['trotzdem helfen', 'nichts tun', 'nur nicht mitmachen', 'eigene Idee'], w: [['💚', 'Helfen'], ['🔁', 'Gleiches mit Gleichem']], wechsel: 'Kim schreibt dir privat: „Es tut mir leid wegen letzter Woche.“' },
];
const SINNE = [[5, '👀', 'Dinge, die du siehst'], [4, '✋', 'Dinge, die du spürst'], [3, '👂', 'Geräusche, die du hörst'], [2, '👃', 'Dinge, die du riechst'], [1, '🌬️', 'ruhiger Atemzug']];
const FUENF_SINNE = [
  'Leg dein Handy weg, Bildschirm nach unten. Setz dich bequem hin, beide Füße auf dem Boden. …',
  'Schau dich um. Such fünf Dinge, die du siehst. Zähl sie leise für dich. …',
  'Jetzt vier Dinge, die du spürst: deine Füße auf dem Boden, den Stuhl, deine Kleidung, deine Hände. …',
  'Drei Geräusche, die du hörst. Vielleicht weit weg, vielleicht ganz nah. …',
  'Zwei Dinge, die du riechst. Riechst du nichts? Dann denk an einen Duft, den du magst. …',
  'Und zum Schluss: ein langer, ruhiger Atemzug. Ein … und ganz langsam aus. …',
  'Du bist hier. Du bist sicher. Wenn dich etwas belastet, sprich mit jemandem darüber.',
];
const HILFE = [['🧑‍🏫', 'Klassenlehrerin oder Klassenlehrer', 'jeden Schultag'], ['🧡', 'SePAS in deiner Schule', 'Raum:'], ['📞', 'Kinder- und Jugendtelefon 116 111', 'kostenlos und anonym'], ['💻', 'BEE SECURE Helpline 8002 1234', 'bei Problemen im Netz, kostenlos und anonym'], ['🚨', 'Notruf 112 · Polizei 113', 'bei Gefahr, sofort']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const MOB_CSS = `
.merkmale { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.merkmale > div { border-radius: 4mm; padding: 2.6mm 3mm; display: grid; gap: 1mm; align-content: start; background: var(--kz); }
.merkmale .kopf3 { display: flex; align-items: center; gap: 2mm; }
.merkmale .f { width: 7mm; height: 7mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font: 700 11pt 'Bricolage'; flex: none; }
.merkmale .e { font-size: 17pt; } .merkmale b { font: 700 12pt 'Bricolage'; color: var(--k); } .merkmale span.t { font-size: 9.6pt; }
table.probe { width: 100%; border-collapse: collapse; flex: none; }
table.probe th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; vertical-align: bottom; }
table.probe th .e { display: block; font-size: 12pt; }
table.probe td { border-top: 0.3mm solid var(--linie); padding: 1.5mm 1.5mm; font-size: 10.2pt; }
table.probe td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.probe td.c { width: 17mm; text-align: center; } table.probe td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; vertical-align: middle; }
table.probe td.m i { border: 0.6mm solid #d4446c; border-radius: 50%; width: 6mm; height: 6mm; }
table.probe tr.grau td:nth-child(2)::after { content: " ↺"; color: var(--k); font-weight: 700; }
.woche { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.woche > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm; display: grid; gap: .8mm; justify-items: center; text-align: center; font-size: 9.3pt; align-content: start; }
.woche b { font: 700 10pt 'Bricolage'; color: #fff; background: var(--k); border-radius: 99px; padding: .2mm 3mm; }
.woche .e { font-size: 16pt; }
.kims { display: grid; grid-template-columns: 1fr auto 1fr; gap: 4mm; align-items: center; flex: none; }
.kims > div { display: grid; justify-items: center; gap: 1mm; font: 700 10pt 'Bricolage'; color: var(--k); }
.kims svg { height: 50mm; width: auto; }
.kims .pfeil { font: 700 24pt 'Bricolage'; color: var(--km); }
.rollen5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.rollen5 > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm 1.5mm; display: grid; justify-items: center; text-align: center; gap: .6mm; font-size: 8.8pt; align-content: start; background: #fff; }
.rollen5 .e { font-size: 19pt; line-height: 1.1; } .rollen5 b { font: 700 10.5pt 'Bricolage'; color: var(--k); }
.rollen5 .ok { display: flex; gap: 1mm; align-items: center; font-size: 8pt; color: var(--leise); margin-top: .8mm; }
.rollen5 .ok i { width: 4.8mm; height: 4.8mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.szenen { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1mm 4mm; flex: none; }
.szenen > span { display: flex; gap: 1.8mm; align-items: center; font-size: 9.8pt; border-bottom: 0.3mm solid var(--linie); padding: 1.2mm 0; }
.szenen .e { font-size: 13pt; } .szenen b { color: var(--k); }
.denk { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; flex: none; }
.denk > div { border: 0.45mm solid var(--km); border-radius: 7mm; padding: 2.5mm 4mm 3mm; display: grid; gap: .5mm; background: #fff; position: relative; }
.denk > div::after { content: ""; position: absolute; left: 8mm; bottom: -3.2mm; width: 3mm; height: 3mm; border-radius: 50%; border: 0.45mm solid var(--km); background: #fff; }
.denk b { font: 700 9.5pt 'Bricolage'; color: var(--k); display: flex; gap: 1.5mm; align-items: center; }
.denk b .e { font-size: 12pt; }
.denk .lz { border-bottom: 0.3mm solid var(--linie); height: 9mm; }
table.sort { width: 100%; border-collapse: collapse; flex: none; }
table.sort th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; vertical-align: bottom; text-transform: uppercase; letter-spacing: .03em; }
table.sort th .e { display: block; font-size: 12pt; }
table.sort td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.2pt; }
table.sort td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.sort td.c { width: 19mm; text-align: center; } table.sort td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; vertical-align: middle; }
table.sort.drei3 td { font-size: 10pt; }
.mass2 { display: grid; grid-template-columns: auto 1fr 1fr; gap: 2mm 4mm; align-items: center; background: var(--kz); border-radius: 3.5mm; padding: 2.5mm 4mm; flex: none; }
.mass2 .k { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; text-align: center; }
.mass2 b { font: 700 11.5pt 'Bricolage'; } .mass2 .e { font-size: 14pt; }
.mass2 .z { display: flex; align-items: center; gap: 2mm; justify-content: center; font-size: 10pt; color: var(--leise); }
.mass2 .z i { width: 18mm; height: 8.5mm; border: 0.45mm solid var(--k); border-radius: 2mm; background: #fff; display: inline-block; }
.mutkarte { display: grid; grid-template-columns: 1fr 64mm; gap: 5mm; align-items: center; flex: none; }
.mk-mini { border: 0.5mm dashed var(--k); border-radius: 3mm; background: #fff; padding: 2.5mm 3.5mm; display: grid; gap: 1.6mm; transform: rotate(-2deg); }
.mk-mini b { font: 700 11pt 'Bricolage'; color: var(--k); }
.mk-mini span { border-bottom: 0.3mm solid var(--linie); height: 6mm; }
.satz4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.satz4 > div { border-radius: 3.5mm; padding: 3mm; display: grid; gap: 1.2mm; color: #fff; align-content: start; }
.satz4 .sn { font: 700 20pt/1 'Bricolage'; opacity: .85; } .satz4 .e { font-size: 16pt; }
.satz4 b { font: 700 11.5pt 'Bricolage'; } .satz4 .bsp { font-size: 9.6pt; font-style: italic; background: rgba(255,255,255,.2); border-radius: 2mm; padding: 1mm 1.5mm; }
table.beob { width: 100%; border-collapse: collapse; flex: none; }
table.beob th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; vertical-align: bottom; }
table.beob th .e { display: block; font-size: 12pt; }
table.beob td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.3pt; font-weight: 700; }
table.beob td.c { text-align: center; } table.beob td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.hand { display: grid; grid-template-columns: 78mm 1fr; gap: 5mm; align-items: center; flex: none; }
.hand svg { width: 100%; height: auto; }
.hand .ideen { display: grid; gap: 1.5mm; }
.hilfe-leiste { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5mm 4mm; border: 0.45mm solid var(--k); border-radius: 3mm; padding: 2mm 3.5mm; font-size: 9.8pt; flex: none; }
.hilfe-leiste b { color: var(--k); font-family: 'Bricolage'; }
.hilfe-leiste span { display: inline-flex; gap: 1.2mm; align-items: center; font-weight: 700; }
.schaetz { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.schaetz > div { border-radius: 3.5mm; background: var(--kz); padding: 2.5mm 3.5mm; display: grid; gap: 1.8mm; align-content: start; }
.schaetz b { font: 700 11pt 'Bricolage'; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.schaetz b .e { font-size: 15pt; }
.schaetz .zk { display: flex; gap: 4mm; flex-wrap: wrap; }
.bremsen { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; flex: none; }
.bremsen > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.8mm 2.2mm; display: grid; grid-template-columns: auto 1fr auto; gap: .3mm 1.6mm; align-items: center; background: #fff; }
.bremsen .e { font-size: 14pt; grid-row: span 2; } .bremsen b { font: 700 9.8pt 'Bricolage'; color: var(--k); } .bremsen small { grid-column: 2; font-size: 8.3pt; color: var(--leise); line-height: 1.2; }
.bremsen i { grid-row: span 2; grid-column: 3; grid-row-start: 1; width: 4.8mm; height: 4.8mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.loeser { display: grid; grid-template-columns: 1fr 9mm 1fr; gap: 1mm 3mm; align-items: end; flex: none; }
.loeser .kopf { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; }
.loeser .l { border-bottom: 0.3mm solid var(--linie); height: 9.5mm; }
.loeser .pf { text-align: center; font: 700 14pt 'Bricolage'; color: var(--k); }
.wege { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.wege > div { border: 0.45mm solid var(--km); border-radius: 3.5mm; padding: 2.4mm 3mm; display: grid; grid-template-columns: 8mm 1fr; gap: .5mm 2mm; align-items: start; }
.wege .e { font-size: 16pt; grid-row: span 2; } .wege b { font: 700 11pt 'Bricolage'; color: var(--k); } .wege span.bsp { font-size: 9.2pt; }
.wege .ok { grid-column: 2; display: flex; gap: 1.2mm; align-items: center; font-size: 8pt; color: var(--leise); }
.wege .ok i { width: 4.6mm; height: 4.6mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.regeln { display: grid; grid-template-columns: 1fr 1fr; gap: 1.8mm 4mm; flex: none; }
.regeln > div { display: grid; grid-template-columns: 6mm 7mm 1fr; gap: 1.5mm; align-items: center; border: 0.35mm solid var(--km); border-radius: 3mm; padding: 1.6mm 2.5mm; font-size: 10pt; font-weight: 700; min-height: 11mm; }
.regeln .n { font: 700 11pt 'Bricolage'; color: var(--k); } .regeln .e { font-size: 13pt; }
.abmachung i { width: 13mm; height: 10mm; }
.baum { flex: none; display: grid; grid-template-columns: 1fr; gap: 1mm; }
.baum svg { width: 100%; height: auto; display: block; }
table.rechnen { border-collapse: collapse; flex: none; width: 100%; }
table.rechnen th { font: 700 8.5pt 'Bricolage'; color: var(--k); text-align: center; padding: 0 1mm 1mm; text-transform: uppercase; letter-spacing: .04em; }
table.rechnen td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1mm; text-align: center; font: 700 12pt 'Bricolage'; color: var(--k); }
table.rechnen td.r { text-align: left; font: 700 10.5pt 'Atkinson'; color: var(--tinte); white-space: nowrap; }
table.rechnen td i { display: inline-block; width: 16mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; vertical-align: middle; }
.notfall { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.notfall > div { border-radius: 3.5mm; padding: 2.6mm 3mm; display: grid; gap: .8mm; justify-items: start; color: #fff; align-content: start; }
.notfall .sn { font: 700 18pt/1 'Bricolage'; opacity: .85; } .notfall .e { font-size: 16pt; } .notfall b { font: 700 11.5pt 'Bricolage'; } .notfall span:last-child { font-size: 9.4pt; }
.handy { border: 1.2mm solid #1b2233; border-radius: 7mm; padding: 5mm 3.5mm 4mm; background: #f5f7fa; display: grid; gap: 2mm; align-content: start; position: relative; }
.handy::before { content: ""; position: absolute; top: 1.6mm; left: 50%; width: 12mm; height: 1.4mm; margin-left: -6mm; border-radius: 99px; background: #1b2233; }
.post { background: #fff; border-radius: 3mm; padding: 2.5mm; display: grid; gap: 1.5mm; }
.post .wer { display: flex; align-items: center; gap: 2mm; font-weight: 700; font-size: 10pt; }
.post .wer i { width: 7mm; height: 7mm; border-radius: 50%; background: var(--km); display: inline-block; }
.post .bild { height: 22mm; border-radius: 2mm; background: linear-gradient(135deg, #fdf0d8, #fbe3ea 50%, #dcf2ec); display: grid; place-items: center; font-size: 24pt; }
.komm { background: #fff; border-radius: 3mm 3mm 3mm 1mm; padding: 1.6mm 2.5mm; font-size: 9.8pt; display: flex; gap: 2mm; align-items: center; }
.komm .wer { font-weight: 700; color: var(--leise); font-size: 8.5pt; }
.komm.gut { background: #dcf2ec; border: 0.4mm dashed #0e8a73; min-height: 9mm; color: #0b6b59; font-weight: 700; }
.zwei-handy { display: grid; grid-template-columns: 64mm 1fr; gap: 5mm; align-items: start; flex: none; }
.arten { display: grid; gap: 2.2mm; }
.arten > div { border: 0.45mm solid var(--km); border-radius: 3.5mm; padding: 2mm 3mm; display: grid; gap: .6mm; }
.arten b { font: 700 11pt 'Bricolage'; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.arten .bsp { font-size: 9pt; color: var(--leise); font-style: italic; }
.arten .l { border-bottom: 0.3mm solid var(--linie); height: 9mm; }
.dilemmas { display: grid; gap: 2.5mm; flex: none; }
.dil { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3.5mm; display: grid; gap: 1.6mm; }
.dil-t { font-weight: 700; font-size: 10.5pt; display: flex; gap: 2.5mm; align-items: flex-start; }
.dil-t .n { background: var(--k); color: #fff; width: 6mm; height: 6mm; border-radius: 50%; display: grid; place-items: center; font: 700 9pt 'Bricolage'; flex: none; }
.dil-t .kurz { color: var(--k); }
.dil-o { display: grid; grid-template-columns: 1fr 1fr; gap: 1mm 4mm; font-size: 9.8pt; }
.dil-o span { display: flex; align-items: center; gap: 1.5mm; }
.dil-o i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; }
.dil-o b { color: var(--k); font-family: 'Bricolage'; }
.dil-u { display: flex; flex-wrap: wrap; align-items: center; gap: 1mm 2mm; font-size: 9pt; }
.dil-u .lab { font-weight: 700; color: var(--k); }
.dil-u .wchip { border: 0.35mm solid var(--km); border-radius: 99px; padding: .2mm 2.2mm .2mm 1.2mm; display: inline-flex; gap: 1mm; align-items: center; font-weight: 700; }
.dil-u .wchip .e { font-family: 'Noto Color Emoji'; font-size: 10pt; }
.dil-u .oder { color: var(--leise); }
.dil-u .sp { flex: 1; }
.dil-u > span.kr { display: inline-flex; gap: 1.2mm; align-items: center; }
.dil-u i { width: 4.2mm; height: 4.2mm; border: 0.45mm solid var(--k); border-radius: 1.1mm; display: inline-block; }
.sinne { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.sinne > div { border-radius: 3.5mm; padding: 2.5mm 1.5mm; display: grid; justify-items: center; text-align: center; gap: .6mm; background: var(--kz); font-size: 9.3pt; }
.sinne .z { font: 700 22pt/1 'Bricolage'; color: var(--k); } .sinne .e { font-size: 15pt; }
.hilfeseite { display: grid; gap: 2.5mm; flex: none; }
.hilfeseite > div { display: grid; grid-template-columns: 14mm 1fr; gap: 3mm; align-items: center; border: 0.5mm solid var(--km); border-radius: 4mm; padding: 3mm 4mm; }
.hilfeseite .e { font-size: 24pt; text-align: center; } .hilfeseite b { font: 700 14pt 'Bricolage'; color: var(--k); display: block; } .hilfeseite span.t { font-size: 10.5pt; color: var(--leise); }
.hilfeseite .l { display: inline-block; width: 40mm; border-bottom: 0.3mm solid var(--linie); height: 5mm; vertical-align: bottom; }
.atemtakt { display: grid; grid-template-columns: 4fr 6fr; gap: 2mm; flex: none; }
.atemtakt > div { border-radius: 3mm; padding: 2mm 3mm; display: grid; gap: 1.2mm; }
.atemtakt b { font: 700 11pt 'Bricolage'; }
.atemtakt .z { display: flex; gap: 1.5mm; } .atemtakt .z span { flex: 1; height: 8mm; border-radius: 2mm; display: grid; place-items: center; font: 700 11pt 'Bricolage'; background: rgba(255,255,255,.75); }
.nie { background: var(--k); color: #fff; border-radius: 5mm; padding: 6mm; text-align: center; font: 700 22pt/1.2 'Bricolage'; flex: none; }
.nie span { display: block; font: 400 12pt 'Atkinson'; opacity: .9; margin-top: 2mm; }
.tage-kreis { display: flex; gap: 3mm; align-items: center; flex: none; font-size: 10.5pt; }
.tage-kreis b { color: var(--k); }
.tage-kreis span { border: 0.45mm solid var(--km); border-radius: 99px; padding: .6mm 3.5mm; font: 700 10.5pt 'Bricolage'; }
`;

// ---------------------------------------------------------------- Grafiken
// Kim: eine Papierfigur (glatt oder zerknittert). Neutraler Blick, kein trauriges Gesicht.
const KIM_PFAD = 'M36 40 H64 Q72 40 79 47 L93 61 Q98 67 92 71 Q87 75 82 70 L70 58 V84 L78 127 Q79 136 71 136 Q65 136 63 130 L50 96 L37 130 Q35 136 29 136 Q21 136 22 127 L30 84 V58 L18 70 Q13 75 8 71 Q2 67 7 61 L21 47 Q28 40 36 40 Z';
function kimSvg(knitter = false, farbe = '#fdf0d8') {
  let s = `<svg viewBox="0 0 100 140"><circle cx="50" cy="22" r="15" fill="${farbe}" stroke="#1b2233" stroke-width="1.4"/><path d="${KIM_PFAD}" fill="${farbe}" stroke="#1b2233" stroke-width="1.4" stroke-linejoin="round"/>`;
  s += `<circle cx="44.5" cy="20" r="1.6" fill="#1b2233"/><circle cx="55.5" cy="20" r="1.6" fill="#1b2233"/><path d="M45 28h10" stroke="#1b2233" stroke-width="1.2" stroke-linecap="round"/>`;
  if (knitter) {
    const falten = ['M12 64 L30 70 L44 62 L60 74 L88 64', 'M34 48 L48 56 L58 46 L70 54', 'M32 92 L44 100 L52 90 L68 104', 'M26 118 L36 112 L42 124', 'M58 116 L66 124 L74 114', 'M38 14 L48 26 L62 16', 'M31 80 L50 74 L69 84', 'M40 36 L52 44 L62 36'];
    s += falten.map((d) => `<path d="${d}" fill="none" stroke="#8a7a5c" stroke-width="0.8" stroke-linejoin="round" opacity=".85"/>`).join('');
  }
  return s + '</svg>';
}
// Hilfe-Hand: fünf Finger mit Kreisen für einen Anfangsbuchstaben
function handSvg() {
  const finger = [[20, 38, 16, 50], [38, 20, 17, 66], [57, 12, 17, 72], [76, 22, 17, 62]];
  let s = '<svg viewBox="0 0 124 126">';
  s += finger.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="#fff" stroke="#0e8a73" stroke-width="1.3"/>`).join('');
  s += `<rect x="92" y="62" width="16" height="44" rx="8" transform="rotate(40 100 84)" fill="#fff" stroke="#0e8a73" stroke-width="1.3"/>`;
  s += `<rect x="20" y="64" width="73" height="56" rx="18" fill="#fff" stroke="#0e8a73" stroke-width="1.3"/>`;
  s += `<rect x="21" y="62" width="14" height="5" fill="#fff"/><rect x="39" y="62" width="15" height="5" fill="#fff"/><rect x="58" y="62" width="15" height="5" fill="#fff"/><rect x="77" y="62" width="15" height="5" fill="#fff"/>`;
  s += [[28, 50], [46.5, 31], [65.5, 23], [84.5, 33], [107.5, 75]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6.2" fill="#dcf2ec" stroke="#0e8a73" stroke-width=".8" stroke-dasharray="1.6 1.2"/><text x="${x}" y="${y + 13.5}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5" fill="#0e8a73">${i + 1}</text>`).join('');
  s += `<text x="56" y="94" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7.5" fill="#0e8a73">Meine</text><text x="56" y="103" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7.5" fill="#0e8a73">Hilfe-Hand</text>`;
  return s + '</svg>';
}
// Weiterleit-Baum: jede Person schickt an zwei weiter (die Zahlen rechnen die Jugendlichen selbst aus)
function baumSvg() {
  const W = 280, H = 84, runden = 5, farbe = '#d4446c';
  let linien = '', punkte = '', text = '';
  const x = (r) => 14 + r * 44;
  const ys = (r) => { const n = 2 ** r; return Array.from({ length: n }, (_, i) => 4 + ((i + 0.5) * (H - 12)) / n); };
  for (let r = 0; r <= runden; r++) {
    const y = ys(r);
    if (r < runden) { const y2 = ys(r + 1); y.forEach((yy, i) => { linien += `<path d="M${x(r)} ${yy} L${x(r + 1)} ${y2[2 * i]} M${x(r)} ${yy} L${x(r + 1)} ${y2[2 * i + 1]}" stroke="#f2b3c5" stroke-width=".6" fill="none"/>`; }); }
    y.forEach((yy) => { punkte += `<circle cx="${x(r)}" cy="${yy}" r="${r === 0 ? 3.4 : r === 5 ? 0.9 : 2.1 - r * 0.25}" fill="${r === 0 ? '#1f2b4d' : farbe}"/>`; });
    text += `<text x="${x(r)}" y="${H + 1}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.2" fill="#1f2b4d">${r === 0 ? 'Start' : 'Runde ' + r}</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H + 3}">${linien}${punkte}${text}</svg>`;
}

// ---------------------------------------------------------------- kleine Bausteine
const hilfeLeiste = () => `<div class="hilfe-leiste"><b>Hilfe:</b><span><span class="e">🧑‍🏫</span>Klassenlehrer/in</span><span><span class="e">🧡</span>SePAS</span><span><span class="e">📞</span>116 111</span><span><span class="e">💻</span>BEE SECURE 8002 1234</span><span><span class="e">🚨</span>112</span></div>`;
// Sortier-Tabelle: Zeilen mit Text, dahinter Kästchen je Spalte
const sortTab = (kopf, zeilen, kl = '') => `<table class="sort ${kl}"><thead><tr><th></th><th></th>${kopf.map(([e, t]) => `<th>${e ? `<span class="e">${e}</span>` : ''}${t}</th>`).join('')}</tr></thead><tbody>
  ${zeilen.map((t, i) => `<tr><td class="n">${i + 1}</td><td>${t}</td>${kopf.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}</tbody></table>`;

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Mobbing erkennen, Hilfe holen, hinschauen und handeln, auch im Netz', [['n:u-ines', 80], ['g:u-tom', 82], ['g:u-lio', 60], ['n:u-mia', 80], ['g:u-yusuf', 82], ['n:u-amira', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, merk('k1') + 'Nicht jeder Streit und nicht jeder blöde Witz ist Mobbing. Mobbing heißt: Eine Person wird immer wieder und mit Absicht fertiggemacht, und sie kann sich kaum wehren. In diesem Kapitel lernst du drei Merkmale, machst ein Experiment mit Kim aus Papier und baust auf dem Tisch nach: Wer ist bei Mobbing alles dabei?', [
    ['1.1', 'Die Drei-Finger-Probe', meta(['uhr', '17 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.2', 'Das Knitter-Experiment', meta(['uhr', '18 Min'], ['gruppe', 'Gruppe'])],
    ['1.3', 'Das Tisch-Theater: Wer macht was?', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.4', 'Rolle abschütteln und „Stimmt das?“', meta(['uhr', '12 Min'], ['gruppe', 'Gruppe'])],
  ], 'Wann ist es Mobbing, und wer ist alles dabei?', 'g:k3-kopf'));

  s.push(seite(1, `${merk('probe')}
    ${ueb('1.1', 'Die Drei-Finger-Probe', meta(['uhr', '17 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Mobbing hat drei Merkmale. Merk sie dir mit drei Fingern.</p>
    <div class="merkmale">${MERKMALE.map(([e, t, b], i) => `<div><span class="kopf3"><span class="f">${i + 1}</span><span class="e">${e}</span><b>${t}</b></span><span class="t">${b}</span></div>`).join('')}</div>
    ${aktion('raum', 'So geht die Probe', ['Alle stehen. Eine Person liest eine Situation vor.', 'Auf „drei“ zeigt jeder mit den Fingern, wie viele Merkmale passen: 0, 1, 2 oder 3. Bei 3 Fingern ist es Mobbing: Mach einen großen Schritt nach vorn.', 'Zeigt ihr verschieden viele Finger? Dann erklärt euch. Bei ↺ stellt eure Lehrerin oder euer Lehrer eine Wechsel-Frage.', 'Kreuz in der Tabelle an, welche Merkmale passen.'])}
    <table class="probe"><thead><tr><th></th><th></th>${MERKMALE.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}<th style="color:#d4446c"><span class="e">❓</span>Mobbing?</th></tr></thead><tbody>
      ${PROBE.map(([t, , w], i) => `<tr${w ? ' class="grau"' : ''}><td class="n">${i + 1}</td><td>${esc(t)}</td>${MERKMALE.map(() => '<td class="c"><i></i></td>').join('')}<td class="c m"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Streit und blöde Witze können auch wehtun. Aber bei einem Streit können sich beide wehren. Bei Mobbing steht eine Person allein da, und es hört nicht auf. Darum braucht sie Hilfe von anderen.')}
  `));

  s.push(seite(1, `${merk('knitter')}
    ${ueb('1.2', 'Das Knitter-Experiment', meta(['uhr', '18 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Kim ist eine Figur aus Papier. Kim gibt es nicht wirklich. Aber was Kim in dieser Woche passiert, passiert an vielen Schulen. ${mat(M.kim)}</p>
    ${vorhersage('Wird Kim wieder ganz glatt, wenn sich am Ende alle entschuldigen?', ['ja, ganz glatt', 'ein bisschen', 'nein'])}
    ${aktion('karten', 'So geht das Experiment', ['Kim liegt glatt auf dem Tisch. Eure Lehrerin oder euer Lehrer liest vor, was Kim jeden Tag passiert.', 'Bei jedem Tag knickt eine andere Person Kim einmal fest zusammen.', 'Dann hört ihr fünf Entschuldigungen. Bei jeder streicht eine Person Kim wieder etwas glatt.', 'Schaut Kim genau an. Was seht ihr?'])}
    <div class="woche">${WOCHE.map(([d, e, t]) => `<div><b>${d}</b><span class="e">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    <div class="kims"><div>${kimSvg(false)}<span>Kim am Montag</span></div><span class="pfeil">→</span><div>${kimSvg(true)}<span>Kim am Freitag</span></div></div>
    ${ankreuzen('Kim nach den Entschuldigungen:', ['ganz glatt', 'ein paar Falten', 'viele Falten'])}
    <div class="tage-kreis"><b>An welchem Tag hätte jemand zum ersten Mal Stopp sagen können? Kreis ihn ein.</b>${WOCHE.map(([d]) => `<span>${d}</span>`).join('')}</div>
    ${wissen('Eine Entschuldigung ist wichtig. Aber die Falten bleiben sichtbar. So ist es auch bei Mobbing: Es hinterlässt Spuren. Darum ist es so wichtig, <b>früh</b> Stopp zu sagen. Und: Kim ist nicht kaputt. Mit Hilfe kann es Kim wieder gut gehen.')}
  `));

  // 1.3 Fassung 6: Tisch-Theater mit Rollen-Figuren (klappt zu dritt), danach Standbild mit drei Personen
  s.push(seite(1, `${merk('tisch')}
    ${ueb('1.3', 'Das Tisch-Theater: Wer macht was?', meta(['uhr', '40 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Bei Mobbing sind fast nie nur zwei dabei. Fast alle in einer Gruppe haben eine Rolle, oft ohne es zu merken. Ihr baut eine Szene erst mit Figuren auf dem Tisch, dann mit euch selbst.</p>
    ${regel('Niemand spielt die Person, die gemobbt wird. Das ist immer Kim aus Papier. Keine echten Namen, keine Beleidigungen, kein Anfassen.')}
    <div class="rollen5">${ROLLEN.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span><span class="ok"><i></i> erkannt</span></div>`).join('')}</div>
    ${aktion('karten', `So geht es ${mat(M.figuren, M.szenen)}`, ['Zieht eine Szenen-Karte. Stellt Kim und die fünf Figuren auf den Tisch: Wer steht nah bei Kim? Wer dreht sich weg?', 'Jede Person nimmt eine Figur in die Hand und sagt, was die Figur gerade denkt. Schreib es auf der nächsten Seite in eine Denkblase.', '<b>Verschieben:</b> Eine Person darf eine Figur umstellen. Zum Beispiel wird aus einer Zuschauerin eine Helferin. Was ändert sich?', '<b>Standbild:</b> Baut das Bild mit euch selbst nach. Jede Person nimmt die Haltung einer Figur ein. Die übrigen Figuren bleiben aus Papier. Eure Lehrerin oder euer Lehrer rät: Wer ist wer?'])}
    <div class="teil"><b>!</b> Die Szenen</div>
    <div class="szenen">${SZENEN.map(([e, o, t]) => `<span><span class="e">${e}</span><span><b>${o}:</b> ${esc(t)}</span></span>`).join('')}</div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('g:k4-frage', 46), 'Wenn ich die Zuschauerin umdrehe, steht Kim nicht mehr allein da.', 24)}</div>
  `));

  s.push(seite(1, `
    ${teil(1, 'Denkblasen: Was denken die Figuren? Schreib einen Gedanken auf.')}
    <div class="denk">${[ROLLEN[2], ROLLEN[3], ROLLEN[4]].map(([e, t]) => `<div><b><span class="e">${e}</span>${t} denkt:</b><span class="lz"></span><span class="lz"></span></div>`).join('')}</div>
    <div style="height:2mm"></div>
    ${teil(2, 'Nach jedem Bild: Wer könnte am leichtesten etwas ändern? Kreuz an.')}
    <table class="beob"><thead><tr><th></th>${ROLLEN.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${['Bild 1', 'Bild 2', 'Bild 3'].map((r) => `<tr><td>${r}</td>${ROLLEN.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${teil(3, 'Verschieben: Welche Figur hast du umgestellt? Was hat sich verändert?')}
    <div class="satz"><span>Ich habe</span><span class="l"></span><span>umgestellt.</span></div>
    <div class="satz"><span>Danach</span><span class="l"></span></div>
    <div class="ankreuzen umbruch"><b>Was glaubst du: Welche Rolle haben in echt die meisten?</b>${ROLLEN.map(([, t]) => `<span><i></i> ${t}</span>`).join('')}</div>
    ${wissen('Forscherinnen in Finnland haben das untersucht (Salmivalli und andere, 1996). Nur wenige fangen an. Viel mehr feuern an oder schauen zu. Wer mobbt, will vor den anderen gut dastehen. Wenn keiner mehr mitlacht, fehlt das Publikum.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end;gap:8mm">${sprecher(peep('n:k2-fluester', 40), 'Ich habe nur zugeschaut. Bin ich dann auch dabei?', 20)}</div>
  `));

  s.push(seite(1, `${merk('stimmt')}
    ${ueb('1.4', 'Rolle abschütteln', meta(['uhr', '12 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Nach einem Rollenspiel legt man die Rolle wieder ab, wie eine Jacke. Erst dann ist man wieder ganz man selbst.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Alle stehen. Schüttelt die rechte Hand und zählt laut: 5, 4, 3, 2, 1. Dann die linke Hand, den rechten Fuß, den linken Fuß.', 'Noch einmal mit 4, 3, 2, 1, dann mit 3, 2, 1, immer schneller.', 'Streif die Rolle ab: mit den Händen von den Schultern über die Arme, als ob du Staub abwischst.', 'Sag laut deinen Namen und etwas Schönes, das du heute noch machst: „Ich bin Lea, und ich gehe heute ins Training.“'])}
      ${peep('g:u-lea', 56)}
    </div>
    ${teil('?', 'Stimmt das? Kreuz an. Danach vergleicht ihr.')}
    ${sortTab([['✅', 'stimmt'], ['❌', 'stimmt nicht'], ['🤔', 'weiß nicht']], STIMMT.map(([t]) => esc(t)))}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich kenne die drei Merkmale von Mobbing.', 'Ich kann Mobbing von Streit und Spaß unterscheiden.', 'Ich kenne die Rollen in einer Gruppe.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, merk('k2') + 'Wer gemobbt wird, fühlt sich oft allein und schämt sich. Viele erzählen es niemandem. Dabei gilt: Es ist nie deine Schuld. Und Hilfe holen ist kein Petzen. In diesem Kapitel testest du, wie viel leichter es mit Hilfe geht, schreibst Mut-Karten für Kim, übst das Hilfe-Gespräch und machst deine Hilfe-Hand.', [
    ['2.1', 'Das Trage-Experiment', meta(['uhr', '17 Min'], ['paar', 'zu zweit'])],
    ['2.2', 'Der Mut-Stuhl', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['2.3', 'Das Hilfe-Gespräch', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'])],
    ['2.4', 'Meine Hilfe-Hand', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Was hilft, wenn ich gemobbt werde?', 'g:k1-kopf'));

  s.push(seite(2, `${merk('trage')}
    ${ueb('2.1', 'Das Trage-Experiment', meta(['uhr', '17 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Wie lange kannst du etwas Schweres halten? Allein und mit Hilfe? Probiert es aus. Seid ihr zu dritt, misst eine Person die Zeit.</p>
    ${vorhersage('Mit Hilfe halte ich …', ['gleich lang', 'etwas länger', 'viel länger'])}
    ${aktion('paar', 'So geht es', ['Person A streckt einen Arm zur Seite aus und hält zwei Bücher oder eine volle Wasserflasche.', 'Person B misst die Zeit, bis der Arm sinkt. Höchstens zwei Minuten.', 'Kurze Pause. Jetzt stützt B den Arm von A mit einer Hand unter dem Ellbogen. Wieder messen. Dann tauscht ihr.'])}
    <div class="mass2">
      <span></span><span class="k">ich</span><span class="k">mein Partner</span>
      <span><span class="e">💪</span> <b>allein</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
      <span><span class="e">🤝</span> <b>mit Hilfe</b></span><span class="z"><i></i>Sek.</span><span class="z"><i></i>Sek.</span>
    </div>
    ${wissen('Mobbing ist wie eine schwere Last. Allein trägt man sie nicht lange. Mit Hilfe geht es viel länger und leichter. Darum: Erzähl es jemandem.')}
    ${teil('?', 'Petzen oder Hilfe holen? Kreuz an. Nicht immer ist es eindeutig.')}
    ${sortTab([['🐍', 'Petzen'], ['🤝', 'Hilfe holen'], ['🤔', 'kommt drauf an']], PETZEN.map(([t]) => esc(t)))}
    <div class="regel">${ic('schloss')} <span><b>Die Frage dazu:</b> Will ich jemandem <b>schaden</b>? Dann ist es Petzen. Will ich jemanden <b>schützen</b>? Dann ist es Hilfe holen.</span></div>
  `));

  // 2.2 Fassung 6: Mut-Karten zum Überreichen, Sätze sortieren mit „kommt drauf an“ statt Gesichter ankreuzen
  s.push(seite(2, `${merk('mutstuhl')}
    ${ueb('2.2', 'Der Mut-Stuhl', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Auf einem Stuhl in der Mitte sitzt Kim aus Papier. Kim wird seit Wochen gemobbt und glaubt langsam: „Ich bin selbst schuld.“ Was würdest du Kim sagen? ${mat(M.kim, M.mut)}</p>
    <div class="mutkarte">
      ${aktion('karten', 'So geht es', ['Schreib einen Satz für Kim auf eine Mut-Karte. Er soll Kim stärken.', 'Geh zu Kim, leg die Karte auf den Stuhl und lies den Satz vor. Wer nicht vorlesen will, legt die Karte nur hin.', 'Zweite Runde: eine zweite Karte, ein neuer Satz.'])}
      <div class="mk-mini"><b>💚 Für Kim</b><span></span><span></span><span></span></div>
    </div>
    ${(() => { const x = MUT_IDEEN; return `<div class="ideen"><span class="lab">Ideen:</span>${x.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>`; })()}
    ${teil('?', 'Hilft das Kim? Kreuz an und vergleicht. Bei „kommt drauf an“: Worauf?')}
    ${sortTab([['💚', 'hilft'], ['💔', 'hilft nicht'], ['🤔', 'kommt drauf an']], SAETZE.map(([t]) => `„${esc(t)}“`), 'drei3')}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 70mm">
      ${wissen('Wer gemobbt wird, glaubt oft: Mit mir stimmt etwas nicht. Das stimmt nicht. Mobbing kann jeden treffen. Schuld haben nie die Betroffenen, sondern die, die mobben, und eine Gruppe, die es zulässt.')}
      ${sprecher(peep('f:k4-troesten', 44), 'Es ist nicht deine Schuld.', 22)}
    </div>
  `));

  // 2.3 Fassung 6: A hat etwas gesehen und holt Hilfe für eine erfundene Figur (niemand spielt eine Person, die gemobbt wird)
  s.push(seite(2, `${merk('gespraech')}
    ${ueb('2.3', 'Das Hilfe-Gespräch', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Hilfe holen ist schwer, wenn man nicht weiß, was man sagen soll. Mit dem Hilfe-Satz in vier Teilen klappt es, für andere und für dich selbst.</p>
    <div class="satz4">${HILFE_SATZ.map(([e, t, b], i) => `<div style="background:${['#2f7fbf', '#5a4fcf', '#e08a0b', '#0e8a73'][i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="bsp">${esc(b)}</span></div>`).join('')}</div>
    ${aktion('karten', `Das Rollenspiel zu dritt ${mat(M.hilfe)}`, ['A holt Hilfe. B spielt die Lehrerin, den Lehrer oder den SePAS. C beobachtet. Seid ihr zu viert, beobachten zwei.', 'A zieht eine Situationskarte. A hat gesehen, was einer erfundenen Person passiert, und will ihr helfen.', 'A spricht B an und sagt alle vier Teile. B hört zu und fragt nach: „Seit wann?“, „Wer weiß davon?“', 'C kreuzt an, welche Teile A gesagt hat. Dann tauscht ihr, bis jeder jede Rolle hatte.'])}
    <table class="beob"><thead><tr><th style="text-align:left">Für C: Hat A das gesagt?</th>${HILFE_SATZ.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${['Runde 1', 'Runde 2', 'Runde 3'].map((r) => `<tr><td>${r}</td>${HILFE_SATZ.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${ankreuzen('Am schwersten war für mich Teil:', ['1', '2', '3', '4'])}
    ${regel('Wenn eine Person nicht zuhört oder nicht hilft: Geh zur nächsten. Gib nicht auf, bis dir jemand hilft.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('g:k3-mutig', 42), 'Haben Sie kurz Zeit? Es ist wichtig.', 20)}
      ${sprecher(peep('g:k4-hilfe', 46), 'Ja. Setz dich, ich höre dir zu.', 22)}
    </div>
  `));

  s.push(seite(2, `${merk('hand')}
    ${ueb('2.4', 'Meine Hilfe-Hand', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Jeder Finger steht für eine Person oder Stelle, die dir helfen kann. Schreib in jeden Kreis einen Anfangsbuchstaben oder mal ein kleines Zeichen.</p>
    <div class="hand">${handSvg()}<div class="ideen"><span class="lab">Ideen</span>${HAND_IDEEN.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div></div>
    ${regel(`Deine Hand ist nur für dich. Niemand muss sie sehen. Dazu bekommst du ein Hilfe-Kärtchen für dein Etui. ${mat(M.kaertchen)}`)}
    ${aktion('herz', 'Freundlich zu mir', ['Leg eine Hand auf dein Herz oder auf deinen Bauch. Spür die Wärme.', 'Atme dreimal langsam ein und aus.', 'Sag in Gedanken zu dir, was du einer Freundin oder einem Freund sagen würdest: „Es ist nicht deine Schuld. Du bist nicht allein.“'])}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich weiß: Es ist nie meine Schuld.', 'Ich kenne den Hilfe-Satz in vier Teilen.', 'Ich weiß, wen ich um Hilfe bitten kann.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, merk('k3') + 'Die meisten finden Mobbing nicht okay. Trotzdem schauen viele nur zu. Warum? In diesem Kapitel findet ihr heraus, was Menschen beim Helfen bremst. Ihr probiert im Szenen-Theater aus, wie man sicher hilft, und macht eure Regeln gegen Mobbing.', [
    ['3.1', 'Was bremst uns?', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe'])],
    ['3.2', 'Szenen-Theater mit Pause-Taste', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['3.3', 'Unsere Regeln gegen Mobbing', meta(['uhr', '28 Min'], ['gruppe', 'Gruppe'])],
    ['3.4', 'Erst atmen, dann handeln', meta(['uhr', '8 Min'], ['allein', 'allein'])],
  ], 'Was kann ich tun, wenn ich Mobbing sehe?', 'g:k1-stopp'));

  // 3.1 Fassung 6: Schätzen mit echten Zahlen und Bremsen-Karten statt geheimer Abstimmung (in kleinen Gruppen nicht anonym)
  s.push(seite(3, `${merk('bremsen')}
    ${ueb('3.1', 'Was bremst uns?', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe']))}
    ${teil(1, 'Schätzt! Ein berühmtes Experiment aus den USA (1968)')}
    <p>Junge Leute sitzen allein in einem Raum und reden über Kopfhörer mit anderen. Plötzlich hören sie: Jemand im Nebenraum braucht dringend Hilfe. Wie viele von 100 holen sofort Hilfe?</p>
    <div class="schaetz">
      <div><b><span class="e">🧍</span>Sie glauben: Nur ich höre es.</b><span class="zk">${feld('Mein Tipp:', 'von 100', 14)}${feld('Ergebnis:', 'von 100', 14)}</span></div>
      <div><b><span class="e">👥</span>Sie glauben: Vier andere hören es auch.</b><span class="zk">${feld('Mein Tipp:', 'von 100', 14)}${feld('Ergebnis:', 'von 100', 14)}</span></div>
    </div>
    ${wissen('Das heißt <b>Zuschauer-Effekt</b> (Darley und Latané, 1968). Je mehr Leute da sind, desto mehr denkt jeder: „Das macht schon ein anderer.“ Darum: Wenn du Mobbing siehst, bist <b>du</b> gemeint. Und wenn du Hilfe brauchst, sprich eine Person direkt an.')}
    ${teil(2, `Die Bremsen. Legt die Bremsen-Karten auf den Tisch und lest sie. ${mat(M.bremsen)}`)}
    <p>Kreuz still an: Welche Bremse würde dich am stärksten bremsen? Niemand muss es sagen.</p>
    <div class="bremsen">${BREMSEN.map(([e, t, g]) => `<div><span class="e">${e}</span><b>${t}</b><i></i><small>„${esc(g)}“</small></div>`).join('')}</div>
    ${teil(3, 'Bremse lösen: Was hilft gegen zwei Bremsen? Findet es zusammen.')}
    <div class="loeser"><span class="kopf">Bremse</span><span></span><span class="kopf">Das hilft dagegen</span>${'<span class="l"></span><span class="pf">→</span><span class="l"></span>'.repeat(2)}</div>
    ${wissen('Die meisten finden Mobbing nicht okay. Aber oft glaubt jeder: „Die anderen finden es lustig, nur ich nicht.“ Wer das weiß, traut sich mehr.')}
  `));

  // 3.2 Fassung 6: Die Anführer-Figur ist aus Papier, alle Jugendlichen sind Zuschauer und probieren sichere Wege; Spielbericht
  s.push(seite(3, `${merk('theater')}
    ${ueb('3.2', 'Szenen-Theater mit Pause-Taste', meta(['uhr', '35 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Kim sitzt auf einem Stuhl, daneben steht die Anführer-Figur. Ihr alle seid Zuschauer. Wenn „Pause!“ kommt, friert ihr ein und überlegt: Was können wir jetzt tun? ${mat(M.kim, M.figuren, M.szenen)}</p>
    ${regel('Kim und die Anführer-Figur sind aus Papier. Den einen Satz der Anführer-Figur liest eure Lehrerin oder euer Lehrer vor. Keine echten Namen, keine Beleidigungen.')}
    <div class="teil"><b>!</b> Sechs sichere Wege. Kreuz an, was du selbst ausprobiert hast.</div>
    <div class="wege">${WEGE.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span class="bsp">${esc(b)}</span><span class="ok"><i></i> ausprobiert</span></div>`).join('')}</div>
    ${aktion('karten', 'So geht es', ['Zieht eine Szenen-Karte. Stellt euch als Zuschauer um Kim. Die Szene läuft 20 Sekunden.', '„Pause!“: Alle frieren ein. Einigt euch auf einen sicheren Weg.', '„Weiter!“: Probiert ihn aus. Danach: Was hat sich verändert?', 'Neue Szene, neuer Weg. Jede Person probiert mindestens einen Weg selbst. Am Ende: Rolle abschütteln.'])}
    ${teil('?', 'Spielbericht: Was war für dich am schwersten?')}
    ${tickliste(SCHWER.map((t) => ['', t]), 5).replace(/<span class="e"><\/span>/g, '')}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 1fr">
      ${sprecher(peep('g:k4-nein', 40), 'Hört auf. Das ist nicht lustig.', 20)}
      ${sprecher(peep('g:k4-frage', 40), 'Kim, kommst du mit? Wir brauchen dich.', 20)}
    </div>
    ${wissen('Wenn jemand aus der Gruppe eingreift, hört Mobbing oft schnell auf. In mehr als der Hälfte der Fälle war es nach wenigen Sekunden vorbei (Hawkins, Pepler und Craig, 2001). Du musst kein Held sein. Schon nicht mitlachen ist ein Anfang.')}
  `));

  // 3.3 Fassung 6: Regel-Karten auswählen, an Grenzfällen testen, Vertrag (kein Klassenplakat mit Klebepunkten)
  s.push(seite(3, `${merk('regeln')}
    ${ueb('3.3', 'Unsere Regeln gegen Mobbing', meta(['uhr', '28 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Eine Gruppe, die Regeln gegen Mobbing hat und sie ernst nimmt, schützt alle. Aber gute Regeln müssen auch in schwierigen Fällen halten. ${mat(M.regeln, M.vertrag)}</p>
    ${aktion('karten', 'So geht es', ['Legt die acht Regel-Karten offen hin. Jede Person legt zwei Karten in die Mitte: Die müssen rein.', 'Einigt euch auf vier Regeln. Wer dagegen ist, sagt warum.', 'Testet eure Regeln an den Fällen unten. Hält die Regel?', 'Schreibt die vier Regeln in euren Vertrag. Wer mitmachen will, unterschreibt.'])}
    <div class="regeln">${REGELN.map(([e, t], i) => `<div><span class="n">${i + 1}</span><span class="e">${e}</span><span>${esc(t)}</span></div>`).join('')}</div>
    <div class="abmachung"><b>Unsere vier Regeln: Nummer</b><i></i><i></i><i></i><i></i></div>
    ${teil('?', 'Der Regel-Test: Ist das ein Verstoß? Kreuz an.')}
    ${sortTab([['⛔', 'Verstoß'], ['✅', 'kein Verstoß'], ['🤔', 'kommt drauf an']], REGEL_TEST.map(([t, r]) => `${esc(t)} <b style="color:var(--k)">(Regel ${r})</b>`))}
    ${regel('Unsere Regeln gelten überall: im Raum, auf dem Schulhof, im Bus und im Klassenchat.')}
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Erst atmen, dann handeln', meta(['uhr', '8 Min'], ['allein', 'allein']))}
    <p class="lead">Wenn du Mobbing siehst, klopft das Herz. Viele erstarren und wissen nicht weiter. Mit einem kurzen Atem-Stopp kannst du wieder klar denken.</p>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Stell dich hin. Füße fest auf den Boden, wie ein Baum mit Wurzeln.', `Atme durch die Nase ein und zähl bis ${ATEM[0]}. Atme durch den Mund aus und zähl bis ${ATEM[1]}.`, 'Mach das dreimal. Spür, wie du ruhiger wirst.', 'Denk an einen sicheren Weg: Was würdest du jetzt tun?'])}
      ${peep('g:k1-blase', 50)}
    </div>
    <div class="atemtakt"><div style="background:#fdf0d8;color:#a35f00"><b>einatmen durch die Nase</b><div class="z">${[1, 2, 3, 4].map((n) => `<span>${n}</span>`).join('')}</div></div><div style="background:#dcf2ec;color:#0b6b59"><b>ausatmen durch den Mund</b><div class="z">${[1, 2, 3, 4, 5, 6].map((n) => `<span>${n}</span>`).join('')}</div></div></div>
    ${ankreuzen('Nach dem Atmen fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Das traue ich mir zu, wenn ich Mobbing sehe. Kreuz ein oder zwei Dinge an.')}
    ${tickliste(WEGE.map(([e, t]) => [e, t]), 3)}
    ${fall('Alle lachen über einen Jungen aus der Klasse. Er lacht mit. Du weißt nicht, ob es ihm wehtut.', 'Was machst du zuerst?', ['Stopp sagen', 'ihn allein fragen', 'weiter beobachten'])}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich weiß, warum viele nur zuschauen.', 'Ich kenne sichere Wege zu helfen.', 'Ich kenne unsere Regeln gegen Mobbing.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, merk('k4') + 'Mobbing hört nicht am Schultor auf. Im Netz geht es weiter: im Klassenchat, in Spielen, unter Fotos. Es geht schnell, viele sehen es, und es hört nicht auf, wenn man nach Hause kommt. In diesem Kapitel testet ihr, wie schwer man etwas zurückholt, übt den Notfall-Plan mit Kims Handy, schreibt Gegenrede und entscheidet knifflige Fälle.', [
    ['4.1', 'Raus ist raus', meta(['uhr', '17 Min'], ['gruppe', 'Gruppe'])],
    ['4.2', 'Der Notfall-Plan', meta(['uhr', '30 Min'], ['paar', 'zu zweit'])],
    ['4.3', 'Gegenrede und Dilemma-Ecken', meta(['uhr', '38 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['4.4', 'Fünf Sinne, ein Atemzug', meta(['uhr', '8 Min'], ['allein', 'allein'])],
  ], 'Was tue ich, wenn es im Netz gemein wird?', 'n:k1-kopf'));

  // 4.1 Fassung 6: Zahnpasta-Test und Weiterleit-Baum selbst rechnen (das Weiterleit-Spiel braucht eine ganze Klasse)
  s.push(seite(4, `${merk('raus')}
    ${ueb('4.1', 'Raus ist raus', meta(['uhr', '17 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Ein Foto ist schnell verschickt. Aber kann man es wieder zurückholen? Das testet ihr mit einer Tube Zahnpasta.</p>
    ${vorhersage('Wie viel Zahnpasta bekommt ihr in einer Minute zurück in die Tube?', ['fast alles', 'etwa die Hälfte', 'fast nichts'])}
    ${aktion('gruppe', 'Der Zahnpasta-Test', ['<b>Verbreiten:</b> Eine Person drückt in 10 Sekunden die Zahnpasta auf einen Teller.', '<b>Zurückholen:</b> Die anderen versuchen eine Minute lang, sie mit einem Zahnstocher zurück in die Tube zu bekommen.', 'Schaut euch Teller und Tube an.'])}
    ${ankreuzen('Zurück in der Tube ist:', ['fast alles', 'etwa die Hälfte', 'fast nichts'])}
    ${teil(2, 'Der Weiterleit-Baum: Jede Person schickt ein Foto an zwei weiter. Rechne!')}
    <div class="baum">${baumSvg()}</div>
    <table class="rechnen"><thead><tr><th></th><th>Start</th><th>Runde 1</th><th>Runde 2</th><th>Runde 3</th><th>Runde 4</th><th>Runde 5</th></tr></thead><tbody>
      <tr><td class="r">neu dazu</td><td>1</td><td>2</td><td><i></i></td><td><i></i></td><td><i></i></td><td><i></i></td></tr>
      <tr><td class="r">haben es schon</td><td>1</td><td>3</td><td><i></i></td><td><i></i></td><td><i></i></td><td><i style="border-width:0.7mm"></i></td></tr>
    </tbody></table>
    ${wissen('Im Netz geht es noch schneller: Ein Klick, und ein Foto ist bei Hunderten. Zurückholen kann man es kaum, denn jeder kann es speichern. Darum: Gemeine Fotos und Nachrichten nie weiterleiten. Wer weiterleitet oder liket, macht mit.')}
  `));

  // 4.2 Fassung 6: Kims Handy aus Papier, beide sind Kims Freunde (niemand spielt die Person, die die Nachricht bekommt)
  s.push(seite(4, `${merk('notfall')}
    ${ueb('4.2', 'Der Notfall-Plan', meta(['uhr', '30 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Kim zeigt euch das Handy: Da ist eine gemeine Nachricht. Ihr seid Kims Freunde. Diese vier Schritte helfen. ${mat(M.handy, M.chats)}</p>
    <div class="notfall">${NOTFALL.map(([e, t, b], i) => `<div style="background:${['#d4446c', '#e08a0b', '#5a4fcf', '#0e8a73'][i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span>${esc(b)}</span></div>`).join('')}</div>
    ${aktion('karten', 'Das Rollenspiel mit Kims Handy', ['Legt eine Chat-Karte auf den Bildschirm von Kims Handy aus Papier.', 'Geht die vier Schritte zusammen durch: Tippt auf den Knopf und sagt, was ihr tut.', 'Schritt 4 spielt ihr ganz: Ihr geht mit Kim zur Lehrerin oder zum Lehrer und erzählt.', 'Neue Karte, Rollen tauschen. Jeder spielt mindestens zwei Karten.'])}
    <table class="beob"><thead><tr><th style="text-align:left">Geschafft?</th>${NOTFALL.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
      ${['Karte 1', 'Karte 2', 'Karte 3'].map((r) => `<tr><td>${r}</td>${NOTFALL.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}
    </tbody></table>
    ${teil('?', 'Welche Chat-Karte ist am dringendsten? Begründet.')}
    <div class="satz"><span>Am dringendsten ist Karte</span><span class="l" style="flex:0 0 16mm"></span><span>, weil</span><span class="l"></span></div>
    ${wissen('Erst sichern, dann blockieren, sonst sind die Beweise vielleicht weg. Ausnahme: Nacktbilder nie speichern oder weiterschicken, sondern sofort eine erwachsene Person holen. Bei Drohungen sofort einer erwachsenen Person Bescheid sagen, bei Gefahr Notruf 112. Die BEE SECURE Helpline <b>8002 1234</b> hilft bei Problemen im Netz, kostenlos und anonym.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('n:k3-lesen', 40), 'Was soll ich jetzt machen?', 20)}
      ${sprecher(peep('n:k3-helfer', 42), 'Nicht antworten. Erst Screenshot. Dann gehen wir zusammen hin.', 22)}
    </div>
  `));

  // 4.3 Fassung 6: Gegenrede in drei Arten (jede Person zwei Kommentare), dann echte Dilemmas mit Wechsel-Frage
  s.push(seite(4, `${merk('gegenrede')}
    ${ueb('4.3', 'Gegenrede unter Kims Post', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Kim hat ein Bild gepostet. Darunter stehen schon drei gemeine Kommentare. Was passiert, wenn die nächsten Kommentare stärken statt verletzen? ${mat(M.post)}</p>
    <div class="zwei-handy">
      <div class="handy"><div class="post"><span class="wer"><i></i>Kim</span><div class="bild">🎨</div><span>Mein erstes Bild aus dem Kunstkurs!</span></div>
        ${POST_GEMEIN.map((t, i) => `<div class="komm"><span class="wer">user${[17, 4, 22][i]}</span>${esc(t)}</div>`).join('')}<div class="komm gut">Dein Kommentar …</div></div>
      <div style="display:grid;gap:2.5mm">
        ${aktion('stift', 'So geht es', ['Kims Post hängt an der Wand. Es gibt drei Arten von Gegenrede.', 'Schreib zwei Kommentare von zwei verschiedenen Arten auf Klebezettel. Erst hier im Heft, dann auf den Zettel.', 'Klebt die Zettel unter den Post und lest sie vor.'])}
        <div class="arten">${GEGENREDE.map(([e, t, b]) => `<div><b><span class="e">${e}</span>${t}</b><span class="bsp">z. B. „${esc(b)}“</span><span class="l"></span></div>`).join('')}</div>
      </div>
    </div>
    ${ankreuzen('Was würdest du dich in echt trauen?', GEGENREDE.map(([, t]) => t)).replace('class="ankreuzen"', 'class="ankreuzen umbruch"')}
    ${wissen('Gemeine Kommentare wirken stärker, wenn niemand widerspricht. Jeder freundliche Kommentar zeigt Kim: Du bist nicht allein. Und auch ein Like ist eine Antwort: Ein Like unter einem gemeinen Kommentar macht mit.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('n:k3-tippen', 46), 'Ich schreibe was Nettes drunter. Dauert drei Sekunden.', 22)}</div>
  `));

  s.push(seite(4, `${merk('dilemma')}
    ${ueb('4.3', 'Dilemma-Ecken: Was würdest du tun?', meta(['uhr', '23 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <div class="zwei" style="grid-template-columns:1fr 36mm;align-items:center">
      ${aktion('raum', `So geht es ${mat(M.dilemma)}`, ['Lest eine Situation. In jeder Ecke hängt eine Antwort: A, B, C oder D (eigene Idee).', 'Erst still entscheiden. Dann geht jeder in seine Ecke. Steht ihr allein? Das ist okay.', 'Jede Person sagt einen Satz: Warum stehe ich hier?', 'Eure Lehrerin oder euer Lehrer stellt eine <b>Wechsel-Frage</b>. Wer jetzt anders denkt, wechselt die Ecke.'])}
      ${peep('n:k4-stopp', 50)}
    </div>
    ${regel('Es gibt keine richtige Antwort. Bei jeder Wahl verliert man etwas. Spannend ist, was dir wichtiger ist.')}
    <div class="dilemmas">${DILEMMAS.map((d, i) => `<div class="dil"><div class="dil-t"><span class="n">${i + 1}</span><span><b class="kurz">${esc(d.kurz)}.</b> ${esc(d.t)}</span></div>
      <div class="dil-o">${d.o.map((o, j) => `<span><i></i><b>${'ABCD'[j]}</b> ${esc(o)}</span>`).join('')}</div>
      <div class="dil-u"><span class="lab">Mir war wichtiger:</span>${d.w.map(([e, w]) => `<span class="wchip"><span class="e">${e}</span>${esc(w)}</span>`).join('<span class="oder">oder</span>')}<span class="sp"></span><span class="lab">Wechsel-Frage:</span><span class="kr"><i></i> Ich bleibe.</span><span class="kr"><i></i> Ich wechsle.</span></div></div>`).join('')}</div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('n:k1-pling', 42), 'Ich schreibe Kim privat. Das traue ich mich.', 20)}</div>
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Fünf Sinne, ein Atemzug', meta(['uhr', '8 Min'], ['allein', 'allein']))}
    <p class="lead">Eine gemeine Nachricht kann dich mitten im Alltag treffen. Diese Übung holt dich zurück ins Hier und Jetzt. Du kannst sie überall machen, niemand merkt es.</p>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Leg das Handy weg, Bildschirm nach unten.', 'Zähl leise: 5 Dinge, die du siehst. 4 Dinge, die du spürst. 3 Geräusche, die du hörst. 2 Dinge, die du riechst.', 'Zum Schluss: ein langer, ruhiger Atemzug.'])}
      ${peep('n:k4-augen', 46)}
    </div>
    <div class="sinne">${SINNE.map(([z, e, t]) => `<div><span class="z">${z}</span><span class="e">${e}</span><span>${t}</span></div>`).join('')}</div>
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Das nehme ich mir für das Netz vor. Kreuz eins oder zwei an.')}
    ${tickliste([['🚫', 'nichts Gemeines weiterleiten'], ['👎', 'gemeine Posts nicht liken'], ['💚', 'Gegenrede schreiben'], ['📸', 'Beweise sichern'], ['🗣️', 'einer erwachsenen Person zeigen'], ['💬', 'privat fragen: „Alles okay?“']], 3)}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich weiß, wie schwer man etwas aus dem Netz zurückholt.', 'Ich kenne die vier Schritte des Notfall-Plans.', 'Ich kann Gegenrede schreiben, die stärkt.'])}
  `));

  s.push(seite(4, `${merk('hilfeseite')}
    <div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Für dich</span></div><h2>Wenn du Hilfe brauchst</h2></div>
    <p class="lead">Wenn du gemobbt wirst oder siehst, dass jemand gemobbt wird: Du musst das nicht allein lösen. Hier bekommst du Hilfe. Erzähl es, bis dir jemand hilft.</p>
    <div class="hilfeseite">${HILFE.map(([e, t, b]) => `<div><span class="e">${e}</span><span><b>${t}</b><span class="t">${b}${b === 'Raum:' ? ' <span class="l"></span>' : ''}</span></span></div>`).join('')}</div>
    <div class="nie">Es ist nie deine Schuld.<span>Mobbing kann jeden treffen. Schuld haben die, die mobben. Hilfe holen ist mutig und kein Petzen.</span></div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end;gap:10mm">${peep('g:k4-hilfe', 62)}${peep('g:k3-mutig', 58)}${peep('f:k4-zuhoeren', 60)}</div>
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.auf-raster { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; min-height: 0; }
.auf { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; display: grid; grid-template-rows: 1fr 1fr; min-height: 0; }
.auf-h { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .8mm; text-align: center; padding: 1.5mm 6mm; min-height: 0; overflow: hidden; }
.auf-h.oben { transform: rotate(180deg); }
.auf-h + .auf-h { border-top: 0.35mm dotted #5b6474; }
.auf .e { font-family: 'Noto Color Emoji'; font-size: 24pt; line-height: 1; }
.auf b { font: 700 14pt/1.1 'Bricolage'; color: #3d33a8; }
.auf small { font-size: 9pt; color: #5b6474; line-height: 1.2; }
.auf svg { height: 25mm; width: auto; }
.mut-raster { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.mut-raster > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 6mm 7mm; display: flex; flex-direction: column; gap: 2mm; }
.mut-raster b { font: 700 15pt 'Bricolage'; color: #0b6b59; display: flex; gap: 2mm; align-items: center; }
.mut-raster .l { border-bottom: 0.35mm solid #c9d0da; height: 9mm; flex: none; }
.mut-raster small { margin-top: auto; font-size: 8.5pt; color: #5b6474; }
.vertrag { flex: 1; border: 1mm solid #e08a0b; border-radius: 6mm; padding: 9mm 11mm; display: flex; flex-direction: column; gap: 5mm; }
.vertrag h1 { font-size: 30pt; color: #e08a0b; text-align: center; }
.vertrag .unter { text-align: center; font-size: 12pt; color: #5b6474; }
.vertrag .z { display: grid; grid-template-columns: 12mm 1fr; align-items: end; gap: 3mm; font: 700 20pt 'Bricolage'; color: #e08a0b; }
.vertrag .z span:last-child { border-bottom: 0.5mm solid #c9d0da; height: 15mm; }
.vertrag .wir { font-size: 13pt; }
.vertrag .unterschriften { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 3mm 10mm; align-content: end; }
.vertrag .unterschriften span { border-bottom: 0.4mm solid #c9d0da; height: 14mm; }
.vertrag .lab { font: 700 10pt 'Bricolage'; color: #a35f00; text-transform: uppercase; letter-spacing: .1em; }
.ph { flex: 1; display: grid; place-items: center; min-height: 0; }
.ph-rahmen { width: 132mm; height: 248mm; border: 3mm solid #1b2233; border-radius: 14mm; background: #f5f7fa; display: flex; flex-direction: column; padding: 8mm 6mm 6mm; gap: 4mm; position: relative; }
.ph-rahmen::before { content: ""; position: absolute; top: 3mm; left: 50%; width: 22mm; height: 2.4mm; margin-left: -11mm; border-radius: 99px; background: #1b2233; }
.ph-kopf { display: flex; justify-content: space-between; font: 700 11pt 'Bricolage'; color: #1b2233; padding: 0 2mm; }
.ph-schirm { flex: 1; border: 0.6mm dashed #9aa2b1; border-radius: 4mm; background: #fff; display: grid; place-items: center; text-align: center; color: #9aa2b1; font-size: 11pt; padding: 6mm; }
.ph-knoepfe { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
.ph-knoepfe div { border-radius: 4mm; color: #fff; padding: 3mm; display: grid; grid-template-columns: 9mm 1fr; gap: 0 2mm; align-items: center; }
.ph-knoepfe .e { font-family: 'Noto Color Emoji'; font-size: 18pt; grid-row: span 2; }
.ph-knoepfe b { font: 700 12pt/1.1 'Bricolage'; } .ph-knoepfe small { font-size: 8.5pt; opacity: .92; }
.chat-raster { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.chat { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 6mm 6mm; display: flex; flex-direction: column; gap: 3mm; justify-content: center; }
.chat .von { display: flex; align-items: center; gap: 2mm; font: 700 11pt 'Bricolage'; color: #1b2233; }
.chat .von i { width: 8mm; height: 8mm; border-radius: 50%; background: #f2b3c5; display: inline-block; }
.chat .bl { background: #fbe3ea; border-radius: 4mm 4mm 4mm 1mm; padding: 3mm 4mm; font-size: 14pt; font-weight: 700; color: #1b2233; }
.chat .zu { font-size: 9.5pt; color: #5b6474; }
.chat.leer .bl { background: #fff; border: 0.4mm dashed #f2b3c5; color: #b9c2bc; font-weight: 400; font-size: 11pt; min-height: 18mm; }
.kaert { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; }
.kaert > div { border: 0.3mm dashed #8f9a94; padding: 4mm 5mm; display: grid; gap: 1.2mm; align-content: center; font-size: 9.5pt; }
.kaert b.t { font: 700 12pt 'Bricolage'; color: #d4446c; }
.post-gross { display: grid; grid-template-columns: 112mm; justify-content: center; }
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 8mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .buchst { font: 700 120pt/1 'Bricolage'; }
.schild2 p { font-size: 15pt; max-width: 160mm; }
.kim-gross { flex: 1; display: grid; place-items: center; min-height: 0; }
.kim-gross svg { height: 232mm; width: auto; }
.mhinweis { text-align: center; font-size: 9.5pt; color: #5b6474; flex: none; }
`;

// Karte im 2er-Raster (größer als die 3er-Karten)
const karte2 = (set, farbe, zart, rechts, x) => `<div class="karte"><div class="band" style="background:${zart};color:${farbe}"><span>${set}</span><span>${rechts}</span></div>${x.e ? `<div class="e">${x.e}</div>` : ''}<div class="w">${esc(x.w)}</div>${x.s ? `<div class="s">${x.s}</div>` : ''}</div>`;
const raster2 = (key, karten, titelZusatz = '') => mseite(MI[key].kap, MI[key].code, MI[key].titel + titelZusatz, minfo(key), `<div class="raster" style="grid-template-columns:repeat(2,1fr)">${karten.join('')}</div>`);

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'];
  // M1 Kim aus Papier
  b.push(mseite(...k('kim'), `<div class="kim-gross">${kimSvg(false, '#fff')}</div><p class="mhinweis">Kim ist eine erfundene Figur. Kim spielt immer die Person, die gemobbt wird, damit niemand aus der Gruppe diese Rolle spielen muss.</p>`));
  // M2 Rollen-Figuren zum Aufstellen (oben und unten gleich, in der Mitte falten)
  const auf = (inhalt) => `<div class="auf"><div class="auf-h oben">${inhalt}</div><div class="auf-h">${inhalt}</div></div>`;
  const figuren = ROLLEN.map(([e, t], i) => auf(`<span class="e">${e}</span><b>${t}</b><small>${esc(ROLLEN_HALTUNG[i])}</small>`));
  figuren.push(auf(`${kimSvg(false, '#fdf0d8')}<b>Kim</b>`));
  figuren.push(auf(`<span class="e">👑</span><b>Anführer/in</b><small>für das Szenen-Theater (Übung 3.2)</small>`));
  figuren.push(auf(`<span class="e">✏️</span><b>eigene Figur</b><small>Name und Haltung selbst eintragen</small>`));
  b.push(mseite(...k('figuren'), `<p class="mhinweis">Ausschneiden, an der gepunkteten Linie falten, aufstellen. Auf beiden Seiten steht dasselbe.</p><div class="auf-raster">${figuren.join('')}</div>`));
  // M3 Szenen-Karten
  b.push(raster2('szenen', SZENEN.map(([e, o, t, z]) => karte2('Szene', or[0], or[1], 'Übung 1.3 · 3.2', { e, w: o, s: `${esc(t)}<br><b>Satz der Anführer-Figur:</b> „${esc(z)}“` }))));
  // M4 Mut-Karten
  const mut = `<div><b>💚 Für Kim</b><span class="l"></span><span class="l"></span><span class="l"></span><small>Mut-Karte · Übung 2.2</small></div>`;
  b.push(mseite(...k('mut'), `<div class="mut-raster">${mut.repeat(8)}</div>`));
  // M5 Situationskarten Hilfe-Gespräch
  b.push(raster2('hilfe', HILFE_KARTEN.map(([e, w, t]) => karte2('Du hast es gesehen', gr[0], gr[1], 'Übung 2.3', { e, w, s: esc(t) }))));
  // M6 Hilfe-Kärtchen
  const kaertchen = `<div><b class="t">Hilfe bei Mobbing</b>${HILFE.map(([e, t]) => `<span><span style="font-family:'Noto Color Emoji'">${e}</span> ${esc(t)}</span>`).join('')}<b style="font-size:9.5pt;color:#1f2b4d">Es ist nie deine Schuld.</b></div>`;
  b.push(mseite(...k('kaertchen'), `<div class="kaert">${kaertchen.repeat(10)}</div>`));
  // M7 Bremsen-Karten
  b.push(raster2('bremsen', BREMSEN.map(([e, w, g]) => karte2('Bremse', '#b23157', '#fbe3ea', 'Übung 3.1', { e, w, s: `„${esc(g)}“` }))));
  // M8 Regel-Karten
  b.push(raster2('regeln', REGELN.map(([e, w], i) => karte2('Regel ' + (i + 1), or[0], or[1], 'Übung 3.3', { e, w }))));
  // M9 Vertrag
  b.push(mseite(...k('vertrag'), `<div class="vertrag"><h1>Unser Vertrag gegen Mobbing</h1><p class="unter">Gruppe: ______________________ · Datum: ______________</p>
    <span class="lab">Unsere vier Regeln</span>${[1, 2, 3, 4].map((n) => `<div class="z"><span>${n}</span><span></span></div>`).join('')}
    <p class="wir"><b>Das gilt überall:</b> im Raum, auf dem Schulhof, im Bus und im Klassenchat. Hilfe holen ist bei uns kein Petzen.</p>
    <span class="lab">Unterschriften (wer mitmachen will)</span><div class="unterschriften">${'<span></span>'.repeat(6)}</div></div>`));
  // M10 Kims Handy aus Papier
  const knoepfe = NOTFALL.map(([e, t, s2], i) => `<div style="background:${['#d4446c', '#e08a0b', '#5a4fcf', '#0e8a73'][i]}"><span class="e">${e}</span><b>${i + 1} ${t}</b><small>${esc(s2)}</small></div>`).join('');
  b.push(mseite(...k('handy'), `<div class="ph"><div class="ph-rahmen"><div class="ph-kopf"><span>Kims Handy</span><span>14:32</span></div><div class="ph-schirm">Hier liegt die Chat-Karte (${M.chats}).</div><div class="ph-knoepfe">${knoepfe}</div></div></div>`));
  // M11 Chat-Karten
  const chat = ([wer, t, z]) => `<div class="chat"><span class="von"><i></i>${esc(wer)}</span><span class="bl">${esc(t)}</span><span class="zu">${esc(z)}</span></div>`;
  b.push(mseite(...k('chats'), `<div class="chat-raster">${CHATS.map(chat).join('')}${'<div class="chat leer"><span class="von"><i></i>…</span><span class="bl">eigene Chat-Karte</span></div>'.repeat(2)}</div>`));
  // M12 Kims Post
  b.push(mseite(...k('post'), `<div class="post-gross" style="--km:#f2b3c5"><div class="handy" style="border-width:1.6mm;padding:8mm 5mm 6mm"><div class="post"><span class="wer" style="font-size:14pt"><i style="width:10mm;height:10mm"></i>Kim</span><div class="bild" style="height:58mm;font-size:58pt">🎨</div><span style="font-size:15pt">Mein erstes Bild aus dem Kunstkurs!</span></div>
      ${POST_GEMEIN.map((t, i) => `<div class="komm" style="font-size:14pt"><span class="wer" style="font-size:11pt">user${[17, 4, 22][i]}</span>${esc(t)}</div>`).join('')}</div></div>
    <div style="flex:1;border:0.6mm dashed #0e8a73;border-radius:6mm;display:grid;place-items:center;color:#0b6b59;font:700 14pt Bricolage">Hier kommen eure Kommentare hin 💚</div>`));
  // M13 Dilemma-Ecken A–D (zwei pro Seite)
  const ecke = (x) => `<div style="background:#fbe3ea"><span class="buchst" style="color:#b23157">${x}</span><p>${x === 'D' ? 'Ich habe eine andere Idee.' : 'Ecke ' + x}</p></div>`;
  b.push(mseite(MI.dilemma.kap, MI.dilemma.code, MI.dilemma.titel + ' 1/2', minfo('dilemma'), `<div class="schild2">${ecke('A')}${ecke('B')}</div>`));
  b.push(mseite(MI.dilemma.kap, MI.dilemma.code, MI.dilemma.titel + ' 2/2', minfo('dilemma'), `<div class="schild2">${ecke('C')}${ecke('D')}</div>`));
  return b.join('\n');
}

// ---------------------------------------------------------------- Kleines Lehrerheft: eine Seite je Doppelstunde
const { lseite, lband } = lehrerRahmen({ nr: '10', thema: 'Mobbing', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
.l-loes { font-size: 8.6pt; } .l-loes ol { margin: 0; padding-left: 4.5mm; } .l-loes li { margin: .3mm 0; } .l-loes i { color: var(--k); }
.l-hilfe { display: flex; flex-wrap: wrap; gap: 1mm 4mm; font-size: 9pt; font-weight: 700; }
`;
const mc = (key) => mcode(M[key]);
function lehrerheft() {
  const p = [];
  // Seite 1: Überblick, Druckliste, Schutzregeln
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #10 · Lehrerheft · Fassung 7</span><h1>Mobbing · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten, für Gruppen von 3 bis 5 Jugendlichen (geht bis 12). Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …), dieselbe Nummer wie im Schülerheft.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Was ist Mobbing?</b>Drei-Finger-Probe mit Grauzonen · Knitter-Experiment mit Kim aus Papier · Tisch-Theater mit Rollen-Figuren und Standbild · Rolle abschütteln · Stimmt das?</div>
      <div style="${kv(2)}"><b>2 · Wenn es mich trifft</b>Trage-Experiment · Petzen oder Hilfe holen? · Mut-Stuhl mit Mut-Karten · Hilfe-Gespräch zu dritt · Hilfe-Hand · Freundlich zu mir</div>
      <div style="${kv(3)}"><b>3 · Hinschauen und handeln</b>Schätzen: Zuschauer-Effekt · Bremsen-Karten · Szenen-Theater mit Pause-Taste · Regel-Karten, Regel-Test und Vertrag · Erst atmen</div>
      <div style="${kv(4)}"><b>4 · Mobbing im Netz</b>Zahnpasta-Test und Weiterleit-Baum · Notfall-Plan mit Kims Handy · Gegenrede in drei Arten · Dilemma-Ecken · Fünf Sinne · Hilfe-Seite</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 4 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['<b>Keine echten Fälle, keine Namen.</b> Wer einen Namen nennt, wird ruhig gestoppt: „Wir reden heute nicht über echte Personen. Komm danach zu mir.“', '<b>Niemand spielt die Person, die gemobbt wird.</b> Das ist immer Kim aus Papier. Auch die Anführer-Rolle übernimmt im Szenen-Theater eine Papier-Figur.', 'Jede Übung hat einen stillen Weg. Wer aussteigen möchte, beobachtet.', 'Sagen Sie „Schüler, die mobben“, nicht „Täter“, und nicht „Opfer“ (unter Jugendlichen ein Schimpfwort).'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Drei-Finger-Probe, Knitter-Experiment, Mut-Stuhl und Zahnpasta-Test gehen mit jeder Größe.', 'Tisch-Theater: alle fünf Rollen als Figuren; beim Standbild spielen drei, Sie raten.', 'Partnerübungen: Eine Person arbeitet mit Ihnen. Im Hilfe-Gespräch spielen Sie bei Bedarf B.', 'Dilemma-Ecken: Allein in einer Ecke zu stehen ist ausdrücklich okay.'])}
    </div>
    <div class="l-zwei">
      ${lbox('Wenn jemand etwas erzählt', ['Ruhig zuhören, nicht in der Gruppe vertiefen, nichts versprechen, was Sie nicht halten können („Ich sage es niemandem“).', 'Nach der Stunde allein ansprechen, den SePAS und die Klassenleitung einbeziehen. Bei Gefahr sofort handeln.'], 'warn')}
      ${lbox('Wenn in Ihrer Gruppe gerade gemobbt wird', ['Vorher mit SePAS und Klassenleitung sprechen. Das Heft ist Vorbeugung, keine Intervention.', 'Ein laufender Fall wird nie in der Gruppe besprochen, sondern nach dem Schutzkonzept der Schule bearbeitet.'])}
    </div>
    <div class="l-box leise"><h3>Sorgen-Briefkasten und Hilfe-Wege</h3><p>Am Ende jeder Stunde werfen alle einen Zettel in eine Box, leer oder mit einer Nachricht. So fällt niemand auf. Lesen Sie die Zettel noch am selben Tag. Hilfe-Wege im Heft:</p><div class="l-hilfe"><span>Klassenlehrer/in</span><span>SePAS</span><span>Kinder- und Jugendtelefon 116 111</span><span>BEE SECURE Helpline 8002 1234</span><span>Notruf 112</span></div></div>`));

  // Kapitel 1
  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. ${S('k1')}–${S('stimmt')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen kennen die drei Merkmale von Mobbing und unterscheiden Mobbing von Streit und Spaß, auch in Grauzonen. Im Tisch-Theater erleben sie, dass fast alle in einer Gruppe eine Rolle haben und dass Zuschauer am leichtesten etwas ändern können.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Box und Zettel für den Sorgen-Briefkasten', 'ein Tisch für das Tisch-Theater, Platz für ein Standbild', 'die drei Schutzregeln an der Tafel'])}${lbox('Drucken', [`${mc('kim')} Kim aus Papier: eine zum Knicken (1.2)`, `${mc('figuren')} Rollen-Figuren und ${mc('szenen')} Szenen-Karten: ein Satz pro Gruppe`])}</div>
    ${lablauf([
      ['0–5', `<b>Einstieg.</b> Kapitelseite. Schutzregeln: keine echten Namen, niemand muss etwas erzählen, wer will, beobachtet. ${lsag('Heute reden wir über Mobbing, aber nie über echte Personen aus unserer Schule.')}`, `S. ${S('k1')}`],
      ['5–22', `<b>1.1 Drei-Finger-Probe.</b> Merkmale erklären, Situationen vorlesen lassen, auf „drei“ Finger zeigen. Bei 4, 7 und 8 die Wechsel-Frage stellen (unten). Danach ankreuzen.`, `S. ${S('probe')}`],
      ['22–40', `<b>1.2 Knitter-Experiment.</b> Vorhersage. Sie lesen Kims Woche vor (Lehrerheft S. 6), bei jedem Tag knickt jemand. Dann die fünf Entschuldigungen, bei jeder wird glatt gestrichen. Kim hochhalten. ${lsag('Kim ist nicht kaputt. Aber die Falten sieht man. Darum früh Stopp sagen.')}`, `S. ${S('knitter')}`],
      ['40–80', `<b>1.3 Tisch-Theater.</b> Szene ziehen, Figuren aufstellen (5), Denkblasen (5), eine Figur verschieben (5), Standbild mit 3 Personen, Sie raten (5). Drei Durchgänge, dann Seite ${S('tisch') + 1} ausfüllen. ${lsag('Was ändert sich, wenn nur eine Figur sich umdreht?')}`, `S. ${S('tisch')}–${S('tisch') + 1}`],
      ['80–92', `<b>1.4 Rolle abschütteln</b> (Sie zählen vor), dann „Stimmt das?“ allein ankreuzen und vergleichen.`, `S. ${S('stimmt')}`],
      ['92–100', `<b>Kapitel-Check und Hilfe-Wege.</b> Hilfe-Leiste vorlesen, sagen, wo der SePAS sitzt. Sorgen-Briefkasten.`, `S. ${S('stimmt')}`],
    ])}
    <div class="l-box weiss l-loes"><h3>Lösungen und Wechsel-Fragen (nur Sie lesen sie vor)</h3><ol>${PROBE.map(([, l, w]) => `<li>${esc(l)}${w ? ` · <i>Wechsel: „${esc(w)}“</i>` : ''}</li>`).join('')}</ol>
      <p style="margin-top:1mm"><b>Stimmt das?</b> ${STIMMT.map(([, l], i) => `${i + 1} ${esc(l)}`).join(' · ')}</p></div>
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bei der Probe nur 1, 2, 4, 7, 8. Beim Tisch-Theater zwei Durchgänge, das Standbild nur einmal.')}${lbox('Darauf achten', 'Die Anführer-Figur wechselt die Hand, sie bleibt nicht bei derselben Person. Keine Beleidigungen, kein Anfassen. Lachen beim Spielen ist normal; kippt es, „Klappe!“ und neu aufbauen. Beim Knitter-Experiment die Hoffnung betonen: Mit Hilfe wird es wieder gut.', 'warn')}</div>`));

  // Kapitel 2
  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('k2')}–${S('hand')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen wissen, dass Mobbing nie die Schuld der Betroffenen ist, unterscheiden Petzen und Hilfe holen, üben den Hilfe-Satz in vier Teilen und kennen ihre Ansprechpersonen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['pro Paar zwei Bücher oder eine volle Wasserflasche, eine Uhr mit Sekunden', 'ein Stuhl in der Mitte für Kim', 'Name, Raum und Sprechzeiten des SePAS'])}${lbox('Drucken', [`${mc('kim')} Kim · ${mc('mut')} Mut-Karten: ein Bogen für vier`, `${mc('hilfe')} Situationskarten: ein Satz pro Dreiergruppe`, `${mc('kaertchen')} Hilfe-Kärtchen: eins pro Person`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite, Schutzregeln kurz wiederholen.`, `S. ${S('k2')}`],
      ['3–20', `<b>2.1 Trage-Experiment</b> (10): allein halten, Pause, mit Stütze. Dann „Petzen oder Hilfe holen?“ (7). ${lsag('Will ich schaden oder schützen? Das ist der Unterschied.')}`, `S. ${S('trage')}`],
      ['20–40', `<b>2.2 Mut-Stuhl.</b> Kim auf dem Stuhl, Sie lesen Kims Lage vor. Jeder schreibt eine Mut-Karte, legt sie hin, liest vor, wer will. Zweite Runde. Dann Sätze sortieren und über „kommt drauf an“ sprechen.`, `S. ${S('mutstuhl')}`],
      ['40–75', `<b>2.3 Hilfe-Gespräch.</b> Sie spielen es zuerst mit einer freiwilligen Person vor (Sie sind B). Dann drei Runden à 9 Minuten, Rollen tauschen. Zum Schluss: Welcher Teil war am schwersten? ${lsag('Wenn eine Person nicht hilft: Geh zur nächsten.')}`, `S. ${S('gespraech')}`],
      ['75–90', `<b>2.4 Hilfe-Hand.</b> Nennen Sie konkret, wer an Ihrer Schule hilft. Dann „Freundlich zu mir“ langsam vorlesen (Lehrerheft S. 7).`, `S. ${S('hand')}`],
      ['90–100', `<b>Kapitel-Check.</b> Hilfe-Kärtchen austeilen. Sorgen-Briefkasten.`, `S. ${S('hand')}`],
    ])}
    <div class="l-box weiss l-loes"><h3>Lösungshinweise (es geht ums Begründen)</h3>
      <p><b>Petzen oder Hilfe holen?</b> ${PETZEN.map(([, l], i) => `${i + 1} ${esc(l)}`).join(' · ')}</p>
      <p><b>Hilft das Kim?</b> ${SAETZE.map(([t, l]) => `„${esc(t)}“ <i>${esc(l)}</i>`).join(' · ')}</p></div>
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Mut-Stuhl eine Runde. Im Hilfe-Gespräch zwei Runden; die Hilfe-Hand zu Hause.')}${lbox('Darauf achten', 'Im Hilfe-Gespräch spielt A eine Zeugin oder einen Zeugen, niemand spielt eine Person, die gemobbt wird. Erzählt doch jemand von sich: ruhig zuhören, nach der Stunde allein ansprechen, SePAS einbeziehen. Beim Trage-Experiment: Wer Schmerzen in Schulter oder Rücken hat, misst nur.', 'warn')}</div>`));

  // Kapitel 3
  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('k3')}–${S('regeln') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen verstehen den Zuschauer-Effekt und was sie selbst beim Helfen bremst, probieren sichere Wege zu helfen aus und geben sich Regeln gegen Mobbing, die auch in schwierigen Fällen halten.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['ein Stuhl für Kim, daneben die Anführer-Figur (aus M2)', 'Platz zum Stehen um den Stuhl'])}${lbox('Drucken', [`${mc('bremsen')} Bremsen-Karten · ${mc('regeln')} Regel-Karten: ein Satz pro Gruppe`, `${mc('vertrag')} Vertrag: einer pro Gruppe`, `${mc('kim')} Kim · ${mc('figuren')} Figuren · ${mc('szenen')} Szenen (aus Kapitel 1)`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('k3')}`],
      ['3–25', `<b>3.1 Schätzen</b> (7): Experiment vorlesen, alle tippen, dann Auflösung: <b>allein 85 von 100</b>, <b>mit vier anderen 31 von 100</b>. <b>Bremsen</b> (15): Karten lesen, jeder kreuzt still seine stärkste Bremse an, gemeinsam für zwei Bremsen einen Löser finden. ${lsag('Wenn du Mobbing siehst, bist du gemeint.')}`, `S. ${S('bremsen')}`],
      ['25–60', `<b>3.2 Szenen-Theater.</b> Sechs Wege kurz durchgehen. Kim auf dem Stuhl, Anführer-Figur daneben, Sie lesen den Satz von der Szenen-Karte. Alle Jugendlichen sind Zuschauer. Nach 20 s „Pause!“, Weg wählen, „Weiter!“. Fünf bis sechs Szenen, jede Person probiert selbst. Am Ende Rolle abschütteln.`, `S. ${S('theater')}`],
      ['60–88', `<b>3.3 Regeln.</b> Kartenrunde und Einigung (10), Regel-Test mit Wechsel-Frage (10), Vertrag schreiben und unterschreiben (8). Der Vertrag hängt danach im Raum.`, `S. ${S('regeln')}`],
      ['88–100', `<b>3.4 Erst atmen.</b> Sie zählen vor (4 ein, 6 aus, dreimal). Kapitel-Check, Sorgen-Briefkasten.`, `S. ${S('regeln') + 1}`],
    ])}
    <div class="l-box weiss l-loes"><h3>Bremse → möglicher Löser</h3><p>${BREMSEN.map(([, t, , l]) => `<b>${esc(t)}</b> → ${esc(l)}`).join(' · ')}</p>
      <h3 style="margin-top:1.5mm">Regel-Test: Hinweise und Wechsel-Fragen</h3><ol>${REGEL_TEST.map(([, r, l, w]) => `<li>Regel ${r}: ${esc(l)} · <i>Wechsel: „${esc(w)}“</i></li>`).join('')}</ol></div>
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bremsen: nur einen Löser. Szenen-Theater: drei Szenen. Regel-Test: zwei Fälle.')}${lbox('Darauf achten', 'Sichere Wege haben Vorrang vor Heldentaten: Niemand soll sich in Gefahr bringen. Gewalt als „Hilfe“ klar ablehnen. Die stärkste Bremse bleibt privat. Gibt es Streit um eine Regel, zählt das Argument, nicht die Mehrheit.', 'warn')}</div>`));

  // Kapitel 4
  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('k4')}–${S('hilfeseite')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, wie schwer man Verbreitetes zurückholt, üben den Notfall-Plan (nicht antworten, sichern, melden und blockieren, erzählen), schreiben Gegenrede und wägen in Dilemmas ab, was sie sich in echt trauen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Zahnpasta (kleine Tube), Pappteller, Zahnstocher, Timer', 'Klebezettel; wenn möglich Beamer: in einer App zeigen, wo man meldet und blockiert'])}${lbox('Drucken', [`${mc('handy')} Kims Handy · ${mc('chats')} Chat-Karten: pro Paar`, `${mc('post')} Kims Post auf A3`, `${mc('dilemma')} Schilder A–D`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('k4')}`],
      ['3–20', `<b>4.1 Zahnpasta-Test</b> (8): Vorhersage, 10 s verbreiten, 1 Min zurückholen. <b>Weiterleit-Baum</b> rechnen (7). ${lsag('Verbreiten geht in Sekunden. Zurückholen klappt im Netz fast nie.')}`, `S. ${S('raus')}`],
      ['20–50', `<b>4.2 Notfall-Plan.</b> Vier Schritte erklären, Melden und Blockieren am Beamer zeigen (5). Paare mit Kims Handy und Chat-Karten, Schritt 4 mit Ihnen. Dann: Welche Karte ist am dringendsten?`, `S. ${S('notfall')}`],
      ['50–65', `<b>4.3 Gegenrede.</b> Jeder schreibt zwei Kommentare von zwei Arten, liest vor, klebt sie unter Kims Post.`, `S. ${S('gegenrede')}`],
      ['65–88', `<b>Dilemma-Ecken.</b> Drei Dilemmas. Wenn jede Ecke einen Satz gesagt hat, lesen Sie die Wechsel-Frage vor (unten). ${lsag('Bei jeder Wahl verliert man etwas. Was wiegt für dich schwerer?')}`, `S. ${S('dilemma')}`],
      ['88–96', `<b>4.4 Fünf Sinne.</b> Langsam vorlesen (Lehrerheft S. 7).`, `S. ${S('dilemma') + 1}`],
      ['96–100', `<b>Hilfe-Seite.</b> Gemeinsam lesen, Raum des SePAS eintragen. Sorgen-Briefkasten.`, `S. ${S('hilfeseite')}`],
    ])}
    <div class="l-box weiss l-loes"><h3>Lösungen und Wechsel-Fragen</h3>
      <p><b>Weiterleit-Baum:</b> neu dazu 2, 4, 8, 16, 32 · haben es schon 3, 7, 15, 31, <b>63</b>. <b>Am dringendsten:</b> Karte 2 (Drohung: sofort Erwachsene, bei Gefahr 112), dann Karte 5 (Fake-Profil: melden).</p>
      <ol>${DILEMMAS.map((d) => `<li><b>${esc(d.kurz)}:</b> <i>${esc(d.wechsel)}</i></li>`).join('')}</ol></div>
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Weiterleit-Baum als Hausaufgabe. Notfall-Plan: eine Karte pro Paar. Dilemmas: zwei.')}${lbox('Darauf achten', 'Die Chat-Karten sind erfunden; niemand zeigt echte Nachrichten. Drohungen und Fotos ohne Erlaubnis können strafbar sein; bei Drohung, Erpressung oder Nacktbildern gilt sofort das Schutzkonzept (SePAS, Direktion, gegebenenfalls Polizei). Zeigen Sie das Prinzip, nicht jede App.', 'warn')}</div>`));

  // Zum Vorlesen
  p.push(lseite(1, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Kims Woche</h1><span class="unter">Kapitel 1 · Übung 1.2 · Heft S. ${S('knitter')}</span></div><span class="info">langsam lesen<br>nach jedem Tag: knicken</span></div>
    <div class="l-text">${KIMS_WOCHE.map((z, i) => `<p>${esc(z)}${i ? ' <span class="leise">(Eine Person knickt Kim einmal fest zusammen.)</span>' : ''}</p>`).join('')}
      <p><b>Jetzt entschuldigen sich alle.</b> <span class="leise">(Bei jeder Entschuldigung streicht eine Person Kim wieder etwas glatt.)</span></p>
      ${ENTSCHULDIGUNGEN.map((z) => `<p>„${esc(z)}“</p>`).join('')}
      <p>Haltet Kim hoch. Schaut Kim genau an. Was seht ihr?</p></div>
    <div style="flex:1"></div>
    ${lbox('Für den Mut-Stuhl (Übung 2.2)', 'Das ist Kim. Kim wird seit Wochen gemobbt. Inzwischen glaubt Kim: „Ich bin selbst schuld. Mit mir stimmt etwas nicht.“ Was würdest du Kim sagen?')}`));
  p.push(lseite(2, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Freundlich zu mir · Fünf Sinne</h1><span class="unter">Übung 2.4 · Heft S. ${S('hand')} · Übung 4.4 · Heft S. ${S('dilemma') + 1}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <h3 style="color:var(--k)">Freundlich zu mir</h3>
    <div class="l-text">${FREUNDLICH.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <h3 style="color:var(--k)">Fünf Sinne, ein Atemzug</h3>
    <div class="l-text">${FUENF_SINNE.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <div style="flex:1"></div>
    ${IPAD_BOX}
    ${lbox('Hintergrund', 'Mobbing-Definition: Olweus (1993). Teilnehmerrollen: Salmivalli u. a. (1996). Zuschauer-Effekt: Darley und Latané (1968). Eingreifen wirkt schnell: Hawkins, Pepler und Craig (2001). Ansatz bei den Zuschauern: KiVa (Salmivalli 2010). Regeln: angelehnt an das Olweus-Programm. Szenen-Theater: vereinfachtes Forumtheater (Boal). Selbstmitgefühl: Neff. Selbstbeschuldigung verstärkt das Leiden: Graham und Juvonen (1998). Knitter-, Trage- und Zahnpasta-Test sind Bilder, keine Studien.', 'leise')}`));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };   // erster Durchlauf: Seitenzahlen sammeln
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-10-Mobbing-Heft', 'Kompass #10 Mobbing · Heft', HEFT_CSS + MOB_CSS + MPILL_CSS, HEFT_HTML],
  ['Kompass-10-Mobbing-Lehrerheft', 'Kompass #10 Mobbing · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-10-Mobbing-Material', 'Kompass #10 Mobbing · Material', MATERIAL_CSS + MOB_CSS + MAT_CSS, material()],
], { heft: '10-mobbing' });
