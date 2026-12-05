// Funkenreich – Inhalt: Fertigkeitenbaum je Klasse (WELT.md §2, nur Daten). 1 Punkt je Level ab der ersten Klasse.
// Jede Fertigkeit hat Stufe 1–5. werte: je Stufe ein Wert; im Text steht {name} für den Wert der Stufe.
// pos: [Spalte, Zeile] im Baum · vor: [[Fertigkeit, Mindeststufe], …] · lade: Abklingzeit in s · anim: LPC-Bewegung
// Stufe s braucht Level ZEILE_LEVEL[Zeile] + LEVEL_JE_STUFE · (s − 1).
export const ZEILE_LEVEL = [3, 6, 10];
export const LEVEL_JE_STUFE = 3;
export const MAX_STUFE = 5;
export const LEISTE_PLAETZE = 4;
// Umverteilen beim Meister: Gold = Grund · Level · (1 + bisherige Male)
export const UMVERTEILEN_GOLD = 12;

export const FERTIGKEITEN = {
  // ---------- Krieger ----------
  wirbel: { klasse: 'krieger', name: 'Wirbelschlag', art: 'aktiv', bild: 'fWirbel', pos: [0, 0], vor: [], lade: 6, anim: 'halfslash',
    werte: { schaden: [150, 170, 190, 215, 240], radius: [2.0, 2.1, 2.2, 2.35, 2.5] }, text: 'Du drehst dich und triffst alle im Umkreis mit {schaden} % Schaden.' },
  schildstoss: { klasse: 'krieger', name: 'Schildstoß', art: 'aktiv', bild: 'fSchild', pos: [2, 0], vor: [], lade: 7, anim: 'thrust',
    werte: { schaden: [120, 135, 150, 170, 190], betaeubt: [1.0, 1.2, 1.4, 1.7, 2.0] }, text: 'Ein Stoß mit dem Schild nach vorn: {schaden} % Schaden. Getroffene sind {betaeubt} s benommen.' },
  klingenkunst: { klasse: 'krieger', name: 'Klingenkunst', art: 'passiv', bild: 'fHieb', pos: [0, 1], vor: [['wirbel', 1]],
    werte: { nah: [5, 10, 15, 20, 26], krit: [1, 2, 3, 4, 5] }, text: 'Dauerhaft: +{nah} % Nahkampf-Schaden und +{krit} % kritische Treffer.' },
  schrei: { klasse: 'krieger', name: 'Kampfschrei', art: 'aktiv', bild: 'fSchrei', pos: [1, 1], vor: [], lade: 14, anim: 'spellcast',
    werte: { betaeubt: [1.2, 1.5, 1.8, 2.1, 2.4], schaden: [10, 14, 18, 23, 28] }, text: 'Du lädst dich auf. Gegner in der Nähe sind {betaeubt} s benommen. 5 s lang +{schaden} % Schaden.' },
  eisenhaut: { klasse: 'krieger', name: 'Eisenhaut', art: 'passiv', bild: 'iSchild5', pos: [2, 1], vor: [['schildstoss', 1]],
    werte: { ruestung: [10, 20, 30, 40, 50], leben: [4, 8, 12, 16, 20] }, text: 'Dauerhaft: +{ruestung} % Rüstung und +{leben} % Leben.' },
  sprung: { klasse: 'krieger', name: 'Sprungschlag', art: 'aktiv', bild: 'fSprung', pos: [0, 2], vor: [['wirbel', 2]], lade: 9, anim: 'slash',
    werte: { schaden: [200, 225, 250, 280, 310], weite: [4, 4.5, 5, 5.5, 6] }, text: 'Du springst zum Gegner (bis {weite} Felder) und triffst alle am Landeplatz mit {schaden} % Schaden.' },
  erdspalter: { klasse: 'krieger', name: 'Erdspalter', art: 'aktiv', bild: 'erdGeist', pos: [2, 2], vor: [['schildstoss', 2]], lade: 11, anim: 'backslash',
    werte: { schaden: [180, 200, 225, 250, 280], laenge: [5, 5.5, 6, 6.5, 7] }, text: 'Du schlägst auf den Boden. Erdstacheln brechen in einer Linie ({laenge} Felder) hervor: {schaden} % Schaden.' },

  // ---------- Jäger ----------
  dreifach: { klasse: 'jaeger', name: 'Fächerschuss', art: 'aktiv', bild: 'fDreifach', pos: [0, 0], vor: [], lade: 5, anim: 'shoot',
    werte: { pfeile: [3, 3, 4, 4, 5], schaden: [90, 95, 100, 105, 110] }, text: '{pfeile} Pfeile im Fächer, jeder mit {schaden} % Schaden.' },
  zielen: { klasse: 'jaeger', name: 'Ruhige Hand', art: 'aktiv', bild: 'fZielen', pos: [2, 0], vor: [], lade: 14, anim: 'idle',
    werte: { krits: [2, 3, 3, 4, 5] }, text: 'Du wirst ruhig. Deine nächsten {krits} Schüsse treffen sicher und kritisch.' },
  feuerpfeil: { klasse: 'jaeger', name: 'Feuerpfeil', art: 'aktiv', bild: 'feuerwolke0', pos: [0, 1], vor: [['dreifach', 1]], lade: 7, anim: 'shoot',
    werte: { schaden: [160, 180, 200, 220, 245], radius: [1.3, 1.4, 1.5, 1.6, 1.8] }, text: 'Ein brennender Pfeil. Er explodiert beim Treffer: {schaden} % Schaden im Umkreis.' },
  eispfeil: { klasse: 'jaeger', name: 'Eispfeil', art: 'aktiv', bild: 'kaeltewolke0', pos: [1, 1], vor: [['dreifach', 1]], lade: 8, anim: 'shoot',
    werte: { schaden: [140, 155, 170, 185, 200], frost: [1.0, 1.25, 1.5, 1.75, 2.0] }, text: 'Ein Pfeil aus Eis: {schaden} % Schaden. Das Ziel friert {frost} s ein.' },
  adlerauge: { klasse: 'jaeger', name: 'Adlerauge', art: 'passiv', bild: 'leuchtAuge', pos: [2, 1], vor: [['zielen', 1]],
    werte: { krit: [2, 4, 6, 8, 10], weite: [0.3, 0.6, 0.9, 1.2, 1.5] }, text: 'Dauerhaft: +{krit} % kritische Treffer und +{weite} Felder Reichweite.' },
  pfeilregen: { klasse: 'jaeger', name: 'Pfeilregen', art: 'aktiv', bild: 'pfeil6', pos: [0, 2], vor: [['feuerpfeil', 2]], lade: 12, anim: 'shoot',
    werte: { schaden: [55, 65, 75, 85, 95], radius: [2.2, 2.4, 2.6, 2.8, 3.0] }, text: 'Pfeile regnen auf eine Fläche: fünfmal {schaden} % Schaden.' },
  leichtfuss: { klasse: 'jaeger', name: 'Leichtfuß', art: 'passiv', bild: 'fEile', pos: [2, 2], vor: [['adlerauge', 1]],
    werte: { tempo: [3, 6, 9, 12, 15], ausweichen: [1, 2, 3, 4, 5] }, text: 'Dauerhaft: +{tempo} % Lauftempo und +{ausweichen} % Ausweichen.' },

  // ---------- Magier ----------
  feuerball: { klasse: 'magier', name: 'Feuerball', art: 'aktiv', bild: 'fFeuerball', pos: [0, 0], vor: [], lade: 6, anim: 'spellcast',
    werte: { schaden: [200, 220, 240, 265, 290], radius: [1.9, 2.0, 2.1, 2.2, 2.4] }, text: 'Ein Feuerball. Beim Einschlag trifft er alle im Umkreis mit {schaden} % Schaden.' },
  sammeln: { klasse: 'magier', name: 'Sammeln', art: 'aktiv', bild: 'fSammeln', pos: [2, 0], vor: [], lade: 16, anim: 'spellcast',
    werte: { heil: [10, 15, 20, 25, 30], schild: [25, 30, 35, 40, 45] }, text: 'Du sammelst dich: +{heil} % Leben und ein Schild ({schild} % deines Lebens) für 4 s. Du wirst ruhiger.' },
  eiszapfen: { klasse: 'magier', name: 'Eiszapfen', art: 'aktiv', bild: 'fFrost', pos: [0, 1], vor: [['feuerball', 1]], lade: 7, anim: 'spellcast',
    werte: { zapfen: [3, 3, 4, 4, 5], schaden: [110, 125, 140, 155, 170], frost: [0.8, 1.0, 1.2, 1.4, 1.6] }, text: '{zapfen} Eiszapfen mit je {schaden} % Schaden. Getroffene frieren {frost} s ein.' },
  weisheit: { klasse: 'magier', name: 'Weisheit', art: 'passiv', bild: 'iBuch4', pos: [1, 1], vor: [['feuerball', 1]],
    werte: { zauber: [5, 10, 15, 20, 26], lade: [3, 6, 9, 12, 15] }, text: 'Dauerhaft: +{zauber} % Zauber-Schaden, Fähigkeiten laden {lade} % schneller.' },
  stillequelle: { klasse: 'magier', name: 'Stille Quelle', art: 'passiv', bild: 'mEssenz', pos: [2, 1], vor: [['sammeln', 1]],
    werte: { heil: [0.3, 0.6, 0.9, 1.2, 1.5], kritSchaden: [5, 10, 15, 20, 25] }, text: 'Im Fokus heilst du {heil} % je Sekunde. Dauerhaft +{kritSchaden} % Krit-Schaden.' },
  kettenblitz: { klasse: 'magier', name: 'Kettenblitz', art: 'aktiv', bild: 'kugelblitz', pos: [0, 2], vor: [['eiszapfen', 1]], lade: 8, anim: 'spellcast',
    werte: { schaden: [130, 145, 160, 175, 190], ziele: [3, 4, 4, 5, 6] }, text: 'Ein Blitz springt von Gegner zu Gegner ({ziele} Ziele) mit {schaden} % Schaden.' },
  erdstoss: { klasse: 'magier', name: 'Erdstoß', art: 'aktiv', bild: 'erdGeist', pos: [1, 2], vor: [['weisheit', 1]], lade: 10, anim: 'spellcast',
    werte: { schaden: [170, 190, 210, 230, 255], betaeubt: [0.8, 1.0, 1.2, 1.4, 1.6] }, text: 'Erdstacheln brechen beim Ziel hervor: {schaden} % Schaden, {betaeubt} s benommen.' },
  flammenkreis: { klasse: 'magier', name: 'Flammenkreis', art: 'aktiv', bild: 'feuerWirbel', pos: [2, 2], vor: [['sammeln', 2]], lade: 9, anim: 'spellcast',
    werte: { schaden: [130, 145, 160, 180, 200], radius: [2.4, 2.5, 2.6, 2.8, 3.0] }, text: 'Ein Kreis aus Flammen um dich: {schaden} % Schaden, Gegner werden weggestoßen.' },
};
// Reihenfolge im Baum und Start-Fertigkeit (Stufe 1 gratis mit der Klasse)
export const KLASSEN_BAUM = {
  krieger: { start: 'wirbel', liste: ['wirbel', 'schildstoss', 'klingenkunst', 'schrei', 'eisenhaut', 'sprung', 'erdspalter'] },
  jaeger: { start: 'dreifach', liste: ['dreifach', 'zielen', 'feuerpfeil', 'eispfeil', 'adlerauge', 'pfeilregen', 'leichtfuss'] },
  magier: { start: 'feuerball', liste: ['feuerball', 'sammeln', 'eiszapfen', 'weisheit', 'stillequelle', 'kettenblitz', 'erdstoss', 'flammenkreis'] },
  neuling: { start: null, liste: [] },
};
