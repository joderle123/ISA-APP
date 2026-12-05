// Funkenreich: Zeichnen auf der 2D-Leinwand. Nur sichtbare Kacheln, Figuren nach y sortiert, Licht in Dungeons,
// Leben durch Bewegung im Code (Wippen, Vorschnellen, Aufblitzen, Rückstoß, Schlagbögen, Funken, Kamera-Ruck, Schatten).
import { S } from './spiel.js';
import { kachel, silhouette, nr, atlasBild, K, BILD } from './atlas.js';
import { figurBild, figurWeiss } from './figur.js';
import { zustand, staerke, ZUSTAENDE } from './kompass.js';
import { T, FARBEN, ZAHLEN, BOEGEN, RINGE, SAEULEN, KAMERA, BLITZE, funke, FN } from './effekte.js';
import { WARN, NETZE } from './boss.js';
import { nachtStaerke, tageszeit } from './reise.js';
import { SELTENHEIT, ESSEN, TRANK, GEBIETE, PRUEFUNGEN, PRUEFUNG_LEVEL } from './daten.js';
import { gegBild } from './werte.js';
import { FXL } from './effekte.js';
import { monsterFigur, LPC_FIGUR } from './lpc.js';
import { figur, leuteFigur, zeichneFigur, zeichneGelaende, zeichneStueck, zeichneFx, zeichneLpcMonster, lpcBereit, FRISUREN, HAAR, STUECKE } from './lpc.js';
import { LEUTE } from './lpc/teile.js';

// ---- Figuren-Aussehen (austauschbar: nur diese Helfer kennen die Grafik-Quelle) ----
const HAARFARBEN = Object.keys(HAAR);
export const aussehenVon = (h) => ({ g: h.koerper === 'w' ? 'w' : 'm', haut: h.haut || 'mittel', haar: HAARFARBEN[Math.floor((h.haar || 0) / FRISUREN.length) % HAARFARBEN.length], frisur: FRISUREN[(h.haar || 0) % FRISUREN.length] });
// LPC-Figur eines NPCs (für Porträts im Gespräch); null, wenn er keine hat
export function npcFigur(o) { return o ? leuteFigur(o.leute || NPC_LEUTE[o.rolle === 'meister' ? o.klasse : o.rolle]) : null; }
export function heldFigur(h) {
  const k = h.leihKlasse || h.klasse, wt = h.leihKlasse ? 1 : h.waffe ? h.waffe.t : 1, rt = h.ruestung ? h.ruestung.t : 1;
  const stufe = h.leihKlasse ? 1 : wt >= 6 || rt >= 5 ? 3 : wt >= 3 || rt >= 3 ? 2 : 1;
  // Kopf und Nebenhand zeigen, was angelegt ist (Helm, Kapuze, Hut, Schild)
  const teile = h.leihKlasse || k === 'neuling' ? null : { kopf: h.kopf ? h.kopf.t : 0, nebenhand: h.nebenhand ? h.nebenhand.t : 0 };
  return figur(aussehenVon(h), k, stufe, null, teile);
}
const richtungVon = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 1) : dy > 0 ? 2 : 0);
const NPC_LEUTE = { rektorin: 'rektorin', schmied: 'schmied', haendler: 'haendlerin', koch: 'koch', hausmeister: 'hausmeister', lehrer: 'lehrer', krieger: 'schwertmeisterin', jaeger: 'bogenmeister', magier: 'zaubermeisterin', heilerin: 'heilerin', lagerhaendler: 'lagerhaendler', wanderhaendler: 'wanderhaendler' };
const MON_LPC = { fledermaus: 'fledermaus', riesenFledermaus: 'fledermaus', biene: 'biene', schleim: 'schleim', schlange: 'schlange', kobaltAuge: 'auge', geist: 'geist', gespenst: 'geist', dornen: 'fressblume', lavaWurm: 'grosserWurm', kuerbis: 'kuerbiskoenig' };
const schuelerFig = {};
function schuelerFigur(i) {
  if (!schuelerFig[i]) { const L = LEUTE[i % 2 ? 'schuelerin' : 'schueler']; schuelerFig[i] = figur({ g: L.g, haut: ['hell', 'mittel', 'braun', 'dunkel'][i % 4], haar: HAARFARBEN[(i * 2) % HAARFARBEN.length], frisur: FRISUREN[(i * 4 + 1) % FRISUREN.length] }, 'schueler' + i, 0, L.teile); }
  return schuelerFig[i];
}

const FONT = 'Nunito, system-ui, -apple-system, sans-serif';

function glanz(farbe, innen) {
  // runder, weicher Lichtfleck in einer Farbe (vorgezeichnet)
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(' + farbe + ',' + (innen || 1) + ')'); g.addColorStop(0.45, 'rgba(' + farbe + ',' + (innen || 1) * 0.45 + ')'); g.addColorStop(1, 'rgba(' + farbe + ',0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
}
function strahlBild(farbe) {
  const c = document.createElement('canvas'); c.width = 16; c.height = 128;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 128, 0, 0);
  g.addColorStop(0, 'rgba(' + farbe + ',0.9)'); g.addColorStop(0.5, 'rgba(' + farbe + ',0.35)'); g.addColorStop(1, 'rgba(' + farbe + ',0)');
  x.fillStyle = g; x.fillRect(0, 0, 16, 128);
  const h = x.createLinearGradient(0, 0, 16, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = h; x.fillRect(0, 0, 16, 128);
  return c;
}
const hexRgb = (h) => parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5, 7), 16);

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const lc = document.createElement('canvas'), lx = lc.getContext('2d');
  let W = 0, H = 0, dpr = 1, Z = 64, zoom = 2, ui = 1, zoomZwang = 0;
  const licht = glanz('255,255,255', 1);
  const glanzCache = {}; const g = (f) => glanzCache[f] || (glanzCache[f] = glanz(f, 1));
  const strahlCache = {}; const strahl = (f) => strahlCache[f] || (strahlCache[f] = strahlBild(f));
  let vignette = null;
  const FACKEL = []; for (let i = 0; i < 5; i++) FACKEL.push(nr('fackel' + i));
  const fackelSet = new Set(FACKEL);
  const liste = [];

  function resize() {
    const cw = canvas.clientWidth || window.innerWidth, ch = canvas.clientHeight || window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.round(cw * dpr); H = Math.round(ch * dpr);
    canvas.width = W; canvas.height = H;
    // Handy quer: etwa 16 Kacheln breit, mindestens 7,5 hoch; iPad: Zoom 2. Bei dpr ≥ 2 auch Viertelschritte.
    const roh = Math.min(cw / 16, ch / 7.5) / 32, schritt = dpr >= 2 ? 4 : 2;
    zoom = zoomZwang || Math.max(1, Math.min(3, Math.floor(roh * schritt) / schritt));
    Z = Math.round(32 * zoom * dpr);
    ui = Math.max(0.72, Math.min(1.25, ch / 820)) * dpr;
    lc.width = Math.ceil(W / 4); lc.height = Math.ceil(H / 4);
    vignette = document.createElement('canvas'); vignette.width = 256; vignette.height = 256;
    const vx = vignette.getContext('2d'), vg = vx.createRadialGradient(128, 128, 60, 128, 128, 182);
    vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(255,255,255,1)'); vx.fillStyle = vg; vx.fillRect(0, 0, 256, 256);
  }
  resize();


  // ---------- vorgezeichnete Kartenstücke (32 px je Kachel, beim Zeichnen skaliert) ----------
  const CH = 16; const chunks = {}; let chunkKarte = null, chunkVersion = 0; let fackelOrte = [];
  // Bodenart je Kachel für weiche Übergänge: höhere Zahl wächst über niedrigere; 0 = harte Kante (Pflaster, Wand)
  const ART = new Int8Array(2048);
  for (const n in BILD) {
    const i = BILD[n], p = n.replace(/\d+$/, '');
    ART[i] = p === 'wasser' || p === 'tief' ? 1 : p === 'erde' || p === 'kiesel' || p === 'sandFels' ? 2 : p === 'grasErde' ? 3 : p === 'sand' ? 4 : p === 'gras' || p === 'blume' || p === 'moos' ? 6 : 0;
  }
  // Masken: 0–3 Kanten (N, O, S, W), 4–7 Ecken (NO, SO, SW, NW), je zwei Varianten
  const masken = [];
  for (let v = 0; v < 2; v++) for (let m = 0; m < 8; m++) {
    const c = document.createElement('canvas'); c.width = K; c.height = K;
    const x = c.getContext('2d'), d = x.createImageData(K, K);
    for (let py = 0; py < K; py++) for (let px = 0; px < K; px++) {
      const rnd = Math.sin((px * 12.9898 + py * 78.233 + v * 37.7 + m * 11.1)) * 43758.5453, n = (rnd - Math.floor(rnd)) - 0.5;
      const wob = Math.sin(px * 0.45 + v * 2 + m) * 1.6 + Math.sin(py * 0.5 + v * 3 + m) * 1.6;
      let dist;
      if (m === 0) dist = py; else if (m === 1) dist = K - 1 - px; else if (m === 2) dist = K - 1 - py; else if (m === 3) dist = px;
      else { const cx = m === 4 || m === 5 ? K - 1 : 0, cy = m === 4 || m === 7 ? 0 : K - 1; dist = Math.hypot(px - cx, py - cy) - 2; }
      let a = 1 - (dist + wob) / 11 + n * 0.5;
      a = Math.max(0, Math.min(1, a)); a = Math.round(a * 4) / 4;
      d.data[(py * K + px) * 4 + 3] = a * 255;
    }
    x.putImageData(d, 0, 0); masken.push(c);
  }
  const tmp = document.createElement('canvas'); tmp.width = K; tmp.height = K; const tx = tmp.getContext('2d');
  const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const grob = (x, y) => { const fx = x / 6, fy = y / 6, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, w = fy - iy; return (hash(ix, iy) * (1 - u) + hash(ix + 1, iy) * u) * (1 - w) + (hash(ix, iy + 1) * (1 - u) + hash(ix + 1, iy + 1) * u) * w; };
  function chunk(k, cx, cy) {
    const key = cy * 1000 + cx; let c = chunks[key]; if (c) return c;
    c = document.createElement('canvas');
    const bx = cx * CH, by = cy * CH, bw = Math.min(CH, k.b - bx), bh = Math.min(CH, k.h - by);
    c.width = Math.max(1, bw * K); c.height = Math.max(1, bh * K);
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#07060c'; x.fillRect(0, 0, c.width, c.height);
    const B = k.b, bo = k.boden;
    const art = (i) => (k.typ[i] === 2 || k.typ[i] === 7 ? 0 : ART[bo[i]] || 0);
    if (k.lpc && (k.lpc.grund || k.lpc.vollBoden)) {
      zeichneGelaende(x, k, bx, by, bw, bh);
      for (let y = 0; y < bh; y++) for (let xx = 0; xx < bw; xx++) if (k.typ[(by + y) * B + bx + xx] === 7) zaunStueck(x, k, bx + xx, by + y, xx * K, y * K);
      chunks[key] = c; return c;
    }
    for (let y = 0; y < bh; y++) for (let xx = 0; xx < bw; xx++) { const i = (by + y) * B + bx + xx; if (bo[i] >= 0) kachel(x, bo[i], xx * K, y * K, K, K); }
    // weiche Übergänge
    for (let y = 0; y < bh; y++) for (let xx = 0; xx < bw; xx++) {
      const gx = bx + xx, gy = by + y, i = gy * B + gx, A = art(i);
      if (!A || k.typ[i] === 2) continue;
      const nb = [gy > 0 ? i - B : -1, gx < B - 1 ? i + 1 : -1, gy < k.h - 1 ? i + B : -1, gx > 0 ? i - 1 : -1];
      const hoeher = [false, false, false, false];
      const v = ((gx * 3 + gy * 5) & 1) * 8;
      for (let d = 0; d < 4; d++) {
        const n = nb[d]; if (n < 0 || art(n) <= A) continue;
        hoeher[d] = true; ueber(x, bo[n], masken[v + d], xx, y);
      }
      const ecken = [[0, 1, gy > 0 && gx < B - 1 ? i - B + 1 : -1], [2, 1, gy < k.h - 1 && gx < B - 1 ? i + B + 1 : -1], [2, 3, gy < k.h - 1 && gx > 0 ? i + B - 1 : -1], [0, 3, gy > 0 && gx > 0 ? i - B - 1 : -1]];
      for (let e = 0; e < 4; e++) { const [p, q, n] = ecken[e]; if (n < 0 || hoeher[p] || hoeher[q] || art(n) <= A) continue; ueber(x, bo[n], masken[v + 4 + e], xx, y); }
    }
    // große, weiche Helligkeits-Flecken gegen das Raster; Schatten unter Wänden und Bäumen; Ufer
    for (let y = 0; y < bh; y++) for (let xx = 0; xx < bw; xx++) {
      const gx = bx + xx, gy = by + y, i = gy * B + gx, ty = k.typ[i];
      if (ty !== 2) { const g = grob(gx, gy) - 0.5; x.fillStyle = g > 0 ? 'rgba(255,250,220,' + (g * 0.12) + ')' : 'rgba(0,10,20,' + (-g * 0.22) + ')'; x.fillRect(xx * K, y * K, K, K); }
      if (gy > 0 && !k.fest[i] && (k.typ[i - B] === 2)) { x.fillStyle = 'rgba(0,0,0,0.32)'; x.fillRect(xx * K, y * K, K, 7); x.fillStyle = 'rgba(0,0,0,0.15)'; x.fillRect(xx * K, y * K + 7, K, 5); }
      if (ty === 4 && gy > 0 && k.typ[i - B] !== 4) { x.fillStyle = 'rgba(0,20,40,0.35)'; x.fillRect(xx * K, y * K, K, 5); }
    }
    // Deko (ohne Fackeln) und Zäune
    for (let y = 0; y < bh; y++) for (let xx = 0; xx < bw; xx++) {
      const gx = bx + xx, gy = by + y, i = gy * B + gx, d = k.deko[i];
      if (d >= 0 && !fackelSet.has(d)) {
        if (k.typ[i] === 3) {   // Bäume und Büsche: leicht versetzt und verschieden groß, damit kein Raster entsteht
          const hx = hash(gx, gy), hy = hash(gy + 7, gx + 3), g = 0.92 + hash(gx * 3, gy * 5) * 0.26, ox2 = Math.round((hx - 0.5) * 8), oy2 = Math.round((hy - 0.5) * 6);
          x.fillStyle = 'rgba(0,0,0,0.22)'; x.beginPath(); x.ellipse(xx * K + 17 + ox2, y * K + 28 + oy2, 13 * g, 5 * g, 0, 0, 6.283); x.fill();
          const sz = Math.round(K * g); kachel(x, d, xx * K + ox2 + (K - sz) / 2, y * K + oy2 + (K - sz), sz, sz);
        } else kachel(x, d, xx * K, y * K, K, K);
      }
      if (k.typ[i] === 7) zaunStueck(x, k, gx, gy, xx * K, y * K);
    }
    chunks[key] = c; return c;
  }
  function ueber(x, bild, maske, xx, y) {
    tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, K, K); kachel(tx, bild, 0, 0, K, K);
    tx.globalCompositeOperation = 'destination-in'; tx.drawImage(maske, 0, 0);
    x.drawImage(tmp, xx * K, y * K);
  }
  function zaunStueck(x, k, gx, gy, px, py) {
    const ist = (a, b) => a >= 0 && b >= 0 && a < k.b && b < k.h && k.typ[b * k.b + a] === 7;
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(px + 10, py + 24, 14, 4);
    x.fillStyle = '#7a5230';
    if (ist(gx - 1, gy)) { x.fillRect(px, py + 12, 17, 3); x.fillRect(px, py + 19, 17, 3); }
    if (ist(gx + 1, gy)) { x.fillRect(px + 15, py + 12, 17, 3); x.fillRect(px + 15, py + 19, 17, 3); }
    if (ist(gx, gy - 1)) x.fillRect(px + 15, py, 3, 14);
    if (ist(gx, gy + 1)) x.fillRect(px + 15, py + 14, 3, 18);
    x.fillStyle = '#5a3a20'; x.fillRect(px + 13, py + 8, 6, 18); x.fillStyle = '#a07040'; x.fillRect(px + 13, py + 8, 6, 2); x.fillRect(px + 13, py + 8, 2, 16);
  }

  let ox = 0, oy = 0;
  const sx = (x) => Math.round(ox + x * Z), sy = (y) => Math.round(oy + y * Z);

  function text(t, x, y, px, farbe, rand) {
    px = Math.max(px, 14 * dpr);   // Handy: nie kleiner als 14 px
    ctx.font = '800 ' + Math.round(px) + 'px ' + FONT;
    ctx.lineWidth = Math.max(2, px * 0.2); ctx.strokeStyle = rand || 'rgba(15,12,30,0.92)'; ctx.lineJoin = 'round';
    ctx.strokeText(t, x, y); ctx.fillStyle = farbe; ctx.fillText(t, x, y);
  }
  function schatten(x, y, r, a) {
    ctx.fillStyle = 'rgba(0,0,0,' + (a || 0.3) + ')';
    ctx.beginPath(); ctx.ellipse(sx(x), sy(y), r * Z, r * Z * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  }

  function zeichne() {
    const k = S.karte, h = S.held;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#07060c'; ctx.fillRect(0, 0, W, H);
    if (!k || !h || !atlasBild) return;
    if (k.lpc && !lpcBereit()) { ctx.fillStyle = '#ffe27a'; ctx.textAlign = 'center'; text('Die Welt lädt …', W / 2, H / 2, 22 * dpr, '#ffe27a'); return; }
    const t = S.zeit;
    // Kamera
    const sichtB = W / Z, sichtH = H / Z;
    let cx = S.kamera.x + KAMERA.rx, cy = S.kamera.y + KAMERA.ry;
    if (k.b <= sichtB) cx = k.b / 2; else cx = Math.max(sichtB / 2, Math.min(k.b - sichtB / 2, cx));
    if (k.h <= sichtH) cy = k.h / 2; else cy = Math.max(sichtH / 2, Math.min(k.h - sichtH / 2, cy));
    ox = Math.round(W / 2 - cx * Z); oy = Math.round(H / 2 - cy * Z);
    const x0 = Math.max(0, Math.floor(cx - sichtB / 2) - 1), x1 = Math.min(k.b - 1, Math.ceil(cx + sichtB / 2) + 1);
    const y0 = Math.max(0, Math.floor(cy - sichtH / 2) - 1), y1 = Math.min(k.h - 1, Math.ceil(cy + sichtH / 2) + 1);
    // statische Ebenen aus vorgezeichneten Stücken (Boden, Übergänge, Schatten, Bäume, Wände, Zäune)
    if (k !== chunkKarte || k.version !== chunkVersion) { chunkKarte = k; chunkVersion = k.version; for (const n in chunks) delete chunks[n]; fackelOrte = []; for (let i = 0; i < k.deko.length; i++) if (fackelSet.has(k.deko[i])) fackelOrte.push(i); }
    const s = Z / K;
    for (let cy0 = Math.floor(y0 / CH); cy0 <= Math.floor(y1 / CH); cy0++) for (let cx0 = Math.floor(x0 / CH); cx0 <= Math.floor(x1 / CH); cx0++) {
      const c = chunk(k, cx0, cy0);
      ctx.drawImage(c, ox + cx0 * CH * Z, oy + cy0 * CH * Z, c.width * s, c.height * s);
    }
    // bewegte Dinge auf dem Boden: Wasser, Lava, Fackeln
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const ty = k.typ[y * k.b + x];
      if (ty === 4) { const a = 0.05 + 0.05 * Math.sin(t * 1.7 + x * 0.9 + y * 1.3); ctx.fillStyle = 'rgba(210,240,255,' + a + ')'; ctx.fillRect(ox + x * Z, oy + y * Z, Z, Z);
        if (((x * 7 + y * 13) % 5) === 0) { const p = (t * 0.6 + x * 0.37 + y * 0.21) % 1; ctx.fillStyle = 'rgba(235,250,255,' + (0.5 * Math.sin(p * Math.PI)) + ')'; ctx.fillRect(ox + (x + 0.3 + p * 0.3) * Z, oy + (y + 0.5) * Z, Z * 0.25, Math.max(1, Z / 32)); } }
      else if (ty === 6) { const a = 0.12 + 0.12 * Math.sin(t * 2.3 + x + y * 0.7); ctx.fillStyle = 'rgba(255,170,60,' + a + ')'; ctx.fillRect(ox + x * Z, oy + y * Z, Z, Z); }
    }
    const fr = ((t * 8) | 0) % 5;
    for (const i of fackelOrte) { const x = i % k.b, y = (i / k.b) | 0; if (x < x0 || x > x1 || y < y0 || y > y1) continue; kachel(ctx, FACKEL[(fr + x) % 5], ox + x * Z, oy + y * Z, Z, Z); }
    // flache LPC-Stücke (Steinchen, Pilze) direkt auf den Boden
    const sm = Z / 32;
    if (k.lpc) for (const st of k.lpc.stuecke) { if (!st.flach || st.x > x1 + 1 || st.x + st.w < x0 - 1 || st.y > y1 + 1 || st.y + st.h < y0 - 1) continue; zeichneStueck(ctx, st.name, ox + st.x * Z, oy + st.y * Z, sm); }
    // Netzfelder und angekündigte Angriffe der Bosse (rot am Boden, füllen sich bis zum Einschlag)
    for (const n of NETZE) zeichneNetzfeld(n, t);
    if (k.gitter) for (const p of k.gitter) if (p.zu) { const gx = ox + p.x * Z, gy = oy + p.y * Z; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(gx, gy + Z * 0.7, Z, Z * 0.3); ctx.fillStyle = '#4a4a58'; for (let i = 0; i < 4; i++) ctx.fillRect(gx + Z * (0.1 + i * 0.25), gy - Z * 0.6, Math.max(2, Z * 0.08), Z * 1.55); ctx.fillRect(gx, gy - Z * 0.5, Z, Math.max(2, Z * 0.08)); ctx.fillRect(gx, gy + Z * 0.4, Z, Math.max(2, Z * 0.08)); ctx.fillStyle = '#8a8a9a'; for (let i = 0; i < 4; i++) ctx.fillRect(gx + Z * (0.1 + i * 0.25), gy - Z * 0.6, Math.max(1, Z * 0.03), Z * 1.55); }
    for (const w of WARN) zeichneWarnung(w, t);
    // Bodeneffekte: Warnungen
    for (const m of S.monster) {
      if (m.tot) continue;
      if (m.zustand === 'anlauf') {
        ctx.save(); ctx.translate(sx(m.x), sy(m.y)); ctx.rotate(Math.atan2(m.ry, m.rx));
        ctx.fillStyle = 'rgba(255,60,40,' + (0.18 + 0.2 * (1 - m.t / 0.6)) + ')'; ctx.fillRect(0, -m.r * Z, 5.5 * Z, m.r * 2 * Z); ctx.restore();
      } else if (m.zustand === 'stampfen') {
        const p = 1 - m.t / 1.0;
        ctx.fillStyle = 'rgba(255,50,30,0.16)'; ctx.beginPath(); ctx.ellipse(sx(m.x), sy(m.y), 2.8 * Z, 2.8 * Z * 0.7, 0, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(255,90,40,0.3)'; ctx.beginPath(); ctx.ellipse(sx(m.x), sy(m.y), 2.8 * Z * p, 2.8 * Z * 0.7 * p, 0, 0, 6.283); ctx.fill();
      }
    }
    // Objekte am Boden
    for (const o of k.objekte) {
      if (o.x < x0 - 2 || o.x > x1 + 2 || o.y < y0 - 2 || o.y > y1 + 2) continue;
      if (o.art === 'tor' && o.glanz) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 3); ctx.drawImage(g(o.glanz), sx(o.x) - Z * 1.2, sy(o.y) - Z * 1.4, Z * 2.4, Z * 2.4); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
      if (o.art === 'tor' && o.kachel) kachel(ctx, o.bild, ox + o.kachel.x * Z, oy + o.kachel.y * Z, Z, Z);
      else if (o.art === 'treppe' && (o.bild === 'leiter' || o.bild === 'stufen')) {
        if (o.bild === 'leiter') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3; ctx.drawImage(strahl('255,240,200'), sx(o.x) - Z * 0.6, sy(o.y) - Z * 2.6, Z * 1.2, Z * 2.8); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; zeichneStueck(ctx, 'leiter', sx(o.x) - Z * 0.5, sy(o.y) - Z * 2.2, Z / 32); }
        else { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(sx(o.x), sy(o.y) + Z * 0.2, Z * 1.2, Z * 0.7, 0, 0, 6.283); ctx.fill(); zeichneStueck(ctx, 'stufenAb', sx(o.x) - Z, sy(o.y) - Z * 1.1, Z / 32 * 0.67); }
      }
      else if (o.art === 'treppe') {
        if (o.bild === 'portalStern') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 4); ctx.drawImage(g('150,120,255'), sx(o.x) - Z, sy(o.y) - Z, Z * 2, Z * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
        kachel(ctx, o.bild, sx(o.x) - Z / 2, sy(o.y) - Z / 2, Z, Z);
      } else if (o.art === 'banner') zeichneBanner(o, t);
      else if (o.art === 'zauberkreis') zeichneZauberkreis(o, t);
      else if (o.art === 'ring') { const cx = sx(o.x), cy = sy(o.y), rx = o.r * Z, ry = o.r * Z * 0.8; ctx.strokeStyle = '#c8a060'; ctx.lineWidth = Math.max(2, Z * 0.07); ctx.beginPath(); ctx.ellipse(cx, cy - Z * 0.35, rx, ry, 0, 0, 6.283); ctx.stroke(); ctx.strokeStyle = '#8a6a3a'; ctx.beginPath(); ctx.ellipse(cx, cy - Z * 0.15, rx, ry, 0, 0, 6.283); ctx.stroke(); ctx.fillStyle = '#5a3a20'; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; ctx.fillRect(cx + Math.cos(a) * rx - Z * 0.07, cy + Math.sin(a) * ry - Z * 0.55, Z * 0.14, Z * 0.55); } }
      else if (o.art === 'platz') {
        ctx.strokeStyle = 'rgba(255,230,160,0.35)'; ctx.lineWidth = Math.max(1, Z / 20); ctx.setLineDash([Z / 5, Z / 7]);
        ctx.strokeRect(sx(o.x0) + 2, sy(o.y0) + 2, (o.x1 - o.x0) * Z - 4, (o.y1 - o.y0) * Z - 4); ctx.setLineDash([]);
      }
    }
    // Figuren nach y sortiert
    liste.length = 0;
    for (const m of S.monster) liste.push(m);
    for (const b of S.beute) liste.push(b);
    for (const o of k.objekte) if (SORTIERT[o.art]) liste.push(o);
    for (const a of S.tiere) liste.push(a);
    liste.push(h);
    if (k.lpc) for (const st of k.lpc.stuecke) { if (st.flach || st.x > x1 + 1 || st.x + st.w < x0 - 1 || st.y > y1 + 2 || st.y + st.h < y0 - 1) continue; liste.push(st); }
    liste.sort((a, b) => (a.fy !== undefined ? a.fy : a.y) - (b.fy !== undefined ? b.fy : b.y));
    for (const e of liste) {
      if (e.fy !== undefined) { zeichneStueck(ctx, e.name, ox + e.x * Z, oy + e.y * Z, sm); continue; }
      if (e.x < x0 - 3 || e.x > x1 + 3 || e.y < y0 - 3 || e.y > y1 + 4) continue;
      if (e === h) zeichneHeld(h, t);
      else if (e.d) zeichneMonster(e, t);
      else if (e.art === 'npc') zeichneNpc(e, t);
      else if (e.art === 'feuer') zeichneFeuer(e, t);
      else if (e.art === 'pfahl') zeichnePfahl(e, t);
      else if (e.art === 'fund') zeichneFund(e, t);
      else if (WELT_DING[e.art]) WELT_DING[e.art](e, t);
      else if (e.art === 'truhe') { if (e.versteckt && Math.hypot(h.x - e.x, h.y - e.y) > 3.2) continue; schatten(e.x, e.y + 0.35, 0.45, 0.3); kachel(ctx, e.offen ? 'truheAuf' : 'truheZu', sx(e.x) - Z / 2, sy(e.y) - Z / 2, Z, Z); if (!e.offen) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 3); ctx.drawImage(g('255,210,100'), sx(e.x) - Z * 0.7, sy(e.y) - Z * 0.7, Z * 1.4, Z * 1.4); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } }
      else if (e.art && e.wert !== undefined || e.art === 'gegenstand' || e.art === 'trank' || e.art === 'essen' || e.art === 'stein' || e.art === 'karte') zeichneBeute(e, t);
      else if (e.bild || e.schueler || e.uebt) zeichneTier(e, t);
    }
    // Geschosse
    for (const p of S.geschosse) zeichneGeschoss(p, t);
    // Blitze
    if (BLITZE.length) {
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const b of BLITZE) {
        const a = 1 - b.t / b.max;
        for (const [breite, farbe] of [[Z * 0.22, 'rgba(120,170,255,' + 0.5 * a + ')'], [Z * 0.07, 'rgba(240,250,255,' + a + ')']]) {
          ctx.strokeStyle = farbe; ctx.lineWidth = breite; ctx.beginPath(); ctx.moveTo(sx(b.p[0]), sy(b.p[1]));
          for (let i = 2; i < b.p.length; i += 2) ctx.lineTo(sx(b.p[i]), sy(b.p[i + 1]));
          ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // Schlagbögen
    for (const b of BOEGEN) {
      const p = b.t / b.max, a = 1 - p;
      ctx.save(); ctx.translate(sx(b.x), sy(b.y)); ctx.rotate(b.w);
      ctx.globalAlpha = a; ctx.strokeStyle = b.farbe; ctx.lineCap = 'round';
      const r = b.r * Z * (0.75 + 0.25 * p), von = -b.breite / 2 + p * 0.3, bis = b.breite / 2 * (0.4 + p * 0.6);
      ctx.lineWidth = Z * 0.22 * a + 1; ctx.beginPath(); ctx.arc(0, 0, r, von, bis); ctx.stroke();
      ctx.lineWidth = Z * 0.08 * a + 1; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.82, von + 0.1, bis); ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1;
    }
    // Ringe
    for (const r of RINGE) {
      const p = r.t / r.max;
      ctx.globalAlpha = 1 - p; ctx.strokeStyle = r.farbe; ctx.lineWidth = Math.max(1, r.dicke * Z * (1 - p));
      ctx.beginPath(); ctx.ellipse(sx(r.x), sy(r.y), r.r * Z * (0.3 + 0.7 * p), r.r * Z * 0.7 * (0.3 + 0.7 * p), 0, 0, 6.283); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Effekt-Animationen
    for (const f of FXL) {
      const p = f.t / f.dauer;
      ctx.globalCompositeOperation = f.add ? 'lighter' : 'source-over'; ctx.globalAlpha = f.ausblenden ? Math.max(0, 1 - p) : 1;
      zeichneFx(ctx, f.name, sx(f.x), sy(f.y), p, f.w, f.s * Z / 32);
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    // Funken
    for (let i = 0; i < T.n; i++) {
      const a = T.leben[i] / T.max[i], s = Math.max(1, T.gr[i] * Z * (T.art[i] === 1 ? 1 : 0.5 + a * 0.5));
      ctx.globalAlpha = Math.min(1, a * 1.6);
      ctx.fillStyle = FARBEN[T.farbe[i]];
      ctx.fillRect(sx(T.x[i]) - s / 2, sy(T.y[i] - T.z[i]) - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    // Licht: Dunkelheit der Karte + Nacht und Wetter draußen
    const aussen = GEBIETE[k.id] && (GEBIETE[k.id].art === 'feld' || GEBIETE[k.id].art === 'lager' || GEBIETE[k.id].art === 'stadt');
    const nacht = aussen ? nachtStaerke() : 0, wetter = aussen ? S.wetter.art : 'klar';
    const dunkel = Math.min(0.9, (k.dunkel || 0) + nacht * 0.58 + (wetter === 'nebel' ? 0.1 : wetter === 'regen' ? 0.08 : 0));
    if (dunkel > 0) zeichneLicht(k, dunkel, t, h, x0, x1, y0, y1);
    // warme Lichter (auch ohne Dunkelheit)
    ctx.globalCompositeOperation = 'lighter';
    for (const L of k.lichter) {
      if (L.x < x0 - 4 || L.x > x1 + 4 || L.y < y0 - 4 || L.y > y1 + 4) continue;
      const fl = 1 + (L.flacker ? Math.sin(t * 9 + L.x) * 0.05 * L.flacker + Math.sin(t * 23 + L.y) * 0.03 : 0);
      ctx.globalAlpha = (dunkel ? 0.35 : 0.22); const r = L.r * Z * 0.9 * fl;
      ctx.drawImage(g(L.farbe), sx(L.x) - r, sy(L.y) - r, r * 2, r * 2);
    }
    // Lichtsäulen
    for (const s of SAEULEN) {
      const p = s.t / s.max, a = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
      ctx.globalAlpha = a; const b = Z * (1.4 - 0.5 * p);
      ctx.drawImage(strahl(s.farbe), sx(s.x) - b / 2, sy(s.y) - Z * 7, b, Z * 7.2);
      ctx.drawImage(g(s.farbe), sx(s.x) - Z * 1.5, sy(s.y) - Z * 1.2, Z * 3, Z * 2);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // Stimmung: Farbton je Gebiet, schwebende Teilchen, Tageszeit, Wetter, Vignette
    stimmung(k, t, x0, x1, y0, y1, aussen, nacht, wetter);
    // Namen über Leuten und Toren
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    for (const o of k.objekte) {
      if (o.x < x0 - 2 || o.x > x1 + 2 || o.y < y0 - 2 || o.y > y1 + 2) continue;
      if (o.art === 'npc') {
        text(o.name, sx(o.x), sy(o.y) - Z * 0.95, 13 * ui, '#fff4d6');
        if (npcHatWas(o)) { const hop = Math.abs(Math.sin(t * 4)) * Z * 0.12; text('!', sx(o.x), sy(o.y) - Z * 1.3 - hop, 24 * ui, '#ffd23f'); }
      } else if (o.art === 'tor') { const p = o.schild || o; text(o.text, sx(p.x), sy(p.y) - (o.schild ? 0 : Z * 0.9), 14 * ui, '#ffe9b0'); }
      else if (o.art === 'reisestein') text('Reisestein', sx(o.x), sy(o.y) - Z * 1.6, 13 * ui, '#bfe4ff');
      else if (o.art === 'schrein') text('Schrein', sx(o.x), sy(o.y) - Z * 1.9, 13 * ui, '#ffe9b0');
      else if ((o.art === 'lore' || o.art === 'aussicht') && !S.held.entdeckt[o.geheim] && Math.hypot(o.x - S.held.x, o.y - S.held.y) < 5) text('?', sx(o.x), sy(o.y) - Z * 1.5 - Math.abs(Math.sin(t * 3)) * Z * 0.1, 20 * ui, '#8ef0ff');
      else if (o.art === 'treppe') text(o.ziel === 'ab' ? 'Tiefer hinab' : 'Ausgang', sx(o.x), sy(o.y) - Z * 0.7, 13 * ui, '#ffe9b0');
    }
    // Monster-Namen und Leben
    for (const m of S.monster) {
      if (m.tot || m.puppe || m.boss || m.x < x0 || m.x > x1 || m.y < y0 || m.y > y1) continue;
      const top = sy(m.y + 0.3 - m.gr) - Z * 0.12;
      if (m.elite) { text(m.name + ' · L' + m.l, sx(m.x), top - Z * 0.18 - (m.eigenText ? 15 * Math.max(ui, dpr) : 0), 12 * ui, m.pruefName ? '#ffd23f' : '#ffcf6a'); if (m.eigenText) text(m.eigenText, sx(m.x), top - Z * 0.18, 11 * ui, '#ff9a6a'); }
      if (m.leben < m.max && m.wach) {
        const bw = Z * 0.9 * Math.max(0.8, m.gr), bh = Math.max(3, Z * 0.09);
        ctx.fillStyle = 'rgba(10,8,20,0.8)'; ctx.fillRect(sx(m.x) - bw / 2 - 1, top - bh - 1, bw + 2, bh + 2);
        ctx.fillStyle = m.elite ? '#ffb627' : '#ff4a4a'; ctx.fillRect(sx(m.x) - bw / 2, top - bh, bw * Math.max(0, m.leben / m.max), bh);
      } else if (!m.elite && m.wach && m.l > h.level + 2) text('L' + m.l, sx(m.x), top, 11 * ui, '#ff8a7a');
    }
    // Zahlen
    for (const z of ZAHLEN) {
      if (!z.aktiv) continue;
      const p = z.t / z.max;
      const steig = 1 - Math.pow(1 - Math.min(1, p * 1.4), 2);
      let skal = z.krit ? (p < 0.12 ? 2.2 - p / 0.12 * 0.9 : 1.3) : (p < 0.1 ? 1.5 - p / 0.1 * 0.5 : 1);
      ctx.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1;
      text(z.text, sx(z.x), sy(z.y) - steig * Z * 0.9, 21 * ui * z.gr * skal, z.farbe);
    }
    ctx.globalAlpha = 1;
    // Bildschirm: Treffer, wenig Leben, Ausraster, Übergang
    const anteil = h.leben / S.werte.leben;
    let rot = KAMERA.blitz;
    if (anteil < 0.3 && !h.tot) rot = Math.max(rot, 0.22 + 0.12 * Math.sin(t * 5));
    if (S.kompass.ausraster > 0) rot = Math.max(rot, 0.3 + 0.1 * Math.sin(t * 12));
    if (rot > 0.01) {
      ctx.globalAlpha = Math.min(1, rot * 1.6);
      ctx.drawImage(farbVignette(KAMERA.blitz > 0.01 ? KAMERA.blitzFarbe : '255,40,40'), 0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    let schwarz = 0;
    if (S.uebergang) { const u = S.uebergang.t; schwarz = u < 0.3 ? u / 0.3 : Math.max(0, 1 - (u - 0.3) / 0.35); }
    if (h.tot) schwarz = Math.max(schwarz, Math.min(0.85, h.tot / 2));
    if (schwarz > 0) { ctx.fillStyle = 'rgba(5,4,10,' + schwarz + ')'; ctx.fillRect(0, 0, W, H); }
  }

  const vigCache = {};
  function farbVignette(f) {
    let c = vigCache[f]; if (c) return c;
    c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d'); x.drawImage(vignette, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgb(' + f + ')'; x.fillRect(0, 0, 256, 256);
    vigCache[f] = c; return c;
  }

  function zeichneLicht(k, dunkel, t, h, x0, x1, y0, y1) {
    const f = lc.width / W;
    lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, lc.width, lc.height);
    lx.fillStyle = 'rgba(3,3,10,' + dunkel + ')'; lx.fillRect(0, 0, lc.width, lc.height);
    lx.globalCompositeOperation = 'destination-out';
    const loch = (x, y, r, a) => { lx.globalAlpha = a; const rr = r * Z * f; lx.drawImage(licht, (ox + x * Z) * f - rr, (oy + y * Z) * f - rr, rr * 2, rr * 2); };
    const fl = 1 + Math.sin(t * 7) * 0.02;
    loch(h.x, h.y - 0.3, 6.2 * fl, 1); loch(h.x, h.y - 0.3, 3.2, 1);
    for (const L of k.lichter) { if (L.x < x0 - 5 || L.x > x1 + 5 || L.y < y0 - 5 || L.y > y1 + 5) continue; loch(L.x, L.y, L.r * (1 + Math.sin(t * 9 + L.x) * 0.04 * (L.flacker || 0)), 0.95); }
    for (const p of S.geschosse) if (p.bild === 'feuerball' || p.bild === 'magie' || p.bild === 'flamme') loch(p.x, p.y, 2.2, 0.7);
    for (const b of S.beute) if (b.sel >= 1) loch(b.x, b.y, 1.4, 0.6);
    for (const o of k.objekte) if (o.art === 'treppe') loch(o.x, o.y, 2.2, 0.6);
    for (const m of S.monster) if (m.boss && !m.tot) loch(m.x, m.y, 2.5, 0.5);
    lx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = true; ctx.drawImage(lc, 0, 0, W, H); ctx.imageSmoothingEnabled = false;
  }

  function npcHatWas(o) {
    const h = S.held;
    if (o.rolle === 'meister') { const p = h.pruefung; return h.klasse === 'neuling' && h.level >= PRUEFUNG_LEVEL && (!p || (p.klasse === o.klasse && p.n >= PRUEFUNGEN[p.klasse].n && p.elite)); }
    if (o.rolle === 'schmied') return !h.schmiedGeschenk;
    return false;
  }

  function zeichneHeld(h, t) {
    const k = S.kompass, z = zustand(k), st = staerke(k);
    let x = h.x, y = h.y - (h.hoehe || 0);
    if (h.lunge > 0) { const p = Math.sin(h.lunge / 0.14 * Math.PI) * 0.22; x += Math.cos(h.lungeW) * p; y += Math.sin(h.lungeW) * p * 0.8; }
    // Kompass-Schein
    if (z !== 'mitte' && !h.tot) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.45 * st + 0.1 * Math.sin(t * 4);
      const f = hexRgb(ZUSTAENDE[z].farbe), r = Z * (0.9 + 0.3 * st);
      ctx.drawImage(g(f), sx(x) - r, sy(y + 0.3) - r * 0.55, r * 2, r * 1.1);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      if (z === 'ausraster' && Math.random() < 0.5) funke(h.x + (Math.random() - 0.5) * 0.6, h.y, 0, 0, 0.6, 0.12, FN.rot, 2, 0.2);
    }
    schatten(h.x, h.y + 0.3, 0.38 * (1 - (h.hoehe || 0) * 0.3), 0.32);
    if (h.langsam > 0) { ctx.strokeStyle = 'rgba(230,230,255,0.6)'; ctx.lineWidth = Math.max(1, Z / 32); for (let i = 0; i < 6; i++) { const a = i * 1.05; ctx.beginPath(); ctx.moveTo(sx(h.x), sy(h.y + 0.25)); ctx.lineTo(sx(h.x + Math.cos(a) * 0.55), sy(h.y + 0.25 + Math.sin(a) * 0.3)); ctx.stroke(); } }
    const fig = heldFigur(h), mal = Z / 32;
    let anim = 'idle', frame = Math.floor(t * 2) % 2, dir = richtungVon(h.blickX, h.blickY);
    if (h.anim && !fig[h.anim.name] && (h.anim.name === 'backslash' || h.anim.name === 'thrust') && fig.slash) h.anim.name = 'slash';
    if (h.anim && fig[h.anim.name]) { anim = h.anim.name; const p = h.anim.t / h.anim.dauer; frame = Math.floor(p * fig[anim].n); if (h.anim.drehen) dir = [2, 1, 0, 3][Math.floor(p * 4) % 4]; }
    else if (h.anim && h.anim.name === 'halfslash') { anim = 'slash'; frame = Math.floor(h.anim.t / h.anim.dauer * 6); dir = [2, 1, 0, 3][Math.floor(h.anim.t / h.anim.dauer * 4) % 4]; }
    else if (h.laeuft || h.ausweichT > 0) { if (fig.run) { anim = 'run'; frame = Math.floor(h.wipp * 1.15) % 8; } else { anim = 'walk'; frame = 1 + (Math.floor(h.wipp * 1.3) % 8); } }
    if (h.rastet) { anim = 'idle'; frame = 0; dir = 2; }
    if (h.tot) { anim = 'hurt'; frame = Math.min(5, Math.floor(h.tot * 4)); }
    const bx = sx(x), by = sy(y + 0.32);
    if (h.ausweichT > 0) ctx.globalAlpha = 0.6;
    if (h.tot) ctx.globalAlpha = Math.max(0, 1 - h.tot);
    if (h.getroffenT < 0.14 && Math.floor(t * 40) % 2) ctx.globalAlpha = 0.5;
    if (anim === 'idle' && !h.tot) { const atem = 1 + Math.sin(t * 2.4) * 0.018; ctx.save(); ctx.translate(bx, by); ctx.scale(1, atem); zeichneFigur(ctx, fig, anim, dir, frame, 0, 0, mal); ctx.restore(); }
    else zeichneFigur(ctx, fig, anim, dir, frame, bx, by, mal);
    if (h.getroffenT < 0.12 && !h.tot) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; zeichneFigur(ctx, fig, anim, dir, frame, bx, by, mal); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = 1;
    // leuchtende Waffe ab +7
    const wf = h.waffe;
    if (wf && wf.plus >= 7 && !h.leihKlasse) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + 0.25 * Math.sin(t * 5) + (wf.plus - 7) * 0.08;
      const f = wf.plus >= 10 ? '255,190,60' : wf.plus >= 9 ? '200,120,255' : '120,200,255', r = Z * 0.55;
      ctx.drawImage(g(f), bx + (h.blickX < 0 ? -1 : 1) * Z * 0.28 - r, by - Z * 0.6 - r, r * 2, r * 2);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      if (Math.random() < 0.15) funke(h.x + (h.blickX < 0 ? -0.28 : 0.28), h.y - 0.1, 0, 0, 0.6, 0.08, FN.hellblau, 2, 0.3);
    }
    if (h.schild > 0) { ctx.strokeStyle = 'rgba(130,210,255,' + (0.5 + 0.3 * Math.sin(t * 8)) + ')'; ctx.lineWidth = Math.max(2, Z * 0.05); ctx.beginPath(); ctx.arc(bx, by - Z * 0.45, Z * 0.62, 0, 6.283); ctx.stroke(); }
    if (h.kritLadung > 0) { ctx.fillStyle = '#4fe08a'; for (let i = 0; i < h.kritLadung; i++) { const a = t * 3 + i * 2.09; ctx.fillRect(bx + Math.cos(a) * Z * 0.5 - 2, by - Z * 0.5 + Math.sin(a) * Z * 0.2 - 2, 5, 5); } }
    if (h.rastet && Math.random() < 0.1) funke(h.x + (Math.random() - 0.5) * 0.6, h.y - 0.3, 0, 0, 1.2, 0.08, FN.gelb, 3, 0.4);
  }

  function zeichneMonster(m, t) {
    const d = m.d;
    if (m.unsichtbar > 0 && !m.tot) return;
    if (d.objekt) return zeichneObjektMonster(m, t);
    let x = m.x, y = m.y, a = 1, sk = 1, z = 0;
    if (m.flug > 0) z += 1.6 + Math.sin(t * 2) * 0.15;
    if (m.erscheinen > 0) { a = 1 - m.erscheinen / 0.5; sk = 0.6 + 0.4 * a; }
    if (m.tot) { const p = Math.min(1, m.tot / 0.45); a = 1 - p; sk = 1 + p * 0.3; z = p * 0.4; }
    if (d.fliegt) z += 0.3 + Math.sin(m.phase * 5) * 0.08;
    else if (m.wach && !m.puppe && m.zustand === 'jagd') z += Math.abs(Math.sin(m.phase * 9)) * 0.06;
    const h = S.held;
    if (m.zustand === 'ausholen') { const dx = m.x - h.x, dy = m.y - h.y, dd = Math.hypot(dx, dy) || 1; x += dx / dd * 0.12; y += dy / dd * 0.08; }
    if (m.stoss > 0) { m.stoss -= 1 / 60; const dx = h.x - m.x, dy = h.y - m.y, dd = Math.hypot(dx, dy) || 1; x += dx / dd * 0.2; y += dy / dd * 0.15; }
    const gr = m.gr;
    // Aura für Elite und Boss
    if (!m.tot && (m.elite || m.boss)) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + 0.2 * Math.sin(t * 4 + m.phase);
      const r = Z * gr * 0.85; ctx.drawImage(g(m.boss ? '255,80,40' : '255,190,60'), sx(x) - r, sy(y + 0.3) - r * 0.5, r * 2, r);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    schatten(x, y + 0.3, 0.36 * gr * (d.fliegt ? 0.7 : 1), d.fliegt ? 0.2 : 0.32);
    if (LPC_FIGUR[m.id] && zeichneMonsterFigur(m, t, x, y, a, sk, z)) return;
    let sq = 1;
    if (m.flash > 0) sq = 0.86; else if (!m.puppe) sq = 1 + Math.sin(m.phase * 3) * 0.025;
    if (m.zustand === 'anlauf' || m.zustand === 'stampfen') sq = 0.88 + Math.sin(t * 30) * 0.04;
    const w = Z * gr * sk * (2 - sq), hh = Z * gr * sk * sq;
    const bx = sx(x), by = sy(y + 0.32 - z);
    ctx.save(); ctx.translate(bx, by);
    if (m.puppe && m.wackel > 0) ctx.rotate(Math.sin(m.wackel * 30) * m.wackel * 0.3);
    if (m.blick > 0 && !m.puppe) ctx.scale(-1, 1);
    ctx.globalAlpha = a;
    if (m.elite && !m.tot) { const sil = silhouette(d.bild, '#ffcc40'), o = Math.max(1, Z / 24); for (const [ddx, ddy] of [[-o, 0], [o, 0], [0, -o], [0, o]]) ctx.drawImage(sil, -w / 2 + ddx, -hh + ddy, w, hh); }
    const lpcArt = MON_LPC[m.id];
    if (lpcArt && zeichneLpcMonster(lpcTest, lpcArt, 2, 0, 0, 0, 1)) {
      const h2 = S.held, dir = m.wach ? richtungVon(h2.x - m.x, h2.y - m.y) : 2;
      ctx.restore(); ctx.save(); ctx.globalAlpha = a; ctx.translate(bx, by); ctx.scale(sk * (2 - sq), sk * sq);
      zeichneLpcMonster(ctx, lpcArt, dir, Math.floor(m.phase * 8), 0, 0, Z / 32 * gr);
      if (m.flash > 0 || m.tot) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; zeichneLpcMonster(ctx, lpcArt, dir, Math.floor(m.phase * 8), 0, 0, Z / 32 * gr); }
      ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      if (m.betaeubt > 0) { ctx.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const an = t * 5 + i * 2.1; ctx.fillRect(bx + Math.cos(an) * Z * 0.3 - 2, by - hh - Z * 0.05 + Math.sin(an) * Z * 0.08, 4, 4); } }
      return;
    }
    kachel(ctx, d.bild, -w / 2, -hh, w, hh);
    if (m.eis > 0) { ctx.globalAlpha = a * 0.55; ctx.drawImage(silhouette(d.bild, '#9fe0ff'), -w / 2, -hh, w, hh); ctx.globalAlpha = a; }
    if (d.tint) { ctx.globalAlpha = a * 0.35; ctx.drawImage(silhouette(d.bild, d.tint), -w / 2, -hh, w, hh); ctx.globalAlpha = a; }
    let weiss = m.flash > 0 ? m.flash / 0.12 : 0;
    if (m.tot) weiss = Math.max(weiss, 0.8);
    if (weiss > 0) { ctx.globalAlpha = a * weiss; ctx.drawImage(silhouette(d.bild, '#ffffff'), -w / 2, -hh, w, hh); }
    if (m.zustand === 'ausholen' || m.zustand === 'anlauf' || m.zustand === 'zielen' || m.zustand === 'stampfen') { ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 25); ctx.drawImage(silhouette(d.bild, '#ff3020'), -w / 2, -hh, w, hh); }
    ctx.restore(); ctx.globalAlpha = 1;
    if (m.betaeubt > 0 && !(m.eis > 0)) { ctx.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const an = t * 5 + i * 2.1; ctx.fillRect(bx + Math.cos(an) * Z * 0.3 - 2, by - hh - Z * 0.05 + Math.sin(an) * Z * 0.08, 4, 4); } }
    if (m.brennt && Math.random() < 0.5) funke(m.x + (Math.random() - 0.5) * 0.5 * m.gr, m.y - 0.2, 0, 0, 0.5, 0.1, Math.random() < 0.5 ? FN.orange : FN.gelb, 2, 0.3);
    if (m.unverwundbar && !m.tot) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(150,200,255,' + (0.5 + 0.25 * Math.sin(t * 6)) + ')'; ctx.lineWidth = Math.max(2, Z * 0.06); ctx.beginPath(); ctx.arc(bx, by - hh * 0.5, Math.max(w, hh) * 0.6, 0, 6.283); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    if (m.schlaeft && !m.wach) text('z', bx + Z * 0.5, by - hh + Math.sin(t * 2) * 4, 16 * ui, '#cfe3ff');
  }

  // Menschenähnliche Monster als LPC-Figur: Laufen, Ausholen (erste Rahmen) und Nachschwung, Werfen/Zaubern, Treffer, Fallen
  function zeichneMonsterFigur(m, t, x, y, a, sk, z) {
    const M = LPC_FIGUR[m.id], fig = monsterFigur(m.id); if (!fig || !fig.walk) return false;
    const h = S.held, bew = Math.abs(m.x - (m.lx == null ? m.x : m.lx)) + Math.abs(m.y - (m.ly == null ? m.y : m.ly)) > 0.003; m.lx = m.x; m.ly = m.y;
    if (bew) m.bewT = 0.15; else if (m.bewT > 0) m.bewT -= 1 / 60;
    let dir = m.wach ? richtungVon(h.x - m.x, h.y - m.y) : m.richtung != null ? m.richtung : 2;
    if (bew && !m.wach) dir = richtungVon(m.wx - m.x, m.wy - m.y);
    let anim = 'idle', frame = Math.floor(t * 2 + m.phase) % 2;
    if (m.tot) { anim = 'hurt'; frame = Math.min(5, Math.floor(m.tot / 0.45 * 6)); }
    else if (m.zustand === 'ausholen') { anim = 'slash'; frame = Math.min(3, Math.floor((1 - m.t / 0.42) * 4)); }
    else if (m.stoss > 0) { anim = 'slash'; frame = m.stoss > 0.06 ? 4 : 5; }
    else if (m.zustand === 'zielen') { anim = M.zauber ? 'spellcast' : 'thrust'; frame = Math.min(6, Math.floor((1 - m.t / 0.5) * 7)); }
    else if (m.zustand === 'anlauf') { anim = 'thrust'; frame = 1; }
    else if (m.zustand === 'rennen' || (bew || m.bewT > 0)) { const renn = m.zustand === 'rennen' || m.wach; anim = renn && fig.run ? 'run' : 'walk'; frame = anim === 'run' ? Math.floor(m.phase * 12) % 8 : 1 + Math.floor(m.phase * 9) % 8; }
    if (m.betaeubt > 0 && !m.tot && !(m.eis > 0)) { anim = 'hurt'; frame = 1; }
    if (!fig[anim]) anim = 'walk';
    const s = Z / 32 * M.gr * sk * (m.elite ? 1.12 : 1), bx = sx(x), by = sy(y + 0.32 - z);
    ctx.globalAlpha = a;
    if (m.elite && !m.tot) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; zeichneFigur(ctx, fig, anim, dir, frame, bx, by + 1, s * 1.06); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; }
    zeichneFigur(ctx, fig, anim, dir, frame, bx, by, s);
    if (m.flash > 0 || m.eis > 0 || (m.zustand === 'ausholen' && Math.sin(t * 25) > 0)) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = m.eis > 0 ? 0.35 : m.flash > 0 ? 0.7 : 0.22; zeichneFigur(ctx, fig, anim, dir, frame, bx, by, s); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = 1;
    if (m.tot && Math.random() < 0.6) funke(m.x + (Math.random() - 0.5) * 0.6, m.y - Math.random() * 0.9, 0, 0, 0.6, 0.08, FN.grau, 2, 0.2);
    const hh = Z * 1.3 * M.gr;
    if (m.betaeubt > 0 && !(m.eis > 0)) { ctx.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const an = t * 5 + i * 2.1; ctx.fillRect(bx + Math.cos(an) * Z * 0.3 - 2, by - hh + Math.sin(an) * Z * 0.08, 4, 4); } }
    if (m.brennt && Math.random() < 0.5) funke(m.x + (Math.random() - 0.5) * 0.5, m.y - 0.3, 0, 0, 0.5, 0.1, Math.random() < 0.5 ? FN.orange : FN.gelb, 2, 0.4);
    if (m.schlaeft && !m.wach) text('z', bx + Z * 0.5, by - hh + Math.sin(t * 2) * 4, 16 * ui, '#cfe3ff');
    return true;
  }
  // Boss-Objekte: Phylakterium-Kristall, Spinnenei (schlüpft, wenn man es nicht zerstört)
  function zeichneObjektMonster(m, t) {
    const a = m.tot ? Math.max(0, 1 - m.tot / 0.45) : 1, bx = sx(m.x), by = sy(m.y + 0.3);
    schatten(m.x, m.y + 0.3, 0.32, 0.3); ctx.globalAlpha = a;
    if (m.id === 'kristall') {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (0.5 + 0.3 * Math.sin(t * 4 + m.x)); ctx.drawImage(g('120,200,255'), bx - Z, by - Z * 1.6, Z * 2, Z * 2); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'source-over';
      const b = Math.sin(t * 2 + m.x) * Z * 0.08; kachel(ctx, 'mKristall', bx - Z * 0.6, by - Z * 1.3 + b, Z * 1.2, Z * 1.2);
      if (m.flash > 0) { ctx.globalAlpha = 0.7; ctx.drawImage(silhouette('mKristall', '#ffffff'), bx - Z * 0.6, by - Z * 1.3 + b, Z * 1.2, Z * 1.2); }
    } else {
      const p = m.schluepftMax ? 1 - m.schluepft / m.schluepftMax : 0, wack = Math.sin(t * (6 + p * 20)) * p * 0.12;
      ctx.save(); ctx.translate(bx, by - Z * 0.05); ctx.rotate(wack);
      ctx.fillStyle = m.flash > 0 ? '#ffffff' : '#e8e4f0'; ctx.strokeStyle = '#6a5a7a'; ctx.lineWidth = Math.max(1, Z / 24);
      ctx.beginPath(); ctx.ellipse(0, -Z * 0.35, Z * 0.28, Z * 0.36, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(150,60,90,' + (0.2 + p * 0.6) + ')'; ctx.beginPath(); ctx.ellipse(-Z * 0.06, -Z * 0.42, Z * 0.09, Z * 0.13, 0, 0, 6.283); ctx.fill();
      ctx.restore();
      if (m.schluepftMax) { const bw = Z * 0.8; ctx.fillStyle = 'rgba(10,8,20,0.8)'; ctx.fillRect(bx - bw / 2, by - Z * 0.95, bw, Math.max(3, Z * 0.08)); ctx.fillStyle = '#ff7a7a'; ctx.fillRect(bx - bw / 2, by - Z * 0.95, bw * p, Math.max(3, Z * 0.08)); }
    }
    ctx.globalAlpha = 1;
    if (m.leben < m.max && !m.tot) { const bw = Z * 0.8, bh = Math.max(3, Z * 0.08); ctx.fillStyle = 'rgba(10,8,20,0.8)'; ctx.fillRect(bx - bw / 2, by - Z * 1.6, bw, bh); ctx.fillStyle = '#9fd8ff'; ctx.fillRect(bx - bw / 2, by - Z * 1.6, bw * m.leben / m.max, bh); }
  }
  function zeichneWarnung(w, t) {
    const p = Math.min(1, w.t / w.dauer), f = w.farbe, puls = 0.55 + 0.45 * Math.sin(t * 14);
    ctx.save();
    const fl = (alpha) => 'rgba(' + f + ',' + alpha + ')';
    const pfad = (skal) => {
      ctx.beginPath();
      if (w.form === 'kreis') ctx.arc(sx(w.x), sy(w.y), w.r * Z * skal, 0, 6.283);
      else if (w.form === 'ring') { ctx.arc(sx(w.x), sy(w.y), w.r * Z, 0, 6.283); ctx.arc(sx(w.x), sy(w.y), Math.max(0, w.r0 + (w.r - w.r0) * (1 - skal)) * Z, 0, 6.283, true); }
      else if (w.form === 'linie') { ctx.translate(sx(w.x), sy(w.y)); ctx.rotate(w.w); ctx.rect(0, -w.breite / 2 * Z, w.laenge * Z * skal, w.breite * Z); ctx.setTransform(1, 0, 0, 1, 0, 0); }
      else if (w.form === 'kegel') { ctx.moveTo(sx(w.x), sy(w.y)); ctx.arc(sx(w.x), sy(w.y), w.laenge * Z * skal, w.w - w.halb, w.w + w.halb); ctx.closePath(); }
    };
    pfad(1); ctx.fillStyle = fl(0.16); ctx.fill('evenodd'); ctx.strokeStyle = fl(0.5 + 0.3 * puls); ctx.lineWidth = Math.max(2, Z * 0.05); ctx.stroke();
    pfad(p); ctx.fillStyle = fl(0.18 + 0.22 * p); ctx.fill('evenodd');
    ctx.restore();
  }
  function zeichneNetzfeld(n, t) {
    const a = Math.min(1, n.t / 1.5) * 0.6;
    ctx.strokeStyle = 'rgba(235,235,255,' + a + ')'; ctx.lineWidth = Math.max(1, Z / 28);
    ctx.beginPath(); for (let i = 0; i < 8; i++) { const an = i * 0.785; ctx.moveTo(sx(n.x), sy(n.y)); ctx.lineTo(sx(n.x + Math.cos(an) * n.r), sy(n.y + Math.sin(an) * n.r)); } ctx.stroke();
    for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.arc(sx(n.x), sy(n.y), n.r * Z * r / 3.3, 0, 6.283); ctx.stroke(); }
    void t;
  }
  function zeichneNpc(o, t) {
    schatten(o.x, o.y + 0.3, 0.36, 0.3);
    const fig = leuteFigur(o.leute || NPC_LEUTE[o.rolle === 'meister' ? o.klasse : o.rolle]);
    const dir = o.laeuft ? richtungVon(o.zx - o.x, o.zy - o.y) : richtungVon(S.held.x - o.x, S.held.y - o.y);
    if (fig) zeichneFigur(ctx, fig, o.laeuft ? 'walk' : 'idle', dir, o.laeuft ? 1 + (Math.floor((o.phase || 0) * 9) % 8) : Math.floor(t * 1.5 + o.x) % 2, sx(o.x), sy(o.y + 0.32), Z / 32);
    else kachel(ctx, o.bild, sx(o.x) - Z / 2, sy(o.y + 0.32) - Z, Z, Z);
  }
  function zeichneFund(o, t) {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 4);
    ctx.drawImage(g('255,220,120'), sx(o.x) - Z * 0.8, sy(o.y) - Z * 0.8, Z * 1.6, Z * 1.6);
    ctx.drawImage(strahl('255,220,120'), sx(o.x) - Z * 0.25, sy(o.y) - Z * 2.2, Z * 0.5, Z * 2.3);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const b = Math.sin(t * 3) * Z * 0.06; kachel(ctx, o.bild, sx(o.x) - Z * 0.4, sy(o.y) - Z * 0.6 + b, Z * 0.8, Z * 0.8);
    if (Math.random() < 0.1) funke(o.x + (Math.random() - 0.5) * 0.5, o.y, 0, 0, 0.8, 0.08, FN.gelb, 2, 0.3);
  }
  function zeichneTier(e, t) {
    if (e.uebt) return zeichneUebende(e, t);
    if (e.schueler) {
      if (e.drin > 0) return;
      schatten(e.x, e.y + 0.3, 0.32, 0.28);
      if (e.sitzt) { const fig = schuelerFigur(e.puppe.haar); zeichneFigur(ctx, fig, 'idle', e.blick, Math.floor(t * 1.2 + e.phase) % 2, sx(e.x), sy(e.y + 0.32), Z / 32); return; }
      const fig = schuelerFigur(e.puppe.haar), dir = richtungVon(e.zx - e.x, e.zy - e.y);
      zeichneFigur(ctx, fig, e.laeuft ? 'walk' : 'idle', e.laeuft ? dir : 2, e.laeuft ? 1 + (Math.floor(e.wipp) % 8) : Math.floor(t * 1.5) % 2, sx(e.x), sy(e.y + 0.32), Z / 32);
      return;
    }
    schatten(e.x, e.y + 0.3, 0.3, 0.25);
    const bob = e.laeuft ? Math.abs(Math.sin(e.phase * 8)) * 0.06 : 0;
    ctx.save(); ctx.translate(sx(e.x), sy(e.y + 0.32 - bob)); if (e.blick > 0) ctx.scale(-1, 1);
    kachel(ctx, e.bild, -Z / 2, -Z, Z, Z); ctx.restore();
  }
  function zeichneFeuer(o, t) {
    const bx = sx(o.x), by = sy(o.y);
    if (o.esse) {
      ctx.fillStyle = '#4a4a55'; ctx.fillRect(bx - Z * 0.45, by - Z * 0.2, Z * 0.9, Z * 0.55); ctx.fillStyle = '#2a2a33'; ctx.fillRect(bx - Z * 0.35, by - Z * 0.2, Z * 0.7, Z * 0.18);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.2 * Math.sin(t * 7); ctx.drawImage(g('255,110,20'), bx - Z * 0.9, by - Z * 1.1, Z * 1.8, Z * 1.8); ctx.globalAlpha = 1;
      const fr = ((t * 9) | 0) % 3; kachel(ctx, 'flamme' + fr, bx - Z * 0.35, by - Z * 0.65, Z * 0.7, Z * 0.7);
      ctx.globalCompositeOperation = 'source-over';
      if (Math.random() < 0.3) funke(o.x + (Math.random() - 0.5) * 0.4, o.y - 0.3, (Math.random() - 0.5) * 0.6, 0, 1, 0.07, FN.orange, 3, 0.4);
      return;
    }
    ctx.fillStyle = '#5a3a22'; ctx.save(); ctx.translate(bx, by + Z * 0.18);
    ctx.rotate(0.5); ctx.fillRect(-Z * 0.38, -Z * 0.07, Z * 0.76, Z * 0.14); ctx.rotate(-1); ctx.fillRect(-Z * 0.38, -Z * 0.07, Z * 0.76, Z * 0.14); ctx.restore();
    ctx.fillStyle = '#6b6b78'; for (let i = 0; i < 7; i++) { const a = i * 0.9; ctx.beginPath(); ctx.arc(bx + Math.cos(a) * Z * 0.42, by + Z * 0.2 + Math.sin(a) * Z * 0.2, Z * 0.07, 0, 6.283); ctx.fill(); }
    const fr = ((t * 9) | 0) % 3, s = 1 + Math.sin(t * 13) * 0.06;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5; ctx.drawImage(g('255,140,40'), bx - Z, by - Z * 1.1, Z * 2, Z * 2);
    ctx.globalAlpha = 1;
    kachel(ctx, 'flamme' + fr, bx - Z * 0.5 * s, by - Z * 0.75 * s, Z * s, Z * s);
    ctx.globalCompositeOperation = 'source-over';
    if (Math.random() < 0.25) funke(o.x + (Math.random() - 0.5) * 0.4, o.y, (Math.random() - 0.5) * 0.3, 0, 1.2, 0.07, Math.random() < 0.5 ? FN.orange : FN.gelb, 3, 0.4);
  }
  function zeichneBanner(o, t) {
    const bx = sx(o.x), by = sy(o.y), w = Z * 0.5, hh = Z * 0.78;
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(bx - w * 0.62, by - 2, w * 1.24, Math.max(2, Z / 16));
    ctx.fillStyle = o.farbe; ctx.beginPath(); ctx.moveTo(bx - w / 2, by);
    const n = 6;
    for (let i = 0; i <= n; i++) { const yy = by + hh * i / n; ctx.lineTo(bx - w / 2 + Math.sin(t * 2.2 + i * 0.7 + o.x) * Z * 0.03 * i / n, yy); }
    ctx.lineTo(bx, by + hh * 0.82 + Math.sin(t * 2.2 + o.x) * Z * 0.02);
    for (let i = n; i >= 0; i--) { const yy = by + hh * i / n; ctx.lineTo(bx + w / 2 + Math.sin(t * 2.2 + i * 0.7 + o.x + 0.5) * Z * 0.03 * i / n, yy); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(bx + w * 0.3, by, w * 0.2, hh * 0.9);
    ctx.fillStyle = '#ffe27a'; const m = by + hh * 0.38, r = Z * 0.11;
    ctx.beginPath(); ctx.moveTo(bx, m - r * 1.6); ctx.lineTo(bx + r, m); ctx.lineTo(bx, m + r * 1.6); ctx.lineTo(bx - r, m); ctx.closePath(); ctx.fill();
  }
  function zeichnePfahl(o, t) {
    const bx = sx(o.x), by = sy(o.y);
    schatten(o.x, o.y + 0.05, 0.15, 0.3);
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(bx - Z * 0.05, by - Z * 0.75, Z * 0.1, Z * 0.78);
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(bx - Z * 0.1, by - Z * 0.8, Z * 0.2, Z * 0.08);
    const fr = ((t * 10 + o.x) | 0) % 3, s = Z * 0.55 * (1 + Math.sin(t * 15 + o.y) * 0.06);
    ctx.globalCompositeOperation = 'lighter'; kachel(ctx, 'flamme' + fr, bx - s / 2, by - Z * 0.8 - s * 0.85, s, s); ctx.globalCompositeOperation = 'source-over';
    if (Math.random() < 0.08) funke(o.x, o.y - 1.0, (Math.random() - 0.5) * 0.2, 0, 1, 0.06, FN.orange, 3, 0.3);
  }
  const STIMMUNG = {
    stadt: { tint: '255,225,170', a: 0.06, teil: FN.gelb, rate: 5 }, bach: { tint: '220,240,255', a: 0.05, teil: FN.weiss, rate: 5 }, muehle: { tint: '255,235,180', a: 0.06, teil: FN.gelb, rate: 6 },
    tiefwald: { tint: '10,50,40', a: 0.18, teil: FN.gruen, rate: 7 }, pilz: { tint: '80,40,120', a: 0.12, teil: FN.eis, rate: 9 }, spinnenhang: { tint: '40,40,60', a: 0.16, teil: FN.grau, rate: 6 },
    lager: { tint: '255,210,150', a: 0.07, teil: FN.gelb, rate: 5 }, grotte: { tint: '50,20,70', a: 0.16, teil: FN.violett, rate: 5 }, labyrinth: { tint: '70,60,160', a: 0.14, teil: FN.violett, rate: 6 }, spiegel: { tint: '120,160,255', a: 0.12, teil: FN.eis, rate: 6 }, wiese: { tint: '255,240,200', a: 0.05, teil: FN.gelb, rate: 7 },
    wald: { tint: '20,70,50', a: 0.14, teil: FN.gruen, rate: 6 }, hoehle: { tint: '40,50,90', a: 0.12, teil: FN.grau, rate: 4 },
    gruft: { tint: '80,50,130', a: 0.14, teil: FN.violett, rate: 5 }, vulkan: { tint: '255,70,20', a: 0.1, teil: FN.orange, rate: 12 },
  };
  let falter = [], falterKarte = null, voegel = null;
  const FALTER_F = ['#ffe27a', '#ffffff', '#ff9ad5', '#8ef0ff', '#ffb627'];
  function tierchen(k, t, x0, x1, y0, y1) {
    if (falterKarte !== k) {
      falterKarte = k; falter = []; voegel = null;
      const n = k.id === 'stadt' ? 8 : k.biom === 'wiese' || k.biom === 'bach' || k.biom === 'muehle' ? 14 : k.biom === 'lager' ? 5 : 0;
      for (let i = 0; i < n; i++) { let x, y, v = 0; do { x = 3 + Math.random() * (k.b - 6); y = 3 + Math.random() * (k.h - 6); v++; } while (k.fest[Math.floor(y) * k.b + Math.floor(x)] && v < 20); falter.push({ x, y, hx: x, hy: y, ph: Math.random() * 6, f: FALTER_F[i % FALTER_F.length] }); }
    }
    for (const f of falter) {
      f.ph += 1 / 60; f.x = f.hx + Math.sin(f.ph * 0.7) * 1.6 + Math.sin(f.ph * 1.9) * 0.4; f.y = f.hy + Math.cos(f.ph * 0.5) * 1.1;
      if (f.x < x0 - 1 || f.x > x1 + 1 || f.y < y0 - 1 || f.y > y1 + 1) continue;
      const fl = Math.abs(Math.sin(f.ph * 14)), X = sx(f.x), Y = sy(f.y - 0.5 - Math.sin(f.ph * 3) * 0.1), s2 = Math.max(2, Z / 14);
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(X - s2, sy(f.y + 0.2), s2 * 2, s2 / 2);
      ctx.fillStyle = f.f; ctx.fillRect(X - s2 * (0.3 + fl), Y - s2 / 2, s2 * (0.3 + fl), s2); ctx.fillRect(X, Y - s2 / 2, s2 * (0.3 + fl), s2);
      ctx.fillStyle = '#3a2a1a'; ctx.fillRect(X - 1, Y - s2 / 2, 2, s2);
    }
    // Vogelschwarm zieht ab und zu über die Wiese
    if ((k.biom === 'wiese' || k.biom === 'muehle' || k.biom === 'bach' || k.id === 'stadt') && !voegel && Math.random() < 0.002) voegel = { x: x0 - 2, y: y0 + Math.random() * (y1 - y0) * 0.6, t: 0 };
    if (voegel) {
      voegel.t += 1 / 60; voegel.x += 4.5 / 60; voegel.y -= 0.6 / 60;
      for (let i = 0; i < 4; i++) {
        const bx = voegel.x - i * 0.7, by = voegel.y + (i % 2) * 0.5 + i * 0.25, fl = Math.sin(voegel.t * 12 + i) * Z * 0.08;
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(sx(bx + 1.2), sy(by + 2.2), Z * 0.2, Z * 0.06);
        ctx.strokeStyle = '#1e1a28'; ctx.lineWidth = Math.max(2, Z / 22); ctx.beginPath();
        ctx.moveTo(sx(bx) - Z * 0.18, sy(by) + fl); ctx.lineTo(sx(bx), sy(by)); ctx.lineTo(sx(bx) + Z * 0.18, sy(by) + fl); ctx.stroke();
      }
      if (voegel.x > x1 + 4) voegel = null;
    }
  }
  function stimmung(k, t, x0, x1, y0, y1, aussen, nacht, wetter) {
    const st = STIMMUNG[k.id] || STIMMUNG[k.biom] || STIMMUNG.wiese;
    tierchen(k, t, x0, x1, y0, y1);
    if (aussen) wetterZeichnen(k, t, nacht, wetter);
    if (Math.random() < st.rate * (1 / 60)) {
      const x = x0 + Math.random() * (x1 - x0), y = y0 + Math.random() * (y1 - y0);
      if (!k.fest[Math.floor(y) * k.b + Math.floor(x)] || k.id === 'vulkan') funke(x, y, (Math.random() - 0.5) * 0.4, k.id === 'vulkan' ? -0.3 : 0.05, 3 + Math.random() * 3, k.id === 'wald' ? 0.07 : 0.05, st.teil, 3, Math.random() * 0.8);
    }
    ctx.fillStyle = 'rgba(' + st.tint + ',' + st.a + ')'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.55; ctx.drawImage(farbVignette('8,6,18'), 0, 0, W, H); ctx.globalAlpha = 1;
  }
  function zeichneBeute(b, t) {
    const bx = sx(b.x), lieg = b.z <= 0 && b.vz === 0;
    const bob = lieg ? Math.sin(t * 3 + b.x * 3) * 0.05 : 0;
    const by = sy(b.y - b.z - bob);
    if (b.sel >= 1 && lieg) {
      const f = hexRgb(SELTENHEIT[b.sel].farbe);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.65 + 0.25 * Math.sin(t * 3 + b.x);
      const hoehe = Z * (1.2 + b.sel * 0.9), breite = Z * (0.45 + 0.1 * b.sel);
      ctx.drawImage(strahl(f), bx - breite / 2, sy(b.y) - hoehe, breite, hoehe);
      ctx.drawImage(g(f), bx - Z * 0.6, sy(b.y) - Z * 0.4, Z * 1.2, Z * 0.8);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      if (Math.random() < 0.04 * b.sel) funke(b.x + (Math.random() - 0.5) * 0.3, b.y, 0, 0, 1, 0.08, b.sel === 3 ? FN.gold : b.sel === 2 ? FN.lila : FN.blau, 2, 0.2);
    }
    schatten(b.x, b.y + 0.15, 0.22, 0.25);
    let bild = 'gold0', gr = 0.75;
    if (b.art === 'gold') bild = 'gold' + Math.min(5, Math.floor(Math.log2(b.wert + 1)));
    else if (b.art === 'gegenstand') { bild = gegBild(b.g); gr = 0.8; }
    else if (b.art === 'trank') bild = TRANK.bild;
    else if (b.art === 'essen') bild = ESSEN[b.essen].bild;
    else if (b.art === 'stein') { bild = 'funkenstein'; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(g('120,230,255'), bx - Z * 0.5, by - Z * 0.75, Z, Z); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    else if (b.art === 'karte') bild = 'karteSelten';
    const s = Z * gr;
    kachel(ctx, bild, bx - s / 2, by - s * 0.85, s, s);
    if (b.art === 'gold' && Math.random() < 0.02) funke(b.x + (Math.random() - 0.5) * 0.3, b.y - 0.1, 0, 0, 0.5, 0.06, FN.gelb, 2, 0.2);
  }
  function zeichneGeschoss(p, t) {
    const x = sx(p.x), y = sy(p.y), a = Math.atan2(p.vy, p.vx);
    if (p.bild === 'pfeil' || p.bild === 'steinpfeil' || p.bild === 'eiszapfen') {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); kachel(ctx, p.bild + '0', -Z / 2, -Z / 2, Z, Z); ctx.restore();
      if (p.krit) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(g('255,220,80'), x - Z * 0.4, y - Z * 0.4, Z * 0.8, Z * 0.8); ctx.globalCompositeOperation = 'source-over'; }
      return;
    }
    if (FX_GESCHOSS[p.bild]) {
      const fg = FX_GESCHOSS[p.bild]; ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.7; ctx.drawImage(g(fg[2]), x - Z * 0.5, y - Z * 0.5, Z, Z); ctx.globalAlpha = 1;
      zeichneFx(ctx, fg[0], x, y, (t * fg[3]) % 1, a, Z / 32 * fg[1]);
      ctx.globalCompositeOperation = 'source-over'; return;
    }
    if (p.bild === 'netz') {
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 4); ctx.strokeStyle = 'rgba(240,240,255,0.85)'; ctx.lineWidth = Math.max(1, Z / 24); ctx.beginPath();
      for (let i = 0; i < 6; i++) { const an = i * 1.047; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * Z * 0.3, Math.sin(an) * Z * 0.3); } ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, Z * 0.18, 0, 6.283); ctx.stroke(); ctx.restore(); return;
    }
    if (p.von === 'h' && (p.bild === 'feuerball' || p.bild === 'magie')) {
      ctx.globalCompositeOperation = 'lighter';
      if (p.bild === 'feuerball') zeichneFx(ctx, 'feuerball', x, y, (t * 2) % 1, a, Z / 32 * 0.7);
      else zeichneFx(ctx, 'energie', x, y, (t * 1.5) % 1, 0, Z / 32 * 0.55);
      ctx.globalCompositeOperation = 'source-over'; return;
    }
    const farbe = p.bild === 'feuerball' || p.bild === 'flamme' ? '255,140,40' : p.bild === 'magie' ? '200,120,255' : p.bild === 'frost' ? '120,200,255' : p.bild === 'blitz' ? '150,220,255' : '160,255,120';
    const gr = p.bild === 'feuerball' ? 1.5 : 1;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8;
    ctx.drawImage(g(farbe), x - Z * 0.6 * gr, y - Z * 0.6 * gr, Z * 1.2 * gr, Z * 1.2 * gr);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const name = p.bild === 'feuerball' ? 'flamme' : p.bild, n = name === 'magie' ? 6 : name === 'blitz' ? 4 : name === 'flamme' || name === 'stich' ? 3 : 2;
    const fr = ((t * 14) | 0) % n, s = Z * 0.85 * gr;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 6);
    kachel(ctx, name + fr, -s / 2, -s / 2, s, s); ctx.restore();
  }

  // ---------- Wetter und Tageszeit ----------
  let nebel = null;
  function wetterZeichnen(k, t, nacht, wetter) {
    const tz = tageszeit(), daemmer = Math.max(0, 1 - Math.abs(tz - 19.5) / 1.6) + Math.max(0, 1 - Math.abs(tz - 6) / 1.4);
    if (daemmer > 0) { ctx.fillStyle = 'rgba(255,140,60,' + (0.12 * Math.min(1, daemmer)) + ')'; ctx.fillRect(0, 0, W, H); }
    if (nacht > 0) { ctx.fillStyle = 'rgba(20,30,90,' + (0.22 * nacht) + ')'; ctx.fillRect(0, 0, W, H); if (Math.random() < 0.15 * nacht && (k.biom === 'wiese' || k.biom === 'pilz' || k.biom === 'wald' || k.biom === 'bach')) { const x = S.kamera.x + (Math.random() - 0.5) * W / Z, y = S.kamera.y + (Math.random() - 0.5) * H / Z; funke(x, y, (Math.random() - 0.5) * 0.3, 0, 3, 0.06, FN.gelb, 3, 0.5 + Math.random()); } }
    if (wetter === 'regen') {
      ctx.fillStyle = 'rgba(40,60,90,0.12)'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(190,210,240,0.45)'; ctx.lineWidth = Math.max(1, dpr); ctx.beginPath();
      const n = 140, lang = H * 0.04;
      for (let i = 0; i < n; i++) { const hx = (Math.sin(i * 12.9898) * 43758.5453) % 1, hy = (Math.sin(i * 78.233) * 12345.678) % 1; const xx = ((Math.abs(hx) * W + t * 90 * dpr) % W), yy = ((Math.abs(hy) * H + t * (900 + i % 7 * 60) * dpr) % H); ctx.moveTo(xx, yy); ctx.lineTo(xx - lang * 0.25, yy + lang); }
      ctx.stroke();
    } else if (wetter === 'nebel') {
      if (!nebel) { nebel = document.createElement('canvas'); nebel.width = 256; nebel.height = 128; const nx = nebel.getContext('2d'); for (let i = 0; i < 14; i++) { const gx = Math.random() * 256, gy = 30 + Math.random() * 68, r = 30 + Math.random() * 40, gr = nx.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, 'rgba(230,235,245,0.55)'); gr.addColorStop(1, 'rgba(230,235,245,0)'); nx.fillStyle = gr; nx.fillRect(0, 0, 256, 128); } }
      ctx.globalAlpha = 0.55; const off = (t * 12 * dpr) % W;
      ctx.drawImage(nebel, -off, 0, W, H); ctx.drawImage(nebel, W - off, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }
  // ---------- Dinge der großen Welt (Wahrzeichen, Geheimnisse) ----------
  const SORTIERT = { hebel: 1, riss: 1, kristallLicht: 1, karren: 1, brett: 1, zielscheibe: 1, zauberturm: 1, npc: 1, feuer: 1, truhe: 1, pfahl: 1, fund: 1, wegweiser: 1, zelt: 1, windmuehle: 1, lore: 1, aussicht: 1, schrein: 1, reisestein: 1, kokon: 1, feenlicht: 1 };
  const FX_GESCHOSS = { feuerpfeil: ['feuerpfeil', 0.8, '255,150,60', 2], eispfeil: ['eisspeer', 0.8, '140,210,255', 2], eiszapfen: ['eiszapfen', 0.6, '140,210,255', 2], gift: ['gift', 0.6, '120,255,120', 1.5], feuerball: ['feuerball', 0.7, '255,140,40', 2] };
  const WELT_DING = {
    wegweiser(o) {
      const bx = sx(o.x), by = sy(o.y); schatten(o.x, o.y + 0.05, 0.2, 0.3);
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(bx - Z * 0.05, by - Z * 0.95, Z * 0.1, Z * 0.98);
      const r = o.seite === 'O' || o.seite === 'S' ? 1 : -1;
      ctx.fillStyle = '#9a6a3a'; ctx.beginPath(); ctx.moveTo(bx - Z * 0.36 * r, by - Z * 0.92); ctx.lineTo(bx + Z * 0.3 * r, by - Z * 0.92); ctx.lineTo(bx + Z * 0.44 * r, by - Z * 0.8); ctx.lineTo(bx + Z * 0.3 * r, by - Z * 0.68); ctx.lineTo(bx - Z * 0.36 * r, by - Z * 0.68); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6a4424'; ctx.fillRect(bx - Z * 0.28 * r - (r < 0 ? Z * 0.46 : 0), by - Z * 0.82, Z * 0.46, Math.max(1, Z / 32));
    },
    zelt(o) {
      const bx = sx(o.x), by = sy(o.y + 0.4), w = Z * 1.25, hh = Z * 1.5;
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(bx, by, w * 1.05, Z * 0.3, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = o.farbe; ctx.beginPath(); ctx.moveTo(bx - w, by); ctx.lineTo(bx, by - hh); ctx.lineTo(bx + w, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(bx - w * 0.55, by); ctx.lineTo(bx, by - hh); ctx.lineTo(bx - w * 0.2, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.moveTo(bx, by - hh); ctx.lineTo(bx + w, by); ctx.lineTo(bx + w * 0.5, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.moveTo(bx - w * 0.22, by); ctx.lineTo(bx, by - hh * 0.55); ctx.lineTo(bx + w * 0.22, by); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#4a3020'; ctx.lineWidth = Math.max(1, Z / 20); ctx.beginPath(); ctx.moveTo(bx, by - hh); ctx.lineTo(bx, by - hh - Z * 0.2); ctx.stroke();
    },
    windmuehle(o, t) {
      const bx = sx(o.x), by = sy(o.y + 0.5);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(bx + Z * 0.3, by, Z * 1.6, Z * 0.45, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#b9ad98'; ctx.beginPath(); ctx.moveTo(bx - Z * 1.1, by); ctx.lineTo(bx - Z * 0.75, by - Z * 3.2); ctx.lineTo(bx + Z * 0.75, by - Z * 3.2); ctx.lineTo(bx + Z * 1.1, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.moveTo(bx + Z * 0.2, by); ctx.lineTo(bx + Z * 0.3, by - Z * 3.2); ctx.lineTo(bx + Z * 0.75, by - Z * 3.2); ctx.lineTo(bx + Z * 1.1, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(80,70,60,0.35)'; for (let r = 0; r < 7; r++) for (let c = 0; c < 3; c++) ctx.fillRect(bx - Z * 0.8 + c * Z * 0.55 + (r % 2) * Z * 0.25, by - Z * 0.4 - r * Z * 0.42, Z * 0.4, Z * 0.06);
      ctx.fillStyle = '#5a3a20'; ctx.beginPath(); ctx.moveTo(bx - Z * 0.95, by - Z * 3.15); ctx.lineTo(bx, by - Z * 4.1); ctx.lineTo(bx + Z * 0.95, by - Z * 3.15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3a2614'; ctx.fillRect(bx - Z * 0.25, by - Z * 0.75, Z * 0.5, Z * 0.75); ctx.fillStyle = '#2a3a5a'; ctx.fillRect(bx - Z * 0.18, by - Z * 2.2, Z * 0.36, Z * 0.36);
      const cx = bx, cy = by - Z * 3.0, dreh = t * 0.9;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const a = dreh + i * Math.PI / 2, c = Math.cos(a), s2 = Math.sin(a), L = Z * 2.3;
        ctx.strokeStyle = '#4a3020'; ctx.lineWidth = Math.max(2, Z * 0.1); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + c * L, cy + s2 * L); ctx.stroke();
        ctx.fillStyle = 'rgba(235,225,200,0.92)'; ctx.beginPath(); ctx.moveTo(cx + c * Z * 0.5, cy + s2 * Z * 0.5); ctx.lineTo(cx + c * L, cy + s2 * L); ctx.lineTo(cx + c * L - s2 * Z * 0.45, cy + s2 * L + c * Z * 0.45); ctx.lineTo(cx + c * Z * 0.5 - s2 * Z * 0.45, cy + s2 * Z * 0.5 + c * Z * 0.45); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,90,60,0.6)'; ctx.lineWidth = Math.max(1, Z / 40); ctx.stroke();
      }
      ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(cx, cy, Z * 0.14, 0, 6.283); ctx.fill();
    },
    lore(o, t) {
      const bx = sx(o.x), by = sy(o.y + 0.35); schatten(o.x, o.y + 0.35, 0.4, 0.32);
      ctx.fillStyle = '#6c6a74'; ctx.beginPath(); ctx.moveTo(bx - Z * 0.36, by); ctx.lineTo(bx - Z * 0.3, by - Z * 1.0); ctx.quadraticCurveTo(bx, by - Z * 1.35, bx + Z * 0.3, by - Z * 1.0); ctx.lineTo(bx + Z * 0.36, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(bx + Z * 0.08, by - Z * 1.05, Z * 0.26, Z * 1.05);
      ctx.fillStyle = 'rgba(70,120,60,0.6)'; ctx.fillRect(bx - Z * 0.34, by - Z * 0.22, Z * 0.68, Z * 0.18);
      const leucht = S.held.entdeckt[o.geheim] ? 0.35 : 0.7 + 0.3 * Math.sin(t * 3);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = leucht; ctx.drawImage(g('120,220,255'), bx - Z * 0.4, by - Z * 1.05, Z * 0.8, Z * 0.8); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(190,245,255,' + leucht + ')'; ctx.lineWidth = Math.max(1, Z / 20); ctx.beginPath(); ctx.moveTo(bx, by - Z * 0.85); ctx.lineTo(bx, by - Z * 0.45); ctx.moveTo(bx - Z * 0.12, by - Z * 0.7); ctx.lineTo(bx + Z * 0.12, by - Z * 0.58); ctx.stroke();
    },
    aussicht(o, t) {
      const bx = sx(o.x), by = sy(o.y + 0.3);
      ctx.fillStyle = '#7a5230'; ctx.fillRect(bx - Z * 0.55, by - Z * 0.18, Z * 1.1, Z * 0.2); ctx.fillStyle = '#5a3a20'; ctx.fillRect(bx - Z * 0.5, by, Z * 0.08, Z * 0.18); ctx.fillRect(bx + Z * 0.42, by, Z * 0.08, Z * 0.18);
      ctx.fillStyle = '#4a2e18'; ctx.fillRect(bx + Z * 0.3, by - Z * 1.6, Z * 0.06, Z * 1.45);
      const wh = Math.sin(t * 4) * Z * 0.05; ctx.fillStyle = S.held.entdeckt[o.geheim] ? '#8a8a9a' : '#4fc0ff';
      ctx.beginPath(); ctx.moveTo(bx + Z * 0.36, by - Z * 1.6); ctx.lineTo(bx + Z * 0.95, by - Z * 1.45 + wh); ctx.lineTo(bx + Z * 0.36, by - Z * 1.25); ctx.closePath(); ctx.fill();
    },
    schrein(o, t) {
      if (o.statue) return WELT_DING.monument(o, t);
      const bx = sx(o.x), by = sy(o.y + 0.6);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = o.benutzt ? 0.15 : 0.35 + 0.15 * Math.sin(t * 2); ctx.drawImage(g('255,230,160'), bx - Z * 1.2, by - Z * 2.2, Z * 2.4, Z * 2.4); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      kachel(ctx, 'pedestal', bx - Z * 0.6, by - Z * 1.0, Z * 1.2, Z * 1.2);
      kachel(ctx, 'statueAlt', bx - Z * 0.7, by - Z * 2.1, Z * 1.4, Z * 1.4);
    },
    reisestein(o, t) {
      const bx = sx(o.x), by = sy(o.y + 0.4); schatten(o.x, o.y + 0.4, 0.45, 0.35);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + 0.2 * Math.sin(t * 2.5); ctx.drawImage(g('120,190,255'), bx - Z, by - Z * 2, Z * 2, Z * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      const gr = ctx.createLinearGradient(bx - Z * 0.3, 0, bx + Z * 0.3, 0); gr.addColorStop(0, '#3a5a9a'); gr.addColorStop(0.5, '#8ac8ff'); gr.addColorStop(1, '#2a3a7a');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(bx - Z * 0.32, by); ctx.lineTo(bx - Z * 0.22, by - Z * 1.25); ctx.lineTo(bx, by - Z * 1.55); ctx.lineTo(bx + Z * 0.22, by - Z * 1.25); ctx.lineTo(bx + Z * 0.32, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; const ry = by - Z * 0.8 + Math.sin(t * 2) * Z * 0.06; ctx.beginPath(); ctx.moveTo(bx, ry - Z * 0.16); ctx.lineTo(bx + Z * 0.1, ry); ctx.lineTo(bx, ry + Z * 0.16); ctx.lineTo(bx - Z * 0.1, ry); ctx.closePath(); ctx.fill();
      if (Math.random() < 0.15) funke(o.x + (Math.random() - 0.5) * 0.6, o.y, 0, 0, 1, 0.07, FN.hellblau, 2, 0.4);
    },
    kokon(o) { const bx = sx(o.x), by = sy(o.y); ctx.fillStyle = '#e6e2ea'; ctx.beginPath(); ctx.ellipse(bx, by - Z * 0.4, Z * 0.2, Z * 0.42, 0.2, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(120,110,140,0.6)'; ctx.lineWidth = 1; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(bx - Z * 0.2, by - Z * 0.4 + i * Z * 0.12); ctx.lineTo(bx + Z * 0.2, by - Z * 0.36 + i * Z * 0.12); ctx.stroke(); } },
    feenlicht(o, t) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = t * 0.8 + i * 1.57, x = o.x + Math.cos(a) * 1.3, y = o.y - 0.6 + Math.sin(a * 1.3) * 0.5; ctx.globalAlpha = 0.7; ctx.drawImage(g(i % 2 ? '220,160,255' : '150,255,220'), sx(x) - Z * 0.25, sy(y) - Z * 0.25, Z * 0.5, Z * 0.5); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; },
  };
  // Übende in den Klassen-Akademien: Schwerthiebe im Sparring, Pfeile auf Zielscheiben, Zauber auf Zauberkreise
  const uebFig = {};
  function zeichneUebende(e, t) {
    const n = e.nr, key = e.klasse + n;
    const f = uebFig[key] || (uebFig[key] = figur({ g: n % 2 ? 'w' : 'm', haut: ['hell', 'mittel', 'braun', 'dunkel'][n % 4], haar: HAARFARBEN[(n * 3) % HAARFARBEN.length], frisur: FRISUREN[(n * 5) % FRISUREN.length] }, e.klasse, 1, null, { kopf: n % 3 ? 1 : 0, nebenhand: 1 }));
    schatten(e.x, e.y + 0.3, 0.34, 0.3);
    const anim = e.klasse === 'krieger' ? (n % 2 ? 'slash' : 'backslash') : e.klasse === 'jaeger' ? 'shoot' : 'spellcast';
    const dauer = e.klasse === 'jaeger' ? 1.1 : e.klasse === 'magier' ? 0.9 : 0.55, pause = e.klasse === 'krieger' ? 0.45 : 1.1, zyklus = dauer + pause;
    const p = ((t + e.phase) % zyklus) / dauer, a = fig(f, anim);
    if (p < 1) zeichneFigur(ctx, f, a, e.blick, Math.floor(p * f[a].n), sx(e.x), sy(e.y + 0.32), Z / 32);
    else zeichneFigur(ctx, f, 'idle', e.blick, Math.floor(t * 2) % 2, sx(e.x), sy(e.y + 0.32), Z / 32);
    const z = e.ziel;
    if (e.klasse === 'jaeger' && z && p > 0.7 && p < 1.6) {   // Pfeil fliegt zur Scheibe
      const q = Math.min(1, (p - 0.7) / 0.5), zy = z.y + scheibeWackel(z.y, t);
      if (q < 1) { const ax = e.x + (z.x - e.x) * q, ay = e.y - 0.5 + (zy - 0.6 - e.y + 0.5) * q; ctx.save(); ctx.translate(sx(ax), sy(ay)); ctx.rotate(Math.atan2(zy - e.y, z.x - e.x) + Math.PI / 2); kachel(ctx, 'pfeil0', -Z / 2, -Z / 2, Z, Z); ctx.restore(); }
    }
    if (e.klasse === 'magier' && z && p > 0.55 && p < 1.4) { const q = Math.min(1, (p - 0.55) / 0.5); ctx.globalCompositeOperation = 'lighter'; zeichneFx(ctx, q < 1 ? 'energie' : 'magie', sx(e.x + (z.x - e.x) * q), sy(e.y - 0.5 + (z.y - e.y) * q), (t * 2) % 1, 0, Z / 32 * 0.5); ctx.globalCompositeOperation = 'source-over'; }
    if (e.klasse === 'krieger' && p > 0.4 && p < 0.55 && Math.random() < 0.3) funke(e.x + (e.blick === 3 ? 0.7 : -0.7), e.y - 0.5, (Math.random() - 0.5) * 3, -1, 0.3, 0.08, FN.gelb, 0, 0.5);
  }
  const fig = (f, a) => (f[a] ? a : f.slash ? 'slash' : 'walk');
  const scheibeWackel = (y, t) => Math.sin(t * 0.9 + y) * 0.9;
  function zeichneZauberkreis(o, t) {
    const x = sx(o.x), y = sy(o.y), r = Z * 1.6;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + o.farbe + ',' + (0.55 + 0.25 * Math.sin(t * 2)) + ')'; ctx.lineWidth = Math.max(2, Z * 0.06);
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, 0, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y, r * 0.7, r * 0.42, 0, 0, 6.283); ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = t * 0.4 + i * 1.047; const px = x + Math.cos(a) * r * 0.85, py = y + Math.sin(a) * r * 0.51; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.closePath(); ctx.stroke();
    ctx.globalAlpha = 0.25; ctx.drawImage(g(o.farbe), x - r, y - r * 0.6, r * 2, r * 1.2);
    ctx.restore();
    if (Math.random() < 0.08) funke(o.x + (Math.random() - 0.5) * 2.4, o.y + (Math.random() - 0.5) * 1.2, 0, 0, 1.4, 0.07, FN.violett, 2, 0.1);
  }
  Object.assign(WELT_DING, {
    hebel(o) { const an = S.karte.hebel[o.nr].an, bx = sx(o.x), by = sy(o.y + 0.3); schatten(o.x, o.y + 0.3, 0.35, 0.3); ctx.fillStyle = '#5a5a66'; ctx.fillRect(bx - Z * 0.3, by - Z * 0.3, Z * 0.6, Z * 0.3); ctx.strokeStyle = '#6a4424'; ctx.lineWidth = Math.max(2, Z * 0.09); ctx.beginPath(); ctx.moveTo(bx, by - Z * 0.2); ctx.lineTo(bx + (an ? Z * 0.4 : -Z * 0.4), by - Z * 0.85); ctx.stroke(); ctx.fillStyle = an ? '#4fe08a' : '#ff5a4a'; ctx.beginPath(); ctx.arc(bx + (an ? Z * 0.4 : -Z * 0.4), by - Z * 0.88, Z * 0.11, 0, 6.283); ctx.fill(); },
    riss(o) { if (o.offen) return; const bx = sx(o.x), by = sy(o.y); ctx.strokeStyle = 'rgba(20,10,5,0.9)'; ctx.lineWidth = Math.max(2, Z * 0.06); ctx.beginPath(); ctx.moveTo(bx - Z * 0.3, by - Z * 0.4); ctx.lineTo(bx - Z * 0.05, by - Z * 0.1); ctx.lineTo(bx - Z * 0.2, by + Z * 0.15); ctx.lineTo(bx + Z * 0.1, by + Z * 0.4); ctx.moveTo(bx - Z * 0.05, by - Z * 0.1); ctx.lineTo(bx + Z * 0.3, by - Z * 0.25); ctx.stroke(); if (Math.hypot(S.held.x - o.x, S.held.y - o.y) < 4) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 + 0.2 * Math.sin(S.zeit * 4); ctx.drawImage(g('255,220,150'), bx - Z * 0.5, by - Z * 0.5, Z, Z); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } },
    kristallLicht(o, t) {
      const bx = sx(o.x), by = sy(o.y + 0.3); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + 0.2 * Math.sin(t * 2 + o.x); ctx.drawImage(g(o.farbe), bx - Z, by - Z * 1.5, Z * 2, Z * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      const f = 'rgb(' + o.farbe + ')'; for (const [dx, hh, w] of [[-0.22, 0.75, 0.16], [0.05, 1.05, 0.2], [0.28, 0.6, 0.14]]) { ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(bx + dx * Z - w * Z, by); ctx.lineTo(bx + dx * Z, by - hh * Z); ctx.lineTo(bx + dx * Z + w * Z, by); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(bx + dx * Z - w * Z * 0.4, by - Z * 0.1); ctx.lineTo(bx + dx * Z, by - hh * Z); ctx.lineTo(bx + dx * Z, by - Z * 0.1); ctx.closePath(); ctx.fill(); }
    },
    karren(o) { const bx = sx(o.x), by = sy(o.y + 0.3); schatten(o.x, o.y + 0.3, 0.9, 0.3); ctx.save(); ctx.translate(bx, by - Z * 0.5); ctx.rotate(0.18); ctx.fillStyle = '#7a5230'; ctx.fillRect(-Z * 0.9, -Z * 0.35, Z * 1.7, Z * 0.55); ctx.fillStyle = '#5a3a20'; for (let i = 0; i < 4; i++) ctx.fillRect(-Z * 0.9 + i * Z * 0.43, -Z * 0.35, Z * 0.05, Z * 0.55); ctx.fillRect(Z * 0.8, -Z * 0.05, Z * 0.6, Z * 0.07); ctx.restore(); ctx.strokeStyle = '#4a2e18'; ctx.lineWidth = Math.max(2, Z * 0.08); ctx.beginPath(); ctx.arc(bx - Z * 0.5, by - Z * 0.18, Z * 0.26, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.ellipse(bx + Z * 0.6, by - Z * 0.02, Z * 0.26, Z * 0.1, 0.3, 0, 6.283); ctx.stroke(); },
    monument(o, t) {   // Funken-Denkmal der Halle: Sockel und schwebender goldener Kristall
      const bx = sx(o.x), by = sy(o.y + 0.6); schatten(o.x, o.y + 0.6, 0.8, 0.35);
      ctx.fillStyle = '#8a8a9a'; ctx.fillRect(bx - Z * 0.75, by - Z * 0.55, Z * 1.5, Z * 0.55); ctx.fillStyle = '#a8a8b8'; ctx.fillRect(bx - Z * 0.6, by - Z * 0.85, Z * 1.2, Z * 0.32); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(bx + Z * 0.2, by - Z * 0.85, Z * 0.4, Z * 0.85);
      const fy = by - Z * 1.9 + Math.sin(t * 1.6) * Z * 0.12;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + 0.2 * Math.sin(t * 2.4); ctx.drawImage(g('255,210,110'), bx - Z * 1.3, fy - Z * 1.1, Z * 2.6, Z * 2.6); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      const gr = ctx.createLinearGradient(bx - Z * 0.35, 0, bx + Z * 0.35, 0); gr.addColorStop(0, '#c08a20'); gr.addColorStop(0.5, '#fff0a0'); gr.addColorStop(1, '#a06a10');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(bx, fy - Z * 0.7); ctx.lineTo(bx + Z * 0.35, fy); ctx.lineTo(bx, fy + Z * 0.55); ctx.lineTo(bx - Z * 0.35, fy); ctx.closePath(); ctx.fill();
      if (Math.random() < 0.2) funke(o.x + (Math.random() - 0.5) * 0.8, o.y - 1.2, (Math.random() - 0.5) * 0.4, 0, 1.2, 0.07, FN.gold, 2, 0.6);
    },
    brett(o) {
      const bx = sx(o.x), by = sy(o.y + 0.3); schatten(o.x, o.y + 0.3, 0.6, 0.3);
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(bx - Z * 0.55, by - Z * 1.0, Z * 0.1, Z * 1.0); ctx.fillRect(bx + Z * 0.45, by - Z * 1.0, Z * 0.1, Z * 1.0);
      ctx.fillStyle = '#8a5a30'; ctx.fillRect(bx - Z * 0.7, by - Z * 1.6, Z * 1.4, Z * 0.8); ctx.fillStyle = '#6a4424'; ctx.fillRect(bx - Z * 0.7, by - Z * 1.66, Z * 1.4, Z * 0.1);
      ctx.fillStyle = '#f0e8d0'; ctx.fillRect(bx - Z * 0.55, by - Z * 1.5, Z * 0.4, Z * 0.5); ctx.fillStyle = '#e8f0ff'; ctx.fillRect(bx - Z * 0.05, by - Z * 1.48, Z * 0.5, Z * 0.36); ctx.fillStyle = '#ffe9a0'; ctx.fillRect(bx + Z * 0.05, by - Z * 1.08, Z * 0.35, Z * 0.22);
      ctx.fillStyle = '#c03030'; ctx.fillRect(bx - Z * 0.37, by - Z * 1.52, Z * 0.05, Z * 0.05); ctx.fillRect(bx + Z * 0.18, by - Z * 1.5, Z * 0.05, Z * 0.05);
    },
    zielscheibe(o, t) {
      const y = o.y + (o.wandert ? scheibeWackel(o.y, t) : 0), bx = sx(o.x), by = sy(y);
      schatten(o.x, y + 0.2, 0.4, 0.3); ctx.fillStyle = '#6a4424'; ctx.fillRect(bx - Z * 0.06, by - Z * 0.6, Z * 0.12, Z * 0.8);
      for (const [r, f] of [[0.42, '#e8d8a0'], [0.32, '#c83030'], [0.22, '#f0f0f0'], [0.12, '#c83030']]) { ctx.fillStyle = f; ctx.beginPath(); ctx.ellipse(bx, by - Z * 0.75, Z * r, Z * r * 1.05, 0, 0, 6.283); ctx.fill(); }
    },
    zauberturm(o, t) {
      const bx = sx(o.x), by = sy(o.y + 0.5), w = Z * 2.3, hh = Z * 7.5;
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(bx + Z * 0.4, by, w * 1.15, Z * 0.6, 0, 0, 6.283); ctx.fill();
      const gr = ctx.createLinearGradient(bx - w, 0, bx + w, 0); gr.addColorStop(0, '#5a6078'); gr.addColorStop(0.45, '#9aa0b8'); gr.addColorStop(1, '#3a3e52');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(bx - w, by); ctx.lineTo(bx - w * 0.85, by - hh); ctx.lineTo(bx + w * 0.85, by - hh); ctx.lineTo(bx + w, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(30,30,50,0.35)'; for (let r = 0; r < 14; r++) for (let c = 0; c < 4; c++) ctx.fillRect(bx - w * 0.85 + c * w * 0.45 + (r % 2) * w * 0.22, by - Z * 0.5 - r * Z * 0.5, w * 0.34, Math.max(1, Z * 0.04));
      for (const [wy, wx] of [[2.2, 0], [4.2, -0.9], [4.2, 0.9], [6, 0]]) { const glow = 0.6 + 0.4 * Math.sin(t * 2 + wy); ctx.fillStyle = 'rgba(255,210,120,' + glow + ')'; ctx.beginPath(); ctx.moveTo(bx + wx * Z - Z * 0.22, by - wy * Z); ctx.lineTo(bx + wx * Z - Z * 0.22, by - wy * Z - Z * 0.45); ctx.arc(bx + wx * Z, by - wy * Z - Z * 0.45, Z * 0.22, Math.PI, 0); ctx.lineTo(bx + wx * Z + Z * 0.22, by - wy * Z); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#3a2a1a'; ctx.fillRect(bx - Z * 0.5, by - Z * 1.3, Z, Z * 1.3); ctx.fillStyle = '#5a3a22'; ctx.fillRect(bx - Z * 0.4, by - Z * 1.2, Z * 0.8, Z * 1.2);
      ctx.fillStyle = '#4a2e7a'; ctx.beginPath(); ctx.moveTo(bx - w * 1.1, by - hh); ctx.lineTo(bx + Z * 0.2, by - hh - Z * 3.6); ctx.lineTo(bx + w * 1.1, by - hh); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(bx - w * 1.1, by - hh); ctx.lineTo(bx + Z * 0.2, by - hh - Z * 3.6); ctx.lineTo(bx - w * 0.2, by - hh); ctx.closePath(); ctx.fill();
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 3); ctx.drawImage(g('200,160,255'), bx - Z * 0.8 + Z * 0.2, by - hh - Z * 4.4, Z * 1.6, Z * 1.6); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 3; i++) { const a = t * 0.7 + i * 2.09, rx = Math.cos(a) * w * 1.3, ry = Math.sin(a) * Z * 0.5; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(g(i % 2 ? '150,220,255' : '220,160,255'), bx + rx - Z * 0.3, by - hh * 0.6 + ry - Z * 0.3, Z * 0.6, Z * 0.6); ctx.globalCompositeOperation = 'source-over'; }
    },
  });
  const lpcTest = { drawImage() {} };
  return { resize, zeichne, get zoom() { return zoom; }, zoomSetzen(z) { zoomZwang = z || 0; resize(); }, get Z() { return Z; }, get dpr() { return dpr; },
    // Bildschirm → Welt (für Mausklicks)
    welt(px, py) { return { x: (px * dpr - ox) / Z, y: (py * dpr - oy) / Z }; } };
}
