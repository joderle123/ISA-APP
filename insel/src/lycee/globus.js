// 🌍 „Wo ist das?“ am Globus im Lesesaal (25.12.2026): drehen, Nadel setzen, sehen, wie viele Kilometer daneben. Allein oder zu zweit an einem Gerät.
// Lernsinn: Lage von Ländern, Städten, Meeren. Verfehlte Orte kommen wieder. Keine Zeit, Jetons: alltag.js.
// Spielstand: S.merke.globus = { best: { thema: Sterne }, kenn: { ort: 1|0 }, runden }
import { BOEGEN, LAENDER } from './erde-karte.js';
import { THEMEN } from './erde-orte.js';
import { codeAus, folge, kmStufe, stufeKm, codeFeld, codeKnopf, codeBedienung } from './duell.js';

const G2 = Math.PI / 180, ERDE = 6371, vek = (la, lo) => { const c = Math.cos(la * G2); return [c * Math.sin(lo * G2), Math.sin(la * G2), c * Math.cos(lo * G2)]; };
export const km = (a, b) => { const u = vek(...a), v = vek(...b); return ERDE * Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))); };
const zwischen = (a, b, t) => { const u = vek(...a), v = vek(...b), w = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))); if (w < 1e-6) return a; const s = Math.sin(w), p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s, x = [0, 1, 2].map((i) => u[i] * p + v[i] * q); return [Math.asin(Math.max(-1, Math.min(1, x[1]))) / G2, Math.atan2(x[0], x[2]) / G2]; };
let KARTE = null;
export function karte() {   // Ringe je Land: ll = [Breite, Länge …], v = Punkte auf der Einheitskugel
  if (KARTE) return KARTE;
  const B = BOEGEN.split(';').map((s) => { const n = s.replace(/-/g, ',-').replace(/^,/, '').replace(/,,/g, ',').split(',').map(Number), o = []; let x = 0, y = 0; for (let i = 0; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; o.push([y / 50, x / 50]); } return o; });
  KARTE = LAENDER.map(([iso, fl], j) => { const ringe = []; for (const f of fl) for (const r of f) { const ll = []; for (const i of r) { const a = i < 0 ? B[~i].slice().reverse() : B[i]; for (let q = ll.length ? 1 : 0; q < a.length; q++) ll.push(a[q]); } const v = new Float32Array(ll.length * 3); ll.forEach((p, q) => v.set(vek(p[0], p[1]), q * 3)); ringe.push({ ll, v }); } return { iso, ringe, f: j % 5 }; });
  return KARTE;
}
export const imLand = (iso, [la, lo]) => { const L = karte().find((x) => x.iso === iso); if (!L) return false; let drin = false; for (const { ll } of L.ringe) for (let i = 0, j = ll.length - 1; i < ll.length; j = i++) { const [a, b] = ll[i], [c, d] = ll[j]; if ((a > la) !== (c > la) && lo < (d - b) * (la - a) / (c - a) + b) drin = !drin; } return drin; };
// Abstand zum Ziel (0 = Treffer) und der Punkt, bis zu dem gemessen wird
export function messen(o, p) {
  if (o.iso) { if (imLand(o.iso, p)) return { d: 0, ziel: p }; const L = karte().find((x) => x.iso === o.iso); let d = 1e9, ziel = o.p; if (L) for (const { ll } of L.ringe) for (const q of ll) { const e = km(p, q); if (e < d) { d = e; ziel = q; } } else d = km(p, o.p); return { d, ziel }; }
  const d = km(p, o.p); if (!o.r) return { d, ziel: o.p }; return d <= o.r ? { d: 0, ziel: p } : { d: d - o.r, ziel: zwischen(p, o.p, (d - o.r) / d) };
}
export const sterne = (t, o, d) => { const w = o.w || t.w; return d <= w[0] ? 3 : d <= w[1] ? 2 : d <= w[2] ? 1 : 0; };
export function auswahl(t, kenn, n = 5, z = Math.random) {   // verfehlte zuerst, dann neue, dann bekannte
  const g = (o) => (kenn[o.id] === 0 ? 0 : kenn[o.id] === undefined ? 1 : 2) + z() * 0.9, l = t.orte.map((o) => [g(o), o]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l;
}
const LAND = ['#8fbf6f', '#a9c96b', '#c7cf7d', '#7fb583', '#d8c98a'], WER = ['#2f7de0', '#e0384f'];
const zahl = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), rund = (d) => (d < 100 ? Math.round(d) : d < 1000 ? Math.round(d / 10) * 10 : Math.round(d / 50) * 50);

export function globusSpiel({ ui, zustand, sichern, ton, vib = () => {}, wenigBewegung = () => false }) {
  return new Promise((fertig) => {
    const S = zustand(), M = S.merke.globus = S.merke.globus || { best: {}, kenn: {}, runden: 0 }; karte();
    const k = ui.ebeneAuf('globus', '<button type="button" class="ly-zu" data-a="zu" aria-label="Schließen">✕</button><div class="gl-welt"><canvas tabindex="0" aria-label="Globus"></canvas><div class="gl-zoom"><button type="button" data-a="rein" aria-label="Näher">+</button><button type="button" data-a="raus" aria-label="Weiter weg">−</button></div></div><div class="gl-seite"></div>');
    const seite = k.querySelector('.gl-seite'), cv = k.querySelector('canvas'), c = cv.getContext('2d');
    let mw = 0, mh = 0, W = 0, H = 0, R0 = 0, la = 20, lo = 10, zoom = 1, neu = true, raf = 0, flug = null, schwungX = 0, schwungY = 0, zuletzt = 0;
    let modus = 'menue', duo = false, fern = false, satz = 0, geg = null, falsch = false, thema = null, liste = [], nr = 0, punkte = [0, 0], dran = 0, pins = [null, null], tipp = false, erg = null, bogen = 0, verlauf = [];
    // --- Zeichnen ---
    let m = null; const dreh = () => { const a = Math.cos(lo * G2), b = Math.sin(lo * G2), p = Math.cos(la * G2), q = Math.sin(la * G2); m = [a, 0, -b, -q * b, p, -q * a, p * b, q, p * a]; };
    const P = (v, i = 0) => [m[0] * v[i] + m[1] * v[i + 1] + m[2] * v[i + 2], m[3] * v[i] + m[4] * v[i + 1] + m[5] * v[i + 2], m[6] * v[i] + m[7] * v[i + 1] + m[8] * v[i + 2]];
    const R = () => R0 * zoom, aufs = (pt) => { const [x, y, z] = P(vek(...pt)); return [W / 2 + x * R(), H / 2 - y * R(), z]; };
    function unter(px, py) { const x = (px - W / 2) / R(), y = (H / 2 - py) / R(), h = x * x + y * y; if (h > 1) return null; const z = Math.sqrt(1 - h), v = [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z]; return [Math.asin(Math.max(-1, Math.min(1, v[1]))) / G2, Math.atan2(v[0], v[2]) / G2]; }
    function pfad(ring) {
      const v = ring.v, r = R(), n = v.length; let sicht = false, erst = true;
      for (let i = 0; i < n; i += 3) if (m[6] * v[i] + m[7] * v[i + 1] + m[8] * v[i + 2] > 0) { sicht = true; break; }
      if (!sicht) return false;
      for (let i = 0; i < n; i += 3) { let x = m[0] * v[i] + m[1] * v[i + 1] + m[2] * v[i + 2], y = m[3] * v[i] + m[4] * v[i + 1] + m[5] * v[i + 2]; const z = m[6] * v[i] + m[7] * v[i + 1] + m[8] * v[i + 2]; if (z < 0) { const h = Math.hypot(x, y) || 1; x /= h; y /= h; } const X = W / 2 + x * r, Y = H / 2 - y * r; if (erst) { c.moveTo(X, Y); erst = false; } else c.lineTo(X, Y); }
      c.closePath(); return true;
    }
    function linie(pts, farbe, dick, strich) { c.strokeStyle = farbe; c.lineWidth = dick; c.setLineDash(strich || []); c.beginPath(); let an = false; for (const p of pts) { const [x, y, z] = aufs(p); if (z < 0) { an = false; continue; } if (an) c.lineTo(x, y); else c.moveTo(x, y); an = true; } c.stroke(); c.setLineDash([]); }
    function nadel(p, farbe, gross = 1) { const [x, y, z] = aufs(p); if (z < 0.02) return; const s = Math.max(1, W / 620) * gross * 1.15; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(2, 0, 7, 3, 0, 0, 7); c.fill(); c.fillStyle = farbe; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-4, -10, -13, -14, -13, -25); c.arc(0, -25, 13, Math.PI, 0); c.bezierCurveTo(13, -14, 4, -10, 0, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -25, 4.6, 0, 7); c.fill(); c.restore(); }
    function male() {
      dreh(); c.clearRect(0, 0, W, H); const r = R(), x = W / 2, y = H / 2;
      let g = c.createRadialGradient(x, y, r * 0.98, x, y, r * 1.12); g.addColorStop(0, 'rgba(140,200,255,.55)'); g.addColorStop(1, 'rgba(140,200,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.12, 0, 7); c.fill();
      g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#58b3e4'); g.addColorStop(1, '#2374b5'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
      const gitter = 'rgba(255,255,255,.16)'; for (let a = -60; a <= 60; a += 30) linie(Array.from({ length: 73 }, (_, i) => [a, i * 5 - 180]), a ? gitter : 'rgba(255,255,255,.36)', a ? 1 : 1.6); for (let o = -180; o < 180; o += 30) linie(Array.from({ length: 33 }, (_, i) => [i * 5 - 80, o]), gitter, 1);
      const ziel = erg && erg.o.iso; c.lineJoin = 'round'; for (let f = 0; f < 5; f++) { c.beginPath(); for (const L of karte()) if (L.f === f && L.iso !== ziel) for (const q of L.ringe) pfad(q); c.fillStyle = LAND[f]; c.fill('evenodd'); c.strokeStyle = 'rgba(52,72,44,.55)'; c.lineWidth = Math.max(0.7, W / 1100); c.stroke(); }
      if (ziel) { const L = karte().find((q) => q.iso === ziel); c.beginPath(); if (L) for (const q of L.ringe) pfad(q); c.fillStyle = '#ffc933'; c.fill('evenodd'); c.strokeStyle = '#8a5200'; c.lineWidth = Math.max(1.6, W / 500); c.stroke(); }
      if (erg && erg.o.r) { const l = []; for (let i = 0; i <= 72; i++) { const w = i * 5 * G2, d = erg.o.r / ERDE, a = erg.o.p[0] * G2, q = Math.asin(Math.sin(a) * Math.cos(d) + Math.cos(a) * Math.sin(d) * Math.cos(w)), e = erg.o.p[1] * G2 + Math.atan2(Math.sin(w) * Math.sin(d) * Math.cos(a), Math.cos(d) - Math.sin(a) * Math.sin(q)); l.push([q / G2, e / G2]); } linie(l, '#ffc933', Math.max(3, W / 260), [10, 7]); }
      g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.3, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.6, 'rgba(0,20,60,0)'); g.addColorStop(1, 'rgba(0,20,60,.42)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
      if (erg) { erg.m.forEach((e, i) => { if (e && e.d > 0) { const n = Math.max(2, Math.round(48 * bogen)), l = []; for (let j = 0; j <= n; j++) l.push(zwischen(pins[i], e.ziel, bogen * j / n)); linie(l, 'rgba(255,255,255,.95)', Math.max(5, W / 170)); linie(l, WER[i], Math.max(2.6, W / 300), [9, 6]); } });
        if (!erg.o.iso && !erg.o.r && bogen > 0.98) { const [a, b, z] = aufs(erg.o.p); if (z > 0) { c.fillStyle = '#ffc933'; c.strokeStyle = '#6b3d00'; c.lineWidth = 2; c.beginPath(); c.arc(a, b, Math.max(7, W / 110), 0, 7); c.fill(); c.stroke(); } } }
      pins.forEach((p, i) => { if (p && (erg || i === dran)) nadel(p, WER[i]); });
    }
    function flieg(p, z, dauer = 900) { const von = [la, lo, zoom]; let dl = p[1] - lo; dl = ((dl + 540) % 360) - 180; if (wenigBewegung()) dauer = 1; schwungX = schwungY = 0; flug = { von, dl, dla: Math.max(-85, Math.min(85, p[0])) - la, z, t0: performance.now(), dauer }; }
    function tick(jetzt) {
      if (!k.isConnected) { cancelAnimationFrame(raf); removeEventListener('resize', mass); sichern(); fertig(M); return; } raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (jetzt - zuletzt) / 1000 || 0); zuletzt = jetzt; if (cv.clientWidth !== mw || cv.clientHeight !== mh) mass();
      if (flug) { const t = Math.min(1, Math.max(0, (jetzt - flug.t0) / flug.dauer)), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; la = flug.von[0] + flug.dla * e; lo = flug.von[1] + flug.dl * e; zoom = flug.von[2] * Math.pow(flug.z / flug.von[2], e); neu = true; if (t >= 1) flug = null; }
      else if (modus === 'menue' && !finger.size && !wenigBewegung()) { lo += dt * 7; neu = true; }
      else if (!finger.size && Math.abs(schwungX) + Math.abs(schwungY) > 0.5) { lo += schwungX * dt; la = Math.max(-85, Math.min(85, la + schwungY * dt)); schwungX *= Math.pow(0.03, dt); schwungY *= Math.pow(0.03, dt); neu = true; }
      if (erg && bogen < 1) { bogen = Math.min(1, bogen + dt / (wenigBewegung() ? 0.01 : 1.1)); neu = true; k.querySelectorAll('[data-km]').forEach((x) => { x.textContent = zahl(rund(+x.dataset.km * bogen)) + ' km'; }); if (bogen >= 1) zeigErg(); }
      if (neu) { neu = false; if (lo > 180) lo -= 360; if (lo < -180) lo += 360; male(); }
    }
    function mass() { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); mw = cv.clientWidth; mh = cv.clientHeight; W = cv.width = Math.round(r.width * d); H = cv.height = Math.round(r.height * d); R0 = Math.min(W, H) * 0.44; neu = true; }
    // --- Finger ---
    const finger = new Map(); let weg = 0, abstand = 0; const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }, zoome = (f) => { zoom = Math.max(0.9, Math.min(14, zoom * f)); neu = true; };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); if (!finger.size) weg = 0; finger.set(e.pointerId, [...pos(e), performance.now()]); flug = null; schwungX = schwungY = 0; if (finger.size === 2) { const [a, b] = [...finger.values()]; abstand = Math.hypot(a[0] - b[0], a[1] - b[1]); weg = 99; } });
    cv.addEventListener('pointermove', (e) => { const f = finger.get(e.pointerId); if (!f) return; const [x, y] = pos(e), dx = x - f[0], dy = y - f[1], t = performance.now(), dtt = Math.max(8, t - f[2]) / 1000; finger.set(e.pointerId, [x, y, t]);
      if (finger.size === 2) { const [a, b] = [...finger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (abstand > 10) zoome(d / abstand); abstand = d; return; }
      weg += Math.hypot(dx, dy) * 620 / Math.max(W, 1); if (weg < 7) return; const s = 1 / R() / G2, gx = -dx * s / Math.max(0.35, Math.cos(la * G2)), gy = dy * s; lo += gx; la = Math.max(-85, Math.min(85, la + gy)); schwungX = schwungX * 0.6 + gx / dtt * 0.4; schwungY = schwungY * 0.6 + gy / dtt * 0.4; neu = true; });
    const hoch = (e) => { if (!finger.has(e.pointerId)) return; const f = finger.get(e.pointerId); finger.delete(e.pointerId); if (performance.now() - f[2] > 90) schwungX = schwungY = 0; if (e.type === 'pointerup' && weg < 7 && modus === 'frage') { dreh(); setze(unter(...pos(e))); } };
    cv.addEventListener('pointerup', hoch); cv.addEventListener('pointercancel', hoch); cv.addEventListener('wheel', (e) => { e.preventDefault(); flug = null; zoome(Math.exp(-e.deltaY * 0.0016)); }, { passive: false });
    cv.addEventListener('keydown', (e) => { const s = 9 / zoom, w = { ArrowLeft: [0, -s], ArrowRight: [0, s], ArrowUp: [s, 0], ArrowDown: [-s, 0] }[e.key]; if (w) { la = Math.max(-85, Math.min(85, la + w[0])); lo += w[1]; neu = true; } else if (e.key === '+' || e.key === '-') zoome(e.key === '+' ? 1.3 : 0.77); else if (e.key === ' ' && modus === 'frage') setze([la, lo]); else return; e.preventDefault(); e.stopPropagation(); });
    function setze(p) { if (!p) return; pins[dran] = p; neu = true; ton('klick'); vib(8); const b = seite.querySelector('[data-a="hier"]'); if (b) b.disabled = false; }
    // --- Ablauf ---
    const sternBild = (n) => '<span class="gl-st" aria-label="' + n + ' von 3 Sternen">' + [0, 1, 2].map((i) => '<i class="' + (i < n ? 'an' : '') + '">★</i>').join('') + '</span>';
    function menue() {
      modus = 'menue'; erg = null; pins = [null, null]; k.dataset.m = 'menue'; neu = true; flieg([20, lo], 1, 600);
      seite.innerHTML = '<h2>🌍 Wo ist das?</h2><p>Dreh den Globus, setz die Nadel. Wie nah kommst du ran?</p><div class="gl-wer"><button type="button" data-wer="0" class="' + (duo || fern ? '' : 'an') + '">Allein</button><button type="button" data-wer="1" class="' + (duo ? 'an' : '') + '">' + '👥 Zu zweit' + '</button><button type="button" data-wer="2" class="' + (fern ? 'an' : '') + '">📨 Code</button></div>' + (fern ? codeFeld(falsch, 'Code von jemandem bekommen? Ihr spielt dieselben fünf Orte.', falsch || '') + '<p class="gl-wort">Oder selbst vorlegen:</p>' : '') + '<div class="gl-themen">' + THEMEN.map((t, i) => '<button type="button" data-t="' + i + '"><span>' + t.sy + '</span><b>' + t.name + '</b><small>' + (M.best[t.id] && !fern ? '★ ' + M.best[t.id] + ' / 15' : '') + '</small></button>').join('') + '</div>';
    }
    function los(t, g = null) { thema = t; geg = g; if (fern) { satz = g ? g.satz : Math.floor(Math.random() * 256); liste = auswahl(t, {}, 5, folge(satz)); } else liste = auswahl(t, duo ? {} : M.kenn); nr = 0; punkte = [0, 0]; verlauf = []; frage(); }
    function frage() { modus = 'frage'; k.dataset.m = 'frage'; pins = [null, null]; dran = duo ? nr % 2 : 0; tipp = false; erg = null; bogen = 0; flieg(thema.start, thema.start[2], 700); zeigFrage(); }
    const punkteZeile = () => (geg ? '<div class="gl-stand"><b style="color:' + WER[0] + '">' + 'Du ' + punkte[0] + '</b><span>Runde ' + (nr + 1) + ' von ' + liste.length + '</span><b style="color:' + WER[1] + '">' + 'Code ' + punkte[1] + '</b></div>' : fern ? '<div class="gl-stand"><span>Runde ' + (nr + 1) + ' von ' + liste.length + '</span></div>' : duo ? '<div class="gl-stand"><b style="color:' + WER[0] + '">Blau ' + punkte[0] + '</b><span>Runde ' + (nr + 1) + ' von ' + liste.length + '</span><b style="color:' + WER[1] + '">Rot ' + punkte[1] + '</b></div>' : '<div class="gl-stand"><span>Runde ' + (nr + 1) + ' von ' + liste.length + '</span><b>★ ' + punkte[0] + '</b></div>');
    function zeigFrage() { const o = liste[nr]; seite.innerHTML = punkteZeile() + (duo ? '<div class="gl-dran" style="background:' + WER[dran] + '">' + (dran ? 'Rot setzt. Blau schaut weg.' : 'Blau setzt. Rot schaut weg.') + '</div>' : '') + '<small class="gl-art">' + o.art + '</small><h2>' + o.name + '</h2>' + (tipp ? '<p class="gl-tipp">💡 ' + o.tipp + '</p>' : '<p>Tipp auf den Globus. Du kannst die Nadel noch umsetzen.</p>') + '<div class="gl-kn">' + (tipp || fern ? '' : '<button type="button" data-a="tipp">💡 Tipp</button>') + '<button type="button" class="gl-los" data-a="hier"' + (pins[dran] ? '' : ' disabled') + '>📍 Hier ist es!</button></div>'; }
    function hier() {
      if (!pins[dran] || modus !== 'frage') return;
      if (duo && !pins[1 - dran]) { dran = 1 - dran; ton('klick'); neu = true; flieg(thema.start, thema.start[2], 400); zeigFrage(); return; }
      const o = liste[nr]; modus = 'zeigt'; erg = { o, m: pins.map((p) => (p ? messen(o, p) : null)) }; bogen = 0; seite.innerHTML = punkteZeile() + '<small class="gl-art">' + o.art + '</small><h2>' + o.name + '</h2><div class="gl-km">' + erg.m.map((e, i) => (e ? '<b style="--f:' + WER[i] + '" data-km="' + e.d + '">0 km</b>' : '')).join('') + '</div>';
      const p = pins[0] && pins[1] ? (erg.m[0].d > erg.m[1].d ? pins[0] : pins[1]) : pins[0] || pins[1], d = km(p, o.p); flieg(zwischen(p, o.p, 0.55), Math.max(1, Math.min(thema.start[2] * 1.3, 5200 / Math.max(300, d))), 900); neu = true;
    }
    function zeigErg() {
      const o = erg.o; modus = 'erg'; let kopf = '';
      if (duo) { const [a, b] = erg.m, g = Math.abs(a.d - b.d) < 1 ? -1 : a.d < b.d ? 0 : 1; if (g < 0) { punkte[0]++; punkte[1]++; } else punkte[g]++; kopf = '<div class="gl-km">' + [a, b].map((e, i) => '<b style="--f:' + WER[i] + '">' + (e.d < 1 ? 'Treffer!' : zahl(rund(e.d)) + ' km') + '</b>').join('') + '</div><p class="gl-wort">' + (g < 0 ? 'Beide gleich nah!' : g ? 'Rot ist näher dran.' : 'Blau ist näher dran.') + '</p>'; ton('melodie2'); }
      else if (fern) { const d = erg.m[0].d, n = kmStufe(d), g = geg ? geg.werte[nr] : null; verlauf.push([o, n, d]); const satzKm = (x, w) => (w < 1 ? 'Treffer!' : zahl(rund(w)) + ' km'); let wort = ''; if (geg) { if (n <= g) punkte[0]++; if (g <= n) punkte[1]++; wort = n === g ? 'Gleich nah: Punkt für beide.' : n < g ? 'Du bist näher dran.' : 'Der Code ist näher dran.'; }
        kopf = '<div class="gl-km"><b style="--f:' + WER[0] + '">' + (geg ? 'Du: ' : '') + satzKm(0, d) + '</b>' + (geg ? '<b style="--f:' + WER[1] + '">' + 'Code: ' + satzKm(1, stufeKm(g)) + '</b>' : '') + '</div>' + (wort ? '<p class="gl-wort">' + wort + '</p>' : ''); ton(!geg || n <= g ? 'melodie2' : 'klick'); if (geg ? n < g : !n) { ui.konfetti(25); vib(20); } }
      else { const e = erg.m[0]; let s = sterne(thema, o, e.d); if (tipp && s === 3) s = 2; punkte[0] += s; M.kenn[o.id] = s >= 2 ? 1 : 0; verlauf.push([o, s, e.d]); kopf = '<div class="gl-km"><b style="--f:' + WER[0] + '">' + (e.d < 1 ? 'Treffer!' : zahl(rund(e.d)) + ' km daneben') + '</b></div>' + sternBild(s) + (tipp && s === 2 && sterne(thema, o, e.d) === 3 ? '<small class="gl-art">Mit Tipp höchstens 2 Sterne</small>' : ''); ton(s >= 2 ? 'melodie2' : 'klick'); if (s === 3) { ui.konfetti(30); vib(20); } sichern(); }
      seite.innerHTML = punkteZeile() + '<small class="gl-art">' + o.art + '</small><h2>' + o.name + '</h2>' + kopf + '<p class="gl-info">' + o.info + '</p><div class="gl-kn"><button type="button" class="gl-los" data-a="weiter">' + (nr + 1 < liste.length ? 'Weiter' : 'Ergebnis') + '</button></div>';
    }
    function ende() {
      modus = 'ende'; k.dataset.m = 'ende'; M.runden = (M.runden || 0) + 1; erg = null; pins = [null, null]; neu = true; let t;
      if (fern) { const c = codeAus({ spiel: 'globus', thema: THEMEN.indexOf(thema), satz, werte: verlauf.map((v) => v[1]) }), sieg = geg && punkte[0] > punkte[1]; if (sieg) ui.konfetti(70); if (geg) ton(sieg ? 'melodie2' : 'klick');
        t = (geg ? '<h2>' + (punkte[0] === punkte[1] ? 'Unentschieden!' : sieg ? '🏆 Du gewinnst' : 'Der Code gewinnt') + '</h2><p class="gl-gross">' + punkte[0] + ' : ' + punkte[1] + '</p>' : '<small class="gl-art">' + thema.name + '</small><h2>Dein Code</h2>') + '<p>' + (geg ? 'Dein eigener Code für dieselben Orte:' : 'Gib ihn weiter. Wer ihn eingibt, spielt dieselben fünf Orte gegen dich.') + '</p>' + codeKnopf(c) + '<ul class="gl-liste">' + (geg ? '<li class="gl-kopf"><b></b><span>' + 'Du' + '</span><span>' + 'Code' + '</span></li>' : '') + verlauf.map(([o, n, d], i) => '<li><b>' + o.name + '</b><span class="' + (geg && n <= geg.werte[i] ? 'da' : '') + '">' + (d < 1 ? '✓' : zahl(rund(d)) + ' km') + '</span>' + (geg ? '<span class="' + (geg.werte[i] <= n ? 'da' : '') + '">' + (geg.werte[i] ? zahl(rund(stufeKm(geg.werte[i]))) + ' km' : '✓') + '</span>' : '') + '</li>').join('') + '</ul>'; }
      else if (duo) t = '<h2>' + (punkte[0] === punkte[1] ? 'Unentschieden!' : punkte[0] > punkte[1] ? '🏆 Blau gewinnt' : '🏆 Rot gewinnt') + '</h2><p class="gl-gross">' + punkte[0] + ' : ' + punkte[1] + '</p>';
      else { const alt = M.best[thema.id] || 0, rek = punkte[0] > alt; if (rek) M.best[thema.id] = punkte[0]; t = '<small class="gl-art">' + thema.name + '</small><h2>★ ' + punkte[0] + ' von 15</h2>' + (rek ? '<p class="gl-wort">Dein bestes Ergebnis hier!</p>' : '<p>Dein bestes Ergebnis hier: ' + alt + '</p>') + '<ul class="gl-liste">' + verlauf.map(([o, s, d]) => '<li><b>' + o.name + '</b><span>' + (d < 1 ? '✓' : zahl(rund(d)) + ' km') + '</span>' + sternBild(s) + '</li>').join('') + '</ul>' + (verlauf.some((v) => v[1] < 2) ? '<p>Was nicht geklappt hat, kommt beim nächsten Mal wieder.</p>' : ''); if (rek) ui.konfetti(60); }
      seite.innerHTML = t + '<div class="gl-kn"><button type="button" data-a="menue">Anderes Thema</button><button type="button" class="gl-los" data-a="nochmal">' + (fern ? 'Neue Orte' : 'Nochmal') + '</button></div>'; sichern();
    }
    k.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
      if (d.a === 'zu') ui.ebeneZu(); else if (d.a === 'rein') { flug = null; zoome(1.5); } else if (d.a === 'raus') { flug = null; zoome(1 / 1.5); } else if (d.wer) { duo = d.wer === '1'; fern = d.wer === '2'; falsch = false; menue(); } else if (d.t) { ton('klick'); los(THEMEN[+d.t]); }
      else if (d.a === 'tipp') { tipp = true; zeigFrage(); } else if (d.a === 'hier') hier(); else if (d.a === 'weiter') { nr++; if (nr < liste.length) frage(); else ende(); } else if (d.a === 'menue') menue(); else if (d.a === 'nochmal') los(thema); });
    codeBedienung(k, ui, 'globus', (g) => { if (!THEMEN[g.thema]) return; falsch = false; ton('klick'); los(THEMEN[g.thema], g); }, (v) => { falsch = v || ' '; ton('klick'); menue(); });
    addEventListener('resize', mass); mass(); menue(); k.__gl = { zumMenue: menue, get o() { return liste[nr]; }, setze, get modus() { return modus; }, male, schau: (p, z) => { flug = null; [la, lo] = p; zoom = z; neu = true; } }; raf = requestAnimationFrame(tick);
  });
}
