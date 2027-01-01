// „Ausgehfertig“: Regeln ohne Grafik. Bügelpunkte und Reihenfolge: Pflegeetiketten (• niedrig, •• mittel, ••• hoch);
// Knopf mit Abstand und umwickeltem Stiel; einfacher Krawattenknoten (Four-in-Hand), Spitze an der Gürtelschnalle.
export const RUNDEN = {
  buegeln: { sy: '♨️', titel: 'Hemd bügeln', text: 'Etikett lesen, Hitze einstellen, in Bewegung bleiben.' },
  knopf: { sy: '🧵', titel: 'Knopf annähen', text: 'Ein Knopf ist ab. Mit Nadel und Faden hält er wieder.' },
  krawatte: { sy: '👔', titel: 'Krawatte binden', text: 'Einmal mit Pfeilen, einmal ohne.' },
};
export const HEMDEN = [{ stoff: 'Baumwolle', punkte: 3, farbe: '#f4f6fa', streif: '#a9bddb' }, { stoff: 'Polyester', punkte: 1, farbe: '#9db9d8', streif: '#86a5c8' }];
export const SX = 30, SZ = 22, BREIT = 1.34, TIEF = 1.0;
// Umriss des flach liegenden Hemds (x, z in Metern, oben = −z), rechte Hälfte; die linke ist gespiegelt
export const HALB = [[0.075, -0.47], [0.2, -0.41], [0.42, -0.3], [0.655, -0.06], [0.565, 0.045], [0.36, -0.12], [0.285, -0.16], [0.275, 0.1], [0.285, 0.44], [0.14, 0.475]];
export const UMRISS = [[0, -0.44], ...HALB, [0, 0.46], ...[...HALB].reverse().map(([x, z]) => [-x, z])];
export const innen = (x, z) => { let d = false; for (let i = 0, j = UMRISS.length - 1; i < UMRISS.length; j = i++) { const [a, b] = UMRISS[i], [c, e] = UMRISS[j]; if (b > z !== e > z && x < (c - a) * (z - b) / (e - b) + a) d = !d; } return d; };
export const zelle = (i) => [((i % SX) + 0.5) / SX * BREIT - BREIT / 2, (Math.floor(i / SX) + 0.5) / SZ * TIEF - TIEF / 2];
export const neuesHemd = () => { const f = new Float32Array(SX * SZ).fill(-1); let n = 0; for (let i = 0; i < f.length; i++) { const [x, z] = zelle(i); if (innen(x, z)) { f[i] = 1; n++; } } return { f, n }; };
export const glatt = (H) => { let s = 0; for (const w of H.f) if (w >= 0) s += 1 - w; return s / H.n; };
// Bügeln: wirkt auf alle Zellen unter der Sohle. hitze und soll = Punkte 1…3
export const tempo = (hitze, soll) => (hitze < soll ? 0.12 * hitze : 1);
export function buegle(H, x, z, hitze, soll, dt) { const k = tempo(hitze, soll) * dt * 9; for (let i = 0; i < H.f.length; i++) { if (H.f[i] <= 0) continue; const [a, b] = zelle(i), d = Math.hypot((a - x) / 0.085, (b - z) / 0.125); if (d < 1.15) H.f[i] = Math.max(0, H.f[i] - k); } }
// Sekunden, bis der Stoff an einer Stelle braun wird
export const brennzeit = (hitze, soll) => (hitze > soll ? 0.45 : hitze === soll ? 1.7 : 6);
export const FERTIG = 0.95;
// Knopf: Löcher im Uhrzeigersinn, Stiche als Paare [hoch, runter]
export const LOECHER = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
export const STICHE = 4, WICKEL = 3;
export const stichGut = (hoch, runter) => hoch !== runter;
export const knopfHaelt = (st) => st.length >= STICHE && [0, 1, 2, 3].every((l) => st.some((s) => s.includes(l)));
// Krawatte: Richtung, in die das breite Ende bei jedem Schritt gezogen wird (Bildschirm: x nach rechts, y nach oben)
export const SCHRITTE = [
  { dir: [-1, -0.1], text: 'Das breite Ende vorne über das schmale.' },
  { dir: [1, -0.1], text: 'Hinten herum zurück.' },
  { dir: [-1, -0.1], text: 'Noch einmal vorne herum.' },
  { dir: [0.15, 1], text: 'Von unten durch die Schlaufe am Hals nach oben.' },
  { dir: [0, -1], text: 'Vorne durch den Knoten nach unten.' },
];
export const richtung = (i, dx, dy) => { const [a, b] = SCHRITTE[i].dir; return (a * dx + b * dy) / (Math.hypot(a, b) * (Math.hypot(dx, dy) || 1)) > 0.62; };
export const GUERTEL = -0.56, LAENGE_OK = 0.045;
// tipp = Höhe der fertigen Spitze
export const laenge = (tipp) => (tipp > GUERTEL + LAENGE_OK ? 'kurz' : tipp < GUERTEL - LAENGE_OK ? 'lang' : 'gut');
export const sterne = (rot) => (rot <= 0 ? 3 : rot <= 2 ? 2 : 1);
