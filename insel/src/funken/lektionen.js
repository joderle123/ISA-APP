// Funkenreich: Platzhalter-Lektionen für den Lernpfad (Prototyp). Echte Kurse (src/lycee/kurs) werden später angeschlossen.
// Jede Frage: f = Frage, a = Antworten, r = Nummer der richtigen Antwort, e = Erklärung (kurz, „du“).
export const LEKTIONEN = {
  gefuehle: { titel: 'Gefühle erkennen', fragen: [
    { f: 'Lea wird rot, ihr Herz klopft schnell. Sie soll gleich vor der Klasse sprechen. Was fühlt sie wohl?', a: ['Langeweile', 'Aufregung oder Angst', 'Müdigkeit'], r: 1, e: 'Herzklopfen und rotes Gesicht zeigen oft Aufregung oder Angst.' },
    { f: 'Woran kannst du Gefühle bei anderen erkennen?', a: ['Nur an dem, was sie sagen', 'An Gesicht, Stimme und Körper', 'Gar nicht'], r: 1, e: 'Gesicht, Stimme und Haltung verraten viel. Fragen hilft auch.' },
    { f: 'Tom ballt die Fäuste und atmet schnell. Welches Gefühl passt?', a: ['Wut', 'Freude', 'Ruhe'], r: 0, e: 'Geballte Fäuste und schneller Atem passen oft zu Wut.' },
    { f: 'Ist es in Ordnung, traurig zu sein?', a: ['Nein, das ist schwach', 'Ja, alle Gefühle sind normal', 'Nur bei Kindern'], r: 1, e: 'Alle Gefühle sind normal. Wichtig ist, wie du damit umgehst.' },
  ] },
  grenzen: { titel: 'Grenzen', fragen: [
    { f: 'Jemand nimmt immer wieder dein Handy, obwohl du „Nein“ sagst. Was ist das?', a: ['Ein Spaß', 'Deine Grenze wird nicht beachtet', 'Normal unter Freunden'], r: 1, e: 'Wenn ein Nein nicht beachtet wird, wird eine Grenze verletzt.' },
    { f: 'Wie kannst du eine Grenze klar zeigen?', a: ['Leise murmeln und weggucken', 'Ruhig und deutlich „Stopp, das will ich nicht“ sagen', 'Sofort zuschlagen'], r: 1, e: 'Ruhig und deutlich sprechen wirkt am besten.' },
    { f: 'Deine Freundin sagt: „Ich will heute nicht reden.“ Was tust du?', a: ['Ich respektiere das', 'Ich frage zehnmal nach', 'Ich bin beleidigt'], r: 0, e: 'Auch andere haben Grenzen. Respekt heißt, sie zu achten.' },
  ] },
  mobbing: { titel: 'Mobbing', fragen: [
    { f: 'Was ist Mobbing?', a: ['Ein einmaliger Streit', 'Jemand wird immer wieder absichtlich fertiggemacht', 'Ein Witz unter Freunden'], r: 1, e: 'Mobbing passiert immer wieder, mit Absicht, oft von mehreren.' },
    { f: 'Du siehst, wie ein Mitschüler im Chat ausgelacht wird. Was hilft?', a: ['Mitlachen', 'Nichts tun', 'Nicht mitmachen und einer Lehrkraft oder Vertrauensperson Bescheid sagen'], r: 2, e: 'Nicht mitmachen und Hilfe holen ist mutig und richtig.' },
    { f: 'Ist Hilfe holen „petzen“?', a: ['Ja', 'Nein, Hilfe holen schützt jemanden', 'Nur manchmal'], r: 1, e: 'Petzen will jemandem schaden. Hilfe holen schützt jemanden.' },
    { f: 'Was kannst du der betroffenen Person sagen?', a: ['„Du bist selbst schuld.“', '„Ich bin auf deiner Seite.“', '„Stell dich nicht so an.“'], r: 1, e: 'Zu zeigen, dass jemand nicht allein ist, hilft sehr.' },
  ] },
  mathe1: { titel: 'Mathe Modul 1: Rechnen mit Gold', fragen: [
    { f: 'Ein Heiltrank kostet 12 Gold. Wie viel kosten 3 Tränke?', a: ['24', '36', '32'], r: 1, e: '3 × 12 = 36.' },
    { f: 'Du hast 50 Gold und kaufst eine Pizza für 20 Gold. Wie viel bleibt?', a: ['30', '25', '70'], r: 0, e: '50 − 20 = 30.' },
    { f: 'Ein Monster gibt 16 EP. Wie viele brauchst du für 96 EP?', a: ['5', '6', '8'], r: 1, e: '96 : 16 = 6.' },
    { f: 'Deine Waffe macht 10 Schaden. Mit +20 % sind das …', a: ['12', '20', '30'], r: 0, e: '20 % von 10 sind 2. 10 + 2 = 12.' },
  ] },
};
