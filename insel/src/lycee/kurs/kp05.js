// Kompass #05 „Grenzen“ – Vertiefungen im Spiel (Teil-Arten siehe kompass.js). Alle Personen erfunden.

// Linien-Aufgabe wie bei Solomon Asch: links die Vergleichslinie, rechts A, B, C
function linien(ref, [a, b, c]) {
  const s = 3.2, boden = 238;
  const strich = (x, l, farbe) => '<line x1="' + x + '" y1="' + boden + '" x2="' + x + '" y2="' + (boden - l * s) + '" stroke="' + farbe + '" stroke-width="9" stroke-linecap="round"/>';
  const text = (x, t, gr) => '<text x="' + x + '" y="' + (boden + 28) + '" text-anchor="middle" font-size="' + gr + '" font-weight="900" fill="#f4f6fb">' + t + '</text>';
  return '<svg viewBox="0 0 520 280" role="img" aria-label="Vergleichslinie und drei Linien A, B, C">' +
    '<rect x="20" y="10" width="140" height="262" rx="18" fill="rgba(255,255,255,.06)"/>' + strich(90, ref, '#ffd166') + text(90, 'Vergleich', 18) +
    strich(270, a, '#f4f6fb') + text(270, 'A', 26) + strich(370, b, '#f4f6fb') + text(370, 'B', 26) + strich(470, c, '#f4f6fb') + text(470, 'C', 26) + '</svg>';
}
const ABC = ['A', 'B', 'C'];
const gruppe = (x) => [['Mia', x], ['Ben', x], ['Lio', x], ['Sara', x]];
const linie = (ref, l, richtig, g) => ({ bild: linien(ref, l), richtig, gruppe: g ? gruppe(g) : undefined });

export default {
  // ---------------------------------------------------------------- Kapitel 1 · Meine Grenzen spüren
  'KP05-1': {
    heft: '05', nr: 1, titel: 'Meine Grenzen spüren', frage: 'Wann ist mir etwas zu nah?', emoji: '⭕',
    einstieg: 'Im Kurs habt ihr eure unsichtbare Blase gemessen und geklärt, wer was darf. Hier misst du deine Blase bei drei verschiedenen Menschen, sortierst, was für dich okay ist, und hörst auf dein Bauchgefühl.',
    teile: [
      { id: 'blase', art: 'experiment', t: 'Experiment: Meine Blase', sy: '🧪', x: 'Drei Menschen kommen näher', versuch: 'naehe', titel: 'Wie groß ist meine Blase?',
        text: 'Drei Menschen kommen nacheinander langsam auf dich zu. Stell dir vor, es passiert wirklich. Tipp „Stopp“, sobald es dir zu nah wird.',
        vorhersage: 'Bei wem stoppst du am frühesten?', optionen: [['bei meinem besten Freund', 'freund'], ['bei einer Lehrerin', 'lehrer'], ['bei einem Fremden', 'fremd']],
        runden: [
          { name: 'Runde 1: dein bester Freund', kurz: 'Freund', sy: '🧑', text: 'Deine beste Freundin oder dein bester Freund kommt auf dich zu.', person: ['🧑', 'Dein bester Freund', 'oder deine beste Freundin'] },
          { name: 'Runde 2: eine Lehrerin', kurz: 'Lehrerin', sy: '👩‍🏫', text: 'Eine Lehrerin, die du kennst, kommt auf dich zu.', person: ['👩‍🏫', 'Eine Lehrerin', 'die du aus dem Unterricht kennst'] },
          { name: 'Runde 3: ein Fremder', kurz: 'Fremder', sy: '🧔', text: 'Ein Mann, den du nicht kennst, kommt an der Bushaltestelle auf dich zu.', person: ['🧔', 'Ein Fremder', 'an der Bushaltestelle'] },
        ],
        ergebnis: (w) => ['freund', 'lehrer', 'fremd'][w.indexOf(Math.max(...w))],
        deutung: (w) => 'Freund: ' + w[0] + ' cm, Lehrerin: ' + w[1] + ' cm, Fremder: ' + w[2] + ' cm Abstand.',
        wissen: ['Jeder Mensch hat unsichtbare Zonen um sich. Ganz nah, bis etwa einen halben Meter, lassen wir meistens nur sehr vertraute Menschen. Bekannte bleiben eher einen Meter weg, Fremde noch weiter. Wie groß die Zonen sind, ist bei jedem verschieden. Das ist in Ordnung.', 'Hall, 1966'],
        blatt: (e) => [['Experiment meine Blase', 'Freund ' + e.werte[0] + ' cm · Lehrerin ' + e.werte[1] + ' cm · Fremder ' + e.werte[2] + ' cm']] },
      { id: 'darf', art: 'ampel', t: 'Was ist okay für mich?', sy: '🚦', x: 'Jemand, den du kaum kennst', frage: 'Ein Mitschüler, den du kaum kennst, … Wie ist das für dich?', farben: ['nicht okay', 'kommt drauf an', 'okay'],
        dinge: [['🤗', 'umarmt mich zur Begrüßung'], ['✋', 'gibt mir ein High five'], ['🤚', 'legt mir die Hand auf die Schulter'], ['🪑', 'setzt sich auf meinen Tisch'], ['📱', 'nimmt mein Handy in die Hand'], ['💇', 'fasst mir in die Haare'], ['🎒', 'schaut in meinen Rucksack'], ['📸', 'macht ein Foto von mir']],
        blatt: (e) => (e.rot.length ? [['Bei Leuten, die ich kaum kenne, nicht okay', e.rot]] : []) },
      { id: 'bauch', art: 'faelle', t: 'Hör auf dein Bauchgefühl', sy: '🔔', x: 'Drei Situationen', frage: 'Was tust du?',
        faelle: [
          { sy: '🚌', text: 'Im fast leeren Bus setzt sich ein Mann direkt neben dich und rückt immer näher.', optionen: [['Aufstehen und dich woanders hinsetzen, am besten in die Nähe des Fahrers.', true, 'Dein Bauchgefühl meldet sich. Du darfst sofort gehen, ohne Erklärung.'], ['Sitzen bleiben, um nicht unhöflich zu sein.', false, 'Höflichkeit ist nicht wichtiger als dein Gefühl von Sicherheit.'], ['Kopfhörer rein und so tun, als wäre nichts.', 'teils', 'Das hilft vielleicht kurz, aber du bleibst in der unangenehmen Lage.']] },
          { sy: '💇', text: 'Deine Tante streicht dir bei jedem Besuch durch die Haare. Du magst das nicht.', optionen: [['Freundlich sagen: „Ich mag das nicht so. Ein Hallo reicht mir.“', true, 'Auch bei der Familie darfst du sagen, was du nicht willst.'], ['Es aushalten, sie meint es ja nett.', 'teils', 'Sie meint es nett. Trotzdem darfst du es ihr sagen.'], ['Sie anschreien.', false, 'Das verletzt sie. Ein klarer, ruhiger Satz reicht.']] },
          { sy: '📸', text: 'Auf einer Feier will dich jemand fotografieren. Du fühlst dich gerade nicht wohl damit.', optionen: [['Sagen: „Bitte jetzt kein Foto von mir.“', true, 'Bei Fotos von dir bestimmst du mit.'], ['Lächeln und hoffen, dass es nicht gepostet wird.', 'teils', 'Dann hast du keine Kontrolle mehr über das Foto.'], ['Nichts sagen und dich danach ärgern.', false, 'Dein Ärger zeigt: Da war eine Grenze. Du darfst sie sagen.']] },
        ] },
      { id: 'mythen', art: 'quiz', t: 'Mythos oder Fakt?', sy: '🧚', x: 'Fünf Aussagen über Grenzen',
        fragen: [
          { t: 'Wer nett zu mir ist, darf mich auch anfassen.', wahr: false, x: 'Nett sein ist keine Erlaubnis. Du bestimmst, wer dich wie berühren darf.' },
          { t: 'Meine Grenzen können an verschiedenen Tagen verschieden sein.', wahr: true, x: 'Heute ist eine Umarmung okay, morgen vielleicht nicht. Das ist normal.' },
          { t: 'Das Bauchgefühl meldet sich oft schneller als der Kopf.', wahr: true, x: 'Der Körper bemerkt Gefahr oft, bevor wir sie erklären können. Darum lohnt es sich, auf ihn zu hören.' },
          { t: 'Wer eine Umarmung ablehnt, ist unhöflich.', wahr: false, x: 'Ein freundliches Nein ist nicht unhöflich. Winken oder Hand geben geht auch.' },
          { t: 'Auch Fotos und Nachrichten haben mit Grenzen zu tun.', wahr: true, x: 'Wer ein Foto von dir weiterschickt, braucht dein Okay. Grenzen gelten auch im Netz.' },
        ],
        danach: 'Deine Grenzen gehören dir. Du darfst sie spüren, sagen und schützen.' },
      { id: 'janein', art: 'achtsam', t: 'Ja und Nein im Körper', sy: '🧘', x: 'Dein Bauchgefühl kennenlernen', titel: 'Ja und Nein im Körper', atem: true, sek: 10,
        text: 'Dein Körper sagt dir oft zuerst, was du willst und was nicht.',
        schritte: ['Setz dich bequem hin und atme ruhig.', 'Denk an etwas, das du richtig gern machst. Spür nach: Wie fühlt sich dein Körper an?', 'Viele spüren dann Weite, Wärme oder Leichtigkeit. Das ist dein Ja-Gefühl.', 'Jetzt denk an etwas, das du gar nicht willst. Zum Beispiel, dass jemand ungefragt dein Handy durchsucht.', 'Spür nach: Wird etwas eng, schwer oder kalt? Das ist dein Nein-Gefühl.', 'Atme tief aus. Diese Signale darfst du ernst nehmen.'],
        frage: 'Hast du einen Unterschied gespürt?', antworten: ['ja, deutlich', 'ein bisschen', 'nein'],
        blatt: (e) => [['Ja- und Nein-Gefühl gespürt', e.danach]] },
    ],
    check: ['Ich spüre, wann mir jemand zu nahe kommt.', 'Ich weiß, dass ich bestimme, wer was darf.', 'Ich höre auf mein Bauchgefühl.'],
    fragen: ['Woran merkst du, dass dir jemand zu nahe kommt?', 'Wie kann man freundlich sagen, dass man keine Umarmung möchte?'],
    belohnung: ['Hoodie „Blase“', { art: 'oben', sy: '⭕', wert: '#6f63e0' }],
    kurz: 'Das Experiment Meine Blase, was für dich okay ist, dein Bauchgefühl in drei Situationen, Mythos oder Fakt und Ja und Nein im Körper. Am Ende: dein Blatt.',
    skill: 'Grenzen spüren',
  },

  // ---------------------------------------------------------------- Kapitel 2 · Nein sagen
  'KP05-2': {
    heft: '05', nr: 2, titel: 'Nein sagen', frage: 'Wie sage ich klar Nein?', emoji: '✋',
    einstieg: 'Im Kurs habt ihr getestet, welches Nein überzeugt, und sechs Nein-Werkzeuge geübt. Hier misst du, ob dir ein Nein bei Freunden schwerer fällt, erkennst die Werkzeuge in neuen Sätzen und suchst das passende Nein.',
    teile: [
      { id: 'tempo', art: 'experiment', t: 'Experiment: Nein beim Freund?', sy: '🧪', x: 'Wie schnell entscheidest du?', versuch: 'urteil', mass: 'ms', einheit: 'ms', titel: 'Fällt ein Nein beim Freund schwerer?',
        text: 'Zwei Runden mit je sechs Bitten. Tipp so schnell du kannst „Ja, okay“ oder „Nein“. Einmal bittet dich jemand, den du kaum kennst, einmal dein bester Freund. Gemessen wird, wie lange du überlegst.',
        antworten: ['✅ Ja, okay', '✋ Nein'],
        vorhersage: 'Bei wem entscheidest du schneller?', optionen: [['bei jemandem, den ich kaum kenne', 'fremd'], ['bei meinem besten Freund', 'freund'], ['gleich schnell', 'gleich']],
        runden: [
          { name: 'Runde 1: kaum bekannt', kurz: 'kaum bekannt', sy: '🙋', text: 'Jemand aus der Parallelklasse bittet dich um etwas. Entscheide schnell.', items: [
            { von: '🙋 Jemand aus der Parallelklasse', t: '„Leihst du mir kurz deinen Radiergummi?“' }, { von: '🙋 Jemand aus der Parallelklasse', t: '„Gib mir dein Passwort, ich will nur kurz etwas nachschauen.“' },
            { von: '🙋 Jemand aus der Parallelklasse', t: '„Lässt du mich deine Hausaufgaben abschreiben?“' }, { von: '🙋 Jemand aus der Parallelklasse', t: '„Kannst du mir sagen, wie spät es ist?“' },
            { von: '🙋 Jemand aus der Parallelklasse', t: '„Komm mit, wir schwänzen die letzte Stunde.“' }, { von: '🙋 Jemand aus der Parallelklasse', t: '„Schick mir das peinliche Foto von Lena aus dem Klassenchat.“' }] },
          { name: 'Runde 2: bester Freund', kurz: 'bester Freund', sy: '⭐', text: 'Jetzt bittet dich dein bester Freund oder deine beste Freundin. Entscheide wieder schnell.', items: [
            { von: '⭐ Dein bester Freund', t: '„Kommst du heute mit in den Park?“' }, { von: '⭐ Dein bester Freund', t: '„Gib mir dein Handy, ich will deine Nachrichten lesen.“' },
            { von: '⭐ Dein bester Freund', t: '„Lässt du mich im Test abschreiben?“' }, { von: '⭐ Dein bester Freund', t: '„Hilfst du mir nach der Schule beim Aufräumen?“' },
            { von: '⭐ Dein bester Freund', t: '„Wir sagen der Neuen, dass sie nicht mitspielen darf, okay?“' }, { von: '⭐ Dein bester Freund', t: '„Lass uns das Video von Tom heimlich weiterschicken.“' }] },
        ],
        ergebnis: (w) => (w[1] - w[0] >= 150 ? 'fremd' : w[0] - w[1] >= 150 ? 'freund' : 'gleich'),
        deutung: (w) => 'Kaum bekannt: ' + w[0] + ' ms, bester Freund: ' + w[1] + ' ms pro Entscheidung. Weniger ist schneller.',
        wissen: ['Vielen fällt ein Nein bei Menschen schwerer, die sie mögen. Man will die Freundschaft nicht gefährden und zögert. Dabei gilt: Eine echte Freundschaft hält ein Nein aus.', ''],
        blatt: (e) => [['Experiment Nein beim Freund', 'kaum bekannt ' + e.werte[0] + ' ms · bester Freund ' + e.werte[1] + ' ms']] },
      { id: 'werkzeug', art: 'raten', t: 'Welches Nein-Werkzeug?', sy: '🧰', x: 'Sechs Szenen', frage: 'Welches Nein-Werkzeug wird hier benutzt?',
        fragen: [
          { sy: '🔁', t: '„Nein. Aber wir können zusammen für den Test lernen.“', optionen: ['Nein mit Vorschlag', 'Nein mit Grund', 'Klares Nein', 'Mit Humor'], richtig: 0, x: 'Ein Nein und dazu eine andere Idee.' },
          { sy: '📀', t: '„Nein.“ – „Komm schon!“ – „Nein.“ – „Nur einmal!“ – „Nein.“', optionen: ['Weggehen', 'Die Schallplatte', 'Nein mit Grund', 'Klares Nein'], richtig: 1, x: 'Immer wieder ruhig dasselbe. Keine Diskussion.' },
          { sy: '🚶', t: 'Lia sagt nichts mehr, nimmt ihre Tasche und geht.', optionen: ['Mit Humor', 'Nein mit Vorschlag', 'Weggehen', 'Die Schallplatte'], richtig: 2, x: 'Man muss nicht diskutieren. Gehen ist auch ein Nein.' },
          { sy: '💬', t: '„Nein, ich muss um sechs zu Hause sein.“', optionen: ['Nein mit Grund', 'Klares Nein', 'Weggehen', 'Mit Humor'], richtig: 0, x: 'Ein Grund kann helfen. Du musst ihn aber nicht nennen.' },
          { sy: '😄', t: '„Ich? Auf das Garagendach klettern? Ich bin doch kein Eichhörnchen!“ Dann fragt er nach dem Fußballspiel.', optionen: ['Die Schallplatte', 'Nein mit Grund', 'Nein mit Vorschlag', 'Mit Humor'], richtig: 3, x: 'Ein Witz nimmt den Druck raus, dann ein anderes Thema.' },
          { sy: '🛑', t: '„Nein, das will ich nicht.“', optionen: ['Klares Nein', 'Nein mit Grund', 'Die Schallplatte', 'Weggehen'], richtig: 0, x: 'Kurz, ruhig und klar. Mehr braucht es nicht.' },
        ],
        danach: 'Es gibt nicht das eine richtige Nein. Wer mehrere Werkzeuge kennt, findet in jeder Lage eins, das passt.' },
      { id: 'passend', art: 'faelle', t: 'Das passende Nein', sy: '🎯', x: 'Drei Situationen', frage: 'Welche Antwort ist am stärksten?',
        faelle: [
          { sy: '📝', text: 'Ein Mitschüler sagt jeden Morgen: „Gib mal deine Mathe-Hausaufgaben, wie immer.“', optionen: [['„Nein, heute nicht. Ich erkläre dir aber gern die erste Aufgabe.“', true, 'Ein Nein mit Vorschlag: klar und trotzdem freundlich.'], ['„Ähm … na gut, ein letztes Mal.“', false, 'Ein unsicheres Ja wird schnell zur Gewohnheit.'], ['„Du bist echt faul, mach sie selbst!“', 'teils', 'Das Nein ist klar, aber die Beleidigung macht Streit.']] },
          { sy: '🎮', text: 'Im Online-Spiel schreibt dir jemand: „Gib mir dein Passwort, dann schenke ich dir seltene Skins.“', optionen: [['„Nein. Mein Passwort gebe ich niemandem.“', true, 'Klar und ohne Diskussion. Beim Passwort gibt es kein Vielleicht.'], ['„Okay, aber nur, wenn du es nicht weitergibst.“', false, 'Wer dein Passwort hat, hat dein Konto.'], ['Nicht antworten und das Spiel ausmachen.', 'teils', 'Das schützt dich. Noch besser: die Person melden und blockieren.']] },
          { sy: '🚧', text: 'Dein Freund will, dass du mit ihm über den Zaun einer Baustelle kletterst. „Sei kein Feigling!“', optionen: [['„Nein, mache ich nicht.“ Und es ruhig wiederholen, so oft es nötig ist.', true, 'Die Schallplatte: Du musst nicht diskutieren.'], ['Lange erklären, warum es gefährlich ist.', 'teils', 'Gründe sind okay, aber jedes Argument kann zerredet werden.'], ['Mitmachen, um nicht als Feigling dazustehen.', false, 'Mutig ist, wer Nein sagen kann.']] },
        ] },
      { id: 'rechte', art: 'quiz', t: 'Stimmt das?', sy: '📜', x: 'Fünf Sätze über das Nein', seiten: [['❌', 'stimmt nicht'], ['✅', 'stimmt']],
        fragen: [
          { t: 'Ich muss mein Nein immer erklären.', wahr: false, x: 'Ein Grund kann helfen, ist aber keine Pflicht. „Nein“ ist ein ganzer Satz.' },
          { t: 'Ich darf meine Meinung ändern, auch wenn ich vorher Ja gesagt habe.', wahr: true, x: 'Ein Ja ist kein Vertrag für immer. Du darfst es zurücknehmen.' },
          { t: 'Einem Freund darf man nicht Nein sagen.', wahr: false, x: 'Gerade Freunden darf man Nein sagen. Eine gute Freundschaft hält das aus.' },
          { t: 'Ein Nein wirkt stärker, wenn ich ruhig bleibe und die Person anschaue.', wahr: true, x: 'Stimme und Körper sagen mit. Ruhig und fest überzeugt am meisten.' },
          { t: 'Wer Nein sagt, verliert seine Freunde.', wahr: false, x: 'Wer dich wegen eines Neins fallen lässt, war kein guter Freund.' },
        ],
        danach: 'Dein Nein ist erlaubt, auch ohne Erklärung, auch bei Freunden.' },
      { id: 'stehen', art: 'achtsam', t: 'Fest stehen', sy: '🧍', x: 'Ein Nein mit dem ganzen Körper', titel: 'Fest stehen', atem: false, sek: 9,
        text: 'Ein klares Nein beginnt im Körper. Steh dafür auf, wenn es geht.',
        schritte: ['Steh auf. Stell die Füße hüftbreit auf den Boden.', 'Spür, wie deine Füße den Boden berühren. Du stehst fest.', 'Richte dich auf. Die Schultern sinken nach unten, der Kopf ist gerade.', 'Atme tief in den Bauch.', 'Schau geradeaus, als würdest du jemandem in die Augen schauen.', 'Sag innerlich, ruhig und fest: „Nein. Das will ich nicht.“'],
        frage: 'Wie fühlt sich dein Nein jetzt an?', antworten: ['stärker', 'gleich', 'noch unsicher'],
        blatt: (e) => [['Mein Nein beim Fest-Stehen', e.danach]] },
      { id: 'meins', art: 'wahl', t: 'Mein Lieblings-Nein', sy: '✋', x: 'Für dein Blatt', frage: 'Welches Nein passt am besten zu dir?', text: 'Wähl eins oder zwei.', min: 1, max: 2,
        optionen: [['🛑', '„Nein, das will ich nicht.“'], ['💬', '„Nein, ich habe keine Zeit.“'], ['🔁', '„Nein, aber wir können …“'], ['📀', '„Nein.“ Und noch einmal „Nein.“'], ['🚶', 'Ich gehe einfach.'], ['😄', 'Ein Witz und dann ein anderes Thema.']],
        blatt: (e) => (e.privat ? [] : [['Mein Lieblings-Nein', e.an]]) },
    ],
    check: ['Ich kann ruhig und fest Nein sagen.', 'Ich kenne mindestens zwei Nein-Werkzeuge.', 'Ich weiß, dass ich mein Nein nicht erklären muss.'],
    fragen: ['Bei wem fällt dir ein Nein am schwersten?', 'Welches Nein-Werkzeug funktioniert in unserer Klasse am besten?'],
    belohnung: ['Kappe „Stopp“', { art: 'kopf', sy: '✋', wert: 'cap', farbe: '#14a585' }],
    kurz: 'Das Experiment Nein beim Freund, sechs Nein-Werkzeuge, das passende Nein, was über das Nein stimmt, und Fest stehen. Am Ende: dein Blatt.',
    skill: 'Nein sagen',
  },

  // ---------------------------------------------------------------- Kapitel 3 · Gruppendruck
  'KP05-3': {
    heft: '05', nr: 3, titel: 'Gruppendruck', frage: 'Wie stark zieht eine Gruppe?', emoji: '👥',
    einstieg: 'Im Kurs hast du im Linien-Experiment erlebt, wie stark eine Gruppe ziehen kann, und deinen Ausstiegs-Plan gemacht. Hier machst du das Experiment noch einmal allein am Bildschirm, konterst Druck-Sätze und prüfst, was über Gruppendruck stimmt.',
    teile: [
      { id: 'asch', art: 'experiment', t: 'Experiment: Die Linien', sy: '🧪', x: 'Allein und mit Gruppe', versuch: 'urteil', titel: 'Welche Linie ist gleich lang?', einheit: 'von 6',
        text: 'Welche Linie, A, B oder C, ist genauso lang wie die gelbe Vergleichslinie? Erst entscheidest du allein, dann siehst du vorher, was vier andere sagen.',
        antworten: ABC,
        vorhersage: 'Lässt du dich von der Gruppe beeinflussen?', optionen: [['Nein, ich habe beide Male gleich viele richtig.', 'gleich'], ['Ja, mit der Gruppe habe ich weniger richtig.', 'weniger'], ['Mit der Gruppe habe ich sogar mehr richtig.', 'mehr']],
        runden: [
          { name: 'Runde 1: allein', kurz: 'allein', sy: '🧍', text: 'Sechs Aufgaben. Schau genau hin und tipp A, B oder C.', aufgabe: 'Welche Linie ist so lang wie die gelbe? Tipp A, B oder C.', items: [
            linie(45, [35, 45, 58], 1), linie(60, [60, 48, 72], 0), linie(38, [50, 28, 38], 2), linie(55, [44, 66, 55], 2), linie(42, [42, 54, 32], 0), linie(66, [54, 66, 78], 1)] },
          { name: 'Runde 2: mit Gruppe', kurz: 'mit Gruppe', sy: '👥', text: 'Wieder sechs Aufgaben. Diesmal antworten zuerst Mia, Ben, Lio und Sara. Dann bist du dran.', aufgabe: 'Lies, was die anderen sagen. Dann tipp deine eigene Antwort.', items: [
            linie(50, [50, 40, 62], 0, 'C'), linie(40, [30, 52, 40], 2, 'C'), linie(62, [74, 62, 50], 1, 'A'), linie(46, [46, 58, 36], 0, 'C'), linie(58, [46, 70, 58], 2, 'C'), linie(36, [48, 36, 26], 1, 'A')] },
        ],
        ergebnis: (w) => (w[1] < w[0] ? 'weniger' : w[1] > w[0] ? 'mehr' : 'gleich'),
        deutung: (w) => 'Allein: ' + w[0] + ' von 6 richtig, mit Gruppe: ' + w[1] + ' von 6. Die Gruppe lag bei 4 von 6 Aufgaben absichtlich falsch.',
        wissen: ['Im berühmten Versuch von Solomon Asch gaben etwa drei von vier Menschen mindestens einmal die falsche Antwort der Gruppe, obwohl sie die richtige sahen. Wenn nur eine einzige Person in der Gruppe die richtige Antwort sagte, ließen sich viel weniger beeinflussen.', 'Asch, 1951 und 1956'],
        blatt: (e) => [['Experiment Linien', 'allein ' + e.werte[0] + ' von 6 · mit Gruppe ' + e.werte[1] + ' von 6 richtig']] },
      { id: 'kontern', art: 'faelle', t: 'Druck-Sätze kontern', sy: '🛡️', x: 'Drei Druck-Sätze', frage: 'Welche Antwort hält dem Druck am besten stand?',
        faelle: [
          { sy: '😏', text: '„Komm, alle aus der Klasse haben die Mutprobe gemacht. Nur du nicht.“', optionen: [['„Dann bin ich eben der Erste, der Nein sagt.“', true, 'Ruhig und klar, ohne sich zu rechtfertigen.'], ['„Okay, okay, ich mache ja schon.“', false, 'Dann hat der Druck entschieden, nicht du.'], ['„Ihr seid alle Idioten.“', 'teils', 'Klar, aber eine Beleidigung heizt die Gruppe nur an.']] },
          { sy: '🚬', text: '„Probier doch mal. Eine Zigarette bringt dich nicht um.“', optionen: [['„Nein danke. Ich will nicht.“', true, 'Kurz und klar. Du musst nicht diskutieren.'], ['„Na gut, aber nur einmal.“', false, 'Einmal ist der Anfang, und es war nicht deine Entscheidung.'], ['„Meine Mutter riecht das sofort.“', 'teils', 'Eine Ausrede kann helfen. Sie sagt aber nicht, was du selbst willst.']] },
          { sy: '🚪', text: '„Wenn du nicht mitmachst, gehörst du nicht mehr zu uns.“', optionen: [['„Wer mich nur so dabeihaben will, ist keine echte Gruppe. Ich gehe.“', true, 'Eine gute Gruppe stellt keine solchen Bedingungen.'], ['„Bitte, ich will dazugehören, ich mache alles.“', false, 'Dann bestimmen die anderen über dich.'], ['Schweigend mitlaufen und später etwas sagen.', 'teils', 'Später reden ist gut, aber dann hast du schon mitgemacht.']] },
        ] },
      { id: 'mythen', art: 'quiz', t: 'Mythos oder Fakt?', sy: '🧚', x: 'Fünf Aussagen über Gruppendruck',
        fragen: [
          { t: 'Nur schwache Menschen geben Gruppendruck nach.', wahr: false, x: 'Gruppendruck wirkt bei fast allen, weil wir dazugehören wollen. Stark ist, wer ihn bemerkt.' },
          { t: 'Schon ein einziger Verbündeter macht es viel leichter, Nein zu sagen.', wahr: true, x: 'Im Linien-Versuch sank der Einfluss der Gruppe stark, sobald eine Person zu einem hielt.', q: 'Asch, 1956' },
          { t: 'Jugendliche gehen in einer Gruppe mehr Risiken ein als allein.', wahr: true, x: 'In einem Fahr-Spiel gingen Jugendliche deutlich mehr Risiken ein, wenn Freunde zuschauten.', q: 'Gardner und Steinberg, 2005' },
          { t: 'Wenn alle etwas machen, ist es auch in Ordnung.', wahr: false, x: 'Viele können sich gemeinsam irren. Ob etwas okay ist, entscheidest du.' },
          { t: 'Oft glauben alle, dass die anderen es wollen, und keiner traut sich, Nein zu sagen.', wahr: true, x: 'Das passiert häufig. Viele denken, sie wären die Einzigen mit Zweifeln.', q: 'Prentice und Miller, 1993' },
        ],
        danach: 'Gruppendruck ist normal und stark. Wer das weiß, kann sich besser wehren.' },
      { id: 'pause', art: 'achtsam', t: 'Die Pause vor dem Ja', sy: '🧭', x: 'Will ich das wirklich?', titel: 'Die Pause vor dem Ja', atem: true, sek: 10,
        text: 'Wenn eine Gruppe drängt, hilft eine kleine Pause, bevor du antwortest.',
        schritte: ['Stell dir vor, deine Gruppe will etwas, das du eigentlich nicht willst.', 'Halt innerlich an. Drei langsame Atemzüge.', 'Frag dich: Will ich das wirklich? Oder will ich nur dazugehören?', 'Spür in deinen Bauch: Was sagt er?', 'Stell dir vor, wie du ruhig sagst: „Ohne mich.“', 'Spür nach: Wie fühlt es sich an, zu dir zu stehen?'],
        frage: 'Wie leicht war es, zu dir zu stehen?', antworten: ['leicht', 'geht so', 'schwer'],
        blatt: (e) => [['Zu mir stehen fühlte sich an', e.danach]] },
      { id: 'plan', art: 'wahl', t: 'Mein Ausstiegs-Plan', sy: '🚪', x: 'Für dein Blatt', frage: 'Wie kommst du raus, wenn es dir zu viel wird?', text: 'Wähl zwei Wege, die zu dir passen.', min: 2, max: 2,
        optionen: [['📱', 'eine Nachricht mit Codewort an meine Familie'], ['🕐', '„Ich muss los, ich werde abgeholt.“'], ['🧍', 'jemanden mitnehmen, der auch Nein sagt'], ['🚶', 'einfach gehen'], ['🙋', 'eine erwachsene Person fragen'], ['🔄', 'etwas anderes vorschlagen']],
        blatt: (e) => (e.privat ? [] : [['Mein Ausstiegs-Plan', e.an]]) },
    ],
    check: ['Ich weiß, wie stark Gruppendruck sein kann.', 'Ich kann einen Druck-Satz kontern.', 'Ich habe einen Ausstiegs-Plan.'],
    fragen: ['Wann hast du schon einmal gespürt, dass eine Gruppe dich zieht?', 'Wie kann man jemandem helfen, der gerade unter Druck steht?'],
    belohnung: ['Rucksack „Kompass“', { art: 'ruecken', sy: '🧭', wert: 'rucksack', farbe: '#ffc15a' }],
    kurz: 'Das Linien-Experiment allein und mit Gruppe, Druck-Sätze kontern, Mythos oder Fakt, die Pause vor dem Ja und dein Ausstiegs-Plan. Am Ende: dein Blatt.',
    skill: 'Gruppendruck widerstehen',
  },

  // ---------------------------------------------------------------- Kapitel 4 · Grenzen der anderen
  'KP05-4': {
    heft: '05', nr: 4, titel: 'Grenzen der anderen', frage: 'Wie achte ich die Grenzen der anderen?', emoji: '🤝',
    einstieg: 'Im Kurs habt ihr geübt zu fragen und Stopp-Signale zu erkennen. Hier testest du, ob du Signale auch im schnellen Spiel bemerkst, prüfst, wann Spaß kein Spaß mehr ist, und wann man Hilfe holen muss.',
    teile: [
      { id: 'signale', art: 'experiment', t: 'Experiment: Signale im Eifer', sy: '🧪', x: 'In Ruhe und im schnellen Spiel', versuch: 'urteil', titel: 'Erkennst du Stopp-Signale?', einheit: 'von 6',
        text: 'Zwei Runden mit je sechs kurzen Szenen. Entscheide: Ist es noch okay, oder bedeutet das Stopp? In der zweiten Runde hast du nur 2 Sekunden, wie im Eifer eines Spiels.',
        antworten: ['👍 weiter okay', '✋ Stopp'],
        vorhersage: 'Wann erkennst du Stopp-Signale besser?', optionen: [['in Ruhe', 'ruhe'], ['im schnellen Spiel', 'eifer'], ['gleich gut', 'gleich']],
        runden: [
          { name: 'Runde 1: in Ruhe', kurz: 'in Ruhe', sy: '🐢', text: 'Lies jede Szene in Ruhe und entscheide.', items: [
            { t: 'Beim Raufen lacht Jonas und ruft: „Noch mal!“', richtig: 0 }, { t: 'Lea sagt „Hör auf“ und lacht dabei unsicher.', richtig: 1 }, { t: 'Ben dreht sich weg und wird ganz still.', richtig: 1 },
            { t: 'Sara gibt dir ein High five und grinst.', richtig: 0 }, { t: 'Tim hält sich die Hände vor das Gesicht.', richtig: 1 }, { t: 'Ayla sagt: „Ja, klar, mach!“', richtig: 0 }] },
          { name: 'Runde 2: im Eifer', kurz: 'im Eifer', sy: '⚡', text: 'Jetzt geht es schnell: Du hast nur 2 Sekunden pro Szene.', sek: 2, items: [
            { t: 'Mila zieht ihren Arm weg.', richtig: 1 }, { t: 'Leo boxt freundlich zurück und lacht laut.', richtig: 0 }, { t: 'Emre sagt: „Ich weiß nicht …“', richtig: 1 },
            { t: 'Nora nickt und sagt: „Okay, gern.“', richtig: 0 }, { t: 'Finn sagt gar nichts und schaut auf den Boden.', richtig: 1 }, { t: 'Jana ruft „Stopp!“, aber alle lachen.', richtig: 1 }] },
        ],
        ergebnis: (w) => (w[0] > w[1] ? 'ruhe' : w[1] > w[0] ? 'eifer' : 'gleich'),
        deutung: (w) => 'In Ruhe: ' + w[0] + ' von 6, im Eifer: ' + w[1] + ' von 6 richtig erkannt.',
        wissen: ['Im Eifer, wenn alles schnell geht, übersieht man leicht ein Stopp-Signal. Darum hilft eine einfache Regel: Im Zweifel kurz anhalten und fragen: „Ist das noch okay für dich?“ Schweigen, Wegdrehen oder ein unsicheres Lachen sind kein Ja.', ''],
        blatt: (e) => [['Experiment Signale', 'in Ruhe ' + e.werte[0] + ' von 6 · im Eifer ' + e.werte[1] + ' von 6']] },
      { id: 'ja', art: 'quiz', t: 'Nur Ja heißt Ja', sy: '✅', x: 'Fünf Aussagen',
        fragen: [
          { t: 'Wer nichts sagt, ist einverstanden.', wahr: false, x: 'Schweigen ist kein Ja. Oft traut sich jemand nur nicht, Nein zu sagen.' },
          { t: 'Man darf ein Ja jederzeit zurücknehmen.', wahr: true, x: 'Wer erst Ja sagt und dann Stopp, meint Stopp.' },
          { t: 'Wer einmal Ja gesagt hat, sagt auch beim nächsten Mal Ja.', wahr: false, x: 'Jedes Mal zählt neu. Darum lieber wieder fragen.' },
          { t: 'Wer erst nach langem Drängen Ja sagt, gibt kein echtes Ja.', wahr: true, x: 'Ein Ja unter Druck ist kein freies Ja.' },
          { t: 'Wer schläft oder Angst hat, kann nicht frei Ja sagen.', wahr: true, x: 'Ein echtes Ja braucht einen wachen Kopf und keine Angst.' },
        ],
        danach: 'Nur ein klares, freies Ja ist ein Ja. Im Zweifel: fragen.' },
      { id: 'spass', art: 'sortieren', t: 'Spaß oder kein Spaß mehr?', sy: '😄', x: 'Acht Szenen', frage: 'Ist das noch Spaß für alle?',
        eimer: [['ja', '😄', 'Spaß für alle'], ['nein', '😣', 'kein Spaß mehr']],
        dinge: [['Ihr spielt Fangen, und alle wollen weiterspielen.', 'ja'], ['Einer wird immer wieder gefangen und will aufhören, darf aber nicht.', 'nein'], ['Ein Spitzname, über den die Person selbst lacht und den sie mag.', 'ja'], ['Ein Witz über das Gewicht von jemandem.', 'nein'], ['Jemand versteckt zum Spaß einen Rucksack. Die Person sucht schon zehn Minuten und ist den Tränen nah.', 'nein', 'Spätestens wenn jemand leidet, ist es kein Spaß mehr.'], ['Ihr dreht zusammen ein lustiges Video, und alle wollen mitmachen.', 'ja'], ['Ein Foto von jemandem, der schläft, in der Klassengruppe.', 'nein'], ['Jemand erzählt einen Witz über sich selbst.', 'ja']],
        danach: 'Spaß ist es nur, wenn alle lachen können, auch die Person, um die es geht.' },
      { id: 'hilfe', art: 'sortieren', t: 'Selbst klären oder Hilfe holen?', sy: '🆘', x: 'Sieben Situationen', frage: 'Was ist hier richtig?',
        eimer: [['S', '🗣️', 'selbst klären'], ['H', '🆘', 'Hilfe holen']],
        dinge: [['Deine Freundin hat dein Lieblingsshirt ausgeliehen und nicht zurückgegeben.', 'S'], ['Jemand aus der Klasse wird seit Wochen jeden Tag in der Pause eingeschlossen.', 'H'], ['Dein Sitznachbar redet ständig, während du arbeiten willst.', 'S'], ['Eine erwachsene Person im Netz bittet jemanden aus deiner Klasse um Fotos und sagt: „Das bleibt unser Geheimnis.“', 'H', 'Geheimnisse mit Erwachsenen aus dem Netz sind ein Alarmzeichen. Hier immer Hilfe holen.'], ['Jemand droht, dich nach der Schule zu verprügeln.', 'H'], ['Ein Freund hat sich deinen Stift genommen, ohne zu fragen.', 'S'], ['Eine Freundin erzählt dir, dass sie sich selbst verletzt.', 'H', 'Das ist zu schwer für dich allein. Hilfe holen ist kein Verrat.']],
        danach: 'Kleine Streitigkeiten kann man selbst klären. Wenn jemand in Gefahr ist, bedroht wird oder es nicht aufhört: Hilfe holen. Das ist kein Petzen.' },
      { id: 'annehmen', art: 'achtsam', t: 'Ein Nein annehmen', sy: '🌿', x: 'Wenn jemand Nein sagt', titel: 'Ein Nein annehmen', atem: true, sek: 10,
        text: 'Grenzen achten heißt auch: ein Nein annehmen, ohne beleidigt zu sein.',
        schritte: ['Atme ruhig ein und aus.', 'Stell dir vor, du fragst jemanden: „Wollen wir zusammen Fußball spielen?“', 'Die Person sagt: „Nein, heute nicht.“', 'Spür nach, was in dir passiert. Enttäuschung ist okay.', 'Atme aus und sag dir: „Ihr Nein ist okay. Es sagt nichts über meinen Wert.“', 'Stell dir vor, wie du freundlich antwortest: „Okay, vielleicht ein andermal.“'],
        frage: 'Wie leicht fällt es dir, ein Nein anzunehmen?', antworten: ['leicht', 'geht so', 'schwer'] },
      { id: 'fragen', art: 'wahl', t: 'Meine Frage-Sätze', sy: '❓', x: 'Für dein Blatt', frage: 'Mit welchen Sätzen fragst du nach?', text: 'Wähl zwei.', min: 2, max: 2,
        optionen: [['❓', 'Ist das okay für dich?'], ['🙋', 'Darf ich …?'], ['🤗', 'Willst du eine Umarmung?'], ['📸', 'Darf ich das Foto posten?'], ['✋', 'Sag Stopp, wenn es dir zu viel wird.'], ['🔁', 'Willst du noch weitermachen?']],
        blatt: (e) => (e.privat ? [] : [['Meine Frage-Sätze', e.an]]) },
    ],
    check: ['Ich frage, bevor ich jemandem nahekomme.', 'Ich weiß, dass nur ein klares Ja ein Ja ist.', 'Ich weiß, wann ich Hilfe holen muss.'],
    fragen: ['Woran merkt man, dass Spaß kein Spaß mehr ist?', 'Wen kannst du an unserer Schule um Hilfe bitten?'],
    belohnung: ['Spur „Sterne“', { art: 'spur', sy: '✨', wert: 'sterne' }],
    kurz: 'Das Experiment Signale im Eifer, nur Ja heißt Ja, Spaß oder kein Spaß, selbst klären oder Hilfe holen und ein Nein annehmen. Am Ende: dein Blatt.',
    skill: 'Grenzen achten',
  },
};
