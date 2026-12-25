// KOMPASS #06 „Ärger“ – Fassung 7 (24.12.2026, noch näher an #01 „Ich“ und mit dem iPad verbunden):
//   Joggen gegen Wut ist jetzt ein Mythos (Kjærvik, Bushman 2024), Zeichenfeld „Zeichne deine Wut“, Orangen-Experiment ohne Lösung auf derselben Seite
//   und mit Runde 2 (neuer Streit, Zufriedenheit vorher-nachher), Streit-Dilemmas mit Wechsel-Frage statt Konflikt-Tiere, „Reicht das?“ statt Buffet,
//   Extra-Seite „Ein Fall für alle“ (Brücke zwischen den persönlichen Wegen am iPad), eigene Lehrerseite zum iPad.
// Fassung 6 (8.12.2026, nach dem Feedback zu #01): Schülerheft, kleines Lehrerheft und Material (jede Vorlage auf eigener Seite, M1 …), je DE/FR/EN.
//   Neu in Fassung 6: Wut-Eisberg baut auf dem Eisberg aus #01 auf (Wut → Gefühl darunter → Bedürfnis), Eisberg-Matte und Karten als Material,
//   „Die Wut-Minute“ (Ärger im Kopf wiederholen gegen Glas und Atmen, vorher-nachher gemessen) statt Glas nur anschauen,
//   Gefühl okay, Tat zählt mit „kommt drauf an“ und zwei Prüffragen, eigenes Frühwarnsignal und Raus-Plan,
//   Ich-Botschaften als eigene Übung (Ich-Satz-Treppe, Wirkungs-Test, Vorwurf-Übersetzer; in #01 entfernt, gehört hierher),
//   Zauberfrage mit eigenen Lösungen statt Ankreuzen, Konflikt-Tiere „Welches passt hier?“ ohne Musterantwort,
//   echte, halbe und falsche Entschuldigungen, Weg nach unten auf der Konflikt-Treppe, Wut-Plan zum Mitnehmen statt Ärger-Stein-Ritual.
// Vier Kapitel à Doppelstunde: 1 Wut verstehen · 2 Stopp, bevor es knallt · 3 Streit lösen · 4 Wieder gut machen
//   node tools/kompass/aerger.mjs [<zielordner>]        (Standard: offline/kompass; Sprachen siehe ausgeben() in basis.mjs)
import { join } from 'node:path';
import { HIER, esc, fall, kapitel, kv, peepsLaden, ic, meta, wissen, ueb, teil, aktion, ideen, ankreuzen, sprecher, vorhersage, regel, tickliste, check, feld, zeichnen, rahmen, HEFT_CSS, ausgeben, karte, leerkarte,
  mat, MPILL_CSS, MATERIAL_CSS, mseite, mraster, LEHRERHEFT_CSS, lehrerRahmen, lablauf, lsag, lbox, mcode } from './basis.mjs';

const ZIEL = process.argv[2] || join(HIER, '..', '..', 'offline', 'kompass');
const peep = peepsLaden('peeps-aerger.json');
const KAP = kapitel({
  1: ['Wut verstehen', 'Was mich auf die Palme bringt'],
  2: ['Stopp, bevor es knallt', 'Wut bremsen'],
  3: ['Streit lösen', 'Lösungen für beide'],
  4: ['Wieder gut machen', 'Entschuldigen und vertragen'],
});
const { seite, opener, deckel, zuruecksetzen, seitenNr } = rahmen({ nr: '06', thema: 'Ärger', KAP, peep });

let MARKEN = {}, NEU = {};
const merk = (k) => { NEU[k] = seitenNr() + 1; return ''; };
const S = (k) => MARKEN[k] ?? '?';

const MATERIAL = [
  ['matte', 'Wut-Eisberg-Matte', '1.2', 'eisberg', 1, 'auf A3 vergrößern · eine pro Gruppe'],
  ['faelle', 'Wut-Fall-Karten', '1.2', 'eisberg', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['gefuehle', 'Gefühlskarten „unter der Wut“', '1.2', 'eisberg', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['beduerfnisse', 'Bedürfniskarten', '1.2', 'eisberg', 1, 'ein Satz pro Gruppe · ausschneiden'],
  ['tasten', 'Tasten- und Auslöser-Karten', '2.2', 'fern', 2, 'ein Satz pro Gruppe · ausschneiden'],
  ['mythos', 'Schilder „Mythos“ und „Fakt“', '2.3', 'mythos', 2, 'an zwei Seiten des Raums hängen'],
  ['orange', 'Rollenkarten Verhandeln, Runde 1 und 2', '3.1', 'orange', 3, 'ein Blatt pro Runde · eine Hälfte pro Person · nicht zeigen'],
  ['ichtreppe', 'Ich-Satz-Treppe', '3.2', 'ich', 3, 'vier Blätter · auf den Boden legen'],
  ['vorwurf', 'Vorwurf-Karten', '3.2', 'ich', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['schlicht', 'Fall- und Rollenkarten Streitschlichtung', '3.3', 'schlicht', 3, 'ein Satz pro Gruppe · ausschneiden'],
  ['ecken', 'Schilder Dilemma-Ecken A–D', '3.4', 'dilemma', 3, 'in vier Ecken des Raums hängen'],
  ['treppe', 'Konflikt-Treppe zum Auslegen', '4.1', 'treppe', 4, 'fünf Stufen · auf den Boden legen'],
  ['treppenkarten', 'Treppen-Karten', '4.1', 'treppe', 4, 'ein Satz pro Gruppe · ausschneiden'],
  ['plan', 'Wut-Plan-Karten', '4.4', 'plan', 4, 'eine Karte pro Person · ausschneiden'],
  ['werkzeuge', 'Werkzeug-Karten', 'Extra', 'fall', 4, 'ein Satz pro Gruppe · ausschneiden'],
];
const M = Object.fromEntries(MATERIAL.map(([k], i) => [k, 'M' + (i + 1)]));
const MI = Object.fromEntries(MATERIAL.map((x, i) => [x[0], { code: 'M' + (i + 1), titel: x[1], ueb: x[2], marke: x[3], kap: x[4], info: x[5] }]));
const minfo = (k) => `Übung ${MI[k].ueb} · Heft S. ${S(MI[k].marke)} · ${MI[k].info}`;

// ---------------------------------------------------------------- Inhalte
const KNOEPFE = [['⚖️', 'ungerecht behandelt'], ['😂', 'ausgelacht'], ['👪', 'Familie beleidigt'], ['🗣️', 'unterbrochen'], ['🏆', 'verloren'], ['🎒', 'Sachen genommen'], ['📢', 'angeschrien'], ['🤥', 'angelogen'], ['🙈', 'ignoriert'], ['✋', 'ohne Fragen angefasst'], ['📱', 'Handyverbot'], ['⏰', 'gehetzt']];
const UNTER = [['🩹', 'verletzt'], ['😨', 'Angst'], ['😳', 'Scham'], ['😞', 'enttäuscht'], ['💚', 'eifersüchtig'], ['😵', 'gestresst'], ['😴', 'müde'], ['🍽️', 'hungrig'], ['🙇', 'hilflos']];
const BRAUCHE = [['🤝', 'Respekt'], ['⚖️', 'Gerechtigkeit'], ['🤫', 'Ruhe'], ['🛡️', 'Sicherheit'], ['👫', 'dazugehören'], ['👀', 'gesehen werden'], ['🧭', 'selbst bestimmen'], ['🛏️', 'Essen und Schlaf'], ['💬', 'Ehrlichkeit']];
const EISBERG_FAELLE = ['Nach einem Test knallt jemand die Tür.', 'Jemand schreit seinen kleinen Bruder an, weil der sein Handy genommen hat.', 'Beim Fußball tritt jemand nach einem Foul gegen den Ball, weit weg.', 'Jemand beleidigt im Chat seine beste Freundin, weil sie mit anderen ins Kino geht.', 'Jemand wirft sein Heft auf den Boden, als die Lehrerin ihn vor allen kritisiert.', 'Jemand ist den ganzen Tag gereizt und weiß nicht warum. Er hat kaum geschlafen.'];
const AUFWIRBELN = [['🔁', 'immer wieder daran denken'], ['📱', 'sofort im Chat zurückschreiben'], ['🗣️', 'anderen erzählen und mich reinsteigern'], ['😈', 'Rache planen']];
const SINKEN = [['🚪', 'kurz Abstand'], ['🌬️', 'langsam ausatmen'], ['📝', 'aufschreiben, nicht abschicken'], ['💬', 'ruhig mit jemandem reden'], ['🎧', 'Musik'], ['🛏️', 'eine Nacht schlafen']];
const OKAY = [['laut sagen: „Das ärgert mich!“', 'O'], ['jemanden schlagen', 'N'], ['die Tür knallen', 'D'], ['eine Wut-Nachricht schreiben und nicht abschicken', 'O'], ['sofort im Chat zurückschreiben', 'D'],
  ['jemanden eine Woche lang ignorieren', 'D'], ['Sachen kaputt machen', 'N'], ['rausgehen und eine Runde laufen', 'O'], ['jemandem drohen', 'N'], ['bei einem Freund über die Person schimpfen', 'D']];
const SIGNALE = [['🔴', 'rotes Gesicht'], ['✊', 'Fäuste'], ['😬', 'Zähne zusammenbeißen'], ['📢', 'laute Stimme'], ['👀', 'starrer Blick'], ['🫁', 'schnelles Atmen'], ['🦶', 'stampfen'], ['🙆', 'Schultern hoch']];
const FERNBEDIENUNG = [['⏸️', 'Pause', 'Stopp! Erst mal nichts sagen, nichts tun.'], ['🔉', 'Leiser', 'Drei lange Atemzüge, langsam ausatmen.'], ['🔄', 'Umschalten', 'Anders denken: „Was ist wirklich passiert?“'], ['🚪', 'Raus', 'Kurz weggehen: „Ich brauche eine Minute.“']];
const AUSLOESER = ['Jemand rempelt dich an und lacht.', 'Deine Schwester hat dein Ladekabel genommen.', 'Im Spiel wirst du unfair gefoult.', 'Jemand macht einen Witz über deine Mutter.', 'Die Lehrerin schimpft dich, obwohl der andere angefangen hat.', 'Du verlierst online zum fünften Mal hintereinander.'];
const MYTHEN = [['Wer seine Wut an einem Kissen auslässt, wird ruhiger.', 'M'], ['Eine Runde joggen ist das beste Mittel gegen Wut.', 'M'], ['Hunger macht schneller gereizt.', 'F'], ['Langsam ausatmen beruhigt den Körper.', 'F'], ['Wenig Schlaf macht reizbar.', 'F'], ['Wut geht von selbst runter, wenn man ihr keine neue Nahrung gibt.', 'F'], ['Wütend sein ist schlecht.', 'M'], ['Wer seine Wut immer runterschluckt, wird ruhiger.', 'M']];

const ORANGE_ROLLEN = [['🧃', 'Rolle A', 'Du brauchst die Orange unbedingt. Du willst frischen Orangensaft machen, für deine kranke Oma. Dafür brauchst du das Fruchtfleisch. Verrate deinen Grund nur, wenn du direkt gefragt wirst.'], ['🎂', 'Rolle B', 'Du brauchst die Orange unbedingt. Du backst einen Orangenkuchen für ein Fest. Dafür brauchst du die Schale. Verrate deinen Grund nur, wenn du direkt gefragt wirst.']];
const RAUM_ROLLEN = [['🎹', 'Rolle A', 'Du brauchst den Musikraum heute in der Pause unbedingt. Du willst am Klavier ein Lied für das Schulfest üben. Verrate deinen Grund nur, wenn du direkt gefragt wirst.'], ['📸', 'Rolle B', 'Du brauchst den Musikraum heute in der Pause unbedingt. Du willst vor der bunten Wand ein Foto für dein Referat machen. Verrate deinen Grund nur, wenn du direkt gefragt wirst.']];
const ORANGE_ERGEBNIS = [['🔪', 'halb und halb geteilt'], ['🏆', 'einer hat alles bekommen'], ['🤝', 'beide haben bekommen, was sie brauchen'], ['❌', 'keine Einigung']];
const WOFUER = [
  ['🪟', '„Fenster auf!“ – „Nein, zu!“', 'Dem einen ist heiß. Dem anderen zieht es in den Nacken.', 'Fenster auf, und ihr tauscht die Plätze.'],
  ['📺', '„Ich will an den Fernseher!“ – „Nein, ich!“', 'Der eine will Fußball schauen, der andere will zocken. Das Spiel beginnt erst in einer Stunde.', ''],
  ['💻', '„Ich will den Laptop!“ – „Ich brauche ihn!“', 'Die eine muss etwas drucken, der andere will Musik hören.', ''],
];
const ICH_TREPPE = [['👀', 'Was ist passiert?', '„Du hast mein Ladekabel genommen, ohne zu fragen.“', 'nur, was eine Kamera sieht'], ['💬', 'Wie fühle ich mich?', '„Ich ärgere mich …“', 'ein Gefühl aus dem Eisberg'], ['🧭', 'Was brauche ich?', '„… weil ich es heute Abend brauche.“', 'das Bedürfnis darunter'], ['🙏', 'Was wünsche ich mir?', '„Bitte frag mich vorher.“', 'eine Bitte, kein Befehl']];
const VORWUERFE = ['„Du nimmst immer meine Sachen!“', '„Du hörst mir nie zu!“', '„Du bist so peinlich vor den anderen!“', '„Du kommst schon wieder zu spät!“', '„Wegen dir haben wir verloren!“', '„Du lässt mich nie mitspielen!“'];
const SCHLICHT = [['📏', 'Regeln klären', 'Ausreden lassen, nicht beleidigen, ehrlich sein.'], ['🗣️', 'Jeder erzählt', 'Erst A, dann B. Der Schlichter wiederholt kurz.'], ['💬', 'Ich-Botschaften', '„Ich war … , weil ich … brauche. Ich wünsche mir …“'], ['💡', 'Lösungen sammeln', 'Alle Ideen zählen, auch verrückte.'], ['🤝', 'Abmachung', 'Eine Lösung, mit der beide leben können.']];
const STREIT_FAELLE = ['Zwei wollen in der Pause denselben Tischtennisschläger.', 'Einer hat ein Foto vom anderen ohne Fragen in die Gruppe geschickt.', 'Bei der Gruppenarbeit macht einer nichts, die anderen alles.', 'Zwei Freundinnen streiten, weil die eine ein Geheimnis weitererzählt hat.', 'Im Bus sitzt jemand jeden Tag auf dem Platz, den der andere „seinen“ nennt.', 'Einer hat den Ball des anderen auf das Dach geschossen.'];
const SCHLICHT_SAETZE = ['„Seid ihr einverstanden: ausreden lassen, nicht beleidigen, ehrlich sein?“', '„Erzähl, was passiert ist.“ – „Habe ich richtig verstanden, dass …?“', '„Wie hast du dich gefühlt? Was brauchst du?“', '„Was könntet ihr tun, damit es für beide passt?“', '„Mit welcher Lösung seid ihr beide einverstanden?“'];
const SCHLICHTER_TAT = [['📏', 'die Regeln geklärt'], ['🔁', 'beide wiederholt'], ['💬', 'nach Gefühlen gefragt'], ['💡', 'Ideen sammeln lassen'], ['🤝', 'eine Abmachung gefunden'], ['⚖️', 'nicht Partei ergriffen']];
// 3.4 Fassung 7: Streit-Dilemmas (bei jeder Wahl verliert man etwas), Wechsel-Fragen nur im Lehrerheft
const DILEMMAS = [
  { kurz: 'Das Foto', w: [['🛡️', 'mein Bild'], ['🤝', 'Freundschaft']], t: 'Deine Freundin hat ein Foto von euch gepostet. Sie freut sich über 80 Likes. Du findest dich darauf schrecklich.', o: ['Ich verlange, dass sie es löscht.', 'Ich sage nichts.', 'Ich poste ein Foto, auf dem sie schlecht aussieht.', 'eigene Idee'], wechsel: 'Und wenn du letzten Monat selbst ein Foto von ihr gepostet hast, ohne zu fragen?' },
  { kurz: 'Die Gruppenarbeit', w: [['⚖️', 'Gerechtigkeit'], ['🏆', 'eine gute Note']], t: 'Ihr seid zu dritt. Tiago hat nichts gemacht. Morgen ist Abgabe, und alle bekommen dieselbe Note.', o: ['Ich mache seinen Teil auch noch.', 'Ich sage es der Lehrerin.', 'Wir geben ohne seinen Teil ab.', 'eigene Idee'], wechsel: 'Und wenn du erfährst, dass es bei Tiago zu Hause seit Wochen großen Streit gibt?' },
  { kurz: 'Zwischen zwei Freunden', w: [['🔒', 'Treue'], ['🗣️', 'Ehrlichkeit']], t: 'Zwei deiner Freunde streiten. Beide wollen, dass du zu ihnen hältst. Du weißt: Dein ältester Freund lügt.', o: ['Ich sage, was ich weiß.', 'Ich halte zu meinem ältesten Freund.', 'Ich halte mich heraus.', 'eigene Idee'], wechsel: 'Und wenn der andere wegen der Lüge aus eurer Gruppe fliegt?' },
];
const DILEMMAS_EXTRA = [['Im Bus sitzt seit einer Woche ein neuer Schüler auf deinem Platz neben deiner besten Freundin. Die beiden verstehen sich gut.', 'Und wenn er im Bus sonst niemanden kennt?'], ['Dein bester Freund macht vor allen einen Witz über dich. Alle lachen. Du lachst mit, aber innen bist du wütend.', 'Und wenn du gestern über ihn genauso gelacht hast?'], ['Deine Mutter hat dein Zimmer aufgeräumt und dabei etwas Wichtiges weggeworfen.', 'Und wenn du ihr seit Wochen versprochen hast aufzuräumen?']];

const TREPPE = [['1', 'Wir sind nicht einer Meinung', 'zuhören, nachfragen'], ['2', 'Wir werden laut und hören nicht mehr zu', 'Pause, dann Ich-Botschaft'], ['3', 'Wir beleidigen uns', 'einen Schlichter holen'], ['4', 'Wir drohen und ziehen andere hinein', 'eine erwachsene Person holen'], ['5', 'Es wird gewalttätig', 'sofort Hilfe holen']];
const TREPPEN_FARBEN = ['#0e8a73', '#8cb93d', '#e0a400', '#e07b0b', '#d4446c'];
const TREPPE_KARTEN = [['Ihr seid euch nicht einig, welches Spiel ihr spielt.', 1], ['Ihr werdet laut und unterbrecht euch ständig.', 2], ['Einer sagt: „Du bist so dumm.“', 3], ['Einer schreibt in den Klassenchat, dass keiner mehr mit dem anderen reden soll.', 4],
  ['Einer schubst den anderen.', 5], ['Einer droht: „Nach der Schule bist du dran.“', 4], ['Ihr redet seit Tagen nicht mehr miteinander.', 2], ['Einer lacht den anderen vor der ganzen Klasse aus.', 3]];
const ENTSCHULDIGUNGEN = [['„Sorry, aber du hast angefangen.“', 'F', 'schiebt die Schuld weg'], ['„Es tut mir leid, dass ich dich vor allen ausgelacht habe. Das war gemein. Ich sage den anderen, dass es nicht stimmt.“', 'E', ''],
  ['„Tut mir leid, dass du traurig bist.“', 'F', 'sagt nicht, was ich getan habe'], ['„Es tut mir leid, dass ich dich angeschrien habe. Ich war total gestresst.“', 'H', 'es fehlt: wieder gutmachen, nächstes Mal'],
  ['„Ich habe dein Handy runtergeworfen. Es tut mir leid. Ich helfe dir, es reparieren zu lassen.“', 'E', ''], ['„Okay, ich sag ja schon sorry. Zufrieden?“', 'F', 'genervt, ohne Bedauern'],
  ['„Es tut mir leid. Ich kaufe dir ein neues, aber sag es nicht meinen Eltern.“', 'H', 'mit Bedingung'], ['„Ich hätte das nicht tun sollen. Was kann ich tun, damit es wieder gut wird?“', 'E', 'fragt nach dem Wiedergutmachen']];
const ENT_TEILE = [['👆', 'Sagen, was ich getan habe', '„Ich habe dich vor allen ausgelacht.“'], ['💛', 'Es tut mir leid, weil …', '„… das gemein war und dich verletzt hat.“'], ['🔧', 'So mache ich es wieder gut', '„Ich sage den anderen, dass es nicht stimmte.“'], ['🔁', 'Nächstes Mal …', '„… lache ich nicht mehr über dich.“']];
// 4.3 Fassung 7: Wie viel ist wieder gut? Vier Fälle ohne eindeutige Zahl, Wechsel-Fragen nur im Lehrerheft
const REICHT = [
  { t: 'Ben hat Kais Kopfhörer verloren. Er kauft ihm neue und legt sie auf den Tisch. Gesagt hat er nichts.', wechsel: 'Und wenn Ben dafür zwei Monate gespart hat?' },
  { t: 'Mia hat ein Gerücht über Elif erzählt. Sie entschuldigt sich bei Elif, allein im Flur. Die anderen glauben das Gerücht weiter.', wechsel: 'Und wenn Elif sagt: „Bitte rede nicht mehr darüber“?' },
  { t: 'Noah hat Luca geschubst. Er entschuldigt sich vor der ganzen Klasse, weil die Lehrerin es verlangt hat.', wechsel: 'Und wenn Noah am nächsten Tag von selbst noch einmal zu Luca geht?' },
  { t: 'Lea hat ihr Versprechen gebrochen. Seit drei Wochen sagt sie jeden Tag „Sorry“. Aylin ist immer noch sauer.', wechsel: 'Und wenn es schon das dritte Versprechen war?' },
];
const GUTMACHEN = [['🗣️', 'sagen, was ich getan habe'], ['🔧', 'etwas ersetzen oder reparieren'], ['📣', 'es vor den anderen richtigstellen'], ['⏳', 'der Person Zeit lassen'], ['🔁', 'es ab jetzt anders machen'], ['🙋', 'jemanden um Hilfe bitten']];

// Extra: Ein Fall für alle (derselbe Fall wie im Spiel, Taste „Ein Fall für alle“)
const WERKZEUGE = [[1, '🧊', 'Eisberg-Frage', 'Was ist passiert? Welches Gefühl steckt darunter? Was hat gefehlt?'], [2, '⏸️', 'Stopp-Taste', 'Erstes Warnsignal bemerken. Nichts sagen, nichts schreiben. Dreimal lang ausatmen.'], [3, '💬', 'Ich-Botschaft', 'Das ist passiert. So geht es mir damit. Das wünsche ich mir.'], [4, '🔧', 'Echte Entschuldigung', 'Das habe ich getan. Es tut mir leid. So mache ich es wieder gut.']];
const FALL = { t: ['In der Klassengruppe steht ein Bild von Noah. Er fällt beim Sport hin. Zwölf Leute lachen.', 'Noah schreibt eine Beleidigung an Mia. Sie hat das Bild geschickt.', 'Mia zeigt die Nachricht der Lehrerin.'], f: ['Was steckt bei Noah unter der Wut? Und was hat Mia sich gedacht?', 'Wer hätte wann auf Stopp drücken können?', 'Was sagt Noah zu Mia, ohne sie anzugreifen?', 'Wer muss hier etwas gutmachen? Wie?'], wechsel: 'Und wenn Noah letzte Woche selbst so ein Bild geschickt hat?' };

const MINUTE_TEXT = ['Setz dich bequem hin. Schau, wie wütend du gerade bist. Wahrscheinlich nicht sehr. Kreis die Zahl auf der ersten Linie ein …',
  'Jetzt denk an einen kleinen Ärger. Etwas, das dich vor Kurzem genervt hat. Nichts Schlimmes. Du musst es niemandem sagen …',
  'Spiel es im Kopf ab wie einen Film. Was ist passiert? Was hat die Person gesagt? Was hättest du sagen sollen? Und noch einmal von vorn … (eine Minute)',
  'Stopp. Kreis auf der zweiten Linie ein, wie wütend du jetzt bist …',
  'Jetzt schüttle ich das Glas. Schau nur auf das Glas. Atme langsam aus, länger als du einatmest. Wenn der Film wiederkommt, schau zurück auf das Glas … (eine Minute)',
  'Kreis auf der dritten Linie ein, wie wütend du jetzt bist. Und trag ein, nach wie vielen Sekunden das Glas klar war.'];
const ATEM_TEXT = ['Setz dich aufrecht hin. Die Füße stehen auf dem Boden. Die Hände liegen locker auf den Beinen …',
  'Forme die Lippen zu einem kleinen O, als würdest du durch einen Strohhalm trinken …',
  'Atme langsam durch den Mund ein. Spür, wie die Luft kühl hereinströmt, über die Zunge, in den Hals …',
  'Schließ den Mund. Atme langsam durch die Nase aus. Länger, als du eingeatmet hast …',
  'Noch einmal: kühl ein durch das O … und langsam aus durch die Nase … (insgesamt sechs Atemzüge)',
  'Wut fühlt sich heiß an. Dieser Atem kühlt. Du kannst ihn überall machen, und niemand merkt es.'];

// ---------------------------------------------------------------- Stil nur für dieses Heft
const AERGER_CSS = `
.pult { background: #2b3550; border-radius: 6mm; padding: 4mm; display: grid; grid-template-columns: repeat(4, 1fr); gap: 4.5mm 2mm; flex: none; }
.pult > div { display: grid; justify-items: center; gap: 1mm; text-align: center; }
.pult .knopf { width: 21mm; height: 21mm; border-radius: 50%; background: #fff; border: 1.2mm solid #9aa2b1; box-shadow: 0 1mm 0 #11182b; display: grid; place-items: center; font-family: 'Noto Color Emoji'; font-size: 15pt; }
.pult span:last-child { color: #fff; font-size: 9pt; font-weight: 700; }
.legende3 { display: flex; gap: 5mm; flex: none; font-size: 10.5pt; font-weight: 700; }
.legende3 span { display: inline-flex; gap: 1.5mm; align-items: center; } .legende3 i { width: 5mm; height: 5mm; border-radius: 50%; display: inline-block; }
.eisberg { flex: none; height: 92mm; }
.eisberg svg { width: 100%; height: 100%; }
.eis-wahl { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.eis-wahl > div { border-radius: 3.5mm; padding: 2.5mm 3mm; display: grid; gap: 1.5mm; align-content: start; }
.eis-wahl h3 { font-size: 12pt; }
.eis-wahl .tricks { grid-template-columns: 1fr 1fr; font-size: 9.6pt; }
.skala10 { display: flex; align-items: center; gap: 1.4mm; font-size: 9.8pt; font-weight: 700; color: var(--k); }
.skala10 span.z { width: 6.6mm; height: 6.6mm; border: 0.4mm solid var(--km); border-radius: 50%; display: grid; place-items: center; font: 700 8.5pt 'Bricolage'; color: var(--leise); background: #fff; flex: none; }
.skala10 .lab { flex: 1; }
.minute { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 2.5mm 4mm; display: grid; gap: 1.6mm; flex: none; }
.minute .skala10 { border-bottom: 0.3mm solid var(--linie); padding-bottom: 1.4mm; }
.minute .kopf { display: flex; justify-content: space-between; font: 700 8pt 'Bricolage'; color: var(--leise); text-transform: uppercase; letter-spacing: .04em; }
.glas { display: grid; grid-template-columns: 26mm 1fr; gap: 4mm; align-items: center; background: #eef4fb; border-radius: 4mm; padding: 2.5mm 4mm; flex: none; }
.glas svg { width: 100%; height: auto; }
.auf-ab { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.auf-ab > div { border-radius: 3.5mm; padding: 2.4mm 3mm; display: grid; gap: 1mm; align-content: start; }
.auf-ab b { font: 700 11pt 'Bricolage'; }
.auf-ab .tricks { grid-template-columns: 1fr; font-size: 9.8pt; }
table.drei-sp { width: 100%; border-collapse: collapse; flex: none; }
table.drei-sp th { font: 700 8.5pt 'Bricolage'; padding: 0 1mm 1mm; text-align: center; line-height: 1.15; }
table.drei-sp td { border-top: 0.3mm solid var(--linie); padding: 1.6mm 1.5mm; font-size: 10.3pt; }
table.drei-sp td.n { width: 6mm; font: 700 9pt 'Bricolage'; color: var(--k); }
table.drei-sp td.c { width: 22mm; text-align: center; } table.drei-sp td.c i { display: inline-block; width: 5.5mm; height: 5.5mm; border: 0.45mm solid currentColor; border-radius: 1.2mm; }
.pruef { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.pruef > div { background: var(--kz); border-radius: 3.5mm; padding: 2.4mm 3.5mm; font-weight: 700; color: var(--k); display: flex; gap: 2mm; align-items: center; font-size: 10.5pt; }
.pruef .e { font-family: 'Noto Color Emoji'; font-size: 15pt; }
.zehn { display: flex; gap: 1.5mm; flex: none; align-items: center; }
.zehn span { width: 9mm; height: 9mm; border-radius: 50%; display: grid; place-items: center; font: 700 10pt 'Bricolage'; color: #fff; }
.fern { display: grid; grid-template-columns: 54mm 1fr; gap: 5mm; align-items: center; flex: none; }
.fernbedienung { background: #1f2b4d; border-radius: 14mm 14mm 8mm 8mm; padding: 6mm 5mm; display: grid; gap: 3mm; }
.fernbedienung .tk { background: #fff; border-radius: 4mm; padding: 2mm 3mm; display: flex; gap: 2mm; align-items: center; font: 700 11pt 'Bricolage'; }
.fernbedienung .tk .e { font-family: 'Noto Color Emoji'; font-size: 15pt; }
.fernbedienung .tk.leer { background: transparent; border: 0.5mm dashed #9aa2b1; color: #c9d0da; font-weight: 500; }
.fern-text { display: grid; gap: 2mm; }
.fern-text > div { display: grid; grid-template-columns: 9mm 1fr; gap: 2mm; align-items: center; border-bottom: 0.3mm solid var(--linie); padding-bottom: 1.5mm; }
.fern-text .e { font-family: 'Noto Color Emoji'; font-size: 15pt; } .fern-text b { color: var(--k); font-family: 'Bricolage'; display: block; } .fern-text span.t { font-size: 10pt; }
.plan { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 2.6mm 4mm; display: grid; gap: 1.4mm; flex: none; }
.plan h3 { font-size: 12.5pt; color: var(--k); display: flex; gap: 2mm; align-items: center; }
.rollen2 { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: none; }
.rollen2 > div { border-radius: 4mm; padding: 3mm; display: grid; grid-template-columns: 30mm 1fr; gap: 3mm; align-items: center; }
.wofuer { display: grid; gap: 0; flex: none; }
.wofuer > div { display: grid; grid-template-columns: 70mm 1fr; gap: 3mm; border-bottom: 0.3mm solid var(--linie); padding: 1.6mm 0; align-items: end; }
.wofuer b { font-size: 10.3pt; } .wofuer .klein { display: block; }
.wofuer .l { border-bottom: 0.35mm solid var(--linie); min-height: 9mm; font-size: 10pt; font-weight: 700; color: var(--k); display: flex; align-items: flex-end; }
.ichtreppe { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; align-items: end; flex: none; }
.ichtreppe > div { border-radius: 3mm 3mm 0 0; padding: 2.4mm 2.4mm; color: #fff; display: grid; gap: .8mm; align-content: start; }
.ichtreppe .n { font: 700 16pt/1 'Bricolage'; } .ichtreppe .e { font-family: 'Noto Color Emoji'; font-size: 13pt; }
.ichtreppe b { font: 700 10.5pt 'Bricolage'; } .ichtreppe .bsp { font-size: 9.2pt; font-style: italic; } .ichtreppe small { font-size: 8pt; opacity: .9; }
.wirkung { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; flex: none; }
.wirkung > div { border-radius: 3.5mm; padding: 2.4mm 3mm; display: grid; gap: 1.2mm; align-content: start; }
.wirkung .lab { font: 700 8.5pt 'Bricolage'; text-transform: uppercase; letter-spacing: .06em; }
.wirkung .z { font: 700 11pt/1.25 'Bricolage'; }
.wirkung .ankreuzen { font-size: 9.6pt; gap: 3mm; flex-wrap: wrap; }
.uebers { display: grid; gap: 0; flex: none; }
.uebers > div { display: grid; grid-template-columns: 62mm 8mm 1fr; align-items: end; gap: 2mm; border-bottom: 0.3mm solid var(--linie); padding: 1.2mm 0; font-size: 10.3pt; min-height: 11mm; }
.uebers .g { color: #b23157; font-weight: 700; align-self: center; } .uebers .pf { color: var(--k); font-size: 13pt; align-self: center; text-align: center; }
.schlicht { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; flex: none; }
.schlicht > div { border-radius: 3.5mm; padding: 2.5mm 2.2mm; min-height: 40mm; display: grid; gap: .8mm; align-content: start; background: var(--kz); }
.schlicht .n { font: 700 18pt/1 'Bricolage'; color: var(--k); } .schlicht .e { font-family: 'Noto Color Emoji'; font-size: 16pt; } .schlicht b { font: 700 10.5pt 'Bricolage'; color: var(--k); } .schlicht span:last-child { font-size: 9.2pt; }
.dilemmas { display: grid; gap: 2.5mm; flex: none; }
.dil { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2.4mm 3.5mm; display: grid; gap: 1.5mm; }
.dil-t { font-weight: 700; font-size: 10.5pt; display: flex; gap: 2.5mm; align-items: flex-start; } .dil-t .kurz { color: var(--k); }
.dil-t .n { background: var(--k); color: #fff; width: 6mm; height: 6mm; border-radius: 50%; display: grid; place-items: center; font: 700 9pt 'Bricolage'; flex: none; }
.dil-o { display: grid; grid-template-columns: 1fr 1fr; gap: 1mm 4mm; font-size: 9.8pt; } .dil-o span { display: flex; align-items: center; gap: 1.5mm; }
.dil-o i { width: 4.5mm; height: 4.5mm; border: 0.45mm solid var(--k); border-radius: 1.2mm; flex: none; } .dil-o b { color: var(--k); font-family: 'Bricolage'; }
.dil-u { display: flex; flex-wrap: wrap; align-items: center; gap: 1mm 2mm; font-size: 9pt; } .dil-u .lab { font-weight: 700; color: var(--k); } .dil-u .oder { color: var(--leise); } .dil-u .sp { flex: 1; }
.dil-u .wchip { border: 0.35mm solid var(--km); border-radius: 99px; padding: .2mm 2.2mm .2mm 1.2mm; display: inline-flex; gap: 1mm; align-items: center; font-weight: 700; } .dil-u .wchip .e { font-family: 'Noto Color Emoji'; font-size: 10pt; }
.dil-u .wf { display: inline-flex; gap: 1.6mm; white-space: nowrap; margin-left: auto; } .dil-u .kr { display: inline-flex; gap: 1.2mm; align-items: center; } .dil-u i { width: 4.2mm; height: 4.2mm; border: 0.45mm solid var(--k); border-radius: 1.1mm; display: inline-block; }
.reicht { display: grid; gap: 2.6mm; flex: none; }
.reicht > div { border: 0.4mm solid var(--km); border-radius: 3.5mm; padding: 2.6mm 3.5mm; display: grid; gap: 2mm; }
.reicht p { font-size: 11pt; font-weight: 700; } .reicht .satz { font-size: 10pt; }
.fall { background: var(--kz); border-radius: 5mm; padding: 4mm 5mm; display: grid; gap: 1.4mm; flex: none; } .fall h3 { font-size: 15pt; color: var(--k); } .fall p { font-size: 12.5pt; }
.werk4 { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; flex: 1; }
.werk4 > div { border: 0.6mm solid var(--k); border-radius: 4mm; padding: 3mm 4mm; display: flex; flex-direction: column; gap: 1.2mm; } .werk4 .wt { font: 700 12.5pt 'Bricolage'; color: var(--k); } .werk4 small { font-size: 8.8pt; color: var(--leise); } .werk4 b.fr { font-size: 11pt; }
.werk4 .l { flex: 1; min-height: 8mm; border-bottom: 0.3mm solid var(--linie); }
.treppe5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2mm; align-items: end; flex: none; }
.treppe5 > div { border-radius: 3mm 3mm 0 0; padding: 2.2mm 2mm; color: #fff; display: grid; gap: .8mm; align-content: start; }
.treppe5 .n { font: 700 16pt/1 'Bricolage'; } .treppe5 b { font-size: 9.4pt; } .treppe5 small { font-size: 8.4pt; border-top: 0.3mm solid rgba(255,255,255,.6); padding-top: .8mm; }
table.stufen { width: 100%; border-collapse: collapse; flex: none; }
table.stufen td { border-top: 0.3mm solid var(--linie); padding: 1.5mm 1.5mm; font-size: 10.2pt; }
table.stufen td.z { width: 50mm; text-align: right; white-space: nowrap; font-size: 9pt; color: var(--leise); }
table.stufen td.z span { display: inline-grid; place-items: center; width: 6.5mm; height: 6.5mm; border-radius: 50%; border: 0.45mm solid var(--km); font: 700 9pt 'Bricolage'; margin-left: 1.2mm; color: var(--k); }
.ent4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; flex: none; }
.ent4 > div { border-radius: 3.5mm; padding: 2.2mm; display: grid; gap: .8mm; align-content: start; border: 0.5mm solid var(--km); }
.ent4 .e { font-family: 'Noto Color Emoji'; font-size: 15pt; } .ent4 b { font: 700 10pt 'Bricolage'; color: var(--k); } .ent4 span:last-child { font-size: 9pt; font-style: italic; }
.wutplan { border: 0.8mm solid var(--k); border-radius: 5mm; flex: none; background: #fff; overflow: hidden; }
.wp-kopf { background: var(--k); color: #fff; display: flex; justify-content: space-between; align-items: center; padding: 2.6mm 5mm; font: 700 13pt 'Bricolage'; letter-spacing: .1em; text-transform: uppercase; }
.wp-kopf span:last-child { font: 400 9pt 'Atkinson'; letter-spacing: 0; text-transform: none; opacity: .9; }
.wp-teil { padding: 2.4mm 5mm; display: grid; gap: 1.2mm; border-bottom: 0.4mm dashed var(--km); }
.wp-teil:last-child { border-bottom: 0; }
.wp-h { display: flex; align-items: center; gap: 2mm; font: 700 11.5pt 'Bricolage'; color: var(--k); }
.wp-h .n { width: 6.4mm; height: 6.4mm; border-radius: 50%; background: var(--k); color: #fff; display: grid; place-items: center; font-size: 9.5pt; flex: none; }
.wp-h small { font: 400 9pt 'Atkinson'; color: var(--leise); margin-left: auto; }
.wp-l { border-bottom: 0.35mm solid var(--linie); height: 9mm; }
.wp-teil .ankreuzen { font-size: 10pt; gap: 4mm; flex-wrap: wrap; }
`;

// ---------------------------------------------------------------- Grafiken
// Wut-Eisberg: oben die Wut (das sieht man), unter Wasser andere Gefühle, ganz unten das Bedürfnis (wie der Eisberg aus Heft #01)
function eisbergSvg(gross) {
  const fs = gross ? 4.6 : 4.2, fk = gross ? 3.4 : 3.3;
  const H = gross ? 236 : 92, W = 184;
  const y1 = gross ? 52 : 24, y2 = gross ? 140 : 58;          // Wasserlinie, Grenze Gefühl/Bedürfnis
  const sy = (y) => (gross ? y * (236 / 92) : y);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%"><rect x="0" y="0" width="${W}" height="${y1}" fill="#fff6f2"/><rect x="0" y="${y1}" width="${W}" height="${H - y1}" fill="#e3f1f8"/>
    <rect x="0" y="${y2}" width="${W}" height="${H - y2}" fill="#d3e8f3"/>
    <path d="M0 ${y1} ${Array.from({ length: 12 }, (_, i) => `Q ${8 + i * 16} ${y1 - 2} ${16 + i * 16} ${y1}`).join(' ')}" fill="none" stroke="#5b9ec4" stroke-width="0.6"/>
    <polygon points="40,${y1} 132,${y1} 148,${sy(44)} 138,${sy(78)} 104,${sy(90)} 70,${sy(87)} 46,${sy(74)} 34,${sy(46)}" fill="#bfdcec" stroke="#5b9ec4" stroke-width="0.6" stroke-linejoin="round"/>
    <polygon points="60,${y1} 74,${sy(9)} 86,${sy(3)} 98,${sy(8)} 108,${sy(16)} 118,${y1}" fill="#ffffff" stroke="#d4446c" stroke-width="0.8" stroke-linejoin="round"/>
    <text x="89" y="${sy(19)}" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="${gross ? 9 : 4.6}" fill="#d4446c">WUT</text>
    <line x1="0" y1="${y2}" x2="${W}" y2="${y2}" stroke="#5b9ec4" stroke-width="0.35" stroke-dasharray="1.6 1.6"/>`;
  const zone = (y, t1, t2, farbe) => `<text x="150" y="${y}" font-family="Bricolage" font-weight="700" font-size="${fs}" fill="${farbe}">${t1}</text><text x="150" y="${y + fs + 0.6}" font-family="Atkinson" font-size="${fk}" fill="#3d5566">${t2}</text>`;
  s += zone(sy(10), 'Wut', 'Das sieht man.', '#d4446c') + zone(sy(36), 'Gefühl', 'Das steckt darunter.', '#2f6f99') + zone(sy(70), 'Bedürfnis', 'Das fehlt mir.', '#0e5f86');
  if (!gross) {
    const bsp = (y, t) => `<text x="4" y="${y}" font-family="Atkinson" font-size="3.4" fill="#1b2233">${t}</text>`;
    s += `<text x="4" y="6" font-family="Bricolage" font-weight="700" font-size="3" fill="#5b6474" letter-spacing=".3">BEISPIEL</text>` + bsp(13, 'Noah wirft sein Heft') + bsp(17.5, 'auf den Boden.') + bsp(38, 'Scham, verletzt') + bsp(74, 'Respekt');
  }
  return s + '</svg>';
}
function glasSvg() {
  let s = `<svg viewBox="0 0 60 80"><rect x="12" y="8" width="36" height="66" rx="6" fill="#eef4fb" stroke="#5b6474" stroke-width="1.2"/><rect x="10" y="4" width="40" height="7" rx="2" fill="#9aa2b1"/>`;
  const farben = ['#d4446c', '#e08a0b', '#5a4fcf', '#0e8a73', '#f2b300'];
  for (let i = 0; i < 46; i++) { const x = 16 + ((i * 37) % 28), y = 16 + ((i * 53) % 52); s += `<circle cx="${x}" cy="${y}" r="${0.8 + (i % 3) * 0.4}" fill="${farben[i % 5]}"/>`; }
  return s + '</svg>';
}
const skala = (lab) => `<div class="skala10"><span class="lab">${lab}</span>${Array.from({ length: 11 }, (_, i) => `<span class="z">${i}</span>`).join('')}</div>`;


// ---------------------------------------------------------------- Schülerheft
function heft() {
  zuruecksetzen(); NEU = {};
  const s = [];
  s.push(deckel('Wut verstehen, bremsen, Streit lösen und sich wieder vertragen', [['u-sami', 80], ['u-lina', 80], ['u-nele', 60], ['u-ben', 82], ['u-chloe', 80], ['u-finn', 82]]));

  // ---------------- Kapitel 1
  s.push(opener(1, 'Wut ist ein starkes Gefühl, und ein wichtiges: Sie zeigt, dass etwas nicht in Ordnung ist. Schwierig wird es erst, wenn die Wut bestimmt, was du tust. In diesem Kapitel findest du deine roten Knöpfe, schaust unter die Oberfläche der Wut und misst, was Ärger größer und was ihn kleiner macht.', [
    ['1.1', 'Mein Schaltpult', meta(['uhr', '15 Min'], ['allein', 'allein'])],
    ['1.2', 'Der Wut-Eisberg', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe'])],
    ['1.3', 'Die Wut-Minute', meta(['uhr', '25 Min'], ['allein', 'allein'])],
    ['1.4', 'Gefühl okay, Tat zählt', meta(['uhr', '15 Min'], ['paar', 'zu zweit'])],
  ], 'Was steckt hinter meiner Wut?', 'k1-kopf'));

  s.push(seite(1, `${merk('pult')}
    ${ueb('1.1', 'Mein Schaltpult', meta(['uhr', '15 Min'], ['allein', 'allein']))}
    <p class="lead">Jeder Mensch hat Knöpfe, auf die man nur drücken muss, und schon geht die Wut los. Mal deine Knöpfe in drei Farben aus.</p>
    <div class="legende3"><span><i style="background:#d4446c"></i> macht mich sehr wütend</span><span><i style="background:#f2b300"></i> ein bisschen</span><span><i style="background:#0e8a73"></i> ist mir egal</span></div>
    <div class="pult">${KNOEPFE.map(([e, t]) => `<div><span class="knopf">${e}</span><span>${t}</span></div>`).join('')}</div>
    ${aktion('paar', 'Wer will, vergleicht zu zweit', 'Zeigt euch eure Schaltpulte nur, wenn ihr wollt. Wo habt ihr beide Rot? Wo ist einer rot und der andere grün?')}
    <div class="satz"><b style="color:var(--k)">Mein rotester Knopf:</b><span class="l"></span></div>
    ${wissen('Wer seine roten Knöpfe kennt, ist nicht mehr so leicht zu steuern. Manche drücken absichtlich auf deine Knöpfe, um dich zum Ausrasten zu bringen. Wenn du das merkst, kannst du entscheiden: Ich lasse mich nicht steuern.')}
    <div style="flex:1;display:flex;justify-content:center;align-items:flex-end">${sprecher(peep('k1-wut', 46), 'Wenn jemand meine Familie beleidigt, explodiere ich sofort.', 22)}</div>
  `));

  s.push(seite(1, `${merk('eisberg')}
    ${ueb('1.2', 'Der Wut-Eisberg', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Den Eisberg kennst du aus Heft #01: Man sieht nur das Verhalten. Bei Wut ist es genauso. Oben sieht man die Wut. Darunter steckt oft ein anderes Gefühl, und ganz unten ein Bedürfnis: etwas, das dir gefehlt hat.</p>
    <div class="eisberg">${eisbergSvg(false)}</div>
    ${aktion('karten', `In der Gruppe mit der Eisberg-Matte ${mat(M.matte, M.faelle, M.gefuehle, M.beduerfnisse)}`, ['Zieht eine Wut-Fall-Karte und legt sie auf die Spitze.', 'Was könnte darunter stecken? Jeder legt eine Gefühlskarte ins Wasser und sagt in einem Satz, warum.', 'Was hat der Person gefehlt? Legt eine Bedürfniskarte ganz nach unten.', 'Oft passen mehrere Karten. Eure Lehrerin oder euer Lehrer legt beim ersten Fall mit.'])}
    ${ankreuzen('Wie viele Fälle habt ihr gelegt?', ['1–2', '3–4', '5–6'])}
    ${wissen('Wer weiß, was unter seiner Wut steckt, kann besser sagen, was er wirklich braucht. „Ich bin wütend“ wird dann zu „Ich bin enttäuscht“ oder „Ich habe Angst“. Manchmal ist es nur Hunger oder Müdigkeit. Und manchmal ist Wut einfach Wut: Etwas war wirklich ungerecht. Dann zeigt sie dir, was dir wichtig ist.')}
  `));

  s.push(seite(1, `${merk('meineis')}
    ${teil(1, 'Mein Wut-Eisberg. Denk an das letzte Mal, als du richtig wütend warst. Du musst es niemandem zeigen.')}
    <div class="satz"><span>Ich war wütend, als</span><span class="l"></span></div>
    <div class="eis-wahl">
      <div style="background:#e3f1f8"><h3 style="color:#2f6f99">🌊 Darunter war vielleicht … Kreuz an.</h3>${tickliste(UNTER, 2)}</div>
      <div style="background:#d3e8f3"><h3 style="color:#0e5f86">⚓ Gefehlt hat mir … Kreuz an.</h3>${tickliste(BRAUCHE, 2)}</div>
    </div>
    <p class="klein">${ic('schloss')} Dein Eisberg ist nur für dich. In Kapitel 3 machst du daraus eine Ich-Botschaft.</p>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      <div class="plan"><h3>${ic('ohr')} 2 Statt „Ich bin wütend!“ kann ich sagen:</h3>
        <div class="satz"><span>„Ich bin</span><span class="l"></span><span>,</span></div>
        <div class="satz"><span>weil mir</span><span class="l"></span><span>fehlt.“</span></div>
        <p class="klein">Zum Beispiel: „Ich bin enttäuscht, weil mir Ehrlichkeit fehlt.“</p></div>
      ${peep('k1-ruhig', 44)}
    </div>
    ${zeichnen('<b>3 Zeichne deine Wut.</b> Wenn sie ein Wetter, ein Tier oder ein Gerät wäre: Wie sähe sie aus? Wie groß ist sie? Wo sitzt sie im Körper?', 'min-height:58mm')}
    ${wissen('Wut ist oft ein Schutz: Sie fühlt sich stärker an als Scham, Angst oder Traurigkeit. Darum zeigt man lieber Wut. Wer das Gefühl darunter benennen kann, wird ruhiger, das haben Forscher gemessen. Schon das Wort im Kopf hilft.')}
  `));

  s.push(seite(1, `${merk('minute')}
    ${ueb('1.3', 'Die Wut-Minute', meta(['uhr', '25 Min'], ['allein', 'allein']))}
    <div class="glas">${glasSvg()}<p class="lead">Was macht Ärger größer, was macht ihn kleiner? Das misst du jetzt an dir selbst. Deine Lehrerin oder dein Lehrer leitet an und hat ein Glas mit Wasser und Glitzer. Niemand muss etwas erzählen.</p></div>
    ${vorhersage('Nach der Minute mit dem Glas ist mein Ärger …', ['höher', 'gleich', 'niedriger'])}
    <div class="minute"><div class="kopf"><span>Wie wütend bin ich?</span><span>0 = gar nicht · 10 = sehr</span></div>
      ${skala('<b>1</b> Jetzt, vor dem Start')}
      ${skala('<b>2</b> Nach einer Minute Ärger-Film im Kopf')}
      ${skala('<b>3</b> Nach einer Minute Glas und Ausatmen')}
      <div class="ankreuzen">${feld('Das Glas war klar nach', 'Sekunden', 16)}</div></div>
    ${ankreuzen('War deine Vorhersage richtig?', ['ja', 'nein'])}
    ${wissen('Wer einen Ärger im Kopf immer wieder abspielt, wird wütender. Forscher nennen das Grübeln. Wer Abstand nimmt und ruhig ausatmet, wird bei den meisten Versuchen ruhiger. Wut legt sich wie der Glitzer im Glas, wenn man sie nicht immer neu aufwirbelt.')}
    ${teil('!', 'Du weißt jetzt, wie es bei dir war. Was wirbelt dein Glas im Alltag auf? Was lässt es sinken? Kreuz an.')}
    <div class="auf-ab">
      <div style="background:#fbe3ea"><b style="color:#b23157">🌪️ wirbelt auf</b>${tickliste(AUFWIRBELN, 1)}</div>
      <div style="background:#dcf2ec"><b style="color:#0b6b59">🫧 lässt sinken</b>${tickliste(SINKEN, 1)}</div>
    </div>
  `));

  s.push(seite(1, `${merk('okay')}
    ${ueb('1.4', 'Gefühl okay, Tat zählt', meta(['uhr', '15 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Wütend sein ist erlaubt. Aber nicht alles, was man aus Wut tut, ist okay. Manches ist nicht eindeutig. Kreuzt zu zweit an und nehmt die zwei Prüffragen zu Hilfe.</p>
    <div class="pruef"><div><span class="e">🩹</span>Schadet es jemandem, auch mir?</div><div><span class="e">🔥</span>Macht es den Streit größer?</div></div>
    <table class="drei-sp"><thead><tr><th></th><th></th><th style="color:#0e8a73">✅ okay</th><th style="color:#a35f00">🤔 kommt drauf an</th><th style="color:#d4446c">🛑 nicht okay</th></tr></thead><tbody>
      ${OKAY.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#a35f00"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${wissen('Für deine Gefühle kannst du nichts. Für das, was du tust, bist du verantwortlich, auch wenn du wütend bist. „Ich war halt sauer“ entschuldigt keinen Schlag. Die gute Nachricht: Was man tut, kann man üben. Damit geht es im nächsten Kapitel weiter.')}
    <div style="flex:1"></div>
    ${check(['Ich kenne meine roten Knöpfe.', 'Ich weiß, was unter meiner Wut oft steckt.', 'Ich weiß, was meinen Ärger größer und was ihn kleiner macht.'])}
  `));

  // ---------------- Kapitel 2
  s.push(opener(2, 'Wut steigt wie ein Thermometer: erst langsam, dann schnell. Wer früh merkt, dass es hochgeht, kann noch bremsen. In diesem Kapitel spielst du Wut in Zeitlupe, findest dein erstes Warnsignal, baust dir eine Fernbedienung gegen Wut, prüfst, welche Tipps wirklich helfen, und lernst einen kühlenden Atem.', [
    ['2.1', 'Wut in Zeitlupe', meta(['uhr', '20 Min'], ['gruppe', 'zu dritt'], ['raum', 'Szene'])],
    ['2.2', 'Meine Fernbedienung', meta(['uhr', '30 Min'], ['gruppe', 'zu dritt'])],
    ['2.3', 'Mythos oder Fakt?', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe'])],
    ['2.4', 'Der kühle Atem', meta(['uhr', '12 Min'], ['allein', 'allein'])],
  ], 'Wie bremse ich, bevor die Wut mich steuert?', 'k2-kopf'));

  s.push(seite(2, `${merk('zeitlupe')}
    ${ueb('2.1', 'Wut in Zeitlupe', meta(['uhr', '20 Min'], ['gruppe', 'zu dritt'], ['raum', 'Szene']))}
    ${aktion('raum', 'So geht es', ['Eine Person wird in Zeitlupe immer wütender: von 1 (ganz ruhig) bis 10 (explodiert), in 30 Sekunden, nur mit Gesicht und Körper. Ohne Worte, ohne Anfassen.', 'Die zweite Person ruft laut, welche Signale sie sieht: „Fäuste!“, „rotes Gesicht!“', 'Die dritte Person zeigt mit den Fingern, bei welcher Zahl die Wut gerade ist. Dann wird getauscht.'])}
    <div class="zwei" style="align-items:end">${sprecher(peep('k2-cool', 38), 'Stufe 1: alles ruhig.', 18)}${sprecher(peep('k2-zeitlupe', 42), 'Stufe 8: Fäuste, rotes Gesicht …', 20)}</div>
    ${teil('!', 'Welche Signale hast du gesehen? Kreuz an.')}
    ${tickliste(SIGNALE, 4)}
    ${teil('!', 'Bei welcher Zahl würdest du bei dir auf Stopp drücken? Kreis ein.')}
    <div class="zehn">${Array.from({ length: 10 }, (_, i) => `<span style="background:${['#0e8a73', '#0e8a73', '#3fa35e', '#8cb93d', '#e0b62c', '#e0a400', '#e07b0b', '#e05a2b', '#d4446c', '#b2203f'][i]}">${i + 1}</span>`).join('')}</div>
    <div class="satz"><b style="color:var(--k)">Mein erstes Warnsignal ist meistens:</b><span class="l"></span></div>
    ${wissen('Je früher du bremst, desto leichter geht es. Bei 3 oder 4 ist das noch einfach. Bei 9 ist der Kopf schon fast ausgeschaltet, dann hilft nur noch: raus aus der Situation. Dein erstes Warnsignal ist dein Stopp-Knopf.')}
    ${fall('Im Spiel foult dich jemand. Deine Wut ist bei 7. Wenn du kurz rausgehst, ist dein Team einer weniger.', 'Gehst du raus?', ['ja', 'nein', 'erst nach dem Spiel'])}
  `));

  s.push(seite(2, `${merk('fern')}
    ${ueb('2.2', 'Meine Fernbedienung', meta(['uhr', '30 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Stell dir vor, du hast eine Fernbedienung für deine Wut. Vier Tasten helfen dir, bevor es knallt.</p>
    <div class="fern">
      <div class="fernbedienung">${FERNBEDIENUNG.map(([e, t]) => `<span class="tk"><span class="e">${e}</span>${t}</span>`).join('')}<span class="tk leer">+ meine Taste</span></div>
      <div class="fern-text">${FERNBEDIENUNG.map(([e, t, b]) => `<div><span class="e">${e}</span><span><b>${t}</b><span class="t">${b}</span></span></div>`).join('')}<div><span class="e">✏️</span><span><b>Meine eigene Taste</b><span class="t">Erfinde eine fünfte Taste und schreib sie auf die Fernbedienung.</span></span></div></div>
    </div>
    ${aktion('karten', `Zu dritt üben ${mat(M.tasten)}`, ['Eine Person liest eine Auslöser-Karte vor. Die zweite spielt kurz, wie die Wut hochkommt.', 'Die dritte hält eine Tasten-Karte hoch: Pause, Leiser, Umschalten oder Raus.', 'Die zweite Person führt die Taste aus: Stopp sagen, atmen, anders denken oder kurz rausgehen.', 'Nach jeder Karte wechseln die Rollen.'])}
    ${ankreuzen('Meine Lieblingstaste:', ['Pause', 'Leiser', 'Umschalten', 'Raus'])}
    <div class="plan"><h3>🚪 Mein Raus-Plan für die Schule</h3>
      <div class="satz"><span>Hier darf ich kurz hingehen:</span><span class="l"></span></div>
      <div class="satz"><span>Das sage ich vorher:</span><span class="l"></span></div>
      <p class="klein">Den Ort macht ihr mit eurer Lehrerin oder eurem Lehrer aus. Zum Beispiel: „Ich brauche eine Minute.“</p></div>
  `));

  s.push(seite(2, `${merk('mythos')}
    ${ueb('2.3', 'Mythos oder Fakt?', meta(['uhr', '20 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    <p class="lead">Über Wut erzählt man sich vieles. Was stimmt? Eine Person liest einen Satz vor. Alle laufen auf die Seite <b>Mythos</b> (stimmt nicht) oder <b>Fakt</b> (stimmt). Kreuzt danach an. ${mat(M.mythos)}</p>
    <table class="drei-sp"><thead><tr><th></th><th></th><th style="color:#5a4fcf">🧚 Mythos</th><th style="color:#0e8a73">📏 Fakt</th></tr></thead><tbody>
      ${MYTHEN.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c" style="color:#5a4fcf"><i></i></td><td class="c" style="color:#0e8a73"><i></i></td></tr>`).join('')}
    </tbody></table>
    <div class="ankreuzen">${feld('Ich stand', 'von 8 Malen richtig.', 12)}</div>
    ${wissen('Viele glauben, man müsse Wut „rauslassen“, zum Beispiel an einem Kissen. Forscher haben aber gezeigt: Wer auf etwas einschlägt, bleibt eher wütend. Auch Joggen senkt die Wut meistens nicht, denn das Herz schlägt dabei weiter schnell. Am besten hilft, was den Körper <b>beruhigt</b>: langsam ausatmen, Muskeln lockern, kurz Abstand.')}
    ${teil('!', 'Zurück zu dir: Was hast du bisher gemacht, wenn du wütend warst? Kreuz an. Dann schau: Macht es den Körper ruhiger oder schneller?')}
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      <table class="drei-sp"><thead><tr><th></th><th></th><th style="color:#0e8a73">🫧 ruhiger</th><th style="color:#d4446c">🌪️ schneller</th></tr></thead><tbody>${['Tür knallen', 'laut Musik hören', 'im Zimmer sitzen und grübeln', 'zocken', 'mit jemandem ruhig reden', 'Tier streicheln'].map((t) => `<tr><td class="c" style="width:9mm;color:var(--k)"><i></i></td><td>${t}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}</tbody></table>
      ${peep('k2-kopf', 54)}
    </div>
  `));

  s.push(seite(2, `${merk('atem')}
    ${ueb('2.4', 'Der kühle Atem', meta(['uhr', '12 Min'], ['allein', 'allein']))}
    <p class="lead">Wut fühlt sich heiß an. Dieser Atem kühlt. Du kannst ihn überall machen, und niemand merkt es. Deine Lehrerin oder dein Lehrer leitet an.</p>
    <div class="zwei" style="grid-template-columns:1fr 44mm;align-items:center">
      ${aktion('herz', 'So geht es', ['Forme die Lippen zu einem kleinen O, wie bei einem Strohhalm.', 'Atme langsam durch den Mund ein. Die Luft strömt kühl herein.', 'Atme langsam durch die Nase aus, länger als du eingeatmet hast.', 'Sechsmal.'])}
      ${peep('k2-atmen', 56)}
    </div>
    <div class="minute"><div class="kopf"><span>Wie aufgedreht bin ich?</span><span>0 = ganz ruhig · 10 = sehr aufgedreht</span></div>
      ${skala('<b>vorher</b>')}${skala('<b>nachher</b>')}</div>
    ${teil('!', 'Wo könntest du den kühlen Atem brauchen? Kreuz zwei an.')}
    ${tickliste([['🏫', 'in der Klasse'], ['⚽', 'beim Sport'], ['🏠', 'zu Hause'], ['📱', 'bevor ich zurückschreibe'], ['🚌', 'im Bus'], ['🛏️', 'vor dem Einschlafen']], 3)}
    ${teil('!', 'Üben, wenn du ruhig bist. Dann klappt es auch, wenn du wütend bist. Kreuz jeden Tag an, an dem du es probiert hast.')}
    <div class="zehn">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((t) => `<span style="background:#fff;border:0.5mm solid var(--k);color:var(--k);width:13mm;height:13mm">${t}</span>`).join('')}</div>
    <div style="flex:1"></div>
    ${check(['Ich erkenne mein erstes Warnsignal.', 'Ich kenne meine Fernbedienung gegen Wut.', 'Ich weiß, was gegen Wut wirklich hilft.'])}
  `));

  // ---------------- Kapitel 3
  s.push(opener(3, 'Streit gehört zum Leben. Entscheidend ist, wie er endet: mit einem Gewinner und einem Verlierer, oder mit einer Lösung für beide. In diesem Kapitel streitet ihr um eine Orange, macht aus Vorwürfen Ich-Botschaften, übt die Streitschlichtung in fünf Schritten und entscheidet in echten Zwickmühlen: nachgeben oder standhalten?', [
    ['3.1', 'Das Orangen-Experiment', meta(['uhr', '25 Min'], ['paar', 'zu zweit'])],
    ['3.2', 'Ich-Botschaft statt Vorwurf', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['3.3', 'Streitschlichtung in fünf Schritten', meta(['uhr', '25 Min'], ['gruppe', 'zu dritt'])],
    ['3.4', 'Dilemma-Ecken: nachgeben oder standhalten?', meta(['uhr', '18 Min'], ['raum', 'Raum'])],
  ], 'Wie finden wir eine Lösung, mit der beide leben können?', 'k3-kopf'));

  // Fassung 7: Die Lösung steht erst auf der nächsten Seite. Runde 2 zeigt, ob die Frage „Wofür?“ hilft.
  s.push(seite(3, `${merk('orange')}
    ${ueb('3.1', 'Das Orangen-Experiment', meta(['uhr', '25 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Es gibt nur noch <b>eine</b> Orange, und ihr beide braucht sie unbedingt. Jeder bekommt eine geheime Rollenkarte. Ihr habt drei Minuten, um euch zu einigen. Zu dritt schaut eine Person zu und schreibt mit, welche Fragen gestellt werden. ${mat(M.orange)}</p>
    ${vorhersage('Wie geht es bei euch aus?', ['halb und halb', 'einer bekommt alles', 'keine Einigung', 'anders'])}
    <div class="rollen2">
      <div style="background:#fdf0d8">${peep('k3-a', 50)}<div><b style="color:#a35f00;font:700 16pt Bricolage">Person A</b><p>liest heimlich Rollenkarte A</p></div></div>
      <div style="background:#eceafc">${peep('k3-b', 50)}<div><b style="color:#3d33a8;font:700 16pt Bricolage">Person B</b><p>liest heimlich Rollenkarte B</p></div></div>
    </div>
    ${teil('!', 'Runde 1 ist vorbei. Wie habt ihr euch geeinigt? Kreuz an.')}
    ${tickliste(ORANGE_ERGEBNIS, 2)}
    <div class="minute"><div class="kopf"><span>Wie zufrieden bin ich mit dem Ergebnis?</span><span>0 = gar nicht · 10 = sehr</span></div>${skala('<b>ich</b>')}${skala('<b>die andere Person</b>')}</div>
    ${teil('?', 'Welche Fragen habt ihr einander gestellt? Schreibt die wichtigste auf.')}
    <div class="satz"><span class="l" style="height:11mm"></span></div>
    <div style="flex:1"></div>
    ${regel('Zeigt euch jetzt eure Rollenkarten. Was fällt euch auf? Blättert erst danach um.')}
  `));

  s.push(seite(3, `${merk('orange2')}
    ${teil('✓', 'Das steckt dahinter')}
    ${wissen('A braucht nur das Fruchtfleisch, B nur die Schale. Mit <b>einer</b> Frage bekommen beide alles: „Wofür brauchst du sie?“ Viele teilen halb und halb, und beide haben zu wenig.')}
    ${teil('!', 'Runde 2: ein neuer Streit, neue Rollenkarten. Ihr habt wieder drei Minuten.')}
    ${vorhersage('Diesmal sind wir …', ['zufriedener', 'gleich zufrieden', 'weniger zufrieden'])}
    <div class="minute"><div class="kopf"><span>Wie zufrieden bin ich mit Runde 2?</span><span>0 = gar nicht · 10 = sehr</span></div>${skala('<b>ich</b>')}${skala('<b>die andere Person</b>')}</div>
    <div class="ankreuzen">${feld('Unsere zwei Zahlen zusammen: Runde 1', '', 14)}${feld('Runde 2', '', 14)}</div>
    ${teil('!', 'Und im Alltag? Lies, was beide wirklich wollen. Erfinde eine Lösung, bei der beide bekommen, was sie brauchen.')}
    <div class="wofuer">${WOFUER.map(([e, f, g, l]) => `<div style="padding:2mm 0"><span><b>${e} ${esc(f)}</b><span class="klein">${esc(g)}</span></span><span class="l" style="min-height:11mm">${l ? esc(l) : ''}</span></div>`).join('')}</div>
    <div class="plan"><h3>🔎 Mein letzter Streit</h3>
      <div class="satz"><span>Ich wollte</span><span class="l"></span></div>
      <div class="satz"><span>Wofür? Eigentlich ging es mir um</span><span class="l"></span></div>
      <div class="satz"><span>Der anderen Person ging es vielleicht um</span><span class="l"></span></div>
      <p class="klein">${ic('schloss')} Nur für dich.</p></div>
  `));

  s.push(seite(3, `${merk('ich')}
    ${ueb('3.2', 'Ich-Botschaft statt Vorwurf', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Ein Vorwurf beginnt mit „Du …“ und macht den anderen zum Angeklagten. Eine Ich-Botschaft sagt, was <b>bei dir</b> los ist. Sie hat vier Stufen, genau wie dein Eisberg von Seite ${S('meineis')}. ${mat(M.ichtreppe, M.vorwurf)}</p>
    <div class="ichtreppe">${ICH_TREPPE.map(([e, t, b, h], i) => `<div style="background:${['#2f7fbf', '#0e8a73', '#e08a0b', '#d4446c'][i]};min-height:${30 + i * 8}mm"><span class="n">${i + 1} <span class="e">${e}</span></span><b>${t}</b><span class="bsp">${esc(b)}</span><small>${h}</small></div>`).join('')}</div>
    <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('raum')} Der Wirkungs-Test</p><p>Die Treppe liegt auf dem Boden. Eine Person sagt dir zuerst den Vorwurf, dann geht sie die Treppe hoch und sagt die Ich-Botschaft. Was löst jeder Satz bei dir aus? Kreuz an. Dann tauscht ihr.</p></div>
    ${vorhersage('Bei welchem Satz willst du eher zuhören?', ['Vorwurf', 'Ich-Botschaft', 'egal'])}
    <div class="wirkung">
      <div style="background:#fbe3ea;color:#b23157"><span class="lab">Vorwurf</span><span class="z">„Du nimmst immer meine Sachen!“</span>${ankreuzen('Ich will …', ['mich verteidigen', 'zuhören'])}</div>
      <div style="background:#dcf2ec;color:#0b6b59"><span class="lab">Ich-Botschaft</span><span class="z">„Du hast mein Kabel genommen. Ich ärgere mich, weil ich es brauche. Bitte frag mich vorher.“</span>${ankreuzen('Ich will …', ['mich verteidigen', 'zuhören'])}</div>
    </div>
    ${teil('!', 'Der Vorwurf-Übersetzer: Zieht eine Vorwurf-Karte und macht daraus zusammen eine Ich-Botschaft. Zwei schreibst du hier auf.')}
    <div class="uebers">${VORWUERFE.slice(0, 2).map((g) => `<div><span class="g">${esc(g)}</span><span class="pf">➜</span><span class="l" style="border-bottom:0"></span></div>`).join('')}</div>
    ${wissen('Ein Vorwurf greift an, also verteidigt sich der andere. Eine Ich-Botschaft erklärt, also kann der andere zuhören. Sie ist kein Zaubertrick, aber sie macht einen Streit oft eine Stufe kleiner.')}
  `));

  s.push(seite(3, `${merk('schlicht')}
    ${ueb('3.3', 'Streitschlichtung in fünf Schritten', meta(['uhr', '25 Min'], ['gruppe', 'zu dritt']))}
    <p class="lead">Ihr seid zu dritt: zwei Streitende und ein Schlichter. Der Schlichter ist neutral: Er hilft beiden, er entscheidet nicht. Bei vier oder fünf beobachten die anderen. ${mat(M.schlicht)}</p>
    <div class="schlicht">${SCHLICHT.map(([e, t, b], i) => `<div><span class="n">${i + 1}</span><span class="e">${e}</span><b>${t}</b><span>${esc(b)}</span></div>`).join('')}</div>
    <div class="zwei" style="align-items:end;grid-template-columns:1fr 1.1fr">
      ${sprecher(peep('k3-schlichter', 56), 'Okay, jetzt erzählst du. Danach bist du dran.', 20)}
      <div class="box voll"><p style="font-weight:700;color:var(--k)">${ic('karten')} So übt ihr</p><p>Zieht eine Fall-Karte. Die Streitenden spielen den Streit kurz an, dann führt der Schlichter durch die fünf Schritte. Danach wechseln die Rollen. Jeder ist einmal Schlichter.</p></div>
    </div>
    <div class="box" style="flex:none"><p style="font-weight:700;color:var(--k)">🗒️ Spickzettel für Schlichter</p>${SCHLICHT_SAETZE.map((t, i) => `<p style="font-size:10pt"><b style="color:var(--k)">${i + 1}</b> ${esc(t)}</p>`).join('')}</div>
    ${teil('!', 'Als Schlichter habe ich … Kreuz an, was geklappt hat.')}
    ${tickliste(SCHLICHTER_TAT, 3)}
    ${wissen('Bei Schritt 3 helfen die Ich-Botschaften von Seite ' + S('ich') + '. So hört der andere zu, statt sich zu verteidigen.')}
  `));

  s.push(seite(3, `${merk('dilemma')}
    ${ueb('3.4', 'Dilemma-Ecken: nachgeben oder standhalten?', meta(['uhr', '18 Min'], ['raum', 'Raum'], ['gruppe', 'Gruppe']))}
    ${aktion('raum', `So geht es ${mat(M.ecken)}`, ['Lest eine Situation. In jeder Ecke hängt ein Buchstabe: A, B, C oder D (eigene Idee).', 'Erst still entscheiden. Dann geht jeder in seine Ecke und sagt einen Satz: Warum stehe ich hier?', 'Eure Lehrerin oder euer Lehrer stellt eine <b>Wechsel-Frage</b>. Wer jetzt anders denkt, wechselt die Ecke.'])}
    <div class="dilemmas">${DILEMMAS.map((d, i) => `<div class="dil"><div class="dil-t"><span class="n">${i + 1}</span><span><b class="kurz">${esc(d.kurz)}.</b> ${esc(d.t)}</span></div>
      <div class="dil-o">${d.o.map((o, j2) => `<span><i></i><b>${'ABCD'[j2]}</b> ${esc(o)}</span>`).join('')}</div>
      <div class="dil-u"><span class="lab">Mir war wichtiger:</span>${d.w.map(([e, w]) => `<span class="wchip"><span class="e">${e}</span>${esc(w)}</span>`).join('<span class="oder">oder</span>')}<span class="sp"></span><span class="wf"><span class="lab">Wechsel-Frage:</span><span class="kr"><i></i> Ich bleibe.</span><span class="kr"><i></i> Ich wechsle.</span></span></div></div>`).join('')}</div>
    ${ankreuzen('Bei Streit mache ich meistens das:', ['standhalten', 'nachgeben', 'weggehen', 'verhandeln'])}
    <div style="flex:1"></div>
    ${check(['Ich frage nach dem Grund hinter einer Forderung.', 'Ich kann aus einem Vorwurf eine Ich-Botschaft machen.', 'Ich kenne die fünf Schritte der Streitschlichtung.'])}
  `));

  // ---------------- Kapitel 4
  s.push(opener(4, 'Nach einem Streit ist nicht automatisch alles wieder gut. Ein echtes „Es tut mir leid“ und etwas wiedergutmachen helfen, dass man sich wieder vertraut. In diesem Kapitel steigst du die Konflikt-Treppe hinauf und wieder hinunter, lernst echte, halbe und falsche Entschuldigungen zu unterscheiden und machst zum Schluss deinen Wut-Plan.', [
    ['4.1', 'Die Konflikt-Treppe', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum'])],
    ['4.2', 'Echt, halb oder falsch entschuldigt?', meta(['uhr', '25 Min'], ['paar', 'zu zweit'])],
    ['4.3', 'Reicht das?', meta(['uhr', '15 Min'], ['gruppe', 'Gruppe'])],
    ['4.4', 'Mein Wut-Plan', meta(['uhr', '25 Min'], ['allein', 'allein'])],
  ], 'Wie wird es nach einem Streit wieder gut?', 'k4-kopf'));

  s.push(seite(4, `${merk('treppe')}
    ${ueb('4.1', 'Die Konflikt-Treppe', meta(['uhr', '25 Min'], ['gruppe', 'Gruppe'], ['raum', 'Raum']))}
    <p class="lead">Ein Streit kann Stufe für Stufe schlimmer werden, wie auf einer Treppe. Die Treppe liegt auf dem Boden. Wer eine Treppen-Karte zieht, liest sie vor und stellt sich auf die Stufe, die passt. Die anderen sagen, ob sie zustimmen. ${mat(M.treppe, M.treppenkarten)}</p>
    <div class="treppe5">${TREPPE.map(([n, t, w], i) => `<div style="background:${TREPPEN_FARBEN[i]};min-height:${30 + i * 8}mm"><span class="n">${n}</span><b>${t}</b><small>↓ ${w}</small></div>`).join('')}</div>
    <table class="stufen">${TREPPE_KARTEN.map(([t]) => `<tr><td>${esc(t)}</td><td class="z">Stufe${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</td></tr>`).join('')}</table>
    ${aktion('raum', 'Und wieder runter', 'Bleib auf deiner Stufe stehen. Was bringt euch eine Stufe nach unten? Unter jeder Stufe steht ein Weg. Wer einen findet, darf eine Stufe runtersteigen.')}
    <div class="satz"><b style="color:var(--k)">Ab Stufe</b><span class="l" style="flex:0 0 14mm"></span><b style="color:var(--k)">hole ich Hilfe bei:</b><span class="l"></span></div>
    ${wissen('Je höher die Stufe, desto schwerer kommt man wieder herunter. Auf Stufe 1 und 2 könnt ihr es oft allein klären. Ab Stufe 3 hilft ein Schlichter. Ab Stufe 4 braucht ihr eine erwachsene Person.')}
  `));

  s.push(seite(4, `${merk('sorry')}
    ${ueb('4.2', 'Echt, halb oder falsch entschuldigt?', meta(['uhr', '25 Min'], ['paar', 'zu zweit']))}
    <p class="lead">Nicht jedes „Sorry“ ist eine Entschuldigung. Eine echte Entschuldigung hat vier Teile. Lies sie zuerst.</p>
    <div class="ent4">${ENT_TEILE.map(([e, t, b]) => `<div><span class="e">${e}</span><b>${t}</b><span>${esc(b)}</span></div>`).join('')}</div>
    ${teil('!', 'Kreuzt zu zweit an. Halb heißt: Es fehlt ein wichtiger Teil. Welcher?')}
    <table class="drei-sp"><thead><tr><th></th><th></th><th style="color:#0e8a73">💛 echt</th><th style="color:#a35f00">🌗 halb</th><th style="color:#d4446c">🙄 falsch</th></tr></thead><tbody>
      ${ENTSCHULDIGUNGEN.map(([t], i) => `<tr><td class="n">${i + 1}</td><td>${esc(t)}</td><td class="c" style="color:#0e8a73"><i></i></td><td class="c" style="color:#a35f00"><i></i></td><td class="c" style="color:#d4446c"><i></i></td></tr>`).join('')}
    </tbody></table>
    ${aktion('paar', 'Zu zweit üben', 'Nehmt eine Treppen-Karte. Einer entschuldigt sich mit allen vier Teilen, der andere zählt mit den Fingern: Welche Teile waren dabei? Dann tauscht ihr.')}
    <div class="zwei" style="align-items:end">${sprecher(peep('k4-sorry', 38), 'Es tut mir leid, dass ich dich ausgelacht habe.', 18)}${sprecher(peep('k4-ok', 38), 'Danke. Gib mir noch ein bisschen Zeit.', 18)}</div>
  `));

  s.push(seite(4, `${merk('reicht')}
    ${ueb('4.3', 'Reicht das?', meta(['uhr', '15 Min'], ['allein', 'allein'], ['gruppe', 'Gruppe']))}
    <p class="lead">Etwas wiedergutmachen kann man auf viele Arten. Aber wann ist es wirklich wieder gut? Kreis zuerst allein eine Zahl ein. Dann vergleicht ihr: Wer hat die höchste, wer die niedrigste? Warum?</p>
    <div class="reicht">${REICHT.map((x) => `<div><p>${esc(x.t)}</p>${skala('Wie viel ist wieder gut?')}<div class="satz"><span>Es fehlt noch:</span><span class="l"></span></div></div>`).join('')}</div>
    <p class="klein">0 = nichts ist gut · 10 = alles ist wieder gut. Es gibt keine richtige Zahl.</p>
    <div class="plan"><h3>${ic('schloss')} Und bei mir?</h3><p>Gibt es etwas, das du noch gutmachen willst? Denk still daran. Was wäre dein erster Schritt? Kreuz an.</p>${tickliste(GUTMACHEN, 2)}</div>
    ${wissen('Wiedergutmachen ist keine Strafe. Es heißt: Ich kümmere mich um das, was ich angerichtet habe. Ob und wann die andere Person verzeiht, entscheidet sie selbst.')}
  `));

  s.push(seite(4, `${merk('plan')}
    ${ueb('4.4', 'Mein Wut-Plan', meta(['uhr', '25 Min'], ['allein', 'allein']))}
    <p class="lead">Zum Schluss baust du aus diesem Heft deinen eigenen Wut-Plan. Blättere zurück, die Seitenzahlen helfen dir. Den Plan bekommst du auch als kleine Karte. ${mat(M.plan)}</p>
    <div class="wutplan">
      <div class="wp-kopf"><span>🧭 Mein Wut-Plan</span><span>Kompass #06</span></div>
      <div class="wp-teil"><span class="wp-h"><span class="n">1</span>Mein rotester Knopf <small>Seite ${S('pult')}</small></span><div class="wp-l"></div></div>
      <div class="wp-teil"><span class="wp-h"><span class="n">2</span>Darunter steckt oft <small>Seite ${S('meineis')}</small></span><div class="wp-l"></div></div>
      <div class="wp-teil"><span class="wp-h"><span class="n">3</span>Mein erstes Warnsignal <small>Seite ${S('zeitlupe')}</small></span><div class="wp-l"></div></div>
      <div class="wp-teil"><span class="wp-h"><span class="n">4</span>Dann drücke ich <small>Seite ${S('fern')}</small></span>${ankreuzen('', ['⏸️ Pause', '🔉 Leiser', '🔄 Umschalten', '🚪 Raus', '🌬️ kühler Atem'])}</div>
      <div class="wp-teil"><span class="wp-h"><span class="n">5</span>Meine Ich-Botschaft beginnt so <small>Seite ${S('ich')}</small></span><div class="wp-l"></div></div>
      <div class="wp-teil"><span class="wp-h"><span class="n">6</span>Ab Stufe … hole ich Hilfe bei <small>Seite ${S('treppe')}</small></span><div class="wp-l"></div></div>
    </div>
    ${regel('Dein Plan ist nur für dich. Wenn ein Ärger zu schwer ist, um ihn allein zu tragen, sprich mit jemandem darüber: Lehrerin, Lehrer, SePAS, Familie.')}
    <div style="flex:1"></div>
    ${check(['Ich erkenne, auf welcher Stufe ein Streit steht.', 'Ich kann mich echt entschuldigen.', 'Ich habe einen Wut-Plan, der zu mir passt.'])}
  `));

  s.push(seite(4, `${merk('fall')}
    ${ueb('Extra', 'Ein Fall für alle', meta(['uhr', '30 Min'], ['gruppe', 'Gruppe']))}
    <p class="lead">Jeder von euch hat ein Werkzeug, das er schon gut kann. Diesen Fall löst ihr nur zusammen. Teilt die vier Fragen auf. Danach stellt jeder seine Antwort vor. ${mat(M.werkzeuge)}</p>
    <div class="fall"><h3>📱 Das Bild in der Gruppe</h3>${FALL.t.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
    <div class="werk4">${WERKZEUGE.map(([n, e, t, x], i) => `<div style="${kv(n)}"><span class="wt">${e} ${t}</span><small>${esc(x)}</small><b class="fr">${esc(FALL.f[i])}</b><span class="l"></span><span class="l"></span><span class="l"></span></div>`).join('')}</div>
    <div class="dil"><div class="dil-u"><span class="lab">Nach der Wechsel-Frage:</span><span class="kr"><i></i> Unsere Lösung bleibt.</span><span class="kr"><i></i> Wir ändern sie.</span></div></div>
    ${ankreuzen('Am weitesten gebracht hat uns:', WERKZEUGE.map(([, e, t]) => e + ' ' + t))}
  `));
  return s.join('\n');
}


// ---------------------------------------------------------------- Material: jede Vorlage auf einer eigenen Seite
const MAT_CSS = `
.matte-gross { flex: 1; display: flex; justify-content: center; align-items: center; min-height: 0; }
.schild2 { flex: 1; display: flex; flex-direction: column; }
.schild2 > div { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4mm; text-align: center; border-bottom: 0.4mm dashed #8f9a94; padding: 6mm; }
.schild2 > div:last-child { border-bottom: 0; }
.schild2 .e { font-family: 'Noto Color Emoji'; font-size: 60pt; line-height: 1; }
.schild2 h1 { font-size: 40pt; }
.schild2 .sn { width: 34mm; height: 34mm; border-radius: 50%; color: #fff; display: grid; place-items: center; font: 700 60pt/1 'Bricolage'; }
.schild2 p { font-size: 15pt; max-width: 165mm; }
.orange2 { flex: 1; display: grid; grid-template-rows: 1fr 1fr; gap: 6mm; }
.orange2 > div { border: 0.6mm dashed #f6d39a; border-radius: 6mm; padding: 10mm; display: grid; align-content: center; gap: 4mm; }
.orange2 .e { font-family: 'Noto Color Emoji'; font-size: 52pt; }
.orange2 b { font: 700 32pt 'Bricolage'; color: #a35f00; }
.orange2 p { font-size: 18pt; line-height: 1.4; }
.tk-raster { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); border-top: 0.3mm dashed #8f9a94; border-left: 0.3mm dashed #8f9a94; }
.tk-raster > div { border-right: 0.3mm dashed #8f9a94; border-bottom: 0.3mm dashed #8f9a94; padding: 4mm 5mm; display: flex; flex-direction: column; gap: 1.4mm; justify-content: center; }
.tk-raster h2 { font-size: 13pt; color: var(--k); }
.tk-raster .z { display: flex; align-items: flex-end; gap: 1.5mm; font-size: 8.8pt; white-space: nowrap; } .tk-raster .z .l { flex: 1; border-bottom: 0.35mm solid var(--linie); height: 6.5mm; }
.tk-raster .leise { font-size: 7.5pt; color: var(--leise); }
`;

function material() {
  const b = [];
  const k = (key) => [MI[key].kap, MI[key].code, MI[key].titel, minfo(key)];
  const vi = ['#3d33a8', '#eceafc'], gr = ['#0b6b59', '#dcf2ec'], or = ['#a35f00', '#fdf0d8'], ro = ['#b23157', '#fbe3ea'], bl = ['#1f5f86', '#e3f1f8'];
  // M1 Eisberg-Matte
  b.push(mseite(...k('matte'), `<div class="matte-gross"><div style="width:186mm;height:236mm;display:flex;flex-direction:column;gap:4mm"><div style="flex:1">${eisbergSvg(true).replace('viewBox="0 0 184 236"', 'viewBox="0 0 184 236" preserveAspectRatio="none"')}</div><p style="font-size:10pt;color:var(--leise);text-align:center">Oben die Wut-Fall-Karte, im Wasser die Gefühlskarte, ganz unten die Bedürfniskarte.</p></div></div>`));
  // M2 Wut-Fälle, M3 Gefühle, M4 Bedürfnisse
  b.push(mraster(...k('faelle'), [...EISBERG_FAELLE.map((w) => karte('Wut-Fall', ro[0], ro[1], 'Spitze', { e: '😠', w }, 'text')), ...Array(6).fill(leerkarte('Wut-Fall', ro[0], ro[1], 'eigener Fall'))]));
  b.push(mraster(...k('gefuehle'), [...UNTER.map(([e, w]) => karte('Gefühl', bl[0], bl[1], 'unter der Wut', { e, w })), ...Array(3).fill(leerkarte('Gefühl', bl[0], bl[1], 'eigenes Gefühl'))]));
  b.push(mraster(...k('beduerfnisse'), [...BRAUCHE.map(([e, w]) => karte('Bedürfnis', gr[0], gr[1], 'ganz unten', { e, w })), ...Array(3).fill(leerkarte('Bedürfnis', gr[0], gr[1], 'eigenes Bedürfnis'))]));
  // M5 Tasten und Auslöser
  b.push(mraster(...k('tasten'), [...FERNBEDIENUNG.map(([e, w, s2]) => karte('Taste', gr[0], gr[1], 'Fernbedienung', { e, w, s: s2 })), ...AUSLOESER.map((w) => karte('Auslöser', ro[0], ro[1], 'Übung 2.2', { e: '🔥', w }, 'text')), leerkarte('Auslöser', ro[0], ro[1], 'eigener Auslöser'), leerkarte('Auslöser', ro[0], ro[1], 'eigener Auslöser')]));
  // M6 Mythos / Fakt
  b.push(mseite(...k('mythos'), `<div class="schild2"><div style="background:#eceafc"><span class="e">🧚</span><h1 style="color:#3d33a8">Mythos</h1><p>Das erzählt man sich. Es stimmt aber nicht.</p></div><div style="background:#dcf2ec"><span class="e">📏</span><h1 style="color:#0b6b59">Fakt</h1><p>Das stimmt. Forscher haben es geprüft.</p></div></div>`));
  // M7 Orange
  [[ORANGE_ROLLEN, '🍊'], [RAUM_ROLLEN, '🎵']].forEach(([L, z], i) => b.push(mseite(MI.orange.kap, MI.orange.code, `${MI.orange.titel} · Blatt ${i + 1}/2`, minfo('orange'), `<div class="orange2">${L.map(([e, t, b2]) => `<div><span class="e">${e} ${z}</span><b>${t}</b><p>${esc(b2)}</p></div>`).join('')}</div>`)));
  // M8 Ich-Satz-Treppe (zwei Stufen pro Seite)
  const stufe = ([e, t, bsp, h], i) => `<div style="background:${['#e3f1f8', '#dcf2ec', '#fdf0d8', '#fbe3ea'][i]}"><span class="sn" style="background:${['#2f7fbf', '#0e8a73', '#e08a0b', '#d4446c'][i]}">${i + 1}</span><span class="e" style="font-size:40pt">${e}</span><h1 style="font-size:32pt">${t}</h1><p>${esc(bsp)}</p></div>`;
  b.push(mseite(MI.ichtreppe.kap, MI.ichtreppe.code, MI.ichtreppe.titel + ' 1/2', minfo('ichtreppe'), `<div class="schild2">${stufe(ICH_TREPPE[0], 0)}${stufe(ICH_TREPPE[1], 1)}</div>`));
  b.push(mseite(MI.ichtreppe.kap, MI.ichtreppe.code, MI.ichtreppe.titel + ' 2/2', minfo('ichtreppe'), `<div class="schild2">${stufe(ICH_TREPPE[2], 2)}${stufe(ICH_TREPPE[3], 3)}</div>`));
  // M9 Vorwurf-Karten
  b.push(mraster(...k('vorwurf'), [...VORWUERFE.map((w) => karte('Vorwurf', ro[0], ro[1], 'übersetzen', { e: '👉', w }, 'text')), ...VORWUERFE.map((w) => karte('Vorwurf', ro[0], ro[1], 'übersetzen', { e: '👉', w }, 'text'))]));
  // M10 Streitschlichtung
  b.push(mraster(...k('schlicht'), [...STREIT_FAELLE.map((w) => karte('Streit', or[0], or[1], 'Übung 3.3', { e: '⚡', w }, 'text')), ...[['🙋', 'Streitende Person A'], ['🙋', 'Streitende Person B'], ['⚖️', 'Schlichter'], ['👀', 'Beobachter']].map(([e, w]) => karte('Rolle', or[0], or[1], 'Übung 3.3', { e, w })), leerkarte('Streit', or[0], or[1], 'eigener Fall'), leerkarte('Streit', or[0], or[1], 'eigener Fall')]));
  // M11 Dilemma-Ecken A–D (zwei pro Seite)
  const ecke = (x) => `<div style="background:#fdf0d8"><h1 style="font-size:150pt;line-height:1;color:#a35f00">${x}</h1><p>${x === 'D' ? 'Ich habe eine andere Idee.' : 'Ecke ' + x}</p></div>`;
  [['A', 'B'], ['C', 'D']].forEach((l, i) => b.push(mseite(MI.ecken.kap, MI.ecken.code, `${MI.ecken.titel} ${i + 1}/2`, minfo('ecken'), `<div class="schild2">${l.map(ecke).join('')}</div>`)));
  // M12 Konflikt-Treppe (Stufen 1–5, zwei pro Seite)
  const kstufe = ([n, t, w], i) => `<div style="background:#fff"><span class="sn" style="background:${TREPPEN_FARBEN[i]}">${n}</span><h1 style="font-size:30pt;color:${TREPPEN_FARBEN[i]}">${t}</h1><p>↓ ${w}</p></div>`;
  [[0, 2], [2, 4], [4, 5]].forEach(([a, z], i) => b.push(mseite(MI.treppe.kap, MI.treppe.code, `${MI.treppe.titel} ${i + 1}/3`, minfo('treppe'), `<div class="schild2">${TREPPE.slice(a, z).map((x, j) => kstufe(x, a + j)).join('')}${z - a === 1 ? '<div></div>' : ''}</div>`)));
  // M13 Treppen-Karten
  b.push(mraster(...k('treppenkarten'), [...TREPPE_KARTEN.map(([w]) => karte('Treppe', ro[0], ro[1], 'Welche Stufe?', { w }, 'text')), ...Array(4).fill(leerkarte('Treppe', ro[0], ro[1], 'eigene Situation'))]));
  // M14 Wut-Plan-Karten (6 pro Seite)
  const pk = `<div><h2>🧭 Mein Wut-Plan</h2>${['Mein rotester Knopf:', 'Darunter steckt oft:', 'Mein erstes Warnsignal:', 'Dann drücke ich:', 'Meine Ich-Botschaft:', 'Hilfe hole ich bei:'].map((t) => `<span class="z"><span>${t}</span><span class="l"></span></span>`).join('')}<span class="leise">Kompass #06 · Ärger</span></div>`;
  b.push(mseite(...k('plan'), `<div class="tk-raster">${pk.repeat(6)}</div>`));
  // M15 Werkzeug-Karten für „Ein Fall für alle“
  b.push(mseite(...k('werkzeuge'), `<div class="orange2" style="grid-template-columns:1fr 1fr">${WERKZEUGE.map(([n, e, t, x]) => `<div style="${kv(n)};border-color:var(--k)"><span class="e">${e}</span><b style="font-size:21pt;color:var(--k)">${t}</b><p style="font-size:14pt">${esc(x)}</p></div>`).join('')}</div>`));
  return b.join('\n');
}


// ---------------------------------------------------------------- Kleines Lehrerheft
const { lseite, lband } = lehrerRahmen({ nr: '06', thema: 'Ärger', KAP, kopfText: 'Lehrerheft' });
const LH_CSS = `
.l-kap { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; flex: none; }
.l-kap > div { border-radius: 3mm; padding: 2.4mm 3.4mm; background: var(--kz); font-size: 9pt; }
.l-kap b { font: 700 11pt 'Bricolage'; color: var(--k); display: block; margin-bottom: .6mm; }
.l-druck2 { columns: 2; column-gap: 6mm; font-size: 8.4pt; } .l-druck2 > div { break-inside: avoid; padding: .6mm 0; border-bottom: 0.25mm solid var(--linie); } .l-druck2 span { color: var(--leise); }
.l-loes i { color: var(--k); }
`;
const mc = (key) => mcode(M[key]);
function lehrerheft() {
  const p = [];
  p.push(lseite(null, `
    <div class="l-deckel"><span class="kicker">Kompass · Heft #06 · Lehrerheft · Fassung 7</span><h1>Ärger · vier Doppelstunden</h1>
      <p>Vier Kapitel, je 100 Minuten. Gebaut für Gruppen von 3 bis 5 Jugendlichen, geht auch mit bis zu 12. Die Jugendlichen erkennen ihre Auslöser und was unter ihrer Wut steckt, messen, was Ärger größer oder kleiner macht, üben, früh zu bremsen, lösen Konflikte mit Ich-Botschaften und Schlichtung und lernen, sich echt zu entschuldigen. Der Wut-Eisberg baut auf dem Eisberg aus Heft #01 auf. Alles, was Sie drucken, steht im Material-Heft (M1, M2 …).</p></div>
    <div class="l-kap">
      <div style="${kv(1)}"><b>1 · Wut verstehen</b>Schaltpult · Wut-Eisberg mit Matte und Karten · Mein Wut-Eisberg · Die Wut-Minute mit Glas · Gefühl okay, Tat zählt</div>
      <div style="${kv(2)}"><b>2 · Stopp, bevor es knallt</b>Wut in Zeitlupe und erstes Warnsignal · Fernbedienung und Raus-Plan · Mythos oder Fakt? · Der kühle Atem</div>
      <div style="${kv(3)}"><b>3 · Streit lösen</b>Orangen-Experiment in zwei Runden · Ich-Botschaft statt Vorwurf · Streitschlichtung in fünf Schritten · Dilemma-Ecken mit Wechsel-Frage</div>
      <div style="${kv(4)}"><b>4 · Wieder gut machen</b>Konflikt-Treppe hinauf und hinunter · Echt, halb oder falsch entschuldigt? · Reicht das? · Mein Wut-Plan · Extra: Ein Fall für alle</div>
    </div>
    <div class="l-box weiss"><h3>Drucken (für eine Gruppe von 4 bis 5)</h3>
      <div class="l-druck2">${MATERIAL.map(([key, titel, ub, , , info]) => `<div>${mc(key)} <b>${titel}</b> <span>· ${ub} · ${info.split(' · ')[0]}</span></div>`).join('')}</div></div>
    <div class="l-zwei">
      ${lbox('Damit sich alle trauen', ['Manche Jugendliche erleben Wut und Gewalt zu Hause. Niemand muss eigene Streits erzählen; gearbeitet wird mit Karten.', 'Eigener Eisberg, Wut-Minute und Wut-Plan bleiben im Heft.', 'Wer von Gewalt berichtet oder sehr starke Wut zeigt: nach der Stunde allein ansprechen, den SePAS einbeziehen.'], 'warn')}
      ${lbox('Kleine Gruppe (3 Personen)', ['Zeitlupe, Fernbedienung und Schlichtung sind für drei gebaut.', 'Eisberg, Mythos oder Fakt, Dilemma-Ecken und Treppe: Sie spielen mit.', 'Orange: ein Paar verhandelt, die dritte Person beobachtet; oder Sie verhandeln mit.'])}
    </div>`));

  p.push(lseite(1, `${lband(1, `Doppelstunde · 100 Min<br>Heft S. 2–${S('okay')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen kennen ihre Auslöser, verstehen Wut als Spitze eines Eisbergs aus Gefühlen und Bedürfnissen, messen an sich selbst, dass Grübeln Ärger verstärkt und Abstand ihn senkt, und trennen Gefühl und Verhalten.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Rote, gelbe und grüne Stifte', 'Wut-Glas: Glas mit Deckel, Wasser, ein Löffel Glitzer, ein Schuss Spülmittel; vorher testen, wie lange es braucht', 'Uhr mit Sekunden; Text „Die Wut-Minute“ (Lehrerheft S. 7)'])}${lbox('Drucken', [`${mc('matte')} Eisberg-Matte A3 pro Gruppe`, `${mc('faelle')} Wut-Fälle · ${mc('gefuehle')} Gefühle · ${mc('beduerfnisse')} Bedürfnisse`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite vorlesen.`, 'S. 2'],
      ['3–15', `<b>1.1 Schaltpult.</b> Allein ausmalen, wer will, vergleicht. ${lsag('Wer deine Knöpfe kennt, kann dich steuern. Wer sie selbst kennt, lässt sich nicht so leicht steuern.')}`, `S. ${S('pult')}`],
      ['15–45', `<b>1.2 Wut-Eisberg.</b> Kurz an den Eisberg aus #01 erinnern, dann das Beispiel Noah. Gruppe legt 3–4 Fälle auf die Matte, Sie legen beim ersten mit. Danach still der eigene Eisberg.`, `S. ${S('eisberg')}–${S('meineis')}`],
      ['45–70', `<b>1.3 Wut-Minute.</b> Vorhersage, dann den Text langsam vorlesen: Einschätzen, eine Minute Ärger-Film, einschätzen, Glas schütteln, eine Minute Glas und Ausatmen, einschätzen. Dann Alltag ankreuzen. ${lsag('Bei wem ist die Zahl nach dem Film gestiegen? Und nach dem Glas gesunken?')}`, `S. ${S('minute')}`],
      ['70–90', `<b>1.4 Gefühl okay, Tat zählt.</b> Paare kreuzen an, dann die „kommt drauf an“-Fälle mit den zwei Prüffragen besprechen.`, `S. ${S('okay')}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('okay')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Beim Eisberg nur zwei Fälle. Den eigenen Eisberg zu Hause.')}${lbox('Darauf achten', 'Bei der Wut-Minute ausdrücklich einen <b>kleinen</b> Ärger wählen lassen. Niemand erzählt ihn. Wer nicht will, schaut nur auf das Glas. Ist die Gruppe unruhig, das Glas an den Anfang ziehen.', 'warn')}</div>
    ${lbox('Lösungshinweise', `<p class="l-loes"><b>Gefühl okay, Tat zählt:</b> okay ${OKAY.map(([, l], i) => (l === 'O' ? i + 1 : null)).filter(Boolean).join(', ')} · kommt drauf an ${OKAY.map(([, l], i) => (l === 'D' ? i + 1 : null)).filter(Boolean).join(', ')} · nicht okay ${OKAY.map(([, l], i) => (l === 'N' ? i + 1 : null)).filter(Boolean).join(', ')}. Bei „kommt drauf an“ zählt die Begründung mit den Prüffragen.</p><p class="l-loes"><b>Wut-Minute:</b> Meist steigt die Zahl nach dem Ärger-Film um 1 bis 3 und sinkt nach dem Glas unter den Startwert. Bei manchen ändert sich wenig; auch das ist ein Ergebnis.</p>`, 'leise')}`));

  p.push(lseite(2, `${lband(2, `Doppelstunde · 100 Min<br>Heft S. ${S('zeitlupe') - 1}–${S('atem')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erkennen körperliche Frühwarnzeichen und ihr eigenes erstes Signal, üben vier Bremsstrategien, machen einen Raus-Plan, prüfen verbreitete Annahmen über Wut und lernen eine kühlende Atemübung.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Absprache: Wohin darf jemand kurz gehen, wenn er „Raus“ drückt? Wie sagt er Bescheid?', 'Zwei Raumseiten für Mythos und Fakt', 'Text „Der kühle Atem“ (Lehrerheft S. 8)'])}${lbox('Drucken', [`${mc('tasten')} Tasten- und Auslöser-Karten`, `${mc('mythos')} Schilder Mythos und Fakt`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('zeitlupe') - 1}`],
      ['3–23', `<b>2.1 Wut in Zeitlupe.</b> Sie zeigen es einmal vor. Dann zu dritt, jeder einmal. Ankreuzen, Stopp-Zahl, erstes Warnsignal.`, `S. ${S('zeitlupe')}`],
      ['23–53', `<b>2.2 Fernbedienung.</b> Vier Tasten mit kleinen Beispielen erklären. Zu dritt mit den Karten (15 Min). Dann eigene Taste und Raus-Plan mit der vereinbarten Regel. ${lsag('Raus ist keine Feigheit. Raus ist klug.')}`, `S. ${S('fern')}`],
      ['53–73', `<b>2.3 Mythos oder Fakt?</b> Reihum vorlesen, Seiten wählen, auflösen (Mythos 1, 2, 7, 8; Fakt 3, 4, 5, 6), ankreuzen.`, `S. ${S('mythos')}`],
      ['73–90', `<b>2.4 Der kühle Atem.</b> Vorher einschätzen, Text langsam vorlesen, nachher einschätzen. Zwei Orte ankreuzen.`, `S. ${S('atem')}`],
      ['90–100', `<b>Kapitel-Check.</b>`, `S. ${S('atem')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Mythos oder Fakt mit fünf Sätzen. Den kühlen Atem als Einstieg der nächsten Stunde nutzen.')}${lbox('Darauf achten', 'Bei der Zeitlupe kein Körperkontakt, Abstand halten. Auslöser-Karte 4 (Witz über die Mutter) kann heftig wirken: vorher sagen, dass man sie zurücklegen darf.', 'warn')}</div>`));

  p.push(lseite(3, `${lband(3, `Doppelstunde · 100 Min<br>Heft S. ${S('orange') - 1}–${S('dilemma')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erleben, dass Fragen nach dem Grund bessere Lösungen bringt, formulieren aus Vorwürfen Ich-Botschaften (Gefühl und Bedürfnis aus dem Eisberg), üben eine Streitschlichtung und wägen ab, wann Nachgeben, Standhalten oder Weggehen passt.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Platz für die Ich-Satz-Treppe auf dem Boden', 'Vier Ecken für die Schilder A–D'])}${lbox('Drucken', [`${mc('orange')} Rollenkarten Orange · ${mc('ichtreppe')} Ich-Satz-Treppe · ${mc('vorwurf')} Vorwürfe`, `${mc('schlicht')} Fall- und Rollenkarten · ${mc('ecken')} Schilder A–D`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('orange') - 1}`],
      ['3–28', `<b>3.1 Orangen-Experiment.</b> Runde 1 mit verdeckten Rollen, drei Minuten. Zufriedenheit einkreisen, Karten zeigen, erst dann umblättern. Runde 2 mit dem Musikraum. ${lsag('Was habt ihr in Runde 2 anders gemacht?')}`, `S. ${S('orange')}–${S('orange2')}`],
      ['28–50', `<b>3.2 Ich-Botschaft.</b> Treppe auslegen, Sie gehen sie mit dem Kabel-Beispiel vor. Wirkungs-Test zu zweit oder mit Ihnen. Dann Vorwurf-Karten gemeinsam übersetzen, zwei ins Heft.`, `S. ${S('ich')}`],
      ['50–75', `<b>3.3 Streitschlichtung.</b> Sie spielen die fünf Schritte einmal mit zwei Jugendlichen vor. Dann zu dritt, jeder einmal Schlichter.`, `S. ${S('schlicht')}`],
      ['75–93', `<b>3.4 Dilemma-Ecken.</b> Zwei bis drei Dilemmas. Wenn jede Ecke einen Satz gesagt hat, lesen Sie die Wechsel-Frage vor (unten). ${lsag('Was verlierst du bei deiner Wahl?')}`, `S. ${S('dilemma')}`],
      ['93–100', `<b>Kapitel-Check.</b>`, `S. ${S('dilemma')}`],
    ])}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Schlichtung mit zwei Runden, zwei Dilemmas. Den Alltag auf der zweiten Orangen-Seite zu Hause.')}${lbox('Darauf achten', 'Für die Schlichtung Fälle von den Karten nehmen, keine echten Streits aus der Gruppe. Echte Konflikte gehören zu Ihnen oder zu ausgebildeten Streitschlichtern.', 'warn')}</div>
    ${lbox('Wechsel-Fragen (nur Sie lesen sie vor)', `<ol class="l-liste wechsel">${DILEMMAS.map((d) => `<li><b>${esc(d.kurz)}:</b> <i>${esc(d.wechsel)}</i></li>`).join('')}</ol><p><b>Weitere Dilemmas:</b> ${DILEMMAS_EXTRA.map(([t, w]) => `${esc(t)} <i>${esc(w)}</i>`).join(' · ')}</p>`, 'weiss')}
    ${lbox('Lösungshinweise', `<p class="l-loes"><b>Runde 2:</b> A braucht nur das Klavier, B nur die Wand: Beide können gleichzeitig in den Raum. <b>Alltag:</b> Fernseher: erst zocken, dann Fußball · Laptop: erst kurz drucken, dann Musik. Andere Lösungen zählen, wenn beide bekommen, was sie brauchen.</p>`, 'leise')}`));

  p.push(lseite(4, `${lband(4, `Doppelstunde · 100 Min<br>Heft S. ${S('treppe') - 1}–${S('fall')}`)}
    <p class="l-ziel"><b>Ziel.</b> Die Jugendlichen erkennen Eskalationsstufen und Wege nach unten, unterscheiden echte, halbe und falsche Entschuldigungen, schätzen ein, wann etwas wiedergutgemacht ist, und fassen das Heft in einem persönlichen Wut-Plan zusammen.</p>
    <div class="l-zwei">${lbox('Vorbereiten', ['Platz für die Treppe auf dem Boden', 'Namen der SePAS-Ansprechperson'])}${lbox('Drucken', [`${mc('treppe')} Konflikt-Treppe · ${mc('treppenkarten')} Treppen-Karten`, `${mc('plan')} Wut-Plan-Karten: eine pro Person`])}</div>
    ${lablauf([
      ['0–3', `<b>Einstieg.</b> Kapitelseite.`, `S. ${S('treppe') - 1}`],
      ['3–28', `<b>4.1 Konflikt-Treppe.</b> Treppe auslegen. Reihum Karte ziehen, auf die Stufe stellen, die anderen stimmen zu oder nicht. Dann „wieder runter“: Wer einen Weg nennt, steigt eine Stufe ab.`, `S. ${S('treppe')}`],
      ['28–53', `<b>4.2 Entschuldigungen.</b> Vier Teile lesen, Paare kreuzen an, Auflösung (unten). Dann üben, der Partner zählt die Teile.`, `S. ${S('sorry')}`],
      ['53–68', `<b>4.3 Reicht das?</b> Erst allein eine Zahl, dann die höchste und die niedrigste begründen lassen. Danach die Wechsel-Frage (unten). „Und bei mir?“ bleibt still.`, `S. ${S('reicht')}`],
      ['68–93', `<b>4.4 Mein Wut-Plan.</b> Zurückblättern, Plan still ausfüllen, dann auf die Karte übertragen. ${lsag('Der Plan muss nicht perfekt sein. Er soll dir in der nächsten wütenden Minute einfallen.')}`, `S. ${S('plan')}`],
      ['93–100', `<b>Kapitel-Check.</b>`, `S. ${S('plan')}`],
    ])}
    ${lbox('Lösungen', `<p class="l-loes"><b>Treppen-Karten:</b> ${TREPPE_KARTEN.map(([, n], i) => `${i + 1} Stufe ${n}`).join(' · ')} (eine Stufe daneben ist oft auch vertretbar).</p><p class="l-loes"><b>Entschuldigungen:</b> ${ENTSCHULDIGUNGEN.map(([, l, h], i) => `${i + 1} <i>${{ E: 'echt', H: 'halb', F: 'falsch' }[l]}</i>${h ? ` (${esc(h)})` : ''}`).join(' · ')}</p>`, 'leise')}
    ${lbox('Wechsel-Fragen zu „Reicht das?“', `<ol class="l-liste wechsel">${REICHT.map((x, i) => `<li><b>${['Kopfhörer', 'Gerücht', 'Schubsen', 'Versprechen'][i]}:</b> <i>${esc(x.wechsel)}</i></li>`).join('')}</ol>`, 'weiss')}
    <div class="l-zwei">${lbox('Wenn die Zeit knapp ist', 'Bei „Reicht das?“ nur zwei Fälle. Der Wut-Plan bleibt als Abschluss.')}${lbox('Darauf achten', 'Auf der Treppe nur Karten, keine echten Streits. Wer bei Stufe 4 oder 5 auffällig reagiert: nach der Stunde allein ansprechen.', 'warn')}</div>`));

  // iPad: persönlicher Weg und die Brücke zurück in die Klasse
  p.push(lseite(3, `<div class="l-band"><span class="nr">📱</span><div><h1>Am iPad: jeder auf seinem Weg</h1><span class="unter">Annexe Junglinster · Kompass · #06 Ärger</span></div><span class="info">etwa 20 Min<br>am Ende jeder Doppelstunde</span></div>
    <p class="l-ziel"><b>Probe.</b> „Dein Weg“ ist im Spiel noch nicht für die Klasse freigeschaltet. Die Heftseite „Ein Fall für alle“ geht auch ohne iPad. Bis dahin spielt jeder das Kapitel der Stunde. Danach öffnen Sie an der Tafel die „Zwickmühlen-Ecken“ (10 Minuten).</p>
    <p class="l-ziel"><b>Idee.</b> In der Klasse machen alle dasselbe Kapitel. Am iPad beginnt jeder dort, wo er es gerade am meisten braucht. „Dein Weg“ schlägt die Reihenfolge der vier Kapitel vor. „Ein Fall für alle“ bringt die Wege wieder zusammen.</p>
    ${lablauf([
      ['1. Stunde', `<b>Dein Weg.</b> Acht kurze Situationen und vier Fragen zu den letzten zwei Wochen (5 Min). Das Spiel schlägt ein erstes Kapitel vor. Wer ein anderes will, tippt es an. ${lsag('Tippt an, was ihr wahrscheinlich tut, nicht was gut klingt.')}`, 'iPad'],
      ['Jede Stunde', `<b>Ein Kapitel.</b> Etwa 15 Minuten. Am Ende gibt es eine Werkzeug-Karte. Die Zahl aus dem ersten Spiel kommt in den Streifen „Jetzt am iPad“ im Kapitel-Check.`, 'Kapitel-Check'],
      ['Nächste Stunde', `<b>Zwei Minuten Rückblick.</b> Wer will, hält seine Werkzeug-Karte hoch. ${lsag('In welcher Situation hättest du sie diese Woche gebraucht?')}`, 'iPad'],
      ['Zum Schluss', `<b>Ein Fall für alle.</b> An der Tafel oder auf der Heftseite. Jede Gruppe braucht alle vier Werkzeuge. Fehlt eines, geben Sie die Karte (${mc('werkzeuge')}) aus oder übernehmen die Rolle selbst.`, `S. ${S('fall')}`],
    ])}
    <div class="l-zwei">
      ${lbox('Was der Check kann und was nicht', ['Er ist ein Hinweis, keine Diagnose. Zwölf Antworten sagen nichts über einen Menschen.', 'Die einzelnen Antworten werden nicht gespeichert. Auf dem Gerät bleibt nur die Reihenfolge.', 'Kennen Sie jemanden besser als der Check: Schlagen Sie ein anderes Kapitel vor.'], 'warn')}
      ${lbox('Damit niemand bloßgestellt wird', ['Kapitel haben keine Rangfolge. Nennen Sie sie „Wege“, nicht „Stufen“.', 'Gezeigt wird das Werkzeug, nie die Antwort oder der Grund.', 'Beim Fall für alle reden Sie über Noah und Mia, nicht über die Klasse.'])}
    </div>
    ${lbox('Wechsel-Frage zum Heft-Fall „Das Bild in der Gruppe“', `<i>${esc(FALL.wechsel)}</i> Eine Minute still, dann sagt jede Gruppe: Bleibt die Lösung, oder ändert sie sich? Drei weitere Fälle stehen im Spiel.`, 'weiss')}
    ${lbox('20 Minuten Platz schaffen', ['<b>Kapitel 1:</b> Eisberg mit zwei Fällen, „Gefühl okay, Tat zählt“ nur mit den Sätzen 3, 5, 6 und 10.', '<b>Kapitel 2:</b> Mythos oder Fakt mit fünf Sätzen, Fernbedienung mit einer Runde pro Person.', '<b>Kapitel 3:</b> Schlichtung mit einer Runde, zwei Dilemmas.', '<b>Kapitel 4:</b> Treppe mit vier Karten, „Reicht das?“ mit zwei Fällen.'])}
    ${lbox('Ohne iPad', 'Die Doppelstunden funktionieren auch allein. Lassen Sie den Streifen im Kapitel-Check frei und verteilen Sie für den Fall die Werkzeug-Karten.', 'leise')}`));

  p.push(lseite(1, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Die Wut-Minute</h1><span class="unter">Kapitel 1 · Übung 1.3 · Heft S. ${S('minute')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${MINUTE_TEXT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>`));
  p.push(lseite(2, `<div class="l-band"><span class="nr">♡</span><div><h1>Zum Vorlesen: Der kühle Atem</h1><span class="unter">Kapitel 2 · Übung 2.4 · Heft S. ${S('atem')}</span></div><span class="info">langsam lesen<br>bei … 4–5 Sekunden Pause</span></div>
    <div class="l-text">${ATEM_TEXT.map((z) => `<p>${esc(z)}</p>`).join('')}</div>
    <div style="flex:1"></div>
    ${lbox('Hintergrund', 'Auslöser: Wut-Management nach Novaco. Wut-Eisberg: Wut als sekundäres Gefühl über Verletzung, Angst oder Scham; Gefühl und Bedürfnis wie im Eisberg aus #01 (Gewaltfreie Kommunikation, Rosenberg); Gefühle benennen senkt die Erregung (Lieberman u. a. 2007). Wut-Minute: Grübeln verstärkt Ärger, Ablenkung senkt ihn (Rusting, Nolen-Hoeksema 1998; Bushman 2002). Kissen-Mythos: „Dampf ablassen“ verstärkt Wut (Bushman 2002); beruhigende Übungen senken Wut, Joggen und andere aufputschende im Schnitt nicht (Kjærvik, Bushman 2024, 154 Studien). Ich-Botschaften: Gordon; Rosenberg. Orange: interessenbasiertes Verhandeln (Fisher, Ury). Schlichtung: Peer-Mediation. Dilemma-Ecken: Konfliktstile nach Thomas und Kilmann, Dilemma-Diskussion nach Kohlberg und Lind. Treppe: Eskalationsstufen nach Glasl. Entschuldigung und Wiedergutmachung: restaurative Praxis.', 'leise')}`));
  return p.join('\n');
}

// ---------------------------------------------------------------- Ausgabe
heft(); MARKEN = { ...NEU };
const HEFT_HTML = heft();
await ausgeben(ZIEL, [
  ['Kompass-06-Aerger-Heft', 'Kompass #06 Ärger · Heft', HEFT_CSS + AERGER_CSS + MPILL_CSS, HEFT_HTML],
  ['Kompass-06-Aerger-Lehrerheft', 'Kompass #06 Ärger · Lehrerheft', LEHRERHEFT_CSS + LH_CSS, lehrerheft()],
  ['Kompass-06-Aerger-Material', 'Kompass #06 Ärger · Material', MATERIAL_CSS + MAT_CSS, material()],
], { heft: '06-aerger' });
