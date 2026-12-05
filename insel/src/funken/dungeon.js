// Funkenreich: Dungeons mit Seele (Etappe A). Große Etagen (etwa dreimal so viel Fläche wie im Prototyp), Räume mit Vorlagen:
// Eingangshalle, Kreuzung, Schatzkammer mit Elite-Wache, gefluteter oder eingestürzter Raum, Brücke über eine Schlucht,
// Schrein mit Lore-Stein, Hinterhalt (Gitter schließen sich, bis alle besiegt sind), Hebel-Tor, Geheimraum hinter rissiger Wand,
// Zwischenboss vor dem Boss. Dazu Fackeln, Kristalle und Leuchtpilze, Knochen, verlassene Lager, kaputte Karren, Kobold-Kritzeleien.
// Jede Etage wird bei jedem Betreten neu erzeugt. Kacheltypen: 1 Boden, 2 Wand, 4 Wasser, 6 Lava, 8 Möbel, 9 Schlucht, 10 Gitter.
import { GEBIETE } from './daten.js';
import { leereKarte, rauschen, stueck } from './welt.js';
import { STUECKE } from './lpc/teile.js';
import { zufall, rnd } from './zufall.js';

const STIL = {
  hoehle: { boden: 'hoehle', flecken: [['schotter', 0.66], ['erdeDunkel', 0.3]], wand: 'fels', deko: ['tropfstein', 'tropfsteinHell', 'felsDunkel', 'kisten', 'faesser', 'fass'], licht: '255,170,80', pilz: '140,255,170', kritzel: true, lager: true },
  grotte: { boden: 'schotterDunkel', flecken: [['erdeDunkel', 0.62], ['schotter', 0.25]], wand: 'fels', farbe: 'rgba(40,10,70,0.28)', deko: ['tropfsteinDunkel', 'tropfstein', 'steinchen2', 'felsDunkel'], netze: true, licht: '200,140,255', pilz: '200,120,255', kristall: '190,140,255' },
  gruft: { boden: 'pflaster', flecken: [['schotter', 0.7]], wand: 'stein', deko: ['grabstein', 'kisten', 'fass'], licht: '255,190,120', kristall: '140,200,255' },
  spiegel: { boden: 'kopfstein', flecken: [], wand: 'stein', farbe: 'rgba(60,90,200,0.22)', deko: ['steinchen2', 'vase'], licht: '160,190,255', kristall: '170,210,255' },
  vulkan: { boden: 'schotterDunkel', flecken: [['erdeDunkel', 0.55]], wand: 'fels', farbe: 'rgba(140,30,0,0.3)', deko: ['tropfsteinDunkel', 'felsDunkel'], licht: '255,120,40', kristall: '255,140,60' },
};
export const DUNGEON_MASS = { b: 96, h: 76 };

export function baueDungeon2(id, etage, seed) {
  const g = GEBIETE[id], st = STIL[g.stil] || STIL.hoehle, R = zufall(seed == null ? (rnd.next() * 1e9) | 0 : seed);
  const b = DUNGEON_MASS.b, h = DUNGEON_MASS.h, k = leereKarte(id, b, h), letzte = etage >= g.etagen;
  k.art = new Uint8Array(b * h); k.lpc = { stuecke: [], bruecken: [], netze: [], extra: [] }; k.gitter = []; k.hebel = []; k.risse = []; k.hinterhalte = []; k.version = 0;
  const raeume = [];
  const passt = (r) => r.x > 2 && r.y > 3 && r.x + r.w < b - 3 && r.y + r.h < h - 3 && !raeume.some((o) => r.x < o.x + o.w + 4 && r.x + r.w + 4 > o.x && r.y < o.y + o.h + 4 && r.y + r.h + 4 > o.y);
  const raum = (w, hh, art) => { for (let s = 0; s < 300; s++) { const r = { w, h: hh, x: R.int(3, b - w - 4), y: R.int(4, h - hh - 4), art }; if (passt(r)) { raeume.push(r); return r; } } return null; };
  // Vorlagen zuerst (sie brauchen Platz), dann normale Räume
  const boss = letzte && g.boss ? raum(17, 13, 'boss') : null;
  const eingang = raum(13, 10, 'eingang');
  const vorlagen = ['kreuzung', 'schatz', 'wasser', 'schlucht', 'schrein', 'hinterhalt', 'hebel', 'lager'];
  for (const v of vorlagen) raum(v === 'kreuzung' ? 13 : v === 'schatz' ? 8 : v === 'schlucht' ? 12 : 11, v === 'kreuzung' ? 13 : v === 'schatz' ? 7 : v === 'schlucht' ? 11 : 9, v);
  if (letzte && g.boss) raum(11, 9, 'zwischenboss');
  for (let s = 0; s < 900 && raeume.length < 26; s++) raum(R.int(7, 13), R.int(6, 10), 'normal');
  const zentrum = (r) => ({ x: Math.floor(r.x + r.w / 2), y: Math.floor(r.y + r.h / 2) });
  const gm = new Uint8Array(b * h);   // Gang-Kacheln: dort keine Becken, Schluchten oder Möbel
  const graben = (x, y, gangK) => { if (x > 1 && y > 1 && x < b - 2 && y < h - 2) { const i = y * b + x; if (k.typ[i] !== 1) k.typ[i] = 1; if (gangK) gm[i] = 1; } };
  for (const r of raeume) {
    if (r.art === 'kreuzung') { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const dx = Math.abs(x - (r.x + r.w / 2 - 0.5)), dy = Math.abs(y - (r.y + r.h / 2 - 0.5)); if (dx < 2.5 || dy < 2.5 || Math.hypot(dx, dy) < 4.2) graben(x, y); } }
    else for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) graben(x, y);
  }
  const gang = (a, c) => {
    const p = zentrum(a), q = zentrum(c), quer = R.chance(0.5);
    const lx = (y, x0, x1) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) { graben(x, y, 1); graben(x, y + 1, 1); } };
    const ly = (x, y0, y1) => { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) { graben(x, y, 1); graben(x + 1, y, 1); } };
    if (quer) { lx(p.y, p.x, q.x); ly(q.x, p.y, q.y); } else { ly(p.x, p.y, q.y); lx(q.y, p.x, q.x); }
  };
  // Verbindungen: jeder Raum zum nächsten früheren; Schatzkammer und Boss nur einmal verbunden; ein paar Schleifen
  const reihe = raeume.slice().sort((a, c) => (a.art === 'eingang' ? -1 : c.art === 'eingang' ? 1 : 0));
  for (let i = 1; i < reihe.length; i++) {
    let best = 0, bd = 1e9; const c = zentrum(reihe[i]);
    for (let j = 0; j < i; j++) { if (reihe[j].art === 'schatz' || reihe[j].art === 'boss') continue; const o = zentrum(reihe[j]), d = Math.hypot(o.x - c.x, o.y - c.y); if (d < bd) { bd = d; best = j; } }
    gang(reihe[i], reihe[best]);
  }
  const normale = raeume.filter((r) => r.art === 'normal');
  for (let s = 0; s < 4 && normale.length > 2; s++) gang(R.wahl(normale), R.wahl(normale));
  // Wände um alles Begehbare
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const i = y * b + x; if (k.typ[i] === 1) continue;
    let nah = false;
    for (let dy = -1; dy <= 2 && !nah; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < b && ny < h && k.typ[ny * b + nx] === 1) { nah = true; break; } }
    k.fest[i] = 1; k.typ[i] = nah ? 2 : 0;
  }
  // Start (Eingangshalle) und Ziel (Treppe oder Boss): Ziel = weitester Raum
  const start = eingang || raeume[0];
  let ziel = boss; if (!ziel) { let weit = -1; for (const r of raeume) { if (r === start || (r.art !== 'normal' && r.art !== 'kreuzung')) continue; const a = zentrum(r), c = zentrum(start), d = Math.hypot(a.x - c.x, a.y - c.y); if (d > weit) { weit = d; ziel = r; } } }
  const sz = zentrum(start), zz = zentrum(ziel);
  k.start = { x: sz.x + 0.5, y: sz.y + 2 };
  k.objekte.push({ art: 'treppe', ziel: 'raus', bild: 'leiter', x: sz.x + 0.5, y: start.y + 1.4 });
  if (!letzte) k.objekte.push({ art: 'treppe', ziel: 'ab', bild: 'stufen', x: zz.x + 0.5, y: zz.y + 0.5 });
  k.ziel = { x: zz.x + 0.5, y: zz.y + 0.5 }; k.bossRaum = boss;
  const frei = (x, y) => k.typ[y * b + x] === 1 && !k.fest[y * b + x] && !gm[y * b + x];
  const setzeFest = (x, y, typ) => { const i = y * b + x; k.fest[i] = 1; if (typ) k.typ[i] = typ; };
  const licht = (x, y, r, farbe, fl) => k.lichter.push({ x, y, r, farbe, flacker: fl == null ? 1 : fl });
  // Lagerfeuer in der Eingangshalle, Banner, Fackeln
  const fx = start.x + 2, fy = start.y + start.h - 3;
  k.objekte.push({ art: 'feuer', x: fx + 0.5, y: fy + 0.5 }); setzeFest(fx, fy); licht(fx + 0.5, fy + 0.5, 4.5, '255,150,60');
  k.feuerPlatz = { x: fx + 1.6, y: fy + 0.6 };
  stueck(k, 'kisten', start.x + start.w - 3, start.y + 1); stueck(k, 'fass', start.x + start.w - 1.2, start.y + 1.3);
  // Fackeln an Wandgesichtern über Räumen
  for (const r of raeume) for (let s = 0; s < (r.w > 10 ? 3 : 2); s++) {
    const x = R.int(r.x + 1, r.x + r.w - 2), y = r.y - 1, i = y * b + x;
    if (k.typ[i] === 2 && k.typ[i + b] === 1 && !k.lpc.stuecke.some((q) => Math.abs(q.x - x) < 2 && Math.abs(q.y - y) < 1.5)) { stueck(k, 'wandfackel', x, y - 0.75); licht(x + 0.5, y + 0.6, 3.8, st.licht); }
  }
  // Vorlagen ausstatten
  const R2 = (r) => ({ x: R.int(r.x + 1, r.x + r.w - 2), y: R.int(r.y + 1, r.y + r.h - 2) });
  for (const r of raeume) {
    const c = zentrum(r);
    if (r.art === 'schatz') {
      for (const dx of [-2, 2]) { const x = c.x + dx, y = r.y + 1; k.objekte.push({ art: 'truhe', x: x + 0.5, y: y + 0.5, offen: false, gross: dx > 0 }); setzeFest(x, y); }
      k.objekte.push({ art: 'kristallLicht', x: c.x + 0.5, y: r.y + 1.2, farbe: '255,210,110' }); licht(c.x + 0.5, r.y + 1.5, 3.5, '255,210,110', 0.3);
      r.wache = { x: c.x + 0.5, y: c.y + 1.5 };
    } else if (r.art === 'wasser') {
      const n = rauschen(R, r.w, r.h, 2.5);
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { if (Math.abs(x - c.x) < 1.2 || Math.abs(y - c.y) < 1.2 || gm[y * b + x] || x === r.x || x === r.x + r.w - 1 || y === r.y || y === r.y + r.h - 1) continue; if (n[(y - r.y) * r.w + x - r.x] > 0.48) { const i = y * b + x; k.fest[i] = 1; k.typ[i] = g.lava ? 6 : 4; if (g.lava) licht(x + 0.5, y + 0.5, 2, '255,90,20', 0.4); } }
      if (!g.lava) for (let s = 0; s < 4; s++) { const p = R2(r); if (frei(p.x, p.y)) { stueck(k, 'felsDunkel', p.x - 0.5, p.y - 0.6); setzeFest(p.x, p.y, 8); } }
    } else if (r.art === 'schlucht') {
      const y0 = c.y - 1, bx0 = c.x;
      for (let x = r.x + 1; x < r.x + r.w - 1; x++) for (let y = y0; y <= y0 + 1; y++) { const i = y * b + x; if (x === bx0 || x === bx0 + 1) { k.lpc.bruecken.push({ x, y, quer: true }); continue; } if (gm[i]) continue; k.fest[i] = 1; k.typ[i] = 9; }
      licht(bx0 + 1, y0 + 1, 3, st.licht, 0.5);
    } else if (r.art === 'schrein') {
      k.objekte.push({ art: 'lore', x: c.x + 0.5, y: c.y - 0.5, text: LORE[g.stil] || LORE.hoehle }); setzeFest(c.x, c.y - 1);
      for (const [dx, dy] of [[-2, -1], [2, -1], [-2, 1], [2, 1]]) stueck(k, 'kerze', c.x + dx, c.y + dy - 0.5);
      licht(c.x + 0.5, c.y, 3.4, '160,220,255', 0.2);
    } else if (r.art === 'hinterhalt') {
      k.hinterhalte.push({ x0: r.x, y0: r.y, x1: r.x + r.w, y1: r.y + r.h, zustand: 'wartet', gitter: eingangsGitter(k, r), wellen: 2 });
      for (let s = 0; s < 3; s++) { const p = R2(r); k.lpc.extra.push({ art: 'knochen', x: p.x, y: p.y }); }
    } else if (r.art === 'hebel') {
      // Hebel öffnet das Gitter zum Zielraum
      const gitter = eingangsGitter(k, ziel); const p = { x: r.x + 1, y: r.y + 1 };
      k.hebel.push({ x: p.x + 0.5, y: p.y + 0.5, gitter, an: false }); setzeFest(p.x, p.y, 8);
      k.objekte.push({ art: 'hebel', x: p.x + 0.5, y: p.y + 0.5, nr: k.hebel.length - 1 });
    } else if (r.art === 'lager' && st.lager) {
      k.objekte.push({ art: 'zelt', x: c.x - 1, y: c.y - 0.5, farbe: '#7a5a3a' }); setzeFest(c.x - 2, c.y - 1); setzeFest(c.x - 1, c.y - 1);
      k.lpc.extra.push({ art: 'asche', x: c.x + 1.5, y: c.y + 1 }); stueck(k, 'kisten', c.x + 2, c.y - 2); k.objekte.push({ art: 'karren', x: c.x - 3, y: c.y + 2.5 }); setzeFest(c.x - 4, c.y + 2); setzeFest(c.x - 3, c.y + 2);
    } else if (r.art === 'zwischenboss') { r.wache = { x: c.x + 0.5, y: c.y + 0.5, zwischen: true }; k.objekte.push({ art: 'truhe', x: c.x + 0.5, y: r.y + 1.5, offen: false, gross: true }); setzeFest(c.x, r.y + 1); }
  }
  // Geheimraum hinter einer rissigen Wand: kleiner Raum neben einem normalen Raum
  for (const r of normale) {
    const gy = r.y + 1, gx = r.x + r.w, w = 5, hh = 4;
    let ok = gx + w < b - 3 && gy + hh < h - 3;
    for (let y = gy - 1; y <= gy + hh && ok; y++) for (let x = gx + 1; x <= gx + w; x++) if (k.typ[y * b + x] !== 0) { ok = false; break; }
    if (!ok) continue;
    for (let y = gy; y < gy + hh; y++) for (let x = gx + 1; x < gx + w; x++) { const i = y * b + x; k.typ[i] = 1; k.fest[i] = 0; }
    for (let y = gy - 1; y <= gy + hh; y++) for (let x = gx; x <= gx + w; x++) { const i = y * b + x; if (k.typ[i] === 0) { k.typ[i] = 2; k.fest[i] = 1; } }
    const rx = gx, ry = gy + 1; k.risse.push({ x: rx, y: ry, leben: 3 }); k.typ[ry * b + rx] = 2; k.fest[ry * b + rx] = 1;
    k.objekte.push({ art: 'riss', x: rx + 0.5, y: ry + 0.5, nr: k.risse.length - 1 });
    k.objekte.push({ art: 'truhe', x: gx + 3.5, y: gy + 1.5, offen: false, gross: true, geheimRaum: true }); setzeFest(gx + 3, gy + 1);
    k.objekte.push({ art: 'kristallLicht', x: gx + 2, y: gy + 0.8, farbe: '255,220,140' }); licht(gx + 2.5, gy + 1.5, 2.6, '255,220,140', 0.3);
    break;
  }
  // Ausstattung, Erzählung, Licht: Deko an Wänden, Knochen, Kristalle, Leuchtpilze, Kritzeleien
  for (const r of raeume) {
    if (r === start || r.art === 'schlucht' || r.art === 'schatz') continue;
    for (let s = 0; s < (r.art === 'boss' ? 4 : R.int(1, 3)); s++) {
      const am = R.chance(0.5), x = am ? (R.chance(0.5) ? r.x : r.x + r.w - 1) : R.int(r.x + 1, r.x + r.w - 2), y = am ? R.int(r.y + 1, r.y + r.h - 2) : r.y;
      if (!frei(x, y) || Math.abs(x - zz.x) + Math.abs(y - zz.y) < 3 || (r.art === 'boss' && Math.hypot(x - zz.x, y - zz.y) < 5)) continue;
      const n = R.wahl(st.deko), S2 = STUECKE[n]; if (!S2) continue;
      stueck(k, n, x - (S2.a[3] - 1) / 2, y - S2.a[4] + 1); setzeFest(x, y, 8);
    }
    if (R.chance(0.45)) { const p = R2(r); if (frei(p.x, p.y)) k.lpc.extra.push({ art: 'knochen', x: p.x, y: p.y }); }
    if (st.kristall && R.chance(0.35)) { const p = R2(r); if (frei(p.x, p.y)) { k.objekte.push({ art: 'kristallLicht', x: p.x + 0.5, y: p.y + 0.5, farbe: st.kristall }); setzeFest(p.x, p.y, 8); licht(p.x + 0.5, p.y, 2.4, st.kristall, 0.25); } }
    if (st.pilz && R.chance(0.4)) for (let s = 0; s < 3; s++) { const p = R2(r); if (frei(p.x, p.y)) { k.lpc.stuecke.push({ name: R.chance(0.5) ? 'pilze' : 'fliegenpilz', x: p.x, y: p.y, w: 1, h: 1, fy: p.y + 0.2, flach: true }); if (s === 0) licht(p.x + 0.5, p.y + 0.5, 1.5, st.pilz, 0.15); } }
    if (st.kritzel && R.chance(0.3)) { const x = R.int(r.x + 1, r.x + r.w - 3); if (k.typ[(r.y - 1) * b + x] === 2) k.lpc.extra.push({ art: 'kritzel', x, y: r.y - 1, n: R.int(0, 3) }); }
  }
  // Monster-Orte (nicht im Start, Boss, Hinterhalt, Schatz)
  for (const r of raeume) {
    if (r === start || r.art === 'boss' || r.art === 'hinterhalt' || r.art === 'schatz' || r.art === 'zwischenboss') continue;
    const n = Math.max(1, Math.round(r.w * r.h / 24));
    for (let s = 0; s < n; s++) { const p = R2(r); if (frei(p.x, p.y)) k.spawns.push({ x: p.x + 0.5, y: p.y + 0.5, tiefe: Math.hypot(p.x - sz.x, p.y - sz.y) / Math.hypot(b, h) * 2 }); }
  }
  k.wachen = raeume.filter((r) => r.wache).map((r) => r.wache);
  if (boss) k.bossPlatz = { x: zz.x + 0.5, y: zz.y + 0.5 };
  k.raeume = raeume; k.etage = etage; k.dunkel = g.dunkel || 0.6;
  // LPC-Gelände: voller Boden, Flecken, Wasser, Lava, Wände
  const nz = rauschen(R, b, h, 4), B1 = b + 1, ecken = {};
  const flaeche = (name, test) => { const e = ecken[name] || (ecken[name] = new Uint8Array(B1 * (h + 1))); for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (test(y * b + x)) { const j = y * B1 + x; e[j] = e[j + 1] = e[j + B1] = e[j + B1 + 1] = 1; } };
  st.flecken.forEach(([name, grenze], f) => flaeche(name, (i) => k.typ[i] === 1 && (f ? 1 - nz[i] : nz[i]) > grenze));
  flaeche('teich', (i) => k.typ[i] === 4); flaeche('lava', (i) => k.typ[i] === 6);
  const stuecke = k.lpc.stuecke, bruecken = k.lpc.bruecken, extra = k.lpc.extra;
  k.lpc = { vollBoden: st.boden, reihe: ['erdeDunkel', 'schotter', 'teich', 'lava'], ecken, platten: [], stuecke, bruecken, extra, wand: st.wand, wandFarbe: st.farbe || null, netze: [] };
  if (st.netze) for (const r of raeume) { k.lpc.netze.push({ x: r.x + 0.6, y: r.y + 0.5, r: 1.2, ecke: 1 }); if (R.chance(0.6)) k.lpc.netze.push({ x: r.x + r.w - 0.6, y: r.y + 0.5, r: 1, ecke: 2 }); }
  return k;
}
// Gitter an den Eingängen eines Raums (Bodenkacheln direkt außerhalb des Raumrands); zu Beginn offen
function eingangsGitter(k, r) {
  const b = k.b, liste = [];
  const pruef = (x, y) => { const i = y * b + x; if (k.typ[i] === 1) liste.push({ x, y }); };
  for (let x = r.x; x < r.x + r.w; x++) { pruef(x, r.y - 1); pruef(x, r.y + r.h); }
  for (let y = r.y; y < r.y + r.h; y++) { pruef(r.x - 1, y); pruef(r.x + r.w, y); }
  for (const p of liste) k.gitter.push(p);
  return liste;
}
// Gitter schließen/öffnen (Kollision); die Grafik zeichnet zeichnen.js
export function gitterSetzen(k, liste, zu) { for (const p of liste) { const i = p.y * k.b + p.x; k.fest[i] = zu ? 1 : 0; k.typ[i] = zu ? 10 : 1; p.zu = zu; } }
const LORE = {
  hoehle: 'Die Kobolde graben nach Funkenerz. Grumm, ihr Anführer, wurde immer größer, je mehr Erz er aß.',
  gruft: 'Morvan wollte das Licht der Funken für sich allein. Jetzt friert er in der Dunkelheit.',
  spiegel: 'Hier hörst du, was andere über dich flüstern. Aber nicht alles, was man flüstert, ist wahr.',
  grotte: 'Vexa webt seit hundert Jahren. Ihre Fäden reichen bis in den Wald.',
  vulkan: 'Ashkar schläft auf einem Bett aus Glut. Wer ihn weckt, sollte schnell sein.',
};
