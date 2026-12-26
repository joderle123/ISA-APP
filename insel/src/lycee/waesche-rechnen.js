// Wäsche: Pflegesymbole (international gleich), Kleidungsstücke, Programme und was in der Maschine passiert
export const SYM = {
  w30: ['wanne', '30', 'Waschen bis 30 °C'], w40: ['wanne', '40', 'Waschen bis 40 °C'], w60: ['wanne', '60', 'Waschen bis 60 °C'], w30s: ['wanne', '30', 'Bis 30 °C, schonend waschen', 1], hand: ['wanne', 'hand', 'Nur von Hand waschen'], wx: ['wanne', '', 'Nicht waschen', 0, 1],
  bl: ['dreieck', '', 'Bleichen erlaubt'], blx: ['dreieck', '', 'Nicht bleichen', 0, 1], t1: ['trockner', 1, 'Trockner, wenig heiß'], t2: ['trockner', 2, 'Trockner, normal heiß'], tx: ['trockner', 0, 'Nicht in den Trockner', 0, 1],
  b1: ['eisen', 1, 'Bügeln, wenig heiß'], b2: ['eisen', 2, 'Bügeln, mittel heiß'], b3: ['eisen', 3, 'Bügeln, sehr heiß'], bx: ['eisen', 0, 'Nicht bügeln', 0, 1], p: ['kreis', 'P', 'In die Reinigung bringen'],
};
export const MERK = { wanne: 'Die Wanne steht für Waschen. Die Zahl ist die höchste erlaubte Temperatur, ein Strich darunter heißt: schonend.', dreieck: 'Das Dreieck steht für Bleichen.', trockner: 'Ein Quadrat mit Kreis ist der Trockner. Mehr Punkte heißt heißer.', eisen: 'Das Bügeleisen erkennt man leicht. Mehr Punkte heißt heißer.', kreis: 'Ein Kreis allein steht für die Reinigung. Dort kümmern sich Profis darum.' };
// g: w weiß, b bunt, d dunkel · max: höchste Temperatur · art: wolle, fein, nie · faerbt: neue, kräftige Farbe · tasche: vergessener Inhalt
export const TEILE = [
  { id: 'shirtw', n: 'Weißes T-Shirt', f: 'shirt', c: '#fbfbf7', g: 'w', max: 60, l: ['w60', 'tx', 'b2'] }, { id: 'tuch', n: 'Weißes Handtuch', f: 'tuch', c: '#f7f6f0', g: 'w', max: 60, l: ['w60', 't2', 'b3'] }, { id: 'sockw', n: 'Weiße Socken', f: 'socken', c: '#fafaf5', g: 'w', max: 60, l: ['w60', 't1', 'bx'] },
  { id: 'hoodie', n: 'Neuer roter Hoodie', f: 'hoodie', c: '#d2352f', g: 'b', max: 40, faerbt: 'rosa', l: ['w40', 'tx', 'b1'] }, { id: 'jeans', n: 'Neue Jeans', f: 'hose', c: '#2c4a7c', g: 'd', max: 40, faerbt: 'blau', tasche: 'tuch', l: ['w40', 'tx', 'b2'] }, { id: 'shirtb', n: 'Grünes T-Shirt', f: 'shirt', c: '#3f9d68', g: 'b', max: 40, l: ['w40', 't1', 'b2'] }, { id: 'sockd', n: 'Schwarze Socken', f: 'socken', c: '#2a2d35', g: 'd', max: 40, l: ['w40', 't1', 'bx'] },
  { id: 'pulli', n: 'Wollpullover', f: 'pulli', c: '#c98a3c', g: 'b', max: 30, art: 'wolle', l: ['hand', 'tx', 'b1'] }, { id: 'trikot', n: 'Blaues Trikot', f: 'trikot', c: '#2f7de0', g: 'b', max: 30, art: 'fein', l: ['w30s', 'tx', 'bx'] }, { id: 'bluse', n: 'Weiße Bluse', f: 'hemd', c: '#fbfaf6', g: 'w', max: 30, art: 'fein', l: ['w30s', 'tx', 'b1'] },
  { id: 'jogger', n: 'Graue Jogginghose', f: 'hose', c: '#7b8291', g: 'd', max: 40, tasche: 'horn', l: ['w40', 't1', 'bx'] }, { id: 'jacke', n: 'Anzugjacke', f: 'jacke', c: '#39405a', g: 'd', max: 0, art: 'nie', l: ['wx', 'tx', 'p'] }, { id: 'mutze', n: 'Wollmütze', f: 'mutze', c: '#8a5fc0', g: 'b', max: 30, art: 'wolle', l: ['hand', 'tx', 'bx'] }, { id: 'tuchb', n: 'Gelbes Handtuch', f: 'tuch', c: '#e8b52f', g: 'b', max: 60, l: ['w60', 't2', 'b3'] },
];
export const teil = (id) => TEILE.find((t) => t.id === id);
export const PROG = [['wolle', 'Wolle', 30], ['fein', 'Fein', 30], ['bunt', 'Bunt', 40], ['heiss', 'Weiß', 60]];
export const TAGE = [{ n: 2, l: ['shirtw', 'hoodie', 'tuch', 'jeans', 'sockw', 'shirtb', 'sockd'] }, { n: 3, l: ['trikot', 'bluse', 'pulli', 'tuch', 'jogger', 'shirtw', 'jacke', 'shirtb', 'mutze', 'sockd'] }];
// Eine Trommel: ids, Programm, geleerte Taschen → [{ id, was }] · was: '' in Ordnung
export function waschen(ids, prog, leer = []) {
  const T = ids.map(teil), P = PROG.find((p) => p[0] === prog), farb = T.find((t) => t.faerbt), dunkel = T.some((t) => t.g !== 'w'), krumel = T.some((t) => t.tasche === 'tuch' && !leer.includes(t.id));
  return T.map((t) => ({ id: t.id, was: t.art === 'nie' ? 'nie' : t.art === 'wolle' && prog !== 'wolle' ? 'klein' : t.art === 'fein' && prog !== 'fein' && prog !== 'wolle' ? 'fein' : t.max < P[2] ? 'heiss' : t.g === 'w' && farb ? farb.faerbt : t.g === 'w' && dunkel ? 'grau' : t.tasche === 'horn' && !leer.includes(t.id) ? 'horn' : krumel ? 'krumel' : T.length > 5 ? 'voll' : '' }));
}
export const WAS = {
  nie: 'verzogen. Das Symbol mit der durchgestrichenen Wanne heißt: nicht waschen.', klein: 'geschrumpft. Wolle braucht das Wollprogramm oder Handwäsche.', fein: 'ausgeleiert. Der Strich unter der Wanne heißt: schonend waschen.', heiss: 'verblasst und enger. Das Programm war heißer als erlaubt.', rosa: 'jetzt rosa. Der neue rote Hoodie hat abgefärbt.', blau: 'jetzt bläulich. Die neue Jeans hat abgefärbt.', grau: 'leicht grau. Weiß bleibt nur unter Weiß richtig weiß.', horn: 'sauber. Die Kopfhörer in der Tasche auch, aber sie gehen nicht mehr.', krumel: 'voller Krümel. In einer Tasche war noch ein Taschentuch.', voll: 'nicht richtig sauber. Die Trommel war zu voll.',
};
export const korb = (t) => (t.art === 'wolle' || t.art === 'nie' || t.art === 'fein' ? 'x' : t.g === 'w' ? 'w' : 'b');
