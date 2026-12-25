// Annexe Junglinster – Volleyball 4 gegen 4 in der Hall des sports (Auftrag 10.12.2026: „alle Spiele auf ein absolut
// neues Niveau … Volleyball auch … Koop-Modus“). Vorbild: aktuelle Volleyballspiele auf Konsole und PC, eigene Umsetzung.
//
// Was das Spiel ausmacht:
// • Echter Ablauf mit drei Berührungen: Annahme (Baggern) → Zuspiel (Pritschen) → Angriff (Schmettern oder Legen).
//   Du steuerst immer die Person, die als Nächstes an den Ball muss (wie in den großen Spielen).
// • Timing statt Glück: Ein weißer Ring zieht sich auf den gelben Treffpunkt zusammen. Drücken, wenn sie sich treffen.
//   Perfekt / Gut / Geht so / Daneben entscheidet, wie genau der Ball kommt. Beim Angriff ist der Druck der Absprung.
// • Die Annahme bestimmt das Zuspiel, das Zuspiel den Angriff: Eine schlechte Annahme gibt ein schlechtes Zuspiel.
// • Zuspiel mit Richtung: links = Außenangriff, rechts = Diagonalangriff, zurück = Angriff aus dem Hinterfeld.
//   „Legen“ statt Pritschen = Zuspieler legt den zweiten Ball überraschend rüber.
// • Angriff zielen: Richtung beim Absprung = wohin der Schmetterball geht (Linie, Diagonale, kurz, tief). „Legen“ = Lob
//   über den Block. Zu spät abgesprungen = tiefer Treffpunkt, Netzgefahr.
// • Block: Greift die Gegenseite an, steuerst du die Person am Netz. Unter den Angreifer stellen und im richtigen Moment
//   springen. Guter Block = Punkt, berührt = Ball wird langsamer und spielbar, daneben = Abwehr muss ran.
// • Aufschlag: Halten = Kraft, im grünen Bereich loslassen = Sprungaufschlag. Zu wenig = Netz, zu viel = Aus.
//   „Sicher“ = Flatteraufschlag, kommt fast immer rein, ist aber leicht anzunehmen. Richtung = wohin.
// • Ball ins Aus geht: einfach nicht annehmen – das gibt den Punkt.
// • Rhythmus: Perfekte Aktionen und Punkte füllen die Leiste. Voll = nächster Angriff ist ein Power-Schmetterball.
// • Zählweise: jeder Ballwechsel zählt (Rally-Point), Satz bis 15 mit zwei Punkten Vorsprung.
// • Allein gegen Rot, zu zweit gegeneinander (Blau gegen Rot) oder zu zweit zusammen (Gelb: Aufschlag, Annahme, Abwehr –
//   Grün: Zuspiel, Angriff, Block). Am selben Gerät: jede Seite mit eigenem Joystick und eigenen Knöpfen.
// • Wiederholung in Zeitlupe nach besonderen Punkten (Ass, Block, Power-Angriff, langer Ballwechsel), Kommentarzeile,
//   Statistik am Ende.
// Tasten allein: WASD laufen/zielen · E oder Leertaste = Spielen (Baggern, Pritschen, Springen, Block, Aufschlag halten) ·
// Q = Legen / sicherer Aufschlag. Zu zweit: Blau WASD · E · Q — Rot Pfeile · Enter · Shift rechts.
import * as THREE from 'three';
import { wucht } from './wucht.js';
import { raumMaterial, belagBild } from './oberflaeche.js';
import { createPartikel } from './rennfx.js';

const G = 9.81, R = 0.105, BODEN = 0.1, NX = 46, MZ = -18, HL = 9, HB = 4.5;
const NETZ_Y = BODEN + 2.24, NETZ_B = 5.2, DECKE = 7.0;
const WAND = { x0: 34.3, x1: 57.7, z0: -29.7, z1: -6.3 };
const SPRUNG_V = Math.sqrt(2 * G * 0.62), SPRUNG_T = SPRUNG_V / G;   // Angriffssprung: Scheitel nach ~0,36 s
const BLOCK_V = Math.sqrt(2 * G * 0.5), BLOCK_T = BLOCK_V / G;
const HK = { annahme: BODEN + 1.0, abwehr: BODEN + 0.95, frei: BODEN + 1.0, zuspiel: BODEN + 2.0, angriff: BODEN + 2.75 };
const ROLLEN = ['Z', 'A', 'HL', 'HR'];            // Zuspiel (vorn rechts), Außen (vorn links), hinten links, hinten rechts
const TEAMNAME = ['Blau', 'Rot'];
const REPLAY = 3.4, ZEITLUPE = 0.42, GRUEN0 = 0.55, GRUEN1 = 0.8;
// Zuspiel-Ziele im Teamrahmen (u = Abstand vom Netz ins eigene Feld, w = seitlich, + = rechts aus Sicht des Teams)
const OPTIONEN = { links: { rolle: 'A', u: 0.9, w: -3.3, h: 4.5 }, rechts: { rolle: 'HR', u: 0.9, w: 3.3, h: 4.4 }, hinten: { rolle: 'HL', u: 3.4, w: -0.4, h: 4.1 } };
const OPT_NAME = { links: 'Außen links', rechts: 'Diagonal rechts', hinten: 'Hinterfeld' };
const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
// Teamrahmen: Team 0 steht im Westen (x < 46) und schaut nach Osten, Team 1 umgekehrt
const welt = (t, u, w) => (t === 0 ? { x: NX - u, z: MZ + w } : { x: NX + u, z: MZ - w });
const lokal = (t, p) => (t === 0 ? { u: NX - p.x, w: p.z - MZ } : { u: p.x - NX, w: MZ - p.z });
const achsen = (t) => (t === 0 ? { u: [-1, 0], w: [0, 1] } : { u: [1, 0], w: [0, -1] });
const imFeld = (p, tol = R) => Math.abs(p.z - MZ) <= HB + tol && Math.abs(p.x - NX) <= HL + tol;
const seiteVon = (p) => (p.x < NX ? 0 : 1);
const vorhersage = (p, v, h) => { const a = v.y * v.y + 2 * G * (p.y - h); if (a < 0) return null; const t = (v.y + Math.sqrt(a)) / G; if (t <= 0) return null; return { t, x: p.x + v.x * t, y: h, z: p.z + v.z * t }; };
const netzCheck = (p, v) => {
  if (Math.abs(v.x) < 1e-4) return null; const tn = (NX - p.x) / v.x; if (tn <= 0) return null;
  const yn = p.y + v.y * tn - G * tn * tn / 2, zn = p.z + v.z * tn;
  if (yn < BODEN + R) return null;   // landet vorher
  return { tn, yn, zn, frei: yn > NETZ_Y + R, sicher: yn > NETZ_Y + R + 0.12, antenne: Math.abs(zn - MZ) > HB };
};
const bogen = (p, ziel, H) => {   // Bogenball mit Scheitelhöhe H
  H = Math.max(H, p.y + 0.08, ziel.y + 0.08);
  const vy = Math.sqrt(2 * G * (H - p.y)), t = vy / G + Math.sqrt(2 * (H - ziel.y) / G);
  return new THREE.Vector3((ziel.x - p.x) / t, vy, (ziel.z - p.z) / t);
};
const direkt = (p, ziel, vh) => {   // gerader Schlag mit waagrechtem Tempo vh
  const dx = ziel.x - p.x, dz = ziel.z - p.z, d = Math.hypot(dx, dz) || 0.01, t = d / vh;
  return new THREE.Vector3(dx / t, (ziel.y - p.y + G * t * t / 2) / t, dz / t);
};

function ballTextur() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#f7f5ee'; g.fillRect(0, 0, 256, 128);
  const band = (y, farbe) => { g.fillStyle = farbe; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x / 256 * Math.PI * 4) * 9); for (let x = 256; x >= 0; x -= 8) g.lineTo(x, y + 26 + Math.sin(x / 256 * Math.PI * 4) * 9); g.closePath(); g.fill(); };
  band(12, '#ffcf2e'); band(70, '#2a62b8');
  g.strokeStyle = 'rgba(40,40,60,.35)'; g.lineWidth = 2; for (let x = 0; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 20, 128); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createVolley4({ scene, camera, steuerung, input, root, audio, holeFigur, vib = () => {} }) {
  const h = audio && audio.helpers;
  if (h) {
    audio.register('v4_bagger', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 150, t, 0.002, 0.09, 0.13, bus); h.burst(t, 0.05, 'lowpass', 900, 1, 0.08, bus); });
    audio.register('v4_pritsch', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 260, t, 0.002, 0.06, 0.07, bus); h.burst(t, 0.04, 'bandpass', 1400, 1, 0.05, bus); });
    audio.register('v4_schmetter', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.09, 'highpass', 1200, 0.8, 0.16, bus); h.tone('sine', 120, t, 0.002, 0.12, 0.16, bus); });
    audio.register('v4_block', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.12, 'lowpass', 700, 1, 0.14, bus); h.tone('square', 90, t, 0.002, 0.1, 0.05, bus); });
    audio.register('v4_boden', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 95, t, 0.002, 0.12, 0.12, bus); h.burst(t, 0.06, 'lowpass', 500, 1, 0.08, bus); });
    audio.register('v4_netz', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.25, 'bandpass', 420, 0.6, 0.1, bus); });
    audio.register('v4_pfiff', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 2600, t, 0.005, 0.38, 0.05, bus); h.tone('sine', 2780, t + 0.06, 0.005, 0.28, 0.04, bus); });
    audio.register('v4_jubel', (ctx, bus) => { const t = ctx.currentTime; for (let i = 0; i < 4; i++) h.burst(t + i * 0.12, 0.5, 'bandpass', 800 + i * 170, 0.6, 0.05, bus); });
    audio.register('v4_power', (ctx, bus) => { const t = ctx.currentTime; h.tone('sawtooth', 220, t, 0.01, 0.35, 0.05, bus); h.tone('sawtooth', 330, t + 0.08, 0.01, 0.35, 0.05, bus); h.tone('sawtooth', 440, t + 0.16, 0.01, 0.4, 0.05, bus); });
  }
  const ton = (n) => { try { audio && audio.play(n); } catch (e) { /* kein Ton */ } };

  // ---------- Feld, Netz, Ball (nur während des Spiels in der Szene) ----------
  const feld = new THREE.Group(); feld.name = 'volley4feld';
  const flach = (w, l, farbe, x, z, y, o = 1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), new THREE.MeshLambertMaterial({ color: farbe, transparent: o < 1, opacity: o, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; feld.add(m); return m;
  };
  // Spielbelag wie in einer echten Halle: seidenmatt, die Deckenleuchten spiegeln sich leicht
  const belag = (m) => { m.material = raumMaterial({ map: belagBild(), color: m.material.color, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { raum: { x0: 34.2, x1: 57.8, z0: -29.8, z1: -6.2, decke: 7.1 }, lampen: { x: 36, z: -27, sx: 4, sz: 3, nx: 6, nz: 7, hx: 0.9, hz: 0.22 }, glanz: 0.7, rau: 2.6 }); m.material.transparent = true; m.renderOrder = 1; };
  belag(flach(22.4, 13.2, '#2f6fb0', NX, MZ, BODEN + 0.004)); belag(flach(18, 9, '#cf7a40', NX, MZ, BODEN + 0.006));
  const linie = (x0, x1, z0, z1) => { const m = flach(Math.max(0.05, x1 - x0), Math.max(0.05, z1 - z0), '#ffffff', (x0 + x1) / 2, (z0 + z1) / 2, BODEN + 0.008); m.material.polygonOffsetFactor = -3; };
  linie(NX - HL, NX + HL, MZ - HB - 0.025, MZ - HB + 0.025); linie(NX - HL, NX + HL, MZ + HB - 0.025, MZ + HB + 0.025);
  for (const x of [NX - HL, NX + HL, NX, NX - 3, NX + 3]) linie(x - 0.025, x + 0.025, MZ - HB, MZ + HB);
  { // Netz: Pfosten mit Polster, Netzband, Maschen, Antennen
    const metall = new THREE.MeshLambertMaterial({ color: '#c9d1da' }), polster = new THREE.MeshLambertMaterial({ color: '#1f3f78' });
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, NETZ_Y + 0.2, 10), metall); p.position.set(NX, (NETZ_Y + 0.2) / 2, MZ + s * NETZ_B); feld.add(p);
      const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.9, 12), polster); pp.position.set(NX, BODEN + 0.95, MZ + s * NETZ_B); feld.add(pp);
      const c = document.createElement('canvas'); c.width = 8; c.height = 64; const g = c.getContext('2d'); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#d42a2a'; g.fillRect(0, i * 8, 8, 8); }
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.8, 6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); a.position.set(NX, NETZ_Y - 0.1, MZ + s * HB); feld.add(a);
    }
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const g = cv.getContext('2d');
    g.strokeStyle = 'rgba(25,25,30,0.9)'; g.lineWidth = 2;
    for (let x = 0; x <= 512; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); }
    for (let y = 0; y <= 64; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    g.fillStyle = '#f7f5ee'; g.fillRect(0, 0, 512, 6); g.fillRect(0, 59, 512, 5);
    const tex = new THREE.CanvasTexture(cv);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(NETZ_B * 2, 1.0), new THREE.MeshLambertMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.y = Math.PI / 2; m.position.set(NX, NETZ_Y - 0.5, MZ); m.name = 'v4netz'; m.renderOrder = 6; feld.add(m);
  }
  const netzMesh = feld.getObjectByName('v4netz');
  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 14), new THREE.MeshLambertMaterial({ map: ballTextur(), emissive: '#000000' }));
  ballMesh.castShadow = true;
  const ballSchatten = new THREE.Mesh(new THREE.CircleGeometry(0.17, 18), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.32, depthWrite: false }));
  ballSchatten.rotation.x = -Math.PI / 2; ballSchatten.renderOrder = 2;
  const SCHWEIF = 10, schweif = [];
  for (let i = 0; i < SCHWEIF; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(R * (1 - i / SCHWEIF * 0.7), 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25 * (1 - i / SCHWEIF), depthWrite: false })); schweif.push(s); }
  const markeMat = (farbe, o = 0.9) => new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const ring = (farbe, r0, r1, o) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40), markeMat(farbe, o)); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; return m; };
  const pfeil = (farbe, r = 0.16, l = 0.34) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, l, 12), markeMat(farbe, 0.95)); m.rotation.x = Math.PI; m.renderOrder = 3; return m; };
  // je Steuernder/m: Treffpunkt (gelb), Timing-Ring (weiß, zieht sich zusammen), Zielmarke, Steuerpfeil
  const MK = [0, 1].map(() => ({ treff: ring('#ffd166', 0.42, 0.56, 0.95), timing: ring('#ffffff', 0.94, 1.0, 0.9), ziel: ring('#ff5a5a', 0.3, 0.46, 0.95), zielX: ring('#ff5a5a', 0.0, 0.1, 0.95), pfeil: pfeil('#ffd166') }));
  const setzPfeile = [0, 1, 2].map(() => pfeil('#ffffff', 0.13, 0.28));
  const alleMarken = [...MK.flatMap((m) => [m.treff, m.timing, m.ziel, m.zielX, m.pfeil]), ...setzPfeile];

  let lauf = null;
  // team: bis zu drei Mitspielende [{ id, name, koennen }], gegner: vier [{ id, name, koennen }]
  function spiel({ team: mitspieler = [], gegner = [], ichName = 'Du', modus = 'allein', bis = 15, staerke = 1, leicht = false } = {}) {
    if (lauf) return Promise.resolve(null);
    const zwei = modus === 'gegeneinander' || modus === 'zusammen';
    return new Promise(async (fertig) => {
      const p0 = steuerung.pos.clone(), yaw0 = steuerung.yaw;
      // ---------- Figuren ----------
      const S = [];
      const neu = (fig, t, i, name, k, eigen = false) => ({ fig, team: t, i, rolle: ROLLEN[i], name, k, eigen, p: new THREE.Vector3(), v: new THREE.Vector3(), yaw: 0, y: 0, vy: 0,
        pose: null, poseT: 0, dive: null, anim: '', blockQ: 0, blockJump: null, marke: null, anlauf: null });
      const blauNamen = ['Lou', 'Mila', 'Jo'], rotNamen = ['Luca', 'Sara', 'Tom', 'Nina'];
      for (let i = 0; i < 4; i++) {
        if (i === 1) { S.push(neu(steuerung.figur, 0, 1, ichName, 1, true)); continue; }   // du spielst Außen (vorn links)
        const m = mitspieler[i === 0 ? 0 : i - 1] || { id: 'blau' + i, name: blauNamen[i === 0 ? 0 : i - 1] };
        S.push(neu(await holeFigur(m, 0, i), 0, i, m.name, Math.min(1.2, m.koennen || 1)));
      }
      for (let i = 0; i < 4; i++) {
        const m = gegner[i] || { id: 'rot' + i, name: rotNamen[i] };
        const k = modus === 'gegeneinander' ? 1 : (m.koennen || 1) * staerke * (leicht ? 0.8 : 1);
        S.push(neu(await holeFigur(m, 1, i), 1, i, m.name, k));
      }
      for (const x of S) {
        if (!x.eigen && x.fig) { scene.add(x.fig.group); x.fig.group.visible = true; }
        x.marke = ring(x.team === 0 ? '#4fa3ff' : '#ff6b6b', 0.32, 0.4, 0.8); scene.add(x.marke);
      }
      const eigen = S.find((x) => x.eigen);
      const team = (t) => S.filter((x) => x.team === t);
      const rolle = (t, r) => S.find((x) => x.team === t && x.rolle === r);
      const vorn = (x) => x.rolle === 'Z' || x.rolle === 'A';
      // Steuernde: allein eine; gegeneinander je Team eine; zusammen zwei im blauen Team mit verteilten Aufgaben
      const C = [{ k: 0, team: 0, ich: eigen }];
      if (modus === 'gegeneinander') C.push({ k: 1, team: 1, ich: rolle(1, 'A') });
      if (modus === 'zusammen') C.push({ k: 1, team: 0, ich: rolle(0, 'Z') });
      for (const c of C) Object.assign(c, { halt: null, joy: { x: 0, y: 0, an: false }, cursor: { u: 6, w: 0 }, zuFrueh: 0 });
      const FARBEN = modus === 'gegeneinander' ? ['#5ab0ff', '#ff6b6b'] : modus === 'zusammen' ? ['#ffd166', '#7CFC9A'] : ['#ffd166'];
      C.forEach((c, k) => { MK[k].pfeil.material.color.set(FARBEN[k]); });
      const steuer = (x) => C.find((c) => c.ich === x) || null;
      const teamMensch = (t) => C.some((c) => c.team === t);
      // Wer übernimmt welche Aufgabe? zusammen: Gelb Aufschlag/Annahme/Abwehr, Grün Zuspiel/Angriff/Block
      const zustaendig = (t, art) => {
        const cs = C.filter((c) => c.team === t); if (!cs.length) return null;
        if (cs.length === 1) return cs[0];
        return art === 'zuspiel' || art === 'angriff' || art === 'block' ? cs[1] : cs[0];
      };
      const versteckt = [];
      scene.traverse((o) => { if ((o.name === 'volleynetz' || o.name === 'volleyball' || o.name === 'volleyring' || o.name === 'hallenkram') && o.visible) { o.visible = false; versteckt.push(o); } });
      scene.add(feld, ballMesh, ballSchatten, ...schweif, ...alleMarken);
      for (const m of alleMarken) m.visible = false;
      steuerung.frei = false; steuerung.kameraAus = true; steuerung.fremd = true;
      const fov0 = camera.fov;
      if (modus === 'gegeneinander') { camera.fov = Math.max(fov0, 68); camera.updateProjectionMatrix(); }

      // ---------- Zustand ----------
      const stand = [0, 0], serverIdx = [1, 0], rhythmus = [0, 0], power = [false, false];
      let aufschlagTeam = 0, zustand = 'aufschlag', zeit = 0, msgT = 0, komT = 0, ende = false, aufT = 0, wurf = null;
      let plan = null, blockPlan = null, server = null, rally = 0, rallyNetz = 0, laengster = 0, gelassen = -1;
      const ball = { p: new THREE.Vector3(NX, 1, MZ), v: new THREE.Vector3(), fliegt: false, team: -1, n: 0, wer: null, art: '', q: 1, haerte: 0, power: false,
        netz: false, antenne: false, decke: false, gelandet: false, angreifer: null, tTouch: 0, blockVon: null };
      const st = [0, 1].map(() => ({ angriffe: 0, angriffPunkte: 0, blocks: 0, asse: 0, fehler: 0, annahmen: 0, annahmenGut: 0, aufschlaege: 0, perfekt: 0 }));
      const ich = { angriffPunkte: 0, blocks: 0, asse: 0, perfekt: 0 };

      // ---------- Anzeige ----------
      const hud = document.createElement('div'); hud.className = 'sb f5 vb' + (zwei ? ' f5-zwei' : '');
      const n0 = modus === 'allein' || modus === 'zusammen' ? 'Annexe Blau' : 'Blau', n1 = modus === 'gegeneinander' ? 'Rot' : 'Annexe Rot';
      const seite = (k) => '<div class="f5-seite s' + k + '"><div class="f5-joy hud-interactive" data-joy="' + k + '"><span></span></div>' +
        '<div class="f5-kn vb-kn"><button type="button" class="sb-k gross" data-c="' + k + '" data-a="a">Spielen</button><button type="button" class="sb-k vb-b" data-c="' + k + '" data-a="b">Legen</button></div></div>';
      hud.innerHTML = '<div class="sb-tafel"><div class="sb-t wir"><b>' + n0 + '</b><span data-t="wir">0</span></div><div class="sb-mitte"><i data-t="satz">Satz bis ' + bis + '</i><small data-t="auf">Aufschlag</small></div><div class="sb-t die"><span data-t="die">0</span><b>' + n1 + '</b></div></div>' +
        '<div class="vb-rh"><i class="t0"><u data-t="rh0"></u></i><b>RHYTHMUS</b><i class="t1"><u data-t="rh1"></u></i></div>' +
        '<div class="f5-kom" data-t="kom"></div><div class="sb-msg" data-t="msg"></div>' +
        '<div class="vb-urteil" data-t="urteil0"></div><div class="vb-urteil" data-t="urteil1"></div>' +
        '<div class="sb-meter f5-kraft vb-kraft" data-t="meter0" hidden><i class="gruen"></i><i class="fill"></i></div><div class="sb-meter f5-kraft vb-kraft" data-t="meter1" hidden><i class="gruen"></i><i class="fill"></i></div>' +
        '<div class="sb-tipp"><span class="pc" data-t="tipp-pc"></span><span class="touch" data-t="tipp-touch"></span></div>' +
        (zwei ? seite(0) + seite(1)
          : '<div class="sb-knoepfe"><button type="button" class="sb-k gross hud-interactive" data-c="0" data-a="a">Spielen</button><button type="button" class="sb-k hud-interactive vb-b" data-c="0" data-a="b">Legen</button></div>') +
        '<div class="f5-replay" data-t="replay" hidden><b>WIEDERHOLUNG</b><button type="button" class="hud-interactive" data-k="skip">Weiter ▸</button></div>' +
        '<div class="b5-ende" data-t="ende" hidden></div>' +
        '<button type="button" class="sb-weg hud-interactive" data-k="weg">Aufhören</button>';
      root.appendChild(hud); root.classList.add('sb-modus');
      const $ = (n) => hud.querySelector('[data-t="' + n + '"]'), K = (n) => hud.querySelector('[data-k="' + n + '"]');
      const BT = (k, a) => hud.querySelector('[data-c="' + k + '"][data-a="' + a + '"]');
      if (zwei) { const s = hud.querySelectorAll('.f5-joy'); s[0].style.setProperty('--f', FARBEN[0]); s[1].style.setProperty('--f', FARBEN[1]); }
      if (modus !== 'gegeneinander') hud.querySelector('.vb-rh .t1').hidden = true;
      const msg = (t, farbe = '#fff', sek = 1.6) => { const m = $('msg'); m.textContent = t; m.classList.toggle('rn-tipp', t.length > 34); m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); msgT = sek; };
      const kom = (t) => { const m = $('kom'); m.textContent = t; m.classList.add('an'); komT = 3.2; };
      const tafel = () => { $('wir').textContent = stand[0]; $('die').textContent = stand[1]; $('auf').textContent = '🏐 ' + (aufschlagTeam === 0 ? n0 : n1); };
      const rhAnzeige = () => { for (const t of [0, 1]) { const u = $('rh' + t); u.style.width = (power[t] ? 100 : rhythmus[t]) + '%'; u.classList.toggle('voll', power[t]); } };
      const farbeTeam = (t) => (t === 0 ? '#7CFC9A' : '#ffb4a2');
      const _pr = new THREE.Vector3();
      const amBildschirm = (pos, el, dx = 0, dy = 0, hoehe = 2.2) => {
        _pr.set(pos.x, hoehe, pos.z).project(camera);
        const w = hud.clientWidth || window.innerWidth, hh = hud.clientHeight || window.innerHeight;
        el.style.left = Math.round((_pr.x + 1) / 2 * w + dx) + 'px'; el.style.top = Math.round((1 - _pr.y) / 2 * hh + dy) + 'px';
      };
      const urteilT = [0, 0], urteilPos = [null, null];
      const urteil = (k, text, farbe, x) => { const el = $('urteil' + k); el.textContent = text; el.style.color = farbe; el.classList.remove('neu'); void el.offsetWidth; el.classList.add('neu'); urteilT[k] = 1.0; urteilPos[k] = x; };
      const rhythmusDazu = (t, n) => {
        if (power[t]) return;
        rhythmus[t] = klemm(rhythmus[t] + n, 0, 100);
        if (rhythmus[t] >= 100) { rhythmus[t] = 0; power[t] = true; ton('v4_power'); vib(25); msg(teamMensch(t) && modus !== 'gegeneinander' ? '🔥 Power-Angriff bereit!' : TEAMNAME[t] + ': Power-Angriff bereit 🔥', t === 0 ? '#ffb347' : '#ffb4a2', 1.6); }
        rhAnzeige();
      };

      // ---------- Eingabe-Richtung (kamerabezogen) ----------
      const camZiel = new THREE.Vector3(NX, 0, MZ);
      const richtung = (mx, my) => {
        if (Math.hypot(mx, my) < 0.2) return null;
        const fx = camZiel.x - camera.position.x, fz = camZiel.z - camera.position.z, l = Math.hypot(fx, fz) || 1, vx = fx / l, vz = fz / l, rx = -vz, rz = vx;
        const dx = vx * my + rx * mx, dz = vz * my + rz * mx, ll = Math.hypot(dx, dz) || 1;
        return { x: dx / ll, z: dz / ll, s: Math.min(1, Math.hypot(mx, my)) };
      };
      const gehalten = new Set();
      const TASTEN = zwei
        ? [{ a: ['KeyE', 'Space'], b: ['KeyQ', 'KeyF'], l: ['KeyA'], r: ['KeyD'], o: ['KeyW'], u: ['KeyS'] },
          { a: ['Enter', 'NumpadEnter', 'KeyL'], b: ['ShiftRight', 'KeyK'], l: ['ArrowLeft'], r: ['ArrowRight'], o: ['ArrowUp'], u: ['ArrowDown'] }]
        : [{ a: ['KeyE', 'Space', 'Enter'], b: ['KeyQ', 'KeyF', 'ShiftLeft', 'ShiftRight'] }];
      const bewegung = (c) => {
        if (!zwei) return input.state.move;
        if (c.joy.an) return c.joy;
        const T = TASTEN[c.k], hat = (l) => l.some((k) => gehalten.has(k));
        let x = (hat(T.r) ? 1 : 0) - (hat(T.l) ? 1 : 0), y = (hat(T.o) ? 1 : 0) - (hat(T.u) ? 1 : 0); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
        return { x, y };
      };
      const richtungVon = (c) => { const m = bewegung(c); return m ? richtung(m.x, m.y) : null; };
      const imRahmen = (t, r) => { const A = achsen(t); return { u: r.x * A.u[0] + r.z * A.u[1], w: r.x * A.w[0] + r.z * A.w[1] }; };

      // ---------- Ballberührung ----------
      const POSE = { annahme: 'bagger', abwehr: 'bagger', frei: 'bagger', zuspiel: 'pritsch', angriff: 'schmetter', leger: 'pritsch', dump: 'pritsch', aufschlag: 'aufschlag', block: 'block' };
      const beruehrt = (x, art, v, q, opts = {}) => {
        if (opts.block) { ball.n = 0; } else if (ball.team === x.team) ball.n++; else ball.n = 1;
        if (ball.team !== -1 && ball.team !== x.team) rallyNetz++;
        ball.zuvor = ball.wer ? { art: ball.art, team: ball.team, wer: ball.wer, power: ball.power } : null;
        ball.team = x.team; ball.wer = x; ball.art = art; ball.q = q; ball.v.copy(v); ball.fliegt = true; ball.gelandet = false;
        ball.netz = false; ball.antenne = false; ball.decke = false; ball.tTouch = zeit; ball.blockVon = opts.block ? x : null;
        if (art !== 'angriff') ball.power = false;
        ball.haerte = Math.hypot(v.x, v.z);
        rally++; laengster = Math.max(laengster, rally);
        x.pose = POSE[art] || 'bagger'; x.poseT = art === 'angriff' ? 0.45 : 0.4;
        ton(art === 'angriff' ? 'v4_schmetter' : art === 'block' ? 'v4_block' : art === 'zuspiel' || art === 'leger' || art === 'dump' ? 'v4_pritsch' : 'v4_bagger');
        if (q >= 0.95 && art !== 'block') { st[x.team].perfekt++; if (x.eigen || steuer(x)) ich.perfekt++; rhythmusDazu(x.team, steuer(x) ? 9 : 4); }
        if (art === 'angriff') wucht.treffer(ball.p, ball.power ? 1 : q >= 0.95 ? 0.75 : 0.5, { farbe: ball.power ? '#ffb347' : farbeTeam(x.team), n: 16 }); else if (art === 'block') wucht.treffer(ball.p, 0.7, { farbe: '#cfe8ff' }); else if (q >= 0.95) wucht.treffer(ball.p, 0.3, { farbe: '#7CFC9A', n: 8 });
        gelassen = -1;
        planen();
      };
      const kiQ = (x, art) => {
        let sig = { annahme: 0.32, abwehr: 0.42, frei: 0.28, zuspiel: 0.22, angriff: 0.3 }[art] || 0.35;
        if (art === 'annahme') sig += Math.max(0, ball.haerte - 11) * 0.06;
        if (art === 'abwehr') sig += Math.max(0, ball.haerte - 10) * 0.085 + (ball.power ? 0.45 : 0) + (ball.art === 'leger' || ball.art === 'dump' ? 0.25 : 0);
        if (art === 'zuspiel' || art === 'angriff') sig += (1 - ball.q) * 0.45;
        sig /= x.k || 1;
        return klemm(1 - Math.abs(gauss()) * sig, 0, 1);
      };
      // Zeitfenster für Menschen (Sekunden): perfekt, gut, geht so
      const fenster = (pl) => {
        let f = leicht ? 1.3 : 1;
        if (pl.art === 'annahme') f *= 1 - Math.min(0.3, Math.max(0, ball.haerte - 12) * 0.035);
        if (pl.art === 'abwehr') f *= (1 - Math.min(0.35, Math.max(0, ball.haerte - 12) * 0.03)) * (ball.power ? 0.8 : 1);
        if (pl.art === 'zuspiel' || pl.art === 'angriff') f *= 0.82 + 0.18 * ball.q;
        return { p: 0.08 * f, g: 0.18 * f, o: 0.3 * f, ps: 0.05 * f, gs: 0.1 * f, os: 0.16 * f };
      };
      const zielZufall = (z, streu) => { const a = Math.random() * Math.PI * 2, r = Math.abs(gauss()) * streu * 0.7; return { x: z.x + Math.cos(a) * r, y: z.y, z: z.z + Math.sin(a) * r }; };
      const amBoden = (p) => ({ x: p.x, y: BODEN + R, z: p.z });
      // 1. Berührung: Baggern zur Zuspielposition
      const baggern = (x, q, art) => {
        const t = x.team; let ziel, H;
        const istZ = x.rolle === 'Z';
        const z0 = istZ ? welt(t, 1.5, -0.6) : welt(t, 1.0, 0.7);
        if (q < 0.22) {   // verbaggert
          const r = Math.random();
          if (r < 0.4) { const s = Math.random() < 0.5 ? -1 : 1; ziel = amBoden(welt(t, 3 + Math.random() * 5, s * (6 + Math.random() * 2))); H = BODEN + 2.4 + Math.random(); }
          else if (r < 0.7) { ziel = amBoden(welt(1 - t, 1.5 + Math.random() * 5, (Math.random() - 0.5) * 7)); H = NETZ_Y + 1.5 + Math.random(); }
          else { const l = lokal(t, x.p); ziel = { ...welt(t, Math.max(1, l.u - 1 - Math.random() * 2), l.w + (Math.random() - 0.5) * 3), y: HK.zuspiel }; H = BODEN + 2.6 + Math.random() * 0.8; }
          if (steuer(x)) msg('Verbaggert!', '#ffd166', 0.8);
        } else {
          ziel = zielZufall({ ...z0, y: HK.zuspiel }, (1 - q) * 2.6 + (art === 'abwehr' ? 0.5 : 0));
          const lz = lokal(t, ziel); if (lz.u < 0.35) { const k = welt(t, 0.35, lz.w); ziel.x = k.x; ziel.z = k.z; }   // nicht übers Netz
          H = BODEN + (q > 0.9 ? 4.3 : 3.4 + q * 0.8);
        }
        st[t].annahmen++; if (q >= 0.7) st[t].annahmenGut++;
        beruehrt(x, art, bogen(ball.p, ziel, H), q);
        if (art === 'abwehr' && q >= 0.7 && ball.haerte > 0) kom(x.name + ' holt den Ball raus');
      };
      // 3. Berührung ohne Angriff: Ball rüberspielen
      const freiBall = (x, q) => {
        const o = 1 - x.team;
        let ziel = amBoden(welt(o, 4 + Math.random() * 4, (Math.random() - 0.5) * 6)), H = NETZ_Y + 1.6 + Math.random() * 0.8;
        if (q < 0.2) { ziel = Math.random() < 0.5 ? amBoden(welt(o, 10 + Math.random() * 2, (Math.random() - 0.5) * 8)) : { ...welt(x.team, 0.1, (Math.random() - 0.5) * 6), y: NETZ_Y - 0.7 }; H = BODEN + 3; }
        beruehrt(x, 'frei', bogen(ball.p, ziel, H), q);
      };
      // 2. Berührung: Zuspiel
      const optionenFuer = (x) => {
        const out = []; const t = x.team;
        for (const key of ['links', 'rechts', 'hinten']) {
          const o = OPTIONEN[key]; let a = rolle(t, o.rolle);
          if (a === x) a = rolle(t, 'Z');
          if (a && a !== x && !out.some((q) => q.a === a)) out.push({ key, a, o });
        }
        return out;
      };
      const kiWahl = (x) => {
        const opts = optionenFuer(x); if (!opts.length) return null;
        let best = null, bw = -9; const geg = 1 - x.team;
        for (const op of opts) {
          const ziel = welt(x.team, op.o.u, op.o.w);
          let w = { links: 0.5, rechts: 0.35, hinten: ball.q > 0.7 ? 0.3 : -0.3 }[op.key] + Math.random() * 0.6;
          const anlauf = d2(op.a.p, ziel); if (anlauf > 5) w -= 0.4;
          for (const y of team(geg)) if (vorn(y)) w -= Math.max(0, 2.2 - Math.abs(y.p.z - ziel.z)) * 0.15;   // weg vom Block
          if (op.a === ball.wer && ball.q < 0.5) w -= 0.3;
          if (w > bw) { bw = w; best = op; }
        }
        return best;
      };
      const wahlVon = (c, x) => {
        const opts = optionenFuer(x); if (!opts.length) return null;
        const r = c ? richtungVon(c) : null; if (!r) return kiWahl(x);
        const l = imRahmen(x.team, r);
        const key = l.u > 0.55 ? 'hinten' : l.w < 0 ? 'links' : 'rechts';
        return opts.find((o) => o.key === key) || opts[0];
      };
      const zuspielen = (x, q, op, tief) => {
        if (!op) { freiBall(x, q); return; }
        const t = x.team; let o = op.o;
        let ziel = { ...welt(t, o.u, o.w), y: HK.angriff }, H = BODEN + o.h;
        if (q < 0.25) {   // schlechtes Zuspiel: zu nah am Netz oder zu flach
          if (Math.random() < 0.5) { const k = welt(t, 0.15, o.w + (Math.random() - 0.5) * 2); ziel.x = k.x; ziel.z = k.z; } else H = BODEN + 3.3;
          ziel = zielZufall(ziel, 1.6);
        } else ziel = zielZufall(ziel, (1 - q) * 1.7 + (tief ? 0.6 : 0));
        ball.angreifer = op.a;
        beruehrt(x, 'zuspiel', bogen(ball.p, ziel, H), q);
        if (steuer(x) && q >= 0.4) urteil(steuer(x).k, OPT_NAME[op.key], '#cfe8ff', op.a);
      };
      const dump = (x, q) => {
        const o = 1 - x.team;
        let ziel = amBoden(welt(o, 1.0 + Math.random() * 2.2, (Math.random() - 0.5) * 6)); const H = NETZ_Y + 0.55 + (1 - q) * 0.5;
        if (q < 0.25) ziel = { ...welt(x.team, 0.1, lokal(x.team, x.p).w), y: NETZ_Y - 0.6 };
        else ziel = zielZufall(ziel, (1 - q) * 1.2);
        beruehrt(x, 'dump', bogen(ball.p, ziel, H), q);
        kom(x.name + ' legt den zweiten Ball rüber');
      };
      // Angriff: Ziel für die KI (weg von Abwehr, Linie oder Diagonale)
      const kiZiel = (x) => {
        const o = 1 - x.team, kand = [[8.2, -3.7], [8.2, 3.7], [7.4, 0], [5.5, -3.9], [5.5, 3.9], [2.6, -3.8], [2.6, 3.8], [4.5, 0.8], [4.5, -0.8]];
        let best = null, bw = -9;
        for (const [u, w] of kand) {
          const p = welt(o, u, w); let m = 9;
          for (const y of team(o)) if (y.y < 0.05) m = Math.min(m, d2(y.p, p));
          const s = m + Math.random() * 1.5 - (u < 3 ? 0.6 : 0);
          if (s > bw) { bw = s; best = p; }
        }
        return amBoden(best);
      };
      const zielAusRichtung = (c, x) => {
        const r = c ? richtungVon(c) : null; if (!r) return null;
        const o = 1 - x.team, l = imRahmen(o, r);
        return amBoden(welt(o, klemm(4.8 + l.u * 3.8, 1.2, 8.6), klemm(l.w * 4.6, -4.2, 4.2)));
      };
      const schmettern = (x, q, zielWunsch) => {
        const t = x.team, pw = power[t];
        let ziel = zielWunsch || kiZiel(x);
        let vh = 11 + q * 7 + (pw ? 4.5 : 0);
        const streu = (1 - q) * 2.0 + (1 - ball.q) * 0.6;
        if (q < 0.2) {   // verschlagen
          if (Math.random() < 0.5) ziel = { ...welt(1 - t, -0.1, lokal(t, x.p).w * -1), y: NETZ_Y - 0.9 };
          else ziel = amBoden(welt(1 - t, 10.5 + Math.random() * 2, (Math.random() - 0.5) * 7));
        } else ziel = zielZufall(ziel, streu);
        let v = direkt(ball.p, ziel, vh), nc = netzCheck(ball.p, v);
        if (q >= 0.2) {   // übers Netz bringen: erst weicher schlagen, sonst tiefer ins Feld
          const o = 1 - t;
          for (let j = 0; j < 5 && nc && !nc.sicher; j++) {
            if (j > 0) { const l = lokal(o, ziel), w = welt(o, Math.min(8.6, l.u + 1.3), l.w); ziel = { x: w.x, y: ziel.y, z: w.z }; vh = 11 + q * 6 + (pw ? 3 : 0); }
            let n = 0; v = direkt(ball.p, ziel, vh); nc = netzCheck(ball.p, v);
            while (nc && !nc.sicher && vh > 7 && n < 14) { vh -= 0.7; v = direkt(ball.p, ziel, vh); nc = netzCheck(ball.p, v); n++; }
          }
        }
        st[t].angriffe++;
        if (pw) { power[t] = false; rhAnzeige(); }
        beruehrt(x, 'angriff', v, q);
        ball.power = pw; ball.haerte = vh;
        kom(pw ? '🔥 ' + x.name + ' mit dem Power-Schmetterball!' : x.name + ' schmettert');
      };
      const legen = (x, q, zielWunsch) => {
        const o = 1 - x.team;
        let ziel = zielWunsch ? amBoden(welt(o, klemm(lokal(o, zielWunsch).u * 0.45, 1.0, 3.6), lokal(o, zielWunsch).w)) : amBoden(welt(o, 1.0 + Math.random() * 2.4, (Math.random() - 0.5) * 7));
        if (q < 0.2) ziel = { ...welt(x.team, 0.05, lokal(x.team, x.p).w), y: NETZ_Y - 0.5 }; else ziel = zielZufall(ziel, (1 - q) * 1.2);
        st[x.team].angriffe++;
        beruehrt(x, 'leger', bogen(ball.p, ziel, Math.max(ball.p.y + 0.35, NETZ_Y + 0.75)), q);
        kom(x.name + ' legt über den Block');
      };

      // ---------- Planung: Wer spielt den Ball als Nächstes, wo, wann? ----------
      const planen = (ohneEigen = false) => {
        plan = null; blockPlan = null;
        for (const y of S) { y.blockJump = null; y.anlauf = null; }
        if (!ball.fliegt || ball.gelandet) return;
        const land = vorhersage(ball.p, ball.v, BODEN + R); if (!land) return;
        // Spielt das eigene Team weiter (Treffpunkt auf der eigenen Seite)? Sonst die Gegenseite.
        const a = ball.team; let T = -1, n = 0;
        if (a >= 0 && ball.n < 3 && !ohneEigen) {
          const eArt = ball.n === 0 ? 'abwehr' : ball.n === 1 ? 'zuspiel' : 'angriff';
          const pkE = vorhersage(ball.p, ball.v, HK[eArt]) || vorhersage(ball.p, ball.v, HK.annahme);
          if (pkE && lokal(a, pkE).u > 0.1) { T = a; n = ball.n; }
        }
        if (T < 0) {
          const nc = netzCheck(ball.p, ball.v);
          if (nc && (!nc.frei || nc.antenne)) return;   // geht ins Netz oder an die Antenne
          T = seiteVon(land); n = T === a ? ball.n : 0; if (T === a && ohneEigen) return;
        }
        if (n >= 3) return;
        let art = n === 0 ? (ball.art === 'aufschlag' ? 'annahme' : 'abwehr') : n === 1 ? 'zuspiel' : 'angriff';
        let pk = vorhersage(ball.p, ball.v, HK[art]), tief = false;
        if (art === 'angriff' && (!pk || pk.t < SPRUNG_T + 0.2 || !ball.angreifer || ball.angreifer === ball.wer || lokal(T, pk).u > 4.5)) { art = 'frei'; pk = vorhersage(ball.p, ball.v, HK.frei); }
        if (art === 'zuspiel' && (!pk || pk.t < 0.35)) { pk = vorhersage(ball.p, ball.v, HK.annahme); tief = true; }
        if (!pk || pk.t < 0.12) return;
        const lp = lokal(T, pk); if (lp.u < -0.2 || lp.u > HL + 3.5 || Math.abs(lp.w) > HB + 3.5) return;   // zu weit draußen
        const aus = !imFeld(land, R);
        let x = null;
        if (art === 'zuspiel') { x = rolle(T, 'Z'); if (x === ball.wer) x = team(T).filter((y) => y !== ball.wer).sort((a, b) => d2(a.p, pk) - d2(b.p, pk))[0]; }
        else if (art === 'angriff') x = ball.angreifer;
        else {
          const zeitBis = (y) => d2(y.p, pk) / 4.8 + (y.rolle === 'Z' && art !== 'frei' ? 0.55 : 0) + (y === ball.wer ? 99 : 0) + (y.y > 0.05 ? 0.4 : 0);
          x = team(T).slice().sort((a, b) => zeitBis(a) - zeitBis(b))[0];
        }
        if (!x) return;
        plan = { x, team: T, art, t: zeit + pk.t, pk: new THREE.Vector3(pk.x, pk.y, pk.z), aus, tief, gedrueckt: null, erledigt: false, lassen: false, c: null, ziel: null, kiSprung: zeit + pk.t - SPRUNG_T + gauss() * 0.035, gesprungen: false };
        const c = zustaendig(T, art);
        if (c) { c.ich = x; plan.c = c; }
        else if (aus && Math.random() < 0.85 + Math.min(0.1, (x.k - 1) * 0.3)) plan.lassen = true;   // die KI lässt Aus-Bälle fallen
        if (art === 'angriff') {
          x.anlauf = plan.pk;
          const d = 1 - T;
          blockPlan = { team: d, t: plan.t, x: pk.x, z: pk.z, angreifer: x, fehl: gauss() * 0.5 / Math.max(0.8, Math.min(1.25, (team(d)[0].k || 1))) };
          const blocker = team(d).filter(vorn).sort((a, b) => Math.abs(a.p.z - pk.z) - Math.abs(b.p.z - pk.z));
          const cb = zustaendig(d, 'block');
          if (cb && blocker[0]) cb.ich = blocker[0];
          blocker.forEach((y, i) => {
            if (steuer(y)) return;
            if (i === 1 && Math.abs(y.p.z - pk.z) > 3.2) return;   // zu weit für den Doppelblock
            const sig = (0.09 / (y.k || 1)) * (leicht && y.team === 1 && modus !== 'gegeneinander' ? 1.5 : 1);
            const fehler = gauss() * sig; y.blockJump = plan.t - BLOCK_T + fehler; y.blockQ = klemm(1 - Math.abs(fehler) / 0.22, 0, 1);
            if (Math.random() < 0.12) y.blockJump = null;   // manchmal kein Block
          });
        }
      };
      const ausfuehren = (pl) => {
        if (pl.erledigt) return; pl.erledigt = true;
        const x = pl.x, art = pl.art, c = pl.c, mensch = !!c;
        if (mensch && !pl.gedrueckt) return;
        let q = mensch ? pl.gedrueckt.q : kiQ(x, art);
        const d = d2(x.p, ball.p);
        const reich = art === 'zuspiel' ? 0.95 : art === 'angriff' ? 1.15 : 1.1;
        if (d > reich) {
          if ((art === 'annahme' || art === 'abwehr' || art === 'frei') && d < 2.4) { q -= 0.2 + (d - reich) * 0.15; hechten(x); }
          else if ((art === 'zuspiel' || art === 'angriff') && d < 1.9) q -= 0.3;
          else { if (mensch) { urteil(c.k, 'Nicht erreicht', '#ffd166', x); } planen(true); return; }
        }
        if (art === 'angriff' && x.y < 0.12) q = Math.min(q, mensch ? 0.3 : q);   // nicht in der Luft
        if (pl.tief) q -= 0.15;
        q = klemm(q, 0, 1);
        if (mensch) {
          const g = pl.gedrueckt, txt = q >= 0.95 ? 'PERFEKT' : q >= 0.7 ? 'Gut' : q >= 0.4 ? (g.label || 'Geht so') : (g.label || 'Daneben');
          urteil(c.k, txt, q >= 0.95 ? '#7CFC9A' : q >= 0.7 ? '#cfe8ff' : q >= 0.4 ? '#ffd166' : '#ff8a7a', x);
          if (q >= 0.95) vib(18);
        }
        if (art === 'annahme' || art === 'abwehr') baggern(x, q, art);
        else if (art === 'frei') freiBall(x, q);
        else if (art === 'zuspiel') {
          const b = mensch ? pl.gedrueckt.b : (Math.random() < 0.06 && ball.q > 0.6 && vorn(x));
          if (b) dump(x, q); else zuspielen(x, q, mensch ? (pl.gedrueckt.wahl || wahlVon(c, x)) : kiWahl(x), pl.tief);
        } else if (art === 'angriff') {
          const b = mensch ? pl.gedrueckt.b : Math.random() < (q < 0.45 ? 0.35 : 0.1);
          const zw = mensch ? (zielAusRichtung(c, x) || pl.ziel) : null;
          if (b) legen(x, q, zw); else schmettern(x, q, zw);
        }
      };
      const hechten = (x) => { const dx = ball.p.x - x.p.x, dz = ball.p.z - x.p.z, l = Math.hypot(dx, dz) || 1; x.dive = { x: dx / l, z: dz / l, t: 0 }; if (x.fig) x.fig.spiele('HitRecieve', { einmal: true }); x.anim = 'dive'; };
      const springen = (x, v0) => { if (x.y > 0.02 || x.vy > 0) return false; x.vy = v0; x.y = 0.001; return true; };

      // ---------- Block (beim Überqueren des Netzes) ----------
      const blockPruefen = (yn, zn, vonX) => {
        if (!(ball.art === 'angriff' || ball.art === 'leger' || ball.art === 'dump' || ball.art === 'frei')) return false;
        const d = 1 - ball.team, B = team(d).filter((y) => y.y > 0.08 && Math.abs(y.p.x - NX) < 1.1 && Math.abs(y.p.z - zn) < 0.58);
        if (!B.length) return false;
        const oben = Math.max(...B.map((y) => BODEN + 2.2 + y.y + 0.18));
        if (yn > oben + R) return false;   // über den Block
        const bq = Math.max(...B.map((y) => y.blockQ || 0)), doppel = B.length > 1;
        const sq = ball.art === 'angriff' ? ball.q : 0.2;
        const blocker = B.sort((a, b) => (b.blockQ || 0) - (a.blockQ || 0))[0];
        const pStuff = klemm(0.05 + bq * 0.3 - sq * 0.15 + (doppel ? 0.06 : 0) - (ball.power ? 0.15 : 0), 0.02, 0.45);
        const r = Math.random(), a = ball.team;
        ball.p.x = NX + (vonX < NX ? -R - 0.02 : R + 0.02);
        if (r < pStuff) {   // Block-Punkt: Ball geht steil zurück
          const ziel = amBoden(welt(a, 0.8 + Math.random() * 2.6, lokal(a, { x: ball.p.x, z: zn }).w + (Math.random() - 0.5) * 2));
          beruehrt(blocker, 'block', direkt(ball.p, ziel, 7 + Math.random() * 3), bq, { block: true });
          ball.team = d; ball.n = 0; ball.blockStuff = true;
          msg('BLOCK!', farbeTeam(d === 0 || modus === 'gegeneinander' ? 0 : 1), 1.0); kom('Block von ' + blocker.name + '!');
          planen();
          return true;
        }
        if (r < pStuff + 0.16) {   // berührt: Ball wird langsam und bleibt spielbar
          const ziel = { ...welt(d, 2.5 + Math.random() * 3.5, (Math.random() - 0.5) * 6), y: HK.abwehr };
          beruehrt(blocker, 'block', bogen(ball.p, ziel, NETZ_Y + 1.1 + Math.random() * 1.2), bq, { block: true });
          ball.blockStuff = false;
          if (steuer(blocker)) urteil(steuer(blocker).k, 'Berührt!', '#cfe8ff', blocker);
          return true;
        }
        if (sq > 0.6 && Math.random() < 0.15) {   // Block-Aus: vom Block ins Aus abgelenkt
          const s = Math.sign(zn - MZ) || 1, ziel = amBoden({ x: NX + (vonX < NX ? 1 : -1) * (4 + Math.random() * 4), z: MZ + s * (HB + 1.5 + Math.random() * 2) });
          beruehrt(blocker, 'block', direkt(ball.p, ziel, 8), 0.2, { block: true });
          ball.blockStuff = false; plan = null; blockPlan = null;
          kom('Vom Block ins Aus – ' + blocker.name + ' war dran');
          return true;
        }
        return false;
      };

      // ---------- Ballflug ----------
      const netzWackel = { a: 0 };
      const _alt = new THREE.Vector3();
      const ballTick = (dt) => {
        if (!ball.fliegt) return;
        _alt.copy(ball.p);
        ball.p.x += ball.v.x * dt; ball.p.z += ball.v.z * dt; ball.p.y += ball.v.y * dt - G * dt * dt / 2; ball.v.y -= G * dt;   // exakt (gleich wie die Vorhersage)
        // Netz
        if ((_alt.x - NX) * (ball.p.x - NX) < 0 && !ball.gelandet) {
          const u = (NX - _alt.x) / (ball.p.x - _alt.x), yn = _alt.y + (ball.p.y - _alt.y) * u, zn = _alt.z + (ball.p.z - _alt.z) * u;
          if (Math.abs(zn - MZ) < NETZ_B && yn < NETZ_Y + R && yn > BODEN + 1.2) {
            ball.p.x = NX + (_alt.x < NX ? -R : R); ball.v.x *= -0.18; ball.v.y = Math.min(ball.v.y, 0) * 0.4; ball.v.z *= 0.5;
            ball.netz = true; netzWackel.a = 0.12; ton('v4_netz'); plan = null; blockPlan = null;
            if (ball.n < 3 || ball.art === 'block') planen();
            return;
          }
          if (Math.abs(zn - MZ) > HB) { ball.antenne = true; plan = null; blockPlan = null; }
          else if (blockPruefen(yn, zn, _alt.x)) return;
        }
        // Wände und Decke
        if (ball.p.y > DECKE - R) { ball.p.y = DECKE - R; ball.v.y = -Math.abs(ball.v.y) * 0.5; ball.decke = true; plan = null; blockPlan = null; }
        if (ball.p.x < WAND.x0) { ball.p.x = WAND.x0; ball.v.x = Math.abs(ball.v.x) * 0.5; }
        if (ball.p.x > WAND.x1) { ball.p.x = WAND.x1; ball.v.x = -Math.abs(ball.v.x) * 0.5; }
        if (ball.p.z < WAND.z0) { ball.p.z = WAND.z0; ball.v.z = Math.abs(ball.v.z) * 0.5; }
        if (ball.p.z > WAND.z1) { ball.p.z = WAND.z1; ball.v.z = -Math.abs(ball.v.z) * 0.5; }
        // Boden
        if (ball.p.y <= BODEN + R) {
          ball.p.y = BODEN + R;
          if (!ball.gelandet) { ball.gelandet = true; landen(); }
          if (Math.abs(ball.v.y) > 1.2) { ton('v4_boden'); wucht.staub(ball.p, Math.min(1, Math.abs(ball.v.y) / 14), '#ffe6c9'); ball.v.y = Math.abs(ball.v.y) * 0.42; ball.v.x *= 0.6; ball.v.z *= 0.6; }
          else { ball.v.y = 0; ball.v.x *= Math.max(0, 1 - dt * 2.5); ball.v.z *= Math.max(0, 1 - dt * 2.5); }
        }
      };
      const landen = () => {
        plan = null; blockPlan = null;
        const p = ball.p, s = seiteVon(p), a = ball.team;
        let sieger, grund;
        if (a < 0) return;
        if (ball.antenne) { sieger = 1 - a; grund = 'antenne'; }
        else if (ball.decke) { sieger = 1 - a; grund = 'decke'; }
        else if (imFeld(p, R)) { sieger = 1 - s; grund = s === a ? 'eigen' : 'feld'; }
        else { sieger = 1 - a; grund = 'aus'; }
        punkt(sieger, grund);
      };

      // ---------- Punkte, Aufschlag, Ende ----------
      const spaeter = []; const nach = (sek, f) => spaeter.push({ t: sek, f });
      let weiterNachPunkt = null;
      const fx = createPartikel(scene, 300), leinwand = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
      let schuettel = 0;
      const KONF = ['#ff4d6d', '#ffd166', '#69db7c', '#4dabf7', '#b197fc', '#ffffff'];
      const konfetti = (p, n) => { for (let i = 0; i < n; i++) { const w = Math.random() * Math.PI * 2, v = 1 + Math.random() * 3; fx.emit(p.x, Math.max(0.3, p.y) + 0.2, p.z, Math.cos(w) * v, 2.5 + Math.random() * 3.5, Math.sin(w) * v, KONF[i % 6], 1.1 + Math.random() * 0.7, 0.07, 3.2); } };
      const punkt = (sieger, grund) => {
        if (zustand !== 'spiel' && zustand !== 'wurf') return;
        zustand = 'punkt';
        stand[sieger]++; tafel();
        const a = ball.team, wer = ball.wer, verlierer = 1 - sieger;
        let text = '', highlight = false;
        const name = (x) => (x ? x.name : '');
        const istIch = (x) => x && (x.eigen || steuer(x)) && modus !== 'gegeneinander';
        if (grund === 'feld' && a === sieger) {
          if (ball.art === 'aufschlag') { st[sieger].asse++; if (istIch(wer)) ich.asse++; text = 'ASS! ' + name(wer); highlight = true; rhythmusDazu(sieger, 30); }
          else if (ball.art === 'block') { st[sieger].blocks++; if (istIch(wer)) ich.blocks++; text = 'Block-Punkt! ' + name(wer); highlight = true; rhythmusDazu(sieger, 28); }
          else if (ball.art === 'angriff' || ball.art === 'leger' || ball.art === 'dump') { st[sieger].angriffPunkte++; if (istIch(wer)) ich.angriffPunkte++; text = (ball.power ? '🔥 ' : '') + name(wer) + (ball.art === 'angriff' ? ' punktet' : ' legt ihn rein'); highlight = ball.power || rallyNetz >= 4; rhythmusDazu(sieger, 22); }
          else { text = 'Punkt für ' + TEAMNAME[sieger]; rhythmusDazu(sieger, 12); }
        } else if (ball.art === 'annahme' && a === verlierer && ball.n === 1 && ball.zuvor && ball.zuvor.team === sieger && ball.zuvor.art === 'aufschlag') {
          const z = ball.zuvor; st[sieger].asse++; if (istIch(z.wer)) ich.asse++;
          text = 'ASS! ' + name(z.wer) + ' – nicht angenommen'; highlight = z.power; rhythmusDazu(sieger, 26);
        } else if (ball.art === 'abwehr' && a === verlierer && ball.zuvor && ball.zuvor.team === sieger && /angriff|leger|dump/.test(ball.zuvor.art)) {
          const z = ball.zuvor; st[sieger].angriffPunkte++; if (istIch(z.wer)) ich.angriffPunkte++;
          text = (z.power ? '🔥 ' : '') + name(z.wer) + ' punktet – nicht zu halten'; highlight = z.power || rallyNetz >= 5; rhythmusDazu(sieger, 20);
        } else if ((grund === 'aus' || grund === 'eigen') && ball.art === 'block' && a !== sieger) { st[sieger].angriffPunkte++; text = 'Vom Block ins Aus – Punkt ' + TEAMNAME[sieger]; rhythmusDazu(sieger, 18); }
        else {
          st[verlierer].fehler++; rhythmusDazu(verlierer, -25);
          text = { aus: ball.art === 'aufschlag' ? 'Aufschlag im Aus' : 'Aus!', antenne: 'Antenne!', decke: 'An die Decke – Fehler', eigen: 'Ball am Boden' }[grund] || 'Fehler';
          if (ball.netz) text = ball.art === 'aufschlag' ? 'Aufschlag ins Netz' : 'Ins Netz!';
          if (grund === 'aus' && gelassen === sieger) text = 'Gut gelassen – Aus!';
          rhythmusDazu(sieger, 10);
        }
        const farbe = farbeTeam(modus === 'gegeneinander' ? sieger : sieger === 0 ? 0 : 1);
        msg(text + '  ' + stand[0] + ':' + stand[1], farbe, 2.0); kom(text);
        if (highlight && (sieger === 0 || modus === 'gegeneinander')) { konfetti(ball.p, 70); wucht.stoss(0.6); wucht.glanz(farbe); }
        ton(sieger === 0 || modus === 'gegeneinander' ? 'v4_jubel' : 'v4_pfiff'); vib(sieger === 0 ? 20 : 8);
        for (const x of team(sieger)) if (x.fig && !x.eigen && Math.random() < 0.8) { x.fig.spiele('Jubeln', { einmal: true }); x.anim = 'jubel'; x.animT = 1.6; }
        rally = 0; rallyNetz = 0;
        if (sieger !== aufschlagTeam) { aufschlagTeam = sieger; serverIdx[sieger] = (serverIdx[sieger] + 1) % 4; }
        const s = stand[sieger];
        const fertigSatz = s >= bis && s - stand[verlierer] >= 2;
        if (fertigSatz) ende = true;
        else if (s === bis - 1 && stand[verlierer] < bis - 1) nach(1.2, () => msg('Satzball ' + TEAMNAME[sieger] + '!', '#f2b134', 1.4));
        weiterNachPunkt = () => { if (fertigSatz) abpfiff(); else aufschlagStellen(); };
        nach(1.9, () => { if (!(highlight && replayStart(sieger))) { const w = weiterNachPunkt; weiterNachPunkt = null; if (w) w(); } });
      };
      const basis = (x, aufschlag) => {   // Grundstellung im Teamrahmen
        const t = x.team, schlaegt = t === aufschlagTeam;
        const P = schlaegt ? { Z: [1.2, 1.7], A: [1.2, -2.0], HL: [5.2, -2.2], HR: [5.2, 2.2] } : { Z: [0.9, 2.3], A: [5.0, -3.0], HL: [6.4, -0.3], HR: [5.0, 3.0] };
        const [u, w] = P[x.rolle]; return welt(t, u, w);
      };
      const aufschlagStellen = () => {
        zustand = 'aufschlag'; plan = null; blockPlan = null; wurf = null; rally = 0; rallyNetz = 0;
        ball.fliegt = false; ball.team = -1; ball.n = 0; ball.gelandet = false; ball.art = ''; ball.wer = null; ball.zuvor = null; ball.power = false; ball.angreifer = null; ball.v.set(0, 0, 0);
        server = team(aufschlagTeam)[serverIdx[aufschlagTeam]];
        for (const x of S) {
          const b = x === server ? welt(x.team, HL + 0.9, x.rolle === 'HL' || x.rolle === 'A' ? -1.5 : 1.5) : basis(x);
          x.p.set(b.x, 0, b.z); x.v.set(0, 0, 0); x.y = 0; x.vy = 0; x.dive = null; x.pose = null; x.blockJump = null; x.anlauf = null;
          x.yaw = x.team === 0 ? Math.PI / 2 : -Math.PI / 2;
        }
        const cs = zustaendig(aufschlagTeam, 'aufschlag'); if (cs) { cs.ich = server; cs.cursor = { u: 6, w: 0 }; }
        for (const c of C) { c.halt = null; $('meter' + c.k).hidden = true; if (c.team !== aufschlagTeam) c.ich = zustaendig(c.team, 'annahme') === c ? rolle(c.team, 'HL') : rolle(c.team, 'A'); }
        aufT = 1.3 + Math.random() * 1.0;
        tafel();
      };
      // Aufschlag: art 'stark' (Kraft k) oder 'sicher'; ziel im Feld der Gegenseite
      const aufschlagen = (x, art, k, zielL) => {
        if (zustand !== 'aufschlag') return;
        zustand = 'wurf'; wurf = { x, art, k, zielL, t: 0, dauer: art === 'stark' ? 0.62 : 0.5 };
        ball.fliegt = false; x.pose = 'aufschlag'; x.poseT = 1.0;
        for (const c of C) { c.halt = null; $('meter' + c.k).hidden = true; }
      };
      const aufschlagSchlag = () => {
        const { x, art, k, zielL } = wurf; wurf = null;
        const o = 1 - x.team; let ziel = amBoden(welt(o, zielL.u, zielL.w)), vh, streu, text = '';
        if (art === 'sicher') { ziel = amBoden(welt(o, klemm(zielL.u, 3, 7.5), klemm(zielL.w, -3.4, 3.4))); vh = 10.5; streu = 0.8; }
        else if (k < 0.3) { ziel = { ...welt(o, -0.2, zielL.w), y: NETZ_Y - 0.5 }; vh = 9; streu = 0.2; text = 'Zu wenig Kraft'; }
        else if (k > 0.88) { ziel = amBoden(welt(o, zielL.u + 2.2 + (k - 0.88) * 10, zielL.w)); vh = 18.5; streu = 1.2; text = 'Zu viel Kraft'; }
        else if (k >= GRUEN0 && k <= GRUEN1) { vh = 15.5 + (k - GRUEN0) * 6; streu = 0.4; text = 'Sprungaufschlag!'; }
        else { vh = 12 + k * 3; streu = 0.9; }
        ziel = zielZufall(ziel, streu);
        let v = direkt(ball.p, ziel, vh), nc = netzCheck(ball.p, v), n = 0;
        if (art !== 'stark' || k >= 0.3) while (nc && !nc.sicher && n < 20) { vh -= 0.6; v = direkt(ball.p, ziel, vh); nc = netzCheck(ball.p, v); n++; }
        st[x.team].aufschlaege++;
        zustand = 'spiel';
        beruehrt(x, 'aufschlag', v, art === 'stark' && k >= GRUEN0 && k <= GRUEN1 ? 1 : 0.6);
        ball.haerte = vh; ball.n = 3;   // nach dem Aufschlag darf das eigene Team nicht mehr
        planen();
        const c = steuer(x); if (c && text) urteil(c.k, text, art === 'stark' && k >= GRUEN0 && k <= GRUEN1 ? '#7CFC9A' : '#ffd166', x);
      };
      const kiAufschlag = (x) => {
        const o = 1 - x.team, empf = team(o);
        const kand = [[8, -3.6], [8, 3.6], [7, 0], [3.5, -3.8], [3.5, 3.8], [5.5, -1.2], [5.5, 1.2]];
        let best = kand[0], bw = -9;
        for (const [u, w] of kand) { const p = welt(o, u, w); let m = 9; for (const y of empf) m = Math.min(m, d2(y.p, p)); const s = m + Math.random() * 1.6; if (s > bw) { bw = s; best = [u, w]; } }
        const stark = Math.random() < (leicht && x.team === 1 && modus !== 'gegeneinander' ? 0.3 : 0.55);
        const fehler = Math.random() < 0.07;
        const k = stark ? (fehler ? (Math.random() < 0.5 ? 0.2 : 0.95) : GRUEN0 + Math.random() * (GRUEN1 - GRUEN0) * (x.k > 1 ? 1 : 0.8)) : 0.5;
        aufschlagen(x, stark ? 'stark' : 'sicher', k, { u: best[0], w: best[1] });
      };

      // ---------- Wiederholung ----------
      const rec = [];
      const aufnehmen = () => {
        const P = S.map((x) => { const g = x.fig ? x.fig.group : null; return g ? [g.position.x, g.position.y, g.position.z, g.rotation.x, g.rotation.y, g.rotation.z] : null; });
        rec.push({ t: zeit, b: [ball.p.x, ball.p.y, ball.p.z] , P });
        while (rec.length && rec[0].t < zeit - (REPLAY + 2.2)) rec.shift();
      };
      let rp = null;
      const _cp = new THREE.Vector3(), _ct = new THREE.Vector3();
      const replayStart = (t) => {
        if (rec.length < 30) return false;
        const t1 = rec[rec.length - 1].t;
        rp = { t: Math.max(rec[0].t, t1 - REPLAY - 0.4), t1, i: 0, team: t, frames: rec.slice() };
        fx.leeren(); zustand = 'replay'; $('replay').hidden = false; hud.classList.add('f5-wh');
        for (const m of alleMarken) m.visible = false;
        return true;
      };
      const replayEnde = () => {
        if (!rp) return; rp = null; $('replay').hidden = true; hud.classList.remove('f5-wh');
        if (weiterNachPunkt) { const w = weiterNachPunkt; weiterNachPunkt = null; w(); }
      };
      const replayTick = (dtE) => {
        rp.t += dtE * ZEITLUPE;
        const F = rp.frames; while (rp.i < F.length - 2 && F[rp.i + 1].t <= rp.t) rp.i++;
        const a = F[rp.i], b = F[Math.min(F.length - 1, rp.i + 1)], u = b.t > a.t ? klemm((rp.t - a.t) / (b.t - a.t), 0, 1) : 0;
        const Lp = (i, A, Bb) => A[i] + (Bb[i] - A[i]) * u;
        S.forEach((x, j) => {
          const pa = a.P[j], pb = b.P[j]; if (!pa || !x.fig) return;
          x.fig.group.position.set(Lp(0, pa, pb), Lp(1, pa, pb), Lp(2, pa, pb));
          x.fig.group.rotation.set(Lp(3, pa, pb), pa[4] + Math.atan2(Math.sin(pb[4] - pa[4]), Math.cos(pb[4] - pa[4])) * u, Lp(5, pa, pb));
          if (!x.eigen && x.fig.update) x.fig.update(dtE * ZEITLUPE);
          if (x.eigen) { steuerung.pos.x = x.fig.group.position.x; steuerung.pos.z = x.fig.group.position.z; }
          x.marke.position.set(x.fig.group.position.x, BODEN + 0.012, x.fig.group.position.z);
        });
        ballMesh.position.set(Lp(0, a.b, b.b), Lp(1, a.b, b.b), Lp(2, a.b, b.b)); ballMesh.rotation.x += dtE * 3;
        ballSchatten.position.set(ballMesh.position.x, BODEN + 0.01, ballMesh.position.z);
        // tief am Netz, seitlich
        _cp.set(NX + (ballMesh.position.x < NX ? -4.5 : 4.5), 1.5, -9.2); camera.position.lerp(_cp, Math.min(1, dtE * 2.2));
        _ct.copy(ballMesh.position); _ct.y = Math.max(1, _ct.y * 0.7); camZiel.lerp(_ct, Math.min(1, dtE * 4)); camera.lookAt(camZiel);
        if (rp.t >= rp.t1) replayEnde();
      };

      // ---------- Laufwege ----------
      const zielFuer = (x) => {
        const t = x.team;
        if (zustand === 'aufschlag' || zustand === 'wurf') { if (x === server) return null; const b = basis(x); return { x: b.x, z: b.z, tempo: 3 }; }
        if (zustand !== 'spiel') return null;
        if (plan && plan.x === x && !plan.erledigt) {
          if (plan.lassen) { const dx = x.p.x - plan.pk.x, dz = x.p.z - plan.pk.z, l = Math.hypot(dx, dz) || 1; return l > 1.3 ? null : { x: x.p.x + dx / l, z: x.p.z + dz / l, tempo: 3 }; }
          if (plan.art === 'angriff') {   // Anlauf: erst zurück, dann rein
            const rest = plan.t - zeit, l = lokal(t, plan.pk);
            if (rest > SPRUNG_T + 0.6) { const w = welt(t, l.u + 2.4, l.w * 0.92); return { x: w.x, z: w.z, tempo: 5 }; }
            return { x: plan.pk.x, z: plan.pk.z, tempo: 6 };
          }
          const back = plan.art === 'zuspiel' ? 0 : 0.25;   // beim Baggern etwas hinter den Ball
          const lp = lokal(t, plan.pk), w = welt(t, lp.u + back, lp.w);
          return { x: w.x, z: w.z, tempo: 5.3 };
        }
        const unser = plan && plan.team === t && !plan.erledigt;
        if (unser) {
          if (x.rolle === 'Z' && plan.art !== 'angriff') { const w = welt(t, 1.0, 0.7); return { x: w.x, z: w.z, tempo: 5 }; }
          if (plan.art === 'angriff') {   // absichern um den Angriff
            const l = lokal(t, plan.pk), side = x.rolle === 'HL' ? -1 : x.rolle === 'HR' ? 1 : 0;
            const w = welt(t, l.u + 2.3 + (side === 0 ? 0 : 1.4), l.w + side * 1.6 - (side === 0 ? Math.sign(l.w || 1) * 1.4 : 0));
            return { x: w.x, z: w.z, tempo: 4.4 };
          }
          // Angreifende gehen zum Anlaufpunkt
          const A = { A: [3.6, -3.4], HR: [3.6, 3.3], HL: [5.2, -0.4], Z: [3.6, 3.3] }[x.rolle];
          if (x === ball.wer && plan.art === 'zuspiel') { const w = welt(t, A[0], A[1]); return { x: w.x, z: w.z, tempo: 4.2 }; }
          const w = welt(t, A[0], A[1]); return { x: w.x, z: w.z, tempo: 4.6 };
        }
        if (blockPlan && blockPlan.team === t) {   // Abwehr gegen einen Angriff
          const a = lokal(t, blockPlan), sw = Math.sign(a.w || 0.01);
          if (vorn(x)) {
            const andere = team(t).find((y) => vorn(y) && y !== x);
            const ich1 = Math.abs(lokal(t, x.p).w - a.w) <= Math.abs(lokal(t, andere.p).w - a.w);
            if (ich1 || Math.abs(lokal(t, x.p).w - a.w) < 3.2) { const w = welt(t, 0.45, klemm(a.w + (blockPlan.fehl || 0) + (ich1 ? 0 : (lokal(t, x.p).w > a.w ? 0.62 : -0.62)), -4.2, 4.2)); return { x: w.x, z: w.z, tempo: 4.4 }; }
            const w = welt(t, 3.0, klemm(lokal(t, x.p).w, -3.5, 3.5)); return { x: w.x, z: w.z, tempo: 4.5 };
          }
          const linie = (x.rolle === 'HL') === (a.w < 0);
          const w = linie ? welt(t, 6.8, klemm(a.w * 0.95, -3.9, 3.9)) : welt(t, 5.4, -sw * 2.4);
          return { x: w.x, z: w.z, tempo: 5 };
        }
        const P = { Z: [0.7, 1.7], A: [0.7, -1.9], HL: [6.0, -2.2], HR: [6.0, 2.2] }[x.rolle];
        const w = welt(t, P[0], P[1]); return { x: w.x, z: w.z, tempo: 4 };
      };
      const bewege = (x, z, dt) => {
        if (x.dive) { x.dive.t += dt; const s = x.dive.t < 0.3 ? 4.2 : 0; x.p.x += x.dive.x * s * dt; x.p.z += x.dive.z * s * dt; x.v.set(0, 0, 0); if (x.dive.t > 1.0) x.dive = null; return; }
        let vx = 0, vz = 0;
        if (z) { const dx = z.x - x.p.x, dz = z.z - x.p.z, l = Math.hypot(dx, dz); if (l > 0.06) { const s = Math.min(z.tempo, l * 6); vx = dx / l * s; vz = dz / l * s; } }
        const luft = x.y > 0.02, a = luft ? 2 : 14;
        x.v.x += (vx - x.v.x) * Math.min(1, dt * a); x.v.z += (vz - x.v.z) * Math.min(1, dt * a);
        x.p.x += x.v.x * dt; x.p.z += x.v.z * dt;
        x.p.x = klemm(x.p.x, WAND.x0 + 0.3, WAND.x1 - 0.3); x.p.z = klemm(x.p.z, WAND.z0 + 0.3, WAND.z1 - 0.3);
        if (!luft) { if (x.team === 0) x.p.x = Math.min(x.p.x, NX - 0.3); else x.p.x = Math.max(x.p.x, NX + 0.3); }   // nicht unter dem Netz durch
      };
      const trennen = () => {
        for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
          const a = S[i], b = S[j]; if (a.team !== b.team) continue;
          const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, l = Math.hypot(dx, dz);
          if (l < 0.55 && l > 1e-4) { const k = (0.55 - l) / 2 / l; a.p.x -= dx * k; a.p.z -= dz * k; b.p.x += dx * k; b.p.z += dz * k; }
        }
      };

      // ---------- Figuren zeichnen (mit Armhaltung) ----------
      const _hz = new THREE.Vector3();
      const zeichne = (x, dt) => {
        if (x.y > 0 || x.vy > 0) { x.vy -= G * dt; x.y += x.vy * dt; if (x.y <= 0) { x.y = 0; x.vy = 0; } }
        if (x.poseT > 0) { x.poseT -= dt; if (x.poseT <= 0) x.pose = null; }
        if (x.animT > 0) x.animT -= dt;
        const tempo = Math.hypot(x.v.x, x.v.z);
        let zy = Math.atan2(ball.p.x - x.p.x, ball.p.z - x.p.z);
        if (zustand === 'aufschlag' || zustand === 'wurf') zy = x.team === 0 ? Math.PI / 2 : -Math.PI / 2;
        else if (tempo > 2.5 && !(plan && plan.x === x)) zy = Math.atan2(x.v.x, x.v.z);
        if (blockPlan && blockPlan.team === x.team && vorn(x) && Math.abs(x.p.x - NX) < 1.5) zy = x.team === 0 ? Math.PI / 2 : -Math.PI / 2;
        let d = zy - x.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); x.yaw += d * Math.min(1, dt * 9);
        const f = x.fig; if (!f) return;
        if (f.group.rotation.order !== 'YXZ') f.group.rotation.order = 'YXZ';
        let px = x.p.x, pz = x.p.z, py = x.y, lehn = Math.min(0.12, tempo * 0.02), roll = 0;
        if (x.dive) { const u = Math.min(1, x.dive.t / 0.28); lehn = u * 1.2 * (x.dive.t < 0.75 ? 1 : Math.max(0, 1 - (x.dive.t - 0.75) / 0.25)); py = -0.05 * u; }
        else if (x.pose === 'bagger') lehn = 0.28;
        else if (!x.pose && zustand === 'spiel' && tempo < 1.2 && x.y < 0.02) lehn = 0.14;   // Bereitschaftsstellung
        f.group.position.set(px, py, pz); f.group.rotation.set(lehn, x.yaw, roll);
        const anim = x.dive ? 'dive' : x.animT > 0 ? x.anim : x.y > 0.05 ? 'Idle' : tempo > 3 ? 'Run' : tempo > 0.35 ? 'Walk' : 'Idle';
        if (anim !== x.anim && anim !== 'dive') { f.spiele(anim, anim === 'Run' ? { tempo: Math.min(1.3, tempo / 4.4) } : anim === 'Walk' ? { tempo: Math.min(1.3, tempo / 2) } : {}); x.anim = anim; }
        if (!x.eigen && f.update) f.update(dt);
        const H = f.hand;
        if (H && f.armOk) {
          const fx = Math.sin(x.yaw), fz = Math.cos(x.yaw);
          let ziel = null, wt = 0;
          const pose = x.pose || (zustand === 'spiel' && x.y < 0.02 && tempo < 2.5 ? 'bereit' : blockPlan && blockPlan.team === x.team && vorn(x) && Math.abs(x.p.x - NX) < 1.2 ? 'blockbereit' : null);
          const schwung = x.pose === 'schmetter' ? 1 - Math.max(0, x.poseT) / 0.45 : 0;
          if (x.y > 0.05 && plan && plan.x === x && plan.art === 'angriff') ziel = 'aushol';
          for (const s of ['R', 'L']) {
            const hh = H[s]; if (!hh) continue;
            const sx = Math.cos(x.yaw) * (s === 'R' ? -1 : 1), sz = -Math.sin(x.yaw) * (s === 'R' ? -1 : 1);
            let vor = 0, hoch = 0, seit = 0; wt = 0;
            const p = ziel || pose;
            if (p === 'bagger') { vor = 0.4; hoch = 0.78; seit = 0.05; wt = 1; }
            else if (p === 'pritsch') { vor = 0.16; hoch = 1.98; seit = 0.13; wt = 1; }
            else if (p === 'block' || (x.y > 0.05 && blockPlan && blockPlan.team === x.team && vorn(x))) { vor = 0.3; hoch = 2.28; seit = 0.24; wt = 1; }
            else if (p === 'aushol') { if (s === 'R') { vor = -0.15; hoch = 2.15; seit = 0.3; } else { vor = 0.35; hoch = 1.95; seit = 0.2; } wt = 1; }
            else if (p === 'schmetter') { if (s === 'R') { vor = 0.2 + schwung * 0.45; hoch = 2.35 - schwung * 1.2; seit = 0.22; } else { vor = 0.3; hoch = 1.4; seit = 0.25; } wt = 1; }
            else if (p === 'aufschlag') { if (s === 'L') { vor = 0.3; hoch = wurf ? 1.95 : 1.2; seit = 0.15; } else { vor = wurf && wurf.t > wurf.dauer * 0.6 ? 0.35 : -0.1; hoch = 2.05; seit = 0.28; } wt = 1; }
            else if (p === 'bereit') { vor = 0.3; hoch = 0.98; seit = 0.2; wt = 0.6; }
            else if (p === 'blockbereit') { vor = 0.22; hoch = 1.75; seit = 0.25; wt = 0.8; }
            hh.w += (wt - hh.w) * Math.min(1, dt * 14);
            if (hh.w > 0.01 && wt > 0) {
              hh.ziel = hh.ziel || new THREE.Vector3();
              _hz.set(x.p.x + fx * vor + sx * seit, hoch + x.y + py, x.p.z + fz * vor + sz * seit);
              hh.ziel.copy(_hz); hh.faust = 0.1; hh.pol = hh.pol || new THREE.Vector3(0, -1, 0);
            }
          }
        }
        x.marke.position.set(x.p.x, BODEN + 0.012, x.p.z);
      };

      // ---------- Kamera ----------
      if (modus === 'gegeneinander') camera.position.set(NX, 7.1, -6.6); else camera.position.set(34.8, 6.6, MZ);
      const kamera = (dt) => {
        const b = ball.fliegt ? ball.p : (server ? server.p : ball.p);
        if (modus === 'gegeneinander') {
          _cp.set(NX + (b.x - NX) * 0.18, 6.3, -8.4);
          _ct.set(NX + (b.x - NX) * 0.35, 0.2, MZ - 1.2);
        } else {
          const z = MZ + (b.z - MZ) * 0.35;
          _cp.set(34.8, 6.6, z);
          _ct.set(klemm(44 + (b.x - 37) / 18 * 6, 44, 50.5), 0.4, MZ + (b.z - MZ) * 0.55);
        }
        camera.position.lerp(_cp, Math.min(1, dt * 2.2)); camZiel.lerp(_ct, Math.min(1, dt * 2.6)); camera.lookAt(camZiel);
      };

      // ---------- Eingabe ----------
      const druck = (c, taste) => {
        if (zustand === 'replay') { replayEnde(); return; }
        if (zustand === 'aufschlag') {
          if (server !== c.ich) return;
          if (taste === 'b') aufschlagen(c.ich, 'sicher', 0.5, { ...c.cursor });
          else if (!c.halt) { c.halt = { t0: zeit }; $('meter' + c.k).hidden = false; }
          return;
        }
        if (zustand !== 'spiel') return;
        if (plan && plan.c === c && plan.x === c.ich && !plan.gedrueckt && !plan.lassen && !plan.erledigt) {
          const sprung = plan.art === 'angriff', ideal = plan.t - (sprung ? SPRUNG_T : 0), d = zeit - ideal;
          if (d < -0.55) { c.zuFrueh++; return; }
          const W = fenster(plan), ad = Math.abs(d), spaet = d > 0;
          if (!sprung && spaet && ball.p.y < BODEN + R + 0.04) return;   // Ball schon unten
          let q = ad <= (spaet ? W.ps : W.p) ? 1 : ad <= (spaet ? W.gs : W.g) ? 0.78 : ad <= (spaet ? W.os : W.o) ? 0.5 : 0.12;
          if (c.zuFrueh > 1) q -= 0.15; c.zuFrueh = 0;
          plan.gedrueckt = { q, d, b: taste === 'b', zeit, label: d < -W.g ? 'Zu früh' : d > W.gs ? 'Zu spät' : null };
          if (plan.art === 'zuspiel') plan.gedrueckt.wahl = wahlVon(c, c.ich);
          if (sprung) { springen(c.ich, SPRUNG_V); plan.ziel = zielAusRichtung(c, c.ich); }
          if (zeit >= plan.t) ausfuehren(plan);
          return;
        }
        if (blockPlan && blockPlan.team === c.team && vorn(c.ich) && Math.abs(c.ich.p.x - NX) < 1.6) {
          const d = zeit - (blockPlan.t - BLOCK_T), W = fenster({ art: 'block' }), ad = Math.abs(d);
          if (d < -0.6) return;
          if (springen(c.ich, BLOCK_V)) { c.ich.blockQ = ad <= W.p ? 1 : ad <= W.g ? 0.75 : ad <= W.o ? 0.45 : 0.1; c.ich.pose = 'block'; c.ich.poseT = 0.7; }
        }
      };
      const loslassen = (c) => {
        if (!c.halt || zustand !== 'aufschlag') { c.halt = null; return; }
        const k = Math.min(1, (zeit - c.halt.t0) / 1.0); c.halt = null; $('meter' + c.k).hidden = true;
        aufschlagen(c.ich, 'stark', k, { ...c.cursor });
      };
      const aktion = (k, a, runter) => {
        const c = C[k]; if (!c || !lauf) return;
        if (a === 'a') { if (runter) druck(c, 'a'); else loslassen(c); return; }
        if (a === 'b' && runter) druck(c, 'b');
      };
      const tasten = (e) => {
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); beenden(); return; }
        for (let k = 0; k < TASTEN.length && k < C.length; k++) for (const a of ['a', 'b']) if (TASTEN[k][a].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) aktion(k, a, true); return; }
        if (zwei) { gehalten.add(e.code); if (e.code.indexOf('Arrow') === 0) e.preventDefault(); e.stopPropagation(); return; }
        if (['Tab', 'KeyG', 'KeyM', 'KeyP', 'KeyC', 'KeyX', 'KeyH', 'KeyR', 'KeyT'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); }
      };
      const tastenHoch = (e) => {
        gehalten.delete(e.code);
        for (let k = 0; k < TASTEN.length && k < C.length; k++) if (TASTEN[k].a.includes(e.code)) { e.preventDefault(); e.stopPropagation(); aktion(k, 'a', false); return; }
      };
      document.addEventListener('keydown', tasten, true); document.addEventListener('keyup', tastenHoch, true);
      hud.querySelectorAll('[data-a]').forEach((b) => {
        const k = +b.dataset.c, a = b.dataset.a;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); aktion(k, a, true); });
        if (a === 'a') { const hoch = (e) => { if (e) e.stopPropagation(); aktion(k, a, false); }; b.addEventListener('pointerup', hoch); b.addEventListener('pointercancel', () => hoch()); b.addEventListener('pointerleave', () => hoch()); }
      });
      hud.querySelectorAll('[data-joy]').forEach((el) => {
        const c = C[+el.dataset.joy], knopf = el.querySelector('span'); let id = null;
        const bewegen = (e) => {
          const r = el.getBoundingClientRect(), m = r.width * 0.32;
          let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const l = Math.hypot(dx, dy); if (l > m) { dx *= m / l; dy *= m / l; }
          c.joy.x = dx / m; c.joy.y = -dy / m; c.joy.an = true; knopf.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        };
        el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (zustand === 'replay') { replayEnde(); return; } id = e.pointerId; try { el.setPointerCapture(id); } catch (x) { /* egal */ } bewegen(e); });
        el.addEventListener('pointermove', (e) => { if (e.pointerId === id) bewegen(e); });
        const los = (e) => { if (e.pointerId !== id) return; id = null; c.joy.x = 0; c.joy.y = 0; c.joy.an = false; knopf.style.transform = ''; };
        el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los);
      });
      K('weg').onclick = () => beenden();
      K('skip').onclick = (e) => { e.stopPropagation(); replayEnde(); };
      hud.addEventListener('pointerdown', (e) => { if (zustand === 'replay' && !e.target.closest('[data-k="weg"]')) replayEnde(); });

      // Knopf-Beschriftung je nach Lage
      const knopfText = ['', ''];
      const knoepfe = () => {
        for (const c of C) {
          let a = 'Spielen', b = 'Legen';
          if (zustand === 'aufschlag' && server === c.ich) { a = 'Aufschlag'; b = 'Sicher'; }
          else if (plan && plan.c === c && !plan.erledigt) { a = { annahme: 'Baggern', abwehr: 'Baggern', frei: 'Baggern', zuspiel: 'Pritschen', angriff: 'Springen' }[plan.art]; b = plan.art === 'zuspiel' ? 'Rüberlegen' : plan.art === 'angriff' ? 'Legen' : '–'; }
          else if (blockPlan && blockPlan.team === c.team && vorn(c.ich)) { a = 'Block'; b = '–'; }
          const key = a + '|' + b; if (key === knopfText[c.k]) continue; knopfText[c.k] = key;
          const A = BT(c.k, 'a'), Bb = BT(c.k, 'b'); if (A) { A.textContent = a; A.style.fontSize = a.length > 8 ? '0.8rem' : ''; } if (Bb) { Bb.style.fontSize = b.length > 8 ? '0.72rem' : ''; Bb.textContent = b; Bb.classList.toggle('aus', b === '–'); }
        }
        if (zwei) {
          $('tipp-pc').innerHTML = 'Blau: <kbd>WASD</kbd> · <kbd>E</kbd> Spielen · <kbd>Q</kbd> Legen — ' + (modus === 'zusammen' ? 'Grün' : 'Rot') + ': Pfeile · <kbd>Enter</kbd> Spielen · <kbd>Shift</kbd> rechts Legen';
          $('tipp-touch').textContent = modus === 'zusammen' ? 'Gelb: Aufschlag, Annahme, Abwehr · Grün: Zuspiel, Angriff, Block' : 'Drücken, wenn der weiße Ring den gelben trifft';
          return;
        }
        $('tipp-pc').innerHTML = '<kbd>WASD</kbd> laufen und zielen · <kbd>E</kbd> Spielen, wenn der weiße Ring den gelben trifft · <kbd>Q</kbd> Legen · Aufschlag: <kbd>E</kbd> halten';
        $('tipp-touch').textContent = 'Drücken, wenn der weiße Ring den gelben trifft · Richtung = Ziel';
      };

      // ---------- Ende ----------
      const abpfiff = () => {
        zustand = 'ende'; ende = true; ton('v4_pfiff');
        const pz = (t) => (st[t].annahmen ? Math.round(st[t].annahmenGut / st[t].annahmen * 100) + ' %' : '–');
        const zeile = (name, a, b) => '<tr><td>' + name + '</td><td>' + a + '</td><td>' + b + '</td></tr>';
        const sieger = stand[0] > stand[1] ? 0 : 1;
        const titel = modus === 'gegeneinander' ? TEAMNAME[sieger] + ' gewinnt den Satz ' + Math.max(stand[0], stand[1]) + ':' + Math.min(stand[0], stand[1])
          : sieger === 0 ? 'Satz gewonnen! ' + stand[0] + ':' + stand[1] : 'Rot gewinnt den Satz ' + stand[1] + ':' + stand[0];
        const el = $('ende');
        el.innerHTML = '<h2>' + titel + '</h2>' +
          '<div class="b5-tabs"><table><thead><tr><th></th><th>' + n0 + '</th><th>' + n1 + '</th></tr></thead><tbody>' +
          zeile('Punkte', stand[0], stand[1]) + zeile('Angriffspunkte', st[0].angriffPunkte + ' / ' + st[0].angriffe, st[1].angriffPunkte + ' / ' + st[1].angriffe) +
          zeile('Blockpunkte', st[0].blocks, st[1].blocks) + zeile('Asse', st[0].asse, st[1].asse) + zeile('Eigene Fehler', st[0].fehler, st[1].fehler) +
          zeile('Gute Annahmen', pz(0), pz(1)) + zeile('Perfekte Aktionen', st[0].perfekt, st[1].perfekt) +
          '</tbody></table></div><p class="b5-mvp">Längster Ballwechsel: ' + laengster + ' Ballkontakte</p>' +
          '<button type="button" class="b5-ok hud-interactive" data-k="fertig">Weiter</button>';
        el.hidden = false;
        el.querySelector('[data-k="fertig"]').onclick = () => beenden();
        nach(25, beenden);
      };
      const beenden = () => {
        if (!lauf) return;
        lauf = null; ende = true;
        document.removeEventListener('keydown', tasten, true); document.removeEventListener('keyup', tastenHoch, true);
        hud.remove(); root.classList.remove('sb-modus');
        scene.remove(feld, ballMesh, ballSchatten, ...schweif, ...alleMarken); fx.weg();
        for (const o of versteckt) o.visible = true;
        for (const x of S) { scene.remove(x.marke); if (!x.eigen && x.fig) scene.remove(x.fig.group); if (x.fig && x.fig.hand) for (const s of ['R', 'L']) if (x.fig.hand[s]) x.fig.hand[s].w = 0; if (x.fig) x.fig.group.rotation.set(0, x.fig.group.rotation.y, 0); }
        if (camera.fov !== fov0) { camera.fov = fov0; camera.updateProjectionMatrix(); }
        steuerung.fremd = false; steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(p0.x, p0.z, yaw0);
        fertig({ wir: stand[0], die: stand[1], sieg: stand[0] > stand[1], modus, zuZweit: zwei, best: laengster, ...ich, match: true });
      };

      // ---------- Jedes Bild ----------
      aufschlagStellen(); rhAnzeige();
      nach(0.8, () => msg(zwei ? (modus === 'zusammen' ? 'Gelb: Aufschlag und Annahme · Grün: Zuspiel, Angriff, Block' : 'Zu zweit: Satz bis ' + bis) : 'Drücken, wenn der weiße Ring den gelben trifft', '#fff', 2.8));
      const _sp = new THREE.Vector3();
      lauf = {
        stand: () => ({ wir: stand[0], die: stand[1], zustand, plan: plan ? { art: plan.art, team: plan.team, wer: plan.x.name, t: plan.t - zeit, mensch: !!plan.c, lassen: plan.lassen } : null, block: !!blockPlan, rally, ballTeam: ball.team, n: ball.n }),
        S, ball, C, st, get plan() { return plan; }, get blockPlan() { return blockPlan; }, get zeit() { return zeit; }, get server() { return server; }, beenden, aktion, replayEnde, abpfiff, druck, fenster,
        tick: (dt) => {
          dt = Math.min(dt, 0.05);
          if (zustand === 'replay' && rp) { replayTick(dt); return; }
          zeit += dt;
          for (let i = spaeter.length - 1; i >= 0; i--) { const w = spaeter[i]; w.t -= dt; if (w.t <= 0) { spaeter.splice(i, 1); w.f(); if (!lauf) return; } }
          if (!lauf) return;
          if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; }
          if (komT > 0) { komT -= dt; if (komT <= 0) $('kom').classList.remove('an'); }
          for (const k of [0, 1]) if (urteilT[k] > 0) { urteilT[k] -= dt; const el = $('urteil' + k); if (urteilT[k] <= 0) el.textContent = ''; else if (urteilPos[k]) amBildschirm(urteilPos[k].p, el, 0, -10, 2.5 + urteilPos[k].y); }
          // Aufschlag
          if (zustand === 'aufschlag') {
            const c = steuer(server);
            if (!c) { aufT -= dt; if (aufT <= 0) kiAufschlag(server); }
            else {
              const r = richtungVon(c);
              if (r) { const l = imRahmen(1 - server.team, r); c.cursor.u = klemm(c.cursor.u + l.u * 5 * dt * r.s, 0.8, 9.6); c.cursor.w = klemm(c.cursor.w + l.w * 5 * dt * r.s, -5, 5); }
              if (c.halt) { const k = Math.min(1, (zeit - c.halt.t0) / 1.0), m = $('meter' + c.k), f = m.querySelector('.fill'); f.style.height = (k * 100) + '%'; f.classList.toggle('ok', k >= GRUEN0 && k <= GRUEN1); f.classList.toggle('zuviel', k > 0.88); amBildschirm(server.p, m, 40, -60, 1.6); if (zeit - c.halt.t0 > 1.5) loslassen(c); }
              aufT -= dt; if (aufT < -14) aufschlagen(server, 'sicher', 0.5, { ...c.cursor });
            }
            const fx = Math.sin(server.yaw), fz = Math.cos(server.yaw);
            ball.p.set(server.p.x + fx * 0.32, BODEN + 1.25, server.p.z + fz * 0.32);
          }
          if (zustand === 'wurf' && wurf) {
            wurf.t += dt; const u = wurf.t / wurf.dauer, x = wurf.x, fx = Math.sin(x.yaw), fz = Math.cos(x.yaw);
            const hoch = wurf.art === 'stark' ? 3.15 : 2.65;
            ball.p.set(x.p.x + fx * 0.4, BODEN + 1.3 + (hoch - 1.3) * Math.sin(Math.min(1, u) * Math.PI / 2), x.p.z + fz * 0.4);
            if (wurf.art === 'stark' && wurf.t > wurf.dauer * 0.35 && x.y === 0 && x.vy === 0) { springen(x, Math.sqrt(2 * G * 0.45)); x.v.x = fx * 2.2; x.v.z = fz * 2.2; }
            if (wurf.t >= wurf.dauer) aufschlagSchlag();
          }
          if (zustand === 'spiel' || zustand === 'punkt' || zustand === 'ende') ballTick(dt);
          if (zustand === 'spiel' && ball.fliegt && !ball.gelandet && zeit - ball.tTouch > 9) { ball.gelandet = true; landen(); }
          // geplante Berührung
          if (zustand === 'spiel' && plan && !plan.erledigt && zeit >= plan.t) {
            if (plan.lassen) { plan.erledigt = true; planen(true); }
            else if (plan.c) { if (plan.gedrueckt) ausfuehren(plan); else if (zeit > plan.t + fenster(plan).os + 0.05 || (plan.art !== 'angriff' && ball.p.y < BODEN + R + 0.04)) { plan.erledigt = true; if (plan.aus) gelassen = plan.team; else urteil(plan.c.k, 'Verpasst', '#ff8a7a', plan.x); planen(true); } }
            else ausfuehren(plan);
          }
          if (zustand === 'spiel' && plan && !plan.c && plan.art === 'angriff' && !plan.gesprungen && !plan.erledigt && zeit >= plan.kiSprung) { plan.gesprungen = true; springen(plan.x, SPRUNG_V); }
          if (zustand === 'spiel') for (const y of S) if (y.blockJump != null && zeit >= y.blockJump) { y.blockJump = null; if (springen(y, BLOCK_V)) { y.pose = 'block'; y.poseT = 0.7; } }
          // Bewegung
          for (const x of S) {
            let z = null;
            const c = steuer(x);
            if (x.y > 0.02 && plan && plan.x === x && plan.art === 'angriff' && !plan.erledigt) {   // im Sprung unter den Ball
              const rest = Math.max(0.05, plan.t - zeit); x.v.x = (plan.pk.x - x.p.x) / rest * 0.85; x.v.z = (plan.pk.z - x.p.z) / rest * 0.85;
              const s = Math.hypot(x.v.x, x.v.z); if (s > 4) { x.v.x *= 4 / s; x.v.z *= 4 / s; }
            }
            if (c && (zustand === 'spiel' || zustand === 'punkt')) {
              const r = richtungVon(c);
              const meinPlan = plan && plan.x === x && plan.c === c && !plan.erledigt;
              if (r && !(meinPlan && plan.art === 'angriff' && x.y > 0.02)) z = { x: x.p.x + r.x * 3, z: x.p.z + r.z * 3, tempo: 5.5 * Math.max(0.5, r.s) };
              else if (meinPlan && !plan.lassen) { z = zielFuer(x); if (z) z.tempo = Math.min(z.tempo, plan.art === 'angriff' ? 6 : leicht ? 5.2 : 4.6); }
              else if (blockPlan && blockPlan.team === c.team && vorn(x)) { const a = lokal(x.team, blockPlan), w = welt(x.team, 0.45, klemm(a.w, -4.2, 4.2)); z = { x: w.x, z: w.z, tempo: leicht ? 4.5 : 2.6 }; }
              else if (!r) { z = zielFuer(x); if (z) z.tempo = Math.min(z.tempo, 2.6); }
            } else z = zielFuer(x);
            if (x === server && (zustand === 'aufschlag' || zustand === 'wurf')) z = null;
            bewege(x, z, dt);
          }
          trennen();
          for (const x of S) zeichne(x, dt);
          netzWackel.a *= Math.max(0, 1 - dt * 4); netzMesh.position.x = NX + Math.sin(zeit * 40) * netzWackel.a * (ball.p.x < NX ? 1 : -1);
          if (zustand === 'spiel' || zustand === 'punkt') aufnehmen();
          steuerung.pos.x = eigen.p.x; steuerung.pos.z = eigen.p.z;
          // Ball, Schatten, Schweif
          if (zustand !== 'replay') {
            ballMesh.position.copy(ball.p); ballMesh.rotation.x += Math.hypot(ball.v.x, ball.v.z) * dt * 3 + dt; ballMesh.rotation.z += dt * 2;
            ballSchatten.position.set(ball.p.x, BODEN + 0.01, ball.p.z); const hs = Math.max(0, ball.p.y - BODEN); ballSchatten.scale.setScalar(1 + hs * 0.12); ballSchatten.material.opacity = Math.max(0.1, 0.34 - hs * 0.03);
            ballMesh.material.emissive.set(ball.power && ball.fliegt && !ball.gelandet ? '#ff5a00' : '#000000');
            for (let i = SCHWEIF - 1; i > 0; i--) schweif[i].position.copy(schweif[i - 1].position);
            schweif[0].position.copy(ball.p);
            const sicht = ball.fliegt && !ball.gelandet && ball.haerte > 9;
            for (const s of schweif) { s.visible = sicht; s.material.color.set(ball.power ? '#ff8a3d' : '#ffffff'); }
          }
          // Marken für Menschen
          for (const m of alleMarken) m.visible = false;
          for (const c of C) {
            const M = MK[c.k];
            M.pfeil.visible = zustand !== 'ende'; M.pfeil.position.set(c.ich.p.x, 2.35 + c.ich.y + Math.sin(zeit * 5 + c.k) * 0.06, c.ich.p.z);
            if (zustand === 'aufschlag' && server === c.ich) {
              const z = welt(1 - server.team, c.cursor.u, c.cursor.w); M.ziel.visible = true; M.zielX.visible = true; M.ziel.position.set(z.x, BODEN + 0.02, z.z); M.zielX.position.copy(M.ziel.position);
              continue;
            }
            const pl = plan && plan.c === c && !plan.erledigt && !plan.lassen ? plan : null;
            let tp = null, ideal = 0, farbe = '#ffd166';
            if (pl) { tp = pl.pk; ideal = pl.t - (pl.art === 'angriff' ? SPRUNG_T : 0); if (pl.aus && leicht) farbe = '#ff6b6b'; }
            else if (blockPlan && blockPlan.team === c.team && vorn(c.ich) && c.ich.y < 0.02) { const a = lokal(c.team, blockPlan), w = welt(c.team, 0.45, a.w); _sp.set(w.x, 0, w.z); tp = _sp; ideal = blockPlan.t - BLOCK_T; farbe = '#b06bff'; }
            if (tp) {
              M.treff.visible = true; M.treff.position.set(tp.x, BODEN + 0.02, tp.z); M.treff.material.color.set(pl && pl.gedrueckt ? (pl.gedrueckt.q >= 0.95 ? '#7CFC9A' : pl.gedrueckt.q >= 0.5 ? '#cfe8ff' : '#ff8a7a') : farbe);
              const rest = ideal - zeit;
              if (rest > -0.1 && rest < 1.1 && !(pl && pl.gedrueckt)) { M.timing.visible = true; M.timing.position.copy(M.treff.position); M.timing.position.y += 0.005; const s = 0.5 + Math.max(0, rest) * 2.2; M.timing.scale.set(s, s, s); M.timing.material.opacity = rest < 0.08 ? 1 : 0.85; }
              if (pl && pl.art === 'angriff') { const z = zielAusRichtung(c, pl.x) || pl.ziel; if (z) { M.ziel.visible = true; M.zielX.visible = true; M.ziel.position.set(z.x, BODEN + 0.02, z.z); M.zielX.position.copy(M.ziel.position); } }
              if (pl && pl.art === 'zuspiel') {
                const opts = optionenFuer(pl.x), wahl = wahlVon(c, pl.x);
                opts.forEach((o, i) => { const sp = setzPfeile[i]; sp.visible = true; const an = wahl && wahl.key === o.key; sp.position.set(o.a.p.x, 2.55 + o.a.y + (an ? Math.sin(zeit * 8) * 0.08 : 0), o.a.p.z); sp.scale.setScalar(an ? 1.5 : 1); sp.material.color.set(an ? '#7CFC9A' : '#ffffff'); sp.material.opacity = an ? 1 : 0.55; });
              }
            }
          }
          knoepfe();
          kamera(dt);
          fx.update(dt, camera, leinwand ? leinwand.height : 800);
          if (schuettel > 0) { schuettel -= dt; wucht.stoss(schuettel); }
        },
      };
    });
  }
  return { spiel, tick: (dt) => { if (lauf) lauf.tick(dt); }, aktiv: () => !!lauf, get lauf() { return lauf; } };
}
