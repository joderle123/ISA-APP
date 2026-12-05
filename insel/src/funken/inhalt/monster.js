// Funkenreich – Inhalt: neue Monster der Etappe A (Region 2 und Weltboss), Materialien je Gruppe, Boss-Phasen (nur Daten).
// Felder wie MONSTER in daten.js: l = Grund-Level, art (nah, fern, flitzer, stuermer, boss), lf / sf = Leben / Schaden mal,
// v = Tempo, gr = Größe, mat = Material, das es fallen lässt.
export const MONSTER_NEU = {
  echse: { name: 'Echsenmensch', bild: 'gnoll', gruppe: 'volk', l: 6, art: 'nah', lf: 1.2, sf: 1.15, v: 2.9, mat: 'fell' },
  minotaurus: { name: 'Minotaurus', bild: 'minotaurus', gruppe: 'volk', l: 15, art: 'stuermer', lf: 2.6, sf: 1.5, v: 2.6, gr: 1.3, mat: 'erz' },
  keiler: { name: 'Wildschwein', bild: 'keiler', gruppe: 'tier', l: 5, art: 'stuermer', lf: 1.3, sf: 1.1, v: 3.1, mat: 'fell' },
  schwarzbaer: { name: 'Schwarzbär', bild: 'schwarzbaer', gruppe: 'tier', l: 13, art: 'nah', lf: 2.0, sf: 1.35, v: 2.6, gr: 1.25, mat: 'fell' },
  dryade: { name: 'Rankenhüterin', bild: 'dryade', gruppe: 'pflanze', l: 13, art: 'fern', lf: 1.1, sf: 1.2, v: 2.2, geschoss: 'stich', mat: 'essenz' },
  ranke: { name: 'Würgeranke', bild: 'ranke', gruppe: 'pflanze', l: 12, art: 'nah', lf: 1.7, sf: 1.3, v: 1.4, mat: 'sporen' },
  schirmling: { name: 'Giftschirmling', bild: 'schirmling', gruppe: 'pflanze', l: 14, art: 'fern', lf: 1.0, sf: 1.2, v: 1.3, geschoss: 'gift', mat: 'sporen' },
  sporling: { name: 'Sporenball', bild: 'sporling', gruppe: 'pflanze', l: 14, art: 'flitzer', lf: 0.6, sf: 1.35, v: 3.4, fliegt: true, mat: 'sporen' },
  motte: { name: 'Nachtfalter', bild: 'motte', gruppe: 'tier', l: 13, art: 'flitzer', lf: 0.7, sf: 1.0, v: 4, fliegt: true, mat: 'mond' },
  spinneSprung: { name: 'Springspinne', bild: 'spinneSprung', gruppe: 'tier', l: 16, art: 'stuermer', lf: 0.95, sf: 1.2, v: 3.8, mat: 'seide' },
  spinneNetz: { name: 'Netzweberin', bild: 'spinneNetz', gruppe: 'tier', l: 17, art: 'fern', lf: 1.0, sf: 1.0, v: 2.2, geschoss: 'netz', mat: 'seide' },
  tarantel: { name: 'Haartarantel', bild: 'tarantel', gruppe: 'tier', l: 18, art: 'nah', lf: 1.8, sf: 1.4, v: 2.6, gr: 1.2, mat: 'seide' },
  spinneFall: { name: 'Lauerspinne', bild: 'spinneFall', gruppe: 'tier', l: 17, art: 'nah', lf: 1.2, sf: 1.5, v: 3.0, mat: 'seide' },
  milbe: { name: 'Riesenmilbe', bild: 'milbe', gruppe: 'tier', l: 16, art: 'flitzer', lf: 0.75, sf: 1.1, v: 3.6, mat: 'fell' },
  // Bosse der Etappe A
  spinnenKoenigin: { name: 'Spinnenkönigin Vexa', bild: 'spinneRot', gruppe: 'tier', l: 22, art: 'boss', lf: 13, sf: 1.55, v: 2.6, gr: 2.3, boss: true, ruft: 'spinneSprung', geschoss: 'gift', zaubert: true, mat: 'seide' },
  grollstein: { name: 'Grollstein der Hügelriese', bild: 'steinRiese', gruppe: 'volk', l: 14, art: 'boss', lf: 26, sf: 1.7, v: 2.0, gr: 2.6, boss: true, weltboss: true, ruft: 'koboldGross', mat: 'erz' },
  // Helfer-Objekte der Bosse (keine echten Monster: stehen still, greifen nicht an)
  kristall: { name: 'Phylakterium-Kristall', bild: 'mKristall', gruppe: 'untot', l: 1, art: 'objekt', lf: 1, sf: 0, v: 0, objekt: true },
  ei: { name: 'Spinnenei', bild: 'ei', gruppe: 'tier', l: 1, art: 'objekt', lf: 1, sf: 0, v: 0, objekt: true },
};
// Karten (Sammelkarten) der neuen Monster
export const KARTEN_NEU = {
  keiler: { w: { leben: 40 } }, echse: { w: { gewandtheit: 4, geschick: 2 } }, minotaurus: { zug: 'heisssporn', w: { kraft: 7 } }, schwarzbaer: { w: { ausdauer: 6 } }, dryade: { w: { geist: 6, lade: 0.05 } }, ranke: { gegen: { pflanze: 0.18 } },
  schirmling: { w: { krit: 0.05 } }, sporling: { w: { takt: 0.06 } }, motte: { zug: 'ruhepol', w: { glueck: 4 } },
  spinneSprung: { w: { tempo: 0.06 } }, spinneNetz: { w: { geschick: 7 } }, tarantel: { w: { ruestung: 18 } }, spinneFall: { w: { kritSchaden: 0.25 } },
  milbe: { w: { gewandtheit: 6 } }, spinnenKoenigin: { zug: 'eisern', w: { schaden: 0.14, krit: 0.05 } }, grollstein: { w: { leben: 160, kraft: 8 } },
};
// Material je Monster-Gruppe (wenn das Monster selbst keins nennt)
export const GRUPPEN_MATERIAL = { tier: 'fell', pflanze: 'sporen', schleim: 'essenz', volk: 'erz', untot: 'kristall', feuer: 'essenz', schatten: 'mond' };

// Boss-Phasen (WELT.md §4). ab = Anteil Leben, unter dem die Phase beginnt. angriffe: [[Name, Abklingzeit in s], …].
// helfer: Monster, die beim Beginn der Phase gerufen werden. schild: Objekte, die zuerst zerstört werden müssen (Boss unverwundbar).
// flug: Sekunden in der Luft (unverwundbar). dunkel: zusätzliche Dunkelheit. wut: Sekunden bis zum Wut-Timer (Schaden ×1,5, schneller).
export const BOSSE = {
  oger: { wut: 120, phasen: [
    { ab: 1, angriffe: [['stampfer', 6.5]] },
    { ab: 0.66, text: 'Grumm ruft seine Kobolde! Achtung, er stürmt!', helfer: { id: 'kobold', n: 3 }, angriffe: [['stampfer', 5.5], ['ansturm', 6.5]] },
    { ab: 0.4, text: 'Grumm reißt Felsen aus dem Boden!', helfer: { id: 'kobold', n: 2 }, angriffe: [['felswurf', 4.2], ['stampfer', 5], ['ansturm', 6]] },
  ] },
  lich: { wut: 150, phasen: [
    { ab: 1, angriffe: [['frostlinie', 5], ['salve', 4.5]] },
    { ab: 0.66, text: 'Morvan versteckt sich hinter seinem Phylakterium. Zerstöre die drei Kristalle!', schild: { id: 'kristall', n: 3, leben: 0.05 }, helfer: { id: 'skelett', n: 3 }, angriffe: [['frostlinie', 4], ['salve', 4]] },
    { ab: 0.33, text: 'Eiskälte füllt die Gruft!', helfer: { id: 'skelettKrieger', n: 2 }, angriffe: [['frostkreuz', 5.5], ['salve', 3.5], ['frostlinie', 4.5]] },
  ] },
  nachtmahr: { wut: 140, ecke: true, phasen: [
    { ab: 1, angriffe: [['salve', 4], ['fluesterkreis', 5]] },
    { ab: 0.6, text: 'Der Flüsterschatten teilt sich!', helfer: { id: 'schemen', n: 4 }, angriffe: [['fluesterkreis', 4], ['schattenkegel', 5]] },
    { ab: 0.3, text: 'Es wird dunkel. Bleib nicht allein in der Ecke!', dunkel: 0.2, angriffe: [['fluesterkreis', 3.5], ['schattenkegel', 4], ['salve', 4.5]] },
  ] },
  drache: { wut: 160, phasen: [
    { ab: 1, angriffe: [['feueratem', 5], ['salve', 4.5]] },
    { ab: 0.6, text: 'Ashkar steigt in die Luft!', flug: 7, angriffe: [['feuerregen', 1.3]] },
    { ab: 0.3, text: 'Die Lava steigt!', helfer: { id: 'teufelchen', n: 2 }, angriffe: [['feueratem', 4.5], ['lavaring', 7], ['feuerregen', 5]] },
  ] },
  spinnenKoenigin: { wut: 180, phasen: [
    { ab: 1, angriffe: [['netzfeld', 5], ['eier', 10], ['giftspucke', 4]] },
    { ab: 0.5, text: 'Vexa spinnt sich in einen Kokon. Zerstöre die Eier, bevor sie schlüpfen!', schild: { id: 'ei', n: 4, leben: 0.04, schluepft: 14, wird: 'spinneSprung' }, angriffe: [['netzfeld', 4]] },
    { ab: 0.25, text: 'Vexa springt!', angriffe: [['sprung', 5], ['netzfeld', 4.5], ['eier', 9], ['giftspucke', 3.5]] },
  ] },
  grollstein: { wut: 200, phasen: [
    { ab: 1, angriffe: [['stampfer', 6], ['felswurf', 5]] },
    { ab: 0.5, text: 'Grollstein bebt vor Zorn!', helfer: { id: 'koboldGross', n: 3 }, angriffe: [['stampfer', 4.5], ['felswurf', 4], ['erdriss', 6]] },
  ] },
};
