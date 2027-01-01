// Regeln zu „Flughafen“: Was darf mit in die Kabine, wohin damit an der Kontrolle, und wie kommt man zum richtigen Gate.
// Quelle für die Kontrolle: lux-airport.lu (Flüssigkeiten nur bis 100 ml je Behälter, alle zusammen in einen durchsichtigen 1-Liter-Beutel). An manchen Flughäfen gelten mit neuen Geräten andere Mengen.
export const RUNDEN = {
  kontrolle: { sy: '🎒', titel: 'Durch die Kontrolle', text: 'Was in die Wanne kommt und was nicht mit darf.' },
  schirm: { sy: '🔎', titel: 'Am Röntgenschirm', text: 'Acht Taschen. Dreh sie und finde, was nicht mit darf.' },
  gate: { sy: '🧭', titel: 'Zum Gate', text: 'Schilder lesen, Ohren auf. Um 10:40 schließt das Gate.' },
};
// wohin: w = Wanne, r = Rucksack, t = Tonne
export const SACHEN = {
  laptop: { name: 'Laptop', wohin: 'w', warum: 'Der Laptop verdeckt auf dem Schirm alles darunter. Er gehört allein in die Wanne.' },
  beutel: { name: 'Beutel mit kleinen Flaschen', wohin: 'w', warum: 'Den Beutel mit den Flüssigkeiten legt man sichtbar in die Wanne.' },
  jacke: { name: 'Jacke', wohin: 'w', warum: 'Die Jacke kommt in die Wanne.' },
  flasche: { name: 'Volle Wasserflasche', wohin: 't', warum: 'Mehr als 100 ml Flüssigkeit darf nicht mit. Leer wäre die Flasche kein Problem.' },
  leer: { name: 'Leere Trinkflasche', wohin: 'rw' }, duschgel: { name: 'Duschgel, 250 ml', wohin: 't', warum: '250 ml Duschgel ist zu viel. Erlaubt sind 100 ml je Behälter.' },
  schere: { name: 'Große Schere', wohin: 't', warum: 'Lange Klingen dürfen nicht in die Kabine.' }, powerbank: { name: 'Powerbank', wohin: 'rw' }, buch: { name: 'Buch', wohin: 'rw' }, brot: { name: 'Belegtes Brot', wohin: 'rw' }, kabel: { name: 'Ladekabel', wohin: 'rw' }, handy: { name: 'Handy', wohin: 'rw' }, schluessel: { name: 'Schlüssel', wohin: 'rw' },
  messer: { name: 'Messer', wohin: 't' }, boeller: { name: 'Feuerwerk', wohin: 't' }, klein: { name: 'Creme, 50 ml', wohin: 'rw' }, banane: { name: 'Banane', wohin: 'rw' }, schuh: { name: 'Turnschuh', wohin: 'rw' }, loeffel: { name: 'Löffel', wohin: 'rw' }, kopfhoerer: { name: 'Kopfhörer', wohin: 'rw' },
};
export const TISCH = ['laptop', 'flasche', 'buch', 'beutel', 'duschgel', 'powerbank', 'jacke', 'schere', 'brot'];
export const passt = (id, ort) => SACHEN[id].wohin.includes(ort);
export const fehlerBei = (orte) => Object.entries(orte).filter(([id, o]) => !passt(id, o)).map(([id]) => id);
export const sterneKontrolle = (f) => (f === 0 ? 3 : f <= 2 ? 2 : 1);
// Röntgenschirm: acht Taschen, fünf davon mit etwas Verbotenem
export const VERBOTEN = ['flasche', 'duschgel', 'schere', 'messer', 'boeller'], ERLAUBT = ['laptop', 'leer', 'powerbank', 'buch', 'brot', 'kabel', 'handy', 'schluessel', 'klein', 'banane', 'schuh', 'loeffel', 'kopfhoerer'];
export function taschen(zufall = Math.random) { const misch = (l) => l.map((x) => [zufall(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), v = misch(VERBOTEN), wo = misch([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 5); return Array.from({ length: 8 }, (_, i) => { const k = wo.indexOf(i); return { weg: k >= 0 ? v[k] : '', drin: [...(k >= 0 ? [v[k]] : []), ...misch(ERLAUBT).slice(0, i < 2 ? 4 : i < 5 ? 5 : 6)] }; }); }
export const sterneSchirm = (f) => (f === 0 ? 3 : f <= 2 ? 2 : f <= 4 ? 1 : 0);
// Gate: Knoten des Terminals. links / mitte / rechts führen weiter, zurück zum Elternknoten
const zwei = (n) => String(n).padStart(2, '0');
export function knoten(id) {
  if (id === 'start') return { id, eltern: '', wege: { links: ['A', 'Gates A'], rechts: ['B', 'Gates B'], mitte: ['laden', 'Läden · WC'] } };
  if (id === 'laden') return { id, eltern: 'start', wege: {}, ende: 'laden' };
  const f = id[0], andere = f === 'A' ? 'B' : 'A';
  if (id.length === 1) return { id, eltern: 'start', wege: { [f === 'A' ? 'rechts' : 'links']: [andere, 'Gates ' + andere], mitte: [f + '1', f + '01 – ' + f + '10'], [f === 'A' ? 'links' : 'rechts']: [f + '2', f + '11 – ' + f + '20'] } };
  if (id.length === 2) { const a = (+id[1] - 1) * 10; return { id, eltern: f, wege: { links: [id + 'l', f + zwei(a + 1) + ' – ' + f + zwei(a + 5)], rechts: [id + 'r', f + zwei(a + 6) + ' – ' + f + zwei(a + 10)] } }; }
  const a = (+id[1] - 1) * 10 + (id[2] === 'r' ? 5 : 0); return { id, eltern: id.slice(0, 2), wege: {}, halle: [1, 2, 3, 4, 5].map((i) => f + zwei(a + i)) };
}
export const ZIELE = ['Porto', 'Wien', 'London', 'Lissabon', 'Nizza', 'Dublin', 'Berlin', 'Mailand'];
export function neuerFlug(zufall = Math.random) { const f = zufall() < 0.5 ? 'A' : 'B', g = (x) => x + zwei(1 + Math.floor(zufall() * 20)), alt = g(f), neu = g(f === 'A' ? 'B' : 'A'); const frei = ['A03', 'A09', 'A12', 'A18', 'B02', 'B08', 'B13', 'B19'].filter((x) => x !== alt && x !== neu); return { ziel: 'Porto', nr: 'AN 482', alt, neu, gate: alt, min: 5, weg: 0, ort: 'start', tafel: 0, gesagt: 0, andere: ZIELE.slice(1).map((z, i) => ({ zeit: ['10:25', '10:35', '10:40', '10:50', '11:05', '11:10', '11:25'][i], ziel: z, gate: frei[i] })) }; }
export const uhr = (G) => '10:' + zwei(Math.min(59, G.min));
export function geh(G, ziel) { G.ort = ziel; G.min += 3; G.weg++; if (G.weg === 1) { G.gate = G.neu; return 'wechsel'; } return G.min > 40 ? 'zu' : ''; }
export const sterneGate = (min) => (min <= 24 ? 3 : min <= 33 ? 2 : min <= 40 ? 1 : 0);
