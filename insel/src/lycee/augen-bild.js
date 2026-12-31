// Fingerposition → Wert für „Augenmaß“, in den Einheiten der Aufgabenfläche (400 × 260). Die Bühne dazu: augen-3d.js
// Wert aus der Fingerposition (SVG-Koordinaten)
export function ausZug(id, x, y, max, gross = 1) { let v = 0; if (id === 'brett') v = (x - 26) / (gross * 2.9); else if (id === 'akku') v = (x - 62) / 2.6; else if (id === 'pizza') { v = Math.atan2(x - 200, 132 - y) * 180 / Math.PI; if (v < 0) v += 360; } else if (id === 'winkel') v = Math.atan2(226 - y, x - 84) * 180 / Math.PI; return Math.max(id === 'pizza' ? 3 : 0, Math.min(max, v)); }
