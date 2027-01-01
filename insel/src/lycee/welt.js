// Lycée-Simulator – die Welt: Lycée des Collines mit Haupthaus (Halle, Gang, Säle, Sekretariat, SePAS, Kantine, Bibliothek, WC),
// Turnhalle, Werkstatt, Schulhof, Bushaltestelle und Straße. Alles wird hier aus einfachen Formen gebaut (Eckpunktfarben,
// Toon-Material des Spiels); Möbel, Bäume und Fahrzeuge kommen aus den Modell-Paketen (requisiten.js).
// Maße in Metern: x nach Osten, z nach Süden, y nach oben. Ein Stockwerk ist innen 3,6 m hoch; begehbar ist das Erdgeschoss.
// Rückgabe: { gruppe, kasten (Kollision, Liste {x0,x1,z0,z1,y1}), raeume, raumBei(x,z), orte, schilder, plaetze (Möbel) }
import { baueBaeckerei } from './baeckerei.js';
import { baueApotheke } from './apotheke-haus.js';
import { baueCoiffeur } from './coiffeur-haus.js';
import { baueWohnhaus, baueGeldhaus } from './wohnhaus.js';
import { werkbank, werkstattDecke, schwerlastregal } from './werkstatt.js';
import { skateWand } from './graffiti.js';
import * as THREE from 'three';
import { pflaster, rasen, schneeDecke, verschneit, asphalt, flaeche, sportParkett, bodenLicht, BODEN_U } from './texturen.js';
import { baueCampus, baueCampus2, ORTE_CAMPUS, ORTE_CAMPUS2 } from './campus.js';
import { baueDetails } from './details.js';
import { baueRaumdeko } from './raumdeko.js';
import { baueEinrichtung } from './einrichtung.js';
import { KICKER_TISCH } from './kicker3d.js';
import { BILLARD_TISCH } from './billard.js';
import { landschaft, HERBST_FERN } from './landschaft.js';
import { ART, artVonFarbe, terrazzo, windrose, glanzMaterial, raumMaterial, parkett, estrich, fischgraet, kleinFliesen, RAEUME, SCHNEE, lichtbahnen, glasShader, horizont } from './oberflaeche.js';
import { schulstuhl, schraubstock, tischgestell } from './moebelform.js';
import { PAUSE_ECKE, ARCADE } from './pausenraum.js';

export const DECKE = 3.6;            // Deckenhöhe innen
const HAUS_H = 8.6;                 // Außenwand Haupthaus (zwei Stockwerke)
const TUER_H = 2.45;

// Farben (sRGB, werden linear umgerechnet)
const F = {
  sandstein: '#e6d5b6', sandsteinDunkel: '#c9b592', sockel: '#a99a86', gesims: '#f4e8cc',
  schiefer: '#3f4560', schieferHell: '#596081', rahmen: '#3d5a52', glas: '#9fd0e6', glasNacht: '#3c5f86',
  modern: '#dfe4ea', holz: '#b07a4e', holzHell: '#d4a373', beton: '#c9c4bb',
  innenWand: '#f3ece0', innenWandGang: '#e7eef0', sockelLeiste: '#6f8c86', decke: '#f7f4ee',
  bodenHalle: '#d8cbb5', bodenHalle2: '#cbbca3', bodenGang: '#c9d3d1', bodenGang2: '#bcc8c6', bodenSaal: '#c89f74',
  bodenKantine: '#e3d6c1', bodenKantine2: '#d6c6ad', bodenSport: '#d9a96b', linieSport: '#ffffff',
  pflaster: '#cfc7b8', pflaster2: '#c6bdac', pflaster3: '#d6cfc1', asphalt: '#5b5f6a', bordstein: '#a9a39a', streifen: '#f2f2f2',
  rasen: '#8fc35a', rasen2: '#7bb04c', erde: '#8a6a4a', korbFeld: '#b8704f', korbLinie: '#d9dee2',
  tafel: '#2f4f45', tafelRahmen: '#8a6a4a', spind: ['#4f88c8', '#3f78b8', '#5fa0d0', '#2fb8a8'], spindGriff: '#dfe4ea',
  pinnwand: '#b88a5a', zettel: ['#fff3a8', '#ffd1dc', '#cdeaff', '#d8f5c8', '#ffffff'], theke: '#8f6a4e', thekeOben: '#e8e1d4',
  licht: '#fff8e6', deckeHell: '#d9d4ca', buch: ['#c0392b', '#2f6db0', '#e9b949', '#3fa66b', '#6b4e8a', '#d9693f', '#f2efe6', '#2b3a55'], blauDunkel: '#2b3a55', stuhl: ['#4f88c8', '#2fb8a8', '#e9b949', '#e85d75', '#3fa66b'], tischPlatte: '#efe6d6',
  metall: '#8d96a3', metallDunkel: '#5d6573', rot: '#d9523c', gelb: '#ffd166', gruen: '#3fa66b', blau: '#4f88c8',
};
const C = {};
for (const [k, v] of Object.entries(F)) C[k] = Array.isArray(v) ? v.map((x) => new THREE.Color(x)) : new THREE.Color(v);

// ---------- Baukasten ----------
function baukasten() {
  const teile = { rund: [], rundfest: [], fest: [], innen: [], glas: [], klar: [], licht: [], laub: [] };   // fest: wirft Schatten · innen: Innenausbau (kein Schatten)
  const kasten = [], alle = [], sitze = [];   // sitze: wo man sich hinsetzen kann { x, z, rot }   // alle: jeder Kasten (für die Prüfung „Kann man durchlaufen?“)
  function box(x0, x1, y0, y1, z0, z1, farbe, { art = 'fest', stoss = false, kanten = null, ober = null } = {}) {
    if (x0 > x1) [x0, x1] = [x1, x0]; if (y0 > y1) [y0, y1] = [y1, y0]; if (z0 > z1) [z0, z1] = [z1, z0];   // vertauschte Grenzen wären unsichtbar (Flächen nach innen)
    if (x1 - x0 < 0.001 || y1 - y0 < 0.001 || z1 - z0 < 0.001) return;
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).toNonIndexed();
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const c = farbe.isColor ? farbe : new THREE.Color(farbe);
    const n = g.attributes.position.count, col = new Float32Array(n * 3);
    // leichte Abdunklung der Unterseite/Seiten: wirkt gemalt, ohne Textur
    const nor = g.attributes.normal;
    for (let i = 0; i < n; i++) {
      const k = nor.getY(i) > 0.5 ? 1.0 : nor.getY(i) < -0.5 ? 0.86 : (kanten || 0.95);
      col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    // Fläche für die gemalte Oberfläche (oberflaeche.js): Lage auf der Seite in Metern, halbe Maße, Art
    if (art === 'fest' || art === 'innen') {
      const uv = g.attributes.uv, fl = new Float32Array(n * 4), o = ober === null ? (c === C.erde ? ART.putz : artVonFarbe(c)) : ober, bx = x1 - x0, by = y1 - y0, bz = z1 - z0;
      for (let i = 0; i < n; i++) {
        const w = Math.abs(nor.getX(i)) > 0.5 ? bz : bx, h = Math.abs(nor.getY(i)) > 0.5 ? bz : by;
        fl[i * 4] = (uv.getX(i) - 0.5) * w; fl[i * 4 + 1] = (uv.getY(i) - 0.5) * h; fl[i * 4 + 2] = Math.min(w / 2, 900) + o * 1000; fl[i * 4 + 3] = h / 2;
      }
      g.setAttribute('aFl', new THREE.BufferAttribute(fl, 4));
    }
    g.deleteAttribute('uv');
    teile[art].push(g);
    alle.push({ x0, x1, z0, z1, y0, y1, stoss, art });
    if (stoss) kasten.push({ x0, x1, z0, z1, y0, y1 });
  }
  // senkrechte Wand längs x (z fest) oder längs z (x fest) mit Öffnungen {von, bis, unten, oben}
  function wand(achse, fest, a0, a1, y0, y1, dicke, farbe, oeffnungen = [], opt = {}) {
    if (opt.ober === undefined) opt = { ...opt, ober: opt.art === 'innen' ? ART.putz : ART.fassade };
    const stueck = (b0, b1, u, o) => {
      if (b1 - b0 < 0.01 || o - u < 0.01) return;
      if (achse === 'x') box(b0, b1, u, o, fest - dicke / 2, fest + dicke / 2, farbe, opt);
      else box(fest - dicke / 2, fest + dicke / 2, u, o, b0, b1, farbe, opt);
    };
    // Spalten zwischen allen Kanten: so dürfen Öffnungen auch übereinander liegen (Tür unter einem Fensterband)
    const ls = oeffnungen.map((o) => ({ von: Math.max(a0, o.von), bis: Math.min(a1, o.bis), u: Math.max(y0, o.unten || y0), o: Math.min(y1, o.oben || TUER_H) })).filter((o) => o.bis > o.von);
    const x = [...new Set([a0, a1, ...ls.flatMap((o) => [o.von, o.bis])])].sort((p, q) => p - q);
    for (let i = 0; i < x.length - 1; i++) {
      const m = (x[i] + x[i + 1]) / 2; let y = y0;
      for (const o of ls.filter((q) => q.von < m && q.bis > m).sort((p, q) => p.u - q.u)) { stueck(x[i], x[i + 1], y, o.u); y = Math.max(y, o.o); }
      stueck(x[i], x[i + 1], y, y1);
    }
  }
  return { teile, kasten, alle, sitze, box, wand };
}

// Schilder: Text auf einer Leinwand, als Fläche an die Wand
function schildTextur(text, { bg = '#2b3a55', fg = '#ffffff', w = 512, h = 128, schrift = 'bold 64px system-ui, sans-serif', rand = '#f4e8cc' } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  if (rand) { x.strokeStyle = rand; x.lineWidth = Math.max(4, h * 0.05); x.strokeRect(x.lineWidth, x.lineWidth, w - 2 * x.lineWidth, h - 2 * x.lineWidth); }
  x.fillStyle = fg; x.font = schrift; x.textAlign = 'center'; x.textBaseline = 'middle';
  const zeilen = String(text).split('\n'), lh = h / (zeilen.length + 0.6);
  zeilen.forEach((z, i) => x.fillText(z, w / 2, lh * (i + 0.8)));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function schild(text, breite, hoehe, opt = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(breite, hoehe),
    new THREE.MeshBasicMaterial({ map: schildTextur(text, { w: Math.round(256 * breite / hoehe), h: 256, schrift: opt.schrift || 'bold 120px system-ui, sans-serif', ...opt }), toneMapped: false }));
  m.name = 'schild';
  return m;
}

export function baueWelt({ material, materialInnen, materialLaub, materialRund, niedrig = false }) {
  const B = baukasten();
  const { box, wand } = B;
  const gruppe = new THREE.Group(); gruppe.name = 'lycee-welt';
  const schilder = [];
  const plaetze = [];     // Möbel aus den Paketen: { m: 'moebel/Desk', x, z, rot, h (Zielhöhe) | s (Maßstab), fest }
  const P = (m, x, z, rot = 0, opt = {}) => plaetze.push({ m, x, z, rot, ...opt });
  const raeume = [];
  const R = (id, name, x0, x1, z0, z1, opt = {}) => raeume.push({ id, name, x0, x1, z0, z1, innen: true, ...opt });

  // ================= Gelände: Straße, Gehweg, Schulhof, Rasen =================
  box(-110, 110, -0.3, -0.03, -120, 80, C.rasen, { art: 'innen' });                 // Grundfläche
  // Straße im Süden (z 44 … 52) mit Mittellinie, Gehwege beidseits
  box(-110, 110, -0.2, -0.01, 44, 52, C.asphalt, { art: 'innen' });
  for (let x = -106; x < 110; x += 6) box(x, x + 3, 0.02, 0.03, 47.9, 48.1, C.streifen, { art: 'innen' });
  box(-110, 110, 0, 0.14, 40.5, 44, C.bordstein, { art: 'innen', ober: ART.gehweg });
  box(-110, 110, 0, 0.14, 52, 55, C.bordstein, { art: 'innen', ober: ART.gehweg });
  // Zebrastreifen vor dem Tor
  for (let i = 0; i < 6; i++) box(-6 + i * 2.2, -6 + i * 2.2 + 1.2, 0.02, 0.035, 44.2, 51.8, C.streifen, { art: 'innen' });
  // Schulhof (gepflastert) zwischen Haus und Straße, mit Muster
  box(-46, 46, 0, 0.035, -2, 40.5, C.pflaster, { art: 'innen' });   // Unterbau; die Steine liegen als Textur darauf (unten)
  // Weg zur Turnhalle (Osten) und zur Werkstatt (Westen)
  box(46, 62, 0, 0.035, -4, 2, C.pflaster, { art: 'innen' });
  box(-62, -46, 0, 0.035, -4, 2, C.pflaster, { art: 'innen' });
  const WEGE = [[43.6, 46, -6.1, -2], [46, 48.4, -6.1, -4], [-51, -46, -8.1, -4], [-46, -45, -8.1, -2]];   // bis an die Türen von Sporthalle und Atelier
  for (const [x0, x1, z0, z1] of WEGE) box(x0, x1, 0, 0.035, z0, z1, C.pflaster, { art: 'innen' });
  // Mauer mit Tor zur Straße (Tor bei x -8 … 8)
  for (const [a, b] of [[-46, -8], [8, 46]]) {
    box(a, b, 0, 0.9, 39.6, 40.2, C.sockel, { stoss: true });
    box(a, b, 0.9, 1.0, 39.5, 40.3, C.gesims);
  }
  for (const x of [-8.4, 8.4]) { box(x - 0.45, x + 0.45, 0, 2.4, 39.45, 40.35, C.sandsteinDunkel, { stoss: true }); box(x - 0.55, x + 0.55, 2.4, 2.6, 39.35, 40.45, C.gesims); }
  box(-46.4, -45.8, 0, 0.9, -2, 4, C.sockel, { stoss: true }); box(-46.4, -45.8, 0, 0.9, 8, 40.2, C.sockel, { stoss: true });   // Durchgang zum Sportplatz
  box(45.8, 46.4, 0, 0.9, 6, 40.2, C.sockel, { stoss: true });
  // Torbogen-Schild
  const torSchild = schild('ANNEXE JUNGLINSTER', 9, 1.1, { bg: '#2d3d5c', rand: '#e9c46a', schrift: 'bold 150px Georgia, serif' });
  torSchild.position.set(0, 3.25, 40.0); torSchild.rotation.y = 0; schilder.push(torSchild);
  box(-8.4, 8.4, 2.6, 2.75, 39.85, 40.15, C.metallDunkel);
  box(-4.6, 4.6, 2.65, 3.9, 39.93, 40.07, C.metallDunkel);
  const torSchildHinten = torSchild.clone(); torSchildHinten.rotation.y = Math.PI; torSchildHinten.position.z = 39.9; schilder.push(torSchildHinten);
  torSchild.position.z = 40.1;

  // Bushaltestelle (Gehweg Nordseite, westlich vom Tor)
  box(-26, -18, 0.14, 0.24, 41, 43.6, C.beton);
  for (const x of [-25.6, -18.4]) box(x - 0.08, x + 0.08, 0.24, 2.6, 41.2, 41.4, C.metallDunkel, { stoss: true });
  for (const x of [-22]) box(x - 0.04, x + 0.04, 0.24, 2.6, 41.17, 41.23, C.metallDunkel); box(-25.8, -18.2, 0.24, 0.32, 41.14, 41.26, C.metallDunkel, { stoss: true });
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.2), new THREE.MeshLambertMaterial({ color: '#cfe6ee', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); sg.position.set(-22, 1.45, 41.2); schilder.push(sg);
    const streifen = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 0.12), new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); streifen.position.set(-22, 1.5, 41.21); schilder.push(streifen);
    B.kasten.push({ x0: -25.8, x1: -18.2, z0: 41.15, z1: 41.25, y0: 0.24, y1: 2.4 }); }
  box(-26.1, -17.9, 2.6, 2.75, 40.9, 43.4, C.metallDunkel);
  box(-24, -20, 0.24, 0.7, 41.3, 41.8, C.holz, { stoss: true });
  const busSchild = schild('Arrêt · Annexe', 1.6, 0.5, { bg: '#2fb8a8', schrift: 'bold 110px system-ui' });
  busSchild.position.set(-18.2, 2.2, 43.3); busSchild.rotation.y = -Math.PI / 2; schilder.push(busSchild);
  box(-18.25, -18.15, 0.24, 2.5, 43.2, 43.4, C.metallDunkel);

  // ================= Haupthaus: x −30 … 30, z −30 … −2 =================
  const X0 = -30, X1 = 30, Z0 = -30, Z1 = -2, D = 0.35;
  // Sockel und Außenwände mit Fenstern (Erdgeschoss: Öffnungen; Obergeschoss: Fenster als Flächen)
  const fensterReihe = (a0, a1, abstand, ausser = []) => {
    const l = [];
    for (let a = a0; a <= a1 + 0.01; a += abstand) if (!ausser.some(([v, b]) => a > v - 1.2 && a < b + 1.2)) l.push({ von: a - 0.8, bis: a + 0.8, unten: 1.0, oben: 2.7 });
    return l;
  };
  // Süden (Front zum Hof): Haupteingang x −2.4 … 2.4, Kantinen-Tür x 18 … 20.4
  const frontTueren = [{ von: -2.4, bis: 2.4, unten: 0, oben: 3.0 }, { von: 18, bis: 20.2, unten: 0, oben: TUER_H }];
  const frontFenster = fensterReihe(-26, 26, 4, [[-2.4, 2.4], [18, 20.2]]);
  wand('x', Z1, X0, X1, 0, HAUS_H, D, C.sandstein, [...frontTueren, ...frontFenster], { stoss: true });
  wand('x', Z0, X0, X1, 0, HAUS_H, D, C.sandstein, fensterReihe(-26, 26, 4), { stoss: true });
  wand('z', X0, Z0, Z1, 0, HAUS_H, D, C.sandstein, [{ von: -12.6, bis: -10.4, unten: 0, oben: TUER_H }, ...fensterReihe(-26, -6, 4, [[-12.6, -10.4]])], { stoss: true });
  wand('z', X1, Z0, Z1, 0, HAUS_H, D, C.sandstein, [{ von: -12.6, bis: -10.4, unten: 0, oben: TUER_H }, ...fensterReihe(-26, -6, 4, [[-12.6, -10.4]])], { stoss: true });
  // Glas in den Fensteröffnungen des Erdgeschosses
  const glasIn = (achse, fest, l) => { for (const o of l) { if (o.unten === 0) continue; if (achse === 'x') box(o.von, o.bis, o.unten, o.oben, fest - 0.04, fest + 0.04, C.glas, { art: 'glas', stoss: true }); else box(fest - 0.04, fest + 0.04, o.unten, o.oben, o.von, o.bis, C.glas, { art: 'glas', stoss: true }); } };
  glasIn('x', Z1, frontFenster); glasIn('x', Z0, fensterReihe(-26, 26, 4));
  glasIn('z', X0, fensterReihe(-26, -6, 4, [[-12.6, -10.4]])); glasIn('z', X1, fensterReihe(-26, -6, 4, [[-12.6, -10.4]]));
  // Fensterrahmen und Obergeschoss-Fenster (nur außen) an der Front und hinten
  for (const [z, s] of [[Z1, 1], [Z0, -1]]) {
    for (let x = -26; x <= 26.01; x += 4) {
      const frontTuer = s === 1 && (Math.abs(x) < 3 || (x > 17 && x < 21));
      if (!frontTuer) { box(x - 0.95, x + 0.95, 0.9, 1.0, z + s * 0.15, z + s * 0.3, C.gesims); box(x - 0.9, x + 0.9, 2.7, 2.85, z + s * 0.15, z + s * 0.28, C.rahmen); }
      box(x - 0.8, x + 0.8, 4.7, 7.0, z + s * 0.18, z + s * 0.2, C.glas, { art: 'glas' });
      box(x - 0.9, x + 0.9, 4.55, 4.7, z + s * 0.15, z + s * 0.32, C.gesims);
      box(x - 0.9, x + 0.9, 7.0, 7.15, z + s * 0.15, z + s * 0.28, C.rahmen);
      box(x - 0.04, x + 0.04, 4.7, 7.0, z + s * 0.18, z + s * 0.24, C.rahmen);
    }
    for (const [a, b] of s > 0 ? [[X0 - 0.2, -2.4], [2.4, 18], [20.2, X1 + 0.2]] : [[X0 - 0.2, X1 + 0.2]]) box(a, b, 0, 0.7, z + s * 0.1, z + s * 0.3, C.sockel);   // Sockel, Türen frei
    box(X0 - 0.3, X1 + 0.3, 3.9, 4.15, z + s * 0.1, z + s * 0.38, C.gesims);   // Gurtgesims zwischen den Stockwerken
    box(X0 - 0.35, X1 + 0.35, HAUS_H - 0.25, HAUS_H, z + s * 0.1, z + s * 0.45, C.gesims);   // Traufgesims
  }
  for (const [x, s] of [[X0, -1], [X1, 1]]) {
    for (const [a, b] of [[Z0, -12.6], [-10.4, Z1]]) box(x + s * 0.1, x + s * 0.3, 0, 0.7, a, b, C.sockel);
    { const v = x + s * 0.02, w = x + s * 0.08, hz = new THREE.Color('#2d4a63'), fe = new THREE.Color('#3f6488');   // Seitentür: zu, zweiflügelig, mit Kassetten und Griffen
      box(v, w, 0, TUER_H, -12.6, -10.4, hz, { stoss: true }); box(v, x + s * 0.12, 0, TUER_H, -11.52, -11.48, C.metallDunkel);
      for (const z of [-12.5, -11.42]) { box(w, x + s * 0.1, 0.25, 0.95, z + 0.12, z + 0.86, fe); box(w, x + s * 0.1, 1.15, TUER_H - 0.2, z + 0.12, z + 0.86, C.glas); box(w, x + s * 0.11, 1.68, 1.72, z + 0.12, z + 0.86, hz); }
      for (const z of [-11.64, -11.39]) box(x + s * 0.1, x + s * 0.17, 1.0, 1.24, z, z + 0.03, C.metall); }
    box(x + s * 0.1, x + s * 0.38, 3.9, 4.15, Z0 - 0.3, Z1 + 0.3, C.gesims);
    for (let z = -26; z <= -6; z += 4) { box(x + s * 0.18, x + s * 0.2, 4.7, 7.0, z - 0.8, z + 0.8, C.glas, { art: 'glas' }); box(x + s * 0.15, x + s * 0.32, 4.55, 4.7, z - 0.9, z + 0.9, C.gesims); }
  }
  // Eingangsportal: Stufen, Säulen, Vordach, Schild
  box(-4.6, 4.6, 0, 0.05, -2, -0.2, C.beton); box(-4.2, 4.2, 0, 0.1, -2.2, -0.6, C.beton);   // flache Schwelle, bündig mit dem Hallenboden
  box(17.5, 20.7, 0, 0.1, -2.2, -1.3, C.beton);   // Kantinentür: Schwelle und Holzrahmen
  for (const x of [18.06, 20.14]) box(x - 0.09, x + 0.09, 0.1, TUER_H, -2.2, -1.7, C.holz); box(17.97, 20.23, TUER_H - 0.12, TUER_H + 0.06, -2.2, -1.7, C.holz);
  for (const x of [-3.6, 3.6]) { box(x - 0.3, x + 0.3, 0, 3.6, -1.6, -1.0, C.gesims, { stoss: true }); }
  box(-4.4, 4.4, 3.6, 3.95, -2.2, -0.4, C.schiefer);
  const hausSchild = schild('ANNEXE JUNGLINSTER', 6.4, 0.75, { bg: '#2d3d5c', rand: '#e9c46a', schrift: 'bold 150px Georgia, serif' });
  hausSchild.position.set(0, 4.45, -1.6); schilder.push(hausSchild);
  // Dach: Satteldach (First längs x) aus zwei schrägen Platten + Giebel
  const dachH = 4.4, tief = (Z1 - Z0) / 2 + 0.8;
  const neig = Math.atan2(dachH, tief), lang = Math.hypot(dachH, tief);
  for (const s of [1, -1]) {
    const g = new THREE.BoxGeometry(X1 - X0 + 1.6, 0.35, lang).toNonIndexed();
    g.rotateX(s * neig); g.translate(0, HAUS_H + dachH / 2, (Z0 + Z1) / 2 + s * tief / 2);
    const n = g.attributes.position.count, col = new Float32Array(n * 3), nor = g.attributes.normal;
    for (let i = 0; i < n; i++) { const c = nor.getY(i) > 0.3 ? C.schiefer : C.schieferHell; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.deleteAttribute('uv');
    B.teile.fest.push(g);
  }
  for (const x of [X0, X1]) {
    const sh = new THREE.Shape(); sh.moveTo(-(Z1 - Z0) / 2 - 0.4, 0); sh.lineTo((Z1 - Z0) / 2 + 0.4, 0); sh.lineTo(0, dachH - 0.1); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }).toNonIndexed();
    g.rotateY(Math.PI / 2); g.translate(x - 0.15, HAUS_H, (Z0 + Z1) / 2);
    const n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = C.sandsteinDunkel.r; col[i * 3 + 1] = C.sandsteinDunkel.g; col[i * 3 + 2] = C.sandsteinDunkel.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.deleteAttribute('uv');
    B.teile.fest.push(g);
  }
  // Uhrtürmchen über dem Eingang (Wahrzeichen)
  box(-1.6, 1.6, HAUS_H, HAUS_H + 6.2, Z1 - 3.2, Z1 - 0.2, C.sandstein, { ober: ART.fassade });
  box(-1.9, 1.9, HAUS_H + 6.2, HAUS_H + 6.5, Z1 - 3.5, Z1 + 0.1, C.gesims);
  const turmDach = new THREE.ConeGeometry(2.6, 3.4, 4).toNonIndexed(); turmDach.rotateY(Math.PI / 4); turmDach.translate(0, HAUS_H + 8.2, Z1 - 1.7);
  { const n = turmDach.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { col[i * 3] = C.schiefer.r; col[i * 3 + 1] = C.schiefer.g; col[i * 3 + 2] = C.schiefer.b; } turmDach.setAttribute('color', new THREE.BufferAttribute(col, 3)); turmDach.deleteAttribute('uv'); B.teile.fest.push(turmDach); }
  const uhr = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshBasicMaterial({ map: uhrTextur(), toneMapped: false }));
  uhr.position.set(0, HAUS_H + 3.6, Z1 - 0.17); uhr.name = 'wanduhr'; schilder.push(uhr);

  // Innen: Boden, Decke, Innenwände (Erdgeschoss)
  const Y = DECKE;
  box(X0 + D / 2, X1 - D / 2, Y, Y + 0.12, Z0 + D / 2, Z1 - D / 2, C.deckeHell, { art: 'licht' });
  // Halle x −8 … 8, z −14 … −2 · Gang z −18 … −14 (x −29.8 … 29.8) · Räume nördlich (z −30 … −18) und südlich (z −14 … −2)
  // Böden: Unterbau als Kasten, Fliesen bzw. Dielen als Textur darauf (texturen.js, unten beim Zusammenbau)
  const boeden = [];
  const fliesen = (x0, x1, z0, z1, c1, c2, s = 1.2) => { box(x0, x1, 0.06, 0.085, z0, z1, c1, { art: 'innen' }); boeden.push({ x0, x1, z0, z1, c1, c2, s }); };
  const dielenBoden = (x0, x1, z0, z1) => boeden.push({ x0, x1, z0, z1, holz: true });
  box(-8, 8, 0.06, 0.085, -14, -2.2, C.bodenHalle, { art: 'innen' }); box(-29.8, 29.8, 0.06, 0.085, -18, -14, C.bodenGang, { art: 'innen' });   // Terrazzo mit Spiegelung: unten (glanzBoden)
  box(-29.8, -16, 0.06, 0.085, -29.8, -18, C.bodenSaal, { art: 'innen' }); dielenBoden(-29.8, -16, -29.8, -18);     // Saal 1.04
  box(-16, -2, 0.06, 0.085, -29.8, -18, C.bodenSaal, { art: 'innen' }); dielenBoden(-16, -2, -29.8, -18);        // Bibliothek
  box(-2, 8, 0.06, 0.085, -29.8, -18, C.bodenSaal, { art: 'innen' }); dielenBoden(-2, 8, -29.8, -18);          // Lehrerzimmer
  box(8, 20, 0.06, 0.085, -29.8, -18, C.bodenSaal, { art: 'innen' }); dielenBoden(8, 20, -29.8, -18);          // Saal 1.06
  fliesen(20, 29.8, -29.8, -18, C.bodenGang, C.bodenGang2, 0.8);              // WC
  box(-29.8, -16, 0.06, 0.085, -14, -2.2, C.bodenHalle2, { art: 'innen' });     // Sekretariat
  box(-16, -8, 0.06, 0.085, -14, -2.2, C.bodenSaal, { art: 'innen' }); dielenBoden(-16, -8, -14, -2.2);          // SePAS
  fliesen(8, 29.8, -14, -2.2, C.bodenKantine, C.bodenKantine2, 1.4);          // Kantine
  // Innenwände (3,6 m), Türen 1,3 m breit
  const IW = 0.2, ih = Y;
  const innen = (achse, fest, a0, a1, tueren, farbe = C.innenWand) => wand(achse, fest, a0, a1, 0, ih, IW, farbe, tueren.map((t) => ({ von: t - 0.65, bis: t + 0.65, unten: 0, oben: TUER_H })), { art: 'innen', stoss: true });
  innen('x', -18, -29.8, 29.8, [-21, -9, 3, 14, 24], C.innenWandGang);   // Nordwand des Gangs: Türen zu 1.04, Bibliothek, Lehrerzimmer, 1.06, WC
  innen('x', -14, -29.8, -8, [-21, -12]);                                 // Südwand des Gangs West: Sekretariat, SePAS
  innen('x', -14, 8, 29.8, [12, 25]);                                     // Südwand des Gangs Ost: Kantine (zwei Türen)
  innen('z', -16, -29.8, -18, []); innen('z', -2, -29.8, -18, []); innen('z', 8, -29.8, -18, []); innen('z', 20, -29.8, -18, []);
  innen('z', -16, -14, -2.2, []); innen('z', -8, -14, -2.2, []); innen('z', 8, -14, -2.2, []);
  // Halle → Gang: offen (breiter Durchgang), nur zwei Pfeiler
  for (const x of [-8, 8]) box(x - 0.35, x + 0.35, 0, Y, -14.35, -13.65, C.gesims, { art: 'innen', stoss: true });
  // Sockelleisten im Gang
  box(-29.8, 29.8, 0.1, 0.3, -17.88, -17.84, C.sockelLeiste, { art: 'innen' }); box(-29.8, -8, 0.1, 0.3, -14.16, -14.12, C.sockelLeiste, { art: 'innen' }); box(8, 29.8, 0.1, 0.3, -14.16, -14.12, C.sockelLeiste, { art: 'innen' });
  // Farbband im Gang (Qualitätsrunde): zwei Streifen über den Spinden, Farbe wechselt zwischen den Türen
  {
    const BAND = ['#e9734a', '#2fb8a8', '#f2b134', '#5fa0d0', '#e85d75'];
    const band = (zA, zB, x0, x1, tueren, start) => {
      const kanten = [x0].concat(...tueren.map((t) => [t - 0.8, t + 0.8]), [x1]);
      for (let i = 0; i + 1 < kanten.length; i += 2) {
        if (kanten[i + 1] - kanten[i] < 0.3) continue;
        const f = BAND[(start + i / 2) % BAND.length];
        box(kanten[i], kanten[i + 1], 2.0, 2.14, zA, zB, f, { art: 'innen' });
        box(kanten[i], kanten[i + 1], 2.18, 2.22, zA, zB, f, { art: 'innen' });
      }
    };
    band(-17.885, -17.855, -29.8, 29.8, [-21, -9, 3, 14, 24], 0);
    band(-14.145, -14.115, -29.8, -8, [-21, -12], 2);
    band(-14.145, -14.115, 8, 29.8, [12, 25], 3);
  }
  // Innenseite der Außenwände (Farbe innen)
  box(X0 + D / 2, X0 + D / 2 + 0.02, 0.1, Y, Z0, Z1, C.innenWand, { art: 'innen', ober: ART.putz });
  box(X1 - D / 2 - 0.02, X1 - D / 2, 0.1, Y, Z0, Z1, C.innenWand, { art: 'innen', ober: ART.putz });

  // schräge Leiste längs z (Handlauf): von (yA, zA) nach (yB, zB)
  const schraeg = (x0, x1, yA, yB, zA, zB, dick, farbe) => {
    const l = Math.hypot(yB - yA, zB - zA), g = new THREE.BoxGeometry(x1 - x0, dick, l).toNonIndexed(); g.rotateX(Math.atan2(yB - yA, zA - zB)); g.translate((x0 + x1) / 2, (yA + yB) / 2, (zA + zB) / 2);
    const n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { col[i * 3] = farbe.r; col[i * 3 + 1] = farbe.g; col[i * 3 + 2] = farbe.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.deleteAttribute('uv'); B.teile.innen.push(g);
  };
  // ---- Halle: Treppe (verschlossen: „1. Stock – bald“), Pinnwand, Pokalvitrine, Bank ----
  for (let i = 0; i < 10; i++) box(5.0, 7.8, 0, 0.34 * (i + 1), -3.2 - (i + 1) * 0.5, -3.2 - i * 0.5, C.gesims, { art: 'innen', stoss: true });
  // Geländer: schräger Holzlauf, Glasfelder und schlanke Stäbe folgen den Stufen
  for (let i = 0; i < 10; i++) {
    const zv = -3.2 - i * 0.5, yy = 0.34 * (i + 1);
    box(4.9, 4.94, yy - 0.3, yy + 0.86, zv - 0.27, zv - 0.23, C.metall, { art: 'innen' }); box(4.9, 4.94, yy - 0.3, yy + 0.7, zv - 0.02, zv + 0.02, C.metall, { art: 'innen' });
    box(4.87, 5.0, Math.max(0.1, yy - 0.42), yy + 0.02, zv - 0.5, zv, C.holz, { art: 'innen' });   // Wange
    box(4.97, 5.0, 0.1, Math.max(0.1, yy - 0.4), zv - 0.5, zv, C.innenWand, { art: 'innen', ober: ART.putz });
  }
  schraeg(4.86, 4.98, 1.2, 4.6, -3.2, -8.2, 0.07, C.holz);
  box(4.84, 5.0, 0.1, 1.32, -3.2, -3.04, C.holz, { art: 'innen' }); box(4.82, 5.02, 1.32, 1.38, -3.22, -3.02, C.gesims, { art: 'innen' });
  box(5.0, 7.8, 0.75, 0.82, -3.0, -2.94, C.rot, { art: 'innen' });   // Absperrband
  box(5.0, 5.08, 0, 1.0, -3.04, -2.9, C.metallDunkel, { art: 'innen' }); box(7.72, 7.8, 0, 1.0, -3.04, -2.9, C.metallDunkel, { art: 'innen' });
  const stockSchild = schild('1. Stock · später', 1.6, 0.38, { bg: '#d9523c', schrift: 'bold 96px system-ui' });
  stockSchild.position.set(6.4, 1.15, -2.88); schilder.push(stockSchild);
  // Deckenlampen (leuchtende Paneele) in Halle, Gang und Räumen
  for (const [x0, x1, z0, z1, dx, dz] of [[-6, 6, -12, -4, 4, 4], [-28, 28, -16.4, -15.6, 4, 1], [-28, -18, -28, -20, 4, 4], [-14, -4, -28, -20, 4, 4], [10, 18, -28, -20, 4, 4], [10, 28, -12, -4, 4, 4], [-28, -18, -12, -4, 5, 4], [-14, -10, -12, -4, 4, 4], [22, 28, -28, -20, 4, 4]]) {
    for (let x = x0; x <= x1 + 0.01; x += dx) for (let z = z0; z <= z1 + 0.01; z += dz) box(x - 0.6, x + 0.6, DECKE - 0.04, DECKE, z - 0.25, z + 0.25, C.licht, { art: 'licht' });
  }
  // Das Brett (Pinnwand an der Westwand der Halle): Auftrag der Lehrperson, Mein Jahr, Wegweiser (spiel.js → brettZeigen)
  box(-7.88, -7.8, 1.0, 2.6, -11.5, -6.5, C.pinnwand, { art: 'innen' });
  for (let i = 0; i < 9; i++) { const zz = -11.2 + (i % 5) * 1.0, yy = 1.25 + Math.floor(i / 5) * 0.75; box(-7.79, -7.77, yy, yy + 0.55, zz, zz + 0.7, C.zettel[i % 5], { art: 'innen' }); }
  const plan = schild('DAS BRETT', 2.4, 0.5, { bg: '#ffd166', fg: '#2b3a55', rand: '#2b3a55', schrift: 'bold 150px system-ui' });
  plan.position.set(-7.76, 2.95, -9); plan.rotation.y = Math.PI / 2; schilder.push(plan);
  // Vitrine (Ostwand, hinter der Treppe)
  box(7.2, 7.88, 0, 0.75, -13.2, -9.6, C.holz, { art: 'innen', stoss: true }); box(7.2, 7.88, 1.98, 2.06, -13.24, -9.56, C.holz, { art: 'innen' });
  for (const z of [-13.2, -12.0, -10.8, -9.64]) box(7.2, 7.88, 0.75, 1.98, z, z + 0.04, C.holz, { art: 'innen', stoss: true });
  for (const z of [-13.1, -11.9, -10.72]) box(7.17, 7.2, 0.1, 0.68, z, z + 1.0, C.holzHell, { art: 'innen' });   // Türen unten
  box(7.84, 7.88, 0.75, 1.98, -13.2, -9.6, C.tafel, { art: 'innen' }); box(7.26, 7.84, 1.36, 1.38, -13.2, -9.6, C.schiefer, { art: 'innen' });
  box(7.2, 7.21, 0.76, 1.97, -13.2, -9.6, C.glas, { art: 'klar', stoss: true });
  { const BUNT = [C.gelb, C.metall, C.holzHell];   // Pokale, Medaillen, gerahmte Bilder
    for (let i = 0; i < 12; i++) { const z = -12.95 + i * 0.27 + Math.floor(i / 4) * 0.05, y = i % 2 ? 0.75 : 1.38, h = 0.22 + (i * 7 % 5) * 0.05, f = BUNT[i % 3];
      box(7.5, 7.62, y, y + 0.05, z - 0.06, z + 0.06, C.blauDunkel, { art: 'innen' }); box(7.545, 7.575, y + 0.05, y + h * 0.5, z - 0.015, z + 0.015, f, { art: 'innen' }); box(7.49, 7.63, y + h * 0.5, y + h, z - 0.07, z + 0.07, f, { art: 'innen' }); }
  }
  // Eingang von innen: Holzrahmen, offene Türflügel · Fensterbänke · Zierleiste unter der Decke
  for (const s of [-1, 1]) {
    box(Math.min(s * 2.28, s * 2.4), Math.max(s * 2.28, s * 2.4), 0.06, 3.0, -2.2, -1.8, C.holz);
    const zx = s * 2.42; box(zx - 0.03, zx + 0.03, 0.12, 2.42, -3.42, -3.3, C.holz, { art: 'innen', stoss: true }); box(zx - 0.03, zx + 0.03, 0.12, 2.42, -2.34, -2.22, C.holz, { art: 'innen', stoss: true });
    box(zx - 0.03, zx + 0.03, 2.3, 2.42, -3.3, -2.34, C.holz, { art: 'innen' }); box(zx - 0.03, zx + 0.03, 0.12, 0.42, -3.3, -2.34, C.holz, { art: 'innen' }); box(zx - 0.006, zx + 0.006, 0.42, 2.3, -3.3, -2.34, C.glas, { art: 'klar' });
    box(zx - s * 0.03 - 0.02, zx - s * 0.03 + 0.02, 0.9, 1.5, -3.2, -3.16, C.metall, { art: 'innen' });
    if (s < 0) box(s * 6 - 0.95, s * 6 + 0.95, 0.94, 1.0, -2.42, -2.17, C.gesims, { art: 'innen' });
    box(s * 6 - 0.04, s * 6 + 0.04, 1.0, 2.7, -2.12, -1.9, C.gesims); box(s * 6 - 0.8, s * 6 + 0.8, 1.98, 2.04, -2.1, -1.92, C.gesims);
  }
  box(-2.4, 2.4, 2.94, 3.05, -2.2, -1.8, C.holz);
  for (const [x0, x1, z0, z1] of [[-7.9, 7.9, -2.26, -2.17], [-7.9, -7.82, -13.65, -2.26], [7.82, 7.9, -13.65, -2.26]]) box(x0, x1, 3.46, 3.6, z0, z1, C.gesims, { art: 'innen' });
  for (const [z0, z1] of [[-6.4, -3.7], [-13.65, -11.6]]) box(-7.9, -7.84, 0.1, 0.24, z0, z1, C.sockelLeiste, { art: 'innen' });
  box(-7.9, -2.5, 0.1, 0.24, -2.23, -2.17, C.sockelLeiste, { art: 'innen' }); box(2.5, 4.8, 0.1, 0.24, -2.23, -2.17, C.sockelLeiste, { art: 'innen' });
  box(-1.9, 1.9, 0.1, 0.112, -4.0, -2.35, new THREE.Color('#4a4f58'), { art: 'innen', ober: ART.glatt });   // Fußmatte
  for (let i = 0; i < 15; i++) box(-1.8, 1.8, 0.112, 0.118, -3.94 + i * 0.106, -3.9 + i * 0.106, new THREE.Color('#61666f'), { art: 'innen', ober: ART.glatt });
  box(-8, 8, 0.1, 0.104, -14.05, -13.95, C.metall, { art: 'innen' });   // Metallschiene zum Gang
  // Wegweiser in der Halle
  const weg = schild('Gang  ·  Säle · CDI · WC\nSekretariat · SePAS · Kantine', 3.6, 0.9, { bg: '#2b3a55', schrift: 'bold 66px system-ui' });
  weg.position.set(0, 2.75, -13.2); schilder.push(weg);   // Text unten neu gesetzt
  box(-1.5, -1.46, 3.2, DECKE, -13.24, -13.2, C.metallDunkel, { art: 'innen' }); box(1.46, 1.5, 3.2, DECKE, -13.24, -13.2, C.metallDunkel, { art: 'innen' });
  box(-1.85, 1.85, 2.28, 3.22, -13.26, -13.22, C.blauDunkel, { art: 'innen' });

  // ---- Gang: Spinde an beiden Seiten ----
  const spinde = (x0, x1, z, s) => {
    let i = 0;
    for (let x = x0; x < x1 - 0.5; x += 0.6, i++) {
      box(x + 0.02, x + 0.58, 0.1, 1.95, z, z + s * 0.5, C.spind[i % C.spind.length], { art: 'innen', stoss: true });
      box(x + 0.44, x + 0.5, 0.95, 1.25, z + s * 0.5, z + s * 0.52, C.spindGriff, { art: 'innen' });
      box(x + 0.12, x + 0.48, 1.6, 1.64, z + s * 0.5, z + s * 0.51, C.spindGriff, { art: 'innen' });
      box(x + 0.12, x + 0.48, 1.7, 1.74, z + s * 0.5, z + s * 0.51, C.spindGriff, { art: 'innen' });
    }
  };
  spinde(-28.4, -22.2, -17.9, 1); spinde(-19.8, -10.2, -17.9, 1); spinde(-7.8, 1.6, -17.9, 1); spinde(4.4, 12.6, -17.9, 1); spinde(15.4, 23.2, -17.9, 1);
  spinde(-28.4, -22.2, -14.1, -1); spinde(-19.6, -13, -14.1, -1); spinde(13.4, 23.6, -14.1, -1);

  // ---- Saal 1.04 (x −29.8 … −16, z −29.8 … −18): Tafel an der Westwand, Pulte in Reihen ----
  const saal = (x0, x1, z0, z1, name) => {
    box(x0 + 0.05, x0 + 0.12, 1.0, 2.4, z0 + 2.5, z1 - 2.5, C.tafelRahmen, { art: 'innen' });
    box(x0 + 0.12, x0 + 0.16, 1.06, 2.34, z0 + 2.6, z1 - 2.6, C.tafel, { art: 'innen' });
    box(x0 + 0.12, x0 + 0.32, 0.98, 1.02, z0 + 2.6, z1 - 2.6, C.tafelRahmen, { art: 'innen' });
    P('moebel/Desk', x0 + 2.0, (z0 + z1) / 2 + 2.6, -Math.PI / 2, { h: 0.78, fest: true });
    P('moebel/OfficeChair', x0 + 1.15, (z0 + z1) / 2 + 2.6, Math.PI / 2, { h: 1.05 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = x0 + 5 + r * 2.1, z = z0 + 2.6 + c * 3.4;
      for (const dz of [-0.62, 0.62]) {
        box(x - 0.32, x + 0.32, 0.72, 0.76, z + dz - 0.58, z + dz + 0.58, C.holzHell, { art: 'innen' });
        B.teile.rund.push(tischgestell(x, z + dz));   // Rohrgestell statt Seitenplatten
        stuhl(B, x + 0.62, z + dz, -Math.PI / 2, C.stuhl[(r + c) % C.stuhl.length]);
      }
      B.kasten.push({ x0: x - 0.34, x1: x + 0.34, z0: z - 1.22, z1: z + 1.22, y0: 0, y1: 0.8 });
    }
    // Ausstattung, die einen Klassensaal bewohnt wirken lässt (Rockstar-Regel: jeder Raum erzählt, wer ihn benutzt)
    const RAD = new THREE.Color('#eef0f2'), FENSTERBANK = new THREE.Color('#e8e2d6'), SOCKEL = new THREE.Color('#7d8a8c');
    for (let x = -26; x <= 26.01; x += 4) {
      if (x - 0.8 < x0 || x + 0.8 > x1) continue;
      box(x - 0.95, x + 0.95, 0.96, 1.02, z0, z0 + 0.3, FENSTERBANK, { art: 'innen' });                               // Fensterbank
      box(x - 0.7, x + 0.7, 0.22, 0.78, z0 + 0.05, z0 + 0.14, RAD, { art: 'innen' });                                   // Heizkörper
      for (let k = -0.65; k <= 0.66; k += 0.1) box(x + k - 0.02, x + k + 0.02, 0.22, 0.78, z0 + 0.14, z0 + 0.17, RAD, { art: 'innen', kanten: 0.88 });
    }
    P('mk/pottedPlant', (x0 + x1) / 2 + 2, z0 + 0.2, 0, { h: 0.55, y: 1.02 });
    // Sockelleiste rundum
    box(x0, x1, 0.1, 0.2, z1 - 0.04, z1, SOCKEL, { art: 'innen' }); box(x0, x1, 0.1, 0.2, z0, z0 + 0.04, SOCKEL, { art: 'innen' }); box(x1 - 0.04, x1, 0.1, 0.2, z0, z1, SOCKEL, { art: 'innen' });
    // Garderobe an der Tür-Wand: Hakenleiste mit Jacken und einem Turnbeutel
    const gx = name.includes('1.04') ? x0 + 2.6 : x1 - 1.55, JACKE = ['#2b3a55', '#c0392b', '#3fa66b', '#e9b949', '#6b4e8a'];
    box(gx - 1.4, gx + 1.4, 1.62, 1.72, z1 - 0.06, z1 - 0.02, C.holz, { art: 'innen' });
    for (let i = 0; i < 5; i++) { const hx = gx - 1.1 + i * 0.55; box(hx - 0.02, hx + 0.02, 1.6, 1.66, z1 - 0.14, z1 - 0.06, C.metall, { art: 'innen' });
      if (i !== 2) box(hx - 0.2, hx + 0.2, 0.9 + (i % 2) * 0.12, 1.62, z1 - 0.2, z1 - 0.07, new THREE.Color(JACKE[i % JACKE.length]), { art: 'innen', kanten: 0.8 }); }
    // Rückwand: niedriger Schrank mit Ordnern und Ablagekörben
    box(x1 - 0.5, x1 - 0.05, 0.1, 0.95, z0 + 1.2, z0 + 5.4, new THREE.Color('#d8cbb4'), { art: 'innen', stoss: true });
    for (let i = 0; i < 14; i++) { const zz = z0 + 1.35 + i * 0.28; box(x1 - 0.42, x1 - 0.12, 0.95, 1.27 + (i % 3) * 0.02, zz, zz + 0.07, new THREE.Color(['#c0392b', '#2f6db0', '#e9b949', '#3fa66b', '#2b3a55'][i % 5]), { art: 'innen' }); }
    for (let i = 0; i < 3; i++) box(x1 - 0.45, x1 - 0.1, 0.95 + i * 0.001, 1.05, z0 + 4.4 + i * 0.32 - 0.13, z0 + 4.4 + i * 0.32 + 0.13, new THREE.Color(['#2fb8a8', '#e85d75', '#f2c230'][i]), { art: 'innen' });
    // Beamer an der Decke, Leinwand-Kasten über der Tafel, Mülleimer
    const mz = (z0 + z1) / 2;
    box(x0 + 4.4, x0 + 4.9, DECKE - 0.45, DECKE - 0.25, mz - 0.3, mz + 0.3, new THREE.Color('#f2f2f2'), { art: 'innen' }); box(x0 + 4.6, x0 + 4.7, DECKE - 0.25, DECKE, mz - 0.04, mz + 0.04, C.metall, { art: 'innen' });
    box(x0 + 4.38, x0 + 4.4, DECKE - 0.39, DECKE - 0.31, mz - 0.06, mz + 0.06, new THREE.Color('#3a3f4a'), { art: 'innen' });
    box(x0 + 0.12, x0 + 0.3, 2.62, 2.78, z0 + 2.4, z1 - 2.4, new THREE.Color('#e9ecef'), { art: 'innen' });
    box(x0 + 2.6, x0 + 2.9, 0.1, 0.5, mz - 1.0, mz - 0.7, new THREE.Color('#4a5563'), { art: 'innen' });
    // Tafel: Schwamm, Kreide, Lineal
    box(x0 + 0.18, x0 + 0.28, 1.02, 1.07, mz - 1.4, mz - 1.2, new THREE.Color('#e9b949'), { art: 'innen' });
    for (let i = 0; i < 3; i++) box(x0 + 0.2, x0 + 0.23, 1.02, 1.04, mz + 0.4 + i * 0.12, mz + 0.48 + i * 0.12, new THREE.Color(['#ffffff', '#f6c1d4', '#9fd0e6'][i]), { art: 'innen' });
    const s = schild(name, 1.0, 0.36, { bg: '#2b3a55', schrift: 'bold 110px system-ui' });
    return s;
  };
  const s104 = saal(-29.8, -16, -29.8, -18, 'Saal 1.04'); s104.position.set(-21, 2.85, -17.85); schilder.push(s104);
  P('mk/pottedPlant', -16.8, -29, 0, { h: 1.2 }); P('moebel/ShortCloset', -17.2, -19, Math.PI, { h: 1.1, fest: true });
  const s106 = saal(8, 20, -29.8, -18, 'Saal 1.06'); s106.position.set(14, 2.85, -17.85); schilder.push(s106);
  // Bibliothek / CDI
  { const sb = schild('CDI · Bibliothèque', 1.6, 0.36, { bg: '#3d5a52', schrift: 'bold 96px system-ui' }); sb.position.set(-9, 2.85, -17.85); schilder.push(sb);
    regal(B, -15.6, -4.4, -29.8, 1);                 // lange Regalwand an der Nordwand
    regal(B, -15.8, -15.8, -27.4, 0, -20.6);         // Regal längs der Westwand
    regal(B, -12.6, -10.0, -25.6, 1); regal(B, -12.6, -10.0, -25.6, -1);   // freistehendes Doppelregal
    P('eigen/sofaBlau', -6.2, -20.2, Math.PI, { fest: true }); P('eigen/couchtisch', -6.2, -21.4, 0, {});
    box(-10.4, -8.6, 0.72, 0.77, -23.4, -21.4, C.holzHell, { art: 'innen' }); for (const [lx, lz] of [[-10.3, -23.3], [-8.7, -23.3], [-10.3, -21.5], [-8.7, -21.5]]) box(lx - 0.03, lx + 0.03, 0.08, 0.72, lz - 0.03, lz + 0.03, C.metall, { art: 'innen' });
    B.kasten.push({ x0: -10.4, x1: -8.6, z0: -23.4, z1: -21.4, y0: 0, y1: 0.8 });
    stuhl(B, -11.0, -22.9, Math.PI / 2, C.stuhl[1]); stuhl(B, -11.0, -21.9, Math.PI / 2, C.stuhl[2]); stuhl(B, -8.0, -22.9, -Math.PI / 2, C.stuhl[0]); stuhl(B, -8.0, -21.9, -Math.PI / 2, C.stuhl[4]);
    box(-5.4, -3.0, 0, 1.0, -27.4, -26.8, C.theke, { art: 'innen', stoss: true }); box(-5.5, -2.9, 1.0, 1.07, -27.5, -26.7, C.thekeOben, { art: 'innen' });   // Ausleihe (Mme Laurent, Lernstation)
    P('mk/pottedPlant', -2.8, -29, 0, { h: 1.3 }); P('innen/Carpet_1', -6.2, -21.4, 0, { s: 3.2 });
    // Leseecke an der Ostwand: zwei Sessel, Stehlampe, gestreifter Teppich – der ruhigste Platz der Schule
    P('kk/rug_rectangle_stripes_A', -3.9, -23.9, Math.PI / 2, { s: 2.6 });
    P('eigen/sesselGelb', -2.85, -23.2, -Math.PI / 2, { fest: true }); P('eigen/sesselBlau', -2.85, -24.6, -Math.PI / 2, { fest: true });
    P('eigen/stehlampe', -2.7, -21.7, 0, { h: 1.65, fest: 0.2 }); P('kk/cactus_medium_A', -2.7, -25.9, 0, { h: 0.5 }); }
  // Lehrerzimmer (Umbau 3.12.2026: offen): großer Tisch, Laptop mit der Lehrer-Ansicht, Regal, Kaffeemaschine, Pinnwand
  { const sl = schild('Salle des profs', 1.4, 0.36, { bg: '#6b4e8a', schrift: 'bold 100px system-ui' }); sl.position.set(3, 2.85, -17.85); schilder.push(sl);
    const holz = C.tischPlatte || C.holz, hex = (h) => new THREE.Color(h);
    box(0.4, 5.6, 0.72, 0.78, -25.2, -22.8, holz, { art: 'innen' });                                                     // Konferenztisch
    for (const [x, z] of [[0.6, -25.0], [5.4, -25.0], [0.6, -23.0], [5.4, -23.0]]) box(x - 0.04, x + 0.04, 0.05, 0.72, z - 0.04, z + 0.04, C.metall, { art: 'innen' });
    B.kasten.push({ x0: 0.4, x1: 5.6, z0: -25.2, z1: -22.8, y0: 0, y1: 0.8 });
    for (let i = 0; i < 4; i++) { stuhl(B, 1.1 + i * 1.3, -26.0, 0, C.stuhl[i % C.stuhl.length]); stuhl(B, 1.1 + i * 1.3, -22.0, Math.PI, C.stuhl[(i + 1) % C.stuhl.length]); }
    box(2.7, 3.3, 0.78, 0.8, -24.25, -23.85, hex('#2b2f3a'), { art: 'innen' });                                           // Laptop (Lehrer-Ansicht)
    box(2.72, 3.28, 0.8, 1.12, -24.27, -24.23, hex('#3a4f7a'), { art: 'licht' });
    box(7.4, 7.9, 0, 1.9, -29.4, -26.0, C.holz, { art: 'innen', stoss: true });                                          // Regal mit Ordnern
    for (let i = 0; i < 9; i++) box(7.35, 7.42, 1.0 + (i % 3) * 0.3, 1.26 + (i % 3) * 0.3, -29.2 + Math.floor(i / 3) * 1.1, -28.6 + Math.floor(i / 3) * 1.1, hex(['#c0392b', '#2f6db0', '#e9b949', '#3fa66b'][i % 4]), { art: 'innen' });
    box(-1.7, -0.9, 0, 0.95, -29.6, -28.9, C.holz, { art: 'innen', stoss: true }); box(-1.55, -1.05, 0.95, 1.35, -29.5, -29.1, hex('#2b2b33'), { art: 'innen' });   // Kaffeemaschine
    P('mk/pottedPlant', 7.4, -19.0, 0, { h: 1.3 }); }
  // WC
  { const sw = schild('WC', 0.6, 0.36, { bg: '#2b3a55', schrift: 'bold 140px system-ui' }); sw.position.set(24, 2.85, -17.85); schilder.push(sw);
    for (let i = 0; i < 3; i++) { P('innen/Bathroom_Sink', 21.2 + i * 1.6, -29.3, 0, { h: 0.95 }); P('innen/Bathroom_Mirror1', 21.2 + i * 1.6, -29.6, 0, { h: 0.8, y: 1.3 }); box(20.92 + i * 1.6, 21.48 + i * 1.6, 1.34, 2.06, -29.64, -29.62, C.glas, { art: 'glas' }); }
    for (let i = 0; i < 3; i++) box(26 + i * 1.25, 26.08 + i * 1.25, 0.1, 2.1, -29.8, -26.5, C.spind[1], { art: 'innen', stoss: true }); }
  // Sekretariat (x −29.8 … −16, z −14 … −2): Theke mit Fenster zum Gang
  { const ss = schild('Secrétariat', 1.4, 0.36, { bg: '#2b3a55', schrift: 'bold 100px system-ui' }); ss.position.set(-21, 2.85, -14.15); ss.rotation.y = Math.PI; schilder.push(ss);
    box(-25, -17, 0, 1.05, -11.2, -10.6, C.theke, { art: 'innen', stoss: true }); box(-25.1, -16.9, 1.05, 1.12, -11.3, -10.5, C.thekeOben, { art: 'innen' });
    P('moebel/Desk', -21, -8, 0, { h: 0.78, fest: true }); P('moebel/OfficeChair', -21, -7.2, Math.PI, { h: 1.05 });
    P('mk/bookcaseClosedWide', -29.5, -6.4, Math.PI / 2, { h: 1.9, fest: true }); P('mk/sideTableDrawers', -29.4, -9, Math.PI / 2, { h: 0.8, fest: true });
    P('mk/pottedPlant', -17, -3, 0, { h: 1.3 }); stuhl(B, -23.5, -12.6, 0, C.stuhl[0]); stuhl(B, -22.3, -12.6, 0, C.stuhl[1]);
    P('kk/cabinet_medium_decorated', -16.6, -6.4, -Math.PI / 2, { h: 1.75, fest: true }); P('kk/lamp_table', -21.5, -8.1, 0, { h: 0.42, y: 0.78 });
    P('kk/cactus_small_A', -18.2, -10.9, 0, { h: 0.28, y: 1.12 }); P('kk/book_set', -23.8, -10.9, 0, { h: 0.22, y: 1.12 }); P('kk/pictureframe_medium', -24, -2.14, Math.PI, { s: 0.6, y: 1.5 }); }
  // SePAS (Beratung) x −16 … −8
  { const sp = schild('SePAS', 0.9, 0.36, { bg: '#2fb8a8', schrift: 'bold 120px system-ui' }); sp.position.set(-12, 2.85, -14.15); sp.rotation.y = Math.PI; schilder.push(sp);
    P('innen/Couch_Medium1', -12, -3.2, Math.PI, { h: 0.85, fest: true }); P('eigen/couchtisch', -12, -5.4, 0, {}); P('innen/Carpet_1', -12, -5.2, 0, { s: 2.8 });
    P('eigen/sesselGruen', -14.5, -6.0, Math.PI / 2, { fest: true }); P('mk/pottedPlant', -9, -12.8, 0, { h: 1.3 });
    // Ein Raum, in dem man reden möchte: Sessel, Stehlampe, Bilder, Regal mit Büchern, Kaktus auf dem Tisch
    P('eigen/sesselGelb', -9.6, -6.2, -Math.PI / 2, { fest: true }); P('eigen/stehlampe', -9.0, -3.2, 0, { h: 1.65, fest: 0.2 });
    P('kk/shelf_B_small_decorated', -15.62, -9.6, Math.PI / 2, { h: 0.75, y: 1.15 }); P('kk/shelf_B_small_decorated', -15.62, -11.2, Math.PI / 2, { h: 0.75, y: 1.6 });
    P('kk/cactus_small_A', -12.2, -5.4, 0, { h: 0.25, y: 0.45 }); }
  // Kantine (x 8 … 29.8, z −14 … −2): Ausgabe-Theke an der Ostwand, Tische
  { const sk = schild('Cantine', 1.2, 0.36, { bg: '#d9693f', schrift: 'bold 110px system-ui' }); sk.position.set(18.5, 2.85, -14.15); sk.rotation.y = Math.PI; schilder.push(sk);
    box(25.2, 26.2, 0, 1.0, -13.4, -4.2, C.theke, { art: 'innen', stoss: true }); box(25.1, 26.3, 1.0, 1.08, -13.5, -4.1, C.metall, { art: 'innen' });
    box(26.2, 29.6, 0, 1.0, -13.6, -13.2, C.theke, { art: 'innen', stoss: true });
    box(25.25, 26.15, 1.08, 1.4, -13.2, -4.4, C.glas, { art: 'glas' });
    box(23.4, 25.0, 0.95, 1.0, -13.4, -4.2, C.metallDunkel, { art: 'innen' });   // Tablett-Schiene
    const essen = ['essen/Apple', 'essen/Banana', 'essen/Bread', 'essen/Croissant', 'essen/Fries', 'essen/Cheeseburger', 'essen/CookingPot_Soup', 'essen/Bottle1', 'essen/Donut1', 'essen/ChocolateBar'];
    essen.forEach((m, i) => P(m, 25.7, -12.6 + i * 0.9, 0, { h: m.includes('Pot') ? 0.3 : m.includes('Bottle') ? 0.28 : 0.12, y: 1.08 }));
    const menue = schild('Menu du jour\nPâtes · Salade · Fruit', 2.6, 1.1, { bg: '#2f4f45', schrift: 'bold 52px system-ui', rand: '#ffffff' });
    menue.position.set(29.55, 2.2, -8.8); menue.rotation.y = -Math.PI / 2; schilder.push(menue);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      if (PAUSE_ECKE(r, c)) continue;   // Westhälfte: Pausenraum (pausenraum.js)
      const x = 11.5 + r * 4.4, z = -10.6 + c * 5.2;
      box(x - 0.5, x + 0.5, 0.72, 0.77, z - 1.1, z + 1.1, C.tischPlatte, { art: 'innen' });
      for (const [lx, lz] of [[-0.42, -1.0], [0.42, -1.0], [-0.42, 1.0], [0.42, 1.0]]) box(x + lx - 0.03, x + lx + 0.03, 0.08, 0.72, z + lz - 0.03, z + lz + 0.03, C.metall, { art: 'innen' });
      B.kasten.push({ x0: x - 0.5, x1: x + 0.5, z0: z - 1.1, z1: z + 1.1, y0: 0, y1: 0.8 });
      for (const [dx, dz, rot] of [[-0.75, -0.5, Math.PI / 2], [-0.75, 0.5, Math.PI / 2], [0.75, -0.5, -Math.PI / 2], [0.75, 0.5, -Math.PI / 2]]) stuhl(B, x + dx, z + dz, rot, C.stuhl[(r * 2 + c + (dx > 0 ? 1 : 0)) % C.stuhl.length]);
    }
    P('mk/pottedPlant', 9, -3, 0, { h: 1.3 }); P('mk/pottedPlant', 22.6, -3, 0, { h: 1.3 });
    const hex = (h) => new THREE.Color(h);
    // Pausenraum (pausenraum.js): feste Unterbauten von Tischkicker und Billard (Tische, Stangen, Kugeln: kicker3d.js, billard.js)
    { const K = KICKER_TISCH, Bi = BILLARD_TISCH;
      box(K.x - 0.64, K.x + 0.64, 0, 0.74, K.z - 0.36, K.z + 0.36, hex('#4a3122'), { stoss: true });
      box(Bi.x - 0.9, Bi.x + 0.9, 0, 0.6, Bi.z - 0.45, Bi.z + 0.45, hex('#3a2418'), { stoss: true }); }
    // Spielautomat „Kevin rennt“ (arcade.js) an der Nordwand: Gehäuse, Bildschirm, Knöpfe, Schild
    { const AX = ARCADE.x, AZ = ARCADE.z;
      box(AX - 0.38, AX + 0.38, 0, 1.75, AZ - 0.3, AZ + 0.3, hex('#2b2f4a'), { stoss: true });
      box(AX - 0.4, AX + 0.4, 1.75, 1.95, AZ - 0.32, AZ + 0.32, hex('#ff7ac8'));
      box(AX - 0.3, AX + 0.3, 1.05, 1.55, AZ + 0.3, AZ + 0.31, hex('#7CFC9A'), { art: 'licht' });
      box(AX - 0.36, AX + 0.36, 0.9, 0.98, AZ + 0.3, AZ + 0.46, hex('#3a3f4b'));
      for (const [dx, c] of [[-0.18, '#e85d75'], [0, '#ffd166'], [0.18, '#5ec8ff']]) box(AX + dx - 0.035, AX + dx + 0.035, 0.98, 1.0, AZ + 0.36, AZ + 0.43, hex(c));
      const t = schild('KEVIN RENNT', 0.74, 0.16, { bg: '#2b2f4a', fg: '#ffd166', rand: '#ff7ac8', schrift: 'bold 72px system-ui' }); t.position.set(AX, 1.85, AZ + 0.33); schilder.push(t); }
    // Küche (KayKit Restaurant Bits, CC0): Arbeitsplatte, Spüle, Herd, Kühlschrank an der Ostwand – man sieht über die Theke hinein
    const KX = 28.9, KR = -Math.PI / 2;
    P('kk/kitchencounter_straight_A_backsplash', KX, -9.0, KR, { h: 1.1, fest: true });
    P('kk/kitchencounter_sink_backsplash', KX, -7.16, KR, { h: 1.65, fest: true });
    P('kk/stove_multi_decorated', KX, -5.32, KR, { h: 1.58, fest: true });
    P('kk/fridge_A_decorated', KX, -3.4, KR, { h: 2.25, fest: true });
    P('kk/pot_large', KX - 0.1, -9.25, 0.3, { h: 0.42, y: 0.92 }); P('kk/cuttingboard', KX - 0.25, -8.55, 0.2, { s: 0.55, y: 0.92 });
    P('kk/dishrack_plates', 27.0, -13.1, 0, { h: 0.55, y: 0.94 });
    P('kk/crate_tomatoes', 27.0, -11.6, 0.1, { h: 0.42, fest: true }); P('kk/crate_carrots', 27.0, -12.4, -0.1, { h: 0.42, fest: true });
    P('kk/crate_potatoes', 27.05, -12.0, 0.2, { h: 0.4, y: 0.42 });
    for (let i = 0; i < 4; i++) P('kk/plate', 25.7, -4.6 + i * 0.001, 0, { s: 0.26, y: 1.08 + i * 0.025 });   // Tellerstapel an der Ausgabe
    P('kk/bowl', 25.7, -5.2, 0, { s: 0.2, y: 1.08 }); P('kk/ketchup', 25.6, -13.0, 0, { h: 0.2, y: 1.08 }); P('kk/mustard', 25.8, -13.0, 0, { h: 0.2, y: 1.08 }); }

  R('halle', 'Eingangshalle', -8, 8, -14, -2);
  R('gang', 'Gang', -30, 30, -18, -14);
  R('saal104', 'Saal 1.04', -30, -16, -30, -18);
  R('cdi', 'CDI · Bibliothek', -16, -2, -30, -18);
  R('profs', 'Salle des profs', -2, 8, -30, -18);
  R('saal106', 'Saal 1.06', 8, 20, -30, -18);
  R('wc', 'WC', 20, 30, -30, -18);
  R('sekretariat', 'Sekretariat', -30, -16, -14, -2);
  R('sepas', 'SePAS', -16, -8, -14, -2);
  R('kantine', 'Kantine', 8, 30, -14, -2);

  // ================= Turnhalle (Osten): x 34 … 58, z −30 … −6, modern =================
  { const GX0 = 34, GX1 = 58, GZ0 = -30, GZ1 = -6, GH = 7.5;
    const tuer = [{ von: 44.8, bis: 47.2, unten: 0, oben: 2.8 }];
    const band = []; for (let x = 36; x < 56; x += 3.2) band.push({ von: x, bis: x + 2.2, unten: 4.6, oben: 6.6 });
    wand('x', GZ1, GX0, GX1, 0, GH, D, C.modern, [...tuer, ...band], { stoss: true });
    wand('x', GZ0, GX0, GX1, 0, GH, D, C.modern, band, { stoss: true });
    wand('z', GX0, GZ0, GZ1, 0, GH, D, C.modern, [{ von: -20, bis: -14, unten: 4.6, oben: 6.6 }], { stoss: true });
    box(GX0 - 0.04, GX0 + 0.04, 4.6, 6.6, -20, -14, C.glas, { art: 'glas' });
    wand('z', GX1, GZ0, GZ1, 0, GH, D, C.modern, [], { stoss: true });
    for (const o of band) { box(o.von, o.bis, o.unten, o.oben, GZ1 - 0.04, GZ1 + 0.04, C.glas, { art: 'glas' }); box(o.von, o.bis, o.unten, o.oben, GZ0 - 0.04, GZ0 + 0.04, C.glas, { art: 'glas' }); }
    box(GX0 - 0.4, GX1 + 0.4, GH, GH + 0.5, GZ0 - 0.4, GZ1 + 0.4, C.metallDunkel);
    box(GX0 - 0.2, 44.72, 0, 1.0, GZ1 + 0.1, GZ1 + 0.25, C.holz); box(47.28, GX1 + 0.2, 0, 1.0, GZ1 + 0.1, GZ1 + 0.25, C.holz);   // Holzsockel, an der Tür unterbrochen
    for (const x of [44.72, 47.2]) box(x, x + 0.08, 0, 2.8, GZ1 - 0.2, GZ1 + 0.27, C.metallDunkel); box(44.72, 47.28, 2.72, 2.8, GZ1 - 0.2, GZ1 + 0.27, C.metallDunkel); box(44.8, 47.2, 0, 0.075, GZ1 - D, GZ1 + D, C.beton, { art: 'innen' });   // Türrahmen
    box(44, 48, 2.8, 3.1, -6, -4.6, C.metallDunkel);
    const st = schild('Hall des sports', 3.2, 0.6, { bg: '#2b3a55', schrift: 'bold 110px system-ui' }); st.position.set(46, 3.6, -5.8); schilder.push(st);
    // --- Boden: helles Sportparkett, darauf drei Spielfelder in eigenen Farben (wie in echten Schulhallen)
    const I0 = GX0 + D / 2, I1 = GX1 - D / 2, J0 = GZ0 + D / 2, J1 = GZ1 - D / 2;
    box(I0, I1, 0.06, 0.085, J0, J1, C.bodenSport, { art: 'innen' });
    boeden.push({ x0: I0, x1: I1, z0: J0, z1: J1, sport: true });
    // Spielfeldlinien als gemalte Folie über dem Parkett (glatte Kreise statt Klötzchen)
    const MZ = -18;
    { const N = 2048, W = I1 - I0, T = J1 - J0, cv = document.createElement('canvas'); cv.width = cv.height = N;
      const g = cv.getContext('2d'), px = (x) => (x - I0) / W * N, pz = (z) => (z - J0) / T * N, m = N / W;
      const strich = (f, w = 0.06) => { g.strokeStyle = f; g.lineWidth = w * m; };
      const BLAU = 'rgba(47,109,176,0.92)', WEISS = '#f7f5ee', GELB = '#f2c230', ROT = '#d9523c';
      const BX0 = 35.2, BX1 = 56.8, BZ0 = -27, BZ1 = -9;
      // Farbflächen
      g.fillStyle = BLAU; g.beginPath(); g.arc(px(46), pz(MZ), 1.8 * m, 0, Math.PI * 2); g.fill();
      for (const [bx, s] of [[BX0, 1], [BX1, -1]]) { g.fillRect(px(Math.min(bx, bx + 5.8 * s)), pz(MZ - 2.45), 5.8 * m, 4.9 * m); }
      // Basketball (weiß)
      strich(WEISS); g.strokeRect(px(BX0), pz(BZ0), (BX1 - BX0) * m, (BZ1 - BZ0) * m);
      g.beginPath(); g.moveTo(px(46), pz(BZ0)); g.lineTo(px(46), pz(BZ1)); g.stroke();
      g.beginPath(); g.arc(px(46), pz(MZ), 1.8 * m, 0, Math.PI * 2); g.stroke();
      for (const [bx, s] of [[BX0, 1], [BX1, -1]]) {
        g.strokeRect(px(Math.min(bx, bx + 5.8 * s)), pz(MZ - 2.45), 5.8 * m, 4.9 * m);
        g.beginPath(); g.arc(px(bx + 5.8 * s), pz(MZ), 1.8 * m, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); g.stroke();
        g.setLineDash([0.3 * m, 0.25 * m]); g.beginPath(); g.arc(px(bx + 5.8 * s), pz(MZ), 1.8 * m, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? Math.PI * 1.5 : Math.PI / 2); g.stroke(); g.setLineDash([]);
        // Dreierlinie: gerade Stücke an den Seiten, Bogen um den Korb
        const kx = bx + 0.95 * s, r = 6.75, dz = 6.6, ang = Math.acos(dz / r);
        g.beginPath(); g.moveTo(px(bx), pz(MZ - dz)); g.lineTo(px(kx + s * r * Math.sin(ang)), pz(MZ - dz)); g.stroke();
        g.beginPath(); g.moveTo(px(bx), pz(MZ + dz)); g.lineTo(px(kx + s * r * Math.sin(ang)), pz(MZ + dz)); g.stroke();
        g.beginPath(); if (s > 0) g.arc(px(kx), pz(MZ), r * m, -(Math.PI / 2 - ang), Math.PI / 2 - ang); else g.arc(px(kx), pz(MZ), r * m, Math.PI / 2 + ang, Math.PI * 1.5 - ang); g.stroke();
      }
      // Volleyball (gelb)
      strich(GELB, 0.05); g.strokeRect(px(37), pz(MZ - 4.5), 18 * m, 9 * m);
      for (const x of [43, 49]) { g.beginPath(); g.moveTo(px(x), pz(MZ - 4.5)); g.lineTo(px(x), pz(MZ + 4.5)); g.stroke(); }
      // Badminton (rot): vier Felder
      strich('rgba(200,80,60,0.75)', 0.035);
      for (const cx of [40.6, 51.4]) for (const sz of [-1, 1]) { const z0 = sz < 0 ? MZ - 6.7 : MZ + 0.1; g.strokeRect(px(cx - 3.05), pz(z0), 6.1 * m, 6.6 * m); }
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const folie = new THREE.Mesh(new THREE.PlaneGeometry(W, T), new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      folie.rotation.x = -Math.PI / 2; folie.position.set((I0 + I1) / 2, 0.104, (J0 + J1) / 2); folie.receiveShadow = true; folie.name = 'spielfeld'; gruppe.add(folie);
    }
    const WEISS = new THREE.Color('#f7f5ee');

    // --- Wände: Prallschutz aus hellem Holz bis 2,2 m, Fugen, Farbband darüber
    const PH = 2.2, PANEEL = new THREE.Color('#d6b689'), FUGE = new THREE.Color('#9b7a52'), BAND = new THREE.Color('#2fb8a8');
    const ohne = (a, b, l) => { let st = [[a, b]]; for (const [u, v] of l) st = st.flatMap(([p, q]) => (v <= p || u >= q) ? [[p, q]] : [[p, u], [v, q]].filter(([m, n]) => n - m > 0.02)); return st; };
    for (const [z, d, loch] of [[J0, 0.06, [[47.2, 51.2]]], [J1, -0.06, [[44.8, 47.2]]]]) {
      for (let x = I0; x < I1 - 0.01; x += 1.2) { const x1 = Math.min(I1, x + 1.2);
        for (const [p, q] of ohne(x, x1 - 0.015, loch)) box(p, q, 0, PH, Math.min(z, z + d), Math.max(z, z + d), PANEEL, { art: 'innen' });
        for (const [p, q] of ohne(x1 - 0.015, x1, loch)) box(p, q, 0, PH, Math.min(z, z + d * 1.2), Math.max(z, z + d * 1.2), FUGE, { art: 'innen' }); }
      for (const [p, q] of ohne(I0, I1, d < 0 ? loch : [])) box(p, q, PH, PH + 0.18, Math.min(z, z + d), Math.max(z, z + d), BAND, { art: 'innen' });
    }
    for (const [x, d] of [[I0, 0.06], [I1, -0.06]]) {
      for (let z = J0; z < J1 - 0.01; z += 1.2) { const z1 = Math.min(J1, z + 1.2);
        box(Math.min(x, x + d), Math.max(x, x + d), 0, PH, z, z1 - 0.015, PANEEL, { art: 'innen' }); box(Math.min(x, x + d * 1.2), Math.max(x, x + d * 1.2), 0, PH, z1 - 0.015, z1, FUGE, { art: 'innen' }); }
      box(Math.min(x, x + d), Math.max(x, x + d), PH, PH + 0.18, J0, J1, BAND, { art: 'innen' });
    }

    // --- Fenster: Rahmen, Sprossen, Bank; Westfenster ebenso
    const RAHMEN = new THREE.Color('#4a5563');
    for (const o of band) for (const z of [GZ1, GZ0]) {
      const zi = z === GZ1 ? z - D / 2 - 0.02 : z + D / 2 + 0.02, za = Math.min(zi, z), zb = Math.max(zi, z);
      for (const x of [o.von, (o.von + o.bis) / 2, o.bis]) box(x - 0.05, x + 0.05, o.unten, o.oben, za - 0.02, zb + 0.02, RAHMEN, { art: 'innen' });
      for (const y of [o.unten, 5.6, o.oben]) box(o.von, o.bis, y - 0.05, y + 0.05, za - 0.02, zb + 0.02, RAHMEN, { art: 'innen' });
    }
    for (const zz of [-20, -17, -14]) box(I0 - 0.04, I0 + 0.04, 4.6, 6.6, zz - 0.05, zz + 0.05, RAHMEN, { art: 'innen' });
    for (const y of [4.6, 5.6, 6.6]) box(I0 - 0.04, I0 + 0.04, y - 0.05, y + 0.05, -20, -14, RAHMEN, { art: 'innen' });

    // --- Decke: Stahlbinder quer, Lichtbänder dazwischen
    box(I0, I1, GH - 0.3, GH - 0.2, J0, J1, C.decke, { art: 'innen' });
    const STAHL = new THREE.Color('#6f7b8a');
    for (let x = 38; x <= 54; x += 4) { box(x - 0.12, x + 0.12, GH - 0.75, GH - 0.3, J0, J1, STAHL, { art: 'innen' }); box(x - 0.2, x + 0.2, GH - 0.8, GH - 0.72, J0, J1, STAHL, { art: 'innen' }); }
    for (let x = 36; x <= 56; x += 4) for (let z = -27; z <= -9; z += 3) box(x - 0.9, x + 0.9, GH - 0.36, GH - 0.3, z - 0.22, z + 0.22, C.licht, { art: 'licht' });

    // --- Körbe: Brett an zwei Auslegern von der Stirnwand, Ring mit Netz
    const GRAU = new THREE.Color('#5d6573'), ORANGE = new THREE.Color('#e0662e');
    for (const [w, s] of [[I0, 1], [I1, -1]]) {
      const bx = w + 1.6 * s, bmin = Math.min(bx, bx + 0.05 * s), bmax = Math.max(bx, bx + 0.05 * s);
      box(bmin, bmax, 2.9, 3.95, MZ - 0.9, MZ + 0.9, new THREE.Color('#f4f6f8'), { art: 'innen' });                 // Brett
      for (const y of [3.0, 3.85]) for (const dz of [-0.55, 0.55]) box(Math.min(w, bx), Math.max(w, bx), y - 0.04, y + 0.04, MZ + dz - 0.04, MZ + dz + 0.04, GRAU, { art: 'innen' });
      box(Math.min(w, w + 0.15 * s), Math.max(w, w + 0.15 * s), 2.8, 4.05, MZ - 0.7, MZ + 0.7, GRAU, { art: 'innen' });   // Wandplatte
      const fx = bx + 0.052 * s;   // Zielquadrat und Rand auf der Vorderseite
      box(Math.min(fx, fx + 0.006 * s), Math.max(fx, fx + 0.006 * s), 2.9, 3.95, MZ - 0.9, MZ + 0.9, ORANGE, { art: 'innen' });
      box(Math.min(fx, fx + 0.008 * s), Math.max(fx, fx + 0.008 * s), 2.95, 3.9, MZ - 0.85, MZ + 0.85, new THREE.Color('#f4f6f8'), { art: 'innen' });
      box(Math.min(fx, fx + 0.01 * s), Math.max(fx, fx + 0.01 * s), 3.08, 3.5, MZ - 0.3, MZ + 0.3, ORANGE, { art: 'innen' });
      box(Math.min(fx, fx + 0.012 * s), Math.max(fx, fx + 0.012 * s), 3.12, 3.46, MZ - 0.26, MZ + 0.26, new THREE.Color('#f4f6f8'), { art: 'innen' });
      const kx = bx + 0.38 * s;
      box(Math.min(bx, kx - 0.2 * s), Math.max(bx, kx - 0.2 * s), 3.03, 3.07, MZ - 0.04, MZ + 0.04, ORANGE, { art: 'innen' });
      // Ring und Netz: korb3d.js (echter Ring mit Physik für das Freiwurf-Spiel)
    }

    // --- Sprossenwand an der Ostwand (zwei Blöcke à vier Felder)
    const SPROSSE = new THREE.Color('#c99b5f');
    for (const z0 of [-28.6, -12.6]) for (let f = 0; f < 4; f++) {
      const za = z0 + f * 1.0, xa = I1 - 0.3, xb = I1 - 0.06;
      box(xa, xb, 0, 2.8, za, za + 0.07, SPROSSE, { art: 'innen', stoss: true }); box(xa, xb, 0, 2.8, za + 0.93, za + 1.0, SPROSSE, { art: 'innen', stoss: true });
      for (let y = 0.18; y < 2.75; y += 0.16) box(xa + 0.08, xa + 0.14, y, y + 0.045, za + 0.07, za + 0.93, SPROSSE, { art: 'innen' });
    }
    // Kletterseile am Binder
    for (const z of [-27.6, -27.0, -26.4]) box(53.96, 54.04, 0.7, GH - 0.75, z - 0.04, z + 0.04, new THREE.Color('#d8c49a'), { art: 'innen' });

    // --- Langbänke: Sitzbrett, zwei Böcke, Schwebebalken unten
    const BANK = new THREE.Color('#c58f55'), BANKFUSS = new THREE.Color('#8a5f37');
    const langbank = (x0, x1, z, quer = false) => {
      if (!quer) { box(x0, x1, 0.3, 0.35, z - 0.13, z + 0.13, BANK, { art: 'innen', stoss: true }); box(x0 + 0.1, x1 - 0.1, 0.06, 0.16, z - 0.05, z + 0.05, BANKFUSS, { art: 'innen' });
        for (const xx of [x0 + 0.4, x1 - 0.5]) box(xx, xx + 0.1, 0, 0.3, z - 0.18, z + 0.18, BANKFUSS, { art: 'innen' });
        for (let xx = x0 + 0.6; xx < x1 - 0.5; xx += 1.2) B.sitze.push({ x: xx, z: z + 0.05, rot: Math.PI, bank: true, h: 0.35 });
      } else { box(z - 0.13, z + 0.13, 0.3, 0.35, x0, x1, BANK, { art: 'innen', stoss: true }); box(z - 0.05, z + 0.05, 0.06, 0.16, x0 + 0.1, x1 - 0.1, BANKFUSS, { art: 'innen' });
        for (const zz of [x0 + 0.4, x1 - 0.5]) box(z - 0.18, z + 0.18, 0, 0.3, zz, zz + 0.1, BANKFUSS, { art: 'innen' });
        for (let zz = x0 + 0.6; zz < x1 - 0.5; zz += 1.2) B.sitze.push({ x: z + 0.05, z: zz, rot: Math.PI / 2, bank: true, h: 0.35 });
      }
    };
    langbank(36, 40, J1 - 0.5); langbank(40.4, 44.4, J1 - 0.5); langbank(48, 52, J1 - 0.5); langbank(52.4, 56.4, J1 - 0.5);
    langbank(-16.4, -12.4, I0 + 0.55, true);

    // --- Matten: großer Weichboden (blau) und ein Stapel Turnmatten, kleiner Kasten
    box(I0 + 0.1, I0 + 2.1, 0.1, 0.5, J0 + 0.1, J0 + 3.1, new THREE.Color('#2f6db0'), { art: 'fest', stoss: true });
    box(I0 + 0.12, I0 + 2.08, 0.5, 0.52, J0 + 0.12, J0 + 3.08, new THREE.Color('#3b7cc4'), { art: 'innen' });
    const MATTE = ['#3d4b63', '#4a5a76', '#3d4b63', '#4a5a76', '#3d4b63'];
    MATTE.forEach((f, i) => box(40.2, 42.2, 0.1 + i * 0.08, 0.17 + i * 0.08, J0 + 0.2, J0 + 1.2, new THREE.Color(f), { art: 'innen', stoss: i === 0 }));
    for (let i = 0; i < 4; i++) box(GX0 + 3 + i * 0.6, GX0 + 3.5 + i * 0.6, 0.1, 0.45 + i * 0.45, GZ0 + 0.3, GZ0 + 1.6, C.holzHell, { art: 'innen', stoss: true });
    // Sprungkasten (Holzteile, Lederdeckel)
    for (let i = 0; i < 4; i++) box(44 - i * 0.03, 45.4 + i * 0.03, 0.1 + i * 0.22, 0.31 + i * 0.22, J0 + 0.4 - i * 0.02, J0 + 1.3 + i * 0.02, C.holzHell, { art: 'innen', stoss: i === 0, kanten: 0.82 });
    box(43.95, 45.45, 0.98, 1.08, J0 + 0.42, J0 + 1.28, new THREE.Color('#d9c7a3'), { art: 'innen' });

    // --- Ballwagen mit Bällen, ein paar Bälle am Boden, Hütchen
    box(51.2, 52.6, 0.1, 0.16, J0 + 0.3, J0 + 1.1, C.metallDunkel, { art: 'innen', stoss: true });
    for (const [xx, zz] of [[51.22, J0 + 0.32], [52.52, J0 + 0.32], [51.22, J0 + 1.02], [52.52, J0 + 1.02]]) box(xx, xx + 0.06, 0.16, 1.0, zz, zz + 0.06, C.metall, { art: 'innen' });
    for (const y of [0.55, 1.0]) { box(51.2, 52.6, y, y + 0.03, J0 + 0.3, J0 + 0.33, C.metall, { art: 'innen' }); box(51.2, 52.6, y, y + 0.03, J0 + 1.07, J0 + 1.1, C.metall, { art: 'innen' }); }
    { const ballGeo = new THREE.SphereGeometry(0.12, 14, 10), BALL = { orange: new THREE.MeshLambertMaterial({ color: '#e0662e' }), weiss: new THREE.MeshLambertMaterial({ color: '#f2efe6' }), gelb: new THREE.MeshLambertMaterial({ color: '#f2c230' }) };
      const baelle = [];
      for (let i = 0; i < 10; i++) baelle.push([51.38 + (i % 5) * 0.26, 0.3 + Math.floor(i / 5) * 0.23, J0 + 0.55 + (i % 2) * 0.28, i % 3 ? 'orange' : 'weiss']);
      baelle.push([47.5, 0.22, -21.4, 'orange'], [39.2, 0.22, -11.2, 'weiss'], [52.8, 0.22, -14.6, 'gelb']);
      for (const [x, y, z, f] of baelle) { const m = new THREE.Mesh(ballGeo, BALL[f]); m.position.set(x, y, z); m.castShadow = true; if (z > -28 && z < -8) m.name = 'hallenkram'; gruppe.add(m); }
    }
    { const hut = new THREE.ConeGeometry(0.11, 0.24, 14), hm = new THREE.MeshLambertMaterial({ color: '#f07a2a' }), fuss = new THREE.CylinderGeometry(0.15, 0.15, 0.02, 14);
      for (const [x, z] of [[40, -22], [40, -14], [52, -22], [52, -14], [41.2, -18], [50.8, -18]]) { const m = new THREE.Mesh(hut, hm); m.position.set(x, 0.22, z); m.castShadow = true; m.name = 'hallenkram'; gruppe.add(m); const f = new THREE.Mesh(fuss, hm); f.position.set(x, 0.11, z); f.name = 'hallenkram'; gruppe.add(f); } }

    // --- Türen: Umkleiden und Geräteraum, Anzeigetafel, Uhr, Banner
    const TUER = new THREE.Color('#2f6db0');
    for (const [zz, txt] of [[-24.0, 'Vestiaire 1'], [-10.8, 'Vestiaire 2']]) {
      box(I0, I0 + 0.08, 0, 2.3, zz - 0.55, zz + 0.55, TUER, { art: 'innen' }); box(I0 + 0.08, I0 + 0.12, 1.0, 1.06, zz + 0.25, zz + 0.45, C.metall, { art: 'innen' });
      const t = schild(txt, 1.1, 0.26, { bg: '#2b3a55', schrift: 'bold 88px system-ui' }); t.position.set(I0 + 0.1, 2.5, zz); t.rotation.y = Math.PI / 2; schilder.push(t);
    }
    box(47.2, 51.2, 0, 2.9, J0 + 0.02, J0 + 0.08, new THREE.Color('#8d96a3'), { art: 'innen' });   // Rolltor Geräteraum
    for (let y = 0.2; y < 2.9; y += 0.25) box(47.2, 51.2, y, y + 0.03, J0 + 0.08, J0 + 0.1, C.metallDunkel, { art: 'innen' });
    { const t = schild('Matériel', 1.2, 0.28, { bg: '#2b3a55', schrift: 'bold 96px system-ui' }); t.position.set(49.2, 3.15, J0 + 0.03); schilder.push(t); }
    { const t = schild('LOCAUX  12 : 09  VISITEURS', 4.2, 0.9, { bg: '#16181d', fg: '#ff7a3c', rand: '#3a3f4a', schrift: 'bold 64px monospace' }); t.position.set(46, 3.9, J0 + 0.05); schilder.push(t); }
    { const t = schild('ANNEXE JUNGLINSTER', 6.4, 0.8, { bg: '#2fb8a8', rand: '#ffffff', schrift: 'bold 72px system-ui' }); t.position.set(I1 - 0.05, 5.4, -18); t.rotation.y = -Math.PI / 2; schilder.push(t); }
    { const t = schild('Respect · Fair-play · On s\'encourage', 6.0, 0.6, { bg: '#ffffff', fg: '#2b3a55', rand: '#2b3a55', schrift: 'bold 54px system-ui' }); t.position.set(I0 + 0.05, 3.7, -25.5); t.rotation.y = Math.PI / 2; schilder.push(t); }
    R('turnhalle', 'Hall des sports', GX0, GX1, GZ0, GZ1, { decke: GH - 0.4 }); }

  // ================= Werkstatt (Westen): x −60 … −36, z −28 … −8 – Ausblick auf DAP/CCP =================
  { const WX0 = -60, WX1 = -36, WZ0 = -28, WZ1 = -8, WH = 5.2;
    const tor = [{ von: -50.5, bis: -45.5, unten: 0, oben: 3.6 }];
    const f = []; for (let x = -58; x < -38; x += 4) if (x < -51 || x > -45) f.push({ von: x, bis: x + 2.4, unten: 1.2, oben: 3.4 });
    wand('x', WZ1, WX0, WX1, 0, WH, D, C.beton, [...tor, ...f], { stoss: true });
    wand('x', WZ0, WX0, WX1, 0, WH, D, C.beton, [], { stoss: true }); box(-50.5, -45.5, 0, 0.075, WZ1 - D, WZ1 + D, C.beton, { art: 'innen' });
    wand('z', WX0, WZ0, WZ1, 0, WH, D, C.beton, [], { stoss: true }); wand('z', WX1, WZ0, WZ1, 0, WH, D, C.beton, [], { stoss: true });
    for (const o of f) box(o.von, o.bis, o.unten, o.oben, WZ1 - 0.04, WZ1 + 0.04, C.glas, { art: 'glas' });
    // Sheddach
    for (let z = WZ0; z < WZ1 - 0.1; z += 5) { box(WX0 - 0.3, WX1 + 0.3, WH, WH + 0.25, z, z + 5, C.metallDunkel); box(WX0 - 0.3, WX1 + 0.3, WH + 0.25, WH + 1.4, z + 4.6, z + 5, C.glas, { art: 'glas' }); }
    const sw = schild('Atelier · Ateliers DAP / CCP', 4.4, 0.6, { bg: '#d9693f', schrift: 'bold 96px system-ui' }); sw.position.set(-48, 4.2, -7.8); schilder.push(sw);
    box(WX0 + D / 2, WX1 - D / 2, 0.06, 0.1, WZ0 + D / 2, WZ1 - D / 2, C.beton, { art: 'innen' });
    box(WX0 + D / 2, WX1 - D / 2, WH - 0.2, WH - 0.1, WZ0 + D / 2, WZ1 - D / 2, C.decke, { art: 'innen' });
    for (let i = 0; i < 3; i++) { const x = -56 + i * 6; werkbank(box, B, x, -21.4, C);  B.teile.rund.push(schraubstock(x + 0.5, 0.98, -21.1)); }
    schwerlastregal(box, B, WX0 + 0.22, WX0 + 0.92, -26, -10, C);
    werkstattDecke(box, B, WX0, WX1, WZ0, WZ1, WH - 0.2, C);
    const zu = schild('Hier fängt bald die Ausbildung an', 3.2, 0.42, { bg: '#2b3a55', schrift: 'bold 72px system-ui' }); zu.position.set(-48, 2.2, -27.6); schilder.push(zu);
    // Holz, Kisten, Eimer (Kenney): die Werkstatt sieht nach Arbeit aus
    P('lager/resource-planks', -57.6, -26.4, 0.2, { h: 0.5, fest: true }); P('lager/resource-planks', -55.2, -26.6, -0.1, { h: 0.4, fest: true });
    P('lager/box-large', -39.4, -26.6, 0.3, { h: 0.9, fest: true }); P('lager/box-large', -38.2, -26.4, -0.2, { h: 0.7, fest: true });
    P('lager/bucket', -41.2, -26.8, 0, { h: 0.4 }); P('markt/shelf-boxes', -37.2, -16, -Math.PI / 2, { h: 1.9, fest: true });
    P('strasse/construction-cone', -46.5, -9.4, 0, { h: 0.6 });
    boeden.push({ x0: WX0 + D / 2, x1: WX1 - D / 2, z0: WZ0 + D / 2, z1: WZ1 - D / 2, werk: true });
    R('werkstatt', 'Atelier', WX0, WX1, WZ0, WZ1, { decke: WH - 0.3 }); }

  // ================= Schulhof: Korbballfeld, Bänke, Bäume, Fahrradständer, Skate-Ecke =================
  box(18, 40, 0.06, 0.09, 8, 30, C.korbFeld, { art: 'innen', ober: ART.belag });
  for (const [a0, a1, b0, b1] of [[18, 40, 8, 8.12], [18, 40, 29.88, 30], [18, 18.12, 8, 30], [39.88, 40, 8, 30], [18, 40, 18.94, 19.06]]) box(a0, a1, 0.09, 0.1, b0, b1, C.korbLinie, { art: 'innen' });
  korb(B, 29, 8.6, 1, 'z'); korb(B, 29, 29.4, -1, 'z');
  // Fahrradständer (Westen)
  for (let i = 0; i < 8; i++) box(-42 + i * 1.0, -41.9 + i * 1.0, 0, 0.8, 24, 26, C.metall, { stoss: false });
  box(-42.2, -34, 0, 0.12, 23.8, 26.2, C.beton);
  box(-42.2, -34, 0.8, 0.86, 24.9, 25.1, C.metall, { stoss: true });
  [0, 2, 3, 5, 6].forEach((i, k) => P(k % 2 ? 'verkehr/SquareFrameBicycle' : 'verkehr/Bicycle', -41.5 + i * 1.0, 25, Math.PI / 2, { h: 1.0 }));
  // Überdachter Unterstand (Préau) vor der Kantine
  box(12, 26, 3.4, 3.6, 0.5, 8, C.metallDunkel);
  for (const [x, z] of [[12.3, 7.7], [25.7, 7.7], [12.3, 0.8], [25.7, 0.8]]) box(x - 0.12, x + 0.12, 0, 3.4, z - 0.12, z + 0.12, C.metall, { stoss: true });

  // Orte (Ziele, Treffpunkte) – Blickrichtung yaw: 0 = nach Süden (+z), π = nach Norden
  const orte = {
    bus: { x: -22, z: 42.2, yaw: Math.PI }, busAnkunft: { x: -15.5, z: 42.4, yaw: -Math.PI / 2 },
    tor: { x: 0, z: 38, yaw: Math.PI }, torInnen: { x: 0.6, z: 31.5, yaw: Math.PI }, eingang: { x: 0, z: 1.5, yaw: 0 }, eingangHof: { x: 0, z: 3.5, yaw: 0 }, halle: { x: 0, z: -6, yaw: Math.PI },
    pinnwand: { x: -6.8, z: -9, yaw: -Math.PI / 2 }, sekretariat: { x: -21, z: -12.4, yaw: 0 }, sekretariatTheke: { x: -21, z: -9.6 },
    saal104Tuer: { x: -21, z: -16, yaw: Math.PI }, saal104: { x: -22, z: -24, yaw: -Math.PI / 2 }, cdi: { x: -9, z: -23 },
    kantineTuer: { x: 12, z: -16 }, kantineAusgabe: { x: 24.2, z: -8.8, yaw: Math.PI / 2 }, kantine: { x: 16, z: -8 },
    hof: { x: 0, z: 18 }, bank: { x: -20, z: 12 }, raucherecke: { x: 60.4, z: -17 }, skateEcke: { x: -36, z: 12 }, korbfeld: { x: 29, z: 19 }, turnhalle: { x: 46, z: -3 }, werkstatt: { x: -48, z: -5 },
    sepas: { x: -12, z: -10 }, fahrrad: { x: -38, z: 22 }, preau: { x: 19, z: 4 },
  };
  // Bäume, Hecken, Bänke, Brunnen, Laternen, Skate-Teile, Autos (Kenney „stadt“)
  for (const [x, z] of [[-40, 4], [-40, 14], [-30, 34], [-16, 34], [14, 34], [42, 34], [-26, 2.5], [-14, 2.5], [6, 30], [42, 4]]) P('haus/tree-large', x, z, Math.random() * 6, { h: 7.5 + Math.random() * 2, fest: 0.6 });
  for (const [x, z] of [[-34, 30], [-6, 30], [40, 12], [-44, -6], [68, -4], [-66, -14], [-34, -34], [34, -36]]) P('haus/tree-small', x, z, Math.random() * 6, { h: 4.5, fest: 0.4 });
  for (const [x, z, r] of [[-20, 11, 0], [-14, 11, 0], [-26, 18, Math.PI / 2], [6, 12, 0], [6, 24, 0]]) P('eigen/parkbank', x, z, r, { fest: true });
  for (const [hx, hz] of [[2.95, 1.2], [2.55, 1.75], [2.1, 2.1], [1.75, 2.55], [1.2, 2.95]]) B.kasten.push({ x0: -8 - hx, x1: -8 + hx, z0: 18 - hz, z1: 18 + hz, y0: 0, y1: 1.6 });   // Brunnen (oberflaeche.js): rund, nicht ins Wasser laufen
  for (const [x, z] of [[-44, 38], [-30, 38], [30, 38], [44, 38]]) { box(x - 0.55, x + 0.55, 0.05, 0.55, z - 1.5, z + 1.5, C.gesims || C.sandstein, { stoss: true }); box(x - 0.45, x + 0.45, 0.55, 0.57, z - 1.4, z + 1.4, new THREE.Color('#4a3a2c')); for (const dz of [-0.95, 0, 0.95]) P('natur/Bush_Common', x, z + dz, x + dz * 3, { h: 0.95, y: 0.5 }); }
  for (const x of [-60, -36, -12, 12, 36, 60]) P('strasse/Streetlight_Single', x, 40.8, Math.PI, { h: 5.5 });
  // ---- Skate-Ecke (Westen des Hofs): Betonfläche, Half-Pipe, Rampe, Rail, Box, Graffiti-Wand ----
  box(-45.6, -28, 0.004, 0.024, 3.2, 19, C.beton, { art: 'innen' });   // 10.12.2026: flach, sonst versinkt das Brett
  P('skate/half-pipe-low', -41.5, 6.2, 0, { s: 5.2, fest: true, einfarbig: '#bdb7ad' });
  P('skate/ramp', -31.6, 12.4, Math.PI / 2, { h: 0.8, fest: true, einfarbig: '#bdb7ad' }); P('skate/rail-low', -36, 9.6, 0, { h: 0.5, fest: true }); P('skate/obstacle-box', -36.4, 15.8, 0, { h: 0.5, fest: true, einfarbig: '#a9a39a' });
  P('eigen/parkbank', -44.6, 13, Math.PI / 2, { fest: true });
  box(-45.9, -45.5, 0, 2.6, 9, 18.4, C.beton, { stoss: true }); box(-46, -45.4, 2.6, 2.7, 8.9, 18.5, C.sockel);
  { const g = skateWand(9.2, 2.35); g.position.set(-45.45, 1.3, 13.7); g.rotation.y = Math.PI / 2; schilder.push(g); }

  // ---- Bäcker gegenüber (Südseite der Straße): Schaufenster, Markise, Schild – in der Pause stehen sie hier an ----
  box(-6, 10, 0, 4.2, 57, 64, C.gesims, { stoss: true });
  box(-6.2, 10.2, 4.2, 4.5, 56.8, 64.2, C.schiefer);
  schilder.push(baueBaeckerei(box, C));   // Schaufenster, Tür, Markise (baeckerei.js)
  box(-6, 10, 0, 0.04, 54.9, 57, C.pflaster2, { art: 'innen' });   // Vorplatz statt Wiesenstreifen
  schilder.push(baueApotheke(box, C));   // Apotheke daneben (apotheke-haus.js)
  schilder.push(baueWohnhaus(box, C), baueGeldhaus(box, C));   // Mietshaus links davon (wohnhaus.js)
  schilder.push(baueCoiffeur(box, C));   // Coiffeur daneben (coiffeur-haus.js)
  { const b = schild('Boulangerie des Collines', 6.2, 0.7, { bg: '#2f4f45', rand: '#e9c46a', schrift: 'bold 120px Georgia, serif' }); b.position.set(2, 3.62, 56.9); b.rotation.y = Math.PI; schilder.push(b); }
  { const z = schild('Kirsch-Teilchen 1,50 €', 1.5, 0.3, { bg: '#ffffff', fg: '#c0392b', rand: '#c0392b', schrift: 'bold 96px system-ui' }); z.position.set(6.6, 2.36, 56.8); z.rotation.y = Math.PI; schilder.push(z); }

  // ---- Fundkiste (Gang), Wegweiser (Halle), Lieferkisten (Hinterhof der Kantine) ----
  { const fx = 6.9, fz = -12.9, HOLZ = new THREE.Color('#b9874f');
    box(fx - 0.55, fx + 0.55, 0, 0.08, fz - 0.4, fz + 0.4, HOLZ, { art: 'innen', stoss: true });
    for (const [a0, a1, b0, b1] of [[-0.55, 0.55, -0.4, -0.34], [-0.55, 0.55, 0.34, 0.4], [-0.55, -0.49, -0.4, 0.4], [0.49, 0.55, -0.4, 0.4]]) box(fx + a0, fx + a1, 0.08, 0.62, fz + b0, fz + b1, HOLZ, { art: 'innen', stoss: true, kanten: 0.85 });
    const fk = schild('FUNDKISTE · Objets trouvés', 1.3, 0.3, { bg: '#ffffff', fg: '#2b3a55', rand: '#2b3a55', schrift: 'bold 64px system-ui' }); fk.position.set(fx, 1.25, -13.82); schilder.push(fk);
    for (const [m, dx, dz, h, y, r] of [['kk/umbrella_blue', -0.3, -0.1, 0.62, 0.3, 0.3], ['kk/umbrella_pink', -0.12, 0.15, 0.58, 0.3, -0.4], ['kk/bicycle_helmet', 0.25, -0.1, 0.22, 0.45, 0.6], ['kk/waterbottle_A', 0.3, 0.18, 0.25, 0.42, 0], ['kk/cat_headphones_A', 0.05, 0.05, 0.14, 0.55, 1.2], ['kk/comicbooks_stacked', -0.05, -0.2, 0.04, 0.6, 0.4]])
      plaetze.push({ m, x: fx + dx, z: fz + dz, rot: r, h, y });
    // Ständer in der Halle: Wegweiser zu den Lernorten
    box(-3.4, -3.3, 0, 1.0, -7.64, -7.54, C.metallDunkel, { art: 'innen', stoss: true }); box(-3.6, -3.1, 0.1, 0.13, -7.84, -7.34, C.metallDunkel, { art: 'innen' }); box(-3.75, -2.95, 1.0, 1.55, -7.62, -7.56, new THREE.Color('#ffffff'), { art: 'innen' });
    const zn = schild('Saal 1.04 · Aula\nKantine · Hof', 0.78, 0.52, { bg: '#ffffff', fg: '#2b3a55', rand: '#2f6db0', schrift: 'bold 44px system-ui' }); zn.position.set(-3.35, 1.28, -7.54); schilder.push(zn); const zh = zn.clone(); zh.position.z = -7.64; zh.rotation.y = Math.PI; schilder.push(zh);
    // Lieferung am Kücheneingang (Hinterhof)
    plaetze.push({ m: 'auto2/bus-gruen', x: 32.1, z: -21.5, rot: 0, fest: true });   // Lieferwagen (eigenes Modell, autos.js)
    plaetze.push({ m: 'kk/crate_carrots', x: 30.9, z: -12.9, rot: 0.2, h: 0.42, fest: true }, { m: 'kk/crate_tomatoes', x: 30.9, z: -10.0, rot: -0.1, h: 0.42, fest: true }, { m: 'kk/crate_potatoes', x: 30.95, z: -10.05, rot: 0.3, h: 0.4, y: 0.42 });
  }
  // ---- Snackautomat in der Halle (frisst Münzen) ----
  box(-7.85, -7.0, 0, 1.9, -3.6, -2.6, C.metallDunkel, { art: 'innen', stoss: true });
  box(-7.0, -6.98, 0.7, 1.75, -3.5, -2.7, C.glas, { art: 'klar' });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) box(-7.3, -7.05, 0.8 + r * 0.24, 0.95 + r * 0.24, -3.4 + c * 0.25, -3.25 + c * 0.25, [C.rot, C.gelb, C.blau, C.gruen][(r + c) % 4], { art: 'innen' });

  // ---- Hinter der Turnhalle (Osten): gepflasterter Platz mit Bank und Container ----
  box(58.2, 64, 0, 0.035, -26, -9, C.pflaster2, { art: 'innen' }); box(63.94, 64, 0, 0.1, -26, -9, C.bordstein, { art: 'innen' });
  P('eigen/parkbank', 61.8, -20.5, -Math.PI / 2, { fest: true });
  P('strasse/dumpster', 63, -23.5, -Math.PI / 2, { h: 1.3, fest: true });
  P('auto2/linienbus', -12, 45.6, -Math.PI / 2, { fest: true, id: 'bus' });   // Türen zur Haltestelle, Rechtsverkehr
  { const d = schild('111  Junglinster Gare', 1.9, 0.26, { bg: '#0b0d10', fg: '#ffb52e', rand: '#0b0d10', schrift: 'bold 132px monospace' }); d.position.set(-17.44, 2.62, 45.6); d.rotation.y = -Math.PI / 2; schilder.push(d); }
  for (const [x, m] of [[24, 'auto2/limo-weiss'], [32, 'auto2/kompakt-rot'], [52, 'auto2/suv-grau'], [-50, 'auto2/bus-weiss']]) P(m, x, 54.2, -Math.PI / 2, { fest: true });
  // mehr Leben an der Straße (KayKit City Bits): Autos am Parkstreifen in verschiedenen Farben, Richtung gemischt
  for (const [x, m, d] of [[-38, 'auto2/kompakt-blau', 1], [-30, 'auto2/limo-silber', -1], [12, 'auto2/limo-schwarz', 1], [40, 'auto2/kompakt-silber', -1], [64, 'auto2/limo-rot', 1], [-64, 'auto2/suv-sand', 1]])
    P(m, x, 54.2, d * Math.PI / 2, { fest: true });
  // Hinterhof der Kantine (zwischen Haus und Turnhalle): Container an der Küchentür, Kisten, Mülltonnen
  P('kk/dumpster', 32.6, -8.6, -Math.PI / 2, { s: 2.0, fest: true }); P('kk/dumpster', 32.6, -15.0, -Math.PI / 2, { s: 2.0, fest: true, farbe: '#9fc2a0' });
  P('kk/box_A', 31.0, -14.0, 0.3, { s: 0.6, fest: true }); P('kk/box_A', 31.1, -14.0, 1.1, { s: 0.5, y: 0.6 }); P('kk/trash_A', 31.0, -9.6, 0, { s: 0.6, fest: true });
  P('strasse/dumpster', 27.5, -4.2, 0, { h: 1.4, fest: true });
  P('platz/lantern', -4, 36, 0, { h: 2.6 }); P('platz/lantern', 4, 36, 0, { h: 2.6 });

  // ================= Annexe Junglinster: Innenhof, Nordflügel, Glockenturm, Ecktürmchen (campus.js) =================
  const extras = [];
  baueCampus({ B, P, R, schilder, C, schild, uhrTextur, stuhl, D: 0.35, TUER_H,
    boden: (x0, x1, z0, z1, art) => boeden.push(art === 'pflaster' ? { x0, x1, z0, z1, pflaster: true } : art === 'holz' ? { x0, x1, z0, z1, holz: true } : { x0, x1, z0, z1, c1: new THREE.Color(art.c1), c2: new THREE.Color(art.c2), s: art.s || 1.2 }),
    extra: (m) => extras.push(m) });
  baueCampus2({ B, P, R, schilder, C, schild, stuhl, D: 0.35, TUER_H,
    boden: (x0, x1, z0, z1, art) => boeden.push(art === 'pflaster' ? { x0, x1, z0, z1, pflaster: true } : art === 'holz' ? { x0, x1, z0, z1, holz: true } : { x0, x1, z0, z1, c1: new THREE.Color(art.c1), c2: new THREE.Color(art.c2), s: art.s || 1.2 }),
    extra: (m) => extras.push(m) });
  // Details und Atmosphäre: Plakate, Kreide, Uhren, Ranzen, Lampen, Kübel mit Bäumen, Kontaktschatten (details.js)
  const details = baueDetails({ B, P, schilder, C, uhrTextur, raeume, plaetze, DECKE, extra: (m) => extras.push(m) });
  baueEinrichtung({ B, P, C, schild, schilder, stuhl, DECKE });
  baueRaumdeko({ B, P, C, DECKE, stuhl });
  if (details.tischtennis) orte.tischtennis = { ...details.tischtennis, yaw: Math.PI / 2 };

  // Netze zusammenfassen: fest (wirft Schatten), innen (Innenausbau, Böden, kein Schatten), glas
  for (const [art, mat] of [['rund', materialRund || material], ['rundfest', materialRund || material], ['fest', material], ['laub', materialLaub || material], ['innen', materialInnen || material], ['glas', null], ['klar', new THREE.MeshLambertMaterial({ color: '#cfe8f2', emissive: '#9fc4d8', emissiveIntensity: 0.35, transparent: true, opacity: 0.16, depthWrite: false })], ['licht', deckenMaterial()]]) {
    if (!B.teile[art].length) continue;
    const mm = mat || glasMaterial();
    for (const g of zellenMerge(B.teile[art], art === 'rund' ? 16 : 28)) {
      const m = new THREE.Mesh(g, mm);
      m.name = 'welt-' + art;
      m.castShadow = art === 'fest' || art === 'laub' || art === 'rundfest'; m.receiveShadow = art === 'rund' || art === 'rundfest' || art === 'fest' || art === 'innen' || art === 'laub';
      gruppe.add(m);
    }
  }
  for (const s of schilder) gruppe.add(s);
  for (const m of extras) gruppe.add(m);
  // Gemalte Oberflächen: Verbundpflaster auf Hof und Wegen, Rasen, Asphalt (texturen.js)
  const tP = pflaster(), tR = rasen(), tA = asphalt();
  const rasenM = flaeche(tR, -110, 110, -120, 80, 0.003, 6, { wolken: true, gras: true }); gruppe.add(rasenM);
  // Wiesen bis zum Horizont (rund um das Schulgelände), damit am Rand der Welt keine Lücke bleibt
  const fernRasen = flaeche(tR, -121, 121, -127, 91, -0.32, 14, { gras: true }); gruppe.add(fernRasen); const FERN = '#d6d2a0'; fernRasen.material.color.set(FERN);
  let schneeT = null, pflasterT = null, fernSchnee = null; const fernGras = fernRasen.material.map; const rasenT = rasenM.material.map;
  const winterBoden = (an) => {   // Dezember: Rasen unter Schnee (Jugend-Kritik: „Schneeballschlacht auf grünem Gras“)
    if (an && !schneeT) { schneeT = schneeDecke(); schneeT.repeat.copy(rasenT.repeat); fernSchnee = schneeT.clone(); fernSchnee.repeat.copy(fernGras.repeat); fernSchnee.needsUpdate = true; }
    const t = an ? schneeT : rasenT; if (rasenM.material.map !== t) { rasenM.material.map = t; rasenM.material.needsUpdate = true; fernRasen.material.color.set(an ? '#e8eef6' : FERN); fernRasen.material.map = an ? fernSchnee : fernGras; fernRasen.material.needsUpdate = true; }
    for (const m of pflM) {   // Hof und Wege: leicht verschneit
      m.userData.sommer = m.userData.sommer || m.material.map;
      if (an && !m.userData.winter) {   // ein Bild für alle Flächen (spart Speicher), nur die Kachelung ist eigen
        pflasterT = pflasterT || verschneit(tP); const w = pflasterT.clone(); w.repeat.copy(m.userData.sommer.repeat); w.needsUpdate = true; m.userData.winter = w;
      }
      const tt = an ? m.userData.winter : m.userData.sommer; if (m.material.map !== tt) { m.material.map = tt; m.material.needsUpdate = true; }
    }
  };
  gruppe.add(flaeche(tA, -110, 110, 44, 52, 0.021, 4, { wolken: true }));
  const pflM = [flaeche(tP, -46, 46, -2, 40.5, 0.0615, 8, { wolken: true }), flaeche(tP, 46, 62, -4, 2, 0.0615, 8), flaeche(tP, -62, -46, -4, 2, 0.0615, 8), ...[...WEGE, [58.2, 63.94, -26, -9]].map(([x0, x1, z0, z1]) => flaeche(tP, x0, x1, z0, z1, 0.0615, 8))];
  for (const m of pflM) gruppe.add(m);
  // Halle und Gang: Terrazzo, in dem sich der Raum spiegelt, mit Randstreifen und Windrose
  {
    const mat = glanzMaterial({ map: terrazzo() });
    const platte = (x0, x1, z0, z1, m, y = 0.1015, kachel = 2.4) => {
      const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + uv.getX(i) * (x1 - x0)) / kachel, (z0 + uv.getY(i) * (z1 - z0)) / kachel);
      g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); const q = new THREE.Mesh(g, m); q.receiveShadow = true; q.name = 'boden'; gruppe.add(q); return q;
    };
    platte(-8, 8, -14, -2.2, mat); platte(-29.8, 0, -18, -14, mat); platte(0, 29.8, -18, -14, mat);
    const rand = glanzMaterial({ color: '#5f8f85' });
    for (const [x0, x1, z0, z1] of [[-7.4, 7.4, -13.4, -13.2], [-7.4, 7.4, -4.4, -4.2], [-7.4, -7.2, -13.2, -4.4], [7.2, 7.4, -13.2, -4.4]]) platte(x0, x1, z0, z1, rand, 0.1022);
    const rose = new THREE.Mesh(new THREE.CircleGeometry(1.75, 48), glanzMaterial({ map: windrose() })); rose.rotation.x = -Math.PI / 2; rose.position.set(0, 0.1026, -9.6); rose.receiveShadow = true; rose.name = 'boden'; gruppe.add(rose);
    gruppe.add(lichtbahnen());
  }
  const fern = horizont(); gruppe.add(fern); const land = landschaft({ niedrig, herbst: HERBST_FERN }); gruppe.add(land);
  raeume.filter((r) => /^(turnhalle|werkstatt|aula|lesesaal|musik|kunst|informatik|neubauFlur|gewaechshaus)$/.test(r.id)).reduce((l, r) => { const g = /musik|kunst|informatik|neubau/.test(r.id) && l.find((q) => q.neu); if (g) { g.x0 = Math.min(g.x0, r.x0); g.x1 = Math.max(g.x1, r.x1); g.z0 = Math.min(g.z0, r.z0); g.z1 = Math.max(g.z1, r.z1); } else l.push({ ...r, neu: /musik|kunst|informatik|neubau/.test(r.id) }); return l; }, []).slice(0, 6).forEach((r, i) => RAEUME.value[i].set(r.x0, r.x1, r.z0, r.z1));
  raeume.filter((r) => /^bogen/.test(r.id)).slice(0, 2).forEach((r, i) => RAEUME.value[6 + i].set(r.x0, r.x1, r.z0, r.z1));
  const tS = sportParkett(), tDi = parkett(), tFi = fischgraet(), fl = {}, bl = [];
  // Leuchten eines Raums als Raster (für die Spiegelung im Boden)
  const leuchten = B.alle.filter((k) => k.art === 'licht' && k.x1 - k.x0 > 0.7 && k.x1 - k.x0 < 3 && k.z1 - k.z0 > 0.3 && k.y0 > 2.5);
  const raster = (r) => {
    const l = leuchten.filter((k) => k.x0 > r.x0 && k.x1 < r.x1 && k.z0 > r.z0 && k.z1 < r.z1); if (!l.length) return null;
    const ein = (f) => [...new Set(l.map((k) => Math.round((k[f + '0'] + k[f + '1']) * 50) / 100))].sort((p, q) => p - q), xs = ein('x'), zs = ein('z');
    return { x: xs[0], z: zs[0], sx: xs.length > 1 ? (xs[xs.length - 1] - xs[0]) / (xs.length - 1) : 1, sz: zs.length > 1 ? (zs[zs.length - 1] - zs[0]) / (zs.length - 1) : 1, nx: xs.length, nz: zs.length, hx: (l[0].x1 - l[0].x0) / 2, hz: (l[0].z1 - l[0].z0) / 2 };
  };
  for (const b of boeden) {
    const x0 = Math.min(b.x0, b.x1), x1 = Math.max(b.x0, b.x1), z0 = Math.min(b.z0, b.z1), z1 = Math.max(b.z0, b.z1);
    if (b.pflaster) { bl.push({ tex: tP, x0, x1, z0, z1, y: 0.0615, kachel: 8 }); continue; }
    const ra = raeume.find((q) => (x0 + x1) / 2 > q.x0 && (x0 + x1) / 2 < q.x1 && (z0 + z1) / 2 > q.z0 && (z0 + z1) / 2 < q.z1), fein = ra && /cdi|profs|aula|lesesaal/.test(ra.id);
    let tex, kachel;
    if (b.werk) { tex = estrich(); kachel = 6; } else if (b.holz) { tex = fein ? tFi : tDi; kachel = fein ? 1.6 : 3; } else if (b.sport) { tex = tS; kachel = 4; }
    else { const k = '#' + b.c1.getHexString() + '#' + b.c2.getHexString(); tex = fl[k] = fl[k] || kleinFliesen('#' + b.c1.getHexString(), '#' + b.c2.getHexString()); kachel = 2.4; }
    if (!ra) { bl.push({ tex, x0, x1, z0, z1, y: 0.1015, kachel }); continue; }
    const haupt = x0 > -30.1 && x1 < 30.1 && z0 > -30.1 && z1 < -2;
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / kachel, uv.getY(i) * (z1 - z0) / kachel);
    g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0.1015, (z0 + z1) / 2);
    const m = new THREE.Mesh(g, raumMaterial({ map: tex }, { raum: { x0, x1, z0, z1, decke: ra.decke || DECKE }, lampen: raster(ra), fenster: haupt ? [z0 < -29 ? 1 : 0, z1 > -3 ? 1 : 0] : [0, 0], glanz: b.werk ? 0.8 : b.sport ? 0.95 : b.holz ? 0.62 : 0.85, rau: b.werk ? 2.0 : b.holz ? 2.4 : b.sport ? 1.6 : 1.2 }));
    m.receiveShadow = true; m.name = 'boden'; gruppe.add(m);
  }
  const imFreien = new Set(); for (const m of boedenMerge(bl)) { gruppe.add(m); if (m.material.map && m.material.map.image === tP.image && !imFreien.has(m.material)) { imFreien.add(m.material); bodenLicht(m.material); } if (m.material.map && m.material.map.image === tP.image && !pflM.some((q) => q.material === m.material)) pflM.push(m); }   // Böden je Textur und Zelle ein Netz (vorher eins je Raum)

  Object.assign(orte, ORTE_CAMPUS, ORTE_CAMPUS2);
  // Bänke (Modelle): zwei Plätze je Bank, Blick weg von der Lehne
  for (const p of plaetze) if (p.m === 'eigen/parkbank') {
    const yaw = p.rot + Math.PI, fx = Math.sin(yaw), fz = Math.cos(yaw);
    for (const q of [-0.55, 0.55]) B.sitze.push({ x: p.x + fz * q, z: p.z - fx * q, rot: yaw, bank: true, h: 0.46 });   // Sitzpunkt AUF der Bank (vorher 60 cm dahinter)
  }
  for (const x of [-23.2, -22, -20.8]) B.sitze.push({ x, z: 41.85, rot: 0, bank: true });   // Bushaltestelle
  const raumBei = (x, z) => raeume.find((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) || null;
  return { gruppe, rasenTex: rasenT, kasten: B.kasten, alleKaesten: B.alle, sitze: B.sitze, raeume, raumBei, orte, plaetze, schilder, fern, winterBoden: (an) => { winterBoden(an); SCHNEE.value = BODEN_U.uSchneeB.value = an ? 1 : 0; fern.userData.winter(an); } };
}

// Bücherregal: von a0 bis a1 längs x (achse 1/-1 = Rückwand im Norden/Süden, z = Wandlinie) oder längs z (s = 0: x = a0, z von z bis a2)
function regal(B, a0, a1, z, s, a2) {
  const holz = new THREE.Color('#9a6b45'), tief = 0.34, H = 2.1, buch = (i) => new THREE.Color(['#a8443a', '#3b638f', '#d3ae5c', '#5a8a68', '#6d5c86', '#c07a55', '#e8e2d2', '#33415a', '#8c6a4c', '#7f9aa8', '#b9584f', '#ddd0b4', '#4c6f5c'][(i * 5 + ((i * i) % 7)) % 13]);
  let n = 0;
  if (s) {
    const zv = s > 0 ? z : z, zr = s > 0 ? z + tief : z - tief, zz0 = Math.min(zv, zr), zz1 = Math.max(zv, zr);
    B.box(a0, a1, 0, H, zz0, zz1, holz, { art: 'innen', stoss: true, kanten: 0.8 });
    for (let b = 0; b < 5; b++) {
      const y = 0.12 + b * 0.4;
      for (let x = a0 + 0.05; x < a1 - 0.08; ) { const w = 0.05 + ((n * 37) % 7) * 0.012, h = 0.24 + ((n * 13) % 5) * 0.02; B.box(x, x + w, y, y + h, s > 0 ? zz1 - 0.02 : zz0 - 0.005, s > 0 ? zz1 + 0.005 : zz0 + 0.02, buch(n), { art: 'innen' }); x += w + 0.005; n++; }
      B.box(a0, a1, y - 0.03, y, zz0, zz1 + (s > 0 ? 0.01 : 0), holz, { art: 'innen' });
    }
  } else {
    const x0 = a0, x1 = a0 + tief, zz0 = Math.min(z, a2), zz1 = Math.max(z, a2);
    B.box(x0, x1, 0, H, zz0, zz1, holz, { art: 'innen', stoss: true, kanten: 0.8 });
    for (let b = 0; b < 5; b++) {
      const y = 0.12 + b * 0.4;
      for (let zz = zz0 + 0.05; zz < zz1 - 0.08; ) { const w = 0.05 + ((n * 37) % 7) * 0.012, h = 0.24 + ((n * 13) % 5) * 0.02; B.box(x1 - 0.005, x1 + 0.02, y, y + h, zz, zz + w, buch(n), { art: 'innen' }); zz += w + 0.005; n++; }
    }
  }
}

// Schulstuhl aus Kästen: Metallbeine, Sitz und Lehne in Farbe. rot = Blickrichtung des Sitzenden (0 = +z)
function stuhl(B, x, z, rot, farbe) {
  B.kasten.push({ x0: x - 0.2, x1: x + 0.2, z0: z - 0.2, z1: z + 0.2, y0: 0, y1: 0.95 });   // Stuhl: nicht hindurchlaufen
  if (B.sitze) B.sitze.push({ x, z, rot, h: 0.49 });
  B.teile.rund.push(schulstuhl(farbe, x, z, rot));   // gebogene Schale auf Stahlrohr (moebelform.js)
}

function korb(B, x, z, s, achse = 'x') {
  const { box } = B;
  if (achse === 'x') {
    box(x - 0.08 * s, x + 0.08 * s, 0, 3.4, z - 0.1, z + 0.1, new THREE.Color('#5d6573'), { art: 'innen' });
    box(x + 0.3 * s - 0.05, x + 0.3 * s + 0.05, 2.9, 3.95, z - 0.9, z + 0.9, new THREE.Color('#ffffff'), { art: 'innen' });
  } else {
    box(x - 0.1, x + 0.1, 0, 3.4, z - 0.6 * s - 0.08, z - 0.6 * s + 0.08, new THREE.Color('#5d6573'), { art: 'fest', stoss: true });
    box(x - 0.9, x + 0.9, 2.9, 3.95, z - 0.25 * s - 0.05, z - 0.25 * s + 0.05, new THREE.Color('#ffffff'), { art: 'fest' });
    // Ring und Netz: korb3d.js (echter runder Ring, damit der Ball hindurchfallen kann)
  }
}

function uhrTextur() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const x = cv.getContext('2d');
  x.fillStyle = '#f4e8cc'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill();
  x.strokeStyle = '#2d3d5c'; x.lineWidth = 10; x.stroke();
  x.fillStyle = '#2d3d5c';
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 4, 8, 8); }
  x.lineWidth = 9; x.lineCap = 'round';
  x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 - 30); x.stroke();
  x.lineWidth = 6; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 - 10, 128 - 90); x.stroke();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Decke: Rasterplatten mit feinen Schatten zur Wand; Leuchten strahlen (heller als Weiß → weicher Schein)
function deckenMaterial() {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDw;').replace('#include <project_vertex>', '#include <project_vertex>\nvDw = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDw;').replace('#include <color_fragment>', `#include <color_fragment>
    if (diffuseColor.b > 0.72) diffuseColor.rgb *= 1.25;
    else { vec2 q = abs(fract(vDw.xz / 0.6 + 0.5) - 0.5) * 0.6; float fw = max(fwidth(vDw.x) + fwidth(vDw.z), 0.001);
      diffuseColor.rgb *= 1.0 - 0.22 * (1.0 - smoothstep(0.006, 0.012 + fw, min(q.x, q.y))) * clamp(0.03 / fw, 0.0, 1.0); }`);
  };
  return m;
}

let _glas = null;
function glasMaterial() {
  if (!_glas) {
    // Glas: Himmelsspiegelung je nach Blickwinkel, Verlauf nach oben, schräge Lichtstreifen – damit Fenster nicht flach türkis wirken
    _glas = new THREE.MeshLambertMaterial({ vertexColors: true });
    _glas.onBeforeCompile = glasShader;
  }
  return _glas;
}

export function mergeAll(geos) {
  let n = 0; for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const fl = geos.some((g) => g.attributes.aFl) ? new Float32Array(n * 4) : null;   // Angaben für die gemalte Oberfläche
  let o = 0;
  for (const g of geos) {
    if (fl && g.attributes.aFl) fl.set(g.attributes.aFl.array, o * 4);
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3);
    o += g.attributes.position.count; g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (fl) out.setAttribute('aFl', new THREE.BufferAttribute(fl, 4));
  out.computeBoundingSphere();
  return out;
}

// Zusammenfassen nach Zellen (Raster in Metern): pro Zelle ein Netz, damit unsichtbare Zellen nicht gezeichnet werden
// (Kamera-Ausschnitt). Teile werden nach der Mitte ihres Kastens einsortiert.
export function zellenMerge(geos, groesse = 24) {
  const zellen = new Map();
  for (const g of geos) {
    if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox, k = Math.floor((b.min.x + b.max.x) / 2 / groesse) + ':' + Math.floor((b.min.z + b.max.z) / 2 / groesse);
    if (!zellen.has(k)) zellen.set(k, []);
    zellen.get(k).push(g);
  }
  return [...zellen.values()].map((l) => mergeAll(l));
}

// Böden mit gleicher Textur zu einem Netz: Kacheln über die UV-Koordinaten statt über texture.repeat
export function boedenMerge(liste) {
  const gruppen = new Map();
  for (const { tex, x0, x1, z0, z1, y, kachel } of liste) {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / kachel, uv.getY(i) * (z1 - z0) / kachel);
    g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    if (!gruppen.has(tex)) gruppen.set(tex, []);
    gruppen.get(tex).push(g);
  }
  const netze = [];
  for (const [tex, geos] of gruppen) {
    const t = tex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    const mat = new THREE.MeshLambertMaterial({ map: t });
    for (const g of zellenMergeUV(geos, 32)) { const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = 'boden'; netze.push(m); }
  }
  return netze;
}
function zellenMergeUV(geos, groesse) {
  const zellen = new Map();
  for (const g of geos) { g.computeBoundingBox(); const b = g.boundingBox, k = Math.floor((b.min.x + b.max.x) / 2 / groesse) + ':' + Math.floor((b.min.z + b.max.z) / 2 / groesse); if (!zellen.has(k)) zellen.set(k, []); zellen.get(k).push(g); }
  return [...zellen.values()].map((l) => {
    let n = 0, ni = 0; for (const g of l) { n += g.attributes.position.count; ni += g.index.count; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = new Uint32Array(ni);
    let o = 0, oi = 0;
    for (const g of l) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2); const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx[oi + i] = ix[i] + o; oi += ix.length; o += g.attributes.position.count; g.dispose(); }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); out.setIndex(new THREE.BufferAttribute(idx, 1));
    out.computeBoundingSphere(); out.computeBoundingBox();
    return out;
  });
}
