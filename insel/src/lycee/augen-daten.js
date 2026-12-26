// Aufgaben für „Augenmaß“. Jede: Art, Ziele, Bedienung, Ergebnisformat, Rechenweg zum Merken. Punkte aus der Abweichung (rein, testbar).
export const PIZZA = [['ein Viertel', 90, '12 bis 3 Uhr'], ['ein Drittel', 120, '12 bis 4 Uhr'], ['ein Sechstel', 60, '12 bis 2 Uhr'], ['drei Viertel', 270, '12 bis 9 Uhr'], ['zwei Drittel', 240, '12 bis 8 Uhr']];
export const AUFGABEN = {
  wasser: { sy: '🥛', art: 'halten', ziele: [75, 100, 150, 200, 225], max: 300, start: 0, einh: ' ml', fak: 250, text: (z) => 'Gieß ' + z + ' ml ein. Randvoll sind es 300 ml.', tipp: () => 'Such zuerst die Hälfte: 150 ml. Von dort aus weiterteilen.' },
  brett: { sy: '🪚', art: 'ziehen', ziele: [40, 50, 60, 70, 80, 90], max: 120, start: 8, einh: ' cm', fak: 250, text: (z) => 'Säg das Brett bei ' + z + ' cm ab. Das Blatt ist 30 cm lang.', tipp: () => 'Wie oft passt das Blatt hinein? Ein A4-Blatt ist fast 30 cm lang und immer in der Nähe.' },
  zeit: { sy: '⏱️', art: 'zeit', ziele: [5, 6, 7, 8, 10], max: 30, start: 0, einh: ' s', fak: 250, text: (z) => 'Stopp nach genau ' + z + ' Sekunden. Die Uhr verschwindet gleich.', tipp: () => 'Zähl im Kopf: einundzwanzig, zweiundzwanzig, dreiundzwanzig. Jedes Wort dauert etwa eine Sekunde.' },
  pizza: { sy: '🍕', art: 'ziehen', ziele: PIZZA.map((p) => p[1]), max: 355, start: 20, einh: '°', fak: 250, text: (z) => 'Schneide ' + PIZZA.find((p) => p[1] === z)[0] + ' der Pizza ab.', tipp: (z) => 'Denk an eine Uhr: ' + PIZZA.find((p) => p[1] === z)[2] + ' ist genau das Stück.' },
  winkel: { sy: '📐', art: 'ziehen', ziele: [20, 30, 45, 60, 75], max: 90, start: 5, einh: '°', fak: 125, bezug: 45, text: (z) => 'Stell die Rampe auf ' + z + ' Grad.', tipp: () => 'Die Ecke eines Blattes hat 90 Grad. Einmal schräg gefaltet sind es 45.' },
  anzahl: { sy: '🔮', art: 'regler', ziele: [18, 24, 32, 40, 48], max: 80, start: 10, einh: '', fak: 150, text: () => 'Wie viele Murmeln sind im Glas? Du siehst sie nur kurz.', tipp: () => 'Zähl eine kleine Ecke und nimm sie mal. Vier Gruppen mit acht sind 32.' },
  akku: { sy: '🔋', art: 'ziehen', ziele: [15, 25, 35, 60, 70, 85], max: 100, start: 5, einh: ' %', fak: 125, bezug: 50, text: (z) => 'Lade den Akku auf ' + z + ' %.', tipp: () => 'Such zuerst 50 %. Die Hälfte davon sind 25 %.' },
  hoehe: { sy: '🌳', art: 'regler', ziele: [5, 6, 7, 8, 9, 11], max: 15, start: 2, schritt: 0.5, einh: ' m', fak: 180, text: () => 'Wie hoch ist der Baum? Die Person ist 1,70 m groß.', tipp: () => 'Stell die Person in Gedanken übereinander. Drei Personen sind etwa 5 Meter.' }
};
export function punkte(id, z, v) { const A = AUFGABEN[id]; return Math.max(0, Math.min(100, Math.round(102 - Math.abs(v - z) / (A.bezug || z) * A.fak))); }
export const sterne = (schnitt) => (schnitt >= 85 ? 3 : schnitt >= 70 ? 2 : schnitt >= 50 ? 1 : 0);
// Murmeln: Plätze im Glas (unten dicht), immer gleich für dieselbe Zahl
export function murmeln(n) { const l = []; let z = 7; const zuf = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const r = Math.floor(i / 7); l.push([124 + (i % 7) * 25 + (r % 2) * 11 + zuf() * 4 - 2, 226 - r * 21.5 + zuf() * 4 - 2, Math.floor(zuf() * 5)]); } return l; }
