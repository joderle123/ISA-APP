// TEST-FR1 „Prêt pour le test !“ – Inhalte (Auftrag 30.11.2026: Prüfungs-Training zum Test Français · Module 1,
// „Les jours, l'heure et les verbes“, 60 Punkte). Alle Aufgaben sind gleich gebaut wie im Test, aber andere Sätze,
// andere Stundenpläne, andere Texte – so wird gelernt, nicht auswendig gelernt. Alle Namen sind erfunden.

export const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
export const JOURS_DE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
// Eselsbrücke: die Planeten (und das Wochenende)
export const JOURS_HAKEN = [
  ['🌙', 'lundi', 'la Lune – der Mond'], ['🔴', 'mardi', 'Mars'], ['☿', 'mercredi', 'Mercure – Merkur'], ['🪐', 'jeudi', 'Jupiter'],
  ['💖', 'vendredi', 'Vénus'], ['🛒', 'samedi', 'Samstag – beide mit „sam“'], ['☀️', 'dimanche', 'Sonntag – der letzte Tag'],
];

// ---------- Uhrzeit ----------
export const ZAHL = ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'];
const MIN_NACH = { 5: 'cinq', 10: 'dix', 15: 'et quart', 20: 'vingt', 25: 'vingt-cinq', 30: 'et demie' };
const MIN_VOR = { 35: 'moins vingt-cinq', 40: 'moins vingt', 45: 'moins le quart', 50: 'moins dix', 55: 'moins cinq' };
const MIN_DIGITAL = { 5: 'cinq', 10: 'dix', 15: 'quinze', 20: 'vingt', 25: 'vingt-cinq', 30: 'trente', 35: 'trente-cinq', 40: 'quarante', 45: 'quarante-cinq', 50: 'cinquante', 55: 'cinquante-cinq' };
const stunde = (h) => (h === 1 ? 'une heure' : ZAHL[h] + ' heures');
// alle richtigen Antworten (ohne „Il est“), die erste ist die Musterlösung
export function heureTexte(h, m) {
  const out = [];
  const naechste = h % 12 + 1;
  if (m === 0) {
    if (h === 12) out.push('midi', 'minuit', 'douze heures'); else out.push(stunde(h));
  } else if (m <= 30) {
    if (h === 12) out.push('midi ' + MIN_NACH[m], 'minuit ' + MIN_NACH[m]);
    out.push(stunde(h) + ' ' + MIN_NACH[m]);
    if (m === 30) { if (h === 12) out.push('midi et demi', 'minuit et demi'); }
  } else {
    if (naechste === 12) out.push('midi ' + MIN_VOR[m], 'minuit ' + MIN_VOR[m]);
    out.push(stunde(naechste) + ' ' + MIN_VOR[m]);
  }
  if (m) out.push(stunde(h) + ' ' + MIN_DIGITAL[m]);   // „huit heures quarante-cinq“ ist auch richtig
  return out;
}
// Lernkarten der Uhr: welche Regel steckt in dieser Zeit?
export function heureRegel(h, m) {
  if (m === 0) return h === 12 ? 'h:midi' : h === 1 ? 'h:une' : 'h:pile';
  if (m === 15) return 'h:quart';
  if (m === 30) return 'h:demie';
  if (m === 45) return 'h:moinsquart';
  if (m < 30) return 'h:apres';
  return 'h:moins';
}
export const HEURE_REGELN = {
  'h:pile': { t: 'Volle Stunde', bsp: [8, 0] }, 'h:une': { t: 'une heure (ohne s)', bsp: [1, 0] }, 'h:midi': { t: 'midi / minuit', bsp: [12, 0] },
  'h:quart': { t: '… et quart', bsp: [7, 15] }, 'h:demie': { t: '… et demie', bsp: [10, 30] }, 'h:moinsquart': { t: '… moins le quart', bsp: [9, 45] },
  'h:apres': { t: '… cinq / dix / vingt', bsp: [3, 20] }, 'h:moins': { t: '… moins dix / moins cinq', bsp: [4, 50] },
};
// Zeiten, die in der Übung vorkommen (alle Regeln, wie im Test)
export const UHRZEITEN = [
  [8, 0], [3, 0], [11, 0], [1, 0], [12, 0], [7, 15], [2, 15], [10, 15], [10, 30], [4, 30], [6, 30], [9, 45], [11, 45], [2, 45],
  [3, 20], [6, 5], [8, 10], [5, 25], [4, 50], [7, 55], [1, 40], [9, 35], [12, 30], [11, 50],
];

// ---------- Fächer und Stundenplan ----------
export const FAECHER = {
  'français': 'Französisch', 'allemand': 'Deutsch', 'anglais': 'Englisch', 'maths': 'Mathe', 'histoire': 'Geschichte',
  'géographie': 'Geografie', 'sciences': 'Naturwissenschaften', 'musique': 'Musik', 'sport': 'Sport', 'arts plastiques': 'Kunst',
};
export const ZEITEN = ['8h00', '9h00', '10h30', '13h30'];
export const ZEITEN_TEXT = { '8h00': 'à huit heures', '9h00': 'à neuf heures', '10h30': 'à dix heures et demie', '13h30': 'à treize heures trente' };
// Vier eigene Stundenpläne (nicht der aus dem Test). Mercredi 13h30: frei, wie im Test.
export const PLAENE = [
  { wer: 'Léa', er: 'elle', tage: { lundi: ['anglais', 'maths', 'sciences', 'sport'], mardi: ['français', 'histoire', 'maths', 'arts plastiques'], mercredi: ['maths', 'allemand', 'français', ''], jeudi: ['sciences', 'français', 'musique', 'sport'], vendredi: ['allemand', 'géographie', 'anglais', 'français'] } },
  { wer: 'Malik', er: 'il', tage: { lundi: ['français', 'allemand', 'géographie', 'musique'], mardi: ['sciences', 'maths', 'anglais', 'sport'], mercredi: ['anglais', 'français', 'histoire', ''], jeudi: ['maths', 'sciences', 'français', 'arts plastiques'], vendredi: ['allemand', 'maths', 'français', 'sport'] } },
  { wer: 'Inès', er: 'elle', tage: { lundi: ['histoire', 'français', 'maths', 'arts plastiques'], mardi: ['maths', 'anglais', 'allemand', 'sport'], mercredi: ['sciences', 'maths', 'français', ''], jeudi: ['allemand', 'géographie', 'sciences', 'musique'], vendredi: ['français', 'anglais', 'maths', 'sport'] } },
  { wer: 'Tom', er: 'il', tage: { lundi: ['allemand', 'maths', 'français', 'sciences'], mardi: ['géographie', 'français', 'anglais', 'sport'], mercredi: ['maths', 'musique', 'allemand', ''], jeudi: ['français', 'sciences', 'histoire', 'sport'], vendredi: ['anglais', 'arts plastiques', 'maths', 'français'] } },
];
export const TAGE5 = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'];
// „le cours de musique“, aber „le cours d'histoire“ (vor Vokal und stummem h)
export const de = (s) => (/^[aeiouhéè]/.test(s) ? "d'" + s : 'de ' + s);
export const FRAGEWOERTER = [
  ['Quelle matière … ?', 'Welches Fach?', '→ ein Fach: maths, sport …'],
  ['À quelle heure … ?', 'Um wie viel Uhr?', '→ eine Uhrzeit: 9h00'],
  ['Quel jour … ?', 'Welcher Tag?', '→ ein Tag: lundi …'],
  ['Quels jours … ?', 'Welche Tage? (Mehrzahl!)', '→ mehrere Tage'],
  ['Combien de … ?', 'Wie viele?', '→ eine Zahl'],
  ['Y a-t-il … ?', 'Gibt es …?', '→ oui oder non'],
];

// ---------- être, avoir, aller ----------
export const PERSONEN = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
export const PERSON_TEXT = { je: 'je / j’', tu: 'tu', il: 'il / elle', nous: 'nous', vous: 'vous', ils: 'ils / elles' };
export const VERBEN = {
  etre: { name: 'être', de: 'sein', formen: { je: 'suis', tu: 'es', il: 'est', nous: 'sommes', vous: 'êtes', ils: 'sont' }, zeigen: { je: 'je suis', tu: 'tu es', il: 'il / elle est', nous: 'nous sommes', vous: 'vous êtes', ils: 'ils / elles sont' } },
  avoir: { name: 'avoir', de: 'haben', formen: { je: 'ai', tu: 'as', il: 'a', nous: 'avons', vous: 'avez', ils: 'ont' }, zeigen: { je: 'j’ai', tu: 'tu as', il: 'il / elle a', nous: 'nous avons', vous: 'vous avez', ils: 'ils / elles ont' } },
  aller: { name: 'aller', de: 'gehen / fahren', formen: { je: 'vais', tu: 'vas', il: 'va', nous: 'allons', vous: 'allez', ils: 'vont' }, zeigen: { je: 'je vais', tu: 'tu vas', il: 'il / elle va', nous: 'nous allons', vous: 'vous allez', ils: 'ils / elles vont' } },
};
// Sätze: { v, p, vor, nach, nomen?: 'Mon frère = il' }
export const SAETZE = [
  // être
  { v: 'etre', p: 'je', vor: 'Je', nach: 'en 7P.' }, { v: 'etre', p: 'je', vor: 'Je', nach: 'à la maison.' }, { v: 'etre', p: 'je', vor: 'Je', nach: 'dans la cour.' },
  { v: 'etre', p: 'tu', vor: 'Tu', nach: 'malade ?' }, { v: 'etre', p: 'tu', vor: 'Tu', nach: 'dans quelle classe ?' },
  { v: 'etre', p: 'il', vor: 'Mon sac', nach: 'rouge.', nomen: 'Mon sac = il' }, { v: 'etre', p: 'il', vor: 'Le prof', nach: 'sympa.', nomen: 'Le prof = il' }, { v: 'etre', p: 'il', vor: 'Ma sœur', nach: 'à la maison.', nomen: 'Ma sœur = elle' }, { v: 'etre', p: 'il', vor: 'Elle', nach: 'en retard.' },
  { v: 'etre', p: 'nous', vor: 'Nous', nach: 'au gymnase.' }, { v: 'etre', p: 'nous', vor: 'Nous', nach: 'amis.' },
  { v: 'etre', p: 'vous', vor: 'Vous', nach: 'prêts ?' }, { v: 'etre', p: 'vous', vor: 'Vous', nach: 'dans la salle 104.' },
  { v: 'etre', p: 'ils', vor: 'Les élèves', nach: 'en classe.', nomen: 'Les élèves = ils' }, { v: 'etre', p: 'ils', vor: 'Mes amis', nach: 'au foot.', nomen: 'Mes amis = ils' }, { v: 'etre', p: 'ils', vor: 'Les cahiers', nach: 'sur la table.', nomen: 'Les cahiers = ils' },
  // avoir
  { v: 'avoir', p: 'je', vor: 'J’', nach: 'treize ans.' }, { v: 'avoir', p: 'je', vor: 'J’', nach: 'un chien.' }, { v: 'avoir', p: 'je', vor: 'J’', nach: 'faim.' },
  { v: 'avoir', p: 'tu', vor: 'Tu', nach: 'un stylo ?' }, { v: 'avoir', p: 'tu', vor: 'Tu', nach: 'quel âge ?' },
  { v: 'avoir', p: 'il', vor: 'Ma sœur', nach: 'un vélo.', nomen: 'Ma sœur = elle' }, { v: 'avoir', p: 'il', vor: 'Le prof', nach: 'une voiture rouge.', nomen: 'Le prof = il' }, { v: 'avoir', p: 'il', vor: 'Il', nach: 'sport le lundi.' },
  { v: 'avoir', p: 'nous', vor: 'Nous', nach: 'maths à huit heures.' }, { v: 'avoir', p: 'nous', vor: 'Nous', nach: 'une nouvelle prof.' },
  { v: 'avoir', p: 'vous', vor: 'Vous', nach: 'une gomme ?' }, { v: 'avoir', p: 'vous', vor: 'Vous', nach: 'français le mardi.' },
  { v: 'avoir', p: 'ils', vor: 'Les élèves', nach: 'une pause.', nomen: 'Les élèves = ils' }, { v: 'avoir', p: 'ils', vor: 'Mes cousins', nach: 'un chat.', nomen: 'Mes cousins = ils' }, { v: 'avoir', p: 'ils', vor: 'Elles', nach: 'douze ans.' },
  // aller
  { v: 'aller', p: 'je', vor: 'Le matin, je', nach: 'à l’école à pied.' }, { v: 'aller', p: 'je', vor: 'Je', nach: 'au cinéma samedi.' },
  { v: 'aller', p: 'tu', vor: 'Tu', nach: 'au foot ce soir ?' }, { v: 'aller', p: 'tu', vor: 'Tu', nach: 'à la piscine ?' },
  { v: 'aller', p: 'il', vor: 'Mon frère', nach: 'au lycée en bus.', nomen: 'Mon frère = il' }, { v: 'aller', p: 'il', vor: 'Elle', nach: 'chez sa grand-mère.' }, { v: 'aller', p: 'il', vor: 'Le prof', nach: 'en salle 12.', nomen: 'Le prof = il' },
  { v: 'aller', p: 'nous', vor: 'Nous', nach: 'à la cantine à midi.' }, { v: 'aller', p: 'nous', vor: 'Nous', nach: 'au parc.' },
  { v: 'aller', p: 'vous', vor: 'Vous', nach: 'à la bibliothèque ?' }, { v: 'aller', p: 'vous', vor: 'Vous', nach: 'en ville samedi ?' },
  { v: 'aller', p: 'ils', vor: 'Les élèves', nach: 'en récréation.', nomen: 'Les élèves = ils' }, { v: 'aller', p: 'ils', vor: 'Mes amis', nach: 'au skatepark.', nomen: 'Mes amis = ils' }, { v: 'aller', p: 'ils', vor: 'Elles', nach: 'à la maison à seize heures.' },
];
// est (Verb, „ist“) oder et („und“)?
export const ET_EST = [
  { vor: 'Ma trousse', nach: 'bleue.', r: 'est' }, { vor: 'J’ai un stylo', nach: 'une gomme.', r: 'et' }, { vor: 'Il', nach: 'dans la cour.', r: 'est' },
  { vor: 'Léa', nach: 'Tom sont en 7P.', r: 'et' }, { vor: 'Le prof', nach: 'sympa.', r: 'est' }, { vor: 'Le lundi, j’ai maths', nach: 'sport.', r: 'et' },
  { vor: 'Elle', nach: 'en retard.', r: 'est' }, { vor: 'Un chien', nach: 'un chat.', r: 'et' }, { vor: 'Mon frère', nach: 'grand.', r: 'est' },
];

// ---------- Ganze Sätze mit aller (Test: Ex. 4B) ----------
export const WEGE = ['en bus', 'à pied', 'à vélo', 'en voiture', 'en train', 'à trottinette'];
export const ORTE = ['à la maison', 'au foot', 'au parc', 'chez mon ami', 'à la piscine', 'au skatepark', 'à la bibliothèque'];
export const ALLER_FRAGEN = [
  { id: 'comment', f: 'Comment vas-tu à l’école ?', de: 'Wie kommst du zur Schule?', start: ['Je', 'vais', 'à l’école'], wahl: WEGE, falsch: ['Tu', 'vas', 'va'], muster: 'Je vais à l’école en bus.' },
  { id: 'ou', f: 'Où vas-tu après l’école ?', de: 'Wohin gehst du nach der Schule?', start: ['Après l’école,', 'je', 'vais'], wahl: ORTE, falsch: ['tu', 'vas', 'allons'], muster: 'Après l’école, je vais à la maison.' },
  { id: 'samedi', f: 'Où vas-tu le samedi ?', de: 'Wohin gehst du am Samstag?', start: ['Le samedi,', 'je', 'vais'], wahl: ORTE, falsch: ['tu', 'vas', 'vont'], muster: 'Le samedi, je vais au parc.' },
];

// ---------- Unbekannter Text (Test: Ex. 5) – drei eigene Texte ----------
// Sätze einzeln (zum Antippen). Fragen: { f, de, satz: [Indizes], kurz: Info, teile: [[richtige Teile], …Varianten], extra: [falsche Teile] }
export const TEXTE = [
  {
    id: 'marco', titel: 'La semaine de Marco', er: 'il',
    saetze: ['Salut, je m’appelle Marco et j’ai douze ans.', 'Je suis portugais et j’habite à Esch-sur-Alzette avec ma mère et ma petite sœur, Ana.', 'Je suis en 7P.',
      'Le matin, je vais à l’école en bus, parce que l’école est loin de la maison.', 'Les cours commencent à huit heures moins le quart.', 'Le mardi, j’ai allemand, maths et musique.',
      'J’adore la musique, mais je n’aime pas l’allemand.', 'Le mercredi, je termine à midi, alors l’après-midi, je vais au foot avec mon cousin.', 'Le samedi soir, nous allons chez mon oncle et nous regardons un film ensemble.'],
    fragen: [
      { f: 'Quel âge a Marco et quelle est sa nationalité ?', de: 'Wie alt ist Marco und welche Nationalität hat er?', satz: [0, 1], teile: [['Il a', 'douze ans.', 'Il est', 'portugais.'], ['Il est', 'portugais.', 'Il a', 'douze ans.']], extra: ['J’ai', 'Je suis', 'onze ans.'] },
      { f: 'Avec qui habite-t-il ?', de: 'Mit wem wohnt er?', satz: [1], teile: [['Il habite', 'avec sa mère', 'et sa petite sœur.']], extra: ['J’habite', 'avec ma mère', 'et ma petite sœur.'] },
      { f: 'Comment va-t-il à l’école et pourquoi ?', de: 'Wie kommt er zur Schule und warum?', satz: [3], teile: [['Il va à l’école', 'en bus', 'parce que l’école est loin de la maison.']], extra: ['Je vais à l’école', 'à pied', 'parce qu’il aime le bus.'] },
      { f: 'Que fait-il le mercredi après-midi ?', de: 'Was macht er am Mittwochnachmittag?', satz: [7], teile: [['Le mercredi après-midi,', 'il va au foot', 'avec son cousin.']], extra: ['je vais au foot', 'avec mon cousin.', 'il va à la piscine'] },
      { f: 'Où va la famille le samedi soir ?', de: 'Wohin geht die Familie am Samstagabend?', satz: [8], teile: [['Le samedi soir,', 'la famille va', 'chez son oncle.']], extra: ['nous allons', 'chez mon oncle.', 'au cinéma.'] },
    ],
  },
  {
    id: 'lina', titel: 'La semaine de Lina', er: 'elle',
    saetze: ['Bonjour, je m’appelle Lina et j’ai treize ans.', 'Je suis française et j’habite à Mersch avec mon père et mes deux frères.', 'Je suis en 6P.',
      'Le matin, je vais à l’école à vélo, parce que j’aime le sport.', 'Les cours commencent à huit heures.', 'Le jeudi, j’ai anglais, histoire et arts plastiques.',
      'J’adore les arts plastiques, mais je n’aime pas beaucoup l’histoire.', 'Le mercredi, je termine à midi, alors l’après-midi, je vais à la bibliothèque avec mon amie.', 'Le dimanche, nous allons chez ma tante et nous mangeons des crêpes ensemble.'],
    fragen: [
      { f: 'Quel âge a Lina et quelle est sa nationalité ?', de: 'Wie alt ist Lina und welche Nationalität hat sie?', satz: [0, 1], teile: [['Elle a', 'treize ans.', 'Elle est', 'française.'], ['Elle est', 'française.', 'Elle a', 'treize ans.']], extra: ['J’ai', 'Je suis', 'douze ans.'] },
      { f: 'Avec qui habite-t-elle ?', de: 'Mit wem wohnt sie?', satz: [1], teile: [['Elle habite', 'avec son père', 'et ses deux frères.']], extra: ['J’habite', 'avec mon père', 'et mes deux frères.'] },
      { f: 'Comment va-t-elle à l’école et pourquoi ?', de: 'Wie kommt sie zur Schule und warum?', satz: [3], teile: [['Elle va à l’école', 'à vélo', 'parce qu’elle aime le sport.']], extra: ['Je vais à l’école', 'en bus', 'parce que j’aime le sport.'] },
      { f: 'Que fait-elle le mercredi après-midi ?', de: 'Was macht sie am Mittwochnachmittag?', satz: [7], teile: [['Le mercredi après-midi,', 'elle va à la bibliothèque', 'avec son amie.']], extra: ['je vais à la bibliothèque', 'avec mon amie.', 'elle va au foot'] },
      { f: 'Où va la famille le dimanche ?', de: 'Wohin geht die Familie am Sonntag?', satz: [8], teile: [['Le dimanche,', 'la famille va', 'chez sa tante.']], extra: ['nous allons', 'chez ma tante.', 'à la piscine.'] },
    ],
  },
  {
    id: 'yanis', titel: 'La semaine de Yanis', er: 'il',
    saetze: ['Salut, je m’appelle Yanis et j’ai onze ans.', 'Je suis belge et j’habite à Ettelbruck avec ma grand-mère et mon petit frère, Noé.', 'Je suis en 7P.',
      'Le matin, je vais à l’école à pied avec mon frère, parce que l’école est à côté de la maison.', 'Les cours commencent à huit heures et quart.', 'Le vendredi, j’ai sciences, français et sport.',
      'J’adore les sciences, mais je n’aime pas beaucoup le français.', 'Le mercredi, je termine à midi, alors l’après-midi, je vais à la piscine avec mon frère.', 'Le samedi, nous allons au marché et nous achetons des fruits ensemble.'],
    fragen: [
      { f: 'Quel âge a Yanis et quelle est sa nationalité ?', de: 'Wie alt ist Yanis und welche Nationalität hat er?', satz: [0, 1], teile: [['Il a', 'onze ans.', 'Il est', 'belge.'], ['Il est', 'belge.', 'Il a', 'onze ans.']], extra: ['J’ai', 'Je suis', 'douze ans.'] },
      { f: 'Avec qui habite-t-il ?', de: 'Mit wem wohnt er?', satz: [1], teile: [['Il habite', 'avec sa grand-mère', 'et son petit frère.']], extra: ['J’habite', 'avec ma grand-mère', 'et mon petit frère.'] },
      { f: 'Comment va-t-il à l’école et pourquoi ?', de: 'Wie kommt er zur Schule und warum?', satz: [3], teile: [['Il va à l’école', 'à pied', 'parce que l’école est à côté de la maison.']], extra: ['Je vais à l’école', 'en bus', 'parce que j’aime marcher.'] },
      { f: 'Que fait-il le mercredi après-midi ?', de: 'Was macht er am Mittwochnachmittag?', satz: [7], teile: [['Le mercredi après-midi,', 'il va à la piscine', 'avec son frère.']], extra: ['je vais à la piscine', 'avec mon frère.', 'il va au marché'] },
      { f: 'Où va la famille le samedi ?', de: 'Wohin geht die Familie am Samstag?', satz: [8], teile: [['Le samedi,', 'la famille va', 'au marché.']], extra: ['nous allons', 'chez ma tante.', 'à la piscine.'] },
    ],
  },
];

// ---------- Mein Text (Test: Ex. 6) – Baukasten ----------
// { id, vor, nach, wahl: [...], frei?: Platzhalter, form?: 'je suis' | 'j’ai' | 'je vais' | 'heure' }
export const TEXT_BAU = [
  { id: 'name', vor: 'Je m’appelle', nach: '.', frei: 'dein Vorname', form: '' },
  { id: 'age', vor: 'J’ai', nach: 'ans.', wahl: ['onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'], form: 'j’ai' },
  { id: 'classe', vor: 'Je suis en', nach: '.', wahl: ['7P', '6P', '5P'], form: 'je suis' },
  { id: 'cours', vor: 'Les cours commencent', nach: '.', wahl: ['à huit heures', 'à huit heures moins le quart', 'à huit heures et quart', 'à sept heures et demie'], form: 'heure' },
  { id: 'jour', vor: 'Le lundi, j’ai', nach: '.', wahl: ['maths et français', 'anglais et sport', 'allemand et histoire', 'sciences et musique', 'français et arts plastiques'], form: 'j’ai' },
  { id: 'prefere', vor: 'Ma matière préférée, c’est', nach: '.', wahl: ['le sport', 'les maths', 'le français', 'l’anglais', 'l’allemand', 'l’histoire', 'la musique', 'la géographie', 'les sciences', 'les arts plastiques'], form: '' },
  { id: 'ecole', vor: 'Je vais à l’école', nach: '.', wahl: WEGE, form: 'je vais' },
  { id: 'apres', vor: 'Après l’école, je vais', nach: '.', wahl: ORTE, form: 'je vais' },
  { id: 'mercredi', vor: 'Le mercredi après-midi, je', nach: '.', wahl: ['vais au foot', 'vais à la piscine', 'joue aux jeux vidéo', 'fais mes devoirs', 'regarde des séries', 'vais chez mon ami'], form: '' },
  { id: 'humeur', vor: 'À l’école, je suis', nach: '.', wahl: ['content', 'contente', 'souvent fatigué', 'souvent fatiguée', 'parfois stressé', 'parfois stressée'], form: 'je suis' },
];

// ---------- Die Stationen (gleich wie die Teile des Tests) ----------
export const STATIONEN = [
  { id: 'jours', sy: '📅', t: 'Les jours', ex: 'Ex. 1', punkte: 10, farbe: '#5ec8ff' },
  { id: 'heure', sy: '🕗', t: 'L’heure', ex: 'Ex. 2 A', punkte: 4, farbe: '#ffd166' },
  { id: 'emploi', sy: '🗓', t: 'L’emploi du temps', ex: 'Ex. 2 B', punkte: 6, farbe: '#ffb35c' },
  { id: 'etre', sy: '🧩', t: 'Être et avoir', ex: 'Ex. 3', punkte: 10, farbe: '#b48cff' },
  { id: 'aller', sy: '🚌', t: 'Le verbe aller', ex: 'Ex. 4', punkte: 10, farbe: '#3ddc97' },
  { id: 'texte', sy: '🔎', t: 'Texte inconnu', ex: 'Ex. 5', punkte: 10, farbe: '#ff8a8a' },
  { id: 'ecrit', sy: '✍️', t: 'Mon texte', ex: 'Ex. 6', punkte: 10, farbe: '#7fd4b0' },
];
