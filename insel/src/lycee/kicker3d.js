// Tischkicker in 3D am echten Tisch im Jugendhaus (Auftrag 20.11.: „Tischkicker … aber hochquali“).
// Echter Aufbau mit 8 Stangen je Seite abwechselnd: Tor (1), Abwehr (2), Sturm Rot (3), Mittelfeld (5), Mittelfeld Rot (5),
// Sturm (3), Abwehr Rot (2), Tor Rot (1). Stangen verschieben sich (das Fünfer-Mittelfeld nur wenig – wie echt),
// Figuren schwingen beim Schuss nach vorn. Ball rollt mit Reibung, prallt an Banden und Figuren, wird von der Seite eingeworfen.
// Neu (10.12.2026, Rückmeldung „viel zu schwer, wenn man schießen will, bewegen sich alle 4“):
// • Du führst immer nur die Stange am Ball (sie leuchtet). Die anderen eigenen Stangen laufen langsam mit, wie ein Mitspieler.
// • Schuss halten = ausholen und mit ↑/↓ zielen (Pfeil auf dem Tisch), loslassen = Schuss; länger halten = fester.
//   Rollt der Ball beim Ausholen an deine Figur, stoppst du ihn und kannst in Ruhe zielen. Kurz tippen = schneller Schuss.
// • Zu zweit an einem Gerät: Blau links (W/S + Leertaste, linke Bildschirmhälfte), Rot rechts (↑/↓ + Enter, rechte Hälfte).
import * as THREE from 'three';
import { buendle } from './buendel.js';
import { glanz, lackholz, raumbild } from './tischglanz.js';
import { wucht } from './wucht.js';

export const KICKER_TISCH = { x: 16.2, z: -10.6, T: 0.86, L: 1.36, B: 0.76, TOR: 0.22 };
// Stangen von links (blaues Tor) nach rechts (rotes Tor): Position u, Team, Anzahl, Abstand
export const STANGEN3D = [[-0.60, 'b', 1, 0], [-0.44, 'b', 2, 0.24], [-0.28, 'r', 3, 0.21], [-0.12, 'b', 5, 0.13], [0.12, 'r', 5, 0.13], [0.28, 'b', 3, 0.21], [0.44, 'r', 2, 0.24], [0.60, 'r', 1, 0]];
export const stangenWeg = (n, a, B = KICKER_TISCH.B) => (n === 1 ? 0.13 : Math.max(0.04, B / 2 - 0.05 - (n - 1) / 2 * a));   // wie weit eine Stange gleiten kann

export function createKicker3d({ scene, camera, steuerung, ui, root: uiRoot = null, rr = null, ton = () => {}, vib = () => {}, canvas = null, holeFigur = async () => null }) {
  const { x: KX, z: KZ, T, L, B, TOR } = KICKER_TISCH, R = 0.019, FR = 0.024;
  const welt = (u, y, v, ziel = new THREE.Vector3()) => ziel.set(KX - u, y, KZ + v);   // Kamera schaut nach +z: rechts im Bild = −x
  const root = new THREE.Group(); root.name = 'kicker3d'; scene.add(root); const fest = new THREE.Group(); root.add(fest);
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0, ...o });
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; fest.add(b); return b; };
  // ---------- Tisch: Feld mit Linien, Holzkasten, Tore, Beine ----------
  { const cv = document.createElement('canvas'); cv.width = 1360; cv.height = 760; const g = cv.getContext('2d'); g.scale(2, 2);
    g.fillStyle = '#2d8a3e'; g.fillRect(0, 0, 680, 380);
    for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.03)'; g.fillRect(i * 68, 0, 68, 380); }   // Rasenstreifen
    for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,30,0,.07)'; g.fillRect(Math.random() * 680, Math.random() * 380, 1.2, 1.2); }
    { const v = g.createRadialGradient(340, 190, 60, 340, 190, 400); v.addColorStop(0, 'rgba(255,255,220,.12)'); v.addColorStop(1, 'rgba(0,20,0,.34)'); g.fillStyle = v; g.fillRect(0, 0, 680, 380); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; g.strokeRect(6, 6, 668, 368); g.beginPath(); g.moveTo(340, 6); g.lineTo(340, 374); g.stroke();
    g.beginPath(); g.arc(340, 190, 52, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(340, 190, 5, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
    for (const x of [6, 674]) { g.strokeRect(x === 6 ? 6 : 594, 110, 80, 160); g.strokeRect(x === 6 ? 6 : 644, 150, 30, 80); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const feld = new THREE.Mesh(new THREE.PlaneGeometry(L, B), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, envMap: raumbild(), envMapIntensity: 0.35 }));
    feld.rotation.x = -Math.PI / 2; feld.rotation.z = Math.PI; feld.position.set(KX, T, KZ); feld.receiveShadow = true; root.add(feld); }
  const holz = lackholz('#8a5232', { rau: 0.3 }), holzHell = lackholz('#dcb384', { rau: 0.26 }), dunkel = mat('#1b1f27');
  const HW = 0.14, D = 0.05;   // Wandhöhe über dem Feld, Wanddicke
  box(L + 2 * D, HW + 0.12, D, holz, KX, T + HW / 2 - 0.06, KZ - B / 2 - D / 2); box(L + 2 * D, HW + 0.12, D, holz, KX, T + HW / 2 - 0.06, KZ + B / 2 + D / 2);   // lange Seiten
  for (const s of [-1, 1]) {   // Stirnseiten mit Toröffnung
    const x = KX - s * (L / 2 + D / 2), seite = (B - TOR) / 2;
    box(D, HW + 0.12, seite, holz, x, T + HW / 2 - 0.06, KZ - TOR / 2 - seite / 2); box(D, HW + 0.12, seite, holz, x, T + HW / 2 - 0.06, KZ + TOR / 2 + seite / 2);
    box(D, HW - 0.07, TOR, holz, x, T + 0.07 + (HW - 0.07) / 2, KZ); box(0.12, 0.08, TOR + 0.04, dunkel, x - s * 0.06, T + 0.02, KZ);   // über dem Tor, Torkasten
  }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.07, T - 0.06, 0.07, holz, KX + sx * (L / 2 - 0.02), (T - 0.06) / 2, KZ + sz * (B / 2 - 0.02));
  for (const sz of [-1, 1]) box(L + 2 * D + 0.004, 0.014, D + 0.006, holzHell, KX, T + HW + 0.007, KZ + sz * (B / 2 + D / 2));   // helle Kante oben (lange Seiten)
  for (const sx of [-1, 1]) box(D + 0.006, 0.014, B + 2 * D + 0.004, holzHell, KX - sx * (L / 2 + D / 2), T + HW + 0.007, KZ);   // und Stirnseiten
  buendle(fest);
  // ---------- Stangen mit Figuren ----------
  const chrom = glanz(mat('#b9bec6', { metalness: 1, roughness: 0.2 }), 0.62), griff = glanz(mat('#1b1f27', { roughness: 0.42 }), 0.5);
  const lack = (c) => glanz(mat(c, { roughness: 0.3 }), 0.55), blau = lack('#2f6fd0'), rot = lack('#e0384f'), haut = lack('#e9b98f'), hose = lack('#f4f4f0'), haarK = lack('#3a2417');
  const rumpf = (() => { const g = new THREE.LatheGeometry([[0, -0.028], [0.0125, -0.027], [0.0145, -0.012], [0.0185, 0.012], [0.0175, 0.022], [0.009, 0.029], [0, 0.03]].map(([a, b]) => new THREE.Vector2(a, b)), 16); g.scale(0.82, 1, 1.05); return g; })(), beinG = new THREE.CylinderGeometry(0.0125, 0.0105, 0.05, 12).scale(0.85, 1, 1.3), armG = new THREE.CapsuleGeometry(0.0048, 0.024, 3, 8), haarG = new THREE.SphereGeometry(0.0168, 12, 8, 0, 6.3, 0, 1.45), fussG = new THREE.BoxGeometry(0.034, 0.016, 0.034, 2, 2, 2);
  const stangen = STANGEN3D.map(([u, f, n, a]) => {
    const g = new THREE.Group(); welt(u, T + 0.075, 0, g.position); root.add(g);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, B + 0.5, 10), chrom); st.rotation.x = Math.PI / 2; g.add(st);
    const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.12, 12), griff.clone()); gr.rotation.x = Math.PI / 2; gr.position.z = (f === 'b' ? -1 : 1) * (B / 2 + 0.22); g.add(gr);
    const dreh = new THREE.Group(); g.add(dreh);
    const figuren = [];
    for (let i = 0; i < n; i++) {
      const v = (i - (n - 1) / 2) * a, p = new THREE.Group(); p.position.z = v; dreh.add(p);
      const trikot = f === 'b' ? blau : rot;
      const k = new THREE.Mesh(rumpf, trikot); for (const sg of [-1, 1]) { const am = new THREE.Mesh(armG, trikot); am.position.set(0, 0.004, sg * 0.0205); am.rotation.x = -sg * 0.16; p.add(am); } { const hr = new THREE.Mesh(haarG, haarK); hr.position.set(f === 'b' ? 0.0015 : -0.0015, 0.0465, 0); p.add(hr); } k.position.y = 0.005; p.add(k);
      const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), haut); kopf.position.y = 0.045; p.add(kopf);
      const bein = new THREE.Mesh(beinG, hose); bein.position.y = -0.045; p.add(bein);
      const fuss = new THREE.Mesh(fussG, trikot); fuss.position.set(f === 'b' ? -0.005 : 0.005, -0.068, 0); p.add(fuss);
      p.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      figuren.push(v);
    }
    buendle(dreh);   // alle Figuren einer Stange bewegen sich zusammen
    // Leiste auf dem Feld unter der aktiven Stange (zeigt, welche Stange du gerade führst)
    const leiste = new THREE.Mesh(new THREE.PlaneGeometry(0.05, B - 0.02), new THREE.MeshBasicMaterial({ color: f === 'b' ? '#7fb4ff' : '#ff8a99', transparent: true, opacity: 0, depthWrite: false }));
    leiste.rotation.x = -Math.PI / 2; welt(u, T + 0.0015, 0, leiste.position); leiste.visible = false; root.add(leiste);
    return { u, f, n, a, g, dreh, figuren, gr, leiste, weg: stangenWeg(n, a), off: 0, pos: 0, schwung: 0, kick: null };
  });
  // ---------- Zählwerk: Perlen auf einer Stange an jeder Stirnseite (wie an echten Tischen) ----------
  const perlen = { b: [], r: [] };
  for (const [f, s] of [['b', 1], ['r', -1]]) {
    const dr = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.36, 6), chromEinfach()); dr.rotation.x = Math.PI / 2; welt(s * (L / 2 + 0.02), T + HW + 0.05, 0, dr.position); root.add(dr);
    for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), mat(f === 'b' ? '#2f6fd0' : '#e0384f')); root.add(p); perlen[f].push(p); }
  }
  function chromEinfach() { return glanz(new THREE.MeshStandardMaterial({ color: '#b9bec6', metalness: 1, roughness: 0.22 }), 0.62); }
  const zaehlwerk = (ich, er) => {   // geschobene Perlen = Tore (links das eigene Zählwerk)
    for (const [f, s, n] of [['b', 1, ich], ['r', -1, er]]) perlen[f].forEach((p, i) => welt(s * (L / 2 + 0.02), T + HW + 0.05, (i < n ? 0.14 - i * 0.03 : -0.14 + (4 - i) * 0.03) * s, p.position));
  };
  zaehlwerk(0, 0);
  // ---------- Ball und Schatten ----------
  const _wp = new THREE.Vector3();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 18, 14), glanz(mat('#dcd8cb', { roughness: 0.25 }), 0.4)); ball.castShadow = true; root.add(ball);
  const schatten = new THREE.Mesh(new THREE.CircleGeometry(R * 1.1, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.3, depthWrite: false }));
  schatten.rotation.x = -Math.PI / 2; root.add(schatten);
  const torLicht = [-1, 1].map((s) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, TOR), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0, toneMapped: false })); welt(s * (L / 2 + 0.03), T + HW + 0.02, 0, l.position); root.add(l); return l; });
  const b = { u: 0, v: 0, vu: 0, vv: 0, rot: new THREE.Quaternion() };
  const zeigeBall = () => { welt(b.u, T + R, b.v, ball.position); welt(b.u, T + 0.001, b.v, schatten.position); };
  zeigeBall();
  const figurVs = (st) => st.figuren.map((v) => v + st.off);

  // ---------- Zielpfeile (einer je Team, nur beim Ausholen sichtbar) ----------
  const pfeil = {};
  for (const f of ['b', 'r']) {
    const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: f === 'b' ? '#bfe0ff' : '#ffc2cb', transparent: true, opacity: 0.95, depthWrite: false });
    const schaft = new THREE.Mesh(new THREE.BoxGeometry(1, 0.003, 0.02), m); schaft.position.x = 0.5; g.add(schaft);
    const spitze = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.05, 10), m); spitze.rotation.z = -Math.PI / 2; g.add(spitze);
    g.visible = false; g.renderOrder = 3; root.add(g); pfeil[f] = { g, schaft, spitze };
  }
  const _a = new THREE.Vector3(), _z = new THREE.Vector3();
  const zeigePfeil = (f, sichtbar, zielV = 0, kraft = 0) => {
    const P = pfeil[f]; P.g.visible = sichtbar; if (!sichtbar) return;
    const torU = VORN(f) * L / 2, laenge = 0.1 + 0.3 * kraft;
    welt(b.u, T + 0.004, b.v, _a); welt(torU, T + 0.004, zielV, _z);
    const dx = _z.x - _a.x, dz = _z.z - _a.z, l = Math.hypot(dx, dz) || 1;
    P.g.position.copy(_a); P.g.rotation.set(0, Math.atan2(-dz, dx), 0);
    P.schaft.scale.x = laenge; P.schaft.position.x = laenge / 2 + 0.03; P.spitze.position.x = laenge + 0.055;
  };

  const VORN = (f) => (f === 'b' ? 1 : -1);
  const eigene = { b: stangen.filter((s) => s.f === 'b'), r: stangen.filter((s) => s.f === 'r') };
  const ZIEL_BREITE = TOR / 2 + 0.035;          // Ziel ±1 = knapp neben die Pfosten
  const LADE = 0.6;                              // so lange (s) bis zum vollen Schuss
  // Aktive Stange: die nächste eigene Stange zwischen Ball und eigenem Tor (sonst das eigene Tor)
  const aktiveStange = (f) => {
    const v = VORN(f); let best = null;
    for (const st of eigene[f]) if ((b.u - st.u) * v >= -0.03 && (!best || (st.u - best.u) * v > 0)) best = st;
    return best || eigene[f].reduce((a, s) => ((s.u - a.u) * v < 0 ? s : a));
  };
  // Stange so schieben, dass die nächste Figur vor dem Ball steht
  const folge = (st, tempo, dt, fehler = 0) => {
    const fig = st.figuren.reduce((a, v) => (Math.abs(v + st.weg * st.pos - b.v) < Math.abs(a + st.weg * st.pos - b.v) ? v : a));
    const soll = THREE.MathUtils.clamp((b.v + fehler - fig) / Math.max(0.04, st.weg), -1, 1);
    st.pos += THREE.MathUtils.clamp(soll - st.pos, -dt * tempo, dt * tempo);
  };
  const neuesTeam = (mensch) => ({ mensch, dir: 0, zug: 0, halten: null, ziel: 0, aktiv: null, fehler: 0, fehlerUhr: 0, reflex: 0 });

  let lauf = null;
  // o.zuZweit: zwei Menschen an einem Gerät (Blau links, Rot rechts)
  function spiel({ gegner = 'Kim', leicht = false, gegnerId = null, figur = null, zuZweit = false, bis = 5, namen = ['Blau', 'Rot'] } = {}) {
    return new Promise(async (ok) => {
      const L0 = { st: { schuesse: 0, hammer: 0, serie: 0, maxSerie: 0, torwart: 0 }, ich: 0, er: 0, pause: 1.0, t: 0, leicht, gegner, zuZweit, bis, ende: null, aus: 0, tasten: {}, team: { b: neuesTeam(true), r: neuesTeam(zuZweit) }, zeiger: {} };
      lauf = L0; demoLauf = null;
      const p0 = steuerung.pos.clone(), yaw0 = steuerung.yaw || 0;
      steuerung.teleport(KX, KZ - B / 2 - 0.75, 0); steuerung.frei = false; steuerung.kameraAus = true;
      if (steuerung.figur && steuerung.figur.group) steuerung.figur.group.visible = false;
      let gf = null; if (!zuZweit) { try { gf = await holeFigur(gegnerId); } catch (e) { gf = null; } }
      if (gf && lauf === L0) { scene.add(gf.group); welt(0, 0, B / 2 + 0.36, gf.group.position); gf.group.rotation.set(0, Math.PI, 0); gf.spiele && gf.spiele('Idle'); }
      if (!gf && figur && figur.group) figur.group.rotation.y = Math.PI;
      L0.gf = gf; L0.hf = gf || figur;
      for (const st of stangen) { st.pos = 0; st.schwung = 0; st.kick = null; }
      zaehlwerk(0, 0); einwurf(L0, Math.random() < 0.5 ? 1 : -1);
      const nameB = zuZweit ? namen[0] : 'Du', nameR = zuZweit ? namen[1] : gegner;
      L0.nameB = nameB; L0.nameR = nameR;
      // ---------- Anzeige ----------
      const hud = document.createElement('div'); hud.className = 'sb kk' + (zuZweit ? ' kk-zwei' : '');
      hud.innerHTML = '<div class="sb-tafel"><div class="sb-t wir"><b data-t="nb"></b><span data-t="b">0</span></div><div class="sb-mitte"><small data-t="bis"></small><i>:</i></div><div class="sb-t die"><span data-t="r">0</span><b data-t="nr"></b></div></div>' +
        '<div class="sb-msg" data-t="msg"></div>' +
        '<div class="sb-tipp"><span class="pc" data-t="tipp-pc"></span><span class="touch" data-t="tipp-touch"></span></div>' +
        '<button type="button" class="sb-k gross hud-interactive kk-schuss kk-b" data-k="b">Schuss</button>' +
        (zuZweit ? '<button type="button" class="sb-k gross hud-interactive kk-schuss kk-r" data-k="r">Schuss</button>' : '') +
        '<button type="button" class="sb-weg hud-interactive" data-k="weg">Aufhören</button>';
      const hudRoot = uiRoot || (canvas && canvas.parentElement) || document.body;
      hudRoot.appendChild(hud); hudRoot.classList.add('sb-modus');
      const $ = (n) => hud.querySelector('[data-t="' + n + '"]');
      $('nb').textContent = nameB; $('nr').textContent = nameR; $('bis').textContent = 'bis ' + bis;
      $('tipp-pc').innerHTML = zuZweit ? 'Blau: <kbd>W</kbd><kbd>S</kbd> schieben · <kbd>Leertaste</kbd> halten = zielen, loslassen = Schuss · Rot: <kbd>↑</kbd><kbd>↓</kbd> · <kbd>Enter</kbd>'
        : '<kbd>↑</kbd><kbd>↓</kbd> Stange schieben · <kbd>Leertaste</kbd> halten = ausholen und mit <kbd>↑</kbd><kbd>↓</kbd> zielen, loslassen = Schuss';
      $('tipp-touch').textContent = zuZweit ? 'Jede Seite: hoch/runter ziehen = Stange · Schuss halten = zielen, loslassen = Schuss'
        : 'Hoch/runter ziehen = Stange · Schuss halten und ziehen = zielen, loslassen = Schuss · kurz tippen = schneller Schuss';
      setTimeout(() => { const t = hud.querySelector('.sb-tipp'); if (t) t.style.opacity = '0.45'; }, 8000);
      L0.msg = (t, farbe = '#fff') => { const m = $('msg'); m.textContent = t; m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); L0.msgT = 1.6; };
      L0.tafel = () => { $('b').textContent = L0.ich; $('r').textContent = L0.er; };
      L0.msg(nameB + ' gegen ' + nameR);
      // ---------- Eingabe ----------
      const TB = { KeyW: ['b', 1], KeyS: ['b', -1], ArrowUp: [zuZweit ? 'r' : 'b', 1], ArrowDown: [zuZweit ? 'r' : 'b', -1] };
      const SCHUSS = zuZweit ? { Space: 'b', KeyD: 'b', KeyE: 'b', Enter: 'r', NumpadEnter: 'r', ArrowLeft: 'r' } : { Space: 'b', KeyE: 'b', Enter: 'b' };
      const runter = (e) => {
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); L0.ende(); return; }
        if (TB[e.code]) { e.preventDefault(); e.stopPropagation(); L0.tasten[e.code] = true; return; }
        if (SCHUSS[e.code]) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) ausholen(L0, SCHUSS[e.code]); return; }
        if (['KeyA', 'KeyM', 'KeyP', 'KeyC', 'KeyT', 'KeyX', 'KeyH', 'Tab', 'KeyG'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); }
      };
      const hoch = (e) => { L0.tasten[e.code] = false; if (SCHUSS[e.code]) { e.preventDefault(); e.stopPropagation(); abdruecken(L0, SCHUSS[e.code]); } };
      // Finger: hoch/runter ziehen schiebt die aktive Stange (beim Ausholen: zielen). Zu zweit: linke Hälfte Blau, rechte Rot.
      const teamBei = (x) => (zuZweit && x > window.innerWidth / 2 ? 'r' : 'b');
      const pdown = (e) => { L0.zeiger[e.pointerId] = { y: e.clientY, y0: e.clientY, t: performance.now(), f: teamBei(e.clientX) }; };
      const pmove = (e) => { const z = L0.zeiger[e.pointerId]; if (!z) return; L0.team[z.f].zug += (z.y - e.clientY); z.y = e.clientY; };
      const pup = (e) => {
        const z = L0.zeiger[e.pointerId]; delete L0.zeiger[e.pointerId]; if (!z) return;
        if (performance.now() - z.t < 220 && Math.abs(z.y - z.y0) < 12) { ausholen(L0, z.f); abdruecken(L0, z.f); }   // tippen = schneller Schuss
      };
      document.addEventListener('keydown', runter, true); document.addEventListener('keyup', hoch, true);
      if (canvas) { canvas.addEventListener('pointerdown', pdown); canvas.addEventListener('pointermove', pmove); canvas.addEventListener('pointerup', pup); canvas.addEventListener('pointercancel', pup); }
      for (const f of zuZweit ? ['b', 'r'] : ['b']) {
        const k = hud.querySelector('[data-k="' + f + '"]');
        k.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { k.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } k.classList.add('an'); ausholen(L0, f); L0.zeiger['k' + e.pointerId] = { y: e.clientY, f, knopf: true }; });
        k.addEventListener('pointermove', (e) => { const z = L0.zeiger['k' + e.pointerId]; if (!z) return; L0.team[f].zug += (z.y - e.clientY); z.y = e.clientY; });
        for (const ev of ['pointerup', 'pointercancel']) k.addEventListener(ev, (e) => { e.stopPropagation(); k.classList.remove('an'); delete L0.zeiger['k' + e.pointerId]; abdruecken(L0, f); });
      }
      hud.querySelector('[data-k="weg"]').onclick = () => L0.ende();
      L0.ende = () => {
        if (lauf !== L0) return; lauf = null;
        document.removeEventListener('keydown', runter, true); document.removeEventListener('keyup', hoch, true);
        if (canvas) { canvas.removeEventListener('pointerdown', pdown); canvas.removeEventListener('pointermove', pmove); canvas.removeEventListener('pointerup', pup); canvas.removeEventListener('pointercancel', pup); }
        hud.remove(); hudRoot.classList.remove('sb-modus');
        if (L0.gf) scene.remove(L0.gf.group);
        if (L0.hf && L0.hf.hand) { L0.hf.hand.R.w = 0; L0.hf.hand.L.w = 0; }
        if (steuerung.figur && steuerung.figur.group) steuerung.figur.group.visible = true;
        steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(p0.x, p0.z, yaw0); if (rr && rr.setDof) rr.setDof(0);
        torLicht.forEach((l) => { l.material.opacity = 0; }); for (const f of ['b', 'r']) zeigePfeil(f, false);
        for (const st of stangen) { st.leiste.material.opacity = 0; st.leiste.visible = false; st.gr.material.emissive && st.gr.material.emissive.set('#000'); st.pos = 0; }
        ok({ ich: L0.ich, er: L0.er, zuZweit, st: { schuesse: L0.st.schuesse, hammer: L0.st.hammer, serie: L0.st.maxSerie, torwart: L0.st.torwart } });
      };
    });
  }
  function einwurf(Lx, richtung) {   // Ball kommt seitlich durch das Loch in der Mitte ins Spiel
    b.u = (Math.random() - 0.5) * 0.06; b.v = -B / 2 + R + 0.01; b.vu = richtung * (0.15 + Math.random() * 0.2); b.vv = 0.9 + Math.random() * 0.4; Lx.pause = 0.8; b.gef = null; zeigeBall();
    for (const f of ['b', 'r']) if (Lx.team) { const t = Lx.team[f]; if (t.halten && t.halten.gef) t.halten = null; }
  }
  // Ausholen (Taste/Knopf gedrückt): Stange bleibt stehen, ↑/↓ zielt
  function ausholen(Lx, f) {
    const t = Lx.team[f]; if (!t || t.halten || Lx.aus > 0) return;
    t.halten = { t: 0, gef: null }; t.ziel = THREE.MathUtils.clamp(t.dir * 0.4, -1, 1);
  }
  // Loslassen: Schuss. Ist der Ball gestoppt, geht er sofort los, sonst schwingt die Stange und trifft, wenn der Ball gerade da ist.
  function abdruecken(Lx, f) {
    const t = Lx.team[f]; if (!t || !t.halten) return;
    const h = t.halten; t.halten = null;
    const tipp = h.t < 0.15, kraft = tipp ? 0.55 : 0.3 + 0.7 * Math.min(1, h.t / LADE), ziel = tipp ? THREE.MathUtils.clamp(t.dir * 0.6 + (Math.random() - 0.5) * 0.4, -1, 1) : t.ziel;
    const st = h.gef ? h.gef.st : t.aktiv || aktiveStange(f);
    st.schwung = 0.25; st.kick = { kraft, ziel, f, t: 0.16 };
    if (h.gef) { b.gef = null; schuss(Lx, st, h.gef.fv, kraft, ziel); }
    if (!Lx.demo) ton('klack');
  }
  function schuss(Lx, st, fv, kraft, ziel) {
    const f = st.f, v = VORN(f), torU = v * L / 2;
    const streu = (Math.random() - 0.5) * (0.02 + 0.05 * kraft) * (Lx.team[f].mensch ? 1 : (Lx.leicht ? 2.2 : 1.4));
    const zielV = THREE.MathUtils.clamp(ziel, -1, 1) * ZIEL_BREITE + streu;
    const tempo = 1.6 + 2.6 * kraft, du = torU - b.u, dv = zielV - b.v, l = Math.hypot(du, dv) || 1;
    b.vu = du / l * tempo; b.vv = dv / l * tempo;
    b.u = st.u + v * (R + FR + 0.004); b.v = THREE.MathUtils.clamp(b.v, fv - FR, fv + FR);
    st.kick = null; st.schwung = Math.max(st.schwung, 0.18);
    if (!Lx.demo) { ton('klack'); vib(kraft > 0.8 ? 14 : 8); wucht.treffer(ball.getWorldPosition(_wp), 0.2 + 0.5 * kraft, { farbe: f === 'b' ? '#9fd0ff' : '#ffb0bb', mass: 0.22, n: 8, stopp: kraft > 0.8 ? 0.045 : 0, ton: kraft > 0.6 }); }
    if (!Lx.demo && Lx.st) { Lx.letzter = st; if (f === 'b') { Lx.st.schuesse++; if (kraft > 0.8) Lx.st.hammer++; } }
  }
  // KI-Ziel: eine Lücke zwischen den gegnerischen Figuren suchen
  function kiZiel(Lx, f) {
    const v = VORN(f), torU = v * L / 2, gegnerSt = eigene[f === 'b' ? 'r' : 'b'].filter((st) => (st.u - b.u) * v > 0.02);
    let best = 0, bw = -1e9;
    for (let z = -0.9; z <= 0.91; z += 0.15) {
      const zielV = z * ZIEL_BREITE; let frei = 1;
      for (const st of gegnerSt) {
        const k = (st.u - b.u) / (torU - b.u), vv = b.v + (zielV - b.v) * k;
        for (const fv of figurVs(st)) if (Math.abs(fv - vv) < R + FR + 0.006) frei -= st.n === 1 ? 0.7 : 0.35;
      }
      const w = frei - Math.abs(z) * 0.08 + Math.random() * (Lx.leicht ? 0.9 : 0.35);
      if (w > bw) { bw = w; best = z; }
    }
    return best;
  }

  function tick(dt, Lx = lauf) {
    if (!Lx) return;
    dt = Math.min(dt, 0.04); Lx.t += dt;
    const demo = !!Lx.demo, klang = demo ? () => {} : ton;
    if (!demo) {
      const hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect), dist = Math.max(1.35, (L / 2 + 0.12) / Math.tan(hfov / 2) * 0.92);
      camera.position.lerp(new THREE.Vector3(KX, T + dist * 0.78, KZ - B / 2 - dist * 0.62), Math.min(1, dt * 5)); camera.lookAt(KX, T, KZ + 0.04);
      if (rr && rr.setDof) rr.setDof(0.2, camera.position.distanceTo(ball.position));
      if (Lx.msgT > 0) { Lx.msgT -= dt; if (Lx.msgT <= 0 && Lx.msg) Lx.msg(''); }
    }
    // ---------- Stangen: Mensch oder KI ----------
    for (const f of ['b', 'r']) {
      const tm = Lx.team[f], akt = aktiveStange(f); tm.aktiv = akt;
      if (tm.mensch && !demo) {
        const tasten = Lx.tasten, zwei = Lx.zuZweit;
        tm.dir = f === 'b' ? ((tasten.KeyW || (!zwei && tasten.ArrowUp) ? 1 : 0) - (tasten.KeyS || (!zwei && tasten.ArrowDown) ? 1 : 0)) : ((tasten.ArrowUp ? 1 : 0) - (tasten.ArrowDown ? 1 : 0));
        const zug = tm.zug; tm.zug = 0;
        if (tm.halten) tm.ziel = THREE.MathUtils.clamp(tm.ziel + tm.dir * dt * 2.4 + zug / 90, -1, 1);
        else akt.pos = THREE.MathUtils.clamp(akt.pos + tm.dir * dt * 3.4 + zug / 110, -1, 1);
      } else {
        // KI: kleine Ungenauigkeit, die sich immer wieder ändert
        tm.fehlerUhr -= dt; if (tm.fehlerUhr <= 0) { tm.fehlerUhr = 0.45 + Math.random() * 0.5; tm.fehler = (Math.random() - 0.5) * (Lx.leicht ? 0.12 : 0.06); }
        if (!tm.halten || !tm.halten.gef) folge(akt, Lx.leicht ? 2.2 : 3.4, dt, tm.fehler);
        // Ball kommt langsam: ausholen, stoppen, Lücke suchen, schießen
        const nah = (b.u - akt.u) * VORN(f), tempo = Math.hypot(b.vu, b.vv);
        if (!tm.halten && nah > -0.01 && nah < 0.09 && tempo < 1.1 && Lx.pause <= 0) { tm.halten = { t: 0, gef: null, ki: true, warte: (Lx.leicht ? 0.6 : 0.3) + Math.random() * 0.6 }; }
        if (tm.halten && tm.halten.ki) {
          if (tm.halten.gef) { tm.halten.warte -= dt; if (tm.halten.warte <= 0) { tm.ziel = kiZiel(Lx, f); tm.halten.t = LADE * (0.5 + Math.random() * 0.5); abdruecken(Lx, f); } }
          else if (tm.halten.t > 0.9 || nah > 0.14 || nah < -0.05) tm.halten = null;
        }
      }
      // die anderen eigenen Stangen laufen langsam mit (nicht beim Ausholen der aktiven)
      for (const st of eigene[f]) if (st !== akt) folge(st, (st.n === 1 ? 2.6 : 1.8) * (tm.mensch && !demo ? 1 : Lx.leicht ? 0.8 : 1), dt, tm.mensch ? 0 : tm.fehler);
      if (tm.halten) tm.halten.t += dt;
      // aktive Stange zeigen (nur für Menschen)
      for (const st of eigene[f]) {
        const an = st === akt && tm.mensch && !demo;
        st.leiste.material.opacity += ((an ? 0.32 : 0) - st.leiste.material.opacity) * Math.min(1, dt * 10); st.leiste.visible = st.leiste.material.opacity > 0.01;
        if (st.gr.material.emissive) st.gr.material.emissive.set(an ? (f === 'b' ? '#2f6fd0' : '#e0384f') : '#000');
      }
      if (!demo) zeigePfeil(f, !!(tm.halten && tm.mensch), tm.ziel * ZIEL_BREITE, tm.halten ? Math.min(1, tm.halten.t / LADE) : 0);
      else zeigePfeil(f, false);
    }
    for (const st of stangen) {
      st.off = st.weg * st.pos; st.g.position.z = KZ + st.off;
      st.schwung = Math.max(0, st.schwung - dt); if (st.kick) { st.kick.t -= dt; if (st.kick.t <= 0) st.kick = null; }
      const tm = Lx.team[st.f], holt = tm.halten && tm.aktiv === st ? Math.min(1, tm.halten.t / LADE) : 0;
      const s = st.schwung > 0 ? Math.sin((1 - st.schwung / 0.25) * Math.PI) : 0;
      st.dreh.rotation.z = VORN(st.f) * (-s * 1.25 + holt * 0.55);   // ausholen nach hinten, Schuss nach vorn
    }
    // Gegner:in hält die zwei mittleren roten Griffe (Hand-IK der Figur)
    if (Lx.hf && Lx.hf.hand && Lx.hf.armOk) {
      if (!Lx.griffe) { const rote = stangen.filter((st) => st.f === 'r').sort((a, c) => Math.abs(a.u) - Math.abs(c.u)).slice(0, 2);
        const sr = Lx.hf.schulter('R', new THREE.Vector3()), sl = Lx.hf.schulter('L', new THREE.Vector3());
        const w0 = rote.map((st) => st.gr.getWorldPosition(new THREE.Vector3()));
        Lx.griffe = w0[0].distanceTo(sr) + w0[1].distanceTo(sl) <= w0[0].distanceTo(sl) + w0[1].distanceTo(sr) ? { R: rote[0], L: rote[1] } : { R: rote[1], L: rote[0] }; }
      const zumTisch = welt(0, 0, -1, new THREE.Vector3()).sub(welt(0, 0, 0, new THREE.Vector3())).normalize();
      for (const sd of ['R', 'L']) {
        const H = Lx.hf.hand[sd], st = Lx.griffe[sd];
        H.ziel = st.gr.getWorldPosition(H.ziel || new THREE.Vector3()); H.ziel.y += 0.01;
        H.richtung = (H.richtung || new THREE.Vector3()).copy(zumTisch).multiplyScalar(0.5).add(new THREE.Vector3(0, -1, 0)).normalize(); H.ziel.addScaledVector(H.richtung, -0.07);
        H.flaeche = (H.flaeche || new THREE.Vector3()).copy(zumTisch).negate();
        H.pol = (H.pol || new THREE.Vector3()).set(0, -1, 0).addScaledVector(zumTisch, -0.6);
        H.faust = 0.95; H.zeige = 0; H.daumenHoch = false; H.w = 1;
      }
    }
    torLicht.forEach((l) => { l.material.opacity = Math.max(0, l.material.opacity - dt * 1.2); l.visible = l.material.opacity > 0.01; });
    if (Lx.aus > 0) { Lx.aus -= dt; if (Lx.aus <= 0) Lx.ende(); return; }
    if (Lx.pause > 0) { Lx.pause -= dt; b.u += b.vu * dt * 0.5; b.v += b.vv * dt * 0.5; b.vv *= 0.98; zeigeBall(); if (b.v > -0.05 && Lx.pause > 0.05) Lx.pause = 0.05; return; }
    // ---------- gestoppter Ball klebt an der Figur ----------
    if (b.gef) {
      const g = b.gef, tm = Lx.team[g.st.f];
      if (!tm.halten || tm.halten.gef !== g) b.gef = null;
      else {
        g.fv = g.st.figuren[g.i] + g.st.off; b.u = g.st.u + VORN(g.st.f) * (R + FR + 0.002); b.v = g.fv; b.vu = b.vv = 0;
        if (tm.mensch && tm.halten.t > 4) abdruecken(Lx, g.st.f);   // nicht ewig festhalten
        zeigeBall(); return;
      }
    }
    // ---------- Ball in kleinen Schritten (schnelle Schüsse sollen nicht durch Figuren rutschen) ----------
    const n = Math.ceil(dt / 0.004), h = dt / n;
    for (let k = 0; k < n; k++) {
      b.u += b.vu * h; b.v += b.vv * h; const reib = 1 - h * 0.45; b.vu *= reib; b.vv *= reib;
      if (b.v < -B / 2 + R) { b.v = -B / 2 + R; b.vv = Math.abs(b.vv) * 0.8; }
      if (b.v > B / 2 - R) { b.v = B / 2 - R; b.vv = -Math.abs(b.vv) * 0.8; }
      for (const s of [-1, 1]) if (s * b.u > L / 2 - R) {
        if (Math.abs(b.v) < TOR / 2 - R * 0.4) { tor(Lx, s); return; }
        b.u = s * (L / 2 - R); b.vu = -s * Math.abs(b.vu) * 0.8; klang('klack');
      }
      for (const st of stangen) {
        if (Math.abs(b.u - st.u) > R + FR + 0.01) continue;
        const vorn = VORN(st.f), tm = Lx.team[st.f];
        for (let i = 0; i < st.figuren.length; i++) {
          const fv = st.figuren[i] + st.off, du = b.u - st.u, dv = b.v - fv, d = Math.hypot(du, dv);
          if (d >= R + FR || du * vorn < -0.012) continue;   // von hinten rollt der Ball unter der Figur durch
          const tempo = Math.hypot(b.vu, b.vv);
          // Stoppen: aktive Stange holt gerade aus, der Ball ist nicht zu schnell
          if (tm.halten && !tm.halten.gef && tm.aktiv === st && tempo < 2.4 && du * vorn > -0.004) {
            tm.halten.gef = { st, i, fv }; b.gef = tm.halten.gef; b.vu = b.vv = 0; b.u = st.u + vorn * (R + FR + 0.002); b.v = fv;
            if (!demo && tm.mensch) { klang('klack'); vib(5); }
            zeigeBall(); return;
          }
          if (st.kick) { const kk = st.kick; schuss(Lx, st, fv, kk.kraft, kk.ziel); continue; }
          // KI-Reflex: schneller Ball, die KI schlägt einfach drauf
          if (!tm.mensch || demo) {
            if (tm.reflex <= 0 && Math.random() < (Lx.leicht ? 0.5 : 0.72)) { tm.reflex = 0.45; schuss(Lx, st, fv, 0.45 + Math.random() * 0.45, kiZiel(Lx, st.f) * 0.8 + (Math.random() - 0.5) * 0.6); continue; }
          }
          const sp = Math.max(0.35, tempo) * 0.75; b.vu = du / (d || 1) * sp; b.vv = dv / (d || 1) * sp;
          b.u = st.u + du / (d || 1) * (R + FR + 0.001); b.v = fv + dv / (d || 1) * (R + FR + 0.001);
        }
      }
    }
    for (const f of ['b', 'r']) Lx.team[f].reflex = Math.max(0, Lx.team[f].reflex - dt);
    // Langsamer Ball rollt wie auf einem leicht schrägen Tisch zur nächsten Figur – keine toten Zonen
    if (Math.hypot(b.vu, b.vv) < 0.18) {
      let fu = 0, fv = 0, fd = 1e9; for (const st of stangen) for (const v of figurVs(st)) { const d = Math.hypot(st.u - b.u, v - b.v); if (d < fd) { fd = d; fu = st.u; fv = v; } }
      b.vu += (fu - b.u) / (fd || 1) * 0.5 * dt; b.vv += (fv - b.v) / (fd || 1) * 0.5 * dt;
    }
    zeigeBall();
    const rl = Math.hypot(b.vu, b.vv) * dt / R; if (rl > 0) { const ax = new THREE.Vector3(b.vv, 0, b.vu).normalize(); ball.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, rl)); }
  }
  function tor(Lx, seite) {   // seite +1: rechts = rotes Tor → Punkt für Blau
    for (const f of ['b', 'r']) Lx.team[f].halten = null;
    if (Lx.demo) { torLicht[seite > 0 ? 1 : 0].material.opacity = 0.7; einwurf(Lx, seite > 0 ? -1 : 1); return; }
    if (seite > 0) Lx.ich++; else Lx.er++;
    let extra = '';
    if (Lx.st) {
      if (seite > 0) { Lx.st.serie++; Lx.st.maxSerie = Math.max(Lx.st.maxSerie, Lx.st.serie); } else Lx.st.serie = 0;
      const lz = Lx.letzter; if (seite > 0 && lz && lz.f === 'b' && figurVs(lz).length === 1) { Lx.st.torwart++; extra = ' 🧤 Torwart-Tor!'; }
      else if (seite > 0 && !Lx.zuZweit && Lx.st.serie >= 3) extra = ' 🔥 ' + Lx.st.serie + ' in Folge!';
    }
    zaehlwerk(Lx.ich, Lx.er); Lx.tafel();
    torLicht[seite > 0 ? 1 : 0].material.opacity = 1;
    const fuerMich = seite > 0 || Lx.zuZweit;
    ton(fuerMich ? 'melodie2' : 'klack'); vib(fuerMich ? [20, 30, 20] : 30); wucht.treffer(ball.getWorldPosition(_wp), 1, { farbe: seite > 0 ? '#7fc4ff' : '#ff8a9a', mass: 0.32, gross: 1.4, n: 26 }); if (fuerMich) wucht.glanz(seite > 0 ? '#7fc4ff' : '#ff8a9a');
    if (fuerMich && ui && ui.konfetti) ui.konfetti(28);
    Lx.msg(Lx.zuZweit ? '⚽ TOR für ' + (seite > 0 ? Lx.nameB : Lx.nameR) + '!' : seite > 0 ? '⚽ TOR!' + extra : 'Tor für ' + Lx.gegner, seite > 0 ? '#9fd0ff' : '#ffb0bb');
    if (Lx.gf && Lx.gf.spiele) Lx.gf.spiele(seite > 0 ? 'Idle' : 'Jubeln', { einmal: true });
    if (Lx.ich >= Lx.bis || Lx.er >= Lx.bis) {
      Lx.msg(Lx.zuZweit ? '🏆 ' + (Lx.ich > Lx.er ? Lx.nameB : Lx.nameR) + ' gewinnt ' + Math.max(Lx.ich, Lx.er) + ' : ' + Math.min(Lx.ich, Lx.er) : (Lx.ich > Lx.er ? '🏆 Gewonnen! ' : 'Knapp verloren ') + Lx.ich + ' : ' + Lx.er, '#ffd166');
      Lx.msgT = 3; b.vu = b.vv = 0; welt(0, -1, 0, ball.position); Lx.aus = 2.6; return;
    }
    einwurf(Lx, seite > 0 ? -1 : 1);
  }
  // Demo: Wenn niemand spielt und man in der Nähe ist, spielen zwei Jugendliche (die Figuren stellt spiel.js an den Tisch)
  let demoLauf = null;
  function demoTick(dt, nah) {
    if (lauf || !nah) return;
    if (!demoLauf) { demoLauf = { demo: true, ich: 0, er: 0, pause: 0.6, t: 0, tasten: {}, leicht: true, aus: 0, team: { b: neuesTeam(false), r: neuesTeam(false) } }; einwurf(demoLauf, 1); }
    tick(dt, demoLauf);
  }
  return { spiel, tick, demoTick, aktiv: () => !!lauf, beenden: () => { if (lauf) lauf.ende(); }, root, get ball() { return b; }, get lauf() { return lauf; }, ausholen: (f) => lauf && ausholen(lauf, f), abdruecken: (f) => lauf && abdruecken(lauf, f) };
}
