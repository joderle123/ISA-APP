// Annexe Junglinster – Raumdeko: Fensterrahmen für jedes Fenster und mehr Leben in den stilleren Räumen
// (Sekretariat, SePAS, Lehrerzimmer, WC, Neubau-Flur). Nur Kästen und vorhandene Modelle, nichts versperrt den Weg.
import * as THREE from 'three';
import { tasse, sitzsack } from './moebelform.js';
import { bau } from './pflanzen.js';
import { neubauFlur, wcSpiegelwand, lehrerzimmer, musikraum, informatik, aulaWaende } from './fachraeume.js';

export function baueRaumdeko({ B, P, C, DECKE, stuhl }) {
  const { box } = B, hex = (h) => new THREE.Color(h), I = { art: 'innen' };
  const RAHMEN = hex('#f0ebe0'), BANK = hex('#e6dfd0'), DUNKEL = hex('#3a4354');

  // ---------- Rahmen und Sprossen: aus jeder Glasscheibe im Erdgeschoss abgeleitet ----------
  for (const k of B.alle.filter((q) => q.art === 'glas')) {
    const lx = k.x1 - k.x0, lz = k.z1 - k.z0, h = k.y1 - k.y0, quer = lx > lz, l = quer ? lx : lz, d = quer ? lz : lx;
    if (h < 0.9 || l < 1.2 || d > 0.12 || k.z0 > 40 || k.y0 > 5.5) continue;                       // Obergeschoss, Haltestelle, Theken: nein
    if (k.x0 > 8 && k.x1 < 30 && k.z0 > -13.6 && k.z1 < -4 && h < 0.5) continue;
    const m = quer ? (k.z0 + k.z1) / 2 : (k.x0 + k.x1) / 2, a0 = quer ? k.x0 : k.z0, a1 = quer ? k.x1 : k.z1, modern = k.x0 > 30, f = modern ? DUNKEL : RAHMEN, t = 0.075, b = 0.055;
    const teil = (u0, u1, y0, y1, dd = t) => (quer ? box(u0, u1, y0, y1, m - dd, m + dd, f, I) : box(m - dd, m + dd, y0, y1, u0, u1, f, I));
    teil(a0, a0 + b, k.y0, k.y1); teil(a1 - b, a1, k.y0, k.y1); teil(a0 + b, a1 - b, k.y1 - b, k.y1); teil(a0 + b, a1 - b, k.y0, k.y0 + b);
    const n = Math.max(1, Math.round(l / 1.15)); for (let i = 1; i < n; i++) { const u = a0 + l * i / n; teil(u - 0.022, u + 0.022, k.y0 + b, k.y1 - b, t * 0.8); }
    if (h > 1.4) teil(a0 + b, a1 - b, k.y0 + h * 0.68, k.y0 + h * 0.68 + 0.04, t * 0.7);
    if (k.y0 > 0.6 && k.y0 < 1.6) { if (quer) box(a0 - 0.06, a1 + 0.06, k.y0 - 0.05, k.y0, m - 0.26, m + 0.26, BANK, I); else box(m - 0.26, m + 0.26, k.y0 - 0.05, k.y0, a0 - 0.06, a1 + 0.06, BANK, I); }
  }

  const bild = (x, z, dreh, w, h, y, farben) => {   // gerahmtes Bild an der Wand: dreh 'n' | 's' (Wand entlang x) oder 'w' | 'o' (Wand entlang z)
    const q = dreh === 'n' || dreh === 's', s = dreh === 'n' || dreh === 'w' ? 1 : -1;
    const b = (u0, u1, y0, y1, d0, d1, f) => (q ? box(x + u0, x + u1, y0, y1, Math.min(z + s * d0, z + s * d1), Math.max(z + s * d0, z + s * d1), f, I) : box(Math.min(x + s * d0, x + s * d1), Math.max(x + s * d0, x + s * d1), y0, y1, z + u0, z + u1, f, I));
    b(-w / 2, w / 2, y - h / 2, y + h / 2, 0, 0.03, hex('#6b4a32')); b(-w / 2 + 0.05, w / 2 - 0.05, y - h / 2 + 0.05, y + h / 2 - 0.05, 0.03, 0.036, hex('#f7f1e4'));
    const n = farben.length; farben.forEach((f, i) => { const hh = (h - 0.24) * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.1 + x))), bb = (w - 0.24) / n; b(-w / 2 + 0.12 + i * bb, -w / 2 + 0.12 + (i + 0.86) * bb, y - h / 2 + 0.12, y - h / 2 + 0.12 + hh, 0.036, 0.042, hex(f)); });
  };
  const ordner = (x, z, l, y, laengsX = false) => { const F = ['#a8443a', '#3b638f', '#d3ae5c', '#5a8a68', '#6d5c86', '#33415a']; for (let i = 0; i < Math.floor(l / 0.09); i++) { const u = i * 0.09, h = 0.3 + (i * 7 % 3) * 0.012; if ((i * 5) % 11 === 3) continue; if (laengsX) box(x + u, x + u + 0.075, y, y + h, z, z + 0.26, hex(F[(i * 5) % 6]), I); else box(x, x + 0.26, y, y + h, z + u, z + u + 0.075, hex(F[(i * 5) % 6]), I); } };
  const regalWest = (x, z0, z1, hoch = 2.0) => {   // Regal an einer Westwand (offen nach Osten)
    box(x, x + 0.04, 0.1, hoch, z0, z1, C.holz, I); for (const z of [z0, z1 - 0.04]) box(x, x + 0.34, 0.1, hoch, z, z + 0.04, C.holz, I);
    for (let y = 0.12; y < hoch + 0.01; y += (hoch - 0.14) / 5) box(x, x + 0.34, y, y + 0.035, z0, z1, C.holz, I);
    for (let i = 0; i < 4; i++) ordner(x + 0.05, z0 + 0.08 + (i % 2) * 0.12, z1 - z0 - 0.34, 0.16 + i * (hoch - 0.14) / 5);
    B.kasten.push({ x0: x, x1: x + 0.36, z0, z1, y0: 0, y1: hoch });
  };

  const teppich = (x0, x1, z0, z1, f, rand, h = 0.112) => { box(x0, x1, 0.1, h, z0, z1, hex(rand), I); box(x0 + 0.12, x1 - 0.12, h, h + 0.004, z0 + 0.12, z1 - 0.12, hex(f), I); box(x0 + 0.24, x1 - 0.24, h + 0.004, h + 0.007, z0 + 0.24, z1 - 0.24, hex(rand), I); box(x0 + 0.3, x1 - 0.3, h + 0.007, h + 0.01, z0 + 0.3, z1 - 0.3, hex(f), I); };

  // ---------- Sekretariat: Aktenwand, zweiter Arbeitsplatz, Pinnwand, Kopierer, Teppich ----------
  regalWest(-29.8, -13.4, -10.4); P('mk/sideTableDrawers', -29.4, -3.6, Math.PI / 2, { h: 0.8, fest: true });
  teppich(-22.8, -19.2, -9.2, -6.2, '#6f7f9c', '#d9cdb6'); P('mk/plantSmall1', -29.4, -3.6, 0, { h: 0.3, y: 0.8 });
  box(-27.6, -26.7, 0.1, 1.02, -2.9, -2.24, hex('#d9dde2'), { art: 'innen', stoss: true }); box(-27.62, -26.68, 1.02, 1.12, -2.92, -2.22, hex('#4a5563'), I); box(-27.5, -27.2, 1.12, 1.14, -2.7, -2.5, hex('#2fb8a8'), I); box(-26.7, -26.4, 0.62, 0.66, -2.8, -2.35, hex('#eef1f4'), I);
  for (const [y, z] of [[0.18, -6.95], [0.6, -6.8], [1.02, -6.95], [1.42, -6.7]]) ordner(-29.62, z, 1.0, y + 0.06);
  bild(-20, -2.18, 's', 0.9, 0.7, 1.75, ['#2f6db0', '#e9b949', '#2fb8a8', '#d9693f']); bild(-29.8, -8.6, 'w', 1.2, 0.8, 1.75, ['#5a8a68', '#d3ae5c', '#3b638f', '#a8443a', '#6d5c86']);
  box(-19.4, -17.0, 0.72, 0.77, -3.1, -2.3, C.tischPlatte, { art: 'innen' }); for (const x of [-19.3, -17.1]) box(x - 0.03, x + 0.03, 0.1, 0.72, -3.05, -2.35, C.metall, I); B.kasten.push({ x0: -19.4, x1: -17.0, z0: -3.1, z1: -2.3, y0: 0, y1: 0.8 });
  P('mk/computerScreen', -18.4, -2.6, Math.PI, { h: 0.42, y: 0.77 }); P('mk/computerKeyboard', -18.4, -2.95, Math.PI, { s: 0.42, y: 0.77 }); P('mk/chairDesk', -18.4, -3.7, 0, { h: 1.0 }); P('mk/trashcan', -16.6, -4.2, 0, { h: 0.42 });

  // Theke mit Holzlamellen, Fußleiste und Taschenablage · Warteecke · runder Tisch für Elterngespräche
  for (const [z0, z1] of [[-11.225, -11.2], [-10.6, -10.575]]) { for (let x = -24.94; x < -17.05; x += 0.16) box(x, x + 0.09, 0.16, 1.0, z0, z1, hex(Math.round((x + 25) / 0.16) % 3 ? '#a8703c' : '#b67d47'), I); box(-25, -17, 0.1, 0.16, z0 - 0.004, z1 + 0.004, C.metallDunkel, I); }
  box(-24.9, -17.1, 0.72, 0.755, -11.42, -11.22, C.thekeOben, I);
  teppich(-28.4, -25.4, -13.6, -11.2, '#c98f4e', '#f0dfc0'); P('eigen/sofaRot', -26.9, -13.2, 0, { fest: true }); P('eigen/couchtisch', -26.9, -11.9, 0, {}); P('mk/plantSmall3', -26.6, -11.9, 0.6, { h: 0.26, y: 0.45 }); P('mk/pottedPlant', -25.1, -13.4, 1.2, { h: 1.25, fest: 0.2 });
  for (let i = 0; i < 3; i++) box(-27.35 + i * 0.05, -27.05 + i * 0.05, 0.45 + i * 0.012, 0.46 + i * 0.012, -12.08 + i * 0.03, -11.68 + i * 0.03, hex(['#3f8f86', '#f4efe2', '#d9693f'][i]), I);   // Broschüren
  teppich(-27.7, -24.5, -7.8, -4.8, '#5a8a84', '#e6dcc4');
  { const t = bau(); t.dreh([[0, 0.72, C.holzHell], [0.68, 0.72, C.holzHell], [0.72, 0.735, C.holzHell], [0.72, 0.755, C.holzHell], [0.7, 0.77, C.holzHell], [0, 0.77, C.holzHell]], 36, new THREE.Matrix4().makeTranslation(-26.1, 0, -6.3));
    t.dreh([[0.4, 0.1, C.metallDunkel], [0.4, 0.125, C.metallDunkel], [0.1, 0.16, C.metallDunkel], [0.05, 0.22, C.metallDunkel], [0.05, 0.72, C.metallDunkel]], 24, new THREE.Matrix4().makeTranslation(-26.1, 0, -6.3)); B.teile.rund.push(t.fertig());
    B.kasten.push({ x0: -26.6, x1: -25.6, z0: -6.8, z1: -5.8, y0: 0, y1: 0.8 }); [0.5, 2.6, 4.7].forEach((w, i) => stuhl(B, -26.1 + Math.sin(w) * 1.08, -6.3 + Math.cos(w) * 1.08, w + Math.PI, C.stuhl[i])); B.teile.rund.push(tasse('#2fb8a8', -25.8, 0.77, -6.5, 1)); box(-26.45, -26.15, 0.77, 0.775, -6.35, -5.95, hex('#fbf8f0'), I); }

  // ---------- SePAS: Bücherregal, Kissen, Pflanzen, Bilder – ein Raum zum Durchatmen ----------
  P('mk/bookcaseOpenLow', -15.55, -4.0, Math.PI / 2, { h: 0.95, fest: true }); P('mk/plantSmall2', -15.55, -3.7, 0, { h: 0.32, y: 0.95 }); P('mk/books', -15.55, -4.4, Math.PI / 2, { h: 0.2, y: 0.95 }); P('mk/bear', -12.9, -3.2, Math.PI + 0.3, { h: 0.34, y: 0.45 });
  P('mk/pottedPlant', -15.2, -12.9, 0, { h: 1.1, fest: 0.2 }); P('mk/sideTable', -9.4, -7.4, -Math.PI / 2, { h: 0.5 }); P('kk/hot_chocolate_decorated', -9.4, -7.4, 0, { h: 0.16, y: 0.5 });
  teppich(-11.3, -8.4, -11.2, -8.6, '#3f8f86', '#f0dfc0'); for (const [x, z, f, d] of [[-9.0, -10.5, '#e2a23c', -0.8], [-9.1, -9.1, '#d06a52', -2.2], [-10.6, -10.7, '#4f7fc0', 0.5]]) { B.teile.rundfest.push(sitzsack(f, x, z, d)); B.kasten.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4, y0: 0, y1: 0.7 }); }   // Sitzsäcke für kleine Runden
  bild(-8.1, -6.9, 'o', 1.3, 0.8, 1.95, ['#f0c15a', '#e08a4f', '#7fb7a4', '#4f86b5']); bild(-8.1, -9.3, 'o', 0.62, 0.62, 1.95, ['#d98c70', '#f2d49b']);
  bild(-12, -2.18, 's', 1.1, 0.5, 2.05, ['#7fb7a4', '#f2d49b', '#d98c70']);

  // ---------- Lehrerzimmer: Postfächer, Sofaecke, Küchenzeile, volle Kaffeetasse, Zettel ----------
  { for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const z = -28.6 + c * 0.42 + 0, y = 0.95 + r * 0.24; box(-1.82, -1.5, y, y + 0.02, z, z + 0.42, C.holz, I); if ((r * 5 + c * 3) % 4) box(-1.76, -1.52, y + 0.02, y + 0.05 + ((r + c) % 3) * 0.025, z + 0.06, z + 0.36, hex(['#f7f5ee', '#cfe0f0', '#f4e3b8'][(r + c) % 3]), I); }
    for (let c = 0; c <= 6; c++) box(-1.82, -1.5, 0.95, 1.93, -28.6 + c * 0.42 - 0.01, -28.6 + c * 0.42 + 0.01, C.holz, I); box(-1.82, -1.5, 1.91, 1.95, -28.6, -26.08, C.holz, I); }
  P('eigen/sofaRot', 7.25, -21.0, -Math.PI / 2, { fest: true }); P('eigen/couchtisch', 6.1, -21.0, Math.PI / 2, {}); teppich(4.6, 7.4, -22.6, -19.4, '#8c4a3c', '#e2cfa8'); P('eigen/stehlampe', 7.5, -23.4, 0, { h: 1.65, fest: 0.2 });
  P('mk/kitchenFridge', -1.35, -20.0, Math.PI / 2, { h: 1.7, fest: true }); P('mk/kitchenSink', -1.35, -21.0, Math.PI / 2, { h: 0.95, fest: true }); P('mk/kitchenCabinet', -1.35, -21.9, Math.PI / 2, { h: 0.95, fest: true }); P('mk/kitchenCoffeeMachine', -1.4, -21.9, Math.PI / 2, { h: 0.34, y: 0.95 });
  for (const [x, z] of [[1.2, -23.4], [4.3, -24.7], [3.9, -23.3]]) { P('mk/laptop', x, z, z < -24 ? 0 : Math.PI, { s: 0.36, y: 0.78 }); B.teile.rund.push(tasse(['#d9693f', '#2fb8a8', '#4f88c8'][Math.floor(x) % 3], x + 0.39, 0.78, z, x)); }
  for (let i = 0; i < 5; i++) box(1.9 + i * 0.42, 2.2 + i * 0.42, 0.78, 0.783 + (i % 3) * 0.012, -24.2 + (i % 2) * 0.5, -23.8 + (i % 2) * 0.5, hex(i % 2 ? '#fbf8f0' : '#e8eef5'), I);

  // ---------- WC: weiße Fliesenwand hinter den Becken, Kabinen mit Türen, Seife, Handtücher, Ablage ----------
  { const FL = hex('#eef3f4'), FU = hex('#c3d0d4'), x0 = 20.4, x1 = 25.2, zw = -29.8;
    box(x0, x1, 0.1, 1.45, zw, zw + 0.03, FL, { art: 'innen', ober: 2 }); for (let x = x0 + 0.3; x < x1; x += 0.3) box(x - 0.004, x + 0.004, 0.1, 1.45, zw + 0.03, zw + 0.034, FU, I); for (let y = 0.4; y < 1.45; y += 0.3) box(x0, x1, y - 0.004, y + 0.004, zw + 0.03, zw + 0.034, FU, I);
    box(x0, x1, 1.45, 1.49, zw, zw + 0.06, hex('#2fb8a8'), I);
    for (let i = 0; i < 2; i++) { const x = 26.08 + i * 1.25; box(x + 0.05, x + 1.1, 0.25, 2.0, -26.56, -26.52, hex(i ? '#3f8fb5' : '#2f7fa8'), { art: 'innen', stoss: true }); box(x + 0.92, x + 1.0, 1.05, 1.13, -26.52, -26.49, C.metall, I); box(x + 0.44, x + 0.7, 1.55, 1.75, -26.52, -26.51, hex('#f7f5ee'), I); }
    box(26, 28.6, 2.1, 2.16, -26.58, -26.5, C.metall, I);
    for (const x of [22.0, 23.6]) { box(x - 0.05, x + 0.05, 1.15, 1.36, zw + 0.03, zw + 0.13, hex('#f7f5ee'), I); box(x - 0.02, x + 0.02, 1.1, 1.15, zw + 0.07, zw + 0.11, hex('#2fb8a8'), I); }
    box(20.3, 20.42, 1.25, 1.7, -28.2, -27.8, hex('#e6eaee'), I); P('mk/trashcan', 20.6, -27.2, 0, { h: 0.5 }); P('mk/pottedPlant', 29.2, -18.7, 0, { h: 1.0, fest: 0.2 }); 
    wcSpiegelwand(box, B, C); P('mk/plantSmall3', 25.16, -19.4, 0, { h: 0.26, y: 0.83 }); P('kk/papertowel', 25.16, -22.0, 0, { h: 0.26, y: 0.83 });
    box(29.3, 29.75, 0.1, 0.5, -23.5, -21.0, C.holzHell || C.holz, { art: 'innen', stoss: true }); for (let i = 0; i < 4; i++) box(29.68, 29.8, 1.5, 1.56, -23.3 + i * 0.7, -23.24 + i * 0.7, C.metall, I);
    bild(23.4, -18.13, 's', 1.0, 0.7, 1.7, ['#3f8fb5', '#9fd0e6', '#2fb8a8', '#f2d49b']); }

  // ---------- Neubau-Flur: Sitzwürfel und Pflanzen ----------
  P('mk/pottedPlant', 43.45, -47.6, 0, { h: 1.2, fest: 0.2 });
  // ---------- Lesesaal: ein Teppich je Lesetisch, Leseecke mit Sofa und Sitzsäcken unter der Galerie ----------
  for (const [x, z, f] of [[9, -64.5, '#2f6475'], [19, -64.5, '#a8553f'], [9, -59.5, '#a8553f'], [19, -59.5, '#2f6475']]) teppich(x - 3.7, x + 3.7, z - 1.95, z + 1.95, f, '#ecdcb8');
  teppich(23.3, 27.2, -65.8, -60.0, '#d9a441', '#f3e6c8');
  P('eigen/sofaBlau', 26.65, -62.6, -Math.PI / 2, { fest: true }); P('eigen/couchtisch', 25.2, -62.6, Math.PI / 2, {}); P('eigen/stehlampe', 26.8, -65.2, 0, { h: 1.65, fest: 0.2 });
  for (const [x, z, f, d] of [[24.3, -64.8, '#d06a52', 0.7], [24.1, -60.8, '#3f8f86', 2.4]]) { B.teile.rundfest.push(sitzsack(f, x, z, d)); B.kasten.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4, y0: 0, y1: 0.7 }); }
  for (const [x, z, r] of [[25.1, -62.3, 0.2], [25.3, -62.95, -0.3]]) P('mk/books', x, z, r, { h: 0.12, y: 0.45 });
  for (const [x, z] of [[2.6, -55.4], [26.7, -55.6]]) P('mk/pottedPlant', x, z, 0, { h: 1.35, fest: 0.2 });
  neubauFlur(box, B); lehrerzimmer(box, B, C, DECKE, bild); musikraum(box, B, C, teppich); informatik(box); aulaWaende(box, B, C);
}
