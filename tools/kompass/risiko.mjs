// KOMPASS #14 „Risiko“ – Fassung 6 (8.12.2026, Feedback der Lehrperson zu #01): Schülerheft, kleines Lehrerheft und Material
//   (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: alles klappt zu dritt (Lehrperson spielt mit, Drängler wechselt die Seite, Nein-danke-Runde zu dritt statt Karussell),
//   Risiko-Linie und Mutproben mit „kommt drauf an“ und Wechsel-Fragen (keine offensichtlichen Antworten), Wurf-Experiment fair getestet
//   (halbe Gruppe beginnt mit Zuschauern) und mit Brücke, Schätz-Runde mit Zahlen der WHO-Studie HBSC 2022 und geheime Stimmzettel statt
//   Augen-zu-Umfrage (in kleinen Gruppen nicht anonym), Becher-Experiment mit Blind-Runde als Kontrolle, Lootbox mit Rechnung,
//   Juwelen, Spiel-Bildschirm und Papier-Handy zum Ausschneiden, Ja-Plan statt Ja-Liste.
// Vier Kapitel à Doppelstunde: 1 Mutprobe oder Risiko? · 2 Rauchen, Vapen, Alkohol · 3 Gaming und Glücksspiel · 4 Nein sagen und dazugehören
//   node tools/kompass/risiko.mjs [<zielordner>]        (Standard: offline/kompass)
// Prävention nach bewährten Ansätzen: Lebenskompetenzen, soziale Normen richtigstellen, Nein sagen üben.
// Schutzregeln: keine Abschreckungsbilder, keine Konsum-Details, niemand wird nach eigenem Konsum gefragt, Rollen nur per Karte, Hilfe-Wege auf jeder Kapitel-Schlussseite.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { IPAD_BOX } from './zwickmuehlen.mjs';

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
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '14', thema: 'Risiko', KAP, peep, fussText: 'Du entscheidest. Hilfe: Klassenlehrer/in, SePAS, 116 111, Notruf 112' });

let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

const MATERIAL = [
  ['linie', 'Schilder „kleines Risiko“ und „großes Risiko“', '1.1', 'linie', 1, 'an die Enden einer Linie auf dem Boden'],
  ['wurf', 'Wurf-Linien 1–4', '1.2', 'wurf', 1, 'ein Satz pro Gruppe · auf den Boden legen'],
  ['waage', 'Risiko-Waage', '1.3', 'waage', 1, 'auf A3 vergrößern · eine pro Gruppe'],
  ['mutprobe', 'Mutprobe-Karten', '1.3', 'waage', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['stimme', 'Stimmzettel', '2.1', 'schaetzen', 2, 'vier pro Person · ausschneiden'],
  ['etikett', 'Etiketten für Becher B', '2.2', 'becher', 2, 'eins pro Person · auf kleine Becher kleben'],
  ['mythos', 'Schilder „Mythos“ und „Fakt“', '2.3', 'mythos', 2, 'an zwei gegenüberliegende Wände'],
  ['angebot', 'Angebots-Karten und Themen-Karten', '2.4', 'nein', 2, 'ein Satz pro Dreiergruppe · ausschneiden'],
  ['loot', 'Lootbox-Karten', '3.1', 'loot', 3, 'ein Bogen pro Gruppe = ein Beutel · nur einseitig drucken'],
  ['juwelen', 'Juwelen', '3.1', 'loot', 3, 'ein Streifen (10 Juwelen) pro Person · ausschneiden'],
  ['tricks', 'Trick-Karten und Fair-Karten', '3.2', 'firma', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['screen', 'Spiel-Bildschirm', '3.2', 'firma', 3, 'einer pro Gruppe'],
  ['rollen', 'Rollen-Karten „Allein oder mit Partner?“', '4.1', 'partner', 4, 'ein Satz pro Gruppe · ausschneiden'],
  ['plan', 'Plan-Kärtchen', '4.2', 'plan', 4, 'eins pro Person · ausschneiden'],
  ['stationen', 'Stations-Karten', '4.3', 'parcours', 4, 'eine pro Station · groß sichtbar hinlegen'],
  ['handy', 'Papier-Handy', '4.3', 'parcours', 4, 'eins für die Notruf-Station · ausschneiden'],
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte Kapitel 1
// Risiko-Linie: [Zeichen, Idee, Vorschlag g = gut, n = unnötig, d = kommt drauf an]
const LINIE = [
  ['🎤', 'Beim Schulfest am Mikrofon einen Witz erzählen', 'g'],
  ['🛴', 'Im Dunkeln ohne Licht mit dem Roller über die Straße fahren', 'n'],
  ['🏊', 'Zum ersten Mal vom 5-Meter-Turm springen. Der Bademeister schaut zu.', 'g'],
  ['🧊', 'Auf einen zugefrorenen Weiher gehen. Niemand weiß, wie dick das Eis ist.', 'n'],
  ['🌳', 'Allein im Wald auf einen hohen Baum klettern', 'd'],
  ['🙋', 'Vor allen sagen: „Ich finde das nicht witzig.“', 'g'],
  ['🚲', 'Ohne Helm mit dem Fahrrad zum Bäcker um die Ecke', 'd'],
  ['🚌', 'Zum ersten Mal allein mit dem Bus in die Stadt fahren', 'g'],
];
const KLEINER = [['🦺', 'Schutz', 'Helm, Seil, Licht'], ['🏋️', 'Übung', 'erst klein anfangen'], ['📍', 'Jemand weiß Bescheid', 'wo ich bin, was ich mache']];
// Mutprobe-Karten: [Zeichen, Ort, Mutprobe, Vorschlag, Wechsel-Frage]
const MUTPROBEN = [
  ['🌉', 'Auf dem Ausflug', 'Setz dich für ein Foto auf das Geländer der Aussichtsplattform.', 'n', 'Und wenn das Geländer nur einen Meter über einer Wiese ist?'],
  ['🎸', 'Beim Schulkonzert', 'Wetten, du traust dich nicht, ein Solo zu singen?', 'g', 'Und wenn alle es filmen und posten?'],
  ['🏊', 'Im Freibad', 'Spring vom 5-Meter-Turm. Du bist erst einmal vom 3er gesprungen.', 'd', 'Und wenn der Bademeister gerade nicht hinschaut?'],
  ['🚲', 'Auf dem Heimweg', 'Zu zweit auf einem Fahrrad den steilen Weg runter, ohne Helm.', 'n', 'Und wenn es nur 50 Meter bis nach Hause sind?'],
  ['🗳️', 'In der Schule', 'Kandidier für die Schülervertretung und halte eine kurze Rede.', 'g', 'Und wenn deine Freunde dich dafür auslachen?'],
  ['🌶️', 'Im Netz', 'Iss für eine Challenge etwas extrem Scharfes und film dich dabei.', 'd', 'Und wenn du Scharfes sonst auch gern isst?'],
];
const WAAGE_FRAGEN = [['💥', 'Was kann passieren?', 'Denk an das Schlimmste, das passieren kann.'], ['🩹', 'Wie schlimm wäre das?', 'Kann man es wieder gutmachen?'], ['⚖️', 'Lohnt es sich?', 'Was gewinne ich wirklich?']];
const AUSSTIEG = [['🚪', '„Ohne mich.“'], ['⚠️', '„Das ist mir zu gefährlich.“'], ['⬇️', '„Ich warte unten.“'], ['🚶', '„Ich geh schon mal vor.“'], ['🏥', '„Ich hab keine Lust auf Krankenhaus.“'], ['🍦', '„Kommt, wir holen lieber ein Eis.“']];
const TOENE = [['🐭', 'leise und unsicher'], ['🦁', 'laut und wütend'], ['🌳', 'ruhig und fest']];

// ---------------------------------------------------------------- Inhalte Kapitel 2
// Schätz-Runde: WHO-Studie HBSC 2021/22 (44 Länder), 15-Jährige, letzte 30 Tage: E-Zigarette 20 %, Zigarette 15 %, Alkohol 37 %
const SCHAETZEN = [['💨', '… gevapt', '2'], ['🚬', '… Zigaretten geraucht', '1 bis 2'], ['🍺', '… Alkohol getrunken', 'knapp 4']];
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
const ANGEBOTE = [
  ['🥤', 'Auf einer Feier', 'Probier mal, da ist was drin.'], ['💨', 'An der Bushaltestelle', 'Zieh mal, schmeckt nach Melone.'],
  ['🚬', 'Auf dem Schulweg', 'Willst du eine? Nur eine.'], ['🍺', 'Beim Grillfest', 'Ein Schluck Bier ist doch nichts.'],
  ['🍹', 'Am Geburtstag', 'Das schmeckt wie Limo, echt.'], ['💨', 'Hinter der Sporthalle', 'Alle haben schon mal gezogen, nur du nicht.'],
  ['🌙', 'Am Handy', 'Heute Abend bei mir. Bring was zu trinken mit.'], ['🎮', 'Beim Spieleabend', 'Wer verliert, muss einen Schluck trinken.'],
];
const THEMA = ['Hast du das Spiel gestern gesehen?', 'Kommst du mit zum Kuchen?', 'Welche Musik ist das?', 'Wann fährt dein Bus?'];
const NEIN_ARTEN = [['💬', 'mit Worten', '„Nein danke.“ und Thema wechseln'], ['🙅', 'ohne Worte', 'Kopf schütteln, Hand heben, gehen'], ['😄', 'mit Humor', '„Nee, ich bleib bei Cola.“']];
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
// Ampel: [Situation, Vorschlag g/y/r, Hinweis]
const AMPEL = [
  ['Mateo spielt am Samstag zwei Stunden mit Freunden online. Danach geht er zum Training.', 'g', ''],
  ['Inès spielt oft länger als geplant. Die Hausaufgaben macht sie dann sehr spät.', 'y', ''],
  ['Jonas spielt jede Nacht heimlich bis 3 Uhr. In der Schule schläft er ein.', 'r', ''],
  ['Lina spielt in den Ferien einen ganzen Tag mit ihrer Cousine ein neues Spiel.', 'g', 'ein Tag, zusammen: grün. Jeden Tag so: gelb.'],
  ['Tim spielt nur 30 Minuten am Tag. Aber jede Woche gibt er sein ganzes Taschengeld für Skins aus.', 'y', 'wenig Zeit, aber viel Geld: gelb bis rot.'],
  ['Ben wird richtig wütend, wenn er das Spiel ausmachen soll. Dann hört er doch auf.', 'y', ''],
  ['Amira hat heimlich mit der Karte ihres Vaters 80 Euro für Lootboxen ausgegeben.', 'r', ''],
  ['Elif stellt sich einen Wecker und hört nach einer Stunde auf.', 'g', ''],
];
const WARNZEICHEN = [['⏳', 'oft länger als geplant'], ['😠', 'ohne Spiel gereizt'], ['😴', 'Schlaf, Schule, Freunde leiden'], ['🤫', 'heimlich Geld ausgeben']];

// ---------------------------------------------------------------- Inhalte Kapitel 4
const DRAENGEL = ['Komm mit!', 'Alle machen mit!', 'Sei kein Spielverderber!'];
const PLAN3 = [['💬', 'Ein Satz', '„Wenn mir jemand etwas anbietet, dann sage ich …“'], ['🤝', 'Ein Partner', '„Wir halten zusammen. Wenn einer geht, geht der andere mit.“'], ['🚪', 'Ein Ausgang', 'Codewort mit der Familie, Bus-Zeit kennen, einfach gehen']];
const MEIN_SATZ = ['Nein danke.', 'Ohne mich.', 'Ich hab morgen Training.', 'Ich bleib bei Cola.', 'Das ist nichts für mich.', 'Ich muss gleich los.'];
const PARTNER_ZEICHEN = [['💬', '„Kommst du mit zum Bus?“'], ['👂', 'am Ohrläppchen ziehen'], ['📱', 'Nachricht mit 🍕'], ['👟', 'Schuh neu binden']];
const AUSGANG = [['🔑', 'Codewort mit der Familie'], ['🚌', 'Bus-Zeiten kennen'], ['🚗', 'Jemand holt mich ab'], ['🚶', 'Ich gehe einfach']];
const STATIONEN = [
  ['🌭', 'Im Garten bei einer Feier', 'Hier, ein Bier. Alle trinken eins.'],
  ['🛹', 'Im Skatepark', 'Spring über die Treppe. Ohne Helm, sonst zählt es nicht.'],
  ['🚏', 'An der Bushaltestelle', 'Zieh mal an meiner Vape. Nur einmal.'],
  ['🎡', 'Auf der Schueberfouer', 'Wir klettern über das Gitter hinter die Fahrgeschäfte. Kommst du?'],
];
const NOTRUF = [['📍', 'Wo?', 'Adresse, Ort'], ['❓', 'Was ist passiert?', 'kurz sagen'], ['👥', 'Wie viele?', 'Personen'], ['🙋', 'Wer ruft an?', 'dein Name'], ['⏸️', 'Warten!', 'auf Fragen, nicht auflegen']];
const JA_LISTE = [['⚽', 'Fußball'], ['🎬', 'Kino'], ['🍕', 'zusammen kochen'], ['🎮', 'spielen, mit Wecker'], ['🎵', 'Musik machen'], ['🚴', 'Radtour mit Helm'], ['🏊', 'Schwimmbad'], ['🎨', 'malen'], ['📸', 'Fotos machen'], ['🛹', 'Skatepark mit Helm'], ['🎲', 'Brettspiele'], ['🎤', 'Karaoke']];
const HILFE = [['🧑‍🏫', 'Klassenlehrerin oder Klassenlehrer', 'jeden Schultag'], ['🧡', 'SePAS in deiner Schule', 'Raum:'], ['📞', 'Kinder- und Jugendtelefon 116 111', 'kostenlos und anonym, auch wenn du schwer aufhören kannst'], ['💻', 'BEE SECURE Helpline 8002 1234', 'bei Problemen im Netz, kostenlos und anonym'], ['🚨', 'Notruf 112 · Polizei 113', 'wenn jemand verletzt ist oder nicht richtig wach wird']];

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
/* Fassung 6 */
.schaetz { display: grid; gap: 1.6mm; background: var(--kz); border-radius: 3.5mm; padding: 2.6mm 4mm; flex: none; }
.schaetz > div { display: grid; grid-template-columns: 8mm 46mm 1fr; gap: 2mm; align-items: center; }
.schaetz .e { font-size: 15pt; text-align: center; } .schaetz b { font: 700 11pt 'Bricolage'; color: var(--k); }
.schaetz .leute { display: flex; gap: 1.6mm; } .schaetz .leute i { width: 7.5mm; height: 7.5mm; border-radius: 50%; border: 0.45mm solid var(--k); background: #fff; display: inline-block; }
.kopfstand { transform: rotate(180deg); font-size: 9pt; color: var(--leise); background: var(--sanft); border-radius: 2.5mm; padding: 1.8mm 3mm; flex: none; }
.toene { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.toene > span { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 2mm 3mm; display: flex; gap: 2mm; align-items: center; font-weight: 700; font-size: 10.5pt; }
.toene .e { font-size: 16pt; } .toene i { width: 5mm; height: 5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; margin-left: auto; flex: none; }
.becher .rz { display: grid; grid-template-columns: 22mm 1fr; gap: 1mm 2mm; align-items: center; font-size: 9pt; font-weight: 700; color: var(--leise); margin-top: 1mm; }
.becher .rz .punkte { margin-top: 0; } .becher .punkte span { width: 6.4mm; height: 6.4mm; font-size: 9pt; }
.nein-arten { display: grid; flex: none; }
.nein-arten > div { display: grid; grid-template-columns: 9mm 32mm 1fr auto; gap: 2.5mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.6mm 0; font-size: 10pt; }
.nein-arten .e { font-size: 15pt; text-align: center; } .nein-arten b { font: 700 11pt 'Bricolage'; color: var(--k); } .nein-arten .h { color: var(--leise); font-size: 9.4pt; }
.nein-arten .punkte { margin-top: 0; } .nein-arten .punkte span { width: 6.4mm; height: 6.4mm; font-size: 9pt; }
.kleiner { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.kleiner > div { background: var(--kz); border-radius: 3mm; padding: 2mm 3mm; display: grid; grid-template-columns: 9mm 1fr; gap: 0 2mm; align-items: center; }
.kleiner .e { font-size: 16pt; grid-row: span 2; text-align: center; } .kleiner b { font: 700 10.5pt 'Bricolage'; color: var(--k); } .kleiner span.t { font-size: 9pt; color: var(--leise); }
.satz.voll { white-space: normal; } .satz.voll > b { flex: none; }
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
const merksatz = (t) => `<div class="merk">${t}</div>`;
const FARB3 = ['#d4446c', '#e08a0b', '#0e8a73'];
const FARB4 = ['#2f7fbf', '#5a4fcf', '#e08a0b', '#0e8a73'];


// ---------------------------------------------------------------- Heft
const pkt = (n = 5) => `<div class="punkte">${Array.from({ length: n }, (_, i) => `<span>${i + 1}</span>`).join('')}</div>`;
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Risiken einschätzen, Fakten kennen, Spiele durchschauen und mit Plan Nein sagen', [['g:u-yusuf', 80], ['a:u-finn', 70], ['n:u-ines', 80], ['g:u-lio', 60], ['a:u-lea', 80], ['d:u-noah', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Mut ist gut. Aber nicht jede Mutprobe ist mutig. Manche Risiken lassen dich wachsen, andere können dir schaden. In diesem Kapitel stellst du dich auf eine Risiko-Linie, testest im Wurf-Experiment, ob Zuschauer dich verändern, und wiegst Mutproben auf der Risiko-Waage. Zum Schluss findest du deinen Satz zum Aussteigen.', [
    ['1.1', 'Die Risiko-Linie', meta(['uhr', '20 Min'], ['raum', 'Raum'])],
    ['1.2', 'Das Wurf-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.3', 'Die Risiko-Waage', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'])],
    ['1.4', 'Füße am Boden, Satz bereit', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'])],
  ], 'Lohnt sich das Risiko?', 'd:k1-kopf'));

  s.push(seite(1, `${merk('linie')}
    ${ueb('1.1', 'Die Risiko-Linie', meta(['uhr', '20 Min'], ['raum', 'Raum']))}
    <p class="lead">Ein Risiko heißt: Etwas kann schiefgehen. Aber Risiko ist nicht gleich Risiko. Stellt euch auf und findet es heraus.</p>
    ${aktion('raum', `So geht es ${mat(M.linie)}`, ['Quer durch den Raum liegt eine Linie. An einem Ende steht 🟢 <b>kleines Risiko</b>, am anderen 🔴 <b>großes Risiko</b>.', 'Eine Idee wird vorgelesen. Stell dich auf die Linie: Wie groß ist das Risiko? Eure Lehrerin oder euer Lehrer stellt sich mit auf.', 'Dann die zweite Frage: Gutes Risiko? Arme hoch 🌱. Unnötiges Risiko? In die Hocke ⚠️. Kommt drauf an? Hände in die Hüften 🤔.', 'Kreuz danach in der Tabelle an, wo du warst.'])}
    <table class="tab"><thead><tr><th></th><th></th><th></th><th><span class="e">🟢</span>klein</th><th><span class="e">🟡</span>mittel</th><th><span class="e">🔴</span>groß</th><th><span class="e">🌱</span>gut</th><th><span class="e">⚠️</span>unnötig</th><th><span class="e">🤔</span>drauf an</th></tr></thead><tbody>
      ${LINIE.map(([e, t], i) => `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td>${esc(t)}</td>${'<td class="c"><i></i></td>'.repeat(6)}</tr>`).join('')}
    </tbody></table>
    ${teil('!', 'Kommt drauf an? Diese drei Dinge machen ein Risiko kleiner.')}
    <div class="kleiner">${KLEINER.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span class="t">${esc(b)}</span></div>`).join('')}</div>
    ${wissen('Ein <b>gutes Risiko</b> lässt dich wachsen, auch wenn es mal schiefgeht: Du wirst mutiger und lernst etwas. Ein <b>unnötiges Risiko</b> kann dir schaden, und du gewinnst fast nichts. Darum: Mutig sein heißt nicht, alles zu machen.')}
  `));

  s.push(seite(1, `${merk('wurf')}
    ${ueb('1.2', 'Das Wurf-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Ein Spiel mit Papierkugeln. Je weiter hinten du stehst, desto mehr Punkte gibt es. Aber desto schwerer triffst du. Wählst du anders, wenn andere zuschauen und rufen?</p>
    ${vorhersage('Mit Zuschauern wähle ich …', ['weiter vorn', 'gleich', 'weiter hinten'])}
    ${aktion('gruppe', `So geht es ${mat(M.wurf)}`, ['Vor dem Korb liegen vier Linien. Ein Treffer von Linie 1 bringt 1 Punkt, von Linie 4 bringt er 4 Punkte.', '<b>Allein:</b> Die anderen drehen sich um. Du wählst still eine Linie und wirfst drei Kugeln.', '<b>Mit Zuschauern:</b> Alle schauen zu und rufen: „Weiter hinten! Trau dich!“ Du wählst wieder eine Linie. Drei Würfe.', 'Damit der Test fair ist, beginnt die Hälfte von euch mit Zuschauern. Zu dritt wirft eure Lehrerin oder euer Lehrer mit.'])}
    <div class="mass2">
      <span></span><span class="k">meine Linie (1–4)</span><span class="k">Treffer (von 3)</span><span class="k">Punkte</span>
      <span><span class="e">🧍</span> <b>allein</b></span><span class="z"><i></i></span><span class="z"><i></i></span><span class="z"><i></i></span>
      <span><span class="e">👥</span> <b>mit Zuschauern</b></span><span class="z"><i></i></span><span class="z"><i></i></span><span class="z"><i></i></span>
    </div>
    ${ankreuzen('Ich habe angefangen:', ['allein', 'mit Zuschauern'])}
    <div class="ankreuzen">${feld('Bei uns gingen mit Zuschauern weiter nach hinten:', 'von', 12)}${feld('', 'Personen', 12)}</div>
    ${wissen('Forscher ließen Jugendliche und Erwachsene ein Auto-Spiel am Computer spielen (Gardner und Steinberg, 2005). Wenn Freunde zuschauten, gingen Jugendliche viel mehr Risiken ein. Bei Erwachsenen war das kaum so. In deinem Alter reagiert das Gehirn stark auf Anerkennung.')}
    ${teil('!', 'Du weißt jetzt, wie es sich anfühlt, wenn alle rufen. Wo könnte dir das im echten Leben passieren?')}
    <div class="satz voll"><b style="color:var(--k)">Hier frage ich mich: Würde ich das auch allein machen?</b><span class="l"></span></div>
    <div class="satz"><span class="l"></span></div>
  `));

  s.push(seite(1, `${merk('waage')}
    ${ueb('1.3', 'Die Risiko-Waage', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Vor einer Mutprobe hilft eine Waage im Kopf. Drei Fragen, ein paar Sekunden.</p>
    ${bunt(WAAGE_FRAGEN, FARB3)}
    <div class="zwei" style="grid-template-columns:1fr 58mm;align-items:center">
      ${aktion('karten', `So geht es ${mat(M.waage, M.mutprobe)}`, ['Legt die Waage auf den Tisch. Ihr braucht zehn kleine Steine, zum Beispiel Radiergummis.', 'Zieht eine Mutprobe-Karte. Jede Person trägt erst still ihre Zahlen ein: Gefahr 0 bis 5, Gewinn 0 bis 5.', 'Dann legt ihr zusammen Steine auf die Waage. Nicht einig? Jede Person sagt einen Satz, warum.', 'Eure Lehrerin oder euer Lehrer stellt eine Wechsel-Frage. Ändert sich die Waage?'])}
      <div class="bild">${waageSvg()}</div>
    </div>
    <table class="tab"><thead><tr><th></th><th></th><th style="text-align:left">Mutprobe</th><th><span class="e">⚠️</span>Gefahr 0–5</th><th><span class="e">🌱</span>Gewinn 0–5</th><th><span class="e">⚖️</span>lohnt sich?</th><th><span class="e">🔄</span>Wechsel-Frage: anders?</th></tr></thead><tbody>
      ${MUTPROBEN.map(([e, o, t], i) => `<tr><td class="n">${i + 1}</td><td class="e">${e}</td><td><b>${o}:</b> ${esc(t)}</td><td class="z"><i></i></td><td class="z"><i></i></td><td class="amp gut"><i>👍</i><i>👎</i></td><td class="c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Bei einer Mutprobe ist die Gefahr oft groß und der Gewinn klein: ein Video, ein Spruch, ein paar Sekunden Applaus. Wenn etwas passiert, kann man es oft nicht wieder gutmachen. Aber nicht jede Mutprobe ist schlecht. Und eine kleine Änderung kann die Waage kippen.')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Füße am Boden, Satz bereit', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Wenn alle drängen, klopft das Herz, und der Kopf wird leer. Mit festen Füßen und einem fertigen Satz steigst du sicher aus.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Alle stehen im Kreis. Eure Lehrerin oder euer Lehrer ruft wie eine Gruppe: „Mach schon! Trau dich!“', 'Spür nach: Wie schnell klopft dein Herz? Wo spürst du die Aufregung?', 'Drück die Füße fest in den Boden. Atme langsam aus, länger als du einatmest. Dreimal.', 'Jetzt sagen alle zusammen, ruhig und fest: „Ohne mich.“'])}
      ${peep('h:k3-kopf', 48)}
    </div>
    ${ankreuzen('Nach dem Atmen fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Mein Satz zum Aussteigen. Kreuz einen oder zwei an.')}
    ${tickliste(AUSSTIEG, 2)}
    ${teil('?', 'Die Ton-Probe: Sag deinen Satz auf drei Arten. Die anderen zeigen: Was wirkt am stärksten? Kreuz an.')}
    <div class="toene">${TOENE.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}<i></i></span>`).join('')}</div>
    ${regel('Aussteigen ist nicht feige. Es ist deine Entscheidung.')}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich kann ein gutes von einem unnötigen Risiko unterscheiden.', 'Ich kenne die drei Fragen der Risiko-Waage.', 'Ich habe einen Satz, mit dem ich aussteige.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Zigaretten, Vapes und Alkohol begegnen dir auf Feiern, im Netz und vielleicht auf dem Schulhof. Hier gibt es Fakten ohne Panik. Ihr schätzt, wie viele in eurem Alter wirklich mitmachen, testet in einem Becher-Experiment die Tricks der Werbung und übt: Nein danke reicht.', [
    ['2.1', 'Schätzen und geheim abstimmen', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['2.2', 'Das Becher-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['2.3', 'Mythos oder Fakt? Der Lauf', meta(['uhr', '25 Min'], ['raum', 'Raum'])],
    ['2.4', 'Die Nein-danke-Runde', meta(['uhr', '25 Min'], ['gruppe', 'zu dritt'])],
  ], 'Was steckt wirklich drin?', 'h:k1-kopf'));

  s.push(seite(2, `${merk('schaetzen')}
    ${ueb('2.1', 'Schätzen und geheim abstimmen', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Viele glauben: Fast alle in meinem Alter rauchen, vapen oder trinken. Stimmt das? Erst schätzt du. Dann kommt die Antwort aus einer großen Studie.</p>
    ${teil(1, 'Schätz: Von 10 Jugendlichen mit 15 Jahren haben in den letzten 30 Tagen …')}
    <div class="schaetz">${SCHAETZEN.map(([e, t]) => `<div><span class="e">${e}</span><b>${t}</b><span class="leute">${'<i></i>'.repeat(10)}</span></div>`).join('')}
      <p class="klein">Mal so viele Kreise aus, wie du schätzt.</p></div>
    <div class="kopfstand"><b>Auflösung:</b> Eine Studie der WHO hat 2022 in 44 Ländern gefragt (HBSC). Von 10 Jugendlichen mit 15 Jahren hatten in den letzten 30 Tagen etwa 2 gevapt, etwa 1 bis 2 Zigaretten geraucht und knapp 4 Alkohol getrunken. Bei Jüngeren sind es weniger.</div>
    ${ankreuzen('Ich habe geschätzt:', ['zu viel', 'ungefähr richtig', 'zu wenig'])}
    ${teil(2, `Was denkt unsere Gruppe? Geheim abstimmen ${mat(M.stimme)}`)}
    <p>Trag zuerst deine Vorhersage ein. Dann kreuzt jede Person auf einem Stimmzettel geheim Ja oder Nein an und faltet ihn. Eure Lehrerin oder euer Lehrer mischt und zählt.</p>
    <table class="tab"><thead><tr><th></th><th></th><th>Vorhersage:<br>so viele Ja</th><th>Ergebnis:<br>so viele Ja</th></tr></thead><tbody>
      ${UMFRAGE.map((t, i) => `<tr><td class="n">${i + 1}</td><td>„${esc(t)}“</td><td class="z"><i style="border-color:#a35f00;background:#fdf0d8"></i></td><td class="z"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Die meisten Jugendlichen in deinem Alter haben im letzten Monat nicht geraucht, nicht gevapt und keinen Alkohol getrunken. Viele schätzen das viel zu hoch. Wer glaubt, dass „alle“ es machen, spürt mehr Druck. <b>Wer Nein sagt, ist in guter Gesellschaft.</b>')}
  `));

  s.push(seite(2, `${merk('becher')}
    ${ueb('2.2', 'Das Becher-Experiment', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Zwei Becher, zwei Schlucke. Welcher schmeckt dir besser? Ein Test für deine Zunge und für deinen Kopf.</p>
    ${vorhersage('Bekommt der bunte Becher B mehr Punkte?', ['ja', 'gleich viel', 'nein'])}
    ${aktion('stern', `So geht es ${mat(M.etikett)}`, ['<b>Runde 1:</b> Du bekommst zwei kleine Becher. A ist weiß, B ist bunt mit Etikett. Probier A und gib 1 bis 5 Punkte. Trink einen Schluck Wasser. Dann B.', '<b>Runde 2, blind:</b> Augen zu. Du bekommst beide Getränke noch einmal, erst A, dann B. Gib wieder Punkte.', 'Eure Lehrerin oder euer Lehrer verrät, was drin war.', 'Wer nicht probieren will, beobachtet und zählt mit.'])}
    <div class="becher">
      <div style="background:#f3f5f8">${becherSvg(false)}<div><b>Becher A</b><div class="rz"><span>mit Bild</span>${pkt()}<span>blind</span>${pkt()}</div></div></div>
      <div style="background:var(--kz)">${becherSvg(true)}<div><b>Becher B</b><div class="rz"><span>mit Bild</span>${pkt()}<span>blind</span>${pkt()}</div></div></div>
    </div>
    ${ankreuzen('Bei mir:', ['B war nur mit Bild besser', 'kein Unterschied', 'A war besser'])}
    ${teil('!', 'Vier Tricks der Hersteller. Kreis ein, welchen Trick Becher B benutzt hat.')}
    ${bunt(TRICKS_WERBUNG, FARB4, 4)}
    ${wissen('Kleine Kinder fanden Pommes leckerer, wenn sie in der Tüte einer bekannten Fast-Food-Kette lagen (Robinson und andere, 2007). Verpackung und Werbung verändern, wie wir etwas erleben. Darum sind Vapes bunt und süß, und Alkohol wird mit Party und Sommer gezeigt. <b>Frag dich: Wer verdient daran?</b>')}
  `));

  s.push(seite(2, `${merk('mythos')}
    ${ueb('2.3', 'Mythos oder Fakt? Der Lauf', meta(['uhr', '25 Min'], ['raum', 'Raum']))}
    <p class="lead">An einer Wand hängt „Mythos 🧚“, an der anderen „Fakt ✅“. Eine Aussage wird vorgelesen. Lauf zu der Seite, die du glaubst. Dann kommt die Lösung. ${mat(M.mythos)}</p>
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

  s.push(seite(2, `${merk('nein')}
    ${ueb('2.4', 'Die Nein-danke-Runde', meta(['uhr', '25 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Du musst nichts erklären. <b>Nein danke reicht.</b> Dann redest du über etwas anderes.</p>
    ${bunt([['🙂', '„Nein danke.“', 'kurz und freundlich'], ['🔄', 'Thema wechseln', '„Hast du das Spiel gestern gesehen?“'], ['🔁', 'Wenn nötig: wiederholen', '„Nein danke.“ Oder gehen.']], ['#0e8a73', '#5a4fcf', '#e08a0b'])}
    ${aktion('gruppe', `So geht die Runde zu dritt ${mat(M.angebot)}`, ['A zieht eine Angebots-Karte und liest nur den Satz vor. B antwortet. C ist Ohrenzeuge.', 'B sagt Nein und wechselt das Thema. A darf einmal „Ach komm!“ sagen. B bleibt beim Nein.', 'C sagt, was gut geklungen hat. Dann tauscht ihr die Rollen.', 'Als B probierst du drei Arten. Kreis danach ein, wie leicht es war: 1 = schwer, 5 = leicht.'])}
    <div class="nein-arten">${NEIN_ARTEN.map(([e, t, h]) => `<div><span class="e">${e}</span><b>${t}</b><span class="h">${esc(h)}</span>${pkt()}</div>`).join('')}</div>
    ${teil('!', 'Mein Nein-Satz. Kreuz einen oder zwei an.')}
    ${tickliste(NEIN_SAETZE, 3)}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich weiß: Die meisten in meinem Alter machen nicht mit.', 'Ich erkenne Tricks, mit denen Hersteller junge Kunden locken.', 'Ich kann „Nein danke“ sagen und das Thema wechseln.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Spielen macht Spaß. Aber viele Spiele sind so gebaut, dass du immer weiterspielst und Geld ausgibst. In diesem Kapitel spielt ihr ein Lootbox-Spiel mit Papierkarten, werdet selbst zur Spielefirma und baut Tricks ein. Dann macht ihr das Spiel fair, übt das Aufhören mit dem Wecker und lernt Warnzeichen kennen.', [
    ['3.1', 'Das Lootbox-Spiel', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'])],
    ['3.2', 'Wir sind eine Spielefirma', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'])],
    ['3.3', 'Der Wecker und mein Spiel-Plan', meta(['uhr', '20 Min'], ['paar', 'zu zweit'], ['allein', 'allein'])],
    ['3.4', 'Die Warnzeichen-Ampel', meta(['uhr', '15 Min'], ['raum', 'Raum'])],
  ], 'Wer bestimmt, wie lange ich spiele: ich oder das Spiel?', 'n:k4-kopf'));

  s.push(seite(3, `${merk('loot')}
    ${ueb('3.1', 'Das Lootbox-Spiel', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">In einem Beutel liegen 20 Karten. Nur eine davon ist die goldene Krone. Jeder Zug kostet Juwelen. Wie viele Züge brauchst du?</p>
    <div class="loot">${LOOT.flatMap(([e, , n, f]) => Array(n).fill(`<span style="background:${f}33;border:0.4mm solid ${f}">${e}</span>`)).join('')}</div>
    ${vorhersage('Die goldene Krone bekomme ich …', ['mit meinen 10 Juwelen', 'erst später', 'gar nicht'])}
    ${aktion('wuerfel', `So geht es ${mat(M.loot, M.juwelen)}`, ['Jede Person hat 10 Juwelen. Ein Zug kostet 2 Juwelen. Eure Lehrerin oder euer Lehrer ist die Bank.', 'Reihum: 2 Juwelen bezahlen, ohne Hinschauen eine Karte ziehen, allen zeigen.', 'Die Karte kommt zurück in den Beutel. Gut mischen. Mach einen Strich bei deiner Karte.', 'Du darfst jederzeit aufhören. Ruft die Bank „Angebot!“, gilt kurz: 3 Züge für 5 Juwelen.'])}
    <div class="strich">${LOOT.map(([e, t, n]) => `<div><span class="e">${e}</span><b>${t}</b><small>${n} von 20 Karten</small><i></i></div>`).join('')}</div>
    <div class="ankreuzen">${feld('Ich habe ausgegeben:', 'Juwelen', 14)}${feld('1 Juwel = 1 Euro, also:', 'Euro', 14)}</div>
    ${ankreuzen('Nach einem blauen Schal (fast!) wollte ich:', ['unbedingt weiter', 'ein bisschen weiter', 'aufhören'])}
    ${teil('!', 'Rechne nach: Im Schnitt braucht man 20 Züge für eine Krone.')}
    <div class="rechnen" style="grid-template-columns:1fr 1fr"><span>20 Züge × 2 Juwelen = <i></i> Juwelen</span><span>Das sind <i></i> Euro für eine Krone.</span></div>
    ${wissen('<b>Lootbox heißt: Geld rein, Zufall raus.</b> Jeder Zug ist neuer Zufall. Der Beutel merkt sich deine Nieten nicht. Mit 10 Juwelen bekommt nur etwa jede vierte oder fünfte Person die Krone. Ein „Fast-Gewinn“ macht trotzdem Lust auf mehr. Wer viel Geld für Lootboxen ausgibt, hat öfter auch Probleme mit Glücksspiel (Zendle und Cairns, 2018).')}
  `));

  s.push(seite(3, `${merk('firma')}
    ${ueb('3.2', 'Wir sind eine Spielefirma', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Heute seid ihr auf der anderen Seite. Eure Firma will, dass die Spieler nie aufhören und viel kaufen. Welche Tricks baut ihr ein?</p>
    ${aktion('karten', `So geht es ${mat(M.tricks, M.screen)}`, ['Zieht vier Trick-Karten. Erfindet einen Namen für euer Spiel und malt den Startbildschirm auf den Spiel-Bildschirm.', 'Eine Person stellt das Spiel in einer Minute vor. Bei jedem Trick rufen die anderen und eure Lehrerin oder euer Lehrer laut: „Trick!“', '<b>Umbau:</b> Tauscht zwei Trick-Karten gegen zwei Fair-Karten. Was ändert sich für die Spieler?', 'Stellt euer faires Spiel in einem Satz vor.'])}
    ${teil(1, 'Diese Tricks hat unser Spiel. Kreuz an.')}
    <div class="kraster">${SPIEL_TRICKS.map(([e, w, s2]) => `<div><span class="e">${e}</span><span>${esc(w)}<small>${esc(s2)}</small></span><i></i></div>`).join('')}</div>
    ${teil(2, 'Diese Fair-Karten haben wir beim Umbau genommen. Kreuz an.')}
    <div class="kraster" style="grid-template-columns:repeat(3,minmax(0,1fr))">${SPIEL_FAIR.map(([e, w, s2]) => `<div><span class="e">${e}</span><span>${esc(w)}<small>${esc(s2)}</small></span><i></i></div>`).join('')}</div>
    ${teil(3, 'Und jetzt? Verdient eure Firma mit dem fairen Spiel noch genug?')}
    ${ankreuzen('Ich glaube:', ['ja', 'weniger, aber genug', 'nein'])}
    ${wissen('<b>Nicht du bist schwach. Das Spiel ist so gebaut.</b> Wer Tricks einmal selbst gebaut hat, erkennt sie leichter. Das hat man mit einem Spiel über Falschnachrichten gezeigt (Roozenbeek und van der Linden, 2019). Faire Spiele lassen dich selbst entscheiden.')}
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Der Wecker und mein Spiel-Plan', meta(['uhr', '20 Min'], ['paar', 'zu zweit'], ['allein', 'allein']))}
    <p class="lead">Aufhören ist am schwersten, wenn es gerade spannend ist. Darum übt ihr es: mit einem echten Spiel und einem Wecker.</p>
    ${aktion('uhr', 'Das Wecker-Spiel (zu zweit)', ['Spielt Schere, Stein, Papier. Wer zuerst drei Mal gewinnt, gewinnt die Runde. Dann sofort die nächste Runde. Zu dritt ist eine Person Schiedsrichter.', 'Nach drei Minuten klingelt der Wecker. Regel: Die Runde zu Ende spielen, dann Hände auf den Tisch.', 'Wer hat es geschafft, an einem guten Punkt aufzuhören?'])}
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

  s.push(seite(3, `${merk('ampel')}
    ${ueb('3.4', 'Die Warnzeichen-Ampel', meta(['uhr', '15 Min'], ['raum', 'Raum']))}
    <p class="lead">Viel spielen ist nicht automatisch schlimm. Hast du das Spiel im Griff, oder hat das Spiel dich im Griff? Zeig mit dem Körper: 🟢 Daumen hoch: okay. 🟡 Hand waagrecht: Achtung. 🔴 Arme kreuzen: Warnzeichen. Dann kreis die Farbe ein.</p>
    <table class="tab"><tbody>
      ${AMPEL.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="amp"><i style="border-color:#0e8a73;background:#dcf2ec"></i><i style="border-color:#e0a800;background:#fdf0d8"></i><i style="border-color:#d4446c;background:#fbe3ea"></i></td></tr>`).join('')}
    </tbody></table>
    <div class="ideen"><span class="lab">Warnzeichen</span>${WARNZEICHEN.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}</span>`).join('')}</div>
    <div class="zwei" style="grid-template-columns:1fr 22mm;align-items:center">
      ${aktion('herz', 'Wenn Ausmachen schwerfällt: der Fünf-Finger-Atem', 'Fahr mit dem Zeigefinger die Finger der anderen Hand entlang. Finger hoch: einatmen. Finger runter: ausatmen. Fünf ruhige Atemzüge. Dann aus.')}
      <div class="bild">${handAtemSvg()}</div>
    </div>
    ${regel('Warnzeichen bei dir? Rede mit jemandem, dem du vertraust. Es ist nicht deine Schuld.')}
    <div style="flex:1"></div>
    ${hilfeLeiste(true)}
    ${check(['Ich weiß: Lootbox heißt Geld rein, Zufall raus.', 'Ich erkenne Tricks, die mich im Spiel halten sollen.', 'Ich habe einen Spiel-Plan und kenne Warnzeichen.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Du willst dazugehören. Das ist ganz normal. Aber dazugehören heißt nicht: alles mitmachen. In diesem Kapitel testet ihr, wie viel leichter Nein mit einem Partner ist. Ihr baut einen Plan aus drei Teilen und probiert ihn im Szenen-Parcours aus. Und ihr übt, wie man im Notfall die 112 anruft.', [
    ['4.1', 'Allein oder mit Partner?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'])],
    ['4.2', 'Die Plan-Werkstatt', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['4.3', 'Der Szenen-Parcours', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
    ['4.4', 'Mein Ja-Plan und der Plan im Kopf', meta(['uhr', '15 Min'], ['allein', 'allein'])],
  ], 'Wie bleibe ich dabei, ohne alles mitzumachen?', 'a:k4-kopf'));

  s.push(seite(4, `${merk('partner')}
    ${ueb('4.1', 'Allein oder mit Partner?', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Nein sagen, wenn alle drängen: Wie fühlt sich das an? Und was ändert sich, wenn eine Person neben dir steht?</p>
    ${vorhersage('Mit Partner ist mein Nein …', ['leichter', 'gleich', 'schwerer'])}
    ${regel('Die Drängler sagen nur die Sätze von ihrer Karte: „' + DRAENGEL.join('“ · „') + '“. Keine Beleidigungen, kein Anfassen. Danach wird die Rolle abgeschüttelt.')}
    ${aktion('gruppe', `So geht es ${mat(M.rollen)}`, ['Rollen per Karte: Eine Person entscheidet (E). Alle anderen drängen (D), auch eure Lehrerin oder euer Lehrer. Die Szene: „Hinter der Turnhalle. Komm, wir probieren die Vape von Jonas’ Bruder!“', '<b>Runde 1:</b> E steht allein. 30 Sekunden drängen, E sagt Nein mit eigenem Satz.', '<b>Runde 2:</b> Eine Person wechselt die Seite. Sie ist jetzt Partner (P), stellt sich neben E und sagt: „Ich bin auch dagegen. Komm, wir gehen.“', 'E trägt ein, wie leicht das Nein war. Dann ist die nächste Person E.'])}
    <div class="mass2" style="grid-template-columns:auto 1fr">
      <span></span><span class="k">Wie leicht war mein Nein? 1 = sehr schwer, 10 = ganz leicht</span>
      <span><span class="e">🧍</span> <b>allein</b></span><span class="z"><i></i>/10</span>
      <span><span class="e">🧍🧍</span> <b>mit Partner</b></span><span class="z"><i></i>/10</span>
    </div>
    <div class="ankreuzen">${feld('Bei uns war es mit Partner leichter für', 'von', 12)}${feld('', 'Personen', 12)}</div>
    ${wissen('In einem berühmten Versuch gaben viele Menschen der Gruppe nach, obwohl sie es besser wussten. Wenn aber nur <b>eine</b> Person auf ihrer Seite war, gaben viel weniger nach (Asch, 1956). Ein Partner macht Nein leichter. Und: Du kannst für andere dieser Partner sein.')}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('g:k2-druck', 42), 'Komm mit! Alle machen mit!', 20)}
      ${sprecher(peep('g:k3-mutig', 42), 'Ich bin auch dagegen. Komm, wir gehen.', 20)}
    </div>
  `));

  s.push(seite(4, `${merk('plan')}
    ${ueb('4.2', 'Die Plan-Werkstatt', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Im Moment geht alles schnell: Alle schauen, das Herz klopft, die Worte fehlen. <b>Den Plan macht man vorher, nicht im Moment.</b> Ein guter Plan hat drei Teile.</p>
    ${bunt(PLAN3, ['#5a4fcf', '#0e8a73', '#d4446c'])}
    ${aktion('paar', `So geht es ${mat(M.plan)}`, ['Allein: Kreis deinen Satz ein. Er soll kurz sein und zu dir passen.', 'Zu zweit: Sprecht ab, dass ihr Partner seid. Zu dritt seid ihr ein Dreier-Team. Wählt ein geheimes Zeichen: Wenn einer gehen will, kommen die anderen mit.', 'Kreuz deinen Ausgang an. Das Codewort machst du zu Hause mit deiner Familie aus.', 'Schreib alles auf dein Plan-Kärtchen. Es passt ins Etui.'])}
    <div class="planzeile"><b>💬 Mein Satz</b>${kreisEin(MEIN_SATZ)}</div>
    <div class="planzeile"><b>🤝 Unser Zeichen</b><div class="zeichen-wahl">${PARTNER_ZEICHEN.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}<i></i></span>`).join('')}</div></div>
    <div class="planzeile"><b>🚪 Mein Ausgang</b><div class="zeichen-wahl">${AUSGANG.map(([e, t]) => `<span><span class="e">${e}</span>${esc(t)}<i></i></span>`).join('')}</div></div>
    ${wissen('Pläne in der Form „Wenn …, dann …“ helfen sehr, das zu tun, was man sich vorgenommen hat (Gollwitzer und Sheeran, 2006). Im schwierigen Moment muss der Kopf nicht lange suchen. Der Plan ist schon da. <b>Ein Satz, ein Partner, ein Ausgang.</b>')}
  `));

  s.push(seite(4, `${merk('parcours')}
    ${ueb('4.3', 'Der Szenen-Parcours', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">Fünf Stationen im Raum. An vier Stationen probiert ihr euren Plan aus. An der fünften übt ihr den Notruf.</p>
    ${aktion('raum', `So geht es (zu dritt) ${mat(M.stationen, M.handy)}`, ['A liest den einen Satz von der Stations-Karte. B antwortet mit dem Plan: Satz, Partner-Zeichen oder Ausgang. C beobachtet.', 'C kreuzt an, welchen Teil des Plans B benutzt hat.', 'Rollen tauschen, bis jeder einmal B war. Dann zur nächsten Station. Seid ihr mehr, beobachten zwei.'])}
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
    ${ueb('4.4', 'Mein Ja-Plan und der Plan im Kopf', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead"><b>Dazugehören heißt nicht: alles mitmachen.</b> Wer zu manchen Sachen Nein sagt, hat Zeit für viele Sachen, zu denen er Ja sagt.</p>
    ${teil(1, 'Das mache ich gern mit Freunden. Kreuz an.')}
    ${tickliste(JA_LISTE, 4)}
    ${teil(2, 'Mein Ja-Plan für diese Woche')}
    <div class="ankreuzen" style="gap:2mm"><b>Ich mache</b><span class="zeile-kurz"></span><b>mit</b><span class="zeile-kurz"></span><b>am</b><span class="zeile-kurz" style="min-width:22mm;flex:0 0 22mm"></span></div>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'Der Plan im Kopf', ['Setz dich bequem hin. Augen zu oder Blick auf den Boden. Atme ruhig.', 'Stell dir die Schueberfouer vor: Lichter, Musik, der Geruch von Waffeln.', 'Jemand bietet dir etwas an, das du nicht willst. Spür kurz die Aufregung. Atme lang aus.', 'Sag ruhig deinen Satz. Geh zu deinem Partner. Ihr geht zusammen weiter.', 'Was hat dir am meisten geholfen: der Satz, der Partner oder der Ausgang?'])}
      ${peep('a:k1-ruhe', 48)}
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

// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 6mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .e { font-family: 'Noto Color Emoji'; font-size: 66pt; line-height: 1; }
.schild2 h1 { font-size: 44pt; } .schild2 p { font-size: 15pt; color: #5b6474; }
.streifen { flex: 1; border-bottom: 0.4mm dashed #8f9a94; display: flex; align-items: center; justify-content: center; gap: 12mm; }
.streifen:last-child { border-bottom: 0; }
.streifen b { font: 700 50pt 'Bricolage'; color: #a35f00; white-space: nowrap; } .streifen span { font-size: 18pt; color: #5b6474; } .streifen .e { font-family: 'Noto Color Emoji'; font-size: 40pt; }
.zettel { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.zettel > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 2.5mm 4mm; display: grid; grid-template-columns: 9mm 1fr; gap: 1mm 3mm; align-items: center; }
.zettel .n { grid-row: span 2; width: 9mm; height: 9mm; border-radius: 50%; background: #0e8a73; color: #fff; display: grid; place-items: center; font: 700 12pt 'Bricolage'; }
.zettel p { font-size: 9.5pt; font-weight: 700; line-height: 1.25; }
.zettel .jn { display: flex; gap: 8mm; font: 700 11pt 'Bricolage'; } .zettel .jn span { display: inline-flex; gap: 2mm; align-items: center; } .zettel .jn i { width: 5.5mm; height: 5.5mm; border: 0.5mm solid #1b2233; border-radius: 1.2mm; display: inline-block; }
.gitter { flex: 1; display: grid; grid-auto-rows: 1fr; }
.juwel { border: 0.3mm dashed #8f9a94; display: grid; place-items: center; align-content: center; gap: .5mm; }
.juwel .e { font-family: 'Noto Color Emoji'; font-size: 18pt; line-height: 1; } .juwel b { font: 700 9pt 'Bricolage'; color: #5a4fcf; }
.screen { flex: 1; display: grid; place-items: center; }
.screen > div { width: 168mm; height: 244mm; border: 2.4mm solid #1f2b4d; border-radius: 12mm; padding: 6mm 8mm; display: grid; grid-template-rows: auto 1fr auto; gap: 4mm; background: #fff; }
.screen .oben { display: flex; justify-content: space-between; align-items: center; font: 700 13pt 'Bricolage'; color: #5b6474; }
.screen .oben .l { display: inline-block; width: 70mm; border-bottom: 0.5mm solid #c9d0da; height: 9mm; vertical-align: bottom; margin-left: 3mm; }
.screen .bild { border: 0.6mm dashed #c9d0da; border-radius: 5mm; display: grid; place-items: center; color: #9aa3ad; font-size: 13pt; }
.screen .unten { display: flex; gap: 5mm; } .screen .unten span { flex: 1; border: 0.6mm solid #c9d0da; border-radius: 4mm; height: 16mm; display: grid; place-items: center; color: #9aa3ad; font-size: 11pt; }
.handys { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; align-items: center; justify-items: center; }
.handy { width: 78mm; height: 160mm; border: 2mm solid #1f2b4d; border-radius: 10mm; padding: 10mm 7mm 8mm; display: grid; grid-template-rows: auto auto 1fr auto; gap: 4mm; background: #fff; }
.handy .anzeige { background: #eef1f6; border-radius: 3mm; padding: 4mm; text-align: center; font: 700 30pt 'Bricolage'; color: #d4446c; letter-spacing: .1em; }
.handy .klein2 { text-align: center; font-size: 9pt; color: #5b6474; }
.handy .tasten { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; }
.handy .tasten span { aspect-ratio: 1; border-radius: 50%; border: 0.5mm solid #c9d0da; display: grid; place-items: center; font: 700 15pt 'Bricolage'; color: #1f2b4d; }
.handy .gruen { justify-self: center; width: 22mm; height: 12mm; border-radius: 99px; background: #0e8a73; color: #fff; display: grid; place-items: center; font-size: 16pt; }
.kaertchen { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; }
.kaertchen > div { border: 0.3mm dashed #8f9a94; padding: 4mm 5mm; display: grid; gap: 1.6mm; align-content: center; font-size: 9.5pt; }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  const schild = (e, t, s2, farbe, zart) => `<div style="background:${zart}"><span class="e">${e}</span><h1 style="color:${farbe}">${t}</h1><p>${s2}</p></div>`;
  // M1 Schilder Risiko-Linie
  b.push(mseite(...k('linie'), `<div class="schild2">${schild('🟢', 'kleines Risiko', 'Hier kann wenig passieren.', '#0e8a73', '#dcf2ec')}${schild('🔴', 'großes Risiko', 'Hier kann viel passieren.', '#d4446c', '#fbe3ea')}</div>`));
  // M2 Wurf-Linien
  b.push(mseite(...k('wurf'), `<div class="mfrei">${[1, 2, 3, 4].map((n) => `<div class="streifen"><span class="e">${['🟢', '🟡', '🟠', '🔴'][n - 1]}</span><b>Linie ${n}</b><span>${n} ${n === 1 ? 'Punkt' : 'Punkte'} pro Treffer · ${n} m vor dem Korb</span></div>`).join('')}</div>`));
  // M3 Risiko-Waage
  b.push(mseite(...k('waage'), `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;flex:none">${WAAGE_FRAGEN.map(([e, t, s2], i) => `<div style="background:${FARB3[i]};color:#fff;border-radius:4mm;padding:4mm;display:grid;gap:1mm"><span style="font:700 22pt Bricolage;opacity:.85">${i + 1}</span><span style="font-family:'Noto Color Emoji';font-size:20pt">${e}</span><b style="font:700 15pt Bricolage">${t}</b><span style="font-size:11pt">${s2}</span></div>`).join('')}</div>
    <div style="flex:1;display:grid;place-items:center">${waageSvg(true).replace('<svg ', '<svg style="width:180mm;height:auto" ')}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6mm;flex:none">${['⚠️ Gefahr: 0 bis 5 Steine', '🌱 Gewinn: 0 bis 5 Steine'].map((t, i) => `<div style="border:0.6mm dashed ${i ? '#0e8a73' : '#d4446c'};border-radius:5mm;height:56mm;display:grid;place-items:center;font:700 14pt Bricolage;color:${i ? '#0b6b59' : '#b23157'}">${t}</div>`).join('')}</div>`));
  // M4 Mutprobe-Karten
  b.push(mraster(...k('mutprobe'), MUTPROBEN.map(([e, o, t]) => karte('Mutprobe', ro[0], ro[1], 'Übung 1.3', { e, w: o, s: t })), 2));
  // M5 Stimmzettel: 4 Sätze × 5 Personen
  b.push(mseite(...k('stimme'), `<div class="zettel">${[0, 1, 2, 3, 4].flatMap(() => UMFRAGE.map((t, i) => `<div><span class="n">${i + 1}</span><p>„${esc(t)}“</p><span class="jn"><span><i></i> Ja</span><span><i></i> Nein</span></span></div>`)).join('')}</div>`));
  // M6 Etiketten für Becher B
  const etikett = `<div style="border:0.3mm dashed #8f9a94;display:grid;place-items:center;padding:2mm"><div style="width:100%;height:100%;border-radius:3mm;background:linear-gradient(135deg,#ffc15a,#ff8fb0 55%,#a99cff);display:grid;place-items:center;align-content:center;gap:.5mm;color:#fff;text-align:center"><b style="font:700 16pt Bricolage">B</b><b style="font:700 11pt Bricolage;background:#fff;color:#d4446c;border-radius:99px;padding:.3mm 3mm">NEU! ✨</b><b style="font:700 11pt Bricolage">Tropical Kick</b><span style="font-size:7.5pt">Limited Edition</span></div></div>`;
  b.push(mseite(...k('etikett'), `<p style="font-size:9.5pt;color:#5b6474">Becher A bleibt weiß. In beide Becher kommt dasselbe Getränk.</p><div class="gitter" style="grid-template-columns:repeat(4,1fr)">${etikett.repeat(24)}</div>`));
  // M7 Mythos und Fakt
  b.push(mseite(...k('mythos'), `<div class="schild2">${schild('🧚', 'Mythos', 'Das stimmt nicht.', '#5a4fcf', '#eceafc')}${schild('✅', 'Fakt', 'Das stimmt.', '#0e8a73', '#dcf2ec')}</div>`));
  // M8 Angebots-Karten und Themen-Karten
  b.push(mraster(...k('angebot'), [
    ...ANGEBOTE.map(([e, o, t]) => karte('Angebot', or[0], or[1], 'Übung 2.4', { e, w: '„' + t + '“', s: o + ' · nur diesen Satz vorlesen' }, 'text')),
    ...THEMA.map((t) => karte('Thema wechseln', gr[0], gr[1], 'Übung 2.4', { e: '🔄', w: '„' + t + '“', s: 'Idee für B' }, 'text')),
  ]));
  // M9 Lootbox-Karten
  const lk = ([e, t, , f]) => `<div style="border:0.3mm dashed #8f9a94;display:grid;place-items:center;padding:3mm"><div style="width:100%;height:100%;border-radius:4mm;background:${f}22;border:1mm solid ${f};display:grid;place-items:center;align-content:center;gap:1mm"><span style="font-family:'Noto Color Emoji';font-size:30pt">${e}</span><b style="font:700 12pt Bricolage;color:#1b2233">${t}</b></div></div>`;
  b.push(mseite(...k('loot'), `<p style="font-size:9.5pt;color:#5b6474">15 graue Mützen, 4 blaue Schals, 1 goldene Krone. In einen Beutel oder Umschlag.</p><div class="gitter" style="grid-template-columns:repeat(4,1fr)">${[...Array(15).fill(LOOT[0]), ...Array(4).fill(LOOT[1]), LOOT[2]].map(lk).join('')}</div>`));
  // M10 Juwelen
  b.push(mseite(...k('juwelen'), `<div class="gitter" style="grid-template-columns:repeat(6,1fr)">${'<div class="juwel"><span class="e">💎</span><b>1 Juwel</b></div>'.repeat(60)}</div>`));
  // M11 Trick- und Fair-Karten
  const tk = ([e, w, s2], set, f, z) => `<div style="border:0.3mm dashed #8f9a94;padding:9mm 3mm 3mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:1.5mm;position:relative"><span style="position:absolute;top:2.5mm;left:2.5mm;right:2.5mm;background:${z};color:${f};font:700 7pt Bricolage;letter-spacing:.08em;text-transform:uppercase;border-radius:1.5mm;padding:1mm 2mm">${set} · Übung 3.2</span><span style="font-family:'Noto Color Emoji';font-size:24pt">${e}</span><b style="font:700 13pt Bricolage">${esc(w)}</b><span style="font-size:9.5pt;color:#5b6474">${esc(s2)}</span></div>`;
  b.push(mseite(...k('tricks'), `<div class="gitter" style="grid-template-columns:repeat(4,1fr)">${SPIEL_TRICKS.map((x) => tk(x, 'Trick', ro[0], ro[1])).join('')}${SPIEL_FAIR.map((x) => tk(x, 'Fair', gr[0], gr[1])).join('')}${tk(['✏️', 'eigener Trick', ''], 'Trick', ro[0], ro[1])}${tk(['✏️', 'eigene Fair-Idee', ''], 'Fair', gr[0], gr[1])}</div>`));
  // M12 Spiel-Bildschirm (quer)
  b.push(mseite(...k('screen'), `<div class="screen"><div><div class="oben"><span>Name des Spiels:<span class="l"></span></span><span>💎 ______</span></div><div class="bild">Startbildschirm: Malt euer Spiel.</div><div class="unten"><span>Knopf 1</span><span>Knopf 2</span><span>Knopf 3</span></div></div></div>`));
  // M13 Rollen-Karten
  b.push(mraster(...k('rollen'), [
    karte('Rolle', vi[0], vi[1], 'Übung 4.1', { e: '🙋', w: 'E: Du entscheidest', s: 'Sag Nein mit deinem eigenen Satz. Bleib ruhig.' }),
    karte('Rolle', vi[0], vi[1], 'Übung 4.1', { e: '🤝', w: 'P: Partner/in', s: 'Runde 2: Wechsle die Seite. Stell dich neben E. Sag: „Ich bin auch dagegen. Komm, wir gehen.“' }),
    ...[0, 1, 2].map(() => karte('Rolle', vi[0], vi[1], 'Übung 4.1', { e: '📣', w: 'D: Du drängst', s: 'Nur diese Sätze: „' + DRAENGEL.join('“ „') + '“' })),
    karte('Szene', or[0], or[1], 'Übung 4.1', { e: '🏫', w: 'Hinter der Turnhalle', s: '„Komm, wir probieren die Vape von Jonas’ Bruder!“' }),
  ], 2));
  // M14 Plan-Kärtchen
  const kaertchen = `<div><b style="font:700 12pt Bricolage;color:#d4446c">Mein Plan</b>${PLAN3.map(([e, t]) => `<span style="display:flex;gap:1.5mm;align-items:flex-end"><span style="font-family:'Noto Color Emoji'">${e}</span><b>${t}:</b><span style="flex:1;border-bottom:0.3mm solid #c9d0da;height:5mm"></span></span>`).join('')}<span style="font-size:8.5pt;color:#5b6474">Hilfe: SePAS · 116 111 · Notruf 112</span></div>`;
  b.push(mseite(...k('plan'), `<div class="kaertchen">${kaertchen.repeat(10)}</div>`));
  // M15 Stations-Karten
  b.push(mraster(...k('stationen'), [
    ...STATIONEN.map(([e, o, t], i) => karte('Station ' + (i + 1), ro[0], ro[1], 'Übung 4.3', { e, w: o, s: 'A sagt nur: „' + t + '“' })),
    karte('Station 5', ro[0], ro[1], 'Übung 4.3', { e: '🆘', w: 'Notruf 112', s: 'Mia liegt am Boden und wird nicht richtig wach. B ruft an, A ist die Zentrale.' }),
    karte('Station 5', ro[0], ro[1], 'Übung 4.3', { e: '🎧', w: 'Für A: die Zentrale', s: 'Frag: Wo ist das? Was ist passiert? Wie viele? Wer ruft an? Dann: „Bleib dran.“' }),
  ], 2));
  // M16 Papier-Handy
  const handy = `<div class="handy"><div class="anzeige">112</div><p class="klein2">Notruf · kostenlos</p><div class="tasten">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((t) => `<span>${t}</span>`).join('')}</div><span class="gruen">📞</span></div>`;
  b.push(mseite(...k('handy'), `<div class="handys">${handy}${handy}</div>`));
  return b.join('\n');
}

// ---------------------------------------------------------------- Kleines Lehrerheft: eine Seite je Doppelstunde
const { lseite, lband } = lehrerRahmen({ nr: '14', thema: 'Risiko', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.wechsel li { margin: .4mm 0; } .wechsel i { color: var(--k); }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
.l-loes { font-size: 8.8pt; }
`;
const mc = (key) => mcode(M[key]);
const GUD = { g: 'gut', n: 'unnötig', d: 'kommt drauf an' };
const AMP = { g: 'grün', y: 'gelb', r: 'rot' };
function lehrerheft() {
  const p = [];
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #14 · Lehrerheft · Fassung 7</span><h1>Risiko · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten. Gebaut für Gruppen von 3 bis 5 Jugendlichen, geht auch mit bis zu 12. Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …). Dieselbe Nummer steht im Schülerheft bei der Übung.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Mutprobe oder Risiko?</b>Risiko-Linie mit „kommt drauf an“ · Wurf-Experiment allein und mit Zuschauern · Risiko-Waage mit Wechsel-Fragen · Füße am Boden, Satz bereit</div>
      <div style="${kv(2)}"><b>2 · Rauchen, Vapen, Alkohol</b>Schätz-Runde (WHO-Studie) und geheime Abstimmung · Becher-Experiment mit Blind-Runde · Mythos-oder-Fakt-Lauf · Nein-danke-Runde zu dritt</div>
      <div style="${kv(3)}"><b>3 · Gaming und Glücksspiel</b>Lootbox-Spiel mit Juwelen und Rechnung · Wir sind eine Spielefirma · Wecker-Spiel und Spiel-Plan · Warnzeichen-Ampel</div>
      <div style="${kv(4)}"><b>4 · Nein sagen und dazugehören</b>Allein oder mit Partner? · Plan-Werkstatt (Satz, Partner, Ausgang) · Szenen-Parcours mit Notruf-Station · Ja-Plan und Plan im Kopf · Hilfe-Seite</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 4 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Keine Abschreckung, keine Schockbilder, keine Konsum-Details (Mengen, Sorten, Wirkungen). Fragen sachlich und kurz beantworten.', 'Niemand wird nach eigenem Konsum gefragt, auch nicht nach dem der Familie. Viele haben Eltern, die rauchen oder trinken: über Stoffe und Tricks reden, nie abwertend über Menschen.', 'Rollen nur per Karte. Danach die Rolle abschütteln.', 'Erzählt jemand von Abhängigkeit, Problemen zu Hause oder einem Notfall: ruhig zuhören, nicht in der Gruppe vertiefen, nach der Stunde allein ansprechen, SePAS einbeziehen.', 'Altersgrenzen und Gesetze nennt das Heft bewusst nicht. Bei Fragen vorher den aktuellen Stand klären.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Sie machen mit: Risiko-Linie, Wurf-Experiment (Sie werfen auch), Drängler in 4.1, Bank im Lootbox-Spiel.', 'Becher, Stimmzettel und Schätzen gehen mit jeder Zahl. Die Schätz-Runde vergleicht mit einer großen Studie, nicht mit der Gruppe.', 'Nein-danke-Runde, Szenen-Parcours und Wecker-Spiel sind für drei gebaut (zwei spielen, eine Person beobachtet).', 'In 4.1 wechselt in Runde 2 ein Drängler die Seite und wird Partner.'])}
    </div>`));

  // Kapitel 1
  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. ${S('linie') - 1}–${S('waage') + 1}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen unterscheiden gute von unnötigen Risiken und sehen, was ein Risiko kleiner macht, testen, ob Zuschauer ihre Wahl verändern, wiegen Mutproben mit drei Fragen ab und haben einen Satz zum Aussteigen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Kreppband: eine Linie im Raum', 'Papierkorb oder Karton, drei Papierkugeln, vier Linien in 1, 2, 3, 4 m Abstand', 'zehn kleine Steine oder Radiergummis'])}${lbox('Drucken', [`${mc('linie')} Schilder · ${mc('wurf')} Wurf-Linien`, `${mc('waage')} Risiko-Waage (A3) · ${mc('mutprobe')} Mutprobe-Karten`])}</div>
    ${lablauf([
      ['0–5', `<b>Einstieg.</b> Kapitelseite. Welche Mutproben kennt ihr, ohne Namen? Keine Details zu gefährlichen Challenges. ${lsag('Mut ist gut. Heute schauen wir, welcher Mut sich lohnt.')}`, `S. ${S('linie') - 1}`],
      ['5–25', `<b>1.1 Risiko-Linie.</b> Sie lesen die acht Ideen vor und stellen sich mit auf. Bei „kommt drauf an“: Was müsste sich ändern? (Schutz, Übung, jemand weiß Bescheid). ${lsag('Ein gutes Risiko lässt mich wachsen. Ein unnötiges kann mir schaden.')}`, `S. ${S('linie')}`],
      ['25–50', `<b>1.2 Wurf-Experiment.</b> Die Hälfte beginnt allein, die andere mit Zuschauern (sonst wirkt nur die Übung). Zuschauer rufen nur „Weiter hinten! Trau dich!“. Zum Schluss die Brücke ins echte Leben. ${lsag('Würde ich das auch allein machen?')}`, `S. ${S('wurf')}`],
      ['50–80', `<b>1.3 Risiko-Waage.</b> Erst still eintragen, dann gemeinsam Steine legen. Nach jeder Karte Ihre Wechsel-Frage (unten). ${lsag('Was kann passieren? Wie schlimm? Lohnt es sich?')}`, `S. ${S('waage')}`],
      ['80–92', `<b>1.4 Füße am Boden.</b> Sie drängeln laut als „Gruppe“, dann leiten Sie langsam die Atmung an. Ton-Probe: Jede Person sagt ihren Satz leise, laut, fest.`, `S. ${S('waage') + 1}`],
      ['92–100', `<b>Kapitel-Check und Hilfe-Leiste.</b> Notruf 112: Wenn jemand verletzt ist, immer Hilfe holen.`, `S. ${S('waage') + 1}`],
    ])}
    ${lbox('Vorschläge und Wechsel-Fragen (keine Musterlösung, Gespräch ist das Ziel)', `<p class="l-loes"><b>1.1:</b> ${LINIE.map(([, , g], i) => `${i + 1} ${GUD[g]}`).join(' · ')}</p><ol class="l-liste wechsel">${MUTPROBEN.map(([, o, , g, w]) => `<li><b>${esc(o)}</b> (${GUD[g]}): <i>${esc(w)}</i></li>`).join('')}</ol>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Risiko-Linie mit sechs Ideen. Beim Wurf werfen nur zwei, die anderen beobachten. Bei der Waage drei Karten.')}${lbox('Darauf achten', 'Keine Vorführung gefährlicher Challenges, keine Videos davon. Der Zuschauer-Effekt zeigt sich nicht in jeder Gruppe; fragen Sie dann, wie es sich angefühlt hat, als alle riefen. Aussteigen nie als feige darstellen.', 'warn')}</div>`));

  // Kapitel 2
  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('schaetzen') - 1}–${S('nein')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen merken, dass sie den Konsum Gleichaltriger überschätzen, erleben, wie Verpackung das Urteil verändert, kennen Fakten zu Nikotin und Alkohol (auch den Notfall) und üben ein Nein auf drei Arten.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['pro Person zwei kleine Becher, Wasser zum Nachspülen', 'ein Getränk für beide Becher (Wasser mit etwas Saft; Allergien vorher klären)', 'Becher B vorher bekleben'])}${lbox('Drucken', [`${mc('stimme')} Stimmzettel · ${mc('etikett')} Etiketten`, `${mc('mythos')} Schilder Mythos und Fakt`, `${mc('angebot')} Angebots- und Themen-Karten`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Regel: Wir reden über Fakten, nicht über Personen.`, `S. ${S('schaetzen') - 1}`],
      ['3–23', `<b>2.1 Schätzen und abstimmen.</b> Erst schätzen, dann Auflösung (WHO-Studie HBSC 2022, 44 Länder, 15-Jährige, letzte 30 Tage: E-Zigarette 20 %, Zigarette 15 %, Alkohol 37 %). Dann geheim abstimmen, Sie zählen. ${lsag('Wer Nein sagt, ist in guter Gesellschaft.')}`, `S. ${S('schaetzen')}`],
      ['23–48', `<b>2.2 Becher-Experiment.</b> Runde 1 mit Bild, Runde 2 blind (Augen zu, erst A, dann B). Vergleichen, auflösen, dann die vier Tricks. ${lsag('Was hat sich geändert? Nur das Etikett. Frag dich: Wer verdient daran?')}`, `S. ${S('becher')}`],
      ['48–73', `<b>2.3 Mythos-oder-Fakt-Lauf.</b> Vorlesen, laufen, Lösung mit einem Satz (unten). Dann der Nikotin-Kreislauf. ${lsag('Nikotin beruhigt nur die Unruhe, die es selbst macht.')}`, `S. ${S('mythos')}`],
      ['73–92', `<b>2.4 Nein-danke-Runde.</b> Einmal mit Ihnen vormachen. Zu dritt A, B, C; jede Person ist einmal B und probiert drei Arten.`, `S. ${S('nein')}`],
      ['92–100', `<b>Kapitel-Check und Hilfe.</b> Wer schwer aufhören kann oder sich sorgt: SePAS, 116 111. Wer nach Alkohol nicht richtig wach wird: 112.`, `S. ${S('nein')}`],
    ])}
    ${lbox('Lösungen Mythos oder Fakt', `<ol class="l-liste l-loes">${MYTHEN.map(([t, w, x]) => `<li><b>${w ? 'Fakt' : 'Mythos'}:</b> ${esc(x)}</li>`).join('')}</ol>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Abstimmung mit zwei Sätzen. Beim Mythos-Lauf sechs Aussagen (1, 3, 4, 6, 7, 8). Nein-Runde nur mit Worten.')}${lbox('Darauf achten', 'Fällt die Abstimmung anders aus als erhofft: sachlich bleiben, auf die große Studie verweisen. Becher: eigene Becher, niemanden zum Probieren drängen. Keine echten oder nachgemachten Vapes, Zigaretten oder Flaschen, nur Karten.', 'warn')}</div>`));

  // Kapitel 3
  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('loot') - 1}–${S('ampel')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass sich Zufall nicht austricksen lässt, und rechnen aus, was er kostet. Sie erkennen Bindungs- und Kauftricks, indem sie sie selbst einbauen, üben das Aufhören und kennen Warnzeichen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Beutel oder Umschlag pro Gruppe; eine Schale als Bank', 'Wecker oder Handy-Timer; Stifte'])}${lbox('Drucken', [`${mc('loot')} Lootbox-Karten (einseitig) · ${mc('juwelen')} Juwelen`, `${mc('tricks')} Trick- und Fair-Karten · ${mc('screen')} Spiel-Bildschirm`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Wer spielt gern? Spielen ist nicht schlecht. ${lsag('Heute geht es darum, wer bestimmt: du oder das Spiel.')}`, `S. ${S('loot') - 1}`],
      ['3–28', `<b>3.1 Lootbox-Spiel.</b> Sie sind die Bank. Nach etwa fünf Minuten einmal „Angebot! 3 Züge für 5 Juwelen!“ und laut von 10 rückwärts zählen. Dann rechnen: 20 Züge × 2 = 40 Juwelen = 40 €. ${lsag('Der Beutel merkt sich deine Nieten nicht.')}`, `S. ${S('loot')}`],
      ['28–58', `<b>3.2 Spielefirma.</b> Vier Trick-Karten, Name und Startbildschirm (10 Min). Vorstellen, alle rufen „Trick!“. Umbau mit zwei Fair-Karten. Frage: Verdient die Firma noch genug? ${lsag('Nicht du bist schwach. Das Spiel ist so gebaut.')}`, `S. ${S('firma')}`],
      ['58–78', `<b>3.3 Wecker und Spiel-Plan.</b> Drei Minuten Schere, Stein, Papier, dann Wecker. Danach Plan allein. Lösung: 6 €, 30 €, 6 €.`, `S. ${S('firma') + 1}`],
      ['78–92', `<b>3.4 Warnzeichen-Ampel.</b> Vorlesen, alle zeigen mit dem Körper. Bei 4 und 5 Meinungen sammeln. Dann Fünf-Finger-Atem.`, `S. ${S('ampel')}`],
      ['92–100', `<b>Kapitel-Check und Hilfe.</b> Warnzeichen bei sich? Familie, SePAS, 116 111.`, `S. ${S('ampel')}`],
    ])}
    ${lbox('Lösung Ampel (Vorschlag)', `<p class="l-loes">${AMPEL.map(([, a, h], i) => `${i + 1} ${AMP[a]}${h ? ` <i>(${esc(h)})</i>` : ''}`).join(' · ')}</p><p class="l-loes">Mit 10 Juwelen (5 Zügen) bekommt etwa jede vierte bis fünfte Person die Krone (1 − 0,95⁵ ≈ 23 %).</p>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Lootbox ohne „Angebot“. Spielefirma ohne Umbau, Fair-Karten nur vorlesen. Spiel-Plan als Hausaufgabe.')}${lbox('Darauf achten', 'Keine echten Preise, kein echtes Geld, kein Wettbewerb. „Viel spielen“ ist nicht „spielsüchtig“. Erzählt jemand von heimlichen Ausgaben: allein ansprechen, SePAS. Keine Markennamen echter Spiele.', 'warn')}</div>`));

  // Kapitel 4
  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('partner') - 1}–${S('parcours') + 2}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass ein Partner das Nein erleichtert, bauen einen Plan aus Satz, Partner und Ausgang, probieren ihn in Szenen aus und üben einen Notruf. Dazugehören heißt nicht, alles mitzumachen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['fünf Stationen im Raum', 'Scheren für die Plan-Kärtchen'])}${lbox('Drucken', [`${mc('rollen')} Rollen-Karten · ${mc('plan')} Plan-Kärtchen`, `${mc('stationen')} Stations-Karten · ${mc('handy')} Papier-Handy`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> ${lsag('Dazugehören ist wichtig. Aber dazugehören heißt nicht: alles mitmachen.')}`, `S. ${S('partner') - 1}`],
      ['3–23', `<b>4.1 Allein oder mit Partner?</b> Rollen per Karte, Sie drängen mit. Runde 1 allein (30 s), Runde 2 wechselt ein Drängler die Seite (30 s). Jede Person ist einmal E. Rolle abschütteln. ${lsag('Ein Partner macht Nein leichter. Du kannst für andere dieser Partner sein.')}`, `S. ${S('partner')}`],
      ['23–43', `<b>4.2 Plan-Werkstatt.</b> Satz einkreisen, Zeichen absprechen, Ausgang wählen, Kärtchen ausfüllen. Das Codewort wird zu Hause ausgemacht. ${lsag('Den Plan macht man vorher, nicht im Moment.')}`, `S. ${S('plan')}`],
      ['43–80', `<b>4.3 Szenen-Parcours.</b> Etwa 7 Minuten pro Station. An Station 5 spielen Sie zuerst die Zentrale: Wo? Was? Wie viele? Wer? Nicht auflegen. ${lsag('Hilfe holen ist kein Petzen.')}`, `S. ${S('parcours')}`],
      ['80–92', `<b>4.4 Ja-Plan und Plan im Kopf.</b> Ja-Plan schreiben, dann die Vorstellungsübung langsam vorlesen.`, `S. ${S('parcours') + 1}`],
      ['92–100', `<b>Kapitel-Check und Hilfe-Seite.</b> Gemeinsam lesen, Raum des SePAS eintragen.`, `S. ${S('parcours') + 1}–${S('parcours') + 2}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Übung 4.1 mit zwei Durchgängen. Im Parcours drei Stationen (2, 3, Notruf).')}${lbox('Darauf achten', 'Drängler sagen nur die Sätze der Karte, ohne Anfassen; Rollen wechseln. Wer soziale Angst hat, darf Partner oder Beobachter sein. Am Papier-Handy wird nicht echt gewählt. Die 112 ist kostenlos und darf im Notfall immer gewählt werden.', 'warn')}</div>
    <div style="flex:1"></div>
    ${IPAD_BOX}
    ${lbox('Quellen', 'Zuschauer und Risiko: Gardner und Steinberg 2005. Wurfspiel: Atkinson und Litwin 1960. Konsum 15-Jähriger: WHO/Europe, HBSC 2021/22, „A focus on adolescent substance use“ (2024). Soziale Normen: Perkins und Berkowitz 1986. Verpackung: Robinson und andere 2007. Nikotinabhängigkeit: DiFranza und andere 2000. Lootboxen: Zendle und Cairns 2018; Fast-Gewinne: Clark und andere 2009. Tricks selbst bauen: Roozenbeek und van der Linden 2019. Partner: Asch 1956. Wenn-dann-Pläne: Gollwitzer und Sheeran 2006. Prävention: Botvin und Griffin 2004; Faggiano und andere 2008. In Luxemburg: Notruf 112, Polizei 113.', 'leise')}`));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };   // erster Durchlauf: Seitenzahlen sammeln
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-14-Risiko-Heft', 'Kompass #14 Risiko · Heft', HEFT_CSS + RIS_CSS + MPILL_CSS, HEFT_HTML],
  ['Kompass-14-Risiko-Lehrerheft', 'Kompass #14 Risiko · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-14-Risiko-Material', 'Kompass #14 Risiko · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '14-risiko' });
