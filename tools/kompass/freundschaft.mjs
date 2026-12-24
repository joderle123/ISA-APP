// KOMPASS #09 „Freundschaft“ – Fassung 6 (8.12.2026, Feedback der Lehrperson zu #01): Schülerheft, kleines Lehrerheft und Material (jede Vorlage auf eigener Seite, Nummer M1 …), je auf Deutsch, Französisch und Englisch.
//   Neu in Fassung 6: Tablett-Experiment und Proben ohne Vierergruppen-Zwang (Lehrperson hält die vierte Ecke), Gesprächs-Karussell statt Kugellager (klappt zu dritt),
//   Sympathie-Lücke mit Gesprächs-Zetteln, die nur die Lehrperson auswertet (statt anonymer Box, die in kleinen Gruppen nicht anonym ist),
//   „Mein Freundschafts-Tisch“ mit kleinem Schritt statt Einkreis-Quiz, „Vorwurf oder Ich-Botschaft?“ mit versteckten Vorwürfen,
//   Warnsignal-Linie mit Grauzonen und Wechsel-Fragen, kein „Danke sagen“ als Pflicht, Material mit M-Nummern, Vorlesetexte im Lehrerheft.
// Vier Kapitel à Doppelstunde: 1 Was ist ein guter Freund? · 2 Freunde finden · 3 Wenn es kriselt · 4 Freundschaft oder Druck?
//   node tools/kompass/freundschaft.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
// Gleiche Merkwörter wie online (KP09): vier Beine (Vertrauen, Geben und Nehmen, Respekt, Spaß) · zuhören, Wort halten, mitfreuen ·
// offene Fragen · ein Nein ist kein Urteil über dich · Ich-Botschaft in drei Teilen · Klärungsgespräch in fünf Schritten ·
// vier Warnsignale (Kontrolle, Ausnutzen, Druck, Schweigen müssen) · ein echter Freund hält dein Nein aus.
import { join } from 'node:path';
import { HIER, esc, fall, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, rahmen, HEFT_CSS, ausgeben, karte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';
import { IPAD_BOX } from './zwickmuehlen.mjs';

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
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '09', thema: 'Freundschaft', KAP, peep, fussText: 'Ein guter Freund tut dir gut. Hilfe: Klassenlehrer/in, SePAS, 116 111' });

let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

const MATERIAL = [
  ['beine', 'Bein-Karten', '1.1', 'tablett', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['ecken', 'Schilder „Vier Beine“', '1.2', 'ecken', 1, 'in vier Ecken des Raums hängen'],
  ['themen', 'Themen- und Gute-Nachricht-Karten', '1.3', 'proben', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['fragen', 'Frage-Karten Gesprächs-Karussell', '2.2', 'karussell', 2, 'ein Satz · ausschneiden · der Reihe nach ziehen'],
  ['zettel', 'Gesprächs-Zettel', '2.2', 'karussell', 2, 'pro Person ein Zettel je Runde · ausschneiden'],
  ['orte', 'Orts- und Antwort-Karten', '2.3', 'treppe', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['weg', 'Boden-Karten Ich-Botschafts-Weg', '3.2', 'weg', 3, 'auf den Boden legen'],
  ['bruecke', 'Boden-Karten Klärungs-Brücke', '3.3', 'bruecke', 3, 'auf den Boden legen'],
  ['krisen', 'Krisen-Karten', '3.2', 'weg', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['signale', 'Schilder „Warnsignale“', '4.2', 'linie', 4, 'an die Wand hängen'],
  ['enden', 'Schilder „Enden der Linie“', '4.2', 'linie', 4, 'an die zwei Enden einer Linie am Boden legen'],
  ['druck', 'Druck- und Reaktions-Karten', '4.3', 'nein', 4, 'ein Satz pro Gruppe · ausschneiden'],
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte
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
const SCHRITT_FREUND = [['👂', 'richtig zuhören, ohne Handy'], ['🤞', 'ein Versprechen halten'], ['🎉', 'mich mitfreuen und nachfragen'], ['🤝', 'einmal von mir aus helfen'], ['🤫', 'ein Geheimnis für mich behalten'], ['😄', 'etwas Lustiges zusammen machen']];

const ZU_FRAGEN = ['Hast du ein Haustier?', 'Magst du Pizza?', 'Bist du in einem Verein?'];
const OFFEN_FRAGEN = ['Wie ist dein Haustier so?', 'Was war das Lustigste diese Woche?', 'Wie sieht ein perfekter Sonntag für dich aus?'];
const FRAGEN_KREIS = ['Bist du neu hier?', 'Was machst du gern nach der Schule?', 'Spielst du Fußball?', 'Wie war dein Wochenende?', 'Hast du Geschwister?', 'Warum magst du dieses Lied?'];
const KUGEL = [['🍝', 'Was isst du am liebsten, und wer kocht es?'], ['🥱', 'Was machst du, wenn dir langweilig ist?'], ['🐾', 'Welches Tier wärst du gern für einen Tag?'], ['🎵', 'Welches Lied hörst du gerade oft?'], ['🌍', 'Wohin würdest du gern einmal reisen?'], ['🦸', 'Welche Superkraft hättest du gern?'], ['😂', 'Worüber hast du zuletzt laut gelacht?'], ['📺', 'Welche Serie oder welchen Film magst du?'], ['⚽', 'Welchen Sport machst oder schaust du gern?'], ['🎂', 'Wie sieht ein perfekter Geburtstag für dich aus?'], ['🏠', 'Was magst du an deinem Wohnort?'], ['🍦', 'Welche Eissorte nimmst du immer?']];
const TREPPE = [['🙂', 'Lächeln und grüßen'], ['👋', 'Namen sagen'], ['❓', 'Offene Frage stellen'], ['🔍', 'Gemeinsamkeit finden'], ['📅', 'Etwas vorschlagen']];
const ORTE = [['🚌', 'Im Bus', 'Jemand hat den gleichen Rucksack wie du.'], ['⚽', 'Im Verein', 'Ein neues Kind steht allein am Rand.'], ['🍽️', 'In der Kantine', 'An einem Tisch ist noch ein Platz frei.'], ['🎨', 'In der AG', 'Jemand zeichnet die gleiche Figur wie du.'], ['🏫', 'Am ersten Schultag', 'Jemand steht allein am Schultor.'], ['🏊', 'Im Schwimmbad', 'Ihr wartet zusammen am Sprungturm.']];
const ANTWORTEN = [['✅', '„Ja, gern!“', 'Sag, wann und wo.'], ['✅', '„Ja, gern!“', 'Sag, wann und wo.'], ['✅', '„Klar, warum nicht?“', 'Freu dich mit.'], ['🙂', '„Heute nicht, sorry.“', 'Du hast heute keine Zeit.'], ['🙂', '„Nein, danke.“', 'Du bist schon verabredet.'], ['🤐', 'Kurze Antworten', '„Ja.“ „Nein.“ „Weiß nicht.“ Du bist heute müde.']];
const NACH_NEIN = ['„Okay, vielleicht ein anderes Mal.“', '„Kein Problem. Bis morgen!“', '„Schade. Sag Bescheid, wenn du Lust hast.“'];
const KLEINER_SCHRITT = [['🙂', 'jemanden im Bus grüßen'], ['❓', 'in der Pause eine offene Frage stellen'], ['🍽️', 'mich in der Kantine zu jemandem setzen'], ['🎨', 'eine AG oder einen Verein anschauen'], ['👂', 'nachfragen: „Und dann?“'], ['📅', 'jemanden fragen: „Kommst du mit?“']];

const ICH3 = [['📍', 'Was ist passiert?', '„Du hast gestern ohne mich Fußball gespielt.“'], ['💬', 'Wie geht es mir?', '„Ich war enttäuscht.“'], ['🎯', 'Was wünsche ich mir?', '„Ich wünsche mir, dass du mich fragst.“']];
const TEILE = [['„Ich habe mich ausgeschlossen gefühlt.“', 2], ['„Du hast in der Pause nur mit Tiago geredet.“', 1], ['„Ich wünsche mir, dass wir morgen zusammen essen.“', 3], ['„Ich war wütend.“', 2], ['„Du hast mein Foto ohne zu fragen gepostet.“', 1], ['„Bitte lösch es wieder.“', 3]];
// Vorwurf (V) oder Ich-Botschaft (I)? Zwei Sätze beginnen mit „Ich“ und sind trotzdem Vorwürfe.
const VORWURF_ICH = [['„Ich finde, du bist total egoistisch.“', 'V'], ['„Ich war enttäuscht, als du nicht gekommen bist.“', 'I'], ['„Du kommst immer zu spät!“', 'V'], ['„Ich habe das Gefühl, dass du mich nie fragst.“', 'V'], ['„Ich wünsche mir, dass du mir vorher schreibst.“', 'I'], ['„Mich hat es geärgert, dass mein Foto in der Gruppe war.“', 'I']];
const BRUECKE = [['🧊', 'Abkühlen', 'Erst ruhig werden.'], ['📅', 'Moment finden', '„Hast du kurz Zeit? Nur wir zwei?“'], ['🗣️', 'Ich-Botschaft', 'In drei Teilen sagen, was dich stört.'], ['👂', 'Zuhören', '„Wie war es für dich?“'], ['🤝', 'Lösung', '„Was machen wir beim nächsten Mal?“']];
const BRUECKE_FARBEN = ['#2f7fbf', '#5a4fcf', '#e08a0b', '#0e8a73', '#d4446c'];
const ICH_FARBEN = ['#2f7fbf', '#5a4fcf', '#0e8a73'];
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
const KRISEL_TRICKS = [['🧊', 'abkühlen, bevor ich rede'], ['❓', 'fragen: „Wie hast du das gemeint?“'], ['🗣️', 'mit „Ich …“ anfangen'], ['👂', 'die andere Seite anhören'], ['🙏', 'Sorry sagen, ohne „aber“'], ['🕊️', 'mir Zeit zum Verzeihen nehmen']];
const SEIFENBLASE_TEXT = ['Setz dich bequem hin. Beide Füße stehen auf dem Boden. …', 'Stell dir vor, du hältst einen Seifenblasen-Ring vor deinen Mund. …', 'Atme durch die Nase ein. … Ganz ruhig. …', 'Und jetzt puste ganz langsam aus, mit runden Lippen. Die Blase wird größer. … Nicht zu fest, sonst platzt sie. …', 'Mal im Heft die erste Blase aus. …', 'Noch einmal: einatmen durch die Nase … und ganz langsam auspusten. Die Blase wird noch größer. …', 'Mal die zweite Blase aus. …', 'Dritte Blase: einatmen … langsam auspusten. … Spür, wie deine Schultern sinken. …', 'Vierte Blase: einatmen … auspusten, so langsam wie noch nie. …', 'Letzte Blase: einatmen … auspusten. … Stell dir vor, wie sie davonfliegt, über das Dach, in den Himmel. Mit ihr fliegt ein Stück Ärger weg. …', 'Schau ihr nach, bis du sie nicht mehr siehst. … Kreuz im Heft an, wie du dich jetzt fühlst.'];

const SIGNALE = [['👁️', 'Kontrolle', 'Jemand überwacht dich und bestimmt, was du tust.'], ['💶', 'Ausnutzen', 'Jemand nimmt immer nur und gibt nichts zurück.'], ['🗜️', 'Druck', 'Jemand droht: „Sonst bist du nicht mehr mein Freund.“'], ['🤐', 'Schweigen müssen', 'Jemand verlangt ein Geheimnis, das dir Angst macht.']];
const SIGNAL_FARBEN = ['#5a4fcf', '#e08a0b', '#d4446c', '#2f7fbf'];
// Warnsignal-Linie: [Szene, -1 = tut gut, sonst Index des Warnsignals, Wechsel-Frage (nur Lehrerheft)]
const LINIE = [
  ['Jonas sagt zu Tiago: „Gib mir dein Passwort. Freunde haben keine Geheimnisse.“', 0, ''],
  ['Ben leiht Noah oft Geld. Noah gibt es immer zurück, manchmal erst nach Wochen.', -1, 'Noah sagt jedes Mal: „Wenn du mir nichts leihst, bist du geizig.“'],
  ['Mateo macht jeden Tag Tiagos Hausaufgaben. Tiago sagt nur: „Morgen wieder.“', 1, ''],
  ['Luca sagt: „Wir haben das Fenster kaputt gemacht. Wenn du das erzählst, bist du dran.“', 3, ''],
  ['Elif schickt Inès jeden Abend zehn Nachrichten: „Wo bist du? Mit wem?“', 0, ''],
  ['Sara sagt Amira ehrlich: „Ich bin traurig, wenn du nur noch mit Elif etwas machst.“', -1, 'Sara sagt dazu: „Wenn du morgen mit Elif gehst, sind wir keine Freunde mehr.“'],
  ['Die Clique sagt zu Aylin: „Nimm den Lippenstift mit, ohne zu zahlen. Sonst gehörst du nicht mehr dazu.“', 2, ''],
  ['Amira darf nicht mit Elif reden. Sonst redet Sara eine Woche nicht mit ihr.', 2, ''],
];
const NEIN3 = [['✋', 'Klar Nein sagen', '„Nein, das mache ich nicht.“'], ['💚', 'Freundlich bleiben', '„Ich mag dich trotzdem.“ oder „Lass uns lieber … machen.“'], ['🚪', 'Gehen und Hilfe holen', 'Wenn der Druck bleibt: weggehen und mit einer erwachsenen Person reden.']];
const DRUCK_KARTEN = [['📱', '„Gib mir dein Handy. Ich will sehen, mit wem du schreibst.“'], ['💶', '„Leih mir noch mal 10 Euro. Du bekommst alles nächste Woche zurück.“'], ['📝', '„Lass mich deine Hausaufgaben abschreiben. Sonst bin ich nicht mehr dein Freund.“'], ['🤐', '„Du sagst keinem, dass ich das Fahrrad kaputt gemacht habe. Sonst …“'], ['🚬', '„Probier mal. Alle machen das. Sei kein Baby.“'], ['🙅', '„Du darfst nicht mehr mit Mia reden. Die mag ich nicht.“']];
const REAKTIONEN = [['💚', 'Echter Freund', '„Okay. Schade, aber okay.“'], ['💚', 'Echter Freund', '„Na gut. Dann machen wir was anderes.“'], ['💚', 'Echter Freund', '„Okay, ich frag jemand anderen.“'], ['🗜️', 'Mehr Druck', '„Dann bist du nicht mehr mein Freund!“'], ['🗜️', 'Mehr Druck', '„Du bist so langweilig. Alle lachen über dich.“'], ['🗜️', 'Mehr Druck', '„Ich erzähle allen, dass du feige bist.“']];
const GEHEIMNISSE = ['eine Überraschungsparty für Mama', 'jemand droht dir, wenn du redest', 'ein Geschenk für deinen Freund', 'jemand ist in Gefahr', 'wen du toll findest', 'jemand verletzt dich und sagt: „Erzähl das keinem.“'];
const NICHT_GUT = [['✋', 'klar Nein sagen'], ['🧭', 'auf mein Bauchgefühl hören'], ['👫', 'mehr Zeit mit anderen verbringen'], ['🧑‍🏫', 'mit dem SePAS reden'], ['👨‍👩‍👧', 'mit meiner Familie reden'], ['📞', '116 111 anrufen']];
const RUCKSACK_TEXT = ['Nimm deine Schultasche auf den Schoß. Halte sie mit beiden Armen fest an dich gedrückt. …', 'Spür das Gewicht. Zieh die Schultern ein bisschen hoch. …', 'Atme so dreimal ein und aus. Merk, wie eng es sich anfühlt. …', 'So fühlt sich Druck manchmal an: Man trägt ihn überall mit. …', 'Und jetzt stell die Tasche langsam auf den Boden. …', 'Lass die Arme locker hängen. Lass die Schultern sinken. …', 'Atme lange aus. … Noch einmal. …', 'Sag dir in Gedanken: Schwere Sachen muss ich nicht allein tragen. …', 'Spür, wie leicht deine Arme jetzt sind. …', 'Öffne die Augen, wenn sie zu waren. Kreuz im Heft an, wie du dich fühlst.'];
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

const FS2_CSS = `
.ftisch { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6mm 6mm; }
.ftisch > div { display: flex; align-items: center; gap: 2mm; font: 700 10.5pt 'Bricolage'; color: var(--k); }
.ftisch .e { font-size: 13pt; } .ftisch .t { flex: 1; }
.ftisch .r { display: flex; gap: 1.4mm; } .ftisch .r span { width: 6.4mm; height: 6.4mm; border-radius: 50%; border: 0.45mm solid var(--km); display: grid; place-items: center; font: 700 8pt 'Bricolage'; color: var(--k); }
.teile6.vi > div { grid-template-columns: 1fr auto; }
.wahl2 { display: inline-flex; gap: 1.2mm; align-items: center; } .wahl2 i { width: 5mm; height: 5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; display: inline-block; } .wahl2 .e { font-size: 12pt; margin-right: 1mm; }
.zmuster { display: grid; grid-template-columns: 1fr auto; gap: 1.4mm 4mm; align-items: center; border: 0.5mm dashed var(--km); border-radius: 3.5mm; padding: 2.4mm 4mm; background: #fff; flex: none; font-size: 10pt; }
.zmuster .r { display: flex; gap: 1.4mm; } .zmuster .r span { width: 6mm; height: 6mm; border-radius: 50%; border: 0.45mm solid var(--k); display: grid; place-items: center; font: 700 8pt 'Bricolage'; color: var(--k); }
.zmuster .kl { grid-column: 1 / -1; font-size: 8.5pt; color: var(--leise); }
`;

// ---------------------------------------------------------------- Schülerheft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Gute Freunde erkennen, Freunde finden, Streit klären und Druck erkennen', [['u:u-amira', 80], ['a:u-ben', 82], ['u:u-lio', 60], ['u:u-lea', 80], ['k:u-sami', 80], ['a:u-chloe', 80]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Freunde sind wichtig. Aber was macht eine gute Freundschaft aus? Eine gute Freundschaft steht auf vier Beinen, wie ein Tisch: Vertrauen, Geben und Nehmen, Respekt und Spaß. In diesem Kapitel testet ihr mit einem Tablett, was passiert, wenn ein Bein fehlt. Ihr lauft zu den vier Beinen und probiert aus, wie man selbst ein guter Freund ist.', [
    ['1.1', 'Das Tablett-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.2', 'Vier Ecken, vier Beine', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['1.3', 'Drei Proben für gute Freunde', meta(['uhr', '40 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum'])],
    ['1.4', 'Rücken an Rücken und mein Freundschafts-Tisch', meta(['uhr', '15 Min'], ['paar', 'zu zweit'], ['allein', 'allein'])],
  ], 'Worauf steht eine gute Freundschaft?', 'n:k3-kopf'));

  s.push(seite(1, `${merk('tablett')}
    ${ueb('1.1', 'Das Tablett-Experiment', meta(['uhr', '20 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Ein Tisch braucht vier Beine. Eine Freundschaft auch. Was passiert, wenn ein Bein fehlt? Ihr testet es mit einem Tablett und einem Ball.</p>
    <div class="beine4">${BEINE.map(([e, t, b]) => `<div><span class="kopf3"><span class="e">${e}</span><b>${t}</b></span><span class="t">${b}</span></div>`).join('')}</div>
    ${vorhersage('Schafft ihr den Weg, wenn nur noch drei das Tablett halten?', ['ja, leicht', 'ja, aber es wackelt', 'nein, der Ball fällt'])}
    ${aktion('gruppe', `So geht das Experiment ${mat(M.beine)}`, ['Vier Hände halten das Tablett, jede an einer Ecke. Jede Ecke ist ein Bein: Zieht dafür die Bein-Karten. Seid ihr zu dritt, hält eure Lehrerin oder euer Lehrer die vierte Ecke. Seid ihr mehr, zählt eine Person.', 'Legt den Ball in die Mitte. Tragt das Tablett zusammen bis zur Tafel und zurück.', 'Runde 2: Ein Bein wird genannt. Diese Person lässt los und geht nur mit.', 'Tragt das Tablett wieder den gleichen Weg. Zählt, wie oft der Ball herunterfällt.'])}
    <div class="mass2" style="grid-template-columns:auto 1fr 1fr">
      <span></span><span class="k">Ball gefallen</span><span class="k">Zeit</span>
      <span><span class="e">🪑</span> <b>4 Beine</b></span><span class="z"><i></i>mal</span><span class="z"><i></i>Sek.</span>
      <span><span class="e">⚠️</span> <b>3 Beine</b></span><span class="z"><i></i>mal</span><span class="z"><i></i>Sek.</span>
    </div>
    <div class="tische"><div>${tischSvg(false)}<span>Alle vier Beine</span></div><span class="pfeil">→</span><div>${tischSvg(true)}<span>Ein Bein fehlt</span></div></div>
    ${wissen('Fehlt ein Bein, wackelt der Tisch. So ist es auch bei Freunden. Wenn das Vertrauen fehlt oder einer immer nur nimmt, wird die Freundschaft wackelig. Die gute Nachricht: Ein Bein kann man reparieren. Darüber reden ist der erste Schritt.')}
  `));

  s.push(seite(1, `${merk('ecken')}
    ${ueb('1.2', 'Vier Ecken, vier Beine', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">In jeder Ecke des Raums hängt ein Bein der Freundschaft. ${mat(M.ecken)} Eine Szene wird vorgelesen. Welches Bein wackelt hier?</p>
    ${aktion('raum', 'So geht es', ['Alle stehen in der Mitte des Raums, auch eure Lehrerin oder euer Lehrer.', 'Eine Szene wird vorgelesen. Du gehst in die Ecke mit dem Bein, das wackelt.', 'Jede Ecke sagt in einem Satz: Warum stehe ich hier?', 'Zurück in die Mitte. Kreuz in der Tabelle an, welches Bein wackelt.'])}
    ${kreuzTabelle('Szene', BEINE.map(([e, t]) => [e, t]), ECKEN_SZENEN.map(([t]) => t))}
    ${teil('!', 'Welches Bein ist dir bei einem Freund am wichtigsten? Kreis es ein.')}
    ${kreisEin(BEINE.map(([e, t]) => e + ' ' + t))}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 70mm">
      ${wissen('Kein Freund ist perfekt. Mal wackelt ein Bein. Das ist normal. Wichtig ist: Ihr merkt es und redet darüber. Dann kann das Bein wieder fest werden.')}
      ${sprecher(peep('u:k4-team', 44), 'Auf dich kann ich mich verlassen.', 20)}
    </div>
  `));

  s.push(seite(1, `${merk('proben')}
    ${ueb('1.3', 'Drei Proben für gute Freunde', meta(['uhr', '40 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">Ein guter Freund hört zu, hält sein Wort und freut sich mit. Das klingt leicht. Probiert es aus, in drei kurzen Proben. Ihr seid zu dritt: A, B und C. Nach jeder Probe tauscht ihr die Rollen. Fehlt jemand, spielt eure Lehrerin oder euer Lehrer mit. ${mat(M.themen)}</p>
    <div class="proben">${PROBEN.map(([e, t, l]) => `<div><span class="pk"><span class="e">${e}</span><b>${t}</b></span><ol>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>`).join('')}</div>
    ${regel('C schaut zu und achtet auf die Zeit. Beim Wort-halten-Gang: langsam gehen, nichts in den Weg stellen. Wer die Augen nicht schließen will, schaut auf den Boden.')}
    ${vorhersage('Mitfreu-Probe: Wie groß ist der Unterschied zwischen „Aha.“ und „Wow!“?', ['kaum', 'etwas', 'sehr groß'])}
    <div class="mass2" style="grid-template-columns:auto 1fr">
      <span><span class="e">👂</span> <b>Zuhören</b></span><span class="z" style="justify-content:flex-start">B hat <i></i> von 3 Dingen behalten.</span>
      <span><span class="e">🤞</span> <b>Wort halten</b></span><span class="z" style="justify-content:flex-start">So sicher habe ich mich gefühlt: ${gesichter}</span>
      <span><span class="e">🎉</span> <b>Mitfreuen</b></span><span class="z" style="justify-content:flex-start">So nah nach „Aha.“ ${gesichter} nach „Wow!“ ${gesichter}</span>
    </div>
    <div class="zwei" style="align-items:end">
      ${sprecher(peep('u:k2-lachen', 40), 'Wir bekommen einen Hund!', 20)}
      ${sprecher(peep('k:k1-wach', 40), 'Wow! Wie soll er heißen?', 20)}
    </div>
    ${wissen('Wie jemand auf eine gute Nachricht antwortet, ist für eine Freundschaft sehr wichtig. Wer sich mitfreut und nachfragt, hat oft engere Beziehungen. Merk dir: zuhören, Wort halten, mitfreuen.')}
  `));

  // 1.4 Fassung 6: Freundschafts-Tisch mit kleinem Schritt statt Einkreis-Quiz
  s.push(seite(1, `${merk('tisch')}
    ${ueb('1.4', 'Rücken an Rücken atmen', meta(['uhr', '8 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Freunde merken oft, wie es dem anderen geht, auch ohne Worte. In dieser Übung spürt ihr nur den Atem.</p>
    <div class="zwei" style="grid-template-columns:1fr 36mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Setzt euch Rücken an Rücken auf den Boden. Zu dritt geht es im Dreieck. Wer das nicht mag, sitzt Schulter an Schulter.', 'Schließt die Augen oder schaut auf den Boden. Atmet ruhig.', 'Spür den Rücken der anderen. Merkst du, wann sie einatmen?', 'Versucht, ohne Worte im gleichen Takt zu atmen. Eine Minute lang.'])}
      ${peep('u:k4-still', 42)}
    </div>
    ${ankreuzen('Habt ihr im gleichen Takt geatmet?', ['ja', 'manchmal', 'nein'])}
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('schloss')} Mein Freundschafts-Tisch <span style="font-weight:400;color:var(--leise)">· nur für dich</span></p>
      <p>Denk an eine Freundschaft. Den Namen schreibst du nicht auf. Wie stark ist jedes Bein gerade? Kreis 1 bis 5 ein.</p>
      <div class="ftisch">${BEINE.map(([e, t]) => `<div><span class="e">${e}</span><span class="t">${t}</span><span class="r">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</span></div>`).join('')}</div>
      ${ankreuzen('Dieses Bein will ich stärker machen:', BEINE.map(([, t]) => t)).replace('class="ankreuzen"', 'class="ankreuzen umbruch"')}</div>
    ${teil('!', 'Mein kleiner Schritt diese Woche: Kreuz einen an.')}
    ${tickliste(SCHRITT_FREUND, 3)}
    ${ankreuzen('Nach einer Woche: geschafft?', ['ja', 'zum Teil', 'noch nicht'])}
    <div style="flex:1"></div>
    ${check(['Ich kenne die vier Beine einer guten Freundschaft.', 'Ich merke, wenn ein Bein wackelt.', 'Ich weiß, wie ich selbst ein guter Freund sein kann.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Freunde findet man nicht an einem Tag. Freundschaft wächst Schritt für Schritt. Am Anfang stehen ein Lächeln, eine Frage und eine Gemeinsamkeit. In diesem Kapitel testest du, welche Fragen ein Gespräch am Laufen halten. Im Gesprächs-Karussell redest du mit jedem aus der Gruppe. Und du übst, was du tust, wenn jemand Nein sagt.', [
    ['2.1', 'Das Fragen-Experiment', meta(['uhr', '15 Min'], ['gruppe', 'zu dritt'])],
    ['2.2', 'Das Gesprächs-Karussell', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'])],
    ['2.3', 'Die Ansprech-Treppe', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt'])],
    ['2.4', 'Boden, Atem, Lächeln', meta(['uhr', '10 Min'], ['allein', 'allein'])],
  ], 'Wie wird aus einem Hallo eine Freundschaft?', 'u:k3-kopf'));

  s.push(seite(2, `${merk('fragen')}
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
      ${wissen('Wer Fragen stellt und nachfragt, wirkt sympathischer. Das zeigen Versuche. Merk dir vier Dinge: fragen, zuhören, nachfragen, von dir erzählen.')}
      ${sprecher(peep('f:k4-zuhoeren', 42), 'Und dann? Erzähl mal!', 20)}
    </div>
  `));

  // 2.2 Fassung 6: Gesprächs-Karussell (jeder mit jedem) statt Kugellager; Sympathie-Lücke mit Zetteln, die nur die Lehrperson auswertet
  s.push(seite(2, `${merk('karussell')}
    ${ueb('2.2', 'Das Gesprächs-Karussell', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Du weißt jetzt, wie offene Fragen ein Gespräch öffnen. Probier es aus: Im Gesprächs-Karussell redest du mit jedem aus der Gruppe, eine Runde nach der anderen. Eure Lehrerin oder euer Lehrer redet mit.</p>
    ${aktion('gruppe', `So geht es ${mat(M.fragen, M.zettel)}`, ['Bildet Paare. Die nächste Frage-Karte wird gezogen. Ihr habt 90 Sekunden: Beide antworten, beide fragen nach.', 'Habt ihr eine Gemeinsamkeit gefunden? Dann kreuzt sie unten an.', 'Jeder füllt still einen Gesprächs-Zettel aus und gibt ihn gefaltet eurer Lehrerin oder eurem Lehrer. Nur sie oder er liest ihn.', 'Neue Paare, neue Frage. Bis jeder mit jedem geredet hat.'])}
    ${teil('1', 'Kreuz nach jeder Runde an, ob ihr eine Gemeinsamkeit gefunden habt.')}
    <div class="kugel6">${KUGEL.slice(0, 6).map(([e, t], i) => `<div><span class="e">${e}</span><span><b>Runde ${i + 1}:</b> ${esc(t)}</span><span class="ok"><i></i> Gemeinsamkeit</span></div>`).join('')}</div>
    ${teil('2', 'Das Experiment: So sieht der Gesprächs-Zettel aus.')}
    <div class="zmuster"><span>So gut fand <b>ich</b> das Gespräch:</span><span class="r">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</span>
      <span>So gut fand es <b>mein Partner</b>, glaube ich:</span><span class="r">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</span>
      <span class="kl">Eure Lehrerin oder euer Lehrer vergleicht: Was hast du geglaubt, und was hat dein Partner wirklich angekreuzt? Einzelne Zettel werden nie vorgelesen.</span></div>
    ${vorhersage('Fanden die Partner die Gespräche schlechter, gleich gut oder besser als gedacht?', ['schlechter', 'gleich', 'besser'])}
    <div class="ankreuzen">${feld('Ergebnis: In', 'von', 12)}${feld('', 'Gesprächen fand der Partner es besser als gedacht.', 12)}</div>
    ${wissen('Viele glauben nach einem Gespräch, dass sie dem anderen weniger gefallen haben. In Wahrheit mochte der andere sie mehr. Forscher nennen das die Sympathie-Lücke. Andere mögen dich oft mehr, als du denkst.')}
  `));

  s.push(seite(2, `${merk('treppe')}
    ${ueb('2.3', 'Die Ansprech-Treppe', meta(['uhr', '35 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Jemanden ansprechen ist leichter in kleinen Schritten. Fünf Stufen führen vom Lächeln zur Verabredung. Manchmal sagt jemand Nein. Auch das übt ihr.</p>
    <div class="treppe5">${TREPPE.map(([e, t], i) => `<div style="background:${BRUECKE_FARBEN[i]};height:${25 + i * 5}mm"><span class="sn">${i + 1}</span><span class="e">${e}</span>${t}</div>`).join('')}</div>
    ${aktion('karten', `Das Rollenspiel zu dritt ${mat(M.orte)}`, ['A zieht eine Orts-Karte: Wo trefft ihr euch? B zieht verdeckt eine Antwort-Karte.', 'A geht die Treppe hoch, Stufe für Stufe. B spielt mit und antwortet freundlich.', 'Auf Stufe 5 macht A einen Vorschlag. Jetzt antwortet B so, wie es auf der Antwort-Karte steht.', 'A reagiert freundlich, auch bei einem Nein. C kreuzt an. Dann tauscht ihr.'])}
    <div class="chips-gut"><span class="lab">Bei einem Nein kannst du sagen:</span>${NACH_NEIN.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
    ${kreuzTabelle('Für C: Hat A das gemacht?', [...TREPPE.map(([e, t]) => [e, t]), ['💚', 'freundlich bei Nein']], ['Runde 1', 'Runde 2', 'Runde 3'], { nummer: false, fett: true })}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('u:k3-mut', 36), 'Hallo, ich bin Amira. Zeichnest du auch gern?', 16)}
      ${sprecher(peep('u:k1-winken', 36), 'Ja! Ich bin Sami.', 16)}
    </div>
    ${wissen('Ein Nein tut weh. Aber es sagt nichts über deinen Wert. Vielleicht hat der andere keine Zeit oder einen schlechten Tag. Sag freundlich „Okay“ und versuch es später oder bei jemand anderem. Ein Nein ist kein Urteil über dich.')}
  `));

  s.push(seite(2, `${merk('boden')}
    ${ueb('2.4', 'Boden, Atem, Lächeln', meta(['uhr', '10 Min'], ['allein', 'allein']))}
    <p class="lead">Vor einem Hallo klopft bei vielen das Herz. Das ist normal. Diese Übung macht dich ruhiger. Du kannst sie überall machen, auch im Bus.</p>
    <div class="zwei" style="grid-template-columns:1fr 40mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Stell beide Füße fest auf den Boden. Spür, wie der Boden dich trägt.', 'Atme durch die Nase ein und zähl bis 4. Atme durch den Mund aus und zähl bis 6. Dreimal.', 'Lächle ein kleines bisschen. Spür, wie sich dein Gesicht verändert.', 'Denk an eine Person, mit der du gern reden würdest. Stell dir vor, wie du „Hallo“ sagst und sie zurücklächelt.'])}
      ${peep('d:k1-ruhig', 46)}
    </div>
    ${atemtakt()}
    ${ankreuzen('Nach der Übung fühle ich mich:', ['mutiger', 'gleich', 'nervöser'])}
    ${teil('!', 'Mein kleiner Schritt diese Woche. Kreuz einen an.')}
    ${tickliste(KLEINER_SCHRITT, 3)}
    ${ankreuzen('Nach einer Woche: geschafft?', ['ja', 'zum Teil', 'noch nicht'])}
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

  s.push(seite(3, `${merk('haende')}
    ${ueb('3.1', 'Das Hände-Experiment', meta(['uhr', '20 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Was passiert, wenn jemand Druck macht? Probiert es mit den Händen aus. Vorsichtig und langsam. Seid ihr zu dritt, schaut die dritte Person zu, dann wird getauscht.</p>
    ${vorhersage('A drückt sanft gegen die Hände von B. Was macht B?', ['drückt zurück', 'gibt nach', 'nichts'])}
    ${aktion('paar', 'So geht das Experiment', ['Stellt euch gegenüber. Hebt die Hände auf Schulterhöhe. Die Handflächen berühren sich leicht.', 'A drückt langsam und sanft gegen die Hände von B. A sagt nichts dazu.', 'Was macht B? Merkt es euch.', 'Jetzt öffnet A die Hände und hält sie locker hin. Was macht B jetzt? Dann tauscht ihr.'])}
    ${ankreuzen('Bei Druck habe ich:', ['zurückgedrückt', 'nachgegeben', 'nichts gemacht'])}
    <div class="du-ich">
      <div style="background:#fbe3ea;color:#9b2448"><b>👉 Vorwurf = Druck</b><span class="bsp">„Du bist so unfair! Immer machst du alles ohne mich!“</span><span class="f">Der andere drückt zurück.</span></div>
      <div style="background:#dcf2ec;color:#0b6b59"><b>🗣️ Ich-Botschaft = offene Hand</b><span class="bsp">„Ich war traurig, als ihr ohne mich gegangen seid.“</span><span class="f">Der andere kann zuhören.</span></div>
    </div>
    ${wissen('Bei Druck drücken die meisten von allein zurück. Bei einem Vorwurf ist es genauso: Der andere wehrt sich. Eine Ich-Botschaft ist wie eine offene Hand. Dann kann der andere zuhören.')}
    ${teil('2', 'Das Gründe-Rennen')}
    <p><b>Runde 1:</b> Deine Freundin Amira sitzt heute in Mathe neben jemand anderem. <b>Runde 2:</b> Noah grüßt dich heute im Bus nicht. Dein erster Gedanke ist jedes Mal: „Bestimmt ist das wegen mir.“ Sammelt in einer Minute so viele andere Gründe wie möglich.</p>
    <div class="ankreuzen">${feld('Runde 1: Gründe', '', 14)}${feld('Runde 2: Gründe', '', 14)}</div>
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 70mm">
      ${regel('Erst nachfragen, dann urteilen. Frag einfach: „Ist alles okay zwischen uns?“')}
      ${sprecher(peep('f:k4-erzaehlen', 40), 'Ich war traurig, als …', 18)}
    </div>
  `));

  // 3.2 Fassung 6: Gruppe 3 bis 5; „Vorwurf oder Ich-Botschaft?“ mit versteckten Vorwürfen statt Wörter einkreisen
  s.push(seite(3, `${merk('weg')}
    ${ueb('3.2', 'Der Ich-Botschafts-Weg', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Drei Karten liegen hintereinander auf dem Boden. Auf jedem Feld sagst du einen Teil der Ich-Botschaft. So lernt dein Körper die Reihenfolge mit.</p>
    ${stufen(ICH3, ICH_FARBEN)}
    ${aktion('raum', `So geht es ${mat(M.weg, M.krisen)}`, ['Ihr seid 3 bis 5. Legt die drei Boden-Karten hintereinander.', 'Eine Person zieht eine Krisen-Karte und liest sie vor.', 'Sie geht über die drei Felder und sagt auf jedem Feld einen Teil.', 'Die anderen zeigen Daumen hoch, wenn ein Teil gut war. Dann ist die nächste Person dran.'])}
    ${teil('!', 'Welcher Teil ist das? Schreib 1, 2 oder 3 ins Kästchen.')}
    <div class="teile6">${TEILE.map(([t]) => `<div><span>${esc(t)}</span><i></i></div>`).join('')}</div>
    ${teil('!', 'Vorwurf 👉 oder Ich-Botschaft 🗣️? Kreuz an. Achtung: Nicht jeder Satz mit „Ich“ ist eine Ich-Botschaft.')}
    <div class="teile6 vi">${VORWURF_ICH.map(([t]) => `<div><span>${esc(t)}</span><span class="wahl2"><i></i><span class="e">👉</span><i></i><span class="e">🗣️</span></span></div>`).join('')}</div>
    ${wissen('Eine Ich-Botschaft hat drei Teile: Was ist passiert? Wie geht es mir? Was wünsche ich mir? „Ich finde, du bist …“ ist ein Vorwurf mit „Ich“ davor. Und Wörter wie „immer“ und „nie“ klingen wie ein Angriff.')}
  `));

  s.push(seite(3, `${merk('bruecke')}
    ${ueb('3.3', 'Die Klärungs-Brücke', meta(['uhr', '40 Min'], ['gruppe', 'zu dritt'], ['raum', 'Raum']))}
    <p class="lead">Nach einem Streit stehen zwei Freunde auf zwei Seiten. Die Klärungs-Brücke hat fünf Schritte. Ihr geht sie von beiden Seiten und trefft euch in der Mitte.</p>
    <div class="bruecke"><span class="ende">A</span>${BRUECKE.map(([e, t, b], i) => `<div style="background:${BRUECKE_FARBEN[i]}"><span class="sn">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span class="t">${esc(b)}</span></div>`).join('')}<span class="ende">B</span></div>
    ${aktion('karten', `Das Rollenspiel zu dritt ${mat(M.bruecke, M.krisen)}`, ['A und B ziehen eine Krisen-Karte. Die Karte ist erfunden. C beobachtet.', 'A und B stellen sich an die zwei Enden der Brücke. Bei jedem Schritt gehen beide einen Schritt aufeinander zu.', 'In der Mitte findet ihr eine Lösung. Wer etwas falsch gemacht hat, sagt Sorry, ohne „aber“.', 'C kreuzt an. Dann tauscht ihr, bis jeder einmal C war.'])}
    ${kreuzTabelle('Für C: Geschafft?', [...BRUECKE.map(([e, t]) => [e, t]), ['🙏', 'Sorry ohne „aber“']], ['Runde 1', 'Runde 2', 'Runde 3'], { nummer: false, fett: true })}
    ${ankreuzen('Am schwersten war für mich Schritt:', ['1', '2', '3', '4', '5'])}
    <div class="chips-gut"><span class="lab">Nach einer Entschuldigung kannst du sagen:</span>${VERZEIHEN.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('a:k4-sorry', 32), 'Es tut mir leid, dass ich gelacht habe.', 16)}
      ${sprecher(peep('a:k4-ok', 32), 'Danke. Ich brauche noch etwas Zeit.', 16)}
    </div>
    ${wissen('Verzeihen heißt: den Ärger loslassen. Das darf Zeit brauchen. Du darfst sagen: „Ich brauche noch etwas Zeit.“ Und wer sich entschuldigt, sagt kein „aber“. Sonst klingt es wie eine Ausrede.')}
  `));

  s.push(seite(3, `${merk('blase')}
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
    ${tickliste(KRISEL_TRICKS, 3)}
    <div style="flex:1"></div>
    ${check(['Ich kann eine Ich-Botschaft in drei Teilen sagen.', 'Ich kenne die fünf Schritte der Klärungs-Brücke.', 'Ich weiß: Erst nachfragen, dann urteilen.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Eine gute Freundschaft fühlt sich frei an. Manchmal wird aus Freundschaft aber Druck. Jemand kontrolliert dich, nutzt dich aus oder verlangt, dass du schweigst. In diesem Kapitel spürst du in einem Spiel, wie sich Kontrolle anfühlt. Ihr lernt vier Warnsignale kennen. Und ihr übt, Nein zu sagen und trotzdem freundlich zu bleiben.', [
    ['4.1', 'Folge meiner Hand', meta(['uhr', '20 Min'], ['paar', 'zu zweit'], ['raum', 'Raum'])],
    ['4.2', 'Die Warnsignal-Linie', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['4.3', 'Nein sagen, Freund bleiben', meta(['uhr', '33 Min'], ['gruppe', 'zu dritt'])],
    ['4.4', 'Den Rucksack abstellen', meta(['uhr', '10 Min'], ['allein', 'allein'])],
  ], 'Woran merke ich, dass aus Freundschaft Druck wird?', 'n:k4-kopf'));

  s.push(seite(4, `${merk('hand')}
    ${ueb('4.1', 'Folge meiner Hand', meta(['uhr', '20 Min'], ['paar', 'zu zweit'], ['raum', 'Raum']))}
    <p class="lead">Ein Spiel aus dem Theater. Eine Person führt, die andere folgt. Wie fühlt es sich an, wenn immer nur einer bestimmt? Und wie, wenn ihr es zusammen macht? Seid ihr zu dritt, passt die dritte Person auf, dann wird getauscht.</p>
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
    ${fall('Dein bester Freund entscheidet immer, was ihr macht. Meistens macht es Spaß. Heute willst du etwas anderes.', 'Sagst du es ihm?', ['ja', 'nein', 'beim nächsten Mal'])}
    <div class="zwei" style="align-items:end;flex:1;grid-template-columns:1fr 50mm">
      ${wissen('Wer immer folgen muss, fühlt sich bald unwohl oder klein. Bestimmt ein Freund immer, wo du bist und mit wem du redest? Das ist Kontrolle. In einer guten Freundschaft entscheidet ihr zusammen. Gute Freunde lassen dir Luft.')}
      ${peep('g:k3-gruppe', 42)}
    </div>
  `));

  // 4.2 Fassung 6: mit Grauzonen und Wechsel-Fragen
  s.push(seite(4, `${merk('linie')}
    ${ueb('4.2', 'Die Warnsignal-Linie', meta(['uhr', '22 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Am Boden liegt eine Linie: an einem Ende 💚 „tut gut“, am anderen 🚩 „Warnsignal“. An der Wand hängen die vier Warnsignale. ${mat(M.signale, M.enden)}</p>
    <div class="signale">${SIGNALE.map(([e, t, b], i) => `<div style="background:${SIGNAL_FARBEN[i]}"><span class="e">${e}</span><b>${t}</b><span class="t">${esc(b)}</span></div>`).join('')}</div>
    ${aktion('raum', 'So geht es', ['Eine Szene wird vorgelesen. Stell dich auf die Linie. Auch die Mitte ist erlaubt.', 'Wer bei 🚩 steht, zeigt auf ein Warnsignal. Jeder sagt in einem Satz, warum er da steht.', 'Manchmal kommt eine <b>Wechsel-Frage</b>. Wer jetzt anders denkt, wechselt den Platz. Dann kreuz an.'])}
    ${kreuzTabelle('Szene', [['💚', 'tut gut'], ...SIGNALE.map(([e, t]) => [e, t])], LINIE.map(([t]) => t))}
    ${wissen('Ein Warnsignal heißt nicht, dass der andere ein schlechter Mensch ist. Aber hier stimmt etwas nicht. Manchmal kippt etwas, das okay war, durch einen einzigen Satz. Fühlt sich etwas eng oder schwer an, nimm das ernst und rede darüber.')}
  `));

  s.push(seite(4, `${merk('nein')}
    ${ueb('4.3', 'Nein sagen, Freund bleiben', meta(['uhr', '33 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Ein echter Freund hält dein Nein aus. Ihr übt einen Satz in zwei Teilen: ein klares Nein und ein freundlicher Satz. Und ihr übt, was du tust, wenn der Druck bleibt.</p>
    ${stufen(NEIN3, ['#d4446c', '#0e8a73', '#5a4fcf'])}
    ${aktion('karten', `Das Rollenspiel zu dritt ${mat(M.druck)}`, ['A zieht eine Druck-Karte und sagt den Satz zu B. Die Karten sind erfunden.', 'B antwortet mit Schritt 1 und 2. Ruhige Stimme, gerade stehen, A anschauen.', 'A zieht eine Reaktions-Karte. Entweder sagt A „Okay.“ oder macht noch mehr Druck.', 'Bei mehr Druck geht B weg: Schritt 3. C kreuzt an. Dann tauscht ihr.'])}
    ${kreuzTabelle('Für C: Hat B das gemacht?', [['✋', 'klares Nein'], ['💚', 'freundlicher Satz'], ['🗣️', 'ruhige Stimme'], ['🚪', 'gehen bei Druck']], ['Runde 1', 'Runde 2', 'Runde 3'], { nummer: false, fett: true })}
    ${ankreuzen('Nein sagen und freundlich bleiben war für mich:', ['leicht', 'geht so', 'schwer'])}
    <div class="zwei" style="align-items:end;flex:1">
      ${sprecher(peep('g:k2-druck', 44), 'Komm schon! Sonst bist du nicht mehr mein Freund.', 22)}
      ${sprecher(peep('g:k2-nein', 44), 'Nein, das mache ich nicht. Ich mag dich trotzdem.', 22)}
    </div>
    ${wissen('Echte Freunde akzeptieren ein Nein. Vielleicht sind sie kurz enttäuscht, aber sie bleiben deine Freunde. Wer nach einem Nein droht oder dich auslacht, macht Druck. Dann darfst du gehen und Hilfe holen. Es ist nicht deine Schuld.')}
  `));

  s.push(seite(4, `${merk('rucksack')}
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
    ${tickliste(NICHT_GUT, 3)}
    <div style="flex:1"></div>
    ${hilfeLeiste()}
    ${check(['Ich kenne vier Warnsignale in einer Freundschaft.', 'Ich kann Nein sagen und freundlich bleiben.', 'Ich weiß, wo ich Hilfe bekomme.'])}
  `));

  s.push(seite(4, `${merk('blick')}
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

// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.plak { flex: 1; display: flex; flex-direction: column; }
.plak > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4mm; text-align: center; padding: 6mm 16mm; border-bottom: 0.4mm dashed #8f9a94; }
.plak > div:last-child { border-bottom: 0; }
.plak .kl { font: 700 13pt 'Bricolage'; }
.plak .e { font-family: 'Noto Color Emoji'; font-size: 54pt; line-height: 1; }
.plak h1 { font-size: 36pt; line-height: 1.1; }
.plak p { font-size: 14pt; color: #5b6474; max-width: 160mm; }
.plak .nr { width: 24mm; height: 24mm; border-radius: 50%; color: #fff; display: grid; place-items: center; font: 700 44pt/1 'Bricolage'; }
.plak .zeile3 { display: flex; align-items: center; gap: 7mm; }
.gz { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(4, 1fr); border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.gz > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 4mm 5mm; display: flex; flex-direction: column; gap: 2mm; font-size: 9.6pt; }
.gz h3 { font-size: 11.5pt; color: #0b6b59; display: flex; justify-content: space-between; align-items: center; }
.gz h3 i { width: 10mm; height: 7mm; border: 0.45mm solid #0b6b59; border-radius: 1.5mm; display: inline-block; }
.gz .z { display: flex; gap: 2mm; align-items: flex-end; } .gz .z .l { flex: 1; border-bottom: 0.35mm solid #c9d0da; height: 6mm; }
.gz .r { display: flex; gap: 1.6mm; } .gz .r span { width: 6.4mm; height: 6.4mm; border-radius: 50%; border: 0.45mm solid #0b6b59; display: grid; place-items: center; font: 700 8.5pt 'Bricolage'; color: #0b6b59; }
.gz .kl { font-size: 7.6pt; color: #5b6474; margin-top: auto; }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'];
  const plak = (teile) => `<div class="plak">${teile.join('')}</div>`;
  // M1 Bein-Karten (drei Sätze)
  const bein = ([e, w, s2]) => karte('Bein', vi[0], vi[1], 'Übung 1.1', { e, w, s: s2 });
  b.push(mraster(...k('beine'), [...BEINE.map(bein), ...BEINE.map(bein), ...BEINE.map(bein)]));
  // M2 Vier Beine (zwei pro Seite)
  for (let i = 0; i < 4; i += 2) b.push(mseite(MI.ecken.kap, MI.ecken.code, MI.ecken.titel + ` ${i / 2 + 1}/2`, minfo('ecken'), plak(BEINE.slice(i, i + 2).map(([e, t, s2], j) => `<div><span class="kl" style="color:#5a4fcf">Ecke ${i + j + 1}</span><span class="e">${e}</span><h1 style="color:#5a4fcf">${esc(t)}</h1><p>${esc(s2)}</p></div>`))));
  // M3 Themen und gute Nachrichten
  b.push(mraster(...k('themen'), [...THEMEN.map(([e, w]) => karte('Zuhören', vi[0], vi[1], 'Thema', { e, w, s: 'Erzähl eine Minute lang.' })), ...GUTE_NACHRICHT.map(([e, w]) => karte('Mitfreuen', or[0], or[1], 'gute Nachricht', { e, w }, 'text'))]));
  // M4 Frage-Karten
  b.push(mraster(...k('fragen'), KUGEL.map(([e, w], i) => karte('Karussell', gr[0], gr[1], 'Runde ' + (i + 1), { e, w }, 'text'))));
  // M5 Gesprächs-Zettel (8 pro Seite)
  const r5 = `<span class="r">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</span>`;
  const zettel = `<div><h3><span>Gesprächs-Zettel</span><span style="display:flex;gap:1.5mm;align-items:center;font-size:9pt">Runde <i></i></span></h3>
    <div class="z"><span>Ich:</span><span class="l"></span><span>Partner:</span><span class="l"></span></div>
    <span>So gut fand <b>ich</b> das Gespräch:</span>${r5}<span>So gut fand es <b>mein Partner</b>, glaube ich:</span>${r5}
    <span class="kl">Falten · nur für die Lehrperson</span></div>`;
  b.push(mseite(...k('zettel'), `<div class="gz">${zettel.repeat(8)}</div>`));
  // M6 Orte und Antworten
  b.push(mraster(...k('orte'), [...ORTE.map(([e, w, s2]) => karte('Ort', gr[0], gr[1], 'Übung 2.3', { e, w, s: s2 })), ...ANTWORTEN.map(([e, w, s2]) => karte('Antwort', or[0], or[1], 'verdeckt ziehen', { e, w, s: s2 }))]));
  // M7 Ich-Botschafts-Weg (drei Boden-Karten auf einer Seite), M8 Klärungs-Brücke (fünf auf zwei Seiten)
  const boden = (n, e, t, bsp, farbe) => `<div><div class="zeile3"><span class="nr" style="background:${farbe}">${n}</span><span class="e">${e}</span></div><h1>${esc(t)}</h1><p>${esc(bsp)}</p></div>`;
  b.push(mseite(...k('weg'), plak(ICH3.map(([e, t, bsp], i) => boden(i + 1, e, t, bsp, ICH_FARBEN[i])))));
  const br = BRUECKE.map(([e, t, bsp], i) => boden(i + 1, e, t, bsp, BRUECKE_FARBEN[i]));
  b.push(mseite(MI.bruecke.kap, MI.bruecke.code, MI.bruecke.titel + ' 1/2', minfo('bruecke'), plak(br.slice(0, 3))));
  b.push(mseite(MI.bruecke.kap, MI.bruecke.code, MI.bruecke.titel + ' 2/2', minfo('bruecke'), plak(br.slice(3))));
  // M9 Krisen-Karten
  b.push(mraster(...k('krisen'), KRISEN.map(([e, w, s2]) => karte('Krise', or[0], or[1], 'erfunden', { e, w, s: s2 }))));
  // M10 Warnsignale (zwei pro Seite), M11 Enden der Linie
  for (let i = 0; i < 4; i += 2) b.push(mseite(MI.signale.kap, MI.signale.code, MI.signale.titel + ` ${i / 2 + 1}/2`, minfo('signale'), plak(SIGNALE.slice(i, i + 2).map(([e, t, s2], j) => `<div><span class="kl" style="color:${SIGNAL_FARBEN[i + j]}">Warnsignal</span><span class="e">${e}</span><h1 style="color:${SIGNAL_FARBEN[i + j]}">${esc(t)}</h1><p>${esc(s2)}</p></div>`))));
  b.push(mseite(...k('enden'), plak([['💚', 'tut gut', 'Hier fühle ich mich frei und sicher.', '#0e8a73'], ['🚩', 'Warnsignal', 'Hier stimmt etwas nicht.', '#d4446c']].map(([e, t, s2, f]) => `<div><span class="e">${e}</span><h1 style="color:${f}">${t}</h1><p>${s2}</p></div>`))));
  // M12 Druck- und Reaktions-Karten
  b.push(mraster(...k('druck'), [...DRUCK_KARTEN.map(([e, w]) => karte('Druck', ro[0], ro[1], 'A liest vor', { e, w }, 'text')), ...REAKTIONEN.map(([e, w, s2]) => karte('Reaktion', e === '💚' ? gr[0] : ro[0], e === '💚' ? gr[1] : ro[1], 'verdeckt ziehen', { e, w: s2, s: w }, 'text'))]));
  return b.join('\n');
}

// ---------------------------------------------------------------- Kleines Lehrerheft
const { lseite, lband } = lehrerRahmen({ nr: '09', thema: 'Freundschaft', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.6pt; } .l-druck2 > div { break-inside: avoid; padding: .7mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
.wechsel li { margin: .5mm 0; } .wechsel i { color: var(--k); }
`;
const mc = (key) => mcode(M[key]);
function lehrerheft() {
  const p = [];
  const beinName = (i) => BEINE[i][1];
  const sigName = (i) => (i < 0 ? 'tut gut' : SIGNALE[i][1]);
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #09 · Lehrerheft · Fassung 7</span><h1>Freundschaft · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten. Gebaut für Gruppen von 3 bis 5 Jugendlichen, geht auch mit bis zu 12. Alles, was Sie drucken, steht im Material-Heft: jede Vorlage auf einer eigenen Seite mit Nummer (M1, M2 …). Dieselbe Nummer steht im Schülerheft bei der Übung. Die Online-Kapitel KP09-1 bis KP09-4 vertiefen danach allein.</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Was ist ein guter Freund?</b>Tablett-Experiment · Vier Ecken, vier Beine · Drei Proben: Zuhören, Wort halten, Mitfreuen · Rücken an Rücken · Mein Freundschafts-Tisch</div>
      <div style="${kv(2)}"><b>2 · Freunde finden</b>Fragen-Experiment · Gesprächs-Karussell mit Sympathie-Lücke · Ansprech-Treppe mit Antwort-Karten · Boden, Atem, Lächeln</div>
      <div style="${kv(3)}"><b>3 · Wenn es kriselt</b>Hände-Experiment und Gründe-Rennen · Ich-Botschafts-Weg und Vorwurf oder Ich-Botschaft? · Klärungs-Brücke · Seifenblase</div>
      <div style="${kv(4)}"><b>4 · Freundschaft oder Druck?</b>Folge meiner Hand · Warnsignal-Linie mit Wechsel-Fragen · Nein sagen, Freund bleiben · Rucksack abstellen · auf einen Blick</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 3 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Keine echten Namen, keine echten Fälle. Alle Szenen und Karten sind erfunden. Wer einen echten Namen nennt: „Wir reden heute nicht über echte Personen. Komm danach zu mir.“', 'Paare und Gruppen bilden Sie (abzählen, Karten ziehen), damit niemand übrig bleibt.', 'Berührung nur mit Erlaubnis; jede Übung hat eine Variante ohne Berührung.', 'In Kapitel 4 kann jemand merken: „Das passiert mir.“ Sagen Sie, wann Sie ansprechbar sind, nennen Sie den SePAS. Bei Gefahr gilt das Schutzkonzept der Schule.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Tablett: Sie halten die vierte Ecke.', 'Ecken, Linie und Gesprächs-Karussell: Sie machen mit. Zu dritt plus Sie sind es drei Karussell-Runden.', 'Paarübungen (Rücken an Rücken, Hände, Folge meiner Hand): die dritte Person beobachtet und passt auf, dann wird getauscht.', 'Rollenspiele zu dritt (Proben, Treppe, Brücke, Nein sagen) passen genau.'])}
    </div>`));

  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. 2–${S('tisch')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen kennen die vier Beine einer guten Freundschaft, erkennen in Szenen, welches Bein wackelt, erproben zuhören, Wort halten und mitfreuen und wählen einen eigenen kleinen Schritt.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['ein Tablett oder fester Karton (A3) und ein Tennisball oder Papierknäuel', 'eine Uhr mit Sekundenzeiger · Platz zum Gehen'])}${lbox('Drucken', [`${mc('beine')} Bein-Karten · ${mc('ecken')} Schilder Vier Beine`, `${mc('themen')} Themen- und Gute-Nachricht-Karten`])}</div>
    ${lablauf([
      ['0–5', `<b>Einstieg.</b> Kapitelseite. Regeln: keine echten Namen, niemand muss etwas erzählen. ${lsag('Heute geht es um Freundschaft, aber nicht um eure echten Freunde. Alle Beispiele sind erfunden.')}`, 'S. 2'],
      ['5–25', `<b>1.1 Tablett-Experiment.</b> Vier Beine vorstellen, Vorhersage. Runde 1 mit vier Händen (zu dritt halten Sie die vierte Ecke), Runde 2 lässt ein genanntes Bein los. ${lsag('Fehlt ein Bein, wackelt der Tisch. Bei einer Freundschaft ist es genauso.')}`, `S. ${S('tablett')}`],
      ['25–40', `<b>1.2 Vier Ecken.</b> Sie lesen die Szenen einzeln vor, alle gehen in eine Ecke, Sie auch. Jede Ecke sagt einen Satz. Lösung unten.`, `S. ${S('ecken')}`],
      ['40–80', `<b>1.3 Drei Proben.</b> Jede Probe kurz vorzeigen (bei Mitfreuen beide Antworten). Je Probe etwa 12 Minuten, Rollen tauschen. ${lsag('Zuhören, Wort halten, mitfreuen: Das kann man üben.')}`, `S. ${S('proben')}`],
      ['80–95', `<b>1.4 Rücken an Rücken</b> (zu dritt im Dreieck), dann still der Freundschafts-Tisch und ein kleiner Schritt. Nächste Stunde kurz nachfragen.`, `S. ${S('tisch')}`],
      ['95–100', `<b>Kapitel-Check.</b>`, `S. ${S('tisch')}`],
    ])}
    ${lbox('Lösung Vier Ecken (andere Begründungen sind erlaubt, wenn sie passen)', ECKEN_SZENEN.map(([, b2], i) => `${i + 1} ${beinName(b2)}`).join(' · '), 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bei den Ecken nur fünf Szenen. Bei den Proben nur Zuhören und Mitfreuen.')}${lbox('Darauf achten', 'Tablett: ruhig gehen, nicht rennen. Beim Wort-halten-Gang führt B nur mit Worten. Das „Aha.“ ist eine gespielte Rolle: vorher sagen. Der Freundschafts-Tisch ist privat und wird nicht eingesammelt.', 'warn')}</div>`));

  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('fragen') - 1}–${S('boden')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben die Wirkung offener Fragen, reden mit jedem aus der Gruppe, erfahren die Sympathie-Lücke, kennen die fünf Stufen beim Ansprechen und üben, auf ein Nein freundlich zu reagieren.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['eine Uhr · Platz für Paare', 'Gesprächs-Zettel ausschneiden: pro Person so viele wie Runden'])}${lbox('Drucken', [`${mc('fragen')} Frage-Karten · ${mc('zettel')} Gesprächs-Zettel`, `${mc('orte')} Orts- und Antwort-Karten`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite. Kurz: Hat der kleine Schritt geklappt?`, `S. ${S('fragen') - 1}`],
      ['3–18', `<b>2.1 Fragen-Experiment.</b> Zu- und offene Fragen erklären, Vorhersage. A fragt, B antwortet, C zählt. Zwei Runden je eine Minute, tauschen. Offene Fragen in der Kreisaufgabe: 2, 4, 6.`, `S. ${S('fragen')}`],
      ['18–48', `<b>2.2 Gesprächs-Karussell.</b> Paare, Sie machen mit. Pro Runde eine Frage-Karte, 90 Sekunden, dann Zettel ausfüllen und Ihnen geben. Neue Paare, bis jeder mit jedem geredet hat. Auswertung unten, nur als Zahl. ${lsag('Die meisten unterschätzen, wie gut sie beim anderen ankommen.')}`, `S. ${S('karussell')}`],
      ['48–83', `<b>2.3 Ansprech-Treppe.</b> Einmal mit „Ja, gern!“, einmal mit „Heute nicht“ vorspielen. Dann zu dritt, drei Runden. ${lsag('Ein Nein ist kein Urteil über dich. Freundlich bleiben und später noch einmal versuchen.')}`, `S. ${S('treppe')}`],
      ['83–95', `<b>2.4 Boden, Atem, Lächeln.</b> Sie leiten an (4 ein, 6 aus, dreimal), dann den kleinen Schritt wählen.`, `S. ${S('boden')}`],
      ['95–100', `<b>Kapitel-Check.</b>`, `S. ${S('boden')}`],
    ])}
    ${lbox('Gesprächs-Zettel auswerten (2–3 Minuten, still)', 'Legen Sie die zwei Zettel jedes Gesprächs nebeneinander. Vergleichen Sie, was A über B geglaubt hat („mein Partner, glaube ich“), mit dem, was B selbst angekreuzt hat („ich“), und umgekehrt. Zählen Sie: In wie vielen Fällen war die echte Zahl höher als die vermutete? Nennen Sie nur das Ergebnis, zum Beispiel „In 7 von 10 Fällen hat der andere das Gespräch besser gefunden, als ihr dachtet.“ Einzelne Zettel nie vorlesen, danach vernichten.', 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Das Fragen-Experiment nur einmal pro Person. Bei der Treppe zwei Runden.')}${lbox('Darauf achten', 'Die Fragen sind harmlos. Wer nicht antworten möchte, sagt „Weiter“. Bei der Treppe ist ein Nein Teil des Spiels und nie persönlich gemeint. Sehr niedrige Zahlen auf einem Zettel: nach der Stunde allein und vorsichtig nachfragen.', 'warn')}</div>`));

  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('haende') - 1}–${S('blase')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass Druck Gegendruck erzeugt, prüfen ihre erste Deutung („Erst nachfragen, dann urteilen“), erkennen versteckte Vorwürfe, sagen Ich-Botschaften in drei Teilen und führen ein Klärungsgespräch in fünf Schritten.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['eine Uhr · Platz für den Weg und die Brücke am Boden', 'ein Stift pro Paar (für Kapitel 4 aufheben)'])}${lbox('Drucken', [`${mc('weg')} Ich-Botschafts-Weg · ${mc('bruecke')} Klärungs-Brücke`, `${mc('krisen')} Krisen-Karten`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('haende') - 1}`],
      ['3–23', `<b>3.1 Hände-Experiment.</b> Vorhersage, dann Paare: sanft drücken, dann offene Hände, tauschen. Vorwurf und Ich-Botschaft gegenüberstellen. Gründe-Rennen: zwei Runden je eine Minute, Sie zählen mit. ${lsag('Der erste Gedanke ist oft der schlimmste. Erst nachfragen, dann urteilen.')}`, `S. ${S('haende')}`],
      ['23–48', `<b>3.2 Ich-Botschafts-Weg.</b> Sie gehen den Weg einmal vor. Jede Person zweimal. Dann Teile zuordnen und Vorwurf oder Ich-Botschaft (Lösung unten). ${lsag('Was ist passiert? Wie geht es mir? Was wünsche ich mir?')}`, `S. ${S('weg')}`],
      ['48–88', `<b>3.3 Klärungs-Brücke.</b> Die fünf Boden-Karten legen. Sie spielen einmal mit einer freiwilligen Person vor. Dann zu dritt, drei Runden. ${lsag('Eine Entschuldigung ohne „aber“. Und Verzeihen darf Zeit brauchen.')}`, `S. ${S('bruecke')}`],
      ['88–96', `<b>3.4 Seifenblase.</b> Langsam vorlesen (Lehrerheft S. 6).`, `S. ${S('blase')}`],
      ['96–100', `<b>Kapitel-Check.</b>`, `S. ${S('blase')}`],
    ])}
    ${lbox('Lösungen', [`<b>Welcher Teil:</b> ${TEILE.map(([, n]) => n).join(', ')}.`, `<b>Vorwurf oder Ich-Botschaft:</b> ${VORWURF_ICH.map(([, x], i) => `${i + 1} ${x === 'V' ? 'Vorwurf' : 'Ich-Botschaft'}`).join(', ')}. Satz 1 und 4 beginnen mit „Ich“, bewerten aber den anderen („egoistisch“, „nie“).`], 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Gründe-Rennen nur eine Runde. Bei der Klärungs-Brücke zwei Runden.')}${lbox('Darauf achten', 'Nur sanft drücken; ohne Berührung halten beide ein Buch. Niemand spielt einen echten Streit nach. Die Entschuldigung wird nie erzwungen: Verzeihen ist freiwillig.', 'warn')}</div>`));

  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('hand') - 1}–${S('blick')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen spüren den Unterschied zwischen Kontrolle und gemeinsamem Handeln, erkennen vier Warnsignale und Grauzonen, unterscheiden gute und schlechte Geheimnisse und üben ein Nein, das freundlich bleibt.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['ein Stift pro Paar · Kreppband für die Linie', 'Name und Raum des SePAS für die Seite „auf einen Blick“'])}${lbox('Drucken', [`${mc('signale')} Warnsignale · ${mc('enden')} Enden der Linie`, `${mc('druck')} Druck- und Reaktions-Karten`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('hand') - 1}`],
      ['3–23', `<b>4.1 Folge meiner Hand.</b> Vorhersage, drei Runden je eine Minute, eintragen. ${lsag('Wenn einer immer bestimmt, ist das Kontrolle. Gute Freunde lassen dir Luft.')}`, `S. ${S('hand')}`],
      ['23–45', `<b>4.2 Warnsignal-Linie.</b> Warnsignale vorstellen. Szenen vorlesen, alle stellen sich auf, Sie auch. Bei Szene 2 und 6 die Wechsel-Frage (unten). Lösung unten.`, `S. ${S('linie')}`],
      ['45–78', `<b>4.3 Nein sagen, Freund bleiben.</b> Einmal mit „Okay“, einmal mit mehr Druck und Weggehen vorspielen. Dann zu dritt, drei Runden. ${lsag('Ein echter Freund hält dein Nein aus.')}`, `S. ${S('nein')}`],
      ['78–90', `<b>4.4 Rucksack abstellen.</b> Langsam vorlesen (Lehrerheft S. 7). Geheimnisse: schlecht sind 2, 4 und 6. ${lsag('Schlechte Geheimnisse darfst du erzählen. Das ist Hilfe holen, kein Petzen.')}`, `S. ${S('rucksack')}`],
      ['90–100', `<b>Kapitel-Check und „auf einen Blick“.</b> SePAS-Raum eintragen. Sagen Sie, wann Sie ansprechbar sind.`, `S. ${S('blick')}`],
    ])}
    ${lbox('Warnsignal-Linie: Lösung und Wechsel-Fragen (nur Sie lesen sie vor)', `<ol class="l-liste wechsel">${LINIE.map(([t, n, w]) => `<li>${sigName(n)}${n < 0 ? ' (Grauzone, eher okay)' : ''}${w ? `. <i>Wechsel-Frage: ${esc(w)}</i> → ${n < 0 ? 'jetzt Druck' : ''}` : ''}</li>`).join('')}</ol>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Folge meiner Hand nur Runde 1 und 3. Auf der Linie fünf Szenen.')}${lbox('Darauf achten', 'Bleiben Sie bei den erfundenen Karten. Wer etwas Persönliches andeutet, wird nach der Stunde allein angesprochen. Keine Verschwiegenheit versprechen. Bei Gewalt, Erpressung oder Gefahr: Schutzkonzept (SePAS, Direktion). Ein Warnsignal heißt „hinschauen und reden“, nicht „sofort beenden“.', 'warn')}</div>`));

  p.push(lseite(3, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Die Seifenblase</h1><span class="unter">Kapitel 3 · Übung 3.4 · Heft S. ${S('blase')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${SEIFENBLASE_TEXT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>`));
  p.push(lseite(4, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Den Rucksack abstellen</h1><span class="unter">Kapitel 4 · Übung 4.4 · Heft S. ${S('rucksack')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${RUCKSACK_TEXT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <div style="flex:1"></div>
    ${IPAD_BOX}
    ${lbox('Hintergrund', 'Vier Beine: Dimensionen der Friendship Qualities Scale (Bukowski, Hoza, Boivin 1994); Freundschaft im Jugendalter: Hartup 1996. Mitfreuen: active-constructive responding (Gable u. a. 2004). Fragen und Nachfragen machen sympathischer (Huang u. a. 2017). Sympathie-Lücke: Boothby u. a. 2018. Freundschaft braucht Zeit: etwa 50 Stunden bis zu einer lockeren, über 200 bis zu einer engen Freundschaft (Hall 2019). Ich-Botschaften: Thomas Gordon. Hände-Experiment und Tablett: Übungen, keine Studien. Folge meiner Hand: Kolumbianische Hypnose (Augusto Boal). Gute und schlechte Geheimnisse: aus Präventionsprogrammen. Hilfe in Luxemburg: Kanner-Jugendtelefon 116 111, BEE SECURE Helpline 8002 1234, Notruf 112.', 'leise')}`));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-09-Freundschaft-Heft', 'Kompass #09 Freundschaft · Heft', HEFT_CSS + FR_CSS + FS2_CSS + MPILL_CSS, HEFT_HTML],
  ['Kompass-09-Freundschaft-Lehrerheft', 'Kompass #09 Freundschaft · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-09-Freundschaft-Material', 'Kompass #09 Freundschaft · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '09-freundschaft' });
