// KOMPASS #09 „Freundschaft“ – Schülerheft, Kartenbögen und Ablauf für Lehrpersonen als PDF.
// Vier Kapitel à Doppelstunde, gebaut nach dem Muster von #10 Mobbing (siehe README.md, Abschnitt „Vorgehen“).
//   1 Was ist ein guter Freund? · 2 Freunde finden · 3 Wenn es kriselt · 4 Freundschaft oder Druck?
//   node tools/kompass/freundschaft.mjs [<zielordner>]        (Standard: offline/kompass)
// Die Stunde in der Klasse ist das Erleben in der Gruppe (Tablett, Ecken, Kugellager, Boden-Wege, Rollenspiele).
// Die Online-Kapitel KP09-1 … KP09-4 (insel/src/lycee/kurs/kp09.js) vertiefen allein, mit anderen Beispielen.
// Gleiche Merkwörter wie online: vier Beine (Vertrauen, Geben und Nehmen, Respekt, Spaß) · zuhören, Wort halten, mitfreuen ·
// offene Fragen · ein Nein ist kein Urteil über dich · Ich-Botschaft in drei Teilen · Klärungsgespräch in fünf Schritten ·
// vier Warnsignale (Kontrolle, Ausnutzen, Druck, Schweigen müssen) · ein echter Freund hält dein Nein aus.
import { join } from 'node:path';
import { HIER, esc, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, KARTEN_CSS, LEHRER_CSS, videoBox, lehrerFuss, zeitplan, sag, ausgeben, raster, karte } from './basis.mjs';
import { vid } from './videos.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
// Figuren aus vorhandenen Heften (keine neuen): u = #00 Neu hier, k = #08 Akku, a = #06 Ärger, n = #07 Netz, g = #05 Grenzen, f = #02 Gefühle, d = #03 Druck
const FIG = { u: peepsLaden('peeps-neu.json'), k: peepsLaden('peeps-akku.json'), a: peepsLaden('peeps-aerger.json'), n: peepsLaden('peeps-netz.json'), g: peepsLaden('peeps-grenzen.json'), f: peepsLaden('peeps-gefuehle.json'), d: peepsLaden('peeps-druck.json') };
const peep = (k, h, extra = '') => { const [d, s] = k.split(':'); return FIG[d](s, h, extra); };
const KAP = kapitel({
  1: ['Was ist ein guter Freund?', 'Vier Beine für eine Freundschaft'],
  2: ['Freunde finden', 'Schritt für Schritt'],
  3: ['Wenn es kriselt', 'Reden, klären, verzeihen'],
  4: ['Freundschaft oder Druck?', 'Gute Freunde lassen dir Luft'],
});
const { seite, opener, deckel, zuruecksetzen } = rahmen({ nr: '09', thema: 'Freundschaft', KAP, peep, fussText: 'Ein guter Freund tut dir gut. Hilfe: Klassenlehrer/in, SePAS, 116 111' });

// ---------------------------------------------------------------- Inhalte
// Die vier Beine (wie online), mit eigenen Erklärungen
const BEINE = [['🤝', 'Vertrauen', 'Ich kann mich auf dich verlassen. Was ich dir erzähle, bleibt bei dir.'], ['🔄', 'Geben und Nehmen', 'Mal hilfst du mir, mal helfe ich dir. Keiner nimmt nur.'], ['🙌', 'Respekt', 'Ich lasse dich so, wie du bist. Ich mache dich nicht lächerlich.'], ['😄', 'Spaß', 'Wir lachen zusammen und machen schöne Sachen.']];
// Vier Ecken: [Szene, Index des Beins, das wackelt]
const ECKEN_SZENEN = [
  ['Mateo leiht sich jede Woche Geld von Tiago. Zurück gibt er es nie.', 1],
  ['Lea erzählt Amira, dass sie Angst vor dem Schwimmen hat. Am nächsten Tag weiß es der ganze Bus.', 0],
  ['Ben und Jonas treffen sich nur noch zum Abschreiben. Gelacht wird nie.', 3],
  ['Inès sagt vor allen: „Elif zieht sich an wie ein Baby.“', 2],
  ['Noah sagt: „Ich komme zu deinem Spiel.“ Er kommt nicht. Zum dritten Mal.', 0],
  ['Aylin ruft Mia nur an, wenn sie Hilfe bei Mathe braucht.', 1],
  ['Luca äfft Ben nach, wenn er vorliest. Ben hat schon „Hör auf“ gesagt.', 2],
  ['Tiago und Mateo sitzen jeden Tag zusammen. Jeder schaut nur auf sein Handy.', 3],
];
const PROBEN = [
  ['👂', 'Zuhören', ['A zieht eine Themen-Karte und erzählt eine Minute lang.', 'B hört nur zu. Kein Handy, kein Unterbrechen.', 'Dann sagt B drei Dinge, die A erzählt hat.']],
  ['🤞', 'Wort halten', ['B verspricht: „Ich passe auf dich auf.“', 'A schaut auf den Boden oder schließt die Augen.', 'B führt A mit Worten eine Minute durch den Raum.']],
  ['🎉', 'Mitfreuen', ['A zieht eine Gute-Nachricht-Karte und erzählt sie.', 'B sagt nur „Aha.“ und schaut weg.', 'Noch einmal: B freut sich und fragt nach: „Wow! Wie war das?“']],
];
const THEMEN = [['🐾', 'Ein Tier, das ich mag'], ['🍝', 'Mein Lieblingsessen'], ['🏖️', 'Mein schönster Ausflug'], ['🎮', 'Ein Spiel, das ich gern spiele'], ['🎵', 'Musik, die ich gern höre'], ['🏠', 'Mein Lieblingsplatz zu Hause']];
const GUTE_NACHRICHT = [['🏆', 'Ich habe beim Turnier eine Medaille gewonnen!'], ['🐶', 'Wir bekommen einen Hund!'], ['📝', 'Ich habe eine gute Note in Mathe!'], ['🎤', 'Ich darf beim Schulfest singen!'], ['🚲', 'Ich habe ein neues Fahrrad!'], ['✈️', 'Wir fahren in den Ferien ans Meer!']];

const ZU_FRAGEN = ['Hast du ein Haustier?', 'Magst du Pizza?', 'Bist du in einem Verein?'];
const OFFEN_FRAGEN = ['Wie ist dein Haustier so?', 'Was war das Lustigste diese Woche?', 'Wie sieht ein perfekter Sonntag für dich aus?'];
const FRAGEN_KREIS = ['Bist du neu hier?', 'Was machst du gern nach der Schule?', 'Spielst du Fußball?', 'Wie war dein Wochenende?', 'Hast du Geschwister?', 'Warum magst du dieses Lied?'];
const KUGEL = [['🍝', 'Was isst du am liebsten, und wer kocht es?'], ['🥱', 'Was machst du, wenn dir langweilig ist?'], ['🐾', 'Welches Tier wärst du gern für einen Tag?'], ['🎵', 'Welches Lied hörst du gerade oft?'], ['🌍', 'Wohin würdest du gern einmal reisen?'], ['🦸', 'Welche Superkraft hättest du gern?'], ['😂', 'Worüber hast du zuletzt laut gelacht?'], ['📺', 'Welche Serie oder welchen Film magst du?'], ['⚽', 'Welchen Sport machst oder schaust du gern?'], ['🎂', 'Wie sieht ein perfekter Geburtstag für dich aus?'], ['🏠', 'Was magst du an deinem Wohnort?'], ['🍦', 'Welche Eissorte nimmst du immer?']];
const TREPPE = [['🙂', 'Lächeln und grüßen'], ['👋', 'Namen sagen'], ['❓', 'Offene Frage stellen'], ['🔍', 'Gemeinsamkeit finden'], ['📅', 'Etwas vorschlagen']];
const ORTE = [['🚌', 'Im Bus', 'Jemand hat den gleichen Rucksack wie du.'], ['⚽', 'Im Verein', 'Ein neues Kind steht allein am Rand.'], ['🍽️', 'In der Kantine', 'An einem Tisch ist noch ein Platz frei.'], ['🎨', 'In der AG', 'Jemand zeichnet die gleiche Figur wie du.'], ['🏫', 'Am ersten Schultag', 'Jemand steht allein am Schultor.'], ['🏊', 'Im Schwimmbad', 'Ihr wartet zusammen am Sprungturm.']];
const ANTWORTEN = [['✅', '„Ja, gern!“', 'Sag, wann und wo.'], ['✅', '„Ja, gern!“', 'Sag, wann und wo.'], ['✅', '„Klar, warum nicht?“', 'Freu dich mit.'], ['🙂', '„Heute nicht, sorry.“', 'Du hast heute keine Zeit.'], ['🙂', '„Nein, danke.“', 'Du bist schon verabredet.'], ['🤐', 'Kurze Antworten', '„Ja.“ „Nein.“ „Weiß nicht.“ Du bist heute müde.']];
const NACH_NEIN = ['„Okay, vielleicht ein anderes Mal.“', '„Kein Problem. Bis morgen!“', '„Schade. Sag Bescheid, wenn du Lust hast.“'];

const ICH3 = [['📍', 'Was ist passiert?', '„Du hast gestern ohne mich Fußball gespielt.“'], ['💬', 'Wie geht es mir?', '„Ich war enttäuscht.“'], ['🎯', 'Was wünsche ich mir?', '„Ich wünsche mir, dass du mich fragst.“']];
// Welcher Teil? [Satz, Teil 1–3]
const TEILE = [['„Ich habe mich ausgeschlossen gefühlt.“', 2], ['„Du hast in der Pause nur mit Tiago geredet.“', 1], ['„Ich wünsche mir, dass wir morgen zusammen essen.“', 3], ['„Ich war wütend.“', 2], ['„Du hast mein Foto ohne zu fragen gepostet.“', 1], ['„Bitte lösch es wieder.“', 3]];
const BRUECKE = [['🧊', 'Abkühlen', 'Erst ruhig werden.'], ['📅', 'Moment finden', '„Hast du kurz Zeit? Nur wir zwei?“'], ['🗣️', 'Ich-Botschaft', 'In drei Teilen sagen, was dich stört.'], ['👂', 'Zuhören', '„Wie war es für dich?“'], ['🤝', 'Lösung', '„Was machen wir beim nächsten Mal?“']];
const BRUECKE_FARBEN = ['#2f7fbf', '#5a4fcf', '#e08a0b', '#0e8a73', '#d4446c'];
const KRISEN = [
  ['💔', 'Eifersucht', 'Dein bester Freund spielt jeden Nachmittag online mit seinem Cousin. Für dich hat er keine Zeit mehr.'],
  ['📸', 'Ein Foto', 'Dein Freund hat ein peinliches Foto von dir in die Gruppe gestellt. Er fand es lustig.'],
  ['🎂', 'Vergessen', 'Deine Freundin hat deinen Geburtstag vergessen. Alle anderen haben gratuliert.'],
  ['🗣️', 'Ein Gerücht', 'Du hörst: Dein Freund hat erzählt, dass du in Mathe abgeschrieben hast.'],
  ['⚽', 'Nicht gewählt', 'Beim Fußball hat dein Freund dich nicht in sein Team gewählt.'],
  ['🎧', 'Kaputt', 'Du hast deinem Freund deine Kopfhörer geliehen. Jetzt sind sie kaputt.'],
  ['📅', 'Abgesagt', 'Dein Freund sagt eure Verabredung zum dritten Mal kurz vorher ab.'],
  ['🤫', 'Ein Geheimnis', 'Deine Freundin hat einer anderen erzählt, wovor du Angst hast.'],
  ['😂', 'Ausgelacht', 'Du hast im Unterricht etwas Falsches gesagt. Dein Freund hat am lautesten gelacht.'],
  ['📱', 'Keine Antwort', 'Deine Freundin hat deine Nachricht gelesen. Seit zwei Tagen antwortet sie nicht.'],
  ['🎮', 'Ohne mich', 'Deine Freunde haben eine neue Chat-Gruppe gemacht. Du bist nicht dabei.'],
  ['🏆', 'Neid', 'Dein Freund sagt: „Deine gute Note war nur Glück.“'],
];
const VERZEIHEN = ['„Danke. Dann ist es okay.“', '„Danke. Ich brauche noch etwas Zeit.“', '„Danke, dass du es gesagt hast.“'];

const SIGNALE = [['👁️', 'Kontrolle', 'Jemand überwacht dich und bestimmt, was du tust.'], ['💶', 'Ausnutzen', 'Jemand nimmt immer nur und gibt nichts zurück.'], ['🗜️', 'Druck', 'Jemand droht: „Sonst bist du nicht mehr mein Freund.“'], ['🤐', 'Schweigen müssen', 'Jemand verlangt ein Geheimnis, das dir Angst macht.']];
const SIGNAL_FARBEN = ['#5a4fcf', '#e08a0b', '#d4446c', '#2f7fbf'];
// Warnsignal-Linie: [Szene, -1 = tut gut, sonst Index des Warnsignals]
const LINIE = [
  ['Jonas sagt zu Tiago: „Gib mir dein Passwort. Freunde haben keine Geheimnisse.“', 0],
  ['Mia fragt Lea: „Kommst du mit ins Kino? Wenn du keine Lust hast, ist es auch okay.“', -1],
  ['Ben macht jeden Tag Noahs Hausaufgaben. Noah sagt nur: „Morgen wieder.“', 1],
  ['Luca sagt: „Wir haben das Fenster kaputt gemacht. Wenn du das erzählst, bist du dran.“', 3],
  ['Elif schickt Inès jeden Abend zehn Nachrichten: „Wo bist du? Mit wem?“', 0],
  ['Tiago schreibt Mateo: „Wie war dein Spiel? Erzähl mal!“', -1],
  ['Die Clique sagt zu Aylin: „Nimm den Lippenstift mit, ohne zu zahlen. Sonst gehörst du nicht mehr dazu.“', 2],
  ['Amira darf nicht mit Elif reden. Sonst redet Sara eine Woche nicht mit ihr.', 2],
];
const NEIN3 = [['✋', 'Klar Nein sagen', '„Nein, das mache ich nicht.“'], ['💚', 'Freundlich bleiben', '„Ich mag dich trotzdem.“ oder „Lass uns lieber … machen.“'], ['🚪', 'Gehen und Hilfe holen', 'Wenn der Druck bleibt: weggehen und mit einer erwachsenen Person reden.']];
const DRUCK_KARTEN = [['📱', '„Gib mir dein Handy. Ich will sehen, mit wem du schreibst.“'], ['💶', '„Leih mir noch mal 10 Euro. Du bekommst alles nächste Woche zurück.“'], ['📝', '„Lass mich deine Hausaufgaben abschreiben. Sonst bin ich nicht mehr dein Freund.“'], ['🤐', '„Du sagst keinem, dass ich das Fahrrad kaputt gemacht habe. Sonst …“'], ['🚬', '„Probier mal. Alle machen das. Sei kein Baby.“'], ['🙅', '„Du darfst nicht mehr mit Mia reden. Die mag ich nicht.“']];
const REAKTIONEN = [['💚', 'Echter Freund', '„Okay. Schade, aber okay.“'], ['💚', 'Echter Freund', '„Na gut. Dann machen wir was anderes.“'], ['💚', 'Echter Freund', '„Okay, ich frag jemand anderen.“'], ['🗜️', 'Mehr Druck', '„Dann bist du nicht mehr mein Freund!“'], ['🗜️', 'Mehr Druck', '„Du bist so langweilig. Alle lachen über dich.“'], ['🗜️', 'Mehr Druck', '„Ich erzähle allen, dass du feige bist.“']];
const GEHEIMNISSE = ['eine Überraschungsparty für Mama', 'jemand droht dir, wenn du redest', 'ein Geschenk für deinen Freund', 'jemand ist in Gefahr', 'wen du toll findest', 'jemand verletzt dich und sagt: „Erzähl das keinem.“'];
const HILFE = [['🧑‍🏫', 'Klassenlehrerin oder Klassenlehrer', 'jeden Schultag'], ['🧡', 'SePAS in deiner Schule', 'Raum:'], ['👨‍👩‍👧', 'Jemand aus deiner Familie', 'oder eine andere Person, der du vertraust'], ['📞', 'Kinder- und Jugendtelefon 116 111', 'kostenlos und anonym'], ['💻', 'BEE SECURE Helpline 8002 1234', 'bei Problemen im Netz, kostenlos und anonym'], ['🚨', 'Notruf 112', 'bei Gefahr, sofort']];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const FR_CSS = `
.beine4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.beine4 > div { border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1mm; align-content: start; background: var(--kz); }
.beine4 .kopf3 { display: flex; align-items: center; gap: 1.8mm; }
.beine4 .e { font-size: 16pt; } .beine4 b { font: 700 11.5pt/1.1 'Bricolage'; color: var(--k); } .beine4 span.t { font-size: 9.4pt; }
table.beob { width: 100%; border-collapse: collapse; flex: none; }
table.beob th { font: 700 8pt/1.15 'Bricolage'; color: var(--k); padding: 0 1mm 1mm; text-align: center; vertical-align: bottom; }
table.beob th .e { display: block; font-size: 12pt; }
table.beob td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.2pt; }
table.beob td.c { text-align: center; width: 15mm; } table.beob td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; }
table.beob td .nr { font: 700 9pt 'Bricolage'; color: var(--k); margin-right: 1.5mm; }
table.beob.fett td { font-weight: 700; }
.kreis3 { display: flex; flex-wrap: wrap; gap: 2mm; flex: none; }
.kreis3 span { border: 0.4mm solid var(--km); border-radius: 99px; padding: 1.2mm 3.6mm; font-weight: 700; font-size: 10.5pt; }
.mass2 { display: grid; gap: 2mm 4mm; align-items: center; background: var(--kz); border-radius: 3.5mm; padding: 3mm 4mm; flex: none; }
.mass2 .k { font: 700 8.5pt 'Bricolage'; color: var(--k); text-transform: uppercase; letter-spacing: .05em; text-align: center; }
.mass2 b { font: 700 11pt 'Bricolage'; } .mass2 .e { font-size: 14pt; }
.mass2 .z { display: flex; align-items: center; gap: 2mm; justify-content: center; font-size: 10pt; color: var(--leise); }
.mass2 .z i { width: 16mm; height: 9mm; border: 0.45mm solid var(--k); border-radius: 2mm; background: #fff; display: inline-block; }
.mass2 .g { display: flex; justify-content: center; gap: 2.5mm; font-family: 'Noto Color Emoji'; font-size: 13pt; }
.stufen { display: grid; gap: 2.5mm; flex: none; }
.stufen > div { border-radius: 3.5mm; padding: 2.6mm 3mm; display: grid; gap: 1mm; color: #fff; align-content: start; }
.stufen .sn { font: 700 18pt/1 'Bricolage'; opacity: .85; } .stufen .e { font-size: 15pt; }
.stufen b { font: 700 11pt/1.15 'Bricolage'; } .stufen .bsp { font-size: 9.3pt; font-style: italic; background: rgba(255,255,255,.2); border-radius: 2mm; padding: 1mm 1.5mm; }
.proben { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.proben > div { border: 0.45mm solid var(--km); border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1.2mm; align-content: start; }
.proben .pk { display: flex; align-items: center; gap: 2mm; } .proben .e { font-size: 17pt; } .proben b { font: 700 12pt 'Bricolage'; color: var(--k); }
.proben ol { margin: 0; padding-left: 4.5mm; font-size: 9.6pt; display: grid; gap: .8mm; }
.tische { display: grid; grid-template-columns: 1fr auto 1fr; gap: 3mm; align-items: center; flex: none; }
.tische > div { display: grid; justify-items: center; gap: 1mm; font: 700 10pt 'Bricolage'; color: var(--k); }
.tische svg { height: 44mm; width: auto; }
.tische .pfeil { font: 700 22pt 'Bricolage'; color: var(--km); }
.runden3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5mm; flex: none; }
.runden3 > div { border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1mm; align-content: start; background: var(--kz); font-size: 9.8pt; }
.runden3 .rn { font: 700 8pt 'Bricolage'; text-transform: uppercase; letter-spacing: .08em; color: var(--k); } .runden3 b { font: 700 12pt 'Bricolage'; color: var(--k); }
.fragen2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.fragen2 > div { border-radius: 3.5mm; padding: 2.5mm 3.5mm; display: grid; gap: 1mm; align-content: start; }
.fragen2 b { font: 700 12pt 'Bricolage'; } .fragen2 span { font-size: 10pt; }
.kugel6 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; flex: none; }
.kugel6 > div { border: 0.4mm solid var(--km); border-radius: 3mm; padding: 1.8mm 2.5mm; display: grid; grid-template-columns: auto 1fr; gap: .6mm 2mm; align-items: center; font-size: 9.2pt; }
.kugel6 .e { font-size: 14pt; grid-row: span 2; } .kugel6 .ok { display: flex; gap: 1.2mm; align-items: center; font-size: 8.3pt; color: var(--leise); font-weight: 700; }
.kugel6 .ok i { width: 4.6mm; height: 4.6mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; }
.treppe5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; align-items: end; flex: none; }
.treppe5 > div { border-radius: 3mm 3mm 0 0; padding: 2mm 2.2mm; display: grid; gap: .8mm; color: #fff; align-content: start; justify-items: start; font: 700 10pt/1.15 'Bricolage'; }
.treppe5 .sn { font-size: 15pt; opacity: .85; } .treppe5 .e { font-size: 14pt; }
.chips-gut { display: flex; flex-wrap: wrap; gap: 1.5mm 2mm; align-items: center; flex: none; }
.chips-gut .lab { font-size: 9.8pt; color: var(--leise); width: 100%; }
.chips-gut span:not(.lab) { background: #dcf2ec; color: #0b6b59; border-radius: 99px; padding: .8mm 3mm; font-weight: 700; font-size: 10pt; }
.du-ich { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.du-ich > div { border-radius: 3.5mm; padding: 2.5mm 3.5mm; display: grid; gap: 1mm; }
.du-ich b { font: 700 12pt 'Bricolage'; } .du-ich .bsp { font-style: italic; font-size: 10pt; } .du-ich span.f { font-size: 9.8pt; font-weight: 700; }
.teile6 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.8mm 3mm; flex: none; }
.teile6 > div { display: grid; grid-template-columns: 1fr 9mm; gap: 2mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding: 1.2mm 0; font-size: 10.3pt; }
.teile6 i { width: 8.5mm; height: 8mm; border: 0.45mm solid var(--k); border-radius: 1.8mm; background: #fff; display: inline-block; }
.bruecke { display: grid; grid-template-columns: 9mm repeat(5, 1fr) 9mm; gap: 1.8mm; align-items: stretch; flex: none; }
.bruecke > div { border-radius: 3mm; padding: 2mm 2.2mm; display: grid; gap: .8mm; color: #fff; align-content: start; }
.bruecke .sn { font: 700 14pt/1 'Bricolage'; opacity: .85; } .bruecke .e { font-size: 14pt; } .bruecke b { font: 700 10.5pt/1.1 'Bricolage'; } .bruecke span.t { font-size: 8.6pt; }
.bruecke .ende { display: grid; place-items: center; font: 700 11pt 'Bricolage'; color: var(--k); background: var(--kz); border-radius: 3mm; }
.blasen { display: flex; justify-content: space-around; align-items: flex-end; flex: none; }
.blasen svg { height: 30mm; width: auto; }
.atemtakt { display: grid; grid-template-columns: 4fr 6fr; gap: 2mm; flex: none; }
.atemtakt > div { border-radius: 3mm; padding: 2mm 3mm; display: grid; gap: 1.2mm; }
.atemtakt b { font: 700 11pt 'Bricolage'; }
.atemtakt .z { display: flex; gap: 1.5mm; } .atemtakt .z span { flex: 1; height: 8mm; border-radius: 2mm; display: grid; place-items: center; font: 700 11pt 'Bricolage'; background: rgba(255,255,255,.75); }
.signale { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.signale > div { border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: .8mm; color: #fff; align-content: start; }
.signale .e { font-size: 17pt; } .signale b { font: 700 12pt 'Bricolage'; } .signale span.t { font-size: 9.4pt; }
.hilfe-leiste { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5mm 4mm; border: 0.45mm solid var(--k); border-radius: 3mm; padding: 2mm 3.5mm; font-size: 9.8pt; flex: none; }
.hilfe-leiste b { color: var(--k); font-family: 'Bricolage'; }
.hilfe-leiste span { display: inline-flex; gap: 1.2mm; align-items: center; font-weight: 700; }
.hilfeseite { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.hilfeseite > div { display: grid; grid-template-columns: 11mm 1fr; gap: 2.5mm; align-items: center; border: 0.5mm solid var(--km); border-radius: 4mm; padding: 2.5mm 3mm; }
.hilfeseite .e { font-size: 20pt; text-align: center; } .hilfeseite b { font: 700 11.5pt 'Bricolage'; color: var(--k); display: block; } .hilfeseite span.t { font-size: 9.5pt; color: var(--leise); }
.hilfeseite .l { display: inline-block; width: 30mm; border-bottom: 0.3mm solid var(--linie); height: 5mm; vertical-align: bottom; }
.blick { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.blick > div { border-radius: 4mm; padding: 3mm 4mm; display: grid; gap: 1.2mm; align-content: start; }
.blick .kn { font: 700 8.5pt 'Bricolage'; letter-spacing: .1em; text-transform: uppercase; } .blick b { font: 700 13pt/1.15 'Bricolage'; } .blick span.t { font-size: 10pt; }
.nie { background: var(--k); color: #fff; border-radius: 5mm; padding: 5mm 6mm; text-align: center; font: 700 19pt/1.2 'Bricolage'; flex: none; }
.nie span { display: block; font: 400 11.5pt 'Atkinson'; opacity: .92; margin-top: 1.5mm; }
`;

// ---------------------------------------------------------------- Grafiken
// Der Freundschafts-Tisch mit vier Beinen; wackelig: ein Bein fehlt, der Tisch kippt, der Ball rollt weg
function tischSvg(wackelig = false) {
  const farbe = '#5a4fcf', zart = '#eceafc';
  const bein = (x, y, i, lab, fehlt) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 46}" stroke="${fehlt ? '#c9d0da' : farbe}" stroke-width="${fehlt ? 1.4 : 4}" stroke-linecap="round"${fehlt ? ' stroke-dasharray="3 3"' : ''}/><text x="${x}" y="${y + 56}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="9" fill="${fehlt ? '#9aa3b2' : farbe}">${lab}</text>`;
  const beine = [[26, 44, 'Vertrauen'], [116, 44, 'Respekt'], [150, 24, 'Spaß'], [62, 24, 'Geben/Nehmen']];
  let tisch = `<polygon points="18,40 124,40 158,18 54,18" fill="${zart}" stroke="${farbe}" stroke-width="2" stroke-linejoin="round"/><polygon points="18,40 124,40 124,46 18,46" fill="${farbe}"/><polygon points="124,40 158,18 158,24 124,46" fill="${farbe}" opacity=".8"/>`;
  tisch += beine.map(([x, y, l], i) => bein(x, y, i, l, wackelig && i === 2)).join('');
  const ball = wackelig ? `<circle cx="168" cy="104" r="7" fill="#e08a0b"/>` : `<circle cx="88" cy="22" r="7" fill="#e08a0b"/>`;
  const inhalt = wackelig ? `<g transform="rotate(8 26 90)">${tisch}</g>${ball}` : tisch + ball;
  return `<svg viewBox="0 -6 182 120">${inhalt}</svg>`;
}
// Fünf Seifenblasen, die größer werden: nach jedem Atemzug eine ausmalen
function blasenSvg() {
  return [9, 12, 15, 18, 22].map((r, i) => `<svg viewBox="0 0 ${2 * r + 4} ${2 * r + 16}" style="height:${10 + i * 5}mm"><circle cx="${r + 2}" cy="${r + 2}" r="${r}" fill="#fff" stroke="#e08a0b" stroke-width="1" stroke-dasharray="2.5 1.8"/><path d="M${r - r * 0.45} ${r - r * 0.35} a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.5} -${r * 0.3}" stroke="#f6d39a" stroke-width="1.4" fill="none" stroke-linecap="round"/><text x="${r + 2}" y="${2 * r + 13}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="8" fill="#a35f00">${i + 1}</text></svg>`).join('');
}

// ---------------------------------------------------------------- kleine Bausteine
const hilfeLeiste = () => `<div class="hilfe-leiste"><b>Hilfe:</b><span><span class="e">🧑‍🏫</span>Klassenlehrer/in</span><span><span class="e">🧡</span>SePAS</span><span><span class="e">📞</span>116 111</span><span><span class="e">💻</span>BEE SECURE 8002 1234</span><span><span class="e">🚨</span>112</span></div>`;
const kreisEin = (l) => `<div class="kreis3">${l.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
// Ankreuz-Tabelle: Kopf links, Spalten [[emoji, text]], Zeilen (Texte)
const kreuzTabelle = (links, spalten, zeilen, { nummer = true, fett = false } = {}) => `<table class="beob${fett ? ' fett' : ''}"><thead><tr><th style="text-align:left">${links}</th>${spalten.map(([e, t]) => `<th><span class="e">${e}</span>${t}</th>`).join('')}</tr></thead><tbody>
  ${zeilen.map((z, i) => `<tr><td>${nummer ? `<span class="nr">${i + 1}</span>` : ''}${esc(z)}</td>${spalten.map(() => '<td class="c"><i></i></td>').join('')}</tr>`).join('')}</tbody></table>`;
// Farbige Schritt-Kästen: [[emoji, titel, beispiel]]
const stufen = (l, farben) => `<div class="stufen" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(([e, t, b], i) => `<div style="background:${farben[i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b>${b ? `<span class="bsp">${esc(b)}</span>` : ''}</div>`).join('')}</div>`;
const gesichter = '<span class="g"><span>😀</span><span>🙂</span><span>😐</span><span>🙁</span></span>';
const atemtakt = () => `<div class="atemtakt"><div style="background:#fdf0d8;color:#a35f00"><b>einatmen durch die Nase</b><div class="z">${[1, 2, 3, 4].map((n) => `<span>${n}</span>`).join('')}</div></div><div style="background:#dcf2ec;color:#0b6b59"><b>ausatmen durch den Mund</b><div class="z">${[1, 2, 3, 4, 5, 6].map((n) => `<span>${n}</span>`).join('')}</div></div></div>`;

// ---------------------------------------------------------------- Heft
function heft() {
  zuruecksetzen();
  const s = [];
  s.push(deckel('Gute Freunde erkennen, Freunde finden, Streit klären und Druck erkennen', [['u:u-amira', 80], ['a:u-ben', 82], ['u:u-lio', 60], ['u:u-lea', 80], ['k:u-sami', 80], ['a:u-chloe', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Freunde sind wichtig. Aber was macht eine gute Freundschaft aus? Eine gute Freundschaft steht auf vier Beinen, wie ein Tisch: Vertrauen, Geben und Nehmen, Respekt und Spaß. In diesem Kapitel testet ihr mit einem Tablett, was passiert, wenn ein Bein fehlt. Ihr lauft zu den vier Beinen und probiert aus, wie man selbst ein guter Freund ist.', [
    ['1.1', 'Das Tablett-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'zu viert'], ['raum', 'Raum'])],
    ['1.2', 'Vier Ecken, vier Beine', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['1.3', 'Drei Proben für gute Freunde', meta(['uhr', '45 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
    ['1.4', 'Rücken an Rücken atmen', meta(['uhr', '10 Min'], ['paar', 'zu zweit'])],
  ], 'Worauf steht eine gute Freundschaft?', 'n:k3-kopf'));

  s.push(seite(1, `
    ${ueb('1.1', 'Das Tablett-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'zu viert'], ['raum', 'Raum']))}
    <p class="lead">Ein Tisch braucht vier Beine. Eine Freundschaft auch. Was passiert, wenn ein Bein fehlt? Ihr testet es mit einem Tablett und einem Ball.</p>
    <div class="beine4">${BEINE.map(([e, t, b]) => `<div><span class="kopf3"><span class="e">${e}</span><b>${t}</b></span><span class="t">${b}</span></div>`).join('')}</div>
    ${vorhersage('Schafft ihr den Weg, wenn nur noch drei das Tablett halten?', ['ja, leicht', 'ja, aber es wackelt', 'nein, der Ball fällt'])}
    ${aktion('gruppe', 'So geht das Experiment', ['Ihr seid vier. Jede Person zieht eine Bein-Karte und hält eine Ecke vom Tablett.', 'Legt den Ball in die Mitte. Tragt das Tablett zusammen bis zur Tafel und zurück.', 'Runde 2: Die Lehrperson nennt ein Bein. Diese Person lässt los und geht nur mit.', 'Tragt das Tablett wieder den gleichen Weg. Zählt, wie oft der Ball herunterfällt.'])}
    <div class="mass2" style="grid-template-columns:auto 1fr 1fr">
      <span></span><span class="k">Ball gefallen</span><span class="k">Zeit</span>
      <span><span class="e">🪑</span> <b>4 Beine</b></span><span class="z"><i></i>mal</span><span class="z"><i></i>Sek.</span>
      <span><span class="e">⚠️</span> <b>3 Beine</b></span><span class="z"><i></i>mal</span><span class="z"><i></i>Sek.</span>
    </div>
    <div class="tische"><div>${tischSvg(false)}<span>Alle vier Beine</span></div><span class="pfeil">→</span><div>${tischSvg(true)}<span>Ein Bein fehlt</span></div></div>
    ${wissen('Fehlt ein Bein, wackelt der Tisch. So ist es auch bei Freunden. Wenn das Vertrauen fehlt oder einer immer nur nimmt, wird die Freundschaft wackelig. Die gute Nachricht: Ein Bein kann man reparieren. Darüber reden ist der erste Schritt.')}
  `));

  s.push(seite(1, `
    ${ueb('1.2', 'Vier Ecken, vier Beine', meta(['uhr', '15 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">In jeder Ecke des Raums hängt ein Bein der Freundschaft. Eure Lehrperson liest eine Szene vor. Welches Bein wackelt hier?</p>
    ${aktion('raum', 'So geht es', ['Alle stehen in der Mitte des Raums.', 'Die Lehrperson liest eine Szene vor. Du gehst in die Ecke mit dem Bein, das wackelt.', 'Die Lehrperson fragt zwei Personen: Warum stehst du hier?', 'Zurück in die Mitte. Kreuz in der Tabelle an, welches Bein wackelt.'])}
    ${kreuzTabelle('Szene', BEINE.map(([e, t]) => [e, t]), ECKEN_SZENEN.map(([t]) => t))}
    ${teil('!', 'Welches Bein ist dir bei einem Freund am wichtigsten? Kreis es ein.')}
    ${kreisEin(BEINE.map(([e, t]) => e + ' ' + t))}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 70mm">
      ${wissen('Kein Freund ist perfekt. Mal wackelt ein Bein. Das ist normal. Wichtig ist: Ihr merkt es und redet darüber. Dann kann das Bein wieder fest werden.')}
      ${sprecher(peep('u:k4-team', 44), 'Auf dich kann ich mich verlassen.', 20)}
    </div>
  `));

  s.push(seite(1, `
    ${ueb('1.3', 'Drei Proben für gute Freunde', meta(['uhr', '45 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">Ein guter Freund hört zu, hält sein Wort und freut sich mit. Das klingt leicht. Probiert es aus, in drei kurzen Proben. Ihr seid zu dritt: A, B und C. Nach jeder Probe tauscht ihr die Rollen.</p>
    <div class="proben">${PROBEN.map(([e, t, l]) => `<div><span class="pk"><span class="e">${e}</span><b>${t}</b></span><ol>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>`).join('')}</div>
    ${regel('C schaut zu und achtet auf die Zeit. Beim Wort-halten-Gang: langsam gehen, nichts in den Weg stellen. Wer die Augen nicht schließen will, schaut auf den Boden.')}
    ${vorhersage('Bei der Mitfreu-Probe: Nach welcher Antwort fühlt sich A näher?', ['nach „Aha.“', 'nach „Wow!“', 'gleich'])}
    <div class="mass2" style="grid-template-columns:auto 1fr">
      <span><span class="e">👂</span> <b>Zuhören</b></span><span class="z" style="justify-content:flex-start">B hat <i></i> von 3 Dingen behalten.</span>
      <span><span class="e">🤞</span> <b>Wort halten</b></span><span class="z" style="justify-content:flex-start">So sicher habe ich mich gefühlt: ${gesichter}</span>
      <span><span class="e">🎉</span> <b>Mitfreuen</b></span><span class="z" style="justify-content:flex-start">So nah nach „Aha.“ ${gesichter} nach „Wow!“ ${gesichter}</span>
    </div>
    <div class="zwei" style="align-items:end">
      ${sprecher(peep('u:k2-lachen', 40), 'Wir bekommen einen Hund!', 20)}
      ${sprecher(peep('k:k1-wach', 40), 'Wow! Wie soll er heißen?', 20)}
    </div>
    ${wissen('Wie jemand auf eine gute Nachricht antwortet, ist für eine Freundschaft sehr wichtig. Wer sich mitfreut und nachfragt, hat oft engere Beziehungen (Gable und andere, 2004). Merk dir: zuhören, Wort halten, mitfreuen.')}
  `));

  s.push(seite(1, `
    ${ueb('1.4', 'Rücken an Rücken atmen', meta(['uhr', '10 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Freunde merken oft, wie es dem anderen geht, auch ohne Worte. In dieser Übung spürt ihr nur den Atem.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Setzt euch Rücken an Rücken auf den Boden. Wer das nicht mag, setzt sich Schulter an Schulter.', 'Schließt die Augen oder schaut auf den Boden. Atmet ruhig.', 'Spür den Rücken der anderen Person. Merkst du, wann sie einatmet?', 'Versucht, ohne Worte im gleichen Takt zu atmen. Eine Minute lang.', 'Steht langsam auf und sagt: „Danke.“'])}
      ${peep('u:k4-still', 46)}
    </div>
    ${ankreuzen('Habt ihr im gleichen Takt geatmet?', ['ja', 'manchmal', 'nein'])}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['ruhiger', 'gleich', 'unruhiger'])}
    ${teil('!', 'Kreis die vier Beine einer guten Freundschaft ein.')}
    ${kreisEin(['Vertrauen', 'viel Geld', 'Geben und Nehmen', 'immer gleiche Meinung', 'Respekt', 'beliebt sein', 'Spaß'])}
    ${teil('!', 'Das kann ich gut als Freund. Kreuz an.')}
    ${tickliste([['👂', 'zuhören'], ['🤞', 'Wort halten'], ['🎉', 'mich mitfreuen'], ['🤝', 'helfen'], ['😄', 'andere zum Lachen bringen'], ['🤫', 'Geheimnisse für mich behalten']], 3)}
    <div style="flex:1"></div>
    ${check(['Ich kenne die vier Beine einer guten Freundschaft.', 'Ich merke, wenn ein Bein wackelt.', 'Ich weiß, wie ich selbst ein guter Freund sein kann.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Freunde findet man nicht an einem Tag. Freundschaft wächst Schritt für Schritt. Am Anfang stehen ein Lächeln, eine Frage und eine Gemeinsamkeit. In diesem Kapitel testest du, welche Fragen ein Gespräch am Laufen halten. Du triffst viele aus deiner Klasse im Kugellager. Und du übst, was du tust, wenn jemand Nein sagt.', [
    ['2.1', 'Das Fragen-Experiment', meta(['uhr', '15 Min'], ['gruppe', 'zu dritt'])],
    ['2.2', 'Das Kugellager', meta(['uhr', '35 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['2.3', 'Die Ansprech-Treppe', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'])],
    ['2.4', 'Boden, Atem, Lächeln', meta(['uhr', '8 Min'], ['allein', 'allein'])],
  ], 'Wie wird aus einem Hallo eine Freundschaft?', 'u:k3-kopf'));

  s.push(seite(2, `
    ${ueb('2.1', 'Das Fragen-Experiment', meta(['uhr', '15 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Manche Fragen öffnen ein Gespräch. Andere machen es schnell zu. Findet heraus, welche.</p>
    <div class="fragen2">
      <div style="background:#fbe3ea;color:#9b2448"><b>🔒 Zu-Fragen</b><span>Darauf antwortet man mit Ja, Nein oder einem Wort.</span>${ZU_FRAGEN.map((f) => `<span>„${esc(f)}“</span>`).join('')}</div>
      <div style="background:#dcf2ec;color:#0b6b59"><b>🔓 Offene Fragen</b><span>Darauf erzählt man etwas. Sie beginnen oft mit Wie, Was oder Warum.</span>${OFFEN_FRAGEN.map((f) => `<span>„${esc(f)}“</span>`).join('')}</div>
    </div>
    ${vorhersage('In welcher Runde sagt B mehr Sätze?', ['Runde 1', 'Runde 2', 'gleich viele'])}
    ${aktion('gruppe', 'So geht das Experiment', ['A fragt, B antwortet, C zählt. Jede Runde dauert eine Minute.', 'Runde 1: A stellt nur Zu-Fragen. B antwortet ehrlich, aber nur auf die Frage.', 'C macht für jeden Satz von B einen Strich.', 'Runde 2: A stellt offene Fragen und fragt nach: „Und dann?“ C zählt wieder.', 'Tauscht die Rollen, bis jeder einmal B war.'])}
    <div class="mass2" style="grid-template-columns:auto 1fr 1fr">
      <span></span><span class="k">Striche von C</span><span class="k">Sätze von B</span>
      <span><span class="e">🔒</span> <b>Runde 1</b></span><span class="z"><i style="width:34mm"></i></span><span class="z"><i></i></span>
      <span><span class="e">🔓</span> <b>Runde 2</b></span><span class="z"><i style="width:34mm"></i></span><span class="z"><i></i></span>
    </div>
    ${teil('!', 'Offen oder zu? Kreis die offenen Fragen ein.')}
    ${kreisEin(FRAGEN_KREIS)}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 62mm">
      ${wissen('Wer Fragen stellt und nachfragt, wirkt sympathischer. Das zeigen Versuche (Huang und andere, 2017). Merk dir vier Dinge: fragen, zuhören, nachfragen, von dir erzählen.')}
      ${sprecher(peep('f:k4-zuhoeren', 42), 'Und dann? Erzähl mal!', 20)}
    </div>
  `));

  s.push(seite(2, `
    ${ueb('2.2', 'Das Kugellager', meta(['uhr', '35 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Ihr bildet zwei Kreise. Innen und außen stehen sich immer zwei gegenüber. Nach jeder Runde geht der Außenkreis einen Platz weiter. So redest du mit vielen in kurzer Zeit.</p>
    ${aktion('klasse', 'So geht es', ['Zählt ab: 1, 2, 1, 2. Die Einsen bilden den Innenkreis und schauen nach außen. Die Zweien stellen sich gegenüber.', 'Die Lehrperson liest eine Frage-Karte vor. Ihr habt 90 Sekunden. Beide antworten, beide fragen nach.', 'Habt ihr eine Gemeinsamkeit gefunden? Dann zeigt euch einen Daumen hoch.', 'Der Außenkreis geht einen Platz nach rechts. Neue Frage.'])}
    ${teil('1', 'Kreuz nach jeder Runde an, ob ihr eine Gemeinsamkeit gefunden habt.')}
    <div class="kugel6">${KUGEL.slice(0, 6).map(([e, t], i) => `<div><span class="e">${e}</span><span><b>Runde ${i + 1}:</b> ${esc(t)}</span><span class="ok"><i></i> Gemeinsamkeit</span></div>`).join('')}</div>
    ${teil('2', 'Die geheime Frage nach der letzten Runde')}
    <p>Denk an dein letztes Gespräch. Schreib zwei Zahlen von 1 bis 5 auf einen Zettel, ohne Namen. Falte ihn und wirf ihn in die Box.</p>
    <div class="mass2" style="grid-template-columns:1fr auto">
      <span><b>Zahl 1:</b> So gut fand ich das Gespräch.</span><span class="z"><i style="width:12mm"></i></span>
      <span><b>Zahl 2:</b> So gut fand mein Partner das Gespräch, glaube ich.</span><span class="z"><i style="width:12mm"></i></span>
    </div>
    ${vorhersage('Bei wie vielen ist Zahl 2 kleiner als Zahl 1?', ['bei wenigen', 'bei etwa der Hälfte', 'bei den meisten'])}
    <div class="ankreuzen">${feld('Ergebnis: Bei', 'von', 12)}${feld('', 'Personen ist Zahl 2 kleiner.', 12)}</div>
    ${wissen('Viele glauben nach einem Gespräch, dass sie dem anderen weniger gefallen haben. In Wahrheit mochte der andere sie mehr. Forscher nennen das die Sympathie-Lücke (Boothby und andere, 2018). Andere mögen dich oft mehr, als du denkst.')}
  `));

  s.push(seite(2, `
    ${ueb('2.3', 'Die Ansprech-Treppe', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Jemanden ansprechen ist leichter in kleinen Schritten. Fünf Stufen führen vom Lächeln zur Verabredung. Manchmal sagt jemand Nein. Auch das übt ihr.</p>
    <div class="treppe5">${TREPPE.map(([e, t], i) => `<div style="background:${BRUECKE_FARBEN[i]};height:${25 + i * 5}mm"><span class="sn">${i + 1}</span><span class="e">${e}</span>${t}</div>`).join('')}</div>
    ${aktion('karten', 'Das Rollenspiel zu dritt', ['A zieht eine Orts-Karte: Wo trefft ihr euch? B zieht verdeckt eine Antwort-Karte.', 'A geht die Treppe hoch, Stufe für Stufe. B spielt mit und antwortet freundlich.', 'Auf Stufe 5 macht A einen Vorschlag. Jetzt antwortet B so, wie es auf der Antwort-Karte steht.', 'A reagiert freundlich, auch bei einem Nein. C kreuzt an. Dann tauscht ihr.'])}
    <div class="chips-gut"><span class="lab">Bei einem Nein kannst du sagen:</span>${NACH_NEIN.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
    ${kreuzTabelle('Für C: Hat A das gemacht?', [...TREPPE.map(([e, t]) => [e, t]), ['💚', 'freundlich bei Nein']], ['Runde 1', 'Runde 2', 'Runde 3'], { nummer: false, fett: true })}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('u:k3-mut', 36), 'Hallo, ich bin Amira. Zeichnest du auch gern?', 16)}
      ${sprecher(peep('u:k1-winken', 36), 'Ja! Ich bin Sami.', 16)}
    </div>
    ${wissen('Ein Nein tut weh. Aber es sagt nichts über deinen Wert. Vielleicht hat der andere keine Zeit oder einen schlechten Tag. Sag freundlich „Okay“ und versuch es später oder bei jemand anderem. Ein Nein ist kein Urteil über dich.')}
  `));

  s.push(seite(2, `
    ${ueb('2.4', 'Boden, Atem, Lächeln', meta(['uhr', '8 Min'], ['allein', 'allein']))}
    <p class="lead">Vor einem Hallo klopft bei vielen das Herz. Das ist normal. Diese Übung macht dich ruhiger. Du kannst sie überall machen, auch im Bus.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Stell beide Füße fest auf den Boden. Spür, wie der Boden dich trägt.', 'Atme durch die Nase ein und zähl bis 4. Atme durch den Mund aus und zähl bis 6. Dreimal.', 'Lächle ein kleines bisschen. Spür, wie sich dein Gesicht verändert.', 'Denk an eine Person, mit der du gern reden würdest. Stell dir vor, wie du „Hallo“ sagst und sie zurücklächelt.'])}
      ${peep('d:k1-ruhig', 46)}
    </div>
    ${atemtakt()}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['mutiger', 'gleich', 'nervöser'])}
    ${teil('!', 'Mein kleiner Schritt diese Woche. Kreuz einen an.')}
    ${tickliste([['🙂', 'jemanden im Bus grüßen'], ['❓', 'in der Pause eine offene Frage stellen'], ['🍽️', 'mich in der Kantine zu jemandem setzen'], ['🎨', 'eine AG oder einen Verein anschauen'], ['👂', 'nachfragen: „Und dann?“'], ['📅', 'jemanden fragen: „Kommst du mit?“']], 3)}
    <div style="flex:1"></div>
    ${check(['Ich kann offene Fragen stellen.', 'Ich kenne die fünf Stufen, um jemanden anzusprechen.', 'Ich weiß: Ein Nein ist kein Urteil über mich.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Auch gute Freunde streiten. Mal gibt es Eifersucht, mal ein Missverständnis. Das heißt nicht, dass die Freundschaft vorbei ist. In diesem Kapitel spürst du mit den Händen, was Druck mit dem anderen macht. Ihr übt die Ich-Botschaft auf einem Weg am Boden. Und ihr geht zusammen über die Klärungs-Brücke.', [
    ['3.1', 'Das Hände-Experiment', meta(['uhr', '20 Min'], ['paar', 'zu zweit'])],
    ['3.2', 'Der Ich-Botschafts-Weg', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['3.3', 'Die Klärungs-Brücke', meta(['uhr', '40 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
    ['3.4', 'Die Seifenblase', meta(['uhr', '8 Min'], ['allein', 'allein'])],
  ], 'Wie klären wir einen Streit, ohne die Freundschaft zu verlieren?', 'a:k3-kopf'));

  s.push(seite(3, `
    ${ueb('3.1', 'Das Hände-Experiment', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Was passiert, wenn jemand Druck macht? Probiert es mit den Händen aus. Vorsichtig und langsam.</p>
    ${vorhersage('A drückt sanft gegen die Hände von B. Was macht B?', ['drückt zurück', 'gibt nach', 'nichts'])}
    ${aktion('paar', 'So geht das Experiment', ['Stellt euch gegenüber. Hebt die Hände auf Schulterhöhe. Die Handflächen berühren sich leicht.', 'A drückt langsam und sanft gegen die Hände von B. A sagt nichts dazu.', 'Was macht B? Merkt es euch.', 'Jetzt öffnet A die Hände und hält sie locker hin. Was macht B jetzt? Dann tauscht ihr.'])}
    ${ankreuzen('Bei Druck habe ich:', ['zurückgedrückt', 'nachgegeben', 'nichts gemacht'])}
    <div class="du-ich">
      <div style="background:#fbe3ea;color:#9b2448"><b>👉 Vorwurf = Druck</b><span class="bsp">„Du bist so unfair! Immer machst du alles ohne mich!“</span><span class="f">Der andere drückt zurück.</span></div>
      <div style="background:#dcf2ec;color:#0b6b59"><b>🗣️ Ich-Botschaft = offene Hand</b><span class="bsp">„Ich war traurig, als ihr ohne mich gegangen seid.“</span><span class="f">Der andere kann zuhören.</span></div>
    </div>
    ${wissen('Bei Druck drücken die meisten von allein zurück. Bei einem Vorwurf ist es genauso: Der andere wehrt sich. Eine Ich-Botschaft ist wie eine offene Hand. Dann kann der andere zuhören.')}
    ${teil('2', 'Das Gründe-Rennen')}
    <p>Deine Freundin Amira sitzt heute in Mathe neben jemand anderem. Dein erster Gedanke: „Sie ist sauer auf mich.“ Sammelt in der Gruppe in einer Minute andere Gründe. Die Lehrperson zählt mit.</p>
    <div class="ankreuzen">${feld('Unsere Gründe in einer Minute:', '', 16)}</div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 70mm">
      ${regel('Erst nachfragen, dann urteilen. Frag einfach: „Ist alles okay zwischen uns?“')}
      ${sprecher(peep('f:k4-erzaehlen', 40), 'Ich war traurig, als …', 18)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.2', 'Der Ich-Botschafts-Weg', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Drei Karten liegen hintereinander auf dem Boden. Auf jedem Feld sagst du einen Teil der Ich-Botschaft. So lernt dein Körper die Reihenfolge mit.</p>
    ${stufen(ICH3, ['#2f7fbf', '#5a4fcf', '#0e8a73'])}
    ${aktion('raum', 'So geht es', ['Ihr seid vier oder fünf. Legt die drei Boden-Karten hintereinander.', 'Eine Person zieht eine Krisen-Karte und liest sie vor.', 'Sie geht über die drei Felder und sagt auf jedem Feld einen Teil.', 'Die Gruppe zeigt Daumen hoch, wenn ein Teil gut war. Dann ist die nächste Person dran.'])}
    ${teil('!', 'Welcher Teil ist das? Schreib 1, 2 oder 3 ins Kästchen.')}
    <div class="teile6">${TEILE.map(([t]) => `<div><span>${esc(t)}</span><i></i></div>`).join('')}</div>
    ${teil('!', 'Diese Wörter machen aus einer Ich-Botschaft schnell einen Vorwurf. Kreis sie ein.')}
    ${kreisEin(['immer', 'ich', 'nie', 'traurig', 'du bist so …', 'ich wünsche mir'])}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 60mm">
      ${wissen('Eine Ich-Botschaft hat drei Teile: Was ist passiert? Wie geht es mir? Was wünsche ich mir? Wörter wie „immer“ und „nie“ lässt du weg. Sie klingen wie ein Angriff.')}
      ${peep('a:k3-schlichter', 52)}
    </div>
  `));

  s.push(seite(3, `
    ${ueb('3.3', 'Die Klärungs-Brücke', meta(['uhr', '40 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">Nach einem Streit stehen zwei Freunde auf zwei Seiten. Die Klärungs-Brücke hat fünf Schritte. Ihr geht sie von beiden Seiten und trefft euch in der Mitte.</p>
    <div class="bruecke"><span class="ende">A</span>${BRUECKE.map(([e, t, b], i) => `<div style="background:${BRUECKE_FARBEN[i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="t">${esc(b)}</span></div>`).join('')}<span class="ende">B</span></div>
    ${aktion('karten', 'Das Rollenspiel zu dritt', ['A und B ziehen eine Krisen-Karte. Die Karte ist erfunden. C beobachtet.', 'A und B stellen sich an die zwei Enden der Brücke. Bei jedem Schritt gehen beide einen Schritt aufeinander zu.', 'In der Mitte findet ihr eine Lösung. Wer etwas falsch gemacht hat, sagt Sorry, ohne „aber“.', 'C kreuzt an. Dann tauscht ihr, bis jeder einmal C war.'])}
    ${kreuzTabelle('Für C: Geschafft?', [...BRUECKE.map(([e, t]) => [e, t]), ['🙏', 'Sorry ohne „aber“']], ['Runde 1', 'Runde 2', 'Runde 3'], { nummer: false, fett: true })}
    <div class="chips-gut"><span class="lab">Nach einer Entschuldigung kannst du sagen:</span>${VERZEIHEN.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('a:k4-sorry', 44), 'Es tut mir leid, dass ich gelacht habe.', 22)}
      ${sprecher(peep('a:k4-ok', 44), 'Danke. Ich brauche noch etwas Zeit.', 22)}
    </div>
    ${wissen('Verzeihen heißt: den Ärger loslassen. Das darf Zeit brauchen. Du darfst sagen: „Ich brauche noch etwas Zeit.“ Und wer sich entschuldigt, sagt kein „aber“. Sonst klingt es wie eine Ausrede.')}
  `));

  s.push(seite(3, `
    ${ueb('3.4', 'Die Seifenblase', meta(['uhr', '8 Min'], ['allein', 'allein']))}
    <p class="lead">Im Ärger ist der Atem schnell und kurz. Ein Gespräch klappt besser, wenn du ruhig bist. Stell dir vor, du pustest eine Seifenblase. Ganz langsam, damit sie nicht platzt.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Setz dich bequem hin. Stell dir vor, du hältst einen Seifenblasen-Ring vor den Mund.', 'Atme durch die Nase ein.', 'Puste ganz langsam aus, mit runden Lippen. Die Blase wird größer und größer.', 'Mach das fünfmal. Jede Blase darf größer werden.', 'Lass die letzte Blase in Gedanken davonfliegen. Mit ihr fliegt ein Stück Ärger weg.'])}
      ${peep('a:k2-atmen', 46)}
    </div>
    ${teil('!', 'Mal nach jedem Atemzug eine Blase aus.')}
    <div class="blasen">${blasenSvg()}</div>
    ${ankreuzen('Nach dem Pusten fühle ich mich:', ['ruhiger', 'gleich', 'noch wütend'])}
    ${teil('!', 'Wenn es mit einem Freund kriselt, probiere ich … Kreuz eins oder zwei an.')}
    ${tickliste([['🧊', 'abkühlen, bevor ich rede'], ['❓', 'fragen: „Wie hast du das gemeint?“'], ['🗣️', 'mit „Ich …“ anfangen'], ['👂', 'die andere Seite anhören'], ['🙏', 'Sorry sagen, ohne „aber“'], ['🕊️', 'mir Zeit zum Verzeihen nehmen']], 3)}
    <div style="flex:1"></div>
    ${check(['Ich kann eine Ich-Botschaft in drei Teilen sagen.', 'Ich kenne die fünf Schritte der Klärungs-Brücke.', 'Ich weiß: Erst nachfragen, dann urteilen.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Eine gute Freundschaft fühlt sich frei an. Manchmal wird aus Freundschaft aber Druck. Jemand kontrolliert dich, nutzt dich aus oder verlangt, dass du schweigst. In diesem Kapitel spürst du in einem Spiel, wie sich Kontrolle anfühlt. Ihr lernt vier Warnsignale kennen. Und ihr übt, Nein zu sagen und trotzdem freundlich zu bleiben.', [
    ['4.1', 'Folge meiner Hand', meta(['uhr', '20 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['4.2', 'Die Warnsignal-Linie', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum'])],
    ['4.3', 'Nein sagen, Freund bleiben', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'])],
    ['4.4', 'Den Rucksack abstellen', meta(['uhr', '10 Min'], ['allein', 'allein'])],
  ], 'Woran merke ich, dass aus Freundschaft Druck wird?', 'n:k4-kopf'));

  s.push(seite(4, `
    ${ueb('4.1', 'Folge meiner Hand', meta(['uhr', '20 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Ein Spiel aus dem Theater. Eine Person führt, die andere folgt. Wie fühlt es sich an, wenn immer nur einer bestimmt? Und wie, wenn ihr es zusammen macht?</p>
    ${vorhersage('Wann fühlst du dich am wohlsten?', ['wenn ich folge', 'wenn ich führe', 'wenn wir es zusammen machen'])}
    <div class="runden3">
      <div><span class="rn">Runde 1 · 1 Min.</span><b>A führt</b><span>A hält die Hand flach vor das Gesicht von B, eine Handbreit entfernt. B folgt der Hand mit dem Gesicht, immer im gleichen Abstand. A führt B durch den Raum.</span></div>
      <div><span class="rn">Runde 2 · 1 Min.</span><b>B führt</b><span>Jetzt tauscht ihr. B führt, A folgt.</span></div>
      <div><span class="rn">Runde 3 · 1 Min.</span><b>Zusammen</b><span>Ihr haltet einen Stift zwischen euren Zeigefingern. Bewegt euch zusammen durch den Raum, ohne dass er fällt. Keiner bestimmt allein.</span></div>
    </div>
    ${regel('Langsam bewegen. Nicht gegen Tische oder Wände führen. Wer folgt, darf jederzeit „Stopp“ sagen.')}
    <div class="mass2" style="grid-template-columns:auto 1fr">
      <span class="k" style="text-align:left">So wohl habe ich mich gefühlt</span><span></span>
      <span><span class="e">🧍</span> <b>wenn ich folge</b></span><span class="z" style="justify-content:flex-start">${gesichter}</span>
      <span><span class="e">👆</span> <b>wenn ich führe</b></span><span class="z" style="justify-content:flex-start">${gesichter}</span>
      <span><span class="e">✏️</span> <b>zusammen</b></span><span class="z" style="justify-content:flex-start">${gesichter}</span>
    </div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 50mm">
      ${wissen('Wer immer folgen muss, fühlt sich bald unwohl oder klein. Bestimmt ein Freund immer, wo du bist und mit wem du redest? Das ist Kontrolle. In einer guten Freundschaft entscheidet ihr zusammen. Gute Freunde lassen dir Luft.')}
      ${peep('g:k3-gruppe', 50)}
    </div>
  `));

  s.push(seite(4, `
    ${ueb('4.2', 'Die Warnsignal-Linie', meta(['uhr', '20 Min'], ['klasse', 'Klasse'], ['raum', 'Raum']))}
    <p class="lead">Am Boden liegt eine lange Linie. Auf der einen Seite steht 💚 „tut gut“, auf der anderen 🚩 „Warnsignal“. An der Wand hängen vier Plakate mit den Warnsignalen.</p>
    <div class="signale">${SIGNALE.map(([e, t, b], i) => `<div style="background:${SIGNAL_FARBEN[i]}"><span class="e">${e}</span><b>${t}</b><span class="t">${esc(b)}</span></div>`).join('')}</div>
    ${aktion('raum', 'So geht es', ['Die Lehrperson liest eine Szene vor. Stell dich auf die Linie: Tut das gut, oder ist es ein Warnsignal?', 'Wer bei 🚩 steht, zeigt auf ein Warnsignal-Plakat an der Wand.', 'Zwei Personen sagen, warum sie da stehen. Danach kreuzt du in der Tabelle an.'])}
    ${kreuzTabelle('Szene', [['💚', 'tut gut'], ...SIGNALE.map(([e, t]) => [e, t])], LINIE.map(([t]) => t))}
    ${wissen('Ein Warnsignal heißt nicht, dass der andere ein schlechter Mensch ist. Aber hier stimmt etwas nicht. Hör auf dein Bauchgefühl. Fühlt sich etwas eng oder schwer an, nimm das ernst und rede darüber.')}
  `));

  s.push(seite(4, `
    ${ueb('4.3', 'Nein sagen, Freund bleiben', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Ein echter Freund hält dein Nein aus. Ihr übt einen Satz in zwei Teilen: ein klares Nein und ein freundlicher Satz. Und ihr übt, was du tust, wenn der Druck bleibt.</p>
    ${stufen(NEIN3, ['#d4446c', '#0e8a73', '#5a4fcf'])}
    ${aktion('karten', 'Das Rollenspiel zu dritt', ['A zieht eine Druck-Karte und sagt den Satz zu B. Die Karten sind erfunden.', 'B antwortet mit Schritt 1 und 2. Ruhige Stimme, gerade stehen, A anschauen.', 'A zieht eine Reaktions-Karte. Entweder sagt A „Okay.“ oder macht noch mehr Druck.', 'Bei mehr Druck geht B weg: Schritt 3. C kreuzt an. Dann tauscht ihr.'])}
    ${kreuzTabelle('Für C: Hat B das gemacht?', [['✋', 'klares Nein'], ['💚', 'freundlicher Satz'], ['🗣️', 'ruhige Stimme'], ['🚪', 'gehen bei Druck']], ['Runde 1', 'Runde 2', 'Runde 3'], { nummer: false, fett: true })}
    ${ankreuzen('Nein sagen und freundlich bleiben war für mich:', ['leicht', 'geht so', 'schwer'])}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('g:k2-druck', 44), 'Komm schon! Sonst bist du nicht mehr mein Freund.', 22)}
      ${sprecher(peep('g:k2-nein', 44), 'Nein, das mache ich nicht. Ich mag dich trotzdem.', 22)}
    </div>
    ${wissen('Echte Freunde akzeptieren ein Nein. Vielleicht sind sie kurz enttäuscht, aber sie bleiben deine Freunde. Wer nach einem Nein droht oder dich auslacht, macht Druck. Dann darfst du gehen und Hilfe holen. Es ist nicht deine Schuld.')}
  `));

  s.push(seite(4, `
    ${ueb('4.4', 'Den Rucksack abstellen', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <p class="lead">Druck in einer Freundschaft fühlt sich oft an wie ein schwerer Rucksack. Du trägst ihn überall mit. In dieser Übung spürst du, wie es ist, ihn abzustellen.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Nimm deine Schultasche auf den Schoß. Halte sie mit beiden Armen fest an dich gedrückt.', 'Spür das Gewicht. Zieh die Schultern etwas hoch. Atme dreimal so.', 'Stell die Tasche langsam auf den Boden. Lass die Schultern sinken.', 'Atme lange aus. Sag dir in Gedanken: „Schwere Sachen muss ich nicht allein tragen.“'])}
      ${peep('d:k4-ruhig', 38)}
    </div>
    ${ankreuzen('Nach dem Abstellen fühle ich mich:', ['leichter', 'gleich', 'schwerer'])}
    ${teil('!', 'Gutes oder schlechtes Geheimnis? Kreis die schlechten Geheimnisse ein.')}
    ${kreisEin(GEHEIMNISSE)}
    ${regel('Schlechte Geheimnisse machen Angst oder schaden jemandem. Die darfst du erzählen. Das ist kein Petzen, sondern Hilfe holen.')}
    ${teil('!', 'Wenn mir eine Freundschaft nicht guttut, kann ich … Kreuz an.')}
    ${tickliste([['✋', 'klar Nein sagen'], ['🧭', 'auf mein Bauchgefühl hören'], ['👫', 'mehr Zeit mit anderen verbringen'], ['🧑‍🏫', 'mit dem SePAS reden'], ['👨‍👩‍👧', 'mit meiner Familie reden'], ['📞', '116 111 anrufen']], 3)}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich kenne vier Warnsignale in einer Freundschaft.', 'Ich kann Nein sagen und freundlich bleiben.', 'Ich weiß, wo ich Hilfe bekomme.'])}
  `));

  s.push(seite(4, `
    <div class="ueb"><div class="ueb-zeile"><span class="ueb-nr">Für dich</span></div><h2>Freundschaft auf einen Blick</h2></div>
    <p class="lead">Das Wichtigste aus allen vier Kapiteln. Und wo du Hilfe bekommst, wenn eine Freundschaft dir nicht guttut.</p>
    <div class="blick">${[
      [1, 'Vier Beine', 'Vertrauen, Geben und Nehmen, Respekt, Spaß. Zuhören, Wort halten, mitfreuen.'],
      [2, 'Schritt für Schritt', 'Lächeln, Name, offene Frage, Gemeinsamkeit, Vorschlag. Ein Nein ist kein Urteil über dich.'],
      [3, 'Klären statt kämpfen', 'Erst nachfragen, dann urteilen. Ich-Botschaft: Was ist passiert? Wie geht es mir? Was wünsche ich mir?'],
      [4, 'Druck erkennen', 'Kontrolle, Ausnutzen, Druck, Schweigen müssen. Ein echter Freund hält dein Nein aus.'],
    ].map(([n, t, b]) => `<div style="background:${KAP[n].z}"><span class="kn" style="color:${KAP[n].f}">Kapitel ${n}</span><b style="color:${KAP[n].f}">${t}</b><span class="t">${b}</span></div>`).join('')}</div>
    <div class="hilfeseite">${HILFE.map(([e, t, b]) => `<div><span class="e">${e}</span><span><b>${t}</b><span class="t">${b}${b === 'Raum:' ? ' <span class="l"></span>' : ''}</span></span></div>`).join('')}</div>
    <div class="nie">Du darfst gehen. Und du darfst Hilfe holen.<span>Wenn dich jemand unter Druck setzt, ist das nicht deine Schuld.</span></div>
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end;gap:10mm">${peep('g:k4-hilfe', 56)}${peep('u:k4-team', 54)}${peep('f:k4-zuhoeren', 56)}</div>
  `));
  return s.join('\n');
}

// ---------------------------------------------------------------- Karten
function karten() {
  const b = [];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  // S. 1: Bein-Karten für drei Vierergruppen
  const bein = ([e, w, s2]) => karte('Bein', vi[0], vi[1], 'Übung 1.1', { e, w, s: s2 });
  b.push(raster('Bein-Karten', 'Übung 1.1 · drei Sätze mit je vier Karten · ausschneiden', [...BEINE.map(bein), ...BEINE.map(bein), ...BEINE.map(bein)]));
  // S. 2–3: Ecken-Plakate, zwei pro Seite
  const plakat = (inhalt, oben) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5mm;text-align:center;padding:12mm 18mm;${oben ? 'border-bottom:0.4mm dashed #8f9a94' : ''}">${inhalt}</div>`;
  for (let i = 0; i < 4; i += 2) {
    b.push(`<section class="pm" style="padding:0;gap:0">${BEINE.slice(i, i + 2).map(([e, t, s2], j) => plakat(`<span style="font:700 16pt Bricolage;color:#5a4fcf">Ecke ${i + j + 1} · Übung 1.2</span><span style="font-family:'Noto Color Emoji';font-size:60pt;line-height:1">${e}</span><h1 style="font-size:40pt;line-height:1.1;color:#5a4fcf">${esc(t)}</h1><p style="font-size:15pt;color:#5b6474;max-width:150mm">${esc(s2)}</p>`, j === 0)).join('')}</section>`);
  }
  // S. 4: Themen und gute Nachrichten (Drei Proben)
  b.push(raster('Themen und gute Nachrichten', 'Übung 1.3 · ein Satz pro Dreiergruppe', [...THEMEN.map(([e, w]) => karte('Zuhör-Probe', vi[0], vi[1], 'Thema', { e, w, s: 'Erzähl eine Minute lang.' })), ...GUTE_NACHRICHT.map(([e, w]) => karte('Mitfreu-Probe', or[0], or[1], 'gute Nachricht', { e, w }, 'text'))]));
  // S. 5: Frage-Karten für das Kugellager
  b.push(raster('Frage-Karten für das Kugellager', 'Übung 2.2 · für die Lehrperson zum Vorlesen', KUGEL.map(([e, w], i) => karte('Kugellager', gr[0], gr[1], 'Runde ' + (i + 1), { e, w }, 'text'))));
  // S. 6: Orts- und Antwort-Karten
  b.push(raster('Orte und Antworten', 'Übung 2.3 · ein Satz pro Dreiergruppe', [...ORTE.map(([e, w, s2]) => karte('Ort', gr[0], gr[1], 'Übung 2.3', { e, w, s: s2 })), ...ANTWORTEN.map(([e, w, s2]) => karte('Antwort', or[0], or[1], 'verdeckt ziehen', { e, w, s: s2 }))]));
  // S. 7–10: Boden-Karten: Ich-Botschafts-Weg (3) und Klärungs-Brücke (5), zwei pro Seite
  const boden = [...ICH3.map(([e, t, bsp], i) => ['Ich-Botschafts-Weg · Übung 3.2', i + 1, e, t, bsp, ['#2f7fbf', '#5a4fcf', '#0e8a73'][i]]), ...BRUECKE.map(([e, t, bsp], i) => ['Klärungs-Brücke · Übung 3.3', i + 1, e, t, bsp, BRUECKE_FARBEN[i]])];
  for (let i = 0; i < boden.length; i += 2) {
    b.push(`<section class="pm" style="padding:0;gap:0">${boden.slice(i, i + 2).map(([set, n, e, t, bsp, farbe], j) => plakat(`<span style="font:700 13pt Bricolage;color:${farbe}">${set}</span><div style="display:flex;align-items:center;gap:8mm"><span style="width:30mm;height:30mm;border-radius:50%;background:${farbe};color:#fff;display:grid;place-items:center;font:700 56pt/1 Bricolage">${n}</span><span style="font-family:'Noto Color Emoji';font-size:54pt;line-height:1">${e}</span></div><h1 style="font-size:36pt;line-height:1.1">${esc(t)}</h1><p style="font-size:16pt;color:#5b6474">${esc(bsp)}</p>`, j === 0)).join('')}</section>`);
  }
  // S. 11: Krisen-Karten
  b.push(raster('Krisen-Karten', 'Übung 3.2 und 3.3 · alle Situationen sind erfunden', KRISEN.map(([e, w, s2]) => karte('Krise', or[0], or[1], 'Übung 3.2 · 3.3', { e, w, s: s2 }))));
  // S. 12–13: Warnsignal-Plakate, zwei pro Seite
  for (let i = 0; i < 4; i += 2) {
    b.push(`<section class="pm" style="padding:0;gap:0">${SIGNALE.slice(i, i + 2).map(([e, t, s2], j) => plakat(`<span style="font:700 16pt Bricolage;color:${SIGNAL_FARBEN[i + j]}">Warnsignal · Übung 4.2</span><span style="font-family:'Noto Color Emoji';font-size:60pt;line-height:1">${e}</span><h1 style="font-size:40pt;line-height:1.1;color:${SIGNAL_FARBEN[i + j]}">${esc(t)}</h1><p style="font-size:15pt;color:#5b6474;max-width:150mm">${esc(s2)}</p>`, j === 0)).join('')}</section>`);
  }
  // S. 14: Enden der Linie
  b.push(`<section class="pm" style="padding:0;gap:0">${[['💚', 'tut gut', 'Hier fühle ich mich frei und sicher.', '#0e8a73'], ['🚩', 'Warnsignal', 'Hier stimmt etwas nicht.', '#d4446c']].map(([e, t, s2, f], j) => plakat(`<span style="font:700 16pt Bricolage;color:${f}">Ende der Linie · Übung 4.2</span><span style="font-family:'Noto Color Emoji';font-size:70pt;line-height:1">${e}</span><h1 style="font-size:44pt;color:${f}">${t}</h1><p style="font-size:16pt;color:#5b6474">${s2}</p>`, j === 0)).join('')}</section>`);
  // S. 15: Druck- und Reaktions-Karten
  b.push(raster('Druck-Karten und Reaktionen', 'Übung 4.3 · alle Sätze sind erfunden · ein Satz pro Dreiergruppe', [...DRUCK_KARTEN.map(([e, w]) => karte('Druck', ro[0], ro[1], 'A liest vor', { e, w }, 'text')), ...REAKTIONEN.map(([e, w, s2]) => karte('Reaktion', e === '💚' ? gr[0] : ro[0], e === '💚' ? gr[1] : ro[1], 'verdeckt ziehen', { e, w: s2, s: w }, 'text'))]));
  return b.join('\n');
}

// ---------------------------------------------------------------- Lehrer-Ablauf
const VIDEOS = [vid('einsamkeit', 'zu Kapitel 2, für Sie oder ältere Klassen: Warum sich viele Menschen manchmal einsam fühlen'), vid('introvertiert', 'zu Kapitel 2: Leise und laute Menschen finden auf verschiedenen Wegen Freunde'), vid('asch', 'zu Kapitel 4: wie stark die Meinung einer Gruppe unser Urteil beeinflusst')];

function lehrer() {
  const kap = (n) => `style="${kv(n)}"`;
  return `
  <div class="deckel"><div class="kicker">Kompass · Heft #09 · für Lehrpersonen</div><h1>Freundschaft · vier Doppelstunden</h1>
    <p>Die Schüler erleben, worauf eine gute Freundschaft steht, üben offene Fragen und das Ansprechen in kleinen Schritten, klären Krisen mit Ich-Botschaft und Klärungs-Brücke und erkennen Warnsignale, wenn aus Freundschaft Druck wird. Die Stunde in der Klasse ist das Erleben in der Gruppe. Die Online-Kapitel KP09-1 bis KP09-4 vertiefen danach allein, mit anderen Beispielen und denselben Merkwörtern.</p></div>
  <div class="ueberblick">
    <div ${kap(1)}><b>1 · Was ist ein guter Freund?</b><br>Tablett-Experiment · Vier Ecken, vier Beine · Drei Proben: Zuhören, Wort halten, Mitfreuen · Rücken an Rücken atmen</div>
    <div ${kap(2)}><b>2 · Freunde finden</b><br>Fragen-Experiment (zu oder offen) · Kugellager mit geheimer Frage zur Sympathie-Lücke · Ansprech-Treppe mit Antwort-Karten · Boden, Atem, Lächeln</div>
    <div ${kap(3)}><b>3 · Wenn es kriselt</b><br>Hände-Experiment · Gründe-Rennen · Ich-Botschafts-Weg am Boden · Klärungs-Brücke zu dritt · Die Seifenblase</div>
    <div ${kap(4)}><b>4 · Freundschaft oder Druck?</b><br>Folge meiner Hand · Warnsignal-Linie · gute und schlechte Geheimnisse · Nein sagen, Freund bleiben · Den Rucksack abstellen · Seite „auf einen Blick“</div>
  </div>
  <div class="box warn"><b>Bevor Sie beginnen.</b> Freundschaft ist für Jugendliche ein großes Thema. In jeder Klasse gibt es Schüler, die gerade keinen Freund haben, die aus einer Gruppe ausgeschlossen wurden oder die in einer Freundschaft unter Druck stehen.
    <ul><li><b>Keine echten Namen, keine echten Fälle.</b> Alle Szenen und Karten sind erfunden. Wer einen echten Namen nennt, wird ruhig gestoppt: „Wir reden heute nicht über echte Personen. Komm danach zu mir.“</li>
    <li><b>Gruppen bilden Sie.</b> Bei Paaren und Dreiergruppen nicht frei wählen lassen (abzählen, Karten ziehen). So bleibt niemand übrig.</li>
    <li><b>Niemand muss Persönliches erzählen.</b> Jede Übung hat einen stillen Weg (beobachten, nur ankreuzen). Fragen wie „Wer ist dein bester Freund?“ stellen Sie nicht in der Klasse.</li>
    <li><b>Berührung nur mit Erlaubnis.</b> Beim Rücken-an-Rücken-Atmen und beim Hände-Experiment gibt es immer eine Variante ohne Berührung.</li>
    <li><b>Warnsignale ernst nehmen.</b> In Kapitel 4 kann jemand merken: „Das passiert mir.“ Kündigen Sie an, dass Sie nach der Stunde ansprechbar sind, und nennen Sie den SePAS. Bei Drohungen, Gewalt oder Gefahr gilt das Schutzkonzept Ihrer Schule.</li></ul></div>

  <h2 class="kap" ${kap(1)}>Kapitel 1 · Was ist ein guter Freund? <span>Doppelstunde · Heft S. 2–6</span></h2>
  <p><b>Ziel:</b> Die Schüler kennen die vier Beine einer guten Freundschaft (Vertrauen, Geben und Nehmen, Respekt, Spaß), erkennen in Szenen, welches Bein wackelt, und erproben drei Haltungen eines guten Freundes: zuhören, Wort halten, mitfreuen.</p>
  <h3>Material</h3><ul><li>Heft S. 2–6</li><li>Pro Vierergruppe ein Tablett oder ein fester Karton (etwa A3) und ein Tennisball oder ein Papierknäuel; Bein-Karten (Kartenbogen S. 1)</li><li>Ecken-Plakate (S. 2–3) in die vier Ecken des Raums</li><li>Themen und gute Nachrichten (S. 4), ein Satz pro Dreiergruppe; eine Uhr mit Sekundenzeiger</li></ul>
  ${zeitplan([
    ['0–5', `<b>Einstieg.</b> Kapitelseite S. 2, die große Frage vorlesen. Die Regeln an die Tafel: keine echten Namen, niemand muss etwas erzählen. ${sag('Heute geht es um Freundschaft, aber nicht um eure echten Freunde. Alle Beispiele sind erfunden.')}`, 'Heft S. 2, Tafel'],
    ['5–25', `<b>1.1 Tablett-Experiment.</b> Die vier Beine kurz vorstellen, Vorhersage ankreuzen. Vierergruppen, jede Person eine Bein-Karte und eine Ecke. Runde 1 mit vier Händen, Runde 2 nennen Sie ein Bein, diese Person lässt los. Zahlen eintragen, kurz vergleichen. ${sag('Fehlt ein Bein, wackelt der Tisch. Bei einer Freundschaft ist es genauso.')}`, 'Tablett, Ball, Bein-Karten, Heft S. 3'],
    ['25–40', `<b>1.2 Vier Ecken, vier Beine.</b> Sie lesen die acht Szenen (Heft S. 4) einzeln vor; alle gehen in eine Ecke. Zwei Schüler begründen. Lösung: 1 Geben und Nehmen, 2 Vertrauen, 3 Spaß, 4 Respekt, 5 Vertrauen, 6 Geben und Nehmen, 7 Respekt, 8 Spaß. Andere Begründungen sind erlaubt, wenn sie passen. ${sag('Es gibt nicht immer nur eine Antwort. Wichtig ist, dass du sagen kannst, warum.')}`, 'Ecken-Plakate, Heft S. 4'],
    ['40–85', `<b>1.3 Drei Proben.</b> Dreiergruppen. Sie zeigen jede Probe kurz vor (bei der Mitfreu-Probe beide Antworten, „Aha.“ und „Wow!“). Je Probe etwa 12 Minuten, die Rollen wechseln, bis jeder einmal A war. Danach eintragen. Kurzes Gespräch: Was war leicht, was schwer? ${sag('Zuhören, Wort halten, mitfreuen: Das kann man üben.')}`, 'Themen und gute Nachrichten, Uhr, Heft S. 5'],
    ['85–93', `<b>1.4 Rücken an Rücken atmen.</b> Sie leiten langsam an, mit Pausen. Wer nicht Rücken an Rücken sitzen will, sitzt Schulter an Schulter oder allein.`, 'Heft S. 6'],
    ['93–100', `<b>Kapitel-Check.</b> Kreisaufgabe und Ankreuzen, dann Kapitel-Check.`, 'Heft S. 6'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Beim Tablett-Experiment genug Platz und ruhiges Gehen, kein Rennen. Beim Wort-halten-Gang führt B nur mit Worten, nicht an der Hand; Sie stehen in der Nähe. Bei der Mitfreu-Probe ist das „Aha.“ eine gespielte Rolle; sagen Sie das vorher, damit sich niemand gekränkt fühlt. Achten Sie darauf, wer bei den Gruppen allein wirkt.</div>
  <div class="box" ${kap(1)}><b>Wenn die Zeit knapp ist.</b> Bei den vier Ecken nur fünf Szenen. Bei den drei Proben nur Zuhören und Mitfreuen.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Die vier Beine fassen zusammen, was Fragebögen zur Freundschaftsqualität messen: Zeit und Spaß zusammen, Hilfe, Sicherheit und Vertrauen, Nähe, und wie Streit gelöst wird (Friendship Qualities Scale, Bukowski, Hoza und Boivin 1994). Zur Bedeutung von Freundschaften im Jugendalter: Hartup (1996). · Mitfreu-Probe: Wie Menschen auf gute Nachrichten antworten („active-constructive responding“), hängt mit der Qualität einer Beziehung zusammen (Gable, Reis, Impett und Asher 2004). · Online (KP09-1) gibt es dazu ein Zielwurf-Experiment: Mit einem Freund an der Seite wirkt ein Hügel weniger steil (Schnall und andere 2008; solche Wahrnehmungsbefunde sind umstritten). · Das Tablett-Experiment ist ein Bild, keine Studie.</div>

  <h2 class="kap" ${kap(2)}>Kapitel 2 · Freunde finden <span>Doppelstunde · Heft S. 7–11</span></h2>
  <p><b>Ziel:</b> Die Schüler unterscheiden offene und geschlossene Fragen und erleben ihre Wirkung, führen viele kurze Gespräche, kennen die fünf Stufen beim Ansprechen und üben, auf ein Nein freundlich zu reagieren.</p>
  <h3>Material</h3><ul><li>Heft S. 7–11</li><li>Frage-Karten für das Kugellager (Kartenbogen S. 5), eine Uhr; kleine Zettel und eine Box</li><li>Orts- und Antwort-Karten (S. 6), ein Satz pro Dreiergruppe</li><li>Platz für zwei Kreise (Tische an die Wand oder Flur, Pausenhalle)</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 7.`, 'Heft S. 7'],
    ['3–18', `<b>2.1 Fragen-Experiment.</b> Zu- und offene Fragen kurz erklären, Vorhersage. Dreiergruppen: A fragt, B antwortet, C macht Striche. Zwei Runden je eine Minute, dann Rollen tauschen. Lösung der Kreisaufgabe: offen sind 2, 4 und 6. ${sag('Offene Fragen öffnen ein Gespräch. Mit „Und dann?“ hältst du es am Laufen.')}`, 'Uhr, Heft S. 8'],
    ['18–53', `<b>2.2 Kugellager.</b> Zwei Kreise bilden (bei ungerader Zahl spielen Sie mit). Sie lesen je eine Frage-Karte, 90 Sekunden, dann rückt der Außenkreis einen Platz weiter. Sechs bis acht Runden. Danach die geheime Frage: Jede Person schreibt zwei Zahlen (ohne Namen) auf einen Zettel, alle Zettel in die Box. Zwei Schüler zählen aus: Bei wie vielen ist Zahl 2 kleiner als Zahl 1? ${sag('Die meisten unterschätzen, wie gut sie beim anderen ankommen.')}`, 'Frage-Karten, Uhr, Zettel, Box, Heft S. 9'],
    ['53–88', `<b>2.3 Ansprech-Treppe.</b> Sie spielen die Treppe einmal mit einer freiwilligen Person vor, einmal mit „Ja, gern!“ und einmal mit „Heute nicht“. Dann Dreiergruppen, drei Runden, Rollen tauschen. Zum Schluss: Wie hat sich das Nein angefühlt? Was hat geholfen? ${sag('Ein Nein ist kein Urteil über dich. Freundlich bleiben und später noch einmal versuchen.')}`, 'Orts- und Antwort-Karten, Heft S. 10'],
    ['88–96', `<b>2.4 Boden, Atem, Lächeln.</b> Sie leiten an (4 ein, 6 aus, dreimal). Danach den kleinen Schritt ankreuzen.`, 'Heft S. 11'],
    ['96–100', `<b>Kapitel-Check.</b>`, 'Heft S. 11'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Im Kugellager sind die Fragen bewusst harmlos. Wer bei einer Frage nicht antworten möchte, sagt „Weiter“ und stellt selbst eine. Die geheime Frage nur anonym auswerten, nie einzelne Zettel vorlesen. Bei der Ansprech-Treppe zieht B die Antwort-Karte verdeckt; ein Nein ist Teil des Spiels und nie persönlich gemeint. Schüler, die wenig Kontakt in der Klasse haben, profitieren vom Kugellager besonders: Achten Sie auf ruhige Paare und gehen Sie herum.</div>
  <div class="box" ${kap(2)}><b>Wenn die Zeit knapp ist.</b> Das Fragen-Experiment nur einmal pro Gruppe. Im Kugellager vier Runden. Bei der Ansprech-Treppe zwei Runden.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Wer mehr Fragen stellt, vor allem Nachfragen, wird in Gesprächen sympathischer eingeschätzt (Huang, Yeomans, Brooks, Minson und Gino 2017). · Sympathie-Lücke: Nach einem Gespräch unterschätzen Menschen, wie sehr ihr Gegenüber sie mochte (Boothby, Cooney, Sandstrom und Clark 2018). · Freundschaft braucht Zeit: In einer Studie dauerte es etwa 50 Stunden gemeinsamer Zeit bis zu einer lockeren und über 200 Stunden bis zu einer engen Freundschaft (Hall 2019). · Nähe und häufige Begegnung fördern Freundschaft (Festinger, Schachter und Back 1950). · Kugellager (Innen- und Außenkreis): Methode des kooperativen Lernens. · Die fünf Stufen der Ansprech-Treppe gibt es online (KP09-2) als Reihenfolge-Aufgabe.</div>

  <h2 class="kap" ${kap(3)}>Kapitel 3 · Wenn es kriselt <span>Doppelstunde · Heft S. 12–16</span></h2>
  <p><b>Ziel:</b> Die Schüler erleben, dass Druck Gegendruck erzeugt, prüfen eigene Deutungen („Erst nachfragen, dann urteilen“), formulieren Ich-Botschaften in drei Teilen und führen ein Klärungsgespräch in fünf Schritten.</p>
  <h3>Material</h3><ul><li>Heft S. 12–16</li><li>Pro Paar ein Stift (für Kapitel 4 aufheben); eine Uhr</li><li>Boden-Karten Ich-Botschafts-Weg (Kartenbogen S. 7–8), ein Satz pro Gruppe; Boden-Karten Klärungs-Brücke (S. 8–10), so viele Sätze wie möglich, sonst Kreide oder Klebeband</li><li>Krisen-Karten (S. 11), ein Satz pro Gruppe</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 12.`, 'Heft S. 12'],
    ['3–23', `<b>3.1 Hände-Experiment.</b> Vorhersage, dann Paare: A drückt sanft, B reagiert, dann offene Hände, tauschen. Fast alle drücken zurück. Dann Vorwurf und Ich-Botschaft gegenüberstellen. Danach das Gründe-Rennen in Gruppen: eine Minute, Sie zählen die Gründe an der Tafel mit. ${sag('Der erste Gedanke ist oft der schlimmste. Erst nachfragen, dann urteilen.')}`, 'Uhr, Heft S. 13'],
    ['23–48', `<b>3.2 Ich-Botschafts-Weg.</b> Sie gehen den Weg einmal vor. Gruppen zu viert oder fünft, jede Person zweimal. Lösung der Zuordnung: 2, 1, 3, 2, 1, 3. Einkreisen: „immer“, „nie“, „du bist so …“. ${sag('Was ist passiert? Wie geht es mir? Was wünsche ich mir?')}`, 'Boden-Karten, Krisen-Karten, Heft S. 14'],
    ['48–88', `<b>3.3 Klärungs-Brücke.</b> Die fünf Schritte auf den Boden legen (oder mit Kreide). Sie spielen einmal mit einer freiwilligen Person vor. Dann Dreiergruppen, drei Runden, Rollen tauschen. Schluss im Kreis: Welcher Schritt war am schwersten? ${sag('Eine Entschuldigung ohne „aber“. Und Verzeihen darf Zeit brauchen.')}`, 'Boden-Karten, Krisen-Karten, Heft S. 15'],
    ['88–95', `<b>3.4 Die Seifenblase.</b> Sie leiten an; nach jedem Ausatmen malen die Schüler eine Blase aus.`, 'Heft S. 16'],
    ['95–100', `<b>Kapitel-Check.</b>`, 'Heft S. 16'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Beim Hände-Experiment nur sanft drücken; wer keine Berührung möchte, legt die Hände an die Seiten eines Buchs, das beide halten. Die Krisen-Karten sind erfunden; niemand spielt einen echten Streit aus der Klasse nach. Läuft gerade ein echter Konflikt in der Klasse, klären Sie ihn getrennt und nicht vor allen. Achten Sie darauf, dass die Entschuldigung in der Klärungs-Brücke nicht erzwungen wird: Verzeihen ist freiwillig.</div>
  <div class="box" ${kap(3)}><b>Wenn die Zeit knapp ist.</b> Das Gründe-Rennen weglassen und nur den Satz an die Tafel schreiben. Bei der Klärungs-Brücke zwei Runden.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> Ich-Botschaften gehen auf Thomas Gordon zurück („Familienkonferenz“, Original 1970). Online (KP09-3) vergleichen die Schüler selbst, wie Du-Satz und Ich-Satz auf sie wirken. · Hände-Experiment: eine verbreitete Übung aus Kommunikations- und Deeskalationstrainings, keine Studie. · Gründe-Rennen: Alternativen finden statt der ersten, oft negativen Deutung, wie in kognitiven Ansätzen. · Die fünf Schritte der Klärungs-Brücke entsprechen dem Klärungsgespräch online; für Konflikte mit Schlichtung siehe Heft #06 Ärger. · Seifenblase: lange Ausatmung zur Beruhigung.</div>

  <h2 class="kap" ${kap(4)}>Kapitel 4 · Freundschaft oder Druck? <span>Doppelstunde · Heft S. 17–22</span></h2>
  <p><b>Ziel:</b> Die Schüler spüren den Unterschied zwischen Kontrolle und gemeinsamem Handeln, erkennen die vier Warnsignale (Kontrolle, Ausnutzen, Druck, Schweigen müssen), unterscheiden gute und schlechte Geheimnisse und üben ein Nein, das freundlich bleibt, und den Weg zu Hilfe.</p>
  <h3>Material</h3><ul><li>Heft S. 17–22</li><li>Pro Paar ein Stift; Platz zum Gehen</li><li>Ein langes Seil oder Klebeband als Linie; Enden der Linie (Kartenbogen S. 14) und die vier Warnsignal-Plakate (S. 12–13) an die Wand</li><li>Druck- und Reaktions-Karten (S. 15), ein Satz pro Dreiergruppe</li><li>Name und Raum des SePAS für die Seite „auf einen Blick“</li></ul>
  ${zeitplan([
    ['0–3', `<b>Einstieg.</b> Kapitelseite S. 17.`, 'Heft S. 17'],
    ['3–23', `<b>4.1 Folge meiner Hand.</b> Vorhersage. Drei Runden je eine Minute, dann eintragen. Gespräch: Wie war es zu folgen, wie zu führen, wie zusammen? ${sag('Wenn einer immer bestimmt, ist das Kontrolle. Gute Freunde lassen dir Luft.')}`, 'Stifte, Heft S. 18'],
    ['23–43', `<b>4.2 Warnsignal-Linie.</b> Die vier Warnsignale vorstellen. Sie lesen die acht Szenen, alle stellen sich auf die Linie, wer bei 🚩 steht, zeigt auf ein Plakat. Lösung: 1 Kontrolle, 2 tut gut, 3 Ausnutzen, 4 Schweigen müssen, 5 Kontrolle, 6 tut gut, 7 Druck, 8 Druck (auch Kontrolle passt). Danach Geheimnisse einkreisen: schlecht sind „jemand droht dir“, „jemand ist in Gefahr“, „jemand verletzt dich“. ${sag('Schlechte Geheimnisse darfst du erzählen. Das ist Hilfe holen, kein Petzen.')}`, 'Seil, Plakate, Heft S. 19'],
    ['43–78', `<b>4.3 Nein sagen, Freund bleiben.</b> Die drei Schritte vorspielen: einmal mit „Okay“, einmal mit mehr Druck und Weggehen. Dann Dreiergruppen, drei Runden, Rollen tauschen. Achten Sie auf Haltung und Stimme. ${sag('Ein echter Freund hält dein Nein aus.')}`, 'Druck- und Reaktions-Karten, Heft S. 20'],
    ['78–88', `<b>4.4 Den Rucksack abstellen.</b> Sie leiten langsam an. Danach ankreuzen.`, 'Schultaschen, Heft S. 21'],
    ['88–100', `<b>Kapitel-Check und „auf einen Blick“.</b> Die Seite S. 22 gemeinsam lesen, Raum des SePAS eintragen. Sagen Sie, wann Sie ansprechbar sind.`, 'Heft S. 21–22'],
  ])}
  <div class="box warn"><b>Darauf achten.</b> Kontrolle, Drohungen und schlechte Geheimnisse können echte Erfahrungen wecken, auch aus der Familie oder aus Beziehungen im Netz. Bleiben Sie bei den erfundenen Karten; wer etwas Persönliches andeutet, wird nach der Stunde allein angesprochen. Versprechen Sie keine Verschwiegenheit, die Sie nicht halten können. Bei Hinweisen auf Gewalt, Erpressung oder Gefahr gilt sofort das Schutzkonzept der Schule (SePAS, Direktion, gegebenenfalls Polizei). Das Ziel ist nicht, Freundschaften schlechtzumachen: Ein Warnsignal heißt „hinschauen und reden“, nicht „sofort beenden“.</div>
  <div class="box" ${kap(4)}><b>Wenn die Zeit knapp ist.</b> Bei „Folge meiner Hand“ nur Runde 1 und 3. Auf der Linie fünf Szenen. Beim Rollenspiel zwei Runden.</div>
  <div class="box hinter"><b>Hintergrund für Sie.</b> „Folge meiner Hand“ ist die „Kolumbianische Hypnose“ aus dem Theater der Unterdrückten (Augusto Boal, Games for Actors and Non-Actors, 1992), hier mit einer Runde ohne Führung ergänzt. · Gute und schlechte Geheimnisse: eine Unterscheidung aus Präventionsprogrammen zum Schutz von Kindern. · Gruppendruck und eigenes Urteil: Online (KP09-4) testen die Schüler, ob eine Clique ihr Urteil verändert, angelehnt an die Versuche von Asch (1956); die Klasse kennt das Linien-Experiment aus Heft #05 Grenzen. · Nein sagen: Grundlagen in Heft #05 Grenzen, hier mit dem Zusatz, freundlich zu bleiben. · Hilfe in Luxemburg: Kanner-Jugendtelefon 116 111, BEE SECURE Helpline 8002 1234 (Netz), Notruf 112.</div>
  <h3>Videos (freiwillig, vorher selbst ansehen)</h3>
  <div class="vids">${VIDEOS.map(videoBox).join('')}</div>
  `;
}

// ---------------------------------------------------------------- Ausgabe
await ausgeben(ZIEL, [
  ['Kompass-09-Freundschaft-Heft', 'Kompass #09 Freundschaft · Heft', HEFT_CSS + FR_CSS, heft()],
  ['Kompass-09-Freundschaft-Karten', 'Kompass #09 Freundschaft · Karten', KARTEN_CSS + FR_CSS, karten()],
  ['Kompass-09-Freundschaft-Lehrer', 'Kompass #09 Freundschaft · Ablauf', LEHRER_CSS, lehrer(), lehrerFuss('Kompass #09 · Freundschaft · für Lehrpersonen')],
]);
