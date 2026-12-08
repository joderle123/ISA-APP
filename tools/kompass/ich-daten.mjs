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
  staerken: { id: 'CIkPomNfE90', t: 'Wie beeinflussen Charakterstärken unser Leben?', k: 'Stiftung Gesundheitswissen', d: '2:32', sp: 'Deutsch', wozu: 'Einstieg in den Stärken-Markt (Übung 3.2)' },
  innteam: { id: 'wWTQZkD5FAQ', t: 'Alles steht Kopf – offizieller Trailer', k: 'Disney Deutschland', d: '2:12', sp: 'Deutsch', wozu: 'Einstieg in Station C: Stimmen im Kopf' },
  werte: { id: '32MDd-mfYFA', t: 'Lebensziele und Werte – Jugendliche erzählen', k: 'Styria vitalis', d: '4:01', sp: 'Deutsch', wozu: 'Einstieg in Kapitel 4 oder nach der Werte-Auktion' },
  schulzvthun: { id: '09RIKYD83H4', t: 'Inneres Team Teil 1', k: 'Schulz von Thun Institut', d: '6:22', sp: 'Deutsch', wozu: 'Hintergrund für Sie' },
  bigfive: { id: 'GdDrlU9zZjI', t: 'Big Five: Film 1 – Das Fünf-Faktoren-Modell der Persönlichkeit', k: 'Hochschule Hannover', d: '3:50', sp: 'Deutsch', wozu: 'Hintergrund zu „Eher laut, eher leise?“' },
  cain: { id: 'c0KYU2j0TM4', t: 'The power of introverts (Susan Cain)', k: 'TED', d: '19:05', sp: 'Englisch, deutsche Untertitel', wozu: 'Hintergrund für Sie: die Stärken der Leisen' },
  antibias: { id: 't3Bvd8IOIh4', t: 'Die vier Ziele im Anti-Bias-Ansatz', k: 'FUMA Fachstelle Gender & Diversität NRW', d: '2:59', sp: 'Deutsch', wozu: 'Hintergrund zum Identitätsmolekül' },
  identitaet: { id: 'xs7GOpxBIaA', t: 'Unsicherheit, Selbstfindung & Identität', k: 'SRF Wissen', d: '10:53', sp: 'Deutsch (Schweiz)', wozu: 'Jugendliche reden über „Wer bin ich?“ – bitte vorher ansehen' },
  sdt: { id: '_I_m2_6TBbQ', t: 'Selbstbestimmungstheorie – 3 grundlegende Bedürfnisse', k: 'Sprouts Deutschland', d: '6:18', sp: 'Deutsch, Trickfilm', wozu: 'Einstieg oder Hintergrund zu Übung 2.1' },
  mindset: { id: 'I79fZFvz9JA', t: 'Growth Mindset vs. Fixed Mindset – zwei unterschiedliche Denkweisen', k: 'Sprouts Deutschland', d: 'Trickfilm', sp: 'Deutsch', wozu: 'passt nach dem Jonglier-Experiment (Übung 3.4)' },
  resilienz: { id: 'CLAZmbarzPM', t: 'Resilienz: einfach erklärt', k: 'Gesundheitsportal Österreich', d: '3:09', sp: 'Deutsch', wozu: 'passt zu den Kraftquellen (Übung 2.2)' },
};

// ---------------------------------------------------------------- Fassung 3 (Feedback 1.12.2026: weniger schreiben, mehr Aktivität)
// 1.1 Dies oder das? – einkreisen, dann rät der Partner
export const DIES_DAS = [
  [['☀️', 'Sommer'], ['❄️', 'Winter']],
  [['🍕', 'Pizza'], ['🍟', 'Pommes']],
  [['⏰', 'Früh aufstehen'], ['😴', 'Ausschlafen']],
  [['🎮', 'Zocken'], ['🌳', 'Draußen sein']],
  [['🧍', 'Allein'], ['👥', 'In der Gruppe']],
  [['🗣️', 'Reden'], ['👂', 'Zuhören']],
  [['📋', 'Planen'], ['🎲', 'Spontan']],
  [['🔊', 'Musik laut'], ['🔉', 'Musik leise']],
  [['🐱', 'Katze'], ['🐶', 'Hund']],
  [['🏙️', 'Stadt'], ['🏡', 'Land']],
  [['💬', 'Schreiben'], ['📞', 'Anrufen']],
  [['⚽', 'Sport machen'], ['📺', 'Sport schauen']],
  [['✅', 'Erst Pflicht'], ['🎉', 'Erst Spaß']],
  [['🆕', 'Neues ausprobieren'], ['❤️', 'Bekanntes genießen']],
  [['🧹', 'Ordnung'], ['🌪️', 'Chaos']],
];

// 1.2 Sätze für „Steh auf, wenn …“ (stehen jetzt auch im Heft)
export const STEH_AUF = [
  'du Geschwister hast.', 'du gern zockst.', 'du in einem Verein bist.', 'du mehr als zwei Sprachen sprichst.',
  'du schon einmal umgezogen bist.', 'du in einem anderen Land geboren bist.', 'deine Familie aus mehr als einem Land kommt.',
  'du etwas kannst, das hier keiner weiß.', 'du dich manchmal zwischen zwei Gruppen fühlst.',
  'du stolz auf etwas bist, das man von außen nicht sieht.',
];

// 1.4 Was hilft mir in der Klasse? Zwei Spalten: links passend zum Experiment „Ruhe oder Lärm?“ (Nummern 1–6), rechts allgemein (7–12).
// Dieselben zwölf Sätze stehen auf dem Klassenplakat (Kartenbogen S. 1).
export const KLASSE_HILFT_GRUPPEN = [
  ['🔇', 'Wenn Lärm mich stört', [
    ['🪑', 'Ein ruhiger Platz im Raum'], ['🎧', 'Ohrenschützer, wenn wir still arbeiten'], ['🤫', 'Feste Zeiten, in denen alle still arbeiten'],
    ['🚦', 'Ein Zeichen, wenn es zu laut wird'], ['✋', 'Klare Regel: Immer nur eine Person redet'], ['🚪', 'Kurz an einen ruhigen Ort gehen dürfen'],
  ]],
  ['✨', 'Das hilft mir auch', [
    ['⏳', 'Zeit zum Nachdenken, bevor ich antworte'], ['✍️', 'Fragen auch aufschreiben dürfen'], ['👥', 'Zu zweit arbeiten statt vor der ganzen Klasse'],
    ['🏃', 'Kurze Bewegungspausen'], ['🛡️', 'Nicht ausgelacht werden, wenn etwas falsch ist'], ['💬', 'Bei Gruppenarbeit darf es lauter sein'],
  ]],
];
export const KLASSE_HILFT = KLASSE_HILFT_GRUPPEN.flatMap(([, , l]) => l);

// 2.2 Energie-Bilder: grün = gibt Energie, rot = kostet Energie
export const ENERGIE_BILDER = [
  ['😴', 'Schlafen'], ['🎮', 'Zocken'], ['⚽', 'Sport'], ['🎧', 'Musik'], ['👫', 'Freunde treffen'], ['👨‍👩‍👧', 'Familie'],
  ['🏫', 'Schule'], ['📝', 'Hausaufgaben'], ['📱', 'Social Media'], ['🌳', 'Draußen sein'], ['🍔', 'Essen'], ['😤', 'Streit'],
  ['🐾', 'Haustier'], ['📖', 'Lesen'], ['🛋️', 'Chillen'], ['📺', 'Serien'], ['🚌', 'Bus fahren'], ['🔊', 'Lärm'],
];

// 2.2 Energieräuber-Karten (Paararbeit: ändern oder aushalten?)
export const ENERGIERAEUBER = [
  ['📱', 'Handy bis spät in der Nacht'], ['😠', 'Streit mit Geschwistern'], ['🔊', 'Laute Klasse'], ['😴', 'Zu wenig Schlaf'],
  ['📚', 'Berg von Hausaufgaben'], ['💔', 'Stress in der Freundesgruppe'], ['🚌', 'Lange Busfahrt'], ['🍽️', 'Hunger in der Schule'],
  ['💬', 'Gemeine Kommentare im Chat'], ['🏠', 'Ärger zu Hause'], ['📝', 'Test am nächsten Tag'], ['🥱', 'Langweiliger Unterricht'],
];
export const TRICKS = [
  ['📵', 'Handy nachts weglegen'], ['🛌', 'Früher schlafen gehen'], ['⏸️', 'Kurze Pause machen'], ['🤝', 'Mit jemandem reden'],
  ['🙋', 'Um Hilfe bitten'], ['🎧', 'Musik hören'], ['🏃', 'Mich bewegen'], ['✂️', 'Aufgaben in kleine Teile teilen'],
  ['✋', 'Nein sagen'], ['🌬️', 'Tief durchatmen'], ['🚪', 'Kurz den Ort wechseln'], ['🍎', 'Etwas essen'],
];

// 2.3 Situationen mit Gefühls- und Bedürfnis-Leiste
export const GEF_LEISTE = [['😊', 'froh'], ['🏅', 'stolz'], ['😮‍💨', 'erleichtert'], ['🙏', 'dankbar'], ['😠', 'wütend'], ['🙄', 'genervt'], ['😢', 'traurig'], ['😞', 'enttäuscht'], ['😔', 'einsam'], ['😬', 'nervös'], ['😨', 'ängstlich'], ['😴', 'müde']];
export const BED_LEISTE = [['🤫', 'Ruhe'], ['🛌', 'Schlaf'], ['👥', 'Dazugehören'], ['🤝', 'Freundschaft'], ['👂', 'Verstanden werden'], ['⚖️', 'Fairness'], ['🧭', 'Selbst entscheiden'], ['🏆', 'Etwas schaffen'], ['⭐', 'Anerkennung'], ['🛡️', 'Sicherheit'], ['😄', 'Spaß'], ['🙌', 'Respekt']];
export const SITUATIONEN_23 = [
  'Dein bester Freund sagt das Treffen kurz vorher ab.',
  'Du schreibst eine gute Note, obwohl du große Angst vor dem Test hattest.',
  'Im Klassenchat antwortet niemand auf deine Nachricht.',
  'Deine Eltern planen dein Wochenende, ohne dich zu fragen.',
  'Du schläfst seit Tagen schlecht, und alle nerven dich.',
  'Andere lachen über dich, und jemand nimmt dich in Schutz.',
];

// 2.3 Vorwurf-Karten für die Ich-Satz-Treppe
export const VORWUERFE = [
  'Nie hört mir jemand zu!', 'Immer muss ich alles machen!', 'Ihr entscheidet immer ohne mich!', 'Du bist so unfair!',
  'Lass mich doch einfach in Ruhe!', 'Immer bist du zu spät!', 'Keiner fragt mich je!', 'Du lachst mich immer aus!',
];
export const TREPPE = [
  ['👀', 'Das ist passiert', 'Als …', 'Als ich vorhin erzählt habe und alle aufs Handy geschaut haben,'],
  ['💭', 'Das fühle ich', 'war ich …', 'war ich enttäuscht,'],
  ['🧭', 'Das brauche ich', 'weil ich … brauche.', 'weil ich will, dass mir jemand zuhört.'],
  ['🙏', 'Meine Bitte', 'Kannst du …?', 'Kannst du dein Handy kurz weglegen, wenn ich erzähle?'],
];

// 2.4 Fünf Ecken (Situationen für die Lehrperson) und „Was hilft mir?“
export const FUENF_ECKEN = [
  ['Du hast seit drei Nächten schlecht geschlafen.', 'Körper'],
  ['In der Pause setzt sich niemand zu dir.', 'Miteinander'],
  ['Deine Eltern bestimmen alles für dich.', 'Ich selbst'],
  ['Du weißt nicht, ob du nächstes Jahr in deiner Klasse bleibst.', 'Sicherheit'],
  ['Seit Wochen ist jeder Tag gleich.', 'Freude'],
  ['Niemand merkt, dass du dich angestrengt hast.', 'Ich selbst'],
  ['Zu Hause gibt es oft Streit.', 'Sicherheit oder Miteinander'],
  ['Du hast den ganzen Tag nichts gegessen.', 'Körper'],
];
export const HILFEN = [
  ['🎧', 'Musik hören'], ['🤝', 'Mit einem Freund reden'], ['🌳', 'Rausgehen'], ['🛌', 'Schlafen'], ['⚽', 'Sport'], ['🙋', 'Jemanden um Hilfe fragen'],
  ['🧍', 'Allein sein'], ['🎮', 'Zocken'], ['🍎', 'Etwas essen'], ['👨‍👩‍👧', 'Mit der Familie reden'], ['🐾', 'Mein Haustier'], ['🎨', 'Etwas Kreatives machen'],
];

// ---------------------------------------------------------------- Fassung 4, Kapitel 1 (Feedback 1.12.: Molekül anschaulicher, Bewegungsspiel, Bingo, größere Übung, Achtsamkeit)
export const IDEEN_GRUPPEN = [['🏠', 'Familie'], ['🗣️', 'Sprachen'], ['🌍', 'Herkunft'], ['📍', 'Wohnort'], ['⚽', 'Verein, Sport'], ['🎵', 'Musik'], ['🎮', 'Games'], ['👫', 'Freunde'], ['✨', 'Glaube'], ['🍝', 'Essen'], ['🎨', 'Hobby'], ['🐾', 'Tiere']];
export const MARKER = [['⭐', 'darauf bin ich stolz'], ['🏠', 'zu Hause wichtig'], ['🏫', 'in der Schule wichtig'], ['❤️', 'teile ich mit Freunden']];
export const WIND_SAETZE = [
  'Geschwister haben.', 'gern zocken.', 'heute Turnschuhe tragen.', 'mehr als zwei Sprachen sprechen.', 'ein Haustier haben.', 'schon einmal umgezogen sind.',
  'in einem anderen Land geboren sind.', 'lieber ausschlafen als früh aufstehen.', 'in einem Verein sind.', 'Pizza lieber mögen als Pommes.',
  'sich manchmal zwischen zwei Gruppen fühlen.', 'auf etwas stolz sind, das man von außen nicht sieht.',
];
export const BINGO = [
  ['🗣️', 'spricht mehr als zwei Sprachen'], ['🐾', 'hat ein Haustier'], ['⚽', 'ist in einem Verein'], ['🎂', 'hat im selben Monat Geburtstag wie du'],
  ['🌍', 'hat schon in einem anderen Land gewohnt'], ['🎸', 'spielt ein Instrument'], ['🍕', 'hat dasselbe Lieblingsessen wie du'], ['👶', 'hat jüngere Geschwister'],
  ['🍳', 'kocht gern'], ['🎤', 'stand schon mal auf einer Bühne'], ['🎧', 'mag dieselbe Musik wie du'], ['⏰', 'steht gern früh auf'],
  ['🔧', 'hat schon mal etwas repariert'], ['🎮', 'hat ein Lieblingsspiel, das du nicht kennst'], ['📍', 'wohnt in einem anderen Ort als du'], ['👟', 'hat dieselbe Schuhgröße wie du'],
];
// Achtsamkeitsübung vor dem Zeichnen (Übung 1.3): Fantasiereise „Mein Wohlfühlort“, zum Vorlesen (… = 4–5 Sekunden Pause)
export const WOHLFUEHLORT = [
  'Setz dich bequem hin, beide Füße auf dem Boden. Wenn du magst, schließ die Augen. Du kannst auch auf einen Punkt am Boden schauen.',
  'Atme ruhig ein … und aus. Noch einmal: ein … und aus.',
  'Stell dir einen Ort vor, an dem du dich richtig wohlfühlst. Das kann ein echter Ort sein: dein Zimmer, ein Platz draußen, bei einem Menschen, den du magst. Oder ein Ort, den du dir ausdenkst.',
  'Schau dich dort um. Was siehst du? Welche Farben gibt es? …',
  'Was hörst du? Ist es still, oder hörst du Musik, Stimmen, Wind? …',
  'Wie riecht es dort? Ist es warm oder kühl? …',
  'Bist du allein, oder ist jemand bei dir? …',
  'Was machst du dort am liebsten? …',
  'Spür, wie dein Körper ruhiger wird. Hier musst du nichts leisten. Hier darfst du einfach sein. …',
  'Merk dir diesen Ort. Du kannst jederzeit in Gedanken dorthin zurück.',
  'Atme noch einmal tief ein … und aus. Beweg langsam Hände und Füße. Streck dich, wenn du magst. Öffne die Augen. Willkommen zurück.',
];

// ---------------------------------------------------------------- Fassung 5: Kapitel 3 „Was kann ich?“ und Kapitel 4 „Was ist mir wichtig?“
export const TALENT_IDEEN = [['👅', 'Zunge rollen'], ['🎸', 'ein Instrument'], ['🍳', 'kochen, backen'], ['🔧', 'etwas reparieren'], ['✏️', 'zeichnen'], ['🗣️', 'viele Sprachen'], ['⚽', 'Tricks mit dem Ball'], ['🧩', 'Rätsel lösen'], ['🐶', 'mit Tieren umgehen'], ['🧮', 'schnell rechnen'], ['💃', 'tanzen'], ['🎮', 'ein Spiel richtig gut'], ['👶', 'auf Kleine aufpassen'], ['🪡', 'nähen, basteln']];

// Turm-Challenge: Rollen im Team
export const TURM_ROLLEN = [
  ['📐', 'Planer/in', 'zeichnet den Plan und behält ihn im Blick'],
  ['🧱', 'Baumeister/in', 'rollt, faltet und klebt'],
  ['⏱️', 'Zeitwächter/in', 'sagt die Zeit an und verteilt das Material'],
  ['🔍', 'Prüfer/in', 'testet, ob der Turm wackelt, und misst'],
];
// Turm-Challenge, Spielbericht: was man beim Bauen getan hat → passende Stärke von S. 20
export const TURM_BERICHT = [
  ['Ich hatte eine Idee, die wir benutzt haben.', 'Kreativität'],
  ['Ich habe weitergemacht, als der Turm umgefallen ist.', 'Ausdauer'],
  ['Ich bin ruhig geblieben, als es stressig wurde.', 'Selbstkontrolle'],
  ['Ich habe die anderen gefragt, was sie denken.', 'Teamgeist'],
  ['Ich habe gesagt, was nicht funktioniert.', 'Ehrlichkeit'],
  ['Ich habe die Zeit oder den Plan im Blick behalten.', 'Führen'],
  ['Ich habe erst getestet, dann weitergebaut.', 'Vorsicht'],
  ['Ich habe eine Idee von jemand anderem ausprobiert.', 'Fairness'],
];

// Noch-nicht-Sätze: links Stopp-Sätze, rechts Weiter-Sätze (gemischt)
export const STOPP_SAETZE = ['Ich kann das nicht.', 'Das schaffe ich nie.', 'Die anderen sind viel besser.', 'Ich habe einen Fehler gemacht. Wie peinlich!', 'Das ist zu schwer für mich.', 'Ich gebe auf.'];
export const WEITER_SAETZE = ['Ich probiere einen anderen Weg.', 'Ich kann das noch nicht.', 'Ich frage jemanden, der es kann.', 'Ich vergleiche mich mit mir von gestern.', 'Fehler zeigen mir, was ich noch üben kann.', 'Ich mache einen kleinen Schritt.'];

export const ERFOLGSREISE = [
  'Setz dich bequem hin. Leg die Hände auf den Tisch oder in den Schoß.',
  'Schließ die Augen, wenn du willst. Oder schau auf einen Punkt am Boden …',
  'Atme ruhig ein … und aus. Noch einmal ein … und aus …',
  'Denk an einen Moment, in dem du etwas geschafft hast. Etwas Kleines oder etwas Großes …',
  'Vielleicht beim Sport, in der Schule, zu Hause, mit Freunden. Vielleicht hast du jemandem geholfen …',
  'Wo warst du? Was hast du gesehen? Wer war dabei? …',
  'Was war schwer daran? Was hast du gemacht, damit es klappt? …',
  'Und wie hat es sich angefühlt, als du es geschafft hattest? Wo im Körper hast du das gespürt? …',
  'Nimm dieses Gefühl mit. Atme noch einmal tief ein … und aus …',
  'Öffne langsam die Augen. Du bist wieder hier in der Klasse.',
];

// Werte-Auktion: zwölf „Lebenspakete“, je Paket ein Wert
export const AUKTION = [
  ['👫', 'Ein Leben lang gute Freunde', 'Freundschaft'],
  ['💶', 'Viel Geld, mehr als genug', 'Geld'],
  ['🌟', 'Berühmt sein, alle kennen dich', 'Anerkennung'],
  ['🏠', 'Eine Familie, die zusammenhält', 'Familie'],
  ['🍏', 'Bis ins Alter gesund bleiben', 'Gesundheit'],
  ['🛠️', 'Ein Beruf, der dir Spaß macht', 'Erfolg'],
  ['🌍', 'Die Welt ein bisschen besser machen', 'Helfen'],
  ['🕊️', 'Immer selbst entscheiden dürfen', 'Freiheit'],
  ['🧗', 'Viele Abenteuer und Reisen', 'Abenteuer'],
  ['🪞', 'Immer gut aussehen', 'Aussehen'],
  ['🗣️', 'Menschen, die immer ehrlich zu dir sind', 'Ehrlichkeit'],
  ['🌙', 'Jeden Tag Zeit nur für dich', 'Ruhe'],
];

// Dilemma-Ecken: vier Ecken A–D, „Was war dir dabei wichtig?“
// Dilemma-Ecken (Fassung 6): echte Dilemmas, bei jeder Wahl verliert man etwas. Die Wechsel-Frage liest nur die Lehrperson vor.
export const DILEMMAS = [
  { kurz: 'Die Note', w: [['🗣️', 'Ehrlichkeit'], ['🏆', 'Erfolg']], t: 'Die Lehrerin hat sich bei deinem Test verrechnet. Du hast 6 Punkte zu viel bekommen. Mit der richtigen Note hättest du das Modul nicht bestanden.',
    o: ['Ich sage es der Lehrerin.', 'Ich sage nichts.', 'Ich frage zuerst meine Eltern.', 'eigene Idee'],
    wechsel: 'Und wenn deine Banknachbarin genau dieselben Antworten hat, aber 6 Punkte weniger bekommen hat?' },
  { kurz: 'Das Geheimnis', w: [['🔒', 'Treue'], ['🗣️', 'Ehrlichkeit']], t: 'Dein bester Freund zockt jede Nacht bis 3 Uhr. Deshalb kommt er fast jeden Tag zu spät. Er hat gesagt: „Erzähl das keinem.“ Jetzt fragt dich seine Mutter: „Weißt du, was mit ihm los ist?“',
    o: ['Ich sage ihr die Wahrheit.', 'Ich sage, ich weiß nichts.', 'Ich sage: „Fragen Sie ihn selbst.“', 'eigene Idee'],
    wechsel: 'Und wenn er deshalb gerade dabei ist, das Schuljahr nicht zu schaffen?' },
  { kurz: 'Das Turnier', w: [['🤝', 'Freundschaft'], ['🏆', 'Erfolg']], t: 'Beim Schulturnier wählst du dein Team. Dein bester Freund will unbedingt mitspielen, aber er ist schwach. Das Siegerteam bekommt Kinokarten für alle.',
    o: ['Ich nehme meinen Freund.', 'Ich nehme die Besten.', 'Ich lasse das Los entscheiden.', 'eigene Idee'],
    wechsel: 'Und wenn dein Freund in letzter Zeit sowieso traurig ist, weil ihn keiner mitspielen lässt?' },
  { kurz: 'Der Samstag', w: [['🏠', 'Familie'], ['🧗', 'Mein Traum']], t: 'Dein Verein hat dich für die Auswahl-Mannschaft eingeladen. Training ist jeden Samstag. Aber samstags passt du auf deinen kleinen Bruder auf, weil deine Mutter arbeitet.',
    o: ['Ich gehe zum Training.', 'Ich passe auf meinen Bruder auf.', 'Ich suche jemanden, der aufpasst.', 'eigene Idee'],
    wechsel: 'Und wenn deine Mutter sagt: „Geh ruhig. Ich nehme mir frei. Aber dann fehlt uns das Geld.“?' },
];
export const DILEMMAS_EXTRA = [
  ['Deine Freundin singt morgen beim Schulfest. Sie singt dir ihr Lied vor und fragt: „Ehrlich, wie findest du es?“ Es klingt nicht gut.', 'Und wenn sie noch eine Woche zum Üben hätte?'],
  ['Im Klassenchat wird ein peinliches Foto von einem Mitschüler geteilt. Alle lachen. Er hat dich früher oft geärgert.', 'Und wenn er heute zum ersten Mal nicht in die Schule kommt?'],
  ['Du findest im Bus ein Portemonnaie mit 50 Euro und dem Ausweis von jemandem, der dich ständig fertigmacht.', 'Und wenn du weißt, dass das Geld für seine Klassenfahrt war?'],
  ['Deine Eltern wollen, dass du nach der Schule im Laden der Familie hilfst. Du willst lieber zum Training.', 'Und wenn der Laden gerade schlecht läuft?'],
];


// WOOP: Hindernisse und Pläne zum Ankreuzen
export const ZIEL_IDEEN = [['📚', 'Hausaufgaben vor dem Handy'], ['🏃', 'zweimal die Woche Sport'], ['😴', 'vor 22 Uhr ins Bett'], ['🗣️', 'mich einmal pro Stunde melden'], ['🎸', 'jeden Tag 10 Minuten üben'], ['🤝', 'jemandem helfen']];
export const HINDERNISSE = [['📱', 'das Handy'], ['🛋️', 'keine Lust'], ['😴', 'zu müde'], ['👫', 'Freunde wollen etwas anderes'], ['⏰', 'ich vergesse es'], ['😬', 'ich traue mich nicht']];

export const KOMPASS_ARME = [
  [1, 'Das bin ich', 'eine Gruppe aus deinem Molekül', 'molekuel'],
  [2, 'Das gibt mir Kraft', 'deine Kraftquelle', 'kraft'],
  [3, 'Das kann ich', 'eine Stärke aus deinem Ausweis', 'ausweis'],
  [4, 'Das ist mir wichtig', 'der Wert oben in deinem Diamanten', 'diamant'],
];

// ---------------------------------------------------------------- Fassung 6 (Feedback 8.12.2026)
// 1.2 Gemeinsamkeiten-Blume (statt Menschen-Bingo: klappt schon zu dritt)
export const BLUME_FRAGEN = [['🍕', 'Lieblingsessen?'], ['🗣️', 'Wie viele Sprachen?'], ['📦', 'Schon mal umgezogen?'], ['🐾', 'Haustier?'], ['🎧', 'Welche Musik?'], ['🎮', 'Welches Spiel?'],
  ['🤢', 'Wovor ekelst du dich?'], ['🌍', 'Welches Land willst du sehen?'], ['⏰', 'Früh auf oder ausschlafen?'], ['🦸', 'Welche Superkraft?'], ['🍳', 'Was kannst du kochen?'], ['😱', 'Was macht dir Angst im Film?']];
// 1.4 Lernkarte (statt Klassenplakat)
// 2.3 Gefühle-Würfel: sechs Arten, ein Gefühl zu zeigen
export const WUERFEL = [
  ['🎭', 'Pantomime', 'Zeig das Gefühl mit Körper und Gesicht. Ohne Wörter.'],
  ['🗿', 'Statue', 'Erstarre 5 Sekunden lang wie eine Statue.'],
  ['✏️', 'Zeichnen', 'Mal es an die Tafel: ein Gesicht, eine Szene oder nur Formen.'],
  ['🔊', 'Geräusch', 'Mach einen Laut: seufzen, summen, schnaufen. Ohne Wörter.'],
  ['🌦️', 'Wetter', 'Beschreib das Gefühl als Wetter: „Wie ein Gewitter, das gleich losgeht.“'],
  ['🎬', 'Szene', 'Erzähl, wann man das fühlt. Das Gefühl selbst sagst du nicht.'],
];
// 2.3 Eisberg: Verhaltenskarten (was man sieht) und mögliche Bedürfnisse (für die Lehrperson)
export const VERHALTEN = [
  ['🚪', 'Noah knallt die Zimmertür zu.', 'Ruhe, Selbst entscheiden, Verstanden werden'],
  ['🤐', 'Aylin sagt in der Gruppenarbeit kein Wort.', 'Sicherheit, Dazugehören, Respekt'],
  ['🤡', 'Ben macht im Unterricht dauernd Witze.', 'Anerkennung, Dazugehören, Spaß'],
  ['📱', 'Mia scrollt bis 1 Uhr nachts am Handy.', 'Ruhe, Dazugehören, Spaß'],
  ['😑', 'Tiago antwortet seiner Mutter nur mit „Hm“.', 'Ruhe, Selbst entscheiden, Verstanden werden'],
  ['🏃', 'Luca geht nach einem Fehler einfach vom Training.', 'Etwas schaffen, Anerkennung, Sicherheit'],
  ['❓', 'Elif fragt fünfmal, ob ihre Arbeit richtig ist.', 'Sicherheit, Anerkennung'],
  ['🍽️', 'Mateo isst in der Pause nichts und ist danach gereizt.', 'Essen und Schlaf (Körper), Ruhe'],
  ['💬', 'Lea schickt ihrer Freundin 20 Nachrichten hintereinander.', 'Freundschaft, Sicherheit, Verstanden werden'],
  ['👟', 'Yusuf zeigt allen seine neuen Schuhe.', 'Anerkennung, Dazugehören'],
  ['🙅', 'Sara macht beim Sport nie mit.', 'Sicherheit, Respekt, Selbst entscheiden'],
  ['🎧', 'Inès sitzt in jeder Pause allein mit Kopfhörern.', 'Ruhe, Dazugehören, Sicherheit'],
];
export const MEIN_VERHALTEN = [['🚪', 'Tür knallen'], ['🤐', 'still werden'], ['🤡', 'Witze machen'], ['📱', 'am Handy hängen'], ['😤', 'gereizt antworten'], ['🛌', 'mich zurückziehen']];
// 2.4 Fünf Ecken: Situationen im Heft, je mit der passenden Familie (Lösungshinweis für die Lehrperson)
export const ECKEN_SITUATIONEN = [
  ['Du hast seit drei Nächten schlecht geschlafen.', 'Körper'],
  ['In der Pause setzt sich niemand zu dir.', 'Miteinander'],
  ['Deine Eltern bestimmen alles für dich.', 'Ich selbst'],
  ['Du weißt nicht, ob du nächstes Jahr in deiner Klasse bleibst.', 'Sicherheit'],
  ['Seit Wochen ist jeder Tag gleich.', 'Freude'],
  ['Niemand merkt, dass du dich angestrengt hast.', 'Ich selbst oder Miteinander'],
];
// 3.4 Jonglieren: Was hat geholfen?
export const JONGLIER_HILFE = [['💡', 'der Tipp'], ['🔁', 'üben, üben, üben'], ['👀', 'jemandem zuschauen'], ['🐢', 'langsam anfangen'], ['💪', 'nicht aufgeben, wenn der Ball fällt']];
// 4.3 Vom Zielwurf zum Ziel: zuordnen (nah = zu leicht, mittel, weit = zu schwer)
export const ZIELE_SORTIEREN = [
  ['Ich gehe morgen in die Schule.', 'nah'],
  ['Ich werde nächsten Monat Fußballprofi.', 'weit'],
  ['Ich melde mich diese Woche zweimal in Mathe.', 'mittel'],
  ['Ich habe ab morgen in jedem Fach die beste Note.', 'weit'],
  ['Ich schaue heute Abend eine Serie.', 'nah'],
  ['Ich laufe in zwei Wochen 2 km ohne Pause.', 'mittel'],
];
