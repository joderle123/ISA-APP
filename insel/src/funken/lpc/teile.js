// Funkenreich – Katalog der LPC-Grafik: Bodenkacheln, Gebäude-Stücke, Natur, Dinge, Monster, Figuren-Rezepte.
// Lizenzen und Namen: DANK.md. Maße in Kacheln (32 px) als [Atlas, Spalte, Zeile, Breite, Höhe]; fuss = begehbar nicht
// (Kollision) als Rechteck in Kacheln relativ zur linken oberen Ecke [x, y, b, h]; licht = Lichtquelle [x, y, Radius in px].
// Atlanten: gelaende = gelaende/gelaende.png, aussen = gelaende/aussen.png, bauten = gelaende/bauten.png, dinge = gelaende/dinge.png
export const ATLANTEN = { gelaende: 'gelaende/gelaende.png', aussen: 'gelaende/aussen.png', bauten: 'gelaende/bauten.png', dinge: 'gelaende/dinge.png' };

// Volle Bodenkacheln (zufällige Variante wählen): Liste von [Atlas, Spalte, Zeile]
export const BODEN = {
  gras: [['gelaende', 21, 5], ['gelaende', 22, 5], ['gelaende', 23, 5]],
  grasBlumen: [['gelaende', 21, 11], ['gelaende', 22, 11], ['gelaende', 23, 11]],
  erde: [['gelaende', 15, 5], ['gelaende', 16, 5], ['gelaende', 17, 5]],
  erdeDunkel: [['gelaende', 18, 5], ['gelaende', 19, 5], ['gelaende', 20, 5]],
  sand: [['gelaende', 0, 14], ['gelaende', 1, 14], ['gelaende', 2, 14]],
  lava: [['gelaende', 15, 11], ['gelaende', 16, 11], ['gelaende', 17, 11]],
  schotterDunkel: [['gelaende', 18, 11], ['gelaende', 19, 11], ['gelaende', 20, 11]],
  waldboden: [['gelaende', 6, 29], ['gelaende', 7, 29], ['gelaende', 8, 29]],
  hoehle: [['gelaende', 24, 5], ['gelaende', 25, 5], ['gelaende', 26, 5]],
  dunkel: [['gelaende', 27, 5], ['gelaende', 28, 5], ['gelaende', 29, 5]],
  pflaster: [['gelaende', 16, 26], ['gelaende', 17, 27], ['gelaende', 18, 26]],      // große Steinplatten (Platz, Gruft)
  kopfstein: [['gelaende', 30, 17], ['gelaende', 31, 17], ['gelaende', 30, 19]],     // blau-graues Kopfsteinpflaster
  wasser: [['gelaende', 10, 12]],
};

// Stempel: mehrkachelige Stücke
export const STUECKE = {
  // Akademie-Gebäude (hellgrüner Stein): Fassaden-Module 4 Kacheln hoch, Dach, Türme
  fassadeFenster: { a: ['aussen', 8, 24, 7, 4], fuss: [0, 0, 7, 4] },          // Wand mit Doppelfenstern und kleinem Bogenfenster
  fassadeBunt: { a: ['aussen', 8, 28, 7, 4], fuss: [0, 0, 7, 4] },             // Wand mit dunklem und hellem Doppelfenster
  tuerPrunk: { a: ['aussen', 5, 28, 3, 4], fuss: [0, 0, 3, 3], tuer: [1, 3] },  // Prunktür mit Bogen (Eingang)
  wandStein: { a: ['aussen', 0, 24, 4, 4], fuss: [0, 0, 4, 4] },                // Steinwand mit Lampe links
  torBogen: { a: ['aussen', 0, 28, 4, 4], fuss: [0, 0, 4, 3] },                 // großer Torbogen
  fassadeHoch: { a: ['aussen', 19, 24, 8, 7], fuss: [0, 0, 8, 7], tuer: [3, 6] },   // Hauswand mit Tür und Doppelfenster
  fallgatter: { a: ['aussen', 27, 25, 3, 7], fuss: [0, 0, 3, 7] },
  turm: { a: ['aussen', 16, 21, 3, 11], fuss: [0, 7, 3, 4] },                   // blaues Kegeldach, Rundturm
  turmRund: { a: ['aussen', 14, 21, 2, 6], fuss: [0, 3, 2, 3] },
  dachMitte: { a: ['aussen', 4, 13, 1, 2] }, dachOben: { a: ['aussen', 4, 12, 1, 1] },
  dachGiebel: { a: ['aussen', 0, 12, 3, 4], fuss: [0, 0, 3, 4] },
  ziegelwand: { a: ['aussen', 0, 9, 3, 3], fuss: [0, 0, 3, 3] },                // rote Ziegelwand (Schmiede, Laden)
  holztuer: { a: ['aussen', 3, 9, 1, 2], tuer: [0, 1] }, holztuer2: { a: ['aussen', 5, 9, 1, 2], tuer: [0, 1] },
  fensterKlein: { a: ['aussen', 7, 9, 1, 1] }, fensterHell: { a: ['aussen', 8, 9, 1, 2] },
  // Licht
  wandfackel: { a: ['aussen', 28, 22, 1, 2], licht: [0.5, 0.4, 70] },
  standfackel: { a: ['aussen', 30, 23, 1, 2], fuss: [0, 1, 1, 1], licht: [0.5, 0.3, 80] },
  kerze: { a: ['aussen', 27, 22, 1, 1], licht: [0.5, 0.3, 40] },
  // Natur (Gelände-Atlas)
  laubbaum: { a: ['gelaende', 29, 28, 3, 4], fuss: [1, 3, 1, 1] },
  baumKlein: { a: ['gelaende', 27, 29, 2, 3], fuss: [0.5, 2, 1, 1] },
  tanne: { a: ['gelaende', 30, 0, 2, 5], fuss: [0.5, 4, 1, 1] },
  herbstbaum: { a: ['gelaende', 30, 23, 2, 5], fuss: [0.5, 4, 1, 1] },
  busch: { a: ['gelaende', 24, 12, 3, 3], fuss: [0.3, 1, 2.4, 1.8] },
  buschHell: { a: ['gelaende', 27, 12, 3, 3], fuss: [0.3, 1, 2.4, 1.8] },
  hecke: { a: ['gelaende', 0, 22, 3, 2], fuss: [0, 0, 3, 2] },
  stumpf: { a: ['gelaende', 22, 18, 1, 1], fuss: [0, 0, 1, 1] },
  felsDunkel: { a: ['gelaende', 27, 26, 2, 2], fuss: [0, 0.5, 2, 1.5] },
  felsSand: { a: ['gelaende', 26, 21, 2, 2], fuss: [0, 0.5, 2, 1.5] },
  steinchen: { a: ['gelaende', 23, 21, 2, 1] }, steinchen2: { a: ['gelaende', 28, 24, 2, 2] },
  pilze: { a: ['gelaende', 27, 28, 1, 1] }, fliegenpilz: { a: ['gelaende', 26, 31, 1, 1] },
  rohrkolben: { a: ['gelaende', 26, 29, 1, 2] }, seerosen: { a: ['gelaende', 6, 30, 3, 2] },
  efeuSaeule: { a: ['gelaende', 19, 12, 1, 4], fuss: [0, 3, 1, 1] },
  brunnenschale: { a: ['gelaende', 17, 12, 1, 2], fuss: [0, 1, 1, 1] },
  wasserfall: { a: ['gelaende', 21.5, 12, 2, 4] },
  holzbruecke: { a: ['aussen', 16, 17, 3, 2] },
  // Dinge
  faesser: { a: ['aussen', 19, 16, 2, 2], fuss: [0, 1, 2, 1] },
  kisten: { a: ['aussen', 21, 17, 2, 2], fuss: [0, 0.5, 2, 1.5] },
  seilzaun: { a: ['aussen', 19, 19, 4, 2], fuss: [0, 1, 4, 1] },
  steg: { a: ['aussen', 16, 19, 3, 2] },
  heuballen: { a: ['aussen', 11, 20, 2, 3], fuss: [0, 1, 2, 2] },
  marktstand: { a: ['dinge', 5, 14, 3, 4], fuss: [0, 2, 3, 2] },
  holzstapel: { a: ['dinge', 0, 11, 2, 2], fuss: [0, 0.5, 2, 1.5] },
  saecke: { a: ['dinge', 0, 13, 2, 2], fuss: [0, 0.5, 2, 1.5] },
  werkzeug: { a: ['dinge', 6, 13, 2, 1] },
  kirschbaum: { a: ['dinge', 7, 4, 3, 3], fuss: [1, 2, 1, 1] },
  grabstein: { a: ['dinge', 22, 25, 2, 2], fuss: [0, 1, 2, 1] },
};

// LPC-Monster (Charles Sanchez, CC-BY-SA 3.0): Bild monster/<name>.png, Rahmen w × h, n Rahmen je Reihe, Reihen = Richtungen (oben, links, unten, rechts)
export const LPC_MONSTER = {
  fledermaus: { bild: 'bat', w: 32, h: 32, n: 3, reihen: 4 }, biene: { bild: 'bee', w: 32, h: 32, n: 3, reihen: 4 },
  schleim: { bild: 'slime', w: 32, h: 32, n: 3, reihen: 4 }, schlange: { bild: 'snake', w: 32, h: 32, n: 3, reihen: 4 },
  wurm: { bild: 'small_worm', w: 32, h: 32, n: 3, reihen: 4 }, grosserWurm: { bild: 'big_worm', w: 35, h: 50, n: 3, reihen: 4 },
  auge: { bild: 'eyeball', w: 32, h: 38, n: 3, reihen: 4 }, geist: { bild: 'ghost', w: 40, h: 46, n: 3, reihen: 4 },
  fressblume: { bild: 'man_eater_flower', w: 60, h: 76, n: 3, reihen: 4 }, kuerbiskoenig: { bild: 'pumpking', w: 46, h: 46, n: 3, reihen: 4 },
};

// Figuren-Rezepte: Ebenen-Ordner unter figuren/ mit z-Ordnung. Ebenen mit Farbe: ton = { h, s, l } für faerbe().
// gross = Übergrößen-Blatt (128er-Rahmen) für eine Bewegung: { anim: 'ordner/name' }
export const HAUT = { hell: null, mittel: { h: 28, s: 0.45, l: 0.82 }, braun: { h: 24, s: 0.45, l: 0.66 }, dunkel: { h: 22, s: 0.42, l: 0.52 } };
export const HAAR = { schwarz: { h: 30, s: 0.2, l: 0.35 }, braun: { h: 25, s: 0.55, l: 0.75 }, blond: { h: 45, s: 0.7, l: 1.25 }, rot: { h: 12, s: 0.75, l: 0.95 }, grau: { h: 0, s: 0, l: 1.1 } };
export const FRISUREN = ['plain', 'bob', 'spiked', 'long', 'pixie', 'curly_short', 'messy1', 'parted', 'ponytail'];
// Grundkörper: g = 'm' | 'w'
export function koerper(g, haut, haar, frisur) {
  const m = g === 'm';
  const e = [{ p: 'body/bodies/' + (m ? 'male' : 'female'), z: 10, ton: HAUT[haut] }, { p: 'head/heads/human/' + (m ? 'male' : 'female'), z: 100, ton: HAUT[haut] }];
  if (frisur === 'ponytail') e.push({ p: 'hair/ponytail/adult/fg', z: 120, ton: HAAR[haar] }, { p: 'hair/ponytail/adult/bg', z: 9, ton: HAAR[haar] });
  else e.push({ p: 'hair/' + frisur + '/adult', z: 120, ton: HAAR[haar] });
  return e;
}
const beine = (g, ton) => [{ p: 'legs/pants/' + (g === 'm' ? 'male' : 'thin'), z: 20, ton }, { p: 'feet/boots/basic/' + (g === 'm' ? 'male' : 'thin'), z: 25 }];
const schwert = { arming: [{ p: 'weapon/sword/arming/universal/fg', z: 140 }, { p: 'weapon/sword/arming/universal/bg', z: 9 },
    { z: 150, gross: { slash: 'weapon/sword/arming/attack_slash/fg/slash128', backslash: 'weapon/sword/arming/attack_backslash/fg/backslash128', halfslash: 'weapon/sword/arming/attack_halfslash/fg/halfslash128' } },
    { z: 8, gross: { slash: 'weapon/sword/arming/attack_slash/bg/slash128', backslash: 'weapon/sword/arming/attack_backslash/bg/backslash128', halfslash: 'weapon/sword/arming/attack_halfslash/bg/halfslash128' } }],
  lang: [{ p: 'weapon/sword/longsword', z: 140 }, { p: 'weapon/sword/longsword/universal_behind', z: 9 },
    { z: 150, gross: { slash: 'weapon/sword/longsword/attack_slash/slash128', backslash: 'weapon/sword/longsword/attack_slash_reverse/backslash128', thrust: 'weapon/sword/longsword/attack_thrust/thrust128' } },
    { z: -1, gross: { slash: 'weapon/sword/longsword/attack_slash/behind/slash128', backslash: 'weapon/sword/longsword/attack_slash_reverse/behind/backslash128', thrust: 'weapon/sword/longsword/attack_thrust/behind/thrust128' } }],
  leucht: [{ p: 'weapon/sword/glowsword', z: 140 }, { p: 'weapon/sword/glowsword/universal_behind', z: 9 },
    { z: 150, gross: { slash: 'weapon/sword/glowsword/attack_slash/slash128' } }, { z: 8, gross: { slash: 'weapon/sword/glowsword/attack_slash/behind/slash128' } }] };
const bogen = (art) => [{ p: 'weapon/ranged/bow/' + art + '/universal/foreground', z: 140 }, { p: 'weapon/ranged/bow/' + art + '/universal/background', z: -1 },
  { z: 141, gross: { walk: 'weapon/ranged/bow/' + art + '/walk/foreground/walk128' } }, { z: -1, gross: { walk: 'weapon/ranged/bow/' + art + '/walk/background/walk128' } }];
const stab = [{ p: 'weapon/magic/simple/foreground', z: 140 }, { p: 'weapon/magic/simple/background', z: 9 }];
// Aussehen je Klasse und Stufe (1 = Anfang, 2 = Mitte, 3 = Spitze). Ergebnis: Liste von Ebenen ohne Körper.
export function ausruestung(klasse, stufe, g) {
  const m = g === 'm', fm = m ? 'male' : 'female';
  if (klasse === 'neuling') return [...beine(g, { h: 30, s: 0.35, l: 0.55 }), { p: 'torso/clothes/longsleeve/longsleeve/' + fm, z: 35, ton: { h: 205, s: 0.45, l: 0.45 } }, ...schwert.arming];
  if (klasse === 'krieger') return [...beine(g, { h: 220, s: 0.2, l: 0.45 }), { p: stufe >= 2 ? 'torso/armour/plate/' + fm : 'torso/armour/legion/' + fm, z: 60 },
    ...(stufe >= 2 ? [{ p: 'hat/helmet/barbuta/' + fm, z: 130 }] : []), { p: 'shield/crusader/bg', z: 2 }, { p: 'shield/crusader/fg/' + fm, z: 110 },
    ...(stufe >= 3 ? schwert.leucht : stufe >= 2 ? schwert.lang : schwert.arming)];
  if (klasse === 'jaeger') return [...beine(g, { h: 35, s: 0.4, l: 0.5 }), { p: 'torso/armour/leather/' + fm, z: 60 },
    { p: 'hat/cloth/hood/adult', z: 130, ton: stufe >= 3 ? { h: 0, s: 0.0, l: 0.45 } : { h: 110, s: 0.35, l: 0.8 } }, ...bogen(stufe >= 3 ? 'great' : stufe >= 2 ? 'recurve' : 'normal')];
  if (klasse === 'magier') return [{ p: 'feet/shoes/basic/' + (m ? 'male' : 'thin'), z: 15 }, { p: 'torso/clothes/robe/female/' + (stufe >= 3 ? 'black' : stufe >= 2 ? 'red' : 'purple'), z: 35 },
    { p: 'hat/magic/wizard/base/adult', z: 130, ton: stufe >= 3 ? { h: 0, s: 0, l: 0.4 } : stufe >= 2 ? { h: 355, s: 0.55, l: 0.8 } : { h: 265, s: 0.45, l: 0.9 } }, ...stab];
  return [];
}
// Leute der Akademie
export const LEUTE = {
  rektorin: { g: 'w', haut: 'braun', haar: 'grau', frisur: 'bob', teile: [{ p: 'torso/clothes/robe/female/black', z: 35 }, { p: 'feet/shoes/basic/thin', z: 15 }] },
  schmied: { g: 'm', haut: 'mittel', haar: 'schwarz', frisur: 'spiked', teile: [...beine('m', { h: 25, s: 0.3, l: 0.4 }), { p: 'torso/aprons/apron/male', z: 40 }] },
  haendlerin: { g: 'w', haut: 'hell', haar: 'rot', frisur: 'ponytail', teile: [...beine('w', { h: 30, s: 0.3, l: 0.5 }), { p: 'torso/clothes/tunic/female', z: 35 }] },
  schwertmeisterin: { g: 'w', haut: 'dunkel', haar: 'schwarz', frisur: 'pixie', teile: [...beine('w', { h: 0, s: 0, l: 0.3 }), { p: 'torso/armour/plate/female', z: 60 }, ...schwert.lang] },
  bogenmeister: { g: 'm', haut: 'hell', haar: 'blond', frisur: 'parted', teile: [...beine('m', { h: 35, s: 0.4, l: 0.5 }), { p: 'torso/armour/leather/male', z: 60 }, ...bogen('recurve')] },
  zaubermeisterin: { g: 'w', haut: 'mittel', haar: 'grau', frisur: 'long', teile: [{ p: 'torso/clothes/robe/female/blue', z: 35 }, { p: 'hat/magic/wizard/base/adult', z: 130, ton: { h: 210, s: 0.5, l: 0.8 } }, ...stab] },
  schueler: { g: 'm', haut: 'braun', haar: 'schwarz', frisur: 'curly_short', teile: [...beine('m', { h: 220, s: 0.4, l: 0.45 }), { p: 'torso/clothes/vest/male', z: 40 }, { p: 'torso/clothes/longsleeve/longsleeve/male', z: 35, ton: { h: 0, s: 0, l: 0.95 } }] },
  schuelerin: { g: 'w', haut: 'mittel', haar: 'blond', frisur: 'bob', teile: [...beine('w', { h: 220, s: 0.4, l: 0.6 }), { p: 'torso/clothes/longsleeve/longsleeve/female', z: 35, ton: { h: 350, s: 0.5, l: 0.6 } }] },
};
