// Netz, Fahrplan und Wegsuche für „Abfahrt!“ (abfahrt.js). Stadt, Linien und Zeiten sind erfunden. Zeiten in Minuten seit Mitternacht.
export const ORTE = { schule: ['🏫', 'Schule', 8, 50, 'u'], skate: ['🛹', 'Skatepark', 8, 30, 'so'], burg: ['🏰', 'Burg', 30, 10, 'r'], park: ['🌳', 'Stadtpark', 30, 30, 'or'], markt: ['🛒', 'Markt', 30, 50, 'or'], bib: ['📚', 'Bibliothek', 30, 68, 'u'], bad: ['🏊', 'Schwimmbad', 52, 10, 'r'], kino: ['🎬', 'Kino', 52, 30, 'or'], bahnhof: ['🚉', 'Bahnhof', 52, 50, 'or'], hafen: ['⛵', 'Hafen', 52, 68, 'u'], stadion: ['🏟️', 'Stadion', 74, 30, 'o'], klinik: ['🏥', 'Klinik', 74, 50, 'or'], flug: ['✈️', 'Flughafen', 74, 68, 'u'], see: ['🏖️', 'See', 94, 30, 'o'], zoo: ['🐧', 'Zoo', 94, 50, 'ur'] };
// halte, Fahrminuten dazwischen, Takt, erste Abfahrt hin/zurück (Minute nach 6 Uhr)
export const LINIEN = [
  { id: 'T1', art: '🚋', f: '#e0384f', h: ['schule', 'markt', 'bahnhof', 'klinik', 'zoo'], m: [4, 3, 4, 5], takt: 10, ab: [2, 5] },
  { id: 'T2', art: '🚋', f: '#2f7de0', h: ['burg', 'park', 'kino', 'stadion', 'see'], m: [3, 4, 3, 4], takt: 12, ab: [4, 1] },
  { id: '5', art: '🚌', f: '#2c9c5a', h: ['skate', 'markt', 'bib'], m: [5, 4], takt: 15, ab: [6, 0] },
  { id: '7', art: '🚌', f: '#ee8a1d', h: ['bad', 'kino', 'bahnhof', 'hafen'], m: [4, 5, 3], takt: 15, ab: [3, 8] },
  { id: '9', art: '🚌', f: '#8a4fd0', h: ['stadion', 'klinik', 'flug'], m: [4, 7], takt: 20, ab: [7, 2] },
  { id: '3', art: '🚌', f: '#17a2a8', h: ['bib', 'hafen', 'flug'], m: [4, 6], takt: 20, ab: [11, 5] },
  { id: '6', art: '🚌', f: '#b98a10', h: ['see', 'zoo', 'flug'], m: [4, 7], takt: 20, ab: [9, 13] },
  { id: '8', art: '🚌', f: '#d94fa0', h: ['schule', 'skate', 'burg'], m: [5, 6], takt: 20, ab: [4, 12] },
];
export const uhr = (t) => String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(Math.round(t) % 60).padStart(2, '0');
const LANG = (l) => l.m.reduce((a, b) => a + b, 0);
// Fahrten: Linie, Richtung (0/1), Halt-Reihe und Minuten ab Start der Linie
export const RICHTUNGEN = LINIEN.flatMap((l) => [0, 1].map((r) => { const h = r ? l.h.slice().reverse() : l.h, m = r ? l.m.slice().reverse() : l.m, z = [0]; for (const x of m) z.push(z[z.length - 1] + x); return { l, r, h, z, start: 360 + l.ab[r] }; }));
export function naechste(R, ort, ab) {   // nächste Abfahrt dieser Richtung am Ort ab Zeit (oder null)
  const i = R.h.indexOf(ort); if (i < 0 || i === R.h.length - 1) return null; const t0 = R.start + R.z[i], n = Math.max(0, Math.ceil((ab - t0) / R.l.takt)); return { R, i, t: t0 + n * R.l.takt };
}
export function tafel(ort, ab, aus = [], n = 6) {   // Abfahrtstafel, nach Zeit
  const o = []; for (const R of RICHTUNGEN) { let a = naechste(R, ort, ab); for (let k = 0; a && k < 3; k++) { o.push({ ...a, aus: aus.includes(R.l.id) }); a = { R, i: a.i, t: a.t + R.l.takt }; } }
  return o.sort((a, b) => a.t - b.t || a.R.l.id.localeCompare(b.R.l.id)).slice(0, n);
}
export function schnellste(von, nach, ab, aus = []) {   // früheste Ankunft; Umsteigen braucht 1 Minute
  const best = { [von]: ab }, weg = { [von]: null }, offen = [von];
  while (offen.length) { offen.sort((a, b) => best[a] - best[b]); const o = offen.shift(), t = best[o] + (o === von ? 0 : 1);
    for (const R of RICHTUNGEN) { if (aus.includes(R.l.id)) continue; const a = naechste(R, o, t); if (!a) continue; for (let j = a.i + 1; j < R.h.length; j++) { const an = a.t + R.z[j] - R.z[a.i], z = R.h[j]; if (best[z] === undefined || an < best[z]) { best[z] = an; weg[z] = { von: o, R, ab: a.t, an, nach: z }; if (!offen.includes(z)) offen.push(z); } } } }
  if (best[nach] === undefined) return null; const w = []; for (let o = nach; weg[o]; o = weg[o].von) w.unshift(weg[o]); return { an: best[nach], weg: w };
}
export function spaetestens(von, nach, bis, aus = []) { for (let t = bis; t > bis - 90; t--) { const s = schnellste(von, nach, t, aus); if (s && s.an <= bis) return { los: s.weg[0].ab, ...s }; } return null; }
export const STUFEN = [['direkt', '🚋', 'Direkt', 'Eine Fahrt, die richtige Richtung'], ['um', '🔁', 'Umsteigen', 'Zwei Linien, gut aufeinander abgestimmt'], ['aus', '🚧', 'Störung', 'Eine Linie fällt aus: Wie kommst du trotzdem hin?'], ['zwei', '📦', 'Mit Abstecher', 'Erst etwas abholen, dann zum Ziel'], ['los', '⏰', 'Spätestens los', 'So lange zu Hause bleiben wie möglich']];
export function auftrag(stufe, zufall = Math.random) {
  const ids = Object.keys(ORTE), eins = (l) => l[Math.floor(zufall() * l.length)];
  for (let v = 0; v < 400; v++) { const von = eins(ids), nach = eins(ids), ab = 480 + Math.floor(zufall() * 600); if (von === nach) continue; let aus = [], via = null, s = schnellste(von, nach, ab); if (!s) continue;
    if (stufe === 'direkt') { if (s.weg.length !== 1 || s.weg[0].R.h.indexOf(nach) - s.weg[0].R.h.indexOf(von) < 2) continue; }
    else if (stufe === 'um') { if (s.weg.length !== 2) continue; }
    else if (stufe === 'aus') { if (s.weg.length > 2) continue; aus = [eins(s.weg).R.l.id]; s = schnellste(von, nach, ab, aus); if (!s || s.weg.length > 3) continue; }
    else if (stufe === 'zwei') { via = eins(ids); if (via === von || via === nach) continue; const a = schnellste(von, via, ab); const b = schnellste(via, nach, a.an + 1); if (a.weg.length + b.weg.length > 3 || a.weg.some((w) => w.nach === nach)) continue; s = { an: b.an, weg: [...a.weg, ...b.weg] }; }
    else { if (s.weg.length !== 2) continue; const bis = Math.ceil((s.an + 25) / 5) * 5, l = spaetestens(von, nach, bis); if (!l || l.weg.length > 2) continue; return { stufe, von, nach, via, aus, ab: bis - 60, bis, best: { an: l.an, weg: l.weg }, los: l.los }; }
    if (s.an - ab > 70) continue; return { stufe, von, nach, via, aus, ab, bis: Math.ceil((s.an + 5) / 5) * 5, best: s }; }
  return null;
}
