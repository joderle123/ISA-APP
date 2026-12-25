// Annexe Junglinster – Darts im Pausenraum (Auftrag Dez. 2026: „Darts noch integrieren“).
// Echte Scheibe an der Wand, man steht an der Linie. Zielen: WASD/Joystick oder mit dem Finger ziehen, das Fadenkreuz
// zittert leicht (wie die Hand). E / Leertaste oder „Werfen“ = Pfeil fliegt. Spiel „301“: von 301 auf genau 0,
// je Runde drei Pfeile, unter 0 = überworfen (Runde zählt nicht). Gegen eine Mitspielerin oder einen Mitspieler.
// Dez. 2026: zu zweit am selben Gerät (Blau/Rot) · „Werfen“ halten = Hand wird ruhig (nicht zu lange, sonst zittert sie), loslassen = Wurf
// · Weg-Anzeige: mit welchen Pfeilen man genau auf 0 kommt.
import * as THREE from 'three';
import { wucht } from './wucht.js';

export const DARTS = { x: 9.6, z: -13.93, y: 1.73, linieZ: -11.56 };   // Scheibe an der Nordwand der Kantine (Pausenraum), Wurflinie 2,37 m davor
const ORDNUNG = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const RAD = { bull: 0.00635, bull25: 0.0159, tripleI: 0.099, tripleA: 0.107, doppelI: 0.162, doppelA: 0.170, rand: 0.225 };

// Wertung eines Treffers (u = rechts, v = oben, in Metern ab Scheibenmitte)
export function dartWert(u, v) {
  const r = Math.hypot(u, v);
  if (r <= RAD.bull) return { punkte: 50, text: 'Bull 50', art: 'bull' };
  if (r <= RAD.bull25) return { punkte: 25, text: '25' };
  if (r > RAD.doppelA) return { punkte: 0, text: r > RAD.rand ? 'Daneben' : 'Rand' };
  let w = Math.atan2(u, v) * 180 / Math.PI; if (w < 0) w += 360;   // 0° = oben, im Uhrzeigersinn
  const feld = ORDNUNG[Math.floor(((w + 9) % 360) / 18)];
  if (r >= RAD.doppelI) return { punkte: feld * 2, text: 'Doppel ' + feld };
  if (r >= RAD.tripleI && r <= RAD.tripleA) return { punkte: feld * 3, text: 'Triple ' + feld, art: 't' };
  return { punkte: feld, text: String(feld) };
}
// Weg auf genau 0 mit höchstens n Pfeilen (einfaches Aus: jedes Feld zählt)
const WERTE = (() => { const w = []; for (let f = 20; f >= 1; f--) w.push({ p: 3 * f, t: 'T' + f }); w.push({ p: 50, t: 'Bull' }, { p: 25, t: '25' }); for (let f = 20; f >= 1; f--) w.push({ p: 2 * f, t: 'D' + f }); for (let f = 20; f >= 1; f--) w.push({ p: f, t: String(f) }); return w; })();
const LETZTER = [...WERTE.filter((x) => /^\d+$/.test(x.t)), ...WERTE.filter((x) => x.t[0] === 'D'), ...WERTE.filter((x) => x.t[0] === 'T'), WERTE.find((x) => x.t === '25'), WERTE.find((x) => x.t === 'Bull')];
export function wegZuNull(rest, n) {
  const eins = (r) => LETZTER.find((x) => x.p === r);
  if (rest <= 0) return null;
  if (n >= 1) { const a = eins(rest); if (a) return [a.t]; }
  if (n >= 2) for (const a of WERTE) { if (a.p >= rest) continue; const b = eins(rest - a.p); if (b) return [a.t, b.t]; }
  if (n >= 3) for (const a of WERTE) for (const b of WERTE) { if (a.p + b.p >= rest) continue; const c = eins(rest - a.p - b.p); if (c) return [a.t, b.t, c.t]; }
  return null;
}
// Mitte eines Feldes (für die Gegner-KI)
function feldMitte(feld, art) {
  const i = ORDNUNG.indexOf(feld), w = i * 18 * Math.PI / 180, r = art === 't' ? 0.103 : art === 'd' ? 0.166 : 0.135;
  return { u: Math.sin(w) * r, v: Math.cos(w) * r };
}

function scheibenTextur() {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), M = N / 2, S = M / RAD.rand;
  x.fillStyle = '#1b1b1b'; x.beginPath(); x.arc(M, M, M, 0, 7); x.fill();
  const ring = (r0, r1, farbeA, farbeB) => { for (let i = 0; i < 20; i++) { const a0 = (-90 - 9 + i * 18) * Math.PI / 180, a1 = a0 + 18 * Math.PI / 180; x.fillStyle = i % 2 ? farbeB : farbeA; x.beginPath(); x.arc(M, M, r1 * S, a0, a1); x.arc(M, M, r0 * S, a1, a0, true); x.closePath(); x.fill(); } };
  ring(RAD.bull25, RAD.doppelA, '#1c1c1c', '#efe3c4');
  ring(RAD.tripleI, RAD.tripleA, '#c0392b', '#2e8b57'); ring(RAD.doppelI, RAD.doppelA, '#c0392b', '#2e8b57');
  x.fillStyle = '#2e8b57'; x.beginPath(); x.arc(M, M, RAD.bull25 * S, 0, 7); x.fill();
  x.fillStyle = '#c0392b'; x.beginPath(); x.arc(M, M, RAD.bull * S, 0, 7); x.fill();
  x.strokeStyle = '#b8b8b8'; x.lineWidth = 2; for (const r of [RAD.bull25, RAD.tripleI, RAD.tripleA, RAD.doppelI, RAD.doppelA]) { x.beginPath(); x.arc(M, M, r * S, 0, 7); x.stroke(); }
  x.fillStyle = '#ffffff'; x.font = 'bold 46px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle';
  ORDNUNG.forEach((n, i) => { const a = (-90 + i * 18) * Math.PI / 180; x.fillText(String(n), M + Math.cos(a) * 0.197 * S, M + Math.sin(a) * 0.197 * S); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function createDarts({ scene, camera, steuerung, input, root, audio, holeFigur = null, vib = () => {} }) {
  const h = audio && audio.helpers;
  if (h) {
    audio.register('dart_wurf', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.12, 'highpass', 3000, 0.6, 0.03, bus); });
    audio.register('dart_treffer', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 220, t, 0.001, 0.06, 0.1, bus); h.burst(t, 0.03, 'bandpass', 1800, 1.5, 0.08, bus); });
  }
  const ton = (n) => { try { audio && audio.play(n); } catch (e) { /* kein Ton */ } };
  // ---------- Scheibe an der Wand (immer da) ----------
  const scheibe = new THREE.Group(); scheibe.name = 'dartscheibe';
  const brett = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 40), new THREE.MeshLambertMaterial({ color: '#2b2118' }));
  brett.rotation.x = Math.PI / 2; scheibe.add(brett);
  const flaeche = new THREE.Mesh(new THREE.CircleGeometry(RAD.rand, 64), new THREE.MeshBasicMaterial({ map: scheibenTextur() }));
  flaeche.position.z = 0.016; scheibe.add(flaeche);
  scheibe.position.set(DARTS.x, DARTS.y, DARTS.z + 0.052); scene.add(scheibe);
  // Darts-Ecke: Holzwand mit Lichtring, Filzring, zwei Kreidetafeln (zeigen den echten Stand)
  const ecke = new THREE.Group(); ecke.name = 'dartsecke'; ecke.position.set(DARTS.x, DARTS.y, DARTS.z + 0.034); scene.add(ecke);
  const lw = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, alsT = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  { const [c, g] = lw(1024, 820); for (let i = 0; i < 13; i++) { const v = (i * 37) % 23, b = 1024 / 13; g.fillStyle = `rgb(${72 + v},${46 + v * 0.7},${32 + v * 0.5})`; g.fillRect(i * b, 0, b, 820); for (let k = 0; k < 16; k++) { g.fillStyle = k % 3 ? 'rgba(30,14,6,.14)' : 'rgba(255,205,150,.07)'; g.fillRect(i * b + ((k * 53 + i * 17) % 74), (k * 131) % 500, 2, 180 + (k * 61) % 420); } g.fillStyle = 'rgba(12,6,3,.75)'; g.fillRect(i * b, 0, 4, 820); g.fillStyle = 'rgba(255,220,170,.14)'; g.fillRect(i * b + 4, 0, 2, 820); }
    const l = g.createRadialGradient(512, 410, 90, 512, 410, 560); l.addColorStop(0, 'rgba(255,196,110,.62)'); l.addColorStop(0.4, 'rgba(255,170,90,.2)'); l.addColorStop(1, 'rgba(10,5,10,.5)'); g.fillStyle = l; g.fillRect(0, 0, 1024, 820);
    const wand = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.84), new THREE.MeshLambertMaterial({ map: alsT(c), emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 })); wand.position.set(0, 0.04, 0.004); wand.receiveShadow = true; ecke.add(wand);
    const lm = new THREE.MeshLambertMaterial({ color: '#2c1c14' }); for (const [w, h, x, y] of [[2.42, 0.06, 0, 0.99], [2.42, 0.06, 0, -0.91], [0.06, 1.96, -1.18, 0.04], [0.06, 1.96, 1.18, 0.04]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), lm); q.position.set(x, y, 0.02); ecke.add(q); }
    const filz = new THREE.Mesh(new THREE.RingGeometry(0.29, 0.4, 72), new THREE.MeshLambertMaterial({ color: '#7d1f2b' })); filz.position.z = 0.012; ecke.add(filz); const rand = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.012, 8, 72), new THREE.MeshLambertMaterial({ color: '#1a1210' })); rand.position.z = 0.014; ecke.add(rand);
    const licht = new THREE.Mesh(new THREE.TorusGeometry(0.437, 0.007, 8, 84), new THREE.MeshBasicMaterial({ color: '#ffe2ae' })); licht.position.z = 0.02; ecke.add(licht); }
  const kreide = [-1, 1].map((sg) => { const [c, g] = lw(256, 448), t = alsT(c), m = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.77), new THREE.MeshLambertMaterial({ map: t })); m.position.set(sg * 0.76, 0.06, 0.03); ecke.add(m); const r = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.82, 0.03), new THREE.MeshLambertMaterial({ color: '#a8743f' })); r.position.set(sg * 0.76, 0.06, 0.012); ecke.add(r); return { c, g, t, alt: '' }; });
  const schreib = (i, name, zeilen, rest, aktiv) => { const K = kreide[i], neu = name + '|' + zeilen.join() + '|' + rest + aktiv; if (neu === K.alt) return; K.alt = neu; const g = K.g; g.fillStyle = '#26332f'; g.fillRect(0, 0, 256, 448); for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(255,255,255,.018)'; g.fillRect((k * 71) % 256, (k * 113) % 448, 90, 14); } g.textAlign = 'center'; g.fillStyle = aktiv ? '#ffd166' : '#f3efe2'; g.font = '700 34px "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif'; g.fillText(String(name).slice(0, 11), 128, 46); g.strokeStyle = g.fillStyle; g.lineWidth = 3; g.beginPath(); g.moveTo(30, 62); g.quadraticCurveTo(128, 56, 226, 64); g.stroke();
    const z = zeilen.slice(-6); z.forEach((w, k) => { const letzte = k === z.length - 1; g.globalAlpha = letzte ? 1 : 0.42; g.fillStyle = '#f3efe2'; g.font = (letzte ? '700 66px' : '600 38px') + ' "Comic Sans MS", "Chalkboard SE", system-ui, sans-serif'; const y = 112 + k * 50 + (letzte ? 14 : 0); g.fillText(String(w), 128, y); if (!letzte) { g.lineWidth = 3; g.beginPath(); g.moveTo(80, y - 10); g.lineTo(178, y - 18); g.stroke(); } }); g.globalAlpha = 1; K.t.needsUpdate = true; };
  schreib(0, 'DARTS', ['301', 'auf 0'], 0, false); schreib(1, 'REGEL', ['3 Pfeile', 'je Runde'], 0, false);
  // Wurflinie am Boden
  const linie = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.04), new THREE.MeshBasicMaterial({ color: '#ffd166' })); linie.rotation.x = -Math.PI / 2; linie.position.set(DARTS.x, 0.079, DARTS.linieZ); scene.add(linie);
  // Pfeile (bis zu sechs stecken)
  // Pfeile teilen sich Geometrie und Material (vorher: pro Wurf neu – auf dem iPad wuchs der Speicher mit jedem Spiel)
  const PF = { schaft: new THREE.CylinderGeometry(0.004, 0.004, 0.11, 8), fl: new THREE.ConeGeometry(0.014, 0.04, 4), metall: new THREE.MeshLambertMaterial({ color: '#c8c8c8' }), farben: {} };
  const pfeil = (farbe) => {
    const g = new THREE.Group();
    const schaft = new THREE.Mesh(PF.schaft, PF.metall); schaft.rotation.x = Math.PI / 2; g.add(schaft);
    const fm = PF.farben[farbe] || (PF.farben[farbe] = new THREE.MeshLambertMaterial({ color: farbe }));
    const fl = new THREE.Mesh(PF.fl, fm); fl.rotation.x = -Math.PI / 2; fl.position.z = 0.07; g.add(fl);
    return g;
  };
  const kreuz = new THREE.Mesh(new THREE.RingGeometry(0.008, 0.013, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthTest: false }));
  kreuz.renderOrder = 20;

  let lauf = null;
  function spiel({ gegnerId = 'dario', gegnerName = 'Dario', staerke = 1, leicht = false, zuZweit = false, ab = 301, namen = ['Blau', 'Rot'] } = {}) {
    if (lauf) return Promise.resolve(null);
    return new Promise(async (fertig) => {
      const p0 = steuerung.pos.clone(), yaw0 = steuerung.yaw;
      steuerung.teleport(DARTS.x - 0.5, DARTS.linieZ + 0.3, Math.PI); steuerung.frei = false; steuerung.kameraAus = true;
      const N = zuZweit ? namen : ['Du', gegnerName], mensch = (k) => k === 0 || zuZweit, FARBE = zuZweit ? ['#4f8fe0', '#e05555'] : ['#ffd166', '#5fa0d0'];
      const gegner = holeFigur && !zuZweit ? await holeFigur(gegnerId) : null;
      if (gegner) { scene.add(gegner.group); gegner.group.position.set(DARTS.x + 1.3, 0, DARTS.linieZ + 0.9); gegner.group.rotation.set(0, Math.PI * 0.85, 0); gegner.spiele('Idle'); }
      scene.add(kreuz);
      const steckt = [];
      // Später (in Spielzeit, nicht in Echtzeit – läuft auch auf langsamen Geräten und im Test gleich)
      const spaeter = []; const nach = (sek, f) => spaeter.push({ t: sek, f });
      const rest = [ab, ab]; let dran = 0, wurf = 0, rundeStart = ab, zeit = 0, flug = null, ziel = { u: 0, v: 0.04 }, pause = 0, msgT = 0, ende = false, kiPlan = null;
      const runden = [[], []];
      // ---------- Anzeige ----------
      const hud = document.createElement('div'); hud.className = 'sb dt';
      hud.innerHTML = '<div class="sb-tafel"><div class="sb-t wir"><b data-t="name0"></b><span data-t="ich">' + ab + '</span></div><div class="sb-mitte"><i data-t="wurf">🎯</i><small>' + ab + '</small></div><div class="sb-t die"><span data-t="er">' + ab + '</span><b data-t="name"></b></div></div>' +
        '<div class="sb-msg" data-t="msg"></div><div class="dt-runde" data-t="runde"></div><div class="dt-weg" data-t="weg"></div>' +
        '<div class="sb-tipp"><span class="pc"><kbd>WASD</kbd> zielen · <kbd>E</kbd> halten = ruhige Hand, loslassen = Wurf · Ziel: genau 0</span><span class="touch">Ziehen = zielen · „Werfen“ halten = ruhige Hand, loslassen = Wurf · Ziel: genau 0</span></div>' +
        '<div class="sb-knoepfe"><button type="button" class="sb-k gross hud-interactive" data-k="wurf">Werfen</button></div><button type="button" class="sb-weg hud-interactive" data-k="weg">Aufhören</button>';
      root.appendChild(hud); root.classList.add('sb-modus');
      const $ = (n) => hud.querySelector('[data-t="' + n + '"]');
      $('name0').textContent = N[0]; $('name').textContent = N[1];
      const msg = (t, farbe = '#fff', sek = 1.4) => { const m = $('msg'); m.textContent = t; m.classList.toggle('rn-tipp', t.length > 34); m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); msgT = sek; };
      const verlauf = [[ab], [ab]];
      const tafel = () => { for (let i = 0; i < 2; i++) { const v = verlauf[i]; if (dran !== i && v[v.length - 1] !== rest[i]) v.push(rest[i]); schreib(i, N[i], dran === i && v[v.length - 1] !== rest[i] ? [...v, rest[i]] : v, rest[i], dran === i); } $('ich').textContent = rest[0]; $('er').textContent = rest[1]; $('wurf').textContent = N[dran] + ' · Pfeil ' + (wurf + 1); $('runde').textContent = runden[dran].map((x) => x.text).join(' · ');
        const weg = mensch(dran) && !ende && rest[dran] <= 180 ? wegZuNull(rest[dran], 3 - wurf) : null; $('weg').textContent = weg ? 'Weg: ' + weg.join(' · ') : '';
        hud.querySelector('.sb-t.wir').classList.toggle('dt-dran', dran === 0); hud.querySelector('.sb-t.die').classList.toggle('dt-dran', dran === 1); };
      // ---------- Eingabe ----------
      let zieh = null;
      let halt = -1;   // Sekunden, die „Werfen“ gehalten wird (−1 = nicht gehalten)
      const ruhe = () => (halt < 0 ? 1 : halt < 0.5 ? 1 - 0.65 * halt / 0.5 : halt < 1.8 ? 0.35 : Math.min(2.2, 0.35 + (halt - 1.8) * 0.9));
      const halten = () => { if (ende || flug || pause > 0 || !mensch(dran)) return; if (halt < 0) halt = 0; };
      const werfen = () => {
        const r = ruhe(); halt = -1;
        if (ende || flug || pause > 0 || !mensch(dran)) return;
        const zit = leicht ? 0.6 : 1, sigma = 0.011 * zit * (0.55 + 0.45 * r);
        const n = () => (Math.random() + Math.random() + Math.random() - 1.5) * sigma * 1.4;
        wurfStart({ u: ziel.u + wackel.u + n(), v: ziel.v + wackel.v + n() });
      };
      const tasten = (e) => {
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); beenden(); return; }
        if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) halten(); return; }
        if (['Tab', 'KeyG', 'KeyM', 'KeyP', 'KeyC', 'KeyR', 'KeyT', 'KeyX', 'KeyH', 'KeyQ'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); }
      };
      const los = (e) => { if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); if (halt >= 0) werfen(); } };
      document.addEventListener('keydown', tasten, true); document.addEventListener('keyup', los, true);
      const wk = hud.querySelector('[data-k="wurf"]');
      wk.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); halten(); });
      wk.addEventListener('pointerup', (e) => { e.preventDefault(); e.stopPropagation(); if (halt >= 0) werfen(); });
      wk.addEventListener('pointercancel', () => { halt = -1; });
      hud.querySelector('[data-k="weg"]').onclick = () => beenden();
      // Finger: irgendwo ziehen = zielen (feiner als der Joystick)
      const zone = document.createElement('div'); zone.className = 'dt-zone'; hud.appendChild(zone);
      zone.addEventListener('pointerdown', (e) => { zieh = { id: e.pointerId, x: e.clientX, y: e.clientY, u: ziel.u, v: ziel.v }; zone.setPointerCapture(e.pointerId); });
      zone.addEventListener('pointermove', (e) => { if (!zieh || e.pointerId !== zieh.id) return; const k = 0.18 / Math.min(window.innerWidth, window.innerHeight); ziel.u = Math.max(-0.24, Math.min(0.24, zieh.u + (e.clientX - zieh.x) * k)); ziel.v = Math.max(-0.24, Math.min(0.24, zieh.v - (e.clientY - zieh.y) * k)); });
      zone.addEventListener('pointerup', () => { zieh = null; }); zone.addEventListener('pointercancel', () => { zieh = null; });
      // ---------- Wurf ----------
      const aufScheibe = (u, v, out = new THREE.Vector3()) => out.set(DARTS.x + u, DARTS.y + v, DARTS.z + 0.072);
      const wurfStart = (treffer) => {
        const p = pfeil(FARBE[dran]); scene.add(p); steckt.push(p);
        const start = dran === 0 ? new THREE.Vector3(DARTS.x - 0.1, 1.55, DARTS.linieZ + 0.15) : new THREE.Vector3(DARTS.x + 0.4, 1.55, DARTS.linieZ + 0.15);
        flug = { p, start, ende: aufScheibe(treffer.u, treffer.v), t: 0, T: 0.42, treffer };
        ton('dart_wurf');
        if (dran === 0 && steuerung.figur) steuerung.figur.spiele('Punch_Right', { einmal: true });
        else if (gegner) gegner.spiele('Punch_Right', { einmal: true });
      };
      const st = { pfeile: 0, triple: 0, bull: 0, beste: 0 };   // Werte für den Spielbericht (nur Blau/du)
      const gelandet = (treffer) => {
        const w = dartWert(treffer.u, treffer.v); ton('dart_treffer'); vib(8); wucht.treffer(aufScheibe(treffer.u, treffer.v), w.punkte >= 50 ? 0.9 : w.punkte >= 40 ? 0.7 : 0.35, { farbe: w.punkte >= 50 ? '#7CFC9A' : w.punkte >= 40 ? '#9fd0ff' : '#ffe9b0', mass: 0.22, n: w.punkte >= 40 ? 18 : 6 }); if (w.punkte >= 50) wucht.glanz('#7CFC9A');
        runden[dran].push(w);
        if (dran === 0) { st.pfeile++; if (w.art === 't') st.triple++; if (w.art === 'bull') st.bull++; }
        const neuRest = rest[dran] - w.punkte;
        if (neuRest < 0) { msg('Überworfen! Runde zählt nicht', '#ffd166', 1.6); rest[dran] = rundeStart; wechsel(1.6); return; }
        rest[dran] = neuRest;
        msg(w.punkte === 0 ? w.text : w.text + '  +' + w.punkte, w.punkte >= 50 ? '#7CFC9A' : w.punkte >= 40 ? '#cfe8ff' : '#fff', 1.0);
        if (rest[dran] === 0) { ende = true; msg(zuZweit ? '🏆 ' + N[dran] + ' gewinnt! Genau 0.' : dran === 0 ? 'Gewonnen! 🎯 Genau 0.' : gegnerName + ' gewinnt', '#f2b134', 3); if (dran === 1 && gegner) gegner.spiele('Jubeln', { einmal: true }); nach(3.2, beenden); tafel(); return; }
        wurf++;
        if (wurf >= 3) {   // große Runde feiern: 100+ und das Maximum 180
          const summe = runden[dran].reduce((x, y) => x + y.punkte, 0);
          if (dran === 0) st.beste = Math.max(st.beste, summe);
          if (summe === 180) { msg('🔥 180! MAXIMUM!', '#ff6b6b', 2.2); ton('melodie2'); vib([30, 40, 30, 40, 60]); wechsel(2.2); }
          else if (summe >= 100) { msg('💯 ' + summe + ' in einer Runde!', '#7CFC9A', 1.7); ton('melodie2'); vib([20, 30, 20]); wechsel(1.7); }
          else wechsel(1.2);
        } else tafel();
      };
      const wechsel = (sek) => {
        pause = sek; tafel();
        nach(sek, () => { for (const p of steckt.splice(0)) scene.remove(p); dran = 1 - dran; wurf = 0; rundeStart = rest[dran]; runden[dran] = []; kiPlan = null; tafel(); if (zuZweit) msg(N[dran] + ' ist dran', FARBE[dran], 1.0); else if (dran === 0) msg('Du bist dran', '#fff', 0.9); });
      };
      // ---------- Gegner ----------
      const kiZiel = () => {
        const r = rest[1];
        if (r <= 60 && r > 0) {   // ausmachen: genaues Feld suchen
          if (r === 50) return { u: 0, v: 0 }; if (r === 25) return { u: 0, v: 0.011 };
          if (r <= 20) return feldMitte(r, 's'); if (r % 2 === 0 && r <= 40) return feldMitte(r / 2, 'd'); if (r % 3 === 0) return feldMitte(r / 3, 't');
          return feldMitte(Math.min(20, r - 20 > 0 ? r - 20 : r), 's');
        }
        return Math.random() < 0.6 ? feldMitte(20, 't') : feldMitte(19, 't');
      };
      // ---------- Ende ----------
      const beenden = () => {
        if (!lauf) return;
        lauf = null; ende = true;
        document.removeEventListener('keydown', tasten, true); document.removeEventListener('keyup', los, true);
        hud.remove(); root.classList.remove('sb-modus');
        for (const p of steckt.splice(0)) scene.remove(p); scene.remove(kreuz);
        if (gegner) scene.remove(gegner.group);
        camera.fov = camera.userData.baseFov || fov0; camera.updateProjectionMatrix();
        steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(p0.x, p0.z, yaw0);
        if (dran === 0 && rest[0] === 0) st.beste = Math.max(st.beste, runden[0].reduce((x, y) => x + y.punkte, 0));
        fertig({ sieg: !zuZweit && rest[0] === 0, ich: rest[0], er: rest[1], zuZweit, blau: rest[0] === 0, st: { ...st, schnitt: st.pfeile ? Math.round(((ab - rest[0]) / st.pfeile) * 3) : 0 } });
      };
      // ---------- Jedes Bild ----------
      const wackel = { u: 0, v: 0 };
      camera.position.set(DARTS.x + 0.05, 1.62, DARTS.linieZ + 0.45);
      const fov0 = camera.fov; camera.fov = camera.aspect < 1 ? 34 : 24; camera.updateProjectionMatrix();   // herangezoomt: die Scheibe füllt die Mitte
      tafel(); msg(zuZweit ? ab + ' – auf genau 0. ' + N[0] + ' fängt an.' : '301 – auf genau 0. Du fängst an.', '#fff', 1.8);
      lauf = {
        stand: () => ({ ich: rest[0], er: rest[1], dran, wurf, flug: !!flug }),
        werfen, ziel, tick: (dt) => {
          zeit += dt; dt = Math.min(dt, 0.05);
          for (let i = spaeter.length - 1; i >= 0; i--) { const w = spaeter[i]; w.t -= dt; if (w.t <= 0) { spaeter.splice(i, 1); w.f(); if (!lauf) return; } }
          if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; }
          if (pause > 0) pause -= dt;
          // Zielen
          const st = input.state;
          if (halt >= 0) halt += dt;
          if (mensch(dran) && !zieh) { ziel.u = Math.max(-0.24, Math.min(0.24, ziel.u + st.move.x * dt * 0.16)); ziel.v = Math.max(-0.24, Math.min(0.24, ziel.v + st.move.y * dt * 0.16)); }
          const zit = (leicht ? 0.55 : 1) * 0.006 * (mensch(dran) ? ruhe() : 1);
          wackel.u = Math.sin(zeit * 1.7) * zit + Math.sin(zeit * 4.3) * zit * 0.4; wackel.v = Math.cos(zeit * 1.3) * zit + Math.sin(zeit * 3.7) * zit * 0.4;
          kreuz.visible = mensch(dran) && !flug && !ende;
          kreuz.material.color.set(halt < 0 ? '#ffffff' : ruhe() <= 0.4 ? '#7CFC9A' : ruhe() > 1.05 ? '#ff6b6b' : '#ffd166');
          aufScheibe(ziel.u + wackel.u, ziel.v + wackel.v, kreuz.position); kreuz.position.z += 0.01;
          // Gegner wirft
          if (dran === 1 && !zuZweit && !flug && pause <= 0 && !ende) {
            if (!kiPlan) kiPlan = { t: 0.9 + Math.random() * 0.5, z: kiZiel() };
            kiPlan.t -= dt;
            if (kiPlan.t <= 0) { const sigma = 0.026 / Math.max(0.6, staerke) * (leicht ? 1.4 : 1); const n = () => (Math.random() + Math.random() + Math.random() - 1.5) * sigma * 1.4; wurfStart({ u: kiPlan.z.u + n(), v: kiPlan.z.v + n() }); kiPlan = null; }
          }
          // Flug
          if (flug) {
            flug.t += dt; const u = Math.min(1, flug.t / flug.T);
            flug.p.position.lerpVectors(flug.start, flug.ende, u); flug.p.position.y += Math.sin(u * Math.PI) * 0.12;
            if (u >= 1) { flug.p.position.copy(flug.ende); flug.p.position.z += 0.06; const t = flug.treffer; flug = null; gelandet(t); }
          }
          // Kamera: hinter der Linie, leicht zum Ziel geneigt
          camera.lookAt(DARTS.x + ziel.u * 0.35, DARTS.y + ziel.v * 0.35 - 0.02, DARTS.z);
        },
      };
    });
  }
  return { spiel, tick: (dt) => { if (lauf) lauf.tick(dt); }, aktiv: () => !!lauf, get lauf() { return lauf; } };
}
