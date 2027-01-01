// „Alles drin?“: Kofferraum als Raster (1 Kästchen = 10 cm) und die Regeln beim Bremsen. Ohne Grafik, damit es prüfbar ist.
// x: links → rechts, y: unten → oben, z: 0 an der Rücksitzlehne → Heckklappe. lehne = Höhe der Rücksitzlehne.
export const WAGEN = { klein: { b: 9, h: 4, t: 6, lehne: 3 }, kombi: { b: 10, h: 5, t: 8, lehne: 4 } };
// m: Breite, Höhe, Tiefe; kg; zart: nichts darauf; steh: darf nicht gekippt werden
export const DINGE = {
  wasser: { m: [4, 3, 3], kg: 17, steh: 1, t: 'Wasserkiste' }, eier: { m: [3, 1, 2], kg: 1, zart: 1, steh: 1, t: 'Eier' }, torte: { m: [3, 2, 3], kg: 2, zart: 1, steh: 1, t: 'Torte' },
  brot: { m: [2, 3, 2], kg: 2, steh: 1, zart: 1, t: 'Papiertüte' }, dreieck: { m: [4, 1, 1], kg: 1, t: 'Warndreieck' }, kartoffeln: { m: [3, 2, 2], kg: 10, t: 'Kartoffelsack' }, waschmittel: { m: [3, 2, 1], kg: 5, t: 'Waschmittel' },
  koffer: { m: [5, 7, 3], kg: 20, t: 'Großer Koffer' }, kleinkoffer: { m: [4, 5, 2], kg: 9, t: 'Kleiner Koffer' }, tasche: { m: [5, 3, 3], kg: 8, t: 'Reisetasche' }, rucksack: { m: [3, 4, 2], kg: 5, t: 'Rucksack' }, kuehlbox: { m: [4, 3, 3], kg: 12, steh: 1, t: 'Kühlbox' },
  schlafsack: { m: [4, 2, 2], kg: 2, t: 'Schlafsack' }, zelt: { m: [6, 2, 2], kg: 5, t: 'Zelt' }, ball: { m: [2, 2, 2], kg: 1, t: 'Ball' }, gitarre: { m: [9, 1, 4], kg: 3, zart: 1, t: 'Gitarre' },
  buecher: { m: [4, 3, 3], kg: 18, t: 'Bücherkiste' }, geschirr: { m: [4, 3, 3], kg: 11, zart: 1, steh: 1, t: 'Karton mit Geschirr' }, werkzeug: { m: [5, 2, 2], kg: 14, t: 'Werkzeugkasten' }, fernseher: { m: [8, 5, 1], kg: 9, zart: 1, steh: 1, t: 'Fernseher' }, pflanze: { m: [2, 4, 2], kg: 3, zart: 1, steh: 1, t: 'Zimmerpflanze' }, kissen: { m: [4, 2, 3], kg: 1, t: 'Kissen' }, kleider: { m: [4, 3, 2], kg: 4, t: 'Sack mit Kleidern' },
};
export const FAHRTEN = {
  einkauf: { wagen: 'klein', dinge: ['wasser', 'kartoffeln', 'waschmittel', 'brot', 'torte', 'eier', 'dreieck'] },
  ferien: { wagen: 'kombi', dinge: ['koffer', 'kuehlbox', 'kleinkoffer', 'tasche', 'zelt', 'schlafsack', 'ball', 'gitarre', 'dreieck'] },
  umzug: { wagen: 'kombi', dinge: ['buecher', 'buecher2', 'werkzeug', 'fernseher', 'geschirr', 'kleider', 'kissen', 'pflanze', 'dreieck'] },
  // 👑 Meister (mit dem Löser geprüft: lösbar, aber eng)
  einkaufM: { wagen: 'klein', dinge: ['wasser', 'wasser2', 'kuehlbox', 'kartoffeln', 'waschmittel', 'brot', 'eier', 'dreieck'] },
  umzugM: { wagen: 'kombi', dinge: ['buecher', 'buecher2', 'werkzeug', 'fernseher', 'geschirr', 'kleider', 'kleider2', 'kissen', 'gitarre', 'pflanze', 'dreieck'] },
  ferienM: { wagen: 'kombi', dinge: ['koffer', 'kuehlbox', 'kleinkoffer', 'tasche', 'zelt', 'rucksack', 'schlafsack', 'schlafsack2', 'ball', 'gitarre', 'dreieck'] },
};
export const art = (id) => DINGE[id.replace(/\d$/, '')];
const in1 = (p, x, y, z) => x >= p.x && x < p.x + p.b && y >= p.y && y < p.y + p.h && z >= p.z && z < p.z + p.t;
const flaeche = (a, b) => Math.max(0, Math.min(a.x + a.b, b.x + b.b) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.z + a.t, b.z + b.t) - Math.max(a.z, b.z));
// fällt von oben auf den Stapel: Höhe, Auflage und ob es so stehen bleibt
export function ablage(w, da, p) {
  let y = 0; for (const q of da) if (flaeche(p, q)) y = Math.max(y, q.y + q.h); let auf = y ? 0 : p.b * p.t; const unter = []; if (y) for (const q of da) if (q.y + q.h === y) { const f = flaeche(p, q); if (f) { auf += f; unter.push(q.id); } }
  const raus = p.x < 0 || p.z < 0 || p.x + p.b > w.b || p.z + p.t > w.t, zart = unter.filter((i) => art(i).zart);
  return { y, unter, grund: raus ? 'raus' : y + p.h > w.h ? 'hoch' : auf < p.b * p.t * 0.5 ? 'kippt' : '', zart };
}
export const daruber = (da, p) => da.filter((q) => q !== p && q.y >= p.y + p.h && flaeche(p, q) && q.y === p.y + p.h);
// Vollbremsung: Alles rutscht nach vorn (−z), bis es ansteht. Über der Lehne fliegt es weiter.
export function bremsen(w, da) {
  const l = da.map((p) => ({ ...p })).sort((a, b) => a.z - b.z || a.y - b.y), fertig = [], erg = { rutscht: {}, fliegt: [], kaputt: [], dreieck: true };
  for (const p of l) { let weg = Infinity, an = null; for (let x = p.x; x < p.x + p.b; x++) for (let y = p.y; y < p.y + p.h; y++) { let g = y < w.lehne ? p.z : Infinity, wer = y < w.lehne ? 'lehne' : null; for (const q of fertig) if (!q.raus && x >= q.x && x < q.x + q.b && y >= q.y && y < q.y + q.h && q.z + q.t <= p.z && p.z - q.z - q.t < g) { g = p.z - q.z - q.t; wer = q.id; } if (g < weg) { weg = g; an = wer; } }
    const a = art(p.id); if (weg === Infinity) { p.raus = true; erg.fliegt.push(p.id); if (a.zart) erg.kaputt.push(p.id); } else if (weg > 0) { erg.rutscht[p.id] = weg; p.z -= weg; if (a.zart && weg >= 2) erg.kaputt.push(p.id); if (an !== 'lehne' && art(an).zart && a.kg >= 5) erg.kaputt.push(an); } fertig.push(p); }
  for (const p of da) if (art(p.id).zart && daruber(da, p).length) erg.kaputt.push(p.id); erg.kaputt = [...new Set(erg.kaputt)];
  const d = da.find((p) => p.id === 'dreieck'); if (d) { const oben = !da.some((q) => q !== d && q.y >= d.y + d.h && flaeche(d, q)), hinten = !da.some((q) => q !== d && q.z >= d.z + d.t && q.x < d.x + d.b && q.x + q.b > d.x && q.y < d.y + d.h && q.y + q.h > d.y); erg.dreieck = oben || hinten; } else erg.dreieck = false;
  return erg;
}
export function werte(fahrt, da) { const f = FAHRTEN[fahrt], e = bremsen(WAGEN[f.wagen], da), alles = da.length === f.dinge.length; return { ...e, alles, sterne: (alles ? 1 : 0) + (da.length >= f.dinge.length - 2 && !e.kaputt.length ? 1 : 0) + (da.length >= f.dinge.length - 2 && !e.fliegt.length && e.dreieck ? 1 : 0) }; }
// alle erlaubten Lagen (b, h, t) eines Dings
export function lagen(id) { const a = art(id), [b, h, t] = a.m, o = a.steh ? [[b, h, t], [t, h, b]] : [[b, h, t], [t, h, b], [b, t, h], [h, t, b], [h, b, t], [t, b, h]], da = new Set(); return o.filter((x) => { const s = x.join(); if (da.has(s)) return false; da.add(s); return true; }); }
// Löser für die Prüfung (Zufall, schwere Dinge zuerst)
export function loese(fahrt, versuche = 4000, z = Math.random) { const f = FAHRTEN[fahrt], w = WAGEN[f.wagen]; let best = null;
  for (let n = 0; n < versuche; n++) { const da = [], l = f.dinge.map((id) => [id, art(id).m.reduce((a, b) => a * b) * (0.6 + z() * 0.8) * (art(id).zart ? 0.3 : 1)]).sort((a, b) => b[1] - a[1]).map((x) => x[0]); for (const id of l) { let gut = null, gw = 1e9; for (const [b, h, t] of lagen(id)) for (let x = 0; x <= w.b - b; x++) for (let c = 0; c <= w.t - t; c++) { const p = { id, x, z: c, b, h, t }, a = ablage(w, da, p); if (a.grund || a.zart.length) continue; const wert = a.y * 3 + c * 1.5 + x * 0.2 + h * 0.8 + z() * 3; if (wert < gw) { gw = wert; gut = { ...p, y: a.y }; } } if (gut) da.push(gut); }
    const e = werte(fahrt, da); if (!best || e.sterne > best.e.sterne || (e.sterne === best.e.sterne && da.length > best.da.length)) best = { e, da, n }; if (e.sterne === 3) break; } return best; }
