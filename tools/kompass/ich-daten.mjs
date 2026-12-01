// KOMPASS #01 „Ich“ – Inhalte für Heft, Karten und Lehrer-Ablauf.
// Fassung 2 (1.12.2026, nach Feedback): vier Kapitel à Doppelstunde – 1 Wer bin ich? 2 Was brauche ich? 3 Was kann ich? 4 Was ist mir wichtig?
// Auftrag 1.12.2026: neu gestaltet nach der Auswahl im „Baukasten Thema Ich“ (Ton persönlich und warm, ohne Geschichten,
// ohne Tanks, kompakt + Karten). Begriffe und Quellen stehen nur im Lehrerteil, das Heft bleibt praktisch.

// Gefühlsfamilien für die Gefühlskarten (die Farben stammen aus dem ersten Entwurf mit Mood Meter)
export const FELDER = {
  gelb: { name: 'gelb', lage: 'viel Energie · angenehm', farbe: '#f2c230', zart: '#fdf2c9' },
  rot: { name: 'rot', lage: 'viel Energie · unangenehm', farbe: '#e0533d', zart: '#fadcd5' },
  blau: { name: 'blau', lage: 'wenig Energie · unangenehm', farbe: '#3d7fc4', zart: '#dbe8f6' },
  gruen: { name: 'grün', lage: 'wenig Energie · angenehm', farbe: '#3e9e62', zart: '#dcefe2' },
};

export const GEFUEHLE = [
  { f: 'gelb', w: 'froh', e: '😊', s: 'Heute läuft es einfach.' },
  { f: 'gelb', w: 'stolz', e: '🏅', s: 'Das habe ich geschafft!' },
  { f: 'gelb', w: 'begeistert', e: '🤩', s: 'Wie cool ist das denn?' },
  { f: 'gelb', w: 'motiviert', e: '💪', s: 'Ich will loslegen.' },
  { f: 'gelb', w: 'neugierig', e: '🧐', s: 'Was passiert da wohl?' },
  { f: 'gelb', w: 'ausgelassen', e: '🥳', s: 'Ich könnte tanzen.' },
  { f: 'rot', w: 'wütend', e: '😠', s: 'Gleich platze ich.' },
  { f: 'rot', w: 'genervt', e: '🙄', s: 'Nicht schon wieder.' },
  { f: 'rot', w: 'gestresst', e: '😩', s: 'Alles auf einmal.' },
  { f: 'rot', w: 'nervös', e: '😬', s: 'Mein Bauch kribbelt.' },
  { f: 'rot', w: 'ängstlich', e: '😨', s: 'Was, wenn es schiefgeht?' },
  { f: 'rot', w: 'eifersüchtig', e: '😤', s: 'Warum der und nicht ich?' },
  { f: 'blau', w: 'traurig', e: '😢', s: 'Mir ist zum Weinen.' },
  { f: 'blau', w: 'enttäuscht', e: '😞', s: 'Ich hatte mir mehr erhofft.' },
  { f: 'blau', w: 'einsam', e: '😔', s: 'Keiner ist da.' },
  { f: 'blau', w: 'müde', e: '😴', s: 'Ich will nur noch liegen.' },
  { f: 'blau', w: 'gelangweilt', e: '🥱', s: 'Hier passiert nichts.' },
  { f: 'blau', w: 'verletzt', e: '💔', s: 'Das hat wehgetan.' },
  { f: 'gruen', w: 'ruhig', e: '🙂', s: 'Alles ist gerade okay.' },
  { f: 'gruen', w: 'entspannt', e: '😌', s: 'Kein Stress, kein Druck.' },
  { f: 'gruen', w: 'zufrieden', e: '👍', s: 'So passt es.' },
  { f: 'gruen', w: 'erleichtert', e: '😮‍💨', s: 'Puh, geschafft.' },
  { f: 'gruen', w: 'dankbar', e: '🙏', s: 'Gut, dass es dich gibt.' },
  { f: 'gruen', w: 'geborgen', e: '🤗', s: 'Hier bin ich sicher.' },
];

// Fünf Bedürfnis-Familien (Kapitel 2): Körper, Sicherheit, Miteinander, Ich selbst, Freude
export const FAMILIEN = {
  koerper: { b: 'K', t: 'Körper', e: '🛌', farbe: '#2f7fbf', zart: '#dceaf6', bsp: 'Schlaf, Essen, Bewegung, Ruhe' },
  sicherheit: { b: 'S', t: 'Sicherheit', e: '🛡️', farbe: '#6b7a8f', zart: '#e6eaf0', bsp: 'wissen, was kommt; keine Angst haben' },
  miteinander: { b: 'M', t: 'Miteinander', e: '👥', farbe: '#d4446c', zart: '#fbe3ea', bsp: 'dazugehören, Freunde, verstanden werden' },
  selbst: { b: 'I', t: 'Ich selbst', e: '🧭', farbe: '#5a4fcf', zart: '#eceafc', bsp: 'selbst entscheiden, etwas schaffen, Anerkennung' },
  freude: { b: 'F', t: 'Freude', e: '🎉', farbe: '#e08a0b', zart: '#fdf0d8', bsp: 'Spaß, Neues erleben, etwas Eigenes machen' },
};

export const BEDUERFNISSE = [
  { fam: 'koerper', w: 'Schlaf', e: '🛌', s: 'genug schlafen' },
  { fam: 'koerper', w: 'Essen und Trinken', e: '🍎', s: 'nicht hungrig, nicht durstig' },
  { fam: 'koerper', w: 'Bewegung', e: '🏃', s: 'raus, mich bewegen' },
  { fam: 'koerper', w: 'Ruhe', e: '🤫', s: 'Zeit ohne Lärm und Stress' },
  { fam: 'sicherheit', w: 'Sicherheit', e: '🛡️', s: 'keine Angst haben müssen' },
  { fam: 'sicherheit', w: 'Klarheit', e: '💡', s: 'verstehen, was los ist' },
  { fam: 'sicherheit', w: 'Ehrlichkeit', e: '🗣️', s: 'man sagt mir die Wahrheit' },
  { fam: 'miteinander', w: 'Dazugehören', e: '👥', s: 'Teil einer Gruppe sein' },
  { fam: 'miteinander', w: 'Freundschaft', e: '🤝', s: 'Menschen, denen ich vertraue' },
  { fam: 'miteinander', w: 'Verstanden werden', e: '👂', s: 'jemand hört mir richtig zu' },
  { fam: 'miteinander', w: 'Nähe', e: '🫂', s: 'jemand ist für mich da' },
  { fam: 'miteinander', w: 'Fairness', e: '⚖️', s: 'gerecht behandelt werden' },
  { fam: 'selbst', w: 'Selbst entscheiden', e: '🧭', s: 'selbst bestimmen dürfen' },
  { fam: 'selbst', w: 'Etwas schaffen', e: '🏆', s: 'etwas gut hinkriegen' },
  { fam: 'selbst', w: 'Anerkennung', e: '⭐', s: 'jemand sieht, was ich tue' },
  { fam: 'selbst', w: 'Respekt', e: '🙌', s: 'ernst genommen werden' },
  { fam: 'selbst', w: 'Freiraum', e: '🪁', s: 'Zeit und Platz für mich' },
  { fam: 'freude', w: 'Spaß', e: '😄', s: 'lachen, Quatsch machen' },
  { fam: 'freude', w: 'Abwechslung', e: '🎢', s: 'etwas Neues erleben' },
  { fam: 'freude', w: 'Kreativität', e: '🎨', s: 'etwas Eigenes machen' },
];

// 24 Charakterstärken (VIA-Klassifikation), in Schülersprache
export const STAERKEN = [
  { w: 'Neugier', e: '🔍', s: 'Du willst wissen, wie Dinge funktionieren.' },
  { w: 'Kreativität', e: '🎨', s: 'Du hast eigene Ideen und Lösungen.' },
  { w: 'Lernfreude', e: '📚', s: 'Du lernst gern etwas Neues dazu.' },
  { w: 'Nachdenken', e: '🤔', s: 'Du prüfst erst, bevor du dich entscheidest.' },
  { w: 'Guter Rat', e: '🧭', s: 'Andere fragen dich, was sie tun sollen.' },
  { w: 'Mut', e: '🦁', s: 'Du sagst etwas, auch wenn es schwer ist.' },
  { w: 'Ausdauer', e: '🏃', s: 'Du gibst nicht so schnell auf.' },
  { w: 'Ehrlichkeit', e: '🗣️', s: 'Du sagst, was stimmt, und bist echt.' },
  { w: 'Energie', e: '⚡', s: 'Du steckst andere mit deinem Schwung an.' },
  { w: 'Freundschaft', e: '❤️', s: 'Enge Freunde sind dir sehr wichtig.' },
  { w: 'Freundlichkeit', e: '🤝', s: 'Du hilfst anderen gern.' },
  { w: 'Gespür für andere', e: '👀', s: 'Du merkst, wie es anderen geht.' },
  { w: 'Teamgeist', e: '⚽', s: 'In einer Gruppe packst du mit an.' },
  { w: 'Fairness', e: '⚖️', s: 'Du behandelst alle gleich.' },
  { w: 'Führen', e: '🚩', s: 'Du kannst eine Gruppe gut anleiten.' },
  { w: 'Verzeihen', e: '🕊️', s: 'Du kannst anderen etwas vergeben.' },
  { w: 'Bescheidenheit', e: '🌾', s: 'Du musst nicht immer im Mittelpunkt stehen.' },
  { w: 'Vorsicht', e: '🛑', s: 'Du überlegst, bevor du etwas riskierst.' },
  { w: 'Selbstkontrolle', e: '🎯', s: 'Du kannst dich bremsen, wenn es nötig ist.' },
  { w: 'Sinn für Schönes', e: '🌅', s: 'Du siehst, was schön ist: Musik, Natur, Kunst.' },
  { w: 'Dankbarkeit', e: '🙏', s: 'Du merkst, wenn jemand dir Gutes tut.' },
  { w: 'Hoffnung', e: '🌱', s: 'Du glaubst daran, dass es besser wird.' },
  { w: 'Humor', e: '😄', s: 'Du bringst andere zum Lachen.' },
  { w: 'Halt im Glauben', e: '✨', s: 'Ein Glaube oder ein Sinn gibt dir Kraft.' },
];

export const WERTE = [
  { w: 'Familie', e: '🏠', s: 'die Menschen, mit denen ich lebe' },
  { w: 'Freundschaft', e: '🤝', s: 'gute Freunde haben' },
  { w: 'Liebe', e: '❤️', s: 'jemanden lieben, geliebt werden' },
  { w: 'Gesundheit', e: '🍏', s: 'fit und gesund sein' },
  { w: 'Geld', e: '💶', s: 'mir Dinge leisten können' },
  { w: 'Erfolg', e: '🏆', s: 'etwas erreichen' },
  { w: 'Spaß', e: '🎉', s: 'das Leben genießen' },
  { w: 'Freiheit', e: '🕊️', s: 'tun, was ich will' },
  { w: 'Sicherheit', e: '🛡️', s: 'keine Angst haben müssen' },
  { w: 'Ehrlichkeit', e: '🗣️', s: 'die Wahrheit sagen' },
  { w: 'Respekt', e: '🙌', s: 'alle mit Achtung behandeln' },
  { w: 'Gerechtigkeit', e: '⚖️', s: 'dass es fair zugeht' },
  { w: 'Helfen', e: '🤲', s: 'für andere da sein' },
  { w: 'Glaube', e: '✨', s: 'an etwas glauben' },
  { w: 'Abenteuer', e: '🧗', s: 'Neues wagen' },
  { w: 'Ruhe', e: '🌙', s: 'Zeit für mich' },
  { w: 'Anerkennung', e: '⭐', s: 'dass andere mich gut finden' },
  { w: 'Aussehen', e: '🪞', s: 'gut aussehen' },
  { w: 'Wissen', e: '📚', s: 'viel lernen und verstehen' },
  { w: 'Natur', e: '🌳', s: 'Umwelt und Tiere schützen' },
  { w: 'Sport', e: '🏀', s: 'trainieren, gewinnen' },
  { w: 'Treue', e: '🔒', s: 'zu jemandem halten' },
  { w: 'Kreativität', e: '🎨', s: 'Eigenes machen: Musik, Bilder …' },
  { w: 'Selbstständigkeit', e: '🧭', s: 'es allein schaffen' },
];

export const SITUATIONEN = [
  'Morgen ist ein Test. Deine Freunde schreiben: „Kommst du noch raus?“',
  'Im Klassenchat wird jemand ausgelacht. Alle schicken Lach-Smileys.',
  'Du machst beim Training einen Fehler. Der Trainer schimpft vor allen.',
  'Jemand Neues fragt, ob er sich in der Pause zu euch setzen darf.',
  'Du sollst morgen vor der Klasse etwas vorstellen.',
  'Deine Familie will am Samstag einen Ausflug machen. Du hast schon etwas mit Freunden ausgemacht.',
];

export const INNERE_STIMMEN = ['der Gemütliche', 'die Ehrgeizige', 'der Vorsichtige', 'die Mutige', 'der Coole', 'die Hilfsbereite'];

export const STATIONEN = [
  { b: 'A', t: 'Meine Stärken', zeit: '12 Minuten', mat: 'Stärkenkarten (1 Satz, offen auf dem Tisch), Heft Seite 6',
    schritte: ['Legt alle Stärkenkarten offen auf den Tisch. Lest sie leise durch.', 'Jeder nimmt sich bis zu drei Karten, die richtig gut zu ihm passen. Zwei wollen dieselbe? Dann teilt ihr sie und sagt euch, warum.', 'Schreib deine drei Stärken ins Heft. Und dazu: Wann hast du sie zuletzt gebraucht?', 'Legt die Karten zurück für die nächste Gruppe.'],
    extra: 'Such eine Karte für jemanden aus deiner Gruppe aus und sag ihm, warum sie passt.' },
  { b: 'B', t: 'Mein Identitätsmolekül', zeit: '12 Minuten', mat: 'Buntstifte, Heft Seite 7',
    schritte: ['In die Mitte kommt dein Name oder ein Zeichen für dich.', 'In die Kreise außen schreibst du Gruppen, zu denen du gehörst: Familie, Sprachen, Land, Wohnort, Verein, Musik, Games, Freunde … Du entscheidest, was du einträgst.', 'Mal den Kreis aus, der dir im Moment am wichtigsten ist.', 'Zeigt euch eure Moleküle, wenn ihr wollt: Welchen Kreis habt ihr gemeinsam?'],
    extra: 'Zeichne einen zweiten Ring: Welche Gruppe ist dir zu Hause wichtig, welche in der Schule?' },
  { b: 'C', t: 'Mein inneres Team', zeit: '12 Minuten', mat: 'Situationskarten, Buntstifte, Heft Seite 8',
    schritte: ['Zieh eine Situationskarte oder nimm eine eigene Situation.', 'Wer in dir redet mit? Zeichne drei oder vier Figuren und gib jeder eine Sprechblase.', 'Gib jeder Figur einen Namen, zum Beispiel „der Gemütliche“ oder „die Mutige“.', 'Beantworte die drei Fragen im Heft.'],
    extra: 'Lies einer Person aus deiner Gruppe deine Sprechblasen vor. Welche Stimme kennt sie auch?' },
  { b: 'D', t: 'Was ist mir wichtig?', zeit: '12 Minuten', mat: 'Wertekarten (2–3 Sätze), Heft Seite 7',
    schritte: ['Arbeitet zu zweit mit einem Kartensatz. Einer sortiert, der andere hört zu.', 'Sortiere in drei Stapel: sehr wichtig – wichtig – weniger wichtig.', 'Leg die fünf wichtigsten in eine Reihenfolge. Dein Partner fragt: „Warum ist das auf Platz 1?“', 'Dann tauscht ihr. Schreib deine fünf Werte ins Heft.'],
    extra: 'Welcher Wert fehlt bei den Karten? Schreib ihn auf eine leere Karte.' },
];

// Geprüfte Videos (Links per oEmbed geprüft am 1.12.2026; Inhalte bitte vor dem Einsatz selbst ansehen)
export const VIDEOS = {
  schlaf: { id: 'EZKbP2xV8yU', t: 'Müde in der Schule: Warum Teenies ausschlafen sollten', k: 'Quarks', d: '5:08', sp: 'Deutsch', wozu: 'Einstieg ins Wochenprotokoll' },
  moodmeter: { id: '4xbDQm-HOVc', t: 'Checking in on the Mood Meter', k: 'Yale Center for Emotional Intelligence', d: '1:41', sp: 'Englisch, sehr bildhaft', wozu: 'zeigt das Mood Meter in Bildern' },
  gfk: { id: 'Xwrs2IOc2pM', t: 'GFK3: Wolfs- und Giraffensprache', k: 'Michael Mittag', d: '3:31', sp: 'Deutsch', wozu: 'Hintergrund für Sie: Gefühl und Bedürfnis' },
  staerken: { id: 'CIkPomNfE90', t: 'Wie beeinflussen Charakterstärken unser Leben?', k: 'Stiftung Gesundheitswissen', d: '2:32', sp: 'Deutsch', wozu: 'Einstieg in die Stationen' },
  innteam: { id: 'wWTQZkD5FAQ', t: 'Alles steht Kopf – offizieller Trailer', k: 'Disney Deutschland', d: '2:12', sp: 'Deutsch', wozu: 'Einstieg in Station C: Stimmen im Kopf' },
  werte: { id: '32MDd-mfYFA', t: 'Lebensziele und Werte – Jugendliche erzählen', k: 'Styria vitalis', d: '4:01', sp: 'Deutsch', wozu: 'Gesprächsanlass zu Station D' },
  schulzvthun: { id: '09RIKYD83H4', t: 'Inneres Team Teil 1', k: 'Schulz von Thun Institut', d: '6:22', sp: 'Deutsch', wozu: 'Hintergrund für Sie' },
  bigfive: { id: 'GdDrlU9zZjI', t: 'Big Five: Film 1 – Das Fünf-Faktoren-Modell der Persönlichkeit', k: 'Hochschule Hannover', d: '3:50', sp: 'Deutsch', wozu: 'Hintergrund zu „Eher laut, eher leise?“' },
  cain: { id: 'c0KYU2j0TM4', t: 'The power of introverts (Susan Cain)', k: 'TED', d: '19:05', sp: 'Englisch, deutsche Untertitel', wozu: 'Hintergrund für Sie: die Stärken der Leisen' },
  antibias: { id: 't3Bvd8IOIh4', t: 'Die vier Ziele im Anti-Bias-Ansatz', k: 'FUMA Fachstelle Gender & Diversität NRW', d: '2:59', sp: 'Deutsch', wozu: 'Hintergrund zum Identitätsmolekül' },
  identitaet: { id: 'xs7GOpxBIaA', t: 'Unsicherheit, Selbstfindung & Identität', k: 'SRF Wissen', d: '10:53', sp: 'Deutsch (Schweiz)', wozu: 'Jugendliche reden über „Wer bin ich?“ – bitte vorher ansehen' },
  sdt: { id: '_I_m2_6TBbQ', t: 'Selbstbestimmungstheorie – 3 grundlegende Bedürfnisse', k: 'Sprouts Deutschland', d: '6:18', sp: 'Deutsch, Trickfilm', wozu: 'Einstieg oder Hintergrund zu Übung 2.1' },
  resilienz: { id: 'CLAZmbarzPM', t: 'Resilienz: einfach erklärt', k: 'Gesundheitsportal Österreich', d: '3:09', sp: 'Deutsch', wozu: 'passt zu den Kraftquellen (Übung 2.2)' },
};
