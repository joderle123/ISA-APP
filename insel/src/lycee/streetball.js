// Annexe Junglinster – Streetball 3 gegen 3 am Hof-Korb (Auftrag Dez. 2026: „fast wie 2K: freilaufen, Passspiel mit
// verschiedenen Leuten, Streetball“). Halbes Feld, ein Korb, Punkte wie im Streetball: 1 Punkt, hinter der Linie 2.
// Wer zuerst 11 hat, gewinnt. Nach einem Korb bekommt das andere Team den Ball („Check“ oben an der Linie).
// Du spielst eine Figur, zwei Mitspielerinnen/Mitspieler laufen sich selbst frei, die drei Gegner verteidigen Mann gegen Mann.
// Wurf wie bei 2K: halten → springen → loslassen, wenn der Balken im grünen Feld ist. Grün und frei = sicher drin.
// Nah am Korb: tippen = Korbleger. Pass: Q (oder Knopf) – zur Person in Laufrichtung, sonst zur freiesten.
// Hat ein Mitspieler den Ball: Q = „Hier!“ (Ball fordern). Verteidigung: E = klauen, Leertaste = springen/blocken.
// Ohne Tasten: Joystick links (wie im Spiel), Knöpfe rechts. Shift oder Knopf „Sprint“ = schneller.
import * as THREE from 'three';
import { wucht } from './wucht.js';
import { WURF_ZEIT, WURF_MITTE, deckung, deckungName, wurfFenster, timing, timingName, trefferChance, kiNote } from './wurfmodell.js';

const G = 9.81;
const RING = new THREE.Vector3(29, 3.05, 8.65);          // Ring am Hof-Korb (korb3d.js, KOERBE[0])
const KORB = { x: 29, z: 8.65 };                          // Boden unter dem Ring
const FELD = { x0: 21.8, x1: 36.2, z0: 8.3, z1: 19.4 };   // halbes Feld (vor dem Korbständer bei z 8,0)
const DREIER = 6.0;                                       // Abstand der Zweier-Linie zum Korb
const CHECK = { x: 29, z: 16.4 };                         // hier beginnt jeder Angriff
const SPOTS = [[24.3, 13.2], [33.7, 13.2], [23.4, 9.4], [34.6, 9.4], [29, 15.6], [26.4, 11.0], [31.6, 11.0]];
const BALL_R = 0.12, ZIEL = 11, WURFUHR = 12;

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const korbAbstand = (p) => Math.hypot(p.x - KORB.x, p.z - KORB.z);
const imFeld = (p, rand = 0) => p.x > FELD.x0 - rand && p.x < FELD.x1 + rand && p.z > FELD.z0 - rand && p.z < FELD.z1 + rand;

function ballTextur() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#f39a4a'); g.addColorStop(1, '#d9662a'); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  x.strokeStyle = '#3a1d0c'; x.lineWidth = 4;
  x.beginPath(); x.moveTo(0, 64); x.lineTo(256, 64); x.moveTo(64, 0); x.lineTo(64, 128); x.moveTo(192, 0); x.lineTo(192, 128); x.stroke();
  x.beginPath(); x.ellipse(128, 64, 40, 70, 0, 0, 7); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createStreetball({ scene, camera, steuerung, input, root, audio, holeFigur, netz = () => {}, vib = () => {} }) {
  const h = audio && audio.helpers;
  if (h) {
    audio.register('sb_dribbel', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 120, t, 0.002, 0.05, 0.09, bus); h.burst(t, 0.03, 'lowpass', 600, 1, 0.05, bus); });
    audio.register('sb_netz', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.35, 'highpass', 2500, 0.7, 0.07, bus); });
    audio.register('sb_ring', (ctx, bus) => { const t = ctx.currentTime; h.tone('triangle', 520, t, 0.001, 0.25, 0.07, bus); h.tone('sine', 1040, t, 0.001, 0.12, 0.03, bus); });
    audio.register('sb_pass', (ctx, bus) => { const t = ctx.currentTime; h.burst(t, 0.05, 'bandpass', 900, 1.2, 0.06, bus); });
    audio.register('sb_pfiff', (ctx, bus) => { const t = ctx.currentTime; h.tone('sine', 2600, t, 0.005, 0.35, 0.05, bus); h.tone('sine', 2750, t + 0.05, 0.005, 0.25, 0.04, bus); });
  }
  const ton = (n) => { try { audio && audio.play(n); } catch (e) { /* kein Ton */ } };

  // ---------- Dinge in der Welt (nur während des Spiels) ----------
  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 20, 14), new THREE.MeshLambertMaterial({ map: ballTextur() }));
  const ballSchatten = new THREE.Mesh(new THREE.CircleGeometry(0.16, 18), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.3, depthWrite: false }));
  ballSchatten.rotation.x = -Math.PI / 2;
  const linien = new THREE.Group();
  {
    const mat = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 });
    const bogen = [];
    for (let a = -1.25; a <= 1.2501; a += 0.05) bogen.push(new THREE.Vector3(KORB.x + Math.sin(a) * DREIER, 0.03, KORB.z + Math.cos(a) * DREIER));
    bogen.unshift(new THREE.Vector3(bogen[0].x, 0.03, FELD.z0 - 0.4)); bogen.push(new THREE.Vector3(bogen[bogen.length - 1].x, 0.03, FELD.z0 - 0.4));
    linien.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(bogen), mat));
    const zone = [[27.2, FELD.z0 - 0.4], [27.2, 13.2], [30.8, 13.2], [30.8, FELD.z0 - 0.4]].map(([x, z]) => new THREE.Vector3(x, 0.03, z));
    linien.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(zone), mat));
    const rand = [[FELD.x0, FELD.z0 - 0.4], [FELD.x0, FELD.z1], [FELD.x1, FELD.z1], [FELD.x1, FELD.z0 - 0.4]].map(([x, z]) => new THREE.Vector3(x, 0.03, z));
    linien.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(rand), mat));
  }
  const markeMat = (farbe, o = 0.85) => new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: o, depthWrite: false });
  const marke = (farbe, r0 = 0.42, r1 = 0.52) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 28), markeMat(farbe)); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m; };
  const passPfeil = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 12), markeMat('#7CFC9A', 0.95)); passPfeil.rotation.x = Math.PI;

  let lauf = null;
  function spiel({ team = [], gegner = [], ichName = 'Du', staerke = 1, leicht = false } = {}) {
    if (lauf) return Promise.resolve(null);
    return new Promise(async (fertig) => {
      // ---------- Figuren ----------
      const p0 = steuerung.pos.clone(), yaw0 = steuerung.yaw;
      const neu = (fig, teamNr, name, opt = {}) => ({ fig, team: teamNr, name, ich: !!opt.ich, staerke: opt.staerke || 1, p: new THREE.Vector3(), v: new THREE.Vector3(), yaw: Math.PI, y: 0, vy: 0, mann: null, stun: 0, spot: 0, cut: 0, cutT: 2 + Math.random() * 4, ruf: 0, halt: 0, marke: null, anim: '' });
      const ich = neu(steuerung.figur, 0, ichName, { ich: true, staerke: 1 });
      const S = [ich];
      for (const t of team.slice(0, 2)) S.push(neu(await holeFigur(t.id), 0, t.name, { staerke: (t.staerke || 1) * (leicht ? 0.85 : 1) }));
      for (const t of gegner.slice(0, 3)) S.push(neu(await holeFigur(t.id), 1, t.name, { staerke: (t.staerke || 1) * staerke * (leicht ? 0.7 : 1) }));
      for (const x of S) {
        if (!x.ich && x.fig) { scene.add(x.fig.group); x.fig.group.visible = true; }
        x.marke = x.ich ? marke('#ffd166', 0.46, 0.6) : x.team === 0 ? marke('#4fa3ff') : marke('#ff6b6b');
        scene.add(x.marke);
      }
      scene.add(ballMesh, ballSchatten, linien, passPfeil);
      steuerung.frei = false; steuerung.kameraAus = true; steuerung.fremd = true;
      const team0 = S.filter((x) => x.team === 0), team1 = S.filter((x) => x.team === 1);
      const mitspieler = (x) => S.filter((y) => y.team === x.team && y !== x), gegnerVon = (x) => S.filter((y) => y.team !== x.team);

      // ---------- Spielstand ----------
      const stand = [0, 0], matchball = [false, false];
      let angriff = 0, zustand = 'check', pause = 1.6, uhr = WURFUHR, zeit = 0, msgT = 0, ende = false, sprint = false;
      const ball = { zustand: 'gehalten', halter: null, letzter: null, p: new THREE.Vector3(), v: new THREE.Vector3(), flug: null, dribT: 0 };
      const statistik = { punkte: 0, assists: 0, steals: 0, bloecke: 0, dreier: 0, gruen: 0 };
      let letzterPassVon = null;

      // ---------- Anzeige ----------
      const hud = document.createElement('div'); hud.className = 'sb';
      hud.innerHTML = '<div class="sb-tafel"><div class="sb-t wir"><b>' + team0.map((x) => x.name).join(' · ') + '</b><span data-t="wir">0</span></div><div class="sb-mitte"><i data-t="uhr">12</i><small>Sek. · bis ' + ZIEL + '</small></div><div class="sb-t die"><span data-t="die">0</span><b>' + team1.map((x) => x.name).join(' · ') + '</b></div></div>' +
        '<div class="sb-msg" data-t="msg"></div><div class="sb-meter" data-t="meter" hidden><i class="gruen"></i><i class="fill" data-t="fill"></i></div>' +
        '<div class="sb-tipp"><span class="pc" data-t="tipp-pc"></span><span class="touch" data-t="tipp-touch"></span></div>' +
        '<div class="sb-knoepfe"><button type="button" class="sb-k gross hud-interactive" data-k="wurf">Wurf</button><button type="button" class="sb-k hud-interactive" data-k="pass">Pass</button><button type="button" class="sb-k hud-interactive" data-k="sprint">Sprint</button></div>' +
        '<button type="button" class="sb-weg hud-interactive" data-k="weg">Aufhören</button>';
      root.appendChild(hud); root.classList.add('sb-modus');
      const $ = (n) => hud.querySelector('[data-t="' + n + '"]'), K = (n) => hud.querySelector('[data-k="' + n + '"]');
      const msg = (t, farbe = '#fff', sek = 1.5) => { const m = $('msg'); m.textContent = t; m.classList.toggle('rn-tipp', t.length > 34); m.style.color = farbe; m.classList.remove('neu'); void m.offsetWidth; m.classList.add('neu'); msgT = sek; };
      const tafel = () => { $('wir').textContent = stand[0]; $('die').textContent = stand[1]; };
      let knopfModus = '';
      const knoepfe = () => {
        const off = angriff === 0, ichBall = ball.halter === ich, modus = off ? (ichBall ? 'ball' : 'frei') : 'abwehr';
        if (modus === knopfModus) return; knopfModus = modus;
        K('wurf').textContent = modus === 'abwehr' ? 'Block' : modus === 'ball' ? 'Wurf' : 'Springen';
        K('pass').textContent = modus === 'abwehr' ? 'Klauen' : modus === 'ball' ? 'Pass' : 'Hier!';
        $('tipp-pc').innerHTML = modus === 'abwehr' ? '<kbd>WASD</kbd> laufen · <kbd>E</kbd> klauen · <kbd>Leertaste</kbd> blocken · <kbd>Shift</kbd> Sprint' : modus === 'ball' ? '<kbd>E</kbd> halten = Wurf (im Grünen loslassen) · nah am Korb tippen = Korbleger · <kbd>Q</kbd> Pass · <kbd>Shift</kbd> Sprint' : '<kbd>WASD</kbd> freilaufen · <kbd>Q</kbd> = „Hier!“ (Ball fordern) · <kbd>Shift</kbd> Sprint';
        $('tipp-touch').textContent = modus === 'abwehr' ? 'Links: laufen · Klauen · Block' : modus === 'ball' ? 'Links: laufen · Wurf halten, im Grünen loslassen · Pass' : 'Links: freilaufen · „Hier!“ = Ball fordern';
      };

      // ---------- Eingabe ----------
      let wurfHalt = null;   // { t0 } solange Wurf gehalten
      const wurfRunter = () => {
        if (zustand !== 'spiel') return;
        if (angriff === 1) { springen(ich, 0.62); blockVersuch(); return; }
        if (ball.halter !== ich) { springen(ich, 0.5); return; }
        if (korbAbstand(ich.p) < 2.1) { korbleger(ich); return; }
        if (!wurfHalt) {
          // grünes Feld = echtes Wurffenster (wurfmodell.js): kleiner, wenn bedrängt oder aus dem Lauf
          const d = korbAbstand(ich.p), dc = deckung(ich, gegnerVon(ich), KORB), t = Math.hypot(ich.v.x, ich.v.z);
          const f = wurfFenster({ d, dreier: d > DREIER, deck: dc, tempo: t, ausdauer: 1, koennen: 1, leicht });
          wurfHalt = { t0: zeit, w: f.w, deck: dc, tempo: t }; $('meter').hidden = false;
          const g = $('meter').querySelector('.gruen'); g.style.bottom = ((WURF_MITTE - f.w) * 100) + '%'; g.style.height = (f.w * 200) + '%';
        }
      };
      const wurfHoch = () => { if (wurfHalt) loslassen(); };
      const passDruck = () => {
        if (zustand !== 'spiel') return;
        if (angriff === 1) { klauVersuch(ich); return; }
        if (ball.halter === ich) { const z = passZiel(ich); if (z) passen(ich, z); return; }
        if (ball.halter && ball.halter.team === 0) { ich.ruf = 1.4; msg('Hier!', '#cfe8ff', 0.6); }
      };
      const tasten = (e) => {
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); beenden(); return; }
        if (e.code === 'KeyE') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) (angriff === 1 ? passDruck : wurfRunter)(); return; }
        if (e.code === 'Space') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) wurfRunter(); return; }
        if (e.code === 'KeyQ' || e.code === 'KeyF') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) passDruck(); return; }
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { sprint = true; e.stopPropagation(); return; }
        if (['Tab', 'KeyG', 'KeyM', 'KeyP', 'KeyC', 'KeyR', 'KeyT', 'KeyX', 'KeyH'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); }
      };
      const tastenHoch = (e) => {
        if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); wurfHoch(); return; }
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { sprint = false; e.stopPropagation(); }
      };
      document.addEventListener('keydown', tasten, true); document.addEventListener('keyup', tastenHoch, true);
      const knopf = (k, runter, hoch) => { const b = K(k); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); runter(); }); if (hoch) { b.addEventListener('pointerup', (e) => { e.stopPropagation(); hoch(); }); b.addEventListener('pointercancel', () => hoch()); b.addEventListener('pointerleave', () => hoch()); } };
      knopf('wurf', wurfRunter, wurfHoch); knopf('pass', passDruck); knopf('sprint', () => { sprint = true; K('sprint').classList.add('an'); }, () => { sprint = false; K('sprint').classList.remove('an'); });
      K('weg').onclick = () => beenden();

      // ---------- Hilfen ----------
      const naechsterGegner = (x) => { let b = null, bd = 1e9; for (const y of gegnerVon(x)) { const d = dist(y.p, x.p); if (d < bd) { bd = d; b = y; } } return { y: b, d: bd }; };
      const frei = (x) => naechsterGegner(x).d;
      const springen = (x, hoch = 0.55) => { if (x.y > 0.02) return; x.vy = Math.sqrt(2 * G * hoch); };
      const halten = (x) => { ball.zustand = 'gehalten'; ball.halter = x; ball.letzter = x; ball.flug = null; x.halt = 0; };
      // Passziel: in Laufrichtung (Joystick), sonst die freiste Person
      const passZiel = (von) => {
        const m = mitspieler(von); if (!m.length) return null;
        const st = input.state, rich = richtungAusEingabe(st.move.x, st.move.y);
        if (von.ich && rich) {
          let best = null, bw = -2; for (const y of m) { const dx = y.p.x - von.p.x, dz = y.p.z - von.p.z, l = Math.hypot(dx, dz) || 1, w = (dx * rich.x + dz * rich.z) / l; if (w > bw) { bw = w; best = y; } }
          if (bw > 0.3) return best;
        }
        return m.slice().sort((a, b) => (frei(b) - korbAbstand(b.p) * 0.15) - (frei(a) - korbAbstand(a.p) * 0.15))[0];
      };
      // ---------- Ballaktionen ----------
      const passen = (von, an) => {
        if (ball.halter !== von || !an) return;
        const start = new THREE.Vector3(von.p.x, 1.15 + von.y, von.p.z), ziel = new THREE.Vector3(an.p.x + an.v.x * 0.35, 1.15, an.p.z + an.v.z * 0.35);
        const T = Math.max(0.28, start.distanceTo(ziel) / 11.5);
        // Abfangen: Verteidiger nah an der Passlinie (früh zu sehen, darum ist Freilaufen wichtig)
        let abfang = null;
        for (const d of gegnerVon(von)) {
          const ax = ziel.x - start.x, az = ziel.z - start.z, l2 = ax * ax + az * az || 1, u = ((d.p.x - start.x) * ax + (d.p.z - start.z) * az) / l2;
          if (u < 0.18 || u > 0.85) continue;
          const qx = start.x + ax * u, qz = start.z + az * u, dd = Math.hypot(d.p.x - qx, d.p.z - qz);
          if (dd < 0.65 && d.stun <= 0 && Math.random() < (0.06 * d.staerke) * (1 - dd / 0.65 * 0.5)) { abfang = { d, u }; break; }
        }
        ball.zustand = 'flug'; ball.halter = null; ball.letzter = von;
        ball.flug = { art: 'pass', von, an, start, ziel, t: 0, T: abfang ? T * abfang.u : T, hoehe: 0.35, abfang };
        letzterPassVon = von; ton('sb_pass');
      };
      const wurfChance = (x, gut, o = {}) => {
        const d0 = korbAbstand(x.p);
        return trefferChance({ d: d0, dreier: d0 > DREIER, deck: o.deck != null ? o.deck : deckung(x, gegnerVon(x), KORB), note: gut === 'gruen' ? 'perfekt' : gut, ausdauer: 1, koennen: x.ich ? 1 : x.staerke, tempo: o.tempo != null ? o.tempo : Math.hypot(x.v.x, x.v.z) });
      };
      const werfen = (x, gut, korbleger = false, o = {}) => {
        if (ball.halter !== x) return;
        const zwei = korbAbstand(x.p) > DREIER, c = korbleger ? Math.min(0.92, 0.8 * (frei(x) < 0.8 ? 0.7 : 1) * (x.ich ? 1 : 0.85 + x.staerke * 0.1)) : wurfChance(x, gut, o);
        const rein = Math.random() < c;
        const start = new THREE.Vector3(x.p.x, 2.15 + x.y, x.p.z);
        let ziel = RING.clone();
        if (!rein) { const a = Math.random() * Math.PI * 2; ziel = new THREE.Vector3(RING.x + Math.cos(a) * 0.24, RING.y + 0.02, RING.z + Math.abs(Math.sin(a)) * 0.24); }
        const d = start.distanceTo(ziel), T = korbleger ? 0.45 : 0.75 + d * 0.06;
        ball.zustand = 'flug'; ball.halter = null; ball.letzter = x;
        ball.flug = { art: 'wurf', von: x, start, ziel, t: 0, T, hoehe: korbleger ? 0.5 : 1.3 + d * 0.12, rein, punkte: zwei ? 2 : 1, korbleger, geblockt: false, assist: letzterPassVon && letzterPassVon.team === x.team && letzterPassVon !== x ? letzterPassVon : null };
        uhr = WURFUHR;
        // Verteidiger springen mit
        for (const g of gegnerVon(x)) if (!g.ich && dist(g.p, x.p) < 2.0 && Math.random() < 0.7) springen(g, 0.6);
        if (x.ich) {
          const t = { gruen: ['Perfekt! 🟢', '#7CFC9A'], gut: ['Gut', '#cfe8ff'], knapp: [o.frueh ? 'Zu früh' : 'Zu spät', '#ffd166'], daneben: [o.frueh ? 'Viel zu früh' : 'Viel zu spät', '#ffb4a2'] }[gut];
          if (t && t[0] && !korbleger) msg(t[0] + (o.deck != null ? ' · ' + deckungName(o.deck) : ''), t[1], 1.1);
          if (gut === 'gruen') statistik.gruen++;
        }
      };
      const loslassen = () => {
        const m = Math.min(1.25, (zeit - wurfHalt.t0) / WURF_ZEIT), w = wurfHalt; wurfHalt = null; $('meter').hidden = true;
        const t = timing(m, w.w), gut = t.note === 'perfekt' ? 'gruen' : t.note;
        werfen(ich, gut, false, { deck: w.deck, tempo: w.tempo, frueh: t.frueh });
      };
      const korbleger = (x) => { springen(x, 0.7); werfen(x, 'gut', true); if (x.ich) msg(korbAbstand(x.p) < 1.2 && x.staerke > 0.9 ? 'Korbleger!' : 'Korbleger', '#cfe8ff', 0.7); };
      const blockVersuch = () => {
        const f = ball.flug; if (!f || f.art !== 'wurf' || f.t > 0.3 || f.geblockt) return;
        if (dist(ich.p, f.von.p) < 1.5 && Math.random() < 0.45) { f.geblockt = true; ballFrei(new THREE.Vector3(ball.p.x, ball.p.y, ball.p.z), new THREE.Vector3((Math.random() - 0.5) * 4, 1.5, 3)); msg('BLOCK! ✋', '#7CFC9A', 1.2); statistik.bloecke++; vib(25); wucht.treffer(ball.p, 0.8, { farbe: '#7CFC9A' }); }
      };
      const klauVersuch = (x) => {
        const hb = ball.halter; if (!hb || hb.team === x.team || x.stun > 0) return;
        if (dist(x.p, hb.p) > 1.25) { if (x.ich) msg('Zu weit weg', '#ffd166', 0.6); x.stun = 0.35; return; }
        const c = x.ich ? 0.4 : 0.2 * x.staerke;
        if (Math.random() < c) { ballFrei(new THREE.Vector3(hb.p.x, 0.9, hb.p.z), new THREE.Vector3((x.p.x - hb.p.x) * 1.5, 1.2, (x.p.z - hb.p.z) * 1.5)); if (x.ich) { msg('Geklaut! 🔥', '#7CFC9A', 1.0); statistik.steals++; vib(20); } else msg(x.name + ' klaut den Ball', '#ffb4a2', 1.0); }
        else { x.stun = 0.6; if (x.ich) msg('Daneben gegriffen', '#ffd166', 0.6); }
      };
      const ballFrei = (p, v) => { ball.zustand = 'frei'; ball.halter = null; ball.flug = null; ball.p.copy(p); ball.v.copy(v); };

      // ---------- Ablauf: Check, Korb, Ballwechsel ----------
      const aufstellen = (teamNr) => {
        angriff = teamNr; zustand = 'check'; pause = 1.3; uhr = WURFUHR; letzterPassVon = null;
        const off = S.filter((x) => x.team === teamNr), def = S.filter((x) => x.team !== teamNr);
        const plaetze = [[CHECK.x, CHECK.z], [24.3, 13.2], [33.7, 13.2]];
        // Ich bekomme den Ball beim Check, wenn wir angreifen
        const reihe = teamNr === 0 ? [ich].concat(off.filter((x) => !x.ich)) : off;
        reihe.forEach((x, i) => { x.p.set(plaetze[i][0], 0, plaetze[i][1]); x.v.set(0, 0, 0); x.spot = [4, 0, 1][i]; x.cut = 0; x.yaw = Math.PI; x.y = 0; x.vy = 0; });
        def.forEach((x, i) => { x.mann = reihe[i]; const m = reihe[i]; x.p.set(m.p.x + (KORB.x - m.p.x) * 0.2 + (i === 0 ? 0.85 : 0), 0, m.p.z + (KORB.z - m.p.z) * 0.2); x.v.set(0, 0, 0); x.yaw = 0; x.y = 0; x.vy = 0; });
        halten(reihe[0]);
        msg(teamNr === 0 ? 'Check – euer Ball' : 'Check – ' + reihe[0].name + ' hat den Ball', '#fff', 1.2);
        knopfModus = ''; knoepfe();
      };
      // Später (in Spielzeit, nicht in Echtzeit – läuft auch auf langsamen Geräten und im Test gleich)
      const spaeter = []; const nach = (sek, f) => spaeter.push({ t: sek, f });
      const ballwechsel = (grund) => { zustand = 'tot'; pause = 0.9; msg(grund, '#ffd166', 1.1); ton('sb_pfiff'); const neu = 1 - angriff; nach(0.9, () => { if (!ende) aufstellen(neu); }); };
      const korb = (f) => {
        const t = f.von.team; stand[t] += f.punkte; tafel(); netz(); ton('sb_netz'); vib(15); wucht.treffer(RING, f.punkte === 2 ? 0.75 : 0.5, { farbe: t === 0 ? '#ffd166' : '#ff9d8a', n: 20 }); if (t === 0 && f.punkte === 2) wucht.glanz('#ffb347');
        if (f.von.ich) { statistik.punkte += f.punkte; if (f.punkte === 2) statistik.dreier++; }
        if (f.assist && f.assist.ich) statistik.assists++;
        const wer = f.von.ich ? 'Du' : f.von.name;
        msg((f.punkte === 2 ? 'Von draußen! +2 · ' : '+1 · ') + wer + (f.assist ? ' (Pass: ' + (f.assist.ich ? 'du' : f.assist.name) + ')' : ''), t === 0 ? '#7CFC9A' : '#ffb4a2', 1.6);
        if (f.von.fig && f.von.ich === false && t === 0) f.von.fig.spiele('Jubeln', { einmal: true });
        if (stand[t] >= ZIEL) { ende = true; zustand = 'ende'; nach(0.9, () => { msg(t === 0 ? 'Gewonnen! ' + stand[0] + ':' + stand[1] + ' 🏀' : 'Verloren ' + stand[0] + ':' + stand[1] + ' – nächstes Mal', '#f2b134', 3); }); nach(3.8, beenden); return; }
        if (stand[t] === ZIEL - 1 && !matchball[t]) { matchball[t] = true; nach(1.35, () => { if (!ende) msg(stand[1 - t] === ZIEL - 1 ? '🔥 ' + (ZIEL - 1) + ' beide – nächster Korb gewinnt!' : t === 0 ? '🔥 Matchball für euch!' : '🔥 Matchball für die anderen – verteidigen!', '#ffb703', 1.8); }); }
        zustand = 'tot'; nach(1.3, () => { if (!ende) aufstellen(1 - t); });
      };

      // ---------- KI ----------
      const kiAngriff = (x, dt) => {
        if (ball.halter === x) {
          x.halt += dt;
          const d = korbAbstand(x.p), n = frei(x);
          // Mitspieler auf meiner Seite: gibt den Ball, wenn ich rufe und frei bin
          if (x.team === 0 && ich.ruf > 0 && frei(ich) > 1.4 && x.halt > 0.25) { passen(x, ich); return; }
          if (d < 2.0 && n > 0.8) { korbleger(x); return; }
          const kn = () => { const n0 = kiNote(x.staerke, deckung(x, gegnerVon(x), KORB)); return n0 === 'perfekt' ? 'gruen' : n0; };
          if (uhr < 1.6) { werfen(x, kn()); return; }
          if (x.halt > 0.6 && n > 1.9 && d > 3 && d < 7.6 && Math.random() < dt * 1.6) { werfen(x, kn()); return; }
          const m = mitspieler(x), offen = m.filter((y) => frei(y) > 1.6).sort((a, b) => korbAbstand(a.p) - korbAbstand(b.p));
          if (x.halt > 1.0 && offen.length && Math.random() < dt * 2.2) { passen(x, x.team === 0 && offen.includes(ich) && Math.random() < 0.6 ? ich : offen[0]); return; }
          // Zum Korb ziehen, am Verteidiger vorbei
          const g = naechsterGegner(x).y, zx = KORB.x - x.p.x, zz = KORB.z + 0.9 - x.p.z, l = Math.hypot(zx, zz) || 1;
          let sx = zx / l, sz = zz / l;
          if (g && dist(g.p, x.p) < 1.6) { const seite = ((g.p.x - x.p.x) * sz - (g.p.z - x.p.z) * sx) > 0 ? -1 : 1; sx += -sz * seite * 0.9; sz += sx * seite * 0.4; }
          return { x: x.p.x + sx * 3, z: x.p.z + sz * 3, tempo: n < 1.0 ? 3.2 : 4.3 };
        }
        // ohne Ball: an einen Platz, ab und zu zum Korb schneiden
        x.cutT -= dt;
        if (x.cut > 0) { x.cut -= dt; return { x: KORB.x + (x.spot % 2 ? 1.2 : -1.2), z: KORB.z + 1.8, tempo: 5 }; }
        if (x.cutT <= 0) { x.cutT = 3 + Math.random() * 4; if (Math.random() < 0.55) { x.cut = 1.3; return null; } x.spot = (x.spot + 1 + Math.floor(Math.random() * 3)) % SPOTS.length; }
        // nicht auf dem Platz eines anderen stehen
        for (const y of mitspieler(x)) if (y !== ball.halter && y.spot === x.spot) x.spot = (x.spot + 1) % SPOTS.length;
        return { x: SPOTS[x.spot][0], z: SPOTS[x.spot][1], tempo: 3.6 };
      };
      const kiAbwehr = (x, dt) => {
        const m = x.mann || naechsterGegner(x).y; if (!m) return null;
        const mitBall = ball.halter === m, abst = mitBall ? 1.0 : 1.7;
        const zx = KORB.x - m.p.x, zz = KORB.z - m.p.z, l = Math.hypot(zx, zz) || 1;
        if (mitBall && dist(x.p, m.p) < 1.15 && Math.random() < dt * 0.35 * x.staerke) klauVersuch(x);
        return { x: m.p.x + zx / l * abst, z: m.p.z + zz / l * abst, tempo: 4.4 * (0.85 + x.staerke * 0.15) };
      };
      const kiRebound = () => { const p = landePunkt(); return { x: p.x, z: p.z, tempo: 5.2 }; };
      const landePunkt = () => {
        // wo der freie Ball unter 1 m Höhe ist (grob, ohne Abprall)
        const v = ball.v, p = ball.p, a = 0.5 * G, b = v.y, c = p.y - 1;
        const t = (b + Math.sqrt(Math.max(0, b * b + 4 * a * c))) / (2 * a);
        return { x: p.x + v.x * t, z: p.z + v.z * t };
      };

      // ---------- Bewegung ----------
      const richtungAusEingabe = (mx, my) => {
        if (Math.hypot(mx, my) < 0.15) return null;
        const fx = camZiel.x - camera.position.x, fz = camZiel.z - camera.position.z, l = Math.hypot(fx, fz) || 1;
        const vx = fx / l, vz = fz / l, rx = -vz, rz = vx;
        const dx = vx * my + rx * mx, dz = vz * my + rz * mx, ll = Math.hypot(dx, dz) || 1;
        return { x: dx / ll, z: dz / ll, s: Math.min(1, Math.hypot(mx, my)) };
      };
      const bewege = (x, ziel, dt) => {
        let wx = 0, wz = 0;
        if (ziel) { const dx = ziel.x - x.p.x, dz = ziel.z - x.p.z, d = Math.hypot(dx, dz); if (d > 0.12) { const t = Math.min(ziel.tempo, d * 3.2); wx = dx / d * t; wz = dz / d * t; } }
        if (x.stun > 0) { wx *= 0.25; wz *= 0.25; }
        if (ball.halter === x) { wx *= 0.93; wz *= 0.93; }
        if (x === ich && wurfHalt) { wx *= 0.15; wz *= 0.15; }
        const a = Math.min(1, dt * (x.ich ? 10 : 7));
        x.v.x += (wx - x.v.x) * a; x.v.z += (wz - x.v.z) * a;
        x.p.x += x.v.x * dt; x.p.z += x.v.z * dt;
      };
      const trennen = () => {
        for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
          const a = S[i], b = S[j], dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = Math.hypot(dx, dz);
          if (d < 0.62 && d > 1e-4) { const k = (0.62 - d) / 2, nx = dx / d, nz = dz / d; a.p.x -= nx * k; a.p.z -= nz * k; b.p.x += nx * k; b.p.z += nz * k; }
        }
        for (const x of S) { x.p.x = Math.max(FELD.x0, Math.min(FELD.x1, x.p.x)); x.p.z = Math.max(FELD.z0, Math.min(FELD.z1, x.p.z)); if (Math.abs(x.p.x - 29) < 0.35 && x.p.z < 8.45) x.p.z = 8.45; }
      };

      // ---------- Ball: Flug und frei ----------
      const ballTick = (dt) => {
        if (ball.zustand === 'gehalten' && ball.halter) {
          const x = ball.halter, fx = Math.sin(x.yaw), fz = Math.cos(x.yaw);
          if (x === ich && wurfHalt) { const k = Math.min(1, (zeit - wurfHalt.t0) / 0.5); ball.p.set(x.p.x + fx * 0.2, 1.1 + k * 1.0 + x.y, x.p.z + fz * 0.2); return; }
          const tempo = Math.hypot(x.v.x, x.v.z);
          if (tempo > 0.4 || zustand === 'spiel') {   // dribbeln
            ball.dribT += dt * (2.2 + tempo * 0.35);
            const ph = ball.dribT % 1, hoehe = 0.12 + Math.abs(Math.cos(ph * Math.PI)) * 0.78;
            if (ph < (ball._ph || 0)) ton('sb_dribbel');
            ball._ph = ph;
            const sx = Math.cos(x.yaw) * 0.32, sz = -Math.sin(x.yaw) * 0.32;   // rechte Seite
            ball.p.set(x.p.x + fx * 0.32 + sx, hoehe + x.y * 0.5, x.p.z + fz * 0.32 + sz);
          } else ball.p.set(x.p.x + fx * 0.3, 1.05 + x.y, x.p.z + fz * 0.3);
          return;
        }
        if (ball.zustand === 'flug' && ball.flug) {
          const f = ball.flug; f.t += dt;
          const u = Math.min(1, f.t / f.T);
          ball.p.lerpVectors(f.start, f.ziel, u); ball.p.y += Math.sin(u * Math.PI) * f.hoehe;
          if (u >= 1) {
            if (f.art === 'pass') {
              if (f.abfang) { halten(f.abfang.d); msg(f.abfang.d.ich ? 'Abgefangen! 🔥' : f.abfang.d.name + ' fängt den Pass ab', f.abfang.d.team === 0 ? '#7CFC9A' : '#ffb4a2', 1.1); if (f.abfang.d.ich) statistik.steals++; if (f.abfang.d.team !== angriff) ballwechsel('Ballverlust'); }
              else halten(f.an);
            } else if (f.rein) {   // durchs Netz
              ball.zustand = 'netz'; ball.p.copy(RING); ball.v.set(0, -2.5, 0.2); korb(f);
            } else {               // Ring: abprallen
              ton('sb_ring'); netz(); wucht.treffer(ball.p, 0.28, { farbe: '#ffd9b8', n: 6 });
              const ax = ball.p.x - RING.x, az = ball.p.z - RING.z, l = Math.hypot(ax, az) || 1;
              ballFrei(ball.p, new THREE.Vector3(ax / l * (2 + Math.random() * 2.5) + (Math.random() - 0.5), 2.5 + Math.random() * 2, Math.abs(az / l) * (2 + Math.random() * 3) + 1));
              uhr = WURFUHR;
            }
          }
          return;
        }
        if (ball.zustand === 'frei' || ball.zustand === 'netz') {
          ball.v.y -= G * dt; ball.p.addScaledVector(ball.v, dt);
          if (ball.p.y < BALL_R) { ball.p.y = BALL_R; ball.v.y = Math.abs(ball.v.y) * 0.62; ball.v.x *= 0.85; ball.v.z *= 0.85; if (ball.v.y > 0.8) ton('sb_dribbel'); if (ball.v.y < 0.4) ball.v.y = 0; }
          if (ball.zustand === 'netz') return;
          // fangen: wer nah dran ist und hochkommt
          let best = null, bd = 1e9;
          for (const x of S) { const d = Math.hypot(ball.p.x - x.p.x, ball.p.z - x.p.z); if (d < 0.75 && ball.p.y < 2.35 + x.y && d < bd) { bd = d; best = x; } }
          if (best) {
            const warAngriff = angriff;
            halten(best);
            if (best.team !== warAngriff) ballwechsel(best.ich ? 'Rebound für dich – neuer Angriff' : best.team === 0 ? best.name + ' holt den Rebound' : best.name + ' holt den Ball');
            else if (best.ich) msg('Rebound!', '#cfe8ff', 0.6);
            return;
          }
          if (!imFeld(ball.p, 1.2)) { const neu = ball.letzter && ball.letzter.team === angriff ? 1 - angriff : angriff; if (neu !== angriff) ballwechsel('Aus'); else { zustand = 'tot'; nach(0.7, () => { if (!ende) aufstellen(angriff); }); } ball.zustand = 'tot'; }
        }
      };

      // ---------- Figuren darstellen ----------
      const _hz = new THREE.Vector3();
      const zeichne = (x, dt) => {
        if (x.y > 0 || x.vy > 0) { x.vy -= G * dt; x.y += x.vy * dt; if (x.y <= 0) { x.y = 0; x.vy = 0; } }
        const tempo = Math.hypot(x.v.x, x.v.z);
        if (tempo > 0.3) { const ziel = Math.atan2(x.v.x, x.v.z); let d = ziel - x.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); x.yaw += d * Math.min(1, dt * 10); }
        else if (ball.p) { const ziel = x.team === angriff ? Math.atan2(KORB.x - x.p.x, KORB.z - x.p.z) : Math.atan2(ball.p.x - x.p.x, ball.p.z - x.p.z); let d = ziel - x.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); x.yaw += d * Math.min(1, dt * 6); }
        const f = x.fig; if (!f) return;
        f.group.position.set(x.p.x, x.y, x.p.z); if (f.group.rotation.order !== 'YXZ') f.group.rotation.order = 'YXZ';
        f.group.rotation.set(x.y > 0.05 ? -0.06 : Math.min(0.12, tempo * 0.02), x.yaw, 0);   // 10.12.2026: beim Laufen nach vorn lehnen, im Sprung aufrecht
        const anim = x.y > 0.05 ? 'Idle' : tempo > 3 ? 'Run' : tempo > 0.35 ? 'Walk' : 'Idle';
        if (anim !== x.anim) { f.spiele(anim, anim === 'Run' ? { tempo: Math.min(1.25, tempo / 4.6) } : {}); x.anim = anim; }
        if (!x.ich && f.update) f.update(dt);
        // Hände: Ball führen oder werfen
        const H = f.hand;
        if (H) {
          const hatBall = ball.halter === x, wirft = ball.zustand === 'flug' && ball.flug && ball.flug.art === 'wurf' && ball.flug.von === x && ball.flug.t < 0.2;
          for (const s of ['R', 'L']) {
            const hh = H[s]; if (!hh) continue;
            const will = hatBall ? (s === 'R' || (x === ich && wurfHalt) ? 1 : 0) : wirft ? 1 : 0;
            hh.w += (will - hh.w) * Math.min(1, dt * 12);
            if (hh.w > 0.01) {
              hh.ziel = hh.ziel || new THREE.Vector3(); _hz.copy(ball.p); _hz.y += 0.08; if (s === 'L') { _hz.x -= Math.cos(x.yaw) * 0.12; _hz.z += Math.sin(x.yaw) * 0.12; }
              hh.ziel.copy(_hz); hh.faust = 0.15; hh.pol = hh.pol || new THREE.Vector3(0, -1, 0);
            }
          }
        }
        x.marke.position.set(x.p.x, 0.035, x.p.z);
      };

      // ---------- Kamera ----------
      const camZiel = new THREE.Vector3(29, 1.2, 12), _cp = new THREE.Vector3(), _ct = new THREE.Vector3();
      camera.position.set(29, 7.5, 24);
      const kamera = (dt) => {
        const fokus = ball.p.lengthSq() > 0 ? ball.p : ich.p;
        _cp.set(29 + (fokus.x - 29) * 0.45, 6.4, Math.max(fokus.z, 12.5) + 8.2);
        _ct.set(fokus.x * 0.6 + KORB.x * 0.4, 1.0, fokus.z * 0.55 + KORB.z * 0.45);
        camera.position.lerp(_cp, Math.min(1, dt * 2.6)); camZiel.lerp(_ct, Math.min(1, dt * 3.2)); camera.lookAt(camZiel);
      };

      // ---------- Ende ----------
      const beenden = () => {
        if (!lauf) return;
        lauf = null; ende = true;
        document.removeEventListener('keydown', tasten, true); document.removeEventListener('keyup', tastenHoch, true);
        hud.remove(); root.classList.remove('sb-modus');
        scene.remove(ballMesh, ballSchatten, linien, passPfeil);
        for (const x of S) { scene.remove(x.marke); if (x.fig && x.fig.hand) for (const s of ['R', 'L']) if (x.fig.hand[s]) x.fig.hand[s].w = 0; if (!x.ich && x.fig) scene.remove(x.fig.group); }
        if (ich.fig) ich.fig.group.position.y = 0;
        steuerung.fremd = false; steuerung.kameraAus = false; steuerung.frei = true; steuerung.teleport(p0.x, p0.z, yaw0);
        fertig({ wir: stand[0], die: stand[1], sieg: stand[0] >= ZIEL, ...statistik });
      };

      // ---------- Jedes Bild ----------
      tafel(); aufstellen(0);
      lauf = {
        stand: () => ({ wir: stand[0], die: stand[1], angriff, zustand, ballBei: ball.halter ? (ball.halter.ich ? 'ich' : ball.halter.name) : ball.zustand, uhr: Math.ceil(uhr) }),
        ich, S, ball, passen: (an) => passen(ich, an), werfen: (gut) => werfen(ich, gut), beenden,
        tick: (dt) => {
          dt = Math.min(dt, 0.05); zeit += dt;
          for (let i = spaeter.length - 1; i >= 0; i--) { const w = spaeter[i]; w.t -= dt; if (w.t <= 0) { spaeter.splice(i, 1); w.f(); if (!lauf) return; } }
          if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; }
          if (ich.ruf > 0) ich.ruf -= dt;
          for (const x of S) if (x.stun > 0) x.stun -= dt;
          if (zustand === 'check') { pause -= dt; if (pause <= 0) { zustand = 'spiel'; msg('Los!', '#fff', 0.5); } }
          if (zustand === 'spiel' && ball.halter && ball.halter.team === angriff) { uhr -= dt; if (uhr <= 0) { if (ball.halter === ich && wurfHalt) { wurfHalt = null; $('meter').hidden = true; } ballwechsel('Wurfuhr abgelaufen'); } }
          // Bewegung: ich mit Joystick/Tasten, die anderen mit KI
          const st = input.state, r = richtungAusEingabe(st.move.x, st.move.y), spr = sprint;
          const spiel = zustand === 'spiel';
          bewege(ich, r && spiel ? { x: ich.p.x + r.x * 3, z: ich.p.z + r.z * 3, tempo: (spr ? 6.2 : 4.5) * Math.max(0.5, r.s) } : null, dt);
          for (const x of S) {
            if (x.ich) continue;
            let z = null;
            if (spiel) {
              if (ball.zustand === 'frei') { const nah = S.filter((y) => y.team === x.team).sort((a, b) => dist(a.p, ball.p) - dist(b.p, ball.p)); z = nah[0] === x || nah[1] === x ? kiRebound() : (x.team === angriff ? kiAngriff(x, dt) : kiAbwehr(x, dt)); }
              else if (x.team === angriff) z = kiAngriff(x, dt); else z = kiAbwehr(x, dt);
            }
            bewege(x, z, dt);
          }
          trennen();
          steuerung.pos.x = ich.p.x; steuerung.pos.z = ich.p.z;   // Welt (Weitsicht, Räume) folgt dir
          // Wurfanzeige
          if (wurfHalt) {
            const m = (zeit - wurfHalt.t0) / WURF_ZEIT;
            $('fill').style.height = Math.min(100, m * 100) + '%'; $('fill').classList.toggle('ok', Math.abs(m - WURF_MITTE) <= wurfHalt.w);
            if (m > 0.35 && ich.y === 0 && ich.vy === 0) springen(ich, 0.55);
            if (m > 1.25) loslassen();
          }
          ballTick(dt);
          for (const x of S) zeichne(x, dt);
          // Ball und Schatten
          ballMesh.position.copy(ball.p); ballMesh.rotation.x += dt * 6;
          ballSchatten.position.set(ball.p.x, 0.03, ball.p.z); ballSchatten.material.opacity = Math.max(0.08, 0.32 - ball.p.y * 0.06);
          // Pass-Ziel zeigen (nur wenn ich den Ball habe)
          passPfeil.visible = ball.halter === ich && zustand === 'spiel';
          if (passPfeil.visible) { const z = passZiel(ich); if (z) passPfeil.position.set(z.p.x, 2.45 + Math.sin(zeit * 5) * 0.06, z.p.z); else passPfeil.visible = false; }
          $('uhr').textContent = Math.max(0, Math.ceil(uhr));
          $('uhr').classList.toggle('knapp', uhr < 4 && angriff >= 0);
          knoepfe();
          kamera(dt);
        },
      };
    });
  }
  return { spiel, tick: (dt) => { if (lauf) lauf.tick(dt); }, aktiv: () => !!lauf, get lauf() { return lauf; } };
}
