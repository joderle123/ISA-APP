// Wörter für „Zeig’s mir!“ (zeigs.js): Deutsch|Französisch|Englisch|Arten (e = erklären, m = vormachen, z = zeichnen). Ein Text je Thema, damit die Übersetzung nichts ersetzt.
export const WORTE = {
  schule: `das Heft|le cahier|the exercise book|ez
der Rucksack|le sac à dos|the backpack|ez
die Schere|les ciseaux|the scissors|emz
die Pause|la récréation|the break|e
der Stundenplan|l’horaire|the timetable|ez
sich melden|lever la main|to put your hand up|em
schreiben|écrire|to write|em
lesen|lire|to read|em
der Taschenrechner|la calculatrice|the calculator|ez
die Tafel|le tableau|the board|ez
zuhören|écouter|to listen|em
die Treppe|l’escalier|the stairs|emz
der Schlüssel|la clé|the key|emz
die Prüfung|l’épreuve|the test|e`,
  alltag: `der Regenschirm|le parapluie|the umbrella|emz
der Wecker|le réveil|the alarm clock|emz
Zähne putzen|se brosser les dents|to brush your teeth|em
der Bus|le bus|the bus|ez
duschen|prendre une douche|to have a shower|em
die Brille|les lunettes|the glasses|emz
kochen|cuisiner|to cook|em
das Fahrrad|le vélo|the bike|emz
aufräumen|ranger|to tidy up|em
der Müll|les ordures|the rubbish|ez
die Tür|la porte|the door|emz
warten|attendre|to wait|em
das Bett|le lit|the bed|ez
einkaufen|faire les courses|to go shopping|em`,
  gefuehl: `wütend|en colère|angry|emz
traurig|triste|sad|emz
stolz|fier|proud|em
müde|fatigué|tired|em
nervös|nerveux|nervous|em
überrascht|surpris|surprised|emz
erleichtert|soulagé|relieved|em
verliebt|amoureux|in love|emz
gelangweilt|ennuyé|bored|em
neidisch|envieux|envious|em
ängstlich|avoir peur|scared|em
enttäuscht|déçu|disappointed|em
entspannt|détendu|relaxed|em
schüchtern|timide|shy|em`,
  essen: `die Banane|la banane|the banana|emz
die Pizza|la pizza|the pizza|ez
die Suppe|la soupe|the soup|emz
das Ei|l’œuf|the egg|ez
der Käse|le fromage|the cheese|ez
die Zwiebel|l’oignon|the onion|em
das Eis|la glace|the ice cream|emz
das Brot|le pain|the bread|ez
die Zitrone|le citron|the lemon|em
der Löffel|la cuillère|the spoon|ez
die Karotte|la carotte|the carrot|ez
die Spaghetti|les spaghettis|the spaghetti|emz
der Durst|la soif|the thirst|em
scharf|piquant|spicy|em`,
  tiere: `der Elefant|l’éléphant|the elephant|emz
der Affe|le singe|the monkey|em
die Schlange|le serpent|the snake|emz
der Pinguin|le pingouin|the penguin|em
die Katze|le chat|the cat|emz
der Fisch|le poisson|the fish|emz
das Pferd|le cheval|the horse|em
die Schnecke|l’escargot|the snail|ez
der Hase|le lièvre|the hare|emz
der Adler|l’aigle|the eagle|em
die Spinne|l’araignée|the spider|ez
der Frosch|la grenouille|the frog|em
der Hai|le requin|the shark|emz
die Biene|l’abeille|the bee|ez`,
  beruf: `der Koch, die Köchin|le cuisinier, la cuisinière|the cook|em
der Pilot, die Pilotin|le pilote, la pilote|the pilot|em
der Maler, die Malerin|le peintre, la peintre|the painter|em
der Arzt, die Ärztin|le médecin, la médecin|the doctor|em
der Friseur, die Friseurin|le coiffeur, la coiffeuse|the hairdresser|em
der Kellner, die Kellnerin|le serveur, la serveuse|the waiter, the waitress|em
der Gärtner, die Gärtnerin|le jardinier, la jardinière|the gardener|em
der Polizist, die Polizistin|le policier, la policière|the police officer|em
der Bäcker, die Bäckerin|le boulanger, la boulangère|the baker|em
der Mechaniker, die Mechanikerin|le mécanicien, la mécanicienne|the mechanic|em
der Musiker, die Musikerin|le musicien, la musicienne|the musician|em
die Feuerwehr|les pompiers|the fire brigade|emz
der Lehrer, die Lehrerin|le professeur, la professeure|the teacher|em
der Busfahrer, die Busfahrerin|le chauffeur de bus, la chauffeuse de bus|the bus driver|em`,
  sport: `schwimmen|nager|to swim|emz
das Tor|le but|the goal|emz
tanzen|danser|to dance|em
klettern|grimper|to climb|em
der Schiedsrichter|l’arbitre|the referee|em
Ski fahren|faire du ski|to ski|emz
der Pokal|la coupe|the trophy|ez
boxen|boxer|to box|em
der Basketball|le ballon de basket|the basketball|emz
gewinnen|gagner|to win|em
verlieren|perdre|to lose|em
das Trikot|le maillot|the jersey|ez
Gewichte heben|soulever des poids|to lift weights|emz
Tennis spielen|jouer au tennis|to play tennis|em`,
};
export const THEMA = [['schule', '🏫', 'Schule'], ['alltag', '🏠', 'Alltag'], ['gefuehl', '😮', 'Gefühle'], ['essen', '🍕', 'Essen und Trinken'], ['tiere', '🐘', 'Tierwelt'], ['beruf', '🧑‍🍳', 'Berufe'], ['sport', '🏅', 'Sport']];
export const karten = (id) => WORTE[id].split('\n').map((z) => { const [de, fr, en, art] = z.split('|'); return { de, fr, en, art }; });
