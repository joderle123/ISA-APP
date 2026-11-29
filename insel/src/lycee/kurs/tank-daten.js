// TANK-6 „Reserve“ – Inhalte (REAL TALK #01, Stunde 1 „Leerer Tank“). Tanks, Warnsignale und Tankstellen wie im Heft
// (dossiers/inhalt/m1-stunden.ts). Fakten geprüft (scratchpad tank-fakten.md): nur belegte Sätze, Quelle hinter ⓘ.
export const MAX = 6;
export const TANKS = [
  { id: 'koerper', t: 'Körper', kurz: 'Körper', sy: '🛌', farbe: '#3ddc97', x: 'Schlaf, Essen, Trinken, Bewegung', warn: 'gereizt, müde, Kopfweh', gef: 'gereizt', sag: 'Kopf tut weh. Alles nervt.' },
  { id: 'sicherheit', t: 'Sicherheit', kurz: 'Sicherheit', sy: '🛡️', farbe: '#5ec8ff', x: 'Wissen, was kommt und wer da ist', warn: 'unruhig, misstrauisch', gef: 'unruhig', sag: 'Was kommt da? Komisches Gefühl.' },
  { id: 'dazu', t: 'Dazugehören', kurz: 'Dazu­gehören', sy: '👥', farbe: '#a77bff', x: 'Leute, zu denen du gehörst', warn: 'traurig, neidisch, allein', gef: 'allein', sag: 'Alle haben wen. Ich nicht.' },
  { id: 'ernst', t: 'Ernst genommen', kurz: 'Ernst ge­nommen', sy: '👂', farbe: '#ff9f43', x: 'Jemand hört dir zu', warn: 'gekränkt, laut, macht dicht', gef: 'gekraenkt', sag: 'Interessiert eh keinen.' },
  { id: 'selbst', t: 'Selbst entscheiden', kurz: 'Selbst ent­scheiden', sy: '🧭', farbe: '#ff5e9c', x: 'Etwas bestimmen dürfen', warn: 'trotzig, „mir doch egal“', gef: 'trotzig', sag: 'Mir doch egal.' },
  { id: 'spass', t: 'Spaß und Neues', kurz: 'Spaß & Neues', sy: '🎉', farbe: '#ffd166', x: 'Etwas erleben, das neu ist', warn: 'gelangweilt, zappelig', gef: 'gelangweilt', sag: 'Sooo langweilig.' },
];
export const T = Object.fromEntries(TANKS.map((t) => [t.id, t]));

// „Erst tanken“ in einer Minute – je Tank eine kleine Tankstelle (Mittwoch: man muss die richtige wählen)
export const SCHNELL = {
  koerper: { sy: '💧', t: 'Wasser trinken, Banane essen' },
  sicherheit: { sy: '🫁', t: 'Dreimal tief atmen' },
  dazu: { sy: '🤝', t: 'Sich neben Ayla setzen' },
  ernst: { sy: '👂', t: '„Hör mir kurz zu.“' },
  selbst: { sy: '🧭', t: '„Ich entscheide: Wir reden in fünf Minuten.“' },
  spass: { sy: '🎵', t: 'Ein Lied laut hören' },
};

export const FAKT = {
  schlaf: ['Mit 13 bis 18 Jahren brauchst du 8 bis 10 Stunden Schlaf. Nach fünf kurzen Nächten sind Jugendliche gereizter und wütender.', 'American Academy of Sleep Medicine 2016 (Paruthi u. a.); Baum u. a. 2014, Journal of Child Psychology and Psychiatry'],
  koffein: ['Eine Dose Energydrink (250 ml) hat etwa 80 mg Koffein – so viel wie eine Tasse Filterkaffee. Nach etwa 4 Stunden ist erst die Hälfte abgebaut.', 'EFSA 2015, Gutachten zur Sicherheit von Koffein'],
  koffeinNacht: ['Schon etwa eine Dose am Abend kann das Einschlafen stören.', 'EFSA 2015 (ab ca. 1,4 mg pro kg Körpergewicht)'],
  aus: ['Ausgeschlossen werden tut weh – sogar bei einem Ballspiel am Computer mit Fremden. Das zeigen über 120 Studien.', 'Hartgerink u. a. 2015, PLOS ONE (Meta-Analyse zu „Cyberball“)'],
  vergleich: ['Wer sich mit perfekten Bildern vergleicht, fühlt sich danach oft kurz schlechter.', 'McComb u. a. 2023 (Meta-Analyse, kleine Effekte)'],
  handyBett: ['Wer das Handy im Bett hat, schläft etwa doppelt so oft zu wenig. Das zeigt eine Auswertung mit über 125 000 Kindern und Jugendlichen.', 'Carter u. a. 2016, JAMA Pediatrics (Zusammenhang, kein Beweis für Ursache)'],
  bewegung: ['Empfohlen sind im Schnitt 60 Minuten Bewegung am Tag. Jede Bewegung zählt – auch 10 Minuten.', 'WHO 2020, Leitlinien zu Bewegung'],
  mitbestimmen: ['Wer mitbestimmen darf, ist meist motivierter – wer nur gesagt bekommt, was er tun soll, macht eher dicht.', 'Ryan & Deci 2000, Selbstbestimmungstheorie'],
  langeweile: ['Langeweile ist ein Signal: Dein Kopf will etwas, das Sinn macht oder neu ist.', 'Westgate & Wilson 2018, Psychological Review'],
};

// ---------- Montag: der kalte Einstieg (10:15) und das Rückspulen ----------
export const MO_RUECK = [
  { uhr: '10:15', sy: '💥', t: 'Ben rempelt dich an.', art: 'ausloeser' },
  { uhr: '9:50', sy: '🔔', t: 'Pause. Du stehst nur rum. Nichts gegessen.', art: 'teil' },
  { uhr: '7:40', sy: '🏃', t: 'Kein Frühstück. Keine Zeit.', art: 'teil' },
  { uhr: '7:15', sy: '⏰', t: 'Wecker. Viermal Schlummern.', art: 'folge' },
  { uhr: '2:30', sy: '🎮', t: '„Noch eine Runde.“ Dann noch eine.', art: 'ursache' },
];
export const RUECK_ANTWORT = {
  ausloeser: 'Das ist der Auslöser: der letzte Tropfen. Aber warum war dein Tank schon so leer? Spul weiter zurück.',
  teil: 'Das gehört dazu. Aber dein Körper-Tank war schon vorher fast leer. Noch weiter zurück.',
  folge: 'Fast. Aber warum war der Wecker so brutal? Noch ein Stück zurück.',
  ursache: 'Da hat es angefangen. Um 2:30. Nicht Ben war das Problem – dein Körper-Tank war leer.',
};

// ---------- die drei Tage ----------
// Abschnitt: { uhr, tagname?, ereignis?: { sy, t, wirkt?, ton?, fakt? }, art: 'tanken'|'konflikt'|'nur', titel?, zeit?, einmal?, karten?: [...] }
// Karte: { id, sy, t, min, wirkt: { tank: n }, ziel?, fake?: { sofort: 'Text', rechnung: { um: 'H:MM'|'morgen', t, wirkt, fakt? } }, braucht?: { tank, ab }, falsch?: 'Text', danach?: 'Text', abend?: true, echt?: true }
// Konflikt: { tank | tankDynamisch, ab, laut: { t, folge }, ruhig: { t, folge }, tanken?: Karte, tankenWahl?: true, weg: { t, folge } }
export const TAGE = {
  mo: {
    name: 'Montag', nr: 1, titel: 'Montag, nochmal', sichtbar: ['koerper', 'ernst'], zielZeigen: true,
    start: { koerper: 4, sicherheit: 4, dazu: 4, ernst: 4, selbst: 4, spass: 4 },
    hilfe: 'Zwei Tanks sind zu sehen: Körper und Ernst genommen. Tippe auf eine Karte, um zu tanken. Jede Karte kostet Zeit (⏱). Ist ein Tank fast leer, ist „ruhig bleiben“ gesperrt 🔒 – dann erst tanken.',
    abschnitte: [
      { uhr: '23:00', tagname: 'Sonntag', ereignis: { sy: '🎮', t: 'Sonntag, 23 Uhr. Im Chat: „noch eine runde? nur eine 🙏“', ton: 'summen' }, art: 'tanken', titel: 'Was machst du?', einmal: true, karten: [
        { id: 'eine', sy: '🎮', t: '„Okay, eine noch.“', min: 0, wirkt: { koerper: -3 }, danach: 'Aus einer werden drei. Licht aus um 2:30. Du schläfst knapp 5 Stunden.' },
        { id: 'scroll', sy: '📱', t: 'Nein – aber noch kurz scrollen', min: 0, wirkt: { koerper: -1 }, danach: '„Kurz“ wird eine Stunde. Licht aus um Mitternacht.' },
        { id: 'schlaf', sy: '📵', t: '„Bin raus. Gute Nacht.“', min: 0, wirkt: { koerper: 1 }, danach: 'Im Chat noch: „lame 🙄“. Kurz piekst das. Handy weg, Wecker an. Du schläfst 8 Stunden.', echt: true },
      ] },
      { uhr: '7:15', ereignis: { sy: '⏰', t: (L) => (L.w.koerper <= 1 ? 'Wecker. Viermal Schlummern. Kopf wie Watte.' : L.w.koerper <= 3 ? 'Wecker. Schwer aus dem Bett.' : 'Wecker. Du bist wach.') }, art: 'tanken', titel: 'Morgens', zeit: 5, karten: [
        { id: 'toast', sy: '🍞', t: 'Toast im Stehen', min: 3, wirkt: { koerper: 1 }, echt: true },
        { id: 'wasser', sy: '💧', t: 'Ein Glas Wasser', min: 1, wirkt: { koerper: 1 }, echt: true },
        { id: 'handy', sy: '📱', t: 'Handy checken', min: 5, wirkt: {}, danach: 'Nett. Aber dein Körper-Tank bleibt, wie er ist.' },
      ] },
      { uhr: '9:50', ereignis: { sy: '🔔', t: 'Große Pause.' }, art: 'tanken', titel: 'Pause', zeit: 10, karten: [
        { id: 'brot', sy: '🥪', t: 'Pausenbrot essen', min: 5, wirkt: { koerper: 2 }, echt: true },
        { id: 'trinken', sy: '🚰', t: 'Wasser auffüllen', min: 2, wirkt: { koerper: 1 }, echt: true },
        { id: 'ayla', sy: '💬', t: 'Mit Ayla quatschen', min: 5, wirkt: { ernst: 1 }, echt: true },
        { id: 'hof', sy: '🚶', t: 'Eine Runde über den Hof', min: 5, wirkt: { koerper: 1 }, echt: true },
      ] },
      { uhr: '10:15', ereignis: { sy: '💥', t: 'Flur. Ben rempelt dich an. Dein Heft fällt.', ton: 'klatsch' }, art: 'konflikt', tank: 'koerper', ab: 2,
        laut: { t: '„Boah, pass doch auf!“', folge: 'Ben: „Was ist denn mit dir los?“ Alle drehen sich um.' },
        ruhig: { t: '„Ey. Pass auf.“', folge: 'Ben: „Sorry. Hab dich nicht gesehen.“ Er hebt dein Heft auf.' },
        tanken: { id: 'banane', sy: '🍌', t: 'Erst tanken: Banane aus der Tasche', min: 1, wirkt: { koerper: 1 } },
        weg: { t: 'Kurz weggehen', folge: 'Du gehst ein paar Schritte. Später sagst du zu Ben: „Sorry. War nicht dein Fehler.“' } },
      { uhr: '12:00', ereignis: { sy: '🍽', t: 'Mittag. Du erzählst Ayla was. Sie schaut die ganze Zeit aufs Handy.', wirkt: { ernst: -3 } }, art: 'tanken', titel: 'Was machst du?', einmal: true, karten: [
        { id: 'zuhoeren', sy: '🗣', t: '„Hörst du mir zu?“', min: 1, wirkt: { ernst: 2 }, danach: 'Ayla legt das Handy weg. „Sorry. Erzähl noch mal.“', echt: true },
        { id: 'rache', sy: '📱', t: 'Auch aufs Handy schauen', min: 1, wirkt: {}, danach: 'Fühlt sich kurz gerecht an. Gehört fühlst du dich nicht.' },
        { id: 'schweigen', sy: '😶', t: 'Beleidigt schweigen', min: 0, wirkt: { ernst: -1 }, danach: 'Ayla merkt nichts. Du fühlst dich noch weniger gehört.' },
      ] },
    ],
  },
  di: {
    name: 'Dienstag', nr: 2, titel: 'Dienstag: alle sechs', sichtbar: 'alle',
    start: { koerper: 4, sicherheit: 4, dazu: 3, ernst: 4, selbst: 4, spass: 3 },
    hilfe: 'Jetzt siehst du alle sechs Tanks. Manche Karten sind Fake: Sie füllen sofort viel – und später kommt die 🧾 Rechnung. Und nicht jede Karte füllt den Tank, der gerade leer ist.',
    abschnitte: [
      { uhr: '7:20', ereignis: { sy: '⏰', t: 'Dienstag. Sieben Stunden geschlafen. Geht so.' }, art: 'tanken', titel: 'Morgens', zeit: 5, karten: [
        { id: 'energy', sy: '⚡', t: 'Energydrink', min: 1, wirkt: { koerper: 3 }, fake: { sofort: 'Zack, wach!', rechnung: { um: '13:30', t: 'Dein Herz klopft. Dann bist du platt.', wirkt: { koerper: -4 }, fakt: 'koffein', nach: { um: 'morgen', t: 'Um 23 Uhr noch hellwach.', wirkt: { koerper: -1 }, fakt: 'koffeinNacht' } } } },
        { id: 'muesli', sy: '🥣', t: 'Müsli', min: 4, wirkt: { koerper: 2 }, echt: true },
        { id: 'wasser2', sy: '💧', t: 'Ein Glas Wasser', min: 1, wirkt: { koerper: 1 }, echt: true },
      ] },
      { uhr: '8:00', ereignis: { sy: '🚪', t: 'Vertretung. Neuer Raum. Keiner sagt, welcher.', wirkt: { sicherheit: -2 } }, art: 'tanken', titel: 'Vor der Stunde', zeit: 3, karten: [
        { id: 'fragen', sy: '🙋', t: 'Jemanden fragen', min: 1, wirkt: { sicherheit: 2 }, echt: true },
        { id: 'plan', sy: '📲', t: 'Vertretungsplan checken', min: 1, wirkt: { sicherheit: 1 }, echt: true },
        { id: 'hinterher', sy: '🚶', t: 'Den anderen hinterherlaufen', min: 0, wirkt: {}, danach: 'Du kommst an. Unruhig bleibst du.' },
      ] },
      { uhr: '10:15', ereignis: { sy: '💬', t: 'Gruppenchat: Plan fürs Wochenende. Dich hat keiner gefragt.', wirkt: { dazu: -3 }, ton: 'summen', fakt: 'aus' }, art: 'tanken', titel: 'Pause', zeit: 10, karten: [
        { id: 'stories', sy: '📱', t: 'Stories der anderen anschauen', min: 10, wirkt: { dazu: 2 }, fake: { sofort: 'Fühlt sich an wie dabei sein.', rechnung: { um: '12:00', t: 'Auf den Stories: alle zusammen. Ohne dich.', wirkt: { dazu: -3 }, fakt: 'vergleich' } } },
        { id: 'direkt', sy: '💬', t: 'Eine Person fragen: „Was plant ihr?“', min: 2, wirkt: { dazu: 3 }, braucht: { tank: 'sicherheit', ab: 3 }, echt: true },
        { id: 'malik', sy: '🏀', t: 'Mit Malik an den Korb', min: 8, wirkt: { dazu: 2, spass: 1 }, echt: true },
        { id: 'musik', sy: '🎧', t: 'Allein Musik hören', min: 10, wirkt: { spass: 1 }, falsch: 'Schöner Song. Aber dir fehlt gerade nicht Spaß – dir fehlt Dazugehören.' },
      ] },
      { uhr: '11:30', ereignis: { sy: '😂', t: 'Projekt. Du sagst deine Idee. Alle lachen. Es war kein Witz. Gleich klingelt es.', wirkt: { ernst: -3 } }, art: 'tanken', titel: 'Eine Minute bis zur Mensa', zeit: 1, karten: [
        { id: 'kremer', sy: '🗣', t: 'Frau Kremer leise: „Meine Idee war ernst gemeint.“', min: 1, wirkt: { ernst: 2 }, echt: true, danach: 'Frau Kremer nickt. „Hab ich gemerkt. Morgen bist du dran.“' },
        { id: 'witz', sy: '🤡', t: 'Mitlachen. Witz draus machen.', min: 0, wirkt: { ernst: 1 }, fake: { sofort: 'Gerettet. Fürs Erste.', rechnung: { um: '14:30', t: 'Keiner fragt mehr nach deiner Idee.', wirkt: { ernst: -2 } } } },
        { id: 'wasser3', sy: '💧', t: 'Wasser trinken', min: 1, wirkt: { koerper: 1 }, falsch: 'Falscher Tank. Wasser hilft deinem Körper. Gekränkt bist du trotzdem.' },
      ] },
      { uhr: '12:00', ereignis: { sy: '🍽', t: 'Mensa. Einer ruft quer über den Tisch: „Na, Clown?“', ton: 'klatsch' }, art: 'konflikt', tank: 'ernst', ab: 2,
        laut: { t: '„Halt die Klappe!“', folge: 'Der ganze Tisch lacht. Jetzt erst recht.' },
        ruhig: { t: '„Das war ernst gemeint. Lass das.“', folge: 'Kurze Stille. Dann: „Okay, okay.“' },
        tanken: { id: 'aylaKurz', sy: '👂', t: 'Erst tanken: Ayla leise sagen, was dich ärgert', min: 1, wirkt: { ernst: 1 } },
        weg: { t: 'Tablett nehmen, woanders hinsetzen', folge: 'Du setzt dich zu Malik. Später redest du mit dem, der gerufen hat.' } },
      { uhr: '13:30', ereignis: { sy: '📐', t: 'Mathe. Doppelstunde.', wirkt: { koerper: -1 } }, art: 'nur' },
      { uhr: '14:30', ereignis: { sy: '📋', t: 'Gruppenarbeit. Einer bestimmt alles.', wirkt: { selbst: -3 } }, art: 'tanken', titel: 'Was machst du?', zeit: 2, karten: [
        { id: 'egal', sy: '🙄', t: '„Mir doch egal.“ Nichts mehr machen.', min: 0, wirkt: { selbst: 1 }, fake: { sofort: 'Fühlt sich an wie Kontrolle.', rechnung: { um: '15:30', t: 'Am Ende kriegst du die blödeste Aufgabe.', wirkt: { selbst: -2 }, fakt: 'mitbestimmen' } } },
        { id: 'plakat', sy: '✋', t: 'Vorschlagen: „Ich mach das Plakat.“', min: 1, wirkt: { selbst: 3 }, echt: true },
        { id: 'riegel', sy: '🍫', t: 'Schokoriegel essen', min: 1, wirkt: { koerper: 1 }, falsch: 'Lecker. Aber dir fehlt Mitbestimmen, nicht Essen.' },
      ] },
      { uhr: '15:30', ereignis: { sy: '🔔', t: 'Schule aus.' }, art: 'nur' },
      { uhr: '17:00', ereignis: { sy: '🏠', t: 'Frei. Eine Stunde, bevor es dunkel wird.' }, art: 'tanken', titel: 'Freizeit', zeit: 60, karten: [
        { id: 'zocken17', sy: '🎮', t: 'Mit Freunden zocken', min: 60, wirkt: { spass: 2, dazu: 2 }, echt: true },
        { id: 'fussball', sy: '⚽', t: 'Fußball im Park', min: 45, wirkt: { koerper: 2, spass: 1, dazu: 1 }, echt: true, fakt: 'bewegung' },
        { id: 'trick', sy: '🛹', t: 'Neuen Skate-Trick üben', min: 30, wirkt: { spass: 2, selbst: 1 }, echt: true },
        { id: 'videos', sy: '📺', t: 'Allein Videos schauen', min: 60, wirkt: { spass: 1, koerper: -1 } },
        { id: 'hausi', sy: '📚', t: 'Hausaufgaben', min: 30, wirkt: { sicherheit: 1 }, echt: true },
      ] },
      { uhr: '21:30', ereignis: { sy: '🌙', t: 'Abend. Im Chat: „zocken? 🎮 alle sind on“', ton: 'summen' }, art: 'tanken', titel: 'Abend', einmal: true, karten: [
        { id: 'zocken21', sy: '🎮', t: 'Mit Freunden zocken', min: 0, wirkt: { spass: 2, dazu: 1 }, abend: true, fake: { sofort: 'Beste Runde der Woche.', rechnung: { um: 'morgen', t: 'Licht aus um 1 Uhr. Mittwoch startet leer.', wirkt: { koerper: -3 }, fakt: 'handyBett' } } },
        { id: 'scroll21', sy: '📱', t: 'Nur noch kurz scrollen', min: 0, wirkt: { spass: 1 }, abend: true, fake: { sofort: 'Noch ein Video. Und noch eins.', rechnung: { um: 'morgen', t: 'Eine Stunde später eingeschlafen.', wirkt: { koerper: -1 }, fakt: 'handyBett' } } },
        { id: 'raus', sy: '📵', t: '„Morgen. Bin raus.“ Handy raus aus dem Zimmer.', min: 0, wirkt: {}, abend: true, echt: true, morgen: { koerper: 2 }, danach: 'Du schläfst früh ein. Mittwoch startet voller.' },
      ] },
    ],
  },
  mi: {
    name: 'Mittwoch', nr: 3, titel: 'Mittwoch: Anzeigen aus', sichtbar: 'versteckt',
    start: { koerper: 3, sicherheit: 4, dazu: 4, ernst: 4, selbst: 4, spass: 4 },
    hilfe: 'Heute siehst du die Tanks nicht. Wie im echten Leben. Schau auf die Figur: Gesicht und Satz zeigen, was fehlt. 🔍 Tank-Check zeigt alles – kostet aber eine Minute.',
    abschnitte: [
      { uhr: '7:20', ereignis: { sy: '⏰', t: 'Mittwoch. Wecker.' }, art: 'tanken', titel: 'Morgens', zeit: 5, karten: [
        { id: 'energyMi', sy: '⚡', t: 'Energydrink', min: 1, wirkt: { koerper: 3 }, ziel: 'koerper', fake: { sofort: 'Zack, wach!', rechnung: { um: '11:30', t: 'Herzklopfen. Dann platt.', wirkt: { koerper: -4 }, fakt: 'koffein' } } },
        { id: 'muesliMi', sy: '🥣', t: 'Müsli und Wasser', min: 4, wirkt: { koerper: 2 }, ziel: 'koerper', echt: true },
        { id: 'liedMi', sy: '🎵', t: 'Lieblingslied laut', min: 3, wirkt: { spass: 1 }, ziel: 'spass', echt: true },
      ] },
      { uhr: '8:00', ereignis: { sy: '📝', t: 'Frau Sommer: „Morgen Test. Hatte ich doch gesagt.“ Du wusstest nichts.', wirkt: { sicherheit: -3 } }, art: 'tanken', titel: 'Nach der Stunde', zeit: 3, karten: [
        { id: 'testFragen', sy: '🙋', t: 'Frau Sommer fragen: „Was kommt dran?“', min: 2, wirkt: { sicherheit: 3 }, ziel: 'sicherheit', echt: true },
        { id: 'verdraengen', sy: '🙈', t: 'Gar nicht dran denken', min: 0, wirkt: { sicherheit: 1 }, ziel: 'sicherheit', fake: { sofort: 'Weg damit. Erst mal.', rechnung: { um: '16:00', t: 'Der Test geht dir nicht aus dem Kopf.', wirkt: { sicherheit: -3 } } } },
        { id: 'riegelMi', sy: '🍫', t: 'Schokoriegel', min: 1, wirkt: { koerper: 1 }, ziel: 'koerper' },
      ] },
      { uhr: '10:15', ereignis: { sy: '🎈', t: 'Pause. Alle reden über eine Party. Du warst nicht eingeladen.', wirkt: { dazu: -3 } }, art: 'tanken', titel: 'Pause', zeit: 10, karten: [
        { id: 'fotos', sy: '📸', t: 'Die Party-Fotos durchklicken', min: 8, wirkt: { dazu: 1 }, ziel: 'dazu', fake: { sofort: 'Fast, als wärst du dabei gewesen.', rechnung: { um: '13:30', t: 'Auf jedem Foto: Leute, die dich nicht gefragt haben.', wirkt: { dazu: -3 }, fakt: 'vergleich' } } },
        { id: 'wiewars', sy: '💬', t: 'Hingehen: „Und, wie war’s?“', min: 3, wirkt: { dazu: 2 }, ziel: 'dazu', braucht: { tank: 'sicherheit', ab: 3 }, echt: true },
        { id: 'mensa', sy: '🍝', t: 'Malik fragen, ob er mit in die Mensa kommt', min: 5, wirkt: { dazu: 2, koerper: 1 }, ziel: 'dazu', echt: true },
        { id: 'allein', sy: '🎧', t: 'Allein Musik hören', min: 10, wirkt: { spass: 1 }, ziel: 'spass' },
      ] },
      { uhr: '11:30', ereignis: { sy: '👥', t: 'Projekt. Frau Kremer teilt die Gruppen ein. Du musst zu Leuten, die du kaum kennst.', wirkt: { selbst: -3 } }, art: 'tanken', titel: 'Was machst du?', zeit: 2, karten: [
        { id: 'aufgabe', sy: '✋', t: 'Fragen: „Darf ich wenigstens die Aufgabe wählen?“', min: 1, wirkt: { selbst: 3 }, ziel: 'selbst', echt: true },
        { id: 'egalMi', sy: '🙄', t: '„Mir doch egal.“ Nichts tun.', min: 0, wirkt: { selbst: 1 }, ziel: 'selbst', fake: { sofort: 'Keiner kann dich zwingen. Denkst du.', rechnung: { um: '13:30', t: 'Die anderen haben alles verteilt. Du kriegst den Rest.', wirkt: { selbst: -2 } } } },
        { id: 'winken', sy: '👋', t: 'Zu Malik rüberwinken', min: 0, wirkt: { dazu: 1 }, ziel: 'dazu' },
      ] },
      { uhr: '13:30', ereignis: { sy: '📄', t: 'Doppelstunde. Arbeitsblatt. Dann noch ein Arbeitsblatt.', wirkt: { spass: -3 } }, art: 'tanken', titel: 'Kurze Pause', zeit: 5, karten: [
        { id: 'unterm', sy: '🎮', t: 'Unterm Tisch zocken', min: 5, wirkt: { spass: 2 }, ziel: 'spass', fake: { sofort: 'Endlich was los.', rechnung: { um: '14:30', t: 'Handy eingesammelt. Bis Freitag.', wirkt: { selbst: -2, spass: -1 } } } },
        { id: 'korbMi', sy: '🏀', t: 'Fünf Minuten an den Korb', min: 5, wirkt: { spass: 2, koerper: 1 }, ziel: 'spass', echt: true, fakt: 'langeweile' },
        { id: 'frageMi', sy: '❓', t: 'Eine eigene Frage zum Thema ausdenken', min: 1, wirkt: { spass: 1, selbst: 1 }, ziel: 'spass', echt: true },
        { id: 'wasserMi', sy: '💧', t: 'Wasser trinken', min: 1, wirkt: { koerper: 1 }, ziel: 'koerper' },
      ] },
      { uhr: '14:30', ereignis: { sy: '🔔', t: 'Letzte Stunde.' }, art: 'nur' },
      { uhr: '16:00', ereignis: { sy: '🧍', t: 'Vor der Schule. Ayla: „Du hast heute kein Wort mit mir geredet.“' }, art: 'konflikt', tankDynamisch: true, ab: 2, tankenWahl: true,
        laut: { t: '„Lass mich einfach in Ruhe!“', folge: 'Ayla dreht sich weg. „Okay. Dann eben nicht.“' },
        ruhig: { t: '„Sorry. Heute ist echt nicht mein Tag.“', folge: 'Ayla: „Okay. Willst du erzählen?“' },
        weg: { t: '„Ich muss kurz klarkommen. Schreib dir später.“', folge: 'Ayla nickt. Um 18 Uhr schreibst du ihr.' } },
    ],
  },
};

// ---------- „Mein Tag“: Pläne und der eigene Tag ----------
export const PLAN_SIGNALE = [
  { w: 'gereizt', t: 'ich gereizt bin', tank: 'koerper' },
  { w: 'muede', t: 'ich müde bin oder Kopfweh habe', tank: 'koerper' },
  { w: 'unruhig', t: 'ich unruhig bin', tank: 'sicherheit' },
  { w: 'allein', t: 'ich mich allein fühle', tank: 'dazu' },
  { w: 'gekraenkt', t: 'ich gekränkt bin oder dichtmache', tank: 'ernst' },
  { w: 'egal', t: 'mir alles egal ist', tank: 'selbst' },
  { w: 'langweilig', t: 'mir langweilig ist', tank: 'spass' },
];
export const PLAN_TANKSTELLEN = [
  { w: 'essen', sy: '🍌', t: 'Etwas essen und trinken', tank: 'koerper', min: 5 },
  { w: 'block', sy: '🚶', t: 'Einmal um den Block', tank: 'koerper', min: 10 },
  { w: 'atmen', sy: '🫁', t: 'Dreimal tief atmen', tank: 'sicherheit', min: 1 },
  { w: 'fragen', sy: '📋', t: 'Fragen, was als Nächstes kommt', tank: 'sicherheit', min: 2 },
  { w: 'schreiben', sy: '💬', t: 'Einer Person schreiben, die mir guttut', tank: 'dazu', min: 5 },
  { w: 'setzen', sy: '🤝', t: 'Mich zu jemandem setzen', tank: 'dazu', min: 5 },
  { w: 'zuhoeren', sy: '🗣', t: 'Sagen: „Hör mir kurz zu.“', tank: 'ernst', min: 2 },
  { w: 'aufschreiben', sy: '📝', t: 'Aufschreiben, was mich ärgert', tank: 'ernst', min: 5 },
  { w: 'entscheiden', sy: '🧭', t: 'Eine Sache selbst entscheiden', tank: 'selbst', min: 2 },
  { w: 'lied', sy: '🎵', t: 'Ein Lied laut hören', tank: 'spass', min: 4 },
  { w: 'wuerfe', sy: '🏀', t: 'Fünf Würfe auf den Korb', tank: 'spass', min: 5 },
  { w: 'fussball2', sy: '⚽', t: 'Zwei Stunden Fußball', tank: 'koerper', min: 120 },
  { w: 'zocken1', sy: '🎮', t: 'Eine Stunde zocken', tank: 'spass', min: 60 },
];
export const MEIN_TAG = [
  { id: 'morgen', t: 'Morgens', sy: '🌅', zeit: 5 },
  { id: 'vormittag', t: 'Im Unterricht', sy: '📚', zeit: 1 },
  { id: 'pause', t: 'In der Pause', sy: '🔔', zeit: 10 },
  { id: 'nachmittag', t: 'Nach der Schule', sy: '🏠', zeit: 30 },
  { id: 'abend', t: 'Abends', sy: '🌙', zeit: 15 },
];
export const TAG_LAGEN = [
  { w: 'muede', sy: '😴', t: 'müde', tank: 'koerper' },
  { w: 'gereizt', sy: '😠', t: 'gereizt', tank: 'koerper' },
  { w: 'stress', sy: '😟', t: 'Stress, unruhig', tank: 'sicherheit' },
  { w: 'allein', sy: '😔', t: 'allein', tank: 'dazu' },
  { w: 'keiner', sy: '🙄', t: 'keiner hört zu', tank: 'ernst' },
  { w: 'bestimmt', sy: '😤', t: 'alles wird bestimmt', tank: 'selbst' },
  { w: 'langweilig', sy: '🥱', t: 'langweilig', tank: 'spass' },
  { w: 'ok', sy: '🙂', t: 'alles okay', tank: null },
];

// ---------- „Mein Tank-Check“ ----------
export const SORT_DINGE = [
  { id: 'zocken', sy: '🎮', t: 'Zocken' }, { id: 'scrollen', sy: '📱', t: 'Videos scrollen' }, { id: 'musik', sy: '🎵', t: 'Musik' },
  { id: 'freunde', sy: '👥', t: 'Freunde treffen' }, { id: 'sport', sy: '⚽', t: 'Sport' }, { id: 'schlafen', sy: '😴', t: 'Schlafen, ausruhen' },
  { id: 'essen', sy: '🍝', t: 'Richtig essen' }, { id: 'chatten', sy: '💬', t: 'Chatten' }, { id: 'draussen', sy: '🌳', t: 'Draußen sein' },
  { id: 'machen', sy: '✏️', t: 'Zeichnen, basteln, bauen' }, { id: 'allein', sy: '🚪', t: 'Allein sein' }, { id: 'energy', sy: '⚡', t: 'Energydrink, Süßes' },
  { id: 'tier', sy: '🐾', t: 'Mit einem Tier sein' }, { id: 'serien', sy: '📺', t: 'Serien' },
];
export const EIMER = [
  { id: 'echt', sy: '✅', t: 'Füllt mich wirklich auf' },
  { id: 'fake', sy: '🧾', t: 'Fake bei mir' },
  { id: 'kommt', sy: '⚖️', t: 'Kommt drauf an' },
];
export const MINUTEN = [{ w: '0', t: '0' }, { w: '15', t: '15', s: 'Min' }, { w: '30', t: '30', s: 'Min' }, { w: '60', t: '1', s: 'Std' }, { w: '120', t: '2', s: 'Std' }, { w: '180', t: '3+', s: 'Std' }];
export const MERKT = [{ w: 'ich', t: 'Ich selbst' }, { w: 'freunde', t: 'Meine Freundinnen und Freunde' }, { w: 'schule', t: 'Jemand in der Schule' }, { w: 'keiner', t: 'Keiner merkt es' }, { w: 'anders', t: 'Jemand anderes' }];
export const SIGNALE_ICH = [
  { w: 'gereizt', t: 'gereizt' }, { w: 'muede', t: 'müde' }, { w: 'kopfweh', t: 'Kopfweh' }, { w: 'unruhig', t: 'unruhig' }, { w: 'misstrauisch', t: 'misstrauisch' },
  { w: 'traurig', t: 'traurig' }, { w: 'neidisch', t: 'neidisch' }, { w: 'allein', t: 'allein' }, { w: 'gekraenkt', t: 'gekränkt' }, { w: 'laut', t: 'laut' },
  { w: 'dicht', t: 'mache dicht' }, { w: 'trotzig', t: 'trotzig' }, { w: 'egal', t: '„mir doch egal“' }, { w: 'gelangweilt', t: 'gelangweilt' }, { w: 'zappelig', t: 'zappelig' },
];
export const FRAGEN_GRUPPE = [
  'Ben war nur der Auslöser. Was ist bei euch oft der Auslöser – und was die Ursache dahinter?',
  'Welche Fake-Tankstelle war im Spiel am verlockendsten? Was kostet sie euch im echten Leben?',
  'Zocken um 17 Uhr war echt, um 21:30 Fake. Wo liegt bei euch die Grenze – und wer merkt, wenn ihr drüber seid?',
];
