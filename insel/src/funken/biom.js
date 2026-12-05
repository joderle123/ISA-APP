// Funkenreich: Biom-Erzeuger für Felder und Lager der großen Welt (Etappe A). Fester Startwert je Karte, LPC-Gelände mit
// weichen Rändern, Stücke aus lpc/teile.js, Wahrzeichen als kleine Vorlagen, Ausgänge an den Kartenrändern, Dungeon-Tore,
// Lagerfeuer und 2–4 Geheimnisse. Das Ergebnis hat dieselbe Form wie die übrigen Karten (welt.js).
import { GEBIETE } from './daten.js';
import { zufall } from './zufall.js';
import { STUECKE } from './lpc/teile.js';
import { leereKarte, rauschen, flut, stueck, fackelPfahl } from './welt.js';

// Bodenart je Kachel (k.art) → LPC-Schicht mit weichen Rändern. 6 = Pflaster (volle Platten, harte Kante)
const C = { gras: 0, blumen: 1, waldboden: 2, erde: 3, sand: 4, teich: 5, pflaster: 6, schotter: 7, erdeDunkel: 8, feld: 9, grasFleck: 10 };
const SCHICHT = { 1: 'grasBlumen', 2: 'waldboden', 3: 'erde', 4: 'sand', 5: 'teich', 7: 'schotter', 8: 'erdeDunkel', 9: 'erdeRot', 10: 'gras' };
const REIHE = ['gras', 'waldboden', 'grasBlumen', 'erdeDunkel', 'schotter', 'erdeRot', 'sand', 'erde', 'teich'];
export function schichten(k, grund) {
  const B1 = k.b + 1, ecken = {};
  for (const code in SCHICHT) {
    const name = SCHICHT[code]; if (name === grund) continue;
    const e = new Uint8Array(B1 * (k.h + 1)); let da = false;
    for (let y = 0; y < k.h; y++) for (let x = 0; x < k.b; x++) if (k.art[y * k.b + x] === +code) { const j = y * B1 + x; e[j] = e[j + 1] = e[j + B1] = e[j + B1 + 1] = 1; da = true; }
    if (da) ecken[name] = e;
  }
  const platten = [];
  for (let i = 0; i < k.b * k.h; i++) if (k.art[i] === C.pflaster) platten.push({ x: i % k.b, y: (i / k.b) | 0, art: k.pflasterArt || 'pflaster' });
  k.lpc.grund = grund; k.lpc.reihe = REIHE; k.lpc.ecken = ecken; k.lpc.platten = platten;
}

// Biome: Schwellen der Rauschfelder (höher = seltener), Baumarten, Deko
const BIOM = {
  wiese: { grund: 'gras', baum: 0.69, baeume: ['laubbaum', 'laubbaum', 'baumKlein', 'tanne', 'kirschbaum'], wasser: 0.77, blumen: 0.64, wb: 0.86, busch: 0.28, fels: 0.012, deko: ['steinchen', 'pilze', 'steinchen2', 'fliegenpilz'] },
  bach: { grund: 'gras', baum: 0.7, baeume: ['laubbaum', 'baumKlein', 'tanne', 'laubbaum'], wasser: 9, fluss: true, blumen: 0.66, wb: 0.84, busch: 0.3, fels: 0.015, deko: ['steinchen', 'pilze', 'steinchen2'] },
  muehle: { grund: 'gras', baum: 0.74, baeume: ['laubbaum', 'kirschbaum', 'baumKlein'], wasser: 0.82, blumen: 0.68, wb: 0.9, busch: 0.22, fels: 0.02, deko: ['steinchen', 'steinchen2'] },
  wald: { grund: 'gras', baum: 0.6, baeume: ['tanne', 'laubbaum', 'tanneDunkel', 'baumKlein', 'tanne'], wasser: 0.8, blumen: 0.76, wb: 0.5, busch: 0.36, fels: 0.015, deko: ['pilze', 'fliegenpilz', 'steinchen'] },
  tiefwald: { grund: 'gras', baum: 0.55, baeume: ['tanneDunkel', 'tanne', 'tanneDunkel2', 'laubbaum', 'herbstbaum'], wasser: 0.84, blumen: 9, wb: 0.2, busch: 0.42, fels: 0.02, pilze: 0.02, deko: ['pilze', 'fliegenpilz', 'steinchen2'] },
  pilz: { grund: 'gras', baum: 0.62, baeume: ['laubbaum', 'tanne', 'herbstbaum', 'tanneDunkel'], wasser: 0.82, blumen: 0.74, wb: 0.42, busch: 0.3, fels: 0.01, pilze: 0.07, leuchtpilze: true, deko: ['pilze', 'fliegenpilz'] },
  spinnenhang: { grund: 'erdeDunkel', baum: 0.64, baeume: ['tanneDunkel', 'herbstbaum', 'stammDunkel', 'tanneDunkel2'], wasser: 9, blumen: 9, wb: 9, gras: 0.64, schotter: 0.6, busch: 0.12, fels: 0.045, netze: true, deko: ['steinchen2', 'steinchen', 'tropfstein'] },
  lager: { grund: 'gras', baum: 0.6, baeume: ['tanne', 'laubbaum', 'tanneDunkel'], wasser: 9, blumen: 0.72, wb: 0.45, busch: 0.3, fels: 0.01, deko: ['pilze', 'steinchen'] },
};
const SEITE = { N: [0, -1], S: [0, 1], O: [1, 0], W: [-1, 0] };
const LEUCHT = '120,255,210';

export function baueBiom(id) {
  const g = GEBIETE[id], B = BIOM[g.biom] || BIOM.wiese, R = zufall('biom:' + id);
  const b = g.b || 70, h = g.h || 50, k = leereKarte(id, b, h);
  k.art = new Uint8Array(b * h); k.lpc = { stuecke: [], bruecken: [], netze: [] }; k.geheim = []; k.biom = g.biom || 'wiese';
  const N1 = rauschen(R, b, h, 7), N2 = rauschen(R, b, h, 11), N3 = rauschen(R, b, h, 5), N4 = rauschen(R, b, h, 3);
  const baum = new Uint8Array(b * h), frei = new Uint8Array(b * h), bruecke = new Uint8Array(b * h);
  const lager = g.art === 'lager';
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const i = y * b + x; k.typ[i] = 1;
    const rand = x < 2 || y < 2 || x >= b - 2 || y >= h - 2;
    if (rand || (!lager && N1[i] > B.baum)) baum[i] = 1;
    else if (N2[i] > B.wasser) k.art[i] = C.teich;
    if (k.art[i] === C.teich) continue;
    if (N3[i] > B.blumen) k.art[i] = C.blumen; else if (N1[i] > B.wb) k.art[i] = C.waldboden;
    if (B.gras && N3[i] > B.gras) k.art[i] = C.grasFleck;
    if (B.schotter && N4[i] > B.schotter) k.art[i] = C.schotter;
  }
  if (lager) for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const i = y * b + x; if (x < 5 || y < 5 || x >= b - 5 || y >= h - 5) baum[i] = 1; }
  // Bach: ein Fluss von Norden nach Süden mit Sandufer
  if (B.fluss) {
    const x0 = b * 0.56;
    for (let y = 0; y < h; y++) {
      const cx = x0 + Math.sin(y * 0.16) * 5 + Math.sin(y * 0.05 + 1) * 3, w = 1.5 + Math.sin(y * 0.3) * 0.4;
      for (let x = Math.floor(cx - w - 2); x <= cx + w + 2; x++) {
        if (x < 0 || x >= b) continue; const i = y * b + x, d = Math.abs(x + 0.5 - cx);
        if (d <= w) { k.art[i] = C.teich; baum[i] = 0; } else if (d <= w + 1.3 && k.art[i] !== C.teich) { k.art[i] = C.sand; if (y >= 2 && y < h - 2) baum[i] = 0; }
      }
    }
  }
  // ---- Hilfen: freiräumen, Wege ----
  const oeffnen = (cx, cy, r, weg) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      if (x < 0 || y < 0 || x >= b || y >= h) continue;
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d > r) continue;
      const i = y * b + x; frei[i] = 1; baum[i] = 0;
      if (weg && d < r - 0.45) { if (k.art[i] === C.teich) bruecke[i] = 1; else k.art[i] = C.erde; k.typ[i] = 5; }
    }
  };
  const weg = (ax, ay, bx, by, r, still) => {
    let x = ax, y = ay; const s0 = R.next() * 10;
    for (let s = 0; s < 400; s++) {
      oeffnen(x, y, r, !still);
      const dx = bx - x, dy = by - y, d = Math.hypot(dx, dy); if (d < 0.8) break;
      x += dx / d * 0.5 + Math.sin(s * 0.11 + s0) * 0.28; y += dy / d * 0.5 + Math.cos(s * 0.09 + s0) * 0.28;
    }
  };
  const mitte = { x: (b / 2) | 0, y: (h / 2) | 0 };
  const belegt = [{ x: mitte.x, y: mitte.y, r: 5 }];
  const platz = (r, tiefe) => {   // freier Ort für Wahrzeichen und Geheimnisse
    for (let v = 0; v < 160; v++) {
      const x = R.int(7, b - 8) + 0.5, y = R.int(7, h - 8) + 0.5;
      if (tiefe && Math.hypot(x - mitte.x, y - mitte.y) < Math.min(b, h) * 0.3) continue;
      if (belegt.some((p) => Math.hypot(p.x - x, p.y - y) < p.r + r + 3)) continue;
      if (k.art[((y | 0) * b + (x | 0))] === C.teich) continue;
      belegt.push({ x, y, r }); return { x, y };
    }
    return null;
  };
  const feuer = (x, y) => { const tx = x | 0, ty = y | 0; k.objekte.push({ art: 'feuer', x: tx + 0.5, y: ty + 0.5 }); k.fest[ty * b + tx] = 1; k.typ[ty * b + tx] = 2; k.lichter.push({ x: tx + 0.5, y: ty + 0.5, r: 4, farbe: '255,150,60', flacker: 1 }); };

  // ---- Ausgänge an den Rändern ----
  const ziele = [];
  for (const t of g.tore) {
    if (!t.rand) continue;
    const [dx, dy] = SEITE[t.seite], Z = GEBIETE[t.nach];
    const tx = dx === 0 ? Math.max(8, Math.min(b - 9, mitte.x + R.int(-9, 9))) : dx > 0 ? b - 2 : 1;
    const ty = dy === 0 ? Math.max(7, Math.min(h - 8, mitte.y + R.int(-7, 7))) : dy > 0 ? h - 2 : 1;
    for (let s = -1; s < 5; s++) oeffnen(tx + 0.5 - dx * s, ty + 0.5 - dy * s, 1.75, true);
    weg(tx + 0.5 - dx * 4, ty + 0.5 - dy * 4, mitte.x + 0.5, mitte.y + 0.5, 1.25);
    const gx = dx ? (dx > 0 ? b - 0.75 : 0.75) : tx + 0.5, gy = dy ? (dy > 0 ? h - 0.75 : 0.75) : ty + 0.5;
    const ax = dx ? gx - dx * 2.9 : gx, ay = dy ? gy - dy * 2.9 : gy;
    const schild = { x: dx ? ax - dx * 0.4 : ax + 2.3, y: dy ? ay - dy * 0.2 : ay - 1.9 };
    const text = (Z ? Z.name : t.nach) + (Z && Array.isArray(Z.stufe) ? ' · Level ' + Z.stufe[0] + '–' + Z.stufe[1] : '');
    k.objekte.push({ art: 'tor', rand: true, seite: t.seite, x: gx, y: gy, bx: dx ? 0.75 : 1.7, by: dy ? 0.75 : 1.7, nach: t.nach, text, schild });
    k.objekte.push({ art: 'wegweiser', x: schild.x, y: schild.y + 0.9, seite: t.seite });
    k.ankunft[t.nach] = { x: ax, y: ay };
    belegt.push({ x: ax, y: ay, r: 4 }); ziele.push({ x: ax, y: ay });
  }
  // ---- Dungeon-Tore mit Vorlage ----
  for (const t of g.tore) {
    if (t.rand) continue;
    let p = null;
    for (let v = 0; v < 200 && !p; v++) {
      const a = R.next() * 6.283, r = Math.min(b, h) * (0.26 + R.next() * 0.12), x = Math.round(mitte.x + Math.cos(a) * r * 1.3) + 0.5, y = Math.round(mitte.y + Math.sin(a) * r) + 0.5;
      if (x < 8 || y < 8 || x > b - 9 || y > h - 9 || belegt.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 6)) continue;
      p = { x, y };
    }
    if (!p) p = { x: mitte.x + 8.5, y: mitte.y - 6.5 };
    belegt.push({ x: p.x, y: p.y, r: 4 });
    oeffnen(p.x, p.y + 0.5, 3.4, false); weg(p.x, p.y + 2, mitte.x + 0.5, mitte.y + 0.5, 1.2);
    const Z = GEBIETE[t.nach], text = t.text || Z.name;
    const tor = { art: 'tor', x: p.x, y: p.y - 0.3, bx: 0.75, by: 0.5, nach: t.nach, text, schild: { x: p.x, y: p.y - 2.3 } };
    if (t.vorlage === 'hoehle') {
      stueck(k, 'hoehlenMund', p.x - 1, p.y - 2); stueck(k, 'felsDunkel', p.x - 3, p.y - 2.2); stueck(k, 'felsDunkel', p.x + 1, p.y - 2.3);
      stueck(k, 'tropfstein', p.x - 2.2, p.y - 0.6); stueck(k, 'tropfsteinDunkel', p.x + 1.3, p.y - 0.5);
      for (let x = Math.floor(p.x - 3); x <= p.x + 3; x++) for (let y = Math.floor(p.y - 3); y < p.y - 1.5; y++) { const i = y * b + x; k.fest[i] = 1; k.typ[i] = 2; }
      tor.glanz = '255,190,120';
    } else {
      // Ruine oder Feenkreis mit Portal-Kachel
      for (let y = Math.floor(p.y - 1.5); y <= p.y + 1; y++) for (let x = Math.floor(p.x - 2); x <= p.x + 2; x++) if ((x + y) % 5 || t.vorlage !== 'ruinenTor') k.art[y * b + x] = t.vorlage === 'ruinenTor' ? C.pflaster : k.art[y * b + x];
      tor.bild = t.bild; tor.kachel = { x: Math.floor(p.x), y: Math.floor(p.y - 1) }; tor.y = p.y - 0.5; tor.glanz = t.vorlage === 'feenTor' ? '220,140,255' : '160,140,255';
      if (t.vorlage === 'ruinenTor') { stueck(k, 'efeuSaeule', p.x - 2.6, p.y - 3.4); stueck(k, 'efeuSaeule', p.x + 1.6, p.y - 3.4); stueck(k, 'steinchen2', p.x + 2.2, p.y + 0.2); }
      else for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; stueck(k, i % 2 ? 'fliegenpilz' : 'pilze', p.x - 0.5 + Math.cos(a) * 2.4, p.y - 0.8 + Math.sin(a) * 1.8); }
      k.lichter.push({ x: p.x, y: p.y - 0.6, r: 2.6, farbe: tor.glanz, flacker: 0.3 });
    }
    k.objekte.push(tor);
    k.ankunft[t.nach] = { x: p.x, y: p.y + 1.6 };
  }
  // ---- Mitte: Lichtung mit Lagerfeuer ----
  oeffnen(mitte.x + 0.5, mitte.y + 0.5, lager ? 7 : 4.6, false);
  if (!lager) { feuer(mitte.x, mitte.y); k.feuerPlatz = { x: mitte.x + 1.7, y: mitte.y + 0.6 }; stueck(k, 'holzstapel', mitte.x - 2.6, mitte.y + 0.6); }
  const ersterAus = ziele[0] || { x: mitte.x, y: mitte.y + 3 };
  k.start = { x: ersterAus.x, y: ersterAus.y };

  // ---- Wahrzeichen ----
  if (lager) lagerVorlage(k, R, mitte, oeffnen, weg, feuer, belegt);
  for (const w of g.wahrzeichen || []) wahrzeichen(w, k, R, platz, oeffnen, weg, feuer, mitte, bruecke);
  // ---- Geheimnisse (2–4) ----
  (g.geheimnisse || []).forEach((gh, n) => {
    const p = platz(gh.art === 'aussicht' ? 2.2 : 1.4, true); if (!p) return;
    const key = id + ':' + n;
    oeffnen(p.x, p.y, gh.art === 'truhe' ? 1.3 : 2.2, false);
    if (gh.art === 'truhe') {
      k.objekte.push({ art: 'truhe', x: p.x, y: p.y, offen: false, versteckt: true, geheim: key }); k.fest[(p.y | 0) * b + (p.x | 0)] = 1;
      stueck(k, 'busch', p.x - 2.3, p.y - 1.6); stueck(k, 'buschHell', p.x + 0.4, p.y - 1.9);
    } else if (gh.art === 'lore') { k.objekte.push({ art: 'lore', x: p.x, y: p.y, text: gh.text, geheim: key }); k.fest[(p.y | 0) * b + (p.x | 0)] = 1; k.lichter.push({ x: p.x, y: p.y - 0.6, r: 1.4, farbe: '140,220,255', flacker: 0.2 }); }
    else if (gh.art === 'aussicht') { k.objekte.push({ art: 'aussicht', x: p.x, y: p.y, geheim: key }); stueck(k, 'felsDunkel', p.x - 2.6, p.y - 1.2); stueck(k, 'steinchen2', p.x + 1, p.y - 0.4); }
    else if (gh.art === 'haendler') k.objekte.push({ art: 'npc', rolle: 'wanderhaendler', name: 'Wanderhändler Pip', bild: 'nGnom', x: p.x, y: p.y, geheim: key, selten: true });
    k.geheim.push({ key, art: gh.art, x: p.x, y: p.y });
    weg(p.x, p.y + 1, mitte.x + 0.5, mitte.y + 0.5, 0.75, gh.art === 'truhe');
  });

  // ---- Wasser, Brücken ----
  for (let i = 0; i < b * h; i++) {
    if (k.art[i] !== C.teich) continue;
    if (bruecke[i]) { k.fest[i] = 0; k.typ[i] = 5; frei[i] = 1; const x = i % b, y = (i / b) | 0; const quer = (x > 0 && k.art[i - 1] === C.teich) && (x < b - 1 && k.art[i + 1] === C.teich); k.lpc.bruecken.push({ x, y, quer }); }
    else { k.fest[i] = 1; k.typ[i] = 4; }
  }
  // ---- Bäume, Büsche, Felsen als Stücke ----
  const offen = (x, y) => x >= 0 && y >= 0 && x < b && y < h && !baum[y * b + x] && !k.fest[y * b + x];
  const randNah = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (offen(x + dx, y + dy)) return true; return false; };
  const hs = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const i = y * b + x; if (!baum[i]) continue;
    k.fest[i] = 1; k.typ[i] = 3;
    const rand = randNah(x, y), z = hs(x, y);
    if (!rand && (x * 2 + y * 3) % 4 !== 0) continue;
    if (rand && (x + y) % 2 === 1 && z < 0.55) continue;
    const art = B.baeume[Math.floor(z * B.baeume.length) % B.baeume.length], st = STUECKE[art] || STUECKE.laubbaum, [fx, fy] = st.fuss;
    k.lpc.stuecke.push({ name: STUECKE[art] ? art : 'laubbaum', x: x - fx + (hs(y, x) - 0.5) * 0.5, y: y - fy, w: st.a[3], h: st.a[4], fy: y + 1 });
  }
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < b - 3; x++) {
    const i = y * b + x; if (k.fest[i] || frei[i] || k.typ[i] === 5) continue;
    if (Math.hypot(x - mitte.x, y - mitte.y) < 6) continue;
    const z = hs(x * 3, y * 7);
    if (!lager && N1[i] > B.baum - 0.07 && z < B.busch) { k.lpc.stuecke.push({ name: z < B.busch / 2 ? 'busch' : 'buschHell', x: x - 1, y: y - 1.2, w: 3, h: 3, fy: y + 1 }); k.fest[i] = 1; k.typ[i] = 3; }
    else if (z > 1 - B.fels) { k.lpc.stuecke.push({ name: B.grund === 'erdeDunkel' && z > 1 - B.fels / 2 ? 'tropfsteinDunkel' : 'felsDunkel', x: x - 0.5, y: y - 0.6, w: 2, h: 2, fy: y + 1 }); k.fest[i] = 1; k.typ[i] = 3; }
    else if (B.pilze && z < B.pilze + 0.3 && z > 0.3) { k.lpc.stuecke.push({ name: z < 0.3 + B.pilze / 2 ? 'fliegenpilz' : 'pilze', x, y, w: 1, h: 1, fy: y + 0.2, flach: true }); if (B.leuchtpilze && z < 0.3 + B.pilze / 3) k.lichter.push({ x: x + 0.5, y: y + 0.5, r: 1.3, farbe: LEUCHT, flacker: 0.15, pilz: true }); }
  }
  for (let s = 0; s < b * h / 60; s++) {
    const x = R.int(2, b - 3), y = R.int(2, h - 3), i = y * b + x;
    if (k.fest[i] || k.art[i] === C.erde || k.art[i] === C.teich) continue;
    k.lpc.stuecke.push({ name: R.wahl(B.deko), x, y, w: 1, h: 1, fy: y + 0.1, flach: true });
  }
  if (B.fluss) for (let s = 0; s < 40; s++) { const x = R.int(2, b - 3), y = R.int(2, h - 3), i = y * b + x; if (k.art[i] === C.sand && !k.fest[i]) k.lpc.stuecke.push({ name: 'rohrkolben', x, y: y - 1, w: 1, h: 2, fy: y + 0.8 }); }
  if (B.netze) for (let s = 0; s < 18; s++) { const x = R.int(4, b - 5), y = R.int(4, h - 5); if (!k.fest[y * b + x] && k.typ[y * b + x] !== 5) k.lpc.netze.push({ x: x + 0.5, y: y + 0.5, r: 0.8 + R.next() * 0.9 }); }
  // ---- unerreichbare Flecken zuwachsen lassen ----
  const erreicht = flut(k, mitte.x, mitte.y + (lager ? 3 : 2));
  for (let i = 0; i < b * h; i++) if (!k.fest[i] && !erreicht[i]) { k.fest[i] = 1; k.typ[i] = 3; const x = i % b, y = (i / b) | 0; if ((x + y * 3) % 5 === 0) k.lpc.stuecke.push({ name: 'busch', x: x - 1, y: y - 1.2, w: 3, h: 3, fy: y + 1 }); }
  // ---- Orte für Monster ----
  if (!lager) for (let s = 0; s < 1200 && k.spawns.length < 180; s++) {
    const x = R.int(3, b - 4), y = R.int(3, h - 4);
    if (k.fest[y * b + x]) continue;
    if (k.objekte.some((o) => (o.art === 'feuer' || o.art === 'tor' || o.art === 'npc') && Math.hypot(o.x - x, o.y - y) < 8)) continue;
    k.spawns.push({ x: x + 0.5, y: y + 0.5, tiefe: Math.min(1.2, Math.hypot(x - k.start.x, y - k.start.y) / Math.hypot(b, h) * 1.8) });
  }
  k.dunkel = g.dunkel || 0;
  schichten(k, B.grund);
  return k;
}

// ---------- Wahrzeichen (kleine Vorlagen) ----------
function wahrzeichen(w, k, R, platz, oeffnen, weg, feuer, mitte, bruecke) {
  const b = k.b;
  if (w === 'bruecke') {   // zweite Brücke über den Bach, weiter oben
    const y = Math.round(k.h * 0.22) + 0.5; weg(6, y, k.b - 7, y, 1.1); return;
  }
  const r = w === 'muehle' ? 4.5 : w === 'felder' ? 6 : w === 'ruine' ? 4 : 3.4;
  const p = platz(r, w !== 'felder'); if (!p) return;
  oeffnen(p.x, p.y, r, false); weg(p.x, p.y + r * 0.6, mitte.x + 0.5, mitte.y + 0.5, 1.05);
  const { x, y } = p;
  if (w === 'lager') {
    k.objekte.push({ art: 'zelt', x: x - 1.6, y: y - 0.6, farbe: R.wahl(['#b0553a', '#3a6fb0', '#6a8a3a']) }); k.fest[((y - 1) | 0) * b + ((x - 2) | 0)] = 1; k.fest[((y - 1) | 0) * b + ((x - 1) | 0)] = 1;
    feuer(x + 1, y); stueck(k, 'kisten', x + 1.6, y - 2.4); stueck(k, 'holzstapel', x - 3, y + 1);
  } else if (w === 'ruine') {
    for (let yy = Math.floor(y - 2.5); yy <= y + 2; yy++) for (let xx = Math.floor(x - 3); xx <= x + 3; xx++) if (R.next() < 0.72) k.art[yy * b + xx] = C.pflaster;
    stueck(k, 'efeuSaeule', x - 3, y - 4); stueck(k, 'efeuSaeule', x + 2.4, y - 4.2); stueck(k, 'efeuSaeule', x - 3.2, y + 0.2);
    stueck(k, 'steinchen2', x + 1.4, y + 0.6); stueck(k, 'felsDunkel', x + 2.4, y + 0.4); stueck(k, 'grabstein', x - 0.6, y - 2.2);
  } else if (w === 'schrein') {
    for (let yy = Math.floor(y - 1.5); yy <= y + 1; yy++) for (let xx = Math.floor(x - 1.5); xx <= x + 1.5; xx++) k.art[yy * b + xx] = C.pflaster;
    k.objekte.push({ art: 'schrein', x, y: y - 0.6 }); k.fest[((y - 1) | 0) * b + (x | 0)] = 1;
    stueck(k, 'kerze', x - 1.6, y - 1.2); stueck(k, 'kerze', x + 0.7, y - 1.2);
    k.lichter.push({ x, y: y - 1, r: 2.4, farbe: '255,230,160', flacker: 0.3 });
  } else if (w === 'muehle') {
    k.objekte.push({ art: 'windmuehle', x, y: y - 0.4 });
    for (let yy = Math.floor(y - 2); yy <= y - 0.5; yy++) for (let xx = Math.floor(x - 1.2); xx <= x + 1; xx++) { k.fest[yy * b + xx] = 1; k.typ[yy * b + xx] = 2; }
    stueck(k, 'heuballen', x + 1.8, y - 1.2); stueck(k, 'saecke', x - 3.4, y - 0.4); stueck(k, 'heuballen', x - 3.6, y - 3);
  } else if (w === 'felder') {
    for (let f = 0; f < 3; f++) {
      const fx = Math.floor(x - 5 + (f % 2) * 6), fy = Math.floor(y - 4 + Math.floor(f / 2) * 5);
      for (let yy = fy; yy < fy + 4; yy++) for (let xx = fx; xx < fx + 5; xx++) if (xx > 2 && yy > 2 && xx < b - 3 && yy < k.h - 3) k.art[yy * b + xx] = C.feld;
      for (let xx = fx; xx < fx + 5; xx += 1) for (let yy = fy; yy < fy + 4; yy += 2) stueck(k, f === 2 ? 'kohl' : yy === fy ? 'maisJung' : 'mais', xx, yy - (f === 2 ? 0 : 1), true);
    }
    stueck(k, 'seilzaun', x - 6, y + 4.6, true); stueck(k, 'heuballen', x + 4.4, y + 2.4);
  } else if (w === 'feenring') {
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; stueck(k, i % 3 ? 'pilze' : 'fliegenpilz', x - 0.5 + Math.cos(a) * 2.5, y - 0.5 + Math.sin(a) * 1.9); }
    k.lichter.push({ x, y, r: 3, farbe: '200,150,255', flacker: 0.4 }); k.objekte.push({ art: 'feenlicht', x, y });
  } else if (w === 'netzbaum') {
    stueck(k, 'stammDunkel', x - 3, y - 2); stueck(k, 'stammDunkel', x + 1.2, y - 2.2);
    k.lpc.netze.push({ x, y: y - 0.8, r: 2.4, gross: true }); k.lpc.netze.push({ x: x - 2.4, y: y + 1.2, r: 1.1 });
    k.objekte.push({ art: 'kokon', x: x + 2.2, y: y + 0.9 }, { art: 'kokon', x: x - 1.2, y: y + 1.6 });
  }
}

// ---------- Waldlager Moosheim (sicherer Ort aus Vorlage) ----------
function lagerVorlage(k, R, m, oeffnen, weg, feuer, belegt) {
  const b = k.b, h = k.h, x0 = m.x - 15, x1 = m.x + 15, y0 = m.y - 11, y1 = m.y + 10;
  // Palisade (Zaun) mit Lücken zu den Ausgängen

  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (x !== x0 && x !== x1 && y !== y0 && y !== y1) continue;
    if (k.typ[y * b + x] === 5) continue;
    const i = y * b + x; k.fest[i] = 1; k.typ[i] = 7;
  }
  // Platz in der Mitte
  for (let y = m.y - 2; y <= m.y + 2; y++) for (let x = m.x - 3; x <= m.x + 3; x++) if (Math.hypot(x - m.x, (y - m.y) * 1.3) < 3.4) k.art[y * b + x] = 6;
  feuer(m.x, m.y); k.feuerPlatz = { x: m.x + 1.7, y: m.y + 0.8 };
  // Kapelle der Heilerin (Norden)
  const kx = m.x - 5, ky = y0 + 1;
  for (let x = kx; x < kx + 11; x++) { stueck(k, 'dachOben', x, ky); stueck(k, 'dachMitte', x, ky + 1, true); }
  stueck(k, 'wandStein', kx, ky + 2); stueck(k, 'tuerPrunk', kx + 4, ky + 2); stueck(k, 'wandStein', kx + 7, ky + 2);
  for (let y = ky; y < ky + 6; y++) for (let x = kx; x < kx + 11; x++) { k.fest[y * b + x] = 1; k.typ[y * b + x] = 2; }
  stueck(k, 'standfackel', kx + 3, ky + 5.6); stueck(k, 'standfackel', kx + 7, ky + 5.6);
  k.objekte.push({ art: 'npc', rolle: 'heilerin', bild: 'nElf', name: 'Heilerin Selma', x: kx + 5.5, y: ky + 7.4 });
  k.objekte.push({ art: 'banner', x: kx + 2, y: ky + 3.1, farbe: '#3d8a6a' }, { art: 'banner', x: kx + 9, y: ky + 3.1, farbe: '#3d8a6a' });
  // Händler mit Marktstand (Osten)
  stueck(k, 'marktstand', m.x + 7, m.y - 4); stueck(k, 'faesser', m.x + 10.5, m.y - 3); stueck(k, 'kisten', m.x + 5, m.y - 3.5); stueck(k, 'saecke', m.x + 10.5, m.y);
  k.objekte.push({ art: 'npc', rolle: 'lagerhaendler', bild: 'nHaendler', name: 'Händler Tamo', x: m.x + 8.5, y: m.y + 0.6 });
  // Zelte
  k.objekte.push({ art: 'zelt', x: m.x - 9, y: m.y + 1, farbe: '#3a6fb0' }, { art: 'zelt', x: m.x - 9, y: m.y + 6, farbe: '#b0553a' }, { art: 'zelt', x: m.x + 6, y: m.y + 6.5, farbe: '#6a8a3a' });
  for (const [zx, zy] of [[m.x - 9, m.y + 1], [m.x - 9, m.y + 6], [m.x + 6, m.y + 6.5]]) { k.fest[((zy - 1) | 0) * b + ((zx - 1) | 0)] = 1; k.fest[((zy - 1) | 0) * b + (zx | 0)] = 1; }
  // Reisestein
  k.objekte.push({ art: 'reisestein', x: m.x - 4.5, y: m.y - 2.6 }); k.fest[((m.y - 3) | 0) * b + ((m.x - 5) | 0)] = 1;
  k.lichter.push({ x: m.x - 4.5, y: m.y - 3, r: 2, farbe: '140,200,255', flacker: 0.2 });
  stueck(k, 'holzstapel', m.x + 2.5, m.y + 2.5); fackelPfahl(k, m.x - 3, m.y + 3); fackelPfahl(k, m.x + 4, m.y - 2.5);
  belegt.push({ x: m.x, y: m.y, r: 16 });
}
