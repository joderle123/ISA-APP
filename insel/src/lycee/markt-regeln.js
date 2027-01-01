// „Im Supermarkt“: Regeln ohne Grafik. Marken und Preise sind erfunden. Preise in Cent, Mengen in g, ml oder Stück.
export const RUNDEN = {
  kilo: { sy: '⚖️', titel: 'Der kleine Preis', text: 'Fünf Dinge. Was ist pro Kilo am günstigsten?' },
  aktion: { sy: '🏷️', titel: 'Angebot?', text: 'Genau so viel wie nötig, so günstig wie möglich.' },
  budget: { sy: '🧺', titel: 'Kochen für vier', text: 'Alles auf dem Zettel, und das Geld reicht.' },
};
export const sterne = (p) => Math.max(1, p.filter(Boolean).length);
// Reihe: 0 ganz unten … 3 ganz oben, 2 = Augenhöhe. f: Form, st: Stück in der Packung, kl: Schild rechnet auf 100 g/ml
export const WAREN = {
  reis: { name: 'Reis', e: 'g', l: [{ m: 'Basis', q: 1000, p: 149, r: 0, f: 'sack', c: ['#f4f1e6', '#d8473a'] }, { m: 'Korrel', q: 1000, p: 259, r: 1, f: 'karton', c: ['#2f8f5b', '#ffe9a8'] }, { m: 'Lomara', q: 500, p: 279, r: 2, f: 'karton', c: ['#7b2d8b', '#ffd34d'], kl: 1 }, { m: 'Feldgrün', q: 500, p: 219, r: 3, f: 'sack', c: ['#8fb36a', '#fdf8e4'] }] },
  nudeln: { name: 'Nudeln', e: 'g', l: [{ m: 'Familia', q: 1000, p: 209, r: 0, f: 'sack', c: ['#e8b93a', '#b3331f'], xxl: 1 }, { m: 'Basis', q: 500, p: 79, r: 1, f: 'sack', c: ['#f4f1e6', '#d8473a'] }, { m: 'Viva Nona', q: 500, p: 199, r: 2, f: 'karton', c: ['#1f4f9e', '#ffd34d'] }, { m: 'Feldgrün', q: 400, p: 169, r: 3, f: 'sack', c: ['#8fb36a', '#fdf8e4'] }] },
  tomaten: { name: 'Tomaten', e: 'g', l: [{ m: 'Basis', q: 400, p: 72, r: 0, f: 'dose', c: ['#f4f1e6', '#d8473a'] }, { m: 'Rossa', q: 400, p: 129, r: 1, f: 'dose', c: ['#b3241c', '#ffe9a8'] }, { m: 'Viva Nona', q: 400, p: 165, r: 2, f: 'dose', c: ['#1f4f9e', '#ffd34d'] }, { m: 'Rossa', q: 1200, p: 199, r: 3, f: 'dose3', c: ['#b3241c', '#ffe9a8'] }] },
  hafer: { name: 'Haferflocken', e: 'g', l: [{ m: 'Korrel', q: 1000, p: 139, r: 0, f: 'karton', c: ['#2f8f5b', '#ffe9a8'] }, { m: 'Basis', q: 500, p: 79, r: 1, f: 'sack', c: ['#f4f1e6', '#d8473a'] }, { m: 'Morgenglück', q: 400, p: 229, r: 2, f: 'karton', c: ['#e8672c', '#fff1c9'], kl: 1 }, { m: 'Feldgrün', q: 500, p: 149, r: 3, f: 'karton', c: ['#8fb36a', '#fdf8e4'] }] },
  saft: { name: 'Apfelsaft', e: 'ml', l: [{ m: 'Basis', q: 1500, p: 165, r: 0, f: 'flasche', c: ['#f4f1e6', '#d8473a'] }, { m: 'Korrel', q: 1000, p: 139, r: 1, f: 'tetra', c: ['#2f8f5b', '#ffe9a8'] }, { m: 'Obsthof', q: 1000, p: 239, r: 2, f: 'flasche', c: ['#c9912b', '#fff6dd'] }, { m: 'Hopp', q: 1200, p: 249, r: 3, f: 'tetra6', c: ['#e8475a', '#fff1c9'], st: 6 }] },
};
// Runde 2: andere Regalreihe. braucht: Menge, frisch: was übrig ist, verdirbt. ak: '3f2' (3 nehmen, 2 zahlen) · '2h' (das zweite zum halben Preis) · Zahl = Prozent
export const AKTION = {
  joghurt: { name: 'Joghurt', e: 'st', wort: 'Becher', braucht: 4, frisch: 1, l: [{ m: 'Basis', q: 4, p: 189, r: 0, f: 'becher4', c: ['#f4f1e6', '#d8473a'] }, { m: 'Feldgrün', q: 1, p: 79, r: 1, f: 'becher', c: ['#8fb36a', '#fdf8e4'] }, { m: 'Wölkchen', q: 1, p: 89, r: 2, f: 'becher', c: ['#5aa9e0', '#ffffff'], ak: '3f2' }, { m: 'Wölkchen', q: 8, p: 329, r: 3, f: 'becher8', c: ['#5aa9e0', '#ffffff'], xxl: 1 }] },
  kaese: { name: 'Käse', e: 'g', braucht: 200, frisch: 1, l: [{ m: 'Basis', q: 400, p: 379, r: 0, f: 'pack', c: ['#f4f1e6', '#d8473a'], ak: 20, xxl: 1 }, { m: 'Korrel', q: 200, p: 219, r: 1, f: 'pack', c: ['#2f8f5b', '#ffe9a8'] }, { m: 'Almhof', q: 150, p: 259, r: 2, f: 'pack', c: ['#3b2a6b', '#ffd34d'], ak: 30 }, { m: 'Feldgrün', q: 200, p: 289, r: 3, f: 'pack', c: ['#8fb36a', '#fdf8e4'] }] },
  tomaten: { name: 'Tomaten', e: 'dose', wort: 'Dosen', braucht: 3, l: [{ m: 'Basis', q: 1, p: 72, r: 0, f: 'dose', c: ['#f4f1e6', '#d8473a'] }, { m: 'Rossa', q: 1, p: 99, r: 1, f: 'dose', c: ['#b3241c', '#ffe9a8'], ak: '3f2' }, { m: 'Viva Nona', q: 1, p: 165, r: 2, f: 'dose', c: ['#1f4f9e', '#ffd34d'], ak: '2h' }, { m: 'Feldgrün', q: 1, p: 129, r: 3, f: 'dose', c: ['#8fb36a', '#fdf8e4'] }] },
  saft: { name: 'Apfelsaft', e: 'ml', braucht: 2000, l: [{ m: 'Basis', q: 1000, p: 115, r: 0, f: 'tetra', c: ['#f4f1e6', '#d8473a'] }, { m: 'Korrel', q: 2000, p: 259, r: 1, f: 'flasche', c: ['#2f8f5b', '#ffe9a8'] }, { m: 'Obsthof', q: 1000, p: 179, r: 2, f: 'flasche', c: ['#c9912b', '#fff6dd'], ak: '2h' }, { m: 'Hopp', q: 1200, p: 219, r: 3, f: 'tetra6', c: ['#e8475a', '#fff1c9'], st: 6 }] },
  hafer: { name: 'Haferflocken', e: 'g', braucht: 500, l: [{ m: 'Korrel', q: 1000, p: 149, r: 0, f: 'karton', c: ['#2f8f5b', '#ffe9a8'], xxl: 1 }, { m: 'Basis', q: 500, p: 99, r: 1, f: 'sack', c: ['#f4f1e6', '#d8473a'] }, { m: 'Morgenglück', q: 400, p: 229, r: 2, f: 'karton', c: ['#e8672c', '#fff1c9'], ak: '2h' }, { m: 'Feldgrün', q: 500, p: 139, r: 3, f: 'karton', c: ['#8fb36a', '#fdf8e4'], ak: 40 }] },
};
export const BUDGET = {
  nudeln: { ...WAREN.nudeln, braucht: 500 }, tomaten: { ...WAREN.tomaten, braucht: 800 }, kaese: { ...AKTION.kaese, braucht: 200, l: AKTION.kaese.l.map((v) => ({ ...v, ak: undefined })) }, saft: { ...WAREN.saft, braucht: 1000 }, joghurt: { ...AKTION.joghurt, braucht: 4, l: AKTION.joghurt.l.map((v) => ({ ...v, ak: undefined })) },
};
const SAETZE = { kilo: WAREN, aktion: AKTION, budget: BUDGET };
// Preise wackeln je Durchgang ein wenig, das Verhältnis bleibt
export function neuerEinkauf(id, z = Math.random) { const reihe = [], A = SAETZE[id]; for (const k of Object.keys(A)) { const f = 0.94 + z() * 0.16; reihe.push({ k, ...A[k], l: A[k].l.map((v, i) => ({ ...v, i, p: Math.round(v.p * f / 5) * 5 - 1 })) }); } const G = { id, reihe, wagen: [], geld: 0 }; if (id === 'budget') G.geld = Math.ceil(reihe.reduce((a, w) => a + bestes(w).preis, 0) * 1.16 / 50) * 50; return G; }
// Was n gleiche Packungen kosten, Angebot eingerechnet
export function preis(v, n = 1) { if (!v.ak) return v.p * n; if (v.ak === '3f2') return v.p * (n - Math.floor(n / 3)); if (v.ak === '2h') return v.p * n - Math.floor(n / 2) * Math.round(v.p / 2); return Math.round(v.p * (1 - v.ak / 100)) * n; }
// Cent für 1 kg, 1 l oder 1 Stück
export const je = (v, e) => (e === 'g' || e === 'ml' ? v.p / v.q * 1000 : v.p / v.q);
export const guenstig = (w) => [...w.l].sort((a, b) => je(a, w.e) - je(b, w.e))[0];
// Günstigste Mischung, die den Bedarf deckt
export function bestes(w) { let b = null; const n = w.l.map((v) => Math.min(6, Math.ceil(w.braucht / v.q))), geh = (i, menge, geld, l) => { if (menge >= w.braucht) { if (!b || geld < b.preis) b = { preis: geld, l: [...l] }; return; } if (i >= w.l.length) return; for (let k = 0; k <= n[i]; k++) { l.push(k); geh(i + 1, menge + w.l[i].q * k, geld + (k ? preis(w.l[i], k) : 0), l); l.pop(); } }; geh(0, 0, 0, []); return b; }
export const im = (G, k) => G.wagen.filter((x) => x.k === k);
export const menge = (G, w) => im(G, w.k).reduce((a, x) => a + w.l[x.i].q, 0);
export function kosten(G, k) { let s = 0; for (const w of G.reihe) { if (k && w.k !== k) continue; w.l.forEach((v) => { const n = G.wagen.filter((x) => x.k === w.k && x.i === v.i).length; if (n) s += preis(v, n); }); } return s; }
export const hat = (G, w) => (G.id === 'kilo' ? im(G, w.k).length > 0 : menge(G, w) >= w.braucht);
export const alles = (G) => G.reihe.every((w) => hat(G, w));
export const zuviel = (G, w) => !!w.frisch && menge(G, w) > w.braucht * 1.3;
export const richtig = (G, w) => { if (G.id === 'kilo') { const l = im(G, w.k), b = je(guenstig(w), w.e); return l.length === 1 && je(w.l[l[0].i], w.e) <= b * 1.01; } return hat(G, w) && !zuviel(G, w) && kosten(G, w.k) <= bestes(w).preis * 1.02; };
export function punkte(G) { const passt = kosten(G) <= G.geld && !G.fehlte; const gut = G.reihe.filter((w) => richtig(G, w)).length; if (G.id === 'kilo') return [gut >= 3, gut >= 5, alles(G) && G.reihe.every((w) => im(G, w.k).length === 1)]; if (G.id === 'aktion') return [alles(G), gut >= 4, alles(G) && !G.reihe.some((w) => zuviel(G, w))]; return [alles(G), passt, G.schaetz !== undefined && Math.abs(G.schaetz - kosten(G)) <= 100]; }
// ---- Schrift auf dem Schild
const KO = typeof __LYCEE_SPRACHE__ === 'string' && __LYCEE_SPRACHE__ === 'en' ? '.' : ',';
export const euro = (c) => (c / 100).toFixed(2).replace('.', KO) + ' €';
export const inhalt = (v, e) => (e === 'g' ? (v.q >= 1000 && v.q % 1000 === 0 ? v.q / 1000 + ' kg' : v.q + ' g') : e === 'ml' ? (v.st ? v.st + ' × ' + v.q / v.st + ' ml' : v.q >= 1000 ? String(v.q / 1000).replace('.', KO) + ' l' : v.q + ' ml') : v.q + ' ' + 'Stück');
export const grund = (v, e) => (e === 'g' ? (v.kl ? ['100 g', v.p / v.q * 100] : ['1 kg', v.p / v.q * 1000]) : e === 'ml' ? ['1 l', v.p / v.q * 1000] : ['1 ' + 'Stück', v.p / v.q]);
