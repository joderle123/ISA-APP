// Funkenreich – Inhalt: Ausrüstungsplätze, neue Teile, Sets und Materialien (WELT.md §6, nur Daten).
export const PLAETZE = ['waffe', 'nebenhand', 'ruestung', 'kopf', 'umhang', 'schuhe', 'ring', 'amulett'];
export const PLATZ_NAME = { waffe: 'Waffe', nebenhand: 'Nebenhand', ruestung: 'Rüstung', kopf: 'Kopf', umhang: 'Umhang', schuhe: 'Schuhe', ring: 'Ring', amulett: 'Amulett' };
// Neue Teile: je Klasse (oder 'alle' für alle Klassen) eine Liste [Name, Bild]; die Stufe ist der Platz in der Liste.
export const TEILE = {
  nebenhand: {
    krieger: [['Holzschild', 'iSchild1'], ['Rundschild', 'iSchild2'], ['Buckelschild', 'iSchild3'], ['Drachenschild', 'iSchild4'], ['Turmschild', 'iSchild5'], ['Wächterschild', 'iSchild6']],
    jaeger: [['Lederköcher', 'iKoecher1'], ['Jagdköcher', 'iKoecher2'], ['Silberköcher', 'iKoecher3'], ['Sturmköcher', 'iKoecher4']],
    magier: [['Notizbuch', 'iBuch1'], ['Zauberfibel', 'iBuch2'], ['Runenbuch', 'iBuch3'], ['Sternenbuch', 'iBuch4'], ['Glutbuch', 'iBuch5'], ['Buch der Stille', 'iBuch6']],
  },
  kopf: {
    krieger: [['Lederkappe', 'iHelm1'], ['Eisenhelm', 'iHelm2'], ['Federhelm', 'iHelm3'], ['Ritterhelm', 'iHelm4'], ['Funkenhelm', 'iHelm5']],
    jaeger: [['Stoffkappe', 'iKapuze1'], ['Waldkapuze', 'iKapuze2'], ['Jägerhut', 'iKapuze3'], ['Federhut', 'iKapuze4']],
    magier: [['Filzhut', 'iHut1'], ['Spitzhut', 'iHut2'], ['Sternenhut', 'iHut3'], ['Hoher Hut', 'iHut4']],
  },
  umhang: { alle: [['Wollumhang', 'iUmhang1'], ['Reiseumhang', 'iUmhang2'], ['Waldumhang', 'iUmhang3'], ['Nachtumhang', 'iUmhang4']] },
  schuhe: { alle: [['Sandalen', 'iSchuhe1'], ['Lederstiefel', 'iSchuhe2'], ['Wanderstiefel', 'iSchuhe3'], ['Waldstiefel', 'iSchuhe4'], ['Eisenstiefel', 'iSchuhe5']] },
  ring: { alle: [['Holzring', 'iRing1'], ['Kupferring', 'iRing2'], ['Silberring', 'iRing3'], ['Goldring', 'iRing4'], ['Funkenring', 'iRing5']] },
  amulett: { alle: [['Kieselkette', 'iAmulett1'], ['Muschelamulett', 'iAmulett2'], ['Sonnenknoten', 'iAmulett3'], ['Mondkristall', 'iAmulett4'], ['Funkenamulett', 'iAmulett5']] },
};
// Grundwerte der neuen Teile: Wert = a + b · Stufe (dann × Seltenheit). Prozentwerte in Prozent.
// block: Chance in %, einen Treffer zur Hälfte abzufangen · fern / zauber: + % Schaden · tempo / ausweichen in %
export const TEIL_WERTE = {
  nebenhand: { krieger: { ruestung: [3, 4], block: [5, 1.5] }, jaeger: { schaden: [4, 2], krit: [1, 0.5] }, magier: { schaden: [4, 2], lade: [2, 1.2] } },
  kopf: { ruestung: [2, 3], leben: [4, 7] },
  umhang: { ruestung: [1, 2], ausweichen: [0.6, 0.4] },
  schuhe: { ruestung: [1, 1.5], tempo: [2, 0.8] },
  ring: { krit: [1, 0.6], kritSchaden: [3, 2.5] },
  amulett: { leben: [6, 9], schaden: [2, 1] },
};
// Anteil der Beute, die ein neues Teil statt Waffe/Rüstung ist
export const NEU_TEIL_ANTEIL = 0.5;

// Sets (2/3 Teile). Teile tragen ein Set, wenn sie im passenden Gebiet fallen (Chance je Gegenstand). boni: ab n Teilen
export const SETS = {
  wiesenwacht: { name: 'Wiesenwacht', region: 'funkenhain', chance: 0.06, teile: { kopf: 'Wiesenwacht-Kappe', umhang: 'Wiesenwacht-Umhang', schuhe: 'Wiesenwacht-Stiefel' },
    boni: { 2: { leben: 40 }, 3: { schaden: 0.08, ruestung: 15 } } },
  muellerglueck: { name: 'Müllers Glück', region: 'funkenhain', chance: 0.05, teile: { ring: 'Müllers Ring', amulett: 'Müllers Mehlknoten' },
    boni: { 2: { gold: 0.25, glueck: 6, krit: 0.04 } } },
  netzkoenigin: { name: 'Netz der Königin', region: 'fluesterwald', chance: 0.06, teile: { kopf: 'Spinnseiden-Haube', schuhe: 'Netzläufer', amulett: 'Auge der Königin' },
    boni: { 2: { tempo: 0.06, ausweichen: 0.04 }, 3: { schaden: 0.12, gegen: { tier: 0.15 } } } },
};

// Materialien: fallen von Monstern, verkaufen bei Händlern, später fürs Handwerk (Etappe D)
export const MATERIAL = {
  fell: { name: 'Fell', bild: 'mFell', preis: 4 }, erz: { name: 'Erz', bild: 'mErz', preis: 5 }, sporen: { name: 'Pilzsporen', bild: 'mSporen', preis: 4 },
  essenz: { name: 'Essenz', bild: 'mEssenz', preis: 6 }, seide: { name: 'Spinnenseide', bild: 'mSeide', preis: 8 }, kristall: { name: 'Knochenkristall', bild: 'mKristall', preis: 8 },
  mond: { name: 'Mondstaub', bild: 'mMond', preis: 12 },
};
export const MATERIAL_CHANCE = { normal: 0.14, elite: 0.6, boss: [3, 5], nachtMond: 0.05 };
