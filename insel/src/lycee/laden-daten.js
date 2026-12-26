// Boulangerie: Waren und Bestellsätze in drei Sprachen. Diese Datei wird NICHT übersetzt (tools/i18n/texte.mjs), die Sätze sind der Lernstoff.
// Ware: [eins, mehrere, „kein“-Form für den Umentscheid]; Reihenfolge = Platz im Regal
export const WAREN = {
  croissant: { fr: ['un croissant', 'croissants', 'pas de croissant'], en: ['a croissant', 'croissants', 'no croissant'], de: ['ein Croissant', 'Croissants', 'kein Croissant'] },
  choco: { fr: ['un pain au chocolat', 'pains au chocolat', 'pas de pain au chocolat'], en: ['a chocolate croissant', 'chocolate croissants', 'no chocolate croissant'], de: ['ein Schokobrötchen', 'Schokobrötchen', 'kein Schokobrötchen'] },
  petit: { fr: ['un petit pain', 'petits pains', 'pas de petit pain'], en: ['a bread roll', 'bread rolls', 'no bread roll'], de: ['ein Brötchen', 'Brötchen', 'kein Brötchen'] },
  baguette: { fr: ['une baguette', 'baguettes', 'pas de baguette'], en: ['a baguette', 'baguettes', 'no baguette'], de: ['ein Baguette', 'Baguettes', 'kein Baguette'] },
  pomme: { fr: ['une pomme', 'pommes', 'pas de pomme'], en: ['an apple', 'apples', 'no apple'], de: ['einen Apfel', 'Äpfel', 'keinen Apfel'] },
  tarte: { fr: ['une part de tarte aux pommes', 'parts de tarte aux pommes', 'pas de tarte'], en: ['a slice of apple pie', 'slices of apple pie', 'no apple pie'], de: ['ein Stück Apfelkuchen', 'Stück Apfelkuchen', 'keinen Apfelkuchen'] },
  fromage: { fr: ['un sandwich au fromage', 'sandwichs au fromage', 'pas de sandwich au fromage'], en: ['a cheese sandwich', 'cheese sandwiches', 'no cheese sandwich'], de: ['ein Käsebrot', 'Käsebrote', 'kein Käsebrot'] },
  jambon: { fr: ['un sandwich au jambon', 'sandwichs au jambon', 'pas de sandwich au jambon'], en: ['a ham sandwich', 'ham sandwiches', 'no ham sandwich'], de: ['ein Schinkenbrot', 'Schinkenbrote', 'kein Schinkenbrot'] },
  cafe: { fr: ['un café', 'cafés', 'pas de café'], en: ['a coffee', 'coffees', 'no coffee'], de: ['einen Kaffee', 'Kaffee', 'keinen Kaffee'], warm: true },
  the: { fr: ['un thé', 'thés', 'pas de thé'], en: ['a tea', 'teas', 'no tea'], de: ['einen Tee', 'Tee', 'keinen Tee'], warm: true },
  chocolat: { fr: ['un chocolat chaud', 'chocolats chauds', 'pas de chocolat chaud'], en: ['a hot chocolate', 'hot chocolates', 'no hot chocolate'], de: ['eine heiße Schokolade', 'heiße Schokoladen', 'keine heiße Schokolade'] },
  jus: { fr: ['un jus d’orange', 'jus d’orange', 'pas de jus d’orange'], en: ['an orange juice', 'orange juices', 'no orange juice'], de: ['einen Orangensaft', 'Orangensäfte', 'keinen Orangensaft'] },
  eau: { fr: ['une bouteille d’eau', 'bouteilles d’eau', 'pas d’eau'], en: ['a bottle of water', 'bottles of water', 'no water'], de: ['eine Flasche Wasser', 'Flaschen Wasser', 'kein Wasser'] },
};
export const IDS = Object.keys(WAREN);
// Schilder im Regal (ohne Artikel wäre im Französischen schade: der Artikel gehört zum Wort)
export const schild = (id, sp) => (id === 'sucre' ? { fr: 'le sucre', en: 'sugar', de: 'Zucker' }[sp] : id === 'tarte' && sp === 'fr' ? 'une part de tarte' : WAREN[id][sp][0]);
// weiche Trennstellen für die schmalen Schilder auf dem Handy
export const trenn = (t) => t.replace('Schokobr', 'Schoko\u00ADbr').replace('Apfelk', 'Apfel\u00ADk').replace('Käseb', 'Käse\u00ADb').replace('Schinkenb', 'Schinken\u00ADb').replace('Orangens', 'Orangen\u00ADs').replace('Schokolade', 'Schoko\u00ADlade');
const ZAHL = { fr: ['', 'un', 'deux', 'trois', 'quatre', 'cinq'], en: ['', 'one', 'two', 'three', 'four', 'five'], de: ['', 'ein', 'zwei', 'drei', 'vier', 'fünf'] };
export const menge = (id, n, sp) => (n === 1 ? WAREN[id][sp][0] : ZAHL[sp][n] + ' ' + WAREN[id][sp][1]);
const UND = { fr: ' et ', en: ' and ', de: ' und ' };
const ZUCKER = { fr: [' sans sucre', ' avec un sucre', ' avec deux sucres'], en: [' without sugar', ' with one sugar', ' with two sugars'], de: [' ohne Zucker', ' mit einem Stück Zucker', ' mit zwei Stück Zucker'] };
const ANFANG = { fr: ['Bonjour, je voudrais #, s’il vous plaît.', 'Bonjour ! # , s’il vous plaît.', 'Bonjour, je vais prendre #.', 'Pour moi, #, s’il vous plaît.'], en: ['Hello, I’d like #, please.', 'Hi! Could I have #, please?', 'Good morning, I’ll take #, please.', 'For me, #, please.'], de: ['Guten Tag, ich hätte gern #, bitte.', 'Hallo! Ich möchte #, bitte.', 'Guten Morgen, ich nehme #.', 'Für mich #, bitte.'] };
const ORT = { fr: { hier: ['C’est pour manger sur place.', 'Sur place, merci.'], mit: ['À emporter, s’il vous plaît.', 'C’est pour emporter.'] }, en: { hier: ['It’s to eat in.', 'To eat in, thanks.'], mit: ['To take away, please.', 'It’s to take away.'] }, de: { hier: ['Ich esse hier.', 'Zum Hieressen, danke.'], mit: ['Zum Mitnehmen, bitte.', 'Ich nehme es mit.'] } };
const WECHSEL = { fr: (a, b) => 'Ah non, pardon, ' + a + '. Plutôt ' + b + '.', en: (a, b) => 'Oh, sorry, ' + a + '. ' + b[0].toUpperCase() + b.slice(1) + ' instead.', de: (a, b) => 'Ach nein, doch ' + a + '. Lieber ' + b + '.' };
export const DANKE = { fr: ['Merci, bonne journée !', 'Parfait, merci !', 'Merci beaucoup !', 'Super, au revoir !'], en: ['Thank you, have a nice day!', 'Perfect, thanks!', 'Thank you very much!', 'Great, goodbye!'], de: ['Danke, schönen Tag noch!', 'Perfekt, danke!', 'Vielen Dank!', 'Super, auf Wiedersehen!'] };
export const NICHT = { fr: 'Euh, ce n’est pas ça.', en: 'Um, that’s not right.', de: 'Hm, das stimmt nicht ganz.' };
export const BITTE = { fr: 'Voilà !', en: 'Here you go!', de: 'Bitte schön!' };
export const SAETZE = { fr: [['je voudrais', 'wunsch'], ['s’il vous plaît', 'bitte'], ['à emporter', 'mit'], ['sur place', 'hier'], ['sans sucre', 'ohne']], en: [['I’d like', 'wunsch'], ['please', 'bitte'], ['to take away', 'mit'], ['to eat in', 'hier'], ['without sugar', 'ohne']], de: [['ich hätte gern', 'wunsch'], ['bitte', 'bitte'], ['zum Mitnehmen', 'mit'], ['zum Hieressen', 'hier'], ['ohne Zucker', 'ohne']] };
const aus = (l, z) => l[Math.floor(z() * l.length)];
// stufe 0 ruhig, 1 Betrieb, 2 Andrang; nr = wievielte Person. Ergebnis: { korb: {id: n}, ort: 'hier'|'mit'|null, text }
export function bestellung(sp, stufe, nr = 0, z = Math.random) {
  const anzahl = stufe === 0 ? (nr < 3 ? 1 : 2) : stufe === 1 ? (nr < 3 ? 2 : 2 + (z() < 0.5 ? 1 : 0)) : 1 + (z() < 0.6 ? 1 : 0) + (nr > 5 && z() < 0.4 ? 1 : 0), topf = IDS.slice(), korb = {}, teile = [];
  let zucker = false;
  for (let i = 0; i < anzahl; i++) { const id = topf.splice(Math.floor(z() * topf.length), 1)[0], n = stufe === 0 && nr < 2 ? 1 : z() < 0.55 ? 1 : 2 + Math.floor(z() * (stufe === 0 ? 1 : 3)); korb[id] = n; let t = menge(id, n, sp); if (WAREN[id].warm && n === 1 && stufe > 0 && !zucker) { zucker = true; const s = Math.floor(z() * 3); if (s) korb.sucre = s; t += ZUCKER[sp][s]; } teile.push(t); }
  const liste = teile.length < 2 ? teile[0] : teile.slice(0, -1).join(', ') + UND[sp] + teile[teile.length - 1]; let text = aus(ANFANG[sp], z).replace('# ,', '#,').replace('#', liste); const gross = (t) => t.replace(/([!?] )(\S)/, (m, a, b) => a + b.toUpperCase()); text = gross(text);
  let ort = null; if (stufe > 0) { ort = z() < 0.5 ? 'hier' : 'mit'; text += ' ' + aus(ORT[sp][ort], z); }
  // Umentscheiden: eine Ware mit Menge 1 (ohne Zucker) wird durch eine andere ersetzt
  if (stufe === 2 || (stufe === 1 && nr > 4)) { const weg = Object.keys(korb).find((id) => id !== 'sucre' && korb[id] === 1 && !WAREN[id].warm); if (weg && z() < 0.45) { const neu = aus(topf, z); delete korb[weg]; korb[neu] = 1; text += ' ' + WECHSEL[sp](WAREN[weg][sp][2], WAREN[neu][sp][0]); } }
  return { korb, ort, text };
}
export function vergleich(b, korb, ort) { const fehlt = [], zuviel = []; for (const id of [...IDS, 'sucre']) { const d = (b.korb[id] || 0) - (korb[id] || 0); if (d > 0) fehlt.push([id, d]); if (d < 0) zuviel.push([id, -d]); } return { fehlt, zuviel, ort: !b.ort || b.ort === ort, ok: !fehlt.length && !zuviel.length && (!b.ort || b.ort === ort) }; }
