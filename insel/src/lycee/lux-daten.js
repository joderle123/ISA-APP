// Orte und Flüsse für „Kennst du Luxemburg?“: Koordinaten der Orte aus GeoNames (CC BY 4.0). Reihenfolge nie ändern (Duell-Codes hängen daran).
export const KARTE = { lo0: 5.715, lo1: 6.55, la0: 49.43, la1: 50.2 };   // Ausschnitt der Karte
// [Breite, Länge, Name, luxemburgisch, Satz danach]
export const STAEDTE = [
  [49.6098, 6.1327, 'Luxembourg', 'd’Stad', 'Die Hauptstadt liegt im Süden, nicht in der Mitte des Landes.'],
  [49.4958, 5.9806, 'Esch-sur-Alzette', 'Esch-Uelzecht', 'Die zweitgrößte Stadt des Landes, ganz nah an Frankreich.'],
  [49.5242, 5.8914, 'Differdange', 'Déifferdeng', 'Hier wird bis heute Stahl gemacht.'],
  [49.4806, 6.0875, 'Dudelange', 'Diddeleng', 'Liegt direkt an der Grenze zu Frankreich.'],
  [49.8475, 6.1042, 'Ettelbruck', 'Ettelbréck', 'Hier treffen sich Alzette und Sauer, Bahn und Straßen.'],
  [49.8669, 6.1545, 'Diekirch', 'Dikrech', 'Liegt an der Sauer, nur ein paar Kilometer von Ettelbruck.'],
  [49.9655, 5.9339, 'Wiltz', 'Wolz', 'Der Fluss heißt genauso wie die Stadt.'],
  [49.8121, 6.4185, 'Echternach', 'Iechternach', 'Die älteste Stadt des Landes. Auf der anderen Seite der Sauer beginnt Deutschland.'],
  [49.545, 6.3669, 'Remich', 'Réimech', 'Eine Brücke über die Mosel führt nach Deutschland.'],
  [49.6775, 6.4402, 'Grevenmacher', 'Gréiwemaacher', 'Liegt an der Mosel, umgeben von Weinbergen.'],
  [50.0547, 6.0314, 'Clervaux', 'Klierf', 'Im Schloss hängt eine weltberühmte Fotoausstellung: „The Family of Man“.'],
  [49.7506, 6.1063, 'Mersch', 'Miersch', 'Liegt fast genau in der Mitte des Landes.'],
  [49.7644, 5.89, 'Redange', 'Réiden', 'Liegt an der Attert, nahe an Belgien.'],
  [49.5583, 5.8806, 'Pétange', 'Péiteng', 'Ganz in der Nähe treffen sich drei Länder: Luxemburg, Belgien und Frankreich.'],
  [49.7072, 6.2531, 'Junglinster', 'Jonglënster', 'Hier steht deine Schule.'],
];
export const ORTE = [
  [49.935, 6.2025, 'Château de Vianden', 'Buerg Veianen', 'Die Burg steht hoch über der Our, direkt an der Grenze zu Deutschland.'],
  [49.9083, 6.0805, 'Château de Bourscheid', 'Buerg Buerschent', 'Eine der größten Burgen zwischen Rhein und Maas, in einer Schleife der Sauer.'],
  [49.8345, 6.2868, 'Château de Beaufort', 'Schlass Befort', 'Neben der Ruine steht ein zweites, jüngeres Schloss.'],
  [49.7836, 6.2189, 'Château de Larochette', 'Buerg Fiels', 'Die Ruine steht auf einem Felsen über dem Dorf.'],
  [49.47, 6.362, 'Schengen', 'Schengen', 'Hier wurde 1985 vereinbart, dass man ohne Passkontrolle über die Grenzen darf.'],
  [49.9045, 5.885, 'Lac de la Haute-Sûre', 'Stauséi', 'Der größte See des Landes. Aus ihm kommt ein großer Teil des Trinkwassers.'],
  [49.788, 6.303, 'Mullerthal', 'Mëllerdall', 'Enge Felsspalten, Bäche und Wanderwege: die „Kleine Luxemburger Schweiz“.'],
  [49.5025, 5.9465, 'Belval', 'Belval', 'Früher ein Stahlwerk. Heute stehen die Hochöfen neben der Universität.'],
  [49.6266, 6.2115, 'Flughafen Findel', 'Findel', 'Der einzige internationale Flughafen des Landes, gleich neben der Hauptstadt.'],
  [50.155, 6.035, 'Kneiff', 'Kneiff', 'Mit 560 Metern der höchste Punkt des Landes, ganz im Norden.'],
  [49.9114, 5.9364, 'Esch-sur-Sûre', 'Esch-Sauer', 'Die Sauer macht hier eine enge Schleife um den Burgfelsen.'],
  [49.7153, 6.4986, 'Wasserbillig', 'Waasserbëlleg', 'Hier fließt die Sauer in die Mosel. Tiefer liegt kein Ort im Land.'],
];
export const FLUESSE = {
  mosel: ['die Mosel', 'd’Musel', 'Grenze zu Deutschland. An ihren Hängen wächst Wein.'],
  sauer: ['die Sauer', 'd’Sauer', 'Sie kommt aus Belgien, fließt quer durchs Land und bei Wasserbillig in die Mosel.'],
  our: ['die Our', 'd’Our', 'Grenze zu Deutschland. Sie fließt an Vianden vorbei und dann in die Sauer.'],
  alzette: ['die Alzette', 'd’Uelzecht', 'Sie fließt durch Esch und durch die Hauptstadt und bei Ettelbruck in die Sauer.'],
  wiltz: ['die Wiltz', 'd’Wolz', 'Sie fließt an der Stadt Wiltz vorbei in die Sauer.'],
  attert: ['die Attert', 'd’Atert', 'Sie kommt aus dem Westen und fließt bei Colmar-Berg in die Alzette.'],
  clerf: ['die Clerf', 'd’Klierf', 'Sie fließt durch Clervaux nach Süden und dann in die Wiltz.'],
  eisch: ['die Eisch', 'd’Äisch', 'Ihr Tal heißt „Tal der sieben Schlösser“. Bei Mersch fließt sie in die Alzette.'],
};
export const anKarte = ([la, lo]) => [(lo - KARTE.lo0) / (KARTE.lo1 - KARTE.lo0), (KARTE.la1 - la) / (KARTE.la1 - KARTE.la0)];
// Karte in Einheiten der Bühne: 1 Einheit = 10 km, Mitte = 0
export const BREIT = 5.998, TIEF = 8.572, TISCHMASS = 0.62 / 5.998;   // TISCHMASS: Relieftisch im Lesesaal
export const ort3 = (o) => { const [u, v] = anKarte(o); return [(u - 0.5) * BREIT, (v - 0.5) * TIEF]; };
export const kmZu = ([x, z], [a, b]) => Math.hypot(x - a, z - b) * 10;
export const punkte = (km) => (km <= 3.5 ? 3 : km <= 8 ? 2 : km <= 16 ? 1 : 0);
export const sterneFuer = (p, n) => (p >= n * 2.4 ? 3 : p >= n * 1.6 ? 2 : p >= n * 0.7 ? 1 : 0);
export function ziehe(anzahl, n, z = Math.random) { const l = Array.from({ length: anzahl }, (_, i) => i); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, n); }
// Ballon: vier Höhen mit vier Winden, zusammen kommt man überall hin. w = Richtung, in die der Wind trägt (0 = Norden, im Uhrzeigersinn, Achtel)
export function winde(z = Math.random) { const s = z() < 0.5 ? 0 : 1, l = ziehe(4, 4, z); return l.map((i) => s + i * 2); }
export const WOHIN = ['nach Norden', 'nach Nordosten', 'nach Osten', 'nach Südosten', 'nach Süden', 'nach Südwesten', 'nach Westen', 'nach Nordwesten'];
export const WIND = ['Südwind', 'Südwestwind', 'Westwind', 'Nordwestwind', 'Nordwind', 'Nordostwind', 'Ostwind', 'Südostwind'];   // Name nach der Herkunft
