// „Regal an die Wand“: Regeln ohne Grafik. Maße in Metern, Wand in der Ebene z = 0.
export const RUNDEN = {
  suchen: { sy: '📡', titel: 'Wo darf ich bohren?', text: 'Leitungen suchen, Brett gerade ausrichten.' },
  bohren: { sy: '🕳️', titel: 'Das Loch', text: 'Bohrer, Tiefe, Schlag einstellen. Gerade halten, rechtzeitig loslassen.' },
  fest: { sy: '🔩', titel: 'Fest und belastet', text: 'Dübel, Schrauben, Gewicht. Fest ist nicht so fest wie möglich.' },
};
export const BRETT = 0.8, LOCH = 0.3, SICHER = 0.055, SCHIEF = 0.011;   // Brettlänge, Lochabstand von der Mitte, Abstand zur Leitung, erlaubte Neigung (rad)
// l = Leitungen [x1, y1, x2, y2, art]; d = Dosen [x, y, art]; z = Bereich, in den das Brett soll [x1, y1, x2, y2]
export const WAENDE = [
  { d: [[-0.25, 0.35, 'dose']], l: [[-0.25, 0.35, -0.25, 2.5, 'strom']], z: [-0.85, 1.25, 0.85, 1.75] },
  { d: [[0.62, 1.1, 'schalter'], [-0.55, 0.35, 'dose']], l: [[0.62, 1.1, 0.62, 2.5, 'strom'], [-0.55, 0.35, 0.62, 0.35, 'strom'], [0.62, 0.35, 0.62, 1.1, 'strom'], [-0.12, 0, -0.12, 2.5, 'wasser']], z: [-0.85, 1.2, 0.9, 1.75] },
  { d: [[-0.7, 1.15, 'schalter'], [0.5, 1.15, 'dose']], l: [[-0.7, 1.15, -0.7, 2.5, 'strom'], [-0.7, 1.15, 0.5, 1.15, 'strom'], [-0.05, 1.15, -0.05, 2.5, 'strom'], [0.8, 0, 0.8, 1.48, 'wasser'], [0.42, 1.48, 0.8, 1.48, 'wasser']], z: [-0.9, 1.2, 0.9, 1.85] },
];
export const abstand = (x, y, [a, b, c, d]) => { const dx = c - a, dy = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a - dx * t, y - b - dy * t); };
export const naechste = (w, x, y) => w.l.reduce((m, l) => { const d = abstand(x, y, l); return d < m[0] ? [d, l[4]] : m; }, [9, '']);
export const loecher = (B) => [-1, 1].map((s) => [B.x + Math.cos(B.w) * LOCH * s, B.y + Math.sin(B.w) * LOCH * s]);
// → null (gut) oder 'strom' | 'wasser' | 'schief' | 'zone'
export function pruefe(w, B) { const [a, b, c, d] = w.z; if (B.x - BRETT / 2 < a - 0.02 || B.x + BRETT / 2 > c + 0.02 || B.y < b || B.y > d) return 'zone'; for (const [x, y] of loecher(B)) { const [d, a] = naechste(w, x, y); if (d < SICHER) return a; } return Math.abs(B.w) > SCHIEF ? 'schief' : null; }
// ---------- Bohren: Dübel d (mm) und l (m). Loch darf ein paar Millimeter tiefer sein
export const BOHRER = [5, 6, 8, 10], ARBEIT = [{ wand: 'ziegel', d: 8, l: 0.04, schlag: true }, { wand: 'fliese', d: 6, l: 0.03, schlag: false }, { wand: 'beton', d: 10, l: 0.05, schlag: true }];
export const TIEFER = [0.002, 0.011], KRUMM = 0.1;   // Spielraum der Tiefe, erlaubter mittlerer Winkel (rad)
export const vortrieb = (a, schlag, d) => (a.wand === 'fliese' ? 0.011 : schlag ? 0.014 : a.wand === 'beton' ? 0.0016 : 0.005) * (d > 8 ? 0.85 : 1);
export const zittern = (t, ph) => 0.13 * Math.sin(t * 0.8 + ph) + 0.06 * Math.sin(t * 1.9 + ph * 2);
// ---------- Schrauben: Umdrehungen; ab FEST sitzt sie, ab ZUVIEL dreht der Dübel durch
export const FEST = 5, ZUVIEL = 5.75, GRENZE = 10, LAST = [['box', 5], ['pflanze', 4], ['buecher', 3], ['lampe', 2], ['tasse', 1]];
export const sterne = (rot) => (rot <= 0 ? 3 : rot <= 2 ? 2 : 1);
