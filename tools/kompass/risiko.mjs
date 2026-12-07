// KOMPASS #14 „Risiko“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Muster von #10 Mobbing (siehe README.md, Abschnitt „Vorgehen“).
//   1 Mutprobe oder Risiko? · 2 Rauchen, Vapen, Alkohol · 3 Gaming und Glücksspiel · 4 Nein sagen und dazugehören
//   node tools/kompass/risiko.mjs [<zielordner>]        (Standard: offline/kompass)
// Die Stunde in der Klasse ist das Erleben in der Gruppe (Aufstellung, Wurf-Experiment, Becher-Test, Lootbox-Spiel, Szenen-Parcours).
// Die Online-Kapitel KP14-1 … KP14-4 (insel/src/lycee/kurs/kp14.js) vertiefen allein, mit anderen Beispielen.
// Prävention nach bewährten Ansätzen: Lebenskompetenzen, soziale Normen richtigstellen, Nein sagen üben.
// Schutzregeln: keine Abschreckungsbilder, keine Konsum-Details, niemand wird nach eigenem Konsum gefragt, Rollen nur per Karte.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte, leerkarte } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
// Figuren aus vorhandenen Heften (keine neuen): g = #05 Grenzen, n = #07 Netz, d = #03 Druck, a = #08 Akku, h = #04 Gedanken, f = #02 Gefühle
const FIG = { g: peepsLaden('peeps-grenzen.json'), n: peepsLaden('peeps-netz.json'), d: peepsLaden('peeps-druck.json'), a: peepsLaden('peeps-akku.json'), h: peepsLaden('peeps-gedanken.json'), f: peepsLaden('peeps-gefuehle.json') };
const peep = (k, h, extra = '') => { const [d, s] = k.split(':'); return FIG[d](s, h, extra); };
const KAP = kapitel({
  1: ['Mutprobe oder Risiko?', 'Gut abwägen, sicher aussteigen'],
  2: ['Rauchen, Vapen, Alkohol', 'Fakten statt Tricks'],
  3: ['Gaming und Glücksspiel', 'Ich bestimme, nicht das Spiel'],
  4: ['Nein sagen und dazugehören', 'Mit Plan dabei sein'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '14', thema: 'Risiko', KAP, peep, fussText: 'Du entscheidest. Hilfe: Klassenlehrer/in, SePAS, 116 111, Notruf 112' });

// ---------------------------------------------------------------- Inhalte Kapitel 1
// Risiko-Linie: [Zeichen, Idee, gut oder unnötig]
const LINIE = [
  ['🎤', 'Beim Schulfest am Mikrofon einen Witz erzählen', 'gut'],
  ['🛴', 'Im Dunkeln ohne Licht mit dem Roller über die Straße fahren', 'nein'],
  ['🧗', 'In der Kletterhalle die erste Wand probieren, mit Seil und Trainerin', 'gut'],
  ['🧊', 'Auf einen zugefrorenen Weiher gehen. Niemand weiß, wie dick das Eis ist.', 'nein'],
  ['🙋', 'Im Unterricht eine Frage stellen, obwohl alle zuhören', 'gut'],
  ['🏗️', 'Für ein Foto über den Zaun einer Baustelle klettern', 'nein'],
  ['⚽', 'Zum Probetraining in einen neuen Verein gehen', 'gut'],
  ['🚦', 'Bei Rot über eine große Straße rennen, weil der Bus gleich fährt', 'nein'],
];
// Mutprobe-Karten für die Risiko-Waage: [Zeichen, Ort, Mutprobe, gut oder unnötig]
const MUTPROBEN = [
  ['🌉', 'Auf dem Ausflug', 'Setz dich für ein Foto auf das Geländer der Aussichtsplattform.', 'nein'],
  ['🎸', 'Beim Schulkonzert', 'Wetten, du traust dich nicht, ein Solo zu singen?', 'gut'],
  ['🏊', 'Im Freibad', 'Spring dort, wo „Springen verboten“ steht. Unten schwimmen Kinder.', 'nein'],
  ['🚲', 'Auf dem Heimweg', 'Zu zweit auf einem Fahrrad, ohne Helm, den steilen Weg runter.', 'nein'],
  ['🗳️', 'In der Schule', 'Kandidier für die Schülervertretung und halte eine kurze Rede.', 'gut'],
  ['🌶️', 'Im Netz', 'Iss für eine Challenge etwas extrem Scharfes und film dich dabei.', 'nein'],
];
const WAAGE_FRAGEN = [['💥', 'Was kann passieren?', 'Denk an das Schlimmste, das passieren kann.'], ['🩹', 'Wie schlimm wäre das?', 'Kann man es wieder gutmachen?'], ['⚖️', 'Lohnt es sich?', 'Was gewinne ich wirklich?']];
const AUSSTIEG = [['🚪', '„Ohne mich.“'], ['⚠️', '„Das ist mir zu gefährlich.“'], ['⬇️', '„Ich warte unten.“'], ['🚶', '„Ich geh schon mal vor.“'], ['🏥', '„Ich hab keine Lust auf Krankenhaus.“'], ['🍦', '„Kommt, wir holen lieber ein Eis.“']];

// ---------------------------------------------------------------- Inhalte Kapitel 2
const UMFRAGE = ['Ich finde es okay, wenn jemand auf einer Feier Nein zu Alkohol sagt.', 'Wer nicht raucht oder vapt, kann trotzdem gut dazugehören.', 'Ich finde, man muss nicht alles ausprobieren.', 'Ich möchte nicht, dass neben mir gevapt wird.'];
const TRICKS_WERBUNG = [['🍭', 'Süßer Geschmack', 'Mango, Kaugummi, Zuckerwatte'], ['🖍️', 'Aussieht wie Spielzeug', 'bunt, klein, wie ein Stift'], ['🤳', 'Bekannte Vorbilder', 'Stars und Influencer'], ['🏖️', 'Spaß und Freunde', 'Party, Sommer, Lachen']];
// Mythos oder Fakt: [Satz, wahr?, Erklärung]
const MYTHEN = [
  ['In den meisten Vapes ist Nikotin.', true, 'Auch wenn sie nach Obst schmecken. Nikotin macht schnell abhängig.'],
  ['Nikotin macht den Puls langsamer.', false, 'Nikotin macht den Puls schneller. Das Herz muss mehr arbeiten.'],
  ['Shisha ist harmlos, weil der Rauch durch Wasser geht.', false, 'Das Wasser filtert die schädlichen Stoffe nicht heraus. Oft ist auch Nikotin drin.'],
  ['Alkohol wärmt den Körper.', false, 'Man fühlt sich warm, aber der Körper verliert Wärme. Im Winter ist das gefährlich.'],
  ['Wer viel Alkohol verträgt, ist stark.', false, 'Viel vertragen heißt: Der Körper hat sich schon an Alkohol gewöhnt. Das ist ein Warnzeichen.'],
  ['Wer nach viel Alkohol nicht mehr richtig wach wird, braucht sofort Hilfe.', true, 'Das ist ein Notfall. Hilfe holen, 112 anrufen, nicht allein lassen.'],
  ['Wer raucht, wird beim Sport schneller müde.', true, 'Mit dem Rauch kommt weniger Sauerstoff ins Blut. Die Puste geht schneller aus.'],
  ['Nikotin beruhigt nur die Unruhe, die es selbst macht.', true, 'Ohne Nikotin wird man unruhig. Die nächste Vape nimmt diese Unruhe kurz weg. Ein Kreislauf.'],
];
// Angebots-Karten für das Nein-danke-Karussell: [Zeichen, Ort, Satz]
const ANGEBOTE = [
  ['🥤', 'Auf einer Feier', 'Probier mal, da ist was drin.'], ['💨', 'An der Bushaltestelle', 'Zieh mal, schmeckt nach Melone.'],
  ['🚬', 'Auf dem Schulweg', 'Willst du eine? Nur eine.'], ['🍺', 'Beim Grillfest', 'Ein Schluck Bier ist doch nichts.'],
  ['🍹', 'Am Geburtstag', 'Das schmeckt wie Limo, echt.'], ['💨', 'Hinter der Sporthalle', 'Alle haben schon mal gezogen, nur du nicht.'],
  ['🌙', 'Am Handy', 'Heute Abend bei mir. Bring was zu trinken mit.'], ['🎮', 'Beim Spieleabend', 'Wer verliert, muss einen Schluck trinken.'],
];
const THEMA = ['Hast du das Spiel gestern gesehen?', 'Kommst du mit zum Kuchen?', 'Welche Musik ist das?', 'Wann fährt dein Bus?'];
const NEIN_SAETZE = [['🙂', '„Nein danke.“'], ['🥤', '„Nein danke, ich hab schon eine Cola.“'], ['💪', '„Nein, ich muss morgen fit sein.“'], ['🤷', '„Nein, darauf hab ich keine Lust.“'], ['🙅', '„Nein, das ist nichts für mich.“'], ['🚶', 'Lächeln, Kopf schütteln, weitergehen.']];

// ---------------------------------------------------------------- Inhalte Kapitel 3
const LOOT = [['🧢', 'graue Mütze', 15, '#9aa3ad'], ['🧣', 'blauer Schal', 4, '#2f7fbf'], ['👑', 'goldene Krone', 1, '#e0a800']];
const SPIEL_TRICKS = [
  ['📅', 'Tägliche Belohnung', 'Wer einen Tag fehlt, verliert alles.'], ['⏳', 'Nur heute!', 'Das Angebot endet in 10 Minuten.'],
  ['💎', 'Spielgeld', 'Juwelen gibt es nur im 500er-Paket.'], ['♾️', 'Kein Ende', 'Immer neue Level und Aufgaben.'],
  ['👥', 'Das Team wartet', 'Wenn du gehst, verliert ihr.'], ['🎰', 'Fast gewonnen', 'Knapp daneben! Noch einmal?'],
  ['🔔', 'Komm zurück!', 'Nachricht: Deine Energie ist wieder voll!'], ['🏆', 'Rangliste', 'Du bist auf Platz 2. Nur noch ein bisschen!'],
];
const SPIEL_FAIR = [['⏱️', 'Spielzeit sichtbar', 'Das Spiel zeigt, wie lange du schon spielst.'], ['💾', 'Jederzeit speichern', 'Du kannst immer aufhören.'], ['💶', 'Preise in Euro', 'Du siehst, was es wirklich kostet.'], ['👀', 'Kein Zufall', 'Du siehst vor dem Kauf, was du bekommst.'], ['🔕', 'Ruhe in der Nacht', 'Keine Nachrichten nach 21 Uhr.'], ['🏁', 'Mit Ende', 'Das Spiel hat ein Ziel und ein Ende.']];
const SPIELPLAN = [['🗓️', 'Vorher festlegen', 'wie lange und bis wann'], ['⏰', 'Wecker stellen', 'an einem guten Punkt aufhören'], ['💶', 'Geld nur nach Absprache', 'immer in Euro umrechnen']];
// Ampel: [Situation, Lösung g/y/r]
const AMPEL = [
  ['Mateo spielt am Samstag zwei Stunden mit Freunden online. Danach geht er zum Training.', 'g'],
  ['Inès spielt oft länger als geplant. Die Hausaufgaben macht sie dann sehr spät.', 'y'],
  ['Jonas spielt jede Nacht heimlich bis 3 Uhr. In der Schule schläft er ein.', 'r'],
  ['Amira hat heimlich mit der Karte ihres Vaters 80 Euro für Lootboxen ausgegeben.', 'r'],
  ['Ben wird richtig wütend, wenn er das Spiel ausmachen soll.', 'y'],
  ['Elif stellt sich einen Wecker und hört nach einer Stunde auf.', 'g'],
];
const WARNZEICHEN = [['⏳', 'oft länger als geplant'], ['😠', 'ohne Spiel gereizt'], ['😴', 'Schlaf, Schule, Freunde leiden'], ['🤫', 'heimlich Geld ausgeben']];

// ---------------------------------------------------------------- Inhalte Kapitel 4
const DRAENGEL = ['Komm mit!', 'Alle machen mit!', 'Sei kein Spielverderber!'];
const PLAN3 = [['💬', 'Ein Satz', '„Wenn mir jemand etwas anbietet, dann sage ich …“'], ['🤝', 'Ein Partner', '„Wir halten zusammen. Wenn einer geht, geht der andere mit.“'], ['🚪', 'Ein Ausgang', 'Codewort mit der Familie, Bus-Zeit kennen, einfach gehen']];
const MEIN_SATZ = ['Nein danke.', 'Ohne mich.', 'Ich hab morgen Training.', 'Ich bleib bei Cola.', 'Das ist nichts für mich.', 'Ich muss gleich los.'];
const PARTNER_ZEICHEN = [['💬', '„Kommst du mit zum Bus?“'], ['👂', 'am Ohrläppchen ziehen'], ['📱', 'Nachricht mit 🍕'], ['👟', 'Schuh neu binden']];
const AUSGANG = [['🔑', 'Codewort mit der Familie'], ['🚌', 'Bus-Zeiten kennen'], ['🚗', 'Jemand holt mich ab'], ['🚶', 'Ich gehe einfach']];
// Szenen-Parcours: [Zeichen, Station, Satz von A]
const STATIONEN = [
  ['🌭', 'Im Garten bei einer Feier', 'Hier, ein Bier. Alle trinken eins.'],
  ['🛹', 'Im Skatepark', 'Spring über die Treppe. Ohne Helm, sonst zählt es nicht.'],
  ['🚏', 'An der Bushaltestelle', 'Zieh mal an meiner Vape. Nur einmal.'],
  ['🎡', 'Auf der Schueberfouer', 'Wir klettern über das Gitter hinter die Fahrgeschäfte. Kommst du?'],
];
const NOTRUF = [['📍', 'Wo?', 'Adresse, Ort'], ['❓', 'Was ist passiert?', 'kurz sagen'], ['👥', 'Wie viele?', 'Personen'], ['🙋', 'Wer ruft an?', 'dein Name'], ['⏸️', 'Warten!', 'auf Fragen, nicht auflegen']];
const JA_LISTE = [['⚽', 'Fußball'], ['🎬', 'Kino'], ['🍕', 'zusammen kochen'], ['🎮', 'spielen, mit Wecker'], ['🎵', 'Musik machen'], ['🚴', 'Radtour mit Helm'], ['🏊', 'Schwimmbad'], ['🎨', 'malen'], ['📸', 'Fotos machen'], ['🛹', 'Skatepark mit Helm'], ['🎲', 'Brettspiele'], ['🎤', 'Karaoke']];
const HILFE = [['🧑‍🏫', 'Klassenlehrerin oder Klassenlehrer', 'jeden Schultag'], ['🧡', 'SePAS in deiner Schule', 'Raum:'], ['📞', 'Kinder- und Jugendtelefon 116 111', 'kostenlos und anonym, auch wenn du schwer aufhören kannst'], ['💻', 'BEE SECURE Helpline 8002 1234', 'bei Problemen im Netz, kostenlos und anonym'], ['🚨', 'Notruf 112 · Polizei 113', 'wenn jemand verletzt ist oder nicht richtig wach wird']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const RIS_CSS = `
table.tab { width: 100%; border-collapse: collapse; flex: none; }
table.tab th { font: 700 8pt 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; }
table.tab th .e { display: block; font-size: 12pt; }
table.tab td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.3pt; }
table.tab td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.tab td.e { width: 8mm; font-size: 13pt; text-align: center; }
table.tab td.c { width: 13mm; text-align: center; } table.tab td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.tab td.z { width: 17mm; text-align: center; } table.tab td.z i { display: inline-block; width: 12mm; height: 7.5mm; border: 0.45mm solid var(--k); border-radius: 1.6mm; background: #fff; }
table.tab td.amp { width: 30mm; text-align: center; white-space: nowrap; }
table.tab td.amp i { display: inline-block; width: 6mm; height: 6mm; border-radius: 50%; margin: 0 .8mm; border: 0.5mm solid; }
table.tab td.gut i { display: inline-block; font-style: normal; font-size: 12pt; margin: 0 1mm; }
.bunt3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.bunt4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.bunt3 > div, .bunt4 > div { border-radius: 3.5mm; padding: 3mm; display: grid; gap: 1mm; color: #fff; align-content: start; }
.bunt3 .sn, .bunt4 .sn { font: 700 20pt/1 'Bricolage'; opacity: .85; } .bunt3 .e, .bunt4 .e { font-size: 16pt; }
.bunt3 b, .bunt4 b { font: 700 12pt 'Bricolage'; } .bunt3 .t, .bunt4 .t { font-size: 9.6pt; }
.mass2 { display: grid; grid-template-columns: auto 1fr 1fr 1fr; gap: 2mm 4mm; align-items: center; background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; flex: none; }
.mass2 .k { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; text-align: center; }
.mass2 b { font: 700 11.5pt 'Bricolage'; } .mass2 .e { font-size: 14pt; }
.mass2 .z { display: flex; align-items: center; gap: 2mm; justify-content: center; font-size: 10pt; color: var(--leise); }
.mass2 .z i { width: 16mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; background: #fff; display: inline-block; }
.kreis3 { display: flex; flex-wrap: wrap; gap: 2mm; flex: none; }
.kreis3 span { border: 0.4mm solid var(--km); border-radius: 99px; padding: 1.4mm 4mm; font-weight: 700; font-size: 11pt; }
.hilfe-leiste { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5mm 4mm; border: 0.45mm solid var(--k); border-radius: 3mm; padding: 2mm 3.5mm; font-size: 9.8pt; flex: none; }
.hilfe-leiste b { color: var(--k); font-family: 'Bricolage'; }
.hilfe-leiste span { display: inline-flex; gap: 1.2mm; align-items: center; font-weight: 700; }
.bild { flex: none; display: grid; place-items: center; }
.bild svg { width: 100%; height: auto; display: block; }
.becher { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.becher > div { border-radius: 3.5mm; padding: 2.5mm 3.5mm; display: grid; grid-template-columns: 22mm 1fr; gap: 3mm; align-items: center; }
.becher svg { width: 22mm; height: auto; }
.becher b { font: 700 12pt 'Bricolage'; }
.punkte { display: flex; gap: 1.6mm; margin-top: 1mm; } .punkte span { width: 7mm; height: 7mm; border: 0.45mm solid var(--k); border-radius: 50%; display: grid; place-items: center; font: 700 9.5pt 'Bricolage'; color: var(--k); background: #fff; }
.loot { display: grid; grid-template-columns: repeat(20, 1fr); gap: 1mm; flex: none; }
.loot span { height: 11mm; border-radius: 1.5mm; display: grid; place-items: center; font-size: 10pt; }
.strich { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.strich > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm 3mm; display: grid; grid-template-columns: auto 1fr; gap: 1mm 2mm; align-items: center; }
.strich .e { font-size: 16pt; grid-row: span 2; } .strich b { font: 700 10.5pt 'Bricolage'; } .strich small { font-size: 8.5pt; color: var(--leise); }
.strich i { grid-column: 1 / -1; height: 10mm; border-bottom: 0.3mm solid var(--linie); }
.tagleiste { display: grid; grid-template-columns: repeat(10, 1fr); flex: none; border: 0.45mm solid var(--k); border-radius: 2mm; overflow: hidden; }
.tagleiste span { height: 9mm; border-right: 0.3mm solid var(--km); position: relative; }
.tagleiste span:last-child { border-right: 0; }
.tagleiste span b { position: absolute; bottom: -4.6mm; left: -2mm; font: 700 7.5pt 'Bricolage'; color: var(--leise); }
.rechnen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.rechnen > span { background: var(--kz); border-radius: 3mm; padding: 2mm 3mm; display: flex; align-items: center; gap: 2mm; font-weight: 700; font-size: 10pt; }
.rechnen i { width: 14mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 1.8mm; background: #fff; display: inline-block; flex: none; }
.zeichen-wahl { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; flex: none; }
.zeichen-wahl > span { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm; display: grid; grid-template-columns: auto 1fr auto; gap: 1.5mm; align-items: center; font-size: 9.6pt; font-weight: 700; }
.zeichen-wahl .e { font-size: 13pt; } .zeichen-wahl i { width: 4.8mm; height: 4.8mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
.planzeile { display: grid; grid-template-columns: 30mm 1fr; gap: 3mm; align-items: center; background: var(--kz); border-radius: 3mm; padding: 2mm 3mm; flex: none; }
.planzeile > b { font: 700 11pt 'Bricolage'; color: var(--k); display: flex; gap: 1.5mm; align-items: center; }
.planzeile .kreis3 span { background: #fff; font-size: 10pt; padding: 1mm 3mm; }
.notruf { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.notruf > div { border-radius: 3mm; padding: 2mm; display: grid; justify-items: center; text-align: center; gap: .5mm; background: #fbe3ea; font-size: 8.8pt; }
.notruf .e { font-size: 15pt; } .notruf b { font: 700 10.5pt 'Bricolage'; color: #b23157; }
.notruf i { width: 5mm; height: 5mm; border: 0.45mm solid #b23157; border-radius: 1.2mm; margin-top: .5mm; }
.hilfeseite { display: grid; gap: 2.5mm; flex: none; }
.hilfeseite > div { display: grid; grid-template-columns: 14mm 1fr; gap: 3mm; align-items: center; border: 0.5mm solid var(--km); border-radius: 4mm; padding: 3mm 4mm; }
.hilfeseite .e { font-size: 24pt; text-align: center; } .hilfeseite b { font: 700 14pt 'Bricolage'; color: var(--k); display: block; } .hilfeseite span.t { font-size: 10.5pt; color: var(--leise); }
.hilfeseite .l { display: inline-block; width: 40mm; border-bottom: 0.3mm solid var(--linie); height: 5mm; vertical-align: bottom; }
.nie { background: var(--k); color: #fff; border-radius: 5mm; padding: 6mm; text-align: center; font: 700 22pt/1.2 'Bricolage'; flex: none; }
.nie span { display: block; font: 400 12pt 'Atkinson'; opacity: .9; margin-top: 2mm; }
.d-kapitel span { white-space: normal; font-size: 8.6pt; line-height: 1.1; }
.merk { background: var(--k); color: #fff; border-radius: 3.5mm; padding: 2.5mm 4mm; font: 700 13pt 'Bricolage'; text-align: center; flex: none; }
.feder { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.feder > span { background: var(--kz); border-radius: 3mm; padding: 2mm 3mm; display: flex; align-items: center; gap: 2mm; font-weight: 700; font-size: 10pt; color: var(--k); }
.feder i { width: 14mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 1.8mm; background: #fff; display: inline-block; }
`;

// ---------------------------------------------------------------- Grafiken
// Risiko-Waage: links Gefahr, rechts Gewinn
function waageSvg(gross = false) {
  const t = gross ? 1.35 : 1;
  return `<svg viewBox="0 0 220 104">
    <path d="M110 18 V92 M84 96 H136" stroke="#1f2b4d" stroke-width="3" stroke-linecap="round"/>
    <circle cx="110" cy="16" r="5" fill="#1f2b4d"/>
    <path d="M30 26 L190 26" stroke="#1f2b4d" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M30 26 L12 60 M30 26 L48 60 M190 26 L172 60 M190 26 L208 60" stroke="#5b6474" stroke-width="1"/>
    <path d="M6 60 Q30 76 54 60 Z" fill="#fbe3ea" stroke="#d4446c" stroke-width="1.4"/>
    <path d="M166 60 Q190 76 214 60 Z" fill="#dcf2ec" stroke="#0e8a73" stroke-width="1.4"/>
    <text x="30" y="88" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${9 * t}" fill="#d4446c">⚠️ Gefahr</text>
    <text x="190" y="88" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${9 * t}" fill="#0e8a73">🌱 Gewinn</text>
  </svg>`;
}
// Nikotin-Kreislauf: vier Stationen im Kreis
function kreislaufSvg() {
  const S = [['💨', 'Vape oder Zigarette', 0], ['😌', 'kurz ruhig', 90], ['📉', 'Nikotin sinkt', 180], ['😣', 'unruhig, gereizt', 270]];
  const c = [130, 70], r = 44;
  let s = '<svg viewBox="0 0 260 140">';
  s += `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="none" stroke="#a6dfd1" stroke-width="2.2" stroke-dasharray="5 4"/>`;
  for (const a of [45, 135, 225, 315]) { const rad = (a * Math.PI) / 180, x = c[0] + r * Math.sin(rad), y = c[1] - r * Math.cos(rad), d = rad + Math.PI / 2; s += `<path d="M${x - 4 * Math.cos(d - 0.5)} ${y - 4 * Math.sin(d - 0.5)} L${x} ${y} L${x - 4 * Math.cos(d + 0.5)} ${y - 4 * Math.sin(d + 0.5)}" transform="rotate(0)" stroke="#0e8a73" stroke-width="2" fill="none" stroke-linecap="round"/>`; }
  S.forEach(([e, t, a]) => { const rad = (a * Math.PI) / 180, x = c[0] + r * Math.sin(rad), y = c[1] - r * Math.cos(rad); const tx = a === 90 ? x + 14 : a === 270 ? x - 14 : x; const anchor = a === 90 ? 'start' : a === 270 ? 'end' : 'middle'; const ty = a === 0 ? y - 2 : a === 180 ? y + 14 : y + 4; s += `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#0e8a73" stroke-width="1.4"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="12" font-family="Noto Color Emoji">${e}</text><text x="${tx}" y="${a === 0 ? y - 15 : ty}" text-anchor="${anchor}" font-family="Bricolage" font-weight="700" font-size="9" fill="#0b6b59">${t}</text>`; });
  s += `<text x="${c[0]}" y="${c[1] + 4}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="9" fill="#1f2b4d">Kreislauf</text>`;
  return s + '</svg>';
}
// Becher: schlicht oder bunt
function becherSvg(bunt) {
  const korpus = 'M8 10 H52 L46 72 Q45 78 39 78 H21 Q15 78 14 72 Z';
  if (!bunt) return `<svg viewBox="0 0 60 82"><path d="${korpus}" fill="#fff" stroke="#1b2233" stroke-width="1.6"/><text x="30" y="48" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="16" fill="#5b6474">A</text></svg>`;
  return `<svg viewBox="0 0 60 82"><defs><linearGradient id="bb" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ffc15a"/><stop offset=".5" stop-color="#ff8fb0"/><stop offset="1" stop-color="#a99cff"/></linearGradient></defs><path d="${korpus}" fill="url(#bb)" stroke="#1b2233" stroke-width="1.6"/><rect x="14" y="30" width="32" height="22" rx="3" fill="#fff" opacity=".9"/><text x="30" y="40" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="7" fill="#d4446c">NEU!</text><text x="30" y="48" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="5.6" fill="#5a4fcf">Tropical Kick</text><text x="30" y="22" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="16" fill="#fff">B</text></svg>`;
}
// Fünf-Finger-Atem: Hand mit Weg hoch (ein) und runter (aus)
function handAtemSvg() {
  const finger = [[16, 40, 15, 48], [33, 20, 15, 66], [50, 12, 15, 72], [67, 22, 15, 62]];
  let s = '<svg viewBox="0 0 118 124">';
  s += finger.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="#fdf0d8" stroke="#e08a0b" stroke-width="1.3"/>`).join('');
  s += `<rect x="84" y="60" width="15" height="42" rx="7.5" transform="rotate(40 91 81)" fill="#fdf0d8" stroke="#e08a0b" stroke-width="1.3"/>`;
  s += `<rect x="16" y="62" width="66" height="54" rx="16" fill="#fdf0d8" stroke="#e08a0b" stroke-width="1.3"/>`;
  s += `<rect x="17" y="60" width="13" height="5" fill="#fdf0d8"/><rect x="34" y="60" width="13" height="5" fill="#fdf0d8"/><rect x="51" y="60" width="13" height="5" fill="#fdf0d8"/><rect x="68" y="60" width="13" height="5" fill="#fdf0d8"/>`;
  s += `<path d="M14 92 L14 40 Q23 30 32 40 L32 20 Q40 8 48 20 L49 12 Q57 2 65 12 L66 22 Q74 12 82 22 L82 62 L104 58" fill="none" stroke="#a35f00" stroke-width="1.6" stroke-dasharray="3 2" stroke-linecap="round"/>`;
  s += `<text x="49" y="96" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="8" fill="#a35f00">hoch: ein</text><text x="49" y="106" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="8" fill="#a35f00">runter: aus</text>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------- kleine Bausteine
const hilfeLeiste = (netz = false) => `<div class="hilfe-leiste"><b>Hilfe:</b><span><span class="e">🧑‍🏫</span>Klassenlehrer/in</span><span><span class="e">🧡</span>SePAS</span><span><span class="e">📞</span>116 111</span>${netz ? '<span><span class="e">💻</span>BEE SECURE 8002 1234</span>' : ''}<span><span class="e">🚨</span>Notruf 112</span></div>`;
const kreisEin = (l) => `<div class="kreis3">${l.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
const bunt = (l, farben, n = 3) => `<div class="bunt${n}">${l.map(([e, t, b], i) => `<div style="background:${farben[i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b>${b ? `<span class="t">${esc(b)}</span>` : ''}</div>`).join('')}</div>`;
const merk = (t) => `<div class="merk">${t}</div>`;
const FARB3 = ['#d4446c', '#e08a0b', '#0e8a73'];
const FARB4 = ['#2f7fbf', '#5a4fcf', '#e08a0b', '#0e8a73'];

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Risiken einschätzen, Fakten kennen, Spiele durchschauen und mit Plan Nein sagen', [['g:u-yusuf', 80], ['a:u-finn', 70], ['n:u-ines', 80], ['g:u-lio', 60], ['a:u-lea', 80], ['d:u-noah', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Mut ist gut. Aber nicht jede Mutprobe ist mutig. Manche Risiken lassen dich wachsen, andere können dir schaden. In diesem Kapitel stellst du dich auf eine Risiko-Linie, testest in einem Wurf-Experiment, ob Zuschauer dich verändern, und wiegst Mutproben auf der Risiko-Waage. Zum Schluss findest du deinen Satz zum Aussteigen.', [
    ['1.1', 'Die Risiko-Linie', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['1.2', 'Das Wurf-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.3', 'Die Risiko-Waage', meta(['uhr', '30 Min'], ['gruppe', 'zu viert'])],
    ['1.4', 'Füße am Boden, Satz bereit', meta(['uhr', '10 Min'], ['klasse', 'Klasse'])],
  ], 'Lohnt sich das Risiko?', 'd:k1-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Die Risiko-Linie', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Ein Risiko heißt: Etwas kann schiefgehen. Aber Risiko ist nicht gleich Risiko. Stellt euch auf und findet es heraus.</p>
    ${aktion('raum', 'So geht es', ['Quer durch den Raum liegt eine Linie. An einem Ende steht 🟢 <b>kleines Risiko</b>, am anderen 🔴 <b>großes Risiko</b>.', 'Eure Lehrerin oder euer Lehrer liest eine Idee vor. Stell dich auf die Linie: Wie groß ist das Risiko?', 'Dann die zweite Frage: Ist es ein gutes Risiko? Dann streck die Arme hoch 🌱. Ist es ein unnötiges Risiko? Dann geh in die Hocke ⚠️.', 'Kreuz danach in der Tabelle an, wo du warst.'])}
    <table class="tab"><thead><tr><th></th><th></th><th></th><th><span class="e">🟢</span>klein</th><th><span class="e">🟡</span>mittel</th><th><span class="e">🔴</span>groß</th><th><span class="e">🌱</span>gut</th><th><span class="e">⚠️</span>unnötig</th></tr></thead><tbody>
      ${LINIE.map(([e, t], i) => `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td>${esc(t)}</td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Ein <b>gutes Risiko</b> lässt dich wachsen, auch wenn es mal schiefgeht: Du wirst mutiger und lernst etwas. Ein <b>unnötiges Risiko</b> kann dir schaden, und du gewinnst fast nichts. Darum: Mutig sein heißt nicht, alles zu machen.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('d:k4-mut', 34), 'Vor der Klasse reden ist ein Risiko. Aber ein gutes!', 16)}
      ${sprecher(peep('g:k3-kopf', 38), 'Und auf dünnes Eis gehen? Das bringt mir gar nichts.', 18)}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Das Wurf-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Ein Spiel mit Papierkugeln. Je weiter hinten du stehst, desto mehr Punkte gibt es. Aber desto schwerer triffst du. Wählst du anders, wenn andere zuschauen?</p>
    ${vorhersage('Mit Zuschauern wähle ich …', ['eine Linie weiter vorn', 'dieselbe Linie', 'eine Linie weiter hinten'])}
    ${aktion('gruppe', 'So geht es (Gruppen zu viert oder fünft)', ['Vor dem Korb liegen vier Linien. Ein Treffer von Linie 1 bringt 1 Punkt, von Linie 4 bringt er 4 Punkte.', '<b>Runde 1: allein.</b> Die anderen drehen sich um. Du wählst still eine Linie und wirfst drei Kugeln. Trag Linie und Treffer ein.', '<b>Runde 2: mit Zuschauern.</b> Jetzt schauen alle zu und rufen: „Weiter hinten! Trau dich!“ Du wählst wieder eine Linie. Drei Würfe.', 'Die Nächste oder der Nächste ist dran. Am Ende zählt ihr: Wer ist mit Zuschauern weiter nach hinten gegangen?'])}
    <div class="mass2">
      <span></span><span class="k">meine Linie (1–4)</span><span class="k">Treffer (von 3)</span><span class="k">Punkte</span>
      <span><span class="e">🧍</span> <b>allein</b></span><span class="z"><i></i></span><span class="z"><i></i></span><span class="z"><i></i></span>
      <span><span class="e">👥</span> <b>mit Zuschauern</b></span><span class="z"><i></i></span><span class="z"><i></i></span><span class="z"><i></i></span>
    </div>
    <div class="ankreuzen">${feld('In der Klasse sind mit Zuschauern weiter nach hinten gegangen:', 'von', 14)}${feld('', 'Personen', 14)}</div>
    ${wissen('Forscher ließen Jugendliche und Erwachsene ein Auto-Spiel am Computer spielen (Gardner und Steinberg, 2005). Wenn Freunde zuschauten, gingen Jugendliche viel mehr Risiken ein. Bei Erwachsenen war das kaum so. In deinem Alter reagiert das Gehirn stark auf Anerkennung. Darum frag dich: <b>Würde ich das auch allein machen?</b>')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('g:k3-gruppe', 46), 'Weiter hinten! Trau dich!', 22)}</div>
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Die Risiko-Waage', meta(['uhr', '30 Min'], ['gruppe', 'zu viert']))}
    <p class="lead">Vor einer Mutprobe hilft eine Waage im Kopf. Drei Fragen, ein paar Sekunden.</p>
    ${bunt(WAAGE_FRAGEN, FARB3)}
    <div class="zwei" style="grid-template-columns:1fr 62mm;align-items:center">
      ${aktion('karten', 'So geht es', ['Jede Gruppe hat eine Waage aus Papier und zehn kleine Steine (zum Beispiel Radiergummis).', 'Zieht eine Mutprobe-Karte. Wie schlimm kann es werden? Legt 0 bis 5 Steine auf <b>Gefahr</b>.', 'Was gewinnt ihr wirklich? Legt 0 bis 5 Steine auf <b>Gewinn</b>.', 'Lohnt es sich? Zeigt der Klasse eure Waage und den Daumen. Dann die nächste Karte.'])}
      <div class="bild">${waageSvg()}</div>
    </div>
    <table class="tab"><thead><tr><th></th><th></th><th style="text-align:left">Mutprobe</th><th><span class="e">⚠️</span>Gefahr 0–5</th><th><span class="e">🌱</span>Gewinn 0–5</th><th><span class="e">⚖️</span>lohnt sich?</th></tr></thead><tbody>
      ${MUTPROBEN.map(([e, o, t], i) => `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td><b>${o}:</b> ${esc(t)}</td><td class="z"><i></i></td><td class="z"><i></i></td><td class="amp gut"><i>👍</i><i>👎</i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Bei einer Mutprobe ist die Gefahr oft groß und der Gewinn klein: ein Video, ein Spruch, ein paar Sekunden Applaus. Wenn etwas passiert, kann man es oft nicht wieder gutmachen. Zwei Mutproben auf den Karten sind aber gute Risiken. Habt ihr sie gefunden?')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Füße am Boden, Satz bereit', meta(['uhr', '10 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Wenn alle drängen, klopft das Herz, und der Kopf wird leer. Mit festen Füßen und einem fertigen Satz steigst du sicher aus.</p>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Alle stehen im Kreis. Eure Lehrerin oder euer Lehrer ruft wie eine Gruppe: „Mach schon! Trau dich!“', 'Spür nach: Wie schnell klopft dein Herz? Wo spürst du die Aufregung?', 'Drück die Füße fest in den Boden. Atme langsam aus, länger als du einatmest. Dreimal.', 'Jetzt sagen alle zusammen, ruhig und fest: „Ohne mich.“ Dann sagt jede Person ihren eigenen Satz.'])}
      ${peep('h:k3-kopf', 52)}
    </div>
    ${ankreuzen('Nach dem Atmen fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Mein Satz zum Aussteigen. Kreuz einen oder zwei an.')}
    ${tickliste(AUSSTIEG, 2)}
    ${teil('!', 'Kreis die drei Fragen der Risiko-Waage ein.')}
    ${kreisEin(['Was kann passieren?', 'Was denken die anderen?', 'Wie schlimm wäre das?', 'Wer filmt?', 'Lohnt es sich?', 'Wie sehe ich aus?'])}
    ${regel('Aussteigen ist nicht feige. Es ist deine Entscheidung.')}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich kann ein gutes von einem unnötigen Risiko unterscheiden.', 'Ich kenne die drei Fragen der Risiko-Waage.', 'Ich habe einen Satz, mit dem ich aussteige.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Zigaretten, Vapes und Alkohol begegnen dir auf Feiern, im Netz und vielleicht auf dem Schulhof. Hier gibt es Fakten ohne Panik. Ihr findet geheim heraus, was eure Klasse wirklich denkt, testet in einem Becher-Experiment die Tricks der Werbung und übt im Karussell: Nein danke reicht.', [
    ['2.1', 'Augen zu: Was denkt die Klasse?', meta(['uhr', '15 Min'], ['klasse', 'Klasse'])],
    ['2.2', 'Das Becher-Experiment', meta(['uhr', '25 Min'], ['klasse', 'Klasse'])],
    ['2.3', 'Mythos oder Fakt? Der Lauf', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['2.4', 'Das Nein-danke-Karussell', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
  ], 'Was steckt wirklich drin?', 'h:k1-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Augen zu: Was denkt die Klasse?', meta(['uhr', '15 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Viele glauben: Fast alle in meinem Alter rauchen, vapen oder trinken. Und alle finden das gut. Stimmt das? Ihr findet es geheim heraus. Niemand sieht, was du zeigst.</p>
    <div class="ankreuzen">${feld('Heute sind wir in der Klasse:', 'Personen', 14)}</div>
    <table class="tab"><thead><tr><th></th><th></th><th>Deine Vorhersage:<br>wie viele zeigen Ja?</th><th>Ergebnis:<br>so viele zeigen Ja</th></tr></thead><tbody>
      ${UMFRAGE.map((t, i) => `<tr><td class="n">${i + 1}</td><td>„${esc(t)}“</td><td class="z"><i style="border-color:#a35f00;background:#fdf0d8"></i></td><td class="z"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${aktion('klasse', 'So geht es', ['Trag zuerst deine Vorhersage ein: Wie viele zeigen bei jedem Satz Ja?', 'Alle legen den Kopf auf die Arme und schließen die Augen.', 'Eure Lehrerin oder euer Lehrer liest einen Satz vor. Ja: Daumen hoch. Nein: Daumen runter. Nur sie oder er zählt.', 'Augen auf. Ihr hört das Ergebnis und tragt es ein. Wo lagt ihr daneben?'])}
    ${wissen('Die meisten Jugendlichen in eurem Alter rauchen nicht, vapen nicht und trinken keinen Alkohol. Viele schätzen das viel zu hoch. Wer glaubt, dass „alle“ es machen, spürt mehr Druck. Wer die Wahrheit kennt, spürt weniger. <b>Wer Nein sagt, ist in guter Gesellschaft.</b>')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('n:k2-fluester', 36), 'Ich dachte, alle anderen finden das gut.', 18)}</div>
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Das Becher-Experiment', meta(['uhr', '25 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Zwei Becher, zwei Schlucke. Welcher schmeckt dir besser? Ein Test für deine Zunge und für deinen Kopf.</p>
    ${vorhersage('Bekommt der bunte Becher B mehr Punkte?', ['ja, mehr', 'gleich viel', 'nein, weniger'])}
    ${aktion('stern', 'So geht es', ['Jede Person bekommt zwei kleine Becher: A ist weiß, B ist bunt und hat ein Etikett.', 'Probier einen Schluck aus A. Gib Punkte: Wie gut schmeckt es? 1 bis 5. Dann trink einen Schluck Wasser.', 'Probier einen Schluck aus B. Gib wieder Punkte.', 'Eure Lehrerin oder euer Lehrer zählt: Welcher Becher hat mehr Punkte? Dann verrät sie oder er, was drin war.'])}
    <div class="becher">
      <div style="background:#f3f5f8">${becherSvg(false)}<div><b>Becher A</b><div class="punkte">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div></div></div>
      <div style="background:var(--kz)">${becherSvg(true)}<div><b>Becher B</b><div class="punkte">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div></div></div>
    </div>
    ${ankreuzen('In der Klasse hatte mehr Punkte:', ['Becher A', 'Becher B', 'gleich'])}
    ${teil('!', 'Vier Tricks der Hersteller. Kreis ein, welchen Trick Becher B benutzt hat.')}
    ${bunt(TRICKS_WERBUNG, FARB4, 4)}
    ${wissen('In einem Versuch schmeckte Erwachsenen dasselbe Getränk besser, wenn ein höherer Preis darauf stand (Plassmann und andere, 2008). Verpackung und Werbung verändern, wie wir etwas erleben. Darum sind Vapes bunt und süß, und Alkohol wird mit Party und Sommer gezeigt. <b>Frag dich: Wer verdient daran?</b>')}
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Mythos oder Fakt? Der Lauf', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">An einer Wand hängt „Mythos 🧚“, an der anderen „Fakt ✅“. Eure Lehrerin oder euer Lehrer liest vor. Lauf zu der Seite, die du glaubst. Dann kommt die Lösung.</p>
    <table class="tab"><thead><tr><th></th><th style="text-align:left">Aussage</th><th><span class="e">🧚</span>Mythos</th><th><span class="e">✅</span>Fakt</th><th><span class="e">🎯</span>richtig?</th></tr></thead><tbody>
      ${MYTHEN.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i style="border-radius:50%"></i></td></tr>`).join('')}
    </tbody></table>
    <div class="ankreuzen">${feld('So viele hatte ich richtig:', 'von 8', 14)}</div>
    <div class="zwei" style="grid-template-columns:1fr 92mm;align-items:center">
      ${wissen('<b>Vape heißt fast immer: Nikotin.</b> Nikotin macht schnell abhängig, auch aus der Vape. Beim Rauchen spüren manche Jugendliche schon nach wenigen Wochen ein starkes Verlangen (DiFranza und andere, 2000). Dann beginnt ein Kreislauf: <b>Nikotin beruhigt nur die Unruhe, die es selbst macht.</b>')}
      <div class="bild">${kreislaufSvg()}</div>
    </div>
    ${regel('Hier geht es um Fakten, nicht um dich. Niemand muss erzählen, was er selbst oder seine Familie macht.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('n:k2-detektiv', 44), 'Das Wasser in der Shisha filtert die Stoffe gar nicht raus?', 20)}</div>
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Das Nein-danke-Karussell', meta(['uhr', '25 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Du musst nichts erklären. <b>Nein danke reicht.</b> Dann redest du über etwas anderes.</p>
    ${bunt([['🙂', '„Nein danke.“', 'kurz und freundlich'], ['🔄', 'Thema wechseln', '„Hast du das Spiel gestern gesehen?“'], ['🔁', 'Wenn nötig: wiederholen', '„Nein danke.“ Oder gehen.']], ['#0e8a73', '#5a4fcf', '#e08a0b'])}
    ${aktion('raum', 'So geht das Karussell', ['Zwei Kreise, immer zwei stehen sich gegenüber. Außen zieht eine Angebots-Karte und liest nur den Satz vor.', 'Innen sagt „Nein danke“ und wechselt das Thema. Außen darf einmal „Ach komm!“ sagen. Innen bleibt beim Nein.', 'Außen geht einen Platz weiter. Nach vier Runden tauscht ihr die Kreise.'])}
    ${teil('!', 'Mein Nein-Satz. Kreuz einen oder zwei an.')}
    ${tickliste(NEIN_SAETZE, 3)}
    ${aktion('herz', 'Zum Schluss: die Papier-Feder', ['Halt einen Papierstreifen vor den Mund. Atme so langsam aus, dass er sanft flattert, nicht wild.', `Dreimal. Dein Partner zählt die Sekunden. Mein bestes Mal: ${feld('', 'Sekunden', 14)}`])}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich weiß, dass in den meisten Vapes Nikotin ist.', 'Ich erkenne Tricks, mit denen Hersteller junge Kunden locken.', 'Ich kann „Nein danke“ sagen und das Thema wechseln.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Spielen macht Spaß. Aber viele Spiele sind so gebaut, dass du immer weiterspielst und Geld ausgibst. In diesem Kapitel spielt ihr ein Lootbox-Spiel mit Papierkarten, werdet selbst zur Spielefirma und baut Tricks ein. Dann macht ihr das Spiel fair, übt das Aufhören mit dem Wecker und lernt Warnzeichen kennen.', [
    ['3.1', 'Das Lootbox-Spiel', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['3.2', 'Wir sind eine Spielefirma', meta(['uhr', '30 Min'], ['gruppe', 'zu viert'])],
    ['3.3', 'Der Wecker und mein Spiel-Plan', meta(['uhr', '20 Min'], ['paar', 'zu zweit'], ['allein', 'allein'])],
    ['3.4', 'Die Warnzeichen-Ampel', meta(['uhr', '15 Min'], ['klasse', 'Klasse'])],
  ], 'Wer bestimmt, wie lange ich spiele: ich oder das Spiel?', 'n:k4-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Das Lootbox-Spiel', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">In einem Beutel liegen 20 Karten. Nur eine davon ist die goldene Krone. Jeder Zug kostet Juwelen. Wie viele Züge brauchst du?</p>
    <div class="loot">${LOOT.flatMap(([e, , n, f]) => Array(n).fill(`<span style="background:${f}33;border:0.4mm solid ${f}">${e}</span>`)).join('')}</div>
    ${vorhersage('Die goldene Krone bekomme ich …', ['mit meinen 10 Juwelen', 'erst später', 'gar nicht'])}
    ${aktion('wuerfel', 'So geht es (Gruppen zu viert)', ['Jede Person hat 10 Juwelen (Büroklammern). Ein Zug kostet 2 Juwelen.', 'Reihum: 2 Juwelen in die Bank legen, ohne Hinschauen eine Karte ziehen, allen zeigen.', 'Die Karte kommt zurück in den Beutel. Gut mischen. Mach einen Strich bei deiner Karte.', 'Du darfst jederzeit aufhören. Wenn eure Lehrerin oder euer Lehrer „Angebot!“ ruft, gilt kurz: 3 Züge für 5 Juwelen.'])}
    <div class="strich">${LOOT.map(([e, t, n]) => `<div><span class="e">${e}</span><b>${t}</b><small>${n} von 20 Karten</small><i></i></div>`).join('')}</div>
    <div class="ankreuzen">${feld('Ich habe ausgegeben:', 'Juwelen', 14)}${feld('1 Juwel = 1 Euro, also:', 'Euro', 14)}</div>
    ${ankreuzen('Nach einem blauen Schal (fast!) wollte ich:', ['unbedingt weiter', 'ein bisschen weiter', 'aufhören'])}
    ${wissen('<b>Lootbox heißt: Geld rein, Zufall raus.</b> Jeder Zug ist neuer Zufall. Der Beutel merkt sich deine Nieten nicht. Ein „Fast-Gewinn“ macht trotzdem Lust auf mehr. Forscher fanden: Wer viel Geld für Lootboxen ausgibt, hat öfter auch Probleme mit Glücksspiel (Zendle und Cairns, 2018).')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('n:k3-tippen', 46), 'Fast! Beim nächsten Mal klappt es bestimmt. Oder?', 22)}</div>
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Wir sind eine Spielefirma', meta(['uhr', '30 Min'], ['gruppe', 'zu viert']))}
    <p class="lead">Heute seid ihr auf der anderen Seite. Eure Firma will, dass die Spieler nie aufhören und viel kaufen. Welche Tricks baut ihr ein?</p>
    ${aktion('karten', 'So geht es', ['Zieht vier Trick-Karten. Erfindet einen Namen für euer Spiel und malt den Startbildschirm auf ein Blatt.', 'Stellt euer Spiel der Klasse in einer Minute vor. Bei jedem Trick ruft die Klasse laut: „Trick!“', '<b>Umbau:</b> Tauscht zwei Trick-Karten gegen zwei Fair-Karten. Was ändert sich für die Spieler?', 'Stellt euer faires Spiel in einem Satz vor.'])}
    ${teil(1, 'Diese Tricks hat unser Spiel. Kreuz an.')}
    <div class="kraster">${SPIEL_TRICKS.map(([e, w, s2]) => `<div><span class="e">${e}</span><span>${esc(w)}<small>${esc(s2)}</small></span><i></i></div>`).join('')}</div>
    ${teil(2, 'Diese Fair-Karten haben wir beim Umbau genommen. Kreuz an.')}
    <div class="kraster" style="grid-template-columns:repeat(3,minmax(0,1fr))">${SPIEL_FAIR.map(([e, w, s2]) => `<div><span class="e">${e}</span><span>${esc(w)}<small>${esc(s2)}</small></span><i></i></div>`).join('')}</div>
    ${wissen('<b>Nicht du bist schwach. Das Spiel ist so gebaut.</b> Wer Tricks einmal selbst gebaut hat, erkennt sie leichter. Das hat man mit einem Spiel über Falschnachrichten gezeigt (Roozenbeek und van der Linden, 2019). Faire Spiele lassen dich selbst entscheiden.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end;gap:12mm">${sprecher(peep('a:k3-handy', 44), 'Nur noch 10 Minuten? Dann kaufe ich schnell!', 20)}${sprecher(peep('n:k4-stopp', 50), 'Stopp. Das ist ein Trick.', 24)}</div>
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Der Wecker und mein Spiel-Plan', meta(['uhr', '20 Min'], ['paar', 'zu zweit'], ['allein', 'allein']))}
    <p class="lead">Aufhören ist am schwersten, wenn es gerade spannend ist. Darum übt ihr es: mit einem echten Spiel und einem Wecker.</p>
    ${aktion('uhr', 'Das Wecker-Spiel (zu zweit)', ['Spielt Schere, Stein, Papier. Wer zuerst drei Mal gewinnt, gewinnt die Runde. Dann sofort die nächste Runde.', 'Nach drei Minuten klingelt der Wecker. Regel: Die Runde zu Ende spielen, dann Hände auf den Tisch.', 'Wer hat es geschafft, an einem guten Punkt aufzuhören?'])}
    ${ankreuzen('Ich habe nach der Runde aufgehört:', ['sofort', 'fast', 'nein, ich wollte weiter'])}
    ${teil('!', 'Erst planen, dann spielen: drei Schritte.')}
    ${bunt(SPIELPLAN, ['#5a4fcf', '#e08a0b', '#0e8a73'])}
    ${teil(1, 'Wann spielst du meistens? Mal die Stunden an.')}
    <div class="tagleiste" style="margin-bottom:4mm">${[13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((h) => `<span><b>${h}</b></span>`).join('')}</div>
    ${teil(2, 'Mein Plan für einen Schultag')}
    <div class="ankreuzen">${feld('Ich spiele höchstens', 'Minuten', 14)}${feld('bis spätestens', 'Uhr', 14)}</div>
    ${tickliste([['⏰', 'Ich stelle einen Wecker.'], ['🔕', 'Ich schalte Nachrichten vom Spiel aus.'], ['🤝', 'Geld nur nach Absprache.'], ['🌙', 'Eine Stunde vor dem Schlafen: aus.']], 2)}
    ${teil(3, 'Rechne in Euro um: 100 Juwelen = 1 Euro.')}
    <div class="rechnen"><span>600 Juwelen = <i></i> €</span><span>3.000 Juwelen = <i></i> €</span><span>20 Juwelen am Tag, 30 Tage = <i></i> €</span></div>
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Die Warnzeichen-Ampel', meta(['uhr', '15 Min'], ['klasse', 'Klasse']))}
    <p class="lead">Viel spielen ist nicht automatisch schlimm. Wichtig ist: Hast du das Spiel im Griff, oder hat das Spiel dich im Griff? Alle stehen. Zeig bei jeder Situation mit dem Körper: 🟢 Daumen hoch: okay. 🟡 Hand waagrecht: Achtung. 🔴 Arme kreuzen: Warnzeichen. Dann kreis die Farbe ein.</p>
    <table class="tab"><tbody>
      ${AMPEL.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="amp"><i style="border-color:#0e8a73;background:#dcf2ec"></i><i style="border-color:#e0a800;background:#fdf0d8"></i><i style="border-color:#d4446c;background:#fbe3ea"></i></td></tr>`).join('')}
    </tbody></table>
    <div class="ideen"><span class="lab">Warnzeichen</span>${WARNZEICHEN.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="zwei" style="grid-template-columns:1fr 30mm;align-items:center">
      ${aktion('herz', 'Der Fünf-Finger-Atem', ['Leg eine Hand vor dich, die Finger gespreizt. Fahr mit dem Zeigefinger der anderen Hand die Finger entlang.', 'Finger hoch: einatmen. Finger runter: ausatmen. Fünf Finger, fünf ruhige Atemzüge.'])}
      <div class="bild">${handAtemSvg()}</div>
    </div>
    ${regel('Warnzeichen bei dir? Rede mit jemandem, dem du vertraust. Es ist nicht deine Schuld.')}
    <div style="flex:1"></div>
    ${hilfeLeiste(true)}
    ${check(['Ich weiß: Lootbox heißt Geld rein, Zufall raus.', 'Ich erkenne Tricks, die mich im Spiel halten sollen.', 'Ich habe einen Spiel-Plan und kenne Warnzeichen.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Du willst dazugehören. Das ist ganz normal. Aber dazugehören heißt nicht: alles mitmachen. In diesem Kapitel testet ihr, wie viel leichter Nein mit einem Partner ist. Ihr baut einen Plan aus drei Teilen und probiert ihn im Szenen-Parcours aus. Und ihr übt, wie man im Notfall die 112 anruft.', [
    ['4.1', 'Allein oder mit Partner?', meta(['uhr', '20 Min'], ['gruppe', 'zu fünft'])],
    ['4.2', 'Die Plan-Werkstatt', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['4.3', 'Der Szenen-Parcours', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
    ['4.4', 'Meine Ja-Liste und der Plan im Kopf', meta(['uhr', '12 Min'], ['allein', 'allein'])],
  ], 'Wie bleibe ich dabei, ohne alles mitzumachen?', 'a:k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Allein oder mit Partner?', meta(['uhr', '20 Min'], ['gruppe', 'zu fünft']))}
    <p class="lead">Nein sagen, wenn drei drängen: Wie fühlt sich das an? Und was ändert sich, wenn eine Person neben dir steht?</p>
    ${vorhersage('Mit Partner ist mein Nein …', ['leichter', 'gleich', 'schwerer'])}
    ${regel('Die Drängler sagen nur die Sätze von ihrer Karte: „' + DRAENGEL.join('“ · „') + '“. Keine Beleidigungen, kein Anfassen. Danach wird die Rolle abgeschüttelt.')}
    ${aktion('gruppe', 'So geht es', ['Rollen per Karte: eine Person entscheidet (E), eine ist Partner (P), drei drängen (D). Die Szene: „Hinter der Turnhalle. Komm, wir probieren die Vape von Jonas’ Bruder!“', '<b>Runde 1:</b> E steht allein vor den drei D. 30 Sekunden drängen, E sagt Nein mit eigenem Satz.', '<b>Runde 2:</b> P stellt sich neben E und sagt: „Ich bin auch dagegen. Komm, wir gehen.“ Wieder 30 Sekunden.', 'E trägt ein, wie leicht das Nein war. Dann tauscht ihr, bis drei von euch einmal E waren.'])}
    <div class="mass2" style="grid-template-columns:auto 1fr 1fr 1fr">
      <span></span><span class="k">Durchgang 1</span><span class="k">Durchgang 2</span><span class="k">Durchgang 3</span>
      <span><span class="e">🧍</span> <b>allein</b></span><span class="z"><i></i>/10</span><span class="z"><i></i>/10</span><span class="z"><i></i>/10</span>
      <span><span class="e">🧍🧍</span> <b>mit Partner</b></span><span class="z"><i></i>/10</span><span class="z"><i></i>/10</span><span class="z"><i></i>/10</span>
    </div>
    <p class="klein">Trag nur ein, wenn du E warst: 1 = sehr schwer, 10 = ganz leicht.</p>
    ${wissen('In einem berühmten Versuch gaben viele Menschen der Gruppe nach, obwohl sie es besser wussten. Wenn aber nur <b>eine</b> Person auf ihrer Seite war, gaben viel weniger nach (Asch, 1955). Ein Partner macht Nein leichter. Und: Du kannst für andere dieser Partner sein.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('g:k2-druck', 44), 'Komm mit! Alle machen mit!', 22)}
      ${sprecher(peep('g:k3-mutig', 44), 'Ich bin auch dagegen. Komm, wir gehen.', 22)}
    </div>
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Die Plan-Werkstatt', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Im Moment geht alles schnell: Alle schauen, das Herz klopft, die Worte fehlen. <b>Den Plan macht man vorher, nicht im Moment.</b> Ein guter Plan hat drei Teile.</p>
    ${bunt(PLAN3, ['#5a4fcf', '#0e8a73', '#d4446c'])}
    ${aktion('paar', 'So geht es', ['Allein: Kreis deinen Satz ein. Er soll kurz sein und zu dir passen.', 'Zu zweit: Sprecht ab, dass ihr Partner seid. Wählt ein geheimes Zeichen: Wenn einer gehen will, kommt der andere mit.', 'Kreuz deinen Ausgang an. Das Codewort machst du zu Hause mit deiner Familie aus.', 'Übertragt alles auf eure Plan-Karte zum Ausschneiden. Sie passt ins Etui.'])}
    <div class="planzeile"><b>💬 Mein Satz</b>${kreisEin(MEIN_SATZ)}</div>
    <div class="planzeile"><b>🤝 Unser Zeichen</b><div class="zeichen-wahl">${PARTNER_ZEICHEN.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}<i></i></span>`).join('')}</div></div>
    <div class="planzeile"><b>🚪 Mein Ausgang</b><div class="zeichen-wahl">${AUSGANG.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}<i></i></span>`).join('')}</div></div>
    ${wissen('Pläne in der Form „Wenn …, dann …“ helfen sehr, das zu tun, was man sich vorgenommen hat (Gollwitzer und Sheeran, 2006). Im schwierigen Moment muss der Kopf nicht lange suchen. Der Plan ist schon da. <b>Ein Satz, ein Partner, ein Ausgang.</b>')}
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Der Szenen-Parcours', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">Fünf Stationen im Raum. An vier Stationen probiert ihr euren Plan aus. An der fünften übt ihr den Notruf.</p>
    ${aktion('raum', 'So geht es (zu dritt)', ['A liest den einen Satz von der Stations-Karte. B antwortet mit dem Plan: Satz, Partner-Zeichen oder Ausgang. C beobachtet.', 'C kreuzt an, welchen Teil des Plans B benutzt hat.', 'Rollen tauschen, bis jeder einmal B war. Dann zur nächsten Station.'])}
    <table class="tab"><thead><tr><th></th><th></th><th style="text-align:left">Station</th><th><span class="e">💬</span>Satz</th><th><span class="e">🤝</span>Partner</th><th><span class="e">🚪</span>Ausgang</th></tr></thead><tbody>
      ${STATIONEN.map(([e, o, t], i) => `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td><b>${o}:</b> „${esc(t)}“</td><td class="c"><i></i></td><td class="c"><i></i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="box voll" style="--k:#d4446c;--kz:#fbe3ea"><p style="font-weight:700;color:var(--k)">${ic('karten')} <b>5</b> Die Notruf-Station: Auf einer Feier liegt Mia am Boden. Sie wird nicht richtig wach.</p>
      <p>B ruft mit dem Papier-Handy die <b>112</b> an. A spielt die Notrufzentrale und fragt nach. C kreuzt an, was B gesagt hat.</p>
      <div class="notruf">${NOTRUF.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${b}</span><i></i></div>`).join('')}</div>
      <p class="klein" style="color:var(--tinte)">Bis Hilfe kommt: Mia auf die Seite legen und bei ihr bleiben. Eine erwachsene Person holen.</p></div>
    ${wissen('<b>Hilfe holen ist kein Petzen.</b> Wenn jemand verletzt ist, nicht mehr richtig wach wird oder bedroht wird, zählt nur eins: Hilfe. Ärger ist dann egal. Ein Anruf kann ein Leben retten.')}
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Meine Ja-Liste und der Plan im Kopf', meta(['uhr', '12 Min'], ['allein', 'allein']))}
    <p class="lead"><b>Dazugehören heißt nicht: alles mitmachen.</b> Wer zu manchen Sachen Nein sagt, hat Zeit für viele Sachen, zu denen er Ja sagt.</p>
    ${teil('!', 'Meine Ja-Liste: Das mache ich gern mit Freunden. Kreuz an.')}
    ${tickliste(JA_LISTE, 4)}
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('herz', 'Der Plan im Kopf', ['Setz dich bequem hin. Augen zu oder Blick auf den Boden. Atme ruhig.', 'Stell dir die Schueberfouer vor: Lichter, Musik, der Geruch von Waffeln.', 'Jemand bietet dir etwas an, das du nicht willst. Spür kurz die Aufregung. Atme lang aus.', 'Sag ruhig deinen Satz. Geh zu deinem Partner. Ihr lacht und fahrt zusammen Autoscooter.', 'Spür nach: Du warst dabei und bist dir treu geblieben.'])}
      ${peep('a:k1-ruhe', 52)}
    </div>
    ${ankreuzen('Danach fühle ich mich:', ['sicherer', 'gleich', 'noch unsicher'])}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich weiß: Dazugehören heißt nicht alles mitmachen.', 'Ich habe einen Plan mit Satz, Partner und Ausgang.', 'Ich weiß, wann und wie ich die 112 rufe.'])}
  `));

  s.push(seite(4, `
    <div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Für dich</span></div><h2>Wenn du Hilfe brauchst</h2></div>
    <p class="lead">Wenn du dir Sorgen machst, um dich oder um jemand anderen: Du musst das nicht allein lösen. Hier bekommst du Hilfe. Erzähl es, bis dir jemand hilft.</p>
    <div class="hilfeseite">${HILFE.map(([e, t, b]) => `<div><span class="e">${e}</span><span><b>${t}</b><span class="t">${b}${b === 'Raum:' ? ' <span class="l"></span>' : ''}</span></span></div>`).join('')}</div>
    <div class="nie">Es ist nicht deine Schuld.<span>Nikotin, Alkohol und manche Spiele sind so gemacht, dass man schwer aufhört. Wer Hilfe holt, ist stark. Für sich und für andere.</span></div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end;gap:10mm">${peep('g:k4-hilfe', 62)}${peep('g:k3-mutig', 58)}${peep('f:k4-zuhoeren', 60)}</div>
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  const schild = (e, t, s2, farbe, zart) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5mm;text-align:center;padding:10mm 16mm;background:${zart}"><span style="font-family:'Noto Color Emoji';font-size:70pt;line-height:1">${e}</span><h1 style="font-size:44pt;color:${farbe}">${t}</h1><p style="font-size:15pt;color:#5b6474">${s2}</p></div>`;
  const zwei = (a, c, hinweis) => `<section class="pm" style="padding:0;gap:0">${a}<div style="border-top:0.4mm dashed #8f9a94;font-size:8pt;color:#5b6474;text-align:center;padding:1mm">${hinweis}</div>${c}</section>`;
  // S. 1: Schilder Risiko-Linie
  b.push(zwei(schild('🟢', 'kleines Risiko', 'Hier kann wenig passieren.', '#0e8a73', '#dcf2ec'), schild('🔴', 'großes Risiko', 'Hier kann viel passieren.', '#d4446c', '#fbe3ea'), 'Übung 1.1 · an die beiden Enden der Linie legen · auseinanderschneiden'));
  // S. 2: Risiko-Linie und Wurf-Linien
  b.push(raster('Risiko-Linie und Wurf-Linien', 'Übung 1.1 und 1.2', [
    ...LINIE.map(([e, t]) => karte('Risiko-Linie', vi[0], vi[1], 'Übung 1.1', { e, w: t }, 'text')),
    ...[1, 2, 3, 4].map((n) => karte('Wurf-Linie', or[0], or[1], 'Übung 1.2', { e: ['🟢', '🟡', '🟠', '🔴'][n - 1], w: `Linie ${n}`, s: `${n} ${n === 1 ? 'Punkt' : 'Punkte'} pro Treffer · ${n} m vor dem Korb` })),
  ]));
  // S. 3: Risiko-Waage
  b.push(`<section class="pm"><h1 style="margin-top:4mm">Die Risiko-Waage</h1><p class="hinweis">Übung 1.3 · eine pro Gruppe · auf den Tisch legen · links Steine für die Gefahr, rechts für den Gewinn</p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin-top:2mm">${WAAGE_FRAGEN.map(([e, t, s2], i) => `<div style="background:${FARB3[i]};color:#fff;border-radius:4mm;padding:4mm;display:grid;gap:1mm"><span style="font:700 22pt Bricolage;opacity:.85">${i + 1}</span><span style="font-family:'Noto Color Emoji';font-size:20pt">${e}</span><b style="font:700 15pt Bricolage">${t}</b><span style="font-size:11pt">${s2}</span></div>`).join('')}</div>
    <div style="flex:1;display:grid;place-items:center">${waageSvg(true).replace('<svg ', '<svg style="width:180mm;height:auto" ')}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6mm;flex:none">${['⚠️ Gefahr: 0 bis 5 Steine', '🌱 Gewinn: 0 bis 5 Steine'].map((t, i) => `<div style="border:0.6mm dashed ${i ? '#0e8a73' : '#d4446c'};border-radius:5mm;height:46mm;display:grid;place-items:center;font:700 14pt Bricolage;color:${i ? '#0b6b59' : '#b23157'}">${t}</div>`).join('')}</div></section>`);
  // S. 4: Mutproben und Rollen für 4.1
  b.push(raster('Mutprobe-Karten und Rollen', 'Übung 1.3 und 4.1', [
    ...MUTPROBEN.map(([e, o, t]) => karte('Mutprobe', ro[0], ro[1], 'Übung 1.3', { e, w: o, s: t })),
    karte('Rolle', vi[0], vi[1], 'Übung 4.1', { e: '🙋', w: 'E: Du entscheidest', s: 'Sag Nein mit deinem eigenen Satz. Bleib ruhig.' }),
    karte('Rolle', vi[0], vi[1], 'Übung 4.1', { e: '🤝', w: 'P: Partner/in', s: 'Runde 2: Stell dich neben E. Sag: „Ich bin auch dagegen. Komm, wir gehen.“' }),
    ...[0, 1, 2].map(() => karte('Rolle', vi[0], vi[1], 'Übung 4.1', { e: '📣', w: 'D: Du drängst', s: 'Nur diese Sätze: „' + DRAENGEL.join('“ „') + '“' })),
    karte('Szene', or[0], or[1], 'Übung 4.1', { e: '🏫', w: 'Hinter der Turnhalle', s: '„Komm, wir probieren die Vape von Jonas’ Bruder!“' }),
  ]));
  // S. 5: Mythos und Fakt
  b.push(zwei(schild('🧚', 'Mythos', 'Das stimmt nicht.', '#5a4fcf', '#eceafc'), schild('✅', 'Fakt', 'Das stimmt.', '#0e8a73', '#dcf2ec'), 'Übung 2.3 · an zwei gegenüberliegende Wände hängen · auseinanderschneiden'));
  // S. 6: Becher-Etiketten
  const etikett = `<div style="border:0.3mm dashed #8f9a94;display:grid;place-items:center;padding:2mm"><div style="width:100%;height:100%;border-radius:3mm;background:linear-gradient(135deg,#ffc15a,#ff8fb0 55%,#a99cff);display:grid;place-items:center;align-content:center;gap:.5mm;color:#fff;text-align:center"><b style="font:700 16pt Bricolage">B</b><b style="font:700 11pt Bricolage;background:#fff;color:#d4446c;border-radius:99px;padding:.3mm 3mm">NEU! ✨</b><b style="font:700 11pt Bricolage">Tropical Kick</b><span style="font-size:7.5pt">Limited Edition</span></div></div>`;
  b.push(`<section class="bogen"><div class="bogen-kopf"><b>Etiketten für Becher B</b><span>Übung 2.2 · ausschneiden und auf kleine Becher kleben · Becher A bleibt weiß · in beide Becher kommt dasselbe Getränk</span></div><div style="flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr">${etikett.repeat(24)}</div></section>`);
  // S. 7: Angebots-Karten
  b.push(raster('Angebots-Karten', 'Übung 2.4 · ein Satz pro Außenkreis', [
    ...ANGEBOTE.map(([e, o, t]) => karte('Angebot', or[0], or[1], 'Übung 2.4', { e, w: '„' + t + '“', s: o + ' · nur diesen Satz vorlesen' }, 'text')),
    ...THEMA.map((t) => karte('Thema wechseln', gr[0], gr[1], 'Übung 2.4', { e: '🔄', w: '„' + t + '“', s: 'Idee für den Innenkreis' }, 'text')),
  ]));
  // S. 8: Lootbox-Karten (ein Bogen = ein Beutel)
  const lk = ([e, t, , f]) => `<div style="border:0.3mm dashed #8f9a94;display:grid;place-items:center;padding:3mm"><div style="width:100%;height:100%;border-radius:4mm;background:${f}22;border:1mm solid ${f};display:grid;place-items:center;align-content:center;gap:1mm"><span style="font-family:'Noto Color Emoji';font-size:30pt">${e}</span><b style="font:700 12pt Bricolage;color:#1b2233">${t}</b></div></div>`;
  b.push(`<section class="bogen"><div class="bogen-kopf"><b>Lootbox-Karten</b><span>Übung 3.1 · ein Bogen pro Gruppe = ein Beutel · 15 graue Mützen, 4 blaue Schals, 1 goldene Krone · ausschneiden, in einen Beutel oder Umschlag</span></div><div style="flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr">${[...Array(15).fill(LOOT[0]), ...Array(4).fill(LOOT[1]), LOOT[2]].map(lk).join('')}</div></section>`);
  // S. 9: Trick- und Fair-Karten
  const tk = ([e, w, s2], set, f, z) => `<div style="border:0.3mm dashed #8f9a94;padding:9mm 3mm 3mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:1.5mm;position:relative"><span style="position:absolute;top:2.5mm;left:2.5mm;right:2.5mm;background:${z};color:${f};font:700 7pt Bricolage;letter-spacing:.08em;text-transform:uppercase;border-radius:1.5mm;padding:1mm 2mm">${set} · Übung 3.2</span><span style="font-family:'Noto Color Emoji';font-size:24pt">${e}</span><b style="font:700 13pt Bricolage">${esc(w)}</b><span style="font-size:9.5pt;color:#5b6474">${esc(s2)}</span></div>`;
  b.push(`<section class="bogen"><div class="bogen-kopf"><b>Trick-Karten und Fair-Karten</b><span>Übung 3.2 · ein Satz pro Gruppe · ausschneiden</span></div><div style="flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr">${SPIEL_TRICKS.map((x) => tk(x, 'Trick', ro[0], ro[1])).join('')}${SPIEL_FAIR.map((x) => tk(x, 'Fair', gr[0], gr[1])).join('')}${tk(['✏️', 'eigener Trick', ''], 'Trick', ro[0], ro[1])}${tk(['✏️', 'eigene Fair-Idee', ''], 'Fair', gr[0], gr[1])}</div></section>`);
  // S. 10: Stations-Karten Szenen-Parcours
  b.push(raster('Stations-Karten Szenen-Parcours', 'Übung 4.3 · je Station eine Karte, groß sichtbar hinlegen', [
    ...STATIONEN.map(([e, o, t], i) => karte('Station ' + (i + 1), ro[0], ro[1], 'Übung 4.3', { e, w: o, s: 'A sagt nur: „' + t + '“' })),
    karte('Station 5', ro[0], ro[1], 'Übung 4.3', { e: '🆘', w: 'Notruf 112', s: 'Mia liegt am Boden und wird nicht richtig wach. B ruft an, A ist die Zentrale.' }),
    karte('Station 5', ro[0], ro[1], 'Übung 4.3', { e: '🎧', w: 'Für A: die Zentrale', s: 'Frag: Wo ist das? Was ist passiert? Wie viele? Wer ruft an? Dann: „Bleib dran.“' }),
    ...PLAN3.map(([e, w, s2]) => karte('Plan', vi[0], vi[1], 'Übung 4.2 · 4.3', { e, w, s: s2 })),
    leerkarte('Station', ro[0], ro[1], 'eigene Station'), leerkarte('Station', ro[0], ro[1], 'eigene Station'), leerkarte('Plan', vi[0], vi[1], 'eigener Satz'),
  ]));
  // S. 11: Plan-Kärtchen
  const kaertchen = `<div style="border:0.3mm dashed #8f9a94;padding:4mm 5mm;display:grid;gap:1.6mm;align-content:center;font-size:9.5pt"><b style="font:700 12pt Bricolage;color:#d4446c">Mein Plan</b>${PLAN3.map(([e, t]) => `<span style="display:flex;gap:1.5mm;align-items:flex-end"><span style="font-family:'Noto Color Emoji'">${e}</span><b>${t}:</b><span style="flex:1;border-bottom:0.3mm solid #c9d0da;height:5mm"></span></span>`).join('')}<span style="font-size:8.5pt;color:#5b6474">Hilfe: SePAS · 116 111 · Notruf 112</span></div>`;
  b.push(`<section class="bogen"><div class="bogen-kopf"><b>Plan-Kärtchen</b><span>Übung 4.2 · für jede Schülerin und jeden Schüler · ausschneiden, ins Etui oder in die Handyhülle</span></div><div style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr">${kaertchen.repeat(10)}</div></section>`);
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('asch', 'zu Kapitel 4 nach Übung 4.1: wie stark eine Gruppe zieht und wie sehr eine einzige zweite Stimme hilft'), vid('gaming', 'zu Kapitel 3: Spielen ist nicht schlecht, es kommt auf das Maß an'), vid('scrolling', 'zu Kapitel 3: wie Apps und Spiele uns festhalten')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #14 · für Lehrpersonen</div><h1>Risiko · vier Doppelstunden</h1>
    <p>Die Schüler lernen, gute von unnötigen Risiken zu unterscheiden, erleben den Einfluss von Zuschauern, prüfen Mythen über Nikotin und Alkohol, durchschauen Werbe- und Spieltricks, planen ihre Spielzeit und bauen einen Plan aus Satz, Partner und Ausgang. Die Stunde in der Klasse ist das Erleben in der Gruppe. Die Online-Kapitel KP14-1 bis KP14-4 vertiefen danach allein, mit anderen Beispielen.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Mutprobe oder Risiko?</b><br>Risiko-Linie · Wurf-Experiment allein und mit Zuschauern · Risiko-Waage mit Mutprobe-Karten · Füße am Boden, Satz bereit</div>
    <div ${kap(2)}><b>2 · Rauchen, Vapen, Alkohol</b><br>Augen-zu-Umfrage (soziale Normen) · Becher-Experiment zu Werbe-Tricks · Mythos-oder-Fakt-Lauf, Nikotin-Kreislauf · Nein-danke-Karussell · Papier-Feder</div>
    <div ${kap(3)}><b>3 · Gaming und Glücksspiel</b><br>Lootbox-Spiel mit Papierkarten · Wir sind eine Spielefirma (Tricks einbauen, fair umbauen) · Wecker-Spiel und Spiel-Plan · Warnzeichen-Ampel · Fünf-Finger-Atem</div>
    <div ${kap(4)}><b>4 · Nein sagen und dazugehören</b><br>Experiment allein oder mit Partner · Plan-Werkstatt (Satz, Partner, Ausgang) · Szenen-Parcours mit Notruf-Station · Ja-Liste und Plan im Kopf · Hilfe-Seite</div>
  </div>
  <div class="box warn"><b>Bevor Sie beginnen.</b> Das Heft arbeitet nach den Grundsätzen wirksamer Suchtprävention: Lebenskompetenzen üben, falsche Vorstellungen über „alle machen es“ richtigstellen, Nein sagen im Rollenspiel trainieren. Abschreckung und reine Information wirken kaum.
    <ul><li><b>Keine Abschreckung, keine Konsum-Details.</b> Keine Schockbilder, keine Geschichten über Schwerstfälle, keine Mengen, Sorten oder Wirkungen im Detail. Fragen danach sachlich und kurz beantworten.</li>
    <li><b>Niemand wird nach eigenem Konsum gefragt.</b> Auch nicht nach dem der Familie. Viele Schüler haben Eltern, die rauchen oder trinken; sprechen Sie über Stoffe und Tricks, nie abwertend über Menschen.</li>
    <li><b>Rollen nur per Karte.</b> In Rollenspielen wird nur der Satz auf der Karte gesagt. Nach jedem Rollenspiel wird die Rolle abgeschüttelt (Hände ausschütteln, Namen sagen).</li>
    <li><b>Wenn jemand etwas von sich erzählt</b> (Abhängigkeit, Probleme zu Hause, Notfälle): ruhig zuhören, nicht in der Gruppe vertiefen, nach der Stunde allein ansprechen und den SePAS einbeziehen. Nichts versprechen, was Sie nicht halten können.</li>
    <li><b>Rechtliches.</b> Altersgrenzen und Regeln für Verkauf und Glücksspiel nennt das Heft bewusst nicht. Wenn Schüler fragen, klären Sie die aktuelle Lage vorher selbst oder mit dem SePAS.</li></ul></div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Mutprobe oder Risiko? <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler unterscheiden gute von unnötigen Risiken, erleben, dass Zuschauer die Risikobereitschaft erhöhen, und nutzen die Risiko-Waage mit drei Fragen. Sie haben einen Satz, mit dem sie aus einer Mutprobe aussteigen.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6</li><li>Schilder „kleines Risiko“ und „großes Risiko“ (Kartenbogen S. 1), Karten Risiko-Linie (S. 2); Kreppband für eine Linie</li><li>Pro Gruppe: ein Papierkorb oder Karton, drei Papierkugeln, vier Wurf-Linien mit Kreppband in 1, 2, 3 und 4 m Abstand (Karten S. 2)</li><li>Pro Gruppe: Risiko-Waage (S. 3), zehn kleine Steine oder Radiergummis, Mutprobe-Karten (S. 4)</li></ul>
  ${zeitplan([
    ['0–5', `<b>Einstieg.</b> Kapitelseite S. 2. Kurz sammeln: Welche Mutproben und Challenges kennt ihr, ohne Namen? Nicht vertiefen, keine Details zu gefährlichen Challenges. ${sag('Mut ist gut. Heute schauen wir, welcher Mut sich lohnt.')}`, 'Heft S. 2'],
    ['5–25', `<b>1.1 Risiko-Linie.</b> Sie lesen die acht Ideen vor. Alle stellen sich auf, zwei Schüler sagen kurz, warum. Dann „gut oder unnötig?“: Arme hoch oder in die Hocke. Lösung: gute Risiken sind 1, 3, 5 und 7; unnötige 2, 4, 6 und 8. ${sag('Ein gutes Risiko lässt mich wachsen. Ein unnötiges kann mir schaden.')}`, 'Schilder, Karten, Heft S. 3'],
    ['25–50', `<b>1.2 Wurf-Experiment.</b> Vorhersage ankreuzen. Gruppen zu viert oder fünft. Runde 1: Die anderen drehen sich um, die werfende Person wählt still eine Linie. Runde 2: Die Gruppe schaut zu und ruft nur „Weiter hinten! Trau dich!“. Am Ende per Handzeichen zählen, wer mit Zuschauern weiter hinten stand. ${sag('Würde ich das auch allein machen? Diese Frage hilft bei jeder Mutprobe.')}`, 'Korb, Papierkugeln, Linien, Heft S. 4'],
    ['50–80', `<b>1.3 Risiko-Waage.</b> Die drei Fragen an der Tafel. Gruppen zu viert legen Steine für Gefahr und Gewinn, zeigen den Daumen und stellen kurz vor. Zwei bis drei Karten pro Gruppe, dann tragen alle für alle sechs Karten ein (die anderen Gruppen haben vorgestellt). Gute Risiken: Karte 2 und 5. ${sag('Was kann passieren? Wie schlimm? Lohnt es sich?')}`, 'Waage, Steine, Mutprobe-Karten, Heft S. 5'],
    ['80–92', `<b>1.4 Füße am Boden, Satz bereit.</b> Stehkreis. Sie drängeln zuerst laut als „Gruppe“, dann leiten Sie langsam die Atmung an. Alle sagen gemeinsam „Ohne mich.“, danach jede Person ihren Satz. Satz ankreuzen, Fragen einkreisen.`, 'Heft S. 6'],
    ['92–100', `<b>Kapitel-Check.</b> Hilfe-Leiste vorlesen. Den Notruf 112 nennen: Wenn jemand verletzt ist, immer Hilfe holen, auch wenn es Ärger gibt.`, 'Heft S. 6'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Keine Vorführung gefährlicher Challenges, keine Videos davon, keine „Rekorde“. Wenn Schüler von echten Mutproben erzählen, sachlich bleiben und auf die drei Fragen zurückführen. Beim Wurf-Experiment ist der Effekt nicht in jeder Gruppe zu sehen; das ist in Ordnung: Fragen Sie, wie es sich angefühlt hat, als alle riefen. Auch ein Lerneffekt spielt mit (nach Runde 1 kennt man seine Trefferquote). Aussteigen nie als „feige“ oder „vernünftig, aber langweilig“ darstellen.</div>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Bei der Risiko-Linie nur sechs Ideen. Beim Wurf-Experiment werfen nur zwei Personen pro Gruppe, die anderen beobachten. Bei der Waage eine Karte pro Gruppe.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Jugendliche gingen in einem Fahrspiel am Computer deutlich mehr Risiken ein, wenn Gleichaltrige zuschauten; bei Erwachsenen war der Effekt gering (Gardner und Steinberg 2005). Erklärt wird das mit einem früh reifenden Belohnungssystem und einer später reifenden Selbststeuerung (Steinberg 2008). · Das Wurfspiel mit frei gewählter Entfernung ist angelehnt an das Ringwurf-Spiel aus der Motivationsforschung (Atkinson und Litwin 1960). · Gute Risiken (neue Herausforderungen mit Schutz) gehören zur gesunden Entwicklung; Prävention zielt nicht auf „kein Risiko“, sondern auf bewusstes Abwägen.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Rauchen, Vapen, Alkohol <span>Doppelstunde · Heft S. 7–11</span></h2>
  <p><b>Ziel:</b> Die Schüler erfahren, dass die meisten Gleichaltrigen nicht rauchen, vapen oder trinken, erleben am eigenen Gaumen, wie Verpackung das Urteil verändert, kennen wichtige Fakten zu Nikotin und Alkohol (auch den Notfall) und üben ein kurzes Nein mit Themenwechsel.</p>
  <h3>Material</h3><ul><li>Heft S. 7–11</li><li>Pro Schüler zwei kleine Becher; Etiketten für Becher B (Kartenbogen S. 6); ein Krug Leitungswasser (oder ein Saft, wenn Sie Allergien ausschließen können)</li><li>Schilder „Mythos“ und „Fakt“ (S. 5)</li><li>Angebots-Karten (S. 7), ein Satz für den Außenkreis; pro Schüler ein Papierstreifen (ca. 2 × 15 cm)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7. Regel nennen: Wir reden über Fakten, nicht über Personen. Niemand erzählt, was er oder seine Familie macht.`, 'Heft S. 7'],
    ['3–18', `<b>2.1 Augen-zu-Umfrage.</b> Vorhersagen eintragen. Alle legen den Kopf auf die Arme. Sie lesen jeden Satz vor und zählen die Daumen, dann nennen Sie die Zahlen. ${sag('Die meisten hier denken so wie du. Wer Nein sagt, ist in guter Gesellschaft.')}`, 'Heft S. 8'],
    ['18–43', `<b>2.2 Becher-Experiment.</b> Becher vorher vorbereiten (B mit Etikett), in beide dasselbe Getränk. Vorhersage, dann A probieren, Punkte, Wasser, B probieren, Punkte. Handzeichen: Wer gab B mehr Punkte? Auflösen. Dann die vier Tricks besprechen und auf Vapes und Alkohol übertragen. ${sag('Frag dich: Wer verdient daran?')}`, 'Becher, Etiketten, Krug, Heft S. 9'],
    ['43–68', `<b>2.3 Mythos-oder-Fakt-Lauf.</b> Sie lesen vor, alle laufen. Nach jeder Aussage die Lösung mit einem Satz: ${MYTHEN.map(([t, w, x], i) => `${i + 1} ${w ? 'Fakt' : 'Mythos'}: ${x}`).join(' ')} Danach den Nikotin-Kreislauf auf S. 10 zeigen. ${sag('Nikotin beruhigt nur die Unruhe, die es selbst macht.')}`, 'Schilder, Heft S. 10'],
    ['68–90', `<b>2.4 Nein-danke-Karussell.</b> Die drei Schritte vormachen (Sie sind der Außenkreis). Vier Runden je etwa 1 Minute, dann Kreise tauschen. Danach Nein-Satz ankreuzen. Zum Schluss die Papier-Feder: drei Mal, die Partner zählen Sekunden.`, 'Angebots-Karten, Papierstreifen, Heft S. 11'],
    ['90–100', `<b>Kapitel-Check und Hilfe-Wege.</b> Wer schwer aufhören kann oder sich Sorgen um jemanden macht: SePAS, 116 111. Bei jemandem, der nach Alkohol nicht richtig wach wird: 112.`, 'Heft S. 11'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Fällt die Umfrage anders aus als erhofft, nicht schönreden, sondern sachlich bleiben: „In großen Umfragen ist die Mehrheit in eurem Alter dagegen.“ Beim Becher-Experiment Hygiene beachten (eigene Becher) und niemanden zum Probieren drängen; wer nicht probieren will, beobachtet. Das Karussell nutzt keine echten oder nachgemachten Vapes, Zigaretten oder Flaschen, nur Karten. Die Atemübung mit dem Papierstreifen ist freiwillig; bei Asthma nur sanft ausatmen. Keine Aussagen über Altersgrenzen beim Verkauf, wenn Sie den aktuellen Stand nicht sicher kennen.</div>
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Umfrage mit zwei Sätzen. Beim Mythos-Lauf sechs Aussagen (1, 3, 4, 6, 7, 8). Im Karussell zwei Runden pro Kreis.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Ansatz der sozialen Normen: Junge Menschen überschätzen oft den Konsum und die Zustimmung Gleichaltriger; das Richtigstellen dieser Fehleinschätzung kann Druck senken (zuerst bei Studierenden: Perkins und Berkowitz 1986). In Luxemburg erhebt die HBSC-Studie (Health Behaviour in School-aged Children, WHO) regelmäßig den Konsum von Schülern; die große Mehrheit der 11- bis 15-Jährigen raucht nicht täglich. Nennen Sie aktuelle Zahlen nur aus dem neuesten Bericht. · Interaktive Programme, die Lebenskompetenzen und Normen üben, wirken besser als reine Wissensvermittlung (Meta-Analyse: Tobler und andere 2000; Life Skills Training: Botvin und Griffin 2004; Unplugged: Faggiano und andere 2008). · Erste Zeichen einer Nikotinabhängigkeit können bei Jugendlichen schon nach wenigen Wochen gelegentlichen Rauchens auftreten (DiFranza und andere 2000). · Becher-Experiment: Derselbe Wein wurde als angenehmer erlebt, wenn ein höherer Preis genannt wurde (Plassmann, O’Doherty, Shiv und Rangel 2008). · Alkohol: Wer nicht mehr richtig wach wird, kann eine Alkoholvergiftung haben; Notruf 112, Seitenlage, nicht allein lassen.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Gaming und Glücksspiel <span>Doppelstunde · Heft S. 12–16</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben im Lootbox-Spiel, dass Zufall sich nicht austricksen lässt, erkennen Bindungs- und Kauftricks, indem sie sie selbst einbauen und wieder entfernen, üben das Aufhören an einem guten Punkt und kennen Warnzeichen für problematisches Spielen.</p>
  <h3>Material</h3><ul><li>Heft S. 12–16</li><li>Pro Gruppe ein Satz Lootbox-Karten (Kartenbogen S. 8, nur einseitig drucken – sonst sieht man die goldene Karte durch) in einem Beutel oder Umschlag; pro Schüler 10 Büroklammern als Juwelen; eine Schale als Bank</li><li>Pro Gruppe Trick- und Fair-Karten (S. 9), ein leeres Blatt, Stifte</li><li>Ein Wecker oder Handy-Timer</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 12. Kurz per Handzeichen: Wer spielt gern? Spielen ist nicht schlecht. ${sag('Heute geht es darum, wer bestimmt: du oder das Spiel.')}`, 'Heft S. 12'],
    ['3–28', `<b>3.1 Lootbox-Spiel.</b> Vorhersage. Gruppen zu viert, jede Person 10 Juwelen, ein Zug 2 Juwelen, Karte zurücklegen und mischen. Nach etwa fünf Minuten rufen Sie einmal „Angebot! Nur jetzt: 3 Züge für 5 Juwelen!“ und zählen laut von 10 rückwärts. Danach: Wer hat die Krone? Wer wollte nach einem blauen Schal weiter? Juwelen in Euro umrechnen. Mit 10 Juwelen (5 Zügen) bekommt nur etwa jede vierte bis fünfte Person die Krone. ${sag('Lootbox heißt: Geld rein, Zufall raus. Der Beutel merkt sich deine Nieten nicht.')}`, 'Lootbox-Karten, Büroklammern, Heft S. 13'],
    ['28–58', `<b>3.2 Wir sind eine Spielefirma.</b> Vierergruppen ziehen vier Trick-Karten, erfinden Name und Startbildschirm (10 Minuten). Vorstellen je 1 Minute, die Klasse ruft „Trick!“. Dann Umbau mit zwei Fair-Karten und ein Satz zum fairen Spiel. ${sag('Nicht du bist schwach. Das Spiel ist so gebaut.')}`, 'Trick- und Fair-Karten, Blätter, Heft S. 14'],
    ['58–78', `<b>3.3 Wecker und Spiel-Plan.</b> Drei Minuten Schere, Stein, Papier in Paaren, dann klingelt der Wecker. Kurz auswerten: Wer hat an einem guten Punkt aufgehört? Danach allein den Spiel-Plan ausfüllen und umrechnen (Lösung: 6 €, 30 €, 6 €). ${sag('Erst planen, dann spielen.')}`, 'Wecker, Heft S. 15'],
    ['78–92', `<b>3.4 Warnzeichen-Ampel.</b> Sie lesen die sechs Situationen; alle zeigen mit dem Körper. Lösung: 1 grün, 2 gelb, 3 rot, 4 rot, 5 gelb, 6 grün. Dann Fünf-Finger-Atem anleiten.`, 'Heft S. 16'],
    ['92–100', `<b>Kapitel-Check und Hilfe-Wege.</b> Wer Warnzeichen bei sich merkt: Familie, SePAS, 116 111. Es ist nicht deine Schuld.`, 'Heft S. 16'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Im Lootbox-Spiel gibt es keine echten Preise, kein echtes Geld und keine Belohnung für die Krone. Spielen Sie es nicht als Wettbewerb. Schüler, die viel spielen, nicht bloßstellen; „viel spielen“ ist nicht dasselbe wie „spielsüchtig“. Wenn jemand von heimlichen Ausgaben oder großem Kontrollverlust erzählt, nach der Stunde allein ansprechen und den SePAS einbeziehen. Bei der Spielefirma Markennamen echter Spiele vermeiden; die Schüler erfinden eigene Spiele.</div>
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Lootbox-Spiel ohne „Angebot“. Spielefirma ohne Umbau, die Fair-Karten nur vorlesen. Wecker-Spiel weglassen, den Spiel-Plan als Hausaufgabe.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Ausgaben für Lootboxen hängen mit problematischem Glücksspiel zusammen (Zendle und Cairns 2018). Kauf- und Bindungsmechanismen in Spielen (Lootboxen, Zeitdruck-Angebote, Spielwährung) werden in der Forschung als „räuberische Monetarisierung“ beschrieben (King und Delfabbro 2018). Fast-Gewinne aktivieren das Belohnungssystem ähnlich wie Gewinne und steigern die Lust weiterzuspielen (Clark und andere 2009). · Die Weltgesundheitsorganisation beschreibt die Computerspielstörung (ICD-11, 6C51) über Kontrollverlust, zunehmenden Vorrang des Spielens und Weitermachen trotz negativer Folgen über längere Zeit; viel Spielzeit allein ist keine Diagnose. · Wer Manipulationstechniken selbst einmal anwendet, erkennt sie danach besser; gezeigt am Spiel „Bad News“ zu Falschnachrichten (Roozenbeek und van der Linden 2019).</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Nein sagen und dazugehören <span>Doppelstunde · Heft S. 17–22</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass ein Partner das Nein erleichtert, bauen einen Plan aus Satz, Partner und Ausgang, probieren ihn in Szenen aus und üben einen Notruf. Sie wissen: Dazugehören heißt nicht, alles mitzumachen.</p>
  <h3>Material</h3><ul><li>Heft S. 17–22</li><li>Rollenkarten E, P, D und Szene (Kartenbogen S. 4)</li><li>Stations-Karten (S. 10) an fünf Stellen im Raum; ein gefaltetes Blatt als Papier-Handy pro Station</li><li>Plan-Kärtchen (S. 11), Scheren</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 17. ${sag('Dazugehören ist wichtig. Aber dazugehören heißt nicht: alles mitmachen.')}`, 'Heft S. 17'],
    ['3–23', `<b>4.1 Allein oder mit Partner?</b> Vorhersage. Fünfergruppen, Rollen per Karte. Je Durchgang 30 Sekunden allein, 30 Sekunden mit Partner, dann eintragen. Drei Durchgänge mit wechselnder Person E. Nach jedem Durchgang Rolle abschütteln. Auswertung per Handzeichen: Bei wem war es mit Partner leichter? ${sag('Ein Partner macht Nein leichter. Und du kannst für andere dieser Partner sein.')}`, 'Rollenkarten, Heft S. 18'],
    ['23–43', `<b>4.2 Plan-Werkstatt.</b> Die drei Teile erklären. Allein den Satz einkreisen, zu zweit Partner und Zeichen absprechen, Ausgang ankreuzen, Plan-Kärtchen ausfüllen und ausschneiden. Hinweis: Das Codewort wird zu Hause mit der Familie ausgemacht. ${sag('Den Plan macht man vorher, nicht im Moment.')}`, 'Plan-Kärtchen, Scheren, Heft S. 19'],
    ['43–80', `<b>4.3 Szenen-Parcours.</b> Fünf Stationen, Dreiergruppen, etwa 7 Minuten pro Station. An Station 5 spielen Sie anfangs selbst die Notrufzentrale vor: Wo? Was ist passiert? Wie viele? Wer ruft an? Nicht auflegen. ${sag('Hilfe holen ist kein Petzen. Ärger ist egal, wenn jemand in Gefahr ist.')}`, 'Stations-Karten, Papier-Handys, Heft S. 20'],
    ['80–92', `<b>4.4 Ja-Liste und Plan im Kopf.</b> Ja-Liste ankreuzen. Dann die Vorstellungsübung langsam vorlesen, mit Pausen.`, 'Heft S. 21'],
    ['92–100', `<b>Kapitel-Check und Hilfe-Seite.</b> Hilfe-Seite S. 22 gemeinsam lesen, Raum des SePAS eintragen.`, 'Heft S. 21–22'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Die Drängler sagen nur die drei Sätze von der Karte, ohne Beleidigung und ohne Anfassen; wechseln Sie die Rollen, damit nicht immer dieselben drängen. Schüler, die mit sozialer Angst kämpfen, dürfen in Übung 4.1 Partner oder Beobachter statt E sein. An der Notruf-Station wird nicht echt gewählt; das Papier-Handy bleibt Papier. Erklären Sie: Den Notruf 112 darf und soll man in einem Notfall immer wählen, auch ohne Guthaben. Die Kirmes in der Vorstellungsübung kann durch ein anderes Fest ersetzt werden.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Übung 4.1 mit zwei Durchgängen. Im Parcours drei Stationen (2, 3 und die Notruf-Station). Die Ja-Liste zu Hause ausfüllen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> In den Konformitätsversuchen von Solomon Asch sank die Zustimmung zu einer offensichtlich falschen Gruppenmeinung stark, sobald eine einzige weitere Person abwich (Asch 1955, 1956). · Vorsätze in Wenn-dann-Form (Durchführungsintentionen) erhöhen deutlich die Wahrscheinlichkeit, ein Vorhaben auch umzusetzen (Meta-Analyse: Gollwitzer und Sheeran 2006). · Ablehnungstraining im Rollenspiel ist Teil wirksamer Präventionsprogramme wie Life Skills Training (Botvin und Griffin 2004) und Unplugged (Faggiano und andere 2008). · Alternativen anbieten („Ja-Liste“) stärkt Zugehörigkeit ohne Risikoverhalten. · In Luxemburg: Notruf 112 (Rettung), Polizei 113.</div>
  <h3>Videos (freiwillig)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-14-Risiko-Heft', 'Kompass #14 Risiko · Heft', HEFT_CSS + RIS_CSS, heft()],
  ['Kompass-14-Risiko-Karten', 'Kompass #14 Risiko · Karten', KARTEN_CSS + RIS_CSS, karten()],
  ['Kompass-14-Risiko-Lehrer', 'Kompass #14 Risiko · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #14 · Risiko · für Lehrpersonen')],
]);
