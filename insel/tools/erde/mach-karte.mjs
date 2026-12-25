// Weltkarte fürs Globus-Spiel: macht aus world-atlas (Natural Earth, gemeinfrei; Paket ISC) eine kleine Datei src/lycee/erde-karte.js
// Aufruf: node tools/erde/mach-karte.mjs <countries-50m.json>   (npm pack world-atlas@2)
import { readFileSync, writeFileSync } from 'node:fs';
const T = JSON.parse(readFileSync(process.argv[2], 'utf8')), { scale: [sx, sy], translate: [tx, ty] } = T.transform;
const arcs = T.arcs.map((a) => { let x = 0, y = 0; return a.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]); });
const kosmos = (l) => l > -12 && l < 42;
function dp(p, tol) { if (p.length < 3) return p; const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const st = [[0, p.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let m = 0, mi = -1; const [x1, y1] = p[a], [x2, y2] = p[b], k = Math.cos(y1 * Math.PI / 180), dx = (x2 - x1) * k, dy = y2 - y1, L = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) { const ex = (p[i][0] - x1) * k, ey = p[i][1] - y1, d = L < 1e-9 ? Math.hypot(ex, ey) : Math.abs(ex * dy - ey * dx) / L; if (d > m) { m = d; mi = i; } } if (m > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return p.filter((_, i) => keep[i]); }
const tol = (p) => { const [x, y] = p[p.length >> 1]; return x > 1 && x < 11 && y > 47 && y < 53 ? 0.02 : kosmos(x) && y > 34 && y < 66 ? 0.09 : Math.abs(y) > 66 ? 0.4 : 0.2; };
const ringP = (r) => { const o = []; for (const i of r) { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; o.push(...(o.length ? a.slice(1) : a)); } return o; };
const flaeche = (r) => { const p = ringP(r); let s = 0; for (let i = 0; i < p.length - 1; i++) s += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]; return Math.abs(s / 2) * Math.cos(p[0][1] * Math.PI / 180); };
// Krim: in den Rohdaten bei Russland, völkerrechtlich Ukraine → Fläche umhängen und an der gemeinsamen Grenze verschmelzen
{ const G = T.objects.countries.geometries, ru = G.find((g) => +g.id === 643), ua = G.find((g) => +g.id === 804), mitte = (q) => { const p = ringP(q[0]); return [p.reduce((s, x) => s + x[0], 0) / p.length, p.reduce((s, x) => s + x[1], 0) / p.length]; };
  const i = ru.arcs.findIndex((q) => { const [x, y] = mitte(q); return x > 32.4 && x < 36.7 && y > 44.3 && y < 46.3; }); if (i < 0) console.log('Krim nicht gefunden'); else {
    const kr = ru.arcs.splice(i, 1)[0][0], ual = ua.type === 'Polygon' ? [ua.arcs] : ua.arcs; let fertig = false;
    for (const q of ual) { const r = q[0], j = r.findIndex((a) => kr.includes(~a)); if (j < 0) continue; const n = r.length, gem = r.filter((a) => kr.includes(~a)); let s = j; while (kr.includes(~r[(s - 1 + n) % n])) s = (s - 1 + n) % n; const rest = [...r.slice(s), ...r.slice(0, s)].slice(gem.length), e = kr.findIndex((a, t) => !gem.includes(~a) && gem.includes(~kr[(t - 1 + kr.length) % kr.length])), k2 = [...kr.slice(e), ...kr.slice(0, e)].filter((a) => !gem.includes(~a)); q[0] = [...rest, ...k2]; fertig = true; break; }
    if (!fertig) ual.push([kr]); ua.type = 'MultiPolygon'; ua.arcs = ual; console.log('Krim → Ukraine', fertig ? 'verschmolzen' : 'einzeln'); } }
const laender = [], benutzt = new Map(); const nr = (i) => { const j = i < 0 ? ~i : i; if (!benutzt.has(j)) benutzt.set(j, benutzt.size); const k = benutzt.get(j); return i < 0 ? ~k : k; };
for (const g of T.objects.countries.geometries) { const poly = g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : []; const L = poly.map((q) => [flaeche(q[0]), q]).sort((a, b) => b[0] - a[0]);
  const wahl = L.filter(([f, q], i) => i === 0 ? f > 0.004 || g.id : f > (kosmos(ringP(q[0])[0][0]) ? 0.12 : 0.5)); if (wahl.length) laender.push([+(g.id || 0), wahl.map(([, q]) => q.filter((r, i) => !i || flaeche(r) > 0.05).map((r) => r.map(nr)))]); }
const K = 50, aus = [...benutzt.keys()].map((j) => { const p = dp(arcs[j], tol(arcs[j])); let x = 0, y = 0; const o = []; for (const [a, b] of p) { const X = Math.round(a * K), Y = Math.round(b * K); if (o.length && X === x && Y === y) continue; o.push(X - x, Y - y); x = X; y = Y; } return o; });
const text = aus.map((o) => o.join(',').replace(/,-/g, '-')).join(';');
writeFileSync(new URL('../../src/lycee/erde-karte.js', import.meta.url), '/*! Karte: Natural Earth (gemeinfrei), world-atlas (ISC, Copyright 2013-2019 Michael Bostock) */\n// Erzeugt von tools/erde/mach-karte.mjs\n// BOEGEN: Küsten und Grenzen in 1/50 Grad, Unterschiede zum vorigen Punkt. LAENDER: [ISO-Nummer, Flächen → Ringe → Bogennummern (~n = rückwärts)]\nexport const BOEGEN = \'' + text + '\';\nexport const LAENDER = ' + JSON.stringify(laender) + ';\n');
console.log(laender.length, 'Länder', aus.length, 'Bögen', aus.reduce((s, o) => s + o.length / 2, 0), 'Punkte', text.length);
