// Funkenreich – Inhalt: Regionen und Karten der großen Welt (nur Daten, siehe WELT.md §3). Etappe A: Region 1 und 2.
// art: stadt (Akademie, von Hand gebaut) · lager (sicherer Ort aus Vorlage) · feld (Biom-Erzeuger, fester Startwert) ·
//      dungeon (bei jedem Betreten neu erzeugt)
// raender: Ausgänge am Kartenrand { seite: N | S | O | W, nach } · tore: Eingänge zu Dungeons { nach, bild, text, anf }
// pos: Platz auf der Weltkarte [Spalte, Zeile] · wetter: Gewichte · geheimnisse: 2–4 je Karte · wahrzeichen: Vorlagen
// monster: [Art, Gewicht] · nacht / regen: Arten, die zu dieser Zeit doppelt so oft kommen

export const REGIONEN = {
  funkenhain: { name: 'Funkenhain', stufe: [1, 12], farbe: '#9bd36a', text: 'Wiesen, Bach und Mühle rund um die Akademie.' },
  fluesterwald: { name: 'Flüsterwald', stufe: [10, 22], farbe: '#4f9a6a', text: 'Alter Wald voller Nebel, Pilze und Spinnen.' },
};

export const KARTEN = {
  // ---------- Region 1: Funkenhain ----------
  stadt: { name: 'Akademie Funkenhain', region: 'funkenhain', art: 'stadt', musik: 'hafen', stufe: 0, pos: [1, 0], ort: true, teleport: 0,
    raender: [{ seite: 'S', nach: 'wiese' }, { seite: 'W', nach: 'klingenhalle' }, { seite: 'O', nach: 'zauberturm' }], wetter: { klar: 7, regen: 2, nebel: 1 }, draussen: true },
  // Innenräume der Grundakademie (eigene Karten, Türen führen hinein und hinaus)
  halle: { name: 'Große Halle', region: 'funkenhain', art: 'innen', musik: 'hafen', stufe: 0 },
  bibliothek: { name: 'Bibliothek', region: 'funkenhain', art: 'innen', musik: 'glimmer', stufe: 0 },
  speisesaal: { name: 'Speisesaal', region: 'funkenhain', art: 'innen', musik: 'hafen', stufe: 0 },
  unterricht1: { name: 'Raum der Gefühle', region: 'funkenhain', art: 'innen', musik: 'glimmer', stufe: 0 },
  unterricht2: { name: 'Raum der Fächer', region: 'funkenhain', art: 'innen', musik: 'glimmer', stufe: 0 },
  rektorat: { name: 'Rektorat', region: 'funkenhain', art: 'innen', musik: 'glimmer', stufe: 0 },
  schlafsaal: { name: 'Schlafsaal', region: 'funkenhain', art: 'innen', musik: 'glimmer', stufe: 0 },
  // Klassen-Akademien: hier probiert der Neuling die Klasse aus und macht die Aufnahmeprüfung
  klingenhalle: { name: 'Klingenhalle', region: 'funkenhain', art: 'akademie', klasse: 'krieger', musik: 'hafen', stufe: 0, pos: [0, 0], raender: [{ seite: 'O', nach: 'stadt' }], wetter: { klar: 7, regen: 2, nebel: 1 } },
  bogenhof: { name: 'Bogenhof', region: 'funkenhain', art: 'akademie', klasse: 'jaeger', musik: 'quellen', stufe: 0, pos: [0, 1], raender: [{ seite: 'O', nach: 'wiese' }], wetter: { klar: 6, regen: 3, nebel: 2 } },
  zauberturm: { name: 'Zauberturm', region: 'funkenhain', art: 'akademie', klasse: 'magier', musik: 'glimmer', stufe: 0, pos: [2, 0], raender: [{ seite: 'W', nach: 'stadt' }], wetter: { klar: 5, regen: 2, nebel: 4 } },
  wiese: { name: 'Nebelwiese Nord', region: 'funkenhain', art: 'feld', biom: 'wiese', musik: 'quellen', stufe: [1, 4], b: 68, h: 48, anzahl: 30, pos: [1, 1],
    monster: [['ratte', 5], ['fledermaus', 4], ['schleim', 4], ['schlange', 3], ['frosch', 2], ['biene', 3], ['pilz', 2], ['wolf', 2]], nacht: ['fledermaus'], regen: ['frosch', 'schleim'],
    raender: [{ seite: 'N', nach: 'stadt' }, { seite: 'S', nach: 'wieseSued' }, { seite: 'O', nach: 'bach' }, { seite: 'W', nach: 'bogenhof' }],
    tore: [{ nach: 'hoehle', bild: 'hoehleEin', text: 'Koboldhöhle · Level 3–7', vorlage: 'hoehle' }],
    wahrzeichen: ['lager', 'ruine'], wetter: { klar: 6, regen: 2, nebel: 3 },
    geheimnisse: [{ art: 'truhe' }, { art: 'lore', text: 'Hier stand einst ein Funkenturm. Er leuchtete so hell, dass man die Nacht nicht fürchten musste.' }, { art: 'aussicht' }] },
  wieseSued: { name: 'Nebelwiese Süd', region: 'funkenhain', art: 'feld', biom: 'wiese', variante: 'sued', musik: 'quellen', stufe: [3, 6], b: 70, h: 50, anzahl: 32, pos: [1, 2],
    monster: [['schlange', 3], ['biene', 3], ['pilz', 3], ['wolf', 4], ['frosch', 3], ['schleim', 2], ['kobold', 2], ['goblin', 2], ['keiler', 3]], nacht: ['fledermaus', 'wolf'], regen: ['frosch'],
    raender: [{ seite: 'N', nach: 'wiese' }, { seite: 'O', nach: 'muehle' }],
    wahrzeichen: ['schrein', 'ruine'], wetter: { klar: 5, regen: 3, nebel: 3 },
    geheimnisse: [{ art: 'truhe' }, { art: 'lore', text: 'Die Schatten kamen leise. Zuerst verschwanden die Farben, dann die Lieder der Vögel.' }, { art: 'haendler' }] },
  bach: { name: 'Bachufer', region: 'funkenhain', art: 'feld', biom: 'bach', musik: 'quellen', stufe: [5, 8], b: 72, h: 50, anzahl: 32, pos: [2, 1],
    monster: [['frosch', 4], ['schleim', 3], ['schlange', 3], ['wolf', 3], ['goblin', 3], ['kobold', 2], ['echse', 3], ['gnoll', 2]], nacht: ['wolf'], regen: ['frosch', 'schleim'],
    raender: [{ seite: 'W', nach: 'wiese' }, { seite: 'S', nach: 'muehle' }],
    wahrzeichen: ['bruecke', 'lager'], wetter: { klar: 5, regen: 4, nebel: 2 },
    geheimnisse: [{ art: 'truhe' }, { art: 'aussicht' }, { art: 'lore', text: 'Der Bach kommt aus dem Flüsterwald. Die Leute sagen: Wer genau hinhört, hört die Bäume reden.' }] },
  muehle: { name: 'Mühlhügel', region: 'funkenhain', art: 'feld', biom: 'muehle', musik: 'quellen', stufe: [8, 12], b: 74, h: 52, anzahl: 34, pos: [2, 2],
    monster: [['gnoll', 4], ['gnollSchamane', 2], ['ork', 3], ['wolf', 2], ['warg', 2], ['keiler', 3], ['orkKrieger', 2], ['baer', 1]], nacht: ['warg'], regen: [],
    raender: [{ seite: 'N', nach: 'bach' }, { seite: 'W', nach: 'wieseSued' }, { seite: 'S', nach: 'wald' }],
    tore: [{ nach: 'spiegel', bild: 'portal', text: 'Spiegelgang · Level 7–10', anf: { themen: ['mobbing'] }, vorlage: 'ruinenTor' }],
    wahrzeichen: ['muehle', 'felder'], wetter: { klar: 7, regen: 2, nebel: 1 },
    geheimnisse: [{ art: 'truhe' }, { art: 'aussicht' }, { art: 'lore', text: 'Die alte Mühle mahlt Funkenkorn. Daraus backt Koch Benno das beste Brot der Akademie.' }, { art: 'haendler' }] },
  hoehle: { name: 'Koboldhöhle', region: 'funkenhain', art: 'dungeon', musik: 'moor', stufe: [3, 6], etagen: 2, anzahl: 16, dunkel: 0.7, stil: 'hoehle', pos: [0, 2],
    monster: [['kobold', 5], ['riesenFledermaus', 3], ['kaefer', 3], ['goblin', 3], ['koboldGross', 2], ['spinne', 2]], boss: 'oger', raus: 'wiese' },
  spiegel: { name: 'Spiegelgang', region: 'funkenhain', art: 'dungeon', musik: 'glimmer', stufe: [7, 9], etagen: 2, anzahl: 16, dunkel: 0.72, stil: 'spiegel', pos: [3, 2], anf: { themen: ['mobbing'] }, lern: 'mobbing',
    monster: [['schemen', 4], ['phantom', 4], ['kobaltAuge', 3], ['schattenKobold', 3], ['wasserspeier', 2]], boss: 'nachtmahr', raus: 'muehle' },

  // ---------- Region 2: Flüsterwald ----------
  wald: { name: 'Waldrand', region: 'fluesterwald', art: 'feld', biom: 'wald', musik: 'dschungel', stufe: [10, 13], b: 72, h: 52, anzahl: 34, dunkel: 0.12, pos: [2, 3],
    monster: [['gnoll', 3], ['ork', 4], ['orkKrieger', 2], ['warg', 3], ['baer', 2], ['dornen', 2], ['wolfsSpinne', 3], ['keiler', 2]], nacht: ['warg', 'wolfsSpinne'], regen: [],
    raender: [{ seite: 'N', nach: 'muehle' }, { seite: 'S', nach: 'tiefwald' }, { seite: 'O', nach: 'moosheim' }],
    wahrzeichen: ['lager', 'ruine'], wetter: { klar: 4, regen: 3, nebel: 3 },
    geheimnisse: [{ art: 'truhe' }, { art: 'lore', text: 'Am Waldrand beginnt das Flüstern. Es sind die alten Bäume. Sie erinnern sich an die Zeit vor den Schatten.' }, { art: 'aussicht' }] },
  moosheim: { name: 'Waldlager Moosheim', region: 'fluesterwald', art: 'lager', biom: 'lager', musik: 'hafen', stufe: 0, b: 50, h: 36, pos: [3, 3], ort: true, teleport: 60, dunkel: 0.06,
    raender: [{ seite: 'W', nach: 'wald' }, { seite: 'S', nach: 'pilz' }], wetter: { klar: 4, regen: 3, nebel: 3 }, draussen: true },
  tiefwald: { name: 'Tiefer Wald', region: 'fluesterwald', art: 'feld', biom: 'tiefwald', musik: 'dschungel', stufe: [13, 16], b: 74, h: 54, anzahl: 36, dunkel: 0.3, pos: [2, 4],
    monster: [['baumgeist', 3], ['warg', 3], ['schwarzbaer', 3], ['dryade', 2], ['ranke', 3], ['orkKrieger', 2], ['gnollSchamane', 2], ['wolfsSpinne', 2]], nacht: ['motte', 'warg'], regen: ['ranke'],
    raender: [{ seite: 'N', nach: 'wald' }, { seite: 'O', nach: 'pilz' }, { seite: 'S', nach: 'spinnenhang' }],
    tore: [{ nach: 'gruft', bild: 'gruftEin', text: 'Alte Gruft · Level 15–19', vorlage: 'ruinenTor' }],
    wahrzeichen: ['schrein', 'ruine'], wetter: { klar: 3, regen: 2, nebel: 5 },
    geheimnisse: [{ art: 'truhe' }, { art: 'lore', text: 'In der Alten Gruft schläft Morvan. Er wollte die Funken für sich allein. Darum wurde er zu Eis.' }, { art: 'haendler' }, { art: 'aussicht' }] },
  pilz: { name: 'Pilzlichtung', region: 'fluesterwald', art: 'feld', biom: 'pilz', musik: 'glimmer', stufe: [14, 17], b: 70, h: 50, anzahl: 34, dunkel: 0.2, pos: [3, 4],
    monster: [['schirmling', 4], ['sporling', 3], ['pilz', 3], ['dornen', 2], ['ranke', 2], ['dryade', 2], ['motte', 3]], nacht: ['motte'], regen: ['schirmling', 'sporling'],
    raender: [{ seite: 'N', nach: 'moosheim' }, { seite: 'W', nach: 'tiefwald' }],
    tore: [{ nach: 'labyrinth', bild: 'portal', text: 'Labyrinth der Gedanken', anf: { themen: ['gedanken'] }, vorlage: 'feenTor' }],
    wahrzeichen: ['feenring', 'schrein'], wetter: { klar: 3, regen: 3, nebel: 4 },
    geheimnisse: [{ art: 'truhe' }, { art: 'lore', text: 'Die Leuchtpilze sammeln das letzte Licht des Tages. Nachts geben sie es leise zurück.' }, { art: 'aussicht' }] },
  spinnenhang: { name: 'Spinnenhang', region: 'fluesterwald', art: 'feld', biom: 'spinnenhang', musik: 'klippen', stufe: [17, 20], b: 74, h: 52, anzahl: 36, dunkel: 0.28, pos: [2, 5],
    monster: [['spinneSprung', 4], ['spinneNetz', 3], ['tarantel', 2], ['spinneFall', 3], ['milbe', 3], ['warg', 2], ['schwarzbaer', 1]], nacht: ['spinneSprung', 'motte'], regen: [],
    raender: [{ seite: 'N', nach: 'tiefwald' }],
    tore: [{ nach: 'grotte', bild: 'hoehleEin', text: 'Spinnengrotte · Level 18–22', vorlage: 'hoehle' }, { nach: 'vulkan', bild: 'vulkanEin', text: 'Glutschlund · Level 22–27', vorlage: 'hoehle' }],
    wahrzeichen: ['netzbaum', 'ruine'], wetter: { klar: 4, regen: 1, nebel: 4 },
    geheimnisse: [{ art: 'truhe' }, { art: 'lore', text: 'Vexa, die Königin der Spinnen, webt ihr Netz aus Schatten. Wer sich darin verfängt, wird langsam.' }, { art: 'aussicht' }] },
  gruft: { name: 'Alte Gruft', region: 'fluesterwald', art: 'dungeon', musik: 'klippen', stufe: [15, 18], etagen: 3, anzahl: 18, dunkel: 0.78, stil: 'gruft', pos: [1, 4],
    monster: [['skelett', 5], ['schaedel', 3], ['geist', 3], ['mumie', 2], ['skelettKrieger', 3], ['gespenst', 2], ['minotaurus', 1]], boss: 'lich', raus: 'tiefwald' },
  grotte: { name: 'Spinnengrotte', region: 'fluesterwald', art: 'dungeon', musik: 'moor', stufe: [18, 21], etagen: 3, anzahl: 20, dunkel: 0.8, stil: 'grotte', pos: [3, 5],
    monster: [['spinneSprung', 4], ['spinneNetz', 3], ['tarantel', 3], ['spinneFall', 2], ['milbe', 3], ['spinne', 2]], boss: 'spinnenKoenigin', raus: 'spinnenhang' },
  labyrinth: { name: 'Labyrinth der Gedanken', region: 'fluesterwald', art: 'dungeon', musik: 'glimmer', stufe: [12, 15], etagen: 1, anzahl: 12, dunkel: 0.75, stil: 'spiegel', pos: [4, 4], anf: { themen: ['gedanken'] }, lern: 'gedanken',
    monster: [['phantom', 4], ['schemen', 3], ['kobaltAuge', 3]], boss: null, stub: 'Das Labyrinth wächst noch. Bald geht es hier tiefer hinein.', raus: 'pilz' },
  vulkan: { name: 'Glutschlund', region: 'fluesterwald', art: 'dungeon', musik: 'vulkan', stufe: [22, 26], etagen: 3, anzahl: 18, dunkel: 0.5, lava: true, stil: 'vulkan', pos: [1, 5],
    monster: [['feuerFledermaus', 4], ['hoellenhund', 3], ['teufelchen', 3], ['feuerGeist', 3], ['lavaWurm', 2], ['feuerRiese', 1]], boss: 'drache', raus: 'spinnenhang' },
};

// Weltboss (WELT.md §4): erscheint nach 45–90 Minuten Spielzeit auf einer festen Karte, mit Ankündigung.
export const WELTBOSS = { monster: 'grollstein', karte: 'muehle', ab: [45, 90], ankuendigung: 90, bleibt: 900,
  text: 'Der Boden bebt am Mühlhügel. Grollstein der Hügelriese erwacht bald!', da: 'Grollstein der Hügelriese ist erwacht! (Mühlhügel)' };

// Tageszeit: ein Spieltag dauert so viele echte Sekunden. Nacht von 21 bis 5 Uhr.
export const TAG = { dauer: 1440, nachtVon: 21, nachtBis: 5, wetterWechsel: 240 };
