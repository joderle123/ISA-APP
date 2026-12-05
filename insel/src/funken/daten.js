// Funkenreich – Rollenspiel-Prototyp (Auftrag 5.12.2026). Alle Spieldaten: Klassen, Waffen, Rüstungen, Seltenheit,
// Monster, Karten, Fähigkeiten, Gebiete. Zahlen stehen hier an einem Ort, damit man das Gleichgewicht leicht ändern kann.

export const SELTENHEIT = [
  { id: 'gewoehnlich', name: 'Gewöhnlich', farbe: '#d9dde6', mal: 1, plaetze: 0, gewicht: 62 },
  { id: 'selten', name: 'Selten', farbe: '#4fa8ff', mal: 1.2, plaetze: 1, gewicht: 26 },
  { id: 'episch', name: 'Episch', farbe: '#c77dff', mal: 1.45, plaetze: 2, gewicht: 9.5 },
  { id: 'legendaer', name: 'Legendär', farbe: '#ffb627', mal: 1.8, plaetze: 3, gewicht: 2.5 },
];

// Grundschaden einer Waffe der Stufe t (1–8)
export const grundSchaden = (t) => [Math.round(3.5 + 2.2 * t + 0.5 * t * t), Math.round(6 + 3 * t + 0.72 * t * t)];
// Werte der Monster nach Level
export const monsterLeben = (l) => Math.round(22 + 6 * l + 1.6 * l * l);
export const monsterSchaden = (l) => 10 + 2.8 * l;   // Abstimmung 5.12.: härter (vorher 8 + 2,2 l)
export const monsterEp = (l) => 8 + 4 * l;
export const epBis = (l) => Math.round(30 * Math.pow(l, 1.7));
export const MAX_LEVEL = 20;
export const MAX_PLUS = 10;
export const AUFWERT_CHANCE = [100, 100, 100, 90, 80, 70, 60, 50, 40, 30];
export const aufwertSteine = (plus) => (plus < 3 ? 1 : plus < 6 ? 2 : plus < 9 ? 3 : 5);
export const aufwertGold = (plus, t) => (plus + 1) * 15 * t;

export const KLASSEN = {
  // Neuling (Akademie-Änderung 5.12.2026): alle starten so, die Klasse gibt es nach der Aufnahmeprüfung
  neuling: {
    name: 'Neuling', nameF: 'Neuling', sy: '', kurz: 'Du lernst noch. Übungsschwert, keine Fähigkeiten.',
    leben: [86, 14], takt: 0.5, reichweite: 1.3, fern: false, schadenMal: 0.9, tempo: 4.3,
    kompass: 'Als Neuling hast du noch keine Klassen-Wirkung.',
    faehigkeiten: [],
  },
  krieger: {
    name: 'Krieger', nameF: 'Kriegerin', sy: '⚔️', kurz: 'Nahkampf mit Schwert und Schild. Hält viel aus. Am stärksten, wenn er aufgeladen ist.',
    leben: [95, 16], takt: 0.5, reichweite: 1.35, fern: false, schadenMal: 1, tempo: 4.3,
    kompass: 'Wut bringt dir mehr Schaden als anderen, und du verlierst dabei weniger Abwehr.',
    faehigkeiten: ['wirbel', 'schrei'],
  },
  jaeger: {
    name: 'Jäger', nameF: 'Jägerin', sy: '🏹', kurz: 'Schießt mit dem Bogen aus der Ferne. Schnell auf den Beinen. Am stärksten im Schwung.',
    leben: [76, 12], takt: 0.55, reichweite: 7, fern: true, geschoss: 'pfeil', schadenMal: 0.85, tempo: 4.7,
    kompass: 'Schwung bringt dir mehr Tempo und mehr kritische Treffer als anderen.',
    faehigkeiten: ['dreifach', 'zielen'],
  },
  magier: {
    name: 'Magier', nameF: 'Magierin', sy: '🔮', kurz: 'Zaubert aus der Ferne, trifft hart, hält wenig aus. Am stärksten im Fokus.',
    leben: [62, 10], takt: 0.75, reichweite: 6.5, fern: true, geschoss: 'magie', schadenMal: 1.1, tempo: 4.2,
    kompass: 'Fokus macht deine Zauber stärker. Wut stört deine Konzentration mehr als bei anderen.',
    faehigkeiten: ['feuerball', 'sammeln'],
  },
};

// ab = Level, ab dem die Fähigkeit frei ist · lade = Abklingzeit in Sekunden
export const FAEHIGKEITEN = {
  wirbel: { name: 'Wirbelschlag', bild: 'fWirbel', ab: 2, lade: 6, text: 'Du drehst dich und triffst alle um dich herum mit 180 % Schaden.' },
  schrei: { name: 'Kampfschrei', bild: 'fSchrei', ab: 4, lade: 14, text: 'Du lädst dich auf: mehr Energie, bessere Stimmung. Gegner in der Nähe sind kurz benommen.' },
  dreifach: { name: 'Dreifachschuss', bild: 'fDreifach', ab: 2, lade: 5, text: 'Drei Pfeile auf einmal, jeder mit 90 % Schaden.' },
  zielen: { name: 'Ruhige Hand', bild: 'fZielen', ab: 4, lade: 14, text: 'Du wirst ruhig. Deine nächsten drei Schüsse treffen kritisch.' },
  feuerball: { name: 'Feuerball', bild: 'fFeuerball', ab: 2, lade: 6, text: 'Ein Feuerball, der beim Einschlag alle in der Nähe mit 220 % Schaden trifft.' },
  sammeln: { name: 'Sammeln', bild: 'fSammeln', ab: 4, lade: 16, text: 'Du sammelst dich: weniger Energie, ein Schutzschild für 4 Sekunden, und der Feuerball ist sofort wieder bereit.' },
};

// Waffen und Rüstungen je Klasse: [Name, Bild in der Hand / am Körper, Bild im Inventar]. Stufe = Platz in der Liste (1–8 bzw. 1–6)
export const WAFFEN = {
  neuling: [['Übungsschwert', 'hNeuling', 'iNeuling']],
  krieger: [['Kurzschwert', 'hSchwert1', 'iSchwert1'], ['Langschwert', 'hSchwert2', 'iSchwert2'], ['Krummsäbel', 'hSchwert3', 'iSchwert3'], ['Breitschwert', 'hSchwert4', 'iSchwert4'],
    ['Großschwert', 'hSchwert5', 'iSchwert5'], ['Katana', 'hSchwert6', 'iSchwert6'], ['Dreiklinge', 'hSchwert7', 'iSchwert7'], ['Lichtklinge', 'hSchwert8', 'iSchwert8']],
  jaeger: [['Kurzbogen', 'hBogen1', 'iBogen1'], ['Jagdbogen', 'hBogen2', 'iBogen2'], ['Langbogen', 'hBogen3', 'iBogen3'], ['Armbrust', 'hBogen4', 'iBogen4'],
    ['Blaubogen', 'hBogen5', 'iBogen5'], ['Großbogen', 'hBogen6', 'iBogen6'], ['Schwere Armbrust', 'hBogen7', 'iBogen7'], ['Sturmbogen', 'hBogen8', 'iBogen8']],
  magier: [['Holzstab', 'hStab1', 'iStab1'], ['Lehrlingsstab', 'hStab2', 'iStab2'], ['Gabelstab', 'hStab3', 'iStab3'], ['Rubinstab', 'hStab4', 'iStab4'],
    ['Prachtstab', 'hStab5', 'iStab5'], ['Großer Stab', 'hStab6', 'iStab6'], ['Zepter', 'hStab7', 'iStab7'], ['Sternenstab', 'hStab8', 'iStab8']],
};
export const RUESTUNGEN = {
  neuling: [['Lehrlingskittel', 'rNeuling', 'iLeder']],
  krieger: [['Lederpanzer', 'rLeder', 'iLeder'], ['Ringpanzer', 'rRing', 'iRing'], ['Kettenhemd', 'rKette', 'iKette'], ['Bänderpanzer', 'rBand', 'iBand'], ['Plattenpanzer', 'rPlatte', 'iPlatte'], ['Kristallpanzer', 'rKristall', 'iKristall']],
  jaeger: [['Jagdleder', 'rJagd', 'iJagd'], ['Waldleder', 'rGruen', 'iGruen'], ['Nietenleder', 'rNieten', 'iNieten'], ['Waldläufer-Wams', 'rWald', 'iWald'], ['Streuner-Mantel', 'rStreuner', 'iStreuner'], ['Schuppenwams', 'rSchuppe', 'iSchuppe']],
  magier: [['Braune Robe', 'rRobeBraun', 'iRobe1'], ['Blaue Robe', 'rRobeBlau', 'iRobe2'], ['Lila Robe', 'rRobeLila', 'iRobe3'], ['Rotgoldene Robe', 'rRobeRot', 'iRobe4'], ['Nachtrobe', 'rRobeNacht', 'iRobe5'], ['Regenbogenrobe', 'rRobeBunt', 'iRobe6']],
};
// Was die Figur sonst trägt (nur Aussehen)
export const AUSSEHEN = {
  neuling: { beine: 'hoseBraun', schuhe: 'schuhKurz', kopf: [null] },
  krieger: { beine: 'beinPanzer', schuhe: 'schuhGrau', schild: ['sRund', 'sRund', 'sDrachen', 'sDrachen', 'sRitter', 'sGold'], kopf: [null, null, 'kHelm', 'kHelm', 'kHelm2', 'kHelmGold'] },
  jaeger: { beine: 'hoseGruen', schuhe: 'schuhBraun', umhang: 'umhangGruen', kopf: [null, null, 'kKapuze', 'kKapuze', 'kFeder', 'kFeder'] },
  magier: { beine: 'hoseBlau', schuhe: 'schuhKurz', kopf: [null, 'kHutBlau', 'kHutBlau', 'kHutLila', 'kHutLila', 'kHutRot'] },
};
export const HAARE = ['haarKurzSchwarz', 'haarBraun', 'haarKurzGelb', 'haarKurzRot', 'haarLangSchwarz', 'haarLangGelb', 'haarLangRot', 'haarZopf', 'haarFemSchwarz', 'haarFemRot'];

// Wesenszüge an seltener Ausrüstung und auf Karten: verändern, wie sich der innere Kompass verhält
export const ZUEGE = {
  heisssporn: { name: 'Heißsporn', text: 'Wut baut sich schneller auf. In der Wut +10 % Schaden.' },
  dickesFell: { name: 'Dickes Fell', text: 'Treffer drücken deine Stimmung nur halb so stark.' },
  ruhepol: { name: 'Ruhepol', text: 'Deine Energie beruhigt sich doppelt so schnell.' },
  frohnatur: { name: 'Frohnatur', text: 'Siege heben deine Stimmung stärker.' },
  eisern: { name: 'Eisern', text: 'Übermut und Wut kosten dich nur halb so viel Abwehr.' },
  ausdauer: { name: 'Ausdauer', text: 'Du wirst nur halb so schnell müde.' },
};

// Monster. art: nah (läuft hin und schlägt), fern (hält Abstand und schießt), flitzer (schnell, zickzack), stuermer (nimmt Anlauf und rennt)
// l = Level · lf / sf = Leben / Schaden mal · v = Tempo · gr = Größe · karte = Karten-Familie
export const MONSTER = {
  ratte: { name: 'Ratte', bild: 'ratte', gruppe: 'tier', l: 1, art: 'nah', lf: 0.7, sf: 0.8, v: 2.6 },
  fledermaus: { name: 'Fledermaus', bild: 'fledermaus', gruppe: 'tier', l: 1, art: 'flitzer', lf: 0.6, sf: 0.7, v: 3.4, fliegt: true },
  schleim: { name: 'Roter Schleim', bild: 'schleim', gruppe: 'schleim', l: 2, art: 'nah', lf: 1.3, sf: 0.8, v: 1.7 },
  schlange: { name: 'Schlange', bild: 'schlange', gruppe: 'tier', l: 2, art: 'nah', lf: 0.8, sf: 1.1, v: 2.9 },
  biene: { name: 'Riesenbiene', bild: 'biene', gruppe: 'tier', l: 3, art: 'flitzer', lf: 0.6, sf: 0.9, v: 3.8, fliegt: true },
  pilz: { name: 'Wanderpilz', bild: 'pilz', gruppe: 'pflanze', l: 3, art: 'fern', lf: 1.1, sf: 0.8, v: 1.4, geschoss: 'stich' },
  wolf: { name: 'Wolf', bild: 'wolf', gruppe: 'tier', l: 4, art: 'stuermer', lf: 1, sf: 1.1, v: 3.2 },
  frosch: { name: 'Riesenfrosch', bild: 'frosch', gruppe: 'tier', l: 3, art: 'nah', lf: 1, sf: 0.9, v: 2.4 },

  kobold: { name: 'Kobold', bild: 'kobold', gruppe: 'volk', l: 3, art: 'nah', lf: 0.9, sf: 0.9, v: 2.8 },
  riesenFledermaus: { name: 'Riesenfledermaus', bild: 'riesenFledermaus', gruppe: 'tier', l: 4, art: 'flitzer', lf: 0.7, sf: 0.9, v: 3.7, fliegt: true },
  kaefer: { name: 'Panzerkäfer', bild: 'kaefer', gruppe: 'tier', l: 4, art: 'nah', lf: 1.6, sf: 0.9, v: 1.8, panzer: 0.25 },
  goblin: { name: 'Goblin', bild: 'goblin', gruppe: 'volk', l: 4, art: 'fern', lf: 0.8, sf: 0.9, v: 2.6, geschoss: 'steinpfeil' },
  koboldGross: { name: 'Kobold-Schläger', bild: 'koboldGross', gruppe: 'volk', l: 5, art: 'nah', lf: 1.3, sf: 1.2, v: 2.5, gr: 1.1 },
  spinne: { name: 'Höhlenspinne', bild: 'spinne', gruppe: 'tier', l: 5, art: 'stuermer', lf: 0.9, sf: 1.1, v: 3.4 },
  oger: { name: 'Oger Grumm', bild: 'oger', gruppe: 'volk', l: 7, art: 'boss', lf: 14, sf: 1.9, v: 2.3, gr: 1.9, boss: true, ruft: 'kobold' },

  wolfsSpinne: { name: 'Wolfsspinne', bild: 'wolfsSpinne', gruppe: 'tier', l: 6, art: 'stuermer', lf: 1, sf: 1.1, v: 3.5 },
  gnoll: { name: 'Gnoll', bild: 'gnoll', gruppe: 'volk', l: 6, art: 'nah', lf: 1.1, sf: 1.1, v: 2.9 },
  gnollSchamane: { name: 'Gnoll-Schamane', bild: 'gnollSchamane', gruppe: 'volk', l: 7, art: 'fern', lf: 0.9, sf: 1.1, v: 2.4, geschoss: 'blitz' },
  dornen: { name: 'Dornenjäger', bild: 'dornen', gruppe: 'pflanze', l: 6, art: 'fern', lf: 1.2, sf: 1, v: 1.2, geschoss: 'stich' },
  ork: { name: 'Ork', bild: 'ork', gruppe: 'volk', l: 7, art: 'nah', lf: 1.2, sf: 1.2, v: 2.8 },
  orkKrieger: { name: 'Ork-Krieger', bild: 'orkKrieger', gruppe: 'volk', l: 8, art: 'nah', lf: 1.5, sf: 1.3, v: 2.7, gr: 1.1, panzer: 0.15 },
  baer: { name: 'Grizzly', bild: 'baer', gruppe: 'tier', l: 8, art: 'stuermer', lf: 1.8, sf: 1.4, v: 3, gr: 1.25 },
  baumgeist: { name: 'Baumgeist', bild: 'baumgeist', gruppe: 'pflanze', l: 9, art: 'nah', lf: 2.4, sf: 1.4, v: 1.6, gr: 1.35 },
  warg: { name: 'Warg', bild: 'warg', gruppe: 'tier', l: 9, art: 'stuermer', lf: 1.2, sf: 1.3, v: 3.6, gr: 1.1 },

  skelett: { name: 'Skelett', bild: 'skelett', gruppe: 'untot', l: 9, art: 'nah', lf: 0.9, sf: 1.1, v: 2.7 },
  schaedel: { name: 'Flugschädel', bild: 'schaedel', gruppe: 'untot', l: 9, art: 'flitzer', lf: 0.7, sf: 1, v: 3.9, fliegt: true },
  geist: { name: 'Geist', bild: 'geist', gruppe: 'untot', l: 10, art: 'fern', lf: 0.9, sf: 1.1, v: 2.3, geschoss: 'frost', fliegt: true },
  mumie: { name: 'Mumie', bild: 'mumie', gruppe: 'untot', l: 10, art: 'nah', lf: 2, sf: 1.3, v: 1.7, panzer: 0.2 },
  skelettKrieger: { name: 'Skelett-Krieger', bild: 'skelettKrieger', gruppe: 'untot', l: 11, art: 'nah', lf: 1.4, sf: 1.4, v: 2.8, gr: 1.1 },
  gespenst: { name: 'Gespenst', bild: 'gespenst', gruppe: 'untot', l: 11, art: 'stuermer', lf: 1, sf: 1.3, v: 3.4, fliegt: true },
  lich: { name: 'Lich Morvan', bild: 'lich', gruppe: 'untot', l: 12, art: 'boss', lf: 10, sf: 1.5, v: 2.2, geschoss: 'frost', gr: 1.7, boss: true, ruft: 'skelett', zaubert: true },

  feuerFledermaus: { name: 'Feuerfledermaus', bild: 'feuerFledermaus', gruppe: 'feuer', l: 12, art: 'flitzer', lf: 0.7, sf: 1, v: 4, fliegt: true },
  hoellenhund: { name: 'Höllenhund', bild: 'hoellenhund', gruppe: 'feuer', l: 13, art: 'stuermer', lf: 1.1, sf: 1.3, v: 3.7 },
  teufelchen: { name: 'Teufelchen', bild: 'teufelchen', gruppe: 'feuer', l: 13, art: 'fern', lf: 0.9, sf: 1.2, v: 2.8, geschoss: 'flamme' },
  feuerGeist: { name: 'Feuergeist', bild: 'feuerGeist', gruppe: 'feuer', l: 14, art: 'nah', lf: 1.3, sf: 1.4, v: 2.9, fliegt: true },
  lavaWurm: { name: 'Lavawurm', bild: 'lavaWurm', gruppe: 'feuer', l: 14, art: 'fern', lf: 1.5, sf: 1.3, v: 0.8, geschoss: 'flamme' },
  feuerRiese: { name: 'Feuerriese', bild: 'feuerRiese', gruppe: 'feuer', l: 15, art: 'nah', lf: 2.6, sf: 1.6, v: 2.2, gr: 1.5 },
  // Spiegelgang (Sonder-Dungeon, nur nach dem Thema Mobbing)
  schemen: { name: 'Spottschatten', bild: 'schemen', gruppe: 'schatten', l: 7, art: 'flitzer', lf: 0.8, sf: 1.1, v: 3.7, fliegt: true },
  phantom: { name: 'Zerrbild', bild: 'phantom', gruppe: 'schatten', l: 7, art: 'nah', lf: 1.1, sf: 1.1, v: 2.8 },
  kobaltAuge: { name: 'Starrauge', bild: 'kobaltAuge', gruppe: 'schatten', l: 8, art: 'fern', lf: 0.9, sf: 1.1, v: 1.6, geschoss: 'magie', fliegt: true },
  schattenKobold: { name: 'Tuschelkobold', bild: 'schattenKobold', gruppe: 'schatten', l: 8, art: 'flitzer', lf: 0.8, sf: 1.0, v: 3.9 },
  wasserspeier: { name: 'Steinwächter', bild: 'wasserspeier', gruppe: 'schatten', l: 9, art: 'stuermer', lf: 1.6, sf: 1.3, v: 3.1, panzer: 0.2 },
  nachtmahr: { name: 'Flüsterschatten', bild: 'nachtmahr', gruppe: 'schatten', l: 10, art: 'boss', lf: 10, sf: 1.5, v: 2.4, geschoss: 'magie', gr: 1.8, boss: true, ruft: 'schemen', zaubert: true },
  drache: { name: 'Glutdrache Ashkar', bild: 'drache', gruppe: 'feuer', l: 16, art: 'boss', lf: 12, sf: 1.6, v: 2.4, geschoss: 'flamme', gr: 2.2, boss: true, ruft: 'teufelchen', zaubert: true },
};

// Essen: verändert den Kompass (e = Energie, s = Stimmung) und heilt etwas
export const ESSEN = {
  apfel: { name: 'Apfel', bild: 'apfel', preis: 6, heil: 0.08, e: 0, s: 0.2, text: 'Hebt die Stimmung ein wenig.' },
  brot: { name: 'Brot', bild: 'brot', preis: 8, heil: 0.15, e: -0.2, s: 0.1, text: 'Macht satt und ruhig.' },
  honig: { name: 'Honigwabe', bild: 'honig', preis: 14, heil: 0.05, e: 0.35, s: 0.15, text: 'Macht wach: mehr Energie.' },
  pizza: { name: 'Pizza', bild: 'pizza', preis: 20, heil: 0.2, e: 0, s: 0.45, text: 'Hebt die Stimmung deutlich.' },
};
export const TRANK = { name: 'Heiltrank', bild: 'trankRot', preis: 12, heil: 0.4, lade: 8 };

// Gebiete. art: stadt / feld / dungeon. monster: [Art, Gewicht]. boden / wand: Kachel-Reihen aus dem Atlas
export const GEBIETE = {
  stadt: { name: 'Akademie Funkenhain', art: 'stadt', musik: 'hafen', stufe: 0 },
  wiese: { name: 'Nebelwiese', art: 'feld', musik: 'quellen', stufe: [1, 4], b: 64, h: 46, boden: 'gras', baum: 'baumGruen', baum2: 'baumDunkel', anzahl: 30,
    monster: [['ratte', 5], ['fledermaus', 4], ['schleim', 4], ['schlange', 3], ['frosch', 2], ['biene', 3], ['pilz', 2], ['wolf', 2]],
    tore: [{ nach: 'stadt', seite: 'N', bild: 'bogen', text: 'Akademie Funkenhain' }, { nach: 'hoehle', seite: 'O', bild: 'hoehleEin', text: 'Koboldhöhle · Level 3–7' }, { nach: 'wald', seite: 'S', bild: 'bogen', text: 'Flüsterwald · Level 5–9' }] },
  hoehle: { name: 'Koboldhöhle', art: 'dungeon', musik: 'moor', stufe: [3, 6], etagen: 2, boden: 'hoehle', wand: 'fels', anzahl: 16, dunkel: 0.7,
    monster: [['kobold', 5], ['riesenFledermaus', 3], ['kaefer', 3], ['goblin', 3], ['koboldGross', 2], ['spinne', 2]], boss: 'oger', raus: 'wiese' },
  wald: { name: 'Flüsterwald', art: 'feld', musik: 'dschungel', stufe: [5, 9], b: 70, h: 50, boden: 'moos', baum: 'mangrove', baum2: 'baumDunkel', anzahl: 36, dunkel: 0.25,
    monster: [['wolfsSpinne', 3], ['gnoll', 5], ['gnollSchamane', 2], ['dornen', 2], ['ork', 4], ['orkKrieger', 2], ['baer', 2], ['baumgeist', 1], ['warg', 2]],
    tore: [{ nach: 'wiese', seite: 'N', bild: 'bogen', text: 'Nebelwiese' }, { nach: 'gruft', seite: 'W', bild: 'gruftEin', text: 'Alte Gruft · Level 9–12' }, { nach: 'vulkan', seite: 'S', bild: 'vulkanEin', text: 'Glutschlund · Level 12–16' }, { nach: 'spiegel', seite: 'O', bild: 'portal', text: 'Spiegelgang · Level 7–10', anf: { themen: ['mobbing'] } }] },
  gruft: { name: 'Alte Gruft', art: 'dungeon', musik: 'klippen', stufe: [9, 11], etagen: 3, boden: 'gruft', wand: 'gruftWand', anzahl: 18, dunkel: 0.78,
    monster: [['skelett', 5], ['schaedel', 3], ['geist', 3], ['mumie', 2], ['skelettKrieger', 3], ['gespenst', 2]], boss: 'lich', raus: 'wald' },
  spiegel: { name: 'Spiegelgang', art: 'dungeon', musik: 'glimmer', stufe: [7, 9], etagen: 2, boden: 'eis', wand: 'marmorWand', anzahl: 16, dunkel: 0.72, anf: { themen: ['mobbing'] },
    monster: [['schemen', 4], ['phantom', 4], ['kobaltAuge', 3], ['schattenKobold', 3], ['wasserspeier', 2]], boss: 'nachtmahr', raus: 'wald' },
  vulkan: { name: 'Glutschlund', art: 'dungeon', musik: 'vulkan', stufe: [12, 15], etagen: 3, boden: 'vulkan', wand: 'vulkanWand', anzahl: 18, dunkel: 0.5, lava: true,
    monster: [['feuerFledermaus', 4], ['hoellenhund', 3], ['teufelchen', 3], ['feuerGeist', 3], ['lavaWurm', 2], ['feuerRiese', 1]], boss: 'drache', raus: 'wald' },
};


// ---- Ergänzungen bei der Umsetzung (5.12.2026) ----

// Rüstung einer Rüstungs-Stufe t (1–6): Rüstungswert und Leben, beides × Seltenheit
export const ruestungWert = (t) => Math.round(4 + 7 * t);
export const ruestungLeben = (t) => Math.round(6 + 12 * t);
// Verkaufspreis eines Gegenstands (Gold)
export const verkaufWert = (t, sel, plus) => Math.round((6 + 7 * t) * [1, 2.2, 5, 12][sel] * (1 + 0.25 * plus));
// Stufe der Beute nach Monster-Level
export const waffenStufe = (l) => Math.max(1, Math.min(8, 1 + Math.floor((l - 1) / 2)));
export const ruestungStufe = (l) => Math.max(1, Math.min(6, 1 + Math.floor((l - 1) / 2.6)));
export const goldBeute = (l) => [2 + l, 5 + 3 * l];

// Held: allgemeine Werte
export const HELD = {
  krit: 0.08, kritMal: 1.6,
  ausweichen: { weite: 3.2, dauer: 0.22, schutz: 0.32, lade: 0.9 },
  inventarPlaetze: 30,
  startGold: 30, startTraenke: 3,
  epUnterLevel: 2,     // Monster, die mehr als so viele Level unter dir sind, geben weniger EP (−20 % je Level, min. 10 %)
  regenStadt: 0.06,    // Heilung pro Sekunde (Anteil) in der Akademie
};

// Beute-Chancen (je besiegtes Monster)
export const BEUTE = {
  gegenstand: 0.14, eigeneKlasse: 0.75, trank: 0.06, essen: 0.05, stein: 0.05, karte: 0.025,
  eliteStein: 0.35, eliteKarte: 0.12, bossSteine: [2, 3], bossKarte: 0.4, bossGegenstaende: 2,
  truhe: { gold: 3, stein: 0.5, gegenstand: 1 },
};
export const ELITE = { anteil: 0.05, leben: 2.5, schaden: 1.3, ep: 3, gr: 1.25, namen: ['aus dem Nebel', 'mit Eisenhaut', 'im Zorn', 'aus der Tiefe', 'vom alten Stamm', 'mit Sturmblick'] };   // Zusatz hinter dem Namen: „Ratte aus dem Nebel“

// Innerer Kompass: Wirkung bei voller Stärke und Ereignisse (e = Energie, s = Stimmung). Siehe KONZEPT.md
export const KOMPASS = {
  wirkung: {
    wut: { schaden: 0.30, takt: 0.10, abwehr: -0.25, konz: -0.30 },
    schwung: { tempo: 0.15, takt: 0.15, krit: 0.10, ep: 0.10, uebermut: -0.15 },
    fokus: { kritSchaden: 0.40, lade: 0.30, krit: 0.05, heil: 0.012 },
    tief: { abwehr: 0.15, rast: 2, tempo: -0.15, schaden: -0.15 },
  },
  // Klassen-Abweichungen (ersetzen einzelne Werte)
  klasse: {
    krieger: { wut: { schaden: 0.40, abwehr: -0.15 } },
    jaeger: { schwung: { tempo: 0.22, takt: 0.20, krit: 0.15 } },
    magier: { fokus: { kritSchaden: 0.55, lade: 0.40, schaden: 0.12 }, wut: { konz: -0.45 } },
  },
  ausraster: { schaden: 0.80, abwehr: -0.40, dauer: 6, anschlag: 1.5 },
  muedeAb: 480,          // Sekunden Kampf ohne Rast
  drift: 9,              // Zeitkonstante (s) des Zurückdriftens zur Mitte
  ereignis: {
    treffer: { e: 0.10, s: -0.06, f: 0.5 }, sieg: { e: 0.04, s: 0.07 }, siegElite: { e: 0.1, s: 0.18 }, krit: { e: 0.02, s: 0.03 },
    serie: { s: 0.03 }, seltenBeute: { s: 0.12 }, level: { e: 0.2, s: 0.4 }, ausgewichen: { e: -0.06, s: 0.05 },
    tod: { e: -0.5, s: -0.7 }, aufwertJa: { s: 0.3 }, aufwertNein: { s: -0.35 }, wenigLeben: { e: 0.25 }, bedraengt: { e: 0.1 },
    sauber: { e: -0.04, s: 0.04 },   // Sieg ohne Treffer in den letzten 5 s („kontrolliert spielen“)
    rast: { e: -0.4, s: 0.5 }, schrei: { e: 0.35, s: 0.15 }, zielen: { e: -0.3, s: 0.1 }, sammeln: { e: -0.4, s: 0.05 },
  },
};

// Akademie: Meister, Übungsplätze, Aufnahmeprüfungen (Level 3)
export const PRUEFUNG_LEVEL = 3;
export const PRUEFUNGEN = {
  krieger: { meister: 'Schwertmeisterin Hilde', bild: 'nMeisterinKlinge', platz: 'Klingen', ziel: ['schleim', 'schlange'], zielText: 'Schleime oder Schlangen', n: 6,
    elite: { monster: 'schlange', name: 'Zischelzahn' } },
  jaeger: { meister: 'Bogenmeister Arno', bild: 'nMeisterBogen', platz: 'Bogen', ziel: ['fledermaus', 'biene'], zielText: 'Fledermäuse oder Bienen', n: 6,
    elite: { monster: 'fledermaus', name: 'Nachtflügel' } },
  magier: { meister: 'Zaubermeisterin Ilka', bild: 'nMeisterinZauber', platz: 'Zauber', ziel: ['pilz', 'frosch'], zielText: 'Wanderpilze oder Frösche', n: 6,
    elite: { monster: 'pilz', name: 'Moderhut' } },
};

// ---- Werte (Eigenschaften), Wunsch vom 5.12.2026 ----
// Jede Figur hat sechs Eigenschaften. Grundwert 5, je Level-Aufstieg PUNKTE_JE_LEVEL Punkte zum Verteilen.
export const PUNKTE_JE_LEVEL = 4;
export const ATTRIBUTE = {
  kraft: { name: 'Kraft', kurz: 'KRA', text: 'Mehr Nahkampf-Schaden, mehr Platz in der Tasche' },
  gewandtheit: { name: 'Gewandtheit', kurz: 'GEW', text: 'Schnellere Angriffe, Treffern ausweichen' },
  ausdauer: { name: 'Ausdauer', kurz: 'AUS', text: 'Mehr Leben, mehr Rüstung' },
  geist: { name: 'Geist', kurz: 'GEI', text: 'Mehr Zauber-Schaden, Fähigkeiten laden schneller' },
  geschick: { name: 'Geschick', kurz: 'GES', text: 'Seltener daneben, mehr Fernkampf-Schaden' },
  glueck: { name: 'Glück', kurz: 'GLÜ', text: 'Mehr kritische Treffer, mehr Beute' },
};
// Wirkung je Punkt (alle Punkte zählen, auch der Grundwert)
export const ATT_WIRKUNG = {
  kraft: { nahSchaden: 0.025, plaetze: 1 }, gewandtheit: { takt: 0.012, ausweichen: 0.008 }, ausdauer: { leben: 4, ruestung: 1 },
  geist: { zauberSchaden: 0.03, lade: 0.015 }, geschick: { treffer: 0.012, fernSchaden: 0.025 }, glueck: { krit: 0.004, beute: 0.03 },
};
export const TREFFER_GRUND = 0.86;        // Trefferchance ohne Geschick (gegen gleich starke Monster)
export const AUSWEICHEN_MAX = 0.25;
export const TASCHE_GRUND = 16;           // Taschenplätze ohne Kraft
// Startwerte je Klasse (beim Klassenwechsel werden die Grundwerte angehoben) und Empfehlung
export const KLASSEN_ATT = {
  neuling: { plus: {}, empfohlen: ['kraft', 'ausdauer'] },
  krieger: { plus: { kraft: 4, ausdauer: 3 }, empfohlen: ['kraft', 'ausdauer', 'gewandtheit'] },
  jaeger: { plus: { geschick: 4, gewandtheit: 3 }, empfohlen: ['geschick', 'gewandtheit', 'glueck'] },
  magier: { plus: { geist: 5, glueck: 2 }, empfohlen: ['geist', 'ausdauer', 'glueck'] },
};
// Boni auf Ausrüstung: welche Eigenschaften eine Klasse bevorzugt auf Waffen / Rüstungen bekommt
export const GEG_ATT = {
  krieger: { waffe: ['kraft', 'gewandtheit', 'glueck'], ruestung: ['ausdauer', 'kraft', 'gewandtheit'] },
  jaeger: { waffe: ['geschick', 'gewandtheit', 'glueck'], ruestung: ['gewandtheit', 'geschick', 'ausdauer'] },
  magier: { waffe: ['geist', 'glueck', 'geschick'], ruestung: ['geist', 'ausdauer', 'glueck'] },
  neuling: { waffe: ['kraft'], ruestung: ['ausdauer'] },
};
export const gegAttMenge = (t, sel) => Math.round(1 + t * 0.7 + sel * 0.8);
export const gegLevel = (typ, t) => (typ === 'waffe' ? Math.max(1, 2 * t - 2) : Math.max(1, Math.round((t - 1) * 2.6)));

// ---- Karten: eine Karte je Monster ----
// w = Werte (schaden, krit, kritSchaden, takt, tempo, leben, ruestung, gold, lade oder eine Eigenschaft), gegen = Schaden gegen eine Gruppe,
// zug = Wesenszug für den Kompass. Karten stecken in Waffen und Rüstungen (Plätze nach Seltenheit).
export const GRUPPEN = { tier: 'Tiere', pflanze: 'Pflanzen', schleim: 'Schleime', volk: 'Kobolde, Orks und Riesen', untot: 'Untote', feuer: 'Feuerwesen', schatten: 'Schatten' };
export const KARTEN_CHANCE = { normal: 0.01, elite: 0.05, boss: 0.2 };
export const KARTEN = {
  ratte: { w: { gewandtheit: 2 } }, fledermaus: { w: { krit: 0.03 } }, schleim: { zug: 'dickesFell' }, schlange: { w: { takt: 0.05 } },
  biene: { zug: 'ausdauer' }, pilz: { w: { leben: 30 } }, wolf: { w: { schaden: 0.06 } }, frosch: { w: { geschick: 3 } },
  kobold: { w: { gold: 0.2 } }, riesenFledermaus: { w: { krit: 0.04 } }, kaefer: { w: { ruestung: 8 } }, goblin: { w: { geschick: 3, glueck: 2 } },
  koboldGross: { w: { kraft: 3, ausdauer: 2 } }, spinne: { w: { kritSchaden: 0.2 } }, oger: { zug: 'heisssporn', w: { schaden: 0.1 } },
  wolfsSpinne: { gegen: { tier: 0.15 } }, gnoll: { zug: 'frohnatur' }, gnollSchamane: { w: { geist: 4 } }, dornen: { gegen: { pflanze: 0.15 } },
  ork: { w: { schaden: 0.08 } }, orkKrieger: { w: { kraft: 5 } }, baer: { zug: 'eisern' }, baumgeist: { w: { leben: 60 } }, warg: { w: { tempo: 0.07 } },
  skelett: { gegen: { untot: 0.15 } }, schaedel: { w: { krit: 0.06 } }, geist: { zug: 'ruhepol' }, mumie: { w: { ruestung: 14 } },
  skelettKrieger: { w: { kraft: 4, ausdauer: 4 } }, gespenst: { w: { gewandtheit: 5 } }, lich: { w: { lade: 0.15, geist: 6 } },
  feuerFledermaus: { w: { glueck: 5 } }, hoellenhund: { gegen: { feuer: 0.15 } }, teufelchen: { w: { geist: 6 } }, feuerGeist: { w: { takt: 0.1 } },
  lavaWurm: { w: { ruestung: 20 } }, feuerRiese: { w: { leben: 100 } }, drache: { w: { schaden: 0.15, leben: 80 } },
  schemen: { gegen: { schatten: 0.15 } }, phantom: { w: { gewandtheit: 4, glueck: 2 } }, kobaltAuge: { w: { geschick: 5 } }, schattenKobold: { w: { takt: 0.08 } },
  wasserspeier: { w: { ruestung: 12, ausdauer: 2 } }, nachtmahr: { zug: 'dickesFell', w: { ausdauer: 6, schaden: 0.08 } },
};

// ---- Lern-Schranken: Lernpfad (Themen und Fächer) ----
// Themen (sozial-emotional) mit Voraussetzungen. Erledigtes schaltet Klassen, Meisterstücke und Sonder-Dungeons frei.
export const THEMEN = {
  gefuehle: { name: 'Gefühle erkennen', vor: [] },
  ich: { name: 'Ich', vor: [] },
  gedanken: { name: 'Gedanken', vor: ['gefuehle'] },
  wut: { name: 'Wut', vor: ['gefuehle'] },
  stress: { name: 'Stress', vor: ['gefuehle'] },
  grenzen: { name: 'Grenzen', vor: ['gefuehle'] },
  empathie: { name: 'Empathie', vor: ['gefuehle'] },
  reden: { name: 'Reden', vor: ['gefuehle'] },
  selbstwert: { name: 'Selbstwert', vor: ['ich'] },
  akku: { name: 'Akku', vor: ['stress'] },
  mut: { name: 'Mut', vor: ['selbstwert'] },
  vielfalt: { name: 'Vielfalt', vor: ['empathie'] },
  freundschaft: { name: 'Freundschaft', vor: ['empathie', 'reden'] },
  streit: { name: 'Streit', vor: ['wut', 'reden'] },
  mobbing: { name: 'Mobbing', vor: ['gefuehle', 'grenzen'] },
  netz: { name: 'Netz', vor: ['grenzen'] },
  gruppendruck: { name: 'Gruppendruck', vor: ['grenzen', 'selbstwert'] },
  zivilcourage: { name: 'Zivilcourage', vor: ['mobbing', 'mut'] },
  zukunft: { name: 'Zukunft', vor: ['selbstwert', 'akku'] },
};
// Fächer mit je 9 Modulen; Modul n braucht Modul n−1. Ids: deutsch1 … mathe9 … francais9
export const FAECHER = { deutsch: 'Deutsch', mathe: 'Mathe', francais: 'Français' };
export const MODUL_ANZAHL = 9;
export const LERN_LOHN = { steine: 2, ep: 40 };   // für jede bestandene Lektion

// Anforderungen: { level, themen: [...], module: Zahl (beliebige) oder [...] (bestimmte) }
export const KLASSEN_ANF = { level: 3, themen: ['gefuehle'], module: 1 };   // Neuling → erste Klasse (dazu die praktische Prüfung)
export const STUFE2 = {
  krieger: { name: 'Klingenmeister', nameF: 'Klingenmeisterin', anf: { level: 12, themen: ['gefuehle', 'wut', 'grenzen'], module: 3 }, bonus: 0.1 },
  jaeger: { name: 'Meisterjäger', nameF: 'Meisterjägerin', anf: { level: 12, themen: ['gefuehle', 'stress', 'empathie'], module: 3 }, bonus: 0.1 },
  magier: { name: 'Erzmagier', nameF: 'Erzmagierin', anf: { level: 12, themen: ['gefuehle', 'gedanken', 'akku'], module: 3 }, bonus: 0.1 },
};
// Meisterstücke beim Schmied: beste Ausrüstung, gesperrt hinter Level und Lernen
export const MEISTERSTUECKE = [
  { id: 'funkenwaffe', name: 'Funken-Meisterwaffe', typ: 'waffe', t: 5, sel: 2, gold: 600, steine: 4, anf: { level: 8, themen: ['grenzen'], module: 2 } },
  { id: 'herzpanzer', name: 'Herz-Rüstung', typ: 'ruestung', t: 4, sel: 2, gold: 500, steine: 3, anf: { level: 8, themen: ['empathie'], module: 2 } },
  { id: 'sternwaffe', name: 'Sternen-Meisterwaffe', typ: 'waffe', t: 8, sel: 3, gold: 3000, steine: 10, anf: { level: 15, themen: ['zivilcourage'], module: 6 } },
];

// ---- Nebenaufgaben (Quests) der Akademie ----
// art: hole (Monster lassen Dinge fallen), jage (Monster besiegen), finde (Gegenstand in einem Gebiet), boss
export const QUESTS = {
  pilzsuppe: { von: 'koch', name: 'Pilzsuppe', text: 'Bring mir 5 Pilzhüte von Wanderpilzen auf der Nebelwiese.', art: 'hole', monster: ['pilz'], ding: 'Pilzhut', n: 5, chance: 0.6, lohn: { gold: 40, ep: 60, essen: { pizza: 2 } } },
  amulett: { von: 'haendler', name: 'Verlorenes Amulett', text: 'Ich habe mein Amulett auf der Nebelwiese verloren. Es glitzert. Findest du es?', art: 'finde', gebiet: 'wiese', ding: 'Miras Amulett', lohn: { gold: 60, ep: 50, traenke: 3 } },
  kobolde: { von: 'schmied', name: 'Kobold-Plage', text: 'Die Kobolde in der Koboldhöhle stehlen mein Erz. Besiege 8 Kobolde.', art: 'jage', monster: ['kobold', 'koboldGross'], n: 8, lohn: { gold: 90, ep: 150, steine: 2 } },
  woelfe: { von: 'meister_jaeger', name: 'Wolfsrudel', text: 'Wölfe bedrohen die Wiese. Besiege 6 Wölfe.', art: 'jage', monster: ['wolf', 'warg'], n: 6, lohn: { gold: 70, ep: 120, gegenstand: true } },
  klinge: { von: 'meister_krieger', name: 'Die alte Klinge', text: 'Im Flüsterwald liegt meine alte Übungsklinge. Bring sie mir zurück.', art: 'finde', gebiet: 'wald', ding: 'Hildes alte Klinge', lohn: { gold: 120, ep: 250, steine: 2 } },
  oger: { von: 'rektorin', name: 'Der Oger in der Höhle', text: 'Oger Grumm macht die Koboldhöhle unsicher. Besiege ihn.', art: 'boss', monster: ['oger'], n: 1, lohn: { gold: 200, ep: 300, steine: 3 } },
};
export const TOD_EP = 0.1;   // Anteil der EP bis zum nächsten Level, den eine Niederlage kostet (nie ein Level)
