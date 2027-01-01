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
// 👑 Meister: eigene Aufgaben zum Setzen. Form wie ein Ort: [Breite, Länge, Name, Zeile, Satz], dazu Überschrift, Startfahne, Namen und Flüsse zum Zeigen
const vonKarte = ([x, z]) => [KARTE.la1 - (z / TIEF + 0.5) * (KARTE.la1 - KARTE.la0), KARTE.lo0 + (x / BREIT + 0.5) * (KARTE.lo1 - KARTE.lo0)], imLand = ([x, z], rand) => { const u = (x / BREIT + 0.5) * 1000, v = (z / TIEF + 0.5) * 1000; let d = false; for (let i = 0, j = rand.length - 2; i < rand.length; j = i, i += 2) { const a = rand[i], b = rand[i + 1], c = rand[j], e = rand[j + 1]; if ((b > v) !== (e > v) && u < (c - a) * (v - b) / (e - b) + a) d = !d; } return d; };
export const naechster = (p) => [...STAEDTE, ...ORTE].map((o) => [o, kmZu(p, ort3(o))]).sort((a, b) => a[1] - b[1])[0];
export function kompassAufgaben(rand, z = Math.random) { const l = []; for (const i of ziehe(STAEDTE.length, STAEDTE.length, z)) { const s = STAEDTE[i], p = ort3(s), m = []; for (let r = 0; r < 8; r++) for (const km of [10, 15, 20, 25, 30]) { const a = r * Math.PI / 4, q = [p[0] + Math.sin(a) * km / 10, p[1] - Math.cos(a) * km / 10]; if (imLand(q, rand)) m.push([r, km, q]); } if (!m.length) continue; const alt = l.map((x) => x.richtung), frei = m.filter((x) => !alt.includes(x[0]) && x[1] >= 15), [r, km, q] = (frei.length ? frei : m)[Math.floor(z() * (frei.length ? frei : m).length)], [n, d] = naechster(q); l.push({ o: [...vonKarte(q), s[2] + ' + ' + km + ' km', '', n[2], d], kopf: [s[2], km], richtung: r, start: s }); if (l.length === 5) break; } return l; }
export function mitteAufgaben(z = Math.random) { const A = [...STAEDTE, ...ORTE], p = []; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const d = kmZu(ort3(A[i]), ort3(A[j])); if (d >= 18 && d <= 50) p.push([A[i], A[j], d]); } const l = [], weg = new Set(); for (const i of ziehe(p.length, p.length, z)) { const [a, b, d] = p[i]; if (weg.has(a) || weg.has(b)) continue; weg.add(a); weg.add(b); const x = ort3(a), y = ort3(b); l.push({ o: [...vonKarte([(x[0] + y[0]) / 2, (x[1] + y[1]) / 2]), a[2] + ' ↔ ' + b[2]], paar: [a, b], km: Math.round(d) }); if (l.length === 5) break; } return l; }
export const MUENDUNG = [['alzette', 'sauer'], ['wiltz', 'sauer'], ['our', 'sauer'], ['sauer', 'mosel'], ['attert', 'alzette'], ['clerf', 'wiltz'], ['eisch', 'alzette']];
export function muendung(a, b, fluss) { const P = (f) => { const l = fluss[f], r = []; for (let i = 0; i < l.length; i += 2) r.push([(l[i] / 1000 - 0.5) * BREIT, (l[i + 1] / 1000 - 0.5) * TIEF]); return r; }, A = P(a), B = P(b); let best = null; for (const e of [A[0], A[A.length - 1]]) for (const q of B) { const d = kmZu(e, q); if (!best || d < best[1]) best = [e, d]; } return best; }
export const muendungAufgaben = (fluss, z = Math.random) => ziehe(MUENDUNG.length, 5, z).map((i) => { const [a, b] = MUENDUNG[i]; return { o: [...vonKarte(muendung(a, b, fluss)[0]), FLUESSE[a][0] + ' → ' + FLUESSE[b][0]], fl: [a, b] }; });
